import { DEMO_OTP_CODE } from '@afro/common';
import { usesMocks } from '@/lib/resetDemoData';
import { cn } from '@/lib/utils';

/**
 * Rappel du code de vérification de démo (`123456`), sous les écrans « code à 6 chiffres ».
 * Seulement avec les données fictives : sur Supabase, le vrai code arrive par e-mail.
 */
export function DemoCodeHint({ className }: { className?: string }) {
  if (!usesMocks()) return null;
  return (
    <p className={cn('w-full rounded-xl bg-secondary/60 text-center text-[15px]', className)}>
      Version de démonstration : aucun e-mail n’est envoyé, le code est{' '}
      <span className="font-semibold">{DEMO_OTP_CODE}</span>.
    </p>
  );
}
