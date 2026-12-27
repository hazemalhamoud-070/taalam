/* Road School (مدرسة الطريق) — new original questions (NEW), written by the CONTENT role from the RVV 1990 and the
   CBR exam B structure (gevaarherkenning, kennis, inzicht). ORDER IS FIXED: only append at the end. owner: CONTENT.
   Tuple: [topic, img, answerIndex, ar, tr, nl, 'CHECK'?]; img is a SIGNS key or a scene object for SCN. */
import { YN } from './questions-core.js';

/* Hazard perception answers, in the CBR order: brake / release the accelerator / nothing */
const HZ={ar:['أفرمل','أرفع قدمي عن البنزين','لا شيء'],tr:['Fren yaparım','Gazı bırakırım','Hiçbir şey yapmam'],nl:['Remmen','Gas loslaten','Niets']};
const NEW=[];
const A=(t,img,a,ar,tr,nl,f)=>NEW.push([t,img,a,ar,tr,nl,f]);

/* ---------- Gevaarherkenning (hazard perception): what do you do? ---------- */
A('hazard',{k:'r',v:[['car','A','me',0,{x:167,y:160}],['car','A','',0,{x:194,y:60,c:'#8a8f96'}],['ped','A','A',0,{x:178,y:96,r:90}]],tx:[['!',178,78]]},0,
 ['تسير بسرعة 50 داخل المدينة. طفل يركض فجأة إلى الطريق من بين سيارتين متوقفتين، قريباً منك. ماذا تفعل؟',HZ.ar,'الطفل قريب وفي طريقك: يجب أن تخفف السرعة فوراً.'],
 ['Şehir içinde 50 ile gidiyorsunuz. Bir çocuk iki park etmiş aracın arasından aniden yola, size yakın bir yere koşuyor. Ne yaparsınız?',HZ.tr,'Çocuk yakın ve yolunuzda: hemen yavaşlamalısınız.'],
 ['Je rijdt 50 binnen de kom. Vlak voor je rent een kind tussen twee geparkeerde auto’s de weg op. Wat doe je?',HZ.nl,'Het kind is dichtbij en op jouw weg: je moet direct snelheid minderen.']);
A('hazard',{k:'r',rural:1,v:[['car','A','me',0,{x:167,y:150}]]},2,
 ['طريق خارج المدينة بسرعة 80، الجو صافٍ ولا أحد أمامك أو خلفك. ماذا تفعل؟',HZ.ar,'لا يوجد خطر وسرعتك مناسبة: لا حاجة لفعل شيء.'],
 ['Şehir dışında 80’lik yol, hava açık, önünüzde ve arkanızda kimse yok. Ne yaparsınız?',HZ.tr,'Tehlike yok ve hızınız uygun: bir şey yapmanız gerekmez.'],
 ['Je rijdt 80 op een weg buiten de kom. Het is helder en er is niemand voor of achter je. Wat doe je?',HZ.nl,'Er is geen gevaar en je snelheid past: je hoeft niets te doen.']);
A('hazard',{k:'x',v:[['car','S','me','s'],['car','E','A','s',{d:52}]]},0,
 ['تقترب بسرعة 30 من تقاطع متساوٍ، وسيارة من اليمين قريبة جداً من التقاطع. ماذا تفعل؟',HZ.ar,'القادم من اليمين له الأفضلية وهو قريب: يجب أن تخفف السرعة لتعطيه الأفضلية.'],
 ['30 ile eşdeğer bir kavşağa yaklaşıyorsunuz; sağdan gelen bir araç kavşağa çok yakın. Ne yaparsınız?',HZ.tr,'Sağdan gelenin önceliği var ve yakın: yol vermek için yavaşlamalısınız.'],
 ['Je nadert met 30 een gelijkwaardige kruising. Een auto van rechts is al vlak bij de kruising. Wat doe je?',HZ.nl,'Verkeer van rechts gaat voor en is dichtbij: je moet snelheid minderen om voorrang te verlenen.']);
A('hazard',{k:'h',v:[['car','A','me',0,{x:150,y:170}],['car','A','',0,{x:150,y:40,hz:1}],['car','A','',0,{x:106,y:50,hz:1}],['truck','A','',0,{x:194,y:45}]]},1,
 ['على الطريق السريع ترى بعيداً أمامك سيارات تشغّل أضواء التحذير، والمسافة ما زالت كبيرة. ماذا تفعل؟',HZ.ar,'زحمة تتكوّن بعيداً: ارفع قدمك عن البنزين واستعد، لا حاجة لفرملة قوية الآن.'],
 ['Otoyolda çok ileride dörtlülerini yakan araçlar görüyorsunuz, mesafe hâlâ büyük. Ne yaparsınız?',HZ.tr,'İleride trafik sıkışıyor: gazı bırakıp hazırlanın, şimdi sert fren gerekmez.'],
 ['Op de snelweg zie je ver voor je auto’s met alarmlichten aan. De afstand is nog groot. Wat doe je?',HZ.nl,'Er ontstaat verderop een file: gas loslaten en je voorbereiden. Hard remmen is nu niet nodig.']);
A('hazard',{k:'r',bay:1,v:[['car','A','me',0,{x:167,y:140}],['bus','A','A',0,{x:194,y:90}]],a:[['M194 58 C194 40 170 34 167 12',0]]},0,
 ['داخل المدينة. حافلة أمامك مباشرة في موقف الحافلات تعطي إشارة للخروج. ماذا تفعل؟',HZ.ar,'داخل المدينة تترك الحافلة تغادر الموقف، وهي قريبة: خفف السرعة.'],
 ['Şehir içi. Hemen önünüzde duraktaki otobüs çıkmak için sinyal veriyor. Ne yaparsınız?',HZ.tr,'Şehir içinde duraktan çıkan otobüse izin verirsiniz ve otobüs yakın: yavaşlayın.'],
 ['Binnen de kom. Vlak voor je geeft een bus bij de halte aan dat hij wil wegrijden. Wat doe je?',HZ.nl,'Binnen de kom laat je een bus van de halte wegrijden, en hij is dichtbij: snelheid minderen.']);
A('hazard',{k:'r',zebra:80,v:[['car','A','me',0,{x:167,y:150}],['ped','A','A',0,{x:194,y:88}]]},0,
 ['تسير بسرعة 30. أمامك بقليل ماشٍ ينتظر عند ممر المشاة. ماذا تفعل؟',HZ.ar,'الماشي عند ممر المشاة له الأفضلية، والممر قريب: خفف السرعة لتتركه يعبر.'],
 ['30 ile gidiyorsunuz. Biraz ileride yaya geçidinde bekleyen bir yaya var. Ne yaparsınız?',HZ.tr,'Yaya geçidinde bekleyen yayanın önceliği var ve geçit yakın: geçmesine izin vermek için yavaşlayın.'],
 ['Je rijdt 30. Vlak voor je staat een voetganger te wachten bij het zebrapad. Wat doe je?',HZ.nl,'Een voetganger bij het zebrapad gaat voor en het zebrapad is dichtbij: snelheid minderen.']);
A('hazard',{k:'r',rural:1,v:[['car','A','me',0,{x:167,y:165}],['bike','A','A',0,{x:176,y:70}],['car','A','',0,{x:133,y:40,r:180}]]},1,
 ['طريق 80 خارج المدينة. بعيداً أمامك دراج في مسارك، وتأتي سيارة من الاتجاه المقابل. ماذا تفعل؟',HZ.ar,'لا يمكنك التجاوز الآن بسبب القادم من الأمام: ارفع قدمك عن البنزين واستعد.'],
 ['Şehir dışında 80’lik yol. İleride şeridinizde bir bisikletli var ve karşıdan bir araç geliyor. Ne yaparsınız?',HZ.tr,'Karşıdan gelen araç yüzünden şimdi sollayamazsınız: gazı bırakıp hazırlanın.'],
 ['Een 80-weg buiten de kom. Een eind voor je fietst iemand in jouw rijstrook en er komt een tegenligger aan. Wat doe je?',HZ.nl,'Je kunt nu niet inhalen door de tegenligger: gas loslaten en je voorbereiden.']);
A('hazard',{k:'r',bike:1,v:[['car','A','me',0,{x:167,y:140}],['bike','A','A',0,{x:192,y:96}]],a:[['M192 80 C192 60 150 55 122 50',0]]},0,
 ['دراج على مسار الدراجات أمامك مباشرة ينظر خلفه ويرفع ذراعه اليسرى. ماذا تفعل؟',HZ.ar,'الدراج يريد الانعطاف يساراً أمامك وهو قريب: خفف السرعة فوراً.'],
 ['Hemen önünüzde bisiklet yolundaki bisikletli arkasına bakıyor ve sol kolunu kaldırıyor. Ne yaparsınız?',HZ.tr,'Bisikletli önünüzden sola dönmek istiyor ve yakın: hemen yavaşlayın.'],
 ['Vlak voor je kijkt een fietser op de fietsstrook achterom en steekt zijn linkerarm uit. Wat doe je?',HZ.nl,'De fietser wil vlak voor je linksaf: direct snelheid minderen.']);
