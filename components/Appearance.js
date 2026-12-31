import { createElement as h, useEffect, useState } from '../vendor/react-shim.js';
import { Icon } from './Icon.js?v=glass1';

// The same base pigment drives the wallpaper, controls and spending chart.
// Nothing in these device preferences is part of the subscription registry.
export const PALETTES = [
  ['Бургунди', '#a01d43'],
  ['Терракота', '#c24124'],
  ['Персик', '#f09b63'],
  ['Янтарь', '#d4900c'],
  ['Лайм', '#7fb31c'],
  ['Шалфей', '#6b8c67'],
  ['Нефрит', '#0a8a5f'],
  ['Бирюза', '#0096a0'],
  ['Лёд', '#2596e8'],
  ['Кобальт', '#3854d6'],
  ['Лаванда', '#8d72e8'],
  ['Слива', '#8b369c'],
  ['Сакура', '#e472a7'],
  ['Мокко', '#8c5e42'],
  ['Сталь', '#536e8c'],
  ['Графит', '#74747a'],
];

const themes = [
  ['light', 'Светлая'],
  ['dark', 'Тёмная'],
  ['system', 'Системная'],
];

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

function hexToRgb(hex) {
  const clean = /^#[0-9a-f]{6}$/i.test(hex || '') ? hex : PALETTES[0][1];
  return [
    parseInt(clean.slice(1, 3), 16),
    parseInt(clean.slice(3, 5), 16),
    parseInt(clean.slice(5, 7), 16),
  ];
}

function rgbToHex([r, g, b]) {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  );
}

function mixRgb(a, b, ratio) {
  return [
    a[0] + (b[0] - a[0]) * ratio,
    a[1] + (b[1] - a[1]) * ratio,
    a[2] + (b[2] - a[2]) * ratio,
  ];
}

function luminance([r, g, b]) {
  const lin = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(rgbA, rgbB) {
  const l1 = luminance(rgbA);
  const l2 = luminance(rgbB);
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

// Calibrate action fill and dark/light text accents from the chosen pigment so
// every single palette meets WCAG AA contrast without losing its hue character.
function ensureContrast(baseRgb, targetBg, minRatio, toward) {
  if (contrastRatio(baseRgb, targetBg) >= minRatio) return baseRgb;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    if (contrastRatio(mixRgb(baseRgb, toward, mid), targetBg) >= minRatio) hi = mid;
    else lo = mid;
  }
  return mixRgb(baseRgb, toward, hi);
}

export function derivePaletteTokens(hex) {
  const base = hexToRgb(hex);
  const white = [255, 255, 255];
  const darkInk = [18, 14, 17];
  const darkGlass = [26, 24, 29];
  const lightGlass = [248, 246, 244];

  // Primary action buttons carry white text in both themes -> enforce >= 4.8:1 vs white.
  const actionStart = mixRgb(base, darkInk, 0.16);
  const action = ensureContrast(actionStart, white, 4.85, darkInk);

  // Dark-mode accent text/icons over dark glass -> enforce >= 5.6:1 vs darkGlass.
  const darkAccentStart = mixRgb(base, white, 0.42);
  const accentDark = ensureContrast(darkAccentStart, darkGlass, 5.6, white);

  // Light-mode accent text/icons over light glass -> enforce >= 5.2:1 vs lightGlass.
  const lightAccentStart = mixRgb(base, darkInk, 0.28);
  const accentLight = ensureContrast(lightAccentStart, lightGlass, 5.2, darkInk);

  // Soft bright pearl pill for selected filters in dark mode (dark text on pearl -> >= 8:1).
  const pearlStart = mixRgb(base, white, 0.78);
  const pearl = ensureContrast(pearlStart, darkInk, 8.5, white);

  return {
    action: rgbToHex(action),
    accentDark: rgbToHex(accentDark),
    accentLight: rgbToHex(accentLight),
    pearl: rgbToHex(pearl),
  };
}

export function currentColor() {
  const saved =
    document.documentElement.style.getPropertyValue('--pigment').trim() ||
    readStorage('spisanie-accent') ||
    '';
  const match = PALETTES.find(([, hex]) => hex.toLowerCase() === saved.toLowerCase());
  if (match) return match;
  if (/^#[0-9a-f]{6}$/i.test(saved)) return ['Пользовательский', saved.toLowerCase()];
  return PALETTES[0];
}

function emitAppearance() {
  window.dispatchEvent(new CustomEvent('spisanie:appearance'));
}

export function applyPalette(hex) {
  const valid = /^#[0-9a-f]{6}$/i.test(hex || '') ? hex.toLowerCase() : PALETTES[0][1];
  const root = document.documentElement;
  const tokens = derivePaletteTokens(valid);
  root.style.setProperty('--pigment', valid);
  root.style.setProperty('--action', tokens.action);
  root.style.setProperty('--accent-dark', tokens.accentDark);
  root.style.setProperty('--accent-light', tokens.accentLight);
  root.style.setProperty('--pearl', tokens.pearl);
  emitAppearance();
}

export function applyTheme(pref) {
  const choice = pref === 'light' || pref === 'dark' || pref === 'system' ? pref : 'dark';
  const dark =
    choice === 'dark' || (choice === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#101013' : '#f6f5f3');
  emitAppearance();
}

export function readThemePref() {
  const saved = readStorage('spisanie-theme');
  return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'dark';
}

export function Appearance() {
  const root = document.documentElement;
  const [theme, setTheme] = useState(readThemePref);
  const [selected, setSelected] = useState(currentColor);
  const [opaque, setOpaque] = useState(() => root.dataset.dock === 'solid');

  useEffect(() => {
    const sync = () => setSelected(currentColor());
    window.addEventListener('spisanie:appearance', sync);
    return () => window.removeEventListener('spisanie:appearance', sync);
  }, []);

  function chooseTheme(id) {
    setTheme(id);
    applyTheme(id);
    writeStorage('spisanie-theme', id);
  }
  function chooseColor(color) {
    setSelected(color);
    applyPalette(color[1]);
    writeStorage('spisanie-accent', color[1]);
  }
  function toggleDock() {
    const next = opaque ? 'clear' : 'solid';
    setOpaque(!opaque);
    root.dataset.dock = next;
    writeStorage('spisanie-dock', next);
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
      PALETTES.map((color) => {
        const isSelected = color[1] === selected[1];
        return h(
          'button',
          {
            key: color[1],
            type: 'button',
            'aria-pressed': isSelected,
            onClick: () => chooseColor(color),
          },
          h(
            'span',
            { className: 'swatch', style: { '--sample': color[1] }, 'aria-hidden': true },
            isSelected &&
              h('span', { className: 'sample-check' }, h(Icon, { name: 'check', size: 15 })),
          ),
          color[0],
        );
      }),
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
