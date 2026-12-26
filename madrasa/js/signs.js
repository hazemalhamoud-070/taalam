/* Road School (مدرسة الطريق) — road-sign drawer; owner: ILLUSTRATIONS. See docs/ARCHITECTURE.md for ownership.
   All artwork is original, drawn from the shapes and colours described in the Dutch RVV 1990 (bijlage 1).
   Every sign is a self-contained <svg viewBox="0 0 100 100"> string: no ids, no gradients, no external refs,
   so the same sign can appear many times on a page and can be nested inside scenes (scenes.js). */

/* ---------- palette (RVV-like colours, tuned for screens) ---------- */
const C={red:'#c8102e',blue:'#0b4ea2',yel:'#f6c500',grn:'#00804a',blk:'#1d1d1f',wht:'#fff',edge:'#c3cad3',
 dash:'#22303f',dash2:'#33445a',pale:'#eef4fa',skin:'#f2c9a0',cop:'#1c2e4f',vest:'#d9f23a'};
const F='font-family="Arial,Helvetica,sans-serif" font-weight="700"';
const svg=inner=>`<svg viewBox="0 0 100 100" direction="ltr" role="img" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

/* ---------- pictograms (drawn in a 100x100 box, coloured by c) ---------- */
const P={
 /* car seen from behind (F1/F2/F3, C12) */
 carRear:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M9 2 Q10 0 13 0 H31 Q34 0 35 2 L40 13 H4 Z"/><rect x="0" y="12" width="44" height="15" rx="4"/><rect x="3" y="26" width="8" height="6" rx="1.5"/><rect x="33" y="26" width="8" height="6" rx="1.5"/><path d="M12 4 H32 L35 11 H9 Z" fill="#fff" opacity=".9"/></g>`,
 /* truck seen from behind (F3, C7) */
 truckRear:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><rect x="0" y="0" width="44" height="34" rx="3"/><rect x="2" y="34" width="10" height="7" rx="1.5"/><rect x="32" y="34" width="10" height="7" rx="1.5"/><path d="M22 3 V31" stroke="#fff" stroke-width="1.6" opacity=".8"/></g>`,
 /* side-view car silhouette (C12, G3, G5) */
 carSide:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M2 20 V13 Q2 10 6 10 L14 9 L22 2 Q24 0 27 0 H44 Q47 0 49 2 L56 9 L62 10 Q66 11 66 15 V20 Z"/><circle cx="15" cy="21" r="6.5"/><circle cx="53" cy="21" r="6.5"/></g>`,
 bike:(c,sw)=>`<g fill="none" stroke="${c||'#fff'}" stroke-width="${sw||4.5}" stroke-linecap="round" stroke-linejoin="round"><circle cx="29" cy="62" r="13"/><circle cx="71" cy="62" r="13"/><path d="M29 62 L42 40 H64 L71 62 M42 40 L52 62 L64 40 M52 62 H29"/><path d="M38 34 H48 M60 32 L64 40 M58 32 H67"/></g>`,
 moped:(c)=>`<g fill="${c}"><circle cx="28" cy="66" r="11" fill="none" stroke="${c}" stroke-width="4.5"/><circle cx="72" cy="66" r="11" fill="none" stroke="${c}" stroke-width="4.5"/><path d="M24 54 Q40 46 58 52 L66 40 H72 L70 48 L78 64 H64 Q54 58 44 64 H30 Z"/><rect x="34" y="44" width="16" height="5" rx="2"/></g>`,
 walker:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><circle cx="22" cy="7" r="6.5" fill="${c}" stroke="none"/><path d="M20 18 L16 44 L6 70 M16 44 L28 58 L30 72 M19 22 L6 36 M20 22 L32 34 L40 30"/></g>`,
 child:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="15" cy="6" r="5.5" fill="${c}" stroke="none"/><path d="M14 15 L12 34 L4 50 M12 34 L22 48 M14 18 L4 28 M14 18 L24 26"/></g>`,
 house:(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M0 18 L18 0 L36 18 H31 V38 H5 V18 Z"/><rect x="14" y="24" width="8" height="14" fill="#0000" stroke="none"/></g>`,
 arrow:(c,w)=>`<path d="M50 14 L74 42 H59 V86 H41 V42 H26 Z" fill="${c||'#fff'}"/>`
};

