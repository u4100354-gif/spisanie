import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "../vendor/react-jsx-runtime.js";
import { useMemo, useState } from '../vendor/react-shim.js';
import { ScreenHead, EmptyState } from '../components/Parts.js';
import { Icon } from '../components/Icon.js';
import { MONTHS_GEN, WEEKDAYS, money, plural, parseISO, toISO, whenLabel, diffDays } from '../lib.js';
import { downloadIcs } from '../ics.js';
export function CalendarScreen({ state, notify }) {
    const [cursor, setCursor] = useState(() => {
        const [y, m] = state.meta.today.split('-').map(Number);
        return { year: y, month: m - 1 };
    });
    const cells = useMemo(() => {
        const first = new Date(cursor.year, cursor.month, 1, 12);
        const startOffset = (first.getDay() + 6) % 7;
        const daysInMonth = new Date(cursor.year, cursor.month + 1, 0, 12).getDate();
        const total = Math.ceil((startOffset + daysInMonth) / 7) * 7;
        const list = [];
        for (let i = 0; i < total; i += 1) {
            const d = new Date(cursor.year, cursor.month, 1 - startOffset + i, 12);
            list.push({ iso: toISO(d), inMonth: d.getMonth() === cursor.month });
        }
        return list;
    }, [cursor]);
    const byDay = useMemo(() => {
        const map = new Map();
        for (const sub of state.subs) {
            if (sub.status === 'cancelled')
                continue;
            const key = sub.next_charge_on;
            map.set(key, [...(map.get(key) || []), sub]);
        }
        return map;
    }, [state.subs]);
    const monthTotal = [...byDay.entries()]
        .filter(([day]) => day.slice(0, 7) === `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}`)
        .reduce((sum, [, subs]) => {
        for (const sub of subs) {
            if (sub.status !== 'active')
                continue;
            sum.value +=
                sub.currency === 'RUB'
                    ? sub.amount
                    : (sub.amount * Number(state.settings.rates[sub.currency] ?? 1)) / Number(state.settings.rates.RUB ?? 1);
            sum.count += 1;
        }
        return sum;
    }, { value: 0, count: 0 });
    const shift = (delta) => {
        setCursor((prev) => {
            const next = new Date(prev.year, prev.month + delta, 1, 12);
            return { year: next.getFullYear(), month: next.getMonth() };
        });
    };
    return (_jsxs(_Fragment, { children: [_jsx(ScreenHead, { title: "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C", sub: `${MONTHS_GEN[cursor.month][0].toUpperCase()}${MONTHS_GEN[cursor.month].slice(1)} ${cursor.year}: ${monthTotal.count} ${plural(monthTotal.count, 'списание', 'списания', 'списаний')} на ${money(monthTotal.value)}.`, actions: _jsxs("div", { className: "inline", children: [_jsx("button", { type: "button", className: "icon-btn", onClick: () => shift(-1), "aria-label": "\u041F\u0440\u0435\u0434\u044B\u0434\u0443\u0449\u0438\u0439 \u043C\u0435\u0441\u044F\u0446", children: "\u2039" }), _jsx("button", { type: "button", className: "btn btn-sm", onClick: () => {
                                const [y, m] = state.meta.today.split('-').map(Number);
                                setCursor({ year: y, month: m - 1 });
                            }, children: "\u0421\u0435\u0433\u043E\u0434\u043D\u044F" }), _jsx("button", { type: "button", className: "icon-btn", onClick: () => shift(1), "aria-label": "\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 \u043C\u0435\u0441\u044F\u0446", children: "\u203A" }), _jsxs("button", { type: "button", className: "btn btn-primary btn-sm", onClick: () => {
                                const count = downloadIcs(state.subs, state.settings.defaultRemindDays);
                                if (count > 0)
                                    notify(`Экспортировано событий: ${count}. Откройте файл, чтобы добавить в календарь.`);
                                else
                                    notify('Нет активных подписок для экспорта', 'bad');
                            }, children: [_jsx(Icon, { name: "download", size: 13 }), "\u0412 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C (.ics)"] })] }) }), _jsxs("div", { className: "cal", role: "grid", "aria-label": `Списания на ${MONTHS_GEN[cursor.month]} ${cursor.year}`, children: [WEEKDAYS.map((day) => (_jsx("div", { className: "cal-week", role: "columnheader", children: day }, day))), cells.map((cell) => {
                        const items = byDay.get(cell.iso) || [];
                        const days = diffDays(state.meta.today, cell.iso);
                        return (_jsxs("div", { className: "cal-cell", "data-today": cell.iso === state.meta.today, "data-muted": !cell.inMonth, role: "gridcell", children: [_jsx("span", { className: "cal-date", children: Number(cell.iso.slice(8, 10)) }), items.slice(0, 3).map((sub) => (_jsxs("button", { type: "button", className: "cal-item", onClick: () => notify(`${sub.title} — ${money(sub.amount, sub.currency)}, ${whenLabel(days)}`), title: `${sub.title} — ${money(sub.amount, sub.currency)}`, children: [_jsx("span", { children: sub.title }), _jsx("span", { children: Math.round(sub.amount) })] }, sub.id))), items.length > 3 ? _jsxs("span", { className: "cal-more", children: ["\u0435\u0449\u0451 ", items.length - 3] }) : null] }, cell.iso));
                    })] }), _jsxs("section", { "aria-labelledby": "cal-list", children: [_jsxs("div", { className: "panel-head", children: [_jsx("h2", { className: "panel-title", id: "cal-list", children: "\u0427\u0442\u043E \u0432\u043F\u0435\u0440\u0435\u0434\u0438" }), _jsxs("button", { type: "button", className: "panel-link", onClick: () => notify('Экспорт в CSV доступен по адресу /api/export'), children: [_jsx(Icon, { name: "download", size: 12 }), " \u0441\u043A\u0430\u0447\u0430\u0442\u044C CSV"] })] }), (() => {
                        const upcoming = state.subs
                            .filter((s) => s.status === 'active')
                            .sort((a, b) => a.daysLeft - b.daysLeft)
                            .slice(0, 12);
                        if (!upcoming.length) {
                            return _jsx(EmptyState, { title: "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C \u043F\u0443\u0441\u0442", text: "\u0414\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438 \u2014 \u043A\u0430\u0436\u0434\u0430\u044F \u0437\u0430\u0439\u043C\u0451\u0442 \u0441\u0432\u043E\u044E \u0434\u0430\u0442\u0443." });
                        }
                        return (_jsx("div", { className: "stack-tight", children: upcoming.map((sub) => {
                                const d = parseISO(sub.next_charge_on);
                                return (_jsxs("div", { className: "note", children: [_jsxs("span", { children: [_jsxs("span", { className: "num muted", style: { marginRight: '0.75rem' }, children: [String(d.getDate()).padStart(2, '0'), ".", String(d.getMonth() + 1).padStart(2, '0')] }), sub.title] }), _jsxs("span", { className: "inline", children: [_jsx("span", { className: "micro num muted", children: money(sub.amount, sub.currency) }), _jsx("span", { className: "micro muted", children: whenLabel(sub.daysLeft) })] })] }, sub.id));
                            }) }));
                    })()] })] }));
}
