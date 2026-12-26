/* Run after a change to questions, signs or scenes:  node madrasa/tools/picture-check.mjs   (exit 1 = something is wrong)
   1) no picture may give the answer away while the question is open: its texts and its spoken label are compared with the right option
   2) a triangle or hazard lights may not be in the picture when they are the answer
   3) every picture can be drawn
   It cannot judge what a drawing means: look at new pictures yourself. */
import { Q } from '../js/data/index.js';
import { SIGNS, SHAPE_OF, SIGN_INFO } from '../js/signs.js';
import { SCN } from '../js/scenes.js';
import { SHAPE, UI } from '../js/i18n.js';
/* same rules as askOf / fullOf in js/app.js */
const askOf = i => typeof i === 'string' ? i.split('>')[0] : i && i.ask != null ? typeof i.ask === 'string' ? i.ask : { ...i, ...i.ask } : i;
const fullOf = i => typeof i === 'string' ? i.split('>').pop() : i;
const words = s => (String(s).toLowerCase().replace(/(\d)[.,](\d)/g, '$1_$2').match(/[\p{L}\p{M}_]+|\d+(?:_\d+)?/gu) || []).filter(w => /\d/.test(w) || w.length > 3);
const texts = svg => [...svg.matchAll(/<text[^>]*>([^<]+)</g)].map(m => m[1]);
/* reading the sign IS the question here: the text on it is what the learner has to understand */
const READ = new Set(['q1m80ph4' /* 50 on the sign at the road works */, 'q1jv7bp6' /* both signs are shown side by side */]);
/* words of the spoken label that say nothing about an answer */
const PLAIN = new Set(['bord', 'vraag', 'gezien', 'yolun']);
let bad = 0; const fail = (i, q, m) => { bad++; console.log(`${i} ${q.src || ''} ${q.id}: ${m}\n     ${q.L.nl[0]}\n     = ${q.L.nl[1][q.a]}`); };
Q.forEach((q, i) => {
  const a = askOf(q.img), f = fullOf(q.img);
  for (const p of [a, f]) if (typeof p === 'string' && p && !SIGNS[p]) fail(i, q, 'unknown picture ' + p);
  if (!a) return;
  const svg = typeof a === 'string' ? SIGNS[a] : SCN(a, '@@');
  if (/undefined|NaN/.test(svg)) fail(i, q, 'broken drawing');
  const seen = texts(svg).filter(t => t !== '@@');
  for (const l of ['ar', 'tr', 'nl']) {
    const [text, opts] = q.L[l], label = typeof a === 'string' ? SHAPE[l][SHAPE_OF[a]] || UI[l].aPic : UI[l].aScene;
    const rest = new Set([text, ...opts.filter((_, k) => k !== q.a)].flatMap(words)), only = words(opts[q.a]).filter(w => !rest.has(w));
    const hit = [...new Set([...seen.flatMap(words), ...words(label).filter(w => !PLAIN.has(w))])].filter(w => only.includes(w));
    if (hit.length && !READ.has(q.id)) fail(i, q, `${l}: the picture says "${hit.join(' ')}"`);
    if (typeof a === 'string' && SIGN_INFO[a] && label.includes(SIGN_INFO[a])) fail(i, q, 'spoken label is the name of the sign');
  }
  if (typeof a === 'object') {
    const others = q.L.nl[1].filter((_, k) => k !== q.a).join(' '), right = q.L.nl[1][q.a];
    const hz = a.hz || (a.v || []).some(v => v[4] && v[4].hz);
    for (const [re, on, n] of [[/driehoek/i, a.tri, 'triangle'], [/alarm/i, hz, 'hazard lights']]) if (on && re.test(right) && !re.test(others) ) fail(i, q, n + ' already in the picture');
  }
});
console.log(`${Q.length} questions, ${bad} problems`); process.exit(bad ? 1 : 0);
