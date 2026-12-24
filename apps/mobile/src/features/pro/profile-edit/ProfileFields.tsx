import {
  cancellationPolicySchema,
  FILTER_EVENT_TYPES,
  LANGUAGE_LABELS,
  legalTypeSchema,
  singlePostalCode,
  toggleInList,
  useCategories,
  useCulturalOrigins,
  type AreaFormValues,
  type AvailabilityFormValues,
  type CategoriesFormValues,
  type IdentityFormValues,
  type PolicyFormValues,
  type PresentationFormValues,
} from '@afro/common';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { CityField } from '@/components/CityField';
import { Chip, Input, Text } from '@/components/ui';
import { useCategoryName } from '@/i18n/useCategoryName';
import { cn } from '@/lib/cn';
import { cancellationLines, languageName } from '../../provider-profile/profileText';
import { toggle } from './profileEdit';
import { ChipField } from './SectionForm';

/*
 * Les champs du profil prestataire. Ils servent deux fois : dans « Mon profil » (une section à la fois) et
 * dans l'inscription (une étape à la fois). Les valeurs et les erreurs viennent de `useProfileForm`.
 */
interface FieldsProps<Values> {
  values: Values;
  set(patch: Partial<Values>): void;
  /** L'erreur d'un champ, déjà traduite. */
  error(field: keyof Values & string): string | undefined;
}

export function NameField({
  values,
  set,
  error,
}: FieldsProps<Pick<IdentityFormValues, 'displayName'>>) {
  const { t } = useTranslation();
  return (
    <Input
      label={t('proEdit.displayName')}
      value={values.displayName}
      onChangeText={(displayName) => set({ displayName })}
      maxLength={80}
      autoComplete="organization"
      hint={t('proEdit.displayNameHint')}
      error={error('displayName')}
    />
  );
}

export function BioField({ values, set, error }: FieldsProps<PresentationFormValues>) {
  const { t } = useTranslation();
  return (
    <Input
      label={t('proEdit.bio')}
      value={values.bio}
      onChangeText={(bio) => set({ bio })}
      multiline
      maxLength={3000}
      className="min-h-[140px]"
      textAlignVertical="top"
      placeholder={t('proEdit.bioPlaceholder')}
      hint={t('proEdit.bioCount', { count: values.bio.length })}
      error={error('bio')}
    />
  );
}

/** Catégories, cultures, langues et événements acceptés. */
export function CategoryFields({ values, set, error }: FieldsProps<CategoriesFormValues>) {
  const { t } = useTranslation();
  const categoryName = useCategoryName();
  const categories = useCategories();
  const origins = useCulturalOrigins();
  return (
    <>
      <ChipField label={t('proEdit.categories')} error={error('categoryIds')}>
        {(categories.data ?? []).map((category) => (
          <Chip
            key={category.id}
            selected={values.categoryIds.includes(category.id)}
            onPress={() => set({ categoryIds: toggle(values.categoryIds, category.id, 5) })}
          >
            {categoryName(category)}
          </Chip>
        ))}
      </ChipField>
      <ChipField label={t('proEdit.origins')} error={error('culturalOriginIds')}>
        {(origins.data ?? []).map((origin) => (
          <Chip
            key={origin.id}
            selected={values.culturalOriginIds.includes(origin.id)}
            onPress={() =>
              set({ culturalOriginIds: toggle(values.culturalOriginIds, origin.id, 5) })
            }
          >
            {origin.name}
          </Chip>
        ))}
      </ChipField>
      <ChipField label={t('proEdit.languages')} error={error('languages')}>
        {Object.keys(LANGUAGE_LABELS).map((code) => (
          <Chip
            key={code}
            selected={values.languages.includes(code)}
            onPress={() => set({ languages: toggle(values.languages, code) })}
          >
            {languageName(code)}
          </Chip>
        ))}
      </ChipField>
      <View className="gap-2">
        <ChipField label={t('proEdit.eventTypes')} error={error('eventTypes')}>
          {FILTER_EVENT_TYPES.map((type) => (
            <Chip
              key={type}
              selected={values.eventTypes.includes(type)}
              onPress={() => set({ eventTypes: toggleInList(values.eventTypes, type) ?? [] })}
            >
              {t(`eventTypes.${type}`)}
            </Chip>
          ))}
        </ChipField>
        <Text size="xs" tone="muted">
          {t('proEdit.eventTypesHint')}
        </Text>
      </View>
    </>
  );
}

