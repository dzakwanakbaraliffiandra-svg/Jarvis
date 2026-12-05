import pg from 'pg';
const SCHEMA = `CREATE TABLE IF NOT EXISTS messages(id SERIAL PRIMARY KEY, role TEXT NOT NULL, content TEXT NOT NULL, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS memories(id SERIAL PRIMARY KEY, content TEXT NOT NULL UNIQUE, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS tool_log(id SERIAL PRIMARY KEY, tool TEXT, args TEXT, status TEXT, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS rate(k TEXT, w BIGINT, n INT DEFAULT 0, PRIMARY KEY(k, w));
CREATE INDEX IF NOT EXISTS idx_messages_id ON messages(id DESC);`;
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 1, idleTimeoutMillis: 10_000 });
let ready;
export async function q(sql, params = []) {
  ready ??= pool.query(SCHEMA).catch(e => { ready = undefined; throw e; });
  await ready;
  return (await pool.query(sql, params)).rows;
}
export const setting = async (k, d) => (await q('SELECT value FROM settings WHERE key=$1', [k]))[0]?.value ?? d;
export const cleanErr = e => String(e?.message || e).replace(/postgres(ql)?:\/\/\S+/g, '[db-url]').slice(0, 200);
