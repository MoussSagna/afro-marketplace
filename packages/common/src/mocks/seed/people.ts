import type { AccountType, DemoAccount } from '../../types';

/*
 * Les personnes qui n'ont PAS de profil prestataire (les propriétaires des profils sont décrits
 * dans providers.ts) : les clients, l'admin, et Khadija, une prestataire qui vient de s'inscrire.
 * V2-1a : chaque compte est client OU prestataire, jamais les deux.
 */

export interface SeedPerson {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  accountType: AccountType;
  isAdmin: boolean;
}

export const DEMO_CLIENT_ID = 'user-aissatou';
/** Mamadou tient « Saveurs de Dakar » (compte prestataire). */
export const DEMO_PROVIDER_ID = 'user-saveurs-de-dakar';
export const DEMO_ADMIN_ID = 'user-admin';
/** Khadija vient de créer son compte prestataire : son profil n'existe pas encore (onboarding). */
export const DEMO_NEW_PROVIDER_ID = 'user-khadija';

export const seedPeople: SeedPerson[] = [
  {
    id: DEMO_CLIENT_ID,
    firstName: 'Aïssatou',
    lastName: 'Ndiaye',
    email: 'aissatou.ndiaye@example.com',
    phone: '06 12 34 56 78',
    accountType: 'client',
    isAdmin: false,
  },
  {
    id: DEMO_ADMIN_ID,
    firstName: 'Nadia',
    lastName: 'Admin',
    email: 'admin@example.com',
    accountType: 'client',
    isAdmin: true,
  },
  // Autres clients : auteurs des demandes et des avis passés.
  {
    id: 'user-ibrahim',
    firstName: 'Ibrahim',
    lastName: 'Koné',
    email: 'ibrahim.kone@example.com',
    accountType: 'client',
    isAdmin: false,
  },
  {
    id: 'user-grace',
    firstName: 'Grace',
    lastName: 'Mukendi',
    email: 'grace.mukendi@example.com',
    accountType: 'client',
    isAdmin: false,
  },
  {
    id: 'user-sophie',
    firstName: 'Sophie',
    lastName: 'Martin',
    email: 'sophie.martin@example.com',
    accountType: 'client',
    isAdmin: false,
  },
  {
    id: 'user-kevin',
    firstName: 'Kévin',
    lastName: 'Jean-Louis',
    email: 'kevin.jl@example.com',
    accountType: 'client',
    isAdmin: false,
  },
  {
    id: 'user-mariam',
    firstName: 'Mariam',
    lastName: 'Touré',
    email: 'mariam.toure@example.com',
    accountType: 'client',
    isAdmin: false,
  },
  {
    id: 'user-yannick',
    firstName: 'Yannick',
    lastName: 'Essomba',
    email: 'yannick.essomba@example.com',
    accountType: 'client',
    isAdmin: false,
  },
  {
    id: 'user-claire',
    firstName: 'Claire',
    lastName: 'Dubois',
    email: 'claire.dubois@example.com',
    accountType: 'client',
    isAdmin: false,
  },
  {
    id: 'user-moussa',
    firstName: 'Moussa',
    lastName: 'Diop',
    email: 'moussa.diop@example.com',
    accountType: 'client',
    isAdmin: false,
  },
  {
    id: DEMO_NEW_PROVIDER_ID,
    firstName: 'Khadija',
    lastName: 'Sow',
    email: 'khadija.sow@example.com',
    accountType: 'provider',
    isAdmin: false,
  },
];

/**
 * Le mot de passe de TOUS les comptes du jeu de démo (connexion par email, lot M5).
 * Ex. : aissatou.ndiaye@example.com / Wenzee2026. Défini dans schemas/auth.ts, car le
 * client Supabase s'en sert aussi (connexion de démo sur staging).
 */
export { DEMO_PASSWORD } from '../../schemas/auth';

/** Les comptes proposés sur la page de connexion de démo (lot 2). */
export const seedDemoAccounts: DemoAccount[] = [
  {
    userId: DEMO_CLIENT_ID,
    label: 'Aïssatou, cliente',
    description:
      'Prépare son mariage : des demandes en cours, une réservation confirmée, un avis à laisser.',
    accountType: 'client',
    isAdmin: false,
  },
  {
    userId: DEMO_PROVIDER_ID,
    label: 'Saveurs de Dakar, prestataire',
    description: 'Mamadou, traiteur : des demandes à traiter, des devis envoyés, un agenda.',
    accountType: 'provider',
    isAdmin: false,
  },
  {
    userId: DEMO_ADMIN_ID,
    label: 'Admin',
    description: 'Nadia, modératrice : des profils à valider et des signalements à traiter.',
    accountType: 'client',
    isAdmin: true,
  },
  {
    userId: DEMO_NEW_PROVIDER_ID,
    label: 'Khadija, nouvelle prestataire',
    description: 'Vient de créer son compte prestataire : son profil est à remplir (onboarding).',
    accountType: 'provider',
    isAdmin: false,
  },
];
