# アイコン(512)、一覧の正方形と横長の絵、ホーム背景を素材から組み立てる
import os,math,random,sys
from PIL import Image,ImageDraw,ImageFilter,ImageFont
H=os.path.dirname(os.path.abspath(__file__));O=H+'/out/';A=H+'/art/';N='/home/claude/dl/npm/node_modules/@fontsource/'
random.seed(7)
def I(g,n):return Image.open(f'{O}{g}/img/{n}.png').convert('RGBA')
def grad(w,h,a,b):
    g=Image.new('RGBA',(1,h))
    for y in range(h):
        t=y/(h-1);g.putpixel((0,y),tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))+(255,))
    return g.resize((w,h))
def put(c,im,x,y,w,h=None,rot=0,shadow=0,flip=False):
    h=h or w*im.height/im.width
    im=im.resize((max(1,int(w)),max(1,int(h))),Image.LANCZOS)
    if flip:im=im.transpose(Image.FLIP_LEFT_RIGHT)
    if rot:im=im.rotate(rot,expand=True,resample=Image.BICUBIC)
    p=(int(x-im.width/2),int(y-im.height/2))
    if shadow:
        s=Image.new('RGBA',c.size);s.paste((20,26,44,90),(p[0],p[1]+shadow),im.split()[3]);c.alpha_composite(s.filter(ImageFilter.GaussianBlur(shadow*.4)))
    l=Image.new('RGBA',c.size);l.paste(im,p,im);c.alpha_composite(l)
def rays(c,cx,cy,n=14,a=34):
    l=Image.new('RGBA',c.size);d=ImageDraw.Draw(l)
    for i in range(n):
        t=i*2*math.pi/n;d.polygon([(cx,cy),(cx+2000*math.cos(t-.1),cy+2000*math.sin(t-.1)),(cx+2000*math.cos(t+.1),cy+2000*math.sin(t+.1))],fill=(255,255,255,a))
    c.alpha_composite(l)
def ell(c,box,fill):
    l=Image.new('RGBA',c.size);ImageDraw.Draw(l).ellipse(box,fill=fill);c.alpha_composite(l)
def rr(c,box,r,fill):
    l=Image.new('RGBA',c.size);ImageDraw.Draw(l).rounded_rectangle(box,r,fill=fill);c.alpha_composite(l)
def donut(c,g,x,y,s,gl,sp,rot=0,sh=14):
    put(c,I(g,'donut_1'),x,y,s,rot=rot,shadow=sh);put(c,I(g,f'glazing_{gl}'),x,y,s*.86,rot=rot);put(c,I(g,f'sprinkles_{sp}'),x,y,s*.74,s*.79,rot=rot)
def mole(c,x,y,s):
    l=Image.new('RGBA',(1024,1024));d=ImageDraw.Draw(l);E=lambda cx,cy,rx,ry,f:d.ellipse((cx-rx,cy-ry,cx+rx,cy+ry),fill=f)
    B=(154,106,71);P=(232,160,160);K=(34,44,69)
    for sx in(-1,1):E(512+sx*250,210,70,70,B);E(512+sx*250,210,38,38,P)
    d.rounded_rectangle((212,150,812,1100),300,fill=B);E(512,800,220,260,(201,154,116))
    for sx in(-1,1):
        E(512+sx*108,365,46,60,K);E(512+sx*108+14,342,16,20,(255,255,255));E(512+sx*190,472,54,34,(226,128,110));E(512+sx*255,720,88,66,P)
    E(512,478,92,64,(232,128,122));E(486,452,28,18,(251,196,192));d.rectangle((458,556,508,628),fill='white');d.rectangle((516,556,566,628),fill='white')
    put(c,l,x,y,s)
