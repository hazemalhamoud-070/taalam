/* Road School (مدرسة الطريق) — a picture of its own for every question that has no road scene; owner: ILLUSTRATIONS.
   PICS[question id] = {ask, full}: ask = while the question is open (never gives the answer away; '' = none), full = after the answer.
   Specs are drawn by drawPic() in js/pics.js. add(ask, ...parts) = the same picture with the explanation drawn on top. */
const add=(ask,...p)=>({ask,full:[...ask,...p]});
const two=(ask,full)=>({ask,full});
const CAR='#2f6fc4', RED='#d62839', GRN='#2f9e44';

/* car with something behind it, on a side-view road; the coupling is at x-3 */
const tow=(env,x,y,car,kind,o)=>[['side',{env,y:y-12,line:0}],[kind,x-3,y,o],['car',x,y,{ball:1,...car}]];

export const PICS={
 /* ---------- trailers ---------- */
 q12sj4vz:two([['hitch',{}]],[['hitch',{loose:1,chain:1}],['ring',160,132,25],['ok',30,24]]),
 qawunqv:two([['hitch',{braked:1,cable:1}]],[['hitch',{braked:1,cable:1,loose:1}],['arr',[34,104,22,74,40,52],{c:RED}],['inset',84,8,112,62],['trailer',186,60,{s:.95,braked:1}],['ring',132,52,12,RED]]),
 q1yhb4lx:two(tow('rural',150,166,{},'trailer',{load:'tiles',at:-1}),
  [['side',{y:92,line:0}],['trailer',147,104,{load:'tiles',at:-1,lift:-4}],['car',150,104,{ball:1}],['arr',[68,26,68,54],{c:RED}],['arr',[136,84,136,56],{c:RED}],['combo',176,152,{a:-15,back:1}],['arr',[92,150,82,132,96,112],{c:RED}],['arr',[92,160,82,178,96,196],{c:RED}],['no',278,24]]),
 q1eh7eds:two(tow('rural',166,166,{},'trailer',{load:'pipes',over:46}),
  [...tow('rural',166,166,{},'trailer',{load:'pipes',over:46,board:1}),['line','M73 126V84M27 112V84','#14233a',1.2],['dim',27,90,73,90,'> 1 m',{dy:-15}],['ok',272,24]]),
 q1650bok:two([...tow('town',166,166,{c:'#c8503c'},'trailer',{load:'pipes',over:40}),['line','M73 126V92M33 124V92','#14233a',1.2],['dim',33,98,73,98,'1,5 m',{dy:-15}]],
  [...tow('town',166,166,{c:'#c8503c'},'trailer',{load:'pipes',over:40,board:1}),['ring',30,128,22,GRN],['arr',[78,70,40,76,33,104],{c:GRN}],['ok',94,68]]),
 q1ramvs7:two([...tow('mway',150,160,{c:'#3f8f7a'},'trailer',{load:'crates'}),['tag',212,96,'1800 kg'],['tag',90,96,'1200 kg']],
  [...tow('mway',150,176,{c:'#3f8f7a'},'trailer',{load:'crates'}),['tag',214,116,'1800 kg'],['tag',90,116,'1200 kg'],['inset',14,12,272,76],['txt',96,44,'1800 + 1200',17],['txt',96,70,'= 3000 kg',19,GRN],['licence',222,49,{s:.42}],['ok',262,26,{s:.9}],['txt',222,83,'≤ 3500 kg',11]]),
 q10fqtwt:two([['fill','M0 0H300V200H0Z','#cfe6bd'],['fill','M0 30H300V170H0Z','#717a86'],['line','M6 100H300','#fff',2.4],['fill','M0 30H300V34H0ZM0 166H300V170H0Z','#fff'],['combo',208,133,{van:1,s:1.25}]],
  [['fill','M0 0H300V200H0Z','#cfe6bd'],['fill','M0 30H300V170H0Z','#717a86'],['line','M6 100H300','#fff',2.4],['fill','M0 30H300V34H0ZM0 166H300V170H0Z','#fff'],['combo',208,133,{van:1,s:1.25,mir:1,view:1}],['ring',255,107,11],['ring',255,159,11],['ok',278,24]]),
 q1eufheq:two([['side',{env:'town',y:128,line:0}],['rear',84,172,{s:1.15}],['trailerRear',216,172,{s:1.25}],['tag',216,98,'600 kg']],
  [['side',{env:'town',y:128,line:0}],['rear',84,172,{s:1.15}],['trailerRear',216,172,{s:1.25,t:'12-AUE-3'}],['arr',[108,140,150,176,194,160],{c:GRN}],['tag',216,98,'600 kg'],['ok',276,72]]),

 /* ---------- car technique ---------- */
 qb6fi28:two([['room',{c:'#dfe8f0',y:196}],['profile',0,166,{d:6}],['gauge',84,166,{d:6}]],
  [['room',{c:'#dfe8f0',y:196}],['profile',0,160,{d:1.6,u:15,twi:1}],['gauge',84,160,{d:1.6,u:15}],['line','M166 136H240',RED,2],['dim',232,160,232,136,''],['tag',232,108,'1,6 mm',{z:22}],['ok',272,28]]),
 q1kc1uu7:two([['side',{y:150,line:0}],['tyreF',96,176,{p:'low',s:1.25}],['pump',220,166,{a:-95,s:1.2}]],
  [['side',{y:150,line:0}],['tyreF',86,176,{p:'low',s:1.25,edge:1}],['arr',[16,120,40,132],{c:RED}],['arr',[156,120,132,132],{c:RED}],['pumpgas',218,166,{k:.9,s:1.7,fc:RED}],['arr',[270,160,270,96],{c:RED}]]),
 qk74hlu:two([['side',{w:'grey',env:'mway',wet:1}],['car',84,178,{c:'#d9763a',head:1,tail:1}],['rain']],
  [['room',{c:'#cdd9e4',y:172,g:'#717a86'}],['fill','M0 160H148V176H0Z','#5fa9cf'],['tyreF',74,160,{worn:1,s:1.1}],['tyreF',226,176,{s:1.1}],['fill','M150 166H190V176H150ZM262 166H300V176H262Z','#5fa9cf'],['line','M150 20V176','#fff',3],['arr',[196,172,176,160,164,146],{c:'#1f6fd6'}],['arr',[256,172,276,160,288,146],{c:'#1f6fd6'}],['arr',[74,188,74,166],{c:RED}],['no',24,24],['ok',276,24]]),
 q1vmpjcp:two([['cluster',{lamp:['ABS'],v:70,n:2.2}]],
  [['side',{env:'town',y:142,line:0}],['line','M10 184H98M30 176H60',"#2b323c",3],['car',96,184,{brake:1}],['inset',14,12,128,72],['sg','ABS',50,48,56],['no',112,48],['inset',158,12,128,72],['brake',196,48,{s:1.2}],['ok',256,48]]),
 q5hx301:two([['cluster',{lamp:['HIGH'],v:80,n:2.4}]],
  [['side',{y:140}],['night',.55],['car',26,176,{head:2,tail:1}],['car',296,172,{f:1,c:'#8b949f',s:.8,head:1}],['inset',14,12,76,72],['sg','HIGH',52,48,58]]),
 q1pqpstz:two([['room',{c:'#dbe5ee',y:176}],['belted',150,176,{belt:0,s:1.18}]],
  [['room',{c:'#dbe5ee',y:176}],['belted',150,176,{belt:'ok',s:1.18}],['ring',178,74,13,GRN],['arr',[252,60,196,72],{c:GRN}],['arr',[252,154,196,158],{c:GRN}],['ok',268,30]]),
 qneq79k:two([['cabin'],['babyseat',98,134]],
  [['cabin'],['airbag',226,110],['babyseat',98,134],['no',196,54],['bagsw',262,158,{s:1.05}],['ok',284,120]]),
 qn5ub9i:two([['side',{y:150,line:0}],['fill','M0 118H300V200H0Z','#7fbfe0'],['car',56,164,{s:1.55,f:0}],['water',134]],
  [['side',{y:150,line:0}],['fill','M0 118H300V200H0Z','#7fbfe0'],['car',56,164,{s:1.55}],['water',134],['crack',104,110,{s:1.5}],['hammer',118,88,{r:35,s:1.2}],['ok',84,70],['no',196,84]]),
 q16672gz:two([['side',{line:0,y:150}],['viaduct',204,172,{m:2.5,t:'2,5m',s:1}],['car',24,172,{bikes:1}]],
  [['side',{line:0,y:150}],['viaduct',204,172,{m:2.5,t:'2,5m',s:1}],['car',70,172,{bikes:1}],['line','M62 101.6H262',RED,2],['dim',56,172,56,101.6,'2,6 m',{dx:-24}],['no',204,120]]),

 /* ---------- signs on a road ---------- */
 q69vyw8:two([['persp',{one:1}],['bridge'],['front',140,97,{s:.2,c:'#c8503c'}],['sign',248,176,{k:'F5',z:88,h:112}]],
  [['persp',{one:1}],['bridge'],['front',138,118,{s:.42,c:'#c8503c'}],['arr',[118,122,96,140,62,184],{c:GRN}],['ok',52,112],['line','M108 160H214','#fff',6],['sign',248,176,{k:'F5',z:88,h:112}]]),
 q14xwbo4:two([['persp',{env:'town'}],['cross',{teeth:1}],['sign',254,178,{k:'B6',z:88,h:112}]],
  [['persp',{env:'town'}],['cross',{teeth:1}],['car',6,120,{s:.52,c:'#d9763a'}],['car',222,111,{s:.44,f:1,c:'#3f8f7a'}],['arr',[74,114,118,114],{c:GRN,w:3}],['arr',[164,106,140,106],{c:GRN,w:3}],['sign',254,178,{k:'B6',z:88,h:112}]]),
 qxbbyj4:two([['persp',{env:'town'}],['rear',150,122,{s:.42,c:'#8b949f'}],['sign',250,178,{k:'A80',z:88,h:112}]],
  [['cluster',{v:80,n:2.6}],['inset',112,8,76,60],['sg','A80',150,38,50],['ok',150,112]]),
 q160h0me:two([['slope'],['car',112,97,{r:21.4,s:.95}],['sign',42,170,{k:'HILL_DOWN',z:78,h:58}]],
  [['slope'],['car',112,97,{r:21.4,s:.95}],['sign',42,170,{k:'HILL_DOWN',z:78,h:58}],['inset',178,10,112,84],['gears',212,54,{on:2}],['arr',[262,34,262,72],{c:GRN}]]),
 qi4vpp1:two([['slope'],['car',112,97,{r:21.4,s:.95,brake:1}],['sign',42,170,{k:'HILL_DOWN',z:78,h:58}]],
  [['slope'],['car',52,74,{r:21.4,s:.8,brake:1}],['line','M150 98L296 155',RED,5],['arr',[156,84,290,136],{c:RED}],['sign',30,190,{k:'HILL_DOWN',z:60,h:52}]]),
 qpd4fsk:two([['persp',{env:'town'}],['sign',250,178,{k:'E1',z:88,h:112}]],
  [['scn',{k:'x'}],['zone','M8 118H122V127H8Z',RED,.5],['line','M10 134V160','#8b949f',3],['sg','E1',24,164,46],['arr',[56,146,114,146],{c:RED}]]),
 qn1ldse:two([['persp',{env:'town',bus:1}],['rear',125,114,{s:.27,c:'#8b949f',brake:1}],['rear',114,144,{s:.5,c:'#d9763a',brake:1}],['sign',256,180,{k:'BUSBAAN',z:80,h:112}]],
  [['persp',{env:'town',bus:1}],['rear',125,114,{s:.27,c:'#8b949f',brake:1}],['rear',114,144,{s:.5,c:'#d9763a',brake:1}],['busRear',170,120,{s:.33}],['arr',[104,188,150,180,172,140],{c:RED,dash:1}],['no',142,164],['sign',256,180,{k:'BUSBAAN',z:80,h:112}]]),
 q1qi3m6n:two([['tee'],['sign',150,97,{k:'ONEWAY_L',z:64,h:52}]],
  [['tee'],['sign',150,97,{k:'ONEWAY_L',z:64,h:52}],['arr',[160,186,150,126,46,124],{c:GRN,w:6}],['ok',36,150],['arr',[178,186,190,136,262,124],{c:RED,dash:1}],['no',270,150]]),
 q1d0hudr:two([['persp',{env:'mway',spits:1}],['gantry',{on:[[62,''],[140,''],[218,'MATRIX_X']],z:44}],['rear',88,118,{s:.38,c:'#8b949f'}]],
  [['persp',{env:'mway',spits:1}],['zone','M142 82L176 200H263L150 86Z',RED,.5],['gantry',{on:[[62,''],[140,''],[218,'MATRIX_X']],z:44}],['rear',88,118,{s:.38,c:'#8b949f'}],['no',194,158,{s:1.5}]]),
 q17ttevr:two([['persp',{env:'town'}],['sign',250,178,{k:'C7',z:90,h:112}]],
  [['persp',{env:'town'}],['inset',10,12,122,62],['truck',18,66,{s:.52}],['no',114,28],['inset',10,84,122,62],['car',18,136,{s:.74}],['ok',114,100],['sign',250,178,{k:'C7',z:90,h:112}]]),

 /* ---------- documents ---------- */
 q1mrz6x5:two([['desk'],['licence',112,96,{s:1.15,r:-5}],['key',246,74,{s:1.4,r:24}],['cal',240,152]],
  [['side',{env:'town',y:142,line:0}],['hall',238,142,{s:1.1}],['car',14,182,{}],['no',74,128],['man',168,182,{p:'walk',s:.62}],['arr',[186,186,232,186],{c:GRN}],['ok',256,170],['inset',10,8,112,76,'#ead7b8'],['licence',66,46,{s:.66,to:'25-12',cat:'B'}],['line','M44 63H86',RED,2.4]]),
 q1anjrqf:two([['desk'],['licence',104,100,{s:1.15}],['key',238,60,{s:1.3,r:20}],['cal',240,142,{s:1.2}]],
  [['desk'],['licence',78,60,{s:.82}],...[1,2,3,4,5].map(i=>['cal',i*50,136,{s:.8,t:i,c:GRN}]),['arr',[24,176,278,176],{c:GRN}],['tester',212,62,{s:.95,t:'0,2'}],['beer',268,88,{s:1.1}]]),

 /* ---------- alcohol, drugs ---------- */
 q1kqf9p4:two([['side',{env:'town',y:142,line:0}],['night',.3],['car',10,176,{d:0}],['moped',212,182,{rider:0,p:'blue',s:1.25}],['man',176,182,{s:.8,top:'#c96a3a',f:1,j:{eR:[9,-58],hR:[19,-66]}}],['beer',159,134,{s:.36}]],
  [['side',{env:'town',y:142,line:0}],['night',.3],['moped',34,180,{p:'blue',s:1.7,helm:1}],['beer',142,172,{s:.8}],['no',74,60,{s:1.3}],['man',212,182,{p:'walk',s:.9,top:'#c96a3a'}],['arr',[240,178,284,178],{c:GRN}],['ok',214,72,{s:1.1}]]),
 ql9m160:two([['desk'],['beer',78,136,{s:2}],['joint',172,132,{s:1.5}],['key',250,72,{s:1.5,r:20}]],
  [['desk'],['beer',52,118,{s:1.5}],['txt',92,96,'+',34],['joint',144,102,{s:1.2}],['no',98,156,{s:1.4}],['tester',238,104,{s:1.7,t:'0,0'}]]),

 /* ---------- first aid ---------- */
 qz17bq2:two([['side',{y:104,line:0}],['man',142,176,{p:'lie',s:1.5,top:'#c96a3a'}],['breath',62,140,{s:1.1}],['man',228,178,{p:'kneel',s:1.35,f:1}]],
  [['side',{y:104,line:0}],['man',166,178,{p:'lie',s:1.5,top:'#c96a3a',look:-104}],['man',30,180,{p:'kneel',s:1.3,top:CAR,j:{hL:[44,-24],eL:[27,-37],hR:[50,-10],eR:[27,-32]}}],['breath',118,122,{s:1.1}],['arr',[62,132,64,112,86,104],{c:GRN,w:3}],['phone',262,60,{t:'112',call:1,s:1.3}],['inset',160,12,72,50],['recov',199,40,{s:.5}],['txt',170,30,'!',16,'#e08a00'],['ok',24,26]]),
 qgxal43:two([['side',{y:104,line:0,env:'town'}],['man',140,176,{p:'lie',s:1.5,top:'#c96a3a'}],['man',256,176,{s:1.2,f:1}]],
  [['side',{y:104,line:0,env:'town'}],['man',146,170,{p:'cpr',s:1.45,f:1}],['man',126,178,{p:'lie',s:1.5,top:'#c96a3a'}],['arr',[88,100,88,140],{c:GRN}],['phone',252,128,{t:'112',call:1,s:1.5}],['ok',272,28,{s:1.2}]]),
 qff5ngp:two([['room',{y:160}],['hand',160,110,{s:1.4,burn:1}]],
  [['room',{y:164}],['tap',138,106,{on:1,s:1.1}],['hand',156,142,{s:1.15,burn:1}],['clock',250,50,{s:1.4,t:[12,10],sect:10}],['txt',250,104,"10 min",16],['cube',240,164,{s:1.3}],['cube',256,172,{s:1.2}],['no',278,150]]),
 q10gpk1w:two([['side',{y:104,line:0}],['motor',222,146,{}],['man',146,178,{p:'lie',s:1.5,top:'#3b4654',helm:'#d23c3c'}],['man',30,150,{s:1.05,top:'#3f8f7a'}]],
  [['side',{y:104,line:0}],['man',166,178,{p:'lie',s:1.5,top:'#3b4654',helm:'#d23c3c'}],['man',42,180,{p:'kneel',s:1.3,top:'#3f8f7a'}],['ring',97,164,26,GRN],['phone',262,60,{t:'112',call:1,s:1.3}],['ok',112,118]]),

 /* ---------- speed, environment ---------- */
 qb0289l:two([['cluster',{v:130,n:3.4}]],
  [['side',{env:'mway',y:86,line:0}],['line','M0 142H300','#fff',2.4],['car',74,132,{c:'#3f8f7a'}],['wind',246,102,{n:2}],['tag',30,112,'100'],['pumpgas',272,128,{k:.45,s:.9,fc:GRN}],['car',74,190,{}],['wind',250,152,{n:5}],['tag',30,170,'130',{c:RED}],['pumpgas',272,188,{k:.95,s:.9,fc:RED}]]),
 qt1ldqb:two([['persp'],['rail',{train:1}],['gate'],['xing',250,176,{s:1.35}]],
  [['persp'],['rail',{train:1}],['gate'],['xing',250,176,{s:1.35}],['inset',12,10,150,78],['smoke',72,54,{s:1.1}],['no',52,48],['key',112,42,{s:1.05}],['ok',146,28]]),
 qo02z5w:two([['side',{env:'town',w:'grey',y:140,line:0}],['front',150,184,{s:1.9,ice:2,d:0}]],
  [['side',{env:'town',w:'grey',y:140,line:0}],['front',188,184,{s:1.7,d:1}],['ok',276,34],['inset',10,10,96,84,'#dfe8f0'],['front',58,84,{s:.74,ice:2,d:0}],['no',90,28]]),

 /* ---------- parking ---------- */
 qkdkyaa:two([['desk',{c:'#cdd8e2'}],['disc',98,100,{s:1.1}],['phone',228,100,{t:'14:10',z:10,s:2}]],
  [['desk',{c:'#cdd8e2'}],['disc',98,100,{s:1.1,t:14.5}],['phone',228,100,{t:'14:10',z:10,s:1.6}],['arr',[196,166,166,150,152,124],{c:GRN}],['tag',228,170,'14:30',{z:17,c:GRN}],['ok',274,30]]),
 q6zgm9v:two([['side',{env:'town',y:140,line:0}],['front',126,184,{s:1.85,d:0}],['sign',268,160,{k:'P',z:50,h:92}]],
  [['side',{env:'town',y:140,line:0}],['front',126,184,{s:1.85,d:0,disc:14.5}],['sign',268,160,{k:'P',z:50,h:92}],['ring',100,81,27,GRN],['ok',62,34]]),
 qbllk5b:two([['bays',{mid:'wc'}],['front',58,136,{s:.62,c:'#8b949f',d:0}],['front',242,136,{s:.62,c:'#d9763a',d:0}],['rear',150,196,{s:.7,il:1}]],
  [['bays',{mid:'wc'}],['front',58,136,{s:.62,c:'#8b949f',d:0}],['front',242,136,{s:.62,c:'#d9763a',d:0}],['rear',150,196,{s:.7}],['no',150,104,{s:1.5}],['card',256,40,{s:1.2}],['no',286,22]])
};
PICS.qyyis1g={ask:[['persp',{w:'grey'}],['rear',146,108,{s:.24,tail:1}],['fog',.62,0,104],['fog',.35,104,96]],
 full:[['persp',{w:'grey'}],['fog',.62,0,104],['fog',.35,104,96],['rear',96,186,{s:1.35,fogr:1,tail:1}],['no',66,164,{s:1.1}],['line','M196 60H284','#14233a',5],['line','M196 90H226',RED,5],['txt',240,50,'150 m',15],['txt',212,110,'50 m',15,RED]]};