A('hazard',{k:'h',ramp:'in',v:[['car','A','me',0,{x:194,y:125}],['car','A','A',0,{x:228,y:132,r:-12}],['car','A','',0,{x:150,y:118}]]},1,
 ['على الطريق السريع بجانبك سيارة على مسار الدخول بنفس مستواك، والمسار الأيسر مشغول. ماذا تفعل؟',HZ.ar,'لا يمكنك الانتقال لليسار: ارفع قدمك عن البنزين قليلاً ليدخل أمامك.'],
 ['Otoyolda yanınızda, aynı hizada katılım şeridinde bir araç var ve sol şerit dolu. Ne yaparsınız?',HZ.tr,'Sola geçemezsiniz: önünüze girebilmesi için biraz gazı bırakın.'],
 ['Op de snelweg rijdt naast je een auto op de invoegstrook, even ver als jij. De linkerstrook is bezet. Wat doe je?',HZ.nl,'Je kunt niet naar links: neem wat gas terug, zodat hij voor je kan invoegen.']);
A('hazard',{k:'o',v:[['car','S','me','s'],['car','A','A',0,{x:109,y:100,r:180}]],m:[['shark','S']]},0,
 ['تقترب بسرعة 30 من دوّار عليه أسنان قرش. سيارة على الدوّار تتجه نحو مدخلك وأنت على بُعد أمتار قليلة. ماذا تفعل؟',HZ.ar,'من على الدوّار له الأفضلية وهو قريب من مدخلك: خفف السرعة.'],
 ['Köpek balığı dişli bir dönel kavşağa 30 ile yaklaşıyorsunuz. Kavşaktaki bir araç girişinize doğru geliyor ve birkaç metre uzaktasınız. Ne yaparsınız?',HZ.tr,'Kavşaktakinin önceliği var ve girişinize yakın: yavaşlayın.'],
 ['Je nadert met 30 een rotonde met haaientanden. Een auto op de rotonde komt naar jouw invoeging toe en jij bent nog maar een paar meter weg. Wat doe je?',HZ.nl,'Verkeer op de rotonde gaat voor en is vlak bij jouw invoeging: snelheid minderen.']);
A('hazard',{k:'r',v:[['car','A','me',0,{x:167,y:165}],['ped','A','',0,{x:194,y:70}],['ped','A','',0,{x:194,y:92}],['ped','A','',0,{x:106,y:60}]],sg:[['J_KIDS',240,40,34]]},1,
 ['تسير بسرعة 30 قرب مدرسة. الدرس انتهى وأطفال كثيرون على الرصيف، لكن لا أحد على الطريق. ماذا تفعل؟',HZ.ar,'قد يعبر طفل فجأة: ارفع قدمك عن البنزين واستعد للتوقف.'],
 ['Bir okulun yakınında 30 ile gidiyorsunuz. Ders bitmiş, kaldırımda çok çocuk var ama yolda kimse yok. Ne yaparsınız?',HZ.tr,'Bir çocuk aniden geçebilir: gazı bırakıp durmaya hazırlanın.'],
 ['Je rijdt 30 bij een school. De les is uit en er staan veel kinderen op de stoep, maar niemand op de weg. Wat doe je?',HZ.nl,'Er kan plots een kind oversteken: gas loslaten en klaar zijn om te stoppen.']);
A('hazard',{k:'h',v:[['car','A','me',0,{x:194,y:150}],['car','A','',0,{x:194,y:40}],['car','A','',0,{x:150,y:90}]]},2,
 ['تسير على المسار الأيمن في الطريق السريع بالسرعة المسموحة، والمسافة كافية، والسير هادئ. ماذا تفعل؟',HZ.ar,'لا يوجد خطر: تتابع كما أنت.'],
 ['Otoyolun sağ şeridinde izin verilen hızla gidiyorsunuz; mesafe yeterli ve trafik sakin. Ne yaparsınız?',HZ.tr,'Tehlike yok: aynen devam edersiniz.'],
 ['Je rijdt op de rechterstrook van de snelweg met de toegestane snelheid. Er is genoeg afstand en het verkeer rijdt rustig. Wat doe je?',HZ.nl,'Er is geen gevaar: je rijdt gewoon door.']);
A('hazard',{k:'r',fx:'night',v:[['car','A','me',0,{x:167,y:150}],['ped','A','A',0,{x:160,y:96,r:90}]]},0,
 ['ليلاً داخل المدينة. ماشٍ بملابس داكنة يدخل الطريق فجأة أمامك مباشرة. ماذا تفعل؟',HZ.ar,'الماشي قريب جداً وفي طريقك: خفف السرعة فوراً.'],
 ['Gece şehir içi. Koyu renk giysili bir yaya aniden hemen önünüzde yola çıkıyor. Ne yaparsınız?',HZ.tr,'Yaya çok yakın ve yolunuzda: hemen yavaşlayın.'],
 ['’s Avonds binnen de kom stapt een voetganger in donkere kleren vlak voor je de weg op. Wat doe je?',HZ.nl,'De voetganger is dichtbij en op jouw weg: direct snelheid minderen.']);

/* ---------- Bijzondere weggebruikers ---------- */
A('users',{k:'r',zebra:70,v:[['car','A','me',0,{x:167,y:150}],['ped','A','A',0,{x:150,y:78,r:90}]]},0,
 ['شخص يحمل عصا بيضاء يريد عبور الطريق أمامك. ماذا تفعل؟',['أتوقف وأتركه يعبر','أستعمل الزمّور ليعرف أنني قادم','أمرّ ببطء خلفه'],'الكفيف ذو العصا البيضاء تتركه يعبر دائماً، ولا تستعمل الزمّور لأنه يربكه.'],
 ['Beyaz bastonlu biri önünüzde yolu geçmek istiyor. Ne yaparsınız?',['Durur ve geçmesine izin veririm','Geldiğimi bilsin diye korna çalarım','Arkasından yavaşça geçerim'],'Beyaz bastonlu görme engelliyi her zaman geçirirsiniz; korna onu şaşırtır.'],
 ['Iemand met een witte stok wil voor je de weg oversteken. Wat doe je?',['Stoppen en hem laten oversteken','Toeteren zodat hij weet dat ik eraan kom','Langzaam achter hem langs rijden'],'Een blinde met een witte stok laat je altijd oversteken. Toeteren maakt hem juist onzeker.']);
A('users',{k:'r',v:[['car','A','me',0,{x:167,y:165}],['bike','A','A',0,{x:162,y:80}],['bike','A','',0,{x:176,y:80}]]},0,
 ['دراجان يسيران جنباً إلى جنب أمامك. هل هذا مسموح؟',YN.ar,'يجوز لراكبي الدراجات السير اثنين بجانب بعض.'],
 ['Önünüzde iki bisikletli yan yana gidiyor. Buna izin var mı?',YN.tr,'Bisikletliler yan yana ikişer sürebilir.'],
 ['Voor je rijden twee fietsers naast elkaar. Mag dat?',YN.nl,'Fietsers mogen met z’n tweeën naast elkaar rijden.']);
A('users',{k:'r',bike:1,v:[['car','A','me',0,{x:167,y:150}],['bike','A','A',0,{x:192,y:80}]]},1,
 ['دراج أمامك يمدّ ذراعه اليسرى أفقياً. ماذا يعني ذلك؟',['يريد التوقف','يريد الانعطاف يساراً','يطلب منك التجاوز'],'الذراع اليسرى الممدودة = سينعطف يساراً. انتبه: سيقطع طريقك.'],
 ['Önünüzdeki bisikletli sol kolunu yana uzatıyor. Bu ne demek?',['Durmak istiyor','Sola dönmek istiyor','Sollamanızı istiyor'],'Yana uzatılan sol kol = sola dönecek. Dikkat: önünüzden geçecek.'],
 ['Een fietser voor je steekt zijn linkerarm uit. Wat betekent dat?',['Hij wil stoppen','Hij wil linksaf','Hij vraagt je om in te halen'],'Een uitgestoken linkerarm = hij gaat linksaf. Let op: hij gaat jouw weg kruisen.']);
A('users','J_KIDS',2,
 ['تسير في حي سكني ويلعب أطفال على الرصيف. ماذا تتوقع؟',["أن ينتبهوا إلى سيارتي وينتظروا","أن يبقوا على الرصيف حتى أمرّ","أن يركض أحدهم إلى الطريق فجأة"],'الأطفال لا يقدّرون السرعة والمسافة جيداً وقد يركضون فجأة.'],
 ['Bir mahallede gidiyorsunuz ve kaldırımda çocuklar oynuyor. Ne beklersiniz?',["Aracımı fark edip beklemelerini","Ben geçene dek kaldırımda kalmalarını","Birinin aniden yola koşmasını"],'Çocuklar hızı ve mesafeyi iyi tahmin edemez, aniden koşabilir.'],
 ['Je rijdt door een woonwijk en op de stoep spelen kinderen. Wat verwacht je?',["Dat ze mij zien aankomen en wachten","Dat ze op de stoep blijven tot ik voorbij ben","Dat er plotseling een kind de weg op rent"],'Kinderen schatten snelheid en afstand slecht in en kunnen plots de weg op rennen.']);
