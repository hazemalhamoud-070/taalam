/* Road School (مدرسة الطريق) — the question bank is ~230 KB zipped, so it is loaded AFTER the first screen.
   IDX is the light list (id, topic, exam-style flag; same order as Q) that home, lessons and the saved progress need.
   DB.Q / DB.EXAM_Q / DB.YN are filled by load(). index.js stays the one source of truth: when it arrives, IDX is
   rebuilt from it, so a stale meta.js can never show wrong numbers for long. Regenerate meta.js: node tools/sw-update.mjs */
import { META } from './meta.js';
let IDX=[];
for(const g of META.split(' ')){const [t,id,x]=g.split(',');IDX.push({t:t||IDX[IDX.length-1].t,id,src:!!x})}
/* NEAR: id -> set of ids that ask almost the same (js/data/near.js) */
const DB={Q:null,EXAM_Q:null,YN:null,NEAR:new Map()};
let p=null;
const load=()=>p||(p=Promise.all([import('./index.js'),import('./near.js')]).then(([m,n])=>{
  const link=(a,b)=>{if(!DB.NEAR.has(a))DB.NEAR.set(a,new Set());DB.NEAR.get(a).add(b)};
  for(const g of n.NEAR.split(',')){const [a,...l]=g.split(' ');for(const b of l){link(a,b);link(b,a)}}
  DB.Q=m.Q;DB.EXAM_Q=m.EXAM_Q;DB.YN=m.YN;IDX=m.Q;return DB}).catch(e=>{p=null;throw e}));
export { IDX, DB, load };
