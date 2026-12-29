# 横長の絵(一覧用 960x540 → img/<id>-c.webp)と、トップの大きな絵(img/top-<id>.webp)を作る
from PIL import Image,ImageOps,ImageFilter
H='/home/claude/';G=H+'g/';S=H+'s/';M=G+'mini/';O=H+'site/lapbit/img/';B=G+'chess/chess/'
op=lambda f:Image.open(f)
def fit(i,w,h,cx=.5,cy=.5):
    i=i.convert('RGB');r=max(w/i.width,h/i.height);i=i.resize((round(i.width*r),round(i.height*r)),Image.LANCZOS)
    x=round((i.width-w)*cx);y=round((i.height-h)*cy);return i.crop((x,y,x+w,y+h))
def card(n,i):i.save(O+n+'-c.webp',quality=84,method=6)
def ext(n,mirror=False):
    """正方形の絵の背景を左右にのばす"""
    i=op(O+n+'.webp').convert('RGB').resize((540,540),Image.LANCZOS);o=Image.new('RGB',(960,540));f=ImageOps.mirror(i)
    if mirror:o.paste(f,(-330,0));o.paste(f,(750,0))
    else:o.paste(i.crop((0,0,3,540)).resize((212,540)),(0,0));o.paste(i.crop((537,0,540,540)).resize((212,540)),(748,0))
    o.paste(i,(210,0));return o
P=M+'パーツドラフト・ミニレース/assets/'
for n in('color','sudoku','hitofude','hitofude2','hitofude3','think'):card(n,ext(n))
i=op(O+'soranori.webp').convert('RGB').resize((540,540),Image.LANCZOS);o=Image.new('RGB',(960,540));o.paste(i.crop((0,0,3,540)).resize((422,540)),(0,0));o.paste(i,(420,0));card('soranori',o)  # 左の空と丘をのばす
card('gear',fit(op(O+'gear-w.webp'),960,540))
for n,d in(('shogi','shogi'),('chess','chess'),('igo','go'),('reversi','reversi')):card(n,fit(op(B+d+'/img/hero-wide.webp').crop((620,150,1920,881)),960,540))
card('momonga',fit(op(S+'y_momo.png').crop((760,120,1760,683)),960,540))
card('piece',fit(op(S+'y_piece.png').crop((700,150,1900,825)),960,540))
card('half',fit(op(O+'half.webp').crop((0,130,512,418)),960,540))
card('girigiri',fit(op(G+'girigiri/girigiri/img/hero-wide.webp').crop((130,60,672,365)),960,540))
card('niceshot',fit(op(O+'niceshot-w.webp'),960,540))
card('neko',fit(op(S+'x_cat.png').crop((340,905,1240,1200)),960,540,.5,1))
card('desktoy',fit(op(S+'k1.png').crop((60,560,1160,1179)),960,540))
# くずして合体、いろわけカフェ
N=G+'new/';k=N+'kuzushite-gattai/kuzushite-gattai/img/';save=lambda n,i:i.convert('RGB').save(O+n+'.webp',quality=86,method=6)
save('kuzushi',op(k+'icon-512.png'))
o=op(k+'wall.webp').convert('RGBA').crop((0,0,800,450)).resize((960,540),Image.LANCZOS);a=op(k+'awn.webp').convert('RGBA');a=a.crop((0,60,1920,a.height)).resize((960,(a.height-60)//2),Image.LANCZOS);f=op(k+'hero.webp').convert('RGBA');f=f.resize((760,round(760*f.height/f.width)),Image.LANCZOS)
o.alpha_composite(f.crop((0,0,760,540-15)),(100,15));o.alpha_composite(a,(0,0));card('kuzushi',o.convert('RGB'))
c=op(S+'y_cafe.png').convert('RGB');X=c.width/390
card('cafe',fit(c.crop(tuple(round(v*X) for v in(22,208,368,402.6))),960,540));save('cafe',fit(c.crop(tuple(round(v*X) for v in(28,190,362,524))),512,512))
W,h=2200,1238;top=lambda n,i,q=80:i.convert('RGB').save(O+f'top-{n}.webp',quality=q,method=6)
i=fit(ImageOps.mirror(op(P+'pic/course4.webp').convert('RGB')).crop((0,0,1000,470)),W,h,.5,0);e=Image.new('L',(W,h));e.paste(255,(W//2+120,round(h*.62),W,h));i=Image.composite(ImageOps.mirror(i),i,e.filter(ImageFilter.GaussianBlur(40))).filter(ImageFilter.GaussianBlur(5)).convert('RGBA')
sh=Image.new('RGBA',(W,h),(20,26,44,0));g=Image.new('L',(1,h));[g.putpixel((0,y),max(0,int((y-h*.55)/(h*.45)*190))) for y in range(h)];sh.putalpha(g.resize((W,h)));i.alpha_composite(sh)
L=op(P+'pic/lineup.webp').convert('RGBA');L=L.resize((1560,round(1560*L.height/L.width)),Image.LANCZOS);i.alpha_composite(L,(W-1560-20,h-L.height-70));top('gear',i)
g=op(P+'icon/logo.webp').convert('RGBA');g=g.crop(g.getbbox());g.resize((900,round(900*g.height/g.width)),Image.LANCZOS).save(O+'gear-logo.webp',quality=88,method=6)
top('shogi',op(B+'shogi/img/hero-wide.webp'),84);top('momonga',op(S+'y_momo.png'));top('piece',op(S+'y_piece.png'))
o=Image.new('RGB',(2000,1125))
for k,n in enumerate(['billiards','golf','hockey','pong']):o.paste(fit(op(G+f'nice-shot/nice-shot/img/{n}.webp'),500,1125),(k*500,0))
top('niceshot',o)
