-- ============================================================
-- PODIUM LIVE - Schema PostgreSQL / Supabase
-- A executer dans Supabase > SQL Editor (une seule fois)
-- ============================================================
create extension if not exists pgcrypto;

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name varchar(100) not null check (length(trim(name)) > 0),
  school varchar(150) not null check (length(trim(school)) > 0),
  color varchar(7) not null default '#2563EB' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Pas de doublon de nom (insensible a la casse)
create unique index if not exists teams_name_unique on public.teams (lower(trim(name)));
create index if not exists teams_school_idx on public.teams (lower(school));

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  name varchar(150) not null,
  description text,
  order_index integer not null,
  status varchar(20) not null default 'pending' check (status in ('pending','active','completed')),
  created_at timestamptz not null default now()
);
create index if not exists events_order_idx on public.events (order_index);

create table if not exists public.scores (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  score integer not null check (score >= 0 and score <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint scores_team_event_unique unique (team_id, event_id)
);
create index if not exists scores_event_idx on public.scores (event_id);
create index if not exists scores_team_idx on public.scores (team_id);
create index if not exists scores_updated_idx on public.scores (updated_at desc);

-- updated_at automatique
create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists teams_updated on public.teams;
create trigger teams_updated before update on public.teams for each row execute function public.set_updated_at();
drop trigger if exists scores_updated on public.scores;
create trigger scores_updated before update on public.scores for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- Classement : seuls les scores reellement saisis sont comptes.
-- Departage : plus de 100, puis plus de 99, etc. (cle tie_key).
-- Egalite persistante => meme rank_position (ex aequo).
-- ------------------------------------------------------------
create or replace view public.leaderboard with (security_invoker = true) as
with agg as (
  select t.id as team_id, t.name, t.school, t.color,
         coalesce(sum(s.score), 0)::int as total_score,
         coalesce(round(avg(s.score)::numeric, 1), 0) as average_score,
         count(s.id)::int as completed_events,
         coalesce(sum(power(101::numeric, s.score)), 0) as tie_key
  from public.teams t
  left join public.scores s on s.team_id = t.id
  group by t.id
)
select team_id, name, school, color, total_score, average_score, completed_events,
       rank() over (order by total_score desc, tie_key desc)::int as rank_position
from agg;

-- ------------------------------------------------------------
-- Securite (RLS) : lecture publique, ecriture reservee aux organisateurs connectes
-- ------------------------------------------------------------
alter table public.teams enable row level security;
alter table public.events enable row level security;
alter table public.scores enable row level security;

do $$
declare t text;
begin
  foreach t in array array['teams','events','scores'] loop
    execute format('drop policy if exists "lecture publique" on public.%I', t);
    execute format('drop policy if exists "ecriture organisateurs" on public.%I', t);
    execute format('create policy "lecture publique" on public.%I for select to anon, authenticated using (true)', t);
    execute format('create policy "ecriture organisateurs" on public.%I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

grant select on public.leaderboard to anon, authenticated;

-- ------------------------------------------------------------
-- Temps reel
-- ------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['teams','events','scores'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
