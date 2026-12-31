import { staticRequest } from './static-api.js?v=velvet2';
const STATIC = !!globalThis.__STATIC__;
async function request(path, init) {
    if (STATIC)
        return (await staticRequest(path, init));
    const res = await fetch('/api' + path, {
        headers: { 'content-type': 'application/json' },
        ...init,
    });
    const text = await res.text();
    const data = text ? JSON.parse(text) : {};
    if (!res.ok)
        throw new Error(data.error || 'Сервер ответил ошибкой ' + res.status);
    return data;
}
export const api = {
    state: () => request('/state'),
    createSubscription: (body) => request('/subscriptions', { method: 'POST', body: JSON.stringify(body) }),
    updateSubscription: (id, body) => request('/subscriptions/' + id, { method: 'PATCH', body: JSON.stringify(body) }),
    deleteSubscription: (id) => request('/subscriptions/' + id, { method: 'DELETE' }),
    renew: (id, status) => request('/subscriptions/' + id + '/renew', { method: 'POST', body: JSON.stringify({ status }) }),
    cancel: (id) => request('/subscriptions/' + id + '/cancel', { method: 'POST' }),
    pause: (id) => request('/subscriptions/' + id + '/pause', { method: 'POST' }),
    resume: (id) => request('/subscriptions/' + id + '/resume', { method: 'POST' }),
    createAccount: (body) => request('/accounts', { method: 'POST', body: JSON.stringify(body) }),
    deleteAccount: (id) => request('/accounts/' + id, { method: 'DELETE' }),
    saveSettings: (body) => request('/settings', { method: 'POST', body: JSON.stringify(body) }),
    refreshRates: (markup) => request('/rates/refresh', { method: 'POST', body: JSON.stringify(markup !== undefined ? { markup } : {}) }),
    telegramWhoami: (token) => request('/telegram/whoami', { method: 'POST', body: JSON.stringify({ token }) }),
    testTelegram: (body) => request('/test/telegram', { method: 'POST', body: JSON.stringify(body) }),
    testMail: (body) => request('/test/mail', { method: 'POST', body: JSON.stringify(body) }),
    runReminders: () => request('/reminders/run', { method: 'POST' }),
    readNotifications: () => request('/notifications/read', { method: 'POST' }),
    importCsv: (csv) => request('/import', { method: 'POST', body: JSON.stringify({ csv }) }),
    scan: (body) => request('/scan', { method: 'POST', body: JSON.stringify(body) }),
    acceptScan: (items) => request('/scan/accept', { method: 'POST', body: JSON.stringify({ items }) }),
    exportBackup: () => request('/backup/export'),
    importBackup: (data) => request('/backup/import', { method: 'POST', body: JSON.stringify(data) }),
};
