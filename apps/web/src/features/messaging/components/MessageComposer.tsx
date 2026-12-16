import { ApiError, useSendMessage } from '@afro/common';
import { SendHorizontal } from 'lucide-react';
import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

/**
 * La zone d'écriture : Entrée envoie, Maj + Entrée passe à la ligne.
 * Le champ fait une ligne et grandit avec le texte (`field-sizing: content`, jusqu'à ~5 lignes) ;
 * le bouton rond reste toujours visible. Marge basse : la zone de sécurité de l'écran (iPhone).
 */
export function MessageComposer({
  conversationId,
  accent = false,
}: {
  conversationId: string;
  /** Espace pro sur ordinateur (sprint 7) : champ sable arrondi et bouton d'envoi orange. */
  accent?: boolean;
}) {
  const [body, setBody] = useState('');
  const send = useSendMessage(conversationId);

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!body.trim() || send.isPending) return;
    send.mutate({ body: body.trim() }, { onSuccess: () => setBody('') });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <form
      onSubmit={submit}
      className={cn(
        'flex shrink-0 flex-col gap-2 border-t bg-background px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] max-md:bg-card max-md:pt-2.5 sm:px-5',
        accent && 'bg-card py-3.5',
      )}
    >
      {send.isError && (
        <p role="alert" className="text-sm text-destructive">
          {send.error instanceof ApiError ? send.error.message : 'Le message n’est pas parti.'}
        </p>
      )}
      <div className="flex items-end gap-2 sm:gap-3">
        <Textarea
          aria-label="Ton message"
          placeholder="Écris ton message…"
          rows={1}
          maxLength={2000}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          onKeyDown={handleKeyDown}
          className={cn(
            'field-sizing-content max-h-36 min-h-12 min-w-0 flex-1 resize-none rounded-3xl bg-card px-5 py-3 text-base leading-snug max-md:min-h-11 max-md:bg-background max-md:px-4 max-md:py-2.5 md:text-base',
            accent && 'border-transparent bg-muted',
          )}
        />
        <Button
          type="submit"
          size="icon"
          aria-label="Envoyer"
          disabled={!body.trim() || send.isPending}
          className={cn(
            'size-12 shrink-0 rounded-full max-md:size-11 max-md:bg-cta max-md:text-cta-foreground max-md:hover:bg-cta-hover',
            accent && 'bg-cta text-white hover:bg-cta-hover',
          )}
        >
          <SendHorizontal aria-hidden className="size-5" />
        </Button>
      </div>
    </form>
  );
}
