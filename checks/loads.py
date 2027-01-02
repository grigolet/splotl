# Two seconds: does the page start at all? Catches typing mistakes and two files using the same name.
import os,sys,re,glob
# two files must not use one name: a second function silently replaces the first
seen={}; twice=[]
for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../prototype/*.js'))):
    if os.path.basename(f).startswith('lab') or f.endswith('sw.js'): continue # the workshop is a page of its own
    for m in re.finditer(r'^(?:async )?function (\w+)|^(?:const|let) (\w+)',open(f).read(),re.M):
        n=m[1] or m[2]
        if n in seen: twice.append('%s in %s and %s'%(n,seen[n],os.path.basename(f)))
        seen[n]=os.path.basename(f)
page=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../prototype/index.html')).read(); n=page.count('<script src='); said=int(re.search(r'all:(\d+)',page)[1])
if n!=said: print('FAIL LOAD.all in index.html says %d scripts, there are %d'%(said,n)); sys.exit(1)
if twice: print('FAIL one name used twice:',twice); sys.exit(1)
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(); g=b.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e))); g.goto('http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8931'))
    try: g.wait_for_function("ART.ready",timeout=20000 if not errs else 1500)
    except Exception: errs.append('art never became ready: %s'%g.evaluate("ART.error"))
    b.close()
if errs: print('FAIL page does not start:',errs); sys.exit(1)
print('ok page starts')
