# The introduction: a pupil who only does what the glowing button says must reach the end. Pictures of every step go to the folder given as $1.
import os,sys
from playwright.sync_api import sync_playwright as P
O=sys.argv[1]; U=f"http://127.0.0.1:{os.environ.get('PORT','8931')}/index.html"; bad=[]
def ok(n,v,x=''):
    print('ok  ' if v else 'FAIL',n,x,flush=True); v or bad.append(n)
PUPIL='''()=>{ window.R={steps:{},over:0}; window.pupil=(secs,till)=>{ const end=performance.now()+20000; let n=0; while(n++<secs*120&&performance.now()<end){ const S=g.stage; if(till&&(S.intro?'intro':STEPS[S.step].id)!==till)return 'next'; if(S.intro){ if(update(DT))return 'end'; continue; }
   const id=STEPS[S.step].id,c=g.lesson&&g.lesson.pulse,p=g.p,b=g.b,foe=b.id!=='none'&&!b.gone,d=b.x-p.x; R.steps[id]=(R.steps[id]||0)+DT; input.aim=null; input.jumpHeld=true; input.down=false; input.fire=foe; let x=0; const f=S.flags[0];
   if(f&&f[2]&&Math.abs(f[0]-p.x)<40)input.down=true; if(f){ x=Math.abs(f[0]-p.x)>12?Math.sign(f[0]-p.x):0; if(f[1]<FLOOR-100&&Math.abs(f[0]-p.x)<90&&(p.ground||p.vy>-60)&&Math.random()<.2)input.jump=true; }
   else if(!foe)x=1; else if(b.id==='bell'){ x=Math.abs(d)>420?Math.sign(d):0; BOSS.bell.bot(b,p); if(input.x)x=input.x; } else { x=Math.abs(d)>430?Math.sign(d):Math.abs(d)<160?-Math.sign(d):0; if((p.x<g.lo+90&&x<0)||(p.x>g.hi-90&&x>0))x=0; }
   if(b.id==='skid'&&b.state==='tele'&&b.t<.1&&p.ground)input.jump=true; if(b.id==='piper'&&(b.state==='tele'||g.foes.length))input.down=true; if(b.id==='chime'&&b.state==='tele'&&b.lock!==undefined&&Math.abs(p.x-b.lock)<110)x=Math.sign(p.x-b.lock)||-1;
   if(c&&Math.random()<.04){ if(c==='buddy')input.buddy=true; if(c==='ult')input.ult=true; if(c[0]==='h')input.swap=+c[1]; } if(!g.lesson&&Math.random()<.01){ input.buddy=true; if(me().en>=100)input.ult=true; }
   input.x=x; if(update(DT))return 'end'; if(g.over!==null)R.over=1; } return performance.now()>=end?'slow':'time'; }; }'''
with P() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':873,'height':400},has_touch=True,is_mobile=True,device_scale_factor=1.5); g=c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:300]))
    g.goto(U); g.wait_for_function('ART.ready'); g.wait_for_timeout(300); ok('a new player sees the title',g.is_visible('#newgame')); g.screenshot(path=O+'/school-title.png')
    g.click('#newgame'); ok('skip button',g.is_visible('#skip')); g.evaluate("state='x'"); g.evaluate(PUPIL); shots=[]
    def shot(n): g.evaluate("()=>{const t=performance.now();for(let i=0;i<4;i++)draw(t+i*16)}"); f=f'{O}/school-{n}.png'; g.screenshot(path=f); shots.append(f)
    for i,s in enumerate((1.2,2.4,1.6,.55,.6,1.2,1.9,2.4)): g.evaluate("s=>{state='x';pupil(s)}",s); shot(f'intro{i}')
    names=g.evaluate("STEPS.map(q=>q.id)"); r=g.evaluate("pupil(9,'intro')")
    for n in names[:-1]:
        g.evaluate("pupil(1.1)"); shot(n); r=g.evaluate("n=>pupil(90,n)",n)
        if r!='next': ok('step '+n,False,f"{r} {g.evaluate('STEPS[g.stage.step].id')}"); 
        if r in('time','slow'): break
    r=g.evaluate("pupil(9)"); ok('reaches the end',r=='end',str(g.evaluate("Object.entries(R.steps).map(q=>q[0]+' '+q[1].toFixed(1)).join(', ')"))); ok('nobody fell for good',not g.evaluate('R.over')); shot('end')
    g.evaluate("()=>{state='play';finish()}"); g.wait_for_timeout(300); g.screenshot(path=O+'/school-result.png'); g.click('#again'); g.wait_for_timeout(500); ok('goes on to stage 1',g.evaluate("save.level==='quay'&&!$('menu').hidden")); g.screenshot(path=O+'/school-menu.png')
    g.evaluate("()=>{save.level='prologue';menu();$('go').click()}"); g.click('#skip'); ok('first skip: the scene',g.evaluate("!!g.stage.intro&&g.stage.intro.t>=INTRO||!g.stage.intro")); g.wait_for_timeout(400); g.click('#skip'); ok('second skip: back to the menu',g.is_visible('#menu'))
    print('ERR',errs); b.close()
    from PIL import Image
    I=[Image.open(f).convert('RGB').resize((700,321)) for f in shots]; W=Image.new('RGB',(2100,321*((len(I)+2)//3))); [W.paste(i,(k%3*700,k//3*321)) for k,i in enumerate(I)]; W.save(O+'/school.png')
sys.exit(bool(bad or errs))
