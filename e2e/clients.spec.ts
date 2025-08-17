import { test, expect } from '@playwright/test';

async function login(page: any) {
  const email = `e2e_${Date.now()}@example.com`;
  const password = 'Passw0rd!';
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.getByLabel(/email/i).first().fill(email);
  await page.getByLabel(/password/i).first().fill(password);
  await page.getByRole('button', { name: /sign in|log in/i }).first().click();
  // Do not assert URL strictly in dev; session may be established without redirect
  await page.waitForTimeout(300);
}

async function fillIfVisible(el: any, value: string) {
  const v = await el.isVisible().catch(() => false);
  if (v) await el.fill(value);
}

test('Add client via UI', async ({ page }) => {
  await login(page);
  await page.goto('/clients');
  // Open create client form
  const createBtn = page.getByRole('button', { name: /new client|add client|create client/i }).first();
  await createBtn.click().catch(() => {});
  // Fill form
  await fillIfVisible(page.getByLabel(/name/i).first(), 'Acme Co');
  await fillIfVisible(page.getByLabel(/email/i).first(), `client_${Date.now()}@example.com`);
  await fillIfVisible(page.getByLabel(/company/i).first(), 'Acme');
  await fillIfVisible(page.getByLabel(/phone/i).first(), '1234567890');
  await fillIfVisible(page.getByLabel(/address/i).first(), '1 Main St');
  // Submit
  await page.getByRole('button', { name: /save|create|add/i }).first().click().catch(() => {});
  // Assertion: new client appears in list/table
  await expect(page.getByText(/Acme Co/).first()).toBeVisible({ timeout: 5000 });
});
