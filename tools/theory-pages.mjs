/* Reading pages for search engines and visitors: theorie/ (Arabic) and theorie/tr/ (Turkish), one page per driving topic.
   Everything comes from madrasa/js/data (rules, questions), so run again after a change there:  node tools/theory-pages.mjs
   Also writes these pages into sitemap.xml. A few questions per topic only: the full bank stays in the app. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { Q, TOPICS } from '../madrasa/js/data/index.js';
import { SCN } from '../madrasa/js/scenes.js';
import { SIGNS } from '../madrasa/js/signs.js';
process.chdir(new URL('..', import.meta.url).pathname);
const SITE = 'https://hazemalhamoud-070.github.io/taalam/', PER = 8, DAY = process.argv[2] || new Date().toISOString().slice(0, 10);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const kal = readFileSync('kalimat/hi/index.html', 'utf8');
const csp = kal.match(/<meta http-equiv="Content-Security-Policy"[^>]*>/)[0], bust = kal.match(/<script>if[^<]*<\/script>/)[0];
const icons = [...kal.match(/<nav class="sw"[\s\S]*?<\/nav>/)[0].matchAll(/<svg[\s\S]*?<\/svg>/g)].map(m => m[0]), logo = kal.match(/<a class="sh-brand"[^>]*>(<svg[\s\S]*?<\/svg>)/)[1];
const next = kal.match(/<nav class="pn"[\s\S]*?(<svg[\s\S]*?<\/svg>)/)[1], back = kal.match(/<a class="k-back"[^>]*>(<svg[\s\S]*?<\/svg>)/)[1];
const L = {
  ar: { i: 0, dir: 'rtl', up: '', brand: 'مدرسة الطريق', lang: 'اللغة الهولندية', drive: 'رخصة القيادة', nav: 'أقسام التطبيق', you: 'أنت', scene: 'صورة الموقف من الأعلى', sign: 'صورة توضيحية', loc: 'ar_AR',
    h: 'امتحان القيادة النظري في هولندا بالعربي', t: 'امتحان القيادة النظري في هولندا بالعربي: قواعد وأسئلة CBR | مدرسة الطريق',
    d: 'قواعد السير في هولندا بالعربية مع الصور، وأسئلة تدريب مع الجواب والشرح في 15 موضوعاً: الأفضلية، اللافتات، السرعات، الطريق السريع والمزيد. تحضير مجاني لامتحان CBR النظري لرخصة B.',
    lead: 'قواعد السير الهولندية في 15 موضوعاً، بالعربية ومع الصور والكلمة الهولندية التي تراها في الامتحان. اقرأ الموضوع، ثم تدرّب في التطبيق على 840 سؤالاً.', cta: 'ابدأ التدريب', all: 'كل المواضيع', topics: 'المواضيع',
    rules: 'القواعد', qs: 'أسئلة تدريب مع الشرح', ans: 'الجواب والشرح', tip: 'للتذكّر', open: 'تدرّب على هذا الموضوع في التطبيق', nx: 'الموضوع التالي',
    foot: 'أسئلة تدريب من «مدرسة الطريق»، وليست الأسئلة الرسمية. الموقع مستقل وغير تابع لـ CBR.', priv: 'الخصوصية', other: 'Türkçe', about: 'عن الامتحان',
    ab: ['50 سؤالاً في 30 دقيقة، وتنجح إذا أجبت عن 44 سؤالاً على الأقل بشكل صحيح.', 'لكل سؤال هنا شرح، وفي التطبيق صورة أو محاكاة تبيّن لك ما يحدث.'] },
  tr: { i: 1, dir: 'ltr', up: 'tr/', brand: 'Yol Okulu', lang: 'Hollandaca', drive: 'Ehliyet', nav: 'Uygulama bölümleri', you: 'Siz', scene: 'Durumun yukarıdan görünümü', sign: 'Açıklayıcı resim', loc: 'tr_TR',
    h: 'Hollanda ehliyet teori sınavı Türkçe', t: 'Hollanda ehliyet teori sınavı Türkçe: CBR kuralları ve soruları | Yol Okulu',
    d: 'Hollanda trafik kuralları Türkçe ve resimli, 15 konuda cevaplı ve açıklamalı alıştırma soruları: geçiş önceliği, levhalar, hız, otoyol ve daha fazlası. B ehliyeti CBR teori sınavına ücretsiz hazırlık.',
    lead: 'Hollanda trafik kuralları 15 konuda, Türkçe, resimli ve sınavda göreceğiniz Felemenkçe kelimeyle. Konuyu okuyun, sonra uygulamada 840 soruyla çalışın.', cta: 'Alıştırmaya başla', all: 'Tüm konular', topics: 'Konular',
    rules: 'Kurallar', qs: 'Açıklamalı alıştırma soruları', ans: 'Cevap ve açıklama', tip: 'Aklınızda kalsın', open: 'Bu konuyu uygulamada çalışın', nx: 'Sonraki konu',
    foot: 'Yol Okulu’nun alıştırma sorularıdır, resmi sınav soruları değildir. Site bağımsızdır, CBR ile bağlantısı yoktur.', priv: 'Gizlilik', other: 'العربية', about: 'Sınav hakkında',
    ab: ['30 dakikada 50 soru; en az 44 doğru cevapla geçersiniz.', 'Buradaki her sorunun açıklaması var; uygulamada ne olduğunu gösteren resim veya canlandırma da bulunur.'] }
};
/* only questions that can be read without their picture */
const NL = q => q.L.nl[0], loose = q => typeof q.img !== 'object' ? !/\b(dit|deze|dat) (\w+ )?(\w*bord|teken|lamp\w*|symbool|licht|markering|pijl)|\bdit\b|hier\b/i.test(NL(q)) : (['hazard', 'alc', 'aid', 'overtake'].includes(q.t) || /\bvoorrang|kruising|kruispunt/.test(NL(q)) && NL(q).length > 60) && !/\b(dit|deze|hier)\b/i.test(NL(q));
const pick = t => { const b = Q.filter(q => q.t === t && !/\b[ABC]\b/.test(NL(q)) && loose(q) && NL(q).length > 25 && !/(هذه|بهذه) (اللافتة|اللوحة|الإشارة)|\bbu (levha|işaret)/i.test(q.L.ar[0] + q.L.tr[0])), o = b.filter(q => !/^(Ja|Nee)$/.test(q.L.nl[1][0])), a = o.length < PER ? b : o, n = Math.min(PER, a.length); return Array.from({ length: n }, (_, k) => a[Math.floor(k * a.length / n)]); };
const pic = (img, x) => typeof img === 'object' && img ? SCN(img, x.you).replace(/ role="img"/g, '').replace('<svg ', `<svg role="img" aria-label="${x.scene}" `)
  : SIGNS[String(img).split('>').pop()]?.replace(/ role="img"/, '').replace('<svg ', `<svg role="img" aria-label="${x.sign}" `) || '';
