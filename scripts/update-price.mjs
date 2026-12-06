// يجيب سعر إغلاق سهم الريان (MARK) ويحسب قيمة الأسهم، ويحفظها في data/rayan-price.json
import fs from 'node:fs';

const CONFIG = 'data/rayan-config.json';
const OUT = 'data/rayan-price.json';
const cfg = JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
const shares = Number(cfg.shares);
const dividends = Number(cfg.accumulated_dividends || 0);

const url = 'https://query1.finance.yahoo.com/v8/finance/chart/MARK.QA?range=5d&interval=1d';
const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (almazyadoffice.com price updater)' } });
if (!res.ok) throw new Error('مصدر السعر رد بخطأ ' + res.status);
const meta = (await res.json())?.chart?.result?.[0]?.meta;
const price = Number(meta?.regularMarketPrice);
const when = Number(meta?.regularMarketTime);

// حماية: لا نكتب رقم غريب أبداً
if (!(price > 0.5 && price < 20)) throw new Error('سعر غير منطقي: ' + price);
if (meta?.symbol !== 'MARK.QA' || meta?.currency !== 'QAR') throw new Error('بيانات لسهم ثاني');

const date = new Date(when * 1000).toLocaleDateString('en-CA', { timeZone: 'Asia/Qatar' }); // YYYY-MM-DD
const round2 = n => Math.round(n * 100) / 100;
const value = round2(shares * price);
const data = {
  symbol: 'MARK',
  date,
  price: Number(price.toFixed(3)),
  shares,
  value,
  accumulated_dividends: round2(dividends),
  total: round2(value + dividends),
  currency: 'QAR',
  updated_at: new Date().toISOString()
};
fs.writeFileSync(OUT, JSON.stringify(data, null, 2) + '\n');
console.log(JSON.stringify(data));
