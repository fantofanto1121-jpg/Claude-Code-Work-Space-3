# 線だけの平たい記号。ほかのゲームの立体的な絵とは別にそろえる
import math,os
from PIL import Image,ImageDraw
from svgelements import Path
src=open('/home/claude/ui/kit.py').read();ns=dict(math=math,Path=Path);exec(src[src.index('cog=lambda'):src.index('def icons()')],ns);F,T,samp=dict(ns['F']),ns['T'],ns['samp'];ci=ns['circ']
O='/home/claude/bowl/ne/ui/'
F['lamp']=('',['M9 2h6v2H9z','M7 6h10v3H7z','M8 10.5h8v7H8z','M6.5 19h11v3h-11z']);F['pick']=('',['M2 9C7 2 17 2 22 9l-2 .8C16.500 6 7.500 6 4 9.800z','M10.800 8h2.400v14h-2.400z'])
T['undo']=(0,0,['M8.500 4.500L3.500 9.500L8.500 14.500','M3.800 9.500H14.500C18 9.500 20.500 12 20.500 15C20.500 18 18 20 15 20H9']);T['bulb']=(0,0,['M9 17C9 14 6 13 6 9C6 5.500 8.800 3 12 3C15.200 3 18 5.500 18 9C18 13 15 14 15 17z','M9.500 20.500H14.500']);T['plus']=(0,0,['M12 4V20','M4 12H20']);T['menu']=(0,0,['M4 6H20','M4 12H20','M4 18H20']);T['back']=(0,0,['M5 3H19V21H5z','M12 7.500L15.500 12L12 16.500L8.500 12z'])
T['mix']=(0,0,['M3 7H7C11 7 13 17 17 17H21','M18 14L21 17L18 20','M3 17H7C8.500 17 9.700 15.600 10.700 14','M13.300 10C14.300 8.400 15.500 7 17 7H21','M18 4L21 7L18 10']);F['tile']=('',['M5 2.500H19V21.500H5z','M8 5.500H16V18.500H8z']);F['star']=('',['M12 2L15 8.800L22.300 9.500L16.800 14.400L18.400 21.600L12 17.800L5.600 21.600L7.200 14.400L1.700 9.500L9 8.800z'])
F['pin']=('',['M12 1.500C14.200 1.500 15 3.300 14.600 5.400C14.300 7 13.700 7.800 14.100 9.600C14.600 11.800 16.200 13.200 16.200 16C16.200 18.800 15 21 14.200 22.500H9.800C9 21 7.800 18.800 7.800 16C7.800 13.200 9.400 11.800 9.900 9.600C10.300 7.800 9.700 7 9.400 5.400C9 3.300 9.800 1.500 12 1.500z']);F['ball']=('',['M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2z','M10 6A1.500 1.500 0 1 0 10 9A1.500 1.500 0 1 0 10 6z','M14.500 5.200A1.500 1.500 0 1 0 14.500 8.200A1.500 1.500 0 1 0 14.500 5.200z','M13.500 10A1.600 1.600 0 1 0 13.500 13.200A1.600 1.600 0 1 0 13.500 10z']);T['tgt']=(0,0,['M12 4L20 12L12 20L4 12z','M12 9.500V14.500','M9.500 12H14.500'])
n_='#3a2016';CO={k:n_ for k in('gear','trophy','card','list','x','undo','bulb','mix','menu','pin','ball','tgt','tile','lock','home','pause','up')};CO.update(coin2='#c98a1e',check='#1f7a4a',star='#e0a020',play='#ffffff')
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
