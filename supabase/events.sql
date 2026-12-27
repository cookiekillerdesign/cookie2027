-- cookiekiller™ - anonymous counters for the funnel: visits → brief opened → lead. Run once in Supabase → SQL Editor. Safe to re-run.
-- No cookies, no visitor IDs, no IP addresses: a row says only what happened, on which page and which site sent the visit.
create table if not exists public.events (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name       text not null check (name in ('view', 'cta', 'brief_open', 'brief_step', 'brief_fail', 'lead', 'quiz_done', 'telegram', 'instagram', 'email', 'case_open')),
  page       text not null default '' check (char_length(page) <= 120),
  detail     text not null default '' check (char_length(detail) <= 60),
  source     text not null default '' check (char_length(source) <= 60),
  lang       text not null default 'en' check (lang in ('en', 'ru'))
);
create index if not exists events_created_idx on public.events (created_at desc);
-- a table created earlier gets the new names too
alter table public.events drop constraint if exists events_name_check;
alter table public.events add constraint events_name_check check (name in ('view', 'cta', 'brief_open', 'brief_step', 'brief_fail', 'lead', 'quiz_done', 'telegram', 'instagram', 'email', 'case_open'));
alter table public.events enable row level security;
drop policy if exists "events anon insert" on public.events;
create policy "events anon insert" on public.events for insert to anon, authenticated with check (true);
drop policy if exists "events admin read" on public.events;
create policy "events admin read" on public.events for select using (public.is_admin());

-- one row per week: open it in Table Editor → funnel_weekly
create or replace view public.funnel_weekly with (security_invoker = true) as
select date_trunc('week', created_at)::date as week,
       count(*) filter (where name = 'view')       as views,
       count(*) filter (where name = 'view' and source <> '') as visits,
       count(*) filter (where name = 'case_open')  as cases_opened,
       count(*) filter (where name = 'brief_open') as briefs_opened,
       count(*) filter (where name = 'telegram')   as telegram_clicks,
       count(*) filter (where name = 'lead')       as leads,
       count(*) filter (where name = 'brief_step') as briefs_left,
       count(*) filter (where name = 'brief_fail') as send_failures,
       count(*) filter (where name = 'quiz_done')  as checklists_done
from public.events group by 1 order by 1 desc;

-- where the visits come from, last 30 days
create or replace view public.visits_by_source with (security_invoker = true) as
select source, count(*) as visits from public.events
where name = 'view' and source <> '' and created_at > now() - interval '30 days' group by 1 order by 2 desc;

-- where unsent briefs stop, last 90 days: 0 nothing answered, 1 for whom, 2 what, 3 when, 4 budget, 5 details and contact
create or replace view public.brief_stops with (security_invoker = true) as
select detail as last_question, count(*) as briefs from public.events
where name = 'brief_step' and created_at > now() - interval '90 days' group by 1 order by 1;
