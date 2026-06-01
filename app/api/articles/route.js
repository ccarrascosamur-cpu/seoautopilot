import { db } from "../../../lib/supabase";
import { isAuthed } from "../../../lib/guard";

export async function GET(req) {
  if (!isAuthed()) return Response.json({ error: "no auth" }, { status: 401 });

  const status = new URL(req.url).searchParams.get("status") || "draft";
  const { data } = await db
    .from("articles")
    .select("*")
    .eq("status", status)
    .order("created_at", { ascending: false });

  return Response.json({ articles: data || [] });
}
