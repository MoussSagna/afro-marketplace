import {
  ApiError,
  EVENT_GUEST_PARTY_MAX,
  EVENT_GUEST_STATUS_LABELS,
  EVENT_GUEST_STATUS_ORDER,
  eventGuestInputSchema,
  findGuestDuplicates,
  guestFullName,
  type EventGuest,
  type EventGuestInput,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Mail, Minus, Phone, Plus, Tag, TriangleAlert, UserRound } from 'lucide-react';
import { useId, useState } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { IconInput, RequiredMark } from '@/features/account/components/IconInput';
import { formatInstantDayMonth } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { GUEST_STATUS_DISPLAY } from '../../lib/guestList';

type Values = z.input<typeof eventGuestInputSchema>;
type Output = z.output<typeof eventGuestInputSchema>;

const LABEL = 'text-sm font-extrabold';

const emptyValues: Values = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  group: '',
  companions: 0,
  children: 0,
  notes: '',
  status: 'pending',
};

const valuesOf = (guest?: EventGuest): Values =>
  guest
    ? {
        firstName: guest.firstName,
        lastName: guest.lastName,
        email: guest.email ?? '',
        phone: guest.phone ?? '',
        group: guest.group ?? '',
        companions: guest.companions,
        children: guest.children,
        notes: guest.notes ?? '',
        status: guest.status,
      }
    : emptyValues;

/** Une erreur du serveur sur un champ (doublon), sinon un message général. */
function applyServerError(form: UseFormReturn<Values, unknown, Output>, error: unknown) {
  if (error instanceof ApiError && error.code === 'guest_email_taken') {
    form.setError('email', { message: error.message }, { shouldFocus: true });
  } else if (error instanceof ApiError && error.code === 'guest_phone_taken') {
    form.setError('phone', { message: error.message }, { shouldFocus: true });
  } else {
    form.setError('root', {
      message:
        error instanceof ApiError && error.status < 500
          ? error.message
          : 'L’invité n’a pas pu être enregistré. Vérifie ta connexion et réessaie.',
    });
  }
}

/**
 * Le formulaire d'un invité, pour l'ajouter ou le modifier (toutes ses informations, pré-remplies).
 * Doublons, vérifiés avant d'envoyer avec la liste déjà chargée (puis par le serveur) :
 * - même e-mail ou même téléphone qu'un autre invité : erreur sous le champ, on ne peut pas envoyer ;
 * - même prénom et nom : avertissement, « Ajouter quand même » (deux personnes peuvent s'appeler pareil).
 */
