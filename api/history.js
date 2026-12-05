import { q } from '../lib/db.js';
import { guard } from '../lib/common.js';
export default async function handler(req, res) {
  if (req.method !== 'DELETE') return res.status(405).end();
  if (!(await guard(req, res))) return;
  await q('DELETE FROM messages'); res.json({ ok: true });
}
