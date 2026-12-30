# 黒板と木の札。文字と絵はチョーク描き
import numpy as np,os,glob,math,cv2
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf
W='/home/claude/whack/';PH='/home/claude/dl/ph/';os.makedirs(W+'ne/ui',exist_ok=True);r=np.random.default_rng(3)
def rd(p,n):return np.asarray(Image.open(glob.glob(PH+p)[0]).convert('RGB').resize((n,n),1)).astype(float)/255
wood=rd('wood/dark_wood/1k/*_diff_1k*',900);wood=wood/wood.mean((0,1))
nz=lambda h,w,s:(lambda q:(q-q.min())/(np.ptp(q)))(gf(r.random((h,w)),s,mode='wrap'))
hx=lambda c:np.array([int(c[i:i+2],16) for i in(1,3,5)])/255
def rr(w,h,m,R,S=3):
    i=Image.new('L',(w*S,h*S));ImageDraw.Draw(i).rounded_rectangle((m*S,m*S,(w-m)*S-1,(h-m)*S-1),R*S,fill=255);return np.asarray(i.resize((w,h),1))/255
def bev(m,k,amp=.5): # 縁を丸く見せる光
    d=np.minimum(edt(m>.5),k)/k;z=np.sqrt(1-(1-d)**2);gy,gx=np.gradient(gf(z,1)*k);return 1+(-gx*.55-gy*.85)*-amp*-1
def plank(w,h,c,m,k=7,ox=0,rot=0,amp=.55):
    t=np.rot90(wood,rot)[ox:ox+h,ox:ox+w];g=.62+.38*t.mean(-1,keepdims=True)+(t-1)*.35;b=bev(m,k,amp)[...,None];return np.clip(hx(c)*g*b,0,1)
def comp(L,w,h,sh=5):
    a=np.zeros((h,w));c=np.zeros((h,w,3))
    for col,m in L:c=c*(1-m[...,None])+col*m[...,None];a=a*(1-m)+m
    s=np.roll(gf(a,3.5),sh,0)*.55;al=np.maximum(a,s);return Image.fromarray((np.dstack([np.where(a[...,None]>.02,c,.03),al])*255).clip(0,255).astype('uint8'))
def slate(w,h):
    n=nz(h,w,26);q=nz(h,w,1.2);s=nz(h,w,(3,60));b=hx('#26302c')*(.86+.28*n[...,None]);return np.clip(b+(.05*np.clip(s-.55,0,1)*2+.045*n*q)[...,None],0,1)
def nail(L,w,h,x,y):
    yy,xx=np.mgrid[0:h,0:w];d=np.hypot(xx-x,yy-y);m=np.clip(5.2-d,0,1);c=np.clip(.42+(-(xx-x)-(yy-y))*.055,0,1)[...,None]*np.array([.95,.93,.9]);L.append((np.zeros((h,w,3)),np.clip(7-np.hypot(xx-x-1,yy-y-2),0,1)*.45));L.append((c,m))
def save(n,L,w,h):comp(L,w,h).save(W+f'ne/ui/{n}.webp',quality=92)
w=h=336;o=rr(w,h,8,14);i=rr(w,h,42,5);fr=plank(w,h,'#b98a56',o,9,40);yy,xx=np.mgrid[0:h,0:w];v=np.abs(xx-w/2)-np.abs(yy-h/2)>0;fr=np.where(v[...,None],plank(w,h,'#a87c4c',o,9,200,1),fr);mit=np.clip(1.6-np.abs(np.abs(xx-w/2)-np.abs(yy-h/2)),0,1)*(np.abs(xx-w/2)>w/2-46);fr*=1-.5*mit[...,None]
sl=slate(w,h);di=edt(i>.5);sl*=(1-.5*np.exp(-di/5))[...,None];ins=np.clip(1-edt(i<.5)/5,0,1);fr*=(1-.35*ins)[...,None];L=[(fr,o),(sl,i)]
for x in(25,w-26):
    for y in(25,h-26):nail(L,w,h,x,y)
save('panel',L,w,h)
def tag(n,w,h,c,R=9,line=None,nails=1,ox=0):
    o=rr(w,h,7,R);L=[(plank(w,h,c,o,8,ox,0,.6),o)]
    if line:
        a=rr(w,h,20,6)-rr(w,h,24,4);g=nz(h,w,1.0);L.append((np.ones((h,w,3))*hx(line),np.clip(a,0,1)*np.clip((g-.30)*5,0,1)*.9))
    if nails:[nail(L,w,h,x,h/2) for x in(13,w-14)]
    save(n,L,w,h)
