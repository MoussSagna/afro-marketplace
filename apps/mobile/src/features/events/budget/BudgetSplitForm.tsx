import {
  budgetSplitFormSchema,
  canAddBudgetPost,
  emptyBudgetSplitRow,
  formatPrice,
  unallocatedOf,
  type BudgetSplitFormValues,
  type Category,
  type SaveEventBudgetPostsInput,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, X } from 'lucide-react-native';
import { useMemo } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { FormAlert } from '@/features/auth/components/FormAlert';
import { FormInput } from '@/features/auth/components/FormInput';
import { useErrorText } from '@/i18n/useErrorText';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { useBudgetPostName } from './useBudgetPostName';

/**
 * « Répartir mon budget » : un montant par poste, tous facultatifs. Ce qui reste à répartir suit la saisie.
 * On peut ajouter ses propres postes ; un poste retiré envoie ses dépenses dans « Autre ».
 */
export function BudgetSplitForm({
  initial,
  total,
  categories,
  onSubmit,
}: {
  initial: BudgetSplitFormValues;
  total: number | null;
  categories: Category[];
  /** Enregistre ; rejette avec l'erreur du serveur. */
  onSubmit(input: SaveEventBudgetPostsInput): Promise<void>;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { apiError } = useErrorText();
  const colors = useThemeColors();
  const postName = useBudgetPostName(categories);
  const schema = useMemo(() => budgetSplitFormSchema(categories), [categories]);
  const { control, handleSubmit, setError, formState } = useForm<
    BudgetSplitFormValues,
    unknown,
    SaveEventBudgetPostsInput
  >({ resolver: zodResolver(schema), defaultValues: initial });
  const { fields, append, remove } = useFieldArray({ control, name: 'rows' });
  const rows = useWatch({ control, name: 'rows' });
  const { planned, unallocated } = unallocatedOf(total, rows);
  const tooMuch = unallocated !== null && unallocated < 0;

  const submit = handleSubmit(async (input) => {
    try {
      await onSubmit(input);
    } catch (error) {
      setError('root', { message: apiError(error) });
    }
  });

  return (
    <>
      <Text size="sm" tone="muted">
        {t('events.budgetTab.splitHint')}
      </Text>
      {fields.map((row, index) => {
        const custom = row.kind === 'custom';
        const name = custom ? rows[index]?.name || t('events.budgetTab.thisPost') : postName(row);
        return (
          <View key={row.id} testID="split-row" className="flex-row items-start gap-3">
            {custom ? (
              <FormInput
                control={control}
                name={`rows.${index}.name`}
                label={t('events.budgetTab.postName')}
                autoCorrect={false}
                autoFocus={!row.postId}
                maxLength={60}
                containerClassName="flex-1"
              />
            ) : null}
            <FormInput
              control={control}
              name={`rows.${index}.planned`}
              label={custom ? t('events.budgetTab.planned') : name}
              accessibilityLabel={t('events.budgetTab.plannedFor', { name })}
              keyboardType="decimal-pad"
              trailing={<Text tone="muted">€</Text>}
              containerClassName={custom ? 'w-[130px]' : 'flex-1'}
            />
            {row.removable ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('events.budgetTab.removePost', { name })}
                onPress={() => remove(index)}
                // À la hauteur du champ, sous le libellé.
                className="mt-6 h-11 w-11 items-center justify-center rounded-full active:bg-muted"
              >
                <X size={20} color={colors['muted-foreground']} />
              </Pressable>
            ) : null}
          </View>
        );
      })}

      {canAddBudgetPost(fields) ? (
        <Button
          variant="outline"
          size="md"
          onPress={() => append(emptyBudgetSplitRow)}
          icon={<Plus size={18} color={colors.primary} />}
        >
          {t('events.budgetTab.addPost')}
        </Button>
      ) : null}

      <View
        accessible
        accessibilityLiveRegion="polite"
        testID="split-total"
        className={cn(
          'flex-row items-center justify-between gap-3 rounded-2xl px-4 py-3',
          tooMuch ? 'bg-destructive/10' : 'bg-muted',
        )}
      >
        <View className="flex-1">
          <Text size="sm" tone={tooMuch ? 'destructive' : 'default'}>
            {t(
              total === null
                ? 'events.budgetTab.splitTotal'
                : tooMuch
                  ? 'events.budgetTab.overAllocated'
                  : 'events.budgetTab.unallocated',
            )}
          </Text>
          {total === null ? null : (
            <Text size="xs" tone={tooMuch ? 'destructive' : 'muted'}>
              {t('events.budgetTab.outOf', { amount: formatPrice(total, locale) })}
            </Text>
          )}
        </View>
        <Text weight="bold" tone={tooMuch ? 'destructive' : 'default'} className="text-[20px]">
          {formatPrice(unallocated === null ? planned : Math.abs(unallocated), locale)}
        </Text>
      </View>

      {/* Près du bouton : le champ en erreur peut être plus haut, hors de l'écran. */}
      <FormAlert
        message={
          formState.errors.rows ? t('events.guestList.checkFields') : formState.errors.root?.message
        }
      />
      <Button fullWidth loading={formState.isSubmitting} onPress={() => void submit()}>
        {t('events.budgetTab.save')}
      </Button>
    </>
  );
}
