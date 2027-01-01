# The way back: from everywhere to the page one came from, with the arrow on the page and with the Back key of the browser. Also the word bubbles.
import os; from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':844,'height':390}); err=[]; g.set_default_timeout(15000); g.on('pageerror',lambda e:err.append(str(e)))
    g.goto('http://127.0.0.1:%s/index.html'%os.environ.get('PORT','8931')); g.wait_for_function("ART.ready"); g.evaluate("()=>{P.tour=1;starter();earn(900,700);P.met={skid:1};menu()}")
    at=lambda:g.evaluate("SCREENS.find(s=>!$(s).hidden)||state"); bad=0
    def eq(w,a,z):
        global bad
        if a!=z: bad+=1; print('FAIL',w,a,'instead of',z)
    def click(s): g.click('.sheet:not([hidden]) #backbtn' if s=='#backbtn' else s); g.wait_for_timeout(120)
    def back(sel,want,w): click(sel); eq(w,at(),want)
    click('#go-heroes'); click('#tab-gun'); click('#gun-prism'); eq('locked weapon is shown',g.evaluate("document.querySelector('.armname b').textContent"),'Prism Halo'); click('#toshop'); eq('to the shop',at(),'shop')
    back('#backbtn','hero','shop to weapon'); eq('still the locked weapon',g.evaluate("!!$('toshop')&&document.querySelector('.armname b').textContent"),'Prism Halo'); back('#heroback','map','hero to harbour')
    click('#go-expedition'); click('#allcards'); eq('cards',at(),'collection'); back('#backbtn','expedition','cards to expedition'); click('#teamstrip'); eq('team',at(),'dedit'); click('#editinfo'); eq('skills',at(),'hero'); back('#heroback','dedit','hero to team'); back('#editdone','expedition','team to expedition'); back('#backbtn','map','expedition to harbour')
    click('#go-shop'); click('#shop-own'); eq('armory',at(),'collection'); back('#backbtn','shop','armory to shop'); back('#backbtn','map','shop to harbour')
    click('#go-expedition'); click('#expgo'); eq('team and partner',at(),'collection'); back('#backbtn','expedition','partner to expedition'); click('#expgo'); click('#setgo'); eq('choose a card',at(),'cards'); g.evaluate("()=>{P.run.offer=null;playStage()}"); g.wait_for_timeout(200); eq('fight',g.evaluate('state'),'play')
    g.go_back(); g.wait_for_timeout(200); eq('Back key pauses',g.evaluate("state+!$('paused').hidden"),'pausetrue'); g.click('#quit'); g.wait_for_timeout(150); eq('out of a fight',at(),'expedition'); g.go_back(); g.wait_for_timeout(200); eq('Back key on a page',at(),'map')
    g.evaluate("goHome()"); click('#go-challenge'); click('#teamstrip'); g.go_back(); g.wait_for_timeout(200); eq('Back key, team to challenge',at(),'challenge'); eq('locked boss',g.evaluate("()=>{$('chal-gulp').click();return chalAt}"),'crab'); g.wait_for_timeout(100); eq('bubble',g.evaluate("!!document.querySelector('.bubble')"),True); back('#backbtn','map','challenge'); eq('bubble gone',g.evaluate("!!document.querySelector('.bubble')"),False)
    click('#go-training'); eq('practice',at(),'practice'); click('#go-records'); eq('records',at(),'records'); back('#backbtn','practice','records to practice'); click('#prac-1'); eq('team',at(),'dedit'); back('#editdone','practice','team to practice'); click('#pracfree'); g.evaluate('pause()'); click('#quit'); eq('out of practice',at(),'practice'); back('#backbtn','map','practice to harbour'); g.evaluate("()=>{enterRealm('free');menu()}"); g.wait_for_timeout(100); click('#duelbtn'); g.evaluate("()=>{save.name='A';goStep('mode')}"); click('#duelback'); eq('versus to training',at(),'menu'); g.evaluate("goHome()"); eq('own things again',g.evaluate('save.realm'),'plan')
    g.evaluate("()=>{enterRealm('free');duelPage(true)}"); g.wait_for_timeout(100); click('#duelback'); eq('versus to harbour',at()+g.evaluate('save.realm'),'mapplan')
    print('FAIL' if bad or err else 'ok ','the way back',err[:3]); b.close()
