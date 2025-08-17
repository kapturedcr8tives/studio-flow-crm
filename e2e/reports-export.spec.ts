import { test, expect } from '@playwright/test';

async function login(page: any) {
  const email = `e2e_${Date.now()}@example.com`;
  const password = 'Passw0rd!';
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.getByLabel(/email/i).first().fill(email);
  await page.getByLabel(/password/i).first().fill(password);
  await Promise.all([
    page.waitForResponse((r: any) => r.url().includes('/api/auth/login') && r.status() === 200, { timeout: 10000 }),
    page.getByRole('button', { name: /sign in|log in/i }).first().click(),
  ]);
  await page.waitForFunction(() => !!localStorage.getItem('auth:token'), null, { timeout: 5000 }).catch(() => {});
}

test.describe('Reports - CSV export', () => {
  test('exports revenue CSV', async ({ page, context }) => {
    await login(page);
    await page.goto('/reports');

    const [ download ] = await Promise.all([
      page.waitForEvent('download', { timeout: 10000 }),
      page.getByRole('button', { name: /export revenue csv/i }).click(),
    ]);

    const suggested = download.suggestedFilename();
    expect(suggested).toMatch(/revenue_\d{4}-\d{2}_to_\d{4}-\d{2}\.csv/);

    // Optionally save to temp to ensure it is a real file
    const path = await download.path();
    expect(path).toBeTruthy();
  });
});
