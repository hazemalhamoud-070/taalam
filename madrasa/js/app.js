/* Road School (مدرسة الطريق) — views and router; owner: architect (shared with UI/A11Y for small fixes). See docs/ARCHITECTURE.md for ownership. */
import { SIGNS as SIGNS0, SIGN_INFO } from './signs.js';
import { SCN } from './scenes.js';
import { LANGS, UI } from './i18n.js';
import { Q, EXAM_Q, TOPICS, MISTAKES, YN } from './data/index.js';
import { DAY, st, save, today, shuffle, smartPick, topicOf, mastery, mark } from './store.js';

/* ---------- Language helpers ---------- */
let L=st.set.lang in LANGS?st.set.lang:'ar';
const T=(k,v)=>{let s=(UI[L][k]??UI.ar[k]);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s};
const tx=(q,l)=>{const r=q.L[l||L];return{q:r[0],o:r[1],e:r[2]}};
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
  return cls?'':`<div class="qsign small">${SIGNS[topicOf(tid).sign]}</div>`;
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
const IC={
 spk:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>',
 bulb:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>'
};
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
let timerId=null,rerender=()=>home(),inExam=false;
function clearTimer(){if(timerId){clearInterval(timerId);timerId=null}}
function applyShell(){
  const h=document.documentElement;h.lang=L;h.dir=LANGS[L].dir;document.body.dir=LANGS[L].dir;
  document.body.classList.toggle('sz2',st.set.size==2);document.body.classList.toggle('sz3',st.set.size==3);document.body.classList.toggle('ease',!!st.set.ease);
  document.getElementById('brand-name').textContent=T('brand');document.title=(L==='ar'?'امتحان القيادة النظري بالعربية':T('heroT'))+' | '+T('brand');
  const lg=document.getElementById('langs');lg.setAttribute('role','group');lg.setAttribute('aria-label',T('lang'));
  lg.innerHTML=Object.keys(LANGS).map(k=>`<button class="hbtn ${k===L?'on':''}" data-l="${k}" lang="${k}" title="${LANGS[k].n}" aria-label="${LANGS[k].n}" aria-pressed="${k===L}">${LANGS[k].s}</button>`).join('');
  document.getElementById('hdr-set').setAttribute('aria-label',T('tab_set'));document.getElementById('hdr-set').title=T('tab_set');
  document.getElementById('tabbar').setAttribute('aria-label',T('aNav'));
  const sk=document.querySelector('.skip');if(sk)sk.textContent=T('aSkip');
  document.getElementById('home-link').setAttribute('aria-label',T('brand')+' · '+T('home'));
  document.querySelectorAll('#langs .hbtn').forEach(b=>b.onclick=()=>{L=b.dataset.l;st.set.lang=L;save();applyShell();stopSpeak();rerender()});
}
const go=(fn)=>{rerender=fn;stopSpeak();fn();window.scrollTo(0,0)};
/* A11Y: views replace #app/#tabbar with innerHTML. When that drops keyboard focus, put it back on the
   same control in the new markup (same id / data-k / data-tab / data-i), else on <main> so screen
   readers and Tab continue from the new view instead of from the top of the page. */
let lastF=null;
const fKey=el=>el&&(el.id?'#'+el.id:['k','tab','i','t','v','l'].map(a=>el.dataset&&el.dataset[a]!=null?`[data-${a}="${el.dataset[a]}"]`:'').find(Boolean))||null;
document.addEventListener('focusin',e=>{if(e.target!==app)lastF=fKey(e.target)});
const refocus=()=>{if(!lastF)return;const a=document.activeElement;if(a&&a!==document.body&&a.isConnected)return;if(document.querySelector('.askbg'))return;
  let el=null;try{el=lastF&&document.querySelector('#app '+lastF+',#tabbar '+lastF)}catch{}
  if(el&&!el.disabled)el.focus({preventScroll:true});else app.focus({preventScroll:true})};
new MutationObserver(refocus).observe(app,{childList:true});

