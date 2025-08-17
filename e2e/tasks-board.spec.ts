import { test, expect } from '@playwright/test';

// Scaffold: drag-and-drop persistence on Tasks board. Marked skipped until backend auth/session is stable in CI.
test.describe.skip('Tasks Board DnD persistence', () => {
  test('drag card from To Do to In Progress persists after reload', async ({ page }) => {
    // Precondition: user is authenticated; if login flow needed, add here.
    await page.goto('/tasks');

    // Create a task via UI
    await page.getByRole('button', { name: /new task/i }).click();
    await page.getByPlaceholder('Title').fill(`E2E DnD ${Date.now()}`);
    await page.getByRole('button', { name: /^create$/i }).click();
    const title = await page.getByText(/E2E DnD \d+/).textContent();

    // Switch to Board
    await page.getByRole('tab', { name: /board/i }).click();

    // Drag from To Do to In Progress (Playwright has DnD support)
    const card = page.locator('div.rounded-md.border').filter({ hasText: title || '' }).first();
    const inProgress = page.getByRole('heading', { name: /in progress/i });
    await card.dragTo(inProgress);

    // Verify visually
    await expect(page.getByRole('heading', { name: /in progress/i }).locator('..').locator('text=' + (title || ''))).toBeVisible();

    // Reload and ensure it persisted (server should have saved status)
    await page.reload();
    await page.getByRole('tab', { name: /board/i }).click();
    await expect(page.getByRole('heading', { name: /in progress/i }).locator('..').locator('text=' + (title || ''))).toBeVisible();
  });
});
