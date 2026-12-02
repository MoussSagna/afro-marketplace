-- Données de démo du Supabase local et de staging. FICHIER GÉNÉRÉ : ne pas modifier à la main.
-- Source : packages/common/src/mocks/seed (le même jeu que les mocks). Régénérer : pnpm db:seed-sql
-- Jamais appliqué en production. Mot de passe de tous les comptes : celui des mocks (DEMO_PASSWORD).

-- Pendant le seed, updated_at garde la valeur du jeu de démo.
alter table public.profiles disable trigger profiles_set_updated_at;

-- ------------------------------------------------------------ Comptes

-- user-aissatou
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'authenticated', 'authenticated', 'aissatou.ndiaye@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '36295200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Aïssatou"}', now() - interval '36295200 seconds', now() - interval '36295200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'email',
  jsonb_build_object('sub', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'email', 'aissatou.ndiaye@example.com', 'email_verified', true), now() - interval '36295200 seconds', now() - interval '36295200 seconds'
);
update public.profiles set
  last_name = 'Ndiaye',
  phone = '06 12 34 56 78',
  city = null,
  avatar_url = null,
  roles = array['client']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '36295200 seconds',
  updated_at = now() - interval '36295200 seconds'
where id = 'ae57538d-15ec-4915-ae3e-dc28f5f33d53';

-- user-admin
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '61e91c19-97ac-428d-99fe-05a4395f324f', 'authenticated', 'authenticated', 'admin@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '36295200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Nadia"}', now() - interval '36295200 seconds', now() - interval '36295200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '61e91c19-97ac-428d-99fe-05a4395f324f', '61e91c19-97ac-428d-99fe-05a4395f324f', 'email',
  jsonb_build_object('sub', '61e91c19-97ac-428d-99fe-05a4395f324f', 'email', 'admin@example.com', 'email_verified', true), now() - interval '36295200 seconds', now() - interval '36295200 seconds'
);
update public.profiles set
  last_name = 'Admin',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'admin']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '36295200 seconds',
  updated_at = now() - interval '36295200 seconds'
where id = '61e91c19-97ac-428d-99fe-05a4395f324f';

-- user-ibrahim
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'authenticated', 'authenticated', 'ibrahim.kone@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '36295200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Ibrahim"}', now() - interval '36295200 seconds', now() - interval '36295200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '14c72e08-5d82-471c-a037-b54d4b29bb4a', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'email',
  jsonb_build_object('sub', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'email', 'ibrahim.kone@example.com', 'email_verified', true), now() - interval '36295200 seconds', now() - interval '36295200 seconds'
);
update public.profiles set
  last_name = 'Koné',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '36295200 seconds',
  updated_at = now() - interval '36295200 seconds'
where id = '14c72e08-5d82-471c-a037-b54d4b29bb4a';

-- user-grace
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'f65b126c-45fb-4c84-91de-17319b415bee', 'authenticated', 'authenticated', 'grace.mukendi@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '36295200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Grace"}', now() - interval '36295200 seconds', now() - interval '36295200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'f65b126c-45fb-4c84-91de-17319b415bee', 'f65b126c-45fb-4c84-91de-17319b415bee', 'email',
  jsonb_build_object('sub', 'f65b126c-45fb-4c84-91de-17319b415bee', 'email', 'grace.mukendi@example.com', 'email_verified', true), now() - interval '36295200 seconds', now() - interval '36295200 seconds'
);
update public.profiles set
  last_name = 'Mukendi',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '36295200 seconds',
  updated_at = now() - interval '36295200 seconds'
where id = 'f65b126c-45fb-4c84-91de-17319b415bee';

-- user-sophie
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'authenticated', 'authenticated', 'sophie.martin@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '36295200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Sophie"}', now() - interval '36295200 seconds', now() - interval '36295200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'email',
  jsonb_build_object('sub', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'email', 'sophie.martin@example.com', 'email_verified', true), now() - interval '36295200 seconds', now() - interval '36295200 seconds'
);
update public.profiles set
  last_name = 'Martin',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '36295200 seconds',
  updated_at = now() - interval '36295200 seconds'
where id = 'f2a28c4a-acba-4d92-a9af-459f6d902af8';

-- user-kevin
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'authenticated', 'authenticated', 'kevin.jl@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '36295200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Kévin"}', now() - interval '36295200 seconds', now() - interval '36295200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'email',
  jsonb_build_object('sub', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'email', 'kevin.jl@example.com', 'email_verified', true), now() - interval '36295200 seconds', now() - interval '36295200 seconds'
);
update public.profiles set
  last_name = 'Jean-Louis',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '36295200 seconds',
  updated_at = now() - interval '36295200 seconds'
where id = 'd7525013-5fc7-4887-92b8-5c6eee2342ed';

-- user-mariam
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'authenticated', 'authenticated', 'mariam.toure@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '36295200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Mariam"}', now() - interval '36295200 seconds', now() - interval '36295200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '90dc4445-7cd1-4c65-8972-13780e0baccb', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'email',
  jsonb_build_object('sub', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'email', 'mariam.toure@example.com', 'email_verified', true), now() - interval '36295200 seconds', now() - interval '36295200 seconds'
);
update public.profiles set
  last_name = 'Touré',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '36295200 seconds',
  updated_at = now() - interval '36295200 seconds'
where id = '90dc4445-7cd1-4c65-8972-13780e0baccb';

-- user-yannick
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '523f9ced-4418-400d-9985-38b8eef15a33', 'authenticated', 'authenticated', 'yannick.essomba@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '36295200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Yannick"}', now() - interval '36295200 seconds', now() - interval '36295200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '523f9ced-4418-400d-9985-38b8eef15a33', '523f9ced-4418-400d-9985-38b8eef15a33', 'email',
  jsonb_build_object('sub', '523f9ced-4418-400d-9985-38b8eef15a33', 'email', 'yannick.essomba@example.com', 'email_verified', true), now() - interval '36295200 seconds', now() - interval '36295200 seconds'
);
update public.profiles set
  last_name = 'Essomba',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '36295200 seconds',
  updated_at = now() - interval '36295200 seconds'
where id = '523f9ced-4418-400d-9985-38b8eef15a33';

-- user-claire
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'authenticated', 'authenticated', 'claire.dubois@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '36295200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Claire"}', now() - interval '36295200 seconds', now() - interval '36295200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '50bfdf06-fdfd-44e6-a03f-67a37e535664', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'email',
  jsonb_build_object('sub', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'email', 'claire.dubois@example.com', 'email_verified', true), now() - interval '36295200 seconds', now() - interval '36295200 seconds'
);
update public.profiles set
  last_name = 'Dubois',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '36295200 seconds',
  updated_at = now() - interval '36295200 seconds'
where id = '50bfdf06-fdfd-44e6-a03f-67a37e535664';

-- user-moussa
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '5faffc6a-66aa-4c26-8070-45b743f90438', 'authenticated', 'authenticated', 'moussa.diop@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '36295200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Moussa"}', now() - interval '36295200 seconds', now() - interval '36295200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '5faffc6a-66aa-4c26-8070-45b743f90438', '5faffc6a-66aa-4c26-8070-45b743f90438', 'email',
  jsonb_build_object('sub', '5faffc6a-66aa-4c26-8070-45b743f90438', 'email', 'moussa.diop@example.com', 'email_verified', true), now() - interval '36295200 seconds', now() - interval '36295200 seconds'
);
update public.profiles set
  last_name = 'Diop',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '36295200 seconds',
  updated_at = now() - interval '36295200 seconds'
where id = '5faffc6a-66aa-4c26-8070-45b743f90438';

-- user-saveurs-de-dakar
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '4c57866f-9825-4603-b41e-a352c0a571e9', 'authenticated', 'authenticated', 'saveurs-de-dakar@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '34567200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Mamadou"}', now() - interval '34567200 seconds', now() - interval '34567200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '4c57866f-9825-4603-b41e-a352c0a571e9', '4c57866f-9825-4603-b41e-a352c0a571e9', 'email',
  jsonb_build_object('sub', '4c57866f-9825-4603-b41e-a352c0a571e9', 'email', 'saveurs-de-dakar@example.com', 'email_verified', true), now() - interval '34567200 seconds', now() - interval '34567200 seconds'
);
update public.profiles set
  last_name = 'Sow',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '34567200 seconds',
  updated_at = now() - interval '34567200 seconds'
where id = '4c57866f-9825-4603-b41e-a352c0a571e9';

-- user-compagnie-akwaba
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'authenticated', 'authenticated', 'compagnie-akwaba@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '34135200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Ange"}', now() - interval '34135200 seconds', now() - interval '34135200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'email',
  jsonb_build_object('sub', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'email', 'compagnie-akwaba@example.com', 'email_verified', true), now() - interval '34135200 seconds', now() - interval '34135200 seconds'
);
update public.profiles set
  last_name = 'Kouassi',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '34135200 seconds',
  updated_at = now() - interval '34135200 seconds'
where id = '87bb0f7d-52ad-454d-b678-cc488f9a3cc3';

-- user-dj-makossa-vibes
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'authenticated', 'authenticated', 'dj-makossa-vibes@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '33703200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Serge"}', now() - interval '33703200 seconds', now() - interval '33703200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '87a755ec-a606-48ec-a6fe-fb21928fa1ae', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'email',
  jsonb_build_object('sub', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'email', 'dj-makossa-vibes@example.com', 'email_verified', true), now() - interval '33703200 seconds', now() - interval '33703200 seconds'
);
update public.profiles set
  last_name = 'Mbappé',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '33703200 seconds',
  updated_at = now() - interval '33703200 seconds'
where id = '87a755ec-a606-48ec-a6fe-fb21928fa1ae';

-- user-douceurs-creoles
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'a04f5938-729a-4818-bb94-3f4d9952b17a', 'authenticated', 'authenticated', 'douceurs-creoles@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '33271200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Marie-Line"}', now() - interval '33271200 seconds', now() - interval '33271200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'a04f5938-729a-4818-bb94-3f4d9952b17a', 'a04f5938-729a-4818-bb94-3f4d9952b17a', 'email',
  jsonb_build_object('sub', 'a04f5938-729a-4818-bb94-3f4d9952b17a', 'email', 'douceurs-creoles@example.com', 'email_verified', true), now() - interval '33271200 seconds', now() - interval '33271200 seconds'
);
update public.profiles set
  last_name = 'Bélizaire',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '33271200 seconds',
  updated_at = now() - interval '33271200 seconds'
where id = 'a04f5938-729a-4818-bb94-3f4d9952b17a';

-- user-awa-diallo-conferenciere
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '4d486a6a-1ab1-4622-be04-7537d5ab8d78', 'authenticated', 'authenticated', 'awa-diallo-conferenciere@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '32839200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Awa"}', now() - interval '32839200 seconds', now() - interval '32839200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '4d486a6a-1ab1-4622-be04-7537d5ab8d78', '4d486a6a-1ab1-4622-be04-7537d5ab8d78', 'email',
  jsonb_build_object('sub', '4d486a6a-1ab1-4622-be04-7537d5ab8d78', 'email', 'awa-diallo-conferenciere@example.com', 'email_verified', true), now() - interval '32839200 seconds', now() - interval '32839200 seconds'
);
update public.profiles set
  last_name = 'Diallo',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '32839200 seconds',
  updated_at = now() - interval '32839200 seconds'
where id = '4d486a6a-1ab1-4622-be04-7537d5ab8d78';

-- user-kinshasa-groove
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', 'authenticated', 'authenticated', 'kinshasa-groove@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '32407200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Patrick"}', now() - interval '32407200 seconds', now() - interval '32407200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'ad20a1bb-a808-406f-8c32-a6364e85ba15', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', 'email',
  jsonb_build_object('sub', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', 'email', 'kinshasa-groove@example.com', 'email_verified', true), now() - interval '32407200 seconds', now() - interval '32407200 seconds'
);
update public.profiles set
  last_name = 'Lukusa',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '32407200 seconds',
  updated_at = now() - interval '32407200 seconds'
where id = 'ad20a1bb-a808-406f-8c32-a6364e85ba15';

-- user-chez-tantie-adjoua
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', 'authenticated', 'authenticated', 'chez-tantie-adjoua@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '31975200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Adjoua"}', now() - interval '31975200 seconds', now() - interval '31975200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '295cc0c7-5388-4c0f-ad32-ac6a72e37541', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', 'email',
  jsonb_build_object('sub', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', 'email', 'chez-tantie-adjoua@example.com', 'email_verified', true), now() - interval '31975200 seconds', now() - interval '31975200 seconds'
);
update public.profiles set
  last_name = 'Yao',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '31975200 seconds',
  updated_at = now() - interval '31975200 seconds'
where id = '295cc0c7-5388-4c0f-ad32-ac6a72e37541';

-- user-le-mafe-truck
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', 'authenticated', 'authenticated', 'le-mafe-truck@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '31543200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Ousmane"}', now() - interval '31543200 seconds', now() - interval '31543200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', 'email',
  jsonb_build_object('sub', '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', 'email', 'le-mafe-truck@example.com', 'email_verified', true), now() - interval '31543200 seconds', now() - interval '31543200 seconds'
);
update public.profiles set
  last_name = 'Traoré',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '31543200 seconds',
  updated_at = now() - interval '31543200 seconds'
where id = '85618db1-5ddf-4259-9eb1-6fbcc3d6c307';

-- user-naija-kitchen-events
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', 'authenticated', 'authenticated', 'naija-kitchen-events@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '31111200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Chioma"}', now() - interval '31111200 seconds', now() - interval '31111200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', 'email',
  jsonb_build_object('sub', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', 'email', 'naija-kitchen-events@example.com', 'email_verified', true), now() - interval '31111200 seconds', now() - interval '31111200 seconds'
);
update public.profiles set
  last_name = 'Okafor',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '31111200 seconds',
  updated_at = now() - interval '31111200 seconds'
where id = '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2';

-- user-fatou-gateaux
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '820db023-6998-4e97-84c3-fa3e34fbc0bd', 'authenticated', 'authenticated', 'fatou-gateaux@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '30679200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Fatoumata"}', now() - interval '30679200 seconds', now() - interval '30679200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '820db023-6998-4e97-84c3-fa3e34fbc0bd', '820db023-6998-4e97-84c3-fa3e34fbc0bd', 'email',
  jsonb_build_object('sub', '820db023-6998-4e97-84c3-fa3e34fbc0bd', 'email', 'fatou-gateaux@example.com', 'email_verified', true), now() - interval '30679200 seconds', now() - interval '30679200 seconds'
);
update public.profiles set
  last_name = 'Camara',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '30679200 seconds',
  updated_at = now() - interval '30679200 seconds'
where id = '820db023-6998-4e97-84c3-fa3e34fbc0bd';

-- user-ballet-djoliba
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'authenticated', 'authenticated', 'ballet-djoliba@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '30247200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Sekou"}', now() - interval '30247200 seconds', now() - interval '30247200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '1aca3c42-1855-4e7a-aa01-c24741f51e70', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'email',
  jsonb_build_object('sub', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'email', 'ballet-djoliba@example.com', 'email_verified', true), now() - interval '30247200 seconds', now() - interval '30247200 seconds'
);
update public.profiles set
  last_name = 'Keïta',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '30247200 seconds',
  updated_at = now() - interval '30247200 seconds'
where id = '1aca3c42-1855-4e7a-aa01-c24741f51e70';

-- user-afro-beats-by-kofi
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'de54f49c-e2a5-48b0-8387-51717e83421e', 'authenticated', 'authenticated', 'afro-beats-by-kofi@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '29815200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Kofi"}', now() - interval '29815200 seconds', now() - interval '29815200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'de54f49c-e2a5-48b0-8387-51717e83421e', 'de54f49c-e2a5-48b0-8387-51717e83421e', 'email',
  jsonb_build_object('sub', 'de54f49c-e2a5-48b0-8387-51717e83421e', 'email', 'afro-beats-by-kofi@example.com', 'email_verified', true), now() - interval '29815200 seconds', now() - interval '29815200 seconds'
);
update public.profiles set
  last_name = 'Mensah',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '29815200 seconds',
  updated_at = now() - interval '29815200 seconds'
where id = 'de54f49c-e2a5-48b0-8387-51717e83421e';

-- user-zouk-love-band
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'b633a928-5eb5-4144-b77b-8ebd63f7c04a', 'authenticated', 'authenticated', 'zouk-love-band@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '29383200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Didier"}', now() - interval '29383200 seconds', now() - interval '29383200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'b633a928-5eb5-4144-b77b-8ebd63f7c04a', 'b633a928-5eb5-4144-b77b-8ebd63f7c04a', 'email',
  jsonb_build_object('sub', 'b633a928-5eb5-4144-b77b-8ebd63f7c04a', 'email', 'zouk-love-band@example.com', 'email_verified', true), now() - interval '29383200 seconds', now() - interval '29383200 seconds'
);
update public.profiles set
  last_name = 'Marie-Sainte',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '29383200 seconds',
  updated_at = now() - interval '29383200 seconds'
where id = 'b633a928-5eb5-4144-b77b-8ebd63f7c04a';

-- user-rire-au-pays
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '4af57557-e806-4417-b4af-ec9aa6f99bd1', 'authenticated', 'authenticated', 'rire-au-pays@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '28951200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Junior"}', now() - interval '28951200 seconds', now() - interval '28951200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '4af57557-e806-4417-b4af-ec9aa6f99bd1', '4af57557-e806-4417-b4af-ec9aa6f99bd1', 'email',
  jsonb_build_object('sub', '4af57557-e806-4417-b4af-ec9aa6f99bd1', 'email', 'rire-au-pays@example.com', 'email_verified', true), now() - interval '28951200 seconds', now() - interval '28951200 seconds'
);
update public.profiles set
  last_name = 'Ebong',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '28951200 seconds',
  updated_at = now() - interval '28951200 seconds'
where id = '4af57557-e806-4417-b4af-ec9aa6f99bd1';

-- user-ngozi-speaks
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'c5d6cfb7-6921-4307-a0ac-1dd282caf171', 'authenticated', 'authenticated', 'ngozi-speaks@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '28519200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Ngozi"}', now() - interval '28519200 seconds', now() - interval '28519200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'c5d6cfb7-6921-4307-a0ac-1dd282caf171', 'c5d6cfb7-6921-4307-a0ac-1dd282caf171', 'email',
  jsonb_build_object('sub', 'c5d6cfb7-6921-4307-a0ac-1dd282caf171', 'email', 'ngozi-speaks@example.com', 'email_verified', true), now() - interval '28519200 seconds', now() - interval '28519200 seconds'
);
update public.profiles set
  last_name = 'Adeyemi',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '28519200 seconds',
  updated_at = now() - interval '28519200 seconds'
where id = 'c5d6cfb7-6921-4307-a0ac-1dd282caf171';

-- user-tresses-et-couronnes
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '2887120a-86b3-49de-8946-4e57cd9cb218', 'authenticated', 'authenticated', 'tresses-et-couronnes@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '28087200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Mireille"}', now() - interval '28087200 seconds', now() - interval '28087200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '2887120a-86b3-49de-8946-4e57cd9cb218', '2887120a-86b3-49de-8946-4e57cd9cb218', 'email',
  jsonb_build_object('sub', '2887120a-86b3-49de-8946-4e57cd9cb218', 'email', 'tresses-et-couronnes@example.com', 'email_verified', true), now() - interval '28087200 seconds', now() - interval '28087200 seconds'
);
update public.profiles set
  last_name = 'Nzeyimana',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '28087200 seconds',
  updated_at = now() - interval '28087200 seconds'
where id = '2887120a-86b3-49de-8946-4e57cd9cb218';

-- user-glow-by-aminata
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'authenticated', 'authenticated', 'glow-by-aminata@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '27655200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Aminata"}', now() - interval '27655200 seconds', now() - interval '27655200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'email',
  jsonb_build_object('sub', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'email', 'glow-by-aminata@example.com', 'email_verified', true), now() - interval '27655200 seconds', now() - interval '27655200 seconds'
);
update public.profiles set
  last_name = 'Cissé',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '27655200 seconds',
  updated_at = now() - interval '27655200 seconds'
where id = 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3';

-- user-wax-and-wedding-deco
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'bf0c95d5-526f-414d-9777-4e007fc6eb9b', 'authenticated', 'authenticated', 'wax-and-wedding-deco@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '27223200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Estelle"}', now() - interval '27223200 seconds', now() - interval '27223200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'bf0c95d5-526f-414d-9777-4e007fc6eb9b', 'bf0c95d5-526f-414d-9777-4e007fc6eb9b', 'email',
  jsonb_build_object('sub', 'bf0c95d5-526f-414d-9777-4e007fc6eb9b', 'email', 'wax-and-wedding-deco@example.com', 'email_verified', true), now() - interval '27223200 seconds', now() - interval '27223200 seconds'
);
update public.profiles set
  last_name = 'Agbodjan',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '27223200 seconds',
  updated_at = now() - interval '27223200 seconds'
where id = 'bf0c95d5-526f-414d-9777-4e007fc6eb9b';

-- user-boubou-prestige
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'ebd69786-9801-40ae-bbac-a933d7efa664', 'authenticated', 'authenticated', 'boubou-prestige@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '26791200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Ibrahima"}', now() - interval '26791200 seconds', now() - interval '26791200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'ebd69786-9801-40ae-bbac-a933d7efa664', 'ebd69786-9801-40ae-bbac-a933d7efa664', 'email',
  jsonb_build_object('sub', 'ebd69786-9801-40ae-bbac-a933d7efa664', 'email', 'boubou-prestige@example.com', 'email_verified', true), now() - interval '26791200 seconds', now() - interval '26791200 seconds'
);
update public.profiles set
  last_name = 'Ba',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '26791200 seconds',
  updated_at = now() - interval '26791200 seconds'
where id = 'ebd69786-9801-40ae-bbac-a933d7efa664';

-- user-comores-saveurs
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '1c26710a-417f-400a-9765-66878c515578', 'authenticated', 'authenticated', 'comores-saveurs@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '26359200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Zaharia"}', now() - interval '26359200 seconds', now() - interval '26359200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '1c26710a-417f-400a-9765-66878c515578', '1c26710a-417f-400a-9765-66878c515578', 'email',
  jsonb_build_object('sub', '1c26710a-417f-400a-9765-66878c515578', 'email', 'comores-saveurs@example.com', 'email_verified', true), now() - interval '26359200 seconds', now() - interval '26359200 seconds'
);
update public.profiles set
  last_name = 'Said',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '26359200 seconds',
  updated_at = now() - interval '26359200 seconds'
where id = '1c26710a-417f-400a-9765-66878c515578';

-- user-yaounde-grill
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '104691da-0cdb-453e-ae52-f97f661f3708', 'authenticated', 'authenticated', 'yaounde-grill@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '25927200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Christelle"}', now() - interval '25927200 seconds', now() - interval '25927200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '104691da-0cdb-453e-ae52-f97f661f3708', '104691da-0cdb-453e-ae52-f97f661f3708', 'email',
  jsonb_build_object('sub', '104691da-0cdb-453e-ae52-f97f661f3708', 'email', 'yaounde-grill@example.com', 'email_verified', true), now() - interval '25927200 seconds', now() - interval '25927200 seconds'
);
update public.profiles set
  last_name = 'Nkoulou',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '25927200 seconds',
  updated_at = now() - interval '25927200 seconds'
where id = '104691da-0cdb-453e-ae52-f97f661f3708';

-- user-mc-lionel-ambiance
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', 'authenticated', 'authenticated', 'mc-lionel-ambiance@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '25495200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Lionel"}', now() - interval '25495200 seconds', now() - interval '25495200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', 'email',
  jsonb_build_object('sub', '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', 'email', 'mc-lionel-ambiance@example.com', 'email_verified', true), now() - interval '25495200 seconds', now() - interval '25495200 seconds'
);
update public.profiles set
  last_name = 'Hounkpatin',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '25495200 seconds',
  updated_at = now() - interval '25495200 seconds'
where id = '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19';

-- user-jour-j-by-mariama
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '662aff1e-22e9-4012-9773-bfeb548c363c', 'authenticated', 'authenticated', 'jour-j-by-mariama@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '25063200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Mariama"}', now() - interval '25063200 seconds', now() - interval '25063200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '662aff1e-22e9-4012-9773-bfeb548c363c', '662aff1e-22e9-4012-9773-bfeb548c363c', 'email',
  jsonb_build_object('sub', '662aff1e-22e9-4012-9773-bfeb548c363c', 'email', 'jour-j-by-mariama@example.com', 'email_verified', true), now() - interval '25063200 seconds', now() - interval '25063200 seconds'
);
update public.profiles set
  last_name = 'Bah',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '25063200 seconds',
  updated_at = now() - interval '25063200 seconds'
where id = '662aff1e-22e9-4012-9773-bfeb548c363c';

-- user-salle-les-baobabs
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '9f7ac825-48f9-4331-bd25-11b062eda50b', 'authenticated', 'authenticated', 'salle-les-baobabs@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '24631200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Ibrahima"}', now() - interval '24631200 seconds', now() - interval '24631200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '9f7ac825-48f9-4331-bd25-11b062eda50b', '9f7ac825-48f9-4331-bd25-11b062eda50b', 'email',
  jsonb_build_object('sub', '9f7ac825-48f9-4331-bd25-11b062eda50b', 'email', 'salle-les-baobabs@example.com', 'email_verified', true), now() - interval '24631200 seconds', now() - interval '24631200 seconds'
);
update public.profiles set
  last_name = 'Konaté',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '24631200 seconds',
  updated_at = now() - interval '24631200 seconds'
where id = '9f7ac825-48f9-4331-bd25-11b062eda50b';

-- user-bissap-bar-cocktails
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '68415482-c9dc-449a-9a2a-60bf6e70e550', 'authenticated', 'authenticated', 'bissap-bar-cocktails@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '24199200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Kevin"}', now() - interval '24199200 seconds', now() - interval '24199200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '68415482-c9dc-449a-9a2a-60bf6e70e550', '68415482-c9dc-449a-9a2a-60bf6e70e550', 'email',
  jsonb_build_object('sub', '68415482-c9dc-449a-9a2a-60bf6e70e550', 'email', 'bissap-bar-cocktails@example.com', 'email_verified', true), now() - interval '24199200 seconds', now() - interval '24199200 seconds'
);
update public.profiles set
  last_name = 'Mensah',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '24199200 seconds',
  updated_at = now() - interval '24199200 seconds'
where id = '68415482-c9dc-449a-9a2a-60bf6e70e550';

-- user-couture-wax-kadiatou
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '46244707-af68-4dfb-a29f-c45a13288481', 'authenticated', 'authenticated', 'couture-wax-kadiatou@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '23767200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Kadiatou"}', now() - interval '23767200 seconds', now() - interval '23767200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '46244707-af68-4dfb-a29f-c45a13288481', '46244707-af68-4dfb-a29f-c45a13288481', 'email',
  jsonb_build_object('sub', '46244707-af68-4dfb-a29f-c45a13288481', 'email', 'couture-wax-kadiatou@example.com', 'email_verified', true), now() - interval '23767200 seconds', now() - interval '23767200 seconds'
);
update public.profiles set
  last_name = 'Camara',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '23767200 seconds',
  updated_at = now() - interval '23767200 seconds'
where id = '46244707-af68-4dfb-a29f-c45a13288481';

-- user-perles-de-saba
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '3f6015cb-146b-4e97-a185-a2be31860605', 'authenticated', 'authenticated', 'perles-de-saba@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '23335200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Saba"}', now() - interval '23335200 seconds', now() - interval '23335200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '3f6015cb-146b-4e97-a185-a2be31860605', '3f6015cb-146b-4e97-a185-a2be31860605', 'email',
  jsonb_build_object('sub', '3f6015cb-146b-4e97-a185-a2be31860605', 'email', 'perles-de-saba@example.com', 'email_verified', true), now() - interval '23335200 seconds', now() - interval '23335200 seconds'
);
update public.profiles set
  last_name = 'Tesfaye',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '23335200 seconds',
  updated_at = now() - interval '23335200 seconds'
where id = '3f6015cb-146b-4e97-a185-a2be31860605';

-- user-fleurs-d-abidjan
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '8df955a6-2843-412e-9b19-4fbb3f8810c4', 'authenticated', 'authenticated', 'fleurs-d-abidjan@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '22903200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Christelle"}', now() - interval '22903200 seconds', now() - interval '22903200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '8df955a6-2843-412e-9b19-4fbb3f8810c4', '8df955a6-2843-412e-9b19-4fbb3f8810c4', 'email',
  jsonb_build_object('sub', '8df955a6-2843-412e-9b19-4fbb3f8810c4', 'email', 'fleurs-d-abidjan@example.com', 'email_verified', true), now() - interval '22903200 seconds', now() - interval '22903200 seconds'
);
update public.profiles set
  last_name = 'Kouassi',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '22903200 seconds',
  updated_at = now() - interval '22903200 seconds'
where id = '8df955a6-2843-412e-9b19-4fbb3f8810c4';

-- user-gele-and-glam
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '824ae2b5-099a-4361-a0a4-1358deb086bb', 'authenticated', 'authenticated', 'gele-and-glam@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '22471200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Folake"}', now() - interval '22471200 seconds', now() - interval '22471200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '824ae2b5-099a-4361-a0a4-1358deb086bb', '824ae2b5-099a-4361-a0a4-1358deb086bb', 'email',
  jsonb_build_object('sub', '824ae2b5-099a-4361-a0a4-1358deb086bb', 'email', 'gele-and-glam@example.com', 'email_verified', true), now() - interval '22471200 seconds', now() - interval '22471200 seconds'
);
update public.profiles set
  last_name = 'Adeyemi',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '22471200 seconds',
  updated_at = now() - interval '22471200 seconds'
where id = '824ae2b5-099a-4361-a0a4-1358deb086bb';

-- user-studio-sankofa
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'fdb12d58-5e50-41fc-a781-042db45eebda', 'authenticated', 'authenticated', 'studio-sankofa@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '22039200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Yannick"}', now() - interval '22039200 seconds', now() - interval '22039200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'fdb12d58-5e50-41fc-a781-042db45eebda', 'fdb12d58-5e50-41fc-a781-042db45eebda', 'email',
  jsonb_build_object('sub', 'fdb12d58-5e50-41fc-a781-042db45eebda', 'email', 'studio-sankofa@example.com', 'email_verified', true), now() - interval '22039200 seconds', now() - interval '22039200 seconds'
);
update public.profiles set
  last_name = 'Ebolo',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '22039200 seconds',
  updated_at = now() - interval '22039200 seconds'
where id = 'fdb12d58-5e50-41fc-a781-042db45eebda';

-- user-selfie-box-ambiance
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'e6b7346d-23d1-49a1-8f41-5a1884013253', 'authenticated', 'authenticated', 'selfie-box-ambiance@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '21607200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Ruddy"}', now() - interval '21607200 seconds', now() - interval '21607200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'e6b7346d-23d1-49a1-8f41-5a1884013253', 'e6b7346d-23d1-49a1-8f41-5a1884013253', 'email',
  jsonb_build_object('sub', 'e6b7346d-23d1-49a1-8f41-5a1884013253', 'email', 'selfie-box-ambiance@example.com', 'email_verified', true), now() - interval '21607200 seconds', now() - interval '21607200 seconds'
);
update public.profiles set
  last_name = 'Jean-Baptiste',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '21607200 seconds',
  updated_at = now() - interval '21607200 seconds'
where id = 'e6b7346d-23d1-49a1-8f41-5a1884013253';

-- user-equipe-akwaaba-services
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', 'authenticated', 'authenticated', 'equipe-akwaaba-services@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '21175200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Serge"}', now() - interval '21175200 seconds', now() - interval '21175200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', 'email',
  jsonb_build_object('sub', 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', 'email', 'equipe-akwaaba-services@example.com', 'email_verified', true), now() - interval '21175200 seconds', now() - interval '21175200 seconds'
);
update public.profiles set
  last_name = 'Nkounkou',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '21175200 seconds',
  updated_at = now() - interval '21175200 seconds'
where id = 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f';

