// POST /api/subscribe  { contact, company }  → Google Sheet (Apps Script) + Telegram notice.
// Success is returned only after the sheet confirms the write. Without env vars: { demo: true }, 503.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9 ()-]{7,20}$/;
const hits = new Map(); // best-effort per-instance rate limit

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const { SHEET_WEBHOOK_URL, SHEET_WEBHOOK_SECRET, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } = process.env;
  if (!SHEET_WEBHOOK_URL || !SHEET_WEBHOOK_SECRET) return res.status(503).json({ ok: false, demo: true });

  const body = typeof req.body === 'string' ? safeJson(req.body) : req.body || {};
  if (body.company) return res.status(200).json({ ok: true }); // honeypot: pretend, store nothing
  const contact = String(body.contact || '').trim().slice(0, 120);
  const isEmail = EMAIL.test(contact);
  const isPhone = !isEmail && PHONE.test(contact) && contact.replace(/\D/g, '').length >= 7;
  if (!isEmail && !isPhone) return res.status(400).json({ ok: false, error: 'invalid' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ ok: false, error: 'rate' });

  const row = { secret: SHEET_WEBHOOK_SECRET, contact, type: isEmail ? 'email' : 'phone', source: 'unfiltered.lv 2027', ua: String(req.headers['user-agent'] || '').slice(0, 200) };
  try {
    const r = await fetch(SHEET_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(row), redirect: 'follow' });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) return res.status(502).json({ ok: false, error: 'store' });
  } catch {
    return res.status(502).json({ ok: false, error: 'store' });
  }

  if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
    await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: `UNFILTERED 2027 · new contact (${row.type}): ${contact}` })
    }).catch(() => {});
  }
  return res.status(200).json({ ok: true });
}

function safeJson(s) { try { return JSON.parse(s); } catch { return {}; } }
