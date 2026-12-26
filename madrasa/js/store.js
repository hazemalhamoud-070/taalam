/* Road School (مدرسة الطريق) — progress state in localStorage (key rijbewijs-study-v1) and spaced repetition; owner: architect/app. See docs/ARCHITECTURE.md for ownership. */
import { TOPICS } from './data/topics.js';
import { IDX, DB } from './data/lazy.js';

/* ---------- State (same storage key, so old progress is kept) ----------
   Several tabs, the account sync (brand/auth.js) and an import may all write this key. So the stored copy is the truth:
   every change goes through change(), which first takes over what is stored now and then adds only its own change.
   A removed key (all data deleted) or an import in another tab therefore wins over the copy in this tab.
   hist = the questions and answers of the latest exams, {exam date: ['id id …', one sign per answer, '-' = open]}.
   It is a field of its own because the account sync keeps exams as {s,n,d} only. z = days are local days (before: UTC).
   log = the latest first answers of a day without a hint, ['question id:1' right or ':0' wrong]; only for the exam advice on home, kept on this device.
   les = the lessons (topic ids) the learner really opened; kept on this device.
   rec = the latest answered questions in every mode, 'question id:time', newest last: they rest for a while (resting).
   lv = 1: the starter questions are finished or skipped. run = unfinished rounds (cleanRun); kept on this device. */
const KEY='rijbewijs-study-v1', EXKEY='madrasa-exam-v1', DAY=864e5, HIST=20, LOG=60, REC=120;
const isO=v=>!!v&&typeof v==='object'&&!Array.isArray(v),num=v=>typeof v==='number'&&isFinite(v);
/* the learner's own calendar day; back = number of days earlier */
const dayOf=(ms,back=0)=>{const d=new Date(ms),x=new Date(d.getFullYear(),d.getMonth(),d.getDate()-back),p=n=>String(n).padStart(2,'0');return x.getFullYear()+'-'+p(x.getMonth()+1)+'-'+p(x.getDate())};
const today=()=>dayOf(Date.now());
/* SECURITY: saved (or imported) state is untrusted and parts of it are rendered with innerHTML;
   keep only known fields with safe types (numbers, short codes). See docs/SECURITY.md. */
