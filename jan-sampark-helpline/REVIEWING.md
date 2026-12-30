# Guide for reviewers and testers

Thank you for reviewing the Jan Sampark Helpline, an initiative by Kunal Mahato
(live at https://kunalmahato.com). Please read this before you start.

## Ground rules (confidentiality)
- **Test only on your own computer with test data.** Never use the live site's database, admin
  or desk logins, WhatsApp keys or Render account. You don't need them for a review.
- **Real citizens' complaints are never in this repository** and must never be added to it:
  no database exports, screenshots of real cases, or phone numbers of people who contacted the helpline.
- Don't copy this code, its content or its photos to other projects or share them outside the review.
- The photos of Kunal Mahato in `public/photos` are for this site only.
- If you find a security problem, tell the project owner privately first. Don't open a public issue about it.

## Run it on your computer (about 10 minutes)
Needs Node.js 20 or newer. The app is in the `jan-sampark-helpline` folder.

```bash
cd jan-sampark-helpline
cp .env.example .env.local     # test settings only, no real keys
npm ci
npm test                       # 31 tests for the WhatsApp bot, triage and logins
npm run build
npm start                      # opens on http://localhost:3000
```

- With `DATABASE_URL` empty, everything is stored in memory and is lost on restart. That is fine
  for testing. To test with Postgres, start a local Postgres and set `DATABASE_URL` and
  `DATABASE_SSL=disable` in `.env.local`. Tables are created automatically.
- Desk and admin login: `reviewer` / `test-only-password` (from `.env.example`). Go to `/desk` and `/admin`.
- Citizen login on `/complaint`: with `OTP_DEMO_MODE=1` the 6-digit code is shown on screen
  instead of sent on WhatsApp. Use any made-up mobile number.
- WhatsApp bot: the tests in `tests/bot.test.mjs` show how messages are handled without Meta.
  A real WhatsApp test needs a separate Meta test app; ask the owner before setting one up.

## Where things are
| Path | What it is |
|---|---|
| `app/` | pages (Next.js 15 App Router), server actions, the WhatsApp webhook `app/api/whatsapp` |
| `lib/bot.js`, `lib/triage.js` | bot replies and Critical / High / Medium / Low sorting |
| `lib/store.js` | database (Postgres, or in-memory when no `DATABASE_URL`) |
| `lib/staff.js`, `middleware.js` | desk and admin login (signed cookie) |
| `data/directory.json`, `data/schemes.json` | official phone numbers and schemes |
| `render.yaml` (repository root) | hosting setup on Render; the copy inside the folder is older |

Some files at the repository root (README.md, package.json and others) are old copies from the
first upload. The real app is the `jan-sampark-helpline` folder.

## Suggesting changes
Every change to the `main` branch goes live on kunalmahato.com within minutes, so please never
change `main` directly.
1. Create a branch, for example `review/fix-login-timeout`.
2. Make your change, run `npm test` and `npm run build`.
3. Open a **pull request** into `main` that says what you changed, why, and how you tested it.
   Include screenshots for visual changes.
4. The project owner reviews and merges it. Small notes and questions can go in GitHub Issues
   (but not security problems, see above).

## Known gaps worth looking at
- No automatic test run on GitHub (CI) yet; tests are run by hand.
- No staging site: test on your own computer only.
- Phone numbers in `data/directory.json` come from official district pages and still need a call check.
- Photos are small (about 400 to 1,280 px).
