/* Road School (مدرسة الطريق) — hero and lesson-banner illustrations; owner: ILLUSTRATIONS.
   Original artwork, light flat style. Every export is an inline SVG string (no external files, no network).
   The .svg files next to this module are snapshots of the same artwork for use in <img> tags, the manifest or social cards.
   Usage:  import { HERO, BANNER, BANNERS } from './assets/img/art.js';  el.innerHTML = HERO;  el.innerHTML = BANNER('prio'); */
import { SIGNS, S } from '../../js/signs.js';
import { SCN } from '../../js/scenes.js';

const nest=(svg,x,y,w,h)=>svg.replace('<svg ',`<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
const pole=(key,x,y,s)=>`<rect x="${x-1.6}" y="${y+s/2-4}" width="3.2" height="${s*1.25}" rx="1.4" fill="#7b8794"/>`+nest(SIGNS[key],x-s/2,y-s/2,s,s);
const cloud=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="#fff"><ellipse cx="0" cy="10" rx="34" ry="12"/><circle cx="-12" cy="2" r="14"/><circle cx="10" cy="-2" r="18"/><circle cx="26" cy="6" r="11"/></g>`;
const treeS=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2" y="0" width="4" height="22" rx="2" fill="#8a6a4f"/><circle cx="0" cy="-6" r="16" fill="${c||'#86bf6e'}"/><circle cx="-5" cy="-11" r="8" fill="#a6d48c"/></g>`;
const windmill=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 60 L-7 0 H7 L12 60 Z" fill="#8f9bab"/><path d="M-8 0 Q0 -12 8 0 Z" fill="#6b7787"/><rect x="-3" y="44" width="6" height="16" rx="3" fill="#5b6574"/><g transform="translate(0 2)" stroke="#5b6574" stroke-width="2"><g fill="#fff" fill-opacity=".85">${[20,110,200,290].map(a=>`<g transform="rotate(${a})"><path d="M0 0 V-46"/><rect x="1" y="-44" width="9" height="34" fill-opacity=".85"/></g>`).join('')}</g></g><circle cy="2" r="3.5" fill="#5b6574"/></g>`;
const cyclist=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><g fill="none" stroke="#2b2f36" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="-16" cy="22" r="11"/><circle cx="20" cy="22" r="11"/><path d="M-16 22 L-4 4 H14 L20 22 M-4 4 L2 22 L14 4 M2 22 H-16 M10 -4 L14 4 M7 -4 H15"/></g><path d="M-1 -2 L-6 -26 Q-4 -34 4 -32 L10 -8 Z" fill="${c}"/><path d="M-4 -4 L4 14 L0 22" stroke="#33415c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M2 -28 L12 -8" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cx="-2" cy="-40" r="7" fill="#f2c9a0"/><path d="M-10 -42 Q-2 -54 7 -42 Z" fill="#2f9e5b"/></g>`;
const check=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="0" y="0" width="150" height="62" rx="16" fill="#fff"/><rect x="0" y="0" width="150" height="62" rx="16" fill="none" stroke="#dbe5f0"/><circle cx="31" cy="31" r="17" fill="#22c55e"/><path d="M23 31 L29 37 L40 25" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="58" y="18" width="70" height="9" rx="4.5" fill="#1f6fd6"/><rect x="58" y="35" width="48" height="8" rx="4" fill="#cfe0f5"/></g>`;

/* ---------- hero: Dutch polder road, car, cyclist, signs (640 x 400) ---------- */
const HERO=`<svg viewBox="0 0 640 400" role="img" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="hero-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9ecff"/><stop offset="1" stop-color="#f6fbff"/></linearGradient></defs>
<rect width="640" height="400" rx="28" fill="url(#hero-sky)"/>
<circle cx="540" cy="76" r="34" fill="#ffe27a"/><circle cx="540" cy="76" r="52" fill="#ffe27a" opacity=".25"/>
${cloud(120,70,1)}${cloud(380,50,.8)}${cloud(600,140,.6)}
<path d="M0 220 Q160 196 320 214 T640 206 V400 H0 Z" fill="#cfe6bd"/>
<path d="M0 236 Q160 214 320 230 T640 224 V400 H0 Z" fill="#bcdba6"/>
<path d="M0 252 H640" stroke="#a9d3ec" stroke-width="6"/>
${windmill(92,158,1)}${treeS(190,214,1)}${treeS(222,218,.8,'#7fb069')}${treeS(470,210,1.1)}${treeS(505,216,.8,'#7fb069')}
<path d="M0 286 H640 V372 H0 Z" fill="#717a86"/>
<path d="M0 286 H640" stroke="#c3c9d1" stroke-width="4"/><path d="M0 372 H640" stroke="#c3c9d1" stroke-width="4"/>
<path d="M0 329 H640" stroke="#fff" stroke-width="4" stroke-dasharray="26 18"/>
<path d="M0 262 H640 V284 H0 Z" fill="#cf7464"/>
${cyclist(380,252,.95,'#e08a1e')}
${S.side(150,300,'#1f6fd6',3).replace('<g ','<g ')}
${pole('B6',560,196,44)}${pole('A50',612,206,36)}${pole('G11',318,206,30)}
${check(26,30)}
<path d="M0 372 H640 V400 H0 Z" fill="#e8ebef"/>
</svg>`;

/* ---------- lesson banners (600 x 200): scene on one side, the topic sign large on the other ---------- */
const SPEC={
 prio:{sign:'B6',bg:'#e8f1fd',sc:{k:'x',v:[['car','S','me','s'],['car','E','A'],['bike','N','B','l']],m:[['shark','E'],['shark','W']]}},
 signs:{sign:'J_SIG',bg:'#fdf3e3',sc:{k:'r',zebra:80,bike:1,v:[['car','S','me'],['ped','A','',0,{x:130,y:88,r:90}]]}},
 speed:{sign:'A50',bg:'#fde9eb',sc:{k:'r',rural:1,v:[['car','S','me',0,{d:40}],['truck','N','A',0,{d:30}]]}},
 light:{sign:'LOW',bg:'#e9ecf8',sc:{k:'r',rural:1,fx:'night',v:[['car','S','me',0,{d:50}]]}},
 overtake:{sign:'F1',bg:'#fde9eb',sc:{k:'r',yl:'solid',rural:1,v:[['car','S','me',0,{d:70}],['bike','S','A',0,{d:10}],['car','N','B',0,{d:60}]]}},
 park:{sign:'E1',bg:'#e8f1fd',sc:{k:'r',bay:1,v:[['bus','A','',0,{x:193,y:80}],['car','S','me',0,{d:70}]]}},
 highway:{sign:'MATRIX_X',bg:'#eaf0f5',sc:{k:'h',sh:1,mx:['X','A','100'],v:[['car','A','me',0,{x:150,y:150}],['truck','A','',0,{x:193,y:110}],['car','A','',0,{x:106,y:90}]]}},
 police:{sign:'COP_UP',bg:'#eef3f8',sc:{k:'x',v:[['police','S','me'],['car','W','A'],['bike','E','B']]}},
 car:{sign:'STARTSTOP',bg:'#e6f6ec',sc:{k:'r2',arrows:1,v:[['car','A','me',0,{x:130,y:140}],['van','A','',0,{x:170,y:150}]]}},
 exam:{sign:'J_KIDS',bg:'#fdf3e3',sc:{k:'o',bikering:1,v:[['car','S','me','r'],['bike','A','B',0,{x:150,y:34,r:270}],['car','W','A','s']]}}
};
const BANNER=(id)=>{const b=SPEC[id]||SPEC.prio;
 return `<svg viewBox="0 0 600 200" role="img" xmlns="http://www.w3.org/2000/svg"><rect width="600" height="200" rx="22" fill="${b.bg}"/><circle cx="470" cy="100" r="92" fill="#fff" opacity=".7"/><circle cx="560" cy="30" r="40" fill="#fff" opacity=".5"/>`+
  `<g><rect x="22" y="18" width="246" height="164" rx="16" fill="#fff"/>${nest(SCN(b.sc,''),27,23,236,154)}</g>`+
  `<rect x="${470-2.5}" y="150" width="5" height="44" rx="2" fill="#7b8794"/>${nest(SIGNS[b.sign],400,30,140,140)}</svg>`};
const BANNERS=Object.fromEntries(Object.keys(SPEC).map(k=>[k,BANNER(k)]));

export { HERO, BANNER, BANNERS };