A('users','TL_GREEN',0,
 ['أصبحت الإشارة خضراء لك، لكن رجلاً مسناً ما زال يعبر ببطء أمامك. ماذا تفعل؟',["أنتظر حتى يصل إلى الجهة الأخرى","أنطلق بهدوء لأن إشارتي خضراء","أستعمل الزمّور ليعبر أسرع"],'الأخضر لا يعني أن تصدم أحداً: تنتظر حتى ينتهي من العبور.'],
 ['Işık size yeşil yandı ama yaşlı bir adam hâlâ önünüzden yavaşça geçiyor. Ne yaparsınız?',["Karşıya ulaşana kadar beklerim","Bana yeşil yandığı için yavaşça giderim","Hızlansın diye kısaca korna çalarım"],'Yeşil, birine çarpabileceğiniz anlamına gelmez: geçişini bitirene kadar beklersiniz.'],
 ['Het licht wordt groen voor jou, maar een oudere man steekt nog langzaam voor je over. Wat doe je?',["Wachten tot hij aan de overkant is","Rustig wegrijden, want ik heb groen","Kort toeteren, zodat hij doorloopt"],'Groen geeft je geen recht om iemand aan te rijden: je wacht tot hij veilig over is.']);
A('users',{k:'r',v:[['truck','A','A',0,{x:167,y:40,c:'#4b6b2f'}],['truck','A','',0,{x:167,y:110,c:'#4b6b2f'}],['car','A','me',0,{x:133,y:160,r:180}]]},1,
 ['كيف تعرف بداية ونهاية رتل عسكري؟',["علم أخضر على الأولى وعلم أزرق على الأخيرة","علم أزرق على الأولى وعلم أخضر على الأخيرة","أضواء زرقاء دوّارة على المركبتين الأولى والأخيرة"],'الأولى تحمل علماً أزرق والأخيرة علماً أخضر. بينهما لا تقطع الرتل.'],
 ['Askeri konvoyun başını ve sonunu nasıl anlarsınız?',["İlkinde yeşil, sonuncusunda mavi bayrak","İlkinde mavi, sonuncusunda yeşil bayrak","İlkinde ve sonuncusunda mavi tepe lambası"],'İlk araçta mavi, son araçta yeşil bayrak vardır. Aralarına girmezsiniz.'],
 ['Hoe herken je het begin en het einde van een militaire colonne?',["Groene vlag op het eerste, blauwe vlag op het laatste voertuig","Blauwe vlag op het eerste, groene vlag op het laatste voertuig","Blauw zwaailicht op zowel het eerste als het laatste voertuig"],'Het eerste voertuig heeft een blauwe vlag, het laatste een groene. Daartussen onderbreek je de colonne niet.']);
A('users',{k:'r',v:[['car','A','me',0,{x:167,y:150}],['bike','A','A',0,{x:172,y:70,c:'#e08a1e'}]]},1,
 ['ما السرعة القصوى التي تصل إليها الدراجة الكهربائية السريعة (speed pedelec)؟',['25 كم/س','45 كم/س','60 كم/س'],'الـspeed pedelec تصل إلى 45 كم/س وتُعامل كدراجة نارية صغيرة (bromfiets). لا تستهن بسرعتها.'],
 ['Speed pedelec en fazla kaç km/sa gidebilir?',['25 km/sa','45 km/sa','60 km/sa'],'Speed pedelec 45 km/sa’e kadar gider ve bromfiets sayılır. Hızını küçümsemeyin.'],
 ['Hoe hard kan een speed pedelec maximaal rijden?',['25 km/u','45 km/u','60 km/u'],'Een speed pedelec haalt 45 km/u en telt als bromfiets. Schat zijn snelheid niet te laag in.']);
A('users','SNOR',0,
 ['ما السرعة القصوى للدراجة ذات اللوحة الزرقاء (snorfiets)؟',['25 كم/س','45 كم/س','30 كم/س'],'الـsnorfiets (لوحة زرقاء) سرعتها القصوى 25 كم/س.'],
 ['Mavi plakalı snorfiets’in azami hızı nedir?',['25 km/sa','45 km/sa','30 km/sa'],'Snorfiets (mavi plaka) en fazla 25 km/sa gidebilir.'],
 ['Hoe hard mag een snorfiets (blauw kenteken) maximaal?',['25 km/u','45 km/u','30 km/u'],'Een snorfiets met een blauw kenteken mag maximaal 25 km/u.']);

/* ---------- Alcohol, drugs en vermoeidheid ---------- */
A('alc',null,1,
 ['كم سنة على الأقل تبقى «سائقاً مبتدئاً» بحد كحول 0.2 بعد الحصول على رخصة B؟',['سنة واحدة','5 سنوات','10 سنوات'],'أول 5 سنوات بعد الحصول على الرخصة تبقى سائقاً مبتدئاً: الحد 0.2 بالألف.'],
 ['B ehliyetini aldıktan sonra en az kaç yıl 0,2 sınırıyla «acemi sürücü» sayılırsınız?',['1 yıl','5 yıl','10 yıl'],'Ehliyeti aldıktan sonraki ilk 5 yıl acemi sürücüsünüz: sınır 0,2 promil.'],
 ['Hoe lang ben je na het halen van rijbewijs B minstens beginnend bestuurder (limiet 0,2 promille)?',['1 jaar','5 jaar','10 jaar'],'De eerste 5 jaar na het halen van je rijbewijs ben je beginnend bestuurder: 0,2 promille.']);
A('alc',{k:'r',fx:'night',v:[['car','A','me',0,{x:167,y:150}],['car','A','A',0,{x:133,y:60,r:180}]]},0,
 ['ماذا يفعل الكحول بقيادتك؟',["يبطئ ردّ فعلك ويُضعف تقديرك للمسافات","يجعلك أهدأ فتنتبه أكثر إلى الطريق","لا يظهر أثره إلا بعد عدة كؤوس"],'حتى القليل من الكحول يطيل زمن رد الفعل ويجعلك تخاطر أكثر.'],
 ['Alkol sürüşünüzü nasıl etkiler?',["Geç tepki verir, mesafeleri kötü tahmin edersiniz","Sakinleşir ve yola daha iyi dikkat edersiniz","Etkisini ancak birkaç kadehten sonra gösterir"],'Az alkol bile tepki süresini uzatır ve daha çok risk almanıza yol açar.'],
 ['Wat doet alcohol met je rijgedrag?',["Je reageert later en schat afstanden slechter in","Je wordt rustiger en let daardoor beter op","Je merkt er pas na een paar glazen iets van"],'Ook een beetje alcohol maakt je reactie trager en je neemt meer risico.']);
A('alc',{k:'r',v:[['police','A','A',0,{x:194,y:70}],['car','A','me',0,{x:167,y:150}]]},1,
 ['تعاطيت مخدرات أمس مساءً ولم تشرب كحولاً. هل يجوز لك أن تقود اليوم دون تفكير؟',YN.ar,'المخدرات قد تبقى في جسمك وتؤثر على قيادتك أطول مما تظن. القيادة تحت تأثيرها ممنوعة.'],
 ['Dün akşam uyuşturucu kullandınız, alkol içmediniz. Bugün hiç düşünmeden araç kullanabilir misiniz?',YN.tr,'Uyuşturucu sandığınızdan uzun süre vücutta kalıp sürüşü etkileyebilir. Etkisi altında sürmek yasaktır.'],
 ['Je hebt gisteravond drugs gebruikt en geen alcohol gedronken. Mag je vandaag zonder nadenken rijden?',YN.nl,'Drugs kunnen langer in je lichaam blijven en je rijden beïnvloeden dan je denkt. Rijden onder invloed is verboden.']);
A('alc',null,2,
 ['شربت كأساً واحدة وتعاطيت أيضاً القليل من المخدرات. ما الحد المسموح للكحول في هذه الحالة؟',["0.5 بالألف كالمعتاد","0.8 بالألف، لأنها كأس واحدة فقط","صفر، فالجمع بينهما ممنوع"],'عند الجمع بين الكحول والمخدرات يكون الحد صفراً للجميع: حتى كأس واحدة تكون عندها أكثر من المسموح.'],
 ['Bir kadeh içtiniz ve biraz da uyuşturucu kullandınız. Bu durumda alkol sınırı nedir?',["0,5 promil, normalde olduğu gibi","0,8 promil, çünkü sadece bir kadeh","Sıfır, çünkü ikisi birlikte yasak"],'Alkol ve uyuşturucu birlikteyse herkes için sınır sıfırdır: tek kadeh bile fazladır.'],
 ['Je hebt één glas op en ook een beetje drugs gebruikt. Welke alcohollimiet geldt dan?',["0,5 promille, zoals normaal","0,8 promille, want het is maar één glas","Nul, want de combinatie is verboden"],'Bij alcohol samen met drugs geldt een nullimiet, voor iedereen: ook één glas is dan te veel.']);
A('alc','FIRSTAID',1,
 ['أخذت حبة منوّم في الليل. هل يمكن أن تؤثر على قيادتك صباحاً؟',["لا، فأثرها يزول بعد ليلة من النوم","نعم، اقرأ النشرة واسأل الصيدلي","لا، إذا شربت القهوة أولاً في الصباح"],'بعض أدوية النوم تؤثر حتى الصباح التالي. اقرأ النشرة وانتبه للملصق الأصفر.'],
 ['Gece bir uyku hapı aldınız. Sabah sürüşünüzü etkileyebilir mi?',["Hayır, bir gece uyuyunca etkisi geçer","Evet, prospektüsü okuyun, eczacıya sorun","Hayır, sabah önce kahve içerseniz"],'Bazı uyku ilaçları ertesi sabaha kadar etkilidir. Prospektüsü okuyun ve sarı etikete dikkat edin.'],
 ['Je hebt ’s nachts een slaappil genomen. Kan die je rijden ’s ochtends nog beïnvloeden?',["Nee, na een nacht slapen is hij uitgewerkt","Ja, lees de bijsluiter en vraag de apotheek","Nee, als je ’s ochtends eerst koffie drinkt"],'Sommige slaapmiddelen werken de volgende ochtend nog. Lees de bijsluiter en let op de gele sticker.']);