function clean(s){
  s=isO(s)?s:{v:2,z:1};const o={};
  ['box','seen','wrong','due'].forEach(f=>{const a=isO(s[f])?s[f]:{},n={};for(const k of Object.keys(a))if(k!=='__proto__'&&k.length<64&&num(a[k]))n[k]=a[k];o[f]=n});
  o.exams=Array.isArray(s.exams)?s.exams.filter(x=>isO(x)&&num(x.s)&&num(x.n)).slice(-200).map(x=>({s:x.s,n:x.n,d:num(x.d)?x.d:0})):[];
  o.hist=cleanHist(s.hist,o.exams);
  o.log=Array.isArray(s.log)?s.log.filter(x=>typeof x==='string'&&/^\w{1,63}:[01]$/.test(x)).slice(-LOG):[];
  /* saves from before this field: a topic with three answers counts as opened */
  o.les=TOPICS.map(t=>t.id).filter(id=>id!=='exam'&&(Array.isArray(s.les)?s.les.includes(id):IDX.filter(q=>q.t===id&&o.seen[q.id]).length>2));
  o.rec=Array.isArray(s.rec)?s.rec.filter(x=>typeof x==='string'&&/^\w{1,63}:\d{1,15}$/.test(x)).slice(-REC):[];
  /* saves from before this field: who did more than a part of the starter questions is past them */
  o.lv=(s.lv===0||s.lv===1?s.lv:o.exams.length||o.les.length||Object.keys(o.seen).length>4)?1:0;
  o.run=cleanRun(s.run);
  o.day=isO(s.day)&&typeof s.day.d==='string'&&num(s.day.n)?{d:s.day.d.slice(0,10),n:s.day.n}:{d:'',n:0};
  o.streak=isO(s.streak)&&typeof s.streak.last==='string'&&num(s.streak.n)?{last:s.streak.last.slice(0,10),n:s.streak.n}:{last:'',n:0};
  const s0=isO(s.set)?s.set:{},out={},code=/^(|ar|tr|nl)$/;
  for(const k of ['lang','help'])if(typeof s0[k]==='string'&&code.test(s0[k]))out[k]=s0[k];
  if(out.lang==='')delete out.lang;
  for(const k of ['size','ease','tts','learn','retry','calm'])if(num(s0[k])&&s0[k]>=0&&s0[k]<=3)out[k]=s0[k];
  for(const k of ['len','goal'])if(num(s0[k])&&s0[k]>=1&&s0[k]<=1000)out[k]=Math.round(s0[k]);
  o.set=Object.assign({lang:'ar',help:'',size:1,ease:0,tts:0,learn:1,retry:1,calm:0,len:15,goal:20},out);
  if(!num(s.v)||!s.v)/* old saves used the list position; move them to the stable id */
    ['box','seen','wrong','due'].forEach(f=>{const n={};for(const k in o[f]){const q=IDX[+k];if(q)n[q.id]=o[f][k]}o[f]=n});
  o.v=num(s.v)&&s.v||2;
  if(s.z!==1){/* saved with UTC days: the same moment as a local day. East of Greenwich a practice just after midnight got the
    date of the day before, so once, a streak that seems to have missed only yesterday goes on */
    const now=Date.now(),utc=new Date(now).toISOString().slice(0,10),t=today();
    if(o.day.d===utc)o.day.d=t;
    if(o.streak.last===utc)o.streak.last=t;
    else if(new Date(now).getTimezoneOffset()<0&&o.streak.last===dayOf(now,2))o.streak.last=dayOf(now,1);}
  o.z=1;return o;
}
function cleanHist(h,exams){const o={};if(!isO(h))return o;
  exams.slice(-HIST).forEach(({d})=>{const x=Object.prototype.hasOwnProperty.call(h,d)?h[d]:null;
    if(Array.isArray(x)&&typeof x[0]==='string'&&typeof x[1]==='string'&&x[0].length<4000&&/^\w{1,63}( \w{1,63})*$/.test(x[0])&&/^[0-9-]+$/.test(x[1])&&x[0].split(' ').length===x[1].length)o[d]=[x[0],x[1]]});
  return o}
/* Unfinished rounds, one per kind ('level', 'smart', 'topic-prio' …); an entry with anything unexpected is left out.
   {t: last change, n: history entry it ran in, l: question ids ('+' in front = extra), i: place in l, o: option order there,
   h: [hints used there, option taken away or -1], g: null or the answer there {k: chosen, b, d: box and due after it, u: 1 = guessed,
   e: place of the extra it asked for or -1, x: note, q: id of the offered next question or '', s: 1 = same rule},
   c: [right, answered, with hint, extra, extra right], w: {topic: wrong answers}}. Flashcards: l = the card on screen, c[1] = cards before it */
const RUNS=/^(level|smart|sit|wrong|due|flash|(try|topic)-[a-z]{1,12})$/,NOTES=['','retryNote','retryLate'];
function cleanRun(v){const o={};if(!isO(v))return o;const ids=new Set(IDX.map(q=>q.id)),tids=new Set(TOPICS.map(t=>t.id)),int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
  for(const k of Object.keys(v).slice(0,40)){const x=v[k],g=isO(x)?x.g:0;
    if(!RUNS.test(k)||/-/.test(k)&&!tids.has(k.split('-')[1])||!isO(x)||!num(x.t)||typeof x.n!=='string'||!/^[\w.]{0,40}$/.test(x.n))continue;
    if(!Array.isArray(x.l)||!x.l.length||x.l.length>900||!x.l.every(id=>typeof id==='string'&&ids.has(id.replace(/^\+/,'')))||!int(x.i,0,x.l.length-1))continue;
    if(typeof x.o!=='string'||!/^\d{2,6}$/.test(x.o)||new Set(x.o).size!==x.o.length||[...x.o].some(c=>+c>=x.o.length))continue;
    const top=x.o.length-1;if(!Array.isArray(x.h)||x.h.length!==2||!int(x.h[0],0,2)||!int(x.h[1],-1,top))continue;
    if(g!==null&&!(isO(g)&&int(g.k,0,top)&&int(g.b,0,4)&&num(g.d)&&int(g.u,0,1)&&int(g.e,-1,x.l.length-1)&&NOTES.includes(g.x)&&(g.q===''||ids.has(g.q))&&int(g.s,0,1)))continue;
    if(!Array.isArray(x.c)||x.c.length!==5||!x.c.every(c=>int(c,0,999))||!isO(x.w)||!Object.keys(x.w).every(t=>tids.has(t)&&int(x.w[t],1,999)))continue;
    const w={};for(const t of Object.keys(x.w))w[t]=x.w[t];
    o[k]={t:x.t,n:x.n,l:x.l.slice(),i:x.i,o:x.o,h:x.h.slice(),g:g&&{k:g.k,b:g.b,d:g.d,u:g.u,e:g.e,x:g.x,q:g.q,s:g.s},c:x.c.slice(),w}}
  return o}
