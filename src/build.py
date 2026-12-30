# ページを組み立て、使う文字だけの書体を作る
import json,glob,re,sys,os,shutil,tempfile
S='/home/claude/site/src/';O='/home/claude/site/lapbit/';sys.path.insert(0,S)
from games import GAMES
N=len(GAMES);U='https://games.lapbit.workers.dev/'  # 公開URL(末尾は/)
K=('id','name','sub','text','url','k','mode');L=[dict(zip(K,g)) for g in GAMES]
for g in L:
    if not g['url'].startswith('http'):g['url']='/'+g['url']
by={g['id']:g for g in L};ids=[g['id'] for g in L]
F=[('p','パズル'),('b','ボードゲーム'),('a','アクション'),('f','友達と'),('l','LapBitアカウント')]
WORDS={'kuzushi':'ブロック崩し スイカゲーム 果物','cafe':'喫茶店 色分け 動物','shogi':'将棋 しょうぎ','igo':'いご 碁','chess':'ちぇす','reversi':'オセロ','niceshot':'ナイスショット 玉突き ゴルフ ホッケー ピンポン','half':'塗り絵 ハーフペインテッド','think':'シンクトワイス なぞなぞ 脳トレ クイズ','piece':'ピースバイピース パズル','color':'カラーソート 色分け','sudoku':'すうどく ナンプレ','gear':'車 くるま レース','neko':'猫','soranori':'空 風船','momonga':'モモンガ','hitofude':'一筆書き','hitofude2':'一筆書き','hitofude3':'一筆書き','parkout':'駐車場脱出 ちゅうしゃじょう 車 パークアウト','run':'ランゲーム サブウェイ 走る','flappy':'フラッピー 飛行機','jumper':'ドゥードルジャンプ 上る うさぎ','breakout':'ブロック崩し','snake':'スネークゲーム へび','io':'スリザリオ アガリオ','shooter':'シューティング 宇宙','rhythm':'リズムゲーム 音ゲー','whack':'もぐらたたき','idle':'放置ゲーム クリッカー ドーナツ'}
I=lambda d,w=2.4:f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
FIND=I('<circle cx="10.5" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>');DICE=I('<path d="M4 10a8.200 8.200 0 0 1 14.500-3.200L20 8.500M20 3.500v5h-5M20 14a8.200 8.200 0 0 1-14.500 3.200L4 15.500M4 20.500v-5h5"/>')
SHARE=I('<path d="M12 15V3.500M7.500 7.500 12 3l4.500 4.500M5 12v7.500h14V12"/>');FULL=I('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>');X=I('<path d="m5 5 14 14M19 5 5 19"/>',2.8);PLAY='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3.800v16.400a1.300 1.300 0 0 0 2 1.100l13-8.200a1.300 1.300 0 0 0 0-2.200L8 2.700a1.300 1.300 0 0 0-2 1.100z"/></svg>'
LOGO='<a href="/" aria-label="LapBit トップ"><img src="/img/word.webp" alt="LapBit" width="607" height="213"></a>'
SEC=[('action','アクション',['gear','momonga','niceshot','kuzushi','soranori','girigiri'],[6,6,3,3,3,3]),('arcade','アーケード',['run', 'flappy', 'jumper', 'breakout', 'snake', 'io', 'shooter', 'rhythm', 'whack', 'idle'],[6]*2+[3]*8),('board','ボードゲーム',['shogi','chess','reversi','igo'],[3]*4),('friends','友達と集まる',['neko','desktoy'],[6]*2),('puzzle','パズル',['half','piece','cafe','think','color','sudoku','hitofude','hitofude2','hitofude3','parkout'],[4]*6+[3]*4)]
assert sorted(i for s in SEC for i in s[2])==sorted(ids)
TOP=[('gear','64%'),('shogi','72%'),('momonga','68%'),('niceshot','50%'),('piece','74%')]
def cell(i,w,big=False,q=False,lazy=True):
    g=by[i];return f'<a class="c x{w}{" big" if big else ""}{" q" if q else ""}" href="/play/{i}/"><i><img src="/img/{i}-c.webp" alt="" width="960" height="540"{" loading=lazy" if lazy else ""}></i><b>{g["name"]}</b><small>{g["sub"]}</small></a>'
