"""Builds the copy for the site's own domain: python3 tools/build-site.py https://altariq.nl /path/to/out.zip
Takes the committed files, moves every address from GitHub Pages (/taalam/) to the domain root, leaves developer files out,
then refreshes the CSP hashes and both service worker versions of the copy."""
import sys,os,re,io,glob,hashlib,base64,subprocess,tarfile,tempfile,zipfile
site,out=sys.argv[1].rstrip('/'),os.path.abspath(sys.argv[2])
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d=tempfile.mkdtemp();tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['git','-C',root,'archive','HEAD']))).extractall(d,filter='data')
os.chdir(d);OLD='https://hazemalhamoud-070.github.io/taalam'
files=lambda:[f for f in subprocess.check_output(['find','.','-type','f'],text=True).split('\n') if f]
for f in files():
    if re.search(r'\.(html|js|mjs|xml|txt|webmanifest|css|svg)$|\.htaccess$',f) and '/vendor/' not in f:
        s=open(f,encoding='utf-8').read();n=s.replace(OLD,site);n=re.sub(r'(?<=["\'(\s])/taalam/','/',n)
        if n!=s: open(f,'w',encoding='utf-8').write(n)
subprocess.check_call(['node','madrasa/tools/sw-update.mjs'])
for f in files():
    if f.endswith('.html'):
        s=open(f,encoding='utf-8').read()
        if 'Content-Security-Policy' not in s: continue
        hs=["'sha256-%s'"%base64.b64encode(hashlib.sha256(x.encode()).digest()).decode() for x in re.findall(r'<script(?![^>]*\b(?:src|type="application/ld\+json"))[^>]*>(.*?)</script>',s,re.S)]
        old=re.search(r"script-src [^;\"]*",s).group(0);keep=[t for t in old.split() if not t.startswith("'sha256-")]
        n=s.replace(old,' '.join(keep+hs),1)
        if n!=s: open(f,'w',encoding='utf-8').write(n);print('csp',f)
s=open('sw.js',encoding='utf-8').read();h=hashlib.sha256()
for u in re.findall(r"'\./([^']*)'",s[s.index('@generated-start'):s.index('@generated-end')]): h.update(open((u+'index.html') if u=='' or u.endswith('/') else u,'rb').read())
open('sw.js','w',encoding='utf-8').write(re.sub(r"const VERSION = '[^']*'","const VERSION = '%s'"%h.hexdigest()[:10],s,count=1))
drop=re.compile(r'^\./(supabase|tools|madrasa/tools|\.github)/|\.md$|^\./\.git')
z=zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED);k=0
for f in sorted(files()):
    if not drop.search(f): z.write(f,f[2:]);k+=1
z.close();print(k,'files',os.path.getsize(out)//1024,'KB',out)