const saveRun=(k,x)=>change(()=>{st.run[k]=x;const l=Object.keys(st.run).filter(a=>a!=='level').sort((a,b)=>st.run[b].t-st.run[a].t);l.slice(7).forEach(a=>delete st.run[a])});
const dropRun=k=>{if(st.run[k])change(()=>{delete st.run[k]})};
/* an unfinished round is offered for a day; the starter questions until they are done */
const getRun=k=>{const x=st.run[k];return x&&(k==='level'||Math.abs(Date.now()-x.t)<DAY)?x:null};
const levelDone=()=>change(()=>{st.lv=1;delete st.run.level});
const st={};let raw=null;
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
function adopt(){let s=null;try{s=JSON.parse(raw||'null')}catch(e){}for(const k of Object.keys(st))delete st[k];Object.assign(st,clean(s));if(raw===null){st.set.lang=phoneLang();dropExam()}}
/* nothing saved yet: the first language of the phone that we have, else Arabic (the same rule stands in index.html) */
function phoneLang(){for(const l of navigator.languages||[]){const c=String(l).slice(0,2).toLowerCase();if(/^(ar|tr|nl)$/.test(c))return c}return 'ar'}
/* take over what another tab, an import or the account wrote; true = something was new. After a failed write (storage full)
   the stored text is still the one we know, so the copy in memory stays */
function refresh(){let r;try{r=localStorage.getItem(KEY)}catch(e){return false}if(r===raw)return false;raw=r;adopt();return true}
function save(){let t=JSON.stringify(st);
  try{localStorage.setItem(KEY,t);raw=t}catch(e){try{t=JSON.stringify(Object.assign({},st,{hist:{}}));localStorage.setItem(KEY,t);raw=t}catch(x){}}}
function change(fn){refresh();const r=fn(st);save();return r}
raw=lsGet(KEY);adopt();save();
/* fn(what) runs when another tab changed the progress ('data') or the running exam ('exam') */
function onOther(fn){
  const look=()=>{if(refresh())fn('data');fn('exam')};
  addEventListener('storage',e=>{if(e.key===KEY||e.key===EXKEY||e.key===null)look()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)look()});addEventListener('pageshow',e=>{if(e.persisted)look()});
}

/* ---------- The running exam (its own key, so a reload or a closed tab does not lose it) ----------
   {t: start, end: end by the clock (0 = no time limit), ids, ord: option order per question, a: answers, i: question on screen, w: the tab that runs it} */
const EXMS=30*6e4;
function readExam(){
  let x=null;try{x=JSON.parse(lsGet(EXKEY)||'null')}catch(e){}
  const list=(a,f)=>Array.isArray(a)&&a.length===x.ids.length&&a.every(f);
  const ok=isO(x)&&num(x.t)&&x.t>0&&x.t<=Date.now()+DAY&&(x.end===0||x.end===x.t+EXMS)&&Array.isArray(x.ids)&&x.ids.length>0&&x.ids.length<=50
    &&new Set(x.ids).size===x.ids.length&&(known=>x.ids.every(id=>known.has(id)))(new Set(IDX.map(q=>q.id)))
    &&list(x.ord,o=>typeof o==='string'&&/^[0-9]{2,6}$/.test(o)&&new Set(o).size===o.length&&[...o].every(c=>+c<o.length))
    &&list(x.a,(v,k)=>v===null||Number.isInteger(v)&&v>=0&&v<x.ord[k].length)&&Number.isInteger(x.i)&&x.i>=0&&x.i<x.ids.length;
  if(!ok){if(lsGet(EXKEY)!==null)dropExam();return null}
  return{t:x.t,end:x.end,ids:x.ids,ord:x.ord,a:x.a,i:x.i,w:typeof x.w==='string'?x.w:''};
}
function writeExam(x){try{localStorage.setItem(EXKEY,JSON.stringify(x));return true}catch(e){return false}}
function dropExam(){try{localStorage.removeItem(EXKEY)}catch(e){}}

