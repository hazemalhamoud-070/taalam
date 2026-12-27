/* Road School (مدرسة الطريق) — the scenes that play after the answer. js/data/sims.js says who does what; this file makes it move.
   build(spec, def) is pure (no page needed), so tools/sim-check.mjs tests exactly what the learner sees. at(m, t) gives every road user at second t.
   def, two ways to say it:
     o: ['A','me','B']      order at a junction (['_1','_2'] inside it = together, as in a column; _1 = the first road user without a label). Each one drives its own drawn path; who has to wait stops at the line and starts as soon as the way
                            is free (worked out here, so nobody ever drives through another). wait:{me:n} = stop further on, n units along the path.
     m: {me:[[t,x,y],…]}    where a road user is at second t; between the points it moves smoothly. Angle, brake lights and indicators follow from it.
     p: {A:'M…'}            own path for one road user (then m gives [t, distance]).
   s: captions [caption, x, y] (o: one for each that goes, in that order; more or others: [t, caption, x, y]); caption = a key in CAP.
   side:{A:-1} label on the left (normally the free side is found by itself) · cane:'A' (white stick) · dog:'A' (guide dog) · rev:{A:[from,to]} reversing lights (come on by themselves when it moves backwards) · park:1 brake lights go out once parked
   ov: extra marks [kind, from, to, …]: d x1 y1 x2 y2 text (measure), w x y (warning), z x y w h colour (area), n x y (tick), x x y (cross), b who (high beam of that road user).
   fx: [[t, changes to the scene]] (a light that changes, a triangle put down) · sc: own scene · off:['A'] rides beside the road on purpose (a path) · free: 1 the order does not follow from the priority rules alone (a column, a blocked road): checked by hand · ind:{me:[[from,to,'l']]} ('h' = hazard lights) · end: seconds.
   w: {option: …} what happens with that wrong option: [who, whom] for an order (own paths: {pair:[who, whom],p}), else {m,p,s,ov}. It always stops before anyone is hit. */
import { SCN } from './scenes.js';
const EXT=SCN.EXT,V={car:68,cart:52,van:60,truck:52,bus:52,tram:58,train:70,amb:84,police:80,moto:62,bike:44,horse:32,ped:25,wheel:18,walkb:23,cop:20,tractor:30,mop:52,deer:40};
const MOTOR=new Set(['car','cart','van','truck','bus','tram','amb','police','moto','tractor','mop']);

/* ---------- paths ---------- */
/* points every ~2 units: M L H V Q C and circle arcs A, all absolute */
function sample(d){
  const t=d.match(/[MLHVQCA]|-?[\d.]+(?:e-?\d+)?/g),out=[];let i=0,c='',x=0,y=0;
  const n=()=>+t[i++],add=(a,b)=>{const p=out[out.length-1];if(!p||Math.hypot(a-p[0],b-p[1])>.01)out.push([a,b])};
  const run=(f,L)=>{const k=Math.max(2,Math.ceil(L/2));for(let j=1;j<=k;j++)add(...f(j/k))};
  while(i<t.length){if(/[A-Z]/.test(t[i]))c=t[i++];const x0=x,y0=y;
    if(c==='M'){x=n();y=n();add(x,y);c='L';continue}
    if(c==='L'||c==='H'||c==='V'){if(c!=='V')x=n();if(c!=='H')y=n();const X=x,Y=y;run(u=>[x0+(X-x0)*u,y0+(Y-y0)*u],Math.hypot(X-x0,Y-y0));continue}
    if(c==='Q'){const a=n(),b=n();x=n();y=n();const X=x,Y=y;run(u=>{const v=1-u;return[v*v*x0+2*u*v*a+u*u*X,v*v*y0+2*u*v*b+u*u*Y]},Math.hypot(a-x0,b-y0)+Math.hypot(X-a,Y-b));continue}
    if(c==='C'){const a=n(),b=n(),e=n(),f=n();x=n();y=n();const X=x,Y=y;run(u=>{const v=1-u;return[v*v*v*x0+3*v*v*u*a+3*v*u*u*e+u*u*u*X,v*v*v*y0+3*v*v*u*b+3*v*u*u*f+u*u*u*Y]},Math.hypot(a-x0,b-y0)+Math.hypot(e-a,f-b)+Math.hypot(X-e,Y-f));continue}
    if(c==='A'){let r=n();n();n();const big=n(),sw=n();x=n();y=n();const X=x,Y=y,dx=(X-x0)/2,dy=(Y-y0)/2,q=Math.hypot(dx,dy);r=Math.max(r,q);
      const h=Math.sqrt(r*r-q*q)*(big===sw?-1:1),cx=x0+dx-h*dy/q,cy=y0+dy+h*dx/q,a0=Math.atan2(y0-cy,x0-cx);let da=Math.atan2(Y-cy,X-cx)-a0;
      if(sw&&da<0)da+=2*Math.PI;if(!sw&&da>0)da-=2*Math.PI;run(u=>[cx+r*Math.cos(a0+da*u),cy+r*Math.sin(a0+da*u)],Math.abs(da)*r);continue}
    break}
  let s=0;return out.map((p,j)=>{if(j)s+=Math.hypot(p[0]-out[j-1][0],p[1]-out[j-1][1]);return[p[0],p[1],s]});
}
const onPath=(P,s)=>{let a=0,b=P.length-1;if(s<=0)b=1;else if(s>=P[b][2])a=b-1;else{while(b-a>1){const m=a+b>>1;P[m][2]<=s?a=m:b=m}}
  const A=P[a],B=P[b],u=(s-A[2])/(B[2]-A[2]||1);return[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,Math.atan2(B[0]-A[0],A[1]-B[1])*180/Math.PI]};
