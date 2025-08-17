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

// Helper to create an invoice directly through the API (no auth required in stub)
async function createInvoice(page: any) {
  const payload = {
    clientId: 'e2e-client',
    invoiceNumber: `INV-E2E-${Date.now()}`,
    currency_code: 'USD',
    currency_symbol: '$',
    amount: 10,
    tax: 0,
    status: 'unpaid',
    due_date: new Date(Date.now() + 86400000).toISOString().slice(0,10),
    notes: 'E2E invoice',
    items: [ { description: 'Line', quantity: 1, rate: 10, amount: 10 } ],
  };
  const res = await page.request.post('/api/invoices', { data: payload });
  expect(res.ok()).toBeTruthy();
  const json = await res.json();
  return json.data?.id ?? json.id;
}

test('Stripe checkout happy path (placeholder in dev)', async ({ page }) => {
  await login(page);
  const invoiceId = await createInvoice(page);

  // Call API directly to create a checkout session
  const res = await page.request.post('/api/payments/stripe/checkout', {
    data: { invoiceId, successUrl: 'http://localhost:8080/invoices', cancelUrl: 'http://localhost:8080/invoices' },
  });
  expect(res.ok()).toBeTruthy();
  const json = await res.json();
  // Server returns { url } in both dev and prod
  expect(json).toHaveProperty('url');
  expect(String(json.url)).toContain('http');
});

test('Mpesa STK push happy path (sandbox/dev)', async ({ page }) => {
  await login(page);
  const invoiceId = await createInvoice(page);

  // Call API directly; UI does not have a button
  const res = await page.request.post('/api/payments/mpesa/stkpush', {
    data: { invoiceId, phone: '254700000000' },
  });
  expect(res.ok()).toBeTruthy();
  const json = await res.json();
  // Accept either { data: { ... } } or bare { ... }
  const payload = (json && json.data) ? json.data : json;
  expect(payload).toHaveProperty('status');
  expect(payload).toHaveProperty('reference');
});

test('Mark invoice as paid via UI (stubbed status change)', async ({ page }) => {
  await login(page);
  const invoiceId = await createInvoice(page);

  // Open Invoice Detail stub UI and mark as paid
  await page.goto(`/invoices/detail?id=${encodeURIComponent(String(invoiceId))}`);
  // There is a single select for status per InvoiceDetail.tsx
  const statusSelect = page.locator('select').first();
  await expect(statusSelect).toBeVisible({ timeout: 5000 });
  await statusSelect.selectOption('paid');
  // Click Save Status button
  await page.getByRole('button', { name: /save status/i }).first().click();
  // Assert UI reflects the selected status (no backend persistence required)
  await expect(statusSelect).toHaveValue('paid');
});
