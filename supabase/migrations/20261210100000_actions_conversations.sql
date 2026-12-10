-- Messagerie : actions sur plusieurs conversations (bouton « ⋮ » → « Choisir des discussions »).
-- Marquer comme lu / non lu, archiver / désarchiver, supprimer.
--
-- Une conversation est partagée entre le client et le prestataire : ces actions ne valent
-- QUE pour la personne qui les fait. Elles sont rangées dans un « état par participant »
-- (conversation_states), jamais dans la conversation elle-même. Rien n'est effacé :
-- « supprimer » cache la conversation et les messages d'avant, l'admin et la modération
-- voient toujours tout.

-- ---------------------------------------------------------------- Table
create table public.conversation_states (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- Archivée : hors de « Toutes », visible dans « Archivées ». Remis à null quand l'autre
  -- personne écrit (trigger plus bas).
  archived_at timestamptz,
  -- Supprimée pour moi à cette date : la conversation est cachée tant qu'aucun message
  -- plus récent n'arrive, puis le fil ne montre que les messages d'après.
  deleted_at timestamptz,
  -- « Marquée non lue » à la main : compte pour 1 non-lu, sans toucher au vrai compteur.
  marked_unread boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);
create index conversation_states_user_idx on public.conversation_states (user_id);

-- ---------------------------------------------------------------- Règles d'accès
-- Je ne lis et n'écris que MES lignes, et seulement pour une conversation dont je suis
-- participant. Le site passe par update_my_conversations (ci-dessous), mais une écriture
-- directe reste cadrée par ces règles.
alter table public.conversation_states enable row level security;
revoke all on public.conversation_states from anon;
grant select, insert, update, delete on public.conversation_states to authenticated;

create policy "Lire mon état de conversation" on public.conversation_states
for select to authenticated
using (user_id = (select auth.uid()) and public.is_conversation_participant(conversation_id));

create policy "Créer mon état de conversation" on public.conversation_states
for insert to authenticated
with check (user_id = (select auth.uid()) and public.is_conversation_participant(conversation_id));

create policy "Modifier mon état de conversation" on public.conversation_states
for update to authenticated
using (user_id = (select auth.uid()) and public.is_conversation_participant(conversation_id))
with check (user_id = (select auth.uid()) and public.is_conversation_participant(conversation_id));

create policy "Retirer mon état de conversation" on public.conversation_states
for delete to authenticated
using (user_id = (select auth.uid()) and public.is_conversation_participant(conversation_id));

