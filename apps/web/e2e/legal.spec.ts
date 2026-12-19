import { expect, test } from '@playwright/test';

test.describe('textes légaux', () => {
  test('depuis le pied de page, on lit les CGU et on saute à un article', async ({ page }) => {
    await page.goto('/');
    const legal = page
      .getByRole('contentinfo')
      .getByRole('navigation', { name: 'Informations légales' });
    await legal.getByRole('link', { name: 'Conditions d’utilisation' }).click();
    await expect(page).toHaveURL('/cgu');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Conditions générales d’utilisation' }),
    ).toBeVisible();

    await page
      .getByRole('navigation', { name: 'Sommaire' })
      .getByRole('link', { name: '10. Les avis' })
      .click();
    await expect(page).toHaveURL('/cgu#avis');
    await expect(page.getByRole('heading', { name: '10. Les avis' })).toBeInViewport();
  });

  test('les pages se répondent et ne débordent pas', async ({ page }) => {
    await page.goto('/mentions-legales');
    await expect(page.getByRole('heading', { name: 'Hébergement' })).toBeVisible();
    await page.getByRole('link', { name: 'politique de confidentialité', exact: true }).click();
    await expect(page).toHaveURL('/confidentialite');
    await expect(page.getByRole('table')).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBe(0);
  });
});
