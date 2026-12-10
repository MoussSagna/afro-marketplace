import type { AccountType } from '@afro/common';
import {
  CalendarCheck,
  CircleHelp,
  FileText,
  MessageSquareText,
  Star,
  type LucideIcon,
} from 'lucide-react';
import { accountSectionsFor, type AccountSectionId } from './accountSections';

/** Une ligne de l'accueil du compte (téléphone) : icône, titre, phrase, et la page qu'elle ouvre. */
export interface AccountHomeRow {
  id: string;
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
}

export interface AccountHomeGroup {
  id: 'compte' | 'activite' | 'aide';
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
 * - « Mon compte » : les rubriques du compte (sans « Préférences » pour un prestataire) ;
 * - « Mon activité » : client seulement (réservations, avis) ;
 * - « Aide » : les pages d'aide du site.
 * Pas de raccourcis chiffrés (Favoris, Événements…) : ils sont déjà dans la barre d'onglets du bas.
 */
export function accountHomeGroups(accountType: AccountType, base: string): AccountHomeGroup[] {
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
  const activity: AccountHomeGroup = {
    id: 'activite',
    title: 'Mon activité',
    rows: [
      {
        id: 'reservations',
        label: 'Mes réservations',
        description: 'À venir et passées',
        href: '/espace/reservations',
        icon: CalendarCheck,
      },
      {
        // Pas encore de page « Mes avis » : on laisse un avis depuis une réservation passée.
        id: 'avis',
        label: 'Mes avis',
        description: 'Noter une prestation terminée',
        href: '/espace/reservations',
        icon: Star,
      },
    ],
  };
  const help: AccountHomeGroup = {
    id: 'aide',
    title: 'Aide',
    rows: [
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
  return accountType === 'client' ? [account, activity, help] : [account, help];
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
