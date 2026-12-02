import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "../vendor/react-jsx-runtime.js";
import { useEffect, useRef, useState } from '../vendor/react-shim.js';
import { CURRENCIES, PERIOD_OPTIONS, CATEGORIES, convert, money, monthlyEquivalent, toISO, parseISO, whenLabel } from '../lib.js';
import { DEFAULT_CARD_FEE_PERCENT, SERVICE_PRESETS, estimateCharged } from '../presets.js';
import { Icon } from './Icon.js';
const CATEGORY_KEYS = Object.keys(CATEGORIES);
export function SubscriptionSheet({ sub, accounts, rates, defaultRemindDays, onClose, onSave, onDelete, onAction, }) {
    const [title, setTitle] = useState(sub?.title ?? '');
    const [vendor, setVendor] = useState(sub?.vendor ?? '');
    const [amount, setAmount] = useState(sub ? String(sub.amount) : '');
    const [charged, setCharged] = useState(sub?.charged ? String(sub.charged) : '');
    const [currency, setCurrency] = useState(sub?.currency ?? 'RUB');
    const [period, setPeriod] = useState(sub?.period ?? 'monthly');
    const [periodDays, setPeriodDays] = useState(sub?.period_days ? String(sub.period_days) : '30');
    const [date, setDate] = useState(sub?.next_charge_on ?? toISO(new Date()));
    const [category, setCategory] = useState(sub?.category ?? 'other');
    const [accountId, setAccountId] = useState(sub?.account_id ? String(sub.account_id) : '');
    const [trial, setTrial] = useState(sub?.trial ?? false);
    const [autoRenew, setAutoRenew] = useState(sub?.auto_renew ?? true);
    const [remind, setRemind] = useState(sub?.remind_days != null ? String(sub.remind_days) : '');
    const [cancelUrl, setCancelUrl] = useState(sub?.cancel_url ?? '');
    const [note, setNote] = useState(sub?.note ?? '');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);
    const [presetQuery, setPresetQuery] = useState('');
    const [activePreset, setActivePreset] = useState(null);
    const [activeRegion, setActiveRegion] = useState('');
    const firstField = useRef(null);
    function applyPreset(preset, region) {
        const reg = region || preset.regions[0];
        setActivePreset(preset);
        setActiveRegion(reg.code);
        setTitle(preset.title);
        setVendor(preset.vendor);
        setCategory(preset.category);
        setPeriod(preset.period);
        setAmount(String(reg.amount));
        setCurrency(reg.currency);
        setCancelUrl(preset.cancelUrl);
        const est = estimateCharged(reg.amount, reg.currency);
        setCharged(est ? String(est) : '');
        if (preset.regions.length > 1) {
            setNote(`Регион: ${reg.label}`);
        }
    }
    useEffect(() => {
        firstField.current?.focus();
        const onKey = (event) => {
            if (event.key === 'Escape')
                onClose();
        };
        document.addEventListener('keydown', onKey);
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = previous;
        };
    }, [onClose]);
    const numeric = Number(String(amount).replace(',', '.'));
    const monthly = Number.isFinite(numeric) && numeric > 0
        ? convert(monthlyEquivalent(numeric, period, Number(periodDays) || 30), currency, rates)
        : 0;
    const chargedNum = Number(String(charged).replace(',', '.')) || 0;
    async function submit(event) {
        event.preventDefault();
        if (!title.trim()) {
            setError('Название не может быть пустым');
            firstField.current?.focus();
            return;
        }
        if (!Number.isFinite(numeric) || numeric <= 0) {
            setError('Укажите сумму списания');
            return;
        }
        setBusy(true);
        setError(null);
        try {
            await onSave({
                title: title.trim(),
                vendor: vendor.trim() || null,
                amount: numeric,
                charged: charged.trim() ? Number(charged.replace(',', '.')) : null,
                currency,
                period,
                period_days: period === 'custom' ? Number(periodDays) || 30 : null,
                next_charge_on: date,
                category,
                account_id: accountId ? Number(accountId) : null,
                trial,
                auto_renew: autoRenew,
                remind_days: remind ? Number(remind) : null,
                cancel_url: cancelUrl.trim() || null,
                note: note.trim() || null,
            });
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Не удалось сохранить');
            setBusy(false);
        }
    }
    const daysAway = Math.round((parseISO(date).getTime() - parseISO(toISO(new Date())).getTime()) / 86400000);
    return (_jsx("div", { className: "scrim", role: "presentation", onMouseDown: (event) => {
            if (event.target === event.currentTarget)
                onClose();
        }, children: _jsxs("div", { className: "sheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "sheet-title", children: [_jsxs("div", { className: "sheet-head", children: [_jsxs("div", { children: [_jsx("h2", { className: "sheet-title", id: "sheet-title", children: sub ? sub.title : 'Новая подписка' }), _jsx("p", { className: "micro muted", style: { marginTop: '0.25rem' }, children: sub ? `Продление ${whenLabel(daysAway)}` : 'Заполните то, что знаете, остальное поправите потом' })] }), _jsx("button", { type: "button", className: "icon-btn", onClick: onClose, "aria-label": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C", children: _jsx(Icon, { name: "close" }) })] }), _jsxs("form", { onSubmit: submit, children: [_jsxs("div", { className: "sheet-body", children: [!sub ? (_jsxs("div", { className: "preset-box", children: [_jsxs("div", { className: "preset-head", children: [_jsx("label", { htmlFor: "preset-search", children: "\u0411\u044B\u0441\u0442\u0440\u044B\u0439 \u0432\u044B\u0431\u043E\u0440 \u0441\u0435\u0440\u0432\u0438\u0441\u0430" }), _jsx("input", { id: "preset-search", className: "input preset-search", value: presetQuery, onChange: (e) => setPresetQuery(e.target.value), placeholder: "\u041D\u0430\u0439\u0442\u0438 \u0441\u0435\u0440\u0432\u0438\u0441\u2026", autoComplete: "off" })] }), _jsx("div", { className: "preset-grid", children: SERVICE_PRESETS.filter((p) => {
                                                const q = presetQuery.trim().toLowerCase();
                                                if (!q)
                                                    return true;
                                                return p.title.toLowerCase().includes(q) || p.vendor.toLowerCase().includes(q);
                                            }).map((p) => (_jsxs("button", { type: "button", className: "preset-chip", "data-active": activePreset?.id === p.id ? 'true' : undefined, onClick: () => applyPreset(p), children: [_jsx("span", { children: p.title }), _jsx("small", { children: p.regions[0].currency === 'RUB'
                                                            ? `${p.regions[0].amount} ₽`
                                                            : `$${p.regions[0].amount}` })] }, p.id))) }), activePreset && activePreset.regions.length > 1 ? (_jsxs("div", { className: "preset-regions", children: [_jsx("span", { className: "micro muted", children: "\u0420\u0435\u0433\u0438\u043E\u043D \u0442\u0430\u0440\u0438\u0444\u0430:" }), activePreset.regions.map((reg) => (_jsxs("button", { type: "button", className: "btn btn-sm", "data-active": activeRegion === reg.code ? 'true' : undefined, onClick: () => applyPreset(activePreset, reg), children: [reg.label, " \u00B7 ", reg.currency === 'RUB' ? `${reg.amount} ₽` : `$${reg.amount}`] }, reg.code)))] })) : null] })) : null, _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "sub-title", children: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0441\u0435\u0440\u0432\u0438\u0441\u0430" }), _jsx("input", { id: "sub-title", ref: firstField, className: "input", value: title, onChange: (event) => setTitle(event.target.value), placeholder: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0441\u0435\u0440\u0432\u0438\u0441\u0430", autoComplete: "off" })] }), _jsxs("div", { className: "field-row-3", children: [_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "sub-amount", children: "\u0421\u0443\u043C\u043C\u0430" }), _jsx("input", { id: "sub-amount", className: "input", value: amount, onChange: (event) => setAmount(event.target.value), inputMode: "decimal", placeholder: "299" })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "sub-currency", children: "\u0412\u0430\u043B\u044E\u0442\u0430" }), _jsx("select", { id: "sub-currency", className: "select", value: currency, onChange: (event) => setCurrency(event.target.value), children: CURRENCIES.map((code) => (_jsx("option", { value: code, children: code }, code))) })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "sub-period", children: "\u041A\u0430\u043A \u0447\u0430\u0441\u0442\u043E" }), _jsx("select", { id: "sub-period", className: "select", value: period, onChange: (event) => setPeriod(event.target.value), children: PERIOD_OPTIONS.map((option) => (_jsx("option", { value: option.value, children: option.label }, option.value))) })] })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "sub-charged", children: "\u0420\u0435\u0430\u043B\u044C\u043D\u043E \u0441\u043F\u0438\u0441\u0430\u043D\u043E \u0441 \u043A\u0430\u0440\u0442\u044B (\u0441 \u043D\u0430\u043B\u043E\u0433\u043E\u043C \u0438 \u043A\u043E\u043C\u0438\u0441\u0441\u0438\u0435\u0439)" }), _jsxs("div", { className: "inline", children: [_jsx("input", { id: "sub-charged", className: "input", value: charged, onChange: (event) => setCharged(event.target.value), inputMode: "decimal", placeholder: "\u041D\u0430\u043F\u0440\u0438\u043C\u0435\u0440, 10.26" }), currency !== 'RUB' && numeric > 0 ? (_jsxs("button", { type: "button", className: "btn btn-sm", onClick: () => {
                                                        const est = estimateCharged(numeric, currency, DEFAULT_CARD_FEE_PERCENT);
                                                        if (est)
                                                            setCharged(String(est));
                                                    }, children: ["+", DEFAULT_CARD_FEE_PERCENT, "%"] })) : null] }), chargedNum > numeric && numeric > 0 ? (_jsxs("p", { className: "micro muted", style: { marginTop: '0.25rem' }, children: ["\u041D\u0430\u043B\u043E\u0433 \u0438 \u043A\u043E\u043C\u0438\u0441\u0441\u0438\u044F: ", (chargedNum - numeric).toFixed(2), " ", currency, " (", (((chargedNum - numeric) / numeric) * 100).toFixed(1), "%)"] })) : null] }), period === 'custom' ? (_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "sub-period-days", children: "\u0421\u043A\u043E\u043B\u044C\u043A\u043E \u0434\u043D\u0435\u0439 \u043C\u0435\u0436\u0434\u0443 \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u044F\u043C\u0438" }), _jsx("input", { id: "sub-period-days", className: "input", value: periodDays, onChange: (event) => setPeriodDays(event.target.value), inputMode: "numeric" })] })) : null, _jsxs("div", { className: "field-row", children: [_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "sub-date", children: "\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0435 \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0435" }), _jsx("input", { id: "sub-date", type: "date", className: "input", value: date, onChange: (event) => setDate(event.target.value) }), _jsx("span", { className: "hint", children: whenLabel(daysAway) })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "sub-category", children: "\u041A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u044F" }), _jsx("select", { id: "sub-category", className: "select", value: category, onChange: (event) => setCategory(event.target.value), children: CATEGORY_KEYS.map((key) => (_jsx("option", { value: key, children: CATEGORIES[key] }, key))) }), _jsxs("span", { className: "hint", children: [money(monthly), " \u0432 \u043C\u0435\u0441\u044F\u0446 \u043F\u043E \u0442\u0435\u043A\u0443\u0449\u0435\u043C\u0443 \u043A\u0443\u0440\u0441\u0443"] })] })] }), _jsxs("div", { className: "field-row", children: [_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "sub-account", children: "\u0421\u043F\u043E\u0441\u043E\u0431 \u043E\u043F\u043B\u0430\u0442\u044B" }), _jsxs("select", { id: "sub-account", className: "select", value: accountId, onChange: (event) => setAccountId(event.target.value), children: [_jsx("option", { value: "", children: "\u041D\u0435 \u0443\u043A\u0430\u0437\u0430\u043D" }), accounts.map((account) => (_jsxs("option", { value: account.id, children: [account.title, account.masked ? ` ${account.masked}` : ''] }, account.id)))] })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "sub-remind", children: "\u041D\u0430\u043F\u043E\u043C\u043D\u0438\u0442\u044C \u0437\u0430" }), _jsxs("select", { id: "sub-remind", className: "select", value: remind, onChange: (event) => setRemind(event.target.value), children: [_jsxs("option", { value: "", children: ["\u041F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E (", defaultRemindDays, " \u0434\u043D.)"] }), _jsx("option", { value: "1", children: "1 \u0434\u0435\u043D\u044C" }), _jsx("option", { value: "3", children: "3 \u0434\u043D\u044F" }), _jsx("option", { value: "7", children: "7 \u0434\u043D\u0435\u0439" }), _jsx("option", { value: "14", children: "14 \u0434\u043D\u0435\u0439" }), _jsx("option", { value: "30", children: "30 \u0434\u043D\u0435\u0439" })] })] })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "sub-vendor", children: "\u0427\u0435\u043C \u0437\u0430\u043D\u044F\u0442 \u0441\u0435\u0440\u0432\u0438\u0441" }), _jsx("input", { id: "sub-vendor", className: "input", value: vendor, onChange: (event) => setVendor(event.target.value), placeholder: "\u041C\u0443\u0437\u044B\u043A\u0430 \u0438 \u043A\u0438\u043D\u043E", autoComplete: "off" })] }), _jsxs("div", { className: "inline", children: [_jsxs("label", { className: "switch", children: [_jsx("input", { type: "checkbox", checked: trial, onChange: (event) => setTrial(event.target.checked) }), _jsx("span", { className: "track", "aria-hidden": "true" }), "\u041F\u0440\u043E\u0431\u043D\u044B\u0439 \u043F\u0435\u0440\u0438\u043E\u0434"] }), _jsxs("label", { className: "switch", children: [_jsx("input", { type: "checkbox", checked: autoRenew, onChange: (event) => setAutoRenew(event.target.checked) }), _jsx("span", { className: "track", "aria-hidden": "true" }), "\u041F\u0440\u043E\u0434\u043B\u0435\u0432\u0430\u0435\u0442\u0441\u044F \u0441\u0430\u043C\u043E"] })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "sub-url", children: "\u0421\u0441\u044B\u043B\u043A\u0430 \u043D\u0430 \u043E\u0442\u043C\u0435\u043D\u0443" }), _jsxs("div", { className: "inline", children: [_jsx("input", { id: "sub-url", className: "input", value: cancelUrl, onChange: (event) => setCancelUrl(event.target.value), placeholder: "https://\u2026", autoComplete: "off" }), cancelUrl.trim().startsWith('http') ? (_jsxs("a", { className: "btn btn-sm", href: cancelUrl.trim(), target: "_blank", rel: "noreferrer", children: [_jsx(Icon, { name: "external", size: 13 }), "\u041E\u0442\u043A\u0440\u044B\u0442\u044C"] })) : null] })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "sub-note", children: "\u0417\u0430\u043C\u0435\u0442\u043A\u0430" }), _jsx("textarea", { id: "sub-note", className: "input", value: note, onChange: (event) => setNote(event.target.value), placeholder: "\u041B\u043E\u0433\u0438\u043D, \u0443\u0441\u043B\u043E\u0432\u0438\u044F \u0442\u0430\u0440\u0438\u0444\u0430, \u0447\u0442\u043E \u043F\u043E\u043C\u043D\u0438\u0442\u044C \u043F\u0440\u0438 \u043E\u0442\u043C\u0435\u043D\u0435" })] }), error ? (_jsx("p", { className: "hint", "data-tone": "bad", role: "alert", children: error })) : null] }), _jsxs("div", { className: "sheet-foot", children: [onDelete ? (_jsxs("button", { type: "button", className: "btn btn-sm btn-danger", style: { marginRight: 'auto' }, onClick: async () => {
                                        if (!confirm('Удалить подписку вместе с историей списаний?'))
                                            return;
                                        setBusy(true);
                                        try {
                                            await onDelete();
                                        }
                                        catch (err) {
                                            setError(err instanceof Error ? err.message : 'Не удалось удалить');
                                            setBusy(false);
                                        }
                                    }, children: [_jsx(Icon, { name: "trash", size: 13 }), "\u0423\u0434\u0430\u043B\u0438\u0442\u044C"] })) : null, onAction && sub ? (_jsxs(_Fragment, { children: [sub.status === 'active' ? (_jsx("button", { type: "button", className: "btn btn-sm", disabled: busy, onClick: async () => {
                                                setBusy(true);
                                                await onAction('renew', 'paid');
                                                setBusy(false);
                                            }, children: "\u041E\u0442\u043C\u0435\u0442\u0438\u0442\u044C \u043E\u043F\u043B\u0430\u0442\u0443" })) : null, _jsx("button", { type: "button", className: "btn btn-sm", disabled: busy, onClick: async () => {
                                                setBusy(true);
                                                await onAction(sub.status === 'active' ? 'pause' : 'resume');
                                                setBusy(false);
                                            }, children: sub.status === 'active' ? 'На паузу' : 'Вернуть' })] })) : null, _jsx("button", { type: "button", className: "btn", onClick: onClose, disabled: busy, children: "\u041E\u0442\u043C\u0435\u043D\u0430" }), _jsx("button", { type: "submit", className: "btn btn-primary", disabled: busy, children: busy ? 'Сохраняю…' : sub ? 'Сохранить' : 'Добавить' })] })] })] }) }));
}
