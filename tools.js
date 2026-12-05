// Registry tool pusat. permission: 'safe' (otomatis) | 'confirm' (butuh persetujuan; belum diaktifkan).
export const TOOLS = {
  get_time: {
    description: 'Dapatkan tanggal dan waktu saat ini di server.',
    permission: 'safe',
    parameters: { type: 'object', properties: {}, additionalProperties: false },
    run: () => ({ iso: new Date().toISOString(), local: new Date().toLocaleString('id-ID') })
  },
  remember: {
    description: 'Simpan satu fakta/preferensi penting pengguna ke memori jangka panjang. Hanya jika pengguna meminta mengingat. Jangan simpan rahasia.',
    permission: 'safe',
    parameters: { type: 'object', properties: { content: { type: 'string' } }, required: ['content'] },
    run: null // ditangani di server.js (butuh akses DB)
  }
};
export const toolSpecs = () => Object.entries(TOOLS).map(([name, t]) => ({ type: 'function', function: { name, description: t.description, parameters: t.parameters } }));
export const runTool = async (name, args) => {
  try { return await TOOLS[name].run(args); } catch (e) { return { error: e.message }; }
};
