import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "./vendor/react-jsx-runtime.js";
import { useCallback, useEffect, useMemo, useState } from './vendor/react-shim.js';
import { api } from './api.js';
import { Icon } from './components/Icon.js';
import { Dashboard } from './screens/Dashboard.js';
import { Subscriptions } from './screens/Subscriptions.js';
import { CalendarScreen } from './screens/CalendarScreen.js';
import { Analytics } from './screens/Analytics.js';
import { AccountsScreen } from './screens/AccountsScreen.js';
import { SettingsScreen } from './screens/SettingsScreen.js';
import { AuthGate } from './components/AuthGate.js';
import { isFirebaseConfigured, signOutUser, subscribeAuth } from './firebase.js';
import { dayMonth, longDate, whenLabel } from './lib.js';
const SCREENS = [
    { id: 'today', title: 'Сегодня', icon: 'grid' },
    { id: 'subs', title: 'Подписки', icon: 'list' },
    { id: 'calendar', title: 'Календарь', icon: 'calendar' },
    { id: 'money', title: 'Траты', icon: 'chart' },
    { id: 'accounts', title: 'Счета', icon: 'card' },
    { id: 'settings', title: 'Настройки', icon: 'sliders' },
];
const MOBILE_TABS = [
    { id: 'today', title: 'Сегодня', icon: 'grid' },
    { id: 'subs', title: 'Подписки', icon: 'list' },
    { id: 'calendar', title: 'Календарь', icon: 'calendar' },
    { id: 'money', title: 'Траты', icon: 'chart' },
    { id: 'accounts', title: 'Счета', icon: 'card' },
    { id: 'settings', title: 'Опции', icon: 'sliders' },
];
export function applyTheme(pref) {
    const dark = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta)
        meta.setAttribute('content', dark ? '#1f1b17' : '#f5f0e6');
}
export default function App() {
    const isStatic = !!globalThis.__STATIC__;
    const useAuth = isStatic && isFirebaseConfigured();
    const [authReady, setAuthReady] = useState(!useAuth);
    const [user, setUser] = useState(null);
    const [screen, setScreen] = useState('today');
    const [state, setState] = useState(null);
    const [error, setError] = useState(null);
    const [toast, setToast] = useState(null);
    useEffect(() => {
        const read = () => localStorage.getItem('spisanie-theme') || 'system';
        applyTheme(read());
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = () => {
            if (read() === 'system')
                applyTheme('system');
        };
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, []);
    useEffect(() => {
        if (!useAuth)
            return;
        return subscribeAuth((u) => {
            setUser(u);
            setAuthReady(true);
            if (!u)
                setState(null);
        });
    }, [useAuth]);
    const load = useCallback(async () => {
        if (useAuth && !user)
            return;
        try {
            const next = await api.state();
            setState(next);
            setError(null);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Не удалось загрузить данные');
        }
    }, [useAuth, user]);
    useEffect(() => {
        if (authReady && (!useAuth || user))
            load();
    }, [authReady, useAuth, user, load]);
    useEffect(() => {
        if (!toast)
            return;
        const timer = setTimeout(() => setToast(null), 3200);
        return () => clearTimeout(timer);
    }, [toast]);
    const notify = useCallback((text, tone = 'ok') => {
        setToast({ id: Date.now(), text, tone });
    }, []);
    const wrapped = useMemo(() => ({
        create: async (body) => {
            await api.createSubscription(body);
            await load();
        },
        update: async (id, body) => {
            await api.updateSubscription(id, body);
            await load();
        },
        remove: async (id) => {
            await api.deleteSubscription(id);
            await load();
        },
        action: async (id, kind, status) => {
            if (kind === 'cancel')
                await api.cancel(id);
            if (kind === 'pause')
                await api.pause(id);
            if (kind === 'resume')
                await api.resume(id);
            if (kind === 'renew')
                await api.renew(id, status || 'paid');
            await load();
        },
    }), [load]);
    const next = state?.subs
        .filter((s) => s.status === 'active')
        .slice()
        .sort((a, b) => a.daysLeft - b.daysLeft)[0];
    if (useAuth && !authReady) {
        return (_jsx("div", { className: "auth-shell", children: _jsx("p", { className: "loading", children: "\u041F\u0440\u043E\u0432\u0435\u0440\u044F\u044E \u0432\u0445\u043E\u0434\u2026" }) }));
    }
    if (useAuth && !user) {
        return _jsx(AuthGate, {});
    }
    return (_jsxs("div", { className: "shell", children: [_jsxs("nav", { className: "rail", "aria-label": "\u0420\u0430\u0437\u0434\u0435\u043B\u044B", children: [_jsxs("button", { type: "button", className: "wordmark", onClick: () => setScreen('today'), "aria-label": "\u0421\u043F\u0438\u0441\u0430\u043D\u0438\u0435, \u043D\u0430 \u0433\u043B\u0430\u0432\u043D\u044B\u0439 \u044D\u043A\u0440\u0430\u043D", children: [_jsxs("svg", { width: "18", height: "18", viewBox: "0 0 32 32", "aria-hidden": "true", children: [_jsx("path", { d: "M7 25V7h10M7 15h8", stroke: "currentColor", strokeWidth: "2.6", fill: "none" }), _jsx("path", { d: "M22 25c2 0 3.4-1.1 3.4-2.7 0-3.8-6.8-1.8-6.8-5.2 0-1.4 1.3-2.4 3.1-2.4 1.3 0 2.3.6 2.9 1.4", stroke: "var(--amber)", strokeWidth: "2.4", fill: "none", strokeLinecap: "round" })] }), "\u0421\u043F\u0438\u0441\u0430\u043D\u0438\u0435"] }), user ? (_jsx("button", { type: "button", className: "btn btn-quiet btn-sm rail-mobile-out", onClick: () => signOutUser().catch(() => { }), children: "\u0412\u044B\u0439\u0442\u0438" })) : null, _jsx("p", { className: "rail-note", children: "\u0420\u0435\u0435\u0441\u0442\u0440 \u043F\u043E\u0434\u043F\u0438\u0441\u043E\u043A \u0438 \u0434\u0430\u0442, \u0447\u0442\u043E\u0431\u044B \u043D\u0438 \u043E\u0434\u043D\u043E \u043F\u0440\u043E\u0434\u043B\u0435\u043D\u0438\u0435 \u043D\u0435 \u0441\u0442\u0430\u043B\u043E \u0441\u044E\u0440\u043F\u0440\u0438\u0437\u043E\u043C." }), _jsx("ul", { className: "nav", children: SCREENS.map((item) => (_jsx("li", { children: _jsxs("button", { type: "button", "aria-current": screen === item.id ? 'page' : undefined, onClick: () => setScreen(item.id), children: [_jsx("span", { children: item.title }), item.id === 'today' && state && state.stats.unread > 0 ? (_jsx("span", { className: "count", children: state.stats.unread })) : null, item.id === 'subs' && state ? (_jsx("span", { className: "count", children: state.subs.filter((s) => s.status === 'active').length })) : null] }) }, item.id))) }), next || user ? (_jsxs("div", { className: "rail-foot", children: [next ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "next-label", children: "\u0411\u043B\u0438\u0436\u0430\u0439\u0448\u0435\u0435 \u043F\u0440\u043E\u0434\u043B\u0435\u043D\u0438\u0435" }), _jsx("span", { className: "next-title", children: next.title }), _jsxs("span", { className: "next-when", children: [dayMonth(next.next_charge_on).day, " ", dayMonth(next.next_charge_on).month, ", ", whenLabel(next.daysLeft)] }), _jsx("span", { className: "micro muted", children: longDate(state?.meta.today || next.next_charge_on) })] })) : null, user ? (_jsxs("div", { className: "rail-user", children: [_jsx("span", { className: "micro muted", title: user.email || undefined, children: user.displayName || user.email }), _jsx("button", { type: "button", className: "btn btn-quiet btn-sm", onClick: () => signOutUser().catch(() => { }), children: "\u0412\u044B\u0439\u0442\u0438" })] })) : null] })) : null] }), _jsx("main", { className: "main", children: _jsx("div", { className: "main-inner", children: error ? (_jsxs("div", { className: "empty", children: [_jsx("p", { className: "empty-title", children: "\u0421\u0435\u0440\u0432\u0435\u0440 \u043D\u0435 \u043E\u0442\u0432\u0435\u0447\u0430\u0435\u0442" }), _jsx("p", { children: error }), _jsx("button", { type: "button", className: "btn", onClick: load, children: "\u041F\u043E\u043F\u0440\u043E\u0431\u043E\u0432\u0430\u0442\u044C \u0441\u043D\u043E\u0432\u0430" })] })) : !state ? (_jsx("p", { className: "loading", children: "\u0417\u0430\u0433\u0440\u0443\u0436\u0430\u044E \u0440\u0435\u0435\u0441\u0442\u0440\u2026" })) : screen === 'today' ? (_jsx(Dashboard, { state: state, onNavigate: setScreen, actions: wrapped, notify: notify })) : screen === 'subs' ? (_jsx(Subscriptions, { state: state, actions: wrapped, notify: notify })) : screen === 'calendar' ? (_jsx(CalendarScreen, { state: state, notify: notify })) : screen === 'money' ? (_jsx(Analytics, { state: state, actions: wrapped })) : screen === 'accounts' ? (_jsx(AccountsScreen, { state: state, reload: load, notify: notify })) : (_jsx(SettingsScreen, { state: state, reload: load, notify: notify })) }) }), _jsx("nav", { className: "tabbar", "aria-label": "\u041D\u0438\u0436\u043D\u0435\u0435 \u043C\u0435\u043D\u044E", children: MOBILE_TABS.map((item) => {
                    const activeCount = item.id === 'subs' && state ? state.subs.filter((s) => s.status === 'active').length : 0;
                    return (_jsxs("button", { type: "button", "aria-current": screen === item.id ? 'page' : undefined, onClick: () => setScreen(item.id), children: [_jsxs("span", { className: "tabbar-ico", children: [_jsx(Icon, { name: item.icon, size: 20 }), activeCount > 0 ? _jsx("span", { className: "tabbar-badge", children: activeCount }) : null] }), _jsx("span", { children: item.title })] }, item.id));
                }) }), toast ? (_jsxs("div", { className: "toast", role: "status", "data-tone": toast.tone === 'bad' ? 'bad' : undefined, children: [_jsx(Icon, { name: toast.tone === 'bad' ? 'close' : 'check', size: 14 }), _jsx("span", { children: toast.text })] })) : null] }));
}
