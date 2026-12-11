import {
  PLANNED_EVENT_TYPE_LABELS,
  formatPrice,
  plannedEventTypeSchema,
  singlePostalCode,
  type Category,
  type EventDraft,
  type PlannedEventType,
} from '@afro/common';
import {
  CalendarDays,
  Check,
  CircleAlert,
  MapPin,
  Minus,
  Plus,
  type LucideIcon,
} from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { CityCombobox } from '@/components/CityCombobox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { groupIcon } from '@/features/search/lib/searchDraft';
import { EVENT_TYPE_ICONS } from '../../lib/eventDisplay';
import {
  BUDGET_SLIDER,
  EVENT_STEP_LABELS,
  EVENT_TYPE_HINTS,
  GROUP_EXAMPLES,
  GUEST_MAX,
  GUEST_SHORTCUTS,
  GUEST_STEP,
  draftCents,
  stepSummary,
  visibleRangeLabel,
  type EventFlowErrors,
} from '../../lib/eventSteps';

/*
 * Les écrans du parcours « Créer un événement » (maquette « Créer un événement », téléphone et
 * ordinateur). Tutoiement partout, comme les messages d'erreur (`eventMessages`).
 */

type Patch = (patch: Partial<EventDraft>) => void;

/** Le titre et la phrase d'introduction d'une étape (le titre reçoit le focus à chaque étape). */
export function StepTitle({ title, intro }: { title: string; intro?: ReactNode }) {
  return (
    <header className="mb-6">
      <h2
        tabIndex={-1}
        data-step-title
        className="font-sans text-[26px] leading-tight font-extrabold outline-none sm:text-[32px]"
      >
        {title}
      </h2>
      {intro && <p className="mt-2 text-[15px] text-muted-foreground">{intro}</p>}
    </header>
  );
}

export function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-3 flex items-center gap-1.5 text-sm text-destructive">
      <CircleAlert className="size-4 shrink-0" aria-hidden />
      {message}
    </p>
  );
}

/** La coche ronde ou carrée des cartes choisies. */
function Tick({ checked, square = false }: { checked: boolean; square?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-6 shrink-0 items-center justify-center border-2 text-primary-foreground transition-colors',
        square ? 'rounded-md' : 'rounded-full',
        checked ? 'border-primary bg-primary' : 'border-clay bg-card',
        !square && !checked && 'invisible',
      )}
    >
      <Check className="size-3.5" strokeWidth={3.2} />
    </span>
  );
}

function IconBox({ icon: Icon, active }: { icon: LucideIcon; active: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors',
        active ? 'bg-primary text-primary-foreground' : 'bg-muted text-primary',
      )}
    >
      <Icon className="size-[22px]" strokeWidth={2} />
    </span>
  );
}

// ------------------------------------------------------------------ 1. Type

export function TypeStep({
  value,
  onPick,
  error,
}: {
  value: string;
  onPick(type: PlannedEventType): void;
  error?: string;
}) {
  const errorId = useId();
  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="sr-only">Type d’événement</legend>
      <StepTitle
        title="Quel type d’événement organises-tu ?"
        intro="On te proposera les bons prestataires."
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-3.5">
        {plannedEventTypeSchema.options.map((type) => {
          const checked = value === type;
          return (
            <label
              key={type}
              className={cn(
                'relative flex min-h-[104px] cursor-pointer flex-col items-start gap-2.5 rounded-2xl border-2 bg-card p-4 transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring',
                checked ? 'border-primary' : 'border-transparent shadow-card hover:border-clay',
              )}
            >
              <input
                type="radio"
                name="type"
                value={type}
                checked={checked}
                onChange={() => onPick(type)}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              <IconBox icon={EVENT_TYPE_ICONS[type]} active={checked} />
              <span className="text-base font-extrabold">
                {PLANNED_EVENT_TYPE_LABELS[type]}
                <small className="mt-0.5 block text-xs font-semibold text-muted-foreground">
                  {EVENT_TYPE_HINTS[type]}
                </small>
              </span>
              <span className="absolute top-3 right-3">
                <Tick checked={checked} />
              </span>
            </label>
          );
        })}
      </div>
      <FieldError id={errorId} message={error} />
    </fieldset>
  );
}

// ------------------------------------------------------------------ 2. Date et lieu

