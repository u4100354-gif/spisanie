// Ежедневные напоминания о подписках в Telegram из Firebase Firestore (через GitHub Actions).
// Без внешних npm-зависимостей: встроенные node:crypto и fetch (Node 20+).

import crypto from 'node:crypto';

const TG_TOKEN = process.env.TG_BOT_TOKEN || '';
const TG_CHAT_ID = process.env.TG_CHAT_ID || '';
const SA_RAW = process.env.FIREBASE_SERVICE_ACCOUNT || '';
const FORCE_SEND = process.env.FORCE_SEND === 'true';
const TZ_OFFSET = Number(process.env.TZ_OFFSET_HOURS ?? 10);

if (!TG_TOKEN || !TG_CHAT_ID) {
  console.error('Нет TG_BOT_TOKEN или TG_CHAT_ID в GitHub Secrets');
  process.exit(1);
}
if (!SA_RAW) {
  console.error('Нет FIREBASE_SERVICE_ACCOUNT в GitHub Secrets');
  process.exit(1);
}

const b64url = (input) =>
  Buffer.from(typeof input === 'string' ? input : JSON.stringify(input))
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

async function getGoogleAccessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url({ alg: 'RS256', typ: 'JWT' });
  const payload = b64url({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/datastore',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  });
  const unsigned = `${header}.${payload}`;
  const sig = crypto
    .createSign('RSA-SHA256')
    .update(unsigned)
    .sign(sa.private_key, 'base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${sig}`,
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error('OAuth error: ' + JSON.stringify(data));
  }
  return data.access_token;
}

function decodeValue(v) {
  if (!v || typeof v !== 'object') return null;
  if ('nullValue' in v) return null;
  if ('booleanValue' in v) return Boolean(v.booleanValue);
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('stringValue' in v) return String(v.stringValue);
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(decodeValue);
  if ('mapValue' in v) {
    const out = {};
    for (const [k, val] of Object.entries(v.mapValue.fields || {})) {
      out[k] = decodeValue(val);
    }
    return out;
  }
  return null;
}

function todayISO() {
  const dt = new Date(Date.now() + TZ_OFFSET * 3600 * 1000);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function diffDays(fromISO, toISO) {
  const a = Date.parse(`${fromISO}T12:00:00Z`);
  const b = Date.parse(`${toISO}T12:00:00Z`);
  return Math.round((b - a) / 86400000);
}

function plural(n, one, few, many) {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (last > 1 && last < 5) return few;
  if (last === 1) return one;
  return many;
}

function whenLabel(days) {
  if (days === 0) return 'сегодня';
  if (days === 1) return 'завтра';
  if (days < 0) return `просрочено на ${Math.abs(days)} дн.`;
  return `через ${days} ${plural(days, 'день', 'дня', 'дней')}`;
}

function fmtMoney(amount, currency = 'RUB') {
  const n = Number(amount) || 0;
  const str = Number.isInteger(n) ? String(n) : n.toFixed(2);
  const sign = { RUB: '₽', USD: '$', EUR: '€', KZT: '₸', BYN: 'Br' }[currency] || currency;
  return currency === 'RUB' ? `${str} ₽` : `${sign}${str}`;
}

async function sendTelegram(text) {
  const res = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      chat_id: TG_CHAT_ID,
      text,
      disable_web_page_preview: true,
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error('Telegram API error: ' + JSON.stringify(data));
  }
}

async function main() {
  const sa = JSON.parse(SA_RAW);
  const token = await getGoogleAccessToken(sa);
  const url = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents/users`;
  const res = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
  const data = await res.json();
  if (!res.ok) throw new Error('Firestore error: ' + JSON.stringify(data));

  const docs = data.documents || [];
  if (!docs.length) {
    console.log('В Firestore пока нет документов пользователей');
    return;
  }

  const today = todayISO();
  const targetUid = process.env.FIREBASE_UID || '';
  const picked = targetUid
    ? docs.find((d) => d.name.endsWith('/' + targetUid)) || docs[0]
    : docs.sort((a, b) => (b.fields?.subs?.arrayValue?.values?.length || 0) - (a.fields?.subs?.arrayValue?.values?.length || 0))[0];

  const userDoc = decodeValue({ mapValue: { fields: picked.fields || {} } });
  const subs = Array.isArray(userDoc?.subs) ? userDoc.subs : [];
  const defaultRemind = Number(userDoc?.settings?.defaultRemindDays) || 7;

  const active = subs.filter((s) => s.status === 'active');
  const due = active
    .map((s) => ({ ...s, daysLeft: diffDays(today, s.next_charge_on) }))
    .filter((s) => s.daysLeft <= (s.remind_days ?? defaultRemind))
    .sort((a, b) => a.daysLeft - b.daysLeft);

  if (!due.length && !FORCE_SEND) {
    console.log(`На ${today} ближайших списаний нет (${active.length} активных подписок).`);
    return;
  }

  const lines = [`Списание · напоминания на ${today}`];
  if (due.length) {
    lines.push('');
    for (const s of due) {
      const price = s.charged && s.charged > s.amount
        ? `${fmtMoney(s.charged, s.currency)} (тариф ${fmtMoney(s.amount, s.currency)})`
        : fmtMoney(s.amount, s.currency);
      lines.push(`• ${s.title} — ${price}, ${whenLabel(s.daysLeft)} (${s.next_charge_on})`);
    }
  } else {
    lines.push('', `На ближайшие ${defaultRemind} дн. списаний нет. Активных подписок: ${active.length}.`);
  }
  lines.push('', 'Открыть реестр: https://u4100354-gif.github.io/spisanie/');

  await sendTelegram(lines.join('\n'));
  console.log(`Отправлено напоминание в Telegram (${due.length} поз.).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
