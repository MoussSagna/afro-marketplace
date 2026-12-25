import type { EventChecklist, EventChecklistFacts, EventTask } from '../types';
import { daysBetween } from '../utils/dates';
import {
  CHECKLIST_TASKS,
  suggestedDueOn,
  type ChecklistAutoRule,
  type ChecklistTask,
} from './eventChecklistTemplates';

/*
 * La checklist d'un événement : règles pures (pas de réseau, pas d'horloge). Le serveur renvoie les tâches et
 * les faits ; tout le reste (coché tout seul, retard, progression) se calcule ici.
 */

/** Combien de jours à l'avance une tâche devient « à faire maintenant ». */
export const CHECKLIST_SOON_DAYS = 7;

/** Pourquoi une tâche s'est cochée toute seule. */
export type TaskAutoReason =
  { kind: 'budget' } | { kind: 'guests' } | { kind: 'booked'; providerName: string };

/**
 * Où ranger une tâche à faire : en retard, dès que possible (délai déjà passé à la création), dans les 7 jours,
 * plus tard, ou sans date.
 */
export type TaskTiming = 'late' | 'asap' | 'soon' | 'later' | 'undated';

export interface ChecklistItem {
  task: EventTask;
  done: boolean;
  /** Le fait qui la coche, si le client ne l'a pas cochée lui-même. */
  auto: TaskAutoReason | null;
  timing: TaskTiming;
}

export interface EventChecklistSummary {
  /** À faire, dans l'ordre d'affichage : retard, dès que possible, par date, puis sans date. */
  todo: ChecklistItem[];
  /** Faites, de la plus récente à la plus ancienne échéance. */
  done: ChecklistItem[];
  total: number;
  /** La progression, en % arrondi ; 0 sans tâche. */
  percent: number;
  late: number;
  /** À faire maintenant sans être en retard : dès que possible, ou dans les 7 jours. */
  soon: number;
  /** La pastille de l'onglet : `late + soon`. */
  urgent: number;
}

function autoRuleOf(task: Pick<EventTask, 'templateKey'>): ChecklistAutoRule | undefined {
  const known: Record<string, ChecklistTask> = CHECKLIST_TASKS;
  const key = task.templateKey;
  return key !== undefined && Object.hasOwn(known, key) ? known[key]?.auto : undefined;
}

/** Le fait qui coche cette tâche, s'il y en a un. */
export function taskAutoReason(
  task: Pick<EventTask, 'templateKey'>,
  facts: EventChecklistFacts,
): TaskAutoReason | null {
  const rule = autoRuleOf(task);
  switch (rule?.kind) {
    case 'budget':
      return facts.budgetSet ? { kind: 'budget' } : null;
    case 'guests':
      return facts.guestListStarted ? { kind: 'guests' } : null;
    case 'booked': {
      const provider = facts.booked.find((b) =>
        b.categorySlugs.some((slug) => rule.categorySlugs.includes(slug)),
      );
      return provider ? { kind: 'booked', providerName: provider.providerName } : null;
    }
    default:
      return null;
  }
}

/**
 * Ce qu'on enregistre quand le client coche ou décoche. Si son choix dit la même chose que les faits, on n'enregistre
 * rien (`null`) : une tâche cochée puis décochée par erreur se cochera encore toute seule plus tard.
 */
export function taskDoneChoice(
  task: Pick<EventTask, 'templateKey'>,
  facts: EventChecklistFacts,
  wanted: boolean,
): boolean | null {
  return wanted === (taskAutoReason(task, facts) !== null) ? null : wanted;
}

export function taskTiming(task: Pick<EventTask, 'dueOn' | 'offset'>, today: string): TaskTiming {
  if (!task.dueOn) return task.offset ? 'asap' : 'undated';
  const days = daysBetween(today, task.dueOn);
  if (days < 0) return 'late';
  return days <= CHECKLIST_SOON_DAYS ? 'soon' : 'later';
}

const TIMING_ORDER: Record<TaskTiming, number> = {
  late: 0,
  asap: 1,
  soon: 2,
  later: 3,
  undated: 4,
};

export function summarizeEventChecklist(
  { tasks, facts }: Pick<EventChecklist, 'tasks' | 'facts'>,
  today: string,
): EventChecklistSummary {
  const items = tasks.map((task): ChecklistItem => {
    const auto = task.done === undefined ? taskAutoReason(task, facts) : null;
    return { task, done: task.done ?? auto !== null, auto, timing: taskTiming(task, today) };
  });
  const byDate = (a: ChecklistItem, b: ChecklistItem) =>
    (a.task.dueOn ?? '').localeCompare(b.task.dueOn ?? '');
  // `sort` est stable : à date égale, l'ordre du serveur (celui de la liste) est gardé.
  const todo = items
    .filter((i) => !i.done)
    .sort((a, b) => TIMING_ORDER[a.timing] - TIMING_ORDER[b.timing] || byDate(a, b));
  const done = items.filter((i) => i.done).sort((a, b) => byDate(b, a));
  const late = todo.filter((i) => i.timing === 'late').length;
  const soon = todo.filter((i) => i.timing === 'asap' || i.timing === 'soon').length;
  return {
    todo,
    done,
    total: items.length,
    percent: items.length === 0 ? 0 : Math.round((done.length * 100) / items.length),
    late,
    soon,
    urgent: late + soon,
  };
}

export interface TaskShift {
  /** Les tâches qui changent de date ; `dueOn: null` : le nouveau délai est déjà passé, « Dès que possible ». */
  moves: { task: EventTask; dueOn: string | null; done: boolean }[];
  /** Les tâches à faire dont le client a choisi la date : on n'y touche pas. */
  kept: EventTask[];
}

/**
 * La date de l'événement change : les tâches dont la date vient de la liste proposée la suivent. Celles déjà
 * faites aussi, pour rester justes si on les décoche.
 */
export function planTaskShift(
  checklist: Pick<EventChecklist, 'tasks' | 'facts'>,
  eventDate: string,
  today: string,
): TaskShift {
  const { todo, done } = summarizeEventChecklist(checklist, today);
  const moves = [...todo, ...done].flatMap(({ task, done }) => {
    if (!task.offset) return [];
    const dueOn = suggestedDueOn(eventDate, task.offset, today);
    return dueOn === (task.dueOn ?? null) ? [] : [{ task, dueOn, done }];
  });
  return {
    moves,
    kept: todo.map(({ task }) => task).filter((task) => task.dueOn && !task.offset),
  };
}
