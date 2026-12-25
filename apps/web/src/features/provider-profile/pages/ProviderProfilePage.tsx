import { MOBILE_PAGE_HEADER_HEIGHT } from '@/components/layout/MobilePageHeader';
import { useInView } from '@/hooks/useInView';
import {
  ApiError,
  describeCancellationPolicy,
  CANCELLATION_POLICIES,
  formatPrice,
  LEGAL_TYPE_LABELS,
  languageLabel,
  useCategories,
  useCulturalOrigins,
  useMyProviderProfile,
  useProvider,
} from '@afro/common';
import {
  Clock,
  Eye,
  Pencil,
  Globe2,
  Languages,
  MapPin,
  PackageOpen,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { NotFoundPage } from '@/app/NotFoundPage';
import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useIsPhone } from '@/hooks/useIsPhone';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useHideMobileTabBar } from '@/stores/mobileTabBar';
import { buildProviderJsonLd } from '@/lib/seo';
import { siteUrl } from '@/lib/siteUrl';
import { PRO_HOME } from '@/features/auth/lib/areaAccess';
import { useSessionStore } from '@/stores/session';
import { AboutSection, type AboutFact, type AboutTag } from '../components/AboutSection';
import { AvailabilityCalendar } from '../components/AvailabilityCalendar';
import { AddToEventButton } from '@/features/events/components/AddToEventButton';
import { EVENT_SEARCH_PARAM, withEventContext } from '@/features/events/lib/eventSearch';
import { ContactPanel } from '../components/ContactPanel';
import { Gallery } from '../components/Gallery';
import { OfferingList } from '../components/OfferingList';
import { PhotoLightbox } from '../components/PhotoLightbox';
import { ProfileCover } from '../components/ProfileCover';
import { ProfileTabs } from '../components/ProfileTabs';
import { ProviderIdentity } from '../components/ProviderIdentity';
import { ProviderMobileFooter } from '../components/ProviderMobileFooter';
import { ProviderMobileHeader } from '../components/ProviderMobileHeader';
import { PublicPageShareSheet } from '../components/PublicPageShareSheet';
import { ReviewList } from '../components/ReviewList';
import { categoryIcon } from '../lib/categoryIcon';
import { formatResponseTime, maxGuestsOf } from '../lib/profileDisplay';
import type { ProfileTab } from '../lib/profileTabs';
import { shareProvider } from '../lib/shareProvider';

/**
 * P5 : la page publique d'un prestataire, pensée comme une vitrine.
 *
 * De haut en bas : la couverture sur toute la largeur de l'écran (sous la navbar transparente), avec
 * l'identité du prestataire posée dessus ; puis 4 onglets (Présentation, Prestations, Galerie, Avis)
 * dont le contenu se remplace sur place, et le panneau de contact, à droite sur ordinateur, présent
 * quel que soit l'onglet.
 *
 * Téléphone (moins de 768 px), comme dans l'app mobile : pas de navbar, mais un en-tête fixe (Retour, Partager,
 * Favoris ; le nom au centre dès que le h1 sort de l'écran) et un pied fixe (prix, « Demander un devis »).
 * Tablette et ordinateur : inchangés.
 *
 * Comptes séparés (V2-1a) : un prestataire connecté ne voit que SA page, en aperçu (ni favoris, ni demande de
 * devis, ni « Ajouter à un événement ») ; la page d'un autre prestataire le renvoie à son tableau de bord.
 */
