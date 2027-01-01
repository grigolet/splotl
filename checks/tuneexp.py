"""Older way, in a browser page; tune.js is faster and is the one to use. How often does a very good robot win each stage of the Expedition at the first try? PORT: running server.
tuneexp.py <seconds> <part 0|1> [chapter-stage,...] [hp factor] measures; tuneexp.py solve <part 0|1> [chapters, like 456] [fights per round] looks for the health of every stage, about six minutes for a half; tuneexp.py write puts both halves into chapters.js. Teams 2 to 7 with fitting cards, the gear a player has by then. Prints wins, the time without a limit and the factor for the health that would give the target"""
import sys,re,json,time,os
from pathlib import Path
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parent; SETUP=re.search(r'SETUP="""(.*?)"""',(R/'cards.py').read_text(),re.S)[1]
GEAR=[-2,-1,0,0,1,2]  # -2: no cores, two pistols. -1: no cores. 0: cores. 1: fifth talents. 2: all enhancements too
GOAL=[(.96,.88,.84),(.93,.7,.62),(.85,.52,.42),(.76,.38,.28),(.66,.27,.18),(.56,.18,.08)] # wins at the first try with well chosen cards: first stage, last stage before the boss, boss. Hard stages: a fifth less. Round 51: a real player was clearly faster than the robot in chapters 3 and 4
def goal(c,i):
    n=10 if c==0 else 20; a,b,z=GOAL[c]; return z if i==n-1 else (a+(b-a)*(i/(n-2))**1.1)*(.8 if i in ((5,) if c==0 else (6,13)) else 1)
# How the robot plays: in the first chapter like a newcomer, from the fourth on it always shoots and hardly misses a warning. [care, fire, does it know the rules]
SKILL=[(.6,.6,0),(.85,.8,1),(.92,.92,1),(.95,1,1),(.95,1,1),(.95,1,1)]
# Who the player can have by then: in the first two chapters the first three heroes, later one more after the other
EARLY=[['rhea oren tali','brass','dash'],['rhea oren tali','powder','swap'],['rhea oren tali','shard','skill']]
SQUADS=[EARLY,EARLY,EARLY+[['ilvara oren tali','powder','skill'],['rhea ilvara oren','salt','dash'],['ilvara tali oren','crown','skill']]]
# The cards of a run as the game offers them: a partner, three cards after every stage, five after a boss. pick 1: somebody who collects families and looks at the next bonus. 0: takes anything. 2: like 1 and uses the new offers of the run
PALS=['mara','anselm','odile','tobias','wren']
PICK="""()=>{ window.runDeck=(team,pal,seed,len,pick)=>{ const have=[]; let r=seed*48271%2147483647, left=pick>1?3:0; const rnd=()=>(r=r*48271%2147483647)/2147483647;
  const worth=k=>{ const n=cardCount(have),q=CARD_BY_ID[k]; let v=0; for(const f of[q.craft,q.move]){ const S=stepsFor(f,pal),x=n[f]+1,next=S.find(z=>z>=x); if(next)v+=1+.45*x+(next===x?1.6:0)+(S.at(-1)-x<2&&x>2?.6:0); } return v+(FAMILIES[q.craft].hero?.8:0)+rnd()*.9; };
  for(let i=0;i<len;i++){ let o=drawCards(have,team,3,seed+97*i,pal); if(!pick){ have.push(o[rnd()*o.length|0]); continue; } let best=o.map(k=>[worth(k),k]).sort((a,b)=>b[0]-a[0])[0]; if(left&&best[0]<3.4&&i>2){ left--; o=drawCards(have,team,3,seed+97*i+50021,pal,o); const q=o.map(k=>[worth(k),k]).sort((a,b)=>b[0]-a[0])[0]; best=q; } have.push(best[1]); } return have; }; }"""