-- ---------------------------------------------------------------- Lire une conversation
-- Comme avant, et en plus : ouvrir la conversation (ou la marquer lue) retire « non lue ».
create or replace function public.mark_conversation_read(p_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_conversation public.conversations;
  v_me uuid := (select auth.uid());
begin
  select * into v_conversation from public.conversations
  where id = p_conversation_id and (client_id = v_me or provider_user_id = v_me);
  if v_conversation.id is null then
    raise exception 'Conversation introuvable.' using hint = '404:conversation_not_found';
  end if;
  update public.messages set read_at = clock_timestamp(), updated_at = clock_timestamp()
  where conversation_id = p_conversation_id and sender_id <> v_me and read_at is null;
  update public.conversations set
    unread_count_client = case when client_id = v_me then 0 else unread_count_client end,
    unread_count_provider = case when client_id = v_me then unread_count_provider else 0 end
  where id = p_conversation_id;
  update public.conversation_states set marked_unread = false, updated_at = clock_timestamp()
  where conversation_id = p_conversation_id and user_id = v_me and marked_unread;
end;
$$;

-- ---------------------------------------------------------------- Agir sur plusieurs conversations
-- p_action : read | unread | archive | unarchive | delete. Tout ou rien : si une seule
-- conversation n'est pas à moi, rien ne change (404, on ne dit pas qu'elle existe).
create or replace function public.update_my_conversations(p_ids uuid[], p_action text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_id uuid;
  v_now timestamptz := clock_timestamp();
begin
  if v_me is null then
    raise exception 'Connecte-toi pour continuer.' using hint = '401:unauthenticated';
  end if;
  if p_action is null or p_action not in ('read', 'unread', 'archive', 'unarchive', 'delete') then
    raise exception 'Action inconnue.' using hint = '400:invalid_input';
  end if;
  if coalesce(cardinality(p_ids), 0) = 0 then
    raise exception 'Choisis au moins une conversation.' using hint = '400:invalid_input';
  end if;
  if exists (
    select 1 from unnest(p_ids) as ids(id)
    where not exists (
      select 1 from public.conversations c
      where c.id = ids.id and (c.client_id = v_me or c.provider_user_id = v_me)
    )
  ) then
    raise exception 'Conversation introuvable.' using hint = '404:conversation_not_found';
  end if;

  foreach v_id in array (select array_agg(distinct x) from unnest(p_ids) as x) loop
    insert into public.conversation_states (conversation_id, user_id, updated_at)
    values (v_id, v_me, v_now)
    on conflict (conversation_id, user_id) do nothing;

    case p_action
      when 'read' then
        perform public.mark_conversation_read(v_id);
      when 'unread' then
        update public.conversation_states set marked_unread = true, updated_at = v_now
        where conversation_id = v_id and user_id = v_me;
      when 'archive' then
        update public.conversation_states set archived_at = v_now, updated_at = v_now
        where conversation_id = v_id and user_id = v_me;
      when 'unarchive' then
        update public.conversation_states set archived_at = null, updated_at = v_now
        where conversation_id = v_id and user_id = v_me;
      when 'delete' then
        update public.conversation_states set
          deleted_at = v_now, archived_at = null, marked_unread = false, updated_at = v_now
        where conversation_id = v_id and user_id = v_me;
        -- Mes non-lus repartent de zéro (les messages ne sont pas marqués « lus » pour
        -- autant : l'autre personne ne voit aucun changement).
        update public.conversations set
          unread_count_client = case when client_id = v_me then 0 else unread_count_client end,
          unread_count_provider = case when client_id = v_me then unread_count_provider else 0 end
        where id = v_id;
    end case;
  end loop;
end;
$$;

-- ---------------------------------------------------------------- Un nouveau message arrive
-- Ma conversation archivée revient dans « Toutes » quand l'AUTRE personne écrit. Une
-- conversation supprimée réapparaît d'elle-même (la liste compare last_message_at et deleted_at).
create or replace function public.unarchive_on_new_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.conversation_states set archived_at = null, updated_at = clock_timestamp()
  where conversation_id = new.conversation_id
    and user_id <> new.sender_id
    and archived_at is not null;
  return new;
end;
$$;

create trigger messages_unarchive_conversation
after insert on public.messages
for each row execute function public.unarchive_on_new_message();

-- ---------------------------------------------------------------- La liste
-- Même vue qu'avant (colonnes dans le même ordre), avec :
-- - les conversations supprimées cachées tant qu'aucun message plus récent n'est arrivé ;
-- - unread_count : au moins 1 si je l'ai marquée non lue ;
-- - deux colonnes à la fin : archived et deleted_at (pour ne montrer que la suite du fil).
create or replace view public.my_conversations as
select
  conv.id,
  case when conv.client_id = (select auth.uid()) then 'client' else 'provider' end as side,
  conv.last_message_at,
  to_jsonb(conv) as conversation,
  public.public_user_json(other) as other_participant,
  p.display_name as provider_name,
  (
    select to_jsonb(m) from public.messages m
    where m.conversation_id = conv.id
      and (st.deleted_at is null or m.created_at > st.deleted_at)
    order by m.created_at desc, m.id desc
    limit 1
  ) as last_message,
  greatest(
    case when conv.client_id = (select auth.uid())
      then conv.unread_count_client else conv.unread_count_provider end,
    case when coalesce(st.marked_unread, false) then 1 else 0 end
  ) as unread_count,
  st.archived_at is not null as archived,
  st.deleted_at
from public.conversations conv
join public.quote_requests r on r.id = conv.quote_request_id
join public.provider_profiles p on p.id = r.provider_id
join public.profiles other on other.id = case
  when conv.client_id = (select auth.uid()) then conv.provider_user_id else conv.client_id end
left join public.conversation_states st
  on st.conversation_id = conv.id and st.user_id = (select auth.uid())
where (conv.client_id = (select auth.uid()) or conv.provider_user_id = (select auth.uid()))
  and (st.deleted_at is null or conv.last_message_at > st.deleted_at);

revoke all on public.my_conversations from anon;
grant select on public.my_conversations to authenticated;

-- ---------------------------------------------------------------- Droits d'exécution
revoke execute on function public.unarchive_on_new_message() from public, anon, authenticated;
revoke execute on function public.update_my_conversations(uuid[], text) from public, anon;
grant execute on function public.update_my_conversations(uuid[], text) to authenticated;