/** Un champ : libellé, contrôle, message d'erreur relié par aria-describedby. */
function Field({
  label,
  error,
  className,
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  children: (props: {
    id: string;
    'aria-invalid'?: true;
    'aria-describedby'?: string;
  }) => ReactNode;
}) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label htmlFor={id} className="text-[13px] font-extrabold text-muted-foreground">
        {label}
      </Label>
      {children({ id, ...(error && { 'aria-invalid': true, 'aria-describedby': errorId }) })}
      {error && (
        <p id={errorId} className="flex items-center gap-1.5 text-sm text-destructive">
          <CircleAlert className="size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass = 'h-[52px] rounded-[14px] bg-card text-base font-semibold';
const iconClass =
  'pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-muted-foreground';

export function PlaceStep({
  draft,
  patch,
  errors,
  today,
}: {
  draft: EventDraft;
  patch: Patch;
  errors: EventFlowErrors;
  today: string;
}) {
  return (
    <div>
      <StepTitle
        title="Quand et où ?"
        intro="Une date approximative suffit, tu pourras la changer."
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Nom de l’événement" error={errors.name} className="md:col-span-2">
          {(props) => (
            <Input
              {...props}
              name="name"
              enterKeyHint="next"
              maxLength={80}
              autoComplete="off"
              placeholder="Ex. Mariage d’Aïssatou et Moussa"
              value={draft.name}
              onChange={(e) => patch({ name: e.target.value })}
              className={inputClass}
            />
          )}
        </Field>
        <Field label="Date" error={errors.date}>
          {(props) => (
            <div className="relative">
              <CalendarDays className={iconClass} aria-hidden />
              <Input
                {...props}
                type="date"
                name="date"
                min={today}
                value={draft.date}
                onChange={(e) => patch({ date: e.target.value })}
                className={cn(inputClass, 'pl-10')}
              />
            </div>
          )}
        </Field>
        <Field label="Ville" error={errors.city}>
          {(props) => (
            <CityCombobox
              label="Ville"
              name="city"
              aria-invalid={props['aria-invalid']}
              aria-describedby={props['aria-describedby']}
              value={draft.city}
              onValueChange={(city) => patch({ city })}
              // Une seule possibilité de code postal : on le remplit ; sinon (Paris…), on laisse choisir.
              onCommuneSelect={(commune) => {
                const postalCode = singlePostalCode(commune);
                if (postalCode) patch({ postalCode });
              }}
              icon={<MapPin className={iconClass} aria-hidden />}
              inputClassName={cn(inputClass, 'pl-10')}
            />
          )}
        </Field>
        <Field label="Code postal" error={errors.postalCode}>
          {(props) => (
            <Input
              {...props}
              name="postalCode"
              enterKeyHint="next"
              inputMode="numeric"
              maxLength={5}
              autoComplete="postal-code"
              placeholder="Ex. 75011"
              value={draft.postalCode}
              onChange={(e) => patch({ postalCode: e.target.value })}
              className={inputClass}
            />
          )}
        </Field>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        La ville et le code postal servent aux demandes de devis ; l’adresse exacte n’est donnée
        qu’après réservation.
      </p>
    </div>
  );
}

// ------------------------------------------------------------------ 3. Invités

export function GuestsStep({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange(value: string): void;
  error?: string;
}) {
  const id = useId();
  const count = Number(value) || 0;
  const set = (n: number) => onChange(String(Math.min(GUEST_MAX, Math.max(1, n))));
  const roundButton =
    'flex size-[52px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-border bg-card text-primary transition-colors hover:border-clay disabled:opacity-40';
  return (
    <div>
      <StepTitle
        title="Combien d’invités ?"
        intro="Une estimation, pour que les traiteurs et les salles puissent te répondre."
      />
      <div className="mx-2 mt-9 flex items-center justify-between gap-3">
        <button
          type="button"
          className={roundButton}
          aria-label={`Moins ${GUEST_STEP} invités`}
          disabled={count <= 1}
          onClick={() => set(count - GUEST_STEP)}
        >
          <Minus className="size-[22px]" strokeWidth={2.4} aria-hidden />
        </button>
        <div className="flex min-w-0 flex-col items-center">
          <label htmlFor={id} className="sr-only">
            Nombre d’invités
          </label>
          <input
            id={id}
            name="guestCount"
            enterKeyHint="next"
            type="number"
            inputMode="numeric"
            min={1}
            max={GUEST_MAX}
            placeholder="0"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className="w-44 [appearance:textfield] rounded-xl bg-transparent text-center text-[56px] leading-none font-extrabold text-primary outline-none placeholder:text-clay focus-visible:ring-[3px] focus-visible:ring-ring [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <span aria-hidden className="mt-1.5 text-sm font-bold text-muted-foreground">
            invités
          </span>
        </div>
        <button
          type="button"
          className={roundButton}
          aria-label={`Plus ${GUEST_STEP} invités`}
          disabled={count >= GUEST_MAX}
          onClick={() => set(count + GUEST_STEP)}
        >
          <Plus className="size-[22px]" strokeWidth={2.4} aria-hidden />
        </button>
      </div>
      <FieldError id={`${id}-error`} message={error} />
      <div
        role="group"
        aria-label="Raccourcis"
        className="mt-7 flex flex-wrap justify-center gap-2"
      >
        {GUEST_SHORTCUTS.map((n) => {
          const last = n === GUEST_SHORTCUTS.at(-1);
          const on = last ? count >= n : count === n;
          return (
            <button
              key={n}
              type="button"
              aria-pressed={on}
              onClick={() => set(n)}
              className={cn(
                'h-10 rounded-full border-[1.5px] px-4 text-sm font-bold transition-colors',
                on
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-card hover:border-clay',
              )}
            >
              {last ? `${n} et +` : n}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ 4. Budget

export function BudgetStep({
  draft,
  patch,
  error,
}: {
  draft: EventDraft;
  patch: Patch;
  error?: string;
}) {
  const id = useId();
  const cents = draftCents(draft);
  const typed = draft.budgetAmount ?? '';
  // « Je ne sais pas encore » : pas de montant (ni ancienne fourchette gardée).
  const unknown = typed.trim() === '' && !draft.budget;
  // La dernière valeur choisie, pour la retrouver en décochant « Je ne sais pas encore ».
  const [last, setLast] = useState(() => (cents !== null ? cents / 100 : 5000));
  const euros = cents !== null ? cents / 100 : last;
  const guests = Number(draft.guestCount) || 0;
  // Toucher au budget remplace l'ancienne fourchette d'un événement d'avant le montant exact.
  const setAmount = (text: string) => patch({ budgetAmount: text, budget: '' });

  return (
    <div>
      <StepTitle
        title="Quel budget prévois-tu ?"
        intro="Le montant exact reste privé. Les prestataires ne voient qu’une fourchette."
      />
      {/* Toujours en couleur normale, même « À définir » : le bloc reste utilisable (curseur, montant), le griser
          faisait croire qu'il était désactivé. */}
      <div className="rounded-[20px] bg-card px-[18px] py-[22px] shadow-card">
        <p
          aria-live="polite"
          className="text-center text-[42px] leading-none font-extrabold text-primary"
        >
          {unknown || cents === null ? 'À définir' : formatPrice(cents)}
        </p>
        {!unknown && cents !== null && guests > 0 && (
          <p className="mt-2 text-center text-sm text-muted-foreground">
            soit environ{' '}
            <b className="text-foreground">{formatPrice(Math.round(cents / guests / 100) * 100)}</b>{' '}
            par invité
          </p>
        )}
        <input
          type="range"
          aria-label="Budget total"
          aria-valuetext={formatPrice(Math.min(euros, BUDGET_SLIDER.max) * 100)}
          min={BUDGET_SLIDER.min}
          max={BUDGET_SLIDER.max}
          step={BUDGET_SLIDER.step}
          value={Math.min(Math.max(euros, BUDGET_SLIDER.min), BUDGET_SLIDER.max)}
          onChange={(e) => {
            setLast(Number(e.target.value));
            setAmount(e.target.value);
          }}
          className="mt-5 h-7 w-full accent-primary"
        />
        <div className="flex justify-between text-xs font-bold text-muted-foreground">
          <span>500 €</span>
          <span>30 000 € et +</span>
        </div>
        <div className="mt-4 flex flex-col gap-1.5">
          <Label htmlFor={id} className="text-[13px] font-extrabold text-muted-foreground">
            Montant précis (jusqu’à 100 000 €)
          </Label>
          <div className="relative">
            <Input
              id={id}
              name="budgetAmount"
              enterKeyHint="next"
              inputMode="decimal"
              autoComplete="off"
              placeholder="Ex. 15000"
              value={typed}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-error` : undefined}
              onChange={(e) => {
                const value = e.target.value;
                const next = Number(value.replace(/\s/g, '').replace(',', '.'));
                if (Number.isFinite(next) && next > 0) setLast(next);
                setAmount(value);
              }}
              className="h-12 rounded-[14px] pr-10 text-base font-semibold"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 font-bold text-muted-foreground"
            >
              €
            </span>
          </div>
          {error && (
            <p id={`${id}-error`} className="flex items-center gap-1.5 text-sm text-destructive">
              <CircleAlert className="size-4 shrink-0" aria-hidden />
              {error}
            </p>
          )}
        </div>
        <p className="mt-3.5 rounded-xl bg-background px-3 py-2.5 text-[13px] text-muted-foreground">
          Fourchette vue par les prestataires :{' '}
          <b className="text-foreground">{visibleRangeLabel(draft)}</b>
        </p>
      </div>
      <label
        className={cn(
          'mt-3.5 flex min-h-[52px] cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] bg-card px-4 py-3.5 text-[15px] font-bold has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring',
          unknown ? 'border-primary' : 'border-border',
        )}
      >
        <input
          type="checkbox"
          checked={unknown}
          onChange={() => (unknown ? setAmount(String(last)) : setAmount(''))}
          className="sr-only"
        />
        <Tick checked={unknown} square />
        Je ne sais pas encore
      </label>
    </div>
  );
}

// ------------------------------------------------------------------ 5. Prestations

export function GroupsStep({
  groups,
  selected,
  suggested,
  typeLabel,
  onToggle,
  error,
}: {
  /** Les familles du catalogue (undefined pendant le chargement). */
  groups: Category[] | undefined;
  selected: string[];
  suggested: string[];
  typeLabel: string;
  onToggle(groupId: string): void;
  error?: string;
}) {
  const errorId = useId();
  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="sr-only">Prestations souhaitées</legend>
      <StepTitle
        title="De quelles prestations as-tu besoin ?"
        intro={`On a pré-coché ce qu’on prévoit souvent pour ${typeLabel}. Plusieurs choix possibles.`}
      />
      {!groups ? (
        <div role="status" aria-label="Chargement" className="grid gap-2.5 md:grid-cols-2">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-[68px] rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-2.5 md:grid-cols-2">
          {groups.map((group) => {
            const checked = selected.includes(group.id);
            return (
              <label
                key={group.id}
                className={cn(
                  'flex min-h-[64px] cursor-pointer items-center gap-3 rounded-2xl border-2 bg-card px-3.5 py-3 transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring',
                  checked ? 'border-primary' : 'border-transparent shadow-card hover:border-clay',
                )}
              >
                <input
                  type="checkbox"
                  name="desiredGroups"
                  value={group.id}
                  checked={checked}
                  onChange={() => onToggle(group.id)}
                  className="sr-only"
                />
                <IconBox icon={groupIcon(group.slug)} active={checked} />
                <span className="min-w-0 flex-1">
                  <b className="block text-[15px]">{group.name}</b>
                  {GROUP_EXAMPLES[group.slug] && (
                    <small className="mt-0.5 block text-xs text-muted-foreground">
                      {GROUP_EXAMPLES[group.slug]}
                    </small>
                  )}
                </span>
                {suggested.includes(group.id) && (
                  <span className="rounded-full bg-warning-muted px-2 py-0.5 text-[11px] font-extrabold text-warning">
                    Suggéré
                  </span>
                )}
                <Tick checked={checked} square />
              </label>
            );
          })}
        </div>
      )}
      <FieldError id={errorId} message={error} />
    </fieldset>
  );
}

// ------------------------------------------------------------------ Récapitulatif

export function RecapStep({
  draft,
  groups,
  editing,
  onEdit,
  onDescription,
}: {
  draft: EventDraft;
  groups: Category[];
  editing: boolean;
  onEdit(step: number): void;
  onDescription(value: string): void;
}) {
  const descriptionId = useId();
  return (
    <div>
      <StepTitle
        title="Tout est bon ?"
        intro={editing ? 'Vérifie tes modifications.' : 'Vérifie ton événement avant de le créer.'}
      />
      <ul
        aria-label="Récapitulatif"
        className="divide-y divide-border overflow-hidden rounded-[20px] bg-card shadow-card"
      >
        {EVENT_STEP_LABELS.map((label, index) => {
          const step = index + 1;
          const title = step === 5 ? `Prestations (${draft.desiredGroups?.length ?? 0})` : label;
          return (
            <li key={label} className="flex min-h-11 items-center gap-3 px-4 py-3.5">
              <span className="min-w-0 flex-1">
                <small className="block text-[13px] text-muted-foreground">{title}</small>
                <b className="block text-[15px] break-words">
                  {stepSummary(step, draft, groups) || '—'}
                </b>
              </span>
              <button
                type="button"
                onClick={() => onEdit(step)}
                aria-label={`Modifier : ${label}`}
                className="min-h-11 rounded-lg px-1 text-sm font-extrabold text-primary hover:underline"
              >
                Modifier
              </button>
            </li>
          );
        })}
      </ul>
      {editing ? (
        <div className="mt-5 flex flex-col gap-1.5">
          <Label
            htmlFor={descriptionId}
            className="text-[13px] font-extrabold text-muted-foreground"
          >
            Description (facultative)
          </Label>
          <Textarea
            id={descriptionId}
            name="description"
            rows={4}
            maxLength={600}
            placeholder="Ambiance souhaitée, déroulé, contraintes…"
            value={draft.description}
            onChange={(e) => onDescription(e.target.value)}
            className="rounded-[14px] bg-card text-[15px]"
          />
        </div>
      ) : (
        <p className="mx-1 mt-3.5 text-[13px] text-muted-foreground">
          Tu pourras ajouter une description et tout modifier plus tard.
        </p>
      )}
    </div>
  );
}
