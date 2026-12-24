import { accountDefaults, useDeleteMe, type AccountFormValues, type User } from '@afro/common';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Camera, CheckCircle2, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, BackHeader, Button, Card, Input, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { pickAvatar } from '@/lib/pickAvatar';
import { useSessionStore } from '@/stores/session';
import { useThemeColors } from '@/theme/useTheme';
import { usePhoneSignOut } from '../notifications/usePhoneSignOut';
import { useLeaveGuard } from './useLeaveGuard';
import { useSaveAccount } from './useSaveAccount';

/**
 * Mes informations (C8) : photo, prénom, nom, téléphone, ville (l'email ne se change pas encore),
 * puis « Supprimer mon compte » avec confirmation (anonymisation, voir questions-ouvertes n° 7).
 */
export function AccountInfoScreen() {
  const { t } = useTranslation();
  const user = useSessionStore((s) => s.user);
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      <BackHeader title={t('account.infoTitle')} />
      {user ? <InfoForm user={user} /> : null}
    </SafeAreaView>
  );
}

/** Les champs de cet écran (les notifications ont le leur). */
const INFO_FIELDS = ['firstName', 'lastName', 'phone', 'city', 'avatarUrl'] as const;

function InfoForm({ user }: { user: User }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { fieldError, apiError } = useErrorText();
  const [form, setForm] = useState<AccountFormValues>(() => accountDefaults(user));
  const { save, errors, saved, mutation } = useSaveAccount();
  // Comparé au compte de la session, mis à jour après « Enregistrer » : plus « modifié » ensuite.
  const savedValues = accountDefaults(user);
  const dirty = INFO_FIELDS.some((key) => form[key] !== savedValues[key]);
  useLeaveGuard(dirty);
  const set = (key: 'firstName' | 'lastName' | 'phone' | 'city', value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerClassName="gap-4 px-5 pb-10 pt-2"
        keyboardShouldPersistTaps="handled"
      >
        <PhotoEditor
          name={`${form.firstName} ${form.lastName}`.trim() || user.firstName}
          value={form.avatarUrl}
          savedValue={user.avatarUrl ?? ''}
          onChange={(avatarUrl) => setForm((current) => ({ ...current, avatarUrl }))}
        />
        <Input
          label={t('account.firstName')}
          value={form.firstName}
          onChangeText={(value) => set('firstName', value)}
          autoComplete="given-name"
          error={fieldError(errors.firstName)}
        />
        <Input
          label={t('account.lastName')}
          value={form.lastName}
          onChangeText={(value) => set('lastName', value)}
          autoComplete="family-name"
          error={fieldError(errors.lastName)}
        />
        <Input
          label={t('account.email')}
          value={user.email}
          editable={false}
          hint={t('account.emailHint')}
        />
        <Input
          label={t('account.phone')}
          value={form.phone}
          onChangeText={(value) => set('phone', value)}
          keyboardType="phone-pad"
          autoComplete="tel"
          hint={t('account.phoneHint')}
          error={fieldError(errors.phone)}
        />
        <Input
          label={t('account.city')}
          value={form.city}
          onChangeText={(value) => set('city', value)}
          autoComplete="postal-address-locality"
          textContentType="addressCity"
          hint={t('account.cityHint')}
          error={fieldError(errors.city)}
        />
        {mutation.isError ? (
          <Text size="sm" tone="destructive" accessibilityRole="alert">
            {apiError(mutation.error)}
          </Text>
        ) : null}
        {saved ? (
          <View
            accessibilityRole="alert"
            className="flex-row items-center gap-2 rounded-2xl bg-success-muted p-3"
          >
            <CheckCircle2 size={18} color={colors.success} />
            <Text size="sm" tone="success">
              {t('account.saved')}
            </Text>
          </View>
        ) : null}
        <Button
          fullWidth
          loading={mutation.isPending}
          onPress={() => save(form, (account) => setForm(accountDefaults(account)))}
        >
          {t('account.save')}
        </Button>
        <DeleteAccount />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/**
 * La photo de profil (report M-2 du site) : avatar (ou initiales), « Changer la photo »
 * (photothèque, recadrage carré, réduite à 400 px) et « Retirer la photo ».
 * La nouvelle photo est un APERÇU : elle part avec « Enregistrer », comme les autres champs.
 */
function PhotoEditor({
  name,
  value,
  savedValue,
  onChange,
}: {
  name: string;
  value: string;
  savedValue: string;
  onChange(url: string): void;
}) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [reading, setReading] = useState(false);
  const [failed, setFailed] = useState(false);
  const isPreview = value !== savedValue && value !== '';

  async function choose() {
    setFailed(false);
    setReading(true);
    try {
      const url = await pickAvatar();
      if (url) onChange(url);
    } catch {
      setFailed(true);
    } finally {
      setReading(false);
    }
  }

  return (
    <View className="items-center gap-3 pb-2">
      <Avatar name={name} uri={value || undefined} size="xl" />
      {isPreview ? (
        <Text size="sm" tone="primary" weight="semibold" accessibilityRole="alert">
          {t('account.photoPreview')}
        </Text>
      ) : null}
      {failed ? (
        <Text size="sm" tone="destructive" accessibilityRole="alert">
          {t('account.photoError')}
        </Text>
      ) : null}
      <View className="flex-row flex-wrap justify-center gap-2">
        <Button
          variant="outline"
          size="sm"
          loading={reading}
          icon={<Camera size={16} color={colors.primary} />}
          onPress={() => void choose()}
        >
          {t('account.changePhoto')}
        </Button>
        {value ? (
          <Button
            variant="ghost"
            size="sm"
            icon={<Trash2 size={16} color={colors['muted-foreground']} />}
            onPress={() => onChange('')}
          >
            {t('account.removePhoto')}
          </Button>
        ) : null}
      </View>
    </View>
  );
}

function DeleteAccount() {
  const { t } = useTranslation();
  const router = useRouter();
  const { apiError } = useErrorText();
  const queryClient = useQueryClient();
  const signOut = useSessionStore((s) => s.signOut);
  const serverSignOut = usePhoneSignOut();
  const deleteMe = useDeleteMe();
  const [confirming, setConfirming] = useState(false);

  const confirm = () =>
    deleteMe.mutate(undefined, {
      onSuccess: () => {
        void serverSignOut();
        signOut();
        queryClient.clear();
        router.replace('/');
      },
    });

  if (!confirming) {
    return (
      <Button variant="ghost" fullWidth onPress={() => setConfirming(true)}>
        {t('account.deleteAccount')}
      </Button>
    );
  }
  return (
    <Card className="gap-3 p-4">
      <Text weight="bold">{t('account.deleteTitle')}</Text>
      <Text size="sm" tone="muted">
        {t('account.deleteHint')}
      </Text>
      {deleteMe.isError ? (
        <Text size="sm" tone="destructive" accessibilityRole="alert">
          {apiError(deleteMe.error)}
        </Text>
      ) : null}
      <View className="flex-row gap-2">
        <View className="flex-1">
          <Button variant="outline" size="md" fullWidth onPress={() => setConfirming(false)}>
            {t('account.deleteKeep')}
          </Button>
        </View>
        <View className="flex-1">
          <Button
            variant="destructive"
            size="md"
            fullWidth
            loading={deleteMe.isPending}
            onPress={confirm}
          >
            {t('account.deleteConfirm')}
          </Button>
        </View>
      </View>
    </Card>
  );
}