tag('btn1',288,144,'#c9402a',10,'#ffe9cf',0,20);tag('btn2',288,144,'#4f6d3f',10,'#e8f2d2',0,160);tag('btn3',288,144,'#3f5f78',10,'#dcebf4',0,300);tag('slot',192,192,'#8a6440',10,None,0,90);tag('on',192,192,'#d99a2b',10,'#fff3cc',0,250);tag('head',336,132,'#7d5534',8,'#f6e6c4',1,400)
# ---- チョークのアイコン
from svgelements import Path
src=open('/home/claude/ui/kit.py').read();ns=dict(math=math,Path=Path);exec(src[src.index('cog=lambda'):src.index('def icons()')],ns);F,T,samp=ns['F'],ns['T'],ns['samp']
F=dict(F);F['hammer']=('#e8b06a',['M4 3h13v7H4z','M9 10h3.500v12H9z']);F['carrot']=('#f08a34',['M8.500 8c3-2 6 1 5.500 4-1 4-4 7-10.500 10.500C5 16 5.500 10.500 8.500 8z','M13 9c0-3 1.500-5.500 4-7 .5 2 .3 3 0 4 1.500-.8 3-.8 4.500-.3-1.500 2.800-4 4.300-7 4.600z']);F['mole']=('#c9b6a4',['M4 22c0-10 2.500-17 8-17s8 7 8 17z',ns['circ'](9,11,1.1),ns['circ'](15,11,1.1),ns['circ'](12,14.5,2)]);F['gnome']=('#e2604a',['M12 1l5 10H7z','M7 12h10c0 5-2 9.500-5 9.500S7 17 7 12z'])
CO=dict(coin2='#ffd873',gear='#e4ecea',up='#b8e08a',trophy='#ffd873',card='#a8d4ec',list='#ffffff',x='#ffffff',pause='#ffffff',check='#b8e08a',lock='#ffd873',home='#ffffff',play='#ffffff',star='#ffd873',heart='#ff9a8a',arrow='#ffffff',crown='#ffd873',hammer='#f0c48a',carrot='#ffab66',mole='#e6d3c0',clock2='#ffffff',skull='#ffffff',gnome='#ff9a8a',magnet='#ff9a8a',bolt='#ffd873')
for k,c in CO.items():
    Z=112;S=4;m=Image.new('L',(Z*S,Z*S));fl=Image.new('L',(Z*S,Z*S));d=ImageDraw.Draw(m);f=ImageDraw.Draw(fl);P=[]
    if k in F:
        for q in(F[k][1] if isinstance(F[k][1],list) else [F[k][1]]):P+=[(p,1) for p,_ in samp(q)] if isinstance(q,str) else [(q,1)]
    else:P=[(p,cy) for q in T[k][2] for p,cy in samp(q)]
    for a,(p,cl) in enumerate(P):
        if len(p)<2:continue
        z=[((12+x/24*88)*S,(12+y/24*88)*S) for x,y in p]
        if cl and k in F:f.polygon(z,fill=0 if a and k not in('hammer','carrot','keys') else 255)
        z=z+[z[0]] if cl else z;d.line(z,fill=255,width=int(6.2*S),joint='curve')
        for x,y in z:d.ellipse((x-3.1*S,y-3.1*S,x+3.1*S,y+3.1*S),fill=255)
    M=np.asarray(m.resize((Z,Z),1))/255;B=np.asarray(fl.resize((Z,Z),1))/255;g=nz(Z,Z,.8);ha=nz(Z,Z,(1.2,5));hat=np.clip(np.sin((np.mgrid[0:Z,0:Z].sum(0))*.62)*1.4,0,1)
    a=np.clip(M*np.clip((g-.22)*4.5,0,1)+B*hat*.50*np.clip((ha-.25)*4,0,1)+gf(M,2)*.12,0,1);sh=np.roll(gf(np.maximum(M,B*.6),2.4),3,0)*.6;al=np.maximum(a,sh*(1-a));rgb=np.where(a[...,None]>.02,hx(c)*(a/np.maximum(al,1e-3))[...,None],0.02);Image.fromarray((np.dstack([rgb,al])*255).clip(0,255).astype('uint8')).save(W+f'ne/ui/i-{k}.webp',quality=92)
# ---- 質感
def tx(src,n,o,sz=1024,q=84,f=None):
    i=Image.open(glob.glob(PH+src)[0]).convert('RGB').resize((sz,sz),1);i=f(i) if f else i;i.save(W+f'pub/t/{o}.webp',quality=q)
