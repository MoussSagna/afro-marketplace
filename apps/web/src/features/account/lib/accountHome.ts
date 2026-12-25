import type { AccountType } from '@afro/common';
import {
  CalendarCheck,
  CircleHelp,
  Eye,
  FileText,
  GraduationCap,
  Inbox,
  Megaphone,
  MessageSquareText,
  Star,
  Store,
  type LucideIcon,
} from 'lucide-react';
import { accountSectionsFor, type AccountSectionId } from './accountSections';

/**
 * Une ligne de l'accueil du compte (téléphone) : icône, titre, phrase, et la page qu'elle ouvre.
 * Sans `href` : « Revoir le tutoriel », qui ouvre les fenêtres par-dessus la page.
 */
interface AccountHomeRow {
  id: string;
  label: string;
  description: string;
  href?: string;
  icon: LucideIcon;
}

interface AccountHomeGroup {
  id: 'compte' | 'suivi' | 'pro' | 'aide';
  title: string;
  rows: readonly AccountHomeRow[];
}

/** La phrase sous chaque rubrique, sur l'accueil (la maquette) : ce qu'on y trouve, en quelques mots. */
const SECTION_HINTS: Record<AccountSectionId, string> = {
  informations: 'Photo, nom, e-mail, téléphone, ville',
  notifications: 'E-mail et SMS',
  securite: 'Mot de passe, connexion Google, suppression',
  preferences: 'Affichage, langue, favoris',
};

/**
 * L'adresse d'une rubrique depuis l'accueil du compte (téléphone) : TOUJOURS avec `?rubrique=`, même pour
 * « Informations personnelles ». Sans paramètre, le téléphone montre l'accueil (et l'ordinateur, la
 * première rubrique, comme avant).
 */
export function accountSectionScreenHref(id: AccountSectionId, base: string): string {
  return `${base}?rubrique=${id}`;
}

/**
 * Les cartes de l'accueil « Mon compte » sur téléphone, selon le type de compte :
 * - « Demandes et réservations » (client seulement, 19/12/2026) : le chemin direct vers « Mes demandes » (demandes
 *   envoyées, devis reçus), « Mes réservations » et « Mes avis » (23/12/2026), qui n'ont pas d'onglet dans la barre du bas. Comme l'app, où
 *   « Mes demandes » est la première ligne de « Mon compte » (question n° 80) ;
 * - « Mon espace pro » (prestataire seulement, 15/12/2026) : sa page publique (sprint T7, seulement si sa fiche est
 *   publiée : `publishedPage`), ses réservations (sprint T4), sa fiche et ses avis, qui n'ont pas d'onglet dans la
 *   barre du bas (Tableau, Demandes, Messages, Agenda, Profil) ;
 * - « Mon compte » : les rubriques du compte (sans « Préférences » pour un prestataire) ;
 * - « Aide » : les pages d'aide du site.
 * Pas de raccourcis chiffrés (Favoris, Événements…) : ils sont déjà dans la barre d'onglets du bas. Plus de carte
 * « Mon activité » (Mes réservations, Mes avis) depuis le 11/12/2026, à la demande de Mouss ;
 * « Demandes et réservations » la remplace le 19/12/2026.
 */
export function accountHomeGroups(
  accountType: AccountType,
  base: string,
  { publishedPage = false }: { publishedPage?: boolean } = {},
): AccountHomeGroup[] {
  const account: AccountHomeGroup = {
    id: 'compte',
    title: 'Mon compte',
    rows: accountSectionsFor(accountType).map((section) => ({
      id: section.id,
      label: section.label,
      description: SECTION_HINTS[section.id],
      href: accountSectionScreenHref(section.id, base),
      icon: section.icon,
    })),
  };
  const help: AccountHomeGroup = {
    id: 'aide',
    title: 'Aide',
    rows: [
      {
        id: 'tutoriel',
        label: 'Revoir le tutoriel',
        description: 'Wenzee en trois étapes',
        icon: GraduationCap,
      },
      {
        id: 'comment-ca-marche',
        label: 'Comment ça marche',
        description: 'Demander un devis, réserver',
        href: '/comment-ca-marche',
        icon: CircleHelp,
      },
      {
        id: 'faq',
        label: 'Questions fréquentes',
        description: 'Les réponses aux questions courantes',
        href: '/faq',
        icon: MessageSquareText,
      },
      {
        id: 'conditions',
        label: 'Conditions et confidentialité',
        description: 'CGU, mentions légales, données',
        href: '/cgu',
        icon: FileText,
      },
    ],
  };
  if (accountType !== 'provider') {
    const follow: AccountHomeGroup = {
      id: 'suivi',
      title: 'Demandes et réservations',
      rows: [
        {
          id: 'demandes',
          label: 'Mes demandes',
          description: 'Demandes envoyées, devis reçus',
          href: '/espace/demandes',
          icon: Inbox,
        },
        {
          id: 'reservations',
          label: 'Mes réservations',
          description: 'Les devis acceptés : à venir, passées',
          href: '/espace/reservations',
          icon: CalendarCheck,
        },
        {
          id: 'avis',
          label: 'Mes avis',
          description: 'Avis à laisser, avis déjà donnés',
          href: '/espace/avis',
          icon: Star,
        },
      ],
    };
    return [follow, account, help];
  }
  const pro: AccountHomeGroup = {
    id: 'pro',
    title: 'Mon espace pro',
    rows: [
      ...(publishedPage
        ? [
            {
              id: 'ma-page',
              label: 'Ma page publique',
              description: 'Ta fiche telle que la voient les clients',
              href: '/pro/ma-page',
              icon: Eye,
            },
          ]
        : []),
      {
        id: 'opportunites',
        label: 'Opportunités',
        description: 'Les besoins des clients près de chez toi',
        href: '/pro/opportunites',
        icon: Megaphone,
      },
      {
        id: 'reservations',
        label: 'Réservations',
        description: 'Les devis acceptés : à venir, passées',
        href: '/pro/reservations',
        icon: CalendarCheck,
      },
      {
        id: 'fiche',
        label: 'Ma fiche prestataire',
        description: 'Présentation, formules, photos, aperçu',
        href: '/pro/profil',
        icon: Store,
      },
      {
        id: 'avis',
        label: 'Avis reçus',
        description: 'Lire et répondre aux avis',
        href: '/pro/avis',
        icon: Star,
      },
    ],
  };
  return [pro, account, help];
}

/** « Particulier » ou « Prestataire » : le badge sous le nom. */
export function accountTypeLabel(accountType: AccountType): string {
  return accountType === 'provider' ? 'Prestataire' : 'Particulier';
}

/** « Paris · membre depuis mars 2025 », ou « Membre depuis mars 2025 » sans ville. */
export function cityAndMemberSince(city: string | null | undefined, since: string): string {
  const trimmed = city?.trim();
  return trimmed ? `${trimmed} · ${since.charAt(0).toLowerCase()}${since.slice(1)}` : since;
}
