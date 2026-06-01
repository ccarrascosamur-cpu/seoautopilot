import { cookies } from "next/headers";

export async function POST(req) {
  const { password } = await req.json();
  if (password === process.env.PANEL_PASSWORD) {
    cookies().set("auth", process.env.PANEL_PASSWORD, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });
    return Response.json({ ok: true });
  }
  return Response.json({ error: "clave incorrecta" }, { status: 401 });
}