export function AreaFields({ values, set, error }: FieldsProps<AreaFormValues>) {
  const { t } = useTranslation();
  return (
    <>
      <CityField
        label={t('proEdit.city')}
        value={values.city}
        onChange={(city) => set({ city })}
        // Un seul code postal possible : on le remplit ; sinon (Paris…), on laisse choisir.
        onCommuneSelect={(commune) => {
          const postalCode = singlePostalCode(commune);
          if (postalCode) set({ postalCode });
        }}
        error={error('city')}
      />
      <Input
        label={t('proEdit.postalCode')}
        value={values.postalCode}
        onChangeText={(postalCode) => set({ postalCode })}
        keyboardType="number-pad"
        maxLength={5}
        autoComplete="postal-code"
        error={error('postalCode')}
      />
      <Input
        label={t('proEdit.travelRadius')}
        value={values.travelRadiusKm}
        onChangeText={(travelRadiusKm) => set({ travelRadiusKm })}
        keyboardType="number-pad"
        maxLength={4}
        hint={t('proEdit.travelRadiusHint')}
        error={error('travelRadiusKm')}
      />
    </>
  );
}

export function MaxPerDayField({ values, set, error }: FieldsProps<AvailabilityFormValues>) {
  const { t } = useTranslation();
  return (
    <Input
      label={t('proEdit.maxPerDay')}
      value={values.maxBookingsPerDay}
      onChangeText={(maxBookingsPerDay) => set({ maxBookingsPerDay })}
      keyboardType="number-pad"
      maxLength={2}
      hint={t('proEdit.maxPerDayHint')}
      error={error('maxBookingsPerDay')}
    />
  );
}

export function PolicyField({ values, set }: Omit<FieldsProps<PolicyFormValues>, 'error'>) {
  const { t } = useTranslation();
  return (
    <>
      <Text size="sm" tone="muted">
        {t('proEdit.policyHint')}
      </Text>
      <View accessibilityRole="radiogroup" className="gap-3">
        {cancellationPolicySchema.options.map((option) => {
          const name = t('proEdit.policyName', {
            policy: t(`profile.cancellation.${option}`),
          });
          const lines = cancellationLines(option);
          return (
            <RadioCard
              key={option}
              label={[name, ...lines].join(', ')}
              selected={values.cancellationPolicy === option}
              onPress={() => set({ cancellationPolicy: option })}
            >
              <Text size="sm" weight="bold">
                {name}
              </Text>
              {lines.map((line) => (
                <Text key={line} size="xs" tone="muted">
                  {`• ${line}`}
                </Text>
              ))}
            </RadioCard>
          );
        })}
      </View>
    </>
  );
}

/** Le statut et le SIRET. */
export function LegalFields({
  values,
  set,
  error,
}: FieldsProps<Pick<IdentityFormValues, 'legalType' | 'siret'>>) {
  const { t } = useTranslation();
  return (
    <>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t('proEdit.legalType')}
        className="gap-2"
      >
        <Text size="xs" weight="semibold">
          {t('proEdit.legalType')}
        </Text>
        {legalTypeSchema.options.map((type) => (
          <RadioCard
            key={type}
            label={t(`profile.legal.${type}`)}
            selected={values.legalType === type}
            onPress={() => set({ legalType: type })}
          >
            <Text size="sm" weight="semibold">
              {t(`profile.legal.${type}`)}
            </Text>
          </RadioCard>
        ))}
      </View>
      <Input
        label={t('proEdit.siret')}
        value={values.siret}
        onChangeText={(siret) => set({ siret })}
        keyboardType="number-pad"
        maxLength={17}
        placeholder="123 456 789 00012"
        hint={t('proEdit.siretHint')}
        error={error('siret')}
      />
    </>
  );
}

/** Un choix unique, en carte (politique d'annulation, statut). */
function RadioCard({
  label,
  selected,
  onPress,
  children,
}: {
  label: string;
  selected: boolean;
  onPress(): void;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      className={cn(
        'gap-1 rounded-2xl border bg-card p-4 active:opacity-80',
        selected ? 'border-[1.5px] border-primary bg-secondary' : 'border-border',
      )}
    >
      {children}
    </Pressable>
  );
}
