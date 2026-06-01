import { db } from "../../../../lib/supabase";
import { isAuthed } from "../../../../lib/guard";

export async function PATCH(req, { params }) {
  if (!isAuthed()) return Response.json({ error: "no auth" }, { status: 401 });

  const updates = await req.json(); // { title?, meta_description?, body_html?, tags?, status? }
  updates.updated_at = new Date().toISOString();

  const { data, error } = await db
    .from("articles")
    .update(updates)
    .eq("id", params.id)
    .select()
    .single();

  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ article: data });
}
