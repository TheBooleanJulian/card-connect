<p align="center"><img src=".github/assets/hero.png" alt="Card Connect: Telegram bot that turns a name-card photo into a saved contact, a WhatsApp greeting, background intel and a follow-up pipeline" width="100%"></p>

<div align="center">

# Card Connect

**A Telegram bot that turns a name-card photo into a saved contact, a ready-to-send WhatsApp greeting, background intel and a follow-up pipeline.**

![Version](https://img.shields.io/badge/version-1.1.0-00e5ff)
![Cloudflare Workers](https://img.shields.io/badge/-Cloudflare%20Workers-F38020?logo=cloudflare&logoColor=white)
![Telegram](https://img.shields.io/badge/-Telegram-26A5E4?logo=telegram&logoColor=white)
![License](https://img.shields.io/badge/license-AGPLv3%20%2B%20Commercial-00e5ff.svg)

</div>

---

## What it does

Send or forward a photo of a business/name card and Card Connect will:

1. Read the name, company, role/trade, phone, email, website, address and LinkedIn off it
2. Show you what it read and ask for confirmation — **nothing is saved or sent automatically**
3. On confirmation, save it to its own CRM and, if you've linked a Google account, as a Google Contact (syncs to your phone)
4. Hand back a `wa.me` click-to-chat link with a starter greeting pre-filled — you tap it to actually send
5. Research the person: current positions, three likely pain points with how you could help, and a suggested opener
6. Walk you through a post-event follow-up cadence and track the contact through a sales pipeline, reminding you when each follow-up is due — all as copy-and-send text, never sent automatically

**Double-sided cards:** after the front is read, tap **🔄 Add back side** and send the back — the two reads merge (front wins, back fills gaps, phones/emails unioned). A back with no name on it is normal and handled.

**No card? Type or paste the details.** Send a plain text message instead of a photo — a line like `Tan Wei Ming, CTO at Acme, +65 9123 4567`, an email signature, or details copied from a chat — and it goes through the same confirm, save, greeting, intel and follow-up steps. The text needs a name plus at least one sign of contact details (a phone number, an email, a web or LinkedIn address, or two or more lines); plain chat like "thanks!" just gets the usual hint. Text pasted after **🔄 Add back side** is merged into the pending card like a back-side photo.

**One-tap actions:** save confirmations carry **👤 Open in Contacts** (straight to the Google Contact) and **📋 Copy greeting**; drafts and intel openers render in tap-to-copy blocks with copy buttons. `/list` and `/search` results are tappable name buttons that open the full contact card.

### Who it's for

Networkers, BNI members, salespeople, founders and photographers who collect cards at events and lose the follow-up afterwards. Card Connect is the system its author uses at his own networking events: photograph the card, confirm, and the greeting, intel and Day 0/3/7 follow-ups are drafted for you to send. Pair it with a follow-up cadence and no card goes cold.

### Try the workflow

1. Photograph a card (front, then back if printed) and send it to the bot
2. Confirm the read — the contact lands in Google Contacts and the bot's CRM
3. Tap the greeting link or copy button and send your first message within the hour
4. Answer the two quick notes questions; Day 3 and Day 14 drafts arrive on schedule

### The follow-up cadence

After you confirm a save, Card Connect asks a few quick questions (`/skip` any of them):

1. **What did you talk about?** and **what did they ask for?** — logged against the contact so later drafts aren't generic
2. **Optional voice memo** — attach a quick "vibe" note, saved for your own reference
3. **VIP contact?** — high-profile contacts get a handwritten-note / LinkedIn-voice-note script (3-2-1 rule: 3 sentences, 2 specific references, 1 ask) instead of an email draft

It then immediately drafts your first follow-up (the "3 C's": Context, Compliment, low-friction Call-to-Action), and schedules two one-off drafts:

- **Day 3** — a specific, non-generic LinkedIn comment to leave after engaging with their post
- **Day 14** — a low-pressure "quick update" email to use instead of a "just circling back" nudge. Skipped if the contact has already moved past *Contacted* in the pipeline

### The pipeline

Every saved contact starts at **New** and moves through **Contacted → Meeting → Proposal → Won / Lost** with the buttons under its card. Entering a stage schedules the next follow-up (2, 3, 2 and 4 days respectively); Won and Lost close it. When a follow-up comes due you get a card with the contact's details, their top pain point and the suggested opener, plus buttons to move the stage, add a note, refresh the intel, snooze 3 days or delete. An ignored reminder comes back after 3 days rather than every day.

Reminders go out once a day at 09:00 Singapore time. All due dates live in the database, so a missed or failed run is picked up by the next one.

| Command | |
|---|---|
| `/pipeline` | Contacts by stage, overdue ones flagged |
| `/followups` | Follow-ups that are due now |
| `/list` | Recent contacts |
| `/search <text>` | Find by name, company, email, phone or notes |
| `/show <id>` | A contact's full card and buttons |
| `/delete <id>` | Delete a contact from the bot's CRM (a Google Contact is left alone) |
| `/backfill_google` | Push contacts saved while Google was unlinked into Google Contacts (safe to re-run) |
| `/cancel` | Discard pending cards / stop the current questions |

### Why a link instead of auto-sending WhatsApp

WhatsApp's Business API only allows automated freeform messages to numbers that messaged *you* first within the last 24 hours — a cold "hi" to someone you just met requires a pre-approved message template. Unofficial automation (driving a personal WhatsApp Web session) violates WhatsApp's Terms of Service and risks account bans. A `wa.me` link sidesteps both problems: it opens the chat with the message pre-filled, and you send it with one tap.

## Tech Stack

| Layer | Choice |
|---|---|
| Runtime | Cloudflare Worker: Telegram webhook + one daily Cron Trigger. No framework, no bundler config |
| Shared code | [thebooleanjulian-bot-core](https://github.com/TheBooleanJulian/thebooleanjulian-bot-core) (JS edition): Telegram client, webhook check, health/status page, Postgres helper |
| Models | The thebooleanjulian-llm gateway, over a service binding. The bot names a use case (`card-extract`, `card-followup`, `card-intel`); the gateway picks the provider and model and holds the provider keys. Contact data is someone else's personal data, so all three use cases are marked sensitive and never go to free-tier pools |
| Storage | Postgres: schema `card_connect` in the shared Supabase project, through Hyperdrive, with a role that can touch only that schema |
| Contacts | Google People API over REST (single linked account) — optional |
| Research | One Google search per contact via [Serper.dev](https://serper.dev) — optional. LinkedIn itself is never fetched |
| WhatsApp | `wa.me` click-to-chat links (no API, no automation) |

## Screenshots

Demo chat with sample data, drawn from the bot's own message code. It is not a capture of a real Telegram conversation.

![Demo chat: a sample name card is read, confirmed and saved with follow-up buttons](docs/screenshots/demo-chat.png)

## Going live

Model access needs no key: the Worker reaches the gateway through its `LLM` service binding, and the gateway already knows the `card-connect` service.

1. **Database.** In `thebooleanjulian-db`: `node scripts/apply.mjs <supabase.env>`, then `node scripts/provision.mjs <supabase.env> card_connect <secrets/db>`. It prints a Hyperdrive id.
2. **Config.** Put that id in `wrangler.jsonc` and uncomment `hyperdrive` and `routes`. Set `BOT_USERNAME`.
3. **Secrets** (`npx wrangler secret put <NAME>`):

   | Secret | Required | |
   |---|---|---|
   | `BOT_TOKEN` | ✅ | From [@BotFather](https://t.me/BotFather) |
   | `WEBHOOK_SECRET` | ✅ | Any long random string; Telegram sends it back on every update |
   | `ALLOWED_USER_IDS` | ✅ | Comma-separated Telegram user IDs. Empty means nobody: the bot refuses and tells you your ID |
   | `SERPER_API_KEY` | ❌ | Contact research via search. Without it, intel is inferred from the card alone and labelled low-confidence |
   | `GOOGLE_TOKEN_JSON` | ❌ | Contents of `token.json` from `authorize_google.py`. Without it, contacts stay in the bot's CRM only |

4. **Deploy.** `npx wrangler deploy`, then open `/healthz`: the `postgres` and `gateway` checks should say `ok`. The Google link is reported too (see "Google Contacts setup" below): `"google": "not linked"` while no Google account is linked, `checks.google: "ok"` once it is, and `checks.google: "FAIL: …"` — with the whole health check failing — if the link is set but Google rejects the stored token.
5. **Webhook.** `https://api.telegram.org/bot<BOT_TOKEN>/setWebhook?url=https://card-connect.thebooleanjulian.dev/webhook&secret_token=<WEBHOOK_SECRET>`
6. Add the repo to `thebooleanjulian-bot-core/deploy/workers-fleet.json` so bot-core updates redeploy it.

### Google Contacts setup (optional, one-time)

Without this, contacts are saved to the bot's CRM only. With it, every saved contact is also created in the linked Google account (and so syncs to your phone). Sign in with the Google account that should receive the contacts.

1. In the [Google Cloud Console](https://console.cloud.google.com/), create a project (or reuse one) and enable the **People API**.
2. Configure the OAuth consent screen (External is fine) and set its publishing status to **Production**. This matters: in Testing mode Google expires refresh tokens after 7 days, so the link would silently die every week. Production without verification is fine for your own account — you'll click through an "unverified app" warning once during authorisation.
3. Create an **OAuth client ID** of type **Desktop app**, download it, and save it as `credentials.json` in this folder.
4. `pip install -r requirements.txt`, then `python authorize_google.py` — it opens a browser for you to sign in and approve access, and writes `token.json`.
5. Upload it as the Worker secret. In PowerShell (the `<` redirect is cmd/bash syntax and fails there):
   ```powershell
   Get-Content token.json -Raw | npx wrangler secret put GOOGLE_TOKEN_JSON
   ```
   In bash/cmd: `npx wrangler secret put GOOGLE_TOKEN_JSON < token.json`
6. Confirm: `npx wrangler secret list` shows `GOOGLE_TOKEN_JSON`, `/healthz` reports `checks.google: "ok"`, and a test card replies "Saved to Google Contacts and the bot's CRM."

`credentials.json` and `token.json` are gitignored — keep them out of the repo, and run this from a clone outside any synced folder (e.g. `C:\dev\card-connect`).

**Health check meanings** (`/healthz`): `"google": "not linked"` (top level) means the secret is absent — a supported setup, health still passes. `checks.google: "ok"` means the stored refresh token still exchanges for an access token. `checks.google: "FAIL: <reason>"` means the secret is set but Google rejects it (revoked, expired, or malformed) — health fails so the dead link is visible; re-run steps 4–5 to re-link. The check is a single token exchange; it never creates a contact.

**Contacts saved while unlinked** stay in the bot's CRM only — linking later does not push them retroactively. Send the bot `/backfill_google` to push every contact in the chat that has no Google resource yet. It replies with pushed / failed / skipped counts, writes each new Google resource name back to the CRM, and is idempotent: contacts already in Google Contacts are skipped, so re-running after fixing a failure only retries what is still missing.

## How extraction works

Telegram's own compressed copy of the photo is sent to a vision model with a strict prompt asking for a single JSON object (`full_name`, `organization`, `title`, `phones`, `emails`, `website`, `address`, `linkedin`) — fields are omitted rather than guessed if not printed on the card. Non-card images are rejected before anything is offered for saving. Images sent as files must be under 5 MB.

Typed or pasted text goes through the same `card-extract` use case with a text-only prompt (`EXTRACT_TEXT_SYSTEM`) and the same JSON schema, so the rest of the bot can't tell the difference. Answers to the post-save questions and notes are never read as a new contact, and text over 3,000 characters is turned away.

## How the intel works

With a Serper key, the bot runs one Google search for the person and passes the result snippets, the card and your meeting notes to the model. Positions and the LinkedIn link come only from the card or those results; the pain points are informed guesses and are labelled as likely, with a confidence level. Without a key the model has the card alone, and the result is marked low-confidence. The 🔍 Intel button on a contact's card runs it again, for instance after you've added notes.

## Tests

```bash
npm install
npm test
```

No network needed. The webhook flow runs against an embedded Postgres (PGlite) loaded with `schema.sql`; the gateway, Telegram, Serper and Google are faked.

## Project Structure

```
card-connect/
|-- worker.js              # webhook, handlers, notes conversation, reminders, storage queries
|-- core.js                # pure logic: card validation, pipeline rules, intel shaping, message formats
|-- prompts.js             # every prompt sent to the gateway
|-- google.js              # People API contact creation (REST) + link check for /healthz
|-- schema.sql             # Postgres schema (same as the thebooleanjulian-db migration)
|-- wrangler.jsonc         # Worker config: bindings, cron, route
|-- authorize_google.py    # one-time local OAuth linking script (optional)
|-- test/
`-- package.json
```

## Status / Roadmap

**Done**

- [x] Photo, clipboard paste, and forwarded image handling
- [x] Structured JSON extraction (name, org, title, phone, email, website, address, LinkedIn)
- [x] Confirm-before-save flow with inline keyboard
- [x] Google Contacts creation via People API
- [x] Google link health check on `/healthz` + `/backfill_google` for contacts saved while unlinked
- [x] `wa.me` click-to-chat link generation with a pre-filled greeting
- [x] Post-event follow-up cadence: meeting notes, drafted first-touch email/VIP note, day-3 LinkedIn nudge, day-14 second-touch draft
- [x] Contact research: positions, likely pain points, suggested opener
- [x] Sales pipeline with stage-based follow-up reminders, snooze, notes, search
- [x] Allow-list of Telegram users
- [x] Double-sided card merging (front + back reads combined)
- [x] Open-in-Contacts links, copy-to-clipboard buttons, tappable contact lists
- [x] Health endpoint with Google-link verification
- [x] Typed or pasted contact details as an alternative to a card photo

**Planned**

- Inline editing of extracted fields before saving, instead of accept/discard only
- Duplicate-contact detection (match against existing contacts by phone/email before creating a new one)
- Multi-card batch handling (album of several card photos in one message)

## Changelog

- **Unreleased** — Plain text input: type or paste a contact's details instead of sending a card photo, and they go through the same confirm, save, greeting, intel and follow-up pipeline. Text after 🔄 Add back side merges into the pending card
- **v1.1.0** — *2026-12-16* — Double-sided cards (🔄 Add back side, merged reads), 👤 Open in Contacts links on saves and contact cards, 📋 copy buttons and tap-to-copy blocks for greetings/drafts/openers, tappable `/list` and `/search` results, `/delete` replies link to the untouched Google entry. 51/51 tests. Field-proven at a live networking event the same week: 12 contacts saved from real cards
- **v1.0.0** — *2026-11-14* — Rewritten as a Cloudflare Worker (webhook, daily Cron Trigger, Postgres via Hyperdrive, thebooleanjulian-bot-core). The gateway is reached over a service binding, so the bot holds no model key. Pending cards and the notes conversation are stored in Postgres. New 🔍 Intel button to re-run research. The Python polling bot (v0.3.0) is in git history
- **v0.3.0** — *2026-11-14* — Merged in the separate "Namecard CRM Bot" build (card-ocr): sales pipeline with stage buttons, daily follow-up reminders, snooze, notes, `/pipeline` `/followups` `/list` `/search` `/show` `/delete`, contact research, user allow-list. All model calls go through the thebooleanjulian-llm gateway. Day-3 / day-14 drafts are scheduled in the database instead of in-memory jobs, which did not survive a restart. Google Contacts is now optional
- **v0.2.0** — *2026-08-23* — Post-event follow-up cadence: meeting notes capture (topic/request/voice memo), VIP path with 3-2-1 handwritten-note drafts, LLM-drafted first-touch/LinkedIn-comment/second-touch messages, day-3 and day-14 reminders
- **v0.1.0** — *2026-08-18* — Initial release: name-card extraction, confirm-before-save flow, Google Contacts creation, WhatsApp click-to-chat link generation

<!-- tbj:license:start · managed by tbj-brand — edits inside are overwritten -->
## License

This project is dual licensed.

- **Community Edition** — [GNU Affero General Public License v3 (AGPLv3)](LICENSE). Free to use, modify, and self-host. If you distribute a modified version or run it as a network service, you must make the corresponding source available.
- **Commercial License** — for organisations that want to embed, modify, or distribute this software without AGPLv3's obligations. See [COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md).
<!-- tbj:license:end -->

---

<div align="center">
<sub>Built by <a href="https://github.com/TheBooleanJulian">@TheBooleanJulian</a></sub>
</div>
