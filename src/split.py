# 1種目だけのアプリを組み立てる。使い方: python3 split.py
import re,os,shutil,subprocess,json
B='/home/claude/nice/';S=B+'src/';A={'billiards':('エイトボール','8-ball','eight-ball','ビリヤード','8ボールのビリヤード。CPUとも、となりの友達とも、離れた相手とも対戦できます'),'golf':('ナインホール','nine-hole','nine-hole','ミニゴルフ','風車に池に火口。全9ホールのミニゴルフを、ひとりでも、友達とも'),'hockey':('フェイスオフ','face-off','face-off','エアホッケー','CPUとも、となりの友達とも、離れた相手とも打ち合えるエアホッケー'),'pong':('卓球ラリー','table-tennis-rally','takkyu-rally','卓球','CPUとも、となりの友達とも、離れた相手とも打ち合える卓球')}
def sub(s,a,b,n=1):
  assert s.count(a)>=1,a[:80];return s.replace(a,b) if n==0 else s.replace(a,b,n)
for g,(name,_,slug,kind,desc) in A.items():
  o=f'{B}solo/{slug}/';w=f'{B}solo/_src_{slug}/';shutil.rmtree(o,ignore_errors=True);shutil.rmtree(w,ignore_errors=True);shutil.copytree(B+'site',o,ignore=shutil.ignore_patterns('*.js'));os.makedirs(w)
  for f in os.listdir(S):
    if f.endswith('.js') and f!='main.js':shutil.copy(S+f,w)
  s=open(S+'shell_a.js').read()
  s=sub(s,'GK=Object.keys(G)',f"SOLO='{g}',NAME='{name}',GK=[SOLO]")
  s=sub(s,"sport:['home'],cpu:['sport'],local:['sport'],seek:['sport']","cpu:['home'],local:['home'],seek:['home']")
  i=s.index('function back(){');j=s.index('\n',i);s=s[:i]+"function back(){leave();cur=(PARENT[cur]||['home'])[0];arg=null;history.replaceState({n:cur},'');draw()}"+s[j:]
  s=sub(s,"function go(n,a=null,rep=false){","function go(n,a=null,rep=false){if(n==='sport'){n='home';a=null}")
  i=s.index("const LOGO=");j=s.index('\n',i);s=s[:i]+"const LOGO=`<h1 class=\"logo\">${NAME}</h1>`;"+s[j:]
  s=sub(s,'4種目すべてで遊べます','すぐに遊べます')
  i=s.index('V.home=()=>{');j=s.index('const cells=',i)
  s=s[:i]+"""V.home=()=>{const g=SOLO,D=G[g],s=me?.st?.[g],n=friends.filter(f=>f.status==='pending'&&!f.mine).length+invites.length;
  const e=h(`<div class="spi" style="background-image:url(img/${g}.webp)"></div><div class="spb">${me?`<button class="chip" data-go="account">${avP(me)}<b>${esc(me.username)}</b></button>`:''}${LOGO}<p class="kind">${D.t}　${D.s}</p><nav class="modes"><button data-go="cpu" data-g="${g}"><b>CPU対戦</b><span>5段階の強さ</span></button><button data-go="local" data-g="${g}"><b>二人対戦</b><span>1台で一緒に</span></button>${g==='golf'?'<button id="so"><b>ひとりで回る</b><span>自己ベストに挑戦</span></button>':''}<button data-go="seek" data-g="${g}"><b>オンライン対戦</b><span>レートをかけて</span></button><button data-go="friends"><b>フレンド${n?`<i class="badge">${n}</i>`:''}</b><span>友達と対戦</span></button></nav>${s?`<div class="prof">${cells(g,s)}</div>`:''}<nav class="nav">${[['ranking','ランキング'],['help','遊び方'],['settings','設定']].map(([k,t])=>`<button data-go="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>${t}</button>`).join('')}</nav></div>`,'sport solo g-'+g);
  $('#so',e)?.addEventListener('click',()=>{play('tap');go('play',{g,mode:'solo'})});return e};
"""+s[j:]
  s=sub(s,"invites=l;if","invites=l=l.filter(r=>r.game===SOLO);if");s=sub(s,"const n=l.filter(g=>!invites","const n=l.filter(g=>g.game===SOLO&&!invites")
  s=sub(s,"g:g0||'billiards'","g:SOLO");s=sub(s,"let rkG='billiards'","let rkG=SOLO");s=sub(s,"let hpG='billiards'","let hpG=SOLO")
  s=sub(s,"${seg('g',GK.map(k=>[k,G[k].t]),rkG)}","");s=sub(s,"${seg('g',GK.map(k=>[k,G[k].t]),hpG)}","");s=sub(s,"<h3>種目</h3>${seg('g',GK.map(k=>[k,G[k].t]),g)}","")
  # 設定はその種目の分だけ
  i=s.index('\n  <h3>ビリヤード: 狙いの線');k=s.index('\n  <h3>エアホッケー: 何点先取');e=s.index('\n',k+3);bl=s[i:k];hp=s[k:e]
  p=hp.index('<h3>卓球: 何点先取');hk=hp[:p];pg=hp[p:]
  own={'billiards':bl,'golf':'','hockey':hk,'pong':'\n  '+pg}[g];own=own.replace('ビリヤード: ','').replace('エアホッケー: ','').replace('卓球: ','')
  s=s[:i]+own+s[e:]
  s=s.replace("種目の画面へ","ホームへ");open(w+'shell_a.js','w').write(s)
  p=open(S+'play.js').read();i=p.index('const load={');j=p.index('\n',i);p=p[:i]+f"const load={{{g}:()=>import('./g_{g}.js')}};"+p[j:];p=p.replace('種目の画面へ','ホームへ').replace('、ビリヤードかミニゴルフをお試しください','、時間をおいてお試しください');open(w+'play.js','w').write(p)
  n=open(S+'net.js').read();n=sub(n,"SK='settings_sports'",f"SK='settings_{g}'");open(w+'net.js','w').write(n)
  if g=='hockey':
    q=open(w+'g_hockey.js').read();q=sub(q,"'NICE'","'FACE'");q=sub(q,"'SHOT'","'OFF'");open(w+'g_hockey.js','w').write(q)
  open(w+'main.js','w').write(open(w+'shell_a.js').read()+'\n'+p+'\n'+open(S+'tail.js').read())
  subprocess.check_call(['/home/claude/dl/npm/node_modules/.bin/esbuild',w+'main.js','--bundle','--splitting','--format=esm','--minify','--target=es2021','--outdir='+o,'--entry-names=app','--chunk-names=[name]-[hash]','--legal-comments=none','--log-level=warning'],env={**os.environ,'NODE_PATH':'/home/claude/dl/npm/node_modules'})
  for x in A:
    if x!=g:os.remove(f'{o}img/{x}.webp')
  os.remove(o+'img/ball.webp')
  H=open(o+'index.html').read();H=re.sub(r'<title>.*?</title>',f'<title>{name} | {kind}</title>',H);H=re.sub(r'(name="description" content=")[^"]*',r'\g<1>'+desc,H);H=re.sub(r'(og:title" content=")[^"]*',r'\g<1>'+name,H);H=re.sub(r'(og:description" content=")[^"]*',r'\g<1>'+desc,H);H=H.replace('nice-shot-sports',slug+'-game');H=re.sub(r'(web-app-title" content=")[^"]*',r'\g<1>'+name,H);open(o+'index.html','w').write(H)
  json.dump({"name":name,"short_name":name,"start_url":"./","display":"standalone","background_color":"#14211f","theme_color":"#14211f","lang":"ja","icons":[{"src":"img/icon-192.png","sizes":"192x192","type":"image/png"},{"src":"img/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]},open(o+'manifest.webmanifest','w'),ensure_ascii=False)
  t=open(o+'LICENSES.txt').read().replace('NICE SHOT',name);open(o+'LICENSES.txt','w').write(t)
  # アイコンと共有用の画像
  f=B+f'art/I_{g}.png'
  if os.path.exists(f):
    from PIL import Image,ImageDraw,ImageFont
    im=Image.open(f).convert('RGB')
    for a,z in(('icon-512',512),('icon-192',192),('apple-touch-icon',180),('favicon',64)):im.resize((z,z),3).save(f'{o}img/{a}.png',optimize=True)
    og=Image.new('RGB',(1200,630),'#14211f');og.paste(im.resize((630,630),3),(0,0));d=ImageDraw.Draw(og);F='/tmp/seed.ttf';z=90
    while d.textlength(name,font=ImageFont.truetype(F,z))>500:z-=2
    d.text((670,300),name,font=ImageFont.truetype(F,z),fill='#fff',anchor='lm');d.text((672,385),kind,font=ImageFont.truetype(F,34),fill='#c8d1ce',anchor='lm');og.save(o+'img/og.jpg',quality=90)
  shutil.rmtree(w);print(slug,name,sorted(x for x in os.listdir(o) if x.endswith('.js')))
