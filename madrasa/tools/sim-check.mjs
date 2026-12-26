/* Checks every playing scene (js/data/sims.js) against its question. Run after any change to sims.js, sim.js or scenes.js:  node madrasa/tools/sim-check.mjs
   1 every labelled road user is there and named or moving   2 the order = the right answer, where that names an order or who goes first/last
   3 the order = the priority rules, worked out again here (blue light, lines, tram, straight on before left, from the right)
   4 nobody touches anybody, at any moment   5 right-hand side of the road, no driving off the road   6 no solid line crossed, no zebra ignored
   7 the drawn arrow = the movement   8 captions exist in ar, tr, nl, are short, and stay long enough to read   9 the wrong choice stops before anyone is hit */
import { Q } from '../js/data/index.js';
import { TOPICS } from '../js/data/topics.js';
import { SIMS, CAP } from '../js/data/sims.js';
import { build, at, box, hit, MOTOR } from '../js/sim.js';
let bad = 0, n = 0; const say = (id, m) => { bad++; console.log(id + ': ' + m); };
const QM = new Map(Q.map(q => [q.id, q]));
const LAB = { ar: 'أنت', tr: 'Siz', nl: 'Jij' };
/* who goes, read from the Dutch answer */
const who = s => [...s.matchAll(/\b([AB])\b|\b(jij|jou|ik|mij)\b|\btram\b(?!\s+[AB]\b)|\bfietser\b(?!\s+[AB]\b)/gi)].map(m => m[1] ? m[1].toUpperCase() : m[2] ? 'me' : m[0].toLowerCase());
function answerOrder(id, q, d) {
  const nl = q.L.nl, a = nl[1][q.a], ques = nl[0].split(/(?<=[.?!])\s/).pop();
  const kind = { bike: 'fietser', tram: 'tram' }, lab = x => x === 'fietser' || x === 'tram' ? ((q.img.v.find(v => kind[v[0]] === x) || [])[2]) : x;
  const l = who(a).map(lab);
  if (/volgorde/i.test(nl[0]) && l.length > 1) return l.join() === d.o.join() ? 1 : say(id, `order ${d.o} but the answer is "${a}"`);
  if (/als laatste/i.test(ques) && l.length) return l[0] === d.o[d.o.length - 1] ? 1 : say(id, `last ${d.o} but the answer is "${a}"`);
  if (/(eerst|gaat voor|voorrang)/i.test(ques) && l.length === 1) return l[0] === d.o[0] ? 1 : say(id, `first ${d.o} but the answer is "${a}"`);
  return 0;
}
/* priority between two whose ways cross: true = a before b */
const K = { S: 0, W: 1, N: 2, E: 3 };
function before(spec, a, b) {
  const has = (x, k) => (spec.m || []).some(m => m[0] === k && m[1] === x.dir), low = x => has(x, 'shark') || has(x, 'stop') || has(x, 'uitrit') || ((spec.dirt || '').includes(x.dir) && spec.dirt.length < 4);
  const siren = x => x.type === 'amb' || x.type === 'police';
  if (siren(a) !== siren(b)) return siren(a);
  if (a.dir === 'A' || b.dir === 'A') { const p = a.dir === 'A' ? a : b, o = p === a ? b : a, z = (spec.m || []).some(m => m[0] === 'zebra');
    if (spec.k === 'o' && p.type !== 'ped') return p === a; /* already on the roundabout */
    return p.type === 'ped' && (z || has(o, 'uitrit') || o.turn !== 's') ? p === a : p !== a; }
  if (low(a) !== low(b)) return low(b);
  if ((a.type === 'tram') !== (b.type === 'tram')) return a.type === 'tram';
  const d = (K[b.dir] - K[a.dir] + 4) % 4; /* 1: b comes from the left of a; 3: from the right; 2: opposite */
  if (d === 2) return a.turn === 'l' && b.turn !== 'l' ? false : b.turn === 'l' && a.turn !== 'l' ? true : a.turn !== 'l';
  return d === 1;
}
const ROAD = { r: [118, 182], r2: [105, 195], h: [86, 213] };
/* on the other half only next to or around somebody it passes */
const passes = (m, a, t) => { const p = a.f(t); return m.A.some(b => b !== a && [-1.6, -.8, 0, .8, 1.6].some(d => { const o = b.f(Math.max(0, t + d)), q = a.f(Math.max(0, t + d)); return Math.abs(o[1] - q[1]) < 62 && o[0] > p[0] + 8; })); };
function world(id, spec, m, alt) {
  const T = Math.round(m.dur / .05), tag = id + (alt === undefined ? '' : ' (wrong choice ' + alt + ')');
  for (let i = 0; i <= T; i++) { const t = i * .05, U = at(m, t);
    for (let a = 0; a < m.A.length; a++) for (let b = a + 1; b < m.A.length; b++) if ([a, b].every(k => U[k].x > -8 && U[k].x < 308 && U[k].y > -8 && U[k].y < 208) && hit(box(m.A[a], U[a].x, U[a].y, U[a].r, -.6), box(m.A[b], U[b].x, U[b].y, U[b].r, -.6))) return say(tag, `${m.A[a].name} touches ${m.A[b].name} at ${t.toFixed(2)} s`);
  }
  for (const a of m.A) { if (a.still || !MOTOR.has(a.type)) continue; const k = m.A.indexOf(a); let side = 0, off = 0;
    for (let i = 0; i <= T; i++) { const t = i * .05, p = at(m, t)[k]; if (p.x < 0 || p.x > 300 || p.y < 0 || p.y > 200) continue;
      const h = ((p.r % 360) + 360) % 360, up = h < 40 || h > 320, dn = h > 140 && h < 220, rt = h >= 50 && h <= 130, lf = h >= 230 && h <= 310, dx = p.x - 150, dy = p.y - 100;
      const wrong = up && dx < 0 || dn && dx > 0 || rt && dy < 0 || lf && dy > 0;
      if (spec.k === 'x' || spec.k === 't') { if (Math.max(Math.abs(dx), Math.abs(dy)) > 34 && wrong && a.type !== 'tram') side++; if (Math.abs(dx) > 27 && Math.abs(dy) > 27) off++; }
      if (spec.k === 'o') { const R = Math.hypot(dx, dy); if (R > 75 && wrong) side++; if (R < 36) off++; }
      if (ROAD[spec.k]) { const [l, r] = ROAD[spec.k], R = spec.ramp || spec.sh ? 250 : spec.bay ? 202 : r; if (p.x < l + 6 || p.x > R - 5) off++;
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
function captions(id, m, tag = '') {
  m.steps.forEach((s, i) => { const c = CAP[s[1]]; if (!c) return say(id, 'no caption ' + s[1]);
    for (const l of ['ar', 'tr', 'nl']) { if (!c[l]) { say(id, `${s[1]} without ${l}`); continue; } const x = c[l].replace('{x}', LAB[l]).replace('{y}', LAB[l]); if (x.length > 92) say(id, `${s[1]} ${l} is ${x.length} long`);
      if ((c[l].includes('{x}') && !s[2]) || (c[l].includes('{y}') && !s[3])) say(id, `${s[1]} ${l}: nobody for {x}/{y}`); }
    const e = i + 1 < m.steps.length ? m.steps[i + 1][0] : m.dur; if (e - s[0] < 1.2) say(id, `${tag}caption ${i + 1} only ${(e - s[0]).toFixed(1)} s`); });
}
const meets = (a, b) => a.P.some(p => p[2] > 8 && b.P.some(r => r[2] > 8 && Math.hypot(p[0] - r[0], p[1] - r[1]) < 14));
let read = 0, rules = 0, alts = 0;
for (const id in SIMS) { n++; const d = SIMS[id], q = QM.get(id), rk = /^(\w+)\.(\d+)$/.exec(id);
  const spec0 = q ? q.img : rk && TOPICS.find(t => t.id === rk[1])?.rules[rk[2]]?.[4];
  if (!spec0 || (typeof spec0 !== 'object' && !d.sc)) { say(id, 'no scene'); continue; } const spec = d.sc || spec0;
  let m; try { m = build(spec, d); } catch (e) { say(id, e.stack.slice(0, 200)); continue; }
  if (d.o) { if (q) read += answerOrder(id, q, d) || 0;
    const C = m.A.filter(a => d.o.includes(a.name)); for (const a of C) if (!a.turn) a.turn = 's';
    for (let i = 0; i < d.o.length; i++) for (let j = i + 1; j < d.o.length; j++) { const a = C.find(x => x.name === d.o[i]), b = C.find(x => x.name === d.o[j]); if (!meets(a, b)) continue; rules++; if (!before(spec, a, b)) say(id, `the rules say ${b.name} before ${a.name}`); }
    for (const a of m.A) if (a.label && !d.o.includes(a.name)) say(id, a.label + ' takes no part');
    for (const a of C) if (a.dir !== 'A') { const e = a.f(m.dur)[2], g = ((e - a.r + 540) % 360) - 180, w = { s: 0, l: -90, r: 90 }[a.turn]; if (Math.abs(g - w) > 12) say(id, `${a.name} ends at ${g.toFixed(0)}°, arrow ${a.turn}`); }
  } else for (const a of m.A) if (a.label && a.still && !d.sc && !JSON.stringify(d.s).includes(`"${a.label}"`) && !(a.me && spec.hz)) say(id, a.label + ' neither moves nor is named');
  world(id, spec, m); captions(id, m);
  for (const k in d.w || {}) { alts++; if (q && +k === q.a) say(id, 'wrong choice is the right answer'); if (q && !q.L.nl[1][k]) say(id, 'no option ' + k);
    try { const x = build(spec, d, k); world(id, spec, x, k); captions(id, x, 'wrong: '); if (!x.ov.some(o => o[0] === 'w')) say(id, 'no warning mark'); } catch (e) { say(id, `(${k}) ` + e.message); } }
}
console.log(`${n} scenes, ${alts} wrong choices; order read from the answer: ${read}, pairs checked against the rules: ${rules}; ${bad} problem(s)`);
process.exit(bad ? 1 : 0);
