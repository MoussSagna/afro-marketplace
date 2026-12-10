import { useLocation, useNavigate } from 'react-router';
import { useInView } from '@/hooks/useInView';
import { useIsPhone } from '@/hooks/useIsPhone';
import {
  MOBILE_PAGE_HEADER_HEIGHT,
  MobilePageHeader,
  MobilePageHeaderSpacer,
} from './MobilePageHeader';

/**
 * Pour une page simple sur téléphone (pas de visuel sous l'en-tête) : `MobilePageHeader` + sa place réservée,
 * Retour (la page précédente du site, sinon `backTo`) et le titre au centre quand le h1 sort de l'écran.
 * Renvoie `header` (à poser en haut de la page), `titleRef` (sur le h1) et `isPhone` (pour retirer le lien
 * « Retour » de la page sur téléphone : une seule commande par action).
 */
export function usePhonePageHeader({
  title,
  backTo,
  backLabel,
}: {
  title: string;
  backTo: string;
  backLabel?: string;
}) {
  const isPhone = useIsPhone();
  const navigate = useNavigate();
  const location = useLocation();
  const [titleRef, titleInView] = useInView<HTMLHeadingElement>(
    `-${MOBILE_PAGE_HEADER_HEIGHT}px 0px 0px 0px`,
  );
  const goBack = () => void (location.key === 'default' ? navigate(backTo) : navigate(-1));
  const header = isPhone ? (
    <>
      <MobilePageHeader
        title={title}
        showTitle={!titleInView}
        onBack={goBack}
        backLabel={backLabel}
      />
      <MobilePageHeaderSpacer />
    </>
  ) : null;
  return { isPhone, header, titleRef };
}
