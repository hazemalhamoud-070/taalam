/* Road School (مدرسة الطريق) — views and router; owner: architect (shared with UI/A11Y for small fixes). See docs/ARCHITECTURE.md for ownership. */
import { SIGNS as SIGNS0, SIGN_INFO, SHAPE_OF } from './signs.js';
import { SCN } from './scenes.js';
import { LANGS, UI, LOOK, SHAPE, countQ, countR } from './i18n.js';
import { TOPICS, MISTAKES } from './data/topics.js';
import { IDX, DB, load } from './data/lazy.js';
import { ruleKey, ruleOf } from './rules.js';
import { st, change, dayOf, today, shuffle, smartPick, anyPick, resting, REST_N, REST_T, saveRun, dropRun, getRun, levelDone, spread, topicOf, mastery, mark, guessed, logOpen, opened, isDue, isReview, readiness, NEED, addExam, onOther, readExam, writeExam, dropExam, EXMS } from './store.js';

/* ---------- Language helpers ---------- */
let L=st.set.lang in LANGS?st.set.lang:'ar';
const T=(k,v)=>{let s=(UI[L][k]??UI.ar[k]);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s};
const tx=(q,l)=>{const r=q.L[l||L];return{q:r[0],o:r[1],e:r[2]}};
const cq=n=>countQ[L](n), cr=n=>countR[L](n);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* content with Latin words or numbers inside Arabic: each run stands on its own (bdi), so "A، B", "5، 10" or "A > B" always reads from
   right to left. Kept together: words of one Dutch phrase, 1,6 · 7:45 · 7.00-10.00 · 6-19 h · 80 km/u · P+R; and a number with كم/س on one line */
const RUN=/(\d(?:[\d.,:]*\d)?(?:\s?[-–]\s?\d(?:[\d.,:]*\d)?)?%?(?:\s?(?:km\/[uh]|mm|cm|kg|min|h)(?![A-Za-z]))?|[A-Za-z][\wÀ-ɏ]*(?:['’.-][a-zÀ-ɏ]+|-[A-Z][a-zÀ-ɏ]+|\+[A-Z](?![a-z]))*(?:\s(?=[A-Za-z]*[a-zÀ-ɏ]{2})[A-Za-zÀ-ɏ][\wÀ-ɏ'’-]*|\s\d+ min)*)(\s?كم\/س)?/g;
const bx=(s,l=L)=>{const e=String(s);if(l!=='ar')return esc(e);let o='',at=0;
  for(const m of e.matchAll(RUN)){const b=`<bdi>${esc(m[1])}</bdi>`;o+=esc(e.slice(at,m.index))+(m[2]?`<span class="nb">${b}${m[2]}</span>`:b);at=m.index+m[0].length}
  return o+esc(e.slice(at))};
const helpL=()=>st.set.help&&st.set.help!==L?st.set.help:'';
const hspan=(s,l)=>`<div class="help" dir="${LANGS[l].dir}" lang="${l}">${bx(s,l)}</div>`;
const srcLabel=q=>{if(!q.src)return topicOf(q.t).n[L];const [a,b]=q.src.split('·');return T('examSrc',{a,b})};
const LET='ABCD';
/* A11Y: SIGNS[k] is decorative (aria-hidden, sits next to visible text); signImg(k) is a named picture.
   While the question is open the name would be the answer, so then it says only what one sees: shape, colours and the text on the sign */
const deco=v=>v.replace('<svg ','<svg aria-hidden="true" focusable="false" ').replace(' role="img"','');
const SIGNS=new Proxy(SIGNS0,{get:(o,k)=>typeof o[k]==='string'?deco(o[k]):o[k]});
const signLook=k=>[SHAPE[L][k==='H2'?'blueX':SHAPE_OF[k]]||T('aPic'),...[...SIGNS0[k].matchAll(/<text[^>]*>([^<]+)</g)].map(m=>m[1])].join(' · ');
const signImg=(k,full)=>{const v=SIGNS0[k];return v.replace('<svg ',`<svg aria-label="${esc(full?T(SHAPE_OF[k]?'aSign':'aPicN',{n:SIGN_INFO[k]||k}):signLook(k))}" `).replace(/^<svg (?![^>]*role=)/,'<svg role="img" ')};
const sceneImg=(img)=>{const v=SCN(img,T('you')).replace(/ role="img"/g,'');return v.replace('<svg ',`<svg role="img" aria-label="${esc(T('aScene'))}" `)};

/* ---------- Pictures ---------- */
/* A picture may have two forms: a neutral one while asking and the full one after the answer. Signs: 'ASK>FULL', '>FULL' = no picture
   while asking. Scenes: the spec is the full form, spec.ask holds the changes while asking (or a sign, or ''). */
const askOf=i=>typeof i==='string'?i.split('>')[0]:i&&i.ask!=null?typeof i.ask==='string'?i.ask:{...i,...i.ask}:i;
const fullOf=i=>typeof i==='string'?i.split('>').pop():i;
/* full = the form after the answer (also in lessons and reviews) */
function pic(img0,full,cls){
  const img=full?fullOf(img0):askOf(img0);
  if(img&&typeof img==='object')return `<div class="${cls||'qscene'}">${sceneImg(img)}</div>`;
  if(img&&SIGNS0[img])return `<div class="${cls?cls+' sg':'qsign'}">${signImg(img,full)}</div>`;
  return '';
}
/* the picture of a question: its own one from js/data/pics.js when there is one, else q.img */
function picQ(q,full){
  const o=DB.drawPic&&Object.prototype.hasOwnProperty.call(DB.PICS,q.id)?DB.PICS[q.id]:null;
  if(o){const k=full?o.full||o.ask:o.ask;if(!k)return '';const v=DB.drawPic(k);if(v)return `<div class="qscene" role="img" aria-label="${esc(full&&SIGN_INFO[fullOf(q.img)]?T('aPicN',{n:SIGN_INFO[fullOf(q.img)]}):T('aPic'))}">${v}</div>`}
  return pic(q.img,full);
}
/* the scene that plays after the answer (js/sim.js). id: a question or a rule 'topic.number'; alt: the wrong option that was chosen */
const hasSim=id=>!!DB.play&&Object.prototype.hasOwnProperty.call(DB.SIMS,id);
const simCap=s=>{const n=k=>k==='me'?T('you'):DB.CAP[k]?DB.CAP[k][L]:k||'',t=DB.CAP[s[1]][L].replace('{x}',n(s[2])).replace('{y}',n(s[3]));return bx(L==='ar'?t:t.charAt(0).toLocaleUpperCase(L)+t.slice(1))};
function simIn(el,id,spec,alt,auto){
  try{DB.play(el,{spec,def:DB.SIMS[id],you:T('you'),cap:simCap,T,ic,alt,auto});return true}catch(e){return false}
}
/* in reviews and lessons: the still picture with a button; many can be on one page, so nothing starts by itself */
const simBtn=(id,alt)=>hasSim(id)?`<button class="tbtn sim-go" data-sim="${esc(id)}"${alt!=null?` data-alt="${alt}"`:''}>${ic('play')}<span>${T('simPlay')}</span></button>`:'';
function bindSim(root,specOf){root.querySelectorAll('.sim-go').forEach(b=>b.onclick=()=>{const id=b.dataset.sim,spec=specOf(id),box=document.createElement('div'),old=b.previousElementSibling;box.className='sim-box';
  b.before(box);if(!simIn(box,id,spec,b.dataset.alt!=null?+b.dataset.alt:null,'tap')){box.remove();b.remove();return}
  if(old&&typeof spec!=='string')old.remove();b.remove();box.querySelector('button')?.focus({preventScroll:true});(box.querySelector('.sim-v')||box).scrollIntoView({block:'nearest'})})}
/* after the answer: the scene plays in the place of the picture. Where picture and text stand above each other (phones) it moves below the
   verdict, so it is on the screen together with the explanation. A question with a sign keeps the sign and gets the scene as well;
   so does a phone held sideways, where the picture has scrolled away */
function playScene(q,k,auto){
  if(!hasSim(q.id))return;const fb=document.getElementById('fb'),pb=app.querySelector('.q-pic'),grid=getComputedStyle(app.querySelector('.q')).display==='grid',own=typeof q.img==='string'||grid&&innerHeight<480,box=pb&&!own?pb:document.createElement('div');box.classList.add('q-pic');
  const keep=box.innerHTML;if(!simIn(box,q.id,q.img,k!=null&&k!==q.a?k:null,auto)){box.innerHTML=keep;return}
  if(box!==pb||!grid){if(fb&&fb.firstElementChild)fb.firstElementChild.after(box);else (fb||document.getElementById('card')).append(box)}
}

/* ---------- Speech ---------- */
const canSpeak='speechSynthesis' in window;
let voices=[];
if(canSpeak){const lv=()=>{voices=speechSynthesis.getVoices()};lv();speechSynthesis.onvoiceschanged=lv}
function hasVoice(l){const p=LANGS[l].tts.slice(0,2);return voices.some(v=>v.lang&&v.lang.toLowerCase().startsWith(p))}
function speak(text,l){
  if(!canSpeak)return;speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);u.lang=LANGS[l||L].tts;u.rate=.9;
  const p=u.lang.slice(0,2),v=voices.find(v=>v.lang&&v.lang.toLowerCase().startsWith(p));if(v)u.voice=v;
  speechSynthesis.speak(u);
}
const stopSpeak=()=>{if(canSpeak)speechSynthesis.cancel()};
const ic=n=>window.TI?window.TI.svg(n):'';
const IC={get spk(){return ic('speaker')},get bulb(){return ic('bulb')}};
/* in the order on the screen, so the letters match */
function qSpeech(q,order){const r=tx(q);return r.q+'. '+order.map((k,i)=>LET[i]+': '+r.o[k]).join('. ')}

