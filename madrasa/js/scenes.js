/* Road School (مدرسة الطريق) — scene drawer (top-down road situations); owner: ILLUSTRATIONS. See docs/ARCHITECTURE.md for ownership.
   SCN(spec, youLabel) returns an <svg viewBox="0 0 300 200"> string. The spec format is unchanged
   (k: 'x' crossing | 't' T-junction | 'o' roundabout | 'r' straight road | 'r2' wide street | 'h' motorway,
   v: road users [type (car, bike, ped, cop …), dir S|W|N|E|A, label, turn s|l|r, {c,o,d,x,y,r,one,dark,hz}], m: markings, sg: signs,
   a: arrows, tx: texts, fx: night|fog|rain|snow|sun, plus road options yl, bike, bay, zebra, rural, tram, bikering,
   sh, ramp, grass, debris, mx, tri, hz, arrows, isl: traffic island [x,y], rail: a level crossing with two tracks at that height (lt: its red lights are on);
   r: sol: the centre line is solid down to this y; side: roads on the right [[y,'uitrit' (exit over the pavement) | nothing (street)]], ball: [x,y]; o: two: two lanes ('turbo' = solid line between them); x/t: dirt = unpaved arms, e.g. 'S' or 'SWNE').
   r: erf: paved woonerf ground without centre line and kerbs; cp: a cycle path crosses at this height, with give-way teeth; nod: no ditch on the right (rural); rural + night = no street lamps;
   x/t: cy: ['W',1] a cycle path beside the road, ['S'] a cycle lane on it, on the right of traffic from that side;
   h: rs: the line beside the slip road is solid from this y down; gore: hatched area at the exit; cut 'l'|'r': that lane ends (cones); rl: guard rail at this x; pud: [x,y] a big puddle;
   bike (r): 1 = cycle lane (fietsstrook: broken line and bicycle symbols), 'solid' = the same with a solid line, 2 = both sides, 'sug' = only a red suggestion
   strip without symbols (by law not a cycle lane); pk (r): parking bays on the right [y1,y2]; drawn by itself where a car stands there (0 = none);
   road user option ind: 'l' | 'r' = indicator on.
   r: nar: [y1,y2,'b'] the road is one car wide there (b: a bridge over water); side [y,0,1]: that street has give-way teeth; sl: a stop line; busl: a bus lane on the right; hat: [y1,y2] a hatched
   area beside the lane; hill: the top of a hill at this height, what lies behind it is dark; bend: a rural road that turns left (adv: advisory speed); wood: a road through a wood;
   h: tun: a tunnel (nic: [y1,y2] a lay-by, sos: [x,y] an emergency post, exit: [x,y] an emergency exit); ramp 'weave': joining and leaving on the same strip; fire: [x,y,size]; wild: [x,y] warning sign for deer; a 5th value on a sign: no post;
   cop: s = size, fl = mirrored; cart: cv = a caravan.
   ask (js/app.js askOf/fullOf): what is shown before the answer, when the full picture would give the answer away: changes to this
   spec, or the name of a sign, or '' for no picture.
   Labels look for a free place themselves, so they never cover another vehicle, a sign or a text.
   Only decoration was added — no extra markings or signs that could change the meaning of a question.
   All artwork is original. Ids inside one scene are unique per call, so many scenes can share a page. */
import { SIGNS } from './signs.js';

