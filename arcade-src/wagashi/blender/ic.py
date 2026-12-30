# 線だけの平たい記号。ほかのゲームの立体的な絵とは別にそろえる
import math,os
from PIL import Image,ImageDraw
from svgelements import Path
src=open('/home/claude/ui/kit.py').read();ns=dict(math=math,Path=Path);exec(src[src.index('cog=lambda'):src.index('def icons()')],ns);F,T,samp=dict(ns['F']),ns['T'],ns['samp'];ci=ns['circ']
O='/home/claude/wagashi/ne/ui/'
F['lamp']=('',['M9 2h6v2H9z','M7 6h10v3H7z','M8 10.5h8v7H8z','M6.5 19h11v3h-11z']);F['pick']=('',['M2 9C7 2 17 2 22 9l-2 .8C16.500 6 7.500 6 4 9.800z','M10.800 8h2.400v14h-2.400z'])
T['undo']=(0,0,['M8.500 4.500L3.500 9.500L8.500 14.500','M3.800 9.500H14.500C18 9.500 20.500 12 20.500 15C20.500 18 18 20 15 20H9']);T['bulb']=(0,0,['M9 17C9 14 6 13 6 9C6 5.500 8.800 3 12 3C15.200 3 18 5.500 18 9C18 13 15 14 15 17z','M9.500 20.500H14.500']);T['plus']=(0,0,['M12 4V20','M4 12H20']);T['menu']=(0,0,['M4 6H20','M4 12H20','M4 18H20']);T['back']=(0,0,['M5 3H19V21H5z','M12 7.500L15.500 12L12 16.500L8.500 12z'])
T['mix']=(0,0,['M3 7H7C11 7 13 17 17 17H21','M18 14L21 17L18 20','M3 17H7C8.500 17 9.700 15.600 10.700 14','M13.300 10C14.300 8.400 15.500 7 17 7H21','M18 4L21 7L18 10']);F['tile']=('',['M5 2.500H19V21.500H5z','M8 5.500H16V18.500H8z']);F['star']=('',['M12 2L15 8.800L22.300 9.500L16.800 14.400L18.400 21.600L12 17.800L5.600 21.600L7.200 14.400L1.700 9.500L9 8.800z'])
F['pin']=('',['M12 1.500C14.200 1.500 15 3.300 14.600 5.400C14.300 7 13.700 7.800 14.100 9.600C14.600 11.800 16.200 13.200 16.200 16C16.200 18.800 15 21 14.200 22.500H9.800C9 21 7.800 18.800 7.800 16C7.800 13.200 9.400 11.800 9.900 9.600C10.300 7.800 9.700 7 9.400 5.400C9 3.300 9.800 1.500 12 1.500z']);F['ball']=('',['M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2z','M10 6A1.500 1.500 0 1 0 10 9A1.500 1.500 0 1 0 10 6z','M14.500 5.200A1.500 1.500 0 1 0 14.500 8.200A1.500 1.500 0 1 0 14.500 5.200z','M13.500 10A1.600 1.600 0 1 0 13.500 13.200A1.600 1.600 0 1 0 13.500 10z']);T['tgt']=(0,0,['M12 4L20 12L12 20L4 12z','M12 9.500V14.500','M9.500 12H14.500'])
F['truck']=('',['M1.500 6H13V17H1.500z','M14 9H18.500L22.500 13V17H14z','M15.800 10.600V13.200H20L17.800 10.600z','M6 15A3 3 0 1 0 6 21A3 3 0 1 0 6 15z','M17.500 15A3 3 0 1 0 17.500 21A3 3 0 1 0 17.500 15z']);F['box']=('',['M3 7.500L12 3L21 7.500V17L12 21.500L3 17z']);T['wrench']=(0,0,['M20 6.500A5 5 0 0 1 13.500 12.500L6.500 20A2 2 0 0 1 4 17.500L11.500 10.500A5 5 0 0 1 17.500 4L14.800 7L17 9.200z']);F['fuel']=('',['M4 3H14V21H4z','M6.200 5.500V10H11.800V5.500z','M15 8L18 11V17.500H19.500V9L16.800 6L18 4.800L21.500 8.500V19.500H16V13H15z']);T['left']=(0,0,['M15 4L7 12L15 20']);T['right']=(0,0,['M9 4L17 12L9 20'])
F['gas']=('',['M8 2H17L18.500 20H6.500z','M9.500 5.500H15.700V7.300H9.500z','M9.300 9.800H15.900V11.600H9.300z','M9.100 14.100H16.100V15.900H9.100z']);F['brk']=('',['M2.500 6H21.500V18H2.500z','M5.500 8.500H18.500V10.200H5.500z','M5.500 13.500H18.500V15.200H5.500z'])
T['boxw']=(0,0,['M3 9H21V20H3z','M2 5H22V9H2z','M9 13H15']);T['pick']=(0,0,['M8 3L11.500 15','M16 3L12.500 15','M12 17A2.500 2.500 0 1 0 12 22A2.500 2.500 0 1 0 12 17z']);T['shake']=(0,0,['M8 6H16V18H8z','M4.500 8V16','M19.500 8V16','M1.500 10.500V13.500','M22.500 10.500V13.500']);T['swap']=(0,0,['M4 8H19','M15.500 4.500L19 8L15.500 11.500','M20 16H5','M8.500 12.500L5 16L8.500 19.500'])
n_='#4a2c1a';CO={k:n_ for k in('gear','trophy','card','list','x','menu','lock','home','pause','boxw','pick','shake','swap','up')};CO.update(coin2='#c98a1e',check='#2f7a4a',play='#ffffff')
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
