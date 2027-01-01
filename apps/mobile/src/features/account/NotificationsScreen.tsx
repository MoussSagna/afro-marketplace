import {
  accountDefaults,
  NOTIFICATION_TOPIC_KEYS,
  samePrefs,
  topicChannels,
  type AccountFormValues,
  type AccountType,
  type NotificationPrefs,
  type User,
} from '@afro/common';
import {
  CalendarCheck,
  CheckCircle2,
  ListChecks,
  Megaphone,
  MessageCircle,
  type LucideIcon,
} from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackHeader, Button, Card, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { cn } from '@/lib/cn';
import { useSessionStore } from '@/stores/session';
import { useThemeColors } from '@/theme/useTheme';
import { usePushPermission } from '../notifications/usePushPermission';
import { useLeaveGuard } from './useLeaveGuard';
import { useSaveAccount } from './useSaveAccount';

/**
 * Notifications (C8) : les sujets regroupés comme sur le site (Messages, Demandes et réservations,
 * Checklist pour un client, Actualités), chacun avec ce qu'il couvre et ses canaux (email, notification, SMS).
 * « Annuler » remet les valeurs enregistrées. Rien n'est envoyé en démo.
 */
export function NotificationsScreen() {
  const { t } = useTranslation();
  const user = useSessionStore((s) => s.user);
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      <BackHeader title={t('account.notificationsTitle')} />
      {user ? <NotificationsForm user={user} /> : null}
    </SafeAreaView>
  );
}

/** Les sujets enregistrés (`notificationPrefs`), regroupés comme sur le site. */
const GROUPS: readonly {
  id: 'messages' | 'requests' | 'checklist' | 'news';
  icon: LucideIcon;
  topics: readonly NotificationTopic[];
  /** Un groupe pour un seul type de compte (absent : pour tous). */
  only?: AccountType;
  /** Les canaux possibles (absent : tous). */
  channels?: readonly NotificationChannel[];
}[] = [
  { id: 'messages', icon: MessageCircle, topics: ['messages'] },
  { id: 'requests', icon: CalendarCheck, topics: ['quotes', 'bookings'] },
  {
    id: 'checklist',
    icon: ListChecks,
    topics: ['checklist'],
    only: 'client',
    channels: ['email'],
  },
  { id: 'news', icon: Megaphone, topics: ['marketing'] },
];

/** Les canaux, dans l'ordre du site : e-mail, notification de l'app, SMS. */
const CHANNELS: readonly NotificationChannel[] = ['email', 'push', 'sms'];

type NotificationTopic = keyof NotificationPrefs;
type NotificationChannel = keyof NotificationPrefs['quotes'];

function NotificationsForm({ user }: { user: User }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { apiError } = useErrorText();
  const [form, setForm] = useState<AccountFormValues>(() => accountDefaults(user));
  const { save, saved, mutation } = useSaveAccount();
  // Après « Enregistrer », la session porte les nouvelles valeurs : le formulaire n'est plus « modifié ».
  const dirty = !samePrefs(form.notificationPrefs, user.notificationPrefs);
  useLeaveGuard(dirty);
  const push = usePushPermission();
  const wantsPush = NOTIFICATION_TOPIC_KEYS.some(
    (topic) => topicChannels(form.notificationPrefs, topic).push,
  );

  const toggle = (topic: NotificationTopic, channel: NotificationChannel, on: boolean) => {
    // Le bon moment pour la question du téléphone : on vient de demander des notifications.
    if (channel === 'push' && on && push.blocked && push.canAsk) void push.ask();
    setForm((current) => ({
      ...current,
      notificationPrefs: {
        ...current.notificationPrefs,
        [topic]: { ...topicChannels(current.notificationPrefs, topic), [channel]: on },
      },
    }));
  };

  return (
    <ScrollView contentContainerClassName="gap-4 px-5 pb-10 pt-2">
      <Text size="sm" tone="muted">
        {t('account.notificationsHint')}
      </Text>
      {/* Les choix valent pour le compte ; l'autorisation, elle, dépend de CE téléphone. */}
      {wantsPush && push.blocked ? (
        <Card className="gap-3 rounded-3xl px-4 py-4">
          <Text weight="bold">{t('account.pushBlockedTitle')}</Text>
          <Text size="sm" tone="muted">
            {t(push.canAsk ? 'account.pushAskHint' : 'account.pushSettingsHint')}
          </Text>
          <Button
            variant="outline"
            fullWidth
            onPress={push.canAsk ? () => void push.ask() : push.openSettings}
          >
            {t(push.canAsk ? 'account.pushAllow' : 'account.pushOpenSettings')}
          </Button>
        </Card>
      ) : null}
      {GROUPS.filter(({ only }) => !only || only === user.accountType).map(
        ({ id, icon: Icon, topics, channels = CHANNELS }) => (
          <Card key={id} className="gap-3 rounded-3xl px-4 py-4">
            <View className="flex-row items-center gap-2">
              <Icon size={20} color={colors.primary} strokeWidth={1.8} />
              <Text weight="bold" accessibilityRole="header">
                {t(`account.notificationGroups.${id}`)}
              </Text>
            </View>
            {topics.map((topic, index) => (
              <View key={topic} className={cn('gap-1', index > 0 && 'border-t border-border pt-3')}>
                <Text weight="semibold" size="sm">
                  {t(`account.topics.${topic}`)}
                </Text>
                <Text size="caption" tone="muted">
                  {t(`account.topicHints.${topic}`)}
                </Text>
                {channels.map((channel) => (
                  <View key={channel} className="min-h-touch flex-row items-center justify-between">
                    <Text size="sm">{t(`account.channels.${channel}`)}</Text>
                    <Switch
                      accessibilityLabel={`${t(`account.topics.${topic}`)}, ${t(`account.channels.${channel}`)}`}
                      value={topicChannels(form.notificationPrefs, topic)[channel]}
                      onValueChange={(on) => toggle(topic, channel, on)}
                      trackColor={{ true: colors.primary, false: colors.input }}
                    />
                  </View>
                ))}
              </View>
            ))}
          </Card>
        ),
      )}
      {mutation.isError ? (
        <Text size="sm" tone="destructive" accessibilityRole="alert">
          {apiError(mutation.error)}
        </Text>
      ) : null}
      {saved && !dirty ? (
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
      <View className="flex-row gap-2">
        <View className="flex-1">
          <Button
            variant="outline"
            fullWidth
            disabled={!dirty || mutation.isPending}
            onPress={() => setForm(accountDefaults(user))}
          >
            {t('account.cancel')}
          </Button>
        </View>
        <View className="flex-1">
          <Button fullWidth loading={mutation.isPending} onPress={() => save(form)}>
            {t('account.save')}
          </Button>
        </View>
      </View>
    </ScrollView>
  );
}
