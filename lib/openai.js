// Genera articulo optimizado para SEO clasico Y para LLMs (GEO).
const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

const SYSTEM = `Eres un redactor SEO experto en español de Chile (registro neutro, no argentino).
Escribes artículos de blog para e-commerce de bienestar y estilo de vida.
Optimizas para Google Y para motores de respuesta tipo ChatGPT/Perplexity (GEO):
- Respuesta directa y citable en el primer párrafo.
- Subtítulos en forma de pregunta cuando aplique.
- Listas y pasos concretos, datos verificables.
- Tono cercano, experto y útil. Nada de relleno.
Devuelves SOLO JSON válido, sin markdown ni texto extra.`;

export async function writeArticle({ keyword, storeName, relatedKeywords = [] }) {
  const prompt = `Tienda: ${storeName}
Keyword principal: "${keyword}"
Keywords relacionadas a integrar naturalmente: ${relatedKeywords.join(", ") || "ninguna"}

Escribe un artículo de blog de 900-1400 palabras. Devuelve JSON con esta forma exacta:
{
  "title": "título atractivo con la keyword, máx 60 caracteres",
  "meta_description": "meta descripción persuasiva, 150-160 caracteres",
  "tags": "tag1, tag2, tag3",
  "faq": [{"q":"pregunta","a":"respuesta breve y citable"}],
  "body_html": "contenido en HTML limpio: <h2>, <h3>, <p>, <ul>, <ol>. SIN <html>, <head> ni <body>. Primer <p> debe responder la intención de búsqueda directamente."
}`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: prompt },
      ],
    }),
  });

  const data = await res.json();
  const raw = data?.choices?.[0]?.message?.content;
  if (!raw) throw new Error("OpenAI sin respuesta: " + JSON.stringify(data));

  const a = JSON.parse(raw);

  // Inyecta schema JSON-LD (Article + FAQPage) -> clave para GEO y rich results
  const faqSchema =
    a.faq?.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: a.faq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }
      : null;

  let html = a.body_html;

  // Agrega bloque FAQ visible al final si existe
  if (a.faq?.length) {
    html +=
      `\n<h2>Preguntas frecuentes</h2>\n` +
      a.faq.map((f) => `<h3>${f.q}</h3>\n<p>${f.a}</p>`).join("\n");
  }

  if (faqSchema) {
    html += `\n<script type="application/ld+json">${JSON.stringify(
      faqSchema
    )}</script>`;
  }

  return {
    title: a.title,
    meta_description: a.meta_description,
    tags: a.tags || "",
    body_html: html,
  };
}
