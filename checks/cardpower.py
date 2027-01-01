"""Which cards are stronger than the others? A robot that knows the rules fights with random decks from real offers; the share of each card in the damage comes from a regression over all fights. PORT: running server.
cardpower.py <seconds> <part 0|1> prints JSON; cardpower.py show a.json b.json prints the table. For RARE in cards.js."""
import sys,re,json,time,os
from pathlib import Path
R=Path(__file__).resolve().parent
PALS=['mara','anselm','odile','tobias','wren']; TEAMS=[['rhea','oren','tali'],['rhea','nyra','lumi'],['ilvara','oren','lumi'],['ilvara','aurel','tali'],['casimir','nyra','aurel'],['casimir','tali','lumi'],['vesna','oren','nyra'],['vesna','tali','aurel']]
RUN="""([pal,team,level,s,n])=>{ let r=s*7919+13; const old=Math.random; Math.random=()=>((r=Math.imul(1664525,r)+1013904223>>>0)/4294967296); const T=team.map((id,i)=>[id,HEROES[id].sig,[['tempo','volley'],['volley','catalyst'],['catalyst','tempo']][i],0,0]),ids=[]; for(let i=0;i<n;i++){ const o=drawCards(ids,T,3,s*31+i*97,pal); ids.push(o[Math.random()*o.length|0]); }
  const L=LEVELS[level],keep=[L.tough,L.hp]; if(L.tough)L.tough*=6; if(L.hp)L.hp*=6; let game; const mods=[cardMods(ids,pal),g=>{ game=g; change('hurt',v=>v*.55); g.limit=45; }];
  try{ const q=simStage({level,care:.92,fire:.95,max:42,brain:proBot(),sel:{team:T,mods,hard:1}}); return [Math.round(game.score/Math.max(20,q.time)),ids]; }finally{ Math.random=old; [L.tough,L.hp]=keep; } }"""
if sys.argv[1]=='show':
    import numpy as np
    A=sum((json.load(open(f)) for f in sys.argv[2:]),[]); C=sorted({c for _,_,_,L in A for c in L}); T=sorted({t for t,_,_,_ in A}); col={c:i for i,c in enumerate(C)}
    X=np.zeros((len(A),len(C)+len(T)+1)); y=np.zeros(len(A))
    for i,(t,lv,d,L) in enumerate(A):
        y[i]=np.log(max(1,d)); X[i,len(C)+T.index(t)]=1; X[i,-1]=lv
        for c in L: X[i,col[c]]=1
    G=X.T@X+np.diag([6]*len(C)+[.01]*(len(T)+1)); b=np.linalg.solve(G,X.T@y); e=y-X@b; se=np.sqrt(np.diag(np.linalg.inv(G))*e.var()); m=np.mean(b[:len(C)]); n=X[:,:len(C)].sum(0)
    print(len(A),'fights, spread left',round(float(e.std()),3),'mean per card',round(float(m),3))
    for i in np.argsort(-b[:len(C)]): print(f'{C[i]:10} {100*b[i]:+6.1f}%  ±{100*se[i]:.1f}  n {int(n[i])}')
    sys.exit()
from playwright.sync_api import sync_playwright
end=time.time()+float(sys.argv[1]); part=int(sys.argv[2])
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':844,'height':390}); g.goto('http://127.0.0.1:%s/?menu'%os.environ.get('PORT','8931')); g.wait_for_function('ART.ready'); g.add_script_tag(path=str(R/'stagebot.js')); LV=g.evaluate("[chapterStage(4,11),chapterStage(5,13)]"); A=[]; s=part
    while time.time()<end: t=TEAMS[s//2%8]; d,ids=g.evaluate(RUN,[PALS[s//16%5],t,LV[s//80%2],s,10]); A.append([' '.join(t),s//80%2,d,ids]); s+=2
    print(json.dumps(A)); b.close()