/* ---------- Home ---------- */
function home(){
  clearTimer();inExam=false;rerender=home;setTab('home');
  const total=Q.length, mastered=Q.filter(q=>(st.box[q.id]||0)>=2).length;
  const wrongN=Object.keys(st.wrong).filter(id=>(st.box[id]||0)<2).length;
  const last=st.exams[st.exams.length-1];
  const dn=st.day.d===today()?st.day.n:0, g=st.set.goal;
  const weak=TOPICS.filter(t=>t.id!=='exam').map(t=>({t,p:(m=>m.m/m.n)(mastery(t.id))})).sort((a,b)=>a.p-b.p)[0].t;
  app.innerHTML=`
  <section>
    <h1>${T('heroT')}</h1>
    <p class="lead">${T('heroL',{n:total,t:TOPICS.length})}</p>
    <div class="stats">
      <div class="stat"><b>${mastered}/${total}</b><span>${T('mastered')}</span></div>
      <div class="stat"><b>${wrongN}</b><span>${T('review')}</span></div>
      <div class="stat"><b>${dn}/${g}</b><span>${T('today')}${st.streak.n>1&&st.streak.last===today()?' · '+st.streak.n+' '+T('streak'):''}</span><div class="goal"><i style="width:${Math.min(100,Math.round(dn/g*100))}%"></i></div></div>
      <div class="stat"><b>${last?last.s+'/'+last.n:'—'}</b><span>${T('lastExam')}</span></div>
    </div>
  </section>
  <section>
    <h2>${T('next')}</h2>
    <div class="nextstep"><span>${SIGNS[weak.sign]}</span><div><strong>${weak.n[L]}</strong><p class="lead" style="margin:2px 0 8px">${T('nextD',{t:weak.n[L]})}</p><button class="btn sm" id="m-next">${T('start')}</button></div></div>
  </section>
  <section>
    <h2>${T('howStudy')}</h2>
    <div class="modes">
      <button class="mode primary" id="m-smart"><span class="ic">${SIGNS.B1}</span><span><strong>${T('smart')}</strong><small>${T('smartD',{n:st.set.len})}</small></span></button>
      <button class="mode" id="m-exam"><span class="ic">${SIGNS.STOP}</span><span><strong>${T('exam')}</strong><small>${T(st.set.calm?'examDC':'examD')}</small></span></button>
      <button class="mode" id="m-wrong"><span class="ic">${SIGNS.MATRIX_X}</span><span><strong>${T('wrong')}</strong><small>${T('wrongD')}</small></span></button>
      <button class="mode" id="m-flash"><span class="ic">${SIGNS.J_SIG}</span><span><strong>${T('flash')}</strong><small>${T('flashD')}</small></span></button>
    </div>
  </section>
  <section>
    <h2>${T('topics')}</h2>
    <div class="topics">${TOPICS.map(t=>{const m=mastery(t.id);return `<button class="topic" data-t="${t.id}">${SIGNS[t.sign]}<span><span class="nm">${t.n[L]}</span><div class="bar"><i style="width:${Math.round(m.m/m.n*100)}%"></i></div><span class="meta">${T('fixedOf',{m:m.m,n:m.n})} · ${T('rulesN',{n:t.rules.length})}</span></span></button>`}).join('')}</div>
  </section>
  <section>
    <h2>${T('exSit')}</h2>
    <p class="lead">${T('exSitD')}</p>
    <div class="row"><button class="btn" id="m-exq">${T('exq',{n:Q.filter(q=>q.src).length})}</button></div>
  </section>
  <p class="note">${T('note')}</p>`;
  const $=id=>document.getElementById(id);
  $('m-next').onclick=()=>go(()=>topic(weak.id));
  $('m-smart').onclick=()=>quiz(smartPick(Q,st.set.len),()=>T('smart'));
  $('m-exam').onclick=()=>exam();
  $('m-wrong').onclick=()=>{const p=Q.filter(q=>st.wrong[q.id]&&(st.box[q.id]||0)<2);p.length?quiz(shuffle(p),()=>T('wrong')):toastEmpty()};
  $('m-flash').onclick=()=>flash(smartPick(Q,Q.length));
  $('m-exq').onclick=()=>quiz(smartPick(Q.filter(q=>q.src),Math.max(st.set.len,20)),()=>topicOf('exam').n[L]);
  app.querySelectorAll('.topic').forEach(b=>b.onclick=()=>go(()=>topic(b.dataset.t)));
}
function toastEmpty(){app.insertAdjacentHTML('afterbegin',`<div class="why" role="status" style="margin-top:16px"><b>${T('noWrong')}</b> ${T('noWrongD')}</div>`);window.scrollTo(0,0)}