/* ---------- shared backgrounds ---------- */
const T={env:'town',y:142,line:0},M={env:'mway',y:142,line:0},L={y:142,line:0};
const side=(o,...p)=>[['side',o],...p],desk=(...p)=>[['desk'],...p],put=o=>Object.assign(PICS,o);
const ok=(x=278,y=24,s=1)=>['ok',x,y,{s}],no=(x=278,y=24,s=1)=>['no',x,y,{s}];
const BRN='#c96a3a',GRY='#8b949f',TEA='#3f8f7a',ORA='#d9763a',DRK='#14233a';

/* ========== batch 1: first aid, alcohol, car, documents ========== */
put({
 qgzljtf:two(side({y:104,env:'town',line:0},['bike',214,150,{s:1.2}],['man',130,176,{p:'lie',s:1.5,top:TEA,hair:'#2b2b2b'}],['man',26,166,{s:1.2,top:'#8a5ab0'}]),
  side({y:104,env:'town',line:0},['bike',222,146,{s:1}],['man',176,178,{p:'lie',s:1.5,top:TEA,hair:'#2b2b2b'}],['man',42,180,{p:'kneel',s:1.35,top:'#8a5ab0'}],['ring',107,164,24,GRN],['phone',256,62,{t:'112',call:1,s:1.3}],ok(26,28))),
 q8gbzki:two([['room',{c:'#33466b',y:140,g:'#8a6a48'}],['fill','M196 14H282V96H196Z','#1b2a4a'],['fill','M250 34a14 14 0 1 0 12 22a12 12 0 0 1 -12 -22Z','#ffe9a8'],['line','M196 14H282V96H196ZM239 14V96','#dfe4e9',4],['medbox',88,132,{s:1.4}],['pills',190,148,{s:1.2}]],
  [['room',{c:'#cfe6f7',y:140,g:'#d9b98c'}],['medbox',84,96,{s:1.7,st:1}],['ring',122,100,37],['paper',196,120,{s:1}],['inset',222,14,68,52],['car',232,54,{s:.4}],no(278,24,.8),['mug',262,176,{s:1.2}]]),

 /* children in the car */
 q9eydrn:two([['bench'],['grow',50,186,1.4],['kid',206,146,{kid:0,seat:'high'}]],
  [['bench'],['grow',44,186,1.4,{at:1.35}],['kid',206,146,{belt:1,s:1.1}],ok()]),
 qerjmn2:two([['bench'],['kid',150,146,{s:1.2,top:'#4b9cd3',hair:'#3a2413'}],['tag',150,24,'1,40 m',{z:14}]],
  [['bench'],['kid',196,146,{s:1.2,top:'#4b9cd3',hair:'#3a2413',belt:1}],['ring',212,82,15,GRN],['line','M20 66H128',RED,2.4],['tag',46,66,'1,35 m',{c:RED}],['arr',[106,182,106,58],{c:GRN}],['tag',84,44,'1,40 m',{c:GRN}],ok()]),
 q1kmat3z:two(side({...T,y:150},['car',14,182,{s:1.35,d:1}],['man',206,184,{s:1.13,top:'#c8332f'}],['kid',262,176,{kid:0,seat:'high',s:.62,sc:'#7a5ab0'}]),
  [['bench'],['kid',52,146,{kid:0,seat:'high',sc:'#7a5ab0'}],no(52,110,1.8),['kid',204,146,{belt:1,s:1.15,top:'#c8332f'}],['tag',248,34,'1,40 m',{c:GRN}],ok(150,30)]),
 q11x587l:two([['bench'],['kid',150,146,{s:1.02,girl:1,top:'#b9476a'}],['tag',150,24,'1,20 m',{z:14}]],
  [['bench'],['grow',46,186,1.2,{at:1.35,top:'#b9476a'}],['kid',204,150,{s:1.02,girl:1,top:'#b9476a',seat:'boost',belt:1}],['arr',[262,176,252,162,240,152],{c:GRN}],ok()]),
 q1pmg:two(side(T,['car',14,182,{s:1.35,d:0,c:'#c8503c'}],['babyseat',246,152,{s:.5,f:1}],['man',208,186,{s:1.05,top:TEA,j:{eR:[14,-66],hR:[25,-58],eL:[8,-58],hL:[22,-50]}}]),
  [['room',{y:196,c:'#cdd8e2'}],['bagsw',86,96,{s:2}],['arr',[40,34,86,14,132,40],{c:GRN}],['inset',164,20,124,120],['airbag',284,84],['babyseat',208,116,{s:.8}],no(272,36),['ok',86,178]]),
 q18ayuuq:two(side({...T,w:'grey'},['front',118,186,{s:1.5}],['babyseat',248,176,{s:.62}]),
  side({...T,w:'grey'},['front',118,186,{s:1.5,d:1}],['ring',98,96,22,GRN],['inset',204,14,86,86],['bagsw',247,56,{s:1.05}],['babyseat',248,176,{s:.62}],ok(26,26))),
 qwkyq5r:two([['bench'],['kid',150,140,{s:1.22,seat:'high',belt:1}]],
  [['bench'],['kid',104,134,{s:1.22,seat:'high',belt:1,iso:1}],['ring',74,166,17,GRN],['ring',134,166,17,GRN],['arr',[222,176,182,176,154,170],{c:GRN}],ok()]),
 q1xdbh1o:two([['bench'],['kid',52,146,{s:.9,top:'#4b9cd3',belt:1}],['kid',134,146,{s:.8,top:'#b9476a',girl:1}],['kid',172,146,{s:.8,top:'#3f8f7a',hair:'#2b2b2b'}],['kid',248,146,{s:.9,top:'#8a5ab0',belt:1}]],
  [['bench'],['kid',52,146,{s:.9,top:'#4b9cd3',belt:1}],['kid',134,146,{s:.8,top:'#b9476a',girl:1}],['kid',172,146,{s:.8,top:'#3f8f7a',hair:'#2b2b2b'}],['line','M192 82L112 140H194',RED,7],['kid',248,146,{s:.9,top:'#8a5ab0',belt:1}],no(152,38,1.6)]),
 q1yqdwz1:two([['room',{c:'#cfe0ec',y:190}],['belted',150,176,{hs:1,wh:1,s:1.18}]],
  [['room',{c:'#cfe0ec',y:190}],['belted',104,176,{hs:1,wh:1,s:1.18}],ok(164,40,1.4),['inset',204,64,84,96],['hold',240,112,{s:.75,ph:{call:1}}],no(276,76)]),
 q1mjenko:two([['persp',{env:'town'}],['tl',250,176,{on:'r',s:1.05}],['rear',128,122,{s:.44,c:GRY,brake:1}],['hold',62,132,{s:1.05,ph:{msg:1}}]],
  [['inset',4,4,142,192,'#dfe8ef'],['inset',154,4,142,192,'#dfe8ef'],['tl',34,150,{on:'r'}],['hold',100,82,{s:.9}],['tag',74,172,'0 km/h',{z:12}],ok(126,24),['tl',184,150,{on:'g'}],['hold',250,82,{s:.9}],['arr',[176,172,270,172],{c:RED}],no(276,24)])
});
const TR=(o={})=>['trailerRear',150,176,{s:2,...o}],P2='34-EIO-7';
put({
 /* ABS, stability */
 q1bk35ka:two(side({...T},['car',18,180,{c:'#c8503c'}],['fill','M226 170a9 9 0 1 0 .1 0Z','#f0b64a'],['man',272,172,{p:'walk',s:.62,f:1,top:'#8a5ab0'}]),
  [['room',{c:'#dfe8f0',y:176}],['pedal',88,112,{s:1.25}],['arr',[50,24,92,70],{c:GRN,w:6}],ok(24,24),['inset',190,16,98,76],['sg','ABS',239,54,66],['inset',190,104,98,74],['pedal',239,146,{s:.6,up:1}],['line','M206 118l9 9l9 -9M254 118l9 9l9 -9',RED,3],no(272,166)]),
 q1ygs8ah:two([['cluster',{lamp:['ABS'],v:50,n:1.8}]],
  [['side',{...T,y:52}],['line','M0 124H300','#fff',2.4],['pedal',50,82,{s:.62}],['car',112,112,{brake:1}],['ok',260,88,{s:1.4}],['sg','ABS',50,164,56],['line','M90 186H128M90 183H200','#2b323c',3.4],['car',112,186,{brake:1,s:.98}],['ring',136,176,13,RED],['ring',205.6,176,13,RED],['txt',260,176,'!',36,'#ffd23f']]),
 q1xhdcv2:two([['bend'],['line','M118 200V152M144 200V152','#3b434e',4],['topc',131,136,{brake:1,s:1.1}]],
  [['bend'],['line','M118 200V72M144 200V72','#3b434e',4],['topc',131,52,{brake:1,s:1.1,steer:32}],['arr',[131,172,136,84,266,85],{c:GRN,dash:1}],['arr',[131,30,131,4],{c:RED,w:5}],no(90,30)]),
 qx2uu1q:two([['bend'],['line','M120 200Q118 140 142 104M146 196Q146 150 172 116','#3b434e',3.4],['topc',160,92,{s:1.15,r:74}],['line','M112 78Q106 88 110 100M208 74Q216 82 212 94','#fff',2.4]],
  [['bend'],['topc',146,112,{s:1.5,r:28}],['ring',116,124,15,RED],['arr',[176,78,206,86,266,86],{c:GRN}],['inset',206,120,84,70],['brake',248,155,{s:1.25}],['arr',[134,126,172,150,206,154],{c:RED,w:2.6}],ok()]),
 /* caravan */
 q10eawi7:two(side({y:128},['caravan',118,162,{s:.7}],['car',120,162,{s:.7,ball:1}],['tractor',218,162,{s:.72}]),
  [['persp'],['fill','M0 0H300V200H0Z','#cfe6bd'],['fill','M0 20H300V180H0Z','#717a86'],['line','M10 100H300','#fff',2.4],['fill','M0 24H300V26H0ZM0 174H300V176H0Z','#fff'],['raw','<g transform="translate(150 140) rotate(90) scale(.8)"><rect x="-13" y="-22" width="26" height="46" rx="4" fill="#2f9e44"/><rect x="-18" y="2" width="8" height="22" rx="2" fill="#262b33"/><rect x="10" y="2" width="8" height="22" rx="2" fill="#262b33"/><rect x="-9" y="0" width="18" height="16" rx="2" fill="#e9edf2"/></g>'],['combo',206,62,{van:1,s:.8}],['arr',[8,140,30,140,48,62,104,62],{c:GRN}],['arr',[252,62,276,66,290,126],{c:GRN}],['dim',118,32,254,32,''],['dim',14,190,290,190,'',{}]]),
 qu601qa:two([...tow('rural',140,150,{c:TEA},'trailer',{load:'crates',braked:1}),['tag',74,86,'> 750 kg'],['licence',240,54,{s:.62}]],
  [...tow('rural',140,150,{c:TEA},'trailer',{load:'crates',braked:1}),['tag',74,86,'> 750 kg'],['licence',240,54,{s:.62}],['line','M50 160V168H258V160',GRN,3],['tag',154,182,'≤ 3500 kg',{z:16,c:GRN}],ok(24,24)]),
 q1rubv39:two(side({y:130,line:0},['caravan',159,160,{s:.86}],['car',161,160,{s:.86,ball:1}],['inset',10,8,112,88,'#eef3f7'],['tyreF',38,90,{worn:1,s:.62}],['tag',86,52,'1,3 mm',{z:13}],['line','M64 96L76 138',DRK,1.8],['ring',78,152,11,DRK]),
  [['room',{c:'#dfe8f0',y:196}],['profile',0,166,{d:1.3,u:24}],['line','M0 127.6H300',GRN,2.4],['tag',252,112,'1,6 mm',{c:GRN}],['dim',150,166,150,134.8,'1,3 mm',{dx:-1,dy:-52,c:RED}],['caravan',160,84,{s:.62}],['ring',102,79,13,RED],no(230,34,1.3)]),
 q863iz5:two(side({y:140},['caravan',176,174],['car',178,174,{ball:1}],['man',64,186,{s:.62,top:'#f0b64a'}],['man',34,188,{s:.54,top:'#b9476a',hair:'#8a5a33'}]),
  side({y:130},['caravan',170,166,{s:1.05}],['car',173,166,{ball:1,pas:1,s:1.05}],['kid',47,136,{s:.24,top:'#f0b64a'}],no(47,82,1.2),['arr',[70,76,130,40,196,114],{c:GRN}],['ring',205,131,14,GRN],ok(238,96)))
});
put({
 /* bicycle carriers, plates */
 q1imuorp:two(side({...T,y:120},['rear',150,170,{s:1.45}],['carrier',150,172,{s:1.35}]),
  side({...T,y:120},['rear',150,170,{s:1.45}],['carrier',150,172,{s:1.35,plate:'12-AUE-3'}],['ring',150,154,34,GRN],ok(214,184))),
 qutirla:two(side({y:120,line:0},['rear',94,166,{s:1.2,t:'12-AUE-3'}],['carrier',214,176,{s:1.12,plate:1}]),
  side({y:120,line:0},['rear',94,166,{s:1.2,t:'12-AUE-3'}],['carrier',214,176,{s:1.12,plate:'12-AUE-3',lamps:1}],['ring',94,125,24,GRN],['ring',214,161,30,GRN],['arr',[116,138,140,176,182,166],{c:GRN}],['txt',150,130,'=',30,GRN],ok(276,120))),
 q1xdfteq:two([['persp',{env:'town',w:'night'}],['rear',146,176,{s:1.35,c:TEA,tail:1}],['carrier',146,178,{s:1.3}]],
  [['persp',{env:'town',w:'night'}],['rear',146,176,{s:1.35,c:TEA,tail:1}],['carrier',146,178,{s:1.3,lamps:1,on:1,plate:'12-AUE-3'}],['arr',[272,118,250,150,216,160],{c:GRN}],ok(274,100)]),
 q1cok1hr:two(side({...M,y:112},['rear',150,170,{s:1.5,c:'#c8503c',brake:1}],['carrier',150,172,{s:1.5}]),
  side({...M,y:112},['rear',84,166,{s:1.15,c:'#c8503c',brake:1}],['carrier',214,170,{s:1.2,lamps:1,on:1,plate:'12-AUE-3'}],['arr',[48,128,104,56,168,142],{c:GRN}],['arr',[84,128,110,182,186,158],{c:GRN}],ok(276,100))),
 /* light trailers: white plate with the number of the car */
 q1ojs80u:two(side({...T,y:112},TR(),['tag',150,62,'600 kg']),side({...T,y:112},TR({t:'12-AUE-3'}),['ring',150,153,42,GRN],['inset',12,10,92,72],['rear',58,74,{s:.72}],['arr',[74,50,120,70,134,140],{c:GRN}],['tag',214,62,'≤ 750 kg',{c:GRN}],ok())),
 q1hcpcon:two([...tow('town',150,156,{c:ORA},'trailer',{load:'leaves'}),['tag',86,82,'600 kg'],['line','M56 138L56 172',DRK,1.6],['inset',12,170,88,26,'#eef3f7'],['txt',56,190,'?',18]],
  [...tow('town',150,150,{c:ORA},'trailer',{load:'leaves'}),['tag',86,76,'600 kg'],['plateW',56,182,84,'12-AUE-3'],['plate',210,182,84,'12-AUE-3'],['arr',[166,182,102,182],{c:GRN}],['line','M56 138V170M156 136L200 170',DRK,1.6],ok(278,150)]),
 qqn0f1l:two(side({...L,y:118},['rear',84,172,{s:1.2,c:TEA}],['trailerRear',216,172,{s:1.3,t:P2}],['tag',216,94,'400 kg']),
  side({...L,y:118},['rear',84,172,{s:1.2,c:TEA}],['trailerRear',216,172,{s:1.3,t:'12-AUE-3'}],['inset',164,8,104,38,'#fff'],['plateW',208,27,70,P2],no(254,27,.9),['arr',[108,140,150,178,190,160],{c:GRN}],ok(276,120))),
 qrje1un:two(side({...T,y:118},['rear',84,172,{s:1.2,c:'#c8332f',t:P2}],['trailerRear',216,172,{s:1.3,t:'12-AUE-3'}],['tag',216,94,'600 kg']),
  side({...T,y:118},['rear',84,172,{s:1.2,c:'#c8332f',t:P2}],['trailerRear',216,172,{s:1.3,t:P2}],['ring',84,130,25,GRN],['ring',216,157,28,GRN],['arr',[106,144,146,180,188,162],{c:GRN}],['inset',164,8,104,38,'#fff'],['plateW',208,27,70,'12-AUE-3'],no(254,27,.9),ok(276,120))),
 /* roof */
 q1t7gn49:two(side(M,['car',64,180,{s:1.35,rack:1}]),side(M,['car',44,180,{s:1.25,rack:1}],['wind',158,108,{n:4}],['pumpgas',250,178,{s:1.8,k:.85,fc:RED}],['arr',[214,170,214,110],{c:RED}])),
 q1rgw35k:two([['drive'],['car',146,152,{s:.82,rack:1,d:0}],['bike',84,158,{s:.9}],['bike',98,160,{s:.9,c:TEA}]],
  side(M,['car',12,120,{s:.85,rack:1}],['wind',98,72,{n:3}],['pumpgas',150,120,{s:1.1,k:.85,fc:RED}],no(196,92),['line','M0 132H300','#fff',2],['car',12,186,{s:.85}],['pumpgas',150,186,{s:1.1,k:.45,fc:GRN}],ok(196,158),['arr',[262,120,262,176],{c:GRN}])),
 q1azumea:two(side({y:142},['car',72,180,{s:1.3,bikes:1,c:ORA}]),
  side({y:142},['car',34,180,{s:1.25,bikes:1,c:ORA}],['wind',142,72,{n:4}],['gauge',0,-300],['pumpgas',248,180,{s:1.8,k:.9,fc:RED}],['arr',[212,172,212,104],{c:RED}])),
 qe3iae9:two(side(T,['car',20,180,{s:1.25,bikes:1,d:0}],['man',206,184,{s:.92,top:CAR}],['man',248,184,{s:.88,top:TEA,hair:'#2b2b2b',f:1}]),
  side(T,['car',14,180,{s:1.25,bikes:1,d:0}],['line','M44 124L52 96M92 124L98 92',RED,3.4],['man',196,184,{s:1.05,top:CAR,f:1,j:{eR:[13,-70],hR:[27,-80]}}],['arr',[196,74,150,60,114,86],{c:GRN}],['ring',74,104,34,GRN],ok(248,60),['key',246,132,{s:1.1,r:20}])),
 q1c84e35:two([['side',{y:142,line:0}],['tent',196,134,{s:1}],['car',34,180,{s:1.2,bikes:1,c:TEA}]],
  [['side',{y:142,line:0}],['tent',196,134,{s:1}],['car',20,180,{s:1.2,bikes:1,c:TEA}],['wind',122,78,{n:3}],['inset',206,86,84,106],['pumpgas',238,182,{s:1.5,k:.9,fc:RED}],['arr',[274,176,274,108],{c:RED}]]),
 q1snajfz:two(side(T,['car',66,180,{s:1.35,bikes:1,c:'#c8503c',d:0}]),
  side(T,['car',30,180,{s:1.25,bikes:1,c:'#c8503c'}],['line','M60 122L70 94M106 122L114 92',GRN,3.6],['ring',66,106,17,GRN],['ring',110,106,17,GRN],ok(26,30),['inset',190,14,100,84],['car',198,88,{s:.62,rack:1,c:'#c8503c'}],['bike',210,70,{s:.6,r:-38}],no(276,28)))
});
put({
 /* tracks in the road, snow */
 q1pjyukm:two([['inset',4,4,142,192],['inset',154,4,142,192],['raw','<svg x="5" y="5" width="140" height="190" viewBox="70 10 140 190">'],['persp',{env:'rural'}],['raw','</svg><svg x="155" y="5" width="140" height="190" viewBox="70 10 140 190">'],['persp',{env:'rural',w:'grey'}],['ruts',{wet:1}],['raw','</svg>']],
  [['cut',{y:78,flat:1}],['tyreF',90,78,{s:.55}],['tyreF',210,78,{s:.55}],ok(150,36),['fill','M0 104H300V200H0Z','#eaf2f7'],['cut',{y:160,wet:1}],['tyreF',90,164,{s:.5}],['tyreF',210,164,{s:.5}],['arr',[56,148,40,140],{c:'#1f6fd6',w:3}],['arr',[244,148,260,140],{c:'#1f6fd6',w:3}],no(150,130)]),
 qkxcnv2:two([['persp',{env:'mway',w:'grey'}],['ruts'],['rear',156,104,{s:.22,tail:1,c:GRY}]],
  [['fill','M0 0H300V200H0Z','#c9d6e0'],['rain'],['cut',{y:142,wet:1}],['tyreF',90,138,{s:.95}],['tyreF',210,138,{s:.95}],['ring',90,150,27,RED],['ring',210,150,27,RED],['arr',[150,20,150,60],{c:'#1f6fd6'}]]),
 qpjdl8a:two(side({...T,w:'grey'},['snowy',142],['car',66,184,{s:1.35,snow:1,d:0}],['snow']),
  side({...T,w:'grey'},['snowy',142],['car',22,184,{s:1.2,d:0}],['man',196,186,{s:.95,top:'#c8503c',f:1}],['brush',154,96,{s:1.1,r:-50}],['tag',40,38,'1',{z:20,c:GRN}],['brush',76,24,{s:.8}],['arr',[98,38,136,38],{c:GRN}],['tag',160,38,'2',{z:20,c:GRN}],['key',194,32,{s:.9}],ok(230,38))),
 qq1lr2x:two(side({...M,w:'grey'},['snowy',142],['car',62,182,{s:1.35,snow:1,c:TEA}]),
  side({...M,w:'grey'},['snowy',142],['car',30,182,{s:1.25,snow:1,c:TEA}],['arr',[104,64,104,112],{c:RED}],['wind',160,112,{n:3}],['pumpgas',248,180,{s:1.8,k:.9,fc:RED}],['arr',[212,172,212,108],{c:RED}])),
 q3j70l9:two(side({...T,w:'grey'},['snowy',142],['tyreF',98,186,{s:1.15}],['flake',178,56,{s:1.5}],['cal',226,128,{s:1.3,c:CAR}]),
  side({...T,w:'grey'},['snowy',142],['tyreF',62,186,{s:1.15}],['flake',62,34,{s:1.3}],['thermo',134,166,{k:.18,c:'#2f8fd0',s:1.3}],ok(134,40),['cal',228,104,{s:1.4,c:CAR}],['txt',228,122,'§',30],['no',262,66,{s:1.2}])),
 qaz1816:two(side({...T,w:'grey',y:140},['snowy',140],['front',150,186,{s:1.8,ice:1,d:0,c:'#c8503c'}]),
  side({...T,w:'grey',y:140},['snowy',140],['front',150,186,{s:1.8,d:0,c:'#c8503c'}],['ring',150,70,34,GRN],['ring',57,93,15,GRN],['ring',243,93,15,GRN],['ring',87,119,15,GRN],['ring',213,119,15,GRN],['scraper',30,40,{s:1.4,r:-20}],ok(276,28))),
 q1px2anz:two(side({...T,w:'grey'},['snowy',142],['smoke',52,174,{s:1.3}],['car',62,184,{s:1.25,d:0,c:TEA}],['clock',248,60,{s:1.3,t:[7,0]}]),
  side({...T,w:'grey',y:80},['smoke',38,116,{s:1.2}],['car',46,122,{s:.95,d:0,c:TEA}],['clock',204,38,{s:1,t:[7,10],sect:10}],['tag',262,40,'10 min',{z:12}],no(196,104,1.2),['line','M0 134H300','#fff',2],['car',46,188,{s:.95,c:TEA}],['arr',[174,174,234,174],{c:GRN}],ok(262,172,1.2))),
 q19wmlk1:two([['persp',{env:'town'}],['icewin',86,84,30],['cluster0']],
  [['persp',{env:'town'}],['man',196,128,{s:.5,p:'walk',f:1,top:'#f0b64a'}],['cyclist',56,150,{s:.8}],['fog',0,0,0],['raw','<g opacity=".72">'],['icewin',112,84,26],['raw','</g>'],['ring',56,116,34,RED],['ring',192,106,30,RED],no(278,26),['cluster0']]),
 qcd8n7n:two([['room',{c:'#cdd9e4',y:176}],['belted',150,176,{coat:1,s:1.18}],['flake',36,40,{s:1.2}],['flake',264,40,{s:1.2}]],
  [['room',{c:'#cdd9e4',y:176}],['belted',78,176,{coat:1,s:1}],['arr',[8,96,40,98],{c:RED}],['arr',[148,96,116,98],{c:RED}],no(78,18),['belted',222,176,{belt:'ok',s:1}],['ring',228,112,15,GRN],ok(222,18)])
});
put({
 /* engine, saving fuel */
 q1x0b8zc:two([['cluster',{lamp:['STARTSTOP'],v:0,n:0}]],
  side(T,['car',16,180,{s:1.15,brake:1}],['tl',212,176,{on:'r',s:1}],['rpm',262,60,{s:.6,v:0}],['inset',14,12,76,70],['sg','STARTSTOP',52,47,56],['smoke',118,46],no(108,44),['pumpgas',262,176,{s:1.1,k:.7,fc:GRN}])),
 qryid5n:two([['inset',4,8,94,184],['inset',103,8,94,184],['inset',202,8,94,184],['raw','<svg x="6" y="10" width="90" height="180" viewBox="75 10 90 180">'],['persp',{env:'mway'}],['raw','</svg><svg x="105" y="10" width="90" height="180" viewBox="0 0 90 180">'],['side',{...T,y:128}],['tl',68,150,{on:'r',s:.8}],['car',4,162,{s:.42}],['raw','</svg><svg x="204" y="10" width="90" height="180" viewBox="105 45 90 180"><rect x="100" y="40" width="100" height="190" fill="#cfe6bd"/>'],['slope'],['car',112,97,{r:21.4,s:.45}],['raw','</svg>']],
  side(T,['tl',250,178,{on:'r',s:1.1}],['car',116,180,{s:.8,brake:1}],['car',6,180,{s:.8,brake:1,c:ORA}],['inset',14,12,72,66],['sg','STARTSTOP',50,45,52],['pumpgas',118,78,{s:1.3,k:.35,fc:GRN}],['arr',[156,24,156,74],{c:GRN}],ok(190,40))),
 qr2ekj8:two([['openbr'],['smoke',12,116,{s:.7}],['car',18,123,{s:.62,brake:1}],['tl',100,122,{on:'r',s:.6}]],
  [['openbr'],['car',18,123,{s:.62}],['tl',100,122,{on:'r',s:.6}],['inset',180,8,110,68],['key',212,38,{s:1}],['arr',[240,56,262,42,244,24],{c:GRN}],['smoke',44,62,{s:1}],no(34,60),ok(278,60)]),
 qpcj39f:two([['room',{c:'#39434f',y:180,g:'#20272f'}],['rpm',92,100,{s:1.5,v:.8}],['inset',168,32,118,136,'#e6eef5'],['gears',228,98,{s:1.7}]],
  [['room',{c:'#39434f',y:180,g:'#20272f'}],['rpm',92,100,{s:1.5,v:2.2,z:[2,2.5]}],['inset',168,32,118,136,'#e6eef5'],['gears',228,98,{s:1.7,on:4}],ok(150,30)]),
 qpie9pm:two([['persp'],['rear',146,102,{s:.26,c:ORA}],['tl',188,104,{on:'o',s:.22}],['front',88,112,{s:.36,c:GRY}]],
  [['persp'],['rear',146,102,{s:.26,c:ORA}],['zone','M134 80L52 200H256L150 80Z',GRN,.25],['arr',[150,190,148,112],{c:GRN}],['graph',66,46,{s:1.05}],ok(108,22),['graph',234,46,{s:1.05,jag:1}],no(276,22)]),
 qy7w61c:two([['persp',{env:'town'}],['tl',252,178,{on:'g',s:1.15}],['inset',10,116,90,78,'#e6eef5'],['gears',55,156,{s:1.1}]],
  [['persp',{env:'town'}],['tl',252,178,{on:'g',s:1.15}],['fill','M10 96H204V194H10Z','#20272f'],['rpm',58,146,{s:.92,v:2.3,z:[2,2.5]}],['fill','M112 102H198V188H112Z','#e6eef5'],['gears',155,146,{s:1.15,on:3}],ok(30,30)]),
 qhk3eqt:two(side({...T,y:134},['car',10,176,{s:.9}],['tl',272,170,{on:'r',s:.9}]),
  side({...T,y:134},['car',10,176,{s:.9}],['tl',272,170,{on:'r',s:.9}],['arr',[124,162,250,162],{c:GRN}],['pedal',54,54,{s:.62,up:1}],['inset',116,8,72,92,'#e6eef5'],['gears',152,54,{s:1.1,on:4}],ok(100,24),['pumpgas',214,78,{s:1.2,k:.12,fc:GRN}])),
 q8sqde4:two([['persp',{env:'rural'}],['tl',168,92,{on:'r',s:.3}],['cluster0']],
  [['persp',{env:'rural'}],['tl',168,92,{on:'r',s:.3}],['ring',168,62,17,RED],['zone','M137 90L88 176H208L146 90Z',GRN,.3],['pedal',52,50,{s:.62,up:1}],['gears',240,56,{s:1.1,on:5}],ok(278,110),['cluster0']]),
 /* trailers */
 q1jlkibp:two([...tow('town',150,166,{},'trailer',{load:'tiles',braked:1}),['tag',210,102,'1400 kg'],['tag',88,92,'1600 kg']],
  [...tow('town',150,180,{},'trailer',{load:'tiles',braked:1}),['tag',210,124,'1400 kg'],['tag',88,108,'1600 kg'],['reg',90,46,{s:1.2,t:'1800 kg'}],['ring',107,66,28,GRN],['txt',206,56,'1600 ≤ 1800',15,GRN],ok()]),
 qav63pi:two(side({...T,y:104},['trailerRear',52,164,{s:.8}],['trailerRear',150,170,{s:1.15}],['trailerRear',250,162,{s:.72}],['tag',52,112,'500 kg',{z:10}],['tag',150,100,'1200 kg',{z:10}],['tag',250,112,'300 kg',{z:10}]),
  side({...T,y:104},['trailerRear',52,164,{s:.8,t:'12-AUE-3'}],['trailerRear',150,170,{s:1.15,t:'WE-34-OU',own:1}],['trailerRear',250,162,{s:.72,t:'12-AUE-3'}],['tag',52,112,'500 kg',{z:10}],['tag',150,100,'1200 kg',{z:10,c:GRN}],['tag',250,112,'300 kg',{z:10}],['ring',150,157,27,GRN],['tag',150,34,'> 750 kg',{z:14,c:GRN}],['arr',[150,46,150,88],{c:GRN}])),
 q10w4mn1:two([...tow('mway',166,166,{c:TEA},'trailer',{load:'planks',over:40}),['line','M73 126V92M33 124V92',DRK,1.2],['dim',33,98,73,98,'1,5 m',{dy:-15}]],
  [...tow('mway',166,166,{c:TEA},'trailer',{load:'planks',over:40,board:1}),['ring',30,130,24,GRN],ok(64,88),['inset',206,12,82,66],['line','M206 40H246',"#d9b277",9],['fill','M240 40L258 44L254 66L242 58Z',RED],no(274,28,.9)]),
 q13pwe1u:two([['garage'],['trailerRear',154,166,{s:1.7}],['tag',154,68,'1200 kg']],
  [['garage'],['trailerRear',154,166,{s:1.7,t:'WE-34-OU',own:1}],['tag',154,68,'1200 kg'],['ring',154,146,38,GRN],ok(214,146),['tag',262,34,'> 750 kg',{c:GRN,z:11}]]),
 q10yc732:two(side({...L,y:104},TR({pl:1})),side({...L,y:104},['trailerRear',84,166,{s:1.35,pl:1}],['ring',84,150,46,RED],no(84,60,1.2),['trailerRear',218,166,{s:1.35,t:'12-AUE-3',tail:1}],['line','M176 104H262M176 98H262M180 92H258','#caa062',5],ok(218,60,1.2))),
 qb71689:two(tow('town',168,172,{c:GRY},'trailer',{load:'leaves'}),[...tow('town',168,172,{c:GRY},'trailer',{load:'leaves',net:1}),['ring',108,128,42,GRN],ok(164,84)])
});
put({
 /* tyres */
 q1uayqfs:two(side(T,['car',22,180,{s:1.3,box:1,pas:1,r:-2}],['pump',236,168,{s:1.1}]),
  side(T,['car',14,180,{s:1.2,box:1,pas:1}],['ring',43,168,17,GRN],['book',230,58,{s:1.05,hit:1}],['pump',226,180,{s:1,a:30}],['arr',[270,180,270,124],{c:GRN}])),
 q1tggpyf:two(side(M,['car',56,180,{s:1.35,box:1,pas:1,c:TEA}]),
  [['desk'],['book',98,92,{s:1.75,hit:1}],['tyreF',220,176,{s:1.05}],['pump',270,110,{s:.7,a:40}],ok(26,24)]),
 qk64jz4:two(side({...T,y:120},['rear',150,172,{s:1.35,c:ORA}],['bags',150,118,{s:.01}],['bags',150,192,{s:1}],['man',40,186,{s:1.02,top:CAR}],['man',72,188,{s:.94,top:'#b9476a',hair:'#8a5a33'}],['man',236,188,{s:.72,top:TEA}],['man',264,188,{s:.62,top:'#f0b64a'}]),
  side({...T,y:120},['rear',84,176,{s:1.3,c:ORA}],['ring',34,164,18,GRN],['ring',134,164,18,GRN],['book',224,74,{s:1.25,hit:1}],['arr',[196,184,196,136],{c:GRN}],['pump',240,186,{s:.95,a:35}])),
 qlb7jdf:two(side({...M,y:138},['pumpgas',40,136,{s:1.5}],['tyreF',120,186,{s:1.15}],['pump',224,176,{s:1.45,a:30}]),
  [['inset',4,4,142,192,'#fbe7df'],['inset',154,4,142,192,'#dfeefa'],['tyreF',58,150,{s:.95}],['thermo',118,128,{k:.95,s:1}],['txt',58,182,'+0,3 bar',15,RED],no(24,24),['tyreF',210,150,{s:.95}],['thermo',268,128,{k:.2,s:1,c:'#2f8fd0'}],['pump',216,192,{s:.55}],ok(174,24)]),
 qcd9l1f:two([['garage'],['car',96,118,{s:1.02,d:0,c:GRY}],['inset',10,102,62,92],['tyreF',41,188,{s:.68,worn:1}],['paper',264,84,{s:.62}]],
  side(T,['car',14,180,{s:1.1,c:GRY,d:0}],['ring',40,170,17,RED],['man',184,186,{s:1.1,top:CAR,f:1,j:{eR:[13,-68],hR:[28,-62]}}],['arr',[150,96,90,110,54,150],{c:RED}],['paper',256,64,{s:.9}],['cal',256,150,{s:.9}],ok(216,54))),
 q10kmo76:two([['fill','M0 0H300V200H0Z','#c9d6e0'],['fill','M0 160H300V200H0Z','#717a86'],['fill','M0 156H300V166H0Z','#8fc4e2'],['tyreF',52,164,{s:1.05}],['tyreF',150,164,{s:1.05,p:'high'}],['tyreF',248,164,{s:1.05,p:'low',worn:1}],['rain']],
  [['fill','M0 0H300V200H0Z','#c9d6e0'],['fill','M0 160H300V200H0Z','#717a86'],['fill','M0 156H300V166H0Z','#8fc4e2'],['tyreF',52,164,{s:.8}],['tyreF',122,164,{s:.8,p:'high'}],['tyreF',226,158,{s:1.3,p:'low',worn:1}],['fill','M176 158Q226 148 276 158V166H176Z','#5fa9cf'],['arr',[196,184,196,166],{c:RED}],['arr',[256,184,256,166],{c:RED}],['ring',226,150,44,RED],['no',226,186]]),
 q1lofrpd:two(side({...T},['car',46,180,{s:1.5,flat:1,d:0,c:'#c8503c'}],['pump',262,122,{s:.9,a:-100}]),
  side({...M},['car',10,176,{s:1.05,flat:1,c:'#c8503c'}],['tyreF',222,150,{p:'low',s:1.02,edge:1}],['arr',[172,60,186,76],{c:RED}],['arr',[272,60,258,76],{c:RED}],['raw','<path d="M112 150l-6 -14l13 8l5 -15l5 15l13 -7l-6 13l14 5l-14 5l5 12l-12 -6l-5 12l-5 -12l-12 6l6 -12l-14 -5Z" fill="#ffb000" stroke="#d62839" stroke-width="2" transform="translate(-14 10)"/>'],['pumpgas',270,196,{s:.9,k:.9,fc:RED}])),
 q1f08b4o:two([['persp',{env:'mway',w:'grey'}],['ruts',{wet:1}],['rear',154,110,{s:.3,tail:1,c:ORA}],['rain'],['cluster0']],
  [['fill','M0 0H300V200H0Z','#c9d6e0'],['rain'],['fill','M0 158H300V200H0Z','#717a86'],['fill','M0 154H48V164H0ZM128 154H300V164H128Z','#8fc4e2'],['tyreF',88,162,{s:1.15}],['arr',[56,158,38,146,26,128],{c:'#1f6fd6'}],['arr',[120,158,138,146,150,128],{c:'#1f6fd6'}],['speedo',226,86,{s:1.2,v:60}],['arr',[270,34,246,20,222,24],{c:GRN}],ok(24,26)]),
 q1jb2uam:two(side({...T,w:'grey'},['tyreF',72,186,{s:1.15}],['tyreF',228,186,{s:1.15}],['flake',72,34,{s:1.2}],['raw','<circle cx="228" cy="34" r="12" fill="#ffc93c"/><path d="M228 14v-6M228 54v6M208 34h-6M248 34h6M214 20l-4 -4M242 20l4 -4M214 48l-4 4M242 48l4 4" stroke="#ffb000" stroke-width="3" stroke-linecap="round"/>'],['thermo',150,164,{s:1.25,k:.02,c:GRY}]),
  [['fill','M0 0H300V104H0Z','#f3ead8'],['fill','M0 104H300V200H0Z','#cfe4f6'],['line','M0 104H300','#2f8fd0',2.4],['thermo',150,160,{s:1.7,k:.48,c:'#2f8fd0'}],['tag',216,104,'7 °C',{z:18,c:'#1f6fd6'}],['arr',[216,124,216,184],{c:'#1f6fd6',w:6}],['tyreF',60,192,{s:.62}],['flake',98,140,{s:.8}],['flake',262,150,{s:.9}],['ok',98,176,{s:1.1}]]),
 qph8w32:two(side({...T},['car',14,180,{s:1.2,d:0,c:TEA}],['man',196,184,{p:'kneel',s:1.05,f:1,top:'#8a5ab0'}],['pump',250,176,{s:1.1}]),
  side({...T},['tyreF',48,186,{s:1}],['pump',118,180,{s:1,a:10}],['cal',182,64,{s:1.2}],['ring',177.5,59,9,GRN],['cal',182,148,{s:1.2}],['ring',177.5,143,9,GRN],['arr',[222,58,244,102,222,144],{c:GRN}],['car',222,40,{s:.5,box:1}],ok(26,26))),
 qrxemhs:two([['room',{c:'#dfe8f0',y:196}],['profile',0,160,{d:2,u:15}],['gauge',84,160,{d:2,u:15,t:'2 mm'}]],
  [['room',{c:'#dfe8f0',y:196}],['profile',0,166,{d:2,u:26}],['line','M0 124.4H300',RED,2.4],['tag',44,102,'1,6 mm',{c:RED}],['dim',150,166,150,114,'2 mm',{dy:-52,z:16,c:GRN}],ok(200,62,1.3),['raw','<path d="M262 34q-10 14 0 18q10 -4 0 -18Z" fill="#3f9fd6"/>'],['txt',262,76,'!',20,'#e08a00']])
});
put({
 /* documents */
 qz5r2e0:two([['desk'],['licence',100,98,{s:1.15,hair:'#c9ced5',top:'#5f7a4a'}],['cal',242,70,{s:1.3,t:'75',c:'#8a5ab0'}],['key',240,140,{s:1.2,r:30}]],
  [['room',{c:'#e3eef0',y:168}],['man',214,192,{s:1.45,top:'#f4f6f8',hair:'#2b2b2b',f:1}],['line','M206 96Q214 112 206 124Q202 132 208 132',DRK,2.4],['man',268,192,{s:1.35,top:'#5f7a4a',hair:'#c9ced5',f:1}],['paper',78,84,{s:1.5,c:GRN}],['heart',58,136,{s:1.1}],['line','M74 138l5 5l9 -11M100 138H116',GRN,3],ok(128,28),['licence',70,176,{s:.3,cat:'B',hair:'#c9ced5'}]]),
 qr0squz:two(side(T,['car',14,180,{s:1.25}],['man',198,184,{s:1.05,cap:1,vest:1,top:'#1b2f5b',f:1}]),
  side(T,['car',8,180,{s:1.15}],['man',164,184,{s:1.05,cap:1,vest:1,top:'#1b2f5b',f:1}],['arr',[100,126,140,62,192,62],{c:GRN}],['licence',242,60,{s:.62}],['ring',242,60,46,GRN],ok(276,130))),
 q1xqyrdd:two(side(T,['moped',156,182,{rider:0,p:'yel',s:2}],['licence',76,62,{s:.9,cat:'B'}]),
  side(T,['moped',166,182,{p:'yel',s:1.9,helm:1}],['licence',76,62,{s:.9,cat:'B'}],['tag',76,132,'B = B + AM',{z:16,c:GRN}],ok(152,40))),
 qz81qwr:two(side({...T,w:'grey'},['moped',14,182,{rider:0,p:'yel',s:1.6}],['man',150,184,{s:1.15,top:BRN}],['man',222,184,{s:1.2,cap:1,vest:1,top:'#1b2f5b',f:1,j:{eR:[13,-64],hR:[24,-60]}}],['licence',186,108,{s:.3}]),
  side({...T,w:'grey'},['moped',14,182,{p:'yel',s:1.6}],no(52,64,1.6),['licence',216,62,{s:.95,cat:'AM'}],['line','M140 16L292 108M292 16L140 108',RED,6],['man',160,184,{p:'walk',s:.7,top:BRN}],['arr',[186,180,226,180],{c:GRN}],ok(250,176)),),
 qc5mt9f:two([['side',{env:'town',y:96,line:0}],['seats',146,146,{n:12,s:1.02}],['licence',62,48,{s:.62}]],
  [['side',{env:'town',y:96,line:0}],['seats',146,146,{n:12,ok:9,s:1.02}],['licence',62,48,{s:.62}],['tag',186,40,'12 > 9',{z:18,c:RED}],no(256,40,1.3)]),
 q1tmthyw:two(side(T,['van',34,180,{s:1.42,c:TEA}],['licence',250,48,{s:.52}]),
  [['side',{env:'town',y:96,line:0}],['seats',150,146,{n:9,ok:9,s:1.02}],['licence',62,48,{s:.62}],['tag',196,44,'1 + 8',{z:22,c:GRN}],ok(262,44)]),
 qaumipt:two([['drive'],['car',146,152,{s:.82,d:0,c:'#c8503c'}],['cal',36,46,{s:1}]],
  [['drive'],['car',146,152,{s:.82,d:0,c:'#c8503c'}],ok(196,96),['inset',10,8,110,72],['paper',46,44,{s:.62,c:CAR}],['euro',86,50,{s:1.1}],['line','M22 70L108 18',RED,5],['car',206,192,{s:.6,c:'#c8503c'}],no(188,180)]),
 q354on0:two(side(T,['pole',216,178,{s:1.7}],['car',60,180,{s:1.28,c:TEA}],['raw','<path d="M206 146l4 -12l4 12l10 -4l-6 9l9 7l-11 0l-2 12l-6 -10l-10 4l6 -9l-8 -8Z" fill="#ffb000" stroke="#d62839" stroke-width="1.6"/>']),
  side(T,['pole',196,178,{s:1.7}],['car',30,180,{s:1.2,c:TEA}],['paper',58,52,{s:.85,c:CAR}],['arr',[92,46,170,40,194,76],{c:GRN}],['euro',232,130,{s:1.2}],ok(262,130),['ring',166,156,20,RED],['line','M116 86L150 132',RED,3],no(120,100))),
 q1q1dhk5:two([['garage'],['car',96,118,{s:1.02,d:0}],['man',40,186,{s:1.05,top:'#5a6675'}],['man',266,186,{s:1.05,top:'#3f6f8f',f:1}],['paper',154,34,{s:.5}]],
  side(T,['car',10,182,{s:1.05,d:0}],['man',168,186,{s:1.2,top:CAR,f:1,j:{eR:[14,-68],hR:[28,-66]}}],['reg',240,56,{s:1}],['arr',[236,92,220,120,190,124],{c:GRN}],ok(214,170),['paper',52,52,{s:.8}],['cal',104,50,{s:.8}])),
 qszcv1e:two([...tow('rural',150,166,{},'trailer',{load:'planks',over:4,braked:1}),['tag',212,102,'2000 kg'],['tag',90,102,'1200 kg']],
  [...tow('rural',150,180,{},'trailer',{load:'planks',over:4,braked:1}),['tag',212,122,'2000 kg'],['tag',90,122,'1200 kg'],['inset',14,8,272,76],['txt',98,40,'2000 + 1200',17],['txt',98,66,'= 3200 kg',19,GRN],['licence',222,40,{s:.4}],['txt',222,77,'≤ 3500 kg',12],ok(264,24,.9)]),
 q14ut2c0:two([['fill','M0 0H300V200H0Z','#717a86'],['fill','M0 0H300V14H0ZM0 186H300V200H0Z','#cfe6bd'],['line','M8 100H300','#fff',2.4],['combo',172,146,{s:1.5,c:'#c8503c',back:1}],['tag',216,84,'2000 kg'],['tag',92,84,'1200 kg'],['licence',36,34,{s:.4}]],
  [['fill','M0 0H300V200H0Z','#717a86'],['fill','M0 0H300V14H0ZM0 186H300V200H0Z','#cfe6bd'],['line','M8 100H300','#fff',2.4],['combo',172,146,{s:1.5,c:'#c8503c',back:1}],['line','M58 104V96H262V104','#fff',3],['tag',160,84,'3200 kg',{z:16}],['tag',160,46,'≤ 3500 kg',{z:16,c:GRN}],['licence',54,44,{s:.56}],ok(238,46)]),
 qz104qi:two([...tow('town',160,166,{c:'#8a5ab0'},'trailer',{load:'crates'}),['tag',100,98,'500 kg'],['licence',240,52,{s:.62}]],
  [...tow('town',160,166,{c:'#8a5ab0'},'trailer',{load:'crates'}),['tag',100,98,'500 kg'],['licence',240,52,{s:.62}],['tag',100,60,'≤ 750 kg',{c:GRN,z:15}],ok(160,60)])
});

