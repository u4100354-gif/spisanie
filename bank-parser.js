const KNOWN_MERCHANTS = [
    { re: /yandex\.?\s*plus|яндекс\.?\s*плюс|yandex\s*360|яндекс\s*360/i, title: 'Яндекс Плюс', vendor: 'Яндекс', category: 'music' },
    { re: /kinopoisk|кинопоиск/i, title: 'Кинопоиск', vendor: 'Яндекс', category: 'video' },
    { re: /apple\.com\/bill|apple\s*music|itunes/i, title: 'Apple Music / iCloud', vendor: 'Apple', category: 'music' },
    { re: /icloud/i, title: 'iCloud+', vendor: 'Apple', category: 'cloud' },
    { re: /spotify/i, title: 'Spotify Premium', vendor: 'Spotify', category: 'music' },
    { re: /youtube|google\s*\*?\s*youtube/i, title: 'YouTube Premium', vendor: 'Google', category: 'video' },
    { re: /google\s*one|google\s*ai/i, title: 'Google One / AI', vendor: 'Google', category: 'cloud' },
    { re: /openai|chatgpt/i, title: 'ChatGPT Plus', vendor: 'OpenAI', category: 'software' },
    { re: /anthropic|claude/i, title: 'Claude Pro', vendor: 'Anthropic', category: 'software' },
    { re: /cursor|anysphere/i, title: 'Cursor Pro', vendor: 'Anysphere', category: 'software' },
    { re: /suno/i, title: 'Suno', vendor: 'Suno', category: 'music' },
    { re: /opencode|anoma\.ly/i, title: 'OpenCode', vendor: 'OpenCode', category: 'software' },
    { re: /telegram|fragment/i, title: 'Telegram Premium', vendor: 'Telegram', category: 'other' },
    { re: /netflix/i, title: 'Netflix', vendor: 'Netflix', category: 'video' },
    { re: /notion/i, title: 'Notion Plus', vendor: 'Notion', category: 'software' },
    { re: /figma/i, title: 'Figma', vendor: 'Figma', category: 'software' },
    { re: /github/i, title: 'GitHub', vendor: 'GitHub', category: 'software' },
    { re: /midjourney/i, title: 'Midjourney', vendor: 'Midjourney', category: 'software' },
    { re: /vk\s*music|вк\s*музык|vk\s*combo|вк\s*комбо/i, title: 'VK Музыка', vendor: 'VK', category: 'music' },
    { re: /okko|окко/i, title: 'Okko', vendor: 'Okko', category: 'video' },
    { re: /\bivi\b|иви/i, title: 'Иви', vendor: 'Иви', category: 'video' },
    { re: /amediateka|амедиатека/i, title: 'Амедиатека', vendor: 'Амедиатека', category: 'video' },
    { re: /\bwink\b|винк/i, title: 'Wink', vendor: 'Ростелеком', category: 'video' },
    { re: /start\.ru/i, title: 'START', vendor: 'START', category: 'video' },
    { re: /litres|литрес/i, title: 'Литрес', vendor: 'Литрес', category: 'education' },
    { re: /duolingo/i, title: 'Duolingo Super', vendor: 'Duolingo', category: 'education' },
    { re: /мтс|mts\s*premium|kion|кион/i, title: 'МТС / KION', vendor: 'МТС', category: 'fintech' },
    { re: /сберпрайм|sberprime/i, title: 'СберПрайм', vendor: 'Сбер', category: 'fintech' },
    { re: /tinkoff\s*pro|т-?банк\s*pro|t-?pro/i, title: 'Т-Банк Pro', vendor: 'Т-Банк', category: 'fintech' },
    { re: /альфа-?смарт|alfa\s*smart/i, title: 'Альфа-Смарт', vendor: 'Альфа-Банк', category: 'fintech' },
    { re: /vpn/i, title: 'VPN', vendor: 'VPN', category: 'software' },
];
function pad2(n) {
    return String(n).padStart(2, '0');
}
function addOneMonth(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m, 1, 12, 0, 0);
    const last = new Date(dt.getFullYear(), dt.getMonth() + 1, 0, 12).getDate();
    dt.setDate(Math.min(d || 1, last));
    return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
}
function parseDateToISO(raw) {
    const s = raw.trim();
    let m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m)
        return `${m[1]}-${pad2(Number(m[2]))}-${pad2(Number(m[3]))}`;
    m = s.match(/(\d{1,2})[./](\d{1,2})[./](\d{2,4})/);
    if (m) {
        const year = m[3].length === 2 ? `20${m[3]}` : m[3];
        const d = Number(m[1]);
        const mo = Number(m[2]);
        if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31)
            return `${year}-${pad2(mo)}-${pad2(d)}`;
    }
    return null;
}
function parseNumber(raw) {
    const cleaned = raw.replace(/[\s\u00a0₽$€]/g, '').replace(',', '.').replace(/[^0-9.+-]/g, '');
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : NaN;
}
function splitCsvLine(line, sep) {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
            if (inQuotes && line[i + 1] === '"') {
                cur += '"';
                i++;
            }
            else {
                inQuotes = !inQuotes;
            }
        }
        else if (ch === sep && !inQuotes) {
            out.push(cur.trim());
            cur = '';
        }
        else {
            cur += ch;
        }
    }
    out.push(cur.trim());
    return out;
}
// 1. Разбор уведомлений Antarctic Wallet
function parseAntarctic(text, existing) {
    const blocks = text.split(/(?=\[\d{1,2}\.\d{1,2}\.\d{4}\s+\d{1,2}:\d{2}\]\s*Antarctic Wallet)/i);
    const hits = [];
    const usedSubIds = new Set();
    for (const block of blocks) {
        if (!/Antarctic Wallet/i.test(block) || !/Payment completed/i.test(block))
            continue;
        const dateMatch = block.match(/\[(\d{1,2}\.\d{1,2}\.\d{4})/);
        const amountMatch = block.match(/Amount:\s*([\d.,]+)\s*(USD|EUR|RUB)/i);
        const cardMatch = block.match(/Card:\s*([^\r\n]+)/i);
        if (!amountMatch)
            continue;
        const amount = Number(amountMatch[1].replace(',', '.'));
        const currency = amountMatch[2].toUpperCase();
        const lastDate = (dateMatch && parseDateToISO(dateMatch[1])) || new Date().toISOString().slice(0, 10);
        const nextCharge = addOneMonth(lastDate);
        const card = cardMatch ? cardMatch[1].trim() : 'Antarctic Wallet';
        // Ищем подходящую подписку в той же валюте с комиссией 0..10%
        const candidate = existing.find((s) => !usedSubIds.has(s.id) &&
            s.currency === currency &&
            amount >= s.amount &&
            amount <= s.amount * 1.1);
        if (candidate) {
            usedSubIds.add(candidate.id);
            const feePct = (((amount - candidate.amount) / candidate.amount) * 100).toFixed(1);
            hits.push({
                key: `aw-${lastDate}-${amount}-${candidate.id}`,
                source: 'antarctic',
                title: candidate.title,
                vendor: candidate.vendor,
                category: candidate.category,
                amount: candidate.amount,
                charged: amount,
                currency,
                lastDate,
                nextCharge,
                matchedSubId: candidate.id,
                matchedSubTitle: candidate.title,
                reason: `Antarctic Wallet (${card}) · обновить реальное списание (+${feePct}%)`,
            });
        }
        else {
            hits.push({
                key: `aw-${lastDate}-${amount}-${hits.length}`,
                source: 'antarctic',
                title: `Платёж ${card}`,
                vendor: 'Antarctic Wallet',
                category: 'software',
                amount,
                charged: amount,
                currency,
                lastDate,
                nextCharge,
                reason: `Antarctic Wallet (${card}) от ${lastDate}`,
            });
        }
    }
    return hits;
}
// 2. Разбор банковских выписок CSV (Т-Банк, Сбер, ВТБ, Альфа, простой CSV)
function parseBankCsv(text, existing) {
    const lines = text
        .replace(/^\uFEFF/, '')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
    if (lines.length < 2)
        return [];
    const headerLine = lines[0];
    const sep = (headerLine.match(/;/g)?.length || 0) >= (headerLine.match(/,/g)?.length || 0)
        ? ';'
        : headerLine.includes('\t')
            ? '\t'
            : ',';
    const headers = splitCsvLine(headerLine, sep).map((h) => h.toLowerCase());
    const idxDate = headers.findIndex((h) => /дата|date/.test(h));
    const idxAmount = headers.findIndex((h) => /сумма\s*платеж|сумма\s*операц|сумма|списан|amount/.test(h));
    const idxCurrency = headers.findIndex((h) => /валюта|currency/.test(h));
    const idxDesc = headers.findIndex((h) => /описан|назван|назначен|контрагент|merchant|description|title/.test(h));
    const idxStatus = headers.findIndex((h) => /статус|status/.test(h));
    if (idxDesc < 0 || idxAmount < 0)
        return [];
    const txs = [];
    for (let i = 1; i < lines.length; i++) {
        const cols = splitCsvLine(lines[i], sep);
        if (cols.length < 2)
            continue;
        if (idxStatus >= 0 && /fail|отклон|отмен|cancel/i.test(cols[idxStatus] || ''))
            continue;
        const rawAmount = parseNumber(cols[idxAmount] || '');
        if (!Number.isFinite(rawAmount) || rawAmount === 0)
            continue;
        // В выписках Т-Банка/Альфы списания отрицательные, в простом CSV — положительные
        const hasNegatives = lines.slice(1, 15).some((l) => /-\d/.test(l));
        if (hasNegatives && rawAmount > 0)
            continue; // пропускаем пополнения
        const amount = Math.round(Math.abs(rawAmount) * 100) / 100;
        const desc = (cols[idxDesc] || '').trim();
        if (!desc)
            continue;
        const currency = (idxCurrency >= 0 ? cols[idxCurrency] : 'RUB')?.toUpperCase().replace('₽', 'RUB') || 'RUB';
        const date = (idxDate >= 0 && parseDateToISO(cols[idxDate] || '')) || new Date().toISOString().slice(0, 10);
        txs.push({ date, amount, currency: ['RUB', 'USD', 'EUR', 'KZT', 'BYN'].includes(currency) ? currency : 'RUB', desc });
    }
    // Группируем по нормализованному названию / известному сервису
    const groups = new Map();
    for (const tx of txs) {
        const known = KNOWN_MERCHANTS.find((m) => m.re.test(tx.desc));
        const groupKey = known ? known.title.toLowerCase() : tx.desc.toLowerCase().replace(/[^a-zа-яё0-9]+/gi, ' ').trim();
        if (!groupKey)
            continue;
        const entry = groups.get(groupKey) || { txs: [], known };
        entry.txs.push(tx);
        groups.set(groupKey, entry);
    }
    const hits = [];
    for (const [groupKey, { txs: list, known }] of groups.entries()) {
        // Берём либо известные сервисы, либо повторяющиеся платежи (2+ раза)
        if (!known && list.length < 2)
            continue;
        const sorted = [...list].sort((a, b) => b.date.localeCompare(a.date));
        const latest = sorted[0];
        const title = known ? known.title : latest.desc.slice(0, 50);
        const matched = existing.find((s) => s.title.toLowerCase() === title.toLowerCase());
        hits.push({
            key: `bank-${groupKey}-${latest.amount}`,
            source: 'bank',
            title,
            vendor: known ? known.vendor : null,
            category: known ? known.category : 'other',
            amount: latest.amount,
            charged: null,
            currency: latest.currency,
            lastDate: latest.date,
            nextCharge: addOneMonth(latest.date),
            matchedSubId: matched?.id,
            matchedSubTitle: matched?.title,
            reason: matched
                ? `Уже есть в реестре · последнее списание ${latest.date}`
                : list.length >= 2
                    ? `Повторяется ${list.length} раз(а) · последнее ${latest.date}`
                    : `Известный сервис · списание ${latest.date}`,
        });
    }
    return hits;
}
export function parseStatementText(text, existing) {
    const trimmed = text.trim();
    if (!trimmed)
        return [];
    if (/Antarctic Wallet/i.test(trimmed)) {
        return parseAntarctic(trimmed, existing);
    }
    return parseBankCsv(trimmed, existing);
}
export async function decodeStatementFile(file) {
    const buf = await file.arrayBuffer();
    const utf8 = new TextDecoder('utf-8', { fatal: false }).decode(buf);
    // Если много символов замены  — это Windows-1251 (стандарт выписок Т-Банк / Сбер / Альфа)
    const badChars = (utf8.match(/\uFFFD/g) || []).length;
    if (badChars > 3) {
        try {
            return new TextDecoder('windows-1251').decode(buf);
        }
        catch {
            return utf8;
        }
    }
    return utf8;
}