/* ---------- shape helpers (kept compatible with the old S API) ---------- */
const S={
 /* round sign: ring colour, field colour, inner pictogram. ring 'none' = filled disc (mandatory / C2). */
 circle:(ring,fill,inner)=>svg(ring==='none'
   ?`<circle cx="50" cy="50" r="48" fill="#fff" stroke="${C.edge}" stroke-width="1"/><circle cx="50" cy="50" r="45" fill="${fill}"/>${inner||''}`
   :`<circle cx="50" cy="50" r="48" fill="#fff" stroke="${C.edge}" stroke-width="1"/><circle cx="50" cy="50" r="40.5" fill="${fill}" stroke="${ring}" stroke-width="9"/>${inner||''}`),
 /* warning triangle (J-signs) */
 tri:(inner)=>svg(`<path d="M50 7 L95 87 H5 Z" fill="#fff" stroke="${C.edge}" stroke-width="15" stroke-linejoin="round"/><path d="M50 7 L95 87 H5 Z" fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="round"/><path d="M50 11 L91 84 H9 Z" fill="#fff" stroke="${C.red}" stroke-width="8" stroke-linejoin="round"/>${inner||''}`),
 /* B6 give way */
 inv:()=>svg(`<path d="M5 13 H95 L50 93 Z" fill="#fff" stroke="${C.edge}" stroke-width="15" stroke-linejoin="round"/><path d="M5 13 H95 L50 93 Z" fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="round"/><path d="M9 16 H91 L50 89 Z" fill="#fff" stroke="${C.red}" stroke-width="8" stroke-linejoin="round"/>`),
 /* B1 priority road (end = B2 with grey bars) */
 dia:(end)=>svg(`<rect x="17" y="17" width="66" height="66" rx="3" transform="rotate(45 50 50)" fill="#fff" stroke="${C.edge}" stroke-width="1.4"/><rect x="27" y="27" width="46" height="46" rx="1" transform="rotate(45 50 50)" fill="${C.yel}" stroke="${C.blk}" stroke-width="1.2"/>${end?`<g transform="rotate(45 50 50)" stroke="${C.blk}" stroke-width="3.2" opacity=".75"><path d="M30 60 L60 30 M36 66 L66 36 M42 72 L72 42 M28 52 L52 28 M48 76 L76 48"/></g>`:''}`),
 /* square / rectangle blue (or other) information sign */
 sq:(fill,inner)=>svg(`<rect x="3" y="3" width="94" height="94" rx="9" fill="#fff" stroke="${C.edge}" stroke-width="1"/><rect x="6" y="6" width="88" height="88" rx="7" fill="${fill}"/>${inner||''}`),
 /* plain light tile for non-sign pictures (dashboard, car parts …) */
 tile:(fill,inner)=>svg(`<rect x="2" y="2" width="96" height="96" rx="14" fill="${fill}"/>${inner||''}`),
 /* B7 stop */
 oct:()=>svg(`<path d="M30 2 H70 L98 30 V70 L70 98 H30 L2 70 V30 Z" fill="#fff" stroke="${C.edge}" stroke-width="1"/><path d="M31.5 6 H68.5 L94 31.5 V68.5 L68.5 94 H31.5 L6 68.5 V31.5 Z" fill="${C.red}"/><text x="50" y="60.5" text-anchor="middle" font-size="27" fill="#fff" ${F} letter-spacing="-.5">STOP</text>`),
 t:(txt,size,color,y,x)=>`<text x="${x||50}" y="${y||62}" text-anchor="middle" font-size="${size||34}" fill="${color||C.blk}" ${F}>${txt}</text>`,
 car:(x,c)=>P.carRear(x,40,.5,c),
 arrowUp:(c)=>P.arrow(c),
 bike:(c)=>P.bike(c),
 strip:s=>s.replace(/<\/?svg[^>]*>/g,''),
 /* main sign with a white onderbord (sub-plate) below */
 sub:(main,inner)=>svg(`<g transform="translate(20,0) scale(.6)">${S.strip(main)}</g><rect x="20" y="63" width="60" height="34" rx="4" fill="#fff" stroke="${C.blk}" stroke-width="1.6"/>${inner}`),
 /* Dutch licence plate (moped yellow, snorfiets blue) */
 plate:(bg,fg,txt)=>svg(`<rect x="3" y="30" width="94" height="40" rx="6" fill="${C.blk}"/><rect x="5" y="32" width="90" height="36" rx="5" fill="${bg}"/><rect x="5" y="32" width="13" height="36" rx="4" fill="#1f4fb4"/><g fill="#ffd94a">${[0,60,120,180,240,300].map(a=>`<circle cx="11.5" cy="43" r="1" transform="rotate(${a} 11.5 47)"/>`).join('')}</g><text x="11.5" y="62" text-anchor="middle" font-size="7.5" fill="#fff" ${F}>NL</text><text x="57" y="57.5" text-anchor="middle" font-size="16" fill="${fg}" ${F} letter-spacing=".5">${txt}</text>`),
 /* dashboard lamp: colour, ray paths, mirrored */
 lamp:(c,rays,flip)=>S.tile(C.dash,`<rect x="8" y="8" width="84" height="84" rx="10" fill="${C.dash2}"/><g transform="${flip?'translate(100 0) scale(-1 1)':''}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M44 30 C22 30 22 70 44 70 Q48 50 44 30 Z" fill="${c}" fill-opacity=".18"/>${rays}</g>`),
 /* side-view car for picture questions (66 x 28 at scale 1) */
 side:(x,y,c,s)=>`<g transform="translate(${x} ${y}) scale(${s||1})"><ellipse cx="33" cy="28" rx="34" ry="3" fill="#000" opacity=".12"/><path d="M0 22 V14 Q0 11 4 10.5 L12 9.5 L20 1.5 Q22 0 25 0 H43 Q46 0 48 2 L55 9.5 L62 10.5 Q66 11.5 66 15 V22 Q66 23 65 23 H1 Q0 23 0 22 Z" fill="${c}"/><path d="M22.5 3 H33 V10 H15.5 Z" fill="#cfe6f7"/><path d="M35 3 H44 Q45.5 3 46.5 4.5 L51.5 10 H35 Z" fill="#cfe6f7"/><path d="M2 15 H64" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/><rect x="61" y="12" width="5" height="3.5" rx="1.2" fill="#fff4c2"/><rect x="0" y="12" width="3.5" height="3.5" rx="1" fill="#e5484d"/><circle cx="14" cy="22" r="6.3" fill="#262b33"/><circle cx="14" cy="22" r="2.6" fill="#b9c2cc"/><circle cx="53" cy="22" r="6.3" fill="#262b33"/><circle cx="53" cy="22" r="2.6" fill="#b9c2cc"/></g>`
};

/* dashboard light rays */
const RAYH='<path d="M52 34 H76 M52 44 H76 M52 56 H76 M52 66 H76"/>';
const RAYL='<path d="M52 36 L74 44 M52 46 L74 54 M52 56 L74 64 M52 66 L74 74"/>';
const WAVE='<path d="M62 28 C55 38 69 48 62 58 C55 68 69 78 62 88" stroke-width="3.5"/>';

