import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "../vendor/react-jsx-runtime.js";
import { useMemo, useState } from '../vendor/react-shim.js';
import { Horizon } from '../components/Horizon.js';
import { ScreenHead, SubRow, Stat, EmptyState } from '../components/Parts.js';
import { Icon } from '../components/Icon.js';
import { SubscriptionSheet } from '../components/SubscriptionSheet.js';
import { longDate, money, plural, whenLabel } from '../lib.js';
export function Dashboard({ state, onNavigate, actions, notify, }) {
    const [openId, setOpenId] = useState(null);
    const [adding, setAdding] = useState(false);
    const active = state.subs.filter((s) => s.status === 'active');
    const soon = active
        .filter((s) => s.daysLeft <= 14)
        .sort((a, b) => a.daysLeft - b.daysLeft);
    const nearest = [...active].sort((a, b) => a.daysLeft - b.daysLeft);
    const editing = openId ? state.subs.find((s) => s.id === openId) ?? null : null;
    const savedIfCut = useMemo(() => {
        const cache = soon.filter((s) => s.trial);
        return cache.reduce((sum, s) => sum + s.amount, 0);
    }, [soon]);
    const todayLabel = longDate(state.meta.today);
    const nextSub = nearest[0];
    return (_jsxs(_Fragment, { children: [_jsx(ScreenHead, { title: "\u0421\u0435\u0433\u043E\u0434\u043D\u044F", sub: `${todayLabel}. ${nextSub ? `Ближайшее списание — ${nextSub.title}, ${whenLabel(nextSub.daysLeft)}.` : 'Даты продлений собраны в одном месте.'}`, actions: _jsxs("button", { type: "button", className: "btn btn-primary", onClick: () => setAdding(true), children: [_jsx(Icon, { name: "plus", size: 14 }), "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0443"] }) }), _jsxs("section", { className: "summary", "aria-label": "\u0421\u0432\u043E\u0434\u043A\u0430", children: [_jsxs("div", { className: "total", children: [_jsx("h2", { className: "fact-label", children: state.stats.taxMonthly > 0 ? 'Уходит в месяц с налогами' : 'Уходит каждый месяц' }), _jsxs("p", { className: "total-figure", children: [Math.round(state.stats.monthly + state.stats.taxMonthly)
                                        .toLocaleString('ru-RU')
                                        .replace(/\u00a0/g, ' '), _jsx("span", { className: "unit", children: " \u20BD" })] }), _jsxs("p", { className: "total-line", children: ["\u0417\u0430 \u0433\u043E\u0434 \u2014 ", _jsx("strong", { children: money(state.stats.yearly + state.stats.taxYearly) }), state.stats.taxMonthly > 0
                                        ? ` (подписки ${state.stats.monthlyLabel} + налоги ${state.stats.taxMonthlyLabel}/мес)`
                                        : '', ". \u042D\u0442\u043E ", state.stats.activeCount, ' ', plural(state.stats.activeCount, 'активная подписка', 'активные подписки', 'активных подписок'), state.stats.trialCount > 0 ? `, ${state.stats.trialCount} из них ещё не списали деньги` : '', "."] }), state.settings.monthlyBudget && state.settings.monthlyBudget > 0 ? (() => {
                                const spent = state.stats.monthly + state.stats.taxMonthly;
                                const limit = state.settings.monthlyBudget;
                                const pct = Math.min(100, Math.round((spent / limit) * 100));
                                const over = spent > limit;
                                return (_jsxs("div", { className: "budget-box", "data-over": over ? 'true' : undefined, children: [_jsxs("div", { className: "budget-head", children: [_jsxs("span", { children: ["\u041B\u0438\u043C\u0438\u0442 ", money(limit), "/\u043C\u0435\u0441"] }), _jsx("span", { children: over
                                                        ? `превышение на ${money(spent - limit)}`
                                                        : `осталось ${money(limit - spent)} (${pct}%)` })] }), _jsx("div", { className: "budget-track", children: _jsx("span", { className: "budget-fill", style: { width: `${pct}%` } }) })] }));
                            })() : null, _jsxs("div", { className: "total-facts", children: [_jsx(Stat, { label: "\u0411\u043B\u0438\u0436\u0430\u0439\u0448\u0435\u0435 \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0435", value: nextSub ? whenLabel(nextSub.daysLeft) : '—', note: nextSub ? `${nextSub.title}, ${money(nextSub.amount, nextSub.currency)}` : 'нет активных подписок' }), _jsx(Stat, { label: "\u041F\u0440\u043E\u0431\u043D\u044B\u0445 \u043F\u0435\u0440\u0438\u043E\u0434\u043E\u0432", value: String(state.stats.trialCount), note: savedIfCut > 0 ? `${money(savedIfCut)} можно не платить` : 'всё уже оплачено' }), _jsx(Stat, { label: "\u041D\u0430\u043B\u043E\u0433\u0438 \u0438 \u043A\u043E\u043C\u0438\u0441\u0441\u0438\u0438", value: state.stats.taxMonthly > 0 ? state.stats.taxMonthlyLabel : '—', note: state.stats.taxMonthly > 0 ? `в месяц, ${state.stats.taxYearlyLabel} в год` : 'укажите реальные списания' }), _jsx(Stat, { label: "\u041D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F", value: String(state.stats.unread), note: "\u043D\u0435\u043F\u0440\u043E\u0447\u0438\u0442\u0430\u043D\u043D\u044B\u0445 \u0441\u0438\u0433\u043D\u0430\u043B\u043E\u0432" })] })] }), _jsx(Horizon, { subs: state.subs, today: state.meta.today, rates: state.settings.rates })] }), _jsxs("div", { className: "grid-2", children: [_jsxs("section", { "aria-labelledby": "soon-title", children: [_jsxs("div", { className: "panel-head", children: [_jsx("h2", { className: "panel-title", id: "soon-title", children: "\u0421\u043A\u043E\u0440\u043E \u0441\u043F\u0438\u0448\u0435\u0442\u0441\u044F" }), _jsx("button", { type: "button", className: "panel-link", onClick: () => onNavigate('calendar'), children: "\u0432\u0435\u0441\u044C \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C" })] }), soon.length ? (_jsx("div", { className: "rows", children: soon.map((sub) => (_jsxs("div", { className: "row-wrap", children: [_jsx(SubRow, { sub: sub, onOpen: () => setOpenId(sub.id) }), sub.daysLeft <= 3 ? (_jsxs("div", { className: "row-quick", children: [_jsxs("button", { type: "button", className: "btn btn-sm", onClick: async () => {
                                                        await actions.action(sub.id, 'renew', 'paid');
                                                        notify(`Оплата «${sub.title}» отмечена`);
                                                    }, children: [_jsx(Icon, { name: "check", size: 12 }), "\u041E\u043F\u043B\u0430\u0447\u0435\u043D\u043E"] }), _jsx("button", { type: "button", className: "btn btn-quiet btn-sm btn-danger", onClick: async () => {
                                                        if (sub.cancel_url && sub.cancel_url.startsWith('http')) {
                                                            window.open(sub.cancel_url, '_blank', 'noreferrer');
                                                        }
                                                        await actions.action(sub.id, 'cancel');
                                                        notify(`«${sub.title}» отменена`);
                                                    }, children: "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C" })] })) : null] }, sub.id))) })) : (_jsx(EmptyState, { title: "\u0411\u043B\u0438\u0436\u0430\u0439\u0448\u0438\u0435 \u0434\u0432\u0435 \u043D\u0435\u0434\u0435\u043B\u0438 \u0441\u0432\u043E\u0431\u043E\u0434\u043D\u044B", text: "\u041D\u0438 \u043E\u0434\u043D\u043E\u0439 \u0434\u0430\u0442\u044B \u043F\u0440\u043E\u0434\u043B\u0435\u043D\u0438\u044F. \u0414\u0430\u043B\u044C\u0448\u0435 \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u043E \u2014 \u0440\u0435\u0435\u0441\u0442\u0440 \u0432\u0441\u0451 \u0440\u0430\u0432\u043D\u043E \u0441\u043B\u0435\u0434\u0438\u0442 \u0437\u0430 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u0451\u043C.", action: _jsx("button", { type: "button", className: "btn btn-sm", onClick: () => onNavigate('calendar'), children: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044C" }) }))] }), _jsxs("section", { "aria-labelledby": "trial-title", children: [_jsxs("div", { className: "panel-head", children: [_jsx("h2", { className: "panel-title", id: "trial-title", children: "\u041F\u0440\u043E\u0431\u043D\u044B\u0435 \u0438 \u043F\u043E\u0434 \u0432\u043E\u043F\u0440\u043E\u0441\u043E\u043C" }), _jsx("button", { type: "button", className: "panel-link", onClick: () => onNavigate('subs'), children: "\u0432\u0441\u0435 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438" })] }), state.stats.trialCount > 0 ? (_jsx("div", { className: "stack-tight", children: active
                                    .filter((s) => s.trial)
                                    .sort((a, b) => a.daysLeft - b.daysLeft)
                                    .map((sub) => (_jsxs("div", { className: "note", "data-kind": "trial", children: [_jsxs("span", { children: [sub.title, " \u2014 ", money(sub.amount, sub.currency), ", ", whenLabel(sub.daysLeft)] }), _jsx("button", { type: "button", className: "btn btn-sm", onClick: () => setOpenId(sub.id), children: "\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C" })] }, sub.id))) })) : (_jsx("p", { className: "small muted", children: "\u0411\u0435\u0441\u043F\u043B\u0430\u0442\u043D\u044B\u0445 \u043F\u0435\u0440\u0438\u043E\u0434\u043E\u0432, \u043A\u043E\u0442\u043E\u0440\u044B\u0435 \u0432\u043E\u0442-\u0432\u043E\u0442 \u043F\u0440\u0435\u0432\u0440\u0430\u0442\u044F\u0442\u0441\u044F \u0432 \u043E\u043F\u043B\u0430\u0442\u0443, \u0441\u0435\u0439\u0447\u0430\u0441 \u043D\u0435\u0442." })), _jsx("hr", { className: "divider", style: { margin: '1.5rem 0' } }), _jsxs("div", { className: "panel-head", children: [_jsx("h2", { className: "panel-title", id: "notes-title", children: "\u0421\u0438\u0433\u043D\u0430\u043B\u044B" }), state.stats.unread > 0 ? (_jsx("button", { type: "button", className: "panel-link", onClick: async () => {
                                            await fetch('/api/notifications/read', { method: 'POST' });
                                            notify('Сигналы отмечены прочитанными');
                                            window.location.reload();
                                        }, children: "\u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u044C \u0432\u0441\u0435" })) : null] }), state.notifications.length ? (_jsx("div", { className: "notes", children: state.notifications.slice(0, 5).map((note) => (_jsxs("article", { className: "note", "data-kind": note.kind, children: [_jsxs("span", { children: [_jsx("span", { children: note.title }), ' ', _jsx("span", { className: "micro muted", children: note.kind === 'upcoming'
                                                        ? 'скоро продление'
                                                        : note.kind === 'trial'
                                                            ? 'пробный период'
                                                            : 'пробный заканчивается' })] }), _jsxs("span", { className: "micro num muted", children: [note.next_charge_on.slice(8, 10), ".", note.next_charge_on.slice(5, 7)] })] }, note.id))) })) : (_jsx("p", { className: "small muted", children: "\u041F\u043E\u043A\u0430 \u0442\u0438\u0445\u043E. \u0421\u0438\u0433\u043D\u0430\u043B\u044B \u043F\u043E\u044F\u0432\u044F\u0442\u0441\u044F \u0437\u0430 \u043D\u0435\u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0434\u043D\u0435\u0439 \u0434\u043E \u043F\u0440\u043E\u0434\u043B\u0435\u043D\u0438\u044F." }))] })] }), editing ? (_jsx(SubscriptionSheet, { sub: editing, accounts: state.accounts, rates: state.settings.rates, defaultRemindDays: state.settings.defaultRemindDays, onClose: () => setOpenId(null), onSave: async (body) => {
                    await actions.update(editing.id, body);
                    setOpenId(null);
                    notify('Подписка обновлена');
                }, onDelete: async () => {
                    await actions.remove(editing.id);
                    setOpenId(null);
                    notify('Подписка удалена');
                }, onAction: async (kind, status) => {
                    await actions.action(editing.id, kind, status);
                    notify(kind === 'cancel'
                        ? 'Отмечено как отменённое'
                        : kind === 'pause'
                            ? 'Подписка на паузе'
                            : kind === 'resume'
                                ? 'Снова активна'
                                : 'Продление отмечено');
                } })) : null, adding ? (_jsx(SubscriptionSheet, { accounts: state.accounts, rates: state.settings.rates, defaultRemindDays: state.settings.defaultRemindDays, onClose: () => setAdding(false), onSave: async (body) => {
                    await actions.create(body);
                    setAdding(false);
                    notify('Подписка добавлена');
                } })) : null] }));
}
