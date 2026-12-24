import {
  COMMUNE_SEARCH_MIN_LENGTH,
  communeDepartment,
  useCommuneSearch,
  type Commune,
} from '@afro/common';
import { MapPin } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Keyboard, Pressable, View } from 'react-native';
import { Input, Text } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme/useTheme';

interface CityFieldProps {
  label: string;
  /** Le texte du champ (ce que la personne a tapé, ou la ville choisie). */
  value: string;
  onChange(value: string): void;
  /** Appelé quand on choisit une commune dans la liste (pour remplir aussi le code postal, par ex.). */
  onCommuneSelect?(commune: Commune): void;
  placeholder?: string;
  error?: string;
}

/**
 * Un champ « Ville » avec les communes de France proposées pendant la frappe (API Géo), comme
 * `CityCombobox` du site. Le texte reste libre : choisir dans la liste est une aide, pas une obligation.
 * La liste s'ouvre sous le champ, dans la page : l'écran qui l'accueille doit avoir
 * `keyboardShouldPersistTaps="handled"`, pour qu'un seul toucher choisisse la ville clavier ouvert.
 */
export function CityField({
  label,
  value,
  onChange,
  onCommuneSelect,
  placeholder,
  error,
}: CityFieldProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  const { communes, isSearching, isError } = useCommuneSearch(value, { limit: 5 });
  const visible = open && value.trim().length >= COMMUNE_SEARCH_MIN_LENGTH;
  const message = isError
    ? t('cityField.unavailable')
    : !communes.length && !isSearching
      ? t('cityField.none')
      : null;

  function pick(commune: Commune) {
    onChange(commune.nom);
    onCommuneSelect?.(commune);
    setOpen(false);
    Keyboard.dismiss();
  }

  return (
    <View className="gap-1.5">
      <Input
        label={label}
        value={value}
        onChangeText={(text) => {
          onChange(text);
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        placeholder={placeholder}
        autoCapitalize="words"
        autoCorrect={false}
        maxLength={80}
        icon={<MapPin size={18} color={colors['muted-foreground']} />}
        trailing={
          visible && isSearching ? (
            <ActivityIndicator size="small" color={colors['muted-foreground']} />
          ) : null
        }
        error={error}
      />
      {visible && (message || communes.length) ? (
        <View
          accessibilityLabel={t('cityField.suggestions')}
          className="overflow-hidden rounded-xl border border-border bg-card"
        >
          {message ? (
            <Text size="sm" tone="muted" accessibilityLiveRegion="polite" className="px-3.5 py-3">
              {message}
            </Text>
          ) : (
            communes.map((commune, index) => {
              const department = communeDepartment(commune);
              return (
                <Pressable
                  key={commune.code}
                  accessibilityRole="button"
                  accessibilityLabel={[commune.nom, department].filter(Boolean).join(', ')}
                  onPress={() => pick(commune)}
                  className={cn(
                    'min-h-touch flex-row items-center gap-2.5 px-3.5 py-2 active:bg-muted',
                    index > 0 && 'border-t border-border',
                  )}
                >
                  <Text size="sm" weight="semibold" className="flex-1">
                    {commune.nom}
                  </Text>
                  <Text size="xs" tone="muted">
                    {department}
                  </Text>
                </Pressable>
              );
            })
          )}
        </View>
      ) : null}
    </View>
  );
}
