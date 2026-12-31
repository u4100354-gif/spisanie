import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "../vendor/react-jsx-runtime.js";
import { useMemo, useState } from '../vendor/react-shim.js';
import { api } from '../api.js?v=velvet2';
import { Horizon } from '../components/Horizon.js';
import { ScreenHead, SubRow, Stat, EmptyState } from '../components/Parts.js?v=glass1';
import { Icon } from '../components/Icon.js?v=glass1';
import { SubscriptionSheet } from '../components/SubscriptionSheet.js?v=velvet2';
import { price, rub } from '../insights.js';
import { longDate, money, plural, whenLabel } from '../lib.js';
export function Dashboard({ state, onNavigate, actions, notify, reload, }) {
    const [openId, setOpenId] = useState(null);
    const [adding, setAdding] = useState(false);
    const active = state.subs.filter((s) => s.status === 'active');
    const soon = active
        .filter((s) => s.daysLeft <= 14)
        .sort((a, b) => a.daysLeft - b.daysLeft);
    const nearest = [...active].sort((a, b) => a.daysLeft - b.daysLeft);
    const editing = openId ? state.subs.find((s) => s.id === openId) ?? null : null;
    const savedIfCut = useMemo(() => {
        return soon
            .filter((s) => s.trial)
            .reduce((sum, s) => sum + (rub(price(s), s.currency, state.settings.rates) ?? 0), 0);
    }, [soon, state.settings.rates]);
    const todayLabel = longDate(state.meta.today);
    const nextSub = nearest[0];
    return (_jsxs(_Fragment, { children: [_jsx(ScreenHead, { title: "Сегодня", sub: `${todayLabel}. ${nextSub ? `Ближайшее продление — ${nextSub.title}, ${whenLabel(nextSub.daysLeft)}.` : 'Даты продлений собраны в одном месте.'}`, actions: _jsxs("button", { type: "button", className: "btn btn-primary", onClick: () => setAdding(true), children: [_jsx(Icon, { name: "plus", size: 14 }), "Добавить подписку"] }) }), _jsxs("section", { className: "summary", "aria-label": "Сводка", children: [_jsxs("div", { className: "total", children: [_jsx("h2", { className: "fact-label", children: state.stats.taxMonthly > 0 ? 'Уходит в месяц с налогами' : 'Уходит каждый месяц' }), _jsxs("p", { className: "total-figure", children: [Math.round(state.stats.monthly + state.stats.taxMonthly)
                                        .toLocaleString('ru-RU')
                                        .replace(/ /g, ' '), _jsx("span", { className: "unit", children: " ₽" })] }), _jsxs("p", { className: "total-line", children: ["За год — ", _jsx("strong", { children: money(state.stats.yearly + state.stats.taxYearly) }), state.stats.taxMonthly > 0
                                        ? ` (подписки ${state.stats.monthlyLabel} + налоги ${state.stats.taxMonthlyLabel}/мес)`
                                        : '', ". Это ", state.stats.activeCount, ' ', plural(state.stats.activeCount, 'активная подписка', 'активные подписки', 'активных подписок'), state.stats.trialCount > 0 ? `, ${state.stats.trialCount} из них на пробном периоде` : '', "."] }), state.stats.missingRates > 0 ? _jsxs("p", { className: "micro muted", style: { marginTop: '0.45rem' }, children: ["Без курса в итогах пропущено: ", state.stats.missingRates] }) : null, state.settings.monthlyBudget && state.settings.monthlyBudget > 0 ? (() => {
                                const spent = state.stats.monthly + state.stats.taxMonthly;
                                const limit = state.settings.monthlyBudget;
                                const pct = Math.min(100, Math.round((spent / limit) * 100));
                                const over = spent > limit;
                                return (_jsxs("div", { className: "budget-box", "data-over": over ? 'true' : undefined, children: [_jsxs("div", { className: "budget-head", children: [_jsxs("span", { children: ["Лимит ", money(limit), "/мес"] }), _jsx("span", { children: over
                                                        ? `превышение на ${money(spent - limit)}`
                                                        : `осталось ${money(limit - spent)} (${pct}%)` })] }), _jsx("div", { className: "budget-track", children: _jsx("span", { className: "budget-fill", style: { width: `${pct}%` } }) })] }));
                            })() : null, _jsxs("div", { className: "total-facts", children: [_jsx(Stat, { label: "Ближайшее продление", value: nextSub ? whenLabel(nextSub.daysLeft) : '—', note: nextSub ? `${nextSub.title}, ${money(nextSub.amount, nextSub.currency)}` : 'нет активных подписок' }), _jsx(Stat, { label: "Пробных периодов", value: String(state.stats.trialCount), note: savedIfCut > 0 ? `${money(savedIfCut)} можно не платить` : 'сейчас нет пробных' }), _jsx(Stat, { label: "Налоги и комиссии", value: state.stats.taxMonthly > 0 ? state.stats.taxMonthlyLabel : '—', note: state.stats.taxMonthly > 0 ? `в месяц, ${state.stats.taxYearlyLabel} в год` : 'укажите реальные списания' }), _jsx(Stat, { label: "Напоминания", value: String(state.stats.unread), note: "непрочитанных" })] })] }), _jsx(Horizon, { subs: state.subs, today: state.meta.today, rates: state.settings.rates })] }), _jsxs("div", { className: "grid-2", children: [_jsxs("section", { "aria-labelledby": "soon-title", children: [_jsxs("div", { className: "panel-head", children: [_jsx("h2", { className: "panel-title", id: "soon-title", children: "Ближайшие продления" }), _jsx("button", { type: "button", className: "panel-link", onClick: () => onNavigate('calendar'), children: "весь календарь" })] }), soon.length ? (_jsx("div", { className: "rows", children: soon.map((sub) => (_jsxs("div", { className: "row-wrap", children: [_jsx(SubRow, { sub: sub, onOpen: () => setOpenId(sub.id) }), sub.daysLeft <= 3 ? (_jsxs("div", { className: "row-quick", children: [_jsxs("button", { type: "button", className: "btn btn-sm", onClick: async () => {
                                                        await actions.action(sub.id, 'renew', 'paid');
                                                        notify(`Оплата «${sub.title}» отмечена`);
                                                    }, children: [_jsx(Icon, { name: "check", size: 12 }), "Оплачено"] }), _jsx("button", { type: "button", className: "btn btn-quiet btn-sm btn-danger", onClick: async () => {
                                                        if (!confirm('Отметить подписку «' + sub.title + '» как отменённую в реестре?')) return;
                                                        if (sub.cancel_url && sub.cancel_url.startsWith('http')) {
                                                            window.open(sub.cancel_url, '_blank', 'noreferrer');
                                                        }
                                                        await actions.action(sub.id, 'cancel');
                                                        notify(`«${sub.title}» отменена`);
                                                    }, children: "Отменить" })] })) : null] }, sub.id))) })) : (_jsx(EmptyState, { title: "Ближайшие две недели свободны", text: "Другие даты можно посмотреть в календаре.", action: _jsx("button", { type: "button", className: "btn btn-sm", onClick: () => onNavigate('calendar'), children: "Открыть календарь" }) }))] }), _jsxs("section", { "aria-labelledby": "trial-title", children: [_jsxs("div", { className: "panel-head", children: [_jsx("h2", { className: "panel-title", id: "trial-title", children: "Пробные периоды" }), _jsx("button", { type: "button", className: "panel-link", onClick: () => onNavigate('subs'), children: "все подписки" })] }), state.stats.trialCount > 0 ? (_jsx("div", { className: "stack-tight", children: active
                                    .filter((s) => s.trial)
                                    .sort((a, b) => a.daysLeft - b.daysLeft)
                                    .map((sub) => (_jsxs("div", { className: "note", "data-kind": "trial", children: [_jsxs("span", { children: [sub.title, " — ", money(sub.amount, sub.currency), ", ", whenLabel(sub.daysLeft)] }), _jsx("button", { type: "button", className: "btn btn-sm", onClick: () => setOpenId(sub.id), children: "Проверить" })] }, sub.id))) })) : (_jsx("p", { className: "small muted", children: "Сейчас нет пробных подписок." })), _jsx("hr", { className: "divider", style: { margin: '1.5rem 0' } }), _jsxs("div", { className: "panel-head", children: [_jsx("h2", { className: "panel-title", id: "notes-title", children: "Напоминания" }), state.stats.unread > 0 ? (_jsx("button", { type: "button", className: "panel-link", onClick: async () => {
                                            try {
                                                await api.readNotifications();
                                                await reload();
                                                notify('Напоминания отмечены прочитанными');
                                            }
                                            catch (err) {
                                                notify(err instanceof Error ? err.message : 'Не удалось обновить напоминания', 'bad');
                                            }
                                        }, children: "прочитать все" })) : null] }), state.notifications.length ? (_jsx("div", { className: "notes", children: state.notifications.slice(0, 5).map((note) => (_jsxs("article", { className: "note", "data-kind": note.kind, children: [_jsxs("span", { children: [_jsx("span", { children: note.title }), ' ', _jsx("span", { className: "micro muted", children: note.kind === 'upcoming'
                                                        ? 'скоро продление'
                                                        : note.kind === 'trial'
                                                            ? 'пробный период'
                                                            : 'пробный заканчивается' })] }), _jsxs("span", { className: "micro num muted", children: [note.next_charge_on.slice(8, 10), ".", note.next_charge_on.slice(5, 7)] })] }, note.id))) })) : (_jsx("p", { className: "small muted", children: "Нет новых напоминаний." }))] })] }), editing ? (_jsx(SubscriptionSheet, { sub: editing, accounts: state.accounts, rates: state.settings.rates, defaultRemindDays: state.settings.defaultRemindDays, onClose: () => setOpenId(null), onSave: async (body) => {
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
