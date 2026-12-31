import { Forecast } from '../components/Insights.js';
import { forecast, total } from '../insights.js';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "../vendor/react-jsx-runtime.js";
import { useMemo, useState } from '../vendor/react-shim.js';
import { ScreenHead } from '../components/Parts.js';
import { Icon } from '../components/Icon.js';
import { MONTHS_GEN, WEEKDAYS, money, money2, toISO, whenLabel, diffDays } from '../lib.js';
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
    const start = cells[0].iso;
    const through = cells[cells.length - 1].iso;
    const events = useMemo(() => forecast(state.subs, start, through, state.settings.rates),
        [state.subs, state.settings.rates, start, through]);
    const byDay = new Map();
    for (const event of events) {
        if (!byDay.has(event.date)) byDay.set(event.date, []);
        byDay.get(event.date).push(event);
    }
    const key = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}`;
    const monthEvents = events.filter(e => e.date.startsWith(key));
    const auto = total(monthEvents.filter(e => !e.manual));
    const manual = total(monthEvents.filter(e => e.manual));
    const summary = [
        MONTHS_GEN[cursor.month][0].toUpperCase() + MONTHS_GEN[cursor.month].slice(1) + ' ' + cursor.year,
        'автопродления ' + money(auto.amount),
        'вручную ' + money(manual.amount),
        auto.missing || manual.missing ? 'часть сумм без курса' : '',
    ].filter(Boolean).join(' · ');
    const eventLabel = (sub, days) => [sub.title, money2(sub.amount, sub.currency),
        sub.manual ? 'вручную' : 'автопродление', whenLabel(days)].join(' · ');
    const shift = (delta) => {
        setCursor((prev) => {
            const next = new Date(prev.year, prev.month + delta, 1, 12);
            return { year: next.getFullYear(), month: next.getMonth() };
        });
    };
    return (_jsxs(_Fragment, { children: [_jsx(ScreenHead, { title: "\u041A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C", sub: summary, actions: _jsxs("div", { className: "inline", children: [_jsx("button", { type: "button", className: "icon-btn", onClick: () => shift(-1), "aria-label": "\u041F\u0440\u0435\u0434\u044B\u0434\u0443\u0449\u0438\u0439 \u043C\u0435\u0441\u044F\u0446", children: "\u2039" }), _jsx("button", { type: "button", className: "btn btn-sm", onClick: () => {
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
                        return (_jsxs("div", { className: "cal-cell", "data-today": cell.iso === state.meta.today, "data-muted": !cell.inMonth, role: "gridcell", children: [_jsx("span", { className: "cal-date", children: Number(cell.iso.slice(8, 10)) }), items.slice(0, 3).map((sub) => (_jsxs("button", { type: "button", className: "cal-item", "data-manual": sub.manual,
                                onClick: () => notify(eventLabel(sub, days)), title: eventLabel(sub, days),
                                "aria-label": eventLabel(sub, days), children: [_jsx("span", { children: sub.title }), _jsx("span", { children: Math.round(sub.amount) })] }, sub.id))), items.length > 3 ? _jsxs("span", { className: "cal-more", children: ["\u0435\u0449\u0451 ", items.length - 3] }) : null] }, cell.iso));
                    })] }), _jsx(Forecast, { state })] }));
}
