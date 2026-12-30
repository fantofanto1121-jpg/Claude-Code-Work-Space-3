# 使う文字だけの書体を作る
import sys,glob,tempfile
from fontTools.ttLib import TTFont
from fontTools import subset,merge
NM=sys.argv[1];S=''.join(open(f,encoding='utf-8').read() for f in ('src/index.html','src/app.js','src/net.js','src/words.js','src/pics.js','src/logic.js'))
kana={*range(0x3041,0x3097),*range(0x30A1,0x30FD)}
ch={ord(c) for c in S if ord(c)>31}|set(range(32,127))|kana|{ord(c) for c in '、。「」・()!?…○★？'}
def cut(f,need):
    t=TTFont(f);have=need&set(t.getBestCmap())
    if not have:return None,have
    o=subset.Options();o.layout_features=['palt','kern','tnum','lnum'];s=subset.Subsetter(o);s.populate(unicodes=have);s.subset(t);return t,have
def build(pkg,w,out,need,sub):
    fs=[];need=set(need)
    for f in sorted(glob.glob(f'{NM}/@fontsource/{pkg}/files/{pkg}-{sub}-{w}-normal.woff2')):
        t,have=cut(f,need)
        if not t:continue
        need-=have;t.flavor=None;p=tempfile.mktemp('.ttf');t.save(p);fs.append(p)
    m=merge.Merger().merge(fs) if len(fs)>1 else TTFont(fs[0]);m.flavor='woff2';m.save('word-atlas/font/'+out)
build('line-seed-jp',400,'seed-r.woff2',ch,'*');build('line-seed-jp',800,'seed-b.woff2',ch,'*')
build('klee-one',600,'klee.woff2',kana|{ord(c) for c in ' …○？'},'*')
build('fraunces',700,'fraunces.woff2',set(range(32,127)),'latin')