/* ---------- Shell ---------- */
/* In-page yes/no (the viewer blocks window.confirm) */
let shutAsk=null; /* closes an open question without choosing */
/* stay = the answer 'yes' loses something: then 'no' is the main button and has the focus */
function ask(msg,yes,yesL,noL,no,stay){if(shutAsk)shutAsk();
  const ret=document.activeElement;const d=document.createElement('div');d.className='askbg';
  d.innerHTML=`<div class="askbox" role="alertdialog" aria-modal="true" aria-labelledby="ask-msg"><p id="ask-msg"></p><div class="row"><button class="btn ${stay?'':'ghost'}" data-a="0"></button><button class="btn ${stay?'ghost':''}" data-a="1"></button></div></div>`;
  d.querySelector('p').textContent=msg;d.querySelector('[data-a="1"]').textContent=yesL||(typeof T==='function'?T('yesB'):'نعم');d.querySelector('[data-a="0"]').textContent=noL||(typeof T==='function'?T('noB'):'لا');
  const bs=[...d.querySelectorAll('button')];
  const close=(back=true)=>{shutAsk=null;d.remove();document.removeEventListener('keydown',key,true);if(back&&ret&&ret.isConnected)ret.focus()};
  const key=e=>{if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='Tab'){e.preventDefault();const i=bs.indexOf(document.activeElement);bs[(i+(e.shiftKey?bs.length-1:1))%bs.length].focus()}};
  d.onclick=e=>{if(e.target===d)close()};bs[0].onclick=()=>{close(!no);if(no)no()};bs[1].onclick=()=>{close(false);yes()};
  document.addEventListener('keydown',key,true);document.body.appendChild(d);shutAsk=close;bs[stay?0:1].focus()}

const app=document.getElementById('app');
let tick=()=>{},timerId=null,rerender=()=>home(),inExam=false,nav=0;
/* page mode for phones: 'focus' = a question run (no tab bar, no section switch), 'sub' = a lesson (no tab bar) */
const setMode=m=>{document.body.classList.toggle('focus',m==='focus');document.body.classList.toggle('sub',m==='sub')};
function clearTimer(){if(timerId){clearInterval(timerId);timerId=null}}
document.addEventListener('visibilitychange',()=>tick());addEventListener('pageshow',()=>tick());
function applyShell(){
  const h=document.documentElement;h.lang=L;h.dir=LANGS[L].dir;document.body.dir=LANGS[L].dir;
  document.body.classList.toggle('sz2',st.set.size==2);document.body.classList.toggle('sz3',st.set.size==3);document.body.classList.toggle('ease',!!st.set.ease);
  document.getElementById('brand-name').textContent=T('brand');document.title=(L==='ar'?'امتحان القيادة النظري بالعربية':T('heroT'))+' | '+T('brand');
  const lg=document.getElementById('langs');lg.setAttribute('role','group');lg.setAttribute('aria-label',T('lang'));
  lg.innerHTML=Object.keys(LANGS).map(k=>`<button class="sh-btn" data-l="${k}" lang="${k}" title="${LANGS[k].n}" aria-label="${LANGS[k].s} ${LANGS[k].n}" aria-pressed="${k===L}">${LANGS[k].s}</button>`).join('');
  document.getElementById('hdr-set').setAttribute('aria-label',T('tab_set'));document.getElementById('hdr-set').title=T('tab_set');
  document.getElementById('tabbar').setAttribute('aria-label',T('aNav'));
  const sk=document.querySelector('.skip');if(sk)sk.textContent=T('aSkip');
  document.getElementById('sw').setAttribute('aria-label',T('swA'));document.getElementById('sw-lang').textContent=T('swLang');document.getElementById('sw-drive').textContent=T('swDrive');
  document.querySelectorAll('#langs button').forEach(b=>b.onclick=()=>setLang(b.dataset.l));
}
const setLang=l=>{L=l;change(s=>{s.set.lang=L;if(s.set.help===L)s.set.help=''});applyShell();stopSpeak();rerender()};
const go=(fn)=>{nav++;fresh();rerender=fn;stopSpeak();fn();window.scrollTo(0,0)};
/* A11Y: views replace #app/#tabbar with innerHTML. When that drops keyboard focus, put it back on the
   same control in the new markup (same id / data-k / data-tab / data-i), else on <main> so screen
   readers and Tab continue from the new view instead of from the top of the page. */
let lastF=null;
const fKey=el=>el&&(el.id?'#'+el.id:['k','tab','i','t','v','l'].map(a=>el.dataset&&el.dataset[a]!=null?`[data-${a}="${el.dataset[a]}"]`:'').find(Boolean))||null;
document.addEventListener('focusin',e=>{if(e.target!==app)lastF=fKey(e.target)});
const refocus=()=>{if(!lastF)return;const a=document.activeElement;if(a&&a!==document.body&&a.isConnected)return;if(document.querySelector('.askbg'))return;
  let el=null;try{el=lastF&&document.querySelector('#app '+lastF+',#tabbar '+lastF)}catch{}
  if(el&&!el.disabled)el.focus({preventScroll:true});else app.focus({preventScroll:true})};
/* progress widths go through CSSOM, so the page needs no inline styles (strict CSP in index.html) */
const widths=()=>app.querySelectorAll('.road i[data-w]').forEach(i=>{i.style.width=i.dataset.w+'%'});
new MutationObserver(()=>{widths();refocus()}).observe(app,{childList:true});

/* ---------- Views, addresses and the phone back button ----------
   Every view gets its own history entry {n: entry id, prev: key of the entry below}. views keeps the live view of an
   entry, so "back" out of Settings returns to the same question of the same exam. Addresses come from a fixed list. */
let cur='',curKey='',seq=0,examN='';
const views=new Map(),scrolls=new Map();
const ROUTES={'':()=>home(),lessons:()=>lessons(),settings:()=>settings(),exams:()=>exams(),smart:()=>run('smart'),flash:()=>run('flash'),
  wrong:()=>{if(IDX.some(isWrong))return run('wrong');setKey('');home();toastEmpty();document.getElementById('none').scrollIntoView({block:'center'})},
  exam:()=>{setKey('');home();if(!readExam())exam()}} /* a running exam is offered on home */;
