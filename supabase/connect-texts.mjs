/* Texts of privacy.html and terms.html that differ while accounts are closed (off) and open (on). Used by connect.mjs only.
   Each piece stands in the page between <!--acc:NAME--> and <!--/acc-->; meta:… is a <meta> description. A lawyer should read the "on" texts. */
const L = (...x) => x.map(t => `<li>${t}</li>`).join('');
const MONTHS = { ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], nl: ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'] };
const day = (l, d) => { const [y, m, n] = d.split('-').map(Number); return `${n} ${MONTHS[l][m - 1]} ${y}`; };
const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* o = { on, stats, name, mail, date } */
export function pieces(o) {
  const pick = (off, on) => o.on ? on : off, who = esc(o.name || ''), mail = `<a href="mailto:${esc(o.mail || '')}" dir="ltr">${esc(o.mail || '')}</a>`;
  const privacy = {
    'ar-lead': pick('تقدّمك يبقى في متصفحك. لا نتتبّعك ولا نعرض إعلانات.', 'بدون حساب يبقى تقدّمك في متصفحك. مع حساب نحفظه لك أيضاً. لا نتتبّعك ولا نعرض إعلانات.'),
    'tr-lead': pick('İlerlemen tarayıcında kalır. Seni izlemiyoruz ve reklam göstermiyoruz.', 'Hesapsız ilerlemen tarayıcında kalır. Hesabın varsa onu senin için de saklarız. Seni izlemiyoruz ve reklam göstermiyoruz.'),
    'nl-lead': pick('Je voortgang blijft in je browser. We volgen je niet en tonen geen advertenties.', 'Zonder account blijft je voortgang in je browser. Met een account bewaren we die ook voor je. We volgen je niet en tonen geen advertenties.'),
    'ar-where': pick(L('تقدّمك وإجاباتك وإعداداتك محفوظة في هذا المتصفح فقط، ولا نرسلها إلى أي مكان.'), L('بدون حساب: تقدّمك وإجاباتك وإعداداتك محفوظة في هذا المتصفح فقط، ولا نرسلها إلى أي مكان.', 'مع حساب: يُحفظ تقدّمك أيضاً في حسابك. انظر «الحسابات» في هذه الصفحة.')),
    'tr-where': pick(L('İlerlemen, cevapların ve ayarların yalnızca bu tarayıcıda saklanır. Onları hiçbir yere göndermiyoruz.'), L('Hesapsız: ilerlemen, cevapların ve ayarların yalnızca bu tarayıcıda saklanır. Onları hiçbir yere göndermiyoruz.', 'Hesapla: ilerlemen hesabına da kaydedilir. Bu sayfadaki “Hesaplar” bölümüne bak.')),
    'nl-where': pick(L('Je voortgang, antwoorden en instellingen staan alleen in deze browser. We sturen ze nergens heen.'), L('Zonder account: je voortgang, antwoorden en instellingen staan alleen in deze browser. We sturen ze nergens heen.', 'Met een account: je voortgang staat ook in je account. Zie ‘Accounts’ op deze pagina.')),
    'ar-lost': pick(L('إذا مسحت بيانات المتصفح أو غيّرت الجهاز، فلن تجد تقدّمك.'), L('إذا لم يكن لديك حساب ومسحت بيانات المتصفح أو غيّرت الجهاز، فلن تجد تقدّمك.')),
    'tr-lost': pick(L('Tarayıcı verilerini silersen veya cihaz değiştirirsen ilerlemeni bulamazsın.'), L('Hesabın yoksa ve tarayıcı verilerini silersen veya cihaz değiştirirsen ilerlemeni bulamazsın.')),
    'nl-lost': pick(L('Wis je de browsergegevens of neem je een ander apparaat, dan is je voortgang daar niet te vinden.'), L('Heb je geen account en wis je de browsergegevens of neem je een ander apparaat, dan is je voortgang daar niet te vinden.')),
    'ar-stats': o.stats ? L('لا نستعمل أدوات تتبّع. الإحصاءات اختيارية: فقط إذا وافقت عليها ولديك حساب، نحفظ اسم الخطوة واليوم، مثل «فتح التطبيق». تلغي موافقتك من «حسابي» ثم «خيارات الخصوصية»، فنحذف ما حُفظ.') : L('لا نستعمل أدوات تتبّع أو إحصاء.'),
    'tr-stats': o.stats ? L('İzleme araçları kullanmıyoruz. İstatistikler isteğe bağlıdır: yalnızca kabul edersen ve hesabın varsa “uygulama açıldı” gibi adımın adını ve günü saklarız. Onayını “Hesabım”, sonra “Gizlilik tercihleri”nden geri alırsan saklananı sileriz.') : L('İzleme veya istatistik araçları kullanmıyoruz.'),
    'nl-stats': o.stats ? L('We gebruiken geen volgprogramma’s. Statistieken zijn niet verplicht: alleen als je ja zegt en een account hebt, bewaren we de naam van de stap en de dag, zoals ‘app geopend’. Trek je je toestemming in bij ‘Mijn account’, ‘Privacykeuzes’, dan wissen we wat er stond.') : L('We gebruiken geen volg- of statistiekprogramma’s.'),
    'ar-device': pick(L('لا نتعرّف على جهازك ولا نجمع رقمه أو نوعه.'), L('بدون حساب لا نتعرّف على جهازك ولا نجمع رقمه أو نوعه.')),
    'tr-device': pick(L('Cihazını tanımıyoruz; numarasını veya modelini toplamıyoruz.'), L('Hesapsız kullanımda cihazını tanımıyoruz; numarasını veya modelini toplamıyoruz.')),
    'nl-device': pick(L('We herkennen je apparaat niet en verzamelen geen nummer of type.'), L('Zonder account herkennen we je apparaat niet en verzamelen we geen nummer of type.')),
    'ar-acc': pick(L('الحسابات غير مفتوحة بعد، فلا نطلب اسمك ولا بريدك. سنعدّل هذه الصفحة قبل فتحها.'), L(
      'الحساب اختياري. يمكنك التعلّم بدونه.',
      `المسؤول عن بياناتك: ${who}. لأي سؤال أو طلب: ${mail}.`,
      'نحفظ في حسابك: بريدك، وطريقة دخولك، وتقدّمك وإعداداتك، وتاريخ موافقتك على الشروط. كلمة السر تُحفظ مشفّرة، ولا نستطيع قراءتها.',
      'إذا دخلت بحساب Google أو Microsoft، فقد يرسلان لنا أيضاً اسمك وصورتك. تُحفظ مع الحساب ولا نستعملها. لا نرى كلمة سرّك عندهما.',
      'نستعمل هذه البيانات فقط لتشغيل حسابك وحفظ تقدّمك وحمايته، لأن الحساب لا يعمل بدونها.',
      'لحماية الحسابات يسجّل الخادم وقت الدخول وعنوان الإنترنت (IP) ونوع المتصفح.',
      'تحفظ شركة Supabase هذه البيانات لنا على خادم في فرانكفورت، ألمانيا. لا نبيع بياناتك.',
      'تبقى البيانات حتى تحذف حسابك. من «حسابي» تنزّل نسخة منها أو تحذف الحساب في أي وقت.',
      'يحق لك أن ترى بياناتك وتصحّحها وتحذفها، وأن تشتكي إلى هيئة حماية البيانات الهولندية: <a href="https://www.autoriteitpersoonsgegevens.nl/" rel="noopener" target="_blank" dir="ltr">autoriteitpersoonsgegevens.nl</a>.')),
    'tr-acc': pick(L('Hesaplar henüz açık değil; adını veya e-postanı istemiyoruz. Açmadan önce bu sayfayı güncelleyeceğiz.'), L(
      'Hesap isteğe bağlıdır. Hesapsız da öğrenebilirsin.',
      `Verilerinden sorumlu: ${who}. Soru ve isteklerin için: ${mail}.`,
      'Hesabında şunları saklarız: e-postan, giriş yolun, ilerlemen ve ayarların, koşulları kabul ettiğin tarih. Parolan şifrelenmiş olarak saklanır; onu okuyamayız.',
      'Google veya Microsoft hesabıyla girersen onlar bize adını ve fotoğrafını da gönderebilir. Bunlar hesapla birlikte saklanır, kullanmayız. Oradaki parolanı görmeyiz.',
      'Bu verileri yalnızca hesabını çalıştırmak, ilerlemeni saklamak ve korumak için kullanırız; hesap onlarsız çalışmaz.',
      'Hesapları korumak için sunucu giriş zamanını, IP adresini ve tarayıcı türünü kaydeder.',
      'Bu verileri bizim için Supabase şirketi Almanya’da, Frankfurt’taki bir sunucuda saklar. Verilerini satmayız.',
      'Veriler hesabını silene kadar kalır. “Hesabım”dan istediğin zaman bir kopya indirebilir veya hesabı silebilirsin.',
      'Verilerini görme, düzeltme ve silme hakkın vardır. Hollanda veri koruma kurumuna şikâyet edebilirsin: <a href="https://www.autoriteitpersoonsgegevens.nl/" rel="noopener" target="_blank">autoriteitpersoonsgegevens.nl</a>.')),
    'nl-acc': pick(L('Accounts zijn nog niet open, dus we vragen geen naam of e-mailadres. Voor we ze openen, passen we deze pagina aan.'), L(
      'Een account is niet verplicht. Je kunt ook zonder leren.',
      `Verantwoordelijk voor je gegevens: ${who}. Vragen of verzoeken: ${mail}.`,
      'In je account bewaren we je e-mailadres, hoe je inlogt, je voortgang en instellingen, en wanneer je akkoord ging met de voorwaarden. Je wachtwoord staat er versleuteld; wij kunnen het niet lezen.',
      'Log je in met Google of Microsoft, dan sturen zij ons soms ook je naam en foto. Die staan bij het account en gebruiken we niet. Je wachtwoord daar zien we niet.',
      'We gebruiken deze gegevens alleen om je account te laten werken en je voortgang te bewaren en te beveiligen. Zonder werkt een account niet.',
      'Om accounts te beveiligen legt de server het tijdstip van inloggen, het IP-adres en het type browser vast.',
      'Het bedrijf Supabase bewaart deze gegevens voor ons op een server in Frankfurt, Duitsland. We verkopen je gegevens niet.',
      'De gegevens blijven tot je je account verwijdert. Bij ‘Mijn account’ kun je altijd een kopie downloaden of het account verwijderen.',
      'Je mag je gegevens inzien, verbeteren en laten wissen, en een klacht indienen bij de <a href="https://www.autoriteitpersoonsgegevens.nl/" rel="noopener" target="_blank">Autoriteit Persoonsgegevens</a>.')),
    'ar-wipe': pick('', '<p>لا يحذف هذا الزر حسابك، بل يخرجك منه. لحذف الحساب: افتح «حسابي» ثم «احذف حسابي».</p>'),
    'tr-wipe': pick('', '<p>Bu düğme hesabını silmez, yalnızca çıkış yapar. Hesabı silmek için “Hesabım”ı, sonra “Hesabımı sil”i aç.</p>'),
    'nl-wipe': pick('', '<p>Deze knop verwijdert je account niet, maar logt je uit. Het account verwijder je bij ‘Mijn account’, ‘Mijn account verwijderen’.</p>'),
    meta: pick('كيف يحفظ تطبيق مدرسة الطريق تقدّمك في متصفحك فقط، بدون تتبّع أو إعلانات، وكيف تحذف بياناتك.', 'ماذا يحفظ تطبيق مدرسة الطريق في متصفحك وفي حسابك، بدون تتبّع أو إعلانات، وكيف تنزّل بياناتك أو تحذفها.')
  };
  const terms = {
    'ar-date': day('ar', o.date), 'tr-date': day('tr', o.date), 'nl-date': day('nl', o.date),
    'ar-acc': pick(L('يمكنك التعلّم بدون حساب. الحسابات غير مفتوحة بعد.', 'عندما تُفتح: حافظ على سرية كلمة السر، واستعمل بريداً تملكه.'), L('يمكنك التعلّم بدون حساب. الحساب مجاني واختياري.', 'حافظ على سرية كلمة السر، واستعمل بريداً تملكه.', 'إذا كان عمرك أقل من 16 عاماً، فاطلب موافقة والديك قبل إنشاء حساب.', `مشغّل التطبيق: ${who}. للتواصل: ${mail}.`)),
    'tr-acc': pick(L('Hesap açmadan öğrenebilirsin. Hesaplar henüz açık değil.', 'Açıldığında: parolanı gizli tut ve sana ait bir e-posta kullan.'), L('Hesap açmadan öğrenebilirsin. Hesap ücretsiz ve isteğe bağlıdır.', 'Parolanı gizli tut ve sana ait bir e-posta kullan.', '16 yaşından küçüksen hesap açmadan önce anne babandan izin iste.', `Uygulamayı işleten: ${who}. İletişim: ${mail}.`)),
    'nl-acc': pick(L('Je kunt leren zonder account. Accounts zijn nog niet open.', 'Als ze open zijn: houd je wachtwoord geheim en gebruik een e-mailadres dat van jou is.'), L('Je kunt leren zonder account. Een account is gratis en niet verplicht.', 'Houd je wachtwoord geheim en gebruik een e-mailadres dat van jou is.', 'Ben je jonger dan 16, vraag dan eerst toestemming aan je ouders.', `De app is van: ${who}. Contact: ${mail}.`))
  };
  return { 'privacy.html': privacy, 'terms.html': terms };
}
