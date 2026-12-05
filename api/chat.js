import { q, setting } from '../lib/db.js';
import { guard, SYSTEM, SECRET, pickModel, groqStream, consume } from '../lib/common.js';
import { TOOLS, runTool, toolSpecs } from '../tools.js';
const E = process.env;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!(await guard(req, res, 30))) return;
  const text = String(req.body?.message || '').trim().slice(0, 8000);
  const mode = ['auto', 'fast', 'smart'].includes(req.body?.mode) ? req.body.mode : 'auto';
  if (!text) return res.status(400).json({ error: 'Pesan kosong.' });
  if (!E.GROQ_API_KEY) return res.status(503).json({ error: 'GROQ_API_KEY belum diisi.' });

  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform' });
  const send = o => res.write(`data: ${JSON.stringify(o)}\n\n`);
  const ac = new AbortController();
  req.on('close', () => ac.abort());
  const timer = setTimeout(() => ac.abort(), 55_000);
  try {
    const useMem = (await setting('memory', 'on')) === 'on';
    const mem = useMem ? (await q('SELECT content FROM memories ORDER BY id DESC LIMIT 20')).map(m => '- ' + m.content).join('\n') : '';
    const history = (await q('SELECT role, content FROM messages ORDER BY id DESC LIMIT 12')).reverse();
    const messages = [{ role: 'system', content: SYSTEM + (mem ? `\n\nMemori pengguna:\n${mem}` : '') }, ...history, { role: 'user', content: text }];
    await q('INSERT INTO messages(role,content) VALUES($1,$2)', ['user', text]);
    const model = pickModel(mode, text);
    send({ model });
    let answer = '';
    const onText = t => { answer += t; send({ t }); };

    for (let step = 0; step < 3; step++) {
      const calls = await consume(await groqStream({ model, messages, tools: toolSpecs(), tool_choice: 'auto' }, ac.signal), onText);
      if (!calls.length) break;
      messages.push({ role: 'assistant', content: null, tool_calls: calls });
      for (const c of calls) {
        const name = c.function.name; let args = {};
        try { args = JSON.parse(c.function.arguments || '{}'); } catch {}
        send({ tool: name, status: 'running' });
        const tool = TOOLS[name]; let out;
        if (!tool) out = { error: 'Tool tidak dikenal.' };
        else if (tool.permission !== 'safe') out = { error: 'Butuh konfirmasi pengguna; belum didukung.' };
        else if (name === 'remember') {
          if (!useMem) out = { error: 'Memori dinonaktifkan.' };
          else if (SECRET.test(args.content || '')) out = { error: 'Ditolak: tidak menyimpan kredensial/rahasia.' };
          else { await q('INSERT INTO memories(content) VALUES($1) ON CONFLICT DO NOTHING', [String(args.content).slice(0, 500)]); out = { saved: true }; }
        } else out = await runTool(name, args);
        await q('INSERT INTO tool_log(tool,args,status) VALUES($1,$2,$3)', [name, JSON.stringify(args).slice(0, 500), out.error ? 'error' : 'ok']);
        send({ tool: name, status: out.error ? 'error' : 'done' });
        messages.push({ role: 'tool', tool_call_id: c.id, content: JSON.stringify(out) });
      }
    }
    if (answer) await q('INSERT INTO messages(role,content) VALUES($1,$2)', ['assistant', answer]);
    send({ done: true });
  } catch (e) {
    send({ error: ac.signal.aborted ? 'Permintaan dibatalkan atau timeout.' : String(e.message).replace(/gsk_\w+/g, '***') });
  } finally { clearTimeout(timer); res.end(); }
}
