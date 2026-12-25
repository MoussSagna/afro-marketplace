-- Tutoriel de bienvenue (25/12/2026) : retenu dans le compte, pour ne pas revenir sur un autre appareil.
-- Les comptes déjà créés ne le voient pas (faux) ; chaque nouveau compte commence à « à voir » (vrai).
alter table public.profiles add column tutorial_pending boolean not null default false;
alter table public.profiles alter column tutorial_pending set default true;

comment on column public.profiles.tutorial_pending is 'Vrai tant que la personne n''a ni vu ni passé le tutoriel de bienvenue du site.';

-- Chacun ne modifie que sa ligne (règle d'accès de profiles).
grant update (tutorial_pending) on public.profiles to authenticated;
