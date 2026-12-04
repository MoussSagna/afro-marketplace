import {
  ApiError,
  changePasswordFormSchema,
  useChangePassword,
  type ChangePasswordFormValues,
  type User,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react-native';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackHeader, Button, Card, Text } from '@/components/ui';
import { FormAlert } from '@/features/auth/components/FormAlert';
import { FormInput } from '@/features/auth/components/FormInput';
import { PasswordRulesList, RuleLine } from '@/features/auth/components/PasswordChecks';
import { useErrorText } from '@/i18n/useErrorText';
import { useSessionStore } from '@/stores/session';
import { useThemeColors } from '@/theme/useTheme';
import { useLeaveGuard } from './useLeaveGuard';

const EMPTY: ChangePasswordFormValues = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

/**
 * Mot de passe (report de la rubrique « Sécurité » du site, 30/11/2026) : l'actuel, le nouveau
 * (règles cochées en direct) et sa confirmation. Un compte Google / Apple n'a pas de mot de
 * passe : on l'explique au lieu d'afficher le formulaire.
 */
export function PasswordScreen() {
  const { t } = useTranslation();
  const user = useSessionStore((s) => s.user);
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      <BackHeader title={t('account.passwordTitle')} />
      {user ? <PasswordContent user={user} /> : null}
    </SafeAreaView>
  );
}

function PasswordContent({ user }: { user: User }) {
  const { t } = useTranslation();
  if (user.authProvider !== 'email') {
    return (
      <View className="px-5 pt-2">
        <Card className="p-4">
          <Text size="sm" tone="muted">
            {t('account.socialPassword', {
              provider: user.authProvider === 'google' ? 'Google' : 'Apple',
            })}
          </Text>
        </Card>
      </View>
    );
  }
  return <ChangePasswordForm />;
}

function ChangePasswordForm() {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { apiError } = useErrorText();
  const changePassword = useChangePassword();
  const [done, setDone] = useState(false);
  const { control, handleSubmit, reset, setError, formState } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: EMPTY,
  });
  useLeaveGuard(formState.isDirty);
  const [newPassword, confirmPassword] = useWatch({
    control,
    name: ['newPassword', 'confirmPassword'],
  });

  const onSubmit = handleSubmit(({ currentPassword, newPassword }) => {
    setDone(false);
    changePassword.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          reset(EMPTY);
          setDone(true);
        },
        onError: (error) => {
          // Le mauvais mot de passe actuel s'affiche sous son champ ; le reste en haut.
          if (error instanceof ApiError && error.code === 'wrong_password') {
            setError('currentPassword', { message: apiError(error) });
          }
        },
      },
    );
  });

  const wrongPassword =
    changePassword.error instanceof ApiError && changePassword.error.code === 'wrong_password';

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerClassName="gap-4 px-5 pb-10 pt-2"
        keyboardShouldPersistTaps="handled"
      >
        <Text size="sm" tone="muted">
          {t('account.passwordHint')}
        </Text>
        <FormAlert
          message={changePassword.isError && !wrongPassword ? apiError(changePassword.error) : null}
        />
        <FormInput
          control={control}
          name="currentPassword"
          label={t('account.currentPassword')}
          password
          autoComplete="current-password"
          textContentType="password"
        />
        <View className="gap-2">
          <FormInput
            control={control}
            name="newPassword"
            label={t('account.newPassword')}
            password
            autoComplete="new-password"
            textContentType="newPassword"
          />
          <PasswordRulesList value={newPassword} />
        </View>
        <View className="gap-2">
          <FormInput
            control={control}
            name="confirmPassword"
            label={t('account.confirmPassword')}
            password
            autoComplete="new-password"
            textContentType="newPassword"
          />
          {confirmPassword ? (
            <RuleLine ok={confirmPassword === newPassword} label={t('auth.passwordsMatch')} />
          ) : null}
        </View>
        {done ? (
          <View
            accessibilityRole="alert"
            className="flex-row items-center gap-2 rounded-2xl bg-success-muted p-3"
          >
            <CheckCircle2 size={18} color={colors.success} />
            <Text size="sm" tone="success">
              {t('account.passwordChanged')}
            </Text>
          </View>
        ) : null}
        <Button fullWidth loading={changePassword.isPending} onPress={() => void onSubmit()}>
          {t('account.changePassword')}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
