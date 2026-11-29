import { ExternalLink, Moon, Smartphone, Sun } from 'lucide-react-native';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { AppBottomSheet, type AppBottomSheetRef } from '@/components/AppBottomSheet';
import { Text } from '@/components/ui';
import { useLanguageStore, type LanguagePreference } from '@/i18n/languageStore';
import { cn } from '@/lib/cn';
import { SITE_PAGES } from '@/lib/site';
import { useThemeStore, type ThemePreference } from '@/theme/themeStore';
import { useThemeColors } from '@/theme/useTheme';
import { PreferenceSheet, type PreferenceOption } from './PreferenceSheet';

/** Les drapeaux des langues de l'app (emoji : rien à télécharger, nets sur iOS et Android). */
const FLAGS = { fr: '🇫🇷', en: '🇬🇧' } as const;

/**
 * Apparence : Clair, Sombre, Système. Le thème change dès qu'on touche une option (comme avant la
 * refonte : on voit le résultat derrière le panneau) ; « Terminé » ferme. Même store qu'avant (themeStore).
 */
export const AppearanceSheet = forwardRef<AppBottomSheetRef>(function AppearanceSheet(_, ref) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const theme = useThemeStore((s) => s.preference);
  const setTheme = useThemeStore((s) => s.setPreference);
  const icon = { size: 22, color: colors.foreground, strokeWidth: 1.8 };
  const options: PreferenceOption<ThemePreference>[] = [
    { value: 'light', label: t('account.themes.light'), icon: <Sun {...icon} /> },
    { value: 'dark', label: t('account.themes.dark'), icon: <Moon {...icon} /> },
    {
      value: 'system',
      label: t('account.themes.system'),
      hint: t('account.themeSystemHint'),
      icon: <Smartphone {...icon} />,
    },
  ];
  return (
    <PreferenceSheet
      ref={ref}
      title={t('account.appearance')}
      subtitle={t('account.appearanceHint')}
      options={options}
      value={theme}
      onApply={setTheme}
      applyOnSelect
      buttonLabel={t('account.done')}
      closeLabel={t('account.close')}
    />
  );
});

/**
 * Langue : les langues que l'app sait vraiment afficher (français, anglais) et « Système ».
 * On choisit, puis « Appliquer » change la langue et ferme (changer en direct réécrirait le panneau
 * sous le doigt). Même store qu'avant (languageStore, i18next).
 */
export const LanguageSheet = forwardRef<AppBottomSheetRef>(function LanguageSheet(_, ref) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const language = useLanguageStore((s) => s.preference);
  const setLanguage = useLanguageStore((s) => s.setPreference);
  const flag = (code: keyof typeof FLAGS) => <Text className="text-[22px]">{FLAGS[code]}</Text>;
  /** « Anglais (English) » : le nom dans la langue de l'app, et le nom d'origine s'il diffère. */
  const label = (code: keyof typeof FLAGS) => {
    const name = t(`account.languageNames.${code}`);
    const native = t(`account.languages.${code}`);
    return name === native ? name : `${name} (${native})`;
  };
  const options: PreferenceOption<LanguagePreference>[] = [
    { value: 'fr', label: label('fr'), icon: flag('fr') },
    { value: 'en', label: label('en'), icon: flag('en') },
    {
      value: 'system',
      label: t('account.themes.system'),
      hint: t('account.languageSystemHint'),
      icon: <Smartphone size={22} color={colors.foreground} strokeWidth={1.8} />,
    },
  ];
  return (
    <PreferenceSheet
      ref={ref}
      title={t('account.language')}
      subtitle={t('account.languageHint')}
      options={options}
      value={language}
      onApply={setLanguage}
      buttonLabel={t('account.apply')}
      closeLabel={t('account.close')}
    />
  );
});

/** CGU, Confidentialité, Mentions légales : trois liens vers le site, dans le même style de panneau. */
export const LegalSheet = forwardRef<AppBottomSheetRef, { onOpen(path: string): void }>(
  function LegalSheet({ onOpen }, ref) {
    const { t } = useTranslation();
    const colors = useThemeColors();
    const sheet = useRef<AppBottomSheetRef>(null);
    useImperativeHandle(ref, () => ({
      present: () => sheet.current?.present(),
      dismiss: () => sheet.current?.dismiss(),
    }));
    const pages = [
      { path: SITE_PAGES.terms, label: t('account.legalPages.terms') },
      { path: SITE_PAGES.privacy, label: t('account.legalPages.privacy') },
      { path: SITE_PAGES.legalNotice, label: t('account.legalPages.legalNotice') },
    ];
    return (
      <AppBottomSheet
        ref={sheet}
        variant="settings"
        fitContent
        title={t('account.legalTitle')}
        subtitle={t('account.legalHint')}
        closeLabel={t('account.close')}
      >
        <View className="px-4 pt-1">
          {pages.map((page, index) => (
            <Pressable
              key={page.path}
              accessibilityRole="link"
              accessibilityLabel={page.label}
              onPress={() => {
                sheet.current?.dismiss();
                onOpen(page.path);
              }}
              className={cn(
                'min-h-[56px] flex-row items-center gap-3 px-3 active:opacity-70',
                index < pages.length - 1 && 'border-b border-border',
              )}
            >
              <Text size="sm" weight="semibold" className="flex-1 text-[16px]">
                {page.label}
              </Text>
              <ExternalLink size={18} color={colors['muted-foreground']} />
            </Pressable>
          ))}
        </View>
      </AppBottomSheet>
    );
  },
);