function tick(when=Date.now()){const d=dayOf(when);
  if(st.day.d<d)st.day={d,n:0};if(st.day.d===d)st.day.n++;
  if(st.streak.last<d)st.streak={last:d,n:st.streak.last===dayOf(when,1)?st.streak.n+1:1}}
const GAP=[0,1,2,4,8];
/* the day of the last answer follows from the due time; '' = never answered */
const lastDay=id=>st.seen[id]?dayOf((st.due[id]||0)-GAP[st.box[id]||0]*DAY):'';
/* A question that was just answered, right or wrong, rests in every mode: at least REST_N other questions AND REST_T have to pass.
   After REST_L the time alone is enough, so a new day can start with it. */
const REST_N=10,REST_T=10*6e4,REST_L=4*36e5;
const used=(id,when)=>{st.rec=st.rec.filter(x=>!x.startsWith(id+':'));st.rec.push(id+':'+Math.round(when));st.rec=st.rec.slice(-REC)};
/* the ids that rest now; the questions of a running exam rest too, else practice would show them first */
function resting(){const s=new Set(),now=Date.now(),l=st.rec,x=readExam();
  for(let k=l.length-1,n=0;k>=0;k--,n++){const [id,t]=l[k].split(':'),age=now-t;if(age>=0&&age<REST_T||n<REST_N&&age<REST_L)s.add(id)}
  if(x)x.ids.forEach(id=>s.add(id));return s}
const putLog=(id,ok)=>{st.log=st.log.filter(x=>!x.startsWith(id+':'));st.log.push(id+':'+(ok?1:0));st.log=st.log.slice(-LOG)};
/* box = on how many different days in a row the question was answered right (4 = most). Right again on the same day changes nothing,
   so a question is fixed (box 2) only after two days. help = answered after a hint: comes back, like a wrong answer.
   self = the learner judged the answer (flashcards): not in the log. Returns the box from before */
const mark=(q,ok,{when=Date.now(),help=false,self=false}={})=>change(()=>{
  const id=q.id,d=dayOf(when),last=lastDay(id),b=st.box[id]||0;
  if(!help&&!self&&last!==d)putLog(id,ok);
  used(id,when);
  st.seen[id]=(st.seen[id]||0)+1;
  st.box[id]=!ok||help?0:!b||last<d?Math.min(b+1,4):b;
  if(!ok)st.wrong[id]=(st.wrong[id]||0)+1;
  st.due[id]=when+GAP[st.box[id]]*DAY;
  tick(when);return b;
});
/* "I guessed": the same as a hint; undo = the state from before */
const guessed=(q,on,was)=>change(()=>{const id=q.id;st.box[id]=on?0:was.box;st.due[id]=on?Date.now():was.due;if(st.log.some(x=>x.startsWith(id+':')))putLog(id,!on)});
/* an open question in an exam counts as wrong for the advice, not as practised */
const logOpen=(q,when=Date.now())=>change(()=>{used(q.id,when);putLog(q.id,false)});
/* repeat by day, not by the hour */
const isDue=q=>!!st.seen[q.id]&&dayOf(st.due[q.id]||0)<=today();
/* due since an earlier day: not the mistakes of today, those come back in today's practice anyway */
const isReview=q=>isDue(q)&&!((st.box[q.id]||0)===0&&lastDay(q.id)===today());
/* the learner started this lesson */
const opened=id=>{if(!st.les.includes(id))change(()=>{if(!st.les.includes(id))st.les.push(id)})};
/* Advice about the mock exam. k: 'few' answers, 'wide' = too few topics, 'low', 'near' (42 or 43 of 50), 'ok' (at the pass mark of 44 of 50).
   The last mock exam counts: after a failed one never 'near' but 'exlow', and 'okx' once the latest answers are at the pass mark */
