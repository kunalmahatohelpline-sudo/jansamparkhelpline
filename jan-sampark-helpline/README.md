# Jan Sampark Helpline (East Singhbhum)

An initiative by Kunal Mahato, live at https://kunalmahato.com. A public website, a WhatsApp
helpline bot, a citizen complaint system and a team dashboard for East Singhbhum / Jamshedpur.

- `/` home page, `/about` (Kunal Mahato), `/numbers` area-wise police, hospital, block office and helpline numbers.
- `/complaint` citizen website: WhatsApp-code login, file and track complaints.
- `/schemes`, `/updates`, `/suggestions`, `/share` (poster and QR code), `/privacy`.
- `/api/whatsapp` WhatsApp webhook (Meta WhatsApp Cloud API).
- `/desk` team dashboard for complaints, `/admin` content panel (page text, photos, updates). Logins from `DESK_USERS`.
- `data/directory.json` every phone number; `data/schemes.json` government schemes.

**Reviewing or testing this code?** Start with **REVIEWING.md**.
Hosting and WhatsApp setup: **HANDOVER.md** and **GO-LIVE.md**.

## For a developer
- Next.js 15 (App Router), React 19, plain JavaScript, Postgres via `postgres`. Tables are created automatically.
- Without `DATABASE_URL` it runs with in-memory storage (testing only).
- `npm install`, `npm test`, `npm run build`, `npm start`. Settings are listed in `.env.example`.
- Hosted on Render (`render.yaml` at the repository root). Every change to `main` goes live in a few minutes.
