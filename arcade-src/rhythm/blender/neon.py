import numpy as np,re,math,os,wave
from PIL import Image,ImageDraw,ImageFilter,ImageFont,ImageChops
from fontTools.ttLib import TTFont
H='/home/claude/rhythm/';N='/home/claude/dl/npm/node_modules/@fontsource/'
hx=lambda c:tuple(int(c[i:i+2],16) for i in(1,3,5))
CY,MG,YL,GR,VI,OR='#19e3ff','#ff2fa8','#ffd23a','#3dffa0','#9a5cff','#ff7a2f'
def glow(mask_lines,sz,ss=3,widths=(5,),blur=(3,9,22),amt=(1.0,.8,.6),core='#ffffff',alpha=True):
    """mask_lines: [(points,color,width,closed)] を管のように描く。背景は透明"""
    W,Hh=sz;acc=np.zeros((Hh,W,3));cor=np.zeros((Hh,W));a=np.zeros((Hh,W))
    G={}
    for P,c,w,cl in mask_lines:G.setdefault((c,w),[]).append((P,cl))
    for(c,w),L in G.items():
        m=Image.new('L',(W*ss,Hh*ss),0);d=ImageDraw.Draw(m)
        for P,cl in L:
            Q=[(x*ss,y*ss) for x,y in P]+([(P[0][0]*ss,P[0][1]*ss)] if cl else []);d.line(Q,fill=255,width=int(w*ss),joint='curve')
            for x,y in(Q if len(Q)<4 else [Q[0],Q[-1]]):r=w*ss/2;d.ellipse((x-r,y-r,x+r,y+r),fill=255)
        m=m.resize((W,Hh),1);f=np.asarray(m)/255.;col=np.array(hx(c))/255.
        e=np.asarray(m.filter(ImageFilter.GaussianBlur(w*.28)))/255.;cor=np.maximum(cor,np.clip(e*1.5-.55,0,1)*f)
        acc+=f[...,None]*col*.95
        for b,k in zip(blur,amt):g=np.asarray(m.filter(ImageFilter.GaussianBlur(b)))/255.;acc+=g[...,None]*col*k
    o=acc+cor[...,None]*.85;al=np.clip(o.max(-1),0,1);rgb=np.where(al[...,None]>1e-3,np.clip(o/np.maximum(al[...,None],1e-3),0,1),0)
    return Image.fromarray((np.dstack([rgb,al])*255).astype('uint8'))
# ---- 枠
def cut(w,h,m,c):return[(m+c,m),(w-m,m),(w-m,h-m-c),(w-m-c,h-m),(m,h-m),(m,m+c)]
def frame(n,w,h,line,fill,fa,c=26,m=13,lw=3,line2=None):
    P=cut(w,h,m,c);b=Image.new('RGBA',(w*3,h*3),(0,0,0,0));d=ImageDraw.Draw(b);d.polygon([(x*3,y*3) for x,y in P],fill=hx(fill)+(int(fa*255),));b=b.resize((w,h),1)
    if n in('btn1','on'):
        a=np.asarray(b).astype(float);g=np.linspace(1.25,.72,h)[:,None,None];a[...,:3]=np.clip(a[...,:3]*g,0,255);b=Image.fromarray(a.astype('uint8'))
    L=[(P,line,lw,True)]
    if line2:L+=[([(m+c+4,m),(w*.44,m)],line2,lw+2,False),([(w-m-c-4,h-m),(w*.56,h-m)],line2,lw+2,False)]
    g=glow(L,(w,h),blur=(2,6,11),amt=(.9,.6,.4));b.alpha_composite(g);b.save(H+f'ne/ui/{n}.webp',quality=92)
os.makedirs(H+'ne/ui',exist_ok=True)
frame('panel',336,336,CY,'#070a1e',.93,34,14,3,MG);frame('btn1',288,144,MG,'#c4127a',.95,24,12,3);frame('btn2',288,144,CY,'#06182c',.92,24,12,3);frame('btn3',288,144,YL,'#2a2006',.92,24,12,3);frame('slot',192,192,'#3f5cff','#0a0e2a',.9,20,12,2);frame('on',192,192,YL,'#7a5a00',.95,20,12,3);frame('head',336,132,MG,'#2a0626',.96,24,12,3)
# ---- 線のアイコン。形は共通のものを使う
from svgelements import Path
src=open('/home/claude/ui/kit.py').read();ns=dict(math=math,Path=Path);exec(src[src.index('cog=lambda'):src.index('def icons()')],ns);F,T=ns['F'],ns['T'];samp=ns['samp']
CO=dict(coin2=YL,gear=CY,up=GR,trophy=YL,card=CY,list=CY,x=CY,pause=CY,check=GR,lock=YL,note=MG,keys=MG,home=CY,play='#ffffff',star=YL,heart=MG,clap=GR,bolt=YL,arrow=CY,magnet=MG)
for k,c in CO.items():
    L=[];Z=112
    if k in F:
        for q in(F[k][1] if isinstance(F[k][1],list) else [F[k][1]]):L+=[p for p,_ in samp(q)] if isinstance(q,str) else [q]
        cl=True
    else:
        L=[p for q in T[k][2] for p,_ in samp(q)];cl=False
    glow([([(14+x/24*84,14+y/24*84) for x,y in p],c,4.4,cl) for p in L if len(p)>1],(Z,Z),blur=(3,8),amt=(.8,.5)).save(H+f'ne/ui/i-{k}.webp',quality=92)
