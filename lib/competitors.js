const BASE = "https://api.dataforseo.com/v3";

function auth() {
  const t = Buffer.from(
    `${process.env.DATAFORSEO_LOGIN}:${process.env.DATAFORSEO_PASSWORD}`
  ).toString("base64");
  return `Basic ${t}`;
}

// Plataformas/marketplaces gigantes que NO son competidores de contenido reales
const BLACKLIST = [
  "instagram.com", "youtube.com", "facebook.com", "tiktok.com", "twitter.com",
  "x.com", "pinterest.com", "pinterest.cl", "linkedin.com", "wikipedia.org",
  "mercadolibre.cl", "mercadolibre.com", "falabella.com", "paris.cl", "lider.cl",
  "ripley.cl", "sodimac.cl", "amazon.com", "aliexpress.com", "wish.com",
  "google.com", "reddit.com", "yapo.cl", "ebay.com", "spotify.com", "shopify.com",
];

const loc = () => Number(process.env.DATAFORSEO_LOCATION_CODE || 2152);
const lang = () => process.env.DATAFORSEO_LANGUAGE_CODE || "es";

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { Authorization: auth(), "Content-Type": "application/json" },
    body: JSON.stringify([body]),
  });
  const data = await res.json();
  if (data.status_code !== 20000) throw new Error(data.status_message || "DataForSEO error");
  return (data.tasks?.[0]?.result?.[0]?.items) || [];
}

// Detecta competidores reales (filtra gigantes y el propio dominio)
export async function findCompetitors(domain, max = 3) {
  const items = await post("/dataforseo_labs/google/competitors_domain/live", {
    target: domain,
    location_code: loc(),
    language_code: lang(),
    filters: [["metrics.organic.count", ">=", 20]],
    order_by: ["metrics.organic.count,desc"],
    limit: 25,
  });

  const clean = domain.replace(/^www\./, "");
  return items
    .map((it) => it.domain)
    .filter((d) => d && d !== clean && !BLACKLIST.some((b) => d === b || d.endsWith("." + b)))
    .slice(0, max);
}

// Keywords por las que rankea un competidor (candidatas a atacar)
export async function competitorKeywords(competitorDomain, limit = 30) {
  const items = await post("/dataforseo_labs/google/ranked_keywords/live", {
    target: competitorDomain,
    location_code: loc(),
    language_code: lang(),
    filters: [["keyword_data.keyword_info.search_volume", ">", 50]],
    order_by: ["keyword_data.keyword_info.search_volume,desc"],
    limit,
  });

  return items
    .map((it) => {
      const kd = it.keyword_data || {};
      return {
        keyword: kd.keyword,
        search_volume: kd.keyword_info?.search_volume || 0,
        difficulty: kd.keyword_properties?.keyword_difficulty || 0,
        competitor_position: it.ranked_serp_element?.serp_item?.rank_absolute || null,
      };
    })
    .filter((k) => k.keyword);
}
