import { db } from "../../../../lib/supabase";
import { getStores } from "../../../../lib/stores";

const CLIENT_ID = process.env.SHOPIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SHOPIFY_CLIENT_SECRET;
const APP_URL = process.env.NEXT_PUBLIC_APP_URL;

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const shop = searchParams.get("shop");

  // Leer cookie de estado
  const cookieHeader = req.headers.get("cookie") || "";
  const oauthCookie = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith("shopify_oauth_state="));

  if (!oauthCookie) {
    return new Response("Cookie de estado no encontrada", { status: 400 });
  }

  const [cookieState, storeId] = oauthCookie.split("=")[1].split("|");

  if (cookieState !== state) {
    return new Response("Estado OAuth inválido", { status: 400 });
  }

  // Verificar que el shop coincide con el dominio de la tienda
  const stores = await getStores();
  const store = stores.find((s) => s.id === storeId);
  if (!store || store.domain !== shop) {
    return new Response("Tienda no reconocida", { status: 400 });
  }

  // Intercambiar code por access token
  const tokenRes = await fetch(`https://${shop}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      code,
    }),
  });

  const tokenData = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.access_token) {
    return new Response(
      "Error obteniendo token: " + JSON.stringify(tokenData),
      { status: 500 }
    );
  }

  // Guardar token en Supabase
  const { error } = await db.from("stores").upsert(
    {
      id: storeId,
      domain: store.domain,
      name: store.name,
      token: tokenData.access_token,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) {
    return new Response("Error guardando token: " + error.message, {
      status: 500,
    });
  }

  // Limpiar cookie y redirigir al panel
  const redirectRes = Response.redirect(APP_URL + "/?connected=" + storeId, 302);
  redirectRes.headers.set(
    "Set-Cookie",
    "shopify_oauth_state=; HttpOnly; Secure; SameSite=Lax; Max-Age=0; Path=/"
  );
  return redirectRes;
}
