# unfiltered.lv

Static site, no build. `/` = UNFILTERED 2027 teaser (approved canvas Main.dc.html v7), `/2026/` = 2026 site as it was.

- `assets/main.js` — logo board (10 tiles, 11 colour pairs, flip ~1.1 s + on hover/tap, neighbours never share a pair, tilt to cursor), form, consent → GTM / Meta Pixel.
- `assets/shapes.js` — letter paths, extracted unchanged from the canvas (from UNFILTERED_logo__BLUE_cropped.svg).
- `assets/config.js` — `GTM_ID` GTM-5GQR55PQ (one container for the domain; GA4 G-YQ6K4KDN7G lives inside it), `META_PIXEL_ID`, `GA4_ID` (direct gtag, empty = off).
- `api/subscribe.js` — Vercel function → Google Sheet (Apps Script, `apps-script/Code.gs`) + Telegram notice. Success only after the sheet confirms; without env vars it answers demo mode, never a fake success.
- Old anchors `/#about … /#faq`: hash is dropped for now; redirect to `/2026/#…` is ready (commented) in `index.html`.

## Form storage
Drive sheet "UNFILTERED 2027 — Keep me posted" (UNFILTERED folder) with bound Apps Script web app (deployment "unfiltered.lv form v1", 09.12.2026). Its URL is only in Vercel env `SHEET_WEBHOOK_URL` (sensitive).

## Env (Vercel)
`SHEET_WEBHOOK_URL`, `SHEET_WEBHOOK_SECRET` (optional), `TELEGRAM_BOT_TOKEN` (optional), `TELEGRAM_CHAT_ID` (optional).

## Domain
Canonical `https://unfiltered.lv/`; `www` → apex 301 in Vercel Domains. DNS switch only with the owner's go-ahead.

## Open
- v1 ships without `/2026/` and the bird (owner, 09.12.2026). To return: copy 2026 site into `/2026/`, uncomment the archive link, bird and anchor redirect in `index.html`, add `/2026/` to sitemap, add 301s `/tickets.html` and `/images/*` → `/2026/…` in `vercel.json`.
- Event schema after date/place are confirmed. Video loop (v2).
- Cookie banner: "We use cookies" + Ok (owner, 09.12.2026). GTM/Pixel load only after Ok.