const keyOf=h=>{const k=String(h||'').replace(/^#/,'');return Object.prototype.hasOwnProperty.call(ROUTES,k)||TOPICS.some(t=>'topic-'+t.id===k)?k:''};
const viewOf=k=>k.startsWith('topic-')?()=>topic(k.slice(6)):ROUTES[k];
const urlOf=k=>location.pathname+location.search+(k?'#'+k:'');
/* another tab changed the progress or the settings: show it, but never under the learner's hands in the middle of a question */
let stale=false;
const fresh=()=>{if(!stale)return;stale=false;L=st.set.lang in LANGS?st.set.lang:'ar';applyShell()};
onOther(what=>{
  if(what==='data')stale=true;
  if(inExam&&!examMine())return examGone();
  if(document.body.classList.contains('focus')||!rerender)return;
  if(what==='data'||rerender===home){fresh();rerender()}
});
const newN=()=>Date.now().toString(36)+'.'+(++seq);
const setKey=k=>{curKey=k;history.replaceState({n:cur,prev:history.state&&history.state.prev},'',urlOf(k))};
/* a drawer or sheet may own the top entry for a moment while it closes: wait for it, else take that entry over */
const mineOnTop=()=>!!(history.state&&history.state.n===cur);
function settle(fn){if(mineOnTop())return fn(false);
  let k=0;const id=setInterval(()=>{if(mineOnTop()||++k>12){clearInterval(id);fn(!mineOnTop())}},25)}
/* new view: to('lessons', fn). A practice run keeps the address of the page it started from */
function to(k,fn){settle(over=>{
  if(rerender)views.set(cur,rerender);scrolls.set(cur,window.scrollY);
  const prev=curKey,n=newN();
  cur=n;curKey=k;history[over?'replaceState':'pushState']({n,prev},'',urlOf(k));go(fn)})}
const open=k=>{if(k.startsWith('topic-'))tried.delete(k.slice(6)); /* a lesson opened anew starts with questions again */
  return k==='exam'?exam():k===curKey&&!inExam&&!document.body.classList.contains('focus')&&k!=='smart'&&k!=='flash'&&k!=='wrong'?go(viewOf(k)):to(k,viewOf(k))};
/* close button of a run, a lesson or Settings: one step back; home when there is nothing below */
const leave=()=>settle(()=>{const p=history.state&&history.state.prev;if(typeof p==='string')history.back();else{setKey('');go(home)}});
const leaveHome=()=>settle(()=>{if(history.state&&history.state.prev==='')history.back();else{setKey('');go(home)}});
const stopExam=()=>{clearTimer();tick=()=>{};inExam=false;views.delete(examN);if(cur===examN)rerender=null;examN=''};
const endExam=()=>{stopExam();dropExam()}; /* null: a dropped exam is not kept for 'forward' */
/* anything that would drop a running exam asks first */
const guard=fn=>inExam?ask(T('cfQuit'),()=>{endExam();fn()},'','',null,true):fn();
addEventListener('popstate',e=>{
  const s=e.state||{};if(s.n&&s.n===cur)return; /* only a drawer closed */
  const landed=keyOf(location.hash),box=shutAsk?{click:()=>shutAsk()}:document.querySelector('dialog.mt-sheet[open] .mt-no');
  if((inExam&&s.n!==examN)||box){ /* stay here: put this view back on top, then ask (or just close the open question) */
    const n=newN(),v=rerender;if(examN===cur)examN=n;views.set(n,v);cur=n;
    history.pushState({n,prev:landed},'',urlOf(curKey));
    if(box)box.click();else ask(T('cfQuit'),()=>{endExam();history.back()},'','',null,true);
    return}
  if(rerender)views.set(cur,rerender);scrolls.set(cur,window.scrollY);
  const known=!!s.n;cur=s.n||newN();curKey=landed;if(!known)history.replaceState({n:cur,prev:''},'',urlOf(landed));
  nav++;stopSpeak();fresh();
  const v=views.get(cur);
  if(v){rerender=v;v();window.scrollTo(0,rerender===v?scrolls.get(cur)||0:0)} /* another view (the exam ended meanwhile): from the top */
  else if(known&&landed==='exam'){setKey('');go(home)}
  else go(enter(landed))});
addEventListener('beforeunload',e=>{if(inExam&&!exSaved){ /* only when the exam could not be saved */e.preventDefault();e.returnValue=''}});
/* links of the side menu (brand/menu.js) */
addEventListener('mt:navigate',e=>{let u;try{u=new URL(e.detail.href,location.href)}catch(x){return}
  const mine=u.origin===location.origin&&u.pathname.replace(/index\.html$/,'')===location.pathname.replace(/index\.html$/,'');
  const k=keyOf(u.hash);if(!mine&&!inExam)return;e.preventDefault();
  setTimeout(()=>{if(!mine)guard(()=>location.assign(u.href));else if(k==='settings')openSettings();else guard(()=>open(k))},60) /* after the drawer has closed and given the focus back */});

/* ---------- Questions arrive after the first screen (js/data/lazy.js) ---------- */
function withQ(fn){
  if(DB.Q)return fn();
  const me=++nav;
  const show=()=>{rerender=show;app.innerHTML=`<section class="w wait"><p role="status">${T('wait')}</p></section>`};show();
  load().then(()=>{if(me===nav)fn()},()=>{if(me!==nav)return;
    const bad=()=>{rerender=bad;app.innerHTML=`<section class="w wait"><p role="alert">${T('noNet')}</p><div class="row"><button class="btn main" id="retry">${T('again')}</button><button class="btn ghost" id="h">${T('toHome')}</button></div></section>`;
      document.getElementById('retry').onclick=()=>withQ(fn);document.getElementById('h').onclick=()=>leaveHome()};bad()});
}
/* Rounds. key: 'level' (the starter questions), 'try-' + lesson, 'topic-' + lesson, 'smart', 'sit', 'wrong', 'due' or 'flash'.
   An unfinished round of the same key goes on where it stopped, also after a reload (js/store.js run) */
const TRY=3,tried=new Map();
/* the starter questions: well-known basics, each from another topic */
const LEVEL=['q13pnz4c','q1n38gvc','qdg3zjn','qxvdi5h','q13m4003'];
/* too few questions left that do not rest: others instead of a repeat */
const fill=(l,n)=>l.length<n?[...l,...smartPick(DB.Q,n-l.length,l)]:l;
/* another question about the same rule as q, else the same topic, else any; never one of the list or almost the same */
const another=(q,list)=>{const key=ruleKey(q),far=DB.Q.filter(x=>x!==q),own=far.filter(x=>x.t===q.t),l=[q,...list];
  return(key&&smartPick(far.filter(x=>ruleKey(x)===key),1,l)[0])||smartPick(own,1,l)[0]||smartPick(far,1,l)[0]||null};
function roundOf(key){
  const [k,tid]=key.split('-'),len=st.set.len;
  if(k==='level')return{label:()=>T('lvT'),opt:{kind:'level'},list:()=>LEVEL.map(id=>DB.Q.find(q=>q.id===id)).filter(Boolean)};
  if(k==='try')return{label:()=>T('tryT'),opt:{kind:'try',end:(m,n)=>{tried.set(tid,{m,n});leave()}},list(){ /* before the rules: a few questions about different rules of the topic */
    const l=smartPick(DB.Q.filter(q=>q.t===tid),999),o=[],ks=new Set();
    for(const q of l){const k=ruleKey(q);if(o.length<TRY&&k&&!ks.has(k)){ks.add(k);o.push(q)}}for(const q of l)if(o.length<TRY&&!o.includes(q))o.push(q);return fill(o,TRY)}};
  if(k==='topic')return{label:()=>T('mixT',{t:topicOf(tid).n[L]}),opt:{tid},list(){ /* two thirds this topic, the rest from topics practised before, mixed, so the rule has to be recognised */
    const n=Math.max(len,8),old=smartPick(DB.Q.filter(q=>q.t!==tid&&st.seen[q.id]),Math.floor(n/3));
    return spread(shuffle(fill([...smartPick(DB.Q.filter(q=>q.t===tid),n-old.length,old),...old],n)))}};
  if(k==='sit')return{label:()=>topicOf('exam').n[L],opt:{},list:()=>smartPick(DB.Q.filter(q=>q.src),Math.max(len,20))};
  if(k==='wrong')return{label:()=>T('wrong'),opt:{},list(){ /* mistakes that still rest wait; when few are left, questions like them */
    const w=DB.Q.filter(isWrong),no=resting(),l=shuffle(smartPick(w,w.length)),n=l.length;
    for(const q of shuffle(w.filter(q=>no.has(q.id)))){const x=l.length<5&&another(q,l);if(x)l.push(x)}
    if(l.length>n)this.opt.note='restN';return fill(l,1)}};
  if(k==='due')return{label:()=>T('dueT'),opt:{},list:()=>fill(spread(smartPick(DB.Q.filter(isReview),len)),1)};
  return{label:()=>T('smart'),opt:{},list:()=>spread(fill(smartPick(DB.Q,len),len))};
}
const run=key=>withQ(()=>{
  if(key==='flash')return flash(getRun(key));
  const r=roundOf(key);let s=getRun(key);
  if(s&&key==='smart'&&s.l.filter(x=>x[0]!=='+').length!==st.set.len)s=null; /* another length was chosen in Settings */
  quiz(s?null:r.list(),r.label,{...r.opt,key},s)});
/* the unfinished round this history entry was showing (reload, or 'forward' to it) */
const runHere=()=>Object.keys(st.run).find(k=>st.run[k].n===cur&&getRun(k));
const enter=k=>{const r=runHere();return r?()=>run(r):viewOf(k)};
const isWrong=q=>st.wrong[q.id]&&(st.box[q.id]||0)<2;
const hasProgress=()=>st.exams.length>0||Object.keys(st.seen).length>0;
const road=(p,cls)=>`<div class="road ${cls||''}"><i data-w="${Math.max(0,Math.min(100,Math.round(p*100)))||0}"></i></div>`;

/* ---------- Home ---------- */
const topicRows=()=>{const any=hasProgress();return `<div class="rows topics">${TOPICS.map(t=>{const m=mastery(t.id);
  return `<button class="topic" data-t="${t.id}">${SIGNS[t.sign]}<span class="tx"><span class="nm">${t.n[L]}</span><span class="meta">${cr(t.rules.length)} · ${any?T('fixedOf',{m:m.m,n:m.n}):cq(m.n)}</span>${any?road(m.m/m.n):''}</span></button>`}).join('')}</div>`};
const HERO='<picture class="art"><source media="(max-width:699px)" srcset="../brand/art/hero-driving-sm.svg" width="780" height="420"><img src="../brand/art/hero-driving.svg" width="1200" height="520" alt="" fetchpriority="high"></picture>';
function home(){
  clearTimer();inExam=false;rerender=home;setTab('home');
  const total=IDX.length,any=hasProgress(),mastered=IDX.filter(q=>(st.box[q.id]||0)>=2).length;
  const wrongN=IDX.filter(isWrong).length,rests=any?resting():null,due=any?IDX.filter(q=>isReview(q)&&!rests.has(q.id)).length:0;
  /* the starter questions stay the first step until they are finished or skipped; then the latest round with an answer in it */
  const lv=getRun('level'),begun=x=>x&&(x.i>0||x.g),open1=Object.keys(st.run).filter(k=>k!=='level'&&k!=='flash'&&getRun(k)&&begun(st.run[k])).sort((a,b)=>st.run[b].t-st.run[a].t)[0];
  const at=x=>({i:x.c[1],n:x.l.filter(id=>id[0]!=='+').length});
  const last=st.exams[st.exams.length-1];
  const dn=st.day.d===today()?st.day.n:0, g=st.set.goal;
  /* the weakest topic: the largest share of answers that are wrong now, only where enough was answered to say so */
  const T1=TOPICS.filter(t=>t.id!=='exam').map(t=>{const qs=IDX.filter(q=>q.t===t.id),a=qs.filter(q=>st.seen[q.id]).length,m=mastery(t.id);return{t,a,on:st.les.includes(t.id),w:a>=5?qs.filter(isWrong).length/a:0,p:m.m/m.n}});
  const weak=T1.filter(x=>x.w>=.4).sort((a,b)=>b.w-a.w)[0],fresh1=T1.find(x=>!x.on),next=weak||fresh1||T1.slice().sort((a,b)=>a.p-b.p)[0];
  const sv=readExam(),over=sv&&sv.end&&sv.end<=Date.now(),cont=()=>to('exam',()=>withQ(()=>startExam(readExam())));
  const R=readiness(),goEx=/^(near|ok|okx)$/.test(R.k)&&!(last&&dayOf(last.d)===today());
  const H=sv?over?{h:T('exOverH'),l:T('exOverL'),b:T('exOverB'),f:cont}
      :{h:T('exH'),l:T('exA',{a:sv.a.filter(x=>x!==null).length,n:sv.ids.length})+' '+exEnd(sv),b:T('exB'),f:cont,drop:1}
    :!st.lv?{h:T(any?'p1':'heroT'),l:begun(lv)?T('exA',{a:lv.c[1],n:lv.l.length}):any?T('p1D'):T('heroL',{c:cq(total)}),b:T(begun(lv)?'goOn':'first'),f:()=>to('',()=>run('level')),alt:1}
    :open1?{h:T('runH'),l:roundOf(open1).label()+'. '+T('exA',{a:at(st.run[open1]).i,n:at(st.run[open1]).n}),b:T('goOn'),f:()=>to(open1.startsWith('topic-')?open1:open1==='smart'||open1==='wrong'?open1:open1.startsWith('try-')?'topic-'+open1.slice(4):'',()=>run(open1)),fresh:1}
    :due?{h:T('dueH',{c:cq(due)}),l:T('dueL'),b:T('dueB'),f:()=>to('',()=>run('due'))}
    :goEx?{h:T('exNowH'),l:T(R.k==='near'?'exNowNear':'exNowOk'),b:T('exNowB'),f:()=>exam()}
    :{h:T('nextH',{t:next.t.n[L]}),l:T(weak?'nextL':next.on?'nextM':'nextN'),b:T('start'),f:()=>open('topic-'+next.t.id)};
  const facts=any?[dn>g?T('today')+' '+cq(dn):T('sDay',{m:dn,n:g}),mastered?T('sMast',{m:mastered,n:total}):'',st.streak.n>1&&st.streak.last===today()?st.streak.n+' '+T('streak'):'',last?T('sLast',{m:last.s,n:last.n}):''].filter(Boolean):[];
  /* from zero to the exam, until the first mock exam; after that only the advice. #mt-start: place for the account card (brand/start.js) */
  const pathBox=()=>{const on=T1.filter(x=>x.on).length,adv=T(last&&dayOf(last.d)===today()?'rd_done':'rd_'+R.k,{c:cq(R.left),n:R.n,m:R.m,s:last?last.s:0,sn:last?last.n:0,sp:last?passOf(last.n):0,t:next.t.n[L]});
    const S=[[st.lv,T('p1'),T(st.lv?'pDone':'p1D')],[on>=T1.length,T('p2'),T('p2D',{m:on,n:T1.length})],[R.k!=='few'&&R.k!=='wide',T('p3'),T('p3D',{m:Math.min(R.n,NEED),n:NEED})],[false,T('p4'),T('examD')]];
    const now=st.lv&&goEx?3:S.findIndex(x=>!x[0]);
    return `<section class="w way"><h2>${T(last?'rdT':'pathT')}</h2>${last?'':`<ol class="path">${S.map(([ok,t,d],k)=>`<li class="${ok?'ok':k===now?'now':''}"${k===now?' aria-current="step"':''}><span class="n" aria-hidden="true">${ok?ic('check'):k+1}</span><span class="tx"><strong>${t}</strong><small>${d}</small></span></li>`).join('')}</ol>`}${any?`<p class="adv">${adv}</p>`:''}<div id="mt-start"></div></section>`};
  const li=(id,icon,t,d)=>`<button class="mode" id="${id}">${ic(icon)}<span class="tx"><strong>${t}</strong><small>${d}</small></span></button>`;
  app.innerHTML=`<section class="hero"><div class="hero-in"><div class="hero-tx">${any||sv?'':`<div class="lng" id="hero-l" role="group" aria-label="${T('lang')}">${Object.keys(LANGS).map(k=>`<button data-l="${k}" lang="${k}" aria-pressed="${k===L}">${LANGS[k].n}</button>`).join('')}</div>`}<h1>${H.h}</h1><p>${H.l}</p><button class="btn main" id="m-next">${H.b}</button>${H.alt?`<button class="btn ghost" id="m-alt">${T('firstAlt')}</button>`:''}${H.drop?`<button class="btn ghost" id="m-drop">${T('exDrop')}</button>`:''}${H.fresh?`<button class="btn ghost" id="m-fresh">${T('runDrop')}</button>`:''}
    ${any?`<div class="facts">${road(dn/g)}<p>${facts.map(f=>`<span>${f}</span>`).join('')}</p></div>`:''}</div>${HERO}</div></section>
  ${pathBox()}
  <section class="w"><h2>${T('howStudy')}</h2>
    <div class="rows modes">
      ${li('m-smart','target',T('smart'),T('smartD',{c:cq(st.set.len)}))}
      ${li('m-exam','exam',T('exam'),T(st.set.calm?'examDC':'examD'))}
      ${last?li('m-hist','list',T('hist'),T('sLast',{m:last.s,n:last.n})):''}
      ${li('m-wrong','repeat',T('wrong'),wrongN?T('wrongN',{c:cq(wrongN)}):T('wrongD'))}
      ${li('m-flash','cards',T('flash'),T('flashD'))}
      ${li('m-exq','drive',T('exSit'),cq(IDX.filter(q=>q.src).length)+(L==='ar'?'، ':', ')+T('exSitD'))}
    </div>
  </section>
  <section class="w"><h2>${T('topics')}</h2>${topicRows()}</section>
  <p class="note w">${T('note')}</p>`;
  const $=id=>document.getElementById(id);
  $('m-next').onclick=H.f;
  if(H.alt)$('m-alt').onclick=()=>{levelDone();open('topic-'+TOPICS[0].id)};
  if(H.fresh)$('m-fresh').onclick=()=>{change(()=>Object.keys(st.run).forEach(k=>{if(k!=='level'&&k!=='flash')delete st.run[k]}));home();app.focus({preventScroll:true})};
  app.querySelectorAll('#hero-l button').forEach(b=>b.onclick=()=>setLang(b.dataset.l));
  if(H.drop)$('m-drop').onclick=()=>ask(T('cfDrop'),()=>{dropExam();home();app.focus({preventScroll:true})},'','',null,true);
  if(last)$('m-hist').onclick=()=>open('exams');
  $('m-smart').onclick=()=>open('smart');
  $('m-exam').onclick=()=>exam();
  $('m-wrong').onclick=()=>wrongN?open('wrong'):toastEmpty();
  $('m-flash').onclick=()=>open('flash');
  $('m-exq').onclick=()=>to('',()=>run('sit'));
  app.querySelectorAll('.topic').forEach(b=>b.onclick=()=>open('topic-'+b.dataset.t));
}
function toastEmpty(){if(document.getElementById('none'))return;document.getElementById('m-wrong').insertAdjacentHTML('afterend',`<p class="tip" id="none" role="status"><span><b>${T('noWrong')}</b> ${T('noWrongD')}</span></p>`)}

/* ---------- Lessons tab (replaces the old bank tab) ---------- */
function lessons(){
  clearTimer();inExam=false;rerender=lessons;setTab('lessons');
  app.innerHTML=`<section class="w"><h1>${T('lessonsT')}</h1><p class="lead">${T('lessonsL')}</p>${topicRows()}</section>
  <section class="w lessons">
    <h2>${T('lessons')}</h2>
    <p class="lead">${T('lessonsD')}</p>
    <ul class="rows">${MISTAKES.map(([s,m])=>`<li>${s?`<span class="src">${T('examSrc',{a:s.split('·')[0],b:s.split('·')[1]})}</span> `:''}${bx(m[L])}</li>`).join('')}</ul>
    <div class="row"><button class="btn main" id="m-exq">${T('exq',{n:IDX.filter(q=>q.src).length})}</button></div>
  </section>
  <section class="w methods">
    <h2>${T('methods')}</h2>
    <ul class="rows">${UI[L].M.map(m=>{const k=m.indexOf(':');return `<li><b>${bx(m.slice(0,k+1))}</b>${bx(m.slice(k+1))}</li>`}).join('')}</ul>
    <div class="row"><button class="btn ghost" id="m-set">${T('settings')}</button></div>
  </section>`;
  app.querySelectorAll('.topic').forEach(b=>b.onclick=()=>open('topic-'+b.dataset.t));
  document.getElementById('m-exq').onclick=()=>to('lessons',()=>run('sit'));
  document.getElementById('m-set').onclick=()=>open('settings');
}

/* ---------- Tab bar (bottom on phones, a plain row under the header on desktop) ---------- */
const TABS=[['home','home'],['lessons','lessons'],['exam','exam'],['set','settings']];
let curTab='home';
function setTab(k){if(k)curTab=k;setMode('');const el=document.getElementById('tabbar');if(!el)return;
  el.innerHTML=`<div class="in">${TABS.map(([id,n])=>`<button class="tab ${id===curTab?'on':''}" data-tab="${id}" aria-current="${id===curTab?'page':'false'}">${ic(n)}<span>${T('tab_'+id)}</span></button>`).join('')}</div>`;
  refocus();el.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{const t=b.dataset.tab;t==='set'?openSettings():guard(()=>open(t==='home'?'':t))});
}

/* ---------- Topic lesson ---------- */
const xBtn=(id,label,icon)=>`<button class="ib" id="${id}" aria-label="${label}" title="${label}">${ic(icon||'close')}</button>`;
function topic(tid){
  const t=topicOf(tid);rerender=()=>topic(tid);const hl=helpL();setMode('sub');
  const li={ar:0,tr:1,nl:2},head=`<div class="l-head">${SIGNS[t.sign]}<div><h1>${t.n[L]}</h1>`;
  if(!tried.has(tid)){ /* questions first, the rules after */
    app.innerHTML=`<section class="w lesson"><div class="q-top">${xBtn('back',T('back'),'back')}</div>${head}<p class="lead">${T('tryL',{c:cq(TRY)})}</p></div></div>
    <ol class="path"><li class="now" aria-current="step"><span class="n" aria-hidden="true">1</span><span class="tx"><strong>${T('tryT')}</strong><small>${cq(TRY)}</small></span></li><li><span class="n" aria-hidden="true">2</span><span class="tx"><strong>${T('rulesT')}</strong><small>${cr(t.rules.length)}</small></span></li><li><span class="n" aria-hidden="true">3</span><span class="tx"><strong>${T('mix')}</strong><small>${T('mixD')}</small></span></li></ol>
    </section><div class="bar"><div class="w"><button class="btn main" id="try">${T('tryB')}</button><button class="btn ghost" id="skip">${T('trySkip')}</button></div></div>`;
    document.getElementById('try').onclick=()=>{opened(tid);to(curKey,()=>run('try-'+tid))};
    document.getElementById('skip').onclick=()=>{opened(tid);tried.set(tid,null);go(()=>topic(tid))};
    document.getElementById('back').onclick=()=>leave();return}
  const tr=tried.get(tid);
  app.innerHTML=`<section class="w lesson">
  <div class="q-top">${xBtn('back',T('back'),'back')}<span class="spacer"></span><button class="tbtn" id="all">${IC.spk}<span>${T('listenAll')}</span></button></div>
  ${head}<p class="lead">${tr?T('tryR',{m:tr.m,n:tr.n})+' ':''}${T('readRules')}</p></div></div>
  <div class="tip">${IC.bulb}<div><b>${T('tip')}</b><br>${bx(t.tip[L])}${hl?hspan(t.tip[hl],hl):''}</div></div>
  <ol class="rules">${t.rules.map((r,i)=>`<li class="rule"><div class="r-tx"><span class="k" aria-hidden="true">${i+1}</span><div><p>${bx(r[li[L]])}</p>${hl?hspan(r[li[hl]],hl):''}<p class="nl" lang="nl" dir="ltr">${esc(r[3])}</p><button class="tbtn" data-r="${i}">${IC.spk}<span>${T('listen')}</span></button></div></div><div class="r-pic" data-rule="${tid}.${i}">${pic(r[4],true,'pic')}</div></li>`).join('')}</ol>
  </section><div class="bar"><div class="w"><button class="btn main" id="go">${T('mixB')}</button></div></div>`;
  const rs=()=>{app.querySelectorAll('.r-pic').forEach(d=>{if(!d.querySelector('.sim-go'))d.insertAdjacentHTML('beforeend',simBtn(d.dataset.rule))});bindSim(app,id=>t.rules[+id.split('.')[1]][4])};
  if(DB.Q)rs();else load().then(()=>{if(app.querySelector(`[data-rule="${tid}.0"]`))rs()},()=>{});
  document.getElementById('all').onclick=()=>speak(t.rules.map(r=>r[li[L]]).join('. '));
  app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>speak(t.rules[+b.dataset.r][li[L]]));
  document.getElementById('go').onclick=()=>to(curKey,()=>run('topic-'+tid));
  document.getElementById('back').onclick=()=>leave();
}

