"""Round 44: the chest of new things. make.py <variant> ... : one sheet per variant (closed, open, padlock). Needs FAL_KEY_FILE."""
import sys; from pathlib import Path
D=Path(__file__).parent; T=D.parents[1]; sys.path.insert(0,str(T/'art-source/title40')); a=sys.argv[1:]; sys.argv=['stills.py',str(D),*a]
import stills as s
s.STYLE="2D anime game asset sheet: strong clean black ink outlines, flat cel colours, hard-edged shadows, no 3D render, no text, no letters. Match the drawing style of the reference sheets (game weapons and icons). Plain flat pure magenta #ff00ff background everywhere, no shadow on the ground, nothing else in the picture. "; s.PLACE=''
t="""Three separate objects with wide empty space around each, nothing touching or cut off.
TOP LEFT: a treasure chest of a royal armoury, CLOSED, seen exactly from the front and very slightly from above: wide long chest for a big weapon (twice as wide as high), dark midnight-blue lacquered wood, thick ornate golden brass bands and corner pieces, a turquoise diamond gem in the middle of the lid, a round empty golden lock plate in the middle of the front. No chains, no padlock.
TOP RIGHT: exactly the SAME chest in the same size, same angle and same body, now OPEN: the lid is folded back and stands upright behind the body showing its dark red velvet lining, warm bright golden light shines out of the inside. The body is identical to the closed one. Nothing sticks out of the chest, no coins.
BOTTOM MIDDLE: one heavy ornate golden padlock with a keyhole and dark steel shackle, seen from the front, closed."""
s.P={v:([T/'prototype/img/anime-arsenal3.webp',T/'prototype/img/anime-icons.webp'],(2048,1152),t) for v in a}
for x in a: s.one(x)