/* the angle on a path: between a bit behind and a bit ahead, so a long vehicle turns smoothly */
const pose=(P,s,e)=>{const g=Math.min(e*.6,9),a=onPath(P,s-g),b=onPath(P,s+g),c=onPath(P,s);return[c[0],c[1],Math.atan2(b[0]-a[0],a[1]-b[1])*180/Math.PI]};

/* smooth through [t, value], never past a point (monotone cubic), so standing still is really still */
function curve(K){const n=K.length;if(n<2)return()=>K[0][1];
  const h=[],m=[],d=Array(n).fill(0);if(n===2){const v=(K[1][1]-K[0][1])/(K[1][0]-K[0][0]);return t=>K[0][1]+v*Math.max(0,Math.min(t,K[1][0])-K[0][0])}
  for(let i=0;i<n-1;i++){h.push(K[i+1][0]-K[i][0]);m.push((K[i+1][1]-K[i][1])/h[i])}
  for(let i=1;i<n-1;i++)if(m[i-1]*m[i]>0){const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];d[i]=(a+b)/(a/m[i-1]+b/m[i])}
  d[n-1]=m[n-2];d[0]=m[0];
  return t=>{if(t<=K[0][0])return K[0][1];if(t>=K[n-1][0])return K[n-1][1];let i=0;while(t>K[i+1][0])i++;
    const u=(t-K[i][0])/h[i],v=1-u;return(1+2*u)*v*v*K[i][1]+u*v*v*h[i]*d[i]+u*u*(3-2*u)*K[i+1][1]-u*u*v*h[i]*d[i+1]}}

/* ---------- boxes ---------- */
const box=(a,x,y,r,g=0)=>{const e=EXT[a.type]||EXT.car,q=r*Math.PI/180,c=Math.cos(q),s=Math.sin(q),w=e[0]-1+g,f=e[1]+g,b=e[2]+g;
  return[[-w,-f],[w,-f],[w,b],[-w,b]].map(([u,v])=>[x+u*c-v*s,y+u*s+v*c])};
const hit=(A,B)=>{for(const[P,Q]of[[A,B],[B,A]])for(let i=0;i<4;i++){const j=(i+1)%4,nx=P[j][1]-P[i][1],ny=P[i][0]-P[j][0];
  let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of P){const v=p[0]*nx+p[1]*ny;a=Math.min(a,v);b=Math.max(b,v)}for(const p of Q){const v=p[0]*nx+p[1]*ny;c=Math.min(c,v);d=Math.max(d,v)}
  if(b<=c||d<=a)return false}return true};

/* where their ways cross, a comes there after b (or they never cross); not only without a collision, but really in this order */
const later=(a,b,T)=>{const p=[],q=[];for(let t=0;t<T;t+=.1){p.push(a.f(t));q.push(b.f(t))}
  for(let i=0;i<p.length;i++){if(!inn(p[i]))continue;for(let j=0;j<q.length;j++)if(Math.hypot(p[i][0]-q[j][0],p[i][1]-q[j][1])<9)return j<=i}return true};
