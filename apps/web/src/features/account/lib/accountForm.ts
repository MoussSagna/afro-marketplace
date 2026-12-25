import type { AccountType, NotificationPrefs } from '@afro/common';
import { CalendarCheck, ListChecks, Megaphone, MessageCircle, type LucideIcon } from 'lucide-react';

export type NotificationTopic = keyof NotificationPrefs;
export type NotificationChannel = keyof NotificationPrefs['quotes'];

/**
 * Les préférences de notification, regroupées comme sur la maquette. Chaque ligne est un
 * SUJET réellement enregistré (`notificationPrefs` : quotes, messages, bookings, marketing, checklist) ;
 * la description dit ce qu'il couvre. On n'invente pas de sujet que le modèle ne connaît pas.
 */
export const NOTIFICATION_GROUPS: readonly {
  id: string;
  title: string;
  icon: LucideIcon;
  /** Un groupe pour un seul type de compte (absent : pour tous). */
  only?: AccountType;
  topics: readonly {
    key: NotificationTopic;
    label: string;
    description: string;
    /** Les canaux possibles (absent : tous). */
    channels?: readonly NotificationChannel[];
  }[];
}[] = [
  {
    id: 'messages',
    title: 'Messages',
    icon: MessageCircle,
    topics: [
      {
        key: 'messages',
        label: 'Nouveaux messages',
        description: 'Un prestataire vous écrit ou répond à votre demande.',
      },
    ],
  },
  {
    id: 'requests',
    title: 'Demandes et réservations',
    icon: CalendarCheck,
    topics: [
      {
        key: 'quotes',
        label: 'Demandes et devis',
        description: 'Demande ou devis reçu, besoins publiés et propositions.',
      },
      {
        key: 'bookings',
        label: 'Réservations et rappels',
        description: 'Confirmation, modification ou annulation, rappel avant l’événement.',
      },
    ],
  },
  {
    id: 'checklist',
    title: 'Checklist',
    icon: ListChecks,
    only: 'client',
    topics: [
      {
        key: 'checklist',
        label: 'Rappel du lundi',
        description: 'Un seul e-mail le lundi matin, avec ce qui est à faire pour vos événements.',
        channels: ['email'],
      },
    ],
  },
  {
    id: 'news',
    title: 'Actualités',
    icon: Megaphone,
    topics: [
      {
        key: 'marketing',
        label: 'Nouveautés et offres',
        description: 'Nouveautés Wenzee, offres et événements.',
      },
    ],
  },
];

/** Les canaux, dans l'ordre des colonnes. « Application » = notification de l'app (push). */
export const NOTIFICATION_CHANNELS: readonly { key: NotificationChannel; label: string }[] = [
  { key: 'email', label: 'E-mail' },
  { key: 'push', label: 'Application' },
  { key: 'sms', label: 'SMS' },
];

/**
 * Les canaux AFFICHÉS. Sur téléphone, le site montre seulement E-mail et SMS : « Application » (push) concerne
 * l'app mobile, pas le site. On ne fait que cacher la colonne : la valeur enregistrée reste dans les
 * préférences et repart telle quelle à l'enregistrement (`PATCH /me` envoie toutes les préférences).
 * À partir de 768 px, les 3 colonnes restent pour l'instant (voir agents/questions-ouvertes.md).
 */
export function visibleNotificationChannels(isPhone: boolean) {
  return isPhone ? NOTIFICATION_CHANNELS.filter((c) => c.key !== 'push') : NOTIFICATION_CHANNELS;
}

/** Un sujet absent (« checklist », comptes d'avant) : e-mail allumé, le reste coupé. */
const MISSING_TOPIC = { email: true, push: false, sms: false };
export const topicChannels = (prefs: NotificationPrefs, topic: NotificationTopic) =>
  prefs[topic] ?? MISSING_TOPIC;

/** Vrai si les deux jeux de préférences sont identiques (formulaire « modifié » ou non). */
export function samePrefs(a: NotificationPrefs, b: NotificationPrefs): boolean {
  return NOTIFICATION_GROUPS.flatMap((group) => group.topics).every((topic) =>
    NOTIFICATION_CHANNELS.every(
      ({ key }) => topicChannels(a, topic.key)[key] === topicChannels(b, topic.key)[key],
    ),
  );
}
