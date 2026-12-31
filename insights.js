import { advance, addMonths, addDays, diffDays, monthlyEquivalent, parseISO, toISO } from './domain.js';

// Поле charged хранит сумму за один период в валюте тарифа.
export function price(sub) {
    return Number(sub.charged) > 0 ? Number(sub.charged) : Number(sub.amount);
}

export function rub(value, currency, rates) {
    if (!Number.isFinite(value)) return null;
    if (currency === 'RUB') return value;
    const rate = Number(rates?.[currency]);
    const base = Number(rates?.RUB ?? 1);
    return rate > 0 && base > 0 ? value * rate / base : null;
}

export function total(rows) {
    return rows.reduce((acc, row) => {
        if (row.rub == null) acc.missing++;
        else acc.amount += row.rub;
        return acc;
    }, { amount: 0, missing: 0 });
}

export function ledger(charges, rates) {
    return charges.map(c => ({
        ...c,
        rub: rub(Number(c.amount), c.currency, rates),
    })).sort((a, b) => b.paid_on.localeCompare(a.paid_on));
}

export function paidHistory(rows, today) {
    const paid = rows.filter(c => c.status === 'paid');
    const months = Array.from({ length: 12 }, (_, i) => {
        const key = addMonths(today, i - 11, 1).slice(0, 7);
        return { key, ...total(paid.filter(c => c.paid_on.startsWith(key))) };
    });
    return { months, paid, ...total(paid) };
}

// Обе границы включены. У ручной подписки известна лишь одна дата.
// Пропускаем целые периоды до начала окна без перебора всех прошлых дней.
export function forecast(subs, from, through, rates) {
    const events = [];
    for (const sub of subs) {
        if (sub.status !== 'active') continue;
        let date = sub.next_charge_on;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || toISO(parseISO(date)) !== date) continue;
        const manual = !sub.auto_renew;
        const anchor = Number(sub.anchor_day) || parseISO(date).getDate();
        const step = Math.max(1, Math.trunc(Number(sub.period_days) || 30));
        if (date < from) {
            if (manual) continue;
            if (sub.period === 'weekly' || sub.period === 'custom') {
                const days = sub.period === 'weekly' ? 7 : step;
                date = addDays(date, Math.ceil(diffDays(date, from) / days) * days);
            } else {
                const a = parseISO(date), b = parseISO(from);
                const months = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
                const interval = ({ quarterly: 3, halfyear: 6, yearly: 12 })[sub.period] || 1;
                const skip = Math.floor(months / interval) * interval;
                if (skip) date = addMonths(date, skip, anchor);
            }
        }
        const amount = price(sub);
        while (date <= through) {
            if (date >= from) events.push({
                id: sub.id, title: sub.title, date, manual, trial: sub.trial,
                amount, currency: sub.currency, rub: rub(amount, sub.currency, rates),
            });
            if (manual) break;
            const next = advance(date, sub.period, step, anchor);
            if (!(next > date)) break;
            date = next;
        }
    }
    return events.sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title, 'ru'));
}

const aiService = /(?:^|[^\p{L}\p{N}])(?:openai|chatgpt|claude|anthropic|cursor|anysphere|opencode|suno|google ai|gemini|copilot|perplexity|midjourney|deepseek|grok|qcode|provod(?:\s*\.\s*ai)?|mistral|windsurf|codex|нейросеть|ии|ai)(?=$|[^\p{L}\p{N}])/iu;

export function aiCosts(subs, rates) {
    const rows = subs.filter(s => s.status !== 'cancelled' &&
        (s.category === 'ai' || aiService.test(s.title) || aiService.test(s.vendor || '')))
        .map(s => {
            const amount = price(s);
            const monthly = monthlyEquivalent(amount, s.period, s.period_days);
            return { ...s, amount, monthly, rub: rub(monthly, s.currency, rates) };
        });
    rows.sort((a, b) => Number(a.status !== 'active') - Number(b.status !== 'active')
        || (b.rub ?? -1) - (a.rub ?? -1));
    return { rows, ...total(rows.filter(s => s.status === 'active')) };
}

export function forecastCSV(events) {
    const escape = value => {
        let text = String(value).replace(/[\r\n]/g, ' ');
        if (/^\s*[=+@-]/.test(text)) text = "'" + text;
        return '"' + text.replaceAll('"', '""') + '"';
    };
    return '\uFEFF' + [
        ['Дата', 'Сервис', 'Продление', 'Сумма', 'Валюта', 'Оценка в рублях'],
        ...events.map(e => [e.date, e.title, e.manual ? 'Вручную' : 'Авто',
            e.amount.toFixed(2).replace('.', ','), e.currency, e.rub == null ? '' : e.rub.toFixed(2).replace('.', ',')]),
    ].map(fields => fields.map(escape).join(';')).join('\r\n');
}
