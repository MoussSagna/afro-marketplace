import {
  CHECKLIST_TASKS,
  FAR_MONTH_DAYS,
  checklistAutoRule,
  checklistTaskKey,
  daysBetween,
  type ChecklistGroup,
  type ChecklistItem,
  type EventTask,
  type TaskAutoReason,
} from '@afro/common';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/i18n/useLanguage';
import { monthName, monthTitle, shortDate, todayIso } from '@/lib/dates';
import { useWhen } from '../useWhen';

/** Les mots de la checklist : noms des tâches, délais, dates et raisons, dans la langue de l'app. */
export function useChecklistText() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const when = useWhen();
  const today = todayIso();

  /** « 3m » → « 3 mois avant », « 1w » → « 1 semaine avant ». */
  const offsetLabel = (offset: string) =>
    t(offset.endsWith('w') ? 'events.checklist.weeksBefore' : 'events.checklist.monthsBefore', {
      count: parseInt(offset, 10),
    });
  const autoReason = (reason: TaskAutoReason) =>
    reason.kind === 'booked'
      ? t('events.checklist.autoReasons.booked', { name: reason.providerName })
      : t(`events.checklist.autoReasons.${reason.kind}`);

  /** Qui chercher pour une tâche « Réserver… » (« un traiteur »). */
  const whoFor = (task: Pick<EventTask, 'templateKey'>) =>
    t(`events.checklist.who.${checklistTaskKey(task)}` as 'events.checklist.who.caterer');

  return {
    offsetLabel,
    autoReason,
    whoFor,
    /** Le nom d'une tâche proposée suit la langue de l'app ; un nom changé ou écrit par le client reste tel quel. */
    taskName(task: Pick<EventTask, 'label' | 'templateKey'>) {
      const key = checklistTaskKey(task);
      return key && CHECKLIST_TASKS[key].label === task.label
        ? t(`events.checklist.tasks.${key}`)
        : task.label;
    },
    /** « Avant le 10 janv. », « Prévu avant le 10 déc. », « Conseillé 3 mois avant », ou rien (sans date). */
    dateLabel({ task, timing }: ChecklistItem) {
      if (task.dueOn) {
        return t(timing === 'late' ? 'events.checklist.wasDue' : 'events.checklist.dueBefore', {
          date: shortDate(task.dueOn, locale),
        });
      }
      return task.offset
        ? t('events.checklist.advised', { offset: offsetLabel(task.offset) })
        : undefined;
    },
    /** Où en est une tâche ouverte : « À faire dans 3 jours », « En retard de 2 jours », « Budget renseigné ». */
    statusLabel({ task, done, auto, timing }: ChecklistItem) {
      if (auto) return autoReason(auto);
      if (done) return t('events.checklist.doneByYou');
      if (!task.dueOn) {
        return t(timing === 'asap' ? 'events.checklist.doAsap' : 'events.checklist.groups.undated');
      }
      const days = daysBetween(today, task.dueOn);
      return days < 0
        ? t('events.checklist.lateBy', { count: -days })
        : t('events.checklist.doWhen', { when: when(task.dueOn, today) });
    },
    /** « 1 en retard, 2 à faire dans les 7 jours ». */
    urgencyLabel({ late, soon }: { late: number; soon: number }) {
      const parts = [
        late > 0 && t('events.checklist.lateCount', { count: late }),
        soon > 0 && t('events.checklist.soonCount', { count: soon }),
      ].filter(Boolean);
      return parts.join(', ') || t('events.checklist.nothingUrgent');
    },
    /** « En retard », « Dans les 7 jours », « Janvier » (avec l'année s'il est loin). */
    groupTitle({ timing, items }: ChecklistGroup) {
      if (timing !== 'later') return t(`events.checklist.groups.${timing}`);
      const dueOn = items[0]!.task.dueOn!;
      if (daysBetween(today, dueOn) <= FAR_MONTH_DAYS) return monthName(dueOn, locale);
      return monthTitle(Number(dueOn.slice(0, 4)), Number(dueOn.slice(5, 7)) - 1, locale);
    },
    /** Comment cette tâche se coche toute seule ; `null` si seul le client peut la cocher. */
    autoTickHint(task: Pick<EventTask, 'templateKey'>) {
      const kind = checklistAutoRule(task)?.kind;
      if (!kind) return null;
      return kind === 'booked'
        ? t('events.checklist.autoTick.booked', { who: whoFor(task) })
        : t(`events.checklist.autoTick.${kind}`);
    },
  };
}
