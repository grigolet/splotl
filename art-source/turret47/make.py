"""Round 47: the turret of the practice yard. make.py <variant> ... Needs FAL_KEY_FILE."""
import sys; from pathlib import Path; from concurrent.futures import ThreadPoolExecutor
D=Path(__file__).parent; T=D.parents[1]; sys.path.insert(0,str(T/'art-source/title40')); a=sys.argv[1:]; sys.argv=['stills.py',str(D),*a]
import stills as s
s.STYLE="2D anime game asset: strong clean black ink outlines, flat cel colours, hard-edged shadows, no 3D render, no text, no letters. Match the drawing style of the reference sheet. Plain flat pure green #00ff00 background everywhere, no shadow on the ground, nothing else in the picture. "; s.PLACE=''
t="""One small fixed gun turret for a harbour training yard, exact flat side view, facing LEFT. A short single brass barrel, perfectly horizontal, comes out of a rounded navy-blue iron dome with riveted gold bands; the dome sits on a low, wide, dark iron pedestal bolted to a flat base. A round lens on the dome glows violet. The muzzle ring is thick and polished. Compact and solid, serious, readable when shown small. The turret fills most of the picture; the base is a flat horizontal line at the bottom."""
s.P={v:([T/'prototype/img/anime-mobs.webp'],(1024,1024),t) for v in a}
with ThreadPoolExecutor(3) as X: list(X.map(s.one,a))
