# 絵をまとめて webp に
from PIL import Image,ImageFilter,ImageEnhance as E
import numpy as np,os,sys
sys.path.insert(0,'/home/claude/peak/b');O='/home/claude/peak/b/o/';T='/home/claude/peak/pub/t/';os.makedirs(T,exist_ok=True);op=lambda n:Image.open(O+n+'.png').convert('RGBA');sv=lambda im,n,q=86:im.save(T+n+'.webp',quality=q,method=6)
rs=lambda im,k:im.resize((round(im.width*k),round(im.height*k)),1)
def fade(im,a,b):
    A=np.array(im).astype(float);h=im.height;y=np.arange(h)/h;A[...,3]*=np.clip((b-y)/(b-a),0,1)[:,None];return Image.fromarray(A.astype('uint8'),'RGBA')
def per(n,sc,seed,o=6):
    """つながる雑音"""
    R=np.random.default_rng(seed);z=np.zeros(n);
    for i in range(o):
        k=2**i;g=R.standard_normal((sc[0]*k,sc[1]*k));yy=np.arange(n[0])/n[0]*sc[0]*k;xx=np.arange(n[1])/n[1]*sc[1]*k;y0=yy.astype(int);x0=xx.astype(int);fy=yy-y0;fx=xx-x0;fy=fy*fy*(3-2*fy);fx=fx*fx*(3-2*fx);G=lambda a,b:g[np.ix_(a%g.shape[0],b%g.shape[1])];z+=((G(y0,x0)*(1-fx)+G(y0,x0+1)*fx)*(1-fy[:,None])+(G(y0+1,x0)*(1-fx)+G(y0+1,x0+1)*fx)*fy[:,None])/k**.95
    return z
def cloud():
    h,w=420,1800;z=per((h,w),(3,7),4,7);y=np.linspace(0,1,h)[:,None];env=np.clip(y/.25,0,1)*np.clip((1-y)/.35,0,1);d=np.clip((z*.55+.12)*env*1.5-.32,0,1);d=d**.8;lit=per((h,w),(3,7),4,7);sh=np.clip(1-(np.roll(d,-14,0)-d)*0-np.clip(np.roll(d,14,0),0,1)*.16,.78,1);A=np.zeros((h,w,4));A[...,0]=255*sh;A[...,1]=255*(sh*.5+.5)**1.2;A[...,2]=255*(sh*.35+.65);A[...,3]=np.clip(d*1.7,0,.92)*255;return Image.fromarray(A.astype('uint8'),'RGBA')
sv(cloud(),'cloud',80)
for k in range(6):
    for q in('a','b'):
        if os.path.exists(O+f'c{k}{q}.png'):sv(op(f'c{k}{q}'),f'c{k}{q}',88)
    if os.path.exists(O+f'w{k}.png'):sv(op(f'w{k}'),f'w{k}',88)
for n in('p0','p1','p2'):sv(op(n),n)
for n in('fuel','coin0','coin1'):
    m=op(n);m=E.Brightness(m).enhance(1.18 if n[0]=='c' else 1.05);sv(m,n,90)
from land import W_
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
for i in range(6):
    if not os.path.exists(O+f'strip{i}.png'):continue
    m=op(f'strip{i}')
    if i==5:a_=m.getchannel('A');m=E.Color(E.Brightness(m.convert('RGB')).enhance(1.9)).enhance(.72).convert('RGBA');m.putalpha(a_)
    sv(fade(m,.74,.97),f'strip{i}',84)
    # 土: 帯の下の色に合わせる
    a=np.array(m).astype(float);b=a[330:440,:,:3];mu=b.reshape(-1,3).mean(0);z=per((512,512),(4,4),i+3,7);z=(z-z.mean())/z.std();v=per((512,512),(9,3),i+9,4);v=(v-v.mean())/v.std();im=mu*(1+.10*z[...,None]+.05*v[...,None]);R=np.random.default_rng(i)
    P=Image.fromarray(np.clip(im,0,255).astype('uint8'));A=np.array(P).astype(float);yy,xx=np.mgrid[0:512,0:512]
    for q in range(26):
        cx,cy=R.integers(0,512,2);r=R.uniform(5,19);dx=(xx-cx+256)%512-256;dy=(yy-cy+256)%512-256;t=np.arctan2(dy,dx);rr=r*(1+.16*np.sin(3*t+q)+.10*np.sin(5*t+q*2));D=np.hypot(dx,dy*1.25);k=np.clip(rr-D,0,1);l=np.clip(.92-.42*(dy/rr)-.22*(dx/rr),.5,1.4);c=mu*(1.18 if q%3 else .85);s=np.clip(rr*1.25-np.hypot(dx-3,(dy-5)*1.25),0,6)/6*.35;A*=(1-s*(1-k))[...,None];A=A*(1-k[...,None])+c*l[...,None]*k[...,None]
    sv(Image.fromarray(np.clip(A,0,255).astype('uint8')),f'soil{i}',96)
    for n in(f'far{i}',f'mid{i}'):
        if os.path.exists(O+n+'.png'):q=op(n);sv(rs(q,2000/2600),n,84)
    for k in range(3):
        if os.path.exists(O+f'pr{i}{k}.png'):sv(op(f'pr{i}{k}'),f'pr{i}{k}',84)
    if os.path.exists(O+f'of{i}.png'):sv(op(f'of{i}'),f'of{i}',86)
print(sum(os.path.getsize(T+f) for f in os.listdir(T))//1024,'KB')
