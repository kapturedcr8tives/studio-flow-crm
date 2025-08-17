import { test } from '@playwright/test';

// Placeholders to be implemented when UI affordances for edit/delete are finalized.
// Keep skipped to avoid CI flakiness until backend/session flows are stable.

test.describe.skip('Tasks CRUD (Edit/Delete)', () => {
  test('edit a task title and see persistence after reload', async ({ page }) => {
    await page.goto('/tasks');
    // Create
    await page.getByRole('button', { name: /new task/i }).click();
    await page.getByPlaceholder('Title').fill(`E2E Edit ${Date.now()}`);
    await page.getByRole('button', { name: /^create$/i }).click();

    // TODO: open edit UI (depends on app controls), change title, save
    // await page.getByRole('button', { name: /edit/i }).first().click();
    // await page.getByLabel(/title/i).fill('Updated Title');
    // await page.getByRole('button', { name: /save/i }).click();

    // TODO: reload and verify updated title visible
  });

  test('delete a task and confirm it disappears and remains deleted after reload', async ({ page }) => {
    await page.goto('/tasks');
    // Create
    await page.getByRole('button', { name: /new task/i }).click();
    await page.getByPlaceholder('Title').fill(`E2E Delete ${Date.now()}`);
    await page.getByRole('button', { name: /^create$/i }).click();

    // TODO: trigger delete (depends on app controls)
    // await page.getByRole('button', { name: /delete/i }).first().click();
    // await page.getByRole('button', { name: /confirm/i }).click();

    // TODO: assert item not visible, reload, still not visible
  });
});
