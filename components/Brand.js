import { createElement as h } from '../vendor/react-shim.js';
import { dateInitials } from '../lib.js';

// Only bundled assets. No titles or vendors are sent to a favicon service.
const brands = [
  [/apple\s*music|эпл\s*мьюзик/, 'applemusic', '#fff', 100],
  [/icloud|айклауд/, 'icloud', 'linear-gradient(#fff,#e6f4ff)', 84],
  [/google\s*ai|gemini|джемини/, 'gemini', 'white', 76],
  [/chat\s*gpt|openai|чатгпт/, 'openai', '#fff', 76],
  [/codex/, 'codex', '#fff', 78],
  [/claude|anthropic|клод/, 'claude', '#fff5e9', 81],
  [/github\s*copilot/, 'githubcopilot', '#f7f9ff', 80],
  [/midjourney/, 'midjourney', '#fff', 78],
  [/qcode/, 'qcode', '#d97556', 100],
  [/provod(?:\.ai)?/, 'provod', '#0066ff', 100],
  [/opencode/, 'opencode', 'linear-gradient(145deg,#39383b,#0d0e12)', 76, true],
  [/suno/, 'suno', 'linear-gradient(145deg,#ffcc53,#ff507d 50%,#9f47ec)', 72, true],
  [/cursor/, 'cursor', '#fff', 79],
  [/perplexity/, 'perplexity', '#f2fffc', 74],
  [/deepseek/, 'deepseek', '#fff', 84],
  [/\bgrok\b/, 'grok', '#101113', 74, true],
  [/spotify|спотиф/, 'spotify', '#101215', 80],
  [/netflix|нетфликс/, 'netflix', '#0d0c0d', 68],
  [/youtube|ютуб/, 'youtube', '#fff', 77],
  [/telegram|телеграм/, 'telegram', 'white', 100],
  [/кинопоиск|kinopoisk/, 'kinopoisk', 'linear-gradient(#ff9228,#f54b15)', 69],
  [
    /яндекс\s*(плюс|\+)|yandex\s*(plus|\+)/,
    'yandex',
    'linear-gradient(145deg,#ff7746,#ee4586 40%,#7050ff 75%,#1093ff)',
    78,
  ],
  [/notion/, 'notion', '#fff', 76],
  [/figma|фигма/, 'figma', '#1d1d23', 72],
  [/duolingo/, 'duolingo', '#57bf10', 72],
  [/google/, 'google', '#fff', 69],
];

export function Brand({ title, vendor, small }) {
  const name = String(title || '').toLowerCase();
  const found =
    brands.find(([pattern]) => pattern.test(name)) ||
    brands.find(([pattern]) => pattern.test(String(vendor || '').toLowerCase()));
  const hue = [...name].reduce((x, c) => (x * 31 + c.codePointAt(0)) % 360, 208);
  const [, id, background, width, invert] = found || [];
  return h(
    'span',
    {
      className: 'brand' + (small ? ' brand-small' : ''),
      'aria-hidden': true,
      style: {
        background:
          background || 'linear-gradient(135deg,hsl(' + hue + ',68%,53%),hsl(' + (hue + 36) + ',66%,33%))',
      },
    },
    id
      ? h('img', {
          alt: '',
          src: './assets/icons/' + id + '.svg',
          draggable: false,
          style: { width: width + '%', height: width + '%', filter: invert ? 'invert(1)' : undefined },
        })
      : dateInitials(title || '?').toUpperCase(),
  );
}