export function ProviderProfilePage({
  slug: slugProp,
  embedded = false,
  notice,
}: {
  /** La fiche à montrer (par défaut, celle de l'adresse `/prestataires/:slug`). */
  slug?: string;
  /**
   * Dans l'espace pro (« Ma page publique », `/pro/ma-page`, 15/12/2026) : couverture moins haute, pas d'en-tête
   * de téléphone (la barre d'onglets pro est là), et à droite le bouton « Demander un devis » désactivé.
   */
  embedded?: boolean;
  /** Sous les onglets, sur téléphone en mode `embedded` : le conseil « Visible seulement par toi » (sprint T7). */
  notice?: ReactNode;
} = {}) {
  const params = useParams();
  const slug = slugProp ?? params.slug ?? '';
  const isProvider = useSessionStore((state) => state.user?.accountType === 'provider');
  const mine = useMyProviderProfile({ enabled: isProvider });
  const provider = useProvider(slug);
  const categories = useCategories();
  const origins = useCulturalOrigins();
  // Après « Publier mon avis » (C6) ou avec `?onglet=avis` (comparateur de devis), on arrive sur l'onglet Avis.
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const reviewPublished = (location.state as { reviewPublished?: boolean } | null)?.reviewPublished;
  const [tab, setTab] = useState<ProfileTab>(
    reviewPublished || searchParams.get('onglet') === 'avis' ? 'avis' : 'presentation',
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const navigate = useNavigate();
  const isPhone = useIsPhone();
  // « Ma page publique » sur téléphone (sprint T7, 17/12/2026) : la page exactement comme le client la voit (en-tête
  // à boutons ronds, couverture haute, pied avec le prix), avec « Aperçu · vue client », Partager en panneau du bas
  // et « Modifier ma fiche » à la place de « Demander un devis » ; la barre d'onglets pro est cachée.
  const phonePreview = embedded && isPhone;
  useHideMobileTabBar(phonePreview);
  const [shareOpen, setShareOpen] = useState(false);
  // Le h1 passé sous l'en-tête fixe du téléphone compte comme sorti de l'écran.
  const [titleRef, titleInView] = useInView<HTMLHeadingElement>(
    `-${MOBILE_PAGE_HEADER_HEIGHT}px 0px 0px 0px`,
  );
  const profile = provider.data?.profile;

  usePageMeta(
    embedded ? 'Ma page publique' : profile && `${profile.displayName}, ${profile.city}`,
    profile?.bio.slice(0, 160),
    // Aperçu de partage (WhatsApp…) : la couverture, sinon la première photo.
    { image: profile?.coverUrl ?? provider.data?.media.find((m) => m.type === 'image')?.url },
  );

  if (!embedded && isProvider && !mine.isPending && mine.data?.profile.slug !== slug) {
    return <Navigate to={PRO_HOME} replace />;
  }
  const preview = isProvider || embedded;

  if (provider.isPending || (isProvider && mine.isPending)) {
    return (
      <div className="flex flex-col gap-6 pb-12" role="status" aria-label="Chargement">
        <Skeleton className="h-[420px] w-full rounded-none sm:h-[500px]" />
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 lg:px-6">
          <Skeleton className="h-14 w-full max-w-[820px] rounded-full" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }
  if (provider.isError) {
    if (provider.error instanceof ApiError && provider.error.status === 404)
      return <NotFoundPage />;
    return (
      <p role="alert" className="mx-auto my-12 max-w-xl rounded-lg bg-red-50 p-4 text-destructive">
        Impossible de charger ce profil. Réessaie dans un instant.
      </p>
    );
  }

  const { offerings, media } = provider.data;
  const p = provider.data.profile;
  const images = media.filter((m) => m.type === 'image');
  const providerCategories = p.categoryIds
    .map((id) => categories.data?.find((c) => c.id === id))
    .filter((c) => c !== undefined);
  const group = categories.data?.find((c) => c.id === providerCategories[0]?.parentId);
  const originNames = p.culturalOriginIds
    .map((id) => origins.data?.find((o) => o.id === id)?.name)
    .filter((name) => name !== undefined);
  // Ouverte depuis un événement (`?evenement=`) : la demande part pour cet événement (rien à ressaisir).
  const requestUrl = withEventContext(
    `/prestataires/${p.slug}/demande`,
    searchParams.get(EVENT_SEARCH_PARAM) ?? undefined,
  );
  const jsonLd = buildProviderJsonLd(siteUrl(), {
    ...p,
    categoryNames: providerCategories.map((c) => c.name),
  });
  const cancellationLabel = CANCELLATION_POLICIES[p.cancellationPolicy].label;
  const responseTime =
    p.responseTimeHours === undefined ? undefined : formatResponseTime(p.responseTimeHours);
  const CategoryIcon = categoryIcon(providerCategories[0]);

  // Présentation : seulement ce que le profil renseigne (rien d'inventé).
  const maxGuests = maxGuestsOf(offerings);
  const tags: AboutTag[] = [
    ...providerCategories.map((category) => ({ icon: CategoryIcon, label: category.name })),
    ...originNames.map((name) => ({ icon: Globe2, label: name })),
    ...(p.languages.length > 0
      ? [{ icon: Languages, label: p.languages.map(languageLabel).join(', ') }]
      : []),
  ];
  const facts: AboutFact[] = [
    ...(maxGuests
      ? [{ icon: Users, title: 'Capacité', value: `Jusqu’à ${maxGuests} invités` }]
      : []),
    {
      icon: MapPin,
      title: 'Localisation',
      value: `${p.city} · jusqu’à ${p.travelRadiusKm} km`,
    },
    ...(responseTime
      ? [{ icon: Clock, title: 'Réponse', value: `En ${responseTime} en moyenne` }]
      : []),
    { icon: ShieldCheck, title: 'Annulation', value: cancellationLabel },
  ];

  const panels: Record<ProfileTab, ReactNode> = {
    presentation: (
      <AboutSection
        providerName={p.displayName}
        bio={p.bio}
        legalTypeLabel={LEGAL_TYPE_LABELS[p.legalType]}
        tags={tags}
        facts={facts}
      >
        {/* Informations pratiques : disponibilités et conditions d'annulation. */}
        <div className="grid items-start gap-4 @2xl:grid-cols-2">
          <AvailabilityCalendar providerId={p.id} />
          <section aria-labelledby="cancellation-title" className="rounded-xl border bg-card p-5">
            <h2 id="cancellation-title" className="mb-2 font-display text-xl font-semibold">
              Annulation : {cancellationLabel.toLowerCase()}
            </h2>
            <ul className="list-disc pl-5 text-sm text-muted-foreground">
              {describeCancellationPolicy(p.cancellationPolicy).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        </div>
      </AboutSection>
    ),
    prestations:
      offerings.length > 0 ? (
        <OfferingList offerings={offerings} icon={CategoryIcon} />
      ) : (
        <EmptyState
          icon={PackageOpen}
          title="Pas encore de prestation"
          description="Envoyez une demande : le prestataire vous répond avec une offre adaptée."
        />
      ),
    galerie: <Gallery images={images} providerName={p.displayName} onOpen={setLightboxIndex} />,
    avis: (
      <ReviewList providerId={p.id} ratingAverage={p.ratingAverage} ratingCount={p.ratingCount} />
    ),
  };

  // Retour : la page précédente ; arrivé directement sur la fiche (lien partagé, `key` « default »), l'accueil
  // (en aperçu : « Mon profil » ; « Ma page publique » : l'onglet Profil, `/pro/compte`).
  const fallback = embedded ? '/pro/compte' : preview ? '/pro/profil' : '/';
  const goBack = () => void (location.key === 'default' ? navigate(fallback) : navigate(-1));
  const publicUrl = `${window.location.origin}/prestataires/${p.slug}`;

  return (
    <article className="pb-16 lg:pb-24">
      {(!embedded || phonePreview) && (
        <ProviderMobileHeader
          providerId={p.id}
          providerName={p.displayName}
          showTitle={!titleInView}
          onBack={goBack}
          onShare={() => (phonePreview ? setShareOpen(true) : void shareProvider(p.displayName))}
          preview={preview}
          previewBadge={phonePreview}
        />
      )}
      {phonePreview && (
        <PublicPageShareSheet
          open={shareOpen}
          onOpenChange={setShareOpen}
          url={publicUrl}
          providerName={p.displayName}
        />
      )}

      {/* Données structurées pour Google (note, ville, prix). « < » échappé : pas d'injection. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replaceAll('<', '\\u003c') }}
      />

      <ProfileCover
        imageUrl={p.coverUrl ?? images[0]?.url}
        providerName={p.displayName}
        photoCount={images.length}
        onOpenGallery={() => setLightboxIndex(0)}
        compact={embedded && !isPhone}
      >
        <ProviderIdentity
          profile={p}
          categories={providerCategories}
          groupName={group?.name}
          requestUrl={requestUrl}
          titleRef={titleRef}
          preview={preview}
        />
      </ProfileCover>

      <div
        className={
          embedded
            ? 'mt-6 px-4 md:px-8 lg:px-10'
            : 'mx-auto mt-6 max-w-[1200px] px-4 sm:mt-8 lg:mt-10 lg:px-6'
        }
      >
        <ProfileTabs
          value={tab}
          onValueChange={setTab}
          panels={panels}
          notice={phonePreview ? notice : undefined}
          aside={
            phonePreview ? null : embedded ? (
              <PreviewQuotePanel priceFrom={p.priceFrom} />
            ) : preview ? (
              <aside
                aria-label="Aperçu de ta page"
                className="flex flex-col gap-3 rounded-2xl border bg-card p-5"
              >
                <p className="flex items-center gap-2 font-semibold">
                  <Eye className="size-5 text-primary" aria-hidden />
                  Aperçu de ta page publique
                </p>
                <p className="text-sm text-muted-foreground">
                  C’est ce que voient les clients. Les boutons de contact sont masqués pour toi.
                </p>
                <Button asChild variant="outline" className="w-fit">
                  <Link to="/pro/profil">Modifier mon profil</Link>
                </Button>
              </aside>
            ) : (
              <aside aria-label="Contacter le prestataire" data-testid="profile-contact">
                <ContactPanel
                  requestUrl={requestUrl}
                  addToEvent={<AddToEventButton providerId={p.id} providerName={p.displayName} />}
                  responseTime={responseTime}
                  highlights={[
                    'Devis gratuit et sans engagement',
                    `Se déplace jusqu’à ${p.travelRadiusKm} km autour de ${p.city}`,
                    `Annulation ${cancellationLabel.toLowerCase()}`,
                  ]}
                />
              </aside>
            )
          }
        />
      </div>

      {(!preview || phonePreview) && (
        <ProviderMobileFooter
          priceFrom={p.priceFrom}
          requestUrl={requestUrl}
          action={
            phonePreview ? (
              <Button
                asChild
                size="lg"
                className="h-12 shrink-0 rounded-full bg-accent px-5 text-base font-extrabold text-accent-foreground hover:bg-accent/90"
              >
                <Link to="/pro/profil">
                  <Pencil aria-hidden />
                  Modifier ma fiche
                </Link>
              </Button>
            ) : undefined
          }
        />
      )}

      <PhotoLightbox
        images={images}
        providerName={p.displayName}
        index={lightboxIndex}
        onIndexChange={setLightboxIndex}
      />
    </article>
  );
}

/**
 * « Ma page publique » (espace pro) : à la place du panneau de contact, le prix « à partir de » et le bouton
 * « Demander un devis », désactivé, comme le client le verrait.
 */
function PreviewQuotePanel({ priceFrom }: { priceFrom?: number }) {
  return (
    <aside
      aria-label="Ce que voit le client"
      className="flex flex-col gap-3 rounded-2xl border bg-card p-6 shadow-card"
    >
      <p className="font-display text-2xl font-bold">
        {priceFrom === undefined ? 'Sur devis' : `À partir de ${formatPrice(priceFrom)}`}
      </p>
      <Button
        disabled
        size="lg"
        className="h-12 w-full rounded-xl bg-cta font-bold text-foreground"
      >
        Demander un devis
      </Button>
      <p className="text-center text-sm text-muted-foreground">Désactivé dans l’aperçu</p>
    </aside>
  );
}
