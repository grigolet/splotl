# phone flow by touch: old save, hero and weapon choice, skill, swap, ultimate, result. team.py <out> <look>
import sys
import os; URL='http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8931')
from playwright.sync_api import sync_playwright as P
O,LOOK=sys.argv[1:3]
with P() as p:
    b=p.chromium.launch(); errs=[]
    c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=2); g=c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:400])); g.on('response',lambda r:errs.append(r.url) if r.status>399 else 0)
    g.goto(URL); g.evaluate("localStorage.splotl=JSON.stringify({round:9,look:'animepix',hero:'rsaya',boss:'puff',core:'turf',team:['rsaya','rnyra','rlumi'],guns:{rnyra:'bees'},voice:2,goo:1,runs:[{boss:'crab',team:['rsaya'],core:'echo',s:7000}],ctl:{jump:{s:1.2},h0:{x:300,y:350}}})"); g.reload(); g.wait_for_function("ART.ready"); g.evaluate("l=>{nextLook(l);menu()}",LOOK)
    print('old save',g.evaluate("[save.boss,JSON.stringify(save.cores),save.runs.length,Object.keys(save.ctl).length,save.lay,Object.keys(save).join()]"))
    g.click('#open-lumi'); g.click('#tab-gun'); g.click('#gun-prism'); g.click('#tab-core'); g.click('#wear-rush-0'); g.click('#wear-rush-1'); g.click('#see-nyra'); print('weapon kept',g.evaluate("[gunOf('lumi'),save.view,document.querySelectorAll('.sign.on').length]")); g.click('#heroback'); g.click('#mode-boss'); g.click('#boss-gulp'); g.click('#go'); g.wait_for_timeout(2700); k=c.new_cdp_session(g)
    def tap(key):
        x,y=g.evaluate("k=>(q=>[q.x*css,q.y*css])(layout().find(q=>q.k===k))",key); k.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y,'id':5}]}); g.wait_for_timeout(60); k.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    tap('buddy'); g.wait_for_timeout(700); print('skill',g.evaluate("[me().cd,g.spikes.length]")); tap('h1'); g.wait_for_timeout(150); print('swapped',g.evaluate("[me().id,g.w.id]")); g.evaluate("touch.fire=9;g.team[2].en=100;1"); g.wait_for_timeout(1500); g.screenshot(path=f'{O}/tm_play.png'); tap('h2'); g.wait_for_timeout(200); tap('ult'); g.wait_for_timeout(330); g.screenshot(path=f'{O}/tm_cut.png'); print('ult',g.evaluate("[me().en<9,g.sleep>0,g.ults]")); g.wait_for_timeout(1300); print('cut gone',g.evaluate("g.cut")); g.evaluate("touch.fire=null;g.t=59;1"); g.wait_for_function("state==='done'"); print(g.inner_text('#versus')); g.click('#change'); print('back',g.is_visible('#menu')); print('ERR',errs); b.close()
