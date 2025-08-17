import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { api, type CreateInvoicePayload } from '@/lib/api';

const originalFetch = global.fetch;

describe('api layer', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
    localStorage.clear();
  });
  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('adds Authorization header when token present', async () => {
    localStorage.setItem('auth:token', 'abc');
    (global.fetch as any).mockResolvedValue({ ok: true, json: async () => ({ data: [] }) });
    await api.listInvoices();
    expect(global.fetch).toHaveBeenCalledWith('/api/invoices', expect.objectContaining({
      headers: expect.objectContaining({ Authorization: 'Bearer abc' }),
    }));
  });

  it('createInvoice posts payload and returns data', async () => {
    const payload: CreateInvoicePayload = {
      clientId: 'c1', amount: 100, tax: 10, status: 'sent', due_date: '2025-09-01', items: [],
    };
    (global.fetch as any).mockResolvedValue({ ok: true, text: async () => JSON.stringify({ data: { id: 'inv1', invoiceNumber: 'INV-1' } }) });
    const res = await api.createInvoice(payload as any);
    expect(res).toMatchObject({ id: 'inv1', invoiceNumber: 'INV-1' });
    expect(global.fetch).toHaveBeenCalledWith('/api/invoices', expect.objectContaining({ method: 'POST' }));
  });

  it('stripeCheckout returns checkout url', async () => {
    (global.fetch as any).mockResolvedValue({ ok: true, text: async () => JSON.stringify({ url: 'https://stripe.example' }) });
    const out = await api.stripeCheckout({ invoiceId: 'i1', successUrl: 'http://s', cancelUrl: 'http://c' });
    expect(out.url).toContain('http');
  });

  it('handles 204 responses gracefully', async () => {
    (global.fetch as any).mockResolvedValue({ ok: true, status: 204, text: async () => '' });
    const out = await api.trackView('tok');
    expect(out).toBeUndefined();
  });
});
