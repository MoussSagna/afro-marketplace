import { categoryGroups, useCategories, type PlannedEvent } from '@afro/common';
import { useRouter } from 'expo-router';
import { Check, ChevronRight } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Heading, Text } from '@/components/ui';
import { useCategoryName } from '@/i18n/useCategoryName';
import { useThemeColors } from '@/theme/useTheme';
import { EventBottomBar } from '../EventChrome';
import { CARD_SHADOW } from './eventFlow';
import { GroupIcon } from './FlowParts';

/**
 * « Ton événement est prêt ! » : les prestations choisies, chacune ouvre « Ajouter un prestataire »
 * filtré sur sa famille (le retour revient ici) ; puis « Voir mon événement », qui remplace cet écran.
 */
export function EventReadyScreen({ event }: { event: PlannedEvent }) {
  const { t } = useTranslation();
  const router = useRouter();
  const colors = useThemeColors();
  const categoryName = useCategoryName();
  const categories = useCategories();
  const groups = categoryGroups(categories.data ?? []).filter((g) =>
    event.desiredGroups.includes(g.id),
  );
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <ScrollView className="flex-1" contentContainerClassName="px-5 pb-6 pt-10">
        <View className="items-center gap-2">
          <View className="mb-3 h-24 w-24 items-center justify-center rounded-full bg-warning-muted">
            <Check size={48} color={colors.cta} strokeWidth={2.2} />
          </View>
          <Heading level={1} className="text-center">
            {t('events.form.readyTitle')}
          </Heading>
          <Text tone="muted" className="text-center">
            {t('events.form.readyHint', { name: event.name })}
          </Text>
        </View>
        {groups.length ? (
          <View className="mt-6 rounded-[20px] bg-card" style={CARD_SHADOW}>
            <Text
              accessibilityRole="header"
              size="xs"
              weight="bold"
              tone="muted"
              className="px-4 pb-2 pt-3.5 uppercase"
            >
              {t('events.form.readyGroups')}
            </Text>
            {groups.map((group) => {
              const name = categoryName(group);
              return (
                <Pressable
                  key={group.id}
                  accessibilityRole="button"
                  accessibilityLabel={t('events.form.readySeeLabel', { group: name })}
                  onPress={() =>
                    router.push({
                      pathname: '/evenements/[eventId]/ajouter',
                      params: { eventId: event.id, categorie: group.slug },
                    })
                  }
                  className="min-h-[60px] flex-row items-center gap-3 border-t border-border px-4 py-2 active:opacity-70"
                >
                  <GroupIcon slug={group.slug} />
                  <Text weight="bold" className="flex-1">
                    {name}
                  </Text>
                  <Text size="sm" weight="bold" tone="primary">
                    {t('events.form.readySee')}
                  </Text>
                  <ChevronRight size={18} color={colors.primary} />
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </ScrollView>
      <EventBottomBar>
        <View className="flex-1">
          <Button
            fullWidth
            onPress={() =>
              router.replace({
                pathname: '/evenements/[eventId]',
                params: { eventId: event.id },
              })
            }
          >
            {t('events.form.readySeeEvent')}
          </Button>
        </View>
      </EventBottomBar>
    </SafeAreaView>
  );
}
