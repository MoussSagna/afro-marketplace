import { Link } from 'react-router';
import { StaticPage, StaticSection, LegalValue } from '../components/StaticPage';
import {
  LEGAL_INFO,
  LEGAL_UPDATED_AT,
  contactEmail,
  isLegalInfoIncomplete,
} from '../lib/legalInfo';

/*
 * Mentions légales (article 6 III de la loi pour la confiance dans l'économie numérique) :
 * éditeur, directeur de la publication, hébergeurs. Les informations de l'éditeur viennent de
 * lib/legalInfo.ts. Adresses des hébergeurs vérifiées le 19/12/2026 sur leurs sites.
 */
export function LegalNoticePage() {
  const info = LEGAL_INFO;
  const email = contactEmail();
  return (
    <StaticPage
      title="Mentions légales"
      description="Éditeur, directeur de la publication, hébergeurs et contact du site Wenzee."
      updatedAt={LEGAL_UPDATED_AT}
      draft={isLegalInfoIncomplete()}
    >
      <p>
        Le site Wenzee et l’application mobile Wenzee (ensemble, la « plateforme ») sont édités dans
        les conditions suivantes.
      </p>

      <StaticSection title="Éditeur">
        <ul className="flex flex-col gap-1">
          <li>
            Éditeur : <LegalValue value={info.publisherName} label="nom ou dénomination sociale" />
          </li>
          <li>
            Statut : <LegalValue value={info.legalForm} label="forme juridique" />
          </li>
          <li>
            Adresse : <LegalValue value={info.address} label="adresse" />
          </li>
          <li>
            Immatriculation : <LegalValue value={info.registration} label="SIREN ou RCS" />
          </li>
          <li>
            TVA intracommunautaire : {info.vatNumber ?? 'non applicable (article 293 B du CGI)'}
          </li>
          <li>
            E-mail :{' '}
            <a href={`mailto:${email}`} className="text-primary underline">
              {email}
            </a>
          </li>
          <li>
            Téléphone : <LegalValue value={info.phone} label="téléphone" />
          </li>
        </ul>
      </StaticSection>

      <StaticSection title="Directeur de la publication">
        <p>
          <LegalValue value={info.publicationDirector} label="nom du directeur de la publication" />
        </p>
      </StaticSection>

      <StaticSection title="Hébergement">
        <p>Le site est hébergé par :</p>
        <p>
          <strong>Vercel Inc.</strong>, 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis —
          vercel.com.
        </p>
        <p>Les données (comptes, demandes, messages, photos) sont hébergées par :</p>
        <p>
          <strong>Supabase Pte. Ltd.</strong>, 65 Chulia Street #38-02/03, OCBC Centre, Singapour
          049513 — supabase.com. Les serveurs utilisés sont situés dans l’Union européenne.
        </p>
        <p>Les e-mails sont envoyés par :</p>
        <p>
          <strong>Brevo SAS</strong>, 17 rue Salneuve, 75017 Paris, France, RCS Paris 498 019 298 —
          brevo.com.
        </p>
      </StaticSection>

      <StaticSection title="Propriété intellectuelle">
        <p>
          La marque Wenzee, son logo, la structure du site, ses textes et ses illustrations sont
          protégés par le droit de la propriété intellectuelle. Toute reproduction sans autorisation
          écrite de l’éditeur est interdite.
        </p>
        <p>
          Les textes, photos et vidéos publiés par les prestataires et les avis publiés par les
          clients restent la propriété de leurs auteurs, qui autorisent leur affichage sur la
          plateforme dans les conditions des{' '}
          <Link to="/cgu" className="text-primary underline">
            conditions générales d’utilisation
          </Link>
          .
        </p>
      </StaticSection>

      <StaticSection title="Signaler un contenu">
        <p>
          Pour signaler un contenu illicite (profil, photo, avis, message), utilisez le bouton «
          Signaler » à côté du contenu, ou écrivez à{' '}
          <a href={`mailto:${email}`} className="text-primary underline">
            {email}
          </a>{' '}
          en précisant l’adresse de la page, le contenu concerné et la raison de votre signalement.
        </p>
      </StaticSection>

      <StaticSection title="Données personnelles">
        <p>
          Pour savoir quelles données nous traitons et comment exercer vos droits, consultez la{' '}
          <Link to="/confidentialite" className="text-primary underline">
            politique de confidentialité
          </Link>
          .
        </p>
      </StaticSection>
    </StaticPage>
  );
}
