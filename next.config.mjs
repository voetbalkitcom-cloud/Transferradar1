create extension if not exists "pgcrypto";

create type public.app_role as enum ('user', 'club_manager', 'admin');
create type public.league_type as enum ('eredivisie', 'kkd');
create type public.rumour_status as enum ('rumour', 'almost_done', 'confirmed', 'failed', 'extended');
create type public.reliability_type as enum ('low', 'medium', 'high');
create type public.vote_value as enum ('up', 'down');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  display_name text,
  role public.app_role not null default 'user',
  created_at timestamptz not null default now()
);

create table public.clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  short_name text not null,
  league public.league_type not null,
  logo_text text not null,
  primary_color text not null default '#111827',
  accent_from text not null default '#10b981',
  accent_to text not null default '#0ea5e9',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.club_managers (
  user_id uuid not null references public.profiles(id) on delete cascade,
  club_id uuid not null references public.clubs(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, club_id)
);

create table public.rumours (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  created_by uuid references public.profiles(id) on delete set null,
  player_name text not null,
  from_club_name text,
  to_club_text text not null,
  status public.rumour_status not null default 'rumour',
  reliability public.reliability_type not null default 'medium',
  reliability_score numeric(3,1) not null default 5.0 check (reliability_score >= 1 and reliability_score <= 10),
  source_name text not null,
  source_url text,
  summary text not null,
  body text,
  image_url text,
  highlighted boolean not null default false,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.rumour_votes (
  rumour_id uuid not null references public.rumours(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  value public.vote_value not null,
  created_at timestamptz not null default now(),
  primary key (rumour_id, user_id)
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  rumour_id uuid not null references public.rumours(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  body text not null,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.sponsors (
  id uuid primary key default gen_random_uuid(),
  club_id uuid references public.clubs(id) on delete cascade,
  slot text not null,
  name text not null,
  url text,
  image_url text,
  active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.manages_club(target_club uuid)
returns boolean
language sql
stable
security definer
as $$
  select public.is_admin() or exists (
    select 1 from public.club_managers
    where user_id = auth.uid() and club_id = target_club
  );
$$;

create or replace view public.rumours_with_counts as
select
  r.*,
  c.name as club_name,
  c.slug as club_slug,
  c.short_name as club_short_name,
  c.logo_text as club_logo_text,
  c.primary_color as club_primary_color,
  c.accent_from as club_accent_from,
  c.accent_to as club_accent_to,
  coalesce(sum(case when v.value = 'up' then 1 else 0 end), 0)::int as likes,
  coalesce(sum(case when v.value = 'down' then 1 else 0 end), 0)::int as dislikes,
  coalesce(count(distinct cm.id) filter (where cm.deleted_at is null), 0)::int as comments_count,
  (
    extract(epoch from r.created_at) / 3600
    + coalesce(sum(case when v.value = 'up' then 1 else 0 end), 0) * 2
    - coalesce(sum(case when v.value = 'down' then 1 else 0 end), 0) * 1.5
    + coalesce(count(distinct cm.id) filter (where cm.deleted_at is null), 0) * 3
    + case when r.highlighted then 250 else 0 end
    + r.reliability_score * 5
  ) as smart_score
from public.rumours r
join public.clubs c on c.id = r.club_id
left join public.rumour_votes v on v.rumour_id = r.id
left join public.comments cm on cm.rumour_id = r.id
where r.archived_at is null
group by r.id, c.id;

alter table public.profiles enable row level security;
alter table public.clubs enable row level security;
alter table public.club_managers enable row level security;
alter table public.rumours enable row level security;
alter table public.rumour_votes enable row level security;
alter table public.comments enable row level security;
alter table public.sponsors enable row level security;

create policy "Profiles readable by logged in users" on public.profiles for select to authenticated using (true);
create policy "Users update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "Admin manages profiles" on public.profiles for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Clubs are public" on public.clubs for select to anon, authenticated using (active = true);
create policy "Admin manages clubs" on public.clubs for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Club managers visible to admins" on public.club_managers for select to authenticated using (public.is_admin() or user_id = auth.uid());
create policy "Admin manages club managers" on public.club_managers for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Rumours are public" on public.rumours for select to anon, authenticated using (archived_at is null);
create policy "Admins and managers create rumours" on public.rumours for insert to authenticated with check (public.manages_club(club_id));
create policy "Admins and managers update rumours" on public.rumours for update to authenticated using (public.manages_club(club_id)) with check (public.manages_club(club_id));
create policy "Admins and managers delete rumours" on public.rumours for delete to authenticated using (public.manages_club(club_id));

create policy "Votes readable" on public.rumour_votes for select to anon, authenticated using (true);
create policy "Users vote once" on public.rumour_votes for insert to authenticated with check (user_id = auth.uid());
create policy "Users update own vote" on public.rumour_votes for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "Users delete own vote" on public.rumour_votes for delete to authenticated using (user_id = auth.uid());

create policy "Comments readable" on public.comments for select to anon, authenticated using (deleted_at is null);
create policy "Users add comments" on public.comments for insert to authenticated with check (user_id = auth.uid());
create policy "Users update own comments" on public.comments for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "Managers moderate comments" on public.comments for update to authenticated using (
  public.is_admin() or exists (
    select 1
    from public.rumours r
    where r.id = comments.rumour_id
    and public.manages_club(r.club_id)
  )
);

create policy "Sponsors public" on public.sponsors for select to anon, authenticated using (active = true);
create policy "Admin manages sponsors" on public.sponsors for all to authenticated using (public.is_admin()) with check (public.is_admin());
