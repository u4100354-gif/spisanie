// @ts-nocheck
// Статичная версия для GitHub Pages: данные в Firestore (если настроен Firebase) или в localStorage браузера.
import { price, rub } from './insights.js';
import { advance, diffDays, money, monthlyEquivalent, todayISO, PERIODS } from './domain.js';
import { getCurrentUid, isFirebaseConfigured, loadUserDoc, saveUserDoc } from './firebase.js';
const KEY = 'spisanie-static-v1';
const nowISO = () => new Date().toISOString();
const round2 = (n) => Math.round(n * 100) / 100;
function emptyDb() {
    return {
        nextId: 1,
        subs: [],
        accounts: [],
        charges: [],
        settings: {
            defaultRemindDays: 7,
            rates: { RUB: 1, USD: 85.24, EUR: 92.9 },
            rateMarkup: 3,
            ratesAuto: true,
            ratesUpdatedOn: '',
            ratesSource: '',
        },
    };
}
async function fetchLiveRatesBrowser(markupPercent = 0) {
    const mult = 1 + (Number(markupPercent) || 0) / 100;
    let usdRub = null;
    let eurRub = null;
    let source = '';
    try {
        const r = await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usdt.json');
        if (r.ok) {
            const d = await r.json();
            if (d?.usdt?.rub && d?.usdt?.eur) {
                usdRub = Number(d.usdt.rub);
                eurRub = Number(d.usdt.rub) / Number(d.usdt.eur);
                source = 'USDT/RUB (currency-api)';
            }
        }
    }
    catch { }
    if (!usdRub || !eurRub) {
        const r = await fetch('https://open.er-api.com/v6/latest/USD');
        if (!r.ok)
            throw new Error('Не удалось получить курсы валют');
        const d = await r.json();
        usdRub = Number(d.rates.RUB);
        eurRub = Number(d.rates.RUB) / Number(d.rates.EUR);
        source = 'USD/RUB (open.er-api)';
    }
    return {
        rates: { RUB: 1, USD: round2(usdRub * mult), EUR: round2(eurRub * mult) },
        source: Number(markupPercent) ? `${source} +${Number(markupPercent)}%` : source,
    };
}
async function maybeRefreshRates(db, force = false, customMarkup) {
    const today = todayISO();
    if (!force && (db.settings.ratesAuto === false || db.settings.ratesUpdatedOn === today))
        return false;
    const markup = customMarkup !== undefined ? Number(customMarkup) || 0 : Number(db.settings.rateMarkup ?? 3);
    const res = await fetchLiveRatesBrowser(markup);
    db.settings.rates = { ...db.settings.rates, ...res.rates };
    db.settings.rateMarkup = markup;
    db.settings.ratesUpdatedOn = today;
    db.settings.ratesSource = res.source;
    await save(db);
    return true;
}
async function load() {
    const uid = isFirebaseConfigured() ? getCurrentUid() : null;
    if (uid) {
        const cloud = await loadUserDoc(uid);
        if (cloud && Array.isArray(cloud.subs)) {
            localStorage.setItem(KEY + '-' + uid, JSON.stringify(cloud));
            return cloud;
        }
        const fresh = emptyDb();
        await saveUserDoc(uid, fresh);
        localStorage.setItem(KEY + '-' + uid, JSON.stringify(fresh));
        return fresh;
    }
    const raw = localStorage.getItem(KEY);
    if (raw)
        return JSON.parse(raw);
    const res = await fetch('./seed.json');
    const seed = await res.json();
    await save(seed);
    return seed;
}
async function save(db) {
    const uid = isFirebaseConfigured() ? getCurrentUid() : null;
    if (uid) {
        localStorage.setItem(KEY + '-' + uid, JSON.stringify(db));
        await saveUserDoc(uid, db);
        return;
    }
    localStorage.setItem(KEY, JSON.stringify(db));
}
function withDays(sub) {
    return { ...sub, daysLeft: diffDays(todayISO(), sub.next_charge_on) };
}
function catchUp(db) {
    const today = todayISO();
    let changed = false;
    for (const sub of db.subs) {
        if (sub.status !== 'active' || !sub.auto_renew)
            continue;
        let guard = 0;
        while (diffDays(sub.next_charge_on, today) > 0 && guard < 36) {
            db.charges.push({ id: db.nextId++, subscription_id: sub.id, paid_on: sub.next_charge_on, amount: sub.amount, currency: sub.currency, status: 'expected' });
            sub.next_charge_on = advance(sub.next_charge_on, sub.period, sub.period_days, sub.anchor_day || null);
            guard += 1;
            changed = true;
        }
    }
    return changed;
}
async function summary(db) {
    const changed = catchUp(db);
    if (changed)
        await save(db);
    const rates = db.settings.rates;
    const subs = [...db.subs].sort((a, b) => a.next_charge_on.localeCompare(b.next_charge_on)).map(withDays);
    const active = subs.filter((s) => s.status === 'active');
    let monthly = 0;
    let taxMonthly = 0;
    let missingRates = 0;
    const taxOf = (s) => (s.charged && s.charged > s.amount ? s.charged - s.amount : 0);
    for (const s of active) {
        const baseRub = rub(monthlyEquivalent(s.amount, s.period, s.period_days), s.currency, rates);
        if (baseRub == null) {
            missingRates += 1;
            continue;
        }
        monthly += baseRub;
        const extra = taxOf(s);
        if (extra > 0) {
            const taxRub = rub(monthlyEquivalent(extra, s.period, s.period_days), s.currency, rates);
            if (taxRub != null)
                taxMonthly += taxRub;
        }
    }
    const byId = new Map(db.subs.map((s) => [s.id, s]));
    const charges = db.charges
        .filter((c) => byId.has(c.subscription_id))
        .sort((a, b) => b.paid_on.localeCompare(a.paid_on))
        .map((c) => {
        const s = byId.get(c.subscription_id);
        return { ...c, title: s.title, category: s.category, glyph: s.glyph, amountLabel: money(c.amount, c.currency) };
    });
    const byMonth = new Map();
    for (const c of charges) {
        if (c.status !== 'paid')
            continue;
        const amountRub = rub(Number(c.amount), c.currency, rates);
        if (amountRub == null)
            continue;
        const key = c.paid_on.slice(0, 7);
        byMonth.set(key, (byMonth.get(key) || 0) + amountRub);
    }
    const byCategory = new Map();
    for (const s of active) {
        const amountRub = rub(monthlyEquivalent(price(s), s.period, s.period_days), s.currency, rates);
        if (amountRub == null)
            continue;
        byCategory.set(s.category, (byCategory.get(s.category) || 0) + amountRub);
    }
    return {
        subs,
        stats: {
            monthly,
            yearly: monthly * 12,
            taxMonthly,
            taxYearly: taxMonthly * 12,
            taxMonthlyLabel: money(taxMonthly),
            taxYearlyLabel: money(taxMonthly * 12),
            activeCount: active.length,
            missingRates,
            trialCount: active.filter((s) => s.trial).length,
            nextDays: active.length ? Math.min(...active.map((s) => s.daysLeft)) : null,
            monthlyLabel: money(monthly),
            yearlyLabel: money(monthly * 12),
            unread: 0,
            byMonth: [...byMonth.entries()].sort().map(([month, amount]) => ({ month, amount })),
            byCategory: [...byCategory.entries()].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount),
        },
        charges,
        notifications: [],
        accounts: db.accounts,
        settings: {
            defaultRemindDays: db.settings.defaultRemindDays,
            monthlyBudget: Number(db.settings.monthlyBudget) || 0,
            rates,
            rateMarkup: db.settings.rateMarkup ?? 3,
            ratesAuto: db.settings.ratesAuto !== false,
            ratesUpdatedOn: db.settings.ratesUpdatedOn || '',
            ratesSource: db.settings.ratesSource || '',
            telegram: { token: '', chatId: '', enabled: false },
            mail: { host: '', port: 465, secure: true, user: '', pass: '', from: '', to: '', enabled: false },
            imap: { host: 'imap.gmail.com', port: 993, user: '', pass: '', mailbox: 'INBOX', enabled: false },
        },
        meta: {
            dbPath: isFirebaseConfigured() && getCurrentUid() ? 'Firebase Firestore (облако)' : 'localStorage (этот браузер)',
            today: todayISO(),
        },
    };
}
function clean(input, existing = {}) {
    const amount = Number(input.amount ?? existing.amount ?? 0);
    const period = input.period ?? existing.period ?? 'monthly';
    const next = input.next_charge_on ?? existing.next_charge_on ?? todayISO();
    return {
        title: String(input.title ?? existing.title ?? 'Без названия').trim().slice(0, 80),
        vendor: String(input.vendor ?? existing.vendor ?? '').slice(0, 80) || null,
        account_id: input.account_id === undefined ? existing.account_id ?? null : input.account_id || null,
        category: String(input.category ?? existing.category ?? 'other'),
        amount: Number.isFinite(amount) ? Math.max(0, Math.round(amount * 100) / 100) : 0,
        currency: String(input.currency ?? existing.currency ?? 'RUB').toUpperCase(),
        period: PERIODS[period] ? period : 'monthly',
        period_days: input.period_days === undefined ? existing.period_days ?? null : Number(input.period_days) || null,
        started_on: input.started_on ?? existing.started_on ?? null,
        next_charge_on: /^\d{4}-\d{2}-\d{2}$/.test(next) ? next : todayISO(),
        trial: input.trial === undefined ? !!existing.trial : !!input.trial,
        auto_renew: input.auto_renew === undefined ? existing.auto_renew ?? true : !!input.auto_renew,
        remind_days: input.remind_days === undefined ? existing.remind_days ?? null : input.remind_days == null ? null : Number(input.remind_days),
        status: ['active', 'paused', 'cancelled'].includes(input.status) ? input.status : existing.status || 'active',
        cancel_url: String(input.cancel_url ?? existing.cancel_url ?? '') || null,
        note: String(input.note ?? existing.note ?? '').slice(0, 400) || null,
        glyph: String(input.glyph ?? existing.glyph ?? '').slice(0, 3) || null,
        accent: String(input.accent ?? existing.accent ?? '').slice(0, 20) || null,
        anchor_day: next === existing.next_charge_on && existing.anchor_day ? existing.anchor_day : Number(String(next).slice(8, 10)),
        charged: input.charged === undefined ? existing.charged ?? null : (Number(input.charged) > 0 ? Math.round(Number(input.charged) * 100) / 100 : null),
        updated_at: nowISO(),
    };
}
const LOCAL_ONLY = 'Это работает только в локальной версии с сервером (почта, Telegram, импорт). Здесь данные хранятся в браузере.';
export async function staticRequest(path, init = {}) {
    const method = (init.method || 'GET').toUpperCase();
    const body = init.body ? JSON.parse(init.body) : {};
    const [, head, id, action] = path.split('?')[0].split('/');
    const db = await load();
    if (head === 'state') {
        await maybeRefreshRates(db, false).catch(() => { });
        return summary(db);
    }
    if (head === 'subscriptions') {
        if (method === 'POST' && !id) {
            const sub = { id: db.nextId++, ...clean(body), created_at: nowISO() };
            db.subs.push(sub);
            await save(db);
            return withDays(sub);
        }
        const sub = db.subs.find((s) => s.id === Number(id));
        if (!sub)
            throw new Error('Подписка не найдена');
        if (method === 'PATCH') {
            Object.assign(sub, clean(body, sub));
            await save(db);
            return withDays(sub);
        }
        if (method === 'DELETE') {
            db.subs = db.subs.filter((s) => s !== sub);
            db.charges = db.charges.filter((c) => c.subscription_id !== sub.id);
            await save(db);
            return { ok: true };
        }
        if (action === 'renew') {
            db.charges.push({ id: db.nextId++, subscription_id: sub.id, paid_on: sub.next_charge_on, amount: body.status === 'skipped' ? sub.amount : price(sub), currency: sub.currency, status: body.status === 'skipped' ? 'skipped' : 'paid' });
            sub.next_charge_on = advance(sub.next_charge_on, sub.period, sub.period_days, sub.anchor_day || null);
            await save(db);
            return withDays(sub);
        }
        if (action === 'cancel')
            sub.status = 'cancelled';
        else if (action === 'pause')
            sub.status = 'paused';
        else if (action === 'resume')
            sub.status = 'active';
        else
            throw new Error('Неизвестное действие');
        await save(db);
        return { ok: true };
    }
    if (head === 'accounts') {
        if (method === 'POST') {
            db.accounts.push({ id: db.nextId++, title: String(body.title || 'Счёт'), kind: body.kind || 'card', provider: body.provider || null, masked: body.masked || null, glyph: body.glyph || null, note: body.note || null, created_at: nowISO() });
            await save(db);
            return { ok: true };
        }
        if (method === 'DELETE') {
            db.accounts = db.accounts.filter((a) => a.id !== Number(id));
            db.subs.forEach((s) => { if (s.account_id === Number(id))
                s.account_id = null; });
            await save(db);
            return { ok: true };
        }
    }
    if (head === 'settings') {
        if (body.defaultRemindDays !== undefined)
            db.settings.defaultRemindDays = Number(body.defaultRemindDays) || 3;
        if (body.monthlyBudget !== undefined)
            db.settings.monthlyBudget = Math.max(0, Number(body.monthlyBudget) || 0);
        if (body.rates)
            db.settings.rates = { ...db.settings.rates, ...body.rates };
        if (body.rateMarkup !== undefined)
            db.settings.rateMarkup = Number(body.rateMarkup) || 0;
        if (body.ratesAuto !== undefined)
            db.settings.ratesAuto = !!body.ratesAuto;
        await save(db);
        return { ok: true };
    }
    if (head === 'rates' && id === 'refresh') {
        await maybeRefreshRates(db, true, body.markup);
        return { ok: true, updated: true, rates: db.settings.rates, updatedOn: db.settings.ratesUpdatedOn, source: db.settings.ratesSource };
    }
    if (head === 'backup' && id === 'export') {
        return db;
    }
    if (head === 'backup' && id === 'import') {
        if (!body || !Array.isArray(body.subs))
            throw new Error('Неверный формат файла бэкапа');
        const next = {
            nextId: Number(body.nextId) || 1000,
            subs: body.subs,
            accounts: Array.isArray(body.accounts) ? body.accounts : [],
            charges: Array.isArray(body.charges) ? body.charges : [],
            settings: { ...emptyDb().settings, ...(body.settings || {}) },
        };
        await save(next);
        return { ok: true, count: next.subs.length };
    }
    if (head === 'notifications')
        return { ok: true };
    throw new Error(LOCAL_ONLY);
}
