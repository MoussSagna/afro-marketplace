import { Link } from 'react-router';
import { accountUrlFor } from '@/features/auth/lib/areaAccess';
import { useSessionStore } from '@/stores/session';
import { StaticPage, StaticSection, StaticSummary, LegalValue } from '../components/StaticPage';
import {
  LEGAL_INFO,
  LEGAL_UPDATED_AT,
  contactEmail,
  isLegalInfoIncomplete,
} from '../lib/legalInfo';
import { STATIC_PAGE_META } from '@/lib/pageMeta';

/*
 * Politique de confidentialité (RGPD, art. 13 et 14). Elle décrit ce que fait vraiment le code au
 * 24/12/2026 : Supabase (base, connexion, photos), Vercel (site), Brevo (e-mails de notification),
 * Sentry (suivi des erreurs, voir src/lib/sentry.ts),
 * Google (connexion facultative), API Géo de l'État (autocomplétion des villes), aucun outil de
 * mesure d'audience ni cookie publicitaire. À mettre à jour à chaque nouveau service ou nouvelle
 * donnée (paiement, statistiques, notifications push…).
 */

const SECTIONS = [
  { id: 'responsable', title: '1. Qui est responsable de vos données' },
  { id: 'donnees', title: '2. Les données que nous traitons' },
  { id: 'finalites', title: '3. Pourquoi, et sur quelle base' },
  { id: 'visibilite', title: '4. Qui voit vos données' },
  { id: 'prestataires-techniques', title: '5. Nos prestataires techniques' },
  { id: 'conservation', title: '6. Combien de temps' },
  { id: 'securite', title: '7. Sécurité' },
  { id: 'droits', title: '8. Vos droits' },
  { id: 'cookies', title: '9. Cookies et stockage local' },
  { id: 'mineurs', title: '10. Mineurs' },
  { id: 'evolution', title: '11. Modification de cette politique' },
] as const;

function title(id: (typeof SECTIONS)[number]['id']) {
  return SECTIONS.find((section) => section.id === id)!.title;
}

const FINALITES = [
  ['Créer et gérer votre compte, vous connecter', 'Exécution du contrat (les CGU)'],
  [
    'Mettre en relation clients et prestataires : recherche, demandes de devis, devis, réservations, messagerie, agenda',
    'Exécution du contrat',
  ],
  ['Vous aider à préparer un événement (budget, prestataires, invités)', 'Exécution du contrat'],
  [
    'Vous prévenir par e-mail d’une nouvelle demande, d’un devis ou d’une réservation',
    'Exécution du contrat ; désactivable dans « Mon compte »',
  ],
  [
    'Relire les profils prestataires et vérifier le SIRET',
    'Intérêt légitime (fiabilité de la plateforme)',
  ],
  [
    'Publier les avis et traiter les signalements',
    'Intérêt légitime et obligations légales (modération)',
  ],
  ['Repérer et corriger les pannes du site', 'Intérêt légitime (un site qui fonctionne)'],
  ['Assurer la sécurité, prévenir la fraude et les abus', 'Intérêt légitime'],
  ['Répondre aux demandes des autorités, gérer un litige', 'Obligation légale, intérêt légitime'],
] as const;