/* ---------- Lessons tab (replaces the old bank tab) ---------- */
function lessons(){
  clearTimer();inExam=false;rerender=lessons;setTab('lessons');
  app.innerHTML=`<section><h1>${T('lessonsT')}</h1><p class="lead">${T('lessonsL')}</p>
    <div class="topics">${TOPICS.map(t=>{const m=mastery(t.id);return `<button class="topic" data-t="${t.id}">${SIGNS[t.sign]}<span><span class="nm">${t.n[L]}</span><div class="bar"><i style="width:${m.n?Math.round(m.m/m.n*100):0}%"></i></div><span class="meta">${T('rulesN',{n:t.rules.length})} · ${T('fixedOf',{m:m.m,n:m.n})}</span></span></button>`}).join('')}</div>
  </section>
  <section class="lessons">
    <h2>${T('lessons')}</h2>
    <p class="lead">${T('lessonsD')}</p>
    ${MISTAKES.map(([s,m])=>`<div class="item"><div class="src">${s?T('examSrc',{a:s.split('·')[0],b:s.split('·')[1]}):''}</div>${esc(m[L])}</div>`).join('')}
    <div class="row"><button class="btn" id="m-exq">${T('exq',{n:Q.filter(q=>q.src).length})}</button></div>
  </section>
  <section class="methods">
    <h2>${T('methods')}</h2>
    <div class="rules"><ul style="margin:8px 0;padding-inline-start:20px">${UI[L].M.map(m=>`<li>${esc(m)}</li>`).join('')}</ul></div>
    <div class="row"><button class="btn ghost" id="m-set">${T('settings')}</button></div>
  </section>`;
  app.querySelectorAll('.topic').forEach(b=>b.onclick=()=>go(()=>topic(b.dataset.t)));
  document.getElementById('m-exq').onclick=()=>quiz(smartPick(Q.filter(q=>q.src),Math.max(st.set.len,20)),()=>topicOf('exam').n[L]);
  document.getElementById('m-set').onclick=()=>go(()=>settings(lessons));
}

/* ---------- Tab bar ---------- */
const TABS=[['home','<path d="M3 11 12 3l9 8v10h-6v-6H9v6H3z"/>'],['lessons','<path d="M4 5h11a3 3 0 0 1 3 3v12H7a3 3 0 0 1-3-3z"/><path d="M8 9h6M8 13h6"/>'],['exam','<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'],['set','<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>']];
let curTab='home';
function setTab(k){if(k)curTab=k;const el=document.getElementById('tabbar');if(!el)return;
  el.innerHTML=`<div class="in">${TABS.map(([id,p])=>`<button class="tab ${id===curTab?'on':''}" data-tab="${id}" aria-current="${id===curTab?'page':'false'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg><span>${T('tab_'+id)}</span></button>`).join('')}</div>`;
  refocus();el.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{const t=b.dataset.tab;if(t==='set'){document.getElementById('hdr-set').click();return}const act=()=>{if(t==='home')go(home);else if(t==='lessons')go(lessons);else exam()};if(inExam)return ask(T('cfQuit'),()=>{inExam=false;act()});act()});
}

