import { describe, it, expect, beforeEach, vi } from 'vitest';
import { api } from '@/lib/api';


describe('payments API', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('stripeCheckout returns a url', async () => {
    const payload = { invoiceId: 'inv_1', successUrl: 'http://s', cancelUrl: 'http://c' };
    global.fetch = vi.fn().mockResolvedValue({ ok: true, text: async () => JSON.stringify({ data: { url: 'https://pay/stripe' } }) } as any);

    const res = await api.stripeCheckout(payload);

    expect(res).toEqual({ url: 'https://pay/stripe' });
    expect(global.fetch).toHaveBeenCalledWith('/api/payments/stripe/checkout', expect.objectContaining({
      method: 'POST',
      headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }));
  });

  it('mpesaStkPush returns reference', async () => {
    const payload = { invoiceId: 'inv_2', phone: '254700000000' } as const;
    global.fetch = vi.fn().mockResolvedValue({ ok: true, text: async () => JSON.stringify({ data: { status: 'initiated', reference: 'chk_123' } }) } as any);

    const res = await api.mpesaStkPush(payload);

    expect(res).toEqual({ status: 'initiated', reference: 'chk_123' });
    expect(global.fetch).toHaveBeenCalledWith('/api/payments/mpesa/stkpush', expect.objectContaining({
      method: 'POST',
      headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }));
  });
});
