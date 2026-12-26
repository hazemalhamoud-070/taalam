/* Road School (مدرسة الطريق) — progress state in localStorage (key rijbewijs-study-v1) and spaced repetition; owner: architect/app. See docs/ARCHITECTURE.md for ownership. */
import { TOPICS } from './data/topics.js';
import { IDX } from './data/lazy.js';

/* ---------- State (same storage key, so old progress is kept) ---------- */
const KEY='rijbewijs-study-v1', DAY=864e5;
const st={box:{},seen:{},wrong:{},exams:[],due:{},day:{d:'',n:0},streak:{last:'',n:0},set:{}};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s==='object')for(const k of ['box','seen','wrong','exams','due','day','streak','set','v'])if(Object.prototype.hasOwnProperty.call(s,k))st[k]=s[k]}catch(e){}
/* SECURITY: saved (or imported) state is untrusted and parts of it are rendered with innerHTML;
   keep only known fields with safe types (numbers, short codes). See docs/SECURITY.md. */
{const isO=v=>v&&typeof v==='object'&&!Array.isArray(v),num=v=>typeof v==='number'&&isFinite(v);
  ['box','seen','wrong','due'].forEach(f=>{const o=isO(st[f])?st[f]:{},n={};for(const k of Object.keys(o))if(k!=='__proto__'&&k.length<64&&num(o[k]))n[k]=o[k];st[f]=n});
  st.exams=Array.isArray(st.exams)?st.exams.filter(x=>isO(x)&&num(x.s)&&num(x.n)).slice(-200).map(x=>({s:x.s,n:x.n,d:num(x.d)?x.d:0})):[];
  st.day=isO(st.day)&&typeof st.day.d==='string'&&num(st.day.n)?{d:st.day.d.slice(0,10),n:st.day.n}:{d:'',n:0};
  st.streak=isO(st.streak)&&typeof st.streak.last==='string'&&num(st.streak.n)?{last:st.streak.last.slice(0,10),n:st.streak.n}:{last:'',n:0};
  if(!num(st.v))delete st.v;
  const s0=isO(st.set)?st.set:{},out={},code=/^(|ar|tr|nl)$/;
  for(const k of ['lang','help'])if(typeof s0[k]==='string'&&code.test(s0[k]))out[k]=s0[k];
  if(out.lang==='')delete out.lang;
  for(const k of ['size','ease','tts','learn','retry','calm'])if(num(s0[k])&&s0[k]>=0&&s0[k]<=3)out[k]=s0[k];
  for(const k of ['len','goal'])if(num(s0[k])&&s0[k]>=1&&s0[k]<=1000)out[k]=Math.round(s0[k]);
  st.set=out;}
if(!st.v){/* old saves used the list position; move them to the stable id */
  ['box','seen','wrong','due'].forEach(f=>{const o=st[f]||{},n={};for(const k in o){const q=IDX[+k];if(q)n[q.id]=o[k]}st[f]=n});
  st.v=2;}
st.set=Object.assign({lang:'ar',help:'',size:1,ease:0,tts:0,learn:1,retry:1,calm:0,len:15,goal:20},st.set||{});
save();
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
const today=()=>new Date().toISOString().slice(0,10);
function tick(){const d=today();
  if(st.day.d!==d)st.day={d,n:0};st.day.n++;
  if(st.streak.last!==d){const y=new Date(Date.now()-DAY).toISOString().slice(0,10);st.streak={last:d,n:st.streak.last===y?st.streak.n+1:1}}}
const GAP=[0,1,2,4,8];
function mark(q,ok){
  st.seen[q.id]=(st.seen[q.id]||0)+1;
  const b=st.box[q.id]||0;
  st.box[q.id]=ok?Math.min(b+1,4):0;
  if(!ok)st.wrong[q.id]=(st.wrong[q.id]||0)+1;
  st.due[q.id]=Date.now()+GAP[st.box[q.id]]*DAY;
  tick();save();return b;
}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function smartPick(pool,n){
  const now=Date.now();
  const sc=pool.map(q=>{const due=(st.due[q.id]||0)<=now;return{q,s:(due?0:40)+(st.box[q.id]||0)*10+(st.seen[q.id]?0:-5)+(st.wrong[q.id]?-4:0)+Math.random()*6}});
  return sc.sort((a,b)=>a.s-b.s).slice(0,n).map(x=>x.q);
}
const topicOf=id=>TOPICS.find(t=>t.id===id);
function mastery(tid){const qs=IDX.filter(q=>q.t===tid);const m=qs.filter(q=>(st.box[q.id]||0)>=2).length;return{m,n:qs.length}}

export { KEY, DAY, GAP, st, save, today, tick, mark, shuffle, smartPick, topicOf, mastery };
