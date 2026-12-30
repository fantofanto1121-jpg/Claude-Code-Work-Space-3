# 線だけの平たい記号。ほかのゲームの立体的な絵とは別にそろえる
import math,os
from PIL import Image,ImageDraw
from svgelements import Path
src=open('/home/claude/ui/kit.py').read();ns=dict(math=math,Path=Path);exec(src[src.index('cog=lambda'):src.index('def icons()')],ns);F,T,samp=dict(ns['F']),ns['T'],ns['samp'];ci=ns['circ']
O='/home/claude/fjord/ne/ui/'
F['lamp']=('',['M9 2h6v2H9z','M7 6h10v3H7z','M8 10.5h8v7H8z','M6.5 19h11v3h-11z']);F['pick']=('',['M2 9C7 2 17 2 22 9l-2 .8C16.500 6 7.500 6 4 9.800z','M10.800 8h2.400v14h-2.400z'])
T['undo']=(0,0,['M8.500 4.500L3.500 9.500L8.500 14.500','M3.800 9.500H14.500C18 9.500 20.500 12 20.500 15C20.500 18 18 20 15 20H9']);T['bulb']=(0,0,['M9 17C9 14 6 13 6 9C6 5.500 8.800 3 12 3C15.200 3 18 5.500 18 9C18 13 15 14 15 17z','M9.500 20.500H14.500']);T['plus']=(0,0,['M12 4V20','M4 12H20']);T['menu']=(0,0,['M4 6H20','M4 12H20','M4 18H20']);T['back']=(0,0,['M5 3H19V21H5z','M12 7.500L15.500 12L12 16.500L8.500 12z'])
T['mix']=(0,0,['M3 7H7C11 7 13 17 17 17H21','M18 14L21 17L18 20','M3 17H7C8.500 17 9.700 15.600 10.700 14','M13.300 10C14.300 8.400 15.500 7 17 7H21','M18 4L21 7L18 10']);F['tile']=('',['M5 2.500H19V21.500H5z','M8 5.500H16V18.500H8z']);F['star']=('',['M12 2L15 8.800L22.300 9.500L16.800 14.400L18.400 21.600L12 17.800L5.600 21.600L7.200 14.400L1.700 9.500L9 8.800z'])
F['lamp']=('',['M12 1.500C15 5.500 18 8 18 12.500C18 16 15.400 18.300 12 18.300C8.600 18.300 6 16 6 12.500C6 10 7.400 8.600 8.600 7C9 8.600 9.600 9.400 10.500 9.800C10.300 6.600 10.800 4 12 1.500z','M7 20H17V22.500H7z']);T['rain']=(0,0,['M5 3L10 13','M10 13L6.500 11.800','M10 13L10.800 9.400','M13 2L18 12','M18 12L14.500 10.800','M18 12L18.800 8.400','M8 14L12 22','M12 22L8.800 20.800','M12 22L12.800 18.600']);T['snow']=(0,0,['M12 2V22','M3.340 7L20.660 17','M3.340 17L20.660 7','M9.500 3.500L12 6L14.500 3.500','M9.500 20.500L12 18L14.500 20.500']);F['anvil']=('',['M1.500 7H8V5.500H22V9C18.500 9 16.500 10.500 16 13H17.500V15H15C15 17 16 18 18 18.500V20.500H7V18.500C9 18 10 17 10 15H8.500V13H9.500C8.500 10.500 5 10.500 1.500 7z'])
B=dict(bal=['M3 12H21','M6 4C13 5 13 19 6 20','M17 8.500L21 12L17 15.500'],cat=['M3 20H21','M6 20L12 9L18 20','M5 6L16 12'],fire=['M12 3C16 8 18 10 18 14C18 18 15 20.500 12 20.500C9 20.500 6 18 6 14C6 11 8 10 9 7C10 9 11 9.500 12 10C11.500 7 11.500 5 12 3z'],rune=['M8 3V21','M8 5L16 10','M8 11L16 16'],mjol=['M4 5H20V12H4z','M12 12V21'],gold=['M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3z','M9 12H15'],life=['M4 21V10L12 4L20 10V21z','M12 21V15'],spell=['M5 21V9','M5 9L12 3L19 9','M19 9V21','M12 3V21'])
for k,v in B.items():T['u-'+k]=(0,0,v)
n_='#2a2320';CO={k:n_ for k in('gear','trophy','card','list','x','undo','bulb','mix','menu','lamp','anvil','rain','snow','u-bal','u-cat','u-fire','u-rune','u-mjol','u-gold','u-life','u-spell','tile','lock','home','pause','up')};CO.update(coin2='#b8861e',lamp='#c8501a',check='#1f7a4a',star='#e0a020',play='#ffffff')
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
