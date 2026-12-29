# ページを組み立て、使う文字だけの書体を作る
import json,glob,re,sys,os,shutil,tempfile
S='/home/claude/site/src/';O='/home/claude/site/lapbit/';sys.path.insert(0,S)
from games import GAMES
from pack import pack,css
N=len(GAMES);U='https://games.lapbit.workers.dev/'  # 公開URL(末尾は/)
K=('id','name','sub','text','url','k','mode');L=[dict(zip(K,g)) for g in GAMES]
for g in L:
    if not g['url'].startswith('http'):g['url']='/'+g['url']
by={g['id']:g for g in L};ids=[g['id'] for g in L]
F=[('p','パズル'),('b','ボードゲーム'),('a','アクション'),('f','友達と'),('l','LapBitアカウント')]
WORDS={'shogi':'将棋 しょうぎ','igo':'いご 碁','chess':'ちぇす','reversi':'オセロ','niceshot':'ナイスショット 玉突き ゴルフ ホッケー ピンポン','half':'塗り絵 ハーフペインテッド','think':'シンクトワイス なぞなぞ 脳トレ クイズ','piece':'ピースバイピース パズル','color':'カラーソート 色分け','sudoku':'すうどく ナンプレ','gear':'車 くるま レース','neko':'猫','arrow':'やじるし','soranori':'空 風船','momonga':'モモンガ','hitofude':'一筆書き','hitofude2':'一筆書き','hitofude3':'一筆書き'}
I=lambda d,w=2.4:f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
FIND=I('<circle cx="10.5" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>');DICE=I('<path d="M4 10a8.200 8.200 0 0 1 14.500-3.200L20 8.500M20 3.500v5h-5M20 14a8.200 8.200 0 0 1-14.500 3.200L4 15.500M4 20.500v-5h5"/>')
SHARE=I('<path d="M12 15V3.500M7.500 7.500 12 3l4.500 4.500M5 12v7.500h14V12"/>');FULL=I('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>');X=I('<path d="m5 5 14 14M19 5 5 19"/>',2.8);PLAY='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3.800v16.400a1.300 1.300 0 0 0 2 1.100l13-8.200a1.300 1.300 0 0 0 0-2.200L8 2.700a1.300 1.300 0 0 0-2 1.100z"/></svg>'
logo=lambda i='':f'<div class="logo"{i}><a href="/" aria-label="LapBit トップ"><img src="/img/word-navy.webp" alt="LapBit" width="607" height="213"></a><div><button class="find" aria-label="ゲームをさがす" title="さがす">{FIND}</button><button class="dice" aria-label="おまかせで1本えらぶ" title="おまかせ">{DICE}</button></div></div>'
def tile(i,lazy=False,wide=False):
    g=by[i];pic=f'<img src="/img/{i}.webp" alt="" width="512" height="512"{" loading=lazy" if lazy else ""}>'
    if wide:pic=f'<picture><source media="(max-width:699px)" srcset="/img/{i}-w.webp">{pic}</picture>'
    return f'<a class="t" id="t-{i}" data-id="{i}" href="/play/{i}/" aria-label="{g["name"]}">{pic}<b aria-hidden="true">{g["name"]}</b></a>'
