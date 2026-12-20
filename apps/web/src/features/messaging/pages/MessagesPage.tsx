import { useConversations, type Side } from '@afro/common';
import { MessageCircle } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/ui/button';
import { useIsPhone } from '@/hooks/useIsPhone';
import { usePageMeta } from '@/hooks/usePageMeta';
import { ConversationList } from '../components/ConversationList';
import { ConversationThread } from '../components/ConversationThread';
import { PhoneConversationList } from '../components/PhoneConversationList';

/**
 * C4 / S5 : la messagerie, partagée par les deux espaces.
 * Sur ordinateur et tablette : la liste à gauche, le fil à droite, dans deux cartes (la même mise en page pour
 * le client et le prestataire depuis le 20/12/2026).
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
        <ConversationList side="provider" phone />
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

  // Ordinateur et tablette, les deux espaces (espace pro au sprint 7, 16/12/2026, maquette
  // `maquette-espace-pro/messages/` ; le client a la même depuis le 20/12/2026, demande de Mouss) : titre et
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
        <p className="text-muted-foreground">
          {side === 'client'
            ? 'Échange avec les prestataires et suis tes demandes.'
            : 'Échange avec tes clients et suis tes demandes.'}
        </p>
      </header>
      {/* Hauteur : l'écran moins le titre et les marges de la page ; seules la liste et le fil défilent. */}
      <div
        className={
          side === 'client'
            ? // Côté client, la navbar du site est au-dessus : un peu moins haut.
              'grid h-[calc(100dvh-16rem)] min-h-[28rem] grid-cols-[20rem_minmax(0,1fr)] gap-5 lg:grid-cols-[25rem_minmax(0,1fr)]'
            : 'grid h-[calc(100dvh-12rem)] min-h-[28rem] grid-cols-[20rem_minmax(0,1fr)] gap-5 lg:grid-cols-[25rem_minmax(0,1fr)]'
        }
      >
        <div className="min-h-0 overflow-hidden rounded-[20px] border bg-card shadow-card">
          <ConversationList side={side} activeId={conversationId} />
        </div>
        <div className="min-h-0 min-w-0 overflow-hidden rounded-[20px] border bg-card shadow-card">
          {conversationId ? (
            <ConversationThread key={conversationId} side={side} conversationId={conversationId} />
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
