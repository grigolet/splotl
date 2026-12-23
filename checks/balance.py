# The bot plays without drawing. balance.py <boss,boss,...> [team ...] [runs] [strength 0-2]
# A team is a name (starters, advanced, advanced2) or hero:weapon,hero:weapon,... Example: balance.py crab,gulp starters rhea:day,nyra:tide,oren:facet 6
import sys
import os; URL='http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8931')
from playwright.sync_api import sync_playwright as P
T={'starters':'rhea:day,oren:facet,tali:reed','advanced':'ilvara:world,nyra:tide,lumi:lantern','advanced2':'ilvara:world,nyra:prism,lumi:lantern'}
A=sys.argv[2:]; num=[int(a) for a in A if a.isdigit()]; teams=[a for a in A if not a.isdigit()] or ['starters','advanced','advanced2']; runs=num[0] if num else 10; hard=num[1] if len(num)>1 else 0
with P() as p:
    b=p.chromium.launch(); g=b.new_page(); g.goto(URL)
    for boss in sys.argv[1].split(','):
        for t in teams:
            r=g.evaluate("([b,t,n,h])=>{const r=simulate({boss:b,hard:h,team:t},n);delete r.src;return r}",[boss,[q.split(':') for q in T.get(t,t).split(',')],runs,hard]); print(boss,t,str(r).replace("'",''),flush=True)
    b.close()
