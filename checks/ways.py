# The ways through the game (docs/navigation.md): every page has a way back, the Back key of the phone works on it, everything that can be tapped for an explanation opens one, and closing leads back to the same page.
# ways.py [folder for pictures] [WxH]
import sys,os
from playwright.sync_api import sync_playwright as P
O=sys.argv[1] if len(sys.argv)>1 else ''; w,h=(int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '844x390').split('x')); U='http://127.0.0.1:%s/index.html'%os.environ.get('PORT','8931'); bad=[]; n=0
PLAN="""()=>{ P.tour=1;starter(); enterRealm('plan'); for(const h of CREW)joinPlan(h); P.xp=20000; P.coins=5000; P.r29=1; P.guns=WEAPONS.map(w=>w.id).slice(0,8); P.myth=['day']; P.cores=CORES.map(c=>c.id).slice(0,10); dressCores(); P.chapter=2; P.done[0]=P.done[1]={tries:1,cards:[],n:1,threat:0}; P.xp=9000;
  save.found=['rhea:day']; armUp(); store(); startExpedition(2,0); for(let i=0;i<5;i++){ takeCard(P.run.offer[0]); P.run.i++; offerNow(); } home(); }"""
# name, how to open it, does it have to have something to tap
PAGES=[('harbour','home()',0),('shop','shopPage("gun")',1),('shop cores','shopPage("core")',0),('shop enhancements','shopPage("enh")',1),('shop outfits','shopPage("skin")',0),('academy','storyPage("room:"+ROOMS[0].rooms[0].id)',0),('academy cores','storyPage("room:"+ROOMLIST.find(q=>q.pick==="wear").id)',0),('long stages','storyPage("long")',0),
 ('expedition','expeditionPage()',1),('cards','expeditionPage();cardPage()',1),('all cards','expeditionPage();allCards("expedition")',0),('partner','P.run=null;expeditionPage(0);$("expgo").click()',0),('partner in a run','startExpedition(0);expeditionPage(0);$("palstrip").click()',0),('challenge','challengePage()',1),('way of XP','wayPage()',1),('armoury','collectionPage("armory")',0),('collection cards','collectionPage("cards")',0),('enemies','collectionPage("foes")',0),('titles','collectionPage("titles")',0),('marks','collectionPage("rules")',0),
 *[('hero '+t,'save.view="ilvara";save.tab="%s";hero()'%t,0) for t in('hero','tal','gun','core','attr')],('options','options()',0),('team','expeditionPage();openTeam("plan")',1),
 ('practice page','practicePage()',0),('records','recordsPage()',0),('picture','featPage({k:"chal",id:"crab",at:1798740000,pts:3,t:120,d:90,s:[1,2,3,4],picks:{hp:3},team:[["rhea","day",[],0,0]],p:[[50,20,10]],o:[0,0,0,0],n:[1,1,1,1,1,1,1,1]})',0),('team weapon','openTeam("plan");TE.part="gun";teamPage()',0),('team cores','openTeam("plan");TE.part="core";teamPage()',1),('practice','enterRealm("free");menu()',0),('practice marks','enterRealm("free");menu();guide()',0),('versus','enterRealm("free");duelPage(true)',0)]
