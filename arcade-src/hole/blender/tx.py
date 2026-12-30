# 瓦、漆喰、地面の絵
import numpy as np,glob,shutil
from PIL import Image,ImageEnhance as E,ImageFilter
W='/home/claude/hole/pub/t/';PH='/home/claude/dl/ph/';r=np.random.default_rng(4);Z=512
def nz(z,o=5,s=4):
    a=np.zeros((z,z))
    for i in range(o):
        n=s*2**i;g=r.random((n,n));g=np.pad(g,((0,1),(0,1)),'wrap');a+=np.asarray(Image.fromarray((g*255).astype('uint8')).resize((z+z//n,z+z//n),3)).astype(float)[:z,:z]/255/2**i
    return (a-a.min())/(a.max()-a.min())
def nor(h,k):
    dx=np.roll(h,-1,1)-np.roll(h,1,1);dy=np.roll(h,-1,0)-np.roll(h,1,0);n=np.stack([-dx*k,dy*k,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1)[...,None];return Image.fromarray(((n*.5+.5)*255).astype('uint8'))
sv=lambda a,n,q=88:(a if isinstance(a,Image.Image) else Image.fromarray(np.clip(a*255,0,255).astype('uint8'))).save(W+n+'.webp',quality=q)
# 半筒瓦。横8列、縦5段
y,x=np.mgrid[0:Z,0:Z]/Z;c=x*8;ro=y*5;u=c%1;v=ro%1;ci=np.floor(c).astype(int)%8;ri=np.floor(ro).astype(int)%5
rd=r.random((5,8));t=rd[ri,ci];round_=np.sqrt(np.clip(1-((u-.5)/.5)**2,0,1));h=round_*.55+(1-v)*.0+v*.35;edge=np.clip((v-.0)/.10,0,1);h=h*(.8+.2*edge)
base=np.stack([.70+.16*(t-.5),.345+.12*(t-.5),.205+.09*(t-.5)],-1);g=nz(Z,5,8);ao=np.clip(round_*1.15,.32,1)*np.where(v<.07,.45,1)*(.82+.18*v);moss=np.clip((nz(Z,4,4)-.62)*2.5,0,1)[...,None]
col=base*ao[...,None]*(.75+.5*g[...,None]);col=col*(1-moss*.45)+np.array([.42,.38,.24])*moss*.45*ao[...,None];sv(col[::-1],'roof',86);sv(nor(h[::-1]*14,1.0),'roofn',90)
# 漆喰
g=nz(Z,6,4);f=nz(Z,4,32);st=np.clip(.88+.13*(g-.5)+.10*(f-.5),0,1);cr=np.clip((nz(Z,5,6)-.72)*4,0,1);col=np.stack([st,st*.985,st*.955],-1)*(1-.16*cr[...,None]);sv(col,'wall',84);sv(nor((f*2.2+nz(Z,3,64)*1.2-cr*1.5),1.0),'walln',88)
def t(p,o,z=1024,q=82,br=1,sat=1,co=1):
    i=Image.open(glob.glob(PH+p+'*_diff_1k*')[0]).convert('RGB').resize((z,z),1);i=E.Contrast(E.Color(E.Brightness(i).enhance(br)).enhance(sat)).enhance(co);i.save(W+f'{o}.webp',quality=q);Image.open(glob.glob(PH+p+'*_nor_gl_1k*')[0]).convert('RGB').resize((z//2,z//2),1).save(W+f'{o}n.webp',quality=86)
t('stone/cobblestone_floor_04/1k/','cob',1024,80);t('stone/floor_pattern_01/1k/','plaza',1024,80);t('ground2/grass_ground/1k/','grass',512,80,1.35,1.1);t('ground1/coast_sand_01/1k/','sand',512,82);t('stone4/stone_block_wall/1k/','stone',512,84)
i=np.asarray(Image.open(W+'stone.webp').convert('RGB')).astype(float);g=i.mean(-1);g=(g-g.mean())/g.std();g=np.clip(.80+.085*g,.35,1);sv(np.stack([g,g*.985,g*.95],-1),'stone',84)
shutil.copy('/home/claude/snake/pub/t/noise.webp',W+'noise.webp')
o=Image.new('RGB',(1500,600))
for i,n in enumerate(('roof','wall','cob','plaza','grass','sand','stone','roofn','men')):o.paste(Image.open(W+n+'.webp').convert('RGB').resize((290,290)),(300*(i%5),300*(i//5)))
o.save('/home/claude/shots/tx.png')