A('alc',{k:'r',fx:'night',v:[['car','A','me',0,{x:167,y:150}]]},1,
 ['كم يحتاج الجسم تقريباً للتخلص من كأس واحدة من الكحول؟',["نحو ربع ساعة","نحو ساعة ونصف","نحو ست ساعات"],'الكبد يحتاج نحو ساعة ونصف لكل كأس، ولا شيء يسرّع ذلك.'],
 ['Vücudun bir kadeh alkolden kurtulması yaklaşık ne kadar sürer?',["Yaklaşık on beş dakika","Yaklaşık bir buçuk saat","Yaklaşık altı saat"],'Karaciğer her kadeh için yaklaşık bir buçuk saat ister; bunu hızlandıran bir şey yoktur.'],
 ['Hoe lang doet je lichaam ongeveer over het afbreken van één glas alcohol?',["Ongeveer een kwartier","Ongeveer anderhalf uur","Ongeveer zes uur"],'Je lever doet ongeveer anderhalf uur over een glas, en niets maakt dat sneller.']);
A('alc',{k:'r',v:[['police','A','A',0,{x:194,y:70}],['car','A','me',0,{x:167,y:150}]]},0,
 ['الشرطة تطلب منك اختبار نفخ للكحول وأنت ترفض. ما الحكم؟',["هذه مخالفة يعاقب عليها القانون","هذا مسموح إذا لم تشرب الكحول","تحصل على تحذير شفهي فقط"],'رفض اختبار الكحول مخالفة يعاقب عليها، وغالباً تُسحب رخصتك.'],
 ['Polis sizden alkol üfleme testi istiyor ve siz reddediyorsunuz. Sonuç?',["Bu, cezası olan bir suçtur","Alkol almadıysanız serbesttir","Sadece bir uyarı alırsınız"],'Alkol testini reddetmek cezalandırılır; çoğu zaman ehliyetinize el konur.'],
 ['De politie vraagt je om een blaastest en je weigert. Wat is het gevolg?',["Dat is een strafbaar feit","Dat mag als je nuchter bent","Je krijgt alleen een waarschuwing"],'Weigeren van een blaastest is strafbaar; meestal wordt je rijbewijs ingevorderd.']);
A('alc',{k:'h',sh:1,v:[['car','A','me',0,{x:194,y:140}],['car','A','',0,{x:150,y:60}]]},2,
 ['تشعر بالنعاس أثناء القيادة على الطريق السريع. ما الذي يساعد فعلاً؟',["فتح النافذة ومتابعة القيادة بهواء بارد","رفع صوت الراديو والتحدث مع الركاب","التوقف في مكان آمن للراحة أو النوم"],'النافذة والراديو يساعدان لدقائق فقط. الحل الحقيقي: توقف واسترح.'],
 ['Otoyolda sürerken uykunuz geliyor. Gerçekten ne işe yarar?',["Camı açıp içeri giren serin havayla yola devam etmek","Radyoyu açıp yanınızdakilerle konuşmak","Güvenli bir yerde durup dinlenmek veya uyumak"],'Cam ve radyo sadece birkaç dakika işe yarar. Gerçek çözüm: durun ve dinlenin.'],
 ['Je wordt slaperig op de snelweg. Wat helpt echt?',["Het raam openzetten en met frisse lucht doorrijden","De radio harder zetten en met je passagier praten","Op een veilige plek stoppen en rusten of slapen"],'Raam en radio helpen maar een paar minuten. Echt helpen doet alleen stoppen en rusten.']);

/* ---------- Ongevallen en eerste hulp ---------- */
A('aid',{k:'r',hz:1,tri:[178,186],v:[['car','A','me',0,{x:172,y:150}],['car','A','',0,{x:160,y:66,r:24}],['car','A','',0,{x:142,y:40,r:160}]],ask:{hz:0,tri:0}},0,
 ['وصلت أولاً إلى مكان حادث. ما أول شيء تفعله؟',["أنتبه للخطر وأؤمّن مكان الحادث","أُخرج المصابين فوراً من السيارات","أصوّر الحادث للشرطة والتأمين"],'أولاً سلامتك وسلامة الآخرين، ثم 112، ثم الإسعاف الأولي.'],
 ['Bir kaza yerine ilk siz geldiniz. İlk ne yaparsınız?',["Tehlikeye dikkat eder, yeri güvenli hale getiririm","Yaralıları hemen araçlardan dışarı çıkarırım","Polis ve sigorta için kazanın fotoğrafını çekerim"],'Önce kendinizin ve başkalarının güvenliği, sonra 112, sonra ilk yardım.'],
 ['Je komt als eerste bij een ongeval. Wat doe je eerst?',["Letten op gevaar en de plek veilig maken","De gewonden meteen uit de auto’s halen","Foto’s maken voor de politie en de verzekering"],'Eerst je eigen veiligheid en die van anderen, dan 112 bellen, dan eerste hulp.']);
A('aid',{k:'r',v:[['amb','A','A',0,{x:167,y:60}],['car','A','me',0,{x:133,y:150,r:180,hz:1}]]},0,
 ['حادث فيه جرحى. بأي رقم تتصل؟',['112','0900-8844','رقم شركة التأمين'],'في الحالات الطارئة مع جرحى تتصل بـ112.'],
 ['Yaralılı bir kaza var. Hangi numarayı ararsınız?',['112','0900-8844','Sigorta şirketinin numarası'],'Yaralı olan acil durumlarda 112’yi ararsınız.'],
 ['Er is een ongeval met gewonden. Welk nummer bel je?',['112','0900-8844','Het nummer van de verzekering'],'Bij spoed met gewonden bel je 112.']);
A('aid','FIRSTAID',1,
 ['مصاب فاقد للوعي لكنه يتنفس بشكل طبيعي. ماذا تفعل؟',["أجلسه وأسند ظهره إلى شيء ثابت","أتصل بـ112 وأُبقي مجرى التنفس مفتوحاً","أتركه على ظهره وأرفع ساقيه"],'اتصل بـ112، وأمِل الرأس إلى الخلف وارفع الذقن ليبقى مجرى التنفس مفتوحاً، وراقب التنفس باستمرار. إذا كان المصاب يتقيأ أو على وشك التقيؤ، فضعه على جانبه.'],
 ['Bilinci kapalı bir yaralı normal nefes alıyor. Ne yaparsınız?',["Sırtını bir yere dayayıp oturturum","112’yi arar, hava yolunu açık tutarım","Sırtüstü bırakıp bacaklarını kaldırırım"],'112’yi arayın, başı geriye eğin ve çeneyi kaldırın; böylece hava yolu açık kalır. Nefesini sürekli kontrol edin. Yaralı kusuyorsa veya kusmak üzereyse onu yan yatırın.'],
 ['Een slachtoffer is bewusteloos maar ademt normaal. Wat doe je?',["Rechtop tegen een muur laten zitten","112 bellen en de luchtweg openhouden","Op de rug laten en de benen optillen"],'Bel 112, kantel het hoofd achterover en til de kin op. Zo blijft de luchtweg open. Blijf de ademhaling controleren. Moet het slachtoffer (bijna) braken, leg het dan op de zij.']);
A('aid','FIRSTAID',2,
 ['مصاب لا يتنفس. ماذا تفعل؟',["أضعه في وضعية جانبية وأتصل بـ 112","أتركه كما هو وأنتظر سيارة الإسعاف","أتصل بـ 112 وأبدأ الإنعاش القلبي"],'من لا يتنفس يحتاج إنعاشاً فوراً. كل دقيقة مهمة.'],
 ['Yaralı nefes almıyor. Ne yaparsınız?',["Yan yatırır ve 112’yi ararım","Dokunmadan ambulansı beklerim","112’yi arar, kalp masajına başlarım"],'Nefes almayan kişiye hemen kalp masajı gerekir. Her dakika önemlidir.'],
 ['Een slachtoffer ademt niet. Wat doe je?',["In de stabiele zijligging leggen en 112 bellen","Hem laten liggen en op de ambulance wachten","112 bellen en beginnen met reanimeren"],'Wie niet ademt, moet direct gereanimeerd worden. Elke minuut telt.']);
A('aid',{k:'r',v:[['moto','A','A',0,{x:160,y:90,r:70}],['car','A','me',0,{x:167,y:160,hz:1}]]},1,
 ['راكب دراجة نارية سقط ويتنفس بشكل طبيعي. هل تنزع خوذته؟',["نعم، ليستلقي براحة أكبر على الأرض","لا، إلا إذا كان ذلك ضرورياً للتنفس","نعم، ليكون جاهزاً للنقل بسرعة"],'نزع الخوذة قد يضر الرقبة. لا تنزعها إلا إذا كان التنفس في خطر. لكن افتح واقي الوجه.'],
 ['Düşen bir motosikletli normal nefes alıyor. Kaskını çıkarır mısınız?',["Evet, yerde daha rahat yatsın diye","Hayır, sadece nefes için gerekirse","Evet, nakil için hazır olsun diye"],'Kaskı çıkarmak boyna zarar verebilir. Sadece nefes tehlikedeyse çıkarın. Ama vizörü açın.'],
 ['Een motorrijder is gevallen en ademt normaal. Zet je zijn helm af?',["Ja, want dan ligt hij prettiger op de grond","Nee, alleen als het nodig is voor de ademhaling","Ja, want dan is hij sneller klaar voor vervoer"],'Een helm afzetten kan de nek beschadigen. Doe het alleen als de ademhaling in gevaar is. Open wel het vizier.']);
