import { jsx as _jsx, jsxs as _jsxs } from '../vendor/react-jsx-runtime.js';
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
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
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
      if (mode === 'in') await signInEmail(email, password);
      else await signUpEmail(email, password);
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setBusy(null);
    }
  }
  return _jsx('div', {
    className: 'auth-shell',
    children: _jsxs('div', {
      className: 'auth-box',
      children: [
        _jsxs('div', {
          className: 'wordmark',
          children: [_jsx('img', { src: './mark.svg?v=velvet1', alt: '', width: 50, height: 50 }), 'Списание'],
        }),
        _jsx('h1', {
          className: 'screen-title',
          style: { marginTop: '1rem' },
          children: mode === 'in' ? 'Вход' : 'Новый аккаунт',
        }),
        _jsx('p', {
          className: 'screen-sub',
          children: 'Войдите, чтобы видеть свои подписки на всех устройствах.',
        }),
        _jsxs('div', {
          className: 'stack',
          style: { marginTop: '1.5rem' },
          children: [
            _jsx('button', {
              type: 'button',
              className: 'btn btn-primary',
              disabled: busy !== null,
              onClick: onGoogle,
              children: [
                _jsx('img', { src: './assets/icons/google.svg', alt: '', width: 19, height: 19 }),
                busy === 'google' ? 'Открываю Google…' : 'Войти через Google',
              ],
            }),
            _jsx('hr', { className: 'divider' }),
            _jsxs('form', {
              onSubmit: onSubmit,
              className: 'stack',
              children: [
                _jsxs('div', {
                  className: 'field',
                  children: [
                    _jsx('label', { htmlFor: 'auth-email', children: 'Почта' }),
                    _jsx('input', {
                      id: 'auth-email',
                      type: 'email',
                      className: 'input',
                      value: email,
                      onChange: (e) => setEmail(e.target.value),
                      autoComplete: 'email',
                      placeholder: 'name@example.com',
                    }),
                  ],
                }),
                _jsxs('div', {
                  className: 'field',
                  children: [
                    _jsx('label', { htmlFor: 'auth-pass', children: 'Пароль' }),
                    _jsx('input', {
                      id: 'auth-pass',
                      type: 'password',
                      className: 'input',
                      value: password,
                      onChange: (e) => setPassword(e.target.value),
                      autoComplete: mode === 'in' ? 'current-password' : 'new-password',
                      placeholder: 'минимум 6 символов',
                    }),
                  ],
                }),
                error
                  ? _jsx('p', { className: 'hint', 'data-tone': 'bad', role: 'alert', children: error })
                  : null,
                _jsx('button', {
                  type: 'submit',
                  className: 'btn',
                  disabled: busy !== null,
                  children:
                    busy === 'email' ? 'Подождите…' : mode === 'in' ? 'Войти по почте' : 'Зарегистрироваться',
                }),
              ],
            }),
            _jsx('button', {
              type: 'button',
              className: 'btn btn-quiet btn-sm',
              onClick: () => {
                setMode(mode === 'in' ? 'up' : 'in');
                setError(null);
              },
              children: mode === 'in' ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти',
            }),
          ],
        }),
      ],
    }),
  });
}
