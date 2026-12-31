import {
  createElement as h,
  useCallback,
  useRef,
  useEffect,
  useMemo,
  useState,
} from './vendor/react-shim.js';
import { api } from './api.js';
import { Icon } from './components/Icon.js?v=glass1';
import { Dashboard } from './screens/Dashboard.js?v=glass1';
import { Subscriptions } from './screens/Subscriptions.js?v=glass1';
import { CalendarScreen } from './screens/CalendarScreen.js?v=glass1';
import { Analytics } from './screens/Analytics.js?v=glass1';
import { AccountsScreen } from './screens/AccountsScreen.js?v=glass1';
import { SettingsScreen } from './screens/SettingsScreen.js?v=glass1';
import { AuthGate } from './components/AuthGate.js?v=glass1';
import { isFirebaseConfigured, signOutUser, subscribeAuth } from './firebase.js';
import { dateInitials, longDate, whenLabel } from './lib.js';
import { Brand } from './components/Brand.js';

const screens = [
  ['subs', 'Подписки', 'layers'],
  ['today', 'Сегодня', 'home'],
  ['calendar', 'Календарь', 'calendar'],
  ['money', 'Траты', 'bars'],
  ['accounts', 'Счета', 'wallet'],
  ['settings', 'Опции', 'gear'],
];

export function applyTheme(pref) {
  const dark =
    pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#051021' : '#d7eafb');
}
export default function App() {
  const isStatic = !!globalThis.__STATIC__;
  const useAuth = isStatic && isFirebaseConfigured();
  const [authReady, setAuthReady] = useState(!useAuth);
  const [user, setUser] = useState(null);
  const [screen, setScreen] = useState('subs');
  const [state, setState] = useState(null);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  useEffect(() => {
    const read = () => localStorage.getItem('spisanie-theme') || 'dark';
    applyTheme(read());
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (read() === 'system') applyTheme('system');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  useEffect(() => {
    if (!useAuth) return;
    return subscribeAuth((u) => {
      setUser(u);
      setAuthReady(true);
      if (!u) setState(null);
    });
  }, [useAuth]);
  const load = useCallback(async () => {
    if (useAuth && !user) return;
    try {
      const next = await api.state();
      setState(next);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить данные');
    }
  }, [useAuth, user]);
  useEffect(() => {
    if (authReady && (!useAuth || user)) load();
  }, [authReady, useAuth, user, load]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);
  const notify = useCallback((text, tone = 'ok') => {
    setToast({ id: Date.now(), text, tone });
  }, []);
  const wrapped = useMemo(
    () => ({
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
        if (kind === 'cancel') await api.cancel(id);
        if (kind === 'pause') await api.pause(id);
        if (kind === 'resume') await api.resume(id);
        if (kind === 'renew') await api.renew(id, status || 'paid');
        await load();
      },
    }),
    [load],
  );
  const navigate = (id) => {
    if (screen !== id) setScreen(id);
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    const fine = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let frame, prev, event;
    function follow(e) {
      if (!fine.matches) return;
      event = e;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        const { clientX: x, clientY: y, target } = event;
        const surface = target.closest('.glass,.tabbar,.account-card,.btn-primary,.auth-box');
        if (prev && prev !== surface) prev.style.removeProperty('--shine');
        prev = surface;
        if (surface) {
          const box = surface.getBoundingClientRect();
          surface.style.setProperty('--shine', x - box.left + 'px ' + (y - box.top) + 'px');
        }
        const ocean = document.querySelector('.ocean');
        ocean.style.setProperty('--x', (x / innerWidth - 0.5) * 18 + 'px');
        ocean.style.setProperty('--y', (y / innerHeight - 0.5) * 12 + 'px');
      });
    }
    window.addEventListener('pointermove', follow, { passive: true });
    return () => {
      window.removeEventListener('pointermove', follow);
      cancelAnimationFrame(frame);
    };
  }, []);
  if (useAuth && !authReady) return h(Loading, { text: 'Проверяю вход…' });
  if (useAuth && !user) return h(AuthGate);

  const view = {
    subs: Subscriptions,
    today: Dashboard,
    calendar: CalendarScreen,
    money: Analytics,
    accounts: AccountsScreen,
    settings: SettingsScreen,
  }[screen];
  return h(
    'div',
    { className: 'shell' },
    h('a', { className: 'skip', href: '#main' }, 'К содержанию'),
    h(Topbar, { user, state, navigate, notify }),
    h(
      'main',
      { className: 'main', id: 'main', tabIndex: -1 },
      h(
        'div',
        { className: 'main-inner', 'data-screen': screen, key: screen },
        error
          ? h(
              'div',
              { className: 'glass empty', role: 'alert' },
              h('h1', { className: 'empty-title' }, 'Не удалось загрузить подписки'),
              h('p', null, error),
              h('button', { className: 'btn', onClick: load }, 'Попробовать снова'),
            )
          : state
            ? h(view, { state, actions: wrapped, notify, reload: load, onNavigate: navigate })
            : h(Loading, { text: 'Загружаю подписки…' }),
      ),
    ),
    h(Dock, { screen, navigate }),
    toast &&
      h(
        'div',
        { className: 'toast', role: 'status', 'data-tone': toast.tone },
        h(Icon, { name: toast.tone === 'bad' ? 'close' : 'check', size: 18 }),
        toast.text,
      ),
  );
}

function Loading({ text }) {
  return h(
    'div',
    { className: 'loading', role: 'status' },
    h('img', { src: './mark.svg?v=glass1', width: 60, height: 60, alt: '' }),
    text,
  );
}

