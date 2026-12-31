# every page as a picture: pages.py <out>
import sys
import os; URL='http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8931')
from playwright.sync_api import sync_playwright as P
O=sys.argv[1]; U=URL
with P() as p:
    b=p.chromium.launch(); errs=[]
    def page(w,h,t):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=t,is_mobile=t,device_scale_factor=2 if t else 1); g=c.new_page(); g.set_default_timeout(25000); g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:300])); g.on('console',lambda m:errs.append(m.text) if m.type in('error','warning') else 0); g.goto(U); g.wait_for_function("ART.ready"); g.wait_for_timeout(300); return g
    g=page(844,390,True); g.screenshot(path=O+'/p_menu.png'); g.click('#open-oren'); g.wait_for_timeout(300); g.screenshot(path=O+'/p_hero.png'); g.click('#putin'); g.wait_for_timeout(200); g.click('#tslot-2'); g.click('#tpart-hero'); g.click('#thero-nyra'); g.screenshot(path=O+'/p_place.png'); print('team',g.evaluate('save.team.join()')); g.click('#editdone'); g.click('#see-nyra'); g.click('#tab-gun'); g.wait_for_timeout(300); g.screenshot(path=O+'/p_gun.png')
    print('overflow',g.evaluate("[$('herotext').scrollHeight,$('herotext').clientHeight,document.documentElement.scrollWidth]")); g.click('#heroback'); g.click('#guidebtn'); g.wait_for_timeout(200); g.screenshot(path=O+'/p_guide.png'); print('guide',g.evaluate("[$('guide').scrollHeight,innerHeight]")); g.click('#guideback'); print('menu scroll',g.evaluate("[$('menu').scrollHeight,innerHeight]"))
    g=page(390,844,True); g.screenshot(path=O+'/p_tall.png'); g.click('#open-tali'); g.wait_for_timeout(200); g.screenshot(path=O+'/p_tallhero.png'); g.click('#tab-gun'); g.wait_for_timeout(200); g.screenshot(path=O+'/p_tallgun.png')
    g=page(1366,768,False); g.screenshot(path=O+'/p_desk.png'); g.click('#open-rhea'); g.click('#tab-gun'); g.click('#gun-prism'); g.wait_for_timeout(1900); g.screenshot(path=O+'/p_deskgun.png')
    print('ERR',errs); b.close()
