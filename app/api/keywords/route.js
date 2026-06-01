import { db } from "../../../lib/supabase";
import { isAuthed } from "../../../lib/guard";

export async function GET() {
  if (!isAuthed()) return Response.json({ error: "no auth" }, { status: 401 });
  const { data } = await db.from("seeds").select("*").order("store_id");
  return Response.json({ seeds: data || [] });
}

export async function POST(req) {
  if (!isAuthed()) return Response.json({ error: "no auth" }, { status: 401 });
  const { store_id, term } = await req.json();
  const { error } = await db
    .from("seeds")
    .upsert({ store_id, term }, { onConflict: "store_id,term" });
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}

export async function DELETE(req) {
  if (!isAuthed()) return Response.json({ error: "no auth" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  await db.from("seeds").delete().eq("id", id);
  return Response.json({ ok: true });
}
