// @ts-nocheck
// Даты и деньги: чистые функции без зависимостей.
// Все даты хранятся строками YYYY-MM-DD в локальном времени машины.
export const PERIODS = {
    weekly: { days: 7, months: 0, label: 'каждую неделю' },
    monthly: { days: 0, months: 1, label: 'каждый месяц' },
    quarterly: { days: 0, months: 3, label: 'каждые 3 месяца' },
    halfyear: { days: 0, months: 6, label: 'каждые 6 месяцев' },
    yearly: { days: 0, months: 12, label: 'каждый год' },
    custom: { days: 0, months: 0, label: 'свой срок' },
};
const pad = (n) => String(n).padStart(2, '0');
export function todayISO(now = new Date()) {
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
export function parseISO(iso) {
    const [y, m, d] = String(iso).split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0, 0);
}
export function toISO(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
export function addDays(iso, days) {
    const d = parseISO(iso);
    d.setDate(d.getDate() + days);
    return toISO(d);
}
export function addMonths(iso, months, anchorDay) {
    const d = parseISO(iso);
    const day = anchorDay || d.getDate();
    const targetMonth = d.getMonth() + months;
    const first = new Date(d.getFullYear(), targetMonth, 1, 12, 0, 0, 0);
    const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0, 12).getDate();
    first.setDate(Math.min(day, lastDay));
    return toISO(first);
}
export function diffDays(fromISO, toISODate) {
    const a = parseISO(fromISO);
    const b = parseISO(toISODate);
    return Math.round((b - a) / 86400000);
}
// Шаг оплаты: на сколько сдвинуть дату следующего списания после продления.
export function advance(iso, period, periodDays, anchorDay) {
    const meta = PERIODS[period] || PERIODS.monthly;
    if (period === 'custom')
        return addDays(iso, Math.max(1, periodDays || 30));
    if (meta.months)
        return addMonths(iso, meta.months, anchorDay);
    return addDays(iso, meta.days);
}
export function periodLabel(period, periodDays) {
    if (period === 'custom')
        return `каждые ${periodDays || 30} дн.`;
    return (PERIODS[period] || PERIODS.monthly).label;
}
// Приведение любой цены к месяцу, в валюте подписки.
export function monthlyEquivalent(amount, period, periodDays) {
    switch (period) {
        case 'weekly': return amount * 52 / 12;
        case 'quarterly': return amount / 3;
        case 'halfyear': return amount / 6;
        case 'yearly': return amount / 12;
        case 'custom': return amount * 30.44 / Math.max(1, periodDays || 30);
        default: return amount;
    }
}
export function convert(amount, from, rates) {
    const r = rates || { RUB: 1, USD: 95, EUR: 104 };
    const fromRate = Number(r[from] ?? 1);
    const toRate = Number(r.RUB ?? 1);
    return (amount * fromRate) / (toRate || 1);
}
export function money(amount, currency = 'RUB') {
    const n = Math.round(Number(amount) || 0);
    const grouped = n.toLocaleString('ru-RU').replace(/\u00a0/g, ' ');
    const sign = { RUB: '₽', USD: '$', EUR: '€', KZT: '₸', BYN: 'Br' }[currency] || currency;
    return currency === 'RUB' ? `${grouped}\u00a0${sign}` : `${sign}${grouped}`;
}
export function plural(n, one, few, many) {
    const abs = Math.abs(n) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20)
        return many;
    if (last > 1 && last < 5)
        return few;
    if (last === 1)
        return one;
    return many;
}
export function daysLeftLabel(days) {
    if (days === 0)
        return 'сегодня';
    if (days === 1)
        return 'завтра';
    if (days === 2)
        return 'через 2 дня';
    if (days < 0) {
        const n = Math.abs(days);
        return `просрочено на ${n} ${plural(n, 'день', 'дня', 'дней')}`;
    }
    return `через ${days} ${plural(days, 'день', 'дня', 'дней')}`;
}
