import { guard } from '../lib/common.js';
const E = process.env;
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!(await guard(req, res, 30))) return;
  if (!E.FISH_API_KEY || !E.FISH_VOICE_ID) return res.status(503).json({ error: 'FISH_API_KEY / FISH_VOICE_ID belum diisi.' });
  const r = await fetch('https://api.fish.audio/v1/tts', {
    method: 'POST', headers: { Authorization: `Bearer ${E.FISH_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: String(req.body?.text || '').slice(0, 1500), reference_id: E.FISH_VOICE_ID, format: 'mp3' })
  });
  if (!r.ok) return res.status(502).json({ error: `TTS gagal (${r.status}).` });
  res.setHeader('Content-Type', 'audio/mpeg').send(Buffer.from(await r.arrayBuffer()));
}
