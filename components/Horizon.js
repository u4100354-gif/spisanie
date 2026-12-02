import { jsx as _jsx, jsxs as _jsxs } from "../vendor/react-jsx-runtime.js";
import { addDays, convert, diffDays, money } from '../lib.js';
// Полоса горизонта: 30 дней вперёд, высота столбца — сумма списаний дня.
export function Horizon({ subs, today, rates, }) {
    const days = Array.from({ length: 30 }, (_, i) => addDays(today, i));
    const buckets = new Map();
    for (const day of days)
        buckets.set(day, { total: 0, items: [] });
    for (const sub of subs) {
        if (sub.status !== 'active')
            continue;
        const key = sub.next_charge_on;
        const bucket = buckets.get(key);
        if (!bucket)
            continue;
        bucket.total += convert(sub.amount, sub.currency, rates);
        bucket.items.push(sub);
    }
    const max = Math.max(1, ...[...buckets.values()].map((b) => b.total));
    return (_jsxs("section", { className: "horizon", "aria-labelledby": "horizon-title", children: [_jsxs("div", { className: "horizon-head", children: [_jsx("h2", { className: "horizon-title", id: "horizon-title", children: "\u0411\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0435 30 \u0434\u043D\u0435\u0439" }), _jsxs("span", { className: "horizon-scale", children: [money(max), " \u0432 \u043F\u0438\u043A\u0435"] })] }), _jsx("div", { className: "horizon-track", children: _jsx("div", { className: "horizon-ticks", children: days.map((day, index) => {
                        const bucket = buckets.get(day);
                        const height = bucket.total > 0 ? Math.max(6, (bucket.total / max) * 100) : 0;
                        const hot = bucket.total > 0 && diffDays(today, day) <= 7;
                        return (_jsxs("div", { className: "horizon-tick", "data-hot": hot, "data-past": false, title: bucket.items.length
                                ? `${bucket.items.map((s) => s.title).join(', ')} — ${money(bucket.total)}`
                                : 'ничего не списывается', children: [index === 0 ? _jsx("span", { className: "horizon-today", "aria-hidden": "true" }) : null, bucket.total > 0 ? (_jsx("span", { className: "horizon-bar", style: { height: `${height}%`, animationDelay: `${index * 12}ms` } })) : null] }, day));
                    }) }) }), _jsx("div", { className: "horizon-axis", "aria-hidden": "true", children: days.map((day) => (_jsx("span", { children: Number(day.slice(8, 10)) }, day))) })] }));
}
