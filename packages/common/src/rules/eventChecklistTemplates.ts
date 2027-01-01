import type { EventTaskInput, PlannedEventType } from '../types';
import { addDays, addMonths, daysBetween } from '../utils/dates';

/*
 * Les listes proposées au départ, par type d'événement (décision D12 : dans le code, relues par Mouss ; celle
 * du mariage a été validée avec la maquette le 25/12/2026).
 */

/** Ce qui coche une tâche toute seule : le budget, la liste d'invités, ou un prestataire réservé. */
export type ChecklistAutoRule =
  | { kind: 'budget' }
  | { kind: 'guests' }
  /** Un prestataire réservé dans l'une de ces catégories (slugs du catalogue). */
  | { kind: 'booked'; categorySlugs: readonly string[] };

export interface ChecklistTask {
  label: string;
  auto?: ChecklistAutoRule;
}

const booked = (...categorySlugs: string[]): ChecklistAutoRule => ({
  kind: 'booked',
  categorySlugs,
});

/** Toutes les tâches connues. La clé est enregistrée avec la tâche : ne jamais en renommer une. */
export const CHECKLIST_TASKS = {
  budget: { label: 'Fixer ton budget', auto: { kind: 'budget' } },
  venue: { label: 'Réserver la salle', auto: booked('salles-de-reception') },
  'guest-list': { label: 'Commencer la liste des invités', auto: { kind: 'guests' } },
  photographer: { label: 'Réserver le photographe', auto: booked('photographes') },
  caterer: { label: 'Réserver le traiteur', auto: booked('traiteurs', 'food-trucks') },
  music: { label: 'Réserver le DJ ou le groupe', auto: booked('dj', 'musique-live') },
  decoration: { label: 'Réserver la décoration', auto: booked('decorateurs') },
  beauty: {
    label: 'Réserver la coiffure et le maquillage',
    auto: booked('coiffure', 'maquillage'),
  },
  cake: { label: 'Commander le gâteau', auto: booked('patisserie') },
  invitations: { label: 'Envoyer les invitations' },
  'guest-reminder': { label: 'Relancer les invités sans réponse' },
  seating: { label: 'Faire le plan de table' },
  playlist: { label: 'Donner la playlist au DJ' },
  'final-count': { label: 'Donner le nombre final d’invités au traiteur' },
  arrivals: { label: 'Confirmer l’heure d’arrivée des prestataires' },
  'last-payments': { label: 'Préparer les derniers paiements' },
  // Mariage
  outfits: { label: 'Choisir les tenues et le tissu des familles' },
  'town-hall': { label: 'Déposer le dossier à la mairie' },
  officiant: { label: 'Rencontrer l’officiant' },
  readings: { label: 'Choisir les textes et les chants' },
  'dowry-families': { label: 'Réunir les deux familles pour la dot' },
  'dowry-gifts': { label: 'Acheter les cadeaux de la dot' },
  'henna-artist': { label: 'Réserver l’artiste henné', auto: booked('henne') },
  'henna-outfits': { label: 'Préparer les tenues de la soirée henné' },
  rings: { label: 'Confier les alliances à un proche' },
  // Baptême
  'ceremony-place': { label: 'Fixer la date avec le lieu de culte' },
  godparents: { label: 'Choisir le parrain et la marraine' },
  'child-outfit': { label: 'Choisir la tenue de l’enfant' },
  // Conférence
  speakers: { label: 'Confirmer les intervenants' },
  program: { label: 'Fixer le programme' },
  'sound-check': { label: 'Vérifier le son et la vidéo' },
} as const satisfies Record<string, ChecklistTask>;

export type ChecklistTaskKey = keyof typeof CHECKLIST_TASKS;

/** Les moments d'un mariage : chacun ajoute ses tâches (« Qu'est-ce que tu prévois ? »). */
export type ChecklistMoment = 'civil' | 'religious' | 'dowry' | 'henna' | 'party';

/** Les moments proposés pour un type d'événement (aucun : la question n'est pas posée). */
export const CHECKLIST_MOMENTS: Record<
  PlannedEventType,
  readonly { id: ChecklistMoment; label: string; selected: boolean }[]
> = {
  wedding: [
    { id: 'civil', label: 'Mairie', selected: true },
    { id: 'religious', label: 'Cérémonie religieuse', selected: false },
    { id: 'dowry', label: 'Dot', selected: true },
    { id: 'henna', label: 'Soirée henné', selected: false },
    { id: 'party', label: 'Soirée dansante', selected: true },
  ],
  party: [],
  baptism: [],
  birthday: [],
  conference: [],
  other: [],
};

type TemplateLine = [offset: string, key: ChecklistTaskKey, moment?: ChecklistMoment];

