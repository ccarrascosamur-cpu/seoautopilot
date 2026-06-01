import { db } from "../../../../../lib/supabase";
import { isAuthed } from "../../../../../lib/guard";
import { publishArticle } from "../../../../../lib/shopify";

export async function POST(req, { params }) {
  if (!isAuthed()) return Response.json({ error: "no auth" }, { status: 401 });

  const { data: a } = await db
    .from("articles")
    .select("*")
    .eq("id", params.id)
    .single();

  if (!a) return Response.json({ error: "no existe" }, { status: 404 });

  try {
    const result = await publishArticle(a.store_id, a);
    const { data: updated } = await db
      .from("articles")
      .update({
        status: "published",
        shopify_article_id: result.id,
        published_url: result.url,
        updated_at: new Date().toISOString(),
      })
      .eq("id", params.id)
      .select()
      .single();

    return Response.json({ article: updated });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
