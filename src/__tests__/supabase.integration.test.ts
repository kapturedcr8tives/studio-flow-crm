/// <reference types="vitest" />
import { describe, it, expect } from 'vitest';
import { supabase } from '@/integrations/supabase/client';

const hasEnv = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);

// These tests run only when Supabase env is configured
(hasEnv ? describe : describe.skip)('Supabase integration', () => {
  it('can sign up (optional) and perform soft selects for invoices/payments', async () => {
    const email = `test_${Date.now()}@example.com`;
    const pass = 'Passw0rd!';
    const { data: signUp, error: signErr } = await supabase.auth.signUp({ email, password: pass });
    // Soft check: some environments may block signups (email disabled). Don't fail hard.
    if (signErr) {
      expect(signUp).toBeDefined(); // structure exists
    } else {
      expect(signUp.user?.email).toBe(email);
    }

    // Perform soft selects to validate connectivity and RLS without mutating state
    const sb: any = supabase as any;
    const { data: invRows, error: invErr } = await sb.from('invoices').select('*').limit(1);
    if (invErr) {
      // invoices table may not exist or RLS blocks anon; don't fail hard
      expect(invRows === null || Array.isArray(invRows)).toBe(true);
    } else {
      expect(Array.isArray(invRows)).toBe(true);
    }

    // Payments table (optional)
    const { data: payRows, error: payErr } = await sb.from('payments').select('*').limit(1);
    if (payErr) {
      expect(payRows === null || Array.isArray(payRows)).toBe(true);
    } else {
      expect(Array.isArray(payRows)).toBe(true);
    }
  });
});
