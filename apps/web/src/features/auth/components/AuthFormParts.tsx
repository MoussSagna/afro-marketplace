import { ApiError } from '@afro/common';
import { Loader2, type LucideIcon } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import type { Control, FieldPath, FieldValues } from 'react-hook-form';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { cn } from '@/lib/utils';
import { FormAlert } from './AuthHeading';
import { AuthInput, PasswordInput } from './AuthInput';

/*
 * Les morceaux communs aux formulaires d'authentification (ménage R3, 20/12/2026) : les pages
 * (`/connexion`, `/inscription`, `/mot-de-passe-oublie`) et la fenêtre de connexion (`AuthModal`) les partagent.
 * Seul l'habillage change, d'où les deux variantes :
 * - `page` : libellé visible au-dessus du champ, champ arrondi à 16 px ;
 * - `modal` : champ en pilule, libellé lu seulement par les lecteurs d'écran (le texte d'exemple suffit à l'écran).
 */
export type AuthVariant = 'page' | 'modal';

const STYLES = {
  page: {
    item: 'gap-2.5',
    label: 'text-base font-semibold',
    field: undefined,
    message: undefined,
    submit: 'mt-2 h-14 w-full rounded-full text-lg font-semibold',
  },
  modal: {
    item: 'gap-1.5',
    label: 'sr-only',
    field: 'h-[54px] rounded-full',
    message: 'px-4',
    submit: 'h-[54px] w-full rounded-full text-[17px] font-semibold',
  },
} as const;

/** Le lien souligné des formulaires d'authentification (« Mot de passe oublié ? », « Renvoyer le code »…). */
export const AUTH_LINK =
  'rounded-sm font-semibold text-primary underline underline-offset-4 outline-none hover:text-primary-hover focus-visible:ring-[3px] focus-visible:ring-ring';

interface AuthTextFieldProps<T extends FieldValues> extends Omit<
  ComponentProps<'input'>,
  'name' | 'value' | 'defaultValue' | 'onChange' | 'onBlur'
> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  icon: LucideIcon;
  /** Un champ mot de passe, avec le bouton œil. */
  password?: boolean;
  variant?: AuthVariant;
  /** Remplace l'écart entre libellé, champ et message (ex. `gap-2` sous les règles du mot de passe). */
  itemClassName?: string;
  /** Affiché sous le champ, avant le message d'erreur (les règles du mot de passe). */
  children?: ReactNode;
}

/** Un champ texte d'authentification : libellé, champ avec icône, aide éventuelle et message d'erreur. */
export function AuthTextField<T extends FieldValues>({
  control,
  name,
  label,
  icon,
  password = false,
  variant = 'page',
  itemClassName,
  className,
  children,
  ...inputProps
}: AuthTextFieldProps<T>) {
  const styles = STYLES[variant];
  const Input = password ? PasswordInput : AuthInput;
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={itemClassName ?? styles.item}>
          <FormLabel className={styles.label}>{label}</FormLabel>
          <FormControl>
            <Input
              icon={icon}
              className={cn(styles.field, className)}
              {...inputProps}
              {...field}
              value={field.value as string}
            />
          </FormControl>
          {children && variant === 'modal' ? <div className="px-4">{children}</div> : children}
          <FormMessage className={styles.message} />
        </FormItem>
      )}
    />
  );
}

/** La case « J'accepte les conditions d'utilisation et la politique de confidentialité ». */
export function AcceptTermsField<T extends FieldValues>({
  control,
  name,
  className,
}: {
  control: Control<T>;
  name: FieldPath<T>;
  className?: string;
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={cn('gap-2', className)}>
          <div className="flex items-start gap-3">
            <FormControl>
              <input
                type="checkbox"
                checked={field.value as boolean}
                onChange={(event) => field.onChange(event.target.checked)}
                onBlur={field.onBlur}
                name={field.name}
                ref={field.ref}
                className="mt-0.5 size-5 shrink-0 accent-primary"
              />
            </FormControl>
            <FormLabel className="block text-[15px] leading-snug font-normal">
              J’accepte les{' '}
              <Link to="/cgu" target="_blank" className="font-semibold text-primary underline">
                conditions d’utilisation
              </Link>{' '}
              et la{' '}
              <Link
                to="/confidentialite"
                target="_blank"
                className="font-semibold text-primary underline"
              >
                politique de confidentialité
              </Link>
            </FormLabel>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

/** Le bouton d'envoi : désactivé pendant l'appel, avec une roue et « Connexion… », « Création… »… */
export function AuthSubmitButton({
  pending,
  pendingLabel,
  variant = 'page',
  className,
  children,
}: {
  pending: boolean;
  pendingLabel: string;
  variant?: AuthVariant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Button
      type="submit"
      size="lg"
      disabled={pending}
      className={cn(STYLES[variant].submit, className)}
    >
      {pending ? (
        <>
          <Loader2 className="animate-spin" aria-hidden /> {pendingLabel}
        </>
      ) : (
        children
      )}
    </Button>
  );
}

/** L'erreur d'un appel au serveur, au-dessus du formulaire : son message s'il vient de l'API, sinon `fallback`. */
export function ApiErrorAlert({ error, fallback }: { error: unknown; fallback: string }) {
  if (!error) return null;
  return <FormAlert>{error instanceof ApiError ? error.message : fallback}</FormAlert>;
}
