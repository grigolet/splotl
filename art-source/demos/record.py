# record.py [hero...]: the short films of skills and ultimates on the hero page, recorded picture by picture from the game itself against the training figure. PORT: running server. Run it again after a change of rules or looks.
# A scene: [team, seconds, player's health, list of [time, what]]. what: fire/rest, skill, hold (skill held), ult, swap<n>, hit<damage> (the figure hits the hero), beat<what> (waits for the next beat)
import sys,io,os,base64,subprocess,imageio_ffmpeg
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__)); OUT=H+'/../../prototype/demo/'; F=imageio_ffmpeg.get_ffmpeg_exe(); FPS=24; W,HH=480,270
C=[['casimir','cinder'],['aurel','tide'],['oren','facet']]; R=[['rhea','day'],['lumi','lantern'],['oren','facet']]
def T(h,g,*r): return [[h,g],*r]
S={
 'ilvara-skill':(T('ilvara','world',['nyra','tide']),6.2,1,[[.2,'fire'],[.7,'skill'],[1.5,'skill'],[2.3,'skill'],[3.1,'skill'],[4.3,'hold']]),
 'ilvara-ult':(T('ilvara','world',['nyra','tide']),6,1,[[.2,'fire'],[.6,'skill'],[1.3,'skill'],[2.1,'ult'],[4.6,'hold']]),
 'nyra-skill':(T('nyra','tide',['rhea','day']),6.2,1,[[.2,'fire'],[.9,'skill'],[2.0,'hit20'],[3.0,'swap1'],[3.1,'fire']]),
 'nyra-ult':(T('nyra','tide',['rhea','day']),5,.35,[[.6,'ult'],[1.4,'fire'],[2.8,'swap1']]),
 'lumi-skill':(R,5.4,1,[[.2,'fire'],[.8,'skill'],[2.0,'swap1'],[2.9,'skill']]),
 'lumi-ult':(T('lumi','lantern',['rhea','day'],['oren','facet']),6,1,[[.5,'ult'],[2.2,'swap1'],[2.4,'fire'],[3.1,'skill']]),
 'rhea-skill':(R,7,1,[[.2,'fire'],[1.4,'jump'],[2.4,'left'],[3.3,'stay'],[4.4,'skill']]),
 'rhea-ult':(R,6,1,[[.2,'fire'],[.8,'ult']]),
 'oren-skill':(T('oren','facet',['rhea','day']),6.2,1,[[.6,'skill'],[1.3,'swap1'],[1.4,'fire'],[3.9,'swap0'],[4.5,'skill']]),
 'oren-ult':(T('oren','facet',['rhea','day']),6.4,1,[[.5,'ult'],[1.9,'swap1'],[2.1,'fire']]),
 'tali-skill':(T('tali','reed',['rhea','day']),5.4,.5,[[.2,'fire'],[.9,'skill'],[2.9,'skill']]),
 'tali-ult':(T('tali','reed',['rhea','day']),5.4,.7,[[.5,'ult'],[1.7,'swap1'],[1.8,'fire'],[2.6,'hit30'],[3.6,'hit30']]),
 'vesna-skill':(T('vesna','gale',['oren','facet']),6.4,1,[[.4,'skill'],[1.2,'skill'],[2.0,'fire'],[4.6,'skill']]),
 'vesna-ult':(T('vesna','gale',['oren','facet']),6.2,1,[[.2,'fire'],[.9,'ult']]),
 'casimir-skill':(C,6.6,1,[[.5,'skill'],[1.1,'hit45'],[2.0,'hit45'],[2.3,'fire'],[4.9,'rest'],[5.2,'skill']]),
 'casimir-ult':(C,4.6,.4,[[.2,'fire'],[1.2,'ult']]),
 'aurel-skill':(T('aurel','tide',['rhea','day'],['oren','facet']),7.4,1,[[.4,'skill'],[.6,'fire'],[1.0,'beatswap1'],[3.0,'beatskill'],[5.0,'beatswap2']]),
 'aurel-ult':(T('aurel','tide',['rhea','day'],['oren','facet']),6.4,1,[[.4,'ult'],[.9,'fire'],[1.9,'beatswap1'],[2.8,'beatskill'],[3.8,'beatswap2'],[4.8,'beatskill']]),
}
JS="""()=>{ BOSS.dummy.layout=[]; nextLook('animepix'); CREW.forEach(bannerOf); window.requestAnimationFrame=()=>0;
 const LBL={skill:'Skill',hold:'Hold skill',ult:'Ultimate',swap:'Swap'};
 window.filmStart=(team,hp,x0)=>{ save.team=team.map(q=>q[0]); state='menu'; newGame({...loadout(),boss:'dummy',team}); g.ready=0; g.team.forEach(m=>{m.hp=m.max*hp;m.cd=0;m.en=0}); g.p.hp!==undefined&&(g.p.hp=me().hp); Object.assign(g.p,{x:x0,inv:0,face:1}); g.b.x=930; g.b.t=99; g.msg=null; input.x=0; input.fire=false; input.aim=null; input.swap=undefined; draw(0); state='done'; window.lab=[]; window.now_=0; };
 window.doIt=w=>{ const word=k=>{ lab=[{s:LBL[k],t:0}]; }; if(w==='fire')input.fire=true; else if(w==='rest')input.fire=false; else if(w==='jump'){ input.jump=true; input.jumpHeld=true; } else if(w==='left')input.x=-1; else if(w==='stay')input.x=0; else if(w==='skill'){ me().cd=0; useSkill(); word('skill'); } else if(w==='hold'){ me().cd=0; crownSkill(me(),1); word('hold'); } else if(w==='ult'){ me().en=ENERGY; useUlt(); word('ult'); } else if(w.startsWith('swap')){ g.swapT=0; swapTo(+w[4]); word('swap'); } else if(w.startsWith('hit')){ g.p.inv=0; hurt(+w.slice(3),g.b.x); } };
 window.filmIt=(from,to,todo)=>{ const out=[],c=document.createElement('canvas'); c.width=960; c.height=540; const x=c.getContext('2d'); for(let f=from;f<to;f++){ for(let i=0;i<5;i++){ while(todo.length&&todo[0][0]<=now_){ const w=todo[0][1]; if(w.startsWith('beat')){ if(!beatOn()||offBeat()>.035)break; todo.shift(); doIt(w.slice(4)); } else { todo.shift(); doIt(w); } } g.b.t=99; g.en=0; update(DT); if(i%4===3)drawFighter(g.p,1); now_+=DT; } slowPix=0; g.cut=null; g.msg=null; draw(1000+now_*1000);
   const w=620,h=w*540/960,z=scale; x.imageSmoothingEnabled=true; x.imageSmoothingQuality='high'; x.drawImage(cv,(770-w/2-cam)*z,(FLOOR+46-h+sky)*z,w*z,h*z,0,0,960,540); for(const q of lab){ q.t+=5*DT; if(q.t<1.05){ const k=Math.min(1,q.t*12),o=Math.min(1,(1.05-q.t)*5); x.globalAlpha=o; x.font='600 34px '+getComputedStyle(document.body).fontFamily; const tw=x.measureText(q.s).width; x.fillStyle='rgba(16,12,28,.86)'; x.beginPath(); x.roundRect(26,470-10*(1-k),tw+40,50,25); x.fill(); x.fillStyle='#ffffff'; x.textBaseline='middle'; x.fillText(q.s,46,497-10*(1-k)); x.globalAlpha=1; } } out.push(c.toDataURL('image/jpeg',.93).slice(23)); } return[out,todo]; }; }"""
