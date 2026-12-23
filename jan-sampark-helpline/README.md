# Jan Sampark Helpline (East Singhbhum)

WhatsApp helpline bot, citizen complaint website and team dashboard, owned and run by the MP's office.

- `/` public page: area-wise police, hospital, block office and helpline numbers.
- `/complaint` citizen website: WhatsApp-code login, file and track complaints.
- `/api/whatsapp` WhatsApp webhook (Meta WhatsApp Cloud API).
- `/desk` and `/desk/people` team dashboard (login from `DESK_USERS`).
- `data/directory.json` every phone number. Edit this file to update numbers.

Setup for the office: see **HANDOVER.md**. One-click hosting: `render.yaml` (Render Blueprint).

## For a developer
- Next.js 15 (App Router), plain JavaScript, Postgres via `postgres`. Tables are created automatically.
- Without `DATABASE_URL` it runs with in-memory storage (testing only).
- `npm install`, `npm test` (22 bot/login tests), `npm run build`, `npm start`.
- Runs on any Node 20+ host: Render, Vercel, Railway, a VPS, or Macaly.
