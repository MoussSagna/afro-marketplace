-- S2 : les comptes.
-- Supabase Auth gère l'email, le mot de passe et les codes (table auth.users).
-- Notre table public.profiles porte le reste du compte (prénom, rôles, ville…),
-- avec la MÊME clé que auth.users : un profil par compte, créé automatiquement.

create type public.user_role as enum ('client', 'provider', 'admin');
create type public.user_status as enum ('active', 'suspended', 'banned', 'deleted');
create type public.auth_provider as enum ('email', 'google', 'apple');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  -- Copie de auth.users.email (gardée à jour par un trigger), pratique pour l'admin.
  email text not null,
  first_name text not null check (char_length(first_name) between 1 and 50),
  -- « - » tant que la personne ne l'a pas donné (l'inscription ne demande que le prénom).
  last_name text not null default '-' check (char_length(last_name) between 1 and 50),
  phone text,
  avatar_url text,
  city text check (city is null or char_length(city) between 1 and 80),
  -- Un compte peut cumuler les rôles ; tout le monde est « client ».
  roles public.user_role[] not null default '{client}' check (cardinality(roles) >= 1),
  auth_provider public.auth_provider not null default 'email',
  status public.user_status not null default 'active',
  notification_prefs jsonb not null default '{
    "quotes":    {"email": true,  "push": false, "sms": false},
    "messages":  {"email": true,  "push": false, "sms": false},
    "bookings":  {"email": true,  "push": false, "sms": false},
    "marketing": {"email": false, "push": false, "sms": false}
  }'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Le compte Wenzee de chaque personne inscrite (voir userSchema dans @afro/common).';

-- updated_at mis à jour à chaque modification (fonction réutilisée par les autres tables).
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- À chaque inscription (auth.users), on crée le profil.
-- Le prénom vient des « métadonnées » envoyées par l'inscription (first_name).
-- security definer : la fonction s'exécute avec les droits de son créateur,
-- car la personne qui s'inscrit n'a pas le droit d'écrire elle-même dans profiles.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, first_name, auth_provider)
  values (
    new.id,
    new.email,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'first_name'), ''), 'Membre'),
    case new.raw_app_meta_data ->> 'provider'
      when 'google' then 'google'::public.auth_provider
      when 'apple' then 'apple'::public.auth_provider
      else 'email'::public.auth_provider
    end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Si l'email change côté Auth, la copie suit.
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
after update of email on auth.users
for each row
when (old.email is distinct from new.email)
execute function public.handle_user_email_change();

-- ---------------------------------------------------------------- Règles d'accès
-- RLS activée : sans règle explicite, personne ne voit ni ne modifie rien.
alter table public.profiles enable row level security;

-- Chacun lit SON compte. (Les autres ne verront qu'une vue publique : prénom et initiale, S3/S5.)
create policy "Lire son propre compte"
on public.profiles for select
to authenticated
using (id = (select auth.uid()));

-- Chacun modifie SON compte…
create policy "Modifier son propre compte"
on public.profiles for update
to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- … mais seulement ces colonnes-là : ni les rôles, ni le statut, ni l'email.
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (first_name, last_name, phone, city, avatar_url, notification_prefs)
on public.profiles to authenticated;

-- ---------------------------------------------------------------- Comptes de démo
-- La liste affichée sur la page de connexion de démo. Remplie par seed.sql en local
-- et sur staging, VIDE en production. Lisible par tous (même non connecté).
create table public.demo_accounts (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  email text not null,
  label text not null,
  description text not null,
  roles public.user_role[] not null,
  position int not null default 0
);

alter table public.demo_accounts enable row level security;

create policy "Lire les comptes de démo"
on public.demo_accounts for select
to anon, authenticated
using (true);

revoke insert, update, delete on public.demo_accounts from anon, authenticated;
