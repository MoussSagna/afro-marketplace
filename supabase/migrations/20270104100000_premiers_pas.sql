-- Carte « Premiers pas » (25/12/2026) : masquée ou finie, retenu dans le compte (comme le tutoriel).
-- Les comptes déjà créés ne la voient pas (faux) ; chaque nouveau compte commence avec elle (vrai).
alter table public.profiles add column getting_started_pending boolean not null default false;
alter table public.profiles alter column getting_started_pending set default true;

comment on column public.profiles.getting_started_pending is 'Vrai tant que la carte « Premiers pas » du site n''est ni masquée ni finie.';

-- Chacun ne modifie que sa ligne (règle d'accès de profiles).
grant update (getting_started_pending) on public.profiles to authenticated;
