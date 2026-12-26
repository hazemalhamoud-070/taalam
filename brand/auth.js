/* الدخول والحساب ومزامنة التقدّم. Sign-in, account and progress sync: window.MTAuth. Load after brand/consent.js; styles: brand/auth.css
   With a project (see supabase/SETUP.md):
     var client = supabase.createClient(url, publicKey, MTAuth.clientOptions);
     MTAuth.init({ client: client, providers: ['google', 'apple', 'azure'] });   // only providers that are switched on in Supabase
   Without one: configured() === false and open() shows an honest "opens soon" sheet.
   Security: PKCE; return addresses come from the fixed lists below, never from the page address; errors are shown by code from our own
   texts; tokens and addresses are never logged; every value from storage or the server is checked by clean() and shown with textContent. */
(function () {
  'use strict';
  var me = document.currentScript, ROOT = new URL('../', me && me.src || location.href).href, DAY = 864e5;
  var RETURN_KEY = 'mt-auth-return', META_KEY = 'mt-sync', RELOAD_KEY = 'mt-sync-reload', FORMAT = 1;
  var PATHS = ['', 'madrasa/', 'rijbewijs/'];
  var HASHES = ['#lesson', '#words', '#grammar', '#tests', '#games', '#badges', '#lessons', '#exam', '#smart', '#wrong', '#flash', '#settings'];
  var MIN_PW = 10;

  /* ================= progress: check and merge (pure functions, tested in supabase/tests/) ================= */
  var KEYS = { lang: 'nl-ar-a0-v1', games: 'nl-ar-games', drive: 'rijbewijs-study-v1' }, SECTIONS = Object.keys(KEYS);
  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function num(v, lo, hi) { return typeof v === 'number' && isFinite(v) && v >= lo && v <= hi; }
  function count(v) { return num(v, 0, 1e7) ? Math.floor(v) : 0; }
  function stamp(v) { return num(v, 0, Date.now() + 3650 * DAY) ? v : 0; }
  function goodId(k) { return k.length > 0 && k.length <= 64 && !/[<>&"`\\\u0000-\u001f]/.test(k) && k !== '__proto__' && k !== 'constructor' && k !== 'prototype'; }
  function dayNo(d) { var m = typeof d === 'string' && /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(d); return m && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= 31 ? Math.round(Date.UTC(+m[1], m[2] - 1, +m[3]) / DAY) : 0; }
  function day(d) { return dayNo(d) && dayNo(d) <= Date.now() / DAY + 2 ? d : ''; }
  function map(o, f) {
    var out = {}, n = 0; if (!isObj(o)) return out;
    Object.keys(o).forEach(function (k) { if (n >= 5000 || !goodId(k)) return; var v = f(o[k]); if (v !== undefined) { out[k] = v; n++; } });
    return out;
  }
  function streak(s) { return isObj(s) && day(s.last) ? { last: s.last, n: Math.min(count(s.n), 36500) } : { last: '', n: 0 }; }
  function flags(s, spec) { var out = {}; if (isObj(s)) Object.keys(spec).forEach(function (k) { if (has(s, k) && spec[k](s[k])) out[k] = s[k]; }); return out; }
  function upto(n) { return function (v) { return num(v, 0, n); }; }
  function code(v) { return typeof v === 'string' && /^(|ar|tr|nl)$/.test(v); }
  var NUMS = ['pairsPlayed', 'anaBest', 'speedBest', 'orderPlayed', 'clozePlayed', 'weekCount'], ONCE = ['pairsFast', 'order5', 'cloze6', 'ana6'];
  var CLEAN = {
    lang: function (s) {
      return {
        w: map(s.w, function (r) { return isObj(r) ? { b: num(r.b, 0, 5) ? Math.floor(r.b) : 0, due: stamp(r.due), seen: count(r.seen), wrong: count(r.wrong), s: stamp(r.s) } : undefined; }),
        n: count(s.n),
        day: isObj(s.day) && day(s.day.d) ? { d: s.day.d, fresh: count(s.day.fresh), done: count(s.day.done) } : { d: '', fresh: 0, done: 0 },
        streak: streak(s.streak),
        set: flags(s.set, { per: upto(50), auto: upto(3), pron: upto(3), big: upto(3) })
      };
    },
    games: function (s) {
      var o = {};
      NUMS.forEach(function (k) { if (count(s[k])) o[k] = count(s[k]); });
      ONCE.forEach(function (k) { if (s[k]) o[k] = 1; });
      if (count(s.pairsBest)) o.pairsBest = count(s.pairsBest);
      ['badges', 'weeks'].forEach(function (k) { o[k] = map(s[k], function (d) { return day(d) || undefined; }); });
      o.tests = map(s.tests, function (t) { return isObj(t) ? { best: count(t.best), attempts: count(t.attempts), passed: day(t.passed), passScore: count(t.passScore), last: day(t.last) } : undefined; });
      o.gram = map(s.gram, function (g) { return isObj(g) ? { b: num(g.b, 0, 1) ? g.b : 0, n: count(g.n), d: day(g.d) } : undefined; });
      return o;
    },
    drive: function (s) {
      var c = function (v) { return typeof v === 'number' ? count(v) : undefined; };
      return {
        box: map(s.box, function (v) { return num(v, 0, 4) ? Math.floor(v) : undefined; }), seen: map(s.seen, c), wrong: map(s.wrong, c),
        due: map(s.due, function (v) { return typeof v === 'number' ? stamp(v) : undefined; }),
        exams: (Array.isArray(s.exams) ? s.exams : []).filter(function (x) { return isObj(x) && num(x.s, 0, 1000) && num(x.n, 1, 1000) && x.s <= x.n; }).map(function (x) { return { s: x.s, n: x.n, d: stamp(x.d) }; }).slice(-200),
        day: isObj(s.day) && day(s.day.d) ? { d: s.day.d, n: count(s.day.n) } : { d: '', n: 0 },
        streak: streak(s.streak),
        set: flags(s.set, { lang: function (v) { return v !== '' && code(v); }, help: code, size: upto(3), ease: upto(3), tts: upto(3), learn: upto(3), retry: upto(3), calm: upto(3), len: function (v) { return num(v, 1, 1000); }, goal: function (v) { return num(v, 1, 1000); } }),
        v: 2
      };
    }
  };
  function clean(sec, o) { return CLEAN[sec](isObj(o) ? o : {}); }

  function union(a, b, f) { var o = {}; Object.keys(a).forEach(function (k) { o[k] = has(b, k) ? f(a[k], b[k]) : a[k]; }); Object.keys(b).forEach(function (k) { if (!has(o, k)) o[k] = b[k]; }); return o; }
  var max = Math.max;
  function least(x, y) { return !x ? y : !y ? x : Math.min(x, y); }              // smallest that is not 0
  function first(x, y) { return !x ? y : !y ? x : dayNo(x) <= dayNo(y) ? x : y; }
  function last(x, y) { return dayNo(x) >= dayNo(y) ? x : y; }
  /* days in a row on two devices: runs that touch or overlap become one run */
  function mStreak(a, b) {
    if (dayNo(a.last) < dayNo(b.last)) { var t = a; a = b; b = t; }
    if (!b.last || !b.n) return { last: a.last, n: a.n };
    var A = dayNo(a.last), B = dayNo(b.last), from = A - a.n + 1;
    return { last: a.last, n: B >= from - 1 ? A - Math.min(from, B - b.n + 1) + 1 : a.n };
  }
  /* the strength of a word or question comes from the device where it was practised most (a later wrong answer must stay a wrong answer) */
  function newer(a, b) { return a.seen !== b.seen ? a.seen > b.seen : a.b !== b.b ? a.b > b.b : a.due >= b.due; }
  var MERGE = {                                                                   // a = this device, b = the account
    lang: function (a, b) {
      var d = dayNo(a.day.d) === dayNo(b.day.d) ? { d: a.day.d, fresh: max(a.day.fresh, b.day.fresh), done: max(a.day.done, b.day.done) } : dayNo(a.day.d) > dayNo(b.day.d) ? a.day : b.day;
      return { w: union(a.w, b.w, function (x, y) { var t = newer(x, y) ? x : y; return { b: t.b, due: t.due, seen: t.seen, wrong: max(x.wrong, y.wrong), s: least(x.s, y.s) }; }),
        n: max(a.n, b.n), day: d, streak: mStreak(a.streak, b.streak), set: Object.assign({}, b.set, a.set) };
    },
    games: function (a, b) {
      var o = {};
      NUMS.concat(ONCE).forEach(function (k) { var v = max(a[k] || 0, b[k] || 0); if (v) o[k] = v; });
      if (least(a.pairsBest, b.pairsBest)) o.pairsBest = least(a.pairsBest, b.pairsBest);
      o.badges = union(a.badges, b.badges, first); o.weeks = union(a.weeks, b.weeks, first);
      var w = max(o.weekCount || 0, Object.keys(o.weeks).length); if (w) o.weekCount = w;
      o.tests = union(a.tests, b.tests, function (x, y) { return { best: max(x.best, y.best), attempts: max(x.attempts, y.attempts), passed: first(x.passed, y.passed), passScore: max(x.passScore, y.passScore), last: last(x.last, y.last) }; });
      o.gram = union(a.gram, b.gram, function (x, y) { return { b: max(x.b, y.b), n: max(x.n, y.n), d: last(x.d, y.d) }; });
      return o;
    },
    drive: function (a, b) {
      var o = { box: {}, seen: union(a.seen, b.seen, max), wrong: union(a.wrong, b.wrong, max), due: {} }, ids = {};
      [a, b].forEach(function (s) { ['box', 'due', 'seen'].forEach(function (f) { Object.keys(s[f]).forEach(function (k) { ids[k] = 1; }); }); });
      Object.keys(ids).forEach(function (k) {
        var rec = function (s) { return { seen: s.seen[k] || 0, b: s.box[k] || 0, due: s.due[k] || 0 }; }, t = newer(rec(a), rec(b)) ? a : b;
        if (has(a.box, k) || has(b.box, k)) o.box[k] = rec(t).b;
        if (has(a.due, k) || has(b.due, k)) o.due[k] = rec(t).due;
      });
      var seen = {};
      o.exams = a.exams.concat(b.exams).filter(function (x) { var k = x.d + '|' + x.s + '|' + x.n; return seen[k] ? false : (seen[k] = true); }).sort(function (x, y) { return x.d - y.d || x.s - y.s || x.n - y.n; }).slice(-200);
      o.day = dayNo(a.day.d) === dayNo(b.day.d) ? { d: a.day.d, n: max(a.day.n, b.day.n) } : dayNo(a.day.d) > dayNo(b.day.d) ? a.day : b.day;
      o.streak = mStreak(a.streak, b.streak); o.set = Object.assign({}, b.set, a.set); o.v = 2;
      return o;
    }
  };
  function merge(sec, a, b) { return MERGE[sec](clean(sec, a), clean(sec, b)); }
  function canon(v) { return Array.isArray(v) ? '[' + v.map(canon).join() + ']' : isObj(v) ? '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join() + '}' : JSON.stringify(v); }
  function filled(sec, d) { return sec === 'lang' ? Object.keys(d.w).length > 0 : sec === 'drive' ? Object.keys(d.seen).length + d.exams.length > 0 : canon(d) !== canon(clean('games', {})); }

  /* ================= state ================= */
  var sb = null, providers = [], captcha = null, user = null, listeners = [], pending = {}, foreign = false, ready = false, painter = null, lastChoice = '';
  var status = { state: 'off', at: 0 }, running = null, again = false, touched = false, gate = 0, flowTerms = false, recovering = false, justIn = false;
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsJson(k) { try { return JSON.parse(lsGet(k) || 'null'); } catch (e) { return null; } }
  function emit() { listeners.forEach(function (f) { try { f(user, status); } catch (e) {} }); }
  function setStatus(s) { status = { state: s, at: s === 'saved' ? Date.now() : status.at }; emit(); }
  /* which account the progress in this browser belongs to, and how often each section was reset */
  function meta() {
    var m = lsJson(META_KEY), o = { uid: '', gen: {}, reset: {} }; if (!isObj(m)) return o;
    if (typeof m.uid === 'string' && /^[0-9a-f-]{36}$/i.test(m.uid)) o.uid = m.uid;
    SECTIONS.forEach(function (s) { if (isObj(m.gen) && num(m.gen[s], 0, 1e6)) o.gen[s] = m.gen[s]; if (isObj(m.reset) && m.reset[s] === true) o.reset[s] = true; });
    return o;
  }
  function saveMeta(m) { lsSet(META_KEY, JSON.stringify(m)); }

  /* ================= sync ================= */
  function readLocal(sec) {                                                       // null = leave alone (an old driving save that the driving page must convert first)
    var raw = lsJson(KEYS[sec]);
    if (sec === 'drive' && isObj(raw) && raw.v !== 2 && isObj(raw.seen) && Object.keys(raw.seen).length) return null;
    return clean(sec, raw);
  }
  function writeLocal(sec, data, replace) { var raw = replace ? null : lsJson(KEYS[sec]); return lsSet(KEYS[sec], JSON.stringify(Object.assign({}, isObj(raw) ? raw : {}, data))); }
  function here() { return location.href.split(/[?#]/)[0].replace(/index\.html$/, ''); }
  /* sections this page holds in memory: writing them needs a reload, or the page would write its old copy back */
  function live() { return here() === ROOT + 'madrasa/' || here() === ROOT + 'rijbewijs/' ? ['drive'] : here() === ROOT ? ['lang', 'games'] : []; }

  async function syncSection(sec, uid) {
    for (var tries = 0; tries < 4; tries++) {
      var mine = readLocal(sec); if (!mine) return;
      var r = await sb.from('progress').select('data,generation,rev').eq('user_id', uid).eq('section', sec).maybeSingle();
      if (r.error) throw r.error;
      if (!user || user.id !== uid) return;
      var row = r.data, m = meta(), w, out, gen, replace = false;
      if (!row) {
        gen = m.gen[sec] || 0;
        if (filled(sec, mine)) {
          w = await sb.from('progress').insert({ user_id: uid, section: sec, data: Object.assign({ fmt: FORMAT }, mine), generation: gen });
          if (w.error && w.error.code === '23505') continue;                      // another device was first
          if (w.error) throw w.error;
        }
        own(sec, uid, gen); return;
      }
      if (isObj(row.data) && row.data.fmt > FORMAT) { var e = new Error('newer'); e.code = 'mt_newer'; throw e; }   // saved by a newer app: do not touch
      var theirs = clean(sec, row.data); gen = count(row.generation);
      if (m.reset[sec]) { out = mine; gen = gen + 1; }                            // reset on this device: the empty start wins
      else if (m.uid === uid && has(m.gen, sec) && gen > m.gen[sec]) { out = theirs; replace = true; }   // reset on another device
      else out = MERGE[sec](mine, theirs);
      if (gen !== row.generation || canon(out) !== canon(theirs)) {
        w = await sb.from('progress').update({ data: Object.assign({ fmt: FORMAT }, out), generation: gen }).eq('user_id', uid).eq('section', sec).eq('rev', row.rev).select('rev');
        if (w.error) throw w.error;
        if (!w.data || !w.data.length) continue;                                  // changed meanwhile: read and merge again
      }
      if (!user || user.id !== uid) return;
      delete pending[sec];
      if (canon(out) !== canon(mine)) {
        if (live().indexOf(sec) >= 0) pending[sec] = { data: out, replace: replace, gen: gen };
        else { var now = readLocal(sec); writeLocal(sec, replace || !now ? out : MERGE[sec](now, out), replace); }
      }
      if (!pending[sec] || !replace) own(sec, uid, gen);
      return;
    }
    throw new Error('busy');
  }
  function own(sec, uid, gen) { var m = meta(); m.uid = uid; m.gen[sec] = gen; delete m.reset[sec]; saveMeta(m); }

  function sync() {
    if (!sb || !user || !ready || foreign) return Promise.resolve(false);
    if (running) { again = true; return running; }
    var uid = user.id; setStatus('syncing');
    running = (async function () {
      try {
        for (var i = 0; i < SECTIONS.length; i++) await syncSection(SECTIONS[i], uid);
        if (user && user.id === uid) setStatus('saved');
        return true;
      } catch (e) {
        if (user && user.id === uid) setStatus(e && e.code === 'mt_newer' ? 'newer' : offline(e) ? 'offline' : 'error');
        return false;
      } finally { running = null; if (again) { again = false; setTimeout(sync, 0); } }
    })();
    return running;
  }
  function waiting() { return Object.keys(pending).length > 0; }
  /* put the merged progress in this browser and reload the page, so that it reads it */
  function apply() {
    if (!waiting() || !user) return false;
    Object.keys(pending).forEach(function (sec) {
      var p = pending[sec], now = readLocal(sec);
      writeLocal(sec, p.replace || !now ? p.data : MERGE[sec](now, p.data), p.replace);
      if (p.replace) own(sec, user.id, p.gen);
    });
    pending = {}; try { sessionStorage.setItem(RELOAD_KEY, String(Date.now())); } catch (e) {}
    location.reload(); return true;
  }
  function applyIfCalm() {                                                        // right after signing in, or before the learner has done anything; never twice in a row
    var t = 0; try { t = +sessionStorage.getItem(RELOAD_KEY) || 0; } catch (e) {}
    return waiting() && !dlg && (justIn || !touched && Date.now() - t > 30000) ? apply() : false;
  }
  /* for the "delete my progress" button of a section: call it after the page cleared its own data */
  function resetProgress(sec) { if (!has(KEYS, sec)) return; delete pending[sec]; var m = meta(); if (!m.uid && !user) return; m.reset[sec] = true; saveMeta(m); sync(); }

  /* ================= after sign-in: terms, other person's progress, sync ================= */
  async function begin() {
    var turn = ++gate, u = user; ready = false; foreign = false; if (!u) return;
    var C = window.MTConsent, r = await sb.from('consents').select('type,version,granted').order('id', { ascending: false }).limit(200);
    if (turn !== gate) return;
    if (r.error) { setStatus(offline(r.error) ? 'offline' : 'error'); return; }
    var newest = function (type) { return (r.data || []).filter(function (c) { return c.type === type; })[0]; }, t = newest('terms');
    if (!t || t.version !== C.TERMS) {
      if (flowTerms || takeReturn(true).terms) { if (!await recordTerms()) return; if (turn !== gate) return; }
      else { setStatus('terms'); termsView(); return; }
    }
    flowTerms = false;
    var a = C.record().analytics, s = newest('analytics');                        // a "yes" given in this browser also counts for the account
    if (C.granted() && !(s && s.version === a.v && s.granted)) await sb.from('consents').insert({ type: 'analytics', version: a.v, granted: true });
    if (turn !== gate) return;
    lastChoice = a ? a.v + a.granted : '';
    var m = meta();
    if (m.uid && m.uid !== u.id && SECTIONS.some(function (x) { var l = readLocal(x); return !l || filled(x, l); })) { foreign = true; setStatus('foreign'); foreignView(); return; }
    if (m.uid !== u.id) saveMeta({ uid: '', gen: {}, reset: {} });
    ready = true; await sync();
    if (turn !== gate || applyIfCalm()) return;
    justIn = false;
    var back = takeReturn();
    if (back.hash && !location.hash) location.hash = back.hash;
    if (back.view === 'account') accountView();
    else if (back.view === 'in' && window.MTNotify) window.MTNotify.notice(S().hello + ' ' + (u.email || ''));
  }
  async function recordTerms() {
    var w = await sb.from('consents').insert({ type: 'terms', version: window.MTConsent.TERMS, granted: true });
    if (w.error) { setStatus(offline(w.error) ? 'offline' : 'error'); return false; }
    return true;
  }
  function justAgreed() { var t = window.MTConsent.record().terms; return window.MTConsent.termsAccepted() && Date.now() - Date.parse(t.at) < 36e5; }

  /* ================= return address after a provider ================= */
  function redirectTo() { var p = here().indexOf(ROOT) === 0 ? here().slice(ROOT.length) : ''; return ROOT + (PATHS.indexOf(p) >= 0 ? p : ''); }
  function leave(view, terms) { try { sessionStorage.setItem(RETURN_KEY, JSON.stringify({ view: view, hash: location.hash, terms: terms === true, t: Date.now() })); } catch (e) {} }
  function takeReturn(peek) {
    var o = null; try { o = JSON.parse(sessionStorage.getItem(RETURN_KEY) || 'null'); if (!peek) sessionStorage.removeItem(RETURN_KEY); } catch (e) {}
    if (!isObj(o) || !num(o.t, Date.now() - 36e5, Date.now() + 1000)) return {};
    return { view: o.view === 'account' || o.view === 'in' ? o.view : '', hash: HASHES.indexOf(o.hash) >= 0 ? o.hash : '', terms: o.terms === true };
  }
  /* ?error=... from a provider: keep the code only, clear the address bar */
  function urlError() {
    var u = new URL(location.href), h = new URLSearchParams(u.hash.slice(1)), c = '';
    if (u.searchParams.has('error') || u.searchParams.has('error_code')) c = u.searchParams.get('error_code') || u.searchParams.get('error');
    else if (h.has('error') || h.has('error_code')) c = h.get('error_code') || h.get('error');
    if (!c) return '';
    ['error', 'error_code', 'error_description', 'error_uri', 'state', 'sb'].forEach(function (k) { u.searchParams.delete(k); });
    if (h.has('error') || h.has('error_code')) u.hash = '';
    history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    return /^[a-z_]{1,60}$/.test(c) ? c : 'x';
  }

  /* ================= texts ================= */
  var STR = {
    ar: {
      close: 'إغلاق', back: 'رجوع', cancel: 'إلغاء', wait: 'لحظة…', hello: 'سجّلت الدخول:', go: 'متابعة التعلّم',
      soonT: 'الحسابات تفتح قريباً', soonP: 'نجهّز الدخول بحساب Google أو Apple أو Microsoft، أو بالبريد الإلكتروني. لم يُفتح بعد، ولا نحتاج بريدك الآن.', soonQ: 'تعلّم كما تريد. تقدّمك محفوظ في هذا المتصفح.',
      startT: 'ادخل أو أنشئ حساباً', startP: 'مع الحساب تجد تقدّمك على كل أجهزتك.', with: 'المتابعة باستخدام @', email: 'المتابعة بالبريد الإلكتروني', or: 'أو',
      agree1: 'أوافق على ', terms: 'شروط الاستعمال', agree2: '، وقرأت صفحة ', privacy: 'الخصوصية', agree3: '.', needTerms: 'ضع علامة الموافقة على الشروط أولاً.',
      upT: 'حساب جديد بالبريد', inT: 'الدخول بالبريد', mail: 'البريد الإلكتروني', pw: 'كلمة السر', pwNew: 'كلمة السر الجديدة', pwHint: '10 أحرف على الأقل. جملة قصيرة أسهل للحفظ.', show: 'أظهر كلمة السر', hide: 'أخفِ كلمة السر', up: 'أنشئ الحساب', in: 'ادخل', toIn: 'لدي حساب: الدخول', toUp: 'ليس لدي حساب', forgot: 'نسيت كلمة السر؟',
      badMail: 'اكتب بريداً صحيحاً، مثل name@example.com.', badPw: 'كلمة السر قصيرة: 10 أحرف على الأقل.', noPw: 'اكتب كلمة السر.',
      codeT: 'اكتب الرمز', codeUp: 'إن كان البريد جديداً، فستصلك رسالة فيها رمز. لديك حساب بهذا البريد؟ ارجع وادخل.', codeRe: 'إن كان لهذا البريد حساب، فستصلك رسالة فيها رمز.', codeL: 'الرمز من الرسالة', codeOk: 'تأكيد', badCode: 'اكتب الأرقام كما في الرسالة.', resend: 'أرسل رمزاً جديداً', resent: 'طلبنا رمزاً جديداً. انظر أيضاً في مجلد الرسائل غير المرغوبة.',
      forgotT: 'نسيت كلمة السر؟', forgotP: 'اكتب بريدك لنرسل لك رمزاً.', send: 'أرسل الرمز', newT: 'اختر كلمة سر جديدة', newOk: 'احفظ كلمة السر', newDone: 'حُفظت كلمة السر الجديدة.',
      termsT: 'وافق على الشروط', termsP: 'حسابك يحتاج موافقتك على شروط الاستعمال. لن نحفظ تقدّمك في الحساب قبل ذلك.', accept: 'متابعة', out: 'تسجيل الخروج', outAll: 'تسجيل الخروج من كل الأجهزة',
      forT: 'على هذا الجهاز تقدّم من حساب آخر', forP: 'ماذا نفعل بالتقدّم الموجود في هذا المتصفح؟', forMine: 'استعمل تقدّم حسابي فقط', forMineP: 'يُستبدل التقدّم الموجود هنا. ما حُفظ في الحساب الآخر يبقى فيه.', forBoth: 'ادمج الاثنين في حسابي',
      accT: 'حسابي', ways: 'طرق الدخول', link: 'اربط', unlink: 'افصل', notLinked: 'غير مربوط', only: 'طريقة الدخول الوحيدة', unlinkT: 'فصل هذه الطريقة؟', unlinkP: 'لن تستطيع الدخول بها بعد ذلك. تبقى لك طرق الدخول الأخرى.', unlinkY: 'نعم، افصل', unlinked: 'فُصلت طريقة الدخول.',
      syncH: 'تقدّمك', s_off: 'المزامنة متوقفة.', s_syncing: 'يُحفظ الآن…', s_saved: 'محفوظ في حسابك.', s_offline: 'لا يوجد اتصال. تقدّمك محفوظ على هذا الجهاز، ونحاول من جديد عند عودة الاتصال.', s_error: 'تعذّر الحفظ في الحساب. تقدّمك محفوظ على هذا الجهاز.', s_newer: 'تقدّمك محفوظ من نسخة أحدث للتطبيق. أعد تحميل الصفحة لتحديث التطبيق.', s_terms: 'المزامنة تنتظر موافقتك على الشروط.', s_foreign: 'المزامنة تنتظر اختيارك.', syncNow: 'احفظ الآن', bring: 'أظهر تقدّمي من أجهزتي الأخرى', choose: 'اختر الآن',
      dataH: 'بياناتك', privacyBtn: 'خيارات الخصوصية', exportB: 'نزّل نسخة من بياناتي', exported: 'نُزّلت النسخة.', del: 'احذف حسابي', delT: 'حذف حسابك نهائياً؟', delP: 'يُحذف الحساب والتقدّم المحفوظ فيه من خادمنا. لا يمكن التراجع. التقدّم في هذا المتصفح يبقى حتى تحذفه من صفحة الخصوصية.', delY: 'نعم، احذف الحساب', delDone: 'حُذف حسابك.',
      e_default: 'حدث خطأ. حاول مرة أخرى بعد قليل.', e_net: 'لا يوجد اتصال بالإنترنت. تأكّد منه وحاول مرة أخرى.', e_cred: 'البريد أو كلمة السر غير صحيحة.', e_rate: 'محاولات كثيرة. انتظر قليلاً ثم حاول مرة أخرى.', e_weak: 'كلمة السر هذه ضعيفة أو معروفة. اختر غيرها.', e_same: 'هذه كلمة السر القديمة. اختر غيرها.', e_code: 'الرمز غير صحيح أو انتهى وقته. اطلب رمزاً جديداً.', e_taken: 'هذا الحساب مربوط بمستخدم آخر، فلا يمكن ربطه هنا.', e_cancel: 'لم يكتمل الدخول. يمكنك المحاولة مرة أخرى.', e_prov: 'طريقة الدخول هذه غير متاحة الآن.', e_last: 'لا يمكن فصل طريقة الدخول الوحيدة.', e_exists: 'يوجد حساب بهذا البريد. ادخل بدلاً من إنشاء حساب.'
    },
    tr: {
      close: 'Kapat', back: 'Geri', cancel: 'İptal', wait: 'Bir saniye…', hello: 'Giriş yapıldı:', go: 'Öğrenmeye devam et',
      soonT: 'Hesaplar yakında açılıyor', soonP: 'Google, Apple, Microsoft hesabıyla veya e-postayla girişi hazırlıyoruz. Henüz açık değil; şimdilik e-postana ihtiyacımız yok.', soonQ: 'İstediğin gibi öğren. İlerlemen bu tarayıcıda saklanır.',
      startT: 'Giriş yap veya hesap aç', startP: 'Hesabınla ilerlemeni bütün cihazlarında bulursun.', with: '@ ile devam et', email: 'E-posta ile devam et', or: 'veya',
      agree1: '', terms: 'Kullanım koşullarını', agree2: ' kabul ediyorum ve ', privacy: 'gizlilik sayfasını', agree3: ' okudum.', needTerms: 'Önce koşulları kabul ettiğini işaretle.',
      upT: 'E-posta ile yeni hesap', inT: 'E-posta ile giriş', mail: 'E-posta', pw: 'Parola', pwNew: 'Yeni parola', pwHint: 'En az 10 karakter. Kısa bir cümleyi hatırlamak daha kolaydır.', show: 'Parolayı göster', hide: 'Parolayı gizle', up: 'Hesap aç', in: 'Giriş yap', toIn: 'Hesabım var: giriş', toUp: 'Hesabım yok', forgot: 'Parolanı mı unuttun?',
      badMail: 'Geçerli bir e-posta yaz, örneğin name@example.com.', badPw: 'Parola kısa: en az 10 karakter.', noPw: 'Parolanı yaz.',
      codeT: 'Kodu yaz', codeUp: 'E-posta yeniyse içinde kod olan bir ileti alırsın. Bu e-postayla hesabın varsa geri dönüp giriş yap.', codeRe: 'Bu e-postanın hesabı varsa içinde kod olan bir ileti alırsın.', codeL: 'İletideki kod', codeOk: 'Onayla', badCode: 'Rakamları iletideki gibi yaz.', resend: 'Yeni kod gönder', resent: 'Yeni kod istendi. İstenmeyen klasörüne de bak.',
      forgotT: 'Parolanı mı unuttun?', forgotP: 'Kod göndermemiz için e-postanı yaz.', send: 'Kodu gönder', newT: 'Yeni bir parola seç', newOk: 'Parolayı kaydet', newDone: 'Yeni parolan kaydedildi.',
      termsT: 'Koşulları kabul et', termsP: 'Hesabın için kullanım koşullarını kabul etmen gerekir. Bundan önce ilerlemeni hesaba kaydetmeyiz.', accept: 'Devam et', out: 'Çıkış yap', outAll: 'Bütün cihazlardan çıkış yap',
      forT: 'Bu cihazda başka bir hesabın ilerlemesi var', forP: 'Bu tarayıcıdaki ilerlemeyi ne yapalım?', forMine: 'Yalnızca hesabımın ilerlemesini kullan', forMineP: 'Buradaki ilerlemenin yerini alır. Diğer hesapta kayıtlı olan orada kalır.', forBoth: 'İkisini hesabımda birleştir',
      accT: 'Hesabım', ways: 'Giriş yolları', link: 'Bağla', unlink: 'Ayır', notLinked: 'Bağlı değil', only: 'Tek giriş yolu', unlinkT: 'Bu giriş yolu ayrılsın mı?', unlinkP: 'Artık bununla giriş yapamazsın. Diğer giriş yolların kalır.', unlinkY: 'Evet, ayır', unlinked: 'Giriş yolu ayrıldı.',
      syncH: 'İlerlemen', s_off: 'Eşitleme kapalı.', s_syncing: 'Kaydediliyor…', s_saved: 'Hesabında kayıtlı.', s_offline: 'Bağlantı yok. İlerlemen bu cihazda kayıtlı; bağlantı gelince yeniden deneriz.', s_error: 'Hesaba kaydedilemedi. İlerlemen bu cihazda kayıtlı.', s_newer: 'İlerlemen uygulamanın daha yeni bir sürümüyle kaydedilmiş. Güncellemek için sayfayı yenile.', s_terms: 'Eşitleme, koşulları kabul etmeni bekliyor.', s_foreign: 'Eşitleme seçimini bekliyor.', syncNow: 'Şimdi kaydet', bring: 'Diğer cihazlarımdaki ilerlemeyi göster', choose: 'Şimdi seç',
      dataH: 'Verilerin', privacyBtn: 'Gizlilik tercihleri', exportB: 'Verilerimin kopyasını indir', exported: 'Kopya indirildi.', del: 'Hesabımı sil', delT: 'Hesabın kalıcı olarak silinsin mi?', delP: 'Hesap ve içindeki ilerleme sunucumuzdan silinir. Geri alınamaz. Bu tarayıcıdaki ilerleme, gizlilik sayfasından silene kadar kalır.', delY: 'Evet, hesabı sil', delDone: 'Hesabın silindi.',
      e_default: 'Bir hata oldu. Biraz sonra yeniden dene.', e_net: 'İnternet bağlantısı yok. Kontrol edip yeniden dene.', e_cred: 'E-posta veya parola yanlış.', e_rate: 'Çok fazla deneme. Biraz bekleyip yeniden dene.', e_weak: 'Bu parola zayıf veya bilinen bir parola. Başka bir tane seç.', e_same: 'Bu eski parolan. Başka bir tane seç.', e_code: 'Kod yanlış veya süresi dolmuş. Yeni kod iste.', e_taken: 'Bu hesap başka bir kullanıcıya bağlı; buraya bağlanamaz.', e_cancel: 'Giriş tamamlanmadı. Yeniden deneyebilirsin.', e_prov: 'Bu giriş yolu şu anda kullanılamıyor.', e_last: 'Tek giriş yolu ayrılamaz.', e_exists: 'Bu e-postayla bir hesap var. Hesap açmak yerine giriş yap.'
    },
    nl: {
      close: 'Sluiten', back: 'Terug', cancel: 'Annuleren', wait: 'Een moment…', hello: 'Ingelogd:', go: 'Verder leren',
      soonT: 'Accounts gaan binnenkort open', soonP: 'We werken aan inloggen met Google, Apple, Microsoft of e-mail. Dat is nog niet open en we hebben je e-mailadres nu niet nodig.', soonQ: 'Leer zoals je wilt. Je voortgang staat in deze browser.',
      startT: 'Log in of maak een account', startP: 'Met een account vind je je voortgang op al je apparaten.', with: 'Doorgaan met @', email: 'Doorgaan met e-mail', or: 'of',
      agree1: 'Ik ga akkoord met de ', terms: 'voorwaarden', agree2: ' en heb de ', privacy: 'privacypagina', agree3: ' gelezen.', needTerms: 'Vink eerst aan dat je akkoord gaat met de voorwaarden.',
      upT: 'Nieuw account met e-mail', inT: 'Inloggen met e-mail', mail: 'E-mailadres', pw: 'Wachtwoord', pwNew: 'Nieuw wachtwoord', pwHint: 'Minstens 10 tekens. Een korte zin onthoud je makkelijker.', show: 'Wachtwoord tonen', hide: 'Wachtwoord verbergen', up: 'Account maken', in: 'Inloggen', toIn: 'Ik heb een account: inloggen', toUp: 'Ik heb geen account', forgot: 'Wachtwoord vergeten?',
      badMail: 'Vul een geldig e-mailadres in, zoals name@example.com.', badPw: 'Het wachtwoord is te kort: minstens 10 tekens.', noPw: 'Vul je wachtwoord in.',
      codeT: 'Vul de code in', codeUp: 'Is dit e-mailadres nieuw, dan krijg je een bericht met een code. Heb je al een account met dit adres? Ga terug en log in.', codeRe: 'Hoort er een account bij dit adres, dan krijg je een bericht met een code.', codeL: 'Code uit het bericht', codeOk: 'Bevestigen', badCode: 'Vul de cijfers in zoals in het bericht.', resend: 'Stuur een nieuwe code', resent: 'Nieuwe code aangevraagd. Kijk ook bij ongewenste e-mail.',
      forgotT: 'Wachtwoord vergeten?', forgotP: 'Vul je e-mailadres in, dan sturen we een code.', send: 'Stuur de code', newT: 'Kies een nieuw wachtwoord', newOk: 'Wachtwoord opslaan', newDone: 'Je nieuwe wachtwoord is opgeslagen.',
      termsT: 'Ga akkoord met de voorwaarden', termsP: 'Voor je account is je akkoord met de voorwaarden nodig. Tot die tijd slaan we je voortgang niet op in het account.', accept: 'Verder', out: 'Uitloggen', outAll: 'Uitloggen op alle apparaten',
      forT: 'Op dit apparaat staat voortgang van een ander account', forP: 'Wat doen we met de voortgang in deze browser?', forMine: 'Gebruik alleen de voortgang van mijn account', forMineP: 'Die vervangt wat hier staat. Wat in het andere account is opgeslagen, blijft daar.', forBoth: 'Voeg beide samen in mijn account',
      accT: 'Mijn account', ways: 'Manieren om in te loggen', link: 'Koppelen', unlink: 'Ontkoppelen', notLinked: 'Niet gekoppeld', only: 'Enige manier om in te loggen', unlinkT: 'Deze manier ontkoppelen?', unlinkP: 'Je kunt er dan niet meer mee inloggen. Je andere manieren blijven.', unlinkY: 'Ja, ontkoppelen', unlinked: 'De koppeling is verwijderd.',
      syncH: 'Je voortgang', s_off: 'Synchroniseren staat uit.', s_syncing: 'Wordt opgeslagen…', s_saved: 'Opgeslagen in je account.', s_offline: 'Geen verbinding. Je voortgang staat op dit apparaat; we proberen het opnieuw als er verbinding is.', s_error: 'Opslaan in het account is niet gelukt. Je voortgang staat op dit apparaat.', s_newer: 'Je voortgang is opgeslagen met een nieuwere versie van de app. Herlaad de pagina om bij te werken.', s_terms: 'Synchroniseren wacht op je akkoord met de voorwaarden.', s_foreign: 'Synchroniseren wacht op je keuze.', syncNow: 'Nu opslaan', bring: 'Toon de voortgang van mijn andere apparaten', choose: 'Nu kiezen',
      dataH: 'Je gegevens', privacyBtn: 'Privacykeuzes', exportB: 'Download een kopie van mijn gegevens', exported: 'De kopie is gedownload.', del: 'Mijn account verwijderen', delT: 'Je account definitief verwijderen?', delP: 'Het account en de voortgang daarin verdwijnen van onze server. Dit kan niet ongedaan worden gemaakt. De voortgang in deze browser blijft tot je die op de privacypagina wist.', delY: 'Ja, account verwijderen', delDone: 'Je account is verwijderd.',
      e_default: 'Er ging iets mis. Probeer het straks opnieuw.', e_net: 'Geen internetverbinding. Controleer dat en probeer het opnieuw.', e_cred: 'E-mailadres of wachtwoord klopt niet.', e_rate: 'Te veel pogingen. Wacht even en probeer het opnieuw.', e_weak: 'Dit wachtwoord is zwak of bekend. Kies een ander.', e_same: 'Dit is je oude wachtwoord. Kies een ander.', e_code: 'De code klopt niet of is verlopen. Vraag een nieuwe aan.', e_taken: 'Dit account is al aan een andere gebruiker gekoppeld en kan hier niet worden gekoppeld.', e_cancel: 'Het inloggen is niet afgerond. Je kunt het opnieuw proberen.', e_prov: 'Deze manier van inloggen werkt nu niet.', e_last: 'De enige manier om in te loggen kun je niet ontkoppelen.', e_exists: 'Er is al een account met dit adres. Log in in plaats van een account te maken.'
    }
  };
  function lang() { var l = (document.documentElement.lang || 'ar').slice(0, 2); return has(STR, l) ? l : 'ar'; }
  function S() { return STR[lang()]; }
  function offline(e) { return navigator.onLine === false || !!e && (e.name === 'AuthRetryableFetchError' || e.status === 0 || /fetch|network/i.test(String(e.message || ''))); }
  var ERR = { invalid_credentials: 'cred', over_request_rate_limit: 'rate', over_email_send_rate_limit: 'rate', weak_password: 'weak', same_password: 'same', otp_expired: 'code', identity_already_exists: 'taken', access_denied: 'cancel', provider_disabled: 'prov', manual_linking_disabled: 'prov', single_identity_not_deletable: 'last', email_exists: 'exists', user_already_exists: 'exists' };
  function errText(e) {
    var o = isObj(e) || e instanceof Error, c = typeof e === 'string' ? e : o && e.code || '';
    return S()['e_' + (has(ERR, c) ? ERR[c] : o && e.status === 429 ? 'rate' : o && offline(e) ? 'net' : 'default')];
  }

  /* ================= drawing ================= */
  /* Logos: constant drawings. Google's and Microsoft's keep their own colours; Apple's is one colour, as its rules ask. */
  var LOGO = {
    google: '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>',
    apple: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>',
    azure: '<svg viewBox="0 0 21 21" aria-hidden="true" focusable="false"><path fill="#f25022" d="M0 0h10v10H0z"/><path fill="#7fba00" d="M11 0h10v10H11z"/><path fill="#00a4ef" d="M0 11h10v10H0z"/><path fill="#ffb900" d="M11 11h10v10H11z"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 5.5h18v13H3zM3.5 6.5L12 13l8.5-6.5"/></svg>'
  };
  var NAME = { google: 'Google', apple: 'Apple', azure: 'Microsoft' };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el('button', ('ma-btn ' + cls).trim(), text); b.type = 'button'; if (fn) b.addEventListener('click', function () { if (b.getAttribute('aria-disabled') !== 'true') fn(b); }); return b; }
  function page(name, text) { var a = el('a', '', text); a.href = ROOT + name + '#' + lang(); a.target = '_blank'; a.rel = 'noopener'; return a; }
  function row() { var d = el('div', 'ma-row'); d.append.apply(d, arguments); return d; }
  function ltr(e) { e.dir = 'ltr'; return e; }

  var dlg = null, msgEl = null, onView = '';
  function view(name, title) {                                                    // one dialog; each view replaces its content
    var x = btn('', '', shut), h = el('h2', '', title);
    if (!dlg) {
      dlg = el('dialog', 'ma'); dlg.setAttribute('aria-labelledby', 'ma-t'); document.body.appendChild(dlg);
      var mine = dlg;
      mine.addEventListener('click', function (e) { if (e.target === mine && ['soon', 'start', 'account'].indexOf(onView) >= 0) shut(); });   // a slip of the finger must not empty a form
      mine.addEventListener('close', function () { mine.remove(); if (dlg === mine) { dlg = msgEl = null; onView = ''; } });
      mine.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); });
    }
    onView = name; dlg.lang = lang(); dlg.dir = lang() === 'ar' ? 'rtl' : 'ltr';
    h.id = 'ma-t'; h.tabIndex = -1; x.className = 'ma-x'; x.setAttribute('aria-label', S().close);
    x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/></svg>';
    msgEl = el('p', 'ma-msg'); msgEl.setAttribute('role', 'status');
    dlg.replaceChildren(h, x); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; h.focus(); return dlg;
  }
  function shut() { var d = dlg; if (!d) return; dlg = msgEl = null; onView = ''; d.close(); d.remove(); }   // at once: the close event comes later, when a new view may be open
  function say(text, kind, input) {
    if (!msgEl) return; msgEl.className = 'ma-msg' + (kind ? ' ' + kind : ''); msgEl.setAttribute('role', kind === 'bad' ? 'alert' : 'status'); msgEl.textContent = text;
    if (input) { input.setAttribute('aria-invalid', 'true'); input.focus(); }
    if (text) msgEl.scrollIntoView({ block: 'nearest' });
  }
  /* run a request once; the button shows that it is busy; errors become our own text. Answers {error} or the result */
  async function busy(b, f) {
    var kids = Array.from(b.childNodes), name = onView; b.setAttribute('aria-disabled', 'true'); b.textContent = S().wait; say('');
    var r; try { r = await f() || {}; } catch (e) { r = { error: e || 'x' }; }
    b.removeAttribute('aria-disabled'); b.replaceChildren.apply(b, kids);
    if (r.error && onView === name) say(errText(r.error), 'bad');
    return r;
  }
  function field(id, label, type, auto) {
    var d = el('div', 'ma-f'), l = el('label', '', label), i = el('input', 'ma-in'); i.id = 'ma-' + id; l.htmlFor = i.id; i.type = type; i.autocomplete = auto; ltr(i);
    if (type === 'email') { i.inputMode = 'email'; i.autocapitalize = 'none'; i.spellcheck = false; i.maxLength = 254; }
    d.append(l, i); d.input = i;
    if (type === 'password') {
      i.maxLength = 72;
      var s = btn('ma-text ma-show', S().show, function () { var on = i.type === 'password'; i.type = on ? 'text' : 'password'; s.textContent = on ? S().hide : S().show; i.focus(); });
      if (auto === 'new-password') { var p = el('p', 'ma-small', S().pwHint); p.id = i.id + '-h'; i.setAttribute('aria-describedby', p.id); d.appendChild(p); }
      d.appendChild(s);
    }
    return d;
  }
  function form(submit, fn) { var f = el('form'), b = el('button', 'ma-btn ma-main ma-wide', submit); f.noValidate = true; b.type = 'submit'; f.go = b; f.addEventListener('submit', function (e) { e.preventDefault(); if (b.getAttribute('aria-disabled') !== 'true') fn(b); }); return f; }
  function mailOk(v) { return /^[^\s@]{1,64}@[^\s@]+\.[^\s@]+$/.test(v); }
  function termsBox() {                                                           // always empty at first
    var s = S(), l = el('label', 'ma-check ma-terms'), i = el('input'), t = el('span'); i.type = 'checkbox'; i.required = true;
    t.append(s.agree1, page('terms.html', s.terms), s.agree2, page('privacy.html', s.privacy), s.agree3); l.append(i, t);
    i.addEventListener('change', function () { l.classList.remove('miss'); if (i.checked) say(''); });
    l.input = i; l.ok = function () { if (i.checked) return true; l.classList.add('miss'); say(s.needTerms, 'bad', i); return false; };
    return l;
  }
  async function withCaptcha(o) { if (captcha) o.captchaToken = await captcha(); return o; }

  /* ================= views ================= */
  function soonView() {
    var s = S(), d = view('soon', s.soonT);
    d.append(el('p', '', s.soonP), el('p', 'ma-line', s.soonQ), row(btn('ma-main', s.go, shut)));
  }
  function startView(error) {
    var s = S(), d = view('start', s.startT), box = window.MTConsent.termsAccepted() ? null : termsBox(), list = el('div', 'ma-prov');
    d.appendChild(el('p', 'ma-lead', s.startP)); if (box) d.appendChild(box);
    d.appendChild(msgEl);
    providers.forEach(function (p) {
      var b = btn('ma-p', '', async function () {
        if (box && !box.ok()) return;
        if (box) window.MTConsent.acceptTerms();
        leave('in', justAgreed());
        var r = await busy(b, function () { return sb.auth.signInWithOAuth({ provider: p, options: oauth(p) }); });
        if (r.error) takeReturn();
      });
      b.dataset.p = p; b.innerHTML = LOGO[p]; b.appendChild(el('span', '', s.with.replace('@', NAME[p]))); list.appendChild(b);
    });
    if (providers.length) d.append(list, el('p', 'ma-or', s.or));
    d.append(row(btn('ma-out ma-wide', s.email, function () { emailView('up', '', !!box && box.input.checked); }), btn('ma-text', s.toIn, function () { emailView('in'); })));
    if (error) say(errText(error), 'bad');
  }
  function oauth(p) { var o = { redirectTo: redirectTo() }; if (p === 'azure') o.scopes = 'email'; if (p === 'google') o.queryParams = { prompt: 'select_account' }; return o; }

  function emailView(mode, mail, agreed) {
    var s = S(), up = mode === 'up', d = view(mode, up ? s.upT : s.inT), m = field('mail', s.mail, 'email', up ? 'email' : 'username'), p = field('pw', s.pw, 'password', up ? 'new-password' : 'current-password'), box = up && !justAgreed() ? termsBox() : null;
    if (box && agreed) box.input.checked = true;                                  // ticked by the learner one step earlier
    m.input.value = mail || '';
    var f = form(up ? s.up : s.in, async function (b) {
      var v = m.input.value.trim(), pw = p.input.value;
      if (!mailOk(v)) return say(s.badMail, 'bad', m.input);
      if (up ? pw.length < MIN_PW : !pw) return say(up ? s.badPw : s.noPw, 'bad', p.input);
      if (box && !box.ok()) return;
      if (box) window.MTConsent.acceptTerms();
      flowTerms = up; justIn = true;
      var r = await busy(b, async function () {
        return up ? sb.auth.signUp({ email: v, password: pw, options: await withCaptcha({ emailRedirectTo: redirectTo() }) }) : sb.auth.signInWithPassword({ email: v, password: pw, options: await withCaptcha({}) });
      });
      if (r.error) {
        if (r.error.code !== 'email_not_confirmed') { flowTerms = justIn = false; return; }
        await busy(b, async function () { return sb.auth.resend({ type: 'signup', email: v, options: await withCaptcha({ emailRedirectTo: redirectTo() }) }); });
        return codeView(v, 'email');
      }
      if (r.data && r.data.session) finished(); else codeView(v, 'email');
    });
    f.append(m, p); if (box) f.appendChild(box); f.append(msgEl, row(f.go)); d.appendChild(f);
    var more = row(btn('ma-text', up ? s.toIn : s.toUp, function () { emailView(up ? 'in' : 'up', m.input.value); }));
    if (!up) more.appendChild(btn('ma-text', s.forgot, function () { forgotView(m.input.value); }));
    more.appendChild(btn('ma-text', s.back, function () { startView(); })); d.appendChild(more);
  }
  /* close the sheet after a sign-in; begin() may already have opened another view (terms, other person's progress) */
  function finished() { if (['up', 'in', 'code', 'start'].indexOf(onView) >= 0) shut(); if (justIn && applyIfCalm()) return; }

  /* a code typed in the app works everywhere; a link would open in the mail app's own browser, without this sign-in */
  function codeView(mail, type) {
    var s = S(), rec = type === 'recovery', d = view('code', s.codeT), c = field('code', s.codeL, 'text', 'one-time-code');
    c.input.inputMode = 'numeric'; c.input.maxLength = 12; c.input.classList.add('ma-code');
    var f = form(s.codeOk, async function (b) {
      var v = c.input.value.replace(/[٠-٩]/g, function (x) { return x.charCodeAt(0) - 1632; }).replace(/\s/g, '');
      if (!/^\d{6,10}$/.test(v)) return say(s.badCode, 'bad', c.input);
      if (rec) recovering = true;
      justIn = true;
      var r = await busy(b, function () { return sb.auth.verifyOtp({ email: mail, token: v, type: type }); });
      if (r.error) { if (rec) recovering = false; return; }
      if (rec) newView(); else finished();
    });
    f.append(c, msgEl, row(f.go));
    d.append(el('p', 'ma-lead', rec ? s.codeRe : s.codeUp), ltr(el('p', 'ma-line', mail)), f, row(btn('ma-text', s.resend, async function (b) {
      var r = await busy(b, async function () { return rec ? sb.auth.resetPasswordForEmail(mail, await withCaptcha({ redirectTo: redirectTo() })) : sb.auth.resend({ type: 'signup', email: mail, options: await withCaptcha({ emailRedirectTo: redirectTo() }) }); });
      if (!r.error) say(s.resent, 'ok');
    }), btn('ma-text', s.back, function () { emailView(rec ? 'in' : 'up', mail); })));
    c.input.focus();
  }
  function forgotView(mail) {
    var s = S(), d = view('forgot', s.forgotT), m = field('mail', s.mail, 'email', 'username'); m.input.value = mail || '';
    var f = form(s.send, async function (b) {
      var v = m.input.value.trim(); if (!mailOk(v)) return say(s.badMail, 'bad', m.input);
      var r = await busy(b, async function () { return sb.auth.resetPasswordForEmail(v, await withCaptcha({ redirectTo: redirectTo() })); });
      if (!r.error) codeView(v, 'recovery');                                      // the same answer whether the address exists or not
    });
    f.append(m, msgEl, row(f.go)); d.append(el('p', 'ma-lead', s.forgotP), f, row(btn('ma-text', s.back, function () { emailView('in', m.input.value); })));
  }
  function newView() {
    var s = S(), d = view('new', s.newT), p = field('np', s.pwNew, 'password', 'new-password');
    var f = form(s.newOk, async function (b) {
      if (p.input.value.length < MIN_PW) return say(s.badPw, 'bad', p.input);
      var r = await busy(b, function () { return sb.auth.updateUser({ password: p.input.value }); });
      if (r.error) return;
      recovering = false; accountView(s.newDone); begin();
    });
    f.append(p, msgEl, row(f.go)); d.appendChild(f);
  }
  function termsView() {
    var s = S(), d = view('terms', s.termsT), box = termsBox();
    d.append(el('p', 'ma-lead', s.termsP), box, msgEl, row(btn('ma-main', s.accept, async function (b) {
      if (!box.ok()) return; window.MTConsent.acceptTerms();
      var r = await busy(b, async function () { return await recordTerms() ? {} : { error: 'x' }; });
      if (!r.error) { justIn = true; shut(); begin(); }
    }), btn('', s.out, function (b) { signOut(b, 'local'); })));
  }
  function foreignView() {
    var s = S(), d = view('foreign', s.forT);
    async function pick(replace) {
      var m = { uid: '', gen: {}, reset: {} };
      if (replace) {                                                              // get the account's progress first, clear this browser only after that worked
        var r = await sb.from('progress').select('section,data,generation').eq('user_id', user.id); if (r.error) return r;
        SECTIONS.forEach(function (sec) {
          var x = (r.data || []).filter(function (y) { return y.section === sec; })[0], gen = x ? count(x.generation) : 0, data = clean(sec, x && x.data);
          if (live().indexOf(sec) >= 0) pending[sec] = { data: data, replace: true, gen: gen }; else { writeLocal(sec, data, true); m.gen[sec] = gen; }
        });
        m.uid = user.id; try { localStorage.removeItem('nl-ar-a0-ui'); } catch (e) {}     // holds the name typed on a certificate
      }
      saveMeta(m); foreign = false; ready = true;
      if (replace && apply()) return {};
      await sync(); if (!apply()) accountView(); return {};
    }
    d.append(el('p', 'ma-lead', s.forP), msgEl, row(btn('ma-out ma-wide', s.forMine, function (b) { busy(b, function () { return pick(true); }); })), el('p', 'ma-small', s.forMineP),
      row(btn('ma-out ma-wide', s.forBoth, function (b) { busy(b, function () { return pick(false); }); }), btn('ma-wide', s.out, function (b) { signOut(b, 'local'); })));
  }

  async function signOut(b, scope) {
    var r = await busy(b, async function () { await sync(); return sb.auth.signOut({ scope: scope }); });
    if (!r.error) shut();
  }
  function confirmView(title, text, yes, fn, back) {
    var s = S(), d = view('confirm', title), no = btn('', s.cancel, back);
    d.append(el('p', 'ma-lead', text), msgEl, row(btn('ma-bad', yes, fn), no)); no.focus();
  }
  function accountView(note, bad) {
    if (!user) return startView();
    var s = S(), d = view('account', s.accT), ways = el('ul', 'ma-list'), st = el('p', 'ma-line'), act = row();
    d.append(ltr(el('p', 'ma-lead', user.email || '')), msgEl); if (note) say(note, bad ? 'bad' : 'ok');
    painter = function () {
      if (!st.isConnected) return;
      st.textContent = s['s_' + status.state] || ''; act.replaceChildren();
      if (status.state === 'terms' || status.state === 'foreign') { act.appendChild(btn('ma-main', s.choose, status.state === 'terms' ? termsView : foreignView)); return; }
      if (waiting()) act.appendChild(btn('ma-main', s.bring, apply));
      if (status.state !== 'syncing') act.appendChild(btn('ma-out', s.syncNow, function () { if (ready) sync(); else begin(); }));
    };
    st.setAttribute('role', 'status'); d.append(el('h3', '', s.syncH), st, act); painter();
    /* ways to sign in */
    d.append(el('h3', '', s.ways), ways);
    sb.auth.getUserIdentities().then(function (r) {
      if (!ways.isConnected) return;
      if (r.error) return say(errText(r.error), 'bad');
      var ids = r.data && Array.isArray(r.data.identities) ? r.data.identities : [];
      ['google', 'apple', 'azure', 'email'].forEach(function (p) {
        var id = ids.filter(function (x) { return x.provider === p; })[0]; if (!id && providers.indexOf(p) < 0) return;
        var li = el('li'), who = el('span', 'ma-who'), logo = el('span', 'ma-logo'), t = el('span'), mail = id && id.identity_data && typeof id.identity_data.email === 'string' ? id.identity_data.email : '';
        logo.innerHTML = LOGO[p]; t.append(el('b', '', NAME[p] || s.mail), id ? ltr(el('small', '', mail)) : el('small', '', s.notLinked));
        who.append(logo, t); li.appendChild(who);
        if (!id) li.appendChild(named(btn('', s.link, async function (b) {
          leave('account'); var q = await busy(b, function () { return sb.auth.linkIdentity({ provider: p, options: oauth(p) }); }); if (q.error) takeReturn();
        }), s.link, p));
        else if (ids.length < 2) li.appendChild(el('span', 'ma-small', s.only));
        else if (p !== 'email') li.appendChild(named(btn('', s.unlink, function () {
          confirmView(s.unlinkT, NAME[p] + '. ' + s.unlinkP, s.unlinkY, async function (b) {
            var q = await busy(b, async function () {                             // look again: never remove the last one
              var now = await sb.auth.getUserIdentities(); if (now.error) return now;
              if (now.data.identities.length < 2) return { error: 'single_identity_not_deletable' };
              return sb.auth.unlinkIdentity(id);
            });
            if (!q.error) accountView(s.unlinked);
          }, function () { accountView(); });
        }), s.unlink, p));
        ways.appendChild(li);
      });
    }, function (e) { if (ways.isConnected) say(errText(e), 'bad'); });
    /* data */
    d.append(el('h3', '', s.dataH), row(btn('ma-out', s.exportB, exportData), btn('ma-out', s.privacyBtn, function () { shut(); window.MTConsent.open(); })),
      row(btn('ma-out', s.out, function (b) { signOut(b, 'local'); }), btn('', s.outAll, function (b) { signOut(b, 'global'); })),
      row(btn('ma-bad', s.del, function () {
        confirmView(s.delT, s.delP, s.delY, async function (b) {
          var r = await busy(b, function () { return sb.rpc('delete_my_account'); }); if (r.error) return;
          saveMeta({ uid: '', gen: {}, reset: {} }); pending = {};
          await sb.auth.signOut({ scope: 'local' }).catch(function () {});
          view('gone', s.delDone).appendChild(row(btn('ma-main', s.go, shut)));
        }, function () { accountView(); });
      })));
  }
  function named(b, verb, p) { b.setAttribute('aria-label', verb + ' ' + NAME[p]); return b; }
  async function exportData(b) {
    var ids, r = await busy(b, async function () { await sync(); ids = await sb.auth.getUserIdentities(); return ids.error ? ids : sb.rpc('export_my_data'); }); if (r.error) return;
    var out = { app: 'madrasat-altariq', kind: 'account-export', exported: new Date().toISOString(), account: r.data, this_browser: {} };
    out.sign_in = (ids.data && ids.data.identities || []).map(function (x) { return { provider: x.provider, email: x.identity_data && x.identity_data.email || null, created_at: x.created_at || null }; });
    SECTIONS.forEach(function (sec) { out.this_browser[sec] = lsJson(KEYS[sec]); });
    var a = el('a'), u = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' }));
    a.href = u; a.download = 'madrasa-account-' + new Date().toISOString().slice(0, 10) + '.json'; a.hidden = true; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 4000); say(S().exported, 'ok');
  }

  /* ================= start ================= */
  function configured() { return !!sb; }
  function init(o) {
    if (sb || !o || !o.client || !o.client.auth) return;
    if (!window.MTConsent) { console.error('MTAuth: load brand/consent.js before brand/auth.js'); return; }
    sb = o.client; captcha = typeof o.captcha === 'function' ? o.captcha : null;
    providers = ['google', 'apple', 'azure'].filter(function (p) { return Array.isArray(o.providers) && o.providers.indexOf(p) >= 0; });
    var bad = urlError(), C = window.MTConsent;
    ['pointerdown', 'keydown'].forEach(function (t) { window.addEventListener(t, function () { touched = true; }, { once: true, capture: true }); });
    listeners.push(function () {
      C.connect(user && ready ? function (name) { sb.from('analytics_events').insert({ name: name }).then(function () {}, function () {}); } : null);
      if (painter) painter();
    });
    /* no awaits on the client inside this callback: it holds the client's lock */
    sb.auth.onAuthStateChange(function (event, session) {
      var was = user && user.id; user = session && session.user || null;
      if (event === 'PASSWORD_RECOVERY') { if (!recovering) { recovering = true; setTimeout(newView, 0); } return emit(); }
      if (!user) { gate++; ready = foreign = recovering = false; pending = {}; setStatus('off'); return; }
      if (user.id !== was) { ready = false; pending = {}; emit(); if (!recovering) setTimeout(begin, 0); } else emit();
    });
    C.onChange(function (rec) {                                                   // a changed analytics choice is stored in the account too
      var a = rec.analytics, k = a ? a.v + a.granted : ''; if (!user || !ready || !a || k === lastChoice) return; lastChoice = k;
      sb.from('consents').insert({ type: 'analytics', version: a.v, granted: a.granted }).then(function (r) { if (r.error) lastChoice = ''; }, function () { lastChoice = ''; });
    });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') sync(); });
    window.addEventListener('online', function () { if (user && !ready && !foreign) begin(); else sync(); });
    setInterval(function () { if (document.visibilityState === 'visible') sync(); }, 3e5);
    if (bad) {
      var back = takeReturn(), show = function () { if (back.view === 'account' && user) accountView(errText(bad), true); else if (!user) startView(bad); };
      sb.auth.getSession().then(show, show);
    }
  }
  window.MTAuth = {
    clientOptions: { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } },
    init: init, configured: configured, user: function () { return user; }, status: function () { return Object.assign({ waiting: waiting() }, status); },
    open: function () { if (!configured()) soonView(); else if (user) accountView(); else startView(); },
    onChange: function (f) { listeners.push(f); }, syncNow: sync, resetProgress: resetProgress, progress: { clean: clean, merge: merge }
  };
})();
