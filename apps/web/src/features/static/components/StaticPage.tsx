import { TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { usePageMeta } from '@/hooks/usePageMeta';

interface StaticPageProps {
  title: string;
  description: string;
  /** Date de dernière mise à jour, affichée sous le titre (texte libre). */
  updatedAt?: string;
  /** Texte juridique pas encore finalisé (informations de l'éditeur à compléter) : on l'affiche clairement. */
  draft?: boolean;
  children: ReactNode;
}

/** Gabarit des pages de contenu (P7) : titre, avertissement éventuel, texte lisible. */
export function StaticPage({ title, description, updatedAt, draft, children }: StaticPageProps) {
  usePageMeta(title, description);
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-12">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-semibold md:text-4xl">{title}</h1>
        {updatedAt && <p className="text-sm text-muted-foreground">Mise à jour : {updatedAt}</p>}
      </header>
      {draft && (
        <p role="note" className="flex gap-2 rounded-lg bg-warning-muted p-4 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          Texte en cours de finalisation : les informations marquées « à compléter » seront
          renseignées avant l’ouverture publique de Wenzee.
        </p>
      )}
      <div className="flex flex-col gap-4 leading-relaxed">{children}</div>
    </article>
  );
}

/** Une section titrée d'une page de contenu ; `id` en fait une ancre (sommaire). */
export function StaticSection({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={id ? `${id}-titre` : undefined}
      className="flex scroll-mt-24 flex-col gap-2"
    >
      <h2 id={id ? `${id}-titre` : undefined} className="mt-4 text-xl font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Le sommaire d'un long texte : un lien par section (ancres `#id`). */
export function StaticSummary({ items }: { items: readonly { id: string; title: string }[] }) {
  return (
    <nav aria-label="Sommaire" className="rounded-lg border bg-muted/40 p-4 text-sm">
      <p className="mb-2 font-semibold">Sommaire</p>
      <ol className="flex flex-col gap-1">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className="text-primary underline-offset-2 hover:underline">
              {item.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Une information de l'éditeur, ou « [à compléter : …] » bien visible tant qu'elle manque. */
export function LegalValue({ value, label }: { value: string | null; label: string }) {
  if (value?.trim()) return <>{value}</>;
  return (
    <mark className="rounded bg-warning-muted px-1 text-foreground">[à compléter : {label}]</mark>
  );
}
