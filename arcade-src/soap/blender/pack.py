from PIL import Image,ImageEnhance as E,ImageDraw,ImageFilter as F
import numpy as np,math
O='/home/claude/soap/b/o/';T='/home/claude/soap/pub/t/'
def g(i,b,c):
    a=i.getchannel('A');q=E.Color(E.Brightness(i.convert('RGB')).enhance(b)).enhance(c);q.putalpha(a);return q
for i in range(8):g(Image.open(O+f's{i}.png').convert('RGBA'),1.05,1.45 if i<6 else 1.2).save(T+f's{i}.webp',quality=92,method=6)
for n in('cell','lock','lid'):g(Image.open(O+n+'.png').convert('RGBA'),1.12,1.1).save(T+n+'.webp',quality=90,method=6)
for i,(b,c) in enumerate(((1.02,1.25),(.9,1.05),(1.0,1.0),(1.15,1.1))):
    r=Image.open(O+f'bg{i}.png').convert('RGB');l=np.asarray(r.convert('L').filter(F.GaussianBlur(6)),float);m=float(np.percentile(l,96));k=np.minimum(1,m/np.maximum(l,1));r=Image.fromarray(np.clip(np.asarray(r,float)*k[...,None],0,255).astype('uint8'));E.Color(E.Brightness(r).enhance(b)).enhance(c).save(T+f'bg{i}.webp',quality=84,method=6)
P=lambda r,s,cy=0:[(s/2+r*math.cos(math.pi/6+i*math.pi/3),s/2+cy+r*math.sin(math.pi/6+i*math.pi/3)*.809) for i in range(6)]
s=256;m=Image.new('L',(s,s),0);ImageDraw.Draw(m).polygon(P(82,s),fill=255);m=m.filter(F.GaussianBlur(13)).resize((s,s));q=Image.new('RGBA',(s,s),(8,34,46,0));q.putalpha(m.point(lambda v:int(v*.75)));q.save(T+'sh.webp',quality=90)
s=624;q=Image.new('RGBA',(s,s),(0,0,0,0));d=ImageDraw.Draw(q);d.polygon(P(212,s),fill=(70,210,215,120));h=P(224,s);d.line(h+h[:2],fill=(255,255,255,255),width=16,joint='curve');q.resize((312,312),1).save(T+'hi.webp',quality=92)
# 石けんの泡: ふちが虹色の薄い膜
s=160;y,x=np.mgrid[0:s,0:s];X=(x-s/2+.5)/(s/2-3);Y=(y-s/2+.5)/(s/2-3);r=np.hypot(X,Y);a=np.arctan2(Y,X);rim=np.clip(r,0,1)**5;H=.52+.22*np.sin(a*1.5+r*4);col=np.stack([.78+.22*np.cos(6.28*(H+o)) for o in(0,.33,.62)],-1);al=np.clip((1-r)*30,0,1)*(.16+.62*rim);hl=np.exp(-(((X+.42)/.16)**2+((Y+.48)/.11)**2))+.5*np.exp(-(((X-.45)/.09)**2+((Y-.5)/.07)**2));A=np.clip(al+hl*.95,0,1)*(r<1.02);C=np.clip(col*(1-hl[...,None])+hl[...,None],0,1);C=C*.55+.45;C=C*rim[...,None]**.5+1.0*(1-rim[...,None]**.5);C=np.clip(C,0,1)
Image.fromarray((np.dstack([C,A])*255).astype('uint8'),'RGBA').save(T+'bu.webp',quality=92)