put({
 /* corrected facts */
 q1h24phl:two([['persp',{env:'mway'}],['truckRear',158,142,{s:.42}],['rear',134,96,{s:.13,c:GRY}],['rear',48,142,{s:.62}]],
  [['persp',{env:'mway'}],['truckRear',158,142,{s:.42}],['rear',134,96,{s:.13,c:GRY}],['rear',48,142,{s:.62,haz:1}],['ring',22,121,14,GRN],['ring',74,121,14,GRN],['phone',250,66,{t:'112',call:1,s:1.6}],['ok',84,70,{s:1.2}]]),
 quo7th0:two([['cluster',{v:80,n:2.2}],['batt',150,112,42]],
  [['side',{y:120}],['fill','M60 158H300V200H60L36 158Z','#8b949f'],['car',66,188,{s:1.05,haz:1}],['sign',222,170,{k:'P',z:42,h:92}],['inset',10,8,66,60],['batt',43,38,44],['phone',106,46,{s:1.1,call:1}],['van',236,150,{s:.4,win:0,c:'#f6c500',b:'#2b323c'}],ok(144,28)]),
 q142z6a8:two([['nbend'],['cluster0']],[['nbend',{lit:1}],['arr',[150,164,166,112,70,93],{c:GRN,w:4}],['cluster0'],ok(276,26)])
});