-- user-prestige-cars-mariage
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'b37df0cc-6d50-4e90-aa12-8209ee43478e', 'authenticated', 'authenticated', 'prestige-cars-mariage@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '20743200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Moussa"}', now() - interval '20743200 seconds', now() - interval '20743200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'b37df0cc-6d50-4e90-aa12-8209ee43478e', 'b37df0cc-6d50-4e90-aa12-8209ee43478e', 'email',
  jsonb_build_object('sub', 'b37df0cc-6d50-4e90-aa12-8209ee43478e', 'email', 'prestige-cars-mariage@example.com', 'email_verified', true), now() - interval '20743200 seconds', now() - interval '20743200 seconds'
);
update public.profiles set
  last_name = 'Traoré',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '20743200 seconds',
  updated_at = now() - interval '20743200 seconds'
where id = 'b37df0cc-6d50-4e90-aa12-8209ee43478e';

-- user-kompa-vibes-haiti
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'ec5c348e-195f-468e-9c44-7aab322b89ac', 'authenticated', 'authenticated', 'kompa-vibes-haiti@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '20311200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Jean-Robert"}', now() - interval '20311200 seconds', now() - interval '20311200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'ec5c348e-195f-468e-9c44-7aab322b89ac', 'ec5c348e-195f-468e-9c44-7aab322b89ac', 'email',
  jsonb_build_object('sub', 'ec5c348e-195f-468e-9c44-7aab322b89ac', 'email', 'kompa-vibes-haiti@example.com', 'email_verified', true), now() - interval '20311200 seconds', now() - interval '20311200 seconds'
);
update public.profiles set
  last_name = 'Pierre',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '20311200 seconds',
  updated_at = now() - interval '20311200 seconds'
where id = 'ec5c348e-195f-468e-9c44-7aab322b89ac';

-- user-togo-traiteur-express
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '478765c1-cde2-4291-a974-2684b8b8fa17', 'authenticated', 'authenticated', 'togo-traiteur-express@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '19879200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Komi"}', now() - interval '19879200 seconds', now() - interval '19879200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '478765c1-cde2-4291-a974-2684b8b8fa17', '478765c1-cde2-4291-a974-2684b8b8fa17', 'email',
  jsonb_build_object('sub', '478765c1-cde2-4291-a974-2684b8b8fa17', 'email', 'togo-traiteur-express@example.com', 'email_verified', true), now() - interval '19879200 seconds', now() - interval '19879200 seconds'
);
update public.profiles set
  last_name = 'Amegah',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '19879200 seconds',
  updated_at = now() - interval '19879200 seconds'
where id = '478765c1-cde2-4291-a974-2684b8b8fa17';

-- user-atelier-kente
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'c4c776a4-9bff-4134-ab55-389150e32bc6', 'authenticated', 'authenticated', 'atelier-kente@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '19447200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Abena"}', now() - interval '19447200 seconds', now() - interval '19447200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'c4c776a4-9bff-4134-ab55-389150e32bc6', 'c4c776a4-9bff-4134-ab55-389150e32bc6', 'email',
  jsonb_build_object('sub', 'c4c776a4-9bff-4134-ab55-389150e32bc6', 'email', 'atelier-kente@example.com', 'email_verified', true), now() - interval '19447200 seconds', now() - interval '19447200 seconds'
);
update public.profiles set
  last_name = 'Owusu',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '19447200 seconds',
  updated_at = now() - interval '19447200 seconds'
where id = 'c4c776a4-9bff-4134-ab55-389150e32bc6';

-- user-saveurs-du-benin
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', 'ebf59100-be8b-4164-bd45-f9550c7b0242', 'authenticated', 'authenticated', 'saveurs-du-benin@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '19015200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Rachida"}', now() - interval '19015200 seconds', now() - interval '19015200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  'ebf59100-be8b-4164-bd45-f9550c7b0242', 'ebf59100-be8b-4164-bd45-f9550c7b0242', 'email',
  jsonb_build_object('sub', 'ebf59100-be8b-4164-bd45-f9550c7b0242', 'email', 'saveurs-du-benin@example.com', 'email_verified', true), now() - interval '19015200 seconds', now() - interval '19015200 seconds'
);
update public.profiles set
  last_name = 'Adjovi',
  phone = null,
  city = null,
  avatar_url = null,
  roles = array['client', 'provider']::public.user_role[],
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  created_at = now() - interval '19015200 seconds',
  updated_at = now() - interval '19015200 seconds'
where id = 'ebf59100-be8b-4164-bd45-f9550c7b0242';

-- ------------------------------------------------------------ Comptes de démo

