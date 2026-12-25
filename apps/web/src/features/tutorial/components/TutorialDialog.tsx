import type { User } from '@afro/common';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { TUTORIALS } from '../lib/tutorialSteps';

/** Petit téléphone (moins de 760 px de haut) : l'image est réduite, pour que les boutons restent à l'écran. */
const SHORT_PHONE =
  'max-md:[@media(max-height:760px)]:h-[245px] max-md:[@media(max-height:760px)]:min-h-0';
const SHORT_PHONE_IMAGE = 'max-md:[@media(max-height:760px)]:[zoom:0.6]';

const BUTTON = 'h-12 px-7 text-base font-bold max-md:w-full';

/**
 * Les trois fenêtres du tutoriel, client ou prestataire. Ordinateur : une fenêtre au centre, l'image à gauche ;
 * téléphone : plein écran, l'image en haut. « Passer » et Échap ferment ; un clic à côté ne fait rien (on ne
 * le perd pas par erreur). La dernière fenêtre propose une première action, ou « Terminer » en relecture.
 */
export function TutorialDialog({
  user,
  replay = false,
  onClose,
}: {
  user: Pick<User, 'firstName' | 'accountType'>;
  /** Ouvert depuis « Mon compte » : pas de « Bienvenue », et la fin ne change pas de page. */
  replay?: boolean;
  onClose(): void;
}) {
  const { steps, primary, secondary } = TUTORIALS[user.accountType];
  const [index, setIndex] = useState(0);
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const titleRef = useRef<HTMLHeadingElement>(null);

  // À chaque fenêtre, le focus va sur le titre : un lecteur d'écran lit la suite.
  useEffect(() => titleRef.current?.focus({ preventScroll: true }), [index]);

  const step = steps[index]!;
  const last = index === steps.length - 1;
  const eyebrow = [
    replay ? 'Pour commencer' : `Bienvenue ${user.firstName}`,
    'Ensuite',
    'Et pour finir',
  ];

  function finish(to: string) {
    onClose();
    void navigate(to);
  }

  return (
    <DialogPrimitive.Root open onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 animate-in bg-foreground/50 duration-200 fade-in-0 motion-reduce:animate-none" />
        <DialogPrimitive.Content
          data-testid="tutorial"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            titleRef.current?.focus({ preventScroll: true });
          }}
          onInteractOutside={(event) => event.preventDefault()}
          className={cn(
            'fixed inset-0 z-50 flex animate-in flex-col overflow-y-auto bg-background outline-none duration-200 fade-in-0 motion-reduce:animate-none',
            'md:inset-auto md:top-1/2 md:left-1/2 md:h-[540px] md:max-h-[calc(100dvh-2rem)] md:w-[940px] md:max-w-[calc(100%-2rem)] md:-translate-1/2 md:flex-row md:rounded-[26px] md:bg-card md:shadow-[0_24px_64px_rgba(43,26,18,0.3)]',
          )}
        >
          <div
            className={cn(
              'flex h-[51dvh] min-h-[390px] shrink-0 flex-col rounded-b-[30px] bg-[#f1dfca] px-6 pt-[max(14px,env(safe-area-inset-top))] pb-6 md:h-full md:min-h-0 md:w-[48%] md:justify-center md:rounded-none md:px-8 md:py-0 lg:px-11',
              SHORT_PHONE,
            )}
          >
            <Logo variant="symbol" className="my-2 h-[30px] self-start md:hidden" />
            <motion.div
              key={index}
              aria-hidden
              initial={reduceMotion ? false : { opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className={cn(
                'mx-auto flex w-full max-w-[380px] flex-1 flex-col justify-center md:flex-none',
                SHORT_PHONE_IMAGE,
              )}
            >
              <step.Illustration />
            </motion.div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col px-6 pt-6 pb-[max(22px,env(safe-area-inset-bottom))] max-md:[@media(max-height:760px)]:pt-4 md:px-11 md:pt-16 md:pb-9">
            <div className="flex flex-col gap-2.5 md:flex-1 md:justify-center">
              <p className="text-[15.5px] font-extrabold text-[#a34d14]">{eyebrow[index]}</p>
              <DialogPrimitive.Title
                ref={titleRef}
                tabIndex={-1}
                className="font-display text-[28px] leading-[1.15] font-black text-balance outline-none md:text-[33px]"
              >
                {step.title}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="text-[16.5px] leading-normal text-pretty text-muted-foreground">
                {step.text}
              </DialogPrimitive.Description>
            </div>

            <div className="mt-auto flex flex-col gap-4 pt-5 md:mt-0 md:gap-5">
              <div
                role="img"
                aria-label={`Étape ${index + 1} sur ${steps.length}`}
                className="flex gap-[7px] max-md:self-center"
              >
                {steps.map(({ title }, position) => (
                  <span
                    key={title}
                    className={cn(
                      'h-[9px] rounded-full transition-[width] motion-reduce:transition-none',
                      position === index ? 'w-[26px] bg-ochre' : 'w-[9px] bg-secondary',
                    )}
                  />
                ))}
              </div>
              {/* Téléphone : deux lignes réservées, pour que « Suivant » ne bouge pas d'une fenêtre à l'autre. */}
              <div className="flex flex-col gap-1.5 max-md:min-h-[102px] md:flex-row md:flex-wrap md:gap-2.5">
                {!last && (
                  <Button variant="cta" className={BUTTON} onClick={() => setIndex(index + 1)}>
                    Suivant
                  </Button>
                )}
                {last && replay && (
                  <Button variant="cta" className={BUTTON} onClick={onClose}>
                    Terminer
                  </Button>
                )}
                {last && !replay && (
                  <>
                    <Button variant="cta" className={BUTTON} onClick={() => finish(primary.to)}>
                      {primary.label}
                    </Button>
                    <Button
                      variant="outline"
                      className={cn(BUTTON, 'px-5')}
                      onClick={() => finish(secondary.to)}
                    >
                      {secondary.label}
                    </Button>
                  </>
                )}
                {index > 0 && (!last || replay) && (
                  <Button
                    variant="ghost"
                    className={cn(BUTTON, 'px-5 text-primary')}
                    onClick={() => setIndex(index - 1)}
                  >
                    Retour
                  </Button>
                )}
              </div>
            </div>
          </div>

          {!last && (
            <DialogPrimitive.Close className="absolute top-[max(10px,env(safe-area-inset-top))] right-2.5 min-h-11 rounded-full px-4 font-extrabold text-primary outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring md:top-5 md:right-6">
              Passer
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
