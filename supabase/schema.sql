-- ════════════════════════════════════════════════════════════════════
--  cookiekiller® — Supabase schema for the admin
--  Run once in Supabase → SQL Editor. Safe to re-run.
-- ════════════════════════════════════════════════════════════════════

-- ── Admins: who may write. Add yourself after signing up once:
--    insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins
  for select using (user_id = auth.uid());

-- ── Works: the menu ─────────────────────────────────────────────────
create table if not exists public.works (
  id          text primary key check (id ~ '^[a-z0-9-]{2,60}$'),
  sort        integer not null default 0,
  a           text not null default 'artists' check (a in ('artists', 'brands')),   -- kitchen: artists & labels / brands & products
  f           text not null check (f in ('logo', 'art', 'web')),
  t           text not null check (char_length(t) between 1 and 120),
  k           text not null default '' check (char_length(k) <= 80),
  kr          text not null default '' check (char_length(kr) <= 80),
  d           text not null default '' check (char_length(d) <= 1000),
  dr          text not null default '' check (char_length(dr) <= 1000),
  img_url     text not null default '',
  thumb_url   text not null default '',
  gallery     text[] not null default '{}',
  link        text not null default '',
  year        integer check (year between 2000 and 2100),
  published   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists works_sort_idx on public.works (sort);
alter table public.works add column if not exists a text not null default 'artists' check (a in ('artists', 'brands'));

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists works_touch on public.works;
create trigger works_touch before update on public.works
  for each row execute function public.touch_updated_at();

alter table public.works enable row level security;
drop policy if exists "works public read" on public.works;
create policy "works public read" on public.works
  for select using (published or public.is_admin());
drop policy if exists "works admin write" on public.works;
create policy "works admin write" on public.works
  for all using (public.is_admin()) with check (public.is_admin());

-- ── Briefs: orders from the site ────────────────────────────────────
create table if not exists public.briefs (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  who         text not null default '' check (char_length(who) <= 40),
  what        text[] not null default '{}' check (cardinality(what) <= 10),
  "when"      text not null default '' check (char_length("when") <= 40),
  budget      text not null default '' check (char_length(budget) <= 40),
  about       text not null default '' check (char_length(about) <= 4000),
  name        text not null check (char_length(name) between 1 and 120),
  contact     text not null check (char_length(contact) between 3 and 200),
  lang        text not null default 'en' check (lang in ('en', 'ru')),
  status      text not null default 'new' check (status in ('new', 'seen', 'replied', 'done', 'spam')),
  note        text not null default '' check (char_length(note) <= 2000)
);
create index if not exists briefs_created_idx on public.briefs (created_at desc);

alter table public.briefs enable row level security;
-- anyone may send a brief (insert only, always lands as "new" with an empty note)
drop policy if exists "briefs anon insert" on public.briefs;
create policy "briefs anon insert" on public.briefs
  for insert to anon, authenticated
  with check (status = 'new' and note = '');
drop policy if exists "briefs admin read" on public.briefs;
create policy "briefs admin read" on public.briefs
  for select using (public.is_admin());
drop policy if exists "briefs admin update" on public.briefs;
create policy "briefs admin update" on public.briefs
  for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "briefs admin delete" on public.briefs;
create policy "briefs admin delete" on public.briefs
  for delete using (public.is_admin());

-- ── Storage: public bucket for work images, admin-only writes ───────
insert into storage.buckets (id, name, public)
values ('work', 'work', true)
on conflict (id) do update set public = true;

drop policy if exists "work images public read" on storage.objects;
create policy "work images public read" on storage.objects
  for select using (bucket_id = 'work');
drop policy if exists "work images admin insert" on storage.objects;
create policy "work images admin insert" on storage.objects
  for insert with check (bucket_id = 'work' and public.is_admin());
drop policy if exists "work images admin update" on storage.objects;
create policy "work images admin update" on storage.objects
  for update using (bucket_id = 'work' and public.is_admin());
drop policy if exists "work images admin delete" on storage.objects;
create policy "work images admin delete" on storage.objects
  for delete using (bucket_id = 'work' and public.is_admin());

-- ── Realtime: new briefs pop into the open admin ─────────────────────
do $$ begin
  alter publication supabase_realtime add table public.briefs;
exception when duplicate_object then null; when undefined_object then null; end $$;

-- ── Site settings: Cursed Radio playlist, legal texts … (key → JSON) ──
create table if not exists public.settings (
  key        text primary key,
  value      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.settings enable row level security;
drop policy if exists "settings public read" on public.settings;
create policy "settings public read" on public.settings for select using (true);
drop policy if exists "settings admin write" on public.settings;
create policy "settings admin write" on public.settings
  for all using (public.is_admin()) with check (public.is_admin());

-- case story: task → solution → result, EN and RU ({"task","task_r","sol","sol_r","res","res_r"}); empty = the block is hidden
alter table public.works add column if not exists story jsonb not null default '{}'::jsonb;