/* ---------- Question layout, shared by practice, learn card, exam and flashcards ----------
   top row (close, count, tools) · road progress · picture · text and options · action bar (sticky on phones) */
/* full = the answer is already on the screen (flashcard turned over); say = the count in words for screen readers */
function qView(q,{idx,n,label,cat,count,say,full,tools,x='quit',xl,body,bar,cls,after}){
  const p=picQ(q,full);
  return `<div class="q ${cls||''} ${p?'':'nopic'}"><h1 class="sr-only">${esc(label)} · ${esc(say||count)}</h1>
  <div class="q-top">${xBtn(x,xl||T('quit'))}<span class="q-n">${esc(count)}</span><span class="spacer"></span>${tools}</div>
  ${n?road(idx/n):''}
  ${p?`<div class="q-pic">${p}</div>`:''}
  <div class="q-body"><p class="q-cat">${p?'':`<span class="q-sg">${SIGNS[topicOf(q.t).sign]}</span>`}${esc(cat)}</p>${body}</div>
  <div class="bar" id="bar">${bar||''}</div>${after||''}</div>`;
}
const qText=q=>{const hl=helpL();return `<div class="qtext">${bx(tx(q).q)}</div>${hl?hspan(tx(q,hl).q,hl):''}`};
const tool=(id,icon,label)=>`<button class="tbtn" id="${id}">${ic(icon)}<span>${label}</span></button>`;
function optBtns(q,order,cls,pressed){
  const r=tx(q),hl=helpL(),h=hl?tx(q,hl).o:null;
  return order.map((k,i)=>`<button class="opt ${cls?cls(k):''}" data-k="${k}"${pressed?` aria-pressed="${!!pressed(k)}"`:''}><span class="ltr">${LET[i]}</span><span>${bx(r.o[k])}${h?hspan(h[k],hl):''}</span></button>`).join('');
}
/* right / wrong is shown by colour, by the icon in the disc and as text for screen readers */
function markOpt(el,ok){el.classList.add(ok?'ok':'bad');const d=el.querySelector('.ltr');d.innerHTML=ic(ok?'check':'cross')+`<span class="sr-only">${T(ok?'correct':'wrongA')}: </span>`}
/* bring the explanation above the sticky bar; no jump when it is already visible */
function reveal(el){const b=document.getElementById('bar');if(!el)return;const over=el.getBoundingClientRect().bottom-(innerHeight-(b?b.offsetHeight:0));
  if(over>0)window.scrollBy({top:Math.min(over+16,el.getBoundingClientRect().top-70),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}

/* answers below the edge of a short screen: a small pointer to them (for the eyes only: keyboard and screen reader get there anyway) */
let cueAt=()=>{};
addEventListener('scroll',()=>cueAt(),{passive:true});addEventListener('resize',()=>cueAt());
function cue(){const last=[...app.querySelectorAll('.q .opts .opt')].pop();if(!last)return;
  const b=document.createElement('button');b.className='more';b.tabIndex=-1;b.setAttribute('aria-hidden','true');b.innerHTML=`<span>${T('more')}</span>${ic('arrow')}`;
  const low=()=>{const n=document.getElementById('bar');return innerHeight-(n&&getComputedStyle(n).position==='sticky'?n.offsetHeight:0)};
  b.onclick=()=>window.scrollBy({top:last.getBoundingClientRect().bottom-low()+12,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  app.querySelector('.q-top .spacer').after(b); /* upright: fixed above the buttons; sideways: a word in the top row, so it covers nothing (css .more) */
  cueAt=()=>{if(!b.isConnected){cueAt=()=>{};return}b.style.bottom=innerHeight-low()+'px';b.hidden=last.getBoundingClientRect().bottom<=low()+4};cueAt()}

/* yes/no keeps its order, everything else is mixed */
const orderOf=q=>{const k=[...q.L.ar[1].keys()];return q.L.ar[1]===DB.YN.ar?k:shuffle(k)};
/* the first hint says where to look, never what the answer is: by topic, for a mixed situation by the kind of picture */
const lookAt=q=>{const p=askOf(q.img),o=p&&typeof p==='object'?p.k:'';return LOOK[L][q.t==='exam'?({x:'prio',t:'prio',o:'prio',h:'highway'})[o]||(p&&!o?'signs':'exam'):q.t==='prio'&&p&&!o?'signs':q.t]};
/* after the answer: right or wrong, what was chosen, why, the golden rule and its Dutch exam word */
const LI={ar:0,tr:1,nl:2};
function whyBox(q,k,ok,help){
  const r=tx(q),hl=helpL(),g=ruleOf(q);
  return `<div class="why ${ok?'good':'miss'}"><b>${ok?T(help?'okHint':'correct'):T('wrongA')}</b>${ok?'':`<p class="yours">${T('youSaid')} <s>${bx(r.o[k])}</s><br>${T('itIs')} <strong>${bx(r.o[q.a])}</strong></p>`}<p>${bx(r.e)}</p>${hl?hspan(tx(q,hl).e,hl):''}</div>
  ${g?`<div class="rl"><b>${T('ruleT')}</b><p>${bx(g[LI[L]])}</p>${hl?hspan(g[LI[hl]],hl):''}<p class="nlw">${T('nlWord')} <span lang="nl" dir="ltr">${esc(g[3])}</span></p></div>`:''}`}
/* wrong answers per topic since the last offer of "another question about this rule" */
const fails={};

/* ---------- Practice quiz (adaptive) ----------
   The question comes first, always; explanation, rule and tips only after the answer.
   A missed, hinted or guessed question asks for an extra one later in the round, with at least two others in between: the question itself
   when it has rested long enough (js/store.js resting), else another about the same rule. A round never grows by more than a third:
   what does not fit comes in a next round (smartPick). list: {q, x: 1 = extra, 0 = one of the round itself} */
const extraMax=n=>Math.max(2,Math.round(n/3)),BETWEEN=3;
/* opt.key: see roundOf; opt.kind: 'try' (before a lesson; opt.end(right, answered) leads to the rules), 'level' (the starter questions),
   else a normal round; sv = the saved round to go on with (js/store.js getRun) */
function quiz(list0,label,opt={},sv){
  clearTimer();
  if(sv){const by=new Map(DB.Q.map(q=>[q.id,q]));list0=sv.l.map(id=>by.get(id.replace('+','')));
    if(!list0.every(Boolean)||list0[sv.i].L.ar[1].length!==sv.o.length){dropRun(opt.key);return run(opt.key)}}
  const lab=()=>typeof label==='function'?label():label;const list=list0.map((q,k)=>({q,x:sv&&sv.l[k][0]==='+'?1:0})),N=list.filter(e=>!e.x).length,plain=!opt.kind;
  let i=sv?sv.i:0,[score,answered,hinted,again,againOk]=sv?sv.c:[0,0,0,0,0];const wrongT=sv?{...sv.w}:{},got={};
  const st0={},endL=()=>i+1<list.length?T('nextQ'):T(opt.kind==='try'?'toRules':'result');
  if(sv){st0[i]=[...sv.o].map(Number);st0['H'+i]={n:sv.h[0],gone:sv.h[1]};
    const g=sv.g;if(g)got[i]={k:g.k,box:g.b,due:g.d,guess:!!g.u,ent:list[g.e]||null,extra:g.x,nq:DB.Q.find(q=>q.id===g.q),same:!!g.s}}
  const n0=cur; /* the history entry of this round */
  const keep=()=>{const h=st0['H'+i],g=got[i];saveRun(opt.key,{t:Date.now(),n:n0,l:list.map(e=>(e.x?'+':'')+e.q.id),i,o:st0[i].join(''),h:[h.n,h.gone??-1],
    g:g?{k:g.k,b:g.box,d:g.due,u:g.guess?1:0,e:g.ent?list.indexOf(g.ent):-1,x:g.extra||'',q:g.nq?g.nq.id:'',s:g.same?1:0}:null,c:[score,answered,hinted,again,againOk],w:wrongT})};
  const extras=()=>list.filter(e=>e.x),room=()=>extras().length<extraMax(N);
  const later=q=>{const at=Math.min(i+1+(list.length-i-1>REST_N?REST_N:BETWEEN),list.length);if(!room()||at-i<3)return null;const e={q,x:1};list.splice(at,0,e);return e};
  const count=w=>{const l=extras(),e=list[i];if(e.x)return T('cntX',{i:l.indexOf(e)+1,n:l.length});
    return T('ofN',{i:list.slice(0,i+1).filter(e=>!e.x).length,n:N})+(l.length?' '+(w?T('cntP',{n:l.length}):'· \u200e+'+l.length):'')};
  const cnt=()=>{const c=app.querySelector('.q-n');if(c)c.textContent=count()};
  /* a question that rests by now (missed a moment ago, or answered in another round) makes place for another */
  const settleQ=()=>{while(i<list.length&&!got[i]&&!st0[i]){const e=list[i];if(!resting().has(e.q.id))return;
    const x=another(e.q,list.filter(o=>o!==e).map(o=>o.q));if(!x)return;e.q=x}};
  const render=()=>{
    rerender=render;stopSpeak();
    settleQ();if(i>=list.length)return done();
    const q=list[i].q,first=!st0[i];
    const order=st0[i]||(st0[i]=orderOf(q)),h=st0['H'+i]||(st0['H'+i]={n:0,gone:-1});
    if(first)keep();
    setMode('focus');
    app.innerHTML=qView(q,{idx:i,n:list.length,label:lab(),cat:srcLabel(q)===lab()?lab():lab()+' · '+srcLabel(q),count:count(),say:count(1),
      tools:tool('say','speaker',T('listen'))+(opt.kind==='level'?'':tool('hint','bulb',T('hint'))),
      body:`${opt.note&&!answered?`<p class="small">${T(opt.note)}</p>`:''}${qText(q)}<div class="opts">${optBtns(q,order)}</div><div id="fb" aria-live="polite"></div>`});
    document.getElementById('say').onclick=()=>speak(qSpeech(q,order));
    /* hint 1: what to look at; hint 2 (three options or more): one wrong option goes */
    const showHint=()=>{if(!h.n)return;const hb=document.getElementById('hint');if(hb)hb.disabled=true;
      const g=h.n>1&&[...app.querySelectorAll('.opt')].find(b=>+b.dataset.k===h.gone);if(g){g.disabled=true;g.classList.add('gone')}
      document.getElementById('fb').innerHTML=`<div class="tip">${IC.bulb}<div><b>${T('look')}</b><br>${bx(lookAt(q))}${order.length>2&&h.n<2?`<br><button class="tbtn" id="hint2">${ic('cross')}<span>${T('hint2')}</span></button>`:''}<p class="small">${T('hintNote')}</p></div></div>`;
      const b2=document.getElementById('hint2');if(b2)b2.onclick=()=>{h.n=2;h.gone=shuffle(order.filter(k=>k!==q.a))[0];keep();showHint();app.querySelector('.opt:not(.gone)').focus({preventScroll:true})}};
    const hb0=document.getElementById('hint');if(hb0)hb0.onclick=()=>{h.n=1;keep();showHint();reveal(document.getElementById('fb'))};
    const pick=(k,replay)=>{
      const ok=k===q.a,help=h.n>0;let extra='';
      if(replay)extra=got[i].extra;
      else{if(list[i].x){again++;if(ok)againOk++}else{if(ok)score++;answered++;if(help)hinted++}
        mark(q,ok,{help});const g=got[i]={k,box:st.box[q.id],due:st.due[q.id]};
        if(!ok){wrongT[q.t]=(wrongT[q.t]||0)+1;fails[q.t]=(fails[q.t]||0)+1}
        if(plain&&(!ok||help)&&st.set.retry)extra=g.extra=later(q)?'retryNote':'retryLate';
        if(plain&&!ok&&fails[q.t]>1&&room()){ /* the second miss in this topic: another question about the same rule, or else the same topic */
          const key=ruleKey(q);g.nq=another(q,list.map(e=>e.q))||undefined;g.same=!!(g.nq&&key&&ruleKey(g.nq)===key);fails[q.t]=0}
        keep()}
      if(extra)extra=`<p class="small">${T(extra)}</p>`;cnt();
      app.querySelectorAll('.opt').forEach(x=>{x.disabled=true;const kk=+x.dataset.k;if(kk===q.a)markOpt(x,true);else if(kk===k)markOpt(x,false)});
      const hb=document.getElementById('hint');if(hb)hb.disabled=true;
      app.querySelector('.more')?.remove();const r=tx(q),G=got[i],tn=topicOf(q.t);
      /* now the full picture may be seen: in its own place, or under the explanation when there was none */
      const pb=app.querySelector('.q-pic'),fp=picQ(q,true);if(pb)pb.innerHTML=fp;
      document.getElementById('fb').innerHTML=`${whyBox(q,k,ok,help)}${!pb&&fp?`<div class="q-pic">${fp}</div>`:''}${extra}${G.nq?`<div class="tip">${IC.bulb}<div><b>${T('twice',{t:tn.n[L]})}</b><br>${ruleOf(q)?T('twiceR'):bx(tn.tip[L])}<br><button class="btn ghost" id="same">${T(G.same?'sameR':'sameT')}</button></div></div>`:''}
        ${ok&&!help&&plain?`<div class="seg" id="conf" role="group" aria-label="${T('answer')}"><button data-c="1">${T('sure')}</button><button data-c="0">${T('guess')}</button></div>`:''}`;
      playScene(q,k,!replay);
      document.getElementById('bar').innerHTML=`<button class="btn main" id="nx">${endL()}</button><button class="ib" id="saye" aria-label="${T('listen')}" title="${T('listen')}">${IC.spk}</button>`;
      /* "I guessed" can be taken back: got[i] keeps the strength of the right answer and the extra round it asked for */
      const g=got[i],seg=()=>{document.querySelectorAll('#conf button').forEach(x=>{const on=(x.dataset.c==='0')===!!g.guess;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
        const n=document.getElementById('gn');if(!g.guess)n?.remove();else if(!n)document.getElementById('conf').insertAdjacentHTML('afterend',`<p class="small" id="gn">${T(g.ent?'guessNote':'retryLate')}</p>`);cnt();
        document.getElementById('nx').textContent=endL()};
      if(document.getElementById('conf')){seg();document.querySelectorAll('#conf button').forEach(c=>c.onclick=()=>{
        const guess=c.dataset.c==='0';if(guess===!!g.guess)return;g.guess=guess;
        guessed(q,guess,g);
        if(guess)g.ent=st.set.retry?later(q):null;
        else if(g.ent){const at=list.indexOf(g.ent);if(at>i)list.splice(at,1);g.ent=null}
        keep();seg()})}
      document.getElementById('saye').onclick=()=>speak((ok?T('correct'):T('wrongA'))+'. '+r.o[q.a]+'. '+r.e);
      const same=document.getElementById('same');if(same)same.onclick=()=>{list.splice(i+1,0,{q:G.nq,x:1});i++;render();window.scrollTo(0,0)};
      document.getElementById('nx').onclick=()=>{i++;render();window.scrollTo(0,0)};
      document.getElementById('nx').focus({preventScroll:true});reveal(document.getElementById('fb'));
      if(st.set.tts&&!replay)speak((ok?T('correct'):T('wrongA'))+'. '+r.e);
    };
    app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>pick(+b.dataset.k));
    document.getElementById('quit').onclick=()=>leave();cue();
    if(got[i])return pick(got[i].k,true);
    showHint();
    if(st.set.tts)setTimeout(()=>speak(qSpeech(q,order)),150);
  };
  const done=()=>{
    if(rerender!==done)opt.kind==='level'?levelDone():dropRun(opt.key);
    if(opt.end){const e=opt.end;opt.end=()=>{};return e(score,answered)} /* once, also after a double tap */
    rerender=done;
    if(opt.kind==='level'){ /* the level is known: straight on to the first lesson, where it went wrong first */
      const t=topicOf(Object.keys(wrongT)[0]||TOPICS[0].id);setTab('home');
      app.innerHTML=`<section class="result" id="res" tabindex="-1"><div class="w"><h1>${T('lvH')}</h1><div class="big">${T('ofN',{i:score,n:answered})}</div>${road(answered?score/answered:0)}<p>${T(score>4?'lv5':score>2?'lv3':'lv0')} ${T('lvNext',{t:t.n[L]})}</p>
      <div class="row"><button class="btn main" id="go">${T('start')}</button><button class="btn ghost" id="h">${T('toHome')}</button></div></div></section>`;
      document.getElementById('go').onclick=()=>open('topic-'+t.id);document.getElementById('h').onclick=()=>leaveHome();return}
    /* after a lesson the way goes on: the next lesson not opened yet */
    const ls=opt.tid?TOPICS.filter(t=>t.id!=='exam'):[],p0=ls.findIndex(t=>t.id===opt.tid),nl=p0<0?null:[...ls.slice(p0+1),...ls.slice(0,p0)].find(t=>!st.les.includes(t.id));
    const weakT=Object.entries(wrongT).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([t])=>topicOf(t));
    setTab();
    app.innerHTML=`<section class="result" role="status"><div class="w"><h1>${T('result')}</h1><div class="big">${T('ofN',{i:score,n:answered})}</div>${road(answered?score/answered:0)}<p>${score===answered&&!hinted?T('allRight'):T('someWrong')}${hinted?' '+T('hintedN',{c:cq(hinted)}):''}</p>${again?`<p class="small">${T('againN',{m:againOk,n:again})}</p>`:''}
    <div class="row">${nl?`<button class="btn main" id="nl">${T('nextLes',{t:nl.n[L]})}</button>`:''}<button class="btn ${nl?'ghost':'main'}" id="again">${T('newRound')}</button><button class="btn ghost" id="h">${T('toHome')}</button></div></div></section>
    ${weakT.length?`<section class="w"><h2>${T('focusOn')}</h2><div class="rows">${weakT.map(t=>`<button class="topic" data-t="${t.id}">${SIGNS[t.sign]}<span class="tx"><span class="nm">${t.n[L]}</span><span class="meta">${cr(t.rules.length)}</span></span></button>`).join('')}</div></section>`:''}`;
    document.getElementById('again').onclick=()=>run('smart');
    if(nl)document.getElementById('nl').onclick=()=>open('topic-'+nl.id);
    document.getElementById('h').onclick=()=>leaveHome();
    app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>open('topic-'+b.dataset.t));
  };
  go(render);
}

/* ---------- Mock exam ---------- */
/* first a short notice with the rules (brand/notify.js), then the exam */
const EX={n:50,min:EXMS/6e4,pass:44,warn:5};
const passOf=n=>Math.ceil(n*EX.pass/EX.n);
const fmtD=(d,o)=>{try{return new Intl.DateTimeFormat(L==='ar'?'ar-u-nu-latn':L,o).format(d)}catch(e){return ''}};
const exEnd=sv=>sv.end?T('exT',{t:fmtD(sv.end,{hour:'2-digit',minute:'2-digit'})}):T('iCalm')+'.';
/* one tab runs an exam at a time: the tab that started or continued it last */
const ME=newN()+Math.random().toString(36).slice(2,8);
let introOpen=false,exSaved=false;
const examMine=()=>{if(!exSaved)return true;const x=readExam();return !!x&&x.w===ME};
function examGone(){const here=cur===examN;stopExam();if(shutAsk)shutAsk();tell('notice',T('exGone'));if(here){setKey('');go(home)}}
function exam(){
  if(introOpen)return;load().catch(()=>{});
  if(!window.MTNotify&&document.readyState!=='complete')return addEventListener('load',()=>exam(),{once:true}); /* brand/notify.js comes after the app */
  const sv=readExam();
  if(sv){const go1=()=>{const f=()=>withQ(()=>startExam(readExam()));curKey==='exam'?f():to('exam',f)};
    return sv.end&&sv.end<=Date.now()?go1():ask(T('exAsk',{a:sv.a.filter(x=>x!==null).length,n:sv.ids.length})+' '+exEnd(sv),go1,T('exB'),T('exNew'),()=>{dropExam();exam()})}
  const calm=!!st.set.calm,here=curKey==='exam',start=()=>{introOpen=false;here?withQ(startExam):to('exam',()=>withQ(startExam))};
  const N=window.MTNotify;if(!N||typeof N.examIntro!=='function')return start();
  introOpen=true;
  N.examIntro({title:T('exam'),facts:[cq(EX.n),calm?T('iCalm'):T('iTime',{n:EX.min}),T('iPass',{p:EX.pass})],timed:!calm,startLabel:T('iStart'),onStart:start,onCancel:()=>{introOpen=false}});
}
const tell=(kind,title,body)=>{const N=window.MTNotify;try{if(N&&N[kind])kind==='system'?N.system(title,body,'mt-exam'):N.notice(body?title+'. '+body:title)}catch(e){}};
/* sv = a saved exam to go on with (js/store.js readExam) */
function startExam(sv){
  clearTimer();setTab('exam');
  const {EXAM_Q}=DB;
  if(sv){const by=new Map(EXAM_Q.map(q=>[q.id,q]));sv.list=sv.ids.map(id=>by.get(id));
    if(!sv.list.every((q,k)=>q&&q.L.ar[1].length===sv.ord[k].length)){dropExam();sv=null}}
  if(!sv&&arguments.length){setKey('');return go(home)} /* the saved exam is gone or damaged */
  const list=sv?sv.list:anyPick(EXAM_Q,EX.n),N=list.length,PASS=passOf(N),ans=sv?sv.a:new Array(N).fill(null);
  const orders=sv?sv.ord.map(o=>[...o].map(Number)):list.map(orderOf);inExam=true;examN=cur;
  const t0=sv?sv.t:Date.now(),calm=sv?!sv.end:!!st.set.calm,endAt=t0+EXMS,secs=()=>Math.max(0,Math.min(EX.min*60,Math.ceil((endAt-Date.now())/1000)));
  let i=sv?sv.i:0,left=secs(),warned=!calm&&left<=EX.warn*60,gOpen=false;
  const keep=()=>{exSaved=writeExam({t:t0,end:calm?0:endAt,ids:list.map(q=>q.id),ord:orders.map(o=>o.join('')),a:ans,i,w:ME})};keep();
  const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  const render=()=>{
    if(res!==null)return showRes();
    rerender=render;if(!examMine())return examGone();const q=list[i],order=orders[i];
    setMode('focus');const doneN=ans.filter(a=>a!==null).length;
    app.innerHTML=qView(q,{idx:doneN,n:N,label:T('exam'),cat:T('exam'),count:T('q')+' '+T('ofN',{i:i+1,n:N}),
      tools:(calm?'':`<span class="timer" id="tm" role="timer" aria-label="${T('aTime')}">${fmt(left)}</span>`)+`<button class="ib" id="say" aria-label="${T('listen')}" title="${T('listen')}">${IC.spk}</button>`,
      body:`${qText(q)}<div class="opts" role="group" aria-label="${T('answer')}">${optBtns(q,order,k=>ans[i]===k?'pick':'',k=>ans[i]===k)}</div>
      <details class="qgrid" ${gOpen?'open':''}><summary aria-label="${T('qAll')} ${T('ofN',{i:doneN,n:N})} ${T('aGrid')}">${ic('list')}<span>${T('qAll')}</span><span class="cnt">${T('ofN',{i:doneN,n:N})}</span></summary><div class="qn-in">${list.map((_,k)=>`<button class="qn${k===i?' cur':''}${ans[k]!==null?' done':''}" data-i="${k}" aria-label="${T('q')} ${k+1}"${k===i?' aria-current="true"':''}>${k+1}</button>`).join('')}</div></details>`,
      bar:`${i<N-1?`<button class="btn main" id="nx">${T('nextB')}</button>`:`<button class="btn main" id="fin">${T('submit')}</button>`}<button class="btn ghost" id="pv" ${i?'':'disabled'}>${T('prev')}</button>`});
    document.getElementById('say').onclick=()=>speak(qSpeech(q,order));
    app.querySelector('.qgrid').ontoggle=e=>{gOpen=e.currentTarget.open};
    app.querySelectorAll('.qn').forEach(b=>b.onclick=()=>{i=+b.dataset.i;turn();window.scrollTo(0,0)});
    app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ans[i]=+b.dataset.k;turn()});
    document.getElementById('pv').onclick=()=>{i--;turn();window.scrollTo(0,0)};
    const nx=document.getElementById('nx');if(nx)nx.onclick=()=>{i++;turn();window.scrollTo(0,0)};
    const fin=document.getElementById('fin');if(fin)fin.onclick=()=>{const open=ans.filter(a=>a===null).length;ask(T('cfSubmit')+(open?' '+T('cfOpen',{n:open}):''),finish)};
    document.getElementById('quit').onclick=()=>guard(leave);cue();
  };
  const turn=()=>{if(!examMine())return examGone();keep();render()};
  let res=null;
  const score=()=>{ /* an open question counts as wrong for the score only, not as practised */
    const d=calm?Date.now():Math.min(Date.now(),endAt);dropExam();inExam=false;res=0;
    list.forEach((q,k)=>{const ok=ans[k]===q.a;if(ok)res++;if(ans[k]!==null)mark(q,ok,{when:d});else logOpen(q,d)});addExam(res,list.map(q=>q.id),ans,d)};
  const finish=()=>{
    if(res===null&&!examMine())return examGone();
    clearTimer();if(shutAsk)shutAsk();
    if(res===null)score();
    /* time ran out while Settings is open: keep Settings; its back button (render) now shows the result */
    if(app.querySelector('.set'))return;
    go(showRes);
  };
  let rv=null; /* made at the first showing, which also starts at the score */
  const showRes=()=>{
    rerender=showRes;setTab('exam');const first=!rv;rv=rv||review(list,ans,orders);
    app.innerHTML=resHead(res,N,`<button class="btn main" id="h">${T('toHome')}</button><button class="btn ghost" id="ex2">${T('newExam')}</button>`)+rv.html();
    rv.bind();
    if(first)document.getElementById('res').focus({preventScroll:true});
    document.getElementById('ex2').onclick=()=>exam();
    document.getElementById('h').onclick=()=>leaveHome();
  };
  /* the time comes from the clock, not from counting ticks: a sleeping phone or a background tab slows ticks down */
  const step=()=>{if(!timerId)return;left=secs();if(left<=EX.warn*60&&!examMine())return examGone();
    const el=document.getElementById('tm');if(el)el.textContent=fmt(left);
    if(left<=0){tell('system',T('tUp'),T('tUpD'));finish();return tell('notice',T('tUp'),T('tUpD'))}
    if(!warned&&left<=EX.warn*60){warned=true;tell('system',T('tWarn',{n:EX.warn}),T('tWarnD'));tell('notice',T('tWarn',{n:EX.warn}),T('tWarnD'))}};
  if(!calm&&left<=0)score(); /* the time ran out while the app was closed */
  else if(!calm){timerId=setInterval(step,1000);tick=step}
  go(render);
}
const resHead=(s,n,btns)=>{const ok=s>=passOf(n);return `<section class="result ${ok?'pass':'fail'}" id="res" tabindex="-1"><div class="w"><h1>${T('result')}</h1><div class="big">${T('ofN',{i:s,n})}</div>${road(s/n)}<p>${ic(ok?'check':'cross')}${ok?T('pass'):T('fail',{p:passOf(n)})}</p>${btns?`<div class="row">${btns}</div>`:''}</div></section>`};
/* every question of an exam with the given and the right answer; opens on the ones that need another look */
function review(list,ans,orders){
  const bad=list.map((q,k)=>k).filter(k=>ans[k]!==list[k].a);let all=!bad.length;
  const card=k=>{const q=list[k],r=tx(q),p=picQ(q,true),open=ans[k]===null;
    return `<article class="rev">${p||hasSim(q.id)?`<div class="q-pic">${p}${simBtn(q.id,open||ans[k]===q.a?null:ans[k])}</div>`:''}<div><p class="q-cat">${T('q')} ${k+1} · ${esc(srcLabel(q))}</p><div class="qtext">${bx(r.q)}</div>${open?`<p class="na">${T('noAns')}</p>`:''}<div class="opts">${(orders?orders[k]:[...r.o.keys()]).map((j,at)=>{const o=r.o[j],c=j===q.a?'ok':j===ans[k]?'bad':'';return `<div class="opt ${c}"><span class="ltr">${c?ic(c==='ok'?'check':'cross')+`<span class="sr-only">${T(c==='ok'?(open?'answer':'correct'):'wrongA')}: </span>`:LET[at]}</span><span>${bx(o)}</span></div>`}).join('')}</div><div class="why"><p>${bx(r.e)}</p></div></div></article>`};
  const cards=()=>(all?list.map((q,k)=>k):bad).map(card).join('');
  const sims=()=>bindSim(document.getElementById('rv'),id=>list.find(q=>q.id===id).img);
  return{html:()=>`<section class="w"><h2>${T('rvT')}</h2>${bad.length?`<div class="seg" id="rv-f" role="group" aria-label="${T('rvT')}"><button data-v="0">${T('rvBad',{n:bad.length})}</button><button data-v="1">${T('rvAll',{n:list.length})}</button></div>`:''}<div id="rv">${cards()}</div></section>`,
    bind(){const bs=[...document.querySelectorAll('#rv-f button')],paint=()=>bs.forEach(b=>{const on=(b.dataset.v==='1')===all;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});paint();
      bs.forEach(b=>b.onclick=()=>{const v=b.dataset.v==='1';if(v===all)return;all=v;paint();document.getElementById('rv').innerHTML=cards();sims()});sims()}};
}

/* ---------- Past exams ---------- */
const backTop=()=>`<div class="q-top">${xBtn('back',T('back'),'back')}</div>`;
function exams(){
  clearTimer();rerender=exams;setTab('exam');setMode('sub');
  const l=st.exams.slice().reverse(),D={dateStyle:'medium',timeStyle:'short'};
  app.innerHTML=`<section class="w lesson past">${backTop()}<h1>${T('hist')}</h1>
  ${l.length?`<ul class="rows">${l.map(x=>{const ok=x.s>=passOf(x.n),has=Object.prototype.hasOwnProperty.call(st.hist,x.d),tag=has?'button':'div';
    return `<li><${tag} class="past-row ${has?'topic':''}"${has?` data-v="${x.d}"`:''}><span class="pf ${ok?'ok':'bad'}">${ic(ok?'check':'cross')}</span><span class="tx"><span class="nm">${T('ofN',{i:x.s,n:x.n})} · ${T(ok?'hPass':'hFail')}</span><span class="meta">${x.d?esc(fmtD(x.d,D)):''}</span></span></${tag}></li>`}).join('')}</ul><p class="small">${T('histD')}</p>`:`<p class="lead">${T('hist0')}</p>`}</section>`;
  app.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>to('exams',()=>withQ(()=>pastExam(+b.dataset.v))));
  document.getElementById('back').onclick=()=>leave();
}
function pastExam(d){
  const x=st.exams.find(e=>e.d===d),h=st.hist[d];if(!x||!h)return exams();
  const by=new Map(DB.Q.map(q=>[q.id,q])),A=[...h[1]].map(c=>c==='-'?null:+c),k=h[0].split(' ').map((id,i)=>[by.get(id),A[i]]).filter(p=>p[0]);
  const rv=review(k.map(p=>p[0]),k.map(p=>p[1]));
  const show=()=>{rerender=show;setTab('exam');setMode('sub');
    app.innerHTML=`<section class="w lesson">${backTop()}<p class="lead">${esc(fmtD(d,{dateStyle:'full',timeStyle:'short'}))}</p></section>${resHead(x.s,x.n)}${rv.html()}`;
    rv.bind();document.getElementById('back').onclick=()=>leave()};
  go(show);
}

