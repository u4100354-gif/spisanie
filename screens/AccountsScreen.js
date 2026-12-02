import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "../vendor/react-jsx-runtime.js";
import { useRef, useState } from '../vendor/react-shim.js';
import { ScreenHead, EmptyState } from '../components/Parts.js';
import { Icon } from '../components/Icon.js';
import { api } from '../api.js';
import { convert, money, money2, monthlyEquivalent, plural } from '../lib.js';
import { decodeStatementFile, parseStatementText } from '../bank-parser.js';
const KINDS = [
    { value: 'card', label: 'Банковская карта' },
    { value: 'wallet', label: 'Кошелёк' },
    { value: 'store', label: 'Магазин приложений' },
    { value: 'account', label: 'Аккаунт сервиса' },
];
export function AccountsScreen({ state, reload, notify, }) {
    const [adding, setAdding] = useState(false);
    const [title, setTitle] = useState('');
    const [kind, setKind] = useState('card');
    const [masked, setMasked] = useState('');
    const [provider, setProvider] = useState('');
    const [note, setNote] = useState('');
    const [busy, setBusy] = useState(false);
    const perAccount = (id) => state.subs
        .filter((s) => s.account_id === id && s.status === 'active')
        .reduce((sum, s) => sum + convert(monthlyEquivalent(s.amount, s.period, s.period_days), s.currency, state.settings.rates), 0);
    const linkedCount = (id) => state.subs.filter((s) => s.account_id === id && s.status === 'active').length;
    async function submit(event) {
        event.preventDefault();
        if (!title.trim())
            return;
        setBusy(true);
        try {
            await api.createAccount({ title: title.trim(), kind, masked: masked.trim() || null, provider: provider.trim() || null, note: note.trim() || null });
            await reload();
            setTitle('');
            setMasked('');
            setProvider('');
            setNote('');
            setAdding(false);
            notify('Счёт добавлен');
        }
        catch (err) {
            notify(err instanceof Error ? err.message : 'Не удалось добавить счёт', 'bad');
        }
        finally {
            setBusy(false);
        }
    }
    return (_jsxs(_Fragment, { children: [_jsx(ScreenHead, { title: "\u0421\u0447\u0435\u0442\u0430", sub: "\u041E\u0442\u043A\u0443\u0434\u0430 \u0443\u0445\u043E\u0434\u044F\u0442 \u0434\u0435\u043D\u044C\u0433\u0438. \u041F\u0440\u0438\u0432\u044F\u0436\u0438\u0442\u0435 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438 \u043A \u043A\u0430\u0440\u0442\u0435 \u0438\u043B\u0438 \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u0443 \u2014 \u0443\u0432\u0438\u0434\u0438\u0442\u0435, \u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0442\u044F\u043D\u0435\u0442 \u043A\u0430\u0436\u0434\u044B\u0439 \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A.", actions: _jsxs("button", { type: "button", className: "btn btn-primary", onClick: () => setAdding((v) => !v), children: [_jsx(Icon, { name: "plus", size: 14 }), "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0441\u0447\u0451\u0442"] }) }), adding ? (_jsxs("form", { onSubmit: submit, className: "stack", style: { paddingBottom: '1rem' }, children: [_jsxs("div", { className: "field-row-3", children: [_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "acc-title", children: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435" }), _jsx("input", { id: "acc-title", className: "input", value: title, onChange: (e) => setTitle(e.target.value), placeholder: "\u041E\u0441\u043D\u043E\u0432\u043D\u0430\u044F \u043A\u0430\u0440\u0442\u0430", autoComplete: "off" })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "acc-kind", children: "\u0422\u0438\u043F" }), _jsx("select", { id: "acc-kind", className: "select", value: kind, onChange: (e) => setKind(e.target.value), children: KINDS.map((k) => (_jsx("option", { value: k.value, children: k.label }, k.value))) })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "acc-mask", children: "\u0425\u0432\u043E\u0441\u0442 \u043D\u043E\u043C\u0435\u0440\u0430" }), _jsx("input", { id: "acc-mask", className: "input", value: masked, onChange: (e) => setMasked(e.target.value), placeholder: "\u2022\u2022\u2022\u2022 4417", autoComplete: "off" })] })] }), _jsxs("div", { className: "field-row", children: [_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "acc-provider", children: "\u0411\u0430\u043D\u043A \u0438\u043B\u0438 \u043C\u0430\u0433\u0430\u0437\u0438\u043D" }), _jsx("input", { id: "acc-provider", className: "input", value: provider, onChange: (e) => setProvider(e.target.value), placeholder: "\u0411\u0430\u043D\u043A", autoComplete: "off" })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "acc-note", children: "\u0417\u0430\u043C\u0435\u0442\u043A\u0430" }), _jsx("input", { id: "acc-note", className: "input", value: note, onChange: (e) => setNote(e.target.value), placeholder: "\u0421\u043F\u0438\u0441\u044B\u0432\u0430\u0435\u0442\u0441\u044F 5-\u0433\u043E \u0447\u0438\u0441\u043B\u0430", autoComplete: "off" })] })] }), _jsxs("div", { className: "inline", children: [_jsx("button", { type: "submit", className: "btn btn-primary", disabled: busy || !title.trim(), children: busy ? 'Сохраняю…' : 'Сохранить счёт' }), _jsx("button", { type: "button", className: "btn", onClick: () => setAdding(false), disabled: busy, children: "\u041E\u0442\u043C\u0435\u043D\u0430" })] })] })) : null, state.accounts.length ? (_jsx("div", { className: "account-grid", children: state.accounts.map((account) => {
                    const count = linkedCount(account.id);
                    const sum = perAccount(account.id);
                    return (_jsxs("article", { className: "account-card", children: [_jsxs("div", { className: "spread", children: [_jsx("span", { className: "account-kind", children: KINDS.find((k) => k.value === account.kind)?.label ?? 'Счёт' }), _jsx("button", { type: "button", className: "icon-btn", "aria-label": `Удалить ${account.title}`, onClick: async () => {
                                            if (!confirm(`Удалить счёт «${account.title}»? Подписки останутся, но без привязки.`))
                                                return;
                                            await api.deleteAccount(account.id);
                                            await reload();
                                            notify('Счёт удалён');
                                        }, children: _jsx(Icon, { name: "trash", size: 14 }) })] }), _jsxs("div", { children: [_jsx("h2", { className: "account-title", children: account.title }), account.masked ? _jsx("p", { className: "account-mask", children: account.masked }) : null] }), _jsxs("div", { className: "account-foot", children: [_jsxs("span", { children: [count, " ", plural(count, 'подписка', 'подписки', 'подписок')] }), _jsxs("span", { className: "num", children: [money(sum), " / \u043C\u0435\u0441"] })] })] }, account.id));
                }) })) : (_jsx(EmptyState, { title: "\u041F\u043E\u043A\u0430 \u043D\u0438 \u043E\u0434\u043D\u043E\u0433\u043E \u0441\u0447\u0451\u0442\u0430", text: "\u0414\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u043A\u0430\u0440\u0442\u0443 \u0438\u043B\u0438 \u0430\u043A\u043A\u0430\u0443\u043D\u0442 \u043C\u0430\u0433\u0430\u0437\u0438\u043D\u0430 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0439. \u041F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u0445\u0440\u0430\u043D\u0438\u0442 \u0442\u043E\u043B\u044C\u043A\u043E \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0438 \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0435 \u0446\u0438\u0444\u0440\u044B \u2014 \u0440\u0435\u043A\u0432\u0438\u0437\u0438\u0442\u044B \u0435\u043C\u0443 \u043D\u0435 \u043D\u0443\u0436\u043D\u044B.", action: _jsx("button", { type: "button", className: "btn btn-sm", onClick: () => setAdding(true), children: "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0441\u0447\u0451\u0442" }) })), _jsxs("section", { "aria-labelledby": "bank-import", children: [_jsxs("div", { className: "panel-head", children: [_jsx("h2", { className: "panel-title", id: "bank-import", children: "\u0418\u043C\u043F\u043E\u0440\u0442 \u0438\u0437 \u0431\u0430\u043D\u043A\u0430 \u0438 Antarctic Wallet" }), _jsx("span", { className: "micro muted", children: "\u0422-\u0411\u0430\u043D\u043A \u00B7 \u0421\u0431\u0435\u0440 \u00B7 \u0412\u0422\u0411 \u00B7 \u0410\u043B\u044C\u0444\u0430 \u00B7 Antarctic" })] }), _jsx("p", { className: "small muted", style: { maxWidth: '64ch', marginBottom: '0.75rem' }, children: "\u0417\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u0435 CSV-\u0432\u044B\u043F\u0438\u0441\u043A\u0443 \u0438\u0437 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F \u0431\u0430\u043D\u043A\u0430 (UTF-8 \u0438\u043B\u0438 Windows-1251) \u0438\u043B\u0438 \u0432\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u044F Antarctic Wallet \u2014 \u043F\u0430\u0440\u0441\u0435\u0440 \u043D\u0430\u0439\u0434\u0451\u0442 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438, \u043F\u043E\u0432\u0442\u043E\u0440\u044F\u044E\u0449\u0438\u0435\u0441\u044F \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u044F \u0438 \u043A\u043E\u043C\u0438\u0441\u0441\u0438\u0438." }), _jsx(SmartImport, { subs: state.subs, reload: reload, notify: notify })] })] }));
}
function SmartImport({ subs, reload, notify, }) {
    const [raw, setRaw] = useState('');
    const [hits, setHits] = useState(null);
    const [picked, setPicked] = useState(new Set());
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState(null);
    const fileRef = useRef(null);
    function analyze(text) {
        const found = parseStatementText(text, subs);
        setHits(found);
        setPicked(new Set(found.map((h) => h.key)));
        if (!found.length) {
            setStatus({
                text: 'Подписок и повторяющихся списаний не найдено. Проверьте, что в выписке есть шапка с колонками «Дата», «Сумма», «Описание» или уведомления Antarctic Wallet.',
                tone: 'bad',
            });
        }
        else {
            setStatus({
                text: `Найдено записей: ${found.length}. Отметьте нужные и нажмите «Применить».`,
                tone: 'good',
            });
        }
    }
    async function applyPicked() {
        if (!hits)
            return;
        const selected = hits.filter((h) => picked.has(h.key));
        if (!selected.length)
            return;
        setBusy(true);
        let added = 0;
        let updated = 0;
        try {
            for (const h of selected) {
                if (h.matchedSubId && h.source === 'antarctic' && h.charged) {
                    await api.updateSubscription(h.matchedSubId, { charged: h.charged });
                    updated += 1;
                }
                else if (h.matchedSubId) {
                    await api.updateSubscription(h.matchedSubId, {
                        amount: h.amount,
                        next_charge_on: h.nextCharge,
                    });
                    updated += 1;
                }
                else {
                    await api.createSubscription({
                        title: h.title,
                        vendor: h.vendor,
                        category: h.category,
                        amount: h.amount,
                        charged: h.charged,
                        currency: h.currency,
                        period: 'monthly',
                        next_charge_on: h.nextCharge,
                        auto_renew: true,
                    });
                    added += 1;
                }
            }
            await reload();
            const parts = [];
            if (added)
                parts.push(`добавлено: ${added}`);
            if (updated)
                parts.push(`обновлено: ${updated}`);
            const msg = `Готово (${parts.join(', ')}). Синхронизировано.`;
            setStatus({ text: msg, tone: 'good' });
            setHits(null);
            setRaw('');
            notify(msg);
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : 'Не удалось применить импорт';
            setStatus({ text: msg, tone: 'bad' });
            notify(msg, 'bad');
        }
        finally {
            setBusy(false);
        }
    }
    return (_jsxs("div", { className: "stack", children: [_jsxs("div", { className: "inline", children: [_jsxs("button", { type: "button", className: "btn btn-sm", onClick: () => fileRef.current?.click(), children: [_jsx(Icon, { name: "upload", size: 13 }), "\u0417\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C CSV-\u0432\u044B\u043F\u0438\u0441\u043A\u0443 \u0431\u0430\u043D\u043A\u0430"] }), _jsx("input", { ref: fileRef, type: "file", className: "visually-hidden", onChange: async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file)
                                return;
                            try {
                                const decoded = await decodeStatementFile(file);
                                setRaw(decoded);
                                analyze(decoded);
                            }
                            catch (err) {
                                setStatus({ text: err instanceof Error ? err.message : 'Не удалось прочитать файл', tone: 'bad' });
                            }
                        } })] }), _jsx("label", { htmlFor: "csv", className: "visually-hidden", children: "\u0422\u0435\u043A\u0441\u0442 \u0432\u044B\u043F\u0438\u0441\u043A\u0438 \u0438\u043B\u0438 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u0439" }), _jsx("textarea", { id: "csv", className: "input", style: { minHeight: '7rem', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-micro)' }, value: raw, onChange: (event) => setRaw(event.target.value), placeholder: 'Вставьте сюда CSV из Т-Банка / Сбера / ВТБ / Альфы\nили скопированные сообщения Antarctic Wallet:\n[02.12.2026 12:24] Antarctic Wallet: ✅ Payment completed\n- Amount: 10.26 USD' }), _jsxs("div", { className: "inline", children: [_jsx("button", { type: "button", className: "btn btn-sm btn-primary", disabled: busy || !raw.trim(), onClick: () => analyze(raw), children: "\u0420\u0430\u0437\u043E\u0431\u0440\u0430\u0442\u044C \u043E\u043F\u0435\u0440\u0430\u0446\u0438\u0438" }), hits && hits.length > 0 ? (_jsx("button", { type: "button", className: "btn btn-sm", disabled: busy || picked.size === 0, onClick: applyPicked, children: busy ? 'Сохраняю…' : `Применить выбранное (${picked.size})` })) : null] }), status ? (_jsx("p", { className: "hint", "data-tone": status.tone, role: "status", children: status.text })) : null, hits && hits.length > 0 ? (_jsx("div", { className: "stack-tight", children: hits.map((h) => {
                    const on = picked.has(h.key);
                    return (_jsxs("button", { type: "button", className: "sim-row", "data-off": !on, "aria-pressed": on, onClick: () => setPicked((prev) => {
                            const next = new Set(prev);
                            if (next.has(h.key))
                                next.delete(h.key);
                            else
                                next.add(h.key);
                            return next;
                        }), children: [_jsx("span", { className: "sim-box", "aria-hidden": "true", children: _jsx(Icon, { name: "check", size: 10 }) }), _jsxs("span", { className: "sim-name", children: [h.title, _jsx("span", { className: "micro muted", style: { display: 'block' }, children: h.reason })] }), _jsx("span", { className: "sim-year", children: h.charged ? money2(h.charged, h.currency) : money(h.amount, h.currency) })] }, h.key));
                }) })) : null] }));
}