/* driver view with a road sign on the right-hand verge */
const dv=(o,k,...p)=>[['persp',o],...p,['sign',250,178,{k,z:88,h:112}]];
const TW={env:'town'},MW={env:'mway'},NT={env:'town',w:'night'};
const spd=(v,x=70,y=62,o={})=>['speedo',x,y,{v,...o}];
/* car seen from above */
const tc=(x,y,r,o={})=>['topc',x,y,{r,s:.72,...o}];
const raw=(s,x=0,y=0,k=1,r=0)=>['raw',`<g transform="translate(${x} ${y})${r?` rotate(${r})`:''} scale(${k})">${s}</g>`];
/* things that are used in a few pictures only, 0,0 = on the ground or in the middle */
const CARB='<rect x="-54" y="-108" width="108" height="92" rx="12" fill="#f6f4ee" stroke="#0004"/><rect x="-38" y="-94" width="76" height="34" rx="5" fill="#9cc3e0"/><rect x="-54" y="-44" width="108" height="24" fill="#4f86c6"/><rect x="-54" y="-40" width="9" height="18" fill="#e5383b"/><rect x="45" y="-40" width="9" height="18" fill="#e5383b"/><rect x="-40" y="-18" width="12" height="18" fill="#262b33"/><rect x="28" y="-18" width="12" height="18" fill="#262b33"/>',
 TRAC=c=>`<rect x="-40" y="-52" width="20" height="52" rx="4" fill="#262b33"/><rect x="20" y="-52" width="20" height="52" rx="4" fill="#262b33"/><rect x="-22" y="-66" width="44" height="50" rx="4" fill="${c}" stroke="#0004"/><path d="M-24 -100H24V-62H-24Z" fill="#cfe6f7" stroke="#2b323c" stroke-width="3"/><rect x="-28" y="-106" width="56" height="7" rx="2" fill="#e9edf2"/><circle cx="0" cy="-80" r="8" fill="#5b3a24"/><path d="M0 -50L14 -26H-14Z" fill="#d62839" stroke="#fff" stroke-width="2"/>`,
 CAM='<rect x="-16" y="-11" width="32" height="22" rx="4" fill="#2b323c"/><rect x="-6" y="-15" width="12" height="5" rx="1.5" fill="#2b323c"/><circle r="8" fill="#9cc3e0" stroke="#e9edf2" stroke-width="2"/>',
 BAG='<path d="M-9 0h18l-2 -26h-14Z" fill="#f0b64a" stroke="#0004"/><path d="M-5 -26q5 -10 10 0" fill="none" stroke="#8a6a20" stroke-width="2"/>',
 CART='<path d="M0 0V-44M0 -4H26" stroke="#5a6675" stroke-width="3"/><circle cx="4" cy="-3" r="4" fill="#262b33"/><rect x="3" y="-24" width="22" height="19" fill="#c99a5b" stroke="#0004"/><rect x="5" y="-39" width="17" height="14" fill="#b98648" stroke="#0004"/>',
 CUPB='<rect x="0" y="-62" width="34" height="60" rx="2" fill="#b98648" stroke="#0004"/><path d="M17 -62V-2" stroke="#0004"/><circle cx="13" cy="-32" r="1.6" fill="#262b33"/><circle cx="21" cy="-32" r="1.6" fill="#262b33"/>',
 SUN='<circle r="12" fill="#ffc93c"/><path d="M0 -17v-5M0 17v5M-17 0h-5M17 0h5M-12 -12l-4 -4M12 -12l4 -4M-12 12l-4 4M12 12l4 4" stroke="#ffb000" stroke-width="3" stroke-linecap="round"/>',
 BOX='<rect x="-13" y="-20" width="26" height="20" fill="#c99a5b" stroke="#0004"/><path d="M0 -20V0" stroke="#e9d3ad" stroke-width="4"/>';

