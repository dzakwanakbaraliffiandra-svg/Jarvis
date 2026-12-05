import { setting } from '../lib/db.js';
const E = process.env;
export default async function handler(_, res) {
  let memory = true;
  try { memory = (await setting('memory', 'on')) === 'on'; } catch {}
  res.json({ ok: true, groq: !!E.GROQ_API_KEY, fish: !!(E.FISH_API_KEY && E.FISH_VOICE_ID), db: !!E.DATABASE_URL, memory });
}
