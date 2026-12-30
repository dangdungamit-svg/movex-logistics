/* MoveX partner app. The server (supabase/functions/partner-app) decides what each login may see and do. */
(() => {
  const URL_ = 'https://engxpijppqnlzlxxztjc.supabase.co', KEY = 'sb_publishable_kdTqlwmxpcvaGwCX6c5xYQ_XdA_6RFj'; // public key, the same kind as on the website
  const base = window.MOVEX_TEST_URL || URL_;
  const $ = (i) => document.getElementById(i);
  const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const store = { get() { try { return JSON.parse(localStorage.getItem('movex-partner')); } catch { return null; } }, set(v) { try { v ? localStorage.setItem('movex-partner', JSON.stringify(v)) : localStorage.removeItem('movex-partner'); } catch { /* works until the page is closed */ } } };
  let session = store.get(), S = null, tab = null, openId = null, pick = null, form = null, err = '', busy = false, skew = 0, dlg = null, link = null, city = 'all';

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
    if (link) return `<div class="login"><h1>MoveX Logistics</h1><p>Partner app</p>${van}${link.email ? `<h2>Welcome</h2><p>Choose a password. You use it with your email to log in.</p><form data-f="password"><label>Email<input name="email" value="${esc(link.email)}" readonly autocomplete="username"></label><label>New password (at least 8 characters)<input name="password" type="password" minlength="8" maxlength="72" required autocomplete="new-password"></label>${problem()}<button class="btn"${busy ? ' disabled' : ''}>Save and log in</button></form>` : `${problem() || '<p>Opening the link…</p>'}${err ? '<button class="txt" data-a="nolink">Go to login</button>' : ''}`}</div>`;
    return `<div class="login"><h1>MoveX Logistics</h1><p>Partner app</p>${van}<form data-f="login"><label>Email<input name="email" type="email" required autocomplete="username"></label><label>Password<input name="password" type="password" required autocomplete="current-password"></label>${problem()}<button class="btn"${busy ? ' disabled' : ''}>Log in</button></form><button class="txt" data-a="forgot">Forgot password?</button></div>`;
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
  const doneBox = (j) => `<div class="box"><h3>Job finished</h3><p>Working time ${min(j.worked_min ?? 0)}${j.pay && j.pay_type === 'hour' ? `, billed as ${bill(j.worked_min ?? 0)} h` : ''}</p>${j.customer_rate && j.pay_type !== 'fixed' ? `<p class="pay" style="margin-top:4px">Customer total €${+(bill(j.worked_min ?? 0) * j.customer_rate).toFixed(2)}</p>` : ''}${j.pay ? `<p class="pay" style="margin-top:4px">${j.pay_type === 'fixed' ? 'Fixed price' : 'Pay the partner'} €${earned(j)}</p>` : ''}</div>`;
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
  const papers = (p) => [['terms_at', 'Partner terms', 'Accepted'], ['traficom_ok', 'Traficom notification', 'Received'], ['insurance_ok', 'Insurance certificate', 'Received']].map(([k, l, y]) => `<div class="row" style="align-items:center;margin-top:8px"><span>${l}</span><span class="pill ${p[k] ? 'ok' : ''}">${p[k] ? y : 'Waiting'}</span></div>`).join('');
  // When these terms change, raise TERMS_VERSION in supabase/functions/partner-app/index.ts and the number in termsView, so that every partner accepts the new text.
  const TERMS = [
    ['Cooperation', ['The partner works as an independent company and subcontractor, not as an employee of MoveX Logistics (business ID 3615629-3).', 'MoveX does not promise a certain number of jobs. Both companies are free to work with others.']],
    ['Jobs', ['MoveX sends jobs in this app. The partner is free to accept or decline each job.', 'The partner carries out the jobs it has accepted.', 'The partner does not pass a job on to another company without permission from MoveX.']],
    ['Quality of work', ['Jobs are done at the agreed time and to a good professional standard.', 'The partner uses its own vehicles, people and equipment.']],
    ['Customers', ['The customer has an agreement with MoveX. MoveX agrees all extra work and changes with the customer, and the customer pays MoveX.', 'The partner does not offer its own services directly to customers it has met through MoveX, during the cooperation and for 6 months after it ends.', 'The partner uses customer names, phone numbers and addresses only for the job and deletes them when they are no longer needed.', 'Both companies keep business information confidential.']],
    ['Damage and complaints', ['The partner is responsible for the goods from pickup until they have been delivered, and for damage that it or its workers cause to the property of the customer.', 'The partner tells MoveX about any damage or complaint on the same day and sends photos.', 'MoveX handles complaints with the customer. The partner covers the compensation for damage it has caused.']],
    ['Payment', ['MoveX makes the invoices for completed jobs on behalf of the partner (self-billing, in Finnish “itselaskutus”) twice a month and sends them to the partner.', 'MoveX pays the partner within 5 days of the invoice date.', 'If something in an invoice is wrong, the partner tells MoveX within 7 days, and it is corrected in the next invoice. Otherwise the invoice is accepted.']],
    ['Permits, insurance and own obligations', ['The partner keeps the Traficom goods transport registration or licence its vehicles need, and insurance that covers the goods of customers during the move. The partner also keeps liability insurance for its work. The partner sends MoveX copies of these.', 'Each company takes care of its own taxes, pension and accident insurance, workers and vehicles.', 'The partner gives MoveX any certificates that the law requires MoveX to check.']],
    ['Duration and disputes', ['The cooperation starts when the partner accepts these terms and continues until further notice. The terms also cover jobs the partner accepted before that. Either company can end it in writing with 14 days of notice. Jobs already accepted are completed.', 'If one company seriously breaks these terms, the other can end the cooperation immediately.', 'If MoveX changes these terms, the new terms are shown in the app and apply after the partner has accepted them.', 'Finnish law applies. Disagreements are first settled by discussion, and otherwise in the Pirkanmaa District Court.']],
  ];
  const PRIVACY = [
    ['Who is responsible', ['MoveX Logistics, business ID 3615629-3, Tampere. Questions: info@movexlogistics.fi.']],
    ['What we store', ['Your name, company, business ID, email and login. We never see your password.', 'Your permits and insurance: whether we have received them, and the copies you send us.', 'Your jobs: when you accepted, started and finished them, and the working time.', 'The busy times in your calendar. If you connect Google Calendar, we save only the times, not the names of your events.', 'Your phone’s notification address, if you turn on notifications.', 'The app does not track your location.']],
    ['Why we use it', ['To offer you jobs, agree on them and pay for them. The basis is our cooperation agreement.', 'For bookkeeping and checks that the law requires.', 'We do not sell your data or use it for advertising.']],
    ['Who can see it', ['MoveX. Other partners do not see your data.', 'A customer gets your name and phone number when it is needed for the job.', 'Our service providers: Supabase (database), Cloudflare (hosting), Resend and Google (email, calendar, maps and fonts), and the notification service of your phone. Some of them may handle data outside the EU, with the safeguards that EU law requires.']],
    ['How long we keep it', ['Your account: until the cooperation has ended and open matters are settled.', 'Invoices and other receipts: six years, as the Finnish Accounting Act requires.']],
    ['Customer data', ['You see the name and phone number of a customer after you accept the job. Use them only for that job.', 'If customer data is lost or ends up with the wrong person, tell MoveX right away.']],
    ['Your rights', ['You can ask to see, correct or delete your data, or object to its use. Email us, and we answer within one month.', 'You can also complain to the Data Protection Ombudsman (tietosuoja.fi).']],
  ];
  const sections = (list, numbered) => list.map(([t, l], n) => `<h3 class="sec">${numbered ? `${n + 1}. ` : ''}${t}</h3><ul class="terms">${l.map((x) => `<li>${x}</li>`).join('')}</ul>`).join('');
  const termsView = () => `<h2>Partner terms</h2><p class="mut">MoveX Logistics, version 1</p>${sections(TERMS, true)}`;
  const acceptedAt = (at) => new Date(at).toLocaleString('en-GB', { timeZone: 'Europe/Helsinki', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const profile = () => `<h2>My profile</h2><div class="box"><p class="mut">Company</p><h3>${esc(S.name)}</h3><p class="mut" style="margin-top:10px">Business ID</p><h3>${esc(S.business_id) || 'Not added yet'}</h3></div><div class="box"><h3>Documents</h3>${papers(S)}</div>${btn('tab', 'Read the partner terms', 'alt', 'terms')}${btn('tab', 'Privacy notice', 'alt', 'privacy')}${btn('out', 'Log out', 'alt')}`;
  function partner() {
    // Nothing else opens before the partner has accepted the terms. The server also refuses to accept a job before that.
    if (!S.terms_at) return `<div class="hd"><div><b>MoveX Logistics</b><small>Partner app</small></div></div><main>${termsView()}<p style="margin-top:20px"><b>By pressing the button, I accept these terms on behalf of my company.</b></p>${btn('terms', 'Accept and continue')}<details><summary>Privacy notice: how we handle your data</summary>${sections(PRIVACY)}</details></main>`;
    const j = openId && job(openId), nw = S.jobs.filter((x) => x.status === 'new'), act = S.jobs.filter((x) => ['accepted', 'way', 'working'].includes(x.status)), done = S.jobs.filter((x) => x.status === 'done').reverse();
    const body = j ? partnerJob(j) : tab === 'new' ? `<h2>New jobs</h2>${pushBox()}${nw.map(jobCard).join('') || '<p class="mut" style="margin-top:12px">No new jobs right now. You get a message when one arrives.</p>'}`
      : tab === 'my' ? `<h2>My jobs</h2>${act.map(jobCard).join('') || '<p class="mut" style="margin-top:12px">No accepted jobs yet.</p>'}${done.length ? `<h3 class="sec">Finished</h3>${done.map(jobCard).join('')}` : ''}` : tab === 'profile' ? profile()
      : tab === 'terms' ? `<button class="back" data-a="tab" data-id="profile">Back to my profile</button>${termsView()}<p class="mut" style="margin-top:16px">Accepted ${acceptedAt(S.terms_at)}</p>`
      : tab === 'privacy' ? `<button class="back" data-a="tab" data-id="profile">Back to my profile</button><h2>Privacy notice</h2>${sections(PRIVACY)}` : calendar();
    const t = (k, l, c) => `<button data-a="tab" data-id="${k}" class="${tab === k ? 'on' : ''}">${l}${c ? `<span class="n">${c}</span>` : ''}</button>`;
    return `<div class="hd"><div><b>MoveX Logistics</b><small>Partner app</small></div><span class="acts"><button data-a="pause" class="${S.paused ? 'off' : ''}">${S.paused ? 'Paused' : 'Taking jobs'}</button><button class="pic" data-a="tab" data-id="profile" aria-label="My profile"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6z"/></svg></button></span></div><main>${body}</main><nav class="nav">${t('new', 'New', nw.length)}${t('my', 'My jobs')}${t('cal', 'Calendar')}</nav>`;
  }

  // ---- Office ----
  const who = (id) => S.partners.find((p) => p.id === id);
  const officeCard = (j) => `<button class="card${who(j.partner_id)?.me && !['review', 'declined'].includes(j.status) ? ' own' : ''}" data-a="open" data-id="${j.id}"><span class="row"><span><span class="date">${shortDay(j.day)}, ${time(j)}</span><br><span class="mut">Job ${j.id}${j.customer_name ? ` · ${esc(j.customer_name)}` : ''}</span></span>${pill(j)}</span>${route(j)}<span class="row" style="margin-top:12px"><span class="mut">${crew(j.movers)}</span><span class="mut">${['review', 'declined'].includes(j.status) ? 'Nobody chosen yet' : who(j.partner_id)?.me ? '<b>You</b>' : esc(who(j.partner_id)?.name ?? 'No partner')}${j.pay_type === 'fixed' && j.pay ? ` · €${+j.pay}` : ''}</span></span></button>`;
  const me = () => S.partners.find((p) => p.me);
  const isMine = (j) => j.partner_id === me()?.id && ['accepted', 'way', 'working'].includes(j.status);
  // Areas: a job inside one area belongs to its crew. Everything else is a city-to-city job.
  const AREAS = { tampere: ['Tampere', /tampere|pirkkala|nokia|ylöjärvi|lempäälä|kangasala|kihniö|sastamala|pälkäne|sääksjärvi|valkeakoski|hervanta/i], capital: ['Helsinki', /helsinki|espoo|vantaa|kauniainen|kerava|tuusula|järvenpää/i], oulu: ['Oulu', /oulu|kempele|haukipudas/i], jyvaskyla: ['Jyväskylä', /jyväskylä|muurame|laukaa/i], turku: ['Turku', /turku|kaarina|raisio|naantali/i] };
  const areaName = (k) => AREAS[k]?.[0] ?? k;
  const areaOf = (a) => Object.keys(AREAS).find((k) => AREAS[k][1].test(town(a))) ?? town(a);
  const cityOf = (j) => { const a = areaOf(j.from_address), b = areaOf(j.to_address); return a === b ? a : 'long'; };
  const inCity = (j) => city === 'all' || cityOf(j) === city;
  const chips = () => { const keys = ['tampere', 'capital', ...new Set([...S.partners.map((p) => p.area), ...S.jobs.map(cityOf)].filter((k) => !['tampere', 'capital', 'long'].includes(k))), 'long']; return `<div class="chips">${[['all', 'All'], ...keys.map((k) => [k, k === 'long' ? 'City to city' : areaName(k)])].map(([k, l]) => `<button data-a="city" data-id="${k}" aria-pressed="${city === k}">${esc(l)}</button>`).join('')}</div>`; };
  // My own other jobs at the same time, with half an hour between.
  const clashes = (j) => { if (j.start_min === null) return [];
    const a = j.start_min, b = a + j.work_min, hit = (x, y) => x < b + 30 && y + 30 > a;
    return S.jobs.filter((x) => x.id !== j.id && isMine(x) && x.day === j.day && x.start_min !== null && hit(x.start_min, x.start_min + x.work_min)).map((x) => `your job ${x.id}, ${hm(x.start_min)}–${hm(x.start_min + x.work_min)}`); };
  const warn = (j) => { const c = clashes(j); return c.length ? `<p class="err">Same time: ${esc(c.join('; '))}</p>` : ''; };
  const prices = (j, own) => {
    const l = j.pay_type === 'fixed' && j.pay ? [`Fixed price €${+j.pay}${own ? '' : ' (a partner sees this)'}`] : [j.customer_rate ? `Customer pays €${+j.customer_rate}/h (only you see this)` : '', !own && j.pay ? `Partner is paid €${+j.pay}/h (only you see this)` : ''].filter(Boolean);
    return l.length ? `<div class="box"><h3>Price</h3>${l.map((x) => `<p>${x}</p>`).join('')}</div>` : '';
  };
  function officeJob(j) {
    const p = who(j.partner_id), own = p?.me, open_ = ['review', 'declined'].includes(j.status), live = ['new', 'accepted', 'way'].includes(j.status);
    let act = '', clock = '';
    if (open_) { const here = areaOf(j.from_address), there = areaOf(j.to_address), list = S.partners.filter((x) => !x.me).sort((a, b) => [here, there].includes(b.area) - [here, there].includes(a.area));
      act = `<div class="box"><h3>Who does this job?</h3>${warn(j)}${btn('ask', "I'll do it", here === 'tampere' || there === 'tampere' ? '' : 'alt', j.id + ':take')}${list.map((x) => (x.active ? btn('ask', `Send to ${esc(x.name)}`, x.area === here && here !== 'tampere' ? '' : 'alt', `${j.id}:send:${x.id}`) : `<p class="mut" style="margin-top:10px">${esc(x.name)} has not opened the app yet.</p>`)).join('')}</div>`; }
    if (own) {
      if (j.status === 'accepted') act = warn(j) + btn('ask', "I'm on the way", '', j.id + ':way');
      if (j.status === 'way') act = btn('ask', 'Start work', '', j.id + ':start');
      if (j.status === 'working') clock = `<div class="box"><p class="mut" style="text-align:center">Working time (h:min)</p><p class="clock">${worked(j)}</p>${btn('ask', 'Finish job', '', j.id + ':finish')}</div>`;
    }
    const drive = own && isMine(j) ? `<div class="half">${maplink('Drive to pickup', '', j.from_address)}${maplink('Drive to delivery', '', j.to_address)}</div>` : maplink('See route in Google Maps', j.from_address, j.to_address);
    return `<button class="back" data-a="back">Back</button><div class="row"><div><h2>${long(j.day)}</h2><p class="mut">${time(j)} · ${away(j.day)} · about ${hours(j.work_min)} · job ${j.id}</p></div>${pill(j)}</div>${clock}${j.status === 'done' ? doneBox(j) + (j.km ? `<p class="mut" style="margin-top:8px">Odometer ${j.km.toLocaleString('fi-FI')} km</p>` : '') : ''}${route(j, true)}${drive}${open_ ? act : ''}${details(j)}
${open_ ? '' : `<div class="box"><h3>Done by</h3><p>${own ? 'You' : esc(p?.name ?? 'Not chosen')}</p></div>`}${prices(j, own)}<div class="box"><h3>Customer</h3><p>${esc(j.customer_name) || 'No name'}</p>${phone(j.customer_phone || '')}</div>${j.office_note ? `<div class="box"><h3>Only for you</h3><p class="pre">${esc(j.office_note)}</p></div>` : ''}
${open_ ? '' : act}${j.status === 'cancelled' ? '' : btn('edit', 'Edit job', 'alt', j.id)}${live ? btn('ask', own ? 'Give it to a partner instead' : 'Take back from partner', 'alt', j.id + (own ? ':release' : ':recall')) : ''}${['done', 'cancelled'].includes(j.status) ? '' : btn('ask', 'Cancel job', 'no', j.id + ':cancel')}`;
  }
  function officeCalendar() {
    pick ??= S.today; if (pick < S.today) pick = S.today;
    const on = (d) => S.jobs.filter((x) => x.day === d && x.status !== 'cancelled' && inCity(x));
    let days = ''; for (let n = 0; n < 60; n++) { const d = plus(S.today, n), c = on(d).length; days += `<button data-a="day" data-id="${d}" class="${d === pick ? 'on' : ''}">${D(d, { weekday: 'short' })}<b>${D(d, { day: 'numeric' })}</b>${D(d, { month: 'short' })}<i class="${c ? 'cnt' : ''}">${c || ''}</i></button>`; }
    const rows = on(pick).map((x) => ({ t: x.start_min ?? -1, h: `<button class="line ${isMine(x) || (who(x.partner_id)?.me && x.status === 'done') ? 'me' : x.status === 'review' || x.status === 'declined' ? 'open' : ''}" data-a="open" data-id="${x.id}"><i>${x.start_min === null ? 'Open' : hm(x.start_min)}</i><span><b>${esc(short_(x))}</b><small>${['review', 'declined'].includes(x.status) ? 'Nobody chosen yet' : who(x.partner_id)?.me ? 'You' : esc(who(x.partner_id)?.name ?? '')} · ${ST[x.status][0]}</small></span></button>` })).sort((a, b) => a.t - b.t);
    return `<h2>Calendar</h2>${chips()}<div class="days">${days}</div><h3>${long(pick)}</h3><div style="margin-top:8px">${rows.map((r) => r.h).join('') || '<p class="mut">Nothing on this day.</p>'}</div>`;
  }
  const short_ = (j) => (town(j.from_address) === town(j.to_address) ? `Inside ${town(j.from_address)}` : `${town(j.from_address)} to ${town(j.to_address)}`);
  const inp = (n, l, v, x = '') => `<label>${l}<input name="${n}" value="${esc(v)}" ${x}></label>`, area = (n, l, v) => `<label>${l}<textarea name="${n}">${esc(v)}</textarea></label>`;
  const opt = (v, l, on) => `<option value="${esc(v)}"${on ? ' selected' : ''}>${esc(l)}</option>`;
  function jobForm(j) {
    const old = j.id && j.status === 'done';
    if (old) return `<button class="back" data-a="back">Go back</button><h2>Job ${j.id}</h2><form data-f="job">${inp('worked_h', 'Working time, hours', +((j.worked_min ?? 0) / 60).toFixed(2), 'type="number" step="any" min="0" max="100" required')}${area('office_note', 'Only for you', j.office_note)}${problem()}<button class="btn"${busy ? ' disabled' : ''}>Save</button></form>`;
    return `<button class="back" data-a="back">Go back</button><h2>${j.id ? `Edit job ${j.id}` : 'New job'}</h2><form data-f="job"><div class="half">${inp('day', 'Date', j.day, 'type="date" required')}${inp('time', 'Start (empty: open)', j.start_min == null ? '' : hm(j.start_min), 'type="time"')}</div>
<div class="half">${inp('hours', 'Estimated hours', +((j.work_min ?? 120) / 60).toFixed(2), 'type="number" step="0.5" min="0.5" max="24" required')}<label>Crew<select name="movers">${[0, 1, 2, 3].map((n) => opt(n, crew(n), n === j.movers)).join('')}</select></label></div>
${inp('from_address', 'Pickup address', j.from_address, 'required maxlength="300"')}${inp('from_access', 'Pickup floor and lift', j.from_access, 'maxlength="80" placeholder="floor 3, lift"')}${inp('to_address', 'Delivery address', j.to_address, 'required maxlength="300"')}${inp('to_access', 'Delivery floor and lift', j.to_access, 'maxlength="80" placeholder="floor 2, no lift"')}
${area('items', 'Items', j.items)}${area('note', 'Note for the partner', j.note)}<label>Who does it<select name="partner_id">${opt('', 'Not chosen', !j.partner_id)}${S.partners.map((p) => opt(p.id, p.me ? 'You' : p.name, p.id === j.partner_id)).join('')}</select></label>
<div class="half"><label>Price type<select name="pay_type">${opt('hour', 'Partner per hour (hidden from them)', j.pay_type !== 'fixed')}${opt('fixed', 'Fixed price (partner sees it)', j.pay_type === 'fixed')}</select></label>${inp('pay', 'Euros', j.pay == null ? '' : +j.pay, 'type="number" step="0.01" min="0"')}</div>
${inp('customer_rate', 'Customer pays per hour, € (only you see this)', j.customer_rate == null ? '' : +j.customer_rate, 'type="number" step="0.01" min="0"')}
${inp('customer_name', 'Customer', j.customer_name, 'maxlength="120"')}${inp('customer_phone', 'Customer phone', j.customer_phone, 'type="tel" maxlength="40"')}${area('office_note', 'Only for you (the partner never sees this)', j.office_note)}${problem()}<button class="btn"${busy ? ' disabled' : ''}>Save</button></form>`;
  }
  function partnerForm(p) {
    const r = (k, l) => inp(k, l, p[k] == null ? '' : +p[k], 'type="number" step="0.01" min="0"');
    return `<button class="back" data-a="back">Go back</button><h2>${p.id ? esc(p.name) : 'New partner'}</h2><form data-f="partner">${inp('name', 'Name', p.name, 'required maxlength="80"')}${inp('business_id', 'Business ID (Y-tunnus)', p.business_id, 'maxlength="9" placeholder="1234567-8" pattern="[0-9]{7}-[0-9]"')}${inp('email', 'Email (their username)', p.email, `type="email" required ${p.active ? 'readonly' : ''}`)}<label>Area<select name="area">${Object.keys(AREAS).map((k) => opt(k, k === 'capital' ? 'Helsinki, Espoo, Vantaa' : AREAS[k][0] + ' region', k === (p.area ?? 'oulu'))).join('')}</select></label>
<h3 class="sec">Pay per hour, €</h3><p class="mut">Only you see these. Used for hourly website bookings. If one is empty, you decide for each job.</p><div class="half">${r('rate_0', 'Van + driver')}${r('rate_1', '+ 1 helper')}</div><div class="half">${r('rate_2', '2 movers, Mon–Fri')}${r('rate_2_weekend', '2 movers, Sat–Sun')}</div>${r('rate_3', '3 movers')}
<label class="chk"><input type="checkbox" name="auto_send"${p.auto_send !== false ? ' checked' : ''}>Send hourly website bookings straight to this partner</label><label class="chk"><input type="checkbox" name="traficom_ok"${p.traficom_ok ? ' checked' : ''}>Traficom notification received</label><label class="chk"><input type="checkbox" name="insurance_ok"${p.insurance_ok ? ' checked' : ''}>Insurance certificate received</label>${problem()}<button class="btn"${busy ? ' disabled' : ''}>Save</button></form>`;
  }
  function office() {
    const j = openId && job(openId), jobs = S.jobs.filter(inCity), need = jobs.filter((x) => (['review', 'declined'].includes(x.status) || late(x)) && x.day >= S.today), mine = jobs.filter(isMine), up = jobs.filter((x) => ['new', 'accepted', 'way', 'working'].includes(x.status) && !need.includes(x) && !mine.includes(x)), old = jobs.filter((x) => !need.includes(x) && !up.includes(x) && !mine.includes(x)).reverse();
    const sec = (t, l, none) => (l.length || none ? `<h3 class="sec">${t}${l.length ? ` <span class="mut">${l.length}</span>` : ''}</h3>${l.map(officeCard).join('') || `<p class="mut">${none}</p>`}` : '');
    const body = form ? (form.kind === 'job' ? jobForm(form.v) : partnerForm(form.v)) : j ? officeJob(j) : tab === 'jobs'
      ? `${pushBox()}${chips()}${sec('Needs you', need)}${sec('My jobs', mine, 'You have no jobs here.')}${sec('With partners', up, 'Nothing is with a partner here.')}${sec('Earlier', old)}${btn('add', 'Add a job', 'alt')}`
      : tab === 'calendar' ? officeCalendar()
      : tab === 'partners' ? `<h2>Partners</h2>${S.partners.filter((p) => !p.me).map((p) => `<div class="card"><div class="row"><div><span class="date">${esc(p.name)}</span><p class="mut">${esc(areaName(p.area))} · ${esc(p.email)}</p></div><span class="pill ${p.active ? 'ok' : 'bad'}">${p.active ? (p.paused ? 'Paused' : 'Taking jobs') : 'Not logged in yet'}</span></div><p class="mut" style="margin-top:6px">Sees only the jobs you send, never other cities. ${p.calendar ? (p.ics_ok === false ? 'Google Calendar does not answer.' : 'Google Calendar connected.') : ''}</p><p style="margin-top:8px">Business ID ${esc(p.business_id) || 'not added yet'}</p>${papers(p)}<div class="half">${btn('editp', 'Settings', 'alt', p.id)}${btn('invite', p.active ? 'New password link' : 'Login link', p.active ? 'alt' : '', p.id)}</div></div>`).join('')}${btn('addp', 'Add a partner in a new city')}${btn('out', 'Log out', 'alt')}`
        : `<h2>Alerts</h2><ul class="log" style="margin-top:10px">${S.events.map((e) => `<li>${esc(e.what)}<br><span class="mut">${new Date(e.at).toLocaleString('en-GB', { timeZone: 'Europe/Helsinki', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span></li>`).join('') || '<li>Nothing yet.</li>'}</ul>`;
    const all = S.jobs.filter((x) => (['review', 'declined'].includes(x.status) || late(x)) && x.day >= S.today).length;
    const t = (k, l, c) => `<button data-a="tab" data-id="${k}" class="${tab === k ? 'on' : ''}">${l}${c ? `<span class="n">${c}</span>` : ''}</button>`;
    return `<div class="hd"><div><b>MoveX Logistics</b><small>All cities</small></div></div><main>${body}</main><nav class="nav">${t('jobs', 'Jobs', all)}${t('calendar', 'Calendar')}${t('partners', 'Partners')}${t('alerts', 'Alerts')}</nav>`;
  }

  // ---- Questions before anything important ----
  const Q = {
    accept: ['Accept this job?', 'Accept job', '', 'If you need to cancel later, contact MoveX.'], decline: ['Decline this job?', 'Decline job', 'no', 'MoveX is told right away and can ask someone else.'],
    way: ['On the way?', "Yes, I'm on the way", '', 'MoveX is told that you have left.'], start: ['Start work now?', 'Start work', '', 'The working time starts now.'], finish: ['Finish this job?', 'Finish job', '', 'The working time stops, and MoveX is told.'],
    take: ['Do this job yourself?', "Yes, I'll do it", '', 'It goes to My jobs. You can still give it to a partner later.'], release: ['Give this job away?', 'Give it away', 'no', 'It goes back to Needs you, where you choose a partner.'],
    send: ['Send this job?', 'Send', '', 'The partner gets a message right away.'], recall: ['Take this job back?', 'Take back', 'no', 'The partner is told that they do not need to do it.'], cancel: ['Cancel this job?', 'Cancel job', 'no', 'A partner who has the job is told. The customer is not told.'],
  };
  const DONE = { take: 'It is now in My jobs.', release: 'Choose a partner for it.', accept: 'Job accepted. It is in your calendar.', decline: 'Job declined.', way: 'MoveX has been told.', start: 'The working time is running.', finish: 'Job finished. Good work.', send: 'Sent to the partner.', recall: 'Taken back.', cancel: 'Job cancelled.' };
  function overlay() {
    if (!dlg) return '';
    if (dlg.url) return `<div class="dlg" role="dialog" aria-modal="true"><h2>Link for ${esc(dlg.name)}</h2><p>Send it to them yourself, for example on WhatsApp. They choose their own password. It works once, for 3 days.</p><label>Link<input id="lnk" readonly value="${esc(dlg.url)}"></label>${btn('copy', 'Copy link')}${btn('close', 'Close', 'alt')}</div>`;
    const j = job(dlg.id), own = S.role === 'office' && isMine(j ?? {}), q = [...(Q[dlg.what] ?? [])]; if (!j) return '';
    if (dlg.to) q[0] = `Send to ${esc(who(dlg.to)?.name)}?`; if (own) q[3] = { way: 'The job is marked as on the way.', start: 'The working time starts now.', finish: 'The working time stops.' }[dlg.what] ?? q[3];
    const clash = dlg.what === 'accept' && j.start_min !== null && S.jobs.find((x) => x.id !== j.id && ['accepted', 'way', 'working'].includes(x.status) && x.day === j.day && x.start_min !== null && x.start_min < j.start_min + j.work_min + 30 && x.start_min + x.work_min + 30 > j.start_min);
    return `<div class="dlg" role="dialog" aria-modal="true"><h2>${q[0]}</h2><p><b>${long(j.day)}, ${time(j)}</b> (${away(j.day)})</p><p>${esc(town(j.from_address))} to ${esc(town(j.to_address))}${S.role === 'office' || j.pay ? `, ${S.role === 'office' && j.customer_rate && (own || dlg.what === 'take') ? `€${+j.customer_rate}/h` : pay(j)}` : ''}</p>${clash ? `<p class="err">You already have job ${clash.id} that day at ${time(clash)}.</p>` : ''}${dlg.what === 'take' ? warn(j) : ''}<p class="mut" style="margin-top:8px">${q[3]}</p>${own && dlg.what === 'finish' ? '<label>Odometer now, km (for your driving log)<input id="odo" type="number" inputmode="numeric" min="0" placeholder="for example 380250"></label>' : ''}${problem()}${btn('do', q[1], q[2])}${btn('close', 'Go back', 'alt')}</div>`;
  }

  // ---- Drawing ----
  let shown = '';
  function draw(keep) {
    const typing = keep && (form || document.activeElement?.matches?.('input,textarea,select') || document.querySelector('details[open]'));
    if (typing) return;
    const y = $('app').querySelector('main')?.scrollTop, x = $('app').querySelector('.days')?.scrollLeft, now = `${tab} ${openId} ${!!form} ${!!S?.terms_at}`;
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
    tab: (i) => { tab = i; openId = form = null; err = ''; }, open: (i) => { openId = +i; }, back: () => { form ? (form = null) : (openId = null); err = ''; }, day: (i) => { pick = i; }, city: (i) => { city = i; },
    hour: (i) => { const h = mineHours(pick), n = +i; setHours(h.includes(n) ? h.filter((x) => x !== n) : [...h, n]); }, whole: (i) => { setHours(i ? Array.from({ length: 16 }, (_, n) => n + 7) : []); },
    ask: (i) => { const [id, what, to] = i.split(':'); dlg = { id: +id, what, to: to ? +to : undefined }; err = ''; }, close: () => { dlg = null; err = ''; },
    do: () => run(async () => { const { id, what, to } = dlg, km = Number($('odo')?.value) || undefined; await call(what, { id, to, km }); dlg = null; if (['take', 'release'].includes(what)) openId = id; if (what === 'decline') openId = null; if (what === 'accept') tab = 'my'; say(S.role === 'office' && what === 'way' ? 'Marked as on the way.' : DONE[what]); }),
    terms: () => run(async () => { await call('terms'); say('Thank you. The terms are accepted.'); }), pause: () => run(() => call('pause', { on: !S.paused })), nocal: () => run(() => call('calendar', { url: '' })), push: () => run(turnPush), out: () => logout(), again: () => { err = ''; load(); },
    add: () => { form = { kind: 'job', v: { day: S.today, movers: 2, work_min: 120, partner_id: null } }; }, edit: (i) => { form = { kind: 'job', v: job(+i) }; },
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
        : { ...f, id: o.id, start_min: t ? t[0] * 60 + t[1] : null, work_min: Math.round(Number(f.hours) * 60), movers: Number(f.movers), pay: num(f.pay), customer_rate: num(f.customer_rate), partner_id: num(f.partner_id) };
      const d = await call('save', { job: v }); form = null; openId = d.id; say('Saved.');
    },
    partner: async (f) => { const v = { ...f, id: form.v.id, auto_send: f.auto_send === 'on', traficom_ok: f.traficom_ok === 'on', insurance_ok: f.insurance_ok === 'on' }; for (const k of ['rate_0', 'rate_1', 'rate_2', 'rate_2_weekend', 'rate_3']) v[k] = num(v[k]); await call('partner', { partner: v }); form = null; say('Saved.'); },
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