const NEED=40,WIDE=8;
function readiness(){
  const by=new Map(IDX.map(q=>[q.id,q.t])),l=st.log.map(x=>x.split(':')).filter(x=>by.has(x[0])),n=l.length,m=l.filter(x=>x[1]==='1').length,t=new Set(l.map(x=>by.get(x[0]))).size;
  const x=st.exams[st.exams.length-1],bad=!!x&&x.s/x.n<.88;
  return{n,m,left:Math.max(0,NEED-n),k:n<NEED?'few':t<WIDE?'wide':m/n>=.88?bad?'okx':'ok':bad?'exlow':m/n<.84?'low':'near'}}
/* ids and answers in the order of the exam; d is unique per saved exam */
const addExam=(s,ids,ans,d)=>change(()=>{while(st.exams.some(x=>x.d===d))d++;
  st.exams.push({s,n:ids.length,d});st.exams=st.exams.slice(-200);
  st.hist=cleanHist(Object.assign({},st.hist,{[d]:[ids.join(' '),ans.map(a=>a===null?'-':a).join('')]}),st.exams);return d});
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* a test for one question after the other: not resting, not in the list, and not almost the same as one in the list or one accepted before */
function apart(list=[]){const no=resting(),add=q=>{no.add(q.id);(DB.NEAR.get(q.id)||[]).forEach(x=>no.add(x))};list.forEach(add);
  return q=>{if(no.has(q.id))return false;add(q);return true}}
/* by chance, for the mock exam */
const anyPick=(pool,n)=>shuffle(pool).filter(apart()).slice(0,n);
/* The weak points first: due mistakes (at most half), then due reviews, then new questions (at least a fifth, so it is never only mistakes);
   what is missing is filled from the others, at last from questions that are not due yet. Goes by blocks of 15, so a long list stays mixed.
   Never a question that rests, and never two that ask almost the same (list = questions already in the round), so the result can be shorter than n */
function smartPick(pool,n,list=[]){
  const g=[[],[],[],[]],o=[],due=q=>st.due[q.id]||0,take=(k,m)=>{const x=g[k].splice(0,Math.max(0,m));o.push(...x);return x.length};
  for(const q of shuffle(pool))g[!st.seen[q.id]?2:!isDue(q)?3:st.box[q.id]?1:0].push(q);
  g[0].sort((a,b)=>(st.wrong[b.id]||0)-(st.wrong[a.id]||0));g[1].sort((a,b)=>due(a)-due(b));g[3].sort((a,b)=>due(a)-due(b));
  {const ok=apart(list);for(const x of g)x.splice(0,x.length,...x.filter(ok))}
  while(o.length<n&&g.some(x=>x.length)){let c=Math.min(15,n-o.length);const fresh=Math.min(g[2].length,Math.floor(c/5));
    c-=take(0,Math.min(c-fresh,Math.ceil(c/2)));c-=take(1,c-fresh);for(const k of [2,0,1,3])c-=take(k,c)}
  return o;
}
/* interleaving: neighbours from different topics where possible */
function spread(list){const a=list.slice(),o=[];while(a.length){const l=o[o.length-1];let k=l?a.findIndex(q=>q.t!==l.t):0;o.push(a.splice(k<0?0:k,1)[0])}return o}
const topicOf=id=>TOPICS.find(t=>t.id===id);
function mastery(tid){const qs=IDX.filter(q=>q.t===tid);const m=qs.filter(q=>(st.box[q.id]||0)>=2).length;return{m,n:qs.length}}

export { KEY, DAY, GAP, EXMS, st, change, dayOf, today, mark, guessed, logOpen, opened, isDue, isReview, readiness, NEED, spread, addExam, onOther, readExam, writeExam, dropExam, cleanHist, shuffle, smartPick, anyPick, resting, REST_N, REST_T, saveRun, dropRun, getRun, levelDone, topicOf, mastery };