def icon(g,c,S):
    W,Hh=S;cx,cy=W/2,Hh/2;u=min(W,Hh)/512;X=lambda v:cx+v*u;Y=lambda v:cy+v*u
    def bg(a,b,r=True):
        c.alpha_composite(grad(W,Hh,a,b))
        if r:rays(c,cx,cy)
    if g=='flappy':
        t=I(g,'bg');put(c,t,cx,cy,max(W,Hh*t.width/t.height),max(Hh,W*t.height/t.width))
        put(c,I(g,'rockGrass'),X(170),Y(230),150*u,300*u);put(c,I(g,'rockGrassDown'),X(-190),Y(-240),140*u,240*u)
        for k,(dx,dy) in enumerate([(-200,60),(-160,95)]):put(c,I(g,'puffLarge'),X(dx),Y(dy),(70-k*20)*u)
        put(c,I(g,'planeRed1'),X(5),Y(5),360*u,rot=8,shadow=int(20*u));put(c,I(g,'starGold'),X(160),Y(-130),90*u,rot=-10,shadow=int(8*u))
    elif g=='jumper':
        bg((142,214,250),(214,241,255))
        put(c,I(g,'ground_grass'),X(0),Y(190),420*u,shadow=int(16*u));put(c,I(g,'bunny1_jump'),X(0),Y(-30),260*u,shadow=int(18*u));put(c,I(g,'carrot_gold'),X(165),Y(-140),120*u,shadow=int(8*u));put(c,I(g,'carrot'),X(-170),Y(20),96*u,rot=20)
    elif g=='breakout':
        bg((125,196,240),(208,236,252))
        cols=['red','orange','yellow','green','blue']
        for r in range(3):
            for k in range(5):
                if (r,k) in((2,2),(2,3)):continue
                put(c,I(g,'tile_'+cols[(r+k)%5]),X(-200+k*100),Y(-195+r*58),96*u,50*u,shadow=int(6*u))
        for i in range(5):ell(c,(X(-70+i*26)-8*u-i*3*u,Y(120-i*30)-8*u-i*3*u,X(-70+i*26)+8*u+i*3*u,Y(120-i*30)+8*u+i*3*u),(255,255,255,60+i*30))
        put(c,I(g,'ball'),X(75),Y(-30),84*u,shadow=int(14*u));put(c,I(g,'paddle'),X(-30),Y(170),290*u,78*u,shadow=int(14*u))
    elif g=='snake':
        bg((195,230,134),(150,206,96),False)
        d=ImageDraw.Draw(c)
        for i in range(-6,7):
            for j in range(-6,7):
                if (i+j)%2:d.rectangle((X(i*86-43),Y(j*86-43),X(i*86+43),Y(j*86+43)),fill=(183,222,120,255))
        pts=[(-190,190),(-190,70),(-90,40),(20,80),(90,20),(70,-80),(-30,-110)]
        def path(w,col,dy):
            l=Image.new('RGBA',c.size);q=ImageDraw.Draw(l);p=[(X(a),Y(b+dy)) for a,b in pts]
            q.line(p,fill=col,width=int(w*u),joint='curve')
            for a,b in p:q.ellipse((a-w*u/2,b-w*u/2,a+w*u/2,b+w*u/2),fill=col)
            c.alpha_composite(l)
        path(100,(40,70,20,70),22);path(102,(59,130,196,255),0);path(48,(90,160,222,255),-12)
        hx,hy=-40,-112
        ell(c,(X(hx-72),Y(hy-72),X(hx+72),Y(hy+72)),(59,130,196,255));ell(c,(X(hx-48),Y(hy-60),X(hx+40),Y(hy+20)),(90,160,222,255))
        for s in(-1,1):
            ell(c,(X(hx-48),Y(hy+s*34-26),X(hx+4),Y(hy+s*34+26)),(255,255,255,255));ell(c,(X(hx-44),Y(hy+s*34-13),X(hx-18),Y(hy+s*34+13)),(34,44,69,255))
        donut(c,g,X(-185),Y(-130),150*u,1,1,sh=int(12*u));donut(c,g,X(165),Y(150),120*u,5,3,sh=int(10*u))
    elif g=='io':
        bg((248,244,232),(236,229,210),False)
        d=ImageDraw.Draw(c)
        for i in range(-8,9):d.line((X(i*70),0,X(i*70),Hh),fill=(222,213,188,255),width=max(2,int(4*u)));d.line((0,Y(i*70),W,Y(i*70)),fill=(222,213,188,255),width=max(2,int(4*u)))
        for k in range(46):
            x,y=random.uniform(0,W),random.uniform(0,Hh);r=11*u;ell(c,(x-r,y-r,x+r,y+r),random.choice([(232,85,61,255),(242,160,7,255),(111,181,46,255),(59,130,196,255),(138,99,201,255)]))
        ell(c,(X(-190),Y(-118),X(122),Y(194)),(242,181,5,255));put(c,I(g,'panda'),X(-34),Y(38),292*u,shadow=int(16*u))
        put(c,I(g,'chick'),X(150),Y(-110),130*u,shadow=int(10*u));put(c,I(g,'pig'),X(-170),Y(-170),96*u,shadow=int(8*u));put(c,I(g,'frog'),X(175),Y(150),82*u,shadow=int(8*u))
    elif g=='shooter':
        t=I(g,'darkPurple').resize((int(256*u*1.4),)*2)
        for x in range(0,W,t.width):
            for y in range(0,Hh,t.height):c.alpha_composite(t,(x,y))
        for k in range(50):
            x,y=random.uniform(0,W),random.uniform(0,Hh);r=random.uniform(1.5,4)*u;ell(c,(x-r,y-r,x+r,y+r),(255,248,230,200))
        put(c,I(g,'enemyRed2'),X(-150),Y(-160),150*u,shadow=int(10*u));put(c,I(g,'enemyGreen1'),X(160),Y(-120),130*u,shadow=int(10*u))
        for s in(-1,1):put(c,I(g,'laserBlue01'),X(s*42),Y(-90),18*u,110*u)
        put(c,I(g,'fire03'),X(0),Y(205),46*u,100*u,rot=180);put(c,I(g,'playerShip1_orange'),X(0),Y(80),270*u,shadow=int(18*u))
    elif g=='rhythm':
        bg((58,70,114),(217,140,120),False)
        cols=[(232,85,61),(242,160,7),(63,174,106),(59,130,196)]
        for i in range(4):rr(c,(X(-224+i*114),-50,X(-118+i*114),Hh+50),10,(22,29,48,120))
        rr(c,(0,Y(118),W,Y(134)),4,(253,248,236,255))
        for i,dy in enumerate([-30,-150,126,40]):
            x=-224+i*114
            rr(c,(X(x+6),Y(dy-24+10),X(x+100),Y(dy+40+10)),int(22*u),(0,0,0,70));rr(c,(X(x+6),Y(dy-24),X(x+100),Y(dy+40)),int(22*u),cols[i]+(255,));rr(c,(X(x+22),Y(dy-12),X(x+84),Y(dy+6)),int(9*u),(255,255,255,150))
        for i in range(4):ell(c,(X(-202+i*114),Y(178),X(-140+i*114),Y(240)),cols[i]+(255,))
    elif g=='whack':
        bg((125,187,74),(108,170,62))
        ell(c,(X(-230),Y(60),X(230),Y(250)),(168,116,72,255));ell(c,(X(-190),Y(88),X(190),Y(218)),(63,43,34,255))
        mole(c,X(0),Y(16),440*u)
        ell(c,(X(-200),Y(158),X(200),Y(230)),(143,95,57,255));ell(c,(X(-168),Y(168),X(168),Y(212)),(168,116,72,255))
        h=Image.new('RGBA',(300,300));d=ImageDraw.Draw(h);d.rounded_rectangle((134,90,166,290),14,fill=(201,139,80));d.rounded_rectangle((50,20,250,126),30,fill=(232,85,61));d.rectangle((80,20,100,126),fill=(253,248,236));d.rectangle((200,20,220,126),fill=(253,248,236))
        put(c,h,X(140),Y(-140),250*u,rot=40,shadow=int(12*u))
    elif g=='idle':
        bg((255,214,224),(255,190,205));donut(c,g,X(0),Y(6),390*u,1,1,sh=int(22*u))
        donut(c,g,X(-175),Y(-165),105*u,5,2,rot=20,sh=int(8*u));donut(c,g,X(178),Y(160),120*u,6,4,rot=-25,sh=int(8*u))
    elif g=='run':
        c.alpha_composite(Image.open(H+f'/art/run-shot-{"w" if W>Hh else "s"}.png').convert('RGBA').resize((W,Hh),Image.LANCZOS))
