import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const EN_ROUTES = [
  '/',
  '/docs/',
  '/docs/getting-started/',
  '/docs/guide/dashboard/',
  '/docs/merge-requests/creating/',
  '/docs/merge-requests/profiles/',
  '/docs/reference/settings/',
  '/docs/reference/commands/',
  '/docs/privacy-and-security/',
  '/docs/legal/',
  '/docs/changelog/',
];

const ES_ROUTES = [
  '/es/',
  '/es/docs/',
  '/es/docs/getting-started/',
  '/es/docs/guide/dashboard/',
  '/es/docs/merge-requests/creating/',
  '/es/docs/reference/settings/',
  '/es/docs/reference/commands/',
  '/es/docs/changelog/',
];

const manifest = JSON.parse(readFileSync(join(__dirname, '..', '..', 'package.json'), 'utf8'));

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

async function switchLocale(page: Page, targetLabel: 'English' | 'Español') {
  const toggle = page.locator('.navbar__toggle');
  if (await toggle.isVisible()) {
    await toggle.click();
    if (await page.locator('.navbar-sidebar__items--show-secondary').count()) {
      await page.locator('.navbar-sidebar__back').click();
    }
    const langMenu = page.locator('.navbar-sidebar .menu__link', { hasText: /Languages|Idiomas/ }).first();
    await langMenu.click();
    await page.locator('.navbar-sidebar a', { hasText: targetLabel }).first().click();
  } else {
    const dropdown = page.locator('.navbar .dropdown--right').first();
    await dropdown.hover();
    await dropdown.locator('.dropdown__menu a', { hasText: targetLabel }).first().click();
  }
}

for (const [locale, routes] of [
  ['en', EN_ROUTES],
  ['es', ES_ROUTES],
] as const) {
  const expectedEnbinarioHref = locale === 'es' ? 'https://enbinario.com/es/' : 'https://enbinario.com';
  for (const route of routes) {
    test.describe(route, () => {
      test('loads without errors, sets lang, and links back to EnBinario and the repository', async ({ page }) => {
        const errors = watchErrors(page);
        await page.goto(route);
        await expect(page.locator('html')).toHaveAttribute('lang', locale);
        await expect(page.locator('h1').first()).toBeVisible();
        await expect(page.locator(`footer a[href="${expectedEnbinarioHref}"]`).first()).toBeAttached();
        await expect(page.locator('footer a[href="https://github.com/en-binario/repohangar"]')).toBeAttached();
        expect(errors).toEqual([]);
      });

      for (const scheme of ['light', 'dark'] as const) {
        test(`has no axe violations (${scheme})`, async ({ page }) => {
          await page.emulateMedia({ colorScheme: scheme });
          await page.goto(route);
          await expect(page.locator('html')).toHaveAttribute('data-theme', scheme);
          const results = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
          expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
        });
      }

      test('has no horizontal page scroll', async ({ page }) => {
        await page.goto(route);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      });
    });
  }
}

for (const route of ['/docs/reference/settings/', '/es/docs/reference/settings/']) {
  test(`the settings reference (${route}) lists every setting with no unresolved NLS keys`, async ({ page }) => {
    await page.goto(route);
    const ids = Object.keys(manifest.contributes.configuration.properties);
    for (const id of ids) {
      const anchor = id.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await expect(page.locator(`h3#${anchor}`)).toContainText(id);
    }
    const text = await page.locator('main').innerText();
    expect(text).not.toMatch(/%[a-zA-Z0-9._-]+%/);
    const tablePrefix = route.startsWith('/es/') ? 'Tabla:' : 'Table:';
    await expect(page.locator(`div.table-region[aria-label^="${tablePrefix}"]`).first()).toBeAttached();
  });
}

for (const route of ['/docs/reference/commands/', '/es/docs/reference/commands/']) {
  test(`the commands reference (${route}) lists every command with no unresolved NLS keys`, async ({ page }) => {
    await page.goto(route);
    for (const c of manifest.contributes.commands) {
      await expect(
        page.locator('td code', { hasText: new RegExp(`^${c.command.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }),
      ).toBeAttached();
    }
    const text = await page.locator('main').innerText();
    expect(text).not.toMatch(/%[a-zA-Z0-9._-]+%/);
    const tablePrefix = route.startsWith('/es/') ? 'Tabla:' : 'Table:';
    await expect(page.locator(`div.table-region[aria-label^="${tablePrefix}"]`).first()).toBeAttached();
  });
}

for (const route of ['/', '/es/']) {
  test(`the home page (${route}) shows the demos with their alternative text`, async ({ page }) => {
    await page.goto(route);
    const images = page.locator('main img, header img');
    await expect(images).toHaveCount(6);
    for (const alt of await images.evaluateAll((els) => els.map((e) => e.getAttribute('alt')))) {
      expect(alt?.length ?? 0).toBeGreaterThan(20);
    }
  });
}

test('metadata (canonical, hreflang, og:image) is locale-aware', async ({ page }) => {
  await page.goto('/docs/getting-started/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://repohangar.enbinario.com/docs/getting-started/',
  );
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
    'href',
    'https://repohangar.enbinario.com/docs/getting-started/',
  );
  await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute(
    'href',
    'https://repohangar.enbinario.com/es/docs/getting-started/',
  );
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
    'href',
    'https://repohangar.enbinario.com/docs/getting-started/',
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    'https://repohangar.enbinario.com/img/social-card.png',
  );

  await page.goto('/es/docs/getting-started/');
  await expect(page.locator('div[role="banner"] a[href="/es/docs/getting-started/"]')).toBeAttached();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://repohangar.enbinario.com/es/docs/getting-started/',
  );
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
    'href',
    'https://repohangar.enbinario.com/docs/getting-started/',
  );
  await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute(
    'href',
    'https://repohangar.enbinario.com/es/docs/getting-started/',
  );
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
    'href',
    'https://repohangar.enbinario.com/docs/getting-started/',
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    'https://repohangar.enbinario.com/img/social-card-es.png',
  );
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    'content',
    'https://repohangar.enbinario.com/img/social-card-es.png',
  );
});

test('locale switcher toggles home and preserves doc paths', async ({ page }) => {
  await page.goto('/');
  await switchLocale(page, 'Español');
  await expect(page).toHaveURL(/\/es\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');

  await switchLocale(page, 'English');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await page.goto('/docs/getting-started/');
  await switchLocale(page, 'Español');
  await expect(page).toHaveURL(/\/es\/docs\/getting-started\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');

  await switchLocale(page, 'English');
  await expect(page).toHaveURL(/\/docs\/getting-started\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});