# ---- 題字
def text(t,sz,f,c,box,y,lw=None):
    x=TTFont(N+f);x.flavor=None;p='/tmp/tt.ttf';x.save(p);ft=ImageFont.truetype(p,sz);m=Image.new('L',box,0);d=ImageDraw.Draw(m);w=d.textlength(t,font=ft);d.text(((box[0]-w)/2,y),t,font=ft,fill=255);return m
def neon_text(rows,box):
    acc=np.zeros((box[1],box[0],3));cor=np.zeros((box[1],box[0]))
    for t,sz,f,c,y in rows:
        m=text(t,sz,f,c,box,y);f_=np.asarray(m)/255.;col=np.array(hx(c))/255.;acc+=f_[...,None]*col
        for b,k in((4,.9),(12,.75),(34,.7)):acc+=(np.asarray(m.filter(ImageFilter.GaussianBlur(b)))/255.)[...,None]*col*k
        cor=np.maximum(cor,np.clip(np.asarray(m.filter(ImageFilter.GaussianBlur(1.6)))/255.*1.5-.62,0,1))
    o=acc+cor[...,None]*.9;al=np.clip(o.max(-1),0,1);rgb=np.clip(o/np.maximum(al[...,None],1e-3),0,1);return Image.fromarray((np.dstack([rgb,al])*255).astype('uint8'))
M='monoton/files/monoton-latin-400-normal.woff2'
t=neon_text([('NEON',250,M,CY,-20),('CLASSICA',150,M,MG,250)],(1100,500));t.save(H+'ne/title.png');t.crop(t.getbbox()).resize((900,int(900*t.getbbox()[3]/t.getbbox()[2])),1) and t.resize((880,400),1).save(H+'pub/title.webp',quality=90)
# ---- 曲の絵
r=np.random.default_rng(7);S=512;pol=lambda f,n=900,k=1:[(256+f(a)*math.cos(a),256+f(a)*math.sin(a)) for a in np.linspace(0,2*math.pi*k,n)]
def star(R,q,n,rot=0):return[(256+(R if i%2==0 else q)*math.sin(i*math.pi/n+rot),256-(R if i%2==0 else q)*math.cos(i*math.pi/n+rot)) for i in range(2*n)]
A={}
A['prelude']=[([(256+rr*math.cos(a+j*.5),256+rr*math.sin(a+j*.5)) for a in np.linspace(0,2*math.pi,7)[:-1]],[CY,VI,MG][j%3],5,True) for j,rr in enumerate(range(28,190,22))]
A['elise']=[(pol(lambda a:155*abs(math.cos(2.5*a))**.6+12),MG,6,False),(pol(lambda a:84*abs(math.cos(2.5*a+.6))**.6+8),YL,5,False),([(256,300),(262,380),(236,470)],GR,6,False),([(258,392),(312,362),(330,382),(262,410)],GR,5,False)]
A['enter']=[([(150,330),(362,330)],YL,8,False),([(184,330),(192,150),(320,150),(328,330)],YL,7,False),([(190,292),(322,292)],MG,8,False),([(200,372),(228,356),(256,372),(284,356),(312,372),(312,404),(284,392),(256,404),(228,392),(200,404)],CY,6,True)]
A['turca1']=[([(286+130*math.cos(a),256+130*math.sin(a)) for a in np.linspace(.75,2*math.pi-.75,80)],CY,7,False),([(330+100*math.cos(a),256+100*math.sin(a)) for a in np.linspace(1.08,2*math.pi-1.08,80)],CY,7,False),([(x*.32+256,y*.32+174) for x,y in star(170,70,5)],YL,6,True)]
A['king']=[([(70,400),(180,190),(226,270),(290,130),(440,400)],VI,7,False),([(252,204),(290,240),(318,196)],CY,5,False),([(226,398),(226,340),(256,366),(286,322),(316,366),(346,340),(346,398)],YL,6,True)]
def leaf():
    P=[(0,-175),(22,-120),(62,-142),(54,-78),(112,-108),(104,-74),(168,-58),(126,-18),(150,8),(74,44),(82,72),(10,62),(8,160),(-8,160),(-10,62),(-82,72),(-74,44),(-150,8),(-126,-18),(-168,-58),(-104,-74),(-112,-108),(-54,-78),(-62,-142),(-22,-120)];return[(256+x,262+y) for x,y in P]
