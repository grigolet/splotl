# Two seconds: does the page start at all? Catches typing mistakes and two files using the same name.
import os,sys
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(); g=b.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e))); g.goto('http://127.0.0.1:%s/index.html'%os.environ.get('PORT','8931'))
    try: g.wait_for_function("ART.ready",timeout=20000 if not errs else 1500)
    except Exception: errs.append('art never became ready: %s'%g.evaluate("ART.error"))
    b.close()
if errs: print('FAIL page does not start:',errs); sys.exit(1)
print('ok page starts')