/* ---------- Topic lesson ---------- */
function topic(tid){
  const t=topicOf(tid);rerender=()=>topic(tid);const hl=helpL();
  app.innerHTML=`<section><div style="display:flex;gap:14px;align-items:center"><span style="width:64px;flex:none">${SIGNS[t.sign]}</span><div><h1>${t.n[L]}</h1><p class="lead">${T('readRules')}</p></div></div>
  <div class="tipbox"><span style="width:28px;flex:none;color:var(--blue)">${IC.bulb}</span><div><b>${T('tip')}</b>${esc(t.tip[L])}${hl?hspan(t.tip[hl],hl):''}</div></div>
  <div class="row"><button class="tbtn" id="all">${IC.spk} ${T('listenAll')}</button></div>
  <div class="rules">${t.rules.map((r,i)=>{const li={ar:0,tr:1,nl:2};return `<div class="rule"><span class="k">${i+1}</span><div>${esc(r[li[L]])}${hl?hspan(r[li[hl]],hl):''}<div class="nl">${esc(r[3])}</div>${pic(r[4],tid,'pic')}<button class="tbtn" style="margin-top:6px" data-r="${i}">${IC.spk} ${T('listen')}</button></div></div>`}).join('')}</div>
  <div class="row"><button class="btn" id="go">${T('practiceTopic',{t:t.n[L]})}</button><button class="btn ghost" id="back">${T('back')}</button></div></section>`;
  const li={ar:0,tr:1,nl:2}[L];
  document.getElementById('all').onclick=()=>speak(t.rules.map(r=>r[li]).join('. '));
  app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>speak(t.rules[+b.dataset.r][li]));
  document.getElementById('go').onclick=()=>quiz(smartPick(Q.filter(q=>q.t===tid),Math.max(st.set.len,8)),()=>t.n[L]);
  document.getElementById('back').onclick=()=>go(home);
}

