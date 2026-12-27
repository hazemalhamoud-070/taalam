/* Checks every playing scene (js/data/sims.js) against its question. Run after any change to sims.js, sim.js or scenes.js:  node madrasa/tools/sim-check.mjs
   1 every labelled road user is there and named or moving   2 the order = the right answer, where that names an order or who goes first/last
   3 the order = the priority rules, worked out again here (blue light, lines, tram, straight on before left, from the right)
   4 nobody touches anybody, at any moment   5 right-hand side of the road, no driving off the road   6 no solid line crossed, no zebra ignored
   7 the drawn arrow = the movement   8 captions exist in ar, tr, nl, are short, and stay long enough to read   9 the wrong choice stops before anyone is hit
   10 on the screen the first one passes the crossing point first */
import { Q } from '../js/data/index.js';
import { TOPICS } from '../js/data/topics.js';
import { SIMS, CAP } from '../js/data/sims.js';
import { FACTS } from './sim-facts.mjs';
import { build, at, box, hit, MOTOR } from '../js/sim.js';
let bad = 0, n = 0; const say = (id, m) => { bad++; console.log(id + ': ' + m); };
const QM = new Map(Q.map(q => [q.id, q]));
const LAB = { ar: 'أنت', tr: 'Siz', nl: 'Jij' };
/* who goes, read from the Dutch answer */
const who = s => [...s.matchAll(/\b([AB])\b|\b(jij|jou|ik|mij)\b|\btram\b(?!\s+[AB]\b)|\bfietser\b(?!\s+[AB]\b)/gi)].map(m => m[1] ? m[1].toUpperCase() : m[2] ? 'me' : m[0].toLowerCase());
function answerOrder(id, q, d) {
  const nl = q.L.nl, a = nl[1][q.a], ques = nl[0].split(/(?<=[.?!])\s/).pop();
  const kind = { bike: 'fietser', tram: 'tram' }, lab = x => { if (x !== 'fietser' && x !== 'tram') return x; let n = 0, r; for (const v of q.img.v) { const l = v[2] || '_' + (++n); if (!r && kind[v[0]] === x) r = l; } return r; };
  const l = who(a).map(lab);
  if (/volgorde/i.test(nl[0]) && l.length > 1) return l.join() === d.o.flat().join() ? 1 : say(id, `order ${d.o} but the answer is "${a}"`);
  if (/als laatste/i.test(ques) && l.length) return l[0] === d.o.flat().pop() ? 1 : say(id, `last ${d.o} but the answer is "${a}"`);
  if (/(eerst|gaat voor|voorrang)/i.test(ques) && l.length === 1 && !/verleen je|wat betekent/i.test(ques)) return l[0] === d.o.flat()[0] ? 1 : say(id, `first ${d.o} but the answer is "${a}"`);
  return 0;
}
/* priority between two whose ways cross: true = a before b */
const K = { S: 0, W: 1, N: 2, E: 3 };
function before(spec, a, b) {
  const prio = (spec.sg || []).some(g => /^B[13]$/.test(g[0])); /* your road has priority */ const has = (x, k) => (spec.m || []).some(m => m[0] === k && m[1] === x.dir), low = x => x.dir === 'S' && (spec.sg || []).some(g => /^(B6|STOP)$/.test(g[0]) && g[1] > 184 && g[2] > 134) || has(x, 'shark') || has(x, 'stop') || has(x, 'uitrit') || ((spec.dirt || '').includes(x.dir) && spec.dirt.length < 4) || prio && /[WE]/.test(x.dir);
  const dir = x => x.dir !== 'A' ? x.dir : { 0: 'S', 90: 'W', 180: 'N', 270: 'E' }[(((x.r || 0) % 360) + 360) % 360] || 'A', walk = x => /ped|walkb|wheel/.test(x.type);
  const siren = x => x.type === 'amb' || x.type === 'police';
  if (siren(a) !== siren(b)) return siren(a);
  if (spec.k === 'o' && !walk(a) && !walk(b)) { const p = a.dir === 'A' ? a : b, o = p === a ? b : a; /* p is on the roundabout, or on the cycle path around it */
    return low(o) || a.dir === 'A' && p.type === 'bike' || (spec.m || []).some(m => m[0] === 'shark') ? p === a : p !== a; }
  if (walk(a) !== walk(b)) { const p = walk(a) ? a : b, o = p === a ? b : a, z = (spec.m || []).some(m => m[0] === 'zebra');
    return z || p.type === 'wheel' || p.cane || has(o, 'uitrit') || o.turn !== 's' ? p === a : p !== a; }
  if (low(a) !== low(b)) return low(b);
  if ((a.type === 'tram') !== (b.type === 'tram')) return a.type === 'tram';
  const d = (K[dir(b)] - K[dir(a)] + 4) % 4; if (d === 0) return (a.turn || 's') === 's' && b.turn !== 's' ? true : b.turn === 's' && a.turn !== 's' ? false : a.dir === 'A'; /* 1: b comes from the left of a; 3: from the right; 2: opposite */
  if (d === 2) return a.turn === 'l' && b.turn !== 'l' ? false : b.turn === 'l' && a.turn !== 'l' ? true : a.turn !== 'l';
  return d === 1;
}
const ROAD = { r: [118, 182], r2: [105, 195], h: [86, 213] };
/* on the other half only next to or around somebody it passes */
const passes = (m, a, t) => { const p = a.f(t); return m.A.some(b => b !== a && [-1.6, -.8, 0, .8, 1.6].some(d => { const o = b.f(Math.max(0, t + d)), q = a.f(Math.max(0, t + d)); return Math.abs(o[1] - q[1]) < 62 && o[0] > p[0] + 8; })); };
function world(id, spec, m, alt) { const d = SIMS[id];
  const T = Math.round(m.dur / .05), tag = id + (alt === undefined ? '' : ' (wrong choice ' + alt + ')');
  for (let i = 0; i <= T; i++) { const t = i * .05, U = at(m, t);
    for (let a = 0; a < m.A.length; a++) for (let b = a + 1; b < m.A.length; b++) if ([a, b].every(k => U[k].x > -8 && U[k].x < 308 && U[k].y > -8 && U[k].y < 208) && hit(box(m.A[a], U[a].x, U[a].y, U[a].r, -.6), box(m.A[b], U[b].x, U[b].y, U[b].r, -.6))) return say(tag, `${m.A[a].name} touches ${m.A[b].name} at ${t.toFixed(2)} s`);
  }
  for (const a of m.A) { if (a.still || !MOTOR.has(a.type) || (d.off || []).includes(a.name)) continue; const k = m.A.indexOf(a); let side = 0, off = 0;
    for (let i = 0; i <= T; i++) { const t = i * .05, p = at(m, t)[k]; if (p.x < 0 || p.x > 300 || p.y < 0 || p.y > 200) continue;
      const h = ((p.r % 360) + 360) % 360, up = h < 40 || h > 320, dn = h > 140 && h < 220, rt = h >= 50 && h <= 130, lf = h >= 230 && h <= 310, dx = p.x - 150, dy = p.y - 100;
      const wrong = up && dx < 0 || dn && dx > 0 || rt && dy < 0 || lf && dy > 0;
      if (spec.k === 'x' || spec.k === 't') { if (Math.max(Math.abs(dx), Math.abs(dy)) > 34 && wrong && a.type !== 'tram' && !d.free && !passes(m, a, t)) side++; if (Math.abs(dx) > 27 && Math.abs(dy) > 27) off++; }
      if (spec.k === 'o') { const R = Math.hypot(dx, dy); if (R > 75 && wrong) side++; if (R < 36) off++; }
      if (spec.bend) { /* distance to the middle of the road: 8 to 25 on the right */
        const q = p.y > 125 ? dx : p.x < 85 ? 60 - p.y : Math.hypot(p.x - 85, p.y - 125) - 65; if (q > 26) off++; if (q < 7) side++; continue; }
      if (spec.nar && p.y > spec.nar[0] - 6 && p.y < spec.nar[1] + 6 && Math.abs(dx) > 8) off++;
      if (ROAD[spec.k]) { const [l, r] = ROAD[spec.k], R = spec.ramp === 'weave' ? 250 + Math.max(0, 45 - p.y, p.y - 155) * .4 : spec.ramp === 'in' ? p.y > 120 ? 250 : p.y > 70 ? 215 + (p.y - 70) * .7 : r : spec.ramp ? p.y > 140 ? r : p.y > 90 ? 215 + (140 - p.y) * .7 : 250 + (spec.gore ? (90 - p.y) * .2 : 0) : spec.sh ? 241 : spec.bay || spec.hat ? 204 : spec.busl ? 213 : spec.nic && p.y > spec.nic[0] + 6 && p.y < spec.nic[1] - 6 ? 246 : r; if (p.x < l + 6 || p.x > R - 5) off++;
        if (alt === undefined && spec.k === 'h' && !a.still && p.y > 6 && p.y < 34) { const i = p.x > 212 ? 3 : Math.round((p.x - 106) / 44); if ((spec.mx || [])[i] === 'X') return say(tag, `${a.name} drives under the red cross`); }
        if (alt === undefined && spec.gore && p.y < 60 && p.x > 206 && p.x - 8 < 214 + (70 - p.y) * .285) return say(tag, `${a.name} on the hatched area`);
        if (alt === undefined && spec.cut && (spec.cut === 'l' ? p.x - 9 < 88 + Math.max(0, Math.min(66, 96 - p.y)) * .606 : p.x + 9 > 213 - Math.max(0, Math.min(66, 96 - p.y)) * .62)) return say(tag, `${a.name} on the closed lane`);
        if (alt === undefined && spec.rs && p.y > spec.rs && Math.abs(p.x - 214) < 8) return say(tag, `${a.name} crosses the solid line`);
        if (alt === undefined && spec.busl && !/bus/.test(a.type) && p.x > 178) return say(tag, `${a.name} on the bus lane`);
        if (alt === undefined && spec.hat && p.x > 178 && p.y > spec.hat[0] - 14 && p.y < spec.hat[1] + 14) return say(tag, `${a.name} on the hatched area`);
        if (spec.k === 'r' && dn && dx > 0) side++;
        if (spec.k === 'r' && up && p.x < 141 && alt === undefined && a.v[i] > 5 && !passes(m, a, t)) side++;
        if (alt === undefined && spec.yl === 'solid' && Math.abs(dx) < 8) return say(tag, `${a.name} crosses the solid line`); }
    }
    if (side > 2) say(tag, `${a.name} on the wrong side for ${(side * .05).toFixed(1)} s`); if (off > 2) say(tag, `${a.name} off the road for ${(off * .05).toFixed(1)} s`);
  }
  if (alt === undefined && spec.zebra != null) for (let i = 0; i <= T; i++) { const U = at(m, i * .05), y0 = spec.zebra, y1 = y0 + 18;
    const on = m.A.some((a, k) => /ped|walkb/.test(a.type) && U[k].x > 118 && U[k].x < 182 && U[k].y > y0 - 4 && U[k].y < y1 + 4);
    const v = on && m.A.find((a, k) => MOTOR.has(a.type) && U[k].y - 13 < y1 && U[k].y + 13 > y0); if (v) { say(tag, `${v.name} on the zebra with a pedestrian at ${(i * .05).toFixed(2)} s`); break; } }
  if (m.dur < 3 || m.dur > 10) say(tag, `lasts ${m.dur} s`);
}
const name = (k, l) => CAP['@' + String(k).slice(1)] && String(k)[0] === '@' ? CAP[k][l] : LAB[l];
function captions(id, m, tag = '') {
  m.steps.forEach((s, i) => { const c = CAP[s[1]]; if (!c) return say(id, 'no caption ' + s[1]);
    for (const l of ['ar', 'tr', 'nl']) { if (!c[l]) { say(id, `${s[1]} without ${l}`); continue; } const x = c[l].replace('{x}', name(s[2], l)).replace('{y}', name(s[3], l)); if (x.length > 92) say(id, `${s[1]} ${l} is ${x.length} long`);
      if ((c[l].includes('{x}') && !s[2]) || (c[l].includes('{y}') && !s[3])) say(id, `${s[1]} ${l}: nobody for {x}/{y}`); }
    const e = i + 1 < m.steps.length ? m.steps[i + 1][0] : m.dur; if (e - s[0] < 1.2) say(id, `${tag}caption ${i + 1} only ${(e - s[0]).toFixed(1)} s`); });
}
const meets = (a, b) => a.P.some(p => p[2] > 8 && b.P.some(r => r[2] > 8 && Math.hypot(p[0] - r[0], p[1] - r[1]) < 14));
/* the facts from the explanation (sim-facts.mjs) */
let facts = 0;
function fact(id, m) { const T = Math.round(m.dur / .05), S = Array.from({ length: T + 1 }, (_, i) => at(m, i * .05)), k = n => m.A.findIndex(a => a.name === n), me = k('me'), E = S[T];
  const half = a => (a.type === 'bus' || a.type === 'truck' ? 28 : a.type === 'cart' ? 35 : 14), speed = i => Math.hypot(S[i + 1][me].x - S[i][me].x, S[i + 1][me].y - S[i][me].y) / .05;
  const pass = x => { for (let i = 1; i <= T; i++) { const a = S[i - 1][me].y - S[i - 1][x].y, b = S[i][me].y - S[i][x].y; if (a > 0 !== b > 0) return [Math.sign(b - a), S[i][me].x - S[i][x].x]; } return null; };
  const cross = (p, q) => { let best = 1e9, r = 0; for (let i = 0; i <= T; i += 2) for (let j = 0; j <= T; j += 2) { const d = Math.hypot(S[i][p].x - S[j][q].x, S[i][p].y - S[j][q].y); if (d < best - .5) { best = d; r = i - j; } } return best < 14 ? r : 0; };
  for (const f of (FACTS[id] || '').split(' ').filter(Boolean)) { facts++; const [n, v] = f.split(':'), x = v && k(v), p = me >= 0 && x >= 0 && x !== me && pass(x); let ok = false; const V = []; if (me >= 0) for (let i = 0; i < T && S[i][me].y > -10; i++) V.push(speed(i));
    if (n === 'left') ok = p ? p[0] < 0 && p[1] < -14 : false; else if (n === 'right') ok = p && p[0] < 0 && p[1] > 14;
    if (n === 'overtaken') ok = p && p[0] > 0 && p[1] > 14; if (n === 'overtakenr') ok = p && p[0] > 0 && p[1] < -14;
    if (id === 'amb' || (n === 'left' && !ok && /amb|police/.test(m.A[x].type))) ok = p && p[0] > 0 && p[1] > 14; /* the ambulance passes on your left */
    if (n === 'behind') ok = S.every(s => s[me].y > s[x].y + 12 || s[x].y < -20);
    if (n === 'first') ok = cross(x, me) < 0 || Math.min(...V) < 1 && S.every(s => s[me].y > s[x].y + 14) && (S[0][x].x - S[0][me].x) * (E[x].x - E[me].x) < 0; /* or it crosses in front of you while you wait */ if (n === 'after') ok = cross(x, me) > 0; if (n === 'pfirst') ok = cross(x, k('A')) < 0;
    if (n === 'tail' || n === 'lead') ok = Math.abs(E[me].x - E[x].x) < 10 && (n === 'tail' ? E[x].y < E[me].y : E[x].y > E[me].y);
    if (n === 'stop') ok = V.some((q, i) => i > 8 && q < 1); if (n === 'go') ok = V.every(q => q > 8); if (n === 'slow') ok = Math.min(...V) < Math.max(...V) * .6;
    if (n === 'wide') ok = m.A.some((a, i) => { const q = i !== me && !MOTOR.has(a.type) && pass(i); return q && Math.abs(q[1]) > 38; });
    if (n === 'gap') { const o = m.A.findIndex((a, i) => S[0][i].r === 180 && MOTOR.has(a.type)), i = S.findIndex(s => s[me].x < 150); ok = o >= 0 && S[i][o].y > S[i][me].y; }
    if (n === 'coast') ok = S.every(s => !s[me].brk); /* lets the car roll, no brake lights */
    if (n === 'x') { const [a, b] = v.split('-').map(Number); ok = E[me].x >= a && E[me].x <= b; }
    if (n === 'clear') ok = E[me].y - half(m.A[me]) >= +v; if (n === 'clear-') ok = E[me].y + half(m.A[me]) <= +v;
    if (n === 'd') ok = m.ov.some(o => o[0] === 'd' && o[7].replace(' ', '') === v); if (n === 'tri') ok = !!m.layers.at(-1)[1].tri && !m.layers[0][1].tri;
    if (n === 'dip') ok = m.ov.some(o => o[0] === 'b' && o[3] === 'me' && o[2] < 3); if (n === 'far') ok = E.some(e => e.x > 250);
    if (n === 'signal') ok = S.every((s, i) => !s[me].ind || s[me].y < +v); if (n === 'far2') { const o = m.A.findIndex((a, i) => i !== me); ok = S.slice(0, 20).every(s => s[me].y - s[o].y > 90); }
    if (!ok) say(id, 'not seen: ' + f); } }