/* ---------- reusable inners ---------- */
const truckSide=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><rect x="0" y="0" width="40" height="24" rx="1.5"/><path d="M42 6 H54 L62 15 V24 H42 Z"/><circle cx="10" cy="26" r="5.5"/><circle cx="50" cy="26" r="5.5"/></g>`;
const tlBox=(r,y,g)=>`<rect x="47" y="70" width="6" height="26" fill="#56606b"/><rect x="33" y="8" width="34" height="66" rx="9" fill="#232a33"/>${[[22,r],[41,y],[60,g]].map(([cy,col])=>`<path d="M37 ${cy-11} H63 L60 ${cy-7} H40 Z" fill="#11161c"/><circle cx="50" cy="${cy}" r="8.5" fill="${col||'#3b444f'}"/>${col?`<circle cx="50" cy="${cy}" r="13" fill="${col}" opacity=".22"/><circle cx="47" cy="${cy-3}" r="2.2" fill="#fff" opacity=".55"/>`:''}`).join('')}`;
const officer=(arms)=>`<ellipse cx="50" cy="94" rx="22" ry="3.5" fill="#000" opacity=".12"/><path d="M41 66 L39 92 H47 L50 70 L53 92 H61 L59 66 Z" fill="${C.cop}"/><rect x="37" y="34" width="26" height="36" rx="7" fill="${C.cop}"/><path d="M38 44 H62 V60 H38 Z" fill="${C.vest}"/><path d="M38 49 H62 M38 55 H62" stroke="#c9ced6" stroke-width="2.4"/>${arms}<circle cx="50" cy="24" r="8.5" fill="${C.skin}"/><path d="M40.5 19 Q50 9 59.5 19 Z" fill="#fff"/><rect x="39.5" y="18" width="21" height="4.5" rx="1.5" fill="${C.cop}"/><path d="M47 13.5 h6 v3 h-6 z" fill="${C.yel}"/>`;

const SIGNS={
 /* --- B: priority --- */
 B6:S.inv(),
 STOP:S.oct(),
 B1:S.dia(), B2:S.dia(1),
 B3:S.tri(`<path d="M50 36 V80" stroke="${C.blk}" stroke-width="9"/><path d="M33 56 H67" stroke="${C.blk}" stroke-width="4.5"/>`),
 B4:S.tri(`<path d="M50 36 V80" stroke="${C.blk}" stroke-width="9"/><path d="M50 58 H68" stroke="${C.blk}" stroke-width="4.5"/>`),
 /* --- A: speed --- */
 A50:S.circle(C.red,'#fff',S.t('50',38,C.blk,64)),
 A30:S.circle(C.red,'#fff',S.t('30',38,C.blk,64)),
 A80:S.circle(C.red,'#fff',S.t('80',38,C.blk,64)),
 A100:S.circle(C.red,'#fff',S.t('100',30,C.blk,61)),
 A130:S.circle(C.red,'#fff',S.t('130',30,C.blk,61)),
 A_END50:S.circle('none','#fff',`<circle cx="50" cy="50" r="45" fill="#fff" stroke="${C.blk}" stroke-width="1.5"/>`+S.t('50',38,'#8a9099',64)+`<g stroke="${C.blk}" stroke-width="2.4"><path d="M24 80 L80 24 M20 74 L74 20 M28 86 L86 28"/></g>`),
 /* --- C: closed / no entry --- */
 C1:S.circle(C.red,'#fff'),
 C2:S.circle('none',C.red,`<rect x="17" y="41" width="66" height="18" rx="2" fill="#fff"/>`),
 C7:S.circle(C.red,'#fff',truckSide(19,36,.97,C.blk)),
 C12:S.circle(C.red,'#fff',P.carSide(27,26,.7,C.blk)+`<g transform="translate(26 40) scale(.48)">${P.moped(C.blk)}</g>`),
 /* --- D: mandatory direction --- */
 D1:S.circle('none',C.blue,`<g fill="none" stroke="#fff" stroke-width="8" stroke-linecap="butt">${[0,120,240].map(a=>`<g transform="rotate(${a} 50 50)"><path d="M50 22 A28 28 0 0 1 74.2 36"/><path d="M80 30 L77.5 45 L64 38 Z" fill="#fff" stroke="none"/></g>`).join('')}</g>`),
 D2:S.circle('none',C.blue,`<g transform="rotate(45 50 50)">${P.arrow('#fff')}</g>`),
 D4:S.circle('none',C.blue,P.arrow('#fff')),
 /* --- E: parking --- */
 E1:S.circle(C.red,C.blue,`<path d="M21 21 L79 79" stroke="${C.red}" stroke-width="9"/>`),
 E2:S.circle(C.red,C.blue,`<path d="M21 21 L79 79 M79 21 L21 79" stroke="${C.red}" stroke-width="9"/>`),
 P:S.sq(C.blue,S.t('P',66,'#fff',75)),
 /* --- F: overtaking / passing --- */
 F1:S.circle(C.red,'#fff',P.carRear(17,38,.6,C.red)+P.carRear(56,38,.6,C.blk)),
 F2:S.circle('none','#fff',`<circle cx="50" cy="50" r="45" fill="#fff" stroke="${C.blk}" stroke-width="1.5"/>`+P.carRear(17,38,.6,'#9aa1aa')+P.carRear(56,38,.6,'#9aa1aa')+`<g stroke="${C.blk}" stroke-width="2.4"><path d="M24 80 L80 24 M20 74 L74 20 M28 86 L86 28"/></g>`),
 F3:S.circle(C.red,'#fff',P.truckRear(15,32,.66,C.red)+P.carRear(56,40,.58,C.blk)),
 F5:S.circle(C.red,'#fff',`<path d="M36 80 V36" stroke="${C.red}" stroke-width="7"/><path d="M26 40 L36 22 L46 40 Z" fill="${C.red}"/><path d="M64 20 V64" stroke="${C.blk}" stroke-width="7"/><path d="M54 60 L64 78 L74 60 Z" fill="${C.blk}"/>`),
 F6:S.sq(C.blue,`<path d="M37 82 V36" stroke="#fff" stroke-width="8"/><path d="M26 40 L37 20 L48 40 Z" fill="#fff"/><path d="M64 20 V62" stroke="${C.red}" stroke-width="7"/><path d="M55 58 L64 76 L73 58 Z" fill="${C.red}"/>`),
 /* --- G: road categories --- */
 MOTORWAY:S.sq(C.blue,`<rect x="12" y="24" width="76" height="9" rx="1" fill="#fff"/><path d="M16 33 V40 M84 33 V40" stroke="#fff" stroke-width="4"/><path d="M12 90 H45 L47.5 41 H39 Z M55 90 H88 L61 41 H52.5 Z" fill="#fff"/><path d="M33 86 L36 72 M38.5 62 L40 54 M67 86 L64 72 M61.5 62 L60 54" stroke="${C.blue}" stroke-width="2.4"/>`),
 AUTOWEG:S.sq(C.blue,`<g transform="translate(16 30)"><path d="M6 22 V16 Q6 12 11 11 L18 2 Q19.5 0 23 0 H45 Q48.5 0 50 2 L57 11 Q62 12 62 16 V22 Z" fill="#fff"/><rect x="4" y="21" width="60" height="16" rx="4" fill="#fff"/><path d="M21 4 H47 L53 11 H15 Z" fill="${C.blue}"/><circle cx="14" cy="29" r="4.5" fill="${C.blue}"/><circle cx="54" cy="29" r="4.5" fill="${C.blue}"/><rect x="8" y="36" width="12" height="9" rx="2" fill="#fff"/><rect x="48" y="36" width="12" height="9" rx="2" fill="#fff"/></g>`),
 WOONERF:svg(`<rect x="2" y="12" width="96" height="76" rx="8" fill="#fff" stroke="${C.edge}" stroke-width="1"/><rect x="5" y="15" width="90" height="70" rx="6" fill="${C.blue}"/><path d="M8 78 H92" stroke="#fff" stroke-width="2"/>${P.house(10,30,1.05,'#fff')}${P.walker(46,30,.6,'#fff')}${P.child(62,46,.6,'#fff')}<circle cx="82" cy="73" r="4" fill="#fff"/>${P.carSide(64,62,.32,'#fff')}`),
 G7:S.circle('none',C.blue,P.walker(36,16,.92,'#fff')),
 G11:S.circle('none',C.blue,`<g transform="translate(0 -4)">${P.bike('#fff')}</g>`),
 G12a:S.circle('none',C.blue,`<g transform="translate(16 6) scale(.68)">${P.bike('#fff')}</g><g transform="translate(18 40) scale(.64)">${P.moped('#fff')}</g>`),
 G13:svg(`<rect x="2" y="26" width="96" height="48" rx="7" fill="#fff" stroke="${C.edge}" stroke-width="1"/><rect x="5" y="29" width="90" height="42" rx="5" fill="${C.blue}"/><text x="50" y="57" text-anchor="middle" font-size="19" fill="#fff" ${F}>fietspad</text>`),
 BUSBAAN:svg(`<rect x="2" y="16" width="96" height="68" rx="8" fill="#fff" stroke="${C.edge}" stroke-width="1"/><rect x="5" y="19" width="90" height="62" rx="6" fill="${C.blue}"/><text x="50" y="59" text-anchor="middle" font-size="30" fill="#fff" ${F}>BUS</text><path d="M14 70 H86" stroke="#fff" stroke-width="2.5"/>`),
 /* --- H: built-up area --- */
 H1:svg(`<rect x="2" y="22" width="96" height="56" rx="7" fill="#fff" stroke="${C.edge}" stroke-width="1"/><rect x="5" y="25" width="90" height="50" rx="5" fill="${C.blue}"/><rect x="9" y="29" width="82" height="42" rx="3" fill="none" stroke="#fff" stroke-width="2"/><text x="50" y="50" text-anchor="middle" font-size="15" fill="#fff" ${F}>Dorpstad</text><text x="50" y="64" text-anchor="middle" font-size="8" fill="#fff" font-family="Arial">Gemeente Polder</text>`),
 H2:svg(`<rect x="2" y="22" width="96" height="56" rx="7" fill="#fff" stroke="${C.edge}" stroke-width="1"/><rect x="5" y="25" width="90" height="50" rx="5" fill="${C.blue}"/><rect x="9" y="29" width="82" height="42" rx="3" fill="none" stroke="#fff" stroke-width="2"/><text x="50" y="55" text-anchor="middle" font-size="15" fill="#fff" ${F}>Dorpstad</text><path d="M12 70 L88 30" stroke="${C.red}" stroke-width="6"/>`),
 /* --- J: warnings --- */
 J_SIG:S.tri(`<rect x="41" y="36" width="18" height="44" rx="5" fill="${C.blk}"/><circle cx="50" cy="46" r="5" fill="#e5383b"/><circle cx="50" cy="58" r="5" fill="#f6b400"/><circle cx="50" cy="70" r="5" fill="#2bb14c"/>`),
 J_KIDS:S.tri(P.child(28,40,.72,C.blk)+P.child(48,36,.82,C.blk)),
 J_ZEBRA:S.tri(`${P.walker(37,34,.5,C.blk)}<g fill="${C.blk}"><rect x="24" y="75" width="7" height="5"/><rect x="35" y="75" width="7" height="5"/><rect x="46" y="75" width="7" height="5"/><rect x="57" y="75" width="7" height="5"/><rect x="68" y="75" width="7" height="5"/></g>`),
 HILL:S.tri(`<path d="M20 79 H80 V47 Z" fill="${C.blk}"/><text x="56" y="76" text-anchor="middle" font-size="11" fill="#fff" ${F}>12%</text>`),
 J_ROUND:S.tri(`<g fill="none" stroke="${C.blk}" stroke-width="5">${[0,120,240].map(a=>`<g transform="rotate(${a} 50 60)"><path d="M50 46 A14 14 0 0 1 62.1 53"/><path d="M66 49 L64.5 58 L57 54 Z" fill="${C.blk}" stroke="none"/></g>`).join('')}</g>`),
 J_BIKES:S.tri(`<g transform="translate(22 30) scale(.56)">${P.bike(C.blk,6)}</g>`),
 J_WORK:S.tri(`<circle cx="44" cy="40" r="5" fill="${C.blk}"/><path d="M44 46 L40 62 L32 78 M40 62 L50 78 M42 50 L56 58" stroke="${C.blk}" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M56 58 L70 72" stroke="${C.blk}" stroke-width="3"/><path d="M60 80 Q70 64 80 80 Z" fill="${C.blk}"/>`),
 J_SLIP:S.tri(P.carRear(36,40,.6,C.blk)+`<path d="M34 82 Q42 70 38 64 M64 82 Q58 70 62 64" stroke="${C.blk}" stroke-width="3" fill="none"/>`),
 J_TRAM:S.tri(`<rect x="34" y="40" width="32" height="34" rx="6" fill="${C.blk}"/><rect x="38" y="45" width="24" height="10" rx="2" fill="#fff"/><path d="M44 34 L50 40 L56 34" stroke="${C.blk}" stroke-width="3" fill="none"/><path d="M38 78 H62" stroke="${C.blk}" stroke-width="3"/>`),
 J_BUMP:S.tri(`<path d="M20 79 H34 Q50 54 66 79 H80" fill="none" stroke="${C.blk}" stroke-width="6" stroke-linejoin="round"/>`),
 /* --- L: information --- */
 L_ZEBRA:S.sq(C.blue,`<path d="M50 12 L88 82 H12 Z" fill="#fff"/><g fill="${C.blk}"><rect x="24" y="72" width="8" height="6"/><rect x="36" y="72" width="8" height="6"/><rect x="48" y="72" width="8" height="6"/><rect x="60" y="72" width="8" height="6"/></g>${P.walker(38,30,.52,C.blk)}`),
 L_DEADEND:S.sq(C.blue,`<rect x="40" y="38" width="20" height="50" fill="#fff"/><rect x="24" y="18" width="52" height="20" fill="${C.red}"/>`),
 ONEWAY:svg(`<rect x="12" y="2" width="76" height="96" rx="8" fill="#fff" stroke="${C.edge}" stroke-width="1"/><rect x="15" y="5" width="70" height="90" rx="6" fill="${C.blue}"/>${P.arrow('#fff')}`),
 ONEWAY_L:svg(`<rect x="2" y="12" width="96" height="76" rx="8" fill="#fff" stroke="${C.edge}" stroke-width="1"/><rect x="5" y="15" width="90" height="70" rx="6" fill="${C.blue}"/><g transform="rotate(-90 50 50)">${P.arrow('#fff')}</g>`),
 TUNNEL:S.sq(C.blue,`<path d="M16 84 V54 A34 34 0 0 1 84 54 V84 H70 V56 A20 20 0 0 0 30 56 V84 Z" fill="#fff"/><path d="M38 84 L46 62 M62 84 L54 62" stroke="#fff" stroke-width="3"/>`),
 DOORGAAND:S.sq(C.blue,`<text x="50" y="28" text-anchor="middle" font-size="13" fill="#fff" ${F}>Doorgaand</text><text x="50" y="44" text-anchor="middle" font-size="13" fill="#fff" ${F}>verkeer</text><path d="M50 52 L66 70 H57 V88 H43 V70 H34 Z" fill="#fff"/>`),
 UROUTE:S.sq(C.yel,`<rect x="12" y="12" width="76" height="76" rx="4" fill="none" stroke="${C.blk}" stroke-width="2.5"/>`+S.t('U',52,C.blk,68)+S.t('1',16,C.blk,84)),
 HECTO:S.tile('#dff1e6',`<rect x="30" y="10" width="40" height="84" rx="4" fill="${C.grn}"/><rect x="30" y="10" width="40" height="8" rx="3" fill="#0b5a35"/><text x="50" y="38" text-anchor="middle" font-size="14" fill="#fff" ${F}>A16</text><path d="M36 46 H64" stroke="#fff" stroke-width="1.5"/><text x="50" y="64" text-anchor="middle" font-size="15" fill="#fff" ${F}>12,3</text><rect x="38" y="72" width="24" height="12" rx="2" fill="#fff"/><text x="50" y="81.5" text-anchor="middle" font-size="9" fill="${C.grn}" ${F}>Re</text>`),
 /* --- matrix signs (motorway) --- */
 MATRIX_X:S.tile('#2a2f36',`<rect x="10" y="10" width="80" height="80" rx="6" fill="#0d1014"/><path d="M30 30 L70 70 M70 30 L30 70" stroke="#ff3b30" stroke-width="9" stroke-linecap="round"/>`),
 MATRIX_ARR:S.tile('#2a2f36',`<rect x="10" y="10" width="80" height="80" rx="6" fill="#0d1014"/><path d="M38 28 L66 66 M50 68 H67 V51" stroke="#3ddc63" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
 MATRIX_100:S.tile('#2a2f36',`<rect x="10" y="10" width="80" height="80" rx="6" fill="#0d1014"/><circle cx="50" cy="50" r="31" fill="none" stroke="#ff3b30" stroke-width="6"/>`+S.t('100',24,'#fff',59)),
 MATRIX_END:S.tile('#2a2f36',`<rect x="10" y="10" width="80" height="80" rx="6" fill="#0d1014"/><path d="M26 74 L74 26" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M34 74 L74 34 M26 66 L66 26" stroke="#fff" stroke-width="2" opacity=".6"/>`),
 VOLGEN:S.tile('#2a2f36',`<rect x="8" y="30" width="84" height="40" rx="5" fill="#0d1014"/>`+S.t('VOLGEN',18,'#ffb000',57)),
 /* --- traffic lights / police --- */
 TL_OFF:S.tile(C.pale,tlBox(0,'#ffb000',0)),
 TL_RED:S.tile(C.pale,tlBox('#ff3b30',0,0)),
 TL_GREEN:S.tile(C.pale,tlBox(0,0,'#22c55e')),
 COP_UP:S.tile(C.pale,officer(`<path d="M60 40 L66 22 L64 6" stroke="${C.cop}" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="64" cy="6" r="3.8" fill="#fff"/><path d="M40 40 L36 58 L38 66" stroke="${C.cop}" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="38" cy="67" r="3.6" fill="#fff"/>`)),
 COP_WIDE:S.tile(C.pale,officer(`<path d="M38 41 H10 M62 41 H90" stroke="${C.cop}" stroke-width="7" stroke-linecap="round"/><circle cx="8" cy="41" r="3.8" fill="#fff"/><circle cx="92" cy="41" r="3.8" fill="#fff"/>`)),
 /* the same officer seen from behind, and from his left side (one arm points at you, the other away) */
 COP_BACK:S.tile(C.pale,`<ellipse cx="50" cy="94" rx="22" ry="3.5" fill="#000" opacity=".12"/><path d="M38 41 H10 M62 41 H90" stroke="${C.cop}" stroke-width="7" stroke-linecap="round"/><circle cx="8" cy="41" r="3.8" fill="#fff"/><circle cx="92" cy="41" r="3.8" fill="#fff"/><path d="M41 66 L39 92 H47 L50 70 L53 92 H61 L59 66 Z" fill="${C.cop}"/><rect x="37" y="34" width="26" height="36" rx="7" fill="${C.cop}"/><path d="M38 40 H62 V60 H38 Z" fill="${C.vest}"/><path d="M38 45 H62 M38 56 H62" stroke="#c9ced6" stroke-width="2.4"/><text x="50" y="53.6" text-anchor="middle" font-size="6.4" fill="${C.cop}" ${F}>POLITIE</text><rect x="46.5" y="29" width="7" height="7" fill="${C.skin}"/><circle cx="50" cy="24" r="8.5" fill="#5b3a24"/><path d="M41.6 25.5h-1.4M58.4 25.5h1.4" stroke="${C.skin}" stroke-width="3" stroke-linecap="round"/><path d="M40.5 19 Q50 8 59.5 19 Z" fill="#fff"/><rect x="40" y="18" width="20" height="4.5" rx="1.5" fill="${C.cop}"/>`),
 COP_SIDE:S.tile(C.pale,`<ellipse cx="50" cy="94" rx="18" ry="3.5" fill="#000" opacity=".12"/><path d="M44 66 L43 92 H37.5 V95 H50 L51 70 L52 95 H57 L57 66 Z" fill="${C.cop}"/><rect x="41" y="34" width="18" height="36" rx="7" fill="${C.cop}"/><path d="M41 44 H59 V60 H41 Z" fill="${C.vest}"/><path d="M41 49 H59 M41 55 H59" stroke="#c9ced6" stroke-width="2.4"/><circle cx="50" cy="24" r="8.5" fill="${C.skin}"/><path d="M50 15.5 A8.5 8.5 0 0 1 54 31.5 Q50 27 51 20 Z" fill="#5b3a24"/><path d="M42 23.5 L38.8 27 L42 28 Z" fill="${C.skin}"/><circle cx="44.6" cy="23.6" r="1.1" fill="#1d1d1f"/><path d="M41 19 Q49 9 59 18 Z" fill="#fff"/><path d="M36 21.5 Q39 18.4 42 18 H59 V22 H42 Z" fill="${C.cop}"/><circle cx="50" cy="42" r="8" fill="#0f1d35"/><circle cx="50" cy="42" r="6.2" fill="${C.cop}"/><circle cx="50" cy="42" r="4.8" fill="#fff"/><path d="M47.6 40.4v3M50 39.6v3.6M52.4 40.4v3" stroke="#b9c2cc" stroke-width="1"/>`),
 /* --- dashboard lamps --- */
 HIGH:S.lamp('#4d8dff',RAYH),
 LOW:S.lamp('#34d058',RAYL),
 FOGF:S.lamp('#34d058',RAYL+WAVE),
 FOGR:S.lamp('#ffa21f',RAYH+WAVE,1),
 CITY:S.tile(C.dash,`<rect x="8" y="8" width="84" height="84" rx="10" fill="${C.dash2}"/><g stroke="#34d058" stroke-width="4.5" fill="none" stroke-linecap="round"><path d="M42 36 C30 36 30 64 42 64 Q45 50 42 36 Z M58 36 C70 36 70 64 58 64 Q55 50 58 36 Z" fill="#34d058" fill-opacity=".18"/><path d="M26 41 H17 M26 50 H17 M26 59 H17 M74 41 H83 M74 50 H83 M74 59 H83"/></g>`),
 ABS:S.tile(C.dash,`<rect x="8" y="8" width="84" height="84" rx="10" fill="${C.dash2}"/><circle cx="50" cy="50" r="24" fill="none" stroke="#ffb000" stroke-width="4.5"/><path d="M20 34 Q12 50 20 66 M80 34 Q88 50 80 66" stroke="#ffb000" stroke-width="4.5" fill="none" stroke-linecap="round"/>`+S.t('ABS',17,'#ffb000',56)),
 STARTSTOP:S.tile(C.dash,`<rect x="8" y="8" width="84" height="84" rx="10" fill="${C.dash2}"/><path d="M71 38 A24 24 0 1 1 63 29" fill="none" stroke="#34d058" stroke-width="4.5" stroke-linecap="round"/><path d="M58 22 L70 27 L62 37 Z" fill="#34d058"/>`+S.t('A',26,'#34d058',60)),
 /* --- vehicle, equipment and situation pictures --- */
 /* TYRE16 (with the legal measure) is for lessons and after the answer; TYRE while asking */
 TYRE:S.tile(C.pale,`<circle cx="50" cy="50" r="40" fill="#2b2f36"/><circle cx="50" cy="50" r="40" fill="none" stroke="#454b55" stroke-width="7" stroke-dasharray="5 4"/><circle cx="50" cy="50" r="22" fill="#c3cad3"/><circle cx="50" cy="50" r="7" fill="#8b949e"/>${[0,72,144,216,288].map(a=>`<circle cx="50" cy="36" r="3" fill="#8b949e" transform="rotate(${a} 50 50)"/>`).join('')}`),
 FIRSTAID:S.tile('#e3f4ea',`<rect x="38" y="16" width="24" height="12" rx="5" fill="none" stroke="#0b5a35" stroke-width="5"/><rect x="12" y="26" width="76" height="60" rx="10" fill="${C.grn}"/><path d="M43 38 H57 V49 H68 V63 H57 V74 H43 V63 H32 V49 H43 Z" fill="#fff"/>`),
 BROM:S.plate(C.yel,C.blk,'DX-12-K'),
 SNOR:S.plate('#3f7fd6','#fff','DX-12-K'),
 PLATE:S.tile(C.pale,`<rect x="10" y="20" width="80" height="58" rx="10" fill="#2c6fd6"/><rect x="18" y="58" width="64" height="16" rx="3" fill="#fff" opacity=".2"/><rect x="16" y="42" width="68" height="20" rx="3" fill="${C.yel}" stroke="${C.blk}" stroke-width="1.5"/><text x="52" y="57" text-anchor="middle" font-size="12" fill="${C.blk}" ${F}>12-AB-3</text><rect x="44" y="30" width="12" height="6" rx="2" fill="#fff6b0"/><path d="M44 36 L34 44 M56 36 L66 44 M50 36 V42" stroke="#fff6b0" stroke-width="2" opacity=".9"/><rect x="12" y="26" width="10" height="8" rx="2" fill="#e5484d"/><rect x="78" y="26" width="10" height="8" rx="2" fill="#e5484d"/>`),
 SNOWCAR:S.tile('#e6f0f9',`<path d="M10 84 H90" stroke="#c7d6e5" stroke-width="3"/>`+S.side(17,57,'#2f6fd0',1)+`<path d="M18 68 Q16 60 22 58 L30 57 L37 49 Q40 45 46 45 H62 Q66 46 68 50 L74 58 Q83 58 83 66 Q70 62 52 63 Q34 62 18 68 Z" fill="#fff" stroke="#d3e0ec"/><g fill="#fff">${[[20,20],[40,12],[64,24],[84,14],[30,36],[76,38],[52,32]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.4"/>`).join('')}</g>`),
 CARAVAN:S.tile(C.pale,`<path d="M4 82 H96" stroke="#c3cad3" stroke-width="2.5"/>`+S.side(3,55,'#2f6fd0',.6)+`<path d="M42 68 H52" stroke="#3c4450" stroke-width="2.5"/><rect x="50" y="40" width="44" height="32" rx="8" fill="#fff" stroke="#8b949e" stroke-width="1.6"/><path d="M50 60 H94" stroke="#e5484d" stroke-width="2"/><rect x="57" y="46" width="13" height="9" rx="2" fill="#cfe6f7"/><rect x="76" y="46" width="11" height="20" rx="2" fill="#e8edf2" stroke="#8b949e"/><circle cx="70" cy="74" r="5" fill="#262b33"/><circle cx="70" cy="74" r="2" fill="#b9c2cc"/>`),
 TRAILER:S.tile(C.pale,`<path d="M4 82 H96" stroke="#c3cad3" stroke-width="2.5"/>`+S.side(3,53,'#2f6fd0',.66)+`<path d="M46 67 H58" stroke="#3c4450" stroke-width="2.5"/><rect x="56" y="54" width="38" height="16" rx="2" fill="#9aa4af" stroke="#5f6873"/><path d="M60 54 V48 H90 V54" fill="none" stroke="#5f6873" stroke-width="2"/><circle cx="75" cy="73" r="5" fill="#262b33"/><circle cx="75" cy="73" r="2" fill="#b9c2cc"/><rect x="90" y="58" width="4" height="4" fill="#e5484d"/>`),
 ROOFBIKE:S.tile(C.pale,`<path d="M4 88 H96" stroke="#c3cad3" stroke-width="2.5"/>`+S.side(14,62,'#2f6fd0',1)+`<path d="M30 61 H66" stroke="#3c4450" stroke-width="2.5"/><g transform="translate(24 28) scale(.5)">${P.bike('#3c4450',6)}</g><path d="M90 14 V84 M86 19 L90 12 L94 19 M86 79 L90 86 L94 79" stroke="${C.red}" stroke-width="2.5" fill="none"/>`),
 BUSSIDE:S.tile(C.pale,`<path d="M4 82 H96" stroke="#c3cad3" stroke-width="2.5"/><rect x="6" y="28" width="88" height="44" rx="7" fill="#e8a23a"/><rect x="6" y="62" width="88" height="6" fill="#c9832a"/>${[13,29,45,61].map(x=>`<rect x="${x}" y="34" width="13" height="14" rx="2" fill="#cfe6f7"/>`).join('')}<rect x="77" y="34" width="11" height="30" rx="2" fill="#cfe6f7" stroke="#c9832a"/><rect x="80" y="20" width="12" height="7" rx="2" fill="#ffb000"/><circle cx="24" cy="72" r="6.5" fill="#262b33"/><circle cx="24" cy="72" r="2.5" fill="#b9c2cc"/><circle cx="74" cy="72" r="6.5" fill="#262b33"/><circle cx="74" cy="72" r="2.5" fill="#b9c2cc"/><text x="40" y="60" text-anchor="middle" font-size="10" fill="#fff" ${F}>16</text>`),
 HEADSET:S.tile(C.pale,`<path d="M26 58 V48 A24 24 0 0 1 74 48 V58" stroke="#2b2f36" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="18" y="50" width="16" height="26" rx="7" fill="${C.blue}"/><rect x="66" y="50" width="16" height="26" rx="7" fill="${C.blue}"/><path d="M74 74 Q70 88 52 88" stroke="#2b2f36" stroke-width="3" fill="none"/><circle cx="50" cy="88" r="3.5" fill="#2b2f36"/>`),
 CHILDSEAT:S.tile(C.pale,`<path d="M28 18 Q22 50 28 76 H72 Q78 68 66 63 H46 Q41 42 46 20 Q38 12 28 18 Z" fill="${C.red}"/><path d="M30 76 H72 L76 84 H26 Z" fill="#9b1024"/><circle cx="56" cy="34" r="8" fill="${C.skin}"/><path d="M50 42 Q56 40 62 44 L60 60 H48 Z" fill="#ffd166"/><path d="M38 28 L64 64 M64 44 L46 62" stroke="#2b2f36" stroke-width="3"/>`),
 /* front seat seen from the side, dashboard on the left; the baby looks backwards */
 BABYSEAT:S.tile(C.pale,`<path d="M4 6 L26 44" stroke="#9cc3e0" stroke-width="4" stroke-linecap="round"/><path d="M2 46 H20 Q26 46 26 52 V62 Q26 66 21 66 H2 Z" fill="#4b5563"/><path d="M78 16 Q86 14 88 22 L92 70 Q92 76 84 76 H78 Q74 76 74 70 Z" fill="#8b949e"/><path d="M38 72 H88 Q93 72 93 78 V84 Q93 88 88 88 H42 Q35 88 35 80 Z" fill="#a9b1bb"/><path d="M34 26 Q28 28 31 38 L40 64 Q43 72 52 72 H68 Q75 72 74 64 L72 58 H58 Q53 58 51 52 L43 30 Q40 24 34 26 Z" fill="${C.red}"/><path d="M36 60 Q44 26 58 28" stroke="#3c4450" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M48 44 Q53 40 58 46 L62 55 L74 52" stroke="#ffd166" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="35" r="7.4" fill="${C.skin}"/><circle cx="53.4" cy="34" r="1" fill="#1d1d1f"/><path d="M44 31 Q48 25 54 29" stroke="#5b3a24" stroke-width="2.4" fill="none" stroke-linecap="round"/>`),
 RUTS:S.tile('#6b7480',`<path d="M8 2 V98 M92 2 V98" stroke="#fff" stroke-width="2.5"/><path d="M50 6 V20 M50 34 V48 M50 62 V76 M50 90 V98" stroke="#fff" stroke-width="2.5"/><path d="M28 4 C32 38 24 62 30 96 M72 4 C68 38 76 62 70 96" stroke="#7fb8e6" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M28 4 C32 38 24 62 30 96 M72 4 C68 38 76 62 70 96" stroke="#d6ecfb" stroke-width="2.5" fill="none" stroke-dasharray="6 10" stroke-linecap="round"/>`),
 /* RUTS_DRY: without the water, while the question asks about it */
 RUTS_DRY:S.tile('#6b7480',`<path d="M8 2 V98 M92 2 V98" stroke="#fff" stroke-width="2.5"/><path d="M50 6 V20 M50 34 V48 M50 62 V76 M50 90 V98" stroke="#fff" stroke-width="2.5"/><path d="M28 4 C32 38 24 62 30 96 M72 4 C68 38 76 62 70 96" stroke="#565e69" stroke-width="10" fill="none" stroke-linecap="round"/>`),
 AGE75:S.tile(C.pale,`<rect x="10" y="24" width="80" height="52" rx="7" fill="#f5d4df" stroke="#b9476a" stroke-width="1.6"/><rect x="10" y="24" width="80" height="11" rx="5" fill="#d9849f"/><text x="50" y="33" text-anchor="middle" font-size="7" fill="#fff" ${F}>RIJBEWIJS</text><circle cx="30" cy="54" r="11" fill="#b9476a" opacity=".45"/><path d="M20 70 Q30 60 40 70" fill="#b9476a" opacity=".45"/><path d="M48 46 H70 M48 54 H62" stroke="#b9476a" stroke-width="2.4" opacity=".6"/><rect x="62" y="56" width="22" height="16" rx="3" fill="#fff"/><text x="73" y="68.5" text-anchor="middle" font-size="12" fill="#b9476a" ${F}>75</text>`),
 ZIGZAG:S.tile('#6b7480',`<path d="M18 2 V98" stroke="#fff" stroke-width="2.5"/><path d="M70 6 L86 18 L70 30 L86 42 L70 54 L86 66 L70 78 L86 90" stroke="${C.yel}" stroke-width="4" fill="none" stroke-linejoin="round"/>`),
 E2_TRUCK:'', P_CARAVAN:''
};
SIGNS.TYRE16=SIGNS.TYRE.replace('</svg>',`<rect x="52" y="4" width="44" height="18" rx="4" fill="#fff" stroke="#c3cad3"/><text x="74" y="17" text-anchor="middle" font-size="11" fill="${C.blk}" ${F}>1,6 mm</text></svg>`);
/* two signs side by side, for "which sign …?" */
SIGNS.PAIR_ONEWAY=svg(`<g transform="translate(0 24) scale(.48)">${S.strip(SIGNS.ONEWAY)}</g><g transform="translate(52 24) scale(.48)">${S.strip(SIGNS.D4)}</g>`);
SIGNS.E2_TRUCK=S.sub(SIGNS.E2,truckSide(27,70,.66,C.blk));
SIGNS.P_CARAVAN=S.sub(SIGNS.P,`<rect x="34" y="70" width="28" height="17" rx="5" fill="${C.blk}"/><path d="M62 82 H70" stroke="${C.blk}" stroke-width="2.4"/><circle cx="47" cy="89" r="3.2" fill="${C.blk}"/>`);
/* RVV code aliases */
SIGNS.B7=SIGNS.STOP; SIGNS.A1=SIGNS.A50; SIGNS.G1=SIGNS.MOTORWAY; SIGNS.G3=SIGNS.AUTOWEG; SIGNS.G5=SIGNS.WOONERF;

