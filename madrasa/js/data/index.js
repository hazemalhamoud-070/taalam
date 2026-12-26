/* Road School (مدرسة الطريق) — builds the question list Q with stable ids; owner: CONTENT (keep order RAW, EXR, NQ, NEW). See docs/ARCHITECTURE.md for ownership. */
import { RAW, YN } from './questions-core.js';
import { EXR } from './questions-exams.js';
import { NQ } from './questions-extra.js';
import { NEW } from './questions-new.js';
import { TOPICS, MISTAKES } from './topics.js';
import { LEGACY_IDS } from './legacy-ids.js';

/* ---------- Build question objects ----------
   Order is fixed: RAW, EXR, NQ, NEW (old saves were stored by position). New questions are appended to NEW.
   Topic 'old>new' (NQ only): 'old' is kept for the id, so moving a question to another topic keeps its progress.
   A last tuple element 'CHECK' = answer not yet confirmed (see docs/CONTENT.md); such questions stay out of the mock exam. */
const Q=[];
const tp=t=>{const [a,b]=t.split('>');return {idt:a,t:b||a}};
RAW.forEach(([t,img,a,ar,tr,nl,f])=>Q.push({t,idt:t,img,a,L:{ar,tr,nl},chk:!!f}));
/* EXR+NQ slots keep the progress id of the question that sat there before (js/data/legacy-ids.js) */
EXR.forEach(([src,img,a,ar,tr,nl,f],k)=>Q.push({t:'exam',idt:'exam',src,img,a,L:{ar,tr,nl},chk:!!f,lid:LEGACY_IDS[k]}));
NQ.forEach(([src,t,img,a,ar,tr,nl,f],k)=>Q.push({...tp(t),src,img,a,L:{ar,tr,nl},chk:!!f,lid:LEGACY_IDS[EXR.length+k]}));
NEW.forEach(([t,img,a,ar,tr,nl,f])=>Q.push({t,idt:t,img,a,L:{ar,tr,nl},chk:!!f}));
/* Stable id from the question itself, so adding/reordering questions never mixes up progress */
const hid=s=>{let h=5381;for(const c of s)h=Math.imul(h,33)^c.codePointAt(0);return (h>>>0).toString(36)};
/* The Dutch text of these questions was corrected: new hash -> the id they had, so progress is kept */
const KEEP={qzbpa2d:'q1vtcoy7',qljdlhr:'q1rkees4',q1df72pe:'qkrsj1d',q1mxf67h:'qe6sknl',q1vhya0x:'qo3wqwo',q151edzw:'qkehr3e'};
{const used={};Q.forEach(x=>{if(x.lid)used[x.lid]=1});
 Q.forEach(x=>{let id=x.lid;if(!id){id='q'+hid(x.idt+'|'+(x.src||'')+'|'+x.L.nl[0]);id=KEEP[id]||id;while(used[id])id+='x';used[id]=1}x.id=id;delete x.idt;delete x.lid})}
/* Neutral situation numbers for display (the old labels pointed to someone else's exam numbering) */
Q.filter(x=>x.src).forEach((x,k)=>{x.src=(Math.floor(k/50)+1)+'·'+(k%50+1)});
/* Questions for the mock exam: everything except // CHECK items */
const EXAM_Q=Q.filter(x=>!x.chk);

export { Q, EXAM_Q, TOPICS, MISTAKES, YN, hid };
