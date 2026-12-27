# 各ゲームの絵を、一覧で使う大きさにそろえる
from PIL import Image, ImageDraw
import sys
H='/home/claude/';O=H+'site/lapbit/img/';W=H+'w/';G=H+'g/';M=G+'mini/'
def op(f):
    i=Image.open(f)
    if i.mode in('RGBA','LA','P'):
        i=i.convert('RGBA')
    return i
def save(i,n,w,h,q=84):
    i=i.convert('RGB');r=max(w/i.width,h/i.height)
    if r!=1:i=i.resize((round(i.width*r),round(i.height*r)),Image.LANCZOS)
    x=(i.width-w)//2;y=(i.height-h)//2;i.crop((x,y,x+w,y+h)).save(O+n+'.webp',quality=q,method=6)
sq={'shogi':W+'next-move/next-move/img/','reversi':W+'reversi/reversi/img/','chess':W+'chess/chess/img/','igo':W+'igo/igo/img/','girigiri':W+'girigiri/girigiri/img/','momonga':W+'momonga-swing/momonga-swing/img/','niceshot':W+'nice-shot/nice-shot/img/','think':G+'think-twice/think-twice/img/','half':G+'hue-by-hue/hue-by-hue/','piece':G+'piece-by-piece/piece-by-piece/','color':G+'color-sort/color-sort/','sudoku':G+'sudoku/sudoku/','hitofude':G+'hitofude/hitofude/','hitofude2':G+'hitofude2/hitofude2/','hitofude3':G+'hitofude3/hitofude3/','soranori':G+'sora/soranori/','gear':M+'パーツドラフト・ミニレース/assets/icon/','neko':M+'みんなのねこの庭/assets/icon/'}
for n,d in sq.items():
    i=op(d+'icon-512.png')
    if i.mode=='RGBA':
        c=i.getpixel((256,14))[:3];b=Image.new('RGBA',i.size,c+(255,));b.alpha_composite(i);i=b
    save(i,n,512,512)
S=H+'s/'
save(op(S+'x_arrow2.png').crop((135,900,1035,1800)),'arrow',512,512)
save(op(S+'k1.png').crop((50,665,825,1440)),'desktoy',512,512)
def wide(i,n,box=None):save(i.crop(box) if box else i,n+'-w',1040,520,82)
wide(op(W+'next-move/next-move/img/hero-wide.webp'),'shogi',(560,180,1920,860))
wide(op(W+'chess/chess/img/hero-wide.webp'),'chess',(600,150,1920,810))
wide(op(W+'momonga-swing/momonga-swing/img/og.jpg'),'momonga')
wide(op(M+'パーツドラフト・ミニレース/assets/icon/og.jpg'),'gear')
wide(op(S+'x_cat.png'),'neko',(340,728,1280,1198))
b=Image.new('RGB',(1040,520))
for k,n in enumerate(['billiards','golf','hockey','pong']):
    i=op(W+f'nice-shot/nice-shot/img/{n}.webp').convert('RGB');h=900;w=450;y={'billiards':300,'golf':330,'hockey':300,'pong':300}[n]
    x=(900-675)//2;i=i.crop((x,0,x+675,1350)).resize((260,520),Image.LANCZOS);b.paste(i,(k*260,0))
b.save(O+'niceshot-w.webp',quality=84,method=6)
# ロゴの文字(バナーから背景を抜く)
i=Image.open(W+'next-move/next-move/img/lapbit.png').convert('RGB').crop((590,148,1208,372));bg=(34,44,69)
o=Image.new('RGBA',i.size)
for y in range(i.height):
    for x in range(i.width):
        p=i.getpixel((x,y))
        if y>180 and x>360: continue
        gold=(p[0]-p[2])>90
        f=(211,162,63) if gold or (505<x<540 and y<40) else (244,241,234)
        a=max(0,min(1,(p[0]-bg[0])/(f[0]-bg[0])))
        if a>.25:o.putpixel((x,y),f+(round(a*255),))
o.save(O+'word.webp',lossless=True)
# アイコン
def mark(s,pad):
    k=4;S_=s*k;i=Image.new('RGB',(S_,S_),bg);d=ImageDraw.Draw(i);u=S_*(1-2*pad)/243;t=S_*pad
    r=lambda x,y,w,rad,c:d.rounded_rectangle([t+x*u,t+y*u,t+(x+w)*u,t+(y+w)*u],rad*u,fill=c)
    r(0,0,167,42,(244,241,234));r(76,76,167,42,(211,162,63))
    x0=t+76*u;x1=t+167*u;d.rectangle([x0,x0,x1,x1],fill=(211,162,63))
    leaf=Image.new('L',i.size,0);e=ImageDraw.Draw(leaf);e.rounded_rectangle([x0,x0,x1,x1],42*u,fill=255);e.rectangle([(x0+x1)/2,x0,x1,(x0+x1)/2],fill=255);e.rectangle([x0,(x0+x1)/2,(x0+x1)/2,x1],fill=255)
    A=Image.new('RGB',i.size,(244,241,234));m=Image.new('L',i.size,0);f=ImageDraw.Draw(m);f.rectangle([x0,x0,x0+42*u,x0+42*u],fill=255);i.paste(A,(0,0),m)
    i.paste(bg,(0,0),leaf);r(99,99,45,12,(211,162,63));return i.resize((s,s),Image.LANCZOS)
for n,s,p in[('icon-512',512,.18),('icon-192',192,.18),('apple-touch-icon',180,.18),('favicon',64,.06)]:mark(s,p).save(O+n+'.png')
