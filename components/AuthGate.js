import { jsx as _jsx, jsxs as _jsxs } from "../vendor/react-jsx-runtime.js";
import { useState } from '../vendor/react-shim.js';
import { formatAuthError, signInEmail, signInGoogle, signUpEmail } from '../firebase.js';
export function AuthGate() {
    const [mode, setMode] = useState('in');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(null);
    const [error, setError] = useState(null);
    async function onGoogle() {
        setBusy('google');
        setError(null);
        try {
            await signInGoogle();
        }
        catch (err) {
            setError(formatAuthError(err));
        }
        finally {
            setBusy(null);
        }
    }
    async function onSubmit(event) {
        event.preventDefault();
        if (!email.trim() || !password) {
            setError('Введите почту и пароль');
            return;
        }
        setBusy('email');
        setError(null);
        try {
            if (mode === 'in')
                await signInEmail(email, password);
            else
                await signUpEmail(email, password);
        }
        catch (err) {
            setError(formatAuthError(err));
        }
        finally {
            setBusy(null);
        }
    }
    return (_jsx("div", { className: "auth-shell", children: _jsxs("div", { className: "auth-box", children: [_jsxs("div", { className: "wordmark", style: { cursor: 'default' }, children: [_jsxs("svg", { width: "20", height: "20", viewBox: "0 0 32 32", "aria-hidden": "true", children: [_jsx("path", { d: "M7 25V7h10M7 15h8", stroke: "currentColor", strokeWidth: "2.6", fill: "none" }), _jsx("path", { d: "M22 25c2 0 3.4-1.1 3.4-2.7 0-3.8-6.8-1.8-6.8-5.2 0-1.4 1.3-2.4 3.1-2.4 1.3 0 2.3.6 2.9 1.4", stroke: "var(--amber)", strokeWidth: "2.4", fill: "none", strokeLinecap: "round" })] }), "\u0421\u043F\u0438\u0441\u0430\u043D\u0438\u0435"] }), _jsx("h1", { className: "screen-title", style: { marginTop: '1rem' }, children: mode === 'in' ? 'Вход в реестр' : 'Новый аккаунт' }), _jsx("p", { className: "screen-sub", children: "\u041F\u043E\u0434\u043F\u0438\u0441\u043A\u0438, \u0434\u0430\u0442\u044B \u0441\u043F\u0438\u0441\u0430\u043D\u0438\u0439 \u0438 \u043A\u0443\u0440\u0441\u044B \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0438\u0440\u0443\u044E\u0442\u0441\u044F \u043C\u0435\u0436\u0434\u0443 \u0432\u0441\u0435\u043C\u0438 \u0432\u0430\u0448\u0438\u043C\u0438 \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u0430\u043C\u0438." }), _jsxs("div", { className: "stack", style: { marginTop: '1.5rem' }, children: [_jsx("button", { type: "button", className: "btn btn-primary", disabled: busy !== null, onClick: onGoogle, children: busy === 'google' ? 'Открываю Google…' : 'Войти через Google' }), _jsx("hr", { className: "divider" }), _jsxs("form", { onSubmit: onSubmit, className: "stack", children: [_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "auth-email", children: "\u041F\u043E\u0447\u0442\u0430" }), _jsx("input", { id: "auth-email", type: "email", className: "input", value: email, onChange: (e) => setEmail(e.target.value), autoComplete: "email", placeholder: "name@example.com" })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "auth-pass", children: "\u041F\u0430\u0440\u043E\u043B\u044C" }), _jsx("input", { id: "auth-pass", type: "password", className: "input", value: password, onChange: (e) => setPassword(e.target.value), autoComplete: mode === 'in' ? 'current-password' : 'new-password', placeholder: "\u043C\u0438\u043D\u0438\u043C\u0443\u043C 6 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432" })] }), error ? (_jsx("p", { className: "hint", "data-tone": "bad", role: "alert", children: error })) : null, _jsx("button", { type: "submit", className: "btn", disabled: busy !== null, children: busy === 'email'
                                        ? 'Подождите…'
                                        : mode === 'in'
                                            ? 'Войти по почте'
                                            : 'Зарегистрироваться' })] }), _jsx("button", { type: "button", className: "btn btn-quiet btn-sm", onClick: () => {
                                setMode(mode === 'in' ? 'up' : 'in');
                                setError(null);
                            }, children: mode === 'in' ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти' })] })] }) }));
}
