/* يفتح الحسابات أو يغلقها. Switches accounts on or off in the site's files. Nothing is sent anywhere.
   on:   node supabase/connect.mjs https://abcd1234.supabase.co sb_publishable_xxx google,azure,email --name="…" --mail=… [--stats]
   off:  node supabase/connect.mjs off
   --name, --mail  who is responsible for the data and how to reach them: shown on the privacy and terms pages (required by law)
   --stats         also ask for optional statistics (a separate, empty box)
   'email' only after an own SMTP server is set in Supabase: the built-in one writes to your own team only.
   What it changes: account.js; connect-src in the CSP of every page and .htaccess; the account texts of privacy.html and terms.html;
   the terms date there and in brand/consent.js; then VERSION in sw.js, and madrasa/sw.js through madrasa/tools/sw-update.mjs.
   Running it again with the same words changes nothing. Every file is checked before the first one is written. */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { pieces } from './connect-texts.mjs';
const root = fileURLToPath(new URL('../', import.meta.url)), OFF_DATE = '2026-12-26';   // the date of the terms while accounts are closed
const stop = m => { console.error('توقّف، لم يتغيّر شيء / stopped, nothing changed: ' + m); process.exit(1); };
const args = process.argv.slice(2), [url = '', key = '', prov = ''] = args.filter(a => !a.startsWith('--')), off = url === 'off';
const opt = n => (args.find(a => a.startsWith(`--${n}=`)) || '').slice(n.length + 3).trim(), stats = !off && args.includes('--stats');
const extra = args.find(a => a.startsWith('--') && a !== '--stats' && !/^--(name|mail)=/.test(a)); if (extra) stop('unknown option ' + extra);
const providers = off ? [] : prov.split(',').filter(Boolean), name = opt('name'), mail = opt('mail');
if (!off) {
  if (!/^https:\/\/[a-z0-9-]{8,40}\.supabase\.co$/.test(url)) stop('the address must look like https://abcd1234.supabase.co');
  let role = ''; if (/^eyJ[\w-]+\.[\w-]+\.[\w-]+$/.test(key)) try { role = JSON.parse(Buffer.from(key.split('.')[1], 'base64url')).role; } catch {}
  if (!/^sb_publishable_[\w-]+$/.test(key) && role !== 'anon') stop('this is not the PUBLIC key (sb_publishable_... or anon). Never put a secret or service_role key in the site.');
  if (!providers.length || providers.some(p => !['google', 'azure', 'apple', 'email'].includes(p))) stop('name at least one way to sign in: google, azure (Microsoft/Hotmail), apple, email');
  if (name.length < 2 || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(mail)) stop('add who is responsible for the data: --name="..." --mail=...');
}

const before = new Map(), after = new Map();
const read = f => { if (!after.has(f)) { let s; try { s = readFileSync(root + f, 'utf8'); } catch { stop('cannot read ' + f); } before.set(f, s); after.set(f, s); } return after.get(f); };
const swap = (f, re, to) => { const s = read(f); if (s.match(new RegExp(re.source, 'g'))?.length !== 1) stop(`unexpected content in ${f}: ${re.source}`); after.set(f, s.replace(re, to)); };

swap('account.js', /(\n    url: )'[^']*'/, (_, a) => `${a}'${off ? '' : url}'`);
swap('account.js', /(\n    anonKey: )'[^']*'/, (_, a) => `${a}'${off ? '' : key}'`);
swap('account.js', /(\n    providers: )\[[^\]]*\]/, (_, a) => `${a}[${providers.map(p => `'${p}'`).join(', ')}]`);
swap('account.js', /(\n    analytics: )(?:true|false)/, (_, a) => a + stats);

const files = readdirSync(root, { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => !/(^|\/)(\.git|node_modules|supabase)\//.test(f)).sort();
const pages = files.filter(f => f.endsWith('.html') && /http-equiv="Content-Security-Policy"/.test(read(f)));
const policies = [...pages, ...files.filter(f => f.endsWith('.htaccess') && /connect-src/.test(read(f)))];
for (const f of policies) swap(f, /connect-src ([^;"]*)/, (_, list) => 'connect-src ' + [...list.split(/\s+/).filter(x => x && !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(x)), ...(off ? [] : [url])].join(' '));

/* the texts; the terms keep their date as long as the words stay the same */
const TERMS = /(TERMS = )'(\d{4}-\d{2}-\d{2})'/, had = read('brand/consent.js').match(TERMS)?.[2]; if (!had) stop('no TERMS date in brand/consent.js');
const fill = date => { for (const [f, set] of Object.entries(pieces({ on: !off, stats, name, mail, date }))) { let s = read(f), n = 0;
  s = s.replace(/<!--acc:([\w-]+)-->[\s\S]*?<!--\/acc-->/g, (all, k) => { if (!(k in set)) stop(`${f}: unknown piece ${k}`); n++; return `<!--acc:${k}-->${set[k]}<!--/acc-->`; });
  if (n !== Object.keys(set).filter(k => k !== 'meta').length) stop(`${f}: ${n} marked pieces, not as expected`);
  if (set.meta) s = s.replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*"/g, (_, a) => `${a}${set.meta}"`);
  after.set(f, s); } };
let date = off ? OFF_DATE : had; fill(date);
if (!off && after.get('terms.html') !== before.get('terms.html')) fill(date = new Date().toISOString().slice(0, 10));
swap('brand/consent.js', TERMS, (_, a) => `${a}'${date}'`);

/* the inline scripts did not change, so their hashes did not either: only look */
for (const f of pages) for (const [, a, code] of read(f).matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g))
  if (code && !/\bsrc=|ld\+json/.test(a) && !read(f).includes(`'sha256-${createHash('sha256').update(code).digest('base64')}'`)) console.warn('! CSP hash of an inline script is not right in ' + f);

const changed = [...after].filter(([f, s]) => s !== before.get(f)).map(([f]) => f);
for (const f of changed) writeFileSync(root + f, after.get(f));
console.log(changed.length ? 'changed: ' + changed.join(', ') : 'nothing to change');
/* offline copies: a new VERSION, so that installed apps fetch the new files (same sums as tools/build-site.py) */
if (changed.length) {
  execFileSync(process.execPath, [root + 'madrasa/tools/sw-update.mjs'], { stdio: 'inherit' });
  const sw = readFileSync(root + 'sw.js', 'utf8'), h = createHash('sha256');
  for (const [, u] of sw.slice(sw.indexOf('@generated-start'), sw.indexOf('@generated-end')).matchAll(/'\.\/([^']*)'/g)) h.update(readFileSync(root + (u === '' || u.endsWith('/') ? u + 'index.html' : u)));
  writeFileSync(root + 'sw.js', sw.replace(/const VERSION = '[^']*'/, `const VERSION = '${h.digest('hex').slice(0, 10)}'`));
  console.log('refreshed: sw.js, madrasa/sw.js');
}
console.log(off ? 'accounts are OFF' : `accounts are ON: ${providers.join(', ')}; terms of ${date}`);
