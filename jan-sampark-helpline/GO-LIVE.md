# Go-live checklist (office account: kunalmahatohelpline@gmail.com)

Do these yourself, signed in as the helpline Gmail. Never share passwords or codes in chat.

## 0. Secure the Gmail (5 min)
1. Change the Gmail password (it was posted in chat).
2. Turn on 2-Step Verification: myaccount.google.com > Security.

## 1. GitHub: store the code (10 min)
1. github.com > Sign up with the helpline Gmail.
2. "+" (top right) > New repository > name `jan-sampark-helpline` > **Private** > Create.
3. Click "uploading an existing file". Unzip `jan-sampark-helpline.zip` and drag ALL files and folders in. Commit.

## 2. Render: put it online (15 min, needs a card, about $13/month)
1. render.com > Sign up > "GitHub" (use the helpline GitHub account). Add a card under Billing.
2. New > **Blueprint** > pick `jan-sampark-helpline` > it shows the website + database.
3. Fill in when asked:
   - `DESK_USERS` = `kunal:<long password>,office:<another long password>` (team logins)
   - leave the WhatsApp boxes empty for now
4. Click **Apply**. Wait for "Live". Copy the address (like `https://jan-sampark-helpline.onrender.com`).
5. Open the website: Environment > set `PUBLIC_URL` to that address > Save.
6. Check: open the address (contacts page) and `/desk` (log in with DESK_USERS).

## 3. Meta WhatsApp: connect the bot (30 min + Meta review time)
Have ready: a NEW SIM that is not on WhatsApp.
1. business.facebook.com > Create a Business portfolio (office name, helpline Gmail).
2. developers.facebook.com > My Apps > Create app > "Business" > add **WhatsApp**.
3. WhatsApp > API Setup > Add phone number > verify by SMS. Display name: "Jan Sampark Helpline".
4. Business settings > System users > Add (Admin) > Assign the app + WhatsApp account > Generate token
   (permissions: whatsapp_business_messaging, whatsapp_business_management, never expires).
5. Put into Render > Environment:
   - `WHATSAPP_TOKEN` = that token
   - `WHATSAPP_PHONE_NUMBER_ID` = from API Setup
   - `META_APP_SECRET` = App settings > Basic > App secret
   - `WHATSAPP_VERIFY_TOKEN` = any secret word you choose
   - `WHATSAPP_PUBLIC_NUMBER` = the helpline number, like 91XXXXXXXXXX
6. WhatsApp > Configuration > Webhook: URL `<your address>/api/whatsapp`, verify token = same word > Verify > subscribe **messages**.
7. WhatsApp Manager > Message templates > Create > **Authentication** > name `login_code`, "Copy code" button. When approved, set `WHATSAPP_OTP_TEMPLATE=login_code` in Render.
8. Add a payment method in Meta Business, then start **Business verification**.

## 3b. WhatsApp announcements and campaigns (after step 3)
People join by sending **JOIN** to the helpline number (STOP to leave). The admin panel's **Updates & WhatsApp** page can then send any announcement to everyone who joined (or only one area).

1. In WhatsApp Manager → Message templates → Create template. Name `public_update`, language **Hindi**.
   - Category **Utility** for alerts and service updates (about ₹0.115 + GST per message), or **Marketing** for campaigns and event promotion (about ₹0.86 + GST per message). Meta decides the final category.
   - Body (exactly three variables):
     `{{1}}` new line `{{2}}` new line `पूरी जानकारी / Details: {{3}}`
   - Add a footer: `STOP भेजकर सूचनाएं बंद करें / Send STOP to stop`
2. When Meta approves it, add in Render → Environment: `WHATSAPP_UPDATE_TEMPLATE=public_update`, `WHATSAPP_UPDATE_LANG=hi`, and `PUBLIC_URL=https://<your site address>`.
3. The "Send to subscribers" button turns on. Each send is logged under Broadcast history.

Until then, "Share on WhatsApp" opens WhatsApp with the announcement ready to forward to groups or a WhatsApp Channel (free, done by hand).
Rates are Meta's India card from 1 Oct 2026 as reported by resellers; check Meta's pricing page before a large campaign.

## 4. Tell Claude "it's live" with the address
Claude then tests the bot, website and desk end to end and fixes anything.
Before announcing publicly: call every number in `data/directory.json` once.
