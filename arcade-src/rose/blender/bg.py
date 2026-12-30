# 夜明けの大聖堂
import sys,os,glob;sys.path.insert(0,'/home/claude/b');sys.path.insert(0,'/home/claude/nile/b')
from bg import pb,bx,uvcube
from pro import *
from math import sin,cos,pi
O='/home/claude/rose/b/o/'
def arch(x,z0,w,h,y,d,m,r=.16):
    """とがり迫り持ち"""
    P=[(x-w/2,y,z0),(x-w/2,y,z0+h)];R=w*1.0
    for i in range(13):a=pi-i/12*pi/3;P.append((x+w/2+cos(a)*R,y,z0+h+sin(a)*R))
    Q=[(2*x-p[0],p[1],p[2]) for p in P[:-1]][::-1];tube(P+Q,r,m)
def clustered(x,y,H,m,r=.34):
    cyl((x,y,H/2),r,H,m,.0,v=24)
    for k in range(8):a=k*pi/4;cyl((x+cos(a)*r*1.05,y+sin(a)*r*1.05,H/2),r*.32,H,m,.0,v=12)
    for z,s in((.12,1.9),(.34,1.65),(H-.1,1.9),(H-.32,1.65)):cyl((x,y,z),r*s,.22,m,.05,v=24)
def candle(x,y,s=1):
    g=mat('#b8863a',.3,metal=1);lathe([(0,0),(.26,0),(.28,.04),(.10,.12),(.05,.3),(.07,.7),(.045,1.1),(.09,1.18),(.20,1.24),(.20,1.27),(0,1.27)],g,(x,y,0));w=mat('#f4ead0',.6,emit=.25);
    for dx,h in((0,.55),(-.13,.38),(.13,.42)):cyl((x+dx,y,1.27+h/2),.05,h,w,.01,v=14);ball((x+dx,y,1.27+h+.07),(.026,.026,.07),mat('#ffd070',.5,emit=9),seg=12)
    l=D.lights.new('f','POINT');l.energy=34*s;l.color=(1,.62,.28);l.shadow_soft_size=.12;o=D.objects.new('f',l);o.location=(x,y-.1,2.0);bpy.context.collection.objects.link(o)
def scene(k):
    P=k=='p';F_='f' in sys.argv[1];s=base(76 if F_ else 20,.75,'Medium High Contrast');world('#4a5a90','#2a221c',.55)
    git='stone4/stone_block_wall';wall=pb(git,'',(1.0,1.0,1),'#cfc4b4',.95);st=pb('stone/granite_tile','',(1.3,1.3,1),'#c8bca8',.9);fl=pb('stone/granite_tile','',(1.6,1.6,1),'#8a7a6a',.35)
    W,H=(6.2,13) if P else (15,8.2);bx((0,4.4,H/2+2),(W+12,.5,H+8),wall,.28,0);bx((0,0,-.1),(26,20,.2),fl,.3,0)
    x=3.0 if P else 4.35
    for q in(-1,1):clustered(q*x,3.4,H*.62,st,.36);
    if not P:
        for q in(-1,1):
            clustered(q*8.2,3.3,H*.62,st,.36);arch(q*6.28,.9,2.4,2.4,4.1,.3,st,.14);arch(q*6.28,.9,1.9,2.55,4.12,.3,st,.07)
            for i in range(5):
                for j in range(9):
                    X=q*6.28+(i-2)*.36;Z=1.25+j*.36
                    if abs(X-q*6.28)<.95-max(0,Z-3.4)*.62:box((X,4.12,Z),(.33,.05,.33),mat(['#e02030','#1a5ce0','#e8b020','#18a050','#7a2ad8'][(i*2+j*3)%5],.2,emit=.9),.02)
    arch(0,H*.62,x*2,.0,3.4,.4,st,.26);arch(0,H*.62,x*2-.7,.0,3.5,.4,st,.12)
    # 上の丸窓
    cz=H*.62+x*(1.0 if P else .78);R=(1.55 if P else 1.35);cols=['#ff2a3a','#2a6cff','#ffc030','#20b860','#9a3aff','#ff8a20']
    ring((0,3.95,cz),R*1.06,.13,st,(pi/2,0,0));ring((0,3.95,cz),R*.40,.06,st,(pi/2,0,0))
    for i in range(12):
        a=i*pi/6;tube([(cos(a)*R*.40,3.95,cz+sin(a)*R*.40),(cos(a)*R,3.95,cz+sin(a)*R)],.045,st);b=a+pi/12
        q=extrude([(cos(b+t)*r,sin(b+t)*r) for r,t in((R*.42,-.20),(R*.42,.20),(R*.97,.23),(R*.97,-.23))],.04,mat(cols[i%6],.2,emit=1.15),(0,4.05,cz),.0,(pi/2,0,0));ring((cos(b)*R*.76,3.97,cz+sin(b)*R*.76),R*.13,.03,st,(pi/2,0,0));cyl((cos(b)*R*.76,4.0,cz+sin(b)*R*.76),R*.12,.05,mat('#fff0c0',.2,emit=1.3),.0,(pi/2,0,0),v=20)
    cyl((0,4.03,cz),R*.38,.05,mat('#ffd860',.2,emit=1.3),.0,(pi/2,0,0));[tube([(0,3.96,cz),(cos(a)*R*.38,3.96,cz+sin(a)*R*.38)],.03,st) for a in[i*pi/4 for i in range(8)]]
    # 祭壇の段と燭台
    for i in range(3):bx((0,3.6-i*.5+.3,.10+.20*(2-i)-.0),(W*.9 if P else 7.4,.9,.20*(3-i)),st,.3,.03)
    for q in(-1,1):
        candle(q*(1.75 if P else 3.4),1.0);candle(q*(2.45 if P else 4.6),2.0,.7);
        if not P:candle(q*6.4,1.5);candle(q*7.4,2.4,.7)
    # 色のさしこむ光
    for c,q,e in(('#ff5a50',-1.4,1),('#ffd070',0,1.3),('#5a8aff',1.4,1)):spot((q*3.0-3,-7,13),(q*1.5,4,H*.30+q*.5),16000*e,.17,c,.5,.25)
    spot((-7,-9,14),(1.0,4,H*.42),24000,.46,'#ffe6c0',.5,.4);area((5,-9,6),(0,2,3),900,6,'#9aa8e0');fog((0,-1,6),(24,10,13),.007,'#ffe8d0')
    if P:cam((0,-15,5.4),(0,3,6.05),36*18.4/14.0)
    else:cam((0,-15,3.7),(0,3,4.6),36*18.4/10.2)
    w_,h_=(1000,2000) if P else(1800,832);k_=1 if F_ else .42;shot(O+f'bg{k}{"f" if F_ else "t"}.png',int(w_*k_),int(h_*k_),False)
if __name__=='__main__':
    for k in sys.argv[2]:scene(k)
