import {
  ApiError,
  proposalFormSchema,
  useSendEventProposal,
  type EventProposalInput,
  type ProposalFormValues,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { Send } from 'lucide-react-native';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { BottomSheet } from '@/components/BottomSheet';
import { Button, Text } from '@/components/ui';
import { useErrorText } from '@/i18n/useErrorText';
import { useThemeColors } from '@/theme/useTheme';
import { FormAlert } from '../../auth/components/FormAlert';
import { FormInput } from '../../auth/components/FormInput';

const MESSAGE_MAX = 1000;

/** « Me proposer » : un message et, si le prestataire veut, un prix « à partir de ». Ce n'est pas un devis. */
export function ProposalFormSheet({
  needId,
  title,
  visible,
  onClose,
  onSent,
}: {
  needId: string;
  /** Le titre du besoin, rappelé en haut du panneau. */
  title: string;
  visible: boolean;
  onClose(): void;
  onSent(): void;
}) {
  const { t } = useTranslation();
  const { apiError } = useErrorText();
  const colors = useThemeColors();
  // Le formulaire est ici, pas dans le panneau : le message déjà écrit survit à une fermeture.
  const { control, handleSubmit, setError, formState } = useForm<
    ProposalFormValues,
    unknown,
    EventProposalInput
  >({
    resolver: zodResolver(proposalFormSchema),
    defaultValues: { message: '', priceFrom: '' },
  });
  const count = useWatch({ control, name: 'message' }).length;
  const send = useSendEventProposal(needId);

  const submit = handleSubmit(async (input) => {
    try {
      await send.mutateAsync(input);
      onSent();
    } catch (error) {
      // Le même code sert au client qui demande un devis : ici, c'est le prestataire qui n'est pas libre.
      const isBusy = error instanceof ApiError && error.code === 'provider_unavailable';
      setError('root', { message: isBusy ? t('opportunities.form.unavailable') : apiError(error) });
    }
  });

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t('opportunities.form.title')}
      closeLabel={t('common.close')}
    >
      <Text size="sm" tone="muted">
        {title}
      </Text>
      <FormInput
        control={control}
        name="message"
        label={t('opportunities.form.message')}
        placeholder={t('opportunities.form.messagePlaceholder')}
        multiline
        maxLength={MESSAGE_MAX}
        className="min-h-[130px]"
        textAlignVertical="top"
      />
      <Text size="xs" tone="muted">
        {t('opportunities.form.messageHint', { count, max: MESSAGE_MAX })}
      </Text>
      <FormInput
        control={control}
        name="priceFrom"
        label={t('opportunities.form.price')}
        placeholder={t('opportunities.form.optional')}
        keyboardType="decimal-pad"
      />
      <FormAlert message={formState.errors.root?.message} />
      <Button
        fullWidth
        loading={formState.isSubmitting}
        onPress={() => void submit()}
        icon={<Send size={18} color={colors['cta-foreground']} />}
      >
        {t('opportunities.form.submit')}
      </Button>
    </BottomSheet>
  );
}
