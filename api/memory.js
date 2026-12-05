import { q } from '../lib/db.js';
import { guard } from '../lib/common.js';
// GET = daftar | DELETE ?id=N = hapus satu | POST {on:true|false} = aktif/nonaktif
export default async function handler(req, res) {
  if (!(await guard(req, res))) return;
  if (req.method === 'GET') return res.json(await q('SELECT id, content FROM memories ORDER BY id DESC'));
  if (req.method === 'DELETE') { await q('DELETE FROM memories WHERE id=$1', [parseInt(req.query.id, 10) || 0]); return res.json({ ok: true }); }
  if (req.method === 'POST') {
    await q("INSERT INTO settings(key,value) VALUES('memory',$1) ON CONFLICT(key) DO UPDATE SET value=$1", [req.body?.on ? 'on' : 'off']);
    return res.json({ ok: true });
  }
  res.status(405).end();
}
