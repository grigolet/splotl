"""How the weapons for damage compare in the hands of a robot that knows the rules. guns.py <seconds> <part 0|1>. PORT: running server. Prints seconds per stage (lower is better)"""
import sys,time,json
from playwright.sync_api import sync_playwright
from tuneexp import page
RUN="""([h,w,c,i,s])=>{ const mates=h==='rhea'?[['ilvara',0],['oren','facet'],['tali','reed']]:[['x',0],['oren','facet'],['tali','reed']], team=[[h,w],...mates.slice(1)].map((q,k)=>[...q,[['tempo','volley'],['volley','catalyst'],['catalyst','tempo']][k],0,2]), C=CHAPTERS[c],mods=[growth(c,C.stages[i],0),g=>{ g.limit=170; }];
 let r=s*77+13; const old=Math.random; Math.random=()=>((r=Math.imul(1664525,r)+1013904223>>>0)/4294967296); const L=LEVELS[chapterStage(c,i)],keep=[L.tough,L.hp]; if(L.tough)L.tough*=.45; if(L.hp)L.hp*=.45; try{ const q=simStage({level:chapterStage(c,i),care:.95,fire:1,max:170,brain:proBot(),near:w==='cinder'?170:330,sel:{team,mods,hard:0}}); return [q.done,q.time,q.taken]; }finally{ Math.random=old; [L.tough,L.hp]=keep; } }"""
if __name__=='__main__':
    end=time.time()+float(sys.argv[1]); part=int(sys.argv[2]); A={}; s=0
    with sync_playwright() as p:
        g=page(p)
        while time.time()<end:
            s+=1
            for h in('rhea','ilvara'):
                for w in('world','day','cinder','gale','pistol'):
                    for c,i in((2,8),(3,15),(3,19),(5,6)):
                        if time.time()<end: A.setdefault((h,w),{}).setdefault(f'{c+1}-{i+1}',[]).append(g.evaluate(RUN,[h,w,c,i,s*2+part]))
    for k,v in A.items(): print(k[0].ljust(7),k[1].ljust(7),' '.join(f'{z}: {sum(t if d else 170 for d,t,_ in q)/len(q):5.1f} s, hurt {sum(x[2] for x in q)/len(q):4.0f}' for z,q in v.items()),'  mean %.1f'%(sum(sum(t if d else 170 for d,t,_ in q)/len(q) for q in v.values())/len(v)),flush=True)
