import { formatDateTime, formatMessageTime, type Message } from '@afro/common';
import { ShieldAlert } from 'lucide-react';
import { ReportDialog } from '@/components/ReportDialog';
import { cn } from '@/lib/utils';

/**
 * Un message du fil : à droite si c'est le mien, à gauche sinon, centré si c'est un message système.
 * `timeOnly` (téléphone, avec les séparateurs de jour) : toujours l'heure, jamais la date.
 */
export function MessageBubble({
  message,
  isMine,
  timeOnly = false,
  pro = false,
}: {
  message: Message;
  isMine: boolean;
  timeOnly?: boolean;
  /** Espace pro (sprint T6) : sur téléphone aussi, étiquettes discrètes et bulles sable, comme sur ordinateur. */
  pro?: boolean;
}) {
  // « Aujourd'hui » vu depuis le jour du message : `formatMessageTime` renvoie alors l'heure.
  const time = formatMessageTime(
    message.createdAt,
    timeOnly ? new Date(message.createdAt) : undefined,
  );
  if (message.kind === 'system') {
    return (
      // Téléphone (maquette) : un bandeau de la largeur du fil, sable doré, en gras.
      <li
        className={cn(
          'my-2 self-center rounded-full bg-muted px-3 py-1 text-center text-xs text-muted-foreground',
          !pro &&
            'max-md:self-stretch max-md:rounded-[14px] max-md:bg-warning-muted max-md:px-3 max-md:py-2.5 max-md:text-sm max-md:font-bold max-md:text-warning',
        )}
      >
        {message.body} · {time}
      </li>
    );
  }

  return (
    <li
      className={cn(
        // min-w-0 + max-w : la bulle suit son contenu, sans jamais dépasser 85 % du fil (70 % sur grand écran).
        'flex max-w-[85%] min-w-0 flex-col gap-1 sm:max-w-[70%]',
        isMine ? 'items-end self-end' : 'items-start self-start',
      )}
    >
      <div
        className={cn(
          // pre-wrap : garde les retours à la ligne du message ; overflow-wrap:anywhere coupe un mot
          // ou une URL trop longs au lieu de les laisser sortir de la bulle.
          'max-w-full rounded-2xl px-4 py-2.5 leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere] sm:px-5 sm:py-3',
          isMine
            ? 'rounded-br-sm bg-primary text-primary-foreground'
            : // Téléphone (maquette) : bulle blanche à légère ombre ; sable à partir de 768 px (et toujours côté pro).
              cn(
                'rounded-bl-sm bg-secondary text-secondary-foreground',
                !pro &&
                  'max-md:bg-card max-md:text-card-foreground max-md:shadow-[0_2px_8px_rgba(43,26,18,0.06)]',
              ),
        )}
      >
        {message.body}
      </div>
      {isMine && message.hasMaskedContent && (
        <p className="flex items-center gap-1 text-xs text-warning max-md:rounded-xl max-md:bg-muted max-md:px-3 max-md:py-2 max-md:text-muted-foreground">
          <ShieldAlert className="size-3.5" aria-hidden />
          Coordonnées masquées : elles seront visibles une fois la réservation confirmée.
        </p>
      )}
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <time dateTime={message.createdAt} title={formatDateTime(message.createdAt)}>
          {time}
        </time>
        {!isMine && (
          <ReportDialog targetType="message" targetId={message.id} label="Signaler ce message" />
        )}
      </div>
    </li>
  );
}
