/* يربط الموقع بالمشروع. Writes the project's public details into account.js and allows only that host in the pages' CSP.
   node supabase/connect.mjs https://abcd1234.supabase.co sb_publishable_xxx google,azure,apple
   Refuses secret keys. Undo: node supabase/connect.mjs off */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = new URL('../', import.meta.url), file = p => fileURLToPath(new URL(p, root));
const stop = m => { console.error('توقّف / stopped: ' + m); process.exit(1); };
const [url, key = '', prov = ''] = process.argv.slice(2), off = url === 'off';
if (!off) {
  if (!/^https:\/\/[a-z0-9-]{8,40}\.supabase\.co$/.test(url || '')) stop('the address must look like https://abcd1234.supabase.co');
  let role = ''; if (/^eyJ/.test(key)) try { role = JSON.parse(Buffer.from(key.split('.')[1], 'base64url')).role; } catch {}
  if (!/^sb_publishable_[\w-]+$/.test(key) && role !== 'anon') stop('this is not the PUBLIC key (sb_publishable_... or anon). Never put a secret or service_role key in the site.');
}
const providers = prov.split(',').filter(Boolean);
if (providers.some(p => !['google', 'apple', 'azure'].includes(p))) stop('providers: google, apple, azure');
const edit = (p, f) => { const s = readFileSync(file(p), 'utf8'), n = f(s); if (n === null) stop('unexpected content in ' + p); return () => { writeFileSync(file(p), n); console.log('ok', p); }; };
const csp = s => /connect-src [^;]*;/.test(s) ? s.replace(/connect-src [^;]*;/, () => `connect-src 'self'${off ? '' : ' ' + url};`) : null;
const jobs = [
  edit('account.js', s => { const re = [/(\n    url: )'[^']*'/, /(\n    anonKey: )'[^']*'/, /(\n    providers: )\[[^\]]*\]/]; if (!re.every(r => r.test(s))) return null;
    return s.replace(re[0], (_, a) => `${a}'${off ? '' : url}'`).replace(re[1], (_, a) => `${a}'${off ? '' : key}'`).replace(re[2], (_, a) => `${a}[${off ? '' : providers.map(p => `'${p}'`).join(', ')}]`); }),
  ...['index.html', 'madrasa/index.html', 'rijbewijs/index.html', 'madrasa/.htaccess'].map(p => edit(p, csp))
];
jobs.forEach(j => j());                      // only after every file was checked
console.log('Next: update the service workers (madrasa/tools/sw-update.mjs and the root sw.js version), privacy.html, then test.');
