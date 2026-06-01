import { db } from "../../../../lib/supabase";
import { getStores } from "../../../../lib/stores";
import { expandKeyword } from "../../../../lib/dataforseo";
import { getOpportunities } from "../../../../lib/searchconsole";
import { writeArticle } from "../../../../lib/openai";
import { isAuthed } from "../../../../lib/guard";

const GSC_ENABLED = !!process.env.GOOGLE_SA_EMAIL;

export const maxDuration = 300;

// Cuantos articulos generar por corrida (por tienda). Bajo = barato.
const ARTICLES_PER_RUN = 1;

export async function GET(req) {
  // Acepta: Vercel Cron (Bearer CRON_SECRET) o disparo manual desde el panel (cookie)
  const authH = req.headers.get("authorization");
  const okCron = authH === `Bearer ${process.env.CRON_SECRET}`;
  if (!okCron && !isAuthed()) {
    return Response.json({ error: "no autorizado" }, { status: 401 });
  }

  const log = [];

  for (const store of await getStores()) {
    // 0. Google Search Console: queries reales donde ya apareces (pos 8-20)
    if (GSC_ENABLED && store.gsc_site) {
      try {
        const opps = await getOpportunities(store.gsc_site);
        for (const o of opps) {
          await db.from("keywords").upsert(
            {
              store_id: store.id,
              keyword: o.keyword,
              search_volume: o.impressions, // proxy de demanda real
              difficulty: 0,
              source: "gsc",
              position: o.position,
            },
            { onConflict: "store_id,keyword", ignoreDuplicates: true }
          );
        }
        log.push(`${store.id}: +${opps.length} oportunidades GSC`);
      } catch (e) {
        log.push(`${store.id}: error GSC: ${e.message}`);
      }
    }

    // 1. Expandir semillas -> keywords
    const { data: seeds } = await db
      .from("seeds")
      .select("term")
      .eq("store_id", store.id);

    for (const s of seeds || []) {
      try {
        const found = await expandKeyword(s.term, 20);
        for (const k of found) {
          await db.from("keywords").upsert(
            {
              store_id: store.id,
              keyword: k.keyword,
              search_volume: k.search_volume,
              difficulty: k.difficulty,
            },
            { onConflict: "store_id,keyword", ignoreDuplicates: true }
          );
        }
        log.push(`${store.id}: +${found.length} kw de "${s.term}"`);
      } catch (e) {
        log.push(`${store.id}: error DataForSEO "${s.term}": ${e.message}`);
      }
    }

    // 2. Elegir mejores keywords sin usar. Prioriza GSC (ya rankeas) y luego volumen.
    const { data: candidates } = await db
      .from("keywords")
      .select("*")
      .eq("store_id", store.id)
      .eq("used", false)
      .gt("search_volume", 50)
      .order("source", { ascending: true }) // 'dataforseo' < 'gsc' alfabéticamente, invertimos abajo
      .order("search_volume", { ascending: false })
      .limit(ARTICLES_PER_RUN * 4);

    // Reordena por prioridad: GSC (ya rankeas) > competitor (gap) > volumen
    const rank = (s) => (s === "gsc" ? 0 : s === "competitor" ? 1 : 2);
    const ranked = (candidates || []).sort((a, b) => {
      const r = rank(a.source) - rank(b.source);
      if (r !== 0) return r;
      return (b.search_volume || 0) - (a.search_volume || 0);
    }).slice(0, ARTICLES_PER_RUN);

    // 3. Generar borrador para cada una
    for (const kw of ranked) {
      try {
        const related = (
          await db
            .from("keywords")
            .select("keyword")
            .eq("store_id", store.id)
            .neq("keyword", kw.keyword)
            .limit(5)
        ).data?.map((r) => r.keyword);

        const article = await writeArticle({
          keyword: kw.keyword,
          storeName: store.name,
          relatedKeywords: related,
        });

        await db.from("articles").insert({
          store_id: store.id,
          keyword: kw.keyword,
          title: article.title,
          meta_description: article.meta_description,
          body_html: article.body_html,
          tags: article.tags,
          status: "draft",
        });

        await db.from("keywords").update({ used: true }).eq("id", kw.id);
        log.push(`${store.id}: borrador "${article.title}"`);
      } catch (e) {
        log.push(`${store.id}: error OpenAI "${kw.keyword}": ${e.message}`);
      }
    }
  }

  return Response.json({ ok: true, log });
}
