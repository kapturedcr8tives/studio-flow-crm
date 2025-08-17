#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Client } from 'pg';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('[migrate] Missing DATABASE_URL in environment');
    process.exit(1);
  }

  const migrationsDir = path.join(__dirname, 'migrations');
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const client = new Client({ connectionString: url });
  await client.connect();

  await client.query(`CREATE TABLE IF NOT EXISTS _migrations (id serial primary key, name text unique, run_at timestamp not null default now());`);
  const ran = new Set((await client.query('SELECT name FROM _migrations')).rows.map((r) => r.name));

  for (const f of files) {
    if (ran.has(f)) {
      console.log(`[migrate] skip ${f}`);
      continue;
    }
    const sql = fs.readFileSync(path.join(migrationsDir, f), 'utf8');
    console.log(`[migrate] applying ${f}...`);
    await client.query('BEGIN');
    try {
      await client.query(sql);
      await client.query('INSERT INTO _migrations(name) VALUES($1)', [f]);
      await client.query('COMMIT');
      console.log(`[migrate] done ${f}`);
    } catch (e) {
      await client.query('ROLLBACK');
      console.error(`[migrate] failed ${f}:`, e.message);
      process.exit(1);
    }
  }

  await client.end();
  console.log('[migrate] all done');
}

main().catch((e) => {
  console.error('[migrate] fatal:', e);
  process.exit(1);
});
