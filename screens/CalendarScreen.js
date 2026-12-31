import { Brand } from '../components/Brand.js';
import { Forecast } from '../components/Insights.js?v=velvet2';
import { forecast, total } from '../insights.js';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from '../vendor/react-jsx-runtime.js';
import { useMemo, useState } from '../vendor/react-shim.js';
import { ScreenHead } from '../components/Parts.js?v=glass1';
import { Icon } from '../components/Icon.js?v=glass1';
import { MONTHS_GEN, WEEKDAYS, money, money2, toISO, whenLabel, diffDays } from '../lib.js';
import { downloadIcs } from '../ics.js';
const fmt = (n, currency) => (Number.isInteger(n) ? money(n, currency) : money2(n, currency));
export function CalendarScreen({ state, notify }) {
  const [cursor, setCursor] = useState(() => {
    const [y, m] = state.meta.today.split('-').map(Number);
    return { year: y, month: m - 1 };
  });
  const cells = useMemo(() => {
    const first = new Date(cursor.year, cursor.month, 1, 12);
    const startOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(cursor.year, cursor.month + 1, 0, 12).getDate();
    const total = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    const list = [];
    for (let i = 0; i < total; i += 1) {
      const d = new Date(cursor.year, cursor.month, 1 - startOffset + i, 12);
      list.push({ iso: toISO(d), inMonth: d.getMonth() === cursor.month });
    }
    return list;
  }, [cursor]);
  const start = cells[0].iso;
  const through = cells[cells.length - 1].iso;
  const events = useMemo(
    () => forecast(state.subs, start, through, state.settings.rates),
    [state.subs, state.settings.rates, start, through],
  );
  const byDay = new Map();
  for (const event of events) {
    if (!byDay.has(event.date)) byDay.set(event.date, []);
    byDay.get(event.date).push(event);
  }
  const key = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}`;
  const monthEvents = events.filter((e) => e.date.startsWith(key));
  const auto = total(monthEvents.filter((e) => !e.manual));
  const manual = total(monthEvents.filter((e) => e.manual));
  const summary = [
    new Intl.DateTimeFormat('ru-RU', { month: 'long' })
      .format(new Date(cursor.year, cursor.month, 1))
      .replace(/^./, (c) => c.toUpperCase()) +
      ' ' +
      cursor.year,
    'автопродления ' + money(auto.amount).replaceAll(' ', '\u00a0'),
    'вручную ' + money(manual.amount).replaceAll(' ', '\u00a0'),
    auto.missing || manual.missing ? 'часть сумм без курса' : '',
  ]
    .filter(Boolean)
    .join(' · ');
  const eventLabel = (sub, days) =>
    [
      sub.title,
      fmt(sub.amount, sub.currency),
      sub.manual ? 'вручную' : 'автопродление',
      whenLabel(days),
    ].join(' · ');
  const hasManual = events.some((e) => e.manual);
  const shift = (delta) => {
    setCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1, 12);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };
  return _jsxs(_Fragment, {
    children: [
      _jsx(ScreenHead, {
        title: 'Календарь',
        sub: summary,
        actions: _jsxs('div', {
          className: 'inline',
          children: [
            _jsx('button', {
              type: 'button',
              className: 'icon-btn',
              onClick: () => shift(-1),
              'aria-label': 'Предыдущий месяц',
              children: _jsx(Icon, { name: 'left', size: 18 }),
            }),
            _jsx('button', {
              type: 'button',
              className: 'btn btn-sm',
              onClick: () => {
                const [y, m] = state.meta.today.split('-').map(Number);
                setCursor({ year: y, month: m - 1 });
              },
              children: 'Сегодня',
            }),
            _jsx('button', {
              type: 'button',
              className: 'icon-btn',
              onClick: () => shift(1),
              'aria-label': 'Следующий месяц',
              children: _jsx(Icon, { name: 'right', size: 18 }),
            }),
            _jsxs('button', {
              type: 'button',
              className: 'btn btn-primary btn-sm',
              onClick: () => {
                const count = downloadIcs(state.subs, state.settings.defaultRemindDays);
                if (count > 0)
                  notify(`Экспортировано событий: ${count}. Откройте файл, чтобы добавить в календарь.`);
                else notify('Нет активных подписок для экспорта', 'bad');
              },
              children: [_jsx(Icon, { name: 'download', size: 13 }), 'В календарь (.ics)'],
            }),
          ],
        }),
      }),
      _jsxs('div', {
        className: 'cal',
        role: 'grid',
        'aria-label': `Списания на ${MONTHS_GEN[cursor.month]} ${cursor.year}`,
        children: [
          WEEKDAYS.map((day) =>
            _jsx('div', { className: 'cal-week', role: 'columnheader', children: day }, day),
          ),
          cells.map((cell) => {
            const items = byDay.get(cell.iso) || [];
            const days = diffDays(state.meta.today, cell.iso);
            return _jsxs(
              'div',
              {
                className: 'cal-cell',
                'data-today': cell.iso === state.meta.today,
                'data-muted': !cell.inMonth,
                role: 'gridcell',
                children: [
                  _jsx('span', { className: 'cal-date', children: Number(cell.iso.slice(8, 10)) }),
                  items.map((sub) =>
                    _jsxs(
                      'button',
                      {
                        type: 'button',
                        className: 'cal-item',
                        'data-manual': sub.manual,
                        onClick: () => notify(eventLabel(sub, days)),
                        title: eventLabel(sub, days),
                        'aria-label': eventLabel(sub, days),
                        children: [
                          _jsx(Brand, { title: sub.title, small: true }),
                          _jsx('span', { className: 'event-title', children: sub.title }),
                          _jsx('span', {
                            className: 'event-amount',
                            children: fmt(sub.amount, sub.currency),
                          }),
                        ],
                      },
                      sub.id,
                    ),
                  ),
                ],
              },
              cell.iso,
            );
          }),
        ],
      }),
      hasManual &&
        _jsx('p', {
          className: 'micro muted cal-legend',
          children: 'Пунктирная рамка — ручное продление. Нажмите на иконку, чтобы увидеть детали.',
        }),
      _jsx(Forecast, { state }),
    ],
  });
}
