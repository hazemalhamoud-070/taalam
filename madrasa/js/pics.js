/* Road School (مدرسة الطريق) — picture kit: side views, driver views, close-ups, people and objects; owner: ILLUSTRATIONS.
   drawPic(spec) returns an <svg viewBox="0 0 300 200"> string. A spec is a list of parts, drawn from back to front:
     [ ['side',{env:'town'}], ['car',150,168,{c:'#2f6fc4'}], ['ok',270,30] ]
   A part is [name, ...arguments]; most take x, y (the point on the ground) and options {s: scale, f: mirrored, r: turned, o: opacity}.
   Side views share one scale: 27 units = 1 metre (at s 1), so measurements in a picture are true.
   The specs per question are in js/data/pics.js. All artwork is original; names, plates and documents are fictional
   (plates hold vowels, which real Dutch plates never do). Ids are unique per call. */
import { SIGNS } from './signs.js';
import { SCN } from './scenes.js';

const RD='#717a86',RD2='#646d79',GR='#cfe6bd',GR2='#bcdba6',SW='#e8ebef',CURB='#c3c9d1',INK='#14233a',DK='#262b33',GL='#cfe6f7',GL2='#9cc3e0',
 RED='#d62839',GRN='#2f9e44',YEL='#f6c500',BLU='#0b4ea2',AMB='#ffa500',SKIN='#f2c9a0',WOOD='#d9b98c',MET='#b6bdc6',MET2='#8b949f';
