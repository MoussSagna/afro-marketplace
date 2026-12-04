-- Tests SQL (pgTAP) de la connexion avec Google (S12) : le profil créé à partir du compte Google.
begin;
select plan(4);

-- Ce que Supabase Auth enregistre au premier retour de Google.
insert into auth.users (id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data)
values (
  '00000000-0000-4000-8000-00000000a001', '00000000-0000-0000-0000-000000000000',
  'authenticated', 'authenticated', 'awa.google@example.com',
  '{"provider": "google", "providers": ["google"]}',
  '{"full_name": "Awa Diallo", "given_name": "Awa", "family_name": "Diallo",
    "avatar_url": "https://lh3.googleusercontent.com/awa.jpg"}'
);
select is(
  (select first_name || ' ' || last_name from public.profiles
   where id = '00000000-0000-4000-8000-00000000a001'),
  'Awa Diallo', 'Prénom et nom viennent du compte Google'
);
select is(
  (select auth_provider::text || ' ' || avatar_url from public.profiles
   where id = '00000000-0000-4000-8000-00000000a001'),
  'google https://lh3.googleusercontent.com/awa.jpg', 'Compte Google, avec sa photo'
);

-- Sans given_name : le premier mot du nom complet.
insert into auth.users (id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data)
values (
  '00000000-0000-4000-8000-00000000a002', '00000000-0000-0000-0000-000000000000',
  'authenticated', 'authenticated', 'kofi@example.com',
  '{"provider": "google"}', '{"name": "Kofi Mensah"}'
);
select is(
  (select first_name || ' ' || last_name from public.profiles
   where id = '00000000-0000-4000-8000-00000000a002'),
  'Kofi -', 'Le prénom est tiré du nom complet'
);

-- L'inscription par email ne change pas (prénom du formulaire, pas de photo).
insert into auth.users (id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data)
values (
  '00000000-0000-4000-8000-00000000a003', '00000000-0000-0000-0000-000000000000',
  'authenticated', 'authenticated', 'fatou@example.com',
  '{"provider": "email"}', '{"first_name": "Fatou", "avatar_url": "https://pirate.example/x.png"}'
);
select is(
  (select first_name || ' ' || auth_provider::text || ' ' || coalesce(avatar_url, 'sans photo')
   from public.profiles where id = '00000000-0000-4000-8000-00000000a003'),
  'Fatou email sans photo', 'Inscription par email : inchangée'
);

select * from finish();
rollback;
