import { createElement as h } from '../vendor/react-shim.js';
import { Icon } from './Icon.js?v=glass1';
import { Brand } from './Brand.js';
import { dayMonth, money, money2, urgency, whenLabel, CATEGORIES, periodLabel } from '../lib.js';

export function ScreenHead({ title, sub, actions }) {
  return h(
    'header',
    { className: 'screen-head' },
    h(
      'div',
      null,
      h('h1', { className: 'screen-title' }, title),
      sub && h('p', { className: 'screen-sub' }, sub),
    ),
    actions && h('div', { className: 'head-actions' }, actions),
  );
}

export function SubRow({ sub, onOpen, showWhen = true }) {
  const active = sub.status === 'active';
  const date = dayMonth(sub.next_charge_on);
  const dateText = Number(date.day) + ' ' + date.month;
  const relative = whenLabel(sub.daysLeft);
  const info =
    sub.status === 'paused'
      ? 'На паузе'
      : sub.status === 'cancelled'
        ? 'Отменена'
        : sub.trial
          ? 'Пробный период'
          : !sub.auto_renew
            ? 'Вручную'
            : 'Автопродление';
  const amount = Number.isInteger(sub.amount)
    ? money(sub.amount, sub.currency)
    : money2(sub.amount, sub.currency);
  const paid = sub.charged && sub.charged > sub.amount ? money2(sub.charged, sub.currency) : '';
  const period = periodLabel(sub.period, sub.period_days);
  const shortPeriod =
    {
      weekly: 'в неделю',
      yearly: 'в год',
      monthly: 'в месяц',
      quarterly: 'в квартал',
      halfyear: 'в полгода',
    }[sub.period] || period;
  const status = !active ? info : sub.daysLeft < 3 ? relative : dateText;
  const category = sub.category === 'ai' ? 'ИИ' : CATEGORIES[sub.category] || sub.vendor || '';
  return h(
    onOpen ? 'button' : 'div',
    {
      className: 'service-row',
      'data-status': sub.status,
      'data-urgency': active ? urgency(sub.daysLeft) : '',
      ...(onOpen
        ? {
            type: 'button',
            onClick: onOpen,
            'aria-label':
              'Открыть ' +
              sub.title +
              ', ' +
              info +
              ', ' +
              (active ? 'продление ' + sub.next_charge_on + ', ' : '') +
              amount +
              ' ' +
              period +
              (paid ? ', с комиссией ' + paid : ''),
          }
        : {}),
    },
    h(Brand, sub),
    h(
      'span',
      { className: 'service-main' },
      h('span', { className: 'service-title' }, sub.title),
      h(
        'span',
        { className: 'service-caption' },
        category,
        active && (sub.trial || !sub.auto_renew) && h('span', { className: 'sub-mode' }, ' · ', info),
      ),
      h(
        'span',
        { className: 'service-mobile' },

        status,
        active && (sub.trial || !sub.auto_renew) ? ' · ' + info : '',
      ),
    ),
    showWhen &&
      h(
        'span',
        { className: 'service-date' },
        h('span', null, active ? dateText : info),
        active && h('small', null, relative),
      ),
    h(
      'span',
      { className: 'service-money' },
      h('strong', null, amount),
      h(
        'small',
        { title: paid ? 'С учётом комиссии · ' + period : period },
        paid ? paid + ' итого' : shortPeriod,
      ),
    ),
    h(Icon, { name: 'right', size: 16 }),
  );
}

export function Stat({ label, value, note }) {
  return h(
    'div',
    null,
    h('div', { className: 'fact-label' }, label),
    h('div', { className: 'fact-value' }, value),
    note && h('div', { className: 'micro muted' }, note),
  );
}
export function EmptyState({ title, text, action }) {
  return h(
    'div',
    { className: 'empty' },
    h('p', { className: 'empty-title' }, title),
    h('p', null, text),
    action,
  );
}
export function CutIcon() {
  return h(Icon, { name: 'check', size: 10 });
}
