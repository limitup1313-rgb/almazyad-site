// ============ مكتب المزيد - main.js ============
const $ = id => document.getElementById(id);
const WA = '966500251313';

// السنة في الفوتر
if ($('year')) $('year').textContent = new Date().getFullYear();

// قائمة الجوال
const burger = $('burger'), menu = $('menu');
if (burger && menu) {
  burger.onclick = () => { burger.classList.toggle('open'); menu.classList.toggle('open'); };
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { burger.classList.remove('open'); menu.classList.remove('open'); }));
}

// ظل الهيدر + زر للأعلى + الرابط النشط
const header = $('header'), toTop = $('toTop');
const links = menu ? [...menu.querySelectorAll('a[href^="#"]')] : [];
addEventListener('scroll', () => {
  if (header) header.classList.toggle('scrolled', scrollY > 30);
  if (toTop) toTop.classList.toggle('show', scrollY > 600);
  if (!links.length) return;
  let current = 'home';
  document.querySelectorAll('section[id]').forEach(s => { if (scrollY >= s.offsetTop - 120) current = s.id; });
  links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
});
if (toTop) toTop.onclick = () => scrollTo({ top: 0 });

// النص المتغير في البانر
const rot = $('rotating');
if (rot) {
  const phrases = ['بيع أسهمك بسعر السوق', 'حصّل أرباحك المتراكمة', 'خدمة مساهمي الاكتتابات الخليجية منذ 2006'];
  let pi = 0;
  setInterval(() => {
    rot.classList.add('hide');
    setTimeout(() => { pi = (pi + 1) % phrases.length; rot.textContent = phrases[pi]; rot.classList.remove('hide'); }, 500);
  }, 4000);
}

// حركة الظهور + عداد الأرقام
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    e.target.querySelectorAll('.count').forEach(c => {
      const to = +c.dataset.to, start = performance.now(), dur = 1800;
      const tick = t => {
        const p = Math.min((t - start) / dur, 1);
        c.textContent = Math.floor(to * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.unobserve(e.target);
  });
}, { threshold: .15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// سلايدر آراء العملاء
const track = $('track');
if (track) {
  const slides = track.children;
  let idx = 0;
  const perView = () => innerWidth <= 640 ? 1 : innerWidth <= 980 ? 2 : 4;
  const go = i => {
    const max = Math.max(0, slides.length - perView());
    idx = i > max ? 0 : i < 0 ? max : i;
    const w = slides[0].getBoundingClientRect().width + 20;
    track.style.transform = `translateX(${idx * w}px)`;
  };
  $('next').onclick = () => go(idx + 1);
  $('prev').onclick = () => go(idx - 1);
  let auto = setInterval(() => go(idx + 1), 3500);
  track.onmouseenter = () => clearInterval(auto);
  track.onmouseleave = () => auto = setInterval(() => go(idx + 1), 3500);
  addEventListener('resize', () => go(idx));

  const lb = $('lightbox');
  track.querySelectorAll('img').forEach(img => img.onclick = () => { lb.querySelector('img').src = img.src; lb.classList.add('show'); });
  lb.onclick = () => lb.classList.remove('show');
}

// الفورم: إذا البوت مربوط يرفع الطلب للنظام، وإلا يفتح واتساب برسالة جاهزة
const form = $('form');
const FORM_MAP = {
  'بيع أسهم بنك الريان': ['بيع أسهم', 'بنك الريان (قطر)'],
  'تحصيل أرباح بنك الريان': ['تحصيل أرباح', 'بنك الريان (قطر)'],
  'اكتتاب إماراتي (دانة غاز وغيرها)': ['استفسار', 'دانة غاز (الإمارات)'],
  'اكتتاب بحريني': ['استفسار', 'اكتتاب بحريني'],
  'اكتتاب سوداني': ['استفسار', 'اكتتاب سوداني'],
  'استفسار عام': ['استفسار', ''],
};
if (form) form.onsubmit = async e => {
  e.preventDefault();
  const v = id => $(id).value.trim();
  const btn = form.querySelector('button');
  if (window.MZ_API) {
    const [type, ipo] = FORM_MAP[v('type')] || ['استفسار', ''];
    btn.disabled = true;
    try {
      const r = await fetch(window.MZ_API + '/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: v('name'), phone: (window.mzPhone ? window.mzPhone(v('cc'), v('phone')) : v('phone')), type, ipo, note: v('msg'), consent: true, source: 'form', turnstile: (form.querySelector('[name="cf-turnstile-response"]') || {}).value || '' }) });
      const d = await r.json();
      if (!d.ok) throw new Error(d.error);
      form.innerHTML = `<h3>✅ وصلنا طلبك</h3><p>رقم طلبك ${d.ref}، وخدمة العملاء بيتواصلون معك قريب 🙏</p>`;
      return;
    } catch (ex) { alertBox(ex.message); btn.disabled = false; return; }
  }
  const text = `السلام عليكم\nالاسم: ${v('name')}\nالجوال: ${window.mzPhone ? window.mzPhone(v('cc'), v('phone')) : v('phone')}\nنوع الطلب: ${v('type')}` + (v('msg') ? `\nملاحظات: ${v('msg')}` : '');
  open(`https://wa.me/${WA}?text=` + encodeURIComponent(text), '_blank');
};
// تحقق Turnstile للفورم إذا مفعل
addEventListener('load', () => {
  if (!form || !window.MZ_API || !window.MZ_TURNSTILE) return;
  const box = document.createElement('div'); box.style.marginBottom = '14px';
  form.querySelector('button').before(box);
  const go = () => window.turnstile.render(box, { sitekey: window.MZ_TURNSTILE, size: 'flexible' });
  if (window.turnstile) return go();
  const sc = document.createElement('script');
  sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; sc.onload = go; document.head.appendChild(sc);
});
function alertBox(msg) {
  let p = form.querySelector('.form-err');
  if (!p) { p = document.createElement('p'); p.className = 'form-err'; p.style.cssText = 'color:#C0392B;margin-bottom:10px'; form.querySelector('button').before(p); }
  p.textContent = msg || 'ما قدرنا نرسل الطلب، جرب مرة ثانية أو كلمنا واتساب';
}

// الأسئلة الشائعة: سؤال واحد مفتوح بكل مرة
document.querySelectorAll('.faq details').forEach(d => d.addEventListener('toggle', () => {
  if (d.open) document.querySelectorAll('.faq details').forEach(o => { if (o !== d) o.open = false; });
}));

// ===== سعر إغلاق سهم الريان (يتحدث تلقائياً كل يوم تداول) =====
(async () => {
  const box = document.getElementById('rayan-price');
  if (!box) return;
  try {
    const r = await fetch('data/rayan-price.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return;
    const d = await r.json();
    if (!(d && d.price > 0)) return;
    const money = n => Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const $ = id => document.getElementById(id);
    const day = new Date(d.date + 'T12:00:00').toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    $('rp-date').textContent = 'إغلاق يوم ' + day;
    $('rp-price').textContent = Number(d.price).toFixed(3);
    $('rp-shares').textContent = d.shares;
    $('rp-calc').textContent = d.shares + ' × ' + Number(d.price).toFixed(3);
    $('rp-value').textContent = money(d.value);
    if (d.accumulated_dividends > 0) { $('rp-div').textContent = money(d.accumulated_dividends); $('rp-div-row').hidden = false; }
    $('rp-total').textContent = money(d.total);
    box.hidden = false;
  } catch (e) { /* إذا ما وصل السعر، القسم يظل مخفي */ }
})();
