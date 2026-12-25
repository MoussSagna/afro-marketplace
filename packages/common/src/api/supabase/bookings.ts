import type { SupabaseClient } from '@supabase/supabase-js';
import {
  acceptQuoteInputSchema,
  cancelBookingInputSchema,
  createQuoteInputSchema,
  declineOtherQuotesInputSchema,
} from '../../schemas';
import type { BookingSummary } from '../../types';
import { ApiError, type ApiClient, type Side } from '../ApiClient';
import { fromDbError, parseInput, unauthenticated } from './errors';
import {
  toBooking,
  toProviderCard,
  toPublicUser,
  toQuote,
  toReview,
  type BookingRow,
  type CardRow,
  type PublicUserJson,
  type QuoteRow,
  type ReviewRow,
} from './mappers';
import { requestsApi } from './requests';

type BookingsApi = Pick<
  ApiClient,
  | 'createQuote'
  | 'acceptQuote'
  | 'declineQuote'
  | 'declineOtherQuotes'
  | 'listBookings'
  | 'cancelBooking'
  | 'getProviderDashboard'
>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const quoteNotFound = () => new ApiError(404, 'Devis introuvable.', 'quote_not_found');
const bookingNotFound = () => new ApiError(404, 'Réservation introuvable.', 'booking_not_found');

/** Une ligne de la vue my_bookings (tout est assemblé en JSON par la base). */
interface MyBookingRow {
  id: string;
  side: Side;
  booking: BookingRow;
  provider: CardRow;
  client: PublicUserJson;
  review: ReviewRow | null;
}

function toBookingSummary(row: MyBookingRow): BookingSummary {
  return {
    booking: toBooking(row.booking),
    provider: toProviderCard(row.provider),
    client: toPublicUser(row.client),
    ...(row.review && { review: toReview(row.review) }),
  };
}

/**
 * S6 : devis, réservations et tableau de bord du prestataire. Les écritures sont des
 * fonctions SQL : `accept_quote` fait tout d'un coup (règle n° 5), `cancel_booking` applique
 * la politique d'annulation (règle n° 9).
 */
export function bookingsApi(supabase: SupabaseClient): BookingsApi {
  const requests = requestsApi(supabase);

  async function requireSession() {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw unauthenticated();
    return data.session;
  }

  async function completePastBookings() {
    const { error } = await supabase.rpc('complete_past_bookings');
    if (error) throw fromDbError(error);
  }

  /** Les fonctions SQL des devis renvoient la ligne du devis : on relit ses lignes. */
  async function readQuote(id: string) {
    const { data, error } = await supabase
      .from('quotes')
      .select('*, lines:quote_lines(*)')
      .eq('id', id)
      .single<QuoteRow>();
    if (error) throw fromDbError(error);
    return toQuote(data);
  }

  async function listBookings(side: Side) {
    await requireSession();
    await completePastBookings();
    const { data, error } = await supabase
      .from('my_bookings')
      .select('*')
      .eq('side', side)
      .order('event_date')
      .order('created_at');
    if (error) throw fromDbError(error);
    return (data as MyBookingRow[]).map(toBookingSummary);
  }

  return {
    async createQuote(input) {
      await requireSession();
      const data = parseInput(createQuoteInputSchema, input);
      if (!UUID.test(data.quoteRequestId)) {
        throw new ApiError(404, 'Demande introuvable.', 'quote_request_not_found');
      }
      const { data: row, error } = await supabase
        .rpc('create_quote', {
          p_quote_request_id: data.quoteRequestId,
          p_lines: data.lines.map((line) => ({
            label: line.label,
            quantity: line.quantity,
            unit_price: line.unitPrice,
          })),
          p_deposit_rate: data.depositRate,
          p_valid_until: data.validUntil,
          p_conditions: data.conditions ?? null,
        })
        .single<{ id: string }>();
      if (error) throw fromDbError(error);
      return readQuote(row.id);
    },

    async acceptQuote(quoteId, input) {
      await requireSession();
      if (!UUID.test(quoteId)) throw quoteNotFound();
      const { eventAddress } = parseInput(acceptQuoteInputSchema, input);
      const { data, error } = await supabase
        .rpc('accept_quote', { p_quote_id: quoteId, p_event_address: eventAddress })
        .single<BookingRow>();
      if (error) throw fromDbError(error);
      return toBooking(data);
    },

    async declineQuote(quoteId) {
      await requireSession();
      if (!UUID.test(quoteId)) throw quoteNotFound();
      const { data, error } = await supabase
        .rpc('decline_quote', { p_quote_id: quoteId })
        .single<{ id: string }>();
      if (error) throw fromDbError(error);
      return readQuote(data.id);
    },

    async declineOtherQuotes(quoteIds) {
      await requireSession();
      const input = parseInput(declineOtherQuotesInputSchema, { quoteIds });
      if (!input.quoteIds.every((id) => UUID.test(id))) throw quoteNotFound();
      const { error } = await supabase.rpc('decline_other_quotes', { p_quote_ids: input.quoteIds });
      if (error) throw fromDbError(error);
    },

    listBookings,

    async cancelBooking(bookingId, input) {
      await requireSession();
      if (!UUID.test(bookingId)) throw bookingNotFound();
      const { reason } = parseInput(cancelBookingInputSchema, input);
      const { data, error } = await supabase
        .rpc('cancel_booking', { p_booking_id: bookingId, p_reason: reason })
        .single<BookingRow>();
      if (error) throw fromDbError(error);
      return toBooking(data);
    },

    async getProviderDashboard() {
      const session = await supabase.auth.getSession();
      const userId = session.data.session?.user.id;
      const { data: provider, error } = userId
        ? await supabase
            .from('provider_profiles')
            .select('rating_average, rating_count')
            .eq('user_id', userId)
            .maybeSingle<{ rating_average: number | string; rating_count: number }>()
        : { data: null, error: null };
      if (error) throw fromDbError(error);
      if (!provider) throw new ApiError(403, 'Réservé aux prestataires.', 'not_provider');

      // Les demandes (les plus récentes d'abord) et les réservations à venir.
      const [received, bookings] = await Promise.all([
        requests.listQuoteRequests('provider'),
        listBookings('provider'),
      ]);
      const upcoming = bookings.filter((b) => b.booking.status === 'confirmed');
      return {
        pendingRequestsCount: received.filter((r) => r.request.status === 'pending').length,
        upcomingBookingsCount: upcoming.length,
        ratingAverage: Number(provider.rating_average),
        ratingCount: provider.rating_count,
        recentRequests: received.slice(0, 5),
        upcomingBookings: upcoming.slice(0, 5),
      };
    },
  };
}
