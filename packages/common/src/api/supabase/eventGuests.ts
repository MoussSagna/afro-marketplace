import type { SupabaseClient } from '@supabase/supabase-js';
import {
  deleteEventGuestsInputSchema,
  eventGuestInputSchema,
  setEventGuestsStatusInputSchema,
} from '../../schemas';
import type { EventGuestInput } from '../../types';
import { ApiError, type ApiClient } from '../ApiClient';
import { fromDbError, parseInput, unauthenticated } from './errors';
import { toEventGuest, type EventGuestRow } from './mappers';

type EventGuestsApi = Pick<
  ApiClient,
  | 'listEventGuests'
  | 'addEventGuest'
  | 'updateEventGuest'
  | 'setEventGuestsStatus'
  | 'deleteEventGuests'
>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const eventNotFound = () => new ApiError(404, 'Événement introuvable.', 'event_not_found');
const guestNotFound = () => new ApiError(404, 'Invité introuvable.', 'guest_not_found');

const COLUMNS =
  'id, event_id, first_name, last_name, email, phone, status, group_name, companions, children, notes, created_at, updated_at';

/** Les colonnes écrites depuis le formulaire (validé par le même schéma que le faux serveur). */
function guestColumns(input: EventGuestInput) {
  const guest = parseInput(eventGuestInputSchema, input);
  return {
    first_name: guest.firstName,
    last_name: guest.lastName,
    email: guest.email ?? null,
    phone: guest.phone ?? null,
    status: guest.status,
    group_name: guest.group ?? null,
    companions: guest.companions,
    children: guest.children,
    notes: guest.notes ?? null,
  };
}

/**
 * Les invités d'un événement (table `event_guests`). La base fait respecter les règles : seul
 * l'organisateur y accède (RLS), un e-mail ou un téléphone déjà pris est refusé (trigger, avec le
 * même code d'erreur que le faux serveur).
 */
export function eventGuestsApi(supabase: SupabaseClient): EventGuestsApi {
  async function requireSession() {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw unauthenticated();
  }

  /**
   * L'événement doit être le mien et ne pas être supprimé : sinon 404, comme le faux serveur
   * (la RLS renverrait seulement une liste vide).
   */
  async function requireMyEvent(eventId: string) {
    await requireSession();
    if (!UUID.test(eventId)) throw eventNotFound();
    const { data, error } = await supabase
      .from('events')
      .select('id')
      .eq('id', eventId)
      .is('deleted_at', null)
      .maybeSingle();
    if (error) throw fromDbError(error);
    if (!data) throw eventNotFound();
  }

  return {
    async listEventGuests(eventId) {
      await requireMyEvent(eventId);
      const { data, error } = await supabase
        .from('event_guests')
        .select(COLUMNS)
        .eq('event_id', eventId)
        .order('created_at')
        .order('id');
      if (error) throw fromDbError(error);
      return (data as EventGuestRow[]).map(toEventGuest);
    },

    async addEventGuest(eventId, input) {
      await requireMyEvent(eventId);
      const { data, error } = await supabase
        .from('event_guests')
        .insert({ event_id: eventId, ...guestColumns(input) })
        .select(COLUMNS)
        .single();
      if (error) throw fromDbError(error);
      return toEventGuest(data as EventGuestRow);
    },

    async updateEventGuest(eventId, guestId, input) {
      await requireMyEvent(eventId);
      if (!UUID.test(guestId)) throw guestNotFound();
      const { data, error } = await supabase
        .from('event_guests')
        .update(guestColumns(input))
        .eq('event_id', eventId)
        .eq('id', guestId)
        .select(COLUMNS)
        .maybeSingle();
      if (error) throw fromDbError(error);
      if (!data) throw guestNotFound();
      return toEventGuest(data as EventGuestRow);
    },

    async setEventGuestsStatus(eventId, input) {
      await requireMyEvent(eventId);
      const { guestIds, status } = parseInput(setEventGuestsStatusInputSchema, input);
      if (!guestIds.every((id) => UUID.test(id))) throw guestNotFound();
      // Tout ou rien, comme le faux serveur : un invité inconnu → rien n'est changé.
      const { count, error: countError } = await supabase
        .from('event_guests')
        .select('id', { count: 'exact', head: true })
        .eq('event_id', eventId)
        .in('id', guestIds);
      if (countError) throw fromDbError(countError);
      if (count !== guestIds.length) throw guestNotFound();
      const { data, error } = await supabase
        .from('event_guests')
        .update({ status })
        .eq('event_id', eventId)
        .in('id', guestIds)
        .select(COLUMNS)
        .order('created_at')
        .order('id');
      if (error) throw fromDbError(error);
      return (data as EventGuestRow[]).map(toEventGuest);
    },

    async deleteEventGuests(eventId, guestIds) {
      await requireMyEvent(eventId);
      const ids = parseInput(deleteEventGuestsInputSchema, { guestIds }).guestIds.filter((id) =>
        UUID.test(id),
      );
      if (ids.length === 0) return;
      const { error } = await supabase
        .from('event_guests')
        .delete()
        .eq('event_id', eventId)
        .in('id', ids);
      if (error) throw fromDbError(error);
    },
  };
}
