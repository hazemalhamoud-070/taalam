/* node supabase/tests/sync.test.cjs   Progress merge and sync against a mock client: two devices, one account. No network. */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(process.env.AUTH_JS || path.join(__dirname, '../../brand/auth.js'), 'utf8'), DAY = 864e5, NOW = Date.now();
const copy = o => o === undefined ? o : JSON.parse(JSON.stringify(o)), tick = (n = 30) => new Promise(r => setTimeout(r, n));
const ymd = (n, pad) => { const d = new Date(NOW - n * DAY); return pad ? d.toISOString().slice(0, 10) : d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate(); };
const UA = '00000000-0000-4000-8000-00000000000a', UB = '00000000-0000-4000-8000-00000000000b';

function server() { return { progress: [], consents: [], fail: false, reads: 0, beforeWrite: null, writes: 0 }; }
function client(db, uid) {
  let cb = null;
  const from = table => {
    const q = { f: [], op: 'select' };
    const run = async () => {
      if (q.op === 'select') db.reads++;
      if (db.fail) return db.fail === true ? { data: null, status: 0, error: { message: 'Failed to fetch' } } : { data: null, status: db.fail, error: { message: 'x', code: 'x' } };
      const mine = r => r.user_id === uid && q.f.every(([k, v]) => r[k] === v);
      if (q.op === 'insert') { db.writes++; const r = Object.assign({ user_id: uid, rev: 1, generation: 0 }, copy(q.v)); assert.equal(r.user_id, uid);
        if (table === 'progress') { if (db.progress.some(x => x.user_id === uid && x.section === r.section)) return { error: { code: '23505' } }; assert(JSON.stringify(r.data).length <= 262144); }
        db[table].push(r); return { data: null, error: null }; }
      if (q.op === 'update') { if (db.beforeWrite) { const f = db.beforeWrite; db.beforeWrite = null; f(); }
        const rows = db[table].filter(mine); rows.forEach(r => { assert(q.v.generation >= r.generation); Object.assign(r, copy(q.v)); r.rev++; db.writes++; }); return { data: copy(rows.map(r => ({ rev: r.rev }))), error: null }; }
      const rows = copy(db[table].filter(mine)); if (table === 'consents') rows.reverse();
      return { data: q.one ? rows[0] || null : rows, error: null };
    };
    const api = { select: () => api, eq: (k, v) => (q.f.push([k, v]), api), order: () => api, limit: () => api, maybeSingle: () => (q.one = 1, api), insert: v => (q.op = 'insert', q.v = v, api), update: v => (q.op = 'update', q.v = v, api), then: (a, b) => run().then(a, b) };
    return api;
  };
  /* like the real client: 'local' forgets the session first and only then tells the server; 'global' keeps it when the server cannot be reached */
  const signOut = async ({ scope }) => { const error = db.fail ? { message: 'Failed to fetch', status: 0 } : null; if (scope === 'local' || !error) cb('SIGNED_OUT', null); await tick(1); return { error }; };
  return { from, auth: { signOut, getUserIdentities: async () => ({ data: { identities: [] } }), onAuthStateChange: f => { cb = f; }, getSession: async () => ({ data: {} }) }, as: id => { uid = id; }, signIn: () => cb('SIGNED_IN', { user: { id: uid, email: 'x@example.com' } }), signOut: () => cb('SIGNED_OUT', null) };
}
/* as much of a page as the account sheet needs */
function dom() {
  const all = e => e.kids.flatMap(k => typeof k === 'string' ? [] : [k, ...all(k)]);
  class El {
    constructor(tag) { Object.assign(this, { tag, kids: [], on: {}, at: {}, up: null, className: '', open: false, style: {} }); }
    get textContent() { return this.kids.map(k => typeof k === 'string' ? k : k.textContent).join(''); } set textContent(v) { this.kids = v ? [String(v)] : []; }
    get childNodes() { return this.kids; } get firstChild() { return this.kids[0]; } get isConnected() { return this === body || !!this.up && this.up.isConnected; }
    append(...a) { a.forEach(k => { if (k === '') return; if (typeof k !== 'string') k.up = this; this.kids.push(k); }); } appendChild(k) { this.append(k); return k; }
    replaceChildren(...a) { this.kids.forEach(k => { if (typeof k !== 'string') k.up = null; }); this.kids = []; this.append(...a); }
    remove() { if (this.up) { this.up.kids = this.up.kids.filter(k => k !== this); this.up = null; } }
    setAttribute(k, v) { this.at[k] = String(v); } getAttribute(k) { return k in this.at ? this.at[k] : null; } removeAttribute(k) { delete this.at[k]; }
    addEventListener(k, f) { (this.on[k] = this.on[k] || []).push(f); } click() { (this.on.click || []).forEach(f => f({ target: this })); }
    showModal() { this.open = true; } close() { this.open = false; } focus() {} scrollIntoView() {} querySelector() { return null; }
  }
  const body = new El('body'), sheet = () => body.kids[body.kids.length - 1];
  return { body, createElement: t => new El(t), text: () => sheet() ? sheet().textContent : '', title: () => sheet() ? all(sheet()).find(e => e.tag === 'h2').textContent : '',
    press: async (label, wait = 60) => { const b = all(sheet()).find(e => e.tag === 'button' && e.textContent === label); assert(b, 'no button ' + label + ' in: ' + sheet().textContent); b.click(); await tick(wait); },
    shut: async () => { all(sheet()).find(e => e.className === 'ma-x').click(); await tick(60); } };
}
function device(store, page, shared) {
  const m = shared || new Map(Object.entries(store || {}).map(([k, v]) => [k, JSON.stringify(v)]));
  const ls = () => ({ getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) });
  const win = { MTConsent: { TERMS: '2026-12-26', termsAccepted: () => true, record: () => ({ terms: null, analytics: null }), granted: () => false, connect() {}, onChange() {}, track() { return false; }, forget() {} }, addEventListener() {} };
  const ui = dom(), clock = { add: 0, every: [] }, nav = { onLine: true };
  class Clock extends Date { constructor(...a) { if (a.length) super(...a); else super(Clock.now()); } static now() { return Date.now() + clock.add; } }
  const ctx = { window: win, document: { body: ui.body, createElement: ui.createElement, currentScript: { src: 'https://x.test/taalam/brand/auth.js' }, documentElement: { lang: 'ar' }, visibilityState: 'visible', addEventListener() {} },
    location: { href: 'https://x.test/taalam/' + (page === undefined ? 'kalimat/' : page), hash: '', reload() { win.reloaded = (win.reloaded || 0) + 1; } }, history: {}, navigator: nav, localStorage: ls(), sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} }, URL, URLSearchParams, setTimeout, setInterval: (f, ms) => clock.every.push([f, ms]), console, Date: Clock, Math, JSON };
  vm.runInNewContext(src, ctx);
  /* let time pass in this browser */
  const pass = async sec => { for (let i = 0; i < sec; i += 2) { clock.add += 2000; for (const [f, ms] of clock.every) if (ms === 2000) f(); await tick(8); } };
  return { m, ui, nav, pass, win, A: win.MTAuth, get: k => JSON.parse(m.get(k) || 'null'), put: (k, v) => m.set(k, JSON.stringify(v)), start: async c => { win.MTAuth.init({ client: c }); c.signIn(); await tick(); } };
}
const L = 'nl-ar-a0-v1', G = 'nl-ar-games', D = 'rijbewijs-study-v1';
const word = (b, seen, o) => Object.assign({ b, due: NOW, seen, wrong: 0, s: NOW - 5 * DAY }, o);
const lang = (w, streak) => ({ w, n: 0, day: { d: ymd(0), fresh: 1, done: 1 }, streak: streak || { last: ymd(0), n: 1 }, set: { per: 2, auto: 1, pron: 1, big: 0 } });
const eq = (a, b, m) => assert.deepStrictEqual(copy(a), copy(b), m);
const tests = [], t = (n, f) => tests.push([n, f]);
const { clean, merge } = device().A.progress;

