import os; URL='http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8931')
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2); g.goto(URL); g.wait_for_timeout(300)
    print(g.evaluate("()=>{start();state='x';const o={};for(let r=0;r<3;r++)for(const l of LOOKS){nextLook(l.id);draw(1);cx.getImageData(0,0,1,1);const t=performance.now();for(let i=0;i<30;i++)draw(i*16);cx.getImageData(0,0,1,1);(o[l.id]??=[]).push(+((performance.now()-t)/30).toFixed(1))}return o}")); b.close()
