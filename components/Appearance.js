import { createElement as h, useState } from '../vendor/react-shim.js';
import { Icon } from './Icon.js?v=glass1';

// The same base pigment drives the wallpaper, controls and spending chart.
// Nothing in these device preferences is part of the subscription registry.
const colors = [
  ['Бургунди', '#a01d43'],
  ['Терракота', '#ce4d25'],
  ['Персик', '#ef8960'],
  ['Янтарь', '#d38a0b'],
  ['Лайм', '#94b925'],
  ['Шалфей', '#75916b'],
  ['Нефрит', '#09875c'],
  ['Бирюза', '#01979c'],
  ['Лёд', '#149be7'],
  ['Кобальт', '#3453d2'],
  ['Лаванда', '#9475e8'],
  ['Слива', '#853d9d'],
  ['Сакура', '#dc6497'],
  ['Мокко', '#98684e'],
  ['Сталь', '#5b7390'],
  ['Графит', '#777779'],
];
const themes = [
  ['light', 'Светлая'],
  ['dark', 'Тёмная'],
  ['system', 'Системная'],
];

export function currentColor() {
  const saved = document.documentElement.style.getPropertyValue('--pigment').trim();
  return colors.find(([, hex]) => hex === saved) || colors[0];
}

export function applyTheme(pref) {
  const dark =
    pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#111113' : '#f6f5f3');
}

export function Appearance() {
  const root = document.documentElement;
  const [theme, setTheme] = useState(() => localStorage.getItem('spisanie-theme') || 'dark');
  const [selected, setSelected] = useState(currentColor);
  const [opaque, setOpaque] = useState(() => root.dataset.dock === 'solid');

  function chooseTheme(id) {
    setTheme(id);
    applyTheme(id);
    localStorage.setItem('spisanie-theme', id);
  }
  function chooseColor(color) {
    setSelected(color);
    root.style.setProperty('--pigment', color[1]);
    localStorage.setItem('spisanie-accent', color[1]);
  }
  function toggleDock() {
    const next = opaque ? 'clear' : 'solid';
    setOpaque(!opaque);
    root.dataset.dock = next;
    localStorage.setItem('spisanie-dock', next);
  }

  return h(
    'section',
    { className: 'glass appearance', 'aria-labelledby': 'theme-title' },
    h(
      'div',
      { className: 'appearance-head' },
      h('h2', { id: 'theme-title', className: 'panel-title' }, 'Оформление'),
      h(
        'div',
        { className: 'segments', role: 'group', 'aria-label': 'Тема' },
        themes.map(([id, name]) =>
          h(
            'button',
            {
              type: 'button',
              key: id,
              'aria-pressed': theme === id,
              onClick: () => chooseTheme(id),
            },
            name,
          ),
        ),
      ),
    ),
    h(
      'div',
      { className: 'swatches', role: 'group', 'aria-label': 'Палитра' },
      colors.map((color) =>
        h(
          'button',
          {
            key: color[1],
            type: 'button',
            'aria-pressed': color === selected,
            onClick: () => chooseColor(color),
          },
          h(
            'span',
            { className: 'swatch', style: { '--sample': color[1] }, 'aria-hidden': true },
            color === selected &&
              h('span', { className: 'sample-check' }, h(Icon, { name: 'check', size: 15 })),
          ),
          color[0],
        ),
      ),
    ),
    h(
      'label',
      { className: 'switch dock-option' },
      'Прозрачный Dock',
      h('input', { type: 'checkbox', checked: !opaque, onChange: toggleDock }),
      h('span', { className: 'track', 'aria-hidden': true }),
    ),
    h('p', { className: 'small muted' }, 'Оформление сохраняется на этом устройстве.'),
  );
}
