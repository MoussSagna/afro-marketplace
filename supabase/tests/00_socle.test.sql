-- Tests SQL (pgTAP) du socle. Lancés par `pnpm db:test` et dans la CI.
begin;

select plan(3);

select has_extension('unaccent', 'L''extension unaccent est active');
select is(extensions.unaccent('Créole épicé'), 'Creole epice', 'unaccent retire les accents');
select is(public.ping(), 'pong', 'La fonction ping répond');

select * from finish();
rollback;
