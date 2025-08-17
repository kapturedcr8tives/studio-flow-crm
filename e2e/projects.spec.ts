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

test('Create project flow', async ({ page }) => {
  await login(page);
  // Open create dialog via query param for reliability
  await page.goto('/projects?new=1');
  // Ensure form is visible before interacting (dialog content may render in a portal)
  await expect(page.getByLabel(/project name/i).first()).toBeVisible({ timeout: 10000 });

  // Fill required fields in ProjectForm
  const name = `Website Redesign ${Date.now()}`;
  await page.getByLabel(/project name/i).first().fill(name);
  // Open client select and choose first option
  await page.getByText(/select client/i).first().click();
  await page.getByRole('option').first().click();
  // Dates
  await page.getByLabel(/start date/i).first().fill('2025-01-01');
  await page.getByLabel(/deadline/i).first().fill('2025-12-31');
  // Budget
  await page.getByLabel(/budget/i).first().fill('10000');

  // Submit with exact label
  await page.getByRole('button', { name: /save project/i }).first().click();

  // Verify still on projects page and new name appears
  await expect(page).toHaveURL(/\/projects/);
  await expect(page.getByText(name).first()).toBeVisible({ timeout: 5000 });
});
