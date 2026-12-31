import { expect, test } from '@playwright/test';
import { studies, filterStudies, filters } from '../src/cases';

test.beforeEach(async ({ page }) => {
  await page.route('https://api.emailjs.com/**', (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('#projets article')).toHaveCount(studies.length);
});

test('navigation et filtres', async ({ page }) => {
  if (page.viewportSize()!.width < 760) {
    await page.getByLabel('Ouvrir le menu').click();
    await page.keyboard.press('Escape');
    await expect(page.getByLabel('Ouvrir le menu')).toBeFocused();
    await page.getByLabel('Ouvrir le menu').click();
  }
  await page.getByRole('navigation').getByText('Projets').click();
  await expect(page).toHaveURL(/#projets$/);
  for (const filter of filters) {
    await page.getByRole('button', { name: filter, exact: true }).last().click();
    await expect(page.locator('#projets article h3')).toHaveText(filterStudies(filter).map((s) => s.title));
  }
});

test('fiches, scénarios, retour au clavier et défilement', async ({ page }) => {
  for (const study of studies) {
    const link = page.locator('#projets a[href="#cas/' + study.slug + '"]');
    await link.scrollIntoViewIfNeeded();
    const start = await page.evaluate(() => scrollY);
    await link.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { level: 2 })).toHaveText(study.title);
    await expect(dialog.locator('li')).toHaveCount(3);
    for (const button of await dialog.locator('.demo-controls button').all()) {
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
    }
    await page.keyboard.press('Escape');
    await expect(link).toBeFocused();
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(start, -1);
  }
});

test('lien direct et question sans écraser un brouillon', async ({ page }) => {
  await page.goto('/#cas/quicknotes');
  await page.reload();
  await page.getByRole('button', { name: 'Panne en test' }).click();
  await expect(page.locator('.demo-controls [aria-live]')).toContainText('503');
  await page.getByText('Me poser une question').click();
  await expect(page).toHaveURL(/#contact$/);
  const field = page.locator('#message');
  await expect(field).toHaveValue(/QuickNotes/);
  await page.locator('.journey-cv-link').click();
  await expect(field).toHaveValue(/votre CV/);
  await field.fill('Mon brouillon');
  await page.locator('.hero-actions a[href="#contact"]').click();
  await expect(field).toHaveValue('Mon brouillon');
});

test('accessibilité automatisée et largeur du contenu', async ({ page }) => {
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  for (const view of ['page', 'fiche']) {
    if (view === 'fiche') await page.locator('.study-card a').first().click();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      .toBe(true);
    const violations = await page.evaluate(async () => {
      const axe = (window as typeof window & { axe: typeof import('axe-core') }).axe;
      const result = await axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      });
      return result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]);
    });
    expect(violations).toEqual([]);
  }
});

test('globe, sélection, pause et reprise', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByRole('button', { name: 'Sécurité', exact: true }).click();
  await expect(page.locator('.focus-link')).toHaveAttribute('href', '#cas/veille');
  const canvas = page.locator('canvas');
  await canvas.focus();
  await page.keyboard.press('ArrowRight');
  await page.getByLabel('Mettre l’animation en pause').click();
  await page.waitForTimeout(200);
  const read = () => canvas.evaluate((node) => (node as HTMLCanvasElement).toDataURL());
  const paused = await read();
  await page.waitForTimeout(180);
  expect((await read()) === paused).toBe(true);
  await page.getByLabel('Reprendre l’animation').click();
  await expect.poll(async () => (await read()) !== paused).toBe(true);
});

test('délai de contact conservé après actualisation', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('portfolio-contact', String(Date.now())));
  await page.reload();
  const send = page.locator('#contact button[type=submit]');
  await expect(send).toBeDisabled();
  await expect(send).toContainText('Réessayer');
  await page.evaluate(() => localStorage.removeItem('portfolio-contact'));
  await expect(send).toBeEnabled();
});

test('envoi simulé du formulaire compilé, sans appel externe', async ({ page }) => {
  await page.route('**/assets/es-*.js', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `export default {send:async (_service, _template, data) => {
        document.body.dataset.sent = data.message;
        return { status: 200 };
    }};`,
    }),
  );
  await page.locator('#name').fill('Test local');
  await page.locator('#email').fill('test@example.com');
  await page.locator('#message').fill('Message de contrôle');
  await page.locator('#contact button[type=submit]').click();
  await expect(page.locator('body')).toHaveAttribute('data-sent', 'Message de contrôle');
  await expect(page.locator('#message')).toHaveValue('');
  await expect(page.locator('#contact button[type=submit]')).toBeDisabled();
});

test('le défilement animé atteint le formulaire depuis une fiche filtrée', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByRole('button', { name: 'Infrastructure', exact: true }).click();
  await page.locator('.study-card a').first().click();
  await page.getByText('Me poser une question').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('#message')).toHaveValue(/QuickNotes/);
  await expect(page.locator('#name')).toBeInViewport();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const header = document.querySelector('header')!.getBoundingClientRect();
        const contact = document.querySelector('#contact')!.getBoundingClientRect();
        return Math.abs(header.bottom - contact.top);
      }),
    )
    .toBeLessThan(3);
});
