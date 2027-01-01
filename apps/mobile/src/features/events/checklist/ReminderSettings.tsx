import {
  accountDefaults,
  checklistReminder,
  nextReminderDay,
  setChecklistReminder,
  wantsChecklistReminder,
  type EventChecklist,
  type PlannedEvent,
} from '@afro/common';
import { Mail } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Switch, View } from 'react-native';
import { Button, Card, Heading, Text } from '@/components/ui';
import { useSaveAccount } from '@/features/account/useSaveAccount';
import { FormAlert } from '@/features/auth/components/FormAlert';
import { useErrorText } from '@/i18n/useErrorText';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { dayTitle, todayIso } from '@/lib/dates';
import { useSessionStore } from '@/stores/session';
import { toast } from '@/stores/toasts';
import { useThemeColors } from '@/theme/useTheme';

/** « Rappel du lundi », sous les tâches. */
export function ReminderCard({ onOpen }: { onOpen(): void }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <Card className="gap-3.5 p-4">
      <View className="flex-row items-center gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-xl bg-muted">
          <Mail size={20} color={colors.primary} />
        </View>
        <View className="flex-1">
          <Heading level={3}>{t('events.checklist.reminderTitle')}</Heading>
          <Text size="sm" tone="muted">
            {t('events.checklist.reminderHint')}
          </Text>
        </View>
      </View>
      <Button variant="outline" size="md" fullWidth onPress={onOpen}>
        {t('events.checklist.reminderSettings')}
      </Button>
    </Card>
  );
}

/** « Mes rappels » : allumer ou couper l'e-mail du lundi, avec l'aperçu du prochain. */
export function ReminderSettings({
  event,
  checklist,
  onSaved,
}: {
  event: PlannedEvent;
  checklist: EventChecklist;
  onSaved(): void;
}) {
  const { t } = useTranslation();
  const { apiError } = useErrorText();
  const colors = useThemeColors();
  const user = useSessionStore((s) => s.user);
  const [on, setOn] = useState(() => !user || wantsChecklistReminder(user.notificationPrefs));
  const { save, errors, mutation } = useSaveAccount();
  // Un compte incomplet (sans nom, par exemple) est refusé avant l'envoi.
  const refused = Object.keys(errors).length > 0;

  function submit() {
    if (!user) return;
    save(
      {
        ...accountDefaults(user),
        notificationPrefs: setChecklistReminder(user.notificationPrefs, on),
      },
      () => {
        onSaved();
        toast({ title: t(on ? 'events.checklist.reminderOn' : 'events.checklist.reminderOff') });
      },
    );
  }

  return (
    <>
      <View className="min-h-touch flex-row items-center justify-between gap-4">
        <View className="flex-1">
          <Text weight="bold">{t('events.checklist.reminderSwitch')}</Text>
          <Text size="sm" tone="muted">
            {t('events.checklist.reminderNothing')}
          </Text>
        </View>
        <Switch
          accessibilityLabel={t('events.checklist.reminderSwitch')}
          accessibilityHint={t('events.checklist.reminderNothing')}
          value={on}
          onValueChange={setOn}
          trackColor={{ true: colors.primary, false: colors.input }}
        />
      </View>
      <ReminderPreview event={event} checklist={checklist} off={!on} />
      <FormAlert
        message={mutation.isError || refused ? apiError(refused ? null : mutation.error) : null}
      />
      <Button fullWidth loading={mutation.isPending} onPress={submit}>
        {t('events.checklist.save')}
      </Button>
    </>
  );
}

/** Ce que dira le prochain e-mail. Il part en français, quelle que soit la langue de l'app. */
function ReminderPreview({
  event,
  checklist,
  off,
}: {
  event: PlannedEvent;
  checklist: EventChecklist;
  off: boolean;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const day = nextReminderDay(todayIso());
  const reminder = checklistReminder(event, checklist, day);
  return (
    <View className={cn('gap-3 rounded-2xl bg-muted p-3.5', off && 'opacity-60')}>
      <View className="gap-0.5">
        <Text size="xs" tone="muted">
          {t('events.checklist.previewTitle')}
        </Text>
        <Text size="sm" tone="muted">
          {t('events.checklist.previewWhen', { day: dayTitle(day, locale) })}
        </Text>
        <Text weight="bold">{reminder ? reminder.subject : t('events.checklist.previewNone')}</Text>
      </View>
      {reminder ? (
        <View className="rounded-xl bg-card px-3.5 py-1.5">
          {reminder.tasks.map((task, index) => (
            <View
              key={task.id}
              accessible
              className={cn('py-2.5', index > 0 && 'border-t border-border')}
            >
              <Text size="sm" weight="bold">
                {task.label}
              </Text>
              <Text
                size="xs"
                weight={task.late ? 'bold' : 'regular'}
                className={task.late ? 'text-warning' : 'text-muted-foreground'}
              >
                {task.status}
              </Text>
            </View>
          ))}
          {reminder.hidden > 0 ? (
            <Text size="xs" tone="muted" className="border-t border-border py-2.5">
              {t('events.checklist.previewHidden', { count: reminder.hidden })}
            </Text>
          ) : null}
        </View>
      ) : null}
      <Text size="xs" tone="muted">
        {t('events.checklist.previewOnce')}
      </Text>
    </View>
  );
}
