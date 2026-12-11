import { cn } from '@/lib/utils';

interface StickyTitleProps {
  title: string;
  /** Vrai quand le vrai titre (h1) de la page est sorti de l'écran. */
  visible: boolean;
  className?: string;
  /** Pour les tests (la fiche prestataire garde « provider-sticky-title »). */
  testId?: string;
}

/**
 * Le titre au centre de l'en-tête d'une page sur téléphone (`MobilePageHeader`), comme dans l'app mobile :
 * il n'apparaît que lorsque le h1 de la page n'est plus visible (fondu + 5 px vers le bas, 200 ms).
 *
 * Centré sur l'écran : les marges gauche et droite sont égales et laissent la place aux boutons
 * (Retour à gauche, jusqu'à deux boutons à droite). Trop long : coupé par « … ».
 * Caché aux lecteurs d'écran : le h1 reste le titre de la page.
 */
export function StickyTitle({
  title,
  visible,
  className,
  testId = 'sticky-title',
}: StickyTitleProps) {
  return (
    <p
      aria-hidden
      data-testid={testId}
      data-visible={visible}
      className={cn(
        'pointer-events-none absolute inset-x-[7.25rem] top-1/2 truncate text-center font-display text-[17px] font-semibold text-foreground transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none',
        visible ? '-translate-y-1/2 opacity-100' : 'translate-y-[calc(-50%-5px)] opacity-0',
        className,
      )}
    >
      {title}
    </p>
  );
}