DLG=f'<dialog aria-label="ゲームをさがす"><div class="sbar"><div><input type="search" placeholder="ゲームの名前" aria-label="ゲームの名前" autocomplete="off"><button class="x" aria-label="とじる">{X}</button></div><div class="chips"><button data-f="">すべて</button>{"".join(f"<button data-f={k}>{n}</button>" for k,n in F)}</div></div><ul class="hits"></ul><p class="none" hidden>見つかりませんでした。別の名前でさがしてください。</p></dialog>'
def page(title,desc,path,img,body,search,attr=''):
    data=json.dumps([{**{k:g[k] for k in('id','name','sub','url','k','mode')},'words':WORDS.get(g['id'],'')} for g in L],ensure_ascii=False)
    return f'''<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="claude:search" content="{search}"><meta name="description" content="{desc}">
<meta name="theme-color" content="#222c45"><link rel="icon" href="/img/favicon.png"><link rel="apple-touch-icon" href="/img/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:image" content="{U}img/{img}"><meta property="og:url" content="{U}{path}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="{U}{path}">
<link rel="stylesheet" href="/style.css"></head><body{attr}>
{body}
{DLG}<script type="application/json" id="d">{data}</script><script src="/app.js"></script></body></html>'''
acc=[g for g in L if 'l' in g['k']];T=[]
def out(p,t):
    os.makedirs(os.path.dirname(O+p),exist_ok=True);open(O+p,'w').write(t);T.append(t)
