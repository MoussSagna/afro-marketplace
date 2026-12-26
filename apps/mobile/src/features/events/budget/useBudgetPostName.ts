import type { BudgetPost, Category } from '@afro/common';
import { useTranslation } from 'react-i18next';
import { useCategoryName } from '@/i18n/useCategoryName';

/** Le nom d'un poste dans la langue de l'app : la famille du catalogue, le nom donné par le client, ou « Autre ». */
export function useBudgetPostName(categories: readonly Category[]) {
  const { t } = useTranslation();
  const categoryName = useCategoryName();
  return (post: Pick<BudgetPost, 'groupId' | 'label'>) => {
    const group = categories.find((c) => c.id === post.groupId);
    return group ? categoryName(group) : (post.label ?? t('events.budgetTab.other'));
  };
}
