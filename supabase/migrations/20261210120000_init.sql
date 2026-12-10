-- Gentleman Code : schéma initial du MVP
-- Contenus programmés, profils, journal des actions avec barème vérifié côté serveur,
-- parrainage et prix de l'abonnement modifiable sans nouvelle version de l'app.

create schema if not exists private;
revoke all on schema private from public;

create type public.pillar as enum ('style', 'manners', 'character', 'family', 'success', 'body');
create type public.niche as enum ('seduction', 'in_laws', 'young_dad', 'general');
create type public.action_type as enum ('read', 'quiz', 'challenge', 'proof', 'streak_bonus', 'share', 'referral');

-- ---------------------------------------------------------------------------
-- Configuration (une seule ligne) : prix de l'abonnement affiché dans l'app.
-- Se modifie depuis le tableau de bord Supabase (Table Editor).
-- ---------------------------------------------------------------------------
create table public.app_config (
  id smallint primary key default 1 check (id = 1),
  subscription_price numeric(6, 2) not null default 2.99 check (subscription_price > 0),
  subscription_currency char(3) not null default 'EUR',
  updated_at timestamptz not null default now()
);
insert into public.app_config default values;

alter table public.app_config enable row level security;
create policy "Tout le monde lit la configuration" on public.app_config
  for select to anon, authenticated using (true);
grant select on public.app_config to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Contenus du jour (bilingues). publish_on programme un contenu à une date ;
-- sans date, il entre dans la rotation.
-- ---------------------------------------------------------------------------
create table public.contents (
  id text primary key,
  pillar public.pillar not null,
  format text not null check (format in ('article', 'video', 'photo')),
  media_url text,
  publish_on date unique,
  niches public.niche[],
  title jsonb not null check (title ? 'fr' and title ? 'en'),
  rule jsonb not null check (rule ? 'fr' and rule ? 'en'),
  body jsonb not null check (body ? 'fr' and body ? 'en'),
  challenge jsonb not null check (challenge ? 'fr' and challenge ? 'en'),
  quiz jsonb not null default '[]' check (jsonb_typeof(quiz) = 'array'),
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.contents enable row level security;
create policy "Les membres lisent les contenus publiés" on public.contents
  for select to authenticated using (published);
grant select on public.contents to authenticated;

-- ---------------------------------------------------------------------------
-- Profils
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 40),
  niche public.niche not null default 'general',
  language text not null default 'fr' check (language in ('fr', 'en')),
  notification_time time,
  baseline jsonb not null default '{}' check (jsonb_typeof(baseline) = 'object'),
  referral_code text not null unique check (referral_code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  -- La clé étrangère valide le code du parrain sans exposer les autres profils.
  referred_by text references public.profiles (referral_code) on update cascade on delete set null,
  referral_rewarded boolean not null default false,
  onboarded boolean not null default false,
  created_at timestamptz not null default now(),
  constraint no_self_referral check (referred_by is distinct from referral_code)
);

alter table public.profiles enable row level security;
create policy "Chacun lit son profil" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "Chacun crée son profil" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "Chacun modifie son profil" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
grant select, insert, update on public.profiles to authenticated;

-- Champs que l'utilisateur ne peut pas changer : code de parrainage, parrain une fois choisi,
-- récompense déjà versée.
create function private.protect_profile() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  -- Les fonctions du serveur (rôle propriétaire) gardent la main sur ces champs.
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.referral_rewarded := false;
    return new;
  end if;
  new.referral_code := old.referral_code;
  new.referral_rewarded := old.referral_rewarded;
  if old.referred_by is not null then
    new.referred_by := old.referred_by;
  end if;
  return new;
end;
$$;

create trigger protect_profile before insert or update on public.profiles
  for each row execute function private.protect_profile();

-- ---------------------------------------------------------------------------
-- Journal des actions : la source de vérité des points.
-- ---------------------------------------------------------------------------
create table public.user_actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type public.action_type not null,
  day date not null,
  content_id text references public.contents (id) on delete set null,
  pillar public.pillar,
  points integer not null default 0,
  created_at timestamptz not null default now()
);

create unique index user_actions_once_per_day on public.user_actions (user_id, type, day)
  where type in ('read', 'quiz', 'challenge', 'proof', 'streak_bonus');
