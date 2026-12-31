// Run with Node and Playwright installed. No network or personal browser profile.
import { chromium, webkit } from 'playwright';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const useWebkit = process.argv.includes('--webkit');
const browser = useWebkit
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROME_BIN || (existsSync(chrome) ? chrome : undefined),
    });
const base = 'https://test.invalid/spisanie/';
const defaults = {
  amount: 125,
  currency: 'RUB',
  category: 'software',
  status: 'active',
  period: 'weekly',
  auto_renew: true,
  next_charge_on: '2032-03-01',
  created_at: '2032-02-01',
};
const db = {
  settings: { ratesAuto: false, rates: { RUB: 1, USD: 80 } },
  nextId: 100,
  accounts: [],
  subs: [
    { ...defaults, id: 1, title: 'Gamma AI', charged: 130 },
    {
      ...defaults,
      id: 2,
      title: 'Delta AI',
      period: 'yearly',
      amount: 120,
      currency: 'USD',
      auto_renew: false,
      next_charge_on: '2032-03-14',
    },
    { ...defaults, id: 3, title: 'Alpha AI', status: 'paused' },
    { ...defaults, id: 4, title: 'Beta AI', status: 'cancelled' },
  ],
  charges: Array.from({ length: 15 }, (_, i) => ({
    id: i + 10,
    subscription_id: 1,
    amount: 10.25,
    currency: 'RUB',
    paid_on: i ? '2032-02-12' : '2031-12-30',
    status: i < 13 ? 'paid' : i === 13 ? 'expected' : 'skipped',
  })),
};
try {
  for (const [width, height, mobile] of [
    [1440, 900, false],
    [768, 1024, false],
    [390, 659, true],
    [320, 900, true],
    [430, 900, true],
    [844, 390, true],
  ]) {
    const isLandscapePhone = width === 844 && height === 390;
    const isDock = mobile && (width <= 600 || isLandscapePhone);
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: mobile,
      isMobile: mobile,
      reducedMotion: width === 320 ? 'reduce' : 'no-preference',
      timezoneId: 'Asia/Vladivostok',
      colorScheme: width === 390 ? 'dark' : 'light',
    });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*', async (route) => {
      const url = route.request().url();
      if (!url.startsWith(base)) return route.abort();
      const file = url.slice(base.length).split('?')[0] || 'index.html';
      if (!/^[\w.\/-]+$/.test(file) || file.includes('..')) return route.abort();
      const body = await readFile(new URL('../' + file, import.meta.url));
      const formats = {
        js: 'text/javascript',
        html: 'text/html',
        css: 'text/css',
        svg: 'image/svg+xml',
        webp: 'image/webp',
        woff2: 'font/woff2',
      };
      await route.fulfill({
        body,
        contentType: formats[file.split('.').pop()] || 'application/octet-stream',
      });
    });
    await page.clock.setFixedTime(new Date('2032-03-01T01:00:00Z'));
    await page.addInitScript((fixture) => {
      window.__FIREBASE_CONFIG__ = {};
      localStorage.setItem('spisanie-static-v1', JSON.stringify(fixture));
    }, db);
    await page.goto(base);
    const nav = async (name) => {
      if (name === 'Счета' || name === 'Настройки') {
        await page.getByRole('button', { name: 'Профиль' }).click();
        await page.locator('.popover').getByText(name, { exact: true }).click();
      } else {
        await page.getByRole('navigation').getByRole('button', { name, exact: true }).click();
      }
    };
    const fits = async () =>
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        'horizontal overflow at ' + width,
      );
    const snap = async (name) => {
      if (process.argv.includes('--preview'))
        await page.screenshot({
          path: '..' + '/' + name + width + '.png',
          fullPage: true,
          animations: 'disabled',
        });
    };
    try {
      const rows = page.locator('.service-list .service-row');
      await rows.first().waitFor();
      assert.equal(await rows.count(), 4);
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
      const navigation = page.getByRole('navigation');
      assert.deepEqual(await navigation.getByRole('button').allTextContents(), [
        'Подписки',
        'Сегодня',
        'Календарь',
        'Траты',
      ]);
      const box = await navigation.boundingBox();
      const position = await navigation.evaluate((el) => getComputedStyle(el).position);
      if (isDock) {
        assert.equal(position, 'fixed');
        assert.ok(
          box.x > 0 &&
            box.y + box.height < page.viewportSize().height &&
            box.y > page.viewportSize().height - 110,
          'floating Dock',
        );
        assert.ok(await navigation.locator('.lens').isVisible());
      } else {
        assert.notEqual(position, 'fixed');
        assert.ok(box.y < 90 && (await navigation.locator('.lens').isHidden()), 'desktop header links');
      }
      const color = () =>
        page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--pigment').trim());
      const initialColor = await color();
      assert.equal(initialColor, '#a01d43');
      await fits();
      await page.getByLabel('Поиск по подпискам').fill('dElTa');
      assert.equal(await rows.count(), 1);
      await page.getByLabel('Очистить поиск').click();
      await page.getByRole('button', { name: 'На паузе', exact: true }).click();
      assert.equal(await rows.count(), 1);
      await page.getByRole('button', { name: 'Все', exact: true }).click();
      await page.getByLabel('Сортировка').selectOption('title');
      assert.match(await rows.first().innerText(), /Alpha/);
      if (width <= 890) {
        await page.locator('.mobile-total').click();
        assert.ok(await page.locator('.legend').isVisible());
        await page.locator('.mobile-total').click();
      } else {
        await page.getByRole('button', { name: 'Год', exact: true }).click();
        assert.match(await page.locator('.ring-desktop').innerText(), /16 360/);
        await page.getByRole('button', { name: 'Месяц', exact: true }).click();
      }
      await page.getByRole('button', { name: /Открыть Gamma AI/ }).click();
      await page.getByRole('dialog').waitFor();
      await page
        .getByRole('dialog')
        .evaluate((el) => Promise.all(el.getAnimations().map((anim) => anim.finished)));
      const bottom = await page.getByRole('button', { name: 'Сохранить', exact: true }).boundingBox();
      assert.ok(
        bottom.y + bottom.height <= page.viewportSize().height + 1,
        'save reachable ' + JSON.stringify(bottom),
      );
      await page.getByRole('button', { name: 'Закрыть', exact: true }).click();
      await page.getByRole('button', { name: 'Добавить подписку' }).click();
      await page.locator('#preset-search').fill('ChatGPT');
      await page.locator('.preset-chip').first().click();
      assert.match(await page.locator('#sub-title').inputValue(), /ChatGPT/);
      if (width === 390) {
        await page.locator('#sub-date').fill('');
        assert.doesNotMatch(await page.getByRole('dialog').innerText(), /NaN/);
        await page.getByRole('button', { name: 'Добавить', exact: true }).click();
        assert.match(await page.getByRole('dialog').innerText(), /Укажите дату/);
      }
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
      // Keyboard: Bell popover Escape restores focus to trigger; ArrowRight moves across nav tabs
      if (width === 1440) {
        const bell = page.getByRole('button', { name: 'Ближайшие продления' });
        await bell.click();
        await page.locator('.popover').waitFor();
        await page.keyboard.press('Escape');
        await page.locator('.popover').waitFor({ state: 'hidden' });
        assert.equal(await bell.evaluate((el) => document.activeElement === el), true);
        const firstTab = navigation.getByRole('button', { name: 'Подписки', exact: true });
        await firstTab.focus();
        await page.keyboard.press('ArrowRight');
        assert.equal(
          await navigation.getByRole('button', { name: 'Сегодня', exact: true }).evaluate((el) => document.activeElement === el),
          true,
        );
      }
      await nav('Настройки');
      const samples = page.getByRole('group', { name: 'Палитра' }).getByRole('button');
      assert.equal(await samples.count(), 16);
      const choice = page.locator('.swatches button[aria-pressed=true]');
      assert.equal(await choice.innerText(), 'Бургунди');
      assert.equal(await navigation.locator('[aria-current]').count(), 0);
      await fits();
      if (width === 390) {
        const backgrounds = new Set();
        const checkContrast = () =>
          page.evaluate(() => {
            const parse = (hex) => {
              const s = hex.trim();
              if (/^#[0-9a-f]{6}$/i.test(s))
                return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
              const m = s.match(/\d+/g);
              return m ? m.slice(0, 3).map(Number) : [0, 0, 0];
            };
            const lum = ([r, g, b]) =>
              [r, g, b]
                .map((v) => {
                  const c = v / 255;
                  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
                })
                .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
            const ratio = (a, b) => {
              const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
              return (hi + 0.05) / (lo + 0.05);
            };
            const cs = getComputedStyle(document.documentElement);
            const action = parse(cs.getPropertyValue('--action'));
            const accentDark = parse(cs.getPropertyValue('--accent-dark'));
            const accentLight = parse(cs.getPropertyValue('--accent-light'));
            return {
              actionOnWhite: ratio(action, [255, 255, 255]),
              darkAccent: ratio(accentDark, [26, 24, 29]),
              lightAccent: ratio(accentLight, [248, 246, 244]),
            };
          });
        for (const sample of await samples.all()) {
          await sample.click();
          assert.equal(await sample.getAttribute('aria-pressed'), 'true');
          assert.equal(await choice.count(), 1);
          backgrounds.add(await page.locator('.tide').evaluate((el) => getComputedStyle(el).backgroundColor));
          const c = await checkContrast();
          assert.ok(c.actionOnWhite >= 4.5, 'action contrast ' + JSON.stringify(c));
          assert.ok(c.darkAccent >= 4.5, 'dark accent contrast ' + JSON.stringify(c));
          assert.ok(c.lightAccent >= 4.5, 'light accent contrast ' + JSON.stringify(c));
        }
        assert.equal(backgrounds.size, 16);
        // Focusing a form input on iPhone hides the floating Dock so keyboard does not collide.
        await page.locator('#monthly-budget').focus();
        assert.equal(await page.locator('nav.tabbar').evaluate((el) => getComputedStyle(el).visibility), 'hidden');
        await page.locator('#monthly-budget').blur();
        assert.equal(await page.locator('nav.tabbar').evaluate((el) => getComputedStyle(el).visibility), 'visible');
      }
      const transparency = page.getByLabel('Прозрачный Dock');
      assert.equal(await transparency.isVisible(), isDock);
      if (isDock) {
        assert.equal(await transparency.isChecked(), true);
        const filter = () =>
          navigation.evaluate(
            (el) => getComputedStyle(el).backdropFilter || getComputedStyle(el).webkitBackdropFilter,
          );
        assert.match(await filter(), /blur/);
        await transparency.uncheck();
        assert.equal(await filter(), 'none');
        await transparency.check();
        assert.match(await filter(), /blur/);
      }
      await samples.filter({ hasText: 'Нефрит' }).click();
      const jade = await color();
      assert.notEqual(jade, initialColor);
      await page.reload();
      await rows.first().waitFor();
      assert.equal(await color(), jade);
      await nav('Настройки');
      assert.equal(await choice.innerText(), 'Нефрит');
      await samples.filter({ hasText: 'Бургунди' }).click();
      assert.equal(await color(), initialColor);
      await page.getByText('Системная', { exact: true }).click();
      assert.equal(await page.locator('html').getAttribute('data-theme'), width === 390 ? 'dark' : 'light');
      await page.getByText('Светлая', { exact: true }).click();
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
      assert.equal(await page.locator('meta[name="theme-color"]').getAttribute('content'), '#f6f5f3');
      await page.getByText('Тёмная', { exact: true }).click();
      assert.equal(await page.locator('meta[name="theme-color"]').getAttribute('content'), '#101013');
      await nav('Счета');
      await page.getByRole('button', { name: 'Добавить счёт' }).first().click();
      await page.locator('#acc-title').waitFor();
      await fits();
      if (width === 390) {
        const start = await page.getByRole('navigation').getByText('Траты').boundingBox();
        const end = await page.getByRole('navigation').getByText('Сегодня').boundingBox();
        await page.mouse.move(start.x + 10, start.y + 5);
        await page.mouse.down();
        await page.mouse.move(end.x + 10, end.y + 5, { steps: 10 });
        await page.mouse.up();
      } else await nav('Сегодня');
      await page.getByText('Автопродления за 30 дней').waitFor();
      await fits();
      await nav('Траты');
      const history = page.locator('section[aria-labelledby=history-title]');
      await history.waitFor();
      assert.match(await page.locator('.grid-3').innerText(), /1 363 ₽/);
      assert.match(await history.innerText(), /133,25/);
      assert.equal(await history.locator('.row').count(), 10);
      await history.getByText(/Показать ещё/).click();
      assert.equal(await history.locator('.row').count(), 15);
      await history.locator('button.bar-col').nth(10).click();
      assert.match(await history.innerText(), /123 ₽/);
      await history.getByLabel('Статус операции').selectOption('expected');
      assert.equal(await history.locator('.row').count(), 1);
      await history.getByLabel('Статус операции').selectOption('');
      await history.getByLabel('Месяц операций').selectOption('2031-12');
      assert.equal(await history.locator('.row').count(), 1);
      const providers = page.locator('section[aria-labelledby=providers-title]');
      assert.equal(await providers.locator('.row').count(), 3);
      assert.match(await providers.innerText(), /1 363,33/);
      assert.doesNotMatch(await providers.innerText(), /Beta AI/);
      await snap('analytics');
      await fits();
      await nav('Календарь');
      const forecast = page.locator('section[aria-labelledby=cal-list]');
      await forecast.waitFor();
      assert.equal(await forecast.locator('.row').count(), 6);
      assert.match(await forecast.innerText(), /650 ₽/);
      assert.match(await forecast.innerText(), /9 600 ₽/);
      const download = page.waitForEvent('download');
      await forecast.getByText('Скачать CSV').click();
      assert.match((await download).suggestedFilename(), /forecast-2032-03-01.csv/);
      await snap('calendar');
      await fits();
      await forecast.getByText('7 дней').click();
      assert.equal(await forecast.locator('.row').count(), 1);
      await forecast.getByText('14 дней').click();
      assert.equal(await forecast.locator('.row').count(), 3);
      await page.getByLabel('Следующий месяц').click();
      assert.ok((await page.locator('.cal-item').count()) >= 4);
      assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('spisanie-static-v1'))), db);
      // Exercise writes only in the temporary test browser.
      if (width === 390) {
        await nav('Подписки');
        await page.getByRole('button', { name: 'Добавить подписку' }).click();
        await page.locator('#sub-title').fill('Лунный архив');
        await page.locator('#sub-amount').fill('374,5');
        await page.getByRole('button', { name: 'Добавить', exact: true }).click();
        const added = page.getByRole('button', { name: /Открыть Лунный архив/ });
        await added.click();
        assert.equal(await page.locator('#sub-amount').inputValue(), '374.5');
        await page.locator('#sub-note').fill('Тест');
        await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
        await page.getByRole('dialog').waitFor({ state: 'hidden' });
        await added.click();
        assert.equal(await page.locator('#sub-note').inputValue(), 'Тест');
        await page.getByRole('dialog').getByText('На паузу', { exact: true }).click();
        await page.getByRole('dialog').waitFor({ state: 'hidden' });
        const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('spisanie-static-v1')));
        assert.equal(saved.subs.length, db.subs.length + 1);
        assert.equal(saved.subs.at(-1).status, 'paused');
        assert.deepEqual(saved.subs.slice(0, -1), db.subs);
        assert.deepEqual(saved.charges, db.charges);
        console.log('PASS isolated add, edit and pause');
      }
      assert.deepEqual(errors, []);
      console.log(
        'PASS',
        useWebkit ? 'WebKit' : 'Chrome',
        `${width}x${height}`,
        'navigation, library, sheets, themes, palettes, today, accounts, history, filters, AI, calendar, forecast, unchanged records',
      );
    } catch (e) {
      console.error(errors, (await page.locator('body').innerText()).slice(0, 600));
      await snap('error');
      throw e;
    }
    await page.close();
  }
} finally {
  await browser.close();
}
