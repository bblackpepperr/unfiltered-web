# unfiltered.lv

Static site, no build. `/` = UNFILTERED 2027 teaser (approved canvas Main.dc.html v7), `/2026/` = 2026 site as it was.

- `assets/main.js` — logo board (10 tiles, 11 colour pairs, flip ~1.1 s + on hover/tap, neighbours never share a pair, tilt to cursor), form, consent → GTM / Meta Pixel.
- `assets/shapes.js` — letter paths, extracted unchanged from the canvas (from UNFILTERED_logo__BLUE_cropped.svg).
- `assets/config.js` — `GTM_ID` (new container, empty = off), `META_PIXEL_ID`.
- `api/subscribe.js` — Vercel function → Google Sheet (Apps Script, `apps-script/Code.gs`) + Telegram notice. Success only after the sheet confirms; without env vars it answers demo mode, never a fake success.
- Old anchors `/#about … /#faq` → `/2026/#…` (inline script in `index.html`); `/images/*` → `/2026/images/*` (301, `vercel.json`).

## Env (Vercel)
`SHEET_WEBHOOK_URL`, `SHEET_WEBHOOK_SECRET`, `TELEGRAM_BOT_TOKEN` (optional), `TELEGRAM_CHAT_ID` (optional).

## Domain
Canonical `https://unfiltered.lv/`; `www` → apex 301 in Vercel Domains. DNS switch only with the owner's go-ahead.

## Open
- `/2026/` files not copied yet. Walker bird expects `/2026/images/UNFILTERED_ptichka__BLUE_1x1.png`.
- New GTM container id. Event schema after date/place are confirmed. Video loop (v2).
- New text to approve: "We only use it to tell you about UNFILTERED", cookie banner text, error messages.
