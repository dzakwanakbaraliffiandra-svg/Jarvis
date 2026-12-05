import pg from 'pg';
import fs from 'node:fs';
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 1, idleTimeoutMillis: 10_000 });
let ready;
export async function q(sql, params = []) {
  ready ??= pool.query(fs.readFileSync(new URL('../migrations/001_init.sql', import.meta.url), 'utf8'));
  await ready;
  return (await pool.query(sql, params)).rows;
}
export const setting = async (k, d) => (await q('SELECT value FROM settings WHERE key=$1', [k]))[0]?.value ?? d;