const FT='font-family="Arial,Helvetica,sans-serif" font-weight="700"';
let uid=0,cur=null;
/* ---------- small helpers ---------- */
const R=(x,y,w,h,f,r=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}"${r?` rx="${r}"`:''} fill="${f}" ${e}/>`;
const C=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const E=(x,y,a,b,f,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
const D=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
const L=(d,c,w=2,e='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const X=(x,y,t,z,c=INK,e='')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${c}" text-anchor="middle" ${FT} ${e}>${t}</text>`;
const LINE='stroke="#0004" stroke-width=".8"';
const G=(x,y,o,s)=>`<g transform="translate(${x} ${y})${o.r?` rotate(${o.r})`:''}${o.s||o.f?` scale(${(o.f?-1:1)*(o.s||1)} ${o.s||1})`:''}"${o.o?` opacity="${o.o}"`:''}>${s}</g>`;
const shadow=(x,w,o=.2)=>E(x,0,w,3,'#1b2430',`opacity="${o}"`);
/* gradients, made once per picture when a part asks for them */
const grad=(n,a,b,dir='x1="0" y1="0" x2="0" y2="1"')=>{const id=cur.id+n;cur.defs[id]=`<linearGradient id="${id}" ${dir}><stop offset="0" ${a}/><stop offset="1" ${b}/></linearGradient>`;return `url(#${id})`};
const beam=()=>grad('b','stop-color="#fff3b0" stop-opacity=".85"','stop-color="#fff3b0" stop-opacity="0"','x1="0" y1="0" x2="1" y2="0"');
const clip=(n,s)=>{const id=cur.id+n;cur.defs[id]=`<clipPath id="${id}">${s}</clipPath>`;return `clip-path="url(#${id})"`};
const sign=(k,x,y,z)=>SIGNS[k].replace('<svg ',`<svg x="${x-z/2}" y="${y-z/2}" width="${z}" height="${z}" `).replace(' role="img"','');
const plate=(x,y,w,t,bg=YEL)=>{const h=w*.23;return `<g transform="translate(${x-w/2} ${y-h/2})">${R(0,0,w,h,bg,w*.03,`stroke="#222" stroke-width="${w*.014}"`)}${R(0,0,w*.1,h,'#1f4fb4',w*.03)}${X(w*.55,h*.79,t,h*.8,'#1d1d1f',`textLength="${w*.8}" lengthAdjust="spacingAndGlyphs"`)}</g>`};
/* white plate that repeats the number of the car: trailers up to 750 kg (black on white, no NL field) */
const plateW=(x,y,w,t)=>{const h=w*.23;return `<g transform="translate(${x-w/2} ${y-h/2})">${R(0,0,w,h,'#fff',w*.03,`stroke="#222" stroke-width="${w*.02}"`)}${X(w*.5,h*.79,t,h*.8,'#1d1d1f',`textLength="${w*.86}" lengthAdjust="spacingAndGlyphs"`)}</g>`};
const CARP='12-AUE-3',TRP='WE-34-OU';

/* ---------- surroundings ---------- */
const cloud=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".85"><ellipse rx="20" ry="6"/><circle cx="-6" cy="-5" r="7"/><circle cx="5" cy="-6" r="9"/></g>`;
const tree=(x,y,s,c='#7fb069')=>`<g transform="translate(${x} ${y}) scale(${s})">${R(-2,-16,4,16,'#8a6a48')}${C(0,-28,14,c)}${C(-7,-22,9,c)}${C(8,-22,9,c)}${C(-4,-32,7,'#fff','opacity=".18"')}</g>`;
const CF=['#c98568','#d9c3a2','#a9b6c6','#b96f58','#e3d2b8','#9fae9a'];
const house=(x,y,w,h,i)=>{const c=CF[i%6],t=i%3,g=w*.42;
 const top=t===0?`M${x} ${y-h}L${x+w/2} ${y-h-g}L${x+w} ${y-h}Z`:t===1?`M${x} ${y-h}V${y-h-g*.3}H${x+w*.18}V${y-h-g*.6}H${x+w*.34}V${y-h-g}H${x+w*.66}V${y-h-g*.6}H${x+w*.82}V${y-h-g*.3}H${x+w}V${y-h}Z`:`M${x} ${y-h}L${x+w*.14} ${y-h-g*.6}H${x+w*.86}L${x+w} ${y-h}Z`;
 let s=D(top,t===1?c:'#8c5a4a')+R(x,y-h,w,h,c);const n=Math.max(1,Math.round(h/22)),fh=h/n;
 for(let f=0;f<n;f++)for(let k=0;k<2;k++){if(f===n-1&&k===1){s+=R(x+w*.6,y-fh*.72,w*.22,fh*.72,'#3f5b52');continue}
  s+=R(x+w*(.14+k*.44),y-h+f*fh+fh*.2,w*.28,fh*.5,'#fff')+R(x+w*(.17+k*.44),y-h+f*fh+fh*.25,w*.22,fh*.4,'#8fb3cc')}
 return s+R(x,y-h,w,h,'#fff',0,'opacity=".12"')};
const sky=(w,h=200)=>R(0,0,300,h,grad('s',`stop-color="${w==='night'?'#1c2c48':w==='grey'?'#b9c4cf':'#bfe0f5'}"`,`stop-color="${w==='night'?'#40557a':w==='grey'?'#dde3e8':'#eef8fd'}"`));
const row=(y,k=1)=>{let s='',x=-6,i=0;while(x<300){const w=(30+(i*7)%13)*k,h=(42+(i*17)%25)*k;s+=house(x,y,w,h,i);x+=w+(i%3===2?9*k:0);i++}return s};
const B={
 /* side view of a road; y = top of the road */
 side(o={}){const y=o.y||146,e=o.env||'rural';let s=sky(o.w)+(o.w?'':cloud(60,26,1)+cloud(232,18,.8));
  if(e==='town')s+=row(y-8)+R(0,y-8,300,8,SW)+L(`M0 ${y-1}H300`,CURB,2);
  else{s+=D(`M0 ${y-20}Q70 ${y-38} 150 ${y-26}T300 ${y-30}V${y}H0Z`,'#dcecc9')+D(`M0 ${y-14}H300V${y}H0Z`,GR);
   s+=e==='mway'?[20,64,120,190,246,286].map((x,i)=>tree(x,y-12,.8+i%3*.2,'#94bf80')).join('')+R(0,y-10,300,4,MET,1)+[10,60,110,160,210,260].map(x=>R(x,y-9,3,9,MET2)).join(''):tree(26,y-8,1.3)+tree(272,y-6,1.5)+tree(236,y-10,.8,'#94bf80')+tree(62,y-12,.7,'#94bf80')+`<g transform="translate(118 ${y-13})">${R(0,-10,26,10,'#c98568')}${D('M-3 -10L13 -22L29 -10Z','#8c5a4a')}${R(4,-7,4,7,'#5a4632')}${R(14,-7,7,4,GL)}</g>`}
  s+=R(0,y,300,200-y,RD)+R(0,y+2,300,1.5,'#fff',0,'opacity=".8"');
  return s+(o.line===0?'':`<path d="M0 ${y+38}H300" stroke="#fff" stroke-width="3" stroke-dasharray="26 18"/>`)+(o.wet?R(0,y,300,200-y,'#9fd0ea',0,'opacity=".28"')+[[40,y+15],[150,y+45],[250,y+20]].map(([a,b])=>E(a,b,34,3,'#d5ecf8','opacity=".55"')).join(''):'')},
 /* view of a driver on the right-hand lane. The eye point is 140,76 */
 persp(o={}){const e=o.env||'rural',hy=76,vx=140,q=(xb,y)=>vx+(xb-vx)*(y-hy)/124,st=(a,b,f,ex='')=>D(`M${vx} ${hy}L${a} 200H${b}Z`,f,ex);
  let s=sky(o.w)+(o.w?'':cloud(54,24,1)+cloud(214,16,.75));
  if(e==='town'){s+=row(hy+3,.42);
   for(const [x,w,h,i] of [[86,18,26,1],[66,21,34,0],[40,27,46,3],[6,35,64,2],[-34,41,86,4],[176,18,26,2],[193,21,35,4],[213,28,48,0],[240,36,66,1],[275,44,90,3]])s+=house(x,hy+6+h*.17,w,h,i);
   s+=D(`M0 ${hy+22}L${vx} ${hy}L300 ${hy+22}V200H0Z`,SW)+st(-215,322,CURB)}
  else{s+=D(`M0 ${hy-6}Q60 ${hy-16} 130 ${hy-5}T300 ${hy-9}V${hy+4}H0Z`,'#a9cf95')+R(0,hy,300,124,GR);
   if(e==='rural'){s+=D(`M${vx} ${hy}L-300 200H-262Z`,'#9fd0ea')+[[96,86,.45],[70,96,.8],[28,112,1.35],[176,86,.42],[196,95,.72]].map(([x,y,z])=>tree(x,y,z)).join('')}
   else s+=[[20,82,.6],[52,81,.5],[88,79,.35],[190,79,.35],[226,81,.5],[268,83,.7]].map(([x,y,z])=>tree(x,y,z,'#94bf80')).join('')}
  if(e==='mway'){s+=st(-205,330,RD)+st(-203,-194,'#fff')+st(264,274,'#fff');
   s+=dashP(vx,hy,35,.045)+(o.spits?st(166,175,'#fff'):'');
   s+=D(`M${vx} ${hy-2}L-70 150V166L${vx} ${hy}Z`,MET)+D(`M${vx} ${hy-2}L-70 150V153L${vx} ${hy-1}Z`,'#dfe4e9')}
  else{s+=st(-190,276,RD)+(o.edge===0?'':st(-184,-178,'#fff',e==='town'?'opacity="0"':'')+st(264,270,'#fff',e==='town'?'opacity="0"':''));
   s+=o.one?'':o.solid?st(40,48,'#fff'):dashP(vx,hy,44,.045)}
  if(o.bus)s+=`<g opacity=".96">${D(`M${vx} ${hy}L150 200H157Z`,'#fff')}${`<g transform="translate(196 184) skewX(24) scale(.86 .55)" >${X(0,0,'BUS',40,'#fff')}</g>`}</g>`;
  return s},
 /* a quiet table top, seen from above, for papers and objects */
 desk(o={}){const c=o.c||'#ead7b8';return R(0,0,300,200,c)+[34,78,121,166].map(y=>L(`M0 ${y}H300`,'#0000001c',1.2)).join('')+[[30,16],[190,56],[90,98],[230,142],[60,186]].map(([x,y])=>L(`M${x} ${y}q22 -5 44 0t40 0`,'#00000012',1.4)).join('')},
 room(o={}){return R(0,0,300,200,o.c||'#e6eef5')+R(0,o.y||150,300,60,o.g||'#cdd8e2')+R(0,o.y||150,300,3,'#fff',0,'opacity=".6"')},
 /* top view from js/scenes.js, with extra parts on top */
 scn(sp){return SCN(sp,'').replace(/^<svg [^>]*>/,'<g>').replace(/<\/svg>$/,'</g>')},
 night(o=.45){return R(0,0,300,200,'#0d1a33',0,`opacity="${o}"`)},
 rain(){let s='';for(let i=0;i<70;i++){const x=(i*47)%310,y=(i*83)%200;s+=`M${x} ${y}l-3 11`}return R(0,0,300,200,'#5d7389',0,'opacity=".16"')+L(s,'#eaf5fc',1.1,'opacity=".75"')},
 snow(){let s='';for(let i=0;i<70;i++)s+=C((i*53)%300,(i*37)%200,1+i%3*.5,'#fff');return s},
 fog(o=.7,y=0,h=200){return R(0,y,300,h,'#eef2f5',0,`opacity="${o}"`)}
};
/* dashes that shrink towards the eye point */
function dashP(vx,vy,xb,w){let s='';for(let i=0,a=1;i<9;i++){const b=a*.80,p=(t,k)=>`${(vx+(xb+k-vx)*t).toFixed(1)} ${(vy+(200-vy)*t).toFixed(1)}`,z=w*100;s+=`M${p(a,-z)}L${p(b,-z)}L${p(b,z)}L${p(a,z)}Z`;a=b*.80}return D(s,'#fff')}

/* ---------- vehicles from the side (front = right, 0,0 = back bumper on the ground) ---------- */
const wheel=(x,r,o={})=>{const y=-r,k=o.flat?` transform="translate(0 ${r*.09}) scale(1 .94)"`:'';let s='';for(let i=0;i<5;i++)s+=`<rect x="${-r*.09}" y="${-r*.6}" width="${r*.18}" height="${r*.5}" fill="${MET2}" transform="rotate(${i*72})"/>`;
 return `<g transform="translate(${x} ${y})"><g${k}>${o.flat?D(`M${-r*.98} ${r*.2}Q${-r*1.12} ${r*.95} ${-r*.6} ${r}H${r*.6}Q${r*1.12} ${r*.95} ${r*.98} ${r*.2}Z`,DK):''}${C(0,0,r,DK)}${C(0,0,r*.86,'none','stroke="#4a515c" stroke-width=".7"')}</g>${C(0,0,r*.64,'#dfe4e9')}${s}${C(0,0,r*.18,'#6b7480')}</g>`};
const head1=(x,y,hair='#5b3a24',c='#2f6fc4')=>D(`M${x-6.5} ${y+11}Q${x-6} ${y+4} ${x} ${y+4}Q${x+6} ${y+4} ${x+6.5} ${y+11}Z`,c)+C(x,y,4.3,SKIN)+D(`M${x-4.4} ${y+1.2}A4.5 4.5 0 0 1 ${x+3.4} ${y-3}Q${x-1} ${y-2} ${x-2.4} ${y+1.6}Z`,hair);
const bikeS=(c='#d23c3c')=>`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#2b2f36" stroke-width="1.7">${C(9,-9,8.6,'none')}${C(37,-9,8.6,'none')}</g><g stroke="#9aa3ad" stroke-width=".4"><path d="M9 -17V-1M1 -9H17M3 -15L15 -3M15 -15L3 -3M37 -17V-1M29 -9H45M31 -15L43 -3M43 -15L31 -3"/></g><path d="M9 -9L16 -21H32L37 -9M16 -21L21 -8L32 -21M21 -8H9" stroke="${c}" stroke-width="2"/><path d="M16 -21L15 -25M32 -21L30.6 -27H34.5" stroke="#2b2f36" stroke-width="1.7"/><path d="M12 -25.4H18.4" stroke="#2b2f36" stroke-width="2.8"/></g>${C(21,-8,2.2,'#2b2f36')}`;
const hzL=(x,y)=>C(x,y,7,AMB,'opacity=".35"')+C(x,y,3,AMB,'stroke="#fff" stroke-width=".7"');
const V={
 /* o: c colour, head/tail/brake/haz/fogr lights, d:0 no driver, pas, rack, bikes, box, snow, flat, ball */
 car(x,y,o={}){const c=o.c||'#2f6fc4';let s=shadow(60,62);
  if(o.head)s+=D(o.head===2?'M113 -21L190 -42V4L113 -17Z':'M113 -21L176 -18V2L113 -17Z',beam());
  if(o.ball)s+=L('M6 -10H-3V-13',DK,2.4)+C(-3,-14,2.3,MET2);
  s+=D('M12 -11H108V-7H12Z',DK);
  s+=D('M4 -8Q1 -9 1 -14L2 -24Q2.6 -28 5.4 -30L14 -40Q16.4 -42.8 21 -42.8H57Q63 -42.8 67 -39.8L82 -28.4L105 -25Q115 -23.4 117.4 -17L118 -11.5Q118 -8 114.6 -8Z',c,LINE);
  s+=D('M1.2 -16H118L118 -11.5Q118 -8 114.6 -8H4Q1 -9 1.2 -16Z','#000','opacity=".13"')+L('M6 -26.4Q50 -28 104 -23.4','#fff',1,'opacity=".45"');
  s+=D('M14.6 -29.4L21 -38Q22 -39.4 24 -39.4H41V-29.4Z',GL)+D('M44.4 -39.4H57Q61.4 -39.4 64.4 -37.2L75.6 -29H44.4Z',GL);
  if(o.d!==0)s+=`<g ${clip('w','<path d="M14.6 -29.4L21 -38Q22 -39.4 24 -39.4H41V-29.4ZM44.4 -39.4H57Q61.4 -39.4 64.4 -37.2L75.6 -29H44.4Z"/>')}>${R(36,-39,5,12,'#5f6873',2)}${head1(54,-33.4,'#3d2a1c','#3a4759')}${o.pas?head1(30,-33,'#8a5a33','#b9476a'):''}</g>`;
  s+=D('M24 -39.4L20 -29.4H25L29 -39.4ZM49 -39.4L46 -34V-39.4Z','#fff','opacity=".4"');
  s+=L('M42.7 -39V-10.5M42.7 -29H14.6M76.4 -28.6Q79 -20 76 -11M18 -20Q15 -26 14.6 -29','#0000003d',.9)+R(33,-25.6,6.4,1.7,'#0005',.8)+R(66,-25.6,6.4,1.7,'#0005',.8);
  s+=D('M72.4 -33.6Q78 -34.6 78.4 -29.6L73 -29Z',c,LINE);
  s+=D('M106 -24.7Q114.4 -23 116.4 -18.4L108 -18.6Q105.4 -21 106 -24.7Z','#fff8d6','stroke="#0003" stroke-width=".6"')+D('M1.9 -25L2.6 -28Q7 -29.6 8.4 -27L7 -18.6L1.4 -18Z',o.brake||o.tail?'#ff2a2a':'#c4292c');
  if(o.tail||o.brake)s+=C(3,-23,o.brake?10:7,'#ff2a2a','opacity=".3"');
  if(o.fogr)s+=C(3,-13,12,'#ff1a1a','opacity=".38"')+R(.4,-15,4,4,'#ff1a1a',1);
  if(o.haz)s+=hzL(5,-20)+hzL(113,-21);
  s+=[24,95].map(w=>C(w,-10,12,'#1b2028',`${clip('a'+w,`<rect x="${w-13}" y="-23" width="26" height="15"/>`)}`)+wheel(w,9.8,o)).join('');
  if(o.rack||o.bikes||o.box)s+=L('M24 -43V-46M56 -43V-46M20 -46.4H61',DK,1.8);
  if(o.bikes)s+=`<g transform="translate(17 -43.5)">${bikeS('#d23c3c')}</g><g transform="translate(24 -43)" opacity=".9">${bikeS('#2f9e44')}</g>`;
  if(o.box)s+=D('M12 -48Q12 -61 22 -61H54Q66 -60 70 -48Z','#3a4452',LINE)+L('M13 -53H67','#fff',.7,'opacity=".4"');
  if(o.snow)s+=D('M12 -40Q18 -52 30 -50Q44 -54 58 -50Q68 -47 68 -39Q60 -44 40 -43Q22 -44 12 -40Z','#fff',LINE)+D('M80 -29Q92 -34 108 -26L104 -24.6Q90 -28 80 -29Z','#fff',LINE);
  return G(x,y,o,s)},
 /* box trailer; 0,0 = under the coupling. o: braked, load: tiles|pipes|planks|leaves|crates, at -1 back 0 axle 1 front, net, board, lift: nose up */
 trailer(x,y,o={}){let t='',s=shadow(-56,46);const yb=-17;
  const at=o.at||0;
  if(o.load==='tiles'){const cx=-57+at*22;for(let r=0;r<6;r++)for(let k=0;k<3;k++)t+=R(cx-11.4+k*7.7,-23-r*5.4,7.2,5,['#a5abb3','#bcc2c9'][(r+k)%2],.6,LINE)}
  if(o.load==='pipes'){const e=-90-(o.over||40);for(const [k,c] of [[0,'#c98a3c'],[1,'#d79a4c'],[2,'#e3ab62']])t+=R(e+k*1.5,-37-k*4,-28-e,4.2,c,2,LINE)+E(e+k*1.5+1,-34.9-k*4,1.2,1.8,'#5d3d14')}
  if(o.load==='planks'){const e=-90-(o.over||40);for(let k=0;k<3;k++)t+=R(e+k*3,-36.5-k*3.6,-28-e-k*4,3.4,['#d9b277','#caa062','#e3c08a'][k],.5,LINE)}
  if(o.load==='leaves')t+=D('M-90 -32Q-88 -50 -74 -48Q-64 -58 -52 -50Q-36 -54 -26 -32Z','#7fa35b',LINE)+[[-80,-42],[-66,-47],[-52,-43],[-40,-42],[-72,-37],[-46,-36]].map(([a,b],i)=>D(`M${a} ${b}q5 -7 11 -3q-3 7 -11 3Z`,i%2?'#a9c46c':'#c98a3c')).join('')+L('M-84 -40L-94 -54M-70 -48L-76 -62M-38 -46L-28 -58','#7a5836',2);
  if(o.load==='crates')t+=R(-78,-46,24,16,'#c99a5b',1,LINE)+R(-52,-42,18,12,'#b98648',1,LINE)+L('M-78 -38H-54M-52 -36H-34','#0003',1);
  s+=t;
  s+=D(`M-32 ${yb+3}L-6 -14H0V-10H-6L-32 ${yb+7}Z`,MET2,LINE)+D('M-8 -17H1Q4 -17 4 -13V-10H-8Z','#4a525d')+L('M-6 -17L-12 -21','#c8102e',2);
  s+=L('M-16 -20V-8','#5f6873',2)+C(-16,-6.5,3,DK);
  if(o.braked)s+=L('M-20 -14L-17 -27',RED,2.2);
  s+=R(-90,-33,66,17,'#c7cdd5',1.5,LINE)+R(-90,-33,66,3,'#e6eaee',1)+L('M-73 -30V-16M-57 -30V-16M-41 -30V-16','#0000002e',1)+R(-91,-28,3,7,'#e5383b',.6);
  s+=C(-57,-9.5,11,'#8b949f',clip('t','<rect x="-70" y="-24" width="26" height="15.5"/>'))+wheel(-57,8,o);
  if(o.net)s+=D('M-91 -31Q-88 -52 -74 -51Q-64 -61 -52 -53Q-34 -57 -23 -31Z','#1f5c3a','opacity=".22"')+L('M-91 -31Q-88 -52 -74 -51Q-64 -61 -52 -53Q-34 -57 -23 -31M-84 -46L-60 -30M-74 -51L-42 -30M-62 -57L-28 -36M-34 -52L-62 -30M-52 -53L-80 -30M-70 -54L-90 -38','#1f5c3a',1.1)+[-84,-68,-52,-36].map(a=>C(a,-30,1.5,DK)).join('');
  if(o.board){const e=-90-(o.over||40);s+=`<g transform="translate(${e-3} -52)">${board(7,30)}</g>`}
  return G(x,y,o,o.lift?`<g transform="rotate(${o.lift} -57 -8)">${s}</g>`:s)},
 caravan(x,y,o={}){let s=shadow(-92,64)+D('M-36 -16L-6 -14H1V-10H-6L-36 -10Z',MET2,LINE)+D('M-8 -17H1Q4 -17 4 -13V-10H-8Z','#4a525d')+L('M-18 -20V-8','#5f6873',2)+C(-18,-6.5,3,DK);
  s+=D('M-152 -12V-56Q-152 -71 -138 -71H-60Q-48 -71 -42 -58L-32 -30V-12Z','#f6f4ee',LINE)+D('M-152 -30H-32V-12H-152Z','#4f86c6','opacity=".85"')+R(-152,-34,120,2.4,'#c98a3c')+D('M-46 -56L-37 -34H-50V-56Z',GL,LINE);
  s+=R(-140,-59,34,17,GL,3,LINE)+D('M-138 -57H-126L-134 -44H-138Z','#fff','opacity=".5"')+D('M-140 -59H-131Q-131 -48 -140 -43ZM-106 -59H-115Q-115 -48 -106 -43Z','#e9b9a0')+R(-84,-60,19,47,'#e9e6dc',2,LINE)+R(-81,-56,13,13,GL,2,LINE)+C(-69,-36,1.4,'#6b7480')+R(-153,-32,3.4,10,'#e5383b',1);
  s+=C(-94,-9.5,12,'#5f6873',clip('t','<rect x="-108" y="-24" width="28" height="15.5"/>'))+wheel(-94,8.6);
  return G(x,y,o,s)},
 truck(x,y,o={}){const c=o.c||'#c8503c';let s=shadow(88,92)+R(4,-20,160,8,DK)+R(0,-86,118,68,'#eef1f4',2,LINE)+L('M24 -84V-20M48 -84V-20M72 -84V-20M96 -84V-20','#0000001f',1)+D('M122 -14V-70Q122 -76 128 -76H146Q152 -76 155 -70L164 -44Q166 -40 166 -34V-14Z',c,LINE)+D('M133 -70H146Q149 -70 151 -66L159 -44H133Z',GL,LINE)+`<g ${clip('k','<path d="M133 -70H146Q149 -70 151 -66L159 -44H133Z"/>')}>${head1(142,-54,'#3d2a1c','#3a4759')}</g>`+R(160,-30,6,6,'#fff8d6',1)+R(0,-26,3,7,'#e5383b')+[24,48,142].map(w=>C(w,-13,15,'#1b2028',clip('u'+w,`<rect x="${w-16}" y="-29" width="32" height="18"/>`))+wheel(w,12.6)).join('');return G(x,y,o,s)},
 /* moped / snorfiets with rider; plate colour p: 'blue' | 'yel'; rider:0 = parked */
 moped(x,y,o={}){const c=o.c||'#3f8f7a';let s=shadow(26,28)+wheel(8,7.4)+wheel(43,7.4)+D('M2 -13Q3 -19 12 -19H22L26 -9H34L40 -25L43 -25L45 -13L41 -14L37 -5H22Q18 -5 17 -10Q14 -16 4 -12Z',c,LINE)+R(6,-22.4,17,4,DK,2)+L('M41 -24L38 -34L34 -35M38 -34L41 -36','#2b2f36',1.8)+D('M39 -31L43 -30L42 -26L39 -27Z','#fff8d6')+R(-1.4,-19,3,5,o.p==='yel'?YEL:'#2456c7',.6,LINE);
  if(o.rider!==0){const m=o.top||'#c96a3a';s+=L('M15 -26L27 -22L29 -11L33 -10','#33415a',5)+L('M15 -27L17 -42',m,9)+L('M18 -42L26 -36L35 -35',m,3.8)+C(18.5,-53,5,SKIN)+(o.helm===0?D('M13.6 -52A5.2 5.2 0 0 1 23 -56Q18 -55 16 -51Z','#5b3a24'):D('M12.6 -50A6.4 6.4 0 1 1 24.6 -55L20 -53.5L18 -49Z','#e9edf2',LINE))}
  return G(x,y,o,s)},
 /* motorcycle; rider:0 = without rider */
 motor(x,y,o={}){const c=o.c||'#c8332f';let s=shadow(30,32)+wheel(9,8.8)+wheel(52,8.8)+L('M52 -9L43 -29L39 -31',MET2,2.6)+D('M9 -10L20 -14L36 -13L38 -5H20Z','#59636f',LINE)+C(27,-10,6,MET,LINE)+L('M20 -6H4',MET,3)+D('M24 -24Q34 -31 43 -26L45 -18L36 -14L22 -17Z',c,LINE)+D('M2 -22L10 -25L26 -23L22 -17H10Z',DK)+C(46,-25,3.6,'#fff8d6',LINE)+R(0,-20,3,3.4,'#e5383b',1)+L('M43 -29L37 -33',DK,2.4);if(o.rider)s+=L('M15 -26L30 -20L25 -7L30 -6','#2b323c',5.6)+L('M15 -28L23 -45',o.top||'#3b4654',10)+L('M24 -44L31 -35L38 -33',o.top||'#3b4654',4.4)+C(27,-55,6.6,o.helm||'#e9edf2',LINE)+D('M29 -58H33.4Q34 -55 32 -52H29Z','#2b323c');return G(x,y,o,s)},
 bike(x,y,o={}){return G(x,y,o,shadow(23,24)+bikeS(o.c))},
 train(x,y,o={}){return G(x,y,o,R(0,-52,400,44,YEL,5,LINE)+R(0,-26,400,8,'#1f4fb4')+R(6,-46,16,16,GL,2)+[30,70,110,150,190,230].map(a=>R(a,-46,30,14,GL,2,LINE)).join('')+R(0,-10,400,5,DK)+[24,44,150,170,270].map(a=>C(a,-4,5,DK)+C(a,-4,2,MET)).join(''))}
};
const board=(w,h)=>{const id=clip('z'+w,`<rect x="${-w/2}" y="0" width="${w}" height="${h}" rx="1"/>`);let s='';for(let i=-1;i<h/w+1;i++)s+=D(`M${-w/2} ${i*w+w*.5}L${w/2} ${i*w-w*.5}V${i*w}L${-w/2} ${i*w+w}Z`,RED);return R(-w/2,0,w,h,'#fff',1)+`<g ${id}>${s}</g>`+R(-w/2,0,w,h,'none',1,'stroke="#7a1420" stroke-width=".8"')};

/* ---------- vehicles from the front and the back (100 wide, 0,0 = middle, on the ground) ---------- */
const shell='M-47 -14Q-50 -34 -46 -44Q-42 -50 -36 -51H36Q42 -50 46 -44Q50 -34 47 -14Q46 -9 40 -9H-40Q-46 -9 -47 -14Z',cab='M-40 -49L-29 -76Q-27 -81 -19 -82Q0 -84 19 -82Q27 -81 29 -76L40 -49Z',ws='M-33.5 -51L-25 -74Q-24 -77 -19 -78Q0 -80 19 -78Q24 -77 25 -74L33.5 -51Q0 -47 -33.5 -51Z';
const tyres=R(-46,-18,14,18,DK,3)+R(32,-18,14,18,DK,3);
const F={
 /* o: c, ice: 1 all frozen | 2 small hole | 0 clean, disc: true, lamp: 'low'|'high'|'drl', d:0 empty */
 front(x,y,o={}){const c=o.c||'#2f6fc4';let s=E(0,0,54,4,'#1b2430','opacity=".22"')+tyres+D(cab,c,LINE)+D(ws,'#5f7d92');
  s+=`<g ${clip('q',`<path d="${ws}"/>`)}>${R(-26,-68,14,22,'#3b4552',4)}${R(10,-68,14,22,'#3b4552',4)}${o.d===0?'':D('M4 -46Q5 -59 17 -59Q29 -59 30 -46Z','#c96a3a')+C(17,-65,6.2,SKIN)+D('M10.6 -65A6.4 6.4 0 0 1 23.4 -65Q17 -70 10.6 -65Z','#4a3020')}${C(17,-49,8,'none','stroke="#1b2028" stroke-width="2"')}${D('M-34 -50Q0 -57 34 -50V-44H-34Z','#2b323c')}${D('M-30 -50L-14 -80H-4L-20 -50Z','#fff','opacity=".22"')}${o.disc?`<g transform="translate(-14 -56) scale(.16)">${O.disc0(o.disc)}</g>`:''}${o.ice?D(o.ice===2?'M-40 -90H40V-40H-40ZM12 -62a6 5 0 1 0 12 0a6 5 0 1 0 -12 0Z':'M-40 -90H40V-40H-40Z','#e9f4fb','fill-rule="evenodd" opacity=".93"')+L('M-24 -58l6 -8M-22 -66l4 6M-6 -70l5 8M0 -72l-6 6M-10 -54l7 -3M4 -56l5 5M6 -74l6 4M26 -58l3 5',GL2,1):''}</g>`+D(ws,'none','stroke="#1b2028" stroke-width="1"');
  s+=L('M-20 -50.4L-6 -54M4 -50L18 -54','#1b2028',1.2);
  s+=[-1,1].map(k=>`<g transform="scale(${k} 1)">${D('M39 -54L46 -57Q55 -58 55 -51Q55 -47 46 -48Z',c,LINE)+(o.ice?D('M40 -56L46 -59Q55 -60 55 -55L46 -53Z','#e9f4fb'):'')}</g>`).join('');
  s+=D(shell,c,LINE)+D('M-47 -14Q-48 -22 -48 -26H48Q48 -22 47 -14Q46 -9 40 -9H-40Q-46 -9 -47 -14Z','#000','opacity=".12"')+L('M-30 -50Q-26 -42 -24 -38M30 -50Q26 -42 24 -38','#0003',1)+R(-20,-37,40,7,'#1f262f',3)+L('M-18 -33.5H18',MET2,1)+R(-26,-20,52,6,'#1f262f',3);
  s+=[-1,1].map(k=>`<g transform="scale(${k} 1)">${o.lamp&&o.lamp!=='drl'?C(35,-37,o.lamp==='high'?24:14,'#fff3b0','opacity=".45"'):''}${D('M25 -41Q38 -44 45 -40Q46 -34 42 -31.6Q32 -31 25 -34Z',o.lamp?'#fffbe0':'#dfe8ee','stroke="#0004" stroke-width=".8"')}${C(35,-37,3.4,'#fff','stroke="#8b949f" stroke-width=".8"')}${o.fogf?C(35,-17,12,'#fff3b0','opacity=".5"'):''}${C(35,-17,2.8,'#dfe8ee',LINE)}${o.ice?D('M24 -42Q38 -46 46 -41L45 -36Q34 -38 25 -36Z','#e9f4fb'):''}</g>`).join('')+plate(0,-24.4,26,CARP);
  if(o.ice)s+=D('M-36 -51Q0 -56 36 -51L30 -45Q20 -48 10 -45T-10 -45T-30 -45Z','#e9f4fb')+D('M-28 -77Q-26 -83 0 -86Q26 -83 28 -77Q0 -82 -28 -77Z','#e9f4fb');
  return G(x,y,o,s)},
 /* o: c, tail, brake, haz, fogr, il/ir indicator, bikes: carrier, cp: plate on carrier, cl: lamps on carrier, lamp: plate light */
 rear(x,y,o={}){const c=o.c||'#2f6fc4';let s=E(0,0,54,4,'#1b2430','opacity=".22"')+tyres+D(cab,c,LINE)+D('M-30 -53L-23 -73Q-22 -76 -18 -76.6Q0 -78.4 18 -76.6Q22 -76 23 -73L30 -53Q0 -50 -30 -53Z','#5f7d92',LINE)+D('M-26 -54L-14 -77H-5L-17 -53Z','#fff','opacity=".25"');
  s+=[-1,1].map(k=>`<g transform="scale(${k} 1)">${D('M39 -54L46 -57Q53 -58 53 -51Q53 -48 46 -48Z',c,LINE)}</g>`).join('')+D(shell,c,LINE)+D('M-47 -14Q-48 -20 -48 -23H48Q48 -20 47 -14Q46 -9 40 -9H-40Q-46 -9 -47 -14Z','#000','opacity=".16"')+L('M-31 -51L-29 -25H29L31 -51','#0003',1)+R(-20,-84,40,2.6,c,1);
  const on=o.tail||o.brake;s+=[-1,1].map(k=>`<g transform="scale(${k} 1)">${on?C(40,-39,o.brake?17:11,'#ff2a2a','opacity=".35"'):''}${D('M33 -47Q42 -48 46 -43Q48 -37 47.4 -31H35Z',on?'#ff2a2a':'#b3262a','stroke="#0004" stroke-width=".8"')}${R(36,-35.6,11,3.4,(k<0?o.il:o.ir)||o.haz?AMB:'#f3b56a',1)}${(k<0?o.il:o.ir)||o.haz?C(42,-34,9,AMB,'opacity=".45"'):''}</g>`).join('')+(o.brake?R(-8,-81,16,2.2,'#ff2a2a',1):'');
  s+=(o.fogr?C(-24,-15,15,'#ff1a1a','opacity=".45"')+R(-29,-18,10,5,'#ff2a2a',1):R(-29,-18,10,4,'#8f1f22',1))+(o.lamp?D('M-14 -40H14L18 -28H-18Z','#fff3b0','opacity=".7"'):'')+R(-15,-43,30,2.4,'#1f262f',1)+(o.np?R(-16,-39,32,8,'#5a6470',1):plate(0,-35,32,o.t||CARP))+R(-6,-49,12,2,'#fff',1,'opacity=".5"');
  return G(x,y,o,s)},
 truckRear(x,y,o={}){return G(x,y,o,E(0,0,62,4,'#1b2430','opacity=".22"')+R(-50,-20,20,20,DK,3)+R(30,-20,20,20,DK,3)+R(-56,-148,112,130,'#eef1f4',3,LINE)+R(-52,-144,104,120,'#dfe4e9',2,LINE)+L('M0 -144V-24',MET2,2)+L('M-8 -130V-34M8 -130V-34',MET,2)+R(-56,-22,112,7,'#4a525d')+R(-52,-21,14,5,'#e5383b')+R(38,-21,14,5,'#e5383b')+R(-30,-22,8,6,YEL,0,LINE)+plate(0,-12,28,'71-OEB-2')) },
 busRear(x,y,o={}){return G(x,y,o,E(0,0,60,4,'#1b2430','opacity=".22"')+R(-46,-16,16,16,DK,3)+R(30,-16,16,16,DK,3)+R(-54,-132,108,122,o.c||'#3f9b8a',9,LINE)+R(-46,-124,92,14,'#1f262f',3)+X(0,-113,'12',11,'#ffb52e')+R(-46,-104,92,40,GL2,4,LINE)+D('M-40 -66L-16 -104H0L-24 -66Z','#fff','opacity=".25"')+R(-40,-54,80,24,'#0002',3)+R(-52,-40,9,20,'#e5383b',2)+R(43,-40,9,20,'#e5383b',2)+plate(0,-20,28,'40-EUA-5'))},
 cyclist(x,y,o={}){const c=o.c||'#d9763a';return G(x,y,o,E(0,0,14,2.5,'#1b2430','opacity=".22"')+R(-2,-26,4,26,DK,2)+L('M-6 -36L-7 -20L-5 -10M6 -36L7 -24L5 -16','#33415a',6)+D('M-10 -36Q-13 -62 -8 -66Q0 -70 8 -66Q13 -62 10 -36Q0 -32 -10 -36Z',c,LINE)+L('M-9 -62L-16 -48L-14 -42M9 -62L16 -48L14 -42',c,5)+L('M-18 -41H18','#2b2f36',2.4)+C(0,-76,7.4,'#5b3a24')+R(-2.4,-32,4.8,4,'#e5383b',1))}
};

/* ---------- people: joints in a figure of 100 high, 0,0 = on the ground ---------- */
const POSE={
 stand:{h:[1,-91],n:[0,-80],p:[0,-49],eL:[-9,-65],hL:[-8,-48],eR:[8,-64],hR:[12,-49],kL:[-4,-25],fL:[-6,-2],kR:[5,-25],fR:[6,-2]},
 walk:{h:[4,-91],n:[2,-80],p:[0,-49],eL:[-9,-66],hL:[-14,-52],eR:[11,-65],hR:[19,-56],kL:[-5,-26],fL:[-17,-5],kR:[10,-27],fR:[14,-2]},
 lie:{h:[-46,-9],n:[-35,-8],p:[-3,-8],eL:[-22,-4],hL:[-8,-3],eR:[-20,-3],hR:[-5,-3],kL:[20,-8],fL:[43,-5],kR:[21,-6],fR:[45,-5]},
 kneel:{h:[18,-64],n:[12,-53],p:[-2,-25],eL:[20,-40],hL:[28,-28],eR:[23,-38],hR:[31,-26],kL:[13,-5],fL:[-12,-4],kR:[17,-5],fR:[-8,-4]},
 cpr:{h:[27,-61],n:[19,-51],p:[-6,-28],eL:[25,-36],hL:[27,-20],eR:[27,-36],hR:[29,-20],kL:[7,-5],fL:[-18,-4],kR:[11,-5],fR:[-14,-4]},
 sit:{h:[3,-66],n:[0,-55],p:[-2,-24],eL:[8,-40],hL:[17,-34],eR:[10,-38],hR:[20,-33],kL:[22,-25],fL:[24,-2],kR:[25,-24],fR:[27,-2]}
};
const man=(x,y,o={})=>{const j={...POSE[o.p||'stand'],...o.j},t=o.top||'#2f6fc4',l=o.leg||'#33415a',sk=o.skin||SKIN,q=(...k)=>'M'+k.map(a=>j[a].join(' ')).join('L');
 const lying=(o.p||'')==='lie',shoe=f=>{const [a,b]=j[f];return lying?E(a+1,b-3,2.8,5.4,'#2b2f36'):E(a+3,b,6,2.8,'#2b2f36')};
 const dark=(d,w)=>L(d,'#000',w,'opacity=".18"');
 const arm=(e,h,back)=>{const d=q('n',e,h).replace(/^M([\d.-]+) ([\d.-]+)/,(_,a,b)=>lying?`M${+a+4} ${b}`:`M${a} ${+b+5}`);return L(d,t,7.4)+(back?dark(d,7.4):'')+C(j[h][0],j[h][1],3.9,sk)};
 let s=(o.sh===0?'':lying?E(0,0,52,3,'#1b2430','opacity=".2"'):E(o.p==='kneel'||o.p==='cpr'?4:2,0,20,3,'#1b2430','opacity=".2"'));
 s+=arm('eL','hL',1)+shoe('fL')+L(q('p','kL','fL'),l,9)+dark(q('p','kL','fL'),9)+shoe('fR')+L(q('p','kR','fR'),l,9);
 const [nx,ny]=j.n,[px,py]=j.p,a=Math.atan2(py-ny,px-nx),dx=Math.cos(a)*6,dy=Math.sin(a)*6;
 s+=L(`M${nx} ${ny}L${j.h[0]} ${j.h[1]}`,sk,6)+L(`M${nx+dx} ${ny+dy}L${px} ${py}`,t,17)+(o.vest?L(`M${nx+dx} ${ny+dy}L${px} ${py}`,'#d9f23a',17)+L(`M${(nx+px)/2-7} ${(ny+py)/2}H${(nx+px)/2+7}`,'#c9ced6',3):'');
 const [hx,hy]=j.h,hr=lying?(o.look||-78):(o.look||0);
 s+=`<g transform="translate(${hx} ${hy}) rotate(${hr})">${o.helm?C(0,0,10,o.helm,LINE)+D('M2 -4H9.6Q10 1 8 4H2Z','#2b323c')+D('M3 -3H7L5 1H3Z','#fff','opacity=".4"'):C(0,0,8,sk)+D('M7.6 -.6q3 2 .4 3Z',sk)+D('M-8.2 3A8.6 8.6 0 0 1 6.6 -5.6Q1 -5 -1 -2.4Q-3 1 -4 4Z',o.hair||'#5b3a24')+C(4.4,-.4,.9,'#2b2f36')+(o.cap?D('M-8.6 -2Q-9 -11 0 -11Q8 -11 8 -4L12 -2.4Q6 -1.6 -8.6 -2Z','#1b2f5b',LINE)+R(-7,-5,14,2,'#f4f6f8'):'')}</g>`;
 s+=arm('eR','hR');
 return G(x,y,o,s)};
const H={
 man,
 /* unconscious person on their side, seen from the front: head left */
 recov(x,y,o={}){const t=o.top||'#c96a3a',l='#33415a',dk='opacity=".18"';return G(x,y,o,E(4,8,62,5,'#1b2430',dk)+
  L('M10 -3L36 1L60 0',l,10)+L('M10 -3L36 1L60 0','#000',10,dk)+E(65,-1,3.6,6,'#2b2f36')+
  L('M-24 0L-27 12L-41 13',t,7)+L('M-24 0L-27 12L-41 13','#000',7,dk)+C(-43,13,3.8,SKIN)+
  L('M-23 -4Q-8 -7 8 -4',t,19)+L('M9 -5L26 11L45 9',l,10.5)+E(50,9,6,3.6,'#2b2f36')+
  `<g transform="translate(-41 -4) rotate(-96)">${C(0,0,8.4,SKIN)}${D('M7.8 -.6q3 2 .4 3Z',SKIN)}${D('M-8.6 3A9 9 0 0 1 6.8 -6Q1 -5.4 -1 -2.6Q-3 1 -4 4.4Z','#5b3a24')}${L('M3.4 .4v2','#2b2f36',1)}</g>`+L('M-23 -7L-21 4L-34 3',t,6.6)+C(-36,2.4,3.7,SKIN))},
 breath(x,y,o={}){return G(x,y,o,[[0,0,3],[-6,-7,4],[-3,-15,5]].map(([a,b,r])=>C(a,b,r,'#fff','opacity=".9" stroke="#8fb8d6" stroke-width="1.2"')).join(''))},
 /* front view of a car seat with a grown-up; belt: 0 | 'ok' | 'neck' | 'arm' */
 belted(x,y,o={}){let s=E(0,2,62,6,'#1b2430','opacity=".15"')+D('M-46 0Q-52 -96 -34 -106H34Q52 -96 46 0Z','#5d6977',LINE)+D('M-34 -6Q-38 -90 -26 -98H26Q38 -90 34 -6Z','#6f7c8b')+R(-20,-140,40,30,'#5d6977',10,LINE)+R(-10,-112,4,10,MET)+R(6,-112,4,10,MET)+D('M-54 14Q-56 -16 -40 -20H40Q56 -16 54 14Z','#5d6977',LINE);
  s+=L('M-30 -76Q-42 -50 -34 -24',o.top||'#4b9cd3',15)+L('M30 -76Q42 -50 34 -24',o.top||'#4b9cd3',15)+D('M-31 -84Q-20 -92 -10 -93H10Q20 -92 31 -84Q32 -50 27 -18H-27Q-32 -50 -31 -84Z',o.top||'#4b9cd3',LINE)+D('M-29 -24Q-36 -6 -34 16H-3L0 -10L3 16H34Q36 -6 29 -24Z','#33415a',LINE)+C(-33,-20,7,SKIN)+C(33,-20,7,SKIN)+D('M-10 -93Q0 -82 10 -93V-102H-10Z',SKIN);
  s+=E(0,-117,17,20,SKIN)+D('M-18 -116Q-20 -140 0 -140Q20 -140 18 -116Q14 -128 4 -130Q-10 -130 -18 -116Z','#4a3020')+C(-6,-117,1.6,DK)+C(6,-117,1.6,DK)+L('M-5 -107Q0 -104 5 -107','#9c5f45',1.4);
  if(o.coat)s+=L('M-30 -76Q-48 -50 -36 -26','#3f6f5f',23)+L('M30 -76Q48 -50 36 -26','#3f6f5f',23)+D('M-36 -86Q-20 -98 0 -96Q20 -98 36 -86Q42 -50 36 -14H-36Q-42 -50 -36 -86Z','#4a8270',LINE)+L('M0 -94V-14M-36 -68Q0 -58 36 -68M-38 -46Q0 -36 38 -46M-38 -28Q0 -20 38 -28','#2d5548',1.8)+D('M-16 -96Q0 -84 16 -96V-104H-16Z','#e9dcc4',LINE);
  if(o.hs)s+=L('M-19 -118Q-20 -146 0 -146Q20 -146 19 -118','#2b323c',4)+R(-24,-123,9,16,'#2b323c',4)+R(15,-123,9,16,'#2b323c',4)+L('M-19 -108Q-18 -100 -7 -101','#2b323c',2.4)+C(-6,-101,2.4,'#2b323c');
  const b=(d,c='#20262e')=>L(d,c,8.6)+L(d,'#4a5462',5.6);
  if(o.belt===0)s+=R(45,-118,8,12,'#20262e',2)+b('M49 -106Q52 -50 48 6')+R(44,-52,11,9,MET,2,LINE);
  else s+=R(45,-118,8,12,'#20262e',2)+b('M49 -112L24 -88Q2 -52 -27 -16')+b('M31 -14Q0 -4 -29 -14')+R(-37,-20,13,12,RED,2,LINE);
  if(o.wh)s+=E(0,-14,40,30,'none','stroke="#20262e" stroke-width="7"')+L('M-38 -12H38M0 -10V14','#20262e',7)+E(0,-12,11,9,'#2b323c')+C(-38,-20,7,SKIN)+C(38,-20,7,SKIN);
  return G(x,y,o,s)},
 /* side view of the front of a cabin, front = right. o: seat:'baby'(backwards) , bag: air bag blown up, off: switch, mark */
 cabin(o={}){let s=R(0,0,300,200,'#e6eef5')+D('M0 0H190L262 78H300V200H0Z','#d3dde7')+D('M22 18H176L236 78H22Z',GL)+D('M50 18L22 60V78H36L84 18ZM120 18L90 78H112L144 18Z','#fff','opacity=".35"')+D('M22 18H176L236 78H22Z','none','stroke="#5d6977" stroke-width="7" stroke-linejoin="round"')+R(0,170,300,30,'#5d6977')+R(0,168,300,5,'#7a8795');
  s+=D('M300 78H236Q214 80 214 96Q214 112 228 118Q246 126 250 170H300Z','#3f4a57',LINE)+D('M300 84H240Q224 86 224 95H300Z','#56626f')+R(232,104,34,3,'#2b323c',1.5);
  s+=D('M34 170Q24 80 44 54Q52 46 62 54Q66 90 74 132H138Q152 134 150 150Q148 170 134 170Z','#6f7c8b',LINE)+R(38,24,22,28,'#6f7c8b',8,LINE)+L('M64 140H136','#fff',1.5,'opacity=".3"');
  return s},
 babyseat(x,y,o={}){let s=D('M-34 0Q-44 -10 -36 -16H44Q58 -20 58 -60Q58 -72 66 -72Q74 -70 73 -56Q71 -8 48 0Z','#2f7f86',LINE)+D('M-30 -15Q4 -12 32 -20Q50 -28 54 -62Q42 -58 34 -44Q18 -28 -12 -28Q-28 -28 -30 -15Z','#f3e4c8',LINE);
  s+=L('M30 -36Q16 -22 -6 -26',o.c||'#f0b64a',19)+L('M-4 -25L-22 -33L-30 -28','#7fb7d8',9)+C(-32,-28,4.4,'#fff',LINE)+L('M28 -38L10 -40L2 -34',o.c||'#f0b64a',7)+C(1,-33,3.6,SKIN)+C(43,-52,13,SKIN)+D('M53 -61Q58 -50 52 -41Q50 -52 42 -64Q48 -66 53 -61Z','#8a5a33')+C(36,-54,1.5,DK)+L('M33 -48q2 2 4 1','#9c5f45',1.2)+L('M40 -34L22 -20M24 -42L12 -18',DK,3);
  s+=L('M-20 -18Q-6 -80 40 -78','#2b323c',4)+L('M58 -30L74 -6','#2f7f86',6);return G(x,y,o,s)}
};

/* ---------- objects and close-ups ---------- */
const dial=(x,y,r,max,step,val,unit)=>{let s=C(x,y,r,'#1b222c','stroke="#5a6675" stroke-width="2"'),a=v=>(-225+270*v/max)*Math.PI/180,p=(v,k)=>`${(x+Math.cos(a(v))*r*k).toFixed(1)} ${(y+Math.sin(a(v))*r*k).toFixed(1)}`;
 for(let v=0;v<=max+.01;v+=step/2)s+=L(`M${p(v,.94)}L${p(v,Math.round(v/step*2)%2?.88:.82)}`,'#dfe8ee',1);
 for(let v=0;v<=max;v+=max>50?step*2:step){const [a1,b1]=p(v,.62).split(' ');s+=X(a1,+b1+r*.07,v,r*.2,'#dfe8ee')}
 return s+X(x,y+r*.45,unit,r*.15,'#9fb0c0')+L(`M${x} ${y}L${p(val,.78)}`,'#ff5a3c',2.4)+C(x,y,r*.1,'#3b4654')};
const tread=(n,wear)=>{let s='';for(let r=0;r<n;r++){const y=r*13;s+=L(`M-22 ${y+6}l12 -5M22 ${y+6}l-12 -5M-7 ${y+8}l6 -5M7 ${y+8}l-6 -5`,'#11151a',wear?1:2.4)}return s};
const O={
 disc0(t){/* parking disc: hand at t hours; without t the hand is missing */
  let s=R(-60,-76,120,150,'#1f5fc4',7,'stroke="#0a3a86" stroke-width="2"')+R(-14,-70,28,28,'#fff',4)+X(0,-48,'P',26,'#1f5fc4')+C(0,18,46,'#fff');
  for(let i=0;i<24;i++){const a=i*15*Math.PI/180,r1=i%2?41:38;s+=L(`M${(Math.sin(a)*45).toFixed(1)} ${(18-Math.cos(a)*45).toFixed(1)}L${(Math.sin(a)*r1).toFixed(1)} ${(18-Math.cos(a)*r1).toFixed(1)}`,INK,i%2?1:1.8)}
  for(let h=1;h<13;h++){const a=h*30*Math.PI/180;s+=X((Math.sin(a)*31).toFixed(1),(22-Math.cos(a)*31).toFixed(1),h,11,INK)}
  if(typeof t==='number'){const a=t%12*30;s+=`<g transform="translate(0 18) rotate(${a})">${D('M-4 4L0 -36L4 4Z',RED)}</g>`}
  return s+C(0,18,5,'#1f5fc4')},
 disc(x,y,o={}){return G(x,y,o,R(-56,-71,120,150,'#0002',7)+O.disc0(o.t))},
 /* pink licence card; to: date in field 4b, from: 4a */
 licence(x,y,o={}){let s=R(-73,-44,150,95,'#0002',8)+R(-75,-47,150,95,'#f4c9d6',8,'stroke="#c98ba0" stroke-width="1"')+D('M-75 6Q-30 -18 10 6T75 4V40Q75 48 67 48H-67Q-75 48 -75 40Z','#e9aec2','opacity=".6"')+R(-69,-41,20,14,'#1f4fb4',2)+[0,1,2,3,4,5,6,7].map(i=>C(-59+Math.cos(i*.785)*4.6,-34+Math.sin(i*.785)*4.6,.8,'#ffd94a')).join('')+X(14,-31,'RIJBEWIJS',11,'#7a2f4a','letter-spacing="1.5"');
  s+=R(-67,-22,36,46,'#f7e9ee',2,'stroke="#c98ba0" stroke-width=".8"')+`<g ${clip('f','<rect x="-67" y="-22" width="36" height="46"/>')}>${D('M-65 26Q-64 8 -49 8Q-34 8 -33 26Z',o.top||'#4f6f94')+C(-49,-3,9,SKIN)+D('M-58.4 -2A9.6 10 0 0 1 -39.6 -2Q-43 -9 -49 -9Q-55 -9 -58.4 -2Z',o.hair||'#5b3a24')}</g>`;
  const ln=(yy,k,w,v)=>X(-24,yy,k,6,'#7a2f4a')+(v?X(6,yy+.6,v,9,INK):R(-16,yy-4.4,w,4,'#7a2f4a66',1));
  s+=ln(-17,'1.',44)+ln(-8,'2.',56)+ln(1,'3.',38)+ln(12,'4a.',40,o.from)+ln(24,'4b.',40,o.to)+X(56,28,o.cat||'B',20,'#7a2f4a')+R(-67,31,48,3,'#7a2f4a55',1)+R(-67,37,36,3,'#7a2f4a55',1);
  return G(x,y,o,s)},
 cal(x,y,o={}){return G(x,y,o,R(-24,-24,50,54,'#0002',4)+R(-26,-27,52,54,'#fff',4,LINE)+D('M-26 -12V-23Q-26 -27 -22 -27H22Q26 -27 26 -23V-12Z',o.c||RED)+[-14,14].map(a=>R(a-1.6,-31,3.2,9,MET2,1.4)).join('')+(o.y?X(0,-15.6,o.y,8.6,'#fff'):'')+(o.t?X(0,16,o.t,26,INK):[-16,-5,6,17].map(a=>[-4,6,16].map(b=>R(a-4,b-4,7,7,'#dde5ec',1)).join('')).join('')))},
 phone(x,y,o={}){return G(x,y,o,R(-15,-28,32,58,'#0002',5)+R(-17,-30,34,60,'#1b222c',5)+R(-14.4,-25,28.8,48,o.bg||'#eaf4fb',2)+(o.t?X(0,-2,o.t,o.z||13,INK):'')+(o.call?C(0,13,7,GRN)+L('M-3 11q0 5 5 5',"#fff",2):'')+(o.msg?R(-11,-20,17,8,'#cfd9e3',3)+R(-5,-9,16,8,'#9fd3a8',3)+R(-11,2,14,8,'#cfd9e3',3):''))},
 key(x,y,o={}){return G(x,y,o,C(0,-16,9,'none','stroke="#8b949f" stroke-width="2.6"')+R(-8,-9,16,22,'#2b323c',5,LINE)+C(0,-3,2.4,'#8b98a6')+C(0,4,2.4,'#8b98a6')+D('M-3 13H3V34L0 37L-3 34Z',MET,LINE)+L('M3 20h2.6M3 26h2.6',MET2,1.6))},
 beer(x,y,o={}){return G(x,y,o,E(2,1,17,4,'#1b2430','opacity=".2"')+D('M-14 -48H14L11 0H-11Z','#fff','opacity=".55"')+D('M-13 -38H13L10.6 -2H-10.6Z','#f0b429')+D('M-14 -48Q-8 -54 0 -50Q8 -54 14 -48L13 -37H-13Z','#fffaf0',LINE)+L('M-7 -32L-6 -8','#fff',2.4,'opacity=".6"')+D('M-14 -48H14L11 0H-11Z','none','stroke="#7d8b99" stroke-width="1"'))},
 joint(x,y,o={}){return G(x,y,o,E(0,2,27,3,'#1b2430','opacity=".15"')+D('M-24 -2L18 -5V3L-24 2Z','#f7f3e8',LINE)+D('M12 -4.6L22 -5.2V3.2L12 2.6Z','#c98a3c')+D('M-24 -2l-5 1.6l5 2.4Z','#8a5a33')+L('M-30 -4q-6 -6 0 -12t0 -12','#a8b2bd',1.6,'opacity=".8"'))},
 pills(x,y,o={}){return G(x,y,o,R(-20,-12,42,26,'#0002',4)+R(-22,-14,44,28,'#cfd6de',4,LINE)+[-13,0,13].map(a=>[-6,6].map(b=>E(a,b,4.6,3.6,'#f7f9fb',LINE)).join('')).join(''))},
 /* breath tester; t: reading */
 tester(x,y,o={}){return G(x,y,o,R(-22,-36,48,80,'#0002',9)+R(-24,-39,48,80,'#f0c419',9,LINE)+R(-7,-52,14,14,'#eef2f5',2,LINE)+R(-18,-30,36,24,'#22303f',3)+(o.t?X(0,-13,o.t,15,'#8ff0a4'):'')+C(0,8,8,'#3b4654')+R(-14,24,28,4,'#0003',2)+R(-14,31,28,4,'#0003',2))},
 /* cross-section of a tyre with grooves of d mm (11 units = 1 mm); base line = bottom of the groove at y */
 profile(x,y,o={}){const u=o.u||11,d=(o.d||6)*u,w=300,b=(o.p||[14,62,122,182,242]);let s=R(x,y,w,200-y,'#3b434e')+L(`M${x} ${y+26}q20 -5 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0`,'#59636f',1.6)+L(`M${x} ${y+33}q20 -5 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0`,'#59636f',1.6);
  s+=b.map(a=>R(a,y-d,44,d+4,'#3b434e',3)+R(a,y-d,44,4,'#59636f',2)+(d>30?L(`M${a+15} ${y-d+4}V${y-d*.35}M${a+30} ${y-d+4}V${y-d*.35}`,'#262c35',1.6):'')).join('');
  if(o.twi)s+=[b[1]+44,b[3]+44].map(a=>R(a,y-1.6*u,16,1.6*u,'#7d8793',1)).join('');
  return s},
 /* depth gauge standing in a groove: tip at x,y */
 gauge(x,y,o={}){const d=(o.d||6)*(o.u||11);let s=R(-3,-d-30,6,d+30,MET,1,LINE)+R(-26,-d-14,52,14,'#2b323c',3)+R(-13,-d-74,26,62,'#e9edf2',4,LINE)+R(-9,-d-68,18,50,'#fff',2,LINE);for(let i=0;i<9;i++)s+=L(`M-9 ${-d-22-i*5.4}h${i%2?5:9}`,INK,.9);return G(x,y,o,s+(o.t?`<g transform="translate(46 ${-d-46})">${R(-28,-13,56,24,'#22303f',4)}${X(0,5,o.t,14,'#fff')}</g>`:''))},
 /* tyre from the front standing on the road; p: 'ok'|'low'|'high' ; worn: 1 */
 tyreF(x,y,o={}){const low=o.p==='low',hi=o.p==='high',w=30,h=112;const out=low?`M-26 -${h}H26Q34 -${h} 33 -${h-14}L32 -30Q38 -12 40 -3Q40 0 34 0H-34Q-40 0 -40 -3Q-38 -12 -32 -30L-33 -${h-14}Q-34 -${h} -26 -${h}Z`:`M-22 -${h}Q0 -${h+5} 22 -${h}Q33 -${h-3} 33 -${h-16}V-16Q33 -3 22 ${hi?-4:0}Q0 ${hi?3:0} -22 ${hi?-4:0}Q-33 -3 -33 -16V-${h-16}Q-33 -${h-3} -22 -${h}Z`;
  let s=E(0,1,46,5,'#1b2430','opacity=".25"')+D(out,'#343c47',LINE)+`<g ${clip('y'+Math.round(x),`<path d="${out}"/>`)}><g transform="translate(0 -${h})">${tread(9,o.worn)}</g>${o.worn?'':L(`M-15 -${h}V0M0 -${h}V0M15 -${h}V0`,'#11151a',3.4)}${o.edge?R(-42,-h-4,14,h+8,RED,0,'opacity=".6"')+R(28,-h-4,14,h+8,RED,0,'opacity=".6"'):''}${o.mid?R(-9,-h-4,18,h+8,RED,0,'opacity=".6"'):''}${L(`M-30 -${h-10}Q-34 -50 -30 -10`,'#fff',2,'opacity=".12"')}</g>`;
  return G(x,y,o,s)},
 pump(x,y,o={}){return G(x,y,o,C(0,-30,26,'#fff','stroke="#2b323c" stroke-width="5"')+[-120,-80,-40,0,40,80,120].map(a=>`<g transform="rotate(${a} 0 -30)">${L('M0 -52V-46',INK,1.6)}</g>`).join('')+X(0,-13,'bar',8)+`<g transform="rotate(${o.a||0} 0 -30)">${D('M-2.4 -28L0 -50L2.4 -28Z',RED)}</g>`+C(0,-30,3.4,INK))},
 /* the coupling between car (right) and trailer (left), close up. o: braked, chain, cable, loose: 1 */
 hitch(o={}){const m=o.loose?-46:0,dn=o.loose?16:0;let s=R(0,0,300,152,'#dbe6ee')+R(0,60,300,92,'#cfdce6')+R(0,152,300,48,RD)+R(0,152,300,3,'#fff',0,'opacity=".35"')+[20,70,140,210,262].map((x,i)=>E(x,170+i%3*10,8,1.6,'#5f6873','opacity=".5"')).join('');
  /* car */
  s+=E(262,186,60,7,'#1b2430','opacity=".22"')+D('M300 0H232Q222 30 219 62L214 96Q213 112 226 114H300Z','#2f6fc4',LINE)+D('M300 86H216L214 98Q213 112 226 114H300Z','#1f4f94')+D('M224 28Q238 26 246 34L240 70H219Z','#d62f33',LINE)+L('M227 34L223 62','#fff',2.4,'opacity=".5"')+R(262,46,60,18,YEL,2,'stroke="#222" stroke-width="1.4"')+C(300,176,44,DK)+C(300,176,28,'#dfe4e9')+D('M300 114H238V122H300Z',DK);
  s+=L('M262 126H214Q196 126 196 112V104','#2b323c',9)+L('M262 124H214Q198 124 198 110','#5a6675',2)+C(196,98,8.6,'#dfe4e9',LINE)+C(193,95,2.6,'#fff')+D('M214 122a7 7 0 1 0 .1 0Z','none','stroke="#5a6675" stroke-width="3.6"');
  /* trailer */
  s+=`<g transform="translate(${m} ${dn})">`+R(-60,34,86,62,'#c7cdd5',2,LINE)+R(-60,34,86,8,'#e6eaee',2)+L('M4 46V94','#0002',2)+D('M-40 96H60L140 92V106L60 112H-40Z',MET2,LINE);
  s+=o.braked?R(92,84,26,26,'#2b323c',4)+L('M97 84V110M103 84V110M109 84V110','#59636f',2):'';
  s+=D('M116 88H176L186 82H200Q212 84 212 98V110H198V106H184L176 110H116Z','#4a525d',LINE)+D('M150 82Q160 66 186 70L188 77Q168 76 164 88H150Z','#c8102e',LINE);
  s+=R(56,58,13,68,'#7d8793',2,LINE)+R(52,96,21,12,'#59636f',2)+L('M62 58V48H76','#59636f',4)+C(76,46,4,DK)+D('M56 126H70L67 134H59Z','#59636f')+C(63,140,12,DK)+C(63,140,5,MET);
  if(o.braked)s+=o.loose?L('M86 90L100 40','#c8102e',7)+L('M99 44L101 34',DK,8):L('M86 90L58 58','#c8102e',7)+L('M60 60L53 52',DK,8);
  s+='</g>';
  if(o.chain){const p=o.loose?'M118 121Q150 142 206 130':'M136 105Q150 154 196 144Q212 140 212 130';s+=L(p,'#39424d',2.6)+`<path d="${p}" fill="none" stroke="#39424d" stroke-width="9" stroke-dasharray="9 5"/><path d="${p}" fill="none" stroke="#e9edf2" stroke-width="5" stroke-dasharray="6 8" stroke-dashoffset="-1.5"/>`+C(o.loose?118:136,o.loose?120:105,4,DK)}
  if(o.cable){const p=o.loose?'M53 72Q120 96 212 128':'M88 80Q120 150 170 146Q208 146 212 130';s+=L(o.loose?'M54 64Q130 118 212 128':p,'#7a1420',5)+L(o.loose?'M54 64Q130 118 212 128':p,'#e8505b',2.6)+C(212,129,4.4,'#7a1420')}
  return s},
 /* dashboard with two clocks; o: v speed, n rpm (x1000), max, lamp: sign names in the middle */
 cluster(o={}){let s=R(0,0,300,200,'#39434f')+D('M0 0H300V42Q150 14 0 42Z',GL)+D('M0 26L60 20V31Q28 35 0 42ZM300 26L240 20V31Q272 35 300 42Z','#a9cf95')+D('M0 42Q150 14 300 42V60Q150 30 0 60Z','#2b333d')+D('M22 176Q8 60 70 52Q150 40 230 52Q292 60 278 176Z','#20272f','stroke="#56626f" stroke-width="2"');
  const l=o.lamp||[];s+=dial(80,112,43,8,1,o.n??2,'x1000')+dial(220,112,43,o.max||200,20,o.v??50,'km/h');
  s+=R(127,66,46,92,'#141a21',8,'stroke="#3f4a57" stroke-width="1.5"');
  s+=l.length===1?sign(l[0],150,112,42):l.map((k,i)=>sign(k,150,89+i*46,38)).join('');
  if(o.big)s+=C(150,112,27,'none',`stroke="${o.big}" stroke-width="3"`);
  return s+D('M-10 214Q40 164 150 168Q260 164 310 214L290 230Q240 186 150 190Q60 186 10 230Z','#161b21')},
 /* post with a road sign: 0,0 on the ground. o: k, z size, h height of the middle, sub: text lines or ['icon',name] */
 sign(x,y,o={}){const z=o.z||70,h=o.h||88,sb=o.sub;let s=E(0,0,10,2.6,'#1b2430','opacity=".25"')+R(-2.2,-h,4.4,h,'#8b949f')+R(-2.2,-h,1.6,h,'#c3cad3')+sign(o.k,0,-h,z);
  if(sb){const w=o.w||z*.86,hh=sb.length*11+7,t=-h+z/2+3;s+=R(-w/2,t,w,hh,'#fff',2.5,'stroke="#1d1d1f" stroke-width="1.4"')+sb.map((q,i)=>X(0,t+12.4+i*11,q,10,'#1d1d1f')).join('')}
  return G(x,y,o,s)},
 gantry(o={}){const z=o.z||34;return R(6,30,6,76,MET2)+R(286,30,6,84,MET2)+R(0,20,300,5,MET)+R(0,34,300,4,MET)+L('M6 35L24 22L42 35L60 22L78 35L96 22L114 35L132 22L150 35L168 22L186 35L204 22L222 35L240 22L258 35L276 22L292 35',MET2,1.6)+o.on.map(([x,k])=>R(x-z/2-3,28-z/2+8,z+6,z+6,'#11161c',4,LINE)+(k?sign(k,x,39,z):'')).join('')},
 /* a viaduct over a side-view road at y, clearance m metres, sign with the height */
 viaduct(x,y,o={}){const m=(o.m||2.5)*27*(o.s||1),b=y-m,w=300-x;return R(x+58,b-4,26,m-14,'#aeb5be')+R(x+58,b-4,7,m-14,'#c9ced5')+R(x,b-46,w,46,'#cfd4da')+R(x,b-46,w,5,'#e9edf1')+R(x,b-6,w,6,'#9aa2ad')+L(`M${x} ${b-62}H300M${x+6} ${b-62}V${b-46}M${x+30} ${b-62}V${b-46}M${x+54} ${b-62}V${b-46}M${x+78} ${b-62}V${b-46}`,'#8b949f',2)+C(x+30,b-24,21,'#fff')+C(x+30,b-24,18,'#fff','stroke="#c8102e" stroke-width="5"')+X(x+30,b-20.2,o.t,10,'#1d1d1f')+D(`M${x+26} ${b-38}h8l-4 5.4ZM${x+26} ${b-10}h8l-4 -5.4Z`,'#1d1d1f')},
 /* car half under water; hammer at side window or none */
 water(y,o=.75){return D(`M0 ${y}q12 -6 25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0V200H0Z`,'#5fa9cf',`opacity="${o}"`)+L(`M0 ${y}q12 -6 25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0`,'#eaf6fc',2,'opacity=".9"')},
 hammer(x,y,o={}){return G(x,y,o,R(-3.4,0,6.8,30,'#ff7a1a',2.6,LINE)+D('M-13 -3L-9 -6H9L13 -3L9 2H-9Z','#5a6675',LINE))},
 crack(x,y,o={}){let s='';for(let i=0;i<9;i++){const a=i*.7,q=5+i%3*4;s+=`M0 0L${(Math.cos(a)*q).toFixed(1)} ${(Math.sin(a)*q).toFixed(1)}`}return G(x,y,o,L(s,'#fff',1.1)+C(0,0,1.8,'#fff'))},
 tap(x,y,o={}){return G(x,y,o,D('M-40 -66H4Q22 -66 22 -48V-40H8V-46Q8 -52 2 -52H-40Z','#c3cbd4',LINE)+R(-18,-80,8,15,MET2,1)+R(-28,-85,28,7,MET,3,LINE)+D('M-40 -70H-46V-48H-40Z',MET2)+(o.on?D('M9 -40H21L23 34H7Z','#8ccbea','opacity=".85"')+L('M13 -38V30M18 -36V28','#fff',1.4,'opacity=".7"'):''))},
 /* open hand, palm up, sleeve on the left */
 hand(x,y,o={}){return G(x,y,o,D('M-120 -12H-54V24H-120Z',o.c||'#4f86c6',LINE)+R(-60,-14,9,40,'#fff',2,LINE)+D('M-52 -8Q-30 -14 -10 -14Q4 -26 16 -28Q24 -28 22 -21Q14 -14 10 -8L50 -9Q57 -8 56 -3Q55 0 50 0L58 1Q64 3 62 7Q60 10 55 9L50 9Q56 11 54 16Q52 19 46 18L38 18Q42 20 40 24Q36 28 14 25Q-20 26 -52 20Z',SKIN,'stroke="#b98a62" stroke-width="1"')+L('M12 0H48M14 9H50M14 18H38','#b98a62',1)+(o.burn?E(-6,5,15,8,'#e2574c','opacity=".75"')+E(-8,4,6,3.4,'#f6b0a2'):''))},
 cube(x,y,o={}){return G(x,y,o,R(-9,-9,18,18,'#d9f0fb',3,'stroke="#7fb9d6" stroke-width="1.2"')+D('M-6 -6H2L-6 2Z','#fff'))},
 /* railway crossing lights on a post */
 xing(x,y,o={}){const st='<path d="M-24 -15L24 15M-24 15L24 -15" stroke-linecap="butt"';return G(x,y,o,R(-2.5,-92,5,92,'#8b949f')+`<g transform="translate(0 -98)">${st} stroke="#c8102e" stroke-width="9"/>${st} stroke="#fff" stroke-width="5.6"/></g>`+R(-20,-78,40,20,'#1f262f',5)+C(-10,-68,6.4,'#ff2a2a')+C(10,-68,6.4,o.both?'#ff2a2a':'#5b1a1d')+C(-10,-68,11,'#ff2a2a','opacity=".3"'))},
 barrier(x,y,o={}){let s=R(-6,-24,12,24,'#5a6675',2);for(let i=0;i<9;i++)s+=R(6+i*14,-20,14,5,i%2?'#fff':RED);return G(x,y,o,s+R(6,-20,126,5,'none',1,LINE))},
 smoke(x,y,o={}){return G(x,y,o,[[0,0,5],[-9,-3,7],[-20,-6,9],[-33,-8,11]].map(([a,b,r],i)=>C(a,b,r,'#8b949f',`opacity="${.55-i*.1}"`)).join(''))},
 pumpgas(x,y,o={}){const k=o.k??.5;return G(x,y,o,R(-15,-40,30,40,o.c||'#e9edf2',3,LINE)+R(-10,-34,20,28,'#22303f',2)+R(-8,-8-24*k,16,24*k,o.fc||AMB,1)+L('M15 -32H21V-12Q21 -7 25 -7V-28L21 -34','#2b323c',2.4))},
 paper(x,y,o={}){return G(x,y,o,R(-32,-42,68,88,'#0002',3)+R(-34,-44,68,88,'#fff',3,LINE)+R(-28,-37,30,6,o.c||BLU,1)+[-24,-16,-8,0].map((b,i)=>R(-28,b,i%2?40:54,3,'#c9d3dd',1)).join(''))},
 wind(x,y,o={}){let s='';for(let i=0;i<(o.n||3);i++)s+=`M0 ${i*8}q-14 -4 -28 0t-${28+i%2*10} 0`;return G(x,y,o,L(s,'#6fb1da',2.2,'opacity=".9"'))},
 trailerRear(x,y,o={}){return G(x,y,o,E(0,0,50,4,'#1b2430','opacity=".22"')+R(-46,-17,9,17,DK,3)+R(37,-17,9,17,DK,3)+R(-52,-22,14,5,MET2,1)+R(38,-22,14,5,MET2,1)+R(-40,-48,80,32,'#c7cdd5',2,LINE)+R(-40,-48,80,5,'#e6eaee',1)+L('M-20 -42V-18M20 -42V-18','#0002',1)+R(-44,-17,88,11,'#4a525d',2)+[-1,1].map(k=>R(k<0?-42:28,-15.4,14,7.6,o.tail?'#ff2a2a':'#d62f33',1.4)+D(k<0?'M-40 -5L-35 4L-45 4Z':'M40 -5L45 4L35 4Z',RED,'stroke="#fff" stroke-width=".8" transform="translate(0 -3) scale(1 .7)"')).join('')+(o.t?(o.own?plate:plateW)(0,-11.6,34,o.t):R(-17,-15.6,34,8,'#eef2f5',1,'stroke="#8b949f" stroke-dasharray="2 1.6"'))+(o.pl?[0,1,2,3].map(i=>R(-34+i*17.4,-20-i%2*3,16,20,['#d9b277','#caa062','#e3c08a','#d2ab6c'][i],1,LINE)+C(-26+i*17.4,-9-i%2*3,3,'none','stroke="#a67c44" stroke-width="1"')).join(''):''))},
 /* car and trailer from above, driving to the right; a: angle of the trailer, van: caravan, view: seen area through the mirrors */
 combo(x,y,o={}){const v=o.van,w=v?17:12,l=v?96:52;let s='';
  if(o.view)s+=D('M34 -21L-190 -28V-64L34 -23Z','#7be08d','opacity=".6"')+D('M34 21L-190 27V46L34 23Z','#7be08d','opacity=".6"');
  s+=`<g transform="translate(-3 0) rotate(${o.a||0})">${R(-22-l+2,-w+3,l,w*2,'#1b2430',4,'opacity=".2"')}${L('M0 0L-22 -8M0 0L-22 8',MET2,3)}${R(-44-(v?26:4),-w-4,16,5,DK,2)}${R(-44-(v?26:4),w-1,16,5,DK,2)}${R(-22-l,-w,l,w*2,v?'#f6f4ee':'#c7cdd5',v?6:2,LINE)}${v?R(-80,-8,22,16,GL2,3,LINE)+L(`M-112 ${-w+4}H-26M-112 ${w-4}H-26`,'#4f86c6',2):R(-22-l+4,-w+4,l-8,w*2-8,'#9aa3ad',1)+(o.back?[0,1].map(i=>R(-70,-7+i*7,12,6,'#a5abb3',.6,LINE)).join(''):'')}${C(0,0,3,DK)}</g>`;
  s+=R(3,-11,60,26,'#1b2430',8,'opacity=".2"')+R(0,-13,60,26,o.c||'#2f6fc4',8,LINE)+D('M40 -10Q45 0 40 10L31 8V-8Z',GL)+D('M10 -8L5 -10Q2 0 5 10L10 8Z',GL2)+R(11,-8.6,19,17.2,'#fff',2,'opacity=".22"')+R(57,-11,3,6,'#fff8d6',1)+R(57,5,3,6,'#fff8d6',1)+R(0,-11,2.4,5,'#e5383b')+R(0,6,2.4,5,'#e5383b');
  const m=o.mir?21:15.6;s+=[-1,1].map(k=>(o.mir?L(`M37 ${k*12}V${k*20}`,DK,1.6):'')+R(35,k*m-2,4.4,4.4,o.mir?DK:(o.c||'#2f6fc4'),1.4,LINE)).join('');
  return G(x,y,o,s)},
 brake(x,y,o={}){return G(x,y,o,C(0,0,20,'#dfe4e9',LINE)+[0,60,120,180,240,300].map(a=>`<g transform="rotate(${a})">${C(0,-14,1.8,MET2)}</g>`).join('')+C(0,0,7.6,'#8b949f',LINE)+C(0,0,2.6,'#4a525d')+D('M6 -22A23 23 0 0 1 22 6L13 4A14 14 0 0 0 4 -13Z',RED,LINE))},
 airbag(x,y){return D(`M${x} ${y}Q${x-10} ${y-44} ${x-52} ${y-46}Q${x-86} ${y-40} ${x-82} ${y-6}Q${x-78} ${y+26} ${x-42} ${y+26}Q${x-8} ${y+26} ${x} ${y+8}Z`,'#fff',`opacity=".92" stroke="${RED}" stroke-width="2.4" stroke-dasharray="6 4"`)},
 /* switch for the air bag on the passenger side */
 bagsw(x,y,o={}){return G(x,y,o,R(-31,-29,62,60,'#2b323c',8,'stroke="#fff" stroke-width="2"')+X(0,-14,'AIRBAG',10,'#fff')+X(-19,2,'ON',8,'#8b98a6')+X(18,2,'OFF',8,'#ffd23f')+C(0,13,12,MET,LINE)+`<g transform="translate(0 13) rotate(45)">${R(-2,-10,4,20,DK,1.6)}</g>`)},
 /* narrow bridge ahead in the driver view */
 bridge(){return D('M-10 104H126V120H-10ZM153 104H310V120H153Z','#7fbfe0')+L('M8 110h22M60 114h26M196 110h22M250 115h30','#d5ecf8',2)+D('M113 104H126V120H96ZM166 104H153L183 120H196Z',GR)+D('M126 95L126 105L96 124V108ZM153 95V105L186 124V108Z','#eef1f4',LINE)+L('M116 97.5V110M106 103V116M163 97.5V110M175 103V116','#8b949f',1.4)+[[96,108],[186,108]].map(([a,b])=>R(a-2,b-2,4,18,RED,.8)+R(a-2,b+3,4,4,'#fff')).join('')},
 /* side road crossing in the driver view; teeth: 1 */
 cross(o={}){return D('M-10 100H310V126H-10Z',SW)+R(-10,103,320,20,RD)+D('M112.5 104H168L184 124H77Z',RD)+L('M-10 113H70M192 113H310','#fff',1.4,'stroke-dasharray="14 9"')+(o.teeth?[...Array(5)].map((_,i)=>D(`M${105+i*18} 128h12l-6 10Z`,'#fff')).join(''):'')},
 /* railway across my road in the driver view, with train and closed half barriers */
 rail(o={}){return D('M-10 98H310V126H-10Z','#b8ad9c')+D('M112 100H170L187 126H74Z',RD)+L('M-10 104H310M-10 119H310','#6b7480',2.4)+(o.train?V.train(-40,118,{s:.95}):'')},
 gate(){return [[1,34],[-1,232]].map(([k,x])=>`<g transform="translate(${x} 146) scale(${k} 1)">${R(-5,-20,10,24,'#5a6675',2)}${[...Array(6)].map((_,i)=>R(5+i*14,-17,14,6,i%2?'#fff':RED)).join('')}${R(5,-17,84,6,'none',1,LINE)}</g>`).join('')},
 /* the end of my road at a T: houses straight ahead */
 tee(){return sky()+row(84,1.05)+R(0,82,300,16,SW)+L('M0 98H300',CURB,2)+R(0,99,300,40,RD)+L('M0 118H88M196 118H300','#fff',2,'stroke-dasharray="18 12"')+D('M0 139H84L-16 200H0V200H-20V139ZM214 139H300V200H292Z',SW)+D('M84 139H214L292 200H-16Z',RD)+L('M84 139L-16 200M214 139L292 200M0 139H84M214 139H300',CURB,2)+D('M140 146h5l-1 12h-8ZM133 168h10l-3 22h-16Z','#fff')},
 /* three parking bays in front of a wall; mid: what is painted on the middle bay */
 bays(o={}){let s=sky()+cloud(60,18,.8)+R(0,58,300,8,'#6f9a5c')+[14,58,102,150,198,244,288].map(a=>C(a,56,15,'#8ab873')).join('')+R(0,62,300,8,SW)+R(0,70,300,130,RD)+R(0,150,300,50,RD2)+L('M84 72L52 150M124 72L112 150M176 72L188 150M216 72L248 150','#fff',3);
  if(o.mid==='wc')s+=D('M124 72H176L188 150H112Z','#1f5fc4','opacity=".55"')+`<g transform="translate(150 120) scale(1 .8)">${L('M-4 -14V2H12L18 16','#fff',4)}${C(-4,-21,4.6,'#fff')}${L('M-9 -3A13 13 0 1 0 11 12','#fff',4)}${L('M-4 -7H8','#fff',3.4)}</g>`;
  if(o.mid==='P')s+=X(150,132,'P',44,'#fff');
  return s},
 card(x,y,o={}){return G(x,y,o,R(-26,-19,56,40,'#0002',4)+R(-28,-22,56,40,'#9cc7ee',4,'stroke="#1f5fc4" stroke-width="2"')+R(-23,-17,22,30,'#1f5fc4',2)+`<g transform="translate(-13 -1) scale(.62)">${L('M-4 -14V2H8L13 14','#fff',4)}${C(-4,-20,4,'#fff')}${L('M-9 -3A11 11 0 1 0 8 10','#fff',3.6)}</g>`+R(4,-15,20,3.4,'#1f5fc4',1)+R(4,-8,16,3.4,'#5b8fd0',1)+R(4,-1,18,3.4,'#5b8fd0',1))},
 clock(x,y,o={}){const [h,m]=o.t||[0,0];return G(x,y,o,C(1.5,2,24,'#0002')+C(0,0,24,'#fff',`stroke="${INK}" stroke-width="3"`)+[...Array(12)].map((_,i)=>`<g transform="rotate(${i*30})">${L(i%3?'M0 -20V-18':'M0 -20V-16',INK,1.6)}</g>`).join('')+(o.sect?D(`M0 0V-20A20 20 0 0 1 ${(Math.sin(o.sect*Math.PI/30)*20).toFixed(1)} ${(-Math.cos(o.sect*Math.PI/30)*20).toFixed(1)}Z`,GRN,'opacity=".45"'):'')+(o.t?`<g transform="rotate(${h*30+m/2})">${L('M0 2V-10',INK,3)}</g><g transform="rotate(${m*6})">${L('M0 3V-16',INK,2)}</g>`:'')+C(0,0,2.2,INK))},
 hall(x,y,o={}){return G(x,y,o,R(-44,-44,88,44,'#c98568',0,LINE)+D('M-48 -44L0 -66L48 -44Z','#8c5a4a',LINE)+R(-7,-84,14,24,'#c98568',0,LINE)+D('M-9 -84L0 -98L9 -84Z','#8c5a4a')+C(0,-74,4.6,'#fff',LINE)+[-34,-20,12,26].map(a=>R(a,-32,9,16,GL2,1,'stroke="#fff" stroke-width="1.4"')).join('')+R(-7,-22,14,22,'#3f5b52',1)+R(-37,-43,74,8,'#fff',1)+X(0,-36.6,'GEMEENTEHUIS',7.4))},
 /* rounded inset for a second look */
 inset(x,y,w,h,c='#fff'){return R(x+2,y+3,w,h,'#0002',10)+R(x,y,w,h,c,10,'stroke="#fff" stroke-width="3"')+R(x,y,w,h,'none',10,`stroke="${INK}" stroke-width="1"`)},
 /* road running down a hill, seen from the side; up:1 = climbing to a top */
 slope(o={}){return sky()+cloud(70,28,1)+cloud(230,40,.8)+(o.up?D('M0 170Q120 160 190 92Q214 72 240 88Q270 104 300 150V200H0Z','#a9cf95')+L('M0 170Q120 160 190 92Q214 72 240 88Q270 104 300 150',RD,15):D('M0 74H40L300 176V200H0Z','#a9cf95')+L('M-10 74H40L310 180',RD,15)+L('M-10 74H40L310 180','#fff',1.6,'stroke-dasharray="12 9"'))+tree(30,200,.9)+tree(78,196,.7)},
 /* gear lever pattern with the chosen gear */
 gears(x,y,o={}){const g=[[-20,-16],[-20,16],[0,-16],[0,16],[20,-16]];return G(x,y,o,L('M-20 -14V14M0 -14V14M20 -14V0M-20 0H20',MET2,4)+g.map(([a,b],i)=>i+1===o.on?C(a,b*1.3,9,GRN)+X(a,b*1.3+4,i+1,12,'#fff'):X(a,b*1.3+4,i+1,11)).join(''))},
 sg:(k,x,y,z)=>sign(k,x,y,z)
};

/* ---------- explaining marks (only for the picture after the answer) ---------- */
const M={
 ok(x,y,o={}){return G(x,y,o,C(0,0,13,'#fff')+C(0,0,11.4,GRN)+L('M-5.4 .4L-1.4 4.6L5.8 -4','#fff',3.2))},
 no(x,y,o={}){return G(x,y,o,C(0,0,13,'#fff')+C(0,0,11.4,RED)+L('M-4.4 -4.4L4.4 4.4M4.4 -4.4L-4.4 4.4','#fff',3.2))},
 /* arrow through points; c colour */
 arr(p,o={}){const n=p.length,[x1,y1,x2,y2]=p.slice(n-4),a=Math.atan2(y2-y1,x2-x1),c=o.c||'#1f6fd6',w=o.w||4,q=w*2.1;let d=`M${p[0]} ${p[1]}`;
  const ex=x2-Math.cos(a)*q,ey=y2-Math.sin(a)*q;
  if(n===6)d+=`Q${p[2]} ${p[3]} ${ex} ${ey}`;else for(let i=2;i<n;i+=2)d+=`L${i===n-2?ex:p[i]} ${i===n-2?ey:p[i+1]}`;
  const hd=`M${x2} ${y2}L${(x2-Math.cos(a-.5)*q*1.7).toFixed(1)} ${(y2-Math.sin(a-.5)*q*1.7).toFixed(1)}L${(x2-Math.cos(a+.5)*q*1.7).toFixed(1)} ${(y2-Math.sin(a+.5)*q*1.7).toFixed(1)}Z`;
  return L(d,'#fff',w+3)+D(hd,'#fff','stroke="#fff" stroke-width="3" stroke-linejoin="round"')+L(d,c,w,o.dash?'stroke-dasharray="7 7"':'')+D(hd,c)},
 /* measuring line with a value */
 dim(x1,y1,x2,y2,t,o={}){const c=o.c||INK,a=Math.atan2(y2-y1,x2-x1),k=(x,y)=>`M${(x-Math.sin(a)*6).toFixed(1)} ${(y+Math.cos(a)*6).toFixed(1)}L${(x+Math.sin(a)*6).toFixed(1)} ${(y-Math.cos(a)*6).toFixed(1)}`,d=`M${x1} ${y1}L${x2} ${y2}`+k(x1,y1)+k(x2,y2);
  return L(d,'#fff',4.6)+L(d,c,2)+(t?M.tag((x1+x2)/2+(o.dx||0),(y1+y2)/2+(o.dy||0),t,o):'')},
 tag(x,y,t,o={}){const z=o.z||13,w=String(t).length*z*.58+12;return `<g class="lb">`+R(x-w/2,y-z*.75,w,z*1.5,o.bg||'#fff',z*.45,`stroke="${o.c||INK}" stroke-width="1.6"`)+X(x,y+z*.36,t,z,o.c||INK)+'</g>'},
 ring(x,y,r,c=AMB){return C(x,y,r,'none','stroke="#fff" stroke-width="6"')+C(x,y,r,'none',`stroke="${c}" stroke-width="3.2"`)},
 zone(d,c=GRN,o=.35){return D(d,c,`opacity="${o}"`)+L(d,c,1.6,'stroke-dasharray="5 4"')},
 txt:(x,y,t,z=16,c=INK)=>X(x,y,t,z,c,'class="lb"'),
 line:(d,c=INK,w=2)=>L(d,c,w), fill:(d,c)=>D(d,c), plate, plateW, board:(x,y,o={})=>G(x,y,o,board(o.w||18,o.h||64)), raw:s=>s
};
/* ---------- more parts: seats, carriers, weather, workshop, documents ---------- */
const spokes=(x,y,r,n,f)=>[...Array(n)].map((_,i)=>`<g transform="translate(${x} ${y}) rotate(${i*360/n})">${f(r)}</g>`).join('');
const N={
 /* traffic light on a post; on: 'r' | 'o' | 'g' | '' ; walk:1 = small light for walkers */
 tl(x,y,o={}){const k={r:'#ff3b30',o:'#ffb000',g:'#2fd158'},l=['r','o','g'];return G(x,y,o,E(0,0,8,2.4,'#1b2430','opacity=".25"')+R(-2.6,-66,5.2,66,'#5a6472')+R(-15,-128,30,66,'#fff',6)+R(-13,-126,26,62,'#1b222c',5)+l.map((c,i)=>(o.on===c?C(0,-114+i*19,14,k[c],'opacity=".35"'):'')+C(0,-114+i*19,7.4,o.on===c?k[c]:'#3b4552')).join(''))},
 /* back seat of a car seen from the front */
 bench(){return R(0,0,300,200,'#d3dde7')+D('M34 12H266L282 70H18Z',GL)+D('M80 12L58 70H92L114 12Z','#fff','opacity=".4"')+D('M34 12H266L282 70H18Z','none','stroke="#5d6977" stroke-width="6" stroke-linejoin="round"')+[52,150,248].map(a=>R(a-17,52,34,26,'#6f7c8b',9,LINE)).join('')+D('M4 166V92Q6 74 24 74H276Q294 74 296 92V166Z','#6f7c8b',LINE)+D('M0 158H300V200H0Z','#5d6977')+R(0,158,300,5,'#8693a1')+L('M101 78V158M199 78V158','#0002',2)},
 /* child on the back seat, front view, 0,0 = on the seat; seat: 'high' | 'boost'; belt:1 ; iso:1 */
 kid(x,y,o={}){const t=o.top||'#f0b64a',c=o.sc||'#c8332f';let s='',u=o.seat==='boost'?-10:o.seat==='high'?-6:0;
  if(o.seat==='high')s+=D('M-36 16V-74Q-36 -108 0 -108Q36 -108 36 -74V16Z',c,LINE)+D('M-24 8V-72Q-24 -98 0 -98Q24 -98 24 -72V8Z','#f3e4c8')+R(-40,2,80,16,c,6,LINE)+(o.iso?R(-28,18,9,16,MET,1,LINE)+R(19,18,9,16,MET,1,LINE):'');
  if(o.seat==='boost')s+=R(-32,-6,64,16,c,6,LINE)+R(-37,-14,10,18,c,4,LINE)+R(27,-14,10,18,c,4,LINE);
  if(o.kid!==0)s+=`<g transform="translate(0 ${u})">`+L('M-9 -4V20M9 -4V20',o.leg||'#33415a',14)+E(-9,27,7,5,DK)+E(9,27,7,5,DK)+L('M-17 -50Q-25 -30 -15 -10M17 -50Q25 -30 15 -10',t,8.5)+D('M-19 -56Q0 -64 19 -56L20 0H-20Z',t,LINE)+C(-14,-8,4.6,SKIN)+C(14,-8,4.6,SKIN)+R(-4,-66,8,9,SKIN)+E(0,-78,14,16,SKIN)+D('M-15 -76Q-17 -97 0 -97Q17 -97 15 -76Q12 -87 3 -88Q-9 -88 -15 -76Z',o.hair||'#5b3a24')+(o.girl?C(-16,-80,5,o.hair||'#5b3a24')+C(16,-80,5,o.hair||'#5b3a24'):'')+C(-5,-78,1.5,DK)+C(5,-78,1.5,DK)+L('M-4 -70Q0 -67 4 -70','#9c5f45',1.3)+'</g>';
  if(o.belt)s+=[['#20262e',6.6],['#4a5462',4]].map(([k,w])=>L(`M22 -72L15 -56L-19 ${u-2}M-20 ${u-3}H20`,k,w)).join('')+C(-20,u-3,3.4,'#d62839');
  return G(x,y,o,s)},
 /* measuring board with standing child: 80 units = 1 m */
 grow(x,y,h,o={}){let s=R(-8,-128,16,128,'#fff',2,LINE);for(let i=0;i<=15;i++)s+=L(`M-8 ${-i*8}h${i%5?6:12}`,INK,i%5?.9:1.6);s+=X(3,-76,'1',8);return G(x,y,o,s)+man(x+34,y,{s:h*.8,top:o.top||'#f0b64a',f:0,hair:o.hair})+(o.at?L(`M${x-14} ${y-o.at*80}H${x+72}`,RED,2,'stroke-dasharray="6 4"')+M.tag(x+72,y-o.at*80-13,o.at.toFixed(2).replace('.',',')+' m',{z:11,c:RED}):'')},
 /* bicycle carrier behind a car (drawn over ['rear']); plate: text | 1 = empty holder, lamps:1, on:1, bike:0 = without bicycles */
 carrier(x,y,o={}){let s=R(-3,-20,6,12,DK)+R(-52,-24,104,5,'#3b4552',2,LINE)+L('M-20 -24V-56M20 -24V-56',DK,3);
  if(o.bike!==0)s+=`<g transform="translate(-56 -23) scale(2.42)">${bikeS('#2f9e44')}</g><g transform="translate(56 -19) scale(-2.42 2.42)">${bikeS('#d23c3c')}</g>`;
  if(o.plate||o.lamps){s+=R(-50,-20,100,14,'#2b323c',3,LINE)+(o.plate===1?R(-19,-18.4,38,10.6,'#5a6470',1):o.plate?plate(0,-13,44,o.plate):'');
   s+=[-1,1].map(k=>(o.on?C(k*37,-13,14,'#ff2a2a','opacity=".35"'):'')+R(k*37-9,-17,18,8,o.lamps?(o.on?'#ff2a2a':'#c4292c'):'#4a525d',2)+(o.lamps?R(k*37+(k<0?-9:5),-17,4,8,AMB,1):'')).join('')}
  return G(x,y,o,s)},
 thermo(x,y,o={}){const h=o.k??.5;return G(x,y,o,R(-9,-74,18,78,'#fff',9,LINE)+C(0,6,13,'#fff',LINE)+C(0,6,9,o.c||RED)+R(-3.4,-4-60*h,6.8,60*h+8,o.c||RED,3)+[0,1,2,3,4,5,6].map(i=>L(`M9 ${-4-i*10}h5`,INK,1.2)).join('')+(o.t?M.tag(40,-4-60*h,o.t,{z:13,c:o.c||RED}):''))},
 /* foot on the brake pedal; up:1 = foot off the pedal */
 pedal(x,y,o={}){return G(x,y,o,R(-60,-62,120,100,'#39434f',10)+R(-60,20,120,18,'#20272f',4)+(o.up?'':`<g transform="translate(4 6)">`)+L('M40 -58Q30 -30 14 -14',MET2,6)+`<g transform="translate(10 -10) rotate(38)">${R(-15,-4,30,9,DK,3,'stroke="#9aa3ad" stroke-width="1.4"')}</g>`+(o.up?'':'</g>')+`<g transform="translate(${o.up?-14:0} ${o.up?6:0}) rotate(${o.up?14:0})">${L('M-50 -34L-26 -2',"#6f93bd",17)}${D('M-34 4Q-32 -10 -20 -10L10 -16Q18 -16 16 -8L-14 14Q-30 20 -34 4Z','#7a4a2c',LINE)}${L('M-32 12Q-20 18 -12 15L17 -7','#2b2f36',3)}</g>`)},
 /* road with a bend, from above; my lane comes from below left and turns right */
 bend(){return R(0,0,300,200,GR)+[[30,30,1],[70,60,.8],[250,176,1.2],[200,170,.8],[270,130,.9]].map(([a,b,k])=>C(a+2,b+3,16*k,'#0002')+C(a,b,16*k,'#7fb069')+C(a-4,b-4,8*k,'#94c37d')).join('')+L('M110 230V150Q110 64 196 64H330','#fff',92,'stroke-linecap="butt"')+L('M110 230V150Q110 64 196 64H330',RD,87,'stroke-linecap="butt"')+L('M110 230V150Q110 64 196 64H330','#fff',2.4,'stroke-dasharray="14 11"')},
 /* car from above, pointing up; steer: angle of the front wheels, hot: wheel index with brake mark */
 topc(x,y,o={}){const c=o.c||'#2f6fc4';let s=R(-13,-23,29,51,'#1b2430',8,'opacity=".2"')+[[-14,-15],[14,-15],[-14,15],[14,15]].map(([a,b],i)=>`<g transform="translate(${a} ${b}) rotate(${i<2?o.steer||0:0})">${R(-2.6,-6,5.2,12,DK,1.6)}</g>`).join('')+R(-14.5,-25,29,50,c,8,LINE)+D('M-11.6 -13Q0 -18 11.6 -13L9.6 -4H-9.6Z',GL)+R(-9.6,-3,19.2,15,'#fff',2,'opacity=".22"')+D('M-9.6 13H9.6L11 19Q0 21.6 -11 19Z',GL2)+R(-12.6,-25,6,3,'#fff8d6',1)+R(6.6,-25,6,3,'#fff8d6',1)+R(-12.6,22.4,6,2.6,o.brake?'#ff2a2a':'#c4292c',1)+R(6.6,22.4,6,2.6,o.brake?'#ff2a2a':'#c4292c',1);return G(x,y,o,s)},
 /* wheel tracks pressed into my lane in the driver view; wet: filled with water */
 ruts(o={}){const q=(a,b)=>D(`M140 76L${a} 200H${b}Z`,o.wet?'#8fc4e2':'#59626e')+D(`M140 76L${a} 200H${a+(o.wet?7:9)}Z`,o.wet?'#dff1fa':'#4a525d');return q(82,116)+q(196,230)},
 /* cut through a road, y = road top; ruts: 1, wet: water in them, flat */
 cut(o={}){const y=o.y||140,d=o.flat?0:15,p=o.x||[90,210],g=`M0 ${y}`+p.map(a=>`H${a-34}Q${a-20} ${y} ${a-16} ${y+d*.8}Q${a} ${y+d*1.3} ${a+16} ${y+d*.8}Q${a+20} ${y} ${a+34} ${y}`).join('')+'H300V200H0Z';return (o.wet?R(p[0]-26,y+1.5,52,d+3,'#5fa9cf')+R(p[1]-26,y+1.5,52,d+3,'#5fa9cf'):'')+D(g,RD)+[14,46,120,150,176,250,284].map((a,i)=>C(a,y+30+i%3*9,3+i%2,'#8b949f')+C(a+12,y+42-i%2*8,2,'#59626e')).join('')+L(g.replace(/V200H0Z/,''),'#4a525d',2)},
 snowy(y){return D(`M0 ${y-8}Q40 ${y-14} 90 ${y-9}T190 ${y-10}T300 ${y-9}V${y+5}Q250 ${y+1} 190 ${y+5}T80 ${y+4}T0 ${y+5}Z`,'#fff',LINE)+R(0,y+6,300,200-y,'#fff',0,'opacity=".28"')},
 flake(x,y,o={}){return G(x,y,o,spokes(0,0,14,6,r=>L(`M0 0V-${r}M0 ${-r*.6}L-4 -${r*.86}M0 ${-r*.6}L4 -${r*.86}`,o.c||'#2f8fd0',2.2)))},
 /* two shapes to clear a window */
 scraper(x,y,o={}){return G(x,y,o,R(-4,-2,8,34,'#ff7a1a',3,LINE)+D('M-14 -14H14L9 0H-9Z','#ffd23f',LINE))},
 brush(x,y,o={}){return G(x,y,o,R(-3,0,6,44,'#c98a3c',2,LINE)+R(-18,-8,36,9,'#2b323c',3)+L('M-15 -9V-18M-9 -9V-19M-3 -9V-19M3 -9V-19M9 -9V-19M15 -9V-18','#9cc3e0',4))},
 /* inside of a frozen windscreen with a hole at x,y */
 icewin(x,y,r){return D(`M0 0H300V176Q150 148 0 176ZM${x-r} ${y}a${r} ${r*.8} 0 1 0 ${2*r} 0a${r} ${r*.8} 0 1 0 ${-2*r} 0Z`,'#e9f4fb','fill-rule="evenodd" opacity=".96"')},
 /* workshop with a car lift */
 garage(){return R(0,0,300,200,'#dfe6ec')+[0,1,2,3,4,5].map(i=>R(i*50,0,48,60,i%2?'#d3dce4':'#d8e0e8')).join('')+R(14,14,60,34,'#7a8795',2)+L('M22 20v20M32 20v14M42 20v22M52 20v12M62 20v18','#eef2f5',3)+R(0,166,300,34,'#aab4bf')+R(0,166,300,3,'#fff',0,'opacity=".6"')+R(78,60,8,108,'#d9a514',0,LINE)+R(224,60,8,108,'#d9a514',0,LINE)+R(74,164,16,6,DK)+R(220,164,16,6,DK)+R(80,118,150,6,'#d9a514',0,LINE)},
 /* seats of a van from above, front = right: n seats, green up to ok, others red; 0,0 = middle */
 seats(x,y,o={}){const n=o.n||9,cs=Math.ceil(n/3),w=cs*30+34;let s=R(-w/2+3,-46+4,w,92,'#1b2430',14,'opacity=".18"')+R(-w/2,-46,w,92,'#f2f4f6',14,'stroke="#5a6675" stroke-width="3"')+D(`M${w/2-14} -36Q${w/2-5} 0 ${w/2-14} 36L${w/2-22} 32V-32Z`,GL);for(let i=0;i<n;i++){const a=w/2-42-Math.floor(i/3)*30,b=-28+(i%3)*28,f=o.ok?(i===0?BLU:i<o.ok?GRN:RED):'#8b98a6';s+=R(a-10,b-10,20,20,f,5,LINE)+R(a-12,b-10,6,20,'#0003',3)}return G(x,y,o,s+C(w/2-28,-28,7,'none',`stroke="${DK}" stroke-width="2.4"`))},
 /* small bus from the side, 0,0 = back on the ground */
 van(x,y,o={}){const c=o.c||'#e9edf2';let s=shadow(80,82)+D('M3 -10V-54Q3 -62 11 -62H112Q122 -62 128 -54L142 -34L156 -29Q161 -27 161 -20V-12Q161 -9 157 -9H6Q3 -9 3 -10Z',c,LINE)+R(3,-22,158,4,o.b||'#4f86c6')+(o.win===0?'':[10,38,66].map(a=>R(a,-55,25,18,GL,2,LINE)).join(''))+D('M95 -55H110Q117 -55 121 -50L131 -37H95Z',GL,LINE)+C(110,-44,4.6,SKIN)+D('M105 -44A5 5 0 0 1 114 -48Q109 -47 107 -43Z','#3d2a1c')+R(154,-26,6,6,'#fff8d6',1)+R(2,-34,3,10,'#e5383b',1)+L('M93 -57V-10M64 -57V-10','#0002',1.2)+[32,132].map(w=>C(w,-11,13,'#1b2028',clip('n'+w,`<rect x="${w-14}" y="-26" width="28" height="17"/>`))+wheel(w,10)).join('');return G(x,y,o,s)},
 /* tractor from the side */
 tractor(x,y,o={}){const c=o.c||'#2f9e44';return G(x,y,o,shadow(48,52)+D('M20 -28H50V-22H98V-44Q98 -50 92 -50H56V-78H20Z',c,LINE)+D('M24 -74H52V-50H24Z',GL,LINE)+R(17,-82,42,6,'#e9edf2',2,LINE)+C(38,-62,5,SKIN)+D('M31 -46Q31 -57 38 -57Q45 -57 45 -46Z','#c96a3a')+L('M80 -50V-68',DK,3)+R(60,-42,30,3,'#0003',1)+R(16,-40,4,6,'#e5383b')+D('M4 -46L12 -34H-4Z',RED,'stroke="#fff" stroke-width="1" transform="translate(12 -10)"')+wheel(28,21)+wheel(86,13))},
 /* movable bridge standing open, with a ship */
 openbr(){return sky()+cloud(60,24,1)+R(0,120,300,80,'#7fbfe0')+L('M130 150h30M190 170h34M150 186h26','#d5ecf8',2)+D('M172 132H262L250 154H184Z','#8c5a4a',LINE)+R(206,108,34,24,'#f6f4ee',2,LINE)+R(211,113,9,8,GL2,1)+R(225,113,9,8,GL2,1)+L('M196 132V84M196 88L176 128',DK,2)+D('M198 86L222 104H198Z','#fff',LINE)+D('M0 122H112V200H0Z','#9aa2ad')+R(0,122,112,9,RD)+R(0,122,112,2,'#fff')+`<g transform="translate(112 126) rotate(-62)">${R(0,-5,104,9,'#4f6f94',0,LINE)}${R(0,-7,104,3,RD)}</g>`+R(276,122,24,78,'#9aa2ad')+R(94,82,5,40,MET2)},
 pole(x,y,o={}){return G(x,y,o,E(0,0,8,2.4,'#1b2430','opacity=".25"')+R(-4,-52,8,52,'#dfe4e9',2,LINE)+[-46,-34,-22].map(b=>R(-4,b,8,6,RED)).join(''))},
 /* registration card */
 reg(x,y,o={}){return G(x,y,o,R(-46,-28,96,60,'#0002',6)+R(-48,-31,96,60,'#dbeaf6',6,'stroke="#4f86c6" stroke-width="1.4"')+R(-43,-26,14,10,'#1f4fb4',1.5)+X(8,-18,'KENTEKENCARD',8,'#1f4fb4')+plate(-16,-4,48,CARP)+(o.t?R(-42,8,84,16,'#fff',3)+`<g transform="translate(-14 21) scale(.3)">${V.trailer(0,0)}</g>`+X(14,20,o.t,10):R(-42,10,60,4,'#9db9d2',1)+R(-42,18,44,4,'#9db9d2',1)))},
 /* medicine box; st: yellow warning sticker with a car */
 medbox(x,y,o={}){return G(x,y,o,R(-37,-25,80,56,'#0002',4)+R(-40,-28,80,56,'#fff',4,LINE)+R(-40,-28,80,14,'#4f86c6',4)+R(-32,-6,34,4,'#c9d3dd',1)+R(-32,3,26,4,'#c9d3dd',1)+D('M-28 16a8 5 0 1 0 16 0a8 5 0 1 0 -16 0ZM-8 16a8 5 0 1 0 16 0a8 5 0 1 0 -16 0Z','#e9edf2',LINE)+(o.st?R(8,-10,28,34,YEL,2,LINE)+`<g transform="translate(11 14) scale(.19)">${V.car(0,0,{d:0,c:'#1d1d1f'})}</g>`+D('M22 -8L29 4H15Z','#1d1d1f')+X(22,2.6,'!',8,YEL):''))},
 mug(x,y,o={}){return G(x,y,o,E(2,1,18,4,'#1b2430','opacity=".2"')+D('M-14 -28H14V-5Q14 0 8 0H-8Q-14 0 -14 -5Z',o.c||'#c8503c',LINE)+D('M14 -22Q26 -22 25 -13Q24 -5 13 -6','none',`stroke="${o.c||'#c8503c'}" stroke-width="4"`)+E(0,-28,14,3.4,'#5a3a22')+L('M-5 -34q-4 -6 0 -11M5 -34q-4 -6 0 -11','#9aa6b2',1.8))},
 /* house with a private drive (left), pavement and street */
 drive(){return sky()+cloud(230,24,.9)+R(0,120,300,30,GR)+tree(16,120,1.2)+house(40,122,92,74,4)+tree(270,122,1.4)+D('M142 118H236L254 158H146Z','#c9ced5',LINE)+R(0,150,300,8,SW)+D('M144 150H250L254 158H144Z','#b8bfc8')+L('M0 158H300',CURB,2)+R(0,159,300,41,RD)},
 tent(x,y,o={}){return G(x,y,o,D('M0 0L34 -44L78 0Z','#f0a03c',LINE)+D('M34 -44L78 0H62Z','#c97a1e')+D('M24 0L34 -30L46 0Z','#5a3a22')+L('M0 0L-10 3M78 0L88 3',MET2,1.4))},
 /* luggage */
 bags(x,y,o={}){return G(x,y,o,R(-34,-30,28,30,'#c8503c',3,LINE)+L('M-26 -30V-36H-14V-30',DK,2)+R(-4,-24,24,24,'#3f8f7a',3,LINE)+L('M3 -24V-29H13V-24',DK,2)+R(-22,-46,34,15,'#e0b04a',4,LINE))},
 /* booklet with tyre pressures: empty car and full car */
 book(x,y,o={}){const p=(b,n)=>[...Array(n)].map((_,i)=>C(-31+i*7,b,2.6,INK)).join('');return G(x,y,o,R(-44,-37,94,78,'#0002',4)+R(-47,-40,94,78,'#fff',4,LINE)+R(-47,-40,94,11,'#4f86c6',4)+L('M0 -29V38','#0002',1)+`<g transform="translate(-34 -9) scale(.2)">${V.car(0,0,{d:0})}</g>`+p(-4,1)+X(24,-9,o.a||'2,2',11)+`<g transform="translate(-34 23) scale(.2)">${V.car(0,0,{d:0,box:1})}</g>`+p(29,4)+X(24,24,o.b||'2,6',11)+L('M-44 7H44','#0002',1)+(o.hit?R(-45,8,90,28,'none',4,`stroke="${GRN}" stroke-width="3"`):''))},
 /* rev counter alone; z: green area from..to (x1000), v: hand */
 rpm(x,y,o={}){let z='';if(o.z){const a=v=>(-225+270*v/8)*Math.PI/180,p=v=>`${(Math.cos(a(v))*42).toFixed(1)} ${(Math.sin(a(v))*42).toFixed(1)}`;z=L(`M${p(o.z[0])}A42 42 0 0 1 ${p(o.z[1])}`,'#35d06a',7,'stroke-linecap="butt"')}return G(x,y,o,dial(0,0,48,8,1,o.v??0,'x1000')+z)},
 /* petrol use as a line: even or jagged */
 graph(x,y,o={}){return G(x,y,o,R(-52,-36,104,72,'#fff',6,LINE)+L('M-42 -28V26H44',INK,2)+(o.jag?L('M-40 20L-28 -20L-20 14L-8 -22L2 16L14 -20L22 12L36 -18',RED,3):L('M-40 22Q-28 -8 -12 -10H40',GRN,3.4)))},
 speedo(x,y,o={}){return G(x,y,o,dial(0,0,48,o.max||160,20,o.v??0,'km/h'))},
 /* top of the dashboard in a driver view */
 cluster0(){return D('M0 200V178Q150 150 300 178V200Z','#2b333d')+D('M36 200Q90 160 144 200Z','#20272f','stroke="#56626f" stroke-width="1.5"')+D('M46 214A46 46 0 0 1 134 214','none','stroke="#161b21" stroke-width="8"')},
 /* battery warning lamp */
 batt(x,y,z=42){return `<g transform="translate(${x-z/2} ${y-z/2}) scale(${z/42})">${R(0,0,42,42,'#1b222c',7)}${R(8,15,26,17,'none',2,'stroke="#ff3b30" stroke-width="2.6"')}${R(11,10.5,5,4,'#ff3b30')}${R(26,10.5,5,4,'#ff3b30')}${L('M12 23.5h6M24 23.5h6M27 20.5v6','#ff3b30',2)}</g>`},
 /* dark road that bends to the left, with reflector posts along both edges; lit:1 */
 nbend(o={}){const q=(a,b,c,t)=>[0,1].map(i=>a[i]*(1-t)*(1-t)+2*b[i]*t*(1-t)+c[i]*t*t),A=[[-70,200],[132,104],[16,93]],Z=[[284,200],[204,94],[20,88]];let s=sky('night')+R(0,84,300,116,'#3d5a45')+D('M0 84Q70 70 150 82T300 80V90H0Z','#2f4a3a')+D('M-70 200Q132 104 16 93L20 88Q204 94 284 200Z','#4a525d')+L('M-70 200Q132 104 16 93M284 200Q204 94 20 88',o.lit?'#dfe4e9':'#6b7480',1.6)+L('M112 200Q168 100 18 90.5','#fff',2,'stroke-dasharray="12 10" opacity=".7"');
  for(const t of [.9,.78,.66,.54,.42,.3,.17])for(const [P,c,d] of [[A,'#ffffff',-1],[Z,'#ffffff',1]]){const [x,y]=q(...P,t),k=Math.max(.14,(y-84)/100)*1.25;s+=`<g transform="translate(${(x+d*9*k).toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})">${R(-5,-46,10,46,o.lit?'#e9edf2':'#8b949f',2)}${R(-5,-40,10,12,'#2b323c')}${o.lit?C(0,-34,14,c,'opacity=".35"'):''}${R(-3,-38,6,8,o.lit?c:'#59636f',1)}</g>`}return s},
 euro(x,y,o={}){return G(x,y,o,C(0,0,13,'#e9b93a','stroke="#a67c12" stroke-width="1.6"')+X(0,5.4,'€',15,'#6b4e08'))},
 heart(x,y,o={}){return G(x,y,o,D('M0 9Q-15 -1 -11 -9Q-6 -15 0 -7Q6 -15 11 -9Q15 -1 0 9Z',RED))},
 /* hand-held phone in a real hand */
 hold(x,y,o={}){return G(x,y,o,L('M26 60Q22 34 14 22',SKIN,26)+D('M16 70Q14 52 28 50L46 56V84H14Z',o.c||'#4f86c6')+H1(o)+L('M-17 2q-6 4 1 8M-17 13q-6 4 1 8M-17 -8q-6 4 1 8',SKIN,7)+L('M18 14Q22 0 17 -8',SKIN,8))}
};
const H1=o=>O.phone(0,0,o.ph||{msg:1});
/* ---------- more parts: officers, tunnels, hills, yards, crossings from above ---------- */
/* small black symbols for plates under a sign, 0,0 = middle, about 34 wide */
const ICON={car:'<path d="M-16 5V-1Q-16 -4 -12 -4L-8 -9H4L9 -4H13Q16 -3 16 0V5H12A4 4 0 0 0 4 5H-5A4 4 0 0 0 -13 5Z"/><circle cx="-9" cy="6" r="3"/><circle cx="8" cy="6" r="3"/>',
 truck:'<path d="M-17 5V-10H6V5H-6A4 4 0 0 0 -14 5ZM7 5V-6H12L17 0V5Z"/><circle cx="-10" cy="6" r="3"/><circle cx="11" cy="6" r="3"/>',
 caravan:'<path d="M-15 5V-6Q-15 -10 -11 -10H6Q11 -10 12 -5V3H18V5H2A4 4 0 0 0 -6 5Z"/><circle cx="-2" cy="6" r="3"/><path d="M-10 -6H-3V-1H-10Z" fill="#fff"/>',
 bike:'<g fill="none" stroke="#1d1d1f" stroke-width="1.8"><circle cx="-8" cy="3" r="6"/><circle cx="8" cy="3" r="6"/><path d="M-8 3L-3 -6H5L8 3M-3 -6L0 3L5 -6M-8 3H0M5 -6L4 -9H8M-6 -8H-1"/></g>',
 plug:'<path d="M-6 -8V-3H-9V1Q-9 7 -2 7V11H2V7Q9 7 9 1V-3H6V-8H3V-3H-3V-8Z"/>',
 wc:'<g fill="none" stroke="#1d1d1f" stroke-width="2.4"><path d="M-3 -5V2H4L8 9M-6 -1A7 7 0 1 0 5 8"/></g><circle cx="-3" cy="-9" r="2.8"/>'};
const N2={
 icon:(k,x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="#1d1d1f">${ICON[k]}</g>`,
 /* sign with a plate below that holds a symbol (ic) and/or lines of text (sub) */
 signi(x,y,o={}){const z=o.z||70,h=o.h||88,t=-h+z/2+3,n=(o.sub||[]).length,hh=26+n*11;return H2.sign(x,y,o.k,z,h,o)+G(x,y,o,R(-z*.4,t,z*.8,hh,'#fff',2.5,'stroke="#1d1d1f" stroke-width="1.4"')+N2.icon(o.ic,0,t+13,1)+(o.sub||[]).map((q,i)=>X(0,t+33+i*11,q,o.tz||10,'#1d1d1f')).join(''))},
 /* white board of a zone: k = sign in it, end = end of the zone, sub = text */
 zoneb(x,y,o={}){const h=o.h||86;return G(x,y,o,E(0,0,14,2.6,'#1b2430','opacity=".25"')+R(-22,-h,4,h,'#8b949f')+R(18,-h,4,h,'#8b949f')+R(-30,-h-44,60,84,'#fff',4,'stroke="#1d1d1f" stroke-width="2"')+X(0,-h-29,'ZONE',14,'#1d1d1f')+(o.disc?`<g transform="translate(0 ${-h+4}) scale(.33)">${O.disc0(9)}</g>`:sign(o.k,0,-h+2,46))+(o.sub?X(0,-h+35,o.sub,10,'#1d1d1f'):'')+(o.end?L(`M-24 ${-h+34}L24 ${-h-38}`,'#1d1d1f',5):''))},
 /* officer, 100 high; p: 'up' | 'wide' | 'back' (wide, from behind) | 'side' (wide, from the side) */
 cop(x,y,o={}){const p=o.p||'wide',nv='#1b2f5b',ye='#d9f23a';let s=E(0,0,18,3.4,'#1b2430','opacity=".25"');
  if(p==='side')return G(x,y,o,s+L('M-2 -48L-4 -24L-5 -3M2 -48L4 -24L4 -3',nv,9)+E(-2,-2,7,3,DK)+E(7,-2,7,3,DK)+D('M-9 -78Q0 -84 9 -78L8 -46H-8Z',ye,LINE)+L('M-8.4 -62H8.4M-8 -54H8','#c9ced6',3)+C(0,-73,7,nv,LINE)+C(0,-73,5,'#fff',LINE)+R(-3,-86,6,8,SKIN)+C(0,-91,8,SKIN)+D('M7.4 -92q3 2 .4 3Z',SKIN)+D('M-8 -90Q-9 -97 0 -97L-2 -88Q-4 -85 -7 -86Z','#5b3a24')+C(4.4,-91.4,.9,DK)+D('M-9 -94Q-9 -103 0 -103Q8 -103 9 -96L14 -94Q4 -93 -9 -94Z',nv,LINE)+R(-8.6,-97.4,17,2.4,'#fff'));
  s+=L('M-5 -48L-6 -3M5 -48L6 -3',nv,9.5)+E(-7,-2,6,3,DK)+E(7,-2,6,3,DK);
  s+=p==='up'?L('M-13 -74L-17 -60L-12 -48',nv,7.4)+C(-12,-47,4,'#fff',LINE)+L('M13 -75L18 -92L17 -112',nv,7.4)+R(12.6,-124,9,11,'#fff',3.6,LINE):L('M-13 -74H-44M13 -74H44',nv,7.4)+R(-55,-78,11,8,'#fff',3.6,LINE)+R(44,-78,11,8,'#fff',3.6,LINE);
  s+=D('M-15 -78Q0 -84 15 -78L13 -46H-13Z',ye,LINE)+L('M-13.6 -63H13.6M-13 -54H13','#c9ced6',3.4)+(p==='back'?R(-12,-75,24,8,nv,1)+X(0,-68.8,'POLITIE',5.6,'#fff'):L('M0 -80V-46','#0003',1));
  s+=R(-3.4,-86,6.8,8,SKIN)+(p==='back'?C(0,-91,8.4,'#5b3a24')+R(-4,-85,8,3,SKIN):C(0,-91,8.4,SKIN)+C(-3,-91,1,DK)+C(3,-91,1,DK)+L('M-2.4 -86.6H2.4','#9c5f45',1.1)+D('M-8.4 -92Q-8 -96 -6 -96H6Q8 -96 8.4 -92L9 -97H-9Z','#5b3a24'));
  return G(x,y,o,s+D('M-10.4 -95Q-11 -104 0 -104Q11 -104 10.4 -95Q0 -97.6 -10.4 -95Z',nv,LINE)+R(-10,-98.4,20,2.6,'#fff')+(p==='back'?'':C(0,-101,1.8,YEL)))},
 /* officer from above, arms along x; up: one arm raised */
 copt(x,y,o={}){return G(x,y,o,E(1.4,2,10,6,'#1b2430','opacity=".2"')+(o.up?L('M7 0L9 -8','#1b2f5b',5)+C(9.6,-11,4.4,'#fff','stroke="#14233a" stroke-width="1"'):L('M-18 0H18','#1b2f5b',5)+C(-19,0,3,'#fff','stroke="#14233a" stroke-width=".8"')+C(19,0,3,'#fff','stroke="#14233a" stroke-width=".8"'))+E(0,0,9,5.4,'#d9f23a',LINE)+C(0,0,5,'#1b2f5b','stroke="#fff" stroke-width="1"')+R(-3,-6.4,6,2.4,'#1b2f5b',1))},
 /* crossing from above, middle 150,100; roads 64 wide; prio: signs shown elsewhere; teeth: 'EW' | 'NS' | 'S' ... ; stop: 'S' */
 xr(o={}){const g=o.rural?GR:'#dfe5ea';let s=R(0,0,300,200,g)+(o.rural?[[40,34],[86,24],[250,30],[34,170],[270,164]].map(([a,b])=>C(a+2,b+3,15,'#0002')+C(a,b,15,'#7fb069')+C(a-4,b-4,7,'#94c37d')).join(''):[[0,0,96,46],[204,0,96,46],[0,154,96,46],[204,154,96,46]].map(([a,b,w,h],i)=>R(a,b,w,h,CF[i],0,LINE)+R(a+6,b+5,w-12,h-10,'#fff',3,'opacity=".18"')).join(''));
  s+=D('M110 -5H190V56H305V144H190V205H110V144H-5V56H110Z',o.rural?'#bcdba6':SW)+R(118,0,64,200,RD)+R(0,68,300,64,RD);
  s+=L('M150 0V50M150 150V200M0 100H102M198 100H300','#fff',2,'stroke-dasharray="11 8"');
  const t=(r)=>`<g transform="rotate(${r} 150 100)">${[0,1,2,3].map(i=>D(`M${153+i*7.4} 138h6l-3 -7Z`,'#fff')).join('')}</g>`,k={S:0,W:90,N:180,E:270};
  for(const c of o.teeth||'')s+=t(k[c]).replace(/138h6l-3 -7Z/g,'134h6l-3 7Z');
  for(const c of o.stop||'')s+=`<g transform="rotate(${k[c]} 150 100)">${R(151,133,30,4,'#fff')}</g>`;
  return s},
 /* long road from above (left to right) with side streets at xs */
 strip(o={}){const y=100;return R(0,0,300,200,o.g||GR)+(o.xs||[]).map(a=>R(a-27,0,54,200,SW)+R(a-21,0,42,200,RD)+L(`M${a} 0V62M${a} 138V200`,'#fff',1.8,'stroke-dasharray="9 7"')).join('')+R(0,y-34,300,68,SW)+R(0,y-28,300,56,RD)+L(`M0 ${y}H300`,'#fff',2,'stroke-dasharray="13 9"')+(o.xs||[]).map(a=>R(a-20,y-1.4,40,2.8,RD)).join('')},
 tunnel(o={}){const q=(a,b,f,e='')=>D(`M140 84L${a} 200H${b}Z`,f,e);return R(0,0,300,200,'#59636f')+D('M0 0H300V20L166 66H112L0 26Z','#6b7683')+D('M0 26L112 66V96L0 160Z','#8c97a3')+D('M300 20L166 66V96L300 146Z','#97a2ae')+D('M0 104L112 84V90L0 124ZM300 96L166 84V90L300 114Z','#e2b93b')+D('M112 66H166V96H112Z','#2b323c')+[0,1,2,3].map(i=>{const k=[1,.62,.4,.27][i];return R(139-26*k,66-60*k,52*k,9*k,'#fff8d6',2)+R(139-34*k,64-60*k,68*k,13*k,'#fff3b0',3,'opacity=".25"')}).join('')+D('M112 96H166L300 172V200H0V160Z',RD)+D('M112 96L0 160V166L114 96ZM166 96L300 172V178L164 96Z','#fff','opacity=".85"')+D('M138.6 98L128 122H132L140.4 98ZM124 132L100 184H108L129 132Z','#fff')+
  (o.door?`<g transform="translate(236 62)">${D('M0 0L30 -8V76L0 54Z','#2f9e44',LINE)}${D('M4 8L26 3V64L4 50Z','#e9f7ec')}${D('M-2 -22L34 -34V-12L-2 -4Z','#178a43',LINE)}<g transform="translate(14 -17) skewY(-17) scale(.72)">${C(4,-6,2.6,'#fff')}${L('M2 -2L-1 5L4 8L3 13M-1 5L-6 9M2 -2L8 1M2 -2L-3 0','#fff',2.4)}</g>${D('M22 -21h9l-3 -4m3 4l-3 4','none','stroke="#fff" stroke-width="2" transform="skewY(-8) translate(0 3)"')}</g>`:'')+
  (o.sos?`<g transform="translate(200 78)">${R(-9,-14,18,34,'#ff7a1a',2,LINE)}${X(0,-3,'SOS',8,'#fff')}${R(-5,2,10,14,'#fff',1.5)}</g>`:'')},
 /* mouth of a tunnel ahead, over the driver view */
 portal(){return D('M20 96V46Q22 40 30 40H222Q230 40 232 46V96Z','#aeb5be',LINE)+R(20,40,212,7,'#cfd4da')+D('M78 96V66Q78 54 92 54H158Q170 54 170 66V96Z','#20272f')+[62,68,73].map((a,i)=>R(124-14+i*4,a,28-i*8,2.4,'#fff3b0',1)).join('')+R(182,60,22,22,'#fff',2)+sign('TUNNEL',193,71,20)},
 /* driver view just before the top of a hill; the road disappears behind it */
 crest(o={}){return sky()+cloud(60,24,1)+cloud(222,18,.8)+D('M0 112Q60 92 140 88T300 108V200H0Z',GR)+D('M0 112Q60 92 140 88T300 108V116Q220 98 140 95T0 122Z','#dcecc9')+tree(36,120,1.1)+tree(262,122,1.2)+tree(84,106,.7)+D('M112 90Q140 87 170 90L276 200H-60Z',RD)+D('M112 90L-60 200H-52L114 90ZM170 90L276 200H268L168 90Z','#fff')+(o.solid?D('M139 88L62 200H70L141 88Z','#fff'):D('M139.6 90L135 98H138L141.6 90ZM132 104L124 116H128L135 104ZM118 125L104 145H110L122.6 125ZM98 154L76 186H84L104 154Z','#fff'))},
 /* hill from the side: what is hidden behind the top; t: point on the road for x */
 hump(){return sky()+cloud(40,24,.9)+cloud(262,30,.8)+D('M0 172C70 172 92 104 150 104S230 172 300 172V200H0Z','#a9cf95')+L('M-10 172C70 172 92 104 150 104S230 172 310 172',RD,13)+L('M-10 172C70 172 92 104 150 104S230 172 310 172','#fff',1.4,'stroke-dasharray="10 8"')+tree(20,200,.7)+tree(276,200,.8)},
 /* yard street (woonerf) in the driver view; bay: marked places with P on the right */
 erf(o={}){let s=B.persp({env:'town',one:1,w:o.w})+D('M0 97L140 76L300 97V200H0Z','#cfa892');for(let i=0;i<8;i++){const y=(80+i*i*2.4+i*2).toFixed(0);s+=L(`M0 ${y}H300`,'#a97f68',.8,'opacity=".7"')}s+=[-420,-270,-160,-70,10,85,160,240,330,440,600].map(a=>L(`M140 76L${a} 200`,'#a97f68',.8,'opacity=".7"')).join('');
  if(o.bay)s+=D('M176 96H218L290 146H214Z','#8b949f')+L('M176 96H218L290 146H214ZM192 113H243','#fff',2.4)+`<g transform="translate(240 133) scale(1 .6) skewX(28)">${X(0,0,'P',26,'#fff')}</g><g transform="translate(205 107) scale(1 .6) skewX(28)">${X(0,0,'P',15,'#fff')}</g>`;
  return s+(o.pot===0?'':[[58,112,1],[24,140,1.5]].map(([a,b,k])=>`<g transform="translate(${a} ${b}) scale(${k})">${R(-12,-9,24,9,'#8a6a48',1,LINE)}${C(-5,-13,6,'#7fb069')}${C(5,-14,7,'#8fbf78')}${C(1,-19,5,'#7fb069')}</g>`).join(''))},
 ball(x,y,o={}){return G(x,y,o,E(1,0,7,2,'#1b2430','opacity=".25"')+C(0,-6,6,o.c||'#f0b64a',LINE)+L('M-6 -6Q0 -10 6 -6M0 -12Q-3 -6 0 0','#fff',1))},
 /* small green post beside the motorway */
 hecto(x,y,o={}){return G(x,y,o,E(0,0,9,2.4,'#1b2430','opacity=".25"')+R(-13,-62,26,62,'#0a7a3f',2.5,LINE)+R(-13,-62,26,6,'#dfe4e9',2)+X(0,-44,'A 16',9,'#fff')+L('M-9 -39H9','#fff',1.2)+X(0,-26,'12,3',11.5,'#fff')+R(-8,-20,16,10,'#fff',1.5)+X(0,-12.4,'Re',7.6,'#0a7a3f'))},
 /* bleeding lower arm; press: cloth and hand on it */
 arm(x,y,o={}){return G(x,y,o,D('M-150 -26H-58V30H-150Z','#4f86c6',LINE)+R(-64,-28,12,60,'#fff',3,LINE)+D('M-54 -24Q10 -26 60 -15Q84 -24 104 -20L134 -14Q142 -12 140 -6Q138 -2 130 -3L142 1Q148 4 145 9Q142 12 134 10L140 14Q142 20 136 22Q124 24 108 20Q84 22 60 18Q10 30 -54 27Z',SKIN,'stroke="#b98a62" stroke-width="1.2"')+(o.press?R(-10,-34,56,68,'#fff',6,LINE)+R(-2,-26,40,52,'#f6e3e0',5)+D('M10 -120H50V-62H10Z','#8a5ab0',LINE)+D('M10 -64Q2 -40 2 -14Q0 8 8 12Q14 12 15 2Q14 18 22 20Q28 20 28 6Q28 18 36 17Q42 15 41 2Q44 12 50 8Q54 -30 50 -64Z',SKIN,'stroke="#b98a62" stroke-width="1.2"'):D('M4 -12Q22 -18 36 -8Q44 2 30 6Q8 8 2 0Q-2 -8 4 -12Z','#c8232c')+L('M12 5V22Q12 30 15 32M26 5V18','#c8232c',4)+C(16,46,3.4,'#c8232c')))},
 charger(x,y,o={}){return G(x,y,o,E(0,0,14,3,'#1b2430','opacity=".25"')+R(-10,-58,20,58,'#e9edf2',4,LINE)+R(-6,-52,12,12,GRN,2)+D('M1 -51L-4 -45H-1L-2 -41L4 -47H0Z','#fff')+(o.to?L(`M8 -30Q26 6 ${o.to[0]} ${o.to[1]}`,DK,2.6):L('M8 -30Q18 -8 8 -14',DK,2.6)))},
 /* line along the kerb of a side view: yellow; solid or broken */
 kerb(y,o={}){return L(`M0 ${y}H300`,YEL,4.4,o.dash?'stroke-dasharray="22 14" stroke-linecap="butt"':'stroke-linecap="butt"')},
 lamp(x,y,o={}){return G(x,y,o,(o.on===0?'':D('M12 -108L-24 0H56L20 -108Z','#fff3b0','opacity=".28"'))+R(-2,-112,4,112,'#4a525d')+L('M0 -112Q2 -120 14 -118','#4a525d',4)+R(8,-120,18,6,'#4a525d',2)+(o.on===0?'':E(17,-113,7,2.6,'#fff8d6')))},
 /* bus lane beside a queue, seen from above */
 buslane(o={}){return R(0,0,300,200,SW)+R(0,30,300,140,RD)+L('M0 100H300','#fff',4)+L('M0 34H300','#fff',1.6)+`<g transform="translate(${o.x||216} 151)">${X(0,0,'BUS',36,'#fff','letter-spacing="3"')}</g>`+R(0,24,300,6,CURB)+R(0,170,300,6,CURB)},
 bust(x,y,o={}){return G(x,y,o,R(-14,-46,32,100,'#1b2430',6,'opacity=".2"')+R(-17,-50,34,100,o.c||'#3f9b8a',6,LINE)+D('M-14 -47Q0 -51 14 -47L13 -37H-13Z',GL)+R(-8,-22,16,14,'#fff',2,'opacity=".35"')+R(-8,12,16,14,'#fff',2,'opacity=".35"')+R(-15,-50,6,2.6,'#fff8d6')+R(9,-50,6,2.6,'#fff8d6'))},
 /* map: motorway closed, detour along the U signs */
 umap(){return R(0,0,300,200,GR)+[[40,40],[250,176],[262,36],[150,30]].map(([a,b])=>C(a,b,13,'#9fc987')).join('')+L('M-10 120H310','#fff',28)+L('M-10 120H310',RD,24)+L('M-10 120H310','#fff',2,'stroke-dasharray="10 8"')+L('M66 120Q80 60 116 56H190Q226 60 240 120','#fff',17)+L('M66 120Q80 60 116 56H190Q226 60 240 120',RD2,14)+R(140,106,26,28,'#fff',2,LINE)+[0,1,2].map(i=>D(`M${140+i*9} 134L${149+i*9-2} 106H${149+i*9+3}L${145+i*9} 134Z`,RED)).join('')},
 /* rider on a moped seen from behind; p: colour of the plate */
 mopR(x,y,o={}){return G(x,y,o,E(0,0,16,3,'#1b2430','opacity=".25"')+R(-3.4,-26,6.8,26,DK,3)+R(-13,-38,26,16,o.c||'#3f8f7a',5,LINE)+R(-7,-22,14,9,o.p==='blue'?'#2456c7':YEL,1,LINE)+R(-6,-36,12,5,'#e5383b',2)+L('M-9 -42L-15 -24L-11 -12M9 -42L15 -24L11 -12','#33415a',6.4)+D('M-11 -38Q-15 -66 -9 -71Q0 -75 9 -71Q15 -66 11 -38Q0 -34 -11 -38Z',o.top||'#c96a3a',LINE)+L('M-10 -67L-18 -54L-19 -47M10 -67L18 -54L19 -47',o.top||'#c96a3a',5.4)+L('M-24 -46H24','#2b2f36',2.6)+C(0,-82,9,'#e9edf2',LINE)+D('M-8 -79H8L6 -73H-6Z','#c3cbd4'))},
 vanRear(x,y,o={}){const c=o.c||'#eef1f4';return G(x,y,o,E(0,0,50,4,'#1b2430','opacity=".22"')+R(-42,-16,14,16,DK,3)+R(28,-16,14,16,DK,3)+R(-46,-104,92,94,c,7,LINE)+L('M0 -100V-16',MET2,1.6)+R(-38,-96,34,28,'#5f7d92',3,LINE)+R(4,-96,34,28,'#5f7d92',3,LINE)+R(-46,-48,7,24,'#c4292c',1.5)+R(39,-48,7,24,'#c4292c',1.5)+R(-46,-22,92,8,'#4a525d',2)+plate(0,-32,28,'8-AUE-60'))},
 /* rays: flash of the headlights */
 flash(x,y,o={}){return G(x,y,o,spokes(0,0,20,8,r=>L(`M0 -${r*.55}V-${r}`,o.c||'#ffb000',3)))},
 speech(x,y,t,o={}){return G(x,y,o,D('M-22 -14H22Q28 -14 28 -8V8Q28 14 22 14H-2L-12 24L-10 14H-22Q-28 14 -28 8V-8Q-28 -14 -22 -14Z','#fff',LINE)+X(0,6,t,16))},
 fire(x,y,o={}){return G(x,y,o,[[-14,-44,16],[6,-60,20],[-4,-84,22]].map(([a,b,r])=>C(a,b,r,'#3b434e','opacity=".55"')).join('')+D('M-24 0Q-34 -22 -18 -36Q-16 -24 -10 -24Q-14 -48 6 -58Q2 -40 12 -34Q16 -40 15 -46Q32 -28 24 0Z','#ff7a1a')+D('M-14 0Q-18 -14 -8 -22Q-6 -14 -2 -14Q-2 -28 6 -34Q6 -22 14 -16Q18 -8 12 0Z','#ffd23f'))}
};
const pv=(xb,y)=>`${(140+(xb-140)*(y-76)/124).toFixed(1)} ${y}`,quad=(a,b,y1,y2,f,e='')=>D(`M${pv(a,y1)}L${pv(b,y1)}L${pv(b,y2)}L${pv(a,y2)}Z`,f,e);
const TEA2='#3f8f7a',N3={
 /* road that narrows to one lane, over the driver view */
 narrow(){const w='#eef1f4';return quad(-190,-70,102,130,SW)+quad(156,276,102,130,SW)+quad(-74,-66,102,130,w,LINE)+quad(152,160,102,130,w,LINE)+quad(-190,-66,130,133,'#aab4bf')+quad(152,276,130,133,'#aab4bf')+
  [[-70,130],[156,130]].map(([a,y])=>{const [x]=pv(a,y).split(' ');return `<g transform="translate(${x} ${y})">${R(-3,-26,6,26,'#fff',1,LINE)}${R(-3,-20,6,6,RED)}${R(-3,-9,6,6,RED)}</g>`}).join('')},
 /* separate path in the driver view: c 'bike' (red) or 'foot' (tiles) */
 path(o={}){const f=o.c==='foot';let s=quad(-190,276,76,200,GR)+quad(-36,316,76,200,'#fff','opacity=".55"')+quad(-30,310,76,200,f?'#c3cad2':'#b5695a');
  if(f)for(let i=0;i<9;i++){const y=82+i*i*1.5+i*2;s+=L(`M${pv(-30,y)}L${pv(310,y)}`,'#9aa4af',1)}
  if(f)s+=[55,140,225].map(a=>L(`M140 76L${a} 200`,'#9aa4af',1)).join('');
  return s},
 /* cycle path beside the road, over the rural driver view */
 bpath(o={}){return quad(300,420,76,200,'#b5695a')+quad(296,300,76,200,'#fff')+(o.zeb?'':'')},
 /* stripes of a pedestrian crossing in the driver view */
 zeb(o={}){let s='';for(let a=-170;a<262;a+=48)s+=quad(a,a+25,o.y||112,o.y2||126,'#fff');return s},
 stopl(o={}){return quad(50,262,o.y||130,(o.y||130)+5,'#fff')},
 /* microcar (brommobiel) from the side */
 micro(x,y,o={}){return G(x,y,o,E(36,0,38,3.4,'#1b2430','opacity=".22"')+D('M3 -9V-26Q4 -30 10 -31L18 -47Q20 -50 25 -50H47Q51 -50 53 -47L62 -31Q71 -29 72 -22V-9Z',o.c||'#e8b23a',LINE)+D('M22 -31L27 -45H36V-31ZM39 -31V-45H47L55 -31Z',GL,LINE)+C(46,-34,4.6,SKIN)+D('M41 -35Q41 -40 46 -40Q50 -40 51 -36Z','#5b3a24')+L('M37 -30V-11','#0004',1)+R(66,-26,6,6,'#fff6c9',2)+R(3,-26,4,7,'#e5383b',1)+C(16,-8,8,DK)+C(16,-8,4,MET)+C(58,-8,8,DK)+C(58,-8,4,MET))},
 /* tram from the side */
 tram(x,y,o={}){return G(x,y,o,R(0,-46,176,40,'#f4f1ea',7,LINE)+R(0,-20,176,8,'#2f9e44')+R(8,-40,22,18,GL,2,LINE)+[40,66,92,118].map(a=>R(a,-40,20,18,GL,2,LINE)).join('')+R(144,-40,26,18,GL,2,LINE)+R(84,-40,6,32,'#c3cad2',1)+L('M0 -4H176',DK,3)+[24,44,130,150].map(a=>C(a,-4,5,DK)).join('')+L('M80 -46L96 -58L80 -68M70 -68H112','#4a525d',2)+L('M-400 -68H600','#4a525d',1,'opacity=".6"'))},
 rails(o={}){return D('M-10 100H310V126H-10Z','#8b949f')+L('M-10 105H310M-10 119H310','#4a525d',2.2)+D('M112.5 104H168L184 124H77Z',RD,'opacity=".35"')},
 /* road works: board, cones, worker, digger */
 cone(x,y,o={}){return G(x,y,o,E(0,0,9,2.4,'#1b2430','opacity=".25"')+D('M-8 0L-7 -3H7L8 0ZM-5.4 -3L-1.6 -22H1.6L5.4 -3Z','#ff6b1a',LINE)+D('M-4.2 -9L-3.2 -14H3.2L4.2 -9Z','#fff'))},
 bar2(x,y,o={}){return G(x,y,o,R(-28,-34,4,34,'#5a6675')+R(24,-34,4,34,'#5a6675')+R(-34,-36,68,13,'#fff',1.5,LINE)+[-30,-14,2,18].map(a=>D(`M${a} -23L${a+6} -36H${a+13}L${a+7} -23Z`,RED)).join(''))},
 digger(x,y,o={}){return G(x,y,o,E(24,0,34,4,'#1b2430','opacity=".22"')+R(0,-13,50,13,DK,6)+C(8,-6.5,4,MET)+C(42,-6.5,4,MET)+R(2,-34,34,21,'#f0a81e',4,LINE)+D('M20 -56H40V-20H20Z','#f0a81e',LINE)+R(23,-52,14,16,GL,2,LINE)+L('M40 -26L62 -58L84 -34','#d98f10',7)+D('M78 -36H92L90 -20Q82 -16 76 -24Z','#5a6675',LINE))},
 shovel(x,y,o={}){return G(x,y,o,L('M0 0L12 -34','#8a6a48',3)+D('M-5 -2L4 1L1 12Q-6 12 -7 5Z','#6b7480',LINE)+D('M-24 12Q-14 0 -2 12Z','#8a6a48',LINE))},
 /* road board over the motorway */
 eboard(x,y,o={}){return G(x,y,o,R(-70,-26,140,54,'#0b4ea2',5,'stroke="#fff" stroke-width="2.4"')+R(-60,-19,32,18,'#c8102e',2.5,'stroke="#fff" stroke-width="1.2"')+X(-44,-5,'A2',14,'#fff')+R(-22,-19,38,18,'#0a7a3f',2.5,'stroke="#fff" stroke-width="1.2"')+X(-3,-5,'E25',14,'#fff')+X(-14,19,'Eindhoven',14,'#fff')+D('M52 20V-4H46L56 -16L66 -4H60V20Z','#fff'))},
 bus(x,y,o={}){return G(x,y,o,E(66,0,68,4,'#1b2430','opacity=".22"')+R(0,-62,134,56,o.c||'#3f9b8a',7,LINE)+R(6,-54,122,22,GL,3,LINE)+[28,52,76,100].map(a=>L(`M${a} -54V-32`,'#1f262f',2)).join('')+R(108,-54,16,42,'#cfe6f7',2,LINE)+R(98,-60,28,5,'#1f262f',1)+R(0,-20,134,4,'#fff')+C(28,-8,9,DK)+C(28,-8,4,MET)+C(96,-8,9,DK)+C(96,-8,4,MET)+R(129,-20,5,6,'#fff6c9',1))},
 /* people on wheels or on a horse, from the side */
 biker(x,y,o={}){const t=o.top||'#8a5ab0';return G(x,y,o,shadow(23,24)+L('M16 -28L27 -23L20 -9','#1f2b3d',4.6)+bikeS(o.c)+(o.bat?R(18,-19,11,5,DK,1.5,'transform="rotate(62 23 -16)"'):'')+(o.p?R(-3,-24,7,6,YEL,.8,LINE):'')+L('M16 -28L28 -21L24 -7','#33415a',5)+L('M17 -29L22 -45',t,9)+L('M22 -44L27 -35L34 -29',t,3.8)+C(24,-55,6,SKIN)+(o.helm?D('M17 -55Q16 -63 24.6 -63Q32 -62 31.4 -56Z',o.helm===1?'#f4f6f8':o.helm,LINE):D('M17.6 -53Q16 -62 25 -61.6Q30 -61 30 -57Q24 -58 21 -52Z',o.hair||'#5b3a24')))},
 skeel(x,y,o={}){return G(x,y,o,man(0,-5,{p:'walk',top:BLU,...o,s:0,f:0}).replace(/ scale\([^)]*\)/,'')+[[-17,-3],[15,0]].map(([a,b])=>R(a-5,b-10,14,7,'#e8edf2',2,LINE)+[-4,0,4,8].map(k=>C(a+k,b-1.6,1.9,DK)).join('')).join(''))},
 horse(x,y,o={}){const c='#8a5a3c';return G(x,y,o,E(38,0,40,3.4,'#1b2430','opacity=".22"')+L('M18 -32L14 -16L18 -2M56 -30L60 -16L56 -2','#6e452c',6)+D('M9 -46Q30 -52 54 -47L64 -68Q68 -76 76 -76L90 -63Q91 -57 85 -56L76 -59L70 -38Q66 -26 56 -26H20Q6 -28 9 -46Z',c,LINE)+D('M10 -46Q0 -42 2 -20Q8 -26 14 -40ZM70 -76Q58 -68 54 -48L58 -47Q64 -64 74 -75Z','#3d2a1c')+C(78,-68,1.2,DK)+L('M24 -32L26 -16L22 -2M62 -32L68 -18L66 -2',c,6.4)+L('M86 -60Q70 -52 56 -58','#2b2f36',1.4)+R(26,-52,20,6,'#3d2a1c',3)+L('M36 -52L46 -40L40 -26','#e9e6dc',6)+L('M40 -26H46',DK,5)+L('M36 -54L38 -72','#2f6fc4',9.6)+L('M38 -70L46 -60L56 -59','#2f6fc4',4)+C(39,-83,6.4,SKIN)+D('M31.6 -83Q31 -92 39.6 -92Q47 -92 46.6 -84H50Z','#20272f',LINE))},
 scoot(x,y,o={}){return G(x,y,o,E(29,0,34,3.4,'#1b2430','opacity=".22"')+L('M12 -34V-12',DK,4)+R(-2,-62,6,28,DK,3)+R(0,-38,22,6,DK,3)+man(13,-9,{p:'sit',top:o.top||TEA2,hair:'#d5dae0',sh:0})+R(2,-14,52,6,o.c||'#c8332f',3,LINE)+D('M46 -10L42 -34H48L58 -10Z',o.c||'#c8332f',LINE)+L('M46 -30L40 -45M34 -46L45 -43',DK,3)+R(47,-34,6,5,'#fff6c9',1)+C(10,-7,7,DK)+C(10,-7,3.4,MET)+C(50,-7,7,DK)+C(50,-7,3.4,MET)+R(-4,-16,4,5,'#e5383b',1))},
 segw(x,y,o={}){return G(x,y,o,E(0,0,18,3,'#1b2430','opacity=".22"')+C(-4,-10,10,'#3b4552')+man(-2,-13,{top:o.top,sh:0,helm:o.helm,j:{eR:[9,-64],hR:[18,-62],eL:[4,-66],hL:[16,-62]}})+R(-12,-15,26,5,'#5a6675',2,LINE)+L('M10 -12L18 -76M12 -76H24',DK,2.6)+C(1,-10,10,DK)+C(1,-10,5,MET))},
 euflag(x,y,o={}){return G(x,y,o,R(-24,-16,48,32,'#1f4fb4',3,LINE)+[...Array(12)].map((_,i)=>{const a=i*Math.PI/6;return D('M0 -2.8L.8 -.9L2.8 -.9L1.2 .4L1.8 2.4L0 1.2L-1.8 2.4L-1.2 .4L-2.8 -.9L-.8 -.9Z','#ffd23f',`transform="translate(${(Math.sin(a)*10.5).toFixed(1)} ${(-Math.cos(a)*10.5).toFixed(1)})"`)}).join(''))},
 post(x,y,h=60){return R(x-2.4,y-h,4.8,h,'#8b949f')+E(x,y,9,2.4,'#1b2430','opacity=".25"')},
 /* street map with a dead end */
 dead(o={}){const h=(x,y,w=34,z=26)=>R(x,y,w,z,'#e3d2b8',2,'stroke="#0003"');return R(0,0,300,200,'#cfe6bd')+L('M-10 160H310','#fff',36)+L('M96 160V44','#fff',32)+(o.b?L('M230 160V-10','#fff',32):'')+L('M-10 160H310',RD,32)+L('M96 160V44',RD,28)+(o.b?L('M230 160V-10',RD,28):'')+L('M-10 160H310','#fff',1.8,'stroke-dasharray="10 8"')+(o.b?L('M230 142V-10','#fff',1.8,'stroke-dasharray="10 8"'):'')+
  h(32,40)+h(32,76)+h(32,112)+h(124,40)+h(124,76)+h(124,112)+R(64,10,64,14,'#7fb069',6)+(o.b?h(264,40)+h(264,90)+h(174,40)+h(174,90):h(200,60,60,40))},
 /* skyline with a bus and a train, for travelling on */
 city(x,y,o={}){return G(x,y,o,[[0,40,18],[16,62,16],[31,50,20],[50,84,14],[64,56,22],[85,70,16],[100,44,22]].map(([a,b,w],i)=>R(a,-b,w,b,['#8aa2b8','#9db2c5','#7f98ae'][i%3])+[...Array(Math.floor(b/14))].map((_,j)=>R(a+4,-b+6+j*13,w-8,5,'#dfe9f2')).join('')).join(''))},
 pboard(x,y,o={}){return G(x,y,o,R(-24,-12,48,24,'#0d1014',3,LINE)+X(0,5,'VOLGEN',10.5,'#ff4438'))},
 pcar(x,y,o={}){return G(x,y,o,F.rear(0,0,{c:'#f6f7f9',tail:o.tail,ir:o.ir})+D('M-40 -26L-28 -40H-20L-32 -26ZM40 -26L28 -40H20L32 -26Z','#e5383b')+R(-26,-79,52,5,'#1f6fd6',2)+`<g transform="translate(0 -89)">${N3.pboard(0,0)}</g>`)}
};
const H2={sign:(x,y,k,z,h,o)=>G(x,y,o,E(0,0,10,2.6,'#1b2430','opacity=".25"')+R(-2.2,-h,4.4,h,'#8b949f')+R(-2.2,-h,1.6,h,'#c3cad3')+sign(k,0,-h,z))};
const PART={...B,...V,...F,...H,...O,...M,...N,...N2,...N3};

/* key of the spoken label in js/i18n.js (UI): says only that there is a picture, never what the answer is */
export const PIC_LABEL='aPic';
export function drawPic(spec){
 cur={id:'pk'+(++uid),defs:{}};
 const s=spec.map(([n,...a])=>{if(!PART[n])throw new Error('unknown part '+n);return PART[n](...a)}).join(''),d=Object.values(cur.defs).join('');
 return `<svg viewBox="0 0 300 200" direction="ltr" role="img" data-label="${PIC_LABEL}" xmlns="http://www.w3.org/2000/svg">${d?`<defs>${d}</defs>`:''}${s}</svg>`;
}