/* ---------- Scene drawer: top-down road situations ---------- */
const SCN=(()=>{
 const RD='#717a86', GR='#cfe6bd', GR2='#bcdba6', SW='#e8ebef', SAND='#dcc08d', SAND2='#c4a36c', CURB='#c3c9d1', BIKE='#cf7464', DITCH='#9fd0ea';
 const K={S:0,W:1,N:2,E:3}, DD={car:72,cart:66,bike:60,moto:62,tram:62,bus:70,truck:70,van:70,amb:72,police:72,ped:56,horse:62,wheel:58,train:220};
 /* room taken by each kind: half width, front, back (for the labels); more with headlights or hazard lights on */
 const EXT={car:[9,14,14],cart:[9,14,35],bike:[7,12,12],moto:[7,13,13],tram:[10,38,38],bus:[10,28,28],truck:[11,26,27],van:[9,18,18],amb:[9,14,14],police:[9,14,14],ped:[8,5,5],horse:[7,19,17],walkb:[13,12,12],cop:[21,3,3],wheel:[8,8,9],train:[11,70,70],tractor:[10,15,14],mop:[7,12,12],deer:[6,16,13]};
 const FY={car:-14,cart:-14,amb:-14,police:-14,van:-18,truck:-26,bus:-28,tram:-38,moto:-12,tractor:-15,mop:-11};
 /* how far from the middle a road user stands; at a roundabout before the line, not on it */
 const dist=(k,t,op)=>op.d||(k==='o'?Math.min(98,Math.max(DD[t]||72,72+(EXT[t]||EXT.car)[1])):DD[t]||72);
 const rot=([x,y],k)=>{for(let i=0;i<k;i++)[x,y]=[-y,x];return[x,y]};
 const win='#cfe6f7', winD='#9cc3e0';
 let uid=0;

 /* ---- vehicles (top view, front = -y) ---- */
 const shade=(w,h,rx)=>`<rect x="${-w/2+1.6}" y="${-h/2+2.2}" width="${w}" height="${h}" rx="${rx}" fill="#1b2430" opacity=".22"/>`;
 const carB=c=>shade(16,28,5)+
  `<rect x="-9.3" y="-6.5" width="2.6" height="2" rx="1" fill="${c}"/><rect x="6.7" y="-6.5" width="2.6" height="2" rx="1" fill="${c}"/>`+
  `<rect x="-8" y="-14" width="16" height="28" rx="5" fill="${c}" stroke="#0003" stroke-width=".8"/>`+
  `<path d="M-6.4 -7.8 Q0 -10.2 6.4 -7.8 L5.4 -2.4 H-5.4 Z" fill="${win}"/>`+
  `<rect x="-5.4" y="-2.2" width="10.8" height="8.4" rx="1.6" fill="#fff" opacity=".22"/>`+
  `<path d="M-5.4 7 H5.4 L6.2 10.6 Q0 12 -6.2 10.6 Z" fill="${winD}"/>`+
  `<path d="M-4 -13.4 Q0 -14.4 4 -13.4" stroke="#fff" stroke-opacity=".5" stroke-width=".8" fill="none"/>`+
  `<rect x="-7" y="-14" width="3.4" height="1.8" rx=".9" fill="#fff8d6"/><rect x="3.6" y="-14" width="3.4" height="1.8" rx=".9" fill="#fff8d6"/>`+
  `<rect x="-7" y="12.4" width="3.2" height="1.6" rx=".8" fill="#e5383b"/><rect x="3.8" y="12.4" width="3.2" height="1.6" rx=".8" fill="#e5383b"/>`;
 const BODY={
  car:carB,
  cart:(c,op)=>op.cv?`<path d="M0 14V18" stroke="#2b2f36" stroke-width="2"/>`+`<g transform="translate(0 26)">${shade(18,18,3)}<rect x="-9" y="-9" width="18" height="18" rx="4" fill="#fbfaf5" stroke="#0005" stroke-width=".8"/><rect x="-4" y="-4.5" width="8" height="8" rx="1.5" fill="${win}" stroke="#0003" stroke-width=".6"/><path d="M-8.6 -6.6H8.6" stroke="${c}" stroke-width="1.6"/></g>`+carB(c):`<path d="M0 14V18" stroke="#2b2f36" stroke-width="2"/>`+`<g transform="translate(0 26)">${shade(16,16,2)}<rect x="-8" y="-8" width="16" height="16" rx="2.5" fill="#b6bdc6" stroke="#0004" stroke-width=".8"/><path d="M-5 -5H5V5H-5Z" fill="#9aa3ad"/></g>`+carB(c),
  amb:()=>carB('#f7d417')+`<path d="M-8 -1H8V3H-8Z" fill="#2f9e44"/><path d="M-8 -1h4v4h-4zM0 -1h4v4h-4z" fill="#1e40af" opacity=".55"/><rect x="-6" y="-13" width="12" height="2.6" rx="1" fill="#2a6cff"/><path d="M-2.5 6H2.5M0 3.5V8.5" stroke="#d22" stroke-width="1.8"/>`,
  police:()=>carB('#ffffff')+`<path d="M-8 -1.5H8V1.5H-8Z" fill="#1e3a8a"/><path d="M-8 1.5H8V3.5H-8Z" fill="#f59e0b"/><rect x="-5" y="-0.8" width="10" height="2.2" rx="1" fill="#3b82f6"/>`,
  van:c=>shade(18,36,4)+`<rect x="-9" y="-18" width="18" height="36" rx="4" fill="${c}" stroke="#0003" stroke-width=".8"/><path d="M-7.4 -15 Q0 -17 7.4 -15 L6.6 -10 H-6.6Z" fill="${win}"/><rect x="-7" y="-8" width="14" height="24" rx="1.5" fill="#fff" opacity=".18"/><path d="M-7 -2H7M-7 6H7" stroke="#0002"/><rect x="-7.5" y="-18" width="3.6" height="1.8" rx=".9" fill="#fff8d6"/><rect x="3.9" y="-18" width="3.6" height="1.8" rx=".9" fill="#fff8d6"/><rect x="-7.5" y="16.2" width="3.4" height="1.8" fill="#e5383b"/><rect x="4.1" y="16.2" width="3.4" height="1.8" fill="#e5383b"/>`,
  truck:c=>shade(20,53,3)+`<rect x="-10" y="-11" width="20" height="38" rx="2" fill="#eef1f4" stroke="#0004" stroke-width=".8"/><path d="M-10 -3H10M-10 5H10M-10 13H10M-10 21H10" stroke="#0001"/><rect x="-10" y="-26" width="20" height="14" rx="3.5" fill="${c}" stroke="#0003" stroke-width=".8"/><path d="M-8 -23 Q0 -25 8 -23 L7.4 -18.5 H-7.4Z" fill="${win}"/><rect x="-11.6" y="-20" width="1.8" height="3" fill="${c}"/><rect x="9.8" y="-20" width="1.8" height="3" fill="${c}"/><rect x="-8.5" y="-26" width="3.4" height="1.6" fill="#fff8d6"/><rect x="5.1" y="-26" width="3.4" height="1.6" fill="#fff8d6"/><rect x="-9" y="25.6" width="3.6" height="1.4" fill="#e5383b"/><rect x="5.4" y="25.6" width="3.6" height="1.4" fill="#e5383b"/>`,
  bus:c=>shade(20,56,4)+`<rect x="-10" y="-28" width="20" height="56" rx="4" fill="${c}" stroke="#0003" stroke-width=".8"/><path d="M-8.5 -26 Q0 -28 8.5 -26 L8 -20 H-8Z" fill="${win}"/><rect x="-5" y="-12" width="10" height="9" rx="1.5" fill="#fff" opacity=".35"/><rect x="-5" y="6" width="10" height="9" rx="1.5" fill="#fff" opacity=".35"/><path d="M-10 -17V24M10 -17V24" stroke="${win}" stroke-width="1.4" stroke-dasharray="6 2"/><rect x="-8.5" y="-28" width="3.4" height="1.6" fill="#fff8d6"/><rect x="5.1" y="-28" width="3.4" height="1.6" fill="#fff8d6"/><rect x="-8.5" y="26.4" width="3.4" height="1.6" fill="#e5383b"/><rect x="5.1" y="26.4" width="3.4" height="1.6" fill="#e5383b"/>`,
  tram:()=>shade(20,76,7)+`<rect x="-10" y="-38" width="20" height="76" rx="7" fill="#f2c230" stroke="#0003" stroke-width=".8"/><path d="M-10 -12.5H10M-10 12.5H10" stroke="#a4801a" stroke-width="1.4"/><path d="M-8.5 -36 Q0 -38.5 8.5 -36 L8 -30 H-8Z" fill="${win}"/><path d="M-8.5 36 Q0 38.5 8.5 36 L8 30 H-8Z" fill="${win}"/><rect x="-4" y="-22" width="8" height="6" rx="1" fill="#6b7280"/><path d="M-3 -19 L3 -25 M-3 -25 L3 -19" stroke="#374151" stroke-width=".9"/><rect x="-10" y="-4" width="20" height="2.4" fill="#d43a2f"/><rect x="-7" y="-38" width="3" height="1.4" fill="#fff8d6"/><rect x="4" y="-38" width="3" height="1.4" fill="#fff8d6"/>`,
  bike:c=>`<ellipse cx="1.6" cy="2.4" rx="6" ry="11" fill="#1b2430" opacity=".18"/><rect x="-1.1" y="-12" width="2.2" height="7" rx="1.1" fill="#2b2f36"/><rect x="-1.1" y="5" width="2.2" height="7" rx="1.1" fill="#2b2f36"/><path d="M-6.5 -6.2H6.5" stroke="#2b2f36" stroke-width="1.8" stroke-linecap="round"/><ellipse cy="0.5" rx="6.4" ry="4.2" fill="${c}" stroke="#0004" stroke-width=".7"/><path d="M-5.8 -2 L-6.2 -5.6 M5.8 -2 L6.2 -5.6" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><circle cy="0" r="3.4" fill="#6b4a2f"/><circle cy="-0.6" r="2.4" fill="#f2c9a0"/>`,
  moto:c=>`<ellipse cx="1.6" cy="2.4" rx="6" ry="13" fill="#1b2430" opacity=".2"/><rect x="-2.2" y="-13" width="4.4" height="26" rx="2.2" fill="#2b2f36"/><rect x="-3.4" y="-6" width="6.8" height="9" rx="3" fill="${c}"/><path d="M-6.5 -8H6.5" stroke="#2b2f36" stroke-width="1.8" stroke-linecap="round"/><circle cy="2" r="5" fill="${c}" stroke="#0004" stroke-width=".7"/><circle cy="1.5" r="3.3" fill="#1f2937"/><path d="M-2 0.4 H2" stroke="#9cc3e0" stroke-width="1.2"/><rect x="-1.2" y="-13.2" width="2.4" height="1.4" rx=".7" fill="#fff8d6"/>`,
  ped:c=>`<ellipse cx="1.4" cy="1.8" rx="8.5" ry="5" fill="#1b2430" opacity=".16"/><ellipse rx="7.6" ry="4.2" fill="${c}" stroke="#0004" stroke-width=".7"/><circle r="3.9" fill="#f2c9a0" stroke="#0004" stroke-width=".6"/><path d="M-3.3 1.6 A3.9 3.9 0 0 1 3.3 1.6 A3.6 3 0 0 0 -3.3 1.6Z" fill="#5b3a24"/>`,
  horse:c=>`<ellipse cx="1.8" cy="2.4" rx="6.5" ry="17" fill="#1b2430" opacity=".18"/><path d="M0 12 Q3 17 0.5 20" stroke="#3a2413" stroke-width="2.6" fill="none" stroke-linecap="round"/><ellipse cy="3" rx="6" ry="11.5" fill="#8a5a33" stroke="#0004" stroke-width=".7"/><path d="M-3 -6 L-2.2 -14 Q0 -20 2.2 -14 L3 -6Z" fill="#8a5a33" stroke="#0004" stroke-width=".7"/><path d="M0 -5V-14" stroke="#3a2413" stroke-width="1.8" stroke-linecap="round"/><path d="M-2.4 -13.4l-1 -2.4M2.4 -13.4l1 -2.4" stroke="#8a5a33" stroke-width="1.8" stroke-linecap="round"/><path d="M-5 3 L-7.6 -1 M5 3 L7.6 -1" stroke="#2b2f36" stroke-width="2.4" stroke-linecap="round"/><ellipse cy="3" rx="6" ry="3.8" fill="${c}" stroke="#0004" stroke-width=".7"/><circle cy="2.4" r="3.4" fill="#1f2937"/>`,
  /* police officer from above, arms out to both sides or one arm up (the raised hand is drawn large, seen from above) */
  cop:(c,op)=>`<g transform="scale(${(op.s||1)*(op.fl?-1:1)} ${op.s||1})">`+`<ellipse cx="1.4" cy="1.8" rx="9" ry="6" fill="#1b2430" opacity=".18"/>`+(op.up?`<path d="M6 0 L8.5 -7" stroke="#1b2f5b" stroke-width="4" stroke-linecap="round"/><circle cx="9" cy="-9.5" r="3.6" fill="#fff" stroke="#14233a" stroke-width="1"/>`:`<path d="M-17 0H17" stroke="#1b2f5b" stroke-width="4" stroke-linecap="round"/><circle cx="-18" r="2.6" fill="#fff" stroke="#14233a" stroke-width=".8"/><circle cx="18" r="2.6" fill="#fff" stroke="#14233a" stroke-width=".8"/>`)+`<ellipse rx="8" ry="4.6" fill="#d8f000" stroke="#14233a" stroke-width=".8"/><path d="M-4 -4V4M4 -4V4" stroke="#fff" stroke-width="1.4"/><circle r="4.2" fill="#14233a"/><path d="M-3.6 -2.2Q0 -6.6 3.6 -2.2Z" fill="#0b1836" stroke="#fff" stroke-width=".7"/></g>`,
  train:()=>shade(22,140,6)+`<rect x="-11" y="-70" width="22" height="140" rx="6" fill="#f2c230" stroke="#0004" stroke-width=".8"/><path d="M-11 -24H11M-11 24H11" stroke="#14233a" stroke-width="1.6"/><path d="M-9 -67Q0 -70 9 -67L8.4 -60H-8.4Z" fill="${win}"/><path d="M-9 67Q0 70 9 67L8.4 60H-8.4Z" fill="${win}"/><path d="M-11 -56V-28M-11 -20V20M-11 28V56M11 -56V-28M11 -20V20M11 28V56" stroke="#1e3a8a" stroke-width="3"/><path d="M-4 -50V-30M4 -50V-30M-4 -14V14M4 -14V14M-4 30V50M4 30V50" stroke="#0002" stroke-width="2"/>`,
  wheel:c=>`<ellipse cx="1.6" cy="2" rx="9" ry="10" fill="#1b2430" opacity=".16"/><rect x="-8.4" y="-4.5" width="2.8" height="13" rx="1.4" fill="#2b2f36"/><rect x="5.6" y="-4.5" width="2.8" height="13" rx="1.4" fill="#2b2f36"/><rect x="-5.4" y="-2" width="10.8" height="10" rx="2" fill="#5b7088"/><path d="M-4 -1V-8M4 -1V-8" stroke="#2b2f36" stroke-width="3" stroke-linecap="round"/><circle cx="-4.6" cy="-9" r="1.3" fill="#14233a"/><circle cx="4.6" cy="-9" r="1.3" fill="#14233a"/><path d="M-5.6 2.4L-6.8 -1.6M5.6 2.4L6.8 -1.6" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/><ellipse cy="3" rx="6.4" ry="3.8" fill="${c}" stroke="#0004" stroke-width=".7"/><circle cy="2.2" r="3.8" fill="#f2c9a0" stroke="#0004" stroke-width=".6"/><path d="M-3.2 3.8A3.8 3.8 0 0 1 3.2 3.8A3.5 2.6 0 0 1 -3.2 3.8Z" fill="#5b3a24"/><path d="M-5.6 8.4H5.6" stroke="#14233a" stroke-width="1.6" stroke-linecap="round"/>`,
  tractor:c=>`<ellipse cx="2" cy="2" rx="11" ry="15" fill="#1b2430" opacity=".2"/><rect x="-10" y="-1" width="5" height="14" rx="1.8" fill="#23272e"/><rect x="5" y="-1" width="5" height="14" rx="1.8" fill="#23272e"/><rect x="-7.5" y="-13" width="3.4" height="7" rx="1.4" fill="#23272e"/><rect x="4.1" y="-13" width="3.4" height="7" rx="1.4" fill="#23272e"/><rect x="-3.8" y="-15" width="7.6" height="16" rx="2.4" fill="${c}" stroke="#0004" stroke-width=".7"/><circle cx="2" cy="-7" r="1" fill="#23272e"/><rect x="-6" y="-1" width="12" height="12" rx="2" fill="${c}" stroke="#0004" stroke-width=".7"/><rect x="-4.6" y=".6" width="9.2" height="8.6" rx="1.4" fill="${win}"/><path d="M-9 1.5V11M9 1.5V11" stroke="#f6c500" stroke-width=".8" stroke-dasharray="1.5 1.5"/>`,
  mop:c=>`<ellipse cx="1.6" cy="2.4" rx="6" ry="12" fill="#1b2430" opacity=".2"/><rect x="-1.5" y="-12" width="3" height="6" rx="1.5" fill="#2b2f36"/><path d="M-3.6 -7Q0 -10 3.6 -7L3 1H-3Z" fill="${c}" stroke="#0004" stroke-width=".6"/><rect x="-3.2" y="2" width="6.4" height="9" rx="2.6" fill="${c}" stroke="#0004" stroke-width=".6"/><path d="M-6 -7H6" stroke="#2b2f36" stroke-width="1.7" stroke-linecap="round"/><path d="M-5 0L-5.6 -6M5 0L5.6 -6" stroke="#3f6f8f" stroke-width="2.2" stroke-linecap="round"/><ellipse cy="1.4" rx="5.8" ry="4" fill="#3f6f8f" stroke="#0004" stroke-width=".6"/><circle cy=".6" r="3.3" fill="#f4f6f8" stroke="#0005" stroke-width=".7"/><rect x="-1.3" y="-11.6" width="2.6" height="1.3" rx=".6" fill="#fff8d6"/><rect x="-1.8" y="10.6" width="3.6" height="2.6" fill="#f6c500" stroke="#0005" stroke-width=".4"/>`,
  deer:()=>`<ellipse cx="1.8" cy="2.4" rx="5.4" ry="14" fill="#1b2430" opacity=".2"/><path d="M-3 -4L-4.6 -9M3 -4L4.6 -9M-3 8L-4.4 13M3 8L4.4 13" stroke="#6f4322" stroke-width="1.7" stroke-linecap="round"/><ellipse cy="2" rx="4.6" ry="9.6" fill="#a8703c" stroke="#0005" stroke-width=".7"/><ellipse cy="10.4" rx="2.6" ry="2" fill="#fff"/><path d="M-2.2 -6L-1.6 -13Q0 -17 1.6 -13L2.2 -6Z" fill="#a8703c" stroke="#0005" stroke-width=".7"/><path d="M-1.6 -11.4L-4.8 -10M1.6 -11.4L4.8 -10" stroke="#a8703c" stroke-width="2" stroke-linecap="round"/><path d="M-1 -12.6L-3 -16.6M1 -12.6L3 -16.6" stroke="#4d2f17" stroke-width="1.1" stroke-linecap="round"/>`,
  walkb:c=>`<ellipse cx="1.6" cy="2" rx="11" ry="11" fill="#1b2430" opacity=".12"/><g transform="translate(8 0)"><rect x="-1.1" y="-12" width="2.2" height="8" rx="1.1" fill="#2b2f36"/><rect x="-1.1" y="4" width="2.2" height="8" rx="1.1" fill="#2b2f36"/><path d="M0 -5V6" stroke="#d23c3c" stroke-width="1.8"/><path d="M-5 -6H5" stroke="#2b2f36" stroke-width="1.8" stroke-linecap="round"/><rect x="-1.8" y="2" width="3.6" height="4.6" rx="1.6" fill="#2b2f36"/></g><path d="M-1 -1 L4 -5.6" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/><g transform="translate(-4 1)"><ellipse rx="7" ry="4.2" fill="${c}" stroke="#0004" stroke-width=".7"/><circle r="3.9" fill="#f2c9a0" stroke="#0004" stroke-width=".6"/><path d="M-3.3 1.6 A3.9 3.9 0 0 1 3.3 1.6 A3.6 3 0 0 0 -3.3 1.6Z" fill="#5b3a24"/></g>`
 };
 const beam=(x,y,G)=>`<path d="M${x-2} ${y} L${x-12} ${y-44} Q${x} ${y-50} ${x+12} ${y-44} L${x+2} ${y} Z" fill="url(#${G})"/><circle cx="${x}" cy="${y}" r="2.2" fill="#fffbe0"/>`;
 const veh=(t,c,n,op,G)=>{let s='';const fy=FY[t];
  if(n&&fy&&!op.dark)s+=op.one?beam(0,fy,G):beam(-5,fy,G)+beam(5,fy,G);
  s+=(BODY[t]||carB)(c,op);
  if(op.hz)s+=[[-8,-14],[8,-14],[-8,14],[8,14]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5.5" fill="#ffa500" opacity=".3"/><circle cx="${x}" cy="${y}" r="2.8" fill="#ffa500" stroke="#fff" stroke-width=".8"/>`).join('');
  if(op.ind&&!op.sim){const e=EXT[t]||EXT.car,x=(op.ind==='l'?-1:1)*Math.min(e[0]-2.6,7.4);s+=[-e[1]+3,(t==='cart'?14:e[2])-2.6].map(y=>`<circle cx="${x}" cy="${y}" r="5" fill="#ffa500" opacity=".35"/><circle cx="${x}" cy="${y}" r="2.6" fill="#ffa500" stroke="#fff" stroke-width=".7"/>`).join('')}
  return s};
 /* parking bays on the right, where vehicles stand beside the carriageway */
 const bays=sp=>{if(sp.pk!=null)return sp.pk;if(sp.k!=='r'||sp.rural||sp.bike||sp.bay||sp.busl||sp.hat)return 0;const Y=[];for(const v of sp.v||[]){const o=v[4]||{},e=EXT[v[0]];if(v[1]==='A'&&FY[v[0]]&&o.x>185&&o.x<200)Y.push(o.y-Math.max(22,e[1]+6),o.y+Math.max(22,e[2]+6))}return Y.length?[Math.min(...Y),Math.max(...Y)]:0};
 const cyc=(x,y)=>`<g transform="translate(${x} ${y})" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="-3.2" cy="2.6" r="2.5"/><circle cx="3.2" cy="2.6" r="2.5"/><path d="M-3.2 2.6L-1.4 -1.6H2.2L0 2.6H-3.2M0 2.6L-1.4 -1.6M2.2 -1.6L3.2 2.6M2.2 -1.6L1.8 -3.2H3.4M-2.4 -2.4H-.6"/></g>`;
 const turnPath=(k,t,lx,d)=>{const y0=d-18;
  /* roundabout: in along the right-hand side, round the island against the clock, and out again */
  if(k==='o')return `M${lx} ${y0}L${lx} 64Q${lx} 50 24 39.6A46 46 0 `+(t==='r'?'0 0 39.6 24Q46 12 64 12L95 12':t==='l'?'1 0 -39.6 -24Q-46 -12 -64 -12L-95 -12':'0 0 24 -39.6Q12 -46 12 -64L12 -95');
  return t==='r'?`M${lx} ${y0}L${lx} 34C${lx} 18 20 12 34 12L95 12`:t==='l'?`M${lx} ${y0}L${lx} 30C${lx} -2 4 -12 -30 -12L-95 -12`:`M${lx} ${y0}L${lx} -95`};
 const nest=(key,x,y,s,np)=>SIGNS[key]?'<g>'+(np?'':`<rect x="${x-0.8}" y="${y+s/2-2}" width="1.6" height="7" fill="#5f6873"/>`)+SIGNS[key].replace('<svg ',`<svg x="${x-s/2}" y="${y-s/2}" width="${s}" height="${s}" `)+'</g>':'';
 const pill=(x,y,t,me)=>{const w=Math.max(18,8+t.length*7.5);return `<g transform="translate(${x} ${y})"><rect x="${-w/2+1}" y="-7.5" width="${w}" height="18" rx="9" fill="#0f2238" opacity=".18"/><rect x="${-w/2}" y="-9" width="${w}" height="18" rx="9" fill="${me?'#1f6fd6':'#fff'}" stroke="${me?'#fff':'#14233a'}" stroke-width="1.5"/><text y="4" text-anchor="middle" font-size="11" font-weight="700" fill="${me?'#fff':'#14233a'}" font-family="IBM Plex Sans Arabic,Arial">${t}</text></g>`};

 /* ---- decoration (kept away from the junction so it never changes the situation) ---- */
 const tree=(x,y,r)=>`<g><circle cx="${x+r*.25}" cy="${y+r*.3}" r="${r}" fill="#1b2430" opacity=".14"/><circle cx="${x}" cy="${y}" r="${r}" fill="#7fb069"/><circle cx="${x-r*.3}" cy="${y-r*.3}" r="${r*.55}" fill="#9ccc80"/></g>`;
 const roof=(x,y,w,h,c)=>`<g><rect x="${x+2}" y="${y+3}" width="${w}" height="${h}" fill="#1b2430" opacity=".14"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${c}"/><path d="M${x} ${y+h/2}H${x+w}" stroke="#0002" stroke-width="1.2"/><rect x="${x}" y="${y}" width="${w}" height="${h/2}" rx="1.5" fill="#fff" opacity=".14"/></g>`;
 const grassTex=()=>{let s='';for(let i=0;i<46;i++){const x=(i*67+13)%300,y=(i*41+7)%200;s+=`<path d="M${x} ${y}l1.5 -3.5l1.5 3.5" stroke="${GR2}" stroke-width="1" fill="none"/>`}return s};

 /* an unpaved arm (drawn pointing down, 0,0 = middle of the crossing): sand with wheel tracks and stones, no pavement, no lines */
 const dirtArm=k=>`<g transform="translate(150 100) rotate(${k*90})"><path d="M-36 34H36V150H-36Z" fill="${GR}"/><path d="M-25 31 Q-27 50 -24 70 T-25 110 T-24 150 H25 Q23 130 25 105 T24 62 T25 31 Z" fill="${SAND}"/><path d="M-17 33V150M-8 33V150M8 33V150M17 33V150" stroke="${SAND2}" stroke-width="3" stroke-dasharray="16 3 9 2" opacity=".7"/>${Array.from({length:22},(_,i)=>`<circle cx="${(i*19)%46-23}" cy="${36+(i*29)%112}" r="${1+(i%3)*.5}" fill="${i%2?'#a98a55':'#f0dcb4'}"/>`).join('')}<path d="M-27 44l-2 -5M-27 78l-3 -4M27 58l3 -5M27 92l2 -5" stroke="#7fb069" stroke-width="2" stroke-linecap="round"/></g>`;
 /* where a label fits: next to its vehicle, off everything in busy [x1,y1,x2,y2,weight] */
 const cover=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
 const place=(x,y,w,ext,busy)=>{let best=null;const h=ext[0]+w/2,v0=ext[1]+11,v1=ext[2]+11;
  [[x>250?-22:22,-18],[-22,-18],[22,18],[-22,18],[h+2,0],[-h-2,0],[h+2,-22],[-h-2,-22],[h+2,22],[-h-2,22],[0,-v0],[0,v1],[h+14,-32],[-h-14,-32],[h+14,32],[-h-14,32]].forEach(([dx,dy],i)=>{
   const cx=Math.min(298-w/2,Math.max(2+w/2,x+dx)),cy=Math.min(188,Math.max(11,y+dy)),b=[cx-w/2-1,cy-10,cx+w/2+1,cy+10];
   const c=busy.reduce((s,r)=>s+cover(b,r)*(r[4]||1),0)+i*.5;if(!best||c<best.c-1e-9)best={c,x:cx,y:cy,b}});
  return best};

 /* parts = true (js/sim.js): the layers apart instead of one svg, with every road user on its own */
 return Object.assign(function(sp,you,parts){
  const users=[],id='sc'+(++uid), MB=id+'b', MW=id+'w', G=id+'g', FG=id+'f';
  const k=sp.k,n=sp.fx==='night';let o='',arr='',vv='',lab='',top='';
  const dash='stroke="#fff" stroke-width="2" stroke-dasharray="10 8"';
  o+=`<rect width="300" height="200" fill="${GR}"/>`+grassTex();
  if(k==='x'||k==='t'||k==='o'){
   /* neighbourhood: rooftops and trees in the far corners */
   o+=roof(10,8,46,26,'#e9a882')+roof(64,12,36,22,'#c9b8a6')+tree(108,22,10)+roof(204,8,40,24,'#a9b6c6')+roof(252,10,40,28,'#e9a882')+tree(200,52,8);
   if(k!=='t')o+=roof(10,160,44,30,'#c9b8a6')+tree(80,176,11)+roof(248,158,44,32,'#e9a882')+tree(208,180,9);
   else o+=tree(30,168,12)+tree(70,184,9)+tree(240,170,12)+roof(10,140,46,26,'#a9b6c6')+roof(250,140,42,24,'#c9b8a6');
   /* pavements */
   o+=`<rect x="0" y="66" width="300" height="68" fill="${SW}"/><path d="M0 66H300M0 134H300" stroke="${CURB}" stroke-width="1.5"/>`;
   o+=k==='t'?`<rect x="116" y="100" width="68" height="100" fill="${SW}"/><path d="M116 134V200M184 134V200" stroke="${CURB}" stroke-width="1.5"/>`:`<rect x="116" y="0" width="68" height="200" fill="${SW}"/><path d="M116 0V66M184 0V66M116 134V200M184 134V200" stroke="${CURB}" stroke-width="1.5"/>`;
   o+=`<rect x="0" y="75" width="300" height="50" fill="${RD}"/>`;
   o+=k==='t'?`<rect x="125" y="100" width="50" height="100" fill="${RD}"/>`:`<rect x="125" y="0" width="50" height="200" fill="${RD}"/>`;
   /* rounded kerb corners */
   const corner=(cx,cy,sx,sy)=>`<path d="M${cx} ${cy}H${cx+sx*9}A9 9 0 0 ${sx*sy<0?1:0} ${cx} ${cy+sy*9}Z" fill="${RD}"/>`;
   if(k!=='t')o+=corner(125,75,-1,-1)+corner(175,75,1,-1);
   o+=corner(125,125,-1,1)+corner(175,125,1,1);
   if(k==='t')o+=`<path d="M125 75H175" stroke="${CURB}" stroke-width="1.5"/>`;
   const g=k==='o'?58:25;
   o+=`<path d="M0 100H${150-g-4}M${150+g+4} 100H300M150 ${100+g+4}V200" ${dash}/>`;
   if(k!=='t')o+=`<path d="M150 0V${100-g-4}" ${dash}/>`;
   if(k==='o'){if(sp.bikering)o+=`<circle cx="150" cy="100" r="66" fill="none" stroke="${BIKE}" stroke-width="7"/><circle cx="150" cy="100" r="62.5" fill="none" stroke="#fff" stroke-width=".8" stroke-dasharray="3 3"/>`;
    o+=`<circle cx="150" cy="100" r="60" fill="${RD}"/><circle cx="150" cy="100" r="29" fill="#e3e6ea"/><circle cx="150" cy="100" r="26" fill="#a6d08d" stroke="#fff" stroke-width="2"/><circle cx="150" cy="100" r="15" fill="#8cc173"/>`+tree(150,100,8)+[[0,1],[90,1],[180,1],[270,1]].map(([a])=>`<circle cx="150" cy="80" r="2.4" fill="#f9a8d4" transform="rotate(${a+45} 150 100)"/>`).join('')}
   if(k==='o'&&sp.two)o+=`<rect x="170" y="134" width="38" height="66" fill="${SW}"/><path d="M208 134V200" stroke="${CURB}" stroke-width="1.5"/><rect x="150" y="126" width="49" height="74" fill="${RD}"/><circle cx="150" cy="100" r="70" fill="${RD}"/><path d="M150 172V200" stroke="#fff" stroke-width="2"/><circle cx="150" cy="100" r="48" fill="none" ${sp.two==='turbo'?'stroke="#fff" stroke-width="3"':dash}/><circle cx="150" cy="100" r="27" fill="#e3e6ea"/><circle cx="150" cy="100" r="24" fill="#a6d08d" stroke="#fff" stroke-width="2"/>`+tree(150,100,9)+`<path d="M174.5 169V200" ${sp.two==='turbo'?'stroke="#fff" stroke-width="3"':dash}/>`;
   if(sp.tram==='EW')o+=`<path d="M0 97H300M0 103H300" stroke="#c3c9d1" stroke-width="1.6"/><path d="M0 100H300" stroke="#5f6873" stroke-width="5" stroke-dasharray="1 5" opacity=".5"/>`;
   if(sp.tram==='NS')o+=`<path d="M147 0V200M153 0V200" stroke="#c3c9d1" stroke-width="1.6"/><path d="M150 0V200" stroke="#5f6873" stroke-width="5" stroke-dasharray="1 5" opacity=".5"/>`;
   if(sp.dirt){if(sp.dirt.length>3)o+=`<rect x="116" y="66" width="68" height="68" fill="${GR}"/><rect x="124" y="74" width="52" height="52" fill="${SAND}"/><path d="M112 75H188V125H112Z M125 62V138H175V62Z" fill="${SAND}"/>`;for(const d of sp.dirt)o+=dirtArm(K[d])}
   const sy=k==='o'?62:30;
   for(const m of sp.m||[]){const kk=K[m[1]];let g2='';
    if(m[0]==='shark')for(let i=0;i<5;i++)g2+=`<path d="M${i*5} ${sy}h4.4l-2.2 7z" fill="#fff"/>`;
    if(m[0]==='stop')g2+=`<rect x="0" y="${sy}" width="25" height="3" fill="#fff"/><text x="12.5" y="${sy+15}" font-size="8" fill="#fff" text-anchor="middle" font-weight="700" font-family="Arial">STOP</text>`;
    if(m[0]==='zebra')for(let x=-24;x<24;x+=8)g2+=`<rect x="${x}" y="${sy+4}" width="5" height="14" fill="#fff"/>`;
    if(m[0]==='uitrit'){const sy=30+(sp.cy&&sp.cy[0]!==m[1]&&sp.cy[1]?11:0);g2+=`<rect x="-25" y="${sy-2}" width="50" height="12" fill="#cfd3d9"/><path d="M-25 ${sy-2}H25M-25 ${sy+10}H25" stroke="#b3b9c1" stroke-dasharray="3 2"/>`}
    if(m[0]==='sign'){const [x,y]=rot([40,sy+6],kk);top+=nest(m[2],150+x,100+y,22);continue}
    o+=`<g transform="translate(150 100) rotate(${kk*90})">${g2}</g>`}
   /* cycle path (cy: ['W',1]) on the pavement or cycle lane (['S']) on the road, to the right of traffic from that side */
   if(sp.cy){const p=sp.cy[1],x=p?26:17,w=p?11:8;o+=`<g transform="translate(150 100) rotate(${K[sp.cy[0]]*90})">`+(p?`<rect x="${x}" y="-160" width="${w}" height="320" fill="${BIKE}"/><path d="M${x+.8} -24V24M${x+w-.8} -24V24" stroke="#fff" stroke-width="1.6" stroke-dasharray="4 4"/>`:[[34,126],[-160,126]].map(([y,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${BIKE}"/><path d="M${x} ${y}v${h}" stroke="#fff" stroke-width="1.4" stroke-dasharray="6 5"/>`).join(''))+`<g transform="translate(${x+w/2} 88) scale(.8)">${cyc(0,0)}</g></g>`}
  }
  if(k==='r'&&sp.bend){const P='M150 210V125A65 65 0 0 0 85 60H-10';
   o+=[[30,20,13],[80,14,12],[130,22,13],[190,30,15],[240,24,14],[276,70,15],[226,84,13],[262,130,15],[232,176,14],[284,184,12],[40,112,14],[92,120,12],[60,166,15],[18,178,13],[104,178,10]].map(([x,y,q])=>tree(x,y,q)).join('');
   o+=`<path d="${P}" fill="none" stroke="${RD}" stroke-width="70"/><path d="${P}" fill="none" stroke="#fff" stroke-width="65"/><path d="${P}" fill="none" stroke="${RD}" stroke-width="62"/><path d="${P}" fill="none" ${dash}/>`;
   if(sp.adv)o+=`<path d="M204 150V178" stroke="#5f6873" stroke-width="2"/><rect x="191" y="128" width="26" height="26" rx="2.5" fill="#1f5fa8" stroke="#fff" stroke-width="1.6"/><text x="204" y="146" font-size="14" font-weight="700" fill="#fff" text-anchor="middle" font-family="Arial">${sp.adv}</text>`;
  }else if(k==='r'){
   if(sp.rural){
    o+=`<rect x="88" y="0" width="7" height="200" fill="${DITCH}"/>${sp.nod?'':`<rect x="205" y="0" width="7" height="200" fill="${DITCH}"/>`}<path d="M88 0V200M95 0V200${sp.nod?'':'M205 0V200M212 0V200'}" stroke="#7fb3cf" stroke-width=".8"/>`;
    o+=`<path d="M10 0V200M40 0V200M250 0V200M280 0V200" stroke="#b8d7a2" stroke-width="10"/>`;
   }else{
    o+=[[8,6,'#e9a882'],[8,56,'#c9b8a6'],[8,108,'#a9b6c6'],[8,160,'#e9a882']].filter(([,y])=>!sp.cp||sp.cp+14<y||sp.cp-14>y+42).map(([x,y,c])=>roof(x,y,62,42,c)).join('')+[[232,6,'#c9b8a6'],[232,58,'#e9a882'],[232,110,'#a9b6c6'],[232,162,'#c9b8a6']].filter(([,y])=>!(sp.side||[]).some(([s])=>s+17>y&&s-17<y+40)&&(!sp.cp||sp.cp+14<y||sp.cp-14>y+40)).map(([x,y,c])=>roof(x,y,62,40,c)).join('');
    o+=tree(84,30,8)+tree(84,130,8)+(sp.busl||sp.nar||sp.hat?'':tree(220,sp.side?84:80,8)+tree(220,180,8));
   }
   const sw=sp.rural?GR:SW;
   o+=`<rect x="115" y="0" width="70" height="200" fill="${RD}"/>`;
   if(sp.erf)o+=`<rect x="98" y="0" width="104" height="200" fill="#c79f86"/><path d="${Array.from({length:25},(_,i)=>`M98 ${i*8}H202`).join('')}${Array.from({length:25},(_,i)=>Array.from({length:7},(_,j)=>`M${98+j*16+(i%2)*8} ${i*8}v8`).join('')).join('')}" stroke="#ad8169" stroke-width=".8"/><path d="M98 0V200M202 0V200" stroke="#a9b88f" stroke-width="2"/>`+[[110,22],[110,186]].map(([x,y])=>`<rect x="${x-9}" y="${y-9}" width="18" height="18" rx="2" fill="#8d6b52"/>`+tree(x,y,8)).join('');
   else if(!sp.rural)o+=`<rect x="100" y="0" width="15" height="200" fill="${sw}"/><rect x="185" y="0" width="${sp.busl?41:sp.bike?27:15}" height="200" fill="${sw}"/><path d="M${sp.bike===2?101:115} 0V200M${sp.busl?213:sp.bike?199:185} 0V200" stroke="${CURB}" stroke-width="1.5"/>`;
   else o+=`<path d="M118 0V200M182 0V200" stroke="#fff" stroke-width="1.5"/>`+(sp.wood?[[14,16,14],[50,30,16],[22,62,15],[66,76,14],[34,104,16],[72,128,13],[18,146,15],[56,170,16],[232,18,14],[272,36,16],[242,62,14],[284,88,15],[236,104,13],[264,134,16],[232,160,14],[284,176,15]]:[[60,30,15],[250,70,15],[70,150,15],[240,170,15]]).map(([x,y,q])=>tree(x,y,q)).join('');
   for(const [y,u,tt] of sp.side||[])o+=(u?`<rect x="199" y="${y-14}" width="101" height="28" fill="#8b939e"/><rect x="185" y="${y-14}" width="15" height="28" fill="#cfd3d9"/><path d="M185 ${y-14}V${y+14}M200 ${y-14}V${y+14}" stroke="#b3b9c1" stroke-dasharray="3 2"/>`+[0,1,2,3].map(i=>`<path d="M${240+i*17} ${y-14}v9M${240+i*17} ${y+14}v-9" stroke="#fff" stroke-width="1.4"/>`).join(''):`<rect x="200" y="${y-25}" width="100" height="50" fill="${SW}"/><path d="M200 ${y-25}H300M200 ${y+25}H300" stroke="${CURB}" stroke-width="1.5"/><path d="M184 ${y-25}Q185 ${y-16} 196 ${y-16}H300V${y+16}H196Q185 ${y+16} 184 ${y+25}Z" fill="${RD}"/><path d="M204 ${y}H300" ${dash}/>`)+(tt?[0,1,2].map(i=>`<path d="M198 ${y-15+i*5}v4.4l7 -2.2z" fill="#fff"/>`).join(''):'');
   if(sp.bike){const L=sp.bike===2?[108,192]:[192],free=(x,y)=>!(sp.v||[]).some(v=>v[1]==='A'&&Math.abs(v[4].x-x)<16&&Math.abs(v[4].y-y)<(EXT[v[0]]||EXT.car)[1]+9)&&!(sp.side||[]).some(([q])=>Math.abs(q-y)<20);
    for(const x of L){const e=x<150?115:185;o+=`<rect x="${x-7}" y="0" width="14" height="200" fill="${BIKE}"/><path d="M${e} 0V200" stroke="#fff" stroke-width="1.8"${sp.bike==='solid'?'':' stroke-dasharray="6 5"'}/>`;
     if(sp.bike!=='sug'){let last=-99;for(let y=16;y<192;y+=6)if(y-last>55&&free(x,y)){o+=cyc(x,y);last=y}}}}
   if(sp.busl)o+=`<rect x="186" y="0" width="27" height="200" fill="${RD}"/><path d="M186 0V200" stroke="#fff" stroke-width="2.4"/>`+[58,150].map(y=>`<text x="199.5" y="${y}" font-size="10" font-weight="700" fill="#fff" text-anchor="middle" font-family="Arial">BUS</text>`).join('');
   if(sp.hat){const [a,b]=sp.hat;o+=`<rect x="203" y="${a-2}" width="14" height="${b-a+4}" fill="${SW}"/><rect x="184" y="${a}" width="21" height="${b-a}" fill="${RD}"/><path d="M185 ${a}H205V${b}H185Z" fill="none" stroke="#fff" stroke-width="2"/>`+Array.from({length:Math.floor((b-a-16)/11)+1},(_,i)=>`<path d="M187 ${a+16+i*11}L203 ${a+3+i*11}" stroke="#fff" stroke-width="2.6"/>`).join('')}
   const pk=bays(sp);if(pk){const[a,b]=pk,n=Math.max(1,Math.round((b-a)/44));o+=`<rect x="200" y="${a}" width="14" height="${b-a}" fill="${SW}"/><rect x="185" y="${a}" width="19" height="${b-a}" fill="#8b939e"/><path d="M185 ${a}H204V${b}H185" fill="none" stroke="${CURB}" stroke-width="1.5"/>`+Array.from({length:n+1},(_,i)=>`<path d="M${i&&i<n?186:187} ${a+1+(b-a-2)*i/n}H203" stroke="#fff" stroke-width="1.6"/>`).join('')}
   if(sp.bay)o+=`<path d="M185 30 L200 45 V115 L185 130 Z" fill="${RD}"/><path d="M185 30 L200 45 V115 L185 130" fill="none" stroke="${CURB}" stroke-width="1.5"/>${sp.bay===2?'':`<text x="194" y="84" font-size="7" font-weight="700" fill="#fff" text-anchor="middle" font-family="Arial" transform="rotate(-90 194 84)">BUS</text>`}`;
   const yl=sp.yl;
   if(sp.cp){const y=sp.cp;o+=`<rect y="${y-10}" width="300" height="20" fill="${BIKE}"/><path d="M0 ${y}H112M188 ${y}H300" stroke="#fff" stroke-width="1.4" stroke-dasharray="7 6"/><path d="M116 ${y-9}H184M116 ${y+9}H184" stroke="#fff" stroke-width="3" stroke-dasharray="4 4"/>`+[0,1,2,3,4].map(i=>`<path d="M${153+i*6.4} ${y+13}h5l-2.5 7.5z" fill="#fff"/><path d="M${117+i*6.4} ${y-20.5}h5l-2.5 7.5z" fill="#fff" transform="rotate(180 ${119.5+i*6.4} ${y-16.8})"/>`).join('')+cyc(50,y+4)+cyc(250,y+4)}
   if(!sp.erf&&!sp.cp&&(!yl||yl==='work'))o+=`<path d="M150 ${sp.sol||0}V200" ${dash}/>`+(sp.sol?`<path d="M150 0V${sp.sol}" stroke="#fff" stroke-width="3"/>`:'');
   if(sp.sl)o+=`<path d="M152 ${sp.sl}H183" stroke="#fff" stroke-width="3"/>`;
   if(sp.nar){const [a,b,q]=sp.nar,g=sp.rural?GR:SW,wd=(x,d)=>`<path d="M${x} ${a-22}L${x+d*20} ${a}V${b}L${x} ${b+22}Z" fill="${g}" stroke="${sp.rural?'#fff':CURB}" stroke-width="1.6"/>`;
    o+=`<rect x="134" y="${a-14}" width="32" height="${b-a+28}" fill="${RD}"/>`+wd(115,1)+wd(185,-1)+(sp.rural?`<path d="M113 ${a-24}V${b+24}M187 ${a-24}V${b+24}" stroke="${GR}" stroke-width="6"/>`:'');
    if(q)o+=`<rect y="${a+4}" width="300" height="${b-a-8}" fill="#8cc8e8"/><path d="M8 ${a+14}q8 -5 16 0t16 0M60 ${b-14}q8 -5 16 0t16 0M210 ${a+16}q8 -5 16 0t16 0M250 ${b-16}q8 -5 16 0t16 0" fill="none" stroke="#d6eefa" stroke-width="2"/><rect x="131" y="${a}" width="38" height="${b-a}" fill="#80868f"/><path d="M132 ${a-3}V${b+3}M168 ${a-3}V${b+3}" stroke="#4b5563" stroke-width="4"/><path d="M132 ${a-3}V${b+3}M168 ${a-3}V${b+3}" stroke="#e8ebef" stroke-width="1.6" stroke-dasharray="4 4"/>`}
   if(sp.hill){const y=sp.hill;o+=[14,30,48].map((d,i)=>`<path d="M100 ${y+d+6}Q150 ${y+d-8} 200 ${y+d+6}" fill="none" stroke="#fff" stroke-width="${5-i}" opacity="${.34-i*.09}"/>`).join('')}
   if(yl==='dash')o+=`<path d="M150 0V200" stroke="#f5c400" stroke-width="2.5" stroke-dasharray="10 8"/>`;
   if(yl==='solid')o+=`<path d="M150 0V200" stroke="#f5c400" stroke-width="3"/>`;
   if(yl==='work')o+=`<path d="M160 0 L160 60 L140 120 L140 200" stroke="#f5c400" stroke-width="3" stroke-dasharray="10 7" fill="none"/>`+[[150,70],[146,90],[142,110]].map(([x,y])=>`<g><ellipse cx="${x+1}" cy="${y+5}" rx="5" ry="2" fill="#000" opacity=".18"/><path d="M${x} ${y-6}l4.5 10.5h-9z" fill="#ff7a00"/><path d="M${x-2.2} ${y-1}h4.4" stroke="#fff" stroke-width="1.6"/></g>`).join('');
   if(yl==='lanes')o+=`<path d="M138 0V200M162 0V200" ${dash}/><path d="M127 0V200M173 0V200" stroke="#f5c400" stroke-width="2.5" stroke-dasharray="10 8"/>`;
   if(sp.isl)o+=`<rect x="${sp.isl[0]-7}" y="${sp.isl[1]-26}" width="14" height="52" rx="7" fill="${SW}" stroke="${CURB}" stroke-width="1.5"/><rect x="${sp.isl[0]-7}" y="${sp.isl[1]-7}" width="14" height="14" fill="#cfd3d9"/>`;
   /* a level crossing without barriers: two tracks, a double St Andrew's cross and its lights (lt: red lights on) */
   if(sp.rail){const y=sp.rail;o+=`<rect y="${y-23}" width="300" height="46" fill="#b7ad9d"/><rect x="${sp.rural?115:100}" y="${y-23}" width="${sp.rural?70:100}" height="46" fill="#8b939e"/>`+[-12,12].map(d=>`<path d="M0 ${y+d}H300" stroke="#6b5a49" stroke-width="15" stroke-dasharray="3 6"/><rect x="100" y="${y+d-8}" width="100" height="16" fill="#8b939e"/><path d="M0 ${y+d-4}H300M0 ${y+d+4}H300" stroke="#e8ebef" stroke-width="1.8"/>`).join('')+`<path d="M152 ${y+31}H183" stroke="#fff" stroke-width="3"/>`;
    const X=226,Y=y+34,arm=q=>`<path d="M-13 -5L13 5M-13 5L13 -5" transform="translate(${X} ${Y+q})" stroke="#d92d3a" stroke-width="5.6"/><path d="M-9.5 -3.7L9.5 3.7M-9.5 3.7L9.5 -3.7" transform="translate(${X} ${Y+q})" stroke="#fff" stroke-width="4.4"/>`;
    top+=`<path d="M${X} ${Y-4}V${Y+40}" stroke="#5f6873" stroke-width="2"/>`+arm(0)+arm(11)+`<rect x="${X-14}" y="${Y+19}" width="28" height="14" rx="5" fill="#14181d" stroke="#fff"/>`+[-6.5,6.5].map(d=>(sp.lt?`<circle cx="${X+d}" cy="${Y+26}" r="7.5" fill="#ff3b30" opacity=".35"/>`:'')+`<circle cx="${X+d}" cy="${Y+26}" r="4.3" fill="${sp.lt?'#ff3b30':'#4a2526'}"/>`).join('')}
   if(sp.zebra!=null)for(let x=118;x<184;x+=10)o+=`<rect x="${x}" y="${sp.zebra}" width="6" height="18" fill="#fff"/>`;
  }
  if(k==='r2'){
   o+=[[8,10,'#e9a882'],[8,64,'#a9b6c6'],[8,118,'#c9b8a6'],[226,10,'#c9b8a6'],[226,64,'#e9a882'],[226,118,'#a9b6c6']].map(([x,y,c])=>roof(x,y,66,46,c)).join('')+tree(80,180,9)+tree(220,180,9);
   o+=`<rect x="92" y="0" width="13" height="200" fill="${SW}"/><rect x="195" y="0" width="13" height="200" fill="${SW}"/><rect x="105" y="0" width="90" height="200" fill="${RD}"/><path d="M105 0V200M195 0V200" stroke="${CURB}" stroke-width="1.5"/><path d="M150 40V200" ${dash}/><path d="M150 0V40" stroke="#fff" stroke-width="2"/>`;
   if(sp.arrows)o+=`<path d="M130 70 V52 H120 M120 46 V58 L112 52 Z" stroke="#fff" stroke-width="3" fill="#fff"/><path d="M170 74 V48 M164 54 L170 44 L176 54 Z M170 62 H180 M180 56 L188 62 L180 68 Z" stroke="#fff" stroke-width="3" fill="#fff"/>`;
  }
  if(k==='h'){
   if(sp.tun)o+=`<rect width="300" height="200" fill="#39424e"/><path d="M0 20H78M0 60H78M0 100H78M0 140H78M0 180H78M232 20H300M232 60H300M232 100H300M232 140H300M232 180H300" stroke="#4a5563" stroke-width="2"/>`;else o+=tree(30,30,14)+tree(52,96,11)+tree(26,160,15)+(sp.ramp==='weave'?'':tree(278,40,12))+tree(sp.ramp==='weave'?284:268,sp.ramp==='weave'?100:150,sp.ramp==='weave'?12:14);
   o+=`<rect x="78" y="0" width="7" height="200" fill="#dfe3e8"/><path d="M80 0V200" stroke="#9aa3ad" stroke-width="2"/><path d="M80 0V200" stroke="#5f6873" stroke-width="3.5" stroke-dasharray="1.5 14"/>`;
   o+=`<rect x="85" y="0" width="130" height="200" fill="${RD}"/><path d="M88 0V200" stroke="#fff" stroke-width="2"/>`;
   if(sp.sh)o+=`<rect x="215" y="0" width="26" height="200" fill="#868e99"/><path d="M215 0V200" stroke="#fff" stroke-width="2.4"/><path d="M239 0V200" stroke="#fff" stroke-width="1.4"/>`;
   else o+=`<path d="${sp.ramp==='in'?'M213 0V70':sp.ramp==='out'?'M213 140V200':sp.ramp==='weave'||sp.nic?'':'M213 0V200'}" stroke="#fff" stroke-width="2"/>`;
   if(sp.ramp==='in')o+=`<path d="M214 70 L250 120 V200 H214 Z" fill="${RD}"/><path d="M214 70 L250 120 V200" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M214 74V${sp.rs||200}" ${dash}/>${sp.rs?`<path d="M214 ${sp.rs}V200" stroke="#fff" stroke-width="2.6"/>`:''}`;
   if(sp.tun){const N=sp.nic;o+=`<rect x="215" y="0" width="17" height="200" fill="#aab2bc"/><path d="M215 0V200" stroke="#6b7480" stroke-width="1.5"/>`+(N?`<path d="M214 ${N[0]}L243 ${N[0]+18}V${N[1]-18}L214 ${N[1]}Z" fill="#868e99"/><path d="M213 0V${N[0]}L243 ${N[0]+18}V${N[1]-18}L213 ${N[1]}V200" fill="none" stroke="#fff" stroke-width="2"/>`:'')+`<path d="M78 0V200M${N?`232 0V${N[0]+8}L247 ${N[0]+17}V${N[1]-17}L232 ${N[1]-8}V200`:'232 0V200'}" fill="none" stroke="#1d242d" stroke-width="5"/>`+[20,66,112,158].map(y=>`<ellipse cx="150" cy="${y+14}" rx="58" ry="17" fill="#fff3b0" opacity=".13"/><rect x="138" y="${y+12}" width="24" height="4" rx="2" fill="#fff6c9" opacity=".8"/>`).join('')}
   if(sp.sos){const [x,y]=sp.sos;o+=`<rect x="${x-13}" y="${y-9}" width="26" height="18" rx="3" fill="#f07c1b" stroke="#fff" stroke-width="1.6"/><text x="${x}" y="${y+4}" font-size="10.5" font-weight="700" fill="#fff" text-anchor="middle" font-family="Arial">SOS</text>`}
   if(sp.exit){const [x,y]=sp.exit;o+=`<rect x="${x-5}" y="${y-15}" width="10" height="30" fill="#e9fbe9" stroke="#1f8a3d" stroke-width="2"/><g transform="translate(${x+20} ${y})"><rect x="-13" y="-12" width="26" height="24" rx="3" fill="#1f8a3d" stroke="#fff" stroke-width="1.6"/><circle cx="-1" cy="-6.4" r="2.4" fill="#fff"/><path d="M-2 -2.6L-5 2M-2 -2.6L3.4 -.6M-2 -2.6L-1.4 3L3 5.6V9M-1.4 3L-6 7.4" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.4 -8V9" stroke="#fff" stroke-width="2"/></g>`}
   if(sp.ramp==='weave')o+=`<path d="M214 0H268L250 45V155L268 200H214Z" fill="${RD}"/><path d="M268 0L250 45V155L268 200" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M214 30V170" ${dash}/><path d="M214 0V30L230 0M214 200V170L230 200M214 14L220 18M214 3L225 9M214 186L220 182M214 197L225 191" fill="none" stroke="#fff" stroke-width="2.2"/>`;
   if(sp.ramp==='out'){const G=sp.gore;o+=`<path d="M214 140 L250 90 ${G?'L268 0':'V0'} H214 Z" fill="${RD}"/><path d="M214 140 L250 90 ${G?'L268 0':'V0'}" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M214 ${G?70:0}V136" ${dash}/>`;
    if(G)o+=`<path d="M214 0V70L234 0" fill="none" stroke="#fff" stroke-width="2"/><path d="M214 48L217 58M214 32L221 45M214 16L225 31M214 0L230 17M222 -4L233 8" stroke="#fff" stroke-width="2.4"/>`}
   o+=`<path d="M128 0V200M172 0V200" ${dash}/>`;
   if(sp.cut){const L=sp.cut==='l',X=L?[[88,96],[128,30]]:[[213,96],[172,30]];o+=`<path d="M${X[0]} L${X[1]} V0 H${L?85:215} V96 Z" fill="#c9b98f" opacity=".96"/><path d="M${X[0]} L${X[1]} V0" fill="none" stroke="#fff" stroke-width="2.4"/>`;for(let i=0;i<5;i++){const x=X[0][0]+(X[1][0]-X[0][0])*i/4,y=X[0][1]+(X[1][1]-X[0][1])*i/4;o+=`<g transform="translate(${x+(L?-4:4)} ${y})"><path d="M-4 5L0 -6L4 5Z" fill="#f07c1b" stroke="#8a3d05" stroke-width=".7"/><path d="M-2.4 1H2.4" stroke="#fff" stroke-width="1.8"/></g>`}}
   if(sp.rl)o+=`<path d="M${sp.rl} 0V200" stroke="#c3c9d1" stroke-width="3"/><path d="M${sp.rl} 0V200" stroke="#5f6873" stroke-width="5" stroke-dasharray="1.5 14"/>`;
   if(sp.grass)o+=`<path d="M244 0V200" stroke="#c3c9d1" stroke-width="3"/><path d="M244 0V200" stroke="#5f6873" stroke-width="5" stroke-dasharray="1.5 14"/>`;
   if(sp.pud)o+=`<ellipse cx="${sp.pud[0]}" cy="${sp.pud[1]}" rx="20" ry="30" fill="#a9d3ea" opacity=".75"/><ellipse cx="${sp.pud[0]-5}" cy="${sp.pud[1]-9}" rx="9" ry="12" fill="#d3ecf8" opacity=".7"/>`;
  if(sp.debris)o+=`<g><rect x="${sp.debris[0]-8}" y="${sp.debris[1]}" width="14" height="9" rx="1" fill="#8a5a2b" stroke="#5c3a1a" transform="rotate(20 ${sp.debris[0]} ${sp.debris[1]})"/><rect x="${sp.debris[0]+6}" y="${sp.debris[1]+12}" width="10" height="7" rx="1" fill="#a06a36" stroke="#5c3a1a"/></g>`;
   if(sp.mx){const R=sp.mx.length>3?246:220;top+=`<rect x="80" y="20" width="${R-80}" height="6" fill="#1b2430" opacity=".25"/><rect x="76" y="2" width="4" height="34" fill="#8b949e"/><rect x="${R}" y="2" width="4" height="34" fill="#8b949e"/><rect x="78" y="4" width="${R-76}" height="28" rx="2" fill="#4b5563"/><path d="M80 6H${R}M80 30H${R}" stroke="#6b7280"/>`;sp.mx.forEach((m,i)=>{const x=i>2?230:106+i*44;top+=`<rect x="${x-13}" y="6" width="26" height="24" rx="2" fill="#0d1014" stroke="#2b2f36"/>`;
    if(m==='X')top+=`<path d="M${x-7} 11L${x+7} 25M${x+7} 11L${x-7} 25" stroke="#ff3b30" stroke-width="3" stroke-linecap="round"/>`;
    else if(m==='A')top+=`<path d="M${x} 10V25M${x-5} 20L${x} 26L${x+5} 20" stroke="#3ddc63" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    else if(m)top+=`<circle cx="${x}" cy="18" r="9" fill="none" stroke="#ff3b30" stroke-width="2"/><text x="${x}" y="21.5" font-size="8" font-weight="700" fill="#fff" text-anchor="middle" font-family="Arial">${m}</text>`})}
  }
  if(sp.ball){const [x,y]=sp.ball;o+=`<path d="M${x+30} ${y}H${x+8}M${x+26} ${y+4}H${x+9}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".75"/><ellipse cx="${x+1}" cy="${y+2}" rx="6" ry="5.4" fill="#1b2430" opacity=".22"/><circle cx="${x}" cy="${y}" r="6" fill="#ffd23f" stroke="#14233a" stroke-width="1.2"/><path d="M${x-5.4} ${y-2}Q${x} ${y+2} ${x+5.4} ${y-2}M${x-4} ${y+4}Q${x} ${y+1} ${x+4} ${y+4}" fill="none" stroke="#d92d3a" stroke-width="1.6"/>`}
  if(sp.wild){const [x,y]=sp.wild;top+=`<rect x="${x-.8}" y="${y+10}" width="1.6" height="14" fill="#5f6873"/><path d="M${x} ${y-16}L${x+18} ${y+13}H${x-18}Z" fill="#fff" stroke="#d92d3a" stroke-width="3.6" stroke-linejoin="round"/><path d="M${x-7} ${y+4}L${x+3} ${y-1}L${x+6} ${y-6}M${x-7} ${y+4}L${x-10} ${y+9}M${x-5} ${y+3.4}L${x-5.6} ${y+9}M${x+2} ${y}L${x+8} ${y+4.5}M${x+1} ${y+.6}L${x+5} ${y+7}" fill="none" stroke="#14181d" stroke-width="1.7" stroke-linecap="round"/><path d="M${x-7} ${y+3.4}L${x+3.4} ${y-1.4}" stroke="#14181d" stroke-width="4" stroke-linecap="round"/><path d="M${x+5.4} ${y-6}L${x+8.6} ${y-5}" stroke="#14181d" stroke-width="2.4" stroke-linecap="round"/>`}
  if(sp.fire){const [x,y,s]=sp.fire;top+=`<g transform="translate(${x} ${y}) scale(${s||1})"><g fill="#4b525b" opacity=".62"><circle cx="-16" cy="-12" r="13"/><circle cx="14" cy="-16" r="15"/><circle cx="-2" cy="-24" r="16"/><circle cx="24" cy="2" r="11"/><circle cx="-24" cy="4" r="11"/><circle cx="4" cy="16" r="12"/></g><path d="M-11 8C-15 -3 -6 -6 -7 -17C1 -12 2 -8 3 -5C5 -8 5 -11 5 -14C13 -7 14 2 10 8C6 14 -7 14 -11 8Z" fill="#f0561d"/><path d="M-5 8C-7 2 -2 -1 -1 -7C4 -2 7 3 4 8C2 11 -3 11 -5 8Z" fill="#ffd23f"/></g>`}
  if(sp.tri)o+=`<g><path d="M${sp.tri[0]} ${sp.tri[1]-7}l7 12h-14z" fill="#fff" stroke="#e5383b" stroke-width="2.5" stroke-linejoin="round"/></g>`;
  for(const s of sp.sg||[])top+=nest(s[0],s[1],s[2],s[3]||26,s[4]);
  for(const a of sp.a||[]){const [d,me]=Array.isArray(a)?a:[a,1];arr+=`<path d="${d}" fill="none" stroke="${me?'#1f6fd6':'#fff'}" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round" marker-end="url(#${me?MB:MW})"/>`}
  const pal=['#d23c3c','#2f9e5b','#8a5bd6','#e08a1e','#3b3b3b'];let ci=0;
  /* places a label must leave free: vehicles, signs, texts, the triangle, the gantry */
  const busy=[],tags=[];
  for(const g of sp.sg||[]){const h=(g[3]||26)/2;busy.push([g[1]-h,g[2]-h,g[1]+h,g[2]+h+5])}
  for(const g of sp.m||[])if(g[0]==='sign'&&(k==='x'||k==='t'||k==='o')){const [x,y]=rot([40,(k==='o'?62:30)+6],K[g[1]]);busy.push([150+x-11,100+y-11,150+x+11,100+y+16])}
  for(const t of sp.tx||[]){const w=t[0].length*3.5;busy.push([t[1]-w,t[2]-11,t[1]+w,t[2]+3])}
  if(sp.tri)busy.push([sp.tri[0]-9,sp.tri[1]-9,sp.tri[0]+9,sp.tri[1]+7]);
  if(sp.debris)busy.push([sp.debris[0]-9,sp.debris[1]-3,sp.debris[0]+17,sp.debris[1]+20]);
  if(sp.mx)busy.push([76,0,sp.mx.length>3?250:224,36]);
  for(const v of sp.v||[]){
   const [type,dir,label,turn,op0]=v,op=op0||{},me=label==='me';
   const c=op.c||(me?'#1f6fd6':pal[ci++%5]);let x,y,r;
   if(dir==='A'){x=op.x;y=op.y;r=op.r||0}
   else{const kk=K[dir],d=dist(k,type,op),lx=12+(op.o||0);
    if(turn)arr+=`<g transform="translate(150 100) rotate(${kk*90})"><path d="${turnPath(k,turn,lx,d)}" fill="none" stroke="${me?'#1f6fd6':'#fff'}" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round" marker-end="url(#${me?MB:MW})"/></g>`;
    [x,y]=rot([lx,d],kk);x+=150;y+=100;r=kk*90}
   const body=veh(type,c,n,{...op,hz:op.hz||(me&&sp.hz),sim:parts},G);vv+=`<g transform="translate(${x} ${y}) rotate(${r})">${body}</g>`;
   if(parts)users.push({type,dir,label,turn,op,x,y,r,me,body,path:dir!=='A'?turnPath(k,op.go||turn||'s',12+(op.o||0),dist(k,type,op)):'',q:dir==='A'?0:K[dir],lx:12+(op.o||0),d:dist(k,type,op)});
   const e0=EXT[type]||EXT.car,hz1=op.hz||(me&&sp.hz),e=n&&FY[type]&&!op.dark?[17,e0[1]+48,e0[2]]:hz1?[14,e0[1]+5,e0[2]+5]:e0,q=((r%360)+360)%360,E=q===90?[-e[2],-e[0],e[1],e[0]]:q===180?[-e[0],-e[2],e[0],e[1]]:q===270?[-e[1],-e[0],e[2],e[0]]:q?[-e[1],-e[1],e[1],e[1]]:[-e[0],-e[1],e[0],e[2]];
   busy.push([x+E[0],y+E[1],x+E[2],y+E[3]]);
   const txt=me?you:label;if(txt)tags.push([x,y,txt,me,[q===90||q===270?Math.max(e[1],e[2]):e[0],-E[1],E[3]],busy.length-1]);
  }
  for(const [x,y,txt,me,e,own] of tags){const w=Math.max(18,8+txt.length*7.5);busy[own][4]=.35;const b=place(x,y,w,e,busy);busy[own][4]=1;busy.push(b.b);lab+=pill(b.x,b.y,txt,me)}
  for(const t of sp.tx||[])lab+=`<text x="${t[1]}" y="${t[2]}" font-size="12" font-weight="700" fill="#fff" stroke="#14233a" stroke-width="3" paint-order="stroke" text-anchor="middle" font-family="Arial">${t[0]}</text>`;
  let fx='';
  if(n)fx+=`<rect width="300" height="200" fill="#0b1836" opacity="${sp.rural?.54:.62}"/>`+(sp.rural?[]:[[40,40],[260,40],[40,160],[260,160]]).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="26" fill="url(#${FG})"/><circle cx="${x}" cy="${y}" r="2.6" fill="#fff4c2"/>`).join('');
  let after='';
  if(sp.hill)after=`<rect width="300" height="${sp.hill}" fill="#14233a" opacity=".7"/><path d="M0 ${sp.hill}H300" stroke="#fff" stroke-width="2.4" stroke-dasharray="3 5"/>`;
  if(sp.fx==='fog')after=`<rect width="300" height="200" fill="#eef2f5" opacity=".5"/><g fill="#fff" opacity=".55"><ellipse cx="60" cy="40" rx="90" ry="22"/><ellipse cx="240" cy="90" rx="100" ry="24"/><ellipse cx="90" cy="150" rx="110" ry="26"/><ellipse cx="250" cy="185" rx="80" ry="18"/></g>`;
  if(sp.fx==='rain')after=`<rect width="300" height="200" fill="#5b7088" opacity=".22"/><g fill="#d7ecfb" opacity=".45">${[[140,40,12,4],[160,130,16,5],[130,170,10,3],[155,80,9,3]].map(([x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`).join('')}</g><g stroke="#e3f1fb" stroke-width="1.4" stroke-linecap="round" opacity=".85">${Array.from({length:70},(_,i)=>{const x=(i*53)%300,y=(i*37)%200;return `<path d="M${x} ${y}l-4 11"/>`}).join('')}</g>`;
  if(sp.fx==='snow')after=`<rect width="300" height="200" fill="#fff" opacity=".28"/><g fill="#fff" opacity=".9"><path d="M0 64 Q75 58 150 64 T300 64 V67 H0Z"/><path d="M0 136 Q75 142 150 136 T300 136 V133 H0Z"/></g><g fill="#fff" stroke="#c9d6e2" stroke-width=".5">${Array.from({length:80},(_,i)=>`<circle cx="${(i*47)%300}" cy="${(i*29+i%7)%200}" r="${1.4+(i%3)*.7}"/>`).join('')}</g>`;
  if(sp.fx==='sun')after=`<rect width="300" height="200" fill="url(#${id}s)"/><circle cx="30" cy="30" r="22" fill="#ffe27a" opacity=".45"/><circle cx="30" cy="30" r="14" fill="#ffd23f"/><g stroke="#ffd23f" stroke-width="3" stroke-linecap="round">${[0,45,90,135,180,225,270,315].map(a=>`<path d="M30 6V0" transform="rotate(${a} 30 30)"/>`).join('')}</g>`;
  const defs=`<defs><marker id="${MB}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#1f6fd6"/></marker><marker id="${MW}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker>`+
   `<linearGradient id="${G}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff3b0" stop-opacity=".75"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></linearGradient>`+
   `<radialGradient id="${FG}"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>`+
   `<radialGradient id="${id}s" cx=".1" cy=".15" r=".9"><stop offset="0" stop-color="#fff7cc" stop-opacity=".75"/><stop offset=".5" stop-color="#fff7cc" stop-opacity=".15"/><stop offset="1" stop-color="#fff7cc" stop-opacity="0"/></radialGradient></defs>`;
  if(parts)return{defs,under:o+fx,arr,over:after+top,text:(sp.tx||[]).length?lab.slice(lab.indexOf('<text x=')):'',users,pill};
  return `<svg viewBox="0 0 300 200" direction="ltr" role="img" class="scene" xmlns="http://www.w3.org/2000/svg">${defs}${o}${fx}${arr}${vv}${after}${top}${lab}</svg>`;
 },{EXT,pill,bays});
})();

export { SCN };
