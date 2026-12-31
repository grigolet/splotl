# The opening of the plan: a pupil who only does what the glowing button says goes through the three parts of the introduction and the two story stages between them. Pictures go to the folder given as $1.
import os,sys
from playwright.sync_api import sync_playwright as P
O=sys.argv[1]; U=f"http://127.0.0.1:{os.environ.get('PORT','8931')}/index.html"; bad=[]
def ok(n,v,x=''):
    print('ok  ' if v else 'FAIL',n,x,flush=True); v or bad.append(n)
PUPIL='''()=>{ window.R={steps:{},over:0}; window.pupil=(secs,till)=>{ const end=performance.now()+20000; let n=0; while(n++<secs*120&&performance.now()<end){ const S=g.stage; if(till&&STEPS[S.step].id!==till)return 'next'; 
   const id=STEPS[S.step].id,c=g.lesson&&g.lesson.pulse,p=g.p,b=g.b,foe=b.id!=='none'&&!b.gone,d=b.x-p.x; R.steps[id]=(R.steps[id]||0)+DT; input.aim=null; input.jumpHeld=true; input.down=false; input.fire=foe; let x=0; const f=S.flags[0];
   if(f&&f[2]&&Math.abs(f[0]-p.x)<40)input.down=true; if(f){ x=Math.abs(f[0]-p.x)>12?Math.sign(f[0]-p.x):0; if(f[1]<FLOOR-100&&Math.abs(f[0]-p.x)<90&&(p.ground||p.vy>-60)&&Math.random()<.2)input.jump=true; }
   else if(!foe)x=1; else if(b.id==='crab'){ x=Math.abs(d)>380?Math.sign(d):0; if(BOSS.crab.body.includes(b.state)&&Math.abs(d)<240&&Math.random()<.08&&p.ground)input.jump=true; if(b.state==='charge'&&p.ground&&Math.abs(d)<300&&Math.random()<.1)input.jump=true; } else { x=Math.abs(d)>430?Math.sign(d):Math.abs(d)<160?-Math.sign(d):0; if((p.x<g.lo+90&&x<0)||(p.x>g.hi-90&&x>0))x=0; }
   if(b.id==='skid'&&b.state==='tele'&&b.t<.1&&p.ground)input.jump=true; if(b.id==='piper'&&(b.state==='tele'||g.foes.length))input.down=true; if(b.id==='chime'&&b.state==='tele'&&b.lock!==undefined&&Math.abs(p.x-b.lock)<110)x=Math.sign(p.x-b.lock)||-1;
   if(c&&Math.random()<.04){ if(c==='buddy')input.buddy=true; if(c==='ult')input.ult=true; if(c[0]==='h')input.swap=+c[1]; } if(!g.lesson&&Math.random()<.01){ input.buddy=true; if(me().en>=100)input.ult=true; }
   input.x=x; if(update(DT))return 'end'; if(g.over!==null)R.over=1; } return performance.now()>=end?'slow':'time'; }; }'''
with P() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':873,'height':400},has_touch=True,is_mobile=True,device_scale_factor=1.5); g=c.new_page(); g.set_default_timeout(60000); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:300]))
    g.goto(U); g.wait_for_function('ART.ready'); g.wait_for_timeout(300); ok('a new player sees the title',g.is_visible('#newgame')); g.screenshot(path=O+'/school-title.png'); shots=[]
    def shot(n): g.evaluate("()=>{const t=performance.now();for(let i=0;i<4;i++)draw(t+i*16)}"); f=f'{O}/school-{n}.png'; g.screenshot(path=f); shots.append(f)
    names=g.evaluate("STEPS.map(q=>q.id)"); at=lambda n:names.index(n)
    for no,(a,z,team) in enumerate((('move','oren',['rhea']),('oren','tali',['rhea','oren']),('tali','end',['rhea','oren','tali']))):
        g.click('#newgame' if not no else '#again'); g.wait_for_function("state==='play'"); g.evaluate("state='x'"); g.evaluate(PUPIL); ok(f'part {no+1} begins at the right step',g.evaluate("STEPS[g.stage.step].id")==a); r='next'
        for n in names[at(a):at(z)]:
            g.evaluate("pupil(1.1)"); shot(n); r=g.evaluate("n=>pupil(90,n)",n)
            if r!='next' and not(r=='end' and n==names[at(z)-1]): ok('step '+n,False,f"{r} {g.evaluate('STEPS[g.stage.step].id')}")
            if r in('time','slow'): break
        if r!='end': r=g.evaluate("pupil(12)")
        ok(f'part {no+1} reaches the end',r=='end',g.evaluate("Object.entries(R.steps).map(q=>q[0]+' '+q[1].toFixed(1)).join(', ')")); ok('nobody fell for good',not g.evaluate('R.over'))
        g.evaluate("()=>{state='play';finish()}"); g.wait_for_timeout(300); print('     coins, XP, heroes',g.evaluate("[P.coins,P.xp,P.heroes.join()]"))
        if no<2:
            ok('the story stage follows at once',g.evaluate("state==='play'&&g.stage.L.id")==('quay','causeway')[no]); ok('its team',g.evaluate("g.team.map(m=>m.id)")==team,str(g.evaluate("g.team.map(m=>m.id)")))
            g.evaluate("()=>{ g.t=80; g.done=1; g.stage.finished=1; finish(); }"); g.wait_for_timeout(400); g.screenshot(path=f'{O}/school-won{no+1}.png')
            if g.is_visible('#opengo'): g.click('#opengo'); g.wait_for_timeout(200)
            ok('paid',g.evaluate("[P.coins,P.xp]")==[100*(no+1)]*2,str(g.evaluate("[P.coins,P.xp]"))); ok('the next hero is there',g.evaluate("P.heroes.length")==no+2)
        else: g.screenshot(path=O+'/school-result.png'); g.wait_for_selector('#tour'); ok('the harbour is open, and Mara shows it',g.is_visible('#map')); g.click('#tourskip'); g.screenshot(path=O+'/school-harbour.png')
    # who skips begins with the same
    g.evaluate("()=>{save.plan=freshPlan();save.realm='free';delete save.other;store()}"); g.reload(); g.wait_for_function('ART.ready'); g.click('#skipall'); g.click('#tourskip'); g.wait_for_timeout(200); ok('skipping gives the same',g.is_visible('#map') and g.evaluate("[P.coins,P.xp,P.heroes.join(),save.team.join()]")==[200,200,'rhea,oren,tali','rhea,oren,tali'],str(g.evaluate("[P.coins,P.xp,P.heroes.join(),save.team.join()]")))
    print('ERR',errs); b.close()
    from PIL import Image
    I=[Image.open(f).convert('RGB').resize((700,321)) for f in shots]; W=Image.new('RGB',(2100,321*((len(I)+2)//3))); [W.paste(i,(k%3*700,k//3*321)) for k,i in enumerate(I)]; W.save(O+'/school.png')
sys.exit(bool(bad or errs))
