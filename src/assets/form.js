const form = document.querySelector('#quote');
const T = JSON.parse(document.querySelector('#t').textContent);
const FN = 'https://engxpijppqnlzlxxztjc.supabase.co/functions/v1/';
const API = `${FN}submit-clean-request`;
const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVuZ3hwaWpwcHFubHpseHh6dGpjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTExMDgyODAsImV4cCI6MjEwNjY4NDI4MH0.Antrrx1EEXic4o9cFnyKFUinYKthHLvrvwS_tHviWzw';
const $ = (s) => form.querySelector(s);
const started = Date.now();
const steps = [$('#step1'), $('#step2')];
const val = (n) => { const e = form.elements[n]; return (e?.value ?? '').trim(); };

const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
form.elements.date.min = today.toISOString().slice(0, 10);

const preview = 'preview' in form.dataset;
const extras = () => [...form.querySelectorAll('[name=extras]:checked')].map((e) => e.value);
const label = (n, v) => form.querySelector(`[name=${n}][value="${v}"]`)?.closest('label').textContent.trim() ?? '';
const eur = new Intl.NumberFormat(document.documentElement.lang === 'fi' ? 'fi-FI' : 'en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const num = (h) => String(h).replace('.', document.documentElement.lang === 'fi' ? ',' : '.');
let hours = T.minh;
let payReady = preview; // online payment is offered only when the server says that Stripe answers
let wantNow = false;
const line = (tag, text) => { const e = document.createElement(tag); e.textContent = text; return e; };
const euro = (n) => Number.isInteger(n) ? eur.format(n) : eur2.format(n);
const eur2 = new Intl.NumberFormat(document.documentElement.lang === 'fi' ? 'fi-FI' : 'en-IE', { style: 'currency', currency: 'EUR' });
const included = (s) => s === 'moveout' || s === 'deep';
// The price of the chosen cleaning: { sum, pay, ... }, { quote: true } when a person must price it, or null when something is still missing.
function price() {
  const s = val('service'), f = val('frequency'), i = form.elements.size.selectedIndex - 1;
  if (!s || i < 0 || ((s === 'home' || s === 'office') && !f)) return null;
  const regular = s === 'home' && f !== 'once', per = regular || s === 'office';
  if (s === 'office') {
    const n = T.table.office[i];
    return n === null || f !== 'weekly' ? { quote: true, office: n !== null } : { sum: n, pay: Math.round(n * Math.round(T.vat * 1000) / 10) / 100, office: true, per };
  }
  const bring = val('supplies') === 'bring' && !included(s) ? T.bring : 0;
  if (val('mode') === 'hours') { const rate = regular ? T.rate.regular : T.rate.once; return { sum: hours * rate + bring, pay: hours * rate + bring, rate, per }; }
  const n = T.table[s === 'home' ? (regular ? 'regular' : 'once') : s][i];
  if (n === null || val('condition') === 'heavy') return { quote: true };
  const sum = n + bring + extras().reduce((t, e) => t + (T.extra[e] ?? 0), 0);
  return { sum, pay: sum, per };
}
const priceText = (p) => `${euro(p.sum)}${p.per ? T.per : ''}`;
function syncPay(p) {
  const now = form.querySelector('[name=pay][value=now]'), off = !payReady || !p || p.quote || val('city') === 'Other' || (val('mode') !== 'hours' && extras().includes('windows'));
  now.closest('label').hidden = off;
  if (off && now.checked) form.querySelector('[name=pay][value=quote]').checked = true;
  const v = val('pay'); $('#sec').hidden = v !== 'now';
  $('#send').textContent = v === 'now' ? `${T.sendPay} ${euro(p.pay)}` : v === 'after' ? T.sendBook : T.send;
}
$('#less').addEventListener('click', () => { hours -= 1; sync(); });
$('#plus').addEventListener('click', () => { hours += 1; sync(); });
function sync() {
  const s = val('service'), home = !!s && s !== 'office', sized = form.elements.size.selectedIndex > 0, box = $('#price');
  $('#freq').hidden = !(s === 'home' || s === 'office');
  $('#mode').hidden = !home; $('#refine').hidden = !home || !sized; $('#move').hidden = !home; $('#sup').hidden = included(s);
  const hourly = home && val('mode') === 'hours';
  $('#cond').hidden = hourly; $('#exs').hidden = hourly; if (hourly && included(s)) $('#refine').hidden = true;
  const byHour = home && val('mode') === 'hours', p = price();
  $('#hrs').hidden = !byHour; $('#hv').textContent = `${hours} h`; $('#less').disabled = hours <= T.minh; $('#plus').disabled = hours >= T.maxh;
  const move = home && form.elements.needs_move.checked;
  $('#addrs').hidden = !move; $('#addr1').hidden = move;
  syncPay(p); box.replaceChildren();
  if (!p) box.append(line('p', sized && s && !$('#freq').hidden && !val('frequency') ? T.eFrequency : T.start));
  else if (p.quote) box.append(line('p', p.office ? T.officeO : T.big));
  else {
    box.append(line('span', byHour ? T.hourly : T.fixed), line('strong', priceText(p)));
    box.append(line('small', p.office ? `${T.noteO} ${eur2.format(p.pay)}.` : byHour ? `${hours} h × ${euro(p.rate)}/h. ${T.noteH}` : T.note));
    const more = [included(s) ? T.incl : '', !byHour && extras().includes('windows') ? T.win : '', move ? T.plus : ''].filter(Boolean).join(' ');
    if (more) box.append(line('small', more));
  }
}
function summary() {
  const s = val('service'), p = price(), parts = [label('service', s), form.elements.city.selectedOptions[0].textContent, val('size')];
  if (!$('#freq').hidden) parts.push(label('frequency', val('frequency')));
  if (s !== 'office') {
    if (val('mode') !== 'hours') { if (val('condition') === 'heavy') parts.push(label('condition', 'heavy')); extras().forEach((x) => parts.push(label('extras', x))); }
    if (form.elements.needs_move.checked) parts.push(form.querySelector('#move span').firstChild.textContent);
    if (val('mode') === 'hours') parts.push(`${hours} h`);
  }
  if (p && !p.quote) parts.push(`${val('mode') === 'hours' && s !== 'office' ? T.hourly : T.fixed} ${priceText(p)}`);
  return parts.join(' · ');
}
let asked = preview;
async function askReady() {
  if (asked) return; asked = true;
  try { payReady = (await (await fetch(`${FN}clean-stripe`, { signal: AbortSignal.timeout(9000) })).json()).ready === true; } catch { /* stays hidden */ }
  if (payReady && wantNow) form.querySelector('[name=pay][value=now]').checked = true;
  sync();
}
form.addEventListener('change', askReady);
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
  frequency: (v) => v || $('#freq').hidden ? '' : T.eFrequency,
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
  if (first && first.name === 'email') $('#step2 .opt').open = true;
  if (first) (first instanceof RadioNodeList ? first[0] : first).focus();
  return !first;
}
Object.keys(rules).forEach((n) => form.addEventListener('input', (e) => { if (e.target.name === n && $(`#e-${n}`).textContent) error(n, rules[n](val(n))); }));

