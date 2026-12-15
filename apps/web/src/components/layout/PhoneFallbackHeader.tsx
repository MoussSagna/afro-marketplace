import { useLocation, useNavigate } from 'react-router';
import { MobilePageHeader, MobilePageHeaderSpacer } from './MobilePageHeader';

/**
 * Téléphone, côté client et visiteur : la navbar n'existe plus (demande de Mouss, 10/12/2026). Une page sans
 * barre d'onglets et sans son propre en-tête (chargement, erreur, « introuvable », déconnexion…) aurait alors
 * aucun moyen de repartir : `Navbar` pose cet en-tête de secours, avec seulement « Retour », et réserve sa place.
 * Dès que la page affiche son en-tête (`MobilePageHeader`), celui-ci disparaît.
 * `home` : où revenir sans historique (l'accueil, ou le tableau de bord d'un prestataire).
 */
export function PhoneFallbackHeader({ home = '/' }: { home?: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  // Arrivé directement (lien, rechargement : `key` « default ») : l'accueil ; sinon la page précédente.
  const goBack = () => void (location.key === 'default' ? navigate(home) : navigate(-1));
  return (
    <>
      <MobilePageHeader
        title=""
        showTitle={false}
        onBack={goBack}
        registers={false}
        testId="phone-fallback-header"
      />
      <MobilePageHeaderSpacer />
    </>
  );
}
