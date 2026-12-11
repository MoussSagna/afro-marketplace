import { afterEach, describe, expect, it, vi } from 'vitest';
import { showsDemoAccounts } from './demoAccounts';
import { demoAccountsVisibleAtBuild } from './demoAccountsBuild';

describe('comptes de démo selon l’environnement du build', () => {
  it('jamais en production (branche main sur Vercel)', () => {
    expect(demoAccountsVisibleAtBuild({ VERCEL_ENV: 'production' })).toBe(false);
  });

  it('aucune variable ne peut les faire réapparaître en production', () => {
    expect(
      demoAccountsVisibleAtBuild({ VERCEL_ENV: 'production', SHOW_DEMO_ACCOUNTS: 'true' }),
    ).toBe(false);
  });

  it('visibles sur la préview dev, en local et pour Playwright', () => {
    expect(demoAccountsVisibleAtBuild({ VERCEL_ENV: 'preview' })).toBe(true);
    expect(demoAccountsVisibleAtBuild({ VERCEL_ENV: 'development' })).toBe(true);
    expect(demoAccountsVisibleAtBuild({})).toBe(true);
  });

  it('SHOW_DEMO_ACCOUNTS=false les cache aussi hors production', () => {
    expect(demoAccountsVisibleAtBuild({ VERCEL_ENV: 'preview', SHOW_DEMO_ACCOUNTS: 'false' })).toBe(
      false,
    );
  });
});

describe('showsDemoAccounts', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('suit VITE_SHOW_DEMO_ACCOUNTS calculée par vite.config.ts', () => {
    expect(showsDemoAccounts()).toBe(true);
    vi.stubEnv('VITE_SHOW_DEMO_ACCOUNTS', 'false');
    expect(showsDemoAccounts()).toBe(false);
  });
});