insert into public.demo_accounts (user_id, email, label, description, roles, position)
values ('ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'aissatou.ndiaye@example.com', 'Aïssatou, cliente', 'Prépare son mariage : des demandes en cours, une réservation confirmée, un avis à laisser.', array['client']::public.user_role[], 0);

insert into public.demo_accounts (user_id, email, label, description, roles, position)
values ('4c57866f-9825-4603-b41e-a352c0a571e9', 'saveurs-de-dakar@example.com', 'Saveurs de Dakar, prestataire', 'Mamadou, traiteur : des demandes à traiter, des devis envoyés, un agenda. Il est aussi client.', array['client', 'provider']::public.user_role[], 1);

insert into public.demo_accounts (user_id, email, label, description, roles, position)
values ('61e91c19-97ac-428d-99fe-05a4395f324f', 'admin@example.com', 'Admin', 'Nadia, modératrice : des profils à valider et des signalements à traiter.', array['client', 'admin']::public.user_role[], 2);

-- ------------------------------------------------------------ Catalogue (S3)

insert into public.categories (id, name, slug, parent_id, icon, position) values
  ('0fcfb260-24ee-4d88-9635-31dd5ce05262', 'Organisation & lieux', 'organisation-lieux', null, '📋', 1),
  ('d8fe14ef-b220-409f-abea-bc22ede1c949', 'Traiteur & boissons', 'traiteur-boissons', null, '🍲', 2),
  ('ec1ebef7-e418-4307-97a5-b44a00f3b851', 'Mode & tenues', 'mode-tenues', null, '👗', 3),
  ('d548d3f4-722f-4cec-b7a5-6339ecdd5336', 'Déco & location', 'deco-location', null, '🎀', 4),
  ('822b0b4c-37c1-4de0-8617-563909b8bc6e', 'Musique & animation', 'musique-animation', null, '💃', 5),
  ('f6218f53-fe49-4e2b-950d-22b6b068da2d', 'Beauté & soins', 'beaute-soins', null, '✨', 6),
  ('2f3148ff-ddf1-42bf-83a7-627205ebc2f9', 'Photo & vidéo', 'photo-video', null, '📸', 7),
  ('5b50089b-5ed0-4ffb-8b74-f26e2dbd20f5', 'Services événementiels', 'services-evenementiels', null, '🤝', 8),
  ('b8c264a3-737f-44a7-9140-64160677bb3d', 'Organisateurs & wedding planners', 'wedding-planners', '0fcfb260-24ee-4d88-9635-31dd5ce05262', null, 1),
  ('f5fee220-0d64-4678-83fe-e17ddbbdad22', 'Coordinateurs jour J', 'coordinateurs-jour-j', '0fcfb260-24ee-4d88-9635-31dd5ce05262', null, 2),
  ('0c15af95-7a55-4b79-9c98-8d988b585b9b', 'Production événementielle', 'production-evenementielle', '0fcfb260-24ee-4d88-9635-31dd5ce05262', null, 3),
  ('66107682-81b1-48d6-a81f-41474def7050', 'Salles & lieux de réception', 'salles-de-reception', '0fcfb260-24ee-4d88-9635-31dd5ce05262', null, 4),
  ('aa509aec-e7ec-41cc-97c9-e6896fdf6b0e', 'Officiants de cérémonie', 'officiants', '0fcfb260-24ee-4d88-9635-31dd5ce05262', null, 5),
  ('d1aa06fb-5b12-427f-b23c-3a969e0f8675', 'Agences de voyage', 'agences-de-voyage', '0fcfb260-24ee-4d88-9635-31dd5ce05262', null, 6),
  ('af969b47-e88c-43bb-bc5c-d21aca4502e1', 'Traiteurs', 'traiteurs', 'd8fe14ef-b220-409f-abea-bc22ede1c949', null, 1),
  ('51ef9e60-28f3-4c30-8937-01fdd5d0f362', 'Gâteaux & pâtisserie', 'patisserie', 'd8fe14ef-b220-409f-abea-bc22ede1c949', null, 2),
  ('b82536f6-d2db-4cf2-8cc0-3a3391709a54', 'Mixologues & barmans', 'mixologues-barmans', 'd8fe14ef-b220-409f-abea-bc22ede1c949', null, 3),
  ('d061010e-f1f9-4bba-8367-8613b9a0cf2c', 'Food trucks', 'food-trucks', 'd8fe14ef-b220-409f-abea-bc22ede1c949', null, 4),
  ('865afc33-9818-40db-a0c8-cc3690502ded', 'Robes de mariée', 'robes-de-mariee', 'ec1ebef7-e418-4307-97a5-b44a00f3b851', null, 1),
  ('2a4b988a-80bd-41f6-b972-e74f09cfbe38', 'Robes de soirée', 'robes-de-soiree', 'ec1ebef7-e418-4307-97a5-b44a00f3b851', null, 2),
  ('5522f1b4-548f-4994-84f1-5471b12de716', 'Peignoirs de mariée', 'peignoirs-de-mariee', 'ec1ebef7-e418-4307-97a5-b44a00f3b851', null, 3),
  ('f5e2afcd-7ecc-49ed-a343-0898a293d053', 'Costumes', 'costumes', 'ec1ebef7-e418-4307-97a5-b44a00f3b851', null, 4),
  ('c8aee1ef-e2ad-4f27-ab72-ee5ab6ebb089', 'Tenues traditionnelles homme', 'tenues-traditionnelles-homme', 'ec1ebef7-e418-4307-97a5-b44a00f3b851', null, 5),
  ('da036721-ca5c-416d-a8d2-e4ec841f2037', 'Tissus & wax', 'tissus-wax', 'ec1ebef7-e418-4307-97a5-b44a00f3b851', null, 6),
  ('9788b8d2-290a-497a-a5ca-cdbf3e83c5c0', 'Tailleurs & couturières', 'tailleurs-couturieres', 'ec1ebef7-e418-4307-97a5-b44a00f3b851', null, 7),
  ('fa5b38ed-960c-47f5-88fc-d8003262e9d3', 'Stylistes', 'stylistes', 'ec1ebef7-e418-4307-97a5-b44a00f3b851', null, 8),
  ('d25027f9-6655-4265-a8d6-86bc58eb9a6f', 'Bijoux', 'bijoux', 'ec1ebef7-e418-4307-97a5-b44a00f3b851', null, 9),
  ('f69282e0-8382-4fec-96a2-cc4dcaca35c2', 'Perles & accessoires', 'perles-accessoires', 'ec1ebef7-e418-4307-97a5-b44a00f3b851', null, 10),
  ('6fc7bdb7-9507-4523-b4e3-cdba8be8f071', 'Location de tenues', 'location-de-tenues', 'ec1ebef7-e418-4307-97a5-b44a00f3b851', null, 11),
  ('5ddf049a-4181-4db2-aa79-d4c713c5c828', 'Décorateurs', 'decorateurs', 'd548d3f4-722f-4cec-b7a5-6339ecdd5336', null, 1),
  ('2f5a2740-a04e-4304-8603-dced7e731122', 'Fleuristes', 'fleuristes', 'd548d3f4-722f-4cec-b7a5-6339ecdd5336', null, 2),
  ('2660445f-61ee-495f-9d9e-683af3376e99', 'Éclairage & drapés', 'eclairage-drapes', 'd548d3f4-722f-4cec-b7a5-6339ecdd5336', null, 3),
  ('192be785-9dab-42d5-8876-6ce0490834cb', 'Habillage de sol', 'habillage-de-sol', 'd548d3f4-722f-4cec-b7a5-6339ecdd5336', null, 4),
  ('68589f92-b9fe-46e2-862b-271fc1332300', 'Location de matériel', 'location-de-materiel', 'd548d3f4-722f-4cec-b7a5-6339ecdd5336', null, 5),
  ('27b05ad1-0112-4f65-9354-4394a0a03ee7', 'Papeterie & signalétique', 'papeterie-signaletique', 'd548d3f4-722f-4cec-b7a5-6339ecdd5336', null, 6),
  ('e2bdf798-44dd-4b14-b2c9-e635bcc029da', 'Cadeaux d’invités', 'cadeaux-invites', 'd548d3f4-722f-4cec-b7a5-6339ecdd5336', null, 7),
  ('ad690ce9-1aaf-43b1-92a5-eeec3cfcc99f', 'DJ', 'dj', '822b0b4c-37c1-4de0-8617-563909b8bc6e', null, 1),
  ('0afbeaaa-cde0-4d9e-9ea3-95878aa62c58', 'Musique live, son & groupes', 'musique-live', '822b0b4c-37c1-4de0-8617-563909b8bc6e', null, 2),
  ('2ea88b2e-1372-4852-89d4-03cbfc4b182c', 'Danse', 'danse', '822b0b4c-37c1-4de0-8617-563909b8bc6e', null, 3),
  ('333c4519-c2fc-40bd-be00-c29c7fa58acf', 'Animation culturelle', 'animation-culturelle', '822b0b4c-37c1-4de0-8617-563909b8bc6e', null, 4),
  ('9a25424d-d1df-4761-b9ce-84c0c8699033', 'Maîtres de cérémonie & animateurs', 'animateurs', '822b0b4c-37c1-4de0-8617-563909b8bc6e', null, 5),
  ('e3314d75-beec-4f55-b68c-3168c9d5689b', 'Effets spéciaux (étincelles & fumée)', 'effets-speciaux', '822b0b4c-37c1-4de0-8617-563909b8bc6e', null, 6),
  ('250abc7a-92dc-4212-9470-a22f43a822e8', 'Humour', 'humour', '822b0b4c-37c1-4de0-8617-563909b8bc6e', null, 7),
  ('45072810-c752-4310-8036-40ed8c87d772', 'Speakers & conférenciers', 'speakers', '822b0b4c-37c1-4de0-8617-563909b8bc6e', null, 8),
  ('c5b8a5e6-1729-4da2-96e8-43bb3621d944', 'Maquillage', 'maquillage', 'f6218f53-fe49-4e2b-950d-22b6b068da2d', null, 1),
  ('3cdee9f7-050a-4cb7-8a50-e7eaa61e95b1', 'Coiffure', 'coiffure', 'f6218f53-fe49-4e2b-950d-22b6b068da2d', null, 2),
  ('b3f0fa29-f1ab-4575-8ae1-07dce928693f', 'Attache de foulard (gélé, moussor)', 'attache-foulard', 'f6218f53-fe49-4e2b-950d-22b6b068da2d', null, 3),
  ('cd01eeb1-cf07-4329-a4a2-783cd13c8447', 'Henné', 'henne', 'f6218f53-fe49-4e2b-950d-22b6b068da2d', null, 4),
  ('b8c86db4-715a-4ef4-911c-9bb98b7847b6', 'Esthétique & soins', 'esthetique-soins', 'f6218f53-fe49-4e2b-950d-22b6b068da2d', null, 5),
  ('3d3c7039-2113-42d5-a561-64b48895d8cf', 'Barbiers & soins homme', 'barbiers-soins-homme', 'f6218f53-fe49-4e2b-950d-22b6b068da2d', null, 6),
  ('48a99316-7e06-456a-9aed-4eebb0f3d6d4', 'Photographes', 'photographes', '2f3148ff-ddf1-42bf-83a7-627205ebc2f9', null, 1),
  ('ab85c6c1-7ffc-4649-b63c-306cb8595a77', 'Vidéastes', 'videastes', '2f3148ff-ddf1-42bf-83a7-627205ebc2f9', null, 2),
  ('4bce597f-62c9-43ef-ae80-2882756445f9', 'Photobooths', 'photobooths', '2f3148ff-ddf1-42bf-83a7-627205ebc2f9', null, 3),
  ('310c50b0-479b-4b4c-b0e8-30fde3592232', 'Créateurs de contenu', 'createurs-de-contenu', '2f3148ff-ddf1-42bf-83a7-627205ebc2f9', null, 4),
  ('1c16c081-43f2-47f1-a438-d35487501e37', 'Logistique & personnel', 'logistique-personnel', '5b50089b-5ed0-4ffb-8b74-f26e2dbd20f5', null, 1),
  ('362d9e7f-c001-49c3-bbbe-0b228688f359', 'Hôtes, hôtesses & serveurs', 'hotes-serveurs', '5b50089b-5ed0-4ffb-8b74-f26e2dbd20f5', null, 2),
  ('46f922a5-280e-48b5-b4e4-0c400bc6660b', 'Sécurité', 'securite', '5b50089b-5ed0-4ffb-8b74-f26e2dbd20f5', null, 3),
  ('2ff92284-8993-4a0c-ab5b-0269cb2b83e6', 'Transport & voitures', 'transport', '5b50089b-5ed0-4ffb-8b74-f26e2dbd20f5', null, 4);

insert into public.cultural_origins (id, name, slug, region) values
  ('3e5e4a5b-2c4a-4c5f-bbcf-4ba6ad561ab5', 'Sénégal', 'senegal', 'Afrique de l''Ouest'),
  ('0c12cacc-332b-4178-91a5-9eb149230d0e', 'Côte d''Ivoire', 'cote-d-ivoire', 'Afrique de l''Ouest'),
  ('fb21d553-9328-4107-a7b0-2f668407182d', 'Mali', 'mali', 'Afrique de l''Ouest'),
  ('1114a31f-65f3-4513-8c0d-ceca47828c99', 'Guinée', 'guinee', 'Afrique de l''Ouest'),
  ('799115dc-8151-4b94-a5d3-b2413952ab1e', 'Bénin', 'benin', 'Afrique de l''Ouest'),
  ('187dc0ff-12f6-4417-9f40-b32a0b86a019', 'Togo', 'togo', 'Afrique de l''Ouest'),
  ('fd57080d-fe1b-4681-b416-908827e2ac13', 'Nigeria', 'nigeria', 'Afrique de l''Ouest'),
  ('5a123111-0e7d-4749-8d42-852cc993b9e7', 'Ghana', 'ghana', 'Afrique de l''Ouest'),
  ('65686a80-d0f5-4a44-bd66-de85cdaf87c2', 'Cameroun', 'cameroun', 'Afrique centrale'),
  ('90f77181-1553-4591-8537-cfec4c4867d7', 'Congo (RDC)', 'congo-rdc', 'Afrique centrale'),
  ('c7ed9142-855f-4daa-9dcc-23b73825d150', 'Congo-Brazzaville', 'congo-brazzaville', 'Afrique centrale'),
  ('4e9a1df8-e4d2-414c-8b0e-b13d54d087ba', 'Comores', 'comores', 'Océan Indien'),
  ('139f7105-e05a-4d95-9dff-f89882138bab', 'Antilles', 'antilles', 'Caraïbes'),
  ('4e1fcb98-f720-48b0-b8d0-4d5dfcad57fa', 'Haïti', 'haiti', 'Caraïbes');

insert into public.provider_profiles (id, user_id, display_name, slug, bio, cover_url, legal_type, siret, is_pro_verified, category_ids, cultural_origin_ids, languages, city, postal_code, lat, lng, travel_radius_km, price_from, max_bookings_per_day, cancellation_policy, status, rejection_reason, onboarding_step, rating_average, rating_count, response_time_hours, featured_until, created_at, updated_at) values
  ('4b1c53a7-bc62-4957-8c03-3bbac013d761', '4c57866f-9825-4603-b41e-a352c0a571e9', 'Saveurs de Dakar', 'saveurs-de-dakar', 'Traiteur sénégalais depuis 2015 à la Goutte d’Or. Thiéboudienne, yassa, mafé et pastels faits maison pour vos mariages, baptêmes et soirées d’entreprise. Service à table ou buffet, vaisselle fournie.', 'https://picsum.photos/seed/saveurs-de-dakar-cover/1600/600', 'company', '81234567800019', true, array['af969b47-e88c-43bb-bc5c-d21aca4502e1']::uuid[], array['3e5e4a5b-2c4a-4c5f-bbcf-4ba6ad561ab5']::uuid[], array['fr', 'wolof'], 'Paris', '75018', 48.8925, 2.3444, 60, 45000, 2, 'moderate', 'published', null, 8, 4.8, 8, 3, null, now() - interval '34567200 seconds', now() - interval '34567200 seconds'),
  ('2511a0e5-594f-40b9-84db-e7a071b3854b', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'Compagnie Akwaba', 'compagnie-akwaba', 'Six danseurs et deux percussionnistes. Coupé-décalé, zouglou et danses traditionnelles ivoiriennes pour ouvrir le bal ou animer votre soirée.', 'https://picsum.photos/seed/compagnie-akwaba-cover/1600/600', 'association', null, false, array['2ea88b2e-1372-4852-89d4-03cbfc4b182c']::uuid[], array['0c12cacc-332b-4178-91a5-9eb149230d0e']::uuid[], array['fr'], 'Saint-Denis', '93200', 48.9362, 2.3574, 50, 40000, 1, 'flexible', 'published', null, 8, 4.8, 5, 6, null, now() - interval '34135200 seconds', now() - interval '34135200 seconds'),
  ('5e9871a4-357f-4a48-82d4-bf69ba832a06', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'DJ Makossa Vibes', 'dj-makossa-vibes', 'Makossa, ndombolo, afrobeats, coupé-décalé et zouk : je fais danser toutes les générations. Sono et jeux de lumière inclus.', 'https://picsum.photos/seed/dj-makossa-vibes-cover/1600/600', 'individual', '90123456700011', true, array['ad690ce9-1aaf-43b1-92a5-eeec3cfcc99f']::uuid[], array['65686a80-d0f5-4a44-bd66-de85cdaf87c2', '90f77181-1553-4591-8537-cfec4c4867d7']::uuid[], array['fr', 'en'], 'Créteil', '94000', 48.7904, 2.4556, 80, 35000, 1, 'moderate', 'published', null, 8, 4.5, 6, 2, null, now() - interval '33703200 seconds', now() - interval '33703200 seconds'),
  ('38e84880-4679-4e7c-90d8-ea25cd312b42', 'a04f5938-729a-4818-bb94-3f4d9952b17a', 'Douceurs Créoles', 'douceurs-creoles', 'Gâteaux patate, blanc-manger coco, tourments d’amour et pièces montées revisitées. Tout est fait maison à Montreuil.', 'https://picsum.photos/seed/douceurs-creoles-cover/1600/600', 'individual', null, false, array['51ef9e60-28f3-4c30-8937-01fdd5d0f362']::uuid[], array['139f7105-e05a-4d95-9dff-f89882138bab', '4e1fcb98-f720-48b0-b8d0-4d5dfcad57fa']::uuid[], array['fr', 'créole'], 'Montreuil', '93100', 48.8638, 2.4485, 30, 15000, 1, 'flexible', 'published', null, 8, 4.7, 3, 12, null, now() - interval '33271200 seconds', now() - interval '33271200 seconds'),
  ('860b3a92-6ad5-441e-82f4-418f972f7fc0', '4d486a6a-1ab1-4622-be04-7537d5ab8d78', 'Awa Diallo, conférencière', 'awa-diallo-conferenciere', 'Entrepreneure et autrice. J’interviens sur l’entrepreneuriat dans la diaspora, la diversité en entreprise et le leadership au féminin.', 'https://picsum.photos/seed/awa-diallo-conferenciere-cover/1600/600', 'individual', '88765432100015', true, array['45072810-c752-4310-8036-40ed8c87d772']::uuid[], array['fb21d553-9328-4107-a7b0-2f668407182d']::uuid[], array['fr', 'en', 'bambara'], 'Paris', '75011', 48.8579, 2.3806, 1000, null, 1, 'strict', 'published', null, 8, 5, 4, 24, null, now() - interval '32839200 seconds', now() - interval '32839200 seconds'),
  ('8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', 'Kinshasa Groove', 'kinshasa-groove', 'Orchestre de rumba congolaise et de soukous : 7 musiciens, chanteurs et guitaristes. Le son de Kinshasa pour vos grands événements.', 'https://picsum.photos/seed/kinshasa-groove-cover/1600/600', 'association', null, false, array['0afbeaaa-cde0-4d9e-9ea3-95878aa62c58']::uuid[], array['90f77181-1553-4591-8537-cfec4c4867d7']::uuid[], array['fr', 'lingala'], 'Nanterre', '92000', 48.8924, 2.2071, 100, 120000, 1, 'moderate', 'published', null, 8, 4.5, 4, 18, null, now() - interval '32407200 seconds', now() - interval '32407200 seconds'),
  ('f25027cf-3664-45c3-b0ce-46a2c2853149', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', 'Chez Tantie Adjoua', 'chez-tantie-adjoua', 'Attiéké poisson, alloco, garba et kedjenou : la cuisine ivoirienne de Tantie, comme au maquis.', 'https://picsum.photos/seed/chez-tantie-adjoua-cover/1600/600', 'individual', '79988877700021', true, array['af969b47-e88c-43bb-bc5c-d21aca4502e1']::uuid[], array['0c12cacc-332b-4178-91a5-9eb149230d0e']::uuid[], array['fr'], 'Bobigny', '93000', 48.9077, 2.4397, 40, 45000, 2, 'flexible', 'published', null, 8, 4.5, 6, 5, null, now() - interval '31975200 seconds', now() - interval '31975200 seconds'),
  ('7a4a6cd9-878d-4bad-8668-a814eace9daf', '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', 'Le Mafé Truck', 'le-mafe-truck', 'Notre food truck se déplace pour vos fêtes de quartier, festivals et anniversaires : mafé, yassa, brochettes et jus de gingembre.', 'https://picsum.photos/seed/le-mafe-truck-cover/1600/600', 'company', '83456789000013', true, array['d061010e-f1f9-4bba-8367-8613b9a0cf2c']::uuid[], array['fb21d553-9328-4107-a7b0-2f668407182d', '3e5e4a5b-2c4a-4c5f-bbcf-4ba6ad561ab5']::uuid[], array['fr', 'bambara'], 'Vitry-sur-Seine', '94400', 48.7875, 2.3928, 50, 110000, 1, 'moderate', 'published', null, 8, 4, 4, 8, null, now() - interval '31543200 seconds', now() - interval '31543200 seconds'),
  ('76484c88-19c6-41b4-a64d-ad6508ce674a', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', 'Naija Kitchen Events', 'naija-kitchen-events', 'Jollof rice, suya, puff-puff and small chops. Cuisine nigériane et ghanéenne pour mariages et événements d’entreprise.', 'https://picsum.photos/seed/naija-kitchen-events-cover/1600/600', 'company', '84567891200017', true, array['af969b47-e88c-43bb-bc5c-d21aca4502e1']::uuid[], array['fd57080d-fe1b-4681-b416-908827e2ac13', '5a123111-0e7d-4749-8d42-852cc993b9e7']::uuid[], array['en', 'fr', 'yoruba'], 'Argenteuil', '95100', 48.9472, 2.2467, 70, 36000, 1, 'strict', 'published', null, 8, 4.6, 5, 10, null, now() - interval '31111200 seconds', now() - interval '31111200 seconds'),
  ('3d6dc5ab-64de-4d6b-b042-147615abe2e5', '820db023-6998-4e97-84c3-fa3e34fbc0bd', 'Fatou Gâteaux', 'fatou-gateaux', 'Wedding cakes et number cakes aux saveurs d’Afrique : bissap, mangue, coco, baobab.', 'https://picsum.photos/seed/fatou-gateaux-cover/1600/600', 'individual', null, false, array['51ef9e60-28f3-4c30-8937-01fdd5d0f362']::uuid[], array['1114a31f-65f3-4513-8c0d-ceca47828c99']::uuid[], array['fr', 'peul'], 'Sarcelles', '95200', 48.9973, 2.38, 25, 8000, 1, 'flexible', 'published', null, 8, 4.7, 3, 4, null, now() - interval '30679200 seconds', now() - interval '30679200 seconds'),
  ('35d8d91a-ee94-4f4e-8639-02ef6ed948e8', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'Ballet Djoliba', 'ballet-djoliba', 'Danseurs, djembéfolas et joueurs de doundoun : un ballet mandingue pour des entrées spectaculaires.', 'https://picsum.photos/seed/ballet-djoliba-cover/1600/600', 'association', null, false, array['2ea88b2e-1372-4852-89d4-03cbfc4b182c', '0afbeaaa-cde0-4d9e-9ea3-95878aa62c58']::uuid[], array['1114a31f-65f3-4513-8c0d-ceca47828c99', 'fb21d553-9328-4107-a7b0-2f668407182d']::uuid[], array['fr', 'soussou'], 'Aubervilliers', '93300', 48.9146, 2.3821, 100, 30000, 1, 'moderate', 'published', null, 8, 4.7, 7, 20, null, now() - interval '30247200 seconds', now() - interval '30247200 seconds'),
  ('ab015584-2535-4d9c-93b1-d5890957ab26', 'de54f49c-e2a5-48b0-8387-51717e83421e', 'Afro Beats by Kofi', 'afro-beats-by-kofi', 'Afrobeats, amapiano et highlife. DJ résident dans plusieurs soirées parisiennes.', 'https://picsum.photos/seed/afro-beats-by-kofi-cover/1600/600', 'individual', null, false, array['ad690ce9-1aaf-43b1-92a5-eeec3cfcc99f']::uuid[], array['5a123111-0e7d-4749-8d42-852cc993b9e7', 'fd57080d-fe1b-4681-b416-908827e2ac13']::uuid[], array['en', 'fr'], 'Paris', '75020', 48.8634, 2.3984, 40, 30000, 1, 'flexible', 'published', null, 8, 4.3, 3, 3, null, now() - interval '29815200 seconds', now() - interval '29815200 seconds'),
  ('a2a40ff0-9a4d-4718-8020-5a1587cf3a52', 'b633a928-5eb5-4144-b77b-8ebd63f7c04a', 'Zouk Love Band', 'zouk-love-band', 'Zouk, kompa et biguine en live. Quatre musiciens et une chanteuse pour vos soirées antillaises.', 'https://picsum.photos/seed/zouk-love-band-cover/1600/600', 'association', null, false, array['0afbeaaa-cde0-4d9e-9ea3-95878aa62c58']::uuid[], array['139f7105-e05a-4d95-9dff-f89882138bab']::uuid[], array['fr', 'créole'], 'Champigny-sur-Marne', '94500', 48.8171, 2.5156, 60, 90000, 1, 'moderate', 'published', null, 8, 4.3, 3, 30, null, now() - interval '29383200 seconds', now() - interval '29383200 seconds'),
  ('410605ff-5a43-4c0b-b47b-0c72d46ae439', '4af57557-e806-4417-b4af-ec9aa6f99bd1', 'Rire au Pays', 'rire-au-pays', 'Humoriste et maître de cérémonie. Je mets l’ambiance dans vos mariages et galas avec des sketchs sur la vie de la diaspora.', 'https://picsum.photos/seed/rire-au-pays-cover/1600/600', 'individual', '85678912300019', true, array['250abc7a-92dc-4212-9470-a22f43a822e8', '9a25424d-d1df-4761-b9ce-84c0c8699033']::uuid[], array['65686a80-d0f5-4a44-bd66-de85cdaf87c2']::uuid[], array['fr'], 'Paris', '75010', 48.8761, 2.3612, 200, 50000, 1, 'moderate', 'published', null, 8, 4.8, 4, 12, null, now() - interval '28951200 seconds', now() - interval '28951200 seconds'),
  ('2246b6df-2d9b-4fe3-81ae-6d0a68fca219', 'c5d6cfb7-6921-4307-a0ac-1dd282caf171', 'Ngozi Speaks', 'ngozi-speaks', 'Ancienne directrice marketing, je parle d’innovation, de tech en Afrique et d’inclusion. Conférences en français ou en anglais.', 'https://picsum.photos/seed/ngozi-speaks-cover/1600/600', 'company', '86789123400012', true, array['45072810-c752-4310-8036-40ed8c87d772']::uuid[], array['fd57080d-fe1b-4681-b416-908827e2ac13']::uuid[], array['en', 'fr'], 'Boulogne-Billancourt', '92100', 48.8397, 2.2399, 1000, 150000, 1, 'strict', 'published', null, 8, 4.5, 2, 36, null, now() - interval '28519200 seconds', now() - interval '28519200 seconds'),
  ('96fe8b92-a1d4-46ca-a5e0-842f72c6b280', '2887120a-86b3-49de-8946-4e57cd9cb218', 'Tresses & Couronnes', 'tresses-et-couronnes', 'Coiffeuse à domicile : tresses, chignons de mariée, coiffures de cérémonie pour la mariée et ses demoiselles d’honneur.', 'https://picsum.photos/seed/tresses-et-couronnes-cover/1600/600', 'individual', null, false, array['3cdee9f7-050a-4cb7-8a50-e7eaa61e95b1']::uuid[], array['90f77181-1553-4591-8537-cfec4c4867d7', 'c7ed9142-855f-4daa-9dcc-23b73825d150']::uuid[], array['fr', 'lingala'], 'Évry-Courcouronnes', '91000', 48.629, 2.441, 35, 6000, 3, 'flexible', 'published', null, 8, 4.8, 5, 6, null, now() - interval '28087200 seconds', now() - interval '28087200 seconds'),
  ('d5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'Glow by Aminata', 'glow-by-aminata', 'Maquilleuse spécialisée peaux noires et métisses. Mariages, shootings et soirées.', 'https://picsum.photos/seed/glow-by-aminata-cover/1600/600', 'individual', '87891234500016', true, array['c5b8a5e6-1729-4da2-96e8-43bb3621d944']::uuid[], array['3e5e4a5b-2c4a-4c5f-bbcf-4ba6ad561ab5', 'fb21d553-9328-4107-a7b0-2f668407182d']::uuid[], array['fr', 'wolof'], 'Cergy', '95000', 49.0364, 2.0761, 50, 7000, 2, 'moderate', 'published', null, 8, 4.8, 6, 4, null, now() - interval '27655200 seconds', now() - interval '27655200 seconds'),
  ('7758d9dd-389c-4239-8716-47d80affc103', 'bf0c95d5-526f-414d-9777-4e007fc6eb9b', 'Wax & Wedding Déco', 'wax-and-wedding-deco', 'Décoration de salle aux couleurs du wax : arches fleuries, centres de table, nappes et housses de chaises.', 'https://picsum.photos/seed/wax-and-wedding-deco-cover/1600/600', 'company', '88912345600014', true, array['5ddf049a-4181-4db2-aa79-d4c713c5c828']::uuid[], array['799115dc-8151-4b94-a5d3-b2413952ab1e', '187dc0ff-12f6-4417-9f40-b32a0b86a019']::uuid[], array['fr', 'fon'], 'Massy', '91300', 48.7309, 2.2713, 80, 35000, 1, 'strict', 'published', null, 8, 4.5, 4, 14, null, now() - interval '27223200 seconds', now() - interval '27223200 seconds'),
  ('7f021bfe-27a0-4742-863e-951b96d86b5c', 'ebd69786-9801-40ae-bbac-a933d7efa664', 'Boubou Prestige', 'boubou-prestige', 'Location de grands boubous, de bazins brodés et de tenues assorties pour toute la famille.', 'https://picsum.photos/seed/boubou-prestige-cover/1600/600', 'company', '89123456700018', false, array['6fc7bdb7-9507-4523-b4e3-cdba8be8f071']::uuid[], array['3e5e4a5b-2c4a-4c5f-bbcf-4ba6ad561ab5', '1114a31f-65f3-4513-8c0d-ceca47828c99', 'fb21d553-9328-4107-a7b0-2f668407182d']::uuid[], array['fr', 'wolof', 'peul'], 'Pantin', '93500', 48.8944, 2.4093, 30, 9000, 5, 'moderate', 'published', null, 8, 4, 3, 9, null, now() - interval '26791200 seconds', now() - interval '26791200 seconds'),
  ('44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', '1c26710a-417f-400a-9765-66878c515578', 'Comores Saveurs', 'comores-saveurs', 'Pilaou, mataba et madaba : la cuisine des grands mariages comoriens, pour toutes vos fêtes.', 'https://picsum.photos/seed/comores-saveurs-cover/1600/600', 'individual', null, false, array['af969b47-e88c-43bb-bc5c-d21aca4502e1']::uuid[], array['4e9a1df8-e4d2-414c-8b0e-b13d54d087ba']::uuid[], array['fr', 'shikomori'], 'Ivry-sur-Seine', '94200', 48.8156, 2.3849, 30, 100000, 1, 'flexible', 'published', null, 8, 4.5, 2, 16, null, now() - interval '26359200 seconds', now() - interval '26359200 seconds'),
  ('c612b582-f7bd-4cf2-b115-4ad7d62d2f10', '104691da-0cdb-453e-ae52-f97f661f3708', 'Yaoundé Grill', 'yaounde-grill', 'Poisson braisé, soya, ndolé et miondo. Grillades camerounaises sur place pour vos événements en plein air.', 'https://picsum.photos/seed/yaounde-grill-cover/1600/600', 'company', '90234567800012', true, array['af969b47-e88c-43bb-bc5c-d21aca4502e1', 'd061010e-f1f9-4bba-8367-8613b9a0cf2c']::uuid[], array['65686a80-d0f5-4a44-bd66-de85cdaf87c2']::uuid[], array['fr', 'en'], 'Noisy-le-Grand', '93160', 48.8487, 2.5526, 60, 72000, 1, 'moderate', 'published', null, 8, 4.8, 5, 7, null, now() - interval '25927200 seconds', now() - interval '25927200 seconds'),
  ('7dfb6037-37bf-4627-8b6a-c772738e32b1', '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', 'MC Lionel Ambiance', 'mc-lionel-ambiance', 'Animateur de mariages et d’anniversaires : jeux, discours, ambiance garantie du début à la fin.', 'https://picsum.photos/seed/mc-lionel-ambiance-cover/1600/600', 'individual', null, false, array['9a25424d-d1df-4761-b9ce-84c0c8699033']::uuid[], array['799115dc-8151-4b94-a5d3-b2413952ab1e']::uuid[], array['fr'], 'Meaux', '77100', 48.9601, 2.8788, 120, 30000, 1, 'flexible', 'published', null, 8, 4.3, 4, 2, null, now() - interval '25495200 seconds', now() - interval '25495200 seconds'),
  ('496974f6-bfbb-4666-8226-81b3c673ecd4', '662aff1e-22e9-4012-9773-bfeb548c363c', 'Jour J by Mariama', 'jour-j-by-mariama', 'Wedding planner spécialisée dans les mariages mixtes et traditionnels (dot, mariage civil, cérémonie laïque). Je coordonne les prestataires et je gère le jour J pour que vous profitiez.', 'https://picsum.photos/seed/jour-j-by-mariama-cover/1600/600', 'company', '90123456700011', true, array['b8c264a3-737f-44a7-9140-64160677bb3d', 'f5fee220-0d64-4678-83fe-e17ddbbdad22']::uuid[], array['1114a31f-65f3-4513-8c0d-ceca47828c99', '3e5e4a5b-2c4a-4c5f-bbcf-4ba6ad561ab5']::uuid[], array['fr', 'peul', 'en'], 'Paris', '75011', 48.8589, 2.3794, 150, 90000, 1, 'strict', 'published', null, 8, 4.5, 4, 6, null, now() - interval '25063200 seconds', now() - interval '25063200 seconds'),
  ('9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', '9f7ac825-48f9-4331-bd25-11b062eda50b', 'Salle Les Baobabs', 'salle-les-baobabs', 'Salle de réception de 350 places avec cuisine équipée, parking et piste de danse. Traiteur libre, location de tables, chaises et housses sur place.', 'https://picsum.photos/seed/salle-les-baobabs-cover/1600/600', 'company', '90234567800012', true, array['66107682-81b1-48d6-a81f-41474def7050', '68589f92-b9fe-46e2-862b-271fc1332300']::uuid[], array['fb21d553-9328-4107-a7b0-2f668407182d']::uuid[], array['fr', 'bambara'], 'Bondy', '93140', 48.9022, 2.4828, 0, 30000, 1, 'strict', 'published', null, 8, 4.2, 5, 12, null, now() - interval '24631200 seconds', now() - interval '24631200 seconds'),
  ('73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', '68415482-c9dc-449a-9a2a-60bf6e70e550', 'Bissap Bar', 'bissap-bar-cocktails', 'Bar à cocktails mobile : bissap, gingembre, ti-punch et créations sans alcool. Barmans en tenue, bar lumineux fourni.', 'https://picsum.photos/seed/bissap-bar-cocktails-cover/1600/600', 'individual', null, false, array['b82536f6-d2db-4cf2-8cc0-3a3391709a54']::uuid[], array['5a123111-0e7d-4749-8d42-852cc993b9e7', '139f7105-e05a-4d95-9dff-f89882138bab']::uuid[], array['fr', 'en'], 'Montreuil', '93100', 48.8638, 2.4485, 60, 48000, 1, 'moderate', 'published', null, 8, 4.3, 3, 4, null, now() - interval '24199200 seconds', now() - interval '24199200 seconds'),
  ('acf3ccdf-fc02-43ff-90d2-4722960dae19', '46244707-af68-4dfb-a29f-c45a13288481', 'Couture Wax Kadiatou', 'couture-wax-kadiatou', 'Couturière au Château-Rouge : robes de mariée en wax et bazin, tenues assorties pour le cortège, vente de tissus au mètre.', 'https://picsum.photos/seed/couture-wax-kadiatou-cover/1600/600', 'individual', '90345678900013', true, array['9788b8d2-290a-497a-a5ca-cdbf3e83c5c0', 'da036721-ca5c-416d-a8d2-e4ec841f2037', '865afc33-9818-40db-a0c8-cc3690502ded']::uuid[], array['1114a31f-65f3-4513-8c0d-ceca47828c99', '0c12cacc-332b-4178-91a5-9eb149230d0e']::uuid[], array['fr', 'soussou'], 'Paris', '75018', 48.8867, 2.3497, 30, 65000, 1, 'moderate', 'published', null, 8, 4.3, 4, 24, null, now() - interval '23767200 seconds', now() - interval '23767200 seconds'),
  ('a2c7f723-f9df-49b3-bb44-f9a68e48723d', '3f6015cb-146b-4e97-a185-a2be31860605', 'Perles de Saba', 'perles-de-saba', 'Parures de perles de corail, bijoux de mariée et accessoires de cérémonie (éventails, coiffes, cannes).', 'https://picsum.photos/seed/perles-de-saba-cover/1600/600', 'individual', null, false, array['d25027f9-6655-4265-a8d6-86bc58eb9a6f', 'f69282e0-8382-4fec-96a2-cc4dcaca35c2']::uuid[], array['fd57080d-fe1b-4681-b416-908827e2ac13', '5a123111-0e7d-4749-8d42-852cc993b9e7']::uuid[], array['fr', 'en'], 'Saint-Denis', '93200', 48.9362, 2.3574, 40, 18000, 1, 'flexible', 'published', null, 8, 4.3, 3, 8, null, now() - interval '23335200 seconds', now() - interval '23335200 seconds'),
  ('e58e232e-8a11-46da-a7a9-fb13007b798c', '8df955a6-2843-412e-9b19-4fbb3f8810c4', 'Fleurs d’Abidjan', 'fleurs-d-abidjan', 'Fleuriste événementielle : arches florales, centres de table, bouquets de mariée, drapés et éclairage d’ambiance.', 'https://picsum.photos/seed/fleurs-d-abidjan-cover/1600/600', 'company', '90456789000014', true, array['2f5a2740-a04e-4304-8603-dced7e731122', '2660445f-61ee-495f-9d9e-683af3376e99']::uuid[], array['0c12cacc-332b-4178-91a5-9eb149230d0e']::uuid[], array['fr'], 'Rungis', '94150', 48.7469, 2.3494, 80, 45000, 1, 'moderate', 'published', null, 8, 4.3, 3, 5, null, now() - interval '22903200 seconds', now() - interval '22903200 seconds'),
  ('5c8efc6d-f2fa-4695-84a0-af403b49d953', '824ae2b5-099a-4361-a0a4-1358deb086bb', 'Gélé & Glam', 'gele-and-glam', 'Attache de gélé et de moussor pour la mariée, les mamans et le cortège. Henné traditionnel pour les cérémonies.', 'https://picsum.photos/seed/gele-and-glam-cover/1600/600', 'individual', null, false, array['b3f0fa29-f1ab-4575-8ae1-07dce928693f', 'cd01eeb1-cf07-4329-a4a2-783cd13c8447']::uuid[], array['fd57080d-fe1b-4681-b416-908827e2ac13', '3e5e4a5b-2c4a-4c5f-bbcf-4ba6ad561ab5']::uuid[], array['fr', 'en', 'yoruba'], 'Évry-Courcouronnes', '91000', 48.6295, 2.4417, 50, 3500, 1, 'flexible', 'published', null, 8, 4.3, 4, 3, null, now() - interval '22471200 seconds', now() - interval '22471200 seconds'),
  ('cd487680-935b-4f20-b4eb-b2653c4ea602', 'fdb12d58-5e50-41fc-a781-042db45eebda', 'Studio Sankofa', 'studio-sankofa', 'Photo et vidéo de mariages afro : préparatifs, dot, cérémonie et soirée. Film souvenir de 10 minutes et galerie en ligne.', 'https://picsum.photos/seed/studio-sankofa-cover/1600/600', 'company', '90567890100015', true, array['48a99316-7e06-456a-9aed-4eebb0f3d6d4', 'ab85c6c1-7ffc-4649-b63c-306cb8595a77']::uuid[], array['65686a80-d0f5-4a44-bd66-de85cdaf87c2', '90f77181-1553-4591-8537-cfec4c4867d7']::uuid[], array['fr', 'en', 'lingala'], 'Paris', '75020', 48.8646, 2.3984, 200, 140000, 1, 'strict', 'published', null, 8, 4.5, 4, 6, null, now() - interval '22039200 seconds', now() - interval '22039200 seconds'),
  ('19686455-8019-486d-81cd-8e100bc42ddb', 'e6b7346d-23d1-49a1-8f41-5a1884013253', 'Selfie Box Ambiance', 'selfie-box-ambiance', 'Photobooth avec impressions illimitées et accessoires en wax. Vidéos courtes pour vos réseaux sociaux le soir même.', 'https://picsum.photos/seed/selfie-box-ambiance-cover/1600/600', 'individual', null, false, array['4bce597f-62c9-43ef-ae80-2882756445f9', '310c50b0-479b-4b4c-b0e8-30fde3592232']::uuid[], array['139f7105-e05a-4d95-9dff-f89882138bab', '4e1fcb98-f720-48b0-b8d0-4d5dfcad57fa']::uuid[], array['fr', 'créole'], 'Argenteuil', '95100', 48.9472, 2.2467, 70, 39000, 1, 'flexible', 'published', null, 8, 4.3, 3, 4, null, now() - interval '21607200 seconds', now() - interval '21607200 seconds'),
  ('b0fe3461-135b-4b2d-95cd-367c79d20a57', 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', 'Akwaaba Services', 'equipe-akwaaba-services', 'Hôtes, hôtesses, serveurs et agents de sécurité diplômés pour mariages et galas. Mise en place et rangement de la salle.', 'https://picsum.photos/seed/equipe-akwaaba-services-cover/1600/600', 'company', '90678901200016', true, array['362d9e7f-c001-49c3-bbbe-0b228688f359', '46f922a5-280e-48b5-b4e4-0c400bc6660b', '1c16c081-43f2-47f1-a438-d35487501e37']::uuid[], array['c7ed9142-855f-4daa-9dcc-23b73825d150', '90f77181-1553-4591-8537-cfec4c4867d7']::uuid[], array['fr', 'lingala'], 'Bobigny', '93000', 48.9075, 2.4398, 100, 18000, 1, 'moderate', 'published', null, 8, 4.3, 4, 8, null, now() - interval '21175200 seconds', now() - interval '21175200 seconds'),
  ('8750be94-5bf2-40f4-aa70-d3815e701036', 'b37df0cc-6d50-4e90-aa12-8209ee43478e', 'Prestige Cars Mariage', 'prestige-cars-mariage', 'Voitures de mariage avec chauffeur (berlines, cabriolets, vans pour le cortège) et navettes pour les invités.', 'https://picsum.photos/seed/prestige-cars-mariage-cover/1600/600', 'company', '90789012300017', false, array['2ff92284-8993-4a0c-ab5b-0269cb2b83e6']::uuid[], array['fb21d553-9328-4107-a7b0-2f668407182d']::uuid[], array['fr', 'bambara'], 'Torcy', '77200', 48.8502, 2.6508, 100, 35000, 1, 'moderate', 'published', null, 8, 4.3, 3, 6, null, now() - interval '20743200 seconds', now() - interval '20743200 seconds'),
  ('cca72e56-9626-43e2-b6d2-32c390185874', 'ec5c348e-195f-468e-9c44-7aab322b89ac', 'Kompa Vibes Haïti', 'kompa-vibes-haiti', 'Groupe de kompa haïtien : cinq musiciens pour vos mariages et soirées.', 'https://picsum.photos/seed/kompa-vibes-haiti-cover/1600/600', 'association', null, false, array['0afbeaaa-cde0-4d9e-9ea3-95878aa62c58']::uuid[], array['4e1fcb98-f720-48b0-b8d0-4d5dfcad57fa']::uuid[], array['fr', 'créole'], 'Sarcelles', '95200', 48.9955, 2.3792, 80, 100000, 1, 'moderate', 'pending_review', null, 8, 0, 0, null, null, now() - interval '20311200 seconds', now() - interval '20311200 seconds'),
  ('04cd0519-4090-49ed-add5-0d4c0f8fba2f', '478765c1-cde2-4291-a974-2684b8b8fa17', 'Togo Traiteur Express', 'togo-traiteur-express', 'Fufu, akoumé et sauce gombo livrés pour vos fêtes.', 'https://picsum.photos/seed/togo-traiteur-express-cover/1600/600', 'individual', null, false, array['af969b47-e88c-43bb-bc5c-d21aca4502e1']::uuid[], array['187dc0ff-12f6-4417-9f40-b32a0b86a019']::uuid[], array['fr', 'ewe'], 'Versailles', '78000', 48.8049, 2.1204, 40, 57000, 1, 'flexible', 'changes_requested', 'Merci d’ajouter des photos de vos plats : celles envoyées sont floues.', 8, 0, 0, null, null, now() - interval '19879200 seconds', now() - interval '19879200 seconds'),
  ('f5892eac-ff30-4ff8-93a7-99099dd457ae', 'c4c776a4-9bff-4134-ab55-389150e32bc6', 'Atelier Kente', 'atelier-kente', 'Location de tenues en kente tissé main. Pause pendant l’hiver.', 'https://picsum.photos/seed/atelier-kente-cover/1600/600', 'individual', null, false, array['6fc7bdb7-9507-4523-b4e3-cdba8be8f071']::uuid[], array['5a123111-0e7d-4749-8d42-852cc993b9e7']::uuid[], array['en', 'fr'], 'Paris', '75019', 48.8566, 2.3522, 20, 12000, 1, 'moderate', 'paused', null, 8, 5, 2, null, null, now() - interval '19447200 seconds', now() - interval '19447200 seconds'),
  ('64590a98-ba51-41f8-a1c6-36ddceaaf21a', 'ebf59100-be8b-4164-bd45-f9550c7b0242', 'Saveurs du Bénin', 'saveurs-du-benin', '', null, 'individual', null, false, '{}'::uuid[], array['799115dc-8151-4b94-a5d3-b2413952ab1e']::uuid[], array['fr'], '', '', 48.8566, 2.3522, 30, null, 1, 'flexible', 'draft', null, 2, 0, 0, null, null, now() - interval '19015200 seconds', now() - interval '19015200 seconds');

insert into public.offerings (id, provider_id, category_id, title, description, pricing_type, price, duration_minutes, min_guests, max_guests, is_active, created_at, updated_at) values
  ('4dcd26d9-9fce-4b49-ab18-bb7c0e9e3d6f', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'af969b47-e88c-43bb-bc5c-d21aca4502e1', 'Buffet mariage', 'Entrées (pastels, nems), deux plats au choix, dessert, boissons sans alcool.', 'per_person', 2800, null, 50, 400, true, now() - interval '34567200 seconds', now() - interval '34567200 seconds'),
  ('3d4ed1da-a02d-4302-ad94-3047fbc1fec8', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'af969b47-e88c-43bb-bc5c-d21aca4502e1', 'Plateau cocktail', 'Pastels, fataya, accras et jus de bissap.', 'per_person', 1500, null, 30, null, true, now() - interval '34567200 seconds', now() - interval '34567200 seconds'),
  ('b95a3bab-55aa-44df-b5c3-5f7e3ed7a5e5', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'af969b47-e88c-43bb-bc5c-d21aca4502e1', 'Repas de baptême', 'Lakh, thiakry et plat principal pour la famille.', 'from', 90000, null, null, null, true, now() - interval '34567200 seconds', now() - interval '34567200 seconds'),
  ('c55dab4c-97f8-4828-928b-ce19d8e9978e', '2511a0e5-594f-40b9-84db-e7a071b3854b', '2ea88b2e-1372-4852-89d4-03cbfc4b182c', 'Show 30 minutes', '', 'fixed', 40000, 30, null, null, true, now() - interval '34135200 seconds', now() - interval '34135200 seconds'),
  ('64303fe5-755c-4a8d-9d55-3478f4bb868b', '2511a0e5-594f-40b9-84db-e7a071b3854b', '2ea88b2e-1372-4852-89d4-03cbfc4b182c', 'Show + initiation des invités', '', 'fixed', 65000, 75, null, null, true, now() - interval '34135200 seconds', now() - interval '34135200 seconds'),
  ('eb648586-1f7c-4106-8421-5a13b903a304', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 'ad690ce9-1aaf-43b1-92a5-eeec3cfcc99f', 'Soirée DJ (5 h)', '', 'from', 35000, 300, null, null, true, now() - interval '33703200 seconds', now() - interval '33703200 seconds'),
  ('f8b51527-f744-4913-a2c7-93da2b196521', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 'ad690ce9-1aaf-43b1-92a5-eeec3cfcc99f', 'Soirée DJ + animation micro', '', 'from', 55000, 360, null, null, true, now() - interval '33703200 seconds', now() - interval '33703200 seconds'),
  ('40927788-2e69-420c-a47d-c315d647284a', '38e84880-4679-4e7c-90d8-ea25cd312b42', '51ef9e60-28f3-4c30-8937-01fdd5d0f362', 'Gâteau d’anniversaire (20 parts)', '', 'fixed', 15000, null, null, null, true, now() - interval '33271200 seconds', now() - interval '33271200 seconds'),
  ('4a425201-239c-4d81-af3f-7fc4dc0ef257', '38e84880-4679-4e7c-90d8-ea25cd312b42', '51ef9e60-28f3-4c30-8937-01fdd5d0f362', 'Buffet de desserts', '', 'per_person', 600, null, 40, null, true, now() - interval '33271200 seconds', now() - interval '33271200 seconds'),
  ('ae0bb5f1-b0ef-400d-8c76-909ced402047', '860b3a92-6ad5-441e-82f4-418f972f7fc0', '45072810-c752-4310-8036-40ed8c87d772', 'Conférence (45 min + questions)', '', 'on_quote', null, 75, null, null, true, now() - interval '32839200 seconds', now() - interval '32839200 seconds'),
  ('f492e0b8-d38a-4da8-83ef-df8d94f48a7a', '860b3a92-6ad5-441e-82f4-418f972f7fc0', '45072810-c752-4310-8036-40ed8c87d772', 'Atelier en entreprise (demi-journée)', '', 'on_quote', null, 240, null, null, true, now() - interval '32839200 seconds', now() - interval '32839200 seconds'),
  ('123c1ce3-32d7-4e93-8db7-561ead21273d', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', '0afbeaaa-cde0-4d9e-9ea3-95878aa62c58', 'Concert 2 × 45 minutes', '', 'from', 120000, 90, null, null, true, now() - interval '32407200 seconds', now() - interval '32407200 seconds'),
  ('6b9fc8f2-5b0e-4686-a22c-f667c700d200', 'f25027cf-3664-45c3-b0ce-46a2c2853149', 'af969b47-e88c-43bb-bc5c-d21aca4502e1', 'Buffet ivoirien', '', 'per_person', 2200, null, 30, 250, true, now() - interval '31975200 seconds', now() - interval '31975200 seconds'),
  ('4e9899fd-db60-40c9-93ed-2e98997f8f03', 'f25027cf-3664-45c3-b0ce-46a2c2853149', 'af969b47-e88c-43bb-bc5c-d21aca4502e1', 'Stand alloco pour vos soirées', '', 'fixed', 45000, null, null, null, true, now() - interval '31975200 seconds', now() - interval '31975200 seconds'),
  ('4390c444-5eb4-4b34-8aad-4939fda74ee6', '7a4a6cd9-878d-4bad-8668-a814eace9daf', 'd061010e-f1f9-4bba-8367-8613b9a0cf2c', 'Food truck pour 100 personnes', '', 'from', 110000, null, 50, 300, true, now() - interval '31543200 seconds', now() - interval '31543200 seconds'),
  ('9751477f-913c-4a5f-a78f-697aa5a170f9', '76484c88-19c6-41b4-a64d-ad6508ce674a', 'af969b47-e88c-43bb-bc5c-d21aca4502e1', 'Jollof party buffet', '', 'per_person', 2500, null, 40, null, true, now() - interval '31111200 seconds', now() - interval '31111200 seconds'),
  ('87b6221e-dbbf-4882-b3a3-12b33c955d5c', '76484c88-19c6-41b4-a64d-ad6508ce674a', 'af969b47-e88c-43bb-bc5c-d21aca4502e1', 'Small chops pour cocktail', '', 'per_person', 1200, null, 30, null, true, now() - interval '31111200 seconds', now() - interval '31111200 seconds'),
  ('65ac51c9-bf03-4ae5-a381-b6642165aedf', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', '51ef9e60-28f3-4c30-8937-01fdd5d0f362', 'Number cake', '', 'fixed', 8000, null, null, null, true, now() - interval '30679200 seconds', now() - interval '30679200 seconds'),
  ('be71b030-f9be-4320-ab37-bc353a70fbf2', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', '51ef9e60-28f3-4c30-8937-01fdd5d0f362', 'Wedding cake (100 parts)', '', 'from', 55000, null, null, null, true, now() - interval '30679200 seconds', now() - interval '30679200 seconds'),
  ('2c8698f0-ab9b-4c6c-994c-a4f5a885e4b2', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', '2ea88b2e-1372-4852-89d4-03cbfc4b182c', 'Entrée des mariés au djembé', '', 'fixed', 30000, 15, null, null, true, now() - interval '30247200 seconds', now() - interval '30247200 seconds'),
  ('d3c13a89-0cd7-44e1-9196-9f248f7a979f', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', '2ea88b2e-1372-4852-89d4-03cbfc4b182c', 'Spectacle complet', '', 'from', 80000, 60, null, null, true, now() - interval '30247200 seconds', now() - interval '30247200 seconds'),
  ('c7ef668a-b5da-443a-837d-54efc39ca978', 'ab015584-2535-4d9c-93b1-d5890957ab26', 'ad690ce9-1aaf-43b1-92a5-eeec3cfcc99f', 'Set DJ (4 h)', '', 'fixed', 30000, 240, null, null, true, now() - interval '29815200 seconds', now() - interval '29815200 seconds'),
  ('8b18d49b-ec4e-4a57-a02d-3466099f7ed5', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', '0afbeaaa-cde0-4d9e-9ea3-95878aa62c58', 'Concert zouk (2 h)', '', 'from', 90000, 120, null, null, true, now() - interval '29383200 seconds', now() - interval '29383200 seconds'),
  ('e2a719bc-1868-4d80-ba31-bfa180d624fe', '410605ff-5a43-4c0b-b47b-0c72d46ae439', '9a25424d-d1df-4761-b9ce-84c0c8699033', 'Maître de cérémonie (soirée)', '', 'from', 50000, null, null, null, true, now() - interval '28951200 seconds', now() - interval '28951200 seconds'),
  ('3dcaca15-d149-4345-a84f-812091e7b3bb', '410605ff-5a43-4c0b-b47b-0c72d46ae439', '250abc7a-92dc-4212-9470-a22f43a822e8', 'Spectacle d’humour (40 min)', '', 'fixed', 70000, 40, null, null, true, now() - interval '28951200 seconds', now() - interval '28951200 seconds'),
  ('0c738df6-16f8-419e-a233-a43b490ae274', '2246b6df-2d9b-4fe3-81ae-6d0a68fca219', '45072810-c752-4310-8036-40ed8c87d772', 'Keynote (30 min)', '', 'from', 150000, 30, null, null, true, now() - interval '28519200 seconds', now() - interval '28519200 seconds'),
  ('1e374357-2902-4bcb-8376-1b42b9df6cd1', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', '3cdee9f7-050a-4cb7-8a50-e7eaa61e95b1', 'Coiffure de mariée', '', 'fixed', 18000, null, null, null, true, now() - interval '28087200 seconds', now() - interval '28087200 seconds'),
  ('62a7c978-5281-4414-b204-c84d0309733a', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', '3cdee9f7-050a-4cb7-8a50-e7eaa61e95b1', 'Coiffure invitée', '', 'fixed', 6000, null, null, null, true, now() - interval '28087200 seconds', now() - interval '28087200 seconds'),
  ('1c209eb1-6d07-4ea9-ba8b-795c5b550907', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', 'c5b8a5e6-1729-4da2-96e8-43bb3621d944', 'Maquillage mariée + essai', '', 'fixed', 25000, null, null, null, true, now() - interval '27655200 seconds', now() - interval '27655200 seconds'),
  ('ec553227-c6ff-4f67-a9ad-b49aff4d0be1', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', 'c5b8a5e6-1729-4da2-96e8-43bb3621d944', 'Maquillage invitée', '', 'fixed', 7000, null, null, null, true, now() - interval '27655200 seconds', now() - interval '27655200 seconds'),
  ('df04a286-365f-478a-8b07-7ad38d3749c4', '7758d9dd-389c-4239-8716-47d80affc103', '5ddf049a-4181-4db2-aa79-d4c713c5c828', 'Décoration de salle complète', '', 'from', 150000, null, null, null, true, now() - interval '27223200 seconds', now() - interval '27223200 seconds'),
  ('57d05ce5-1284-4671-a43b-5538c8ef2d4b', '7758d9dd-389c-4239-8716-47d80affc103', '5ddf049a-4181-4db2-aa79-d4c713c5c828', 'Arche fleurie wax', '', 'fixed', 35000, null, null, null, true, now() - interval '27223200 seconds', now() - interval '27223200 seconds'),
  ('b8fdc84c-a8b2-4ebc-9971-eed9ad1d3e4e', '7f021bfe-27a0-4742-863e-951b96d86b5c', '6fc7bdb7-9507-4523-b4e3-cdba8be8f071', 'Location boubou bazin (week-end)', '', 'fixed', 9000, null, null, null, true, now() - interval '26791200 seconds', now() - interval '26791200 seconds'),
  ('acfa58ab-6232-449b-bca9-803e130b4ca5', '7f021bfe-27a0-4742-863e-951b96d86b5c', '6fc7bdb7-9507-4523-b4e3-cdba8be8f071', 'Tenues assorties pour 10 personnes', '', 'from', 60000, null, null, null, true, now() - interval '26791200 seconds', now() - interval '26791200 seconds'),
  ('30eeeeda-0906-43ae-b47a-5107cff5a588', '44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', 'af969b47-e88c-43bb-bc5c-d21aca4502e1', 'Buffet comorien', '', 'per_person', 2000, null, 50, null, true, now() - interval '26359200 seconds', now() - interval '26359200 seconds'),
  ('416d43d9-5ac6-4115-b1fe-dc3ce2d1e42f', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', 'd061010e-f1f9-4bba-8367-8613b9a0cf2c', 'Grillades sur place', '', 'per_person', 1800, null, 40, null, true, now() - interval '25927200 seconds', now() - interval '25927200 seconds'),
  ('12536800-9580-4950-b6b1-6b2d31a9b902', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', 'af969b47-e88c-43bb-bc5c-d21aca4502e1', 'Buffet ndolé', '', 'per_person', 2400, null, 30, null, true, now() - interval '25927200 seconds', now() - interval '25927200 seconds'),
  ('5243b0cf-1996-414f-9cbb-85a213704f89', '7dfb6037-37bf-4627-8b6a-c772738e32b1', '9a25424d-d1df-4761-b9ce-84c0c8699033', 'Animation de soirée', '', 'from', 30000, null, null, null, true, now() - interval '25495200 seconds', now() - interval '25495200 seconds'),
  ('5b8bd36e-3696-41b2-84c7-4a1b49f8dfec', '496974f6-bfbb-4666-8226-81b3c673ecd4', 'b8c264a3-737f-44a7-9140-64160677bb3d', 'Organisation complète du mariage', '', 'from', 250000, null, null, null, true, now() - interval '25063200 seconds', now() - interval '25063200 seconds'),
  ('67142026-0934-437e-b2dc-32dba2f60064', '496974f6-bfbb-4666-8226-81b3c673ecd4', 'f5fee220-0d64-4678-83fe-e17ddbbdad22', 'Coordination jour J', '', 'fixed', 90000, 720, null, null, true, now() - interval '25063200 seconds', now() - interval '25063200 seconds'),
  ('9a810147-03e1-40ab-8ad0-6e62d81f4481', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', '66107682-81b1-48d6-a81f-41474def7050', 'Location de la salle (soirée)', '', 'from', 320000, null, null, 350, true, now() - interval '24631200 seconds', now() - interval '24631200 seconds'),
  ('d68eaeec-d9f5-4860-b7ea-b9c1c888766e', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', '68589f92-b9fe-46e2-862b-271fc1332300', 'Pack tables, chaises et housses', '', 'per_person', 600, null, 50, null, true, now() - interval '24631200 seconds', now() - interval '24631200 seconds'),
  ('26f06c05-9f3a-4025-832c-06404c73ba6b', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', 'b82536f6-d2db-4cf2-8cc0-3a3391709a54', 'Bar à cocktails (4 h)', '', 'per_person', 1200, 240, 40, 300, true, now() - interval '24199200 seconds', now() - interval '24199200 seconds'),
  ('5bc44f7a-bd4a-471a-8210-920fb3c53828', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', '865afc33-9818-40db-a0c8-cc3690502ded', 'Robe de mariée sur mesure', '', 'from', 65000, null, null, null, true, now() - interval '23767200 seconds', now() - interval '23767200 seconds'),
  ('c3639a4b-a667-4637-9b2a-b9860397a445', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', '9788b8d2-290a-497a-a5ca-cdbf3e83c5c0', 'Tenues assorties du cortège', '', 'on_quote', null, null, null, null, true, now() - interval '23767200 seconds', now() - interval '23767200 seconds'),
  ('59ce0920-4a32-4ccc-9978-cc95887ca3a2', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', 'f69282e0-8382-4fec-96a2-cc4dcaca35c2', 'Parure de mariée en perles', '', 'from', 18000, null, null, null, true, now() - interval '23335200 seconds', now() - interval '23335200 seconds'),
  ('bb5c28f9-3f65-4841-a43a-89447b1ed9cf', 'e58e232e-8a11-46da-a7a9-fb13007b798c', '2f5a2740-a04e-4304-8603-dced7e731122', 'Arche florale de cérémonie', '', 'from', 45000, null, null, null, true, now() - interval '22903200 seconds', now() - interval '22903200 seconds'),
  ('848de50e-3b45-4bc6-b91c-63932aa37e8c', 'e58e232e-8a11-46da-a7a9-fb13007b798c', '2660445f-61ee-495f-9d9e-683af3376e99', 'Drapés et éclairage de salle', '', 'on_quote', null, null, null, null, true, now() - interval '22903200 seconds', now() - interval '22903200 seconds'),
  ('bd54b36f-130e-43d3-97c2-9d5aa037a529', '5c8efc6d-f2fa-4695-84a0-af403b49d953', 'b3f0fa29-f1ab-4575-8ae1-07dce928693f', 'Attache de gélé (par personne)', '', 'fixed', 3500, 30, null, null, true, now() - interval '22471200 seconds', now() - interval '22471200 seconds'),
  ('ddf8af15-f341-43d9-8ac1-ed50321598bb', '5c8efc6d-f2fa-4695-84a0-af403b49d953', 'cd01eeb1-cf07-4329-a4a2-783cd13c8447', 'Henné de la mariée', '', 'from', 12000, null, null, null, true, now() - interval '22471200 seconds', now() - interval '22471200 seconds'),
  ('82d4febc-d6fa-4584-8424-0211210409fe', 'cd487680-935b-4f20-b4eb-b2653c4ea602', '48a99316-7e06-456a-9aed-4eebb0f3d6d4', 'Reportage photo (journée)', '', 'from', 140000, null, null, null, true, now() - interval '22039200 seconds', now() - interval '22039200 seconds'),
  ('be652857-9e65-422f-ae3a-28325a0d51d1', 'cd487680-935b-4f20-b4eb-b2653c4ea602', 'ab85c6c1-7ffc-4649-b63c-306cb8595a77', 'Film de mariage', '', 'from', 180000, null, null, null, true, now() - interval '22039200 seconds', now() - interval '22039200 seconds'),
  ('aca172f6-434e-4d12-8e85-9e6be938c774', '19686455-8019-486d-81cd-8e100bc42ddb', '4bce597f-62c9-43ef-ae80-2882756445f9', 'Photobooth (4 h, impressions illimitées)', '', 'fixed', 39000, 240, null, null, true, now() - interval '21607200 seconds', now() - interval '21607200 seconds'),
  ('73ef1f89-2934-4a5d-8437-66d42fa87c9f', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', '362d9e7f-c001-49c3-bbbe-0b228688f359', 'Serveur ou hôtesse (soirée)', '', 'fixed', 18000, null, null, null, true, now() - interval '21175200 seconds', now() - interval '21175200 seconds'),
  ('ccb47df0-3931-4cb8-b918-c1e548b3c9b2', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', '46f922a5-280e-48b5-b4e4-0c400bc6660b', 'Agent de sécurité (soirée)', '', 'fixed', 22000, null, null, null, true, now() - interval '21175200 seconds', now() - interval '21175200 seconds'),
  ('2b46b99b-a880-4be3-b6d4-2516a9cd63d5', '8750be94-5bf2-40f4-aa70-d3815e701036', '2ff92284-8993-4a0c-ab5b-0269cb2b83e6', 'Voiture des mariés avec chauffeur', '', 'from', 35000, null, null, null, true, now() - interval '20743200 seconds', now() - interval '20743200 seconds'),
  ('681d4b8a-2447-4916-a19b-075f63ca8e78', 'cca72e56-9626-43e2-b6d2-32c390185874', '0afbeaaa-cde0-4d9e-9ea3-95878aa62c58', 'Concert kompa (2 h)', '', 'from', 100000, 120, null, null, true, now() - interval '20311200 seconds', now() - interval '20311200 seconds'),
  ('5cdb67bd-1b58-40d1-b3e4-2888a7c25cc3', '04cd0519-4090-49ed-add5-0d4c0f8fba2f', 'af969b47-e88c-43bb-bc5c-d21aca4502e1', 'Buffet togolais', '', 'per_person', 1900, null, 30, null, true, now() - interval '19879200 seconds', now() - interval '19879200 seconds'),
  ('51d39204-de31-401c-aef8-33690bea1ca6', 'f5892eac-ff30-4ff8-93a7-99099dd457ae', '6fc7bdb7-9507-4523-b4e3-cdba8be8f071', 'Location tenue kente', '', 'fixed', 12000, null, null, null, true, now() - interval '19447200 seconds', now() - interval '19447200 seconds');

insert into public.media (id, provider_id, type, url, thumbnail_url, caption, position, created_at, updated_at) values
  ('a00a706e-b0d7-454e-bf9a-fcd36b2f10ec', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'image', 'https://picsum.photos/seed/saveurs-de-dakar-1/1200/800', 'https://picsum.photos/seed/saveurs-de-dakar-1/400/300', null, 0, now() - interval '34567200 seconds', now() - interval '34567200 seconds'),
  ('230da3cd-1f01-41b5-98ce-d738e1600f93', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'image', 'https://picsum.photos/seed/saveurs-de-dakar-2/1200/800', 'https://picsum.photos/seed/saveurs-de-dakar-2/400/300', null, 1, now() - interval '34567200 seconds', now() - interval '34567200 seconds'),
  ('3d2c84d4-53c7-4d70-8e05-70d9e6eefcb6', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'image', 'https://picsum.photos/seed/saveurs-de-dakar-3/1200/800', 'https://picsum.photos/seed/saveurs-de-dakar-3/400/300', null, 2, now() - interval '34567200 seconds', now() - interval '34567200 seconds'),
  ('a6e182f3-fcb3-4007-b13d-023ef214798d', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'image', 'https://picsum.photos/seed/saveurs-de-dakar-4/1200/800', 'https://picsum.photos/seed/saveurs-de-dakar-4/400/300', null, 3, now() - interval '34567200 seconds', now() - interval '34567200 seconds'),
  ('b9572bc2-c68a-46aa-a90d-d307bd563390', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'image', 'https://picsum.photos/seed/saveurs-de-dakar-5/1200/800', 'https://picsum.photos/seed/saveurs-de-dakar-5/400/300', null, 4, now() - interval '34567200 seconds', now() - interval '34567200 seconds'),
  ('82610c01-567e-4e91-a692-5e3cd178ca17', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 'image', 'https://picsum.photos/seed/saveurs-de-dakar-6/1200/800', 'https://picsum.photos/seed/saveurs-de-dakar-6/400/300', null, 5, now() - interval '34567200 seconds', now() - interval '34567200 seconds'),
  ('78b13188-1957-4ddc-ab44-ed2dcbb1000a', '2511a0e5-594f-40b9-84db-e7a071b3854b', 'image', 'https://picsum.photos/seed/compagnie-akwaba-1/1200/800', 'https://picsum.photos/seed/compagnie-akwaba-1/400/300', null, 0, now() - interval '34135200 seconds', now() - interval '34135200 seconds'),
  ('30d3cf27-e3a6-49a3-914f-07a220833ce1', '2511a0e5-594f-40b9-84db-e7a071b3854b', 'image', 'https://picsum.photos/seed/compagnie-akwaba-2/1200/800', 'https://picsum.photos/seed/compagnie-akwaba-2/400/300', null, 1, now() - interval '34135200 seconds', now() - interval '34135200 seconds'),
  ('23833f86-5f6d-46d6-b95a-cc1bae6d7ac4', '2511a0e5-594f-40b9-84db-e7a071b3854b', 'image', 'https://picsum.photos/seed/compagnie-akwaba-3/1200/800', 'https://picsum.photos/seed/compagnie-akwaba-3/400/300', null, 2, now() - interval '34135200 seconds', now() - interval '34135200 seconds'),
  ('fcd480ac-ce0d-4480-8afa-9879ac0e1d6e', '2511a0e5-594f-40b9-84db-e7a071b3854b', 'image', 'https://picsum.photos/seed/compagnie-akwaba-4/1200/800', 'https://picsum.photos/seed/compagnie-akwaba-4/400/300', null, 3, now() - interval '34135200 seconds', now() - interval '34135200 seconds'),
  ('4d363dc5-86ed-4a45-943a-7dd82ff9616b', '2511a0e5-594f-40b9-84db-e7a071b3854b', 'image', 'https://picsum.photos/seed/compagnie-akwaba-5/1200/800', 'https://picsum.photos/seed/compagnie-akwaba-5/400/300', null, 4, now() - interval '34135200 seconds', now() - interval '34135200 seconds'),
  ('8d59f1e6-cc9d-489e-b3f0-61f3867ba764', '2511a0e5-594f-40b9-84db-e7a071b3854b', 'image', 'https://picsum.photos/seed/compagnie-akwaba-6/1200/800', 'https://picsum.photos/seed/compagnie-akwaba-6/400/300', null, 5, now() - interval '34135200 seconds', now() - interval '34135200 seconds'),
  ('c0c6d307-dea7-42cb-a7dc-b8babba4eb81', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 'image', 'https://picsum.photos/seed/dj-makossa-vibes-1/1200/800', 'https://picsum.photos/seed/dj-makossa-vibes-1/400/300', null, 0, now() - interval '33703200 seconds', now() - interval '33703200 seconds'),
  ('8013dae0-613f-436c-843d-2ecd6c024aa2', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 'image', 'https://picsum.photos/seed/dj-makossa-vibes-2/1200/800', 'https://picsum.photos/seed/dj-makossa-vibes-2/400/300', null, 1, now() - interval '33703200 seconds', now() - interval '33703200 seconds'),
  ('e1a1fab9-c27c-4be1-8cc3-dfdc5ea480cf', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 'image', 'https://picsum.photos/seed/dj-makossa-vibes-3/1200/800', 'https://picsum.photos/seed/dj-makossa-vibes-3/400/300', null, 2, now() - interval '33703200 seconds', now() - interval '33703200 seconds'),
  ('820a213a-6b7f-4b3a-a27a-45a7974adf28', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 'image', 'https://picsum.photos/seed/dj-makossa-vibes-4/1200/800', 'https://picsum.photos/seed/dj-makossa-vibes-4/400/300', null, 3, now() - interval '33703200 seconds', now() - interval '33703200 seconds'),
  ('e9a96c0b-a1f3-4157-8e04-a55ee71d4b45', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 'image', 'https://picsum.photos/seed/dj-makossa-vibes-5/1200/800', 'https://picsum.photos/seed/dj-makossa-vibes-5/400/300', null, 4, now() - interval '33703200 seconds', now() - interval '33703200 seconds'),
  ('1c6ff834-3f2a-4588-8c6a-26217b6b63d6', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 'image', 'https://picsum.photos/seed/dj-makossa-vibes-6/1200/800', 'https://picsum.photos/seed/dj-makossa-vibes-6/400/300', null, 5, now() - interval '33703200 seconds', now() - interval '33703200 seconds'),
  ('2c3630ad-0021-44ed-ba87-e7a069667fb3', '38e84880-4679-4e7c-90d8-ea25cd312b42', 'image', 'https://picsum.photos/seed/douceurs-creoles-1/1200/800', 'https://picsum.photos/seed/douceurs-creoles-1/400/300', null, 0, now() - interval '33271200 seconds', now() - interval '33271200 seconds'),
  ('be2147ed-4564-4011-ab3d-2190fb5196f3', '38e84880-4679-4e7c-90d8-ea25cd312b42', 'image', 'https://picsum.photos/seed/douceurs-creoles-2/1200/800', 'https://picsum.photos/seed/douceurs-creoles-2/400/300', null, 1, now() - interval '33271200 seconds', now() - interval '33271200 seconds'),
  ('ae5b0f74-083c-4f5c-a49f-36510d567b16', '38e84880-4679-4e7c-90d8-ea25cd312b42', 'image', 'https://picsum.photos/seed/douceurs-creoles-3/1200/800', 'https://picsum.photos/seed/douceurs-creoles-3/400/300', null, 2, now() - interval '33271200 seconds', now() - interval '33271200 seconds'),
  ('75859c6f-eb98-4187-8eb5-5c7215a86369', '38e84880-4679-4e7c-90d8-ea25cd312b42', 'image', 'https://picsum.photos/seed/douceurs-creoles-4/1200/800', 'https://picsum.photos/seed/douceurs-creoles-4/400/300', null, 3, now() - interval '33271200 seconds', now() - interval '33271200 seconds'),
  ('3cbece0e-b570-482a-af00-d2aba0143ccc', '38e84880-4679-4e7c-90d8-ea25cd312b42', 'image', 'https://picsum.photos/seed/douceurs-creoles-5/1200/800', 'https://picsum.photos/seed/douceurs-creoles-5/400/300', null, 4, now() - interval '33271200 seconds', now() - interval '33271200 seconds'),
  ('a8bd8ba1-0de7-4335-a4b2-9b14d6ed4ff7', '38e84880-4679-4e7c-90d8-ea25cd312b42', 'image', 'https://picsum.photos/seed/douceurs-creoles-6/1200/800', 'https://picsum.photos/seed/douceurs-creoles-6/400/300', null, 5, now() - interval '33271200 seconds', now() - interval '33271200 seconds'),
  ('f3df77a8-42ac-4ef0-9993-f6259fdee3ea', '860b3a92-6ad5-441e-82f4-418f972f7fc0', 'image', 'https://picsum.photos/seed/awa-diallo-conferenciere-1/1200/800', 'https://picsum.photos/seed/awa-diallo-conferenciere-1/400/300', null, 0, now() - interval '32839200 seconds', now() - interval '32839200 seconds'),
  ('f228d313-96ef-46bb-974f-5956ef5d1eed', '860b3a92-6ad5-441e-82f4-418f972f7fc0', 'image', 'https://picsum.photos/seed/awa-diallo-conferenciere-2/1200/800', 'https://picsum.photos/seed/awa-diallo-conferenciere-2/400/300', null, 1, now() - interval '32839200 seconds', now() - interval '32839200 seconds'),
  ('8bd80762-9fbc-46ce-8216-3b9fe4f39570', '860b3a92-6ad5-441e-82f4-418f972f7fc0', 'image', 'https://picsum.photos/seed/awa-diallo-conferenciere-3/1200/800', 'https://picsum.photos/seed/awa-diallo-conferenciere-3/400/300', null, 2, now() - interval '32839200 seconds', now() - interval '32839200 seconds'),
  ('df215505-1d4c-4319-945f-5cc8c1e478ab', '860b3a92-6ad5-441e-82f4-418f972f7fc0', 'image', 'https://picsum.photos/seed/awa-diallo-conferenciere-4/1200/800', 'https://picsum.photos/seed/awa-diallo-conferenciere-4/400/300', null, 3, now() - interval '32839200 seconds', now() - interval '32839200 seconds'),
  ('8ebf97ec-0105-44c4-8f73-67a93df934ae', '860b3a92-6ad5-441e-82f4-418f972f7fc0', 'image', 'https://picsum.photos/seed/awa-diallo-conferenciere-5/1200/800', 'https://picsum.photos/seed/awa-diallo-conferenciere-5/400/300', null, 4, now() - interval '32839200 seconds', now() - interval '32839200 seconds'),
  ('47389efe-d0dd-4d76-9357-671bb7157dfc', '860b3a92-6ad5-441e-82f4-418f972f7fc0', 'image', 'https://picsum.photos/seed/awa-diallo-conferenciere-6/1200/800', 'https://picsum.photos/seed/awa-diallo-conferenciere-6/400/300', null, 5, now() - interval '32839200 seconds', now() - interval '32839200 seconds'),
  ('af9a18df-f4cb-4ac3-ab4b-a2a203ab3019', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', 'image', 'https://picsum.photos/seed/kinshasa-groove-1/1200/800', 'https://picsum.photos/seed/kinshasa-groove-1/400/300', null, 0, now() - interval '32407200 seconds', now() - interval '32407200 seconds'),
  ('8fa768a4-2e7d-4618-9865-ee014be22086', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', 'image', 'https://picsum.photos/seed/kinshasa-groove-2/1200/800', 'https://picsum.photos/seed/kinshasa-groove-2/400/300', null, 1, now() - interval '32407200 seconds', now() - interval '32407200 seconds'),
  ('da33bfdd-aec3-403d-a3a7-3a8007bda3a3', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', 'image', 'https://picsum.photos/seed/kinshasa-groove-3/1200/800', 'https://picsum.photos/seed/kinshasa-groove-3/400/300', null, 2, now() - interval '32407200 seconds', now() - interval '32407200 seconds'),
  ('0ff7b652-0c04-4372-a28b-c64fbd61b720', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', 'image', 'https://picsum.photos/seed/kinshasa-groove-4/1200/800', 'https://picsum.photos/seed/kinshasa-groove-4/400/300', null, 3, now() - interval '32407200 seconds', now() - interval '32407200 seconds'),
  ('f95c66c3-ef03-430f-bba5-edc6cd9dbedd', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', 'image', 'https://picsum.photos/seed/kinshasa-groove-5/1200/800', 'https://picsum.photos/seed/kinshasa-groove-5/400/300', null, 4, now() - interval '32407200 seconds', now() - interval '32407200 seconds'),
  ('fd1c1418-18bf-4364-b9f4-00d52111649a', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', 'image', 'https://picsum.photos/seed/kinshasa-groove-6/1200/800', 'https://picsum.photos/seed/kinshasa-groove-6/400/300', null, 5, now() - interval '32407200 seconds', now() - interval '32407200 seconds'),
  ('f897a6d1-e2af-47b9-84b5-bd8485bc5d67', 'f25027cf-3664-45c3-b0ce-46a2c2853149', 'image', 'https://picsum.photos/seed/chez-tantie-adjoua-1/1200/800', 'https://picsum.photos/seed/chez-tantie-adjoua-1/400/300', null, 0, now() - interval '31975200 seconds', now() - interval '31975200 seconds'),
  ('59030b96-de74-456e-9997-97d3dbbb0dd4', 'f25027cf-3664-45c3-b0ce-46a2c2853149', 'image', 'https://picsum.photos/seed/chez-tantie-adjoua-2/1200/800', 'https://picsum.photos/seed/chez-tantie-adjoua-2/400/300', null, 1, now() - interval '31975200 seconds', now() - interval '31975200 seconds'),
  ('adfd3077-37a0-465b-b83d-d19a2bae7eb1', 'f25027cf-3664-45c3-b0ce-46a2c2853149', 'image', 'https://picsum.photos/seed/chez-tantie-adjoua-3/1200/800', 'https://picsum.photos/seed/chez-tantie-adjoua-3/400/300', null, 2, now() - interval '31975200 seconds', now() - interval '31975200 seconds'),
  ('bd97193f-764a-4aff-8a28-e8da892717f9', 'f25027cf-3664-45c3-b0ce-46a2c2853149', 'image', 'https://picsum.photos/seed/chez-tantie-adjoua-4/1200/800', 'https://picsum.photos/seed/chez-tantie-adjoua-4/400/300', null, 3, now() - interval '31975200 seconds', now() - interval '31975200 seconds'),
  ('adfbf3de-8383-4b22-ab82-af13201b045c', 'f25027cf-3664-45c3-b0ce-46a2c2853149', 'image', 'https://picsum.photos/seed/chez-tantie-adjoua-5/1200/800', 'https://picsum.photos/seed/chez-tantie-adjoua-5/400/300', null, 4, now() - interval '31975200 seconds', now() - interval '31975200 seconds'),
  ('74de6bbd-4274-4069-84b6-89787d053603', 'f25027cf-3664-45c3-b0ce-46a2c2853149', 'image', 'https://picsum.photos/seed/chez-tantie-adjoua-6/1200/800', 'https://picsum.photos/seed/chez-tantie-adjoua-6/400/300', null, 5, now() - interval '31975200 seconds', now() - interval '31975200 seconds'),
  ('69d69604-27ef-45d4-b9ed-2319e12cf5e6', '7a4a6cd9-878d-4bad-8668-a814eace9daf', 'image', 'https://picsum.photos/seed/le-mafe-truck-1/1200/800', 'https://picsum.photos/seed/le-mafe-truck-1/400/300', null, 0, now() - interval '31543200 seconds', now() - interval '31543200 seconds'),
  ('3881eea3-a583-4bb3-9d24-b47e90a6ce3d', '7a4a6cd9-878d-4bad-8668-a814eace9daf', 'image', 'https://picsum.photos/seed/le-mafe-truck-2/1200/800', 'https://picsum.photos/seed/le-mafe-truck-2/400/300', null, 1, now() - interval '31543200 seconds', now() - interval '31543200 seconds'),
  ('91e59ab2-c85c-4ba6-94f5-8547aa867900', '7a4a6cd9-878d-4bad-8668-a814eace9daf', 'image', 'https://picsum.photos/seed/le-mafe-truck-3/1200/800', 'https://picsum.photos/seed/le-mafe-truck-3/400/300', null, 2, now() - interval '31543200 seconds', now() - interval '31543200 seconds'),
  ('d45187b1-1fea-4fad-927a-107cd0c5c747', '7a4a6cd9-878d-4bad-8668-a814eace9daf', 'image', 'https://picsum.photos/seed/le-mafe-truck-4/1200/800', 'https://picsum.photos/seed/le-mafe-truck-4/400/300', null, 3, now() - interval '31543200 seconds', now() - interval '31543200 seconds'),
  ('1ad8b278-5ef3-4048-972c-9f6d787a317a', '7a4a6cd9-878d-4bad-8668-a814eace9daf', 'image', 'https://picsum.photos/seed/le-mafe-truck-5/1200/800', 'https://picsum.photos/seed/le-mafe-truck-5/400/300', null, 4, now() - interval '31543200 seconds', now() - interval '31543200 seconds'),
  ('d6682c57-c1bc-4c17-bd36-b9e22f502b11', '7a4a6cd9-878d-4bad-8668-a814eace9daf', 'image', 'https://picsum.photos/seed/le-mafe-truck-6/1200/800', 'https://picsum.photos/seed/le-mafe-truck-6/400/300', null, 5, now() - interval '31543200 seconds', now() - interval '31543200 seconds'),
  ('c4a476f6-8b48-45fa-a542-7e5bbe7ba0b4', '76484c88-19c6-41b4-a64d-ad6508ce674a', 'image', 'https://picsum.photos/seed/naija-kitchen-events-1/1200/800', 'https://picsum.photos/seed/naija-kitchen-events-1/400/300', null, 0, now() - interval '31111200 seconds', now() - interval '31111200 seconds'),
  ('53b192a8-20ce-4f84-b9c7-d935ffb0feea', '76484c88-19c6-41b4-a64d-ad6508ce674a', 'image', 'https://picsum.photos/seed/naija-kitchen-events-2/1200/800', 'https://picsum.photos/seed/naija-kitchen-events-2/400/300', null, 1, now() - interval '31111200 seconds', now() - interval '31111200 seconds'),
  ('088fa6a1-3d15-4dd9-b211-d36436bf6af7', '76484c88-19c6-41b4-a64d-ad6508ce674a', 'image', 'https://picsum.photos/seed/naija-kitchen-events-3/1200/800', 'https://picsum.photos/seed/naija-kitchen-events-3/400/300', null, 2, now() - interval '31111200 seconds', now() - interval '31111200 seconds'),
  ('ebaa2262-8d22-4712-a3f8-892f44c5b070', '76484c88-19c6-41b4-a64d-ad6508ce674a', 'image', 'https://picsum.photos/seed/naija-kitchen-events-4/1200/800', 'https://picsum.photos/seed/naija-kitchen-events-4/400/300', null, 3, now() - interval '31111200 seconds', now() - interval '31111200 seconds'),
  ('51faee13-e839-4c2f-80a8-68a64f2f39ed', '76484c88-19c6-41b4-a64d-ad6508ce674a', 'image', 'https://picsum.photos/seed/naija-kitchen-events-5/1200/800', 'https://picsum.photos/seed/naija-kitchen-events-5/400/300', null, 4, now() - interval '31111200 seconds', now() - interval '31111200 seconds'),
  ('0e2d2a74-8305-46b8-9aac-f3e16d289616', '76484c88-19c6-41b4-a64d-ad6508ce674a', 'image', 'https://picsum.photos/seed/naija-kitchen-events-6/1200/800', 'https://picsum.photos/seed/naija-kitchen-events-6/400/300', null, 5, now() - interval '31111200 seconds', now() - interval '31111200 seconds'),
  ('1df362ed-7309-445d-88ca-b5605b23b1f3', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', 'image', 'https://picsum.photos/seed/fatou-gateaux-1/1200/800', 'https://picsum.photos/seed/fatou-gateaux-1/400/300', null, 0, now() - interval '30679200 seconds', now() - interval '30679200 seconds'),
  ('9c90e90e-6e1b-4316-82ae-d87bffe657cc', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', 'image', 'https://picsum.photos/seed/fatou-gateaux-2/1200/800', 'https://picsum.photos/seed/fatou-gateaux-2/400/300', null, 1, now() - interval '30679200 seconds', now() - interval '30679200 seconds'),
  ('d557b76f-f254-45e3-a3f1-4f82757a7e69', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', 'image', 'https://picsum.photos/seed/fatou-gateaux-3/1200/800', 'https://picsum.photos/seed/fatou-gateaux-3/400/300', null, 2, now() - interval '30679200 seconds', now() - interval '30679200 seconds'),
  ('71d10d20-2805-4a1c-927f-fc8d5dbf7ce2', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', 'image', 'https://picsum.photos/seed/fatou-gateaux-4/1200/800', 'https://picsum.photos/seed/fatou-gateaux-4/400/300', null, 3, now() - interval '30679200 seconds', now() - interval '30679200 seconds'),
  ('d35f2cf9-652d-4ad1-9b06-ad9c5061b30f', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', 'image', 'https://picsum.photos/seed/fatou-gateaux-5/1200/800', 'https://picsum.photos/seed/fatou-gateaux-5/400/300', null, 4, now() - interval '30679200 seconds', now() - interval '30679200 seconds'),
  ('6f239269-e90e-4a25-acf1-c4dc11c7003f', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', 'image', 'https://picsum.photos/seed/fatou-gateaux-6/1200/800', 'https://picsum.photos/seed/fatou-gateaux-6/400/300', null, 5, now() - interval '30679200 seconds', now() - interval '30679200 seconds'),
  ('3383d950-23c9-4260-a46b-13cda2b94fd2', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', 'image', 'https://picsum.photos/seed/ballet-djoliba-1/1200/800', 'https://picsum.photos/seed/ballet-djoliba-1/400/300', null, 0, now() - interval '30247200 seconds', now() - interval '30247200 seconds'),
  ('1718577b-4db5-4aab-ae32-8a5e7361ae75', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', 'image', 'https://picsum.photos/seed/ballet-djoliba-2/1200/800', 'https://picsum.photos/seed/ballet-djoliba-2/400/300', null, 1, now() - interval '30247200 seconds', now() - interval '30247200 seconds'),
  ('da1052ea-5308-4d7e-82a8-2aa74fcae398', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', 'image', 'https://picsum.photos/seed/ballet-djoliba-3/1200/800', 'https://picsum.photos/seed/ballet-djoliba-3/400/300', null, 2, now() - interval '30247200 seconds', now() - interval '30247200 seconds'),
  ('bb5bf7f5-893a-4241-b468-62d80e17dd5b', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', 'image', 'https://picsum.photos/seed/ballet-djoliba-4/1200/800', 'https://picsum.photos/seed/ballet-djoliba-4/400/300', null, 3, now() - interval '30247200 seconds', now() - interval '30247200 seconds'),
  ('ba78759c-9406-46cc-ab28-7d790b6d079e', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', 'image', 'https://picsum.photos/seed/ballet-djoliba-5/1200/800', 'https://picsum.photos/seed/ballet-djoliba-5/400/300', null, 4, now() - interval '30247200 seconds', now() - interval '30247200 seconds'),
  ('1c121937-f03c-4037-880a-9dba99c36771', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', 'image', 'https://picsum.photos/seed/ballet-djoliba-6/1200/800', 'https://picsum.photos/seed/ballet-djoliba-6/400/300', null, 5, now() - interval '30247200 seconds', now() - interval '30247200 seconds'),
  ('c717f456-071e-411a-941e-46f349cff694', 'ab015584-2535-4d9c-93b1-d5890957ab26', 'image', 'https://picsum.photos/seed/afro-beats-by-kofi-1/1200/800', 'https://picsum.photos/seed/afro-beats-by-kofi-1/400/300', null, 0, now() - interval '29815200 seconds', now() - interval '29815200 seconds'),
  ('66ac8f91-dafa-4f4d-83fc-eaa4f3d14627', 'ab015584-2535-4d9c-93b1-d5890957ab26', 'image', 'https://picsum.photos/seed/afro-beats-by-kofi-2/1200/800', 'https://picsum.photos/seed/afro-beats-by-kofi-2/400/300', null, 1, now() - interval '29815200 seconds', now() - interval '29815200 seconds'),
  ('6b30fcd8-fd96-4ce8-8bb2-f0758f264d5a', 'ab015584-2535-4d9c-93b1-d5890957ab26', 'image', 'https://picsum.photos/seed/afro-beats-by-kofi-3/1200/800', 'https://picsum.photos/seed/afro-beats-by-kofi-3/400/300', null, 2, now() - interval '29815200 seconds', now() - interval '29815200 seconds'),
  ('e91fd7da-8033-418a-9ce7-6217456663c8', 'ab015584-2535-4d9c-93b1-d5890957ab26', 'image', 'https://picsum.photos/seed/afro-beats-by-kofi-4/1200/800', 'https://picsum.photos/seed/afro-beats-by-kofi-4/400/300', null, 3, now() - interval '29815200 seconds', now() - interval '29815200 seconds'),
  ('652b41ab-10d3-4967-9ba1-75ce887c0ae5', 'ab015584-2535-4d9c-93b1-d5890957ab26', 'image', 'https://picsum.photos/seed/afro-beats-by-kofi-5/1200/800', 'https://picsum.photos/seed/afro-beats-by-kofi-5/400/300', null, 4, now() - interval '29815200 seconds', now() - interval '29815200 seconds'),
  ('ca845100-f286-48bc-88f5-937da71a7742', 'ab015584-2535-4d9c-93b1-d5890957ab26', 'image', 'https://picsum.photos/seed/afro-beats-by-kofi-6/1200/800', 'https://picsum.photos/seed/afro-beats-by-kofi-6/400/300', null, 5, now() - interval '29815200 seconds', now() - interval '29815200 seconds'),
  ('f99e2cd9-5c58-4071-8b0f-774c5842a26f', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', 'image', 'https://picsum.photos/seed/zouk-love-band-1/1200/800', 'https://picsum.photos/seed/zouk-love-band-1/400/300', null, 0, now() - interval '29383200 seconds', now() - interval '29383200 seconds'),
  ('97358b86-52da-4dae-ba38-67e302a80804', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', 'image', 'https://picsum.photos/seed/zouk-love-band-2/1200/800', 'https://picsum.photos/seed/zouk-love-band-2/400/300', null, 1, now() - interval '29383200 seconds', now() - interval '29383200 seconds'),
  ('a4861b27-ac07-4e9b-bd55-7a6a74bdca21', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', 'image', 'https://picsum.photos/seed/zouk-love-band-3/1200/800', 'https://picsum.photos/seed/zouk-love-band-3/400/300', null, 2, now() - interval '29383200 seconds', now() - interval '29383200 seconds'),
  ('712eb14c-df55-4350-a15e-7ee9228dfc8e', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', 'image', 'https://picsum.photos/seed/zouk-love-band-4/1200/800', 'https://picsum.photos/seed/zouk-love-band-4/400/300', null, 3, now() - interval '29383200 seconds', now() - interval '29383200 seconds'),
  ('100145e5-a49a-4b15-a64a-74083e5feb8b', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', 'image', 'https://picsum.photos/seed/zouk-love-band-5/1200/800', 'https://picsum.photos/seed/zouk-love-band-5/400/300', null, 4, now() - interval '29383200 seconds', now() - interval '29383200 seconds'),
  ('2d0977c2-806a-4bb2-9401-52df1190c0d0', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', 'image', 'https://picsum.photos/seed/zouk-love-band-6/1200/800', 'https://picsum.photos/seed/zouk-love-band-6/400/300', null, 5, now() - interval '29383200 seconds', now() - interval '29383200 seconds'),
  ('1a93cef3-636a-4b4f-a93a-7096464f06cd', '410605ff-5a43-4c0b-b47b-0c72d46ae439', 'image', 'https://picsum.photos/seed/rire-au-pays-1/1200/800', 'https://picsum.photos/seed/rire-au-pays-1/400/300', null, 0, now() - interval '28951200 seconds', now() - interval '28951200 seconds'),
  ('493153bb-3482-47d3-9bd3-d2c6a57aaab5', '410605ff-5a43-4c0b-b47b-0c72d46ae439', 'image', 'https://picsum.photos/seed/rire-au-pays-2/1200/800', 'https://picsum.photos/seed/rire-au-pays-2/400/300', null, 1, now() - interval '28951200 seconds', now() - interval '28951200 seconds'),
  ('0c294f2a-5cba-4fc6-82b9-ab4f81e3dfd8', '410605ff-5a43-4c0b-b47b-0c72d46ae439', 'image', 'https://picsum.photos/seed/rire-au-pays-3/1200/800', 'https://picsum.photos/seed/rire-au-pays-3/400/300', null, 2, now() - interval '28951200 seconds', now() - interval '28951200 seconds'),
  ('a13c8ea9-b29a-494d-a4e3-a28443dffc7f', '410605ff-5a43-4c0b-b47b-0c72d46ae439', 'image', 'https://picsum.photos/seed/rire-au-pays-4/1200/800', 'https://picsum.photos/seed/rire-au-pays-4/400/300', null, 3, now() - interval '28951200 seconds', now() - interval '28951200 seconds'),
  ('659cd590-d536-46e8-9a21-e5d5d4d24c12', '410605ff-5a43-4c0b-b47b-0c72d46ae439', 'image', 'https://picsum.photos/seed/rire-au-pays-5/1200/800', 'https://picsum.photos/seed/rire-au-pays-5/400/300', null, 4, now() - interval '28951200 seconds', now() - interval '28951200 seconds'),
  ('4e2b1577-92e7-439f-8b79-87a2cbdc63b1', '410605ff-5a43-4c0b-b47b-0c72d46ae439', 'image', 'https://picsum.photos/seed/rire-au-pays-6/1200/800', 'https://picsum.photos/seed/rire-au-pays-6/400/300', null, 5, now() - interval '28951200 seconds', now() - interval '28951200 seconds'),
  ('f930f096-dd6b-41c2-b385-4c1b7be8f2d4', '2246b6df-2d9b-4fe3-81ae-6d0a68fca219', 'image', 'https://picsum.photos/seed/ngozi-speaks-1/1200/800', 'https://picsum.photos/seed/ngozi-speaks-1/400/300', null, 0, now() - interval '28519200 seconds', now() - interval '28519200 seconds'),
  ('ed74f435-dd0c-4a09-83d5-1f804030d99b', '2246b6df-2d9b-4fe3-81ae-6d0a68fca219', 'image', 'https://picsum.photos/seed/ngozi-speaks-2/1200/800', 'https://picsum.photos/seed/ngozi-speaks-2/400/300', null, 1, now() - interval '28519200 seconds', now() - interval '28519200 seconds'),
  ('ec9171dc-6060-4474-b893-d3013d8603de', '2246b6df-2d9b-4fe3-81ae-6d0a68fca219', 'image', 'https://picsum.photos/seed/ngozi-speaks-3/1200/800', 'https://picsum.photos/seed/ngozi-speaks-3/400/300', null, 2, now() - interval '28519200 seconds', now() - interval '28519200 seconds'),
  ('998a4bc3-2555-44ab-ab67-823e6dcba3dd', '2246b6df-2d9b-4fe3-81ae-6d0a68fca219', 'image', 'https://picsum.photos/seed/ngozi-speaks-4/1200/800', 'https://picsum.photos/seed/ngozi-speaks-4/400/300', null, 3, now() - interval '28519200 seconds', now() - interval '28519200 seconds'),
  ('b0259b52-2aa8-477e-a338-53075d8f9c20', '2246b6df-2d9b-4fe3-81ae-6d0a68fca219', 'image', 'https://picsum.photos/seed/ngozi-speaks-5/1200/800', 'https://picsum.photos/seed/ngozi-speaks-5/400/300', null, 4, now() - interval '28519200 seconds', now() - interval '28519200 seconds'),
  ('e2f7cd14-7a84-4858-abb6-52716d428636', '2246b6df-2d9b-4fe3-81ae-6d0a68fca219', 'image', 'https://picsum.photos/seed/ngozi-speaks-6/1200/800', 'https://picsum.photos/seed/ngozi-speaks-6/400/300', null, 5, now() - interval '28519200 seconds', now() - interval '28519200 seconds'),
  ('c8d8ec0d-faca-427d-bdb2-d5b067b39913', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', 'image', 'https://picsum.photos/seed/tresses-et-couronnes-1/1200/800', 'https://picsum.photos/seed/tresses-et-couronnes-1/400/300', null, 0, now() - interval '28087200 seconds', now() - interval '28087200 seconds'),
  ('45d5b8ae-1ce4-4fb6-b68c-1c4bf1829a6c', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', 'image', 'https://picsum.photos/seed/tresses-et-couronnes-2/1200/800', 'https://picsum.photos/seed/tresses-et-couronnes-2/400/300', null, 1, now() - interval '28087200 seconds', now() - interval '28087200 seconds'),
  ('3c8d960f-40d2-4d03-a85a-cf12bafa0a09', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', 'image', 'https://picsum.photos/seed/tresses-et-couronnes-3/1200/800', 'https://picsum.photos/seed/tresses-et-couronnes-3/400/300', null, 2, now() - interval '28087200 seconds', now() - interval '28087200 seconds'),
  ('1e7c79c8-64c6-45a4-9777-92455204898a', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', 'image', 'https://picsum.photos/seed/tresses-et-couronnes-4/1200/800', 'https://picsum.photos/seed/tresses-et-couronnes-4/400/300', null, 3, now() - interval '28087200 seconds', now() - interval '28087200 seconds'),
  ('282c5441-2eb6-49f9-a6fa-bd3457cc5397', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', 'image', 'https://picsum.photos/seed/tresses-et-couronnes-5/1200/800', 'https://picsum.photos/seed/tresses-et-couronnes-5/400/300', null, 4, now() - interval '28087200 seconds', now() - interval '28087200 seconds'),
  ('5f227402-580b-45b2-bc77-adbf43a9bd10', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', 'image', 'https://picsum.photos/seed/tresses-et-couronnes-6/1200/800', 'https://picsum.photos/seed/tresses-et-couronnes-6/400/300', null, 5, now() - interval '28087200 seconds', now() - interval '28087200 seconds'),
  ('4caccb33-3b0a-454f-b475-cd767868030d', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', 'image', 'https://picsum.photos/seed/glow-by-aminata-1/1200/800', 'https://picsum.photos/seed/glow-by-aminata-1/400/300', null, 0, now() - interval '27655200 seconds', now() - interval '27655200 seconds'),
  ('a347ad8c-b6f5-4d50-a443-324954a6f8ce', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', 'image', 'https://picsum.photos/seed/glow-by-aminata-2/1200/800', 'https://picsum.photos/seed/glow-by-aminata-2/400/300', null, 1, now() - interval '27655200 seconds', now() - interval '27655200 seconds'),
  ('421a4225-7c3a-4515-9d48-37687078e7cb', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', 'image', 'https://picsum.photos/seed/glow-by-aminata-3/1200/800', 'https://picsum.photos/seed/glow-by-aminata-3/400/300', null, 2, now() - interval '27655200 seconds', now() - interval '27655200 seconds'),
  ('d0d9ce06-3757-4a46-8579-373bf2cb0244', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', 'image', 'https://picsum.photos/seed/glow-by-aminata-4/1200/800', 'https://picsum.photos/seed/glow-by-aminata-4/400/300', null, 3, now() - interval '27655200 seconds', now() - interval '27655200 seconds'),
  ('de2a5da7-0f20-4253-a6bb-ae4264e0c461', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', 'image', 'https://picsum.photos/seed/glow-by-aminata-5/1200/800', 'https://picsum.photos/seed/glow-by-aminata-5/400/300', null, 4, now() - interval '27655200 seconds', now() - interval '27655200 seconds'),
  ('aad2f3cc-afd3-4168-9d77-52a112b0f6ce', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', 'image', 'https://picsum.photos/seed/glow-by-aminata-6/1200/800', 'https://picsum.photos/seed/glow-by-aminata-6/400/300', null, 5, now() - interval '27655200 seconds', now() - interval '27655200 seconds'),
  ('49a58865-8d37-43cd-8b95-14202e82e5cb', '7758d9dd-389c-4239-8716-47d80affc103', 'image', 'https://picsum.photos/seed/wax-and-wedding-deco-1/1200/800', 'https://picsum.photos/seed/wax-and-wedding-deco-1/400/300', null, 0, now() - interval '27223200 seconds', now() - interval '27223200 seconds'),
  ('22c41a5a-b808-4c42-a6c2-e7ef35895e08', '7758d9dd-389c-4239-8716-47d80affc103', 'image', 'https://picsum.photos/seed/wax-and-wedding-deco-2/1200/800', 'https://picsum.photos/seed/wax-and-wedding-deco-2/400/300', null, 1, now() - interval '27223200 seconds', now() - interval '27223200 seconds'),
  ('9ecf842b-6d85-4e1f-8372-c766789f0525', '7758d9dd-389c-4239-8716-47d80affc103', 'image', 'https://picsum.photos/seed/wax-and-wedding-deco-3/1200/800', 'https://picsum.photos/seed/wax-and-wedding-deco-3/400/300', null, 2, now() - interval '27223200 seconds', now() - interval '27223200 seconds'),
  ('04289380-3afd-4ef4-bc92-37f5973d7182', '7758d9dd-389c-4239-8716-47d80affc103', 'image', 'https://picsum.photos/seed/wax-and-wedding-deco-4/1200/800', 'https://picsum.photos/seed/wax-and-wedding-deco-4/400/300', null, 3, now() - interval '27223200 seconds', now() - interval '27223200 seconds'),
  ('33426f59-b7a9-4489-b4dc-322448659caf', '7758d9dd-389c-4239-8716-47d80affc103', 'image', 'https://picsum.photos/seed/wax-and-wedding-deco-5/1200/800', 'https://picsum.photos/seed/wax-and-wedding-deco-5/400/300', null, 4, now() - interval '27223200 seconds', now() - interval '27223200 seconds'),
  ('4d60feee-0546-41fe-84fd-8e73af8c986c', '7758d9dd-389c-4239-8716-47d80affc103', 'image', 'https://picsum.photos/seed/wax-and-wedding-deco-6/1200/800', 'https://picsum.photos/seed/wax-and-wedding-deco-6/400/300', null, 5, now() - interval '27223200 seconds', now() - interval '27223200 seconds'),
  ('4418dc4f-fff3-4f2b-b8e9-e53a79040809', '7f021bfe-27a0-4742-863e-951b96d86b5c', 'image', 'https://picsum.photos/seed/boubou-prestige-1/1200/800', 'https://picsum.photos/seed/boubou-prestige-1/400/300', null, 0, now() - interval '26791200 seconds', now() - interval '26791200 seconds'),
  ('f5003a75-e920-48a1-ae92-1d30fe3ad79b', '7f021bfe-27a0-4742-863e-951b96d86b5c', 'image', 'https://picsum.photos/seed/boubou-prestige-2/1200/800', 'https://picsum.photos/seed/boubou-prestige-2/400/300', null, 1, now() - interval '26791200 seconds', now() - interval '26791200 seconds'),
  ('f41cb81c-87e4-402c-9c95-99f1fb9001de', '7f021bfe-27a0-4742-863e-951b96d86b5c', 'image', 'https://picsum.photos/seed/boubou-prestige-3/1200/800', 'https://picsum.photos/seed/boubou-prestige-3/400/300', null, 2, now() - interval '26791200 seconds', now() - interval '26791200 seconds'),
  ('55b65bb7-c897-4e17-993a-169289e661b1', '7f021bfe-27a0-4742-863e-951b96d86b5c', 'image', 'https://picsum.photos/seed/boubou-prestige-4/1200/800', 'https://picsum.photos/seed/boubou-prestige-4/400/300', null, 3, now() - interval '26791200 seconds', now() - interval '26791200 seconds'),
  ('00bc36d6-9223-47fa-a76b-63cb39f2f0d4', '7f021bfe-27a0-4742-863e-951b96d86b5c', 'image', 'https://picsum.photos/seed/boubou-prestige-5/1200/800', 'https://picsum.photos/seed/boubou-prestige-5/400/300', null, 4, now() - interval '26791200 seconds', now() - interval '26791200 seconds'),
  ('a8c7d4e9-ad91-4705-97da-04b401e9fa7f', '7f021bfe-27a0-4742-863e-951b96d86b5c', 'image', 'https://picsum.photos/seed/boubou-prestige-6/1200/800', 'https://picsum.photos/seed/boubou-prestige-6/400/300', null, 5, now() - interval '26791200 seconds', now() - interval '26791200 seconds'),
  ('6d281bd0-f4b1-4140-8856-d9c592dc4a12', '44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', 'image', 'https://picsum.photos/seed/comores-saveurs-1/1200/800', 'https://picsum.photos/seed/comores-saveurs-1/400/300', null, 0, now() - interval '26359200 seconds', now() - interval '26359200 seconds'),
  ('50bc99fb-054b-4f8b-a555-14f66384a8b5', '44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', 'image', 'https://picsum.photos/seed/comores-saveurs-2/1200/800', 'https://picsum.photos/seed/comores-saveurs-2/400/300', null, 1, now() - interval '26359200 seconds', now() - interval '26359200 seconds'),
  ('13b4956a-f341-455e-ad56-f53f3fedddd8', '44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', 'image', 'https://picsum.photos/seed/comores-saveurs-3/1200/800', 'https://picsum.photos/seed/comores-saveurs-3/400/300', null, 2, now() - interval '26359200 seconds', now() - interval '26359200 seconds'),
  ('81eceb1d-4950-4269-8e27-7ee865f586a3', '44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', 'image', 'https://picsum.photos/seed/comores-saveurs-4/1200/800', 'https://picsum.photos/seed/comores-saveurs-4/400/300', null, 3, now() - interval '26359200 seconds', now() - interval '26359200 seconds'),
  ('376093e4-2eca-47d4-9522-79c9aa1a0386', '44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', 'image', 'https://picsum.photos/seed/comores-saveurs-5/1200/800', 'https://picsum.photos/seed/comores-saveurs-5/400/300', null, 4, now() - interval '26359200 seconds', now() - interval '26359200 seconds'),
  ('47d16cf4-71c9-4d10-aacc-6a995d4b9056', '44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', 'image', 'https://picsum.photos/seed/comores-saveurs-6/1200/800', 'https://picsum.photos/seed/comores-saveurs-6/400/300', null, 5, now() - interval '26359200 seconds', now() - interval '26359200 seconds'),
  ('5797a56d-370f-44d5-b595-d0f84b46ac33', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', 'image', 'https://picsum.photos/seed/yaounde-grill-1/1200/800', 'https://picsum.photos/seed/yaounde-grill-1/400/300', null, 0, now() - interval '25927200 seconds', now() - interval '25927200 seconds'),
  ('d6352b8e-e54f-476e-9c61-f693f009520c', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', 'image', 'https://picsum.photos/seed/yaounde-grill-2/1200/800', 'https://picsum.photos/seed/yaounde-grill-2/400/300', null, 1, now() - interval '25927200 seconds', now() - interval '25927200 seconds'),
  ('0efbf9ef-3e7b-485b-bb08-305a659d78a9', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', 'image', 'https://picsum.photos/seed/yaounde-grill-3/1200/800', 'https://picsum.photos/seed/yaounde-grill-3/400/300', null, 2, now() - interval '25927200 seconds', now() - interval '25927200 seconds'),
  ('8d55d528-84fb-427c-880b-e6edefd3f92a', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', 'image', 'https://picsum.photos/seed/yaounde-grill-4/1200/800', 'https://picsum.photos/seed/yaounde-grill-4/400/300', null, 3, now() - interval '25927200 seconds', now() - interval '25927200 seconds'),
  ('4233e921-eecd-4a31-8359-57fc26e26537', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', 'image', 'https://picsum.photos/seed/yaounde-grill-5/1200/800', 'https://picsum.photos/seed/yaounde-grill-5/400/300', null, 4, now() - interval '25927200 seconds', now() - interval '25927200 seconds'),
  ('254e64e2-12a8-4b4a-85d4-ccc734e8aab0', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', 'image', 'https://picsum.photos/seed/yaounde-grill-6/1200/800', 'https://picsum.photos/seed/yaounde-grill-6/400/300', null, 5, now() - interval '25927200 seconds', now() - interval '25927200 seconds'),
  ('8b9f3093-a348-4327-8e03-fbfe3f52342d', '7dfb6037-37bf-4627-8b6a-c772738e32b1', 'image', 'https://picsum.photos/seed/mc-lionel-ambiance-1/1200/800', 'https://picsum.photos/seed/mc-lionel-ambiance-1/400/300', null, 0, now() - interval '25495200 seconds', now() - interval '25495200 seconds'),
  ('2835f56c-3558-4818-9b30-4cc18dee49ee', '7dfb6037-37bf-4627-8b6a-c772738e32b1', 'image', 'https://picsum.photos/seed/mc-lionel-ambiance-2/1200/800', 'https://picsum.photos/seed/mc-lionel-ambiance-2/400/300', null, 1, now() - interval '25495200 seconds', now() - interval '25495200 seconds'),
  ('7897b285-b59e-423d-a671-994011d98deb', '7dfb6037-37bf-4627-8b6a-c772738e32b1', 'image', 'https://picsum.photos/seed/mc-lionel-ambiance-3/1200/800', 'https://picsum.photos/seed/mc-lionel-ambiance-3/400/300', null, 2, now() - interval '25495200 seconds', now() - interval '25495200 seconds'),
  ('7cee001b-e02a-446b-8c80-bd4e6f333755', '7dfb6037-37bf-4627-8b6a-c772738e32b1', 'image', 'https://picsum.photos/seed/mc-lionel-ambiance-4/1200/800', 'https://picsum.photos/seed/mc-lionel-ambiance-4/400/300', null, 3, now() - interval '25495200 seconds', now() - interval '25495200 seconds'),
  ('b9c4920a-e57d-473e-8dc6-a997293061f8', '7dfb6037-37bf-4627-8b6a-c772738e32b1', 'image', 'https://picsum.photos/seed/mc-lionel-ambiance-5/1200/800', 'https://picsum.photos/seed/mc-lionel-ambiance-5/400/300', null, 4, now() - interval '25495200 seconds', now() - interval '25495200 seconds'),
  ('c5966609-7b83-43e5-bbee-beccf50e501f', '7dfb6037-37bf-4627-8b6a-c772738e32b1', 'image', 'https://picsum.photos/seed/mc-lionel-ambiance-6/1200/800', 'https://picsum.photos/seed/mc-lionel-ambiance-6/400/300', null, 5, now() - interval '25495200 seconds', now() - interval '25495200 seconds'),
  ('1e5bc470-b63e-4c20-b9d4-dafd0e199d32', '496974f6-bfbb-4666-8226-81b3c673ecd4', 'image', 'https://picsum.photos/seed/jour-j-by-mariama-1/1200/800', 'https://picsum.photos/seed/jour-j-by-mariama-1/400/300', null, 0, now() - interval '25063200 seconds', now() - interval '25063200 seconds'),
  ('100c6ed7-82b0-49f7-ae34-c1ea1f732551', '496974f6-bfbb-4666-8226-81b3c673ecd4', 'image', 'https://picsum.photos/seed/jour-j-by-mariama-2/1200/800', 'https://picsum.photos/seed/jour-j-by-mariama-2/400/300', null, 1, now() - interval '25063200 seconds', now() - interval '25063200 seconds'),
  ('fe48b976-9993-4ada-ab17-af63ae9e9af4', '496974f6-bfbb-4666-8226-81b3c673ecd4', 'image', 'https://picsum.photos/seed/jour-j-by-mariama-3/1200/800', 'https://picsum.photos/seed/jour-j-by-mariama-3/400/300', null, 2, now() - interval '25063200 seconds', now() - interval '25063200 seconds'),
  ('2f9ff595-1bae-4c01-9729-bb88f77b6c3b', '496974f6-bfbb-4666-8226-81b3c673ecd4', 'image', 'https://picsum.photos/seed/jour-j-by-mariama-4/1200/800', 'https://picsum.photos/seed/jour-j-by-mariama-4/400/300', null, 3, now() - interval '25063200 seconds', now() - interval '25063200 seconds'),
  ('d47c453c-267b-408c-923d-c669e669dd7e', '496974f6-bfbb-4666-8226-81b3c673ecd4', 'image', 'https://picsum.photos/seed/jour-j-by-mariama-5/1200/800', 'https://picsum.photos/seed/jour-j-by-mariama-5/400/300', null, 4, now() - interval '25063200 seconds', now() - interval '25063200 seconds'),
  ('72263123-ef57-4793-9a19-b81680c9c87d', '496974f6-bfbb-4666-8226-81b3c673ecd4', 'image', 'https://picsum.photos/seed/jour-j-by-mariama-6/1200/800', 'https://picsum.photos/seed/jour-j-by-mariama-6/400/300', null, 5, now() - interval '25063200 seconds', now() - interval '25063200 seconds'),
  ('cb89dd32-178e-4f86-84e0-9a5f9aa97340', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', 'image', 'https://picsum.photos/seed/salle-les-baobabs-1/1200/800', 'https://picsum.photos/seed/salle-les-baobabs-1/400/300', null, 0, now() - interval '24631200 seconds', now() - interval '24631200 seconds'),
  ('586aec82-2dc3-4dda-baa7-3637f370ed50', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', 'image', 'https://picsum.photos/seed/salle-les-baobabs-2/1200/800', 'https://picsum.photos/seed/salle-les-baobabs-2/400/300', null, 1, now() - interval '24631200 seconds', now() - interval '24631200 seconds'),
  ('45f543b3-16e0-4cf7-8b34-d7ee282f334d', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', 'image', 'https://picsum.photos/seed/salle-les-baobabs-3/1200/800', 'https://picsum.photos/seed/salle-les-baobabs-3/400/300', null, 2, now() - interval '24631200 seconds', now() - interval '24631200 seconds'),
  ('17c4f248-baab-438c-8a54-2b1d01cbb9ca', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', 'image', 'https://picsum.photos/seed/salle-les-baobabs-4/1200/800', 'https://picsum.photos/seed/salle-les-baobabs-4/400/300', null, 3, now() - interval '24631200 seconds', now() - interval '24631200 seconds'),
  ('2174ccc1-afde-4f01-a212-e26c079383d7', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', 'image', 'https://picsum.photos/seed/salle-les-baobabs-5/1200/800', 'https://picsum.photos/seed/salle-les-baobabs-5/400/300', null, 4, now() - interval '24631200 seconds', now() - interval '24631200 seconds'),
  ('3f1e312e-79ac-4a3e-abd3-1683a149caac', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', 'image', 'https://picsum.photos/seed/salle-les-baobabs-6/1200/800', 'https://picsum.photos/seed/salle-les-baobabs-6/400/300', null, 5, now() - interval '24631200 seconds', now() - interval '24631200 seconds'),
  ('35d60e8f-745a-476b-a0de-2c0a6ac13a49', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', 'image', 'https://picsum.photos/seed/bissap-bar-cocktails-1/1200/800', 'https://picsum.photos/seed/bissap-bar-cocktails-1/400/300', null, 0, now() - interval '24199200 seconds', now() - interval '24199200 seconds'),
  ('dc404594-4a6d-4f20-a70d-91091d09b676', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', 'image', 'https://picsum.photos/seed/bissap-bar-cocktails-2/1200/800', 'https://picsum.photos/seed/bissap-bar-cocktails-2/400/300', null, 1, now() - interval '24199200 seconds', now() - interval '24199200 seconds'),
  ('c221648d-0fb3-46e5-a012-9628177ac953', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', 'image', 'https://picsum.photos/seed/bissap-bar-cocktails-3/1200/800', 'https://picsum.photos/seed/bissap-bar-cocktails-3/400/300', null, 2, now() - interval '24199200 seconds', now() - interval '24199200 seconds'),
  ('14814c9a-2c6f-4482-bf42-0c7f27469048', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', 'image', 'https://picsum.photos/seed/bissap-bar-cocktails-4/1200/800', 'https://picsum.photos/seed/bissap-bar-cocktails-4/400/300', null, 3, now() - interval '24199200 seconds', now() - interval '24199200 seconds'),
  ('908cb66b-e1eb-465f-b740-2c366a5c3765', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', 'image', 'https://picsum.photos/seed/bissap-bar-cocktails-5/1200/800', 'https://picsum.photos/seed/bissap-bar-cocktails-5/400/300', null, 4, now() - interval '24199200 seconds', now() - interval '24199200 seconds'),
  ('920e0451-5454-4ab5-a387-3cfcd5b172a7', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', 'image', 'https://picsum.photos/seed/bissap-bar-cocktails-6/1200/800', 'https://picsum.photos/seed/bissap-bar-cocktails-6/400/300', null, 5, now() - interval '24199200 seconds', now() - interval '24199200 seconds'),
  ('96927198-891a-4670-a839-cbed710679da', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', 'image', 'https://picsum.photos/seed/couture-wax-kadiatou-1/1200/800', 'https://picsum.photos/seed/couture-wax-kadiatou-1/400/300', null, 0, now() - interval '23767200 seconds', now() - interval '23767200 seconds'),
  ('92d2c443-dd5c-4e3b-ae31-e0fe1d92d41d', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', 'image', 'https://picsum.photos/seed/couture-wax-kadiatou-2/1200/800', 'https://picsum.photos/seed/couture-wax-kadiatou-2/400/300', null, 1, now() - interval '23767200 seconds', now() - interval '23767200 seconds'),
  ('a96e13d2-e629-4e4e-a602-b1c70d56cc60', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', 'image', 'https://picsum.photos/seed/couture-wax-kadiatou-3/1200/800', 'https://picsum.photos/seed/couture-wax-kadiatou-3/400/300', null, 2, now() - interval '23767200 seconds', now() - interval '23767200 seconds'),
  ('73aa1d5d-8bd1-4791-95c3-b5f857b2b8e3', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', 'image', 'https://picsum.photos/seed/couture-wax-kadiatou-4/1200/800', 'https://picsum.photos/seed/couture-wax-kadiatou-4/400/300', null, 3, now() - interval '23767200 seconds', now() - interval '23767200 seconds'),
  ('291dc624-4ea9-46dc-8afa-4f999bd735c6', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', 'image', 'https://picsum.photos/seed/couture-wax-kadiatou-5/1200/800', 'https://picsum.photos/seed/couture-wax-kadiatou-5/400/300', null, 4, now() - interval '23767200 seconds', now() - interval '23767200 seconds'),
  ('4910765f-3206-4907-9b36-155a53a04559', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', 'image', 'https://picsum.photos/seed/couture-wax-kadiatou-6/1200/800', 'https://picsum.photos/seed/couture-wax-kadiatou-6/400/300', null, 5, now() - interval '23767200 seconds', now() - interval '23767200 seconds'),
  ('e0aefc7e-fbdd-4faa-bc8f-db93070a933c', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', 'image', 'https://picsum.photos/seed/perles-de-saba-1/1200/800', 'https://picsum.photos/seed/perles-de-saba-1/400/300', null, 0, now() - interval '23335200 seconds', now() - interval '23335200 seconds'),
  ('9a850729-99ad-411d-a7ae-0144f3a72cbf', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', 'image', 'https://picsum.photos/seed/perles-de-saba-2/1200/800', 'https://picsum.photos/seed/perles-de-saba-2/400/300', null, 1, now() - interval '23335200 seconds', now() - interval '23335200 seconds'),
  ('5ee54e10-a9a9-4378-9cec-449584997c52', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', 'image', 'https://picsum.photos/seed/perles-de-saba-3/1200/800', 'https://picsum.photos/seed/perles-de-saba-3/400/300', null, 2, now() - interval '23335200 seconds', now() - interval '23335200 seconds'),
  ('ccfa36d0-4e93-4294-8b01-2d55f2ae6512', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', 'image', 'https://picsum.photos/seed/perles-de-saba-4/1200/800', 'https://picsum.photos/seed/perles-de-saba-4/400/300', null, 3, now() - interval '23335200 seconds', now() - interval '23335200 seconds'),
  ('0899efe9-6919-4d29-95c2-ea0461bc157f', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', 'image', 'https://picsum.photos/seed/perles-de-saba-5/1200/800', 'https://picsum.photos/seed/perles-de-saba-5/400/300', null, 4, now() - interval '23335200 seconds', now() - interval '23335200 seconds'),
  ('7386b06a-aa27-47e2-b398-f2cf9fbff8d8', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', 'image', 'https://picsum.photos/seed/perles-de-saba-6/1200/800', 'https://picsum.photos/seed/perles-de-saba-6/400/300', null, 5, now() - interval '23335200 seconds', now() - interval '23335200 seconds'),
  ('b08eb4fb-9cef-47bf-8cb3-1a46c356c3b5', 'e58e232e-8a11-46da-a7a9-fb13007b798c', 'image', 'https://picsum.photos/seed/fleurs-d-abidjan-1/1200/800', 'https://picsum.photos/seed/fleurs-d-abidjan-1/400/300', null, 0, now() - interval '22903200 seconds', now() - interval '22903200 seconds'),
  ('53eed31c-8597-4d08-a973-1a815b621cde', 'e58e232e-8a11-46da-a7a9-fb13007b798c', 'image', 'https://picsum.photos/seed/fleurs-d-abidjan-2/1200/800', 'https://picsum.photos/seed/fleurs-d-abidjan-2/400/300', null, 1, now() - interval '22903200 seconds', now() - interval '22903200 seconds'),
  ('54d25575-468f-4c6d-b4b4-67005e0cf29b', 'e58e232e-8a11-46da-a7a9-fb13007b798c', 'image', 'https://picsum.photos/seed/fleurs-d-abidjan-3/1200/800', 'https://picsum.photos/seed/fleurs-d-abidjan-3/400/300', null, 2, now() - interval '22903200 seconds', now() - interval '22903200 seconds'),
  ('608e51d6-ef00-4866-a464-939b99c50bd4', 'e58e232e-8a11-46da-a7a9-fb13007b798c', 'image', 'https://picsum.photos/seed/fleurs-d-abidjan-4/1200/800', 'https://picsum.photos/seed/fleurs-d-abidjan-4/400/300', null, 3, now() - interval '22903200 seconds', now() - interval '22903200 seconds'),
  ('b58876b7-cc28-4873-bc58-cf22e9b87cb1', 'e58e232e-8a11-46da-a7a9-fb13007b798c', 'image', 'https://picsum.photos/seed/fleurs-d-abidjan-5/1200/800', 'https://picsum.photos/seed/fleurs-d-abidjan-5/400/300', null, 4, now() - interval '22903200 seconds', now() - interval '22903200 seconds'),
  ('04a75a58-a7ad-4aec-964e-b4addf1b629a', 'e58e232e-8a11-46da-a7a9-fb13007b798c', 'image', 'https://picsum.photos/seed/fleurs-d-abidjan-6/1200/800', 'https://picsum.photos/seed/fleurs-d-abidjan-6/400/300', null, 5, now() - interval '22903200 seconds', now() - interval '22903200 seconds'),
  ('0022ed11-08e9-4361-919c-25bc43c65b67', '5c8efc6d-f2fa-4695-84a0-af403b49d953', 'image', 'https://picsum.photos/seed/gele-and-glam-1/1200/800', 'https://picsum.photos/seed/gele-and-glam-1/400/300', null, 0, now() - interval '22471200 seconds', now() - interval '22471200 seconds'),
  ('5a3d3087-15a8-4fcf-8ad4-fc7a0b9a00c1', '5c8efc6d-f2fa-4695-84a0-af403b49d953', 'image', 'https://picsum.photos/seed/gele-and-glam-2/1200/800', 'https://picsum.photos/seed/gele-and-glam-2/400/300', null, 1, now() - interval '22471200 seconds', now() - interval '22471200 seconds'),
  ('26d04f66-32a8-4032-96e8-a5b3d670bca4', '5c8efc6d-f2fa-4695-84a0-af403b49d953', 'image', 'https://picsum.photos/seed/gele-and-glam-3/1200/800', 'https://picsum.photos/seed/gele-and-glam-3/400/300', null, 2, now() - interval '22471200 seconds', now() - interval '22471200 seconds'),
  ('e6ac9b45-0954-4479-b732-c1987fee76ab', '5c8efc6d-f2fa-4695-84a0-af403b49d953', 'image', 'https://picsum.photos/seed/gele-and-glam-4/1200/800', 'https://picsum.photos/seed/gele-and-glam-4/400/300', null, 3, now() - interval '22471200 seconds', now() - interval '22471200 seconds'),
  ('964ade2c-3f64-4024-adf2-dc39fc0332ae', '5c8efc6d-f2fa-4695-84a0-af403b49d953', 'image', 'https://picsum.photos/seed/gele-and-glam-5/1200/800', 'https://picsum.photos/seed/gele-and-glam-5/400/300', null, 4, now() - interval '22471200 seconds', now() - interval '22471200 seconds'),
  ('831fc98b-1b6f-4783-b0fc-e91e37126085', '5c8efc6d-f2fa-4695-84a0-af403b49d953', 'image', 'https://picsum.photos/seed/gele-and-glam-6/1200/800', 'https://picsum.photos/seed/gele-and-glam-6/400/300', null, 5, now() - interval '22471200 seconds', now() - interval '22471200 seconds'),
  ('1b807eba-f782-4a36-8572-8967e73ff468', 'cd487680-935b-4f20-b4eb-b2653c4ea602', 'image', 'https://picsum.photos/seed/studio-sankofa-1/1200/800', 'https://picsum.photos/seed/studio-sankofa-1/400/300', null, 0, now() - interval '22039200 seconds', now() - interval '22039200 seconds'),
  ('7b185839-d567-4cfd-afbc-239cae99960f', 'cd487680-935b-4f20-b4eb-b2653c4ea602', 'image', 'https://picsum.photos/seed/studio-sankofa-2/1200/800', 'https://picsum.photos/seed/studio-sankofa-2/400/300', null, 1, now() - interval '22039200 seconds', now() - interval '22039200 seconds'),
  ('198a3860-5522-42d8-a735-728dbbf75fe2', 'cd487680-935b-4f20-b4eb-b2653c4ea602', 'image', 'https://picsum.photos/seed/studio-sankofa-3/1200/800', 'https://picsum.photos/seed/studio-sankofa-3/400/300', null, 2, now() - interval '22039200 seconds', now() - interval '22039200 seconds'),
  ('7d10e2af-c311-4de7-b8a6-c582d3b26169', 'cd487680-935b-4f20-b4eb-b2653c4ea602', 'image', 'https://picsum.photos/seed/studio-sankofa-4/1200/800', 'https://picsum.photos/seed/studio-sankofa-4/400/300', null, 3, now() - interval '22039200 seconds', now() - interval '22039200 seconds'),
  ('444a144e-3271-460a-9764-4e7b5e1e3acc', 'cd487680-935b-4f20-b4eb-b2653c4ea602', 'image', 'https://picsum.photos/seed/studio-sankofa-5/1200/800', 'https://picsum.photos/seed/studio-sankofa-5/400/300', null, 4, now() - interval '22039200 seconds', now() - interval '22039200 seconds'),
  ('4772515e-5f11-425e-8e7a-f2d37010199c', 'cd487680-935b-4f20-b4eb-b2653c4ea602', 'image', 'https://picsum.photos/seed/studio-sankofa-6/1200/800', 'https://picsum.photos/seed/studio-sankofa-6/400/300', null, 5, now() - interval '22039200 seconds', now() - interval '22039200 seconds'),
  ('570d76bf-711b-4c8b-ad21-2c9ad91c2d39', '19686455-8019-486d-81cd-8e100bc42ddb', 'image', 'https://picsum.photos/seed/selfie-box-ambiance-1/1200/800', 'https://picsum.photos/seed/selfie-box-ambiance-1/400/300', null, 0, now() - interval '21607200 seconds', now() - interval '21607200 seconds'),
  ('034cf384-6081-4e40-9ce5-66d931220b26', '19686455-8019-486d-81cd-8e100bc42ddb', 'image', 'https://picsum.photos/seed/selfie-box-ambiance-2/1200/800', 'https://picsum.photos/seed/selfie-box-ambiance-2/400/300', null, 1, now() - interval '21607200 seconds', now() - interval '21607200 seconds'),
  ('0e54c93d-1962-4405-a7ae-cd38ccfa4b43', '19686455-8019-486d-81cd-8e100bc42ddb', 'image', 'https://picsum.photos/seed/selfie-box-ambiance-3/1200/800', 'https://picsum.photos/seed/selfie-box-ambiance-3/400/300', null, 2, now() - interval '21607200 seconds', now() - interval '21607200 seconds'),
  ('2b5bf832-fdf3-44fa-b7ed-c907fa7b8e40', '19686455-8019-486d-81cd-8e100bc42ddb', 'image', 'https://picsum.photos/seed/selfie-box-ambiance-4/1200/800', 'https://picsum.photos/seed/selfie-box-ambiance-4/400/300', null, 3, now() - interval '21607200 seconds', now() - interval '21607200 seconds'),
  ('d1f84c23-3467-4b17-801c-f83ee09be37d', '19686455-8019-486d-81cd-8e100bc42ddb', 'image', 'https://picsum.photos/seed/selfie-box-ambiance-5/1200/800', 'https://picsum.photos/seed/selfie-box-ambiance-5/400/300', null, 4, now() - interval '21607200 seconds', now() - interval '21607200 seconds'),
  ('b44f0ff8-f3b4-4d2c-ba24-e32dc86f46ba', '19686455-8019-486d-81cd-8e100bc42ddb', 'image', 'https://picsum.photos/seed/selfie-box-ambiance-6/1200/800', 'https://picsum.photos/seed/selfie-box-ambiance-6/400/300', null, 5, now() - interval '21607200 seconds', now() - interval '21607200 seconds'),
  ('6dc7e531-54f0-45a1-b572-543c20badc87', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', 'image', 'https://picsum.photos/seed/equipe-akwaaba-services-1/1200/800', 'https://picsum.photos/seed/equipe-akwaaba-services-1/400/300', null, 0, now() - interval '21175200 seconds', now() - interval '21175200 seconds'),
  ('5e1ad476-3b07-4aa6-883a-c21b0e70b5f4', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', 'image', 'https://picsum.photos/seed/equipe-akwaaba-services-2/1200/800', 'https://picsum.photos/seed/equipe-akwaaba-services-2/400/300', null, 1, now() - interval '21175200 seconds', now() - interval '21175200 seconds'),
  ('6fde89d7-182f-4ab3-a02e-fda27f454051', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', 'image', 'https://picsum.photos/seed/equipe-akwaaba-services-3/1200/800', 'https://picsum.photos/seed/equipe-akwaaba-services-3/400/300', null, 2, now() - interval '21175200 seconds', now() - interval '21175200 seconds'),
  ('30364d4d-555b-46b9-8942-b7c8858fb213', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', 'image', 'https://picsum.photos/seed/equipe-akwaaba-services-4/1200/800', 'https://picsum.photos/seed/equipe-akwaaba-services-4/400/300', null, 3, now() - interval '21175200 seconds', now() - interval '21175200 seconds'),
  ('4a552e54-8b6b-4264-8456-c2a98b1e9f36', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', 'image', 'https://picsum.photos/seed/equipe-akwaaba-services-5/1200/800', 'https://picsum.photos/seed/equipe-akwaaba-services-5/400/300', null, 4, now() - interval '21175200 seconds', now() - interval '21175200 seconds'),
  ('a3eaf74f-61af-420f-a04d-be2ad8d62309', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', 'image', 'https://picsum.photos/seed/equipe-akwaaba-services-6/1200/800', 'https://picsum.photos/seed/equipe-akwaaba-services-6/400/300', null, 5, now() - interval '21175200 seconds', now() - interval '21175200 seconds'),
  ('ad3319ee-7eaf-4272-9d30-aba30f5eb36c', '8750be94-5bf2-40f4-aa70-d3815e701036', 'image', 'https://picsum.photos/seed/prestige-cars-mariage-1/1200/800', 'https://picsum.photos/seed/prestige-cars-mariage-1/400/300', null, 0, now() - interval '20743200 seconds', now() - interval '20743200 seconds'),
  ('8f89b581-216e-4f3d-ae07-bb0c75a86c97', '8750be94-5bf2-40f4-aa70-d3815e701036', 'image', 'https://picsum.photos/seed/prestige-cars-mariage-2/1200/800', 'https://picsum.photos/seed/prestige-cars-mariage-2/400/300', null, 1, now() - interval '20743200 seconds', now() - interval '20743200 seconds'),
  ('85d9db08-a129-4518-abed-d73d6fe0a28a', '8750be94-5bf2-40f4-aa70-d3815e701036', 'image', 'https://picsum.photos/seed/prestige-cars-mariage-3/1200/800', 'https://picsum.photos/seed/prestige-cars-mariage-3/400/300', null, 2, now() - interval '20743200 seconds', now() - interval '20743200 seconds'),
  ('b40a2c73-6776-49c3-be99-b98e96441c0d', '8750be94-5bf2-40f4-aa70-d3815e701036', 'image', 'https://picsum.photos/seed/prestige-cars-mariage-4/1200/800', 'https://picsum.photos/seed/prestige-cars-mariage-4/400/300', null, 3, now() - interval '20743200 seconds', now() - interval '20743200 seconds'),
  ('c67fd542-4389-4c76-bfdf-a5d76185d610', '8750be94-5bf2-40f4-aa70-d3815e701036', 'image', 'https://picsum.photos/seed/prestige-cars-mariage-5/1200/800', 'https://picsum.photos/seed/prestige-cars-mariage-5/400/300', null, 4, now() - interval '20743200 seconds', now() - interval '20743200 seconds'),
  ('a977a365-5a9d-4731-a020-7c908e5500cb', '8750be94-5bf2-40f4-aa70-d3815e701036', 'image', 'https://picsum.photos/seed/prestige-cars-mariage-6/1200/800', 'https://picsum.photos/seed/prestige-cars-mariage-6/400/300', null, 5, now() - interval '20743200 seconds', now() - interval '20743200 seconds'),
  ('0aa50ecc-f0cb-4f7c-9982-9151728311ce', 'cca72e56-9626-43e2-b6d2-32c390185874', 'image', 'https://picsum.photos/seed/kompa-vibes-haiti-1/1200/800', 'https://picsum.photos/seed/kompa-vibes-haiti-1/400/300', null, 0, now() - interval '20311200 seconds', now() - interval '20311200 seconds'),
  ('254be70d-7bf4-46a5-af0b-48387aa54bd3', 'cca72e56-9626-43e2-b6d2-32c390185874', 'image', 'https://picsum.photos/seed/kompa-vibes-haiti-2/1200/800', 'https://picsum.photos/seed/kompa-vibes-haiti-2/400/300', null, 1, now() - interval '20311200 seconds', now() - interval '20311200 seconds'),
  ('3f6ac814-b6af-4ee0-a441-e1d9803438f6', 'cca72e56-9626-43e2-b6d2-32c390185874', 'image', 'https://picsum.photos/seed/kompa-vibes-haiti-3/1200/800', 'https://picsum.photos/seed/kompa-vibes-haiti-3/400/300', null, 2, now() - interval '20311200 seconds', now() - interval '20311200 seconds'),
  ('9900910f-e09b-472b-b47d-a79acdebbcc9', 'cca72e56-9626-43e2-b6d2-32c390185874', 'image', 'https://picsum.photos/seed/kompa-vibes-haiti-4/1200/800', 'https://picsum.photos/seed/kompa-vibes-haiti-4/400/300', null, 3, now() - interval '20311200 seconds', now() - interval '20311200 seconds'),
  ('a248b3ae-e5ee-49fe-95d7-6dd304744d2c', 'cca72e56-9626-43e2-b6d2-32c390185874', 'image', 'https://picsum.photos/seed/kompa-vibes-haiti-5/1200/800', 'https://picsum.photos/seed/kompa-vibes-haiti-5/400/300', null, 4, now() - interval '20311200 seconds', now() - interval '20311200 seconds'),
  ('849f4f41-1c20-4ec1-bcce-cf3c6abe0657', 'cca72e56-9626-43e2-b6d2-32c390185874', 'image', 'https://picsum.photos/seed/kompa-vibes-haiti-6/1200/800', 'https://picsum.photos/seed/kompa-vibes-haiti-6/400/300', null, 5, now() - interval '20311200 seconds', now() - interval '20311200 seconds'),
  ('7aef74c8-26ec-434c-8181-5e2d64f63c4a', '04cd0519-4090-49ed-add5-0d4c0f8fba2f', 'image', 'https://picsum.photos/seed/togo-traiteur-express-1/1200/800', 'https://picsum.photos/seed/togo-traiteur-express-1/400/300', null, 0, now() - interval '19879200 seconds', now() - interval '19879200 seconds'),
  ('a91fc633-8322-4cb7-8779-733e8b59b5cd', '04cd0519-4090-49ed-add5-0d4c0f8fba2f', 'image', 'https://picsum.photos/seed/togo-traiteur-express-2/1200/800', 'https://picsum.photos/seed/togo-traiteur-express-2/400/300', null, 1, now() - interval '19879200 seconds', now() - interval '19879200 seconds'),
  ('bb956f02-9a04-4d9a-bf4a-4407569b6fd0', '04cd0519-4090-49ed-add5-0d4c0f8fba2f', 'image', 'https://picsum.photos/seed/togo-traiteur-express-3/1200/800', 'https://picsum.photos/seed/togo-traiteur-express-3/400/300', null, 2, now() - interval '19879200 seconds', now() - interval '19879200 seconds'),
  ('9e8d3d25-6de0-4bcd-9fe7-1080836a9a8b', 'f5892eac-ff30-4ff8-93a7-99099dd457ae', 'image', 'https://picsum.photos/seed/atelier-kente-1/1200/800', 'https://picsum.photos/seed/atelier-kente-1/400/300', null, 0, now() - interval '19447200 seconds', now() - interval '19447200 seconds'),
  ('ffbaa88c-907c-4968-94a5-c4016798ab8e', 'f5892eac-ff30-4ff8-93a7-99099dd457ae', 'image', 'https://picsum.photos/seed/atelier-kente-2/1200/800', 'https://picsum.photos/seed/atelier-kente-2/400/300', null, 1, now() - interval '19447200 seconds', now() - interval '19447200 seconds'),
  ('3c87eb1e-1319-4e0a-851a-a8c36525b35c', 'f5892eac-ff30-4ff8-93a7-99099dd457ae', 'image', 'https://picsum.photos/seed/atelier-kente-3/1200/800', 'https://picsum.photos/seed/atelier-kente-3/400/300', null, 2, now() - interval '19447200 seconds', now() - interval '19447200 seconds'),
  ('4c23107f-a3ba-45e7-ba25-be4ace31c6f9', 'f5892eac-ff30-4ff8-93a7-99099dd457ae', 'image', 'https://picsum.photos/seed/atelier-kente-4/1200/800', 'https://picsum.photos/seed/atelier-kente-4/400/300', null, 3, now() - interval '19447200 seconds', now() - interval '19447200 seconds'),
  ('f8628d44-856d-453c-8055-23492637a4e6', 'f5892eac-ff30-4ff8-93a7-99099dd457ae', 'image', 'https://picsum.photos/seed/atelier-kente-5/1200/800', 'https://picsum.photos/seed/atelier-kente-5/400/300', null, 4, now() - interval '19447200 seconds', now() - interval '19447200 seconds'),
  ('036a62fd-ef3f-4cf1-b95a-2868c20fe503', 'f5892eac-ff30-4ff8-93a7-99099dd457ae', 'image', 'https://picsum.photos/seed/atelier-kente-6/1200/800', 'https://picsum.photos/seed/atelier-kente-6/400/300', null, 5, now() - interval '19447200 seconds', now() - interval '19447200 seconds');

insert into public.unavailabilities (id, provider_id, date, reason, booking_id, created_at, updated_at) values
  ('69f8ba34-6c72-4908-9873-40213b36d236', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date - 16, 'booking', '4aa9e093-f101-4b5b-abdc-aca689b029cd', now() - interval '4989600 seconds', now() - interval '4989600 seconds'),
  ('3123472f-b303-4473-a1b7-9bc288ee5609', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date - 48, 'booking', '4c608528-244f-4010-a4fc-1d35634cb04a', now() - interval '7754400 seconds', now() - interval '7754400 seconds'),
  ('f85c78ce-d5db-4466-8075-24bbbf76e66c', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date - 80, 'booking', '013e9921-e994-47d5-9d46-176469147a57', now() - interval '10519200 seconds', now() - interval '10519200 seconds'),
  ('645b3661-4ff4-4929-afd8-1fa425c09f97', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date - 112, 'booking', '953fdb8e-c52d-4e4a-ade3-1c7b02cac12c', now() - interval '13284000 seconds', now() - interval '13284000 seconds'),
  ('af7d2268-356e-4e94-b78e-25751ff8d58a', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date - 144, 'booking', 'ce06a9ef-55ce-4627-8f25-9382cc4230c9', now() - interval '16048800 seconds', now() - interval '16048800 seconds'),
  ('adc67dd3-83ca-43bf-be6e-b4e6465c4f0d', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date - 176, 'booking', '06dc1cf4-3781-457c-85e1-37e17e8aacf6', now() - interval '18813600 seconds', now() - interval '18813600 seconds'),
  ('4775b222-9102-43e2-a1be-d56f119e0910', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date - 201, 'booking', '16a2556d-a153-4d31-b3fe-f96078fbbfd3', now() - interval '20973600 seconds', now() - interval '20973600 seconds'),
  ('9abeffc5-b436-4dc5-a043-97d83e6d33cb', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date - 233, 'booking', '6c7645fa-8a3e-4276-9bf1-576788c786c8', now() - interval '23738400 seconds', now() - interval '23738400 seconds'),
  ('4a5d42ac-fb55-4800-9703-b279229b44ce', '2511a0e5-594f-40b9-84db-e7a071b3854b', current_date - 17, 'booking', 'd41590cb-ae2c-4fc3-877b-b71ecbdd2de5', now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('55bbb75e-2852-44de-80ce-e0d3e42a967c', '2511a0e5-594f-40b9-84db-e7a071b3854b', current_date - 49, 'booking', 'df35545f-7a08-46bb-81c4-0412733d8cb9', now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('6556dcbf-3a5b-4f0b-9f75-1a9a30c04899', '2511a0e5-594f-40b9-84db-e7a071b3854b', current_date - 81, 'booking', '76d3da7e-82d5-46ce-8ff5-514b0a31791c', now() - interval '10605600 seconds', now() - interval '10605600 seconds'),
  ('11965984-29c1-40c0-8f39-54d978f73906', '2511a0e5-594f-40b9-84db-e7a071b3854b', current_date - 113, 'booking', '09cefb5d-f100-4335-971c-0ab0671baac3', now() - interval '13370400 seconds', now() - interval '13370400 seconds'),
  ('1c9e2f3d-e2a2-4685-9a02-bb3834d2bc23', '2511a0e5-594f-40b9-84db-e7a071b3854b', current_date - 145, 'booking', 'bf42a424-25c6-4ef0-851f-8771cb436aa6', now() - interval '16135200 seconds', now() - interval '16135200 seconds'),
  ('39a55e32-c733-477a-aa41-b707ea76cfa0', '5e9871a4-357f-4a48-82d4-bf69ba832a06', current_date - 15, 'booking', '28f7a243-ceb2-4187-8ddf-02767abd42fd', now() - interval '4903200 seconds', now() - interval '4903200 seconds'),
  ('e041b223-fda7-4d97-b270-e63efab2d75d', '5e9871a4-357f-4a48-82d4-bf69ba832a06', current_date - 47, 'booking', '3f92f1d2-9889-482a-95e0-e2bf949cedc0', now() - interval '7668000 seconds', now() - interval '7668000 seconds'),
  ('c29875f8-bcf4-4fac-ac78-d12d4e267d1a', '5e9871a4-357f-4a48-82d4-bf69ba832a06', current_date - 79, 'booking', '2832e251-287d-4011-8063-f234badc3c07', now() - interval '10432800 seconds', now() - interval '10432800 seconds'),
  ('7c114b31-1e30-4821-a7c6-423cb2d175e7', '5e9871a4-357f-4a48-82d4-bf69ba832a06', current_date - 111, 'booking', '2cb74f98-eb55-4f5c-b0e0-c7456290a63a', now() - interval '13197600 seconds', now() - interval '13197600 seconds'),
  ('6c643a76-0448-4d26-ba8e-b01b08d02654', '5e9871a4-357f-4a48-82d4-bf69ba832a06', current_date - 143, 'booking', 'dd986bf7-b5a5-4b23-b77d-024a19669fd1', now() - interval '15962400 seconds', now() - interval '15962400 seconds'),
  ('7e27efd7-e16f-4d33-9282-eba258c39731', '5e9871a4-357f-4a48-82d4-bf69ba832a06', current_date - 175, 'booking', '889e4716-316c-4856-8271-ecc3a8921574', now() - interval '18727200 seconds', now() - interval '18727200 seconds'),
  ('f9bab193-b9d9-4f23-95f4-9a66054f368d', '38e84880-4679-4e7c-90d8-ea25cd312b42', current_date - 21, 'booking', '439073fa-5135-4316-9c22-e04f2f7cd888', now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('9369e5e2-35a0-4c56-b944-baefd090f090', '38e84880-4679-4e7c-90d8-ea25cd312b42', current_date - 46, 'booking', 'ab2fbecb-d56e-45e3-b53d-07c672927fa5', now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('b04f6a21-3a8d-4d9d-875e-0524e4b38717', '38e84880-4679-4e7c-90d8-ea25cd312b42', current_date - 78, 'booking', '419a2da0-661e-46b8-b38b-1ad59130ec02', now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('fb715628-4a8a-4ff8-8f14-0af5deebbd0a', '860b3a92-6ad5-441e-82f4-418f972f7fc0', current_date - 17, 'booking', 'a3284d79-5622-445d-be4c-d7844259172f', now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('7d177aef-afbe-456f-b93d-814247e13d89', '860b3a92-6ad5-441e-82f4-418f972f7fc0', current_date - 49, 'booking', '4ee044a6-703b-4712-8cee-811becbe7cc4', now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('4450ac8e-54a7-4052-97fb-0a3b7e69cdec', '860b3a92-6ad5-441e-82f4-418f972f7fc0', current_date - 81, 'booking', '824d25c7-cb52-4c2f-a4e2-bca25ed43ee1', now() - interval '10605600 seconds', now() - interval '10605600 seconds'),
  ('c5b3266d-049a-4719-9e16-e720f49acc93', '860b3a92-6ad5-441e-82f4-418f972f7fc0', current_date - 113, 'booking', 'be5ad36c-03e8-4f84-91fd-08010ca4714e', now() - interval '13370400 seconds', now() - interval '13370400 seconds'),
  ('b5ecedf4-e853-48c4-aff9-25a1fa29b9b6', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', current_date - 21, 'booking', '0ebc9085-202f-4dd9-9d3e-54802876604b', now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('832661cb-7e3d-4abb-b193-a4de477c3aa5', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', current_date - 46, 'booking', 'bb7342e2-a29e-418e-bca1-8807fba73590', now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('1b8716fa-870a-4ace-8609-452704669388', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', current_date - 78, 'booking', '21c40e93-99d1-417b-84d0-b73e30657b8d', now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('87035d8c-c51a-4628-b9eb-6811d92335ee', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', current_date - 110, 'booking', '5bbb4409-1fa9-45b1-9e49-b514fbdd74ff', now() - interval '13111200 seconds', now() - interval '13111200 seconds'),
  ('25d5f225-a27f-488d-8089-53505d0e79eb', 'f25027cf-3664-45c3-b0ce-46a2c2853149', current_date - 18, 'booking', 'b480a270-b5d7-4dfc-932b-10258ccfc492', now() - interval '5162400 seconds', now() - interval '5162400 seconds'),
  ('ad0a37c6-4c9e-4f06-844d-046bb390bfe4', 'f25027cf-3664-45c3-b0ce-46a2c2853149', current_date - 50, 'booking', '1312de1b-d424-4ea7-90e6-73565d782335', now() - interval '7927200 seconds', now() - interval '7927200 seconds'),
  ('ba5ac767-2467-4713-a401-8e32e8ba0401', 'f25027cf-3664-45c3-b0ce-46a2c2853149', current_date - 82, 'booking', '4fe9700a-4384-46ca-bbad-559f39e15858', now() - interval '10692000 seconds', now() - interval '10692000 seconds'),
  ('e058fd40-5044-43b4-aee0-27e599176322', 'f25027cf-3664-45c3-b0ce-46a2c2853149', current_date - 114, 'booking', 'c5c4d395-67eb-4055-a4d4-3b90f82e521b', now() - interval '13456800 seconds', now() - interval '13456800 seconds'),
  ('0f72d919-ccf0-4949-b9fe-ccd48bb9994f', 'f25027cf-3664-45c3-b0ce-46a2c2853149', current_date - 139, 'booking', '6aa1233c-a2a5-4890-9e36-5051f5837c5e', now() - interval '15616800 seconds', now() - interval '15616800 seconds'),
  ('fef4841a-cd4f-4102-9762-6d5fc45ff7a8', 'f25027cf-3664-45c3-b0ce-46a2c2853149', current_date - 171, 'booking', 'a6314cd7-6f57-43db-884c-767283d9dc31', now() - interval '18381600 seconds', now() - interval '18381600 seconds'),
  ('7affedeb-82cc-42df-ac9b-8b16143263c5', '7a4a6cd9-878d-4bad-8668-a814eace9daf', current_date - 17, 'booking', '946d9776-162b-42ee-a897-ecab33e66b54', now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('c6b37d14-eb4e-4ba0-a4bf-9969a8807c56', '7a4a6cd9-878d-4bad-8668-a814eace9daf', current_date - 49, 'booking', 'a41aa831-1a66-4539-b2bb-7a0cdde7bae7', now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('ac949c0d-b093-4365-a9ab-8e88967b9833', '7a4a6cd9-878d-4bad-8668-a814eace9daf', current_date - 81, 'booking', 'eaa1d2f8-5076-40e4-b0a1-963d793cc21a', now() - interval '10605600 seconds', now() - interval '10605600 seconds'),
  ('a1c6cfc9-7b9f-4bed-9a2c-b1d43edc18bf', '7a4a6cd9-878d-4bad-8668-a814eace9daf', current_date - 113, 'booking', '40f7d1cc-703f-4ba4-be08-6b519624922e', now() - interval '13370400 seconds', now() - interval '13370400 seconds'),
  ('fa8c2e30-baa8-4c88-8f0e-0ce5cfce6852', '76484c88-19c6-41b4-a64d-ad6508ce674a', current_date - 21, 'booking', 'dfca6665-3a2f-4ff9-84a6-56901a0fd62b', now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('591e69db-0138-47f3-8cc9-7016a076c6f5', '76484c88-19c6-41b4-a64d-ad6508ce674a', current_date - 46, 'booking', '66feac06-6384-4bb2-886a-07ab70921c24', now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('95f4fbca-2411-47e6-b790-525f7cdffc18', '76484c88-19c6-41b4-a64d-ad6508ce674a', current_date - 78, 'booking', '744f3ba7-4683-4b4f-a81e-9172a5bb6041', now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('0bd05f55-9e29-4ca9-a0b7-38503b2cf5db', '76484c88-19c6-41b4-a64d-ad6508ce674a', current_date - 110, 'booking', '9a4d7180-85fd-4e58-b2fd-2b255618bf62', now() - interval '13111200 seconds', now() - interval '13111200 seconds'),
  ('b0acaefc-83a3-4214-9a19-4d113882201e', '76484c88-19c6-41b4-a64d-ad6508ce674a', current_date - 142, 'booking', 'c9674d59-0643-487d-be1b-d01448baf58f', now() - interval '15876000 seconds', now() - interval '15876000 seconds'),
  ('ec3cd897-d1ff-473f-842f-7332c6d87ff1', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', current_date - 19, 'booking', 'b8e8f85a-285e-45b6-9b7f-709f816153e8', now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('da792336-df38-4762-a47a-e96b76e50f14', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', current_date - 51, 'booking', '34f4622b-4c4b-4303-b0b8-8e56d133c005', now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('ea2633f1-026b-4145-ae9e-76cc20e65ea7', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', current_date - 83, 'booking', '80a7f154-d5a0-48bc-a8dc-9ca96581d896', now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('30ad5eb8-498a-4b80-ac84-92fdbc3b65da', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', current_date - 15, 'booking', '6689104d-3f72-4071-adc8-91c8537cf473', now() - interval '4903200 seconds', now() - interval '4903200 seconds'),
  ('899bffba-e8d7-4352-9805-dd0f727b7c48', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', current_date - 47, 'booking', 'b3af25d3-9e61-499f-9a11-9da6c25092cd', now() - interval '7668000 seconds', now() - interval '7668000 seconds'),
  ('f13b4a8b-43ee-486f-b120-0486b5912365', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', current_date - 79, 'booking', '4d5e5a22-e8e4-47c2-bd61-be2f8d924cd0', now() - interval '10432800 seconds', now() - interval '10432800 seconds'),
  ('87a5b960-7c83-4bc4-af6e-1795d42f8fc2', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', current_date - 111, 'booking', '6a43de61-e885-4009-8b7b-0864a1b4e357', now() - interval '13197600 seconds', now() - interval '13197600 seconds'),
  ('e933d939-98ca-4a19-ba2f-d4448557baef', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', current_date - 143, 'booking', 'b565ca68-6bd9-4a74-9331-0e359bed194a', now() - interval '15962400 seconds', now() - interval '15962400 seconds'),
  ('94ebd066-c9d0-4f56-88d1-7ddb2fbd2084', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', current_date - 175, 'booking', '370bef2f-3ffb-4dd3-bd5a-848204e299c9', now() - interval '18727200 seconds', now() - interval '18727200 seconds'),
  ('c858b187-4e09-4223-a0c5-b962a1d2e2a1', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', current_date - 207, 'booking', 'fe4520ce-6833-45c6-9c18-0d7b3b6b2a2c', now() - interval '21492000 seconds', now() - interval '21492000 seconds'),
  ('04665f2c-deba-42f8-8de0-04c14fa3150e', 'ab015584-2535-4d9c-93b1-d5890957ab26', current_date - 15, 'booking', '7fa79aad-be13-4f4d-a233-ea60b19c28d3', now() - interval '4903200 seconds', now() - interval '4903200 seconds'),
  ('54c81c45-cebd-409d-9921-51406b75040b', 'ab015584-2535-4d9c-93b1-d5890957ab26', current_date - 47, 'booking', '6fe16234-e0af-4ce8-b416-28e1b72b15f6', now() - interval '7668000 seconds', now() - interval '7668000 seconds'),
  ('017ecea2-30ed-4f2a-b884-84c73ea5d950', 'ab015584-2535-4d9c-93b1-d5890957ab26', current_date - 79, 'booking', '3d1ad60b-d355-4037-b5b0-a81e047d96e5', now() - interval '10432800 seconds', now() - interval '10432800 seconds'),
  ('67cf9a53-6716-4887-80b3-b3fe73641f4d', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', current_date - 18, 'booking', 'd57b8b3a-ea38-411a-8a26-4867c167efc8', now() - interval '5162400 seconds', now() - interval '5162400 seconds'),
  ('2540e01f-474d-4dc7-bda7-00d2b63c3079', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', current_date - 50, 'booking', '0fb02b9e-2cb9-4b2a-84eb-e413a12bf2bc', now() - interval '7927200 seconds', now() - interval '7927200 seconds'),
  ('bcdf663e-1124-446a-8bd8-4e0b4d301cdc', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', current_date - 82, 'booking', '1f4b50ff-62e2-4487-a392-1ddaedc1a4d9', now() - interval '10692000 seconds', now() - interval '10692000 seconds'),
  ('4fda871d-a118-4c51-92ff-0770aa1a4e83', '410605ff-5a43-4c0b-b47b-0c72d46ae439', current_date - 21, 'booking', 'cb8acdc4-7f85-425c-9356-581935f89546', now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('054e2fe4-63f1-4b9c-8102-84310e420e66', '410605ff-5a43-4c0b-b47b-0c72d46ae439', current_date - 46, 'booking', 'd692a37d-bcad-4311-9e1f-be78f1d41863', now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('6f032e03-f2a3-42fb-89c1-ff36bdbbe6bd', '410605ff-5a43-4c0b-b47b-0c72d46ae439', current_date - 78, 'booking', 'f399d272-1705-49ce-ae5e-ba47a7782be0', now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('859e7d92-fb71-430e-91c3-df7fd79b9180', '410605ff-5a43-4c0b-b47b-0c72d46ae439', current_date - 110, 'booking', '9a362663-0e38-49bb-b68d-e97eb7b4339d', now() - interval '13111200 seconds', now() - interval '13111200 seconds'),
  ('6e3e6e11-699b-4f75-bc46-eef4fddadfc7', '2246b6df-2d9b-4fe3-81ae-6d0a68fca219', current_date - 18, 'booking', '7c8cea38-b9f6-41f0-b095-d46d0b27d95a', now() - interval '5162400 seconds', now() - interval '5162400 seconds'),
  ('72c2db58-9e61-4b30-acc3-c405a58f49fa', '2246b6df-2d9b-4fe3-81ae-6d0a68fca219', current_date - 50, 'booking', '3605bf71-8530-4635-abe3-457c6fd2d227', now() - interval '7927200 seconds', now() - interval '7927200 seconds'),
  ('23a3f7b7-2425-4daf-b35f-ff0a5c654391', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', current_date - 20, 'booking', '2658aeb6-e4a2-4f52-beab-b35bc5d18294', now() - interval '5335200 seconds', now() - interval '5335200 seconds'),
  ('cea9d2d6-c90e-4892-be54-e983eb90b934', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', current_date - 52, 'booking', '381c6417-3fb9-446f-969f-eee215c4f371', now() - interval '8100000 seconds', now() - interval '8100000 seconds'),
  ('f3f55c08-cff2-484c-b9b7-458d2cc6176a', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', current_date - 77, 'booking', 'f874278d-fe36-4d45-bfb3-a908e5680bb3', now() - interval '10260000 seconds', now() - interval '10260000 seconds'),
  ('fda53681-c525-43c1-823d-f69c63d48377', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', current_date - 109, 'booking', '12930894-4556-4780-bac7-b3e9f76cefd6', now() - interval '13024800 seconds', now() - interval '13024800 seconds'),
  ('349b5642-430a-429a-97f4-5c6771dac8f0', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', current_date - 141, 'booking', '6c28d18f-55f0-45cb-96be-af6affbed829', now() - interval '15789600 seconds', now() - interval '15789600 seconds'),
  ('2225ad73-2c27-41b7-837e-bc1e7c44526d', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', current_date - 18, 'booking', '7570f42e-43e6-4b9e-93a1-9ce38a2ab18c', now() - interval '5162400 seconds', now() - interval '5162400 seconds'),
  ('b870af54-5fb5-43e0-8074-af399a3dae96', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', current_date - 50, 'booking', '57c78fc1-39c5-4ee1-a478-ac4cc103c4b7', now() - interval '7927200 seconds', now() - interval '7927200 seconds'),
  ('9e51ce4d-24fa-4ba5-89b4-94988838ca73', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', current_date - 82, 'booking', '4e17b548-d888-466c-a25e-c87d89f558aa', now() - interval '10692000 seconds', now() - interval '10692000 seconds'),
  ('1b4e9aee-8ef4-4efe-a96a-78b32cfb704c', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', current_date - 114, 'booking', '7c4806b3-193c-4457-b50a-aaced97393ad', now() - interval '13456800 seconds', now() - interval '13456800 seconds'),
  ('1206784f-89a1-4c2b-9d56-cf7aa28f96e9', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', current_date - 139, 'booking', '8ebdaf82-e2c8-4e3a-b650-9717cf0a0a30', now() - interval '15616800 seconds', now() - interval '15616800 seconds'),
  ('d2162f80-c4ab-4bf4-a0ff-22358ad49562', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', current_date - 171, 'booking', '71b57da5-776b-47ed-9691-6dd0abfaed6b', now() - interval '18381600 seconds', now() - interval '18381600 seconds'),
  ('01300b59-4157-4189-9949-1c647d76cb8f', '7758d9dd-389c-4239-8716-47d80affc103', current_date - 17, 'booking', 'd2e2e90c-b673-4888-8ff3-8291280fa96e', now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('0349a075-b260-4b21-a0e6-0b3074c9547b', '7758d9dd-389c-4239-8716-47d80affc103', current_date - 49, 'booking', '95381110-b225-48f8-8172-1e95a83afcb2', now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('02661e1c-5124-42ac-8ee9-87f163b7c5be', '7758d9dd-389c-4239-8716-47d80affc103', current_date - 81, 'booking', 'd0d7ca29-a229-469d-8c33-db448f2faf9f', now() - interval '10605600 seconds', now() - interval '10605600 seconds'),
  ('63ffc1b7-91d7-4097-8b8e-04929cc10d91', '7758d9dd-389c-4239-8716-47d80affc103', current_date - 113, 'booking', '3bc48aaa-9d3c-4556-aa09-e40fc351c178', now() - interval '13370400 seconds', now() - interval '13370400 seconds'),
  ('0f059cd6-5b63-4a7a-99bf-51cb2bec8334', '7f021bfe-27a0-4742-863e-951b96d86b5c', current_date - 21, 'booking', '78cc8f3b-2175-4823-8324-0b86095496d5', now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('b7113ae9-76d2-4985-8a2d-f2b4725c385f', '7f021bfe-27a0-4742-863e-951b96d86b5c', current_date - 46, 'booking', '1c2cad5c-4fef-41c4-9fe4-0bc1808b3cfe', now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('7b7181d0-bdf1-43c0-baaa-c7c58b678572', '7f021bfe-27a0-4742-863e-951b96d86b5c', current_date - 78, 'booking', '1d102fb5-6c36-4019-ab25-5840919ccbbb', now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('5f05fffb-ce8b-420b-97a9-02f6ec811f95', '44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', current_date - 17, 'booking', '28cc2c16-bc42-4952-9ad5-84db48bffa74', now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('21fdfb6a-bc82-47de-9faa-e33fa67e4a38', '44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', current_date - 49, 'booking', '7dc650f7-1759-4e6f-b2c9-c062b99484d1', now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('9036511d-1290-44e9-807b-6ce8ea761883', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', current_date - 19, 'booking', 'cce53498-9196-4bf0-8cbf-a5ed02be8b3a', now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('45a9f9e4-f80a-4a54-8776-67c94e9dd866', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', current_date - 51, 'booking', 'c860c751-5cd0-4035-880d-16fc5b0a2107', now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('df233406-0097-4cc6-b7cd-253be5a9bc24', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', current_date - 83, 'booking', '227b0ac7-d4a4-4df3-8145-edbaff0223e1', now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('ec73c3a7-d860-44d3-990f-9c421ad30041', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', current_date - 108, 'booking', 'ef0e29a6-f77c-4de6-8d59-96f38cec61c4', now() - interval '12938400 seconds', now() - interval '12938400 seconds'),
  ('b91c59cc-7913-43e8-8fcb-40a10b3c322e', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', current_date - 140, 'booking', 'aeea7585-4f0b-41ed-ada3-b2d8c8a4454b', now() - interval '15703200 seconds', now() - interval '15703200 seconds'),
  ('57eeee65-5678-464d-bde9-02208f27762b', '7dfb6037-37bf-4627-8b6a-c772738e32b1', current_date - 17, 'booking', '5e88b86c-8e14-4288-a463-cd79acd2564e', now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('310d805a-8148-4ec2-9916-d5eff678f3e8', '7dfb6037-37bf-4627-8b6a-c772738e32b1', current_date - 49, 'booking', '4b5da3cb-a56b-4d3f-a76d-da5e12c064a5', now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('ad18ea2b-36c5-409f-b5c6-b566464b6005', '7dfb6037-37bf-4627-8b6a-c772738e32b1', current_date - 81, 'booking', 'e3be58fa-b2a3-4d62-bbe3-7aa7cfaabd88', now() - interval '10605600 seconds', now() - interval '10605600 seconds'),
  ('1271f980-043d-4174-aee6-25f5cb305f62', '7dfb6037-37bf-4627-8b6a-c772738e32b1', current_date - 113, 'booking', '43563279-7195-42a9-a62d-14dce286fc2f', now() - interval '13370400 seconds', now() - interval '13370400 seconds'),
  ('418bd559-80e9-4709-a730-2024bdd2958f', '496974f6-bfbb-4666-8226-81b3c673ecd4', current_date - 21, 'booking', 'e1c812a0-570f-4814-9da6-63cd315ed102', now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('5baa64ee-ce86-447e-b751-7c736d573a4c', '496974f6-bfbb-4666-8226-81b3c673ecd4', current_date - 46, 'booking', '454ebcef-2d90-4fcb-af17-b6c213256789', now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('5262424f-c933-41ab-ab3d-d33ae2eb60e9', '496974f6-bfbb-4666-8226-81b3c673ecd4', current_date - 78, 'booking', '0c87ee8e-1b87-459e-8dd5-3fbb49adf7ec', now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('033971dc-0f4e-45d0-afaa-8479b5cea23e', '496974f6-bfbb-4666-8226-81b3c673ecd4', current_date - 110, 'booking', 'ed4bb943-2be2-481b-9a2e-52365a9932bd', now() - interval '13111200 seconds', now() - interval '13111200 seconds'),
  ('041cf435-d493-4d95-b8ea-69d8c6e030fb', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', current_date - 18, 'booking', '03e708d2-d2b5-472e-a230-327f7478dd80', now() - interval '5162400 seconds', now() - interval '5162400 seconds'),
  ('0fd8f096-82d3-402e-98a0-4df37e035fb4', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', current_date - 50, 'booking', 'ec86f951-2475-4495-8cb3-41f49ab82bc7', now() - interval '7927200 seconds', now() - interval '7927200 seconds'),
  ('64d31577-dc00-411b-8c8c-a4baeed7ea11', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', current_date - 82, 'booking', 'f10b6698-5f2f-4cd0-bd30-1705426c95fa', now() - interval '10692000 seconds', now() - interval '10692000 seconds'),
  ('7c44d590-227f-4b3c-a8ed-1acddd7e61f2', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', current_date - 114, 'booking', 'a3896b5f-90ae-42e7-8e13-53d253197c79', now() - interval '13456800 seconds', now() - interval '13456800 seconds'),
  ('b7e48ea9-8c51-42f1-b173-cbdcc47314df', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', current_date - 139, 'booking', '3b27f17e-000e-4b0a-9c44-a10bea0d68dc', now() - interval '15616800 seconds', now() - interval '15616800 seconds'),
  ('22d14f2a-b02c-440a-872a-31a7f89526b8', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', current_date - 16, 'booking', 'ce23125d-dc33-49f1-a36b-5a7046f79a83', now() - interval '4989600 seconds', now() - interval '4989600 seconds'),
  ('5fd953bb-40cc-4be7-b2b4-915e3e97fc15', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', current_date - 48, 'booking', '8396bb24-7261-423c-916e-d731ab1f5a66', now() - interval '7754400 seconds', now() - interval '7754400 seconds'),
  ('467d4da4-d2dd-40d8-b11a-1221a0b4b4e6', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', current_date - 80, 'booking', '9cf2c13b-e90d-4c83-ae22-fdee4902a195', now() - interval '10519200 seconds', now() - interval '10519200 seconds'),
  ('9109a4dd-5323-4afd-9f37-d3a03c8cf503', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', current_date - 19, 'booking', '5feabcaa-c51f-4f36-9d95-5c3702ffcc38', now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('132e0223-7dae-4d2b-8cec-802e7ee2b01d', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', current_date - 51, 'booking', '9d0a22fc-e217-4100-9250-8fe1437454de', now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('6c91ae32-8301-4ffe-bc5e-de776ea6a860', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', current_date - 83, 'booking', 'f82dd355-9af8-46c5-806e-5160461f2a9b', now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('aefd9b31-1907-4ca5-a3ca-8aac37014ea7', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', current_date - 108, 'booking', 'c6d69736-e0a8-451e-ba52-747b81d743d4', now() - interval '12938400 seconds', now() - interval '12938400 seconds'),
  ('f584c5f8-53c2-44e0-8c0b-d35dd25655da', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', current_date - 16, 'booking', 'd89a4c97-f2b1-4f4b-9b94-eb82d1cab4b1', now() - interval '4989600 seconds', now() - interval '4989600 seconds'),
  ('98432cbf-2035-42b7-a295-d44ab4f02159', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', current_date - 48, 'booking', 'e6e9a230-754a-4fec-b16b-7535dac09d12', now() - interval '7754400 seconds', now() - interval '7754400 seconds'),
  ('88a8075e-3717-439a-ad8a-bec3685a6f3c', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', current_date - 80, 'booking', '8e2443c9-d686-4861-a9b5-6f6449ce4d7f', now() - interval '10519200 seconds', now() - interval '10519200 seconds'),
  ('4f8a7f3d-b932-44c1-a1ca-3e68b90294e3', 'e58e232e-8a11-46da-a7a9-fb13007b798c', current_date - 19, 'booking', '82526fca-7f89-47ba-9b9c-252f87d230d8', now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('4482a984-c3ff-494c-a8c5-3949fd2711c6', 'e58e232e-8a11-46da-a7a9-fb13007b798c', current_date - 51, 'booking', '457bdddb-b5fd-4dd7-b84c-04a6ab68fbb5', now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('1df5d11b-8cdb-4053-b8f7-d476b691b6f5', 'e58e232e-8a11-46da-a7a9-fb13007b798c', current_date - 83, 'booking', '6c08b644-5335-4208-90e1-0239f1fe5686', now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('5acc630a-b513-4846-80f9-b4bf92faec18', '5c8efc6d-f2fa-4695-84a0-af403b49d953', current_date - 15, 'booking', '77108bfd-142c-416d-9a20-e798add9d9a3', now() - interval '4903200 seconds', now() - interval '4903200 seconds'),
  ('ee68cfee-d4dc-4306-b807-531b51592e0c', '5c8efc6d-f2fa-4695-84a0-af403b49d953', current_date - 47, 'booking', '08fba33d-596e-4c91-ac0b-fed83fc4f0e3', now() - interval '7668000 seconds', now() - interval '7668000 seconds'),
  ('e520ad4f-aca4-4b13-8ffb-8ea2c6ed54a9', '5c8efc6d-f2fa-4695-84a0-af403b49d953', current_date - 79, 'booking', 'fdf3cd84-1c46-4bdc-a2cc-197983e96dc6', now() - interval '10432800 seconds', now() - interval '10432800 seconds'),
  ('8b8ae454-4d57-4a28-bd15-da01be9b6c56', '5c8efc6d-f2fa-4695-84a0-af403b49d953', current_date - 111, 'booking', '51b450bf-ffa3-4e07-bfae-39ba3bb27d59', now() - interval '13197600 seconds', now() - interval '13197600 seconds'),
  ('716c034d-2abc-4c8d-8857-2680ac968833', 'cd487680-935b-4f20-b4eb-b2653c4ea602', current_date - 19, 'booking', '42192b5e-c97a-44aa-8bc1-e2f3ef1ccb3c', now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('07b58b42-558c-4502-873b-b24f963886b0', 'cd487680-935b-4f20-b4eb-b2653c4ea602', current_date - 51, 'booking', '686ebf31-21f1-4fb5-a495-60dcbdc3aaa7', now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('f53fe273-0b09-46df-a055-d9c6a0a2102d', 'cd487680-935b-4f20-b4eb-b2653c4ea602', current_date - 83, 'booking', 'aef5e9f8-56b7-4b70-9c0e-afcd5918b1da', now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('c70f9108-d881-47b4-9ea3-ecd55123d52a', 'cd487680-935b-4f20-b4eb-b2653c4ea602', current_date - 108, 'booking', 'cc9f2623-aaf9-433b-a5d6-265e05a50c1d', now() - interval '12938400 seconds', now() - interval '12938400 seconds'),
  ('d0bf6b81-552d-4d49-a965-a98488324137', '19686455-8019-486d-81cd-8e100bc42ddb', current_date - 16, 'booking', '2602d232-b3c6-434e-ba4b-c6a7f5690460', now() - interval '4989600 seconds', now() - interval '4989600 seconds'),
  ('71e19f06-a2ca-4abe-be47-83d3c9abafe4', '19686455-8019-486d-81cd-8e100bc42ddb', current_date - 48, 'booking', '8a18ea95-3157-4f99-9259-68a0d80a41db', now() - interval '7754400 seconds', now() - interval '7754400 seconds'),
  ('7f322ea7-9d77-47eb-9ced-bd9afed4f401', '19686455-8019-486d-81cd-8e100bc42ddb', current_date - 80, 'booking', '2ef53a3c-1510-4144-a43b-a721d55f6c1e', now() - interval '10519200 seconds', now() - interval '10519200 seconds'),
  ('22f4bc1d-86a5-4161-8fed-0d90ce780c43', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', current_date - 19, 'booking', '30ae208e-e4e8-49f6-b1dc-03e3895c02ac', now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('d86864e4-2568-48ec-894f-2251329fcc26', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', current_date - 51, 'booking', '6974eeef-08d6-4743-b4f9-166a52d37249', now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('f85b151f-661b-46d7-b365-4872da99ee39', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', current_date - 83, 'booking', 'a24a61f4-4288-4298-9902-1ae9051bee76', now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('8ff99b3e-2fa7-40ba-93b0-beab718dda9c', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', current_date - 108, 'booking', 'b2109a6d-c2ce-4cbd-9dee-1008ff8d0153', now() - interval '12938400 seconds', now() - interval '12938400 seconds'),
  ('4158a311-4b16-4fc5-8962-871422389d87', '8750be94-5bf2-40f4-aa70-d3815e701036', current_date - 16, 'booking', '7fc759e2-200e-4ff2-948a-fe17db832550', now() - interval '4989600 seconds', now() - interval '4989600 seconds'),
  ('45dd1058-9235-4a00-be43-e225c9ed07ba', '8750be94-5bf2-40f4-aa70-d3815e701036', current_date - 48, 'booking', 'e6182593-030e-4f8f-9345-11ce10416b4d', now() - interval '7754400 seconds', now() - interval '7754400 seconds'),
  ('421d6303-a2d0-484b-bbff-4556e219a47d', '8750be94-5bf2-40f4-aa70-d3815e701036', current_date - 80, 'booking', 'e7ceca28-2cca-4fe4-8099-2f7de9ddf1ca', now() - interval '10519200 seconds', now() - interval '10519200 seconds'),
  ('58b8b292-90c6-4e1e-a6c6-279ffbf94f40', 'f5892eac-ff30-4ff8-93a7-99099dd457ae', current_date - 19, 'booking', '9cacde21-f6ba-4439-82b3-134cefa5bbd7', now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('96080b75-e6d4-4b29-b90f-48c858cb483b', 'f5892eac-ff30-4ff8-93a7-99099dd457ae', current_date - 51, 'booking', '13345ba6-f27e-41ee-b88f-85ebcc9a6c84', now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('9524891c-cc4e-4094-b423-53a947b9b97e', '5e9871a4-357f-4a48-82d4-bf69ba832a06', current_date + 20, 'booking', '46a13cc7-4bab-42db-9844-0fb23eb02ea1', now() - interval '1015200 seconds', now() - interval '1015200 seconds'),
  ('a5af2b58-ec17-4b54-9e77-c53529bf22ba', '38e84880-4679-4e7c-90d8-ea25cd312b42', current_date - 10, 'booking', 'fe63ec4f-8a55-477f-831d-23a2ad81cba9', now() - interval '4471200 seconds', now() - interval '4471200 seconds'),
  ('a12abe11-069d-45e9-96c1-bf64820ab887', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date + 10, 'booking', '07ac0eee-978e-47a2-ab28-e81b37eda50c', now() - interval '2300400 seconds', now() - interval '2300400 seconds'),
  ('b88acd92-47ac-40a2-88a8-752f5bcb6a40', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date + 15, 'manual', null, now() - interval '871200 seconds', now() - interval '871200 seconds'),
  ('a1ef7e03-3a73-407f-a558-54a641ebbf7d', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date + 16, 'manual', null, now() - interval '871200 seconds', now() - interval '871200 seconds'),
  ('383a7fe4-231c-45c8-bf5c-dfe19271e726', '5e9871a4-357f-4a48-82d4-bf69ba832a06', current_date + 45, 'manual', null, now() - interval '871200 seconds', now() - interval '871200 seconds'),
  ('82c6d71d-e413-452d-ad7a-a1602e4a2743', '2511a0e5-594f-40b9-84db-e7a071b3854b', current_date + 30, 'manual', null, now() - interval '871200 seconds', now() - interval '871200 seconds'),
  ('efcbb63e-8c85-4126-a75e-c47bd15ff59c', '2511a0e5-594f-40b9-84db-e7a071b3854b', current_date + 31, 'manual', null, now() - interval '871200 seconds', now() - interval '871200 seconds');

insert into public.reviews (id, booking_id, author_id, provider_id, rating, sub_ratings, comment, photos, provider_reply, provider_replied_at, status, created_at, updated_at) values
  ('340d0601-f5bb-46cd-aa19-733c2d0506d7', '4aa9e093-f101-4b5b-abdc-aca689b029cd', 'f65b126c-45fb-4c84-91de-17319b415bee', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '1094400 seconds', now() - interval '1094400 seconds'),
  ('6b0325c2-9fdb-4d46-ac94-e80718e27050', '4c608528-244f-4010-a4fc-1d35634cb04a', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '3859200 seconds', now() - interval '3859200 seconds'),
  ('588d7cf3-77a3-4553-b4c4-173e4da0b64d', '013e9921-e994-47d5-9d46-176469147a57', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '6624000 seconds', now() - interval '6624000 seconds'),
  ('eed87ed4-a380-41f4-918c-85d9427b3976', '953fdb8e-c52d-4e4a-ade3-1c7b02cac12c', '90dc4445-7cd1-4c65-8972-13780e0baccb', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '9388800 seconds', now() - interval '9388800 seconds'),
  ('d4b99dcd-202c-4789-9c55-ec383cec4c53', 'ce06a9ef-55ce-4627-8f25-9382cc4230c9', '523f9ced-4418-400d-9985-38b8eef15a33', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '12153600 seconds', now() - interval '12153600 seconds'),
  ('51b66a6e-208b-4f42-8322-11d3c6bb4dac', '06dc1cf4-3781-457c-85e1-37e17e8aacf6', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '14918400 seconds', now() - interval '14918400 seconds'),
  ('486e47cf-d608-411f-a1c8-4b9a9032bd49', '16a2556d-a153-4d31-b3fe-f96078fbbfd3', '5faffc6a-66aa-4c26-8070-45b743f90438', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '17078400 seconds', now() - interval '17078400 seconds'),
  ('087dff00-3e8a-49e0-a37e-7ad5ae6c26c2', '6c7645fa-8a3e-4276-9bf1-576788c786c8', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '4b1c53a7-bc62-4957-8c03-3bbac013d761', 5, '{"quality":5,"punctuality":5,"value":5}', 'Prestation exceptionnelle, nos invités en parlent encore !', null, null, null, 'published', now() - interval '19843200 seconds', now() - interval '19843200 seconds'),
  ('3797dad9-03cf-41a5-ae40-37845f9451ef', 'd41590cb-ae2c-4fc3-877b-b71ecbdd2de5', 'f65b126c-45fb-4c84-91de-17319b415bee', '2511a0e5-594f-40b9-84db-e7a071b3854b', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '1180800 seconds', now() - interval '1180800 seconds'),
  ('20de2069-47e5-4c99-ba97-d3dcef8aa27f', 'df35545f-7a08-46bb-81c4-0412733d8cb9', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '2511a0e5-594f-40b9-84db-e7a071b3854b', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '3945600 seconds', now() - interval '3945600 seconds'),
  ('e53e6750-2b9e-4e44-b211-22cd807cf212', '76d3da7e-82d5-46ce-8ff5-514b0a31791c', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '2511a0e5-594f-40b9-84db-e7a071b3854b', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '6710400 seconds', now() - interval '6710400 seconds'),
  ('c8d2e57b-f309-4aef-bbd8-995e512550b5', '09cefb5d-f100-4335-971c-0ab0671baac3', '90dc4445-7cd1-4c65-8972-13780e0baccb', '2511a0e5-594f-40b9-84db-e7a071b3854b', 5, '{"quality":5,"punctuality":5,"value":5}', 'Prestation exceptionnelle, nos invités en parlent encore !', null, null, null, 'published', now() - interval '9475200 seconds', now() - interval '9475200 seconds'),
  ('8bcae0ea-97f2-45d2-904e-39a72d8e85d8', 'bf42a424-25c6-4ef0-851f-8771cb436aa6', '523f9ced-4418-400d-9985-38b8eef15a33', '2511a0e5-594f-40b9-84db-e7a071b3854b', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '12240000 seconds', now() - interval '12240000 seconds'),
  ('6d1685f5-7dd9-431d-820e-71d8ebdb7f9b', '28f7a243-ceb2-4187-8ddf-02767abd42fd', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '1008000 seconds', now() - interval '1008000 seconds'),
  ('6c33039c-8dd5-4578-b8ce-8c79e930a9de', '3f92f1d2-9889-482a-95e0-e2bf949cedc0', '5faffc6a-66aa-4c26-8070-45b743f90438', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '3772800 seconds', now() - interval '3772800 seconds'),
  ('cdcca737-fd24-44a3-95b0-acba778709b1', '2832e251-287d-4011-8063-f234badc3c07', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 5, '{"quality":5,"punctuality":5,"value":5}', 'Prestation exceptionnelle, nos invités en parlent encore !', null, null, null, 'published', now() - interval '6537600 seconds', now() - interval '6537600 seconds'),
  ('78d28256-78ec-41d6-a1c4-55f3279398d4', '2cb74f98-eb55-4f5c-b0e0-c7456290a63a', 'f65b126c-45fb-4c84-91de-17319b415bee', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '9302400 seconds', now() - interval '9302400 seconds'),
  ('18671d91-6ffd-4991-91a2-f9a4d194e867', 'dd986bf7-b5a5-4b23-b77d-024a19669fd1', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '12067200 seconds', now() - interval '12067200 seconds'),
  ('1ceb8ad8-32d5-48dc-9958-ff756ce9ef9a', '889e4716-316c-4856-8271-ecc3a8921574', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '14832000 seconds', now() - interval '14832000 seconds'),
  ('056c20a8-69c3-4f08-876d-e835dd74a12a', '439073fa-5135-4316-9c22-e04f2f7cd888', '90dc4445-7cd1-4c65-8972-13780e0baccb', '38e84880-4679-4e7c-90d8-ea25cd312b42', 5, '{"quality":5,"punctuality":5,"value":5}', 'Prestation exceptionnelle, nos invités en parlent encore !', null, null, null, 'published', now() - interval '1526400 seconds', now() - interval '1526400 seconds'),
  ('ba4a34a1-2aba-4e6d-bfb7-e26414830d37', 'ab2fbecb-d56e-45e3-b53d-07c672927fa5', '523f9ced-4418-400d-9985-38b8eef15a33', '38e84880-4679-4e7c-90d8-ea25cd312b42', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '3686400 seconds', now() - interval '3686400 seconds'),
  ('9d64b062-d32c-4a66-b19e-982f228952b0', '419a2da0-661e-46b8-b38b-1ad59130ec02', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '38e84880-4679-4e7c-90d8-ea25cd312b42', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '6451200 seconds', now() - interval '6451200 seconds'),
  ('03b57c13-b053-4a73-8e4e-77a62cf2dc2d', 'a3284d79-5622-445d-be4c-d7844259172f', '5faffc6a-66aa-4c26-8070-45b743f90438', '860b3a92-6ad5-441e-82f4-418f972f7fc0', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '1180800 seconds', now() - interval '1180800 seconds'),
  ('bfe7b874-32bf-4494-a853-02e14aec3856', '4ee044a6-703b-4712-8cee-811becbe7cc4', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '860b3a92-6ad5-441e-82f4-418f972f7fc0', 5, '{"quality":5,"punctuality":5,"value":5}', 'Prestation exceptionnelle, nos invités en parlent encore !', null, null, null, 'published', now() - interval '3945600 seconds', now() - interval '3945600 seconds'),
  ('cfadf0ed-4d44-4f29-9670-c46038e75433', '824d25c7-cb52-4c2f-a4e2-bca25ed43ee1', 'f65b126c-45fb-4c84-91de-17319b415bee', '860b3a92-6ad5-441e-82f4-418f972f7fc0', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '6710400 seconds', now() - interval '6710400 seconds'),
  ('4e4b770e-8e53-49e2-9054-e77bdda9fa0c', 'be5ad36c-03e8-4f84-91fd-08010ca4714e', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '860b3a92-6ad5-441e-82f4-418f972f7fc0', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '9475200 seconds', now() - interval '9475200 seconds'),
  ('8712456f-811a-49bf-b197-5e82533e20a9', '0ebc9085-202f-4dd9-9d3e-54802876604b', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '1526400 seconds', now() - interval '1526400 seconds'),
  ('238b9b20-f8a6-4e00-a026-0b8d3b831f22', 'bb7342e2-a29e-418e-bca1-8807fba73590', '90dc4445-7cd1-4c65-8972-13780e0baccb', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '3686400 seconds', now() - interval '3686400 seconds'),
  ('8519baf9-b186-43c5-a8ac-bc9c2e25554f', '21c40e93-99d1-417b-84d0-b73e30657b8d', '523f9ced-4418-400d-9985-38b8eef15a33', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '6451200 seconds', now() - interval '6451200 seconds'),
  ('6f51a73f-ff9b-4983-97ce-f7da66eaba39', '5bbb4409-1fa9-45b1-9e49-b514fbdd74ff', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '9216000 seconds', now() - interval '9216000 seconds'),
  ('5fb681de-dbad-4c36-b928-be13fddea69c', 'b480a270-b5d7-4dfc-932b-10258ccfc492', '5faffc6a-66aa-4c26-8070-45b743f90438', 'f25027cf-3664-45c3-b0ce-46a2c2853149', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '1267200 seconds', now() - interval '1267200 seconds'),
  ('2698f9bd-b993-4efd-925c-98785ac8d843', '1312de1b-d424-4ea7-90e6-73565d782335', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'f25027cf-3664-45c3-b0ce-46a2c2853149', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '4032000 seconds', now() - interval '4032000 seconds'),
  ('1b912404-394d-44d8-8793-3219bef09826', '4fe9700a-4384-46ca-bbad-559f39e15858', 'f65b126c-45fb-4c84-91de-17319b415bee', 'f25027cf-3664-45c3-b0ce-46a2c2853149', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '6796800 seconds', now() - interval '6796800 seconds'),
  ('ea3c7ca3-f9d3-41cf-aaca-c37e6e6a707d', 'c5c4d395-67eb-4055-a4d4-3b90f82e521b', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'f25027cf-3664-45c3-b0ce-46a2c2853149', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '9561600 seconds', now() - interval '9561600 seconds'),
  ('43a028b2-16d4-4232-a29b-9447884a1b40', '6aa1233c-a2a5-4890-9e36-5051f5837c5e', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'f25027cf-3664-45c3-b0ce-46a2c2853149', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '11721600 seconds', now() - interval '11721600 seconds'),
  ('860c15b1-ed7f-4679-a020-1f7cae896987', 'a6314cd7-6f57-43db-884c-767283d9dc31', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'f25027cf-3664-45c3-b0ce-46a2c2853149', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '14486400 seconds', now() - interval '14486400 seconds'),
  ('cc934078-238f-4224-a4d2-ae6d563dd3ba', '946d9776-162b-42ee-a897-ecab33e66b54', '523f9ced-4418-400d-9985-38b8eef15a33', '7a4a6cd9-878d-4bad-8668-a814eace9daf', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '1180800 seconds', now() - interval '1180800 seconds'),
  ('8822ba57-4270-451b-8adc-c8e20d13cd51', 'a41aa831-1a66-4539-b2bb-7a0cdde7bae7', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '7a4a6cd9-878d-4bad-8668-a814eace9daf', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '3945600 seconds', now() - interval '3945600 seconds'),
  ('765f04f6-e944-442e-b2e8-8d5b9c3f42f4', 'eaa1d2f8-5076-40e4-b0a1-963d793cc21a', '5faffc6a-66aa-4c26-8070-45b743f90438', '7a4a6cd9-878d-4bad-8668-a814eace9daf', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '6710400 seconds', now() - interval '6710400 seconds'),
  ('f8f32cfe-ab03-4532-a0fd-761b94d9203c', '40f7d1cc-703f-4ba4-be08-6b519624922e', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '7a4a6cd9-878d-4bad-8668-a814eace9daf', 3, '{"quality":3,"punctuality":3,"value":3}', 'Correct, mais la communication avant l’événement était compliquée.', null, null, null, 'published', now() - interval '9475200 seconds', now() - interval '9475200 seconds'),
  ('6154a6df-8e03-44cf-b8f1-b1a2e16ed259', 'dfca6665-3a2f-4ff9-84a6-56901a0fd62b', 'f65b126c-45fb-4c84-91de-17319b415bee', '76484c88-19c6-41b4-a64d-ad6508ce674a', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '1526400 seconds', now() - interval '1526400 seconds'),
  ('4161f6a4-b7bf-4524-a60b-fd0129a5c2c6', '66feac06-6384-4bb2-886a-07ab70921c24', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '76484c88-19c6-41b4-a64d-ad6508ce674a', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '3686400 seconds', now() - interval '3686400 seconds'),
  ('8bee4ddd-81af-4979-b14d-4980e58145e3', '744f3ba7-4683-4b4f-a81e-9172a5bb6041', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '76484c88-19c6-41b4-a64d-ad6508ce674a', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '6451200 seconds', now() - interval '6451200 seconds'),
  ('c1b24452-6fdd-4f36-b031-d54f9b255960', '9a4d7180-85fd-4e58-b2fd-2b255618bf62', '90dc4445-7cd1-4c65-8972-13780e0baccb', '76484c88-19c6-41b4-a64d-ad6508ce674a', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '9216000 seconds', now() - interval '9216000 seconds'),
  ('ab16f4c3-93cb-4c83-894b-fcc6ab61611d', 'c9674d59-0643-487d-be1b-d01448baf58f', '523f9ced-4418-400d-9985-38b8eef15a33', '76484c88-19c6-41b4-a64d-ad6508ce674a', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '11980800 seconds', now() - interval '11980800 seconds'),
  ('aed6a218-cd7d-47d8-879a-0fd5fed506da', 'b8e8f85a-285e-45b6-9b7f-709f816153e8', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '1353600 seconds', now() - interval '1353600 seconds'),
  ('aa5234d1-4dc3-41fd-925b-cc84637fffa7', '34f4622b-4c4b-4303-b0b8-8e56d133c005', '5faffc6a-66aa-4c26-8070-45b743f90438', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '4118400 seconds', now() - interval '4118400 seconds'),
  ('0abd9996-aacc-4b0a-a73d-a6d3b97eb014', '80a7f154-d5a0-48bc-a8dc-9ca96581d896', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '6883200 seconds', now() - interval '6883200 seconds'),
  ('5fb7be77-3b6d-42e7-85e3-e09a097220f1', '6689104d-3f72-4071-adc8-91c8537cf473', 'f65b126c-45fb-4c84-91de-17319b415bee', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '1008000 seconds', now() - interval '1008000 seconds'),
  ('6fdbd5ed-0593-48cd-b8e3-3090d9153933', 'b3af25d3-9e61-499f-9a11-9da6c25092cd', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '3772800 seconds', now() - interval '3772800 seconds'),
  ('60159d74-282f-4668-b245-4551eb1a1d56', '4d5e5a22-e8e4-47c2-bd61-be2f8d924cd0', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '6537600 seconds', now() - interval '6537600 seconds'),
  ('27402a6f-877b-4753-9c5b-6b72f36c05a9', '6a43de61-e885-4009-8b7b-0864a1b4e357', '90dc4445-7cd1-4c65-8972-13780e0baccb', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', 5, '{"quality":5,"punctuality":5,"value":5}', 'Prestation exceptionnelle, nos invités en parlent encore !', null, null, null, 'published', now() - interval '9302400 seconds', now() - interval '9302400 seconds'),
  ('ee795c0e-afb3-4f46-bca6-e1ab7dd7df0c', 'b565ca68-6bd9-4a74-9331-0e359bed194a', '523f9ced-4418-400d-9985-38b8eef15a33', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '12067200 seconds', now() - interval '12067200 seconds'),
  ('5a7819a1-3005-4989-b258-aa14b4b0f237', '370bef2f-3ffb-4dd3-bd5a-848204e299c9', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '14832000 seconds', now() - interval '14832000 seconds'),
  ('a59a05a8-b359-43f4-a73a-05257da2862a', 'fe4520ce-6833-45c6-9c18-0d7b3b6b2a2c', '5faffc6a-66aa-4c26-8070-45b743f90438', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '17596800 seconds', now() - interval '17596800 seconds'),
  ('a3e36113-e5e0-431f-a4f5-6856cd20c12d', '7fa79aad-be13-4f4d-a233-ea60b19c28d3', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'ab015584-2535-4d9c-93b1-d5890957ab26', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '1008000 seconds', now() - interval '1008000 seconds'),
  ('3d929562-3064-4142-8fbc-4a9fc2b737b0', '6fe16234-e0af-4ce8-b416-28e1b72b15f6', 'f65b126c-45fb-4c84-91de-17319b415bee', 'ab015584-2535-4d9c-93b1-d5890957ab26', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '3772800 seconds', now() - interval '3772800 seconds'),
  ('90dbe305-13a7-43a5-a205-6bc89fa81aeb', '3d1ad60b-d355-4037-b5b0-a81e047d96e5', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'ab015584-2535-4d9c-93b1-d5890957ab26', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '6537600 seconds', now() - interval '6537600 seconds'),
  ('407a25ec-4e62-4be0-9d19-76a91bbcd6ee', 'd57b8b3a-ea38-411a-8a26-4867c167efc8', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '1267200 seconds', now() - interval '1267200 seconds'),
  ('ae8f0eac-003f-452c-98a0-a77989d1bfae', '0fb02b9e-2cb9-4b2a-84eb-e413a12bf2bc', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '4032000 seconds', now() - interval '4032000 seconds'),
  ('fef0cbc5-617c-4da1-a1e0-8cd80dbd03ab', '1f4b50ff-62e2-4487-a392-1ddaedc1a4d9', '523f9ced-4418-400d-9985-38b8eef15a33', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '6796800 seconds', now() - interval '6796800 seconds'),
  ('3f147fe6-0a7e-4cfa-8196-70f3643f49a4', 'cb8acdc4-7f85-425c-9356-581935f89546', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '410605ff-5a43-4c0b-b47b-0c72d46ae439', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '1526400 seconds', now() - interval '1526400 seconds'),
  ('72816107-40f3-4317-b582-c7ba99688dc1', 'd692a37d-bcad-4311-9e1f-be78f1d41863', '5faffc6a-66aa-4c26-8070-45b743f90438', '410605ff-5a43-4c0b-b47b-0c72d46ae439', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '3686400 seconds', now() - interval '3686400 seconds'),
  ('31ce68e0-6d0d-4640-91e3-3dcd49c5ece2', 'f399d272-1705-49ce-ae5e-ba47a7782be0', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '410605ff-5a43-4c0b-b47b-0c72d46ae439', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '6451200 seconds', now() - interval '6451200 seconds'),
  ('935c88b9-25ed-4c05-9a69-eedc3c68230f', '9a362663-0e38-49bb-b68d-e97eb7b4339d', 'f65b126c-45fb-4c84-91de-17319b415bee', '410605ff-5a43-4c0b-b47b-0c72d46ae439', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '9216000 seconds', now() - interval '9216000 seconds'),
  ('33c4af3a-6b9d-4a5e-b020-54a7750e8168', '7c8cea38-b9f6-41f0-b095-d46d0b27d95a', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '2246b6df-2d9b-4fe3-81ae-6d0a68fca219', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '1267200 seconds', now() - interval '1267200 seconds'),
  ('9b63fa0b-7da7-448b-9baa-b45ec4e0ed85', '3605bf71-8530-4635-abe3-457c6fd2d227', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '2246b6df-2d9b-4fe3-81ae-6d0a68fca219', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '4032000 seconds', now() - interval '4032000 seconds'),
  ('ce2a8634-a726-4cd4-9a10-3521592f0616', '2658aeb6-e4a2-4f52-beab-b35bc5d18294', '90dc4445-7cd1-4c65-8972-13780e0baccb', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', 5, '{"quality":5,"punctuality":5,"value":5}', 'Prestation exceptionnelle, nos invités en parlent encore !', null, null, null, 'published', now() - interval '1440000 seconds', now() - interval '1440000 seconds'),
  ('ddf0bead-c1ab-4769-882d-f6a0472a21f3', '381c6417-3fb9-446f-969f-eee215c4f371', '523f9ced-4418-400d-9985-38b8eef15a33', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '4204800 seconds', now() - interval '4204800 seconds'),
  ('5e397433-1ba3-4827-b5e2-a32eb5fdc04d', 'f874278d-fe36-4d45-bfb3-a908e5680bb3', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '6364800 seconds', now() - interval '6364800 seconds'),
  ('70af1d02-8b03-404a-a555-0177813f7a50', '12930894-4556-4780-bac7-b3e9f76cefd6', '5faffc6a-66aa-4c26-8070-45b743f90438', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '9129600 seconds', now() - interval '9129600 seconds'),
  ('39b8fd41-6728-4f31-8cc0-adac956210d7', '6c28d18f-55f0-45cb-96be-af6affbed829', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', 5, '{"quality":5,"punctuality":5,"value":5}', 'Prestation exceptionnelle, nos invités en parlent encore !', null, null, null, 'published', now() - interval '11894400 seconds', now() - interval '11894400 seconds'),
  ('300922c8-fd56-477c-b501-f65d8f9a46ca', '7570f42e-43e6-4b9e-93a1-9ce38a2ab18c', 'f65b126c-45fb-4c84-91de-17319b415bee', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '1267200 seconds', now() - interval '1267200 seconds'),
  ('4e1a3f0f-b6d7-4d5b-8b8b-f74af88fc749', '57c78fc1-39c5-4ee1-a478-ac4cc103c4b7', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '4032000 seconds', now() - interval '4032000 seconds'),
  ('576261ae-5daa-4c6e-9680-e1c32f1857ac', '4e17b548-d888-466c-a25e-c87d89f558aa', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '6796800 seconds', now() - interval '6796800 seconds'),
  ('da65950d-af6a-49d5-8ac0-6168a5495653', '7c4806b3-193c-4457-b50a-aaced97393ad', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', 5, '{"quality":5,"punctuality":5,"value":5}', 'Prestation exceptionnelle, nos invités en parlent encore !', null, null, null, 'published', now() - interval '9561600 seconds', now() - interval '9561600 seconds'),
  ('f4847614-ea25-4210-91bb-5c49aad84376', '8ebdaf82-e2c8-4e3a-b650-9717cf0a0a30', '523f9ced-4418-400d-9985-38b8eef15a33', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '11721600 seconds', now() - interval '11721600 seconds'),
  ('a8d0e6eb-6e3a-4a0f-a1ed-f776f82ac465', '71b57da5-776b-47ed-9691-6dd0abfaed6b', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '14486400 seconds', now() - interval '14486400 seconds'),
  ('2cc57d1a-8b3a-4a72-a9ef-d7bfb5151d48', 'd2e2e90c-b673-4888-8ff3-8291280fa96e', '5faffc6a-66aa-4c26-8070-45b743f90438', '7758d9dd-389c-4239-8716-47d80affc103', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '1180800 seconds', now() - interval '1180800 seconds'),
  ('cf7daca2-8725-4826-a3b7-946f54a24ef0', '95381110-b225-48f8-8172-1e95a83afcb2', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '7758d9dd-389c-4239-8716-47d80affc103', 5, '{"quality":5,"punctuality":5,"value":5}', 'Prestation exceptionnelle, nos invités en parlent encore !', null, null, null, 'published', now() - interval '3945600 seconds', now() - interval '3945600 seconds'),
  ('35ce7853-644c-4833-8067-73e65f0bd86d', 'd0d7ca29-a229-469d-8c33-db448f2faf9f', 'f65b126c-45fb-4c84-91de-17319b415bee', '7758d9dd-389c-4239-8716-47d80affc103', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '6710400 seconds', now() - interval '6710400 seconds'),
  ('37851ce8-1dbc-4cc8-b986-e4750f8d9d6a', '3bc48aaa-9d3c-4556-aa09-e40fc351c178', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '7758d9dd-389c-4239-8716-47d80affc103', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '9475200 seconds', now() - interval '9475200 seconds'),
  ('ec6330e1-deb3-4c2d-b1d0-dea4469c0977', '78cc8f3b-2175-4823-8324-0b86095496d5', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '7f021bfe-27a0-4742-863e-951b96d86b5c', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '1526400 seconds', now() - interval '1526400 seconds'),
  ('8064734e-424c-47a2-826d-e3bb0fc2f64c', '1c2cad5c-4fef-41c4-9fe4-0bc1808b3cfe', '90dc4445-7cd1-4c65-8972-13780e0baccb', '7f021bfe-27a0-4742-863e-951b96d86b5c', 3, '{"quality":3,"punctuality":3,"value":3}', 'Correct, mais la communication avant l’événement était compliquée.', null, null, null, 'published', now() - interval '3686400 seconds', now() - interval '3686400 seconds'),
  ('b92b41af-3513-477f-a3b0-5ac285571ce9', '1d102fb5-6c36-4019-ab25-5840919ccbbb', '523f9ced-4418-400d-9985-38b8eef15a33', '7f021bfe-27a0-4742-863e-951b96d86b5c', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '6451200 seconds', now() - interval '6451200 seconds'),
  ('f200b4b4-e6b8-4254-9a6b-ff217d053496', '28cc2c16-bc42-4952-9ad5-84db48bffa74', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '1180800 seconds', now() - interval '1180800 seconds'),
  ('01c6ed2d-013d-4ce9-8889-c0a06b005073', '7dc650f7-1759-4e6f-b2c9-c062b99484d1', '5faffc6a-66aa-4c26-8070-45b743f90438', '44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '3945600 seconds', now() - interval '3945600 seconds'),
  ('579addba-ab2f-4fde-b07c-1ea798e4afe8', 'cce53498-9196-4bf0-8cbf-a5ed02be8b3a', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', 5, '{"quality":5,"punctuality":5,"value":5}', 'Prestation exceptionnelle, nos invités en parlent encore !', null, null, null, 'published', now() - interval '1353600 seconds', now() - interval '1353600 seconds'),
  ('bf3a288b-bd39-4a0b-9c06-7e5ee8b71c05', 'c860c751-5cd0-4035-880d-16fc5b0a2107', 'f65b126c-45fb-4c84-91de-17319b415bee', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '4118400 seconds', now() - interval '4118400 seconds'),
  ('b82511f1-2839-4401-94ce-b134e0a265c7', '227b0ac7-d4a4-4df3-8145-edbaff0223e1', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '6883200 seconds', now() - interval '6883200 seconds'),
  ('feac3cb8-3306-488c-854b-86458856cffa', 'ef0e29a6-f77c-4de6-8d59-96f38cec61c4', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '9043200 seconds', now() - interval '9043200 seconds'),
  ('1c5578e3-8f3c-41f7-a249-c176a0836cbd', 'aeea7585-4f0b-41ed-ada3-b2d8c8a4454b', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', 5, '{"quality":5,"punctuality":5,"value":5}', 'Prestation exceptionnelle, nos invités en parlent encore !', null, null, null, 'published', now() - interval '11808000 seconds', now() - interval '11808000 seconds'),
  ('75b924f2-a61e-42da-aa4b-a1bfba631780', '5e88b86c-8e14-4288-a463-cd79acd2564e', '523f9ced-4418-400d-9985-38b8eef15a33', '7dfb6037-37bf-4627-8b6a-c772738e32b1', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '1180800 seconds', now() - interval '1180800 seconds'),
  ('58b1f5fd-880e-4be5-ab86-c9b08ce1d483', '4b5da3cb-a56b-4d3f-a76d-da5e12c064a5', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '7dfb6037-37bf-4627-8b6a-c772738e32b1', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '3945600 seconds', now() - interval '3945600 seconds'),
  ('4daa2044-c2c9-4420-998a-4671f1099466', 'e3be58fa-b2a3-4d62-bbe3-7aa7cfaabd88', '5faffc6a-66aa-4c26-8070-45b743f90438', '7dfb6037-37bf-4627-8b6a-c772738e32b1', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '6710400 seconds', now() - interval '6710400 seconds'),
  ('a16aa37f-ecb5-4c6b-962e-c3129903b679', '43563279-7195-42a9-a62d-14dce286fc2f', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '7dfb6037-37bf-4627-8b6a-c772738e32b1', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '9475200 seconds', now() - interval '9475200 seconds'),
  ('91cf7e1e-f208-4f3e-a460-104b2ff7a2dc', 'e1c812a0-570f-4814-9da6-63cd315ed102', 'f65b126c-45fb-4c84-91de-17319b415bee', '496974f6-bfbb-4666-8226-81b3c673ecd4', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '1526400 seconds', now() - interval '1526400 seconds'),
  ('6fc5adc9-a46b-41c9-8d1c-77ac14c7f45f', '454ebcef-2d90-4fcb-af17-b6c213256789', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '496974f6-bfbb-4666-8226-81b3c673ecd4', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '3686400 seconds', now() - interval '3686400 seconds'),
  ('c88b0c30-27bf-4c34-b55d-c05d2dd34172', '0c87ee8e-1b87-459e-8dd5-3fbb49adf7ec', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '496974f6-bfbb-4666-8226-81b3c673ecd4', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '6451200 seconds', now() - interval '6451200 seconds'),
  ('7e54ec81-00c2-425d-8830-58fcf6be8457', 'ed4bb943-2be2-481b-9a2e-52365a9932bd', '90dc4445-7cd1-4c65-8972-13780e0baccb', '496974f6-bfbb-4666-8226-81b3c673ecd4', 5, '{"quality":5,"punctuality":5,"value":5}', 'Prestation exceptionnelle, nos invités en parlent encore !', null, null, null, 'published', now() - interval '9216000 seconds', now() - interval '9216000 seconds'),
  ('74a51208-10be-44b8-8ce2-e7edf0f6ba4a', '03e708d2-d2b5-472e-a230-327f7478dd80', '523f9ced-4418-400d-9985-38b8eef15a33', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '1267200 seconds', now() - interval '1267200 seconds'),
  ('a2d56373-800e-43e3-92da-fcfe175a33cd', 'ec86f951-2475-4495-8cb3-41f49ab82bc7', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '4032000 seconds', now() - interval '4032000 seconds'),
  ('b54b0c42-fbd5-4116-8aab-cdc7e29bedd0', 'f10b6698-5f2f-4cd0-bd30-1705426c95fa', '5faffc6a-66aa-4c26-8070-45b743f90438', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '6796800 seconds', now() - interval '6796800 seconds'),
  ('1f01844d-cace-4bd9-ba6c-d1f806a5c9d3', 'a3896b5f-90ae-42e7-8e13-53d253197c79', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '9561600 seconds', now() - interval '9561600 seconds'),
  ('39206554-ae88-4d84-afa3-6b990c34b6f6', '3b27f17e-000e-4b0a-9c44-a10bea0d68dc', 'f65b126c-45fb-4c84-91de-17319b415bee', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '11721600 seconds', now() - interval '11721600 seconds'),
  ('92b62e4f-75f2-4a2f-bfdf-315a59ec3ac9', 'ce23125d-dc33-49f1-a36b-5a7046f79a83', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '1094400 seconds', now() - interval '1094400 seconds'),
  ('9bfe50ee-1adb-4512-a138-f7939074cb2c', '8396bb24-7261-423c-916e-d731ab1f5a66', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '3859200 seconds', now() - interval '3859200 seconds'),
  ('81dfc159-bb69-4bf5-8c57-1d44294dcf6f', '9cf2c13b-e90d-4c83-ae22-fdee4902a195', '90dc4445-7cd1-4c65-8972-13780e0baccb', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '6624000 seconds', now() - interval '6624000 seconds'),
  ('52c5e580-f02f-47b0-8195-60957825a442', '5feabcaa-c51f-4f36-9d95-5c3702ffcc38', '523f9ced-4418-400d-9985-38b8eef15a33', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '1353600 seconds', now() - interval '1353600 seconds'),
  ('1a272f32-9384-45c2-9f50-52377b91a600', '9d0a22fc-e217-4100-9250-8fe1437454de', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '4118400 seconds', now() - interval '4118400 seconds'),
  ('c0c38323-4900-479f-afdd-f3ee61b1fb3d', 'f82dd355-9af8-46c5-806e-5160461f2a9b', '5faffc6a-66aa-4c26-8070-45b743f90438', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '6883200 seconds', now() - interval '6883200 seconds'),
  ('a31a46f8-1679-4874-aefd-471d49855e7a', 'c6d69736-e0a8-451e-ba52-747b81d743d4', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '9043200 seconds', now() - interval '9043200 seconds'),
  ('5c931c31-9325-4e09-86bb-fe6ca1d0f447', 'd89a4c97-f2b1-4f4b-9b94-eb82d1cab4b1', 'f65b126c-45fb-4c84-91de-17319b415bee', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '1094400 seconds', now() - interval '1094400 seconds'),
  ('363d885e-12d3-43c6-907c-3283f126315c', 'e6e9a230-754a-4fec-b16b-7535dac09d12', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '3859200 seconds', now() - interval '3859200 seconds'),
  ('45d8adbf-ea9b-4bd3-8587-480a5a3244f9', '8e2443c9-d686-4861-a9b5-6f6449ce4d7f', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '6624000 seconds', now() - interval '6624000 seconds'),
  ('f2182a84-8b4f-4ae8-8bb6-ad09b23822e6', '82526fca-7f89-47ba-9b9c-252f87d230d8', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'e58e232e-8a11-46da-a7a9-fb13007b798c', 5, '{"quality":5,"punctuality":5,"value":5}', 'Prestation exceptionnelle, nos invités en parlent encore !', null, null, null, 'published', now() - interval '1353600 seconds', now() - interval '1353600 seconds'),
  ('fd20003d-68b3-4d4d-84bb-b2284e106303', '457bdddb-b5fd-4dd7-b84c-04a6ab68fbb5', '523f9ced-4418-400d-9985-38b8eef15a33', 'e58e232e-8a11-46da-a7a9-fb13007b798c', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '4118400 seconds', now() - interval '4118400 seconds'),
  ('0861e40a-94d8-4f1a-a3eb-287f0a1894b8', '6c08b644-5335-4208-90e1-0239f1fe5686', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'e58e232e-8a11-46da-a7a9-fb13007b798c', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '6883200 seconds', now() - interval '6883200 seconds'),
  ('cb8b521b-7df5-4e37-9be9-4836501b6a15', '77108bfd-142c-416d-9a20-e798add9d9a3', '5faffc6a-66aa-4c26-8070-45b743f90438', '5c8efc6d-f2fa-4695-84a0-af403b49d953', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '1008000 seconds', now() - interval '1008000 seconds'),
  ('12689677-5e2c-4377-af7e-187ad8e37d31', '08fba33d-596e-4c91-ac0b-fed83fc4f0e3', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '5c8efc6d-f2fa-4695-84a0-af403b49d953', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '3772800 seconds', now() - interval '3772800 seconds'),
  ('bd6e7196-750f-445a-bb91-c1b388f00c54', 'fdf3cd84-1c46-4bdc-a2cc-197983e96dc6', 'f65b126c-45fb-4c84-91de-17319b415bee', '5c8efc6d-f2fa-4695-84a0-af403b49d953', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '6537600 seconds', now() - interval '6537600 seconds'),
  ('b1b27535-f72a-4581-9bdb-dd984d37f31b', '51b450bf-ffa3-4e07-bfae-39ba3bb27d59', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '5c8efc6d-f2fa-4695-84a0-af403b49d953', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '9302400 seconds', now() - interval '9302400 seconds'),
  ('b0cef2dc-01f7-4a0c-929b-f8394a8d1d5e', '42192b5e-c97a-44aa-8bc1-e2f3ef1ccb3c', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'cd487680-935b-4f20-b4eb-b2653c4ea602', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '1353600 seconds', now() - interval '1353600 seconds'),
  ('0d6ed4bb-bba5-4deb-95a6-051eb281c435', '686ebf31-21f1-4fb5-a495-60dcbdc3aaa7', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'cd487680-935b-4f20-b4eb-b2653c4ea602', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '4118400 seconds', now() - interval '4118400 seconds'),
  ('d066d02a-c0f8-40be-aa1b-a5678eeaf958', 'aef5e9f8-56b7-4b70-9c0e-afcd5918b1da', '523f9ced-4418-400d-9985-38b8eef15a33', 'cd487680-935b-4f20-b4eb-b2653c4ea602', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '6883200 seconds', now() - interval '6883200 seconds'),
  ('657a0fa9-56ff-4d65-9465-3f9c50e715ff', 'cc9f2623-aaf9-433b-a5d6-265e05a50c1d', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'cd487680-935b-4f20-b4eb-b2653c4ea602', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '9043200 seconds', now() - interval '9043200 seconds'),
  ('29da5690-91b9-45a0-8bde-8e8de1d96592', '2602d232-b3c6-434e-ba4b-c6a7f5690460', '5faffc6a-66aa-4c26-8070-45b743f90438', '19686455-8019-486d-81cd-8e100bc42ddb', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '1094400 seconds', now() - interval '1094400 seconds'),
  ('14057edf-2937-4cdf-9d4f-e182b0e02e99', '8a18ea95-3157-4f99-9259-68a0d80a41db', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '19686455-8019-486d-81cd-8e100bc42ddb', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '3859200 seconds', now() - interval '3859200 seconds'),
  ('aba404fe-73bb-4b02-bc0d-6a7b644a7c7c', '2ef53a3c-1510-4144-a43b-a721d55f6c1e', 'f65b126c-45fb-4c84-91de-17319b415bee', '19686455-8019-486d-81cd-8e100bc42ddb', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '6624000 seconds', now() - interval '6624000 seconds'),
  ('c0dace40-6077-4bfc-afaa-4955e63a8d02', '30ae208e-e4e8-49f6-b1dc-03e3895c02ac', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '1353600 seconds', now() - interval '1353600 seconds'),
  ('eff4aa19-ca49-43b1-ba6c-06049762b82f', '6974eeef-08d6-4743-b4f9-166a52d37249', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '4118400 seconds', now() - interval '4118400 seconds'),
  ('df76551a-ee24-44ca-9842-0ecf84867988', 'a24a61f4-4288-4298-9902-1ae9051bee76', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', 4, '{"quality":4,"punctuality":3,"value":4}', 'Très bien dans l’ensemble, petit retard au démarrage.', null, null, null, 'published', now() - interval '6883200 seconds', now() - interval '6883200 seconds'),
  ('5b81beeb-7ec4-4ca7-b15c-3646c79c20a5', 'b2109a6d-c2ce-4cbd-9dee-1008ff8d0153', '523f9ced-4418-400d-9985-38b8eef15a33', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '9043200 seconds', now() - interval '9043200 seconds'),
  ('67852e8c-4d45-4690-8e1c-368161ae124e', '7fc759e2-200e-4ff2-948a-fe17db832550', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '8750be94-5bf2-40f4-aa70-d3815e701036', 4, '{"quality":4,"punctuality":3,"value":4}', 'Nous sommes contents, quelques détails à améliorer.', null, null, null, 'published', now() - interval '1094400 seconds', now() - interval '1094400 seconds'),
  ('0657c325-128a-4e55-995d-83007d80014b', 'e6182593-030e-4f8f-9345-11ce10416b4d', '5faffc6a-66aa-4c26-8070-45b743f90438', '8750be94-5bf2-40f4-aa70-d3815e701036', 5, '{"quality":5,"punctuality":5,"value":5}', 'Une ambiance incroyable, exactement ce qu’on voulait.', null, null, null, 'published', now() - interval '3859200 seconds', now() - interval '3859200 seconds'),
  ('8d8c08c6-c0cb-40ee-890d-af9b41c81dc4', 'e7ceca28-2cca-4fe4-8099-2f7de9ddf1ca', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '8750be94-5bf2-40f4-aa70-d3815e701036', 4, '{"quality":4,"punctuality":3,"value":4}', 'Bonne prestation, rapport qualité-prix correct.', null, null, null, 'published', now() - interval '6624000 seconds', now() - interval '6624000 seconds'),
  ('9adc9867-19f7-41db-a101-eb22b3dddfe1', '9cacde21-f6ba-4439-82b3-134cefa5bbd7', 'f65b126c-45fb-4c84-91de-17319b415bee', 'f5892eac-ff30-4ff8-93a7-99099dd457ae', 5, '{"quality":5,"punctuality":5,"value":5}', 'Très professionnel, ponctuel et chaleureux. Je recommande à 100 %.', null, null, null, 'published', now() - interval '1353600 seconds', now() - interval '1353600 seconds'),
  ('e2b9fac8-fb16-4ee4-baf7-d0ad5f0ba30a', '13345ba6-f27e-41ee-b88f-85ebcc9a6c84', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'f5892eac-ff30-4ff8-93a7-99099dd457ae', 5, '{"quality":5,"punctuality":5,"value":5}', 'Tout était parfait, merci pour cette belle journée.', null, null, null, 'published', now() - interval '4118400 seconds', now() - interval '4118400 seconds');

alter table public.profiles enable trigger profiles_set_updated_at;
