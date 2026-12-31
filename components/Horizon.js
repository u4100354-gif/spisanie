import { forecast } from '../insights.js';
import { jsx as _jsx, jsxs as _jsxs } from "../vendor/react-jsx-runtime.js";
import { addDays, diffDays, money } from '../lib.js';
// Полоса горизонта: 30 дней вперёд, высота столбца — сумма списаний дня.
export function Horizon({ subs, today, rates, }) {
    const days = Array.from({ length: 30 }, (_, i) => addDays(today, i));
    const buckets = new Map();
    for (const day of days)
        buckets.set(day, { total: 0, items: [] });
    const events = forecast(subs, today, days[29], rates);
    for (const event of events) {
        if (event.manual || event.rub == null) continue;
        const bucket = buckets.get(event.date);
        bucket.total += event.rub;
        bucket.items.push(event);
    }
    const peak = Math.max(0, ...[...buckets.values()].map(b => b.total));
    const max = peak || 1;
    return (_jsxs("section", { className: "horizon", "aria-labelledby": "horizon-title", children: [_jsxs("div", { className: "horizon-head", children: [_jsx("h2", { className: "horizon-title", id: "horizon-title", children: "Автопродления за 30 дней" }), _jsxs("span", { className: "horizon-scale", children: [money(peak), " в пике", events.some(e => !e.manual && e.rub == null) ? " · нет всех курсов" : ""] })] }), _jsx("div", { className: "horizon-track", children: _jsx("div", { className: "horizon-ticks", children: days.map((day, index) => {
                        const bucket = buckets.get(day);
                        const height = bucket.total > 0 ? Math.max(6, (bucket.total / max) * 100) : 0;
                        const hot = bucket.total > 0 && diffDays(today, day) <= 7;
                        return (_jsxs("div", { className: "horizon-tick", "data-hot": hot, "data-past": false, title: bucket.items.length
                                ? `${bucket.items.map((s) => s.title).join(', ')} — ${money(bucket.total)}`
                                : 'ничего не списывается', children: [index === 0 ? _jsx("span", { className: "horizon-today", "aria-hidden": "true" }) : null, bucket.total > 0 ? (_jsx("span", { className: "horizon-bar", style: { height: `${height}%`, animationDelay: `${index * 12}ms` } })) : null] }, day));
                    }) }) }), _jsx("div", { className: "horizon-axis", "aria-hidden": "true", children: days.map((day) => (_jsx("span", { children: Number(day.slice(8, 10)) }, day))) })] }));
}
