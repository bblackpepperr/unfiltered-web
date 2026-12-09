# unfiltered.lv

Static site, no build. `/` = UNFILTERED 2027 teaser (approved canvas Main.dc.html v7), `/2026/` = 2026 site as it was.

- `assets/main.js` — logo board (10 tiles, 11 colour pairs, flip ~1.1 s + on hover/tap, neighbours never share a pair, tilt to cursor), form, consent → GTM / Meta Pixel.
- `assets/shapes.js` — letter paths, extracted unchanged from the canvas (from UNFILTERED_logo__BLUE_cropped.svg).
- `assets/config.js` — `GTM_ID` GTM-5GQR55PQ (one container for the domain; GA4 G-YQ6K4KDN7G lives inside it), `META_PIXEL_ID`, `GA4_ID` (direct gtag, empty = off).
- `api/subscribe.js` — Vercel function → Google Sheet (Apps Script, `apps-script/Code.gs`) + Telegram notice. Success only after the sheet confirms; without env vars it answers demo mode, never a fake success.
- Old anchors `/#about … /#faq` → `/2026/#…` (inline script in `index.html`); `/images/*` → `/2026/images/*` (301).

## Form storage
Drive sheet "UNFILTERED 2027 — Keep me posted" (UNFILTERED folder) with bound Apps Script web app (deployment "unfiltered.lv form v1", 09.12.2026). Its URL is only in Vercel env `SHEET_WEBHOOK_URL` (sensitive).

## Env (Vercel)
`SHEET_WEBHOOK_URL`, `SHEET_WEBHOOK_SECRET` (optional), `TELEGRAM_BOT_TOKEN` (optional), `TELEGRAM_CHAT_ID` (optional).

## Domain
Canonical `https://unfiltered.lv/`; `www` → apex 301 in Vercel Domains. DNS switch only with the owner's go-ahead.

## Open
- `/2026/` is served by a Vercel rewrite from the old Netlify host (sunny-raindrop-5310b1.netlify.app), unchanged. Do not delete that Netlify site until the files are copied into the repo (local PC copy in Desktop\UNFILTERED\web\unfiltered is older than the live site).
- Event schema after date/place are confirmed. Video loop (v2).
- Cookie banner: "We use cookies" + Ok (owner, 09.12.2026). GTM/Pixel load only after Ok. The teaser pushes `uf_site: '2027'` to dataLayer; in GTM the Cookiebot CMP tag has an exception trigger on it, so Cookiebot runs only on /2026/.
