import {
  CalendarDays,
  Check,
  CircleCheck,
  Euro,
  FileText,
  Heart,
  ListChecks,
  Search,
  Users,
  Utensils,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/*
 * Les images du tutoriel : de petits morceaux du site, dessinés en HTML (nets partout, sans fichier à charger).
 * Purement décoratives : le parent les cache aux lecteurs d'écran. Noms et chiffres : exemples.
 */

const CARD = 'rounded-[18px] bg-card shadow-[0_10px_28px_rgba(43,26,18,0.12)]';
const SMALL = 'text-[13.5px] leading-snug text-muted-foreground';
const PILL =
  'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-extrabold whitespace-nowrap';
/** L'apparence d'un bouton, sans en être un. */
const FAKE_BUTTON = 'flex-1 rounded-full py-2.5 text-center text-sm font-extrabold';

function RoundIcon({
  icon: Icon,
  className = 'bg-muted text-primary',
}: {
  icon: LucideIcon;
  className?: string;
}) {
  return (
    <span
      className={cn('flex size-9 shrink-0 items-center justify-center rounded-full', className)}
    >
      <Icon className="size-[18px]" />
    </span>
  );
}

const GREEN = 'bg-success-muted text-success';

/** Client 1 : la recherche et deux prestataires, dont un en favori. */
export function SearchIllustration() {
  return (
    <div className="flex flex-col gap-3.5">
      <div className={cn(CARD, 'flex items-center gap-3 rounded-full py-2 pr-2 pl-5')}>
        <span className="flex flex-1 flex-col">
          <b className="text-[14.5px]">Traiteur, DJ, danseur…</b>
          <span className={SMALL}>Paris · 10 mars</span>
        </span>
        <RoundIcon icon={Search} className="size-[42px] bg-cta text-cta-foreground" />
      </div>
      <div className="flex gap-3">
        <PhotoCard
          image="/images/categories/show.webp"
          name="Compagnie Akwaba"
          category="Danse"
          liked
        />
        <PhotoCard
          image="/images/categories/decoration.webp"
          name="Wax Déco"
          category="Décoration"
        />
      </div>
    </div>
  );
}

function PhotoCard({
  image,
  name,
  category,
  liked = false,
}: {
  image: string;
  name: string;
  category: string;
  liked?: boolean;
}) {
  return (
    <div className={cn(CARD, 'relative h-[178px] min-w-0 flex-1 overflow-hidden')}>
      <img src={image} alt="" className="size-full object-cover" />
      <div className="absolute inset-0 bg-linear-to-t from-foreground/85 to-transparent to-55%" />
      <span className="absolute top-2.5 right-2.5 flex size-9 items-center justify-center rounded-full bg-card text-primary">
        <Heart className={cn('size-[18px]', liked && 'fill-primary')} />
      </span>
      <span className="absolute inset-x-3 bottom-2.5 flex flex-col text-white">
        <b className="text-[14.5px] leading-tight">{name}</b>
        <span className="text-[13px]">{category}</span>
      </span>
    </div>
  );
}

/** Client 2 : la demande envoyée, puis le devis reçu. */
export function QuoteIllustration() {
  return (
    <div className="flex flex-col gap-3.5">
      <div className={cn(CARD, 'mr-10 flex items-center gap-3 px-4 py-3.5')}>
        <RoundIcon icon={Utensils} />
        <span className="flex flex-col">
          <b className="text-[15px]">Ta demande</b>
          <span className={SMALL}>Traiteur, 150 invités, 10 mars</span>
        </span>
      </div>
      <div className={cn(CARD, 'ml-6 flex flex-col gap-3 p-4')}>
        <span className="flex items-center gap-3">
          <RoundIcon icon={FileText} className={GREEN} />
          <b className="text-[15px]">Devis de Saveurs de Dakar</b>
        </span>
        <span className="flex items-center justify-between">
          <span className="text-[26px] leading-tight font-black">5 800 €</span>
          <span className={cn(PILL, GREEN)}>
            <Check className="size-3.5" />
            Reçu
          </span>
        </span>
        <span className="flex gap-2">
          <span className={cn(FAKE_BUTTON, 'bg-cta')}>Accepter</span>
          <span className={cn(FAKE_BUTTON, 'bg-muted')}>Discuter</span>
        </span>
      </div>
    </div>
  );
}

const EVENT_GAUGES = [
  { icon: ListChecks, label: 'Checklist', value: '8 sur 20', percent: 40 },
  { icon: Euro, label: 'Budget', value: '5 850 € sur 15 000 €', percent: 39 },
  { icon: Users, label: 'Invités', value: '90 réponses sur 150', percent: 60 },
];

/** Client 3 : un événement, avec sa checklist, son budget et ses invités. */
export function EventIllustration() {
  return (
    <div className={cn(CARD, 'overflow-hidden')}>
      <img
        src="/images/hero/mariage-900.webp"
        alt=""
        className="h-[84px] w-full object-cover object-[50%_30%]"
      />
      <div className="flex flex-col gap-3 px-4.5 pt-3 pb-4">
        <b className="text-[17px]">Ton mariage</b>
        {EVENT_GAUGES.map(({ icon, label, value, percent }) => (
          <span key={label} className="flex items-center gap-3">
            <RoundIcon icon={icon} />
            <span className="flex flex-1 flex-col gap-1.5">
              <span className="flex items-baseline justify-between gap-2">
                <b className="text-[14.5px]">{label}</b>
                <span className={SMALL}>{value}</span>
              </span>
              <span className="h-[7px] rounded-full bg-muted">
                <span
                  className="block h-full rounded-full bg-ochre"
                  style={{ width: `${percent}%` }}
                />
              </span>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Prestataire 1 : sa page, en ligne. */
export function ProviderPageIllustration() {
  return (
    <div className={cn(CARD, 'overflow-hidden')}>
      <img
        src="/images/categories/show.webp"
        alt=""
        className="h-[140px] w-full object-cover object-[50%_4%]"
      />
      <div className="flex flex-col gap-2.5 px-4.5 pt-3.5 pb-4">
        <span className="flex items-center justify-between gap-2">
          <span className="flex flex-col">
            <b className="text-[17px]">Compagnie Akwaba</b>
            <span className={SMALL}>Danse · Saint-Denis</span>
          </span>
          <span className={cn(PILL, GREEN)}>
            <Check className="size-3.5" />
            En ligne
          </span>
        </span>
        <span className="flex gap-1.5">
          {['Mariage', 'Baptême', 'Français'].map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </span>
        <b className="text-[15px]">À partir de 450 €</b>
      </div>
    </div>
  );
}

function Tag({ children }: { children: ReactNode }) {
  return <span className={cn(PILL, 'bg-muted text-muted-foreground')}>{children}</span>;
}

/** Prestataire 2 : une demande reçue, puis le devis accepté. */
export function RequestIllustration() {
  return (
    <div className="flex flex-col gap-3">
      <div className={cn(CARD, 'flex flex-col gap-2.5 p-4.5')}>
        <span className="flex items-center justify-between">
          <span className={cn(PILL, 'bg-accent')}>Nouvelle demande</span>
          <span className={SMALL}>il y a 5 min</span>
        </span>
        <b className="text-lg leading-tight">Mariage à Montreuil</b>
        <span className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
          <Fact icon={CalendarDays}>10 mars</Fact>
          <Fact icon={Users}>150 invités</Fact>
          <Fact icon={Wallet}>Budget : 1 000 €</Fact>
        </span>
        <span className={cn(FAKE_BUTTON, 'bg-cta')}>Faire un devis</span>
      </div>
      <div className={cn(CARD, 'ml-10 flex items-center gap-3 px-4 py-2.5')}>
        <RoundIcon icon={CircleCheck} className={GREEN} />
        <b className="text-[14.5px]">Ton devis est accepté</b>
      </div>
    </div>
  );
}

function Fact({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon className="size-4" />
      {children}
    </span>
  );
}

const DAYS = Array.from({ length: 31 }, (_, index) => index + 1);
const BOOKED = [6, 20];
const BLOCKED = [13, 14, 27, 28];

/** Prestataire 3 : un mois d'agenda, avec des jours réservés et des jours bloqués. */
export function AgendaIllustration() {
  return (
    <div className={cn(CARD, 'flex flex-col gap-2 px-4.5 py-4')}>
      <b>Mars</b>
      <div className="grid grid-cols-7 gap-[3px] text-center">
        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, index) => (
          <span key={index} className="text-[13px] font-bold text-muted-foreground">
            {day}
          </span>
        ))}
        {DAYS.map((day) => (
          <span
            key={day}
            className={cn(
              'flex h-8 items-center justify-center rounded-[10px] text-sm font-bold',
              BOOKED.includes(day) && 'bg-success text-white',
              BLOCKED.includes(day) && 'bg-secondary text-muted-foreground line-through',
            )}
          >
            {day}
          </span>
        ))}
      </div>
      <span className="flex gap-4 text-[13.5px] font-bold">
        <Legend className="bg-success">Réservé</Legend>
        <Legend className="bg-secondary">Bloqué par toi</Legend>
      </span>
    </div>
  );
}

function Legend({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn('size-[13px] rounded', className)} />
      {children}
    </span>
  );
}
