import { useServerSignOut } from '@afro/common';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import {
  Bell,
  BriefcaseBusiness,
  CircleHelp,
  Database,
  FileText,
  Globe,
  LockKeyhole,
  LogOut,
  Moon,
  UserRound,
} from 'lucide-react-native';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AppBottomSheetRef } from '@/components/AppBottomSheet';
import { Button, Card, Heading, Text } from '@/components/ui';
import { useLanguageStore, type LanguagePreference } from '@/i18n/languageStore';
import { useLanguage } from '@/i18n/useLanguage';
import { monthYear } from '@/lib/dates';
import { usesDemoData } from '@/lib/api/client';
import { resetDemoData } from '@/lib/demoData';
import { SITE_PAGES, siteUrl } from '@/lib/site';
import { useSessionStore } from '@/stores/session';
import { useThemeStore } from '@/theme/themeStore';
import { TAB_BAR_SPACE } from '../navigation/GlassTabBar';
import { useSwitchMode } from '../pro/useSwitchMode';
import {
  AccountProfile,
  AccountSettingsGroup,
  AccountSettingsItem,
  BecomeProviderCard,
} from './AccountParts';
import { AppearanceSheet, LanguageSheet, LegalSheet } from './AccountSheets';

/**
 * L'onglet Compte, connecté (C8, lot M12b ; refonte du 28/11/2026 d'après la maquette) :
 * - qui je suis (la ligne ouvre « Mes informations »), et l'encart brun : « Devenir pro »
 *   (l'inscription pro se fait sur le site), ou « Passer en mode pro » pour un prestataire (lot M13) ;
 * - bloc principal : mes demandes, mes informations, mot de passe, notifications, apparence,
 *   langue, aide ;
 * - bloc secondaire : pages légales, « Réinitialiser les données de démo », « Se déconnecter ».
 * Apparence, Langue et pages légales s'ouvrent dans des panneaux du bas (@gorhom/bottom-sheet).
 */
export function AccountScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useSessionStore((s) => s.user);
  const signOut = useSessionStore((s) => s.signOut);
  const serverSignOut = useServerSignOut();
  const queryClient = useQueryClient();
  const theme = useThemeStore((s) => s.preference);
  const language = useLanguageStore((s) => s.preference);
  const { locale } = useLanguage();
  const { toPro } = useSwitchMode();
  const appearanceSheet = useRef<AppBottomSheetRef>(null);
  const languageSheet = useRef<AppBottomSheetRef>(null);
  const legalSheet = useRef<AppBottomSheetRef>(null);
  const [resetting, setResetting] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  if (!user) return null;
  const name =
    user.lastName && user.lastName !== '-' ? `${user.firstName} ${user.lastName}` : user.firstName;
  const isProvider = user.roles.includes('provider');
  const languageLabel = (value: LanguagePreference) =>
    value === 'system' ? t('account.themes.system') : t(`account.languages.${value}`);
  const open = (path: string) => void Linking.openURL(siteUrl(path));

  function onSignOut() {
    // Le serveur oublie la session (Supabase) ; on n'attend pas sa réponse.
    void serverSignOut();
    signOut();
    // Les données en cache étaient celles de ce compte.
    queryClient.clear();
  }

  function onReset() {
    const stillHere = resetDemoData();
    setResetting(false);
    if (!stillHere) {
      onSignOut();
      return;
    }
    void queryClient.invalidateQueries();
    setResetDone(true);
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <ScrollView
        contentContainerClassName="gap-5 px-5 pt-4"
        contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
      >
        <Heading>{t('account.screenTitle')}</Heading>
        <AccountProfile
          name={name}
          email={user.email}
          avatarUrl={user.avatarUrl}
          memberSince={t('account.memberSince', { date: monthYear(user.createdAt, locale) })}
          hint={t('account.profileHint')}
          onPress={() => router.push('/mon-compte/informations')}
        />

        {isProvider ? (
          <BecomeProviderCard
            title={t('account.proModeTitle')}
            hint={t('account.proModeHint')}
            action={t('account.switchToPro')}
            onPress={toPro}
          />
        ) : (
          <BecomeProviderCard
            title={t('account.proTitle')}
            hint={t('account.proHint')}
            action={t('account.becomePro')}
            onPress={() => open(SITE_PAGES.becomeProvider)}
          />
        )}

        <AccountSettingsGroup>
          {/* « Mes demandes » n'est plus un onglet (27/11/2026) : on y va d'ici. */}
          <AccountSettingsItem
            icon={BriefcaseBusiness}
            label={t('account.myRequests')}
            onPress={() => router.push('/demandes')}
          />
          <AccountSettingsItem
            icon={UserRound}
            label={t('account.info')}
            onPress={() => router.push('/mon-compte/informations')}
          />
          <AccountSettingsItem
            icon={LockKeyhole}
            label={t('account.password')}
            onPress={() => router.push('/mon-compte/mot-de-passe')}
          />
          <AccountSettingsItem
            icon={Bell}
            label={t('account.notifications')}
            onPress={() => router.push('/mon-compte/notifications')}
          />
          <AccountSettingsItem
            icon={Moon}
            label={t('account.appearance')}
            value={t(`account.themes.${theme}`)}
            onPress={() => appearanceSheet.current?.present()}
          />
          <AccountSettingsItem
            icon={Globe}
            label={t('account.language')}
            value={languageLabel(language)}
            onPress={() => languageSheet.current?.present()}
          />
          <AccountSettingsItem
            icon={CircleHelp}
            label={t('account.help')}
            onPress={() => open(SITE_PAGES.faq)}
            last
          />
        </AccountSettingsGroup>

        <AccountSettingsGroup>
          <AccountSettingsItem
            icon={FileText}
            label={t('account.legal')}
            onPress={() => legalSheet.current?.present()}
          />
          {/* Sur Supabase (S11b), la base est en ligne : pas de données de démo à remettre à zéro. */}
          {usesDemoData ? (
            <AccountSettingsItem
              icon={Database}
              label={t('account.resetDemo')}
              onPress={() => {
                setResetDone(false);
                setResetting(true);
              }}
            />
          ) : null}
          <AccountSettingsItem
            icon={LogOut}
            label={t('account.signOut')}
            onPress={onSignOut}
            destructive
            last
          />
        </AccountSettingsGroup>

        {resetting ? (
          <Card className="gap-3 rounded-3xl p-4">
            <Text weight="bold">{t('account.resetTitle')}</Text>
            <Text size="sm" tone="muted">
              {t('account.resetHint')}
            </Text>
            <View className="flex-row gap-2">
              <View className="flex-1">
                <Button variant="outline" size="md" fullWidth onPress={() => setResetting(false)}>
                  {t('account.resetKeep')}
                </Button>
              </View>
              <View className="flex-1">
                <Button variant="destructive" size="md" fullWidth onPress={onReset}>
                  {t('account.resetConfirm')}
                </Button>
              </View>
            </View>
          </Card>
        ) : null}
        {resetDone ? (
          <View accessibilityRole="alert" className="rounded-2xl bg-success-muted p-3">
            <Text size="sm" tone="success">
              {t('account.resetDone')}
            </Text>
          </View>
        ) : null}
      </ScrollView>

      <AppearanceSheet ref={appearanceSheet} />
      <LanguageSheet ref={languageSheet} />
      <LegalSheet ref={legalSheet} onOpen={open} />
    </SafeAreaView>
  );
}
