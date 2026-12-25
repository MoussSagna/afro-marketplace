import {
  CHECKLIST_TASKS,
  daysBetween,
  type Category,
  type ChecklistItem,
  type ChecklistTask,
  type ChecklistTaskKey,
  type EventTask,
  type PlannedEvent,
  type TaskAutoReason,
} from '@afro/common';
import {
  Armchair,
  Baby,
  Bell,
  BookOpen,
  Building2,
  Cake,
  Camera,
  Church,
  ClipboardList,
  Clock,
  CookingPot,
  Euro,
  FileText,
  Flower2,
  Gem,
  Gift,
  Hand,
  Handshake,
  ListMusic,
  Mic,
  Music,
  Send,
  Shirt,
  Sparkles,
  Users,
  Utensils,
  Volume2,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { capitalize, formatDayMonth, formatMonthLong, formatMonthYear } from '@/lib/dates';
import { budgetStepHref, daysUntilLabel, plural, todayInParis } from './eventDisplay';
import { eventSearchUrl } from './eventSearch';
import { publishNeedUrl } from './needDisplay';

/*
 * L'affichage de la checklist d'un événement : groupes, dates en français, et ce que l'on peut faire pour chaque
 * tâche connue. Les calculs (fait, en retard, progression) sont dans `rules/eventChecklist.ts` (@afro/common).
 */

export const TASK_ICONS: Record<ChecklistTaskKey, LucideIcon> = {
  budget: Euro,
  venue: Building2,
  'guest-list': Users,
  photographer: Camera,
  caterer: CookingPot,
  music: Music,
  decoration: Flower2,
  beauty: Sparkles,
  cake: Cake,
  invitations: Send,
  'guest-reminder': Bell,
  seating: Armchair,
  playlist: ListMusic,
  'final-count': Utensils,
  arrivals: Clock,
  'last-payments': Wallet,
  outfits: Shirt,
  'town-hall': FileText,
  officiant: Church,
  readings: BookOpen,
  'dowry-families': Handshake,
  'dowry-gifts': Gift,
  'henna-artist': Hand,
  'henna-outfits': Shirt,
  rings: Gem,
  'ceremony-place': Church,
  godparents: Users,
  'child-outfit': Baby,
  speakers: Mic,
  program: ClipboardList,
  'sound-check': Volume2,
};

/** Qui chercher pour chaque tâche « Réserver… » (« Chercher un traiteur », « le devis d’un traiteur »). */
const PROVIDER_NOUNS: Partial<Record<ChecklistTaskKey, string>> = {
  venue: 'une salle',
  photographer: 'un photographe',
  caterer: 'un traiteur',
  music: 'un DJ ou un groupe',
  decoration: 'un décorateur',
  beauty: 'un coiffeur ou un maquilleur',
  cake: 'un pâtissier',
  'henna-artist': 'un artiste henné',
};

/** Les tâches qui se font dans un autre onglet de l'événement. */
const TASK_TABS: Partial<
  Record<ChecklistTaskKey, { tab: 'invites' | 'budget'; short: string; long: string }>
> = {
  'guest-list': { tab: 'invites', short: 'Voir', long: 'Ouvrir la liste des invités' },
  invitations: { tab: 'invites', short: 'Inviter', long: 'Ouvrir la liste des invités' },
  'guest-reminder': { tab: 'invites', short: 'Voir', long: 'Ouvrir la liste des invités' },
  'last-payments': { tab: 'budget', short: 'Voir', long: 'Ouvrir le budget' },
};

/** Ce que Wenzee permet de faire pour une tâche ; absent : rien à part la cocher. */
export interface TaskAction {
  kind: 'find' | 'open';
  /** Sur la ligne (« Trouver »). */
  short: string;
  /** Dans la fenêtre de la tâche (« Chercher un traiteur »). */
  long: string;
  href: string;
  /** « Publier un besoin », pour un prestataire. */
  publishHref?: string;
}

const taskKey = ({ templateKey }: Pick<EventTask, 'templateKey'>): ChecklistTaskKey | undefined =>
  templateKey !== undefined && Object.hasOwn(CHECKLIST_TASKS, templateKey)
    ? (templateKey as ChecklistTaskKey)
    : undefined;

export function taskAction(
  task: Pick<EventTask, 'templateKey'>,
  event: Pick<PlannedEvent, 'id' | 'city' | 'date'>,
  categories: readonly Category[],
): TaskAction | null {
  const key = taskKey(task);
  if (!key) return null;
  if (key === 'budget') {
    return {
      kind: 'open',
      short: 'Fixer',
      long: 'Fixer mon budget',
      href: budgetStepHref(event.id),
    };
  }
  const target = TASK_TABS[key];
  if (target) {
    const href = `/evenements/${event.id}?onglet=${target.tab}`;
    return { kind: 'open', short: target.short, long: target.long, href };
  }
  const { auto }: ChecklistTask = CHECKLIST_TASKS[key];
  // Un événement passé : on ne cherche plus de prestataire.
  if (auto?.kind !== 'booked' || event.date < todayInParis()) return null;
  // Deux métiers pour une tâche (« DJ ou groupe ») : la famille, avec ces deux sous-catégories cochées.
  const [first = '', ...others] = auto.categorySlugs;
  const parentId = categories.find((c) => c.slug === first)?.parentId;
  const group = categories.find((c) => c.id === parentId);
  return {
    kind: 'find',
    short: 'Trouver',
    long: `Chercher ${PROVIDER_NOUNS[key]}`,
    href:
      others.length > 0 && group
        ? eventSearchUrl(event, group.slug, [...auto.categorySlugs])
        : eventSearchUrl(event, first),
    publishHref: publishNeedUrl(event.id, first),
  };
}

/** Comment cette tâche se coche toute seule ; `null` si seul le client peut la cocher. */
export function autoTickHint(task: Pick<EventTask, 'templateKey'>): string | null {
  const key = taskKey(task);
  const { auto }: Partial<ChecklistTask> = key ? CHECKLIST_TASKS[key] : {};
  switch (auto?.kind) {
    case 'budget':
      return 'Elle se coche toute seule dès que ton budget est rempli.';
    case 'guests':
      return 'Elle se coche toute seule dès que tu ajoutes un premier invité.';
    case 'booked':
      return `Elle se coche toute seule dès que tu acceptes le devis d’${PROVIDER_NOUNS[key!]}. Tu as trouvé ailleurs ? Coche-la toi-même.`;
    default:
      return null;
  }
}

/** « 3m » → « 3 mois avant », « 1w » → « 1 semaine avant ». */
export function offsetLabel(offset: string): string {
  const count = parseInt(offset, 10);
  return `${offset.endsWith('w') ? plural(count, 'semaine') : `${count} mois`} avant`;
}

export function autoReasonLabel(reason: TaskAutoReason): string {
  switch (reason.kind) {
    case 'budget':
      return 'Budget renseigné';
    case 'guests':
      return 'Liste d’invités commencée';
    case 'booked':
      return `${reason.providerName} réservé`;
  }
}

/** « Prévu avant le 10 déc. », « Avant le 10 janv. », « Conseillé 3 mois avant » ou rien (sans date). */
export function taskDateLabel({ task, timing }: ChecklistItem): string {
  if (task.dueOn) {
    return `${timing === 'late' ? 'Prévu avant' : 'Avant'} le ${formatDayMonth(task.dueOn)}`;
  }
  return task.offset ? `Conseillé ${offsetLabel(task.offset)}` : '';
}

/** Sous le titre de la fenêtre d'une tâche. */
export function taskStatusLabel({ task, done, auto, timing }: ChecklistItem, today: string) {
  if (auto) return autoReasonLabel(auto);
  if (done) return 'Cochée par toi';
  if (!task.dueOn) return timing === 'asap' ? 'À faire dès que possible' : 'Sans date';
  const days = daysBetween(today, task.dueOn);
  return days < 0 ? `En retard de ${plural(-days, 'jour')}` : `À faire ${daysUntilLabel(days)}`;
}

/** « 1 en retard, 2 à faire maintenant ». */
export function urgencyLabel({ late, soon }: { late: number; soon: number }): string {
  const parts = [late > 0 && `${late} en retard`, soon > 0 && `${soon} à faire dans les 7 jours`];
  return parts.filter(Boolean).join(', ') || 'Rien d’urgent cette semaine';
}

export interface ChecklistGroup {
  id: string;
  title: string;
  late: boolean;
  items: ChecklistItem[];
}

/** Les tâches à faire, déjà triées, rangées sous « En retard », « Dans les 7 jours », puis par mois. */
export function groupTodo(todo: readonly ChecklistItem[], today: string): ChecklistGroup[] {
  const groups = new Map<string, ChecklistGroup>();
  for (const item of todo) {
    const id = item.timing === 'later' ? item.task.dueOn!.slice(0, 7) : item.timing;
    const group = groups.get(id);
    if (group) group.items.push(item);
    else groups.set(id, { id, title: groupTitle(item, today), late: id === 'late', items: [item] });
  }
  return [...groups.values()];
}

function groupTitle({ timing, task }: ChecklistItem, today: string): string {
  switch (timing) {
    case 'late':
      return 'En retard';
    case 'asap':
      return 'Dès que possible';
    case 'soon':
      return 'Dans les 7 jours';
    case 'undated':
      return 'Sans date';
    case 'later': {
      // À un an ou plus, « Janvier » seul serait ambigu.
      const far = daysBetween(today, task.dueOn!) > 330;
      return capitalize((far ? formatMonthYear : formatMonthLong)(task.dueOn!));
    }
  }
}
