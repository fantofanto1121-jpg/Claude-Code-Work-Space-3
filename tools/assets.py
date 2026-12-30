# 写真(PIECE BY PIECE の素材)を切り出し、紙の地模様を作る。 python3 tools/assets.py <piece-by-pieceのフォルダ>
import sys,re,json,random
from PIL import Image,ImageFilter,ImageOps
P=sys.argv[1];D=json.loads(re.search(r'PICDATA=(\[.*?\]);',open(P+'/pics.js').read(),re.S).group(1).replace(',\n]','\n]'))
S=open('src/words.js').read();ids=[int(x) for a in re.findall(r'pics:\[([\d,]+)\]',S) for x in a.split(',')]
src=[l.split('\t') for l in open(P+'/SOURCES.txt').read().splitlines()];by={r[0]:r for r in src}
meta={}
for i in ids:
    q=i%4;x,y=(q%2)*1440,(q//2)*1440;d=D[i];im=Image.open(f'{P}/p{i//4}.webp').convert('RGB').crop((x,y,x+d[3],y+d[4]))
    im=ImageOps.fit(im,(1000,750),Image.LANCZOS);im.save(f'word-atlas/img/p{i}.webp',quality=72,method=6)
    im.resize((280,210),Image.LANCZOS).save(f'word-atlas/img/t{i}.webp',quality=74,method=6)
    meta[i]=[d[1],d[5] if len(d)>5 else '',by[d[0]][3]]
open('src/pics.js','w').write('export const PICS='+json.dumps(meta,ensure_ascii=False,separators=(',',':'))+';\n')
open('word-atlas/SOURCES.txt','w').write('写真・絵の出典(すべて商用利用可)\n'+'\n'.join('\t'.join([f'p{i}',*by[D[i][0]][1:]]) for i in ids)+'\n')
random.seed(7);N=256
def noise(s,b):
    im=Image.new('L',(s,s));im.putdata([random.randint(0,255) for _ in range(s*s)]);t=Image.new('L',(s*3,s*3))
    for i in range(3):
        for j in range(3):t.paste(im.resize((s,s)),(i*s,j*s))
    return t.filter(ImageFilter.GaussianBlur(b)).crop((s,s,s*2,s*2))
a,b=noise(N,.6),noise(N,9)
paper=Image.new('RGB',(N,N));pa,pb=a.load(),b.load()
for y in range(N):
    for x in range(N):
        v=(pa[x,y]-128)*.11+(pb[x,y]-128)*.35;paper.putpixel((x,y),(int(246+v),int(240+v),int(226+v*1.1)))
paper.save('word-atlas/img/paper.webp',quality=82)
print(len(ids),'pics')
