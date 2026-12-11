import type { User } from '@afro/common';
import { ArrowLeft } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { SpaceBanner } from '@/components/layout/SpaceBanner';
import { useIsPhone } from '@/hooks/useIsPhone';
import { usePageMeta } from '@/hooks/usePageMeta';
import { accountUrlFor } from '@/features/auth/lib/areaAccess';
import { useSessionStore } from '@/stores/session';
import { AccountHome } from '../components/AccountHome';
import { AccountNavigation } from '../components/AccountNavigation';
import { AccountPreferences } from '../components/AccountPreferences';
import { NotificationSettings } from '../components/NotificationSettings';
import { PersonalInformation } from '../components/PersonalInformation';
import { SecuritySettings } from '../components/SecuritySettings';
import {
  accountSectionFrom,
  accountSectionsFor,
  ACCOUNT_SECTIONS,
  type AccountSection,
  type AccountSectionId,
} from '../lib/accountSections';

/**
 * C8 « Mon compte » : bannière, menu des rubriques (colonne à gauche sur ordinateur, pastilles
 * défilantes en dessous de 1024 px), puis la rubrique choisie (`?rubrique=`, « Informations
 * personnelles » par défaut). Chaque rubrique enregistre ses propres champs.
 * V2-1a : la même page sert aux deux espaces (`/espace/compte` et `/pro/compte`) ; un prestataire n'a pas
 * la rubrique « Préférences ».
 *
 * Sur TÉLÉPHONE (moins de 768 px), comme l'app : sans `?rubrique=`, l'accueil du compte (`AccountHome`) ;
 * avec, la rubrique en plein écran, sous un en-tête « ← titre » qui ramène à l'accueil. À partir de 768 px,
 * rien ne change : bannière, menu des rubriques et rubrique (« Informations personnelles » par défaut).
 */
export function AccountPage() {
  const user = useSessionStore((state) => state.user);
  const [params] = useSearchParams();
  const isPhone = useIsPhone();
  const sections = user ? accountSectionsFor(user.accountType) : ACCOUNT_SECTIONS;
  const section = accountSectionFrom(params.get('rubrique'), sections);
  const phoneHome = isPhone && !params.get('rubrique');
  usePageMeta(
    section.id === 'informations' || phoneHome ? 'Mon compte' : `${section.title} · Mon compte`,
  );
  // <RequireAuth> garantit un utilisateur ; ce cas ne se produit qu'à la déconnexion.
  if (!user) return null;
  const base = accountUrlFor(user);

  if (phoneHome) return <AccountHome user={user} base={base} />;
  if (isPhone) return <AccountSectionScreen section={section} user={user} base={base} />;

  return (
    <div className="flex flex-col gap-6 lg:gap-7">
      <SpaceBanner
        as="h1"
        title="Mon compte"
        description="Gérez vos informations personnelles, vos préférences et la sécurité de votre compte."
        image="/images/categories/decoration.webp"
        imagePosition="50% 40%"
        testId="account-banner"
      />

      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[330px_minmax(0,1fr)] lg:items-start lg:gap-12">
        <AccountNavigation active={section.id} sections={sections} base={base} />

        <section
          key={section.id}
          aria-labelledby="account-section-title"
          className="flex min-w-0 animate-in flex-col gap-5 duration-300 fade-in motion-reduce:animate-none"
        >
          <header className="flex flex-col gap-1">
            <h2
              id="account-section-title"
              className="font-display text-2xl font-semibold sm:text-[28px] lg:text-[32px]"
            >
              {section.title}
            </h2>
            <p className="text-base text-muted-foreground sm:text-[17px]">{section.description}</p>
          </header>
          <SectionContent id={section.id} user={user} />
        </section>
      </div>
    </div>
  );
}

/**
 * Téléphone : une rubrique en plein écran, comme un écran de l'app. En-tête : flèche de retour à gauche
 * (vers l'accueil du compte), titre au centre ; puis le contenu habituel de la rubrique.
 */
function AccountSectionScreen({
  section,
  user,
  base,
}: {
  section: AccountSection;
  user: User;
  base: string;
}) {
  return (
    <section
      key={section.id}
      data-testid="account-section-screen"
      aria-labelledby="account-section-title"
      className="flex min-w-0 animate-in flex-col gap-4 duration-300 fade-in motion-reduce:animate-none"
    >
      <header className="-mx-1 grid grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-2">
        <Link
          to={base}
          aria-label="Retour à Mon compte"
          className="flex size-11 items-center justify-center rounded-full text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <ArrowLeft className="size-6" strokeWidth={2.2} aria-hidden />
        </Link>
        <h1
          id="account-section-title"
          className="truncate text-center font-sans text-lg font-extrabold"
        >
          {section.title}
        </h1>
        <span aria-hidden />
      </header>
      <p className="px-1 text-[15px] text-muted-foreground">{section.description}</p>
      <SectionContent id={section.id} user={user} />
    </section>
  );
}

function SectionContent({ id, user }: { id: AccountSectionId; user: User }) {
  switch (id) {
    case 'informations':
      return <PersonalInformation user={user} />;
    case 'notifications':
      return <NotificationSettings user={user} />;
    case 'securite':
      return <SecuritySettings user={user} />;
    case 'preferences':
      return <AccountPreferences />;
  }
}