const TEMPLATES: Record<PlannedEventType, readonly TemplateLine[]> = {
  wedding: [
    ['6m', 'budget'],
    ['6m', 'venue'],
    ['4m', 'guest-list'],
    ['4m', 'photographer'],
    ['4m', 'outfits'],
    ['4m', 'dowry-families', 'dowry'],
    ['3m', 'caterer'],
    ['3m', 'music', 'party'],
    ['3m', 'town-hall', 'civil'],
    ['3m', 'officiant', 'religious'],
    ['10w', 'invitations'],
    ['2m', 'decoration'],
    ['2m', 'beauty'],
    ['2m', 'cake'],
    ['2m', 'henna-artist', 'henna'],
    ['1m', 'dowry-gifts', 'dowry'],
    ['1m', 'guest-reminder'],
    ['1m', 'seating'],
    ['1m', 'playlist', 'party'],
    ['1m', 'readings', 'religious'],
    ['2w', 'final-count'],
    ['2w', 'arrivals'],
    ['1w', 'henna-outfits', 'henna'],
    ['1w', 'last-payments'],
    ['1w', 'rings'],
  ],
  birthday: [
    ['2m', 'budget'],
    ['2m', 'guest-list'],
    ['2m', 'venue'],
    ['6w', 'caterer'],
    ['6w', 'music'],
    ['1m', 'invitations'],
    ['1m', 'decoration'],
    ['1m', 'photographer'],
    ['3w', 'cake'],
    ['2w', 'guest-reminder'],
    ['1w', 'final-count'],
    ['1w', 'playlist'],
    ['1w', 'arrivals'],
    ['1w', 'last-payments'],
  ],
  baptism: [
    ['3m', 'budget'],
    ['3m', 'ceremony-place'],
    ['3m', 'godparents'],
    ['3m', 'venue'],
    ['2m', 'guest-list'],
    ['2m', 'caterer'],
    ['2m', 'photographer'],
    ['6w', 'invitations'],
    ['1m', 'decoration'],
    ['1m', 'child-outfit'],
    ['3w', 'cake'],
    ['2w', 'guest-reminder'],
    ['1w', 'final-count'],
    ['1w', 'arrivals'],
    ['1w', 'last-payments'],
  ],
  party: [
    ['2m', 'budget'],
    ['2m', 'venue'],
    ['6w', 'guest-list'],
    ['6w', 'music'],
    ['6w', 'caterer'],
    ['1m', 'invitations'],
    ['3w', 'decoration'],
    ['2w', 'guest-reminder'],
    ['1w', 'final-count'],
    ['1w', 'playlist'],
    ['1w', 'arrivals'],
    ['1w', 'last-payments'],
  ],
  conference: [
    ['4m', 'budget'],
    ['4m', 'venue'],
    ['3m', 'program'],
    ['3m', 'speakers'],
    ['2m', 'guest-list'],
    ['2m', 'caterer'],
    ['6w', 'invitations'],
    ['6w', 'photographer'],
    ['2w', 'guest-reminder'],
    ['2w', 'sound-check'],
    ['1w', 'final-count'],
    ['1w', 'arrivals'],
    ['1w', 'last-payments'],
  ],
  other: [
    ['3m', 'budget'],
    ['3m', 'venue'],
    ['2m', 'guest-list'],
    ['2m', 'caterer'],
    ['6w', 'invitations'],
    ['1m', 'decoration'],
    ['2w', 'guest-reminder'],
    ['1w', 'final-count'],
    ['1w', 'arrivals'],
    ['1w', 'last-payments'],
  ],
};

/**
 * La date d'une tâche : l'événement moins un délai. « 3m » avant le 10 mars → 10 décembre ; un jour qui n'existe
 * pas devient le dernier du mois (« 1m » avant le 31 mars → 28 février).
 */
export function offsetDate(eventDate: string, offset: string): string {
  const count = parseInt(offset, 10);
  return offset.endsWith('w') ? addDays(eventDate, -7 * count) : addMonths(eventDate, -count);
}

/** La date conseillée, ou `null` si elle est déjà passée (« Dès que possible »). */
export function suggestedDueOn(eventDate: string, offset: string, today: string): string | null {
  const dueOn = offsetDate(eventDate, offset);
  return daysBetween(today, dueOn) >= 0 ? dueOn : null;
}

/**
 * La liste proposée pour un événement, dans l'ordre des dates. Un délai déjà passé donne une tâche sans date
 * (« Dès que possible ») : une liste créée tard ne commence pas par des retards.
 */
export function buildChecklist(
  event: { type: PlannedEventType; date: string },
  moments: readonly ChecklistMoment[],
  today: string,
): (EventTaskInput & { templateKey: ChecklistTaskKey; offset: string })[] {
  return TEMPLATES[event.type]
    .filter(([, , moment]) => !moment || moments.includes(moment))
    .map(([offset, key]) => {
      const dueOn = suggestedDueOn(event.date, offset, today);
      return {
        label: CHECKLIST_TASKS[key].label,
        templateKey: key,
        offset,
        ...(dueOn && { dueOn }),
      };
    });
}

type ProposedTask = ReturnType<typeof buildChecklist>[number];

/** La liste proposée, regroupée par délai (« 3 mois avant »). Sans `offset` : dès que possible. */
export function groupProposal(tasks: readonly ProposedTask[]) {
  const groups: { offset?: string; tasks: ProposedTask[] }[] = [];
  for (const task of tasks) {
    const offset = task.dueOn ? task.offset : undefined;
    const last = groups.at(-1);
    if (last && last.offset === offset) last.tasks.push(task);
    else groups.push({ offset, tasks: [task] });
  }
  return groups;
}
