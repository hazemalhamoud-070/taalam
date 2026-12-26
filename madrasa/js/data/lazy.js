/* Road School (مدرسة الطريق) — the question bank is ~230 KB zipped, so it is loaded AFTER the first screen.
   IDX is the light list (id, topic, exam-style flag; same order as Q) that home, lessons and the saved progress need.
   DB.Q / DB.EXAM_Q / DB.YN are filled by load(). index.js stays the one source of truth: when it arrives, IDX is
   rebuilt from it, so a stale meta.js can never show wrong numbers for long. Regenerate meta.js: node tools/sw-update.mjs */
import { META, HAS_PICS } from './meta.js';
let IDX=[];
for(const g of META.split(' ')){const [t,id,x]=g.split(',');IDX.push({t:t||IDX[IDX.length-1].t,id,src:!!x})}
/* NEAR: id -> set of ids that ask almost the same (js/data/near.js) */
const DB={Q:null,EXAM_Q:null,YN:null,NEAR:new Map(),SIMS:{},CAP:{},play:null,PICS:{},drawPic:null};
/* SIMS (js/data/sims.js) + play (js/sim.js): scenes that play after the answer. PICS (js/data/pics.js: {id:{ask,full}}) + drawPic (js/pics.js):
   own pictures per question. Both are extras: without them every question still works with its still picture */
const extra=f=>f().catch(()=>null);
let p=null;
const load=()=>p||(p=Promise.all([import('./index.js'),import('./near.js'),extra(()=>import('./sims.js')),extra(()=>import('../sim.js')),HAS_PICS?extra(()=>import('./pics.js')):null,HAS_PICS?extra(()=>import('../pics.js')):null]).then(([m,n,s,e,p1,p2])=>{
  if(s&&e){DB.SIMS=s.SIMS;DB.CAP=s.CAP;DB.play=e.play}
  if(p1&&p2){DB.PICS=p1.PICS;DB.drawPic=p2.drawPic}
  const link=(a,b)=>{if(!DB.NEAR.has(a))DB.NEAR.set(a,new Set());DB.NEAR.get(a).add(b)};
  for(const g of n.NEAR.split(',')){const [a,...l]=g.split(' ');for(const b of l){link(a,b);link(b,a)}}
  DB.Q=m.Q;DB.EXAM_Q=m.EXAM_Q;DB.YN=m.YN;IDX=m.Q;return DB}).catch(e=>{p=null;throw e}));
export { IDX, DB, load };
