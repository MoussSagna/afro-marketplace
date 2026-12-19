-- Invités d'un événement (onglet « Invités », 17/12/2026, PR 1 : données et API).
--
-- - Un invité appartient à UN événement (on delete cascade) ; seul l'organisateur le lit et le
--   modifie, tant que l'événement n'est pas supprimé (RLS via is_my_event). Un autre compte ne
--   voit rien : pour lui l'événement « n'existe pas ».
-- - C'est l'organisateur qui note la réponse (pending / confirmed / declined) : aucune invitation
--   n'est envoyée pour l'instant. L'envoi (lien personnel, relances) viendra dans une table à part.
-- - Doublons dans un même événement : même e-mail ou même téléphone = REFUSÉ (409), avec les mêmes
--   règles de comparaison que rules/eventGuest.ts (normalizeGuestEmail, normalizeGuestPhone).
--   Un même nom est accepté (deux personnes peuvent s'appeler pareil) : l'écran prévient seulement.
-- - Données de personnes sans compte Wenzee : effacées avec l'événement et à la suppression du
--   compte de l'organisateur (RGPD, question n° 53).
-- Erreurs métier : hint = '<statut>:<code>'.

create type public.event_guest_status as enum ('pending', 'confirmed', 'declined');

-- ---------------------------------------------------------------- Comparaison des doublons
-- normalizeGuestPhone : seulement les chiffres, indicatif français (+33 ou 0033) remplacé par 0.
create or replace function public.guest_phone_key(p_phone text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when p_phone is null then null
    when regexp_replace(p_phone, '\D', '', 'g') like '0033%'
      then '0' || substr(regexp_replace(p_phone, '\D', '', 'g'), 5)
    when btrim(p_phone) like '+33%'
      then '0' || substr(regexp_replace(p_phone, '\D', '', 'g'), 3)
    else regexp_replace(p_phone, '\D', '', 'g')
  end;
$$;

-- ---------------------------------------------------------------- Table
create table public.event_guests (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  first_name text not null check (char_length(btrim(first_name)) between 1 and 60),
  last_name text not null check (char_length(btrim(last_name)) between 1 and 60),
  -- Mêmes règles que eventGuestInputSchema (vérifiées aussi ici : on ne fait pas confiance au client).
  email text check (
    email is null or (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
  ),
  phone text check (
    phone is null or (
      phone ~ '^\+?[0-9\s.-]+$'
      and char_length(regexp_replace(phone, '\D', '', 'g')) between 6 and 15
    )
  ),
  status public.event_guest_status not null default 'pending',
  group_name text check (group_name is null or char_length(group_name) between 1 and 40),
  companions int not null default 0 check (companions between 0 and 20),
  children int not null default 0 check (children between 0 and 20),
  notes text check (notes is null or char_length(notes) between 1 and 280),
  -- Les clés de comparaison des doublons, calculées par la base.
  email_key text generated always as (lower(btrim(email))) stored,
  phone_key text generated always as (public.guest_phone_key(phone)) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index event_guests_event_idx on public.event_guests (event_id, created_at);
-- Le filet de sécurité des doublons (deux ajouts simultanés) ; le trigger donne le bon message.
create unique index event_guests_email_unique on public.event_guests (event_id, email_key)
  where email_key is not null;
create unique index event_guests_phone_unique on public.event_guests (event_id, phone_key)
  where phone_key is not null;

create trigger event_guests_set_updated_at
before update on public.event_guests
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------- Règles
-- Ajouter ou modifier un invité : dans MON événement non supprimé (404 sinon, on ne révèle rien),
-- 5 000 invités au plus, pas d'e-mail ni de téléphone déjà pris dans l'événement.
create or replace function public.check_event_guest()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_my_event(new.event_id) then
    raise exception 'Événement introuvable.' using hint = '404:event_not_found';
  end if;
  if tg_op = 'UPDATE' and new.event_id <> old.event_id then
    raise exception 'Un invité ne change pas d’événement.' using hint = '400:invalid_input';
  end if;
  if tg_op = 'INSERT' and (
    select count(*) from public.event_guests where event_id = new.event_id
  ) >= 5000 then
    raise exception '5000 invités maximum par événement.' using hint = '422:too_many_guests';
  end if;
  if new.email is not null and exists (
    select 1 from public.event_guests
    where event_id = new.event_id and id <> new.id and email_key = lower(btrim(new.email))
  ) then
    raise exception 'Un autre invité a déjà cette adresse e-mail.'
      using hint = '409:guest_email_taken';
  end if;
  if new.phone is not null and exists (
    select 1 from public.event_guests
    where event_id = new.event_id and id <> new.id and phone_key = public.guest_phone_key(new.phone)
  ) then
    raise exception 'Un autre invité a déjà ce numéro de téléphone.'
      using hint = '409:guest_phone_taken';
  end if;
  return new;
end;
$$;

create trigger event_guests_check
before insert or update on public.event_guests
for each row execute function public.check_event_guest();

-- Réservé à un organisateur CLIENT (comptes séparés), comme les prestataires d'un événement.
create trigger event_guests_client_only
before insert or update on public.event_guests
for each row execute function public.require_client_event_owner();

-- ---------------------------------------------------------------- Droits
alter table public.event_guests enable row level security;
revoke all on public.event_guests from anon;
revoke all on public.event_guests from authenticated;

grant select, delete on public.event_guests to authenticated;
grant insert (
  event_id, first_name, last_name, email, phone, status, group_name, companions, children, notes
) on public.event_guests to authenticated;
-- Pas event_id : un invité reste dans son événement.
grant update (
  first_name, last_name, email, phone, status, group_name, companions, children, notes
) on public.event_guests to authenticated;

create policy "Lire les invités de ses événements" on public.event_guests
for select to authenticated using (public.is_my_event(event_id));
create policy "Ajouter un invité à son événement" on public.event_guests
for insert to authenticated with check (public.is_my_event(event_id));
create policy "Modifier les invités de ses événements" on public.event_guests
for update to authenticated
using (public.is_my_event(event_id)) with check (public.is_my_event(event_id));
create policy "Supprimer les invités de ses événements" on public.event_guests
for delete to authenticated using (public.is_my_event(event_id));

-- ---------------------------------------------------------------- Suppression du compte (RGPD)
-- Le compte est anonymisé (la ligne reste) : le « on delete cascade » ne joue pas. Comme pour les
-- favoris, un déclencheur efface les invités de ses événements sans réécrire delete_my_account.
create or replace function public.forget_deleted_user_guests()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.event_guests g
  using public.events e
  where e.id = g.event_id and e.client_id = new.id;
  return new;
end;
$$;

create trigger forget_deleted_user_guests
after update of status on public.profiles
for each row when (new.status = 'deleted' and old.status <> 'deleted')
execute function public.forget_deleted_user_guests();

revoke execute on function
  public.check_event_guest(),
  public.forget_deleted_user_guests()
from public, anon, authenticated;
