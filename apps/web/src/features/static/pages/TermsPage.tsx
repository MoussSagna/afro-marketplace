import { Link } from 'react-router';
import { StaticPage, StaticSection, StaticSummary, LegalValue } from '../components/StaticPage';
import {
  LEGAL_INFO,
  LEGAL_UPDATED_AT,
  contactEmail,
  isLegalInfoIncomplete,
} from '../lib/legalInfo';

/*
 * Conditions générales d'utilisation. Rédigées pour une plateforme de mise en relation gratuite,
 * paiement hors plateforme (décisions de Mouss). Elles couvrent les obligations d'information des
 * plateformes (Code de la consommation, art. L111-7 et L111-7-2), le règlement européen P2B
 * (2019/1150) pour les prestataires et le règlement sur les services numériques (DSA) pour la
 * modération. À relire par un juriste avant l'ouverture (questions-ouvertes.md, n° 6).
 * À revoir quand le paiement en ligne (Stripe Connect) ou la mise en avant payante arrivent.
 */

const SECTIONS = [
  { id: 'objet', title: '1. Objet' },
  { id: 'definitions', title: '2. Définitions' },
  { id: 'role', title: '3. Le rôle de Wenzee' },
  { id: 'compte', title: '4. Inscription et compte' },
  { id: 'clients', title: '5. Les services pour les clients' },
  { id: 'devis', title: '6. Demandes, devis et réservations' },
  { id: 'annulation', title: '7. Annulation et désaccords' },
  { id: 'prestataires', title: '8. Engagements des prestataires' },
  { id: 'conduite', title: '9. Règles de bonne conduite' },
  { id: 'avis', title: '10. Les avis' },
  { id: 'moderation', title: '11. Signalements et modération' },
  { id: 'classement', title: '12. Classement des prestataires' },
  { id: 'tarifs', title: '13. Tarifs' },
  { id: 'contenus', title: '14. Vos contenus' },
  { id: 'responsabilite', title: '15. Disponibilité et responsabilité' },
  { id: 'fin', title: '16. Fermeture et suspension du compte' },
  { id: 'donnees', title: '17. Données personnelles' },
  { id: 'modifications', title: '18. Modification des conditions' },
  { id: 'droit', title: '19. Droit applicable et réclamations' },
] as const;

function title(id: (typeof SECTIONS)[number]['id']) {
  return SECTIONS.find((section) => section.id === id)!.title;
}

