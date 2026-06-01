import { getStores } from "../../../../lib/stores";

const SCOPES = "write_content,read_content";
const CLIENT_ID = process.env.SHOPIFY_CLIENT_ID;
const APP_URL = process.env.NEXT_PUBLIC_APP_URL;

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const storeId = searchParams.get("store_id");

  const stores = await getStores();
  const store = stores.find((s) => s.id === storeId);
  if (!store) {
    return new Response("Tienda no encontrada", { status: 404 });
  }

  const state = crypto.randomUUID();
  const redirectUri = `${APP_URL}/api/shopify/callback`;

  const authUrl =
    `https://${store.domain}/admin/oauth/authorize` +
    `?client_id=${CLIENT_ID}` +
    `&scope=${SCOPES}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    `&state=${state}` +
    `&grant_options[]=value`;

  const res = Response.redirect(authUrl, 302);
  // Guardamos state y store_id en cookie para validar en callback
  const cookie = `shopify_oauth_state=${state}|${storeId}; HttpOnly; Secure; SameSite=Lax; Max-Age=600; Path=/`;
  res.headers.set("Set-Cookie", cookie);
  return res;
}
