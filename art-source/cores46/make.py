"""Round 46: frames for the cores. make.py <variant> ... Needs FAL_KEY_FILE."""
import sys; from pathlib import Path; from concurrent.futures import ThreadPoolExecutor
D=Path(__file__).parent; T=D.parents[1]; sys.path.insert(0,str(T/'art-source/title40')); a=sys.argv[1:]; sys.argv=['stills.py',str(D),*a]
import stills as s
s.STYLE="2D anime game asset sheet: strong clean black ink outlines, flat cel colours, hard-edged shadows, no 3D render, no text, no letters. Match the drawing style and the gold of the reference sheets. Plain flat pure magenta #ff00ff background everywhere, ALSO INSIDE the opening of every frame, no shadow on the ground, nothing else in the picture. "; s.PLACE=''
t="""Three empty ornamental frames (sockets that hold a round magic core), side by side in one row, all exactly the same outer size, each exactly as wide as high, perfectly symmetric, seen flat from the front, wide empty space between them. In the middle of each a large clean octagonal opening (72 percent of the width) through which the magenta background is visible, completely empty. The rim is slim but richly worked, readable when shown very small.
LEFT, for attack cores: polished gold with four sharp flame-like points at top, right, bottom and left, small glowing ruby gems in the four diagonal corners, a thin dark crimson inner edge.
MIDDLE, for support cores: polished gold with four soft wing- and leaf-like ornaments at top, right, bottom and left, small glowing turquoise gems in the four diagonal corners, a thin dark teal inner edge.
RIGHT, for an empty place: the same basic octagon in dull dark iron, plain, with four small rivets, no gems."""
s.P={v:([T/'prototype/img/chest.webp',T/'prototype/img/anime-cores.webp'],(2048,1024),t) for v in a}
with ThreadPoolExecutor(3) as X: list(X.map(s.one,a))
