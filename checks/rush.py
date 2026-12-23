# The 60-second stages: a robot plays all of them once with a player's share of shooting, and one stage is left alone until the time is up. rush.py [chapter]
import sys,os; from playwright.sync_api import sync_playwright as P
T=[['rhea','oren','tali'],['ilvara','nyra','lumi']]; bad=0; slow=0
def ok(n,v,more=''): global bad; bad+=not v; print('ok ' if v else 'FAIL',n,more,flush=True)
with P() as p:
    b=p.chromium.launch(); g=b.new_page(); e=[]; g.on('pageerror',lambda x:e.append(str(x))); g.goto('http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8931')); g.wait_for_function("ART.ready"); g.add_script_tag(path=os.path.dirname(os.path.abspath(__file__))+'/stagebot.js')
    for c in sys.argv[1:] or ['1','2']:
        for i in range(1,7):
            r=g.evaluate("""([id,t])=>{ save.team=t; save.guns={}; const q=simStage({level:id,care:.8,fire:.65,max:70}); return[!!q.done,!!q.lost,+q.time.toFixed(1),q.falls,q.kills]; }""",[f'r{c}{i}',T[i%2]]); hard=g.evaluate("([c,i])=>!!(RUSH[c].stages[i].hard||RUSH[c].stages[i].boss)",[int(c)-1,i-1]); slow+=not r[0]
            ok(f'{c}-{i}',(r[0] and 8<r[2]<62) or (hard and r[1] and r[2]<63),r)
    r=g.evaluate("()=>{ save.team=['rhea','oren','tali']; LEVELS.r11.tough*=50; const q=simStage({level:'r11',care:1,fire:.6,max:80}); return[!!q.done,!!q.lost,+q.time.toFixed(1)]; }"); ok('against enemies that do not fall the time runs out',not r[0] and r[1] and r[2]<64,r)
    ok('no errors',not e,e[:3]); ok('at most two of the hard ones are lost',slow<3,slow); b.close()