RUN="""([c,i,j,s,buy,f,brain,pick=1])=>{ builds=LISTS[c]; j=1+j%(builds.length-1); const pal=PAL5[(s*3+j)%5],team=lineup(j,Math.max(-1,buy)),C=CHAPTERS[c],cards=runDeck(team,pal,10513+s*7919,i+1,pick),mods=[cardMods(cards,pal)]; if(buy<-1)for(const q of team)if(HEROES[q[0]].role!=='DPS')q[1]='pistol'; if(C.rule)mods.push(C.rule.mod); mods.push(growth(c,C.stages[i],0)); mods.push(g=>{ g.limit=170; }); let r=s*77+j*1009+13; const old=Math.random; Math.random=()=>((r=Math.imul(1664525,r)+1013904223>>>0)/4294967296);
  const L=LEVELS[chapterStage(c,i)],keep=[L.tough,L.hp]; if(L.tough)L.tough*=f; if(L.hp)L.hp*=f; try{ const q=simStage({level:chapterStage(c,i),care:brain[0],fire:brain[1],max:170,brain:brain[2]?proBot():null,sel:{team,mods,hard:C.hard}}); return [q.done,q.time,q.taken]; }finally{ Math.random=old; [L.tough,L.hp]=keep; } }"""
def page(p):
    b=p.chromium.launch(); g=b.new_page(viewport={'width':844,'height':390}); g.goto('http://127.0.0.1:%s/?menu'%os.environ.get('PORT','8931')); g.wait_for_function('ART.ready'); g.add_script_tag(path=str(R/'stagebot.js')); g.evaluate(SETUP); g.evaluate(PICK); g.evaluate('p=>{window.PAL5=p}',PALS); g.evaluate('L=>window.LISTS=[...L,...[0,0,0].map(()=>builds.slice(2))].map(q=>[0,...q])',SQUADS); return g
WALK=8 # seconds of a stage that do not depend on the health: the way in, the crossing
def solve(g,c,i,n,part,rounds=3):
    f=1; S=[]; w=goal(c,i)
    for r in range(rounds):
        got=[g.evaluate(RUN,[c,i,(k+r)%6,500+r*n+k+part*5000,GEAR[c],f,SKILL[c]]) for k in range(n)]
        S.append([(max(.1,(t-WALK)/f) if d else 999) for d,t,_ in got]); L=sorted(sum(S[-2:],[])); q=L[int(min(len(L)-1,max(0,w*len(L)-.5)))]
        won=sum(d and t<60 for d,t,_ in got)/n; new=(60-WALK)/q if q<900 else f*.75; f=min(f*2.5,max(f*.4,new))
    return f,won
def write(files):
    F={}
    for x in files:
        for c,i,f,w in json.load(open(x)): F[c,i]=f
    p=R.parent/'prototype/chapters.js'; s=p.read_text(); a=s.index('const LIFE=['); b=s.index('];',a); rows=json.loads(s[a+11:b+1])
    for (c,i),f in F.items(): rows[c][i]=round(rows[c][i]*f,1)
    p.write_text(s[:a]+'const LIFE=[\n'+',\n'.join('    ['+','.join('%g'%v for v in q)+']' for q in rows)+s[b:])
if __name__=='__main__' and sys.argv[1]=='write': write(sys.argv[2:])
elif __name__=='__main__' and sys.argv[1]=='solve':
    part=int(sys.argv[2]); cs=[int(q)-1 for q in (sys.argv[3] if len(sys.argv)>3 else '123456')]; n=int(sys.argv[4]) if len(sys.argv)>4 else 24; out=[]
    with sync_playwright() as p:
        g=page(p)
        for c in cs:
            for i in range(10 if c==0 else 20):
                if i%2==part: f,w=solve(g,c,i,n,part); out.append([c,i,f,w]); print(f'{c+1}-{i+1} x{f:.2f} won {w:.2f} goal {goal(c,i):.2f}',file=sys.stderr,flush=True)
    print(json.dumps(out))
elif __name__=='__main__':
    end=time.time()+float(sys.argv[1]); part=int(sys.argv[2]); f=float(sys.argv[4]) if len(sys.argv)>4 else 1
    only=[(int(a)-1,int(b)-1) for a,b in (q.split('-') for q in sys.argv[3].split(','))] if len(sys.argv)>3 and sys.argv[3]!='all' else [(c,i) for c in range(6) for i in ([0,4,5,8,9] if c==0 else [0,6,9,13,16,18,19])]
    with sync_playwright() as p:
        g=page(p); A={}; s=0
        while time.time()<end:
            s+=1
            for n,(c,i) in enumerate(only):
                j=(s*2+n+part)%6
                if time.time()<end: A.setdefault((c,i),[]).append(g.evaluate(RUN,[c,i,j,s*2+part,GEAR[c],f,SKILL[c]]))
        print(json.dumps([[c,i,v] for (c,i),v in A.items()]))
