import glob,tempfile,os
from fontTools.ttLib import TTFont
from fontTools import subset,merge
ch=set(open('src/index.html').read()+open('src/app.js').read())|set('0123456789')
for w,n in((400,'r'),(800,'b')):
    fs=[];need={ord(c) for c in ch if ord(c)>31}
    for f in sorted(glob.glob(f'node_modules/@fontsource/line-seed-jp/files/line-seed-jp-*-{w}-normal*.woff2')):
        t=TTFont(f);have=need&set(t.getBestCmap())
        if not have:continue
        need-=have;s=subset.Subsetter(subset.Options());s.populate(unicodes=have);s.subset(t);t.flavor=None
        p=tempfile.mktemp('.ttf');t.save(p);fs.append(p)
    m=merge.Merger().merge(fs);m.flavor='woff2';m.save(f'out/font/seed-{n}.woff2')
