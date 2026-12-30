from PIL import Image
import sys
from math import *
V={0:(4.6,2.6,.62,[(-.92,-.1,0,.40),(.98,-.1,0,.40)],(-1.42,.20,.23,3,5)),1:(3.4,2.6,.66,[(-.72,-.12,1,.33),(.80,-.12,1,.33)],(-1.12,.14,.21,2,4)),2:(4.2,2.8,.72,[(-.95,-.08,2,.46),(1.02,-.08,2,.46)],(-1.45,.34,.20,3,6)),3:(5.2,3.0,.78,[(-1.35,-.08,3,.44),(1.40,-.08,3,.44)],(-1.75,1.30,.23,5,8)),4:(4.0,3.0,.86,[(-1.02,0,4,.46),(1.12,0,4,.42)],(-1.36,.34,.22,2,4)),5:(5.0,3.0,.80,[(-1.38,-.05,5,.46),(-.36,-.05,5,.46),(1.38,-.05,5,.46)],(-1.86,.42,.23,4,7))}
PP=200
def car(i,sus=.18):
    w,h,cz,wh,b=V[i];W,H=int(w*PP),int((h+.5)*PP);im=Image.new('RGBA',(W,H));X=lambda x:int(W/2+x*PP);Y=lambda z:int(h*PP/2-(z-cz)*PP)
    im.alpha_composite(Image.open(f'o/c{i}a.png').convert('RGBA').resize((W,int(h*PP))),(0,0))
    for k in range(b[4]):
        p=Image.open(f'o/p{k%3}.png').convert('RGBA');r=b[2];s=int(r*2*1.24*PP);p=p.resize((s,s),1);x=b[0]+r+(k%b[3])*2*r+(k//b[3]%2)*r*.2;z=b[1]+r+(k//b[3])*2*r;im.alpha_composite(p,(X(x)-s//2,Y(z)-s//2))
    im.alpha_composite(Image.open(f'o/c{i}b.png').convert('RGBA').resize((W,int(h*PP))),(0,0))
    for x,z,n,r in wh:q=Image.open(f'o/w{n}.png').convert('RGBA');s=int(r*2.1*PP);q=q.resize((s,s),1);im.alpha_composite(q,(X(x)-s//2,Y(z-sus)-s//2))
    return im
if __name__=='__main__':
    o=Image.new('RGBA',(1900,1300),'#8fa8b8');x=y=0;mh=0
    for i in map(int,sys.argv[1:]):
        c=car(i);c=c.resize((int(c.width*.72),int(c.height*.72)),1) if len(sys.argv)>3 else c
        if x+c.width>1900:x=0;y+=mh;mh=0
        o.alpha_composite(c,(x,y));x+=c.width;mh=max(mh,c.height)
    for k,n in enumerate(('fuel','coin0','coin1','p0','p1','p2')):q=Image.open(f'o/{n}.png').convert('RGBA');o.alpha_composite(q,(1000+k*150,1100))
    o.convert('RGB').save('/home/claude/shots/a.png')
