/* Road School (مدرسة الطريق) — which golden rule (data/topics.js) belongs to a question.
   The question bank has no rule numbers, so the rule is found in the Dutch text: 'question >right answer< explanation #picture code'.
   Per topic a list [rule, pattern]; the first pattern that fits counts. A rule of another topic is written 'topic.number'.
   No pattern fits = no rule is shown: better none than a wrong one. A pattern that starts with ^[^>]* looks at the question only. */
import { TOPICS } from './data/topics.js';

const COLUMN=/^(?!.*>(jij|ik|voertuig a)\b).*(colonne|rouwstoet|begrafenis)/, ROOF=/sneeuw op (het dak|je auto)|laag sneeuw|(dak|imperiaal).*(verbruik|brandstof)/;
const P={
prio:[
 [7,/^(?!.*zonder blauw).*(ambulance|brandweer|sirene|hulpdienst)/],
 ['users.3',COLUMN],
 ['users.0',/witte stok|geleidehond/],
 ['police.0',/(agent|verkeersregelaar)[^.]*arm omhoog/],
 [8,/lijnbus|\bbus\b.*halte/],
 ['park.1',/^[^>]*uitstappen[^>]*zebrapad/],
 [9,/^(?!.*(uitstappen|passagier)).*zebrapad/],
 [2,/stopbord|stopstreep stil|#b7\b/],
 [0,/twee onverharde|kruisen twee zandwegen/],
 [5,/^(?!.*n[áa] de uitrit)[^>]*(uitrit|parkeerterrein|onverhard|zandweg|zandpad|(verlaat|uit) een woonerf)/],
 ['signs.6',/^[^>]*woonerf/],
 [1,/haaientand|omgekeerde driehoek|#b6\b/],
 [3,/voorrangsweg|gele ruit|#b1\b/],
 [6,/^(?=.*gelijkwaardig).*\btram/],
 [4,/^(?!.*(eenrichting|voorsorteerstrook|linksafstrook)).*linksaf[^.?]*(tegenligger|tegemoet|van voren|van de andere kant)|(tegenligger|tegemoet|van voren)[^>]*(linksaf|rechtdoor)|wie linksaf|voor linksaf/],
 [0,/^(?!.*(vuilniswagen|oplegger)).*(gelijkwaardig|rechts (gaat|heeft) voor)/]],
signs:[
 ['prio.5',/^[^>]*(verlaat een woonerf|uitrit)/],
 [6,/woonerf/],
 ['prio.1',/^[^>]*haaientand/],
 [1,/^[^>]*(onderbord|daaronder|uitgezonderd)/],
 [2,/gele (onderbroken )?(markering|streep|strepen|lijn)/],
 [7,/waar zie je dit waarschuwingsbord/],
 [3,/#f[1-4]\b|inhaalverbod|verboden.{0,30}in te halen/],
 [5,/#g1[1-4]\b|^(?!.*rechtsaf)[^>]*fietspad/],
 [4,/eenrichting|verplichte rijrichting|#c[2-4]\b|#d[1-7]/],
 [0,/^[^>]*(rode rand|driehoekige bord)/]],
speed:[
 [6,/75 jaar|\b75\b.*keuring/],
 [4,/^[^>]*(brommobiel|bromfiets).*(autoweg|snelweg)/],
 [3,/rijbewijs b.*(bromfiets|snorfiets|brommobiel)/],
 [5,/4 meter/],
 [2,/^(?!.*hulpkoppeling)[^>]*(aanhang|caravan)/],
 [1,/matrix|boven (jouw|je) (rijstrook|strook)/],
 [0,/^(?!.*(zone 60|regent|vrachtauto|lzv|werkvak|minstens|touringcar|pad met|einde zone)).*(maximumsnelheid|hoe hard|km\/[uh]).*(bebouwde kom|autoweg|snelweg)/]],
light:[
 [4,/kentekenverlichting/],
 [1,/>[^<]*mistlampen|^[^>]*mistlampen/],
 [2,/^(?!.*(>dimlicht|dashboard|kleur)).*mistachterlicht/],
 [5,/lichtsignaal/],
 [0,/^[^>]*(grootlicht|groot licht)/],
 [3,/^(?!.*(tunnel|sneeuw|mist|regen)).*dagrijverlichting/]],
overtake:[
 [2,/^[^>]*zebrapad/],
 [5,/^[^>]*doorgetrokken/],
 [4,/1,5 meter|zijwind|ruimte is te klein/],
 [3,/^(?!.*stopstreep).*(heuvel|\btop\b|onoverzichtelijk)/],
 [1,/^(?!.*(busbaan|vluchtstrook|terug naar rechts|bestelbus)).*(rechts (inhalen|voorbij|sneller)|^[^>]*(voorgesorteerd|sorteert|richting links|naar links aan))/],
 [0,/altijd links|links inhalen/]],
park:[
 [6,/gevarendriehoek/],
 [1,/^[^>]*zebrapad/],
 [0,/^[^>]*kruispunt.*5 meter/],
 ['signs.6',/^[^>]*woonerf/],
 ['prio.7',/sirene/],
 ['prio.5',/^[^>]*via een uitrit/],
 [3,/^[^>]*fietsstrook(?=[^>]*(stilstaan|stoppen|uitstappen|alarmlicht))|^[^>]*(stilstaan|uitstappen|stoppen|zet je auto)[^>]*fietsstrook/],
 [2,/#e[12]\b|\be[12]-bord|^[^>]*gele streep/],
 [4,/^[^>]*(\bbord p\b|parkeerbord|parkeerterrein staat|onderbord bestemd|vergunninghouders)/],
 [5,/parke[^.]*\blinks\b|\blinks\b[^.]*parke|zowel links/]],
highway:[
 ['prio.7',/sirene/],
 [5,/\bbrand\b.*tunnel|tunnel.*\bbrand\b/],
 [1,/>[^<]*groene pijl/],
 [0,/rood kruis|rode (kruis|teken)/],
 ['speed.2',/^[^>]*(caravan|aanhang)[^>]*(km\/u|maximumsnelheid)/],
 [6,/\bfile\b.*motorrijder|motorrijder.*\bfile\b/],
 [2,/(voorwerp|spullen|lading).*112/],
 [4,/^[^>]*zonder vluchtstrook|>[^<]*(vangrail|geleiderail|ver van de weg)|pech[^>]*uitstappen|vluchtstrook[^>]*uitstappen\?/],
 [3,/lekke band|>[^<]*pechhulp/]],
police:[
 [3,/defect|knippert geel/],
 [1,/(agent|verkeersregelaar).*(gestrekt|zijwaarts|horizontaal|strekt)/],
 [0,/(agent|verkeersregelaar).*omhoog/],
 [2,/politie.*\bvolgen\b/],
 [4,/politie.*(sirene|achter je)/]],
car:[
 [0,/hoe rem je|doorduwen/],
 [6,/fietsendrager.*kenteken|fietsdrager.*kenteken/],
 [7,/extra spiegels/],
 [3,/profiel/],
 [8,/handsfree|headset|telefoon/],
 [2,/(lading|beladen|kofferbak|vakantie).*bandenspanning/],
 [1,ROOF],
 [4,/zwaarder zijn dan de auto|trekgewicht/],
 [5,/zitje zelf|isofix/]],
hazard:[[0,/>remmen</],[1,/>gas loslaten</],[2,/>niets</]],
users:[
 [0,/\bblind|witte stok|geleidehond/],
 [3,COLUMN],
 [2,/aan de hand/],
 [1,/naast elkaar/],
 [4,/^[^>]*kinderen/]],
alc:[
 [3,/sticker|medicijn|slaappil|slaaptablet/],
 [2,/drugs|cannabis/],
 [1,/(glas|glazen|alcohol).*(anderhalf uur|1,5 uur)/],
 [0,/promille|microgram/],
 [4,/\bmoe\b|vermoeid|slaperig/]],
aid:[
 ['highway.4',/vangrail/],
 [2,/^[^>]*(nek).*>[^<]*laten liggen/],
 [1,/^(?!.*helm).*(bewusteloos|ademt niet)/],
 [3,/schadeformulier|gegevens achterlaten/],
 [0,/plek veilig/]],
docs:[
 ['speed.6',/\b75\b/],
 ['speed.3',/rijbewijs b\..*bromfiets/],
 [1,/2todrive/],
 [2,/kentekenhouder|moet hij wa/],
 [0,/3500|passagiers|zitplaatsen|rijbewijs bij je hebben|rijbewijs nog thuis|rijbewijs\. dat ligt/]]
};
/* mixed exam situations: the rule may come from any of these topics */
const MIX=['prio','police','users','overtake','park','highway','light','speed','alc','signs'];

const text=q=>{const r=q.L.nl;return (r[0]+' >'+r[1][q.a]+'< '+r[2]+(typeof q.img==='string'?' #'+q.img:'')).toLowerCase().replace(/’/g,"'")
  /* "no shark teeth, no signs" is about the crossing without them */
  .replace(/(geen|zonder)( borden (of|en))?( er liggen)?( geen)? haaientanden/g,'gelijkwaardig').replace(/(geen|zonder) (zebrapad|onderbord|doorgetrokken)/g,'')};
const find=(tid,s)=>{const h=(P[tid]||[]).find(x=>x[1].test(s));return h?typeof h[0]==='string'?h[0]:tid+'.'+h[0]:''};
const memo=new Map();
/* 'topic.number' of the rule, '' = not known */
function ruleKey(q){let k=memo.get(q.id);if(k===undefined){const s=text(q);k=q.t==='exam'?MIX.reduce((a,t)=>a||find(t,s),''):find(q.t,s);memo.set(q.id,k)}return k}
const ruleOf=q=>{const k=ruleKey(q);if(!k)return null;const [t,n]=k.split('.');return TOPICS.find(x=>x.id===t).rules[+n]};

export { ruleKey, ruleOf };