def one(names):
    with sync_playwright() as p:
        b=p.chromium.launch(); g=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2); E=[]; g.on('pageerror',lambda e:E.append(str(e))); g.goto('http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8955')); g.wait_for_function('ART.ready'); g.evaluate(JS)
        for n in names:
            team,sec,hp,do=S[n]; g.evaluate('([t,h,x])=>filmStart(t,h,x)',[team,hp,730 if n.startswith('casimir') else 590]); N=int(sec*FPS); L=[]; todo=do
            for a in range(0,N,24): q,todo=g.evaluate('([a,b,d])=>filmIt(a,b,d)',[a,min(N,a+24),todo]); L+=q
            raw=b''.join(base64.b64decode(q) for q in L); base=[F,'-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',str(FPS),'-i','-','-vf',f'scale={W}:{HH}:flags=lanczos']
            for e,o in(('.webm',['-c:v','libvpx-vp9','-crf','42','-b:v','0','-cpu-used','3','-row-mt','1','-pix_fmt','yuv420p']),('.mp4',['-c:v','libx264','-crf','29','-preset','slow','-movflags','+faststart','-pix_fmt','yuv420p'])): subprocess.run(base+o+[OUT+n+e],input=raw,check=True)
            print(n,*[f'{os.path.getsize(OUT+n+e)//1024} KB' for e in('.webm','.mp4')],E or '',flush=True)
        b.close()
if __name__=='__main__':
    names=[n for n in S if not sys.argv[1:] or n in sys.argv[1:] or n.split('-')[0] in sys.argv[1:]]
    with ThreadPoolExecutor(2) as X: list(X.map(one,[names[0::2],names[1::2]]))
