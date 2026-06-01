// Autenticación OAuth (refresh token de la cuenta propietaria de Search Console)
async function getAccessToken() {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
      grant_type: "refresh_token",
    }),
  });
  const data = await res.json();
  if (!data.access_token) throw new Error("OAuth falló: " + JSON.stringify(data));
  return data.access_token;
}

// Devuelve queries donde el sitio YA aparece pero no rankea top:
// posición 8-20 con impresiones = "fruta madura" para crear contenido.
export async function getOpportunities(siteUrl, { minPos = 7, maxPos = 20, minImpressions = 10, limit = 50 } = {}) {
  const token = await getAccessToken();

  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 90);
  const fmt = (d) => d.toISOString().slice(0, 10);

  const res = await fetch(
    `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        startDate: fmt(start),
        endDate: fmt(end),
        dimensions: ["query"],
        rowLimit: 250,
      }),
    }
  );

  const data = await res.json();
  if (!res.ok) throw new Error("GSC: " + JSON.stringify(data));

  return (data.rows || [])
    .filter((r) => r.position >= minPos && r.position <= maxPos && r.impressions >= minImpressions)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, limit)
    .map((r) => ({
      keyword: r.keys[0],
      impressions: Math.round(r.impressions),
      position: Math.round(r.position * 10) / 10,
    }));
}
