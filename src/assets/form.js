const form = document.querySelector('#quote');
const T = JSON.parse(document.querySelector('#t').textContent);
const API = 'https://engxpijppqnlzlxxztjc.supabase.co/functions/v1/submit-clean-request';
const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVuZ3hwaWpwcHFubHpseHh6dGpjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTExMDgyODAsImV4cCI6MjEwNjY4NDI4MH0.Antrrx1EEXic4o9cFnyKFUinYKthHLvrvwS_tHviWzw';
const $ = (s) => form.querySelector(s);
const started = Date.now();
const steps = [$('#step1'), $('#step2')];
const val = (n) => { const e = form.elements[n]; return (e?.value ?? '').trim(); };

const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
form.elements.date.min = today.toISOString().slice(0, 10);

function sync() {
  const s = val('service');
  $('#freq').hidden = !(s === 'home' || s === 'office');
  $('#move').hidden = s !== 'moveout';
  $('#price').textContent = !s ? '' : s === 'office' ? T.pq : s === 'home' && val('frequency') !== 'once' ? T.p35 : T.p40;
}
form.addEventListener('change', sync);
window.addEventListener('pageshow', sync);
sync();

function error(name, text) {
  $(`#e-${name}`).textContent = text;
  const el = form.elements[name];
  (el instanceof RadioNodeList ? [...el] : [el]).forEach((x) => text ? x.setAttribute('aria-invalid', 'true') : x.removeAttribute('aria-invalid'));
}
const rules = {
  service: (v) => v ? '' : T.eService,
  city: (v) => v ? '' : T.eCity,
  size: (v) => v ? '' : T.eSize,
  name: (v) => v.length > 1 ? '' : T.eName,
  phone: (v) => v.replace(/\D/g, '').length > 5 ? '' : T.ePhone,
  email: (v) => !v || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? '' : T.eEmail,
};
function check(names) {
  let first;
  for (const n of names) {
    const t = rules[n](val(n)); error(n, t);
    if (t && !first) first = form.elements[n];
  }
  if (first && first.name === 'email') $('.opt').open = true;
  if (first) (first instanceof RadioNodeList ? first[0] : first).focus();
  return !first;
}
Object.keys(rules).forEach((n) => form.addEventListener('input', (e) => { if (e.target.name === n && $(`#e-${n}`).textContent) error(n, rules[n](val(n))); }));

function show(i) {
  steps.forEach((s, k) => { s.hidden = k !== i; });
  $('#count').textContent = `${i + 1} / 2`;
  form.scrollIntoView({ block: 'start' });
}
$('#next').addEventListener('click', () => { if (check(['service', 'city', 'size'])) { show(1); form.elements.name.focus({ preventScroll: true }); } });
$('#back').addEventListener('click', () => show(0));

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  if (!steps[0].hidden) { $('#next').click(); return; }
  if (!check(['name', 'phone', 'email'])) return;
  const b = $('#send'); b.disabled = true; b.textContent = T.sending; $('#fail').hidden = true;
  const s = val('service');
  let ok = false;
  try {
    const r = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: `Bearer ${KEY}` },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        service: s, city: val('city'), size: val('size'),
        frequency: s === 'home' || s === 'office' ? val('frequency') || 'once' : 'once',
        needs_move: s === 'moveout' && form.elements.needs_move.checked,
        name: val('name'), phone: val('phone'), email: val('email'), address: val('address'),
        date: val('date'), message: val('message'), website: val('website'),
        lang: document.documentElement.lang, page: location.pathname, elapsed: Date.now() - started,
      }),
    });
    ok = r.ok && (await r.json()).success === true;
  } catch { /* shown below */ }
  b.disabled = false; b.textContent = T.send;
  if (!ok) { $('#fail').hidden = false; $('#fail').focus(); return; }
  steps[1].hidden = true; $('.fhead').hidden = true; $('#done').hidden = false; $('#done').focus();
  form.scrollIntoView({ block: 'start' });
});

document.querySelectorAll('[data-s]').forEach((a) => a.addEventListener('click', () => {
  if (!$('#done').hidden) return;
  $(`[value=${a.dataset.s}]`).checked = true; error('service', ''); sync();
  if (steps[0].hidden) show(0);
}));

const bar = document.querySelector('.bar');
new IntersectionObserver(([e]) => bar.classList.toggle('off', e.isIntersecting), { rootMargin: '-15% 0px -15%' }).observe(form);
