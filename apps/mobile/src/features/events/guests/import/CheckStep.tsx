import {
  guestFullName,
  previewGuestCsvImport,
  readGuestCsvLines,
  type EventGuest,
  type EventGuestCsvField,
  type EventGuestCsvLine,
  type EventGuestCsvLineState,
  type EventGuestImportDuplicates,
  type EventGuestImportRow,
  type GuestCsvFile,
} from '@afro/common';
import { Check, CircleAlert, Copy, RefreshCw } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import { Badge, Button, Card, Chip, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { EventBottomBar } from '../../EventChrome';
import { useGuestParty } from '../guestDisplay';

const FILTERS = ['all', 'ready', 'duplicate', 'error'] as const;
type LineFilter = (typeof FILTERS)[number];

/** Les lignes montrées (les comptes, eux, portent sur tout le fichier). */
const PREVIEW_LINES = 100;

const filterOf = (state: EventGuestCsvLineState): LineFilter =>
  state.kind === 'add' || state.kind === 'update' ? 'ready' : state.kind;

const STATE_DISPLAY = {
  add: { icon: Check, badge: 'success', color: 'success' },
  update: { icon: RefreshCw, badge: 'success', color: 'success' },
  duplicate: { icon: Copy, badge: 'warning', color: 'warning' },
  error: { icon: CircleAlert, badge: 'destructive', color: 'destructive' },
} as const satisfies Record<EventGuestCsvLineState['kind'], object>;

/** Étape 3 de l'import : l'état de chaque ligne (prête, doublon, erreur), avec le même plan que le serveur. */
export function CheckStep({
  file,
  mapping,
  guests,
  duplicates,
  onDuplicatesChange,
  onImport,
  pending,
  error,
}: {
  file: GuestCsvFile;
  mapping: (EventGuestCsvField | null)[];
  guests: readonly EventGuest[];
  duplicates: EventGuestImportDuplicates;
  onDuplicatesChange(mode: EventGuestImportDuplicates): void;
  onImport(rows: EventGuestImportRow[], lines: EventGuestCsvLine[]): void;
  pending: boolean;
  error: string | null;
}) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<LineFilter>('all');
  const lines = useMemo(() => readGuestCsvLines(file.rows, mapping), [file, mapping]);
  const { states, rows } = useMemo(
    () => previewGuestCsvImport(guests, lines, duplicates),
    [guests, lines, duplicates],
  );
  // « Ignorer / mettre à jour » n'a de sens que si des invités du fichier sont déjà dans la liste.
  const hasExisting = useMemo(
    () =>
      previewGuestCsvImport(guests, lines, 'skip').states.some(
        (s) => s.kind === 'duplicate' && s.reason === 'existing',
      ),
    [guests, lines],
  );
  const byId = useMemo(() => new Map(guests.map((g) => [g.id, g])), [guests]);
  const count = (id: LineFilter) =>
    id === 'all' ? states.length : states.filter((s) => filterOf(s) === id).length;
  const shown = lines
    .map((line, i) => ({ line, state: states[i]! }))
    .filter(({ state }) => filter === 'all' || filterOf(state) === filter);
  const ready = count('ready');
  const errors = count('error');

  return (
    <>
      <ScrollView className="flex-1" contentContainerClassName="gap-3 px-5 pb-6 pt-2">
        <View className="flex-row flex-wrap gap-2">
          {FILTERS.map((id) => (
            <Chip
              key={id}
              className="min-h-touch"
              selected={filter === id}
              onPress={() => setFilter(id)}
            >
              {t('events.guestImport.filter', {
                label: t(`events.guestImport.filters.${id}`),
                count: count(id),
              })}
            </Chip>
          ))}
        </View>
        {hasExisting ? (
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel={t('events.guestImport.existingTitle')}
            className="gap-2"
          >
            <Text weight="bold">{t('events.guestImport.existingTitle')}</Text>
            {(['skip', 'update'] as const).map((mode) => (
              <Pressable
                key={mode}
                accessibilityRole="radio"
                accessibilityState={{ checked: duplicates === mode }}
                onPress={() => onDuplicatesChange(mode)}
                className={cn(
                  'gap-0.5 rounded-xl border-[1.5px] bg-card p-3.5 active:opacity-80',
                  duplicates === mode ? 'border-primary' : 'border-border',
                )}
              >
                <Text weight="bold">{t(`events.guestImport.${mode}`)}</Text>
                <Text size="xs" tone="muted">
                  {t(
                    mode === 'skip'
                      ? 'events.guestImport.skipHint'
                      : 'events.guestImport.updateHint',
                  )}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        {shown.length > PREVIEW_LINES ? (
          <Text size="xs" tone="muted">
            {t('events.guestImport.preview', { max: PREVIEW_LINES, total: shown.length })}
          </Text>
        ) : null}
        {shown.slice(0, PREVIEW_LINES).map(({ line, state }) => (
          <LineCard key={line.line} line={line} state={state} mapping={mapping} guests={byId} />
        ))}
        {shown.length === 0 ? (
          <Text tone="muted" className="py-6 text-center">
            {t('events.guestImport.noLines')}
          </Text>
        ) : null}
      </ScrollView>
      <EventBottomBar>
        <View className="flex-1 gap-2">
          {error ? (
            <Text size="sm" tone="destructive" accessibilityRole="alert">
              {error}
            </Text>
          ) : errors > 0 ? (
            <Text size="sm" tone="muted">
              {t('events.guestImport.errorsNote', { count: errors })}
            </Text>
          ) : null}
          <Button
            size="md"
            fullWidth
            disabled={ready === 0}
            loading={pending}
            onPress={() => onImport(rows, lines)}
          >
            {ready === 0
              ? t('events.guestImport.nothing')
              : t('events.guestImport.submit', { count: ready })}
          </Button>
        </View>
      </EventBottomBar>
    </>
  );
}

/** Une ligne du fichier : le nom, son numéro, son état et ce qu'il faut savoir. */
function LineCard({
  line,
  state,
  mapping,
  guests,
}: {
  line: EventGuestCsvLine;
  state: EventGuestCsvLineState;
  mapping: (EventGuestCsvField | null)[];
  guests: ReadonlyMap<string, EventGuest>;
}) {
  const { t } = useTranslation();
  const { fieldError } = useErrorText();
  const colors = useThemeColors();
  const partyOf = useGuestParty();
  const { icon: Icon, badge, color } = STATE_DISPLAY[state.kind];
  // Une ligne en erreur n'a pas d'invité lu : on montre ses cases telles quelles.
  const cell = (field: EventGuestCsvField) => line.cells[mapping.indexOf(field)]?.trim() ?? '';
  const name = [cell('firstName'), cell('lastName')].filter(Boolean).join(' ');
  const known = 'guestId' in state && state.guestId ? guests.get(state.guestId) : undefined;
  const knownName = known ? guestFullName(known) : '';

  function detail() {
    switch (state.kind) {
      case 'error':
        return state.errors.map((message) => fieldError(message)).join(' ; ');
      case 'update':
        return t('events.guestImport.updates', { name: knownName });
      case 'duplicate':
        return t(`events.guestImport.reasons.${state.reason}`, { name: knownName });
      case 'add': {
        const { companions = 0, children = 0 } = 'row' in line ? line.row : {};
        return [cell('group'), partyOf({ companions, children }), cell('email')]
          .filter(Boolean)
          .join(' · ');
      }
    }
  }
  const text = detail();

  return (
    <Card testID="import-line" className="gap-1 p-3.5">
      <View className="flex-row items-center gap-2">
        <Text weight="bold" className="flex-1">
          {name || t('events.guestImport.noName')}
        </Text>
        <Badge
          variant={badge}
          className="self-center"
          icon={<Icon size={13} color={colors[color]} />}
        >
          {t(`events.guestImport.states.${state.kind}`)}
        </Badge>
      </View>
      <Text size="xs" tone="muted">
        {t('events.guestImport.line', { line: line.line })}
      </Text>
      {text ? (
        <Text size="sm" tone={state.kind === 'error' ? 'destructive' : 'muted'}>
          {text}
        </Text>
      ) : null}
    </Card>
  );
}