/* Names for the gallery and for alt text (Dutch term + RVV code where it applies). */
const SIGN_INFO={
 B1:'B1 voorrangsweg',B2:'B2 einde voorrangsweg',B3:'B3 voorrangskruispunt',B4:'B4 voorrang zijweg',B6:'B6 voorrang verlenen',STOP:'B7 stop, voorrang verlenen',
 A50:'A1 maximumsnelheid 50',A30:'A1 maximumsnelheid 30',A80:'A1 maximumsnelheid 80',A100:'A1 maximumsnelheid 100',A130:'A1 maximumsnelheid 130',A_END50:'A2 einde maximumsnelheid',
 C1:'C1 gesloten in beide richtingen',C2:'C2 inrijverbod',C7:'C7 gesloten voor vrachtauto’s',C12:'C12 gesloten voor motorvoertuigen',
 D1:'D1 rotonde',D2:'D2 rechts aanhouden',D4:'D4 verplichte rijrichting',
 E1:'E1 parkeerverbod',E2:'E2 verbod stil te staan',P:'E4 parkeergelegenheid',E2_TRUCK:'E2 + onderbord vrachtauto',P_CARAVAN:'E4 + onderbord caravan',
 F1:'F1 inhaalverbod',F2:'F2 einde inhaalverbod',F3:'F3 inhaalverbod vrachtauto’s',F5:'F5 voorrang tegenliggers verlenen',F6:'F6 voorrang op tegenliggers',
 MOTORWAY:'G1 autosnelweg',AUTOWEG:'G3 autoweg',WOONERF:'G5 erf (woonerf)',G7:'G7 voetpad',G11:'G11 verplicht fietspad',G12a:'G12a verplicht fiets/bromfietspad',G13:'G13 onverplicht fietspad',
 BUSBAAN:'busbaan',H1:'H1 bebouwde kom',H2:'H2 einde bebouwde kom',
 J_SIG:'J32 verkeerslichten',J_KIDS:'J-bord: kinderen',J_ZEBRA:'J-bord: voetgangersoversteekplaats',HILL:'J-bord: gevaarlijke daling',J_ROUND:'J8 rotonde',J_BIKES:'J24 fietsers en bromfietsers',J_WORK:'J16 werk in uitvoering',J_SLIP:'J20 slipgevaar',J_TRAM:'J-bord: tram',J_BUMP:'J-bord: verkeersdrempel',
 L_ZEBRA:'L2 voetgangersoversteekplaats',L_DEADEND:'L8 doodlopende weg',ONEWAY:'eenrichtingsweg (rechtdoor)',ONEWAY_L:'eenrichtingsweg (naar links)',TUNNEL:'tunnel',DOORGAAND:'doorgaand verkeer',UROUTE:'U-route (omleiding)',HECTO:'hectometerpaaltje',
 MATRIX_X:'matrixbord: rijstrook dicht',MATRIX_ARR:'matrixbord: naar rechts',MATRIX_100:'matrixbord: max 100',MATRIX_END:'matrixbord: einde beperkingen',VOLGEN:'politie: volgen',
 TL_OFF:'knipperend geel',TL_RED:'rood licht',TL_GREEN:'groen licht',COP_UP:'politie: arm omhoog',COP_WIDE:'politie: armen gestrekt',COP_BACK:'politie van achteren: armen gestrekt',COP_SIDE:'politie van opzij: armen gestrekt',
 HIGH:'grootlicht',LOW:'dimlicht',FOGF:'mistlampen voor',FOGR:'mistachterlicht',CITY:'stadslicht',ABS:'ABS-lampje',STARTSTOP:'start-stopsysteem',
 TYRE:'autoband',TYRE16:'bandenprofiel minimaal 1,6 mm',PAIR_ONEWAY:'eenrichtingsweg en verplichte rijrichting',BABYSEAT:'babyzitje tegen de rijrichting in',FIRSTAID:'verbandtrommel',BROM:'kenteken bromfiets',SNOR:'kenteken snorfiets',PLATE:'kentekenverlichting',SNOWCAR:'sneeuw op de auto',CARAVAN:'caravan',TRAILER:'aanhanger',ROOFBIKE:'fiets op het dak',BUSSIDE:'lijnbus',HEADSET:'hoofdtelefoon',CHILDSEAT:'kinderzitje',RUTS:'spoorvorming (aquaplaning)',RUTS_DRY:'diepe groeven in het asfalt',AGE75:'rijbewijs 75+',ZIGZAG:'gele zigzaglijn'
};

