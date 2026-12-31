import { Brand } from './Brand.js';
import { createElement as h, useMemo, useState } from '../vendor/react-shim.js';
import { MONTHS_SHORT, addDays, money, money2, periodLabel, longDate } from '../lib.js';
import { forecastCSV, aiCosts, forecast, ledger, paidHistory, total } from '../insights.js';

const statuses = { paid: 'Оплачено', expected: 'Не подтверждено', skipped: 'Пропущено', refunded: 'Возврат' };
const fmt = (n, currency) => (Number.isInteger(n) ? money(n, currency) : money2(n, currency));
const sumText = ({ amount, missing }) =>
  fmt(amount) + (missing ? ' · без курса для ' + missing + ' поз.' : '');
const monthName = (key) => MONTHS_SHORT[Number(key.slice(5)) - 1] + ' ' + key.slice(0, 4);
const note = (text) => h('p', { className: 'micro muted' }, text);
const label = (id, name, extra) =>
  h('div', { className: 'panel-head' }, h('h2', { id, className: 'panel-title' }, name), extra);
const dateLabel = (iso) =>
  h(
    'time',
    { className: 'row-day', dateTime: iso, title: longDate(iso) },
    iso.slice(-2),
    h('small', null, MONTHS_SHORT[Number(iso.slice(5, 7)) - 1]),
  );
const description = (title, detail) =>
  h(
    'span',
    { className: 'row-main' },
    h('span', { className: 'row-title' }, title),
    h('span', { className: 'row-meta' }, detail),
  );
const figure = (value, detail) =>
  h(
    'span',
    { className: 'row-side' },
    h('span', { className: 'row-amount' }, value),
    detail && h('span', { className: 'row-meta' }, detail),
  );

function List({ items, render, empty }) {
  const [limit, setLimit] = useState(10);
  if (!items.length) return note(empty);
  return h(
    'div',
    { className: 'stack-tight' },
    h('div', { className: 'rows' }, items.slice(0, limit).map(render)),
    items.length > limit &&
      h(
        'button',
        { type: 'button', className: 'btn btn-sm', onClick: () => setLimit((n) => n + 20) },
        'Показать ещё · осталось ' + (items.length - limit),
      ),
  );
}

export function History({ state }) {
  const [month, setMonth] = useState('');
  const [status, setStatus] = useState('');
  const rates = state.settings.rates;
  const rows = useMemo(() => ledger(state.charges, rates), [state.charges, rates]);
  const history = useMemo(() => paidHistory(rows, state.meta.today), [rows, state.meta.today]);
  const months = [
    ...new Set([...rows.map((c) => c.paid_on.slice(0, 7)), ...history.months.map((m) => m.key)]),
  ]
    .sort()
    .reverse();
  const max = Math.max(1, ...history.months.map((m) => m.amount));
  const shown = rows.filter((c) => c.paid_on.startsWith(month) && (!status || c.status === status));
  const subtotal = total(shown.filter((c) => c.status === 'paid'));
  return h(
    'section',
    { className: 'insights stack', 'aria-labelledby': 'history-title' },
    label('history-title', 'История списаний', note('Оплачено за всё время · ' + sumText(history))),
    h(
      'div',
      null,
      note('Выберите месяц на графике оплат.'),
      h(
        'div',
        { className: 'bars', role: 'group', 'aria-label': 'Оплаты по месяцам' },
        history.months.map((m) => {
          const text = monthName(m.key) + ' · ' + sumText(m);
          return h(
            'button',
            {
              type: 'button',
              key: m.key,
              className: 'bar-col',
              title: text,
              'aria-label': text,
              'aria-pressed': month === m.key,
              'data-current': (month || state.meta.today.slice(0, 7)) === m.key,
              'data-empty': m.amount === 0 ? 'true' : undefined,
              onClick: () => {
                setMonth(m.key === month ? '' : m.key);
                setStatus('');
              },
            },
            h('span', {
              className: 'bar',
              style: { height: m.amount > 0 ? Math.max(4, (m.amount / max) * 100) + '%' : '3px' },
            }),
            h('span', { className: 'bar-label' }, monthName(m.key).slice(0, 3)),
          );
        }),
      ),
    ),
    h(
      'div',
      { className: 'filters' },
      h(
        'select',
        {
          className: 'select',
          'aria-label': 'Месяц операций',
          value: month,
          onChange: (e) => setMonth(e.target.value),
        },
        h('option', { value: '' }, 'Все месяцы'),
        months.map((k) => h('option', { value: k, key: k }, monthName(k))),
      ),
      h(
        'select',
        {
          className: 'select',
          'aria-label': 'Статус операции',
          value: status,
          onChange: (e) => setStatus(e.target.value),
        },
        h('option', { value: '' }, 'Все операции'),
        Object.entries(statuses)
          .filter(([k]) => k !== 'refunded' || rows.some((c) => c.status === k))
          .map(([k, v]) => h('option', { key: k, value: k }, v)),
      ),
    ),
    h(
      'p',
      { className: 'small', 'aria-live': 'polite' },
      'Операций · ' +
        shown.length +
        (status && status !== 'paid' ? ' · в расходы не входят' : '   /   Оплачено · ' + sumText(subtotal)),
    ),
    h(List, {
      key: month + status,
      items: shown,
      empty: rows.length
        ? 'За этот период таких операций нет.'
        : 'Отметьте оплату в карточке подписки, чтобы добавить её в историю.',
      render: (c) =>
        h(
          'div',
          { className: 'row', key: c.id },
          dateLabel(c.paid_on),
          h(Brand, { title: c.title, small: true }),
          description(c.title, c.paid_on.slice(0, 4) + ' · ' + (statuses[c.status] || 'Не подтверждено')),
          figure(
            fmt(c.amount, c.currency),
            c.currency !== 'RUB' && (c.rub == null ? 'Нет курса' : '≈ ' + fmt(c.rub)),
          ),
        ),
    }),
    note(
      'В истории указаны суммы из реестра. Рублёвый эквивалент валютных платежей рассчитан по текущим курсам из настроек.',
    ),
  );
}

