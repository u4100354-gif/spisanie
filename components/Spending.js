import { createElement as h, useMemo, useRef, useEffect, useState } from '../vendor/react-shim.js';
import { Icon } from './Icon.js?v=glass1';
import { CATEGORIES, money, monthlyEquivalent, plural } from '../lib.js';
import { price, rub } from '../insights.js';
import { currentColor } from './Appearance.js?v=velvet2';

// Alternate richer and softer tonal steps from the single pigment so neighbouring
// slices remain legible in both dark and light themes without washing out to white.
function tone(hex, i, isLight) {
  const ratios = isLight
    ? [-0.14, 0.34, -0.34, 0.52, 0.12, -0.48, 0.42, -0.24, 0.24, -0.04, 0.6]
    : [0.16, 0.54, -0.18, 0.68, 0.36, -0.34, 0.6, 0.26, 0, 0.44, -0.24];
  const ratio = ratios[i % ratios.length];
  const target = ratio < 0 ? 12 : 255;
  return (
    '#' +
    hex
      .slice(1)
      .match(/../g)
      .map((pair) => {
        const channel = parseInt(pair, 16);
        return Math.round(channel + (target - channel) * Math.abs(ratio))
          .toString(16)
          .padStart(2, '0');
      })
      .join('')
  );
}
const tau = 2 * Math.PI;

// Shade just the annulus, once per data or theme change. Specular bands run around
// the circumference; short bevels preserve even very small slices.
function drawRing(canvas, parts, sum, isLight) {
  if (!canvas) return;
  const size = 520;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const pixels = ctx.createImageData(size, size);
  let at = 0;
  const emptyColor = isLight ? '#c2bec1' : '#58555c';
  const arcs = (sum ? parts : [{ value: 1, color: emptyColor }]).map((part) => {
    const start = at;
    at += (part.value / (sum || 1)) * tau;
    return {
      start,
      end: at,
      rgb: part.color
        .slice(1)
        .match(/../g)
        .map((pair) => parseInt(pair, 16)),
    };
  });
  const gloss = (d) => 1 / (1 + d * d);
  const glintScale = isLight ? 0.72 : 1;
  for (let i = 0; i < size * size; i++) {
    const x = (i % size) + 0.5 - size / 2,
      y = Math.floor(i / size) + 0.5 - size / 2;
    const radial = (Math.sqrt(x * x + y * y) - 226) / 30;
    if (Math.abs(radial) >= 1) continue;
    const a = (Math.atan2(x, -y) + tau) % tau;
    const arc = arcs.find((s) => s.end >= a) || arcs.at(-1);
    const len = arc.end - arc.start;
    const bevel = Math.min(0.045, len * 0.24);
    const endDist = Math.min(a - arc.start, arc.end - a);
    const cap = arcs.length === 1 ? 0 : Math.max(0, 1 - (endDist - Math.min(0.009, len * 0.18)) / bevel);
    const d = Math.sqrt(radial * radial + cap * cap);
    if (d > 1) continue;
    const top = 0.5 + 0.5 * Math.cos(a + 0.9);
    const tint = 0.91 + 0.14 * top - 0.23 * radial + 0.12 * Math.cos(3 * a) - 0.22 * d * d;
    const glint =
      ((0.14 + 0.48 * top) * gloss((d - 0.85) * 24) +
        0.22 * gloss((radial - 0.41) * 4) +
        0.54 * gloss((a - 5.52) * 13) +
        0.32 * gloss((a - 2.2) * 12) +
        0.2 * cap) *
      glintScale;
    const j = i * 4;
    for (let k = 0; k < 3; k++) {
      const light = arc.rgb[k] * tint;
      pixels.data[j + k] = light + (255 - light) * glint;
    }
    pixels.data[j + 3] = 255 * Math.min(1, (1 - d) * 16);
  }
  ctx.putImageData(pixels, 0, 0);
}

function breakdown(list, rates, pigment, isLight) {
  const active = list.filter((s) => s.status === 'active');
  const map = new Map();
  let sum = 0,
    missing = 0;
  for (const s of active) {
    const amount = rub(monthlyEquivalent(price(s), s.period, s.period_days), s.currency, rates);
    if (amount == null) {
      missing++;
      continue;
    }
    sum += amount;
    if (amount > 0) map.set(s.category, (map.get(s.category) || 0) + amount);
  }
  const parts = [...map]
    .sort((a, b) => b[1] - a[1])
    .map(([category, value], i) => ({
      title: CATEGORIES[category] || category,
      value,
      color: tone(pigment, i, isLight),
    }));
  return { parts, sum, count: active.length, missing };
}

