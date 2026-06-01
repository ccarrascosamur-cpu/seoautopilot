import { getStore } from "./stores";

export async function publishArticle(storeId, article) {
  const store = await getStore(storeId);
  if (!store) throw new Error("Tienda no encontrada: " + storeId);
  if (!store.token) throw new Error("Tienda sin token OAuth. Conéctala desde el panel.");

  const url = `https://${store.domain}/admin/api/2024-10/blogs/${store.blog_id}/articles.json`;

  const body = {
    article: {
      title: article.title,
      body_html: article.body_html,
      tags: article.tags,
      published: true,
      metafields: [
        {
          namespace: "global",
          key: "description_tag",
          value: article.meta_description || "",
          type: "single_line_text_field",
        },
        {
          namespace: "global",
          key: "title_tag",
          value: article.title,
          type: "single_line_text_field",
        },
      ],
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "X-Shopify-Access-Token": store.token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  if (!res.ok) throw new Error("Shopify error: " + JSON.stringify(data));

  const handle = data.article?.handle;
  return {
    id: String(data.article?.id),
    url: `https://${store.domain}/blogs/news/${handle}`,
  };
}
