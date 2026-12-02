import { money, money2 } from './lib.js';
function esc(value) {
    return value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}
function nextDayCompact(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + 1));
    const yy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(dt.getUTCDate()).padStart(2, '0');
    return `${yy}${mm}${dd}`;
}
function rrule(sub) {
    if (!sub.auto_renew)
        return null;
    switch (sub.period) {
        case 'weekly':
            return 'FREQ=WEEKLY';
        case 'monthly':
            return 'FREQ=MONTHLY';
        case 'quarterly':
            return 'FREQ=MONTHLY;INTERVAL=3';
        case 'halfyear':
            return 'FREQ=MONTHLY;INTERVAL=6';
        case 'yearly':
            return 'FREQ=YEARLY';
        case 'custom':
            return `FREQ=DAILY;INTERVAL=${Math.max(1, sub.period_days || 30)}`;
        default:
            return 'FREQ=MONTHLY';
    }
}
export function buildSubscriptionsIcs(subs, defaultRemindDays = 3) {
    const active = subs.filter((s) => s.status === 'active');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Spisanie//Subscription Reminders//RU',
        'CALSCALE:GREGORIAN',
        'X-WR-CALNAME:Списание — подписки',
    ];
    for (const sub of active) {
        const start = sub.next_charge_on.replace(/-/g, '');
        const end = nextDayCompact(sub.next_charge_on);
        const price = sub.charged && sub.charged > sub.amount
            ? `${money2(sub.charged, sub.currency)} (тариф ${money(sub.amount, sub.currency)})`
            : money(sub.amount, sub.currency);
        const remind = Math.max(1, sub.remind_days ?? defaultRemindDays ?? 3);
        const descParts = [
            `Подписка: ${sub.title}`,
            `Сумма: ${price}`,
            sub.note ? `Заметка: ${sub.note}` : '',
            sub.cancel_url ? `Отмена: ${sub.cancel_url}` : '',
        ].filter(Boolean);
        const rule = rrule(sub);
        lines.push('BEGIN:VEVENT', `UID:spisanie-${sub.id}@spisanie.local`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${start}`, `DTEND;VALUE=DATE:${end}`, `SUMMARY:${esc(`Списание: ${sub.title} — ${price}`)}`, `DESCRIPTION:${esc(descParts.join('\n'))}`);
        if (rule)
            lines.push(`RRULE:${rule}`);
        lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(`Скоро списание ${sub.title}: ${price}`)}`, `TRIGGER:-P${remind}D`, 'END:VALARM', 'END:VEVENT');
    }
    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
}
export function downloadIcs(subs, defaultRemindDays = 3) {
    const activeCount = subs.filter((s) => s.status === 'active').length;
    if (!activeCount)
        return 0;
    const content = buildSubscriptionsIcs(subs, defaultRemindDays);
    const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'spisanie-reminders.ics';
    a.click();
    URL.revokeObjectURL(url);
    return activeCount;
}
