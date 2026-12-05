# JARVIS AI (Vercel)
1. Buat database Postgres (Neon / Vercel Postgres) dan salin `DATABASE_URL`.
2. Push folder ini ke GitHub, import di Vercel.
3. Isi Environment Variables sesuai `.env.example` (APP_TOKEN, DATABASE_URL, GROQ_*, FISH_*).
4. Deploy. Tabel dibuat otomatis dari `migrations/001_init.sql` saat request pertama.
Lokal: `npm i`, `npx vercel dev`. Tes: `npm test`.
Batas: rekaman suara maks 4 MB (batas body Vercel); jawaban streaming maks ~55 dtk.
