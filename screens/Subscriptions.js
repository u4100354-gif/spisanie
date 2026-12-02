import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "../vendor/react-jsx-runtime.js";
import { useMemo, useState } from '../vendor/react-shim.js';
import { ScreenHead, SubRow, EmptyState } from '../components/Parts.js';
import { SubscriptionSheet } from '../components/SubscriptionSheet.js';
import { Icon } from '../components/Icon.js';
import { CATEGORIES, convert, money, monthlyEquivalent, plural } from '../lib.js';
const FILTERS = [
    { id: 'all', label: 'Все' },
    { id: 'active', label: 'Активные' },
    { id: 'trial', label: 'Пробные' },
    { id: 'fx', label: 'В валюте $' },
    { id: 'paused', label: 'На паузе' },
    { id: 'cancelled', label: 'Отменённые' },
];
export function Subscriptions({ state, actions, notify, }) {
    const [filter, setFilter] = useState('all');
    const [query, setQuery] = useState('');
    const [sort, setSort] = useState('date');
    const [openId, setOpenId] = useState(null);
    const [adding, setAdding] = useState(false);
    const list = useMemo(() => {
        const q = query.trim().toLowerCase();
        let items = state.subs.filter((sub) => {
            if (filter === 'trial' && !sub.trial)
                return false;
            if (filter === 'active' && sub.status !== 'active')
                return false;
            if (filter === 'fx' && sub.currency === 'RUB')
                return false;
            if (filter === 'paused' && sub.status !== 'paused')
                return false;
            if (filter === 'cancelled' && sub.status !== 'cancelled')
                return false;
            if (filter === 'trial' && sub.status === 'cancelled')
                return false;
            if (!q)
                return true;
            return `${sub.title} ${sub.vendor ?? ''} ${CATEGORIES[sub.category] ?? ''}`.toLowerCase().includes(q);
        });
        items = [...items].sort((a, b) => {
            if (sort === 'amount') {
                return (convert(monthlyEquivalent(b.amount, b.period, b.period_days), b.currency, state.settings.rates) -
                    convert(monthlyEquivalent(a.amount, a.period, a.period_days), a.currency, state.settings.rates));
            }
            if (sort === 'title')
                return a.title.localeCompare(b.title, 'ru');
            return a.daysLeft - b.daysLeft;
        });
        return items;
    }, [state.subs, state.settings.rates, filter, query, sort]);
    const total = list
        .filter((s) => s.status === 'active')
        .reduce((sum, s) => sum + convert(monthlyEquivalent(s.amount, s.period, s.period_days), s.currency, state.settings.rates), 0);
    const editing = openId ? state.subs.find((s) => s.id === openId) ?? null : null;
    return (_jsxs(_Fragment, { children: [_jsx(ScreenHead, { title: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438", sub: `${list.length} ${plural(list.length, 'запись', 'записи', 'записей')} в выборке, ${money(total)} в месяц по активным.`, actions: _jsxs("button", { type: "button", className: "btn btn-primary", onClick: () => setAdding(true), children: [_jsx(Icon, { name: "plus", size: 14 }), "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0443"] }) }), _jsxs("div", { className: "spread", children: [_jsx("div", { className: "filters", role: "group", "aria-label": "\u0424\u0438\u043B\u044C\u0442\u0440 \u043F\u043E \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u044E", children: FILTERS.map((item) => (_jsx("button", { type: "button", className: "filter", "aria-pressed": filter === item.id, onClick: () => setFilter(item.id), children: item.label }, item.id))) }), _jsxs("div", { className: "inline", children: [_jsxs("label", { className: "search", children: [_jsx(Icon, { name: "search", size: 15 }), _jsx("span", { className: "visually-hidden", children: "\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0430\u043C" }), _jsx("input", { className: "input", value: query, onChange: (event) => setQuery(event.target.value), placeholder: "\u041D\u0430\u0439\u0442\u0438 \u0441\u0435\u0440\u0432\u0438\u0441" })] }), _jsxs("select", { className: "select", style: { width: 'auto' }, value: sort, onChange: (event) => setSort(event.target.value), "aria-label": "\u0421\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u043A\u0430", children: [_jsx("option", { value: "date", children: "\u041F\u043E \u0434\u0430\u0442\u0435" }), _jsx("option", { value: "amount", children: "\u041F\u043E \u0441\u0443\u043C\u043C\u0435" }), _jsx("option", { value: "title", children: "\u041F\u043E \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044E" })] })] })] }), list.length ? (_jsx("div", { className: "rows", children: list.map((sub) => (_jsx(SubRow, { sub: sub, onOpen: () => setOpenId(sub.id) }, sub.id))) })) : (_jsx(EmptyState, { title: "\u041D\u0438\u0447\u0435\u0433\u043E \u043D\u0435 \u043D\u0430\u0448\u043B\u043E\u0441\u044C", text: "\u0421\u0431\u0440\u043E\u0441\u044C\u0442\u0435 \u0444\u0438\u043B\u044C\u0442\u0440 \u0438\u043B\u0438 \u0434\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u043F\u0435\u0440\u0432\u0443\u044E \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0443 \u2014 \u0441\u0443\u043C\u043C\u0430 \u0438 \u0434\u0430\u0442\u0430 \u0437\u0430\u0439\u043C\u0443\u0442 \u043F\u043E\u043B\u043C\u0438\u043D\u0443\u0442\u044B.", action: _jsx("button", { type: "button", className: "btn btn-sm", onClick: () => { setFilter('all'); setQuery(''); }, children: "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0444\u0438\u043B\u044C\u0442\u0440\u044B" }) })), editing ? (_jsx(SubscriptionSheet, { sub: editing, accounts: state.accounts, rates: state.settings.rates, defaultRemindDays: state.settings.defaultRemindDays, onClose: () => setOpenId(null), onSave: async (body) => {
                    await actions.update(editing.id, body);
                    setOpenId(null);
                    notify('Подписка обновлена');
                }, onDelete: async () => {
                    await actions.remove(editing.id);
                    setOpenId(null);
                    notify('Подписка удалена');
                }, onAction: async (kind) => {
                    await actions.action(editing.id, kind);
                    notify('Статус обновлён');
                } })) : null, adding ? (_jsx(SubscriptionSheet, { accounts: state.accounts, rates: state.settings.rates, defaultRemindDays: state.settings.defaultRemindDays, onClose: () => setAdding(false), onSave: async (body) => {
                    await actions.create(body);
                    setAdding(false);
                    notify('Подписка добавлена');
                } })) : null] }));
}
