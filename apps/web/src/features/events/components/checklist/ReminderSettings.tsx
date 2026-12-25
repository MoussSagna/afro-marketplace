import {
  checklistReminder,
  nextReminderDay,
  setChecklistReminder,
  wantsChecklistReminder,
  type EventChecklist,
  type PlannedEvent,
  type User,
} from '@afro/common';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Logo } from '@/components/Logo';
import { useSaveAccount } from '@/features/account/lib/useSaveAccount';
import { capitalize, formatDayLong } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { plural, todayInParis } from '../../lib/eventDisplay';

/** « Mes rappels » : allumer ou couper l'e-mail du lundi, avec l'aperçu du prochain. */
export function ReminderSettings({
  user,
  event,
  checklist,
  onSaved,
  onCancel,
}: {
  user: User;
  event: PlannedEvent;
  checklist: EventChecklist;
  onSaved(on: boolean): void;
  onCancel(): void;
}) {
  const [on, setOn] = useState(() => wantsChecklistReminder(user.notificationPrefs));
  const [failed, setFailed] = useState(false);
  const { save, isPending } = useSaveAccount();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFailed(false);
    try {
      await save({ notificationPrefs: setChecklistReminder(user.notificationPrefs, on) });
      onSaved(on);
    } catch {
      setFailed(true);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <label htmlFor="weekly-reminder" className="flex flex-col gap-0.5">
          <span className="font-extrabold">Un e-mail le lundi matin</span>
          <span id="weekly-reminder-hint" className="text-[15px] text-muted-foreground">
            Rien à faire cette semaine ? Pas d’e-mail.
          </span>
        </label>
        <Switch
          id="weekly-reminder"
          aria-label="Un e-mail le lundi matin"
          aria-describedby="weekly-reminder-hint"
          checked={on}
          onCheckedChange={setOn}
        />
      </div>
      <ReminderPreview user={user} event={event} checklist={checklist} off={!on} />
      {failed && (
        <p
          role="alert"
          className="rounded-[14px] bg-red-50 p-3 text-sm font-semibold text-destructive"
        >
          Ton choix n’a pas pu être enregistré. Vérifie ta connexion et réessaie.
        </p>
      )}
      <div className="flex items-center gap-2.5 md:justify-end">
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-12 rounded-full px-5 font-bold"
          onClick={onCancel}
        >
          Annuler
        </Button>
        <Button
          type="submit"
          variant="cta"
          size="lg"
          className="h-12 rounded-full text-base max-md:flex-1"
          disabled={isPending}
        >
          {isPending && <Loader2 className="animate-spin" aria-hidden />}
          Enregistrer
        </Button>
      </div>
    </form>
  );
}

function ReminderPreview({
  user,
  event,
  checklist,
  off,
}: {
  user: User;
  event: PlannedEvent;
  checklist: EventChecklist;
  off: boolean;
}) {
  const day = nextReminderDay(todayInParis());
  const reminder = checklistReminder(event, checklist, day);
  return (
    <section
      aria-label="Aperçu de l’e-mail"
      className={cn(
        'flex flex-col gap-3 rounded-[18px] bg-muted p-3 transition-opacity md:p-[18px]',
        off && 'opacity-60',
      )}
    >
      <p className="text-sm text-muted-foreground">
        {capitalize(formatDayLong(day))}, 8 h
        <strong className="block text-[15px] text-foreground">
          {reminder ? reminder.subject : 'Rien à faire : pas d’e-mail ce lundi'}
        </strong>
      </p>
      {reminder && (
        <div className="flex flex-col gap-3 rounded-[14px] bg-card p-[18px]">
          <Logo className="h-6 self-start" />
          <p className="text-[15px]">
            Bonjour {user.firstName}, {reminder.intro}
          </p>
          <ul>
            {reminder.tasks.map((task) => (
              <li key={task.id} className="border-t py-2.5">
                <p className="font-bold">{task.label}</p>
                <p
                  className={cn(
                    'text-sm',
                    task.late ? 'font-bold text-warning' : 'text-muted-foreground',
                  )}
                >
                  {task.status}
                </p>
              </li>
            ))}
          </ul>
          {reminder.hidden > 0 && (
            <p className="text-sm text-muted-foreground">
              Et {plural(reminder.hidden, 'autre')} dans ta checklist.
            </p>
          )}
          {/* Le bouton de l'e-mail, en image : ici, il ne mène nulle part. */}
          <span className="self-start rounded-full bg-primary px-5 py-2.5 text-[15px] font-bold text-primary-foreground">
            Ouvrir ma checklist
          </span>
        </div>
      )}
      <p className="text-sm text-muted-foreground">Plusieurs événements ? Un seul e-mail.</p>
    </section>
  );
}
