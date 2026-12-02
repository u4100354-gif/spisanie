import { jsx as _jsx, jsxs as _jsxs } from "../vendor/react-jsx-runtime.js";
import { Icon } from './Icon.js';
import { dayMonth, money, money2, urgency, whenLabel } from '../lib.js';
export function ScreenHead({ title, sub, actions, }) {
    return (_jsxs("header", { className: "screen-head", children: [_jsxs("div", { children: [_jsx("h1", { className: "screen-title", children: title }), sub ? _jsx("p", { className: "screen-sub", children: sub }) : null] }), actions ? _jsx("div", { className: "head-actions", children: actions }) : null] }));
}
export function SubRow({ sub, onOpen, showWhen = true, }) {
    const { day, month } = dayMonth(sub.next_charge_on);
    const urgencyValue = urgency(sub.daysLeft);
    const Tag = onOpen ? 'button' : 'div';
    return (_jsxs(Tag, { className: "row", "data-status": sub.status, ...(onOpen
            ? { type: 'button', onClick: onOpen, 'aria-label': 'Открыть ' + sub.title + ', продление ' + sub.next_charge_on }
            : {}), children: [_jsxs("span", { className: "row-day", children: [day, _jsx("small", { children: month })] }), _jsxs("span", { className: "row-main", children: [_jsxs("span", { className: "row-title", children: [sub.title, sub.trial ? _jsx("span", { className: "chip", "data-tone": "trial", style: { marginLeft: '0.5rem' }, children: "\u043F\u0440\u043E\u0431\u043D\u044B\u0439" }) : null, sub.status === 'paused' ? _jsx("span", { className: "chip", "data-tone": "paused", style: { marginLeft: '0.5rem' }, children: "\u043D\u0430 \u043F\u0430\u0443\u0437\u0435" }) : null, sub.status === 'cancelled' ? _jsx("span", { className: "chip", "data-tone": "cancelled", style: { marginLeft: '0.5rem' }, children: "\u043E\u0442\u043C\u0435\u043D\u0435\u043D\u0430" }) : null] }), _jsx("span", { className: "row-meta", children: sub.vendor || sub.note || (sub.auto_renew ? 'продлевается сама' : 'без автопродления') })] }), _jsxs("span", { className: "row-side", children: [_jsx("span", { className: "row-amount", children: money(sub.amount, sub.currency) }), sub.charged && sub.charged > sub.amount ? (_jsxs("span", { className: "row-tax", children: ["\u0441\u043F\u0438\u0441\u0430\u043D\u043E ", money2(sub.charged, sub.currency), " (+", (((sub.charged - sub.amount) / sub.amount) * 100).toFixed(1), "%)"] })) : null, showWhen ? (_jsx("span", { className: "row-when", "data-urgency": urgencyValue, children: whenLabel(sub.daysLeft) })) : null] })] }));
}
export function Stat({ label, value, note }) {
    return (_jsxs("div", { children: [_jsx("div", { className: "fact-label", children: label }), _jsx("div", { className: "fact-value", children: value }), note ? _jsx("div", { className: "micro muted", style: { marginTop: '0.15rem' }, children: note }) : null] }));
}
export function EmptyState({ title, text, action, }) {
    return (_jsxs("div", { className: "empty", children: [_jsx("p", { className: "empty-title", children: title }), _jsx("p", { children: text }), action] }));
}
export function CutIcon() {
    return _jsx(Icon, { name: "check", size: 10 });
}
