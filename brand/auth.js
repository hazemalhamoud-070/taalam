/* الدخول والحساب ومزامنة التقدّم. Sign-in, account and progress sync: window.MTAuth. Load after brand/consent.js; styles: brand/auth.css
   With a project (see supabase/SETUP.md):
     var client = supabase.createClient(url, publicKey, MTAuth.clientOptions);
     MTAuth.init({ client: client, providers: ['google', 'azure', 'apple', 'email'] });   // only what is switched on in Supabase; 'email' needs an own SMTP server
   Without one: configured() === false and open() shows an honest "opens soon" sheet.
   Security: PKCE; return addresses come from the fixed lists below, never from the page address; errors are shown by code from our own
   texts; tokens and addresses are never logged; every value from storage or the server is checked by clean() and shown with textContent. */
(function () {
  'use strict';
  var me = document.currentScript, ROOT = new URL('../', me && me.src || location.href).href, DAY = 864e5;
  var RETURN_KEY = 'mt-auth-return', CODE_KEY = 'mt-auth-code', OPEN_KEY = 'mt-app-open', META_KEY = 'mt-sync', RELOAD_KEY = 'mt-sync-reload', KEPT_KEY = 'mt-kept', UI_KEY = 'nl-ar-a0-ui', EXAM_KEY = 'madrasa-exam-v1', FORMAT = 1;
  var PATHS = ['', 'madrasa/', 'rijbewijs/'];
  var HASHES = ['#lesson', '#words', '#grammar', '#tests', '#games', '#badges', '#lessons', '#exam', '#smart', '#wrong', '#flash', '#settings'];
  var MIN_PW = 10, WAIT = 60;                        // seconds before another code may be asked: Supabase refuses sooner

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
  var sb = null, providers = [], byMail = false, settled = false, captcha = null, user = null, listeners = [], pending = {}, ready = false, painter = null, lastChoice = '';
  var status = { state: 'off', at: 0 }, running = null, again = false, touched = false, gate = 0, flowTerms = false, recovering = false, justIn = false, sent = null, note = '', agreedBy = '';
  var sealed = {}, changed = { sig: '', at: 0, from: 0 }, nextTry = 0, fails = 0, leaving = false, onOut = null, ended = '', born = 0, reloading = false;
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsJson(k) { try { return JSON.parse(lsGet(k) || 'null'); } catch (e) { return null; } }
  function emit() { listeners.forEach(function (f) { try { f(user, status); } catch (e) {} }); }
  function setStatus(s) { status = { state: s, at: s === 'saved' ? Date.now() : status.at }; emit(); }
  /* which account the progress in this browser belongs to, how often each section was reset, and how often another person's progress took its place (turn) */
  function meta() {
    var m = lsJson(META_KEY), o = { uid: '', gen: {}, reset: {}, turn: 0 }; if (!isObj(m)) return o; o.turn = count(m.turn);
    if (typeof m.uid === 'string' && /^[0-9a-f-]{36}$/i.test(m.uid)) o.uid = m.uid;
    SECTIONS.forEach(function (s) { if (isObj(m.gen) && num(m.gen[s], 0, 1e6)) o.gen[s] = m.gen[s]; if (isObj(m.reset) && m.reset[s] === true) o.reset[s] = true; });
    return o;
  }
  function saveMeta(m) { return lsSet(META_KEY, JSON.stringify(m)); }
  function fresh(uid) { return { uid: uid, gen: {}, reset: {}, turn: meta().turn }; }
  born = meta().turn;
  /* a page that was open while the person changed still holds the other person's progress in memory: read everything again before anything is saved */
  function moved() {
    if (!live().length || meta().turn === born) return false;
    if (!reloading) { reloading = true; location.reload(); } return true;
  }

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
      var raw = lsGet(KEYS[sec]), mine = readLocal(sec); if (!mine) return;
      var r = await sb.from('progress').select('data,generation,rev').eq('user_id', uid).eq('section', sec).maybeSingle();
      if (r.error) throw failed(r);
      if (!user || user.id !== uid) return;
      var row = r.data, m = meta(), w, out, gen, replace = false;
      if (!row) {
        gen = m.gen[sec] || 0;
        if (filled(sec, mine)) {
          w = await sb.from('progress').insert({ user_id: uid, section: sec, data: Object.assign({ fmt: FORMAT }, mine), generation: gen });
          if (w.error && w.error.code === '23505') continue;                      // another device was first
          if (w.error) throw failed(w);
        }
        if (resetSince(sec, m)) continue;
        own(sec, uid, gen); seal(sec, raw, mine); return;
      }
      if (isObj(row.data) && row.data.fmt > FORMAT) { var e = new Error('newer'); e.code = 'mt_newer'; throw e; }   // saved by a newer app: do not touch
      var theirs = clean(sec, row.data); gen = count(row.generation);
      if (m.reset[sec]) { out = mine; gen = gen + 1; }                            // reset on this device: the empty start wins
      else if (m.uid === uid && has(m.gen, sec) && gen > m.gen[sec]) { out = theirs; replace = true; }   // reset on another device
      else out = MERGE[sec](mine, theirs);
      if (gen !== row.generation || canon(out) !== canon(theirs)) {
        w = await sb.from('progress').update({ data: Object.assign({ fmt: FORMAT }, out), generation: gen }).eq('user_id', uid).eq('section', sec).eq('rev', row.rev).select('rev');
        if (w.error) throw failed(w);
        if (!w.data || !w.data.length) continue;                                  // changed meanwhile: read and merge again
      }
      if (!user || user.id !== uid) return;
      if (resetSince(sec, m)) continue;                                           // erased while we were talking to the server: read again, the empty start wins
      delete pending[sec];
      if (canon(out) !== canon(mine)) {
        if (live().indexOf(sec) >= 0) pending[sec] = { data: out, replace: replace, gen: gen, base: m.gen[sec] };
        else { var now = readLocal(sec), same = lsGet(KEYS[sec]) === raw; if (writeLocal(sec, replace || !now ? out : MERGE[sec](now, out), replace) && same) { raw = lsGet(KEYS[sec]); mine = readLocal(sec); } }
      }
      if (!pending[sec] || !replace) own(sec, uid, gen);
      seal(sec, raw, mine); return;
    }
    throw new Error('busy');
  }
  function resetSince(sec, before) { return !!meta().reset[sec] && !before.reset[sec]; }
  function own(sec, uid, gen) { var m = meta(); m.uid = uid; m.gen[sec] = gen; delete m.reset[sec]; saveMeta(m); }

  /* what the account has for certain. dirty() = the sections with something in this browser that the account did not confirm */
  function seal(sec, raw, mine) { sealed[sec] = { raw: raw, c: canon(mine) }; }
  function dirty(canSave) {                                                       // canSave: leave out an old driving save, which only the driving page can convert
    var m = meta();
    return SECTIONS.filter(function (sec) {
      if (m.reset[sec]) return true;
      var o = sealed[sec], raw = lsGet(KEYS[sec]); if (o && o.raw === raw) return false;
      var mine = readLocal(sec); if (!mine) return !canSave;
      if (!o) return filled(sec, mine);
      if (canon(mine) !== o.c) return true;
      o.raw = raw; return false;                                                  // only something changed that stays on this device
    });
  }
  function failed(r) { var e = r.error; try { if (e.status === undefined) e.status = r.status; } catch (x) {} return e; }
  function sync(quiet, only) {
    if (!sb || !user || !ready || moved()) return Promise.resolve(false);
    if (running) { again = true; return running; }
    var uid = user.id, list = only || SECTIONS; changed.from = 0; if (quiet !== true) setStatus('syncing');
    running = (async function () {
      try {
        for (var i = 0; i < list.length; i++) await syncSection(list[i], uid);
        if (!user || user.id !== uid) return false;                               // the session ended on the way
        fails = 0; nextTry = only ? Date.now() + 15000 : 0;                                 // the next automatic save at the earliest
        setStatus(dirty(true).length ? 'unsaved' : dirty().length ? 'old' : 'saved');
        return true;
      } catch (e) {
        nextTry = Date.now() + Math.min(30000 * Math.pow(2, fails++), 3e5);
        if (user && user.id === uid) setStatus(e && e.code === 'mt_newer' ? 'newer' : e && e.status === 401 ? 'expired' : offline(e) ? 'offline' : 'error');
        return false;
      } finally { running = null; if (again) { again = false; setTimeout(sync, 0); } }
    })();
    return running;
  }
  /* The pages write to this browser themselves. Look every two seconds; save when the learner has stopped for two (ten at most while busy),
     never more than once in 15 seconds, and after a failure again after 30 seconds, 1, 2, 4 and then every 5 minutes. */
  function tick() {
    if (!user || recovering || leaving || document.visibilityState !== 'visible' || moved()) return;
    var now = Date.now(), off = navigator.onLine === false, bad = status.state === 'offline' || status.state === 'error';
    if (!ready) { if (bad && !off && now >= nextTry) { nextTry = now + 6e4; begin(); } return; }
    if (running || status.state === 'newer' || status.state === 'expired') return;
    var d = dirty(true);
    if (!d.length) { changed.from = 0; if (status.state === 'unsaved') setStatus('saved'); if (bad && !off && now >= nextTry) sync(true); return; }
    var sig = d.map(function (sec) { return lsGet(KEYS[sec]); }).join(); if (sig !== changed.sig) { changed.sig = sig; changed.at = now; } if (!changed.from) changed.from = now;
    if (off) { if (status.state !== 'offline') setStatus('offline'); return; }
    if (!bad && status.state !== 'unsaved') setStatus('unsaved');
    if (now >= nextTry && (now - changed.at >= 2000 || now - changed.from >= 10000)) sync(bad, d);
  }

  /* ================= another person on this device ================= */
  /* Progress of an account that is not signed in now is put aside under that account's id, and comes back when that account signs in here. */
  function keptAll() {
    var o = {}, k = lsJson(KEPT_KEY); if (!isObj(k)) return o;
    Object.keys(k).forEach(function (id) { if (/^[0-9a-f-]{36}$/i.test(id) && isObj(k[id]) && isObj(k[id].d)) o[id] = k[id]; });
    return o;
  }
  function putBack(k, v) { if (v === null || v === undefined) try { localStorage.removeItem(k); } catch (e) {} else lsSet(k, JSON.stringify(v)); }
  /* '' = nothing to do, 'done' = the progress in this browser is now this person's own, 'full' = no room to put the other's aside: nothing changed */
  function handOver(uid) {
    var m = meta(), kept = keptAll(), other = !!m.uid && m.uid !== uid, back = has(kept, uid) ? kept[uid] : null, next = m;
    if (!other && (!back || SECTIONS.some(function (sec) { return !readLocal(sec); }))) return '';
    if (other) {
      var d = {}; SECTIONS.forEach(function (sec) { d[sec] = lsJson(KEYS[sec]); });
      if (SECTIONS.some(function (sec) { var l = readLocal(sec); return !l || filled(sec, l); })) {
        kept[m.uid] = { t: Date.now(), d: d, ui: lsJson(UI_KEY), exam: lsJson(EXAM_KEY), gen: m.gen, reset: m.reset, used: [] };
        if (!lsSet(KEPT_KEY, JSON.stringify(kept))) return 'full';
      }
      next = fresh(uid);
    }
    next.uid = uid; next.turn++;
    if (back) { var b = { gen: isObj(back.gen) ? back.gen : {}, reset: isObj(back.reset) ? back.reset : {} }; SECTIONS.forEach(function (sec) { if (other || !has(next.gen, sec)) { if (has(b.gen, sec)) next.gen[sec] = b.gen[sec]; if (b.reset[sec] === true) next.reset[sec] = true; } }); }
    saveMeta(next);                                                               // first: a page open in another tab must know before it reads or writes
    SECTIONS.forEach(function (sec) {
      var old = back && isObj(back.d[sec]) ? back.d[sec] : null;
      if (other) putBack(KEYS[sec], old || (sec === 'drive' ? null : clean(sec, {})));   // open language pages take over an empty save, not a missing one; driving starts in the phone's language when it is missing
      else if (old) writeLocal(sec, MERGE[sec](readLocal(sec), clean(sec, old)));
    });
    if (other) { putBack(UI_KEY, back && back.ui || {}); putBack(EXAM_KEY, back && back.exam); }   // UI_KEY holds the name typed on a certificate
    if (back) { delete kept[uid]; if (Object.keys(kept).length) lsSet(KEPT_KEY, JSON.stringify(kept)); else putBack(KEPT_KEY, null); }
    pending = {}; sealed = {}; return 'done';
  }
  /* the newest progress of another account that this person did not add yet */
  function keptOther() {
    var k = keptAll(); if (!user) return '';
    return Object.keys(k).filter(function (id) { return id !== user.id && !(Array.isArray(k[id].used) && k[id].used.indexOf(user.id) >= 0) && SECTIONS.some(function (sec) { return filled(sec, clean(sec, k[id].d[sec])); }); })
      .sort(function (a, b) { return stamp(k[b].t) - stamp(k[a].t); })[0] || '';
  }
  function addKept(id) {                                                          // one person with two accounts: the other account keeps its copy
    var k = keptAll(), o = k[id]; if (!o) return;
    SECTIONS.forEach(function (sec) { var mine = readLocal(sec); if (mine && isObj(o.d[sec])) writeLocal(sec, MERGE[sec](mine, clean(sec, o.d[sec]))); });
    o.used = (Array.isArray(o.used) ? o.used : []).concat(user.id); lsSet(KEPT_KEY, JSON.stringify(k));
    if (live().length) { leave('in'); location.reload(); } else { workView(); sync().then(function () { entered(true); }); }
  }
  /* A waiting copy is only good while the progress in this browser is still the one it was made from. After a reset (here or in another
     tab), a wipe on the privacy page or another account, it holds erased progress: drop it. */
  function dropStale() {
    var m = meta(), n = 0;
    Object.keys(pending).forEach(function (sec) {
      var p = pending[sec];
      if (m.reset[sec] || !user || m.uid !== user.id && !(p.replace && !m.uid) || m.gen[sec] !== (p.replace ? p.base : p.gen)) { delete pending[sec]; n++; }
    });
    return n;
  }
  function waiting() { dropStale(); return Object.keys(pending).length > 0; }
  /* put the merged progress in this browser and reload the page, so that it reads it */
  function apply() {
    if (dropStale()) sync();                                                      // ask the account again instead of using the old copy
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
    if (!waiting() || dlg && onView !== 'work' || !(justIn || !touched && Date.now() - t > 30000)) return false;
    if (justIn && !takeReturn(true).view) leave('in');                                                      // the page comes back with "done"
    return apply();
  }
  /* for the "delete my progress" button of a section: call it after the page cleared its own data */
  function resetProgress(sec) { if (!has(KEYS, sec)) return; delete pending[sec]; var m = meta(); if (!m.uid && !user) return; m.reset[sec] = true; saveMeta(m); sync(); }

  /* ================= after sign-in: terms, other person's progress, sync ================= */
  async function begin() {
    var turn = ++gate, u = user; ready = false; if (!u) return;
    var came = justIn || takeReturn(true).view === 'in';                          // the learner has just signed in, here or before a reload
    if (!came && FORMS.indexOf(onView) >= 0) shut();                              // signed in from another tab
    if (came && !dlg) workView();                                                 // back from a provider: a slow connection must not look like nothing happened
    if (flowTerms || takeReturn(true).terms) agreedBy = u.id;                     // ticked just before signing in: not asked again if the connection drops here
    var hand = moved() ? 'done' : handOver(u.id);                                 // before anything else, also without internet: two people's progress never mixes
    if (hand === 'full') return noRoom();
    if (hand === 'done') { if (live().length) { if (came) leave('in', agreedBy === u.id); if (!reloading) { reloading = true; location.reload(); } return; } born = meta().turn; }
    var C = window.MTConsent, r = await sb.from('consents').select('type,version,granted').order('id', { ascending: false }).limit(200);
    if (turn !== gate) return;
    if (r.error) { setStatus(failed(r).status === 401 ? 'expired' : offline(r.error) ? 'offline' : 'error'); return entered(came); }
    var newest = function (type) { return (r.data || []).filter(function (c) { return c.type === type; })[0]; }, t = newest('terms');
    if (!t || t.version !== C.TERMS) {
      if (agreedBy === u.id) { if (!await recordTerms()) return entered(came); if (turn !== gate) return; }
      else { setStatus('terms'); termsView(); return; }
    }
    flowTerms = false; agreedBy = '';
    var a = C.record().analytics, s = newest('analytics');                        // a "yes" given in this browser also counts for the account
    if (C.granted() && !(s && s.version === a.v && s.granted)) await sb.from('consents').insert({ type: 'analytics', version: a.v, granted: true });
    if (turn !== gate) return;
    lastChoice = a ? a.v + a.granted : '';
    if (meta().uid !== u.id) saveMeta(fresh(u.id));                                // progress made here before signing in belongs to this account from now on
    ready = true; await sync();
    if (turn !== gate) return;
    opened();
    if (came) justIn = true;
    if (applyIfCalm()) return;
    var back = takeReturn();
    if (back.hash && !location.hash) location.hash = back.hash;
    if (back.view === 'account') accountView();
    else entered(came);
  }
  /* the end of signing in: say clearly that it worked, also when the connection dropped on the way */
  function entered(came) { justIn = false; if (came) { takeReturn(); doneView(); } else if (onView === 'work') shut(); }
  /* one "app_open" per visit; leaves only with the learner's yes (MTConsent.track checks it) */
  function opened() { try { if (!sessionStorage.getItem(OPEN_KEY) && window.MTConsent.track('app_open')) sessionStorage.setItem(OPEN_KEY, '1'); } catch (e) {} }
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
    return { view: o.view === 'account' || o.view === 'in' ? o.view : '', t: o.t, hash: HASHES.indexOf(o.hash) >= 0 ? o.hash : '', terms: o.terms === true };
  }
  /* the code step survives a reload: on a phone, looking in the mail app often closes this page. Kept one hour, then removed */
  function keepCode(mail, type, at) { sent = { m: mail, k: type, t: at }; lsSet(CODE_KEY, JSON.stringify(sent)); }
  function dropCode() { try { localStorage.removeItem(CODE_KEY); } catch (e) {} }
  function keptCode() {
    var o = lsJson(CODE_KEY); if (!o) return null;
    if (isObj(o) && typeof o.m === 'string' && o.m.length < 255 && mailOk(o.m) && (o.k === 'email' || o.k === 'recovery') && num(o.t, Date.now() - 36e5, Date.now() + 1000)) return o;
    dropCode(); return null;
  }
  function justSent(mail, type) { return !!sent && sent.m === mail && sent.k === type && Date.now() - sent.t < WAIT * 1000; }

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
      s_unsaved: 'آخر تقدّمك لم يصل إلى حسابك بعد. نحفظه تلقائياً بعد لحظات.', s_old: 'تقدّمك في رخصة القيادة من نسخة قديمة. افتح قسم رخصة القيادة مرة واحدة ليُحفظ في حسابك.', s_expired: 'انتهت مدة دخولك. آخر تقدّمك باقٍ على هذا الجهاز. ادخل من جديد بالحساب نفسه ليُحفظ.', holdT: 'آخر تقدّمك لم يُحفظ بعد', holdOff: 'لا يوجد اتصال، ولم يصل آخر ما تعلّمته إلى حسابك. شغّل الإنترنت، ثم حاول من جديد.', holdErr: 'حدث خطأ عندنا، ولم يصل آخر ما تعلّمته إلى حسابك. انتظر دقيقة، ثم حاول من جديد.', holdTry: 'احفظ ثم اخرج', holdStay: 'ابقَ في حسابي', holdOr: 'أو اخرج الآن', holdP: 'ما لم يُحفظ يبقى على هذا الجهاز، ونحفظه عندما تدخل من هنا بالحساب نفسه. إن حذفت بيانات هذا الجهاز قبل ذلك، يضيع.', holdGo: 'اخرج دون حفظ', outLeft: 'آخر تقدّمك باقٍ على هذا الجهاز فقط، وليس في حسابك. ادخل من هنا بالحساب نفسه ليُحفظ. إن حذفت بيانات هذا الجهاز قبل ذلك، يضيع.', endT: 'لم تعد داخل حسابك', endP: 'تقدّمك محفوظ في حسابك وعلى هذا الجهاز. ادخل من جديد ليستمر الحفظ.', endLeft: 'آخر تقدّمك باقٍ على هذا الجهاز، ولم يصل إلى حسابك بعد. ادخل من جديد بالحساب نفسه ليُحفظ.', keptT: 'على هذا الجهاز تقدّم من حساب آخر', keptP: 'وضعناه جانباً ولم نخلطه بتقدّمك. يعود عندما يدخل صاحبه بحسابه من هنا.', keptBtn: 'هذا تقدّمي أنا أيضاً', keptQ: 'هل هذا تقدّمك أنت؟', keptW: 'نضيفه إلى حسابك هذا، ولا يمكن فصله بعد ذلك. إن كان لشخص آخر، فاضغط «إلغاء».', keptY: 'نعم، أضفه إلى حسابي', full: 'لا توجد مساحة كافية في هذا المتصفح لنضع تقدّم الحساب الآخر جانباً، فأخرجناك من حسابك ولم نغيّر شيئاً. أفرغ مساحة على الجهاز، ثم ادخل من جديد.',
      close: 'إغلاق', back: 'رجوع', cancel: 'إلغاء', wait: 'لحظة…', go: 'متابعة التعلّم',
      soonT: 'الحسابات تفتح قريباً', soonP: 'نجهّز الدخول بحساب Google أو Microsoft (Hotmail)، أو بالبريد الإلكتروني. لم يُفتح بعد، ولا نحتاج بريدك الآن.', soonQ: 'تعلّم كما تريد. تقدّمك محفوظ في هذا المتصفح.',
      startT: 'ادخل أو أنشئ حساباً', startP: 'يُحفظ تقدّمك في حسابك، وتجده على كل أجهزتك.', with: 'المتابعة باستخدام @', email: 'المتابعة بالبريد الإلكتروني', or: 'أو',
      agree1: 'أوافق على ', terms: 'شروط الاستعمال', agree2: '، وقرأت صفحة ', privacy: 'الخصوصية', agree3: '.', needTerms: 'ضع علامة الموافقة على الشروط أولاً.',
      upT: 'حساب جديد بالبريد', inT: 'الدخول بالبريد', mail: 'البريد الإلكتروني', pw: 'كلمة السر', pwNew: 'كلمة السر الجديدة', pwHint: '10 أحرف على الأقل. جملة قصيرة أسهل للحفظ.', show: 'أظهر كلمة السر', hide: 'أخفِ كلمة السر', up: 'أنشئ الحساب', in: 'ادخل', toIn: 'لدي حساب: الدخول', toUp: 'ليس لدي حساب', forgot: 'نسيت كلمة السر؟',
      badMail: 'اكتب بريداً صحيحاً، مثل name@example.com.', badPw: 'كلمة السر قصيرة: 10 أحرف على الأقل.', noPw: 'اكتب كلمة السر.',
      codeT: 'اكتب الرمز', codeUp: 'أرسلنا رمزاً إلى هذا البريد إن كان جديداً عندنا. افتح بريدك، ثم ارجع إلى هنا واكتب الرمز.', codeRe: 'إن كان لهذا البريد حساب، فستصلك رسالة فيها رمز. افتح بريدك، ثم ارجع إلى هنا واكتب الرمز.', codeL: 'الرمز من الرسالة', codeOk: 'تأكيد', badCode: 'اكتب الأرقام كلها كما في الرسالة، 6 أرقام على الأقل.', resend: 'أرسل رمزاً جديداً', resent: 'أرسلنا رمزاً جديداً. استعمل الرمز الأخير فقط.',
      forgotT: 'نسيت كلمة السر؟', forgotP: 'اكتب بريدك لنرسل لك رمزاً. بعده تختار كلمة سر جديدة.', send: 'أرسل الرمز', newT: 'اختر كلمة سر جديدة', newOk: 'احفظ كلمة السر', newDone: 'حُفظت كلمة السر الجديدة. استعملها في المرة القادمة.',
      termsT: 'وافق على الشروط', termsP: 'حسابك يحتاج موافقتك على شروط الاستعمال. لن نحفظ تقدّمك في الحساب قبل ذلك.', accept: 'متابعة', out: 'تسجيل الخروج', outAll: 'تسجيل الخروج من كل الأجهزة',
     
      accT: 'حسابي', ways: 'طرق الدخول', link: 'اربط', unlink: 'افصل', notLinked: 'غير مربوط', only: 'طريقة الدخول الوحيدة', unlinkT: 'فصل هذه الطريقة؟', unlinkP: 'لن تستطيع الدخول بها بعد ذلك. تبقى لك طرق الدخول الأخرى.', unlinkY: 'نعم، افصل', unlinked: 'فُصلت طريقة الدخول. ادخل من الآن بالطرق الباقية.',
      syncH: 'تقدّمك', s_off: 'المزامنة متوقفة.', s_syncing: 'يُحفظ الآن…', s_saved: 'محفوظ في حسابك.', s_offline: 'لا يوجد اتصال. تقدّمك محفوظ على هذا الجهاز، ونحاول من جديد عند عودة الاتصال.', s_error: 'تعذّر الحفظ في الحساب. تقدّمك محفوظ على هذا الجهاز. اضغط «احفظ الآن» لتحاول من جديد.', s_newer: 'تقدّمك محفوظ من نسخة أحدث للتطبيق. أعد تحميل الصفحة لتحديث التطبيق.', s_terms: 'المزامنة تنتظر موافقتك على الشروط.', syncNow: 'احفظ الآن', bring: 'أظهر تقدّمي من أجهزتي الأخرى', choose: 'اختر الآن',
      dataH: 'بياناتك', privacyBtn: 'خيارات الخصوصية', exportB: 'نزّل نسخة من بياناتي', exported: 'نُزّلت النسخة. تجدها في مجلد التنزيلات على جهازك.', del: 'احذف حسابي', delT: 'حذف حسابك نهائياً؟', delP: 'يُحذف الحساب والتقدّم المحفوظ فيه من خادمنا. لا يمكن التراجع. التقدّم في هذا المتصفح يبقى حتى تحذفه من صفحة الخصوصية.', delY: 'نعم، احذف الحساب', delDone: 'حُذف حسابك',
      resendIn: 'أرسل رمزاً جديداً بعد @ ثانية', editMail: 'غيّر البريد', noMail: 'لم تصلك رسالة؟ انظر في مجلد الرسائل غير المرغوبة (Spam). وإن كان لديك حساب بهذا البريد من قبل، فلن يصلك رمز: ادخل به.', noMailRe: 'لم تصلك رسالة؟ انظر في مجلد الرسائل غير المرغوبة (Spam)، وتأكّد من كتابة البريد.', otherWay: 'طرق الدخول الأخرى', confirmFirst: 'بريدك لم يؤكَّد بعد. أرسلنا لك رمزاً جديداً.', workT: 'لحظة…', workP: 'ندخلك إلى حسابك ونحفظ تقدّمك.', doneT: 'تمّ. أنت الآن في حسابك', doneP: 'تقدّمك محفوظ في حسابك. على هاتف آخر ادخل بالطريقة نفسها فتجده.', doneOff: 'دخلت إلى حسابك، لكن الحفظ لم يكتمل. تقدّمك باقٍ على هذا الجهاز. تابع التعلّم، وسنحفظه عند عودة الاتصال.', nWords: 'كلمات هولندية تعلّمتها', nDrive: 'أسئلة قيادة تدرّبت عليها', outT: 'خرجت من حسابك', outP: 'تقدّمك باقٍ في حسابك، وعلى هذا الجهاز أيضاً. إن كان الجهاز لشخص آخر، فاحذفه من هنا:', wipe: 'حذف بياناتي من هذا الجهاز', again: 'ادخل من جديد', delP2: 'تقدّمك باقٍ في هذا المتصفح، ويمكنك متابعة التعلّم. لحذفه أيضاً:', wayHint: 'اربط طريقة ثانية، فتدخل بها إن فقدت الأولى.', pwBtn: 'اختر كلمة سر جديدة', e_mail: 'هذا البريد غير مقبول. راجع كتابته أو استعمل بريداً آخر.', e_mailrate: 'لا نستطيع إرسال رسالة إلى هذا البريد الآن. انتظر قليلاً، أو اختر طريقة دخول أخرى.', e_other: 'لم ينجح الدخول بهذه الطريقة. إن كان لديك حساب، فادخل بالطريقة التي استعملتها أول مرة، ثم اربط هذه من «حسابي».', e_again: 'انتهت جلستك. اخرج وادخل من جديد، ثم أعد المحاولة.',
      e_default: 'حدث خطأ عندنا. انتظر دقيقة، ثم حاول مرة أخرى.', e_net: 'لا يوجد اتصال بالإنترنت. لم يضع شيء: شغّل الإنترنت، ثم اضغط الزر مرة أخرى.', e_cred: 'البريد أو كلمة السر غير صحيحة. راجعهما، أو اضغط «نسيت كلمة السر؟».', e_rate: 'محاولات كثيرة. انتظر 5 دقائق، ثم حاول مرة أخرى.', e_weak: 'كلمة السر هذه ضعيفة أو معروفة. اختر غيرها.', e_same: 'هذه كلمة السر القديمة. اختر غيرها.', e_code: 'الرمز غير صحيح أو انتهى وقته. راجع الأرقام، أو اطلب رمزاً جديداً. آخر رمز وصلك هو الذي يعمل.', e_taken: 'هذا الحساب مربوط بمستخدم آخر هنا. اختر حساباً آخر، أو اخرج وادخل به.', e_cancel: 'لم يكتمل الدخول. اضغط الزر لتحاول مرة أخرى، أو اختر طريقة أخرى.', e_prov: 'هذه الطريقة غير متاحة الآن. اختر طريقة أخرى.', e_last: 'هذه طريقة دخولك الوحيدة. اربط طريقة ثانية أولاً، ثم افصلها.', e_exists: 'يوجد حساب بهذا البريد. اضغط «لدي حساب: الدخول».'
    },
    tr: {
      s_unsaved: 'Son ilerlemen henüz hesabına ulaşmadı. Birazdan kendiliğinden kaydedilir.', s_old: 'Ehliyet bölümündeki ilerlemen eski bir sürümden. Hesabına kaydedilmesi için Ehliyet bölümünü bir kez aç.', s_expired: 'Oturumunun süresi doldu. Son ilerlemen bu cihazda duruyor. Kaydedilmesi için aynı hesapla yeniden giriş yap.', holdT: 'Son ilerlemen henüz kaydedilmedi', holdOff: 'Bağlantı yok ve son öğrendiklerin hesabına ulaşmadı. İnterneti aç, sonra yeniden dene.', holdErr: 'Bizde bir hata oldu ve son öğrendiklerin hesabına ulaşmadı. Bir dakika bekle, sonra yeniden dene.', holdTry: 'Kaydet ve çık', holdStay: 'Hesabımda kal', holdOr: 'Ya da şimdi çık', holdP: 'Kaydedilmeyenler bu cihazda kalır; buradan aynı hesapla giriş yapınca kaydederiz. Ondan önce bu cihazdaki verileri silersen kaybolur.', holdGo: 'Kaydetmeden çık', outLeft: 'Son ilerlemen yalnızca bu cihazda, hesabında değil. Kaydedilmesi için buradan aynı hesapla giriş yap. Ondan önce bu cihazdaki verileri silersen kaybolur.', endT: 'Artık hesabında değilsin', endP: 'İlerlemen hesabında ve bu cihazda kayıtlı. Kaydetmenin sürmesi için yeniden giriş yap.', endLeft: 'Son ilerlemen bu cihazda duruyor, ama henüz hesabına ulaşmadı. Kaydedilmesi için aynı hesapla yeniden giriş yap.', keptT: 'Bu cihazda başka bir hesabın ilerlemesi var', keptP: 'Onu ayrı tuttuk, seninkiyle karıştırmadık. Sahibi buradan kendi hesabıyla giriş yapınca geri gelir.', keptBtn: 'Bu ilerleme de benim', keptQ: 'Bu ilerleme senin mi?', keptW: 'Onu bu hesabına ekleriz ve sonra ayrılamaz. Başka birininse “İptal”e bas.', keptY: 'Evet, hesabıma ekle', full: 'Bu tarayıcıda diğer hesabın ilerlemesini ayrı tutacak yer yok. Hesabından çıkardık ve hiçbir şeyi değiştirmedik. Cihazda yer aç, sonra yeniden giriş yap.',
      close: 'Kapat', back: 'Geri', cancel: 'İptal', wait: 'Bir saniye…', go: 'Öğrenmeye devam et',
      soonT: 'Hesaplar yakında açılıyor', soonP: 'Google, Microsoft (Hotmail) hesabıyla veya e-postayla girişi hazırlıyoruz. Henüz açık değil; şimdilik e-postana ihtiyacımız yok.', soonQ: 'İstediğin gibi öğren. İlerlemen bu tarayıcıda saklanır.',
      startT: 'Giriş yap veya hesap aç', startP: 'İlerlemen hesabına kaydedilir ve onu bütün cihazlarında bulursun.', with: '@ ile devam et', email: 'E-posta ile devam et', or: 'veya',
      agree1: '', terms: 'Kullanım koşullarını', agree2: ' kabul ediyorum ve ', privacy: 'gizlilik sayfasını', agree3: ' okudum.', needTerms: 'Önce koşulları kabul ettiğini işaretle.',
      upT: 'E-posta ile yeni hesap', inT: 'E-posta ile giriş', mail: 'E-posta', pw: 'Parola', pwNew: 'Yeni parola', pwHint: 'En az 10 karakter. Kısa bir cümleyi hatırlamak daha kolaydır.', show: 'Parolayı göster', hide: 'Parolayı gizle', up: 'Hesap aç', in: 'Giriş yap', toIn: 'Hesabım var: giriş', toUp: 'Hesabım yok', forgot: 'Parolanı mı unuttun?',
      badMail: 'Geçerli bir e-posta yaz, örneğin name@example.com.', badPw: 'Parola kısa: en az 10 karakter.', noPw: 'Parolanı yaz.',
      codeT: 'Kodu yaz', codeUp: 'Bu e-posta bizde yeniyse ona bir kod gönderdik. E-postanı aç, sonra buraya dönüp kodu yaz.', codeRe: 'Bu e-postanın hesabı varsa içinde kod olan bir ileti alırsın. E-postanı aç, sonra buraya dönüp kodu yaz.', codeL: 'İletideki kod', codeOk: 'Onayla', badCode: 'Bütün rakamları iletideki gibi yaz, en az 6 rakam.', resend: 'Yeni kod gönder', resent: 'Yeni bir kod gönderdik. Yalnızca son kodu kullan.',
      forgotT: 'Parolanı mı unuttun?', forgotP: 'Kod göndermemiz için e-postanı yaz. Sonra yeni bir parola seçersin.', send: 'Kodu gönder', newT: 'Yeni bir parola seç', newOk: 'Parolayı kaydet', newDone: 'Yeni parolan kaydedildi. Bir dahaki sefere onu kullan.',
      termsT: 'Koşulları kabul et', termsP: 'Hesabın için kullanım koşullarını kabul etmen gerekir. Bundan önce ilerlemeni hesaba kaydetmeyiz.', accept: 'Devam et', out: 'Çıkış yap', outAll: 'Bütün cihazlardan çıkış yap',
     
      accT: 'Hesabım', ways: 'Giriş yolları', link: 'Bağla', unlink: 'Ayır', notLinked: 'Bağlı değil', only: 'Tek giriş yolu', unlinkT: 'Bu giriş yolu ayrılsın mı?', unlinkP: 'Artık bununla giriş yapamazsın. Diğer giriş yolların kalır.', unlinkY: 'Evet, ayır', unlinked: 'Giriş yolu ayrıldı. Artık kalan yollarla giriş yap.',
      syncH: 'İlerlemen', s_off: 'Eşitleme kapalı.', s_syncing: 'Kaydediliyor…', s_saved: 'Hesabında kayıtlı.', s_offline: 'Bağlantı yok. İlerlemen bu cihazda kayıtlı; bağlantı gelince yeniden deneriz.', s_error: 'Hesaba kaydedilemedi. İlerlemen bu cihazda kayıtlı. Yeniden denemek için “Şimdi kaydet”e bas.', s_newer: 'İlerlemen uygulamanın daha yeni bir sürümüyle kaydedilmiş. Güncellemek için sayfayı yenile.', s_terms: 'Eşitleme, koşulları kabul etmeni bekliyor.', syncNow: 'Şimdi kaydet', bring: 'Diğer cihazlarımdaki ilerlemeyi göster', choose: 'Şimdi seç',
      dataH: 'Verilerin', privacyBtn: 'Gizlilik tercihleri', exportB: 'Verilerimin kopyasını indir', exported: 'Kopya indirildi. Cihazındaki indirilenler klasöründe bulursun.', del: 'Hesabımı sil', delT: 'Hesabın kalıcı olarak silinsin mi?', delP: 'Hesap ve içindeki ilerleme sunucumuzdan silinir. Geri alınamaz. Bu tarayıcıdaki ilerleme, gizlilik sayfasından silene kadar kalır.', delY: 'Evet, hesabı sil', delDone: 'Hesabın silindi',
      resendIn: '@ saniye sonra yeni kod gönder', editMail: 'E-postayı değiştir', noMail: 'İleti gelmedi mi? İstenmeyen (spam) klasörüne bak. Bu e-postayla daha önce hesap açtıysan kod gelmez: onunla giriş yap.', noMailRe: 'İleti gelmedi mi? İstenmeyen (spam) klasörüne bak ve e-postayı doğru yazdığından emin ol.', otherWay: 'Diğer giriş yolları', confirmFirst: 'E-postan henüz onaylanmadı. Sana yeni bir kod gönderdik.', workT: 'Bir saniye…', workP: 'Hesabına giriyor ve ilerlemeni kaydediyoruz.', doneT: 'Tamam. Artık hesabındasın', doneP: 'İlerlemen hesabında kayıtlı. Başka bir telefonda aynı yolla giriş yap, onu orada bulursun.', doneOff: 'Hesabına girdin, ama kaydetme tamamlanmadı. İlerlemen bu cihazda duruyor. Öğrenmeye devam et; bağlantı gelince kaydederiz.', nWords: 'Öğrendiğin Hollandaca kelimeler', nDrive: 'Çalıştığın ehliyet soruları', outT: 'Hesabından çıktın', outP: 'İlerlemen hesabında ve bu cihazda duruyor. Cihaz başkasınınsa buradan sil:', wipe: 'Verilerimi bu cihazdan sil', again: 'Yeniden giriş yap', delP2: 'İlerlemen bu tarayıcıda duruyor ve öğrenmeye devam edebilirsin. Onu da silmek için:', wayHint: 'İkinci bir yol bağla; ilkini kaybedersen onunla girersin.', pwBtn: 'Yeni parola seç', e_mail: 'Bu e-posta kabul edilmedi. Yazımını kontrol et veya başka bir e-posta kullan.', e_mailrate: 'Şu anda bu e-postaya ileti gönderemiyoruz. Biraz bekle ya da başka bir giriş yolu seç.', e_other: 'Bu yolla giriş olmadı. Hesabın varsa ilk kullandığın yolla giriş yap, sonra bunu “Hesabım”dan bağla.', e_again: 'Oturumun sona erdi. Çıkıp yeniden giriş yap, sonra tekrar dene.',
      e_default: 'Bizde bir hata oldu. Bir dakika bekleyip yeniden dene.', e_net: 'İnternet bağlantısı yok. Hiçbir şey kaybolmadı: interneti aç, sonra düğmeye yeniden bas.', e_cred: 'E-posta veya parola yanlış. İkisini kontrol et ya da “Parolanı mı unuttun?”a bas.', e_rate: 'Çok fazla deneme. 5 dakika bekleyip yeniden dene.', e_weak: 'Bu parola zayıf veya bilinen bir parola. Başka bir tane seç.', e_same: 'Bu eski parolan. Başka bir tane seç.', e_code: 'Kod yanlış veya süresi dolmuş. Rakamları kontrol et ya da yeni kod iste. Yalnızca son gelen kod çalışır.', e_taken: 'Bu hesap burada başka bir kullanıcıya bağlı. Başka bir hesap seç ya da çıkış yapıp onunla gir.', e_cancel: 'Giriş tamamlanmadı. Yeniden denemek için düğmeye bas ya da başka bir yol seç.', e_prov: 'Bu yol şu anda kullanılamıyor. Başka bir yol seç.', e_last: 'Bu senin tek giriş yolun. Önce ikinci bir yol bağla, sonra bunu ayır.', e_exists: 'Bu e-postayla bir hesap var. “Hesabım var: giriş”e bas.'
    },
    nl: {
      s_unsaved: 'Je laatste voortgang staat nog niet in je account. We slaan die zo vanzelf op.', s_old: 'Je voortgang bij Rijbewijs komt uit een oude versie. Open het onderdeel Rijbewijs één keer, dan komt die in je account.', s_expired: 'Je bent te lang ingelogd geweest. Je laatste voortgang staat op dit apparaat. Log opnieuw in met hetzelfde account om die op te slaan.', holdT: 'Je laatste voortgang is nog niet opgeslagen', holdOff: 'Er is geen verbinding. Wat je het laatst hebt geleerd, staat nog niet in je account. Zet internet aan en probeer het opnieuw.', holdErr: 'Er ging bij ons iets mis. Wat je het laatst hebt geleerd, staat nog niet in je account. Wacht een minuut en probeer het opnieuw.', holdTry: 'Opslaan en uitloggen', holdStay: 'Ingelogd blijven', holdOr: 'Of log nu uit', holdP: 'Wat niet is opgeslagen, blijft op dit apparaat. We slaan het op als je hier weer inlogt met hetzelfde account. Wis je eerder de gegevens van dit apparaat, dan ben je het kwijt.', holdGo: 'Uitloggen zonder opslaan', outLeft: 'Je laatste voortgang staat alleen op dit apparaat, niet in je account. Log hier in met hetzelfde account om die op te slaan. Wis je eerder de gegevens van dit apparaat, dan ben je die kwijt.', endT: 'Je bent niet meer ingelogd', endP: 'Je voortgang staat in je account en op dit apparaat. Log opnieuw in, dan blijven we opslaan.', endLeft: 'Je laatste voortgang staat op dit apparaat, maar nog niet in je account. Log opnieuw in met hetzelfde account om die op te slaan.', keptT: 'Op dit apparaat staat voortgang van een ander account', keptP: 'Die houden we apart van jouw voortgang. Die komt terug als de ander hier met het eigen account inlogt.', keptBtn: 'Die voortgang is ook van mij', keptQ: 'Is deze voortgang van jou?', keptW: 'We voegen die toe aan dit account. Daarna kun je het niet meer scheiden. Is die van iemand anders, tik dan op ‘Annuleren’.', keptY: 'Ja, zet in mijn account', full: 'Er is in deze browser geen ruimte om de voortgang van het andere account apart te houden. We hebben je uitgelogd en niets veranderd. Maak ruimte vrij op je apparaat en log opnieuw in.',
      close: 'Sluiten', back: 'Terug', cancel: 'Annuleren', wait: 'Een moment…', go: 'Verder leren',
      soonT: 'Accounts gaan binnenkort open', soonP: 'We werken aan inloggen met Google, Microsoft (Hotmail) of e-mail. Dat is nog niet open en we hebben je e-mailadres nu niet nodig.', soonQ: 'Leer zoals je wilt. Je voortgang staat in deze browser.',
      startT: 'Log in of maak een account', startP: 'Je voortgang wordt bewaard in je account en je vindt die op al je apparaten.', with: 'Doorgaan met @', email: 'Doorgaan met e-mail', or: 'of',
      agree1: 'Ik ga akkoord met de ', terms: 'voorwaarden', agree2: ' en heb de ', privacy: 'privacypagina', agree3: ' gelezen.', needTerms: 'Vink eerst aan dat je akkoord gaat met de voorwaarden.',
      upT: 'Nieuw account met e-mail', inT: 'Inloggen met e-mail', mail: 'E-mailadres', pw: 'Wachtwoord', pwNew: 'Nieuw wachtwoord', pwHint: 'Minstens 10 tekens. Een korte zin onthoud je makkelijker.', show: 'Wachtwoord tonen', hide: 'Wachtwoord verbergen', up: 'Account maken', in: 'Inloggen', toIn: 'Ik heb een account: inloggen', toUp: 'Ik heb geen account', forgot: 'Wachtwoord vergeten?',
      badMail: 'Vul een geldig e-mailadres in, zoals name@example.com.', badPw: 'Het wachtwoord is te kort: minstens 10 tekens.', noPw: 'Vul je wachtwoord in.',
      codeT: 'Vul de code in', codeUp: 'Is dit adres nieuw bij ons, dan hebben we er een code naartoe gestuurd. Open je e-mail, kom terug en vul de code hier in.', codeRe: 'Hoort er een account bij dit adres, dan krijg je een bericht met een code. Open je e-mail, kom terug en vul de code hier in.', codeL: 'Code uit het bericht', codeOk: 'Bevestigen', badCode: 'Vul alle cijfers in zoals in het bericht, minstens 6.', resend: 'Stuur een nieuwe code', resent: 'We hebben een nieuwe code gestuurd. Gebruik alleen de laatste.',
      forgotT: 'Wachtwoord vergeten?', forgotP: 'Vul je e-mailadres in, dan sturen we een code. Daarna kies je een nieuw wachtwoord.', send: 'Stuur de code', newT: 'Kies een nieuw wachtwoord', newOk: 'Wachtwoord opslaan', newDone: 'Je nieuwe wachtwoord is opgeslagen. Gebruik het de volgende keer.',
      termsT: 'Ga akkoord met de voorwaarden', termsP: 'Voor je account is je akkoord met de voorwaarden nodig. Tot die tijd slaan we je voortgang niet op in het account.', accept: 'Verder', out: 'Uitloggen', outAll: 'Uitloggen op alle apparaten',
     
      accT: 'Mijn account', ways: 'Manieren om in te loggen', link: 'Koppelen', unlink: 'Ontkoppelen', notLinked: 'Niet gekoppeld', only: 'Enige manier om in te loggen', unlinkT: 'Deze manier ontkoppelen?', unlinkP: 'Je kunt er dan niet meer mee inloggen. Je andere manieren blijven.', unlinkY: 'Ja, ontkoppelen', unlinked: 'De koppeling is verwijderd. Log voortaan in op een van de andere manieren.',
      syncH: 'Je voortgang', s_off: 'Synchroniseren staat uit.', s_syncing: 'Wordt opgeslagen…', s_saved: 'Opgeslagen in je account.', s_offline: 'Geen verbinding. Je voortgang staat op dit apparaat; we proberen het opnieuw als er verbinding is.', s_error: 'Opslaan in het account is niet gelukt. Je voortgang staat op dit apparaat. Tik op ‘Nu opslaan’ om het opnieuw te proberen.', s_newer: 'Je voortgang is opgeslagen met een nieuwere versie van de app. Herlaad de pagina om bij te werken.', s_terms: 'Synchroniseren wacht op je akkoord met de voorwaarden.', syncNow: 'Nu opslaan', bring: 'Toon de voortgang van mijn andere apparaten', choose: 'Nu kiezen',
      dataH: 'Je gegevens', privacyBtn: 'Privacykeuzes', exportB: 'Download een kopie van mijn gegevens', exported: 'De kopie is gedownload. Je vindt die bij de downloads op je apparaat.', del: 'Mijn account verwijderen', delT: 'Je account definitief verwijderen?', delP: 'Het account en de voortgang daarin verdwijnen van onze server. Dit kan niet ongedaan worden gemaakt. De voortgang in deze browser blijft tot je die op de privacypagina wist.', delY: 'Ja, account verwijderen', delDone: 'Je account is verwijderd',
      resendIn: 'Nieuwe code sturen kan over @ s', editMail: 'E-mailadres wijzigen', noMail: 'Geen bericht gekregen? Kijk bij ongewenste e-mail (spam). Had je al een account met dit adres, dan komt er geen code: log ermee in.', noMailRe: 'Geen bericht gekregen? Kijk bij ongewenste e-mail (spam) en controleer of het adres klopt.', otherWay: 'Andere manieren om in te loggen', confirmFirst: 'Je e-mailadres is nog niet bevestigd. We hebben een nieuwe code gestuurd.', workT: 'Een moment…', workP: 'We openen je account en bewaren je voortgang.', doneT: 'Klaar. Je bent ingelogd', doneP: 'Je voortgang staat in je account. Log op een andere telefoon op dezelfde manier in, dan vind je die daar.', doneOff: 'Je bent ingelogd, maar het opslaan is niet afgerond. Je voortgang staat op dit apparaat. Leer gewoon verder; we slaan die op als er weer verbinding is.', nWords: 'Nederlandse woorden geleerd', nDrive: 'Rijbewijsvragen geoefend', outT: 'Je bent uitgelogd', outP: 'Je voortgang blijft in je account en ook op dit apparaat. Is het apparaat van iemand anders, wis die dan hier:', wipe: 'Mijn gegevens van dit apparaat wissen', again: 'Opnieuw inloggen', delP2: 'Je voortgang staat nog in deze browser en je kunt gewoon verder leren. Ook die wissen:', wayHint: 'Koppel een tweede manier, dan kun je er altijd in als de eerste wegvalt.', pwBtn: 'Nieuw wachtwoord kiezen', e_mail: 'Dit e-mailadres wordt niet geaccepteerd. Controleer het of gebruik een ander adres.', e_mailrate: 'We kunnen nu geen bericht naar dit adres sturen. Wacht even, of kies een andere manier om in te loggen.', e_other: 'Inloggen op deze manier is niet gelukt. Heb je al een account, log dan in zoals de eerste keer en koppel deze manier daarna bij ‘Mijn account’.', e_again: 'Je sessie is verlopen. Log uit en weer in, en probeer het dan opnieuw.',
      e_default: 'Er ging bij ons iets mis. Wacht een minuut en probeer het opnieuw.', e_net: 'Geen internetverbinding. Er is niets verloren: zet internet aan en tik nog een keer op de knop.', e_cred: 'E-mailadres of wachtwoord klopt niet. Controleer ze, of tik op ‘Wachtwoord vergeten?’.', e_rate: 'Te veel pogingen. Wacht 5 minuten en probeer het opnieuw.', e_weak: 'Dit wachtwoord is zwak of bekend. Kies een ander.', e_same: 'Dit is je oude wachtwoord. Kies een ander.', e_code: 'De code klopt niet of is verlopen. Controleer de cijfers of vraag een nieuwe aan. Alleen de laatste code werkt.', e_taken: 'Dit account hoort hier al bij een andere gebruiker. Kies een ander account, of log uit en log daarmee in.', e_cancel: 'Het inloggen is niet afgerond. Tik op de knop om het opnieuw te proberen, of kies een andere manier.', e_prov: 'Deze manier werkt nu niet. Kies een andere manier.', e_last: 'Dit is je enige manier om in te loggen. Koppel eerst een tweede en ontkoppel dan deze.', e_exists: 'Er is al een account met dit adres. Tik op ‘Ik heb een account: inloggen’.'
    }
  };
  function lang() { var l = (document.documentElement.lang || 'ar').slice(0, 2); return has(STR, l) ? l : 'ar'; }
  function S() { return STR[lang()]; }
  function offline(e) { return navigator.onLine === false || !!e && (e.name === 'AuthRetryableFetchError' || e.status === 0 || /fetch|network/i.test(String(e.message || ''))); }
  var ERR = { invalid_credentials: 'cred', over_request_rate_limit: 'rate', over_email_send_rate_limit: 'mailrate', email_address_not_authorized: 'mailrate', email_address_invalid: 'mail', weak_password: 'weak', same_password: 'same', otp_expired: 'code',
    identity_already_exists: 'taken', access_denied: 'cancel', bad_oauth_state: 'cancel', bad_oauth_callback: 'cancel', flow_state_not_found: 'cancel', flow_state_expired: 'cancel', bad_code_verifier: 'cancel',
    provider_disabled: 'prov', email_provider_disabled: 'prov', oauth_provider_not_supported: 'prov', manual_linking_disabled: 'prov', signup_disabled: 'prov', server_error: 'other', unexpected_failure: 'other', temporarily_unavailable: 'other', provider_email_needs_verification: 'other',
    single_identity_not_deletable: 'last', email_exists: 'exists', user_already_exists: 'exists', session_not_found: 'again', session_expired: 'again', bad_jwt: 'again', no_authorization: 'again', user_not_found: 'again', reauthentication_needed: 'again' };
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
  var NAME = { google: 'Google', apple: 'Apple', azure: 'Microsoft (Hotmail)' };
  var FORMS = ['start', 'up', 'in', 'code', 'forgot'];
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
      mine.addEventListener('click', function (e) { if (e.target === mine && ['soon', 'start', 'account', 'done', 'gone'].indexOf(onView) >= 0) shut(); });   // a slip of the finger must not empty a form
      mine.addEventListener('close', function () { mine.remove(); if (dlg === mine) { var v = onView; dlg = msgEl = null; onView = ''; closed(v); } });
      mine.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); });
    }
    onView = name; dlg.lang = lang(); dlg.dir = lang() === 'ar' ? 'rtl' : 'ltr';
    h.id = 'ma-t'; h.tabIndex = -1; x.className = 'ma-x'; x.setAttribute('aria-label', S().close);
    x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/></svg>';
    msgEl = el('p', 'ma-msg'); msgEl.setAttribute('role', 'status');
    dlg.replaceChildren(h, x); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; h.focus(); return dlg;
  }
  function closed(v) { if (v === 'new' && recovering) { recovering = false; if (user && !ready) begin(); } }   // no new password chosen: still signed in
  function shut() { var d = dlg, v = onView; if (!d) return; dlg = msgEl = null; onView = ''; d.close(); d.remove(); closed(v); }   // at once: the close event comes later, when a new view may be open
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
  /* the statistics question is separate, optional and never ticked for the learner; it exists only while statistics are switched on */
  function statsBox(on) { var q = window.MTConsent.ask ? window.MTConsent.ask() : null; if (q && on) q.input.checked = true; return q; }
  function agree(box, stats) { if (box) window.MTConsent.acceptTerms(); if (stats) window.MTConsent.setAnalytics(stats.input.checked); }
  function startView(error) {
    if (!providers.length && !byMail) return soonView();
    var s = S(), d = view('start', s.startT), box = window.MTConsent.termsAccepted() ? null : termsBox(), stats = statsBox(), list = el('div', 'ma-prov');
    d.appendChild(el('p', 'ma-lead', s.startP)); if (box) d.appendChild(box); if (stats) d.appendChild(stats);
    d.appendChild(msgEl);
    providers.forEach(function (p) {
      var b = btn('ma-p', '', async function () {
        if (box && !box.ok()) return;
        if (navigator.onLine === false) return say(s.e_net, 'bad');               // or the browser would leave for its own error page
        agree(box, stats); leave('in', justAgreed());
        var r = await busy(b, function () { return sb.auth.signInWithOAuth({ provider: p, options: oauth(p) }); });
        if (r.error) takeReturn();
      });
      b.dataset.p = p; b.innerHTML = LOGO[p]; b.appendChild(el('span', '', s.with.replace('@', NAME[p]))); list.appendChild(b);
    });
    if (providers.length) d.append(list);
    if (providers.length && byMail) d.append(el('p', 'ma-or', s.or));
    if (byMail) d.append(row(btn('ma-out ma-wide', s.email, function () { emailView('up', '', !!box && box.input.checked, !!stats && stats.input.checked); }), btn('ma-text', s.toIn, function () { emailView('in'); })));
    if (error) say(errText(error), 'bad');
  }
  function oauth(p) { var o = { redirectTo: redirectTo() }; if (p === 'azure') o.scopes = 'email'; if (p === 'google') o.queryParams = { prompt: 'select_account' }; return o; }

  function emailView(mode, mail, agreed, counted) {
    var s = S(), up = mode === 'up', d = view(mode, up ? s.upT : s.inT), m = field('mail', s.mail, 'email', up ? 'email' : 'username'), p = field('pw', s.pw, 'password', up ? 'new-password' : 'current-password'), box = up && !justAgreed() ? termsBox() : null, stats = up ? statsBox(counted) : null;
    if (box && agreed) box.input.checked = true;                                  // ticked by the learner one step earlier
    m.input.value = mail || '';
    var f = form(up ? s.up : s.in, async function (b) {
      var v = m.input.value.trim(), pw = p.input.value;
      if (!mailOk(v)) return say(s.badMail, 'bad', m.input);
      if (up ? pw.length < MIN_PW : !pw) return say(up ? s.badPw : s.noPw, 'bad', p.input);
      if (box && !box.ok()) return;
      if (up) agree(box, stats);
      flowTerms = up; justIn = true;
      var r = await busy(b, async function () {
        return up ? sb.auth.signUp({ email: v, password: pw, options: await withCaptcha({ emailRedirectTo: redirectTo() }) }) : sb.auth.signInWithPassword({ email: v, password: pw, options: await withCaptcha({}) });
      });
      if (r.error) {
        flowTerms = justIn = false;
        if (up && r.error.code === 'over_email_send_rate_limit' && justSent(v, 'email')) return codeView(v, 'email', sent.t);   // the code is on its way already
        if (r.error.code !== 'email_not_confirmed') return;
        var q = justSent(v, 'email') ? {} : await busy(b, async function () { return sb.auth.resend({ type: 'signup', email: v, options: await withCaptcha({ emailRedirectTo: redirectTo() }) }); });
        if (!q.error) { codeView(v, 'email', justSent(v, 'email') ? sent.t : 0); say(s.confirmFirst); }
        return;
      }
      if (r.data && r.data.session) finished(); else codeView(v, 'email');
    });
    f.append(m, p); if (box) f.appendChild(box); if (stats) f.appendChild(stats); f.append(msgEl, row(f.go)); d.appendChild(f);
    var more = row(btn('ma-text', up ? s.toIn : s.toUp, function () { emailView(up ? 'in' : 'up', m.input.value); }));
    if (!up) more.appendChild(btn('ma-text', s.forgot, function () { forgotView(m.input.value); }));
    more.appendChild(btn('ma-text', s.back, function () { startView(); })); d.appendChild(more);
  }
  /* after a sign-in: "one moment" until begin() has saved the progress; it may already have opened another view (terms, other person's progress) */
  function finished() {
    dropCode(); if (FORMS.indexOf(onView) < 0) return;
    if (ready) { justIn = false; return doneView(); }
    workView();
  }
  function workView() { view('work', S().workT).append(el('p', 'ma-lead', S().workP)); }
  function doneView() {
    var s = S(), d = view('done', s.doneT), w = Object.keys((readLocal('lang') || { w: {} }).w).length, q = Object.keys((readLocal('drive') || { seen: {} }).seen).length;
    var list = el('ul', 'ma-list'), line = function (t, n) { var li = el('li'); li.append(el('span', '', t), el('b', '', String(n))); list.appendChild(li); };
    if (w) line(s.nWords, w); if (q) line(s.nDrive, q);
    d.append(ltr(el('p', 'ma-line', user && user.email || '')), msgEl, el('p', 'ma-lead ma-gap', status.state === 'saved' ? s.doneP : ['newer', 'old', 'expired'].indexOf(status.state) >= 0 ? s['s_' + status.state] : s.doneOff)); if (w || q) d.appendChild(list);
    d.append(row(btn('ma-main', s.go, shut), btn('', s.accT, function () { accountView(); }))); keptBox(d);
    if (note) { say(note, 'ok'); note = ''; }
  }

  /* a code typed in the app works everywhere; a link would open in the mail app's own browser, without this sign-in.
     at = when the code was sent (0 = now) */
  function codeView(mail, type, at) {
    var s = S(), rec = type === 'recovery', d = view('code', s.codeT), c = field('code', s.codeL, 'text', 'one-time-code');
    keepCode(mail, type, at || Date.now());
    c.input.inputMode = 'numeric'; c.input.maxLength = 12; c.input.classList.add('ma-code');
    var f = form(s.codeOk, async function (b) {
      var v = c.input.value.replace(/[٠-٩]/g, function (x) { return x.charCodeAt(0) - 1632; }).replace(/[\s-]/g, '');
      if (!/^\d{6,10}$/.test(v)) return say(s.badCode, 'bad', c.input);
      if (rec) recovering = true;
      justIn = true; flowTerms = !rec && justAgreed();
      var r = await busy(b, function () { return sb.auth.verifyOtp({ email: mail, token: v, type: type }); });
      if (r.error) { justIn = flowTerms = false; if (rec) recovering = false; if (r.error.code === 'otp_expired') { c.input.setAttribute('aria-invalid', 'true'); c.input.select(); } return; }
      dropCode(); if (rec) newView(); else finished();
    });
    var again = btn('ma-text ma-again', s.resend, async function (b) {
      var r = await busy(b, async function () { return rec ? sb.auth.resetPasswordForEmail(mail, await withCaptcha({ redirectTo: redirectTo() })) : sb.auth.resend({ type: 'signup', email: mail, options: await withCaptcha({ emailRedirectTo: redirectTo() }) }); });
      if (!r.error) say(s.resent, 'ok');
      if (!r.error || r.error.code === 'over_email_send_rate_limit') { keepCode(mail, type, Date.now()); tick(); }
    }), timer = 0;
    function tick() {
      clearTimeout(timer); if (!again.isConnected) return;
      var left = Math.ceil((sent.t + WAIT * 1000 - Date.now()) / 1000);
      if (left > 0) { again.setAttribute('aria-disabled', 'true'); again.textContent = s.resendIn.replace('@', left); timer = setTimeout(tick, 1000); }
      else { again.removeAttribute('aria-disabled'); again.textContent = s.resend; }
    }
    f.append(c, msgEl, row(f.go));
    d.append(el('p', 'ma-lead', rec ? s.codeRe : s.codeUp), ltr(el('p', 'ma-line', mail)), f,
      row(again, btn('ma-text', s.editMail, function () { dropCode(); if (rec) forgotView(mail); else emailView('up', mail); })), el('p', 'ma-small ma-gap', rec ? s.noMailRe : s.noMail));
    if (!rec) d.appendChild(row(btn('ma-text', s.toIn, function () { dropCode(); emailView('in', mail); }), providers.length ? btn('ma-text', s.otherWay, function () { dropCode(); startView(); }) : ''));
    tick(); c.input.focus();
  }
  function forgotView(mail) {
    var s = S(), d = view('forgot', user ? s.pwBtn : s.forgotT), m = field('mail', s.mail, 'email', 'username'); m.input.value = mail || ''; m.input.readOnly = !!user;
    var f = form(s.send, async function (b) {
      var v = m.input.value.trim(); if (!mailOk(v)) return say(s.badMail, 'bad', m.input);
      if (justSent(v, 'recovery')) return codeView(v, 'recovery', sent.t);
      var r = await busy(b, async function () { return sb.auth.resetPasswordForEmail(v, await withCaptcha({ redirectTo: redirectTo() })); });
      if (!r.error) codeView(v, 'recovery');                                      // the same answer whether the address exists or not
    });
    f.append(m, msgEl, row(f.go)); d.append(el('p', 'ma-lead', s.forgotP), f, row(btn('ma-text', s.back, function () { if (user) accountView(); else emailView('in', m.input.value); })));
  }
  function newView() {
    var s = S(), d = view('new', s.newT), p = field('np', s.pwNew, 'password', 'new-password');
    var f = form(s.newOk, async function (b) {
      if (p.input.value.length < MIN_PW) return say(s.badPw, 'bad', p.input);
      var r = await busy(b, function () { return sb.auth.updateUser({ password: p.input.value }); });
      if (r.error) return;
      recovering = false;
      if (ready) { justIn = false; return accountView(s.newDone); }
      note = s.newDone; justIn = true; workView(); begin();
    });
    f.append(p, msgEl, row(f.go)); d.appendChild(f);
  }
  function termsView() {
    var s = S(), d = view('terms', s.termsT), box = termsBox(), stats = statsBox();
    d.append(el('p', 'ma-lead', s.termsP), box, stats || '', msgEl, row(btn('ma-main', s.accept, async function (b) {
      if (!box.ok()) return; agree(box, stats);
      var r = await busy(b, async function () { return await recordTerms() ? {} : { error: status.state === 'offline' ? { status: 0, message: 'network' } : 'x' }; });
      if (!r.error) { justIn = true; workView(); begin(); }
    }), btn('', s.out, function (b) { signOut(b, 'local'); })));
  }
  /* says that another account's progress is kept apart; someone with two accounts can add it to this one */
  function keptBox(d) {
    var s = S(), id = keptOther(); if (!id) return;
    d.append(el('h3', '', s.keptT), el('p', 'ma-small', s.keptP), row(btn('ma-text', s.keptBtn, function () {
      confirmView(s.keptQ, s.keptW, s.keptY, function () { addKept(id); }, function () { accountView(); });
    })));
  }
  async function noRoom() { await out('local'); view('gone', S().keptT).append(el('p', 'ma-lead', S().full), row(btn('ma-main', S().go, shut))); }

  /* ================= signing out ================= */
  /* 'local': the client forgets the session first and tells the server afterwards, so an error or a slow answer after that changes nothing here.
     'global': an error means that the person is still signed in. */
  async function out(scope) {
    leaving = true;
    try {
      var gone = new Promise(function (ok) { onOut = ok; }), r = await Promise.race([gone, sb.auth.signOut({ scope: scope }).catch(function (e) { return { error: e || 'x' }; })]);
      return user ? r && r.error ? r : { error: 'x' } : {};
    } finally { leaving = false; onOut = null; }
  }
  async function allSaved() {
    var uid = user.id; if (!ready) await begin();
    for (var i = 0; i < 3 && user && user.id === uid && ready; i++) { if (!dirty().length) return true; if (!await sync() || status.state === 'old') break; }
    return !!user && user.id === uid && ready && !dirty().length;
  }
  /* Never leaves with unsaved progress without saying so. leave = the learner chose to: it stays in this browser under this account (mt-sync) */
  async function signOut(b, scope, leaveIt, then) {
    if (!user) return endedView();
    var name = onView, uid = user.id, left = false, r = await busy(b, async function () {
      if (status.state === 'terms') left = SECTIONS.some(function (sec) { var l = readLocal(sec); return !l || filled(sec, l); });
      else if (leaveIt) { left = !ready || dirty().length > 0; if (!meta().uid) saveMeta(fresh(uid)); }
      else if (!await allSaved()) return { stop: true };
      return out(scope);
    });
    if (r.stop) { if (user && onView === name) holdView(scope); return; }
    if (r.error) return;
    if (then) return then();
    var s = S();
    view('gone', s.outT).append(el('p', 'ma-lead', left ? s.outLeft : s.outP), wipeLink(), row(btn('ma-main', left ? s.again : s.go, left ? function () { startView(); } : shut), left ? btn('', s.go, shut) : btn('', s.again, function () { startView(); })));
  }
  function signInAgain(b) { signOut(b, 'local', true, function () { startView(); }); }
  function holdView(scope) {
    var s = S(), st = status.state, d = view('hold', s.holdT), off = navigator.onLine === false || st === 'offline';
    d.append(el('p', 'ma-lead', st === 'newer' || st === 'old' || st === 'expired' ? s['s_' + st] : off ? s.holdOff : s.holdErr), msgEl,
      row(st === 'expired' ? btn('ma-main', s.again, signInAgain) : btn('ma-main', s.holdTry, function (b) { signOut(b, scope); }), btn('', s.holdStay, function () { accountView(); })),
      el('h3', '', s.holdOr), el('p', 'ma-small', s.holdP), row(btn('ma-out', s.holdGo, function (b) { signOut(b, scope, true); })));
  }
  /* the session ended without the learner asking for it (expired, or signed out in another tab) */
  function endedView() {
    var s = S(), left = ended === 'left'; ended = '';
    view('gone', s.endT).append(el('p', 'ma-lead', left ? s.endLeft : s.endP), row(btn('ma-main', s.again, function () { startView(); }), btn('', s.go, shut)));
  }
  function wipeLink() { var p = el('p', 'ma-gap'); p.appendChild(page('privacy.html', S().wipe)); return p; }
  function confirmView(title, text, yes, fn, back) {
    var s = S(), d = view('confirm', title), no = btn('', s.cancel, back);
    d.append(el('p', 'ma-lead', text), msgEl, row(btn('ma-bad', yes, fn), no)); no.focus();
  }
  function accountView(text, bad) {
    if (!user) return startView();
    var s = S(), d = view('account', s.accT), ways = el('ul', 'ma-list'), st = el('p', 'ma-line'), act = row();
    d.append(ltr(el('p', 'ma-lead', user.email || '')), msgEl); if (text) say(text, bad ? 'bad' : 'ok');
    painter = function () {
      if (!st.isConnected) return;
      st.textContent = s['s_' + status.state] || ''; act.replaceChildren();
      if (status.state === 'terms') { act.appendChild(btn('ma-main', s.choose, termsView)); return; }
      if (status.state === 'expired') { act.appendChild(btn('ma-main', s.again, signInAgain)); return; }
      if (waiting()) act.appendChild(btn('ma-main', s.bring, apply));
      if (status.state !== 'syncing') act.appendChild(btn('ma-out', s.syncNow, function () { if (ready) sync(); else begin(); }));
    };
    st.setAttribute('role', 'status'); d.append(el('h3', '', s.syncH), st, act); if (ready && status.state === 'saved' && dirty(true).length) setStatus(navigator.onLine === false ? 'offline' : 'unsaved'); painter(); keptBox(d);
    /* ways to sign in */
    var more = el('div'); d.append(el('h3', '', s.ways), ways, more);
    sb.auth.getUserIdentities().then(function (r) {
      if (!ways.isConnected) return;
      if (r.error) return say(errText(r.error), 'bad');
      var ids = r.data && Array.isArray(r.data.identities) ? r.data.identities : [];
      ['google', 'azure', 'apple', 'email'].forEach(function (p) {
        var id = ids.filter(function (x) { return x.provider === p; })[0]; if (!id && providers.indexOf(p) < 0) return;
        var li = el('li'), who = el('span', 'ma-who'), logo = el('span', 'ma-logo'), t = el('span'), mail = id && id.identity_data && typeof id.identity_data.email === 'string' ? id.identity_data.email : '';
        logo.innerHTML = LOGO[p]; t.append(el('b', '', NAME[p] || s.mail), id ? ltr(el('small', '', mail)) : el('small', '', s.notLinked));
        who.append(logo, t); li.appendChild(who);
        if (!id) li.appendChild(named(btn('', s.link, async function (b) {
          if (navigator.onLine === false) return say(s.e_net, 'bad');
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
      if (ids.length < 2 && providers.some(function (p) { return !ids.some(function (x) { return x.provider === p; }); })) more.appendChild(el('p', 'ma-small ma-gap', s.wayHint));
      if (byMail && user && user.email) more.appendChild(row(btn('ma-text', s.pwBtn, function () { forgotView(user.email); })));   // also gives a Google account a password
    }, function (e) { if (ways.isConnected) say(errText(e), 'bad'); });
    /* data */
    d.append(el('h3', '', s.dataH), row(btn('ma-out', s.exportB, exportData), btn('ma-out', s.privacyBtn, function () { shut(); window.MTConsent.open(); })),
      row(btn('ma-out', s.out, function (b) { signOut(b, 'local'); }), btn('', s.outAll, function (b) { signOut(b, 'global'); })),
      row(btn('ma-bad', s.del, function () {
        confirmView(s.delT, s.delP, s.delY, async function (b) {
          var r = await busy(b, function () { return sb.rpc('delete_my_account'); }); if (r.error) return;
          ready = false; saveMeta(fresh('')); pending = {}; await out('local');
          view('gone', s.delDone).append(el('p', 'ma-lead', s.delP2), wipeLink(), row(btn('ma-main', s.go, shut)));
        }, function () { accountView(); });
      })));
  }
  function named(b, verb, p) { b.setAttribute('aria-label', verb + ' ' + NAME[p]); return b; }
  async function exportData(b) {
    var ids, r = await busy(b, async function () { await sync(); ids = await sb.auth.getUserIdentities(); return ids.error ? ids : sb.rpc('export_my_data'); }); if (r.error) return;
    var out = { app: 'madrasat-altariq', kind: 'account-export', exported: new Date().toISOString(), account: r.data, this_browser: {} };
    out.sign_in = (ids.data && ids.data.identities || []).map(function (x) { var i = x.identity_data || {}; return { provider: x.provider, email: i.email || null, name: i.full_name || i.name || null, picture: i.avatar_url || i.picture || null, created_at: x.created_at || null }; });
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
    byMail = Array.isArray(o.providers) && o.providers.indexOf('email') >= 0;
    providers = ['google', 'azure', 'apple'].filter(function (p) { return Array.isArray(o.providers) && o.providers.indexOf(p) >= 0; });
    var bad = urlError(), C = window.MTConsent;
    ['pointerdown', 'keydown'].forEach(function (t) { window.addEventListener(t, function () { touched = true; }, { once: true, capture: true }); });
    listeners.push(function () {
      C.connect(user && ready ? function (name) { sb.from('analytics_events').insert({ name: name }).then(function () {}, function () {}); } : null);
      if (painter) painter();
    });
    /* no awaits on the client inside this callback: it holds the client's lock */
    sb.auth.onAuthStateChange(function (event, session) {
      var was = user && user.id; user = session && session.user || null; settled = true;
      if (event === 'SIGNED_OUT') { C.forget(); agreedBy = ''; }                                    // the next person on this device chooses for themselves
      if (event === 'PASSWORD_RECOVERY' && (recovering || document.visibilityState === 'visible')) { if (!recovering) { recovering = true; setTimeout(newView, 0); } return emit(); }   // in a hidden tab it is an ordinary sign-in
      if (!user) {
        if (was && !leaving) { ended = !ready || dirty().length ? 'left' : 'saved'; if (dlg) setTimeout(function () { if (!user && ended) endedView(); }, 0); }
        gate++; ready = recovering = false; pending = {}; sealed = {}; setStatus('off'); if (onOut) onOut(); return;
      }
      ended = '';
      if (user.id !== was) { ready = false; pending = {}; sealed = {}; fails = nextTry = 0; emit(); if (!recovering) setTimeout(begin, 0); } else emit();
    });
    C.onChange(function (rec) {                                                   // a changed analytics choice is stored in the account too
      var a = rec.analytics, k = a ? a.v + a.granted : ''; if (!user || !ready || !a || k === lastChoice) return; lastChoice = k;
      sb.from('consents').insert({ type: 'analytics', version: a.v, granted: a.granted }).then(function (r) { if (r.error) lastChoice = ''; }, function () { lastChoice = ''; });
    });
    document.addEventListener('visibilitychange', function () { var d; if (document.visibilityState === 'hidden' && user && ready && (d = dirty(true)).length) sync(false, d); });
    window.addEventListener('online', function () { fails = nextTry = 0; if (user && !ready) begin(); else sync(); });
    setInterval(function () { if (document.visibilityState === 'visible' && status.state !== 'offline' && status.state !== 'error') sync(true); }, 3e5);
    setInterval(tick, 2000);
    window.addEventListener('storage', function (e) { if ((e.key === META_KEY || e.key === null) && !moved() && dropStale()) { emit(); sync(); } });   // reset in another tab
    window.addEventListener('pageshow', function (e) { if (e.persisted && moved()) return; if (e.persisted && onView === 'start' && takeReturn().view) say(S().e_cancel, 'bad'); });   // "back" on the provider's page
    if (!bad) sb.auth.getSession().then(cameBack, cameBack);
    else {
      var back = takeReturn(), show = function () { if (back.view === 'account' && user) accountView(errText(bad), true); else if (!user) startView(bad); };
      sb.auth.getSession().then(show, show);
    }
  }
  /* no session: did they come back from a provider without finishing, or reload while a code was on its way? */
  function cameBack(r) {
    if (r && r.data && r.data.session) return;
    var b = takeReturn(), u = new URL(location.href), k = keptCode();
    if (b.view && u.searchParams.has('code')) { u.searchParams.delete('code'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }
    if (dlg) return;
    if (b.view && Date.now() - b.t < 9e5) startView(offline() ? { status: 0 } : 'access_denied');
    else if (k && byMail && Date.now() - k.t < 9e5) codeView(k.m, k.k, k.t);
  }
  window.MTAuth = {
    clientOptions: { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } },
    init: init, configured: configured, user: function () { return user; }, status: function () { return Object.assign({ waiting: waiting() }, status); },
    open: function () { if (!configured()) soonView(); else if (user) accountView(); else if (ended) endedView(); else { var k = keptCode(); if (k && byMail) codeView(k.m, k.k, k.t); else startView(); } },
    settled: function () { return settled; },
    onChange: function (f) { listeners.push(f); }, syncNow: function () { return sync(); }, resetProgress: resetProgress, progress: { clean: clean, merge: merge }
  };
})();
