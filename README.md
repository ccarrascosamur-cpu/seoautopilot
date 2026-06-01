# SEO Autopilot

Investiga keywords (DataForSEO) → redacta artículos GEO-optimizados (OpenAI) → cola de revisión → publicas a Shopify con un clic. 4 tiendas. Costo base ~USD 1–5/mes.

## Stack
Next.js (Vercel) · Supabase (Postgres) · DataForSEO · OpenAI · Shopify REST Admin API.

## Deploy (≈20 min)

**1. Supabase**
- Crea proyecto gratis → SQL Editor → pega `supabase-schema.sql` → Run.
- Settings → API: copia `Project URL` y `service_role` key.

**2. Shopify (por cada tienda)**
- Admin → Settings → Apps → *Develop apps* → Create app.
- Configuration → Admin API scopes: `read_content`, `write_content` → Save → Install.
- Copia el `Admin API access token` (`shpat_...`).
- `blog_id`: abre tu blog en Admin, la URL trae `.../blogs/{ID}`. (o déjalo, el primero suele ser el de "Noticias").

**3. Deploy en Vercel**
- Sube esta carpeta a un repo de GitHub → Import en Vercel.
- En *Environment Variables* pega todo lo de `.env.example` con tus valores reales.
- `CRON_SECRET`: cualquier string largo aleatorio. `PANEL_PASSWORD`: tu clave del panel.
- Deploy.

**4. Usar**
- Entra a tu dominio Vercel → ingresa `PANEL_PASSWORD`.
- Pestaña **Keywords semilla**: agrega 3-5 términos base por tienda.
- Botón **Ejecutar ahora** (o espera al cron diario de las 9:00).
- Pestaña **Borradores**: revisa, edita el HTML si quieres, **Aprobar y publicar** o **Descartar**.

## Costos
- Vercel Hobby, Supabase free: $0.
- OpenAI `gpt-4o-mini`: ~USD 0.01–0.03 por artículo.
- DataForSEO: ~USD 0.05 por expansión de semilla.
- Sube `OPENAI_MODEL=gpt-4o` solo para artículos pilar importantes.

## Ajustes rápidos
- Frecuencia: edita `vercel.json` (`schedule` en cron). Hobby permite 1/día.
- Artículos por corrida por tienda: `ARTICLES_PER_RUN` en `app/api/cron/research/route.js`.
- Filtro de calidad de keyword: `gt("search_volume", 50)` en el mismo archivo.

## Notas
- La revisión previa está activa: nada se publica sin tu clic. (Recomendado para no arriesgar penalización por Helpful Content de Google).
- El esquema FAQ (JSON-LD) se inyecta solo → ayuda a aparecer en Google y a ser citado por ChatGPT/Perplexity.
- RUT, tildes y registro: el prompt usa español neutro de Chile.
