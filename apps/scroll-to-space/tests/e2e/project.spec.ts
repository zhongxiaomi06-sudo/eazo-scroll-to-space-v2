import { expect, test } from '@playwright/test';
import { expectHealthyEntrance, setDeterministicLocale, watchPageFailures } from '../../../../tests/e2e/support';

test.beforeEach(async ({ page }) => setDeterministicLocale(page, ['eazo.scroll-to-space.locale']));

test('begins ascent from the current city entrance', async ({ page }) => {
  const failures = watchPageFailures(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button', { name: 'Begin ascent' })).toBeVisible();
  await page.getByRole('button', { name: 'Begin ascent' }).click();
  await expect(page.locator('.journey')).toBeVisible();
  await expect(page.getByText('Washington, D.C. · Troposphere')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sound on' })).toBeVisible();
  await expect(page.locator('body')).not.toContainText(/[\u3400-\u9fff]/);
  await expectHealthyEntrance(page, failures);
});
