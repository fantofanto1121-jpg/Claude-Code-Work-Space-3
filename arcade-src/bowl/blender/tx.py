# 床板、壁の絵、ボールの模様
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance as E
import numpy as np,math,random,glob
O='/home/claude/bowl/pub/t/';r=np.random.default_rng(3)
def nz(w,h,sx,sy,o=5):
    a=np.zeros((h,w));
    for i in range(o):
        gx,gy=max(2,int(sx*2**i)),max(2,int(sy*2**i));g=r.random((gy,gx));g=np.pad(g,((0,1),(0,1)),'wrap');a+=np.asarray(Image.fromarray((g*255).astype('uint8')).resize((w+w//gx,h+h//gy),3)).astype(float)[:h,:w]/255/2**i
    return(a-a.min())/(a.max()-a.min())
def boards(w,h,n,base,var,dark):
    im=np.zeros((h,w,3));bw=w/n
    for i in range(n):
        x0,x1=int(i*bw),int((i+1)*bw);t=r.random();g=nz(x1-x0,h,1.6,26,5);f=nz(x1-x0,h,3,120,3);c=np.array(base)*(1+var*(t-.5));L=.84+.26*g+.10*(f-.5);im[:,x0:x1]=c*L[...,None];
        for _ in range(3):y=r.integers(0,h);im[y:y+2,x0:x1]*=.72
        im[:,x0:x0+1]*=dark
    return np.clip(im,0,255).astype('uint8')
# レーン: 横39枚。縦は 18.29+2.0m。手前が下
W,H=780,4096;a=Image.fromarray(boards(W,H,39,(222,176,112),.20,.62));P=ImageDraw.Draw(a);PX=W/1.054;PZ=H/20.29;z=lambda m:H-(m)*PZ
def tri(cx,m,s):P.polygon([(cx-s*PX*.5,z(m)),(cx+s*PX*.5,z(m)),(cx,z(m+.15))],fill=(92,42,22))
for k in range(-3,4):tri(W/2+k*5*W/39,4.57-abs(k)*.0+(3-abs(k))*.16,.036)
for k in(-8,-7,-6,-5,-4,4,5,6,7,8):P.ellipse((W/2+k*W/39*2-7,z(2.1)-7*PZ/PX,W/2+k*W/39*2+7,z(2.1)+7*PZ/PX),fill=(92,42,22))
a.save(O+'lane.webp',quality=88)
b=Image.fromarray(boards(1536,1024,60,(196,140,84),.22,.6));b.save(O+'appr.webp',quality=84)
# ピン: 白に赤い帯
p=Image.new('RGB',(64,512),(250,248,242));d=ImageDraw.Draw(p)
for y in(.655,.71):d.rectangle((0,512*(1-y)-9,64,512*(1-y)+3),fill=(196,28,30))
p.filter(ImageFilter.GaussianBlur(.6)).save(O+'pin.webp',quality=92)
# 壁の絵: 50年代の飾り
F='/home/claude/dl/npm/node_modules/@fontsource/';
from fontTools.ttLib import TTFont
def ft(n,w=400):
    t=TTFont(f'{F}{n}/files/{n}-latin-{w}-normal.woff2');t.flavor=None;p=f'/tmp/{n}.ttf';t.save(p);return p
S=2;W,H=2048*S,560*S;m=Image.new('RGB',(W,H),'#1f6f70');d=ImageDraw.Draw(m);R=random.Random(12);C=['#f2e4c4','#e8742c','#f0b43c','#c23a28','#174e52','#8ac4b4']
def boom(cx,cy,s,a,c):
    q=[]
    for t in np.linspace(0,1,40):x=-1+2*t;y=.55*(1-x*x)-.2;q.append((x,y))
    for t in np.linspace(1,0,40):x=(-1+2*t)*.82;y=.16*(1-x*x)-.30+.10*abs(x);q.append((x,y))
    ca,sa=math.cos(a),math.sin(a);d.polygon([(cx+(x*ca-y*sa)*s,cy+(x*sa+y*ca)*s) for x,y in q],fill=c)
def burst(cx,cy,s,c,n=8):
    for i in range(n):a=i*math.pi/n*2;l=s*(1 if i%2==0 else .62);w=s*.05;d.polygon([(cx+math.cos(a)*l,cy+math.sin(a)*l),(cx-math.sin(a)*w,cy+math.cos(a)*w),(cx+math.sin(a)*w,cy-math.cos(a)*w)],fill=c)
    d.ellipse((cx-s*.12,cy-s*.12,cx+s*.12,cy+s*.12),fill=c)
for i in range(16):
    x=(i+.5)/16*W;d.polygon([(x-W/32,0),(x+W/32,0),(W/2+(x-W/2)*.86+W/40,H),(W/2+(x-W/2)*.86-W/40,H)],fill=['#1f6f70','#23797a'][i%2])
for i in range(9):boom(R.uniform(0,W),R.uniform(H*.1,H*.9),R.uniform(90,190)*S,R.uniform(0,6),C[R.choice([1,2,4,5,3])])
for i in range(13):
    x=R.uniform(0,W)
    if abs(x-W/2)<W*.24:continue
    burst(x,R.uniform(H*.12,H*.88),R.uniform(40,95)*S,C[R.choice([0,2,1])],8)
d.ellipse((W/2-620*S,H/2-215*S,W/2+620*S,H/2+215*S),fill='#174e52');d.ellipse((W/2-604*S,H/2-201*S,W/2+604*S,H/2+201*S),fill='#f2e4c4');d.ellipse((W/2-588*S,H/2-187*S,W/2+588*S,H/2+187*S),fill='#c23a28')
f=ImageFont.truetype(ft('lobster'),236*S);t='Maple Lanes';bb=f.getbbox(t);x,y=W/2-(bb[0]+bb[2])/2,H/2-(bb[1]+bb[3])/2;d.text((x+9*S,y+9*S),t,font=f,fill='#6e1810');d.text((x,y),t,font=f,fill='#fff2d0')
m=m.resize((2048,560),1);g=nz(2048,560,60,16,4);q=np.asarray(m).astype(float)*(.93+.12*g[...,None]);Image.fromarray(np.clip(q,0,255).astype('uint8')).save(O+'mural.webp',quality=88)
# ボール
def ball(n,cs,kind):
    w,h=1024,512;y,x=np.mgrid[0:h,0:w];th=x/w*2*np.pi;ph=(y/h)*np.pi;X,Y,Z=np.sin(ph)*np.cos(th),np.cos(ph),np.sin(ph)*np.sin(th);v=np.zeros((h,w));rr=np.random.default_rng(n+20)
    def wave(o,s):
        q=np.zeros((h,w));
        for i in range(o):k=rr.normal(size=3)*s*1.75**i;q+=np.sin(X*k[0]+Y*k[1]+Z*k[2]+rr.uniform(0,6.3)+q*1.2)/1.6**i
        return q
    v=wave(7,2.0);v2=wave(6,3.4);v=(v-v.min())/(v.max()-v.min());v2=(v2-v2.min())/(v2.max()-v2.min());c=np.array([[int(k[i:i+2],16) for i in(1,3,5)] for k in cs],float)
    if kind=='marble':t=np.abs(np.sin(v*9+v2*3));im=c[0]*(1-t[...,None])+c[1]*t[...,None];e=np.clip((np.abs(np.sin(v*14+v2*6))-.94)*16,0,1)[...,None];im=im*(1-e)+c[2]*e
    elif kind=='speck':
        im=np.ones((h,w,3))*c[0];gx,gy=nz(w,h,24,12,3),nz(w,h,24,12,3)
        for i in range(420):
            q=rr.normal(size=3);q/=np.linalg.norm(q);s=rr.uniform(.035,.085);D=(X-q[0])**2+(Y-q[1])**2+(Z-q[2])**2+(gx-.5)*.006;im[D<s*s]=c[1+i%2]*rr.uniform(.9,1.08)
        im=np.asarray(Image.fromarray(np.clip(im,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8))).astype(float)
    elif kind=='wood':t=(np.sin((np.hypot(X*1.3,Z)+v*.10)*46)*.5+.5)[...,None];im=c[0]*(1-t)+c[1]*t;im*=(.86+.2*v2)[...,None]
    elif kind=='solid':im=c[0]*(.92+.16*v)[...,None]
    elif kind=='stone':t=v2[...,None];im=c[0]*(1-t)+c[1]*t;e=np.clip((np.abs(np.sin(v*7+v2*9))-.965)*28,0,1)[...,None];im=im*(1-e)+c[2]*e
    # 指の穴
    for a,b,s in((.0,.30,.105),(.62,.30,.105),(.31,.66,.13)):
        a+=1.2;b=.9+b;D=(X-np.sin(b)*np.cos(a))**2+(Y-np.cos(b))**2+(Z-np.sin(b)*np.sin(a))**2;k=np.clip((s*s-D)/(s*s)*5,0,1)[...,None];im=im*(1-k)+np.array([10,9,9])*k
    Image.fromarray(np.clip(im,0,255).astype('uint8')).save(O+f'b{n}.webp',quality=88)
for i,(c,k) in enumerate(((['#a81c22','#5a0c12','#f0c0a0'],'marble'),(['#f0e6d0','#2a8a8c','#e8742c'],'speck'),(['#12306a','#3f86d0','#e8f0ff'],'marble'),(['#8a4a20','#c98a48','#000000'],'wood'),(['#10603a','#5ab878','#f0e0a0'],'marble'),(['#141416','#141416','#141416'],'solid'),(['#f2ede4','#cfc6ba','#a8843c'],'stone'),(['#5a1a78','#d060b8','#ffd8a0'],'marble'))):ball(i,c,k)
# 天井の板、横の壁
Image.fromarray(boards(1024,1024,16,(120,74,44),.35,.45)).save(O+'ceil.webp',quality=82)
o=Image.new('RGB',(1500,900));o.paste(Image.open(O+'mural.webp').resize((1024,280)),(0,0));o.paste(Image.open(O+'lane.webp').resize((156,820)),(1040,0));o.paste(Image.open(O+'appr.webp').resize((290,200)),(1200,0));[o.paste(Image.open(O+f'b{i}.webp').resize((250,125)),(255*(i%4),290+130*(i//4))) for i in range(8)];o.save('/home/claude/shots/m.png')
