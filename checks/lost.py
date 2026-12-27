# The graphics chip forgets everything (sleep, little memory, another app): the pictures of the game must come back. Kills the graphics process of its own browser in the middle of a fight.
import sys,os,signal; from playwright.sync_api import sync_playwright as P
def below(pid): # all processes started by this one
    kids={}
    for d in os.listdir('/proc'):
        if d.isdigit():
            try: kids.setdefault(int(open(f'/proc/{d}/stat').read().rsplit(')',1)[1].split()[1]),[]).append(int(d))
            except OSError: pass
    out=[]; L=[pid]
    while L: k=kids.get(L.pop(),[]); out+=k; L+=k
    return out
with P() as p:
    b=p.chromium.launch(args=['--enable-gpu','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-gpu-rasterization','--enable-accelerated-2d-canvas','--disable-gpu-process-crash-limit'])
    g=b.new_page(viewport={'width':844,'height':390}); err=[]; g.set_default_timeout(20000); g.on('pageerror',lambda e:err.append(str(e)))
    g.goto('http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8931')); g.wait_for_function("ART.ready"); g.evaluate("()=>{document.addEventListener('visibilitychange',e=>e.stopImmediatePropagation(),true);start();g.ready=0}"); g.wait_for_timeout(800)
    ink=lambda:g.evaluate("()=>{const c=ART['anime-rhea'].near[0]; const n=document.createElement('canvas');n.width=n.height=64;const k=n.getContext('2d',{willReadFrequently:true});k.drawImage(c,0,0,64,64);let s=0;for(const v of k.getImageData(0,0,64,64).data)s+=v;return s}")
    a=ink(); hit=0
    for q in below(os.getpid()):
        try:
            if b'--type=gpu-process' in open(f'/proc/{q}/cmdline','rb').read(): os.kill(q,signal.SIGKILL); hit+=1
        except OSError: pass
    g.wait_for_timeout(2500); z=ink(); print('ok ' if hit and a and z==a and not err else 'FAIL','pictures after the graphics chip was reset',dict(stopped=hit,before=a,after=z),err)
    # The menus: the bent portraits need new textures on the new chip, with the old ones they would show whatever was drawn last
    warn=[]; g.on('console',lambda m:warn.append(m.text) if 'WebGL' in m.text and 'context' in m.text and 'INVALID' in m.text else 0); g.evaluate("()=>{state='menu';menu()}"); g.wait_for_function("save.team.every(h=>POR.live[h]&&POR.live[h].ok)"); g.wait_for_timeout(900)
    g.evaluate("()=>{const B=getBender();if(B)B.c.getContext('webgl').getExtension('WEBGL_lose_context').loseContext()}"); g.wait_for_timeout(1800); own=g.evaluate("()=>{const B=getBender();return B?[...save.team,'map'].every(k=>POR.live[k].by===B):null}"); print('ok ' if own and not warn else 'FAIL','portraits after the chip was reset',own,warn[:2]); b.close()
