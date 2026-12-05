import { q, cleanErr } from '../lib/db.js';
const E = process.env;
export default async function handler(_, res) {
  let dbok = false, dberror = null, memory = true;
  if (E.DATABASE_URL) {
    try { await q('SELECT 1'); dbok = true; memory = ((await q("SELECT value FROM settings WHERE key='memory'"))[0]?.value ?? 'on') === 'on'; }
    catch (e) { dberror = cleanErr(e); }
  }
  res.json({ ok: true, groq: !!E.GROQ_API_KEY, fish: !!(E.FISH_API_KEY && E.FISH_VOICE_ID), token: !!E.APP_TOKEN, db: !!E.DATABASE_URL, dbok, dberror, memory });
}
