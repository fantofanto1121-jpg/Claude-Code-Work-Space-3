# 看板8枚(縦長)と、ヤシ、木2種、街灯。発光は黒地に描いて加算で重ねる
import sys,math,random;sys.argv=['x'];src=open('/home/claude/rhythm/b/neon.py').read();exec(src[:src.index("os.makedirs(H+'ne/ui'")])
from fontTools import merge
sys.path.insert(0,'/home/claude/ui');import common
W=['音楽','夜想曲','ピアノ','交響曲','鍵盤','旋律','深夜','喫茶'];common.jp('train-one',400,{ord(c) for c in ''.join(W)},'/tmp/to.woff2');f=TTFont('/tmp/to.woff2');f.flavor=None;f.save('/tmp/to.ttf')
A=Image.new('RGB',(2048,1024));P=[(MG,CY),(CY,MG),(YL,MG),(GR,CY),(MG,YL),(VI,CY),(CY,YL),(OR,MG)]
def lay(bx,masks):
    acc=np.zeros((bx[1],bx[0],3));
    for m,c in masks:
        a=np.asarray(m)/255.;col=np.array(hx(c))/255.;acc+=a[...,None]*col
        for b,k in((3,.8),(9,.55),(22,.4)):acc+=(np.asarray(m.filter(ImageFilter.GaussianBlur(b)))/255.)[...,None]*col*k
        acc+=(np.clip(np.asarray(m.filter(ImageFilter.GaussianBlur(1.2)))/255.*1.6-.7,0,1))[...,None]*.7
    return Image.fromarray((np.clip(acc,0,1)*255).astype('uint8'))
for i,(w,(c,e)) in enumerate(zip(W,P)):
    n=len(w);s=min(168,int(430/n));ft=ImageFont.truetype('/tmp/to.ttf',s);m=Image.new('L',(256,512));d=ImageDraw.Draw(m);y0=256-s*n/2
    for j,q in enumerate(w):
        if q in'ー':continue
        d.text((128,y0+s*(j+.5)),q,font=ft,fill=255,anchor='mm')
    g=Image.new('L',(256,512));d=ImageDraw.Draw(g);x=s/2+16;d.rounded_rectangle((128-x,y0-18,128+x,y0+s*n+18),18 if i%2 else 4,outline=255,width=6);i%3==0 and d.rounded_rectangle((128-x+12,y0-6,128+x-12,y0+s*n+6),10,outline=150,width=2)
    A.paste(lay((256,512),[(m,c),(g,e)]),(i*256,0))
def lines(L,w=6):
    M={}
    for pts,c in L:
        m,d=M.setdefault(c,(lambda q:(q,ImageDraw.Draw(q)))(Image.new('L',(1024,1024))));d.line([(x*2,y*2) for x,y in pts],fill=255,width=w*2,joint='curve')
    return lay((512,512),[(m.resize((512,512),1),c) for c,(m,_) in M.items()])
r=random.Random(4);L=[]
tr=lambda t:(236+46*math.sin(t*1.5),500-330*t);L+=[([(tr(t/20)[0]+o*(12-5*t/20),tr(t/20)[1]) for t in range(21)],MG) for o in(-1,1)]+[([(tr(t/9)[0]-9,tr(t/9)[1]),(tr(t/9)[0]+9,tr(t/9)[1]-5)],MG) for t in range(1,9)]
cx,cy=tr(1)
for a in(-172,-140,-105,-70,-38,-8,20,162):
    q=math.radians(a);n=16;pt=[(cx+math.cos(q)*190*t/n,cy+math.sin(q)*150*t/n+95*(t/n)**2) for t in range(n+1)];up=[(x,y) for x,y in pt];L.append((up,CY));L.append(([(x,y+26*math.sin(math.pi*(i/n))) for i,(x,y) in enumerate(pt)],CY))
A.paste(lines(L,4),(0,512))
def tree(seed,c1,c2):
    r=random.Random(seed);L=[]
    def b(x,y,a,l,k):
        x2,y2=x+math.cos(a)*l,y+math.sin(a)*l;L.append(([(x,y),(x2,y2)],c1 if k>2 else c2))
        if k==0:
            L.append(([(x2+7*math.cos(t),y2+7*math.sin(t)) for t in [i*math.pi/4 for i in range(9)]],YL if r.random()<.3 else c2));return
        for s in(-1,1):b(x2,y2,a+s*r.uniform(.28,.52),l*r.uniform(.68,.8),k-1)
    b(256,504,-math.pi/2,122,5);return lines(L,4)
A.paste(tree(3,GR,CY),(512,512));A.paste(tree(8,VI,MG),(1024,512))
L=[([(256,505),(256,150)],CY),([(256,150),(262,110),(300,90),(350,90)],CY),([(330,90),(392,90)],YL),([(338,102),(384,102)],YL),([(236,505),(276,505)],CY)];A.paste(lines(L,6),(1536,512))
A.save(H+'pub/t/atlas.webp',quality=88);A.resize((1024,512)).save('/home/claude/shots/k.png')
