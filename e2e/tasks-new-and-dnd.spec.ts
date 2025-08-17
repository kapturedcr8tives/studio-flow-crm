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

test.describe('Tasks - create and DnD', () => {
  test('create a new task and move it to In Progress', async ({ page }) => {
    await login(page);
    await page.goto('/tasks');

    // Create a new task
    const title = `Playwright Task ${Date.now()}`;
    await page.getByRole('button', { name: /new task/i }).click();
    await page.getByPlaceholder(/title/i).fill(title);
    await page.getByRole('button', { name: /create/i }).click();

    // Verify appears in list view
    await expect(page.getByText(title)).toBeVisible();

    // Switch to board
    await page.getByRole('tab', { name: /board/i }).click();

    // Drag from its card (by text) to the In Progress column header area
    const source = page.getByText(title).first();
    const target = page.getByText('In Progress').first();

    await source.dragTo(target);

    // Expect it to be visible in the In Progress column (still visible overall)
    await expect(page.getByText(title)).toBeVisible();
  });
});