A('aid',{k:'r',v:[['car','A','A',0,{x:196,y:70}],['car','A','me',0,{x:196,y:130}]],ask:{v:[['car','A','A',0,{x:166,y:82}],['car','A','me',0,{x:168,y:110}]]}},0,
 ['اصطدام بسيط بأضرار مادية فقط، والسيارتان تستطيعان السير. ماذا تفعلان؟',["نركن السيارتين جانباً ونملأ معاً استمارة الأضرار الأوروبية","نترك السيارتين في مكانهما وننتظر الشرطة لتسجّل كل شيء","نتابع السير ويتصل كل منا بشركة تأمينه لاحقاً من البيت"],'أضرار مادية فقط: أخلِ الطريق واملأ الاستمارة معاً.'],
 ['Sadece maddi hasarlı küçük bir çarpışma; iki araç da gidebiliyor. Ne yaparsınız?',["Araçları kenara çeker, Avrupa kaza tutanağını birlikte doldururuz","Araçları yerinde bırakır, her şeyi kaydetmesi için polisi bekleriz","Yola devam eder, sigortamızı daha sonra evden ararız"],'Sadece maddi hasar: yolu boşaltın ve tutanağı birlikte doldurun.'],
 ['Een kleine aanrijding met alleen blikschade; beide auto’s kunnen nog rijden. Wat doen jullie?',["De auto’s aan de kant zetten en samen het schadeformulier invullen","De auto’s laten staan en wachten tot de politie alles heeft genoteerd","Meteen doorrijden en later thuis ieder de eigen verzekering bellen"],'Alleen blikschade: maak de weg vrij en vul samen het schadeformulier in.']);
A('aid',{k:'r',v:[['car','A','A',0,{x:194,y:90,c:'#8a8f96'}],['car','A','me',0,{x:167,y:120}]],tx:[['!',180,80]]},1,
 ['أثناء الركن تصدم سيارة متوقفة ولا يراك أحد. ماذا تفعل؟',["أنتظر خمس دقائق ثم أغادر المكان","أترك بياناتي لصاحبها أو أبلغ الشرطة","أصوّر الأضرار بهاتفي ثم أغادر المكان"],'الذهاب بعد حادث دون ترك بياناتك مخالفة يعاقب عليها.'],
 ['Park ederken duran bir araca çarpıyorsunuz ve kimse görmüyor. Ne yaparsınız?',["Beş dakika bekler, sonra oradan ayrılırım","Sahibine bilgilerimi bırakır veya polise bildiririm","Hasarın fotoğrafını çeker, sonra oradan ayrılırım"],'Kazadan sonra bilgi bırakmadan gitmek cezalandırılır.'],
 ['Bij het parkeren raak je een geparkeerde auto en niemand ziet het. Wat doe je?',["Vijf minuten wachten en daarna wegrijden","Mijn gegevens achterlaten of de politie melden","Een foto van de schade maken en daarna wegrijden"],'Doorrijden na een ongeval zonder je gegevens te geven is strafbaar.']);
A('aid','FIRSTAID',0,
 ['مصاب بحرق في يده. ما الإسعاف الأولي الصحيح؟',["تبريده 10 دقائق بماء فاتر جارٍ","تبريده 10 دقائق بثلج على الجلد","دهنه فوراً بزبدة أو معجون أسنان"],'برّد الحرق بماء فاتر جارٍ نحو 10 دقائق. لا زبدة ولا ثلج مباشر.'],
 ['Birinin elinde yanık var. Doğru ilk yardım nedir?',["10 dakika ılık akan suyla soğutmak","10 dakika cilde buz koyup soğutmak","Hemen tereyağı veya diş macunu sürmek"],'Yanığı yaklaşık 10 dakika ılık akan suyla soğutun. Tereyağı veya doğrudan buz olmaz.'],
 ['Iemand heeft een brandwond aan zijn hand. Wat is de juiste eerste hulp?',["10 minuten koelen met lauw stromend water","10 minuten koelen met ijs direct op de huid","Direct insmeren met boter of met tandpasta"],'Koel een brandwond ongeveer 10 minuten met lauw stromend water. Geen boter en geen ijs direct op de huid.']);

/* ---------- Rijbewijs en documenten ---------- */
A('docs','AGE75',0,
 ['هل يجب أن تحمل رخصة القيادة معك أثناء القيادة؟',YN.ar,'يجب أن تستطيع إظهار رخصتك للشرطة عندما تقود.'],
 ['Araç kullanırken ehliyetinizi yanınızda taşımak zorunda mısınız?',YN.tr,'Araç kullanırken ehliyetinizi polise gösterebilmeniz gerekir.'],
 ['Moet je je rijbewijs bij je hebben als je rijdt?',YN.nl,'Als je rijdt, moet je je rijbewijs aan de politie kunnen laten zien.']);
A('docs',{k:'r',v:[['car','A','me',0,{x:167,y:140}]]},1,
 ['عمرك 17 ونجحت في امتحان القيادة (2toDrive). هل يجوز لك القيادة وحدك؟',YN.ar,'حتى عمر 18 تقود فقط وبجانبك مرافق (coach) مذكور في بطاقة المرافقين (begeleiderspas).'],
 ['17 yaşındasınız ve sınavı geçtiniz (2toDrive). Tek başınıza sürebilir misiniz?',YN.tr,'18 yaşına kadar yalnızca refakatçi kartınızda (begeleiderspas) adı geçen bir koç yanınızdayken sürebilirsiniz.'],
 ['Je bent 17 en hebt je rijexamen gehaald (2toDrive). Mag je alleen rijden?',YN.nl,'Tot je 18e rijd je alleen met een coach naast je die op je begeleiderspas staat.']);
A('docs','PLATE',2,
 ['من المسؤول عن أن تكون للسيارة شهادة فحص APK صالحة؟',["الورشة التي تصون السيارة","محطة الفحص التي أجرت فحص APK السابق","صاحب التسجيل (kentekenhouder)"],'على صاحب التسجيل أن يضمن فحص APK في موعده والتأمين. وإذا قدت سيارة ليس لها APK صالح فأنت كسائق أيضاً معرّض للعقوبة.'],
 ['Aracın geçerli bir APK’sı olmasından kim sorumludur?',["Aracın düzenli bakımını yapan servis","Önceki APK’yı yapan muayene istasyonu","Ruhsat sahibi (kentekenhouder)"],'Aracın zamanında APK’dan geçmesini ve sigortalı olmasını ruhsat sahibi sağlamalıdır. Geçerli APK’sı olmayan bir aracı kullanırsanız sürücü olarak siz de ceza alabilirsiniz.'],
 ['Wie is verantwoordelijk dat een auto een geldige APK heeft?',["De garage die de auto onderhoudt","Het keuringsstation dat de vorige APK deed","De kentekenhouder van de auto"],'De kentekenhouder moet zorgen dat de auto op tijd APK-gekeurd en verzekerd is. Rij je in een auto zonder geldige APK, dan ben je ook als bestuurder strafbaar.']);
A('docs',{k:'r',v:[['car','A','',0,{x:194,y:90,c:'#8a8f96'}],['car','A','me',0,{x:167,y:150}]]},0,
 ['سيارتك متوقفة على الطريق العام ولا تستخدمها حالياً. هل يجب أن تكون مؤمّنة (WA)؟',YN.ar,'كل سيارة لها رقم تسجيل يجب أن تكون مؤمّنة، حتى لو لم تُستعمل. إلا إذا عُلّق التسجيل.'],
 ['Aracınız kamuya açık yolda park halinde ve şu an kullanmıyorsunuz. WA sigortalı olmak zorunda mı?',YN.tr,'Plakalı her araç kullanılmasa bile sigortalı olmalıdır; plaka askıya alınmadıysa.'],
 ['Je auto staat op de openbare weg en je gebruikt hem nu niet. Moet hij WA-verzekerd zijn?',YN.nl,'Elke auto met een kenteken moet verzekerd zijn, ook als je er niet mee rijdt, tenzij het kenteken geschorst is.']);
A('docs','TRAILER',0,
 ['لديك رخصة B. هل يجوز لك جرّ مقطورة صغيرة وزنها 500 كغ خلف سيارتك؟',YN.ar,'مع رخصة B يجوز جرّ مقطورة حتى 750 كغ، وأكثر إذا لم يتجاوز المجموع 3500 كغ.'],
 ['B ehliyetiniz var. Aracınızın arkasına 500 kg’lık küçük bir römork takabilir misiniz?',YN.tr,'B ehliyetiyle 750 kg’a kadar römork çekebilirsiniz; toplam 3500 kg’ı geçmezse daha ağırını da.'],
 ['Je hebt rijbewijs B. Mag je een kleine aanhanger van 500 kg achter je auto trekken?',YN.nl,'Met rijbewijs B mag een aanhanger tot 750 kg, en zwaarder als het totaal niet boven 3500 kg komt.']);