export function Spending({ list, rates, onNavigate }) {
  const [expanded, setExpanded] = useState(false);
  const [year, setYear] = useState(false);
  const [selected, setSelected] = useState(null);
  const [appearance, setAppearance] = useState(() => ({
    pigment: currentColor()[1],
    isLight: document.documentElement.dataset.theme === 'light',
  }));
  const canvas = useRef(null);

  useEffect(() => {
    const sync = () =>
      setAppearance({
        pigment: currentColor()[1],
        isLight: document.documentElement.dataset.theme === 'light',
      });
    window.addEventListener('spisanie:appearance', sync);
    return () => window.removeEventListener('spisanie:appearance', sync);
  }, []);

  const { parts, sum, count, missing } = useMemo(
    () => breakdown(list, rates, appearance.pigment, appearance.isLight),
    [list, rates, appearance.pigment, appearance.isLight],
  );
  useEffect(() => {
    drawRing(canvas.current, parts, sum, appearance.isLight);
    setSelected(null);
  }, [parts, sum, appearance.isLight]);
  const amount = money((selected?.value ?? sum) * (year ? 12 : 1));
  const label = year ? 'За год' : 'В месяц';
  return h(
    'aside',
    { className: 'glass spending', 'aria-label': 'Расходы по выборке', 'data-expanded': expanded },
    h(
      'div',
      { className: 'spread spend-head' },
      h('h2', { className: 'panel-title' }, 'Расходы'),
      h(
        'div',
        { className: 'segments', role: 'group', 'aria-label': 'Период расчёта' },
        [false, true].map((y) =>
          h(
            'button',
            { type: 'button', key: String(y), 'aria-pressed': year === y, onClick: () => setYear(y) },
            y ? 'Год' : 'Месяц',
          ),
        ),
      ),
    ),
    h(
      'div',
      { className: 'spend-core' },
      h(
        'div',
        { className: 'ring' },
        h('canvas', { ref: canvas, width: 520, height: 520, 'aria-hidden': true }),
        h(
          'div',
          { className: 'ring-center' },
          h(
            'span',
            { className: 'ring-desktop' },
            h('strong', { key: amount, className: amount.length > 9 ? 'compact' : '' }, amount),
            h('small', null, selected?.title || label.toLowerCase()),
          ),
          h(
            'span',
            { className: 'ring-mobile' },
            h('strong', null, count),
            h('small', null, plural(count, 'активная', 'активные', 'активных')),
          ),
        ),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'mobile-total',
          onClick: () => setExpanded(!expanded),
          'aria-expanded': expanded,
        },
        h('span', null, 'Расходы в месяц', h(Icon, { name: 'down', size: 15 })),
        h('strong', { key: sum, className: money(sum).length > 9 ? 'compact' : '' }, money(sum)),
        h('small', null, money(sum * 12), ' в год'),
      ),
    ),
    missing > 0 && h('p', { className: 'micro muted' }, 'Без курса · ', missing),
    h(
      'div',
      { className: 'breakdown' },
      h(
        'div',
        { className: 'legend' },
        parts.map((part) =>
          h(
            'button',
            {
              type: 'button',
              key: part.title,
              className: 'legend-row',
              'aria-pressed': selected?.title === part.title,
              onMouseEnter: () => setSelected(part),
              onMouseLeave: () => setSelected(null),
              onFocus: () => setSelected(part),
              onBlur: () => setSelected(null),
              onClick: () => setSelected((cur) => (cur?.title === part.title ? null : part)),
            },
            h('i', { style: { background: part.color }, 'aria-hidden': true }),
            h('span', null, part.title),
            h('small', null, part.value / sum < 0.01 ? '<1%' : Math.round((part.value / sum) * 100) + '%'),
            h('strong', null, money(part.value * (year ? 12 : 1))),
          ),
        ),
      ),
      h(
        'button',
        { type: 'button', className: 'detail-link', onClick: () => onNavigate('money') },
        'Все траты',
        h(Icon, { name: 'right', size: 14 }),
      ),
    ),
  );
}
