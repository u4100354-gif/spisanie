import test from 'node:test';
import assert from 'node:assert/strict';
import { aiCosts, forecast, forecastCSV, ledger, paidHistory, total } from '../insights.js';
import { todayISO, addDays } from '../domain.js';

const rates = { RUB: 1, USD: 80 };
const sub = { id: 1, title: 'Gamma AI', amount: 12, currency: 'USD', period: 'monthly', status: 'active', auto_renew: true, next_charge_on: '2032-01-31' };
const dates = (fields, start = '2032-01-01', end = '2032-03-31') =>
    forecast([{ ...sub, ...fields }], start, end, rates).map(e => e.date);

test('month end and leap day keep the original anchor', () => {
    assert.deepEqual(dates({}), ['2032-01-31', '2032-02-29', '2032-03-31']);
    assert.deepEqual(dates({anchor_day: 31, next_charge_on: '2031-02-28'}, '2031-03-01', '2031-03-31'), ['2031-03-31']);
    assert.deepEqual(dates({period:'yearly', next_charge_on:'2028-02-29'}), ['2032-02-29']);
});
test('date windows include both endpoints and skip earlier cycles', () => {
    assert.deepEqual(dates({period:'weekly'}, '2032-02-07', '2032-02-14'), ['2032-02-07','2032-02-14']);
    assert.deepEqual(dates({period:'custom',period_days:2}, '2032-01-31', '2032-02-04'), ['2032-01-31','2032-02-02','2032-02-04']);
    assert.deepEqual(dates({period:'quarterly', next_charge_on:'2031-10-31'}), ['2032-01-31']);
    assert.deepEqual(dates({period:'halfyear', next_charge_on:'2031-08-31'}), ['2032-02-29']);
    assert.deepEqual(dates({next_charge_on:'2032-02-31'}), []);
});
test('manual dates appear only once, paused and cancelled never recur', () => {
    assert.deepEqual(dates({auto_renew:false}),['2032-01-31']);
    assert.deepEqual(dates({auto_renew:false}, '2032-02-01'),[]);
    for (const status of ['paused','cancelled']) assert.deepEqual(dates({status}),[]);
});
test('same-day events remain distinct, source objects unchanged, fees counted once', () => {
    const input = [Object.freeze(sub), Object.freeze({...sub,id:2,charged:13})];
    const events = forecast(Object.freeze(input),'2032-01-31','2032-01-31',rates);
    assert.deepEqual(total(events), {amount:2000,missing:0});
    assert.equal(events.length,2);
});
test('history counts paid amounts only, keeps original currencies and older entries', () => {
    const charges = ['paid','expected','skipped','refunded'].map(status => ({status, amount: 9.5,currency:'USD',paid_on:'2031-12-30'}));
    const rows = ledger([...charges,{status:'paid',amount:1.75,currency:'RUB',paid_on:'2029-01-05'}],rates);
    const history = paidHistory(rows,'2032-01-01');
    assert.equal(history.months.length,12);
    assert.equal(history.amount,761.75);
    assert.equal(history.months.at(-2).amount,760);
    assert.equal(history.months.at(-1).amount,0);
    assert.equal(rows[0].amount,9.5);
});
test('AI plans use mixed periods, category and vendor, pause is informational', () => {
    const result = aiCosts([sub,{...sub,id:2,title:'Example',vendor:'Anthropic',period:'yearly'},
        {...sub,id:3,title:'Lab',category:'ai',status:'paused'},
        {...sub,id:4,status:'cancelled'}, {...sub,id:5,title:'Mail'}],rates);
    assert.deepEqual(result.rows.map(s => s.id),[1,2,3]);
    assert.equal(result.amount,1040);
    assert.equal(result.rows[2].rub,960);
});
test('unknown currencies never convert one to one', () => {
    const fx = {...sub,currency:'KZT'};
    assert.equal(aiCosts([fx],rates).missing,1);
    assert.deepEqual(total(forecast([fx],'2032-01-01','2032-02-01',rates)),{amount:0,missing:1});
});
test('CSV keeps quoted names and neutralizes spreadsheet formulas', () => {
    const csv = forecastCSV(forecast([{...sub,title:'=SUM("X")'}],'2032-01-01','2032-02-01',rates));
    assert.ok(csv.includes("'=SUM("));
    assert.ok(csv.includes('""X""'));
});
test('static entry reads more than 400 entries and date edits reset the renewal day', async () => {
    const {staticRequest} = await import('../static-api.js');
    const due = addDays(todayISO(), 60).slice(0,8) + '11';
    const db = {subs:[{...sub,next_charge_on:due,anchor_day:11,charged:13,note:'Test'}],accounts:[],nextId:500,settings:{rates,ratesAuto:false},
        charges:Array.from({length:410},(_,id)=>({id,subscription_id:1,amount:1,currency:'RUB',paid_on:'2022-03-01',status:id?'paid':'expected'}))};
    let raw = JSON.stringify(db);
    globalThis.localStorage = { getItem:()=>raw, setItem:(_,v)=>{raw=v;} };
    const state = await staticRequest('/state');
    assert.equal(state.charges.length,410);
    assert.equal(state.stats.byMonth[0].amount,409);
    assert.deepEqual(JSON.parse(raw),db);
    const newDate = due.slice(0,8) + '09';
    await staticRequest('/subscriptions/1',{method:'PATCH',body:JSON.stringify({next_charge_on:newDate, auto_renew:false})});
    const result = await staticRequest('/subscriptions/1/renew',{method:'POST',body:'{}'});
    assert.equal(result.next_charge_on.slice(-2),'09');
    const after = JSON.parse(raw);
    assert.equal(after.charges.at(-1).amount,13);
    assert.equal(after.subs.length,1);
    assert.equal(after.subs[0].note,'Test');
    assert.equal(after.subs[0].auto_renew,false);
    assert.deepEqual(after.charges.slice(0,410),db.charges);
});
test('static summary skips unknown currencies instead of converting one to one', async () => {
    const {staticRequest} = await import('../static-api.js');
    const due = addDays(todayISO(), 15);
    const db = {
        subs: [
            { ...sub, id: 1, title: 'Known USD', amount: 10, currency: 'USD', next_charge_on: due },
            { ...sub, id: 2, title: 'Unknown KZT', amount: 5000, charged: 5200, currency: 'KZT', next_charge_on: due },
        ],
        accounts: [],
        nextId: 10,
        settings: { rates: { RUB: 1, USD: 80 }, ratesAuto: false },
        charges: [
            { id: 1, subscription_id: 1, amount: 10, currency: 'USD', paid_on: '2031-12-10', status: 'paid' },
            { id: 2, subscription_id: 2, amount: 5000, currency: 'KZT', paid_on: '2031-12-10', status: 'paid' },
        ],
    };
    let raw = JSON.stringify(db);
    globalThis.localStorage = { getItem: () => raw, setItem: (_, v) => { raw = v; } };
    const state = await staticRequest('/state');
    assert.equal(state.stats.monthly, 800);
    assert.equal(state.stats.taxMonthly, 0);
    assert.equal(state.stats.missingRates, 1);
    assert.deepEqual(state.stats.byMonth, [{ month: '2031-12', amount: 800 }]);
});