A('docs','BUSSIDE',1,
 ['كم راكباً (غير السائق) يجوز لك نقلهم كحد أقصى برخصة B؟',['5','8','12'],'رخصة B: حتى 8 ركاب إضافة إلى السائق.'],
 ['B ehliyetiyle sürücü hariç en fazla kaç yolcu taşıyabilirsiniz?',['5','8','12'],'B ehliyeti: sürücü hariç en fazla 8 yolcu.'],
 ['Hoeveel passagiers (naast de bestuurder) mag je met rijbewijs B maximaal vervoeren?',['5','8','12'],'Rijbewijs B: maximaal 8 passagiers naast de bestuurder.']);
A('docs','AGE75',1,
 ['مدة صلاحية رخصة القيادة انتهت أمس. هل يجوز لك أن تقود اليوم إلى البلدية؟',YN.ar,'برخصة منتهية لا تقود أبداً، ولا حتى مسافة قصيرة.'],
 ['Ehliyetinizin süresi dün doldu. Bugün belediyeye araçla gidebilir misiniz?',YN.tr,'Süresi dolmuş ehliyetle hiç araç kullanmazsınız, kısa bir mesafe bile.'],
 ['Je rijbewijs is gisteren verlopen. Mag je vandaag nog naar het gemeentehuis rijden om een nieuw aan te vragen?',YN.nl,'Met een verlopen rijbewijs rijd je niet, ook niet een klein stukje.']);

/* ---------- Voorrang ---------- */
A('prio',{k:'x',v:[['car','S','me','s'],['bike','W','A','s']],m:[['shark','S']]},1,
 ['أمامك أسنان قرش وتريد السير مستقيماً. دراج على الطريق الرئيسي قادم من اليسار. من يمر أولاً؟',['أنت','الدراج'],'مع أسنان القرش تعطي الأفضلية لكل السائقين على الطريق الذي تدخله، من اليمين ومن اليسار.'],
 ['Önünüzde köpek balığı dişleri var ve düz gitmek istiyorsunuz. Ana yolda soldan bir bisikletli geliyor. Önce kim geçer?',['Siz','Bisikletli'],'Köpek balığı dişlerinde girdiğiniz yoldaki tüm sürücülere, soldan da sağdan da yol verirsiniz.'],
 ['Je hebt haaientanden en wilt rechtdoor. Op de hoofdweg komt een fietser van links. Wie gaat eerst?',['Jij','De fietser'],'Bij haaientanden verleen je voorrang aan alle bestuurders op de weg die je oprijdt, van links én van rechts.']);
A('prio',{k:'x',v:[['car','S','me','l'],['bike','N','A','s']]},1,
 ['تنعطف يساراً، ودراج من الاتجاه المقابل يسير مستقيماً. من يمر أولاً؟',['أنت','الدراج'],'المستقيم يمر قبل المنعطف يساراً من الاتجاه المقابل، والدراج أيضاً.'],
 ['Sola dönüyorsunuz, karşıdan bir bisikletli düz gidiyor. Önce kim geçer?',['Siz','Bisikletli'],'Düz giden, karşıdan sola dönenden önce geçer; bisikletli de.'],
 ['Je slaat linksaf en een fietser van de andere kant gaat rechtdoor. Wie gaat eerst?',['Jij','De fietser'],'Rechtdoor gaat voor linksaf van de tegenligger, ook als dat een fietser is.']);
A('prio',{k:'o',v:[['car','A','me',0,{x:109,y:100,r:180}],['car','S','A','s']],m:[['shark','S'],['shark','W'],['shark','N'],['shark','E']]},0,
 ['أنت على الدوّار وعند كل المداخل أسنان قرش. سيارة تريد الدخول من اليمين. من يمر أولاً؟',['أنت','السيارة التي تدخل'],'أسنان القرش عند المداخل تعني أن من على الدوّار له الأفضلية.'],
 ['Dönel kavşaktasınız ve tüm girişlerde köpek balığı dişleri var. Sağdan bir araç girmek istiyor. Önce kim geçer?',['Siz','Giren araç'],'Girişlerdeki köpek balığı dişleri, kavşaktakinin öncelikli olduğu anlamına gelir.'],
 ['Je rijdt op de rotonde en bij alle ingangen liggen haaientanden. Een auto wil van rechts de rotonde op. Wie gaat eerst?',['Jij','De auto die de rotonde op wil'],'Haaientanden bij de ingangen betekenen: verkeer op de rotonde gaat voor.']);
A('prio','STOP',2,
 ['توقفت تماماً عند لافتة STOP. لمن تعطي الأفضلية بعد ذلك؟',["لحركة السير القادمة من اليمين فقط","فقط لمن وصل إلى التقاطع قبلي","لكل السائقين على الطريق الذي أدخله"],'بعد التوقف تعطي الأفضلية لكل السائقين على الطريق الذي تدخله.'],
 ['STOP levhasında tamamen durdunuz. Sonra kime yol verirsiniz?',["Sadece sağdan gelen trafiğe","Sadece kavşağa benden önce varanlara","Girdiğim yoldaki tüm sürücülere"],'Durduktan sonra girdiğiniz yoldaki tüm sürücülere yol verirsiniz.'],
 ['Je bent volledig gestopt bij een stopbord. Aan wie verleen je daarna voorrang?',["Alleen aan het verkeer dat van de rechterkant komt","Alleen aan wie eerder bij de kruising was","Aan alle bestuurders op de weg die ik oprijd"],'Na het stoppen verleen je voorrang aan alle bestuurders op de weg die je oprijdt.']);

/* ---------- Borden ---------- */
A('signs','C1',1,
 ['هل يجوز لك الدخول بالدراجة الهوائية عند هذه اللافتة؟',YN.ar,'C1 = مغلق أمام كل المركبات في الاتجاهين، والدراجة مركبة أيضاً. يجوز المشي بجانبها.'],
 ['Bu levhada bisikletle girebilir misiniz?',YN.tr,'C1 = her iki yönde tüm araçlara kapalı; bisiklet de araçtır. Elinizde yürütebilirsiniz.'],
 ['Mag je bij dit bord met de fiets de weg in?',YN.nl,'C1 = gesloten voor alle voertuigen in beide richtingen, ook voor fietsen. Lopen met de fiets aan de hand mag wel.']);
A('signs','C12',1,
 ['هل يجوز لك الدخول بالسيارة عند هذه اللافتة؟',YN.ar,'C12 = مغلق أمام المركبات الآلية، ومنها السيارة.'],
 ['Bu levhada otomobille girebilir misiniz?',YN.tr,'C12 = motorlu taşıtlara kapalı; otomobil de buna dahildir.'],
 ['Mag je bij dit bord met de auto de weg in?',YN.nl,'C12 = gesloten voor motorvoertuigen, dus ook voor jouw auto.']);
A('signs','J_WORK',0,
 ['ماذا تتوقع بعد هذه اللافتة؟',["أعمالاً على الطريق وعمّالاً قريبين","ممراً مخصّصاً لعبور المشاة","ملعباً فيه أطفال قرب الطريق"],'لافتة «أعمال على الطريق»: خفف السرعة وانتبه للعمال والمركبات.'],
 ['Bu levhadan sonra ne beklersiniz?',["Yol çalışması ve yakında işçiler","Yayalar için bir geçiş yeri","Yola yakın bir çocuk parkı"],'«Yol çalışması» levhası: yavaşlayın, işçilere ve araçlara dikkat edin.'],
 ['Wat verwacht je na dit bord?',["Werk in uitvoering met werklui op de weg","Een oversteekplaats voor voetgangers","Een speelplaats met kinderen bij de weg"],'Werk in uitvoering: snelheid aanpassen en letten op werklui en werkverkeer.']);
A('signs','D2',0,
 ['ماذا تفعل عند هذه اللافتة الزرقاء ذات السهم المائل؟',["أمرّ من الجهة اليمنى للعائق","أمرّ من الجهة اليسرى للعائق","أنعطف إلى اليمين عند التقاطع"],'D2 = إلزام بالمرور على اليمين، مثلاً عند جزيرة وسط الطريق.'],
 ['Eğik oklu bu mavi levhada ne yaparsınız?',["Engelin sağ tarafından geçerim","Engelin sol tarafından geçerim","İlk kavşakta sağa dönerim"],'D2 = sağdan geçme zorunluluğu, örneğin bir refüjde.'],
 ['Wat doe je bij dit blauwe bord met de schuine pijl?',["Rechts langs het obstakel rijden","Links langs het obstakel rijden","Bij de volgende kruising rechtsaf slaan"],'D2 = verplicht rechts aanhouden, bijvoorbeeld bij een vluchtheuvel.']);
A('signs','G7',1,
 ['هل يجوز لراكب دراجة أن يسير على هذا الممر؟',YN.ar,'G7 = ممر للمشاة فقط.'],
 ['Bisikletli bu yolda bisiklet sürebilir mi?',YN.tr,'G7 = sadece yayalar için yol.'],
 ['Mag een fietser op dit pad fietsen?',YN.nl,'G7 = voetpad, alleen voor voetgangers.']);
A('signs','F2',0,
 ['ماذا تعني هذه اللافتة؟',['نهاية منع التجاوز','بداية منع التجاوز','طريق ذو اتجاهين'],'F2 = نهاية منع التجاوز. يجوز التجاوز مجدداً إن كان آمناً.'],
 ['Bu levha ne anlama gelir?',['Sollama yasağı sonu','Sollama yasağı başlangıcı','Çift yönlü yol'],'F2 = sollama yasağı sonu. Güvenliyse yeniden sollayabilirsiniz.'],
 ['Wat betekent dit bord?',['Einde inhaalverbod','Begin inhaalverbod','Tweerichtingsverkeer'],'F2 = einde inhaalverbod. Je mag weer inhalen als het veilig is.']);
