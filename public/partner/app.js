/* MoveX partner app. The server (supabase/functions/partner-app) decides what each login may see and do. */
(() => {
  const URL_ = 'https://engxpijppqnlzlxxztjc.supabase.co', KEY = 'sb_publishable_kdTqlwmxpcvaGwCX6c5xYQ_XdA_6RFj'; // public key, the same kind as on the website
  const base = window.MOVEX_TEST_URL || URL_;
  const $ = (i) => document.getElementById(i);
  const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const store = { get() { try { return JSON.parse(localStorage.getItem('movex-partner')); } catch { return null; } }, set(v) { try { v ? localStorage.setItem('movex-partner', JSON.stringify(v)) : localStorage.removeItem('movex-partner'); } catch { /* works until the page is closed */ } } };
  let session = store.get(), S = null, tab = null, openId = null, pick = null, form = null, err = '', busy = false, skew = 0, dlg = null, link = null;

  // ---- Server ----
  const headers = (t) => ({ apikey: KEY, 'Content-Type': 'application/json', ...(t ? { Authorization: `Bearer ${t}` } : {}) });
  async function auth(kind, body) {
    const r = await fetch(`${base}/auth/v1/token?grant_type=${kind}`, { method: 'POST', headers: headers(), body: JSON.stringify(body) });
    if (!r.ok) { const e = new Error(kind === 'password' ? (r.status === 429 ? 'Too many tries. Wait a few minutes.' : 'Wrong email or password.') : 'Please log in again.'); e.out = r.status < 500 && r.status !== 429; throw e; }
    const d = await r.json();
    session = { at: d.access_token, rt: d.refresh_token, exp: Date.now() + d.expires_in * 1000 };
    store.set(session);
  }
  let refreshing = null;
  async function token() {
    if (!session) return null;
    if (session.exp - Date.now() < 60_000) await (refreshing ??= auth('refresh_token', { refresh_token: session.rt }).finally(() => { refreshing = null; }));
    return session.at;
  }
  async function call(what, body = {}, signed = true) {
    let r;
    try { r = await fetch(`${base}/functions/v1/partner-app`, { method: 'POST', headers: headers(signed ? await token() : null), body: JSON.stringify({ ...body, do: what }) }); }
    catch (e) { if (e.out) { logout(); throw e; } throw new Error('No connection. Check your internet and try again.'); }
    const d = await r.json().catch(() => ({}));
    if (r.status === 401 && signed) { logout(); throw new Error('Please log in again.'); }
    if (!r.ok) { const e = new Error(d.error || 'Something went wrong. Try again in a moment.'); e.changed = r.status === 409; throw e; }
    if (d.state) take(d.state);
    return d;
  }
  function take(s) { S = s; skew = Date.parse(s.now) - Date.now(); tab ??= s.role === 'office' ? 'jobs' : 'new'; }
  function logout() { session = null; S = null; tab = openId = form = dlg = null; store.set(null); draw(); }
  async function load(quiet) { try { take(await call('state')); draw(true); } catch (e) { if (!quiet || !session) { err = e.message; draw(); } } }

  // ---- Words ----
  const D = (day, o) => new Date(day + 'T12:00:00Z').toLocaleDateString('en-GB', { timeZone: 'UTC', ...o });
  const long = (d) => D(d, { weekday: 'long', day: 'numeric', month: 'long' }), shortDay = (d) => D(d, { weekday: 'short', day: 'numeric', month: 'short' });
  const plus = (day, n) => new Date(Date.parse(day + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const time = (j) => (j.start_min === null ? 'time open' : hm(j.start_min));
  const away = (d) => { const n = Math.round((Date.parse(d) - Date.parse(S.today)) / 864e5); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n > 0 ? `in ${n} days` : `${-n} days ago`; };
  const hours = (m) => `${+(m / 60).toFixed(1)} h`;
  const crew = (n) => ['Van + driver', 'Van + driver + 1 helper', 'Van + 2 movers', 'Van + 3 movers'][n];
  const pay = (j) => (j.pay === null || !j.pay_type ? 'No price set' : j.pay_type === 'hour' ? `€${+j.pay}/h` : `€${+j.pay} fixed`);
  const fixed = (j) => (j.pay && j.pay_type === 'fixed' ? `<span class="pay">€${+j.pay} fixed</span>` : '');
  const town = (a) => a.split(',').pop().replace(/\d{5}/, '').trim();
  const bill = (m) => (m <= 60 ? 1 : Math.ceil(m / 30) / 2);
  const earned = (j) => (j.pay_type === 'fixed' ? +j.pay : +(bill(j.worked_min ?? 0) * j.pay).toFixed(2));
  const late = (j) => j.status === 'new' && Date.now() + skew - Date.parse(j.sent_at) > 72e5;
  const ST = { review: ['Check and send', 'bad'], new: ['Waiting for answer', ''], accepted: ['Accepted', 'ok'], way: ['On the way', 'ok'], working: ['Work started', 'ok'], done: ['Finished', 'ok'], declined: ['Declined', 'bad'], cancelled: ['Cancelled', ''] };
  const pill = (j) => (late(j) && S.role === 'office' ? '<span class="pill bad">No answer</span>' : `<span class="pill ${ST[j.status][1]}">${ST[j.status][0]}</span>`);
  const job = (id) => S.jobs.find((j) => j.id === id);
  const maps = (from, to) => `https://www.google.com/maps/dir/?api=1${from ? `&origin=${encodeURIComponent(from + ', Finland')}` : ''}&destination=${encodeURIComponent(to + ', Finland')}&travelmode=driving`;
  const maplink = (label, from, to) => `<a class="btn alt" target="_blank" rel="noopener" href="${esc(maps(from, to))}">${label}</a>`;
  const route = (j, full) => `<ul class="rt"><li>${esc(full ? j.from_address : town(j.from_address))}<span>${full ? esc(j.from_access) || 'Pickup' : 'Pickup'}</span></li><li>${esc(full ? j.to_address : town(j.to_address))}<span>${full ? esc(j.to_access) || 'Delivery' : 'Delivery'}</span></li></ul>`;
  const btn = (a, label, cls = '', id = '') => `<button class="btn ${cls}" data-a="${a}" data-id="${id}"${busy ? ' disabled' : ''}>${label}</button>`;
  const worked = (j) => { const m = Math.max(0, Math.floor((Date.now() + skew - Date.parse(j.work_start)) / 6e4)); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
  const min = (m) => `${Math.floor(m / 60)} h ${m % 60} min`;
  const phone = (p) => { const d = p.replace(/[^\d+]/g, ''), i = d.startsWith('+') ? d.slice(1) : d.startsWith('00') ? d.slice(2) : '358' + d.replace(/^0/, ''); return d.length < 6 ? `<p>${esc(p)}</p>` : `<p>${esc(p)}</p><div class="half"><a class="btn alt" href="tel:${esc(d)}">Call</a><a class="btn alt" target="_blank" rel="noopener" href="https://wa.me/${esc(i)}">WhatsApp</a></div>`; };

  // ---- Login ----
  const van = '<svg viewBox="0 0 320 130" aria-hidden="true"><path d="M0 112h320" stroke="#93c5fd" stroke-width="3"/><path d="M40 28h150v74H40z" fill="#fff"/><path d="M40 86h150v16H40z" fill="#bfdbfe"/><path d="M190 46h44l34 30v26h-78z" fill="#dbeafe"/><path d="M200 54h31l24 22h-55z" fill="#1e3a8a"/><text x="115" y="66" text-anchor="middle" font-family="Sora,sans-serif" font-weight="700" font-size="25" fill="#2563eb">MOVEX</text><g fill="#0f172a"><circle cx="80" cy="102" r="16"/><circle cx="226" cy="102" r="16"/></g><g fill="#93c5fd"><circle cx="80" cy="102" r="6"/><circle cx="226" cy="102" r="6"/></g></svg>';
  const problem = () => (err ? `<p class="err" role="alert">${esc(err)}</p>` : '');
  function loginView() {
    if (link) return `<div class="login"><h1>MoveX</h1><p>Partner app</p>${van}${link.email ? `<h2>Welcome, ${esc(link.name)}</h2><p>Choose a password. You use it with your email to log in.</p><form data-f="password"><label>Email<input name="email" value="${esc(link.email)}" readonly autocomplete="username"></label><label>New password (at least 8 characters)<input name="password" type="password" minlength="8" maxlength="72" required autocomplete="new-password"></label>${problem()}<button class="btn"${busy ? ' disabled' : ''}>Save and log in</button></form>` : `${problem() || '<p>Opening the link…</p>'}${err ? '<button class="txt" data-a="nolink">Go to login</button>' : ''}`}</div>`;
    return `<div class="login"><h1>MoveX</h1><p>Partner app</p>${van}<form data-f="login"><label>Email<input name="email" type="email" required autocomplete="username"></label><label>Password<input name="password" type="password" required autocomplete="current-password"></label>${problem()}<button class="btn"${busy ? ' disabled' : ''}>Log in</button></form><button class="txt" data-a="forgot">Forgot password?</button></div>`;
  }

  // ---- Notifications ----
  const canPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  let pushOn = true;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/partner/sw.js', { scope: '/partner/' }).then((r) => r.pushManager?.getSubscription()).then((s) => { pushOn = !!s; if (S) draw(true); }).catch(() => { pushOn = false; });
  const pushBox = () => {
    if (pushOn) return '';
    if (!canPush) return /iphone|ipad/i.test(navigator.userAgent) ? '<div class="box"><h3>Get notifications</h3><p>On iPhone, press Share, then "Add to Home Screen", and open the app from there.</p></div>' : '';
    if (Notification.permission === 'denied') return '<div class="box"><h3>Notifications are blocked</h3><p>Allow them for this site in your browser settings. You still get an email.</p></div>';
    return `<div class="box"><h3>Get notifications</h3><p>Your phone tells you right away when something happens.</p>${btn('push', 'Turn on notifications')}</div>`;
  };
  async function turnPush() {
    if ((await Notification.requestPermission()) !== 'granted') throw new Error('Notifications were not allowed.');
    const r = await navigator.serviceWorker.ready, raw = atob(S.pushKey.replace(/-/g, '+').replace(/_/g, '/'));
    const s = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(raw, (c) => c.charCodeAt(0)) }), k = s.toJSON().keys;
    await call('push', { sub: { endpoint: s.endpoint, p256dh: k.p256dh, auth: k.auth } });
    pushOn = true;
  }

  // ---- Partner ----
  const jobCard = (j) => `<button class="card" data-a="open" data-id="${j.id}"><span class="row"><span><span class="date">${shortDay(j.day)}, ${time(j)}</span><br><span class="mut">${away(j.day)} · about ${hours(j.work_min)}</span></span>${fixed(j)}</span>${route(j)}<span class="row" style="margin-top:12px;align-items:center"><span class="mut">${crew(j.movers)}</span>${j.status === 'new' ? '' : pill(j)}</span></button>`;
  const details = (j) => `<div class="box"><h3>${crew(j.movers)}</h3><p class="pre">${esc(j.items) || 'No item list.'}</p>${j.note ? `<p class="pre" style="margin-top:8px"><b>Note:</b> ${esc(j.note)}</p>` : ''}</div>`;
  const doneBox = (j) => `<div class="box"><h3>Job finished</h3><p>Working time ${min(j.worked_min ?? 0)}${j.pay && j.pay_type === 'hour' ? `, billed as ${bill(j.worked_min ?? 0)} h` : ''}</p>${j.pay ? `<p class="pay" style="margin-top:4px">${j.pay_type === 'fixed' ? 'Fixed price' : 'Pay the partner'} €${earned(j)}</p>` : ''}</div>`;
  function partnerJob(j) {
    const mine = j.status !== 'new';
    let act = '';
    if (!mine) act = `<div class="half">${btn('ask', 'Decline', 'no', j.id + ':decline')}${btn('ask', 'Accept', '', j.id + ':accept')}</div>`;
    if (j.status === 'accepted') act = btn('ask', "I'm on the way", '', j.id + ':way');
    if (j.status === 'way') act = btn('ask', 'Start work', '', j.id + ':start');
    const clock = j.status === 'working' ? `<div class="box"><p class="mut" style="text-align:center">Working time (h:min)</p><p class="clock">${worked(j)}</p>${btn('ask', 'Finish job', '', j.id + ':finish')}</div>` : j.status === 'done' ? doneBox(j) : '';
    return `<button class="back" data-a="back">Back to jobs</button><div class="row"><div><h2>${long(j.day)}</h2><p class="mut">${time(j)} · ${away(j.day)} · about ${hours(j.work_min)} · job ${j.id}</p></div>${fixed(j)}</div>${clock}${route(j, true)}
${mine && j.status !== 'done' ? `<div class="half">${maplink('Drive to pickup', '', j.from_address)}${maplink('Drive to delivery', '', j.to_address)}</div>` : maplink('See route in Google Maps', j.from_address, j.to_address)}
${details(j)}<div class="box"><h3>Customer</h3>${mine ? `<p>${esc(j.customer_name) || 'Ask MoveX for the name.'}</p>${phone(j.customer_phone || '')}` : '<p class="mut">Name and phone appear after you accept.</p>'}</div>${act}`;
  }
  const dayBusy = (day) => S.busy.filter((b) => b.day === day), mineHours = (day) => dayBusy(day).filter((b) => b.source === 'app').map((b) => b.start_min / 60);
  function calendar() {
    pick ??= S.today; if (pick < S.today) pick = S.today;
    let days = '', slots = '';
    for (let n = 0; n < 60; n++) { const d = plus(S.today, n); days += `<button data-a="day" data-id="${d}" class="${d === pick ? 'on' : ''}">${D(d, { weekday: 'short' })}<b>${D(d, { day: 'numeric' })}</b>${D(d, { month: 'short' })}</button>`; }
    const b = dayBusy(pick);
    for (let h = 7; h < 23; h++) {
      const hit = (x) => x.start_min < h * 60 + 60 && x.end_min > h * 60;
      const j = S.jobs.find((x) => ['accepted', 'way', 'working', 'done'].includes(x.status) && x.day === pick && x.start_min !== null && x.start_min < h * 60 + 60 && x.start_min + x.work_min > h * 60);
      const g = b.some((x) => x.source === 'google' && hit(x)), a = b.some((x) => x.source === 'app' && hit(x));
      slots += `<button class="slot" ${j ? `data-a="open" data-id="${j.id}"` : `data-a="hour" data-id="${h}"${g ? ' disabled' : ''}`}><i>${hm(h * 60)}</i><b class="${j ? 'job' : g || a ? 'busy' : ''}">${j ? `MoveX job ${j.id}` : g ? 'Busy (Google Calendar)' : a ? 'Busy' : 'Free'}</b></button>`;
    }
    const all = Array.from({ length: 16 }, (_, n) => n + 7).every((h) => b.some((x) => x.source === 'app' && x.start_min === h * 60));
    return `<h2>My calendar</h2><p class="mut">Tap a time to mark it busy or free. Customers can't book busy times on the website.</p><div class="days">${days}</div><div class="row" style="align-items:center"><h3>${long(pick)}</h3><button class="back" style="padding:0" data-a="whole" data-id="${all ? '' : 1}">${all ? 'Free all day' : 'Busy all day'}</button></div>${slots}
<div class="box"><h3>Google Calendar</h3>${S.calendar ? `<p>${S.calendar_ok === false ? 'Google Calendar did not answer last time. Check the address.' : 'Connected. Your busy times are read every 10 minutes. MoveX sees only the times.'}</p>${btn('nocal', 'Disconnect', 'alt')}` : `<p>Connect it, and busy times come here by themselves. In Google Calendar on a computer, open Settings, choose your calendar and copy "Secret address in iCal format".</p><form data-f="cal"><label>Secret address<input name="url" autocomplete="off" required placeholder="https://calendar.google.com/calendar/ical/…"></label>${problem()}<button class="btn"${busy ? ' disabled' : ''}>Connect</button></form>`}</div>`;
  }
  function partner() {
    const j = openId && job(openId), nw = S.jobs.filter((x) => x.status === 'new'), act = S.jobs.filter((x) => ['accepted', 'way', 'working'].includes(x.status)), done = S.jobs.filter((x) => x.status === 'done').reverse();
    const body = j ? partnerJob(j) : tab === 'new' ? `<h2>New jobs</h2>${pushBox()}${nw.map(jobCard).join('') || '<p class="mut" style="margin-top:12px">No new jobs right now. You get a message when one arrives.</p>'}`
      : tab === 'my' ? `<h2>My jobs</h2>${act.map(jobCard).join('') || '<p class="mut" style="margin-top:12px">No accepted jobs yet.</p>'}${done.length ? `<h3 class="sec">Finished</h3>${done.map(jobCard).join('')}` : ''}${btn('out', 'Log out', 'alt')}` : calendar();
    const t = (k, l, c) => `<button data-a="tab" data-id="${k}" class="${tab === k ? 'on' : ''}">${l}${c ? `<span class="n">${c}</span>` : ''}</button>`;
    return `<div class="hd"><div><b>MoveX</b><small>${esc(S.name)}</small></div><button data-a="pause" class="${S.paused ? 'off' : ''}">${S.paused ? 'Paused' : 'Taking jobs'}</button></div><main>${body}</main><nav class="nav">${t('new', 'New', nw.length)}${t('my', 'My jobs')}${t('cal', 'Calendar')}</nav>`;
  }

  // ---- Office ----
  const who = (id) => S.partners.find((p) => p.id === id);
  const officeCard = (j) => `<button class="card" data-a="open" data-id="${j.id}"><span class="row"><span><span class="date">${shortDay(j.day)}, ${time(j)}</span><br><span class="mut">Job ${j.id}${j.customer_name ? ` · ${esc(j.customer_name)}` : ''}</span></span>${pill(j)}</span>${route(j)}<span class="row" style="margin-top:12px"><span class="mut">${crew(j.movers)}</span><span class="mut">${esc(who(j.partner_id)?.name ?? 'No partner')} · ${pay(j)}</span></span></button>`;
  function officeJob(j) {
    const p = who(j.partner_id), live = ['new', 'accepted', 'way'].includes(j.status);
    let act = '';
    if (['review', 'declined'].includes(j.status)) act = !p ? '<p class="err">Choose a partner in "Edit job" first.</p>' : !p.active ? `<p class="err">${esc(p.name)} has not opened the app yet. Send the login link from Partners.</p>` : btn('ask', `Send to ${esc(p.name)}`, '', j.id + ':send');
    return `<button class="back" data-a="back">Back to jobs</button><div class="row"><div><h2>${long(j.day)}</h2><p class="mut">${time(j)} · ${away(j.day)} · about ${hours(j.work_min)} · job ${j.id}</p></div>${pill(j)}</div>${j.status === 'done' ? doneBox(j) : ''}${route(j, true)}${maplink('See route in Google Maps', j.from_address, j.to_address)}${details(j)}
<div class="box"><h3>Partner</h3><p>${esc(p?.name ?? 'Not chosen')}</p><p>${!j.pay ? 'No price set' : j.pay_type === 'fixed' ? `Fixed price €${+j.pay} (the partner sees this)` : `Partner is paid €${+j.pay}/h (only you see this)`}</p></div><div class="box"><h3>Customer</h3><p>${esc(j.customer_name) || 'No name'}</p>${phone(j.customer_phone || '')}</div>${j.office_note ? `<div class="box"><h3>Only for you</h3><p class="pre">${esc(j.office_note)}</p></div>` : ''}
${act}${j.status === 'cancelled' ? '' : btn('edit', 'Edit job', 'alt', j.id)}${live ? btn('ask', 'Take back from partner', 'alt', j.id + ':recall') : ''}${['done', 'cancelled'].includes(j.status) ? '' : btn('ask', 'Cancel job', 'no', j.id + ':cancel')}`;
  }
  const inp = (n, l, v, x = '') => `<label>${l}<input name="${n}" value="${esc(v)}" ${x}></label>`, area = (n, l, v) => `<label>${l}<textarea name="${n}">${esc(v)}</textarea></label>`;
  const opt = (v, l, on) => `<option value="${esc(v)}"${on ? ' selected' : ''}>${esc(l)}</option>`;
  function jobForm(j) {
    const old = j.id && j.status === 'done';
    if (old) return `<button class="back" data-a="back">Go back</button><h2>Job ${j.id}</h2><form data-f="job">${inp('worked_h', 'Working time, hours', +((j.worked_min ?? 0) / 60).toFixed(2), 'type="number" step="any" min="0" max="100" required')}${area('office_note', 'Only for you', j.office_note)}${problem()}<button class="btn"${busy ? ' disabled' : ''}>Save</button></form>`;
    return `<button class="back" data-a="back">Go back</button><h2>${j.id ? `Edit job ${j.id}` : 'New job'}</h2><form data-f="job"><div class="half">${inp('day', 'Date', j.day, 'type="date" required')}${inp('time', 'Start (empty: open)', j.start_min == null ? '' : hm(j.start_min), 'type="time"')}</div>
<div class="half">${inp('hours', 'Estimated hours', +((j.work_min ?? 120) / 60).toFixed(2), 'type="number" step="0.5" min="0.5" max="24" required')}<label>Crew<select name="movers">${[0, 1, 2, 3].map((n) => opt(n, crew(n), n === j.movers)).join('')}</select></label></div>
${inp('from_address', 'Pickup address', j.from_address, 'required maxlength="300"')}${inp('from_access', 'Pickup floor and lift', j.from_access, 'maxlength="80" placeholder="floor 3, lift"')}${inp('to_address', 'Delivery address', j.to_address, 'required maxlength="300"')}${inp('to_access', 'Delivery floor and lift', j.to_access, 'maxlength="80" placeholder="floor 2, no lift"')}
${area('items', 'Items', j.items)}${area('note', 'Note for the partner', j.note)}<label>Partner<select name="partner_id">${opt('', 'Not chosen', !j.partner_id)}${S.partners.map((p) => opt(p.id, p.name, p.id === j.partner_id)).join('')}</select></label>
<div class="half"><label>Price type<select name="pay_type">${opt('hour', 'Partner per hour (hidden from them)', j.pay_type !== 'fixed')}${opt('fixed', 'Fixed price (partner sees it)', j.pay_type === 'fixed')}</select></label>${inp('pay', 'Euros', j.pay == null ? '' : +j.pay, 'type="number" step="0.01" min="0"')}</div>
${inp('customer_name', 'Customer', j.customer_name, 'maxlength="120"')}${inp('customer_phone', 'Customer phone', j.customer_phone, 'type="tel" maxlength="40"')}${area('office_note', 'Only for you (the partner never sees this)', j.office_note)}${problem()}<button class="btn"${busy ? ' disabled' : ''}>Save</button></form>`;
  }
  function partnerForm(p) {
    const r = (k, l) => inp(k, l, p[k] == null ? '' : +p[k], 'type="number" step="0.01" min="0"');
    return `<button class="back" data-a="back">Go back</button><h2>${p.id ? esc(p.name) : 'New partner'}</h2><form data-f="partner">${inp('name', 'Name', p.name, 'required maxlength="80"')}${inp('email', 'Email (their username)', p.email, `type="email" required ${p.active ? 'readonly' : ''}`)}<label>Area<select name="area">${opt('capital', 'Helsinki, Espoo, Vantaa', p.area !== 'tampere')}${opt('tampere', 'Tampere region', p.area === 'tampere')}</select></label>
<h3 class="sec">Pay per hour, €</h3><p class="mut">Only you see these. Used for hourly website bookings. If one is empty, you decide for each job.</p><div class="half">${r('rate_0', 'Van + driver')}${r('rate_1', '+ 1 helper')}</div><div class="half">${r('rate_2', '2 movers, Mon–Fri')}${r('rate_2_weekend', '2 movers, Sat–Sun')}</div>${r('rate_3', '3 movers')}
<label class="chk"><input type="checkbox" name="auto_send"${p.auto_send !== false ? ' checked' : ''}>Send hourly website bookings straight to this partner</label>${problem()}<button class="btn"${busy ? ' disabled' : ''}>Save</button></form>`;
  }
  function office() {
    const j = openId && job(openId), need = S.jobs.filter((x) => ['review', 'declined'].includes(x.status) || late(x)).filter((x) => x.day >= S.today), up = S.jobs.filter((x) => ['new', 'accepted', 'way', 'working'].includes(x.status) && !need.includes(x)), old = S.jobs.filter((x) => !need.includes(x) && !up.includes(x)).reverse();
    const body = form ? (form.kind === 'job' ? jobForm(form.v) : partnerForm(form.v)) : j ? officeJob(j) : tab === 'jobs'
      ? `${pushBox()}${btn('add', 'Add a job')}${need.length ? `<h3 class="sec">Needs you</h3>${need.map(officeCard).join('')}` : ''}<h3 class="sec">With partners</h3>${up.map(officeCard).join('') || '<p class="mut">Nothing is with a partner right now.</p>'}${old.length ? `<h3 class="sec">Earlier</h3>${old.map(officeCard).join('')}` : ''}`
      : tab === 'partners' ? `<h2>Partners</h2>${S.partners.map((p) => `<div class="card"><div class="row"><div><span class="date">${esc(p.name)}</span><p class="mut">${esc(p.email)}</p></div><span class="pill ${p.active ? 'ok' : 'bad'}">${p.active ? (p.paused ? 'Paused' : 'Taking jobs') : 'Not logged in yet'}</span></div><p class="mut" style="margin-top:6px">${p.calendar ? (p.ics_ok === false ? 'Google Calendar does not answer' : 'Google Calendar connected') : 'Google Calendar not connected'}</p><div class="half">${btn('editp', 'Settings', 'alt', p.id)}${btn('invite', p.active ? 'New password link' : 'Login link', p.active ? 'alt' : '', p.id)}</div></div>`).join('')}${btn('addp', 'Add a partner', 'alt')}${btn('out', 'Log out', 'alt')}`
        : `<h2>Alerts</h2><ul class="log" style="margin-top:10px">${S.events.map((e) => `<li>${esc(e.what)}<br><span class="mut">${new Date(e.at).toLocaleString('en-GB', { timeZone: 'Europe/Helsinki', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span></li>`).join('') || '<li>Nothing yet.</li>'}</ul>`;
    const t = (k, l, c) => `<button data-a="tab" data-id="${k}" class="${tab === k ? 'on' : ''}">${l}${c ? `<span class="n">${c}</span>` : ''}</button>`;
    return `<div class="hd"><div><b>MoveX office</b><small>Jobs for partners</small></div></div><main>${body}</main><nav class="nav">${t('jobs', 'Jobs', need.length)}${t('partners', 'Partners')}${t('alerts', 'Alerts')}</nav>`;
  }

  // ---- Questions before anything important ----
  const Q = {
    accept: ['Accept this job?', 'Accept job', '', 'If you need to cancel later, contact MoveX.'], decline: ['Decline this job?', 'Decline job', 'no', 'MoveX is told right away and can ask someone else.'],
    way: ['On the way?', "Yes, I'm on the way", '', 'MoveX is told that you have left.'], start: ['Start work now?', 'Start work', '', 'The working time starts now.'], finish: ['Finish this job?', 'Finish job', '', 'The working time stops, and MoveX is told.'],
    send: ['Send this job?', 'Send', '', 'The partner gets a message right away.'], recall: ['Take this job back?', 'Take back', 'no', 'The partner is told that they do not need to do it.'], cancel: ['Cancel this job?', 'Cancel job', 'no', 'A partner who has the job is told. The customer is not told.'],
  };
  const DONE = { accept: 'Job accepted. It is in your calendar.', decline: 'Job declined.', way: 'MoveX has been told.', start: 'The working time is running.', finish: 'Job finished. Good work.', send: 'Sent to the partner.', recall: 'Taken back.', cancel: 'Job cancelled.' };
  function overlay() {
    if (!dlg) return '';
    if (dlg.url) return `<div class="dlg" role="dialog" aria-modal="true"><h2>Link for ${esc(dlg.name)}</h2><p>Send it to them yourself, for example on WhatsApp. They choose their own password. It works once, for 3 days.</p><label>Link<input id="lnk" readonly value="${esc(dlg.url)}"></label>${btn('copy', 'Copy link')}${btn('close', 'Close', 'alt')}</div>`;
    const j = job(dlg.id), q = Q[dlg.what]; if (!j) return '';
    const clash = dlg.what === 'accept' && j.start_min !== null && S.jobs.find((x) => x.id !== j.id && ['accepted', 'way', 'working'].includes(x.status) && x.day === j.day && x.start_min !== null && x.start_min < j.start_min + j.work_min + 30 && x.start_min + x.work_min + 30 > j.start_min);
    return `<div class="dlg" role="dialog" aria-modal="true"><h2>${q[0]}</h2><p><b>${long(j.day)}, ${time(j)}</b> (${away(j.day)})</p><p>${esc(town(j.from_address))} to ${esc(town(j.to_address))}${S.role === 'office' || j.pay ? `, ${pay(j)}` : ''}</p>${clash ? `<p class="err">You already have job ${clash.id} that day at ${time(clash)}.</p>` : ''}<p class="mut" style="margin-top:8px">${q[3]}</p>${problem()}${btn('do', q[1], q[2])}${btn('close', 'Go back', 'alt')}</div>`;
  }

  // ---- Drawing ----
  let shown = '';
  function draw(keep) {
    const typing = keep && (form || document.activeElement?.matches?.('input,textarea,select'));
    if (typing) return;
    const y = $('app').querySelector('main')?.scrollTop, x = $('app').querySelector('.days')?.scrollLeft, now = `${tab} ${openId} ${!!form}`;
    $('app').innerHTML = link || !session ? loginView() : S ? (S.role === 'office' ? office() : partner()) : `<p class="wait">${err ? esc(err) : 'Loading…'}</p>${err ? btn('again', 'Try again') : ''}`;
    const m = $('app').querySelector('main'), d = $('app').querySelector('.days');
    if (m && now === shown) m.scrollTop = y || 0;
    if (d && x) d.scrollLeft = x;
    shown = now;
    $('over').innerHTML = S ? overlay() : '';
  }
  let tm; const say = (t) => { $('toast').textContent = t; clearTimeout(tm); tm = setTimeout(() => { $('toast').textContent = ''; }, 3500); };
  async function run(fn, inPlace) { // one thing at a time; inPlace keeps what was typed
    if (busy) return;
    busy = true; err = '';
    const off = [...document.querySelectorAll('button')].filter((b) => !b.disabled); off.forEach((b) => { b.disabled = true; });
    try { await fn(); busy = false; draw(); }
    catch (e) {
      busy = false; err = e.message; off.forEach((b) => { b.disabled = false; });
      if (e.changed) { dlg = null; say(e.message); err = ''; await load(true); draw(); return; }
      if (inPlace?.isConnected) { inPlace.querySelector('.err')?.remove(); const p = document.createElement('p'); p.className = 'err'; p.setAttribute('role', 'alert'); p.textContent = err; inPlace.querySelector('.btn').before(p); err = ''; return; }
      if (!dlg) { say(err); err = ''; }
      draw();
    }
  }
  const setHours = (h) => run(() => call('busy', { day: pick, hours: h }));
  const acts = {
    tab: (i) => { tab = i; openId = form = null; err = ''; }, open: (i) => { openId = +i; }, back: () => { form ? (form = null) : (openId = null); err = ''; }, day: (i) => { pick = i; },
    hour: (i) => { const h = mineHours(pick), n = +i; setHours(h.includes(n) ? h.filter((x) => x !== n) : [...h, n]); }, whole: (i) => { setHours(i ? Array.from({ length: 16 }, (_, n) => n + 7) : []); },
    ask: (i) => { const [id, what] = i.split(':'); dlg = { id: +id, what }; err = ''; }, close: () => { dlg = null; err = ''; },
    do: () => run(async () => { const { id, what } = dlg; await call(what, { id }); dlg = null; if (what === 'decline') openId = null; if (what === 'accept') tab = 'my'; say(DONE[what]); }),
    pause: () => run(() => call('pause', { on: !S.paused })), nocal: () => run(() => call('calendar', { url: '' })), push: () => run(turnPush), out: () => logout(), again: () => { err = ''; load(); },
    add: () => { form = { kind: 'job', v: { day: S.today, movers: 2, work_min: 120, partner_id: S.partners[0]?.id } }; }, edit: (i) => { form = { kind: 'job', v: job(+i) }; },
    addp: () => { form = { kind: 'partner', v: {} }; }, editp: (i) => { form = { kind: 'partner', v: who(+i) }; }, invite: (i) => run(async () => { const d = await call('invite', { id: +i }); dlg = { url: d.url, name: d.name }; }),
    copy: async () => { const l = $('lnk'); try { await navigator.clipboard.writeText(l.value); say('Link copied.'); } catch { l.select(); say('Press and hold the link to copy it.'); } return false; },
    forgot: () => { run(async () => { await call('forgot', {}, false); say('MoveX office: check your email. Partners: ask MoveX for a new link.'); }); }, nolink: () => { link = null; err = ''; },
  };
  document.addEventListener('click', async (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const r = acts[b.dataset.a](b.dataset.id); if (b.dataset.a === 'copy' || busy) return; await r; if (!busy) draw(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dlg && !busy) { dlg = null; err = ''; draw(); } });
  const num = (v) => (v === '' || v == null ? null : Number(v));
  const forms = {
    login: async (f) => { await auth('password', { email: f.email.trim(), password: f.password }); take(await call('state')); },
    password: async (f) => { const d = await call('password', { token: link.token, password: f.password }, false); link = null; await auth('password', { email: d.email, password: f.password }); take(await call('state')); say('Welcome to MoveX.'); },
    cal: async (f) => { await call('calendar', { url: f.url }); say('Google Calendar connected.'); },
    job: async (f) => {
      const o = form.v, t = f.time ? f.time.split(':').map(Number) : null;
      const v = o.status === 'done' ? { ...o, pay: num(o.pay), office_note: f.office_note, worked_min: Math.round(Number(f.worked_h) * 60) }
        : { ...f, id: o.id, start_min: t ? t[0] * 60 + t[1] : null, work_min: Math.round(Number(f.hours) * 60), movers: Number(f.movers), pay: num(f.pay), partner_id: num(f.partner_id) };
      const d = await call('save', { job: v }); form = null; openId = d.id; say('Saved.');
    },
    partner: async (f) => { const v = { ...f, id: form.v.id, auto_send: f.auto_send === 'on' }; for (const k of ['rate_0', 'rate_1', 'rate_2', 'rate_2_weekend', 'rate_3']) v[k] = num(v[k]); await call('partner', { partner: v }); form = null; say('Saved.'); },
  };
  document.addEventListener('submit', (e) => { e.preventDefault(); const f = e.target, v = Object.fromEntries(new FormData(f)); run(() => forms[f.dataset.f](v), f); });

  // ---- Start ----
  // A login link pressed while the app is already open only changes the part after #.
  addEventListener('hashchange', () => { if (/^#k=/.test(location.hash)) location.reload(); });
  const k = location.hash.match(/^#k=([0-9a-f]{64})$/)?.[1];
  if (k) {
    history.replaceState(null, '', location.pathname); link = { token: k };
    call('link', { token: k }, false).then((d) => { link = { token: k, ...d }; draw(); }).catch((e) => { err = e.message; draw(); });
  }
  draw();
  if (session && !k) load();
  setInterval(() => { if (S && !busy && !dlg && document.visibilityState === 'visible') load(true); }, 30_000);
  document.addEventListener('visibilitychange', () => { if (S && !busy && !dlg && document.visibilityState === 'visible') load(true); });
})();
