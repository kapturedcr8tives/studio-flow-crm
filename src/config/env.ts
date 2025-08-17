// Typed environment variables accessor
export type Env = {
  VITE_SUPABASE_URL: string;
  VITE_SUPABASE_ANON_KEY: string;
  VITE_API_BASE?: string; // e.g., '' to rely on Vite proxy or 'http://localhost:3001'
};

function required<K extends keyof Env>(key: K, value: Env[K] | undefined): Env[K] {
  if (!value) {
    // Keep non-throw in dev to ease DX but warn
    if (import.meta.env.DEV) {
      console.warn(`[env] Missing ${String(key)}. Check .env or CI secrets.`);
      // Best-effort empty value for dev
      return '' as Env[K];
    }
    throw new Error(`Missing environment variable: ${String(key)}`);
  }
  return value;
}

export function getEnv(): Env {
  return {
    VITE_SUPABASE_URL: required('VITE_SUPABASE_URL', import.meta.env.VITE_SUPABASE_URL),
    VITE_SUPABASE_ANON_KEY: required('VITE_SUPABASE_ANON_KEY', import.meta.env.VITE_SUPABASE_ANON_KEY),
    VITE_API_BASE: import.meta.env.VITE_API_BASE || '',
  } as Env;
}
