import {
  ApiError,
  EVENT_GUEST_PARTY_MAX,
  eventGuestInputSchema,
  findGuestDuplicates,
  guestFullName,
  normalizeGuestName,
  type EventGuest,
  type EventGuestInput,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { Minus, Plus, TriangleAlert, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import type { z } from 'zod';
import { Button, Chip, Text } from '@/components/ui';
import { FormInput } from '@/features/auth/components/FormInput';
import { useErrorText } from '@/i18n/useErrorText';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';
import { GuestStatusPicker } from './GuestStatusPicker';

type Values = z.input<typeof eventGuestInputSchema>;
type Output = z.output<typeof eventGuestInputSchema>;

const valuesOf = (guest?: EventGuest): Values => ({
  firstName: guest?.firstName ?? '',
  lastName: guest?.lastName ?? '',
  email: guest?.email ?? '',
  phone: guest?.phone ?? '',
  group: guest?.group ?? '',
  companions: guest?.companions ?? 0,
  children: guest?.children ?? 0,
  notes: guest?.notes ?? '',
  status: guest?.status ?? 'pending',
});

/** Combien de groupes existants proposer sous le champ « Groupe ». */
const GROUP_SUGGESTIONS = 6;

/**
 * Ajouter un invité ou modifier celui choisi, avec les mêmes règles que le site. Les doublons se repèrent avant
 * l'envoi, dans la liste déjà chargée (le serveur vérifie ensuite) :
 * - même e-mail ou même téléphone : erreur sous le champ, on ne peut pas enregistrer ;
 * - même prénom et nom : simple avertissement, « Ajouter quand même » (deux personnes peuvent s'appeler pareil).
 */
export function GuestForm({
  guest,
  guests,
  groups,
  onSubmit,
}: {
  /** L'invité modifié (absent : ajout). */
  guest?: EventGuest;
  guests: readonly EventGuest[];
  groups: readonly string[];
  /** Enregistre l'invité ; rejette avec l'erreur du serveur. */
  onSubmit(input: EventGuestInput): Promise<void>;
}) {
  const { t } = useTranslation();
  const { apiError } = useErrorText();
  const colors = useThemeColors();
  const { control, handleSubmit, setError, setValue, formState } = useForm<Values, unknown, Output>(
    {
      resolver: zodResolver(eventGuestInputSchema),
      defaultValues: valuesOf(guest),
    },
  );
  /** Le nom déjà pris qu'on vient de signaler. */
  const [homonym, setHomonym] = useState<string | null>(null);
  const [firstName, lastName, group] = useWatch({
    control,
    name: ['firstName', 'lastName', 'group'],
  });
  const typedName = normalizeGuestName(guestFullName({ firstName, lastName }));
  // Le nom a changé depuis : l'avertissement ne le concerne plus.
  const warned = homonym !== null && normalizeGuestName(homonym) === typedName;

  const typedGroup = typeof group === 'string' ? normalizeGuestName(group) : '';
  const suggestions = groups
    .filter((name) => {
      const known = normalizeGuestName(name);
      return known !== typedGroup && known.includes(typedGroup);
    })
    .slice(0, GROUP_SUGGESTIONS);

  const { errors, isSubmitting } = formState;
  const hasFieldError = Object.keys(errors).some((name) => name !== 'root');

  const submit = handleSubmit(async (values) => {
    const { email, phone, sameName } = findGuestDuplicates(guests, values, guest?.id);
    if (email) {
      setError('email', { message: t('events.guestList.emailOf', { name: guestFullName(email) }) });
    }
    if (phone) {
      setError('phone', { message: t('events.guestList.phoneOf', { name: guestFullName(phone) }) });
    }
    if (email || phone) return;
    if (sameName && !warned) {
      setHomonym(guestFullName(sameName));
      return;
    }
    try {
      await onSubmit(values);
    } catch (error) {
      const code = error instanceof ApiError ? error.code : undefined;
      const message = apiError(error);
      if (code === 'guest_email_taken') setError('email', { message });
      else if (code === 'guest_phone_taken') setError('phone', { message });
      else setError('root', { message: t('events.guestList.saveFailed', { reason: message }) });
    }
  });

  return (
    <>
      <View className="flex-row gap-3">
        <FormInput
          control={control}
          name="firstName"
          label={t('events.guestList.firstName')}
          placeholder={t('events.guestList.firstNamePlaceholder')}
          autoCapitalize="words"
          autoCorrect={false}
          containerClassName="flex-1"
        />
        <FormInput
          control={control}
          name="lastName"
          label={t('events.guestList.lastName')}
          placeholder={t('events.guestList.lastNamePlaceholder')}
          autoCapitalize="words"
          autoCorrect={false}
          containerClassName="flex-1"
        />
      </View>
      <FormInput
        control={control}
        name="email"
        label={t('events.guestList.email')}
        placeholder={t('events.guestList.emailPlaceholder')}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <FormInput
        control={control}
        name="phone"
        label={t('events.guestList.phone')}
        placeholder={t('events.guestList.phonePlaceholder')}
        keyboardType="phone-pad"
      />
      <View className="gap-2">
        <FormInput
          control={control}
          name="group"
          label={t('events.guestList.groupOptional')}
          placeholder={t('events.guestList.groupPlaceholder')}
        />
        {suggestions.length > 0 ? (
          <View className="flex-row flex-wrap gap-2">
            {suggestions.map((name) => (
              <Chip
                key={name}
                className="min-h-touch"
                onPress={() => setValue('group', name, { shouldValidate: formState.isSubmitted })}
              >
                {name}
              </Chip>
            ))}
          </View>
        ) : null}
      </View>

      <Controller
        control={control}
        name="companions"
        render={({ field }) => (
          <CountRow
            label={t('events.guestList.companions')}
            value={field.value ?? 0}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        control={control}
        name="children"
        render={({ field }) => (
          <CountRow
            label={t('events.guestList.kids')}
            value={field.value ?? 0}
            onChange={field.onChange}
          />
        )}
      />

      <View className="gap-1.5">
        <Text size="xs" weight="semibold">
          {t('events.guestList.reply')}
        </Text>
        <Controller
          control={control}
          name="status"
          render={({ field }) => (
            <GuestStatusPicker value={field.value ?? 'pending'} onChange={field.onChange} />
          )}
        />
      </View>

      <FormInput
        control={control}
        name="notes"
        label={t('events.guestList.notes')}
        placeholder={t('events.guestList.notesPlaceholder')}
        multiline
        className="min-h-[72px]"
        textAlignVertical="top"
      />

      {/* Les messages sont près du bouton : le champ en erreur peut être plus haut, hors de l'écran. */}
      {warned ? (
        <View
          accessibilityRole="alert"
          className="flex-row items-center gap-2.5 rounded-xl bg-warning-muted p-3"
        >
          <TriangleAlert size={20} color={colors.warning} />
          <Text size="sm" className="flex-1 text-warning">
            {t('events.guestList.homonym', { name: homonym })}
          </Text>
        </View>
      ) : null}
      {hasFieldError || errors.root ? (
        <Text size="sm" tone="destructive" accessibilityRole="alert">
          {hasFieldError ? t('events.guestList.checkFields') : errors.root?.message}
        </Text>
      ) : null}
      <Button fullWidth loading={isSubmitting} onPress={() => void submit()}>
        {guest
          ? t(warned ? 'events.guestList.saveAnyway' : 'events.guestList.save')
          : t(warned ? 'events.guestList.addAnyway' : 'events.guestList.add')}
      </Button>
    </>
  );
}

/** Un nombre de 0 à 20, avec « − » et « + ». */
function CountRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange(value: number): void;
}) {
  const { t } = useTranslation();
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text weight="semibold" className="flex-1">
        {label}
      </Text>
      <View className="flex-row items-center gap-2">
        <RoundButton
          icon={Minus}
          label={t('events.guestList.less', { label })}
          disabled={value <= 0}
          onPress={() => onChange(value - 1)}
        />
        <Text
          weight="bold"
          className="w-9 text-center"
          accessibilityLabel={`${label} : ${value}`}
          accessibilityLiveRegion="polite"
        >
          {value}
        </Text>
        <RoundButton
          icon={Plus}
          label={t('events.guestList.moreOne', { label })}
          disabled={value >= EVENT_GUEST_PARTY_MAX}
          onPress={() => onChange(value + 1)}
        />
      </View>
    </View>
  );
}

function RoundButton({
  icon: Icon,
  label,
  disabled,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  disabled: boolean;
  onPress(): void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn(
        'h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-border bg-card active:opacity-80',
        disabled && 'opacity-40',
      )}
    >
      <Icon size={18} color={colors.primary} strokeWidth={2.4} />
    </Pressable>
  );
}
