# Handover guide: Jan Sampark Helpline

This guide is for Kunal Mahato's helpline team. The helpline is an initiative by Kunal Mahato and
runs at https://kunalmahato.com. Every account below (GitHub, Render, Meta, the domain) is in the
helpline's own name, so the team owns and controls all of it. Helpers, developers and reviewers
can be added as members and removed at any time.

## The three parts

### 1. WhatsApp bot (Hindi + English)
- "Hi" shows **112 / 108 first**, then the 11 areas: Jamshedpur city, Potka, Patamda, Boram,
  Ghatshila, Musabani, Dumaria, Dhalbhumgarh, Chakulia, Gurabandha, Baharagora.
- **Simple requests are answered automatically**: "Potka thana number", "Telco police",
  "hospital ka number", "BDO ka number", "H" for all helplines. If the area is missing, the bot asks for it.
- **Complaints**: "R" then the problem, or any longer message, photo or voice note. The bot logs a
  case (number like `JH-1712-0003`), sorts it Critical / High / Medium / Low, and gives the
  **nearest police station's number**. Hindi typed in English letters is understood ("aag", "chori", "paani nahi").
- **Emergencies** (fire, accident, violence, missing person, self-harm): the bot says call 112 now,
  plus the local police number (and Tele MANAS 14416 for self-harm).
- **Status**: sending the case number (for example `status JH-1712-0003`) gives the current status
  and the team's latest message. Sending a photo with the case number adds it to that case.

### 2. Citizen website (`/complaint`)
- Citizens log in with their mobile number and a 6-digit code sent on **WhatsApp**.
- They file a complaint (name, area, village/locality, category, details) and see all their
  complaints, the status, the nearest police station, and every message from the team.
- `/` is a public page listing all area-wise numbers.

