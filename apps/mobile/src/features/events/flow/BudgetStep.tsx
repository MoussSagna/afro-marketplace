import { draftBudgetRange, draftCents, formatPrice, type EventDraft } from '@afro/common';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Input, Text } from '@/components/ui';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { AmountSlider } from './AmountSlider';
import type { PatchDraft } from './eventFlow';
import { CARD_SHADOW, StepTitle, Tick } from './FlowParts';

/** Le budget proposé quand on n'en a pas encore choisi (en euros). */
const DEFAULT_BUDGET = 5000;

/** Étape 4 · Budget : curseur, montant précis, fourchette vue par les prestataires, « Je ne sais pas ». */
export function BudgetStep({
  draft,
  patch,
  error,
}: {
  draft: EventDraft;
  patch: PatchDraft;
  error?: string;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const cents = draftCents(draft);
  const typed = draft.budgetAmount ?? '';
  // « Je ne sais pas encore » : pas de montant (ni ancienne fourchette gardée).
  const unknown = typed.trim() === '' && !draft.budget;
  // Le dernier montant valable, pour le retrouver en décochant « Je ne sais pas encore ».
  const [last, setLast] = useState(cents !== null ? cents / 100 : DEFAULT_BUDGET);
  const guests = Number(draft.guestCount) || 0;

  // Toucher au budget remplace l'ancienne fourchette d'un événement d'avant le montant exact.
  const setAmount = (text: string) => {
    const next = draftCents({ ...draft, budgetAmount: text });
    if (next) setLast(next / 100);
    patch({ budgetAmount: text, budget: '' });
  };

  return (
    <View>
      <StepTitle title={t('events.form.budgetQuestion')} intro={t('events.form.budgetIntro')} />
      <View className="gap-4 rounded-[20px] bg-card px-4 py-5" style={CARD_SHADOW}>
        <View className="gap-1.5">
          <Text
            weight="bold"
            tone="primary"
            accessibilityLiveRegion="polite"
            adjustsFontSizeToFit
            numberOfLines={1}
            className="text-center"
            style={{ fontSize: 42, lineHeight: 50 }}
          >
            {cents === null ? t('events.budgets.undecided') : formatPrice(cents, locale)}
          </Text>
          {cents !== null && guests > 0 ? (
            <Text size="sm" tone="muted" className="text-center">
              {t('events.form.budgetPerGuest', {
                price: formatPrice(Math.round(cents / guests / 100) * 100, locale),
              })}
            </Text>
          ) : null}
        </View>
        <AmountSlider
          value={cents !== null ? cents / 100 : last}
          onChange={(euros) => setAmount(String(euros))}
        />
        <Input
          label={t('events.form.budgetExact', { price: formatPrice(10_000_000, locale) })}
          value={typed}
          onChangeText={setAmount}
          placeholder={t('events.form.budgetPlaceholder')}
          keyboardType="decimal-pad"
          trailing={
            <Text weight="bold" tone="muted" importantForAccessibility="no">
              €
            </Text>
          }
          error={error}
        />
        <View className="rounded-xl bg-background px-3 py-2.5">
          <Text size="xs" tone="muted">
            {t('events.form.budgetVisible')}{' '}
            <Text size="xs" weight="bold">
              {t(`events.budgets.${draftBudgetRange(draft)}`)}
            </Text>
          </Text>
        </View>
      </View>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: unknown }}
        accessibilityLabel={t('events.form.budgetUnknown')}
        onPress={() => setAmount(unknown ? String(last) : '')}
        className={cn(
          'mt-3.5 min-h-[52px] flex-row items-center gap-3 rounded-2xl border-[1.5px] bg-card px-4 py-3 active:opacity-80',
          unknown ? 'border-primary' : 'border-border',
        )}
      >
        <Tick checked={unknown} square />
        <Text weight="bold">{t('events.form.budgetUnknown')}</Text>
      </Pressable>
    </View>
  );
}
