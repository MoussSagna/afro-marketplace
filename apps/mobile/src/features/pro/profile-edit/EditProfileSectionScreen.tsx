import {
  areaDefaults,
  areaFormSchema,
  availabilityFormSchema,
  categoriesDefaults,
  categoriesFormSchema,
  identityDefaults,
  identityFormSchema,
  policyFormSchema,
  presentationFormSchema,
  toAreaInput,
  toIdentityInput,
  useMyProviderProfile,
  useUpdateMyProviderProfile,
  type MyProviderDetails,
  type UpdateProviderProfileInput,
} from '@afro/common';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { QueryState } from '@/components/QueryState';
import { BackHeader, EmptyState } from '@/components/ui';
import { PROFILE_SECTIONS, isProfileSection, type ProfileSection } from './profileEdit';
import {
  AreaFields,
  BioField,
  CategoryFields,
  LegalFields,
  MaxPerDayField,
  NameField,
  PolicyField,
} from './ProfileFields';
import { SectionForm } from './SectionForm';
import { useProfileForm } from './useProfileForm';

/**
 * Modifier une section du profil (lot M15c), ouverte depuis « Mon profil ».
 * Les formulaires sont ceux du site (`profileForms` dans common) : mêmes règles, mêmes messages.
 * Une fois enregistré, on revient à « Mon profil », qui montre déjà la nouvelle version.
 */
export function EditProfileSectionScreen() {
  const { t } = useTranslation();
  const { section = '' } = useLocalSearchParams<{ section: string }>();
  const details = useMyProviderProfile();
  const known = isProfileSection(section);
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      <BackHeader title={known ? t(PROFILE_SECTIONS[section]) : ''} />
      <QueryState
        isPending={details.isPending}
        isError={details.isError}
        onRetry={() => void details.refetch()}
        loadingLabel={t('proProfile.loading')}
      >
        {known && details.data ? (
          // Monté une fois le profil chargé : les valeurs de départ en dépendent.
          <SectionBody section={section} details={details.data} />
        ) : (
          <EmptyState className="flex-1" title={t('requests.notFound')} />
        )}
      </QueryState>
    </SafeAreaView>
  );
}

function SectionBody({
  section,
  details,
}: {
  section: ProfileSection;
  details: MyProviderDetails;
}) {
  switch (section) {
    case 'presentation':
      return <PresentationForm details={details} />;
    case 'zone':
      return <ZoneForm details={details} />;
    case 'annulation':
      return <CancellationForm details={details} />;
    case 'legal':
      return <LegalForm details={details} />;
  }
}

/** Enregistre la section, puis revient à « Mon profil ». */
function useSaveSection() {
  const router = useRouter();
  const update = useUpdateMyProviderProfile();
  const save = (input: UpdateProviderProfileInput) =>
    update.mutate(input, { onSuccess: () => router.back() });
  return { save, saving: update.isPending, error: update.isError ? update.error : undefined };
}

// --------------------------------------------------- Présentation et catégories

const presentationSchema = identityFormSchema
  .pick({ displayName: true })
  .extend({ ...presentationFormSchema.shape, ...categoriesFormSchema.shape });

function PresentationForm({ details: { profile } }: { details: MyProviderDetails }) {
  const { save, saving, error } = useSaveSection();
  const { fields, submit } = useProfileForm(presentationSchema, () => ({
    displayName: profile.displayName,
    bio: profile.bio,
    ...categoriesDefaults(profile),
  }));
  return (
    <SectionForm
      onSubmit={() => submit((values) => save(presentationSchema.parse(values)))}
      saving={saving}
      error={error}
    >
      <NameField {...fields} />
      <BioField {...fields} />
      <CategoryFields {...fields} />
    </SectionForm>
  );
}

// ------------------------------------------------------------ Zone et capacité

const zoneSchema = areaFormSchema.extend(availabilityFormSchema.shape);

function ZoneForm({ details: { profile } }: { details: MyProviderDetails }) {
  const { save, saving, error } = useSaveSection();
  const { fields, submit } = useProfileForm(zoneSchema, () => ({
    ...areaDefaults(profile),
    maxBookingsPerDay: String(profile.maxBookingsPerDay),
  }));
  return (
    <SectionForm
      onSubmit={() =>
        submit((values) =>
          save({ ...toAreaInput(values), maxBookingsPerDay: Number(values.maxBookingsPerDay) }),
        )
      }
      saving={saving}
      error={error}
    >
      <AreaFields {...fields} />
      <MaxPerDayField {...fields} />
    </SectionForm>
  );
}

// ------------------------------------------------------------------ Annulation

function CancellationForm({ details: { profile } }: { details: MyProviderDetails }) {
  const { save, saving, error } = useSaveSection();
  const { fields, submit } = useProfileForm(policyFormSchema, () => ({
    cancellationPolicy: profile.cancellationPolicy,
  }));
  return (
    <SectionForm onSubmit={() => submit(save)} saving={saving} error={error}>
      <PolicyField {...fields} />
    </SectionForm>
  );
}

// ----------------------------------------------------------- Infos légales

function LegalForm({ details: { profile } }: { details: MyProviderDetails }) {
  const { save, saving, error } = useSaveSection();
  const { fields, submit } = useProfileForm(identityFormSchema, () => identityDefaults(profile));
  return (
    <SectionForm
      onSubmit={() => submit((values) => save(toIdentityInput(values)))}
      saving={saving}
      error={error}
    >
      <LegalFields {...fields} />
    </SectionForm>
  );
}