### 3. Team dashboard (`/desk`, password login)
- All cases from WhatsApp and the website, Critical at the top, "Past target" when late.
- Search by case number, phone, name, police station or text. Filter by urgency and status.
- Each case shows the **nearest police station** with one-tap **Forward on WhatsApp** and
  **Forward by email** (to the station's official jhpolice.gov.in address), plus the block office numbers.
- Set status, assign a team member, tick "forwarded to police", add internal notes,
  and send a **message to the citizen** (appears on their website page, and on WhatsApp if they
  messaged in the last 24 hours).
- `/desk/people`: everyone who has contacted the helpline, with their number of cases.

**About police forwarding:** the system cannot file an FIR. A team member reviews each complaint
and forwards it to the station with one tap, so false or duplicate complaints don't go to the police.
Citizens are always told to visit the station or call 112 for an FIR.

## Recommended hosting: Render (Singapore region)

Render runs the app and the database for you (no server to maintain), takes card payment, and
this project includes a one-click setup file (`render.yaml`).

| Item | Plan | Approx. cost |
|---|---|---|
| Website + bot | Render web service, 512 MB | $7 / month |
| Database | Render Postgres, 256 MB (upgrade to 1 GB at $19 when cases grow) | $6 / month |
| Workspace | Hobby (free) to start; Pro ($25/month) if several team members manage hosting | $0 |
| Domain name (optional) | e.g. a `.in` domain from any registrar | about ₹700 to ₹1,000 / year |
| **Total hosting** | | **about $13 / month (≈ ₹1,100)** |

Prices from render.com/pricing (Dec 2026); check before buying. Alternatives: Macaly
(after its plan is upgraded), or a Hostinger India VPS from about ₹599/month (cheaper, but someone
technical must maintain the server).

## WhatsApp costs (Meta)

- Receiving messages from citizens is free.
- Since 1 Oct 2026, in India the first **1,000 bot replies per month per number are free**; after that
  about ₹0.12 to ₹0.15 per reply (sources differ; check Meta's India rate card).
- Website login codes use an "Authentication" template, about the same per-message price.
- Example: 5,000 replies + 500 login codes in a month is roughly ₹520 to ₹650.
- A payment method must be added in Meta Business, or Meta stops delivering replies.

## Step by step

1. **Helpline email**: create one email for the helpline. Use it for every account below.
2. **Code**: create a GitHub account, create a **private** repository, upload this folder
   (everything except `node_modules` and `.next`).
3. **Hosting**: sign up at render.com with the helpline email and add a card. Click
   **New > Blueprint**, pick the repository. Render creates the website and database from `render.yaml`.
   Fill in the settings it asks for (see `.env.example` for what each one means):
   - `DESK_USERS`: team logins, e.g. `kunal:a-long-password,office:another-long-password`
   - `PUBLIC_URL`: the site address Render gives you (or your domain later)
   - the WhatsApp values from step 4 (you can add them later and redeploy).
4. **WhatsApp**:
   1. business.facebook.com: create a Business portfolio in the helpline's name.
   2. developers.facebook.com: create an app (type "Business"), add the **WhatsApp** product.
   3. WhatsApp > API Setup: add a **new SIM number not already on WhatsApp**, verify it by SMS,
      set the display name (e.g. "Jan Sampark Helpline").
   4. Business settings > System users: create one, give it the app and WhatsApp account, generate a
      permanent token → `WHATSAPP_TOKEN`. Copy the Phone number ID → `WHATSAPP_PHONE_NUMBER_ID`.
      App settings > Basic > App secret → `META_APP_SECRET`.
   5. WhatsApp > Configuration > Webhook: callback URL `https://<your site>/api/whatsapp`, verify token =
      the word you chose for `WHATSAPP_VERIFY_TOKEN`. Subscribe to **messages**.
   6. WhatsApp Manager > Message templates: create an **Authentication** template named `login_code`
      with a "Copy code" button. Once approved, set `WHATSAPP_OTP_TEMPLATE=login_code`.
   7. Add a payment method and complete **Business verification**.
5. **Test** with three phones: "Hi", an area number, "Potka thana number", "R" + a problem, a photo,
   the status check, and a website complaint. Check everything appears on `/desk`.
6. **Domain (optional)**: buy a domain, add it in Render > Settings > Custom domains, then update
   `PUBLIC_URL` and the Meta webhook URL.

## Keeping numbers correct

All numbers are in `data/directory.json`, taken from the official East Singhbhum district pages
(jamshedpur.nic.in telephone directory and police list), read on 17 Dec 2026.

- **Before launch, call every number once.** Officer mobiles change when officers are transferred.
- Needs checking: Kowali PS (the official page shows only 9 digits, so it is hidden until fixed),
  Kamalpur PS (listed under Patamda) and Jadugora PS (listed under Musabani): confirm their block.
  Olidih PS and Bodam PS have no official email listed.
- To change a number: open `data/directory.json` on GitHub, click the pencil, edit, "Commit changes".
  Render updates the site and bot by itself in a few minutes.
- Re-check all numbers every 3 months.

## Daily use

- Check `/desk` several times a day; Critical cases first (target 15 minutes).
- Targets: Critical 15 min, High 24 h, Medium 3 days, Low 7 days.
- Photos and voice notes open from the desk for about 30 days (Meta deletes them after); save
  important ones to the helpline's own drive.

## Privacy and security

Cases hold citizens' names, numbers and problems. Under India's data protection law (DPDP Act 2023)
the helpline team is responsible for this data.
- Give desk logins only to the team, use long passwords, remove people who leave (edit `DESK_USERS`).
- Never share case details publicly; forward to police only what the case needs.
- Never turn on `OTP_DEMO_MODE` on the live site.
- Render keeps database backups (point-in-time recovery); download a backup monthly as well.

## Government schemes section

`/schemes` on the website and **S** (or a scheme name like "pension", "ayushman card kaise banega")
in the bot show 18 current central and Jharkhand schemes: benefit, who can apply, how to apply,
official link and helpline. Data is in `data/schemes.json` (compiled 23 Dec 2026).
- Re-check every scheme's official link every 3 months, and whenever a budget or new scheme is announced.
- Before launch, open these links once (they could not be checked automatically): gscc.jharkhand.gov.in
  (Guruji card), aahar.jharkhand.gov.in (ration), and the jharkhand.gov.in pages for Abua Awas,
  Sarvjan Pension, Abua Swasthya and Savitribai Phule; replace them with the exact scheme page if available.
- Complaints about a scheme (money not received, bribe asked) are logged as cases automatically.
