import sys
from PIL import Image
I=[int(a) for a in sys.argv[2:]];n=int(sys.argv[1]);w=1950//n;P=[Image.open(f'/home/claude/tide/b/o2/f{i:02d}.png') for i in I];h=[p.height*(w-10)//p.width for p in P];rows=[max(h[i:i+n]) for i in range(0,len(I),n)];o=Image.new('RGB',(1950,sum(rows)+8*len(rows)),(196,214,216));y=0
for k,r in enumerate(rows):
    for j,p in enumerate(P[k*n:k*n+n]):q=p.resize((w-10,p.height*(w-10)//p.width),1);o.paste(q,(j*w,y+(r-q.height)//2),q)
    y+=r+8
o.save('/home/claude/shots/c.png')
