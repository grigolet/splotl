import sys
import os; URL='http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8931')
from playwright.sync_api import sync_playwright as P
U=URL; O=sys.argv[1]
with P() as p:
    b=p.chromium.launch(); errs=[]
    def page(w,h,touch):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch); g=c.new_page()
        g.on('pageerror',lambda e:errs.append(str(e))); g.goto(U); g.wait_for_timeout(500); return c,g
    c,g=page(844,390,True); g.evaluate("()=>{save.team=[...ADVANCED];store();menu()}"); g.screenshot(path=O+'/a_menu.png')
    g.click('#go'); g.wait_for_timeout(2700)
    g.evaluate("nextLook('anime')")
    k=c.new_cdp_session(g); T=lambda t,pts:k.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in pts]})
    fx,fy=g.evaluate("[btns[0].x*css,btns[0].y*css]"); jx,jy=g.evaluate("[btns[1].x*css,btns[1].y*css]")
    x0=g.evaluate("g.p.x"); T('touchStart',[(1,120,300)]); T('touchMove',[(1,170,300)]); T('touchStart',[(1,170,300),(2,fx,fy)]); g.wait_for_timeout(500)
    print('moved',g.evaluate("g.p.x")-x0,'aim auto',g.evaluate("input.aim"),'shots',g.evaluate("g.p.n"))
    T('touchMove',[(1,120,300),(2,fx+20,fy-45)]); g.wait_for_timeout(200); print('manual aim',g.evaluate("input.aim")); g.screenshot(path=O+'/b_puff.png')
    T('touchStart',[(1,120,300),(2,fx+20,fy-45),(3,jx,jy)]); g.wait_for_timeout(150); print('jump vy/ground',g.evaluate("[g.p.vy,g.p.ground]"))
    T('touchEnd',[]); g.wait_for_timeout(100); print('released',g.evaluate("[input.x,input.fire,input.aim,touch.sid,touch.jump]"))
    # platforms: standing, dropping
    print('platform',g.evaluate("""()=>{state='x';sim=true;newGame({...loadout(),boss:'dummy'});g.ready=0;const p=g.p;p.x=360;p.y=380;p.vy=0;p.ground=false;for(let i=0;i<200;i++)update(DT);const a=p.y;input.down=true;input.jump=true;for(let i=0;i<200;i++)update(DT);const b=p.y;input.down=false;input.x=1;let top=999;input.jump=true;input.jumpHeld=true;for(let i=0;i<60;i++){update(DT);top=Math.min(top,p.y)}input.x=0;sim=false;return [a,b,'jump height',560-top]}"""))
    # button editor: drag jump, resize it, check it is kept and used
    g.evaluate("sim=false;menu()"); g.click('#opt'); g.screenshot(path=O+'/e_opt.png'); g.click('#set-controls'); g.click('#editbtn'); g.wait_for_timeout(200)
    J=lambda:g.evaluate("(q=>[q.x*css,q.y*css,q.r])(layout()[1])"); a=J(); T('touchStart',[(1,a[0],a[1])]); T('touchMove',[(1,a[0]-90,a[1]-20)]); T('touchEnd',[]); z=J(); g.evaluate("$('size').value=1.5;$('size').oninput({target:$('size')})"); print('edit',a,z,J()); g.wait_for_timeout(100); g.screenshot(path=O+'/e_edit.png'); g.click('#editok'); g.reload(); g.wait_for_timeout(400); print('kept',J())
    g.click('#go'); g.wait_for_timeout(2700); a=J(); T('touchStart',[(1,a[0],a[1])]); g.wait_for_timeout(120); print('moved jump works',g.evaluate("[touch.jump!==null,g.p.vy]")); T('touchEnd',[])
    c.close()
    c,g=page(390,844,True); g.screenshot(path=O+'/c_pmenu.png'); g.evaluate("start()"); g.wait_for_timeout(1500); g.screenshot(path=O+'/c_play.png'); c.close()
    c,g=page(1280,760,False); g.screenshot(path=O+'/d_menu.png'); g.click('#go'); g.wait_for_timeout(2700)
    g.keyboard.down('d'); g.wait_for_timeout(300); g.keyboard.up('d'); g.mouse.move(500,150); g.mouse.down(); g.wait_for_timeout(900); g.screenshot(path=O+'/d_play.png')
    print('desk',g.evaluate("[g.p.x,g.p.n,input.aim]")); g.keyboard.press('Escape'); print(g.evaluate("state")); g.click('#resume'); print(g.evaluate("state"))
    print('draw ms (software)',g.evaluate("()=>{const t=performance.now();for(let i=0;i<60;i++)draw(t);return (performance.now()-t)/60}"))
    g.keyboard.press('f'); n=g.evaluate("g.p.n"); g.wait_for_timeout(1500); print('auto fire',n,g.evaluate("g.p.n")); g.evaluate('nextLook()'); print(g.evaluate("LK.name"))
    c.close(); print('ERR',errs); b.close()