for (const id in FACTS) if (!SIMS[id]) say(id, 'facts without a scene');
const free = []; let read = 0, crossings = 0, rules = 0, alts = 0;
for (const id in SIMS) { n++; const d = SIMS[id], q = QM.get(id), rk = /^(\w+)\.(\d+)$/.exec(id);
  const spec0 = q ? q.img : rk && TOPICS.find(t => t.id === rk[1])?.rules[rk[2]]?.[4];
  if (!d.sc && (!spec0 || typeof spec0 !== 'object')) { say(id, 'no scene'); continue; } const spec = d.sc || spec0;
  let m; try { m = build(spec, d); } catch (e) { say(id, e.stack.slice(0, 200)); continue; }
  if (d.o) { const O = d.o.flat(); if (d.free) free.push(id); if (q) read += answerOrder(id, q, d) || 0;
    const C = m.A.filter(a => O.includes(a.name)); for (const a of C) if (!a.turn) a.turn = 's';
    for (const c of C) c.cane = d.cane === c.name; if (!d.free) for (let i = 0; i < O.length; i++) for (let j = i + 1; j < O.length; j++) { const a = C.find(x => x.name === O[i]), b = C.find(x => x.name === O[j]); if (!meets(a, b) || d.o.some(g => Array.isArray(g) && g.includes(a.name) && g.includes(b.name))) continue; rules++; if (!before(spec, a, b)) say(id, `the rules say ${b.name} before ${a.name}`); }
    /* 10 and on the screen it really happens in that order: where two ways cross, the first one passes there first */
    const F = Array.from({ length: Math.round(m.dur / .05) + 1 }, (_, i) => at(m, i * .05)), g = n => d.o.findIndex(x => [].concat(x).includes(n));
    for (const x of C) for (const y of C) { if (g(x.name) >= g(y.name)) continue; const i = m.A.indexOf(x), j = m.A.indexOf(y); let seen = false;
      for (let t = 0; t < F.length && !seen; t++) { const p = F[t][j]; if (p.x < 0 || p.x > 300 || p.y < 0 || p.y > 200) continue; const u = F.findIndex(f => Math.hypot(f[i].x - p.x, f[i].y - p.y) < 9); if (u >= 0) { seen = true; crossings++; if (u > t) say(id, `${y.name} is at the crossing point before ${x.name}`); } } }
    for (const a of m.A) if (a.label && !O.includes(a.name)) say(id, a.label + ' takes no part');
    for (const a of C) if (a.dir !== 'A' && !d.end && !(d.p && d.p[a.name])) { const e = a.f(m.dur)[2], g = ((e - a.r + 540) % 360) - 180, w = { s: 0, l: -90, r: 90 }[a.turn]; if (Math.abs(g - w) > 12) say(id, `${a.name} ends at ${g.toFixed(0)}°, arrow ${a.turn}`); }
  } else for (const a of m.A) if (a.label && a.still && !d.sc && !JSON.stringify(d.s).includes(`"${a.label}"`) && !(a.me && spec.hz)) say(id, a.label + ' neither moves nor is named');
  world(id, spec, m); captions(id, m); fact(id, m);
  for (const k in d.w || {}) { alts++; if (q && +k === q.a) say(id, 'wrong choice is the right answer'); if (q && !q.L.nl[1][k]) say(id, 'no option ' + k);
    try { const x = build(spec, d, k); world(id, spec, x, k); captions(id, x, 'wrong: '); if (!x.ov.some(o => o[0] === 'w')) say(id, 'no warning mark'); } catch (e) { say(id, `(${k}) ` + e.message); } }
}
console.log(`${n} scenes, ${alts} wrong choices; order read from the answer: ${read}, pairs checked against the rules: ${rules}, real order at the crossing point: ${crossings}, facts from the explanation: ${facts}; ${bad} problem(s)`);
if (free.length) console.log(`order checked by hand (columns, blocked roads, long vehicles): ${free.join(' ')}`);
process.exit(bad ? 1 : 0);
