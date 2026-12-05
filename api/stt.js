import { guard, readRaw } from '../lib/common.js';
const E = process.env;
export const config = { api: { bodyParser: false } };
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!(await guard(req, res, 30))) return;
  if (!E.GROQ_API_KEY) return res.status(503).json({ error: 'GROQ_API_KEY belum diisi.' });
  try {
    const buf = await readRaw(req);
    if (!buf.length) return res.status(400).json({ error: 'Audio tidak ada.' });
    const fd = new FormData();
    fd.append('file', new Blob([buf], { type: req.headers['content-type'] || 'audio/webm' }), 'a.webm');
    fd.append('model', E.GROQ_STT_MODEL || 'whisper-large-v3-turbo');
    const r = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: `Bearer ${E.GROQ_API_KEY}` }, body: fd });
    if (!r.ok) return res.status(502).json({ error: `STT gagal (${r.status}).` });
    res.json({ text: (await r.json()).text });
  } catch (e) { res.status(400).json({ error: e.message }); }
}