/* ---------- build ---------- */
const DOG='<g transform="translate(12 -5)"><path d="M-7 5L-1 1" stroke="#14233a" stroke-width="1.4"/><path d="M0 6Q2 10 1 13" fill="none" stroke="#b98a4e" stroke-width="2" stroke-linecap="round"/><ellipse cy="1" rx="3.4" ry="6.6" fill="#d9ab68" stroke="#0005" stroke-width=".7"/><path d="M-3.6 -1.4H3.6M-3.4 2H3.4" stroke="#fff" stroke-width="1.6"/><circle cy="-7" r="3" fill="#d9ab68" stroke="#0005" stroke-width=".7"/><path d="M-2.8 -8.6L-3.8 -5.4M2.8 -8.6L3.8 -5.4" stroke="#8a5f2c" stroke-width="1.8" stroke-linecap="round"/></g>';
const seen=(x,y,g=8)=>x>-g&&x<300+g&&y>-g&&y<200+g;
const inn=p=>seen(p[0],p[1]);
const LINE={x:30,t:30,o:62};
function build(spec0,def,alt){
  const spec=def.sc||spec0,layers=[[0,spec],...((alt!==undefined&&def.w[alt].fx)||def.fx||[])].map(([t,c])=>[t,{...spec,...c}]);
  const cast=def.v?{...spec,v:[...(spec.v||[]),...def.v]}:spec,P0=SCN(cast,'',true),pk=SCN.bays(cast);for(const l of layers)l[1]={...spec,...l[1],pk};
  const D=alt===undefined?def:Array.isArray(def.w[alt])?{pair:def.w[alt]}:{...def.w[alt],v:def.v};
  let n=0;const A=P0.users.map(u=>({...u,name:u.label||'_'+(++n),body:u.body+(def.cane===u.label?'<path d="M4 -3L6.5 -16" stroke="#14233a" stroke-width="3" stroke-linecap="round"/><path d="M4 -3L6.5 -16" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M4.8 -7.2L5.3 -10" stroke="#e5383b" stroke-width="1.8"/>':def.dog===u.label&&u.label?DOG:'')})),by=k=>A.find(a=>a.name===k),line=LINE[spec.k];
  const nm=a=>a.label||'@'+a.type;
  const world=(a,d)=>sample(d).map(([x,y,s])=>{for(let i=0;i<a.q;i++)[x,y]=[-y,x];return[150+x,100+y,s]});
  const more=P=>{P.end=P[P.length-1][2];const [a,b]=P.slice(-2),l=Math.hypot(b[0]-a[0],b[1]-a[1]);P.push([b[0]+(b[0]-a[0])/l*90,b[1]+(b[1]-a[1])/l*90,b[2]+90]);return P};
  const path=a=>a.P||(a.P=more((D.p||{})[a.name]||(def.p||{})[a.name]?sample((D.p||{})[a.name]||def.p[a.name]):a.path?world(a,a.path.replace('M',`M${a.lx} ${a.d}L`)):(q=>sample(`M${a.x} ${a.y}L${a.x+Math.sin(q)*320} ${a.y-Math.cos(q)*320}`))(a.r*Math.PI/180)));
  const m={k:spec.k,A,defs:spec.fx==='night'?P0.defs:'',layers,steps:[],ov:D.ov||[],dur:0,warn:null,order:def.o?def.o.flat():null,rank:def.o||null,alt:alt!==undefined};
  const ride=(a,keys)=>{const P=path(a),f=curve(keys),e=(EXT[a.type]||EXT.car)[1];a.f=t=>pose(P,f(t),e);a.s=f};
  /* where someone who must wait stops: the front just before the line, or before a zebra there */
  const halt=a=>{if(def.wait&&def.wait[a.name]!=null)return def.wait[a.name];if(a.dir==='A')return 0;
    const z=(spec.m||[]).some(x=>x[0]==='zebra'&&x[1]===a.dir),f=(EXT[a.type]||EXT.car)[1];return Math.max(0,a.d-(line+(z?20:9)+f))};
  const clash=(a,b,T,g)=>{for(let t=0;t<T;t+=.05){const p=a.f(t),q=b.f(t);if(inn(p)&&inn(q)&&hit(box(a,...p,g),box(b,...q,0)))return t}return -1};
  if(D.o){
    const done=[];let last=0;
    D.o.forEach((g,i)=>[].concat(g).forEach((k,n)=>{const a=by(k);if(!a)throw new Error('no '+k);const v=(V[a.type]||60)*(spec.k==='o'&&a.type!=='ped'?.72:1),L=/ped|walkb|wheel/.test(a.type)&&def.p&&def.p[k]?path(a).end:path(a)[a.P.length-1][2],lead=n?by(g[0]):null,w=lead?lead.w0:i?halt(a):0,roll=w?Math.max(.9,w/(v*.55)):0;a.w0=w;
      const go=t0=>ride(a,i&&(w||t0>.3)?[[0,0],...(w?[[roll,w]]:[]),[t0,w],[t0+.55,w+v*.2],[t0+.55+(L-w-v*.2)/v,L]]:[[0,0],[.3,.01],[.85,v*.2],[.85+(L-v*.2)/v,L]]);
      let t0=lead?lead.go:.3;if(i&&!lead){t0=Math.max(roll+.15,last+1.3);for(;;t0+=.1){go(t0);if(t0>14||done.every(b=>clash(a,b,t0+7,3)<0&&later(a,b,t0+7)))break}}
      go(t0);a.go=t0;a.te=t0+(L-w)/v+1;a.wait=i>0;last=t0;done.push(a)}));
    for(let t=last+.8;;t+=.1)if(t>16||A.every(a=>!a.f||t>a.te||a!==done[done.length-1]&&/ped|walkb|wheel/.test(a.type)||!inn(a.f(t)))){m.dur=Math.max(t,last+1.35);break}
  }else if(D.pair){
    /* both go at once: the first moment they come too close, everything brakes to a stop */
    const [w,v]=D.pair.map(by),col=[v,...((def.o||[]).find(g=>Array.isArray(g)&&g.includes(v.name))||[]).filter(k=>k!==v.name).map(by)],R=(a,t0)=>{const u=V[a.type]||60,L=path(a)[a.P.length-1][2];ride(a,[[0,0],[t0,.01],[t0+.55,u*.2],[t0+.55+(L-u*.2)/u,L]])};
    let best=null;for(let d=0;d<2.4&&!best;d+=.1)for(const[x,y]of[[.6+d,.6],[.6,.6+d]]){R(w,x);for(const c of col)R(c,y);const T=col.map(c=>clash(w,c,8,5)).filter(t=>t>=0),t=T.length?Math.min(...T):-1;if(t>.9){const z=Math.max(0,1.9-t);best=[x+z,y+z,t+z];break}}
    if(!best)throw new Error('no conflict '+D.pair);
    R(w,best[0]);for(const c of col)R(c,best[1]);const near=col.find(c=>hit(box(w,...w.f(best[2]),5),box(c,...c.f(best[2]),0)))||v;const c=best[2]-.06,ta=Math.max(.2,c-.55),g=c-ta,W=t=>t<ta?t:t>ta+2*g?c:ta+g*(1-(1-(t-ta)/(2*g))**2);
    for(const a of[w,...col]){const f=a.f;a.f=t=>f(W(t))}
    const p=w.f(9),q=near.f(9);m.warn=[(p[0]+q[0])/2,(p[1]+q[1])/2];m.tw=ta+g;m.dur=ta+2*g+2;m.steps=(D.s||[w.me?['wMe']:['wGo',nm(w)],v.me?['wStopM']:['wStop','',nm(v)]]).map((c,i)=>[i?ta:0,...c]);
  }
  if(D.m)for(const k in D.m){const a=by(k),K=D.m[k];if(!a)throw new Error('no '+k);m.dur=Math.max(m.dur,K[K.length-1][0]);
    if(D.p&&D.p[k]||def.p&&def.p[k]&&K[0].length===2){a.P=null;const d=(D.p||def.p)[k];a.P=more(sample(d));ride(a,K);continue}
    const X=curve(K.map(p=>[p[0],p[1]])),Y=curve(K.map(p=>[p[0],p[2]])),r=a.r*Math.PI/180,walk=!MOTOR.has(a.type)&&a.type!=='bike'&&a.type!=='horse';
    a.f=t=>{const x=X(t),y=Y(t),dx=(X(t+.06)-X(t-.06))/.12,dy=(Y(t+.06)-Y(t-.06))/.12;
      if(walk){let T=t;const mv=u=>Math.hypot(X(u+.06)-X(u-.06),Y(u+.06)-Y(u-.06));while(T>0&&mv(T)<.4)T-=.1;if(T<=0)return[x,y,a.r];return[x,y,Math.atan2(X(T+.06)-X(T-.06),Y(T-.06)-Y(T+.06))*180/Math.PI]}
      const fw=dx*Math.sin(r)-dy*Math.cos(r),lat=dx*Math.cos(r)+dy*Math.sin(r);return[x,y,a.r+Math.max(-24,Math.min(24,Math.atan2(lat,Math.max(Math.abs(fw),18))*180/Math.PI))*(fw<-1?-1:1)]};}
  for(const a of A)if(!a.f){a.still=true;a.f=()=>[a.x,a.y,a.r]}
  if(D.end)m.dur=D.end;
  /* captions: with an order the n-th one comes when the n-th one goes */
  if(D.s&&!D.pair){let i=0;m.steps=D.s.map(c=>typeof c[0]==='number'?c:[i?by([].concat(D.o[i++])[0]).go:(i++,0),...c]).sort((a,b)=>a[0]-b[0])}
  if(m.warn)m.ov=[...m.ov,['w',m.tw,99,...m.warn]];
  /* lights, from the movement itself */
  const T=.05,N=Math.ceil(m.dur/T)+2;
  for(const a of A){a.brk=[];a.ind=[];a.rev=[];if(a.still)continue;const mot=MOTOR.has(a.type),S=[];
    for(let i=0;i<=N+10;i++)S.push(a.f(i*T));
    const v=S.map((p,i)=>{const q=S[Math.min(i+1,S.length-1)],o=S[Math.max(i-1,0)];return Math.hypot(q[0]-o[0],q[1]-o[1])/(i&&i<S.length-1?2*T:T)});let go=false;const E=Math.floor(m.dur/T)-2;
    for(let i=0;i<N;i++){if(v[i]>3)go=true;if(mot)a.brk.push(i>E?!!a.brk[i-1]:go&&(v[i]<2||v[Math.min(i+3,E)]<v[i]-3.2)&&seen(S[i][0],S[i][1],20));}
    if(def.park)for(let i=a.brk.length-1;i>15&&v[i-12]<1;i--)a.brk[i]=false;
    a.v=v;a.S=S;
    /* turning at a junction: before and during the turn, on a roundabout to the right when leaving; else: moving sideways */
    const own=D.ind&&D.ind[a.name]||a.op.ind&&[[0,99,a.op.ind]],q=a.q*Math.PI/2,c=Math.cos(q),s=Math.sin(q);
    for(let i=0;i<N;i++){let g='';const t=i*T;
      if(own){for(const o of own)if(t>=o[0]&&t<o[1])g=o[2]}
      else if(a.path&&!(def.p&&def.p[a.name])){const x=S[i][0]-150,y=S[i][1]-100,lx=x*c+y*s,ly=-x*s+y*c,tn=a.op.go||a.turn;
        if(spec.k==='o'){if(tn==='r')g=lx<72?'r':'';else if(tn==='l')g=ly>0&&lx>0&&Math.hypot(lx,ly)>47?'l':ly<-20&&lx<14&&lx>-80?'r':'';else g=ly<8&&ly>-84?'r':''}
        else if(tn&&tn!=='s'){const d=((S[i][2]-a.r+540)%360)-180;g=Math.abs(d)<80?tn:''}
      }else if(D.m&&a.type!=='ped'&&a.type!=='walkb'){for(const j of[i,i+4,i+9,i+14]){const p=S[Math.min(j,S.length-1)],o=S[Math.max(0,Math.min(j,S.length-1)-1)],r=a.r*Math.PI/180,l=((p[0]-o[0])*Math.cos(r)+(p[1]-o[1])*Math.sin(r))/T;if(Math.abs(l)>5){g=l<0?'l':'r';break}}}
      a.ind.push(g);
      const rv=D.rev&&D.rev[a.name],e=Math.min(i,Math.floor(m.dur/T)-2),q=S[Math.max(0,e-2)],w=S[Math.max(0,e)+2],n=S[Math.max(0,e)][2]*Math.PI/180;a.rev.push(rv?t>=rv[0]&&t<rv[1]:mot&&(w[0]-q[0])*Math.sin(n)-(w[1]-q[1])*Math.cos(n)<-.6)}
  }
  m.dur=Math.round(m.dur*20)/20;labels(m,spec,def);return m;
}
/* where each label stands: right, left, above or below its road user, whichever stays free of the others; it moves over calmly and seldom */
const half=(a,r)=>{const e=EXT[a.type]||EXT.car,q=r*Math.PI/180,c=Math.abs(Math.cos(q)),s=Math.abs(Math.sin(q)),l=(e[1]+e[2])/2;return[e[0]*c+l*s,e[0]*s+l*c]};
const lw=a=>Math.max(18,8+(a.me?3:a.label.length)*7.5);
const spot=(a,p,c)=>{const [hx,hy]=half(a,p.r),w=lw(a);return[Math.max(w/2+1,Math.min(299-w/2,p.x+(c===0?hx+w/2+1:c===1?-hx-w/2-1:0))),Math.max(10,Math.min(190,p.y+(c===2?-hy-10:c===3?hy+10:0)))]};
function labels(m,spec,def){
  const over=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1])),N=Math.ceil(m.dur*10)+1,bx=(p,w,h)=>[p[0]-w,p[1]-h,p[0]+w,p[1]+h];
  const fix=(spec.sg||[]).map(g=>bx([g[1],g[2]],(g[3]||26)/2,(g[3]||26)/2)).concat((spec.tx||[]).map(t=>bx([t[1],t[2]-4],t[0].length*3.5,7)),spec.mx?[[76,0,spec.mx.length>3?250:224,36]]:[]);
  if(LINE[spec.k])for(const g of spec.m||[])if(g[0]==='sign'){let x=40,y=LINE[spec.k]+6;for(let i=0;i<{S:0,W:1,N:2,E:3}[g[1]];i++)[x,y]=[-y,x];fix.push(bx([150+x,100+y],11,12))}
  if(spec.adv)fix.push([190,126,218,156]);if(spec.wild)fix.push(bx(spec.wild,20,20));
  const mk=t=>m.ov.filter(o=>t>=o[1]-.2&&t<o[2]).map(o=>{const a=o.slice(3);if(o[0]==='d'){const w=a[4].length*3.1+4,v=Math.abs(a[2]-a[0])<Math.abs(a[3]-a[1]);return bx([(a[0]+a[2])/2+(a[5]??(v?w+6:0)),(a[1]+a[3])/2+(a[6]??(v?0:15))],w,9)}return o[0]==='z'||o[0]==='b'?null:bx(a,o[0]==='w'?17:10,o[0]==='w'?17:10)}).filter(Boolean);
  const pos=[],set=[];for(let i=0;i<N;i++)pos.push(m.A.map(a=>{const[x,y,r]=a.f(i/10);return{x,y,r}}));
  const last=m.order&&m.order.length>1&&!m.alt?m.A.map(a=>({x:a.x,y:a.y,r:a.r})):null,done=[];
  for(const a of m.A){if(!a.label)continue;const k=m.A.indexOf(a),w=lw(a),want=(def.side||{})[a.label];
    const cost=(P,c,labs,mm)=>{const p=P[k];if(!seen(p.x,p.y))return 0;const q=spot(a,p,c),b=bx(q,w/2+1,10);let s=[0,4,12,12][c]+(want?(want<0?c===1:c===0)?0:900:0);
      P.forEach((o,j)=>{if(!seen(o.x,o.y))return;const h=half(m.A[j],o.r);s+=over(b,bx([o.x,o.y],h[0],h[1]))*(j===k?.6:1.2)});for(const x of labs)s+=over(b,x)*1.6;for(const f of fix)s+=over(b,f);for(const f of mm)s+=over(b,f)*1.3;return s};
    let C=[0,0,0,0];const from=[];
    for(let i=0;i<N;i++){const labs=done.map(d=>d[i]).filter(Boolean),mm=mk(i/10),n=[],f=[];for(let c=0;c<4;c++){let b=0,v=1e9;for(let e=0;e<4;e++){const x=C[e]+(e===c||!i?0:1400);if(x<v){v=x;b=e}}n.push(v+cost(pos[i],c,labs,mm));f.push(b)}C=n;from.push(f)}
    let c=C.indexOf(Math.min(...C));const pick=Array(N);for(let i=N-1;i>=0;i--){pick[i]=c;c=from[i][c]}
    const off=pick.map((c,i)=>{const p=pos[i][k],q=spot(a,p,c);return[q[0]-p.x,q[1]-p.y]});
    const sm=off.map((_,i)=>{let x=0,y=0,n=0;for(let j=i-2;j<=i+2;j++){const o=off[Math.max(0,Math.min(N-1,j))];x+=o[0];y+=o[1];n++}return[x/n,y/n]});
    done.push(pos.map((P,i)=>seen(P[k].x,P[k].y)?bx([P[k].x+sm[i][0],P[k].y+sm[i][1]],w/2,9):null));
    a.lab=t=>{const u=Math.max(0,Math.min(N-1,t*10)),i=Math.floor(u),j=Math.min(N-1,i+1),v=u-i;return[sm[i][0]*(1-v)+sm[j][0]*v,sm[i][1]*(1-v)+sm[j][1]*v]};
    if(last){let b=0,v=1e9;for(let c=0;c<4;c++){const x=cost(last,c,set,[]);if(x<v){v=x;b=c}}const q=spot(a,last[k],b);a.lab1=[q[0]-a.x,q[1]-a.y];set.push(bx(q,w/2,9))}}
}
const at=(m,t)=>m.A.map(a=>{const i=Math.min(Math.floor(t/.05),a.brk.length-1),[x,y,r]=a.f(t);return{x,y,r,brk:!!a.brk[i],ind:a.ind[i]||'',rev:!!a.rev[i]}});

