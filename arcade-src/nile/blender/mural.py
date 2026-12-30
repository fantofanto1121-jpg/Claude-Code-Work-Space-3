# 壁の絵文字。色と深さ
import sys;sys.path.insert(0,'.')
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
import random,numpy as np
F='/home/claude/dl/hiero.ttf';R=random.Random(11)
G=[0x13000,0x13003,0x13024,0x13079,0x13080,0x130c0,0x130e0,0x13100,0x1313f,0x13140,0x13147,0x13171,0x1317f,0x131a3,0x131a4,0x131cb,0x131b9,0x131f3,0x131fc,0x13216,0x132f9,0x1320b,0x13250,0x13283,0x132aa,0x13318,0x1331b,0x1333c,0x1337d,0x1338f,0x133a1,0x133e1,0x133cf]
from fontTools.ttLib import TTFont
cm=TTFont(F).getBestCmap();G=[g for g in G if g in cm]
PAL=['#2f6fa8','#c4482c','#3f8f5a','#e0a640','#28808a','#8a3a24']
def glyph(ch,S,col):
    """輪郭から中を塗る"""
    f=ImageFont.truetype(F,S);b=f.getbbox(ch);w,h=b[2]-b[0]+24,b[3]-b[1]+24;L=Image.new('L',(w,h),0);ImageDraw.Draw(L).text((12-b[0],12-b[1]),ch,font=f,fill=255);e=L.point(lambda v:255 if v>60 else 0);fl=e.copy();ImageDraw.floodfill(fl,(0,0),128);ins=fl.point(lambda v:0 if v==128 else 255)
    c=Image.new('RGB',(w,h),col);a=np.asarray(fl).copy();c=np.asarray(c).copy();lab=Image.fromarray(a);n=0
    while True:
        z=np.argwhere(np.asarray(lab)==0)
        if len(z)==0 or n>14:break
        y,x=z[0];ImageDraw.floodfill(lab,(int(x),int(y)),40+n);m=np.asarray(lab)==40+n
        if m.sum()>40:c[m]=tuple(int((PAL[(PAL.index(col)+(n%3)*2)%6])[i:i+2],16) for i in(1,3,5))
        n+=1
    return Image.fromarray(c),ins,L
def make(W,H,cw,path,frieze=True):
    C=Image.new('RGB',(W,H),(0,0,0));A=Image.new('L',(W,H),0);D=Image.new('L',(W,H),0);d=ImageDraw.Draw(D);x=0;k=0
    while x+cw<=W+4:
        y=20
        while y<H:
            S=int(cw*R.uniform(.80,1.0));c,ins,L=glyph(chr(R.choice(G)),S,R.choice(PAL));z=min(1,(cw-26)/c.width)
            if z<1:c,ins,L=[i.resize((int(i.width*z),int(i.height*z)),1) for i in(c,ins,L)]
            if y+c.height>H:break
            p=(x+(cw-c.width)//2,y);C.paste(c,p,ins);A.paste(ins,p,ins);D.paste(ins.point(lambda v:v*150//255),p,ins);D.paste(255,p,L);y+=c.height+int(cw*.02)
        d.rectangle((x-3,0,x+3,H),fill=255);x+=cw
    C.save(path+'c.png');A.filter(ImageFilter.GaussianBlur(1)).save(path+'a.png');D.filter(ImageFilter.GaussianBlur(1.6)).save(path+'h.png')
make(2048,2048,146,'o/mu');make(1024,2048,128,'o/co')
i=Image.open('o/muc.png');a=Image.open('o/mua.png');o=Image.new('RGB',i.size,'#d8b478');o.paste(i,(0,0),a);o.resize((800,800)).save('/home/claude/shots/m.png')