def title_font(t,size):
    return ImageFont.truetype(H+'/art/title.ttf',size)
def main():
    from fontTools.ttLib import TTFont
    os.makedirs(A,exist_ok=True)
    f=TTFont(O+'font/seed-b.woff2');f.flavor=None;f.save(A+'title.ttf')
    for g in['run','flappy','jumper','breakout','snake','io','shooter','rhythm','whack','idle']:
        os.makedirs(A+g,exist_ok=True)
        c=Image.new('RGBA',(1024,1024));icon(g,c,(1024,1024));c=c.convert('RGB')
        c.resize((512,512),Image.LANCZOS).save(A+g+'/icon-512.png',optimize=True);c.resize((192,192),Image.LANCZOS).save(A+g+'/icon-192.png');c.resize((180,180),Image.LANCZOS).save(A+g+'/apple-touch-icon.png')
        c.resize((512,512),Image.LANCZOS).save(A+g+'/sq.webp',quality=86)
        w=Image.new('RGBA',(1920,1080));icon(g,w,(1920,1080));w.convert('RGB').resize((960,540),Image.LANCZOS).save(A+g+'/wide.webp',quality=84)
        # パソコンの左右に敷く背景
        w.convert('RGB').resize((640,360)).filter(ImageFilter.GaussianBlur(14)).point(lambda v:int(v*.62)).save(A+g+'/bg.webp',quality=70)
if __name__=='__main__':main()