export function Providers({ state }) {
  const result = aiCosts(state.subs, state.settings.rates);
  const max = Math.max(1, ...result.rows.map((s) => s.rub ?? 0));
  return h(
    'section',
    { className: 'insights stack-tight', 'aria-labelledby': 'providers-title' },
    label('providers-title', 'ИИ-провайдеры', note('Активные · ' + sumText(result) + ' в месяц')),
    result.rows.length > 0
      ? h(
          'div',
          { className: 'rows' },
          result.rows.map((s) =>
            h(
              'div',
              { key: s.id, className: 'row ai-row', 'data-status': s.status },
              h(Brand, { title: s.title, small: true }),
              description(
                s.title,
                (s.status === 'paused' ? 'Пауза · ' : '') +
                  fmt(s.amount, s.currency) +
                  ' ' +
                  periodLabel(s.period, s.period_days),
              ),
              h(
                'span',
                { className: 'cat-track', 'aria-hidden': true },
                h('span', {
                  className: 'cat-fill',
                  style: { width: s.rub != null ? (s.rub / max) * 100 + '%' : '0%' },
                }),
              ),
              figure(
                s.rub == null ? fmt(s.monthly, s.currency) : fmt(s.rub),
                s.rub == null ? 'в месяц · нет курса' : 'в месяц',
              ),
            ),
          ),
        )
      : note('ИИ-подписок пока не найдено.'),
    note(
      'Тарифы приведены к месяцу с учётом суммы с карты и текущих курсов. Паузы исключены из итога. Для других сервисов выберите категорию «ИИ» в карточке.',
    ),
  );
}

function downloadForecast(rows, today) {
  const blob = new Blob([forecastCSV(rows)], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'forecast-' + today + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function Forecast({ state }) {
  const [days, setDays] = useState(30);
  const today = state.meta.today;
  const end = addDays(today, days - 1);
  const rows = forecast(state.subs, today, end, state.settings.rates);
  const auto = total(rows.filter((r) => !r.manual));
  const manual = total(rows.filter((r) => r.manual));
  return h(
    'section',
    { className: 'insights stack-tight', 'aria-labelledby': 'cal-list' },
    label(
      'cal-list',
      'Прогноз списаний',
      h(
        'div',
        { className: 'filters', role: 'group', 'aria-label': 'Срок прогноза' },
        [7, 14, 30].map((n) =>
          h(
            'button',
            {
              key: n,
              type: 'button',
              className: 'filter',
              'aria-pressed': n === days,
              onClick: () => setDays(n),
            },
            n + ' дней',
          ),
        ),
      ),
    ),
    h(
      'div',
      { className: 'spread' },
      note('По ' + longDate(end) + ' включительно · по текущим курсам'),
      rows.length > 0 &&
        h(
          'button',
          { type: 'button', className: 'panel-link', onClick: () => downloadForecast(rows, today) },
          'Скачать CSV',
        ),
    ),
    h(
      'div',
      { className: 'forecast-totals', 'aria-live': 'polite' },
      figure(sumText(auto), 'Автопродления'),
      figure(sumText(manual), 'Вручную'),
    ),
    h(List, {
      key: days,
      items: rows,
      empty: 'В этот период продлений нет.',
      render: (r) =>
        h(
          'div',
          { key: r.id + '-' + r.date, className: 'row' },
          dateLabel(r.date),
          h(Brand, { title: r.title, small: true }),
          description(
            r.title,
            (r.manual ? 'Вручную' : 'Автопродление') + (r.trial ? ' · пробный период' : ''),
          ),
          figure(
            fmt(r.amount, r.currency),
            r.currency !== 'RUB' && (r.rub == null ? 'Нет курса' : '≈ ' + fmt(r.rub)),
          ),
        ),
    }),
  );
}
