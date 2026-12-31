// Run with Node and Playwright installed. No network or personal browser profile.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || (existsSync(chrome) ? chrome : undefined) });
const base = 'https://test.invalid/spisanie/';
const defaults = { amount: 125, currency: 'RUB', category: 'software', status: 'active', period: 'weekly',
    auto_renew: true, next_charge_on: '2032-03-01', created_at: '2032-02-01' };
const db = {
    settings: {ratesAuto: false, rates: {RUB: 1, USD: 80}}, nextId: 100, accounts: [],
    subs: [
        { ...defaults, id: 1, title: 'Gamma AI', charged: 130 },
        { ...defaults, id: 2, title: 'Delta AI', period: 'yearly', amount: 120, currency: 'USD', auto_renew: false, next_charge_on: '2032-03-14' },
        { ...defaults, id: 3, title: 'Alpha AI', status: 'paused' },
        { ...defaults, id: 4, title: 'Beta AI', status: 'cancelled' },
    ],
    charges: Array.from({length: 15}, (_, i) => ({ id: i+10, subscription_id: 1, amount: 10.25,
        currency: 'RUB', paid_on: i ? '2032-02-12' : '2031-12-30', status: i < 13 ? 'paid' : i === 13 ? 'expected' : 'skipped' })),
};
try {
    for (const width of [1440,390,320]) {
        const page = await browser.newPage({ viewport: {width, height: 900}, timezoneId:'Asia/Vladivostok', colorScheme: width === 390 ? 'dark' : 'light' });
        page.setDefaultTimeout(4500);
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await page.route('**/*', async route => {
            const url = route.request().url();
            if (!url.startsWith(base)) return route.abort();
            const file = url.slice(base.length) || 'index.html';
            if (!/^[\w.\/-]+$/.test(file) || file.includes('..')) return route.abort();
            const body = await readFile(new URL('../' + file, import.meta.url));
            await route.fulfill({ body, contentType: file.endsWith('.js') ? 'text/javascript' : file.endsWith('.html') ? 'text/html' : 'application/octet-stream' });
        });
        await page.clock.setFixedTime(new Date('2032-03-01T01:00:00Z'));
        await page.addInitScript(fixture => {
            window.__FIREBASE_CONFIG__ = {};
            localStorage.setItem('spisanie-static-v1', JSON.stringify(fixture));
        }, db);
        await page.goto(base);
        const nav = name => page.locator('nav button:visible').filter({hasText: name}).first().click();
        const fits = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'horizontal overflow at ' + width);
        const snap = async name => {
            if (process.argv.includes('--preview')) await page.screenshot({path: '..' + '/' + name + width + '.png',fullPage:true,animations:'disabled'});
        };
        try {
            await page.getByText('Автопродления за 30 дней').waitFor();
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
            assert.ok(await page.locator('.cal-item').count() >= 4);
            assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('spisanie-static-v1'))),db);
            assert.deepEqual(errors, []);
            console.log('PASS',width,'history, filters, AI, calendar, forecast, unchanged storage');
        } catch (e) {
            console.error(errors, (await page.locator('body').innerText()).slice(0,600));
            await snap('error');
            throw e;
        }
        await page.close();
    }
} finally { await browser.close(); }
