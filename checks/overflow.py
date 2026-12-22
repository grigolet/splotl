import os; URL='http://127.0.0.1:%s/index.html'%os.environ.get('PORT','8931')
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=2); g=c.new_page(); g.on('pageerror',lambda e:print('PE',e)); g.goto(URL); g.wait_for_function("ART.ready"); g.wait_for_timeout(400)
    print(g.evaluate("()=>{const o={};for(const h of CREW)for(const w of [0,...WEAPONS]){save.view=h;save.tab=w?'gun':'hero';if(w)save.guns[h]=w.id;hero();const T=$('herotext');o[h+' '+(w?w.id:'hero')]=T.scrollHeight-T.clientHeight}return o}"))
    b.close()