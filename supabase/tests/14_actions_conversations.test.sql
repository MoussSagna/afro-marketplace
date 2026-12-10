-- Tests SQL (pgTAP) des actions sur les conversations (mode sélection de la messagerie).
-- Conversation de démo cae62ebb-… : Ibrahim (client, 14c72e08-…) et Saveurs de Dakar (compte 4c57866f-…).
begin;
select plan(16);

-- ------------------------------------------------ Non connecté
set local role anon;
select throws_ok('select * from public.conversation_states', '42501', null, 'Non connecté : aucun état lisible');

-- ------------------------------------------------ Ibrahim archive et marque non lue
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "14c72e08-5d82-471c-a037-b54d4b29bb4a", "role": "authenticated"}', true);
select lives_ok(
  $$ select public.update_my_conversations(array['cae62ebb-e4bb-469b-a9ed-1886157dfa75']::uuid[], 'archive') $$,
  'Ibrahim archive sa conversation'
);
select is(
  (select archived from public.my_conversations where id = 'cae62ebb-e4bb-469b-a9ed-1886157dfa75'),
  true, 'Elle est archivée pour lui'
);
select lives_ok(
  $$ select public.update_my_conversations(array['cae62ebb-e4bb-469b-a9ed-1886157dfa75']::uuid[], 'unread') $$,
  'Ibrahim la marque non lue'
);
select is(
  (select unread_count from public.my_conversations where id = 'cae62ebb-e4bb-469b-a9ed-1886157dfa75'),
  1, '« Non lue » compte pour 1 non-lu'
);
select throws_ok(
  $$ select public.update_my_conversations(array['cae62ebb-e4bb-469b-a9ed-1886157dfa75']::uuid[], 'erase') $$,
  'P0001', 'Action inconnue.', 'Une action inconnue est refusée'
);

-- ------------------------------------------------ Rien ne change pour Saveurs de Dakar
select set_config('request.jwt.claims', '{"sub": "4c57866f-9825-4603-b41e-a352c0a571e9", "role": "authenticated"}', true);
select results_eq(
  $$ select archived, unread_count from public.my_conversations where id = 'cae62ebb-e4bb-469b-a9ed-1886157dfa75' $$,
  $$ values (false, 0) $$,
  'Le prestataire ne voit ni l’archivage ni le « non lu » d’Ibrahim'
);
select is((select count(*) from public.conversation_states), 0::bigint, 'Il ne lit pas l’état d’Ibrahim');
select throws_ok(
  $$ insert into public.conversation_states (conversation_id, user_id, archived_at)
     values ('cae62ebb-e4bb-469b-a9ed-1886157dfa75', '14c72e08-5d82-471c-a037-b54d4b29bb4a', now()) $$,
  '42501', null, 'Il ne peut pas écrire l’état d’Ibrahim'
);

-- ------------------------------------------------ Un inconnu
select set_config('request.jwt.claims', '{"sub": "11111111-1111-4111-8111-111111111111", "role": "authenticated"}', true);
select throws_ok(
  $$ select public.update_my_conversations(array['cae62ebb-e4bb-469b-a9ed-1886157dfa75']::uuid[], 'delete') $$,
  'P0001', 'Conversation introuvable.', 'Refusé pour une conversation dont on n’est pas participant'
);

-- ------------------------------------------------ Le prestataire écrit : la conversation est désarchivée
reset role;
do $$ begin
  perform public.post_message('cae62ebb-e4bb-469b-a9ed-1886157dfa75', '4c57866f-9825-4603-b41e-a352c0a571e9', 'Je reviens vers vous.');
end $$;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "14c72e08-5d82-471c-a037-b54d4b29bb4a", "role": "authenticated"}', true);
select is(
  (select archived from public.my_conversations where id = 'cae62ebb-e4bb-469b-a9ed-1886157dfa75'),
  false, 'Un message du prestataire la sort des archives'
);

-- ------------------------------------------------ Ibrahim la supprime
do $$ begin
  perform public.update_my_conversations(array['cae62ebb-e4bb-469b-a9ed-1886157dfa75']::uuid[], 'delete');
end $$;
select is(
  (select count(*) from public.my_conversations where id = 'cae62ebb-e4bb-469b-a9ed-1886157dfa75'),
  0::bigint, 'Supprimée : Ibrahim ne la voit plus'
);
select set_config('request.jwt.claims', '{"sub": "4c57866f-9825-4603-b41e-a352c0a571e9", "role": "authenticated"}', true);
select is(
  (select count(*) from public.my_conversations where id = 'cae62ebb-e4bb-469b-a9ed-1886157dfa75'),
  1::bigint, 'Le prestataire la garde'
);
reset role;
select ok(
  (select count(*) from public.messages where conversation_id = 'cae62ebb-e4bb-469b-a9ed-1886157dfa75') > 1,
  'Aucun message n’est effacé en base'
);

-- ------------------------------------------------ Le prestataire écrit à nouveau : elle réapparaît
do $$ begin
  perform public.post_message('cae62ebb-e4bb-469b-a9ed-1886157dfa75', '4c57866f-9825-4603-b41e-a352c0a571e9', 'Toujours là ?');
end $$;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "14c72e08-5d82-471c-a037-b54d4b29bb4a", "role": "authenticated"}', true);
select results_eq(
  $$ select last_message->>'body', unread_count from public.my_conversations
     where id = 'cae62ebb-e4bb-469b-a9ed-1886157dfa75' $$,
  $$ values ('Toujours là ?', 1) $$,
  'Elle réapparaît pour Ibrahim, avec le nouveau message seulement'
);
select is(
  (select count(*) from public.messages m
   join public.my_conversations c on c.id = m.conversation_id
   where m.conversation_id = 'cae62ebb-e4bb-469b-a9ed-1886157dfa75' and m.created_at > c.deleted_at),
  1::bigint, 'Après la suppression, un seul message à montrer dans le fil'
);

select * from finish();
rollback;