/* ---------- Question header ---------- */
function qBlock(q,idx,n,label,ex){
  const r=tx(q),hl=helpL();
  return `<h1 class="sr-only">${esc(label)} · ${T('ofN',{i:idx+1,n})}</h1><div class="qhead"><span class="chip">${esc(ex?T('examChip'):srcLabel(q))}</span><span>${esc(label)} · ${T('ofN',{i:idx+1,n})}</span></div>
  <div class="prog"><i style="width:${Math.round(idx/n*100)}%"></i></div>
  ${pic(q.img,q.t)}
  <div class="qtext">${esc(r.q)}</div>${hl?hspan(tx(q,hl).q,hl):''}`;
}
function optBtns(q,order,cls,pressed){
  const r=tx(q),hl=helpL(),h=hl?tx(q,hl).o:null;
  return order.map((k,i)=>`<button class="opt ${cls?cls(k):''}" data-k="${k}"${pressed?` aria-pressed="${!!pressed(k)}"`:''}><span class="ltr">${LET[i]}</span><span>${esc(r.o[k])}${h?hspan(h[k],hl):''}</span></button>`).join('');
}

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
    app.innerHTML=`<div class="qcard">${qBlock(q,i,list.length,lab())}
      <div class="tools"><button class="tbtn" id="say">${IC.spk} ${T('listen')}</button><button class="tbtn" id="hint">${IC.bulb} ${T('hint')}</button></div>
      <div class="opts">${optBtns(q,order)}</div><div id="fb" aria-live="polite"></div></div>
      <div class="row"><button class="btn ghost" id="quit">${T('quit')}</button></div>`;
    document.getElementById('say').onclick=()=>speak(qSpeech(q));
    document.getElementById('hint').onclick=e=>{
      const wrong=order.filter(k=>k!==q.a);const btn=[...app.querySelectorAll('.opt')].find(b=>+b.dataset.k===wrong[Math.floor(Math.random()*wrong.length)]);
      if(q.L.ar[1].length>2&&btn){btn.disabled=true;btn.classList.add('gone')}
      e.currentTarget.disabled=true;
      document.getElementById('fb').innerHTML=`<div class="tipbox"><span style="width:22px;flex:none;color:var(--blue)">${IC.bulb}</span><div><b>${T('tip')}</b>${esc(topicOf(q.t==='exam'?'prio':q.t).tip[L])}</div></div>`;
    };
    const pick=(k,replay)=>{
      const ok=k===q.a;let prev,extra='';
      if(replay){prev=got[i].prev;extra=got[i].extra}
      else{if(ok)score++; answered++;
        prev=mark(q,ok);
        if(!ok)wrongT[q.t]=(wrongT[q.t]||0)+1;
        if(!ok&&st.set.retry&&(retried[q.id]||0)<2){retried[q.id]=(retried[q.id]||0)+1;list.splice(Math.min(i+4,list.length),0,q);extra=1}
        got[i]={k,prev,extra};}
      if(extra)extra=`<p class="note" style="margin:6px 0 0">${T('retryNote')}</p>`;
      app.querySelectorAll('.opt').forEach(x=>{x.disabled=true;const kk=+x.dataset.k;if(kk===q.a)x.classList.add('ok');else if(kk===k)x.classList.add('bad')});
      const r=tx(q),hl=helpL();
      document.getElementById('fb').innerHTML=`<div class="why"><b>${ok?T('correct')+' ✓':T('wrongA')+' ✗'}</b> ${esc(r.e)}${hl?hspan(tx(q,hl).e,hl):''}${extra}</div>
        ${ok?`<div class="seg" id="conf" role="group"><button class="on" data-c="1" aria-pressed="true">${T('sure')}</button><button data-c="0" aria-pressed="false">${T('guess')}</button></div>`:''}
        <div class="row"><button class="btn" id="nx">${i+1<list.length?T('nextQ'):T('result')}</button><button class="tbtn" id="saye" aria-label="${T('listen')}">${IC.spk}</button></div>`;
      if(ok)document.querySelectorAll('#conf button').forEach(c=>c.onclick=()=>{
        document.querySelectorAll('#conf button').forEach(x=>{x.classList.toggle('on',x===c);x.setAttribute('aria-pressed',x===c)});
        if(c.dataset.c==='0'){st.box[q.id]=Math.max(0,prev-1);st.due[q.id]=Date.now();save();if(!retried[q.id]){retried[q.id]=1;list.splice(Math.min(i+5,list.length),0,q)}
          if(!document.getElementById('gn'))document.getElementById('conf').insertAdjacentHTML('afterend',`<p class="note" id="gn" style="margin:6px 0 0">${T('guessNote')}</p>`)}
      });
      document.getElementById('saye').onclick=()=>speak((ok?T('correct'):T('wrongA'))+'. '+r.o[q.a]+'. '+r.e);
      document.getElementById('nx').onclick=()=>{i++;render();window.scrollTo(0,0)};
      document.getElementById('nx').focus({preventScroll:true});
      if(st.set.tts&&!replay)speak((ok?T('correct'):T('wrongA'))+'. '+r.e);
    };
    app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>pick(+b.dataset.k));
    document.getElementById('quit').onclick=()=>go(home);
    if(got[i])return pick(got[i].k,true);
    if(st.set.tts)setTimeout(()=>speak(qSpeech(q)),150);
  };
  const learnCard=q=>{
    const r=tx(q),hl=helpL();
    app.innerHTML=`<div class="qcard learncard">${qBlock(q,i,list.length,lab())}
      <div class="why" style="border-color:var(--ok)"><b>${T('learnFirst')}</b> <span class="lead">${T('learnD')}</span>
      <div class="ans">${T('answer')}: ${esc(r.o[q.a])}</div>${hl?hspan(tx(q,hl).o[q.a],hl):''}
      <p style="margin:6px 0 0">${esc(r.e)}</p>${hl?hspan(tx(q,hl).e,hl):''}</div>
      <div class="row"><button class="btn" id="got">${T('gotIt')}</button><button class="tbtn" id="say">${IC.spk} ${T('listen')}</button></div></div>
      <div class="row"><button class="btn ghost" id="quit">${T('quit')}</button></div>`;
    const sayIt=()=>speak(r.q+'. '+T('answer')+': '+r.o[q.a]+'. '+r.e);
    document.getElementById('say').onclick=sayIt;
    document.getElementById('got').onclick=()=>{st0['L'+i]=1;render();window.scrollTo(0,0)};
    document.getElementById('quit').onclick=()=>go(home);
    if(st.set.tts)setTimeout(sayIt,150);
  };
  const done=()=>{
    rerender=done;
    const weakT=Object.entries(wrongT).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([t])=>topicOf(t));
    app.innerHTML=`<h1 class="sr-only">${T('result')}</h1><div class="qcard result" role="status"><div class="big">${score}/${answered}</div><p>${score===answered?T('allRight'):T('someWrong')}</p>
    ${weakT.length?`<p class="lead">${T('focusOn')} ${weakT.map(t=>`<button class="btn ghost sm" data-t="${t.id}">${t.n[L]}</button>`).join(' ')}</p>`:''}
    <div class="row" style="justify-content:center"><button class="btn" id="again">${T('newRound')}</button><button class="btn ghost" id="h">${T('home')}</button></div></div>`;
    document.getElementById('again').onclick=()=>quiz(smartPick(Q,st.set.len),()=>T('smart'));
    document.getElementById('h').onclick=()=>go(home);
    app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>go(()=>topic(b.dataset.t)));
  };
  go(render);
}

