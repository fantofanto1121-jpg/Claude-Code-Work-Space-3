from PIL import Image,ImageFilter,ImageEnhance as E,ImageDraw,ImageChops
import numpy as np,random,os,sys
O='o/';T='../pub/t/'
def sh(m,z,s,dy=.05,a=150):
    m=m.convert('RGBA').resize((s,s),1);c=Image.new('RGBA',(z,z));p=(z-s)//2;al=Image.new('L',(z,z));al.paste(m.getchannel('A'),(p,p+int(z*dy)));al=al.filter(ImageFilter.GaussianBlur(z*.03)).point(lambda v:v*a//255);c.putalpha(al);c.alpha_composite(m,(p,p-int(z*.01)));return c
A=Image.new('RGBA',(160*12,160*6))
for j,k in enumerate(('ruby','emer','sapp','topa','amet','diam')):
    for i in range(12):
        m=Image.open(f'{O}{k}{i:02d}.png').convert('RGBA')
        if k=='topa':
            a=np.asarray(m).astype(float);a[...,1]=np.clip(a[...,1]*1.45+18,0,255);a[...,0]=np.clip(a[...,0]*1.08,0,255);m=Image.fromarray(a.astype('uint8'))
        r=m.getchannel('A');rgb=E.Brightness(m.convert('RGB')).enhance(1.12);m=rgb.convert('RGBA');m.putalpha(r);A.paste(sh(m,160,166 if k!='topa' else 170),(160*i,160*j))
A.save(T+'gems.webp',quality=90,method=6)
z=200;B=Image.new('RGBA',(z*6,z*3));L=['scar','r0','r1','r2','r3','r4','ah','av','fire','disk','bl1','bl2','bl3','chain','corner','edge']
gl=Image.open('/home/claude/nile/b/o/muh.png')
for i,k in enumerate(L):
    m=Image.open(O+k+'.png').convert('RGBA')
    if k=='edge':B.paste(m.resize((200,160),1),(i%6*z,i//6*z+20));continue
    if k[:2]=='bl' and k!='bl3':
        from PIL import ImageFont
        f=ImageFont.truetype('/home/claude/dl/hiero.ttf',118);g=Image.new('L',m.size);d=ImageDraw.Draw(g);c=chr(0x132f9 if k=='bl1' else 0x13080);b=f.getbbox(c);d.text(((m.width-b[0]-b[2])/2,(m.height-b[1]-b[3])/2),c,font=f,fill=255,stroke_width=2,stroke_fill=255);w=Image.new('RGBA',m.size,'#fff0cc');w.putalpha(ImageChops.offset(g,2,3).point(lambda v:v//2));al=m.getchannel('A');m.alpha_composite(w);w=Image.new('RGBA',m.size,'#6a4420');w.putalpha(g.point(lambda v:v*200//255));m.alpha_composite(w)
    s=dict(corner=200,chain=200,bl1=204,bl2=204,bl3=204).get(k,196);B.paste(m.resize((200,200),1) if k in('corner','chain') else sh(m,200,s,.045,165),(i%6*z,i//6*z))
# 砂
S=Image.open('/home/claude/dl/ph/ground1/coast_sand_01/1k/textures/coast_sand_01_diff_1k.jpg') if os.path.exists('/home/claude/dl/ph/ground1/coast_sand_01/1k/textures/coast_sand_01_diff_1k.jpg') else None
if S is None:
    import glob;S=Image.open(glob.glob('/home/claude/dl/ph/ground1/coast_sand_01/1k/**/*diff*',recursive=True)[0])
S=S.convert('RGB').crop((100,100,500,500)).resize((200,200),1)
R=np.random.default_rng(3)
for n in(0,1):
    g=np.asarray(S).astype(float);g=g/g.mean((0,1))*np.array([232,190,122])*(1.0 if n else .93);nz=np.asarray(Image.fromarray((R.random((9,9))*255).astype('uint8')).resize((200,200),3)).astype(float)/255-.5;y,x=np.mgrid[0:200,0:200]/199-.5;rp=np.sin((x*3+y*9+nz*2.5)*6)*7*(1.4 if n else 1);g+=rp[...,None];m=.5-np.maximum(abs(x),abs(y));a=np.clip((m*200-1+nz*6)/5,0,1);sd=np.clip(m*200/16,0,1);g*=(.74+.26*sd)[...,None] if n else 1;a*=1 if n else np.clip(.80+nz*.55,0,1)
    B.paste(Image.fromarray(np.dstack([np.clip(g,0,255),a*255]).astype('uint8'),'RGBA'),((16+n)%6*z,(16+n)//6*z))
B.save(T+'obj.webp',quality=92,method=6)
import glob
s=Image.open(glob.glob('/home/claude/dl/ph/stone/granite_tile/1k/**/*diff*',recursive=True)[0]).convert('L');a=np.asarray(s.resize((512,512),1)).astype(float);a=np.clip((a-a.mean())/a.std()*26+205,90,255);Image.fromarray(a.astype('uint8')).convert('RGB').save(T+'stone.webp',quality=82)
for k in 'pl':
    f=f'{O}bg{k}f.png';f=f if os.path.exists(f) else f'{O}bg{k}t.png'
    if os.path.exists(f):Image.open(f).convert('RGB').resize((1000,2000) if k=='p' else (1800,832),1).filter(ImageFilter.UnsharpMask(2,60,2)).save(T+f'bg{k}.webp',quality=84)
print(os.listdir(T))