function show(i) {
  steps.forEach((s, k) => { s.hidden = k !== i; });
  $('#count').textContent = `${i + 1} / 2`;
  if (i) $('#sum').textContent = summary();
  form.scrollIntoView({ block: 'start' });
}
$('#next').addEventListener('click', () => { if (check(['service', 'city', 'size', 'frequency'])) { show(1); form.elements.name.focus({ preventScroll: true }); } });
$('#back').addEventListener('click', () => show(0));

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  if (!steps[0].hidden) { $('#next').click(); return; }
  if (!check(['name', 'phone', 'email'])) return;
  const b = $('#send'); b.disabled = true; b.textContent = T.sending; $('#fail').hidden = true;
  const s = val('service');
  const pay = $('#pay').hidden ? 'quote' : val('pay'), p = price(), office = s === 'office';
  const finish = (head, note) => {
    if (head) $('#done h2').textContent = head;
    if (note) { $('#done ol').hidden = true; $('#pv').textContent = note; }
    steps[1].hidden = true; $('.fhead').hidden = true; $('#done').hidden = false; $('#done').focus({ preventScroll: true });
    form.scrollIntoView({ block: 'start' });
  };
  let answer = null;
  if (preview) {
    await new Promise((x) => setTimeout(x, 400)); answer = {};
    return finish(pay === 'now' ? T.payDone : pay === 'after' ? T.bookH : '', `${pay === 'now' ? `${T.payGo} ${euro(p.pay)}. ` : pay === 'after' ? `${T.bookNote} ` : ''}${T.preview}`);
  }
  try {
    const r = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: `Bearer ${KEY}` },
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify({
        service: s, city: val('city'), size: val('size'),
        frequency: s === 'home' || office ? val('frequency') || 'once' : 'once',
        mode: office ? 'fixed' : val('mode'), hours, condition: val('condition'), extras: office ? [] : extras(), supplies: val('supplies'),
        pay, shown_cents: p && !p.quote ? Math.round(p.pay * 100) : null,
        needs_move: !office && form.elements.needs_move.checked,
        name: val('name'), phone: val('phone'), email: val('email'),
        address: $('#addrs').hidden ? val('address') : val('from'), new_address: $('#addrs').hidden ? '' : val('to'),
        date: val('date'), message: val('message'), website: val('website'),
        lang: document.documentElement.lang, page: location.pathname, elapsed: Date.now() - started,
      }),
    });
    const a = await r.json();
    if (r.ok && a.success === true) answer = a;
  } catch { /* shown below */ }
  b.disabled = false; syncPay(p);
  if (!answer) { $('#fail').hidden = false; $('#fail').focus(); return; }
  if (pay === 'now' && typeof answer.checkout_url === 'string' && answer.checkout_url.startsWith('https://checkout.stripe.com/')) {
    finish(T.payDone, T.toPay); location.href = answer.checkout_url; return;
  }
  if (pay === 'now') finish(T.bookH, T.payErr);
  else if (pay === 'after') finish(T.bookH, T.bookNote);
  else finish('', '');
});

