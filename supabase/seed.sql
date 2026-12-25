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
  account_type = 'client',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'client',
  is_admin = true,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'client',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'client',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'client',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'client',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'client',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'client',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'client',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'client',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
  created_at = now() - interval '36295200 seconds',
  updated_at = now() - interval '36295200 seconds'
where id = '5faffc6a-66aa-4c26-8070-45b743f90438';

-- user-khadija
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000', '1faf7fe0-e4c3-4ad4-969d-941563c80442', 'authenticated', 'authenticated', 'khadija.sow@example.com',
  extensions.crypt('Wenzee2026', extensions.gen_salt('bf')), now() - interval '36295200 seconds',
  '{"provider": "email", "providers": ["email"]}', '{"first_name":"Khadija"}', now() - interval '36295200 seconds', now() - interval '36295200 seconds',
  '', '', '', ''
);
insert into auth.identities (user_id, provider_id, provider, identity_data, created_at, updated_at)
values (
  '1faf7fe0-e4c3-4ad4-969d-941563c80442', '1faf7fe0-e4c3-4ad4-969d-941563c80442', 'email',
  jsonb_build_object('sub', '1faf7fe0-e4c3-4ad4-969d-941563c80442', 'email', 'khadija.sow@example.com', 'email_verified', true), now() - interval '36295200 seconds', now() - interval '36295200 seconds'
);
update public.profiles set
  last_name = 'Sow',
  phone = null,
  city = null,
  avatar_url = null,
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
  created_at = now() - interval '36295200 seconds',
  updated_at = now() - interval '36295200 seconds'
where id = '1faf7fe0-e4c3-4ad4-969d-941563c80442';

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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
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
  account_type = 'provider',
  is_admin = false,
  status = 'active',
  notification_prefs = '{"quotes":{"email":true,"push":false,"sms":false},"messages":{"email":true,"push":false,"sms":false},"bookings":{"email":true,"push":false,"sms":false},"marketing":{"email":false,"push":false,"sms":false}}',
  tutorial_pending = false,
  getting_started_pending = false,
  created_at = now() - interval '19015200 seconds',
  updated_at = now() - interval '19015200 seconds'
where id = 'ebf59100-be8b-4164-bd45-f9550c7b0242';

-- ------------------------------------------------------------ Comptes de démo

insert into public.demo_accounts (user_id, email, label, description, account_type, is_admin, position)
values ('ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'aissatou.ndiaye@example.com', 'Aïssatou, cliente', 'Prépare son mariage : des demandes en cours, une réservation confirmée, un avis à laisser.', 'client', false, 0);

insert into public.demo_accounts (user_id, email, label, description, account_type, is_admin, position)
values ('4c57866f-9825-4603-b41e-a352c0a571e9', 'saveurs-de-dakar@example.com', 'Saveurs de Dakar, prestataire', 'Mamadou, traiteur : des demandes à traiter, des devis envoyés, un agenda.', 'provider', false, 1);

insert into public.demo_accounts (user_id, email, label, description, account_type, is_admin, position)
values ('61e91c19-97ac-428d-99fe-05a4395f324f', 'admin@example.com', 'Admin', 'Nadia, modératrice : des profils à valider et des signalements à traiter.', 'client', true, 2);

insert into public.demo_accounts (user_id, email, label, description, account_type, is_admin, position)
values ('1faf7fe0-e4c3-4ad4-969d-941563c80442', 'khadija.sow@example.com', 'Khadija, nouvelle prestataire', 'Vient de créer son compte prestataire : son profil est à remplir (onboarding).', 'provider', false, 3);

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

insert into public.provider_profiles (id, user_id, display_name, slug, bio, cover_url, legal_type, siret, is_pro_verified, category_ids, cultural_origin_ids, languages, event_types, city, postal_code, lat, lng, travel_radius_km, price_from, max_bookings_per_day, cancellation_policy, status, rejection_reason, onboarding_step, rating_average, rating_count, response_time_hours, featured_until, created_at, updated_at) values
  ('4b1c53a7-bc62-4957-8c03-3bbac013d761', '4c57866f-9825-4603-b41e-a352c0a571e9', 'Saveurs de Dakar', 'saveurs-de-dakar', 'Traiteur sénégalais depuis 2015 à la Goutte d’Or. Thiéboudienne, yassa, mafé et pastels faits maison pour vos mariages, baptêmes et soirées d’entreprise. Service à table ou buffet, vaisselle fournie.', 'https://picsum.photos/seed/saveurs-de-dakar-cover/1600/600', 'company', '81234567800019', true, array['af969b47-e88c-43bb-bc5c-d21aca4502e1']::uuid[], array['3e5e4a5b-2c4a-4c5f-bbcf-4ba6ad561ab5']::uuid[], array['fr', 'wolof'], array['wedding', 'baptism', 'corporate', 'funeral'], 'Paris', '75018', 48.8925, 2.3444, 60, 45000, 2, 'moderate', 'published', null, 8, 4.8, 8, 3, null, now() - interval '34567200 seconds', now() - interval '34567200 seconds'),
  ('2511a0e5-594f-40b9-84db-e7a071b3854b', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'Compagnie Akwaba', 'compagnie-akwaba', 'Six danseurs et deux percussionnistes. Coupé-décalé, zouglou et danses traditionnelles ivoiriennes pour ouvrir le bal ou animer votre soirée.', 'https://picsum.photos/seed/compagnie-akwaba-cover/1600/600', 'association', null, false, array['2ea88b2e-1372-4852-89d4-03cbfc4b182c']::uuid[], array['0c12cacc-332b-4178-91a5-9eb149230d0e']::uuid[], array['fr'], array['wedding', 'birthday', 'corporate'], 'Saint-Denis', '93200', 48.9362, 2.3574, 50, 40000, 1, 'flexible', 'published', null, 8, 4.8, 5, 6, null, now() - interval '34135200 seconds', now() - interval '34135200 seconds'),
  ('5e9871a4-357f-4a48-82d4-bf69ba832a06', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'DJ Makossa Vibes', 'dj-makossa-vibes', 'Makossa, ndombolo, afrobeats, coupé-décalé et zouk : je fais danser toutes les générations. Sono et jeux de lumière inclus.', 'https://picsum.photos/seed/dj-makossa-vibes-cover/1600/600', 'individual', '90123456700011', true, array['ad690ce9-1aaf-43b1-92a5-eeec3cfcc99f']::uuid[], array['65686a80-d0f5-4a44-bd66-de85cdaf87c2', '90f77181-1553-4591-8537-cfec4c4867d7']::uuid[], array['fr', 'en'], array['wedding', 'birthday', 'corporate'], 'Créteil', '94000', 48.7904, 2.4556, 80, 35000, 1, 'moderate', 'published', null, 8, 4.5, 6, 2, null, now() - interval '33703200 seconds', now() - interval '33703200 seconds'),
  ('38e84880-4679-4e7c-90d8-ea25cd312b42', 'a04f5938-729a-4818-bb94-3f4d9952b17a', 'Douceurs Créoles', 'douceurs-creoles', 'Gâteaux patate, blanc-manger coco, tourments d’amour et pièces montées revisitées. Tout est fait maison à Montreuil.', 'https://picsum.photos/seed/douceurs-creoles-cover/1600/600', 'individual', null, false, array['51ef9e60-28f3-4c30-8937-01fdd5d0f362']::uuid[], array['139f7105-e05a-4d95-9dff-f89882138bab', '4e1fcb98-f720-48b0-b8d0-4d5dfcad57fa']::uuid[], array['fr', 'créole'], array['wedding', 'birthday', 'baptism'], 'Montreuil', '93100', 48.8638, 2.4485, 30, 15000, 1, 'flexible', 'published', null, 8, 4.7, 3, 12, null, now() - interval '33271200 seconds', now() - interval '33271200 seconds'),
  ('860b3a92-6ad5-441e-82f4-418f972f7fc0', '4d486a6a-1ab1-4622-be04-7537d5ab8d78', 'Awa Diallo, conférencière', 'awa-diallo-conferenciere', 'Entrepreneure et autrice. J’interviens sur l’entrepreneuriat dans la diaspora, la diversité en entreprise et le leadership au féminin.', 'https://picsum.photos/seed/awa-diallo-conferenciere-cover/1600/600', 'individual', '88765432100015', true, array['45072810-c752-4310-8036-40ed8c87d772']::uuid[], array['fb21d553-9328-4107-a7b0-2f668407182d']::uuid[], array['fr', 'en', 'bambara'], array['corporate'], 'Paris', '75011', 48.8579, 2.3806, 1000, null, 1, 'strict', 'published', null, 8, 5, 4, 24, null, now() - interval '32839200 seconds', now() - interval '32839200 seconds'),
  ('8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', 'Kinshasa Groove', 'kinshasa-groove', 'Orchestre de rumba congolaise et de soukous : 7 musiciens, chanteurs et guitaristes. Le son de Kinshasa pour vos grands événements.', 'https://picsum.photos/seed/kinshasa-groove-cover/1600/600', 'association', null, false, array['0afbeaaa-cde0-4d9e-9ea3-95878aa62c58']::uuid[], array['90f77181-1553-4591-8537-cfec4c4867d7']::uuid[], array['fr', 'lingala'], array['wedding', 'birthday', 'corporate'], 'Nanterre', '92000', 48.8924, 2.2071, 100, 120000, 1, 'moderate', 'published', null, 8, 4.5, 4, 18, null, now() - interval '32407200 seconds', now() - interval '32407200 seconds'),
  ('f25027cf-3664-45c3-b0ce-46a2c2853149', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', 'Chez Tantie Adjoua', 'chez-tantie-adjoua', 'Attiéké poisson, alloco, garba et kedjenou : la cuisine ivoirienne de Tantie, comme au maquis.', 'https://picsum.photos/seed/chez-tantie-adjoua-cover/1600/600', 'individual', '79988877700021', true, array['af969b47-e88c-43bb-bc5c-d21aca4502e1']::uuid[], array['0c12cacc-332b-4178-91a5-9eb149230d0e']::uuid[], array['fr'], array['wedding', 'birthday', 'baptism', 'funeral'], 'Bobigny', '93000', 48.9077, 2.4397, 40, 45000, 2, 'flexible', 'published', null, 8, 4.5, 6, 5, null, now() - interval '31975200 seconds', now() - interval '31975200 seconds'),
  ('7a4a6cd9-878d-4bad-8668-a814eace9daf', '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', 'Le Mafé Truck', 'le-mafe-truck', 'Notre food truck se déplace pour vos fêtes de quartier, festivals et anniversaires : mafé, yassa, brochettes et jus de gingembre.', 'https://picsum.photos/seed/le-mafe-truck-cover/1600/600', 'company', '83456789000013', true, array['d061010e-f1f9-4bba-8367-8613b9a0cf2c']::uuid[], array['fb21d553-9328-4107-a7b0-2f668407182d', '3e5e4a5b-2c4a-4c5f-bbcf-4ba6ad561ab5']::uuid[], array['fr', 'bambara'], array['birthday', 'corporate'], 'Vitry-sur-Seine', '94400', 48.7875, 2.3928, 50, 110000, 1, 'moderate', 'published', null, 8, 4, 4, 8, null, now() - interval '31543200 seconds', now() - interval '31543200 seconds'),
  ('76484c88-19c6-41b4-a64d-ad6508ce674a', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', 'Naija Kitchen Events', 'naija-kitchen-events', 'Jollof rice, suya, puff-puff and small chops. Cuisine nigériane et ghanéenne pour mariages et événements d’entreprise.', 'https://picsum.photos/seed/naija-kitchen-events-cover/1600/600', 'company', '84567891200017', true, array['af969b47-e88c-43bb-bc5c-d21aca4502e1']::uuid[], array['fd57080d-fe1b-4681-b416-908827e2ac13', '5a123111-0e7d-4749-8d42-852cc993b9e7']::uuid[], array['en', 'fr', 'yoruba'], array['wedding', 'corporate'], 'Argenteuil', '95100', 48.9472, 2.2467, 70, 36000, 1, 'strict', 'published', null, 8, 4.6, 5, 10, null, now() - interval '31111200 seconds', now() - interval '31111200 seconds'),
  ('3d6dc5ab-64de-4d6b-b042-147615abe2e5', '820db023-6998-4e97-84c3-fa3e34fbc0bd', 'Fatou Gâteaux', 'fatou-gateaux', 'Wedding cakes et number cakes aux saveurs d’Afrique : bissap, mangue, coco, baobab.', 'https://picsum.photos/seed/fatou-gateaux-cover/1600/600', 'individual', null, false, array['51ef9e60-28f3-4c30-8937-01fdd5d0f362']::uuid[], array['1114a31f-65f3-4513-8c0d-ceca47828c99']::uuid[], array['fr', 'peul'], array['wedding', 'birthday', 'baptism'], 'Sarcelles', '95200', 48.9973, 2.38, 25, 8000, 1, 'flexible', 'published', null, 8, 4.7, 3, 4, null, now() - interval '30679200 seconds', now() - interval '30679200 seconds'),
  ('35d8d91a-ee94-4f4e-8639-02ef6ed948e8', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'Ballet Djoliba', 'ballet-djoliba', 'Danseurs, djembéfolas et joueurs de doundoun : un ballet mandingue pour des entrées spectaculaires.', 'https://picsum.photos/seed/ballet-djoliba-cover/1600/600', 'association', null, false, array['2ea88b2e-1372-4852-89d4-03cbfc4b182c', '0afbeaaa-cde0-4d9e-9ea3-95878aa62c58']::uuid[], array['1114a31f-65f3-4513-8c0d-ceca47828c99', 'fb21d553-9328-4107-a7b0-2f668407182d']::uuid[], array['fr', 'soussou'], array['wedding', 'corporate'], 'Aubervilliers', '93300', 48.9146, 2.3821, 100, 30000, 1, 'moderate', 'published', null, 8, 4.7, 7, 20, null, now() - interval '30247200 seconds', now() - interval '30247200 seconds'),
  ('ab015584-2535-4d9c-93b1-d5890957ab26', 'de54f49c-e2a5-48b0-8387-51717e83421e', 'Afro Beats by Kofi', 'afro-beats-by-kofi', 'Afrobeats, amapiano et highlife. DJ résident dans plusieurs soirées parisiennes.', 'https://picsum.photos/seed/afro-beats-by-kofi-cover/1600/600', 'individual', null, false, array['ad690ce9-1aaf-43b1-92a5-eeec3cfcc99f']::uuid[], array['5a123111-0e7d-4749-8d42-852cc993b9e7', 'fd57080d-fe1b-4681-b416-908827e2ac13']::uuid[], array['en', 'fr'], array['birthday', 'corporate'], 'Paris', '75020', 48.8634, 2.3984, 40, 30000, 1, 'flexible', 'published', null, 8, 4.3, 3, 3, null, now() - interval '29815200 seconds', now() - interval '29815200 seconds'),
  ('a2a40ff0-9a4d-4718-8020-5a1587cf3a52', 'b633a928-5eb5-4144-b77b-8ebd63f7c04a', 'Zouk Love Band', 'zouk-love-band', 'Zouk, kompa et biguine en live. Quatre musiciens et une chanteuse pour vos soirées antillaises.', 'https://picsum.photos/seed/zouk-love-band-cover/1600/600', 'association', null, false, array['0afbeaaa-cde0-4d9e-9ea3-95878aa62c58']::uuid[], array['139f7105-e05a-4d95-9dff-f89882138bab']::uuid[], array['fr', 'créole'], array['wedding', 'birthday'], 'Champigny-sur-Marne', '94500', 48.8171, 2.5156, 60, 90000, 1, 'moderate', 'published', null, 8, 4.3, 3, 30, null, now() - interval '29383200 seconds', now() - interval '29383200 seconds'),
  ('410605ff-5a43-4c0b-b47b-0c72d46ae439', '4af57557-e806-4417-b4af-ec9aa6f99bd1', 'Rire au Pays', 'rire-au-pays', 'Humoriste et maître de cérémonie. Je mets l’ambiance dans vos mariages et galas avec des sketchs sur la vie de la diaspora.', 'https://picsum.photos/seed/rire-au-pays-cover/1600/600', 'individual', '85678912300019', true, array['250abc7a-92dc-4212-9470-a22f43a822e8', '9a25424d-d1df-4761-b9ce-84c0c8699033']::uuid[], array['65686a80-d0f5-4a44-bd66-de85cdaf87c2']::uuid[], array['fr'], array['wedding', 'corporate'], 'Paris', '75010', 48.8761, 2.3612, 200, 50000, 1, 'moderate', 'published', null, 8, 4.8, 4, 12, null, now() - interval '28951200 seconds', now() - interval '28951200 seconds'),
  ('2246b6df-2d9b-4fe3-81ae-6d0a68fca219', 'c5d6cfb7-6921-4307-a0ac-1dd282caf171', 'Ngozi Speaks', 'ngozi-speaks', 'Ancienne directrice marketing, je parle d’innovation, de tech en Afrique et d’inclusion. Conférences en français ou en anglais.', 'https://picsum.photos/seed/ngozi-speaks-cover/1600/600', 'company', '86789123400012', true, array['45072810-c752-4310-8036-40ed8c87d772']::uuid[], array['fd57080d-fe1b-4681-b416-908827e2ac13']::uuid[], array['en', 'fr'], array['corporate'], 'Boulogne-Billancourt', '92100', 48.8397, 2.2399, 1000, 150000, 1, 'strict', 'published', null, 8, 4.5, 2, 36, null, now() - interval '28519200 seconds', now() - interval '28519200 seconds'),
  ('96fe8b92-a1d4-46ca-a5e0-842f72c6b280', '2887120a-86b3-49de-8946-4e57cd9cb218', 'Tresses & Couronnes', 'tresses-et-couronnes', 'Coiffeuse à domicile : tresses, chignons de mariée, coiffures de cérémonie pour la mariée et ses demoiselles d’honneur.', 'https://picsum.photos/seed/tresses-et-couronnes-cover/1600/600', 'individual', null, false, array['3cdee9f7-050a-4cb7-8a50-e7eaa61e95b1']::uuid[], array['90f77181-1553-4591-8537-cfec4c4867d7', 'c7ed9142-855f-4daa-9dcc-23b73825d150']::uuid[], array['fr', 'lingala'], array['wedding', 'baptism'], 'Évry-Courcouronnes', '91000', 48.629, 2.441, 35, 6000, 3, 'flexible', 'published', null, 8, 4.8, 5, 6, null, now() - interval '28087200 seconds', now() - interval '28087200 seconds'),
  ('d5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'Glow by Aminata', 'glow-by-aminata', 'Maquilleuse spécialisée peaux noires et métisses. Mariages, shootings et soirées.', 'https://picsum.photos/seed/glow-by-aminata-cover/1600/600', 'individual', '87891234500016', true, array['c5b8a5e6-1729-4da2-96e8-43bb3621d944']::uuid[], array['3e5e4a5b-2c4a-4c5f-bbcf-4ba6ad561ab5', 'fb21d553-9328-4107-a7b0-2f668407182d']::uuid[], array['fr', 'wolof'], array['wedding', 'birthday'], 'Cergy', '95000', 49.0364, 2.0761, 50, 7000, 2, 'moderate', 'published', null, 8, 4.8, 6, 4, null, now() - interval '27655200 seconds', now() - interval '27655200 seconds'),
  ('7758d9dd-389c-4239-8716-47d80affc103', 'bf0c95d5-526f-414d-9777-4e007fc6eb9b', 'Wax & Wedding Déco', 'wax-and-wedding-deco', 'Décoration de salle aux couleurs du wax : arches fleuries, centres de table, nappes et housses de chaises.', 'https://picsum.photos/seed/wax-and-wedding-deco-cover/1600/600', 'company', '88912345600014', true, array['5ddf049a-4181-4db2-aa79-d4c713c5c828']::uuid[], array['799115dc-8151-4b94-a5d3-b2413952ab1e', '187dc0ff-12f6-4417-9f40-b32a0b86a019']::uuid[], array['fr', 'fon'], array['wedding', 'birthday', 'baptism'], 'Massy', '91300', 48.7309, 2.2713, 80, 35000, 1, 'strict', 'published', null, 8, 4.5, 4, 14, null, now() - interval '27223200 seconds', now() - interval '27223200 seconds'),
  ('7f021bfe-27a0-4742-863e-951b96d86b5c', 'ebd69786-9801-40ae-bbac-a933d7efa664', 'Boubou Prestige', 'boubou-prestige', 'Location de grands boubous, de bazins brodés et de tenues assorties pour toute la famille.', 'https://picsum.photos/seed/boubou-prestige-cover/1600/600', 'company', '89123456700018', false, array['6fc7bdb7-9507-4523-b4e3-cdba8be8f071']::uuid[], array['3e5e4a5b-2c4a-4c5f-bbcf-4ba6ad561ab5', '1114a31f-65f3-4513-8c0d-ceca47828c99', 'fb21d553-9328-4107-a7b0-2f668407182d']::uuid[], array['fr', 'wolof', 'peul'], array['wedding', 'baptism', 'funeral'], 'Pantin', '93500', 48.8944, 2.4093, 30, 9000, 5, 'moderate', 'published', null, 8, 4, 3, 9, null, now() - interval '26791200 seconds', now() - interval '26791200 seconds'),
  ('44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', '1c26710a-417f-400a-9765-66878c515578', 'Comores Saveurs', 'comores-saveurs', 'Pilaou, mataba et madaba : la cuisine des grands mariages comoriens, pour toutes vos fêtes.', 'https://picsum.photos/seed/comores-saveurs-cover/1600/600', 'individual', null, false, array['af969b47-e88c-43bb-bc5c-d21aca4502e1']::uuid[], array['4e9a1df8-e4d2-414c-8b0e-b13d54d087ba']::uuid[], array['fr', 'shikomori'], array['wedding', 'baptism'], 'Ivry-sur-Seine', '94200', 48.8156, 2.3849, 30, 100000, 1, 'flexible', 'published', null, 8, 4.5, 2, 16, null, now() - interval '26359200 seconds', now() - interval '26359200 seconds'),
  ('c612b582-f7bd-4cf2-b115-4ad7d62d2f10', '104691da-0cdb-453e-ae52-f97f661f3708', 'Yaoundé Grill', 'yaounde-grill', 'Poisson braisé, soya, ndolé et miondo. Grillades camerounaises sur place pour vos événements en plein air.', 'https://picsum.photos/seed/yaounde-grill-cover/1600/600', 'company', '90234567800012', true, array['af969b47-e88c-43bb-bc5c-d21aca4502e1', 'd061010e-f1f9-4bba-8367-8613b9a0cf2c']::uuid[], array['65686a80-d0f5-4a44-bd66-de85cdaf87c2']::uuid[], array['fr', 'en'], array['birthday', 'corporate'], 'Noisy-le-Grand', '93160', 48.8487, 2.5526, 60, 72000, 1, 'moderate', 'published', null, 8, 4.8, 5, 7, null, now() - interval '25927200 seconds', now() - interval '25927200 seconds'),
  ('7dfb6037-37bf-4627-8b6a-c772738e32b1', '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', 'MC Lionel Ambiance', 'mc-lionel-ambiance', 'Animateur de mariages et d’anniversaires : jeux, discours, ambiance garantie du début à la fin.', 'https://picsum.photos/seed/mc-lionel-ambiance-cover/1600/600', 'individual', null, false, array['9a25424d-d1df-4761-b9ce-84c0c8699033']::uuid[], array['799115dc-8151-4b94-a5d3-b2413952ab1e']::uuid[], array['fr'], array['wedding', 'birthday'], 'Meaux', '77100', 48.9601, 2.8788, 120, 30000, 1, 'flexible', 'published', null, 8, 4.3, 4, 2, null, now() - interval '25495200 seconds', now() - interval '25495200 seconds'),
  ('496974f6-bfbb-4666-8226-81b3c673ecd4', '662aff1e-22e9-4012-9773-bfeb548c363c', 'Jour J by Mariama', 'jour-j-by-mariama', 'Wedding planner spécialisée dans les mariages mixtes et traditionnels (dot, mariage civil, cérémonie laïque). Je coordonne les prestataires et je gère le jour J pour que vous profitiez.', 'https://picsum.photos/seed/jour-j-by-mariama-cover/1600/600', 'company', '90123456700011', true, array['b8c264a3-737f-44a7-9140-64160677bb3d', 'f5fee220-0d64-4678-83fe-e17ddbbdad22']::uuid[], array['1114a31f-65f3-4513-8c0d-ceca47828c99', '3e5e4a5b-2c4a-4c5f-bbcf-4ba6ad561ab5']::uuid[], array['fr', 'peul', 'en'], array['wedding'], 'Paris', '75011', 48.8589, 2.3794, 150, 90000, 1, 'strict', 'published', null, 8, 4.5, 4, 6, null, now() - interval '25063200 seconds', now() - interval '25063200 seconds'),
  ('9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', '9f7ac825-48f9-4331-bd25-11b062eda50b', 'Salle Les Baobabs', 'salle-les-baobabs', 'Salle de réception de 350 places avec cuisine équipée, parking et piste de danse. Traiteur libre, location de tables, chaises et housses sur place.', 'https://picsum.photos/seed/salle-les-baobabs-cover/1600/600', 'company', '90234567800012', true, array['66107682-81b1-48d6-a81f-41474def7050', '68589f92-b9fe-46e2-862b-271fc1332300']::uuid[], array['fb21d553-9328-4107-a7b0-2f668407182d']::uuid[], array['fr', 'bambara'], array['wedding', 'birthday', 'baptism', 'corporate'], 'Bondy', '93140', 48.9022, 2.4828, 0, 30000, 1, 'strict', 'published', null, 8, 4.2, 5, 12, null, now() - interval '24631200 seconds', now() - interval '24631200 seconds'),
  ('73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', '68415482-c9dc-449a-9a2a-60bf6e70e550', 'Bissap Bar', 'bissap-bar-cocktails', 'Bar à cocktails mobile : bissap, gingembre, ti-punch et créations sans alcool. Barmans en tenue, bar lumineux fourni.', 'https://picsum.photos/seed/bissap-bar-cocktails-cover/1600/600', 'individual', null, false, array['b82536f6-d2db-4cf2-8cc0-3a3391709a54']::uuid[], array['5a123111-0e7d-4749-8d42-852cc993b9e7', '139f7105-e05a-4d95-9dff-f89882138bab']::uuid[], array['fr', 'en'], array['wedding', 'birthday', 'corporate'], 'Montreuil', '93100', 48.8638, 2.4485, 60, 48000, 1, 'moderate', 'published', null, 8, 4.3, 3, 4, null, now() - interval '24199200 seconds', now() - interval '24199200 seconds'),
  ('acf3ccdf-fc02-43ff-90d2-4722960dae19', '46244707-af68-4dfb-a29f-c45a13288481', 'Couture Wax Kadiatou', 'couture-wax-kadiatou', 'Couturière au Château-Rouge : robes de mariée en wax et bazin, tenues assorties pour le cortège, vente de tissus au mètre.', 'https://picsum.photos/seed/couture-wax-kadiatou-cover/1600/600', 'individual', '90345678900013', true, array['9788b8d2-290a-497a-a5ca-cdbf3e83c5c0', 'da036721-ca5c-416d-a8d2-e4ec841f2037', '865afc33-9818-40db-a0c8-cc3690502ded']::uuid[], array['1114a31f-65f3-4513-8c0d-ceca47828c99', '0c12cacc-332b-4178-91a5-9eb149230d0e']::uuid[], array['fr', 'soussou'], array['wedding', 'baptism'], 'Paris', '75018', 48.8867, 2.3497, 30, 65000, 1, 'moderate', 'published', null, 8, 4.3, 4, 24, null, now() - interval '23767200 seconds', now() - interval '23767200 seconds'),
  ('a2c7f723-f9df-49b3-bb44-f9a68e48723d', '3f6015cb-146b-4e97-a185-a2be31860605', 'Perles de Saba', 'perles-de-saba', 'Parures de perles de corail, bijoux de mariée et accessoires de cérémonie (éventails, coiffes, cannes).', 'https://picsum.photos/seed/perles-de-saba-cover/1600/600', 'individual', null, false, array['d25027f9-6655-4265-a8d6-86bc58eb9a6f', 'f69282e0-8382-4fec-96a2-cc4dcaca35c2']::uuid[], array['fd57080d-fe1b-4681-b416-908827e2ac13', '5a123111-0e7d-4749-8d42-852cc993b9e7']::uuid[], array['fr', 'en'], array['wedding'], 'Saint-Denis', '93200', 48.9362, 2.3574, 40, 18000, 1, 'flexible', 'published', null, 8, 4.3, 3, 8, null, now() - interval '23335200 seconds', now() - interval '23335200 seconds'),
  ('e58e232e-8a11-46da-a7a9-fb13007b798c', '8df955a6-2843-412e-9b19-4fbb3f8810c4', 'Fleurs d’Abidjan', 'fleurs-d-abidjan', 'Fleuriste événementielle : arches florales, centres de table, bouquets de mariée, drapés et éclairage d’ambiance.', 'https://picsum.photos/seed/fleurs-d-abidjan-cover/1600/600', 'company', '90456789000014', true, array['2f5a2740-a04e-4304-8603-dced7e731122', '2660445f-61ee-495f-9d9e-683af3376e99']::uuid[], array['0c12cacc-332b-4178-91a5-9eb149230d0e']::uuid[], array['fr'], array['wedding', 'baptism', 'funeral'], 'Rungis', '94150', 48.7469, 2.3494, 80, 45000, 1, 'moderate', 'published', null, 8, 4.3, 3, 5, null, now() - interval '22903200 seconds', now() - interval '22903200 seconds'),
  ('5c8efc6d-f2fa-4695-84a0-af403b49d953', '824ae2b5-099a-4361-a0a4-1358deb086bb', 'Gélé & Glam', 'gele-and-glam', 'Attache de gélé et de moussor pour la mariée, les mamans et le cortège. Henné traditionnel pour les cérémonies.', 'https://picsum.photos/seed/gele-and-glam-cover/1600/600', 'individual', null, false, array['b3f0fa29-f1ab-4575-8ae1-07dce928693f', 'cd01eeb1-cf07-4329-a4a2-783cd13c8447']::uuid[], array['fd57080d-fe1b-4681-b416-908827e2ac13', '3e5e4a5b-2c4a-4c5f-bbcf-4ba6ad561ab5']::uuid[], array['fr', 'en', 'yoruba'], array['wedding', 'baptism'], 'Évry-Courcouronnes', '91000', 48.6295, 2.4417, 50, 3500, 1, 'flexible', 'published', null, 8, 4.3, 4, 3, null, now() - interval '22471200 seconds', now() - interval '22471200 seconds'),
  ('cd487680-935b-4f20-b4eb-b2653c4ea602', 'fdb12d58-5e50-41fc-a781-042db45eebda', 'Studio Sankofa', 'studio-sankofa', 'Photo et vidéo de mariages afro : préparatifs, dot, cérémonie et soirée. Film souvenir de 10 minutes et galerie en ligne.', 'https://picsum.photos/seed/studio-sankofa-cover/1600/600', 'company', '90567890100015', true, array['48a99316-7e06-456a-9aed-4eebb0f3d6d4', 'ab85c6c1-7ffc-4649-b63c-306cb8595a77']::uuid[], array['65686a80-d0f5-4a44-bd66-de85cdaf87c2', '90f77181-1553-4591-8537-cfec4c4867d7']::uuid[], array['fr', 'en', 'lingala'], array['wedding', 'baptism', 'birthday'], 'Paris', '75020', 48.8646, 2.3984, 200, 140000, 1, 'strict', 'published', null, 8, 4.5, 4, 6, null, now() - interval '22039200 seconds', now() - interval '22039200 seconds'),
  ('19686455-8019-486d-81cd-8e100bc42ddb', 'e6b7346d-23d1-49a1-8f41-5a1884013253', 'Selfie Box Ambiance', 'selfie-box-ambiance', 'Photobooth avec impressions illimitées et accessoires en wax. Vidéos courtes pour vos réseaux sociaux le soir même.', 'https://picsum.photos/seed/selfie-box-ambiance-cover/1600/600', 'individual', null, false, array['4bce597f-62c9-43ef-ae80-2882756445f9', '310c50b0-479b-4b4c-b0e8-30fde3592232']::uuid[], array['139f7105-e05a-4d95-9dff-f89882138bab', '4e1fcb98-f720-48b0-b8d0-4d5dfcad57fa']::uuid[], array['fr', 'créole'], '{}'::text[], 'Argenteuil', '95100', 48.9472, 2.2467, 70, 39000, 1, 'flexible', 'published', null, 8, 4.3, 3, 4, null, now() - interval '21607200 seconds', now() - interval '21607200 seconds'),
  ('b0fe3461-135b-4b2d-95cd-367c79d20a57', 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', 'Akwaaba Services', 'equipe-akwaaba-services', 'Hôtes, hôtesses, serveurs et agents de sécurité diplômés pour mariages et galas. Mise en place et rangement de la salle.', 'https://picsum.photos/seed/equipe-akwaaba-services-cover/1600/600', 'company', '90678901200016', true, array['362d9e7f-c001-49c3-bbbe-0b228688f359', '46f922a5-280e-48b5-b4e4-0c400bc6660b', '1c16c081-43f2-47f1-a438-d35487501e37']::uuid[], array['c7ed9142-855f-4daa-9dcc-23b73825d150', '90f77181-1553-4591-8537-cfec4c4867d7']::uuid[], array['fr', 'lingala'], array['wedding', 'corporate'], 'Bobigny', '93000', 48.9075, 2.4398, 100, 18000, 1, 'moderate', 'published', null, 8, 4.3, 4, 8, null, now() - interval '21175200 seconds', now() - interval '21175200 seconds'),
  ('8750be94-5bf2-40f4-aa70-d3815e701036', 'b37df0cc-6d50-4e90-aa12-8209ee43478e', 'Prestige Cars Mariage', 'prestige-cars-mariage', 'Voitures de mariage avec chauffeur (berlines, cabriolets, vans pour le cortège) et navettes pour les invités.', 'https://picsum.photos/seed/prestige-cars-mariage-cover/1600/600', 'company', '90789012300017', false, array['2ff92284-8993-4a0c-ab5b-0269cb2b83e6']::uuid[], array['fb21d553-9328-4107-a7b0-2f668407182d']::uuid[], array['fr', 'bambara'], array['wedding'], 'Torcy', '77200', 48.8502, 2.6508, 100, 35000, 1, 'moderate', 'published', null, 8, 4.3, 3, 6, null, now() - interval '20743200 seconds', now() - interval '20743200 seconds'),
  ('cca72e56-9626-43e2-b6d2-32c390185874', 'ec5c348e-195f-468e-9c44-7aab322b89ac', 'Kompa Vibes Haïti', 'kompa-vibes-haiti', 'Groupe de kompa haïtien : cinq musiciens pour vos mariages et soirées.', 'https://picsum.photos/seed/kompa-vibes-haiti-cover/1600/600', 'association', null, false, array['0afbeaaa-cde0-4d9e-9ea3-95878aa62c58']::uuid[], array['4e1fcb98-f720-48b0-b8d0-4d5dfcad57fa']::uuid[], array['fr', 'créole'], array['wedding', 'birthday'], 'Sarcelles', '95200', 48.9955, 2.3792, 80, 100000, 1, 'moderate', 'pending_review', null, 8, 0, 0, null, null, now() - interval '20311200 seconds', now() - interval '20311200 seconds'),
  ('04cd0519-4090-49ed-add5-0d4c0f8fba2f', '478765c1-cde2-4291-a974-2684b8b8fa17', 'Togo Traiteur Express', 'togo-traiteur-express', 'Fufu, akoumé et sauce gombo livrés pour vos fêtes.', 'https://picsum.photos/seed/togo-traiteur-express-cover/1600/600', 'individual', null, false, array['af969b47-e88c-43bb-bc5c-d21aca4502e1']::uuid[], array['187dc0ff-12f6-4417-9f40-b32a0b86a019']::uuid[], array['fr', 'ewe'], array['birthday', 'funeral'], 'Versailles', '78000', 48.8049, 2.1204, 40, 57000, 1, 'flexible', 'changes_requested', 'Merci d’ajouter des photos de vos plats : celles envoyées sont floues.', 8, 0, 0, null, null, now() - interval '19879200 seconds', now() - interval '19879200 seconds'),
  ('f5892eac-ff30-4ff8-93a7-99099dd457ae', 'c4c776a4-9bff-4134-ab55-389150e32bc6', 'Atelier Kente', 'atelier-kente', 'Location de tenues en kente tissé main. Pause pendant l’hiver.', 'https://picsum.photos/seed/atelier-kente-cover/1600/600', 'individual', null, false, array['6fc7bdb7-9507-4523-b4e3-cdba8be8f071']::uuid[], array['5a123111-0e7d-4749-8d42-852cc993b9e7']::uuid[], array['en', 'fr'], '{}'::text[], 'Paris', '75019', 48.8566, 2.3522, 20, 12000, 1, 'moderate', 'paused', null, 8, 5, 2, null, null, now() - interval '19447200 seconds', now() - interval '19447200 seconds'),
  ('64590a98-ba51-41f8-a1c6-36ddceaaf21a', 'ebf59100-be8b-4164-bd45-f9550c7b0242', 'Saveurs du Bénin', 'saveurs-du-benin', '', null, 'individual', null, false, '{}'::uuid[], array['799115dc-8151-4b94-a5d3-b2413952ab1e']::uuid[], array['fr'], '{}'::text[], '', '', 48.8566, 2.3522, 30, null, 1, 'flexible', 'draft', null, 2, 0, 0, null, null, now() - interval '19015200 seconds', now() - interval '19015200 seconds');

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

-- ------------------------------------------------------------ Demandes et messagerie (S5)

insert into public.quote_requests (id, client_id, provider_id, offering_id, client_type, event_type, event_date, event_city, event_postal_code, guest_count, budget_min, budget_max, message, status, decline_reason, expires_at, created_at, updated_at) values
  ('8b409e39-bc40-4cad-b86f-087c15736caf', 'f65b126c-45fb-4c84-91de-17319b415bee', '4b1c53a7-bc62-4957-8c03-3bbac013d761', null, 'individual', 'birthday', current_date - 16, 'Paris', '75018', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4676400 seconds', now() - interval '5281200 seconds', now() - interval '5281200 seconds'),
  ('2ba8c4ba-64b1-48a6-baea-7d4702972e08', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '4b1c53a7-bc62-4957-8c03-3bbac013d761', null, 'individual', 'baptism', current_date - 48, 'Paris', '75018', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7441200 seconds', now() - interval '8046000 seconds', now() - interval '8046000 seconds'),
  ('93480f8b-41d9-48b3-8319-ac7e45acd525', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '4b1c53a7-bc62-4957-8c03-3bbac013d761', null, 'individual', 'corporate', current_date - 80, 'Paris', '75018', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10206000 seconds', now() - interval '10810800 seconds', now() - interval '10810800 seconds'),
  ('a673242c-c444-42d4-9fe2-1b19dfbec6ce', '90dc4445-7cd1-4c65-8972-13780e0baccb', '4b1c53a7-bc62-4957-8c03-3bbac013d761', null, 'individual', 'other', current_date - 112, 'Paris', '75018', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '12970800 seconds', now() - interval '13575600 seconds', now() - interval '13575600 seconds'),
  ('f6d4e145-deca-4d69-aaab-8178fb90b5cb', '523f9ced-4418-400d-9985-38b8eef15a33', '4b1c53a7-bc62-4957-8c03-3bbac013d761', null, 'individual', 'wedding', current_date - 144, 'Paris', '75018', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '15735600 seconds', now() - interval '16340400 seconds', now() - interval '16340400 seconds'),
  ('36f89566-1fd9-4822-9177-a713bfd8d244', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '4b1c53a7-bc62-4957-8c03-3bbac013d761', null, 'individual', 'birthday', current_date - 176, 'Paris', '75018', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '18500400 seconds', now() - interval '19105200 seconds', now() - interval '19105200 seconds'),
  ('6a657687-12a0-47ff-b01d-e0da31ee9461', '5faffc6a-66aa-4c26-8070-45b743f90438', '4b1c53a7-bc62-4957-8c03-3bbac013d761', null, 'individual', 'baptism', current_date - 201, 'Paris', '75018', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '20660400 seconds', now() - interval '21265200 seconds', now() - interval '21265200 seconds'),
  ('0b9303e8-8a2b-4c40-b1d4-1015dd1c578a', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '4b1c53a7-bc62-4957-8c03-3bbac013d761', null, 'individual', 'corporate', current_date - 233, 'Paris', '75018', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '23425200 seconds', now() - interval '24030000 seconds', now() - interval '24030000 seconds'),
  ('c07117e1-430c-4205-bc95-ccc4e2e42197', 'f65b126c-45fb-4c84-91de-17319b415bee', '2511a0e5-594f-40b9-84db-e7a071b3854b', null, 'individual', 'other', current_date - 17, 'Saint-Denis', '93200', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4762800 seconds', now() - interval '5367600 seconds', now() - interval '5367600 seconds'),
  ('16c966d1-399d-49f9-8b51-c79ceed98207', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '2511a0e5-594f-40b9-84db-e7a071b3854b', null, 'individual', 'wedding', current_date - 49, 'Saint-Denis', '93200', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7527600 seconds', now() - interval '8132400 seconds', now() - interval '8132400 seconds'),
  ('1b4dd418-6fad-45a4-82cb-168d968dec3a', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '2511a0e5-594f-40b9-84db-e7a071b3854b', null, 'individual', 'birthday', current_date - 81, 'Saint-Denis', '93200', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10292400 seconds', now() - interval '10897200 seconds', now() - interval '10897200 seconds'),
  ('178e26c3-45f1-454f-8c92-8d1eaeba88fd', '90dc4445-7cd1-4c65-8972-13780e0baccb', '2511a0e5-594f-40b9-84db-e7a071b3854b', null, 'individual', 'baptism', current_date - 113, 'Saint-Denis', '93200', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '13057200 seconds', now() - interval '13662000 seconds', now() - interval '13662000 seconds'),
  ('2e297652-62f1-45b2-a108-2d67c89a33c0', '523f9ced-4418-400d-9985-38b8eef15a33', '2511a0e5-594f-40b9-84db-e7a071b3854b', null, 'individual', 'corporate', current_date - 145, 'Saint-Denis', '93200', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '15822000 seconds', now() - interval '16426800 seconds', now() - interval '16426800 seconds'),
  ('f8657fdd-05b1-427d-92c8-65989b18f0c3', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '5e9871a4-357f-4a48-82d4-bf69ba832a06', null, 'individual', 'other', current_date - 15, 'Créteil', '94000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4590000 seconds', now() - interval '5194800 seconds', now() - interval '5194800 seconds'),
  ('add928a4-856b-4858-8988-8039ff40b0a6', '5faffc6a-66aa-4c26-8070-45b743f90438', '5e9871a4-357f-4a48-82d4-bf69ba832a06', null, 'individual', 'wedding', current_date - 47, 'Créteil', '94000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7354800 seconds', now() - interval '7959600 seconds', now() - interval '7959600 seconds'),
  ('cdcbd8df-4bb9-4d03-a66a-a07aa73ad2b9', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '5e9871a4-357f-4a48-82d4-bf69ba832a06', null, 'individual', 'birthday', current_date - 79, 'Créteil', '94000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10119600 seconds', now() - interval '10724400 seconds', now() - interval '10724400 seconds'),
  ('656a5efe-27cb-4fb6-b27e-49b33e2ebf1c', 'f65b126c-45fb-4c84-91de-17319b415bee', '5e9871a4-357f-4a48-82d4-bf69ba832a06', null, 'individual', 'baptism', current_date - 111, 'Créteil', '94000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '12884400 seconds', now() - interval '13489200 seconds', now() - interval '13489200 seconds'),
  ('1f4069a9-3edf-4a71-a25c-ed6422ff109f', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '5e9871a4-357f-4a48-82d4-bf69ba832a06', null, 'individual', 'corporate', current_date - 143, 'Créteil', '94000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '15649200 seconds', now() - interval '16254000 seconds', now() - interval '16254000 seconds'),
  ('e3a0b090-d50d-42bc-aa12-f3353c0a5db2', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '5e9871a4-357f-4a48-82d4-bf69ba832a06', null, 'individual', 'other', current_date - 175, 'Créteil', '94000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '18414000 seconds', now() - interval '19018800 seconds', now() - interval '19018800 seconds'),
  ('51b59950-e01c-46e8-9827-dbf5aa1f4672', '90dc4445-7cd1-4c65-8972-13780e0baccb', '38e84880-4679-4e7c-90d8-ea25cd312b42', null, 'individual', 'wedding', current_date - 21, 'Montreuil', '93100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '5108400 seconds', now() - interval '5713200 seconds', now() - interval '5713200 seconds'),
  ('8d555269-bd81-494d-9071-d6249113f95f', '523f9ced-4418-400d-9985-38b8eef15a33', '38e84880-4679-4e7c-90d8-ea25cd312b42', null, 'individual', 'birthday', current_date - 46, 'Montreuil', '93100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7268400 seconds', now() - interval '7873200 seconds', now() - interval '7873200 seconds'),
  ('f84212ea-67a0-4fc6-8258-8befc5360b38', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '38e84880-4679-4e7c-90d8-ea25cd312b42', null, 'individual', 'baptism', current_date - 78, 'Montreuil', '93100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10033200 seconds', now() - interval '10638000 seconds', now() - interval '10638000 seconds'),
  ('354a177b-3f69-47d3-9f08-6b660b38e095', '5faffc6a-66aa-4c26-8070-45b743f90438', '860b3a92-6ad5-441e-82f4-418f972f7fc0', null, 'individual', 'corporate', current_date - 17, 'Paris', '75011', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4762800 seconds', now() - interval '5367600 seconds', now() - interval '5367600 seconds'),
  ('d8aa359c-6b46-4474-b90c-f6a1826f86be', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '860b3a92-6ad5-441e-82f4-418f972f7fc0', null, 'individual', 'other', current_date - 49, 'Paris', '75011', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7527600 seconds', now() - interval '8132400 seconds', now() - interval '8132400 seconds'),
  ('d98db7f5-e7f2-4a09-a72a-b8209381157b', 'f65b126c-45fb-4c84-91de-17319b415bee', '860b3a92-6ad5-441e-82f4-418f972f7fc0', null, 'individual', 'wedding', current_date - 81, 'Paris', '75011', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10292400 seconds', now() - interval '10897200 seconds', now() - interval '10897200 seconds'),
  ('e549b456-e851-41c2-a10e-db3b4aa44434', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '860b3a92-6ad5-441e-82f4-418f972f7fc0', null, 'individual', 'birthday', current_date - 113, 'Paris', '75011', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '13057200 seconds', now() - interval '13662000 seconds', now() - interval '13662000 seconds'),
  ('3a43d937-9dce-439f-8251-5242bb78ce91', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', null, 'individual', 'baptism', current_date - 21, 'Nanterre', '92000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '5108400 seconds', now() - interval '5713200 seconds', now() - interval '5713200 seconds'),
  ('8962bcd8-0650-4c60-b0df-ff4d04a2d4fa', '90dc4445-7cd1-4c65-8972-13780e0baccb', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', null, 'individual', 'corporate', current_date - 46, 'Nanterre', '92000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7268400 seconds', now() - interval '7873200 seconds', now() - interval '7873200 seconds'),
  ('84de4f91-cb95-4425-b966-b05c5cee6ac7', '523f9ced-4418-400d-9985-38b8eef15a33', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', null, 'individual', 'other', current_date - 78, 'Nanterre', '92000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10033200 seconds', now() - interval '10638000 seconds', now() - interval '10638000 seconds'),
  ('def89307-d4db-4fe3-a888-eb9a00e66da1', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', null, 'individual', 'wedding', current_date - 110, 'Nanterre', '92000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '12798000 seconds', now() - interval '13402800 seconds', now() - interval '13402800 seconds'),
  ('ab8bb1e6-50a2-4d16-89e2-b1d38ed0ab84', '5faffc6a-66aa-4c26-8070-45b743f90438', 'f25027cf-3664-45c3-b0ce-46a2c2853149', null, 'individual', 'birthday', current_date - 18, 'Bobigny', '93000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4849200 seconds', now() - interval '5454000 seconds', now() - interval '5454000 seconds'),
  ('6b67fdc5-558f-4e5d-a316-8c38ca888f0b', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'f25027cf-3664-45c3-b0ce-46a2c2853149', null, 'individual', 'baptism', current_date - 50, 'Bobigny', '93000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7614000 seconds', now() - interval '8218800 seconds', now() - interval '8218800 seconds'),
  ('1b0640ac-658c-40b8-984d-25d9aeb6a00e', 'f65b126c-45fb-4c84-91de-17319b415bee', 'f25027cf-3664-45c3-b0ce-46a2c2853149', null, 'individual', 'corporate', current_date - 82, 'Bobigny', '93000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10378800 seconds', now() - interval '10983600 seconds', now() - interval '10983600 seconds'),
  ('07db2c0b-cac0-462f-bb84-b73e14a4ae65', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'f25027cf-3664-45c3-b0ce-46a2c2853149', null, 'individual', 'other', current_date - 114, 'Bobigny', '93000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '13143600 seconds', now() - interval '13748400 seconds', now() - interval '13748400 seconds'),
  ('a03be13a-6fa9-4112-b355-8807d18f0748', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'f25027cf-3664-45c3-b0ce-46a2c2853149', null, 'individual', 'wedding', current_date - 139, 'Bobigny', '93000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '15303600 seconds', now() - interval '15908400 seconds', now() - interval '15908400 seconds'),
  ('ffd3bab9-1f9c-47d9-b0da-133ce46b45ef', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'f25027cf-3664-45c3-b0ce-46a2c2853149', null, 'individual', 'birthday', current_date - 171, 'Bobigny', '93000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '18068400 seconds', now() - interval '18673200 seconds', now() - interval '18673200 seconds'),
  ('9e459ae0-0355-4984-b58c-a22d33431ac2', '523f9ced-4418-400d-9985-38b8eef15a33', '7a4a6cd9-878d-4bad-8668-a814eace9daf', null, 'individual', 'baptism', current_date - 17, 'Vitry-sur-Seine', '94400', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4762800 seconds', now() - interval '5367600 seconds', now() - interval '5367600 seconds'),
  ('01cc452f-993e-4b7b-9b96-bca21509b149', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '7a4a6cd9-878d-4bad-8668-a814eace9daf', null, 'individual', 'corporate', current_date - 49, 'Vitry-sur-Seine', '94400', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7527600 seconds', now() - interval '8132400 seconds', now() - interval '8132400 seconds'),
  ('c90576ce-a20c-4b8e-83a2-811b4b9241ac', '5faffc6a-66aa-4c26-8070-45b743f90438', '7a4a6cd9-878d-4bad-8668-a814eace9daf', null, 'individual', 'other', current_date - 81, 'Vitry-sur-Seine', '94400', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10292400 seconds', now() - interval '10897200 seconds', now() - interval '10897200 seconds'),
  ('55953086-03d9-4412-b1b7-69dba48f6224', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '7a4a6cd9-878d-4bad-8668-a814eace9daf', null, 'individual', 'wedding', current_date - 113, 'Vitry-sur-Seine', '94400', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '13057200 seconds', now() - interval '13662000 seconds', now() - interval '13662000 seconds'),
  ('62e5c027-5ef0-492f-89ab-a562d9b8a641', 'f65b126c-45fb-4c84-91de-17319b415bee', '76484c88-19c6-41b4-a64d-ad6508ce674a', null, 'individual', 'birthday', current_date - 21, 'Argenteuil', '95100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '5108400 seconds', now() - interval '5713200 seconds', now() - interval '5713200 seconds'),
  ('2f8e564c-9785-4c84-b6c5-f0c1ca21d82e', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '76484c88-19c6-41b4-a64d-ad6508ce674a', null, 'individual', 'baptism', current_date - 46, 'Argenteuil', '95100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7268400 seconds', now() - interval '7873200 seconds', now() - interval '7873200 seconds'),
  ('ce60eae5-b3cc-4ad9-8207-3d404e0d1c2b', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '76484c88-19c6-41b4-a64d-ad6508ce674a', null, 'individual', 'corporate', current_date - 78, 'Argenteuil', '95100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10033200 seconds', now() - interval '10638000 seconds', now() - interval '10638000 seconds'),
  ('a77f7cda-e4d2-4016-80eb-c90fb55e99e8', '90dc4445-7cd1-4c65-8972-13780e0baccb', '76484c88-19c6-41b4-a64d-ad6508ce674a', null, 'individual', 'other', current_date - 110, 'Argenteuil', '95100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '12798000 seconds', now() - interval '13402800 seconds', now() - interval '13402800 seconds'),
  ('238ae6ab-690b-42e3-9a05-f08605310605', '523f9ced-4418-400d-9985-38b8eef15a33', '76484c88-19c6-41b4-a64d-ad6508ce674a', null, 'individual', 'wedding', current_date - 142, 'Argenteuil', '95100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '15562800 seconds', now() - interval '16167600 seconds', now() - interval '16167600 seconds'),
  ('88e3f600-f9bc-43b8-9854-03958a160562', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', null, 'individual', 'birthday', current_date - 19, 'Sarcelles', '95200', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4935600 seconds', now() - interval '5540400 seconds', now() - interval '5540400 seconds'),
  ('b7fdd1d9-e9bf-415d-a315-c0447cb83b8f', '5faffc6a-66aa-4c26-8070-45b743f90438', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', null, 'individual', 'baptism', current_date - 51, 'Sarcelles', '95200', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7700400 seconds', now() - interval '8305200 seconds', now() - interval '8305200 seconds'),
  ('d21c616e-4bef-4fea-b7f7-9a932c3ce04c', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', null, 'individual', 'corporate', current_date - 83, 'Sarcelles', '95200', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10465200 seconds', now() - interval '11070000 seconds', now() - interval '11070000 seconds'),
  ('c8d43ecf-8218-4947-969d-d45aa1d106e9', 'f65b126c-45fb-4c84-91de-17319b415bee', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', null, 'individual', 'other', current_date - 15, 'Aubervilliers', '93300', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4590000 seconds', now() - interval '5194800 seconds', now() - interval '5194800 seconds'),
  ('79bb9cf5-96a1-4cad-899d-245033aefa7b', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', null, 'individual', 'wedding', current_date - 47, 'Aubervilliers', '93300', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7354800 seconds', now() - interval '7959600 seconds', now() - interval '7959600 seconds'),
  ('78d81a9c-d5aa-4d48-82ff-3911229d6bbe', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', null, 'individual', 'birthday', current_date - 79, 'Aubervilliers', '93300', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10119600 seconds', now() - interval '10724400 seconds', now() - interval '10724400 seconds'),
  ('da71be37-1c3a-48b3-ad15-5f325ba6b391', '90dc4445-7cd1-4c65-8972-13780e0baccb', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', null, 'individual', 'baptism', current_date - 111, 'Aubervilliers', '93300', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '12884400 seconds', now() - interval '13489200 seconds', now() - interval '13489200 seconds'),
  ('85779956-3f12-48a6-8d60-d56bead22934', '523f9ced-4418-400d-9985-38b8eef15a33', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', null, 'individual', 'corporate', current_date - 143, 'Aubervilliers', '93300', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '15649200 seconds', now() - interval '16254000 seconds', now() - interval '16254000 seconds'),
  ('2d833769-b92b-4d69-8312-9dd43141de5f', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', null, 'individual', 'other', current_date - 175, 'Aubervilliers', '93300', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '18414000 seconds', now() - interval '19018800 seconds', now() - interval '19018800 seconds'),
  ('f1e37e50-9ea5-42d4-b7f3-f8e54a4d2b72', '5faffc6a-66aa-4c26-8070-45b743f90438', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', null, 'individual', 'wedding', current_date - 207, 'Aubervilliers', '93300', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '21178800 seconds', now() - interval '21783600 seconds', now() - interval '21783600 seconds'),
  ('d577fc7b-ed01-47ff-b5af-5c16ab66c595', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'ab015584-2535-4d9c-93b1-d5890957ab26', null, 'individual', 'birthday', current_date - 15, 'Paris', '75020', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4590000 seconds', now() - interval '5194800 seconds', now() - interval '5194800 seconds'),
  ('986ff7ea-fa3a-4822-a076-3e5f6563f038', 'f65b126c-45fb-4c84-91de-17319b415bee', 'ab015584-2535-4d9c-93b1-d5890957ab26', null, 'individual', 'baptism', current_date - 47, 'Paris', '75020', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7354800 seconds', now() - interval '7959600 seconds', now() - interval '7959600 seconds'),
  ('06a84d9d-1d6d-4205-b2bf-5f88a95bbe83', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'ab015584-2535-4d9c-93b1-d5890957ab26', null, 'individual', 'corporate', current_date - 79, 'Paris', '75020', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10119600 seconds', now() - interval '10724400 seconds', now() - interval '10724400 seconds'),
  ('bc1bf664-648c-4c40-add3-6a690d837e66', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', null, 'individual', 'other', current_date - 18, 'Champigny-sur-Marne', '94500', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4849200 seconds', now() - interval '5454000 seconds', now() - interval '5454000 seconds'),
  ('cc8ccf74-eaf4-490c-a95a-9b39593d44b6', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', null, 'individual', 'wedding', current_date - 50, 'Champigny-sur-Marne', '94500', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7614000 seconds', now() - interval '8218800 seconds', now() - interval '8218800 seconds'),
  ('dc5307ed-e027-4481-b29a-809853ae5793', '523f9ced-4418-400d-9985-38b8eef15a33', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', null, 'individual', 'birthday', current_date - 82, 'Champigny-sur-Marne', '94500', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10378800 seconds', now() - interval '10983600 seconds', now() - interval '10983600 seconds'),
  ('5af08e0e-5e0c-435a-9250-64b3dd7d58ec', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '410605ff-5a43-4c0b-b47b-0c72d46ae439', null, 'individual', 'baptism', current_date - 21, 'Paris', '75010', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '5108400 seconds', now() - interval '5713200 seconds', now() - interval '5713200 seconds'),
  ('93b75c6f-4729-4277-863c-bb7aa6f4c889', '5faffc6a-66aa-4c26-8070-45b743f90438', '410605ff-5a43-4c0b-b47b-0c72d46ae439', null, 'individual', 'corporate', current_date - 46, 'Paris', '75010', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7268400 seconds', now() - interval '7873200 seconds', now() - interval '7873200 seconds'),
  ('121137a8-7ab7-44a0-a29d-318d3dff480a', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '410605ff-5a43-4c0b-b47b-0c72d46ae439', null, 'individual', 'other', current_date - 78, 'Paris', '75010', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10033200 seconds', now() - interval '10638000 seconds', now() - interval '10638000 seconds'),
  ('c6ef4ba1-3ffc-4c65-ab23-e29c43c71217', 'f65b126c-45fb-4c84-91de-17319b415bee', '410605ff-5a43-4c0b-b47b-0c72d46ae439', null, 'individual', 'wedding', current_date - 110, 'Paris', '75010', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '12798000 seconds', now() - interval '13402800 seconds', now() - interval '13402800 seconds'),
  ('aa09c762-a9f6-4fbe-80da-48672fa47b90', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '2246b6df-2d9b-4fe3-81ae-6d0a68fca219', null, 'individual', 'birthday', current_date - 18, 'Boulogne-Billancourt', '92100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4849200 seconds', now() - interval '5454000 seconds', now() - interval '5454000 seconds'),
  ('105a9313-a4a3-4ceb-ac64-a81e6462c18d', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '2246b6df-2d9b-4fe3-81ae-6d0a68fca219', null, 'individual', 'baptism', current_date - 50, 'Boulogne-Billancourt', '92100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7614000 seconds', now() - interval '8218800 seconds', now() - interval '8218800 seconds'),
  ('acf157ec-dfad-4cb4-aaca-28e140a1b74e', '90dc4445-7cd1-4c65-8972-13780e0baccb', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', null, 'individual', 'corporate', current_date - 20, 'Évry-Courcouronnes', '91000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '5022000 seconds', now() - interval '5626800 seconds', now() - interval '5626800 seconds'),
  ('fd531505-5c59-4249-98e7-ea605c73a64b', '523f9ced-4418-400d-9985-38b8eef15a33', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', null, 'individual', 'other', current_date - 52, 'Évry-Courcouronnes', '91000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7786800 seconds', now() - interval '8391600 seconds', now() - interval '8391600 seconds'),
  ('01a9629b-624f-4e87-869c-96ee91756935', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', null, 'individual', 'wedding', current_date - 77, 'Évry-Courcouronnes', '91000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '9946800 seconds', now() - interval '10551600 seconds', now() - interval '10551600 seconds'),
  ('3e7ff48a-2c26-452a-b60e-f5376dde9e58', '5faffc6a-66aa-4c26-8070-45b743f90438', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', null, 'individual', 'birthday', current_date - 109, 'Évry-Courcouronnes', '91000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '12711600 seconds', now() - interval '13316400 seconds', now() - interval '13316400 seconds'),
  ('4a51c889-bc1a-4d11-9d7a-a16c2fdabaff', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', null, 'individual', 'baptism', current_date - 141, 'Évry-Courcouronnes', '91000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '15476400 seconds', now() - interval '16081200 seconds', now() - interval '16081200 seconds'),
  ('a31726f0-7ef2-4c5c-85bb-ea1dc0cd0a92', 'f65b126c-45fb-4c84-91de-17319b415bee', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', null, 'individual', 'corporate', current_date - 18, 'Cergy', '95000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4849200 seconds', now() - interval '5454000 seconds', now() - interval '5454000 seconds'),
  ('94c7d157-0da5-43bb-9c45-eb0ab7d72231', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', null, 'individual', 'other', current_date - 50, 'Cergy', '95000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7614000 seconds', now() - interval '8218800 seconds', now() - interval '8218800 seconds'),
  ('83041bf6-1672-43ce-a73a-d58367e3b154', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', null, 'individual', 'wedding', current_date - 82, 'Cergy', '95000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10378800 seconds', now() - interval '10983600 seconds', now() - interval '10983600 seconds'),
  ('b45b5815-849d-4035-9b7a-55282c2b981b', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', null, 'individual', 'birthday', current_date - 114, 'Cergy', '95000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '13143600 seconds', now() - interval '13748400 seconds', now() - interval '13748400 seconds'),
  ('5937a7bc-b963-4bf0-a275-50092980c25e', '523f9ced-4418-400d-9985-38b8eef15a33', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', null, 'individual', 'baptism', current_date - 139, 'Cergy', '95000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '15303600 seconds', now() - interval '15908400 seconds', now() - interval '15908400 seconds'),
  ('f6e193a3-3f26-4e6f-b2a7-eb3659c6625d', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', null, 'individual', 'corporate', current_date - 171, 'Cergy', '95000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '18068400 seconds', now() - interval '18673200 seconds', now() - interval '18673200 seconds'),
  ('50453fb2-e40f-4952-baa9-cb7f498a5aa0', '5faffc6a-66aa-4c26-8070-45b743f90438', '7758d9dd-389c-4239-8716-47d80affc103', null, 'individual', 'other', current_date - 17, 'Massy', '91300', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4762800 seconds', now() - interval '5367600 seconds', now() - interval '5367600 seconds'),
  ('000dfc3a-1b99-4d86-b471-882f31612248', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '7758d9dd-389c-4239-8716-47d80affc103', null, 'individual', 'wedding', current_date - 49, 'Massy', '91300', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7527600 seconds', now() - interval '8132400 seconds', now() - interval '8132400 seconds'),
  ('67ad470b-f362-4593-9121-67a67476c965', 'f65b126c-45fb-4c84-91de-17319b415bee', '7758d9dd-389c-4239-8716-47d80affc103', null, 'individual', 'birthday', current_date - 81, 'Massy', '91300', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10292400 seconds', now() - interval '10897200 seconds', now() - interval '10897200 seconds'),
  ('fe17b5e0-9415-44a8-8a40-d835931535c2', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '7758d9dd-389c-4239-8716-47d80affc103', null, 'individual', 'baptism', current_date - 113, 'Massy', '91300', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '13057200 seconds', now() - interval '13662000 seconds', now() - interval '13662000 seconds'),
  ('5fa5d5b9-7179-470d-828a-d264443d60ef', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '7f021bfe-27a0-4742-863e-951b96d86b5c', null, 'individual', 'corporate', current_date - 21, 'Pantin', '93500', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '5108400 seconds', now() - interval '5713200 seconds', now() - interval '5713200 seconds'),
  ('0b5dcce6-9c4a-4f82-9327-d77beea2c684', '90dc4445-7cd1-4c65-8972-13780e0baccb', '7f021bfe-27a0-4742-863e-951b96d86b5c', null, 'individual', 'other', current_date - 46, 'Pantin', '93500', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7268400 seconds', now() - interval '7873200 seconds', now() - interval '7873200 seconds'),
  ('3ecaae07-51c7-415f-b46a-4e8260b888a1', '523f9ced-4418-400d-9985-38b8eef15a33', '7f021bfe-27a0-4742-863e-951b96d86b5c', null, 'individual', 'wedding', current_date - 78, 'Pantin', '93500', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10033200 seconds', now() - interval '10638000 seconds', now() - interval '10638000 seconds'),
  ('7ad85bac-1f3f-4234-ab25-f2e10e88bb0e', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', null, 'individual', 'birthday', current_date - 17, 'Ivry-sur-Seine', '94200', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4762800 seconds', now() - interval '5367600 seconds', now() - interval '5367600 seconds'),
  ('cb3a18c5-9beb-47c9-9943-b4602a5aaa0b', '5faffc6a-66aa-4c26-8070-45b743f90438', '44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', null, 'individual', 'baptism', current_date - 49, 'Ivry-sur-Seine', '94200', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7527600 seconds', now() - interval '8132400 seconds', now() - interval '8132400 seconds'),
  ('77f0cb22-e988-453e-8136-1267fd8b7f50', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', null, 'individual', 'corporate', current_date - 19, 'Noisy-le-Grand', '93160', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4935600 seconds', now() - interval '5540400 seconds', now() - interval '5540400 seconds'),
  ('de4196d3-e435-426b-acc0-721e3249c54d', 'f65b126c-45fb-4c84-91de-17319b415bee', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', null, 'individual', 'other', current_date - 51, 'Noisy-le-Grand', '93160', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7700400 seconds', now() - interval '8305200 seconds', now() - interval '8305200 seconds'),
  ('1838cc49-cd62-4be1-a588-a4f4fdc1bebf', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', null, 'individual', 'wedding', current_date - 83, 'Noisy-le-Grand', '93160', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10465200 seconds', now() - interval '11070000 seconds', now() - interval '11070000 seconds'),
  ('70fe2ab0-6c26-436c-9605-7a058eb40e52', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', null, 'individual', 'birthday', current_date - 108, 'Noisy-le-Grand', '93160', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '12625200 seconds', now() - interval '13230000 seconds', now() - interval '13230000 seconds'),
  ('cf90665b-acd9-4157-b303-b5365f5c6cf5', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', null, 'individual', 'baptism', current_date - 140, 'Noisy-le-Grand', '93160', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '15390000 seconds', now() - interval '15994800 seconds', now() - interval '15994800 seconds'),
  ('0c66f84a-7665-4b3a-bb05-957f3bc5a218', '523f9ced-4418-400d-9985-38b8eef15a33', '7dfb6037-37bf-4627-8b6a-c772738e32b1', null, 'individual', 'corporate', current_date - 17, 'Meaux', '77100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4762800 seconds', now() - interval '5367600 seconds', now() - interval '5367600 seconds'),
  ('82425bd5-91d4-4a45-bc40-bd70fa129bdb', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '7dfb6037-37bf-4627-8b6a-c772738e32b1', null, 'individual', 'other', current_date - 49, 'Meaux', '77100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7527600 seconds', now() - interval '8132400 seconds', now() - interval '8132400 seconds'),
  ('271eab7c-d8f3-4480-aa44-3a31f767c61e', '5faffc6a-66aa-4c26-8070-45b743f90438', '7dfb6037-37bf-4627-8b6a-c772738e32b1', null, 'individual', 'wedding', current_date - 81, 'Meaux', '77100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10292400 seconds', now() - interval '10897200 seconds', now() - interval '10897200 seconds'),
  ('62aed517-e98d-42cb-a6e8-b6d285be25f1', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '7dfb6037-37bf-4627-8b6a-c772738e32b1', null, 'individual', 'birthday', current_date - 113, 'Meaux', '77100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '13057200 seconds', now() - interval '13662000 seconds', now() - interval '13662000 seconds'),
  ('50eb1fb6-d783-489e-b51a-040b35cab514', 'f65b126c-45fb-4c84-91de-17319b415bee', '496974f6-bfbb-4666-8226-81b3c673ecd4', null, 'individual', 'baptism', current_date - 21, 'Paris', '75011', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '5108400 seconds', now() - interval '5713200 seconds', now() - interval '5713200 seconds'),
  ('60983071-2d92-45a9-9dd6-6b6cdfcc04a7', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '496974f6-bfbb-4666-8226-81b3c673ecd4', null, 'individual', 'corporate', current_date - 46, 'Paris', '75011', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7268400 seconds', now() - interval '7873200 seconds', now() - interval '7873200 seconds'),
  ('a71f5b38-130c-4b14-8617-b41d7b210bda', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '496974f6-bfbb-4666-8226-81b3c673ecd4', null, 'individual', 'other', current_date - 78, 'Paris', '75011', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10033200 seconds', now() - interval '10638000 seconds', now() - interval '10638000 seconds'),
  ('ec83e2b9-b66f-413d-9ceb-103c67ff21af', '90dc4445-7cd1-4c65-8972-13780e0baccb', '496974f6-bfbb-4666-8226-81b3c673ecd4', null, 'individual', 'wedding', current_date - 110, 'Paris', '75011', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '12798000 seconds', now() - interval '13402800 seconds', now() - interval '13402800 seconds'),
  ('8af5c2e0-3629-4718-a19d-9f2db6d6f682', '523f9ced-4418-400d-9985-38b8eef15a33', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', null, 'individual', 'birthday', current_date - 18, 'Bondy', '93140', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4849200 seconds', now() - interval '5454000 seconds', now() - interval '5454000 seconds'),
  ('f48b540b-fc77-4bc3-a795-b43e98388a25', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', null, 'individual', 'baptism', current_date - 50, 'Bondy', '93140', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7614000 seconds', now() - interval '8218800 seconds', now() - interval '8218800 seconds'),
  ('8cec093a-d889-4e76-9f66-85075522e308', '5faffc6a-66aa-4c26-8070-45b743f90438', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', null, 'individual', 'corporate', current_date - 82, 'Bondy', '93140', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10378800 seconds', now() - interval '10983600 seconds', now() - interval '10983600 seconds'),
  ('581825c5-ea5b-48b9-8f27-89384e1c6acb', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', null, 'individual', 'other', current_date - 114, 'Bondy', '93140', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '13143600 seconds', now() - interval '13748400 seconds', now() - interval '13748400 seconds'),
  ('07b668ac-206b-4464-845e-22d9324a7bce', 'f65b126c-45fb-4c84-91de-17319b415bee', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', null, 'individual', 'wedding', current_date - 139, 'Bondy', '93140', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '15303600 seconds', now() - interval '15908400 seconds', now() - interval '15908400 seconds'),
  ('cba8bb07-f6af-440f-9499-e89a847a4961', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', null, 'individual', 'birthday', current_date - 16, 'Montreuil', '93100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4676400 seconds', now() - interval '5281200 seconds', now() - interval '5281200 seconds'),
  ('983bd9e6-13b0-4472-b5f3-aed312648744', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', null, 'individual', 'baptism', current_date - 48, 'Montreuil', '93100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7441200 seconds', now() - interval '8046000 seconds', now() - interval '8046000 seconds'),
  ('21b45c61-37df-43d5-a111-d484356fd697', '90dc4445-7cd1-4c65-8972-13780e0baccb', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', null, 'individual', 'corporate', current_date - 80, 'Montreuil', '93100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10206000 seconds', now() - interval '10810800 seconds', now() - interval '10810800 seconds'),
  ('6cd64868-729a-4c10-9650-17d52fa80c8a', '523f9ced-4418-400d-9985-38b8eef15a33', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', null, 'individual', 'other', current_date - 19, 'Paris', '75018', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4935600 seconds', now() - interval '5540400 seconds', now() - interval '5540400 seconds'),
  ('e4f23aea-8b2f-4c22-b40b-097748c9e6f8', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', null, 'individual', 'wedding', current_date - 51, 'Paris', '75018', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7700400 seconds', now() - interval '8305200 seconds', now() - interval '8305200 seconds'),
  ('21fa3f7b-7df6-4bff-8498-ab2e8eccbc55', '5faffc6a-66aa-4c26-8070-45b743f90438', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', null, 'individual', 'birthday', current_date - 83, 'Paris', '75018', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10465200 seconds', now() - interval '11070000 seconds', now() - interval '11070000 seconds'),
  ('3e65c150-2f9b-46d4-83b7-fe5d2db32232', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', null, 'individual', 'baptism', current_date - 108, 'Paris', '75018', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '12625200 seconds', now() - interval '13230000 seconds', now() - interval '13230000 seconds'),
  ('7a057a69-4a20-4169-9b76-b5ac14a7d51f', 'f65b126c-45fb-4c84-91de-17319b415bee', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', null, 'individual', 'corporate', current_date - 16, 'Saint-Denis', '93200', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4676400 seconds', now() - interval '5281200 seconds', now() - interval '5281200 seconds'),
  ('d1f9dc56-d008-4ca6-a536-e9c3ce381ff4', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', null, 'individual', 'other', current_date - 48, 'Saint-Denis', '93200', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7441200 seconds', now() - interval '8046000 seconds', now() - interval '8046000 seconds'),
  ('26f40137-ad2f-4cb3-9a41-ff4a3f0caa51', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', null, 'individual', 'wedding', current_date - 80, 'Saint-Denis', '93200', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10206000 seconds', now() - interval '10810800 seconds', now() - interval '10810800 seconds'),
  ('c55a5d9c-669f-4148-a071-64490603627e', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'e58e232e-8a11-46da-a7a9-fb13007b798c', null, 'individual', 'birthday', current_date - 19, 'Rungis', '94150', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4935600 seconds', now() - interval '5540400 seconds', now() - interval '5540400 seconds'),
  ('c63ddff5-2796-40ad-9976-69681714f13b', '523f9ced-4418-400d-9985-38b8eef15a33', 'e58e232e-8a11-46da-a7a9-fb13007b798c', null, 'individual', 'baptism', current_date - 51, 'Rungis', '94150', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7700400 seconds', now() - interval '8305200 seconds', now() - interval '8305200 seconds'),
  ('88ee8712-92f4-46fa-b8a5-dfbfba42f840', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'e58e232e-8a11-46da-a7a9-fb13007b798c', null, 'individual', 'corporate', current_date - 83, 'Rungis', '94150', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10465200 seconds', now() - interval '11070000 seconds', now() - interval '11070000 seconds'),
  ('72533783-c968-4d17-b0a3-ff76a0634d7d', '5faffc6a-66aa-4c26-8070-45b743f90438', '5c8efc6d-f2fa-4695-84a0-af403b49d953', null, 'individual', 'other', current_date - 15, 'Évry-Courcouronnes', '91000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4590000 seconds', now() - interval '5194800 seconds', now() - interval '5194800 seconds'),
  ('155681cf-a99f-4257-8438-cfba8536fda9', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '5c8efc6d-f2fa-4695-84a0-af403b49d953', null, 'individual', 'wedding', current_date - 47, 'Évry-Courcouronnes', '91000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7354800 seconds', now() - interval '7959600 seconds', now() - interval '7959600 seconds'),
  ('1e9ea46e-732b-4c3a-904c-78f30fa2d70c', 'f65b126c-45fb-4c84-91de-17319b415bee', '5c8efc6d-f2fa-4695-84a0-af403b49d953', null, 'individual', 'birthday', current_date - 79, 'Évry-Courcouronnes', '91000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10119600 seconds', now() - interval '10724400 seconds', now() - interval '10724400 seconds'),
  ('a1a1d7cd-ca28-4ce1-b096-94d86ae03133', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '5c8efc6d-f2fa-4695-84a0-af403b49d953', null, 'individual', 'baptism', current_date - 111, 'Évry-Courcouronnes', '91000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '12884400 seconds', now() - interval '13489200 seconds', now() - interval '13489200 seconds'),
  ('bbc0b8d4-68eb-446c-a756-af797ce51556', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'cd487680-935b-4f20-b4eb-b2653c4ea602', null, 'individual', 'corporate', current_date - 19, 'Paris', '75020', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4935600 seconds', now() - interval '5540400 seconds', now() - interval '5540400 seconds'),
  ('2575b6f3-e653-43cb-aa60-bc5e5eebb92d', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'cd487680-935b-4f20-b4eb-b2653c4ea602', null, 'individual', 'other', current_date - 51, 'Paris', '75020', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7700400 seconds', now() - interval '8305200 seconds', now() - interval '8305200 seconds'),
  ('37eb5fc2-d449-499e-bed6-5ca754822fb0', '523f9ced-4418-400d-9985-38b8eef15a33', 'cd487680-935b-4f20-b4eb-b2653c4ea602', null, 'individual', 'wedding', current_date - 83, 'Paris', '75020', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10465200 seconds', now() - interval '11070000 seconds', now() - interval '11070000 seconds'),
  ('00f54001-8e99-4b45-a91f-f6dc467bea37', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'cd487680-935b-4f20-b4eb-b2653c4ea602', null, 'individual', 'birthday', current_date - 108, 'Paris', '75020', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '12625200 seconds', now() - interval '13230000 seconds', now() - interval '13230000 seconds'),
  ('f7456588-d5b9-4580-a099-45cd0f6d7e2a', '5faffc6a-66aa-4c26-8070-45b743f90438', '19686455-8019-486d-81cd-8e100bc42ddb', null, 'individual', 'baptism', current_date - 16, 'Argenteuil', '95100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4676400 seconds', now() - interval '5281200 seconds', now() - interval '5281200 seconds'),
  ('af680327-5e2d-413f-b20a-98c2bd1e9d01', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '19686455-8019-486d-81cd-8e100bc42ddb', null, 'individual', 'corporate', current_date - 48, 'Argenteuil', '95100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7441200 seconds', now() - interval '8046000 seconds', now() - interval '8046000 seconds'),
  ('a2177386-6b66-4162-90c8-21bb87f558e4', 'f65b126c-45fb-4c84-91de-17319b415bee', '19686455-8019-486d-81cd-8e100bc42ddb', null, 'individual', 'other', current_date - 80, 'Argenteuil', '95100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10206000 seconds', now() - interval '10810800 seconds', now() - interval '10810800 seconds'),
  ('25ba9a78-0fe8-405c-8465-0095909ffeda', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', null, 'individual', 'wedding', current_date - 19, 'Bobigny', '93000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4935600 seconds', now() - interval '5540400 seconds', now() - interval '5540400 seconds'),
  ('df336fb1-4d10-4111-8f26-bd44f54af7a7', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', null, 'individual', 'birthday', current_date - 51, 'Bobigny', '93000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7700400 seconds', now() - interval '8305200 seconds', now() - interval '8305200 seconds'),
  ('9cc782b2-bd1c-492a-acfc-c60f2cf05160', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', null, 'individual', 'baptism', current_date - 83, 'Bobigny', '93000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10465200 seconds', now() - interval '11070000 seconds', now() - interval '11070000 seconds'),
  ('4363d6a3-f344-4287-8616-ed863d2c591d', '523f9ced-4418-400d-9985-38b8eef15a33', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', null, 'individual', 'corporate', current_date - 108, 'Bobigny', '93000', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '12625200 seconds', now() - interval '13230000 seconds', now() - interval '13230000 seconds'),
  ('74b87e04-4a58-4ff0-a2d6-edc1bb70bac6', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '8750be94-5bf2-40f4-aa70-d3815e701036', null, 'individual', 'other', current_date - 16, 'Torcy', '77200', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4676400 seconds', now() - interval '5281200 seconds', now() - interval '5281200 seconds'),
  ('7fc053bd-1593-4435-ae18-3a40774c3de3', '5faffc6a-66aa-4c26-8070-45b743f90438', '8750be94-5bf2-40f4-aa70-d3815e701036', null, 'individual', 'wedding', current_date - 48, 'Torcy', '77200', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7441200 seconds', now() - interval '8046000 seconds', now() - interval '8046000 seconds'),
  ('b8dddbde-a768-47ce-9dc8-66db26a4183c', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '8750be94-5bf2-40f4-aa70-d3815e701036', null, 'individual', 'birthday', current_date - 80, 'Torcy', '77200', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '10206000 seconds', now() - interval '10810800 seconds', now() - interval '10810800 seconds'),
  ('c879013f-9e9b-47bb-b5bc-a2627339ca59', 'f65b126c-45fb-4c84-91de-17319b415bee', 'f5892eac-ff30-4ff8-93a7-99099dd457ae', null, 'individual', 'baptism', current_date - 19, 'Paris', '75019', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4935600 seconds', now() - interval '5540400 seconds', now() - interval '5540400 seconds'),
  ('ef9969f0-08b1-45c4-8fb2-87eda4330152', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'f5892eac-ff30-4ff8-93a7-99099dd457ae', null, 'individual', 'corporate', current_date - 51, 'Paris', '75019', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '7700400 seconds', now() - interval '8305200 seconds', now() - interval '8305200 seconds'),
  ('96d40b89-24f8-4419-8aff-f8fc1340b1bf', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', '4b1c53a7-bc62-4957-8c03-3bbac013d761', null, 'individual', 'wedding', current_date + 75, 'Paris', '75018', 150, 300000, 450000, 'Bonjour, nous nous marions et cherchons un traiteur sénégalais pour 150 personnes : thiéboudienne et yassa, avec un buffet de desserts.', 'pending', null, now() + interval '507600 seconds', now() - interval '97200 seconds', now() - interval '97200 seconds'),
  ('1fee38bd-78e8-4e09-a7f5-f070177a22e3', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', '2511a0e5-594f-40b9-84db-e7a071b3854b', null, 'individual', 'wedding', current_date + 75, 'Saint-Denis', '93200', 150, 40000, 60000, 'Bonjour ! Nous aimerions un show de coupé-décalé pour l’entrée des mariés, puis 30 minutes pour faire danser les invités.', 'quoted', null, now() + interval '72000 seconds', now() - interval '532800 seconds', now() - interval '532800 seconds'),
  ('14e66304-fc3c-4874-95f9-6d315b9e9fc6', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', '5e9871a4-357f-4a48-82d4-bf69ba832a06', null, 'individual', 'baptism', current_date + 20, 'Créteil', '94000', 60, null, null, 'Bonjour, je cherche un DJ pour le baptême de mon neveu, de 15 h à 21 h. Plutôt makossa et afrobeats.', 'accepted', null, now() - interval '662400 seconds', now() - interval '1267200 seconds', now() - interval '1267200 seconds'),
  ('68a6e63f-2ec3-479f-929d-e9d21367af59', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', '38e84880-4679-4e7c-90d8-ea25cd312b42', null, 'individual', 'birthday', current_date - 10, 'Montreuil', '93100', 80, null, null, 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', 'accepted', null, now() - interval '4158000 seconds', now() - interval '4762800 seconds', now() - interval '4762800 seconds'),
  ('590bc0de-7947-45c2-a0cf-370bc6d1fd3c', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', null, 'individual', 'wedding', current_date + 75, 'Nanterre', '92000', 150, null, null, 'Bonjour, seriez-vous disponibles pour animer notre soirée de mariage avec de la rumba ?', 'declined', 'Nous jouons déjà à un autre mariage ce jour-là, désolés !', now() - interval '90000 seconds', now() - interval '694800 seconds', now() - interval '694800 seconds'),
  ('7f6154b1-4e76-4d4d-913d-d7f49578dca7', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', null, 'individual', 'wedding', current_date + 75, 'Sarcelles', '95200', null, null, null, 'Bonjour, quel serait le prix d’un wedding cake pour 150 personnes, parfum bissap ?', 'expired', null, now() - interval '1130400 seconds', now() - interval '1735200 seconds', now() - interval '1735200 seconds'),
  ('c5e87f78-7112-4ae8-81ba-ad0530cde3da', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', null, 'individual', 'wedding', current_date + 75, 'Cergy', '95000', null, null, null, 'Bonjour, je cherche une maquilleuse pour mon mariage, avec un essai avant.', 'cancelled', null, now() - interval '180000 seconds', now() - interval '784800 seconds', now() - interval '784800 seconds'),
  ('e391bba3-d05e-4bd3-9eb8-e836dd5a3e1d', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '4b1c53a7-bc62-4957-8c03-3bbac013d761', null, 'business', 'corporate', current_date + 25, 'Paris', '75018', 60, 80000, 120000, 'Bonjour, nous organisons un séminaire et voudrions un cocktail sénégalais pour 60 personnes.', 'quoted', null, now() + interval '248400 seconds', now() - interval '356400 seconds', now() - interval '356400 seconds'),
  ('3cf567b2-f896-43c6-a6ba-c87fcd1e3660', 'f65b126c-45fb-4c84-91de-17319b415bee', '4b1c53a7-bc62-4957-8c03-3bbac013d761', null, 'individual', 'baptism', current_date + 10, 'Paris', '75018', 80, null, null, 'Bonjour, pour le baptême de ma fille nous serons 80. Pouvez-vous faire du thiakry en dessert ?', 'accepted', null, now() - interval '1998000 seconds', now() - interval '2602800 seconds', now() - interval '2602800 seconds'),
  ('a10b8015-fcb6-4041-878b-5228afbf73db', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '4b1c53a7-bc62-4957-8c03-3bbac013d761', null, 'individual', 'birthday', current_date + 40, 'Paris', '75018', 40, null, null, 'Bonjour, je voudrais un buffet pour les 40 ans de mon mari, environ 40 personnes.', 'accepted', null, now() - interval '1566000 seconds', now() - interval '2170800 seconds', now() - interval '2170800 seconds'),
  ('45e7cfbc-0782-44cc-8e86-4d09ad149e1e', '5faffc6a-66aa-4c26-8070-45b743f90438', '410605ff-5a43-4c0b-b47b-0c72d46ae439', null, 'individual', 'corporate', current_date + 50, 'Paris', '75010', 100, null, null, 'Bonjour, je fête les 10 ans de mon entreprise et cherche un maître de cérémonie drôle et chaleureux.', 'pending', null, now() + interval '439200 seconds', now() - interval '165600 seconds', now() - interval '165600 seconds'),
  ('47a0b60e-c656-4bae-bedd-0a7b611134ac', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '4b1c53a7-bc62-4957-8c03-3bbac013d761', null, 'individual', 'birthday', current_date + 32, 'Paris', '75018', 35, null, null, 'Salut ! Je cherche un plateau cocktail pour une trentaine de personnes, pastels et accras.', 'pending', null, now() + interval '464400 seconds', now() - interval '140400 seconds', now() - interval '140400 seconds');

insert into public.conversations (id, quote_request_id, client_id, provider_user_id, last_message_at, unread_count_client, unread_count_provider, created_at, updated_at) values
  ('31da7652-7df8-4db6-b151-98c7cd92ebe0', '8b409e39-bc40-4cad-b86f-087c15736caf', 'f65b126c-45fb-4c84-91de-17319b415bee', '4c57866f-9825-4603-b41e-a352c0a571e9', now() - interval '1299600 seconds', 0, 0, now() - interval '5281200 seconds', now() - interval '1299600 seconds'),
  ('1a7a66d1-5bde-407d-aed6-23fc95ed9227', '2ba8c4ba-64b1-48a6-baea-7d4702972e08', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '4c57866f-9825-4603-b41e-a352c0a571e9', now() - interval '4064400 seconds', 0, 0, now() - interval '8046000 seconds', now() - interval '4064400 seconds'),
  ('1efed418-db98-4658-b388-b2ed3142995a', '93480f8b-41d9-48b3-8319-ac7e45acd525', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '4c57866f-9825-4603-b41e-a352c0a571e9', now() - interval '6829200 seconds', 0, 0, now() - interval '10810800 seconds', now() - interval '6829200 seconds'),
  ('d17cd8df-9c1e-434f-a684-fc5a13dc64d9', 'a673242c-c444-42d4-9fe2-1b19dfbec6ce', '90dc4445-7cd1-4c65-8972-13780e0baccb', '4c57866f-9825-4603-b41e-a352c0a571e9', now() - interval '9594000 seconds', 0, 0, now() - interval '13575600 seconds', now() - interval '9594000 seconds'),
  ('691b5efe-b91f-43b2-87de-c293c746b2bc', 'f6d4e145-deca-4d69-aaab-8178fb90b5cb', '523f9ced-4418-400d-9985-38b8eef15a33', '4c57866f-9825-4603-b41e-a352c0a571e9', now() - interval '12358800 seconds', 0, 0, now() - interval '16340400 seconds', now() - interval '12358800 seconds'),
  ('fc167fdd-8fca-47f9-a112-9cf817eed863', '36f89566-1fd9-4822-9177-a713bfd8d244', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '4c57866f-9825-4603-b41e-a352c0a571e9', now() - interval '15123600 seconds', 0, 0, now() - interval '19105200 seconds', now() - interval '15123600 seconds'),
  ('b18a28a4-c5da-43a4-9649-36995c135546', '6a657687-12a0-47ff-b01d-e0da31ee9461', '5faffc6a-66aa-4c26-8070-45b743f90438', '4c57866f-9825-4603-b41e-a352c0a571e9', now() - interval '17283600 seconds', 0, 0, now() - interval '21265200 seconds', now() - interval '17283600 seconds'),
  ('cae62ebb-e4bb-469b-a9ed-1886157dfa75', '0b9303e8-8a2b-4c40-b1d4-1015dd1c578a', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '4c57866f-9825-4603-b41e-a352c0a571e9', now() - interval '20048400 seconds', 0, 0, now() - interval '24030000 seconds', now() - interval '20048400 seconds'),
  ('8dde2a2a-8b8f-45ae-90d2-f10ff1e72f98', 'c07117e1-430c-4205-bc95-ccc4e2e42197', 'f65b126c-45fb-4c84-91de-17319b415bee', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', now() - interval '1386000 seconds', 0, 0, now() - interval '5367600 seconds', now() - interval '1386000 seconds'),
  ('f55d9a78-a038-4eb8-bc78-2675eeff9b7a', '16c966d1-399d-49f9-8b51-c79ceed98207', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', now() - interval '4150800 seconds', 0, 0, now() - interval '8132400 seconds', now() - interval '4150800 seconds'),
  ('aed66fb1-903b-4c5d-b4c2-20a4474b3147', '1b4dd418-6fad-45a4-82cb-168d968dec3a', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', now() - interval '6915600 seconds', 0, 0, now() - interval '10897200 seconds', now() - interval '6915600 seconds'),
  ('6c6a82b2-8b4e-4b16-a6a8-d66f210be300', '178e26c3-45f1-454f-8c92-8d1eaeba88fd', '90dc4445-7cd1-4c65-8972-13780e0baccb', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', now() - interval '9680400 seconds', 0, 0, now() - interval '13662000 seconds', now() - interval '9680400 seconds'),
  ('1306d6a3-0f87-4de3-8358-b5e6072c383d', '2e297652-62f1-45b2-a108-2d67c89a33c0', '523f9ced-4418-400d-9985-38b8eef15a33', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', now() - interval '12445200 seconds', 0, 0, now() - interval '16426800 seconds', now() - interval '12445200 seconds'),
  ('445b7e04-3e01-4784-9d5d-412157b25fe6', 'f8657fdd-05b1-427d-92c8-65989b18f0c3', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', now() - interval '1213200 seconds', 0, 0, now() - interval '5194800 seconds', now() - interval '1213200 seconds'),
  ('4f6353bd-5a48-45d9-8b7b-02a0f38aa003', 'add928a4-856b-4858-8988-8039ff40b0a6', '5faffc6a-66aa-4c26-8070-45b743f90438', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', now() - interval '3978000 seconds', 0, 0, now() - interval '7959600 seconds', now() - interval '3978000 seconds'),
  ('8880dbde-aa55-4f12-855f-25bb96a06e5c', 'cdcbd8df-4bb9-4d03-a66a-a07aa73ad2b9', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', now() - interval '6742800 seconds', 0, 0, now() - interval '10724400 seconds', now() - interval '6742800 seconds'),
  ('981c013f-056c-442f-a6a1-9cc2ffac81f9', '656a5efe-27cb-4fb6-b27e-49b33e2ebf1c', 'f65b126c-45fb-4c84-91de-17319b415bee', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', now() - interval '9507600 seconds', 0, 0, now() - interval '13489200 seconds', now() - interval '9507600 seconds'),
  ('bf3c69f0-7fa8-41b0-9530-49cd947c0cf2', '1f4069a9-3edf-4a71-a25c-ed6422ff109f', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', now() - interval '12272400 seconds', 0, 0, now() - interval '16254000 seconds', now() - interval '12272400 seconds'),
  ('66770b89-4ae2-45f5-9db6-fadc7b70bfdf', 'e3a0b090-d50d-42bc-aa12-f3353c0a5db2', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', now() - interval '15037200 seconds', 0, 0, now() - interval '19018800 seconds', now() - interval '15037200 seconds'),
  ('bc26e2b9-229e-4809-afa2-121cd529eacf', '51b59950-e01c-46e8-9827-dbf5aa1f4672', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'a04f5938-729a-4818-bb94-3f4d9952b17a', now() - interval '1731600 seconds', 0, 0, now() - interval '5713200 seconds', now() - interval '1731600 seconds'),
  ('5a98c2e0-a5f2-4274-a71b-610de287b4a2', '8d555269-bd81-494d-9071-d6249113f95f', '523f9ced-4418-400d-9985-38b8eef15a33', 'a04f5938-729a-4818-bb94-3f4d9952b17a', now() - interval '3891600 seconds', 0, 0, now() - interval '7873200 seconds', now() - interval '3891600 seconds'),
  ('c42e540b-d87a-419f-b0e2-d79e5da2b545', 'f84212ea-67a0-4fc6-8258-8befc5360b38', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'a04f5938-729a-4818-bb94-3f4d9952b17a', now() - interval '6656400 seconds', 0, 0, now() - interval '10638000 seconds', now() - interval '6656400 seconds'),
  ('5c8f093a-22fd-4fc2-8558-77e70dd04928', '354a177b-3f69-47d3-9f08-6b660b38e095', '5faffc6a-66aa-4c26-8070-45b743f90438', '4d486a6a-1ab1-4622-be04-7537d5ab8d78', now() - interval '1386000 seconds', 0, 0, now() - interval '5367600 seconds', now() - interval '1386000 seconds'),
  ('27bb25c5-f82c-474d-b718-b018a67ecb6b', 'd8aa359c-6b46-4474-b90c-f6a1826f86be', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '4d486a6a-1ab1-4622-be04-7537d5ab8d78', now() - interval '4150800 seconds', 0, 0, now() - interval '8132400 seconds', now() - interval '4150800 seconds'),
  ('d75968ac-1ac8-44e8-add8-cab92293876e', 'd98db7f5-e7f2-4a09-a72a-b8209381157b', 'f65b126c-45fb-4c84-91de-17319b415bee', '4d486a6a-1ab1-4622-be04-7537d5ab8d78', now() - interval '6915600 seconds', 0, 0, now() - interval '10897200 seconds', now() - interval '6915600 seconds'),
  ('9b4bbb07-7a15-45d3-8aba-eafa322a5581', 'e549b456-e851-41c2-a10e-db3b4aa44434', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '4d486a6a-1ab1-4622-be04-7537d5ab8d78', now() - interval '9680400 seconds', 0, 0, now() - interval '13662000 seconds', now() - interval '9680400 seconds'),
  ('67ded9e6-a24c-4dc6-96ce-9433fd011164', '3a43d937-9dce-439f-8251-5242bb78ce91', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', now() - interval '1731600 seconds', 0, 0, now() - interval '5713200 seconds', now() - interval '1731600 seconds'),
  ('f1575c61-a66c-4a41-86ad-37e4bb87a2b7', '8962bcd8-0650-4c60-b0df-ff4d04a2d4fa', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', now() - interval '3891600 seconds', 0, 0, now() - interval '7873200 seconds', now() - interval '3891600 seconds'),
  ('3c794868-b139-4ecc-8e63-3db5847936aa', '84de4f91-cb95-4425-b966-b05c5cee6ac7', '523f9ced-4418-400d-9985-38b8eef15a33', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', now() - interval '6656400 seconds', 0, 0, now() - interval '10638000 seconds', now() - interval '6656400 seconds'),
  ('b4953aea-700d-45ae-9f97-af57c6504d98', 'def89307-d4db-4fe3-a888-eb9a00e66da1', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', now() - interval '9421200 seconds', 0, 0, now() - interval '13402800 seconds', now() - interval '9421200 seconds'),
  ('f19d3f7b-c939-469b-9e51-c30ee9e71875', 'ab8bb1e6-50a2-4d16-89e2-b1d38ed0ab84', '5faffc6a-66aa-4c26-8070-45b743f90438', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', now() - interval '1472400 seconds', 0, 0, now() - interval '5454000 seconds', now() - interval '1472400 seconds'),
  ('0e08c150-fc87-4b50-8ba5-e0bd193eb9d2', '6b67fdc5-558f-4e5d-a316-8c38ca888f0b', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', now() - interval '4237200 seconds', 0, 0, now() - interval '8218800 seconds', now() - interval '4237200 seconds'),
  ('49a87a69-c1cd-4315-8dbf-c48c884c6a3f', '1b0640ac-658c-40b8-984d-25d9aeb6a00e', 'f65b126c-45fb-4c84-91de-17319b415bee', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', now() - interval '7002000 seconds', 0, 0, now() - interval '10983600 seconds', now() - interval '7002000 seconds'),
  ('a19cdc56-9d66-498a-bce8-b523c0556094', '07db2c0b-cac0-462f-bb84-b73e14a4ae65', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', now() - interval '9766800 seconds', 0, 0, now() - interval '13748400 seconds', now() - interval '9766800 seconds'),
  ('f6970137-2e06-4167-8005-c7aa1048d171', 'a03be13a-6fa9-4112-b355-8807d18f0748', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', now() - interval '11926800 seconds', 0, 0, now() - interval '15908400 seconds', now() - interval '11926800 seconds'),
  ('94fd5d9c-0fb9-40bc-a40e-cc2981f2719e', 'ffd3bab9-1f9c-47d9-b0da-133ce46b45ef', '90dc4445-7cd1-4c65-8972-13780e0baccb', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', now() - interval '14691600 seconds', 0, 0, now() - interval '18673200 seconds', now() - interval '14691600 seconds'),
  ('95e0dff5-798b-4871-a8fa-c148849d475b', '9e459ae0-0355-4984-b58c-a22d33431ac2', '523f9ced-4418-400d-9985-38b8eef15a33', '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', now() - interval '1386000 seconds', 0, 0, now() - interval '5367600 seconds', now() - interval '1386000 seconds'),
  ('58918712-6277-4db6-96b1-a01fa1fc09e0', '01cc452f-993e-4b7b-9b96-bca21509b149', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', now() - interval '4150800 seconds', 0, 0, now() - interval '8132400 seconds', now() - interval '4150800 seconds'),
  ('41f63783-8664-4b03-abea-bdd6b238119d', 'c90576ce-a20c-4b8e-83a2-811b4b9241ac', '5faffc6a-66aa-4c26-8070-45b743f90438', '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', now() - interval '6915600 seconds', 0, 0, now() - interval '10897200 seconds', now() - interval '6915600 seconds'),
  ('d3e14ec3-5355-4c57-aaec-e16e442328dd', '55953086-03d9-4412-b1b7-69dba48f6224', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', now() - interval '9680400 seconds', 0, 0, now() - interval '13662000 seconds', now() - interval '9680400 seconds'),
  ('ea7c9e52-1ce1-463a-9a5f-3fb733e72120', '62e5c027-5ef0-492f-89ab-a562d9b8a641', 'f65b126c-45fb-4c84-91de-17319b415bee', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', now() - interval '1731600 seconds', 0, 0, now() - interval '5713200 seconds', now() - interval '1731600 seconds'),
  ('d31c8ed1-73de-46e1-81ca-ebecfc41c767', '2f8e564c-9785-4c84-b6c5-f0c1ca21d82e', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', now() - interval '3891600 seconds', 0, 0, now() - interval '7873200 seconds', now() - interval '3891600 seconds'),
  ('d7a0fc18-12a2-4e6c-aa0c-349d9796ce9a', 'ce60eae5-b3cc-4ad9-8207-3d404e0d1c2b', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', now() - interval '6656400 seconds', 0, 0, now() - interval '10638000 seconds', now() - interval '6656400 seconds'),
  ('8a1f00df-9009-4dcb-8096-358a7a309a19', 'a77f7cda-e4d2-4016-80eb-c90fb55e99e8', '90dc4445-7cd1-4c65-8972-13780e0baccb', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', now() - interval '9421200 seconds', 0, 0, now() - interval '13402800 seconds', now() - interval '9421200 seconds'),
  ('21bd86fe-7dff-439e-8b8b-20032d9ae7fc', '238ae6ab-690b-42e3-9a05-f08605310605', '523f9ced-4418-400d-9985-38b8eef15a33', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', now() - interval '12186000 seconds', 0, 0, now() - interval '16167600 seconds', now() - interval '12186000 seconds'),
  ('b4b8a7dd-3850-4545-bfca-9fa87e430da3', '88e3f600-f9bc-43b8-9854-03958a160562', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '820db023-6998-4e97-84c3-fa3e34fbc0bd', now() - interval '1558800 seconds', 0, 0, now() - interval '5540400 seconds', now() - interval '1558800 seconds'),
  ('6a2c50a4-7f6f-4f80-86c5-9a89c2678a86', 'b7fdd1d9-e9bf-415d-a315-c0447cb83b8f', '5faffc6a-66aa-4c26-8070-45b743f90438', '820db023-6998-4e97-84c3-fa3e34fbc0bd', now() - interval '4323600 seconds', 0, 0, now() - interval '8305200 seconds', now() - interval '4323600 seconds'),
  ('838856bb-07e4-4b3f-96f8-35b67bd22fb5', 'd21c616e-4bef-4fea-b7f7-9a932c3ce04c', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '820db023-6998-4e97-84c3-fa3e34fbc0bd', now() - interval '7088400 seconds', 0, 0, now() - interval '11070000 seconds', now() - interval '7088400 seconds'),
  ('4680522a-151c-4b62-9efa-15ff583b64d8', 'c8d43ecf-8218-4947-969d-d45aa1d106e9', 'f65b126c-45fb-4c84-91de-17319b415bee', '1aca3c42-1855-4e7a-aa01-c24741f51e70', now() - interval '1213200 seconds', 0, 0, now() - interval '5194800 seconds', now() - interval '1213200 seconds'),
  ('839fb87c-b99e-4a5c-8daa-e5b97b0f1afe', '79bb9cf5-96a1-4cad-899d-245033aefa7b', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '1aca3c42-1855-4e7a-aa01-c24741f51e70', now() - interval '3978000 seconds', 0, 0, now() - interval '7959600 seconds', now() - interval '3978000 seconds'),
  ('dec368d5-f6c6-4b11-96ea-cb188c20a9bb', '78d81a9c-d5aa-4d48-82ff-3911229d6bbe', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '1aca3c42-1855-4e7a-aa01-c24741f51e70', now() - interval '6742800 seconds', 0, 0, now() - interval '10724400 seconds', now() - interval '6742800 seconds'),
  ('ad6c2cb6-66d2-432a-b6a0-af334343d874', 'da71be37-1c3a-48b3-ad15-5f325ba6b391', '90dc4445-7cd1-4c65-8972-13780e0baccb', '1aca3c42-1855-4e7a-aa01-c24741f51e70', now() - interval '9507600 seconds', 0, 0, now() - interval '13489200 seconds', now() - interval '9507600 seconds'),
  ('bf2fe217-9cfb-4c87-aa8d-05fab41862d1', '85779956-3f12-48a6-8d60-d56bead22934', '523f9ced-4418-400d-9985-38b8eef15a33', '1aca3c42-1855-4e7a-aa01-c24741f51e70', now() - interval '12272400 seconds', 0, 0, now() - interval '16254000 seconds', now() - interval '12272400 seconds'),
  ('cd7f37b0-f40f-49f0-86ed-7c0da2bedab2', '2d833769-b92b-4d69-8312-9dd43141de5f', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '1aca3c42-1855-4e7a-aa01-c24741f51e70', now() - interval '15037200 seconds', 0, 0, now() - interval '19018800 seconds', now() - interval '15037200 seconds'),
  ('74b9d949-bf49-4e35-8f74-2d1c89b38d9f', 'f1e37e50-9ea5-42d4-b7f3-f8e54a4d2b72', '5faffc6a-66aa-4c26-8070-45b743f90438', '1aca3c42-1855-4e7a-aa01-c24741f51e70', now() - interval '17802000 seconds', 0, 0, now() - interval '21783600 seconds', now() - interval '17802000 seconds'),
  ('68e8054a-511e-41ce-a52a-92e7bdd59f78', 'd577fc7b-ed01-47ff-b5af-5c16ab66c595', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'de54f49c-e2a5-48b0-8387-51717e83421e', now() - interval '1213200 seconds', 0, 0, now() - interval '5194800 seconds', now() - interval '1213200 seconds'),
  ('2c11735b-4851-41bb-90b4-f29e03d874d5', '986ff7ea-fa3a-4822-a076-3e5f6563f038', 'f65b126c-45fb-4c84-91de-17319b415bee', 'de54f49c-e2a5-48b0-8387-51717e83421e', now() - interval '3978000 seconds', 0, 0, now() - interval '7959600 seconds', now() - interval '3978000 seconds'),
  ('529e4bc4-b268-4fc4-8f1a-736165f52da6', '06a84d9d-1d6d-4205-b2bf-5f88a95bbe83', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'de54f49c-e2a5-48b0-8387-51717e83421e', now() - interval '6742800 seconds', 0, 0, now() - interval '10724400 seconds', now() - interval '6742800 seconds'),
  ('5da6217d-ceaf-4e19-bd38-34e001cd6dc3', 'bc1bf664-648c-4c40-add3-6a690d837e66', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'b633a928-5eb5-4144-b77b-8ebd63f7c04a', now() - interval '1472400 seconds', 0, 0, now() - interval '5454000 seconds', now() - interval '1472400 seconds'),
  ('ef9138bd-6025-4b3d-aded-6ed093b88503', 'cc8ccf74-eaf4-490c-a95a-9b39593d44b6', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'b633a928-5eb5-4144-b77b-8ebd63f7c04a', now() - interval '4237200 seconds', 0, 0, now() - interval '8218800 seconds', now() - interval '4237200 seconds'),
  ('e4896304-dfe0-4118-a74f-8391f7e044e6', 'dc5307ed-e027-4481-b29a-809853ae5793', '523f9ced-4418-400d-9985-38b8eef15a33', 'b633a928-5eb5-4144-b77b-8ebd63f7c04a', now() - interval '7002000 seconds', 0, 0, now() - interval '10983600 seconds', now() - interval '7002000 seconds'),
  ('3849e63f-a62e-45c3-9165-a9b29fda66f9', '5af08e0e-5e0c-435a-9250-64b3dd7d58ec', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '4af57557-e806-4417-b4af-ec9aa6f99bd1', now() - interval '1731600 seconds', 0, 0, now() - interval '5713200 seconds', now() - interval '1731600 seconds'),
  ('28aec0de-8240-4876-b1b1-1feb36ce535c', '93b75c6f-4729-4277-863c-bb7aa6f4c889', '5faffc6a-66aa-4c26-8070-45b743f90438', '4af57557-e806-4417-b4af-ec9aa6f99bd1', now() - interval '3891600 seconds', 0, 0, now() - interval '7873200 seconds', now() - interval '3891600 seconds'),
  ('4f0454b1-9412-42b9-a762-e854e7791647', '121137a8-7ab7-44a0-a29d-318d3dff480a', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '4af57557-e806-4417-b4af-ec9aa6f99bd1', now() - interval '6656400 seconds', 0, 0, now() - interval '10638000 seconds', now() - interval '6656400 seconds'),
  ('958b7f78-ca22-4e64-9c44-43658f2d807a', 'c6ef4ba1-3ffc-4c65-ab23-e29c43c71217', 'f65b126c-45fb-4c84-91de-17319b415bee', '4af57557-e806-4417-b4af-ec9aa6f99bd1', now() - interval '9421200 seconds', 0, 0, now() - interval '13402800 seconds', now() - interval '9421200 seconds'),
  ('b334bba3-a066-4e0f-99ff-a696a75a1d3d', 'aa09c762-a9f6-4fbe-80da-48672fa47b90', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'c5d6cfb7-6921-4307-a0ac-1dd282caf171', now() - interval '1472400 seconds', 0, 0, now() - interval '5454000 seconds', now() - interval '1472400 seconds'),
  ('0c9867b2-bd66-4e72-84c6-88dfc139c800', '105a9313-a4a3-4ceb-ac64-a81e6462c18d', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'c5d6cfb7-6921-4307-a0ac-1dd282caf171', now() - interval '4237200 seconds', 0, 0, now() - interval '8218800 seconds', now() - interval '4237200 seconds'),
  ('70ae8015-e196-4dd5-970f-aa081e0bc0fb', 'acf157ec-dfad-4cb4-aaca-28e140a1b74e', '90dc4445-7cd1-4c65-8972-13780e0baccb', '2887120a-86b3-49de-8946-4e57cd9cb218', now() - interval '1645200 seconds', 0, 0, now() - interval '5626800 seconds', now() - interval '1645200 seconds'),
  ('158acfbc-1c50-4610-9223-b4e90cfa323e', 'fd531505-5c59-4249-98e7-ea605c73a64b', '523f9ced-4418-400d-9985-38b8eef15a33', '2887120a-86b3-49de-8946-4e57cd9cb218', now() - interval '4410000 seconds', 0, 0, now() - interval '8391600 seconds', now() - interval '4410000 seconds'),
  ('1743b60e-34e5-4622-9607-b45b1699a6cc', '01a9629b-624f-4e87-869c-96ee91756935', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '2887120a-86b3-49de-8946-4e57cd9cb218', now() - interval '6570000 seconds', 0, 0, now() - interval '10551600 seconds', now() - interval '6570000 seconds'),
  ('500a846f-27ad-45ff-adfb-efe28c2dcd69', '3e7ff48a-2c26-452a-b60e-f5376dde9e58', '5faffc6a-66aa-4c26-8070-45b743f90438', '2887120a-86b3-49de-8946-4e57cd9cb218', now() - interval '9334800 seconds', 0, 0, now() - interval '13316400 seconds', now() - interval '9334800 seconds'),
  ('88dff774-d951-40d4-9b16-3b4183dbe516', '4a51c889-bc1a-4d11-9d7a-a16c2fdabaff', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '2887120a-86b3-49de-8946-4e57cd9cb218', now() - interval '12099600 seconds', 0, 0, now() - interval '16081200 seconds', now() - interval '12099600 seconds'),
  ('98a62fed-f3d7-4b69-a657-87c071d700f3', 'a31726f0-7ef2-4c5c-85bb-ea1dc0cd0a92', 'f65b126c-45fb-4c84-91de-17319b415bee', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', now() - interval '1472400 seconds', 0, 0, now() - interval '5454000 seconds', now() - interval '1472400 seconds'),
  ('665cef62-79be-46a6-a53c-138f5b78ff70', '94c7d157-0da5-43bb-9c45-eb0ab7d72231', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', now() - interval '4237200 seconds', 0, 0, now() - interval '8218800 seconds', now() - interval '4237200 seconds'),
  ('ccadbb13-56e6-46b3-be56-3b0665e288ed', '83041bf6-1672-43ce-a73a-d58367e3b154', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', now() - interval '7002000 seconds', 0, 0, now() - interval '10983600 seconds', now() - interval '7002000 seconds'),
  ('ce645fa8-1055-4b48-bca4-4e1516644dea', 'b45b5815-849d-4035-9b7a-55282c2b981b', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', now() - interval '9766800 seconds', 0, 0, now() - interval '13748400 seconds', now() - interval '9766800 seconds'),
  ('834273a1-d14d-4aad-8766-0ac44d72b9f7', '5937a7bc-b963-4bf0-a275-50092980c25e', '523f9ced-4418-400d-9985-38b8eef15a33', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', now() - interval '11926800 seconds', 0, 0, now() - interval '15908400 seconds', now() - interval '11926800 seconds'),
  ('f9c9f126-3caa-40fa-9c47-e5138eec28a4', 'f6e193a3-3f26-4e6f-b2a7-eb3659c6625d', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', now() - interval '14691600 seconds', 0, 0, now() - interval '18673200 seconds', now() - interval '14691600 seconds'),
  ('2d36d247-731e-4717-baee-1edac4156cc1', '50453fb2-e40f-4952-baa9-cb7f498a5aa0', '5faffc6a-66aa-4c26-8070-45b743f90438', 'bf0c95d5-526f-414d-9777-4e007fc6eb9b', now() - interval '1386000 seconds', 0, 0, now() - interval '5367600 seconds', now() - interval '1386000 seconds'),
  ('96c4e637-681a-4c7b-837e-a5f2b076b671', '000dfc3a-1b99-4d86-b471-882f31612248', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'bf0c95d5-526f-414d-9777-4e007fc6eb9b', now() - interval '4150800 seconds', 0, 0, now() - interval '8132400 seconds', now() - interval '4150800 seconds'),
  ('41cac156-70e7-4c8e-a3ca-1c2b60834594', '67ad470b-f362-4593-9121-67a67476c965', 'f65b126c-45fb-4c84-91de-17319b415bee', 'bf0c95d5-526f-414d-9777-4e007fc6eb9b', now() - interval '6915600 seconds', 0, 0, now() - interval '10897200 seconds', now() - interval '6915600 seconds'),
  ('360ec4f5-df12-48f5-a006-6b1024cb2c5b', 'fe17b5e0-9415-44a8-8a40-d835931535c2', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'bf0c95d5-526f-414d-9777-4e007fc6eb9b', now() - interval '9680400 seconds', 0, 0, now() - interval '13662000 seconds', now() - interval '9680400 seconds'),
  ('352b429c-13d8-44b0-9968-7fd12220569e', '5fa5d5b9-7179-470d-828a-d264443d60ef', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'ebd69786-9801-40ae-bbac-a933d7efa664', now() - interval '1731600 seconds', 0, 0, now() - interval '5713200 seconds', now() - interval '1731600 seconds'),
  ('91cb247b-bcc4-4747-8c18-a2d68a14fd75', '0b5dcce6-9c4a-4f82-9327-d77beea2c684', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'ebd69786-9801-40ae-bbac-a933d7efa664', now() - interval '3891600 seconds', 0, 0, now() - interval '7873200 seconds', now() - interval '3891600 seconds'),
  ('54c31fea-869b-4dea-b6df-851f667e3298', '3ecaae07-51c7-415f-b46a-4e8260b888a1', '523f9ced-4418-400d-9985-38b8eef15a33', 'ebd69786-9801-40ae-bbac-a933d7efa664', now() - interval '6656400 seconds', 0, 0, now() - interval '10638000 seconds', now() - interval '6656400 seconds'),
  ('e9d65f69-168f-45d1-997b-e494287a4f3f', '7ad85bac-1f3f-4234-ab25-f2e10e88bb0e', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '1c26710a-417f-400a-9765-66878c515578', now() - interval '1386000 seconds', 0, 0, now() - interval '5367600 seconds', now() - interval '1386000 seconds'),
  ('ae36a650-d967-451c-8e5d-3fa5b96c9ed2', 'cb3a18c5-9beb-47c9-9943-b4602a5aaa0b', '5faffc6a-66aa-4c26-8070-45b743f90438', '1c26710a-417f-400a-9765-66878c515578', now() - interval '4150800 seconds', 0, 0, now() - interval '8132400 seconds', now() - interval '4150800 seconds'),
  ('9861ce9f-a3b7-40e3-a033-acaa887367d9', '77f0cb22-e988-453e-8136-1267fd8b7f50', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '104691da-0cdb-453e-ae52-f97f661f3708', now() - interval '1558800 seconds', 0, 0, now() - interval '5540400 seconds', now() - interval '1558800 seconds'),
  ('300054be-1f7e-4e16-9d16-9a233bddb5bc', 'de4196d3-e435-426b-acc0-721e3249c54d', 'f65b126c-45fb-4c84-91de-17319b415bee', '104691da-0cdb-453e-ae52-f97f661f3708', now() - interval '4323600 seconds', 0, 0, now() - interval '8305200 seconds', now() - interval '4323600 seconds'),
  ('45371e00-d52c-4d60-ba0a-d1adbdcdc642', '1838cc49-cd62-4be1-a588-a4f4fdc1bebf', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '104691da-0cdb-453e-ae52-f97f661f3708', now() - interval '7088400 seconds', 0, 0, now() - interval '11070000 seconds', now() - interval '7088400 seconds'),
  ('7450f9d9-9a71-4525-b558-42bc6ef5f16f', '70fe2ab0-6c26-436c-9605-7a058eb40e52', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '104691da-0cdb-453e-ae52-f97f661f3708', now() - interval '9248400 seconds', 0, 0, now() - interval '13230000 seconds', now() - interval '9248400 seconds'),
  ('63d2a4da-046b-487e-b7d3-b7875c19b2c8', 'cf90665b-acd9-4157-b303-b5365f5c6cf5', '90dc4445-7cd1-4c65-8972-13780e0baccb', '104691da-0cdb-453e-ae52-f97f661f3708', now() - interval '12013200 seconds', 0, 0, now() - interval '15994800 seconds', now() - interval '12013200 seconds'),
  ('dfde0eab-ff18-45ab-8002-e6be9f2f59e5', '0c66f84a-7665-4b3a-bb05-957f3bc5a218', '523f9ced-4418-400d-9985-38b8eef15a33', '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', now() - interval '1386000 seconds', 0, 0, now() - interval '5367600 seconds', now() - interval '1386000 seconds'),
  ('ebe17e4c-4569-41cc-9ccb-555939414b8e', '82425bd5-91d4-4a45-bc40-bd70fa129bdb', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', now() - interval '4150800 seconds', 0, 0, now() - interval '8132400 seconds', now() - interval '4150800 seconds'),
  ('8ab412e5-3a9c-4d41-a794-bbb855133a8b', '271eab7c-d8f3-4480-aa44-3a31f767c61e', '5faffc6a-66aa-4c26-8070-45b743f90438', '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', now() - interval '6915600 seconds', 0, 0, now() - interval '10897200 seconds', now() - interval '6915600 seconds'),
  ('11e85886-b881-4c1a-8e60-e153195b5704', '62aed517-e98d-42cb-a6e8-b6d285be25f1', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', now() - interval '9680400 seconds', 0, 0, now() - interval '13662000 seconds', now() - interval '9680400 seconds'),
  ('1f38e827-a19e-4b37-ad07-1b1a8b711921', '50eb1fb6-d783-489e-b51a-040b35cab514', 'f65b126c-45fb-4c84-91de-17319b415bee', '662aff1e-22e9-4012-9773-bfeb548c363c', now() - interval '1731600 seconds', 0, 0, now() - interval '5713200 seconds', now() - interval '1731600 seconds'),
  ('67164a88-aef8-47e8-aebd-4a55369edc4a', '60983071-2d92-45a9-9dd6-6b6cdfcc04a7', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '662aff1e-22e9-4012-9773-bfeb548c363c', now() - interval '3891600 seconds', 0, 0, now() - interval '7873200 seconds', now() - interval '3891600 seconds'),
  ('70c62501-8c5c-4a4d-b97f-07043c66a657', 'a71f5b38-130c-4b14-8617-b41d7b210bda', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '662aff1e-22e9-4012-9773-bfeb548c363c', now() - interval '6656400 seconds', 0, 0, now() - interval '10638000 seconds', now() - interval '6656400 seconds'),
  ('3539c14a-5eac-448e-9465-700fc3c0c8b8', 'ec83e2b9-b66f-413d-9ceb-103c67ff21af', '90dc4445-7cd1-4c65-8972-13780e0baccb', '662aff1e-22e9-4012-9773-bfeb548c363c', now() - interval '9421200 seconds', 0, 0, now() - interval '13402800 seconds', now() - interval '9421200 seconds'),
  ('f8632f5b-55df-447b-ad7f-978609c39e15', '8af5c2e0-3629-4718-a19d-9f2db6d6f682', '523f9ced-4418-400d-9985-38b8eef15a33', '9f7ac825-48f9-4331-bd25-11b062eda50b', now() - interval '1472400 seconds', 0, 0, now() - interval '5454000 seconds', now() - interval '1472400 seconds'),
  ('99d0f3b0-019d-4cb0-abcd-aa95a8aa03f2', 'f48b540b-fc77-4bc3-a795-b43e98388a25', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '9f7ac825-48f9-4331-bd25-11b062eda50b', now() - interval '4237200 seconds', 0, 0, now() - interval '8218800 seconds', now() - interval '4237200 seconds'),
  ('410b9549-ccd7-40f5-b68f-67448f9eb6df', '8cec093a-d889-4e76-9f66-85075522e308', '5faffc6a-66aa-4c26-8070-45b743f90438', '9f7ac825-48f9-4331-bd25-11b062eda50b', now() - interval '7002000 seconds', 0, 0, now() - interval '10983600 seconds', now() - interval '7002000 seconds'),
  ('79bde8b6-7460-45ea-8531-10db492f01b4', '581825c5-ea5b-48b9-8f27-89384e1c6acb', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '9f7ac825-48f9-4331-bd25-11b062eda50b', now() - interval '9766800 seconds', 0, 0, now() - interval '13748400 seconds', now() - interval '9766800 seconds'),
  ('8b819e17-aa89-4f47-9d25-4c62ba038c11', '07b668ac-206b-4464-845e-22d9324a7bce', 'f65b126c-45fb-4c84-91de-17319b415bee', '9f7ac825-48f9-4331-bd25-11b062eda50b', now() - interval '11926800 seconds', 0, 0, now() - interval '15908400 seconds', now() - interval '11926800 seconds'),
  ('4ff1747c-c72c-4d1c-8a3f-97c180fa443e', 'cba8bb07-f6af-440f-9499-e89a847a4961', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '68415482-c9dc-449a-9a2a-60bf6e70e550', now() - interval '1299600 seconds', 0, 0, now() - interval '5281200 seconds', now() - interval '1299600 seconds'),
  ('ab1524d5-0454-4dd1-9580-e440920bd2fb', '983bd9e6-13b0-4472-b5f3-aed312648744', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '68415482-c9dc-449a-9a2a-60bf6e70e550', now() - interval '4064400 seconds', 0, 0, now() - interval '8046000 seconds', now() - interval '4064400 seconds'),
  ('46ff0c72-0d43-4616-b4e4-17c73539da00', '21b45c61-37df-43d5-a111-d484356fd697', '90dc4445-7cd1-4c65-8972-13780e0baccb', '68415482-c9dc-449a-9a2a-60bf6e70e550', now() - interval '6829200 seconds', 0, 0, now() - interval '10810800 seconds', now() - interval '6829200 seconds'),
  ('ed9b6063-917c-48e3-bd13-46fe1b5a2f3d', '6cd64868-729a-4c10-9650-17d52fa80c8a', '523f9ced-4418-400d-9985-38b8eef15a33', '46244707-af68-4dfb-a29f-c45a13288481', now() - interval '1558800 seconds', 0, 0, now() - interval '5540400 seconds', now() - interval '1558800 seconds'),
  ('aeb79e99-e19c-4369-968c-44d4e2f6036f', 'e4f23aea-8b2f-4c22-b40b-097748c9e6f8', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '46244707-af68-4dfb-a29f-c45a13288481', now() - interval '4323600 seconds', 0, 0, now() - interval '8305200 seconds', now() - interval '4323600 seconds'),
  ('7f9dc2c0-c716-48d4-8b6d-9fe531cdd842', '21fa3f7b-7df6-4bff-8498-ab2e8eccbc55', '5faffc6a-66aa-4c26-8070-45b743f90438', '46244707-af68-4dfb-a29f-c45a13288481', now() - interval '7088400 seconds', 0, 0, now() - interval '11070000 seconds', now() - interval '7088400 seconds'),
  ('1a44b36b-1572-4dff-8929-0316132f6be5', '3e65c150-2f9b-46d4-83b7-fe5d2db32232', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '46244707-af68-4dfb-a29f-c45a13288481', now() - interval '9248400 seconds', 0, 0, now() - interval '13230000 seconds', now() - interval '9248400 seconds'),
  ('9e39499a-22aa-4e22-b3ef-e55fd019c4c8', '7a057a69-4a20-4169-9b76-b5ac14a7d51f', 'f65b126c-45fb-4c84-91de-17319b415bee', '3f6015cb-146b-4e97-a185-a2be31860605', now() - interval '1299600 seconds', 0, 0, now() - interval '5281200 seconds', now() - interval '1299600 seconds'),
  ('c51ab7a5-bf12-42ad-9d16-cb50c9134c8b', 'd1f9dc56-d008-4ca6-a536-e9c3ce381ff4', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '3f6015cb-146b-4e97-a185-a2be31860605', now() - interval '4064400 seconds', 0, 0, now() - interval '8046000 seconds', now() - interval '4064400 seconds'),
  ('2648230c-fe1b-4348-9678-e011ad415d8e', '26f40137-ad2f-4cb3-9a41-ff4a3f0caa51', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '3f6015cb-146b-4e97-a185-a2be31860605', now() - interval '6829200 seconds', 0, 0, now() - interval '10810800 seconds', now() - interval '6829200 seconds'),
  ('599f8ce7-44ab-4eb3-808f-0632ff712b21', 'c55a5d9c-669f-4148-a071-64490603627e', '90dc4445-7cd1-4c65-8972-13780e0baccb', '8df955a6-2843-412e-9b19-4fbb3f8810c4', now() - interval '1558800 seconds', 0, 0, now() - interval '5540400 seconds', now() - interval '1558800 seconds'),
  ('4c4efd46-6783-4ea6-a0da-7c6b8d5b6904', 'c63ddff5-2796-40ad-9976-69681714f13b', '523f9ced-4418-400d-9985-38b8eef15a33', '8df955a6-2843-412e-9b19-4fbb3f8810c4', now() - interval '4323600 seconds', 0, 0, now() - interval '8305200 seconds', now() - interval '4323600 seconds'),
  ('ab2cc9c1-816c-49a1-aafe-09ccb066b857', '88ee8712-92f4-46fa-b8a5-dfbfba42f840', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '8df955a6-2843-412e-9b19-4fbb3f8810c4', now() - interval '7088400 seconds', 0, 0, now() - interval '11070000 seconds', now() - interval '7088400 seconds'),
  ('a17cef48-2030-412c-a8e4-25fdaa9eee4a', '72533783-c968-4d17-b0a3-ff76a0634d7d', '5faffc6a-66aa-4c26-8070-45b743f90438', '824ae2b5-099a-4361-a0a4-1358deb086bb', now() - interval '1213200 seconds', 0, 0, now() - interval '5194800 seconds', now() - interval '1213200 seconds'),
  ('1207a0d8-cda5-4918-b616-d88d0b96e09a', '155681cf-a99f-4257-8438-cfba8536fda9', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '824ae2b5-099a-4361-a0a4-1358deb086bb', now() - interval '3978000 seconds', 0, 0, now() - interval '7959600 seconds', now() - interval '3978000 seconds'),
  ('0d833391-4deb-433d-be9d-899c7041d967', '1e9ea46e-732b-4c3a-904c-78f30fa2d70c', 'f65b126c-45fb-4c84-91de-17319b415bee', '824ae2b5-099a-4361-a0a4-1358deb086bb', now() - interval '6742800 seconds', 0, 0, now() - interval '10724400 seconds', now() - interval '6742800 seconds'),
  ('24e34312-7005-4076-9453-ef67a7e73320', 'a1a1d7cd-ca28-4ce1-b096-94d86ae03133', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '824ae2b5-099a-4361-a0a4-1358deb086bb', now() - interval '9507600 seconds', 0, 0, now() - interval '13489200 seconds', now() - interval '9507600 seconds'),
  ('0e47f383-93f3-4dc3-bfde-4f1eb8233add', 'bbc0b8d4-68eb-446c-a756-af797ce51556', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'fdb12d58-5e50-41fc-a781-042db45eebda', now() - interval '1558800 seconds', 0, 0, now() - interval '5540400 seconds', now() - interval '1558800 seconds'),
  ('a492f564-b7e7-4664-bcd4-423936679c86', '2575b6f3-e653-43cb-aa60-bc5e5eebb92d', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'fdb12d58-5e50-41fc-a781-042db45eebda', now() - interval '4323600 seconds', 0, 0, now() - interval '8305200 seconds', now() - interval '4323600 seconds'),
  ('ef1f4c9d-81d7-4ab9-8614-2798f2431fa3', '37eb5fc2-d449-499e-bed6-5ca754822fb0', '523f9ced-4418-400d-9985-38b8eef15a33', 'fdb12d58-5e50-41fc-a781-042db45eebda', now() - interval '7088400 seconds', 0, 0, now() - interval '11070000 seconds', now() - interval '7088400 seconds'),
  ('5c242bbe-ab2b-4672-a5ca-0bb3a19af9fc', '00f54001-8e99-4b45-a91f-f6dc467bea37', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'fdb12d58-5e50-41fc-a781-042db45eebda', now() - interval '9248400 seconds', 0, 0, now() - interval '13230000 seconds', now() - interval '9248400 seconds'),
  ('c485a59f-8e2b-460f-99b6-627aee30ac19', 'f7456588-d5b9-4580-a099-45cd0f6d7e2a', '5faffc6a-66aa-4c26-8070-45b743f90438', 'e6b7346d-23d1-49a1-8f41-5a1884013253', now() - interval '1299600 seconds', 0, 0, now() - interval '5281200 seconds', now() - interval '1299600 seconds'),
  ('da5a7d50-0a15-4e10-9d5e-b5351f29e312', 'af680327-5e2d-413f-b20a-98c2bd1e9d01', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'e6b7346d-23d1-49a1-8f41-5a1884013253', now() - interval '4064400 seconds', 0, 0, now() - interval '8046000 seconds', now() - interval '4064400 seconds'),
  ('15fa3669-cf5b-45d5-95a8-af648e37937f', 'a2177386-6b66-4162-90c8-21bb87f558e4', 'f65b126c-45fb-4c84-91de-17319b415bee', 'e6b7346d-23d1-49a1-8f41-5a1884013253', now() - interval '6829200 seconds', 0, 0, now() - interval '10810800 seconds', now() - interval '6829200 seconds'),
  ('8a71292f-87a3-4893-ba06-93d2002ddf69', '25ba9a78-0fe8-405c-8465-0095909ffeda', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', now() - interval '1558800 seconds', 0, 0, now() - interval '5540400 seconds', now() - interval '1558800 seconds'),
  ('51aa5ace-afda-4086-8837-e10b8a99b8cc', 'df336fb1-4d10-4111-8f26-bd44f54af7a7', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', now() - interval '4323600 seconds', 0, 0, now() - interval '8305200 seconds', now() - interval '4323600 seconds'),
  ('d30cd4ad-05bb-4a0d-8f5e-9a70e5d712f3', '9cc782b2-bd1c-492a-acfc-c60f2cf05160', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', now() - interval '7088400 seconds', 0, 0, now() - interval '11070000 seconds', now() - interval '7088400 seconds'),
  ('c3469c34-2856-47a8-bd62-1731f7dbf716', '4363d6a3-f344-4287-8616-ed863d2c591d', '523f9ced-4418-400d-9985-38b8eef15a33', 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', now() - interval '9248400 seconds', 0, 0, now() - interval '13230000 seconds', now() - interval '9248400 seconds'),
  ('07145fd3-e608-445f-8621-9236d9e29aed', '74b87e04-4a58-4ff0-a2d6-edc1bb70bac6', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'b37df0cc-6d50-4e90-aa12-8209ee43478e', now() - interval '1299600 seconds', 0, 0, now() - interval '5281200 seconds', now() - interval '1299600 seconds'),
  ('a0c39422-308b-4282-8e23-727fcf791170', '7fc053bd-1593-4435-ae18-3a40774c3de3', '5faffc6a-66aa-4c26-8070-45b743f90438', 'b37df0cc-6d50-4e90-aa12-8209ee43478e', now() - interval '4064400 seconds', 0, 0, now() - interval '8046000 seconds', now() - interval '4064400 seconds'),
  ('bda91861-302c-4ac9-b8a6-81f4c172cbf7', 'b8dddbde-a768-47ce-9dc8-66db26a4183c', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'b37df0cc-6d50-4e90-aa12-8209ee43478e', now() - interval '6829200 seconds', 0, 0, now() - interval '10810800 seconds', now() - interval '6829200 seconds'),
  ('08cb0468-b380-4534-a923-57058a645fea', 'c879013f-9e9b-47bb-b5bc-a2627339ca59', 'f65b126c-45fb-4c84-91de-17319b415bee', 'c4c776a4-9bff-4134-ab55-389150e32bc6', now() - interval '1558800 seconds', 0, 0, now() - interval '5540400 seconds', now() - interval '1558800 seconds'),
  ('679d7707-7876-456b-afbf-920a38157ec1', 'ef9969f0-08b1-45c4-8fb2-87eda4330152', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'c4c776a4-9bff-4134-ab55-389150e32bc6', now() - interval '4323600 seconds', 0, 0, now() - interval '8305200 seconds', now() - interval '4323600 seconds'),
  ('343095e6-7dc9-483e-bab4-7c8302ec3aa4', '96d40b89-24f8-4419-8aff-f8fc1340b1bf', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', '4c57866f-9825-4603-b41e-a352c0a571e9', now() - interval '97200 seconds', 0, 0, now() - interval '97200 seconds', now() - interval '97200 seconds'),
  ('5ac1456e-c4bb-4582-bd2e-73d3dc08166c', '1fee38bd-78e8-4e09-a7f5-f070177a22e3', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', now() - interval '266400 seconds', 0, 0, now() - interval '532800 seconds', now() - interval '266400 seconds'),
  ('517922cf-7a38-475f-9bd4-ad9aa57f8609', '14e66304-fc3c-4874-95f9-6d315b9e9fc6', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', now() - interval '1011600 seconds', 1, 0, now() - interval '1267200 seconds', now() - interval '1011600 seconds'),
  ('f7e359d4-47b0-4834-8b98-e7d957c80236', '68a6e63f-2ec3-479f-929d-e9d21367af59', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'a04f5938-729a-4818-bb94-3f4d9952b17a', now() - interval '781200 seconds', 0, 0, now() - interval '4762800 seconds', now() - interval '781200 seconds'),
  ('ddc478cd-c45c-4dc9-9662-4e3852391513', '590bc0de-7947-45c2-a0cf-370bc6d1fd3c', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', now() - interval '615600 seconds', 1, 0, now() - interval '694800 seconds', now() - interval '615600 seconds'),
  ('740e00c2-440a-4386-a6a1-4a072e2f3910', '7f6154b1-4e76-4d4d-913d-d7f49578dca7', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', '820db023-6998-4e97-84c3-fa3e34fbc0bd', now() - interval '1735200 seconds', 0, 0, now() - interval '1735200 seconds', now() - interval '1735200 seconds'),
  ('619857f3-1bd3-4b93-aed0-793e62ed7f0d', 'c5e87f78-7112-4ae8-81ba-ad0530cde3da', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', now() - interval '784800 seconds', 0, 0, now() - interval '784800 seconds', now() - interval '784800 seconds'),
  ('33680688-bc86-4aa8-a8d8-642d3c8a058a', 'e391bba3-d05e-4bd3-9eb8-e836dd5a3e1d', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '4c57866f-9825-4603-b41e-a352c0a571e9', now() - interval '244800 seconds', 0, 0, now() - interval '356400 seconds', now() - interval '244800 seconds'),
  ('3d17e101-99ea-4d0d-a425-d53c4251cf97', '3cf567b2-f896-43c6-a6ba-c87fcd1e3660', 'f65b126c-45fb-4c84-91de-17319b415bee', '4c57866f-9825-4603-b41e-a352c0a571e9', now() - interval '64800 seconds', 0, 1, now() - interval '2602800 seconds', now() - interval '64800 seconds'),
  ('de3a1486-c60f-4eda-b6ee-431b1f468044', 'a10b8015-fcb6-4041-878b-5228afbf73db', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '4c57866f-9825-4603-b41e-a352c0a571e9', now() - interval '1872000 seconds', 0, 0, now() - interval '2170800 seconds', now() - interval '1872000 seconds'),
  ('eb8aa427-af2c-4df7-8ee2-7ea2915c4261', '45e7cfbc-0782-44cc-8e86-4d09ad149e1e', '5faffc6a-66aa-4c26-8070-45b743f90438', '4af57557-e806-4417-b4af-ec9aa6f99bd1', now() - interval '165600 seconds', 0, 0, now() - interval '165600 seconds', now() - interval '165600 seconds'),
  ('8f4d319d-31f9-421d-b7f6-38c8927104a3', '47a0b60e-c656-4bae-bedd-0a7b611134ac', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '4c57866f-9825-4603-b41e-a352c0a571e9', now() - interval '140400 seconds', 0, 0, now() - interval '140400 seconds', now() - interval '140400 seconds');

insert into public.messages (id, conversation_id, sender_id, kind, body, attachments, has_masked_content, read_at, created_at, updated_at) values
  ('487fbbb1-662c-4da5-a766-6aecdbd62867', '31da7652-7df8-4db6-b151-98c7cd92ebe0', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5281200 seconds', now() - interval '5281200 seconds', now() - interval '5281200 seconds'),
  ('0613ceb2-d025-40fe-bffa-beb7137b8220', '31da7652-7df8-4db6-b151-98c7cd92ebe0', '4c57866f-9825-4603-b41e-a352c0a571e9', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5270400 seconds', now() - interval '5270400 seconds', now() - interval '5270400 seconds'),
  ('acb022a3-cad2-4e2b-9088-606e23b789dd', '31da7652-7df8-4db6-b151-98c7cd92ebe0', '4c57866f-9825-4603-b41e-a352c0a571e9', 'system', 'Devis n° 1 envoyé : 500 €', null, false, now() - interval '5191200 seconds', now() - interval '5191200 seconds', now() - interval '5191200 seconds'),
  ('de04ca04-1124-4a4c-ac61-1989a1fbeb86', '31da7652-7df8-4db6-b151-98c7cd92ebe0', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-11-15', null, false, now() - interval '4989600 seconds', now() - interval '4989600 seconds', now() - interval '4989600 seconds'),
  ('e90c9fbd-0657-45c1-a566-1ea85dd76ea3', '31da7652-7df8-4db6-b151-98c7cd92ebe0', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1299600 seconds', now() - interval '1299600 seconds', now() - interval '1299600 seconds'),
  ('222a27de-843b-449a-b126-9f030d2f48fc', '1a7a66d1-5bde-407d-aed6-23fc95ed9227', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8046000 seconds', now() - interval '8046000 seconds', now() - interval '8046000 seconds'),
  ('31c54d3f-6d59-43b7-a631-b48a59c4fb19', '1a7a66d1-5bde-407d-aed6-23fc95ed9227', '4c57866f-9825-4603-b41e-a352c0a571e9', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8035200 seconds', now() - interval '8035200 seconds', now() - interval '8035200 seconds'),
  ('58e5b5f0-7ab3-4068-9f95-79858abe3212', '1a7a66d1-5bde-407d-aed6-23fc95ed9227', '4c57866f-9825-4603-b41e-a352c0a571e9', 'system', 'Devis n° 1 envoyé : 550 €', null, false, now() - interval '7956000 seconds', now() - interval '7956000 seconds', now() - interval '7956000 seconds'),
  ('00205789-5817-42cd-af18-a474f9cbe27f', '1a7a66d1-5bde-407d-aed6-23fc95ed9227', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-10-14', null, false, now() - interval '7754400 seconds', now() - interval '7754400 seconds', now() - interval '7754400 seconds'),
  ('943a4299-ff9e-4801-b73c-96cc224e718f', '1a7a66d1-5bde-407d-aed6-23fc95ed9227', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4064400 seconds', now() - interval '4064400 seconds', now() - interval '4064400 seconds'),
  ('652066c0-0a6b-4c8c-b522-b2fd2fac3b62', '1efed418-db98-4658-b388-b2ed3142995a', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10810800 seconds', now() - interval '10810800 seconds', now() - interval '10810800 seconds'),
  ('ffc7576b-66a0-45f7-87ce-954eaac73c05', '1efed418-db98-4658-b388-b2ed3142995a', '4c57866f-9825-4603-b41e-a352c0a571e9', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10800000 seconds', now() - interval '10800000 seconds', now() - interval '10800000 seconds'),
  ('83bbed9a-7d83-46da-8914-81975af4cfe8', '1efed418-db98-4658-b388-b2ed3142995a', '4c57866f-9825-4603-b41e-a352c0a571e9', 'system', 'Devis n° 1 envoyé : 600 €', null, false, now() - interval '10720800 seconds', now() - interval '10720800 seconds', now() - interval '10720800 seconds'),
  ('aa9d5ba5-5f73-4fe5-9277-9388f3a3522b', '1efed418-db98-4658-b388-b2ed3142995a', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'system', 'Réservation confirmée pour le 2026-09-12', null, false, now() - interval '10519200 seconds', now() - interval '10519200 seconds', now() - interval '10519200 seconds'),
  ('0bcac70c-9a2e-4820-8d8b-9e696fb80e2e', '1efed418-db98-4658-b388-b2ed3142995a', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6829200 seconds', now() - interval '6829200 seconds', now() - interval '6829200 seconds'),
  ('3f2230e7-c41a-406b-a982-99ea7f4edc41', 'd17cd8df-9c1e-434f-a684-fc5a13dc64d9', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13575600 seconds', now() - interval '13575600 seconds', now() - interval '13575600 seconds'),
  ('31d1a146-c96d-433e-a665-87634a259824', 'd17cd8df-9c1e-434f-a684-fc5a13dc64d9', '4c57866f-9825-4603-b41e-a352c0a571e9', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13564800 seconds', now() - interval '13564800 seconds', now() - interval '13564800 seconds'),
  ('90af6dc1-7bd0-45c9-a2ca-d1d408ac2977', 'd17cd8df-9c1e-434f-a684-fc5a13dc64d9', '4c57866f-9825-4603-b41e-a352c0a571e9', 'system', 'Devis n° 1 envoyé : 650 €', null, false, now() - interval '13485600 seconds', now() - interval '13485600 seconds', now() - interval '13485600 seconds'),
  ('86ff9348-ff24-4034-97ac-2ce5d19dbd6a', 'd17cd8df-9c1e-434f-a684-fc5a13dc64d9', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'system', 'Réservation confirmée pour le 2026-08-11', null, false, now() - interval '13284000 seconds', now() - interval '13284000 seconds', now() - interval '13284000 seconds'),
  ('f78a44d8-d8da-4f70-85c1-15a53c24223a', 'd17cd8df-9c1e-434f-a684-fc5a13dc64d9', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9594000 seconds', now() - interval '9594000 seconds', now() - interval '9594000 seconds'),
  ('f305d791-a414-43b5-90df-ba94946fb807', '691b5efe-b91f-43b2-87de-c293c746b2bc', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '16340400 seconds', now() - interval '16340400 seconds', now() - interval '16340400 seconds'),
  ('0a65e712-35ea-474e-ae43-5b1f6e3069c0', '691b5efe-b91f-43b2-87de-c293c746b2bc', '4c57866f-9825-4603-b41e-a352c0a571e9', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '16329600 seconds', now() - interval '16329600 seconds', now() - interval '16329600 seconds'),
  ('f3ca9783-2d1d-473b-837c-78d65450befd', '691b5efe-b91f-43b2-87de-c293c746b2bc', '4c57866f-9825-4603-b41e-a352c0a571e9', 'system', 'Devis n° 1 envoyé : 450 €', null, false, now() - interval '16250400 seconds', now() - interval '16250400 seconds', now() - interval '16250400 seconds'),
  ('8a159964-9e6a-4fdc-90cc-55d1a4d6e6a6', '691b5efe-b91f-43b2-87de-c293c746b2bc', '523f9ced-4418-400d-9985-38b8eef15a33', 'system', 'Réservation confirmée pour le 2026-07-10', null, false, now() - interval '16048800 seconds', now() - interval '16048800 seconds', now() - interval '16048800 seconds'),
  ('d4a1f09d-db91-4091-976a-411040af26c3', '691b5efe-b91f-43b2-87de-c293c746b2bc', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '12358800 seconds', now() - interval '12358800 seconds', now() - interval '12358800 seconds'),
  ('41a6cfbe-4b9d-48aa-9b2d-f22be3c4f51c', 'fc167fdd-8fca-47f9-a112-9cf817eed863', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '19105200 seconds', now() - interval '19105200 seconds', now() - interval '19105200 seconds'),
  ('aa08499f-81c6-4207-bae2-7bf24cd108b9', 'fc167fdd-8fca-47f9-a112-9cf817eed863', '4c57866f-9825-4603-b41e-a352c0a571e9', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '19094400 seconds', now() - interval '19094400 seconds', now() - interval '19094400 seconds'),
  ('bfdd2150-f96a-4c78-a337-9bbde1a093b2', 'fc167fdd-8fca-47f9-a112-9cf817eed863', '4c57866f-9825-4603-b41e-a352c0a571e9', 'system', 'Devis n° 1 envoyé : 500 €', null, false, now() - interval '19015200 seconds', now() - interval '19015200 seconds', now() - interval '19015200 seconds'),
  ('fb7cda69-e96d-4a1d-a551-7f8cc895469f', 'fc167fdd-8fca-47f9-a112-9cf817eed863', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'system', 'Réservation confirmée pour le 2026-06-08', null, false, now() - interval '18813600 seconds', now() - interval '18813600 seconds', now() - interval '18813600 seconds'),
  ('6ff3cd2f-74d5-434b-bbfe-1f0a4c8afe89', 'fc167fdd-8fca-47f9-a112-9cf817eed863', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '15123600 seconds', now() - interval '15123600 seconds', now() - interval '15123600 seconds'),
  ('372cfece-62cb-491e-86f3-098383138eec', 'b18a28a4-c5da-43a4-9649-36995c135546', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '21265200 seconds', now() - interval '21265200 seconds', now() - interval '21265200 seconds'),
  ('b88f78ad-1d1b-4ac5-bb32-8928f9448d93', 'b18a28a4-c5da-43a4-9649-36995c135546', '4c57866f-9825-4603-b41e-a352c0a571e9', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '21254400 seconds', now() - interval '21254400 seconds', now() - interval '21254400 seconds'),
  ('a8c94034-643a-4500-822d-8409fed37ab6', 'b18a28a4-c5da-43a4-9649-36995c135546', '4c57866f-9825-4603-b41e-a352c0a571e9', 'system', 'Devis n° 1 envoyé : 550 €', null, false, now() - interval '21175200 seconds', now() - interval '21175200 seconds', now() - interval '21175200 seconds'),
  ('ec9703d3-3821-41d7-a654-caee09f8f78d', 'b18a28a4-c5da-43a4-9649-36995c135546', '5faffc6a-66aa-4c26-8070-45b743f90438', 'system', 'Réservation confirmée pour le 2026-05-14', null, false, now() - interval '20973600 seconds', now() - interval '20973600 seconds', now() - interval '20973600 seconds'),
  ('86463822-01ac-4bba-95c7-2937d53ab190', 'b18a28a4-c5da-43a4-9649-36995c135546', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '17283600 seconds', now() - interval '17283600 seconds', now() - interval '17283600 seconds'),
  ('a32bbc61-58aa-4c61-bd32-d56ce95d4817', 'cae62ebb-e4bb-469b-a9ed-1886157dfa75', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '24030000 seconds', now() - interval '24030000 seconds', now() - interval '24030000 seconds'),
  ('ee4da868-f76d-43ec-a574-1e1de3957e0a', 'cae62ebb-e4bb-469b-a9ed-1886157dfa75', '4c57866f-9825-4603-b41e-a352c0a571e9', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '24019200 seconds', now() - interval '24019200 seconds', now() - interval '24019200 seconds'),
  ('4d201b07-1be8-4173-8645-20d23867bae1', 'cae62ebb-e4bb-469b-a9ed-1886157dfa75', '4c57866f-9825-4603-b41e-a352c0a571e9', 'system', 'Devis n° 1 envoyé : 600 €', null, false, now() - interval '23940000 seconds', now() - interval '23940000 seconds', now() - interval '23940000 seconds'),
  ('19b339e6-3ec1-4166-9476-6e0bc651f8c4', 'cae62ebb-e4bb-469b-a9ed-1886157dfa75', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'system', 'Réservation confirmée pour le 2026-04-12', null, false, now() - interval '23738400 seconds', now() - interval '23738400 seconds', now() - interval '23738400 seconds'),
  ('4043e96e-95dc-4eba-828b-56cb63be2d8c', 'cae62ebb-e4bb-469b-a9ed-1886157dfa75', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '20048400 seconds', now() - interval '20048400 seconds', now() - interval '20048400 seconds'),
  ('36fbc6cf-cc50-44d7-b45a-0992d9525429', '8dde2a2a-8b8f-45ae-90d2-f10ff1e72f98', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5367600 seconds', now() - interval '5367600 seconds', now() - interval '5367600 seconds'),
  ('dd65fdd4-8b9d-46ec-b7b5-8cf1d1006bd6', '8dde2a2a-8b8f-45ae-90d2-f10ff1e72f98', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5356800 seconds', now() - interval '5356800 seconds', now() - interval '5356800 seconds'),
  ('c3471ccd-ecd9-4f61-89b2-1030befb87b3', '8dde2a2a-8b8f-45ae-90d2-f10ff1e72f98', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'system', 'Devis n° 1 envoyé : 600 €', null, false, now() - interval '5277600 seconds', now() - interval '5277600 seconds', now() - interval '5277600 seconds'),
  ('5990a4c2-f6fb-4c1e-8876-e83fa89d8630', '8dde2a2a-8b8f-45ae-90d2-f10ff1e72f98', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-11-14', null, false, now() - interval '5076000 seconds', now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('471afbf3-0904-464b-8075-07f6b3070fad', '8dde2a2a-8b8f-45ae-90d2-f10ff1e72f98', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1386000 seconds', now() - interval '1386000 seconds', now() - interval '1386000 seconds'),
  ('18eaaa88-f86a-4800-a376-ccc56388d4aa', 'f55d9a78-a038-4eb8-bc78-2675eeff9b7a', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8132400 seconds', now() - interval '8132400 seconds', now() - interval '8132400 seconds'),
  ('229a8501-b14b-4dc5-b2f9-f7b49a9740b7', 'f55d9a78-a038-4eb8-bc78-2675eeff9b7a', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8121600 seconds', now() - interval '8121600 seconds', now() - interval '8121600 seconds'),
  ('c3bcb886-8e18-43e2-b507-f243dc10af64', 'f55d9a78-a038-4eb8-bc78-2675eeff9b7a', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'system', 'Devis n° 1 envoyé : 400 €', null, false, now() - interval '8042400 seconds', now() - interval '8042400 seconds', now() - interval '8042400 seconds'),
  ('d10d4827-80df-43bf-aa13-07ca1139f381', 'f55d9a78-a038-4eb8-bc78-2675eeff9b7a', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-10-13', null, false, now() - interval '7840800 seconds', now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('74cfd59d-3ac8-4b95-8fd4-5a00e0dd0bc3', 'f55d9a78-a038-4eb8-bc78-2675eeff9b7a', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4150800 seconds', now() - interval '4150800 seconds', now() - interval '4150800 seconds'),
  ('2a437e64-7583-43d0-8493-0d814504cba6', 'aed66fb1-903b-4c5d-b4c2-20a4474b3147', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10897200 seconds', now() - interval '10897200 seconds', now() - interval '10897200 seconds'),
  ('4a362e9f-4235-4f1b-9778-c222ecfeedb9', 'aed66fb1-903b-4c5d-b4c2-20a4474b3147', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10886400 seconds', now() - interval '10886400 seconds', now() - interval '10886400 seconds'),
  ('e1d4b4be-e908-4e2e-bf84-869b83f2da1c', 'aed66fb1-903b-4c5d-b4c2-20a4474b3147', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'system', 'Devis n° 1 envoyé : 450 €', null, false, now() - interval '10807200 seconds', now() - interval '10807200 seconds', now() - interval '10807200 seconds'),
  ('9333bc91-f286-40f1-b0e2-dd04349d9d07', 'aed66fb1-903b-4c5d-b4c2-20a4474b3147', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'system', 'Réservation confirmée pour le 2026-09-11', null, false, now() - interval '10605600 seconds', now() - interval '10605600 seconds', now() - interval '10605600 seconds'),
  ('97b829d8-88b4-493c-a621-2055dc52073a', 'aed66fb1-903b-4c5d-b4c2-20a4474b3147', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6915600 seconds', now() - interval '6915600 seconds', now() - interval '6915600 seconds'),
  ('93f87c83-a701-49e7-a7d3-0d46f47ea3fd', '6c6a82b2-8b4e-4b16-a6a8-d66f210be300', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13662000 seconds', now() - interval '13662000 seconds', now() - interval '13662000 seconds'),
  ('aa93cc12-1661-420a-8eb8-e5cf0e5e4ec0', '6c6a82b2-8b4e-4b16-a6a8-d66f210be300', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13651200 seconds', now() - interval '13651200 seconds', now() - interval '13651200 seconds'),
  ('e7e324f5-b958-48fd-9ef8-91b86b3047bb', '6c6a82b2-8b4e-4b16-a6a8-d66f210be300', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'system', 'Devis n° 1 envoyé : 500 €', null, false, now() - interval '13572000 seconds', now() - interval '13572000 seconds', now() - interval '13572000 seconds'),
  ('e6ffa29c-3912-4ed8-942f-2b595a1eb8fe', '6c6a82b2-8b4e-4b16-a6a8-d66f210be300', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'system', 'Réservation confirmée pour le 2026-08-10', null, false, now() - interval '13370400 seconds', now() - interval '13370400 seconds', now() - interval '13370400 seconds'),
  ('55148b5c-1eed-4af4-ad5d-b969c833a1be', '6c6a82b2-8b4e-4b16-a6a8-d66f210be300', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9680400 seconds', now() - interval '9680400 seconds', now() - interval '9680400 seconds'),
  ('55f80db5-9b99-4089-b249-ae88d945307b', '1306d6a3-0f87-4de3-8358-b5e6072c383d', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '16426800 seconds', now() - interval '16426800 seconds', now() - interval '16426800 seconds'),
  ('61b40a16-9bf8-4842-8637-a26390685f34', '1306d6a3-0f87-4de3-8358-b5e6072c383d', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '16416000 seconds', now() - interval '16416000 seconds', now() - interval '16416000 seconds'),
  ('b6ae2ef7-5175-4a1f-8954-b4ea013ce991', '1306d6a3-0f87-4de3-8358-b5e6072c383d', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'system', 'Devis n° 1 envoyé : 550 €', null, false, now() - interval '16336800 seconds', now() - interval '16336800 seconds', now() - interval '16336800 seconds'),
  ('ce1fef10-93c3-4d68-94f4-cdfdefe36172', '1306d6a3-0f87-4de3-8358-b5e6072c383d', '523f9ced-4418-400d-9985-38b8eef15a33', 'system', 'Réservation confirmée pour le 2026-07-09', null, false, now() - interval '16135200 seconds', now() - interval '16135200 seconds', now() - interval '16135200 seconds'),
  ('09bfa829-7128-4fcd-970e-b1ccd6d8145f', '1306d6a3-0f87-4de3-8358-b5e6072c383d', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '12445200 seconds', now() - interval '12445200 seconds', now() - interval '12445200 seconds'),
  ('74ac68aa-1b47-4646-a8e6-9c970afa2638', '445b7e04-3e01-4784-9d5d-412157b25fe6', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5194800 seconds', now() - interval '5194800 seconds', now() - interval '5194800 seconds'),
  ('b1b46d3b-f310-4e53-a7a0-b04e50fcfb95', '445b7e04-3e01-4784-9d5d-412157b25fe6', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5184000 seconds', now() - interval '5184000 seconds', now() - interval '5184000 seconds'),
  ('98586724-2a34-474c-8289-8811b319b466', '445b7e04-3e01-4784-9d5d-412157b25fe6', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'system', 'Devis n° 1 envoyé : 550 €', null, false, now() - interval '5104800 seconds', now() - interval '5104800 seconds', now() - interval '5104800 seconds'),
  ('e2e4be5d-1f67-42c1-8927-73504ef1f483', '445b7e04-3e01-4784-9d5d-412157b25fe6', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'system', 'Réservation confirmée pour le 2026-11-16', null, false, now() - interval '4903200 seconds', now() - interval '4903200 seconds', now() - interval '4903200 seconds'),
  ('65091ba3-7e67-4caf-ba31-c4de9147af9d', '445b7e04-3e01-4784-9d5d-412157b25fe6', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1213200 seconds', now() - interval '1213200 seconds', now() - interval '1213200 seconds'),
  ('be6cc7b2-2350-4792-8ea7-6527810ba7e0', '4f6353bd-5a48-45d9-8b7b-02a0f38aa003', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '7959600 seconds', now() - interval '7959600 seconds', now() - interval '7959600 seconds'),
  ('00d8b4b1-d343-4e59-b8f0-ff5c49664e27', '4f6353bd-5a48-45d9-8b7b-02a0f38aa003', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '7948800 seconds', now() - interval '7948800 seconds', now() - interval '7948800 seconds'),
  ('475fdf78-b6fc-4004-b06a-4e4de4bb555a', '4f6353bd-5a48-45d9-8b7b-02a0f38aa003', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'system', 'Devis n° 1 envoyé : 350 €', null, false, now() - interval '7869600 seconds', now() - interval '7869600 seconds', now() - interval '7869600 seconds'),
  ('ea1e463f-8882-4663-9409-d83ac75520d9', '4f6353bd-5a48-45d9-8b7b-02a0f38aa003', '5faffc6a-66aa-4c26-8070-45b743f90438', 'system', 'Réservation confirmée pour le 2026-10-15', null, false, now() - interval '7668000 seconds', now() - interval '7668000 seconds', now() - interval '7668000 seconds'),
  ('da8320de-0449-4396-a01d-81737abf6ebc', '4f6353bd-5a48-45d9-8b7b-02a0f38aa003', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '3978000 seconds', now() - interval '3978000 seconds', now() - interval '3978000 seconds'),
  ('a16598bd-0936-44dd-8067-9d58cb679463', '8880dbde-aa55-4f12-855f-25bb96a06e5c', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10724400 seconds', now() - interval '10724400 seconds', now() - interval '10724400 seconds'),
  ('965dc304-1933-4738-b727-b7f90f8c1146', '8880dbde-aa55-4f12-855f-25bb96a06e5c', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10713600 seconds', now() - interval '10713600 seconds', now() - interval '10713600 seconds'),
  ('6fd0ea9b-a18f-4cc7-9e92-ba66c8f6b675', '8880dbde-aa55-4f12-855f-25bb96a06e5c', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'system', 'Devis n° 1 envoyé : 400 €', null, false, now() - interval '10634400 seconds', now() - interval '10634400 seconds', now() - interval '10634400 seconds'),
  ('aca77c8a-6b67-436a-81e2-daefa55feb98', '8880dbde-aa55-4f12-855f-25bb96a06e5c', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'system', 'Réservation confirmée pour le 2026-09-13', null, false, now() - interval '10432800 seconds', now() - interval '10432800 seconds', now() - interval '10432800 seconds'),
  ('3c7ee352-353d-403e-a05c-575fa0496600', '8880dbde-aa55-4f12-855f-25bb96a06e5c', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6742800 seconds', now() - interval '6742800 seconds', now() - interval '6742800 seconds'),
  ('25e393c3-2fea-4d6b-b595-75168669bb3d', '981c013f-056c-442f-a6a1-9cc2ffac81f9', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13489200 seconds', now() - interval '13489200 seconds', now() - interval '13489200 seconds'),
  ('29a34118-05fe-4520-b7da-11e56e3d1e7a', '981c013f-056c-442f-a6a1-9cc2ffac81f9', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13478400 seconds', now() - interval '13478400 seconds', now() - interval '13478400 seconds'),
  ('251ed3d1-cb43-4ce5-82f8-b6d4c688b447', '981c013f-056c-442f-a6a1-9cc2ffac81f9', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'system', 'Devis n° 1 envoyé : 450 €', null, false, now() - interval '13399200 seconds', now() - interval '13399200 seconds', now() - interval '13399200 seconds'),
  ('73bfcbfe-e953-43da-8d46-ee6b15ddf15c', '981c013f-056c-442f-a6a1-9cc2ffac81f9', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-08-12', null, false, now() - interval '13197600 seconds', now() - interval '13197600 seconds', now() - interval '13197600 seconds'),
  ('dc2145df-d271-42f7-acfb-78327eea04f9', '981c013f-056c-442f-a6a1-9cc2ffac81f9', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9507600 seconds', now() - interval '9507600 seconds', now() - interval '9507600 seconds'),
  ('bc2e95a4-763b-498c-82e5-5211d6efe2e6', 'bf3c69f0-7fa8-41b0-9530-49cd947c0cf2', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '16254000 seconds', now() - interval '16254000 seconds', now() - interval '16254000 seconds'),
  ('06baecdd-6b6e-4501-8983-3d5072c82303', 'bf3c69f0-7fa8-41b0-9530-49cd947c0cf2', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '16243200 seconds', now() - interval '16243200 seconds', now() - interval '16243200 seconds'),
  ('9882972a-674f-4886-a942-66972ed054b8', 'bf3c69f0-7fa8-41b0-9530-49cd947c0cf2', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'system', 'Devis n° 1 envoyé : 500 €', null, false, now() - interval '16164000 seconds', now() - interval '16164000 seconds', now() - interval '16164000 seconds'),
  ('d58a9bbb-3f17-4093-a7fc-7a4e74d32a15', 'bf3c69f0-7fa8-41b0-9530-49cd947c0cf2', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-07-11', null, false, now() - interval '15962400 seconds', now() - interval '15962400 seconds', now() - interval '15962400 seconds'),
  ('d544b8a1-1f4a-4099-9057-ef241b764457', 'bf3c69f0-7fa8-41b0-9530-49cd947c0cf2', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '12272400 seconds', now() - interval '12272400 seconds', now() - interval '12272400 seconds'),
  ('2066a4a8-0303-4244-980d-f4f515ae7a4a', '66770b89-4ae2-45f5-9db6-fadc7b70bfdf', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '19018800 seconds', now() - interval '19018800 seconds', now() - interval '19018800 seconds'),
  ('1eb00013-ca6e-4eef-9eee-84663c11f3cd', '66770b89-4ae2-45f5-9db6-fadc7b70bfdf', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '19008000 seconds', now() - interval '19008000 seconds', now() - interval '19008000 seconds'),
  ('b85f3462-6f57-49d2-823e-a4ef0753add0', '66770b89-4ae2-45f5-9db6-fadc7b70bfdf', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'system', 'Devis n° 1 envoyé : 550 €', null, false, now() - interval '18928800 seconds', now() - interval '18928800 seconds', now() - interval '18928800 seconds'),
  ('eaa874ed-553d-471d-a710-d1202b5d89d3', '66770b89-4ae2-45f5-9db6-fadc7b70bfdf', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'system', 'Réservation confirmée pour le 2026-06-09', null, false, now() - interval '18727200 seconds', now() - interval '18727200 seconds', now() - interval '18727200 seconds'),
  ('dae23c74-653a-4978-b8f3-0fa130ec76f6', '66770b89-4ae2-45f5-9db6-fadc7b70bfdf', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '15037200 seconds', now() - interval '15037200 seconds', now() - interval '15037200 seconds'),
  ('a20cc96f-d489-48a3-8237-6b427ea3fac9', 'bc26e2b9-229e-4809-afa2-121cd529eacf', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5713200 seconds', now() - interval '5713200 seconds', now() - interval '5713200 seconds'),
  ('6945fb0e-5050-45d6-a0f4-f43bb52c8b2c', 'bc26e2b9-229e-4809-afa2-121cd529eacf', 'a04f5938-729a-4818-bb94-3f4d9952b17a', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5702400 seconds', now() - interval '5702400 seconds', now() - interval '5702400 seconds'),
  ('a0143ef9-4761-4d91-b94c-c95c4e058f6f', 'bc26e2b9-229e-4809-afa2-121cd529eacf', 'a04f5938-729a-4818-bb94-3f4d9952b17a', 'system', 'Devis n° 1 envoyé : 150 €', null, false, now() - interval '5623200 seconds', now() - interval '5623200 seconds', now() - interval '5623200 seconds'),
  ('3e861f20-0a3a-4cdc-b0c6-184d9cdd6442', 'bc26e2b9-229e-4809-afa2-121cd529eacf', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'system', 'Réservation confirmée pour le 2026-11-10', null, false, now() - interval '5421600 seconds', now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('4bce6531-e65a-4655-a98d-8dac9a3770e7', 'bc26e2b9-229e-4809-afa2-121cd529eacf', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1731600 seconds', now() - interval '1731600 seconds', now() - interval '1731600 seconds'),
  ('92558ff8-2115-4e90-91ce-d65d358c781a', '5a98c2e0-a5f2-4274-a71b-610de287b4a2', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '7873200 seconds', now() - interval '7873200 seconds', now() - interval '7873200 seconds'),
  ('affecc23-edc7-49db-92af-832ee218d25d', '5a98c2e0-a5f2-4274-a71b-610de287b4a2', 'a04f5938-729a-4818-bb94-3f4d9952b17a', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '7862400 seconds', now() - interval '7862400 seconds', now() - interval '7862400 seconds'),
  ('09627832-949a-48ee-8221-e177d1dccaa0', '5a98c2e0-a5f2-4274-a71b-610de287b4a2', 'a04f5938-729a-4818-bb94-3f4d9952b17a', 'system', 'Devis n° 1 envoyé : 200 €', null, false, now() - interval '7783200 seconds', now() - interval '7783200 seconds', now() - interval '7783200 seconds'),
  ('ec5b493d-9e18-4bb1-a78d-41681c38b723', '5a98c2e0-a5f2-4274-a71b-610de287b4a2', '523f9ced-4418-400d-9985-38b8eef15a33', 'system', 'Réservation confirmée pour le 2026-10-16', null, false, now() - interval '7581600 seconds', now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('e1537384-3446-43fc-ae88-3c49605d3406', '5a98c2e0-a5f2-4274-a71b-610de287b4a2', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '3891600 seconds', now() - interval '3891600 seconds', now() - interval '3891600 seconds'),
  ('3513f6bf-5293-44a7-a858-d74a18264399', 'c42e540b-d87a-419f-b0e2-d79e5da2b545', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10638000 seconds', now() - interval '10638000 seconds', now() - interval '10638000 seconds'),
  ('2578d15e-c1f3-4cca-b34d-c1c3cb90917c', 'c42e540b-d87a-419f-b0e2-d79e5da2b545', 'a04f5938-729a-4818-bb94-3f4d9952b17a', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10627200 seconds', now() - interval '10627200 seconds', now() - interval '10627200 seconds'),
  ('036f0109-64ea-43bd-b13f-c734b82d2aff', 'c42e540b-d87a-419f-b0e2-d79e5da2b545', 'a04f5938-729a-4818-bb94-3f4d9952b17a', 'system', 'Devis n° 1 envoyé : 250 €', null, false, now() - interval '10548000 seconds', now() - interval '10548000 seconds', now() - interval '10548000 seconds'),
  ('5c345f70-e4a4-4998-a1bc-9c45491f7a92', 'c42e540b-d87a-419f-b0e2-d79e5da2b545', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'system', 'Réservation confirmée pour le 2026-09-14', null, false, now() - interval '10346400 seconds', now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('6326ffe2-416e-497a-8ced-34a7b7f6eb90', 'c42e540b-d87a-419f-b0e2-d79e5da2b545', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6656400 seconds', now() - interval '6656400 seconds', now() - interval '6656400 seconds'),
  ('c977cb93-77e2-4f97-b877-945eecb5318d', '5c8f093a-22fd-4fc2-8558-77e70dd04928', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5367600 seconds', now() - interval '5367600 seconds', now() - interval '5367600 seconds'),
  ('cb2e7028-372f-41ac-aeb0-1dcdc651b80a', '5c8f093a-22fd-4fc2-8558-77e70dd04928', '4d486a6a-1ab1-4622-be04-7537d5ab8d78', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5356800 seconds', now() - interval '5356800 seconds', now() - interval '5356800 seconds'),
  ('800c8421-986b-4a21-b736-cedccc198217', '5c8f093a-22fd-4fc2-8558-77e70dd04928', '4d486a6a-1ab1-4622-be04-7537d5ab8d78', 'system', 'Devis n° 1 envoyé : 950 €', null, false, now() - interval '5277600 seconds', now() - interval '5277600 seconds', now() - interval '5277600 seconds'),
  ('140dc68e-a28d-46de-9e63-50f365cfc8ec', '5c8f093a-22fd-4fc2-8558-77e70dd04928', '5faffc6a-66aa-4c26-8070-45b743f90438', 'system', 'Réservation confirmée pour le 2026-11-14', null, false, now() - interval '5076000 seconds', now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('4cd494ef-b497-410b-924f-a7ba2f473889', '5c8f093a-22fd-4fc2-8558-77e70dd04928', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1386000 seconds', now() - interval '1386000 seconds', now() - interval '1386000 seconds'),
  ('85aa07f4-a3fc-42c0-b56d-8779e18fb4b6', '27bb25c5-f82c-474d-b718-b018a67ecb6b', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8132400 seconds', now() - interval '8132400 seconds', now() - interval '8132400 seconds'),
  ('9570406d-5cdd-4885-bead-6cd8dc00c793', '27bb25c5-f82c-474d-b718-b018a67ecb6b', '4d486a6a-1ab1-4622-be04-7537d5ab8d78', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8121600 seconds', now() - interval '8121600 seconds', now() - interval '8121600 seconds'),
  ('eb4430fa-39aa-4ea2-8028-aa6febcc8e88', '27bb25c5-f82c-474d-b718-b018a67ecb6b', '4d486a6a-1ab1-4622-be04-7537d5ab8d78', 'system', 'Devis n° 1 envoyé : 1 000 €', null, false, now() - interval '8042400 seconds', now() - interval '8042400 seconds', now() - interval '8042400 seconds'),
  ('52e37bcb-2c71-4e7f-9cd8-89e62ee235a5', '27bb25c5-f82c-474d-b718-b018a67ecb6b', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'system', 'Réservation confirmée pour le 2026-10-13', null, false, now() - interval '7840800 seconds', now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('8a17e167-29f9-476f-879a-846ad01fff01', '27bb25c5-f82c-474d-b718-b018a67ecb6b', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4150800 seconds', now() - interval '4150800 seconds', now() - interval '4150800 seconds'),
  ('7cc751c6-cee2-4252-847d-71e39af6bae4', 'd75968ac-1ac8-44e8-add8-cab92293876e', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10897200 seconds', now() - interval '10897200 seconds', now() - interval '10897200 seconds'),
  ('f5930c25-7ed5-4919-b08f-7e08447474eb', 'd75968ac-1ac8-44e8-add8-cab92293876e', '4d486a6a-1ab1-4622-be04-7537d5ab8d78', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10886400 seconds', now() - interval '10886400 seconds', now() - interval '10886400 seconds'),
  ('56c0778c-628e-4ac4-aba3-88e9c08930ee', 'd75968ac-1ac8-44e8-add8-cab92293876e', '4d486a6a-1ab1-4622-be04-7537d5ab8d78', 'system', 'Devis n° 1 envoyé : 800 €', null, false, now() - interval '10807200 seconds', now() - interval '10807200 seconds', now() - interval '10807200 seconds'),
  ('4abd07eb-3414-4123-a5e6-7fcefb985ec5', 'd75968ac-1ac8-44e8-add8-cab92293876e', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-09-11', null, false, now() - interval '10605600 seconds', now() - interval '10605600 seconds', now() - interval '10605600 seconds'),
  ('ceb19e1a-afdb-4e56-a72c-6c17abc5f2a8', 'd75968ac-1ac8-44e8-add8-cab92293876e', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6915600 seconds', now() - interval '6915600 seconds', now() - interval '6915600 seconds'),
  ('df2ff319-b4c8-4f9d-9554-814c731f944f', '9b4bbb07-7a15-45d3-8aba-eafa322a5581', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13662000 seconds', now() - interval '13662000 seconds', now() - interval '13662000 seconds'),
  ('b0161740-c4c5-41f8-933a-9d7d807d5e22', '9b4bbb07-7a15-45d3-8aba-eafa322a5581', '4d486a6a-1ab1-4622-be04-7537d5ab8d78', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13651200 seconds', now() - interval '13651200 seconds', now() - interval '13651200 seconds'),
  ('f006600f-4d21-4787-aae5-7db298385fa9', '9b4bbb07-7a15-45d3-8aba-eafa322a5581', '4d486a6a-1ab1-4622-be04-7537d5ab8d78', 'system', 'Devis n° 1 envoyé : 850 €', null, false, now() - interval '13572000 seconds', now() - interval '13572000 seconds', now() - interval '13572000 seconds'),
  ('f94e82ae-16f9-4e2a-8b30-f3eb22a4390c', '9b4bbb07-7a15-45d3-8aba-eafa322a5581', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-08-10', null, false, now() - interval '13370400 seconds', now() - interval '13370400 seconds', now() - interval '13370400 seconds'),
  ('ca494830-ca7f-45b4-8fd1-8505b7346352', '9b4bbb07-7a15-45d3-8aba-eafa322a5581', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9680400 seconds', now() - interval '9680400 seconds', now() - interval '9680400 seconds'),
  ('7183e9c9-472b-4b49-9f54-aff4264213bf', '67ded9e6-a24c-4dc6-96ce-9433fd011164', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5713200 seconds', now() - interval '5713200 seconds', now() - interval '5713200 seconds'),
  ('65b215ca-478a-4302-b4d1-a07f6445f718', '67ded9e6-a24c-4dc6-96ce-9433fd011164', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5702400 seconds', now() - interval '5702400 seconds', now() - interval '5702400 seconds'),
  ('28db83db-fd07-44df-accf-c03687dcc1f5', '67ded9e6-a24c-4dc6-96ce-9433fd011164', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', 'system', 'Devis n° 1 envoyé : 1 300 €', null, false, now() - interval '5623200 seconds', now() - interval '5623200 seconds', now() - interval '5623200 seconds'),
  ('8069c8fc-3f55-4828-a410-45311fe81b1e', '67ded9e6-a24c-4dc6-96ce-9433fd011164', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'system', 'Réservation confirmée pour le 2026-11-10', null, false, now() - interval '5421600 seconds', now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('db8d7955-1cba-4a8d-b60c-c8702292f0db', '67ded9e6-a24c-4dc6-96ce-9433fd011164', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1731600 seconds', now() - interval '1731600 seconds', now() - interval '1731600 seconds'),
  ('aa363d36-c6da-4106-aee6-0f0b5e4b0a14', 'f1575c61-a66c-4a41-86ad-37e4bb87a2b7', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '7873200 seconds', now() - interval '7873200 seconds', now() - interval '7873200 seconds'),
  ('bbf9f297-9ea2-4913-a0b4-c1d2ae3e7af1', 'f1575c61-a66c-4a41-86ad-37e4bb87a2b7', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '7862400 seconds', now() - interval '7862400 seconds', now() - interval '7862400 seconds'),
  ('006a78b8-d5c6-420c-bfe3-bf1da3a160da', 'f1575c61-a66c-4a41-86ad-37e4bb87a2b7', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', 'system', 'Devis n° 1 envoyé : 1 350 €', null, false, now() - interval '7783200 seconds', now() - interval '7783200 seconds', now() - interval '7783200 seconds'),
  ('b9e34df1-caf9-4d81-97a2-766c084c59a7', 'f1575c61-a66c-4a41-86ad-37e4bb87a2b7', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'system', 'Réservation confirmée pour le 2026-10-16', null, false, now() - interval '7581600 seconds', now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('7bbb5e55-ab30-42c1-930f-bf60c2c0d5db', 'f1575c61-a66c-4a41-86ad-37e4bb87a2b7', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '3891600 seconds', now() - interval '3891600 seconds', now() - interval '3891600 seconds'),
  ('2097adfc-b5fd-474c-a4f1-fde1c016001e', '3c794868-b139-4ecc-8e63-3db5847936aa', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10638000 seconds', now() - interval '10638000 seconds', now() - interval '10638000 seconds'),
  ('5c27d797-1233-40b7-ae36-59824e6c5ff1', '3c794868-b139-4ecc-8e63-3db5847936aa', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10627200 seconds', now() - interval '10627200 seconds', now() - interval '10627200 seconds'),
  ('4a642236-2915-419a-8cf3-e27bfe78ef14', '3c794868-b139-4ecc-8e63-3db5847936aa', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', 'system', 'Devis n° 1 envoyé : 1 400 €', null, false, now() - interval '10548000 seconds', now() - interval '10548000 seconds', now() - interval '10548000 seconds'),
  ('11b1cec9-0b05-4aa5-bc56-dd64c66ff8bf', '3c794868-b139-4ecc-8e63-3db5847936aa', '523f9ced-4418-400d-9985-38b8eef15a33', 'system', 'Réservation confirmée pour le 2026-09-14', null, false, now() - interval '10346400 seconds', now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('6a772d30-45c0-42e0-840c-e33557624852', '3c794868-b139-4ecc-8e63-3db5847936aa', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6656400 seconds', now() - interval '6656400 seconds', now() - interval '6656400 seconds'),
  ('c90968db-6fac-4b2b-8aed-72a6280aa6f5', 'b4953aea-700d-45ae-9f97-af57c6504d98', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13402800 seconds', now() - interval '13402800 seconds', now() - interval '13402800 seconds'),
  ('05dffaca-74ff-4dfe-ae3d-932f0473dc18', 'b4953aea-700d-45ae-9f97-af57c6504d98', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13392000 seconds', now() - interval '13392000 seconds', now() - interval '13392000 seconds'),
  ('fa9e16fd-2762-4089-acc2-55982a7b84e3', 'b4953aea-700d-45ae-9f97-af57c6504d98', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', 'system', 'Devis n° 1 envoyé : 1 200 €', null, false, now() - interval '13312800 seconds', now() - interval '13312800 seconds', now() - interval '13312800 seconds'),
  ('ef964144-aab6-4af4-a382-70396ea001c6', 'b4953aea-700d-45ae-9f97-af57c6504d98', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'system', 'Réservation confirmée pour le 2026-08-13', null, false, now() - interval '13111200 seconds', now() - interval '13111200 seconds', now() - interval '13111200 seconds'),
  ('04d6cf66-0a1c-46e6-b945-dcabb7510084', 'b4953aea-700d-45ae-9f97-af57c6504d98', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9421200 seconds', now() - interval '9421200 seconds', now() - interval '9421200 seconds'),
  ('3843b087-e743-46f3-98fa-66722966c2a1', 'f19d3f7b-c939-469b-9e51-c30ee9e71875', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5454000 seconds', now() - interval '5454000 seconds', now() - interval '5454000 seconds'),
  ('74515e2c-a0b3-4b88-aee4-4051d736f50e', 'f19d3f7b-c939-469b-9e51-c30ee9e71875', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5443200 seconds', now() - interval '5443200 seconds', now() - interval '5443200 seconds'),
  ('c4b31b45-61aa-4aed-b582-2b90f308e40b', 'f19d3f7b-c939-469b-9e51-c30ee9e71875', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', 'system', 'Devis n° 1 envoyé : 500 €', null, false, now() - interval '5364000 seconds', now() - interval '5364000 seconds', now() - interval '5364000 seconds'),
  ('f986feba-c543-4662-8c5b-459ffa0f5c48', 'f19d3f7b-c939-469b-9e51-c30ee9e71875', '5faffc6a-66aa-4c26-8070-45b743f90438', 'system', 'Réservation confirmée pour le 2026-11-13', null, false, now() - interval '5162400 seconds', now() - interval '5162400 seconds', now() - interval '5162400 seconds'),
  ('6126498b-b80a-463f-a194-63563d250365', 'f19d3f7b-c939-469b-9e51-c30ee9e71875', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1472400 seconds', now() - interval '1472400 seconds', now() - interval '1472400 seconds'),
  ('f790b860-69af-4114-a3d9-00255bc36fc2', '0e08c150-fc87-4b50-8ba5-e0bd193eb9d2', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8218800 seconds', now() - interval '8218800 seconds', now() - interval '8218800 seconds'),
  ('591ed839-8434-4ba9-aef7-a5140ceb9aef', '0e08c150-fc87-4b50-8ba5-e0bd193eb9d2', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8208000 seconds', now() - interval '8208000 seconds', now() - interval '8208000 seconds'),
  ('2250944e-2e26-4e9e-b292-5aa3741296ac', '0e08c150-fc87-4b50-8ba5-e0bd193eb9d2', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', 'system', 'Devis n° 1 envoyé : 550 €', null, false, now() - interval '8128800 seconds', now() - interval '8128800 seconds', now() - interval '8128800 seconds'),
  ('5b1762af-4030-48cb-b5af-6d2a3d8a0649', '0e08c150-fc87-4b50-8ba5-e0bd193eb9d2', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'system', 'Réservation confirmée pour le 2026-10-12', null, false, now() - interval '7927200 seconds', now() - interval '7927200 seconds', now() - interval '7927200 seconds'),
  ('8e9534fb-2067-4e0b-957e-a73e33b93595', '0e08c150-fc87-4b50-8ba5-e0bd193eb9d2', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4237200 seconds', now() - interval '4237200 seconds', now() - interval '4237200 seconds'),
  ('518d306a-0e5d-43de-8d4f-7807edb66038', '49a87a69-c1cd-4315-8dbf-c48c884c6a3f', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10983600 seconds', now() - interval '10983600 seconds', now() - interval '10983600 seconds'),
  ('e6a06fe9-c8ad-4585-8ad4-033cb9944e5f', '49a87a69-c1cd-4315-8dbf-c48c884c6a3f', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10972800 seconds', now() - interval '10972800 seconds', now() - interval '10972800 seconds'),
  ('ab00b6d0-0fcc-4fc0-8f86-922dd29f9b72', '49a87a69-c1cd-4315-8dbf-c48c884c6a3f', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', 'system', 'Devis n° 1 envoyé : 600 €', null, false, now() - interval '10893600 seconds', now() - interval '10893600 seconds', now() - interval '10893600 seconds'),
  ('938ef6b7-e3b3-4c97-8282-db9ae3f92391', '49a87a69-c1cd-4315-8dbf-c48c884c6a3f', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-09-10', null, false, now() - interval '10692000 seconds', now() - interval '10692000 seconds', now() - interval '10692000 seconds'),
  ('3e94d1d6-ad3e-467a-a3dc-a1d373249934', '49a87a69-c1cd-4315-8dbf-c48c884c6a3f', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '7002000 seconds', now() - interval '7002000 seconds', now() - interval '7002000 seconds'),
  ('32d8d575-043c-4721-bd10-7c38bc016a7b', 'a19cdc56-9d66-498a-bce8-b523c0556094', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13748400 seconds', now() - interval '13748400 seconds', now() - interval '13748400 seconds'),
  ('31f5531c-a2ff-4eac-b247-15d9aaefdbbe', 'a19cdc56-9d66-498a-bce8-b523c0556094', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13737600 seconds', now() - interval '13737600 seconds', now() - interval '13737600 seconds'),
  ('deee2d03-c77a-4c33-85ea-f7c6454fc6bd', 'a19cdc56-9d66-498a-bce8-b523c0556094', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', 'system', 'Devis n° 1 envoyé : 650 €', null, false, now() - interval '13658400 seconds', now() - interval '13658400 seconds', now() - interval '13658400 seconds'),
  ('f5897c92-ea53-4c26-acd0-d04f5f2f7180', 'a19cdc56-9d66-498a-bce8-b523c0556094', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-08-09', null, false, now() - interval '13456800 seconds', now() - interval '13456800 seconds', now() - interval '13456800 seconds'),
  ('285bae54-846c-4a30-8e5a-574921d18e96', 'a19cdc56-9d66-498a-bce8-b523c0556094', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9766800 seconds', now() - interval '9766800 seconds', now() - interval '9766800 seconds'),
  ('0e3ccd4d-4fa6-4e75-875f-5c680fccaa73', 'f6970137-2e06-4167-8005-c7aa1048d171', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '15908400 seconds', now() - interval '15908400 seconds', now() - interval '15908400 seconds'),
  ('8b3999ee-e17c-420e-931f-dcc3b48f504c', 'f6970137-2e06-4167-8005-c7aa1048d171', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '15897600 seconds', now() - interval '15897600 seconds', now() - interval '15897600 seconds'),
  ('81f1774f-d8af-41fb-882a-f24a2a2376e9', 'f6970137-2e06-4167-8005-c7aa1048d171', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', 'system', 'Devis n° 1 envoyé : 450 €', null, false, now() - interval '15818400 seconds', now() - interval '15818400 seconds', now() - interval '15818400 seconds'),
  ('63e05b08-49fc-4a9c-b1a0-f15db459f76a', 'f6970137-2e06-4167-8005-c7aa1048d171', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'system', 'Réservation confirmée pour le 2026-07-15', null, false, now() - interval '15616800 seconds', now() - interval '15616800 seconds', now() - interval '15616800 seconds'),
  ('6d903581-8723-4b51-895f-a8aceb686377', 'f6970137-2e06-4167-8005-c7aa1048d171', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '11926800 seconds', now() - interval '11926800 seconds', now() - interval '11926800 seconds'),
  ('a4865542-f730-436a-a1f3-fc77f96ea8f0', '94fd5d9c-0fb9-40bc-a40e-cc2981f2719e', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '18673200 seconds', now() - interval '18673200 seconds', now() - interval '18673200 seconds'),
  ('9210ac73-2d58-4cc7-b281-9e2e03d8326d', '94fd5d9c-0fb9-40bc-a40e-cc2981f2719e', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '18662400 seconds', now() - interval '18662400 seconds', now() - interval '18662400 seconds'),
  ('e8ab8ecc-a4fc-4738-95cd-77715274482e', '94fd5d9c-0fb9-40bc-a40e-cc2981f2719e', '295cc0c7-5388-4c0f-ad32-ac6a72e37541', 'system', 'Devis n° 1 envoyé : 500 €', null, false, now() - interval '18583200 seconds', now() - interval '18583200 seconds', now() - interval '18583200 seconds'),
  ('877e2365-94ff-44dd-a7c9-fab0d65f8c2b', '94fd5d9c-0fb9-40bc-a40e-cc2981f2719e', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'system', 'Réservation confirmée pour le 2026-06-13', null, false, now() - interval '18381600 seconds', now() - interval '18381600 seconds', now() - interval '18381600 seconds'),
  ('b48773a9-888a-478d-8f56-9184877b521f', '94fd5d9c-0fb9-40bc-a40e-cc2981f2719e', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '14691600 seconds', now() - interval '14691600 seconds', now() - interval '14691600 seconds'),
  ('78e7ba90-ab26-4528-8494-d4d5a0869f32', '95e0dff5-798b-4871-a8fa-c148849d475b', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5367600 seconds', now() - interval '5367600 seconds', now() - interval '5367600 seconds'),
  ('5c7c38bb-0a72-4613-8646-c1c601a03955', '95e0dff5-798b-4871-a8fa-c148849d475b', '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5356800 seconds', now() - interval '5356800 seconds', now() - interval '5356800 seconds'),
  ('1f74342a-32aa-4e06-ad2c-9a4fbb9d63f8', '95e0dff5-798b-4871-a8fa-c148849d475b', '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', 'system', 'Devis n° 1 envoyé : 1 200 €', null, false, now() - interval '5277600 seconds', now() - interval '5277600 seconds', now() - interval '5277600 seconds'),
  ('00bfd935-b2fb-4849-ae48-0e8089e86e3b', '95e0dff5-798b-4871-a8fa-c148849d475b', '523f9ced-4418-400d-9985-38b8eef15a33', 'system', 'Réservation confirmée pour le 2026-11-14', null, false, now() - interval '5076000 seconds', now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('ffdc56dc-364f-42b4-a306-c20178d6df7e', '95e0dff5-798b-4871-a8fa-c148849d475b', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1386000 seconds', now() - interval '1386000 seconds', now() - interval '1386000 seconds'),
  ('6175fa77-68d7-41df-b5ec-76a2b1e02751', '58918712-6277-4db6-96b1-a01fa1fc09e0', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8132400 seconds', now() - interval '8132400 seconds', now() - interval '8132400 seconds'),
  ('0c7bd596-b35a-4002-9df8-3b1b410b9cf4', '58918712-6277-4db6-96b1-a01fa1fc09e0', '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8121600 seconds', now() - interval '8121600 seconds', now() - interval '8121600 seconds'),
  ('ac1070d1-969e-4265-8b2f-cd3c5355c387', '58918712-6277-4db6-96b1-a01fa1fc09e0', '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', 'system', 'Devis n° 1 envoyé : 1 250 €', null, false, now() - interval '8042400 seconds', now() - interval '8042400 seconds', now() - interval '8042400 seconds'),
  ('b094de18-d159-4aa0-8fe2-5c2dfb0a2dba', '58918712-6277-4db6-96b1-a01fa1fc09e0', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'system', 'Réservation confirmée pour le 2026-10-13', null, false, now() - interval '7840800 seconds', now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('2e83b91a-2dfa-43f2-a6ea-9cbf0b980da8', '58918712-6277-4db6-96b1-a01fa1fc09e0', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4150800 seconds', now() - interval '4150800 seconds', now() - interval '4150800 seconds'),
  ('aa8f22eb-10fa-438f-9ee8-bc765b6a79c5', '41f63783-8664-4b03-abea-bdd6b238119d', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10897200 seconds', now() - interval '10897200 seconds', now() - interval '10897200 seconds'),
  ('0fe83240-3ab6-43e4-81ea-8145e04f7922', '41f63783-8664-4b03-abea-bdd6b238119d', '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10886400 seconds', now() - interval '10886400 seconds', now() - interval '10886400 seconds'),
  ('3f020e19-04a6-4839-916d-ac34d2f1af4f', '41f63783-8664-4b03-abea-bdd6b238119d', '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', 'system', 'Devis n° 1 envoyé : 1 300 €', null, false, now() - interval '10807200 seconds', now() - interval '10807200 seconds', now() - interval '10807200 seconds'),
  ('dc996cc6-f2d4-4df6-a0ff-0b4bfac8d5e4', '41f63783-8664-4b03-abea-bdd6b238119d', '5faffc6a-66aa-4c26-8070-45b743f90438', 'system', 'Réservation confirmée pour le 2026-09-11', null, false, now() - interval '10605600 seconds', now() - interval '10605600 seconds', now() - interval '10605600 seconds'),
  ('e9e9fc67-16c2-4b43-92cd-be122ff21a01', '41f63783-8664-4b03-abea-bdd6b238119d', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6915600 seconds', now() - interval '6915600 seconds', now() - interval '6915600 seconds'),
  ('b692928c-5074-4698-9629-4171205b4bee', 'd3e14ec3-5355-4c57-aaec-e16e442328dd', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13662000 seconds', now() - interval '13662000 seconds', now() - interval '13662000 seconds'),
  ('55652725-d0ba-40bd-a825-c4b0a4468feb', 'd3e14ec3-5355-4c57-aaec-e16e442328dd', '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13651200 seconds', now() - interval '13651200 seconds', now() - interval '13651200 seconds'),
  ('726d5902-2dc3-49ca-a24f-c677c755acb0', 'd3e14ec3-5355-4c57-aaec-e16e442328dd', '85618db1-5ddf-4259-9eb1-6fbcc3d6c307', 'system', 'Devis n° 1 envoyé : 1 100 €', null, false, now() - interval '13572000 seconds', now() - interval '13572000 seconds', now() - interval '13572000 seconds'),
  ('5ff7b033-be63-41a7-b2dd-682ed1bf362d', 'd3e14ec3-5355-4c57-aaec-e16e442328dd', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'system', 'Réservation confirmée pour le 2026-08-10', null, false, now() - interval '13370400 seconds', now() - interval '13370400 seconds', now() - interval '13370400 seconds'),
  ('5817b92a-4de3-4376-b1d5-02fff440e8f8', 'd3e14ec3-5355-4c57-aaec-e16e442328dd', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9680400 seconds', now() - interval '9680400 seconds', now() - interval '9680400 seconds'),
  ('951fbdbb-71d0-40c3-a9d3-22b63a43be55', 'ea7c9e52-1ce1-463a-9a5f-3fb733e72120', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5713200 seconds', now() - interval '5713200 seconds', now() - interval '5713200 seconds'),
  ('b18b3f90-ab82-4c18-8cd4-e785d92a2432', 'ea7c9e52-1ce1-463a-9a5f-3fb733e72120', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5702400 seconds', now() - interval '5702400 seconds', now() - interval '5702400 seconds'),
  ('ed2af8a9-2bc8-463d-9c58-1274c01ed71f', 'ea7c9e52-1ce1-463a-9a5f-3fb733e72120', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', 'system', 'Devis n° 1 envoyé : 410 €', null, false, now() - interval '5623200 seconds', now() - interval '5623200 seconds', now() - interval '5623200 seconds'),
  ('451f5a96-8909-4972-abe9-718b79af21f4', 'ea7c9e52-1ce1-463a-9a5f-3fb733e72120', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-11-10', null, false, now() - interval '5421600 seconds', now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('9a197f77-6c08-490f-9db8-2452ea83ac51', 'ea7c9e52-1ce1-463a-9a5f-3fb733e72120', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1731600 seconds', now() - interval '1731600 seconds', now() - interval '1731600 seconds'),
  ('387fdbdc-95c4-4964-a113-a7b1b17a647e', 'd31c8ed1-73de-46e1-81ca-ebecfc41c767', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '7873200 seconds', now() - interval '7873200 seconds', now() - interval '7873200 seconds'),
  ('39635e35-5fb4-4db9-b310-2af0c28bf33b', 'd31c8ed1-73de-46e1-81ca-ebecfc41c767', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '7862400 seconds', now() - interval '7862400 seconds', now() - interval '7862400 seconds'),
  ('fc140552-5b79-4b6e-ad3a-2cb765b9fa40', 'd31c8ed1-73de-46e1-81ca-ebecfc41c767', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', 'system', 'Devis n° 1 envoyé : 460 €', null, false, now() - interval '7783200 seconds', now() - interval '7783200 seconds', now() - interval '7783200 seconds'),
  ('e578b5c3-b4a5-4c5b-bdc7-ce6e4bda4f7d', 'd31c8ed1-73de-46e1-81ca-ebecfc41c767', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-10-16', null, false, now() - interval '7581600 seconds', now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('5fa960f9-c269-4611-9a40-f7c4137623af', 'd31c8ed1-73de-46e1-81ca-ebecfc41c767', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '3891600 seconds', now() - interval '3891600 seconds', now() - interval '3891600 seconds'),
  ('fe1b4120-8541-455c-8f7f-3b15624df882', 'd7a0fc18-12a2-4e6c-aa0c-349d9796ce9a', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10638000 seconds', now() - interval '10638000 seconds', now() - interval '10638000 seconds'),
  ('67b0d24b-689e-4787-9131-280643af8c25', 'd7a0fc18-12a2-4e6c-aa0c-349d9796ce9a', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10627200 seconds', now() - interval '10627200 seconds', now() - interval '10627200 seconds'),
  ('0011877a-3275-4e2a-b817-008f0099e508', 'd7a0fc18-12a2-4e6c-aa0c-349d9796ce9a', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', 'system', 'Devis n° 1 envoyé : 510 €', null, false, now() - interval '10548000 seconds', now() - interval '10548000 seconds', now() - interval '10548000 seconds'),
  ('cb3da405-8aec-4935-b932-74c0f9936ccb', 'd7a0fc18-12a2-4e6c-aa0c-349d9796ce9a', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'system', 'Réservation confirmée pour le 2026-09-14', null, false, now() - interval '10346400 seconds', now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('7adbe6ec-bfb2-44f0-adf1-2841ddc17dce', 'd7a0fc18-12a2-4e6c-aa0c-349d9796ce9a', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6656400 seconds', now() - interval '6656400 seconds', now() - interval '6656400 seconds'),
  ('3ece3947-13f4-4cbb-80d6-dce22ff14b61', '8a1f00df-9009-4dcb-8096-358a7a309a19', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13402800 seconds', now() - interval '13402800 seconds', now() - interval '13402800 seconds'),
  ('0b615826-1cc1-4cce-a8e2-a15bbddb8944', '8a1f00df-9009-4dcb-8096-358a7a309a19', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13392000 seconds', now() - interval '13392000 seconds', now() - interval '13392000 seconds'),
  ('94d9daa1-9a51-4919-961a-337ce0e6d897', '8a1f00df-9009-4dcb-8096-358a7a309a19', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', 'system', 'Devis n° 1 envoyé : 560 €', null, false, now() - interval '13312800 seconds', now() - interval '13312800 seconds', now() - interval '13312800 seconds'),
  ('dffbc6a8-7e0b-4ac4-9acc-c26ddb1f0e8a', '8a1f00df-9009-4dcb-8096-358a7a309a19', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'system', 'Réservation confirmée pour le 2026-08-13', null, false, now() - interval '13111200 seconds', now() - interval '13111200 seconds', now() - interval '13111200 seconds'),
  ('98e018b8-4b12-4a80-be52-e8bd3c1700da', '8a1f00df-9009-4dcb-8096-358a7a309a19', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9421200 seconds', now() - interval '9421200 seconds', now() - interval '9421200 seconds'),
  ('5258edf1-03f2-4045-806c-cc8ca0c1f9a7', '21bd86fe-7dff-439e-8b8b-20032d9ae7fc', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '16167600 seconds', now() - interval '16167600 seconds', now() - interval '16167600 seconds'),
  ('0fed00f2-49a2-4e9e-9244-b757d8675360', '21bd86fe-7dff-439e-8b8b-20032d9ae7fc', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '16156800 seconds', now() - interval '16156800 seconds', now() - interval '16156800 seconds'),
  ('b68954e3-5bac-48cb-90fe-cb0ee8a35b1d', '21bd86fe-7dff-439e-8b8b-20032d9ae7fc', '2b8a6d60-1343-48b8-b4fb-7dcd9aa2a1e2', 'system', 'Devis n° 1 envoyé : 360 €', null, false, now() - interval '16077600 seconds', now() - interval '16077600 seconds', now() - interval '16077600 seconds'),
  ('e7ddfc44-de44-496c-96bb-d42966e7bcc6', '21bd86fe-7dff-439e-8b8b-20032d9ae7fc', '523f9ced-4418-400d-9985-38b8eef15a33', 'system', 'Réservation confirmée pour le 2026-07-12', null, false, now() - interval '15876000 seconds', now() - interval '15876000 seconds', now() - interval '15876000 seconds'),
  ('f2e5d1fd-3f81-41e1-9ba7-c94822c33fe3', '21bd86fe-7dff-439e-8b8b-20032d9ae7fc', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '12186000 seconds', now() - interval '12186000 seconds', now() - interval '12186000 seconds'),
  ('2c035a1e-e884-413a-af95-bd23d21b1a3c', 'b4b8a7dd-3850-4545-bfca-9fa87e430da3', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5540400 seconds', now() - interval '5540400 seconds', now() - interval '5540400 seconds'),
  ('3b9e7f7f-1ef8-4757-b2b2-cfaa1eb0cc59', 'b4b8a7dd-3850-4545-bfca-9fa87e430da3', '820db023-6998-4e97-84c3-fa3e34fbc0bd', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5529600 seconds', now() - interval '5529600 seconds', now() - interval '5529600 seconds'),
  ('62bee830-bc2f-4b88-a0dc-62a54faa0352', 'b4b8a7dd-3850-4545-bfca-9fa87e430da3', '820db023-6998-4e97-84c3-fa3e34fbc0bd', 'system', 'Devis n° 1 envoyé : 130 €', null, false, now() - interval '5450400 seconds', now() - interval '5450400 seconds', now() - interval '5450400 seconds'),
  ('09f989c9-7d27-4aed-abfb-0794beb7b3bf', 'b4b8a7dd-3850-4545-bfca-9fa87e430da3', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'system', 'Réservation confirmée pour le 2026-11-12', null, false, now() - interval '5248800 seconds', now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('887c000f-94dc-419b-ab39-bc0230adffa9', 'b4b8a7dd-3850-4545-bfca-9fa87e430da3', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1558800 seconds', now() - interval '1558800 seconds', now() - interval '1558800 seconds'),
  ('91c422ae-3bb0-40ae-89f7-44fbbb19d90c', '6a2c50a4-7f6f-4f80-86c5-9a89c2678a86', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8305200 seconds', now() - interval '8305200 seconds', now() - interval '8305200 seconds'),
  ('14c7560d-8d6f-4e15-9013-21e016573333', '6a2c50a4-7f6f-4f80-86c5-9a89c2678a86', '820db023-6998-4e97-84c3-fa3e34fbc0bd', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8294400 seconds', now() - interval '8294400 seconds', now() - interval '8294400 seconds'),
  ('2ee63714-c82a-4650-a1f5-6061285c1756', '6a2c50a4-7f6f-4f80-86c5-9a89c2678a86', '820db023-6998-4e97-84c3-fa3e34fbc0bd', 'system', 'Devis n° 1 envoyé : 180 €', null, false, now() - interval '8215200 seconds', now() - interval '8215200 seconds', now() - interval '8215200 seconds'),
  ('989b3533-f9a9-4c67-87f0-d5260a62bb2d', '6a2c50a4-7f6f-4f80-86c5-9a89c2678a86', '5faffc6a-66aa-4c26-8070-45b743f90438', 'system', 'Réservation confirmée pour le 2026-10-11', null, false, now() - interval '8013600 seconds', now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('ab10de02-6909-448a-ab40-f5affff931b0', '6a2c50a4-7f6f-4f80-86c5-9a89c2678a86', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4323600 seconds', now() - interval '4323600 seconds', now() - interval '4323600 seconds'),
  ('741abe41-452e-4371-b95a-3fe4f1f2ec37', '838856bb-07e4-4b3f-96f8-35b67bd22fb5', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '11070000 seconds', now() - interval '11070000 seconds', now() - interval '11070000 seconds'),
  ('6a6ae3c8-db5c-4bbc-8110-45b5bae4802a', '838856bb-07e4-4b3f-96f8-35b67bd22fb5', '820db023-6998-4e97-84c3-fa3e34fbc0bd', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '11059200 seconds', now() - interval '11059200 seconds', now() - interval '11059200 seconds'),
  ('228d8167-5207-4603-bd67-f2fa68959f01', '838856bb-07e4-4b3f-96f8-35b67bd22fb5', '820db023-6998-4e97-84c3-fa3e34fbc0bd', 'system', 'Devis n° 1 envoyé : 230 €', null, false, now() - interval '10980000 seconds', now() - interval '10980000 seconds', now() - interval '10980000 seconds'),
  ('153cf1c6-2e1a-48b6-897b-9c33336c5ae4', '838856bb-07e4-4b3f-96f8-35b67bd22fb5', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'system', 'Réservation confirmée pour le 2026-09-09', null, false, now() - interval '10778400 seconds', now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('bac6344e-fd39-478a-9023-3f430c8836ac', '838856bb-07e4-4b3f-96f8-35b67bd22fb5', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '7088400 seconds', now() - interval '7088400 seconds', now() - interval '7088400 seconds'),
  ('f38d02af-8dd9-4f67-852e-54cad5ffa649', '4680522a-151c-4b62-9efa-15ff583b64d8', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5194800 seconds', now() - interval '5194800 seconds', now() - interval '5194800 seconds'),
  ('2c6275b4-6f8c-4ebc-8b5d-b9c988482276', '4680522a-151c-4b62-9efa-15ff583b64d8', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5184000 seconds', now() - interval '5184000 seconds', now() - interval '5184000 seconds'),
  ('3c28ae2d-d95e-4671-8462-bee882b93553', '4680522a-151c-4b62-9efa-15ff583b64d8', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'system', 'Devis n° 1 envoyé : 500 €', null, false, now() - interval '5104800 seconds', now() - interval '5104800 seconds', now() - interval '5104800 seconds'),
  ('09df6da2-cfe0-43ae-9ef7-5ef75eaf5950', '4680522a-151c-4b62-9efa-15ff583b64d8', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-11-16', null, false, now() - interval '4903200 seconds', now() - interval '4903200 seconds', now() - interval '4903200 seconds'),
  ('70303953-290c-449b-af85-00ae936d9f4d', '4680522a-151c-4b62-9efa-15ff583b64d8', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1213200 seconds', now() - interval '1213200 seconds', now() - interval '1213200 seconds'),
  ('71e6dde8-5c5a-4950-aea4-53dd6d0a25ca', '839fb87c-b99e-4a5c-8daa-e5b97b0f1afe', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '7959600 seconds', now() - interval '7959600 seconds', now() - interval '7959600 seconds'),
  ('26c4f1e1-219f-4115-8663-0b2c72d1efd7', '839fb87c-b99e-4a5c-8daa-e5b97b0f1afe', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '7948800 seconds', now() - interval '7948800 seconds', now() - interval '7948800 seconds'),
  ('9d4c6f66-fd70-41b2-9da6-a3cb4fc6a084', '839fb87c-b99e-4a5c-8daa-e5b97b0f1afe', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'system', 'Devis n° 1 envoyé : 300 €', null, false, now() - interval '7869600 seconds', now() - interval '7869600 seconds', now() - interval '7869600 seconds'),
  ('d0b95087-e06f-414f-8f75-5692c1dc62a1', '839fb87c-b99e-4a5c-8daa-e5b97b0f1afe', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-10-15', null, false, now() - interval '7668000 seconds', now() - interval '7668000 seconds', now() - interval '7668000 seconds'),
  ('9313b6fd-6614-4025-ba13-deb8c2f124e3', '839fb87c-b99e-4a5c-8daa-e5b97b0f1afe', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '3978000 seconds', now() - interval '3978000 seconds', now() - interval '3978000 seconds'),
  ('880be144-a0ce-4860-af4a-78590715a1c6', 'dec368d5-f6c6-4b11-96ea-cb188c20a9bb', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10724400 seconds', now() - interval '10724400 seconds', now() - interval '10724400 seconds'),
  ('dbcc647f-cabb-40ab-bf86-3e1abedeb159', 'dec368d5-f6c6-4b11-96ea-cb188c20a9bb', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10713600 seconds', now() - interval '10713600 seconds', now() - interval '10713600 seconds'),
  ('cc313f1e-d00d-437e-a0e0-04537248ff3c', 'dec368d5-f6c6-4b11-96ea-cb188c20a9bb', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'system', 'Devis n° 1 envoyé : 350 €', null, false, now() - interval '10634400 seconds', now() - interval '10634400 seconds', now() - interval '10634400 seconds'),
  ('f286d2f1-063f-4841-87d7-65bc40efdea7', 'dec368d5-f6c6-4b11-96ea-cb188c20a9bb', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'system', 'Réservation confirmée pour le 2026-09-13', null, false, now() - interval '10432800 seconds', now() - interval '10432800 seconds', now() - interval '10432800 seconds'),
  ('390dfdb8-110c-4ccc-8c89-f4addc44e5da', 'dec368d5-f6c6-4b11-96ea-cb188c20a9bb', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6742800 seconds', now() - interval '6742800 seconds', now() - interval '6742800 seconds'),
  ('56b739e3-6d41-4637-9282-09be88d1401d', 'ad6c2cb6-66d2-432a-b6a0-af334343d874', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13489200 seconds', now() - interval '13489200 seconds', now() - interval '13489200 seconds'),
  ('b01ae5f2-8424-471a-8a52-da8778953860', 'ad6c2cb6-66d2-432a-b6a0-af334343d874', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13478400 seconds', now() - interval '13478400 seconds', now() - interval '13478400 seconds'),
  ('1430fe55-57ff-454d-aaef-a7005b3675db', 'ad6c2cb6-66d2-432a-b6a0-af334343d874', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'system', 'Devis n° 1 envoyé : 400 €', null, false, now() - interval '13399200 seconds', now() - interval '13399200 seconds', now() - interval '13399200 seconds'),
  ('b90d4dfc-7a9b-42e8-9fae-5a81588ba01e', 'ad6c2cb6-66d2-432a-b6a0-af334343d874', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'system', 'Réservation confirmée pour le 2026-08-12', null, false, now() - interval '13197600 seconds', now() - interval '13197600 seconds', now() - interval '13197600 seconds'),
  ('272236bc-9dd4-4584-8dc3-4341c6a088de', 'ad6c2cb6-66d2-432a-b6a0-af334343d874', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9507600 seconds', now() - interval '9507600 seconds', now() - interval '9507600 seconds'),
  ('8245e715-ba1a-43d9-9904-8fc0c94b5e9b', 'bf2fe217-9cfb-4c87-aa8d-05fab41862d1', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '16254000 seconds', now() - interval '16254000 seconds', now() - interval '16254000 seconds'),
  ('50eeaaf6-0a27-4d12-88b4-bc5b050377d4', 'bf2fe217-9cfb-4c87-aa8d-05fab41862d1', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '16243200 seconds', now() - interval '16243200 seconds', now() - interval '16243200 seconds'),
  ('62b26057-653e-422f-a0a8-f7e254f6e8b1', 'bf2fe217-9cfb-4c87-aa8d-05fab41862d1', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'system', 'Devis n° 1 envoyé : 450 €', null, false, now() - interval '16164000 seconds', now() - interval '16164000 seconds', now() - interval '16164000 seconds'),
  ('7101b5f0-000a-4cb8-af51-56155decd112', 'bf2fe217-9cfb-4c87-aa8d-05fab41862d1', '523f9ced-4418-400d-9985-38b8eef15a33', 'system', 'Réservation confirmée pour le 2026-07-11', null, false, now() - interval '15962400 seconds', now() - interval '15962400 seconds', now() - interval '15962400 seconds'),
  ('183c5789-f00e-4a5d-ba13-12c4ccfa817f', 'bf2fe217-9cfb-4c87-aa8d-05fab41862d1', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '12272400 seconds', now() - interval '12272400 seconds', now() - interval '12272400 seconds'),
  ('0c6a838a-eb21-4916-97e9-1b8f0afe64d8', 'cd7f37b0-f40f-49f0-86ed-7c0da2bedab2', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '19018800 seconds', now() - interval '19018800 seconds', now() - interval '19018800 seconds'),
  ('cf93f19b-6f5a-4be3-b103-43062e952fb5', 'cd7f37b0-f40f-49f0-86ed-7c0da2bedab2', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '19008000 seconds', now() - interval '19008000 seconds', now() - interval '19008000 seconds'),
  ('f620ca04-a50a-401c-9d5f-6119752a8a86', 'cd7f37b0-f40f-49f0-86ed-7c0da2bedab2', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'system', 'Devis n° 1 envoyé : 500 €', null, false, now() - interval '18928800 seconds', now() - interval '18928800 seconds', now() - interval '18928800 seconds'),
  ('01289fbd-e232-40d1-a828-c77831060da3', 'cd7f37b0-f40f-49f0-86ed-7c0da2bedab2', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'system', 'Réservation confirmée pour le 2026-06-09', null, false, now() - interval '18727200 seconds', now() - interval '18727200 seconds', now() - interval '18727200 seconds'),
  ('7763cd03-f350-40ff-8cac-ae96ddc566bd', 'cd7f37b0-f40f-49f0-86ed-7c0da2bedab2', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '15037200 seconds', now() - interval '15037200 seconds', now() - interval '15037200 seconds'),
  ('8dff1c92-0088-4122-b773-90dff7a51180', '74b9d949-bf49-4e35-8f74-2d1c89b38d9f', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '21783600 seconds', now() - interval '21783600 seconds', now() - interval '21783600 seconds'),
  ('769f0d11-bf7a-4669-9a0f-f0541de45fc7', '74b9d949-bf49-4e35-8f74-2d1c89b38d9f', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '21772800 seconds', now() - interval '21772800 seconds', now() - interval '21772800 seconds'),
  ('7b237a58-a4f4-4bd4-8ef1-4b65c598c9fa', '74b9d949-bf49-4e35-8f74-2d1c89b38d9f', '1aca3c42-1855-4e7a-aa01-c24741f51e70', 'system', 'Devis n° 1 envoyé : 300 €', null, false, now() - interval '21693600 seconds', now() - interval '21693600 seconds', now() - interval '21693600 seconds'),
  ('2da17f1f-2289-41b3-8412-b1b2d645b079', '74b9d949-bf49-4e35-8f74-2d1c89b38d9f', '5faffc6a-66aa-4c26-8070-45b743f90438', 'system', 'Réservation confirmée pour le 2026-05-08', null, false, now() - interval '21492000 seconds', now() - interval '21492000 seconds', now() - interval '21492000 seconds'),
  ('c540053e-4561-41a6-a45e-27eb6d399cdc', '74b9d949-bf49-4e35-8f74-2d1c89b38d9f', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '17802000 seconds', now() - interval '17802000 seconds', now() - interval '17802000 seconds'),
  ('583b261d-9cf0-45ad-a09a-76d0ca23ce83', '68e8054a-511e-41ce-a52a-92e7bdd59f78', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5194800 seconds', now() - interval '5194800 seconds', now() - interval '5194800 seconds'),
  ('0daecee4-dbf8-4648-99fc-8b912e4b8e66', '68e8054a-511e-41ce-a52a-92e7bdd59f78', 'de54f49c-e2a5-48b0-8387-51717e83421e', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5184000 seconds', now() - interval '5184000 seconds', now() - interval '5184000 seconds'),
  ('270ad4fb-3ec1-4217-bf13-b3cecc2ed595', '68e8054a-511e-41ce-a52a-92e7bdd59f78', 'de54f49c-e2a5-48b0-8387-51717e83421e', 'system', 'Devis n° 1 envoyé : 350 €', null, false, now() - interval '5104800 seconds', now() - interval '5104800 seconds', now() - interval '5104800 seconds'),
  ('ea02d06a-084d-4bfa-8059-a017862c0038', '68e8054a-511e-41ce-a52a-92e7bdd59f78', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'system', 'Réservation confirmée pour le 2026-11-16', null, false, now() - interval '4903200 seconds', now() - interval '4903200 seconds', now() - interval '4903200 seconds'),
  ('4205fd32-8891-49ce-97d7-9ae70a804fa0', '68e8054a-511e-41ce-a52a-92e7bdd59f78', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1213200 seconds', now() - interval '1213200 seconds', now() - interval '1213200 seconds'),
  ('e8a25123-7fc4-49bb-8361-fa9e1abc575d', '2c11735b-4851-41bb-90b4-f29e03d874d5', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '7959600 seconds', now() - interval '7959600 seconds', now() - interval '7959600 seconds'),
  ('caf914f8-2b82-41f0-b99a-840d6e2ffd1a', '2c11735b-4851-41bb-90b4-f29e03d874d5', 'de54f49c-e2a5-48b0-8387-51717e83421e', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '7948800 seconds', now() - interval '7948800 seconds', now() - interval '7948800 seconds'),
  ('8471ea31-f6bc-4635-8221-351cd2daf5e7', '2c11735b-4851-41bb-90b4-f29e03d874d5', 'de54f49c-e2a5-48b0-8387-51717e83421e', 'system', 'Devis n° 1 envoyé : 400 €', null, false, now() - interval '7869600 seconds', now() - interval '7869600 seconds', now() - interval '7869600 seconds'),
  ('5e1c565e-9e45-4b2a-a94d-b7330434167c', '2c11735b-4851-41bb-90b4-f29e03d874d5', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-10-15', null, false, now() - interval '7668000 seconds', now() - interval '7668000 seconds', now() - interval '7668000 seconds'),
  ('6db77bbf-d46e-4487-9d3a-0dfa50c9c899', '2c11735b-4851-41bb-90b4-f29e03d874d5', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '3978000 seconds', now() - interval '3978000 seconds', now() - interval '3978000 seconds'),
  ('19f6f884-f111-425c-8057-edb99900b906', '529e4bc4-b268-4fc4-8f1a-736165f52da6', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10724400 seconds', now() - interval '10724400 seconds', now() - interval '10724400 seconds'),
  ('24fece3d-2e39-4311-8997-d31854dc3c23', '529e4bc4-b268-4fc4-8f1a-736165f52da6', 'de54f49c-e2a5-48b0-8387-51717e83421e', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10713600 seconds', now() - interval '10713600 seconds', now() - interval '10713600 seconds'),
  ('3040b20a-3728-4b56-8b13-10af2ed49358', '529e4bc4-b268-4fc4-8f1a-736165f52da6', 'de54f49c-e2a5-48b0-8387-51717e83421e', 'system', 'Devis n° 1 envoyé : 450 €', null, false, now() - interval '10634400 seconds', now() - interval '10634400 seconds', now() - interval '10634400 seconds'),
  ('f36a201b-bb61-4e23-a7c2-f026526b5e35', '529e4bc4-b268-4fc4-8f1a-736165f52da6', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-09-13', null, false, now() - interval '10432800 seconds', now() - interval '10432800 seconds', now() - interval '10432800 seconds'),
  ('a633ba81-0b81-48a9-b477-f3ec240be877', '529e4bc4-b268-4fc4-8f1a-736165f52da6', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6742800 seconds', now() - interval '6742800 seconds', now() - interval '6742800 seconds'),
  ('9c83e008-f0fb-4e14-9cb9-3c9decfd7c6a', '5da6217d-ceaf-4e19-bd38-34e001cd6dc3', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5454000 seconds', now() - interval '5454000 seconds', now() - interval '5454000 seconds'),
  ('cab43173-3f57-433f-9d99-e96e3c7bb76d', '5da6217d-ceaf-4e19-bd38-34e001cd6dc3', 'b633a928-5eb5-4144-b77b-8ebd63f7c04a', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5443200 seconds', now() - interval '5443200 seconds', now() - interval '5443200 seconds'),
  ('dd29da42-4c8f-4362-8d0c-47b732122df0', '5da6217d-ceaf-4e19-bd38-34e001cd6dc3', 'b633a928-5eb5-4144-b77b-8ebd63f7c04a', 'system', 'Devis n° 1 envoyé : 1 100 €', null, false, now() - interval '5364000 seconds', now() - interval '5364000 seconds', now() - interval '5364000 seconds'),
  ('46e0524d-e8f7-47ed-b277-a7a848702f73', '5da6217d-ceaf-4e19-bd38-34e001cd6dc3', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'system', 'Réservation confirmée pour le 2026-11-13', null, false, now() - interval '5162400 seconds', now() - interval '5162400 seconds', now() - interval '5162400 seconds'),
  ('60ff3354-27ff-4888-b972-a2895a751396', '5da6217d-ceaf-4e19-bd38-34e001cd6dc3', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1472400 seconds', now() - interval '1472400 seconds', now() - interval '1472400 seconds'),
  ('ba94fc4f-6e90-43f3-b343-3d8a62c6fbe9', 'ef9138bd-6025-4b3d-aded-6ed093b88503', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8218800 seconds', now() - interval '8218800 seconds', now() - interval '8218800 seconds'),
  ('c3dd1eee-9168-43e6-be38-2803ed32d54c', 'ef9138bd-6025-4b3d-aded-6ed093b88503', 'b633a928-5eb5-4144-b77b-8ebd63f7c04a', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8208000 seconds', now() - interval '8208000 seconds', now() - interval '8208000 seconds'),
  ('a9be8f59-ab51-4ee1-bc2a-2d743dae308f', 'ef9138bd-6025-4b3d-aded-6ed093b88503', 'b633a928-5eb5-4144-b77b-8ebd63f7c04a', 'system', 'Devis n° 1 envoyé : 900 €', null, false, now() - interval '8128800 seconds', now() - interval '8128800 seconds', now() - interval '8128800 seconds'),
  ('7aa4b380-4a15-466c-aca7-02854b0bfa62', 'ef9138bd-6025-4b3d-aded-6ed093b88503', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'system', 'Réservation confirmée pour le 2026-10-12', null, false, now() - interval '7927200 seconds', now() - interval '7927200 seconds', now() - interval '7927200 seconds'),
  ('dbfda393-ca49-4deb-8afd-6c5e74ec780d', 'ef9138bd-6025-4b3d-aded-6ed093b88503', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4237200 seconds', now() - interval '4237200 seconds', now() - interval '4237200 seconds'),
  ('75acd7e2-cf9c-40be-9f73-0ca7402e3210', 'e4896304-dfe0-4118-a74f-8391f7e044e6', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10983600 seconds', now() - interval '10983600 seconds', now() - interval '10983600 seconds'),
  ('92925c21-65a2-4d65-89bc-a6dc5450c897', 'e4896304-dfe0-4118-a74f-8391f7e044e6', 'b633a928-5eb5-4144-b77b-8ebd63f7c04a', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10972800 seconds', now() - interval '10972800 seconds', now() - interval '10972800 seconds'),
  ('ddb44828-a05d-45a0-8135-f5cd4e88fe8a', 'e4896304-dfe0-4118-a74f-8391f7e044e6', 'b633a928-5eb5-4144-b77b-8ebd63f7c04a', 'system', 'Devis n° 1 envoyé : 950 €', null, false, now() - interval '10893600 seconds', now() - interval '10893600 seconds', now() - interval '10893600 seconds'),
  ('5f5a6cef-6ccf-4377-a4d5-7fbab77e7f09', 'e4896304-dfe0-4118-a74f-8391f7e044e6', '523f9ced-4418-400d-9985-38b8eef15a33', 'system', 'Réservation confirmée pour le 2026-09-10', null, false, now() - interval '10692000 seconds', now() - interval '10692000 seconds', now() - interval '10692000 seconds'),
  ('26939e8e-83b2-445a-b0e9-28f3ee070f6c', 'e4896304-dfe0-4118-a74f-8391f7e044e6', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '7002000 seconds', now() - interval '7002000 seconds', now() - interval '7002000 seconds'),
  ('a7f6186d-05cd-4581-9133-44d864380e13', '3849e63f-a62e-45c3-9165-a9b29fda66f9', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5713200 seconds', now() - interval '5713200 seconds', now() - interval '5713200 seconds'),
  ('982fdff4-109a-4a0c-87f3-5f7969c6fb36', '3849e63f-a62e-45c3-9165-a9b29fda66f9', '4af57557-e806-4417-b4af-ec9aa6f99bd1', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5702400 seconds', now() - interval '5702400 seconds', now() - interval '5702400 seconds'),
  ('656953cb-d976-4113-af5e-61e6b7197c25', '3849e63f-a62e-45c3-9165-a9b29fda66f9', '4af57557-e806-4417-b4af-ec9aa6f99bd1', 'system', 'Devis n° 1 envoyé : 600 €', null, false, now() - interval '5623200 seconds', now() - interval '5623200 seconds', now() - interval '5623200 seconds'),
  ('fdca08fa-01ad-4906-92ae-826f7403d508', '3849e63f-a62e-45c3-9165-a9b29fda66f9', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'system', 'Réservation confirmée pour le 2026-11-10', null, false, now() - interval '5421600 seconds', now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('69464f8c-5be9-4690-be29-60e948c0776e', '3849e63f-a62e-45c3-9165-a9b29fda66f9', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1731600 seconds', now() - interval '1731600 seconds', now() - interval '1731600 seconds'),
  ('0818e425-212e-4e55-8315-5608ccabbb6b', '28aec0de-8240-4876-b1b1-1feb36ce535c', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '7873200 seconds', now() - interval '7873200 seconds', now() - interval '7873200 seconds'),
  ('8f4d29c6-cf6e-40ee-9703-49e3232e0164', '28aec0de-8240-4876-b1b1-1feb36ce535c', '4af57557-e806-4417-b4af-ec9aa6f99bd1', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '7862400 seconds', now() - interval '7862400 seconds', now() - interval '7862400 seconds'),
  ('9c9db967-289b-41db-9a20-5c6a58574581', '28aec0de-8240-4876-b1b1-1feb36ce535c', '4af57557-e806-4417-b4af-ec9aa6f99bd1', 'system', 'Devis n° 1 envoyé : 650 €', null, false, now() - interval '7783200 seconds', now() - interval '7783200 seconds', now() - interval '7783200 seconds'),
  ('c29bef40-6f1a-4bfc-a5c0-757d08b4a4a2', '28aec0de-8240-4876-b1b1-1feb36ce535c', '5faffc6a-66aa-4c26-8070-45b743f90438', 'system', 'Réservation confirmée pour le 2026-10-16', null, false, now() - interval '7581600 seconds', now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('f1b5cb19-d8ec-43b1-a7da-594cfb56dacf', '28aec0de-8240-4876-b1b1-1feb36ce535c', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '3891600 seconds', now() - interval '3891600 seconds', now() - interval '3891600 seconds'),
  ('e137761a-fcc7-44ca-b9b2-441733fd3928', '4f0454b1-9412-42b9-a762-e854e7791647', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10638000 seconds', now() - interval '10638000 seconds', now() - interval '10638000 seconds'),
  ('5d42dfeb-8d67-4ca7-b86c-57ce83cfa545', '4f0454b1-9412-42b9-a762-e854e7791647', '4af57557-e806-4417-b4af-ec9aa6f99bd1', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10627200 seconds', now() - interval '10627200 seconds', now() - interval '10627200 seconds'),
  ('a8f66f14-1f78-4198-9355-2f91181dbdd6', '4f0454b1-9412-42b9-a762-e854e7791647', '4af57557-e806-4417-b4af-ec9aa6f99bd1', 'system', 'Devis n° 1 envoyé : 700 €', null, false, now() - interval '10548000 seconds', now() - interval '10548000 seconds', now() - interval '10548000 seconds'),
  ('8ed78e0d-9fbe-4bbd-99f3-1ad00618d9b3', '4f0454b1-9412-42b9-a762-e854e7791647', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'system', 'Réservation confirmée pour le 2026-09-14', null, false, now() - interval '10346400 seconds', now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('20c2a54d-d33f-4221-a0a0-01809803f0f3', '4f0454b1-9412-42b9-a762-e854e7791647', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6656400 seconds', now() - interval '6656400 seconds', now() - interval '6656400 seconds'),
  ('3ae18654-7203-49ac-955e-b501aa08d516', '958b7f78-ca22-4e64-9c44-43658f2d807a', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13402800 seconds', now() - interval '13402800 seconds', now() - interval '13402800 seconds'),
  ('94774f4f-b2b6-4797-a844-69a2b25abd69', '958b7f78-ca22-4e64-9c44-43658f2d807a', '4af57557-e806-4417-b4af-ec9aa6f99bd1', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13392000 seconds', now() - interval '13392000 seconds', now() - interval '13392000 seconds'),
  ('9dbf71ee-7c42-417a-9050-2e1b3cc696cc', '958b7f78-ca22-4e64-9c44-43658f2d807a', '4af57557-e806-4417-b4af-ec9aa6f99bd1', 'system', 'Devis n° 1 envoyé : 500 €', null, false, now() - interval '13312800 seconds', now() - interval '13312800 seconds', now() - interval '13312800 seconds'),
  ('80160d81-97b1-4085-81ae-8484739fa9f7', '958b7f78-ca22-4e64-9c44-43658f2d807a', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-08-13', null, false, now() - interval '13111200 seconds', now() - interval '13111200 seconds', now() - interval '13111200 seconds'),
  ('76663308-ded0-4ac0-b6ec-c7d53c913dea', '958b7f78-ca22-4e64-9c44-43658f2d807a', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9421200 seconds', now() - interval '9421200 seconds', now() - interval '9421200 seconds'),
  ('a4968473-ef6a-490b-b89e-b4c68c0f78ed', 'b334bba3-a066-4e0f-99ff-a696a75a1d3d', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5454000 seconds', now() - interval '5454000 seconds', now() - interval '5454000 seconds'),
  ('b70c2d42-dd61-4ede-9f84-8d4f81a5ef70', 'b334bba3-a066-4e0f-99ff-a696a75a1d3d', 'c5d6cfb7-6921-4307-a0ac-1dd282caf171', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5443200 seconds', now() - interval '5443200 seconds', now() - interval '5443200 seconds'),
  ('9a03fb65-336f-4be9-afc4-39385e96d2ab', 'b334bba3-a066-4e0f-99ff-a696a75a1d3d', 'c5d6cfb7-6921-4307-a0ac-1dd282caf171', 'system', 'Devis n° 1 envoyé : 1 550 €', null, false, now() - interval '5364000 seconds', now() - interval '5364000 seconds', now() - interval '5364000 seconds'),
  ('fb3166cc-18e9-4154-a4fa-d2d9daab8eae', 'b334bba3-a066-4e0f-99ff-a696a75a1d3d', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-11-13', null, false, now() - interval '5162400 seconds', now() - interval '5162400 seconds', now() - interval '5162400 seconds'),
  ('37fea95e-2176-43c6-9356-fe4b53c7d7fc', 'b334bba3-a066-4e0f-99ff-a696a75a1d3d', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1472400 seconds', now() - interval '1472400 seconds', now() - interval '1472400 seconds'),
  ('4799cebf-f93f-4bd3-8525-b112a05d8a19', '0c9867b2-bd66-4e72-84c6-88dfc139c800', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8218800 seconds', now() - interval '8218800 seconds', now() - interval '8218800 seconds'),
  ('f3d94b84-99f2-4ae8-8881-3471e8947a86', '0c9867b2-bd66-4e72-84c6-88dfc139c800', 'c5d6cfb7-6921-4307-a0ac-1dd282caf171', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8208000 seconds', now() - interval '8208000 seconds', now() - interval '8208000 seconds'),
  ('fee1213d-7757-4d4d-9a7d-b7b0a46ffda3', '0c9867b2-bd66-4e72-84c6-88dfc139c800', 'c5d6cfb7-6921-4307-a0ac-1dd282caf171', 'system', 'Devis n° 1 envoyé : 1 600 €', null, false, now() - interval '8128800 seconds', now() - interval '8128800 seconds', now() - interval '8128800 seconds'),
  ('1be85032-a227-45c2-9942-8fbf5a141120', '0c9867b2-bd66-4e72-84c6-88dfc139c800', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'system', 'Réservation confirmée pour le 2026-10-12', null, false, now() - interval '7927200 seconds', now() - interval '7927200 seconds', now() - interval '7927200 seconds'),
  ('c284a423-57a4-479f-9140-af766a5018dd', '0c9867b2-bd66-4e72-84c6-88dfc139c800', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4237200 seconds', now() - interval '4237200 seconds', now() - interval '4237200 seconds'),
  ('a4db67f8-251c-4874-b442-7445bdc3be9a', '70ae8015-e196-4dd5-970f-aa081e0bc0fb', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5626800 seconds', now() - interval '5626800 seconds', now() - interval '5626800 seconds'),
  ('5e543d31-a1c8-4e09-83c5-9f34226eb767', '70ae8015-e196-4dd5-970f-aa081e0bc0fb', '2887120a-86b3-49de-8946-4e57cd9cb218', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5616000 seconds', now() - interval '5616000 seconds', now() - interval '5616000 seconds'),
  ('4ea72c76-ef65-4b7e-85d3-99c3786d67d4', '70ae8015-e196-4dd5-970f-aa081e0bc0fb', '2887120a-86b3-49de-8946-4e57cd9cb218', 'system', 'Devis n° 1 envoyé : 210 €', null, false, now() - interval '5536800 seconds', now() - interval '5536800 seconds', now() - interval '5536800 seconds'),
  ('606ae1d7-ea12-48ab-bade-af4ac860d8b1', '70ae8015-e196-4dd5-970f-aa081e0bc0fb', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'system', 'Réservation confirmée pour le 2026-11-11', null, false, now() - interval '5335200 seconds', now() - interval '5335200 seconds', now() - interval '5335200 seconds'),
  ('0783d21f-ffc7-494f-8cc9-c68a25d971f9', '70ae8015-e196-4dd5-970f-aa081e0bc0fb', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1645200 seconds', now() - interval '1645200 seconds', now() - interval '1645200 seconds'),
  ('9f22583e-1cc7-49b2-97be-b103bccd5e5c', '158acfbc-1c50-4610-9223-b4e90cfa323e', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8391600 seconds', now() - interval '8391600 seconds', now() - interval '8391600 seconds'),
  ('321d791d-f373-4df9-8bfe-30a819b79003', '158acfbc-1c50-4610-9223-b4e90cfa323e', '2887120a-86b3-49de-8946-4e57cd9cb218', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8380800 seconds', now() - interval '8380800 seconds', now() - interval '8380800 seconds'),
  ('e79121e4-2983-49a4-92f9-2b897ddf4fe6', '158acfbc-1c50-4610-9223-b4e90cfa323e', '2887120a-86b3-49de-8946-4e57cd9cb218', 'system', 'Devis n° 1 envoyé : 260 €', null, false, now() - interval '8301600 seconds', now() - interval '8301600 seconds', now() - interval '8301600 seconds'),
  ('51462003-058f-4103-b720-726e2d59283d', '158acfbc-1c50-4610-9223-b4e90cfa323e', '523f9ced-4418-400d-9985-38b8eef15a33', 'system', 'Réservation confirmée pour le 2026-10-10', null, false, now() - interval '8100000 seconds', now() - interval '8100000 seconds', now() - interval '8100000 seconds'),
  ('67e16f92-e1a1-43b6-a692-d0b74738d300', '158acfbc-1c50-4610-9223-b4e90cfa323e', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4410000 seconds', now() - interval '4410000 seconds', now() - interval '4410000 seconds'),
  ('50816011-bf87-467d-8dfe-7cec6d782147', '1743b60e-34e5-4622-9607-b45b1699a6cc', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10551600 seconds', now() - interval '10551600 seconds', now() - interval '10551600 seconds'),
  ('5505cd58-3f41-4c58-b63f-c59d152c8b7a', '1743b60e-34e5-4622-9607-b45b1699a6cc', '2887120a-86b3-49de-8946-4e57cd9cb218', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10540800 seconds', now() - interval '10540800 seconds', now() - interval '10540800 seconds'),
  ('05e6e9b7-ad30-4767-9710-c852cc028511', '1743b60e-34e5-4622-9607-b45b1699a6cc', '2887120a-86b3-49de-8946-4e57cd9cb218', 'system', 'Devis n° 1 envoyé : 60 €', null, false, now() - interval '10461600 seconds', now() - interval '10461600 seconds', now() - interval '10461600 seconds'),
  ('b0ecc4d6-1c90-4f8a-a542-158b5b2dfab4', '1743b60e-34e5-4622-9607-b45b1699a6cc', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'system', 'Réservation confirmée pour le 2026-09-15', null, false, now() - interval '10260000 seconds', now() - interval '10260000 seconds', now() - interval '10260000 seconds'),
  ('d6384e08-38b2-4c14-968c-bd259c6358ea', '1743b60e-34e5-4622-9607-b45b1699a6cc', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6570000 seconds', now() - interval '6570000 seconds', now() - interval '6570000 seconds'),
  ('dfe82881-5338-46a9-a1ab-6214d371c4f7', '500a846f-27ad-45ff-adfb-efe28c2dcd69', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13316400 seconds', now() - interval '13316400 seconds', now() - interval '13316400 seconds'),
  ('16de4842-9447-4162-bf0f-029fe1780a70', '500a846f-27ad-45ff-adfb-efe28c2dcd69', '2887120a-86b3-49de-8946-4e57cd9cb218', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13305600 seconds', now() - interval '13305600 seconds', now() - interval '13305600 seconds'),
  ('04689f73-870e-413f-9448-2056ebe193ed', '500a846f-27ad-45ff-adfb-efe28c2dcd69', '2887120a-86b3-49de-8946-4e57cd9cb218', 'system', 'Devis n° 1 envoyé : 110 €', null, false, now() - interval '13226400 seconds', now() - interval '13226400 seconds', now() - interval '13226400 seconds'),
  ('9ab3a154-6fb7-4688-a197-fd5109daf016', '500a846f-27ad-45ff-adfb-efe28c2dcd69', '5faffc6a-66aa-4c26-8070-45b743f90438', 'system', 'Réservation confirmée pour le 2026-08-14', null, false, now() - interval '13024800 seconds', now() - interval '13024800 seconds', now() - interval '13024800 seconds'),
  ('8094c04d-30ae-45ed-a835-e890f7d60bf3', '500a846f-27ad-45ff-adfb-efe28c2dcd69', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9334800 seconds', now() - interval '9334800 seconds', now() - interval '9334800 seconds'),
  ('fd918cee-d920-41e6-abf9-99ab9c98b1cc', '88dff774-d951-40d4-9b16-3b4183dbe516', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '16081200 seconds', now() - interval '16081200 seconds', now() - interval '16081200 seconds'),
  ('f4496a4f-b647-41f3-8bae-2372122cd869', '88dff774-d951-40d4-9b16-3b4183dbe516', '2887120a-86b3-49de-8946-4e57cd9cb218', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '16070400 seconds', now() - interval '16070400 seconds', now() - interval '16070400 seconds'),
  ('b4592180-91cc-446c-b403-433dfa71d6e2', '88dff774-d951-40d4-9b16-3b4183dbe516', '2887120a-86b3-49de-8946-4e57cd9cb218', 'system', 'Devis n° 1 envoyé : 160 €', null, false, now() - interval '15991200 seconds', now() - interval '15991200 seconds', now() - interval '15991200 seconds'),
  ('e372fd59-f308-4ce1-b61d-270ced140d0f', '88dff774-d951-40d4-9b16-3b4183dbe516', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'system', 'Réservation confirmée pour le 2026-07-13', null, false, now() - interval '15789600 seconds', now() - interval '15789600 seconds', now() - interval '15789600 seconds'),
  ('8409c1c9-3e73-4435-8808-3e4cae795a3f', '88dff774-d951-40d4-9b16-3b4183dbe516', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '12099600 seconds', now() - interval '12099600 seconds', now() - interval '12099600 seconds'),
  ('dccf2030-7339-4ff0-85ee-5a7d3f6ba9d2', '98a62fed-f3d7-4b69-a657-87c071d700f3', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5454000 seconds', now() - interval '5454000 seconds', now() - interval '5454000 seconds'),
  ('3b615bdb-c77b-47bb-989a-3cce10140875', '98a62fed-f3d7-4b69-a657-87c071d700f3', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5443200 seconds', now() - interval '5443200 seconds', now() - interval '5443200 seconds'),
  ('7837edca-d049-47ce-99e0-2917ec7d3d98', '98a62fed-f3d7-4b69-a657-87c071d700f3', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'system', 'Devis n° 1 envoyé : 220 €', null, false, now() - interval '5364000 seconds', now() - interval '5364000 seconds', now() - interval '5364000 seconds'),
  ('ee135155-75f0-4111-a343-3b08aaca375b', '98a62fed-f3d7-4b69-a657-87c071d700f3', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-11-13', null, false, now() - interval '5162400 seconds', now() - interval '5162400 seconds', now() - interval '5162400 seconds'),
  ('92efa0fc-38c9-405c-9e57-45e9a81f619e', '98a62fed-f3d7-4b69-a657-87c071d700f3', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1472400 seconds', now() - interval '1472400 seconds', now() - interval '1472400 seconds'),
  ('ce7fca97-1c25-4287-ba4e-416a3675c171', '665cef62-79be-46a6-a53c-138f5b78ff70', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8218800 seconds', now() - interval '8218800 seconds', now() - interval '8218800 seconds'),
  ('bcbc1536-e5fc-492a-b731-2ee3e6825094', '665cef62-79be-46a6-a53c-138f5b78ff70', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8208000 seconds', now() - interval '8208000 seconds', now() - interval '8208000 seconds'),
  ('cc6925f1-83cc-4a9d-b396-79549083a027', '665cef62-79be-46a6-a53c-138f5b78ff70', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'system', 'Devis n° 1 envoyé : 270 €', null, false, now() - interval '8128800 seconds', now() - interval '8128800 seconds', now() - interval '8128800 seconds'),
  ('12f050b8-93c9-4cf8-a877-d4652bd8a75a', '665cef62-79be-46a6-a53c-138f5b78ff70', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-10-12', null, false, now() - interval '7927200 seconds', now() - interval '7927200 seconds', now() - interval '7927200 seconds'),
  ('6bdef1ba-17e2-475a-91ee-4c47e218bdc8', '665cef62-79be-46a6-a53c-138f5b78ff70', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4237200 seconds', now() - interval '4237200 seconds', now() - interval '4237200 seconds'),
  ('d37e3c8b-00ff-4677-9a1d-7b7e252e64e5', 'ccadbb13-56e6-46b3-be56-3b0665e288ed', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10983600 seconds', now() - interval '10983600 seconds', now() - interval '10983600 seconds'),
  ('69e8ab60-a4ca-4d0c-9425-666d43ccd142', 'ccadbb13-56e6-46b3-be56-3b0665e288ed', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10972800 seconds', now() - interval '10972800 seconds', now() - interval '10972800 seconds'),
  ('cb76cb39-99fd-4881-8f72-d77cf4f4fc6f', 'ccadbb13-56e6-46b3-be56-3b0665e288ed', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'system', 'Devis n° 1 envoyé : 70 €', null, false, now() - interval '10893600 seconds', now() - interval '10893600 seconds', now() - interval '10893600 seconds'),
  ('772ec266-63cc-43be-a87b-76139f5a6204', 'ccadbb13-56e6-46b3-be56-3b0665e288ed', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'system', 'Réservation confirmée pour le 2026-09-10', null, false, now() - interval '10692000 seconds', now() - interval '10692000 seconds', now() - interval '10692000 seconds'),
  ('aa9ba387-5e79-40eb-8721-afda11702421', 'ccadbb13-56e6-46b3-be56-3b0665e288ed', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '7002000 seconds', now() - interval '7002000 seconds', now() - interval '7002000 seconds'),
  ('e6a9512c-348d-48a0-b6e5-ea19bf40568e', 'ce645fa8-1055-4b48-bca4-4e1516644dea', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13748400 seconds', now() - interval '13748400 seconds', now() - interval '13748400 seconds'),
  ('370b0e45-f9d2-4065-81af-5078db12458b', 'ce645fa8-1055-4b48-bca4-4e1516644dea', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13737600 seconds', now() - interval '13737600 seconds', now() - interval '13737600 seconds'),
  ('e3c1c0a2-168e-4e02-b16f-a48fae431ad0', 'ce645fa8-1055-4b48-bca4-4e1516644dea', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'system', 'Devis n° 1 envoyé : 120 €', null, false, now() - interval '13658400 seconds', now() - interval '13658400 seconds', now() - interval '13658400 seconds'),
  ('4a128c53-cc0b-4fdf-8a89-cc06e30160cd', 'ce645fa8-1055-4b48-bca4-4e1516644dea', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'system', 'Réservation confirmée pour le 2026-08-09', null, false, now() - interval '13456800 seconds', now() - interval '13456800 seconds', now() - interval '13456800 seconds'),
  ('6d7a581b-dab8-4623-b16e-9476422d04b5', 'ce645fa8-1055-4b48-bca4-4e1516644dea', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9766800 seconds', now() - interval '9766800 seconds', now() - interval '9766800 seconds'),
  ('aa50ea0a-567f-4356-b970-74bf1e9639d8', '834273a1-d14d-4aad-8766-0ac44d72b9f7', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '15908400 seconds', now() - interval '15908400 seconds', now() - interval '15908400 seconds'),
  ('b622be09-5b6c-449d-a3f3-8434e092567f', '834273a1-d14d-4aad-8766-0ac44d72b9f7', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '15897600 seconds', now() - interval '15897600 seconds', now() - interval '15897600 seconds'),
  ('0ee81c70-6b69-46f8-9470-59457184a612', '834273a1-d14d-4aad-8766-0ac44d72b9f7', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'system', 'Devis n° 1 envoyé : 170 €', null, false, now() - interval '15818400 seconds', now() - interval '15818400 seconds', now() - interval '15818400 seconds'),
  ('0098c6d7-d09d-4c6f-a553-9612688ebdb1', '834273a1-d14d-4aad-8766-0ac44d72b9f7', '523f9ced-4418-400d-9985-38b8eef15a33', 'system', 'Réservation confirmée pour le 2026-07-15', null, false, now() - interval '15616800 seconds', now() - interval '15616800 seconds', now() - interval '15616800 seconds'),
  ('eed51176-7586-4752-b384-e34b189b4cd4', '834273a1-d14d-4aad-8766-0ac44d72b9f7', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '11926800 seconds', now() - interval '11926800 seconds', now() - interval '11926800 seconds'),
  ('202c4d95-2579-4e19-baab-9cb0dce3339b', 'f9c9f126-3caa-40fa-9c47-e5138eec28a4', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '18673200 seconds', now() - interval '18673200 seconds', now() - interval '18673200 seconds'),
  ('c5089d3c-0932-4fc4-a8af-1971da385dde', 'f9c9f126-3caa-40fa-9c47-e5138eec28a4', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '18662400 seconds', now() - interval '18662400 seconds', now() - interval '18662400 seconds'),
  ('62b28923-9f1c-41bb-8563-402e0a7dfddd', 'f9c9f126-3caa-40fa-9c47-e5138eec28a4', 'c1a6b53d-6bfd-4909-b683-ab1058fc7ec3', 'system', 'Devis n° 1 envoyé : 220 €', null, false, now() - interval '18583200 seconds', now() - interval '18583200 seconds', now() - interval '18583200 seconds'),
  ('bc163532-a7e9-41ce-b4d5-9e77fa41f620', 'f9c9f126-3caa-40fa-9c47-e5138eec28a4', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'system', 'Réservation confirmée pour le 2026-06-13', null, false, now() - interval '18381600 seconds', now() - interval '18381600 seconds', now() - interval '18381600 seconds'),
  ('385dc4f4-e5f9-4d28-a990-d22109f4e036', 'f9c9f126-3caa-40fa-9c47-e5138eec28a4', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '14691600 seconds', now() - interval '14691600 seconds', now() - interval '14691600 seconds'),
  ('4823fd6d-c35e-4f8d-97ae-93a00465f313', '2d36d247-731e-4717-baee-1edac4156cc1', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5367600 seconds', now() - interval '5367600 seconds', now() - interval '5367600 seconds'),
  ('c6c1838e-6d7e-4606-9192-b6bb8e34f46c', '2d36d247-731e-4717-baee-1edac4156cc1', 'bf0c95d5-526f-414d-9777-4e007fc6eb9b', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5356800 seconds', now() - interval '5356800 seconds', now() - interval '5356800 seconds'),
  ('ff8851ef-4546-4e13-b2d5-2dc257ac6409', '2d36d247-731e-4717-baee-1edac4156cc1', 'bf0c95d5-526f-414d-9777-4e007fc6eb9b', 'system', 'Devis n° 1 envoyé : 550 €', null, false, now() - interval '5277600 seconds', now() - interval '5277600 seconds', now() - interval '5277600 seconds'),
  ('7de22d28-7123-4ab4-88ab-b775eeb6e38a', '2d36d247-731e-4717-baee-1edac4156cc1', '5faffc6a-66aa-4c26-8070-45b743f90438', 'system', 'Réservation confirmée pour le 2026-11-14', null, false, now() - interval '5076000 seconds', now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('32c04121-edcf-4049-80f5-b1a4f47ead97', '2d36d247-731e-4717-baee-1edac4156cc1', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1386000 seconds', now() - interval '1386000 seconds', now() - interval '1386000 seconds'),
  ('15dabce2-ee2e-4802-b2dc-676fe05c1710', '96c4e637-681a-4c7b-837e-a5f2b076b671', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8132400 seconds', now() - interval '8132400 seconds', now() - interval '8132400 seconds'),
  ('7c2b8893-a3ab-49df-8f8c-46e6151a5d0d', '96c4e637-681a-4c7b-837e-a5f2b076b671', 'bf0c95d5-526f-414d-9777-4e007fc6eb9b', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8121600 seconds', now() - interval '8121600 seconds', now() - interval '8121600 seconds'),
  ('18c24d6c-0c2d-42a0-a821-4479f15952ce', '96c4e637-681a-4c7b-837e-a5f2b076b671', 'bf0c95d5-526f-414d-9777-4e007fc6eb9b', 'system', 'Devis n° 1 envoyé : 350 €', null, false, now() - interval '8042400 seconds', now() - interval '8042400 seconds', now() - interval '8042400 seconds'),
  ('69240a85-d172-4a65-b161-29d80d2b41cb', '96c4e637-681a-4c7b-837e-a5f2b076b671', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'system', 'Réservation confirmée pour le 2026-10-13', null, false, now() - interval '7840800 seconds', now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('374dfbac-8015-4514-b47b-38619a33928e', '96c4e637-681a-4c7b-837e-a5f2b076b671', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4150800 seconds', now() - interval '4150800 seconds', now() - interval '4150800 seconds'),
  ('87afb8c5-9a9a-4fa9-a298-f9e0b605818b', '41cac156-70e7-4c8e-a3ca-1c2b60834594', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10897200 seconds', now() - interval '10897200 seconds', now() - interval '10897200 seconds'),
  ('c7d36ce6-dba9-4a62-9c7d-1cfb7a4d9e04', '41cac156-70e7-4c8e-a3ca-1c2b60834594', 'bf0c95d5-526f-414d-9777-4e007fc6eb9b', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10886400 seconds', now() - interval '10886400 seconds', now() - interval '10886400 seconds'),
  ('fb404e07-ce70-4a3f-bdbf-9402ec636021', '41cac156-70e7-4c8e-a3ca-1c2b60834594', 'bf0c95d5-526f-414d-9777-4e007fc6eb9b', 'system', 'Devis n° 1 envoyé : 400 €', null, false, now() - interval '10807200 seconds', now() - interval '10807200 seconds', now() - interval '10807200 seconds'),
  ('ba8d55e0-b719-4f88-9396-1db51ec00d42', '41cac156-70e7-4c8e-a3ca-1c2b60834594', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-09-11', null, false, now() - interval '10605600 seconds', now() - interval '10605600 seconds', now() - interval '10605600 seconds'),
  ('1c1b75b9-7810-4eed-8be0-17e4cfe8386f', '41cac156-70e7-4c8e-a3ca-1c2b60834594', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6915600 seconds', now() - interval '6915600 seconds', now() - interval '6915600 seconds'),
  ('bc839c3a-2082-4ae6-bdc6-cdafbd0bf9c8', '360ec4f5-df12-48f5-a006-6b1024cb2c5b', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13662000 seconds', now() - interval '13662000 seconds', now() - interval '13662000 seconds'),
  ('2422e70b-fda9-4af3-9a76-ad260021a0e5', '360ec4f5-df12-48f5-a006-6b1024cb2c5b', 'bf0c95d5-526f-414d-9777-4e007fc6eb9b', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13651200 seconds', now() - interval '13651200 seconds', now() - interval '13651200 seconds'),
  ('56e97334-d92e-4d6c-b30b-aab9b2cf1ff6', '360ec4f5-df12-48f5-a006-6b1024cb2c5b', 'bf0c95d5-526f-414d-9777-4e007fc6eb9b', 'system', 'Devis n° 1 envoyé : 450 €', null, false, now() - interval '13572000 seconds', now() - interval '13572000 seconds', now() - interval '13572000 seconds'),
  ('66afabad-3a6b-45e1-bc4b-9018ad4032d3', '360ec4f5-df12-48f5-a006-6b1024cb2c5b', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-08-10', null, false, now() - interval '13370400 seconds', now() - interval '13370400 seconds', now() - interval '13370400 seconds'),
  ('e6f86133-4729-424f-bc58-fab658bfe72d', '360ec4f5-df12-48f5-a006-6b1024cb2c5b', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9680400 seconds', now() - interval '9680400 seconds', now() - interval '9680400 seconds'),
  ('f96e0a02-642a-42b2-845a-daff4e565db0', '352b429c-13d8-44b0-9968-7fd12220569e', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5713200 seconds', now() - interval '5713200 seconds', now() - interval '5713200 seconds'),
  ('c277ea41-3ad5-46f9-aedd-ea7440501837', '352b429c-13d8-44b0-9968-7fd12220569e', 'ebd69786-9801-40ae-bbac-a933d7efa664', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5702400 seconds', now() - interval '5702400 seconds', now() - interval '5702400 seconds'),
  ('b8c80fc8-70e5-42a4-9f5a-bf850941ac2a', '352b429c-13d8-44b0-9968-7fd12220569e', 'ebd69786-9801-40ae-bbac-a933d7efa664', 'system', 'Devis n° 1 envoyé : 240 €', null, false, now() - interval '5623200 seconds', now() - interval '5623200 seconds', now() - interval '5623200 seconds'),
  ('d6d92c0f-4cf1-4a03-b03d-fc527f0b2ba9', '352b429c-13d8-44b0-9968-7fd12220569e', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'system', 'Réservation confirmée pour le 2026-11-10', null, false, now() - interval '5421600 seconds', now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('e0214eae-2903-4cb6-be6f-498b0977050c', '352b429c-13d8-44b0-9968-7fd12220569e', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1731600 seconds', now() - interval '1731600 seconds', now() - interval '1731600 seconds'),
  ('6324820d-06e9-4f7d-8596-02f064b45f33', '91cb247b-bcc4-4747-8c18-a2d68a14fd75', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '7873200 seconds', now() - interval '7873200 seconds', now() - interval '7873200 seconds'),
  ('7d436314-86a3-4558-b399-7fb176b94356', '91cb247b-bcc4-4747-8c18-a2d68a14fd75', 'ebd69786-9801-40ae-bbac-a933d7efa664', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '7862400 seconds', now() - interval '7862400 seconds', now() - interval '7862400 seconds'),
  ('318fd3eb-f493-4067-904d-a66ee26b2ac5', '91cb247b-bcc4-4747-8c18-a2d68a14fd75', 'ebd69786-9801-40ae-bbac-a933d7efa664', 'system', 'Devis n° 1 envoyé : 290 €', null, false, now() - interval '7783200 seconds', now() - interval '7783200 seconds', now() - interval '7783200 seconds'),
  ('b5846a1a-63f3-488a-bfc0-04b79298bea8', '91cb247b-bcc4-4747-8c18-a2d68a14fd75', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'system', 'Réservation confirmée pour le 2026-10-16', null, false, now() - interval '7581600 seconds', now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('81b219fe-5f44-405a-9406-ac6329abb19c', '91cb247b-bcc4-4747-8c18-a2d68a14fd75', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '3891600 seconds', now() - interval '3891600 seconds', now() - interval '3891600 seconds'),
  ('ea1393df-4862-4f77-9723-beea92b7c539', '54c31fea-869b-4dea-b6df-851f667e3298', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10638000 seconds', now() - interval '10638000 seconds', now() - interval '10638000 seconds'),
  ('ca20e3a4-ec2c-460c-bb2c-c369eabda326', '54c31fea-869b-4dea-b6df-851f667e3298', 'ebd69786-9801-40ae-bbac-a933d7efa664', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10627200 seconds', now() - interval '10627200 seconds', now() - interval '10627200 seconds'),
  ('14ad3add-e160-4181-8018-b8888695e343', '54c31fea-869b-4dea-b6df-851f667e3298', 'ebd69786-9801-40ae-bbac-a933d7efa664', 'system', 'Devis n° 1 envoyé : 90 €', null, false, now() - interval '10548000 seconds', now() - interval '10548000 seconds', now() - interval '10548000 seconds'),
  ('4a713152-ab2e-4cbe-b6b5-a697b4172640', '54c31fea-869b-4dea-b6df-851f667e3298', '523f9ced-4418-400d-9985-38b8eef15a33', 'system', 'Réservation confirmée pour le 2026-09-14', null, false, now() - interval '10346400 seconds', now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('33d5e1c3-a5db-49eb-b56f-ba4e9a377b7d', '54c31fea-869b-4dea-b6df-851f667e3298', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6656400 seconds', now() - interval '6656400 seconds', now() - interval '6656400 seconds'),
  ('37958f18-7bef-41a0-a2c3-d7fd820adeba', 'e9d65f69-168f-45d1-997b-e494287a4f3f', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5367600 seconds', now() - interval '5367600 seconds', now() - interval '5367600 seconds'),
  ('331121d1-4134-4965-a4dd-bbccda567487', 'e9d65f69-168f-45d1-997b-e494287a4f3f', '1c26710a-417f-400a-9765-66878c515578', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5356800 seconds', now() - interval '5356800 seconds', now() - interval '5356800 seconds'),
  ('937c8696-5df0-4702-9aba-2e6bc80c4df4', 'e9d65f69-168f-45d1-997b-e494287a4f3f', '1c26710a-417f-400a-9765-66878c515578', 'system', 'Devis n° 1 envoyé : 1 050 €', null, false, now() - interval '5277600 seconds', now() - interval '5277600 seconds', now() - interval '5277600 seconds'),
  ('e876ab77-136d-48df-ba6e-b83238e0d851', 'e9d65f69-168f-45d1-997b-e494287a4f3f', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'system', 'Réservation confirmée pour le 2026-11-14', null, false, now() - interval '5076000 seconds', now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('f89ac2ed-85d6-4d35-8e36-a7583f2b4a13', 'e9d65f69-168f-45d1-997b-e494287a4f3f', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1386000 seconds', now() - interval '1386000 seconds', now() - interval '1386000 seconds'),
  ('e8d48a74-ba9b-48f0-84f6-c1f944ba3736', 'ae36a650-d967-451c-8e5d-3fa5b96c9ed2', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8132400 seconds', now() - interval '8132400 seconds', now() - interval '8132400 seconds'),
  ('afff176f-0ede-40bb-a1d8-e23a9271bb09', 'ae36a650-d967-451c-8e5d-3fa5b96c9ed2', '1c26710a-417f-400a-9765-66878c515578', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8121600 seconds', now() - interval '8121600 seconds', now() - interval '8121600 seconds'),
  ('7738490e-17ab-40ce-adec-8b73c8fa4b6c', 'ae36a650-d967-451c-8e5d-3fa5b96c9ed2', '1c26710a-417f-400a-9765-66878c515578', 'system', 'Devis n° 1 envoyé : 1 100 €', null, false, now() - interval '8042400 seconds', now() - interval '8042400 seconds', now() - interval '8042400 seconds'),
  ('e33706a1-bd53-4a11-86c0-095c2f440497', 'ae36a650-d967-451c-8e5d-3fa5b96c9ed2', '5faffc6a-66aa-4c26-8070-45b743f90438', 'system', 'Réservation confirmée pour le 2026-10-13', null, false, now() - interval '7840800 seconds', now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('2e58f2a8-802b-495c-be39-584d297c3a8a', 'ae36a650-d967-451c-8e5d-3fa5b96c9ed2', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4150800 seconds', now() - interval '4150800 seconds', now() - interval '4150800 seconds'),
  ('2ca24e13-6387-4b87-8800-cede4fdfb40d', '9861ce9f-a3b7-40e3-a033-acaa887367d9', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5540400 seconds', now() - interval '5540400 seconds', now() - interval '5540400 seconds'),
  ('c6518262-2d5f-422a-9c76-6f271b216e10', '9861ce9f-a3b7-40e3-a033-acaa887367d9', '104691da-0cdb-453e-ae52-f97f661f3708', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5529600 seconds', now() - interval '5529600 seconds', now() - interval '5529600 seconds'),
  ('199ad005-cb2f-439d-b484-112047f098cb', '9861ce9f-a3b7-40e3-a033-acaa887367d9', '104691da-0cdb-453e-ae52-f97f661f3708', 'system', 'Devis n° 1 envoyé : 870 €', null, false, now() - interval '5450400 seconds', now() - interval '5450400 seconds', now() - interval '5450400 seconds'),
  ('c93912ec-db2b-45f8-8666-4fa12c1ea9ce', '9861ce9f-a3b7-40e3-a033-acaa887367d9', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'system', 'Réservation confirmée pour le 2026-11-12', null, false, now() - interval '5248800 seconds', now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('8e2b0da8-a34b-4f90-a158-10dd894e558a', '9861ce9f-a3b7-40e3-a033-acaa887367d9', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1558800 seconds', now() - interval '1558800 seconds', now() - interval '1558800 seconds'),
  ('430921a1-6890-4755-b916-c82c8f161f97', '300054be-1f7e-4e16-9d16-9a233bddb5bc', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8305200 seconds', now() - interval '8305200 seconds', now() - interval '8305200 seconds'),
  ('26239d62-16d0-49ee-91ab-1bf77af38910', '300054be-1f7e-4e16-9d16-9a233bddb5bc', '104691da-0cdb-453e-ae52-f97f661f3708', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8294400 seconds', now() - interval '8294400 seconds', now() - interval '8294400 seconds'),
  ('8c746913-6ffd-4adb-a238-bdaeafb1cf0d', '300054be-1f7e-4e16-9d16-9a233bddb5bc', '104691da-0cdb-453e-ae52-f97f661f3708', 'system', 'Devis n° 1 envoyé : 920 €', null, false, now() - interval '8215200 seconds', now() - interval '8215200 seconds', now() - interval '8215200 seconds'),
  ('48a6a574-b67d-44fc-be11-76c9a48c5236', '300054be-1f7e-4e16-9d16-9a233bddb5bc', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-10-11', null, false, now() - interval '8013600 seconds', now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('586cdded-204f-4cb1-b716-7be89efd6513', '300054be-1f7e-4e16-9d16-9a233bddb5bc', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4323600 seconds', now() - interval '4323600 seconds', now() - interval '4323600 seconds'),
  ('d70a640e-4429-4dca-82d6-fc4328cc666c', '45371e00-d52c-4d60-ba0a-d1adbdcdc642', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '11070000 seconds', now() - interval '11070000 seconds', now() - interval '11070000 seconds'),
  ('0fd1326f-d4ca-45a7-b7e2-11caf243d609', '45371e00-d52c-4d60-ba0a-d1adbdcdc642', '104691da-0cdb-453e-ae52-f97f661f3708', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '11059200 seconds', now() - interval '11059200 seconds', now() - interval '11059200 seconds'),
  ('ac4a8820-66da-4a98-b145-d6c5107d3f82', '45371e00-d52c-4d60-ba0a-d1adbdcdc642', '104691da-0cdb-453e-ae52-f97f661f3708', 'system', 'Devis n° 1 envoyé : 720 €', null, false, now() - interval '10980000 seconds', now() - interval '10980000 seconds', now() - interval '10980000 seconds'),
  ('0dd8a7f9-e720-44bd-80c9-01b4c1a56aaf', '45371e00-d52c-4d60-ba0a-d1adbdcdc642', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-09-09', null, false, now() - interval '10778400 seconds', now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('f810943f-11ab-46eb-a547-cc22db22e119', '45371e00-d52c-4d60-ba0a-d1adbdcdc642', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '7088400 seconds', now() - interval '7088400 seconds', now() - interval '7088400 seconds'),
  ('e8756ede-16fe-49be-8d53-909b8e8d2efc', '7450f9d9-9a71-4525-b558-42bc6ef5f16f', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13230000 seconds', now() - interval '13230000 seconds', now() - interval '13230000 seconds'),
  ('af57e6bd-ad04-4665-9da3-6400df3554a3', '7450f9d9-9a71-4525-b558-42bc6ef5f16f', '104691da-0cdb-453e-ae52-f97f661f3708', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13219200 seconds', now() - interval '13219200 seconds', now() - interval '13219200 seconds'),
  ('a4501104-e7bf-4ea0-9262-17812359d186', '7450f9d9-9a71-4525-b558-42bc6ef5f16f', '104691da-0cdb-453e-ae52-f97f661f3708', 'system', 'Devis n° 1 envoyé : 770 €', null, false, now() - interval '13140000 seconds', now() - interval '13140000 seconds', now() - interval '13140000 seconds'),
  ('72fb69a3-b432-4c77-b5a2-1746a5156fdd', '7450f9d9-9a71-4525-b558-42bc6ef5f16f', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'system', 'Réservation confirmée pour le 2026-08-15', null, false, now() - interval '12938400 seconds', now() - interval '12938400 seconds', now() - interval '12938400 seconds'),
  ('cc5f15b2-cb14-4d5a-9c87-efcf94d96820', '7450f9d9-9a71-4525-b558-42bc6ef5f16f', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9248400 seconds', now() - interval '9248400 seconds', now() - interval '9248400 seconds'),
  ('0ecb02b1-4d30-4e81-beb1-e7045d340e67', '63d2a4da-046b-487e-b7d3-b7875c19b2c8', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '15994800 seconds', now() - interval '15994800 seconds', now() - interval '15994800 seconds'),
  ('55522d78-57fc-430c-b3f0-2a55f889159a', '63d2a4da-046b-487e-b7d3-b7875c19b2c8', '104691da-0cdb-453e-ae52-f97f661f3708', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '15984000 seconds', now() - interval '15984000 seconds', now() - interval '15984000 seconds'),
  ('10e1a757-20d8-4a13-b239-fb1a03262fb1', '63d2a4da-046b-487e-b7d3-b7875c19b2c8', '104691da-0cdb-453e-ae52-f97f661f3708', 'system', 'Devis n° 1 envoyé : 820 €', null, false, now() - interval '15904800 seconds', now() - interval '15904800 seconds', now() - interval '15904800 seconds'),
  ('ff1df1f6-4910-4206-9393-c153b332bed4', '63d2a4da-046b-487e-b7d3-b7875c19b2c8', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'system', 'Réservation confirmée pour le 2026-07-14', null, false, now() - interval '15703200 seconds', now() - interval '15703200 seconds', now() - interval '15703200 seconds'),
  ('239952da-68d9-4cc6-bc12-651f00ada768', '63d2a4da-046b-487e-b7d3-b7875c19b2c8', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '12013200 seconds', now() - interval '12013200 seconds', now() - interval '12013200 seconds'),
  ('9fa4bcab-40a1-44d3-914b-82d650801385', 'dfde0eab-ff18-45ab-8002-e6be9f2f59e5', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5367600 seconds', now() - interval '5367600 seconds', now() - interval '5367600 seconds'),
  ('04fdcc00-e155-43e8-9390-1fa5d56512e2', 'dfde0eab-ff18-45ab-8002-e6be9f2f59e5', '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5356800 seconds', now() - interval '5356800 seconds', now() - interval '5356800 seconds'),
  ('3417a7d9-beb9-464d-9eae-c494c807490f', 'dfde0eab-ff18-45ab-8002-e6be9f2f59e5', '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', 'system', 'Devis n° 1 envoyé : 450 €', null, false, now() - interval '5277600 seconds', now() - interval '5277600 seconds', now() - interval '5277600 seconds'),
  ('d1af0686-e98a-4ec2-a8fc-fc2befde6fa4', 'dfde0eab-ff18-45ab-8002-e6be9f2f59e5', '523f9ced-4418-400d-9985-38b8eef15a33', 'system', 'Réservation confirmée pour le 2026-11-14', null, false, now() - interval '5076000 seconds', now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('deff9627-9f06-409f-88b1-85f22507b3c1', 'dfde0eab-ff18-45ab-8002-e6be9f2f59e5', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1386000 seconds', now() - interval '1386000 seconds', now() - interval '1386000 seconds'),
  ('aba82c4c-6c7f-4174-9e9b-5fd11570e5ae', 'ebe17e4c-4569-41cc-9ccb-555939414b8e', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8132400 seconds', now() - interval '8132400 seconds', now() - interval '8132400 seconds'),
  ('4a7ac0e5-e92b-4709-a539-4b10995c29ab', 'ebe17e4c-4569-41cc-9ccb-555939414b8e', '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8121600 seconds', now() - interval '8121600 seconds', now() - interval '8121600 seconds'),
  ('6782f2c2-36c7-447e-84f8-7457bc6b4670', 'ebe17e4c-4569-41cc-9ccb-555939414b8e', '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', 'system', 'Devis n° 1 envoyé : 500 €', null, false, now() - interval '8042400 seconds', now() - interval '8042400 seconds', now() - interval '8042400 seconds'),
  ('550d49f3-3174-41ab-83b2-880ec6d4cfed', 'ebe17e4c-4569-41cc-9ccb-555939414b8e', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'system', 'Réservation confirmée pour le 2026-10-13', null, false, now() - interval '7840800 seconds', now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('a99d0d69-1aa2-4b21-ac0d-fce47c90ebdf', 'ebe17e4c-4569-41cc-9ccb-555939414b8e', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4150800 seconds', now() - interval '4150800 seconds', now() - interval '4150800 seconds'),
  ('6dfd5450-b965-42ac-b3c4-02b5959c38f2', '8ab412e5-3a9c-4d41-a794-bbb855133a8b', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10897200 seconds', now() - interval '10897200 seconds', now() - interval '10897200 seconds'),
  ('5191d27b-fa19-4097-baa4-9226f6b5d315', '8ab412e5-3a9c-4d41-a794-bbb855133a8b', '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10886400 seconds', now() - interval '10886400 seconds', now() - interval '10886400 seconds'),
  ('1489cdea-c3a5-4a7a-9df4-b2afb0b2fdb8', '8ab412e5-3a9c-4d41-a794-bbb855133a8b', '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', 'system', 'Devis n° 1 envoyé : 300 €', null, false, now() - interval '10807200 seconds', now() - interval '10807200 seconds', now() - interval '10807200 seconds'),
  ('f5d572f5-df13-4985-82c6-dee07efe07fb', '8ab412e5-3a9c-4d41-a794-bbb855133a8b', '5faffc6a-66aa-4c26-8070-45b743f90438', 'system', 'Réservation confirmée pour le 2026-09-11', null, false, now() - interval '10605600 seconds', now() - interval '10605600 seconds', now() - interval '10605600 seconds'),
  ('f4f1f09c-2633-43c0-94a9-1d616dec793e', '8ab412e5-3a9c-4d41-a794-bbb855133a8b', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6915600 seconds', now() - interval '6915600 seconds', now() - interval '6915600 seconds'),
  ('568b9437-36cd-420b-9ded-7902a6f5c111', '11e85886-b881-4c1a-8e60-e153195b5704', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13662000 seconds', now() - interval '13662000 seconds', now() - interval '13662000 seconds'),
  ('01916f56-24c3-47de-bcab-01fb362136b4', '11e85886-b881-4c1a-8e60-e153195b5704', '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13651200 seconds', now() - interval '13651200 seconds', now() - interval '13651200 seconds'),
  ('a1260a91-7ad1-44e9-9502-d71c486b5d47', '11e85886-b881-4c1a-8e60-e153195b5704', '5eaa8b5f-fd91-4f5b-97cb-120ae317bf19', 'system', 'Devis n° 1 envoyé : 350 €', null, false, now() - interval '13572000 seconds', now() - interval '13572000 seconds', now() - interval '13572000 seconds'),
  ('a5aa77d8-604c-4a54-8c7c-260df01fc77a', '11e85886-b881-4c1a-8e60-e153195b5704', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'system', 'Réservation confirmée pour le 2026-08-10', null, false, now() - interval '13370400 seconds', now() - interval '13370400 seconds', now() - interval '13370400 seconds'),
  ('1d714814-3833-484c-8913-c72916e72856', '11e85886-b881-4c1a-8e60-e153195b5704', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9680400 seconds', now() - interval '9680400 seconds', now() - interval '9680400 seconds'),
  ('0352670d-2d67-43c1-8dff-bc4804e24433', '1f38e827-a19e-4b37-ad07-1b1a8b711921', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5713200 seconds', now() - interval '5713200 seconds', now() - interval '5713200 seconds'),
  ('804f33ae-ab4b-429a-a1ed-b023a9a4ea0c', '1f38e827-a19e-4b37-ad07-1b1a8b711921', '662aff1e-22e9-4012-9773-bfeb548c363c', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5702400 seconds', now() - interval '5702400 seconds', now() - interval '5702400 seconds'),
  ('7707110f-9469-41b7-a50a-c2aa1f3910a9', '1f38e827-a19e-4b37-ad07-1b1a8b711921', '662aff1e-22e9-4012-9773-bfeb548c363c', 'system', 'Devis n° 1 envoyé : 1 000 €', null, false, now() - interval '5623200 seconds', now() - interval '5623200 seconds', now() - interval '5623200 seconds'),
  ('58f5f4c8-c7f6-43e0-b0aa-dbbda96f912a', '1f38e827-a19e-4b37-ad07-1b1a8b711921', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-11-10', null, false, now() - interval '5421600 seconds', now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('62a5cf41-8d3b-4ba5-b2c4-bf8ce07dfd37', '1f38e827-a19e-4b37-ad07-1b1a8b711921', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1731600 seconds', now() - interval '1731600 seconds', now() - interval '1731600 seconds'),
  ('999bef02-f735-4efe-849c-aa57ee8442b0', '67164a88-aef8-47e8-aebd-4a55369edc4a', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '7873200 seconds', now() - interval '7873200 seconds', now() - interval '7873200 seconds'),
  ('87264633-f1e2-4c2b-8356-be0ef8edcc2d', '67164a88-aef8-47e8-aebd-4a55369edc4a', '662aff1e-22e9-4012-9773-bfeb548c363c', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '7862400 seconds', now() - interval '7862400 seconds', now() - interval '7862400 seconds'),
  ('ddc1288c-2ced-4bf4-9e3f-95d14789e1ee', '67164a88-aef8-47e8-aebd-4a55369edc4a', '662aff1e-22e9-4012-9773-bfeb548c363c', 'system', 'Devis n° 1 envoyé : 1 050 €', null, false, now() - interval '7783200 seconds', now() - interval '7783200 seconds', now() - interval '7783200 seconds'),
  ('7c93bd25-a999-4189-a4dd-8110cb7525eb', '67164a88-aef8-47e8-aebd-4a55369edc4a', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-10-16', null, false, now() - interval '7581600 seconds', now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('83aacebb-af8f-4dc7-95e7-d29e28cecf55', '67164a88-aef8-47e8-aebd-4a55369edc4a', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '3891600 seconds', now() - interval '3891600 seconds', now() - interval '3891600 seconds'),
  ('46a2ca2a-7966-446a-aa5d-72e7e2cbf9f8', '70c62501-8c5c-4a4d-b97f-07043c66a657', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10638000 seconds', now() - interval '10638000 seconds', now() - interval '10638000 seconds'),
  ('dbb609a9-095a-4c51-94a7-0d1caea9e81f', '70c62501-8c5c-4a4d-b97f-07043c66a657', '662aff1e-22e9-4012-9773-bfeb548c363c', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10627200 seconds', now() - interval '10627200 seconds', now() - interval '10627200 seconds'),
  ('a0165090-cc32-4b9c-8c20-5c0dc7b53532', '70c62501-8c5c-4a4d-b97f-07043c66a657', '662aff1e-22e9-4012-9773-bfeb548c363c', 'system', 'Devis n° 1 envoyé : 1 100 €', null, false, now() - interval '10548000 seconds', now() - interval '10548000 seconds', now() - interval '10548000 seconds'),
  ('88a49077-5ae5-42fb-afbf-e5fad90ebd51', '70c62501-8c5c-4a4d-b97f-07043c66a657', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'system', 'Réservation confirmée pour le 2026-09-14', null, false, now() - interval '10346400 seconds', now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('33aa6b96-63b2-430e-bbd3-8f33683a32f4', '70c62501-8c5c-4a4d-b97f-07043c66a657', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6656400 seconds', now() - interval '6656400 seconds', now() - interval '6656400 seconds'),
  ('27ee6f35-d1dd-4f75-9c1d-ab18b117043b', '3539c14a-5eac-448e-9465-700fc3c0c8b8', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13402800 seconds', now() - interval '13402800 seconds', now() - interval '13402800 seconds'),
  ('270aecdc-06a2-4b30-92dd-c5b9a005757e', '3539c14a-5eac-448e-9465-700fc3c0c8b8', '662aff1e-22e9-4012-9773-bfeb548c363c', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13392000 seconds', now() - interval '13392000 seconds', now() - interval '13392000 seconds'),
  ('d403c6c3-8c66-4daf-ba48-c8263a65607d', '3539c14a-5eac-448e-9465-700fc3c0c8b8', '662aff1e-22e9-4012-9773-bfeb548c363c', 'system', 'Devis n° 1 envoyé : 900 €', null, false, now() - interval '13312800 seconds', now() - interval '13312800 seconds', now() - interval '13312800 seconds'),
  ('ea9f1652-314f-4892-9d98-e8af54450b40', '3539c14a-5eac-448e-9465-700fc3c0c8b8', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'system', 'Réservation confirmée pour le 2026-08-13', null, false, now() - interval '13111200 seconds', now() - interval '13111200 seconds', now() - interval '13111200 seconds'),
  ('bb5335fd-b40d-4cf1-a2e3-e628eb30a3e3', '3539c14a-5eac-448e-9465-700fc3c0c8b8', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9421200 seconds', now() - interval '9421200 seconds', now() - interval '9421200 seconds'),
  ('b04b6044-4a3b-453c-a9de-e1092f5520c6', 'f8632f5b-55df-447b-ad7f-978609c39e15', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5454000 seconds', now() - interval '5454000 seconds', now() - interval '5454000 seconds'),
  ('040be37f-6888-45e7-a3af-7c0ae71e3059', 'f8632f5b-55df-447b-ad7f-978609c39e15', '9f7ac825-48f9-4331-bd25-11b062eda50b', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5443200 seconds', now() - interval '5443200 seconds', now() - interval '5443200 seconds'),
  ('f470be1e-d7e8-4e0a-aea4-66839a887e3c', 'f8632f5b-55df-447b-ad7f-978609c39e15', '9f7ac825-48f9-4331-bd25-11b062eda50b', 'system', 'Devis n° 1 envoyé : 350 €', null, false, now() - interval '5364000 seconds', now() - interval '5364000 seconds', now() - interval '5364000 seconds'),
  ('1ac651f1-fc4e-4795-a4e4-326c692f5da7', 'f8632f5b-55df-447b-ad7f-978609c39e15', '523f9ced-4418-400d-9985-38b8eef15a33', 'system', 'Réservation confirmée pour le 2026-11-13', null, false, now() - interval '5162400 seconds', now() - interval '5162400 seconds', now() - interval '5162400 seconds'),
  ('614d7cb8-3709-4fd0-8d25-7b1d048464da', 'f8632f5b-55df-447b-ad7f-978609c39e15', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1472400 seconds', now() - interval '1472400 seconds', now() - interval '1472400 seconds'),
  ('7ef6b8e3-03bb-4b1b-8e06-27eeb110bf1d', '99d0f3b0-019d-4cb0-abcd-aa95a8aa03f2', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8218800 seconds', now() - interval '8218800 seconds', now() - interval '8218800 seconds'),
  ('d85a64f2-aa8f-4a2e-bd78-8637a0d4b760', '99d0f3b0-019d-4cb0-abcd-aa95a8aa03f2', '9f7ac825-48f9-4331-bd25-11b062eda50b', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8208000 seconds', now() - interval '8208000 seconds', now() - interval '8208000 seconds'),
  ('3c707d55-aeca-4c79-834e-84708375f4db', '99d0f3b0-019d-4cb0-abcd-aa95a8aa03f2', '9f7ac825-48f9-4331-bd25-11b062eda50b', 'system', 'Devis n° 1 envoyé : 400 €', null, false, now() - interval '8128800 seconds', now() - interval '8128800 seconds', now() - interval '8128800 seconds'),
  ('e14cccfc-e4da-4824-b152-013180cb1f1e', '99d0f3b0-019d-4cb0-abcd-aa95a8aa03f2', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'system', 'Réservation confirmée pour le 2026-10-12', null, false, now() - interval '7927200 seconds', now() - interval '7927200 seconds', now() - interval '7927200 seconds'),
  ('e305b34e-e599-4a56-99b9-f5b334c7b5ac', '99d0f3b0-019d-4cb0-abcd-aa95a8aa03f2', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4237200 seconds', now() - interval '4237200 seconds', now() - interval '4237200 seconds'),
  ('1bcc81af-69d2-4d23-8da6-4c7afe3f2549', '410b9549-ccd7-40f5-b68f-67448f9eb6df', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10983600 seconds', now() - interval '10983600 seconds', now() - interval '10983600 seconds'),
  ('54a1f4b4-fa82-4df8-b0c4-2c39b087a176', '410b9549-ccd7-40f5-b68f-67448f9eb6df', '9f7ac825-48f9-4331-bd25-11b062eda50b', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10972800 seconds', now() - interval '10972800 seconds', now() - interval '10972800 seconds'),
  ('64682d2d-ea86-4b9d-ba04-1198aaf8b453', '410b9549-ccd7-40f5-b68f-67448f9eb6df', '9f7ac825-48f9-4331-bd25-11b062eda50b', 'system', 'Devis n° 1 envoyé : 450 €', null, false, now() - interval '10893600 seconds', now() - interval '10893600 seconds', now() - interval '10893600 seconds'),
  ('321eeca2-049f-4e52-8843-d96786eed850', '410b9549-ccd7-40f5-b68f-67448f9eb6df', '5faffc6a-66aa-4c26-8070-45b743f90438', 'system', 'Réservation confirmée pour le 2026-09-10', null, false, now() - interval '10692000 seconds', now() - interval '10692000 seconds', now() - interval '10692000 seconds'),
  ('986fb853-5fb6-436f-b3ce-391ebbad1e4d', '410b9549-ccd7-40f5-b68f-67448f9eb6df', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '7002000 seconds', now() - interval '7002000 seconds', now() - interval '7002000 seconds'),
  ('9a265ce8-984c-46c4-aa06-c28d9549a4ca', '79bde8b6-7460-45ea-8531-10db492f01b4', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13748400 seconds', now() - interval '13748400 seconds', now() - interval '13748400 seconds'),
  ('4f0470e1-b493-4519-b28d-739c9b116ed7', '79bde8b6-7460-45ea-8531-10db492f01b4', '9f7ac825-48f9-4331-bd25-11b062eda50b', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13737600 seconds', now() - interval '13737600 seconds', now() - interval '13737600 seconds'),
  ('c58bee66-3702-48ce-9a35-9e7b78061f84', '79bde8b6-7460-45ea-8531-10db492f01b4', '9f7ac825-48f9-4331-bd25-11b062eda50b', 'system', 'Devis n° 1 envoyé : 500 €', null, false, now() - interval '13658400 seconds', now() - interval '13658400 seconds', now() - interval '13658400 seconds'),
  ('f8f8cf87-2e35-48bb-bb78-1582ea1be1a1', '79bde8b6-7460-45ea-8531-10db492f01b4', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'system', 'Réservation confirmée pour le 2026-08-09', null, false, now() - interval '13456800 seconds', now() - interval '13456800 seconds', now() - interval '13456800 seconds'),
  ('9fa34c03-0e6c-4dfb-8f84-6a460604e5bd', '79bde8b6-7460-45ea-8531-10db492f01b4', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9766800 seconds', now() - interval '9766800 seconds', now() - interval '9766800 seconds'),
  ('b63e9b92-1739-4e0e-b66a-42cf1fe49080', '8b819e17-aa89-4f47-9d25-4c62ba038c11', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '15908400 seconds', now() - interval '15908400 seconds', now() - interval '15908400 seconds'),
  ('9ede8c11-8564-4a75-9894-3a044623dec7', '8b819e17-aa89-4f47-9d25-4c62ba038c11', '9f7ac825-48f9-4331-bd25-11b062eda50b', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '15897600 seconds', now() - interval '15897600 seconds', now() - interval '15897600 seconds'),
  ('a362f958-ba2a-4630-8dd2-7d55edd848fa', '8b819e17-aa89-4f47-9d25-4c62ba038c11', '9f7ac825-48f9-4331-bd25-11b062eda50b', 'system', 'Devis n° 1 envoyé : 300 €', null, false, now() - interval '15818400 seconds', now() - interval '15818400 seconds', now() - interval '15818400 seconds'),
  ('55e0fe1f-6316-48c7-bf2a-1f22fe852f79', '8b819e17-aa89-4f47-9d25-4c62ba038c11', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-07-15', null, false, now() - interval '15616800 seconds', now() - interval '15616800 seconds', now() - interval '15616800 seconds'),
  ('ed7f843e-2ced-4f6a-a735-e39b95791bdc', '8b819e17-aa89-4f47-9d25-4c62ba038c11', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '11926800 seconds', now() - interval '11926800 seconds', now() - interval '11926800 seconds'),
  ('807aa51d-bce1-4751-b785-b700f2634d83', '4ff1747c-c72c-4d1c-8a3f-97c180fa443e', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5281200 seconds', now() - interval '5281200 seconds', now() - interval '5281200 seconds'),
  ('35ee4de4-7fb9-469c-ac44-6a81568b0d66', '4ff1747c-c72c-4d1c-8a3f-97c180fa443e', '68415482-c9dc-449a-9a2a-60bf6e70e550', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5270400 seconds', now() - interval '5270400 seconds', now() - interval '5270400 seconds'),
  ('4f4a53fb-4a09-4263-9f18-19bef46e5495', '4ff1747c-c72c-4d1c-8a3f-97c180fa443e', '68415482-c9dc-449a-9a2a-60bf6e70e550', 'system', 'Devis n° 1 envoyé : 530 €', null, false, now() - interval '5191200 seconds', now() - interval '5191200 seconds', now() - interval '5191200 seconds'),
  ('12424f6a-c5d0-4f96-96e8-ea87ae6b7f38', '4ff1747c-c72c-4d1c-8a3f-97c180fa443e', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-11-15', null, false, now() - interval '4989600 seconds', now() - interval '4989600 seconds', now() - interval '4989600 seconds'),
  ('4f61b5bc-7b7d-4ee0-9f66-e9f1eee007de', '4ff1747c-c72c-4d1c-8a3f-97c180fa443e', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1299600 seconds', now() - interval '1299600 seconds', now() - interval '1299600 seconds'),
  ('aa856615-40c3-46a5-b163-6d30f18add9b', 'ab1524d5-0454-4dd1-9580-e440920bd2fb', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8046000 seconds', now() - interval '8046000 seconds', now() - interval '8046000 seconds'),
  ('792e29f6-aabc-49fe-aa3c-b3cb2d42f6d4', 'ab1524d5-0454-4dd1-9580-e440920bd2fb', '68415482-c9dc-449a-9a2a-60bf6e70e550', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8035200 seconds', now() - interval '8035200 seconds', now() - interval '8035200 seconds'),
  ('8af1df57-a56a-472b-9c0b-66927d3667b1', 'ab1524d5-0454-4dd1-9580-e440920bd2fb', '68415482-c9dc-449a-9a2a-60bf6e70e550', 'system', 'Devis n° 1 envoyé : 580 €', null, false, now() - interval '7956000 seconds', now() - interval '7956000 seconds', now() - interval '7956000 seconds'),
  ('994134f0-ebbb-434c-8b28-29c5862c5012', 'ab1524d5-0454-4dd1-9580-e440920bd2fb', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'system', 'Réservation confirmée pour le 2026-10-14', null, false, now() - interval '7754400 seconds', now() - interval '7754400 seconds', now() - interval '7754400 seconds'),
  ('407bd689-e0ee-4ec1-9aab-54b4f53a007f', 'ab1524d5-0454-4dd1-9580-e440920bd2fb', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4064400 seconds', now() - interval '4064400 seconds', now() - interval '4064400 seconds'),
  ('34aa028a-5ed3-4d9a-b028-453f333de3d8', '46ff0c72-0d43-4616-b4e4-17c73539da00', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10810800 seconds', now() - interval '10810800 seconds', now() - interval '10810800 seconds'),
  ('f7d3709b-47f0-4cb7-a826-64f656d4aeb5', '46ff0c72-0d43-4616-b4e4-17c73539da00', '68415482-c9dc-449a-9a2a-60bf6e70e550', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10800000 seconds', now() - interval '10800000 seconds', now() - interval '10800000 seconds'),
  ('1e604904-554a-4968-97f3-c9c99d6a0986', '46ff0c72-0d43-4616-b4e4-17c73539da00', '68415482-c9dc-449a-9a2a-60bf6e70e550', 'system', 'Devis n° 1 envoyé : 630 €', null, false, now() - interval '10720800 seconds', now() - interval '10720800 seconds', now() - interval '10720800 seconds'),
  ('29681ebd-32ae-4bcd-90f8-cee859458ca3', '46ff0c72-0d43-4616-b4e4-17c73539da00', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'system', 'Réservation confirmée pour le 2026-09-12', null, false, now() - interval '10519200 seconds', now() - interval '10519200 seconds', now() - interval '10519200 seconds'),
  ('87e8dff9-929a-4485-bad9-39b43bb5a2af', '46ff0c72-0d43-4616-b4e4-17c73539da00', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6829200 seconds', now() - interval '6829200 seconds', now() - interval '6829200 seconds'),
  ('265ac020-d9ba-4ec0-ab56-0ec58a8d7782', 'ed9b6063-917c-48e3-bd13-46fe1b5a2f3d', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5540400 seconds', now() - interval '5540400 seconds', now() - interval '5540400 seconds'),
  ('8ff0514b-ea54-4d0b-8854-49f66bef0b25', 'ed9b6063-917c-48e3-bd13-46fe1b5a2f3d', '46244707-af68-4dfb-a29f-c45a13288481', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5529600 seconds', now() - interval '5529600 seconds', now() - interval '5529600 seconds'),
  ('2851067a-d84a-42de-9056-2a3f28d96408', 'ed9b6063-917c-48e3-bd13-46fe1b5a2f3d', '46244707-af68-4dfb-a29f-c45a13288481', 'system', 'Devis n° 1 envoyé : 850 €', null, false, now() - interval '5450400 seconds', now() - interval '5450400 seconds', now() - interval '5450400 seconds'),
  ('f37d2305-ce29-4621-9191-523021d2ebcb', 'ed9b6063-917c-48e3-bd13-46fe1b5a2f3d', '523f9ced-4418-400d-9985-38b8eef15a33', 'system', 'Réservation confirmée pour le 2026-11-12', null, false, now() - interval '5248800 seconds', now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('a31b65ec-6cec-4dac-bf94-cef10600fcce', 'ed9b6063-917c-48e3-bd13-46fe1b5a2f3d', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1558800 seconds', now() - interval '1558800 seconds', now() - interval '1558800 seconds'),
  ('670db847-ada0-4b97-bc39-4b925830ca61', 'aeb79e99-e19c-4369-968c-44d4e2f6036f', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8305200 seconds', now() - interval '8305200 seconds', now() - interval '8305200 seconds'),
  ('33a0d726-772c-457a-8a6a-98cbe61b0844', 'aeb79e99-e19c-4369-968c-44d4e2f6036f', '46244707-af68-4dfb-a29f-c45a13288481', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8294400 seconds', now() - interval '8294400 seconds', now() - interval '8294400 seconds'),
  ('bd1959a1-0bcf-4f2d-b327-002c09265797', 'aeb79e99-e19c-4369-968c-44d4e2f6036f', '46244707-af68-4dfb-a29f-c45a13288481', 'system', 'Devis n° 1 envoyé : 650 €', null, false, now() - interval '8215200 seconds', now() - interval '8215200 seconds', now() - interval '8215200 seconds'),
  ('083b45a8-4ad7-4fc8-9b68-48dd035e8d8a', 'aeb79e99-e19c-4369-968c-44d4e2f6036f', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'system', 'Réservation confirmée pour le 2026-10-11', null, false, now() - interval '8013600 seconds', now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('8057382a-c11d-426a-89c2-1cef1c8067f8', 'aeb79e99-e19c-4369-968c-44d4e2f6036f', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4323600 seconds', now() - interval '4323600 seconds', now() - interval '4323600 seconds'),
  ('bd5f3cbb-f746-4bc7-a671-fc6662833d55', '7f9dc2c0-c716-48d4-8b6d-9fe531cdd842', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '11070000 seconds', now() - interval '11070000 seconds', now() - interval '11070000 seconds'),
  ('d9cabe90-13e9-499c-9f91-6cf50169a332', '7f9dc2c0-c716-48d4-8b6d-9fe531cdd842', '46244707-af68-4dfb-a29f-c45a13288481', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '11059200 seconds', now() - interval '11059200 seconds', now() - interval '11059200 seconds'),
  ('156a77a9-5111-4a51-97db-6724e85e561f', '7f9dc2c0-c716-48d4-8b6d-9fe531cdd842', '46244707-af68-4dfb-a29f-c45a13288481', 'system', 'Devis n° 1 envoyé : 700 €', null, false, now() - interval '10980000 seconds', now() - interval '10980000 seconds', now() - interval '10980000 seconds'),
  ('6d5ed996-ab69-410e-a878-6c3ba1eea0f4', '7f9dc2c0-c716-48d4-8b6d-9fe531cdd842', '5faffc6a-66aa-4c26-8070-45b743f90438', 'system', 'Réservation confirmée pour le 2026-09-09', null, false, now() - interval '10778400 seconds', now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('c258fe77-a29c-40fb-89ba-e34212c32b51', '7f9dc2c0-c716-48d4-8b6d-9fe531cdd842', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '7088400 seconds', now() - interval '7088400 seconds', now() - interval '7088400 seconds'),
  ('60bf5adc-4e5a-4930-8076-87a1d9b9e37e', '1a44b36b-1572-4dff-8929-0316132f6be5', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13230000 seconds', now() - interval '13230000 seconds', now() - interval '13230000 seconds'),
  ('61a2dd35-1994-4d75-ae94-4920eacb723b', '1a44b36b-1572-4dff-8929-0316132f6be5', '46244707-af68-4dfb-a29f-c45a13288481', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13219200 seconds', now() - interval '13219200 seconds', now() - interval '13219200 seconds'),
  ('24538452-7906-4692-9686-a7278df97940', '1a44b36b-1572-4dff-8929-0316132f6be5', '46244707-af68-4dfb-a29f-c45a13288481', 'system', 'Devis n° 1 envoyé : 750 €', null, false, now() - interval '13140000 seconds', now() - interval '13140000 seconds', now() - interval '13140000 seconds'),
  ('0db834c3-d41d-4baf-8211-06de7419ce7d', '1a44b36b-1572-4dff-8929-0316132f6be5', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'system', 'Réservation confirmée pour le 2026-08-15', null, false, now() - interval '12938400 seconds', now() - interval '12938400 seconds', now() - interval '12938400 seconds'),
  ('b0bb7f0f-32c5-40df-b47e-f03258ed7ea9', '1a44b36b-1572-4dff-8929-0316132f6be5', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9248400 seconds', now() - interval '9248400 seconds', now() - interval '9248400 seconds'),
  ('ba03a1ae-7d48-4f02-94ca-666be359580c', '9e39499a-22aa-4e22-b3ef-e55fd019c4c8', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5281200 seconds', now() - interval '5281200 seconds', now() - interval '5281200 seconds'),
  ('3d06d50d-7ce9-4749-9106-b5503e96b233', '9e39499a-22aa-4e22-b3ef-e55fd019c4c8', '3f6015cb-146b-4e97-a185-a2be31860605', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5270400 seconds', now() - interval '5270400 seconds', now() - interval '5270400 seconds'),
  ('5725b614-003d-41b4-8a68-ca11509b9656', '9e39499a-22aa-4e22-b3ef-e55fd019c4c8', '3f6015cb-146b-4e97-a185-a2be31860605', 'system', 'Devis n° 1 envoyé : 330 €', null, false, now() - interval '5191200 seconds', now() - interval '5191200 seconds', now() - interval '5191200 seconds'),
  ('c0dab433-d45f-4513-bd18-ed1632a23a2d', '9e39499a-22aa-4e22-b3ef-e55fd019c4c8', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-11-15', null, false, now() - interval '4989600 seconds', now() - interval '4989600 seconds', now() - interval '4989600 seconds'),
  ('d3505d02-fc97-4d06-a7df-cf5f2838b0b0', '9e39499a-22aa-4e22-b3ef-e55fd019c4c8', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1299600 seconds', now() - interval '1299600 seconds', now() - interval '1299600 seconds'),
  ('9c5a3d41-5277-468d-8a7c-2ed41a326b37', 'c51ab7a5-bf12-42ad-9d16-cb50c9134c8b', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8046000 seconds', now() - interval '8046000 seconds', now() - interval '8046000 seconds'),
  ('92aa62c8-7513-4428-bf5d-89e5e323ff2a', 'c51ab7a5-bf12-42ad-9d16-cb50c9134c8b', '3f6015cb-146b-4e97-a185-a2be31860605', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8035200 seconds', now() - interval '8035200 seconds', now() - interval '8035200 seconds'),
  ('4acd0067-67b9-4777-9133-f6ea90d51e01', 'c51ab7a5-bf12-42ad-9d16-cb50c9134c8b', '3f6015cb-146b-4e97-a185-a2be31860605', 'system', 'Devis n° 1 envoyé : 380 €', null, false, now() - interval '7956000 seconds', now() - interval '7956000 seconds', now() - interval '7956000 seconds'),
  ('3d7c70c6-7e9c-485a-8e16-e4635babd9e4', 'c51ab7a5-bf12-42ad-9d16-cb50c9134c8b', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-10-14', null, false, now() - interval '7754400 seconds', now() - interval '7754400 seconds', now() - interval '7754400 seconds'),
  ('c11f97b8-04a3-42e4-ab0b-1bed64567fda', 'c51ab7a5-bf12-42ad-9d16-cb50c9134c8b', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4064400 seconds', now() - interval '4064400 seconds', now() - interval '4064400 seconds'),
  ('7a986cf1-ce93-4739-a658-8cfcc90178a7', '2648230c-fe1b-4348-9678-e011ad415d8e', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10810800 seconds', now() - interval '10810800 seconds', now() - interval '10810800 seconds'),
  ('382c7ff2-f7e8-42f2-a8d4-01c700a6d260', '2648230c-fe1b-4348-9678-e011ad415d8e', '3f6015cb-146b-4e97-a185-a2be31860605', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10800000 seconds', now() - interval '10800000 seconds', now() - interval '10800000 seconds'),
  ('dec8d3e3-dae7-428f-b103-30fe10e2da1d', '2648230c-fe1b-4348-9678-e011ad415d8e', '3f6015cb-146b-4e97-a185-a2be31860605', 'system', 'Devis n° 1 envoyé : 180 €', null, false, now() - interval '10720800 seconds', now() - interval '10720800 seconds', now() - interval '10720800 seconds'),
  ('101d7b44-1a61-4598-8dcb-9f998f273bc6', '2648230c-fe1b-4348-9678-e011ad415d8e', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'system', 'Réservation confirmée pour le 2026-09-12', null, false, now() - interval '10519200 seconds', now() - interval '10519200 seconds', now() - interval '10519200 seconds'),
  ('1b2550fd-9aa7-4fbd-9895-05f84b02bee3', '2648230c-fe1b-4348-9678-e011ad415d8e', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6829200 seconds', now() - interval '6829200 seconds', now() - interval '6829200 seconds'),
  ('5442d91e-bcc2-4cf6-bf61-2b93fa5a993c', '599f8ce7-44ab-4eb3-808f-0632ff712b21', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5540400 seconds', now() - interval '5540400 seconds', now() - interval '5540400 seconds'),
  ('63ddfe7f-e0af-4a43-9e07-655a46f04b59', '599f8ce7-44ab-4eb3-808f-0632ff712b21', '8df955a6-2843-412e-9b19-4fbb3f8810c4', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5529600 seconds', now() - interval '5529600 seconds', now() - interval '5529600 seconds'),
  ('8afe6730-6a04-4ffc-9fbd-949577e98252', '599f8ce7-44ab-4eb3-808f-0632ff712b21', '8df955a6-2843-412e-9b19-4fbb3f8810c4', 'system', 'Devis n° 1 envoyé : 500 €', null, false, now() - interval '5450400 seconds', now() - interval '5450400 seconds', now() - interval '5450400 seconds'),
  ('323908c9-d3d6-47b1-aa7f-5144e6f732bf', '599f8ce7-44ab-4eb3-808f-0632ff712b21', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'system', 'Réservation confirmée pour le 2026-11-12', null, false, now() - interval '5248800 seconds', now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('f6a3f525-c8f0-4989-9eed-b91045855deb', '599f8ce7-44ab-4eb3-808f-0632ff712b21', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1558800 seconds', now() - interval '1558800 seconds', now() - interval '1558800 seconds'),
  ('57d1608c-4c44-43f4-984f-cdd1c19a19ee', '4c4efd46-6783-4ea6-a0da-7c6b8d5b6904', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8305200 seconds', now() - interval '8305200 seconds', now() - interval '8305200 seconds'),
  ('8b28ca67-7ecc-431f-8265-f3f2d130e801', '4c4efd46-6783-4ea6-a0da-7c6b8d5b6904', '8df955a6-2843-412e-9b19-4fbb3f8810c4', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8294400 seconds', now() - interval '8294400 seconds', now() - interval '8294400 seconds'),
  ('7dd83ac6-c94f-4142-a2b1-6a2b9c07a3e4', '4c4efd46-6783-4ea6-a0da-7c6b8d5b6904', '8df955a6-2843-412e-9b19-4fbb3f8810c4', 'system', 'Devis n° 1 envoyé : 550 €', null, false, now() - interval '8215200 seconds', now() - interval '8215200 seconds', now() - interval '8215200 seconds'),
  ('e040dc19-9e7e-48cd-9863-329474307d4f', '4c4efd46-6783-4ea6-a0da-7c6b8d5b6904', '523f9ced-4418-400d-9985-38b8eef15a33', 'system', 'Réservation confirmée pour le 2026-10-11', null, false, now() - interval '8013600 seconds', now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('b1270040-c11a-4668-8d44-8da5818e4722', '4c4efd46-6783-4ea6-a0da-7c6b8d5b6904', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4323600 seconds', now() - interval '4323600 seconds', now() - interval '4323600 seconds'),
  ('4bcdf0eb-2067-4753-8aff-f0d6fca947c5', 'ab2cc9c1-816c-49a1-aafe-09ccb066b857', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '11070000 seconds', now() - interval '11070000 seconds', now() - interval '11070000 seconds'),
  ('cfc2871a-489e-4f46-b5c6-d31facd6dba8', 'ab2cc9c1-816c-49a1-aafe-09ccb066b857', '8df955a6-2843-412e-9b19-4fbb3f8810c4', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '11059200 seconds', now() - interval '11059200 seconds', now() - interval '11059200 seconds'),
  ('7d629f0d-4cbe-4bc1-880f-f4487ef27c33', 'ab2cc9c1-816c-49a1-aafe-09ccb066b857', '8df955a6-2843-412e-9b19-4fbb3f8810c4', 'system', 'Devis n° 1 envoyé : 600 €', null, false, now() - interval '10980000 seconds', now() - interval '10980000 seconds', now() - interval '10980000 seconds'),
  ('97818014-578b-404c-8323-ff2990f76056', 'ab2cc9c1-816c-49a1-aafe-09ccb066b857', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'system', 'Réservation confirmée pour le 2026-09-09', null, false, now() - interval '10778400 seconds', now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('ab472636-165f-472e-8707-fe9b5f5bf314', 'ab2cc9c1-816c-49a1-aafe-09ccb066b857', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '7088400 seconds', now() - interval '7088400 seconds', now() - interval '7088400 seconds'),
  ('bd0adb97-6f8b-481b-9efc-3a22af4f63f1', 'a17cef48-2030-412c-a8e4-25fdaa9eee4a', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5194800 seconds', now() - interval '5194800 seconds', now() - interval '5194800 seconds'),
  ('817ab1fc-a2d9-4cd0-8c16-858120f9041e', 'a17cef48-2030-412c-a8e4-25fdaa9eee4a', '824ae2b5-099a-4361-a0a4-1358deb086bb', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5184000 seconds', now() - interval '5184000 seconds', now() - interval '5184000 seconds'),
  ('dc9e6255-681f-4495-9757-d20023a3d9db', 'a17cef48-2030-412c-a8e4-25fdaa9eee4a', '824ae2b5-099a-4361-a0a4-1358deb086bb', 'system', 'Devis n° 1 envoyé : 235 €', null, false, now() - interval '5104800 seconds', now() - interval '5104800 seconds', now() - interval '5104800 seconds'),
  ('66c2feca-43b8-4b0a-963c-5dcf6556e018', 'a17cef48-2030-412c-a8e4-25fdaa9eee4a', '5faffc6a-66aa-4c26-8070-45b743f90438', 'system', 'Réservation confirmée pour le 2026-11-16', null, false, now() - interval '4903200 seconds', now() - interval '4903200 seconds', now() - interval '4903200 seconds'),
  ('29ec6cdb-d458-42e7-af56-854688edaaf5', 'a17cef48-2030-412c-a8e4-25fdaa9eee4a', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1213200 seconds', now() - interval '1213200 seconds', now() - interval '1213200 seconds'),
  ('cb5a3130-b60b-423c-ada4-9855b8454c52', '1207a0d8-cda5-4918-b616-d88d0b96e09a', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '7959600 seconds', now() - interval '7959600 seconds', now() - interval '7959600 seconds'),
  ('7294d2c9-1fdd-49f1-b866-55042752fcbf', '1207a0d8-cda5-4918-b616-d88d0b96e09a', '824ae2b5-099a-4361-a0a4-1358deb086bb', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '7948800 seconds', now() - interval '7948800 seconds', now() - interval '7948800 seconds'),
  ('949ea31e-08c9-4f36-8d48-2f533ab6633c', '1207a0d8-cda5-4918-b616-d88d0b96e09a', '824ae2b5-099a-4361-a0a4-1358deb086bb', 'system', 'Devis n° 1 envoyé : 35 €', null, false, now() - interval '7869600 seconds', now() - interval '7869600 seconds', now() - interval '7869600 seconds'),
  ('a439c87f-2cb6-4c83-abee-691a874c1559', '1207a0d8-cda5-4918-b616-d88d0b96e09a', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'system', 'Réservation confirmée pour le 2026-10-15', null, false, now() - interval '7668000 seconds', now() - interval '7668000 seconds', now() - interval '7668000 seconds'),
  ('b6318c76-f776-4032-9106-5dab6a465954', '1207a0d8-cda5-4918-b616-d88d0b96e09a', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '3978000 seconds', now() - interval '3978000 seconds', now() - interval '3978000 seconds'),
  ('c7f541d7-da76-4fcf-b0ba-e772ba39ca31', '0d833391-4deb-433d-be9d-899c7041d967', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10724400 seconds', now() - interval '10724400 seconds', now() - interval '10724400 seconds'),
  ('8c65183c-0432-4024-86a4-c1512be36a5e', '0d833391-4deb-433d-be9d-899c7041d967', '824ae2b5-099a-4361-a0a4-1358deb086bb', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10713600 seconds', now() - interval '10713600 seconds', now() - interval '10713600 seconds'),
  ('e788c895-ce22-4479-8d42-ac902e8e401b', '0d833391-4deb-433d-be9d-899c7041d967', '824ae2b5-099a-4361-a0a4-1358deb086bb', 'system', 'Devis n° 1 envoyé : 85 €', null, false, now() - interval '10634400 seconds', now() - interval '10634400 seconds', now() - interval '10634400 seconds'),
  ('71ad650a-bc50-4a36-a41b-c69f70414658', '0d833391-4deb-433d-be9d-899c7041d967', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-09-13', null, false, now() - interval '10432800 seconds', now() - interval '10432800 seconds', now() - interval '10432800 seconds'),
  ('34d6d31b-e03e-4783-b954-e45693d81135', '0d833391-4deb-433d-be9d-899c7041d967', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6742800 seconds', now() - interval '6742800 seconds', now() - interval '6742800 seconds'),
  ('d6449770-19f0-42d8-bb99-8125c32fb292', '24e34312-7005-4076-9453-ef67a7e73320', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13489200 seconds', now() - interval '13489200 seconds', now() - interval '13489200 seconds'),
  ('7d7f3909-9a36-4cfd-86b8-2614323d62ff', '24e34312-7005-4076-9453-ef67a7e73320', '824ae2b5-099a-4361-a0a4-1358deb086bb', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13478400 seconds', now() - interval '13478400 seconds', now() - interval '13478400 seconds'),
  ('9f89095e-f73f-460a-8a52-dba345a0c97c', '24e34312-7005-4076-9453-ef67a7e73320', '824ae2b5-099a-4361-a0a4-1358deb086bb', 'system', 'Devis n° 1 envoyé : 135 €', null, false, now() - interval '13399200 seconds', now() - interval '13399200 seconds', now() - interval '13399200 seconds'),
  ('af242ebf-87df-4de7-8d6f-ee2a92367b99', '24e34312-7005-4076-9453-ef67a7e73320', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-08-12', null, false, now() - interval '13197600 seconds', now() - interval '13197600 seconds', now() - interval '13197600 seconds'),
  ('018e5b65-5206-43cd-aad0-4060506fc42b', '24e34312-7005-4076-9453-ef67a7e73320', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9507600 seconds', now() - interval '9507600 seconds', now() - interval '9507600 seconds'),
  ('62bbc6cc-74a1-4168-bcb2-7ee1cc84802e', '0e47f383-93f3-4dc3-bfde-4f1eb8233add', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5540400 seconds', now() - interval '5540400 seconds', now() - interval '5540400 seconds'),
  ('961330a7-d3ee-4253-85f6-da82dc1b4e41', '0e47f383-93f3-4dc3-bfde-4f1eb8233add', 'fdb12d58-5e50-41fc-a781-042db45eebda', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5529600 seconds', now() - interval '5529600 seconds', now() - interval '5529600 seconds'),
  ('88c2a106-fc26-4a46-a4b4-637ba6f20a24', '0e47f383-93f3-4dc3-bfde-4f1eb8233add', 'fdb12d58-5e50-41fc-a781-042db45eebda', 'system', 'Devis n° 1 envoyé : 1 550 €', null, false, now() - interval '5450400 seconds', now() - interval '5450400 seconds', now() - interval '5450400 seconds'),
  ('eb2b4259-7c77-4489-9417-5e647f1ae38f', '0e47f383-93f3-4dc3-bfde-4f1eb8233add', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'system', 'Réservation confirmée pour le 2026-11-12', null, false, now() - interval '5248800 seconds', now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('bc116680-ffcb-4ef4-9bcd-64358c78ad62', '0e47f383-93f3-4dc3-bfde-4f1eb8233add', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1558800 seconds', now() - interval '1558800 seconds', now() - interval '1558800 seconds'),
  ('56b8572b-3253-4e1f-a2ad-f3a60793ae05', 'a492f564-b7e7-4664-bcd4-423936679c86', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8305200 seconds', now() - interval '8305200 seconds', now() - interval '8305200 seconds'),
  ('daaced5a-7cd6-4c42-85fe-142fb7c141e8', 'a492f564-b7e7-4664-bcd4-423936679c86', 'fdb12d58-5e50-41fc-a781-042db45eebda', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8294400 seconds', now() - interval '8294400 seconds', now() - interval '8294400 seconds'),
  ('884d054d-601a-4ea5-8482-d69889dce273', 'a492f564-b7e7-4664-bcd4-423936679c86', 'fdb12d58-5e50-41fc-a781-042db45eebda', 'system', 'Devis n° 1 envoyé : 1 600 €', null, false, now() - interval '8215200 seconds', now() - interval '8215200 seconds', now() - interval '8215200 seconds'),
  ('a26be654-9ad5-46e0-bb42-f1399be1c696', 'a492f564-b7e7-4664-bcd4-423936679c86', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'system', 'Réservation confirmée pour le 2026-10-11', null, false, now() - interval '8013600 seconds', now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('e1069924-4cb2-402c-a61a-d84901a358a6', 'a492f564-b7e7-4664-bcd4-423936679c86', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4323600 seconds', now() - interval '4323600 seconds', now() - interval '4323600 seconds'),
  ('2b92f05d-adee-48a1-9f1f-dd689d7b98c3', 'ef1f4c9d-81d7-4ab9-8614-2798f2431fa3', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '11070000 seconds', now() - interval '11070000 seconds', now() - interval '11070000 seconds'),
  ('9897cf7e-56f1-47fa-aae0-5dc34091671c', 'ef1f4c9d-81d7-4ab9-8614-2798f2431fa3', 'fdb12d58-5e50-41fc-a781-042db45eebda', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '11059200 seconds', now() - interval '11059200 seconds', now() - interval '11059200 seconds'),
  ('00f9495f-8d65-4e17-9feb-734aa99d7ab9', 'ef1f4c9d-81d7-4ab9-8614-2798f2431fa3', 'fdb12d58-5e50-41fc-a781-042db45eebda', 'system', 'Devis n° 1 envoyé : 1 400 €', null, false, now() - interval '10980000 seconds', now() - interval '10980000 seconds', now() - interval '10980000 seconds'),
  ('4e7b4498-b97f-4140-8961-725d98f0943a', 'ef1f4c9d-81d7-4ab9-8614-2798f2431fa3', '523f9ced-4418-400d-9985-38b8eef15a33', 'system', 'Réservation confirmée pour le 2026-09-09', null, false, now() - interval '10778400 seconds', now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('49f6d751-7260-4705-a120-29acf13c2a07', 'ef1f4c9d-81d7-4ab9-8614-2798f2431fa3', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '7088400 seconds', now() - interval '7088400 seconds', now() - interval '7088400 seconds'),
  ('6156e6d2-b810-455e-b9b4-7d77cafcdbc0', '5c242bbe-ab2b-4672-a5ca-0bb3a19af9fc', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13230000 seconds', now() - interval '13230000 seconds', now() - interval '13230000 seconds'),
  ('4abb9743-ca19-4f8b-8a42-1f2eb11d30fd', '5c242bbe-ab2b-4672-a5ca-0bb3a19af9fc', 'fdb12d58-5e50-41fc-a781-042db45eebda', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13219200 seconds', now() - interval '13219200 seconds', now() - interval '13219200 seconds'),
  ('9dc2bd5c-f398-47d4-ad8d-f87116bd45fe', '5c242bbe-ab2b-4672-a5ca-0bb3a19af9fc', 'fdb12d58-5e50-41fc-a781-042db45eebda', 'system', 'Devis n° 1 envoyé : 1 450 €', null, false, now() - interval '13140000 seconds', now() - interval '13140000 seconds', now() - interval '13140000 seconds'),
  ('9ea63fb5-0e1e-4269-bf8a-7bb027ced4bb', '5c242bbe-ab2b-4672-a5ca-0bb3a19af9fc', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'system', 'Réservation confirmée pour le 2026-08-15', null, false, now() - interval '12938400 seconds', now() - interval '12938400 seconds', now() - interval '12938400 seconds'),
  ('ccf3b3cb-6816-4327-ad3f-283ea8f26da5', '5c242bbe-ab2b-4672-a5ca-0bb3a19af9fc', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9248400 seconds', now() - interval '9248400 seconds', now() - interval '9248400 seconds'),
  ('655468fa-d776-4b4a-a50f-f90765dcc688', 'c485a59f-8e2b-460f-99b6-627aee30ac19', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5281200 seconds', now() - interval '5281200 seconds', now() - interval '5281200 seconds'),
  ('c4ec4279-b39b-4a31-a294-843c78b9052f', 'c485a59f-8e2b-460f-99b6-627aee30ac19', 'e6b7346d-23d1-49a1-8f41-5a1884013253', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5270400 seconds', now() - interval '5270400 seconds', now() - interval '5270400 seconds'),
  ('635e22a0-49c9-427c-a747-132dc790da02', 'c485a59f-8e2b-460f-99b6-627aee30ac19', 'e6b7346d-23d1-49a1-8f41-5a1884013253', 'system', 'Devis n° 1 envoyé : 490 €', null, false, now() - interval '5191200 seconds', now() - interval '5191200 seconds', now() - interval '5191200 seconds'),
  ('a4111ac7-034a-485b-9a43-5c9a95342ce1', 'c485a59f-8e2b-460f-99b6-627aee30ac19', '5faffc6a-66aa-4c26-8070-45b743f90438', 'system', 'Réservation confirmée pour le 2026-11-15', null, false, now() - interval '4989600 seconds', now() - interval '4989600 seconds', now() - interval '4989600 seconds'),
  ('70a439a6-aa1d-476e-bb9d-22d3231e6ac4', 'c485a59f-8e2b-460f-99b6-627aee30ac19', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1299600 seconds', now() - interval '1299600 seconds', now() - interval '1299600 seconds'),
  ('30808585-fbdd-44d5-94d0-fd385ed64e4b', 'da5a7d50-0a15-4e10-9d5e-b5351f29e312', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8046000 seconds', now() - interval '8046000 seconds', now() - interval '8046000 seconds'),
  ('e01ec86c-3698-4d10-8a07-96d943045f4e', 'da5a7d50-0a15-4e10-9d5e-b5351f29e312', 'e6b7346d-23d1-49a1-8f41-5a1884013253', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8035200 seconds', now() - interval '8035200 seconds', now() - interval '8035200 seconds'),
  ('43880393-baad-450f-9dab-78c666c5698d', 'da5a7d50-0a15-4e10-9d5e-b5351f29e312', 'e6b7346d-23d1-49a1-8f41-5a1884013253', 'system', 'Devis n° 1 envoyé : 540 €', null, false, now() - interval '7956000 seconds', now() - interval '7956000 seconds', now() - interval '7956000 seconds'),
  ('dd3737e2-d7ad-4572-8491-514f32072390', 'da5a7d50-0a15-4e10-9d5e-b5351f29e312', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'system', 'Réservation confirmée pour le 2026-10-14', null, false, now() - interval '7754400 seconds', now() - interval '7754400 seconds', now() - interval '7754400 seconds'),
  ('752fe272-aa4b-473e-a4ad-b5a73daa34e0', 'da5a7d50-0a15-4e10-9d5e-b5351f29e312', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4064400 seconds', now() - interval '4064400 seconds', now() - interval '4064400 seconds'),
  ('1bcc3663-a4f8-446b-9038-155e4de63c9d', '15fa3669-cf5b-45d5-95a8-af648e37937f', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10810800 seconds', now() - interval '10810800 seconds', now() - interval '10810800 seconds'),
  ('fe22fa38-7b0c-4c20-8670-9ecda159e25a', '15fa3669-cf5b-45d5-95a8-af648e37937f', 'e6b7346d-23d1-49a1-8f41-5a1884013253', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10800000 seconds', now() - interval '10800000 seconds', now() - interval '10800000 seconds'),
  ('b79bcf71-4051-43e5-8ef7-4fdc0604db27', '15fa3669-cf5b-45d5-95a8-af648e37937f', 'e6b7346d-23d1-49a1-8f41-5a1884013253', 'system', 'Devis n° 1 envoyé : 590 €', null, false, now() - interval '10720800 seconds', now() - interval '10720800 seconds', now() - interval '10720800 seconds'),
  ('91463b9e-5e61-4ada-b623-d1f3375dfbbc', '15fa3669-cf5b-45d5-95a8-af648e37937f', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-09-12', null, false, now() - interval '10519200 seconds', now() - interval '10519200 seconds', now() - interval '10519200 seconds'),
  ('a0e160ff-477f-49f7-aa10-28ba83f3add9', '15fa3669-cf5b-45d5-95a8-af648e37937f', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6829200 seconds', now() - interval '6829200 seconds', now() - interval '6829200 seconds'),
  ('4d20ddc4-eb49-408c-8d2e-0879cc2a9e46', '8a71292f-87a3-4893-ba06-93d2002ddf69', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5540400 seconds', now() - interval '5540400 seconds', now() - interval '5540400 seconds'),
  ('5828b37d-e07c-4c01-966d-edd888062163', '8a71292f-87a3-4893-ba06-93d2002ddf69', 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5529600 seconds', now() - interval '5529600 seconds', now() - interval '5529600 seconds'),
  ('636a974a-dc5c-4f86-97e9-2b6f61fe7898', '8a71292f-87a3-4893-ba06-93d2002ddf69', 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', 'system', 'Devis n° 1 envoyé : 180 €', null, false, now() - interval '5450400 seconds', now() - interval '5450400 seconds', now() - interval '5450400 seconds'),
  ('2694055b-b425-4793-b499-0ae685954375', '8a71292f-87a3-4893-ba06-93d2002ddf69', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-11-12', null, false, now() - interval '5248800 seconds', now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('d95d9fc1-9458-4799-814e-0eac5735cdb7', '8a71292f-87a3-4893-ba06-93d2002ddf69', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1558800 seconds', now() - interval '1558800 seconds', now() - interval '1558800 seconds'),
  ('cfadc548-7811-4944-a98f-575d202761aa', '51aa5ace-afda-4086-8837-e10b8a99b8cc', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8305200 seconds', now() - interval '8305200 seconds', now() - interval '8305200 seconds'),
  ('fdde16b3-3f7c-45ef-aa70-042e6fa59cad', '51aa5ace-afda-4086-8837-e10b8a99b8cc', 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8294400 seconds', now() - interval '8294400 seconds', now() - interval '8294400 seconds'),
  ('1053bf82-e465-40d2-99e2-6277653c1330', '51aa5ace-afda-4086-8837-e10b8a99b8cc', 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', 'system', 'Devis n° 1 envoyé : 230 €', null, false, now() - interval '8215200 seconds', now() - interval '8215200 seconds', now() - interval '8215200 seconds'),
  ('7a0a378d-ca4b-4e1d-bf4d-c2687b9a14b3', '51aa5ace-afda-4086-8837-e10b8a99b8cc', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'system', 'Réservation confirmée pour le 2026-10-11', null, false, now() - interval '8013600 seconds', now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('94291894-da48-4078-8648-bd498d9ef8d6', '51aa5ace-afda-4086-8837-e10b8a99b8cc', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4323600 seconds', now() - interval '4323600 seconds', now() - interval '4323600 seconds'),
  ('edbee18f-4997-4fa3-8019-584a95f0e129', 'd30cd4ad-05bb-4a0d-8f5e-9a70e5d712f3', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '11070000 seconds', now() - interval '11070000 seconds', now() - interval '11070000 seconds'),
  ('f707042e-c55e-4cd6-8b0e-42c3205cba8c', 'd30cd4ad-05bb-4a0d-8f5e-9a70e5d712f3', 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '11059200 seconds', now() - interval '11059200 seconds', now() - interval '11059200 seconds'),
  ('dce87499-bc6f-4491-8900-483470d815cf', 'd30cd4ad-05bb-4a0d-8f5e-9a70e5d712f3', 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', 'system', 'Devis n° 1 envoyé : 280 €', null, false, now() - interval '10980000 seconds', now() - interval '10980000 seconds', now() - interval '10980000 seconds'),
  ('adce98c0-7f48-43dc-b97d-1d457e35dfa2', 'd30cd4ad-05bb-4a0d-8f5e-9a70e5d712f3', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'system', 'Réservation confirmée pour le 2026-09-09', null, false, now() - interval '10778400 seconds', now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('1be38180-b636-4a08-a792-0605ec4ac862', 'd30cd4ad-05bb-4a0d-8f5e-9a70e5d712f3', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '7088400 seconds', now() - interval '7088400 seconds', now() - interval '7088400 seconds'),
  ('4afd5d59-772d-496d-b715-30f4deecfe8f', 'c3469c34-2856-47a8-bd62-1731f7dbf716', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '13230000 seconds', now() - interval '13230000 seconds', now() - interval '13230000 seconds'),
  ('3a7f085a-1f9f-4566-8c92-217f17935ce8', 'c3469c34-2856-47a8-bd62-1731f7dbf716', 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '13219200 seconds', now() - interval '13219200 seconds', now() - interval '13219200 seconds'),
  ('b68a722b-fcc6-4573-8490-41366765c905', 'c3469c34-2856-47a8-bd62-1731f7dbf716', 'b6e20fb9-b336-4529-9244-d7c43c9c1e6f', 'system', 'Devis n° 1 envoyé : 330 €', null, false, now() - interval '13140000 seconds', now() - interval '13140000 seconds', now() - interval '13140000 seconds'),
  ('c28de1cc-7f32-4f94-bbd0-c6312c569b2e', 'c3469c34-2856-47a8-bd62-1731f7dbf716', '523f9ced-4418-400d-9985-38b8eef15a33', 'system', 'Réservation confirmée pour le 2026-08-15', null, false, now() - interval '12938400 seconds', now() - interval '12938400 seconds', now() - interval '12938400 seconds'),
  ('61607665-99b7-4a29-8dcd-4970b041df2b', 'c3469c34-2856-47a8-bd62-1731f7dbf716', '523f9ced-4418-400d-9985-38b8eef15a33', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '9248400 seconds', now() - interval '9248400 seconds', now() - interval '9248400 seconds'),
  ('e894bc06-dac6-44e2-86a6-900b06c42524', '07145fd3-e608-445f-8621-9236d9e29aed', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5281200 seconds', now() - interval '5281200 seconds', now() - interval '5281200 seconds'),
  ('f5e54ba7-cd8d-44bf-b875-42d23bed6941', '07145fd3-e608-445f-8621-9236d9e29aed', 'b37df0cc-6d50-4e90-aa12-8209ee43478e', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5270400 seconds', now() - interval '5270400 seconds', now() - interval '5270400 seconds'),
  ('3dc2ae08-4519-4900-97a4-401d8e3c4a6a', '07145fd3-e608-445f-8621-9236d9e29aed', 'b37df0cc-6d50-4e90-aa12-8209ee43478e', 'system', 'Devis n° 1 envoyé : 550 €', null, false, now() - interval '5191200 seconds', now() - interval '5191200 seconds', now() - interval '5191200 seconds'),
  ('47728881-fdf9-4ec5-af62-f76cc54ab677', '07145fd3-e608-445f-8621-9236d9e29aed', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'system', 'Réservation confirmée pour le 2026-11-15', null, false, now() - interval '4989600 seconds', now() - interval '4989600 seconds', now() - interval '4989600 seconds'),
  ('6d7149b7-4c0e-4483-9f5b-056abddb7691', '07145fd3-e608-445f-8621-9236d9e29aed', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1299600 seconds', now() - interval '1299600 seconds', now() - interval '1299600 seconds'),
  ('187724d6-2820-4736-9c3d-f2e34d06ec34', 'a0c39422-308b-4282-8e23-727fcf791170', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8046000 seconds', now() - interval '8046000 seconds', now() - interval '8046000 seconds'),
  ('0cbb2875-0606-49fd-884f-ff0895e3bd7b', 'a0c39422-308b-4282-8e23-727fcf791170', 'b37df0cc-6d50-4e90-aa12-8209ee43478e', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8035200 seconds', now() - interval '8035200 seconds', now() - interval '8035200 seconds'),
  ('0bd7a61c-85c0-4fd8-8364-09e984d22ebe', 'a0c39422-308b-4282-8e23-727fcf791170', 'b37df0cc-6d50-4e90-aa12-8209ee43478e', 'system', 'Devis n° 1 envoyé : 350 €', null, false, now() - interval '7956000 seconds', now() - interval '7956000 seconds', now() - interval '7956000 seconds'),
  ('687787fb-4646-4ccf-bda7-00ce0d9b8895', 'a0c39422-308b-4282-8e23-727fcf791170', '5faffc6a-66aa-4c26-8070-45b743f90438', 'system', 'Réservation confirmée pour le 2026-10-14', null, false, now() - interval '7754400 seconds', now() - interval '7754400 seconds', now() - interval '7754400 seconds'),
  ('2b6f836a-6346-4d32-beec-ed17c798b338', 'a0c39422-308b-4282-8e23-727fcf791170', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4064400 seconds', now() - interval '4064400 seconds', now() - interval '4064400 seconds'),
  ('c082c2e9-39f2-4179-ad15-024c9376a15f', 'bda91861-302c-4ac9-b8a6-81f4c172cbf7', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '10810800 seconds', now() - interval '10810800 seconds', now() - interval '10810800 seconds'),
  ('84e309d0-7002-4d24-aafb-1e7dac81ee72', 'bda91861-302c-4ac9-b8a6-81f4c172cbf7', 'b37df0cc-6d50-4e90-aa12-8209ee43478e', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '10800000 seconds', now() - interval '10800000 seconds', now() - interval '10800000 seconds'),
  ('6f0e321f-8ee3-401b-82a5-feb217b26379', 'bda91861-302c-4ac9-b8a6-81f4c172cbf7', 'b37df0cc-6d50-4e90-aa12-8209ee43478e', 'system', 'Devis n° 1 envoyé : 400 €', null, false, now() - interval '10720800 seconds', now() - interval '10720800 seconds', now() - interval '10720800 seconds'),
  ('06acb83e-35b6-4f2e-a2f1-74ebaea64fdc', 'bda91861-302c-4ac9-b8a6-81f4c172cbf7', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'system', 'Réservation confirmée pour le 2026-09-12', null, false, now() - interval '10519200 seconds', now() - interval '10519200 seconds', now() - interval '10519200 seconds'),
  ('edf0198e-0aea-45ba-9cf9-5a033fb21bec', 'bda91861-302c-4ac9-b8a6-81f4c172cbf7', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '6829200 seconds', now() - interval '6829200 seconds', now() - interval '6829200 seconds'),
  ('26b6e7ef-415e-4bd7-9204-6f8a09298b89', '08cb0468-b380-4534-a923-57058a645fea', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '5540400 seconds', now() - interval '5540400 seconds', now() - interval '5540400 seconds'),
  ('5f8c5af4-00ab-4dec-9833-d489bb7207b6', '08cb0468-b380-4534-a923-57058a645fea', 'c4c776a4-9bff-4134-ab55-389150e32bc6', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '5529600 seconds', now() - interval '5529600 seconds', now() - interval '5529600 seconds'),
  ('6f52936d-61e7-4661-9138-d9a8b5e31a93', '08cb0468-b380-4534-a923-57058a645fea', 'c4c776a4-9bff-4134-ab55-389150e32bc6', 'system', 'Devis n° 1 envoyé : 220 €', null, false, now() - interval '5450400 seconds', now() - interval '5450400 seconds', now() - interval '5450400 seconds'),
  ('3d0952e2-6c09-431e-abcd-79b791d93e90', '08cb0468-b380-4534-a923-57058a645fea', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-11-12', null, false, now() - interval '5248800 seconds', now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('a35a1e93-7e12-4d4b-bc5b-1b6ec697848d', '08cb0468-b380-4534-a923-57058a645fea', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '1558800 seconds', now() - interval '1558800 seconds', now() - interval '1558800 seconds'),
  ('a510c328-6d78-4f00-bb7a-6e9da0340b0a', '679d7707-7876-456b-afbf-920a38157ec1', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '8305200 seconds', now() - interval '8305200 seconds', now() - interval '8305200 seconds'),
  ('59eed721-2659-44c5-9339-25eca5fbd517', '679d7707-7876-456b-afbf-920a38157ec1', 'c4c776a4-9bff-4134-ab55-389150e32bc6', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '8294400 seconds', now() - interval '8294400 seconds', now() - interval '8294400 seconds'),
  ('d07654a6-0326-4ae2-aa7c-be8b82f085c4', '679d7707-7876-456b-afbf-920a38157ec1', 'c4c776a4-9bff-4134-ab55-389150e32bc6', 'system', 'Devis n° 1 envoyé : 270 €', null, false, now() - interval '8215200 seconds', now() - interval '8215200 seconds', now() - interval '8215200 seconds'),
  ('03e335c7-f5ed-4abf-9c4b-7152f50647e1', '679d7707-7876-456b-afbf-920a38157ec1', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2026-10-11', null, false, now() - interval '8013600 seconds', now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('c63d9c3d-afd6-4295-86e9-f978f61b0a23', '679d7707-7876-456b-afbf-920a38157ec1', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '4323600 seconds', now() - interval '4323600 seconds', now() - interval '4323600 seconds'),
  ('bb35c684-ea91-4ad0-bc20-93193a3f8706', '343095e6-7dc9-483e-bab4-7c8302ec3aa4', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'text', 'Bonjour, nous nous marions et cherchons un traiteur sénégalais pour 150 personnes : thiéboudienne et yassa, avec un buffet de desserts.', null, false, now() - interval '97200 seconds', now() - interval '97200 seconds', now() - interval '97200 seconds'),
  ('0ef649bf-b743-461b-8c5c-58daf2089699', '5ac1456e-c4bb-4582-bd2e-73d3dc08166c', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'text', 'Bonjour ! Nous aimerions un show de coupé-décalé pour l’entrée des mariés, puis 30 minutes pour faire danser les invités.', null, false, now() - interval '532800 seconds', now() - interval '532800 seconds', now() - interval '532800 seconds'),
  ('ff5b245e-5e16-452e-adb6-1f13a572e47c', '5ac1456e-c4bb-4582-bd2e-73d3dc08166c', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'system', 'Devis n° 1 envoyé : 650 €', null, false, now() - interval '421200 seconds', now() - interval '421200 seconds', now() - interval '421200 seconds'),
  ('25b0b831-6794-47f1-94ad-807c7419c3e7', '5ac1456e-c4bb-4582-bd2e-73d3dc08166c', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'text', 'Merci ! C’est un peu au-dessus de notre budget. Vous pouvez m’appeler au [coordonnées masquées] pour en parler ?', null, true, now() - interval '320400 seconds', now() - interval '320400 seconds', now() - interval '320400 seconds'),
  ('6c37e2f8-fdc2-403c-9960-0f6d0f6ecb1a', '5ac1456e-c4bb-4582-bd2e-73d3dc08166c', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'text', 'Je vous propose une version un peu plus courte, avec seulement 4 danseurs.', null, false, now() - interval '266400 seconds', now() - interval '266400 seconds', now() - interval '266400 seconds'),
  ('89e11f23-1c0f-40e7-9f58-247ebbfb255d', '5ac1456e-c4bb-4582-bd2e-73d3dc08166c', '87bb0f7d-52ad-454d-b678-cc488f9a3cc3', 'system', 'Devis n° 2 envoyé : 550 €', null, false, now() - interval '266400 seconds', now() - interval '266400 seconds', now() - interval '266400 seconds'),
  ('e344cb32-8b6f-490a-9728-f547abbf1da0', '517922cf-7a38-475f-9bd4-ad9aa57f8609', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'text', 'Bonjour, je cherche un DJ pour le baptême de mon neveu, de 15 h à 21 h. Plutôt makossa et afrobeats.', null, false, now() - interval '1267200 seconds', now() - interval '1267200 seconds', now() - interval '1267200 seconds'),
  ('475ae395-2e66-4ffd-b7c5-c1c08e605b1b', '517922cf-7a38-475f-9bd4-ad9aa57f8609', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'text', 'Avec plaisir ! Je vous envoie un devis.', null, false, now() - interval '1220400 seconds', now() - interval '1220400 seconds', now() - interval '1220400 seconds'),
  ('ec37333c-ae20-45d8-ac84-75418bb5855e', '517922cf-7a38-475f-9bd4-ad9aa57f8609', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'system', 'Devis n° 1 envoyé : 470 €', null, false, now() - interval '1220400 seconds', now() - interval '1220400 seconds', now() - interval '1220400 seconds'),
  ('a403c82f-82c4-44b7-95dd-92fa86766bc9', '517922cf-7a38-475f-9bd4-ad9aa57f8609', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'system', 'Réservation confirmée pour le 2026-12-21', null, false, now() - interval '1015200 seconds', now() - interval '1015200 seconds', now() - interval '1015200 seconds'),
  ('6b3cf9ce-99a7-459a-a1f1-3c33bcfefc2c', '517922cf-7a38-475f-9bd4-ad9aa57f8609', '87a755ec-a606-48ec-a6fe-fb21928fa1ae', 'text', 'Merci ! Mon numéro pour le jour J : 07 98 76 54 32.', null, false, null, now() - interval '1011600 seconds', now() - interval '1011600 seconds'),
  ('ec9f73ad-1bc2-46c1-823b-5818332ffad3', 'f7e359d4-47b0-4834-8b98-e7d957c80236', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'text', 'Bonjour, êtes-vous disponible à cette date ? Merci de me faire une proposition.', null, false, now() - interval '4762800 seconds', now() - interval '4762800 seconds', now() - interval '4762800 seconds'),
  ('dcd93b34-268f-4b4c-b8fb-72b938bee7f6', 'f7e359d4-47b0-4834-8b98-e7d957c80236', 'a04f5938-729a-4818-bb94-3f4d9952b17a', 'text', 'Bonjour, oui je suis disponible. Je vous prépare un devis.', null, false, now() - interval '4752000 seconds', now() - interval '4752000 seconds', now() - interval '4752000 seconds'),
  ('20a6fed3-e03d-4f2b-bc05-7f9e43e464cd', 'f7e359d4-47b0-4834-8b98-e7d957c80236', 'a04f5938-729a-4818-bb94-3f4d9952b17a', 'system', 'Devis n° 1 envoyé : 150 €', null, false, now() - interval '4672800 seconds', now() - interval '4672800 seconds', now() - interval '4672800 seconds'),
  ('ba563322-e590-41fe-907b-1fe70f261ed0', 'f7e359d4-47b0-4834-8b98-e7d957c80236', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'system', 'Réservation confirmée pour le 2026-11-21', null, false, now() - interval '4471200 seconds', now() - interval '4471200 seconds', now() - interval '4471200 seconds'),
  ('d73bb761-7b97-4ea5-bac4-ba1c2348b557', 'f7e359d4-47b0-4834-8b98-e7d957c80236', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'text', 'Merci encore, c’était parfait !', null, false, now() - interval '781200 seconds', now() - interval '781200 seconds', now() - interval '781200 seconds'),
  ('225da368-b651-46e0-b23e-090d1d80eb4a', 'ddc478cd-c45c-4dc9-9662-4e3852391513', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'text', 'Bonjour, seriez-vous disponibles pour animer notre soirée de mariage avec de la rumba ?', null, false, now() - interval '694800 seconds', now() - interval '694800 seconds', now() - interval '694800 seconds'),
  ('81301607-4dcf-4e1f-83af-5c0272532821', 'ddc478cd-c45c-4dc9-9662-4e3852391513', 'ad20a1bb-a808-406f-8c32-a6364e85ba15', 'text', 'Nous jouons déjà à un autre mariage ce jour-là, désolés !', null, false, null, now() - interval '615600 seconds', now() - interval '615600 seconds'),
  ('4dc334e6-9853-4c42-a26c-e4fb003d6604', '740e00c2-440a-4386-a6a1-4a072e2f3910', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'text', 'Bonjour, quel serait le prix d’un wedding cake pour 150 personnes, parfum bissap ?', null, false, now() - interval '1735200 seconds', now() - interval '1735200 seconds', now() - interval '1735200 seconds'),
  ('2b9a3fd8-850f-4d3c-9609-c3d5760f8f7a', '619857f3-1bd3-4b93-aed0-793e62ed7f0d', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'text', 'Bonjour, je cherche une maquilleuse pour mon mariage, avec un essai avant.', null, false, now() - interval '784800 seconds', now() - interval '784800 seconds', now() - interval '784800 seconds'),
  ('2715d291-eee1-44f1-a0cb-8084ce5b2547', '33680688-bc86-4aa8-a8d8-642d3c8a058a', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'text', 'Bonjour, nous organisons un séminaire et voudrions un cocktail sénégalais pour 60 personnes.', null, false, now() - interval '356400 seconds', now() - interval '356400 seconds', now() - interval '356400 seconds'),
  ('3e75e212-12bc-460a-bea1-894fa81bd700', '33680688-bc86-4aa8-a8d8-642d3c8a058a', '4c57866f-9825-4603-b41e-a352c0a571e9', 'system', 'Devis n° 1 envoyé : 1 140 €', null, false, now() - interval '244800 seconds', now() - interval '244800 seconds', now() - interval '244800 seconds'),
  ('27da9283-a35c-4de7-97bb-b0c68e3c2c3d', '3d17e101-99ea-4d0d-a425-d53c4251cf97', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, pour le baptême de ma fille nous serons 80. Pouvez-vous faire du thiakry en dessert ?', null, false, now() - interval '2602800 seconds', now() - interval '2602800 seconds', now() - interval '2602800 seconds'),
  ('be259464-71dd-47d0-b47b-b101dec253e6', '3d17e101-99ea-4d0d-a425-d53c4251cf97', '4c57866f-9825-4603-b41e-a352c0a571e9', 'text', 'Bien sûr, le thiakry est notre spécialité !', null, false, now() - interval '2512800 seconds', now() - interval '2512800 seconds', now() - interval '2512800 seconds'),
  ('08b1eb9d-3722-4f95-bfbc-fd807a9a9403', '3d17e101-99ea-4d0d-a425-d53c4251cf97', '4c57866f-9825-4603-b41e-a352c0a571e9', 'system', 'Devis n° 1 envoyé : 1 360 €', null, false, now() - interval '2512800 seconds', now() - interval '2512800 seconds', now() - interval '2512800 seconds'),
  ('75b6cabe-e563-422e-af6d-2a1b1db0625c', '3d17e101-99ea-4d0d-a425-d53c4251cf97', 'f65b126c-45fb-4c84-91de-17319b415bee', 'system', 'Réservation confirmée pour le 2026-12-11', null, false, now() - interval '2300400 seconds', now() - interval '2300400 seconds', now() - interval '2300400 seconds'),
  ('de18449f-3e8f-431b-8761-65a286bc75f9', '3d17e101-99ea-4d0d-a425-d53c4251cf97', 'f65b126c-45fb-4c84-91de-17319b415bee', 'text', 'Bonjour, pouvez-vous arriver à 11 h ? Mon numéro : 06 55 44 33 22.', null, false, null, now() - interval '64800 seconds', now() - interval '64800 seconds'),
  ('f3ed1c50-1fae-4024-a157-4b2d1b8c00f2', 'de3a1486-c60f-4eda-b6ee-431b1f468044', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'text', 'Bonjour, je voudrais un buffet pour les 40 ans de mon mari, environ 40 personnes.', null, false, now() - interval '2170800 seconds', now() - interval '2170800 seconds', now() - interval '2170800 seconds'),
  ('2f8cd569-e99e-4479-9ca4-bc3c0280b3df', 'de3a1486-c60f-4eda-b6ee-431b1f468044', '4c57866f-9825-4603-b41e-a352c0a571e9', 'system', 'Devis n° 1 envoyé : 1 000 €', null, false, now() - interval '2077200 seconds', now() - interval '2077200 seconds', now() - interval '2077200 seconds'),
  ('c84a3d99-255a-439d-ae8f-d37c5c39decf', 'de3a1486-c60f-4eda-b6ee-431b1f468044', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'system', 'Réservation confirmée pour le 2027-01-10', null, false, now() - interval '1872000 seconds', now() - interval '1872000 seconds', now() - interval '1872000 seconds'),
  ('993061c0-3556-45f8-b342-626d6997a8a2', 'eb8aa427-af2c-4df7-8ee2-7ea2915c4261', '5faffc6a-66aa-4c26-8070-45b743f90438', 'text', 'Bonjour, je fête les 10 ans de mon entreprise et cherche un maître de cérémonie drôle et chaleureux.', null, false, now() - interval '165600 seconds', now() - interval '165600 seconds', now() - interval '165600 seconds'),
  ('33d7526b-a4a6-4523-b93a-777ee4b2a945', '8f4d319d-31f9-421d-b7f6-38c8927104a3', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'text', 'Salut ! Je cherche un plateau cocktail pour une trentaine de personnes, pastels et accras.', null, false, now() - interval '140400 seconds', now() - interval '140400 seconds', now() - interval '140400 seconds');

-- ------------------------------------------------------------ Devis et réservations (S6)

insert into public.quotes (id, quote_request_id, version, total_amount, deposit_rate, valid_until, conditions, status, created_at, updated_at) values
  ('5d7d0862-fc53-469e-af25-42071040be10', '8b409e39-bc40-4cad-b86f-087c15736caf', 1, 50000, 30, current_date - 46, null, 'accepted', now() - interval '5191200 seconds', now() - interval '5191200 seconds'),
  ('7a628ca1-b6a3-4845-aca9-cd3c24635497', '2ba8c4ba-64b1-48a6-baea-7d4702972e08', 1, 55000, 30, current_date - 78, null, 'accepted', now() - interval '7956000 seconds', now() - interval '7956000 seconds'),
  ('c58478a8-fdc3-4280-b15c-5c2d1e9b8a8a', '93480f8b-41d9-48b3-8319-ac7e45acd525', 1, 60000, 30, current_date - 110, null, 'accepted', now() - interval '10720800 seconds', now() - interval '10720800 seconds'),
  ('472a9d6f-d1a9-4f57-a458-a59a87910b09', 'a673242c-c444-42d4-9fe2-1b19dfbec6ce', 1, 65000, 30, current_date - 142, null, 'accepted', now() - interval '13485600 seconds', now() - interval '13485600 seconds'),
  ('0e63cf0e-9b35-493a-85b2-6bd3be199b6c', 'f6d4e145-deca-4d69-aaab-8178fb90b5cb', 1, 45000, 30, current_date - 174, null, 'accepted', now() - interval '16250400 seconds', now() - interval '16250400 seconds'),
  ('8fc648ed-f232-49e1-9ee6-4638344a9a13', '36f89566-1fd9-4822-9177-a713bfd8d244', 1, 50000, 30, current_date - 206, null, 'accepted', now() - interval '19015200 seconds', now() - interval '19015200 seconds'),
  ('80001074-90f5-416c-941c-dfd939d98736', '6a657687-12a0-47ff-b01d-e0da31ee9461', 1, 55000, 30, current_date - 231, null, 'accepted', now() - interval '21175200 seconds', now() - interval '21175200 seconds'),
  ('4d39844b-b570-4ef3-a7c0-c1c6872c0825', '0b9303e8-8a2b-4c40-b1d4-1015dd1c578a', 1, 60000, 30, current_date - 263, null, 'accepted', now() - interval '23940000 seconds', now() - interval '23940000 seconds'),
  ('e59a397a-d849-4ee6-8ea6-9a4f44166108', 'c07117e1-430c-4205-bc95-ccc4e2e42197', 1, 60000, 30, current_date - 47, null, 'accepted', now() - interval '5277600 seconds', now() - interval '5277600 seconds'),
  ('e18222c8-8dad-4710-90ab-963506e9066a', '16c966d1-399d-49f9-8b51-c79ceed98207', 1, 40000, 30, current_date - 79, null, 'accepted', now() - interval '8042400 seconds', now() - interval '8042400 seconds'),
  ('eb31fd41-52f2-4ed5-88f5-90643df77277', '1b4dd418-6fad-45a4-82cb-168d968dec3a', 1, 45000, 30, current_date - 111, null, 'accepted', now() - interval '10807200 seconds', now() - interval '10807200 seconds'),
  ('22281d02-0133-416e-badc-462f4bfdb7f0', '178e26c3-45f1-454f-8c92-8d1eaeba88fd', 1, 50000, 30, current_date - 143, null, 'accepted', now() - interval '13572000 seconds', now() - interval '13572000 seconds'),
  ('0fb27433-5a5f-425b-978c-25a65667416d', '2e297652-62f1-45b2-a108-2d67c89a33c0', 1, 55000, 30, current_date - 175, null, 'accepted', now() - interval '16336800 seconds', now() - interval '16336800 seconds'),
  ('a5fd7614-a0df-4c7c-b190-b0e174609d96', 'f8657fdd-05b1-427d-92c8-65989b18f0c3', 1, 55000, 30, current_date - 45, null, 'accepted', now() - interval '5104800 seconds', now() - interval '5104800 seconds'),
  ('8bde950d-0ab1-4431-9fae-7260625bb973', 'add928a4-856b-4858-8988-8039ff40b0a6', 1, 35000, 30, current_date - 77, null, 'accepted', now() - interval '7869600 seconds', now() - interval '7869600 seconds'),
  ('08db61ae-2e8c-454a-9992-957b071e5f4c', 'cdcbd8df-4bb9-4d03-a66a-a07aa73ad2b9', 1, 40000, 30, current_date - 109, null, 'accepted', now() - interval '10634400 seconds', now() - interval '10634400 seconds'),
  ('ff933f0f-bf2c-4d27-bad5-0c827cb285e9', '656a5efe-27cb-4fb6-b27e-49b33e2ebf1c', 1, 45000, 30, current_date - 141, null, 'accepted', now() - interval '13399200 seconds', now() - interval '13399200 seconds'),
  ('bfa2f640-513c-4218-a963-b98d64f78462', '1f4069a9-3edf-4a71-a25c-ed6422ff109f', 1, 50000, 30, current_date - 173, null, 'accepted', now() - interval '16164000 seconds', now() - interval '16164000 seconds'),
  ('eebcd219-d182-4c3d-b1ea-6a9c5799ba8f', 'e3a0b090-d50d-42bc-aa12-f3353c0a5db2', 1, 55000, 30, current_date - 205, null, 'accepted', now() - interval '18928800 seconds', now() - interval '18928800 seconds'),
  ('8f539689-0504-42a1-83d5-81dc18ff07bf', '51b59950-e01c-46e8-9827-dbf5aa1f4672', 1, 15000, 30, current_date - 51, null, 'accepted', now() - interval '5623200 seconds', now() - interval '5623200 seconds'),
  ('e818f4f0-a3c7-4a2c-bb4e-d0cda9f15752', '8d555269-bd81-494d-9071-d6249113f95f', 1, 20000, 30, current_date - 76, null, 'accepted', now() - interval '7783200 seconds', now() - interval '7783200 seconds'),
  ('46ab309b-e47b-4817-8516-475e7a99b5f5', 'f84212ea-67a0-4fc6-8258-8befc5360b38', 1, 25000, 30, current_date - 108, null, 'accepted', now() - interval '10548000 seconds', now() - interval '10548000 seconds'),
  ('8381c28a-ae07-41fa-998b-e7a75702eb18', '354a177b-3f69-47d3-9f08-6b660b38e095', 1, 95000, 30, current_date - 47, null, 'accepted', now() - interval '5277600 seconds', now() - interval '5277600 seconds'),
  ('f95d2615-c975-4105-8b4c-1fd8154fe4db', 'd8aa359c-6b46-4474-b90c-f6a1826f86be', 1, 100000, 30, current_date - 79, null, 'accepted', now() - interval '8042400 seconds', now() - interval '8042400 seconds'),
  ('9e3975bc-1095-4b40-820c-3a7912a50f1e', 'd98db7f5-e7f2-4a09-a72a-b8209381157b', 1, 80000, 30, current_date - 111, null, 'accepted', now() - interval '10807200 seconds', now() - interval '10807200 seconds'),
  ('d9c99f57-212f-498b-9eee-5abaa0fb6ef1', 'e549b456-e851-41c2-a10e-db3b4aa44434', 1, 85000, 30, current_date - 143, null, 'accepted', now() - interval '13572000 seconds', now() - interval '13572000 seconds'),
  ('c805e9f6-0f25-4f5e-ab02-03f35107fe14', '3a43d937-9dce-439f-8251-5242bb78ce91', 1, 130000, 30, current_date - 51, null, 'accepted', now() - interval '5623200 seconds', now() - interval '5623200 seconds'),
  ('d7b2fab1-6533-4c69-9ae0-a7a4fb094da7', '8962bcd8-0650-4c60-b0df-ff4d04a2d4fa', 1, 135000, 30, current_date - 76, null, 'accepted', now() - interval '7783200 seconds', now() - interval '7783200 seconds'),
  ('1e3a2578-4aae-41d4-a296-ad75965e54da', '84de4f91-cb95-4425-b966-b05c5cee6ac7', 1, 140000, 30, current_date - 108, null, 'accepted', now() - interval '10548000 seconds', now() - interval '10548000 seconds'),
  ('7728c67a-533b-4446-b3cb-1f174c9e6b48', 'def89307-d4db-4fe3-a888-eb9a00e66da1', 1, 120000, 30, current_date - 140, null, 'accepted', now() - interval '13312800 seconds', now() - interval '13312800 seconds'),
  ('dec8114b-2b03-4c53-b285-32ce8fb41265', 'ab8bb1e6-50a2-4d16-89e2-b1d38ed0ab84', 1, 50000, 30, current_date - 48, null, 'accepted', now() - interval '5364000 seconds', now() - interval '5364000 seconds'),
  ('75328020-cbb7-4b68-9fd9-507dae527ec2', '6b67fdc5-558f-4e5d-a316-8c38ca888f0b', 1, 55000, 30, current_date - 80, null, 'accepted', now() - interval '8128800 seconds', now() - interval '8128800 seconds'),
  ('d6c09ff9-a91b-4dcd-a1f3-344c5f7aa9ef', '1b0640ac-658c-40b8-984d-25d9aeb6a00e', 1, 60000, 30, current_date - 112, null, 'accepted', now() - interval '10893600 seconds', now() - interval '10893600 seconds'),
  ('82789726-d3ec-4642-911c-24e309e00f84', '07db2c0b-cac0-462f-bb84-b73e14a4ae65', 1, 65000, 30, current_date - 144, null, 'accepted', now() - interval '13658400 seconds', now() - interval '13658400 seconds'),
  ('b5e57847-8968-481f-9439-376a7bf5d1a1', 'a03be13a-6fa9-4112-b355-8807d18f0748', 1, 45000, 30, current_date - 169, null, 'accepted', now() - interval '15818400 seconds', now() - interval '15818400 seconds'),
  ('f1f325ec-56e1-48f4-b842-3be929c6040e', 'ffd3bab9-1f9c-47d9-b0da-133ce46b45ef', 1, 50000, 30, current_date - 201, null, 'accepted', now() - interval '18583200 seconds', now() - interval '18583200 seconds'),
  ('4254e305-d38d-4e89-bd2e-31084597f30b', '9e459ae0-0355-4984-b58c-a22d33431ac2', 1, 120000, 30, current_date - 47, null, 'accepted', now() - interval '5277600 seconds', now() - interval '5277600 seconds'),
  ('ef0b9562-2129-4bfe-aae5-0fdf18c8c850', '01cc452f-993e-4b7b-9b96-bca21509b149', 1, 125000, 30, current_date - 79, null, 'accepted', now() - interval '8042400 seconds', now() - interval '8042400 seconds'),
  ('555c6113-1bd6-492b-801e-2d964d870e4d', 'c90576ce-a20c-4b8e-83a2-811b4b9241ac', 1, 130000, 30, current_date - 111, null, 'accepted', now() - interval '10807200 seconds', now() - interval '10807200 seconds'),
  ('e7477853-318b-49cf-bf20-512edf72258d', '55953086-03d9-4412-b1b7-69dba48f6224', 1, 110000, 30, current_date - 143, null, 'accepted', now() - interval '13572000 seconds', now() - interval '13572000 seconds'),
  ('80f6aca2-4e8c-4a32-ae92-af77aab3df90', '62e5c027-5ef0-492f-89ab-a562d9b8a641', 1, 41000, 30, current_date - 51, null, 'accepted', now() - interval '5623200 seconds', now() - interval '5623200 seconds'),
  ('9ddc30e1-2537-4e79-95fe-5bacbed67617', '2f8e564c-9785-4c84-b6c5-f0c1ca21d82e', 1, 46000, 30, current_date - 76, null, 'accepted', now() - interval '7783200 seconds', now() - interval '7783200 seconds'),
  ('e8fe1ce8-5b47-4a24-be3f-a45db90eac0a', 'ce60eae5-b3cc-4ad9-8207-3d404e0d1c2b', 1, 51000, 30, current_date - 108, null, 'accepted', now() - interval '10548000 seconds', now() - interval '10548000 seconds'),
  ('6aa441af-3753-4183-94c9-a54a22042c89', 'a77f7cda-e4d2-4016-80eb-c90fb55e99e8', 1, 56000, 30, current_date - 140, null, 'accepted', now() - interval '13312800 seconds', now() - interval '13312800 seconds'),
  ('31dd734e-1365-4436-9fbe-8fc3588cbcec', '238ae6ab-690b-42e3-9a05-f08605310605', 1, 36000, 30, current_date - 172, null, 'accepted', now() - interval '16077600 seconds', now() - interval '16077600 seconds'),
  ('b33fed2d-f14b-46fd-93fe-0f68cebdbb93', '88e3f600-f9bc-43b8-9854-03958a160562', 1, 13000, 30, current_date - 49, null, 'accepted', now() - interval '5450400 seconds', now() - interval '5450400 seconds'),
  ('a379b4b4-7105-4cd8-9af9-0a49d44ca8b6', 'b7fdd1d9-e9bf-415d-a315-c0447cb83b8f', 1, 18000, 30, current_date - 81, null, 'accepted', now() - interval '8215200 seconds', now() - interval '8215200 seconds'),
  ('70b3288b-def5-47e7-ab2b-a576219f29a5', 'd21c616e-4bef-4fea-b7f7-9a932c3ce04c', 1, 23000, 30, current_date - 113, null, 'accepted', now() - interval '10980000 seconds', now() - interval '10980000 seconds'),
  ('0913ddba-4e55-400a-b32d-85bfde898288', 'c8d43ecf-8218-4947-969d-d45aa1d106e9', 1, 50000, 30, current_date - 45, null, 'accepted', now() - interval '5104800 seconds', now() - interval '5104800 seconds'),
  ('7490244c-6a77-4c94-a1de-5579b34624ee', '79bb9cf5-96a1-4cad-899d-245033aefa7b', 1, 30000, 30, current_date - 77, null, 'accepted', now() - interval '7869600 seconds', now() - interval '7869600 seconds'),
  ('1362b8e5-84fc-4729-ab1e-3ad8373168eb', '78d81a9c-d5aa-4d48-82ff-3911229d6bbe', 1, 35000, 30, current_date - 109, null, 'accepted', now() - interval '10634400 seconds', now() - interval '10634400 seconds'),
  ('9a96fe86-c60b-41e2-8ad4-1ef38db3aee4', 'da71be37-1c3a-48b3-ad15-5f325ba6b391', 1, 40000, 30, current_date - 141, null, 'accepted', now() - interval '13399200 seconds', now() - interval '13399200 seconds'),
  ('a7e78e27-b8d2-41bf-bec0-75bac2dcf301', '85779956-3f12-48a6-8d60-d56bead22934', 1, 45000, 30, current_date - 173, null, 'accepted', now() - interval '16164000 seconds', now() - interval '16164000 seconds'),
  ('cde5c400-a17b-4708-9b20-ebcd733a5222', '2d833769-b92b-4d69-8312-9dd43141de5f', 1, 50000, 30, current_date - 205, null, 'accepted', now() - interval '18928800 seconds', now() - interval '18928800 seconds'),
  ('fcff9fd9-6272-466d-a3a7-9cdc65dc884f', 'f1e37e50-9ea5-42d4-b7f3-f8e54a4d2b72', 1, 30000, 30, current_date - 237, null, 'accepted', now() - interval '21693600 seconds', now() - interval '21693600 seconds'),
  ('ec814ada-0ae4-4266-b95e-02a79e82e6a8', 'd577fc7b-ed01-47ff-b5af-5c16ab66c595', 1, 35000, 30, current_date - 45, null, 'accepted', now() - interval '5104800 seconds', now() - interval '5104800 seconds'),
  ('688cb4ab-e80b-4273-a4e8-625eee5552c5', '986ff7ea-fa3a-4822-a076-3e5f6563f038', 1, 40000, 30, current_date - 77, null, 'accepted', now() - interval '7869600 seconds', now() - interval '7869600 seconds'),
  ('b44043d4-c390-44ec-a34d-e32182a36b56', '06a84d9d-1d6d-4205-b2bf-5f88a95bbe83', 1, 45000, 30, current_date - 109, null, 'accepted', now() - interval '10634400 seconds', now() - interval '10634400 seconds'),
  ('9a2162cd-24cd-4d61-916b-a4a0709e8733', 'bc1bf664-648c-4c40-add3-6a690d837e66', 1, 110000, 30, current_date - 48, null, 'accepted', now() - interval '5364000 seconds', now() - interval '5364000 seconds'),
  ('2c0c7a0d-7038-44b5-8220-de9002899e73', 'cc8ccf74-eaf4-490c-a95a-9b39593d44b6', 1, 90000, 30, current_date - 80, null, 'accepted', now() - interval '8128800 seconds', now() - interval '8128800 seconds'),
  ('462b5b14-a4fd-4070-bb82-f351148e8296', 'dc5307ed-e027-4481-b29a-809853ae5793', 1, 95000, 30, current_date - 112, null, 'accepted', now() - interval '10893600 seconds', now() - interval '10893600 seconds'),
  ('9fc1240f-f940-483b-a599-19721ce06ae9', '5af08e0e-5e0c-435a-9250-64b3dd7d58ec', 1, 60000, 30, current_date - 51, null, 'accepted', now() - interval '5623200 seconds', now() - interval '5623200 seconds'),
  ('a90946ae-020d-484e-85e4-8faba74c444c', '93b75c6f-4729-4277-863c-bb7aa6f4c889', 1, 65000, 30, current_date - 76, null, 'accepted', now() - interval '7783200 seconds', now() - interval '7783200 seconds'),
  ('8b5fe241-a7b5-4191-bb96-5814de255777', '121137a8-7ab7-44a0-a29d-318d3dff480a', 1, 70000, 30, current_date - 108, null, 'accepted', now() - interval '10548000 seconds', now() - interval '10548000 seconds'),
  ('81b007c8-6a8d-40dc-b077-b325a716eb6a', 'c6ef4ba1-3ffc-4c65-ab23-e29c43c71217', 1, 50000, 30, current_date - 140, null, 'accepted', now() - interval '13312800 seconds', now() - interval '13312800 seconds'),
  ('afe05933-4dea-4307-ae33-1656f695266d', 'aa09c762-a9f6-4fbe-80da-48672fa47b90', 1, 155000, 30, current_date - 48, null, 'accepted', now() - interval '5364000 seconds', now() - interval '5364000 seconds'),
  ('c2560202-17c1-49aa-98f9-f89fec2b9cf0', '105a9313-a4a3-4ceb-ac64-a81e6462c18d', 1, 160000, 30, current_date - 80, null, 'accepted', now() - interval '8128800 seconds', now() - interval '8128800 seconds'),
  ('a54dd025-b591-4b1d-ab43-19c8c91c802b', 'acf157ec-dfad-4cb4-aaca-28e140a1b74e', 1, 21000, 30, current_date - 50, null, 'accepted', now() - interval '5536800 seconds', now() - interval '5536800 seconds'),
  ('067b3b8c-c58d-4d78-a657-24a945313c2e', 'fd531505-5c59-4249-98e7-ea605c73a64b', 1, 26000, 30, current_date - 82, null, 'accepted', now() - interval '8301600 seconds', now() - interval '8301600 seconds'),
  ('43487e1e-49a6-47da-aa3b-241bbe4d857c', '01a9629b-624f-4e87-869c-96ee91756935', 1, 6000, 30, current_date - 107, null, 'accepted', now() - interval '10461600 seconds', now() - interval '10461600 seconds'),
  ('52e3a37f-32c4-46f7-822f-5fa20ae33799', '3e7ff48a-2c26-452a-b60e-f5376dde9e58', 1, 11000, 30, current_date - 139, null, 'accepted', now() - interval '13226400 seconds', now() - interval '13226400 seconds'),
  ('ff232044-d68e-4d8c-af49-ab01531a2806', '4a51c889-bc1a-4d11-9d7a-a16c2fdabaff', 1, 16000, 30, current_date - 171, null, 'accepted', now() - interval '15991200 seconds', now() - interval '15991200 seconds'),
  ('0a2af5fd-cbc2-4901-ba8a-f7800ef5ab23', 'a31726f0-7ef2-4c5c-85bb-ea1dc0cd0a92', 1, 22000, 30, current_date - 48, null, 'accepted', now() - interval '5364000 seconds', now() - interval '5364000 seconds'),
  ('273224f2-9590-443e-b96f-834fc499bea0', '94c7d157-0da5-43bb-9c45-eb0ab7d72231', 1, 27000, 30, current_date - 80, null, 'accepted', now() - interval '8128800 seconds', now() - interval '8128800 seconds'),
  ('cdce78e3-903d-416b-9289-aac6d4d5c65d', '83041bf6-1672-43ce-a73a-d58367e3b154', 1, 7000, 30, current_date - 112, null, 'accepted', now() - interval '10893600 seconds', now() - interval '10893600 seconds'),
  ('b0253cb8-6651-4920-90d7-bdd528496c1a', 'b45b5815-849d-4035-9b7a-55282c2b981b', 1, 12000, 30, current_date - 144, null, 'accepted', now() - interval '13658400 seconds', now() - interval '13658400 seconds'),
  ('699e11f1-2b96-40e5-9b99-7a848cf464e7', '5937a7bc-b963-4bf0-a275-50092980c25e', 1, 17000, 30, current_date - 169, null, 'accepted', now() - interval '15818400 seconds', now() - interval '15818400 seconds'),
  ('59f10136-4852-4e82-b07b-54d3e2f31554', 'f6e193a3-3f26-4e6f-b2a7-eb3659c6625d', 1, 22000, 30, current_date - 201, null, 'accepted', now() - interval '18583200 seconds', now() - interval '18583200 seconds'),
  ('6bb4b697-fdcf-405f-8f21-8e9a32e68631', '50453fb2-e40f-4952-baa9-cb7f498a5aa0', 1, 55000, 30, current_date - 47, null, 'accepted', now() - interval '5277600 seconds', now() - interval '5277600 seconds'),
  ('56135d47-0c7c-46a3-97b2-15b21c23b6a1', '000dfc3a-1b99-4d86-b471-882f31612248', 1, 35000, 30, current_date - 79, null, 'accepted', now() - interval '8042400 seconds', now() - interval '8042400 seconds'),
  ('22a67c26-8844-43d6-b7fd-8bebaa0df484', '67ad470b-f362-4593-9121-67a67476c965', 1, 40000, 30, current_date - 111, null, 'accepted', now() - interval '10807200 seconds', now() - interval '10807200 seconds'),
  ('e282c805-8d31-451d-b439-dad0e5c5d80b', 'fe17b5e0-9415-44a8-8a40-d835931535c2', 1, 45000, 30, current_date - 143, null, 'accepted', now() - interval '13572000 seconds', now() - interval '13572000 seconds'),
  ('92210aec-9d2d-4778-ad9b-ef91c9f3e90e', '5fa5d5b9-7179-470d-828a-d264443d60ef', 1, 24000, 30, current_date - 51, null, 'accepted', now() - interval '5623200 seconds', now() - interval '5623200 seconds'),
  ('7ef5f64b-0261-4cef-a04c-12962fe1f765', '0b5dcce6-9c4a-4f82-9327-d77beea2c684', 1, 29000, 30, current_date - 76, null, 'accepted', now() - interval '7783200 seconds', now() - interval '7783200 seconds'),
  ('1756ab7a-a74a-47d2-8b12-f4dfeccc5048', '3ecaae07-51c7-415f-b46a-4e8260b888a1', 1, 9000, 30, current_date - 108, null, 'accepted', now() - interval '10548000 seconds', now() - interval '10548000 seconds'),
  ('76ee84f9-573d-4e99-adaf-5454ffa88eef', '7ad85bac-1f3f-4234-ab25-f2e10e88bb0e', 1, 105000, 30, current_date - 47, null, 'accepted', now() - interval '5277600 seconds', now() - interval '5277600 seconds'),
  ('15606520-3af7-4044-a290-af654e8063c2', 'cb3a18c5-9beb-47c9-9943-b4602a5aaa0b', 1, 110000, 30, current_date - 79, null, 'accepted', now() - interval '8042400 seconds', now() - interval '8042400 seconds'),
  ('78e70f6f-d0e0-423b-b467-1c6a3046fa49', '77f0cb22-e988-453e-8136-1267fd8b7f50', 1, 87000, 30, current_date - 49, null, 'accepted', now() - interval '5450400 seconds', now() - interval '5450400 seconds'),
  ('4020410e-d9ad-424e-b14a-09e366cf8aac', 'de4196d3-e435-426b-acc0-721e3249c54d', 1, 92000, 30, current_date - 81, null, 'accepted', now() - interval '8215200 seconds', now() - interval '8215200 seconds'),
  ('c8d06390-17be-4da8-8e3e-416dc55c8f72', '1838cc49-cd62-4be1-a588-a4f4fdc1bebf', 1, 72000, 30, current_date - 113, null, 'accepted', now() - interval '10980000 seconds', now() - interval '10980000 seconds'),
  ('04701ca9-f522-400d-898b-b27cac51425f', '70fe2ab0-6c26-436c-9605-7a058eb40e52', 1, 77000, 30, current_date - 138, null, 'accepted', now() - interval '13140000 seconds', now() - interval '13140000 seconds'),
  ('6f5cdd2a-9f42-4686-8c07-2747e0735438', 'cf90665b-acd9-4157-b303-b5365f5c6cf5', 1, 82000, 30, current_date - 170, null, 'accepted', now() - interval '15904800 seconds', now() - interval '15904800 seconds'),
  ('ac64e1bb-770a-4e93-9436-567e26762995', '0c66f84a-7665-4b3a-bb05-957f3bc5a218', 1, 45000, 30, current_date - 47, null, 'accepted', now() - interval '5277600 seconds', now() - interval '5277600 seconds'),
  ('4fc4ffdc-a2e8-4b34-b0fe-c5199daccfbe', '82425bd5-91d4-4a45-bc40-bd70fa129bdb', 1, 50000, 30, current_date - 79, null, 'accepted', now() - interval '8042400 seconds', now() - interval '8042400 seconds'),
  ('50a88235-1f94-40c9-bbc8-2b78aebe5e7b', '271eab7c-d8f3-4480-aa44-3a31f767c61e', 1, 30000, 30, current_date - 111, null, 'accepted', now() - interval '10807200 seconds', now() - interval '10807200 seconds'),
  ('5c647e96-1ff3-4882-a294-511365e18d34', '62aed517-e98d-42cb-a6e8-b6d285be25f1', 1, 35000, 30, current_date - 143, null, 'accepted', now() - interval '13572000 seconds', now() - interval '13572000 seconds'),
  ('b15ea377-d56f-4a5f-813a-8adad6b61791', '50eb1fb6-d783-489e-b51a-040b35cab514', 1, 100000, 30, current_date - 51, null, 'accepted', now() - interval '5623200 seconds', now() - interval '5623200 seconds'),
  ('007d8718-3df1-4320-82f0-ba151fe01dfa', '60983071-2d92-45a9-9dd6-6b6cdfcc04a7', 1, 105000, 30, current_date - 76, null, 'accepted', now() - interval '7783200 seconds', now() - interval '7783200 seconds'),
  ('fbf919d1-0337-4ae5-8db2-76c4782bb3c7', 'a71f5b38-130c-4b14-8617-b41d7b210bda', 1, 110000, 30, current_date - 108, null, 'accepted', now() - interval '10548000 seconds', now() - interval '10548000 seconds'),
  ('2a0b9f9a-303a-4816-a15e-5b4ff11bf8a8', 'ec83e2b9-b66f-413d-9ceb-103c67ff21af', 1, 90000, 30, current_date - 140, null, 'accepted', now() - interval '13312800 seconds', now() - interval '13312800 seconds'),
  ('a617096b-b473-4ae3-ba78-82c640ee64c5', '8af5c2e0-3629-4718-a19d-9f2db6d6f682', 1, 35000, 30, current_date - 48, null, 'accepted', now() - interval '5364000 seconds', now() - interval '5364000 seconds'),
  ('0b7018c0-4523-4bb8-b8c6-95d5c5d36422', 'f48b540b-fc77-4bc3-a795-b43e98388a25', 1, 40000, 30, current_date - 80, null, 'accepted', now() - interval '8128800 seconds', now() - interval '8128800 seconds'),
  ('3a89f499-3527-495d-8388-5284b8759a4f', '8cec093a-d889-4e76-9f66-85075522e308', 1, 45000, 30, current_date - 112, null, 'accepted', now() - interval '10893600 seconds', now() - interval '10893600 seconds'),
  ('d8215346-4f40-4c12-9229-fc1be04cc0e4', '581825c5-ea5b-48b9-8f27-89384e1c6acb', 1, 50000, 30, current_date - 144, null, 'accepted', now() - interval '13658400 seconds', now() - interval '13658400 seconds'),
  ('e571e2e7-aa57-412f-aa1e-37a215760501', '07b668ac-206b-4464-845e-22d9324a7bce', 1, 30000, 30, current_date - 169, null, 'accepted', now() - interval '15818400 seconds', now() - interval '15818400 seconds'),
  ('b21a790c-e2ed-4484-9738-830105df36ee', 'cba8bb07-f6af-440f-9499-e89a847a4961', 1, 53000, 30, current_date - 46, null, 'accepted', now() - interval '5191200 seconds', now() - interval '5191200 seconds'),
  ('50ed0da5-ff34-42d9-a279-cf8089ca7aeb', '983bd9e6-13b0-4472-b5f3-aed312648744', 1, 58000, 30, current_date - 78, null, 'accepted', now() - interval '7956000 seconds', now() - interval '7956000 seconds'),
  ('6df53f82-81a3-468e-81dd-0307acd997b0', '21b45c61-37df-43d5-a111-d484356fd697', 1, 63000, 30, current_date - 110, null, 'accepted', now() - interval '10720800 seconds', now() - interval '10720800 seconds'),
  ('5b7f96b3-78d6-467b-8a0c-323eb743212d', '6cd64868-729a-4c10-9650-17d52fa80c8a', 1, 85000, 30, current_date - 49, null, 'accepted', now() - interval '5450400 seconds', now() - interval '5450400 seconds'),
  ('b00f5a29-feae-4ab1-a385-30146cff3d1f', 'e4f23aea-8b2f-4c22-b40b-097748c9e6f8', 1, 65000, 30, current_date - 81, null, 'accepted', now() - interval '8215200 seconds', now() - interval '8215200 seconds'),
  ('746fa110-94dc-42fc-9866-8b25860a8a32', '21fa3f7b-7df6-4bff-8498-ab2e8eccbc55', 1, 70000, 30, current_date - 113, null, 'accepted', now() - interval '10980000 seconds', now() - interval '10980000 seconds'),
  ('58041f3b-b329-43a7-9621-ee56e7242455', '3e65c150-2f9b-46d4-83b7-fe5d2db32232', 1, 75000, 30, current_date - 138, null, 'accepted', now() - interval '13140000 seconds', now() - interval '13140000 seconds'),
  ('1afc1aaa-2289-4bca-80e8-d09fa1214ef8', '7a057a69-4a20-4169-9b76-b5ac14a7d51f', 1, 33000, 30, current_date - 46, null, 'accepted', now() - interval '5191200 seconds', now() - interval '5191200 seconds'),
  ('fc47bfb5-46f0-4555-aa0f-b6906f6c593b', 'd1f9dc56-d008-4ca6-a536-e9c3ce381ff4', 1, 38000, 30, current_date - 78, null, 'accepted', now() - interval '7956000 seconds', now() - interval '7956000 seconds'),
  ('fb643d5c-81aa-4d90-a371-cb515e5aca7e', '26f40137-ad2f-4cb3-9a41-ff4a3f0caa51', 1, 18000, 30, current_date - 110, null, 'accepted', now() - interval '10720800 seconds', now() - interval '10720800 seconds'),
  ('5cfde0f7-4e5c-48db-8d87-f17297641251', 'c55a5d9c-669f-4148-a071-64490603627e', 1, 50000, 30, current_date - 49, null, 'accepted', now() - interval '5450400 seconds', now() - interval '5450400 seconds'),
  ('0803bc16-f530-47ee-add3-67ab268f87f4', 'c63ddff5-2796-40ad-9976-69681714f13b', 1, 55000, 30, current_date - 81, null, 'accepted', now() - interval '8215200 seconds', now() - interval '8215200 seconds'),
  ('a7985751-f96b-4a39-b7f6-f50c38d9ae87', '88ee8712-92f4-46fa-b8a5-dfbfba42f840', 1, 60000, 30, current_date - 113, null, 'accepted', now() - interval '10980000 seconds', now() - interval '10980000 seconds'),
  ('ac1cc498-2f7b-45e4-b5dd-113de08e18ba', '72533783-c968-4d17-b0a3-ff76a0634d7d', 1, 23500, 30, current_date - 45, null, 'accepted', now() - interval '5104800 seconds', now() - interval '5104800 seconds'),
  ('949d5a68-c61e-4ca0-830f-c3cd79bca6ca', '155681cf-a99f-4257-8438-cfba8536fda9', 1, 3500, 30, current_date - 77, null, 'accepted', now() - interval '7869600 seconds', now() - interval '7869600 seconds'),
  ('497b6e61-8b64-4465-8b96-74dc7f8470d7', '1e9ea46e-732b-4c3a-904c-78f30fa2d70c', 1, 8500, 30, current_date - 109, null, 'accepted', now() - interval '10634400 seconds', now() - interval '10634400 seconds'),
  ('2c95ea22-f55e-47be-a14c-daa76b61da50', 'a1a1d7cd-ca28-4ce1-b096-94d86ae03133', 1, 13500, 30, current_date - 141, null, 'accepted', now() - interval '13399200 seconds', now() - interval '13399200 seconds'),
  ('92e6b5d3-f00b-44eb-8cd7-3a5ea020204d', 'bbc0b8d4-68eb-446c-a756-af797ce51556', 1, 155000, 30, current_date - 49, null, 'accepted', now() - interval '5450400 seconds', now() - interval '5450400 seconds'),
  ('4f18f234-365c-410c-89cd-2d7994faa376', '2575b6f3-e653-43cb-aa60-bc5e5eebb92d', 1, 160000, 30, current_date - 81, null, 'accepted', now() - interval '8215200 seconds', now() - interval '8215200 seconds'),
  ('5edf2aad-2b8f-4c81-930d-12d88f6bb653', '37eb5fc2-d449-499e-bed6-5ca754822fb0', 1, 140000, 30, current_date - 113, null, 'accepted', now() - interval '10980000 seconds', now() - interval '10980000 seconds'),
  ('dd7cb0ce-a974-4b5a-b2c2-f6f3193ab7ac', '00f54001-8e99-4b45-a91f-f6dc467bea37', 1, 145000, 30, current_date - 138, null, 'accepted', now() - interval '13140000 seconds', now() - interval '13140000 seconds'),
  ('16437f2f-9291-4a77-a6af-4dbae2b22749', 'f7456588-d5b9-4580-a099-45cd0f6d7e2a', 1, 49000, 30, current_date - 46, null, 'accepted', now() - interval '5191200 seconds', now() - interval '5191200 seconds'),
  ('b2bcd4e0-9feb-4728-aa57-a07500eb90c2', 'af680327-5e2d-413f-b20a-98c2bd1e9d01', 1, 54000, 30, current_date - 78, null, 'accepted', now() - interval '7956000 seconds', now() - interval '7956000 seconds'),
  ('144af4b9-7d4f-498d-a2a1-9aa4b213bbef', 'a2177386-6b66-4162-90c8-21bb87f558e4', 1, 59000, 30, current_date - 110, null, 'accepted', now() - interval '10720800 seconds', now() - interval '10720800 seconds'),
  ('fe82e0ff-590d-4bbb-86ff-7f12cb913259', '25ba9a78-0fe8-405c-8465-0095909ffeda', 1, 18000, 30, current_date - 49, null, 'accepted', now() - interval '5450400 seconds', now() - interval '5450400 seconds'),
  ('eee7bb9e-61da-4bce-9530-cc4b7efb803c', 'df336fb1-4d10-4111-8f26-bd44f54af7a7', 1, 23000, 30, current_date - 81, null, 'accepted', now() - interval '8215200 seconds', now() - interval '8215200 seconds'),
  ('b5ca337d-d005-4835-9c57-85b0cfa3a5e3', '9cc782b2-bd1c-492a-acfc-c60f2cf05160', 1, 28000, 30, current_date - 113, null, 'accepted', now() - interval '10980000 seconds', now() - interval '10980000 seconds'),
  ('aac25dc4-04cb-43f0-8a5b-027113c822c6', '4363d6a3-f344-4287-8616-ed863d2c591d', 1, 33000, 30, current_date - 138, null, 'accepted', now() - interval '13140000 seconds', now() - interval '13140000 seconds'),
  ('796db663-adb7-4687-931a-7d769583c11d', '74b87e04-4a58-4ff0-a2d6-edc1bb70bac6', 1, 55000, 30, current_date - 46, null, 'accepted', now() - interval '5191200 seconds', now() - interval '5191200 seconds'),
  ('d2d16272-778e-4d2a-9b1c-5dbf8547b960', '7fc053bd-1593-4435-ae18-3a40774c3de3', 1, 35000, 30, current_date - 78, null, 'accepted', now() - interval '7956000 seconds', now() - interval '7956000 seconds'),
  ('153d4f71-0782-4511-859f-6d344da25fa7', 'b8dddbde-a768-47ce-9dc8-66db26a4183c', 1, 40000, 30, current_date - 110, null, 'accepted', now() - interval '10720800 seconds', now() - interval '10720800 seconds'),
  ('5bc47a38-ca5a-445c-b61c-4245e8f766da', 'c879013f-9e9b-47bb-b5bc-a2627339ca59', 1, 22000, 30, current_date - 49, null, 'accepted', now() - interval '5450400 seconds', now() - interval '5450400 seconds'),
  ('1753f417-94aa-4023-bcb8-7d4af39480f1', 'ef9969f0-08b1-45c4-8fb2-87eda4330152', 1, 27000, 30, current_date - 81, null, 'accepted', now() - interval '8215200 seconds', now() - interval '8215200 seconds'),
  ('05903eb6-1071-4d56-87ad-67c3a3a11014', '1fee38bd-78e8-4e09-a7f5-f070177a22e3', 1, 65000, 30, current_date + 9, 'Défraiement inclus en Île-de-France.', 'superseded', now() - interval '421200 seconds', now() - interval '421200 seconds'),
  ('882466be-0bbe-402a-8a27-5f131a1a02dc', '1fee38bd-78e8-4e09-a7f5-f070177a22e3', 2, 55000, 30, current_date + 11, 'Défraiement inclus en Île-de-France.', 'sent', now() - interval '266400 seconds', now() - interval '266400 seconds'),
  ('f085e09f-41e7-4987-a8cd-98da83261679', '14e66304-fc3c-4874-95f9-6d315b9e9fc6', 1, 47000, 30, current_date, 'Accès à une prise électrique à moins de 10 m.', 'accepted', now() - interval '1220400 seconds', now() - interval '1220400 seconds'),
  ('d0933064-5e8a-475c-9891-d319db2bf466', '68a6e63f-2ec3-479f-929d-e9d21367af59', 1, 15000, 30, current_date - 40, null, 'accepted', now() - interval '4672800 seconds', now() - interval '4672800 seconds'),
  ('1b1f879d-9bb2-4811-a35b-397877043483', 'e391bba3-d05e-4bd3-9eb8-e836dd5a3e1d', 1, 114000, 30, current_date + 11, null, 'sent', now() - interval '244800 seconds', now() - interval '244800 seconds'),
  ('50e37e12-f60a-4ece-b39a-3547a4857780', '3cf567b2-f896-43c6-a6ba-c87fcd1e3660', 1, 136000, 30, current_date - 15, null, 'accepted', now() - interval '2512800 seconds', now() - interval '2512800 seconds'),
  ('3a482e83-ed3d-4ebb-bbc9-647e8aa5ccbd', 'a10b8015-fcb6-4041-878b-5228afbf73db', 1, 100000, 30, current_date - 10, null, 'accepted', now() - interval '2077200 seconds', now() - interval '2077200 seconds');

insert into public.quote_lines (id, quote_id, position, label, quantity, unit_price) values
  ('bc2ead72-a0a3-418a-a1ef-0127b7464f60', '5d7d0862-fc53-469e-af25-42071040be10', 0, 'Prestation complète', 1, 50000),
  ('fe9a9a71-7cc8-4071-8c38-9b5c7fa0f5a7', '7a628ca1-b6a3-4845-aca9-cd3c24635497', 0, 'Prestation complète', 1, 55000),
  ('4521c538-12f6-48bc-83b1-ea4d1af5fcda', 'c58478a8-fdc3-4280-b15c-5c2d1e9b8a8a', 0, 'Prestation complète', 1, 60000),
  ('e7e02bff-cc76-4e9b-a751-743afd8fc859', '472a9d6f-d1a9-4f57-a458-a59a87910b09', 0, 'Prestation complète', 1, 65000),
  ('d845069e-734a-4dae-b365-1d73b0fa163c', '0e63cf0e-9b35-493a-85b2-6bd3be199b6c', 0, 'Prestation complète', 1, 45000),
  ('9f277e7d-c509-4b15-93af-395801a23be3', '8fc648ed-f232-49e1-9ee6-4638344a9a13', 0, 'Prestation complète', 1, 50000),
  ('941fa8c4-ffc4-4350-8a6f-53f945c6b8c6', '80001074-90f5-416c-941c-dfd939d98736', 0, 'Prestation complète', 1, 55000),
  ('6d92d05b-83d9-4b4f-b1da-5666ff315df5', '4d39844b-b570-4ef3-a7c0-c1c6872c0825', 0, 'Prestation complète', 1, 60000),
  ('aa69624a-a0da-4bb2-952a-76efdb9a9318', 'e59a397a-d849-4ee6-8ea6-9a4f44166108', 0, 'Prestation complète', 1, 60000),
  ('63d6ed18-29f1-4964-afc4-57d554653dfa', 'e18222c8-8dad-4710-90ab-963506e9066a', 0, 'Prestation complète', 1, 40000),
  ('5f527fd1-f3e2-4db9-ba86-1484acb0d3c7', 'eb31fd41-52f2-4ed5-88f5-90643df77277', 0, 'Prestation complète', 1, 45000),
  ('76b28f52-1d36-4972-985c-1d4f86718580', '22281d02-0133-416e-badc-462f4bfdb7f0', 0, 'Prestation complète', 1, 50000),
  ('60173fc3-0036-490f-b176-44c66c91dabd', '0fb27433-5a5f-425b-978c-25a65667416d', 0, 'Prestation complète', 1, 55000),
  ('f66241a4-3faf-4c18-8e36-4501bd180266', 'a5fd7614-a0df-4c7c-b190-b0e174609d96', 0, 'Prestation complète', 1, 55000),
  ('40ee98dd-bff5-463d-9977-918058f04283', '8bde950d-0ab1-4431-9fae-7260625bb973', 0, 'Prestation complète', 1, 35000),
  ('adf377fe-e210-4376-8927-be1bfc0610dc', '08db61ae-2e8c-454a-9992-957b071e5f4c', 0, 'Prestation complète', 1, 40000),
  ('1654f1df-05fd-40c3-a11b-f9a265122479', 'ff933f0f-bf2c-4d27-bad5-0c827cb285e9', 0, 'Prestation complète', 1, 45000),
  ('2c29c990-8f52-467c-bb11-df2df9e1af72', 'bfa2f640-513c-4218-a963-b98d64f78462', 0, 'Prestation complète', 1, 50000),
  ('67c982a9-f924-4e31-b65f-503ce0d6625f', 'eebcd219-d182-4c3d-b1ea-6a9c5799ba8f', 0, 'Prestation complète', 1, 55000),
  ('0086ead9-b7e8-4b05-884a-677c3a8f8d4f', '8f539689-0504-42a1-83d5-81dc18ff07bf', 0, 'Prestation complète', 1, 15000),
  ('d16d0f00-ff08-4540-8cfc-f66d47ed5722', 'e818f4f0-a3c7-4a2c-bb4e-d0cda9f15752', 0, 'Prestation complète', 1, 20000),
  ('6c13ffab-0fa2-438b-92f5-0b7ec30857c5', '46ab309b-e47b-4817-8516-475e7a99b5f5', 0, 'Prestation complète', 1, 25000),
  ('f00895da-fd98-495e-8ac5-dc477335eba8', '8381c28a-ae07-41fa-998b-e7a75702eb18', 0, 'Prestation complète', 1, 95000),
  ('16ea03e5-f377-4ca1-ba86-e0780be46deb', 'f95d2615-c975-4105-8b4c-1fd8154fe4db', 0, 'Prestation complète', 1, 100000),
  ('78176f4c-923b-442c-afbd-7a1987f929ee', '9e3975bc-1095-4b40-820c-3a7912a50f1e', 0, 'Prestation complète', 1, 80000),
  ('ab6ed927-d2ee-4217-bff9-3fda978ff801', 'd9c99f57-212f-498b-9eee-5abaa0fb6ef1', 0, 'Prestation complète', 1, 85000),
  ('9e1e4986-9c7a-4bfa-a153-06136266b3e4', 'c805e9f6-0f25-4f5e-ab02-03f35107fe14', 0, 'Prestation complète', 1, 130000),
  ('fcfc1601-311d-45ad-8c71-2bc420ed4537', 'd7b2fab1-6533-4c69-9ae0-a7a4fb094da7', 0, 'Prestation complète', 1, 135000),
  ('f34c3b88-7025-4648-81af-6f15e9ded92a', '1e3a2578-4aae-41d4-a296-ad75965e54da', 0, 'Prestation complète', 1, 140000),
  ('87090d8a-e66b-48ea-9f6a-60b72bb5f018', '7728c67a-533b-4446-b3cb-1f174c9e6b48', 0, 'Prestation complète', 1, 120000),
  ('4a327b9b-1c94-4247-aff8-026e4f4cbaf5', 'dec8114b-2b03-4c53-b285-32ce8fb41265', 0, 'Prestation complète', 1, 50000),
  ('eba03ff0-3937-401c-af17-559d7ea45c52', '75328020-cbb7-4b68-9fd9-507dae527ec2', 0, 'Prestation complète', 1, 55000),
  ('92dae189-765f-40d1-86d6-0cecedb20cbf', 'd6c09ff9-a91b-4dcd-a1f3-344c5f7aa9ef', 0, 'Prestation complète', 1, 60000),
  ('cb8d34f6-d0b7-478e-9096-410325bb0314', '82789726-d3ec-4642-911c-24e309e00f84', 0, 'Prestation complète', 1, 65000),
  ('dd50ea57-c7ea-477b-85a1-568a75ae73f1', 'b5e57847-8968-481f-9439-376a7bf5d1a1', 0, 'Prestation complète', 1, 45000),
  ('a1c0c0bc-73a8-4fb0-8bd0-bb89e758141e', 'f1f325ec-56e1-48f4-b842-3be929c6040e', 0, 'Prestation complète', 1, 50000),
  ('fce47115-3ee2-43f5-84d5-c0a8ea02e9db', '4254e305-d38d-4e89-bd2e-31084597f30b', 0, 'Prestation complète', 1, 120000),
  ('98ce58b2-9e54-4d12-a405-36ff0761ac60', 'ef0b9562-2129-4bfe-aae5-0fdf18c8c850', 0, 'Prestation complète', 1, 125000),
  ('3f6aaca3-f96b-422f-9c03-56b6179db41d', '555c6113-1bd6-492b-801e-2d964d870e4d', 0, 'Prestation complète', 1, 130000),
  ('d155c3e3-33ba-447b-b143-e7cea988cb5d', 'e7477853-318b-49cf-bf20-512edf72258d', 0, 'Prestation complète', 1, 110000),
  ('2ab96ff2-3c87-448e-b289-d417994cc3a0', '80f6aca2-4e8c-4a32-ae92-af77aab3df90', 0, 'Prestation complète', 1, 41000),
  ('6d255cf1-aab2-40f5-a0b1-e94c61a769e7', '9ddc30e1-2537-4e79-95fe-5bacbed67617', 0, 'Prestation complète', 1, 46000),
  ('b3ac87b8-df78-4cb0-9e98-057dfcfc711a', 'e8fe1ce8-5b47-4a24-be3f-a45db90eac0a', 0, 'Prestation complète', 1, 51000),
  ('566aee7f-8864-4f47-92f7-ec6adf963c99', '6aa441af-3753-4183-94c9-a54a22042c89', 0, 'Prestation complète', 1, 56000),
  ('46cfc91e-523b-45ea-8fda-d9e393008a7c', '31dd734e-1365-4436-9fbe-8fc3588cbcec', 0, 'Prestation complète', 1, 36000),
  ('0db240fd-e22f-4dd1-bbec-e608e3a8b023', 'b33fed2d-f14b-46fd-93fe-0f68cebdbb93', 0, 'Prestation complète', 1, 13000),
  ('02aa6b44-a507-4d1c-b700-f0e927cd2d06', 'a379b4b4-7105-4cd8-9af9-0a49d44ca8b6', 0, 'Prestation complète', 1, 18000),
  ('dc1d92db-6f57-48e3-bedc-e296e137d235', '70b3288b-def5-47e7-ab2b-a576219f29a5', 0, 'Prestation complète', 1, 23000),
  ('18f424ca-eb1e-4616-a9a3-c4dfbda10758', '0913ddba-4e55-400a-b32d-85bfde898288', 0, 'Prestation complète', 1, 50000),
  ('c161339c-a0cc-4560-8f8f-9519e074bd7e', '7490244c-6a77-4c94-a1de-5579b34624ee', 0, 'Prestation complète', 1, 30000),
  ('c244b5f5-6611-4d25-9a58-fb78f1864c3b', '1362b8e5-84fc-4729-ab1e-3ad8373168eb', 0, 'Prestation complète', 1, 35000),
  ('ce00b256-d00b-407e-8125-2113a8a97af4', '9a96fe86-c60b-41e2-8ad4-1ef38db3aee4', 0, 'Prestation complète', 1, 40000),
  ('22fad737-cab8-4dab-9fcb-5ada197e0551', 'a7e78e27-b8d2-41bf-bec0-75bac2dcf301', 0, 'Prestation complète', 1, 45000),
  ('3a6c9750-1109-49cc-accf-116d08247d32', 'cde5c400-a17b-4708-9b20-ebcd733a5222', 0, 'Prestation complète', 1, 50000),
  ('760c5069-063c-4541-a81c-827cef19301f', 'fcff9fd9-6272-466d-a3a7-9cdc65dc884f', 0, 'Prestation complète', 1, 30000),
  ('e0f910ea-8421-441a-aa97-f747233b41f8', 'ec814ada-0ae4-4266-b95e-02a79e82e6a8', 0, 'Prestation complète', 1, 35000),
  ('1e01157b-6d3e-4337-b2c7-267e693e1755', '688cb4ab-e80b-4273-a4e8-625eee5552c5', 0, 'Prestation complète', 1, 40000),
  ('04a50f64-7a98-4fe8-bff3-7741cb5ad026', 'b44043d4-c390-44ec-a34d-e32182a36b56', 0, 'Prestation complète', 1, 45000),
  ('4f31669d-57fc-424d-8b34-c3c067331043', '9a2162cd-24cd-4d61-916b-a4a0709e8733', 0, 'Prestation complète', 1, 110000),
  ('e11c7ddd-d95b-4371-9355-47b0f91e2783', '2c0c7a0d-7038-44b5-8220-de9002899e73', 0, 'Prestation complète', 1, 90000),
  ('969026a4-6f89-4bbc-8158-c4715d45e766', '462b5b14-a4fd-4070-bb82-f351148e8296', 0, 'Prestation complète', 1, 95000),
  ('b682d6df-8dd6-4c67-bdfd-411205400979', '9fc1240f-f940-483b-a599-19721ce06ae9', 0, 'Prestation complète', 1, 60000),
  ('4e215cfe-fd36-448a-8c2e-8e4b9c33f5dc', 'a90946ae-020d-484e-85e4-8faba74c444c', 0, 'Prestation complète', 1, 65000),
  ('ff8064d1-219d-4e15-bc9d-2f344cdeb8c7', '8b5fe241-a7b5-4191-bb96-5814de255777', 0, 'Prestation complète', 1, 70000),
  ('0404d218-5c57-4650-ad1a-0445f49322fa', '81b007c8-6a8d-40dc-b077-b325a716eb6a', 0, 'Prestation complète', 1, 50000),
  ('004524c3-2909-419b-8a18-3f760cbfbfbd', 'afe05933-4dea-4307-ae33-1656f695266d', 0, 'Prestation complète', 1, 155000),
  ('16e07452-cfdd-40ae-921a-1fbf269f6a80', 'c2560202-17c1-49aa-98f9-f89fec2b9cf0', 0, 'Prestation complète', 1, 160000),
  ('542fcd35-d419-42f9-b2ea-a9688371637b', 'a54dd025-b591-4b1d-ab43-19c8c91c802b', 0, 'Prestation complète', 1, 21000),
  ('534c4adc-0a28-4ea4-b9e5-a449725fd4be', '067b3b8c-c58d-4d78-a657-24a945313c2e', 0, 'Prestation complète', 1, 26000),
  ('ac9091ae-0ae7-40d6-aa3c-61bb7bff494c', '43487e1e-49a6-47da-aa3b-241bbe4d857c', 0, 'Prestation complète', 1, 6000),
  ('a3486f0f-8f20-43a3-8b7e-d8c2f1936fe9', '52e3a37f-32c4-46f7-822f-5fa20ae33799', 0, 'Prestation complète', 1, 11000),
  ('49b2a614-1fd0-4478-823a-7d21e9418796', 'ff232044-d68e-4d8c-af49-ab01531a2806', 0, 'Prestation complète', 1, 16000),
  ('2f93c50d-0fd4-421d-b058-3ea0d73ca373', '0a2af5fd-cbc2-4901-ba8a-f7800ef5ab23', 0, 'Prestation complète', 1, 22000),
  ('c5dd4d02-29ed-44d2-8b86-126fc0dea1f0', '273224f2-9590-443e-b96f-834fc499bea0', 0, 'Prestation complète', 1, 27000),
  ('b367a433-8504-49ef-a835-f1e6cb482b6d', 'cdce78e3-903d-416b-9289-aac6d4d5c65d', 0, 'Prestation complète', 1, 7000),
  ('853752c8-bd9a-4d44-a155-62757bc9f06a', 'b0253cb8-6651-4920-90d7-bdd528496c1a', 0, 'Prestation complète', 1, 12000),
  ('8ee72d41-d9e1-4b99-999f-5ca4b2d85c77', '699e11f1-2b96-40e5-9b99-7a848cf464e7', 0, 'Prestation complète', 1, 17000),
  ('300960c6-5c50-4f4e-a9c0-b8f3f451cb24', '59f10136-4852-4e82-b07b-54d3e2f31554', 0, 'Prestation complète', 1, 22000),
  ('3d59f067-5383-4f3b-9dad-0fba297b0f41', '6bb4b697-fdcf-405f-8f21-8e9a32e68631', 0, 'Prestation complète', 1, 55000),
  ('7d7ecf57-1ef5-4457-b016-3d5215dc58f1', '56135d47-0c7c-46a3-97b2-15b21c23b6a1', 0, 'Prestation complète', 1, 35000),
  ('6bbb19f6-e881-4e3a-be47-8a8bc5e8e814', '22a67c26-8844-43d6-b7fd-8bebaa0df484', 0, 'Prestation complète', 1, 40000),
  ('9d125615-3f7e-4ee1-856e-43f08a30cedb', 'e282c805-8d31-451d-b439-dad0e5c5d80b', 0, 'Prestation complète', 1, 45000),
  ('41eea5bc-de42-466c-b371-c0b18785f91e', '92210aec-9d2d-4778-ad9b-ef91c9f3e90e', 0, 'Prestation complète', 1, 24000),
  ('ea60609b-5ba9-45cb-bc31-3bb6ef7a9ff5', '7ef5f64b-0261-4cef-a04c-12962fe1f765', 0, 'Prestation complète', 1, 29000),
  ('2736f28a-499f-4b9e-8433-1bffcbe3d518', '1756ab7a-a74a-47d2-8b12-f4dfeccc5048', 0, 'Prestation complète', 1, 9000),
  ('3308c689-03f0-4d45-aeb6-2b748ddff1bf', '76ee84f9-573d-4e99-adaf-5454ffa88eef', 0, 'Prestation complète', 1, 105000),
  ('8bce24f0-4b0f-4780-9f33-00851ed24152', '15606520-3af7-4044-a290-af654e8063c2', 0, 'Prestation complète', 1, 110000),
  ('64adbc3f-d384-433f-a5cf-3b8aedd90a59', '78e70f6f-d0e0-423b-b467-1c6a3046fa49', 0, 'Prestation complète', 1, 87000),
  ('551296de-e0bc-4362-b0c4-2603a143583c', '4020410e-d9ad-424e-b14a-09e366cf8aac', 0, 'Prestation complète', 1, 92000),
  ('18e7b020-853e-425c-ac26-820d233368c2', 'c8d06390-17be-4da8-8e3e-416dc55c8f72', 0, 'Prestation complète', 1, 72000),
  ('7a75cff9-c266-4311-b4ad-331cd45b93ef', '04701ca9-f522-400d-898b-b27cac51425f', 0, 'Prestation complète', 1, 77000),
  ('1addf67a-3272-4b2a-8a63-98e7c17f5548', '6f5cdd2a-9f42-4686-8c07-2747e0735438', 0, 'Prestation complète', 1, 82000),
  ('827d414b-689b-4487-b5ed-f89e0494fc65', 'ac64e1bb-770a-4e93-9436-567e26762995', 0, 'Prestation complète', 1, 45000),
  ('95a855ec-bfaf-41f0-b2e3-ebb99ea6ee0e', '4fc4ffdc-a2e8-4b34-b0fe-c5199daccfbe', 0, 'Prestation complète', 1, 50000),
  ('e60a1305-8ae9-4635-bc23-d118ba78dd0b', '50a88235-1f94-40c9-bbc8-2b78aebe5e7b', 0, 'Prestation complète', 1, 30000),
  ('262dc726-1cbe-49ce-9bd9-b5337ec0f984', '5c647e96-1ff3-4882-a294-511365e18d34', 0, 'Prestation complète', 1, 35000),
  ('599aa847-13f1-49bb-8fc6-0bfaf0d6bba1', 'b15ea377-d56f-4a5f-813a-8adad6b61791', 0, 'Prestation complète', 1, 100000),
  ('fac835a8-7e08-47c4-936e-5eb59c047eca', '007d8718-3df1-4320-82f0-ba151fe01dfa', 0, 'Prestation complète', 1, 105000),
  ('afa649a1-9a4f-4619-8bb8-58e4a1cc48d7', 'fbf919d1-0337-4ae5-8db2-76c4782bb3c7', 0, 'Prestation complète', 1, 110000),
  ('14c495ea-8588-4362-b5b2-7b6fe2bf9838', '2a0b9f9a-303a-4816-a15e-5b4ff11bf8a8', 0, 'Prestation complète', 1, 90000),
  ('51cc9a7b-7850-433f-9262-5ae628c26d95', 'a617096b-b473-4ae3-ba78-82c640ee64c5', 0, 'Prestation complète', 1, 35000),
  ('6e381c50-29f4-4e14-8b81-cb75c7a8d372', '0b7018c0-4523-4bb8-b8c6-95d5c5d36422', 0, 'Prestation complète', 1, 40000),
  ('a9d7d569-447a-48a9-83cb-c5a4ae9d865f', '3a89f499-3527-495d-8388-5284b8759a4f', 0, 'Prestation complète', 1, 45000),
  ('01cc3756-ca61-43e6-9468-cabb682dd134', 'd8215346-4f40-4c12-9229-fc1be04cc0e4', 0, 'Prestation complète', 1, 50000),
  ('56c65c37-a789-43f3-b5ab-41c2d9025b91', 'e571e2e7-aa57-412f-aa1e-37a215760501', 0, 'Prestation complète', 1, 30000),
  ('f52cb89c-60f8-4888-ac66-e6219ff913be', 'b21a790c-e2ed-4484-9738-830105df36ee', 0, 'Prestation complète', 1, 53000),
  ('f6103af5-21f0-47ed-9a84-a7a0b10aa27b', '50ed0da5-ff34-42d9-a279-cf8089ca7aeb', 0, 'Prestation complète', 1, 58000),
  ('b8c0e212-8d4d-4e3a-8277-05a75438a980', '6df53f82-81a3-468e-81dd-0307acd997b0', 0, 'Prestation complète', 1, 63000),
  ('a2259283-c3c1-4457-ae01-655e3a58febd', '5b7f96b3-78d6-467b-8a0c-323eb743212d', 0, 'Prestation complète', 1, 85000),
  ('1c563db9-b0c8-487d-a6c9-983401f4d2ef', 'b00f5a29-feae-4ab1-a385-30146cff3d1f', 0, 'Prestation complète', 1, 65000),
  ('bac81de0-3082-4e58-9746-6d4550cca7c2', '746fa110-94dc-42fc-9866-8b25860a8a32', 0, 'Prestation complète', 1, 70000),
  ('245daf0b-f6d0-4303-b444-a876322e3b65', '58041f3b-b329-43a7-9621-ee56e7242455', 0, 'Prestation complète', 1, 75000),
  ('bcbe643a-d2e3-45b6-bc46-88bfef189448', '1afc1aaa-2289-4bca-80e8-d09fa1214ef8', 0, 'Prestation complète', 1, 33000),
  ('87ea80c5-e4b4-4ff9-bd81-b0b0e8121c0b', 'fc47bfb5-46f0-4555-aa0f-b6906f6c593b', 0, 'Prestation complète', 1, 38000),
  ('3788c3ac-1ac4-4ba4-ab85-2d71cc402d0e', 'fb643d5c-81aa-4d90-a371-cb515e5aca7e', 0, 'Prestation complète', 1, 18000),
  ('fb7b1607-f108-4b4f-a829-aa121e6ffaa1', '5cfde0f7-4e5c-48db-8d87-f17297641251', 0, 'Prestation complète', 1, 50000),
  ('c80e34e6-0e09-4bb2-b65a-f74bac5a3884', '0803bc16-f530-47ee-add3-67ab268f87f4', 0, 'Prestation complète', 1, 55000),
  ('5186b761-3239-4b15-9f17-5eaccf6587d7', 'a7985751-f96b-4a39-b7f6-f50c38d9ae87', 0, 'Prestation complète', 1, 60000),
  ('9ca8a368-6cf3-4350-8758-a75dc99dbdca', 'ac1cc498-2f7b-45e4-b5dd-113de08e18ba', 0, 'Prestation complète', 1, 23500),
  ('558cf578-0a41-479c-96fb-7a6d2a95b01a', '949d5a68-c61e-4ca0-830f-c3cd79bca6ca', 0, 'Prestation complète', 1, 3500),
  ('0f05cab1-4769-4851-9248-eb7c8f40a8e7', '497b6e61-8b64-4465-8b96-74dc7f8470d7', 0, 'Prestation complète', 1, 8500),
  ('cc99ddb2-b775-406a-94c4-6047c6e602a0', '2c95ea22-f55e-47be-a14c-daa76b61da50', 0, 'Prestation complète', 1, 13500),
  ('733631a3-ed9e-49c7-9cf3-8f7ed7220a5d', '92e6b5d3-f00b-44eb-8cd7-3a5ea020204d', 0, 'Prestation complète', 1, 155000),
  ('a48ad904-44b2-4730-b9bb-fe1955666c06', '4f18f234-365c-410c-89cd-2d7994faa376', 0, 'Prestation complète', 1, 160000),
  ('af92aebd-0fec-4b75-8485-64781141ef23', '5edf2aad-2b8f-4c81-930d-12d88f6bb653', 0, 'Prestation complète', 1, 140000),
  ('e8b036de-a1c1-4f0e-ab51-8a13c099c97c', 'dd7cb0ce-a974-4b5a-b2c2-f6f3193ab7ac', 0, 'Prestation complète', 1, 145000),
  ('f84b5c3f-98f4-4efb-89f7-c3da0d2f7b99', '16437f2f-9291-4a77-a6af-4dbae2b22749', 0, 'Prestation complète', 1, 49000),
  ('1f6bc4f0-030b-4d04-8bad-f3153e28b292', 'b2bcd4e0-9feb-4728-aa57-a07500eb90c2', 0, 'Prestation complète', 1, 54000),
  ('c6a66689-1f51-4b59-966f-afc4ad3662ff', '144af4b9-7d4f-498d-a2a1-9aa4b213bbef', 0, 'Prestation complète', 1, 59000),
  ('4528dccf-a3f8-4997-a06f-4eb21f2caee9', 'fe82e0ff-590d-4bbb-86ff-7f12cb913259', 0, 'Prestation complète', 1, 18000),
  ('4e70ff6e-6d84-437a-80ba-c4eba998884c', 'eee7bb9e-61da-4bce-9530-cc4b7efb803c', 0, 'Prestation complète', 1, 23000),
  ('d17432cd-c481-4421-bcf7-13d004d5e273', 'b5ca337d-d005-4835-9c57-85b0cfa3a5e3', 0, 'Prestation complète', 1, 28000),
  ('eb9313d4-6344-4bac-b659-289116dac696', 'aac25dc4-04cb-43f0-8a5b-027113c822c6', 0, 'Prestation complète', 1, 33000),
  ('554811f3-e0ac-4b0b-a909-4b96f8e16a6d', '796db663-adb7-4687-931a-7d769583c11d', 0, 'Prestation complète', 1, 55000),
  ('67bdbac2-cea2-40de-93d0-2ddfee77e0f0', 'd2d16272-778e-4d2a-9b1c-5dbf8547b960', 0, 'Prestation complète', 1, 35000),
  ('30c79b01-88f2-4285-b66c-8d54e0719b77', '153d4f71-0782-4511-859f-6d344da25fa7', 0, 'Prestation complète', 1, 40000),
  ('2717c088-d012-4cc0-ab4d-e865a9632f6a', '5bc47a38-ca5a-445c-b61c-4245e8f766da', 0, 'Prestation complète', 1, 22000),
  ('df3a5e27-5886-487f-bd24-556a57144e41', '1753f417-94aa-4023-bcb8-7d4af39480f1', 0, 'Prestation complète', 1, 27000),
  ('d1e9ce86-65bf-48a2-ba07-42e321eb0a24', '05903eb6-1071-4d56-87ad-67c3a3a11014', 0, 'Show + initiation des invités', 1, 65000),
  ('7773110e-c0b0-42ee-85aa-5433fb06e5ec', '882466be-0bbe-402a-8a27-5f131a1a02dc', 0, 'Entrée des mariés (4 danseurs)', 1, 30000),
  ('b039df6f-19dc-43db-b996-aafac47e5589', '882466be-0bbe-402a-8a27-5f131a1a02dc', 1, 'Animation danse avec les invités (30 min)', 1, 25000),
  ('e90f5274-4d2a-4890-9cb4-8ab976c6d1b6', 'f085e09f-41e7-4987-a8cd-98da83261679', 0, 'Soirée DJ (6 h)', 1, 42000),
  ('f8d58aed-1270-4055-a5f4-70187137e493', 'f085e09f-41e7-4987-a8cd-98da83261679', 1, 'Jeux de lumière', 1, 5000),
  ('c68c4a62-ee09-46ca-b434-37e74d2e0890', 'd0933064-5e8a-475c-9891-d319db2bf466', 0, 'Prestation complète', 1, 15000),
  ('2cdd1613-7ea9-4ea7-9fbe-979e81ec4e8d', '1b1f879d-9bb2-4811-a35b-397877043483', 0, 'Plateau cocktail', 60, 1500),
  ('2e93baa8-605c-4dfc-95f7-210d5b88d50a', '1b1f879d-9bb2-4811-a35b-397877043483', 1, 'Service (2 serveurs)', 2, 12000),
  ('e371cea1-ca2e-45b1-9e7d-d21c61509f17', '50e37e12-f60a-4ece-b39a-3547a4857780', 0, 'Repas de baptême', 80, 1400),
  ('59f94c26-b31a-4af6-8625-fcfb3e454fc4', '50e37e12-f60a-4ece-b39a-3547a4857780', 1, 'Thiakry (dessert)', 80, 300),
  ('8d662d47-d707-4843-a768-7402b05b11e1', '3a482e83-ed3d-4ebb-bbc9-647e8aa5ccbd', 0, 'Buffet anniversaire', 40, 2500);

insert into public.bookings (id, quote_id, quote_request_id, client_id, provider_id, event_date, event_address, total_amount, deposit_amount, payment_mode, commission_rate, cancellation_policy, status, cancelled_by, cancel_reason, cancelled_at, created_at, updated_at) values
  ('4aa9e093-f101-4b5b-abdc-aca689b029cd', '5d7d0862-fc53-469e-af25-42071040be10', '8b409e39-bc40-4cad-b86f-087c15736caf', 'f65b126c-45fb-4c84-91de-17319b415bee', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date - 16, 'Salle des fêtes, Paris', 50000, 15000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '4989600 seconds', now() - interval '4989600 seconds'),
  ('4c608528-244f-4010-a4fc-1d35634cb04a', '7a628ca1-b6a3-4845-aca9-cd3c24635497', '2ba8c4ba-64b1-48a6-baea-7d4702972e08', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date - 48, 'Salle des fêtes, Paris', 55000, 16500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '7754400 seconds', now() - interval '7754400 seconds'),
  ('013e9921-e994-47d5-9d46-176469147a57', 'c58478a8-fdc3-4280-b15c-5c2d1e9b8a8a', '93480f8b-41d9-48b3-8319-ac7e45acd525', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date - 80, 'Salle des fêtes, Paris', 60000, 18000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '10519200 seconds', now() - interval '10519200 seconds'),
  ('953fdb8e-c52d-4e4a-ade3-1c7b02cac12c', '472a9d6f-d1a9-4f57-a458-a59a87910b09', 'a673242c-c444-42d4-9fe2-1b19dfbec6ce', '90dc4445-7cd1-4c65-8972-13780e0baccb', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date - 112, 'Salle des fêtes, Paris', 65000, 19500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '13284000 seconds', now() - interval '13284000 seconds'),
  ('ce06a9ef-55ce-4627-8f25-9382cc4230c9', '0e63cf0e-9b35-493a-85b2-6bd3be199b6c', 'f6d4e145-deca-4d69-aaab-8178fb90b5cb', '523f9ced-4418-400d-9985-38b8eef15a33', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date - 144, 'Salle des fêtes, Paris', 45000, 13500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '16048800 seconds', now() - interval '16048800 seconds'),
  ('06dc1cf4-3781-457c-85e1-37e17e8aacf6', '8fc648ed-f232-49e1-9ee6-4638344a9a13', '36f89566-1fd9-4822-9177-a713bfd8d244', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date - 176, 'Salle des fêtes, Paris', 50000, 15000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '18813600 seconds', now() - interval '18813600 seconds'),
  ('16a2556d-a153-4d31-b3fe-f96078fbbfd3', '80001074-90f5-416c-941c-dfd939d98736', '6a657687-12a0-47ff-b01d-e0da31ee9461', '5faffc6a-66aa-4c26-8070-45b743f90438', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date - 201, 'Salle des fêtes, Paris', 55000, 16500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '20973600 seconds', now() - interval '20973600 seconds'),
  ('6c7645fa-8a3e-4276-9bf1-576788c786c8', '4d39844b-b570-4ef3-a7c0-c1c6872c0825', '0b9303e8-8a2b-4c40-b1d4-1015dd1c578a', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date - 233, 'Salle des fêtes, Paris', 60000, 18000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '23738400 seconds', now() - interval '23738400 seconds'),
  ('d41590cb-ae2c-4fc3-877b-b71ecbdd2de5', 'e59a397a-d849-4ee6-8ea6-9a4f44166108', 'c07117e1-430c-4205-bc95-ccc4e2e42197', 'f65b126c-45fb-4c84-91de-17319b415bee', '2511a0e5-594f-40b9-84db-e7a071b3854b', current_date - 17, 'Salle des fêtes, Saint-Denis', 60000, 18000, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('df35545f-7a08-46bb-81c4-0412733d8cb9', 'e18222c8-8dad-4710-90ab-963506e9066a', '16c966d1-399d-49f9-8b51-c79ceed98207', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '2511a0e5-594f-40b9-84db-e7a071b3854b', current_date - 49, 'Salle des fêtes, Saint-Denis', 40000, 12000, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('76d3da7e-82d5-46ce-8ff5-514b0a31791c', 'eb31fd41-52f2-4ed5-88f5-90643df77277', '1b4dd418-6fad-45a4-82cb-168d968dec3a', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '2511a0e5-594f-40b9-84db-e7a071b3854b', current_date - 81, 'Salle des fêtes, Saint-Denis', 45000, 13500, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '10605600 seconds', now() - interval '10605600 seconds'),
  ('09cefb5d-f100-4335-971c-0ab0671baac3', '22281d02-0133-416e-badc-462f4bfdb7f0', '178e26c3-45f1-454f-8c92-8d1eaeba88fd', '90dc4445-7cd1-4c65-8972-13780e0baccb', '2511a0e5-594f-40b9-84db-e7a071b3854b', current_date - 113, 'Salle des fêtes, Saint-Denis', 50000, 15000, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '13370400 seconds', now() - interval '13370400 seconds'),
  ('bf42a424-25c6-4ef0-851f-8771cb436aa6', '0fb27433-5a5f-425b-978c-25a65667416d', '2e297652-62f1-45b2-a108-2d67c89a33c0', '523f9ced-4418-400d-9985-38b8eef15a33', '2511a0e5-594f-40b9-84db-e7a071b3854b', current_date - 145, 'Salle des fêtes, Saint-Denis', 55000, 16500, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '16135200 seconds', now() - interval '16135200 seconds'),
  ('28f7a243-ceb2-4187-8ddf-02767abd42fd', 'a5fd7614-a0df-4c7c-b190-b0e174609d96', 'f8657fdd-05b1-427d-92c8-65989b18f0c3', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '5e9871a4-357f-4a48-82d4-bf69ba832a06', current_date - 15, 'Salle des fêtes, Créteil', 55000, 16500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '4903200 seconds', now() - interval '4903200 seconds'),
  ('3f92f1d2-9889-482a-95e0-e2bf949cedc0', '8bde950d-0ab1-4431-9fae-7260625bb973', 'add928a4-856b-4858-8988-8039ff40b0a6', '5faffc6a-66aa-4c26-8070-45b743f90438', '5e9871a4-357f-4a48-82d4-bf69ba832a06', current_date - 47, 'Salle des fêtes, Créteil', 35000, 10500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '7668000 seconds', now() - interval '7668000 seconds'),
  ('2832e251-287d-4011-8063-f234badc3c07', '08db61ae-2e8c-454a-9992-957b071e5f4c', 'cdcbd8df-4bb9-4d03-a66a-a07aa73ad2b9', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '5e9871a4-357f-4a48-82d4-bf69ba832a06', current_date - 79, 'Salle des fêtes, Créteil', 40000, 12000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '10432800 seconds', now() - interval '10432800 seconds'),
  ('2cb74f98-eb55-4f5c-b0e0-c7456290a63a', 'ff933f0f-bf2c-4d27-bad5-0c827cb285e9', '656a5efe-27cb-4fb6-b27e-49b33e2ebf1c', 'f65b126c-45fb-4c84-91de-17319b415bee', '5e9871a4-357f-4a48-82d4-bf69ba832a06', current_date - 111, 'Salle des fêtes, Créteil', 45000, 13500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '13197600 seconds', now() - interval '13197600 seconds'),
  ('dd986bf7-b5a5-4b23-b77d-024a19669fd1', 'bfa2f640-513c-4218-a963-b98d64f78462', '1f4069a9-3edf-4a71-a25c-ed6422ff109f', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '5e9871a4-357f-4a48-82d4-bf69ba832a06', current_date - 143, 'Salle des fêtes, Créteil', 50000, 15000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '15962400 seconds', now() - interval '15962400 seconds'),
  ('889e4716-316c-4856-8271-ecc3a8921574', 'eebcd219-d182-4c3d-b1ea-6a9c5799ba8f', 'e3a0b090-d50d-42bc-aa12-f3353c0a5db2', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '5e9871a4-357f-4a48-82d4-bf69ba832a06', current_date - 175, 'Salle des fêtes, Créteil', 55000, 16500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '18727200 seconds', now() - interval '18727200 seconds'),
  ('439073fa-5135-4316-9c22-e04f2f7cd888', '8f539689-0504-42a1-83d5-81dc18ff07bf', '51b59950-e01c-46e8-9827-dbf5aa1f4672', '90dc4445-7cd1-4c65-8972-13780e0baccb', '38e84880-4679-4e7c-90d8-ea25cd312b42', current_date - 21, 'Salle des fêtes, Montreuil', 15000, 4500, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('ab2fbecb-d56e-45e3-b53d-07c672927fa5', 'e818f4f0-a3c7-4a2c-bb4e-d0cda9f15752', '8d555269-bd81-494d-9071-d6249113f95f', '523f9ced-4418-400d-9985-38b8eef15a33', '38e84880-4679-4e7c-90d8-ea25cd312b42', current_date - 46, 'Salle des fêtes, Montreuil', 20000, 6000, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('419a2da0-661e-46b8-b38b-1ad59130ec02', '46ab309b-e47b-4817-8516-475e7a99b5f5', 'f84212ea-67a0-4fc6-8258-8befc5360b38', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '38e84880-4679-4e7c-90d8-ea25cd312b42', current_date - 78, 'Salle des fêtes, Montreuil', 25000, 7500, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('a3284d79-5622-445d-be4c-d7844259172f', '8381c28a-ae07-41fa-998b-e7a75702eb18', '354a177b-3f69-47d3-9f08-6b660b38e095', '5faffc6a-66aa-4c26-8070-45b743f90438', '860b3a92-6ad5-441e-82f4-418f972f7fc0', current_date - 17, 'Salle des fêtes, Paris', 95000, 28500, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('4ee044a6-703b-4712-8cee-811becbe7cc4', 'f95d2615-c975-4105-8b4c-1fd8154fe4db', 'd8aa359c-6b46-4474-b90c-f6a1826f86be', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '860b3a92-6ad5-441e-82f4-418f972f7fc0', current_date - 49, 'Salle des fêtes, Paris', 100000, 30000, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('824d25c7-cb52-4c2f-a4e2-bca25ed43ee1', '9e3975bc-1095-4b40-820c-3a7912a50f1e', 'd98db7f5-e7f2-4a09-a72a-b8209381157b', 'f65b126c-45fb-4c84-91de-17319b415bee', '860b3a92-6ad5-441e-82f4-418f972f7fc0', current_date - 81, 'Salle des fêtes, Paris', 80000, 24000, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '10605600 seconds', now() - interval '10605600 seconds'),
  ('be5ad36c-03e8-4f84-91fd-08010ca4714e', 'd9c99f57-212f-498b-9eee-5abaa0fb6ef1', 'e549b456-e851-41c2-a10e-db3b4aa44434', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '860b3a92-6ad5-441e-82f4-418f972f7fc0', current_date - 113, 'Salle des fêtes, Paris', 85000, 25500, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '13370400 seconds', now() - interval '13370400 seconds'),
  ('0ebc9085-202f-4dd9-9d3e-54802876604b', 'c805e9f6-0f25-4f5e-ab02-03f35107fe14', '3a43d937-9dce-439f-8251-5242bb78ce91', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', current_date - 21, 'Salle des fêtes, Nanterre', 130000, 39000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('bb7342e2-a29e-418e-bca1-8807fba73590', 'd7b2fab1-6533-4c69-9ae0-a7a4fb094da7', '8962bcd8-0650-4c60-b0df-ff4d04a2d4fa', '90dc4445-7cd1-4c65-8972-13780e0baccb', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', current_date - 46, 'Salle des fêtes, Nanterre', 135000, 40500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('21c40e93-99d1-417b-84d0-b73e30657b8d', '1e3a2578-4aae-41d4-a296-ad75965e54da', '84de4f91-cb95-4425-b966-b05c5cee6ac7', '523f9ced-4418-400d-9985-38b8eef15a33', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', current_date - 78, 'Salle des fêtes, Nanterre', 140000, 42000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('5bbb4409-1fa9-45b1-9e49-b514fbdd74ff', '7728c67a-533b-4446-b3cb-1f174c9e6b48', 'def89307-d4db-4fe3-a888-eb9a00e66da1', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', current_date - 110, 'Salle des fêtes, Nanterre', 120000, 36000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '13111200 seconds', now() - interval '13111200 seconds'),
  ('b480a270-b5d7-4dfc-932b-10258ccfc492', 'dec8114b-2b03-4c53-b285-32ce8fb41265', 'ab8bb1e6-50a2-4d16-89e2-b1d38ed0ab84', '5faffc6a-66aa-4c26-8070-45b743f90438', 'f25027cf-3664-45c3-b0ce-46a2c2853149', current_date - 18, 'Salle des fêtes, Bobigny', 50000, 15000, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '5162400 seconds', now() - interval '5162400 seconds'),
  ('1312de1b-d424-4ea7-90e6-73565d782335', '75328020-cbb7-4b68-9fd9-507dae527ec2', '6b67fdc5-558f-4e5d-a316-8c38ca888f0b', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'f25027cf-3664-45c3-b0ce-46a2c2853149', current_date - 50, 'Salle des fêtes, Bobigny', 55000, 16500, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '7927200 seconds', now() - interval '7927200 seconds'),
  ('4fe9700a-4384-46ca-bbad-559f39e15858', 'd6c09ff9-a91b-4dcd-a1f3-344c5f7aa9ef', '1b0640ac-658c-40b8-984d-25d9aeb6a00e', 'f65b126c-45fb-4c84-91de-17319b415bee', 'f25027cf-3664-45c3-b0ce-46a2c2853149', current_date - 82, 'Salle des fêtes, Bobigny', 60000, 18000, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '10692000 seconds', now() - interval '10692000 seconds'),
  ('c5c4d395-67eb-4055-a4d4-3b90f82e521b', '82789726-d3ec-4642-911c-24e309e00f84', '07db2c0b-cac0-462f-bb84-b73e14a4ae65', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'f25027cf-3664-45c3-b0ce-46a2c2853149', current_date - 114, 'Salle des fêtes, Bobigny', 65000, 19500, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '13456800 seconds', now() - interval '13456800 seconds'),
  ('6aa1233c-a2a5-4890-9e36-5051f5837c5e', 'b5e57847-8968-481f-9439-376a7bf5d1a1', 'a03be13a-6fa9-4112-b355-8807d18f0748', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'f25027cf-3664-45c3-b0ce-46a2c2853149', current_date - 139, 'Salle des fêtes, Bobigny', 45000, 13500, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '15616800 seconds', now() - interval '15616800 seconds'),
  ('a6314cd7-6f57-43db-884c-767283d9dc31', 'f1f325ec-56e1-48f4-b842-3be929c6040e', 'ffd3bab9-1f9c-47d9-b0da-133ce46b45ef', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'f25027cf-3664-45c3-b0ce-46a2c2853149', current_date - 171, 'Salle des fêtes, Bobigny', 50000, 15000, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '18381600 seconds', now() - interval '18381600 seconds'),
  ('946d9776-162b-42ee-a897-ecab33e66b54', '4254e305-d38d-4e89-bd2e-31084597f30b', '9e459ae0-0355-4984-b58c-a22d33431ac2', '523f9ced-4418-400d-9985-38b8eef15a33', '7a4a6cd9-878d-4bad-8668-a814eace9daf', current_date - 17, 'Salle des fêtes, Vitry-sur-Seine', 120000, 36000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('a41aa831-1a66-4539-b2bb-7a0cdde7bae7', 'ef0b9562-2129-4bfe-aae5-0fdf18c8c850', '01cc452f-993e-4b7b-9b96-bca21509b149', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '7a4a6cd9-878d-4bad-8668-a814eace9daf', current_date - 49, 'Salle des fêtes, Vitry-sur-Seine', 125000, 37500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('eaa1d2f8-5076-40e4-b0a1-963d793cc21a', '555c6113-1bd6-492b-801e-2d964d870e4d', 'c90576ce-a20c-4b8e-83a2-811b4b9241ac', '5faffc6a-66aa-4c26-8070-45b743f90438', '7a4a6cd9-878d-4bad-8668-a814eace9daf', current_date - 81, 'Salle des fêtes, Vitry-sur-Seine', 130000, 39000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '10605600 seconds', now() - interval '10605600 seconds'),
  ('40f7d1cc-703f-4ba4-be08-6b519624922e', 'e7477853-318b-49cf-bf20-512edf72258d', '55953086-03d9-4412-b1b7-69dba48f6224', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '7a4a6cd9-878d-4bad-8668-a814eace9daf', current_date - 113, 'Salle des fêtes, Vitry-sur-Seine', 110000, 33000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '13370400 seconds', now() - interval '13370400 seconds'),
  ('dfca6665-3a2f-4ff9-84a6-56901a0fd62b', '80f6aca2-4e8c-4a32-ae92-af77aab3df90', '62e5c027-5ef0-492f-89ab-a562d9b8a641', 'f65b126c-45fb-4c84-91de-17319b415bee', '76484c88-19c6-41b4-a64d-ad6508ce674a', current_date - 21, 'Salle des fêtes, Argenteuil', 41000, 12300, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('66feac06-6384-4bb2-886a-07ab70921c24', '9ddc30e1-2537-4e79-95fe-5bacbed67617', '2f8e564c-9785-4c84-b6c5-f0c1ca21d82e', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '76484c88-19c6-41b4-a64d-ad6508ce674a', current_date - 46, 'Salle des fêtes, Argenteuil', 46000, 13800, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('744f3ba7-4683-4b4f-a81e-9172a5bb6041', 'e8fe1ce8-5b47-4a24-be3f-a45db90eac0a', 'ce60eae5-b3cc-4ad9-8207-3d404e0d1c2b', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '76484c88-19c6-41b4-a64d-ad6508ce674a', current_date - 78, 'Salle des fêtes, Argenteuil', 51000, 15300, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('9a4d7180-85fd-4e58-b2fd-2b255618bf62', '6aa441af-3753-4183-94c9-a54a22042c89', 'a77f7cda-e4d2-4016-80eb-c90fb55e99e8', '90dc4445-7cd1-4c65-8972-13780e0baccb', '76484c88-19c6-41b4-a64d-ad6508ce674a', current_date - 110, 'Salle des fêtes, Argenteuil', 56000, 16800, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '13111200 seconds', now() - interval '13111200 seconds'),
  ('c9674d59-0643-487d-be1b-d01448baf58f', '31dd734e-1365-4436-9fbe-8fc3588cbcec', '238ae6ab-690b-42e3-9a05-f08605310605', '523f9ced-4418-400d-9985-38b8eef15a33', '76484c88-19c6-41b4-a64d-ad6508ce674a', current_date - 142, 'Salle des fêtes, Argenteuil', 36000, 10800, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '15876000 seconds', now() - interval '15876000 seconds'),
  ('b8e8f85a-285e-45b6-9b7f-709f816153e8', 'b33fed2d-f14b-46fd-93fe-0f68cebdbb93', '88e3f600-f9bc-43b8-9854-03958a160562', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', current_date - 19, 'Salle des fêtes, Sarcelles', 13000, 3900, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('34f4622b-4c4b-4303-b0b8-8e56d133c005', 'a379b4b4-7105-4cd8-9af9-0a49d44ca8b6', 'b7fdd1d9-e9bf-415d-a315-c0447cb83b8f', '5faffc6a-66aa-4c26-8070-45b743f90438', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', current_date - 51, 'Salle des fêtes, Sarcelles', 18000, 5400, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('80a7f154-d5a0-48bc-a8dc-9ca96581d896', '70b3288b-def5-47e7-ab2b-a576219f29a5', 'd21c616e-4bef-4fea-b7f7-9a932c3ce04c', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', current_date - 83, 'Salle des fêtes, Sarcelles', 23000, 6900, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('6689104d-3f72-4071-adc8-91c8537cf473', '0913ddba-4e55-400a-b32d-85bfde898288', 'c8d43ecf-8218-4947-969d-d45aa1d106e9', 'f65b126c-45fb-4c84-91de-17319b415bee', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', current_date - 15, 'Salle des fêtes, Aubervilliers', 50000, 15000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '4903200 seconds', now() - interval '4903200 seconds'),
  ('b3af25d3-9e61-499f-9a11-9da6c25092cd', '7490244c-6a77-4c94-a1de-5579b34624ee', '79bb9cf5-96a1-4cad-899d-245033aefa7b', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', current_date - 47, 'Salle des fêtes, Aubervilliers', 30000, 9000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '7668000 seconds', now() - interval '7668000 seconds'),
  ('4d5e5a22-e8e4-47c2-bd61-be2f8d924cd0', '1362b8e5-84fc-4729-ab1e-3ad8373168eb', '78d81a9c-d5aa-4d48-82ff-3911229d6bbe', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', current_date - 79, 'Salle des fêtes, Aubervilliers', 35000, 10500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '10432800 seconds', now() - interval '10432800 seconds'),
  ('6a43de61-e885-4009-8b7b-0864a1b4e357', '9a96fe86-c60b-41e2-8ad4-1ef38db3aee4', 'da71be37-1c3a-48b3-ad15-5f325ba6b391', '90dc4445-7cd1-4c65-8972-13780e0baccb', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', current_date - 111, 'Salle des fêtes, Aubervilliers', 40000, 12000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '13197600 seconds', now() - interval '13197600 seconds'),
  ('b565ca68-6bd9-4a74-9331-0e359bed194a', 'a7e78e27-b8d2-41bf-bec0-75bac2dcf301', '85779956-3f12-48a6-8d60-d56bead22934', '523f9ced-4418-400d-9985-38b8eef15a33', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', current_date - 143, 'Salle des fêtes, Aubervilliers', 45000, 13500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '15962400 seconds', now() - interval '15962400 seconds'),
  ('370bef2f-3ffb-4dd3-bd5a-848204e299c9', 'cde5c400-a17b-4708-9b20-ebcd733a5222', '2d833769-b92b-4d69-8312-9dd43141de5f', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', current_date - 175, 'Salle des fêtes, Aubervilliers', 50000, 15000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '18727200 seconds', now() - interval '18727200 seconds'),
  ('fe4520ce-6833-45c6-9c18-0d7b3b6b2a2c', 'fcff9fd9-6272-466d-a3a7-9cdc65dc884f', 'f1e37e50-9ea5-42d4-b7f3-f8e54a4d2b72', '5faffc6a-66aa-4c26-8070-45b743f90438', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', current_date - 207, 'Salle des fêtes, Aubervilliers', 30000, 9000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '21492000 seconds', now() - interval '21492000 seconds'),
  ('7fa79aad-be13-4f4d-a233-ea60b19c28d3', 'ec814ada-0ae4-4266-b95e-02a79e82e6a8', 'd577fc7b-ed01-47ff-b5af-5c16ab66c595', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'ab015584-2535-4d9c-93b1-d5890957ab26', current_date - 15, 'Salle des fêtes, Paris', 35000, 10500, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '4903200 seconds', now() - interval '4903200 seconds'),
  ('6fe16234-e0af-4ce8-b416-28e1b72b15f6', '688cb4ab-e80b-4273-a4e8-625eee5552c5', '986ff7ea-fa3a-4822-a076-3e5f6563f038', 'f65b126c-45fb-4c84-91de-17319b415bee', 'ab015584-2535-4d9c-93b1-d5890957ab26', current_date - 47, 'Salle des fêtes, Paris', 40000, 12000, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '7668000 seconds', now() - interval '7668000 seconds'),
  ('3d1ad60b-d355-4037-b5b0-a81e047d96e5', 'b44043d4-c390-44ec-a34d-e32182a36b56', '06a84d9d-1d6d-4205-b2bf-5f88a95bbe83', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'ab015584-2535-4d9c-93b1-d5890957ab26', current_date - 79, 'Salle des fêtes, Paris', 45000, 13500, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '10432800 seconds', now() - interval '10432800 seconds'),
  ('d57b8b3a-ea38-411a-8a26-4867c167efc8', '9a2162cd-24cd-4d61-916b-a4a0709e8733', 'bc1bf664-648c-4c40-add3-6a690d837e66', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', current_date - 18, 'Salle des fêtes, Champigny-sur-Marne', 110000, 33000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '5162400 seconds', now() - interval '5162400 seconds'),
  ('0fb02b9e-2cb9-4b2a-84eb-e413a12bf2bc', '2c0c7a0d-7038-44b5-8220-de9002899e73', 'cc8ccf74-eaf4-490c-a95a-9b39593d44b6', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', current_date - 50, 'Salle des fêtes, Champigny-sur-Marne', 90000, 27000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '7927200 seconds', now() - interval '7927200 seconds'),
  ('1f4b50ff-62e2-4487-a392-1ddaedc1a4d9', '462b5b14-a4fd-4070-bb82-f351148e8296', 'dc5307ed-e027-4481-b29a-809853ae5793', '523f9ced-4418-400d-9985-38b8eef15a33', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', current_date - 82, 'Salle des fêtes, Champigny-sur-Marne', 95000, 28500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '10692000 seconds', now() - interval '10692000 seconds'),
  ('cb8acdc4-7f85-425c-9356-581935f89546', '9fc1240f-f940-483b-a599-19721ce06ae9', '5af08e0e-5e0c-435a-9250-64b3dd7d58ec', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '410605ff-5a43-4c0b-b47b-0c72d46ae439', current_date - 21, 'Salle des fêtes, Paris', 60000, 18000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('d692a37d-bcad-4311-9e1f-be78f1d41863', 'a90946ae-020d-484e-85e4-8faba74c444c', '93b75c6f-4729-4277-863c-bb7aa6f4c889', '5faffc6a-66aa-4c26-8070-45b743f90438', '410605ff-5a43-4c0b-b47b-0c72d46ae439', current_date - 46, 'Salle des fêtes, Paris', 65000, 19500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('f399d272-1705-49ce-ae5e-ba47a7782be0', '8b5fe241-a7b5-4191-bb96-5814de255777', '121137a8-7ab7-44a0-a29d-318d3dff480a', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '410605ff-5a43-4c0b-b47b-0c72d46ae439', current_date - 78, 'Salle des fêtes, Paris', 70000, 21000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('9a362663-0e38-49bb-b68d-e97eb7b4339d', '81b007c8-6a8d-40dc-b077-b325a716eb6a', 'c6ef4ba1-3ffc-4c65-ab23-e29c43c71217', 'f65b126c-45fb-4c84-91de-17319b415bee', '410605ff-5a43-4c0b-b47b-0c72d46ae439', current_date - 110, 'Salle des fêtes, Paris', 50000, 15000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '13111200 seconds', now() - interval '13111200 seconds'),
  ('7c8cea38-b9f6-41f0-b095-d46d0b27d95a', 'afe05933-4dea-4307-ae33-1656f695266d', 'aa09c762-a9f6-4fbe-80da-48672fa47b90', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '2246b6df-2d9b-4fe3-81ae-6d0a68fca219', current_date - 18, 'Salle des fêtes, Boulogne-Billancourt', 155000, 46500, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '5162400 seconds', now() - interval '5162400 seconds'),
  ('3605bf71-8530-4635-abe3-457c6fd2d227', 'c2560202-17c1-49aa-98f9-f89fec2b9cf0', '105a9313-a4a3-4ceb-ac64-a81e6462c18d', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '2246b6df-2d9b-4fe3-81ae-6d0a68fca219', current_date - 50, 'Salle des fêtes, Boulogne-Billancourt', 160000, 48000, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '7927200 seconds', now() - interval '7927200 seconds'),
  ('2658aeb6-e4a2-4f52-beab-b35bc5d18294', 'a54dd025-b591-4b1d-ab43-19c8c91c802b', 'acf157ec-dfad-4cb4-aaca-28e140a1b74e', '90dc4445-7cd1-4c65-8972-13780e0baccb', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', current_date - 20, 'Salle des fêtes, Évry-Courcouronnes', 21000, 6300, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '5335200 seconds', now() - interval '5335200 seconds'),
  ('381c6417-3fb9-446f-969f-eee215c4f371', '067b3b8c-c58d-4d78-a657-24a945313c2e', 'fd531505-5c59-4249-98e7-ea605c73a64b', '523f9ced-4418-400d-9985-38b8eef15a33', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', current_date - 52, 'Salle des fêtes, Évry-Courcouronnes', 26000, 7800, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '8100000 seconds', now() - interval '8100000 seconds'),
  ('f874278d-fe36-4d45-bfb3-a908e5680bb3', '43487e1e-49a6-47da-aa3b-241bbe4d857c', '01a9629b-624f-4e87-869c-96ee91756935', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', current_date - 77, 'Salle des fêtes, Évry-Courcouronnes', 6000, 1800, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '10260000 seconds', now() - interval '10260000 seconds'),
  ('12930894-4556-4780-bac7-b3e9f76cefd6', '52e3a37f-32c4-46f7-822f-5fa20ae33799', '3e7ff48a-2c26-452a-b60e-f5376dde9e58', '5faffc6a-66aa-4c26-8070-45b743f90438', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', current_date - 109, 'Salle des fêtes, Évry-Courcouronnes', 11000, 3300, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '13024800 seconds', now() - interval '13024800 seconds'),
  ('6c28d18f-55f0-45cb-96be-af6affbed829', 'ff232044-d68e-4d8c-af49-ab01531a2806', '4a51c889-bc1a-4d11-9d7a-a16c2fdabaff', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', current_date - 141, 'Salle des fêtes, Évry-Courcouronnes', 16000, 4800, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '15789600 seconds', now() - interval '15789600 seconds'),
  ('7570f42e-43e6-4b9e-93a1-9ce38a2ab18c', '0a2af5fd-cbc2-4901-ba8a-f7800ef5ab23', 'a31726f0-7ef2-4c5c-85bb-ea1dc0cd0a92', 'f65b126c-45fb-4c84-91de-17319b415bee', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', current_date - 18, 'Salle des fêtes, Cergy', 22000, 6600, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '5162400 seconds', now() - interval '5162400 seconds'),
  ('57c78fc1-39c5-4ee1-a478-ac4cc103c4b7', '273224f2-9590-443e-b96f-834fc499bea0', '94c7d157-0da5-43bb-9c45-eb0ab7d72231', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', current_date - 50, 'Salle des fêtes, Cergy', 27000, 8100, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '7927200 seconds', now() - interval '7927200 seconds'),
  ('4e17b548-d888-466c-a25e-c87d89f558aa', 'cdce78e3-903d-416b-9289-aac6d4d5c65d', '83041bf6-1672-43ce-a73a-d58367e3b154', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', current_date - 82, 'Salle des fêtes, Cergy', 7000, 2100, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '10692000 seconds', now() - interval '10692000 seconds'),
  ('7c4806b3-193c-4457-b50a-aaced97393ad', 'b0253cb8-6651-4920-90d7-bdd528496c1a', 'b45b5815-849d-4035-9b7a-55282c2b981b', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', current_date - 114, 'Salle des fêtes, Cergy', 12000, 3600, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '13456800 seconds', now() - interval '13456800 seconds'),
  ('8ebdaf82-e2c8-4e3a-b650-9717cf0a0a30', '699e11f1-2b96-40e5-9b99-7a848cf464e7', '5937a7bc-b963-4bf0-a275-50092980c25e', '523f9ced-4418-400d-9985-38b8eef15a33', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', current_date - 139, 'Salle des fêtes, Cergy', 17000, 5100, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '15616800 seconds', now() - interval '15616800 seconds'),
  ('71b57da5-776b-47ed-9691-6dd0abfaed6b', '59f10136-4852-4e82-b07b-54d3e2f31554', 'f6e193a3-3f26-4e6f-b2a7-eb3659c6625d', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', current_date - 171, 'Salle des fêtes, Cergy', 22000, 6600, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '18381600 seconds', now() - interval '18381600 seconds'),
  ('d2e2e90c-b673-4888-8ff3-8291280fa96e', '6bb4b697-fdcf-405f-8f21-8e9a32e68631', '50453fb2-e40f-4952-baa9-cb7f498a5aa0', '5faffc6a-66aa-4c26-8070-45b743f90438', '7758d9dd-389c-4239-8716-47d80affc103', current_date - 17, 'Salle des fêtes, Massy', 55000, 16500, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('95381110-b225-48f8-8172-1e95a83afcb2', '56135d47-0c7c-46a3-97b2-15b21c23b6a1', '000dfc3a-1b99-4d86-b471-882f31612248', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '7758d9dd-389c-4239-8716-47d80affc103', current_date - 49, 'Salle des fêtes, Massy', 35000, 10500, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('d0d7ca29-a229-469d-8c33-db448f2faf9f', '22a67c26-8844-43d6-b7fd-8bebaa0df484', '67ad470b-f362-4593-9121-67a67476c965', 'f65b126c-45fb-4c84-91de-17319b415bee', '7758d9dd-389c-4239-8716-47d80affc103', current_date - 81, 'Salle des fêtes, Massy', 40000, 12000, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '10605600 seconds', now() - interval '10605600 seconds'),
  ('3bc48aaa-9d3c-4556-aa09-e40fc351c178', 'e282c805-8d31-451d-b439-dad0e5c5d80b', 'fe17b5e0-9415-44a8-8a40-d835931535c2', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '7758d9dd-389c-4239-8716-47d80affc103', current_date - 113, 'Salle des fêtes, Massy', 45000, 13500, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '13370400 seconds', now() - interval '13370400 seconds'),
  ('78cc8f3b-2175-4823-8324-0b86095496d5', '92210aec-9d2d-4778-ad9b-ef91c9f3e90e', '5fa5d5b9-7179-470d-828a-d264443d60ef', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '7f021bfe-27a0-4742-863e-951b96d86b5c', current_date - 21, 'Salle des fêtes, Pantin', 24000, 7200, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('1c2cad5c-4fef-41c4-9fe4-0bc1808b3cfe', '7ef5f64b-0261-4cef-a04c-12962fe1f765', '0b5dcce6-9c4a-4f82-9327-d77beea2c684', '90dc4445-7cd1-4c65-8972-13780e0baccb', '7f021bfe-27a0-4742-863e-951b96d86b5c', current_date - 46, 'Salle des fêtes, Pantin', 29000, 8700, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('1d102fb5-6c36-4019-ab25-5840919ccbbb', '1756ab7a-a74a-47d2-8b12-f4dfeccc5048', '3ecaae07-51c7-415f-b46a-4e8260b888a1', '523f9ced-4418-400d-9985-38b8eef15a33', '7f021bfe-27a0-4742-863e-951b96d86b5c', current_date - 78, 'Salle des fêtes, Pantin', 9000, 2700, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('28cc2c16-bc42-4952-9ad5-84db48bffa74', '76ee84f9-573d-4e99-adaf-5454ffa88eef', '7ad85bac-1f3f-4234-ab25-f2e10e88bb0e', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', current_date - 17, 'Salle des fêtes, Ivry-sur-Seine', 105000, 31500, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('7dc650f7-1759-4e6f-b2c9-c062b99484d1', '15606520-3af7-4044-a290-af654e8063c2', 'cb3a18c5-9beb-47c9-9943-b4602a5aaa0b', '5faffc6a-66aa-4c26-8070-45b743f90438', '44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', current_date - 49, 'Salle des fêtes, Ivry-sur-Seine', 110000, 33000, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('cce53498-9196-4bf0-8cbf-a5ed02be8b3a', '78e70f6f-d0e0-423b-b467-1c6a3046fa49', '77f0cb22-e988-453e-8136-1267fd8b7f50', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', current_date - 19, 'Salle des fêtes, Noisy-le-Grand', 87000, 26100, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('c860c751-5cd0-4035-880d-16fc5b0a2107', '4020410e-d9ad-424e-b14a-09e366cf8aac', 'de4196d3-e435-426b-acc0-721e3249c54d', 'f65b126c-45fb-4c84-91de-17319b415bee', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', current_date - 51, 'Salle des fêtes, Noisy-le-Grand', 92000, 27600, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('227b0ac7-d4a4-4df3-8145-edbaff0223e1', 'c8d06390-17be-4da8-8e3e-416dc55c8f72', '1838cc49-cd62-4be1-a588-a4f4fdc1bebf', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', current_date - 83, 'Salle des fêtes, Noisy-le-Grand', 72000, 21600, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('ef0e29a6-f77c-4de6-8d59-96f38cec61c4', '04701ca9-f522-400d-898b-b27cac51425f', '70fe2ab0-6c26-436c-9605-7a058eb40e52', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', current_date - 108, 'Salle des fêtes, Noisy-le-Grand', 77000, 23100, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '12938400 seconds', now() - interval '12938400 seconds'),
  ('aeea7585-4f0b-41ed-ada3-b2d8c8a4454b', '6f5cdd2a-9f42-4686-8c07-2747e0735438', 'cf90665b-acd9-4157-b303-b5365f5c6cf5', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', current_date - 140, 'Salle des fêtes, Noisy-le-Grand', 82000, 24600, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '15703200 seconds', now() - interval '15703200 seconds'),
  ('5e88b86c-8e14-4288-a463-cd79acd2564e', 'ac64e1bb-770a-4e93-9436-567e26762995', '0c66f84a-7665-4b3a-bb05-957f3bc5a218', '523f9ced-4418-400d-9985-38b8eef15a33', '7dfb6037-37bf-4627-8b6a-c772738e32b1', current_date - 17, 'Salle des fêtes, Meaux', 45000, 13500, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '5076000 seconds', now() - interval '5076000 seconds'),
  ('4b5da3cb-a56b-4d3f-a76d-da5e12c064a5', '4fc4ffdc-a2e8-4b34-b0fe-c5199daccfbe', '82425bd5-91d4-4a45-bc40-bd70fa129bdb', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '7dfb6037-37bf-4627-8b6a-c772738e32b1', current_date - 49, 'Salle des fêtes, Meaux', 50000, 15000, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '7840800 seconds', now() - interval '7840800 seconds'),
  ('e3be58fa-b2a3-4d62-bbe3-7aa7cfaabd88', '50a88235-1f94-40c9-bbc8-2b78aebe5e7b', '271eab7c-d8f3-4480-aa44-3a31f767c61e', '5faffc6a-66aa-4c26-8070-45b743f90438', '7dfb6037-37bf-4627-8b6a-c772738e32b1', current_date - 81, 'Salle des fêtes, Meaux', 30000, 9000, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '10605600 seconds', now() - interval '10605600 seconds'),
  ('43563279-7195-42a9-a62d-14dce286fc2f', '5c647e96-1ff3-4882-a294-511365e18d34', '62aed517-e98d-42cb-a6e8-b6d285be25f1', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '7dfb6037-37bf-4627-8b6a-c772738e32b1', current_date - 113, 'Salle des fêtes, Meaux', 35000, 10500, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '13370400 seconds', now() - interval '13370400 seconds'),
  ('e1c812a0-570f-4814-9da6-63cd315ed102', 'b15ea377-d56f-4a5f-813a-8adad6b61791', '50eb1fb6-d783-489e-b51a-040b35cab514', 'f65b126c-45fb-4c84-91de-17319b415bee', '496974f6-bfbb-4666-8226-81b3c673ecd4', current_date - 21, 'Salle des fêtes, Paris', 100000, 30000, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '5421600 seconds', now() - interval '5421600 seconds'),
  ('454ebcef-2d90-4fcb-af17-b6c213256789', '007d8718-3df1-4320-82f0-ba151fe01dfa', '60983071-2d92-45a9-9dd6-6b6cdfcc04a7', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '496974f6-bfbb-4666-8226-81b3c673ecd4', current_date - 46, 'Salle des fêtes, Paris', 105000, 31500, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '7581600 seconds', now() - interval '7581600 seconds'),
  ('0c87ee8e-1b87-459e-8dd5-3fbb49adf7ec', 'fbf919d1-0337-4ae5-8db2-76c4782bb3c7', 'a71f5b38-130c-4b14-8617-b41d7b210bda', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '496974f6-bfbb-4666-8226-81b3c673ecd4', current_date - 78, 'Salle des fêtes, Paris', 110000, 33000, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '10346400 seconds', now() - interval '10346400 seconds'),
  ('ed4bb943-2be2-481b-9a2e-52365a9932bd', '2a0b9f9a-303a-4816-a15e-5b4ff11bf8a8', 'ec83e2b9-b66f-413d-9ceb-103c67ff21af', '90dc4445-7cd1-4c65-8972-13780e0baccb', '496974f6-bfbb-4666-8226-81b3c673ecd4', current_date - 110, 'Salle des fêtes, Paris', 90000, 27000, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '13111200 seconds', now() - interval '13111200 seconds'),
  ('03e708d2-d2b5-472e-a230-327f7478dd80', 'a617096b-b473-4ae3-ba78-82c640ee64c5', '8af5c2e0-3629-4718-a19d-9f2db6d6f682', '523f9ced-4418-400d-9985-38b8eef15a33', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', current_date - 18, 'Salle des fêtes, Bondy', 35000, 10500, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '5162400 seconds', now() - interval '5162400 seconds'),
  ('ec86f951-2475-4495-8cb3-41f49ab82bc7', '0b7018c0-4523-4bb8-b8c6-95d5c5d36422', 'f48b540b-fc77-4bc3-a795-b43e98388a25', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', current_date - 50, 'Salle des fêtes, Bondy', 40000, 12000, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '7927200 seconds', now() - interval '7927200 seconds'),
  ('f10b6698-5f2f-4cd0-bd30-1705426c95fa', '3a89f499-3527-495d-8388-5284b8759a4f', '8cec093a-d889-4e76-9f66-85075522e308', '5faffc6a-66aa-4c26-8070-45b743f90438', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', current_date - 82, 'Salle des fêtes, Bondy', 45000, 13500, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '10692000 seconds', now() - interval '10692000 seconds'),
  ('a3896b5f-90ae-42e7-8e13-53d253197c79', 'd8215346-4f40-4c12-9229-fc1be04cc0e4', '581825c5-ea5b-48b9-8f27-89384e1c6acb', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', current_date - 114, 'Salle des fêtes, Bondy', 50000, 15000, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '13456800 seconds', now() - interval '13456800 seconds'),
  ('3b27f17e-000e-4b0a-9c44-a10bea0d68dc', 'e571e2e7-aa57-412f-aa1e-37a215760501', '07b668ac-206b-4464-845e-22d9324a7bce', 'f65b126c-45fb-4c84-91de-17319b415bee', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', current_date - 139, 'Salle des fêtes, Bondy', 30000, 9000, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '15616800 seconds', now() - interval '15616800 seconds'),
  ('ce23125d-dc33-49f1-a36b-5a7046f79a83', 'b21a790c-e2ed-4484-9738-830105df36ee', 'cba8bb07-f6af-440f-9499-e89a847a4961', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', current_date - 16, 'Salle des fêtes, Montreuil', 53000, 15900, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '4989600 seconds', now() - interval '4989600 seconds'),
  ('8396bb24-7261-423c-916e-d731ab1f5a66', '50ed0da5-ff34-42d9-a279-cf8089ca7aeb', '983bd9e6-13b0-4472-b5f3-aed312648744', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', current_date - 48, 'Salle des fêtes, Montreuil', 58000, 17400, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '7754400 seconds', now() - interval '7754400 seconds'),
  ('9cf2c13b-e90d-4c83-ae22-fdee4902a195', '6df53f82-81a3-468e-81dd-0307acd997b0', '21b45c61-37df-43d5-a111-d484356fd697', '90dc4445-7cd1-4c65-8972-13780e0baccb', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', current_date - 80, 'Salle des fêtes, Montreuil', 63000, 18900, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '10519200 seconds', now() - interval '10519200 seconds'),
  ('5feabcaa-c51f-4f36-9d95-5c3702ffcc38', '5b7f96b3-78d6-467b-8a0c-323eb743212d', '6cd64868-729a-4c10-9650-17d52fa80c8a', '523f9ced-4418-400d-9985-38b8eef15a33', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', current_date - 19, 'Salle des fêtes, Paris', 85000, 25500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('9d0a22fc-e217-4100-9250-8fe1437454de', 'b00f5a29-feae-4ab1-a385-30146cff3d1f', 'e4f23aea-8b2f-4c22-b40b-097748c9e6f8', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', current_date - 51, 'Salle des fêtes, Paris', 65000, 19500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('f82dd355-9af8-46c5-806e-5160461f2a9b', '746fa110-94dc-42fc-9866-8b25860a8a32', '21fa3f7b-7df6-4bff-8498-ab2e8eccbc55', '5faffc6a-66aa-4c26-8070-45b743f90438', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', current_date - 83, 'Salle des fêtes, Paris', 70000, 21000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('c6d69736-e0a8-451e-ba52-747b81d743d4', '58041f3b-b329-43a7-9621-ee56e7242455', '3e65c150-2f9b-46d4-83b7-fe5d2db32232', '14c72e08-5d82-471c-a037-b54d4b29bb4a', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', current_date - 108, 'Salle des fêtes, Paris', 75000, 22500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '12938400 seconds', now() - interval '12938400 seconds'),
  ('d89a4c97-f2b1-4f4b-9b94-eb82d1cab4b1', '1afc1aaa-2289-4bca-80e8-d09fa1214ef8', '7a057a69-4a20-4169-9b76-b5ac14a7d51f', 'f65b126c-45fb-4c84-91de-17319b415bee', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', current_date - 16, 'Salle des fêtes, Saint-Denis', 33000, 9900, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '4989600 seconds', now() - interval '4989600 seconds'),
  ('e6e9a230-754a-4fec-b16b-7535dac09d12', 'fc47bfb5-46f0-4555-aa0f-b6906f6c593b', 'd1f9dc56-d008-4ca6-a536-e9c3ce381ff4', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', current_date - 48, 'Salle des fêtes, Saint-Denis', 38000, 11400, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '7754400 seconds', now() - interval '7754400 seconds'),
  ('8e2443c9-d686-4861-a9b5-6f6449ce4d7f', 'fb643d5c-81aa-4d90-a371-cb515e5aca7e', '26f40137-ad2f-4cb3-9a41-ff4a3f0caa51', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', current_date - 80, 'Salle des fêtes, Saint-Denis', 18000, 5400, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '10519200 seconds', now() - interval '10519200 seconds'),
  ('82526fca-7f89-47ba-9b9c-252f87d230d8', '5cfde0f7-4e5c-48db-8d87-f17297641251', 'c55a5d9c-669f-4148-a071-64490603627e', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'e58e232e-8a11-46da-a7a9-fb13007b798c', current_date - 19, 'Salle des fêtes, Rungis', 50000, 15000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('457bdddb-b5fd-4dd7-b84c-04a6ab68fbb5', '0803bc16-f530-47ee-add3-67ab268f87f4', 'c63ddff5-2796-40ad-9976-69681714f13b', '523f9ced-4418-400d-9985-38b8eef15a33', 'e58e232e-8a11-46da-a7a9-fb13007b798c', current_date - 51, 'Salle des fêtes, Rungis', 55000, 16500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('6c08b644-5335-4208-90e1-0239f1fe5686', 'a7985751-f96b-4a39-b7f6-f50c38d9ae87', '88ee8712-92f4-46fa-b8a5-dfbfba42f840', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'e58e232e-8a11-46da-a7a9-fb13007b798c', current_date - 83, 'Salle des fêtes, Rungis', 60000, 18000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('77108bfd-142c-416d-9a20-e798add9d9a3', 'ac1cc498-2f7b-45e4-b5dd-113de08e18ba', '72533783-c968-4d17-b0a3-ff76a0634d7d', '5faffc6a-66aa-4c26-8070-45b743f90438', '5c8efc6d-f2fa-4695-84a0-af403b49d953', current_date - 15, 'Salle des fêtes, Évry-Courcouronnes', 23500, 7050, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '4903200 seconds', now() - interval '4903200 seconds'),
  ('08fba33d-596e-4c91-ac0b-fed83fc4f0e3', '949d5a68-c61e-4ca0-830f-c3cd79bca6ca', '155681cf-a99f-4257-8438-cfba8536fda9', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '5c8efc6d-f2fa-4695-84a0-af403b49d953', current_date - 47, 'Salle des fêtes, Évry-Courcouronnes', 3500, 1050, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '7668000 seconds', now() - interval '7668000 seconds'),
  ('fdf3cd84-1c46-4bdc-a2cc-197983e96dc6', '497b6e61-8b64-4465-8b96-74dc7f8470d7', '1e9ea46e-732b-4c3a-904c-78f30fa2d70c', 'f65b126c-45fb-4c84-91de-17319b415bee', '5c8efc6d-f2fa-4695-84a0-af403b49d953', current_date - 79, 'Salle des fêtes, Évry-Courcouronnes', 8500, 2550, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '10432800 seconds', now() - interval '10432800 seconds'),
  ('51b450bf-ffa3-4e07-bfae-39ba3bb27d59', '2c95ea22-f55e-47be-a14c-daa76b61da50', 'a1a1d7cd-ca28-4ce1-b096-94d86ae03133', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '5c8efc6d-f2fa-4695-84a0-af403b49d953', current_date - 111, 'Salle des fêtes, Évry-Courcouronnes', 13500, 4050, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '13197600 seconds', now() - interval '13197600 seconds'),
  ('42192b5e-c97a-44aa-8bc1-e2f3ef1ccb3c', '92e6b5d3-f00b-44eb-8cd7-3a5ea020204d', 'bbc0b8d4-68eb-446c-a756-af797ce51556', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'cd487680-935b-4f20-b4eb-b2653c4ea602', current_date - 19, 'Salle des fêtes, Paris', 155000, 46500, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('686ebf31-21f1-4fb5-a495-60dcbdc3aaa7', '4f18f234-365c-410c-89cd-2d7994faa376', '2575b6f3-e653-43cb-aa60-bc5e5eebb92d', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'cd487680-935b-4f20-b4eb-b2653c4ea602', current_date - 51, 'Salle des fêtes, Paris', 160000, 48000, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('aef5e9f8-56b7-4b70-9c0e-afcd5918b1da', '5edf2aad-2b8f-4c81-930d-12d88f6bb653', '37eb5fc2-d449-499e-bed6-5ca754822fb0', '523f9ced-4418-400d-9985-38b8eef15a33', 'cd487680-935b-4f20-b4eb-b2653c4ea602', current_date - 83, 'Salle des fêtes, Paris', 140000, 42000, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('cc9f2623-aaf9-433b-a5d6-265e05a50c1d', 'dd7cb0ce-a974-4b5a-b2c2-f6f3193ab7ac', '00f54001-8e99-4b45-a91f-f6dc467bea37', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'cd487680-935b-4f20-b4eb-b2653c4ea602', current_date - 108, 'Salle des fêtes, Paris', 145000, 43500, 'offline', 0, 'strict', 'completed', null, null, null, now() - interval '12938400 seconds', now() - interval '12938400 seconds'),
  ('2602d232-b3c6-434e-ba4b-c6a7f5690460', '16437f2f-9291-4a77-a6af-4dbae2b22749', 'f7456588-d5b9-4580-a099-45cd0f6d7e2a', '5faffc6a-66aa-4c26-8070-45b743f90438', '19686455-8019-486d-81cd-8e100bc42ddb', current_date - 16, 'Salle des fêtes, Argenteuil', 49000, 14700, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '4989600 seconds', now() - interval '4989600 seconds'),
  ('8a18ea95-3157-4f99-9259-68a0d80a41db', 'b2bcd4e0-9feb-4728-aa57-a07500eb90c2', 'af680327-5e2d-413f-b20a-98c2bd1e9d01', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '19686455-8019-486d-81cd-8e100bc42ddb', current_date - 48, 'Salle des fêtes, Argenteuil', 54000, 16200, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '7754400 seconds', now() - interval '7754400 seconds'),
  ('2ef53a3c-1510-4144-a43b-a721d55f6c1e', '144af4b9-7d4f-498d-a2a1-9aa4b213bbef', 'a2177386-6b66-4162-90c8-21bb87f558e4', 'f65b126c-45fb-4c84-91de-17319b415bee', '19686455-8019-486d-81cd-8e100bc42ddb', current_date - 80, 'Salle des fêtes, Argenteuil', 59000, 17700, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '10519200 seconds', now() - interval '10519200 seconds'),
  ('30ae208e-e4e8-49f6-b1dc-03e3895c02ac', 'fe82e0ff-590d-4bbb-86ff-7f12cb913259', '25ba9a78-0fe8-405c-8465-0095909ffeda', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', current_date - 19, 'Salle des fêtes, Bobigny', 18000, 5400, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('6974eeef-08d6-4743-b4f9-166a52d37249', 'eee7bb9e-61da-4bce-9530-cc4b7efb803c', 'df336fb1-4d10-4111-8f26-bd44f54af7a7', 'd7525013-5fc7-4887-92b8-5c6eee2342ed', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', current_date - 51, 'Salle des fêtes, Bobigny', 23000, 6900, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('a24a61f4-4288-4298-9902-1ae9051bee76', 'b5ca337d-d005-4835-9c57-85b0cfa3a5e3', '9cc782b2-bd1c-492a-acfc-c60f2cf05160', '90dc4445-7cd1-4c65-8972-13780e0baccb', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', current_date - 83, 'Salle des fêtes, Bobigny', 28000, 8400, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '10778400 seconds', now() - interval '10778400 seconds'),
  ('b2109a6d-c2ce-4cbd-9dee-1008ff8d0153', 'aac25dc4-04cb-43f0-8a5b-027113c822c6', '4363d6a3-f344-4287-8616-ed863d2c591d', '523f9ced-4418-400d-9985-38b8eef15a33', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', current_date - 108, 'Salle des fêtes, Bobigny', 33000, 9900, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '12938400 seconds', now() - interval '12938400 seconds'),
  ('7fc759e2-200e-4ff2-948a-fe17db832550', '796db663-adb7-4687-931a-7d769583c11d', '74b87e04-4a58-4ff0-a2d6-edc1bb70bac6', '50bfdf06-fdfd-44e6-a03f-67a37e535664', '8750be94-5bf2-40f4-aa70-d3815e701036', current_date - 16, 'Salle des fêtes, Torcy', 55000, 16500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '4989600 seconds', now() - interval '4989600 seconds'),
  ('e6182593-030e-4f8f-9345-11ce10416b4d', 'd2d16272-778e-4d2a-9b1c-5dbf8547b960', '7fc053bd-1593-4435-ae18-3a40774c3de3', '5faffc6a-66aa-4c26-8070-45b743f90438', '8750be94-5bf2-40f4-aa70-d3815e701036', current_date - 48, 'Salle des fêtes, Torcy', 35000, 10500, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '7754400 seconds', now() - interval '7754400 seconds'),
  ('e7ceca28-2cca-4fe4-8099-2f7de9ddf1ca', '153d4f71-0782-4511-859f-6d344da25fa7', 'b8dddbde-a768-47ce-9dc8-66db26a4183c', '14c72e08-5d82-471c-a037-b54d4b29bb4a', '8750be94-5bf2-40f4-aa70-d3815e701036', current_date - 80, 'Salle des fêtes, Torcy', 40000, 12000, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '10519200 seconds', now() - interval '10519200 seconds'),
  ('9cacde21-f6ba-4439-82b3-134cefa5bbd7', '5bc47a38-ca5a-445c-b61c-4245e8f766da', 'c879013f-9e9b-47bb-b5bc-a2627339ca59', 'f65b126c-45fb-4c84-91de-17319b415bee', 'f5892eac-ff30-4ff8-93a7-99099dd457ae', current_date - 19, 'Salle des fêtes, Paris', 22000, 6600, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '5248800 seconds', now() - interval '5248800 seconds'),
  ('13345ba6-f27e-41ee-b88f-85ebcc9a6c84', '1753f417-94aa-4023-bcb8-7d4af39480f1', 'ef9969f0-08b1-45c4-8fb2-87eda4330152', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', 'f5892eac-ff30-4ff8-93a7-99099dd457ae', current_date - 51, 'Salle des fêtes, Paris', 27000, 8100, 'offline', 0, 'moderate', 'completed', null, null, null, now() - interval '8013600 seconds', now() - interval '8013600 seconds'),
  ('46a13cc7-4bab-42db-9844-0fb23eb02ea1', 'f085e09f-41e7-4987-a8cd-98da83261679', '14e66304-fc3c-4874-95f9-6d315b9e9fc6', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', '5e9871a4-357f-4a48-82d4-bf69ba832a06', current_date + 20, '12 rue des Lilas, 94000 Créteil', 47000, 14100, 'offline', 0, 'moderate', 'confirmed', null, null, null, now() - interval '1015200 seconds', now() - interval '1015200 seconds'),
  ('fe63ec4f-8a55-477f-831d-23a2ad81cba9', 'd0933064-5e8a-475c-9891-d319db2bf466', '68a6e63f-2ec3-479f-929d-e9d21367af59', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', '38e84880-4679-4e7c-90d8-ea25cd312b42', current_date - 10, 'Salle des fêtes, Montreuil', 15000, 4500, 'offline', 0, 'flexible', 'completed', null, null, null, now() - interval '4471200 seconds', now() - interval '4471200 seconds'),
  ('07ac0eee-978e-47a2-ab28-e81b37eda50c', '50e37e12-f60a-4ece-b39a-3547a4857780', '3cf567b2-f896-43c6-a6ba-c87fcd1e3660', 'f65b126c-45fb-4c84-91de-17319b415bee', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date + 10, '5 allée des Acacias, 93200 Saint-Denis', 136000, 40800, 'offline', 0, 'moderate', 'confirmed', null, null, null, now() - interval '2300400 seconds', now() - interval '2300400 seconds'),
  ('8aaf424d-567f-4ce9-bb78-bb80932aff33', '3a482e83-ed3d-4ebb-bbc9-647e8aa5ccbd', 'a10b8015-fcb6-4041-878b-5228afbf73db', 'f2a28c4a-acba-4d92-a9af-459f6d902af8', '4b1c53a7-bc62-4957-8c03-3bbac013d761', current_date + 40, '18 rue Oberkampf, 75011 Paris', 100000, 30000, 'offline', 0, 'moderate', 'cancelled', 'client', 'La fête est reportée à l’année prochaine.', now() - interval '442800 seconds', now() - interval '1872000 seconds', now() - interval '442800 seconds');

-- ------------------------------------------------------------ Agenda et avis (S3)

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

-- ------------------------------------------------------------ Signalements (S7)

insert into public.reports (id, reporter_id, target_type, target_id, reason, details, status, created_at, updated_at) values
  ('e24342db-9bba-4173-afdb-c53eac890c95', 'ebd69786-9801-40ae-bbac-a933d7efa664', 'review', '8064734e-424c-47a2-826d-e3bb0fc2f64c', 'fake_review', 'Je ne reconnais pas cette cliente, je pense que c’est un faux avis.', 'open', now() - interval '162000 seconds', now() - interval '162000 seconds'),
  ('83b10730-5529-4608-a9e3-b02d4b6f7272', '50bfdf06-fdfd-44e6-a03f-67a37e535664', 'provider', '7a4a6cd9-878d-4bad-8668-a814eace9daf', 'other', 'Le prestataire ne répond plus depuis que j’ai demandé une facture.', 'open', now() - interval '93600 seconds', now() - interval '93600 seconds'),
  ('2aeba8c9-1621-456d-a531-213c3264255f', '5faffc6a-66aa-4c26-8070-45b743f90438', 'provider', 'ab015584-2535-4d9c-93b1-d5890957ab26', 'spam', null, 'dismissed', now() - interval '2599200 seconds', now() - interval '2512800 seconds');

-- ------------------------------------------------------------ Journal de modération (S9)

insert into public.moderation_actions (id, admin_id, action, target_type, target_id, note, created_at) values
  ('e0fd1aee-851a-4852-9e7b-9e33d1ff176c', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '4b1c53a7-bc62-4957-8c03-3bbac013d761', null, now() - interval '34135200 seconds'),
  ('64004e4d-350d-4f19-bec5-ba1848301613', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '2511a0e5-594f-40b9-84db-e7a071b3854b', null, now() - interval '33703200 seconds'),
  ('7e1f2f54-18c6-40c4-b585-d4b94dbf0336', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '5e9871a4-357f-4a48-82d4-bf69ba832a06', null, now() - interval '33271200 seconds'),
  ('e7d42d73-ea4c-4723-b88f-e19e58e4800d', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '38e84880-4679-4e7c-90d8-ea25cd312b42', null, now() - interval '32839200 seconds'),
  ('fa49d642-6613-4456-8d05-81e724263a10', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '860b3a92-6ad5-441e-82f4-418f972f7fc0', null, now() - interval '32407200 seconds'),
  ('c353b681-6b00-459d-b74f-1c1c3848d097', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '8f72f3c3-faf1-4783-a019-0f4e5b5c09bd', null, now() - interval '31975200 seconds'),
  ('b9a3dc08-7afd-47f8-aec8-6b0d3281068a', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', 'f25027cf-3664-45c3-b0ce-46a2c2853149', null, now() - interval '31543200 seconds'),
  ('71c679a7-0359-4d87-8039-be0287534361', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '7a4a6cd9-878d-4bad-8668-a814eace9daf', null, now() - interval '31111200 seconds'),
  ('6475ea06-cd31-442a-9ef7-46fb153d8144', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '76484c88-19c6-41b4-a64d-ad6508ce674a', null, now() - interval '30679200 seconds'),
  ('bad6e82c-3627-4b7c-a3fc-4359058858ee', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '3d6dc5ab-64de-4d6b-b042-147615abe2e5', null, now() - interval '30247200 seconds'),
  ('0b38a545-9ff9-4331-aec5-a9b889739ceb', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '35d8d91a-ee94-4f4e-8639-02ef6ed948e8', null, now() - interval '29815200 seconds'),
  ('4b5c5966-c3d4-444a-9591-cf53dff5e2e4', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', 'ab015584-2535-4d9c-93b1-d5890957ab26', null, now() - interval '29383200 seconds'),
  ('7ec93a87-5474-4c27-b438-091a151f2701', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', 'a2a40ff0-9a4d-4718-8020-5a1587cf3a52', null, now() - interval '28951200 seconds'),
  ('3e164260-22f5-4610-813b-bfadc57c8622', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '410605ff-5a43-4c0b-b47b-0c72d46ae439', null, now() - interval '28519200 seconds'),
  ('9fa46239-e83b-4dd5-bc89-30bcb81ebc4f', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '2246b6df-2d9b-4fe3-81ae-6d0a68fca219', null, now() - interval '28087200 seconds'),
  ('400c88ba-967b-406e-bf04-a587f0c51aa8', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '96fe8b92-a1d4-46ca-a5e0-842f72c6b280', null, now() - interval '27655200 seconds'),
  ('a7abd38b-efa8-415b-8733-d4be409786c5', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', 'd5bf9d75-3a6a-4e1d-a5c0-d5f8dbaa979b', null, now() - interval '27223200 seconds'),
  ('da725fb4-d0c7-4e64-9460-2581d4e59f56', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '7758d9dd-389c-4239-8716-47d80affc103', null, now() - interval '26791200 seconds'),
  ('ea38982d-9ab7-42b9-9fa1-7200c2e0bb33', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '7f021bfe-27a0-4742-863e-951b96d86b5c', null, now() - interval '26359200 seconds'),
  ('7c23af6d-d672-41dd-a7c1-f5f054cbd273', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '44fbcde2-4e59-4dc6-afb1-e4af0b24cfb0', null, now() - interval '25927200 seconds'),
  ('6c5d76f4-e66f-4438-95c5-72b166d0b696', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', 'c612b582-f7bd-4cf2-b115-4ad7d62d2f10', null, now() - interval '25495200 seconds'),
  ('338803ef-55be-4363-9269-ef526f229ee9', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '7dfb6037-37bf-4627-8b6a-c772738e32b1', null, now() - interval '25063200 seconds'),
  ('fac1358e-d185-4096-a09b-3c8bf98e784c', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '496974f6-bfbb-4666-8226-81b3c673ecd4', null, now() - interval '24631200 seconds'),
  ('66bff321-a07f-4b59-9109-dd7430678b77', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '9f9bcc5d-13e6-4d2d-8686-35186b4cfea3', null, now() - interval '24199200 seconds'),
  ('b1e1df28-8438-4d04-8186-b285f9591f6a', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '73fd53fa-8fb4-4ce6-ae5f-c6670af5b568', null, now() - interval '23767200 seconds'),
  ('b02b3a93-4ba3-49af-9e84-edb648d75a6d', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', 'acf3ccdf-fc02-43ff-90d2-4722960dae19', null, now() - interval '23335200 seconds'),
  ('49da6ee2-f08c-4492-a686-cdff3e6dd0f0', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', 'a2c7f723-f9df-49b3-bb44-f9a68e48723d', null, now() - interval '22903200 seconds'),
  ('9d23bc85-9119-4b75-8757-57a81b5eb42b', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', 'e58e232e-8a11-46da-a7a9-fb13007b798c', null, now() - interval '22471200 seconds'),
  ('4cc1ff6c-c5df-4730-8e52-52899773702e', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '5c8efc6d-f2fa-4695-84a0-af403b49d953', null, now() - interval '22039200 seconds'),
  ('053b067e-6934-4542-bea9-0ffb108fb97c', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', 'cd487680-935b-4f20-b4eb-b2653c4ea602', null, now() - interval '21607200 seconds'),
  ('6d9c805f-1eb1-471f-9feb-87025d256b99', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '19686455-8019-486d-81cd-8e100bc42ddb', null, now() - interval '21175200 seconds'),
  ('4da9d024-ec29-47f4-96a7-2b61a55c5c06', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', 'b0fe3461-135b-4b2d-95cd-367c79d20a57', null, now() - interval '20743200 seconds'),
  ('9836275d-68d5-4d89-84c4-ece06137df23', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', '8750be94-5bf2-40f4-aa70-d3815e701036', null, now() - interval '20311200 seconds'),
  ('cdfa1dd2-e883-4346-9ff2-c0af16dbf2a0', '61e91c19-97ac-428d-99fe-05a4395f324f', 'request_changes', 'provider', '04cd0519-4090-49ed-add5-0d4c0f8fba2f', 'Merci d’ajouter des photos de vos plats : celles envoyées sont floues.', now() - interval '352800 seconds'),
  ('b75ece43-c04c-4b53-bca2-a0262717fa5d', '61e91c19-97ac-428d-99fe-05a4395f324f', 'validate_profile', 'provider', 'f5892eac-ff30-4ff8-93a7-99099dd457ae', null, now() - interval '19015200 seconds'),
  ('bb1e7b98-60ff-4a68-b5c2-10b57a8ba01a', '61e91c19-97ac-428d-99fe-05a4395f324f', 'dismiss_report', 'report', '2aeba8c9-1621-456d-a531-213c3264255f', 'Aucun élément de spam constaté.', now() - interval '2512800 seconds');

-- ------------------------------------------------------------ Événements (S8)

alter table public.events disable trigger events_check_date;

insert into public.events (id, client_id, type, name, date, city, postal_code, guest_count, budget, budget_amount, desired_groups, description, deleted_at, created_at, updated_at) values
  ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'wedding', 'Mariage de Aïssatou', current_date + 75, 'Paris', '75011', 150, '10000_20000', 1500000, array['0fcfb260-24ee-4d88-9635-31dd5ce05262', 'd8fe14ef-b220-409f-abea-bc22ede1c949', 'ec1ebef7-e418-4307-97a5-b44a00f3b851', 'd548d3f4-722f-4cec-b7a5-6339ecdd5336', '822b0b4c-37c1-4de0-8617-563909b8bc6e', 'f6218f53-fe49-4e2b-950d-22b6b068da2d', '2f3148ff-ddf1-42bf-83a7-627205ebc2f9'], 'Mariage traditionnel et moderne. Nous souhaitons une ambiance afro-chic avec des prestataires expérimentés.', null, now() - interval '874800 seconds', now() - interval '874800 seconds'),
  ('72047550-16c2-4838-b52c-761d505e2e52', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'birthday', 'Anniversaire 30 ans', current_date + 178, 'Saint-Denis', '93200', 80, '3000_5000', null, array['822b0b4c-37c1-4de0-8617-563909b8bc6e', 'd8fe14ef-b220-409f-abea-bc22ede1c949', '2f3148ff-ddf1-42bf-83a7-627205ebc2f9'], '', null, now() - interval '237600 seconds', now() - interval '237600 seconds'),
  ('ec06fe5b-2a99-44ff-ab67-e696048407b5', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'party', 'Soirée entre amies', current_date, 'Paris', '75018', 25, 'under_1000', 80000, array['0fcfb260-24ee-4d88-9635-31dd5ce05262', 'd8fe14ef-b220-409f-abea-bc22ede1c949', 'd548d3f4-722f-4cec-b7a5-6339ecdd5336', '822b0b4c-37c1-4de0-8617-563909b8bc6e'], '', null, now() - interval '1008000 seconds', now() - interval '1008000 seconds'),
  ('91727546-5680-4e5a-992e-00cbc7bf0584', 'ae57538d-15ec-4915-ae3e-dc28f5f33d53', 'birthday', 'Les 60 ans de maman', current_date - 10, 'Paris', '75018', 40, '1000_3000', 200000, array['d8fe14ef-b220-409f-abea-bc22ede1c949'], '', null, now() - interval '5158800 seconds', now() - interval '5158800 seconds');

alter table public.events enable trigger events_check_date;

alter table public.event_providers disable trigger event_providers_check;

insert into public.event_providers (id, event_id, provider_id, quote_request_id, retained, created_at, updated_at) values
  ('90fb2e65-57d7-4ce5-a607-d988555f934b', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '4b1c53a7-bc62-4957-8c03-3bbac013d761', '96d40b89-24f8-4419-8aff-f8fc1340b1bf', false, now() - interval '874800 seconds', now() - interval '874800 seconds'),
  ('182f7406-c1d0-403e-b9f5-cd6319a7afc4', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '2511a0e5-594f-40b9-84db-e7a071b3854b', '1fee38bd-78e8-4e09-a7f5-f070177a22e3', false, now() - interval '874800 seconds', now() - interval '874800 seconds'),
  ('258003a7-bc7d-4d6b-bd12-dfea8bbd71e1', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '7758d9dd-389c-4239-8716-47d80affc103', null, false, now() - interval '874800 seconds', now() - interval '874800 seconds'),
  ('4b7e3980-02cf-498c-88b2-f8fdbe1a1f02', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'cd487680-935b-4f20-b4eb-b2653c4ea602', null, false, now() - interval '874800 seconds', now() - interval '874800 seconds'),
  ('7a981559-f802-4501-8acc-dccc6f424a2f', '72047550-16c2-4838-b52c-761d505e2e52', '5e9871a4-357f-4a48-82d4-bf69ba832a06', null, false, now() - interval '237600 seconds', now() - interval '237600 seconds'),
  ('6a19c05a-75e6-43da-9ca4-c7975c660b88', '72047550-16c2-4838-b52c-761d505e2e52', '38e84880-4679-4e7c-90d8-ea25cd312b42', null, false, now() - interval '237600 seconds', now() - interval '237600 seconds'),
  ('e6252a2b-5f04-42f7-9b5e-db4e9f7bb2a5', '72047550-16c2-4838-b52c-761d505e2e52', '19686455-8019-486d-81cd-8e100bc42ddb', null, false, now() - interval '237600 seconds', now() - interval '237600 seconds'),
  ('31d8b954-6c5e-4fa8-b647-b311522931b6', '91727546-5680-4e5a-992e-00cbc7bf0584', '38e84880-4679-4e7c-90d8-ea25cd312b42', '68a6e63f-2ec3-479f-929d-e9d21367af59', false, now() - interval '5158800 seconds', now() - interval '5158800 seconds');

alter table public.event_providers enable trigger event_providers_check;

-- ------------------------------------------------------------ Invités des événements

alter table public.event_guests disable trigger event_guests_check;

alter table public.event_guests disable trigger event_guests_client_only;

insert into public.event_guests (id, event_id, first_name, last_name, email, phone, status, group_name, companions, children, notes, created_at, updated_at) values
  ('683961a0-ff5a-4078-8aeb-20b587e4ece2', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Aminata', 'Diop', 'aminata.diop@gmail.com', '06 12 34 56 78', 'confirmed', 'Famille Ndiaye', 1, 2, 'Sans porc', now() - interval '662400 seconds', now() - interval '662400 seconds'),
  ('d1cef2cb-6ea9-4fa3-91cb-b02602ffed85', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Sékou', 'Camara', 'sekou.camara@gmail.com', '06 55 66 77 88', 'confirmed', 'Famille du marié', 0, 0, null, now() - interval '662400 seconds', now() - interval '662400 seconds'),
  ('6a2fa7fa-ea70-4cd6-b51b-d0afb32d8168', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Awa', 'Coulibaly', 'awa.coulibaly@gmail.com', null, 'pending', 'Amis', 0, 0, null, now() - interval '662400 seconds', now() - interval '662400 seconds'),
  ('355bc485-b96a-4799-99ed-fce04bdc03ab', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Olivier', 'Ekra', 'o.ekra@gmail.com', '06 21 43 65 87', 'confirmed', 'Famille du marié', 1, 0, null, now() - interval '576000 seconds', now() - interval '576000 seconds'),
  ('e4fa076c-9d23-4944-abd0-3b61c7f0bfae', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Nafissatou', 'Faye', 'nafi.faye@free.fr', '07 12 45 78 96', 'confirmed', 'Famille Ndiaye', 0, 0, 'Halal', now() - interval '576000 seconds', now() - interval '576000 seconds'),
  ('a8ec59c7-648e-45ef-b514-9702d7878dc1', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Grace', 'Kabongo', 'grace.k@yahoo.fr', '06 70 11 23 45', 'declined', 'Amis', 0, 0, 'En déplacement ce week-end-là', now() - interval '576000 seconds', now() - interval '576000 seconds'),
  ('757f78a6-0977-40d2-93d2-1ffba25e49a4', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Jean-Marc', 'Lubin', 'jm.lubin@gmail.com', '06 98 76 54 32', 'confirmed', 'Famille du marié', 1, 0, null, now() - interval '489600 seconds', now() - interval '489600 seconds'),
  ('fef7fb21-aa05-47b5-ac29-f51c60e4daf7', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Mariama', 'Bah', null, '06 52 61 70 80', 'confirmed', 'Famille Ndiaye', 0, 1, 'Allergie aux arachides', now() - interval '489600 seconds', now() - interval '489600 seconds'),
  ('4a19e728-deca-4370-a3a3-440d29d66eea', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Kévin', 'Mensah', 'kevin.mensah@gmail.com', null, 'confirmed', 'Famille du marié', 1, 1, 'Végétarien', now() - interval '489600 seconds', now() - interval '489600 seconds'),
  ('8b7e0cc2-e19a-45ce-9365-62cf19365810', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Moussa', 'Ndiaye', null, '06 45 22 18 90', 'confirmed', 'Famille Ndiaye', 1, 0, null, now() - interval '403200 seconds', now() - interval '403200 seconds'),
  ('790863f3-d8cd-45bb-ac7f-8a464df49e0d', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Fatou', 'Sow', 'fatou.sow@outlook.fr', '07 81 44 02 13', 'pending', 'Amis', 0, 0, null, now() - interval '403200 seconds', now() - interval '403200 seconds'),
  ('4ad81288-848a-4df0-aacd-9d552791248a', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Rokhaya', 'Sy', null, '+221 77 123 45 67', 'pending', 'Amis', 1, 1, null, now() - interval '403200 seconds', now() - interval '403200 seconds'),
  ('5487ed01-4fc5-4235-b58f-5a042d58ee97', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Ibrahim', 'Traoré', 'ibrahim.traore@orange.fr', '06 33 90 87 12', 'pending', 'Collègues', 1, 0, null, now() - interval '316800 seconds', now() - interval '316800 seconds'),
  ('7231516e-f74e-472a-8431-039bc70f356c', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Didier', 'Zoungrana', null, null, 'declined', 'Collègues', 1, 0, null, now() - interval '316800 seconds', now() - interval '316800 seconds');

alter table public.event_guests enable trigger event_guests_check;

alter table public.event_guests enable trigger event_guests_client_only;

-- ------------------------------------------------------------ Budget par poste

insert into public.event_budget_posts (id, event_id, group_id, label, planned_amount, position) values
  ('18866412-35f3-4ebe-af1e-66cf72c361a0', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '0fcfb260-24ee-4d88-9635-31dd5ce05262', null, 300000, 0),
  ('01265491-cbf9-4b65-9148-5e043b1e07e7', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'd8fe14ef-b220-409f-abea-bc22ede1c949', null, 600000, 1),
  ('05aac1d8-06b4-43a0-8686-a155d6730f1a', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '822b0b4c-37c1-4de0-8617-563909b8bc6e', null, 150000, 2),
  ('b828c69f-d327-4177-b7de-4322b90cda99', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'd548d3f4-722f-4cec-b7a5-6339ecdd5336', null, 150000, 3),
  ('4fc74cbe-ea09-425a-9fea-079b6c77287c', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'ec1ebef7-e418-4307-97a5-b44a00f3b851', null, 150000, 4),
  ('e2c26d9d-6c25-4381-b039-db00bd1f4e23', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', '2f3148ff-ddf1-42bf-83a7-627205ebc2f9', null, 100000, 5);

-- ------------------------------------------------------------ Checklist

insert into public.event_checklists (event_id, created_at) values
  ('4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', now() - interval '874800 seconds');

insert into public.event_tasks (id, event_id, label, due_on, due_offset, template_key, assignee, done, position) values
  ('d590efb7-d01f-40b7-8213-1b5a8d77cc11', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Fixer ton budget', null, '6m', 'budget', null, null, 0),
  ('73f74c1c-73ea-474c-b1d7-5599546e843e', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Réserver la salle', null, '6m', 'venue', null, true, 1),
  ('74dace75-691d-42c1-bca0-bbf8658012fb', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Commencer la liste des invités', null, '4m', 'guest-list', null, null, 2),
  ('938f296a-32eb-4dfe-8cdf-b7c7973508b8', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Réserver le photographe', null, '4m', 'photographer', null, null, 3),
  ('d0972dfb-2d98-4b2b-950e-e6fedd37de15', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Choisir les tenues et le tissu des familles', null, '4m', 'outfits', null, true, 4),
  ('ed02afd0-03ac-42e0-8f16-d1ed7c1e43f2', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Réunir les deux familles pour la dot', null, '4m', 'dowry-families', null, true, 5),
  ('28a268e9-c8f2-4aa5-8a64-42fc6312f6df', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Réserver le traiteur', null, '3m', 'caterer', null, null, 6),
  ('6ecc5e3e-e5ae-4842-9d2c-b0db7e42a55c', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Réserver le DJ ou le groupe', null, '3m', 'music', null, true, 7),
  ('d72dd81f-9b2a-4a1f-b520-ec62e74eb8f9', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Déposer le dossier à la mairie', null, '3m', 'town-hall', null, true, 8),
  ('2be9220b-fc2d-43af-8ba7-ae6ee9a4fd25', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Envoyer les invitations', current_date + 5, '10w', 'invitations', null, null, 9),
  ('c449d73a-a116-4e92-bb1a-0cb7a68f5608', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Réserver la décoration', current_date + 13, '2m', 'decoration', null, null, 10),
  ('23e1b0b9-5109-4559-a285-b8ecb96b94af', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Réserver la coiffure et le maquillage', current_date + 13, '2m', 'beauty', null, null, 11),
  ('c25390e0-34c3-4704-8ac7-019d08436982', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Commander le gâteau', current_date + 13, '2m', 'cake', null, null, 12),
  ('03068907-0648-4d63-a151-028ad5e6bc61', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Acheter les cadeaux de la dot', current_date + 44, '1m', 'dowry-gifts', null, null, 13),
  ('cf99a7e6-8210-4a96-ac45-ed0363d0fa44', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Relancer les invités sans réponse', current_date + 44, '1m', 'guest-reminder', null, null, 14),
  ('8f75f3c5-86fd-4bdd-a085-6ca89f88ddcb', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Faire le plan de table', current_date + 44, '1m', 'seating', null, null, 15),
  ('3f1436ac-96f9-4e38-a780-678983b6eece', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Donner la playlist au DJ', current_date + 44, '1m', 'playlist', null, null, 16),
  ('a27d71d3-1f56-43c7-b7b3-02b6a777f90d', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Donner le nombre final d’invités au traiteur', current_date + 61, '2w', 'final-count', null, null, 17),
  ('3c2ca622-e92d-4a6a-bfb4-e2ff72b9b310', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Confirmer l’heure d’arrivée des prestataires', current_date + 61, '2w', 'arrivals', null, null, 18),
  ('1526fab6-13a3-45ba-b6c2-815baaf8e8d4', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Préparer les derniers paiements', current_date + 68, '1w', 'last-payments', null, null, 19),
  ('26eab017-4a17-4bd7-8eb6-bce2faec59b1', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Confier les alliances à un proche', current_date + 68, '1w', 'rings', null, null, 20),
  ('eb5a867c-0963-4dec-bbd1-08416c95f9de', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Goûter les menus avec les parents', current_date - 2, null, null, 'Moussa', null, 21),
  ('467e36d5-6aa0-4661-8712-54c06f40cf9b', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'Réserver le minibus pour la famille de Lyon', current_date + 26, null, null, null, null, 22);

-- ------------------------------------------------------------ Besoins publiés et propositions

alter table public.event_needs disable trigger event_needs_check;

alter table public.event_needs disable trigger event_needs_client_only;

insert into public.event_needs (id, event_id, category_id, title, description, budget_min, budget_max, show_budget, closes_on, lat, lng, status, created_at, updated_at) values
  ('28a14d7e-d768-4b1e-b1c0-d9c3b65bcdfc', '4e8f5c2e-a4d8-4942-bce1-ef93d486df8c', 'ad690ce9-1aaf-43b1-92a5-eeec3cfcc99f', 'DJ afro pour notre soirée de mariage', 'On cherche un DJ qui sait passer de l’afrobeats au zouk et au mbalax, pour le dîner et la soirée (19 h à 2 h). La salle n’a pas de sono.', 40000, 70000, true, current_date + 20, 48.8589, 2.347, 'open', now() - interval '349200 seconds', now() - interval '349200 seconds'),
  ('ebd84035-d9c2-46cd-bddf-6048c462769b', '72047550-16c2-4838-b52c-761d505e2e52', 'af969b47-e88c-43bb-bc5c-d21aca4502e1', 'Buffet sénégalais pour un anniversaire', 'Thiéboudienne, yassa et pastels pour un buffet debout. Il faudrait aussi une option végétarienne et le service sur place.', 100000, 160000, false, current_date + 40, 48.9356, 2.3539, 'open', now() - interval '151200 seconds', now() - interval '151200 seconds');

alter table public.event_needs enable trigger event_needs_check;

alter table public.event_needs enable trigger event_needs_client_only;

insert into public.event_proposals (id, need_id, provider_id, message, price_from, status, sent_at, created_at, updated_at) values
  ('5a182fd3-6554-400b-84c0-ea7edd9066ad', '28a14d7e-d768-4b1e-b1c0-d9c3b65bcdfc', '5e9871a4-357f-4a48-82d4-bf69ba832a06', 'Félicitations ! Mbalax, zouk et afrobeats, c’est ma base. Je viens avec sono et lumières, et j’anime aussi au micro.', 55000, 'sent', now() - interval '266400 seconds', now() - interval '266400 seconds', now() - interval '266400 seconds'),
  ('5bced468-54ba-41c0-bec8-d56d8e122baa', '28a14d7e-d768-4b1e-b1c0-d9c3b65bcdfc', 'ab015584-2535-4d9c-93b1-d5890957ab26', 'Dispo ce jour-là. Set afrobeats, amapiano et highlife, avec votre playlist pour l’ouverture du bal.', 45000, 'sent', now() - interval '54000 seconds', now() - interval '54000 seconds', now() - interval '54000 seconds');

alter table public.profiles enable trigger profiles_set_updated_at;