create index user_actions_user_created on public.user_actions (user_id, created_at);
create index user_actions_content on public.user_actions (content_id);

alter table public.user_actions enable row level security;
create policy "Chacun lit ses actions" on public.user_actions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Chacun enregistre ses actions" on public.user_actions
  for insert to authenticated with check ((select auth.uid()) = user_id);
grant select, insert on public.user_actions to authenticated;

-- Barème (identique à src/domain/gamification.ts).
create function private.points_for(t public.action_type) returns integer
language sql immutable set search_path = '' as $$
  select case t
    when 'read' then 10
    when 'quiz' then 15
    when 'challenge' then 25
    when 'proof' then 25
    when 'streak_bonus' then 100
    when 'share' then 20
    when 'referral' then 200
  end;
$$;

-- Vérifie chaque action envoyée par l'app et fixe ses points.
create function private.validate_action() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare
  active_days integer;
begin
  -- Le parrainage n'est versé que par le serveur (voir reward_referrer).
  if new.type = 'referral' and current_user in ('anon', 'authenticated') then
    raise exception 'referral actions are granted by the server' using errcode = '42501';
  end if;

  -- Le jour local de l'app doit rester proche de la date du serveur (fuseaux horaires).
  if current_user in ('anon', 'authenticated') and new.day not between current_date - 1 and current_date + 1 then
    raise exception 'day out of range' using errcode = '22023';
  end if;

  if new.type = 'proof' and not exists (
    select 1 from public.user_actions a
    where a.user_id = new.user_id and a.type = 'challenge' and a.day = new.day
  ) then
    raise exception 'challenge required before proof' using errcode = '23514';
  end if;

  if new.type = 'share' and exists (
    select 1 from public.user_actions a
    where a.user_id = new.user_id and a.type = 'share'
      and date_trunc('week', a.day) = date_trunc('week', new.day)
  ) then
    raise exception 'share already rewarded this week' using errcode = '23505';
  end if;

  -- Bonus de série : au moins 6 jours actifs sur les 7 derniers (un joker), dont aujourd'hui.
  if new.type = 'streak_bonus' then
    select count(distinct a.day) into active_days
    from public.user_actions a
    where a.user_id = new.user_id
      and a.type in ('read', 'quiz', 'challenge')
      and a.day between new.day - 6 and new.day;
    if active_days < 6 or not exists (
      select 1 from public.user_actions a
      where a.user_id = new.user_id and a.day = new.day and a.type in ('read', 'quiz', 'challenge')
    ) then
      raise exception 'streak not reached' using errcode = '23514';
    end if;
  end if;

  new.points := private.points_for(new.type);
  return new;
end;
$$;

-- Les triggers SECURITY INVOKER ci-dessous appellent points_for avec le rôle de l'utilisateur.
-- Le schéma private n'est pas exposé par l'API : cette autorisation ne le rend pas accessible depuis l'app.
grant usage on schema private to authenticated;
grant execute on function private.points_for(public.action_type) to authenticated;

create trigger validate_action before insert on public.user_actions
  for each row execute function private.validate_action();

-- Quand un filleul atteint le rang 2 (500 points), son parrain reçoit 200 points, une seule fois.
-- SECURITY DEFINER : le filleul ne peut ni lire ni écrire les données du parrain.
-- La fonction vit dans le schéma privé (non exposé par l'API) et n'est appelée que par le trigger.
create function private.reward_referrer() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  referee public.profiles%rowtype;
  referrer_id uuid;
  total integer;
begin
  select * into referee from public.profiles where id = new.user_id;
  if referee.id is null or referee.referred_by is null or referee.referral_rewarded then
    return null;
  end if;

  select coalesce(sum(points), 0) into total from public.user_actions where user_id = new.user_id;
  if total < 500 then
    return null;
  end if;

  select id into referrer_id from public.profiles where referral_code = referee.referred_by;
  if referrer_id is null then
    return null;
  end if;

  update public.profiles set referral_rewarded = true where id = referee.id;
  insert into public.user_actions (user_id, type, day, points)
  values (referrer_id, 'referral', current_date, private.points_for('referral'));
  return null;
end;
$$;

revoke execute on function private.reward_referrer() from public;

create trigger reward_referrer after insert on public.user_actions
  for each row when (new.type <> 'referral') execute function private.reward_referrer();
