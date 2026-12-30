# python3 build.py [--models] : out/ に run/ を作る
import os,sys,shutil,subprocess,glob
H='/home/claude/whack/';A='/home/claude/arc/';O=H+'out/';R=O+'whack/';N='/home/claude/dl/npm/node_modules'
os.makedirs(R+'m',exist_ok=True);os.makedirs(O+'snd',exist_ok=True);os.makedirs(O+'font',exist_ok=True)
GT='/home/claude/run/tool/node_modules/.bin/gltf-transform'
SE={}
def gt(n,*a):
    s,d=f'{H}pub/m/{n}.glb',f'{R}m/{n}.glb'
    if os.path.exists(d) and os.path.getmtime(d)>os.path.getmtime(s):return
    subprocess.run([GT,'optimize',s,d,'--compress','meshopt','--flatten','false',*(['--simplify','true','--simplify-error',SE[n],'--simplify-ratio','0'] if n in SE else ['--simplify','false']),'--instance','false','--palette','false',*a],check=True,stdout=-3);print(n,os.path.getsize(d)//1024,'KB')
gt('garden','--texture-compress','webp','--join','false','--prune','false','--texture-size','512')
shutil.rmtree(R+'t',ignore_errors=True);shutil.copytree(H+'pub/t',R+'t');shutil.copytree(H+'pub/syn',R+'syn',dirs_exist_ok=True)
# 音
snd=sys.path and '/home/claude/run/out/snd/'
for f in glob.glob(snd+'*.mp3'):shutil.copy(f,O+'snd/')
NF='/home/claude/dl/asset-library-files/package/library/audio/sfx/';ff=lambda *a:subprocess.run(['ffmpeg','-v','error','-y',*a],check=True)
for n in('land','step'):os.path.exists(O+f'snd/{n}.mp3') or ff('-i',NF+n+'.ogg','-b:a','96k',O+f'snd/{n}.mp3')
os.path.exists(O+'snd/whoosh.mp3') or ff('-f','lavfi','-i','anoisesrc=d=0.38:c=pink:a=0.9','-af',"highpass=f=350,lowpass=f=3800,afade=t=in:d=0.16,afade=t=out:st=0.18:d=0.2",O+'snd/whoosh.mp3')
os.path.exists(O+'snd/siren.mp3') or ff('-f','lavfi','-i',"aevalsrc='0.22*sin(2*PI*(820*t-(230/(2*PI*1.4))*cos(2*PI*1.4*t)))+0.08*sin(4*PI*(820*t-(230/(2*PI*1.4))*cos(2*PI*1.4*t)))':d=2.2",'-af','afade=t=in:d=0.2,afade=t=out:st=1.4:d=0.8,lowpass=f=2600',O+'snd/siren.mp3')
for f in glob.glob('/home/claude/run/out/font/*'):shutil.copy(f,O+'font/')
for f in glob.glob(R+'*.js'):os.remove(f)
subprocess.run([N+'/.bin/esbuild',H+'src/main.js','--bundle','--splitting','--format=esm','--minify','--target=es2020','--outdir='+R,'--entry-names=app','--chunk-names=c-[hash]','--alias:@game='+H+'src','--legal-comments=none','--log-level=warning'],check=True,env={**os.environ,'NODE_PATH':N})
sys.path.insert(0,'/home/claude/ui');import common;common.HF['whack']=('yusei-magic',400);common.NF['whack']=('cabin-sketch',700)
for n in('panel','btn1','btn2','btn3','slot','on','head'):shutil.copy(H+f'ne/ui/{n}.webp',f'/home/claude/ui/out/w/whack-{n}.webp')
common.make('whack',H,R)
for f in glob.glob(H+'ne/ui/i-*.webp'):
    if os.path.exists(R+'ui/'+os.path.basename(f)) or any(k in f for k in('hammer','carrot','mole','gnome')):shutil.copy(f,R+'ui/')
shutil.copy(H+'ne/ui/wood.webp',R+'ui/wood.webp');print('共通のまま',[os.path.basename(f) for f in glob.glob(R+'ui/i-*') if not os.path.exists(H+'ne/ui/'+os.path.basename(f))])
if os.path.isdir(H+'pub/ch'):shutil.copytree(H+'pub/ch',R+'ch',dirs_exist_ok=True)
for f in('title.webp','icon-192.png','icon-512.png','apple-touch-icon.png'):
    if os.path.exists(H+'pub/'+f):shutil.copy(H+'pub/'+f,R+f)
v=str(int(os.path.getmtime(R+'app.js')))
open(R+'index.html','w').write(f'''<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>MOLE RIOT | LapBit</title><meta name="theme-color" content="#1f2a1c"><link rel="icon" href="icon-192.png?{v}"><link rel="apple-touch-icon" href="apple-touch-icon.png?{v}"><link rel="manifest" href="manifest.webmanifest?{v}">
<meta property="og:title" content="MOLE RIOT | LapBit"><meta property="og:image" content="https://games.lapbit.workers.dev/img/whack-c.webp">
<link rel="stylesheet" href="style.css?{v}"></head><body><canvas id="cv" aria-label="MOLE RIOT"></canvas><div id="hud" hidden></div><div id="ui"></div><div id="ld"><img src="title.webp?{v}" alt="MOLE RIOT"><i></i></div>
<script type="module" src="app.js?{v}"></script></body></html>''')
open(R+'manifest.webmanifest','w').write('{"name":"MOLE RIOT","short_name":"MOLE RIOT","start_url":"./","display":"fullscreen","orientation":"any","background_color":"#1f2a1c","theme_color":"#1f2a1c","icons":[{"src":"icon-192.png?'+v+'","sizes":"192x192","type":"image/png"},{"src":"icon-512.png?'+v+'","sizes":"512x512","type":"image/png"}]}')
open(O+'index.html','w').write('<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/#arcade"><title>LapBit</title></head><body><a href="/">LapBit</a></body></html>')
print('ok',subprocess.check_output(['du','-sh',R]).decode().split()[0])
import shutil as _s;_s.copy(os.path.dirname(os.path.abspath(__file__))+'/pub/bgm.mp3',R+'bgm.mp3')