/* ---------- Flashcards ---------- */
function flash(sv){
  clearTimer();
  const q0=sv&&DB.Q.find(q=>q.id===sv.l[0]),rest=smartPick(DB.Q,DB.Q.length,q0?[q0]:[]),list=q0?[q0,...rest]:rest,n0=cur;
  let i=0,shown=false,at='';const base=sv?sv.c[1]:0;
  /* a card answered elsewhere meanwhile rests: on to the next one; the deck starts again when it is used up */
  const next=()=>{const no=resting();if(i>=list.length){list.push(...smartPick(DB.Q,DB.Q.length))}while(i<list.length-1&&no.has(list[i].id))list.splice(i,1);
    if(at!==list[i].id){at=list[i].id;saveRun('flash',{t:Date.now(),n:n0,l:[at],i:0,o:'01',h:[0,-1],g:null,c:[0,Math.min(base+i,999),0,0,0],w:{}})}};
  const render=()=>{
    rerender=render;if(!shown)next();const q=list[i],r=tx(q),hl=helpL();
    setMode('focus');
    app.innerHTML=qView(q,{full:shown,label:T('flash'),cat:srcLabel(q),count:T('card',{i:base+i+1}),x:'h',xl:T('toHome'),cls:'fl',
      tools:tool('say','speaker',T('listen')),
      body:`<div class="flash" id="card" ${shown?'aria-live="polite"':'role="button" tabindex="0"'}>${qText(q)}${shown?`<div class="opt ok"><span class="ltr">${ic('check')}</span><span>${bx(r.o[q.a])}${hl?hspan(tx(q,hl).o[q.a],hl):''}</span></div><div class="why"><p>${bx(r.e)}</p></div>`:`<p class="lead">${T('think')}</p>`}</div>`,
      bar:shown?`<button class="btn main" id="knew">${T('knew')}</button><button class="btn ghost" id="miss">${T('missed')}</button>`:`<button class="btn main" id="show">${T('reveal')}</button>`});
    if(shown)playScene(q,null,true);
    const open=()=>{shown=true;render();if(st.set.tts)speak(r.o[q.a]+'. '+r.e)};
    document.getElementById('card').onclick=()=>{if(!shown)open()};
    document.getElementById('card').onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&!shown){e.preventDefault();open()}};
    document.getElementById('say').onclick=()=>speak(shown?r.q+'. '+r.o[q.a]+'. '+r.e:r.q);
    const sh=document.getElementById('show');if(sh)sh.onclick=open;
    const k=document.getElementById('knew');if(k)k.onclick=()=>{mark(q,true,{self:true});i++;shown=false;render();window.scrollTo(0,0)};
    const m=document.getElementById('miss');if(m)m.onclick=()=>{mark(q,false,{self:true});i++;shown=false;render();window.scrollTo(0,0)};
    document.getElementById('h').onclick=()=>leaveHome();
    if(st.set.tts&&!shown)setTimeout(()=>speak(r.q),150);
  };
  go(render);
}

