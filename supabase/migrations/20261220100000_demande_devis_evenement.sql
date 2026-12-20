-- Demander un devis à UN prestataire pour un de ses événements (page « Demander un devis », 20/12/2026).
--
-- Avant, la page de demande depuis une fiche ne connaissait pas l'événement : il fallait ressaisir date,
-- ville, code postal, invités et budget, et la demande n'était pas rattachée à l'événement.
-- Cette fonction reprend tout de l'événement et ajoute le prestataire à l'événement s'il n'y est pas.
-- Une seule transaction : si la demande est refusée (date prise, prestataire non publié…), rien n'est ajouté.
-- Invités et budget : ceux de l'événement (la fourchette, jamais le montant exact), sauf s'ils sont
-- ajustés pour cette demande seulement.

create or replace function public.request_event_provider_quote(
  p_event_id uuid,
  p_provider_id uuid,
  p_event_type public.event_type,
  p_client_type public.client_type,
  p_message text,
  p_offering_id uuid default null,
  p_guest_count int default null,
  p_budget_min int default null,
  p_budget_max int default null
)
returns public.quote_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event public.events;
  v_link public.event_providers;
  v_request_status public.quote_request_status;
  v_request public.quote_requests;
begin
  select * into v_event from public.events
  where id = p_event_id and client_id = (select auth.uid()) and deleted_at is null;
  if v_event.id is null then
    raise exception 'Événement introuvable.' using hint = '404:event_not_found';
  end if;

  select * into v_link from public.event_providers
  where event_id = v_event.id and provider_id = p_provider_id
  for update;
  if v_link.id is not null then
    -- canRequestEventQuote : seulement « Ajouté », ou de nouveau après une demande sans suite.
    select status into v_request_status from public.quote_requests where id = v_link.quote_request_id;
    if public.event_provider_status(v_link.retained, v_request_status) not in ('added', 'closed') then
      raise exception 'Une demande de devis est déjà en cours.' using hint = '409:already_requested';
    end if;
  end if;

  v_request := public.create_quote_request(
    p_provider_id => p_provider_id,
    p_client_type => p_client_type,
    p_event_type => p_event_type,
    p_event_date => v_event.date,
    p_event_city => v_event.city,
    p_event_postal_code => v_event.postal_code,
    p_message => p_message,
    p_offering_id => p_offering_id,
    p_guest_count => coalesce(p_guest_count, v_event.guest_count),
    p_budget_min => p_budget_min,
    p_budget_max => p_budget_max
  );

  if v_link.id is null then
    -- Le trigger event_providers_check revérifie (publié, pas le sien, pas de doublon).
    insert into public.event_providers (event_id, provider_id, quote_request_id)
    values (v_event.id, p_provider_id, v_request.id);
  else
    update public.event_providers set quote_request_id = v_request.id, retained = false
    where id = v_link.id;
  end if;
  return v_request;
end;
$$;

revoke all on function public.request_event_provider_quote(
  uuid, uuid, public.event_type, public.client_type, text, uuid, int, int, int
) from public, anon;
grant execute on function public.request_event_provider_quote(
  uuid, uuid, public.event_type, public.client_type, text, uuid, int, int, int
) to authenticated;
