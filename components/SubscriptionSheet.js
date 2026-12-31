import { Brand } from './Brand.js';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from '../vendor/react-jsx-runtime.js';
import { useEffect, useRef, useState } from '../vendor/react-shim.js';
import {
  CURRENCIES,
  PERIOD_OPTIONS,
  CATEGORIES,
  money,
  monthlyEquivalent,
  toISO,
  parseISO,
  whenLabel,
} from '../lib.js';
import { rub } from '../insights.js';
import { DEFAULT_CARD_FEE_PERCENT, SERVICE_PRESETS, estimateCharged } from '../presets.js';
import { Icon } from './Icon.js?v=glass1';
const CATEGORY_KEYS = Object.keys(CATEGORIES);
export function SubscriptionSheet({
  sub,
  accounts,
  rates,
  defaultRemindDays,
  onClose,
  onSave,
  onDelete,
  onAction,
}) {
  const [title, setTitle] = useState(sub?.title ?? '');
  const [vendor, setVendor] = useState(sub?.vendor ?? '');
  const [amount, setAmount] = useState(sub ? String(sub.amount) : '');
  const [charged, setCharged] = useState(sub?.charged ? String(sub.charged) : '');
  const [currency, setCurrency] = useState(sub?.currency ?? 'RUB');
  const [period, setPeriod] = useState(sub?.period ?? 'monthly');
  const [periodDays, setPeriodDays] = useState(sub?.period_days ? String(sub.period_days) : '30');
  const [date, setDate] = useState(sub?.next_charge_on ?? toISO(new Date()));
  const [category, setCategory] = useState(sub?.category ?? 'other');
  const [accountId, setAccountId] = useState(sub?.account_id ? String(sub.account_id) : '');
  const [trial, setTrial] = useState(sub?.trial ?? false);
  const [autoRenew, setAutoRenew] = useState(sub?.auto_renew ?? true);
  const [remind, setRemind] = useState(sub?.remind_days != null ? String(sub.remind_days) : '');
  const [cancelUrl, setCancelUrl] = useState(sub?.cancel_url ?? '');
  const [note, setNote] = useState(sub?.note ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [presetQuery, setPresetQuery] = useState('');
  const [activePreset, setActivePreset] = useState(null);
  const [activeRegion, setActiveRegion] = useState('');
  const firstField = useRef(null);
  function applyPreset(preset, region) {
    const reg = region || preset.regions[0];
    setActivePreset(preset);
    setActiveRegion(reg.code);
    setTitle(preset.title);
    setVendor(preset.vendor);
    setCategory(preset.category);
    setPeriod(preset.period);
    setAmount(String(reg.amount));
    setCurrency(reg.currency);
    setCancelUrl(preset.cancelUrl);
    const est = estimateCharged(reg.amount, reg.currency);
    setCharged(est ? String(est) : '');
    if (preset.regions.length > 1) {
      setNote(`Регион: ${reg.label}`);
    }
  }
  useEffect(() => {
    const dialog = firstField.current?.closest('[role=dialog]');
    const back = document.activeElement;
    const focusable = () =>
      [...dialog.querySelectorAll('a[href],input,select,button,textarea')].filter(
        (el) => !el.disabled && el.getClientRects().length,
      );
    const first =
      !sub && !matchMedia('(pointer:coarse)').matches
        ? dialog?.querySelector('#preset-search')
        : dialog?.querySelector('.sheet-head button');
    first?.focus({ preventScroll: true });
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab' || !dialog) return;
      const controls = focusable();
      const start = controls[0],
        end = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === start) {
        event.preventDefault();
        end.focus();
      } else if (!event.shiftKey && document.activeElement === end) {
        event.preventDefault();
        start.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
      back?.focus({ preventScroll: true });
    };
  }, []);
  const numeric = Number(String(amount).replace(',', '.'));
  const chargedParsed = charged.trim() ? Number(String(charged).replace(',', '.')) : null;
  const chargedNum = Number.isFinite(chargedParsed) && chargedParsed > 0 ? chargedParsed : 0;
  const effectiveAmount = chargedNum > 0 ? chargedNum : numeric;
  const customDays = Number(periodDays);
  const monthlyRub =
    Number.isFinite(effectiveAmount) && effectiveAmount > 0
      ? rub(
          monthlyEquivalent(effectiveAmount, period, Number.isFinite(customDays) && customDays > 0 ? customDays : 30),
          currency,
          rates,
        )
      : 0;
  async function changeStatus(action) {
    setBusy(true);
    try {
      await onAction(action, action === 'renew' ? 'paid' : undefined);
      onClose();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Не удалось обновить подписку');
      setBusy(false);
    }
  }
  async function submit(event) {
    event.preventDefault();
    if (!title.trim()) {
      setError('Название не может быть пустым');
      firstField.current?.focus();
      return;
    }
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError('Укажите сумму списания');
      return;
    }
    if (charged.trim() && (!Number.isFinite(chargedParsed) || chargedParsed <= 0)) {
      setError('Проверьте сумму с комиссией и налогом');
      return;
    }
    if (period === 'custom' && (!Number.isFinite(customDays) || customDays < 1)) {
      setError('Укажите положительное число дней между списаниями');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || toISO(parseISO(date)) !== date) {
      setError('Укажите дату следующего списания');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSave({
        title: title.trim(),
        vendor: vendor.trim() || null,
        amount: numeric,
        charged: chargedNum > 0 ? chargedNum : null,
        currency,
        period,
        period_days: period === 'custom' ? Math.round(customDays) : null,
        next_charge_on: date,
        category,
        account_id: accountId ? Number(accountId) : null,
        trial,
        auto_renew: autoRenew,
        remind_days: remind ? Number(remind) : null,
        cancel_url: cancelUrl.trim() || null,
        note: note.trim() || null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить');
      setBusy(false);
    }
  }
  const dateValid = /^\d{4}-\d{2}-\d{2}$/.test(date) && toISO(parseISO(date)) === date;
  const daysAway = dateValid
    ? Math.round((parseISO(date).getTime() - parseISO(toISO(new Date())).getTime()) / 86400000)
    : null;
  return _jsx('div', {
    className: 'scrim',
    role: 'presentation',
    onMouseDown: (event) => {
      if (event.target === event.currentTarget) onClose();
    },
    children: _jsxs('div', {
      className: 'sheet',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'sheet-title',
      children: [
        _jsxs('div', {
          className: 'sheet-head',
          children: [
            sub && _jsx(Brand, { title: sub.title, vendor: sub.vendor }),
            _jsxs('div', {
              children: [
                _jsx('h2', {
                  className: 'sheet-title',
                  id: 'sheet-title',
                  children: sub ? sub.title : 'Новая подписка',
                }),
                _jsx('p', {
                  className: 'micro muted',
                  style: { marginTop: '0.25rem' },
                  children: sub
                    ? sub.status === 'paused'
                      ? 'На паузе'
                      : sub.status === 'cancelled'
                        ? 'Отменена'
                        : daysAway != null
                          ? `Продление ${whenLabel(daysAway)}`
                          : 'Укажите дату продления'
                    : 'Выберите сервис или введите название',
                }),
              ],
            }),
            _jsx('button', {
              type: 'button',
              className: 'icon-btn',
              onClick: onClose,
              'aria-label': 'Закрыть',
              children: _jsx(Icon, { name: 'close' }),
            }),
          ],
        }),
        _jsxs('form', {
          onSubmit: submit,
          children: [
            _jsxs('div', {
              className: 'sheet-body',
              children: [
                !sub
                  ? _jsxs('div', {
                      className: 'preset-box',
                      children: [
                        _jsxs('div', {
                          className: 'preset-head',
                          children: [
                            _jsx('label', { htmlFor: 'preset-search', children: 'Быстрый выбор сервиса' }),
                            _jsx('input', {
                              id: 'preset-search',
                              className: 'input preset-search',
                              value: presetQuery,
                              onChange: (e) => setPresetQuery(e.target.value),
                              placeholder: 'Найти сервис…',
                              autoComplete: 'off',
                            }),
                          ],
                        }),
                        _jsx('div', {
                          className: 'preset-grid',
                          children: SERVICE_PRESETS.filter((p) => {
                            const q = presetQuery.trim().toLowerCase();
                            if (!q) return true;
                            return p.title.toLowerCase().includes(q) || p.vendor.toLowerCase().includes(q);
                          }).map((p) =>
                            _jsxs(
                              'button',
                              {
                                type: 'button',
                                className: 'preset-chip',
                                'data-active': activePreset?.id === p.id ? 'true' : undefined,
                                onClick: () => applyPreset(p),
                                children: [
                                  _jsx(Brand, { title: p.title, small: true }),
                                  _jsx('span', { children: p.title }),
                                  _jsx('small', {
                                    children:
                                      p.regions[0].currency === 'RUB'
                                        ? `${p.regions[0].amount} ₽`
                                        : `$${p.regions[0].amount}`,
                                  }),
                                ],
                              },
                              p.id,
                            ),
                          ),
                        }),
                        activePreset && activePreset.regions.length > 1
                          ? _jsxs('div', {
                              className: 'preset-regions',
                              children: [
                                _jsx('span', { className: 'micro muted', children: 'Регион тарифа:' }),
                                activePreset.regions.map((reg) =>
                                  _jsxs(
                                    'button',
                                    {
                                      type: 'button',
                                      className: 'btn btn-sm',
                                      'data-active': activeRegion === reg.code ? 'true' : undefined,
                                      onClick: () => applyPreset(activePreset, reg),
                                      children: [
                                        reg.label,
                                        ' · ',
                                        reg.currency === 'RUB' ? `${reg.amount} ₽` : `$${reg.amount}`,
                                      ],
                                    },
                                    reg.code,
                                  ),
                                ),
                              ],
                            })
                          : null,
                      ],
                    })
                  : null,
                _jsxs('div', {
                  className: 'field',
                  children: [
                    _jsx('label', { htmlFor: 'sub-title', children: 'Название сервиса' }),
                    _jsx('input', {
                      id: 'sub-title',
                      ref: firstField,
                      className: 'input',
                      value: title,
                      onChange: (event) => setTitle(event.target.value),
                      placeholder: 'Название сервиса',
                      autoComplete: 'off',
                    }),
                  ],
                }),
                _jsxs('div', {
                  className: 'field-row-3',
                  children: [
                    _jsxs('div', {
                      className: 'field',
                      children: [
                        _jsx('label', { htmlFor: 'sub-amount', children: 'Сумма' }),
                        _jsx('input', {
                          id: 'sub-amount',
                          className: 'input',
                          value: amount,
                          onChange: (event) => setAmount(event.target.value),
                          inputMode: 'decimal',
                          placeholder: '299',
                        }),
                      ],
                    }),
                    _jsxs('div', {
                      className: 'field',
                      children: [
                        _jsx('label', { htmlFor: 'sub-currency', children: 'Валюта' }),
                        _jsx('select', {
                          id: 'sub-currency',
                          className: 'select',
                          value: currency,
                          onChange: (event) => setCurrency(event.target.value),
                          children: CURRENCIES.map((code) =>
                            _jsx('option', { value: code, children: code }, code),
                          ),
                        }),
                      ],
                    }),
                    _jsxs('div', {
                      className: 'field',
                      children: [
                        _jsx('label', { htmlFor: 'sub-period', children: 'Как часто' }),
                        _jsx('select', {
                          id: 'sub-period',
                          className: 'select',
                          value: period,
                          onChange: (event) => setPeriod(event.target.value),
                          children: PERIOD_OPTIONS.map((option) =>
                            _jsx('option', { value: option.value, children: option.label }, option.value),
                          ),
                        }),
                      ],
                    }),
                  ],
                }),
                _jsxs('div', {
                  className: 'field',
                  children: [
                    _jsx('label', {
                      htmlFor: 'sub-charged',
                      children: 'Сумма с комиссией и налогом, ' + currency,
                    }),
                    _jsxs('div', {
                      className: 'inline',
                      children: [
                        _jsx('input', {
                          id: 'sub-charged',
                          className: 'input',
                          value: charged,
                          onChange: (event) => setCharged(event.target.value),
                          inputMode: 'decimal',
                          placeholder: 'Например, 10.26',
                        }),
                        currency !== 'RUB' && numeric > 0
                          ? _jsxs('button', {
                              type: 'button',
                              className: 'btn btn-sm',
                              onClick: () => {
                                const est = estimateCharged(numeric, currency, DEFAULT_CARD_FEE_PERCENT);
                                if (est) setCharged(String(est));
                              },
                              children: ['+', DEFAULT_CARD_FEE_PERCENT, '%'],
                            })
                          : null,
                      ],
                    }),
                    chargedNum > numeric && numeric > 0
                      ? _jsxs('p', {
                          className: 'micro muted',
                          style: { marginTop: '0.25rem' },
                          children: [
                            'Налог и комиссия · ',
                            (chargedNum - numeric).toFixed(2),
                            ' ',
                            currency,
                            ' (',
                            (((chargedNum - numeric) / numeric) * 100).toFixed(1),
                            '%)',
                          ],
                        })
                      : null,
                  ],
                }),
                period === 'custom'
                  ? _jsxs('div', {
                      className: 'field',
                      children: [
                        _jsx('label', {
                          htmlFor: 'sub-period-days',
                          children: 'Сколько дней между списаниями',
                        }),
                        _jsx('input', {
                          id: 'sub-period-days',
                          className: 'input',
                          value: periodDays,
                          onChange: (event) => setPeriodDays(event.target.value),
                          inputMode: 'numeric',
                        }),
                      ],
                    })
                  : null,
                _jsxs('div', {
                  className: 'field-row',
                  children: [
                    _jsxs('div', {
                      className: 'field',
                      children: [
                        _jsx('label', { htmlFor: 'sub-date', children: 'Следующее списание' }),
                        _jsx('input', {
                          id: 'sub-date',
                          type: 'date',
                          className: 'input',
                          value: date,
                          onChange: (event) => setDate(event.target.value),
                        }),
                        _jsx('span', {
                          className: 'hint',
                          children: daysAway != null ? whenLabel(daysAway) : 'Укажите дату',
                        }),
                      ],
                    }),
                    _jsxs('div', {
                      className: 'field',
                      children: [
                        _jsx('label', { htmlFor: 'sub-category', children: 'Категория' }),
                        _jsx('select', {
                          id: 'sub-category',
                          className: 'select',
                          value: category,
                          onChange: (event) => setCategory(event.target.value),
                          children: CATEGORY_KEYS.map((key) =>
                            _jsx('option', { value: key, children: CATEGORIES[key] }, key),
                          ),
                        }),
                        _jsx('span', {
                          className: 'hint',
                          children:
                            monthlyRub == null
                              ? `Нет курса для ${currency}`
                              : `${money(monthlyRub)} в месяц по текущему курсу`,
                        }),
                      ],
                    }),
                  ],
                }),
                _jsxs('div', {
                  className: 'field-row',
                  children: [
                    _jsxs('div', {
                      className: 'field',
                      children: [
                        _jsx('label', { htmlFor: 'sub-account', children: 'Способ оплаты' }),
                        _jsxs('select', {
                          id: 'sub-account',
                          className: 'select',
                          value: accountId,
                          onChange: (event) => setAccountId(event.target.value),
                          children: [
                            _jsx('option', { value: '', children: 'Не указан' }),
                            accounts.map((account) =>
                              _jsxs(
                                'option',
                                {
                                  value: account.id,
                                  children: [account.title, account.masked ? ` ${account.masked}` : ''],
                                },
                                account.id,
                              ),
                            ),
                          ],
                        }),
                      ],
                    }),
                    _jsxs('div', {
                      className: 'field',
                      children: [
                        _jsx('label', { htmlFor: 'sub-remind', children: 'Напомнить за' }),
                        _jsxs('select', {
                          id: 'sub-remind',
                          className: 'select',
                          value: remind,
                          onChange: (event) => setRemind(event.target.value),
                          children: [
                            _jsxs('option', {
                              value: '',
                              children: ['По умолчанию (', defaultRemindDays, ' дн.)'],
                            }),
                            _jsx('option', { value: '1', children: '1 день' }),
                            _jsx('option', { value: '3', children: '3 дня' }),
                            _jsx('option', { value: '7', children: '7 дней' }),
                            _jsx('option', { value: '14', children: '14 дней' }),
                            _jsx('option', { value: '30', children: '30 дней' }),
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
                _jsxs('div', {
                  className: 'field',
                  children: [
                    _jsx('label', { htmlFor: 'sub-vendor', children: 'Поставщик' }),
                    _jsx('input', {
                      id: 'sub-vendor',
                      className: 'input',
                      value: vendor,
                      onChange: (event) => setVendor(event.target.value),
                      placeholder: 'Название компании',
                      autoComplete: 'off',
                    }),
                  ],
                }),
                _jsxs('div', {
                  className: 'inline',
                  children: [
                    _jsxs('label', {
                      className: 'switch',
                      children: [
                        _jsx('input', {
                          type: 'checkbox',
                          checked: trial,
                          onChange: (event) => setTrial(event.target.checked),
                        }),
                        _jsx('span', { className: 'track', 'aria-hidden': 'true' }),
                        'Пробный период',
                      ],
                    }),
                    _jsxs('label', {
                      className: 'switch',
                      children: [
                        _jsx('input', {
                          type: 'checkbox',
                          checked: autoRenew,
                          onChange: (event) => setAutoRenew(event.target.checked),
                        }),
                        _jsx('span', { className: 'track', 'aria-hidden': 'true' }),
                        'Продлевается само',
                      ],
                    }),
                  ],
                }),
                _jsxs('div', {
                  className: 'field',
                  children: [
                    _jsx('label', { htmlFor: 'sub-url', children: 'Ссылка на отмену' }),
                    _jsxs('div', {
                      className: 'inline',
                      children: [
                        _jsx('input', {
                          id: 'sub-url',
                          className: 'input',
                          value: cancelUrl,
                          onChange: (event) => setCancelUrl(event.target.value),
                          placeholder: 'https://…',
                          autoComplete: 'off',
                        }),
                        cancelUrl.trim().startsWith('http')
                          ? _jsxs('a', {
                              className: 'btn btn-sm',
                              href: cancelUrl.trim(),
                              target: '_blank',
                              rel: 'noreferrer',
                              children: [_jsx(Icon, { name: 'external', size: 13 }), 'Открыть'],
                            })
                          : null,
                      ],
                    }),
                  ],
                }),
                _jsxs('div', {
                  className: 'field',
                  children: [
                    _jsx('label', { htmlFor: 'sub-note', children: 'Заметка' }),
                    _jsx('textarea', {
                      id: 'sub-note',
                      className: 'input',
                      value: note,
                      onChange: (event) => setNote(event.target.value),
                      placeholder: 'Логин, условия тарифа, что помнить при отмене',
                    }),
                  ],
                }),
                error
                  ? _jsx('p', { className: 'hint', 'data-tone': 'bad', role: 'alert', children: error })
                  : null,
              ],
            }),
            _jsxs('div', {
              className: 'sheet-foot',
              children: [
                onDelete
                  ? _jsxs('button', {
                      type: 'button',
                      className: 'btn btn-sm btn-danger',
                      disabled: busy,
                      style: { marginRight: 'auto' },
                      onClick: async () => {
                        if (!confirm('Удалить подписку вместе с историей списаний?')) return;
                        setBusy(true);
                        try {
                          await onDelete();
                        } catch (err) {
                          setError(err instanceof Error ? err.message : 'Не удалось удалить');
                          setBusy(false);
                        }
                      },
                      children: [_jsx(Icon, { name: 'trash', size: 13 }), 'Удалить'],
                    })
                  : null,
                onAction && sub
                  ? _jsxs(_Fragment, {
                      children: [
                        sub.status === 'active'
                          ? _jsx('button', {
                              type: 'button',
                              className: 'btn btn-sm',
                              disabled: busy,
                              onClick: () => changeStatus('renew'),
                              children: 'Отметить оплату',
                            })
                          : null,
                        _jsx('button', {
                          type: 'button',
                          className: 'btn btn-sm',
                          disabled: busy,
                          onClick: () => changeStatus(sub.status === 'active' ? 'pause' : 'resume'),
                          children: sub.status === 'active' ? 'На паузу' : 'Вернуть',
                        }),
                      ],
                    })
                  : null,
                _jsx('button', {
                  type: 'button',
                  className: 'btn',
                  onClick: onClose,
                  disabled: busy,
                  children: 'Отмена',
                }),
                _jsx('button', {
                  type: 'submit',
                  className: 'btn btn-primary',
                  disabled: busy,
                  children: busy ? 'Сохраняю…' : sub ? 'Сохранить' : 'Добавить',
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  });
}
