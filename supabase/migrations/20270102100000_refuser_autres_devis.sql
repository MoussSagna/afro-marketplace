-- Comparer les devis, PR 2 (25/12/2026) : après une réservation, refuser les autres devis en une fois. Tout ou rien :
-- un devis qui n'est pas au client arrête tout. Un devis qui n'attend plus de réponse est ignoré.
-- Comme pour un refus simple (decline_quote), la demande reste ouverte.
create or replace function public.decline_other_quotes(p_quote_ids uuid[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_quote record;
  v_first_name text;
begin
  if coalesce(cardinality(p_quote_ids), 0) not between 1 and 50 or exists (
    select 1 from unnest(p_quote_ids) as asked(id)
    where not exists (
      select 1 from public.quotes q
      join public.quote_requests r on r.id = q.quote_request_id
      where q.id = asked.id and r.client_id = (select auth.uid())
    )
  ) then
    raise exception 'Devis introuvable.' using hint = '404:quote_not_found';
  end if;
  select first_name into v_first_name from public.profiles where id = (select auth.uid());

  for v_quote in
    update public.quotes set status = 'declined', updated_at = clock_timestamp()
    where id = any (p_quote_ids) and status = 'sent'
    returning quote_request_id
  loop
    -- Même texte que otherProviderChosenMessage (packages/common/src/rules/quoteComparison.ts).
    perform public.post_message(
      (select id from public.conversations where quote_request_id = v_quote.quote_request_id),
      (select auth.uid()),
      format('%s a choisi un autre prestataire. Merci pour ton devis.', v_first_name),
      'system'
    );
  end loop;
end;
$$;

revoke execute on function public.decline_other_quotes(uuid[]) from public, anon;
grant execute on function public.decline_other_quotes(uuid[]) to authenticated;