A('signs','B3',0,
 ['ترى هذه اللافتة على طريقك قبل تقاطع. ماذا تعني؟',["لك الأفضلية على القادمين من اليمين واليسار","عليك إعطاء الأفضلية للقادمين من اليمين واليسار","ينتهي هنا طريق الأفضلية الذي تسير عليه"],'B3 = تقاطع أنت فيه على الطريق ذي الأفضلية.'],
 ['Kavşaktan önce yolunuzda bu levhayı görüyorsunuz. Ne anlama gelir?',["Sağdan ve soldan gelenlere karşı önceliğiniz var","Sağdan ve soldan gelenlere yol vermelisiniz","Üzerinde gittiğiniz öncelikli yol bu noktada bitiyor"],'B3 = öncelikli yolda olduğunuz kavşak.'],
 ['Je ziet dit bord voor een kruispunt op jouw weg. Wat betekent het?',["Jij hebt voorrang op verkeer van links en rechts","Jij moet verkeer van links en rechts voor laten gaan","De voorrangsweg waarop je rijdt, houdt hier op"],'B3 = voorrangskruispunt: jij rijdt op de weg met voorrang.']);

/* ---------- Snelheid ---------- */
A('speed','A80',0,
 ['داخل المدينة ترى لافتة 80. ما السرعة القصوى؟',['80','50','الأقل دائماً'],'اللافتة تتقدّم على القاعدة العامة، فالحد هنا 80.'],
 ['Şehir içinde 80 levhası görüyorsunuz. Azami hız nedir?',['80','50','Her zaman düşük olan'],'Levha genel kuralın önüne geçer; burada sınır 80’dir.'],
 ['Binnen de kom staat een bord 80. Wat is de maximumsnelheid?',['80','50','Altijd de laagste'],'Een bord gaat boven de algemene regel: hier geldt 80.']);
A('speed',{k:'r',fx:'fog',v:[['car','A','me',0,{x:167,y:150}],['car','A','A',0,{x:167,y:60}]]},1,
 ['ضباب ورؤية نحو 50 متراً. ما السرعة الصحيحة؟',["السرعة القصوى المكتوبة على اللافتة","سرعة تتيح لك التوقف ضمن المسافة التي تراها","السرعة نفسها تماماً التي تسير بها السيارة أمامك"],'يجب أن تستطيع التوقف دائماً ضمن المسافة التي تراها خالية أمامك.'],
 ['Sis var ve görüş yaklaşık 50 metre. Doğru hız nedir?',["Levhada yazan azami hızın kendisi","Görebildiğiniz mesafede durabileceğiniz hız","Önünüzde giden aracın o anda gittiği hızın aynısı"],'Her zaman önünüzde boş gördüğünüz mesafe içinde durabilmelisiniz.'],
 ['Het is mistig en je zicht is ongeveer 50 meter. Wat is de juiste snelheid?',["De maximumsnelheid die op het bord staat","Een snelheid waarmee je binnen je zicht kunt stoppen","Precies dezelfde snelheid als de auto die voor je rijdt"],'Je moet altijd kunnen stoppen binnen de afstand die je vrij voor je ziet.']);
A('speed','A130',1,
 ['على طريق سريع لافتته 130 والمطر غزير جداً. هل تسير 130؟',YN.ar,'السرعة القصوى ليست سرعة إلزامية. في المطر الغزير تخفف السرعة.'],
 ['130 levhalı otoyolda çok şiddetli yağmur yağıyor. 130 ile gider misiniz?',YN.tr,'Azami hız zorunlu hız değildir. Şiddetli yağmurda yavaşlarsınız.'],
 ['Op een snelweg met een bord 130 regent het heel hard. Rijd je 130?',YN.nl,'Een maximumsnelheid is geen verplichte snelheid. Bij zware regen rijd je langzamer.']);
A('speed','H2',1,
 ['بعد هذه اللافتة، على طريق عادي بلا لافتات أخرى، ما السرعة القصوى للسيارة؟',['50','80','100'],'H2 = نهاية المنطقة المأهولة. خارجها على الطريق العادي: 80.'],
 ['Bu levhadan sonra, başka levha olmayan normal bir yolda otomobilin azami hızı nedir?',['50','80','100'],'H2 = yerleşim yeri sonu. Dışarıda normal yolda: 80.'],
 ['Wat is na dit bord op een gewone weg zonder andere borden de maximumsnelheid voor een auto?',['50','80','100'],'H2 = einde bebouwde kom. Daarbuiten op een gewone weg: 80.']);

/* ---------- Inhalen ---------- */
A('overtake','F1',0,
 ['عند هذه اللافتة، هل يجوز لك تجاوز دراجة نارية صغيرة (bromfiets)؟',YN.ar,'F1 تمنع تجاوز المركبات الآلية، لكن الـ bromfiets ليست مركبة آلية في القانون، فيجوز تجاوزها. أما الدراجة النارية الكبيرة (motor) فلا.'],
 ['Bu levhada bir bromfiets’i sollayabilir misiniz?',YN.tr,'F1 motorlu taşıtları sollamayı yasaklar; ama bromfiets yasaya göre motorlu taşıt değildir ve sollanabilir. Motosiklet ise sollanamaz.'],
 ['Mag je bij dit bord een bromfiets inhalen?',YN.nl,'F1 verbiedt motorvoertuigen in te halen, maar een bromfiets is geen motorvoertuig en mag je wel inhalen. Een motor niet.']);
A('overtake',{k:'r',v:[['car','A','me',0,{x:167,y:160}],['car','A','A',0,{x:167,y:95}]],a:[['M160 140 C150 120 135 110 133 80',1]]},2,
 ['ماذا تفحص قبل أن تبدأ التجاوز؟',["المرآة الداخلية وسرعتي، ثم أعطي الإشارة","أعطي الإشارة، وأنظر في المرايا أثناء التجاوز","المرايا والنقطة العمياء والمساحة أمامي، ثم الإشارة"],'قبل التجاوز: المرايا، النظر فوق الكتف، مساحة كافية أمامك، ثم الإشارة.'],
 ['Sollamaya başlamadan önce neyi kontrol edersiniz?',["İç aynaya ve kendi hızıma bakar, sonra sinyal veririm","Sinyal verir, aynalara sollarken bakarım","Aynalar, kör nokta ve öndeki alan, sonra sinyal"],'Sollamadan önce: aynalar, omuz üstü bakış, önde yeterli alan, sonra sinyal.'],
 ['Wat controleer je voordat je gaat inhalen?',["Binnenspiegel en mijn snelheid, dan richting aangeven","Richting aangeven en pas tijdens het inhalen spiegelen","Spiegels, dode hoek en ruimte vooruit, dan richting aangeven"],'Voor het inhalen: spiegels, over je schouder kijken, genoeg ruimte voor je, dan richting aangeven.']);
A('overtake',{k:'r',v:[['car','A','me',0,{x:167,y:165}],['bike','A','A',0,{x:176,y:105}],['car','A','',0,{x:133,y:60,r:180}]]},0,
 ['داخل المدينة تريد تجاوز دراج، لكن سيارة قادمة من الأمام والمساحة لا تكفي. ماذا تفعل؟',["أبقى خلف الدراج حتى يصبح التجاوز آمناً","أتجاوزه بسرعة وأمرّ قريباً جداً منه","أستعمل الزمّور ليتنحّى فأتمكن من المرور"],'بلا مساحة كافية لا تتجاوز: انتظر خلف الدراج.'],
 ['Şehir içinde bir bisikletliyi sollamak istiyorsunuz ama karşıdan araç geliyor ve yer yetmiyor. Ne yaparsınız?',["Güvenli olana kadar bisikletlinin arkasında kalırım","Hızla sollar, bisikletlinin çok yakınından geçerim","Kenara çekilsin ve geçeyim diye korna çalarım"],'Yeterli alan yoksa sollamazsınız: bisikletlinin arkasında bekleyin.'],
 ['Binnen de kom wil je een fietser inhalen, maar er komt een tegenligger en de ruimte is te klein. Wat doe je?',["Achter de fietser blijven tot inhalen veilig kan","Snel inhalen en daarbij dicht langs hem rijden","Toeteren, zodat hij opzij gaat en ik erlangs kan"],'Zonder genoeg ruimte haal je niet in: blijf achter de fietser.']);

/* ---------- Stilstaan en parkeren ---------- */
A('park','E1',1,
 ['عند هذه اللافتة، هل يجوز لك ركن السيارة 10 دقائق للتسوّق؟',YN.ar,'E1 = ممنوع الركن. النزول والصعود والتحميل السريع مسموح، لكن التسوّق ركن.'],
 ['Bu levhada alışveriş için 10 dakika park edebilir misiniz?',YN.tr,'E1 = park yasağı. İnip binmek ve kısa yükleme serbest; ama alışveriş park sayılır.'],
 ['Mag je bij dit bord 10 minuten parkeren om boodschappen te doen?',YN.nl,'E1 = parkeerverbod. In- en uitstappen en laden en lossen mag, boodschappen doen is parkeren.']);
