"""Which partner helps whom, and how much? A robot that knows the rules plays the same fights with and without the cards of a partner. PORT: running server.
partners.py <seconds> <part 0|1> [cards 7|4|one|a,b+c] prints JSON; partners.py show a.json b.json prints the table: damage compared with the same deck without a partner."""
import sys,re,json,time,os
from pathlib import Path
R=Path(__file__).resolve().parent
PALS=['mara','anselm','odile','tobias','wren']; DPS=['rhea','ilvara','casimir','vesna']; SUP=[['oren','tali'],['nyra','lumi'],['aurel','oren'],['tali','lumi'],['nyra','aurel']]
RUN="""([pal,ids,team,level,s])=>{ const base=['belt','salute','counted','bread','edge','quick'],T=team.map((id,i)=>[id,HEROES[id].sig,[['tempo','volley'],['volley','catalyst'],['catalyst','tempo']][i],0,0]); let r=s*7919+13; const old=Math.random; Math.random=()=>((r=Math.imul(1664525,r)+1013904223>>>0)/4294967296); const L=LEVELS[level],keep=[L.tough,L.hp]; if(L.tough)L.tough*=6; if(L.hp)L.hp*=6; let game; const c=+level[1]-1,C=CHAPTERS[c]||CHAPTERS[4],mods=[cardMods([...base,...ids]),g=>{ game=g; change('hurt',v=>v*.55); g.limit=60; }];
  try{ const q=simStage({level,care:.92,fire:.95,max:55,brain:proBot(),sel:{team:T,mods,hard:C.hard}}); return [Math.round(game.score/Math.max(20,q.time)),q.falls]; }finally{ Math.random=old; [L.tough,L.hp]=keep; } }"""
if sys.argv[1]=='show':
    A={}
    for f in sys.argv[2:]:
        for k,v in json.load(open(f)).items(): A.setdefault(k,[]).extend(v)
    import statistics as st
    def table(title,rows,key):
        print(f'{title:16}'+''.join(f'{r:>9}' for r in rows))
        for p in sorted({k.split('|')[0] for k in A if not k.startswith('-')},key=lambda p:([*PALS,p].index(p),p)):
            out=[]
            for r in rows:
                q=[]
                for k,v in A.items():
                    a,t,l=k.split('|')
                    b=A.get(f'-|{t}|{l}')
                    if a==p and key(t,r) and b: q.append(st.mean(v)/st.mean(b))
                out.append(st.mean(q) if q else 0)
            print(f'{p:16}'+''.join(f'{x:9.2f}' for x in out)+f'   mean {st.mean(out):.2f}')
    print('fights',sum(map(len,A.values()))); table('damage hero',DPS,lambda t,r:t.split()[0]==r); table('support',sorted({h for q in SUP for h in q}),lambda t,r:r in t.split()[1:]); sys.exit()
from playwright.sync_api import sync_playwright
end=time.time()+float(sys.argv[1]); part=int(sys.argv[2]); mode=sys.argv[3] if len(sys.argv)>3 else '7'
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':844,'height':390}); g.goto('http://127.0.0.1:%s/?menu'%os.environ.get('PORT','8931')); g.wait_for_function('ART.ready'); g.add_script_tag(path=str(R/'stagebot.js'))
    CARDS=g.evaluate("Object.fromEntries(Object.entries(PARTNERS).map(([k,q])=>[k,CARDS.filter(c=>c.craft===q.family).map(c=>c.id)]))"); LV=g.evaluate("[chapterStage(4,11),chapterStage(5,13)]")
    kits=[('-',[])]+([(i,[i]) for k in PALS for i in CARDS[k]] if mode=='one' else [(i,i.split('+')) for i in mode.split(',')] if not mode.isdigit() else [(k,CARDS[k][:int(mode)]) for k in PALS]); A={}; s=0
    while time.time()<end:
        for n,(d,q,l) in enumerate((d,q,l) for q in SUP for d in DPS for l in range(2)):
            if (n+s)%2!=part: continue
            if time.time()>end: break
            for k,ids in kits: A.setdefault(f'{k}|{d} {" ".join(q)}|{l}',[]).append(g.evaluate(RUN,[k,ids,[d,*q],LV[l],s*2+part])[0])
        s+=1
    print(json.dumps(A)); b.close()
