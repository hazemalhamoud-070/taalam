/* Road School (مدرسة الطريق) — views and router; owner: architect (shared with UI/A11Y for small fixes). See docs/ARCHITECTURE.md for ownership. */
import { SIGNS as SIGNS0, SIGN_INFO } from './signs.js';
import { SCN } from './scenes.js';
import { LANGS, UI, countQ, countR } from './i18n.js';
import { TOPICS, MISTAKES } from './data/topics.js';
import { IDX, DB, load } from './data/lazy.js';
import { st, save, today, shuffle, smartPick, topicOf, mastery, mark } from './store.js';

/* ---------- Language helpers ---------- */
let L=st.set.lang in LANGS?st.set.lang:'ar';
const T=(k,v)=>{let s=(UI[L][k]??UI.ar[k]);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s};
const tx=(q,l)=>{const r=q.L[l||L];return{q:r[0],o:r[1],e:r[2]}};
const cq=n=>countQ[L](n), cr=n=>countR[L](n);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const helpL=()=>st.set.help&&st.set.help!==L?st.set.help:'';
const hspan=(s,l)=>`<div class="help" dir="${LANGS[l].dir}" lang="${l}">${esc(s)}</div>`;
const srcLabel=q=>{if(!q.src)return topicOf(q.t).n[L];const [a,b]=q.src.split('·');return T('examSrc',{a,b})};
const LET='ABCD';
/* A11Y: SIGNS[k] is decorative (aria-hidden, sits next to visible text); signImg(k) is a named picture */
const deco=v=>v.replace('<svg ','<svg aria-hidden="true" focusable="false" ').replace(' role="img"','');
const SIGNS=new Proxy(SIGNS0,{get:(o,k)=>typeof o[k]==='string'?deco(o[k]):o[k]});
const signImg=k=>{const v=SIGNS0[k];const n=SIGN_INFO&&SIGN_INFO[k]||k;return v.replace('<svg ',`<svg aria-label="${esc(T('aSign',{n}))}" `).replace(/^<svg (?![^>]*role=)/,'<svg role="img" ')};
const sceneImg=(img)=>{const v=SCN(img,T('you')).replace(/ role="img"/g,'');return v.replace('<svg ',`<svg role="img" aria-label="${esc(T('aScene'))}" `)};

/* ---------- Pictures ---------- */
function pic(img,tid,cls){
  if(img&&typeof img==='object')return `<div class="${cls||'qscene'}">${sceneImg(img)}</div>`;
  if(img&&SIGNS0[img])return `<div class="${cls?cls+' sg':'qsign'}">${signImg(img)}</div>`;
  return '';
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
function qSpeech(q,l){const r=tx(q,l);return r.q+'. '+r.o.map((o,i)=>LET[i]+': '+o).join('. ')}

/* ---------- Shell ---------- */
/* In-page yes/no (the viewer blocks window.confirm) */
function ask(msg,yes,yesL,noL){document.querySelectorAll('.askbg').forEach(x=>x.remove());
  const ret=document.activeElement;const d=document.createElement('div');d.className='askbg';
  d.innerHTML=`<div class="askbox" role="alertdialog" aria-modal="true" aria-labelledby="ask-msg"><p id="ask-msg"></p><div class="row"><button class="btn ghost" data-a="0"></button><button class="btn" data-a="1"></button></div></div>`;
  d.querySelector('p').textContent=msg;d.querySelector('[data-a="1"]').textContent=yesL||(typeof T==='function'?T('yesB'):'نعم');d.querySelector('[data-a="0"]').textContent=noL||(typeof T==='function'?T('noB'):'لا');
  const bs=[...d.querySelectorAll('button')];
  const close=(back=true)=>{d.remove();document.removeEventListener('keydown',key,true);if(back&&ret&&ret.isConnected)ret.focus()};
  const key=e=>{if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='Tab'){e.preventDefault();const i=bs.indexOf(document.activeElement);bs[(i+(e.shiftKey?bs.length-1:1))%bs.length].focus()}};
  d.onclick=e=>{if(e.target===d)close()};bs[0].onclick=()=>close();bs[1].onclick=()=>{close(false);yes()};
  document.addEventListener('keydown',key,true);document.body.appendChild(d);bs[1].focus()}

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
  lg.innerHTML=Object.keys(LANGS).map(k=>`<button class="sh-btn" data-l="${k}" lang="${k}" title="${LANGS[k].n}" aria-label="${LANGS[k].n}" aria-pressed="${k===L}">${LANGS[k].s}</button>`).join('');
  document.getElementById('hdr-set').setAttribute('aria-label',T('tab_set'));document.getElementById('hdr-set').title=T('tab_set');
  document.getElementById('tabbar').setAttribute('aria-label',T('aNav'));
  const sk=document.querySelector('.skip');if(sk)sk.textContent=T('aSkip');
  document.getElementById('sw').setAttribute('aria-label',T('swA'));document.getElementById('sw-lang').textContent=T('swLang');document.getElementById('sw-drive').textContent=T('swDrive');
  document.querySelectorAll('#langs button').forEach(b=>b.onclick=()=>{L=b.dataset.l;st.set.lang=L;save();applyShell();stopSpeak();rerender()});
}
const go=(fn)=>{nav++;rerender=fn;stopSpeak();fn();window.scrollTo(0,0)};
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
const ROUTES={'':()=>home(),lessons:()=>lessons(),settings:()=>settings(),smart:()=>runSmart(),flash:()=>runFlash(),
  wrong:()=>{if(IDX.some(isWrong))return runWrong();setKey('');home();toastEmpty();document.getElementById('none').scrollIntoView({block:'center'})},
  exam:()=>{setKey('');home();exam()}};