export function GuestForm({
  guest,
  guests,
  groups,
  onSubmit,
  submitLabel,
  footer,
}: {
  /** L'invité modifié (absent : ajout). */
  guest?: EventGuest;
  /** Les invités de l'événement (doublons). */
  guests: readonly EventGuest[];
  /** Les groupes déjà utilisés, proposés à la saisie. */
  groups: readonly string[];
  /** Envoie l'invité ; rejette avec l'erreur du serveur. Après un ajout réussi, le formulaire se vide. */
  onSubmit(input: EventGuestInput): Promise<unknown>;
  submitLabel: string;
  footer?: React.ReactNode;
}) {
  const id = useId();
  const form = useForm<Values, unknown, Output>({
    resolver: zodResolver(eventGuestInputSchema),
    defaultValues: valuesOf(guest),
  });
  /** L'homonyme signalé ; « Ajouter quand même » l'accepte pour ce nom-là. */
  const [homonym, setHomonym] = useState<EventGuest | null>(null);
  const [acceptedName, setAcceptedName] = useState<string | null>(null);
  const { isSubmitting, errors } = form.formState;

  /** `accepted` : le nom (en minuscules) dont l'homonyme est accepté (« Ajouter quand même »). */
  const submitWith = (accepted: string | null) =>
    form.handleSubmit(async (values) => {
      const duplicates = findGuestDuplicates(guests, values, guest?.id);
      if (duplicates.email) {
        form.setError(
          'email',
          { message: `Cette adresse est déjà celle de ${guestFullName(duplicates.email)}` },
          { shouldFocus: true },
        );
      }
      if (duplicates.phone) {
        form.setError(
          'phone',
          { message: `Ce numéro est déjà celui de ${guestFullName(duplicates.phone)}` },
          { shouldFocus: !duplicates.email },
        );
      }
      if (duplicates.email || duplicates.phone) return;
      const name = guestFullName(values).toLowerCase();
      if (duplicates.sameName && accepted !== name) {
        setHomonym(duplicates.sameName);
        return;
      }
      setHomonym(null);
      try {
        await onSubmit(values);
        if (!guest) {
          form.reset(emptyValues);
          setAcceptedName(null);
          form.setFocus('firstName');
        }
      } catch (error) {
        applyServerError(form, error);
      }
    });
  const submit = submitWith(acceptedName);

  return (
    <Form {...form}>
      <form
        onSubmit={submit}
        noValidate
        aria-label={guest ? `Modifier ${guestFullName(guest)}` : 'Ajouter un invité'}
        className="flex flex-col gap-3.5"
        onChange={() => homonym && setHomonym(null)}
      >
        {homonym && (
          <div
            role="alert"
            className="flex gap-2.5 rounded-[14px] bg-warning-muted p-3.5 text-sm text-warning"
          >
            <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
            <div>
              <b className="text-foreground">{guestFullName(homonym)}</b> est déjà dans ta liste (
              {homonym.group && `${homonym.group}, `}ajouté le{' '}
              {formatInstantDayMonth(homonym.createdAt)}). C’est une autre personne ?
              <div className="mt-2">
                <Button
                  type="button"
                  size="sm"
                  className="font-bold"
                  onClick={() => {
                    const name = guestFullName(form.getValues()).toLowerCase();
                    setAcceptedName(name);
                    setHomonym(null);
                    void submitWith(name)();
                  }}
                >
                  {guest ? 'Enregistrer quand même' : 'Ajouter quand même'}
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <TextField
            form={form}
            name="firstName"
            label="Prénom"
            required
            placeholder="Ex. Aminata"
            autoComplete="off"
          />
          <TextField
            form={form}
            name="lastName"
            label="Nom"
            required
            placeholder="Ex. Diop"
            autoComplete="off"
          />
        </div>
        <TextField
          form={form}
          name="email"
          label="E-mail"
          icon={Mail}
          type="email"
          placeholder="nom@exemple.fr"
        />
        <TextField
          form={form}
          name="phone"
          label="Téléphone"
          icon={Phone}
          type="tel"
          placeholder="06 12 34 56 78"
        />
        <TextField
          form={form}
          name="group"
          label="Groupe"
          icon={Tag}
          placeholder="Famille, amis, collègues…"
          list={groups.length > 0 ? `${id}-groups` : undefined}
        />
        {groups.length > 0 && (
          <datalist id={`${id}-groups`}>
            {groups.map((g) => (
              <option key={g} value={g} />
            ))}
          </datalist>
        )}

        <div className="grid grid-cols-2 gap-3">
          <CountField form={form} name="companions" label="Accompagnants" />
          <CountField form={form} name="children" label="Enfants" />
        </div>

        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={LABEL}>Réponse</FormLabel>
              <div role="radiogroup" aria-label="Réponse" className="grid grid-cols-3 gap-1.5">
                {EVENT_GUEST_STATUS_ORDER.map((status) => {
                  const { icon: Icon } = GUEST_STATUS_DISPLAY[status];
                  const checked = field.value === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      role="radio"
                      aria-checked={checked}
                      onClick={() => field.onChange(status)}
                      className={cn(
                        'flex h-11 items-center justify-center gap-1.5 rounded-[10px] border bg-card text-[13.5px] font-extrabold text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                        checked &&
                          status === 'confirmed' &&
                          'border-success bg-success-muted text-success',
                        checked &&
                          status === 'pending' &&
                          'border-warning bg-warning-muted text-warning',
                        checked &&
                          status === 'declined' &&
                          'border-muted-foreground bg-secondary text-foreground',
                      )}
                    >
                      <Icon className="size-[15px]" aria-hidden />
                      {EVENT_GUEST_STATUS_LABELS[status]}
                    </button>
                  );
                })}
              </div>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={LABEL}>
                Alimentation ou commentaire <Optional />
              </FormLabel>
              <FormControl>
                <Textarea
                  rows={2}
                  placeholder="Ex. végétarien, allergie, arrive après la cérémonie…"
                  className="min-h-[68px] rounded-[10px] bg-card text-base md:text-[15px]"
                  {...field}
                  value={typeof field.value === 'string' ? field.value : ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {errors.root && (
          <p
            role="alert"
            className="rounded-[14px] bg-red-50 p-3 text-sm font-semibold text-destructive"
          >
            {errors.root.message}
          </p>
        )}

        <Button
          type="submit"
          variant="cta"
          size="lg"
          className="mt-1 h-12 text-base"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : guest ? null : (
            <Plus aria-hidden />
          )}
          {submitLabel}
        </Button>
        {footer}
      </form>
    </Form>
  );
}

const Optional = () => <small className="font-semibold text-muted-foreground">(facultatif)</small>;

function TextField({
  form,
  name,
  label,
  required = false,
  icon = UserRound,
  ...input
}: {
  form: UseFormReturn<Values, unknown, Output>;
  name: 'firstName' | 'lastName' | 'email' | 'phone' | 'group';
  label: string;
  required?: boolean;
  icon?: typeof UserRound;
} & Omit<React.ComponentProps<'input'>, 'form' | 'name'>) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className={LABEL}>
            {label} {required ? <RequiredMark /> : <Optional />}
          </FormLabel>
          <FormControl>
            <IconInput
              icon={icon}
              aria-required={required || undefined}
              {...input}
              {...field}
              value={typeof field.value === 'string' ? field.value : ''}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

/** Un nombre de 0 à 20, avec « − » et « + » (le champ reste saisissable au clavier). */
function CountField({
  form,
  name,
  label,
}: {
  form: UseFormReturn<Values, unknown, Output>;
  name: 'companions' | 'children';
  label: string;
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => {
        const value = Number(field.value ?? 0);
        const set = (next: number) =>
          field.onChange(Math.max(0, Math.min(EVENT_GUEST_PARTY_MAX, next)));
        return (
          <FormItem>
            <FormLabel className={LABEL}>{label}</FormLabel>
            <div className="flex h-11 items-center justify-between rounded-[10px] border border-input bg-card px-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-lg bg-muted"
                aria-label={`${label} : un de moins`}
                disabled={value <= 0}
                onClick={() => set(value - 1)}
              >
                <Minus aria-hidden />
              </Button>
              <FormControl>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={EVENT_GUEST_PARTY_MAX}
                  className="w-12 [appearance:textfield] bg-transparent text-center text-base font-black tabular-nums outline-none [&::-webkit-inner-spin-button]:appearance-none"
                  name={field.name}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  value={Number.isNaN(value) ? '' : value}
                  onChange={(e) =>
                    field.onChange(e.target.value === '' ? 0 : Number(e.target.value))
                  }
                />
              </FormControl>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-lg bg-muted"
                aria-label={`${label} : un de plus`}
                disabled={value >= EVENT_GUEST_PARTY_MAX}
                onClick={() => set(value + 1)}
              >
                <Plus aria-hidden />
              </Button>
            </div>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
}
