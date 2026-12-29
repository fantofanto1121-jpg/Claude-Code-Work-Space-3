# index.html を組み立て、使う文字だけの書体を作る
import json,html,glob,subprocess,re,sys
sys.path.insert(0,'/home/claude/site/src')
from games import GAMES
S='/home/claude/site/src/';O='/home/claude/site/lapbit/';N=len(GAMES);U=sys.argv[1] if len(sys.argv)>1 else 'https://games.lapbit.workers.dev/'  # 公開URL(末尾は/)
def tile(g,i):
    id,n,d,u,k,z=g;wide=z in'wv' and z
    pic=f'<img src="img/{id}{"-w" if wide else ""}.webp" alt="" width="{1040 if wide else 512}" height="{520 if wide else 512}"{" loading=lazy" if i>2 else ""}>'
    if z=='v':pic=f'<picture><source media="(min-width:820px)" srcset="img/{id}.webp">{pic}</picture>'
    return f'<li data-k="{k}"{f" class={z}" if z else ""}><a class="g" href="{u}"><span class="art">{pic}</span><b>{n}</b><small>{d}</small></a></li>'
Z='\u200b'
def cap(n):
    for w in('スイング','バトル','ねこの庭'):n=n.replace(w,Z+w)
    return n
F=[('','すべて'),('p','パズル'),('b','ボードゲーム'),('a','アクション'),('f','友達と'),('l','LapBitアカウント')]
by={g[0]:g for g in GAMES};A,B=by['gear'],by['shogi'];acc=[g for g in GAMES if 'l' in g[4]]
sq=lambda c,g:f'<a class="sq {c}" data-id="{g[0]}" href="{g[3]}" aria-label="{g[1]}で遊ぶ"><img src="img/{g[0]}.webp" alt=""></a><span class="cap c{c}" aria-hidden="true">{cap(g[1])}</span>'
T=f'''<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>LapBit | 無料ブラウザゲーム</title><meta name="claude:search" content="LapBitの無料ブラウザゲーム20本をまとめたポータルサイト。将棋、パズル、アクションなどを絵の一覧からしぼり込み、選んだゲームを開く。紺色の背景に、ロゴの形をした大きな絵が並ぶ。"><meta name="description" content="将棋、パズル、レース、ぬり絵。LapBitの無料ゲーム{N}本を、インストールなしでブラウザから。">
<meta name="theme-color" content="#222c45"><link rel="icon" href="img/favicon.png"><link rel="apple-touch-icon" href="img/apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest">
<meta property="og:title" content="LapBit | 無料ブラウザゲーム"><meta property="og:description" content="インストールなしで遊べるゲーム{N}本"><meta property="og:image" content="{U}img/og.jpg">{f'<meta property="og:url" content="{U}"><link rel="canonical" href="{U}">' if U else ''}<meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="style.css"></head><body>
<header class="hero"><img class="word" src="img/word.webp" alt="Lapbit" width="618" height="224">
<div class="mark">{sq('a',A)}{sq('b',B)}<div class="leaf"><button class="pick" aria-label="ほかのゲームに入れかえる"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10a8.200 8.200 0 0 1 14.500-3.200L20 8.500M20 3.500v5h-5M20 14a8.200 8.200 0 0 1-14.500 3.200L4 15.500M4 20.500v-5h5"/></svg></button></div></div>
<div class="say"><h1><span>無料ゲーム{N}本、</span><span>すぐ遊べます。</span></h1><p>インストールはいりません。</p></div></header>
<main><div class="bar"><div class="fl" role="group" aria-label="ゲームをしぼり込む">{''.join(f'<button data-f="{f}" aria-pressed="{"true" if not f else "false"}">{n}</button>' for f,n in F)}</div></div>
<ul class="grid">{chr(10).join(tile(g,i) for i,g in enumerate(GAMES))}</ul>
<p class="note">ギアドラフト、みんなのねこの庭、デスクトイ・バトル、矢印横取りバトルは、開くまでに1分ほどかかることがあります。エラーが出たら、少し待って開き直してください。</p>
<section class="acc"><div><div><h2>LapBitアカウント</h2><p>ひとつ作ると、この{len(acc)}本で使えます。名前、アイコン、フレンドは共通で、レートや記録はゲームごとに残ります。</p><p>作るときは、どれかのゲームを開いて登録してください。</p></div>
<ul>{''.join(f'<li><a href="{g[3]}"><img src="img/{g[0]}.webp" alt="" width="512" height="512" loading="lazy"><span>{g[1]}</span></a></li>' for g in acc)}</ul></div></section></main>
<footer><img src="img/word.webp" alt="" width="618" height="224"><span>© 2026 LapBit</span></footer>
<script type="application/json" id="d">{json.dumps([[g[0],g[1],g[3],cap(g[1])] for g in GAMES],ensure_ascii=False)}</script><script src="app.js"></script></body></html>'''
open(O+'index.html','w').write(T)
open(O+'404.html','w').write('''<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ページが見つかりません | LapBit</title><meta name="theme-color" content="#222c45"><link rel="stylesheet" href="/style.css"></head><body><main style="min-height:100vh;display:grid;place-content:center;justify-items:center;gap:20px;padding:24px;text-align:center"><img class="word" style="justify-self:center" src="/img/word.webp" alt="Lapbit" width="618" height="224"><h1>ページが見つかりません</h1><p><a href="/" style="display:inline-block;background:#d3a23f;color:#222c45;font-weight:800;padding:14px 28px;border-radius:20px 5px">ゲームの一覧を見る</a></p></main></body></html>''')
for f in('style.css','app.js'):open(O+f,'w').write(open(S+f).read())
json.dump({'name':'LapBit','short_name':'LapBit','start_url':'./','display':'standalone','background_color':'#222c45','theme_color':'#222c45','icons':[{'src':f'img/icon-{s}.png','sizes':f'{s}x{s}','type':'image/png'} for s in(192,512)]},open(O+'manifest.webmanifest','w'),ensure_ascii=False)
if '--font' in sys.argv or 1:
    from fontTools.ttLib import TTFont
    from fontTools import subset,merge
    import os,tempfile
    ch=set(re.sub(r'<[^>]+>','',T))|set('ページが見つかりませんゲームの一覧を見る')|set(''.join(g[1] for g in GAMES))|set('0123456789')
    for w,n in((400,'r'),(800,'b')):
        fs=[];need={ord(c) for c in ch if ord(c)>31 and c!=Z}
        for f in sorted(glob.glob(f'/home/claude/npm/node_modules/@fontsource/line-seed-jp/files/line-seed-jp-*-{w}-normal*.woff2')):
            t=TTFont(f);have=need&set(t.getBestCmap())
            if not have:continue
            need-=have;o=subset.Options();o.layout_features=['palt','kern'];s=subset.Subsetter(o);s.populate(unicodes=have);s.subset(t);t.flavor=None
            p=tempfile.mktemp('.ttf');t.save(p);fs.append(p)
        m=merge.Merger().merge(fs);m.flavor='woff2';m.save(O+f'font/seed-{n}.woff2');print(w,'missing',''.join(map(chr,need)),os.path.getsize(O+f'font/seed-{n}.woff2'))
