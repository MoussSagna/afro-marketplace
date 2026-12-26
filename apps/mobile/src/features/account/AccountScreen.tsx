import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import {
  Bell,
  BriefcaseBusiness,
  CalendarCheck,
  CircleHelp,
  Database,
  FileText,
  Globe,
  GraduationCap,
  LockKeyhole,
  LogOut,
  Moon,
  Star,
  UserRound,
} from 'lucide-react-native';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AppBottomSheetRef } from '@/components/AppBottomSheet';
import { TabRootHeader, useTabRootHeader } from '@/components/dynamic-header';
import { BackHeader, Button, Card, Heading, Text } from '@/components/ui';
import { useLanguageStore, type LanguagePreference } from '@/i18n/languageStore';
import { useLanguage } from '@/i18n/useLanguage';
import { monthYear } from '@/lib/dates';
import { usesDemoData } from '@/lib/api/client';
import { resetDemoData } from '@/lib/demoData';
import { SITE_PAGES, siteUrl } from '@/lib/site';
import { homeFor, PRO_HOME } from '@/features/auth/accountArea';
import { useSessionStore } from '@/stores/session';
import { useTutorialStore } from '@/stores/tutorial';
import { useThemeStore } from '@/theme/themeStore';
import { usePhoneSignOut } from '../notifications/usePhoneSignOut';
import { TAB_BAR_SPACE } from '../navigation/GlassTabBar';
import { ClientGettingStarted } from '../tutorial/ClientGettingStarted';
import { AccountProfile, AccountSettingsGroup, AccountSettingsItem } from './AccountParts';
import { AppearanceSheet, LanguageSheet, LegalSheet } from './AccountSheets';

/**
 * « Mon compte », connecté (C8, lot M12b ; refonte du 28/11/2026 d'après la maquette) : l'onglet Profil d'un
 * client, ou un écran ouvert depuis l'onglet Profil d'un prestataire (/pro/compte, avec « Retour »).
 * - qui je suis (la ligne ouvre « Mes informations ») ;
 * - pour un client tout neuf : la carte « Premiers pas » ;
 * - pour un client : mes demandes, mes réservations, mes avis ;
 * - bloc principal : mes informations, mot de passe, notifications, apparence,
 *   langue, aide ;
 * - bloc secondaire : pages légales, « Réinitialiser les données de démo », « Se déconnecter ».
 * Apparence, Langue et pages légales s'ouvrent dans des panneaux du bas (@gorhom/bottom-sheet).
 */
export function AccountScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useSessionStore((s) => s.user);
  const signOut = useSessionStore((s) => s.signOut);
  const replayTutorial = useTutorialStore((s) => s.replay);
  const serverSignOut = usePhoneSignOut();
  const queryClient = useQueryClient();
  const theme = useThemeStore((s) => s.preference);
  const language = useLanguageStore((s) => s.preference);
  const { locale } = useLanguage();
  const appearanceSheet = useRef<AppBottomSheetRef>(null);
  const languageSheet = useRef<AppBottomSheetRef>(null);
  const legalSheet = useRef<AppBottomSheetRef>(null);
  const header = useTabRootHeader();
  const [resetting, setResetting] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  if (!user) return null;
  const name =
    user.lastName && user.lastName !== '-' ? `${user.firstName} ${user.lastName}` : user.firstName;
  const isProvider = homeFor(user) === PRO_HOME;
  const languageLabel = (value: LanguagePreference) =>
    value === 'system' ? t('account.themes.system') : t(`account.languages.${value}`);
  const open = (path: string) => void Linking.openURL(siteUrl(path));

  function onSignOut() {
    // Le serveur oublie ce téléphone et la session (Supabase) ; on n'attend pas sa réponse.
    void serverSignOut();
    signOut();
    // Les données en cache étaient celles de ce compte.
    queryClient.clear();
    // Le prestataire quitte son espace : retour à la Recherche. Le client reste sur l'onglet (« Connexion »).
    if (isProvider) {
      if (router.canDismiss()) router.dismissAll();
      router.replace('/');
    }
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
      {isProvider ? <BackHeader title={t('account.screenTitle')} /> : null}
      <ScrollView
        {...header.scrollProps}
        testID="account-screen"
        contentContainerClassName="gap-5 px-5 pt-4"
        contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
      >
        {isProvider ? null : (
          <View {...header.titleProps}>
            <Heading>{t('account.screenTitle')}</Heading>
          </View>
        )}
        <AccountProfile
          name={name}
          email={user.email}
          avatarUrl={user.avatarUrl}
          memberSince={t('account.memberSince', { date: monthYear(user.createdAt, locale) })}
          hint={t('account.profileHint')}
          onPress={() => router.push('/mon-compte/informations')}
        />

        {isProvider || !user.gettingStartedPending ? null : <ClientGettingStarted />}

        {/* Demandes, réservations et avis ne sont pas des onglets : on y va d'ici, comme sur le site. */}
        {isProvider ? null : (
          <AccountSettingsGroup>
            <AccountSettingsItem
              icon={BriefcaseBusiness}
              label={t('account.myRequests')}
              onPress={() => router.push('/demandes')}
            />
            <AccountSettingsItem
              icon={CalendarCheck}
              label={t('account.myBookings')}
              onPress={() => router.push('/reservations')}
            />
            <AccountSettingsItem
              icon={Star}
              label={t('myReviews.title')}
              onPress={() => router.push('/avis')}
              last
            />
          </AccountSettingsGroup>
        )}

        <AccountSettingsGroup>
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
            icon={GraduationCap}
            label={t('tutorial.replay')}
            onPress={replayTutorial}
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
      {isProvider ? null : <TabRootHeader {...header.barProps} title={t('account.screenTitle')} />}

      <AppearanceSheet ref={appearanceSheet} />
      <LanguageSheet ref={languageSheet} />
      <LegalSheet ref={legalSheet} onOpen={open} />
    </SafeAreaView>
  );
}
