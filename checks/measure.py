"""How much do the cards decide? The robot of tuneexp.py plays stages with well chosen cards and with cards taken at random, with today's health. PORT: running server.
measure.py <seconds> <part 0|1> [chapter-stage,...] prints JSON [chapter,stage,pick,[done,time,hurt]...]; measure.py show a.json b.json prints: won, seconds left (middle) for both"""
import sys,json,time
import tuneexp as T
if sys.argv[1]=='show':
    A={}
    for f in sys.argv[2:]:
        for c,i,p,v in json.load(open(f)): A.setdefault((c,i),{0:[],1:[]})[p]+=v
    print('stage   chosen: won, left (middle)     random: won, left      fights')
    for (c,i),q in sorted(A.items()):
        t=[]
        for p in (1,0):
            v=sorted(x[1] if x[0] else 170 for x in q[p]); t.append(f'{100*sum(x<60 for x in v)/max(1,len(v)):4.0f}%  {60-v[len(v)//2] if v else 0:+6.1f} s')
        print(f'{c+1}-{i+1:<4}',*t,len(q[1]),len(q[0]),sep='      ')
    sys.exit()
from playwright.sync_api import sync_playwright
end=time.time()+float(sys.argv[1]); part=int(sys.argv[2]); only=[(int(a)-1,int(b)-1) for a,b in (q.split('-') for q in sys.argv[3].split(','))] if len(sys.argv)>3 else [(c,i) for c in range(6) for i in ([0,4,8,9] if c==0 else [0,6,12,18,19])]
with sync_playwright() as p:
    g=T.page(p); A={}; s=part
    while time.time()<end:
        for n,(c,i) in enumerate(only):
            for k in (1,0):
                if time.time()<end: A.setdefault((c,i,k),[]).append(g.evaluate(T.RUN,[c,i,(s+n)%6,s,T.GEAR[c],1,T.SKILL[c],k]))
        s+=2
    print(json.dumps([[*k,v] for k,v in A.items()]))