A['maple']=[(leaf(),OR,7,True),([(256,330),(256,150)],YL,4,False),([(256,290),(176,220)],YL,4,False),([(256,290),(336,220)],YL,4,False)]
hh=[(256+11*16*math.sin(a)**3*1.0,250-11*(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))) for a in np.linspace(0,2*math.pi,160)]
A['pathet']=[(hh,MG,7,True),([(262,170),(228,232),(280,262),(236,330),(262,392)],CY,6,False)]
A['toccata']=[([(96+i*40,410),(96+i*40,410-L),(116+i*40,398-L-14),(136-4+i*40,410-L),(136-4+i*40,410)],[CY,VI,MG][i%3],5,False) for i,L in enumerate((120,180,240,290,290,240,180,120))]+[([(80,430),(432,430)],YL,6,False)]
A['minute']=[([(256+(150-a*9)*math.cos(a),256+(150-a*9)*math.sin(a)) for a in np.linspace(0,12.5,400)],CY,6,False),([(396,236),(416,196),(428,232),(462,246),(436,270),(400,262)],YL,6,True)]
def fl(k,dx=0):return[(256+dx+k*x,300+k*y) for x,y in[(0,130),(-90,90),(-120,10),(-86,-60),(-60,-20),(-52,-110),(10,-190),(8,-110),(54,-60),(70,-100),(116,-10),(98,80)]]
def smooth(P,n=10):
    o=[];m=len(P)
    for i in range(m):
        p0,p1,p2,p3=[np.array(P[(i+j-1)%m],float) for j in range(4)]
        for t in np.linspace(0,1,n,endpoint=False):o.append(tuple(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3)))
    return o
A['revo']=[(smooth(fl(1.05)),OR,7,True),(smooth([(256+(x-256)*.52,330+(y-300)*.52) for x,y in fl(1.05)]),YL,6,True)]
BG=dict(prelude=(CY,VI),elise=(MG,VI),enter=(YL,MG),turca1=(CY,'#2a5cff'),king=(VI,CY),maple=(OR,MG),pathet=(MG,'#3a2aff'),toccata=(VI,MG),minute=(CY,GR),revo=(OR,MG))
for k,L in A.items():
    c1,c2=[np.array(hx(c))/255. for c in BG[k]];y,x=np.mgrid[0:S,0:S]/S;b=np.zeros((S,S,3))+np.array([.02,.02,.07]);b+=c1*np.exp(-((x-.25)**2+(y-.2)**2)*7)[...,None]*.26+c2*np.exp(-((x-.8)**2+(y-.85)**2)*6)[...,None]*.34
    gy=(y-.62)/.38;gr=np.where(gy>0,np.maximum((abs(((x-.5)/(gy+.08)*2.2)%1-.5)>.465).astype(float),(abs((1/(gy+.10)*1.5)%1-.5)>.46).astype(float)),0)*np.clip(gy*1.6,0,1);b+=gr[...,None]*c2*.30
    im=Image.fromarray((np.clip(b,0,1)*255).astype('uint8')).convert('RGBA');im.alpha_composite(glow(L,(S,S),ss=2,blur=(4,14,34),amt=(1,.7,.6)));im.convert('RGB').save(H+f'pub/ch/c-{k}.webp',quality=86)
# ---- 音符の色の見本
PAL=[(CY,MG,MG,CY),(OR,YL,YL,OR),(GR,CY,CY,GR),('#ff4a4a','#ffffff','#ffffff','#ff4a4a'),(VI,'#4a7dff','#4a7dff',VI),(YL,'#fff2b0','#fff2b0',YL)]
for i,p in enumerate(PAL):
    im=Image.new('RGBA',(320,256),(8,9,28,255));L=[]
    for l,c in enumerate(p):
        for q in range(2):
            y=40+((l*53+q*120+i*17)%190);x=22+l*72;L.append(([(x,y),(x+58,y),(x+58,y+26),(x,y+26)],c,4,True))
    im.alpha_composite(glow(L,(320,256),blur=(4,12,24)));im.convert('RGB').save(H+f'pub/ch/a{i}.webp',quality=86)
