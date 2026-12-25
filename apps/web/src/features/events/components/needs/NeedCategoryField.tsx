import { categoryGroups, type Category } from '@afro/common';
import { useId, useState } from 'react';
import { groupIcon } from '@/features/search/lib/searchDraft';
import { cn } from '@/lib/utils';
import { groupOfCategory } from '../../lib/needDisplay';

const CHIP =
  'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[14.5px] font-bold outline-none focus-visible:ring-[3px] focus-visible:ring-ring';

/**
 * « Que cherches-tu ? » : la famille d'abord (sauf si on arrive de « À trouver »), puis la prestation précise.
 * Seule la prestation (une sous-catégorie) est enregistrée : c'est elle qui choisit les prestataires prévenus.
 */
export function NeedCategoryField({
  categories,
  value,
  onChange,
  initialGroupId,
  locked,
  error,
}: {
  categories: Category[];
  value: string;
  onChange(categoryId: string): void;
  initialGroupId?: string;
  /** Des prestataires ont déjà répondu : la prestation ne change plus. */
  locked: boolean;
  error?: string;
}) {
  const id = useId();
  const [groupId, setGroupId] = useState(
    () => groupOfCategory(value, categories)?.id ?? initialGroupId,
  );
  const group = categories.find((c) => c.id === groupId);
  const choices = group
    ? categories.filter((c) => c.parentId === group.id).sort((a, b) => a.order - b.order)
    : categoryGroups(categories);

  if (locked) {
    return (
      <div className="flex flex-col gap-1">
        <p className="text-[15px] font-extrabold">Ce que tu cherches</p>
        <p className="text-[15px]">{categories.find((c) => c.id === value)?.name}</p>
        <p className="text-sm text-muted-foreground">
          Des prestataires ont déjà répondu. Pour chercher autre chose, publie un nouveau besoin.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-8 items-center justify-between gap-3">
        <p id={`${id}-label`} className="text-[15px] font-extrabold">
          Que cherches-tu ?
        </p>
        {group && (
          <button
            type="button"
            className="min-h-8 text-sm font-bold text-primary hover:underline"
            onClick={() => {
              setGroupId(undefined);
              onChange('');
            }}
          >
            Autre prestation
          </button>
        )}
      </div>
      <div
        role="group"
        aria-labelledby={`${id}-label`}
        aria-describedby={error ? `${id}-error` : undefined}
        className="flex flex-wrap gap-2"
      >
        {choices.map((choice) => {
          const active = choice.id === value;
          const Icon = groupIcon(choice.slug);
          return (
            <button
              key={choice.id}
              type="button"
              aria-pressed={group ? active : undefined}
              onClick={() => (group ? onChange(choice.id) : setGroupId(choice.id))}
              className={cn(
                CHIP,
                active
                  ? 'border-[#5a2410] bg-[#5a2410] text-primary-foreground'
                  : 'bg-card hover:bg-muted',
              )}
            >
              {!group && <Icon className="size-4 text-primary" aria-hidden />}
              {choice.name}
            </button>
          );
        })}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
