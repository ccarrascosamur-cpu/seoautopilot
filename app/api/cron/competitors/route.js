import { db } from "../../../../lib/supabase";
import { getStores } from "../../../../lib/stores";
import { findCompetitors, competitorKeywords } from "../../../../lib/competitors";
import { isAuthed } from "../../../../lib/guard";

export const maxDuration = 300;

// Cuantos competidores analizar por tienda
const COMPETITORS_PER_STORE = 2;

export async function GET(req) {
  const authH = req.headers.get("authorization");
  const okCron = authH === `Bearer ${process.env.CRON_SECRET}`;
  if (!okCron && !isAuthed()) {
    return Response.json({ error: "no autorizado" }, { status: 401 });
  }

  const log = [];
  const MANUAL_CAP = 12; // tope para listas manuales

  for (const store of await getStores()) {
    try {
      // 1. Competidores: manuales (store.competitors) o detección automática filtrada
      let comps = Array.isArray(store.competitors) ? store.competitors : [];
      const manual = comps.length > 0;
      if (!manual) {
        comps = await findCompetitors(store.domain, COMPETITORS_PER_STORE);
      }
      comps = comps.slice(0, manual ? MANUAL_CAP : COMPETITORS_PER_STORE);

      if (comps.length === 0) {
        log.push(`${store.id}: sin competidores de nicho (solo plataformas). Define store.competitors manual.`);
        continue;
      }

      // 2. Para cada competidor, traer sus keywords y guardarlas como gap.
      //    El upsert ignoreDuplicates evita duplicar lo que ya tienes => gap real.
      for (const comp of comps) {
        const kws = await competitorKeywords(comp, 30);
        for (const k of kws) {
          await db.from("keywords").upsert(
            {
              store_id: store.id,
              keyword: k.keyword,
              search_volume: k.search_volume,
              difficulty: k.difficulty,
              source: "competitor",
              position: k.competitor_position,
            },
            { onConflict: "store_id,keyword", ignoreDuplicates: true }
          );
        }
        log.push(`${store.id}: ${comp} -> ${kws.length} keywords analizadas`);
      }
    } catch (e) {
      log.push(`${store.id}: error competidores: ${e.message}`);
    }
  }

  return Response.json({ ok: true, log });
}
