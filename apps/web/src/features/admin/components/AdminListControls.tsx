import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { cn } from '@/lib/utils';

/*
 * Les commandes des listes du back-office (« Utilisateurs », « Prestataires ») : recherche, menus de filtre et de
 * tri, pages. Elles étaient recopiées dans chaque page (ménage R4, 20/12/2026).
 */

/** Le champ de recherche, loupe à gauche. Son libellé est lu par les lecteurs d'écran seulement. */
export function AdminSearchField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange(value: string): void;
  placeholder: string;
}) {
  const id = useId();
  return (
    <div className="relative w-full sm:max-w-sm sm:flex-1">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-11 bg-card pl-9"
      />
    </div>
  );
}

/** Un menu déroulant de filtre ou de tri (`<option>` en enfants). Largeur fixe à partir de 640 px. */
export function AdminSelect({
  label,
  value,
  onChange,
  className = 'sm:w-48',
  children,
}: {
  label: string;
  value: string;
  onChange(value: string): void;
  /** La largeur à partir de 640 px (par défaut `sm:w-48`). */
  className?: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div className={cn('min-w-0 flex-1 sm:flex-none', className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <NativeSelect
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 bg-card"
      >
        {children}
      </NativeSelect>
    </div>
  );
}

/** « Précédent · Page 2 sur 5 · Suivant », affiché seulement s'il y a plus d'une page. */
export function AdminPagination({
  page,
  pageCount,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  onPageChange(page: number): void;
}) {
  if (pageCount <= 1) return null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-center gap-3">
      <Button
        size="sm"
        variant="outline"
        className="h-10"
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft aria-hidden />
        Précédent
      </Button>
      <span className="text-sm">
        Page {page} sur {pageCount}
      </span>
      <Button
        size="sm"
        variant="outline"
        className="h-10"
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
      >
        Suivant
        <ChevronRight aria-hidden />
      </Button>
    </nav>
  );
}
