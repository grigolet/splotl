import sys
import os; URL='http://127.0.0.1:%s/index.html'%os.environ.get('PORT','8931')
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(); g=b.new_page(); g.goto(URL)
    for s in ('tide','prism'): print(sys.argv[1],s,str(g.evaluate("([b,w])=>{const r=simulate({boss:b,team:[['ilvara','world'],['nyra',w],['lumi','lantern']]},10);delete r.src;return r}",[sys.argv[1],s])),flush=True)
    b.close()