/* ---------- Mock exam ---------- */
function exam(){
  clearTimer();setTab('exam');
  const N=Math.min(50,EXAM_Q.length),PASS=44,list=shuffle(EXAM_Q).slice(0,N),ans=new Array(N).fill(null);
  const orders=list.map(q=>q.L.ar[1]===YN.ar?[...q.L.ar[1].keys()]:shuffle([...q.L.ar[1].keys()]));inExam=true;
  let i=0,left=30*60,gOpen=false;const calm=!!st.set.calm;
  const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  const render=()=>{
    if(res!==null)return showRes();
    rerender=render;const q=list[i],order=orders[i];
    app.innerHTML=`<div class="qcard"><div class="qhead"><span class="chip">${T('examChip')}</span>${calm?'':`<span class="timer" id="tm" role="timer" aria-label="${T('aTime')}">${fmt(left)}</span>`}</div>${qBlock(q,i,N,T('q'),1)}
    <div class="tools"><button class="tbtn" id="say">${IC.spk} ${T('listen')}</button></div>
    <div class="opts" role="group" aria-label="${T('answer')}">${optBtns(q,order,k=>ans[i]===k?'pick':'',k=>ans[i]===k)}</div>
    <div class="row"><button class="btn ghost" id="pv" ${i?'':'disabled'}>${T('prev')}</button>${i<N-1?`<button class="btn" id="nx">${T('nextB')}</button>`:`<button class="btn" id="fin">${T('submit')}</button>`}</div></div>
    <details class="qgrid" ${gOpen?'open':''}><summary aria-label="${T('aGrid',{a:ans.filter(a=>a!==null).length,n:N})}">${ans.filter(a=>a!==null).length}/${N}</summary><div class="qn-in">${list.map((_,k)=>`<button class="qn${k===i?' cur':''}${ans[k]!==null?' done':''}" data-i="${k}" aria-label="${T('q')} ${k+1}"${k===i?' aria-current="true"':''}>${k+1}</button>`).join('')}</div></details>
    <div class="row"><button class="btn ghost" id="quit">${T('quit')}</button></div>`;
    document.getElementById('say').onclick=()=>speak(qSpeech(q));
    app.querySelector('.qgrid').ontoggle=e=>{gOpen=e.currentTarget.open};
    app.querySelectorAll('.qn').forEach(b=>b.onclick=()=>{i=+b.dataset.i;render()});
    app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ans[i]=+b.dataset.k;render()});
    document.getElementById('pv').onclick=()=>{i--;render()};
    const nx=document.getElementById('nx');if(nx)nx.onclick=()=>{i++;render();window.scrollTo(0,0)};
    const fin=document.getElementById('fin');if(fin)fin.onclick=()=>{const open=ans.filter(a=>a===null).length;ask(T('cfSubmit')+(open?' '+T('cfOpen',{n:open}):''),finish)};
    document.getElementById('quit').onclick=()=>{ask(T('cfQuit'),()=>go(home))};
  };
  let res=null;
  const finish=()=>{
    clearTimer();inExam=false;
    if(res===null){let s=0;list.forEach((q,k)=>{const ok=ans[k]===q.a;if(ok)s++;mark(q,ok)});st.exams.push({s,n:N,d:Date.now()});save();res=s}
    /* time ran out while Settings is open: keep Settings; its back button (render) now shows the result */
    if(app.querySelector('.set'))return;
    showRes();
  };
  const showRes=()=>{
    rerender=showRes;const s=res;
    const wrong=list.map((q,k)=>({q,k})).filter(x=>ans[x.k]!==x.q.a);
    app.innerHTML=`<h1 class="sr-only">${T('result')}</h1><div class="qcard result" role="status"><div class="big ${s>=PASS?'pass':'fail'}">${s}/${N}</div><p>${s>=PASS?T('pass'):T('fail',{p:PASS})}</p></div>
    <section><h2>${T('reviewWrong',{n:wrong.length})}</h2>${wrong.map(({q,k})=>{const r=tx(q);return `<div class="qcard"><div class="qhead"><span class="chip">${esc(srcLabel(q))}</span></div>${pic(q.img,q.t)}<div class="qtext">${esc(r.q)}</div><div class="opts">${r.o.map((o,j)=>`<div class="opt ${j===q.a?'ok':(j===ans[k]?'bad':'')}"><span class="ltr">${LET[j]}</span><span>${esc(o)}</span></div>`).join('')}</div><div class="why">${esc(r.e)}</div></div>`}).join('')}
    <div class="row"><button class="btn" id="h">${T('home')}</button></div></section>`;
    document.getElementById('h').onclick=()=>go(home);
  };
  if(!calm)timerId=setInterval(()=>{left--;const el=document.getElementById('tm');if(el)el.textContent=fmt(left);if(left<=0)finish()},1000);
  go(render);
}

