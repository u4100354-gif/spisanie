import { price, rub } from '../insights.js';
import { History, Providers } from '../components/Insights.js';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "../vendor/react-jsx-runtime.js";
import { useMemo, useState } from '../vendor/react-shim.js';
import { ScreenHead, EmptyState } from '../components/Parts.js';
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
    return (_jsxs(_Fragment, { children: [_jsx(ScreenHead, { title: "Траты", sub: "История оплат, стоимость подписок и экономия при смене тарифа." }), _jsxs("section", { className: "grid-3", "aria-label": "\u041A\u043B\u044E\u0447\u0435\u0432\u044B\u0435 \u0446\u0438\u0444\u0440\u044B", children: [_jsxs("div", { children: [_jsx("p", { className: "fact-label", children: "\u0412 \u043C\u0435\u0441\u044F\u0446" }), _jsx("p", { className: "total-figure", style: { fontSize: '2.25rem' }, children: money(totals.all) }), _jsxs("p", { className: "micro muted", children: ["\u043F\u043E ", active.length, " \u0430\u043A\u0442\u0438\u0432\u043D\u044B\u043C"] })] }), _jsxs("div", { children: [_jsx("p", { className: "fact-label", children: "\u0412 \u0433\u043E\u0434 \u0431\u0435\u0437 \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0439" }), _jsx("p", { className: "total-figure", style: { fontSize: '2.25rem' }, children: money(totals.all * 12) }), _jsx("p", { className: "micro muted", children: "\u0435\u0441\u043B\u0438 \u043D\u0435 \u0442\u0440\u043E\u0433\u0430\u0442\u044C \u043D\u0438 \u043E\u0434\u043D\u0443" })] }), _jsxs("div", { children: [_jsx("p", { className: "fact-label", children: "\u0412\u044B\u0431\u0440\u0430\u043D\u043E \u043E\u0442\u043A\u043B\u044E\u0447\u0438\u0442\u044C" }), _jsx("p", { className: "total-figure", style: { fontSize: '2.25rem', color: cut.size ? 'var(--amber)' : undefined }, children: money(totals.cut) }), _jsx("p", { className: "micro muted", children: cut.size ? `высвобождается ${money(totals.cut * 12)} в год` : 'ничего не выбрано' })] })] }),
        missing > 0 && _jsx('p', { className: 'small muted', children: 'В итогах и расчётах экономии пропущено подписок без курса — ' + missing }),
        _jsx(History, { state }),
        _jsx(Providers, { state }),
        _jsxs("section", { "aria-labelledby": "cat-title", children: [_jsxs("div", { className: "panel-head", children: [_jsx("h2", { className: "panel-title", id: "cat-title", children: "\u041A\u0443\u0434\u0430 \u0443\u0445\u043E\u0434\u044F\u0442 \u0434\u0435\u043D\u044C\u0433\u0438" }), _jsx("span", { className: "micro muted", children: "\u0432 \u043C\u0435\u0441\u044F\u0446" })] }), categories.length ? (_jsx("div", { className: "stack-tight", children: categories.map(([key, value]) => (_jsxs("div", { className: "cat-row", children: [_jsx("span", { children: CATEGORIES[key] ?? key }), _jsx("span", { className: "cat-track", children: _jsx("span", { className: "cat-fill", style: { width: `${(value / catMax) * 100}%`, display: 'block' } }) }), _jsx("span", { className: "cat-amount", children: money(value) })] }, key))) })) : (_jsx("p", { className: "small muted", children: "\u041A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u0438 \u043F\u043E\u044F\u0432\u044F\u0442\u0441\u044F \u0432\u043C\u0435\u0441\u0442\u0435 \u0441 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0430\u043C\u0438." }))] }),
        _jsxs("section", { "aria-labelledby": "yearly-save-title", children: [_jsxs("div", { className: "panel-head", children: [_jsx("h2", { className: "panel-title", id: "yearly-save-title", children: "\u0415\u0441\u043B\u0438 \u043F\u0435\u0440\u0435\u0439\u0442\u0438 \u043D\u0430 \u0433\u043E\u0434\u043E\u0432\u043E\u0439 \u0442\u0430\u0440\u0438\u0444" }), _jsx("span", { className: "micro muted", children: "\u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u0435 \u0434\u043B\u044F \u0435\u0436\u0435\u043C\u0435\u0441\u044F\u0447\u043D\u044B\u0445 \u043F\u043E\u0434\u043F\u0438\u0441\u043E\u043A" })] }), (() => {
                        const monthlySubs = active.filter((s) => s.period === 'monthly');
                        if (!monthlySubs.length) {
                            return _jsx("p", { className: "small muted", children: "\u041D\u0435\u0442 \u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0445 \u0435\u0436\u0435\u043C\u0435\u0441\u044F\u0447\u043D\u044B\u0445 \u043F\u043E\u0434\u043F\u0438\u0441\u043E\u043A \u0434\u043B\u044F \u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u044F." });
                        }
                        const rows = monthlySubs.map((s) => {
                            const preset = findPresetForTitle(s.title);
                            const region = preset?.regions.find((r) => r.currency === s.currency) || preset?.regions[0];
                            const annualCurrent = monthlyOf(s) * 12;
                            const annualPlan = region?.yearlyAmount && region.currency === s.currency
                                ? convert(region.yearlyAmount * (s.amount > 0 ? price(s) / s.amount : 1), s.currency, rates)
                                : annualCurrent * 0.83;
                            const save = Math.max(0, annualCurrent - annualPlan);
                            const exact = Boolean(region?.yearlyAmount && region.currency === s.currency);
                            return { sub: s, annualCurrent, annualPlan, save, exact };
                        });
                        const totalSave = rows.reduce((acc, r) => acc + r.save, 0);
                        return (_jsxs("div", { className: "stack", children: [_jsxs("p", { className: "small muted", children: ["\u041F\u0440\u0438 \u043E\u043F\u043B\u0430\u0442\u0435 \u0441\u0440\u0430\u0437\u0443 \u0437\u0430 \u0433\u043E\u0434 \u043C\u043E\u0436\u043D\u043E \u0441\u044D\u043A\u043E\u043D\u043E\u043C\u0438\u0442\u044C \u043F\u0440\u0438\u043C\u0435\u0440\u043D\u043E ", _jsx("strong", { style: { color: 'var(--ink)' }, children: money(totalSave) }), " \u0432 \u0433\u043E\u0434."] }), _jsx("div", { className: "rows", children: rows.map((r) => (_jsxs("div", { className: "row", style: { cursor: 'default', gridTemplateColumns: 'minmax(0,1fr) auto' }, children: [_jsxs("span", { className: "row-main", children: [_jsx("span", { className: "row-title", children: r.sub.title }), _jsxs("span", { className: "row-meta", children: [money(r.annualCurrent), "/\u0433\u043E\u0434 \u0441\u0435\u0439\u0447\u0430\u0441 \u2192 ~", money(r.annualPlan), "/\u0433\u043E\u0434 (", r.exact ? 'тариф сервиса' : 'ориентир −17%', ")"] })] }), _jsxs("span", { className: "row-side", children: [_jsxs("span", { className: "row-amount", style: { color: 'var(--amber)' }, children: ["\u2212", money(r.save)] }), _jsx("span", { className: "micro muted", children: "\u0432 \u0433\u043E\u0434" })] })] }, r.sub.id))) })] }));
                    })()] }), _jsxs("section", { "aria-labelledby": "sim-title", children: [_jsxs("div", { className: "panel-head", children: [_jsx("h2", { className: "panel-title", id: "sim-title", children: "\u0427\u0442\u043E \u0435\u0441\u043B\u0438 \u043E\u0442\u043C\u0435\u043D\u0438\u0442\u044C" }), _jsxs("span", { className: "micro muted", children: [cut.size, " ", plural(cut.size, 'подписка', 'подписки', 'подписок'), " \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u043E \u0432 \u043A\u043E\u0440\u0437\u0438\u043D\u0443"] })] }), active.length ? (_jsxs("div", { className: "sim", children: [_jsx("div", { children: active.map((sub) => {
                                    const off = cut.has(sub.id);
                                    return (_jsxs("button", { type: "button", className: "sim-row", "data-off": off, "aria-pressed": off, onClick: () => setCut((prev) => {
                                            const next = new Set(prev);
                                            if (next.has(sub.id))
                                                next.delete(sub.id);
                                            else
                                                next.add(sub.id);
                                            return next;
                                        }), children: [_jsx("span", { className: "sim-box", "aria-hidden": "true", children: _jsx("svg", { width: "10", height: "10", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "3", children: _jsx("path", { d: "m5 12 5 5L19 7" }) }) }), _jsx("span", { className: "sim-name", children: sub.title }), _jsxs("span", { className: "sim-year", children: [money(monthlyOf(sub) * 12), " \u0432 \u0433\u043E\u0434"] })] }, sub.id));
                                }) }), _jsxs("aside", { className: "sim-total", children: [_jsx("span", { className: "fact-label", children: "\u041E\u0441\u0442\u0430\u043D\u0435\u0442\u0441\u044F \u043F\u043B\u0430\u0442\u0438\u0442\u044C" }), _jsx("span", { className: "sim-figure", "data-cut": cut.size > 0, children: money(totals.keep) }), _jsxs("span", { className: "micro muted", children: ["\u0432 \u043C\u0435\u0441\u044F\u0446, \u0432\u043C\u0435\u0441\u0442\u043E ", money(totals.all)] }), _jsx("hr", { className: "divider", style: { margin: '0.75rem 0' } }), _jsx("span", { className: "fact-label", children: "\u042D\u043A\u043E\u043D\u043E\u043C\u0438\u044F \u0437\u0430 \u0433\u043E\u0434" }), _jsx("span", { className: "num", style: { fontSize: '1.25rem', color: cut.size ? 'var(--amber)' : 'var(--ink-3)' }, children: money(totals.cut * 12) }), _jsx("p", { className: "micro muted", style: { marginTop: '0.5rem' }, children: "\u0420\u0430\u0441\u043A\u043B\u0430\u0434\u043A\u0430 \u043D\u0435 \u043E\u0442\u043C\u0435\u043D\u044F\u0435\u0442 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438, \u0442\u043E\u043B\u044C\u043A\u043E \u043F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u0442 \u0446\u0435\u043D\u0443 \u043F\u0440\u0438\u0432\u044B\u0447\u0435\u043A." })] })] })) : (_jsx(EmptyState, { title: "\u041D\u0435\u0442 \u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0445 \u043F\u043E\u0434\u043F\u0438\u0441\u043E\u043A", text: "\u0414\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u043F\u0430\u0440\u0443 \u043F\u043E\u0434\u043F\u0438\u0441\u043E\u043A, \u0438 \u0437\u0434\u0435\u0441\u044C \u043C\u043E\u0436\u043D\u043E \u0431\u0443\u0434\u0435\u0442 \u0432\u0437\u0432\u0435\u0441\u0438\u0442\u044C, \u0447\u0442\u043E \u043E\u0441\u0442\u0430\u0432\u0438\u0442\u044C." }))] })] }));
}
