import { useConversations, type Side } from '@afro/common';
import { MessageCircle } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/ui/button';
import { useIsPhone } from '@/hooks/useIsPhone';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/utils';
import { ConversationList } from '../components/ConversationList';
import { ConversationThread } from '../components/ConversationThread';
import { PhoneConversationList } from '../components/PhoneConversationList';
import { ProConversationList } from '../components/ProConversationList';

/**
 * C4 / S5 : la messagerie, partagée par les deux espaces.
 * Sur ordinateur : la liste à gauche, le fil à droite.
 * Sur téléphone : la liste OU le fil, selon l'adresse, façon app (maquette du 10/12/2026) :
 * la liste avec ses filtres et sa recherche (`PhoneConversationList`), le fil en plein écran.
 * À partir de 768 px, rien ne change.
 */
export function MessagesPage({ side }: { side: Side }) {
  const { conversationId } = useParams();
  const conversations = useConversations(side);
  const isPhone = useIsPhone();
  usePageMeta('Messages');

  if (conversations.isSuccess && conversations.data.length === 0) {
    return (
      <>
        <h1 className="mb-6 font-display text-[28px] font-semibold sm:text-4xl lg:text-[40px]">
          Messages
        </h1>
        <EmptyState
          icon={MessageCircle}
          title="Aucune conversation"
          description={
            side === 'client'
              ? 'Une conversation s’ouvre dès que tu envoies une demande de devis à un prestataire.'
              : 'Une conversation s’ouvre dès qu’un client t’envoie une demande de devis.'
          }
          action={
            side === 'client' && (
              <Button asChild>
                <Link to="/recherche">Trouver un prestataire</Link>
              </Button>
            )
          }
        />
      </>
    );
  }

  if (isPhone && !conversationId)
    return side === 'provider' ? (
      // Espace pro (sprint T6) : la liste du prestataire, comme sur ordinateur (pastilles Demandes, étiquettes).
      <>
        <h1 className="sr-only">Messages</h1>
        <ProConversationList phone />
      </>
    ) : (
      <PhoneConversationList side={side} />
    );
  if (isPhone && conversationId) {
    // Plein écran, comme un écran de l'app : par-dessus la page (la barre d'onglets est déjà masquée ici).
    return (
      <>
        <h1 className="sr-only">Messages</h1>
        <div
          data-testid="phone-thread"
          className="fixed inset-0 z-40 flex h-dvh flex-col bg-background"
        >
          <ConversationThread key={conversationId} side={side} conversationId={conversationId} />
        </div>
      </>
    );
  }

  if (side === 'provider') {
    // Espace pro sur ordinateur (sprint 7, 16/12/2026, maquette `maquette-espace-pro/messages/`) : titre et
    // phrase, puis deux cartes, la liste à gauche et la conversation à droite.
    return (
      <section aria-labelledby="messages-title" className="flex flex-col gap-6">
        <header className="flex flex-col gap-1">
          <h1
            id="messages-title"
            className="font-display text-[28px] font-bold tracking-tight sm:text-[32px]"
          >
            Messages
          </h1>
          <p className="text-muted-foreground">Échange avec tes clients et suis tes demandes.</p>
        </header>
        {/* Hauteur : l'écran moins le titre et les marges de la page ; seules la liste et le fil défilent. */}
        <div className="grid h-[calc(100dvh-12rem)] min-h-[28rem] grid-cols-[20rem_minmax(0,1fr)] gap-5 lg:grid-cols-[25rem_minmax(0,1fr)]">
          <div className="min-h-0 overflow-hidden rounded-[20px] border bg-card shadow-card">
            <ProConversationList activeId={conversationId} />
          </div>
          <div className="min-h-0 min-w-0 overflow-hidden rounded-[20px] border bg-card shadow-card">
            {conversationId ? (
              <ConversationThread
                key={conversationId}
                side={side}
                conversationId={conversationId}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-muted-foreground">
                <MessageCircle className="size-10 text-clay" aria-hidden />
                Choisis une conversation.
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <h1
        className={cn(
          'font-display text-[28px] font-semibold sm:text-4xl lg:text-[40px]',
          conversationId && 'sr-only md:not-sr-only',
        )}
      >
        Messages
      </h1>
      {/*
        Hauteur : l'écran (100dvh, qui suit la barre d'adresse et le clavier) moins ce qui est au-dessus
        (navbar, onglets, titre sur grand écran) et une petite marge : le fil tient dans l'écran,
        seule la liste des messages défile.
      */}
      <div
        className={cn(
          // L'écart sous le titre est porté par le cadre : `md:not-sr-only` remet la marge du titre à 0.
          'grid h-[calc(100dvh-13.25rem)] min-h-[16rem] grid-cols-1 overflow-hidden rounded-2xl border bg-card shadow-card md:mt-6 md:h-[calc(100dvh-17.5rem)] md:grid-cols-[18rem_minmax(0,1fr)]',
          !conversationId && 'mt-6',
        )}
      >
        <div className={cn('min-h-0 border-r', conversationId && 'hidden md:block')}>
          <ConversationList side={side} activeId={conversationId} />
        </div>
        <div className={cn('min-h-0 min-w-0', !conversationId && 'hidden md:block')}>
          {conversationId ? (
            <ConversationThread key={conversationId} side={side} conversationId={conversationId} />
          ) : (
            <div className="flex h-full items-center justify-center p-6 text-muted-foreground">
              Choisis une conversation.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
