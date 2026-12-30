# 継ぎ目のない星雲の絵を5枚描く
import numpy as np
from scipy.ndimage import map_coordinates,gaussian_filter
from PIL import Image
S=1536
def fbm(seed,beta,lo=1,hi=400):
    r=np.random.default_rng(seed);f=np.fft.fft2(r.standard_normal((S,S)));k=np.fft.fftfreq(S)*S;K=np.hypot(*np.meshgrid(k,k));K[0,0]=1;a=K**(-beta/2)*(K>=lo)*np.exp(-(K/hi)**2);a[0,0]=0;n=np.fft.ifft2(f*a).real;n=(n-n.mean())/n.std();return n
def warp(n,a,b,s):
    y,x=np.mgrid[0:S,0:S].astype(float);return map_coordinates(n,[y+a*s,x+b*s],order=1,mode='grid-wrap')
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));H=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])**2.2
def ramp(t,cs):
    t=np.clip(t,0,1)*(len(cs)-1);i=np.minimum(t.astype(int),len(cs)-2);f=(t-i)[...,None];c=np.array([H(c) for c in cs]);return c[i]*(1-f)+c[i+1]*f
ST=[('#060a16','#0f2440','#2a5a86','#8ab4cf',.34,1),('#07070b','#17181f','#3a3b45','#8d8a86',.22,2),('#0a0708','#2c1410','#8a3d1c','#f0b26a',.62,3),('#090511','#2a0f33','#8a2a56','#f2a48c',.8,4),('#030b10','#0b2b36','#2c7f8c','#d5efe6',.62,5)]
for n,(a,b,c,d,g,sd) in enumerate(ST):
    w1,w2=fbm(sd*10+1,3.4,1,60),fbm(sd*10+2,3.4,1,60);f=warp(fbm(sd*10+3,3.3),w1,w2,46);e=warp(fbm(sd*10+4,3.0,2),w2,w1,60);big=fbm(sd*10+5,4.2,1,8)
    dn=sm(-.7,2.1,f*.75+big*.8);fil=np.exp(-np.abs(warp(fbm(sd*10+6,3.2,2),w1,-w2,55))*3.2);t=np.clip(dn*.72+fil*dn*.55,0,1);im=ramp(t,[a,b,c,d])*(.35+1.25*dn[...,None]);glow=gaussian_filter(dn**3,30,mode='wrap')[...,None];im+=H(c)*glow*.9*g;im*=g*1.05
    dust=sm(.15,1.5,e+big*.5)*.86;im*=(1-dust[...,None]*np.array([.86,.94,1.0]))
    im+=H(a)*.55
    # 細かい星。明るい星は光の芯とにじみを付ける
    r=np.random.default_rng(sd);L=np.zeros((S,S,3));N=5200;x=r.integers(0,S,N);y=r.integers(0,S,N);m=r.pareto(2.6,N)*.10;col=np.array([[1,.86,.7],[1,.96,.9],[.78,.87,1],[1,1,1]])[r.integers(0,4,N)];np.add.at(L,(y,x),np.minimum(m,.9)[:,None]*col);L2=gaussian_filter(L,(.55,.55,0),mode='wrap')*2.1;B=np.zeros((S,S,3));q=np.argsort(m)[-46:];np.add.at(B,(y[q],x[q]),col[q]);L2+=gaussian_filter(B,(1.4,1.4,0),mode='wrap')*9+gaussian_filter(B,(6,6,0),mode='wrap')*26
    im+=L2*(1-dust[...,None]*.7);im=np.clip(im,0,None);gy=im.mean(-1,keepdims=True);im=gy+(im-gy)*.74;im=1-np.exp(-im*1.55);Image.fromarray((np.clip(im,0,1)**(1/2.2)*255).astype('uint8')).save(f'/home/claude/shooter/pub/t/n{n}.webp',quality=82,method=6)
# 惑星: ガスの縞と氷
def planet(name,sd,cs,band):
    h,w=1024,2048;y,x=np.mgrid[0:h,0:w].astype(float);N=fbm(sd,3.1);M=fbm(sd+1,3.2,1,80);A=lambda n,ky,kx:map_coordinates(n,[y*ky,x/w*S*kx],order=1,mode='grid-wrap')
    v=y/h*band+A(M,1.2,1)*.06+A(N,1.5,2)*.016*(1+np.abs(A(M,.5,1)));t=.5+.5*np.sin(v*6.283)*.6+.28*np.sin(v*17.1+1)+A(N,1.5,2)*.035;im=ramp(np.clip(t,0,1),cs);Image.fromarray((np.clip(im,0,1)**(1/2.2)*255).astype('uint8')).save(f'/home/claude/shooter/pub/t/{name}.webp',quality=86,method=6)
planet('p_gas',70,['#4a2418','#a65a35','#e0a878','#f3dcc0','#c98a62'],4.2);planet('p_ice',80,['#1c4656','#4d8f9f','#a7d3d6','#e6f4f2','#7db4bf'],3.1)
P='/home/claude/dl/threeex/examples/textures/planets/'
Image.open(P+'earth_day_4096.jpg').convert('RGB').save('/home/claude/shooter/pub/t/p_earth.webp',quality=80);Image.open(P+'earth_bump_roughness_clouds_4096.jpg').convert('RGB').resize((2048,1024)).split()[2].save('/home/claude/shooter/pub/t/p_cloud.webp',quality=80)
Image.open(P+'moon_1024.jpg').convert('RGB').save('/home/claude/shooter/pub/t/p_moon.webp',quality=88)