def size(order,big,mid,extra={}):return [(i,3,3) if n<big else (i,2,2) if n<big+mid else (i,1,1) for n,i in enumerate(order) if i not in extra]
# トップの並び(PC 10列、タブレット 8列、スマホ 4列)
home=css('.home #t-',{k:v for k,v in pack(10,7,size(ids,2,10),[("logo",0,0,2,2)],3).items() if k!='logo'})+'.home .tiles .logo{grid-area:1/1/span 2/span 2}'
m8=css('.home #t-',{k:v for k,v in pack(8,8,size(ids,2,8),[('logo',0,0,2,2)],3).items() if k!='logo'})
m4=css('.home #t-',pack(4,12,[(i,2,2) if n<7 else (i,1,1) for n,i in enumerate(ids[1:])],[('gear',0,0,4,2)],5))
HOME=f'{home}@media(max-width:1119px){{{m8}}}@media(max-width:699px){{{m4}}}'
def around(me):
    """遊ぶページのまわりに置くほかのゲーム。同じ分類のものを大きく、近くに出す"""
    g=by[me];o=sorted((i for i in ids if i!=me),key=lambda i:(-len(set(by[i]['k'])&set(g['k'])-{'l','f'}),ids.index(i)))
    q=ids.index(me);S1=o[6:]
    left=S1[:5];right=o[:2];low=o[2:6]+S1[5:]
    r={i:(0,n+1,1,1) for n,i in enumerate(left)};r[right[0]]=(9,0,3,3);r[right[1]]=(9,3,3,3)
    b=pack(12,2,[(i,2,2) if n<4 else (i,1,1) for n,i in enumerate(low)],(),q+1);r.update({i:(x,y+6,w,h) for i,(x,y,w,h) in b.items()})
    t8=pack(8,5,[(i,2,2) if n<7 else (i,1,1) for n,i in enumerate(o)],(),q+1);t4=pack(4,7,[(i,2,2) if n<3 else (i,1,1) for n,i in enumerate(o)],(),q+1)
    return o,'.stage{grid-area:1/2/span 6/span 8}.play .tiles>.logo{grid-area:1/1}.play .tiles>.logo a{padding:6px 9%}.play .tiles>.logo button{min-height:0;padding:9px 0}.play .tiles>.logo svg{width:20px;height:20px}'+css('.play #t-',r)+f'@media(max-width:1099px){{.play .tiles{{display:block}}.rest{{--u:calc((100cqw - (var(--n) - 1)*var(--gap))/var(--n));display:grid;grid-template-columns:repeat(var(--n),var(--u));grid-auto-rows:var(--u);gap:var(--gap);margin-top:var(--gap)}}{css(".play #t-",t8)}}}@media(max-width:699px){{{css(".play #t-",t4)}}}'
DLG=f'<dialog aria-label="ゲームをさがす"><div class="sbar"><div><input type="search" placeholder="ゲームの名前" aria-label="ゲームの名前" autocomplete="off"><button class="x" aria-label="とじる">{X}</button></div><div class="chips"><button data-f="">すべて</button>{"".join(f"<button data-f={k}>{n}</button>" for k,n in F)}</div></div><ul class="hits"></ul><p class="none" hidden>見つかりませんでした。別の名前でさがしてください。</p></dialog>'
def page(title,desc,path,img,body,style,search,attr=''):
    data=json.dumps([{**{k:g[k] for k in('id','name','sub','url','k','mode')},'words':WORDS.get(g['id'],'')} for g in L],ensure_ascii=False)
    return f'''<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="claude:search" content="{search}"><meta name="description" content="{desc}">
<meta name="theme-color" content="#82a8f3"><link rel="icon" href="/img/favicon.png"><link rel="apple-touch-icon" href="/img/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:image" content="{U}img/{img}"><meta property="og:url" content="{U}{path}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="{U}{path}">
<link rel="stylesheet" href="/style.css"><style>{style}</style></head><body{attr}>
{body}
{DLG}<script type="application/json" id="d">{data}</script><script src="/app.js"></script></body></html>'''
cats='<div class="cats">'+''.join(f'<div><h3>{n}</h3><ul>'+''.join(f'<li><a data-id="{g["id"]}" href="/play/{g["id"]}/">{g["name"]}</a></li>' for g in L if k in g['k'])+'</ul></div>' for k,n in F if k!='l')+'</div>'
acc=[g for g in L if 'l' in g['k']];FOOT='<footer>© 2026 LapBit</footer>';T=[]
def out(p,t):
    os.makedirs(os.path.dirname(O+p),exist_ok=True);open(O+p,'w').write(t);T.append(t)