/* ---------- Flashcards ---------- */
function flash(list){
  clearTimer();
  let i=0,shown=false;
  const render=()=>{
    rerender=render;const q=list[i%list.length],r=tx(q),hl=helpL();
    app.innerHTML=`<div class="qcard"><h1 class="sr-only">${T('flash')} · ${T('card',{i:i+1})}</h1><div class="qhead"><span class="chip">${esc(srcLabel(q))}</span><span>${T('card',{i:i+1})}</span></div>
    ${pic(q.img,q.t)}
    <div class="flash" id="card" ${shown?'aria-live="polite"':'role="button" tabindex="0"'}><div><div class="qtext">${esc(r.q)}</div>${hl?hspan(tx(q,hl).q,hl):''}${shown?`<div class="ans">${esc(r.o[q.a])}</div><p class="lead">${esc(r.e)}</p>`:`<p class="lead">${T('think')}</p>`}</div></div>
    <div class="row">${shown?`<button class="btn" id="knew">${T('knew')}</button><button class="btn ghost" id="miss">${T('missed')}</button>`:`<button class="btn" id="show">${T('reveal')}</button>`}<button class="tbtn" id="say" aria-label="${T('listen')}">${IC.spk}</button><button class="btn ghost" id="h">${T('home')}</button></div></div>`;
    const reveal=()=>{shown=true;render();if(st.set.tts)speak(r.o[q.a]+'. '+r.e)};
    document.getElementById('card').onclick=()=>{if(!shown)reveal()};
    document.getElementById('card').onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&!shown){e.preventDefault();reveal()}};
    document.getElementById('say').onclick=()=>speak(shown?r.q+'. '+r.o[q.a]+'. '+r.e:r.q);
    const sh=document.getElementById('show');if(sh)sh.onclick=reveal;
    const k=document.getElementById('knew');if(k)k.onclick=()=>{mark(q,true);i++;shown=false;render()};
    const m=document.getElementById('miss');if(m)m.onclick=()=>{mark(q,false);i++;shown=false;render()};
    document.getElementById('h').onclick=()=>go(home);
    if(st.set.tts&&!shown)setTimeout(()=>speak(r.q),150);
  };
  go(render);
}