WHERE="()=>[...document.querySelectorAll('section')].filter(e=>!e.hidden&&e.offsetWidth).map(e=>e.id).join()+(document.querySelector('.famview')?'+cards':'')"
with P() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':w,'height':h},has_touch=w<1000,is_mobile=w<1000,device_scale_factor=2 if w<1000 else 1); g=c.new_page(); errs=[]; g.set_default_timeout(8000); g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:300])); g.goto(U); g.wait_for_function('!LOAD.on')
    def say(ok,t):
        global n; n+=1
        if not ok: bad.append(t); print('FAIL',t)
    g.evaluate(PLAN); g.wait_for_timeout(300)
    # every sheet of every thing
    L=g.evaluate("""()=>{ const out=[],go=(k,L)=>{ for(const id of L){ lookAt(k,id); const d=$('closer'); if(!d||d.querySelector('.lookbody').textContent.trim().length<40)out.push(k+' '+id); if(/undefined|NaN|\\[object/.test(d?d.textContent:''))out.push('text of '+k+' '+id); lookShut(); if($('closer'))out.push('stays open '+k+' '+id); } }; go('hero',CREW); go('gun',[...WEAPONS.map(w=>w.id),'pistol']); go('core',CORES.map(c=>c.id)); go('fam',Object.keys(FAMILIES)); go('foe',FOELIST()); go('deck',[0]); lookAt('hurdles',{hp:1}); if(!$('closer'))out.push('hurdles'); lookShut(); return out; }""")
    say(not L,'sheets: '+', '.join(L))
    for name,js,must in PAGES:
        g.evaluate("()=>{ lookShut(); closeHelp(); goHome(); }"); 
        if name=='cards': g.evaluate("()=>{ if(!P.run){ startExpedition(2,0); } }")
        g.evaluate('()=>{'+js+'}'); g.wait_for_timeout(160); at=g.evaluate(WHERE); k=len(errs)
        if O: g.wait_for_timeout(500); g.screenshot(path=O+'/way_'+name.replace(' ','_')+'.png')
        if name!='harbour': say(g.evaluate("[...document.querySelectorAll(WAYBACK)].some(e=>!e.hidden&&e.offsetParent)"),name+': no way back')
        wide=g.evaluate("""()=>[...document.querySelectorAll('section:not([hidden]) header')].filter(e=>e.offsetParent&&!e.closest('#board')&&[...e.children].some(q=>q.offsetWidth&&q.getBoundingClientRect().right>innerWidth+2)).length"""); say(not wide,name+': the header is wider than the screen')
        m=g.evaluate("()=>{ window.SEE=[...document.querySelectorAll('.see')].filter(e=>e.offsetParent&&!e.closest('#closer,.ghost')); return SEE.length; }"); say(m or not must,name+': nothing to tap'); 
        r=g.evaluate("""()=>{ const out=[]; for(const e of SEE){ const t=(e.getAttribute('aria-label')||e.textContent).slice(0,30); if(!e.isConnected){ out.push('gone '+t); continue; } e.click(); if(!$('closer')){ out.push(t); continue; } lookBack(); if($('closer'))out.push('stays '+t); } return out; }"""); say(not r,name+': '+', '.join(r[:5])); say(g.evaluate(WHERE)==at,name+': a sheet changed the page'); say(len(errs)==k,name+' error '+' '.join(errs[k:])[:300])
        words=g.evaluate("()=>{ const L=[...document.querySelectorAll('.tag')].filter(e=>e.offsetParent&&!e.closest('button')),out=[]; for(const e of L){ if(!wordOf(e.textContent))out.push(e.textContent); } return [...new Set(out)]; }"); say(not words,name+': words without a meaning '+', '.join(words))
        if name!='harbour':
            g.wait_for_timeout(60); 
            if m: # Back closes the sheet first, then the page
                g.evaluate("()=>{ SEE[0].isConnected&&SEE[0].click(); }"); g.go_back(); g.wait_for_timeout(60); say(not g.evaluate("!!$('closer')") and g.evaluate(WHERE)==at,name+': Back does not close the sheet alone')
            g.go_back(); g.wait_for_timeout(90); say(g.url.startswith(U) and (g.evaluate(WHERE)!=at or name in('all cards','partner','cards')),name+': Back stays on '+at)
    # in a run: the pause shows the deck
    g.evaluate("()=>{ goHome(); if(!P.run)startExpedition(2,0); while(P.run.cards.length<4){ takeCard(P.run.offer[0]); offerNow(); } takeCard(P.run.offer[0]); playStage(1); }"); g.wait_for_timeout(400); g.evaluate("()=>{ curtain&&0; pause(); }"); g.wait_for_timeout(200)
    if O: g.wait_for_timeout(500); g.screenshot(path=O+'/way_pause.png')
    say(g.evaluate("()=>{ const b=$('runlook'); if(!b)return 0; b.click(); const ok=!!$('closer'); lookBack(); return ok&&state==='pause'; }"),'pause: the deck does not open'); 
    print('ERR' if errs else 'ok','ways',n,'looked at,',len(bad),'wrong',errs[:4]); b.close()
sys.exit(1 if bad or errs else 0)
