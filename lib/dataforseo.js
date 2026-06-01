const BASE = "https://api.dataforseo.com/v3";

function auth() {
  const t = Buffer.from(
    `${process.env.DATAFORSEO_LOGIN}:${process.env.DATAFORSEO_PASSWORD}`
  ).toString("base64");
  return `Basic ${t}`;
}

async function fetchSuggestions(keyword, limit) {
  const payload = [
    {
      keyword,
      location_code: Number(process.env.DATAFORSEO_LOCATION_CODE || 2152),
      language_code: process.env.DATAFORSEO_LANGUAGE_CODE || "es",
      filters: [["keyword_info.search_volume", ">", 50]],
      order_by: ["keyword_info.search_volume,desc"],
      limit,
    },
  ];

  const res = await fetch(
    `${BASE}/dataforseo_labs/google/keyword_suggestions/live`,
    {
      method: "POST",
      headers: { Authorization: auth(), "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );

  const data = await res.json();

  if (data?.tasks?.[0]?.status_code !== 20000) {
    throw new Error(
      "DataForSEO error: " + (data?.tasks?.[0]?.status_message || JSON.stringify(data))
    );
  }

  return data?.tasks?.[0]?.result?.[0]?.items || [];
}

// Devuelve [{ keyword, search_volume, difficulty }]
// Si el seed es una frase larga y no hay resultados, reintenta con la primera palabra.
export async function expandKeyword(seed, limit = 20) {
  let items = await fetchSuggestions(seed, limit);

  if (items.length === 0 && seed.includes(" ")) {
    const shortSeed = seed.split(" ")[0];
    items = await fetchSuggestions(shortSeed, limit);
  }

  return items
    .map((it) => ({
      keyword: it.keyword,
      search_volume: it.keyword_info?.search_volume || 0,
      difficulty: it.keyword_properties?.keyword_difficulty || 0,
    }))
    .filter((k) => k.keyword);
}