/* ---------- Learning-style settings ---------- */
function settings(){
  rerender=settings;setTab('set');
  const segL={lang:'lang',help:'help',size:'size',ease:'ease',tts:'tts',retry:'retry',len:'len',goal:'goal',calm:'calm'};
  const seg=(key,opts)=>`<div class="seg" data-key="${key}" role="group" aria-label="${esc(T(segL[key]))}">${opts.map(([v,lab])=>{const on=String(st.set[key])===String(v);return `<button class="${on?'on':''}" data-v="${v}" aria-pressed="${on}">${lab}</button>`}).join('')}</div>`;
  const onoff=[[1,T('on')],[0,T('off')]];
  const voiceWarn=canSpeak&&voices.length&&!hasVoice(L)?`<p class="d" data-bad>${T('ttsNo')}</p>`:(!canSpeak?`<p class="d" data-bad>${T('ttsNo')}</p>`:'');
  app.innerHTML=`<section class="w sets"><h1>${T('settings')}</h1><p class="lead">${T('setL')}</p>
  <div class="set"><strong>${T('lang')}</strong>${seg('lang',Object.keys(LANGS).map(k=>[k,LANGS[k].n]))}</div>
  <div class="set"><strong>${T('help')}</strong><p class="d">${T('helpD')}</p>${seg('help',[['',T('none')],...Object.keys(LANGS).filter(k=>k!==L).map(k=>[k,LANGS[k].n])])}</div>
  <div class="set"><strong>${T('size')}</strong>${seg('size',[[1,T('s1')],[2,T('s2')],[3,T('s3')]])}</div>
  <div class="set"><strong>${T('ease')}</strong><p class="d">${T('easeD')}</p>${seg('ease',onoff)}</div>
  <div class="set"><strong>${T('tts')}</strong><p class="d">${T('ttsD')}</p>${voiceWarn}${seg('tts',onoff)}<button class="tbtn" id="test">${IC.spk}<span>${T('listen')}</span></button></div>
  <div class="set"><strong>${T('retry')}</strong><p class="d">${T('retryD',{n:REST_N,m:REST_T/6e4})}</p>${seg('retry',onoff)}</div>
  <div class="set"><strong>${T('len')}</strong><p class="d">${T('lenD')}</p>${seg('len',[[5,'5'],[10,'10'],[15,'15'],[20,'20']])}</div>
  <div class="set"><strong>${T('goal')}</strong>${seg('goal',[[10,'10'],[20,'20'],[30,'30'],[50,'50']])}</div>
  <div class="set"><strong>${T('calm')}</strong><p class="d">${T('calmD')}</p>${seg('calm',onoff)}</div>
  <div class="row"><button class="btn main" id="done">${T('done')}</button></div></section>`;
  app.querySelectorAll('.seg').forEach(s=>s.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    const key=s.dataset.key,v=b.dataset.v;if(key==='lang')L=v;
    change(({set})=>{set[key]=key==='lang'||key==='help'?v:+v;if(key==='lang'&&set.help===v)set.help=''});
    applyShell();settings();
  }));
  document.getElementById('test').onclick=()=>speak(T('heroT'));
  document.getElementById('done').onclick=()=>leave();
}

