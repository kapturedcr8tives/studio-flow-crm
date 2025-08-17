export type FeatureFlagKey =
  | 'leadsModule'
  | 'paymentsStripe'
  | 'advancedInvoices'
  | 'aiAssists';

const defaults: Record<FeatureFlagKey, boolean> = {
  leadsModule: true,
  paymentsStripe: true,
  advancedInvoices: true,
  aiAssists: false,
};

export const featureFlags = {
  isEnabled(key: FeatureFlagKey): boolean {
    const envKey = `VITE_FLAG_${key}`.toUpperCase();
    const env = import.meta.env as unknown as Record<string, string | boolean | undefined>;
    const raw = env[envKey];
    if (raw === '0' || raw === 'false') return false;
    if (raw === '1' || raw === 'true') return true;
    return defaults[key];
  },
};
