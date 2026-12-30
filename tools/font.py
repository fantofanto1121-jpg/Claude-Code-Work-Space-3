# python3 tools/font.py <node_modules> … 画面で使う字だけの書体を toride/font/ に作る
import sys,os,glob,tempfile
from fontTools.ttLib import TTFont
from fontTools import subset,merge
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));NM=sys.argv[1];os.makedirs(root+'/toride/font',exist_ok=True)
text=''.join(open(f,encoding='utf8').read() for f in glob.glob(root+'/src/*') if not f.endswith('.rules'))
text+=''.join(map(chr,[*range(32,127),*range(0x3000,0x30ff),*range(0xff01,0xff5f)]))+'×「」…・'
for pkg,pat,out in[('line-seed-jp','line-seed-jp-*-400-normal*.woff2','ui-400'),('line-seed-jp','line-seed-jp-*-700-normal*.woff2','ui-700'),('dela-gothic-one','dela-gothic-one-*-400-normal.woff2','head')]:
    need={ord(c) for c in text if ord(c)>31};fs=[]
    for f in sorted(glob.glob(f'{NM}/@fontsource/{pkg}/files/{pat}')):
        t=TTFont(f);have=need&set(t.getBestCmap())
        if not have:continue
        need-=have;o=subset.Options();o.layout_features=['palt','kern'];s=subset.Subsetter(o);s.populate(unicodes=have);s.subset(t);t.flavor=None
        p=tempfile.mktemp('.ttf');t.save(p);fs.append(p)
    m=merge.Merger().merge(fs) if len(fs)>1 else TTFont(fs[0]);m.flavor='woff2';m.save(f'{root}/toride/font/{out}.woff2');print(out,os.path.getsize(f'{root}/toride/font/{out}.woff2'))
