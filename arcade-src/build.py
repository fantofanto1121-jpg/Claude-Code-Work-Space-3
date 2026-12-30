# 組み立て: python3 build.py <出力先> (DL=素材置き場, WS=リポジトリ)
import os,shutil,subprocess,glob,json,re,sys,tempfile
H=os.path.dirname(os.path.abspath(__file__));DL='/home/claude/dl';WS='/home/claude/repo/ws3';O=sys.argv[1];N=DL+'/npm/node_modules'
K=DL+'/shk/2d/';K3=DL+'/shk/3d/';NF=DL+'/asset-library-files/package/library/audio/'
GAMES={'run':'NIGHT DASH','flappy':'CANYON RACER','jumper':'SKY CLIMB','breakout':'BRICK & BRASS','snake':'GOLD SERPENT','io':'GRAVITY','shooter':'STEEL SKY','rhythm':'TAP BEAT','whack':'QUICK HAMMER','idle':'DONUT WORKS'}
ACC={'run':('#ffa62e','#d9540f'),'flappy':('#ff7a3a','#b82a12'),'jumper':('#6db4ff','#1f56a8'),'breakout':('#f2b04a','#b8691a'),'snake':('#f6c24c','#b0700e'),'io':('#8fb0ff','#3a4fb0'),'shooter':('#ff9a3a','#c2370f'),'rhythm':('#ffc24a','#d0421c'),'whack':('#ffb02e','#d2491a'),'idle':('#ff9dba','#d2446f')}
READY=sys.argv[2].split(',') if len(sys.argv)>2 else list(GAMES)
GAMES={g:n for g,n in GAMES.items() if g in READY};AR='/home/claude/b/'
def cp(src,dst):os.makedirs(os.path.dirname(dst),exist_ok=True);shutil.copy(src,dst)
shutil.rmtree(O,ignore_errors=True);os.makedirs(O+'/font')
from PIL import Image
def webp(src,dst,q=88,w=None):
    i=Image.open(src);os.makedirs(os.path.dirname(dst),exist_ok=True)
    if w and i.width>w:i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
    i.save(dst,quality=q,method=6)
for g in GAMES:
    for f in sorted(glob.glob(f'{AR}p/{g}/*.png')):
        n=os.path.basename(f)[:-4]
        if n in('key','wide','sq'):continue
        webp(f,f'{O}/{g}/img/{n}.webp',84 if n.startswith(('bg','board','gr')) else 90)
    for f in glob.glob(f'{AR}p/{g}/*.glb'):cp(f,f'{O}/{g}/m/'+os.path.basename(f))
    webp(f'{AR}p/{g}/key.png',f'{O}/{g}/key.webp',86);webp(f'{AR}title/{g}.png',f'{O}/{g}/title.webp',90,760)
    k=Image.open(f'{AR}p/{g}/sq.png').convert('RGB')
    for s_,n in((512,'icon-512'),(192,'icon-192'),(180,'apple-touch-icon')):k.resize((s_,s_),Image.LANCZOS).save(f'{O}/{g}/{n}.png',optimize=True)
    k.resize((160,160)).save(f'{O}/{g}/bg.webp',quality=60)
