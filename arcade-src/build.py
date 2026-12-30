# 組み立て: python3 build.py <出力先> (DL=素材置き場, WS=リポジトリ)
import os,shutil,subprocess,glob,json,re,sys,tempfile
H=os.path.dirname(os.path.abspath(__file__));DL='/home/claude/dl';WS='/home/claude/repo/ws3';O=sys.argv[1];N=DL+'/npm/node_modules'
K=DL+'/shk/2d/';K3=DL+'/shk/3d/';NF=DL+'/asset-library-files/package/library/audio/'
GAMES={'run':'まちなかラン','flappy':'ぱたぱた飛行','jumper':'ぴょんぴょん登れ','breakout':'つみきブレイク','snake':'のびのびスネーク','io':'まるのみアリーナ','shooter':'ほしぞら防衛線','rhythm':'タップビート','whack':'もぐらぱにっく','idle':'ドーナツ工房'}
def cp(src,dst):os.makedirs(os.path.dirname(dst),exist_ok=True);shutil.copy(src,dst)
JP=K+'Jumper Pack/';PP=K+'Puzzle Pack 2/';SS=K+'Space Shooter Remastered/';TP=K+'Tappy Plane/';AN=K+'Animal Pack Remastered/'
A={g:{} for g in GAMES}
for i in range(1,4):
    for g in('snake','idle'):A[g][f'donut_{i}']=K+f'Donuts/donut_{i}.png'
for f in glob.glob(K+'Donuts/*.png'):
    n=os.path.basename(f)[:-4]
    A['idle'][n]=f
    if n.startswith(('glazing_','sprinkles_')) and 'zigzag' not in n:A['snake'][n]=f
A['flappy']={'bg':TP+'background.png','puffLarge':TP+'puffLarge.png','starGold':TP+'starGold.png',**{n:TP+n+'.png' for n in['groundGrass','groundIce','groundSnow','rockGrass','rockGrassDown','rockIce','rockIceDown','rockSnow','rockSnowDown']},**{f'plane{c}{i}':TP+f'Planes/plane{c}{i}.png' for c in['Red','Blue','Green','Yellow'] for i in(1,2,3)}}
for d in['Background','Players','Items','Enemies','Environment','Particles']:
    for f in glob.glob(JP+d+'/*.png'):
        n=os.path.basename(f)[:-4]
        if n.startswith(('bg_layer','bunny1_','spring','carrot','jetpack','powerup_jetpack','wingMan','spikeMan_walk','flame','cloud','ground_')):A['jumper'][n]=f
for c in['red','orange','yellow','green','blue','pink','grey']:A['breakout'][f'tile_{c}']=PP+f'Tiles {c}/tile{c.title()}_02.png'
A['breakout'].update(paddle=PP+'Paddles/paddle_06.png',ball=PP+'Balls/Grey/ballGrey_02.png',fire=PP+'Balls/Yellow/ballYellow_02.png')
for a in'panda pig penguin frog chick bear monkey dog cow duck parrot chicken crocodile moose buffalo'.split():A['io'][a]=AN+f'Round without details (outline)/{a}.png'
A['whack']={a:AN+f'Round without details (outline)/{a}.png' for a in('rabbit','chick')}
S=A['shooter'];S['darkPurple']=SS+'Backgrounds/darkPurple.png'
for n in['laserBlue01','laserRed08']:S[n]=SS+f'Lasers/{n}.png'
S['ufoRed']=SS+'ufoRed.png'
for n in['powerupBlue_bolt','powerupGreen_shield','powerupRed']:S[n]=SS+f'Power-ups/{n}.png'
S['shield3']=SS+'Effects/shield3.png'
for n in['meteorBrown_big1','meteorBrown_med1']:S[n]=SS+f'Meteors/{n}.png'
for n in['enemyBlack4','enemyRed5','enemyGreen1','enemyBlue3','enemyRed2','enemyBlack5']:S[n]=SS+f'Enemies/{n}.png'
for c in['blue','green','orange']:S[f'playerShip1_{c}']=SS+f'playerShip1_{c}.png'
for i in range(8):S[f'fire0{i}']=SS+f'Effects/fire0{i}.png'
shutil.rmtree(O,ignore_errors=True);os.makedirs(O+'/font')
for g,m in A.items():
    os.makedirs(f'{O}/{g}',exist_ok=True)
    for n,f in m.items():cp(f,f'{O}/{g}/img/{n}.png')