A('park',{k:'r',bay:1,v:[['car','A','me',0,{x:167,y:150}],['bus','A','',0,{x:194,y:80}]]},1,
 ['هل يجوز لك الركن عند موقف حافلات؟',YN.ar,'الركن عند موقف الحافلات ممنوع، حتى تتمكن الحافلة من الوقوف.'],
 ['Otobüs durağında park edebilir misiniz?',YN.tr,'Otobüs durağında park etmek yasaktır; otobüs durabilmelidir.'],
 ['Mag je parkeren bij een bushalte?',YN.nl,'Parkeren bij een bushalte is verboden, zodat de bus kan stoppen.']);
A('park',{k:'r',pk:0,v:[['car','A','me',0,{x:193,y:110}]]},1,
 ['هل يجوز لك ركن السيارة على الرصيف إذا لم تكن هناك لافتة أو علامة تسمح بذلك؟',YN.ar,'الرصيف للمشاة. الركن عليه ممنوع إلا إذا سمحت به لافتة أو علامة.'],
 ['İzin veren bir levha veya işaret yoksa kaldırıma park edebilir misiniz?',YN.tr,'Kaldırım yayalar içindir. Levha veya işaret izin vermiyorsa park yasaktır.'],
 ['Mag je op de stoep parkeren als geen bord of markering dat toestaat?',YN.nl,'De stoep is voor voetgangers. Parkeren daarop mag alleen als een bord of markering dat aangeeft.']);

/* ---------- Snelweg ---------- */
A('highway','MATRIX_END',0,
 ['ماذا تعني هذه العلامة على اللوحة الإلكترونية فوق مسارك؟',["نهاية كل القيود على اللوحة","المسار مغلق بعد قليل أمامك","السرعة القصوى الآن 50 كم/س"],'الخط المائل = نهاية القيود. تعود السرعة على اللافتات العادية.'],
 ['Şeridinizin üstündeki matris levhada bu işaret ne anlama gelir?',["Matristeki tüm kısıtlamaların sonu","Şeridiniz biraz ileride kapalı","Azami hız artık 50 km/sa"],'Eğik çizgi = kısıtlamaların sonu. Normal levhalardaki hız yeniden geçerlidir.'],
 ['Wat betekent dit teken op het matrixbord boven je rijstrook?',["Einde van alle beperkingen op de matrix","Je rijstrook is verderop afgesloten","De maximumsnelheid is nu 50 km/u"],'Schuine streep = einde beperkingen. De snelheid van de gewone borden geldt weer.']);
A('highway',{k:'h',sh:1,v:[['car','A','me',0,{x:194,y:130}],['car','A','',0,{x:194,y:70}],['car','A','',0,{x:150,y:90}]]},1,
 ['زحمة على الطريق السريع. هل يجوز لك السير على مسار الطوارئ (vluchtstrook) لتصل أسرع إلى المخرج؟',YN.ar,'مسار الطوارئ للأعطال وخدمات الطوارئ فقط، إلا إذا أشارت لافتة إلى غير ذلك.'],
 ['Otoyolda trafik sıkışık. Çıkışa daha hızlı ulaşmak için emniyet şeridinden gidebilir misiniz?',YN.tr,'Emniyet şeridi sadece arıza ve acil durum araçları içindir; aksi bir levha yoksa.'],
 ['Er staat file op de snelweg. Mag je over de vluchtstrook rijden om sneller bij de afrit te komen?',YN.nl,'De vluchtstrook is alleen voor pech en hulpdiensten, tenzij een bord iets anders aangeeft.']);
A('highway','AUTOWEG',1,
 ['هل يجوز لك الالتفاف للخلف (keren) أو الرجوع إلى الخلف على Autoweg؟',YN.ar,'على Autoweg والطريق السريع ممنوع الالتفاف والرجوع للخلف.'],
 ['Autoweg’da geri dönebilir veya geri geri gidebilir misiniz?',YN.tr,'Autoweg ve otoyolda geri dönmek ve geri geri gitmek yasaktır.'],
 ['Mag je op een autoweg keren of achteruitrijden?',YN.nl,'Op een autoweg en een autosnelweg zijn keren en achteruitrijden verboden.']);

/* ---------- Verlichting ---------- */
A('light','FOGR',1,
 ['شغّلت ضوء الضباب الخلفي، ثم انقشع الضباب وأصبحت الرؤية 200 متر. هل تتركه مشتعلاً؟',YN.ar,'ضوء الضباب الخلفي فقط عندما تكون الرؤية أقل من 50 متراً. وإلا فهو يُبهر من خلفك.'],
 ['Arka sis lambasını yaktınız, sonra sis kalktı ve görüş 200 metre oldu. Açık bırakır mısınız?',YN.tr,'Arka sis lambası sadece görüş 50 metrenin altındayken. Yoksa arkanızdakini kamaştırır.'],
 ['Je mistachterlicht staat aan, maar de mist trekt op en je zicht is nu 200 meter. Laat je het aan?',YN.nl,'Mistachterlicht alleen bij zicht onder 50 meter. Anders verblindt het wie achter je rijdt.']);
A('light',{k:'r',fx:'night',v:[['car','A','me',0,{x:167,y:150}],['car','A','A',0,{x:133,y:40,r:180}]],rural:1},0,
 ['ليلاً خارج المدينة تسير بالضوء العالي، وتقترب سيارة من الأمام. متى تعود إلى الضوء المنخفض؟',["في الوقت المناسب قبل أن أُبهر السائق","بعد أن يخفض هو أضواءه أولاً","في اللحظة التي يصبح فيها بجانبي"],'خفّض الضوء مبكراً بما يكفي حتى لا يُبهر القادم.'],
 ['Gece şehir dışında uzunlarla gidiyorsunuz ve karşıdan araç geliyor. Ne zaman kısaya geçersiniz?',["Sürücüyü kamaştırmadan önce, zamanında","Önce o kısa farlarını yaktıktan sonra","Tam yanımdan geçtiği anda"],'Karşıdan geleni kamaştırmamak için zamanında kısaya geçin.'],
 ['’s Nachts buiten de kom rijd je met grootlicht en er komt een tegenligger aan. Wanneer zet je dimlicht aan?',["Op tijd, voordat ik hem verblind","Pas als hij zelf dimlicht aandoet","Op het moment dat hij naast me is"],'Schakel op tijd terug naar dimlicht, zodat je de tegenligger niet verblindt.']);

/* ---------- Voertuig en milieu ---------- */
A('car','TYRE',0,
 ['كم مرة تفحص ضغط الإطارات؟',['مرة في الشهر وقبل رحلة طويلة','مرة في السنة عند APK','فقط عندما يبدو الإطار ليّناً'],'افحص الضغط بانتظام، مثلاً مرة في الشهر وقبل رحلة طويلة.'],
 ['Lastik basıncını ne sıklıkla kontrol edersiniz?',['Ayda bir ve uzun yoldan önce','Yılda bir, APK’da','Sadece lastik yumuşak görünürse'],'Basıncı düzenli kontrol edin, örneğin ayda bir ve uzun yoldan önce.'],
 ['Hoe vaak controleer je de bandenspanning?',['Eens per maand en voor een lange rit','Eens per jaar bij de APK','Alleen als de band zacht lijkt'],'Controleer de spanning regelmatig, bijvoorbeeld elke maand en voor een lange rit.']);
A('car','STARTSTOP',2,
 ['ما الطريقة الأوفر للوقود؟',["الانطلاق بقوة ثم رفع القدم والتبديل متأخراً","القيادة بغيار منخفض ودورات محرك عالية","النظر بعيداً والتبديل مبكراً وسرعة ثابتة"],'القيادة الاقتصادية: انظر بعيداً، بدّل مبكراً، وحافظ على سرعة ثابتة.'],
 ['En yakıt tasarruflu sürüş hangisidir?',["Hızlı kalkmak, vitesi geç büyütmek ve ardından yavaşlamak","Küçük viteste, yüksek motor devriyle gitmek","İleriye bakmak, vitesi erken büyütmek, sabit hızla gitmek"],'Ekonomik sürüş: ileriye bakın, erken vites büyütün ve sabit hızla gidin.'],
 ['Hoe rijd je het zuinigst?',["Vlot optrekken, laat opschakelen en daarna weer afremmen","In een lage versnelling met veel toeren rijden","Vooruit kijken, vroeg opschakelen, constante snelheid"],'Zuinig rijden: ver vooruit kijken, vroeg opschakelen en een gelijkmatige snelheid.']);
A('car','ABS',1,
 ['سيارة بلا ABS: تفرمل بقوة شديدة فتنقفل العجلات. ماذا يحدث؟',['تتوقف أسرع وأنت تتحكم','لا تستطيع التوجيه بعد ذلك','لا شيء'],'عندما تنقفل العجلات لا تستجيب السيارة للمقود.'],
 ['ABS’siz araç: çok sert fren yapıyorsunuz ve tekerlekler kilitleniyor. Ne olur?',['Daha hızlı ve kontrollü durursunuz','Artık direksiyonla yön veremezsiniz','Hiçbir şey'],'Tekerlekler kilitlenince araç direksiyona tepki vermez.'],
 ['Een auto zonder ABS: je remt zo hard dat de wielen blokkeren. Wat gebeurt er?',['Je stopt sneller en houdt controle','Je kunt niet meer sturen','Niets'],'Met geblokkeerde wielen reageert de auto niet meer op het stuur.']);

export { NEW, HZ };
