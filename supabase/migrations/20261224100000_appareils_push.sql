-- Notifications push, PR P1 : les téléphones à prévenir (24/12/2026).
--
-- Quand une personne accepte les notifications dans l'app, Expo donne à son téléphone une adresse
-- (« jeton », ExponentPushToken[…]). L'app l'enregistre ici ; la PR P2 enverra les notifications aux
-- téléphones de la personne, comme `envoyer-emails` envoie les e-mails.
--
-- Un jeton = un téléphone, donc UN SEUL compte à la fois : si quelqu'un d'autre se connecte sur le même
-- téléphone, le jeton passe à son compte. Sinon, le nouveau verrait les notifications de l'ancien.

create type public.push_platform as enum ('ios', 'android');

create table public.push_devices (
  token text primary key
    check (char_length(token) <= 200 and token ~ '^Expo(nent)?PushToken\[[^][[:space:]]+\]$'),
  user_id uuid not null references public.profiles (id) on delete cascade,
  platform public.push_platform not null,
  created_at timestamptz not null default now(),
  -- Mis à jour à chaque ouverture de l'app : sert à oublier les vieux téléphones.
  last_seen_at timestamptz not null default now()
);
create index push_devices_user_idx on public.push_devices (user_id, last_seen_at desc);

comment on table public.push_devices is
  'Les téléphones qui reçoivent les notifications push. Remplie par register_push_device seulement.';

-- ---------------------------------------------------------------- Règles d'accès
-- Chacun lit et retire SES téléphones. L'ajout passe par la fonction ci-dessous.
alter table public.push_devices enable row level security;
revoke all on public.push_devices from anon, authenticated;
grant select, delete on public.push_devices to authenticated;

create policy "Lire ses téléphones" on public.push_devices
for select to authenticated using (user_id = (select auth.uid()));
create policy "Retirer un de ses téléphones" on public.push_devices
for delete to authenticated using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------- Enregistrer un téléphone
-- « security definer » : il faut pouvoir reprendre le jeton à l'ancien compte du téléphone, ce que les
-- règles d'accès interdisent. On garde les 10 téléphones vus le plus récemment par compte.
create or replace function public.register_push_device(p_token text, p_platform public.push_platform)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
begin
  if v_user_id is null then
    raise exception 'Connecte-toi pour continuer.' using hint = '401:unauthenticated';
  end if;
  -- Un compte supprimé garde quelques minutes un jeton de session valable : on n'enregistre rien pour lui.
  if not exists (select 1 from public.profiles where id = v_user_id and status = 'active') then
    raise exception 'Ce compte est suspendu.' using hint = '403:account_inactive';
  end if;

  insert into public.push_devices as d (token, user_id, platform)
  values (p_token, v_user_id, p_platform)
  on conflict (token) do update set
    user_id = excluded.user_id,
    platform = excluded.platform,
    created_at = case when d.user_id = excluded.user_id then d.created_at else now() end,
    last_seen_at = now();

  delete from public.push_devices
  where user_id = v_user_id and token <> p_token and token not in (
    select token from public.push_devices
    where user_id = v_user_id and token <> p_token
    order by last_seen_at desc
    limit 9
  );
end;
$$;
revoke execute on function public.register_push_device(text, public.push_platform) from public, anon;
grant execute on function public.register_push_device(text, public.push_platform) to authenticated;

-- ---------------------------------------------------------------- Suppression du compte (RGPD)
-- Le compte est anonymisé (la ligne reste) : on efface ses téléphones à la main, comme les favoris.
create or replace function public.forget_deleted_user_push_devices()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.push_devices where user_id = new.id;
  return new;
end;
$$;
revoke execute on function public.forget_deleted_user_push_devices() from public, anon, authenticated;

create trigger forget_deleted_user_push_devices
after update of status on public.profiles
for each row when (new.status = 'deleted' and old.status <> 'deleted')
execute function public.forget_deleted_user_push_devices();
