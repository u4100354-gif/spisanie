import { Spending } from '../components/Spending.js?v=velvet2';
import { rub, price } from '../insights.js';
import { jsx as _jsx } from '../vendor/react-jsx-runtime.js';
import { createElement as h, Fragment, useMemo, useRef, useState } from '../vendor/react-shim.js';
import { ScreenHead, SubRow, EmptyState } from '../components/Parts.js?v=glass1';
import { SubscriptionSheet } from '../components/SubscriptionSheet.js?v=velvet2';
import { Icon } from '../components/Icon.js?v=glass1';
import { CATEGORIES, monthlyEquivalent } from '../lib.js';
const FILTERS = [
  { id: 'all', label: 'Все' },
  { id: 'active', label: 'Активные' },
  { id: 'paused', label: 'На паузе' },
  { id: 'cancelled', label: 'Отменённые' },
  { id: 'trial', label: 'Пробные' },
  { id: 'fx', label: 'В валюте' },
];
export function Subscriptions({ state, actions, notify, onNavigate }) {
  const search = useRef(null);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('date');
  const [openId, setOpenId] = useState(null);
  const [adding, setAdding] = useState(false);
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    let items = state.subs.filter((sub) => {
      if (filter === 'trial' && (!sub.trial || sub.status === 'cancelled')) return false;
      if (filter === 'active' && sub.status !== 'active') return false;
      if (filter === 'fx' && sub.currency === 'RUB') return false;
      if (filter === 'paused' && sub.status !== 'paused') return false;
      if (filter === 'cancelled' && sub.status !== 'cancelled') return false;
      if (!q) return true;
      return `${sub.title} ${sub.vendor ?? ''} ${CATEGORIES[sub.category] ?? ''}`.toLowerCase().includes(q);
    });
    items = [...items].sort((a, b) => {
      if (sort === 'amount') {
        const cost = (s) =>
          rub(monthlyEquivalent(price(s), s.period, s.period_days), s.currency, state.settings.rates) ?? -1;
        return cost(b) - cost(a);
      }
      if (sort === 'title') return a.title.localeCompare(b.title, 'ru');
      return a.daysLeft - b.daysLeft;
    });
    return items;
  }, [state.subs, state.settings.rates, filter, query, sort]);
  const editing = state.subs.find((s) => s.id === openId);
  const add = () => setAdding(true);
  const reset = () => {
    setFilter('all');
    setQuery('');
    search.current?.focus();
  };
  return h(
    Fragment,
    null,
    h(ScreenHead, {
      title: h(
        Fragment,
        null,
        'Подписки',
        h('span', { className: 'result-count', 'aria-live': 'polite' }, list.length),
      ),
      actions: h(
        'button',
        { type: 'button', className: 'btn btn-primary create', onClick: add, 'aria-label': 'Добавить подписку' },
        h(Icon, { name: 'plus', size: 21 }),
        h('span', null, 'Добавить', h('span', { className: 'wide-text' }, ' подписку')),
      ),
    }),
    h(
      'div',
      { className: 'library' },
      h(
        'section',
        { className: 'glass library-list', 'aria-label': 'Список подписок' },
        h(
          'div',
          { className: 'tools' },
          h(
            'div',
            { className: 'finder' },
            h(Icon, { name: 'search', size: 20 }),
            h('input', {
              ref: search,
              type: 'search',
              value: query,
              placeholder: 'Поиск подписок',
              'aria-label': 'Поиск по подпискам',
              onChange: (e) => setQuery(e.target.value),
              onKeyDown: (e) => {
                if (e.key === 'Escape') setQuery('');
              },
            }),
            query &&
              h(
                'button',
                {
                  type: 'button',
                  'aria-label': 'Очистить поиск',
                  onClick: () => {
                    setQuery('');
                    search.current.focus();
                  },
                },
                h(Icon, { name: 'close', size: 18 }),
              ),
          ),
          h(
            'label',
            { className: 'ordering' },
            h(Icon, { name: 'sort', size: 19 }),
            h('span', null, { date: 'По дате', amount: 'По сумме', title: 'По названию' }[sort]),
            h(
              'select',
              { value: sort, 'aria-label': 'Сортировка', onChange: (e) => setSort(e.target.value) },
              h('option', { value: 'date' }, 'По дате'),
              h('option', { value: 'amount' }, 'По сумме'),
              h('option', { value: 'title' }, 'По названию'),
            ),
          ),
        ),
        h(
          'div',
          { className: 'service-filters', role: 'group', 'aria-label': 'Фильтр по состоянию' },
          FILTERS.map((item) =>
            h(
              'button',
              {
                type: 'button',
                key: item.id,
                'aria-pressed': filter === item.id,
                onClick: (e) => {
                  setFilter(item.id);
                  const el = e.currentTarget,
                    line = el.parentElement;
                  const a = el.getBoundingClientRect(),
                    b = line.getBoundingClientRect();
                  if (a.left < b.left + 10 || a.right > b.right - 10)
                    line.scrollBy({
                      left: a.left - b.left - (b.width - a.width) / 2,
                      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
                    });
                },
              },
              item.label,
            ),
          ),
        ),
        list.length
          ? h(
              'div',
              { className: 'service-list', key: filter },
              list.map((sub) => h(SubRow, { key: sub.id, sub, onOpen: () => setOpenId(sub.id) })),
            )
          : state.subs.length
            ? h(EmptyState, {
                title: 'Ничего не нашлось',
                text: 'Измените запрос или выберите другой фильтр.',
                action: h('button', { type: 'button', className: 'btn btn-sm', onClick: reset }, 'Сбросить фильтры'),
              })
            : h(EmptyState, {
                title: 'Здесь будут ваши подписки',
                text: 'Добавьте сервис, стоимость и дату продления.',
                action: h('button', { type: 'button', className: 'btn btn-sm btn-primary', onClick: add }, 'Добавить первую подписку'),
              }),
      ),
      h(Spending, { list, rates: state.settings.rates, onNavigate }),
    ),
    editing
      ? _jsx(SubscriptionSheet, {
          sub: editing,
          accounts: state.accounts,
          rates: state.settings.rates,
          defaultRemindDays: state.settings.defaultRemindDays,
          onClose: () => setOpenId(null),
          onSave: async (body) => {
            await actions.update(editing.id, body);
            setOpenId(null);
            notify('Подписка обновлена');
          },
          onDelete: async () => {
            await actions.remove(editing.id);
            setOpenId(null);
            notify('Подписка удалена');
          },
          onAction: async (kind, status) => {
            await actions.action(editing.id, kind, status);
            notify('Статус обновлён');
          },
        })
      : null,
    adding
      ? _jsx(SubscriptionSheet, {
          accounts: state.accounts,
          rates: state.settings.rates,
          defaultRemindDays: state.settings.defaultRemindDays,
          onClose: () => setAdding(false),
          onSave: async (body) => {
            await actions.create(body);
            setAdding(false);
            notify('Подписка добавлена');
          },
        })
      : null,
  );
}
