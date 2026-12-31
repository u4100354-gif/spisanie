export const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
export const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
export const WEEKDAYS = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
export const CATEGORIES = {
    ai: 'ИИ',
    music: 'Музыка',
    video: 'Видео',
    software: 'Софт',
    cloud: 'Облако',
    games: 'Игры',
    health: 'Здоровье',
    education: 'Учёба',
    fintech: 'Сервисы',
    delivery: 'Доставка',
    other: 'Разное',
};
export const PERIOD_OPTIONS = [
    { value: 'weekly', label: 'Каждую неделю' },
    { value: 'monthly', label: 'Каждый месяц' },
    { value: 'quarterly', label: 'Раз в 3 месяца' },
    { value: 'halfyear', label: 'Раз в 6 месяцев' },
    { value: 'yearly', label: 'Раз в год' },
    { value: 'custom', label: 'Свой срок' },
];
export const CURRENCIES = ['RUB', 'USD', 'EUR', 'KZT', 'BYN'];
export function parseISO(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0, 0);
}
export function toISO(date) {
    const p = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}
export function addDays(iso, days) {
    const d = parseISO(iso);
    d.setDate(d.getDate() + days);
    return toISO(d);
}
export function diffDays(from, to) {
    return Math.round((parseISO(to).getTime() - parseISO(from).getTime()) / 86400000);
}
export function dayMonth(iso) {
    const d = parseISO(iso);
    return { day: String(d.getDate()).padStart(2, '0'), month: MONTHS_SHORT[d.getMonth()] };
}
export function longDate(iso) {
    const d = parseISO(iso);
    return `${d.getDate()} ${MONTHS_GEN[d.getMonth()]} ${d.getFullYear()}`;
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
export function whenLabel(days) {
    if (days === 0)
        return 'сегодня';
    if (days === 1)
        return 'завтра';
    if (days < 0) {
        const n = Math.abs(days);
        return `${n} ${plural(n, 'день', 'дня', 'дней')} назад`;
    }
    return `через ${days} ${plural(days, 'день', 'дня', 'дней')}`;
}
export function urgency(days) {
    if (days <= 2)
        return 'now';
    if (days <= 7)
        return 'soon';
    return 'far';
}
export function money(amount, currency = 'RUB') {
    const n = Math.round(Number(amount) || 0);
    const grouped = n.toLocaleString('ru-RU').replace(/\u00a0/g, ' ');
    const sign = { RUB: '₽', USD: '$', EUR: '€', KZT: '₸', BYN: 'Br' };
    return currency === 'RUB' ? `${grouped} ${sign[sign[currency] ? currency : 'RUB']}` : `${sign[currency] || currency}${grouped}`;
}
export function monthlyEquivalent(amount, period, periodDays) {
    switch (period) {
        case 'weekly': return (amount * 52) / 12;
        case 'quarterly': return amount / 3;
        case 'halfyear': return amount / 6;
        case 'yearly': return amount / 12;
        case 'custom': return (amount * 30.44) / Math.max(1, periodDays || 30);
        default: return amount;
    }
}
export function convert(amount, from, rates) {
    const fromRate = Number(rates[from] ?? 1);
    const rubRate = Number(rates.RUB ?? 1);
    return (amount * fromRate) / (rubRate || 1);
}
export function periodLabel(period, periodDays) {
    if (period === 'custom')
        return `раз в ${periodDays || 30} ${plural(periodDays || 30, 'день', 'дня', 'дней')}`;
    const map = {
        weekly: 'каждую неделю',
        monthly: 'каждый месяц',
        quarterly: 'раз в 3 месяца',
        halfyear: 'раз в полгода',
        yearly: 'раз в год',
    };
    return map[period] || 'каждый месяц';
}
export function monthTitle(iso) {
    const d = parseISO(iso);
    return `${MONTHS_GEN[d.getMonth()]} ${d.getFullYear()}`;
}
export function dateInitials(title) {
    return title
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0] || '')
        .join('')
        .toUpperCase();
}
export function money2(amount, currency = 'RUB') {
    const n = Number(amount) || 0;
    const text = n.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\u00a0/g, ' ');
    const sign = { RUB: '₽', USD: '$', EUR: '€', KZT: '₸', BYN: 'Br' };
    return currency === 'RUB' ? text + ' ₽' : (sign[currency] || currency) + text;
}
