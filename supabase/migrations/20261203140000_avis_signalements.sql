-- S7 : les avis et les signalements.
-- - Un avis par réservation terminée, laissé par son client (règle n° 6) ;
-- - la note du prestataire est recalculée à chaque changement d'avis (règle n° 8) ;
-- - le prestataire répond une seule fois, publiquement ;
-- - n'importe quel compte peut signaler un contenu (traité par l'admin en S9).
-- Erreurs métier : hint = '<statut>:<code>'.

-- ---------------------------------------------------------------- Note du prestataire (règle n° 8)
-- Moyenne des avis PUBLIÉS, arrondie au dixième (comme computeProviderRating).
create or replace function public.refresh_provider_rating()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_provider_id uuid := coalesce(new.provider_id, old.provider_id);
begin
  update public.provider_profiles p set
    rating_average = coalesce((
      select round(avg(r.rating)::numeric, 1) from public.reviews r
      where r.provider_id = v_provider_id and r.status = 'published'
    ), 0),
    rating_count = (
      select count(*) from public.reviews r
      where r.provider_id = v_provider_id and r.status = 'published'
    )
  where p.id = v_provider_id;
  return null;
end;
$$;

create trigger reviews_refresh_provider_rating
after insert or delete or update of rating, status on public.reviews
for each row execute function public.refresh_provider_rating();

-- ---------------------------------------------------------------- Lire les avis
-- L'auteur relit ses avis ; le prestataire lit tous ceux qu'il a reçus (masqués compris).
grant select on public.reviews to authenticated;
create policy "Lire ses avis (auteur ou prestataire)" on public.reviews
for select to authenticated
using (author_id = (select auth.uid()) or provider_id = public.my_provider_id());

-- Les avis reçus par le prestataire connecté, avec l'auteur (prénom + initiale).
create view public.my_received_reviews as
select
  r.id, r.created_at,
  to_jsonb(r) as review,
  public.public_user_json(a) as author
from public.reviews r
join public.profiles a on a.id = r.author_id
join public.provider_profiles p on p.id = r.provider_id
where p.user_id = (select auth.uid());

revoke all on public.my_received_reviews from anon;
grant select on public.my_received_reviews to authenticated;

-- ---------------------------------------------------------------- Laisser un avis (règle n° 6)
create or replace function public.create_review(
  p_booking_id uuid,
  p_rating int,
  p_sub_ratings jsonb default null,
  p_comment text default null
)
returns setof public.reviews
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_booking public.bookings;
  v_review public.reviews;
begin
  -- Une réservation dont la date est passée devient « terminée » (comme le faux serveur).
  perform public.complete_past_bookings();
  select * into v_booking from public.bookings where id = p_booking_id for update;
  if v_booking.id is null then
    raise exception 'Réservation introuvable.' using hint = '404:booking_not_found';
  end if;
  -- Mêmes refus que canReviewBooking.
  if v_booking.client_id <> (select auth.uid()) then
    raise exception 'Seul le client de cette réservation peut laisser un avis.'
      using hint = '403:not_your_booking';
  end if;
  if v_booking.status <> 'completed' then
    raise exception 'Tu pourras laisser un avis après l’événement.'
      using hint = '409:booking_not_completed';
  end if;
  if exists (select 1 from public.reviews where booking_id = v_booking.id) then
    raise exception 'Tu as déjà laissé un avis pour cette réservation.'
      using hint = '409:already_reviewed';
  end if;

  insert into public.reviews (
    booking_id, author_id, provider_id, rating, sub_ratings, comment, created_at, updated_at
  ) values (
    v_booking.id, v_booking.client_id, v_booking.provider_id, p_rating, p_sub_ratings,
    nullif(p_comment, ''), clock_timestamp(), clock_timestamp()
  ) returning * into v_review;
  return next v_review;
end;
$$;

-- ---------------------------------------------------------------- Répondre à un avis
create or replace function public.reply_to_review(p_review_id uuid, p_reply text)
returns setof public.reviews
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_review public.reviews;
begin
  select * into v_review from public.reviews
  where id = p_review_id and provider_id = public.my_provider_id()
  for update;
  if v_review.id is null then
    raise exception 'Avis introuvable.' using hint = '404:review_not_found';
  end if;
  -- Une seule réponse publique : elle ne se modifie pas.
  if v_review.provider_reply is not null then
    raise exception 'Tu as déjà répondu à cet avis.' using hint = '409:already_replied';
  end if;

  update public.reviews set
    provider_reply = p_reply, provider_replied_at = clock_timestamp(), updated_at = clock_timestamp()
  where id = v_review.id
  returning * into v_review;
  return next v_review;
end;
$$;

-- ---------------------------------------------------------------- Signalements
create type public.report_target_type as enum ('provider', 'review', 'message', 'media', 'user');
create type public.report_reason as enum ('fraud', 'inappropriate', 'spam', 'fake_review', 'other');
create type public.report_status as enum ('open', 'resolved', 'dismissed');

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null default auth.uid() references public.profiles (id),
  target_type public.report_target_type not null,
  target_id uuid not null,
  reason public.report_reason not null,
  details text,
  status public.report_status not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index reports_status_idx on public.reports (status, created_at);

alter table public.reports enable row level security;
revoke all on public.reports from anon;
revoke insert, update, delete on public.reports from authenticated;

-- Chacun signale en son nom et relit ses propres signalements ; l'admin les traite (S9).
grant insert (target_type, target_id, reason, details) on public.reports to authenticated;
create policy "Signaler un contenu" on public.reports
for insert to authenticated
with check (reporter_id = (select auth.uid()) and status = 'open');
create policy "Lire ses signalements" on public.reports
for select to authenticated
using (reporter_id = (select auth.uid()));

-- ---------------------------------------------------------------- Droits d'exécution
revoke execute on function
  public.create_review(uuid, int, jsonb, text),
  public.reply_to_review(uuid, text)
from public, anon;
grant execute on function
  public.create_review(uuid, int, jsonb, text),
  public.reply_to_review(uuid, text)
to authenticated;
