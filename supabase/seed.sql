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

alter table public.profiles enable trigger profiles_set_updated_at;