/* ---------- Learning-style settings ---------- */
function settings(back){
  rerender=()=>settings(back);setTab('set');
  const segL={lang:'lang',help:'help',size:'size',ease:'ease',tts:'tts',learn:'learn',retry:'retry',len:'len',goal:'goal',calm:'calm'};
  const seg=(key,opts)=>`<div class="seg" data-key="${key}" role="group" aria-label="${esc(T(segL[key]))}">${opts.map(([v,lab])=>{const on=String(st.set[key])===String(v);return `<button class="${on?'on':''}" data-v="${v}" aria-pressed="${on}">${lab}</button>`}).join('')}</div>`;
  const onoff=[[1,T('on')],[0,T('off')]];
  const voiceWarn=canSpeak&&voices.length&&!hasVoice(L)?`<p class="d" style="color:var(--bad)">${T('ttsNo')}</p>`:(!canSpeak?`<p class="d" style="color:var(--bad)">${T('ttsNo')}</p>`:'');
  app.innerHTML=`<section><h1>${T('settings')}</h1><p class="lead">${T('setL')}</p>
  <div class="set"><strong>${T('lang')}</strong><br>${seg('lang',Object.keys(LANGS).map(k=>[k,LANGS[k].n]))}</div>
  <div class="set"><strong>${T('help')}</strong><p class="d">${T('helpD')}</p>${seg('help',[['',T('none')],...Object.keys(LANGS).filter(k=>k!==L).map(k=>[k,LANGS[k].n])])}</div>
  <div class="set"><strong>${T('size')}</strong><br>${seg('size',[[1,T('s1')],[2,T('s2')],[3,T('s3')]])}</div>
  <div class="set"><strong>${T('ease')}</strong><p class="d">${T('easeD')}</p>${seg('ease',onoff)}</div>
  <div class="set"><strong>${T('tts')}</strong><p class="d">${T('ttsD')}</p>${voiceWarn}${seg('tts',onoff)} <button class="tbtn" id="test" style="margin-top:8px">${IC.spk} ${T('listen')}</button></div>
  <div class="set"><strong>${T('learn')}</strong><p class="d">${T('learnSD')}</p>${seg('learn',onoff)}</div>
  <div class="set"><strong>${T('retry')}</strong><p class="d">${T('retryD')}</p>${seg('retry',onoff)}</div>
  <div class="set"><strong>${T('len')}</strong><p class="d">${T('lenD')}</p>${seg('len',[[5,'5'],[10,'10'],[15,'15'],[20,'20']])}</div>
  <div class="set"><strong>${T('goal')}</strong><br>${seg('goal',[[10,'10'],[20,'20'],[30,'30'],[50,'50']])}</div>
  <div class="set"><strong>${T('calm')}</strong><p class="d">${T('calmD')}</p>${seg('calm',onoff)}</div>
  <div class="row"><button class="btn" id="done">${T('done')}</button></div></section>`;
  app.querySelectorAll('.seg').forEach(s=>s.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    const key=s.dataset.key,v=b.dataset.v;st.set[key]=key==='lang'||key==='help'?v:+v;
    if(key==='lang'){L=v;if(st.set.help===v)st.set.help=''}
    save();applyShell();settings(back);
  }));
  document.getElementById('test').onclick=()=>speak(T('heroT'));
  document.getElementById('done').onclick=()=>go(back||home);
}

document.getElementById('hdr-set').onclick=()=>{if(app.querySelector('.set'))return;const b=rerender;if(b&&(b.name==='home'||b.name==='lessons'))return go(settings);go(()=>settings(b))};
/* ---------- Boot ---------- */
const hl0=document.getElementById('home-link');const goHome=()=>{if(inExam)return ask(T('cfQuit'),()=>go(home));go(home)};hl0.onclick=goHome;hl0.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();goHome()}};
applyShell();home();
{const gf=document.getElementById('gfonts');if(gf)gf.media='all'} /* A11Y/PERF: web fonts load after first paint; system fonts until then */
document.documentElement.classList.add('ready');