export function PrivacyPage() {
  // Un prestataire connecté gère son compte dans son espace (/pro/compte, V2-1a).
  const user = useSessionStore((state) => state.user);
  const email = contactEmail();
  const mail = (
    <a href={`mailto:${email}`} className="text-primary underline">
      {email}
    </a>
  );
  const account = (
    <Link to={user ? accountUrlFor(user) : '/espace/compte'} className="text-primary underline">
      Mon compte
    </Link>
  );
  return (
    <StaticPage
      {...STATIC_PAGE_META['/confidentialite']}
      updatedAt={LEGAL_UPDATED_AT}
      draft={isLegalInfoIncomplete()}
    >
      <p>
        Cette politique explique, simplement, ce que Wenzee fait de vos données personnelles quand
        vous utilisez le site ou l’application. Nous ne vendons jamais vos données et n’en faisons
        pas de publicité ciblée.
      </p>
      <StaticSummary items={SECTIONS} />

      <StaticSection id="responsable" title={title('responsable')}>
        <p>
          Le responsable du traitement est{' '}
          <LegalValue value={LEGAL_INFO.publisherName} label="nom de l’éditeur" />,{' '}
          <LegalValue value={LEGAL_INFO.address} label="adresse" />. Pour toute question sur vos
          données : {mail}.
        </p>
      </StaticSection>

      <StaticSection id="donnees" title={title('donnees')}>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Compte</strong> : prénom, nom, adresse e-mail, mot de passe (enregistré sous
            forme chiffrée, que nous ne pouvons pas lire), téléphone et photo (facultatifs), type de
            compte, choix de notifications. Si vous vous connectez avec Google : vos prénom, nom,
            adresse e-mail et photo de profil Google.
          </li>
          <li>
            <strong>Profil prestataire</strong> : nom commercial, statut, numéro SIRET, ville et
            zone d’intervention, présentation, catégories, photos, formules et prix, agenda et
            disponibilités, conditions d’annulation.
          </li>
          <li>
            <strong>Demandes, devis et réservations</strong> : type d’événement, date, ville, nombre
            d’invités, fourchette de budget, messages échangés, devis, statut des réservations.
          </li>
          <li>
            <strong>Événements</strong> : nom, type, date, lieu, budget (le montant exact reste
            privé), prestataires envisagés, et la liste des invités : prénom, nom, et si vous les
            indiquez, téléphone, e-mail et réponse à l’invitation.
          </li>
          <li>
            <strong>Avis, favoris et signalements</strong> : notes et commentaires, prestataires
            enregistrés, signalements envoyés et décisions de modération.
          </li>
          <li>
            <strong>Données techniques</strong> : adresse IP, type de navigateur, date et heure des
            connexions, enregistrés par nos hébergeurs pour la sécurité.
          </li>
          <li>
            <strong>Pannes du site</strong> : quand une page plante, un rapport technique (message
            d’erreur, pages parcourues, type de navigateur, pays), sans votre nom, votre e-mail,
            votre adresse IP ni ce que vous avez écrit.
          </li>
        </ul>
        <p>
          <strong>Les invités d’un événement</strong> sont ajoutés par l’organisateur, sans avoir
          forcément de compte Wenzee. Leurs informations ne sont visibles que par l’organisateur et
          sont effacées avec l’événement. Un invité peut demander à l’organisateur, ou à nous, de
          supprimer ses informations.
        </p>
      </StaticSection>

      <StaticSection id="finalites" title={title('finalites')}>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b">
                <th scope="col" className="py-2 pr-4 font-semibold">
                  Ce que nous faisons
                </th>
                <th scope="col" className="py-2 font-semibold">
                  Base légale
                </th>
              </tr>
            </thead>
            <tbody>
              {FINALITES.map(([purpose, basis]) => (
                <tr key={purpose} className="border-b align-top">
                  <td className="py-2 pr-4">{purpose}</td>
                  <td className="py-2">{basis}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </StaticSection>

      <StaticSection id="visibilite" title={title('visibilite')}>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Tout le monde</strong> voit les profils publiés des prestataires (sans le SIRET)
            et les avis, signés du prénom et de l’initiale du nom de leur auteur.
          </li>
          <li>
            <strong>Un prestataire</strong> voit les demandes qu’il reçoit (date, ville, budget,
            message) et le prénom suivi de l’initiale du nom du client. Il ne voit jamais son e-mail
            ni son téléphone, ni le budget exact de l’événement.
          </li>
          <li>
            <strong>L’équipe Wenzee</strong> accède aux comptes et aux contenus seulement quand
            c’est nécessaire : relecture des profils, traitement d’un signalement, aide demandée par
            un utilisateur.
          </li>
          <li>
            <strong>Les autorités</strong>, uniquement sur demande légale.
          </li>
        </ul>
      </StaticSection>

      <StaticSection id="prestataires-techniques" title={title('prestataires-techniques')}>
        <p>
          Nous faisons appel à des sous-traitants, qui traitent les données pour nous seulement :
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Supabase</strong> (base de données, connexion, photos, envoi automatique) —
            serveurs dans l’Union européenne.
          </li>
          <li>
            <strong>Vercel</strong> (hébergement du site) — entreprise américaine ; elle peut
            traiter les données techniques de connexion aux États-Unis.
          </li>
          <li>
            <strong>Brevo</strong> (envoi des e-mails) — entreprise française, serveurs dans l’Union
            européenne.
          </li>
          <li>
            <strong>Sentry</strong> (rapports de panne) — entreprise américaine, rapports conservés
            en Allemagne.
          </li>
        </ul>
        <p>
          Quand des données sortent de l’Union européenne, le transfert est encadré par le cadre de
          protection des données UE–États-Unis ou par les clauses contractuelles types de la
          Commission européenne.
        </p>
        <p>
          <strong>Google</strong> n’intervient que si vous choisissez « Continuer avec Google » :
          Google traite alors vos données selon sa propre politique de confidentialité. Quand vous
          tapez une ville, le site interroge l’<strong>API Géo de l’État</strong> (geo.api.gouv.fr)
          avec les lettres saisies, sans aucune information sur vous.
        </p>
      </StaticSection>

      <StaticSection id="conservation" title={title('conservation')}>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Compte</strong> : tant qu’il est ouvert. Un compte inactif pendant 3 ans peut
            être supprimé, après un e-mail de prévenance.
          </li>
          <li>
            <strong>Compte supprimé</strong> : vos informations personnelles (nom, e-mail,
            téléphone, photo, présentation, SIRET, photos du profil) sont effacées tout de suite.
            Vos avis et messages restent visibles des personnes concernées, signés « Utilisateur
            supprimé ». Vos notifications sont effacées.
          </li>
          <li>
            <strong>Événement supprimé</strong> : il reste restaurable 30 jours, puis il est
            définitivement effacé avec sa liste d’invités.
          </li>
          <li>
            <strong>Demandes, devis, réservations et messages</strong> : tant que le compte est
            ouvert, puis jusqu’à 5 ans en archive, seulement en cas de litige.
          </li>
          <li>
            <strong>Signalements et décisions de modération</strong> : 5 ans au plus.
          </li>
          <li>
            <strong>Données techniques de connexion</strong> : 1 an au plus.
          </li>
          <li>
            <strong>Rapports de panne</strong> : 90 jours au plus.
          </li>
        </ul>
      </StaticSection>

      <StaticSection id="securite" title={title('securite')}>
        <p>
          Les échanges sont chiffrés (HTTPS), les mots de passe ne sont jamais stockés en clair, et
          des règles d’accès strictes en base font que chacun ne lit que ce qui le concerne. Les
          accès de l’équipe sont limités et nominatifs.
        </p>
      </StaticSection>

      <StaticSection id="droits" title={title('droits')}>
        <p>
          Vous pouvez à tout moment accéder à vos données, les corriger ou les faire effacer, vous
          opposer à un traitement ou en demander la limitation, et récupérer vos données dans un
          format lisible (portabilité). Vous pouvez aussi nous dire ce que nous devons faire de vos
          données après votre décès.
        </p>
        <p>
          Le plus simple : {account}, pour consulter et corriger vos informations, choisir vos
          e-mails et supprimer votre compte. Pour le reste, écrivez à {mail}. Nous répondons sous un
          mois et pouvons vous demander de prouver votre identité.
        </p>
        <p>
          Si vous pensez que vos droits ne sont pas respectés, vous pouvez saisir la CNIL (cnil.fr,
          3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07).
        </p>
      </StaticSection>

      <StaticSection id="cookies" title={title('cookies')}>
        <p>
          Wenzee n’utilise <strong>aucun cookie publicitaire ni outil de mesure d’audience</strong>.
          Le site garde seulement, dans votre navigateur, ce qui est nécessaire à son fonctionnement
          : votre session de connexion, vos favoris avant connexion et quelques choix d’affichage
          (vue liste ou carte, menu réduit). Ces informations sont exemptées de consentement et vous
          pouvez les effacer depuis les réglages de votre navigateur. Si nous ajoutons un jour des
          statistiques de visite, nous vous demanderons votre accord quand la loi l’exige.
        </p>
      </StaticSection>

      <StaticSection id="mineurs" title={title('mineurs')}>
        <p>
          Wenzee est réservé aux personnes majeures. Si vous apprenez qu’un mineur a créé un compte,
          écrivez-nous à {mail} : nous le supprimerons.
        </p>
      </StaticSection>

      <StaticSection id="evolution" title={title('evolution')}>
        <p>
          Nous mettrons cette politique à jour si nous changeons notre façon de traiter vos données
          (par exemple avec le paiement en ligne). La date de mise à jour est indiquée en haut de la
          page, et nous vous prévenons en cas de changement important.
        </p>
      </StaticSection>
    </StaticPage>
  );
}
