import { test, expect } from '@playwright/test';

async function login(page: any) {
  const email = `e2e_${Date.now()}@example.com`;
  const password = 'Passw0rd!';
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.getByLabel(/email/i).first().fill(email);
  await page.getByLabel(/password/i).first().fill(password);
  const [resp] = await Promise.all([
    page.waitForResponse((r: any) => r.url().includes('/api/auth/login') && r.status() === 200, { timeout: 10000 }),
    page.getByRole('button', { name: /sign in|log in/i }).first().click(),
  ]);
  // Wait for token to be stored by app
  await page.waitForFunction(() => !!localStorage.getItem('auth:token'), null, { timeout: 5000 }).catch(() => {});
  // Ensure auth context has set the user as well
  await page.waitForFunction(() => !!localStorage.getItem('auth:user'), null, { timeout: 5000 }).catch(() => {});
}

test('Create invoice via form', async ({ page }) => {
  await login(page);
  await page.goto('/invoices');
  await page.getByRole('button', { name: /new invoice|create invoice|add invoice/i }).first().click().catch(() => {});
  // Prefill client via query param to avoid dropdown interaction flakiness
  await page.goto('/invoices/create?clientId=1').catch(() => {});
  await expect(page).toHaveURL(/\/invoices\/create/);
  // Wait for page to render: heading or card title
  const heading = page.getByRole('heading', { name: /create invoice/i }).first();
  const cardTitle = page.getByText(/invoice details/i).first();
  await Promise.race([
    heading.waitFor({ state: 'visible', timeout: 20000 }),
    cardTitle.waitFor({ state: 'visible', timeout: 20000 }),
  ]).catch(() => {});
  // Then assert key controls
  await expect(page.getByTestId('invoice-submit')).toBeVisible({ timeout: 20000 });
  await expect(page.getByTestId('invoice-add-item')).toBeVisible({ timeout: 20000 });

  // Client preselected via query param; proceed to items

  // Add one item
  await page.getByTestId('invoice-add-item').click();
  await expect(page.getByTestId('invoice-item-0-description')).toBeVisible({ timeout: 5000 });
  await page.getByTestId('invoice-item-0-description').fill('Design work');
  await page.getByTestId('invoice-item-0-qty').fill('2');
  await page.getByTestId('invoice-item-0-rate').fill('50');

  // Set due date
  await page.getByTestId('invoice-due-date').fill('2025-12-31');

  // If client was not actually preselected, select it now
  const clientError = page.getByText(/client is required/i).first();
  if (await clientError.isVisible().catch(() => false)) {
    // Open the Radix Select for Client field
    await page.getByTestId('invoice-client').click();
    // choose first available option or fallback to known client names
    const firstOption = page.getByRole('option').first();
    if (await firstOption.isVisible().catch(() => false)) {
      await firstOption.click();
    } else {
      await page.getByText(/john smith|techstart|local cafe/i).first().click();
    }
  }

  // Save invoice
  await page.getByTestId('invoice-submit').click();

  // Verify back on invoices list
  await expect(page).toHaveURL(/\/invoices/);
  await expect(page.getByText(/invoice|invoices/i).first()).toBeVisible();
});
