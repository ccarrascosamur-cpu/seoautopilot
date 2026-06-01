import { db } from "./supabase";

// Tiendas base definidas en el .env (sin token)
function getEnvStores() {
  return JSON.parse(process.env.SHOPIFY_STORES || "[]");
}

// Devuelve tiendas mergeando datos del .env con tokens guardados en Supabase
export async function getStores() {
  const envStores = getEnvStores();
  if (envStores.length === 0) return [];

  const ids = envStores.map((s) => s.id);
  const { data: dbStores } = await db
    .from("stores")
    .select("id, token")
    .in("id", ids);

  const tokenMap = {};
  if (dbStores) {
    for (const row of dbStores) {
      tokenMap[row.id] = row.token;
    }
  }

  return envStores.map((s) => ({
    ...s,
    token: tokenMap[s.id] || s.token || null,
  }));
}

export async function getStore(id) {
  const stores = await getStores();
  return stores.find((s) => s.id === id);
}
