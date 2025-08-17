import { Pool } from 'pg';

let pool = null;
export function getPool() {
  if (pool) return pool;
  const { DATABASE_URL } = process.env;
  if (!DATABASE_URL) return null;
  pool = new Pool({ connectionString: DATABASE_URL });
  return pool;
}

export async function query(text, params) {
  const p = getPool();
  if (!p) throw new Error('DATABASE_URL not configured');
  const res = await p.query(text, params);
  return res;
}