const keyOf=h=>{const k=String(h||'').replace(/^#/,'');return Object.prototype.hasOwnProperty.call(ROUTES,k)||TOPICS.some(t=>'topic-'+t.id===k)?k:''};
const viewOf=k=>k.startsWith('topic-')?()=>topic(k.slice(6)):ROUTES[k];
const urlOf=k=>location.pathname+location.search+(k?'#'+k:'');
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
const open=k=>k==='exam'?exam():k===curKey&&!inExam&&!document.body.classList.contains('focus')&&k!=='smart'&&k!=='flash'&&k!=='wrong'?go(viewOf(k)):to(k,viewOf(k));
/* close button of a run, a lesson or Settings: one step back; home when there is nothing below */
const leave=()=>settle(()=>{const p=history.state&&history.state.prev;if(typeof p==='string')history.back();else{setKey('');go(home)}});
const leaveHome=()=>settle(()=>{if(history.state&&history.state.prev==='')history.back();else{setKey('');go(home)}});
const endExam=()=>{clearTimer();inExam=false;views.delete(examN);if(cur===examN)rerender=null;examN=''}; /* null: a dropped exam is not kept for 'forward' */
/* anything that would drop a running exam asks first */
const guard=fn=>inExam?ask(T('cfQuit'),()=>{endExam();fn()}):fn();
addEventListener('popstate',e=>{
  const s=e.state||{};if(s.n&&s.n===cur)return; /* only a drawer closed */
  const landed=keyOf(location.hash),box=document.querySelector('.askbg [data-a="0"],dialog.mt-sheet[open] .mt-no');
  if((inExam&&s.n!==examN)||box){ /* stay here: put this view back on top, then ask (or just close the open question) */
    const n=newN(),v=rerender;if(examN===cur)examN=n;views.set(n,v);cur=n;
    history.pushState({n,prev:landed},'',urlOf(curKey));
    if(box)box.click();else ask(T('cfQuit'),()=>{endExam();history.back()});
    return}
  if(rerender)views.set(cur,rerender);scrolls.set(cur,window.scrollY);
  const known=!!s.n;cur=s.n||newN();curKey=landed;if(!known)history.replaceState({n:cur,prev:''},'',urlOf(landed));
  nav++;stopSpeak();
  const v=views.get(cur);
  if(v){rerender=v;v();window.scrollTo(0,scrolls.get(cur)||0)}
  else if(known&&landed==='exam'){setKey('');go(home)}
  else go(viewOf(landed))});
addEventListener('beforeunload',e=>{if(inExam){e.preventDefault();e.returnValue=''}});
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
    const bad=()=>{rerender=bad;app.innerHTML=`<section class="w wait"><p role="alert">${T('noNet')}</p><div class="row"><button class="btn main" id="retry">${T('again')}</button><button class="btn ghost" id="h">${T('home')}</button></div></section>`;
      document.getElementById('retry').onclick=()=>withQ(fn);document.getElementById('h').onclick=()=>leaveHome()};bad()});
}
const runWrong=()=>withQ(()=>quiz(shuffle(DB.Q.filter(isWrong)),()=>T('wrong')));
const runFlash=()=>withQ(()=>flash(smartPick(DB.Q,DB.Q.length)));
const runSmart=()=>withQ(()=>quiz(smartPick(DB.Q,st.set.len),()=>T('smart')));
const runExamQ=()=>withQ(()=>quiz(smartPick(DB.Q.filter(q=>q.src),Math.max(st.set.len,20)),()=>topicOf('exam').n[L]));
const runTopic=tid=>withQ(()=>quiz(smartPick(DB.Q.filter(q=>q.t===tid),Math.max(st.set.len,8)),()=>topicOf(tid).n[L]));
const isDue=q=>st.seen[q.id]&&(st.due[q.id]||0)<=Date.now();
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
  const wrongN=IDX.filter(isWrong).length,due=any?IDX.filter(isDue).length:0;
  const last=st.exams[st.exams.length-1];
  const dn=st.day.d===today()?st.day.n:0, g=st.set.goal;
  const weak=TOPICS.filter(t=>t.id!=='exam').map(t=>({t,p:(m=>m.m/m.n)(mastery(t.id))})).sort((a,b)=>a.p-b.p)[0].t;
  const H=!any?{h:T('heroT'),l:T('heroL',{c:cq(total)}),b:T('first'),f:()=>open('topic-'+TOPICS[0].id)}
    :due?{h:T('dueH',{c:cq(due)}),l:T('dueL'),b:T('dueB'),f:()=>to('',()=>withQ(()=>quiz(smartPick(DB.Q.filter(isDue),st.set.len),()=>T('dueT'))))}
    :{h:T('nextH',{t:weak.n[L]}),l:T('nextL'),b:T('start'),f:()=>open('topic-'+weak.id)};
  const facts=any?[dn>g?T('today')+' '+cq(dn):T('sDay',{m:dn,n:g}),mastered?T('sMast',{m:mastered,n:total}):'',st.streak.n>1&&st.streak.last===today()?st.streak.n+' '+T('streak'):'',last?T('sLast',{m:last.s,n:last.n}):''].filter(Boolean):[];
  const li=(id,icon,t,d)=>`<button class="mode" id="${id}">${ic(icon)}<span class="tx"><strong>${t}</strong><small>${d}</small></span></button>`;
  app.innerHTML=`<section class="hero"><div class="hero-in"><div class="hero-tx"><h1>${H.h}</h1><p>${H.l}</p><button class="btn main" id="m-next">${H.b}</button>
    ${any?`<div class="facts">${road(dn/g)}<p>${facts.map(f=>`<span>${f}</span>`).join('')}</p></div>`:''}</div>${HERO}</div></section>
  <section class="w"><h2>${T('howStudy')}</h2>
    <div class="rows modes">
      ${li('m-smart','target',T('smart'),T('smartD',{c:cq(st.set.len)}))}
      ${li('m-exam','exam',T('exam'),T(st.set.calm?'examDC':'examD'))}
      ${li('m-wrong','repeat',T('wrong'),wrongN?T('wrongN',{c:cq(wrongN)}):T('wrongD'))}
      ${li('m-flash','cards',T('flash'),T('flashD'))}
      ${li('m-exq','drive',T('exSit'),cq(IDX.filter(q=>q.src).length)+(L==='ar'?'، ':', ')+T('exSitD'))}
    </div>
  </section>
  <section class="w"><h2>${T('topics')}</h2>${topicRows()}</section>
  <p class="note w">${T('note')}</p>`;
  const $=id=>document.getElementById(id);
  $('m-next').onclick=H.f;
  $('m-smart').onclick=()=>open('smart');
  $('m-exam').onclick=()=>exam();
  $('m-wrong').onclick=()=>wrongN?open('wrong'):toastEmpty();
  $('m-flash').onclick=()=>open('flash');
  $('m-exq').onclick=()=>to('',runExamQ);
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
    <ul class="rows">${MISTAKES.map(([s,m])=>`<li>${s?`<span class="src">${T('examSrc',{a:s.split('·')[0],b:s.split('·')[1]})}</span> `:''}${esc(m[L])}</li>`).join('')}</ul>
    <div class="row"><button class="btn main" id="m-exq">${T('exq',{n:IDX.filter(q=>q.src).length})}</button></div>
  </section>
  <section class="w methods">
    <h2>${T('methods')}</h2>
    <ul class="rows">${UI[L].M.map(m=>{const k=m.indexOf(':');return `<li><b>${esc(m.slice(0,k+1))}</b>${esc(m.slice(k+1))}</li>`}).join('')}</ul>
    <div class="row"><button class="btn ghost" id="m-set">${T('settings')}</button></div>
  </section>`;
  app.querySelectorAll('.topic').forEach(b=>b.onclick=()=>open('topic-'+b.dataset.t));
  document.getElementById('m-exq').onclick=()=>to('lessons',runExamQ);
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
  const li={ar:0,tr:1,nl:2};
  app.innerHTML=`<section class="w lesson">
  <div class="q-top">${xBtn('back',T('back'),'back')}<span class="spacer"></span><button class="tbtn" id="all">${IC.spk}<span>${T('listenAll')}</span></button></div>
  <div class="l-head">${SIGNS[t.sign]}<div><h1>${t.n[L]}</h1><p class="lead">${T('readRules')}</p></div></div>
  <div class="tip">${IC.bulb}<div><b>${T('tip')}</b><br>${esc(t.tip[L])}${hl?hspan(t.tip[hl],hl):''}</div></div>
  <ol class="rules">${t.rules.map((r,i)=>`<li class="rule"><div class="r-tx"><span class="k" aria-hidden="true">${i+1}</span><div><p>${esc(r[li[L]])}</p>${hl?hspan(r[li[hl]],hl):''}<p class="nl" lang="nl" dir="ltr">${esc(r[3])}</p><button class="tbtn" data-r="${i}">${IC.spk}<span>${T('listen')}</span></button></div></div>${pic(r[4],tid,'pic')}</li>`).join('')}</ol>
  </section><div class="bar"><div class="w"><button class="btn main" id="go">${T('practiceTopic',{t:t.n[L]})}</button></div></div>`;
  document.getElementById('all').onclick=()=>speak(t.rules.map(r=>r[li[L]]).join('. '));
  app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>speak(t.rules[+b.dataset.r][li[L]]));
  document.getElementById('go').onclick=()=>to(curKey,()=>runTopic(tid));
  document.getElementById('back').onclick=()=>leave();
}

/* ---------- Question layout, shared by practice, learn card, exam and flashcards ----------
   top row (close, count, tools) · road progress · picture · text and options · action bar (sticky on phones) */
function qView(q,{idx,n,label,cat,count,tools,x='quit',xl,body,bar,cls,after}){
  const p=pic(q.img,q.t);
  return `<div class="q ${cls||''} ${p?'':'nopic'}"><h1 class="sr-only">${esc(label)} · ${esc(count)}</h1>
  <div class="q-top">${xBtn(x,xl||T('quit'))}<span class="q-n">${esc(count)}</span><span class="spacer"></span>${tools}</div>
  ${n?road(idx/n):''}
  ${p?`<div class="q-pic">${p}</div>`:''}
  <div class="q-body"><p class="q-cat">${p?'':`<span class="q-sg">${SIGNS[topicOf(q.t).sign]}</span>`}${esc(cat)}</p>${body}</div>
  <div class="bar" id="bar">${bar||''}</div>${after||''}</div>`;
}
const qText=q=>{const hl=helpL();return `<div class="qtext">${esc(tx(q).q)}</div>${hl?hspan(tx(q,hl).q,hl):''}`};
const tool=(id,icon,label)=>`<button class="tbtn" id="${id}">${ic(icon)}<span>${label}</span></button>`;
function optBtns(q,order,cls,pressed){
  const r=tx(q),hl=helpL(),h=hl?tx(q,hl).o:null;
  return order.map((k,i)=>`<button class="opt ${cls?cls(k):''}" data-k="${k}"${pressed?` aria-pressed="${!!pressed(k)}"`:''}><span class="ltr">${LET[i]}</span><span>${esc(r.o[k])}${h?hspan(h[k],hl):''}</span></button>`).join('');
}
/* right / wrong is shown by colour, by the icon in the disc and as text for screen readers */
function markOpt(el,ok){el.classList.add(ok?'ok':'bad');const d=el.querySelector('.ltr');d.innerHTML=ic(ok?'check':'cross')+`<span class="sr-only">${T(ok?'correct':'wrongA')}: </span>`}
/* bring the explanation above the sticky bar; no jump when it is already visible */
function reveal(el){const b=document.getElementById('bar');if(!el)return;const over=el.getBoundingClientRect().bottom-(innerHeight-(b?b.offsetHeight:0));
  if(over>0)window.scrollBy({top:Math.min(over+16,el.getBoundingClientRect().top-70),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}

/* ---------- Practice quiz (adaptive) ---------- */
function quiz(list0,label){
  clearTimer();
  const lab=()=>typeof label==='function'?label():label;const list=list0.slice();let i=0,score=0,answered=0;const retried={},wrongT={},got={};
  const st0={};
  const render=()=>{
    rerender=render;stopSpeak();
    if(i>=list.length)return done();
    const q=list[i];
    const order=st0[i]||(st0[i]=q.L.ar[1].length>2?shuffle([...q.L.ar[1].keys()]):[...q.L.ar[1].keys()]);
    if(st.set.learn&&!st.seen[q.id]&&!st0['L'+i])return learnCard(q);
    setMode('focus');
    app.innerHTML=qView(q,{idx:i,n:list.length,label:lab(),cat:srcLabel(q)===lab()?lab():lab()+' · '+srcLabel(q),count:T('ofN',{i:i+1,n:list.length}),
      tools:tool('say','speaker',T('listen'))+tool('hint','bulb',T('hint')),
      body:`${qText(q)}<div class="opts">${optBtns(q,order)}</div><div id="fb" aria-live="polite"></div>`});
    document.getElementById('say').onclick=()=>speak(qSpeech(q));
    document.getElementById('hint').onclick=e=>{
      const wrong=order.filter(k=>k!==q.a);const btn=[...app.querySelectorAll('.opt')].find(b=>+b.dataset.k===wrong[Math.floor(Math.random()*wrong.length)]);
      if(q.L.ar[1].length>2&&btn){btn.disabled=true;btn.classList.add('gone')}
      e.currentTarget.disabled=true;
      document.getElementById('fb').innerHTML=`<div class="tip">${IC.bulb}<div><b>${T('tip')}</b><br>${esc(topicOf(q.t==='exam'?'prio':q.t).tip[L])}</div></div>`;reveal(document.getElementById('fb'));
    };
    const pick=(k,replay)=>{
      const ok=k===q.a;let prev,extra='';
      if(replay){prev=got[i].prev;extra=got[i].extra}
      else{if(ok)score++; answered++;
        prev=mark(q,ok);
        if(!ok)wrongT[q.t]=(wrongT[q.t]||0)+1;
        if(!ok&&st.set.retry&&(retried[q.id]||0)<2){retried[q.id]=(retried[q.id]||0)+1;list.splice(Math.min(i+4,list.length),0,q);extra=1}
        got[i]={k,prev,extra};}
      if(extra)extra=`<p class="small">${T('retryNote')}</p>`;
      app.querySelectorAll('.opt').forEach(x=>{x.disabled=true;const kk=+x.dataset.k;if(kk===q.a)markOpt(x,true);else if(kk===k)markOpt(x,false)});
      const hb=document.getElementById('hint');if(hb)hb.disabled=true;
      const r=tx(q),hl=helpL();
      document.getElementById('fb').innerHTML=`<div class="why ${ok?'good':'miss'}"><b>${ok?T('correct'):T('wrongA')}</b><p>${esc(r.e)}</p>${hl?hspan(tx(q,hl).e,hl):''}${extra}</div>
        ${ok?`<div class="seg" id="conf" role="group" aria-label="${T('answer')}"><button class="on" data-c="1" aria-pressed="true">${T('sure')}</button><button data-c="0" aria-pressed="false">${T('guess')}</button></div>`:''}`;
      document.getElementById('bar').innerHTML=`<button class="btn main" id="nx">${i+1<list.length?T('nextQ'):T('result')}</button><button class="ib" id="saye" aria-label="${T('listen')}" title="${T('listen')}">${IC.spk}</button>`;
      if(ok)document.querySelectorAll('#conf button').forEach(c=>c.onclick=()=>{
        document.querySelectorAll('#conf button').forEach(x=>{x.classList.toggle('on',x===c);x.setAttribute('aria-pressed',x===c)});
        if(c.dataset.c==='0'){st.box[q.id]=Math.max(0,prev-1);st.due[q.id]=Date.now();save();if(!retried[q.id]){retried[q.id]=1;list.splice(Math.min(i+5,list.length),0,q)}
          if(!document.getElementById('gn'))document.getElementById('conf').insertAdjacentHTML('afterend',`<p class="small" id="gn">${T('guessNote')}</p>`)}
      });
      document.getElementById('saye').onclick=()=>speak((ok?T('correct'):T('wrongA'))+'. '+r.o[q.a]+'. '+r.e);
      document.getElementById('nx').onclick=()=>{i++;render();window.scrollTo(0,0)};
      document.getElementById('nx').focus({preventScroll:true});reveal(document.getElementById('fb'));
      if(st.set.tts&&!replay)speak((ok?T('correct'):T('wrongA'))+'. '+r.e);
    };
    app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>pick(+b.dataset.k));
    document.getElementById('quit').onclick=()=>leave();
    if(got[i])return pick(got[i].k,true);
    if(st.set.tts)setTimeout(()=>speak(qSpeech(q)),150);
  };
  const learnCard=q=>{
    const r=tx(q),hl=helpL();
    setMode('focus');
    app.innerHTML=qView(q,{idx:i,n:list.length,label:lab(),cat:T('learnFirst')+' · '+srcLabel(q),count:T('ofN',{i:i+1,n:list.length}),cls:'learn',
      tools:tool('say','speaker',T('listen')),
      body:`${qText(q)}<div class="opt ok"><span class="ltr">${ic('check')}</span><span><span class="sr-only">${T('answer')}: </span>${esc(r.o[q.a])}${hl?hspan(tx(q,hl).o[q.a],hl):''}</span></div>
        <div class="why"><p>${esc(r.e)}</p>${hl?hspan(tx(q,hl).e,hl):''}</div><p class="small">${T('learnD')}</p>`,
      bar:`<button class="btn main" id="got">${T('gotIt')}</button>`});
    const sayIt=()=>speak(r.q+'. '+T('answer')+': '+r.o[q.a]+'. '+r.e);
    document.getElementById('say').onclick=sayIt;
    document.getElementById('got').onclick=()=>{st0['L'+i]=1;render();window.scrollTo(0,0)};
    document.getElementById('quit').onclick=()=>leave();
    if(st.set.tts)setTimeout(sayIt,150);
  };
  const done=()=>{
    rerender=done;
    const weakT=Object.entries(wrongT).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([t])=>topicOf(t));
    setTab();
    app.innerHTML=`<section class="result" role="status"><div class="w"><h1>${T('result')}</h1><div class="big">${T('ofN',{i:score,n:answered})}</div>${road(answered?score/answered:0)}<p>${score===answered?T('allRight'):T('someWrong')}</p>
    <div class="row"><button class="btn main" id="again">${T('newRound')}</button><button class="btn ghost" id="h">${T('home')}</button></div></div></section>
    ${weakT.length?`<section class="w"><h2>${T('focusOn')}</h2><div class="rows">${weakT.map(t=>`<button class="topic" data-t="${t.id}">${SIGNS[t.sign]}<span class="tx"><span class="nm">${t.n[L]}</span><span class="meta">${cr(t.rules.length)}</span></span></button>`).join('')}</div></section>`:''}`;
    document.getElementById('again').onclick=runSmart;
    document.getElementById('h').onclick=()=>leaveHome();
    app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>open('topic-'+b.dataset.t));
  };
  go(render);
}

/* ---------- Mock exam ---------- */
/* first a short notice with the rules (brand/notify.js), then the exam */
const EX={n:50,min:30,pass:44,warn:5};
let introOpen=false;
function exam(){
  if(introOpen)return;load().catch(()=>{});
  const calm=!!st.set.calm,here=curKey==='exam',start=()=>{introOpen=false;here?withQ(startExam):to('exam',()=>withQ(startExam))};
  const N=window.MTNotify;if(!N||typeof N.examIntro!=='function')return start();
  introOpen=true;
  N.examIntro({title:T('exam'),facts:[cq(EX.n),calm?T('iCalm'):T('iTime',{n:EX.min}),T('iPass',{p:EX.pass})],timed:!calm,startLabel:T('iStart'),onStart:start,onCancel:()=>{introOpen=false}});
}
const tell=(kind,title,body)=>{const N=window.MTNotify;try{if(N&&N[kind])kind==='system'?N.system(title,body,'mt-exam'):N.notice(title+'. '+body)}catch(e){}};
function startExam(){
  clearTimer();setTab('exam');
  const {EXAM_Q,YN}=DB;
  const N=Math.min(EX.n,EXAM_Q.length),PASS=EX.pass,list=shuffle(EXAM_Q).slice(0,N),ans=new Array(N).fill(null);
  const orders=list.map(q=>q.L.ar[1]===YN.ar?[...q.L.ar[1].keys()]:shuffle([...q.L.ar[1].keys()]));inExam=true;examN=cur;
  const endAt=Date.now()+EX.min*6e4;let i=0,left=EX.min*60,warned=false,gOpen=false;const calm=!!st.set.calm;
  const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  const render=()=>{
    if(res!==null)return showRes();
    rerender=render;const q=list[i],order=orders[i];
    setMode('focus');const doneN=ans.filter(a=>a!==null).length;
    app.innerHTML=qView(q,{idx:doneN,n:N,label:T('exam'),cat:T('exam'),count:T('q')+' '+T('ofN',{i:i+1,n:N}),
      tools:(calm?'':`<span class="timer" id="tm" role="timer" aria-label="${T('aTime')}">${fmt(left)}</span>`)+`<button class="ib" id="say" aria-label="${T('listen')}" title="${T('listen')}">${IC.spk}</button>`,
      body:`${qText(q)}<div class="opts" role="group" aria-label="${T('answer')}">${optBtns(q,order,k=>ans[i]===k?'pick':'',k=>ans[i]===k)}</div>
      <details class="qgrid" ${gOpen?'open':''}><summary aria-label="${T('aGrid',{a:doneN,n:N})}">${ic('list')}<span>${T('qAll')}</span><span class="cnt">${T('ofN',{i:doneN,n:N})}</span></summary><div class="qn-in">${list.map((_,k)=>`<button class="qn${k===i?' cur':''}${ans[k]!==null?' done':''}" data-i="${k}" aria-label="${T('q')} ${k+1}"${k===i?' aria-current="true"':''}>${k+1}</button>`).join('')}</div></details>`,
      bar:`${i<N-1?`<button class="btn main" id="nx">${T('nextB')}</button>`:`<button class="btn main" id="fin">${T('submit')}</button>`}<button class="btn ghost" id="pv" ${i?'':'disabled'}>${T('prev')}</button>`});
    document.getElementById('say').onclick=()=>speak(qSpeech(q));
    app.querySelector('.qgrid').ontoggle=e=>{gOpen=e.currentTarget.open};
    app.querySelectorAll('.qn').forEach(b=>b.onclick=()=>{i=+b.dataset.i;render();window.scrollTo(0,0)});
    app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ans[i]=+b.dataset.k;render()});
    document.getElementById('pv').onclick=()=>{i--;render();window.scrollTo(0,0)};
    const nx=document.getElementById('nx');if(nx)nx.onclick=()=>{i++;render();window.scrollTo(0,0)};
    const fin=document.getElementById('fin');if(fin)fin.onclick=()=>{const open=ans.filter(a=>a===null).length;ask(T('cfSubmit')+(open?' '+T('cfOpen',{n:open}):''),finish)};
    document.getElementById('quit').onclick=()=>guard(leave);
  };
  let res=null;
  const finish=()=>{
    clearTimer();inExam=false;document.querySelector('.askbg [data-a="0"]')?.click();
    if(res===null){let s=0;list.forEach((q,k)=>{const ok=ans[k]===q.a;if(ok)s++;mark(q,ok)});st.exams.push({s,n:N,d:Date.now()});save();res=s}
    /* time ran out while Settings is open: keep Settings; its back button (render) now shows the result */
    if(app.querySelector('.set'))return;
    showRes();
  };
  const showRes=()=>{
    rerender=showRes;const s=res;
    const wrong=list.map((q,k)=>({q,k})).filter(x=>ans[x.k]!==x.q.a);
    setTab('exam');
    app.innerHTML=`<section class="result ${s>=PASS?'pass':'fail'}" role="status"><div class="w"><h1>${T('result')}</h1><div class="big">${T('ofN',{i:s,n:N})}</div>${road(s/N)}<p>${ic(s>=PASS?'check':'cross')}${s>=PASS?T('pass'):T('fail',{p:PASS})}</p>
    <div class="row"><button class="btn main" id="h">${T('home')}</button><button class="btn ghost" id="ex2">${T('exam')}</button></div></div></section>
    ${wrong.length?`<section class="w"><h2>${T('reviewWrong',{n:wrong.length})}</h2>${wrong.map(({q,k})=>{const r=tx(q),p=pic(q.img,q.t);return `<article class="rev">${p?`<div class="q-pic">${p}</div>`:''}<div><p class="q-cat">${esc(srcLabel(q))}</p><div class="qtext">${esc(r.q)}</div><div class="opts">${r.o.map((o,j)=>{const c=j===q.a?'ok':j===ans[k]?'bad':'';return `<div class="opt ${c}"><span class="ltr">${c?ic(c==='ok'?'check':'cross')+`<span class="sr-only">${T(c==='ok'?'correct':'wrongA')}: </span>`:LET[j]}</span><span>${esc(o)}</span></div>`}).join('')}</div><div class="why"><p>${esc(r.e)}</p></div></div></article>`}).join('')}</section>`:''}`;
    document.getElementById('ex2').onclick=()=>exam();
    document.getElementById('h').onclick=()=>leaveHome();
  };
  /* the time comes from the clock, not from counting ticks: a sleeping phone or a background tab slows ticks down */
  const step=()=>{if(!timerId)return;left=Math.max(0,Math.min(EX.min*60,Math.ceil((endAt-Date.now())/1000)));
    const el=document.getElementById('tm');if(el)el.textContent=fmt(left);
    if(left<=0){tell('system',T('tUp'),T('tUpD'));finish();return tell('notice',T('tUp'),T('tUpD'))}
    if(!warned&&left<=EX.warn*60){warned=true;tell('system',T('tWarn',{n:EX.warn}),T('tWarnD'));tell('notice',T('tWarn',{n:EX.warn}),T('tWarnD'))}};
  if(!calm){timerId=setInterval(step,1000);tick=step}
  go(render);
}

/* ---------- Flashcards ---------- */
function flash(list){
  clearTimer();
  let i=0,shown=false;
  const render=()=>{
    rerender=render;const q=list[i%list.length],r=tx(q),hl=helpL();
    setMode('focus');
    app.innerHTML=qView(q,{label:T('flash'),cat:srcLabel(q),count:T('card',{i:i+1}),x:'h',xl:T('home'),cls:'fl',
      tools:tool('say','speaker',T('listen')),
      body:`<div class="flash" id="card" ${shown?'aria-live="polite"':'role="button" tabindex="0"'}>${qText(q)}${shown?`<div class="opt ok"><span class="ltr">${ic('check')}</span><span>${esc(r.o[q.a])}${hl?hspan(tx(q,hl).o[q.a],hl):''}</span></div><div class="why"><p>${esc(r.e)}</p></div>`:`<p class="lead">${T('think')}</p>`}</div>`,
      bar:shown?`<button class="btn main" id="knew">${T('knew')}</button><button class="btn ghost" id="miss">${T('missed')}</button>`:`<button class="btn main" id="show">${T('reveal')}</button>`});
    const open=()=>{shown=true;render();if(st.set.tts)speak(r.o[q.a]+'. '+r.e)};
    document.getElementById('card').onclick=()=>{if(!shown)open()};
    document.getElementById('card').onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&!shown){e.preventDefault();open()}};
    document.getElementById('say').onclick=()=>speak(shown?r.q+'. '+r.o[q.a]+'. '+r.e:r.q);
    const sh=document.getElementById('show');if(sh)sh.onclick=open;
    const k=document.getElementById('knew');if(k)k.onclick=()=>{mark(q,true);i++;shown=false;render();window.scrollTo(0,0)};
    const m=document.getElementById('miss');if(m)m.onclick=()=>{mark(q,false);i++;shown=false;render();window.scrollTo(0,0)};
    document.getElementById('h').onclick=()=>leaveHome();
    if(st.set.tts&&!shown)setTimeout(()=>speak(r.q),150);
  };
  go(render);
}

/* ---------- Learning-style settings ---------- */
function settings(){
  rerender=settings;setTab('set');
  const segL={lang:'lang',help:'help',size:'size',ease:'ease',tts:'tts',learn:'learn',retry:'retry',len:'len',goal:'goal',calm:'calm'};
  const seg=(key,opts)=>`<div class="seg" data-key="${key}" role="group" aria-label="${esc(T(segL[key]))}">${opts.map(([v,lab])=>{const on=String(st.set[key])===String(v);return `<button class="${on?'on':''}" data-v="${v}" aria-pressed="${on}">${lab}</button>`}).join('')}</div>`;
  const onoff=[[1,T('on')],[0,T('off')]];
  const voiceWarn=canSpeak&&voices.length&&!hasVoice(L)?`<p class="d" data-bad>${T('ttsNo')}</p>`:(!canSpeak?`<p class="d" data-bad>${T('ttsNo')}</p>`:'');
  app.innerHTML=`<section class="w sets"><h1>${T('settings')}</h1><p class="lead">${T('setL')}</p>
  <div class="set"><strong>${T('lang')}</strong>${seg('lang',Object.keys(LANGS).map(k=>[k,LANGS[k].n]))}</div>
  <div class="set"><strong>${T('help')}</strong><p class="d">${T('helpD')}</p>${seg('help',[['',T('none')],...Object.keys(LANGS).filter(k=>k!==L).map(k=>[k,LANGS[k].n])])}</div>
  <div class="set"><strong>${T('size')}</strong>${seg('size',[[1,T('s1')],[2,T('s2')],[3,T('s3')]])}</div>
  <div class="set"><strong>${T('ease')}</strong><p class="d">${T('easeD')}</p>${seg('ease',onoff)}</div>
  <div class="set"><strong>${T('tts')}</strong><p class="d">${T('ttsD')}</p>${voiceWarn}${seg('tts',onoff)}<button class="tbtn" id="test">${IC.spk}<span>${T('listen')}</span></button></div>
  <div class="set"><strong>${T('learn')}</strong><p class="d">${T('learnSD')}</p>${seg('learn',onoff)}</div>
  <div class="set"><strong>${T('retry')}</strong><p class="d">${T('retryD')}</p>${seg('retry',onoff)}</div>
  <div class="set"><strong>${T('len')}</strong><p class="d">${T('lenD')}</p>${seg('len',[[5,'5'],[10,'10'],[15,'15'],[20,'20']])}</div>
  <div class="set"><strong>${T('goal')}</strong>${seg('goal',[[10,'10'],[20,'20'],[30,'30'],[50,'50']])}</div>
  <div class="set"><strong>${T('calm')}</strong><p class="d">${T('calmD')}</p>${seg('calm',onoff)}</div>
  <div class="row"><button class="btn main" id="done">${T('done')}</button></div></section>`;
  app.querySelectorAll('.seg').forEach(s=>s.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    const key=s.dataset.key,v=b.dataset.v;st.set[key]=key==='lang'||key==='help'?v:+v;
    if(key==='lang'){L=v;if(st.set.help===v)st.set.help=''}
    save();applyShell();settings();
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
  if(s0&&s0.n||!k||k==='exam'){curKey=k;history.replaceState({n:cur,prev:s0&&typeof s0.prev==='string'?s0.prev:null},'',urlOf(k));viewOf(k)()}
  else{history.replaceState({n:cur,prev:null},'',urlOf(''));views.set(cur,home);home();to(k,viewOf(k))}} /* opened on an inner page: back leads to home first */
document.documentElement.classList.add('ready');
if(window.__early){const b=document.getElementById(window.__early);if(b)b.click()} /* tapped before the code arrived (js/boot.js) */
/* the question bank: fetched when the first screen is done, or at once when a practice button is tapped */
{const warm=()=>setTimeout(()=>load().catch(()=>{}),300);if(document.readyState==='complete')warm();else window.addEventListener('load',warm)}
