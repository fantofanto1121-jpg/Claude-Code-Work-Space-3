# 入口のページ(/)を作る。見た目は index.html、portal.css、portal.js、中身は ../games.py から
# games.py にゲームを足すと、何もしなくても一覧の最後に載る。前のほうに出したいときや、検索の言葉を足したいときは LIST に入れる
import os,shutil
D=os.path.dirname(os.path.abspath(__file__))+'/'
# 一覧に並べる順と、検索でひっかかる言葉
LIST=[
('gear','レース 車 くるま カー ミニレース gear draft'),
('shogi','つぎのいって しょうぎ shogi 対戦'),
('neko','猫 ネコ にわ cat 育成'),
('niceshot','ナイスショット スポーツ たっきゅう'),
('momonga','モモンガ swing'),
('run','ダウンタウンダッシュ ランゲーム 走る 逃げる'),
('io','ヴァイパーアリーナ バイパー 蛇 へび スネーク'),
('half','ハーフペインテッド ぬりえ 塗り絵 名画'),
('reversi','reversi オセロ 白黒 対戦'),
('gomoku','ごもくならべ 五目 連珠 れんじゅ 詰め五目 対戦'),
('toride','タイタンスタック 合体砦 がったいとりで マージ 合体 軍団 バトル 戦略 兵士'),
('kuzushi','ブロック崩し フルーツ 果物'),
('think','シンクトゥワイス クイズ ひっかけ なぞなぞ'),
('chess','chess 対戦'),
('cafe','喫茶店 色分け 動物'),
('piece','ピースバイピース ジグソーパズル'),
('desktoy','desktoy battle ふね 鮫 さめ'),
('girigiri','チキンレース girigiri'),
('igo','いご go 対戦'),
('parkout','パークアウト 駐車場 脱出'),
('kasane','数字 合体 陶器'),
    ('wordatlas','単語探し ことば ワードサーチ 絵はがき ワードアトラス'),
('color','カラーソート いろ'),
('soranori','ききゅう そらのり きつね'),
('sudoku','すうどく sudoku ナンプレ 数字'),
('hitofude','一筆書き'),
('hitofude2','ひとふでがき'),
('hitofude3','一筆書き ひとふでがき'),
]
FRIENDS=['gear', 'shogi', 'neko', 'niceshot', 'reversi', 'chess', 'desktoy', 'igo', 'soranori', 'gomoku']  # 「友達と遊ぶ」の順。先頭を大きく出す
ACCOUNTS=['shogi', 'niceshot', 'momonga', 'run', 'io', 'reversi', 'chess', 'girigiri', 'igo', 'kasane', 'wordatlas', 'gomoku', 'toride']  # アカウントの順
BIG={'gear':'招待リンクを送ると、友達がそのままルームに入れます'}  # 大きく出すときの一言
CALM={'neko'}  # ジャンルを「のんびり」にするゲーム
BREAK={'ももんがスイング':'ももんが<wbr>スイング'}
TWO='<svg class="i" aria-hidden="true"><use href="#two"/></svg>';NEXT='<svg class="i" aria-hidden="true"><use href="#next"/></svg>';SLOW='<small class="slow"><svg class="i" aria-hidden="true"><use href="#clock"/></svg>開くまで1分ほど</small>'
def order(first,ids):return [i for i in first if i in ids]+[i for i in ids if i not in first]
def build(games,words,out):
    """games: id,name,sub,k,mode を持つ辞書のリスト  words: 検索の言葉(LISTにないゲーム用)  out: 公開フォルダ"""
    by={g['id']:g for g in games};ids=list(by);ext=dict(LIST)
    img=lambda i:f'<img src="/img/{i}.webp" alt="" width="512" height="512" loading="lazy">'
    kind=lambda g:('n'+g['k'].replace('a','').replace('p','')) if g['id'] in CALM else g['k']
    def card(i):
        g=by[i];k=kind(g);t=next((x for x in 'nbpa' if x in k),'a');n={'n':'のんびり','b':'ボード','p':'パズル','a':'アクション'}[t]
        w=' '.join(x for x in(g['name'],g['sub'],ext.get(i,words.get(i,''))) if x)
        return f'<li data-k="{k}" data-w="{w}"><a class="card" href="/play/{i}/" data-id="{i}"><span class="art">{img(i)}</span><span class="meta"><i class="k-{t}">{n}</i>{f"<em>{TWO}友達と</em>" if "f" in k else ""}</span><b>{g["name"]}</b><small>{g["sub"]}</small>{SLOW if g["mode"]=="live" else ""}</a></li>'
    def friend(n,i):
        g=by[i];big=n==0
        return f'<li{" class=\"big\"" if big else ""}><a href="/play/{i}/" data-id="{i}">{img(i)}<span><b>{g["name"]}</b><small>{BIG.get(i,g["sub"]) if big else g["sub"]}</small></span>{"" if big else NEXT}</a></li>'
    fr=order(FRIENDS,[i for i in ids if 'f' in by[i]['k']]);ac=order(ACCOUNTS,[i for i in ids if 'l' in by[i]['k']])
    t=open(D+'index.html').read()
    for a,b in(('FRIENDS','\n'.join(friend(n,i) for n,i in enumerate(fr))),('GAMES','\n'.join(card(i) for i in order([i for i,_ in LIST],ids))),('ACCOUNTS',''.join(f'<li><a href="/play/{i}/" data-id="{i}">{img(i)}<span>{BREAK.get(by[i]["name"],by[i]["name"])}</span></a></li>' for i in ac)),('NACC',str(len(ac))),('N',str(len(ids)))):t=t.replace('{{'+a+'}}',b)
    assert '{{' not in t
    open(out+'index.html','w').write(t)
    for f in('portal.css','portal.js','img/portal-logo.webp','img/portal-icon.png'):shutil.copy(D+f,out+f)
