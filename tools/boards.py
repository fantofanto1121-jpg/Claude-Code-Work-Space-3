# 15路の盤の画像(平面)。自作の木目に線を引く
from PIL import Image,ImageDraw,ImageEnhance,ImageStat
G='/home/claude/go/igo/img/'
S,n=1300,15
u=9.6/(n-1+1.44); k=S/9.6; c=u*k; o=.22*u*k
for t in ['kaya','dark']:
    ref=Image.open(G+f'board-{t}-13.webp').convert('RGB')
    im=ref.crop((6,6,1294,1294)).resize((S,S))
    # 13路の線が入らないよう、木目は wood.webp から取り、色だけ13路の盤に合わせる
    w=Image.open(G+'wood.webp').convert('RGB').resize((S,S),Image.LANCZOS)
    a,b=ImageStat.Stat(w).mean,ImageStat.Stat(ref.crop((20,20,60,1280))).mean
    w=Image.merge('RGB',[ch.point(lambda v,i=i:int(min(255,v*b[i]/a[i]))) for i,ch in enumerate(w.split())])
    big=w.resize((S*2,S*2),Image.LANCZOS);d=ImageDraw.Draw(big)
    p=lambda i:(o+(i+.5)*c)*2
    ink=(48,30,8)
    for i in range(n):
        wd=7 if i in(0,14) else 4
        d.line([p(0)-wd/2,p(i),p(14)+wd/2,p(i)],fill=ink,width=wd); d.line([p(i),p(0),p(i),p(14)],fill=ink,width=wd)
    for x,y in [(3,3),(11,3),(7,7),(3,11),(11,11)]:
        d.ellipse([p(x)-11,p(y)-11,p(x)+11,p(y)+11],fill=ink)
    d.line([0,2,S*2,2],fill=(255,226,170),width=6);d.line([2,0,2,S*2],fill=(250,214,150),width=6)
    d.line([0,S*2-5,S*2,S*2-5],fill=(120,76,30),width=10);d.line([S*2-5,0,S*2-5,S*2],fill=(135,88,36),width=10)
    big.resize((S,S),Image.LANCZOS).save(f'gomoku/img/board-{t}-15.webp',quality=90)
