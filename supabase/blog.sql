-- ════════════════════════════════════════════════════════════════════
--  cookiekiller® - blog. Run once in Supabase → SQL Editor. Safe to re-run.
--  Needs supabase/schema.sql first (public.is_admin(), touch_updated_at(), bucket "work").
-- ════════════════════════════════════════════════════════════════════
create table if not exists public.posts (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'),      -- /blog/<slug>
  slug_r        text not null unique check (slug_r ~ '^[a-z0-9-]{2,80}$'),    -- /ru/blog/<slug_r>
  old_slugs     text[] not null default '{}',                                 -- previous addresses, redirected with 301
  status        text not null default 'draft' check (status in ('idea', 'draft', 'published', 'archived')),
  cat           text not null default 'process' check (cat in ('artists', 'brands', 'process', 'life')),
  title         text not null default '' check (char_length(title) <= 160),
  title_r       text not null default '' check (char_length(title_r) <= 160),
  lead          text not null default '' check (char_length(lead) <= 700),    -- short answer at the top
  lead_r        text not null default '' check (char_length(lead_r) <= 700),
  body          text not null default '' check (char_length(body) <= 60000),  -- markup: js/md.js
  body_r        text not null default '' check (char_length(body_r) <= 60000),
  faq           jsonb not null default '[]'::jsonb check (jsonb_typeof(faq) = 'array'),    -- [{q,a,qr,ar}]
  seo           jsonb not null default '{}'::jsonb check (jsonb_typeof(seo) = 'object'),   -- {t,tr,d,dr,q,qr}
  cover_url     text not null default '',
  og_url        text not null default '',
  cover_alt     text not null default '' check (char_length(cover_alt) <= 200),
  cover_alt_r   text not null default '' check (char_length(cover_alt_r) <= 200),
  service       text not null default '' check (char_length(service) <= 40),  -- what the button at the end offers
  works         text[] not null default '{}',                                 -- ids from public.works
  pinned        boolean not null default false,
  published_at  timestamptz,                                                  -- in the future = scheduled
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint posts_published_has_date check (status <> 'published' or published_at is not null)
);
create index if not exists posts_live_idx on public.posts (status, published_at desc);

drop trigger if exists posts_touch on public.posts;
create trigger posts_touch before update on public.posts
  for each row execute function public.touch_updated_at();

alter table public.posts enable row level security;
-- visitors see only what is published and whose date has come; drafts, ideas and scheduled posts stay in the kitchen
drop policy if exists "posts public read" on public.posts;
create policy "posts public read" on public.posts
  for select using ((status = 'published' and published_at <= now()) or public.is_admin());
drop policy if exists "posts admin write" on public.posts;
create policy "posts admin write" on public.posts
  for all using (public.is_admin()) with check (public.is_admin());
