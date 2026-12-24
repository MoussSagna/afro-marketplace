import { singlePostalCode, type EventDraft, type EventFlowErrors } from '@afro/common';
import { CalendarDays } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Keyboard, Pressable, View } from 'react-native';
import { AppBottomSheet, type AppBottomSheetRef } from '@/components/AppBottomSheet';
import { Calendar } from '@/components/Calendar';
import { CityField } from '@/components/CityField';
import { Button, Input, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/cn';
import { eventDay, todayIso } from '@/lib/dates';
import { useThemeColors } from '@/theme/useTheme';
import type { PatchDraft } from './eventFlow';
import { StepTitle } from './FlowParts';

/** Le champ « Date » : il ouvre le calendrier dans un panneau du bas. */
function DateField({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange(date: string): void;
  error?: string;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const colors = useThemeColors();
  const sheet = useRef<AppBottomSheetRef>(null);
  // Le jour touché dans le calendrier : gardé seulement avec « Valider la date ».
  const [day, setDay] = useState(value);
  const text = (date: string) => (date ? eventDay(date, locale) : t('events.form.datePlaceholder'));
  return (
    <View className="gap-1.5">
      <Text size="xs" weight="semibold">
        {t('events.form.date')}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t('events.form.date')}, ${text(value)}`}
        accessibilityHint={error}
        onPress={() => {
          Keyboard.dismiss();
          setDay(value);
          sheet.current?.present();
        }}
        className={cn(
          'min-h-[48px] flex-row items-center gap-2.5 rounded-md border bg-card px-3.5',
          error ? 'border-[1.5px] border-destructive' : 'border-input',
        )}
      >
        <CalendarDays size={18} color={colors['muted-foreground']} />
        <Text tone={value ? 'default' : 'muted'}>{text(value)}</Text>
      </Pressable>
      {error ? (
        <Text size="caption" weight="medium" tone="destructive" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}

      <AppBottomSheet
        ref={sheet}
        variant="settings"
        fitContent
        title={t('events.form.dateSheet')}
        subtitle={text(day)}
        footer={
          <Button
            fullWidth
            disabled={!day}
            onPress={() => {
              onChange(day);
              sheet.current?.dismiss();
            }}
          >
            {t('events.form.dateConfirm')}
          </Button>
        }
      >
        <View className="px-5">
          <Calendar value={day || undefined} onChange={setDay} firstDay={todayIso()} />
        </View>
      </AppBottomSheet>
    </View>
  );
}

/** Étape 2 · Date et lieu : nom (proposé selon le type), date, ville et code postal. */
export function PlaceStep({
  draft,
  patch,
  errors,
}: {
  draft: EventDraft;
  patch: PatchDraft;
  errors: EventFlowErrors;
}) {
  const { t } = useTranslation();
  const { fieldError } = useErrorText();
  return (
    <View>
      <StepTitle title={t('events.form.placeQuestion')} intro={t('events.form.placeIntro')} />
      <View className="gap-4">
        <Input
          label={t('events.form.name')}
          value={draft.name}
          onChangeText={(name) => patch({ name })}
          placeholder={t('events.form.namePlaceholder')}
          maxLength={80}
          error={fieldError(errors.name)}
        />
        <DateField
          value={draft.date}
          onChange={(date) => patch({ date })}
          error={fieldError(errors.date)}
        />
        <CityField
          label={t('events.form.city')}
          value={draft.city}
          onChange={(city) => patch({ city })}
          // Un seul code postal possible : on le remplit ; sinon (Paris…), on laisse choisir.
          onCommuneSelect={(commune) => {
            const postalCode = singlePostalCode(commune);
            if (postalCode) patch({ postalCode });
          }}
          placeholder={t('events.form.cityPlaceholder')}
          error={fieldError(errors.city)}
        />
        <Input
          label={t('events.form.postalCode')}
          value={draft.postalCode}
          onChangeText={(postalCode) => patch({ postalCode })}
          placeholder="75011"
          keyboardType="number-pad"
          autoComplete="postal-code"
          maxLength={5}
          error={fieldError(errors.postalCode)}
        />
      </View>
      <Text size="xs" tone="muted" className="mt-4">
        {t('events.form.placeNote')}
      </Text>
    </View>
  );
}
