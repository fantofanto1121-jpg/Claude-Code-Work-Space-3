import os,re,glob,shutil,subprocess
from PIL import Image,ImageDraw,ImageFont
S='/home/claude/board/site/';O='/home/claude/dl/out3/';U='https://board-game-taisen.onrender.com/'
NAME={'shogi':'将棋','reversi':'リバーシ','chess':'チェス','go':'囲碁'}
shutil.move(S+'go/img/av',S+'img/av')
for i in range(1,6): shutil.move(S+f'go/snd/m{i}.mp3',S+f'snd/m{i}.mp3')
for g in NAME:
    d=S+g+'/'
    shutil.rmtree(d+'img/av',ignore_errors=True)
    for i in range(1,6):
        if os.path.exists(d+f'snd/m{i}.mp3'): os.remove(d+f'snd/m{i}.mp3')
    # 共通のアイコン画像と曲は、上の階層の1組だけを使う
    p=d+'app.js';s=open(p).read();assert 'img/av/' in s and 'snd/m' in s,g
    s=s.replace('img/av/','../img/av/').replace('snd/m${','../snd/m${');assert '../snd/m${' in s,g;open(p,'w').write(s)
    h=open(d+'index.html').read();h=h.replace('href="manifest.webmanifest"','href="../manifest.webmanifest"').replace('href="img/apple-touch-icon.png"','href="../img/apple-touch-icon.png"')
    h=re.sub(r'(apple-mobile-web-app-title" content=")[^"]*','\\1ボードゲーム',h);h=re.sub(r'https://[\w-]+\.onrender\.com/',U+g+'/',h)
    h=h.replace('<script src="app.js"','<script>window.HUB="../"</script>\n<script src="app.js"');assert 'window.HUB' in h;open(d+'index.html','w').write(h);os.remove(d+'manifest.webmanifest')
# 一覧ページ
D='将棋・リバーシ・チェス・囲碁。1回のログインで、CPUとも友達とも対局できます。'
h=open('/home/claude/trio/site/go/index.html').read().replace('<title>囲碁</title>','<title>ボードゲーム</title>').replace('content="囲碁"','content="ボードゲーム"').replace('9路・13路・19路で打てる囲碁。',D);h=re.sub(r'https://[\w-]+\.onrender\.com/',U,h).replace('<body class="go">','<body class="hubw">');assert '囲碁"' not in h;open(S+'index.html','w').write(h)
open(S+'manifest.webmanifest','w').write(open('/home/claude/trio/site/go/manifest.webmanifest').read().replace('"囲碁"','"ボードゲーム"').replace('9路・13路・19路で打てる囲碁。',D).replace('"start_url":"./"','"id":"/","start_url":"/","scope":"/"'))
G='/home/claude/game/'
src=''.join(open('/home/claude/trio/src/'+f).read() for f in('shell_hub.js','net.js','def_hub.js'))
kana=''.join(chr(c) for c in range(0x3041,0x3097))+''.join(chr(c) for c in range(0x30a1,0x30fd))+''.join(chr(c) for c in range(0x20,0x7f))+'、。「」（）・ー…　→'
os.makedirs(S+'font',exist_ok=True)
def sub(a,b,t): subprocess.run(['pyftsubset',a,f'--text={t}','--flavor=woff2',f'--output-file={b}','--layout-features=palt,kern,tnum'],check=True)
ch=''.join(sorted(set(src+kana)-set('\n')))
sub(G+'f/ZenKakuGothicNew-Regular.ttf',S+'font/ui-400.woff2',ch);sub(G+'f/ZenKakuGothicNew-Bold.ttf',S+'font/ui-700.woff2',ch);sub(G+'f/ShipporiMincho-SemiBold.ttf',S+'font/mincho.woff2',ch);sub('/home/claude/dl/t2/YujiBoku-Regular.ttf',S+'font/fude.woff2','ボードゲーム')
for f in('lapbit.png','floor.webp'): shutil.copy(S+'go/img/'+f,S+'img/')
shutil.copy(S+'go/snd/tap.mp3',S+'snd/')
f=lambda n:Image.open(O+f'hub_{n}.png').convert('RGB')
i=f('icon').resize((1024,1024),Image.LANCZOS)
for n,s in(('icon-512',512),('icon-192',192),('apple-touch-icon',180),('favicon',64)): i.resize((s,s),Image.LANCZOS).save(S+f'img/{n}.png')
w=f('wide').resize((1920,1080),Image.LANCZOS);w.save(S+'img/hero-wide.webp',quality=84,method=6);f('tall').resize((972,1728),Image.LANCZOS).save(S+'img/hero-tall.webp',quality=84,method=6)
og=w.crop((160,85,1755,922)).resize((1200,630),Image.LANCZOS);ImageDraw.Draw(og).text((56,120),'ボードゲーム',font=ImageFont.truetype('/home/claude/dl/t2/YujiBoku-Regular.ttf',104),fill=(240,234,222),anchor='lm');og.save(S+'img/og.jpg',quality=88)