# 3Dモデル(使うものだけ)
src=open(H+'/src/games/run.js').read()
models={'city-commercial':[f'building-{l}' for l in'abcdefgh']+['building-skyscraper-a','building-skyscraper-c'],'city-suburban':['building-type-b','building-type-k','tree-large'],'city-roads':['light-curved'],'train':['train-electric-subway-a','train-electric-city-a','train-diesel-box-a'],'platformer':['coin-gold'],'blocky-characters':[f'character-{c}' for c in'afmq']}
for d,l in models.items():
    for n in l:cp(f'{K3}{d}/{n}.glb',f'{O}/run/m/{d}/{n}.glb')
    tex=['colormap'] if d!='blocky-characters' else [f'texture-{c}' for c in'afmq']
    for t in tex:cp(f'{K3}{d}/Textures/{t}.png',f'{O}/run/m/{d}/Textures/{t}.png')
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
for w,n in((400,'r'),(800,'b')):font(glob.glob(N+f'/@fontsource/line-seed-jp/files/line-seed-jp-*-{w}-normal*.woff2'),{ord(c) for c in ch if ord(c)>31},f'{O}/font/seed-{n}.woff2')
cp(N+'/@fontsource/fredoka/files/fredoka-latin-700-normal.woff2',O+'/font/num.woff2')
# ページ
for g,name in GAMES.items():
    open(f'{O}/{g}/index.html','w').write(f'''<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>{name} | LapBit</title><meta name="theme-color" content="#222c45"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest">
<meta property="og:title" content="{name} | LapBit"><meta property="og:image" content="https://games.lapbit.workers.dev/img/{g}-c.webp">
<link rel="stylesheet" href="../style.css"></head><body style="--bg:url({g}/bg.webp)">
<script type="module" src="../js/{g}.js"></script></body></html>''')
    json.dump({'name':name,'short_name':name,'start_url':'./','display':'standalone','orientation':'portrait','background_color':'#222c45','theme_color':'#222c45','icons':[{'src':f'icon-{s}.png','sizes':f'{s}x{s}','type':'image/png'} for s in(192,512)]},open(f'{O}/{g}/manifest.webmanifest','w'),ensure_ascii=False)
open(O+'/index.html','w').write('<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/#arcade"><title>LapBit</title></head><body><a href="/">LapBit</a></body></html>')
open(O+'/LICENSES.txt','w').write('''素材の出典とライセンス(すべて商用利用可)
[画像・3Dモデル] Kenney (https://kenney.nl) CC0 1.0 … Tappy Plane / Jumper Pack / Puzzle Pack 2 / Donuts / Space Shooter Remastered / Animal Pack Remastered / City Kit / Train Kit / Blocky Characters / Platformer Kit
  入手元: https://github.com/shorepine/kenney
[効果音・音楽] CC0 1.0 … Net Forge 収録 (@netforge/asset-library-files)、Kenney、OpenGameArt、HoliznaCC0「Morning Coffee」
[書体] SIL Open Font License 1.1 … LINE Seed JP (LY Corporation) / Fredoka
[プログラム] three.js (MIT) / Firebase JS SDK (Apache-2.0)
''')
# 絵(art.py が作ったもの)
if os.path.isdir(H+'/art'):
    for g in GAMES:
        for f,d in(('icon-512.png','icon-512.png'),('icon-192.png','icon-192.png'),('apple-touch-icon.png','apple-touch-icon.png'),('bg.webp','bg.webp')):
            p=f'{H}/art/{g}/{f}'
            if os.path.exists(p):cp(p,f'{O}/{g}/{d}')
print('ok')
