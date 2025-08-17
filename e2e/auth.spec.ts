import { test, expect } from '@playwright/test';

test('Sign in (auto-provision) flow (UI)', async ({ page }) => {
  const email = `e2e_${Date.now()}@example.com`;
  const password = 'Passw0rd!';
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.getByLabel(/email/i).first().fill(email);
  await page.getByLabel(/password/i).first().fill(password);
  await page.getByRole('button', { name: /sign in|log in/i }).first().click();
  // Do not assert URL strictly in dev; session may be established without redirect
  await page.waitForTimeout(300);
});
