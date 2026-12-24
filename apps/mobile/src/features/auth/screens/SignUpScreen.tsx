import {
  signUpWithConfirmFormSchema,
  useSignUp,
  type SignUpWithConfirmFormValues,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { errorCode } from '../authErrors';
import { useFinishAuth } from '../useFinishAuth';
import { AccountTypeChoice } from '../components/AccountTypeChoice';
import { AuthScreen } from '../components/AuthScreen';
import { Checkbox } from '@/components/Checkbox';
import { FormAlert } from '../components/FormAlert';
import { FormInput } from '../components/FormInput';
import { StrengthMeter, PasswordRulesList } from '../components/PasswordChecks';
import { SocialButtons } from '../components/SocialButtons';
import { TextLink } from '../components/TextLink';

/**
 * Inscription : type de compte (client ou prestataire), puis Google, ou prénom, nom, email, mot de passe
 * (jauge + règles en direct) tapé deux fois, et conditions.
 */
export function SignUpScreen() {
  const { t } = useTranslation();
  const { apiError } = useErrorText();
  const router = useRouter();
  const signUp = useSignUp();
  const { openSession } = useFinishAuth();
  const { control, handleSubmit, setError } = useForm<SignUpWithConfirmFormValues>({
    resolver: zodResolver(signUpWithConfirmFormSchema),
    defaultValues: {
      accountType: 'client',
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });
  const [password, accountType] = useWatch({ control, name: ['password', 'accountType'] });

  const onSubmit = handleSubmit(({ confirmPassword: _, ...values }) => {
    // La confirmation reste dans le formulaire : l'API ne la connaît pas.
    signUp.mutate(
      { ...values, acceptTerms: true },
      {
        onSuccess: ({ email, session }) => {
          // Sans confirmation de l'email (session déjà ouverte), on saute l'écran du code.
          if (session) {
            openSession(session);
            router.replace({ pathname: '/compte-verifie', params: { reason: 'sign-up' } });
          } else {
            router.push({ pathname: '/verification', params: { email, purpose: 'sign-up' } });
          }
        },
        onError: (error) => {
          // Email déjà pris : on l'affiche sous le champ concerné.
          if (errorCode(error) === 'email_taken') {
            setError('email', { message: apiError(error) });
          }
        },
      },
    );
  });

  const formError =
    signUp.isError && errorCode(signUp.error) !== 'email_taken' ? apiError(signUp.error) : null;

  return (
    <AuthScreen title={t('auth.signUpTitle')} subtitle={t('auth.signUpSubtitle')}>
      <View className="gap-4">
        <Controller
          control={control}
          name="accountType"
          render={({ field }) => (
            <AccountTypeChoice value={field.value ?? 'client'} onChange={field.onChange} />
          )}
        />
        <SocialButtons accountType={accountType} />
        <View className="flex-row items-center gap-3">
          <View className="h-px flex-1 bg-border" />
          <Text size="sm" tone="muted">
            {t('auth.or')}
          </Text>
          <View className="h-px flex-1 bg-border" />
        </View>
        <FormAlert message={formError} />
        <FormInput
          control={control}
          name="firstName"
          label={t('auth.firstName')}
          placeholder="Aïssatou"
          autoComplete="given-name"
          textContentType="givenName"
        />
        <FormInput
          control={control}
          name="lastName"
          label={t('auth.lastName')}
          placeholder="Diallo"
          autoComplete="family-name"
          textContentType="familyName"
        />
        <FormInput
          control={control}
          name="email"
          label={t('auth.email')}
          placeholder="aissatou.diallo@email.fr"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
        />
        <View className="gap-2">
          <FormInput
            control={control}
            name="password"
            label={t('auth.password')}
            password
            autoComplete="new-password"
            textContentType="newPassword"
          />
          <StrengthMeter value={password} />
          <PasswordRulesList value={password} />
        </View>
        <FormInput
          control={control}
          name="confirmPassword"
          label={t('auth.confirmPassword')}
          password
          autoComplete="new-password"
          textContentType="newPassword"
        />
        <Controller
          control={control}
          name="acceptTerms"
          render={({ field, fieldState }) => (
            <Checkbox
              checked={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
              accessibilityLabel={t('auth.acceptTermsLabel')}
            >
              <Text size="sm">
                {t('auth.acceptTermsStart')}
                <Text size="sm" weight="semibold" tone="primary">
                  {t('auth.termsOfUse')}
                </Text>
                {t('auth.and')}
                <Text size="sm" weight="semibold" tone="primary">
                  {t('auth.privacyPolicy')}
                </Text>
                .
              </Text>
            </Checkbox>
          )}
        />
      </View>
      <View className="gap-2">
        <Button fullWidth loading={signUp.isPending} onPress={() => void onSubmit()}>
          {t('auth.createAccount')}
        </Button>
        <View className="flex-row flex-wrap items-center justify-center gap-x-1">
          <Text size="sm" tone="muted">
            {t('auth.alreadySignedUp')}
          </Text>
          <TextLink onPress={() => router.replace('/connexion')}>{t('auth.signIn')}</TextLink>
        </View>
      </View>
    </AuthScreen>
  );
}
