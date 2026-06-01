import { cookies } from "next/headers";

export function isAuthed() {
  return cookies().get("auth")?.value === process.env.PANEL_PASSWORD;
}
