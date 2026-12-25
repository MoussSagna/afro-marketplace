import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * « Opportunités » (« Publier un besoin », PR 3) : le prestataire trouve un besoin depuis son tableau de bord, se
 * propose, et le client voit sa proposition. Téléphone (390 × 844) et ordinateur (1280 × 800).
 */
async function signIn(page: Page, account: string, retour: string) {
  await page.goto(`/connexion?retour=${encodeURIComponent(retour)}`);
  await page.getByRole('button', { name: `Se connecter : ${account}` }).click();
  await expect(page).toHaveURL(retour);
}

async function expectCleanPage(page: Page) {
  await page.waitForFunction("document.getAnimations().every((a) => a.playState !== 'running')");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .exclude('[data-mobile-tab-bar]')
    .analyze();
  const serious = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(
    serious.map((v) => `${v.id} : ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
  ).toEqual([]);
}

for (const { name, mobile, size } of [
  { name: 'téléphone (390 × 844)', mobile: true, size: { width: 390, height: 844 } },
  { name: 'ordinateur (1280 × 800)', mobile: false, size: { width: 1280, height: 800 } },
]) {
  test(`${name} : du tableau de bord à la proposition, vue par le client`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile !== mobile, mobile ? 'téléphone seulement' : 'ordinateur seulement');
    await page.setViewportSize(size);
    await signIn(page, 'Saveurs de Dakar, prestataire', '/pro');
    await page.getByRole('link', { name: /Un besoin pour toi/ }).click();
    await expect(page).toHaveURL('/pro/opportunites');
    await expect(page.getByText(/On te montre les besoins/)).toBeVisible();
    await expectCleanPage(page);

    await page.getByRole('link', { name: /^Voir le besoin : Buffet/ }).click();
    await expect(page.getByText('Tu es libre ce jour-là.')).toBeVisible();
    await expectCleanPage(page);
    if (mobile) await page.getByRole('button', { name: 'Me proposer' }).click();
    const form = page.getByRole('form', { name: 'Me proposer' });
    await form
      .getByLabel(/Ton message/)
      .fill('Bonjour ! Thiéboudienne et pastels pour 60 personnes, service compris.');
    await form.getByLabel(/Ton prix/).fill('1200');
    await form.getByRole('button', { name: 'Envoyer ma proposition' }).click();
    await expect(page.getByRole('complementary', { name: 'Ma proposition' })).toContainText(
      'Envoyée',
    );

    await page.goto('/deconnexion');
    await signIn(
      page,
      'Aïssatou, cliente',
      '/evenements/evt-anniversaire-30-ans/besoins/need-buffet-anniversaire',
    );
    await expect(page.getByRole('heading', { name: '1 proposition' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Propositions reçues' })).toContainText(
      'Saveurs de Dakar',
    );
  });
}
