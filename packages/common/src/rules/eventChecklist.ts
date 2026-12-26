import type { Category, EventChecklist, EventChecklistFacts, EventTask } from '../types';
import { daysBetween } from '../utils/dates';
import {
  CHECKLIST_TASKS,
  suggestedDueOn,
  type ChecklistAutoRule,
  type ChecklistTask,
  type ChecklistTaskKey,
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

/** La tâche de la liste proposée d'où vient celle-ci ; absent si le client l'a ajoutée (ou si la clé est inconnue). */
export const checklistTaskKey = ({
  templateKey,
}: Pick<EventTask, 'templateKey'>): ChecklistTaskKey | undefined =>
  templateKey !== undefined && Object.hasOwn(CHECKLIST_TASKS, templateKey)
    ? (templateKey as ChecklistTaskKey)
    : undefined;

/** Ce qui coche cette tâche toute seule, s'il y a quelque chose. */
export function checklistAutoRule(
  task: Pick<EventTask, 'templateKey'>,
): ChecklistAutoRule | undefined {
  const key = checklistTaskKey(task);
  const { auto }: Partial<ChecklistTask> = key ? CHECKLIST_TASKS[key] : {};
  return auto;
}

/** Où se fait une tâche dans Wenzee : fixer le budget, les invités, les dépenses, ou chercher un prestataire. */
export type TaskTarget =
  | { kind: 'budget' | 'guests' | 'expenses' }
  | {
      kind: 'find';
      /** Les métiers qui conviennent, le principal d'abord. */
      categorySlugs: readonly string[];
      /** Plusieurs métiers (« DJ ou groupe ») : la famille qui les contient, à chercher d'un coup. */
      groupSlug?: string;
    };

const TASK_TARGETS: Partial<Record<ChecklistTaskKey, 'budget' | 'guests' | 'expenses'>> = {
  budget: 'budget',
  'guest-list': 'guests',
  invitations: 'guests',
  'guest-reminder': 'guests',
  'last-payments': 'expenses',
};

/** `null` : rien à faire dans Wenzee, à part cocher la tâche. */
export function taskTarget(
  task: Pick<EventTask, 'templateKey'>,
  eventDate: string,
  categories: readonly Category[],
  today: string,
): TaskTarget | null {
  const key = checklistTaskKey(task);
  const kind = key && TASK_TARGETS[key];
  if (kind) return { kind };
  const rule = checklistAutoRule(task);
  // Un événement passé : on ne cherche plus de prestataire.
  if (rule?.kind !== 'booked' || eventDate < today) return null;
  const { categorySlugs } = rule;
  const parentId = categories.find((c) => c.slug === categorySlugs[0])?.parentId;
  const group =
    categorySlugs.length > 1 ? categories.find((c) => c.id === parentId)?.slug : undefined;
  return { kind: 'find', categorySlugs, ...(group && { groupSlug: group }) };
}

/** Le fait qui coche cette tâche, s'il y en a un. */
export function taskAutoReason(
  task: Pick<EventTask, 'templateKey'>,
  facts: EventChecklistFacts,
): TaskAutoReason | null {
  const rule = checklistAutoRule(task);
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

export interface ChecklistGroup {
  /** Le classement, ou le mois (« 2027-01 ») pour ce qui vient plus tard. */
  id: string;
  timing: TaskTiming;
  items: ChecklistItem[];
}

/** Les tâches à faire, déjà triées, rangées : en retard, dès que possible, dans les 7 jours, par mois, sans date. */
export function groupTodo(todo: readonly ChecklistItem[]): ChecklistGroup[] {
  const groups = new Map<string, ChecklistGroup>();
  for (const item of todo) {
    const { timing, task } = item;
    const id = timing === 'later' ? task.dueOn!.slice(0, 7) : timing;
    const group = groups.get(id);
    if (group) group.items.push(item);
    else groups.set(id, { id, timing, items: [item] });
  }
  return [...groups.values()];
}

/** À partir de combien de jours un mois s'écrit avec son année : « Janvier » seul serait ambigu. */
export const FAR_MONTH_DAYS = 330;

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
