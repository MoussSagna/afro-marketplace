import { describe, expect, it } from 'vitest';
import { authMessages, passwordRules } from '../schemas/auth';
import { readGuestCsvLines } from '../rules/eventGuestCsv';
import { eventChecklistMessages } from '../schemas/eventChecklist';
import { eventFinancesMessages } from '../schemas/eventFinances';
import { eventGuestMessages } from '../schemas/eventGuest';
import { eventNeedMessages } from '../schemas/eventNeed';
import { formatPrice } from '../utils/formatPrice';
import { en, errorKeyOf, fr, localeOf, pickLanguage } from './index';
import {
  CLIENT_TAB_LABELS,
  CLIENT_TYPE_LABELS,
  PROVIDER_REQUEST_TAB_LABELS,
  PROVIDER_SORT_LABELS,
  REQUEST_SORT_LABELS,
  REQUEST_STATUS_LABELS,
  EVENT_BUDGET_LABELS,
  EVENT_PROVIDER_STATUS_LABELS,
  EVENT_FILTER_LABELS,
  EVENT_PERIOD_LABELS,
  EVENT_TYPE_LABELS,
  LANGUAGE_LABELS,
  LEGAL_TYPE_LABELS,
  PLANNED_EVENT_TYPE_LABELS,
  PRICING_TYPE_LABELS,
  REPORT_REASON_LABELS,
} from '../utils/labels';

/** Toutes les clés d'un arbre de textes : « auth.strength.weak »… */
function keys(tree: object, prefix = ''): string[] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string' ? [`${prefix}${key}`] : keys(value as object, `${prefix}${key}.`),
  );
}

/** Les variables d'un texte : « {{name}} » → ['name']. */
function variables(text: string): string[] {
  return [...text.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]!).sort();
}

function get(tree: object, path: string): string {
  return path
    .split('.')
    .reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], tree) as string;
}

describe('Traductions (lot M6b)', () => {
  it('l’anglais a exactement les mêmes clés que le français', () => {
    expect(keys(en).sort()).toEqual(keys(fr).sort());
  });

  it('aucun texte n’est vide, et les {{variables}} sont les mêmes dans les deux langues', () => {
    for (const key of keys(fr)) {
      expect(get(fr, key).trim(), key).not.toBe('');
      expect(get(en, key).trim(), key).not.toBe('');
      expect(variables(get(en, key)), key).toEqual(variables(get(fr, key)));
    }
  });

  it('chaque message d’erreur des schémas de connexion, d’invité, de besoin, de budget et de tâche a sa traduction', () => {
    const { selectionRequired: _, ...guestForm } = eventGuestMessages;
    for (const message of [
      ...Object.values(authMessages),
      ...Object.values(guestForm),
      ...Object.values(eventNeedMessages),
      ...Object.values(eventFinancesMessages),
      ...Object.values(eventChecklistMessages),
    ]) {
      const found = errorKeyOf(message);
      expect(found, message).not.toBeNull();
      expect(get(en, found!.key)).toBeTruthy();
    }
    expect(errorKeyOf('50 caractères maximum')).toEqual({
      key: 'errors.maxLength',
      values: { max: 50 },
    });
    expect(errorKeyOf('Message inconnu')).toBeNull();
  });

  it('chaque règle du mot de passe a son texte', () => {
    for (const rule of passwordRules) {
      expect(fr.auth.passwordRules[rule.id]).toBe(rule.label);
      expect(en.auth.passwordRules[rule.id]).toBeTruthy();
    }
  });

  it('choisit la langue du téléphone si on la parle, sinon le français', () => {
    expect(pickLanguage(['en-US', 'fr-FR'])).toBe('en');
    expect(pickLanguage(['de-DE', 'fr-CA'])).toBe('fr');
    expect(pickLanguage(['es-ES'])).toBe('fr');
    expect(pickLanguage([null, undefined])).toBe('fr');
    expect(pickLanguage([])).toBe('fr');
  });

  it('formate les prix dans la langue choisie', () => {
    expect(formatPrice(2500)).toMatch(/^25\s€$/);
    expect(formatPrice(1250, localeOf('en'))).toBe('€12.50');
    expect(formatPrice(2500, localeOf('en'))).toBe('€25');
  });
});

describe('Libellés partagés site + app', () => {
  it('le site (labels.ts) et l’app (fr.ts) lisent les mêmes textes', () => {
    expect(fr.tabs).toMatchObject(CLIENT_TAB_LABELS);
    expect(PROVIDER_SORT_LABELS).toBe(fr.search.sort);
    expect(REQUEST_STATUS_LABELS).toBe(fr.requestStatus);
    expect(EVENT_TYPE_LABELS).toBe(fr.eventTypes);
    expect(CLIENT_TYPE_LABELS).toBe(fr.clientTypes);
    expect(LEGAL_TYPE_LABELS).toBe(fr.profile.legal);
    expect(LANGUAGE_LABELS).toBe(fr.languages);
    expect(REPORT_REASON_LABELS).toBe(fr.profile.reportReasons);
    expect(PRICING_TYPE_LABELS).toBe(fr.proEdit.pricing);
    expect(PLANNED_EVENT_TYPE_LABELS).toBe(fr.events.types);
    expect(EVENT_BUDGET_LABELS).toBe(fr.events.budgets);
    expect(EVENT_PERIOD_LABELS).toBe(fr.events.periods);
    expect(EVENT_FILTER_LABELS).toBe(fr.events.filters);
    expect(EVENT_PROVIDER_STATUS_LABELS).toBe(fr.events.providerStatus);
    expect(PROVIDER_REQUEST_TAB_LABELS).toBe(fr.proRequests.tabNames);
    expect(REQUEST_SORT_LABELS).toBe(fr.proRequests.sorts);
  });

  it('chaque erreur d’une ligne importée (invités, CSV) a sa traduction', () => {
    const mapping = ['firstName', 'lastName', 'email', 'status', 'companions', 'children'] as const;
    const rows = [
      ['', '', 'x', 'bof', 'deux', 'trois'],
      ['Awa', 'Cissé', '', '', '99', '99'],
    ];
    const errors = readGuestCsvLines(rows, mapping).flatMap((l) => ('errors' in l ? l.errors : []));
    expect(errors.length).toBeGreaterThanOrEqual(7);
    for (const error of errors) expect(errorKeyOf(error), error).not.toBeNull();
  });
});
