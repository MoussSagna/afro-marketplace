import { react } from '@afro/config/eslint';

export default [
  ...react,
  // Le build des tests de bout en bout contre Supabase (playwright.supabase.config.ts).
  { ignores: ['dist-supabase'] },
  {
    // Les composants shadcn/ui exportent aussi leurs variantes (buttonVariants…) : c'est voulu.
    files: ['src/components/ui/**/*.tsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
];
