import type { AccountType } from '@afro/common';
import { CalendarHeart, Store } from 'lucide-react';
import { cn } from '@/lib/utils';

const OPTIONS: { value: AccountType; label: string; hint: string; icon: typeof Store }[] = [
  {
    value: 'client',
    label: 'Je cherche des prestataires',
    hint: 'J’organise un événement',
    icon: CalendarHeart,
  },
  { value: 'provider', label: 'Je suis prestataire', hint: 'Je propose mes services', icon: Store },
];

interface AccountTypeChoiceProps {
  value: AccountType;
  onChange(value: AccountType): void;
  /** Cartes plus serrées (modal de connexion). */
  compact?: boolean;
}

/**
 * V2-1a : le choix du type de compte, à l'inscription (page `/inscription` et modal). Un compte est
 * client OU prestataire, pour toujours : on le demande avant de créer le compte (Google compris).
 * Deux vrais boutons radio (clavier : flèches) habillés en cartes.
 */
export function AccountTypeChoice({ value, onChange, compact = false }: AccountTypeChoiceProps) {
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="mb-2.5 text-base font-semibold">Vous êtes…</legend>
      <div className="grid grid-cols-2 gap-3">
        {OPTIONS.map(({ value: option, label, hint, icon: Icon }) => (
          <label
            key={option}
            className={cn(
              'flex cursor-pointer flex-col gap-1 rounded-2xl border-2 bg-card p-3 transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring',
              compact ? 'p-3' : 'p-4',
              value === option ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted',
            )}
          >
            <input
              type="radio"
              name="accountType"
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            <Icon
              className={cn('size-6', value === option ? 'text-primary' : 'text-muted-foreground')}
              aria-hidden
            />
            <span className="text-[15px] leading-snug font-semibold">{label}</span>
            <span className="text-sm text-muted-foreground">{hint}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** `?type=prestataire` (lien « Devenir prestataire ») préremplit le choix. */
export function accountTypeFromParam(param: string | null): AccountType {
  return param === 'prestataire' ? 'provider' : 'client';
}
