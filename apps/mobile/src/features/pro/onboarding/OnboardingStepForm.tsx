import {
  areaDefaults,
  areaFormSchema,
  availabilityFormSchema,
  categoriesDefaults,
  categoriesFormSchema,
  identityDefaults,
  identityFormSchema,
  MAX_GALLERY_PHOTOS,
  policyFormSchema,
  presentationFormSchema,
  toAreaInput,
  toIdentityInput,
  type MyProviderDetails,
  type UpdateProviderProfileInput,
} from '@afro/common';
import { useRouter } from 'expo-router';
import { useState, type ComponentType, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Heading, Text } from '@/components/ui';
import { OfferingItem } from '../profile-edit/OfferingsScreen';
import { AddPhotos, PhotoCount, PhotoGrid } from '../profile-edit/PhotoGallery';
import { offeringHref } from '../profile-edit/profileEdit';
import {
  AreaFields,
  BioField,
  CategoryFields,
  LegalFields,
  MaxPerDayField,
  NameField,
  PolicyField,
} from '../profile-edit/ProfileFields';
import { SectionForm } from '../profile-edit/SectionForm';
import { useProfileForm } from '../profile-edit/useProfileForm';
import type { OnboardingStep } from './onboardingSteps';

interface StepProps {
  details: MyProviderDetails;
  /** Enregistre l'étape, puis passe à la suivante. */
  onSave(input: UpdateProviderProfileInput): void;
  saving: boolean;
  error?: unknown;
}

const STEP_FORMS: Record<OnboardingStep, ComponentType<StepProps>> = {
  identity: IdentityStep,
  categories: CategoriesStep,
  area: AreaStep,
  presentation: PresentationStep,
  offerings: OfferingsStep,
  availability: AvailabilityStep,
  policy: PolicyStep,
};

/** Le formulaire d'une étape. */
export function OnboardingStepForm({ step, ...props }: StepProps & { step: OnboardingStep }) {
  const Form = STEP_FORMS[step];
  return <Form {...props} />;
}

/** Le cadre d'une étape : son titre, sa phrase d'introduction, ses champs et « Continuer ». */
function StepFrame({
  step,
  children,
  ...form
}: {
  step: OnboardingStep;
  children: ReactNode;
  onSubmit(): void;
  saving: boolean;
  error?: unknown;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <SectionForm {...form} submitLabel={t('proOnboarding.continue')}>
      <View className="gap-1.5 pt-4">
        <Heading level={1}>{t(`proOnboarding.steps.${step}.title`)}</Heading>
        <Text size="sm" tone="muted">
          {t(`proOnboarding.steps.${step}.intro`)}
        </Text>
      </View>
      {children}
    </SectionForm>
  );
}

function IdentityStep({ details: { profile }, onSave, ...form }: StepProps) {
  const { fields, submit } = useProfileForm(identityFormSchema, () => identityDefaults(profile));
  return (
    <StepFrame
      step="identity"
      onSubmit={() => submit((values) => onSave(toIdentityInput(values)))}
      {...form}
    >
      <NameField {...fields} />
      <LegalFields {...fields} />
    </StepFrame>
  );
}

function CategoriesStep({ details: { profile }, onSave, ...form }: StepProps) {
  const { fields, submit } = useProfileForm(categoriesFormSchema, () =>
    categoriesDefaults(profile),
  );
  return (
    <StepFrame step="categories" onSubmit={() => submit(onSave)} {...form}>
      <CategoryFields {...fields} />
    </StepFrame>
  );
}

function AreaStep({ details: { profile }, onSave, ...form }: StepProps) {
  const { fields, submit } = useProfileForm(areaFormSchema, () => areaDefaults(profile));
  return (
    <StepFrame
      step="area"
      onSubmit={() => submit((values) => onSave(toAreaInput(values)))}
      {...form}
    >
      <AreaFields {...fields} />
    </StepFrame>
  );
}

/** Les photos s'enregistrent dès qu'on les choisit ; la présentation, avec « Continuer ». */
function PresentationStep({ details, onSave, ...form }: StepProps) {
  const [sending, setSending] = useState(false);
  const { fields, submit } = useProfileForm(presentationFormSchema, () => ({
    bio: details.profile.bio,
  }));
  return (
    <StepFrame step="presentation" onSubmit={() => submit(onSave)} disabled={sending} {...form}>
      {details.media.length > 0 ? <PhotoGrid details={details} /> : null}
      <View className="gap-2">
        <PhotoCount media={details.media} />
        <AddPhotos
          variant="outline"
          room={MAX_GALLERY_PHOTOS - details.media.length}
          onSendingChange={setSending}
        />
      </View>
      <BioField {...fields} />
    </StepFrame>
  );
}

/** Les formules s'enregistrent dans leur propre écran, ouvert par-dessus l'inscription. */
function OfferingsStep({ details, onSave, ...form }: StepProps) {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <StepFrame step="offerings" onSubmit={() => onSave({})} {...form}>
      {details.offerings.map((offering) => (
        <OfferingItem key={offering.id} offering={offering} />
      ))}
      <Button variant="outline" fullWidth onPress={() => router.push(offeringHref())}>
        {t('proEdit.addOffering')}
      </Button>
    </StepFrame>
  );
}

function AvailabilityStep({ details: { profile }, onSave, ...form }: StepProps) {
  const { t } = useTranslation();
  const { fields, submit } = useProfileForm(availabilityFormSchema, () => ({
    maxBookingsPerDay: String(profile.maxBookingsPerDay),
  }));
  return (
    <StepFrame
      step="availability"
      onSubmit={() =>
        submit((values) => onSave({ maxBookingsPerDay: Number(values.maxBookingsPerDay) }))
      }
      {...form}
    >
      <Text size="sm">{t('proOnboarding.alwaysFree')}</Text>
      <MaxPerDayField {...fields} />
    </StepFrame>
  );
}

function PolicyStep({ details: { profile }, onSave, ...form }: StepProps) {
  const { fields, submit } = useProfileForm(policyFormSchema, () => ({
    cancellationPolicy: profile.cancellationPolicy,
  }));
  return (
    <StepFrame step="policy" onSubmit={() => submit(onSave)} {...form}>
      <PolicyField {...fields} />
    </StepFrame>
  );
}