# ---- 音: 撥ねる電子音、低音、太鼓
SR=32000;os.makedirs(H+'pub/syn',exist_ok=True)
def sv(n,x):x=np.clip(x/max(1e-6,abs(x).max())*.9,-1,1);w=wave.open(H+f'pub/syn/{n}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
def saw(f,t,ph=0):
    o=np.zeros_like(t);k=1
    while k*f<SR*.46 and k<60:o+=np.sin(2*np.pi*f*k*t+ph*k)/k*(1 if k%2 else -1);k+=1
    return o
def addsyn(f,D,cut0,cut1,dec,det=(0,.12,-.12),sub=0):
    t=np.arange(int(SR*D))/SR;o=np.zeros_like(t);fc=cut1+(cut0-cut1)*np.exp(-t*dec)
    for q,d in enumerate(det):
        g=f*2**(d/12);k=1
        while k*g<SR*.46 and k<40:o+=np.sin(2*np.pi*g*k*t+r.random()*6.28)/k/np.sqrt(1+(k*g/fc)**4);k+=1
    if sub:o+=np.sin(2*np.pi*f/2*t)*sub+np.sin(2*np.pi*f*t)*sub*.6
    return o,t
for m in(36,48,60,72,84,96):
    f=440*2**((m-69)/12);o,t=addsyn(f,1.5,f*9+1800,f*1.6+300,7.5);e=np.minimum(1,t/.003)*(np.exp(-t*3.4)*.8+np.exp(-t*14)*.5)*np.minimum(1,(1.5-t)/.15);sv(f'l{m}',np.tanh(o*e*1.1))
for m in(28,40,52):
    f=440*2**((m-69)/12);o,t=addsyn(f,1.3,1600,240,9,(0,.07),1.3);e=np.minimum(1,t/.004)*(np.exp(-t*2.2))*np.minimum(1,(1.3-t)/.12);sv(f'b{m}',np.tanh(o*e*1.4))
t=np.arange(int(SR*.42))/SR;ph=2*np.pi*np.cumsum(46+150*np.exp(-t*34))/SR;sv('kick',np.tanh((np.sin(ph)*np.exp(-t*8.5)+r.normal(size=len(t))*np.exp(-t*260)*.25)*1.9))
from scipy.signal import butter,lfilter
bp=lambda x,a,b,n=2:lfilter(*butter(n,[a/(SR/2),b/(SR/2)],'band'),x)
t=np.arange(int(SR*.30))/SR;n=r.normal(size=len(t));e=sum(np.where(t>q,np.exp(-(t-q)*(70 if q<.022 else 15)),0) for q in(0,.010,.022));sv('clap',bp(n,900,6500)*e)
t=np.arange(int(SR*.07))/SR;sv('hat',bp(r.normal(size=len(t)),7500,15000)*np.exp(-t*85));t=np.arange(int(SR*.26))/SR;sv('ohat',bp(r.normal(size=len(t)),7000,15000)*np.exp(-t*17))
t=np.arange(int(SR*1.9))/SR;sv('crash',bp(r.normal(size=len(t)),3000,15000)*np.exp(-t*2.6))
t=np.arange(int(SR*.9))/SR;sv('drop',np.tanh(np.sin(2*np.pi*np.cumsum(420*np.exp(-t*5)+38)/SR)*np.exp(-t*3.2)*1.6)+bp(r.normal(size=len(t)),400,6000)*np.exp(-t*9)*.25)
os.system(f'du -sh {H}pub/syn')
o=Image.new('RGB',(1600,900),(20,22,50));x=0
for i,k in enumerate(A):o.paste(Image.open(H+f'pub/ch/c-{k}.webp').resize((230,230)),(235*(i%5),235*(i//5)))
z=Image.open(H+'pub/title.webp').convert('RGBA');z.thumbnail((420,300));o.paste(z,(1180,0),z)
for i,n in enumerate(('panel','btn1','btn2','btn3','slot','on','head')):z=Image.open(H+f'ne/ui/{n}.webp').convert('RGBA');z.thumbnail((210,210));o.paste(z,(10+215*(i%5),480+200*(i//5)),z)
for i,k in enumerate(CO):z=Image.open(H+f'ne/ui/i-{k}.webp').convert('RGBA');z=z.resize((70,70));o.paste(z,(1190+75*(i%5),220+75*(i//5)),z)
for i in range(6):o.paste(Image.open(H+f'pub/ch/a{i}.webp').resize((120,96)),(1190+125*(i%3),560+100*(i//3)))
o.save('/home/claude/shots/k.png')