t('nothing is lost: both sides stay', () => { const m = merge('lang', lang({ huis: word(2, 3) }), lang({ fiets: word(1, 1) })); eq(Object.keys(m.w).sort(), ['fiets', 'huis']); });
t('the device with more practice decides the strength; counters keep the highest', () => { const m = merge('lang', lang({ a: word(0, 6, { wrong: 1 }) }), lang({ a: word(4, 5, { wrong: 3, s: NOW - 9 * DAY }) })).w.a; assert.equal(m.b, 0); assert.equal(m.seen, 6); assert.equal(m.wrong, 3); assert.equal(m.s, NOW - 9 * DAY); });
t('streaks that touch become one', () => {
  const s = (a, b) => merge('lang', lang({}, a), lang({}, b)).streak.n;
  assert.equal(s({ last: ymd(0), n: 1 }, { last: ymd(1), n: 10 }), 11); assert.equal(s({ last: ymd(0), n: 3 }, { last: ymd(1), n: 5 }), 6); assert.equal(s({ last: ymd(0), n: 1 }, { last: ymd(4), n: 10 }), 1); assert.equal(s({ last: '', n: 0 }, { last: ymd(1), n: 4 }), 4);
});
t('games: best results of both, fastest pairs time, first badge date', () => {
  const m = merge('games', { pairsBest: 40, speedBest: 9, badges: { s3: ymd(2) }, tests: { t1: { best: 5, attempts: 2, passed: '', passScore: 0, last: ymd(1) } }, gram: { g: { b: .5, n: 1, d: ymd(1) } } }, { pairsBest: 25, speedBest: 4, pairsFast: 1, badges: { s3: ymd(5), s7: ymd(1) }, weeks: { [ymd(7)]: ymd(3) }, tests: { t1: { best: 8, attempts: 1, passed: ymd(3), passScore: 8, last: ymd(3) } } });
  eq([m.pairsBest, m.speedBest, m.pairsFast, m.weekCount, m.badges, m.tests.t1], [25, 9, 1, 1, { s3: ymd(5), s7: ymd(1) }, { best: 8, attempts: 2, passed: ymd(3), passScore: 8, last: ymd(1) }]);
});
t('driving: per question, exams united without doubles', () => {
  const x = { s: 30, n: 40, d: NOW - DAY }, m = merge('drive', { box: { q1: 3 }, seen: { q1: 4 }, due: { q1: NOW }, wrong: {}, exams: [x], v: 2 }, { box: { q1: 0, q2: 2 }, seen: { q1: 5, q2: 2 }, due: { q1: NOW + 1, q2: NOW }, wrong: { q1: 1 }, exams: [x, { s: 35, n: 40, d: NOW }], v: 2 });
  eq([m.box, m.seen, m.due.q1, m.wrong, m.exams.length], [{ q1: 0, q2: 2 }, { q1: 5, q2: 2 }, NOW + 1, { q1: 1 }, 2]);
});
t('random states: same answer in both directions, stable when repeated, no entry lost, no counter lower', () => {
  const R = n => Math.floor(Math.random() * n), some = f => Object.fromEntries(Array.from({ length: R(8) }, () => ['k' + R(9), f()]));
  const gen = { lang: () => Object.assign(lang(some(() => word(R(6), R(9), { due: NOW + R(99), wrong: R(5) })), { last: ymd(R(5)), n: R(9) }), { set: {} }), games: () => ({ anaBest: R(9), pairsBest: R(60), badges: some(() => ymd(R(9))), weeks: some(() => ymd(R(9))), gram: some(() => ({ b: Math.random(), n: R(5), d: ymd(R(9)) })) }), drive: () => ({ box: some(() => R(5)), seen: some(() => R(9)), due: some(() => NOW + R(9)), wrong: some(() => R(9)), exams: Array.from({ length: R(4) }, () => ({ s: R(40), n: 40, d: NOW - R(5) })), v: 2 }) };
  const sort = v => Array.isArray(v) ? v.map(sort) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sort(v[k])])) : v;
  for (let i = 0; i < 3000; i++) for (const s of ['lang', 'games', 'drive']) {
    const a = gen[s](), b = gen[s](), m = merge(s, a, b); if (s !== 'games') { m.day = 0; }
    const n = merge(s, b, a); if (s !== 'games') n.day = 0; eq(sort(m), sort(n));
    const again = merge(s, merge(s, a, b), b); eq(sort(again), sort(merge(s, a, b)));
    if (s === 'lang') for (const x of [a, b]) for (const k in x.w) assert(m.w[k].seen >= x.w[k].seen && m.w[k].wrong >= x.w[k].wrong);
    if (s === 'drive') for (const x of [a, b]) for (const k in x.seen) assert(m.seen[k] >= x.seen[k]);
  }
});
t('hostile data is dropped', () => {
  const bad = JSON.parse('{"w":{"__proto__":{"b":5},"<img src=x onerror=1>":{"b":1},"ok":{"b":"<b>","seen":1e99,"due":"x"}},"streak":{"last":"<i>","n":5},"set":{"per":"<x>","evil":1},"day":{"d":"<s>"}}'), c = clean('lang', bad);
  eq(c.w, { ok: { b: 0, due: 0, seen: 0, wrong: 0, s: 0 } }); eq([c.streak, c.set, c.day.d], [{ last: '', n: 0 }, {}, '']); assert.equal(({}).b, undefined);
  for (const s of ['lang', 'games', 'drive']) for (const x of [null, [], 'x', 5, { w: [], exams: {}, badges: 'x', tests: [1] }]) assert(!/</.test(JSON.stringify(merge(s, x, bad))));
  eq(clean('drive', { set: { lang: '<', help: ['ar'] }, exams: [{ s: '<', n: 1 }, { s: 2, n: 1 }] }).exams, []);
});
t('a full state fits in the 256 KB limit', () => {
  const root = path.join(__dirname, '../..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), ids = new Set([...html.matchAll(/\['((?:[^'\\]|\\.)+)','(?:de|het|)','/g)].map(m => m[1].replace(/\\'/g, "'")));
  assert(ids.size > 200, 'word list found: ' + ids.size); const w = {}; ids.forEach(i => { w[i] = word(5, 100); });
  for (let i = 0; Object.keys(w).length < 1500; i++) w['toekomstig woord ' + i] = word(5, 100);
  const c = clean('lang', lang(w)); assert.equal(Object.keys(c.w).length, 1500, 'no word name is refused'); const size = JSON.stringify(c).length; assert(size * 1.2 < 262144, 'lang ' + size);
  const d = { box: {}, seen: {}, wrong: {}, due: {}, exams: Array.from({ length: 200 }, (_, i) => ({ s: 40, n: 40, d: NOW - i })) }; for (let i = 0; i < 1500; i++) for (const k of ['box', 'seen', 'wrong', 'due']) d[k]['q1234567' + i] = k === 'due' ? NOW : 3;
  const ds = JSON.stringify(clean('drive', d)).length; assert(ds * 1.1 < 262144, 'drive ' + ds); console.log('   words', ids.size, 'bytes', size, '; 1500 questions bytes', ds);
});
t('two devices meet in one account', async () => {
  const db = server(), a = device({ [L]: Object.assign(lang({ huis: word(2, 3) }), { future: 7 }) }), b = device({ [L]: lang({ fiets: word(1, 1) }), [D]: { box: { q1: 2 }, seen: { q1: 2 }, wrong: {}, due: {}, exams: [], v: 2 } });
  db.consents.push({ user_id: UA, type: 'terms', version: '2026-12-26', granted: true });
  await a.start(client(db, UA)); await b.start(client(db, UA)); assert.equal(b.A.status().state, 'saved'); eq(Object.keys(b.get(L).w).sort(), ['fiets', 'huis']);
  await a.A.syncNow(); eq(Object.keys(a.get(L).w).sort(), ['fiets', 'huis']); assert.equal(a.get(D).box.q1, 2); assert.equal(a.get(L).future, 7, 'unknown fields of this browser stay');
  const n = db.writes; await a.A.syncNow(); await b.A.syncNow(); await a.A.syncNow(); assert.equal(db.writes, n, 'no writes when nothing changed');
  /* another device writes between read and write */
  a.put(L, lang(Object.assign(a.get(L).w, { boek: word(1, 1) })));
  db.beforeWrite = () => { const r = db.progress.find(x => x.section === 'lang'); r.data.w.melk = word(1, 1); r.rev++; };
  await a.A.syncNow(); eq(Object.keys(db.progress.find(x => x.section === 'lang').data.w).sort(), ['boek', 'fiets', 'huis', 'melk']); assert('melk' in a.get(L).w);
  /* reset on one device empties the other, and is not undone by it */
  await b.A.syncNow(); b.put(L, lang({})); b.A.resetProgress('lang'); await tick(); eq(db.progress.find(x => x.section === 'lang').data.w, {});
  await a.A.syncNow(); eq(a.get(L).w, {}); a.put(L, lang({ nieuw: word(1, 1) })); await a.A.syncNow(); await b.A.syncNow(); eq(Object.keys(b.get(L).w), ['nieuw']);
});
t('offline keeps everything here and recovers', async () => {
  const db = server(), a = device({ [L]: lang({ huis: word(2, 3) }) }); db.consents.push({ user_id: UA, type: 'terms', version: '2026-12-26' }); await a.start(client(db, UA));
  a.put(L, lang({ huis: word(3, 4) })); db.fail = true; assert.equal(await a.A.syncNow(), false); assert.equal(a.A.status().state, 'offline'); assert.equal(a.get(L).w.huis.seen, 4); db.fail = false; await a.A.syncNow(); assert.equal(db.progress[0].data.w.huis.seen, 4);
});
t('data from a newer app is not touched', async () => {
  const db = server(), a = device({ [L]: lang({ huis: word(2, 3) }) }); db.consents.push({ user_id: UA, type: 'terms', version: '2026-12-26' }); db.progress.push({ user_id: UA, section: 'lang', data: { fmt: 2, x: 1 }, generation: 0, rev: 1 });
  await a.start(client(db, UA)); assert.equal(a.A.status().state, 'newer'); eq(db.progress[0].data, { fmt: 2, x: 1 });
});
t('an old driving save without stable ids is left alone', async () => {
  const db = server(), a = device({ [D]: { box: { 0: 1 }, seen: { 0: 1 } } }); db.consents.push({ user_id: UA, type: 'terms', version: '2026-12-26' }); await a.start(client(db, UA)); assert.equal(db.progress.length, 0); eq(a.get(D), { box: { 0: 1 }, seen: { 0: 1 } });
});
t('a reset in one tab is not undone by another tab that holds a waiting copy', async () => {
  const db = server(), a = device({ [L]: lang({ huis: word(2, 3) }) }, ''); db.consents.push({ user_id: UA, type: 'terms', version: '2026-12-26' });
  await a.start(client(db, UA)); const b = device(null, '', a.m); await b.start(client(db, UA));
  /* another phone adds a word; both tabs show the home page, so the merged copy waits for a reload */
  const r = db.progress.find(x => x.section === 'lang'); r.data.w.melk = word(1, 1); r.rev++;
  await a.A.syncNow(); await b.A.syncNow(); assert.equal(a.A.status().waiting, true); assert.equal(b.A.status().waiting, true);
  a.put(L, lang({})); a.A.resetProgress('lang'); assert.equal(b.A.status().waiting, false, 'dropped at once'); await tick();
  eq(r.data.w, {}); await b.A.syncNow(); await a.A.syncNow(); eq(a.get(L).w, {}); eq(r.data.w, {}); assert.equal(b.A.status().waiting, false);
});
t('a reset while a sync is on its way still wins', async () => {
  const db = server(), a = device({ [L]: lang({ huis: word(2, 3) }) }); db.consents.push({ user_id: UA, type: 'terms', version: '2026-12-26' }); await a.start(client(db, UA));
  a.put(L, lang({ huis: word(3, 4) })); db.beforeWrite = () => { a.put(L, lang({})); a.A.resetProgress('lang'); };
  await a.A.syncNow(); await tick(); eq(a.get(L).w, {}); eq(db.progress.find(x => x.section === 'lang').data.w, {});
});
/* ---- signing out, automatic saving, two people on one device ---- */
const OUT = 'تسجيل الخروج', AWAY = 'اخرج دون حفظ', RETRY = 'احفظ ثم اخرج', KEPT = 'mt-kept', X = 'nl-ar-a0-ui';
const agreed = (...ids) => { const db = server(); ids.forEach(id => db.consents.push({ user_id: id, type: 'terms', version: '2026-12-26' })); return db; };
const words = d => Object.keys(d ? d.w || d.data.w : {}).sort().join(), cloud = (db, id) => db.progress.find(x => x.section === 'lang' && x.user_id === id);
for (const [why, code] of [['offline', true], ['server error', 500], ['session refused', 401]]) t('signing out with unsaved words stops and says so: ' + why, async () => {
  const db = agreed(UA), c = client(db, UA), a = device({ [L]: lang({ huis: word(2, 3) }) }); await a.start(c); assert.equal(a.A.status().state, 'saved');
  a.put(L, lang({ huis: word(2, 3), melk: word(1, 1) })); db.fail = code; a.A.open(); await a.ui.press(OUT);
  assert(a.A.user(), 'still signed in'); assert(a.ui.title().includes('لم يُحفظ بعد'), a.ui.text()); assert(!a.ui.text().includes('تقدّمك باقٍ في حسابك'));
  if (code !== 401) { db.fail = false; await a.ui.press(RETRY); assert.equal(a.A.user(), null); assert.equal(words(cloud(db, UA)), 'huis,melk'); assert(a.ui.text().includes('باقٍ في حسابك')); return; }
  await a.ui.press('ادخل من جديد'); assert.equal(a.A.user(), null); db.fail = false; c.signIn(); await tick(60); assert.equal(words(cloud(db, UA)), 'huis,melk');
});
t('leaving with unsaved words: told the truth, kept for that account, uploaded later', async () => {
  const db = agreed(UA, UB), c = client(db, UA), a = device({ [L]: lang({ huis: word(2, 3) }) }); await a.start(c);
  a.put(L, lang({ huis: word(2, 3), melk: word(1, 1) })); db.fail = true; a.nav.onLine = false; a.A.open(); await a.ui.press(OUT); await a.ui.press(AWAY);
  assert.equal(a.A.user(), null); assert(a.ui.title().includes('خرجت') && a.ui.text().includes('على هذا الجهاز فقط') && !a.ui.text().includes(OUT), a.ui.text());
  db.fail = false; a.nav.onLine = true; c.as(UB); c.signIn(); await tick(60); assert.equal(words(a.get(L)), '', 'another person starts with their own'); assert.equal(words(cloud(db, UB)), '');
  c.signOut(); c.as(UA); c.signIn(); await tick(60); assert.equal(words(a.get(L)), 'huis,melk'); assert.equal(words(cloud(db, UA)), 'huis,melk');
});
t('everything saved: signing out offline works and leaves no half-signed-out sheet', async () => {
  const db = agreed(UA), a = device({ [L]: lang({ huis: word(2, 3) }) }); await a.start(client(db, UA)); db.fail = true; a.A.open(); await a.ui.press(OUT);
  assert.equal(a.A.user(), null); assert(a.ui.title().includes('خرجت'), a.ui.text()); assert(a.ui.text().includes('باقٍ في حسابك'));
});
t('a session that ends by itself replaces the account sheet and names the unsaved words', async () => {
  const db = agreed(UA), c = client(db, UA), a = device({ [L]: lang({ huis: word(2, 3) }) }); await a.start(c); a.A.open();
  a.put(L, lang({ huis: word(2, 3), melk: word(1, 1) })); c.signOut(); await tick(); assert(a.ui.title().includes('لم تعد داخل حسابك'), a.ui.text()); assert(a.ui.text().includes('لم يصل إلى حسابك'));
});
t('new words are saved by themselves within seconds, with few requests, and the state is true', async () => {
  const db = agreed(UA), a = device({ [L]: lang({ huis: word(2, 3) }) }); await a.start(client(db, UA)); await a.pass(20); const reads = db.reads, seen = []; a.A.onChange((u, s) => seen.push(s.state));
  await a.pass(60); assert.equal(db.reads, reads, 'nothing new: no requests');
  a.put(L, lang({ huis: word(2, 3), melk: word(1, 1) })); await a.pass(2); assert.notEqual(a.A.status().state, 'saved'); assert.equal(words(cloud(db, UA)), 'huis');
  await a.pass(8); assert.equal(words(cloud(db, UA)), 'huis,melk'); assert.equal(a.A.status().state, 'saved'); eq(seen, ['unsaved', 'syncing', 'saved']);
  const w0 = db.writes; for (let i = 0; i < 30; i++) { a.put(L, lang({ huis: word(2, 10 + i) })); await a.pass(4); } assert(db.writes - w0 >= 4 && db.writes - w0 <= 9, 'two minutes of answers: ' + (db.writes - w0) + ' saves');
});
t('without internet it says so, asks nothing, and saves when the server is back', async () => {
  const db = agreed(UA), a = device({ [L]: lang({ huis: word(2, 3) }) }); await a.start(client(db, UA)); await a.pass(20); const reads = db.reads;
  a.nav.onLine = false; db.fail = true; a.put(L, lang({ melk: word(1, 1) })); await a.pass(30); assert.equal(a.A.status().state, 'offline'); assert.equal(db.reads, reads);
  a.nav.onLine = true; await a.pass(120); assert(db.reads - reads <= 4, 'does not hammer: ' + (db.reads - reads)); db.fail = false; await a.pass(300); assert.equal(words(cloud(db, UA)), 'huis,melk'); assert.equal(a.A.status().state, 'saved');
});
t('second person: closing every sheet mixes nothing, and the first gets everything back', async () => {
  const db = agreed(UA, UB), c = client(db, UA), a = device({ [L]: lang({ huis: word(2, 3) }), [X]: { name: 'A' } }); db.progress.push({ user_id: UB, section: 'lang', data: lang({ fiets: word(3, 5) }), generation: 0, rev: 1 }); await a.start(c); c.signOut();
  c.as(UB); c.signIn(); await tick(60); if (a.ui.title()) await a.ui.shut(); assert.equal(words(a.get(L)), 'fiets', 'own progress'); eq(a.get(X), {});
  a.put(L, lang({ fiets: word(3, 5), boek: word(1, 1) })); await a.A.syncNow(); assert.equal(words(cloud(db, UB)), 'boek,fiets'); assert.equal(words(cloud(db, UA)), 'huis');
  c.signOut(); c.as(UA); c.signIn(); await tick(60); assert.equal(words(a.get(L)), 'huis'); eq(a.get(X), { name: 'A' }); assert.equal(words(cloud(db, UA)), 'huis'); eq(Object.keys(a.get(KEPT)), [UB]);
});
t('second person without internet starts apart too; no room: signed out, nothing changed', async () => {
  const db = agreed(UA, UB), c = client(db, UA), a = device({ [L]: lang({ huis: word(2, 3) }) }); await a.start(c); c.signOut(); db.fail = true; c.as(UB); c.signIn(); await tick(60);
  assert.equal(words(a.get(L)), ''); assert.equal(words(a.get(KEPT)[UA].d.lang), 'huis'); db.fail = false; c.signOut();
  const e = device({ [L]: lang({ huis: word(2, 3) }) }), d = client(db, UA); await e.start(d); d.signOut(); const set = e.m.set.bind(e.m); e.m.set = (k, v) => { if (k === KEPT) throw new Error('quota'); return set(k, v); };
  d.as(UB); d.signIn(); await tick(60); assert.equal(e.A.user(), null); assert.equal(words(e.get(L)), 'huis'); assert(e.ui.text().includes('مساحة'));
});
t('one person with two accounts can add the other progress, after a clear question', async () => {
  const db = agreed(UA, UB), c = client(db, UA), a = device({ [L]: lang({ huis: word(2, 3) }) }); await a.start(c); c.signOut(); c.as(UB); c.signIn(); await tick(60);
  a.A.open(); await a.ui.press('هذا تقدّمي أنا أيضاً'); assert.equal(words(a.get(L)), ''); await a.ui.press('نعم، أضفه إلى حسابي'); assert.equal(words(cloud(db, UB)), 'huis'); assert(a.get(KEPT)[UA], 'the other account keeps its copy'); a.A.open(); assert(!a.ui.text().includes('هذا تقدّمي'));
});
t('a page left open while the person changed reads again before it saves', async () => {
  const db = agreed(UA, UB), c = client(db, UA), a = device({ [L]: lang({ huis: word(2, 3) }) }, ''); await a.start(c); const old = client(db, UA), b = device(null, '', a.m); await b.start(old);
  c.signOut(); c.as(UB); c.signIn(); await tick(60); assert.equal(a.win.reloaded, 1); old.as(UB); old.signOut(); old.signIn(); await tick(60); assert.equal(b.win.reloaded, 1); await b.A.syncNow(); assert(!cloud(db, UB), 'nothing sent');
});
(async () => { let bad = 0; for (const [n, f] of tests) { try { await f(); console.log('PASS', n); } catch (e) { bad++; console.log('FAIL', n, '\n', e.stack.split('\n').slice(0, 12).join('\n')); } } console.log('failures', bad); process.exit(bad ? 1 : 0); })();
