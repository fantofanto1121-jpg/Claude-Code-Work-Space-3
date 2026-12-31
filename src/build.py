# ページを組み立て、使う文字だけの書体を作る
import json,glob,re,sys,os,shutil,tempfile
S='/home/claude/site/src/';O='/home/claude/site/lapbit/';sys.path.insert(0,S)
from games import GAMES
from portal import portal
N=len(GAMES);U='https://games.lapbit.workers.dev/'  # 公開URL(末尾は/)
K=('id','name','sub','text','url','k','mode');L=[dict(zip(K,g)) for g in GAMES]
for g in L:
    if not g['url'].startswith('http'):g['url']='/'+g['url']
by={g['id']:g for g in L};ids=[g['id'] for g in L]
F=[('p','パズル'),('b','ボードゲーム'),('a','アクション'),('f','友達と'),('l','LapBitアカウント')]
WORDS={'dogeza':'どげざ 謝罪 バカゲー ばかげー おもしろ 寸止め チキンレース 会社員','toride':'タイタンスタック 合体砦 がったいとりで マージ 合体 軍団 バトル 戦略 兵士','kuzushi':'ブロック崩し スイカゲーム 果物','cafe':'喫茶店 色分け 動物','shogi':'将棋 しょうぎ','igo':'いご 碁','chess':'ちぇす','reversi':'オセロ','gomoku':'ごもくならべ 連珠 詰め五目','niceshot':'ナイスショット 玉突き ゴルフ ホッケー ピンポン','half':'塗り絵 ハーフペインテッド','think':'シンクトワイス なぞなぞ 脳トレ クイズ','piece':'ピースバイピース パズル','color':'カラーソート 色分け','sudoku':'すうどく ナンプレ','gear':'車 くるま レース','neko':'猫','soranori':'空 風船','momonga':'モモンガ','hitofude':'一筆書き','hitofude2':'一筆書き','hitofude3':'一筆書き','parkout':'駐車場脱出 ちゅうしゃじょう 車 パークアウト','run':'ランゲーム 走る サブウェイ ダウンタウンダッシュ 逃げる','io':'スリザリオ スネーク io 蛇 へび ヴァイパーアリーナ','shooter':'シューティング 宇宙 弾幕 オービットブレイカー ジェットストライク','breakout':'ブロック崩し ブロックくずし 大砲 城 砲弾 キャノンシージ','flappy':'フラッピー タップ 飛ぶ ジェットパック 遺跡 秘宝 ジェットレリック','jumper':'ジャンプ 登る 上へ 溶岩 マグマ 火山 マグマライズ','snake':'スネーク ヘビ へび 蛇 食べる グリーディパイソン','rhythm':'リズム 音楽 音ゲー ピアノ クラシック ネオン リズムゲーム','whack':'もぐらたたき モグラたたき もぐら 反射神経 ハンマー アクション','mine':'放置 クリッカー 鉱山 採掘 炭鉱 トロッコ 経営 ディープヴェイン 放置ゲーム','hole':'穴 ホール 落とし穴 のみこむ 吸いこむ 町 対戦 .io シンクタウン','cards':'ソリティア トランプ カード クロンダイク フリーセル スパイダー ナイトトレイン 一人遊び','pin':'ピンボール クラーケン 海 船 玉 フリッパー クラーケンティルト','jong':'麻雀 牌 上海 四川省 ソリティア パズル mahjong solitaire','nile':'宝石 マッチ3 3マッチ パズル エジプト match3 jewel','fjord':'フィヨルド 灯台 船 光 導く バイキング 海賊 夜 誘導 北欧','lamp':'バブルシューター バブル 提灯 花火 祭り bubble shooter','rose':'ブロックパズル ステンドグラス 薔薇窓 ガラス 大聖堂 block puzzle','bowl':'ボウリング ボーリング ストライク スペア bowling','peak':'ヒルクライム 車 ドライブ 山 配達 郵便 hill climb','wagashi':'和菓子 合体 スイカゲーム マージ 落とす 物理パズル suika merge','nine':'猫 道路 横断 クロッシー 電車 大正 crossy road','tess':'お絵かきロジック ピクロス ノノグラム イラストロジック パズル モザイク 数字','tide':'釣り 魚 フィッシング 海 川 湖 fishing','forno':'ピザ 料理 レストラン 経営 お店 クッキング cooking pizza','thim':'3つそろえ タイル トリプルマッチ 上海 裁縫 ボタン triple match tile','metro':'線つなぎ 一筆 フロー 地下鉄 電車 路線図 パズル flow connect','look':'間違い探し まちがいさがし 違い 観察 脳トレ spot the difference','cut':'果物 フルーツ 切る スライス 爽快 カット 60秒','soap':'ヘクサソート 六角 並べ替え 石鹸 合体 色 パズル','bolt':'ネジ ねじ外し スクリュー 板 工具 色分け パズル','high':'大富豪 大貧民 トランプ カード 革命 ひまつぶし','tall':'積み木 タワー ビル 建設 タイミング スタック','drive':'車 レース ドライブ 高速道路 追いこし 運転 traffic racer driving','kasane':'2048 かさね 数字 合体 焼き物','wordatlas':'単語探し ことば ワードサーチ ワードアトラス ひらがな'}
I=lambda d,w=2.4:f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
FIND=I('<circle cx="10.5" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>');DICE=I('<path d="M4 10a8.200 8.200 0 0 1 14.500-3.200L20 8.500M20 3.500v5h-5M20 14a8.200 8.200 0 0 1-14.500 3.200L4 15.500M4 20.500v-5h5"/>')
SHARE=I('<path d="M12 15V3.500M7.500 7.500 12 3l4.500 4.500M5 12v7.500h14V12"/>');FULL=I('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>');X=I('<path d="m5 5 14 14M19 5 5 19"/>',2.8);PLAY='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3.800v16.400a1.300 1.300 0 0 0 2 1.100l13-8.200a1.300 1.300 0 0 0 0-2.200L8 2.700a1.300 1.300 0 0 0-2 1.100z"/></svg>'
LOGO='<a href="/" aria-label="LapBit トップ"><img src="/img/word.webp" alt="LapBit" width="607" height="213"></a>'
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
T=[]
def out(p,t):
    os.makedirs(os.path.dirname(O+p),exist_ok=True);open(O+p,'w').write(t);T.append(t)
# 入口のページは portal/ で作る(style.css と app.js は遊ぶページのもの)
portal.build(L,WORDS,O)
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
# 絵の版: すべてのページの画像に中身から作った番号を付け、差し替えたらすぐ新しい絵が出るようにする
import hashlib
hv=lambda n:hashlib.md5(open(O+'img/'+n,'rb').read()).hexdigest()[:6] if os.path.exists(O+'img/'+n) else '0'
for f in [O+'index.html',O+'404.html',O+'portal.css']+glob.glob(O+'play/*/index.html'):
    if os.path.exists(f):
        t=open(f).read();open(f,'w').write(re.sub(r'(?<![\w.])/img/([\w.-]+\.(?:webp|png|jpg))(?:\?\w+)?',lambda m:f'/img/{m[1]}?{hv(m[1])}',t))
av=hashlib.md5(b''.join(open(f,'rb').read() for f in sorted(glob.glob(O+'img/*-c.webp')))).hexdigest()[:6]
t=open(O+'app.js').read();open(O+'app.js','w').write(re.sub(r'(/img/\$\{g\.id\}-c\.webp)(?:\?\w+)?',lambda m:m[1]+'?'+av,t))