for s,o in(('ground2/farm_soil/1k/','soil'),('ground2/grass_ground/1k/','grass'),('wood/distressed_painted_planks/1k/','plank'),('wood/dark_wood/1k/','wood')):tx(s+'*_diff_1k*',0,o,1024 if o=='soil' else 512);tx(s+'*_nor_gl_1k*',0,o+'n',1024 if o=='soil' else 512,90)
import shutil;shutil.copy('/home/claude/snake/pub/t/noise.webp',W+'pub/t/noise.webp')
e=cv2.imread(PH+'hdrf/meadow/meadow_2k.hdr',-1);cv2.imwrite(W+'pub/t/env.hdr',cv2.resize(e,(512,256),interpolation=cv2.INTER_AREA))
b=e[...,::-1]*1.05;b=cv2.GaussianBlur(b,(0,0),2.2);b=np.clip((b*(2.51*b+.03))/(b*(2.43*b+.59)+.14),0,1)**(1/2.2);Image.fromarray((b*255).astype('uint8')).save(W+'pub/t/sky.webp',quality=82)
y,x=np.unravel_index(np.argmax(cv2.GaussianBlur(e.mean(-1),(0,0),3)),e.shape[:2]);print('太陽',x/e.shape[1],y/e.shape[0])
# ---- 音: 木でたたく音、もぐらの声、鍋、土
import wave
SR=32000;t=np.arange(int(SR*.5))/SR
def sv(n,x):x=x/abs(x).max()*.9;q=wave.open(W+f'pub/syn/{n}.wav','wb');q.setnchannels(1);q.setsampwidth(2);q.setframerate(SR);q.writeframes((x*32767).astype('<i2').tobytes());q.close()
from scipy.signal import butter,lfilter
bp=lambda x,a,b:lfilter(*butter(2,[a/(SR/2),b/(SR/2)],'band'),x);N=lambda:r.normal(size=len(t))
sv('bonk',np.tanh((np.sin(2*np.pi*np.cumsum(118+240*np.exp(-t*42))/SR)*np.exp(-t*15)*1.3+np.sin(2*np.pi*612*t)*np.exp(-t*46)*.5+np.sin(2*np.pi*1130*t)*np.exp(-t*70)*.3+bp(N(),500,5000)*np.exp(-t*85)*1.6)*1.4)[:int(SR*.36)])
f0=np.interp(t,[0,.05,.13,.22],[620,1450,1180,520]);ph=2*np.pi*np.cumsum(f0*(1+.03*np.sin(2*np.pi*34*t)))/SR;sv('squeak',((np.sin(ph)+.45*np.sin(2*ph)+.2*np.sin(3*ph))*np.interp(t,[0,.012,.12,.21],[0,1,.7,0])+bp(N(),1500,5000)*np.interp(t,[0,.02,.15],[0,.12,0]))[:int(SR*.23)])
f0=np.interp(t,[0,.08,.3],[340,300,190]);ph=2*np.pi*np.cumsum(f0*(1+.10*np.sin(2*np.pi*27*t)))/SR;sv('chuckle',((np.sin(ph)+.6*np.sin(2*ph)+.35*np.sin(3*ph)+.2*np.sin(5*ph))*(.5+.5*np.sign(np.sin(2*np.pi*11*t)))*np.interp(t,[0,.02,.3,.36],[0,1,.8,0]))[:int(SR*.36)])
sv('clang',(sum(np.sin(2*np.pi*q*t+a)*np.exp(-t*d) for a,(q,d) in enumerate(((523,9),(1240,12),(1873,10),(2710,16),(3990,22))))+bp(N(),2000,9000)*np.exp(-t*90))[:int(SR*.45)])
sv('dirt',(bp(N(),180,1800)*np.exp(-t*13)*(.5+.5*gf(r.random(len(t)),60)*8*.25)+bp(N(),1200,6000)*np.exp(-t*22)*.3)[:int(SR*.3)])
o=Image.new('RGB',(1500,560),(96,120,80));X=0
for n in('panel','btn1','btn2','btn3','slot','on','head'):i=Image.open(W+f'ne/ui/{n}.webp').convert('RGBA');i.thumbnail((210,210));o.paste(i,(X,5),i);X+=214
p=Image.open(W+'ne/ui/panel.webp').convert('RGBA').resize((900,330));o.paste(p,(5,225),p)
for j,k in enumerate(CO):i=Image.open(W+f'ne/ui/i-{k}.webp').convert('RGBA').resize((82,82));o.paste(i,(60+j%9*92,250+j//9*88),i)
o.paste(Image.open(W+'pub/t/sky.webp').resize((560,280)),(930,240));o.save('/home/claude/shots/k.png')
