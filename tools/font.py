# 使う文字だけの書体を作る
import sys,glob,re,tempfile
from fontTools.ttLib import TTFont
from fontTools import subset,merge
NM=sys.argv[1];S=''.join(open(f).read() for f in ('src/index.html','src/app.js','src/net.js','src/scene.js'))
ch={ord(c) for c in set(S)|set(chr(i) for i in range(32,127))|set('、。「」・()!?ぁあぃいぅうぇえぉおかがきぎくぐけげこごさざしじすずせぜそぞただちぢっつづてでとどなにぬねのはばぱひびぴふぶぷへべぺほぼぽまみむめもゃやゅゆょよらりるれろわをんーゔ') if ord(c)>31}
ch|=set(range(0x30A1,0x30F7))
def cut(f,need):
    t=TTFont(f);have=need&set(t.getBestCmap())
    if not have:return None,have
    o=subset.Options();o.layout_features=['palt','kern','tnum','lnum'];s=subset.Subsetter(o);s.populate(unicodes=have);s.subset(t);return t,have
for w,n in ((400,'r'),(800,'b')):
    fs=[];need=set(ch)
    for f in sorted(glob.glob(f'{NM}/@fontsource/line-seed-jp/files/line-seed-jp-*-{w}-normal*.woff2')):
        t,have=cut(f,need)
        if not t:continue
        need-=have;t.flavor=None;p=tempfile.mktemp('.ttf');t.save(p);fs.append(p)
    m=merge.Merger().merge(fs);m.flavor='woff2';m.save(f'kasane/font/seed-{n}.woff2')
t,_=cut(f'{NM}/@fontsource/fraunces/files/fraunces-latin-700-normal.woff2',set(range(32,127)));t.flavor='woff2';t.save('kasane/font/num.woff2')