/* ---------- drawing ---------- */
const f1=n=>Math.round(n*10)/10;
const lamps=a=>{const e=EXT[a.type]||EXT.car,w=Math.min(e[0]-2.6,7.4),h=a.type==='cart'?14:e[2]-(a.type==='car'||a.type==='cart'?0:.6),dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="4.6" fill="#ffa500" opacity=".35"/><circle cx="${x}" cy="${y}" r="2.4" fill="#ffa500" stroke="#fff" stroke-width=".6"/>`;
  if(a.type==='bike'||a.type==='horse'){const arm=s=>`<path d="M${s*5} -1H${s*13}" stroke="#f2c9a0" stroke-width="2.6" stroke-linecap="round"/>`;return['',arm(-1),arm(1),'']}
  if(!MOTOR.has(a.type)||a.type==='tram')return['','','',''];
  const two=/^mo/.test(a.type),x=two?4:w;
  return[(two?[0]:[-w+1.6,w-1.6]).map(x=>`<rect x="${x-3.4}" y="${h-3}" width="6.8" height="3.6" rx="1.6" fill="#ff1f2d" stroke="#fff" stroke-width=".5"/><ellipse cx="${x}" cy="${h+3}" rx="5" ry="4" fill="#ff1f2d" opacity=".35"/>`).join(''),dot(-x,-e[1]+3)+dot(-x,h-2),dot(x,-e[1]+3)+dot(x,h-2),[-w+1.6,w-1.6].map(x=>`<path d="M${x-2} ${h}L${x-5} ${h+15}H${x+5}L${x+2} ${h}Z" fill="#fff" opacity=".55"/><rect x="${x-3.2}" y="${h-3}" width="6.4" height="4" rx="1.6" fill="#fff" stroke="#14233a" stroke-width=".8"/>`).join('')]};
const pillAt=(a,p,t)=>{const o=t==='end'?a.lab1:a.lab(t),w=lw(a)/2;return[Math.max(w+1,Math.min(299-w,p.x+o[0])),Math.max(10,Math.min(190,p.y+o[1]))]};
const INK='#14233a';
const mark={
  d:([x1,y1,x2,y2,t,dx,dy],g)=>{const X=x1+(x2-x1)*g,Y=y1+(y2-y1)*g,v=Math.abs(x2-x1)<Math.abs(y2-y1),k=v?[4,0]:[0,4],w=t.length*6.2+8,cx=(x1+x2)/2+(dx??(v?w/2+6:0)),cy=(y1+y2)/2+(dy??(v?0:15));
    const l=(c,s)=>`<path d="M${x1-k[0]} ${y1-k[1]}L${x1+k[0]} ${y1+k[1]}M${x1} ${y1}L${f1(X)} ${f1(Y)}M${f1(X-k[0])} ${f1(Y-k[1])}L${f1(X+k[0])} ${f1(Y+k[1])}" stroke="${c}" stroke-width="${s}" stroke-linecap="round"/>`;
    return l('#fff',5)+l(INK,2)+(g>.9?`<g transform="translate(${f1(cx)} ${f1(cy)})"><rect x="${-w/2}" y="-9" width="${w}" height="17" rx="4" fill="#ffd23f" stroke="${INK}" stroke-width="1.2"/><text y="4" text-anchor="middle" font-size="11" font-weight="700" fill="${INK}" font-family="IBM Plex Sans Arabic,Arial">${t}</text></g>`:'')},
  w:([x,y])=>`<g transform="translate(${f1(x)} ${f1(y)})"><path d="M0 -17L17 13H-17Z" fill="#ffd23f" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M0 -7V3" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><circle cy="8.4" r="2" fill="${INK}"/></g>`,
  z:([x,y,w,h,c])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c==='g'?'#2f9e44':'#e5383b'}" fill-opacity=".32" stroke="${c==='g'?'#2f9e44':'#e5383b'}" stroke-width="1.8" stroke-dasharray="4 3"/>`,
  n:([x,y])=>`<g transform="translate(${x} ${y})"><circle r="10" fill="#2f9e44" stroke="#fff" stroke-width="2"/><path d="M-4.5 0L-1.2 3.6L5 -3.6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  x:([x,y])=>`<g transform="translate(${x} ${y})"><circle r="10" fill="#d92d3a" stroke="#fff" stroke-width="2"/><path d="M-3.8 -3.8L3.8 3.8M3.8 -3.8L-3.8 3.8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>`
};
const beam=([x,y,r])=>`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(r)})"><path d="M-5 -13L-17 -122Q0 -134 17 -122L5 -13Z" fill="#fff3a6" opacity=".34"/><path d="M-4 -13L-9 -96Q0 -102 9 -96L4 -13Z" fill="#fffbe0" opacity=".42"/></g>`;
const marks=(m,t,low)=>m.ov.filter(o=>t>=o[1]&&t<o[2]&&(o[0]==='z'||o[0]==='b')===!!low).map(o=>o[0]==='b'?beam(m.A.find(a=>a.name===o[3]).f(t)):mark[o[0]](o.slice(3),Math.min(1,(t-o[1])/.6))).join('');
const badge=(x,y,n)=>`<g transform="translate(${f1(x)} ${f1(y)})"><circle r="9.5" fill="#ffd23f" stroke="${INK}" stroke-width="1.8"/><text y="4.4" text-anchor="middle" font-size="12.5" font-weight="700" fill="${INK}" font-family="Arial">${n}</text></g>`;
const SVG=(s,c='')=>`<svg viewBox="0 0 300 200" direction="ltr" aria-hidden="true" focusable="false" class="${c}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
/* the closing picture of an order: everyone back at the start with the arrows and 1, 2, 3 */
const sum=(m,P)=>m.order&&m.order.length>1&&!m.alt?P.arr+m.A.map(a=>`<g transform="translate(${f1(a.x)} ${f1(a.y)}) rotate(${a.r})">${a.body}</g>`).join('')+m.A.map(a=>{const i=m.rank.findIndex(g=>[].concat(g).includes(a.name));return i<0?'':badge(a.x,a.y,i+1)}).join(''):'';
/* one still: second t as a whole picture; t = 'end' the closing picture */
function frame(m,t,you){
  const end=t==='end',T=end?m.dur:t,L=[...m.layers].reverse().find(l=>l[0]<=T)[1],P=SCN(L,you,true),U=at(m,T),s=end&&sum(m,P);
  const cast=s||m.A.map((a,i)=>{const p=U[i],l=lamps(a);return `<g transform="translate(${f1(p.x)} ${f1(p.y)}) rotate(${f1(p.r)})">${a.body}${p.brk&&!p.rev?l[0]:''}${/[lh]/.test(p.ind)?l[1]:''}${/[rh]/.test(p.ind)?l[2]:''}${p.rev?l[3]:''}</g>`}).join('');
  const lab=m.A.map((a,i)=>{if(!a.label)return'';const x=a.me?you:a.label,p=s?a:U[i];return !seen(p.x,p.y)?'':SCN.pill(...pillAt(a,p,s?'end':T).map(f1),x,a.me)}).join('');
  return SVG(P.defs+m.defs+P.under+(s?'':marks(m,T,1))+cast+P.over+lab+(s?'':marks(m,T)),'scene');
}

/* ---------- player ---------- */
/* o: {spec, def, you, cap(step) → html, T(key), ic(name), alt: option the learner chose wrongly, auto: true (starts when on screen) | 'tap' (at once)}. Returns {stop} */
function play(el,o){
  const m0=build(o.spec,o.def),has=o.alt!=null&&o.def.w&&o.def.w[o.alt]!==undefined;let m=m0,t=0,last=0,raf=0,on=false,step=-1,dead=false;
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const list=x=>`<ol class="sr-only">${x.steps.map(s=>`<li>${o.cap(s)}</li>`).join('')}</ol>`;
  if(calm){ /* the same steps as numbered stills, nothing moves */
    const part=x=>x.steps.map((s,i)=>{const nx=x.steps[i+1],e=nx?nx[0]:x.dur;return `<li>${frame(x,i===x.steps.length-1&&x.alt?x.dur:Math.min(s[0]+(e-s[0])*.62,e),o.you)}<p><b>${i+1}</b><span>${o.cap(s)}</span></p></li>`}).join('')+(x.order&&x.order.length>1&&!x.alt?`<li>${frame(x,'end',o.you)}</li>`:'');
    el.innerHTML=`<ol class="sim-st">${part(m0)}</ol>${has?`<button class="tbtn" data-w>${o.ic('warning')}<span>${o.T('simWhat')}</span></button>`:''}`;
    const b=el.querySelector('[data-w]');if(b)b.onclick=()=>{b.outerHTML=`<p class="sim-h">${o.T('simWhat')}</p><ol class="sim-st">${part(build(o.spec,o.def,o.alt))}</ol>`};
    return{stop(){}}}
  el.innerHTML=`<div class="sim" role="group" aria-label="${o.T('simN')}"><div class="sim-v"></div><p class="sim-c" aria-hidden="true"></p><div class="sim-l"></div><div class="sim-b"><button class="tbtn" data-p></button><button class="tbtn" data-r>${o.ic('repeat')}<span>${o.T('simAgain')}</span></button>${has?`<button class="tbtn" data-w></button>`:''}</div></div>`;
  const $=s=>el.querySelector(s),V0=$('.sim-v'),cap=$('.sim-c'),bp=$('[data-p]'),bw=$('[data-w]');let lo,G=[],Lb=[],bg=[],ov,sm,lab,lay=-1,ovS='';
  /* three layers: the road (never redrawn), the road users, the signs above them */
  const setup=()=>{const P=m.layers.map(l=>SCN(l[1],o.you,true));
    V0.innerHTML=P.map(p=>SVG(p.defs+p.under,'sim-bg')).join('')+SVG('<g></g>'+m.A.map(a=>{const l=lamps(a);return `<g>${a.body}<g visibility="hidden">${l[0]}</g><g visibility="hidden">${l[1]}</g><g visibility="hidden">${l[2]}</g><g visibility="hidden">${l[3]}</g></g>`}).join('')+`<g>${sum(m,P[0])}</g>${m.defs}`,'sim-mv')+P.map(p=>SVG(p.over,'sim-ov')).join('')+SVG(m.A.map(a=>a.label?`<g>${SCN.pill(0,0,a.me?o.you:a.label,a.me)}</g>`:'<g></g>').join('')+'<g></g>','sim-tx');
    const mv=[...V0.querySelector('.sim-mv').children].filter(e=>e.tagName==='g');sm=mv.pop();lo=mv.shift();G=mv.map(g=>({g,b:[...g.children].slice(-4),s:['','','','']}));const tx=[...V0.querySelector('.sim-tx').children];ov=tx.pop();Lb=tx;
    bg=[...V0.querySelectorAll('.sim-bg')].map((b,i)=>[b,V0.querySelectorAll('.sim-ov')[i]]);lay=-1;ovS='';step=-1;$('.sim-l').innerHTML=list(m)};
  const draw=()=>{const end=t>=m.dur&&m.order&&m.order.length>1&&!m.alt,U=at(m,t),bl=(t*2.6)%1<.55||!on;
    let k=0;m.layers.forEach((l,i)=>{if(l[0]<=t)k=i});if(end)k=0;if(k!==lay){lay=k;bg.forEach((b,i)=>b.forEach(e=>e.classList.toggle('off',i!==k)))}
    sm.setAttribute('visibility',end?'visible':'hidden');
    G.forEach((x,i)=>{const p=U[i];x.g.setAttribute('visibility',end?'hidden':'visible');x.g.setAttribute('transform',`translate(${f1(p.x)} ${f1(p.y)}) rotate(${f1(p.r)})`);
      [p.brk&&!p.rev,/[lh]/.test(p.ind)&&(bl||!MOTOR.has(m.A[i].type)),/[rh]/.test(p.ind)&&(bl||!MOTOR.has(m.A[i].type)),p.rev].forEach((v,j)=>{const s=v&&!end?'visible':'hidden';if(x.s[j]!==s){x.s[j]=s;x.b[j].setAttribute('visibility',s)}})});
    m.A.forEach((a,i)=>{if(!a.label)return;const p=end?a:U[i],q=pillAt(a,p,end?'end':t);Lb[i].setAttribute('visibility',seen(p.x,p.y)?'visible':'hidden');Lb[i].setAttribute('transform',`translate(${f1(q[0])} ${f1(q[1])})`)});
    const s=end?'':marks(m,t),z=end?'':marks(m,t,1);if(s+z!==ovS){ovS=s+z;ov.innerHTML=s;lo.innerHTML=z}
    let c=0;m.steps.forEach((x,i)=>{if(x[0]<=t)c=i});if(c!==step){step=c;cap.innerHTML=m.steps[c]?`<b>${c+1}</b><span>${o.cap(m.steps[c])}</span>`:'';cap.classList.toggle('bad',!!m.alt&&c===m.steps.length-1)}};
  const btn=()=>{bp.innerHTML=o.ic(on?'pause':'play')+`<span>${o.T(on?'simPause':'simPlay')}</span>`;if(bw)bw.innerHTML=o.ic(m.alt?'check':'warning')+`<span>${o.T(m.alt?'simGood':'simWhat')}</span>`};
  const tick=now=>{raf=0;if(dead||!on||!el.isConnected)return;const d=Math.min(.05,(now-last)/1000||0);last=now;t=Math.min(m.dur,t+d);if(t>=m.dur)on=false;draw();if(on)raf=requestAnimationFrame(tick);else btn()};
  const go=()=>{if(on)return;if(t>=m.dur)t=0;on=true;last=performance.now();btn();raf=raf||requestAnimationFrame(tick)};
  const use=x=>{m=x;t=0;on=false;setup();draw();go()};
  bp.onclick=()=>{if(on){on=false;btn();draw()}else go()};$('[data-r]').onclick=()=>{t=0;on=false;go()};
  if(bw)bw.onclick=()=>use(m.alt?m0:build(o.spec,o.def,o.alt));
  setup();t=o.auto?0:m.order&&m.order.length>1?m.dur:0;draw();btn();
  /* once by itself, as soon as most of it is on the screen */
  let io;if(o.auto==='tap')go();else if(o.auto){io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();setTimeout(()=>{if(!dead&&!on&&!t)go()},350)}},{threshold:.6});io.observe(V0)}
  return{stop(){dead=true;on=false;if(io)io.disconnect();cancelAnimationFrame(raf)}}
}
export { build, at, frame, play, box, hit, sample, V, MOTOR };
