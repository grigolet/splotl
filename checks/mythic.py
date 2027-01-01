"""Round 52: every Mythic weapon has its own picture, text, colours, +30% shots and a strike; it is clearly stronger than the Legendary one, and between people it only looks like one. mythic.py [folder for pictures]"""
import re,os,sys,io
from playwright.sync_api import sync_playwright as P
PLAN=re.search(r'PLAN="""(.*?)"""',open(os.path.join(os.path.dirname(__file__),'ways.py')).read(),re.S).group(1); O=sys.argv[1] if len(sys.argv)>1 else None; bad=0
def ok(n,v,x=''):
    global bad; bad+=not v; print('ok ' if v else 'FAILED',n,x if not v else '')
with P() as p:
    b=p.chromium.launch(); g=b.new_context(viewport={'width':890,'height':406},has_touch=True,device_scale_factor=2).new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)+(e.stack or '')[:300])); J=g.evaluate
    g.goto(f"http://127.0.0.1:{os.environ.get('PORT','8955')}/"); g.wait_for_function('ART.ready'); J(PLAN); J("P.tour=1;P.step=99;store()"); g.reload(); g.wait_for_function('ART.ready'); J("goHome();practicePage()"); g.click('#pracfree'); g.wait_for_timeout(200); J("g.ready=0")
    GUN="([w,my])=>{ g.shots=[]; g.myths=[]; g.score=0; g.src={core:0,spot:0}; for(const k in g.mk)g.mk[k]=null; const m=g.team[0]; m.w=g.w=gunFor(w,my); g.a=0; m.myth=0; m.n=0; m.ammo=magOf(m); m.load=0; }"
    RUN="""n=>{ sim=true; const near=me().w.range<500||me().w.id==='cinder'; for(let i=0;i<n;i++){ g.p.x=g.b.x-(near?190:430); g.p.y=FLOOR; g.p.inv=9; g.p.ko=0; input.fire=true; for(const m of g.team)m.hp=m.max; update(DT); } input.fire=false; sim=false; return g.score; }"""
    SHOT="""at=>{ const near=me().w.range<500; for(let i=0;i<120*14;i++){ g.p.x=g.b.x-(near?210:420); g.p.y=FLOOR; g.p.inv=9; input.fire=true; update(DT); if(at&&g.myths.length&&g.myths[0].t>=at)break; if(!at&&i>150&&g.shots.length)break; } hitstop=99; }"""
    shots=[]; table=[]
    for w in J("WEAPONS.map(w=>w.id)"):
        J(GUN,[w,0]); a=J(RUN,120*40); J(GUN,[w,1]); c=J(RUN,120*40); table.append((w,round(c/a,2))); ok(f'{w}: much stronger',1.4<c/a<2.3,round(c/a,2))
        ok(f'{w}: own text and picture',J("w=>{ const a=gunFor(w),m=gunFor(w,1),l=gunFor(w,2); return m.text.length===a.text.length+2&&!/undefined|NaN/.test(m.text.join())&&!!ARMS[lookOf(m)]&&lookOf(m)!==w&&l.add===a.add&&l.text.length===a.text.length&&lookOf(l)===lookOf(m)&&Math.abs(muzzle(w)-muzzle(w+'*'))<4; }",w),J("w=>[muzzle(w),muzzle(w+'*')]",w))
        if O:
            for at in(0,J("w=>MYTH[w].at[0]+.06",w)):
                J(GUN,[w,1]); J(SHOT,at); g.wait_for_timeout(120); shots.append(g.screenshot()); J("hitstop=0;input.fire=false")
    print(table); ok('no errors',not E,E[:2])
    # Between people: same damage, other looks
    J("startVs=newMatch([{team:[['rhea','day',1],['oren','facet'],['tali','reed']]},{team:[['rhea','day'],['oren','facet'],['tali','reed']]}],{ready:0})"); ok('between people it only looks Mythic',J("(()=>{ const[a,b]=startVs.views.map(v=>v.team[0]); return a.w.myth===2&&!b.w.myth&&lookOf(a.w)==='day*'&&a.w.dmg===b.w.dmg&&a.w.add===b.w.add; })()"))
    b.close()
if O:
    from PIL import Image; S=Image.new('RGB',(4*890,6*406))
    for i,d in enumerate(shots): S.paste(Image.open(io.BytesIO(d)).convert('RGB').resize((890,406)),(i%4*890,i//4*406))
    S.save(O+'/mythic.png')
sys.exit(bad>0)