out('index.html',page('LapBit | 無料ブラウザゲーム',f'将棋、パズル、レース、ぬり絵。LapBitの無料ゲーム{N}本を、インストールなしでブラウザから。','','og.jpg',
f'''<main class="wrap home"><div class="phone">{logo()}</div><div class="tiles">{logo()}{"".join(tile(i,n>9,i=="gear") for n,i in enumerate(ids))}</div>
<section class="info"><h1>無料ゲーム{N}本、すぐ遊べます。</h1><p>インストールはいりません。ゲームの途中に広告も出ません。</p>{cats}
<h2>LapBitアカウント</h2><p>ひとつ作ると、{"、".join(g["name"] for g in acc)}の{len(acc)}本で使えます。名前、アイコン、フレンドは共通で、レートや記録はゲームごとに残ります。作るときは、どれかのゲームを開いて登録してください。</p>
<p class="note">{"、".join(g["name"] for g in L if g["mode"]=="wait")}は、開くまでに1分ほどかかることがあります。エラーが出たら、少し待って開き直してください。</p></section>{FOOT}</main>''',HOME,f'LapBitの無料ブラウザゲーム{N}本をまとめたポータルサイト。明るい青の背景に、大きさのちがうゲームの絵がすき間なく並ぶ。名前や分類でさがしたり、おまかせで選んだりして遊ぶ。'))
shutil.rmtree(O+'play',ignore_errors=True)
for g in L:
    i=g['id'];o,st=around(i);w=os.path.exists(O+f'img/{i}-w.webp');art=f'/img/{i}{"-w" if w else ""}.webp';ext=g['mode']!='in'
    msg={'in':'','out':'<p>ゲームのページに移ります</p>','wait':'<p>開くまでに1分ほどかかることがあります</p>'}[g['mode']]
    out(f'play/{i}/index.html',page(f'{g["name"]} | LapBit',g['text'],f'play/{i}/',f'{i}{"-w" if w else ""}.webp',
f'''<main class="wrap play"><div class="phone">{logo()}</div><div class="tiles">{logo()}<section class="stage"><div class="view"><div class="door"><img src="{art}" alt=""><a class="go" href="{g["url"]}">{PLAY}遊ぶ</a>{msg}</div></div><div class="bar"><img src="/img/{i}.webp" alt="" width="46" height="46"><div><h1>{g["name"]}</h1><p>{g["sub"]}</p></div><button class="share">{SHARE}共有</button>{"" if ext else f'<button class="fs">{FULL}全画面</button>'}</div></section><div class="rest">{"".join(tile(x,n>8) for n,x in enumerate(o))}</div></div>
<section class="info"><h1>{g["name"]}の遊び方</h1><p>{g["text"]}</p></section>{FOOT}</main>''',st,f'LapBitの無料ブラウザゲーム「{g["name"]}」を遊ぶページ。まんなかの枠でゲームを開き、まわりにほかのゲームの絵が並ぶ。',f' data-game="{i}"'))
out('404.html','<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ページが見つかりません | LapBit</title><meta name="theme-color" content="#82a8f3"><link rel="stylesheet" href="/style.css"></head><body><main style="min-height:100vh;display:grid;place-content:center;justify-items:center;gap:22px;padding:24px;text-align:center"><img src="/img/word-navy.webp" alt="LapBit" width="170" height="60" style="height:auto"><h1>ページが見つかりません</h1><a class="go" href="/">ゲームの一覧を見る</a></main></body></html>')
for f in('style.css','app.js'):open(O+f,'w').write(open(S+f).read())
json.dump({'name':'LapBit','short_name':'LapBit','start_url':'/','display':'standalone','background_color':'#82a8f3','theme_color':'#82a8f3','icons':[{'src':f'/img/icon-{s}.png','sizes':f'{s}x{s}','type':'image/png'} for s in(192,512)]},open(O+'manifest.webmanifest','w'),ensure_ascii=False)
from fontTools.ttLib import TTFont
from fontTools import subset,merge
ch=set(re.sub(r'<style>.*?</style>|<[^>]+>','',''.join(T),flags=re.S))|set('リンクをコピーしましたできませんでした0123456789ゲームの名前')
for w,n in((400,'r'),(800,'b')):
    fs=[];need={ord(c) for c in ch if ord(c)>31}
    for f in sorted(glob.glob(f'/home/claude/npm/node_modules/@fontsource/line-seed-jp/files/line-seed-jp-*-{w}-normal*.woff2')):
        t=TTFont(f);have=need&set(t.getBestCmap())
        if not have:continue
        need-=have;o=subset.Options();o.layout_features=['palt','kern'];s=subset.Subsetter(o);s.populate(unicodes=have);s.subset(t);t.flavor=None
        p=tempfile.mktemp('.ttf');t.save(p);fs.append(p)
    m=merge.Merger().merge(fs);m.flavor='woff2';m.save(O+f'font/seed-{n}.woff2');print(w,'missing',''.join(map(chr,need)),os.path.getsize(O+f'font/seed-{n}.woff2'))