export function TermsPage() {
  const email = contactEmail();
  const mail = (
    <a href={`mailto:${email}`} className="text-primary underline">
      {email}
    </a>
  );
  return (
    <StaticPage
      title="Conditions générales d’utilisation"
      description="Les règles d’utilisation de Wenzee pour les clients et les prestataires."
      updatedAt={LEGAL_UPDATED_AT}
      draft={isLegalInfoIncomplete()}
    >
      <StaticSummary items={SECTIONS} />

      <StaticSection id="objet" title={title('objet')}>
        <p>
          Les présentes conditions générales d’utilisation (les « CGU ») fixent les règles
          d’utilisation du site et de l’application Wenzee (la « plateforme »), éditée par{' '}
          <LegalValue value={LEGAL_INFO.publisherName} label="nom de l’éditeur" /> (« Wenzee » ou «
          nous »), dont les coordonnées figurent dans les{' '}
          <Link to="/mentions-legales" className="text-primary underline">
            mentions légales
          </Link>
          .
        </p>
        <p>
          En créant un compte, vous acceptez ces CGU. Vous pouvez consulter la plateforme sans
          compte ; dans ce cas, seules les règles qui vous concernent s’appliquent (classement,
          contenus, responsabilité).
        </p>
      </StaticSection>

      <StaticSection id="definitions" title={title('definitions')}>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Client</strong> : une personne qui organise un événement (mariage, baptême,
            anniversaire, soirée, conférence…) et cherche des prestataires, à titre privé ou pour
            une entreprise ou une association.
          </li>
          <li>
            <strong>Prestataire</strong> : un professionnel de l’événementiel (traiteur, DJ,
            danseurs, artistes, speaker, décoration, beauté, photo, lieux…) qui présente ses
            services sur Wenzee.
          </li>
          <li>
            <strong>Utilisateur</strong> : toute personne qui utilise la plateforme, avec ou sans
            compte.
          </li>
          <li>
            <strong>Demande de devis</strong> : le message par lequel un client décrit son besoin à
            un prestataire.
          </li>
          <li>
            <strong>Devis</strong> : la proposition chiffrée envoyée par le prestataire en réponse.
          </li>
          <li>
            <strong>Réservation</strong> : l’accord conclu quand le client accepte un devis.
          </li>
          <li>
            <strong>Événement</strong> : l’espace où un client prépare son événement (date, budget,
            prestataires, invités).
          </li>
        </ul>
      </StaticSection>

      <StaticSection id="role" title={title('role')}>
        <p>
          Wenzee est une plateforme de <strong>mise en relation</strong>. Nous aidons les clients à
          trouver des prestataires, à leur demander des devis et à échanger avec eux. Nous ne
          réalisons pas les prestations, nous ne sommes pas partie aux contrats conclus entre
          clients et prestataires et nous ne garantissons ni leur bonne exécution ni la solvabilité
          des utilisateurs.
        </p>
        <p>
          Les prestataires sont des <strong>professionnels indépendants</strong> : ils fixent
          librement leurs prix et leurs conditions. Quand un client particulier réserve un
          prestataire, il bénéficie des droits que le Code de la consommation accorde aux
          consommateurs face à un professionnel. Wenzee, en revanche, n’est pas le vendeur.
        </p>
        <p>
          Pour les contenus publiés par les utilisateurs (profils, photos, avis, messages), Wenzee
          agit comme hébergeur : nous ne les vérifions pas tous avant publication, mais nous
          agissons rapidement quand un contenu illicite nous est signalé (voir l’article 11).
        </p>
      </StaticSection>

      <StaticSection id="compte" title={title('compte')}>
        <ul className="list-disc space-y-1 pl-5">
          <li>Il faut avoir au moins 18 ans pour créer un compte.</li>
          <li>
            Un compte est soit un compte <strong>client</strong>, soit un compte{' '}
            <strong>prestataire</strong>. Pour utiliser les deux, il faut deux comptes avec deux
            adresses e-mail différentes.
          </li>
          <li>
            Vous pouvez vous inscrire avec une adresse e-mail et un mot de passe, ou avec votre
            compte Google. Les informations fournies doivent être exactes et tenues à jour.
          </li>
          <li>
            Vos identifiants sont personnels : vous êtes responsable de ce qui est fait depuis votre
            compte. Prévenez-nous à {mail} si vous pensez qu’il a été utilisé par quelqu’un d’autre.
          </li>
        </ul>
      </StaticSection>

      <StaticSection id="clients" title={title('clients')}>
        <p>
          Les services pour les clients sont gratuits : recherche de prestataires par catégorie,
          ville, date, budget ou origine culturelle ; favoris ; demandes de devis ; messagerie avec
          les prestataires ; suivi des réservations ; avis ; préparation d’un événement (budget,
          prestataires envisagés, liste des invités et de leurs réponses).
        </p>
        <p>
          Quand vous ajoutez des invités à un événement, vous enregistrez des informations sur des
          personnes qui n’ont pas forcément de compte Wenzee. Ne saisissez que ce qui est utile
          (prénom, nom, et si besoin téléphone ou e-mail), et prévenez-les que vous utilisez Wenzee
          pour organiser votre événement. Ces informations ne sont visibles que par vous.
        </p>
      </StaticSection>

      <StaticSection id="devis" title={title('devis')}>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            Le client envoie une <strong>demande de devis</strong> (type d’événement, date, ville,
            nombre d’invités, budget, message). Une demande est gratuite et n’engage pas le client.
          </li>
          <li>
            Le prestataire répond par un <strong>devis</strong> ou décline la demande. Sans réponse
            sous 7 jours, la demande expire. Le devis indique le prix, ce qui est compris, sa date
            limite de validité et les conditions d’annulation ; il est rédigé sous la seule
            responsabilité du prestataire.
          </li>
          <li>
            Quand le client <strong>accepte le devis</strong>, la réservation est conclue
            directement entre le client et le prestataire, et la date est bloquée dans l’agenda du
            prestataire. Cette acceptation engage les deux parties.
          </li>
          <li>
            Le <strong>paiement</strong> (acompte, solde) se fait directement entre le client et le
            prestataire, selon les conditions du devis. Wenzee n’encaisse aucune somme et n’émet pas
            de facture pour la prestation : c’est au prestataire de le faire.
          </li>
        </ol>
      </StaticSection>

      <StaticSection id="annulation" title={title('annulation')}>
        <p>
          Les conditions d’annulation sont choisies par le prestataire (souple, modérée ou stricte)
          et affichées sur son profil et dans le devis. Elles s’appliquent entre le client et le
          prestataire.
        </p>
        <p>
          En cas de désaccord, nous vous invitons d’abord à en parler par la messagerie. Vous pouvez
          aussi nous écrire à {mail} : nous ferons de notre mieux pour aider, sans être tenus de
          trouver une solution ni de rembourser quoi que ce soit, puisque nous ne percevons pas le
          prix. Un client particulier peut recourir gratuitement au médiateur de la consommation
          choisi par le prestataire, dont celui-ci doit lui communiquer les coordonnées.
        </p>
      </StaticSection>

      <StaticSection id="prestataires" title={title('prestataires')}>
        <p>En publiant un profil, le prestataire s’engage à :</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            exercer légalement son activité (immatriculation, numéro SIRET exact) et disposer des
            assurances, autorisations et déclarations nécessaires (hygiène alimentaire, licence pour
            l’alcool, droits d’auteur et SACEM pour la musique…) ;
          </li>
          <li>
            présenter des informations sincères : identité, statut, photos de ses propres
            réalisations, formules et prix « à partir de » réalistes ;
          </li>
          <li>
            remettre aux clients particuliers, avant tout engagement, les informations exigées par
            le Code de la consommation (prix TTC, caractéristiques de la prestation, conditions
            d’annulation, coordonnées, médiateur) ;
          </li>
          <li>
            répondre aux demandes, tenir son agenda à jour et honorer les réservations acceptées.
          </li>
        </ul>
        <p>
          Chaque nouveau profil est relu par Wenzee avant d’être publié. Nous pouvons demander des
          justificatifs, refuser ou suspendre un profil qui ne respecte pas ces règles, en
          expliquant pourquoi. Une modification d’un profil déjà publié est en ligne tout de suite.
          Le badge « Pro vérifié » signifie seulement que nous avons contrôlé l’existence de
          l’entreprise à partir de son numéro SIRET : ce n’est pas une garantie sur la qualité des
          prestations.
        </p>
      </StaticSection>

      <StaticSection id="conduite" title={title('conduite')}>
        <p>Il est interdit d’utiliser Wenzee pour :</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            publier des contenus illicites, haineux, injurieux, discriminatoires ou trompeurs ;
          </li>
          <li>
            usurper l’identité d’une personne ou publier des photos dont on n’a pas les droits ;
          </li>
          <li>
            envoyer de la publicité non sollicitée ou démarcher les utilisateurs pour un autre
            service ;
          </li>
          <li>publier de faux avis, ou en acheter ou en échanger contre une contrepartie ;</li>
          <li>
            collecter les données d’autres utilisateurs, aspirer la plateforme ou perturber son
            fonctionnement.
          </li>
        </ul>
      </StaticSection>

      <StaticSection id="avis" title={title('avis')}>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Seul un client dont la réservation a eu lieu peut laisser un avis sur ce prestataire,
            une seule fois par réservation : tous les avis portent donc sur une prestation réservée
            par Wenzee.
          </li>
          <li>Aucun avis n’est rémunéré. Le prestataire peut y répondre publiquement, une fois.</li>
          <li>
            Les avis sont affichés du plus récent au plus ancien, avec leur date. Nous ne les
            modifions pas ; un avis peut être masqué s’il ne respecte pas l’article 9, après un
            signalement.
          </li>
          <li>L’auteur est présenté par son prénom et l’initiale de son nom.</li>
        </ul>
      </StaticSection>

      <StaticSection id="moderation" title={title('moderation')}>
        <p>
          Chaque profil, photo, avis et message a un bouton « Signaler ». Vous pouvez aussi écrire à{' '}
          {mail}, qui est notre point de contact unique pour les utilisateurs comme pour les
          autorités. Un signalement doit expliquer en quoi le contenu pose problème.
        </p>
        <p>
          Nous traitons les signalements avec soin et sans discrimination. Selon la gravité, nous
          pouvons masquer un avis ou un message, retirer une photo, adresser un avertissement,
          suspendre un profil ou un compte. La personne concernée est informée de la décision et de
          ses raisons, sauf si la loi l’interdit, et peut la contester en répondant à cet e-mail ou
          en écrivant à {mail}. Une suspension peut être levée si le problème est réglé.
        </p>
      </StaticSection>

      <StaticSection id="classement" title={title('classement')}>
        <p>
          Seuls les profils publiés (relus par Wenzee) apparaissent dans la recherche. Les filtres
          (catégorie, ville, date disponible, budget, note, origine culturelle) retirent les profils
          qui ne correspondent pas. Le tri par défaut, « Pertinence », classe les profils selon leur
          note moyenne, pondérée par le nombre d’avis, pour qu’un profil avec un seul avis ne passe
          pas devant un profil très bien noté par beaucoup de clients. Vous pouvez aussi trier par
          prix ou par note.
        </p>
        <p>
          Les prestataires « à la une » sur l’accueil sont choisis par les mêmes critères.{' '}
          <strong>Aucun prestataire ne paie</strong> aujourd’hui pour être mieux classé. Si une mise
          en avant payante est proposée un jour, elle sera clairement signalée comme « Sponsorisé »
          et ces CGU seront mises à jour.
        </p>
      </StaticSection>

      <StaticSection id="tarifs" title={title('tarifs')}>
        <p>
          Wenzee est gratuit pour les clients. Pendant la phase de lancement, Wenzee est aussi
          gratuit pour les prestataires. Si nous mettons en place un abonnement, une commission ou
          une mise en avant payante, les prestataires en seront informés par e-mail au moins 30
          jours avant, et pourront fermer leur compte sans frais s’ils n’acceptent pas.
        </p>
      </StaticSection>

      <StaticSection id="contenus" title={title('contenus')}>
        <p>
          Vous restez propriétaire des textes, photos et avis que vous publiez. Vous garantissez en
          avoir le droit (y compris le droit à l’image des personnes photographiées) et vous
          autorisez Wenzee, gratuitement et pour le monde entier, à les héberger, les reproduire et
          les afficher sur la plateforme, et à les adapter à l’affichage (recadrage, compression),
          tant qu’ils sont en ligne. Cette autorisation prend fin quand vous les retirez ou fermez
          votre compte, sauf pour les avis, qui restent publiés sans votre nom (voir l’article 16).
        </p>
      </StaticSection>

      <StaticSection id="responsabilite" title={title('responsabilite')}>
        <p>
          Nous faisons de notre mieux pour que la plateforme fonctionne en continu, sans pouvoir le
          garantir : elle peut être interrompue pour maintenance ou en cas de panne d’un de nos
          hébergeurs. Nous ne sommes pas responsables des prestations, des échanges entre
          utilisateurs ni des contenus qu’ils publient, sauf si, informés d’un contenu manifestement
          illicite, nous ne l’avons pas retiré rapidement. Rien dans ces CGU ne limite les droits
          que la loi vous garantit.
        </p>
      </StaticSection>

      <StaticSection id="fin" title={title('fin')}>
        <p>
          Vous pouvez supprimer votre compte à tout moment depuis « Mon compte », sauf s’il vous
          reste une réservation confirmée à venir (il faut d’abord l’honorer ou l’annuler). Vos
          informations personnelles sont alors effacées ; vos avis et messages restent visibles par
          les personnes concernées, signés « Utilisateur supprimé ».
        </p>
        <p>
          Nous pouvons suspendre ou fermer un compte qui ne respecte pas ces CGU, en informant la
          personne et en lui donnant les raisons. Pour un prestataire, une fermeture définitive est
          annoncée au moins 30 jours à l’avance, sauf manquement grave ou répété, obligation légale
          ou risque pour les utilisateurs.
        </p>
      </StaticSection>

      <StaticSection id="donnees" title={title('donnees')}>
        <p>
          Les informations que nous traitons et vos droits sont détaillés dans la{' '}
          <Link to="/confidentialite" className="text-primary underline">
            politique de confidentialité
          </Link>
          .
        </p>
      </StaticSection>

      <StaticSection id="modifications" title={title('modifications')}>
        <p>
          Nous pouvons faire évoluer ces CGU. Pour un changement important, nous vous prévenons par
          e-mail ou sur la plateforme avant qu’il ne s’applique (au moins 15 jours avant pour les
          prestataires, 30 jours s’il concerne les tarifs). Si vous n’êtes pas d’accord, vous pouvez
          fermer votre compte.
        </p>
      </StaticSection>

      <StaticSection id="droit" title={title('droit')}>
        <p>
          Ces CGU sont soumises au droit français. Pour toute réclamation sur Wenzee, écrivez-nous à{' '}
          {mail} : nous répondons sous 30 jours. Les prestataires peuvent utiliser cette même
          adresse pour toute plainte sur un refus, une suspension ou le classement de leur profil.
        </p>
        <p>
          À défaut d’accord amiable, le litige est porté devant les tribunaux compétents. Un
          consommateur peut saisir, à son choix, le tribunal de son domicile ou tout autre tribunal
          compétent selon la loi.
        </p>
      </StaticSection>
    </StaticPage>
  );
}
