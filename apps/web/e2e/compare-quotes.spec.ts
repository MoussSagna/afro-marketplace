import { mkdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { addCaterersToCompare } from '../../../packages/common/src/mocks/caterersToCompare';

/**
 * Comparer les devis côte à côte : trois traiteurs ajoutés au mariage d'Aïssatou (la démo n'a pas deux devis du
 * même métier), puis l'entrée, la page, « Retenir », l'acceptation et le refus des autres.
 */
const EVENT = '/evenements/evt-mariage-aissatou?onglet=prestataires';
const STORAGE = 'afro-marketplace:mock-db:v4';
/** `CAPTURES=dossier` : garde une image de chaque écran (jamais dans le dépôt). */
const CAPTURES = process.env.CAPTURES;

async function openEvent(page: Page, options?: { naijaExpired?: boolean }) {
  if (CAPTURES) {
    // Le service worker des mocks fait les requêtes : on les intercepte au niveau du navigateur.
    await page
      .context()
      .route('**/picsum.photos/**', (route) =>
        route.fulfill({ path: 'public/images/categories/decoration.webp' }),
      );
  }
  await page.goto(`/connexion?retour=${encodeURIComponent(EVENT)}`);
  await page.getByRole('button', { name: 'Se connecter : Aïssatou, cliente' }).click();
  await expect(page).toHaveURL(EVENT);
  // Une première écriture range la base de démo dans le navigateur ; on y ajoute alors les devis.
  await page.getByRole('button', { name: 'Retenir', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Ne plus retenir' })).toBeVisible();
  const data = JSON.parse((await page.evaluate((key) => localStorage.getItem(key), STORAGE))!);
  addCaterersToCompare(data, options);
  await page.evaluate(
    ([key, value]) => localStorage.setItem(key!, value!),
    [STORAGE, JSON.stringify(data)],
  );
  await page.reload();
}

async function capture(page: Page, name: string, fullPage = true) {
  if (!CAPTURES) return;
  mkdirSync(CAPTURES, { recursive: true });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${CAPTURES}/${name}.png`, fullPage });
}

async function expectReadable(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
  await page.waitForTimeout(600);
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .exclude('[data-mobile-tab-bar]')
    .analyze();
  expect(
    violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.id} : ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
  ).toEqual([]);
}

test('comparer trois traiteurs, en retenir un, accepter son devis, prévenir les autres', async ({
  page,
  isMobile,
}) => {
  const device = isMobile ? 'telephone' : 'ordinateur';
  await openEvent(page);
  const card = page.getByRole('region', { name: 'Compare tes 3 devis de traiteur' });
  await expect(card).toContainText('un devis expire dans 5 jours');
  await capture(page, `${device}-1-entree`);
  await card.getByRole('link', { name: /Comparer/ }).click();

  await expect(
    page.getByRole('heading', { level: 1, name: 'Comparer les traiteurs' }),
  ).toBeVisible();
  await expect(page.getByText('Lire les').first()).toBeVisible();
  if (isMobile) {
    await page.getByLabel('Deuxième devis').selectOption('Naija Kitchen Events');
    await expect(page.getByText(/450\s€ de trop/)).toBeVisible();
    await page.getByLabel('Deuxième devis').selectOption('Saveurs de Dakar');
  } else {
    await expect(page.getByRole('columnheader')).toHaveCount(4);
    await expect(page.getByText(/450\s€ de trop/)).toBeVisible();
    // Tablette : le tableau défile dans son cadre, pas la page.
    await page.setViewportSize({ width: 800, height: 900 });
    const table = page.getByRole('region', { name: 'Tableau des devis' });
    expect(await table.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    await expectReadable(page);
    await page.setViewportSize({ width: 1280, height: 800 });
  }
  await page.getByRole('button', { name: 'Retenir : Saveurs de Dakar' }).click();
  await expect(page.getByRole('button', { name: 'Retenu : Saveurs de Dakar' })).toBeVisible();
  await capture(page, `${device}-2-comparer`);
  await expectReadable(page);

  await page.getByRole('button', { name: /^Accepter.* : Saveurs de Dakar/ }).click();
  const accept = page.getByRole('dialog', { name: 'Accepter le devis de Saveurs de Dakar' });
  await expect(accept).toContainText(/Budget traiteur & boissons200\s€ de marge/);
  await accept.getByLabel('Adresse de l’événement').fill('5 rue Oberkampf, 75011 Paris');
  await expect(accept.getByText(/puis plus rien/)).toBeVisible();
  await capture(page, `${device}-4-accepter`, false);
  await expectReadable(page);
  await accept.getByRole('button', { name: 'Confirmer la réservation' }).click();

  const others = page.getByRole('dialog', { name: 'Saveurs de Dakar est réservé' });
  await expect(others).toContainText('Prévenir les deux autres traiteurs ?');
  await capture(page, `${device}-5-prevenir`, false);
  await expectReadable(page);
  await others.getByRole('button', { name: 'Refuser leurs devis' }).click();
  await expect(page.getByRole('heading', { name: 'Réservation confirmée' })).toBeVisible();
});

test('un devis expiré est grisé et ne compte plus', async ({ page, isMobile }) => {
  await openEvent(page, { naijaExpired: true });
  await page.getByRole('link', { name: /Comparer/ }).click();
  await expect(page.getByText('Le devis de Naija Kitchen Events a expiré.')).toBeVisible();
  if (isMobile)
    await page
      .getByLabel('Deuxième devis')
      .selectOption({ label: 'Naija Kitchen Events (expiré)' });
  await expect(page.getByText('Devis expiré, non compté')).toBeVisible();
  await expect(page.getByRole('link', { name: /Naija Kitchen Events$/ }).last()).toBeVisible();
  await capture(page, `${isMobile ? 'telephone' : 'ordinateur'}-3-expire`);
  await expectReadable(page);
});
