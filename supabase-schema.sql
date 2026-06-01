-- Ejecutar en Supabase > SQL Editor

-- Semillas: keywords base por tienda que el cron expande
create table if not exists seeds (
  id bigint generated always as identity primary key,
  store_id text not null,
  term text not null,
  created_at timestamptz default now(),
  unique (store_id, term)
);

-- Keywords descubiertas via DataForSEO
create table if not exists keywords (
  id bigint generated always as identity primary key,
  store_id text not null,
  keyword text not null,
  search_volume int default 0,
  difficulty int default 0,
  source text default 'dataforseo',  -- 'dataforseo' | 'gsc'
  position numeric,                   -- posicion media en GSC (si aplica)
  used boolean default false,        -- ya se genero articulo
  created_at timestamptz default now(),
  unique (store_id, keyword)
);

-- Articulos en cola de revision
create table if not exists articles (
  id bigint generated always as identity primary key,
  store_id text not null,
  keyword text not null,
  title text not null,
  meta_description text,
  body_html text not null,           -- HTML con schema GEO incluido
  tags text,
  status text default 'draft',       -- draft | approved | published | rejected
  shopify_article_id text,
  published_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_articles_status on articles(status);
create index if not exists idx_keywords_used on keywords(store_id, used);
