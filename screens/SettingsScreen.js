import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "../vendor/react-jsx-runtime.js";
import { useRef, useState } from '../vendor/react-shim.js';
import { ScreenHead } from '../components/Parts.js';
import { Icon } from '../components/Icon.js';
import { api } from '../api.js';
import { applyTheme } from '../App.js';
import { money, plural } from '../lib.js';
export function SettingsScreen({ state, reload, notify, }) {
    const isStatic = !!globalThis.__STATIC__;
    const [remind, setRemind] = useState(String(state.settings.defaultRemindDays));
    const [budget, setBudget] = useState(state.settings.monthlyBudget ? String(state.settings.monthlyBudget) : '');
    const [theme, setTheme] = useState(() => localStorage.getItem('spisanie-theme') || 'system');
    const [rates, setRates] = useState({
        USD: String(state.settings.rates.USD ?? 95),
        EUR: String(state.settings.rates.EUR ?? 104),
    });
    const [rateMarkup, setRateMarkup] = useState(String(state.settings.rateMarkup ?? 3));
    const [ratesAuto, setRatesAuto] = useState(state.settings.ratesAuto !== false);
    const [telegram, setTelegram] = useState(state.settings.telegram);
    const [bot, setBot] = useState(null);
    const [imap, setImap] = useState({ ...state.settings.imap, pass: '' });
    const [hits, setHits] = useState(null);
    const [picked, setPicked] = useState(new Set());
    const [scanNote, setScanNote] = useState(null);
    const [mail, setMail] = useState({ ...state.settings.mail, pass: '' });
    const [busy, setBusy] = useState(null);
    const [backupMsg, setBackupMsg] = useState(null);
    const fileRef = useRef(null);
    const save = async (label) => {
        setBusy(label);
        try {
            await api.saveSettings({
                defaultRemindDays: Number(remind),
                monthlyBudget: Math.max(0, Number(String(budget).replace(',', '.')) || 0),
                rates: { RUB: 1, USD: Number(rates.USD) || 95, EUR: Number(rates.EUR) || 104 },
                rateMarkup: Number(String(rateMarkup).replace(',', '.')) || 0,
                ratesAuto,
                telegram,
                mail: { ...mail, pass: mail.pass || undefined },
                imap: { ...imap, pass: imap.pass || undefined },
            });
            await reload();
            notify('Настройки сохранены');
        }
        catch (err) {
            notify(err instanceof Error ? err.message : 'Не удалось сохранить', 'bad');
        }
        finally {
            setBusy(null);
        }
    };
    return (_jsxs(_Fragment, { children: [_jsx(ScreenHead, { title: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438", sub: "\u042F\u0449\u0438\u043A, \u0438\u0437 \u043A\u043E\u0442\u043E\u0440\u043E\u0433\u043E \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u0443\u0437\u043D\u0430\u0451\u0442 \u043E \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0430\u0445, \u0438 \u043A\u0430\u043D\u0430\u043B, \u043F\u043E \u043A\u043E\u0442\u043E\u0440\u043E\u043C\u0443 \u043F\u0440\u0435\u0434\u0443\u043F\u0440\u0435\u0436\u0434\u0430\u0435\u0442. \u0412\u0441\u0451 \u0445\u0440\u0430\u043D\u0438\u0442\u0441\u044F \u043D\u0430 \u044D\u0442\u043E\u043C \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440\u0435." }), _jsxs("div", { className: "grid-2", children: [_jsxs("div", { className: "stack", style: { gap: '2rem' }, children: [_jsxs("section", { "aria-labelledby": "timing", children: [_jsx("div", { className: "panel-head", children: _jsx("h2", { className: "panel-title", id: "timing", children: "\u041A\u043E\u0433\u0434\u0430 \u043F\u0440\u0435\u0434\u0443\u043F\u0440\u0435\u0436\u0434\u0430\u0442\u044C" }) }), _jsxs("div", { className: "field", style: { maxWidth: '22rem' }, children: [_jsx("label", { htmlFor: "remind", children: "\u0417\u0430 \u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0434\u043D\u0435\u0439 \u0434\u043E \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u044F" }), _jsxs("select", { id: "remind", className: "select", value: remind, onChange: (event) => setRemind(event.target.value), children: [_jsx("option", { value: "1", children: "\u0417\u0430 1 \u0434\u0435\u043D\u044C" }), _jsx("option", { value: "3", children: "\u0417\u0430 3 \u0434\u043D\u044F" }), _jsx("option", { value: "7", children: "\u0417\u0430 7 \u0434\u043D\u0435\u0439" }), _jsx("option", { value: "14", children: "\u0417\u0430 14 \u0434\u043D\u0435\u0439" })] }), _jsx("span", { className: "hint", children: "\u041E\u0442\u0434\u0435\u043B\u044C\u043D\u0430\u044F \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0430 \u043C\u043E\u0436\u0435\u0442 \u043F\u0435\u0440\u0435\u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0438\u0442\u044C \u044D\u0442\u043E\u0442 \u0441\u0440\u043E\u043A \u0432 \u0441\u0432\u043E\u0435\u0439 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0435." })] }), _jsxs("div", { className: "inline", style: { marginTop: '0.75rem' }, children: [_jsx("button", { type: "button", className: "btn btn-primary btn-sm", disabled: busy === 'timing', onClick: () => save('timing'), children: busy === 'timing' ? 'Сохраняю…' : 'Сохранить' }), _jsx("button", { type: "button", className: "btn btn-sm", disabled: busy === 'digest', onClick: async () => {
                                                    setBusy('digest');
                                                    try {
                                                        const result = await api.runReminders();
                                                        if (result.sent)
                                                            notify('Отправлено: ' + (result.channels || []).join(', '));
                                                        else
                                                            notify(result.reason || 'Отправлять нечего', 'bad');
                                                    }
                                                    catch (err) {
                                                        notify(err instanceof Error ? err.message : 'Не удалось отправить', 'bad');
                                                    }
                                                    finally {
                                                        setBusy(null);
                                                    }
                                                }, children: busy === 'digest' ? 'Отправляю…' : 'Проверить сейчас' })] })] }), !isStatic ? (_jsxs(_Fragment, { children: [_jsx("hr", { className: "divider" }), _jsxs("section", { "aria-labelledby": "telegram", children: [_jsxs("div", { className: "panel-head", children: [_jsx("h2", { className: "panel-title", id: "telegram", children: "Telegram" }), _jsxs("label", { className: "switch", children: [_jsx("input", { type: "checkbox", checked: telegram.enabled, onChange: (event) => setTelegram({ ...telegram, enabled: event.target.checked }) }), _jsx("span", { className: "track", "aria-hidden": "true" }), "\u0412\u043A\u043B\u044E\u0447\u0435\u043D\u043E"] })] }), _jsxs("div", { className: "stack", style: { gap: '0.75rem' }, children: [_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "tg-token", children: "\u0422\u043E\u043A\u0435\u043D \u0431\u043E\u0442\u0430" }), _jsx("input", { id: "tg-token", className: "input", value: telegram.token, onChange: (event) => setTelegram({ ...telegram, token: event.target.value }), placeholder: "123456789:AA\u2026", autoComplete: "off" }), _jsx("span", { className: "hint", "data-tone": bot && bot.ok ? 'good' : undefined, children: bot && bot.ok && bot.bot
                                                                    ? `Бот @${bot.bot.username} на связи, имя «${bot.bot.name}»`
                                                                    : bot && !bot.ok
                                                                        ? bot.message
                                                                        : 'Токен уже вставлен. Он выдаётся у @BotFather' })] }), _jsxs("div", { className: "inline", children: [_jsxs("button", { type: "button", className: "btn btn-sm", disabled: busy === 'tg-who', onClick: async () => {
                                                                    setBusy('tg-who');
                                                                    try {
                                                                        await api.saveSettings({ telegram: { ...telegram, token: telegram.token } });
                                                                        const result = await api.telegramWhoami(telegram.token);
                                                                        setBot(result);
                                                                        if (result.ok && result.chats && result.chats.length === 1) {
                                                                            setTelegram({ ...telegram, chatId: String(result.chats[0].id) });
                                                                            notify('Нашёл чат «' + result.chats[0].name + '», id подставлен');
                                                                        }
                                                                        else if (result.ok && result.chats && result.chats.length > 1) {
                                                                            notify('Нашлось несколько чатов, выберите нужный ниже');
                                                                        }
                                                                        else if (result.ok) {
                                                                            notify('Бот на связи. Напишите ему /start в Telegram, потом нажмите снова', 'bad');
                                                                        }
                                                                        else {
                                                                            notify(result.message || 'Токен не подошёл', 'bad');
                                                                        }
                                                                    }
                                                                    catch (err) {
                                                                        notify(err instanceof Error ? err.message : 'Не удалось проверить', 'bad');
                                                                    }
                                                                    finally {
                                                                        setBusy(null);
                                                                    }
                                                                }, children: [_jsx(Icon, { name: busy === 'tg-who' ? 'clock' : 'spark', size: 13 }), busy === 'tg-who' ? 'Спрашиваю бота…' : 'Найти мой chat_id'] }), _jsxs("a", { className: "btn btn-sm", href: bot?.bot?.username ? `https://t.me/${bot.bot.username}` : 'https://t.me/BotFather', target: "_blank", rel: "noreferrer", children: [_jsx(Icon, { name: "external", size: 13 }), "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0431\u043E\u0442\u0430 \u0432 Telegram"] })] }), bot && bot.ok && bot.chats && bot.chats.length > 1 ? (_jsxs("div", { className: "stack-tight", children: [_jsx("span", { className: "micro muted", children: "\u041A\u0442\u043E \u043D\u0430\u043F\u0438\u0441\u0430\u043B \u0431\u043E\u0442\u0443:" }), bot.chats.map((chat) => (_jsxs("button", { type: "button", className: "sim-row", "data-off": String(chat.id) !== telegram.chatId, onClick: () => setTelegram({ ...telegram, chatId: String(chat.id) }), children: [_jsx("span", { className: "sim-box", "aria-hidden": "true", children: _jsx(Icon, { name: "check", size: 10 }) }), _jsxs("span", { className: "sim-name", children: [chat.name, chat.username ? _jsxs("span", { className: "micro muted", children: [" @", chat.username] }) : null] }), _jsx("span", { className: "sim-year", children: chat.id })] }, chat.id)))] })) : null, _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "tg-chat", children: "chat_id \u043F\u043E\u043B\u0443\u0447\u0430\u0442\u0435\u043B\u044F" }), _jsx("input", { id: "tg-chat", className: "input", value: telegram.chatId, onChange: (event) => setTelegram({ ...telegram, chatId: event.target.value }), placeholder: "\u043F\u043E\u0434\u0441\u0442\u0430\u0432\u0438\u0442\u0441\u044F \u043A\u043D\u043E\u043F\u043A\u043E\u0439 \u0432\u044B\u0448\u0435", autoComplete: "off" }), _jsx("span", { className: "hint", children: "\u042D\u0442\u043E \u0432\u0430\u0448 \u043B\u0438\u0447\u043D\u044B\u0439 \u043D\u043E\u043C\u0435\u0440 \u0432 Telegram. \u041F\u043E\u0434\u0441\u0442\u0430\u0432\u043B\u044F\u0435\u0442\u0441\u044F \u0441\u0430\u043C, \u043A\u043E\u0433\u0434\u0430 \u0432\u044B \u043D\u0430\u043F\u0438\u0448\u0435\u0442\u0435 \u0431\u043E\u0442\u0443" })] }), _jsxs("div", { className: "inline", children: [_jsx("button", { type: "button", className: "btn btn-primary btn-sm", disabled: busy === 'tg', onClick: () => save('tg'), children: busy === 'tg' ? 'Сохраняю…' : 'Сохранить' }), _jsx("button", { type: "button", className: "btn btn-sm", disabled: busy === 'tg-test', onClick: async () => {
                                                                    setBusy('tg-test');
                                                                    try {
                                                                        await api.saveSettings({ defaultRemindDays: Number(remind), telegram });
                                                                        const result = await api.testTelegram({ token: telegram.token, chatId: telegram.chatId });
                                                                        notify(result.message, result.ok ? 'ok' : 'bad');
                                                                    }
                                                                    catch (err) {
                                                                        notify(err instanceof Error ? err.message : 'Не удалось отправить', 'bad');
                                                                    }
                                                                    finally {
                                                                        setBusy(null);
                                                                    }
                                                                }, children: busy === 'tg-test' ? 'Отправляю…' : 'Отправить тест' })] })] })] }), _jsx("hr", { className: "divider" }), _jsxs("section", { "aria-labelledby": "mailbox-scan", children: [_jsxs("div", { className: "panel-head", children: [_jsx("h2", { className: "panel-title", id: "mailbox-scan", children: "\u042F\u0449\u0438\u043A, \u0438\u0437 \u043A\u043E\u0442\u043E\u0440\u043E\u0433\u043E \u0443\u0437\u043D\u0430\u0451\u043C \u043E \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0430\u0445" }), _jsxs("label", { className: "switch", children: [_jsx("input", { type: "checkbox", checked: imap.enabled, onChange: (event) => setImap({ ...imap, enabled: event.target.checked }) }), _jsx("span", { className: "track", "aria-hidden": "true" }), "\u0412\u043A\u043B\u044E\u0447\u0435\u043D\u043E"] })] }), _jsx("p", { className: "small muted", style: { maxWidth: '62ch', marginBottom: '0.75rem' }, children: "\u041F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0435\u0442 \u043F\u0438\u0441\u044C\u043C\u0430 \u0437\u0430 \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0435 \u0434\u0432\u0430 \u043C\u0435\u0441\u044F\u0446\u0430 \u0438 \u043D\u0430\u0439\u0434\u0451\u0442 \u0432 \u043D\u0438\u0445 \u0447\u0435\u043A\u0438 \u0438 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u044F \u043E \u043F\u0440\u043E\u0434\u043B\u0435\u043D\u0438\u0438. \u041D\u0443\u0436\u0435\u043D \u043F\u0430\u0440\u043E\u043B\u044C \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F, \u0430 \u043D\u0435 \u043E\u0431\u044B\u0447\u043D\u044B\u0439 \u043F\u0430\u0440\u043E\u043B\u044C \u043E\u0442 \u043F\u043E\u0447\u0442\u044B. \u0414\u043B\u044F Gmail \u0435\u0433\u043E \u0441\u043E\u0437\u0434\u0430\u044E\u0442 \u043D\u0430 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0435 myaccount.google.com/apppasswords: \u0448\u0435\u0441\u0442\u043D\u0430\u0434\u0446\u0430\u0442\u044C \u0431\u0443\u043A\u0432 \u0431\u0435\u0437 \u043F\u0440\u043E\u0431\u0435\u043B\u043E\u0432. \u0414\u043B\u044F \u042F\u043D\u0434\u0435\u043A\u0441 \u041F\u043E\u0447\u0442\u044B \u0438 Mail.ru \u043F\u0430\u0440\u043E\u043B\u044C \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F \u043B\u0435\u0436\u0438\u0442 \u0432 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430\u0445 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438 \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u0430." }), _jsx("p", { className: "micro muted", style: { maxWidth: '62ch', marginBottom: '0.75rem' }, children: "\u0414\u043B\u044F Gmail \u043F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435, \u0447\u0442\u043E \u0432\u043A\u043B\u044E\u0447\u0451\u043D \u0434\u043E\u0441\u0442\u0443\u043F \u043F\u043E IMAP: \u0432 Gmail \u044D\u0442\u043E \u00AB\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438\u00BB, \u0432\u043A\u043B\u0430\u0434\u043A\u0430 \u00AB\u041F\u0435\u0440\u0435\u0441\u044B\u043B\u043A\u0430 \u0438 POP/IMAP\u00BB." }), _jsxs("div", { className: "field-row-3", children: [_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "imap-host", children: "IMAP-\u0441\u0435\u0440\u0432\u0435\u0440" }), _jsx("input", { id: "imap-host", className: "input", value: imap.host, onChange: (event) => setImap({ ...imap, host: event.target.value }), placeholder: "imap.yandex.ru", autoComplete: "off" })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "imap-port", children: "\u041F\u043E\u0440\u0442" }), _jsx("input", { id: "imap-port", className: "input", value: String(imap.port), onChange: (event) => setImap({ ...imap, port: Number(event.target.value) || 993 }), inputMode: "numeric" })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "imap-box", children: "\u041F\u0430\u043F\u043A\u0430" }), _jsx("input", { id: "imap-box", className: "input", value: imap.mailbox, onChange: (event) => setImap({ ...imap, mailbox: event.target.value }), placeholder: "INBOX", autoComplete: "off" })] })] }), _jsxs("div", { className: "field-row", style: { marginTop: '0.75rem' }, children: [_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "imap-user", children: "\u041B\u043E\u0433\u0438\u043D" }), _jsx("input", { id: "imap-user", className: "input", value: imap.user, onChange: (event) => setImap({ ...imap, user: event.target.value }), placeholder: "you@yandex.ru", autoComplete: "off" })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "imap-pass", children: "\u041F\u0430\u0440\u043E\u043B\u044C \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F" }), _jsx("input", { id: "imap-pass", className: "input", type: "password", value: imap.pass, onChange: (event) => setImap({ ...imap, pass: event.target.value }), placeholder: "\u043D\u0435 \u043C\u0435\u043D\u044F\u0435\u0442\u0441\u044F, \u0435\u0441\u043B\u0438 \u043F\u0443\u0441\u0442\u043E", autoComplete: "off" })] })] }), _jsxs("div", { className: "inline", style: { marginTop: '0.75rem' }, children: [_jsx("button", { type: "button", className: "btn btn-primary btn-sm", disabled: busy === 'imap', onClick: () => save('imap'), children: busy === 'imap' ? 'Сохраняю…' : 'Сохранить' }), _jsx("button", { type: "button", className: "btn btn-sm", disabled: busy === 'scan', onClick: async () => {
                                                            setBusy('scan');
                                                            setScanNote(null);
                                                            setHits(null);
                                                            try {
                                                                await api.saveSettings({ imap: { ...imap, pass: imap.pass || undefined } });
                                                                const result = await api.scan({ imap: { ...imap, pass: imap.pass || undefined } });
                                                                if (!result.ok) {
                                                                    setScanNote(result.message || 'Не удалось прочитать ящик');
                                                                }
                                                                else {
                                                                    const list = result.found || [];
                                                                    setHits(list);
                                                                    setPicked(new Set(list.map((_, index) => index)));
                                                                    setScanNote(list.length
                                                                        ? `Нашлось ${list.length} ${plural(list.length, 'письмо о подписке', 'письма о подписках', 'писем о подписках')}`
                                                                        : 'Писем о подписках за последние два месяца не нашлось');
                                                                }
                                                            }
                                                            catch (err) {
                                                                setScanNote(err instanceof Error ? err.message : 'Не удалось прочитать ящик');
                                                            }
                                                            finally {
                                                                setBusy(null);
                                                            }
                                                        }, children: busy === 'scan' ? 'Читаю ящик…' : 'Проверить ящик сейчас' })] }), scanNote ? (_jsx("p", { className: "hint", "data-tone": hits && hits.length ? 'good' : 'bad', style: { marginTop: '0.5rem' }, children: scanNote })) : null, hits && hits.length ? (_jsxs("div", { className: "stack-tight", style: { marginTop: '1rem' }, children: [hits.map((hit, index) => {
                                                        const on = picked.has(index);
                                                        return (_jsxs("button", { type: "button", className: "sim-row", "data-off": !on, "aria-pressed": on, onClick: () => setPicked((prev) => {
                                                                const next = new Set(prev);
                                                                if (next.has(index))
                                                                    next.delete(index);
                                                                else
                                                                    next.add(index);
                                                                return next;
                                                            }), children: [_jsx("span", { className: "sim-box", "aria-hidden": "true", children: _jsx(Icon, { name: "check", size: 10 }) }), _jsxs("span", { className: "sim-name", children: [hit.title, _jsxs("span", { className: "micro muted", children: [" \u00B7 ", hit.from || hit.subject] })] }), _jsx("span", { className: "sim-year", children: hit.amount ? money(hit.amount, hit.currency) : 'без суммы' })] }, hit.title + index));
                                                    }), _jsx("button", { type: "button", className: "btn btn-primary btn-sm", style: { alignSelf: 'flex-start', marginTop: '0.5rem' }, disabled: busy === 'accept' || picked.size === 0, onClick: async () => {
                                                            setBusy('accept');
                                                            try {
                                                                const items = hits.filter((_, index) => picked.has(index));
                                                                const result = await api.acceptScan(items);
                                                                await reload();
                                                                setHits(null);
                                                                setScanNote(`Добавлено ${result.added} ${plural(result.added, 'подписка', 'подписки', 'подписок')}. Проверьте суммы и даты в реестре.`);
                                                                notify('Подписки из писем добавлены');
                                                            }
                                                            catch (err) {
                                                                notify(err instanceof Error ? err.message : 'Не удалось добавить', 'bad');
                                                            }
                                                            finally {
                                                                setBusy(null);
                                                            }
                                                        }, children: busy === 'accept' ? 'Добавляю…' : `Добавить выбранные (${picked.size})` })] })) : null] }), _jsx("hr", { className: "divider" }), _jsxs("section", { "aria-labelledby": "mailbox", children: [_jsxs("div", { className: "panel-head", children: [_jsx("h2", { className: "panel-title", id: "mailbox", children: "\u041F\u043E\u0447\u0442\u0430" }), _jsxs("label", { className: "switch", children: [_jsx("input", { type: "checkbox", checked: mail.enabled, onChange: (event) => setMail({ ...mail, enabled: event.target.checked }) }), _jsx("span", { className: "track", "aria-hidden": "true" }), "\u0412\u043A\u043B\u044E\u0447\u0435\u043D\u043E"] })] }), _jsxs("div", { className: "field-row-3", children: [_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "mail-host", children: "SMTP-\u0445\u043E\u0441\u0442" }), _jsx("input", { id: "mail-host", className: "input", value: mail.host, onChange: (e) => setMail({ ...mail, host: e.target.value }), placeholder: "smtp.yandex.ru", autoComplete: "off" })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "mail-port", children: "\u041F\u043E\u0440\u0442" }), _jsx("input", { id: "mail-port", className: "input", value: String(mail.port), onChange: (e) => setMail({ ...mail, port: Number(e.target.value) || 465 }), inputMode: "numeric" })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "mail-secure", children: "\u0421\u043E\u0435\u0434\u0438\u043D\u0435\u043D\u0438\u0435" }), _jsxs("select", { id: "mail-secure", className: "select", value: mail.secure ? 'ssl' : 'plain', onChange: (e) => setMail({ ...mail, secure: e.target.value === 'ssl' }), children: [_jsx("option", { value: "ssl", children: "SSL (465)" }), _jsx("option", { value: "plain", children: "\u041E\u0431\u044B\u0447\u043D\u043E\u0435 (25)" })] })] })] }), _jsxs("div", { className: "field-row", style: { marginTop: '0.75rem' }, children: [_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "mail-user", children: "\u041B\u043E\u0433\u0438\u043D" }), _jsx("input", { id: "mail-user", className: "input", value: mail.user, onChange: (e) => setMail({ ...mail, user: e.target.value }), autoComplete: "off" })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "mail-pass", children: "\u041F\u0430\u0440\u043E\u043B\u044C \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F" }), _jsx("input", { id: "mail-pass", className: "input", type: "password", value: mail.pass, onChange: (e) => setMail({ ...mail, pass: e.target.value }), placeholder: "\u043D\u0435 \u043C\u0435\u043D\u044F\u0435\u0442\u0441\u044F, \u0435\u0441\u043B\u0438 \u043F\u0443\u0441\u0442\u043E", autoComplete: "off" })] })] }), _jsxs("div", { className: "field", style: { marginTop: '0.75rem' }, children: [_jsx("label", { htmlFor: "mail-to", children: "\u041A\u043E\u043C\u0443 \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C" }), _jsx("input", { id: "mail-to", className: "input", value: mail.to, onChange: (e) => setMail({ ...mail, to: e.target.value }), placeholder: "you@example.com", autoComplete: "off" })] }), _jsxs("div", { className: "inline", style: { marginTop: '0.75rem' }, children: [_jsx("button", { type: "button", className: "btn btn-primary btn-sm", disabled: busy === 'mail', onClick: () => save('mail'), children: busy === 'mail' ? 'Сохраняю…' : 'Сохранить' }), _jsx("button", { type: "button", className: "btn btn-sm", disabled: busy === 'mail-test', onClick: async () => {
                                                            setBusy('mail-test');
                                                            try {
                                                                await api.saveSettings({ defaultRemindDays: Number(remind), mail: { ...mail, pass: mail.pass || undefined } });
                                                                const result = await api.testMail({ mail: { ...mail, pass: mail.pass || undefined } });
                                                                notify(result.message, result.ok ? 'ok' : 'bad');
                                                            }
                                                            catch (err) {
                                                                notify(err instanceof Error ? err.message : 'Не удалось отправить', 'bad');
                                                            }
                                                            finally {
                                                                setBusy(null);
                                                            }
                                                        }, children: busy === 'mail-test' ? 'Отправляю…' : 'Отправить тест' })] })] })] })) : null] }), _jsxs("aside", { className: "stack", style: { gap: '1.5rem' }, children: [_jsxs("section", { "aria-labelledby": "theme-title", children: [_jsx("div", { className: "panel-head", children: _jsx("h2", { className: "panel-title", id: "theme-title", children: "\u0422\u0435\u043C\u0430 \u043E\u0444\u043E\u0440\u043C\u043B\u0435\u043D\u0438\u044F" }) }), _jsx("div", { className: "filters", role: "group", "aria-label": "\u0422\u0435\u043C\u0430", children: [
                                            ['light', 'Светлая'],
                                            ['dark', 'Тёмная'],
                                            ['system', 'Как в системе'],
                                        ].map(([id, label]) => (_jsx("button", { type: "button", className: "filter", "aria-pressed": theme === id, onClick: () => {
                                                setTheme(id);
                                                localStorage.setItem('spisanie-theme', id);
                                                applyTheme(id);
                                            }, children: label }, id))) })] }), _jsx("hr", { className: "divider" }), _jsxs("section", { "aria-labelledby": "budget-title", children: [_jsx("div", { className: "panel-head", children: _jsx("h2", { className: "panel-title", id: "budget-title", children: "\u041C\u0435\u0441\u044F\u0447\u043D\u044B\u0439 \u043B\u0438\u043C\u0438\u0442" }) }), _jsx("p", { className: "small muted", style: { marginBottom: '0.75rem' }, children: "\u0415\u0441\u043B\u0438 \u0443\u043A\u0430\u0437\u0430\u0442\u044C \u043F\u043E\u0442\u043E\u043B\u043E\u043A \u0432 \u0440\u0443\u0431\u043B\u044F\u0445, \u043D\u0430 \u044D\u043A\u0440\u0430\u043D\u0435 \u00AB\u0421\u0435\u0433\u043E\u0434\u043D\u044F\u00BB \u043F\u043E\u044F\u0432\u0438\u0442\u0441\u044F \u043F\u043E\u043B\u043E\u0441\u0430 \u0440\u0430\u0441\u0445\u043E\u0434\u0430 \u0431\u044E\u0434\u0436\u0435\u0442\u0430." }), _jsxs("div", { className: "inline", children: [_jsx("input", { id: "monthly-budget", className: "input", value: budget, onChange: (e) => setBudget(e.target.value), inputMode: "decimal", placeholder: "\u041D\u0430\u043F\u0440\u0438\u043C\u0435\u0440, 3000" }), _jsx("button", { type: "button", className: "btn btn-primary btn-sm", disabled: busy === 'budget', onClick: () => save('budget'), children: busy === 'budget' ? 'Сохраняю…' : 'Сохранить' })] })] }), _jsx("hr", { className: "divider" }), _jsxs("section", { "aria-labelledby": "rates", children: [_jsx("div", { className: "panel-head", children: _jsx("h2", { className: "panel-title", id: "rates", children: "\u041A\u0443\u0440\u0441\u044B \u0432\u0430\u043B\u044E\u0442" }) }), _jsx("p", { className: "small muted", style: { marginBottom: '0.75rem' }, children: "\u041E\u0431\u043D\u043E\u0432\u043B\u044F\u044E\u0442\u0441\u044F \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438 \u0440\u0430\u0437 \u0432 \u0434\u0435\u043D\u044C \u043F\u043E \u043A\u0443\u0440\u0441\u0443 USDT/RUB \u0441 \u0443\u0447\u0451\u0442\u043E\u043C \u043D\u0430\u0434\u0431\u0430\u0432\u043A\u0438 \u043F\u043E\u043F\u043E\u043B\u043D\u0435\u043D\u0438\u044F (\u0443 Antarctic Wallet \u043D\u0435\u0442 \u043F\u0443\u0431\u043B\u0438\u0447\u043D\u043E\u0433\u043E API \u043A\u0443\u0440\u0441\u0430, \u043F\u043E\u044D\u0442\u043E\u043C\u0443 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F \u0441\u043F\u0440\u0435\u0434 \u043F\u043E\u0432\u0435\u0440\u0445 USDT)." }), _jsxs("div", { className: "field-row", children: [_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "rate-usd", children: "\u0414\u043E\u043B\u043B\u0430\u0440" }), _jsx("input", { id: "rate-usd", className: "input", value: rates.USD, onChange: (e) => setRates({ ...rates, USD: e.target.value }), inputMode: "decimal" })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "rate-eur", children: "\u0415\u0432\u0440\u043E" }), _jsx("input", { id: "rate-eur", className: "input", value: rates.EUR, onChange: (e) => setRates({ ...rates, EUR: e.target.value }), inputMode: "decimal" })] })] }), _jsxs("div", { className: "field", style: { marginTop: '0.75rem' }, children: [_jsx("label", { htmlFor: "rate-markup", children: "\u041D\u0430\u0434\u0431\u0430\u0432\u043A\u0430 \u043F\u043E\u043F\u043E\u043B\u043D\u0435\u043D\u0438\u044F Antarctic Wallet, %" }), _jsx("input", { id: "rate-markup", className: "input", value: rateMarkup, onChange: (e) => setRateMarkup(e.target.value), inputMode: "decimal" })] }), _jsxs("label", { className: "check", style: { marginTop: '0.75rem' }, children: [_jsx("input", { type: "checkbox", checked: ratesAuto, onChange: (e) => setRatesAuto(e.target.checked) }), _jsx("span", { children: "\u041E\u0431\u043D\u043E\u0432\u043B\u044F\u0442\u044C \u043A\u0443\u0440\u0441 \u0435\u0436\u0435\u0434\u043D\u0435\u0432\u043D\u043E" })] }), state.settings.ratesUpdatedOn ? (_jsxs("p", { className: "micro muted", style: { marginTop: '0.5rem' }, children: ["\u041E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u043E ", state.settings.ratesUpdatedOn, " \u00B7 ", state.settings.ratesSource || 'вручную'] })) : null, _jsxs("div", { className: "inline", style: { marginTop: '0.75rem' }, children: [_jsx("button", { type: "button", className: "btn btn-primary btn-sm", disabled: busy === 'rates', onClick: () => save('rates'), children: busy === 'rates' ? 'Сохраняю…' : 'Сохранить' }), _jsx("button", { type: "button", className: "btn btn-sm", disabled: busy === 'rates-refresh', onClick: async () => {
                                                    setBusy('rates-refresh');
                                                    try {
                                                        const markupNum = Number(String(rateMarkup).replace(',', '.')) || 0;
                                                        const res = await api.refreshRates(markupNum);
                                                        setRates({ USD: String(res.rates.USD), EUR: String(res.rates.EUR) });
                                                        await reload();
                                                        notify(`Курс обновлён: $${res.rates.USD} · €${res.rates.EUR}`);
                                                    }
                                                    catch (err) {
                                                        notify(err instanceof Error ? err.message : 'Не удалось обновить курс', 'bad');
                                                    }
                                                    finally {
                                                        setBusy(null);
                                                    }
                                                }, children: busy === 'rates-refresh' ? 'Обновляю…' : 'Обновить сейчас' })] })] }), _jsx("hr", { className: "divider" }), _jsxs("section", { "aria-labelledby": "data", children: [_jsx("div", { className: "panel-head", children: _jsx("h2", { className: "panel-title", id: "data", children: "\u0414\u0430\u043D\u043D\u044B\u0435" }) }), _jsx("p", { className: "small muted", style: { marginBottom: '0.5rem' }, children: "\u0412\u0441\u0451 \u043B\u0435\u0436\u0438\u0442 \u0432 \u043E\u0434\u043D\u043E\u043C \u0444\u0430\u0439\u043B\u0435 \u043D\u0430 \u044D\u0442\u043E\u043C \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440\u0435. \u0421\u043A\u043E\u043F\u0438\u0440\u0443\u0439\u0442\u0435 \u0435\u0433\u043E \u2014 \u044D\u0442\u043E \u0438 \u0435\u0441\u0442\u044C \u0440\u0435\u0437\u0435\u0440\u0432\u043D\u0430\u044F \u043A\u043E\u043F\u0438\u044F." }), _jsx("p", { className: "micro num", style: { wordBreak: 'break-all', color: 'var(--ink-3)' }, children: state.meta.dbPath }), _jsx("div", { className: "inline", style: { marginTop: '0.75rem' }, children: isStatic ? (_jsxs(_Fragment, { children: [_jsxs("button", { type: "button", className: "btn btn-sm", onClick: async () => {
                                                        try {
                                                            const data = await api.exportBackup();
                                                            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                                                            const url = URL.createObjectURL(blob);
                                                            const a = document.createElement('a');
                                                            a.href = url;
                                                            a.download = `spisanie-backup-${state.meta.today}.json`;
                                                            a.click();
                                                            URL.revokeObjectURL(url);
                                                            notify('Бэкап скачан');
                                                        }
                                                        catch (err) {
                                                            notify(err instanceof Error ? err.message : 'Не удалось скачать', 'bad');
                                                        }
                                                    }, children: [_jsx(Icon, { name: "download", size: 13 }), "\u0421\u043A\u0430\u0447\u0430\u0442\u044C JSON"] }), _jsxs("button", { type: "button", className: "btn btn-sm", disabled: busy === 'backup-import', onClick: () => fileRef.current?.click(), children: [_jsx(Icon, { name: "upload", size: 13 }), busy === 'backup-import' ? 'Загружаю…' : 'Загрузить JSON'] }), _jsx("input", { ref: fileRef, type: "file", className: "visually-hidden", onChange: async (e) => {
                                                        const file = e.target.files?.[0];
                                                        e.target.value = '';
                                                        if (!file)
                                                            return;
                                                        setBusy('backup-import');
                                                        setBackupMsg(null);
                                                        try {
                                                            const text = await file.text();
                                                            const parsed = JSON.parse(text);
                                                            const res = await api.importBackup(parsed);
                                                            await reload();
                                                            const msg = `Готово: загружено подписок — ${res.count}. Данные сохранены и синхронизированы.`;
                                                            setBackupMsg({ text: msg, tone: 'good' });
                                                            notify(msg);
                                                        }
                                                        catch (err) {
                                                            const msg = 'Ошибка импорта: ' + (err instanceof Error ? err.message : 'не удалось прочитать файл');
                                                            setBackupMsg({ text: msg, tone: 'bad' });
                                                            notify(msg, 'bad');
                                                        }
                                                        finally {
                                                            setBusy(null);
                                                        }
                                                    } })] })) : (_jsxs("a", { className: "btn btn-sm", href: "/api/export", children: [_jsx(Icon, { name: "download", size: 13 }), "\u0421\u043A\u0430\u0447\u0430\u0442\u044C CSV"] })) }), backupMsg ? (_jsx("p", { className: "hint", "data-tone": backupMsg.tone, role: "status", style: { marginTop: '0.5rem' }, children: backupMsg.text })) : null] }), _jsx("hr", { className: "divider" }), _jsxs("section", { "aria-labelledby": "how", children: [_jsx("div", { className: "panel-head", children: _jsx("h2", { className: "panel-title", id: "how", children: "\u041A\u0430\u043A \u0440\u0430\u0431\u043E\u0442\u0430\u0435\u0442 \u0441\u043B\u0435\u0436\u0435\u043D\u0438\u0435" }) }), _jsxs("ol", { className: "small muted", style: { margin: 0, paddingLeft: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }, children: [_jsx("li", { children: "\u041A\u0430\u0436\u0434\u044B\u0435 \u043F\u043E\u043B\u0447\u0430\u0441\u0430 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u0441\u0432\u0435\u0440\u044F\u0435\u0442 \u0434\u0430\u0442\u044B \u0432 \u0440\u0435\u0435\u0441\u0442\u0440\u0435 \u0441 \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u0451\u043C." }), _jsx("li", { children: "\u041F\u0440\u043E\u043F\u0443\u0449\u0435\u043D\u043D\u044B\u0435 \u043E\u043F\u043B\u0430\u0442\u044B \u043F\u043E\u043F\u0430\u0434\u0430\u044E\u0442 \u0432 \u0438\u0441\u0442\u043E\u0440\u0438\u044E, \u0434\u0430\u0442\u0430 \u043F\u0440\u043E\u0434\u043B\u0435\u043D\u0438\u044F \u0441\u0434\u0432\u0438\u0433\u0430\u0435\u0442\u0441\u044F \u0432\u043F\u0435\u0440\u0451\u0434 \u0441\u0430\u043C\u0430." }), _jsx("li", { children: "\u0417\u0430 \u0443\u043A\u0430\u0437\u0430\u043D\u043D\u043E\u0435 \u0447\u0438\u0441\u043B\u043E \u0434\u043D\u0435\u0439 \u0434\u043E \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0433\u043E \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u044F \u043F\u043E\u044F\u0432\u043B\u044F\u0435\u0442\u0441\u044F \u0441\u0438\u0433\u043D\u0430\u043B." }), _jsx("li", { children: "\u0420\u0430\u0437 \u0432 \u0441\u0443\u0442\u043A\u0438 \u0441\u0432\u043E\u0434\u043A\u0430 \u0443\u0445\u043E\u0434\u0438\u0442 \u0432 Telegram \u0438\u043B\u0438 \u043D\u0430 \u043F\u043E\u0447\u0442\u0443, \u0435\u0441\u043B\u0438 \u043A\u0430\u043D\u0430\u043B \u0432\u043A\u043B\u044E\u0447\u0451\u043D." })] })] })] })] })] }));
}
