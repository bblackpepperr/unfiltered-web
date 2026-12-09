// Google Apps Script bound to the "UNFILTERED 2027 — list" sheet.
// Setup: Extensions → Apps Script → paste → Deploy → New deployment → Web app →
// Execute as: Me, Who has access: Anyone → copy the URL to SHEET_WEBHOOK_URL (Vercel env).
// The URL is kept only on the server. Optional extra check: Script property SECRET = SHEET_WEBHOOK_SECRET.
function doPost(e) {
  var out = function (o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); };
  try {
    var d = JSON.parse(e.postData.contents);
    var secret = PropertiesService.getScriptProperties().getProperty('SECRET');
    if (secret && d.secret !== secret) return out({ ok: false });
    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sh.getLastRow() === 0) sh.appendRow(['date', 'contact', 'type', 'source', 'user agent']);
    var c = String(d.contact).slice(0, 120);
    if (/^[=+\-@]/.test(c)) c = "'" + c; // no formula injection
    sh.appendRow([new Date(), c, d.type, d.source, d.ua]);
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false });
  }
}