const page = (l, sub, title, desc, body, ld) => {
  const x = L[l], path = 'theorie/' + x.up + sub, r = '../'.repeat(path.split('/').length - 1), o = l === 'ar' ? 'tr' : 'ar', alt = k => SITE + 'theorie/' + L[k].up + sub;
  mkdirSync(path, { recursive: true });
  writeFileSync(path + 'index.html', `<!doctype html>
<html lang="${l}" dir="${x.dir}"><head>
<meta charset="utf-8">
${csp}
<meta name="referrer" content="strict-origin-when-cross-origin">
${bust}
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE + path}">
<link rel="alternate" hreflang="ar" href="${alt('ar')}">
<link rel="alternate" hreflang="tr" href="${alt('tr')}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="${x.brand}">
<meta property="og:locale" content="${x.loc}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE + path}">
<meta property="og:image" content="${SITE}brand/app-icons/og.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld(SITE + path)).replace(/</g, '\\u003c')}</script>
<link rel="icon" href="${r}icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${r}brand/app-icons/apple-touch-180.png">
<link rel="manifest" href="${r}manifest.webmanifest">
<meta name="theme-color" content="#0a4a9b">
<link rel="stylesheet" href="${r}brand/fonts.css">
<link rel="stylesheet" href="${r}brand/shell.css">
<link rel="stylesheet" href="${r}kalimat/kalimat.css">
<link rel="stylesheet" href="${r}theorie/theorie.css">
</head><body>
<header class="sh"><div class="sh-in">
<a class="sh-brand" href="${r}${l === 'ar' ? '' : 'madrasa/'}">${logo}${x.brand}</a>
<nav class="sw" aria-label="${x.nav}"><a href="${r}">${icons[0]}<span>${x.lang}</span></a><a href="${r}madrasa/" aria-current="page">${icons[1]}<span>${x.drive}</span></a></nav>
</div></header>
<main>
${body(r)}
</main>
<footer class="k-foot"><div class="k-in">${x.foot} <a href="${r}privacy.html">${x.priv}</a> · <a href="${r}theorie/${L[o].up}${sub}" lang="${o}" hreflang="${o}">${x.other}</a></div></footer>
</body></html>
`);
  return SITE + path;
};
const crumbs = (x, ...a) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: a.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
const urls = [];
for (const l of ['ar', 'tr']) {
  const x = L[l], hub = SITE + 'theorie/' + x.up;
  urls.push(page(l, '', x.t, x.d, r => `<div class="k-hero"><div class="k-in">
<h1>${x.h}</h1>
<p class="lead">${x.lead}</p>
<a class="cta" href="${r}madrasa/">${x.cta}</a>
</div></div>
<div class="k-in">
<h2>${x.about}</h2>
${x.ab.map(p => `<p class="t-ab">${p}</p>`).join('\n')}
<h2>${x.topics}</h2>
<ul class="topics one">
${TOPICS.map(t => `<li><a href="${t.id}/">${pic(t.sign, x).replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true"')}<span><b>${esc(t.n[l])}</b> <span class="pre" lang="nl" dir="ltr">${esc(t.n.nl)}</span></span></a></li>`).join('\n')}
</ul>
</div>`, u => crumbs(x, [x.brand, SITE], [x.h, u])));
  TOPICS.forEach((t, k) => {
    const n = t.n[l], nx = TOPICS[(k + 1) % TOPICS.length], qs = pick(t.id);
    const title = l === 'ar' ? `${n}: قواعد وأسئلة امتحان القيادة النظري في هولندا` : `${n}: Hollanda ehliyet teori sınavı kuralları ve soruları`;
    const desc = l === 'ar' ? `${n} (${t.n.nl}) في امتحان CBR النظري: ${t.rules.length} قواعد بالعربية مع الصور، وأسئلة تدريب مع الجواب والشرح.` : `CBR teori sınavında ${n} (${t.n.nl}): ${t.rules.length} resimli kural Türkçe, cevaplı ve açıklamalı alıştırma soruları.`;
    urls.push(page(l, t.id + '/', title, desc, r => `<div class="k-hero"><div class="k-in">
<a class="k-back" href="../">${back}${x.all}</a>
<h1><span class="k">${x.h}:</span> ${esc(n)}</h1>
<p class="lead">${esc(t.tip[l])}</p>
<a class="cta" href="${r}madrasa/#topic-${t.id}">${x.open}</a>
</div></div>
<div class="k-in">
<h2>${x.rules}</h2>
<ol class="t-rules">
${t.rules.map(g => `<li><div><p>${esc(g[x.i])}</p><p class="t-nl" lang="nl" dir="ltr">${esc(g[3])}</p></div><div class="t-pic${typeof g[4] === 'object' ? '' : ' sg'}">${pic(g[4], x)}</div></li>`).join('\n')}
</ol>
<h2>${x.qs}</h2>
<ol class="t-qs">
${qs.map(q => `<li><h3>${esc(q.L[l][0])}</h3><ul>${q.L[l][1].map(o => `<li>${esc(o)}</li>`).join('')}</ul><details><summary>${x.ans}</summary><p><b>${esc(q.L[l][1][q.a])}</b></p><p>${esc(q.L[l][2])}</p></details></li>`).join('\n')}
</ol>
<nav class="pn" aria-label="${x.topics}"><a class="next" rel="next" href="../${nx.id}/"><span><small>${x.nx}</small> <b>${esc(nx.n[l])}</b></span>${next}</a></nav>
</div>`, u => crumbs(x, [x.brand, SITE], [x.h, hub], [n, u])));
  });
}
const map = readFileSync('sitemap.xml', 'utf8').replace(/  <url><loc>[^<]*\/theorie\/[^\n]*\n/g, '');
writeFileSync('sitemap.xml', map.replace('</urlset>', urls.map(u => `  <url><loc>${u}</loc><lastmod>${DAY}</lastmod></url>\n`).join('') + '</urlset>'));
console.log(urls.length + ' pages');