/* What a sign looks like, without its name: read out while the question is still open (words: i18n.js SHAPE). Texts on the sign are added by app.js. */
const SHAPE_OF={};
Object.entries({tri:'B3 B4 J_SIG J_KIDS J_ZEBRA HILL J_ROUND J_BIKES J_WORK J_SLIP J_TRAM J_BUMP',inv:'B6',oct:'STOP B7',dia:'B1',diaX:'B2',
 ring:'A50 A1 A30 A80 A100 A130 C1 C7 C12 F1 F3 F5',grey:'A_END50 F2',bar:'C2',disc:'D1 D2 D4 G7 G11 G12a',ringB:'E1 E2',sub:'E2_TRUCK P_CARAVAN',
 blue:'P F6 MOTORWAY G1 AUTOWEG G3 WOONERF G5 G13 BUSBAAN H1 H2 L_ZEBRA L_DEADEND ONEWAY ONEWAY_L TUNNEL DOORGAAND',yel:'UROUTE',post:'HECTO',
 mx:'MATRIX_X MATRIX_ARR MATRIX_100 MATRIX_END VOLGEN',tlY:'TL_OFF',tlR:'TL_RED',tlG:'TL_GREEN',copUp:'COP_UP',copF:'COP_WIDE',copB:'COP_BACK',copS:'COP_SIDE',
 dash:'HIGH LOW FOGF FOGR CITY ABS STARTSTOP',plate:'BROM SNOR',pair:'PAIR_ONEWAY'}).forEach(([s,l])=>l.split(' ').forEach(k=>{SHAPE_OF[k]=s}));

export { S, SIGNS, SIGN_INFO, SHAPE_OF, RAYH, RAYL };
