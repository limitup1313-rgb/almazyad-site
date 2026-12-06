// يجيب سعر إغلاق سهم الريان (MARK) وأسعار عملات الخليج، ويحفظها في data/rayan-price.json
import fs from 'node:fs';

const CONFIG = 'data/rayan-config.json';
const OUT = 'data/rayan-price.json';
const cfg = JSON.parse(fs.readFileSync(CONFIG, 'utf8'));

async function yahoo(symbol) {
  const r = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=5d&interval=1d`,
    { headers: { 'User-Agent': 'Mozilla/5.0 (almazyadoffice.com price updater)' } });
  if (!r.ok) throw new Error(symbol + ' رد بخطأ ' + r.status);
  const meta = (await r.json())?.chart?.result?.[0]?.meta;
  if (!meta) throw new Error(symbol + ' بدون بيانات');
  return meta;
}

// 1) سعر السهم
const m = await yahoo('MARK.QA');
const price = Number(m.regularMarketPrice);
if (m.symbol !== 'MARK.QA' || m.currency !== 'QAR') throw new Error('بيانات لسهم ثاني');
if (!(price > 0.5 && price < 20)) throw new Error('سعر غير منطقي: ' + price);
const date = new Date(Number(m.regularMarketTime) * 1000).toLocaleDateString('en-CA', { timeZone: 'Asia/Qatar' });

// 2) العملات: كلها مربوطة بالدولار بسعر ثابت، إلا الدينار الكويتي نجيبه يومياً
const PER_USD = { QAR: 3.64, SAR: 3.75, AED: 3.6725, BHD: 0.376, OMR: 0.3845, KWD: 0.307 };
try {
  const k = Number((await yahoo('KWD=X')).regularMarketPrice);
  if (k > 0.25 && k < 0.4) PER_USD.KWD = k;
} catch (e) { console.log('الدينار الكويتي: استخدمنا السعر الاحتياطي'); }
const rates = {};
for (const [c, v] of Object.entries(PER_USD)) rates[c] = Number((v / PER_USD.QAR).toFixed(6)); // كم يساوي 1 ريال قطري

const round2 = n => Math.round(n * 100) / 100;
const shares = Number(cfg.shares);
const value = round2(shares * price);
const dividends = round2(Number(cfg.accumulated_dividends || 0));
const data = {
  symbol: 'MARK',
  date,
  price: Number(price.toFixed(3)),
  shares,
  value,
  accumulated_dividends: dividends,
  total: round2(value + dividends),
  currency: 'QAR',
  rates,
  updated_at: new Date().toISOString()
};
fs.writeFileSync(OUT, JSON.stringify(data, null, 2) + '\n');
console.log(JSON.stringify(data));
