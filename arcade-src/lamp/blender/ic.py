# 線だけの平たい記号。ほかのゲームの立体的な絵とは別にそろえる
import math,os
from PIL import Image,ImageDraw
from svgelements import Path
src=open('/home/claude/ui/kit.py').read();ns=dict(math=math,Path=Path);exec(src[src.index('cog=lambda'):src.index('def icons()')],ns);F,T,samp=dict(ns['F']),ns['T'],ns['samp'];ci=ns['circ']
O='/home/claude/lamp/ne/ui/'
F['lamp']=('',['M9 2h6v2H9z','M7 6h10v3H7z','M8 10.5h8v7H8z','M6.5 19h11v3h-11z']);F['pick']=('',['M2 9C7 2 17 2 22 9l-2 .8C16.500 6 7.500 6 4 9.800z','M10.800 8h2.400v14h-2.400z'])
T['undo']=(0,0,['M8.500 4.500L3.500 9.500L8.500 14.500','M3.800 9.500H14.500C18 9.500 20.500 12 20.500 15C20.500 18 18 20 15 20H9']);T['bulb']=(0,0,['M9 17C9 14 6 13 6 9C6 5.500 8.800 3 12 3C15.200 3 18 5.500 18 9C18 13 15 14 15 17z','M9.500 20.500H14.500']);T['plus']=(0,0,['M12 4V20','M4 12H20']);T['menu']=(0,0,['M4 6H20','M4 12H20','M4 18H20']);T['back']=(0,0,['M5 3H19V21H5z','M12 7.500L15.500 12L12 16.500L8.500 12z'])
T['mix']=(0,0,['M3 7H7C11 7 13 17 17 17H21','M18 14L21 17L18 20','M3 17H7C8.500 17 9.700 15.600 10.700 14','M13.300 10C14.300 8.400 15.500 7 17 7H21','M18 4L21 7L18 10']);F['tile']=('',['M5 2.500H19V21.500H5z','M8 5.500H16V18.500H8z']);F['star']=('',['M12 2L15 8.800L22.300 9.500L16.800 14.400L18.400 21.600L12 17.800L5.600 21.600L7.200 14.400L1.700 9.500L9 8.800z'])
F['fw']=('',['M10.800 1H13.200V8H10.800z','M10.800 16H13.200V23H10.800z','M1 10.800H8V13.200H1z','M16 10.800H23V13.200H16z','M4.900 3.200L9.900 8.200L8.200 9.900L3.200 4.900z','M19.100 3.200L20.800 4.900L15.800 9.900L14.100 8.200z','M3.200 19.100L8.200 14.100L9.900 15.800L4.900 20.800z','M15.800 14.100L20.800 19.100L19.100 20.800L14.100 15.800z']);T['swap']=(0,0,['M4 8H17C19 8 20.500 9.500 20.500 11','M7.500 4L4 8L7.500 12','M20 16H7C5 16 3.500 14.500 3.500 13','M16.500 12L20 16L16.500 20'])
n_='#3a1c12';CO={k:n_ for k in('gear','trophy','card','list','x','undo','bulb','mix','menu','fw','swap','tile','lock','home','pause','up')};CO.update(coin2='#c98a1e',check='#1f7a3a',star='#e0a020',play='#ffffff')
for k,c in CO.items():
    Z=96;S=4;m=Image.new('L',(Z*S,Z*S));d=ImageDraw.Draw(m);f=lambda p:[((8+x/24*80)*S,(8+y/24*80)*S) for x,y in p]
    if k in F:
        P=[]
        for q in(F[k][1] if isinstance(F[k][1],list) else [F[k][1]]):P+=[p for p,_ in samp(q)] if isinstance(q,str) else [q]
        P=[p for p in P if len(p)>2];A=lambda p:abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1])))
        ins=lambda p,q:min(x for x,_ in q)<min(x for x,_ in p)+.01 and max(x for x,_ in q)>max(x for x,_ in p)-.01 and min(y for _,y in q)<min(y for _,y in p)+.01 and max(y for _,y in q)>max(y for _,y in p)-.01
        for p in sorted(P,key=A,reverse=True):
            dep=sum(1 for q in P if q is not p and A(q)>A(p) and ins(p,q));d.polygon(f(p),fill=0 if dep%2 else 255)
    else:
        for q in T[k][2]:
            for p,cy in samp(q):
                z=f(p);z=z+[z[0]] if cy else z;d.line(z,fill=255,width=int(2.2/24*80*S),joint='curve')
                for x,y in z:r=1.1/24*80*S;d.ellipse((x-r,y-r,x+r,y+r),fill=255)
    m=m.resize((Z,Z),1);i=Image.new('RGBA',(Z,Z),tuple(int(c[j:j+2],16) for j in(1,3,5))+(0,));i.putalpha(m);i.save(O+f'i-{k}.webp',quality=92)