const openSettings=()=>{if(!app.querySelector('.set'))to('settings',settings)}; /* also in the middle of an exam: its timer keeps running */
document.getElementById('hdr-set').onclick=openSettings;
/* ---------- Boot ---------- */
/* header links: "driving" is this page (go home in place); the other section leaves, so ask first during an exam */
document.querySelectorAll('.sh a').forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  const here=a.getAttribute('aria-current')==='page';
  if(here||inExam){e.preventDefault();guard(()=>here?open(''):location.assign(a.href))}}));
applyShell();
history.scrollRestoration='manual';
{const s0=history.state,k=keyOf(location.hash);cur=s0&&s0.n||newN();
  if(s0&&s0.n||!k||k==='exam'){curKey=k;history.replaceState({n:cur,prev:s0&&typeof s0.prev==='string'?s0.prev:null},'',urlOf(k));enter(k)()}
  else{history.replaceState({n:cur,prev:null},'',urlOf(''));views.set(cur,home);home();to(k,viewOf(k))}} /* opened on an inner page: back leads to home first */
document.documentElement.classList.add('ready');
{const x=readExam();if(x&&x.end&&x.end<=Date.now())to('exam',()=>withQ(()=>startExam(readExam())))} /* the time ran out while the app was closed: the result */
if(window.__early){const b=document.querySelector(window.__early);if(b)b.click()} /* tapped before the code arrived (inline script in index.html) */
/* the question bank: fetched when the first screen is done, or at once when a practice button is tapped */
{const warm=()=>setTimeout(()=>load().catch(()=>{}),300);if(document.readyState==='complete')warm();else window.addEventListener('load',warm)}
