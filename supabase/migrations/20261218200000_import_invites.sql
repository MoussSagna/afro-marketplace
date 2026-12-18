-- Invités d'un événement, PR 4 : import CSV en une fois (18/12/2026).
--
-- Le plan de l'import (lignes ajoutées, invités mis à jour, doublons ignorés) est calculé côté
-- client par la règle partagée `planEventGuestImport`. Cette fonction ne fait que l'écrire, en UNE
-- transaction : une ligne refusée (doublon apparu entre-temps, maximum de 5 000, événement qui n'est
-- pas le mien) annule tout l'import. Elle s'exécute avec les droits de l'appelant (security invoker) :
-- RLS, droits sur les colonnes et triggers des invités s'appliquent ligne par ligne, comme pour un
-- ajout depuis le formulaire. On ne fait donc confiance à rien de ce que le client envoie.
--
-- p_rows : tableau JSON, une entrée par écriture, dans l'ordre du fichier :
--   { "id"?: uuid (mise à jour), "first_name", "last_name", "email"?, "phone"?, "status",
--     "group_name"?, "companions", "children", "notes"? }
-- Renvoie les invités écrits, dans le même ordre.

create or replace function public.import_event_guests(p_event_id uuid, p_rows jsonb)
returns setof public.event_guests
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_row jsonb;
  v_guest public.event_guests;
begin
  if jsonb_typeof(p_rows) is distinct from 'array'
    or jsonb_array_length(p_rows) = 0
    or jsonb_array_length(p_rows) > 1000 then
    raise exception 'Entre 1 et 1 000 invités par import.' using hint = '400:invalid_input';
  end if;
  if not public.is_my_event(p_event_id) then
    raise exception 'Événement introuvable.' using hint = '404:event_not_found';
  end if;

  for v_row in select value from jsonb_array_elements(p_rows) with ordinality order by ordinality loop
    if v_row ? 'id' then
      update public.event_guests set
        first_name = v_row ->> 'first_name',
        last_name = v_row ->> 'last_name',
        email = v_row ->> 'email',
        phone = v_row ->> 'phone',
        status = (v_row ->> 'status')::public.event_guest_status,
        group_name = v_row ->> 'group_name',
        companions = (v_row ->> 'companions')::int,
        children = (v_row ->> 'children')::int,
        notes = v_row ->> 'notes'
      where id = (v_row ->> 'id')::uuid and event_id = p_event_id
      returning * into v_guest;
      if not found then
        raise exception 'Invité introuvable.' using hint = '404:guest_not_found';
      end if;
    else
      insert into public.event_guests (
        event_id, first_name, last_name, email, phone, status, group_name, companions, children, notes
      ) values (
        p_event_id,
        v_row ->> 'first_name',
        v_row ->> 'last_name',
        v_row ->> 'email',
        v_row ->> 'phone',
        (v_row ->> 'status')::public.event_guest_status,
        v_row ->> 'group_name',
        (v_row ->> 'companions')::int,
        (v_row ->> 'children')::int,
        v_row ->> 'notes'
      )
      returning * into v_guest;
    end if;
    return next v_guest;
  end loop;
end;
$$;

revoke execute on function public.import_event_guests(uuid, jsonb) from public, anon;
grant execute on function public.import_event_guests(uuid, jsonb) to authenticated;
