-- S10b : les favoris liés au compte (avant : dans le navigateur ou le téléphone seulement).
-- Chacun lit, ajoute et retire SES favoris ; on n'ajoute qu'un prestataire publié.

create table public.favorites (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  provider_id uuid not null references public.provider_profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, provider_id)
);
create index favorites_user_idx on public.favorites (user_id, created_at desc);

alter table public.favorites enable row level security;
revoke all on public.favorites from anon;
revoke insert, update, delete on public.favorites from authenticated;
grant select, delete on public.favorites to authenticated;
grant insert (provider_id) on public.favorites to authenticated;

create policy "Lire ses favoris" on public.favorites
for select to authenticated using (user_id = (select auth.uid()));
create policy "Ajouter un prestataire publié à ses favoris" on public.favorites
for insert to authenticated
with check (user_id = (select auth.uid()) and public.is_provider_public(provider_id));
create policy "Retirer un favori" on public.favorites
for delete to authenticated using (user_id = (select auth.uid()));

-- Supprimer son compte (RGPD, S10) efface aussi ses favoris : le compte est anonymisé (la ligne
-- reste), donc le « on delete cascade » ne joue pas. Un déclencheur évite de réécrire delete_my_account.
create or replace function public.forget_deleted_user_favorites()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.favorites where user_id = new.id;
  return new;
end;
$$;
revoke execute on function public.forget_deleted_user_favorites() from public, anon, authenticated;

create trigger forget_deleted_user_favorites
after update of status on public.profiles
for each row when (new.status = 'deleted' and old.status <> 'deleted')
execute function public.forget_deleted_user_favorites();
