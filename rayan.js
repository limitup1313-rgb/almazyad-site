// ===== سهم مصرف الريان: السعر اليومي + الحاسبة + أدوات مشتركة للمساعد =====
(function () {
  const FLAG = {
    SA: '<svg viewBox="0 0 70 46"><rect width="70" height="46" fill="#006C35"/><rect x="17" y="29" width="36" height="3" rx="1.5" fill="#fff"/><rect x="20" y="14" width="30" height="9" rx="2" fill="#fff" opacity=".85"/></svg>',
    AE: '<svg viewBox="0 0 70 46"><rect width="70" height="46" fill="#fff"/><rect width="70" height="15.3" fill="#00732F"/><rect y="30.7" width="70" height="15.3" fill="#000"/><rect width="18" height="46" fill="#FF0000"/></svg>',
    KW: '<svg viewBox="0 0 70 46"><rect width="70" height="46" fill="#fff"/><rect width="70" height="15.3" fill="#007A3D"/><rect y="30.7" width="70" height="15.3" fill="#CE1126"/><path d="M0 0l18 15.3v15.4L0 46z" fill="#000"/></svg>',
    QA: '<svg viewBox="0 0 70 46"><rect width="70" height="46" fill="#8A1538"/><path d="M0 0h22l6 2.6-6 2.5 6 2.6-6 2.5 6 2.6-6 2.5 6 2.6-6 2.5 6 2.6-6 2.5 6 2.6-6 2.5 6 2.6-6 2.5 6 2.6-6 2.5 6 2.6-6 2.5 6 2.6-6 2.5 0 0H0z" fill="#fff"/></svg>',
    BH: '<svg viewBox="0 0 70 46"><rect width="70" height="46" fill="#CE1126"/><path d="M0 0h20l6 4.6-6 4.6 6 4.6-6 4.6 6 4.6-6 4.6 6 4.6-6 4.6 6 4.6-6 4.6H0z" fill="#fff"/></svg>',
    OM: '<svg viewBox="0 0 70 46"><rect width="70" height="46" fill="#DB161B"/><rect x="22" width="48" height="15.3" fill="#fff"/><rect x="22" y="30.7" width="48" height="15.3" fill="#008000"/></svg>'
  };
  const COUNTRIES = [
    { id: 'SA', name: 'السعودية', cc: '+966', cur: 'SAR', curName: 'ريال سعودي', dec: 2 },
    { id: 'AE', name: 'الإمارات', cc: '+971', cur: 'AED', curName: 'درهم إماراتي', dec: 2 },
    { id: 'KW', name: 'الكويت', cc: '+965', cur: 'KWD', curName: 'دينار كويتي', dec: 3 },
    { id: 'QA', name: 'قطر', cc: '+974', cur: 'QAR', curName: 'ريال قطري', dec: 2 },
    { id: 'BH', name: 'البحرين', cc: '+973', cur: 'BHD', curName: 'دينار بحريني', dec: 3 },
    { id: 'OM', name: 'عمان', cc: '+968', cur: 'OMR', curName: 'ريال عماني', dec: 3 }
  ].map(c => ({ ...c, flag: FLAG[c.id] }));

  const fmt = (n, dec = 2) => Number(n).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const todayKSA = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' });
  const dayLabel = d => d.date === todayKSA() ? 'اليوم'
    : 'يوم ' + new Date(d.date + 'T12:00:00').toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });

  let cache;
  const load = () => cache || (cache = fetch('data/rayan-price.json?t=' + Date.now(), { cache: 'no-store' })
    .then(r => r.ok ? r.json() : null).then(d => (d && d.price > 0 && d.rates) ? d : null).catch(() => null));

  // يحسب كل شي لعدد أسهم ودولة معينة
  function calc(d, shares, countryId) {
    const c = COUNTRIES.find(x => x.id === countryId) || COUNTRIES[0];
    const qar = Math.round(shares * d.price * 100) / 100;
    const div = shares === d.shares ? (d.accumulated_dividends || 0) : 0;
    const totalQar = Math.round((qar + div) * 100) / 100;
    const rate = d.rates[c.cur] || 1;
    return { c, shares, qar, div, totalQar, local: totalQar * rate };
  }

  let country = 'SA';
  try { country = localStorage.getItem('mz_country') || 'SA'; } catch (e) {}
  const setCountry = id => { country = id; try { localStorage.setItem('mz_country', id); } catch (e) {} };

  window.MZ_RAYAN = { COUNTRIES, fmt, dayLabel, load, calc, get country() { return country; }, setCountry };

  // ---------- الحاسبة في الصفحة الرئيسية ----------
  const box = document.getElementById('calc');
  if (!box) return;

  load().then(d => {
    if (!d) return;
    const $ = id => document.getElementById(id);
    const sharesIn = $('calc-shares'), chips = $('calc-countries');
    $('calc-day').innerHTML = `سعر إغلاق سهم مصرف الريان ${dayLabel(d)}: <b>${d.price.toFixed(3)}</b> ريال قطري`;
    sharesIn.value = d.shares;

    chips.innerHTML = COUNTRIES.map(c => `<button type="button" class="calc-chip" data-id="${c.id}" aria-pressed="false"><span class="calc-flag">${c.flag}</span>${c.name}</button>`).join('');

    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let anim, shown = 0;
    function countTo(target, dec) {
      cancelAnimationFrame(anim);
      const from = shown, start = performance.now(), dur = reduce ? 0 : 900;
      const step = t => {
        const p = dur ? Math.min(1, (t - start) / dur) : 1, e = 1 - Math.pow(1 - p, 3);
        shown = from + (target - from) * e;
        $('calc-main').textContent = fmt(shown, dec);
        if (p < 1) anim = requestAnimationFrame(step); else shown = target;
      };
      anim = requestAnimationFrame(step);
    }

    function render() {
      const n = Math.max(0, Math.min(10000000, Math.floor(Number(String(sharesIn.value).replace(/[٠-٩]/g, x => '٠١٢٣٤٥٦٧٨٩'.indexOf(x))) || 0)));
      const r = calc(d, n, country);
      chips.querySelectorAll('.calc-chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === country));
      countTo(r.local, r.c.dec);
      $('calc-cur').textContent = r.c.curName;
      let detail = `${n} سهم × ${d.price.toFixed(3)} = ${fmt(r.qar)} ريال قطري`;
      if (r.div > 0) detail += ` + أرباح متراكمة ${fmt(r.div)} = ${fmt(r.totalQar)} ريال قطري`;
      $('calc-detail').textContent = detail;
    }

    sharesIn.addEventListener('input', render);
    chips.addEventListener('click', e => { const b = e.target.closest('.calc-chip'); if (!b) return; setCountry(b.dataset.id); render(); });
    $('calc-sell').addEventListener('click', e => { e.preventDefault(); if (window.MZ_BOT) window.MZ_BOT.sell(); else location.hash = '#contact'; });

    box.hidden = false;
    // الرقم يبدأ يعد لما توصل الحاسبة للشاشة
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); render(); } }, { threshold: .3 });
      io.observe(box);
    } else render();
  });
})();
