import json,math
M=json.load(open('meta.json'))
M=[m for m in M if m[3]>=8]
import collections; print(len(M),collections.Counter(m[2] for m in M),min(m[4] for m in M))
open('site/pics.js','w').write('// [id, 名前, 分類, 塗る場所の数, 色の数, 作者]\nconst PICDATA=[\n'+',\n'.join(json.dumps(m,ensure_ascii=False) for m in M)+'\n];\n')
fs=open('list.txt').read().split('\n'); src={r[0]:r for r in (l.split('\t') for l in open('../prev/piece-by-piece/SOURCES.txt')) }
rows=[l.rstrip('\n').split('\t') for l in open('../prev/piece-by-piece/SOURCES.txt')][1:]
o='id\ttitle\tcredit\tlicense\tsource file\n'
for m in M:
    k=int(m[0][1:])
    o+= f'{m[0]}\t{m[1]}\tOpen Clip Art Library 0.18\tPublic domain\t{fs[k].split("/svg/")[1]}\n' if m[0][0]=='c' else f'{m[0]}\t{m[1]}\t{m[5]}\tPublic domain\t{rows[k][4]}\n'
o+='\n'.join('\t'.join(r) for r in rows if r[0] in('BGM','SE'))+'\n'
open('site/SOURCES.txt','w').write(o)
ids={m[0] for m in M}
import glob,os
for f in glob.glob('site/[adt]/*'):
    if os.path.basename(f).split('.')[0] not in ids: os.unlink(f)
for f in('site/index.html',): s=open(f).read().replace('246枚',f'{len(M)}枚'); open(f,'w').write(s)
ic=[{"src":"icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]
json.dump({"name":"HUE BY HUE","short_name":"Hue by Hue","description":f"番号の色をタップして塗る、{len(M)}枚の塗り絵","lang":"ja","start_url":"./","scope":"./","display":"standalone","orientation":"any","background_color":"#222c45","theme_color":"#c9e3ea","icons":ic},open('site/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
# アイコン:塗りかけの花
P=['#f5c044','#fff','#2f8f83','#f5c044','#fff','#2f8f83']; N={1:'2',4:'2'}
g=''
for i,c in enumerate(P):
    g+=f'<path transform="rotate({i*60} 256 256)" d="M256 250C196 214 178 150 196 104C208 72 236 58 256 58C276 58 304 72 316 104C334 150 316 214 256 250Z" fill="{c}" stroke="#1c2b47" stroke-width="15" stroke-linejoin="round"/>'
for i,n in N.items():
    a=math.radians(i*60-90); g+=f'<text x="{256+132*math.cos(a):.0f}" y="{256+132*math.sin(a)+25:.0f}" font-family="Bowlby One" font-size="70" text-anchor="middle" fill="#1c2b47">{n}</text>'
g+='<circle cx="256" cy="256" r="47" fill="#fff" stroke="#1c2b47" stroke-width="15"/>'
open('icon.html','w').write(f'<style>@font-face{{font-family:"Bowlby One";src:url(site/bowlby.woff2)}}*{{margin:0}}</style><svg width=512 height=512 viewBox="0 0 512 512"><rect width=512 height=512 fill="#d9472b"/>{g}</svg>')
