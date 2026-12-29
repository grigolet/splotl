"""Looks for the numbers of the good robot (PRO in stagebot.js): changes some at random, plays the same fights again, keeps what wins faster.
tunebot.py <seconds> <random seed>. PORT: running server. Time counts 60 s + 30 for a lost fight. Two at once is all a small machine can take"""
import sys,os,re,random,time,json
from playwright.sync_api import sync_playwright
end=time.time()+float(sys.argv[1]); random.seed(int(sys.argv[2])); R=os.path.dirname(os.path.abspath(__file__))+'/'
SETUP=re.search(r'SETUP="""(.*?)"""',open(R+'cards.py').read(),re.S)[1]
RUN="""([L,q])=>L.map(([c,i,j,s,threat])=>{ const team=lineup(j,1),cards=deck(j,10513+s*7919,i+1),C=CHAPTERS[c],mods=[cardMods(cards)]; if(C.rule)mods.push(C.rule.mod); mods.push(growth(c,C.stages[i],threat)); let r=s*77+13; const old=Math.random; Math.random=()=>((r=Math.imul(1664525,r)+1013904223>>>0)/4294967296); try{ const a=simStage({level:chapterStage(c,i),care:.95,fire:1,max:65,near:q.near,brain:proBot(q),sel:{team,mods,hard:C.hard,threat}}); return a.done?a.time:90; }finally{ Math.random=old; } })"""
STEP=dict(stay=(.2,4),dwell=(.4,4),goal=(1,6),fresh=(.3,5),load=(.2,1.6),help=(0,4),sick=(0,.6),near=(150,560)); WHOLE=('goal','help')
def change(q):
    q=dict(q)
    for k in random.sample(sorted(STEP),random.choice((1,2,2,3))):
        a,b=STEP[k]; v=q[k]+random.gauss(0,(b-a)*.22); v=min(b,max(a,v)); q[k]=round(v) if k in WHOLE else round(v,2)
    return q
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(); g.goto('http://127.0.0.1:%s/?menu'%os.environ.get('PORT','8931')); g.wait_for_function('ART.ready'); g.add_script_tag(path=R+'stagebot.js'); g.evaluate(SETUP)
    fights=lambda s:[[c,i,j,s*10+j,t] for c,i,t in((5,18,4),(5,19,2)) for j in range(2,8)]
    play=lambda q,s:g.evaluate(RUN,[fights(s),q]); mean=lambda L:sum(L)/len(L)
    best={**g.evaluate('PRO')}; best.setdefault('near',330); was=play(best,1)+play(best,2); n=0; print('start %.1f'%mean(was),best,flush=True)
    while time.time()<end:
        q=change(best); a=play(q,1); n+=1
        if mean(a)>mean(was[:12])+.5: continue
        a+=play(q,2)
        if mean(a)<mean(was)-.15: best,was=q,a; print(n,'%.1f'%mean(a),json.dumps(best),flush=True)
    print('tried',n,'new fights: start %.1f best %.1f'%(mean(play({**g.evaluate('PRO'),'near':330},7)+play({**g.evaluate('PRO'),'near':330},8)),mean(play(best,7)+play(best,8))),json.dumps(best)); b.close()