document.querySelectorAll('[data-s]').forEach((a) => a.addEventListener('click', () => {
  if (!$('#done').hidden) return;
  $(`[value=${a.dataset.s}]`).checked = true; error('service', ''); sync();
  if (steps[0].hidden) show(0);
}));

// Keep what was typed when the visitor changes language.
const KEEP = 'movex-clean-form', named = () => [...form.elements].filter((e) => e.name && e.name !== 'website');
document.querySelector('.lang')?.addEventListener('click', () => {
  try { sessionStorage.setItem(KEEP, JSON.stringify({ h: hours, step: steps[0].hidden ? 1 : 0, v: named().map((e) => [e.name, e.value, /radio|checkbox/.test(e.type) ? e.checked : null]) })); } catch { /* storage off */ }
});
try {
  const k = JSON.parse(sessionStorage.getItem(KEEP)); sessionStorage.removeItem(KEEP);
  if (k) {
    if (k.h >= T.minh && k.h <= T.maxh) hours = k.h;
    for (const e of named()) { const m = k.v.find(([n, v, c]) => n === e.name && (c === null || v === e.value)); if (m) m[2] === null ? (e.value = m[1]) : (e.checked = m[2]); }
    wantNow = k.v.some(([n, v, c]) => n === 'pay' && v === 'now' && c); askReady();
    sync(); if (k.step) show(1);
  }
} catch { /* storage off */ }

const bar = document.querySelector('.bar');
new IntersectionObserver(([e]) => bar.classList.toggle('off', e.isIntersecting), { rootMargin: '-15% 0px -15%' }).observe(form);

// Back from Stripe: the page says "paid" only when Stripe has told our server so.
const back = new URLSearchParams(location.search);
if (back.has('payment')) {
  const id = back.get('session_id'); history.replaceState(null, '', location.pathname);
  const say = (h, t) => { $('#done h2').textContent = h; $('#pv').textContent = t; };
  steps.forEach((x) => { x.hidden = true; }); $('.fhead').hidden = true; $('#done ol').hidden = true; $('#done').hidden = false;
  form.scrollIntoView({ block: 'start' });
  if (back.get('payment') !== 'success' || !id) say(T.stopH, T.stopP);
  else {
    say(T.checkH, T.checkP);
    let paid = false;
    for (let n = 0; n < 5 && !paid; n++) {
      if (n) await new Promise((x) => setTimeout(x, 2500));
      try { paid = (await (await fetch(`${FN}clean-stripe`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session_id: id }) })).json()).paid === true; } catch { /* asked again */ }
    }
    if (paid) say(T.paidH, T.paidP); else say(T.checkH, T.lateP);
  }
}
