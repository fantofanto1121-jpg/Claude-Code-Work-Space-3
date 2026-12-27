import json,math
M=json.load(open('meta.json'))
M=json.load(open('meta2.json'))+[m for m in M if m[3]>=8]
import collections; print(len(M),collections.Counter(m[2] for m in M),min(m[4] for m in M))
open('site/pics.js','w').write('// [id, 名前, 分類, 塗る場所の数, 色の数, 作者]\nconst PICDATA=[\n'+',\n'.join(json.dumps(m,ensure_ascii=False) for m in M)+'\n];\n')
fs=open('list.txt').read().split('\n'); src={r[0]:r for r in (l.split('\t') for l in open('../prev/piece-by-piece/SOURCES.txt')) }
rows=[l.rstrip('\n').split('\t') for l in open('../prev/piece-by-piece/SOURCES.txt')][1:]
o='id\ttitle\tcredit\tlicense\tsource file\n'
for m in M:
    k=int(m[0][1:])
    if m[0][0]=='e': o+=f"{m[0]}\t{m[1]}\tRen'Py demo artwork (Deji, Mugenjohncel and others); composited and recolored\tMIT\thttps://github.com/renpy/renpy\n"; continue
    if m[0][0]=='m': o+=f'{m[0]}\t{m[1]}\tAlphonse Mucha (1860-1939); cropped\tPublic domain\thttps://github.com/kohlerryan/Alphonse_Mucha\n'; continue
    o+= f'{m[0]}\t{m[1]}\tOpen Clip Art Library 0.18\tPublic domain\t{fs[k].split("/svg/")[1]}\n' if m[0][0]=='c' else f'{m[0]}\t{m[1]}\t{m[5]}\tPublic domain\t{rows[k][4]}\n'
o+='\n'.join('\t'.join(r) for r in rows if r[0]=='BGM')+'\nSE\tMarimba, Concert Harp, Glockenspiel (repitched)\tVCSL, Versilian Studios LLC\tCC0\thttps://github.com/sgossner/VCSL\n'
o+='\n'+open('mit.txt').read()
open('site/SOURCES.txt','w').write(o)
ids={m[0] for m in M}
import glob,os
for f in glob.glob('site/[adt]/*'):
    if os.path.basename(f).split('.')[0] not in ids: os.unlink(f)
for f in('site/index.html',): s=open(f).read().replace('239枚',f'{len(M)}枚'); open(f,'w').write(s)
ic=[{"src":"icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]
json.dump({"name":"HALF PAINTED","short_name":"Half Painted","description":f"番号の色をタップして塗る、{len(M)}枚の塗り絵","lang":"ja","start_url":"./","scope":"./","display":"standalone","orientation":"any","background_color":"#222c45","theme_color":"#c9e3ea","icons":ic},open('site/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