function Topbar({ user, state, navigate, notify }) {
  const [pop, setPop] = useState('');
  const ref = useRef(null);
  const nearby = state?.subs.filter((s) => s.status === 'active' && s.daysLeft <= 7) || [];
  const go = (id) => {
    setPop('');
    navigate(id);
  };
  const toggle = (key) => setPop(pop === key ? '' : key);
  useEffect(() => {
    if (!pop) return;
    const outside = (e) => {
      if (!ref.current?.contains(e.target)) setPop('');
    };
    const close = (e) => {
      if (e.key === 'Escape') setPop('');
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', close);
    };
  }, [pop]);
  return h(
    'header',
    { className: 'topbar' },
    h(
      'button',
      {
        type: 'button',
        className: 'wordmark',
        onClick: () => go('subs'),
        'aria-label': 'Списание, к подпискам',
      },
      h('img', { src: './mark.svg?v=glass1', alt: '', width: 36, height: 36 }),
      'Списание',
    ),
    h(
      'div',
      { ref, className: 'top-actions' },
      state && h('time', { dateTime: state.meta.today }, longDate(state.meta.today)),
      h(
        'button',
        {
          className: 'round bell',
          'aria-label': 'Ближайшие продления',
          'aria-expanded': pop === 'bell',
          onClick: () => toggle('bell'),
        },
        h(Icon, { name: 'bell', size: 21 }),
        nearby.length > 0 && h('i', { 'aria-hidden': true }),
      ),
      h(
        'button',
        {
          className: 'round avatar',
          'aria-label': 'Профиль',
          'aria-expanded': pop === 'profile',
          onClick: () => toggle('profile'),
        },
        user?.displayName
          ? dateInitials(user.displayName).toUpperCase()
          : h(Icon, { name: 'user', size: 22 }),
      ),
      pop &&
        h(
          'div',
          { className: 'popover' },
          pop === 'profile'
            ? h(
                'div',
                { className: 'stack-tight' },
                h('strong', null, user?.displayName || 'Профиль'),
                h('p', { className: 'small muted' }, user?.email || 'На этом устройстве'),
                h('button', { onClick: () => go('settings') }, h(Icon, { name: 'gear' }), 'Настройки'),
                user &&
                  h(
                    'button',
                    { onClick: () => signOutUser().catch(() => notify('Не удалось выйти', 'bad')) },
                    h(Icon, { name: 'logout' }),
                    'Выйти',
                  ),
              )
            : h(
                'div',
                { className: 'stack-tight' },
                h('strong', null, 'Ближайшие продления'),
                nearby.length
                  ? nearby.map((s) =>
                      h(
                        'button',
                        { key: s.id, onClick: () => go('today') },
                        h(Brand, { ...s, small: true }),
                        h(
                          'span',
                          null,
                          s.title,
                          h(
                            'small',
                            { className: 'muted' },
                            whenLabel(s.daysLeft),
                            s.auto_renew ? '' : ' · вручную',
                          ),
                        ),
                      ),
                    )
                  : h('p', { className: 'small muted' }, 'На ближайшую неделю продлений нет.'),
                h(
                  'button',
                  { className: 'pop-link', onClick: () => go('calendar') },
                  'Открыть календарь',
                  h(Icon, { name: 'right' }),
                ),
              ),
        ),
    ),
  );
}

// Keep the normal button click for keyboard and VoiceOver. Dragging only
// commits on release, so moving across tabs never unmounts a form en route.
function Dock({ screen, navigate }) {
  const gesture = useRef(null);
  const suppressClick = useRef(false);
  function begin(e) {
    if (!e.isPrimary || e.button !== 0) return;
    suppressClick.current = false;
    const el = e.currentTarget,
      first = el.querySelector('button').getBoundingClientRect();
    gesture.current = {
      pointer: e.pointerId,
      x: e.clientX,
      origin: first.left,
      width: first.width,
      active: false,
    };
  }
  function slide(e) {
    const g = gesture.current;
    if (!g || g.pointer !== e.pointerId) return;
    if (!g.active && Math.abs(e.clientX - g.x) < 7) return;
    const el = e.currentTarget;
    if (!g.active) {
      g.active = true;
      el.setPointerCapture(e.pointerId);
      el.dataset.drag = 'true';
    }
    const value = Math.min(screens.length - 1, Math.max(0, (e.clientX - g.origin) / g.width - 0.5));
    g.index = Math.round(value);
    el.style.setProperty('--swipe', String(value));
  }
  function finish(e) {
    const g = gesture.current;
    if (!g || e.pointerId !== g.pointer) return;
    gesture.current = null;
    const el = e.currentTarget;
    el.style.removeProperty('--swipe');
    delete el.dataset.drag;
    if (g.active && e.type === 'pointerup') {
      suppressClick.current = true;
      navigate(screens[g.index][0]);
    }
  }
  return h(
    'nav',
    {
      className: 'tabbar',
      'aria-label': 'Разделы',
      style: { '--pos': screens.findIndex(([id]) => id === screen) },
      onPointerDown: begin,
      onPointerMove: slide,
      onPointerUp: finish,
      onPointerCancel: finish,
      onPointerLeave: (e) => {
        if (!gesture.current?.active) finish(e);
      },
      onClickCapture: (e) => {
        if (suppressClick.current && e.detail) {
          e.stopPropagation();
          suppressClick.current = false;
        }
      },
    },
    h('span', { className: 'lens', 'aria-hidden': true }),
    screens.map(([id, title, icon]) =>
      h(
        'button',
        {
          type: 'button',
          key: id,
          'aria-current': id === screen ? 'page' : undefined,
          'aria-label': id === 'settings' ? 'Настройки' : title,
          onClick: () => navigate(id),
        },
        h(Icon, { name: icon, size: 24 }),
        h('span', null, title),
      ),
    ),
  );
}
