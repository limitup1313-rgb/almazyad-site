// =====================================================================
//  مساعد المزيد - واجهة المحادثة في الموقع
//  أزرار جاهزة (مجانية وثابتة) + أسئلة حرة تروح للذكاء الاصطناعي
// =====================================================================

// ⬇️ حط هنا رابط الـWorker بعد ما تنشره في Cloudflare، بدون / في الآخر
//    مثال: 'https://almazyad-bot.xxxx.workers.dev'   (اتركه فاضي = الأزرار بس تشتغل)
const BOT_API = 'https://almazyad-bot.almazyad-office.workers.dev';
window.MZ_API = BOT_API;
// اختياري: مفتاح Cloudflare Turnstile العام (Site Key) لحماية الطلبات من البوتات المزعجة
const BOT_TURNSTILE = '';
window.MZ_TURNSTILE = BOT_TURNSTILE;

const BOT_WA = '966500251313';
(() => {
  const ICON = {
    bot: '<svg viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 17h6"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    send: '<svg viewBox="0 0 24 24"><path d="M3 11l18-8-8 18-2-8z"/></svg>',
  };

  // ردود الأزرار الجاهزة: ما تستهلك API وكلامها مضبوط 100%
  const QUICK = [
    { q: 'ارفع طلبي ✍️', form: true },
    { q: 'وش خدماتكم؟', a: 'نخدم مساهمي الاكتتابات الخليجية في:\n• بيع الأسهم بسعر السوق\n• تحصيل الأرباح المتراكمة\n• استرداد الفائض\n• بدل فاقد ووكالة الأسهم' },
    { q: 'كيف أبيع أسهمي؟', a: 'الخطوات بسيطة:\n1. تتواصل معنا بالواتساب أو تزور مكتبنا في الرياض\n2. نتحقق من أسهمك وأرباحك\n3. نكمل الإجراءات عبر جهات مرخصة\n4. تستلم فلوسك\n\nجهّز هويتك وأي ورقة من الاكتتاب إذا عندك 👍', wa: true },
    { q: 'عندي أرباح متراكمة؟', a: 'إذا اكتتبت وما بعت أسهمك، احتمال كبير يكون لك توزيعات ما استلمتها. تواصل معنا ونتحقق لك 🙏', wa: true },
    { q: 'كم الرسوم؟', a: 'الرسوم تختلف حسب نوع الخدمة، وخدمة العملاء يعطونك كل التفاصيل قبل ما تبدأ.', wa: true },
    { q: 'أوقات الدوام', a: 'نستقبلكم كل أيام الأسبوع من الساعة 8 صباحاً إلى الساعة 8 مساءً ما عدا يوم الجمعة\nرقم خدمة العملاء: 0500251313' },
    { q: 'مصرف الريان وبنك الريان نفس الشي؟', a: 'إيه نفس البنك ✅ مصرف الريان غيّر اسمه التجاري إلى "بنك الريان" في نوفمبر 2024، وأسهمك ما تغير عليها شي.' },
  ];

  const css = document.createElement('style');
  css.textContent = `
  .bot-fab{position:fixed;bottom:24px;left:24px;z-index:160;height:58px;padding:0 20px 0 16px;border-radius:40px;border:none;background:linear-gradient(135deg,#0B4F23,#117A34);color:#fff;font-family:inherit;font-weight:700;font-size:1rem;display:flex;align-items:center;gap:8px;cursor:pointer;box-shadow:0 10px 26px rgba(17,122,52,.4);transition:.3s}
  .bot-fab:hover{transform:translateY(-3px)}
  .bot-fab svg{width:28px;height:28px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round}
  .to-top{bottom:94px!important}
  .bot{position:fixed;bottom:96px;left:24px;z-index:170;width:min(380px,calc(100vw - 32px));height:min(600px,calc(100vh - 130px));background:#fff;border-radius:24px;box-shadow:0 20px 60px rgba(0,0,0,.25);display:flex;flex-direction:column;overflow:hidden;opacity:0;transform:translateY(20px) scale(.96);pointer-events:none;transition:.3s}
  .bot.open{opacity:1;transform:none;pointer-events:auto}
  .bot-head{background:linear-gradient(135deg,#0B4F23,#117A34);color:#fff;padding:16px 18px;display:flex;align-items:center;gap:12px}
  .bot-head .av{width:44px;height:44px;border-radius:14px;background:rgba(255,255,255,.18);display:grid;place-items:center}
  .bot-head .av svg{width:26px;height:26px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round}
  .bot-head b{display:block;font-size:1.05rem}
  .bot-head small{opacity:.85;display:flex;align-items:center;gap:6px}
  .bot-head small::before{content:"";width:8px;height:8px;border-radius:50%;background:#9EF0C4}
  .bot-head button{margin-right:auto;background:rgba(255,255,255,.15);border:none;width:36px;height:36px;border-radius:50%;cursor:pointer;display:grid;place-items:center}
  .bot-head button svg{width:18px;height:18px;stroke:#fff;stroke-width:2.5}
  .bot-body{flex:1;overflow-y:auto;padding:16px;background:#F4F6F4;display:flex;flex-direction:column;gap:10px}
  .msg{max-width:85%;padding:10px 14px;border-radius:18px;line-height:1.7;font-size:.95rem;white-space:pre-line;animation:msgIn .3s ease}
  .msg.b{background:#fff;align-self:flex-start;border-bottom-right-radius:6px;box-shadow:0 2px 8px rgba(0,0,0,.05)}
  .msg.u{background:#117A34;color:#fff;align-self:flex-end;border-bottom-left-radius:6px}
  .msg a.wa-link{display:inline-flex;margin-top:8px;background:#25D366;color:#fff;padding:6px 14px;border-radius:20px;font-weight:700;font-size:.88rem}
  .typing{display:flex;gap:4px;padding:14px 16px}
  .typing i{width:8px;height:8px;border-radius:50%;background:#9AB3A2;animation:blink 1.2s infinite}
  .typing i:nth-child(2){animation-delay:.2s}.typing i:nth-child(3){animation-delay:.4s}
  @keyframes blink{0%,80%,100%{opacity:.3}40%{opacity:1}}
  @keyframes msgIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  .quick{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:6px;padding:10px 12px;background:#fff;border-top:1px solid #E4ECE6;scrollbar-width:none}.quick::-webkit-scrollbar{display:none}
  .quick button{flex-shrink:0;white-space:nowrap;border:1.5px solid #117A34;background:#fff;color:#117A34;border-radius:20px;padding:6px 12px;font-family:inherit;font-size:.85rem;cursor:pointer;transition:.2s}
  .quick button:hover{background:#117A34;color:#fff}
  .quick button:first-child{background:#117A34;color:#fff}
  .msg .flags{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}
  .msg .flags button{display:flex;align-items:center;gap:5px;justify-content:center;font-family:inherit;font-size:.8rem;font-weight:700;padding:7px 4px;border-radius:10px;border:1.5px solid #117A34;background:#fff;color:#0B4F23;cursor:pointer}
  .msg .flags button:hover{background:#117A34;color:#fff}
  .msg .flags svg{width:20px;height:13px;border-radius:2px;flex-shrink:0}
  .msg .sh{display:flex;gap:6px;margin-top:8px}.msg .sh input{flex:1;min-width:0;font-family:inherit;font-size:1rem;font-weight:700;text-align:center;padding:7px;border:1.5px solid #117A34;border-radius:10px}
  .msg .sh button{font-family:inherit;font-weight:700;border:none;border-radius:10px;background:#117A34;color:#fff;padding:7px 14px;cursor:pointer}
  .msg.val b.big{display:block;font-size:1.35rem;color:#0B4F23;margin:4px 0}
  .bot-in{display:flex;gap:8px;padding:12px;border-top:1px solid #E4ECE6;background:#fff}
  .bot-in input{flex:1;border:2px solid #DDE5DF;border-radius:24px;padding:10px 16px;font-family:inherit;font-size:.95rem;outline:none}
  .bot-in input:focus{border-color:#117A34}
  .bot-in button{width:46px;height:46px;border-radius:50%;border:none;background:#117A34;cursor:pointer;display:grid;place-items:center;flex-shrink:0}
  .bot-in button svg{width:22px;height:22px;stroke:#fff;fill:none;stroke-width:2;stroke-linejoin:round;transform:scaleX(-1)}
  .bot-in button:disabled{opacity:.5}
  .lead{background:#fff;border:2px solid #CFE3D6;border-radius:18px;padding:14px;align-self:stretch;animation:msgIn .3s ease}
  .lead b{display:block;color:#0B4F23;margin-bottom:8px}
  .lead input,.lead select{width:100%;border:1.5px solid #DDE5DF;border-radius:12px;padding:9px 12px;font-family:inherit;font-size:.9rem;margin-bottom:8px;background:#F8FAF8}
  .lead input:focus,.lead select:focus{outline:none;border-color:#117A34;background:#fff}
  .lead .row{display:flex;gap:8px}.lead .row > *{flex:1}.lead .row.ph select{flex:0 0 36%}
  .lead label.ok{display:flex;gap:8px;align-items:flex-start;font-size:.8rem;color:#5F6E64;margin:4px 0 10px;line-height:1.6}
  .lead label.ok input{width:auto;margin-top:4px}
  .lead .hp{position:absolute;left:-9999px}
  .lead button{width:100%;border:none;background:#117A34;color:#fff;border-radius:14px;padding:11px;font-family:inherit;font-weight:700;font-size:.95rem;cursor:pointer}
  .lead button:disabled{opacity:.6}
  .lead .err{color:#C0392B;font-size:.85rem;margin-bottom:6px;min-height:1em}
  .bot-note{font-size:.72rem;color:#7A8B80;text-align:center;padding:0 12px 8px;background:#fff}
  @media (max-width:640px){.bot-fab span{display:none}.bot-fab{padding:0;width:58px;justify-content:center}.bot{left:16px;bottom:90px}}
  `;
  document.head.appendChild(css);

  const fab = document.createElement('button');
  fab.className = 'bot-fab'; fab.setAttribute('aria-label', 'المساعد الذكي');
  fab.innerHTML = ICON.bot + '<span>اسأل مساعد المزيد</span>';
  const box = document.createElement('div');
  box.className = 'bot'; box.setAttribute('role', 'dialog');
  box.innerHTML = `
    <div class="bot-head"><div class="av">${ICON.bot}</div><div><b>مساعد المزيد</b><small>متواجد الحين</small></div><button aria-label="إغلاق">${ICON.close}</button></div>
    <div class="bot-body"></div>
    <div class="quick"></div>
    <form class="bot-in"><input placeholder="${BOT_API ? 'اكتب سؤالك هنا...' : 'اختار من الأسئلة فوق 👆'}" maxlength="600" ${BOT_API ? '' : 'disabled'}><button aria-label="إرسال" ${BOT_API ? '' : 'disabled'}>${ICON.send}</button></form>
    <div class="bot-note">مساعد ذكاء اصطناعي ممكن يغلط، وردوده معلومات عامة فقط. <a href="terms.html" target="_blank" style="color:inherit;text-decoration:underline">الشروط</a></div>`;
  document.body.append(fab, box);

  const body = box.querySelector('.bot-body'), quick = box.querySelector('.quick');
  const form = box.querySelector('form'), input = form.querySelector('input'), sendBtn = form.querySelector('button');
  const history = []; // المحادثة اللي تروح للذكاء الاصطناعي
  let started = false, busy = false;

  const waLink = () => `<a class="wa-link" href="https://wa.me/${BOT_WA}" target="_blank" rel="noopener">كلّم خدمة العملاء واتساب</a>`;
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function add(text, who, wa) {
    const m = document.createElement('div');
    m.className = 'msg ' + who;
    m.innerHTML = esc(text) + (wa ? '<br>' + waLink() : '');
    body.appendChild(m); body.scrollTop = body.scrollHeight;
  }
  function typing(on) {
    let t = body.querySelector('.typing');
    if (on && !t) { t = document.createElement('div'); t.className = 'msg b typing'; t.innerHTML = '<i></i><i></i><i></i>'; body.appendChild(t); }
    if (!on && t) t.remove();
    body.scrollTop = body.scrollHeight;
  }

  // ---------- كم تسوى أسهمي؟ (سعر الريان اليومي) ----------
  function msgEl(html) { const m = document.createElement('div'); m.className = 'msg b'; m.innerHTML = html; body.appendChild(m); body.scrollTop = body.scrollHeight; return m; }
  function sharesFlow() {
    const R = window.MZ_RAYAN;
    if (!R) { add('تقدر تعرف قيمة أسهمك من خدمة العملاء 👇', 'b', true); return; }
    add('كم تسوى أسهمي؟', 'u'); typing(true);
    R.load().then(d => {
      typing(false);
      if (!d) { add('ما قدرت أجيب سعر السهم الحين 🙏 كلّم خدمة العملاء ويعطونك القيمة', 'b', true); return; }
      const m = msgEl('من أي دولة أنت؟ عشان أعطيك القيمة بعملتك 👇<div class="flags">' + R.COUNTRIES.map(c => `<button type="button" data-id="${c.id}">${c.flag}${c.name}</button>`).join('') + '</div>');
      m.querySelectorAll('.flags button').forEach(b => b.onclick = () => {
        const c = R.COUNTRIES.find(x => x.id === b.dataset.id); R.setCountry(c.id);
        m.querySelector('.flags').remove(); add(c.name, 'u');
        const q = msgEl('كم عدد أسهمك في مصرف الريان؟ أغلب مكتتبين 2006 عندهم 1410 سهم<div class="sh"><input type="number" inputmode="numeric" min="1" dir="ltr" value="' + d.shares + '"><button type="button">احسب</button></div>');
        const inp = q.querySelector('input'), go = q.querySelector('button');
        const run = () => {
          const n = Math.floor(Number(inp.value) || 0); if (n <= 0) { inp.focus(); return; }
          q.querySelector('.sh').remove(); add(n + ' سهم', 'u');
          const r = R.calc(d, n, c.id);
          const v = msgEl('');
          v.classList.add('val');
          v.innerHTML = `سعر إغلاق سهم مصرف الريان ${R.dayLabel(d)}: ${d.price.toFixed(3)} ريال قطري<br>${n} سهم × ${d.price.toFixed(3)} = ${R.fmt(r.qar)} ريال قطري` +
            (r.div > 0 ? `<br>+ أرباح متراكمة: ${R.fmt(r.div)} ريال قطري` : '') +
            `<b class="big">≈ ${R.fmt(r.local, c.dec)} ${c.curName}</b><small>قيمة تقريبية بسعر الإغلاق، قبل الرسوم<br>🕐 يتحدث السعر كل يوم الساعة 1:20 الظهر بتوقيت السعودية (من الأحد للخميس)</small>`;
          history.push({ role: 'user', content: `كم تسوى ${n} سهم؟ (${c.name})` }, { role: 'assistant', content: `قيمتها تقريباً ${R.fmt(r.local, c.dec)} ${c.curName} بسعر إغلاق ${d.price}` });
          if (BOT_API) offerLead({ type: 'بيع أسهم', ipo: 'بنك الريان (قطر)' });
        };
        go.onclick = run; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); run(); } };
        inp.focus();
      });
    });
  }
  { const b = document.createElement('button'); b.type = 'button'; b.textContent = '💰 كم تسوى أسهمي؟'; b.onclick = sharesFlow; quick.appendChild(b); }

  QUICK.forEach(item => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = item.q;
    b.onclick = () => {
      if (item.form) { add(item.q, 'u'); showLead(); return; }
      add(item.q, 'u'); typing(true);
      setTimeout(() => { typing(false); add(item.a, 'b', item.wa); if (item.wa && BOT_API) offerLead(); history.push({ role: 'user', content: item.q }, { role: 'assistant', content: item.a }); }, 600);
    };
    quick.appendChild(b);
  });

  // ---------- نموذج رفع الطلب ----------
  const TYPES = ['بيع أسهم', 'تحصيل أرباح', 'بيع أسهم وتحصيل أرباح', 'استرداد فائض', 'بدل فاقد أو وكالة', 'استفسار'];
  const IPOS = ['بنك الريان (قطر)', 'دانة غاز (الإمارات)', 'رأس الخيمة العقارية (الإمارات)', 'اكتتاب بحريني', 'اكتتاب سوداني', 'غير متأكد'];
  const opts = (arr, ph) => `<option value="">${ph}</option>` + arr.map(v => `<option>${v}</option>`).join('');

  function loadTurnstile(cb) {
    if (window.turnstile) return cb();
    const sc = document.createElement('script');
    sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    sc.onload = cb; document.head.appendChild(sc);
  }


  // أرقام الخليج: مفتاح الدولة + تجهيز الرقم بصيغة دولية
  const CC = [['+966','🇸🇦 السعودية'],['+971','🇦🇪 الإمارات'],['+965','🇰🇼 الكويت'],['+974','🇶🇦 قطر'],['+973','🇧🇭 البحرين'],['+968','🇴🇲 عمان']];
  const ccOpts = CC.map(([c, n]) => `<option value="${c}" title="${n.split(' ')[1]}">${n.split(' ')[0]} ${c}</option>`).join('');
  const fullPhone = (cc, raw) => {
    let d = String(raw || '').replace(/[٠-٩]/g, x => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/[^\d+]/g, '');
    if (d.startsWith('00')) d = '+' + d.slice(2);
    if (d.startsWith('+')) return d;
    return cc + d.replace(/^0+/, '');
  };
  window.MZ_CC_OPTS = ccOpts; window.mzPhone = fullPhone;

  function offerLead(pre) {
    const m = document.createElement('div'); m.className = 'msg b';
    m.innerHTML = 'تبغى ترفع طلبك الحين وخدمة العملاء يتواصلون معك؟<br><button type="button" class="wa-link" style="border:none;cursor:pointer;background:#117A34;font-family:inherit;display:inline-block;padding:8px 16px;margin-top:8px;border-radius:10px">ارفع طلبي ✍️</button>';
    m.querySelector('button').onclick = () => { m.querySelector('button').remove(); showLead(pre); };
    body.appendChild(m); body.scrollTop = body.scrollHeight;
  }

  function showLead(pre) {
    if (!BOT_API) { add('تقدر ترفع طلبك مباشرة مع خدمة العملاء على الواتساب 👇', 'b', true); return; }
    const f = document.createElement('form'); f.className = 'lead';
    f.innerHTML = `<b>📝 بيانات طلبك</b>
      <input name="name" placeholder="الاسم" maxlength="60" required>
      <div class="row ph"><input name="phone" type="tel" inputmode="tel" dir="ltr" placeholder="رقم الجوال" maxlength="20" required><select name="cc" dir="ltr" aria-label="مفتاح الدولة">${ccOpts}</select></div>
      <select name="type" required>${opts(TYPES, 'نوع الطلب')}</select>
      <select name="ipo">${opts(IPOS, 'الاكتتاب')}</select>
      <div class="row"><input name="city" placeholder="المدينة" maxlength="40"><select name="time"><option value="">وقت التواصل</option><option>صباحاً</option><option>مساءً</option><option>أي وقت</option></select></div>
      <input class="hp" name="website" tabindex="-1" autocomplete="off">
      <label class="ok"><input type="checkbox" name="consent" required> <span>أوافق إن مكتب المزيد يتواصل معي ويستخدم بياناتي لخدمة طلبي فقط، حسب <a href="privacy.html" target="_blank" style="color:#117A34;text-decoration:underline">سياسة الخصوصية</a></span></label>
      <div class="ts"></div>
      <div class="err"></div>
      <button>إرسال الطلب</button>`;
    f.onsubmit = async e => {
      e.preventDefault();
      const fd = new FormData(f), btn = f.querySelector('button'), err = f.querySelector('.err');
      const payload = { name: fd.get('name'), phone: fullPhone(fd.get('cc'), fd.get('phone')), type: fd.get('type'), ipo: fd.get('ipo'), city: fd.get('city'), time: fd.get('time'), website: fd.get('website'), consent: !!fd.get('consent'), source: 'bot', turnstile: fd.get('cf-turnstile-response') || '' };
      btn.disabled = true; btn.textContent = 'جاري الإرسال...'; err.textContent = '';
      try {
        const r = await fetch(BOT_API + '/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const d = await r.json();
        if (!d.ok) throw new Error(d.error || 'خطأ');
        f.remove();
        add(`✅ وصلنا طلبك، ورقمه ${d.ref}\nخدمة العملاء بيتواصلون معك قريب ويعطونك كل التفاصيل والسعر 🙏`, 'b');
        history.push({ role: 'assistant', content: 'تم رفع طلب العميل برقم ' + d.ref });
      } catch (ex) {
        err.textContent = ex.message && ex.message !== 'Failed to fetch' ? ex.message : 'ما قدرنا نرسل الطلب، جرب مرة ثانية أو كلمنا واتساب';
        btn.disabled = false; btn.textContent = 'إرسال الطلب';
      }
    };
    // تعبئة تلقائية: مفتاح الدولة من اختيار العميل، ونوع الطلب إذا جا من الحاسبة
    const R = window.MZ_RAYAN;
    if (R) { const c = R.COUNTRIES.find(x => x.id === R.country); if (c) f.cc.value = c.cc; }
    if (pre && pre.type) f.type.value = pre.type;
    if (pre && pre.ipo) f.ipo.value = pre.ipo;
    body.appendChild(f); body.scrollTop = body.scrollHeight;
    f.querySelector('input').focus();
    if (BOT_TURNSTILE) loadTurnstile(() => window.turnstile.render(f.querySelector('.ts'), { sitekey: BOT_TURNSTILE, size: 'flexible' }));
  }

  function toggle(open) {
    box.classList.toggle('open', open);
    if (open && !started) {
      started = true;
      add('هلا والله 👋 أنا مساعد مكتب المزيد.\nأقدر أساعدك في بيع أسهمك وتحصيل أرباحك من بنك الريان والاكتتابات الخليجية.\nاختار سؤال من تحت' + (BOT_API ? ' أو اكتب سؤالك 👇' : ' 👇'), 'b');
    }
    if (open && BOT_API) setTimeout(() => input.focus(), 300);
  }
  fab.onclick = () => toggle(!box.classList.contains('open'));
  box.querySelector('.bot-head button').onclick = () => toggle(false);

  form.onsubmit = async e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || busy || !BOT_API) return;
    input.value = ''; add(text, 'u');
    history.push({ role: 'user', content: text });
    busy = true; sendBtn.disabled = true; typing(true);
    try {
      const r = await fetch(BOT_API + '/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-10) }) });
      const d = await r.json();
      const reply = d.reply || 'صار خلل بسيط 🙏 كلمنا على الواتساب';
      typing(false); add(reply, 'b', /واتساب|0500251313/.test(reply));
      history.push({ role: 'assistant', content: reply });
      if (d.form) showLead();
    } catch {
      typing(false); add('ما قدرت أوصل للمساعد الحين 🙏 تقدر تكلم خدمة العملاء مباشرة', 'b', true);
      history.pop();
    }
    busy = false; sendBtn.disabled = false; input.focus();
  };

  window.MZ_BOT = { open: () => toggle(true), sell: () => { toggle(true); add('أبي أبيع أسهمي', 'u'); showLead({ type: 'بيع أسهم', ipo: 'بنك الريان (قطر)' }); } };

  // أي رابط في الموقع عليه data-open-bot يفتح المساعد
  document.querySelectorAll('[data-open-bot]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); toggle(true); }));
})();
