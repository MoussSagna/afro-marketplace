import { EVENT_TYPE_LABELS, type EventType, type QuoteRequestFormValues } from '@afro/common';
import type { Control } from 'react-hook-form';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';

/**
 * « Sans événement » : les informations à remplir soi-même (type, date, lieu, invités, budget),
 * comme avant la refonte du 20/12/2026.
 */
export function FreeEventFields({
  control,
  minDate,
}: {
  control: Control<QuoteRequestFormValues>;
  minDate: string;
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <FormField
        control={control}
        name="eventType"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Type d’événement</FormLabel>
            <FormControl>
              <NativeSelect {...field}>
                <option value="">Choisir…</option>
                {(Object.keys(EVENT_TYPE_LABELS) as EventType[]).map((type) => (
                  <option key={type} value={type}>
                    {EVENT_TYPE_LABELS[type]}
                  </option>
                ))}
              </NativeSelect>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="eventDate"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Date</FormLabel>
            <FormControl>
              <Input type="date" min={minDate} {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="eventCity"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Ville</FormLabel>
            <FormControl>
              <Input autoComplete="address-level2" placeholder="Ex. : Créteil" {...field} />
            </FormControl>
            <FormDescription>L’adresse précise ne sera donnée qu’à la réservation.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="eventPostalCode"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Code postal</FormLabel>
            <FormControl>
              <Input
                inputMode="numeric"
                autoComplete="postal-code"
                placeholder="Ex. : 94000"
                maxLength={5}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="guestCount"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nombre d’invités (facultatif)</FormLabel>
            <FormControl>
              <Input inputMode="numeric" placeholder="Ex. : 120" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <div className="grid grid-cols-2 gap-3">
        <FormField
          control={control}
          name="budgetMin"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Budget min (€)</FormLabel>
              <FormControl>
                <Input inputMode="numeric" placeholder="Ex. : 1500" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="budgetMax"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Budget max (€)</FormLabel>
              <FormControl>
                <Input inputMode="numeric" placeholder="Ex. : 2500" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}
