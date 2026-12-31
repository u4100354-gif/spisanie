import { price, rub } from '../insights.js';
import { History, Providers } from '../components/Insights.js?v=velvet2';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "../vendor/react-jsx-runtime.js";
import { useMemo, useState } from '../vendor/react-shim.js';
import { ScreenHead, EmptyState } from '../components/Parts.js?v=glass1';
import { CATEGORIES, convert, money, monthlyEquivalent, plural } from '../lib.js';
import { findPresetForTitle } from '../presets.js';
export function Analytics({ state }) {
    const [cut, setCut] = useState(new Set());
    const rates = state.settings.rates;
    const monthlyOf = (sub) => rub(monthlyEquivalent(price(sub), sub.period, sub.period_days), sub.currency, rates);
    const allActive = state.subs.filter((s) => s.status === 'active');
    const active = allActive.filter(s => monthlyOf(s) != null);
    const missing = allActive.length - active.length;
    const categories = useMemo(() => {
        const map = new Map();
        for (const sub of active) {
            map.set(sub.category, (map.get(sub.category) || 0) + monthlyOf(sub));
        }
        return [...map.entries()].sort((a, b) => b[1] - a[1]);
    }, [state.subs, rates]);
    const catMax = Math.max(1, ...categories.map(([, value]) => value));
    const totals = active.reduce((acc, sub) => {
        const month = monthlyOf(sub);
        if (cut.has(sub.id))
            acc.cut += month;
        else
            acc.keep += month;
        acc.all += month;
        return acc;
    }, { all: 0, keep: 0, cut: 0 });
    return (_jsxs(_Fragment, { children: [_jsx(ScreenHead, { title: "Траты", sub: "История оплат, стоимость подписок и экономия при смене тарифа." }), _jsxs("section", { className: "grid-3", "aria-label": "Ключевые цифры", children: [_jsxs("div", { children: [_jsx("p", { className: "fact-label", children: "В месяц" }), _jsx("p", { className: "total-figure", style: { fontSize: '2.25rem' }, children: money(totals.all) }), _jsxs("p", { className: "micro muted", children: ["по ", active.length, " активным"] })] }), _jsxs("div", { children: [_jsx("p", { className: "fact-label", children: "В год без изменений" }), _jsx("p", { className: "total-figure", style: { fontSize: '2.25rem' }, children: money(totals.all * 12) }), _jsx("p", { className: "micro muted", children: "при текущих тарифах" })] }), _jsxs("div", { children: [_jsx("p", { className: "fact-label", children: "Можно сэкономить" }), _jsx("p", { className: "total-figure", style: { fontSize: '2.25rem', color: cut.size ? 'var(--amber)' : undefined }, children: money(totals.cut) }), _jsx("p", { className: "micro muted", children: cut.size ? `высвобождается ${money(totals.cut * 12)} в год` : 'выберите подписки ниже' })] })] }),
        missing > 0 && _jsx('p', { className: 'small muted', children: 'В итогах и расчётах экономии пропущено подписок без курса — ' + missing }),
        _jsx(History, { state }),
        _jsx(Providers, { state }),
        _jsxs("section", { "aria-labelledby": "cat-title", children: [_jsxs("div", { className: "panel-head", children: [_jsx("h2", { className: "panel-title", id: "cat-title", children: "Куда уходят деньги" }), _jsx("span", { className: "micro muted", children: "в месяц" })] }), categories.length ? (_jsx("div", { className: "stack-tight", children: categories.map(([key, value]) => (_jsxs("div", { className: "cat-row", children: [_jsx("span", { children: CATEGORIES[key] ?? key }), _jsx("span", { className: "cat-track", children: _jsx("span", { className: "cat-fill", style: { width: `${(value / catMax) * 100}%`, display: 'block' } }) }), _jsx("span", { className: "cat-amount", children: money(value) })] }, key))) })) : (_jsx("p", { className: "small muted", children: "Категории появятся вместе с подписками." }))] }),
        _jsxs("section", { "aria-labelledby": "yearly-save-title", children: [_jsxs("div", { className: "panel-head", children: [_jsx("h2", { className: "panel-title", id: "yearly-save-title", children: "Если перейти на годовой тариф" }), _jsx("span", { className: "micro muted", children: "сравнение для ежемесячных подписок" })] }), (() => {
                        const monthlySubs = active.filter((s) => s.period === 'monthly');
                        if (!monthlySubs.length) {
                            return _jsx("p", { className: "small muted", children: "Нет активных ежемесячных подписок для сравнения." });
                        }
                        const rows = monthlySubs.map((s) => {
                            const preset = findPresetForTitle(s.title);
                            const region = preset?.regions.find((r) => r.currency === s.currency) || preset?.regions[0];
                            const annualCurrent = monthlyOf(s) * 12;
                            const sameTier = Boolean(region?.yearlyAmount && region.currency === s.currency && region.amount > 0 && Math.abs(s.amount - region.amount) / region.amount <= 0.25);
                            const annualPlan = sameTier
                                ? convert(region.yearlyAmount * (s.amount > 0 ? price(s) / s.amount : 1), s.currency, rates)
                                : annualCurrent * 0.83;
                            const save = Math.max(0, annualCurrent - annualPlan);
                            const exact = sameTier;
                            return { sub: s, annualCurrent, annualPlan, save, exact };
                        });
                        const totalSave = rows.reduce((acc, r) => acc + r.save, 0);
                        return (_jsxs("div", { className: "stack", children: [_jsxs("p", { className: "small muted", children: ["При оплате сразу за год можно сэкономить примерно ", _jsx("strong", { style: { color: 'var(--ink)' }, children: money(totalSave) }), " в год."] }), _jsx("div", { className: "rows", children: rows.map((r) => (_jsxs("div", { className: "row", style: { cursor: 'default', gridTemplateColumns: 'minmax(0,1fr) auto' }, children: [_jsxs("span", { className: "row-main", children: [_jsx("span", { className: "row-title", children: r.sub.title }), _jsxs("span", { className: "row-meta", children: [money(r.annualCurrent), "/год сейчас → ~", money(r.annualPlan), "/год (", r.exact ? 'тариф сервиса' : 'ориентир −17%', ")"] })] }), _jsxs("span", { className: "row-side", children: [_jsxs("span", { className: "row-amount", style: { color: 'var(--amber)' }, children: ["−", money(r.save)] }), _jsx("span", { className: "micro muted", children: "в год" })] })] }, r.sub.id))) })] }));
                    })()] }), _jsxs("section", { "aria-labelledby": "sim-title", children: [_jsxs("div", { className: "panel-head", children: [_jsx("h2", { className: "panel-title", id: "sim-title", children: "Экономия при отмене" }), _jsxs("span", { className: "micro muted", children: [cut.size, " ", plural(cut.size, 'подписка', 'подписки', 'подписок'), " в расчёте"] })] }), active.length ? (_jsxs("div", { className: "sim", children: [_jsx("div", { children: active.map((sub) => {
                                    const off = cut.has(sub.id);
                                    return (_jsxs("button", { type: "button", className: "sim-row", "data-off": off, "aria-pressed": off, onClick: () => setCut((prev) => {
                                            const next = new Set(prev);
                                            if (next.has(sub.id))
                                                next.delete(sub.id);
                                            else
                                                next.add(sub.id);
                                            return next;
                                        }), children: [_jsx("span", { className: "sim-box", "aria-hidden": "true", children: _jsx("svg", { width: "10", height: "10", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "3", children: _jsx("path", { d: "m5 12 5 5L19 7" }) }) }), _jsx("span", { className: "sim-name", children: sub.title }), _jsxs("span", { className: "sim-year", children: [money(monthlyOf(sub) * 12), " в год"] })] }, sub.id));
                                }) }), _jsxs("aside", { className: "sim-total", children: [_jsx("span", { className: "fact-label", children: "Останется платить" }), _jsx("span", { className: "sim-figure", "data-cut": cut.size > 0, children: money(totals.keep) }), _jsxs("span", { className: "micro muted", children: ["в месяц, вместо ", money(totals.all)] }), _jsx("hr", { className: "divider", style: { margin: '0.75rem 0' } }), _jsx("span", { className: "fact-label", children: "Экономия за год" }), _jsx("span", { className: "num", style: { fontSize: '1.25rem', color: cut.size ? 'var(--amber)' : 'var(--ink-3)' }, children: money(totals.cut * 12) }), _jsx("p", { className: "micro muted", style: { marginTop: '0.5rem' }, children: "Выбор не меняет статус подписок." })] })] })) : (_jsx(EmptyState, { title: "Нет активных подписок", text: "Добавьте пару подписок, и здесь можно будет взвесить, что оставить." }))] })] }));
}