scenes=''.join(f'<article class="scene" style="--x:{x}"><img src="/img/top-{i}.webp" alt="" width="1920" height="1080"{"" if n==0 else " loading=lazy"}><div class="say"><h2>{"<img src=/img/gear-logo.webp alt=ギアドラフト width=900 height=390>" if i=="gear" else by[i]["name"]}</h2><p>{by[i]["sub"]}</p><a class="go" href="/play/{i}/" aria-label="{by[i]["name"]}を遊ぶ">{PLAY}遊ぶ</a></div></article>' for n,(i,x) in enumerate(TOP))
secs=''.join(f'<section class="list" id="{s}"><h2>{n}</h2><div class="row">'+''.join(cell(i,w[k],(len(l)%2 and k==0),w[k]==3) for k,i in enumerate(l))+'</div></section>' for s,n,l,w in SEC)
out('index.html',page('LapBit | 無料ブラウザゲーム',f'将棋、パズル、レース、ぬり絵。LapBitの無料ゲーム{N}本を、インストールなしでブラウザから。','','og.jpg',
f'''<header>{LOGO}<nav>{"".join(f"<a href=#{s}>{n}</a>" for s,n,_,_ in SEC)}</nav><button class="find act">{FIND}<span>さがす</span></button></header>
<main><h1 style="position:absolute;clip-path:inset(50%)">LapBit 無料ブラウザゲーム</h1><section class="top" aria-label="おすすめ"><div class="reel" tabindex="0">{scenes}</div><div class="pick">{"".join(f"<button aria-current={str(n==0).lower()}>{by[i]['name']}</button>" for n,(i,_) in enumerate(TOP))}</div></section>
{secs}
<section class="acc"><div><h2>LapBitアカウント</h2><p>ひとつ作ると、{len(acc)}本のゲームで使えます。名前、アイコン、フレンドは共通で、レートや記録はゲームごとに残ります。どれかのゲームを開いて登録してください。</p></div><ul>{"".join(f'<li><a href="/play/{g["id"]}/"><img src="/img/{g["id"]}.webp" alt="{g["name"]}" width="512" height="512" loading="lazy"></a></li>' for g in acc)}</ul></section></main>
<footer><p>全{N}本、無料。インストールなしで遊べます。ゲームの途中に広告は出ません。</p><p>© 2026 LapBit</p></footer>''',f'LapBitの無料ブラウザゲーム{N}本をまとめたポータルサイト。大きな場面の絵を横に送って選び、アクション、ボードゲーム、友達と集まる、パズルの段からも選べる。'))
shutil.rmtree(O+'play',ignore_errors=True)
for g in L:
    i=g['id'];o=sorted((x for x in ids if x!=i),key=lambda x:(-len(set(by[x]['k'])&set(g['k'])-{'l','f'}),ids.index(x)))[:4]
    out(f'play/{i}/index.html',page(f'{g["name"]} | LapBit',g['text'],f'play/{i}/',f'{i}-c.webp',
f'''<header>{LOGO}<div class="now"><img src="/img/{i}.webp" alt="" width="38" height="38"><h1>{g["name"]}</h1></div><button class="share act" aria-label="共有">{SHARE}<span>共有</span></button><button class="fs act" aria-label="全画面">{FULL}<span>全画面</span></button><button class="find act" aria-label="ゲームをさがす">{FIND}<span>さがす</span></button></header>
<main><div class="view"><div class="wait" role="status"><span class="back0" style="--i:url(/img/{i}.webp)"></span><picture><source media="(min-aspect-ratio:1/1)" srcset="/img/{i}-c.webp"><img src="/img/{i}.webp" alt=""></picture><b>開いています</b><p></p><i></i></div></div><button class="back">{X}全画面をやめる</button>
<section class="list"><h2>ほかのゲーム</h2><div class="row">{"".join(cell(x,3,q=True) for x in o)}</div></section>
<section class="about"><h2>{g["name"]}について</h2><p>{g["text"]}</p></section></main>
<footer><p><a href="/">ゲームの一覧</a></p><p>© 2026 LapBit</p></footer>''',f'LapBitの無料ブラウザゲーム「{g["name"]}」を遊ぶページ。大きな枠の中でゲームがそのまま動き、全画面にもできる。',f' class="play" data-game="{i}"'))
out('404.html','<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ページが見つかりません | LapBit</title><meta name="theme-color" content="#222c45"><link rel="stylesheet" href="/style.css"></head><body><main style="min-height:100vh;display:grid;place-content:center;justify-items:center;gap:22px;padding:24px;text-align:center"><img src="/img/word.webp" alt="LapBit" width="170" height="60" style="height:auto"><h1>ページが見つかりません</h1><a class="go" href="/">ゲームの一覧を見る</a></main></body></html>')
for f in('style.css','app.js'):open(O+f,'w').write(open(S+f).read())
json.dump({'name':'LapBit','short_name':'LapBit','start_url':'/','display':'standalone','background_color':'#222c45','theme_color':'#222c45','icons':[{'src':f'/img/icon-{s}.png','sizes':f'{s}x{s}','type':'image/png'} for s in(192,512)]},open(O+'manifest.webmanifest','w'),ensure_ascii=False)
from fontTools.ttLib import TTFont
from fontTools import subset,merge
ch=set(re.sub(r'<style>.*?</style>|<[^>]+>','',''.join(T),flags=re.S))|set('リンクをコピーしましたできませんでした0123456789ゲームの名前もう一度準備していますはじめに開くときは、1分ほどかかることがありますけでした通信を確かめて押してください')
for w,n in((400,'r'),(800,'b')):
    fs=[];need={ord(c) for c in ch if ord(c)>31}
    for f in sorted(glob.glob(f'/home/claude/npm/node_modules/@fontsource/line-seed-jp/files/line-seed-jp-*-{w}-normal*.woff2')):
        t=TTFont(f);have=need&set(t.getBestCmap())
        if not have:continue
        need-=have;o=subset.Options();o.layout_features=['palt','kern'];s=subset.Subsetter(o);s.populate(unicodes=have);s.subset(t);t.flavor=None
        p=tempfile.mktemp('.ttf');t.save(p);fs.append(p)
    m=merge.Merger().merge(fs);m.flavor='woff2';m.save(O+f'font/seed-{n}.woff2');print(w,'missing',''.join(map(chr,need)),os.path.getsize(O+f'font/seed-{n}.woff2'))