/* ========== batch 2: exam mix, motorway, lights, overtaking, parking ========== */
put({
 q1od5pkz:two(dv({},'B3',['cross']),dv({},'B3',['cross'],['zone','M134 82L60 200H262L148 82Z',GRN,.3],['arr',[150,190,146,98],{c:GRN,w:6}],['car',2,120,{s:.5,c:ORA}],no(34,86))),
 q1roznb5:two([['persp',{env:'town',bus:1,w:'grey'}],['rear',133,104,{s:.2,c:GRY,brake:1}],['rear',122,120,{s:.32,c:'#c8332f',brake:1}],['rear',104,154,{s:.6,c:TEA,brake:1}]],
  [['persp',{env:'town',bus:1,w:'grey'}],['rear',133,104,{s:.2,c:GRY,brake:1}],['rear',122,120,{s:.32,c:'#c8332f',brake:1}],['rear',104,154,{s:.6,c:TEA,brake:1}],['zone','M143 84L156 200H262L150 84Z',RED,.45],no(180,150,1.8),['inset',204,8,88,70],['busRear',248,72,{s:.42}],ok(284,16)]),
 qmsxpxb:two([['side',{env:'town',y:142,line:0}],['van',10,186,{s:1.06,c:'#c8d3dc',b:RED}],['inset',192,10,100,76],['seats',242,48,{n:9,s:.66}]],
  [['side',{env:'town',y:96,line:0}],['seats',90,146,{n:9,ok:9,s:1.02}],['tag',212,146,'1 + 8',{z:20,c:GRN}],['licence',60,48,{s:.62}],ok(266,146),['van',150,90,{s:.7,c:'#c8d3dc',b:RED}]]),
 qqzi6x8:two(side({y:142},['caravan',159,178],['car',162,178,{ball:1,c:TEA}]),
  side({y:142},['caravan',159,178],['car',162,178,{ball:1,c:TEA}],spd(80,64,56,{max:160}),['sg','A80',154,46,60],ok(196,24))),
 qhvw4m9:two([['persp',NT],['inset',196,10,92,80,'#1b222c'],['sg','CITY',242,50,64],['cluster0']],
  side({...T,w:'night'},['car',20,180,{s:1.1,head:1,tail:1}],['inset',20,14,84,76],['sg','LOW',62,52,58],ok(104,20),['inset',188,14,84,76],['sg','CITY',230,52,58],no(272,20))),
 /* officer */
 q19eyevd:two([['persp',TW],['cross'],['cop',150,150,{p:'side',s:1.15}]],
  [['xr'],tc(166,172,0),['copt',150,100,{r:90}],['arr',[166,146,166,22],{c:GRN,w:5}],tc(40,116,90,{c:ORA}),no(72,116),tc(260,84,-90,{c:GRY}),no(228,84),ok(196,24)]),
 q1ikqy6x:two([['persp',TW],['cross'],['cop',140,150,{p:'up',s:1.1}]],
  [['xr'],['copt',150,100,{up:1,s:1.3}],tc(166,168,0),tc(134,32,180,{c:ORA}),tc(40,116,90,{c:TEA}),tc(260,84,-90,{c:GRY}),no(196,160),no(104,40),no(78,146),no(224,54)]),
 qnpkkq:two(side(T,['car',30,180,{s:1.2,pas:1}],['sign',240,172,{k:'E1',z:76,h:106}]),
  side(T,['car',14,180,{s:1.2}],['man',178,186,{s:.86,p:'walk',top:'#b9476a',hair:'#8a5a33'}],['arr',[62,120,100,88,160,108],{c:GRN}],['sign',250,172,{k:'E1',z:72,h:106}],ok(150,60,1.2))),
 qqyl20y:two(dv({},'F1',['cyclist',150,136,{s:.62}]),dv({},'F1',['cyclist',168,140,{s:.66}],['arr',[128,192,86,140,136,98],{c:GRN,w:6}],ok(60,116),['inset',10,8,92,62],['rear',36,64,{s:.4,c:GRY}],['rear',74,60,{s:.34,c:ORA}],no(100,16))),
 qxdykxm:two([['room',{c:'#e3eef0',y:182}],['arm',150,96]],[['room',{c:'#e3eef0',y:182}],['arm',150,112,{press:1}],['arr',[216,30,190,34,178,66],{c:GRN,w:6}],ok()]),
 qla6qb9:two([['persp',{w:'grey',wet:1}],['rear',150,122,{s:.44,tail:1,c:'#8a5ab0'}],['rain'],['cluster0'],['tag',218,104,'80 m']],
  [['persp',{w:'grey'}],['rear',150,122,{s:.44,tail:1,c:'#8a5ab0'}],['rain'],['cluster0'],['inset',12,10,82,76],['sg','FOGR',53,48,58],no(94,18),['tag',218,104,'80 m',{c:RED}],['tag',240,46,'< 50 m',{z:16}],['fog',.5,0,0]]),
 q1x5e94s:two([['persp',MW],['hecto',246,186,{s:2.1}]],
  [['persp',MW],['rear',230,146,{s:.5,haz:1,d:0}],['hecto',276,190,{s:1.5}],['inset',10,10,150,66],['phone',36,43,{s:.86,call:1}],['speech',104,40,'12,3',{s:1.4}],['arr',[254,112,206,64,166,46],{c:GRN}],ok()]),
 qs69lkp:two(dv({...TW,one:1},'ONEWAY'),dv({...TW,one:1},'ONEWAY',['arr',[150,192,144,100],{c:GRN,w:7}],['rear',84,150,{s:.5,c:ORA}],['inset',10,8,82,66],['front',50,68,{s:.52,c:GRY}],no(92,16))),
 q9uj6to:two([['tee'],['rear',186,196,{s:.5,c:GRY}],['sign',150,97,{k:'ONEWAY_L',z:64,h:52}]],
  [['tee'],['sign',150,97,{k:'ONEWAY_L',z:64,h:52}],['car',282,120,{s:.5,f:1,c:GRY}],['arr',[176,190,184,140,266,130],{c:RED,w:6}],no(236,166,1.6),['arr',[90,150,40,150],{c:GRN}],['arr',[204,110,150,110],{c:GRN,w:3}]]),
 q1jdu7iz:two(side(T,['car',20,180,{s:1.15}],['sign',232,176,{k:'P_CARAVAN',z:96,h:104}]),
  side(L,['caravan',174,184,{s:.96}],ok(56,88,1.2),['car',182,190,{s:.72,d:0}],no(214,132),['sign',256,142,{k:'P_CARAVAN',z:84,h:88}])),
 q1bpbb1g:two(side(T,['moped',96,182,{p:'blue',s:1.9,helm:1}]),side(T,['moped',30,182,{p:'blue',s:1.7,helm:1}],['speedo',218,78,{s:1.4,v:25,max:60}],ok(276,24),['arr',[118,170,176,170],{c:GRN}])),
 qp6p2gc:two([['room',{c:'#dfe8f0',y:182}],...[0,1,2,3].flatMap(i=>[['tyreF',40+i*73,176,{s:.86,worn:i===2}],['tag',40+i*73,56,i===2?'1,4 mm':'3 mm']])],
  [['room',{c:'#dfe8f0',y:182}],...[0,1,2,3].flatMap(i=>[['tyreF',40+i*73,176,{s:.86,worn:i===2}],['tag',40+i*73,60,i===2?'1,4 mm':'3 mm',{c:i===2?RED:GRN}]]),['ring',186,126,46,RED],['tag',150,20,'≥ 1,6 mm',{z:16}],no(230,20)]),
 qpoyfsb:two(dv({},'UROUTE'),[['umap'],['car',10,132,{s:.34}],['arr',[56,112,70,48,154,50],{c:GRN,w:5}],['arr',[190,50,232,60,240,104],{c:GRN,w:5}],['sg','UROUTE',150,28,38],no(153,152)]),
 q1rztcz8:two([['erf'],['man',118,132,{s:.42,top:BRN,p:'walk'}],['man',156,128,{s:.38,top:TEA,f:1}],['ball',140,134,{s:.7}],['sign',252,180,{k:'WOONERF',z:92,h:108}]],
  [['erf'],['zone','M100 90H184L290 196H-10Z',GRN,.25],['man',108,140,{s:.5,top:BRN,p:'walk'}],['man',160,132,{s:.44,top:TEA,f:1}],['ball',138,142,{s:.8}],ok(128,64),['sign',252,180,{k:'WOONERF',z:92,h:108}],['tag',50,176,'15 km/h',{z:15}]]),
 /* motorway and similar */
 q123upki:two([['persp',{env:'rural',solid:1}],['trailerRear',150,142,{s:.6,t:'12-AUE-3'}],['sign',206,150,{k:'AUTOWEG',z:44,h:70}],['sign',264,180,{k:'A100',z:64,h:100}]],
  [...tow('rural',150,172,{},'trailer',{load:'crates'}),['speedo',70,58,{v:90,s:1.05,max:160}],ok(134,24),['sg','A100',226,48,64],['line','M196 78L256 18',RED,6]]),
 qycl1rp:two(dv({solid:1},'AUTOWEG'),dv({solid:1},'AUTOWEG',['arr',[160,190,150,118,96,112,40,186],{c:RED,w:6}],no(98,92,1.4),['inset',8,8,74,62],['rear',45,64,{s:.44,c:TEA}],['arr',[66,24,66,58],{c:RED,w:3}])),
 q1a34b4g:two([['buslane'],tc(40,66,90,{s:.95,brake:1}),tc(100,66,90,{s:.95,c:GRY,brake:1}),tc(160,66,90,{s:.95,c:ORA,brake:1}),tc(220,66,90,{s:.95,c:TEA,brake:1}),tc(278,66,90,{s:.95,c:'#c8332f',brake:1})],
  [['buslane',{x:246}],tc(40,66,90,{s:.95,brake:1}),tc(100,66,90,{s:.95,c:GRY,brake:1}),tc(160,66,90,{s:.95,c:ORA,brake:1}),tc(220,66,90,{s:.95,c:TEA,brake:1}),tc(278,66,90,{s:.95,c:'#c8332f',brake:1}),['arr',[40,84,46,132,98,136],{c:RED,w:6}],no(66,154,1.3),['bust',152,138,{r:90,s:.78}],ok(152,178,.9)]),
 q18r1dx:two([['persp',MW],raw(CARB,152,160,.62),['sign',256,178,{k:'A130',z:80,h:112}]],
  side(M,['caravan',159,178],['car',162,178,{ball:1}],['speedo',70,58,{v:90,s:1.1,max:160}],ok(134,24),['sg','A130',226,44,60],['line','M198 72L254 16',RED,6])),
 qj544md:two([['persp',MW],['gantry',{on:[[62,'MATRIX_END'],[140,'MATRIX_END'],[218,'MATRIX_END']],z:50}]],
  [['persp',MW],['gantry',{on:[[62,'MATRIX_END'],[140,'MATRIX_END'],[218,'MATRIX_END']],z:50}],['arr',[150,192,146,100],{c:GRN,w:6}],['sign',272,184,{k:'A100',z:50,h:70}],ok(232,132)]),
 qg7e3kj:two([['persp',MW],['rear',150,130,{s:.42,c:TEA}],['rear',128,104,{s:.2,c:GRY}]],
  [['persp',MW],['rear',150,130,{s:.42,c:TEA}],['inset',6,8,90,64],['front',34,64,{s:.42,c:ORA}],['rear',68,64,{s:.42}],no(92,14,.8),['inset',105,8,90,64],['raw','<svg x="107" y="10" width="86" height="60" viewBox="70 30 160 140">'],['xr'],['raw','</svg>'],no(191,14,.8),['inset',204,8,90,64],['bike',214,66,{s:.72}],['man',268,68,{s:.5,p:'walk'}],no(290,14,.8),ok(268,130,1.4)]),
 q1jc3m7s:two([['persp',{env:'mway',w:'grey'}],['ruts',{wet:1}],['cluster0']],
  [['persp',{env:'mway',w:'grey'}],['ruts',{wet:1}],['truckRear',156,176,{s:.66}],['arr',[112,146,112,180],{c:RED}],['arr',[204,146,204,180],{c:RED}],['inset',206,8,88,66],['raw','<svg x="208" y="10" width="84" height="62" viewBox="30 90 130 96">'],['fill','M0 0H300V200H0Z','#c9d6e0'],['cut',{wet:1}],['raw','</svg>']]),
 qffse9h:two([['tunnel',{door:1}],['fire',140,112,{s:.7}],['rear',150,140,{s:.52,haz:1,c:GRY}],['key',56,58,{s:1.5,r:18}]],
  [['tunnel',{door:1}],['fire',136,108,{s:.55}],['inset',10,10,140,96,'#c9d3dd'],['raw','<circle cx="62" cy="58" r="34" fill="none" stroke="#161b21" stroke-width="10"/><circle cx="62" cy="58" r="10" fill="#161b21"/><path d="M30 58H94M62 60V90" stroke="#161b21" stroke-width="8"/><circle cx="118" cy="64" r="11" fill="#8b949f"/>'],['key',118,76,{s:.9,r:180}],['ring',118,68,26,GRN],ok(150,18),['man',196,176,{s:.7,p:'walk',top:BRN}],['arr',[206,120,232,110],{c:GRN}]]),
 qcors17:two([['tunnel',{sos:1}],['rear',170,186,{s:.95}]],
  [['tunnel',{sos:1}],['rear',122,186,{s:.85,haz:1,d:0}],['man',228,166,{s:.8,top:BRN,f:1,j:{eR:[12,-70],hR:[24,-74]}}],['ring',200,82,24,GRN],['inset',12,10,78,66],['key',36,38,{s:.8}],['smoke',76,46,{s:.6}],no(70,44,.8),ok()]),
 qqslwui:two([['tunnel'],['rear',146,170,{s:.78,c:ORA}],['smoke',112,150,{s:.8}]],
  [['tunnel'],['fill','M170 104H214L300 160V196L262 196Z','#8b949f'],['rear',228,186,{s:.8,c:ORA,haz:1}],['arr',[110,186,130,140,182,150],{c:GRN,w:5}],['inset',12,10,70,64],['key',42,36,{s:.9}],['arr',[62,54,74,36,58,24],{c:RED,w:2.6}],ok()]),
 q8dt2ec:two([['tunnel',{door:1}],['fire',140,106,{s:.62}],['rear',152,122,{s:.36,brake:1,c:GRY}],['rear',118,150,{s:.55,brake:1,c:TEA}]],
  [['tunnel',{door:1}],['fire',140,106,{s:.62}],['rear',152,122,{s:.36,brake:1,c:GRY}],['rear',92,172,{s:.7,c:TEA}],['man',168,176,{s:.75,p:'walk',top:BRN}],['man',202,164,{s:.68,p:'walk',top:'#8a5ab0'}],['arr',[216,132,240,120],{c:GRN,w:6}],['ring',252,92,42,GRN],['inset',10,8,66,58],['key',42,30,{s:.8}],ok(72,14,.8)]),
 q1ocdz83:two([['persp',MW],['gantry',{on:[[62,'MATRIX_X'],[140,'MATRIX_X'],[218,'MATRIX_X']],z:40}],['sign',256,186,{k:'UROUTE',z:74,h:84}]],
  [['umap'],['sg','UROUTE',56,70,34],['sg','UROUTE',250,70,34],['sg','UROUTE',150,34,34],['car',4,132,{s:.36}],['arr',[104,58,150,56,206,58],{c:GRN,w:5}],no(153,154),ok(276,150)])
});
put({
 /* lights */
 q1eurkvv:two([['persp',{w:'grey'}],['rear',150,186,{s:1.5}],['fill','M105 157H123V167H105Z','#aeb7c2']],
  [['persp',{w:'grey'}],['fog',.35,0,200],['rear',150,186,{s:1.5,fogr:1,tail:1}],['ring',114,163,26,RED],ok()]),
 q3yuq4l:two([['persp'],['rear',90,186,{s:1.05,c:TEA}],['inset',204,12,84,176],['sg','LOW',246,46,48],['sg','FOGR',246,100,48],raw(SUN,246,154,.9)],
  [['persp'],['rear',100,176,{s:1.05,c:TEA,fogr:1}],['sg','FOGR',240,56,76],no(280,20,1.2),['tag',240,124,'< 50 m',{c:RED,z:16}],['arr',[172,150,280,150],{c:GRN}],['tag',228,172,'> 1 km',{z:15,c:GRN}]]),
 q1qtdf9i:two(side({...T,w:'night'},['lamp',30,150],['lamp',150,150],['lamp',262,150],['car',84,182,{s:1.05,c:TEA}]),
  side({...T,w:'night'},['lamp',30,150],['lamp',262,150],['car',56,182,{s:1.05,c:TEA,head:1,tail:1}],['inset',110,10,80,74],['sg','LOW',150,47,56],ok(190,16))),
 qru2td5:two([['persp',{w:'night'}],['front',98,128,{s:.44,c:GRY,lamp:'low'}],['inset',200,10,88,78,'#1b222c'],['sg','FOGF',244,49,62],['cluster0']],
  [['persp',{w:'night'}],['front',98,150,{s:.75,c:GRY,lamp:'low'}],['flash',116,92,{s:1.2}],['inset',200,10,88,78],['sg','FOGF',244,49,62],no(286,16),['sg','LOW',244,134,50],ok(272,112)]),
 q1od97ac:two([['persp',{w:'grey'}],['rear',148,112,{s:.3,tail:1}],['fog',.55,0,104],['fog',.3,104,96],['tag',206,112,'100 m']],
  [['persp',{w:'grey'}],['rear',148,112,{s:.3,tail:1}],['fog',.55,0,104],['fog',.3,104,96],['front',72,192,{s:.95,lamp:'low'}],['tag',206,124,'100 m'],['inset',12,10,82,76],['sg','LOW',53,48,58],ok(92,16),['inset',206,10,82,76],['sg','FOGR',247,46,54],no(286,16),['tag',247,82,'< 50 m',{z:11,c:RED}]]),
 q1nl4z0:two([['cluster',{lamp:['FOGR'],v:60,n:2}]],
  [['persp',{w:'grey'}],['fog',.45,0,200],['rear',126,186,{s:1.35,fogr:1,tail:1,c:TEA}],['inset',206,12,82,76],['sg','FOGR',247,50,58],['arr',[216,96,170,120,112,154],{c:RED}],['ring',94,166,22,RED]]),
 q17gi5nh:two([['persp'],['rear',150,186,{s:1.3,c:ORA}],['inset',12,12,82,76],['sg','FOGR',53,50,58]],
  [['persp',{w:'grey'}],['fog',.6,0,130],['fog',.3,130,70],['rear',98,186,{s:1.1,tail:1,fogr:1,c:ORA}],['arr',[172,186,222,112],{c:RED}],['tag',244,150,'< 50 m',{z:16}],['flake',220,40,{s:1.3}],['raw','<path d="M30 30h46M24 40h50M32 50h40" stroke="#8b98a6" stroke-width="5" stroke-linecap="round"/>'],ok(270,40)]),
 q1fpo4g0:two(side({y:128,w:'grey',wet:1},['car',10,168,{s:.9,tail:1,head:1}],['car',222,168,{s:.9,tail:1,c:ORA}],['rain'],['dim',118,184,222,184,'80 m',{dy:-14}]),
  side({y:128,w:'grey',wet:1},['car',10,168,{s:.9,tail:1,head:1}],['car',222,168,{s:.9,tail:1,c:ORA}],['rain'],['dim',118,184,222,184,'80 m',{dy:-14}],['inset',104,10,88,76],['sg','FOGR',148,48,58],no(190,16),['tag',246,40,'< 50 m',{z:15}])),
 q1jd3qi2:two([['persp'],['rear',146,102,{s:.2,c:GRY}],['fog',.22,60,50],['rear',110,192,{s:1.2,fogr:1,tail:1}],['tag',210,108,'200 m']],
  [['persp'],['rear',146,102,{s:.2,c:GRY}],['rear',110,192,{s:1.2}],['tag',210,108,'200 m',{c:GRN}],['inset',206,10,82,76],['sg','FOGR',247,48,58],['line','M212 80L282 16',RED,6],['tag',240,140,'> 50 m',{z:16}]]),
 q12n4m6b:two([['persp',{one:1}],['front',84,136,{s:.55,c:ORA}],['cluster0'],['inset',200,10,88,78,'#1b222c'],['sg','HIGH',244,49,60]],
  [['persp',{one:1}],['front',84,136,{s:.55,c:ORA}],['inset',200,10,88,78],['sg','HIGH',244,49,60],no(286,16),['cluster0'],['flash',150,160,{s:1.3}],['arr',[136,146,106,134],{c:RED}],no(150,160)]),
 q9micdn:two([['persp',TW],['front',92,138,{s:.55,c:TEA}],['inset',200,10,88,78,'#1b222c'],['sg','HIGH',244,49,62],['cluster0']],
  [['persp',TW],['front',86,148,{s:.62,c:TEA}],raw(BOX,176,128,1.1),['ring',176,116,26,RED],['txt',176,82,'!',26,'#e08a00'],['cluster0'],['flash',150,166,{s:1.4}],['arr',[134,152,108,140],{c:GRN}],['inset',208,10,80,72],['sg','HIGH',248,46,54],ok(286,16)]),
 qjdgp6t:two(side({...T,w:'night',y:120},['lamp',274,130],['rear',146,176,{s:1.5,tail:1}],['fill','M122 114H170V134H122Z','#00000088']),
  side({...T,w:'night',y:120},['rear',84,176,{s:1.15,tail:1}],['fill','M64 128H104V144H64Z','#000000aa'],no(84,60,1.2),['rear',218,176,{s:1.15,tail:1,lamp:1}],ok(218,60,1.2),['ring',218,136,25,GRN])),
 qca6yt7:two([['side',{y:112,w:'grey',line:0}],['rear',150,170,{s:1.45,c:'#8a5ab0'}],['carrier',150,172,{s:1.4}]],
  [['side',{y:112,w:'grey',line:0}],['rear',150,170,{s:1.45,c:'#8a5ab0',brake:1}],['carrier',150,172,{s:1.4,plate:'12-AUE-3',lamps:1,on:1}],['ring',98,153,17,GRN],['ring',202,153,17,GRN],ok(272,100)]),
 qtucdbv:two([['persp',MW],['portal'],raw(SUN,272,24),['cluster0']],
  [['tunnel'],['front',62,182,{s:.95,lamp:'low',c:TEA}],['inset',200,10,84,78],['sg','LOW',242,49,60],ok(284,16)]),
 q1m6wes:two([['persp',TW],['portal'],['rear',148,132,{s:.44,c:ORA}],raw(SUN,112,24,.9)],
  [['tunnel'],['front',74,170,{s:.72,lamp:'low',c:ORA}],['rear',186,180,{s:.8,tail:1}],['inset',10,8,74,68],['sg','LOW',47,42,52],ok(84,14)]),
 q6h1yww:two(side({env:'mway',y:142,line:0},['fill','M196 142V60Q196 44 216 44H300V142Z','#aeb5be'],['fill','M224 142V84Q226 66 250 66H300V142Z','#20272f'],['fill','M224 142H300V200H224Z','#39434f'],['car',44,180,{s:1.1}],raw(SUN,40,30),['raw','<circle cx="172" cy="157" r="9" fill="#fff" opacity=".7"/><circle cx="172" cy="157" r="4" fill="#fff"/>']),
  [['tunnel'],['rear',72,180,{s:.85}],no(72,74,1.3),['rear',204,180,{s:.85,tail:1}],ok(204,74,1.3),['ring',38,147,14,RED],['ring',106,147,14,RED],['inset',120,8,56,50],['sg','LOW',148,33,38]]),
 q8pagov:two([['persp'],['portal'],['rear',148,130,{s:.42,c:TEA}],raw(SUN,40,26)],
  [['tunnel'],['front',60,176,{s:.82,lamp:'low',c:GRY}],['arr',[104,146,150,150,170,160],{c:'#e0a800'}],['rear',212,184,{s:.8,tail:1}],['inset',206,8,80,70],['sg','LOW',246,43,54],ok(286,14)])
});
put({
 /* overtaking */
 q1pteff9:two(dv({w:'grey'},'F1',['cyclist',158,152,{s:.8,c:'#4f86c6'}]),
  [['fill','M0 0H300V200H0Z','#cfe6bd'],['fill','M0 26H300V174H0Z','#717a86'],['raw','<path d="M6 100H300" stroke="#fff" stroke-width="2.6" stroke-dasharray="22 16"/>'],raw('<rect x="-1.1" y="-12" width="2.2" height="24" rx="1.1" fill="#2b2f36"/><path d="M-6.5 -6.2H6.5" stroke="#2b2f36" stroke-width="1.8"/><ellipse rx="6.4" ry="4.2" fill="#4f86c6"/><circle r="3.4" fill="#6b4a2f"/>',150,150,1.6,90),['topc',36,140,{r:90}],['arr',[68,140,96,76,150,76,204,76,236,136],{c:GRN,w:5}],['dim',150,86,150,136,''],['inset',222,8,72,62],['sg','F1',258,39,50],ok(222,16)]),
 q1lghrcb:two(dv(TW,'F1',['cyclist',150,130,{s:.55,c:'#8a5ab0'}]),dv(TW,'F1',['cyclist',176,142,{s:.68,c:'#8a5ab0'}],['arr',[136,194,92,146,138,100],{c:GRN,w:6}],['inset',8,8,84,64],['icon','bike',50,40,2],ok(90,14))),
 q1d34ogg:two(dv({},'F1',['mopR',154,146,{s:.78}]),dv({},'F1',['mopR',176,146,{s:.72}],['arr',[134,194,90,146,138,100],{c:GRN,w:6}],ok(64,110),['inset',8,8,96,64],['motor',24,66,{s:.9,rider:1}],no(102,14))),
 q70sabs:two(dv({},'F3',['rear',148,128,{s:.46,c:ORA}],['cluster0']),dv({},'F3',['vanRear',86,172,{s:.62}],['rear',172,142,{s:.56,c:ORA}],['arr',[90,100,100,88,132,86],{c:GRN,w:5}],['tag',86,188,'3000 kg',{z:11}],ok(40,96))),
 q1w9qfz0:two(dv({},'F3',['truckRear',152,140,{s:.5}],['cluster0']),dv({},'F3',['truckRear',176,150,{s:.52}],['vanRear',78,176,{s:.7}],['arr',[84,98,98,88,130,84],{c:GRN,w:5}],['tag',78,188,'≤ 3500 kg',{z:11,c:GRN}],ok(28,96))),
 qarkfl4:two([['hump'],['car',58,156,{s:.5,r:-33,c:GRY}],['car',10,175,{s:.5,r:-4}]],
  [['hump'],['car',58,156,{s:.5,r:-33,c:GRY}],['car',10,175,{s:.5,r:-4}],['car',242,152,{s:.5,f:1,r:34,c:RED}],['line','M100 100L150 92L226 78',DRK,2],['arr',[34,146,58,108,96,104],{c:RED,dash:1}],no(74,72,1.2),['ring',216,142,30,RED],['txt',250,100,'?',24,RED]]),
 q3lbvee:two([['crest'],['vanRear',154,130,{s:.46}]],[['crest'],['vanRear',154,130,{s:.46}],['front',118,98,{s:.22,c:RED}],['arr',[130,192,78,150,108,112],{c:RED,w:6,dash:1}],no(66,96,1.5)]),
 q4wpgau:two([['crest'],raw(TRAC(GRN),152,134,.62)],
  [['hump'],['tractor',62,150,{s:.5,r:-36}],['car',10,176,{s:.46,r:-6}],['car',242,151,{s:.5,f:1,r:34,c:ORA}],['arr',[30,150,44,112,82,92],{c:RED,dash:1}],no(56,72,1.2),['line','M150 104V50',DRK,2],['txt',212,92,'?',26,RED]]),
 qhfh6zl:two([['crest'],['truckRear',152,132,{s:.42}],['cluster0']],
  [['hump'],['truck',40,160,{s:.36,r:-31}],['car',0,176,{s:.36,r:-2}],['arr',[172,82,210,84,262,132],{c:GRN,w:5}],ok(262,96),['arr',[20,152,34,112,82,84],{c:RED,dash:1}],no(40,86,1.2),['ring',150,104,12,RED]]),
 qg6fbxj:two([['persp'],['crest'],raw(TRAC('#c8332f'),152,126,.5),['cluster0']],
  [['crest'],raw(TRAC('#c8332f'),156,142,.6),['zone','M92 60H196V92Q140 86 92 92Z',RED,.35],['tag',210,58,'?',{z:20,c:RED}],['arr',[120,194,70,156,98,116],{c:RED,w:6,dash:1}],no(56,110,1.3)]),
 /* parking, stopping */
 q4o0a45:two(dv({solid:1},'AUTOWEG',['phone',62,70,{s:1.4,call:1}],['cluster0']),dv({solid:1},'AUTOWEG',['rear',206,142,{s:.36}],no(196,96,1.2),['inset',8,8,78,96],['phone',42,56,{s:1.2,call:1}],no(80,18),['arr',[150,190,146,102],{c:GRN}])),
 qu85f7a:two(side(L,['car',10,180,{s:1.1,pas:1}],raw(CAM,172,110,1.1),['sign',254,172,{k:'AUTOWEG',z:70,h:112}]),
  side(L,['car',6,184,{s:.95,pas:1}],raw(CAM,56,66,1.4),no(90,46),['car',216,160,{s:.72,haz:1,c:ORA,f:1}],['smoke',126,134,{s:.55}],ok(166,96),['sign',260,172,{k:'AUTOWEG',z:64,h:112}])),
 q11gi7y6:two(side(L,['car',44,180,{s:1.15,d:0}],['sign',246,172,{k:'B1',z:78,h:112}]),
  side({y:142},['car',14,186,{s:.95,d:0}],no(70,108,1.2),['fill','M124 126H214L222 141H118Z','#aab4bf'],['car',207,138,{s:.62,d:0,c:TEA,f:1}],ok(170,88),['sign',256,172,{k:'B1',z:70,h:116}])),
 q1vik2j3:two(dv({},'B1',['rear',152,136,{s:.55,c:'#8a5ab0'}]),dv({},'B1',['rear',156,146,{s:.62,c:'#8a5ab0'}],no(156,74,1.2),['inset',8,8,96,78],['sg','P',34,34,34],['car',20,80,{s:.62,c:'#8a5ab0',d:0}],ok(98,16))),
 q1ldfseg:two([['persp',{env:'town',bus:1}],['rear',128,112,{s:.26,c:TEA,brake:1}],['rear',118,132,{s:.4,c:'#8a5ab0',brake:1}],['cluster0'],['sign',256,176,{k:'BUSBAAN',z:78,h:110}]],
  [['buslane',{x:140}],tc(50,66,90,{s:.95,brake:1}),tc(116,66,90,{s:.95,c:TEA,brake:1}),tc(182,66,90,{s:.95,c:'#8a5ab0',brake:1}),['bust',236,138,{r:90,s:.8}],['arr',[50,86,50,130],{c:RED,w:5}],no(50,146,1.3),['sg','BUSBAAN',262,60,58]]),
 q1clyq94:two(side({...T,w:'grey'},['car',26,182,{s:1.15,c:'#c8503c',pas:1}],['sign',236,174,{k:'E1',z:78,h:108}]),
  side({...T,w:'grey'},['car',8,182,{s:1.05,c:'#c8503c'}],['man',150,186,{s:.8,p:'walk',top:'#f0b64a'}],ok(150,82),['bags',206,186,{s:.7}],ok(206,132),['sign',264,174,{k:'E1',z:64,h:108}])),
 q1hiytp3:two(side({...T,y:136},['car',14,178,{s:1.1,c:TEA}],['man',166,150,{s:.7,top:'#8a5ab0'}],['sign',240,168,{k:'E1',z:80,h:106}]),
  side({...T,y:136},['car',14,178,{s:1.1,c:TEA,pas:1}],['man',176,162,{s:.72,p:'walk',f:1,top:'#8a5ab0'}],['arr',[166,96,110,74,64,118],{c:GRN}],ok(110,56,1.2),['sign',252,168,{k:'E1',z:74,h:106}])),
 qko3dmx:two(side(T,['car',14,182,{s:1.1,d:0,c:GRY}],['sign',226,184,{k:'E1',z:84,h:120,sub:['ma–vr','8–18 h'],w:70}]),
  side(T,['car',14,182,{s:1.1,d:0,c:GRY}],['sign',236,184,{k:'E1',z:78,h:124,sub:['ma–vr','8–18 h'],w:66}],['cal',70,62,{s:1.7,t:'zo',c:GRN}],ok(134,40),no(278,120))),
 qr4zojf:two([['persp',TW],['rear',150,124,{s:.4,c:GRY}],['zoneb',246,184,{k:'E1',s:1.12}]],
  [['fill','M0 0H300V200H0Z','#cfe6bd'],['zone','M24 20H276V180H24Z',RED,.18],['raw','<g stroke="#717a86" stroke-width="16" fill="none"><path d="M-10 100H310M80 20V180M150 20V180M220 20V180"/></g><g fill="#e3d2b8" stroke="#0002"><path d="M96 30h36v52h-36zM166 30h36v52h-36zM96 118h36v52h-36zM166 118h36v52h-36zM34 30h30v52h-30zM34 118h30v52h-30zM236 30h30v52h-30zM236 118h30v52h-30z"/></g>'],['zoneb',30,112,{k:'E1',s:.62}],['zoneb',272,112,{k:'E1',s:.62,end:1}],['topc',220,64,{s:.6,c:GRY}],no(220,30)]),
 q1lwy7wc:two(side({...T,line:0},['kerb',146,{dash:1}],['car',34,184,{s:1.1,pas:1}],['inset',202,14,84,84],['sg','E1',244,56,70]),
  side({...T,line:0},['kerb',146,{dash:1}],['car',14,184,{s:1.1}],['man',168,186,{s:.84,p:'walk',top:TEA}],['arr',[80,124,120,92,154,112],{c:GRN}],['inset',206,14,82,82],['sg','E1',247,55,68],ok(136,54,1.2))),
 q1hcuk6k:two([['persp',TW],['rear',146,178,{s:.9,c:ORA}],['sign',252,178,{k:'E1',z:86,h:112}]],
  [['persp',TW],['rear',118,184,{s:.85,c:ORA}],['man',208,176,{s:.66,p:'walk',top:'#4b9cd3'}],['arr',[164,140,178,132,194,138],{c:GRN}],['arr',[128,104,136,88],{c:GRN}],ok(58,84,1.2),['sign',258,178,{k:'E1',z:76,h:112}]]),
 q3v7a9l:two(side({...T,line:0},['kerb',146,{dash:1}],['smoke',18,176,{s:.9}],['car',28,184,{s:1.2}],['clock',228,60,{s:1.3}]),
  side({...T,line:0},['kerb',146,{dash:1}],['smoke',18,176,{s:.9}],['car',28,184,{s:1.2}],['clock',228,56,{s:1.3,t:[12,15],sect:15}],['tag',228,108,'15 min',{c:RED}],no(120,96,1.3),['sg','E1',42,48,62])),
 qcyf6nb:two(side(T,['car',20,182,{s:1.05,d:0,c:TEA}],['man',166,186,{s:.85,p:'walk',top:'#b9476a',hair:'#8a5a33'}],raw(BAG,190,180),['sign',252,174,{k:'E1',z:74,h:108}]),
  side(T,['car',20,182,{s:1.05,d:0,c:TEA}],no(84,108,1.3),['clock',42,48,{s:1.1,t:[12,10],sect:10}],['tag',102,48,'10 min',{c:RED}],['man',156,186,{s:.85,p:'walk',top:'#b9476a',hair:'#8a5a33'}],raw(BAG,180,180),['sign',252,174,{k:'E1',z:74,h:108}])),
 qyxm9ro:two(side(T,['van',6,182,{s:.98,win:0}],raw(CART,172,184),['sign',250,174,{k:'E2',z:76,h:110}]),
  side(T,['van',6,182,{s:.98,win:0}],no(84,90,1.6),raw(CART,172,184),no(186,122),['sign',250,174,{k:'E2',z:76,h:110}])),
 qr1271b:two([['persp',TW],['rear',140,166,{s:.8,c:'#8a5ab0'}],['sign',252,178,{k:'E2',z:86,h:112}]],
  [['persp',TW],['rear',118,184,{s:.85,c:'#8a5ab0'}],['man',198,176,{s:.7,p:'walk',top:TEA}],['line','M178 176L222 118M222 176L178 118',RED,5],no(60,84,1.4),['sign',258,178,{k:'E2',z:76,h:112}]]),
 q1lgeah1:two(side({...T,w:'grey'},['car',10,182,{s:1.1,c:GRY}],['hold',172,92,{s:1,ph:{msg:1}}],['sign',256,174,{k:'E2',z:72,h:108}]),
  side({...T,w:'grey'},['car',10,182,{s:1.1,c:GRY}],no(76,106,1.4),['hold',172,92,{s:1,ph:{msg:1}}],no(200,60),['tag',76,60,'0 min',{z:18,c:RED}],['sign',256,174,{k:'E2',z:72,h:108}])),
 q19hr9fu:two(side({...T,line:0},['kerb',146],['van',14,184,{s:.95,win:0,c:'#f0b64a',b:BRN}],['man',184,186,{s:.85,p:'walk',top:BRN}],raw(BOX,206,152,.8),['inset',218,12,74,74],['sg','E2',255,49,62]),
  side({...T,line:0},['kerb',146],['van',14,184,{s:.95,win:0,c:'#f0b64a',b:BRN}],no(90,98,1.6),['line','M178 146H296',RED,6],['inset',218,12,74,74],['sg','E2',255,49,62],raw(BOX,204,188,1),no(204,164))),
 q1ert9if:two(side(M,['car',24,182,{s:1.2,pas:1,c:TEA}],['sign',240,174,{k:'E2',z:80,h:110}]),
  side(M,['car',14,182,{s:1.1,pas:1,c:TEA}],['arr',[150,170,206,170],{c:GRN}],['inset',12,10,108,76],['car',18,80,{s:.52,c:TEA}],['man',94,82,{s:.44,p:'walk'}],no(118,18),['sign',250,174,{k:'E2',z:76,h:110}])),
 q1shucnn:two(side(T,['car',16,182,{s:1.15}],['signi',238,184,{k:'E2',ic:'truck',z:80,h:118}]),
  side({...T,y:130},['car',10,170,{s:1.05}],ok(150,112,1.2),['inset',10,8,116,66],['truck',18,68,{s:.56}],no(124,16),['signi',238,184,{k:'E2',ic:'truck',z:80,h:118}])),
 q10vaero:two(side(T,['charger',30,160,{s:1.4}],['car',62,182,{s:1.05,d:0,c:TEA}],['signi',246,186,{k:'P',ic:'plug',z:72,h:120}]),
  side({...T,y:118},['charger',14,138,{s:1.1,to:[16,2]}],['car',30,158,{s:.85,d:0,c:TEA}],ok(80,92,1.2),['car',130,192,{s:.7,d:0,c:GRY}],no(170,146),['signi',254,186,{k:'P',ic:'plug',z:66,h:128}])),
 qr7u8a3:two([['desk',{c:'#cdd8e2'}],['disc',104,100,{s:1.15,t:14}],raw('<path d="M70 66Q24 40 4 22Q-16 6 -26 -2Q-34 -8 -28 -14Q-22 -18 -14 -12L4 0Q-10 -12 -16 -20Q-20 -28 -14 -30Q-8 -32 -2 -24L22 -2Q48 10 76 34Z" fill="#f2c9a0" stroke="#b98a62"/>',200,128,1.4)],
  [['side',{...T,y:128}],['disc',74,100,{s:.98,t:14}],['arr',[40,58,74,34,110,60],{c:RED}],no(74,118,1.6),['car',146,176,{s:1,c:TEA}],['arr',[180,112,240,112],{c:GRN,w:5}],ok(262,112)]),
 q1dn8scr:two([['bays',{mid:'wc'}],['rear',150,176,{s:.86}],['man',232,180,{s:.86,top:'#8a5ab0',hair:'#d5dae0'}],['line','M246 146V180',DRK,2.4],['card',52,36,{s:1.1}]],
  [['bays',{mid:'wc'}],['front',150,182,{s:1.15}],['ring',134,118,18,GRN],['inset',10,10,80,60],['card',50,40,{s:1.15}],['arr',[86,64,116,78,126,104],{c:GRN}],['man',250,184,{s:.95,top:'#8a5ab0',hair:'#d5dae0',f:1}],['line','M236 146V184',DRK,2.4],ok()]),
 q16j089c:two(side(T,['car',14,182,{s:1.05,d:0}],['man',150,186,{s:.9,top:BRN,j:{eR:[12,-62],hR:[20,-52]}}],raw(CUPB,166,186),['zoneb',250,186,{disc:1,s:1.15}]),
  side(T,['car',14,182,{s:1.05,d:0}],raw(CUPB,166,186),['arr',[104,132,130,90,170,114],{c:GRN}],['inset',12,8,76,92],['disc',50,54,{s:.52}],['line','M18 94L84 14',RED,6],['zoneb',250,186,{disc:1,s:1.15}],ok(140,56))),
 q1cik3q6:two(side(T,['car',22,182,{s:1.1,pas:1,c:'#c8332f'}],['sign',240,184,{k:'P',z:72,h:122,sub:['vergunning-','houders'],w:76}]),
  side(T,['car',10,182,{s:1.05,c:'#c8332f'}],['man',158,186,{s:.84,p:'walk',top:'#f0b64a'}],['arr',[74,122,110,92,146,112],{c:GRN}],ok(110,56,1.2),['sign',246,184,{k:'P',z:70,h:122,sub:['vergunning-','houders'],w:76}])),
 q1hqc0h6:two(side(T,['truck',4,184,{s:1.02}],['signi',240,186,{k:'P',ic:'car',z:78,h:120}]),
  side({...T,y:120},['truck',10,150,{s:.62}],no(134,82,1.2),['car',24,192,{s:.8,d:0}],ok(140,176),['signi',240,186,{k:'P',ic:'car',z:78,h:120}])),
 qna7n76:two(side(T,['front',90,186,{s:1.2,c:TEA,d:0}],['sign',234,186,{k:'P',z:80,h:122,sub:['56-IOE-9'],w:72}]),
  side(T,['front',90,186,{s:1.2,c:TEA,d:0}],['ring',90,157,27,RED],['sign',236,186,{k:'P',z:76,h:122,sub:['56-IOE-9'],w:72}],['raw','<rect x="195" y="102" width="82" height="24" rx="5" fill="none" stroke="#fff" stroke-width="6"/><rect x="195" y="102" width="82" height="24" rx="5" fill="none" stroke="#d62839" stroke-width="3.4"/>'],['tag',164,136,'≠',{z:26,c:RED}],no(90,56,1.3))),
 qruxyjv:two([['persp',TW],['front',86,140,{s:.6,c:GRY,d:0}],['rear',150,150,{s:.6,c:'#8a5ab0'}],['sign',250,184,{k:'P',z:76,h:122,sub:['vergunning-','houders'],w:78}]],
  [['persp',TW],['rear',110,182,{s:.9,c:'#8a5ab0'}],no(110,76,1.4),['inset',10,8,78,50],['raw','<rect x="20" y="17" width="58" height="32" rx="3" fill="#9fd3a8" stroke="#2f9e44" stroke-width="2"/><path d="M27 26h30M27 33h40M27 40h22" stroke="#1d6b31" stroke-width="3"/>'],['line','M14 54L84 12',RED,5],['sign',250,184,{k:'P',z:76,h:122,sub:['vergunning-','houders'],w:78}]]),
 q13lopc:two([...tow('town',120,182,{c:TEA},'trailer',{load:'crates'}),['sign',268,170,{k:'P',z:62,h:122}]],
  [...tow('town',120,182,{c:TEA},'trailer',{load:'crates'}),['sign',264,170,{k:'P',z:62,h:122}],['raw','<rect x="238" y="84" width="52" height="24" rx="3" fill="none" stroke="#2f9e44" stroke-width="2.4" stroke-dasharray="5 4"/>'],ok(110,96,1.5)]),
 qcmfz43:two([['persp',TW],['rear',148,128,{s:.44,c:TEA}],['zoneb',246,186,{disc:1,s:1.2}]],
  [['fill','M0 0H300V200H0Z','#cfe6bd'],['zone','M24 14H276V186H24Z','#1f6fd6',.25],['raw','<g stroke="#717a86" stroke-width="17" fill="none"><path d="M-10 100H310M92 14V186M208 14V186M92 48H208M92 156H208"/></g><g fill="#d9c3a2" stroke="#0002"><path d="M106 62h40v26h-40zM156 62h40v26h-40zM106 114h40v28h-40zM156 114h40v28h-40zM36 24h42v62h-42zM36 114h42v62h-42zM222 24h42v62h-42zM222 114h42v62h-42z"/></g>'],['zoneb',30,118,{disc:1,s:.7}],['zoneb',270,118,{disc:1,s:.7,end:1}],ok(150,28)]),
 qxmhtl2:two([['bays'],['front',62,140,{s:.6,c:GRY,d:0}],['rear',150,190,{s:.8,ir:1}],['sign',254,176,{k:'P_CARAVAN',z:90,h:104}]],
  [['bays'],raw(CARB,66,146,.62),ok(66,60,1.2),['rear',152,190,{s:.72}],no(152,112,1.3),['sign',254,176,{k:'P_CARAVAN',z:90,h:104}]]),
 q443upf:two([['erf'],['rear',146,140,{s:.5}],['sign',252,182,{k:'WOONERF',z:88,h:110}]],
  [['erf',{bay:1}],['front',242,136,{s:.62,c:TEA,d:0}],ok(242,64,1.2),['rear',94,150,{s:.6}],no(94,84,1.2)]),
 q10hiap0:two([['erf',{bay:1}],['rear',118,158,{s:.66,c:ORA}]],
  [['erf',{bay:1}],['zone','M176 96H218L290 146H214Z',GRN,.45],['rear',118,158,{s:.66,c:ORA,ir:1}],['arr',[150,140,180,122,220,124],{c:GRN,w:5}],ok(250,84,1.2)])
});
