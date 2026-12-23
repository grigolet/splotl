import base64
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(); g=b.new_page(); g.goto('http://127.0.0.1:8951/index.html'); g.wait_for_function('ART.ready')
    for h in 'ilvara nyra lumi rhea oren tali'.split():
        d=g.evaluate("""h=>{window.requestAnimationFrame=()=>0; const c=document.createElement('canvas');c.width=c.height=1024;G=c.getContext('2d');const w=ARMS.tide.art,o=weaponArt; const D=pick(DRAWN,h); G.setTransform(6.6,0,0,6.6,480,860); const A=part; part=(s,...a)=>s.startsWith('arsenal')?0:A(s,...a); coreFx=()=>0; drawHero({...restPose(h),weapon:'tide'},.4); part=A; return c.toDataURL().slice(22)}""",h)
        open(f'pup-{h}.png','wb').write(base64.b64decode(d))