# 音
os.makedirs(O+'/snd')
def ff(*a):subprocess.run([shutil.which('ffmpeg'),'-v','error','-y',*a],check=True)
def git(ref,path,dst):open(dst,'wb').write(subprocess.check_output(['git','-C',WS,'show',f'{ref}:{path}']))
for n,(r,p) in {'tap':('park-out','tap1'),'start':('park-out','start1'),'cup':('park-out','cup1'),'fanfare':('nice-shot','cheer1'),'lose':('nice-shot','lose1'),'pong':('nice-shot','pong1'),'bgm':('park-out','bgm')}.items():git('origin/'+r,f'{r}/snd/{p}.mp3',f'{O}/snd/{n}.mp3')
for n in['coin','gem','hit','hurt','impact','shoot','kill','big_kill','dash','boss','level_up','ui','downed']:ff('-i',NF+f'sfx/{n}.ogg','-b:a','96k',f'{O}/snd/{n}.mp3')
ff('-i',NF+'music/battle_theme_a.mp3','-b:a','96k',O+'/snd/bgm2.mp3')
ff('-f','lavfi','-i',"aevalsrc='0.35*sin(2*PI*(300*t+1400*t*t))*exp(-9*t)':d=0.22",O+'/snd/jump.mp3')
ff('-f','lavfi','-i',"anoisesrc=d=0.25:c=pink:a=0.5",'-af','highpass=f=500,afade=t=in:d=0.04,afade=t=out:st=0.08:d=0.17',O+'/snd/slide.mp3')
# プログラム
shutil.rmtree(H+'/node_modules',ignore_errors=True);os.path.lexists(H+'/node_modules') or os.symlink(N,H+'/node_modules')
subprocess.run([N+'/.bin/esbuild',*[f'{H}/src/games/{g}.js' for g in GAMES],'--bundle','--splitting','--format=esm','--minify','--target=es2020','--outdir='+O+'/js','--chunk-names=c-[hash]','--legal-comments=none','--log-level=warning'],check=True,env={**os.environ,'NODE_PATH':N})
cp(H+'/src/style.css',O+'/style.css')
# 書体(使う文字だけ)
from fontTools.ttLib import TTFont
from fontTools import subset,merge
ch=set(''.join(open(f).read() for f in glob.glob(H+'/src/**/*.js',recursive=True)+[H+'/build.py']))|set(map(chr,range(32,127)))|set('ぁあぃいぅうぇえぉおかがきぎくぐけげこごさざしじすずせぜそぞただちぢっつづてでとどなにぬねのはばぱひびぴふぶぷへべぺほぼぽまみむめもゃやゅゆょよらりるれろゎわをんー')|{chr(c) for c in range(0x30a1,0x30f7)}
def font(files,need,out):
    fs=[]
    for f in sorted(files):
        t=TTFont(f);have=need&set(t.getBestCmap())
        if not have:continue
        need-=have;o=subset.Options();o.layout_features=['palt','kern'];s=subset.Subsetter(o);s.populate(unicodes=have);s.subset(t);t.flavor=None
        p=tempfile.mktemp('.ttf');t.save(p);fs.append(p)
    m=merge.Merger().merge(fs) if len(fs)>1 else TTFont(fs[0]);m.flavor='woff2';m.save(out)
for w,n in((500,'r'),(900,'b')):font(glob.glob(N+f'/@fontsource/zen-kaku-gothic-new/files/zen-kaku-gothic-new-*-{w}-normal.woff2'),{ord(c) for c in ch if ord(c)>31},f'{O}/font/jp-{n}.woff2')
cp(N+'/@fontsource/saira-extra-condensed/files/saira-extra-condensed-latin-700-normal.woff2',O+'/font/num.woff2')
# ページ
for g,name in GAMES.items():
    open(f'{O}/{g}/index.html','w').write(f'''<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>{name.replace('&','&amp;')} | LapBit</title><meta name="theme-color" content="#0d1016"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest">
<meta property="og:title" content="{name.replace('&','&amp;')} | LapBit"><meta property="og:image" content="https://games.lapbit.workers.dev/img/{g}-c.webp">
<link rel="stylesheet" href="../style.css"></head><body style="--bg:url({g}/bg.webp);--ac:{ACC[g][0]};--ac2:{ACC[g][1]}">
<script type="module" src="../js/{g}.js"></script></body></html>''')
    json.dump({'name':name,'short_name':name,'start_url':'./','display':'standalone','orientation':'portrait','background_color':'#0d1016','theme_color':'#0d1016','icons':[{'src':f'icon-{s}.png','sizes':f'{s}x{s}','type':'image/png'} for s in(192,512)]},open(f'{O}/{g}/manifest.webmanifest','w'),ensure_ascii=False)
open(O+'/index.html','w').write('<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/#arcade"><title>LapBit</title></head><body><a href="/">LapBit</a></body></html>')
open(O+'/LICENSES.txt','w').write('''素材の出典とライセンス(すべて商用利用可)
[画像・3Dモデル] LapBit のために Blender で制作
[効果音・音楽] CC0 1.0 … Net Forge 収録 (@netforge/asset-library-files)、Kenney、OpenGameArt、HoliznaCC0「Morning Coffee」
[書体] SIL Open Font License 1.1 … Zen Kaku Gothic New / Saira Extra Condensed / Anton / Racing Sans One / Abril Fatface / Cinzel / Michroma / Black Ops One / Alfa Slab One / Russo One / Righteous
[プログラム] three.js (MIT) / Firebase JS SDK (Apache-2.0)
''')
print('ok')
