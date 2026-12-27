{
const $=i=>document.getElementById(i),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
const PICS=PICDATA.map(([id,name,cat,n,c,by,redo],i)=>({id,name,cat,n,c,by,redo,i})),byId=Object.fromEntries(PICS.map(p=>[p.id,p]));
const db={get(k,d){try{return JSON.parse(localStorage.getItem('hue:'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('hue:'+k,JSON.stringify(v));return true}catch{return false}},del(k){try{localStorage.removeItem('hue:'+k)}catch{}}};
const opt=Object.assign({snd:true,bgm:true,vib:true,mark:true,next:true,near:true,num:1,tone:0},db.get('opt',{}));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const loadImg=s=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=s});
const INK='#1c2b47',FONT='"Zen Kaku Gothic New",sans-serif';
const lum=h=>{const n=parseInt(h,16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255};
const on=h=>lum(h)>.58?INK:'#fff';

/* ---- 音 ---- */
// 楽器の録音は VCSL (CC0)。塗るたびに五音音階を行き来して、続けて塗ると曲のように聞こえる
const TONE=['marimba','harp','glock'];let ac,out,step=2;const raw={},bufs={};
const decode=()=>{const k=TONE[opt.tone];for(let i=0;i<8;i++){const f=k+i;if(!raw[f])raw[f]=fetch('s/'+f+'.wav').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b,d=>bufs[f]=d,()=>{})).catch(()=>{delete raw[f]})}};
const wake=()=>{if(!opt.snd)return;try{if(!ac){ac=new(window.AudioContext||webkitAudioContext);out=ac.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=5;out.connect(ac.destination)}decode();if(ac.state=='suspended')ac.resume()}catch{}};
const note=(i,v,t=0)=>{const b=bufs[TONE[opt.tone]+i];if(!b)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=v;s.connect(g);g.connect(out);s.start(ac.currentTime+t)};
const snd=k=>{if(!opt.snd||!ac)return;
  if(k=='fill'){step+=[-2,-1,1,1,2][Math.random()*5|0];if(step<0)step=1+(Math.random()*2|0);if(step>7)step=5+(Math.random()*2|0);note(step,.75)}
  else if(k=='color')[2,4,7].forEach((n,i)=>note(n,.6,.12+i*.09));
  else if(k=='win')[0,2,3,5,7].forEach((n,i)=>note(n,.7,i*.12)),[2,5,7].forEach(n=>note(n,.5,.85));
  else if(k=='pick')note(5,.22);
  else if(k=='no')note(0,.3)};
const buzz=t=>{if(opt.vib)try{navigator.vibrate?.(t)}catch{}};
try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch{}
const BG=['satie','bach','aria'];let bgi=0,bg=null;
const music=()=>{if(!opt.bgm||document.hidden){bg?.pause();return}if(!bg){bg=new Audio(`s/bgm-${BG[bgi]}.mp3`);bg.volume=.6;bg.onended=()=>{bgi=(bgi+1)%3;bg.src=`s/bgm-${BG[bgi]}.mp3`;bg.play().catch(()=>{})}}if(bg.paused)bg.play().catch(()=>{})};
for(const t of['pointerup','touchend','click','keyup'])addEventListener(t,()=>{wake();music()},true);
document.addEventListener('visibilitychange',()=>{music();if(document.hidden)save(true)});

/* ---- 絵のデータ ---- */
async function load(id,mode){
  const d=await fetch(`d/${id}.json?7`).then(r=>{if(!r.ok)throw 0;return r.json()});
  const R=d.regs.map((g,i)=>({i,c:g[0],x:g[1],y:g[2],r:g[3],b:g.slice(4,8),p:new Path2D(g[8]),t:g[9],on:false}));
  const L=mk(d.w,d.h),g=L.getContext('2d'),o={id,w:d.w,h:d.h,pal:d.pal,R,L,g,ink:d.ink.map(([c,p])=>['#'+c,new Path2D(p)])};o.mode=mode;if(mode=='reveal'){o.img=await loadImg(`a/${id}.webp`);o.pat=o.g.createPattern(o.img,'no-repeat')}clear(o);o.B=blanks(o);return o}
function clear(o){const g=o.g;g.globalCompositeOperation='source-over';g.clearRect(0,0,o.w,o.h);g.lineJoin='round';g.lineWidth=1.6;if(o.mode!='mystery'||o.done)for(const [c,p] of o.ink){g.fillStyle=g.strokeStyle=c;g.fill(p,'evenodd');g.stroke(p)}for(const r of o.R)r.on=false;
  // 色は黒い輪郭の下に入れる。はみ出しが輪郭にかからない
  g.globalCompositeOperation='destination-over';g.lineWidth=4.4}
// 塗る色は、下に並ぶ番号の色とまったく同じにする
const paintOf=(o,r)=>o.pat||'#'+o.pal[r.c];
const paint=(o,r)=>{o.g.fillStyle=o.g.strokeStyle=paintOf(o,r);o.g.fill(r.p,'evenodd');o.g.stroke(r.p)};
// 塗る途中:タップした点から色が広がる
const spread=(o,r,g,x,y,k)=>{const R=Math.max(...[[r.b[0],r.b[1]],[r.b[2],r.b[1]],[r.b[0],r.b[3]],[r.b[2],r.b[3]]].map(p=>Math.hypot(p[0]-x,p[1]-y)))+4;g.save();g.beginPath();g.arc(x,y,R*Math.max(0,k),0,TAU);g.clip();g.fillStyle=g.strokeStyle=paintOf(o,r);g.lineWidth=4.4;g.lineJoin='round';g.fill(r.p,'evenodd');g.stroke(r.p);g.restore()};
// 塗る前の場所:白い紙に細い黒線。先に線を引いてから中を白く塗り、となりと線が二重にならないようにする
const LINE='#2b3038';
const blanks=o=>{const c=mk(o.w,o.h),g=c.getContext('2d');g.lineWidth=4.2;g.lineJoin='round';g.strokeStyle=LINE;g.fillStyle='#fff';g.fillRect(0,0,o.w,o.h);if(o.mode!='mystery')for(const r of o.R){g.stroke(r.p);g.fill(r.p,'evenodd')}return c};
const thumb=(o,S=300)=>{const c=mk(S,S),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,S,S);const z=S/Math.max(o.w,o.h);g.translate((S-o.w*z)/2,(S-o.h*z)/2);g.scale(z,z);g.drawImage(o.B,0,0);g.drawImage(o.L,0,0);return c.toDataURL('image/webp',.6)};

/* ---- 画面の切りかえ ---- */
let cur='',back='home',galY=0;
const show=n=>{cur=n;for(const i of['home','gal','set','game'])$(i).hidden=i!=n;if(n=='home'){home();heroOn()}else heroOff();if(n=='gal')scrollTo(0,galY);else scrollTo(0,0);document.querySelector('meta[name=theme-color]').content='#c9e3ea'};
addEventListener('scroll',()=>{if(cur=='gal')galY=scrollY},{passive:true});
// 塗る場所を分け直す前の塗りかけは使わない
const FAV=new Set(db.get('fav',[]));
const prog=id=>{const s=db.get('p:'+id);return s&&!s.done&&s.v!=3?null:s};

/* ---- ホーム ---- */
// 題字:線だけの文字に、星月夜の色が半分まで入る
function title(){const s=$('title');if(s.childElementCount)return;const t=x=>`<text x="320" y="94" text-anchor="middle" textLength="624" lengthAdjust="spacingAndGlyphs" font-family="'Bowlby One',sans-serif" font-size="76" ${x}>HALF PAINTED</text>`;
  const end='M250 128L390 0H1010L870 128Z',from='M650 128L790 0H1010L870 128Z';
  s.innerHTML=`<defs><clipPath id="tc"><path d="${still?end:from}"><animate attributeName="d" from="${from}" to="${end}" begin="indefinite" dur="1.3s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".2 .7 .2 1"/></path></clipPath><pattern id="tp" patternUnits="userSpaceOnUse" x="90" y="-60" width="540" height="390"><image href="title.webp" width="540" height="390" preserveAspectRatio="xMidYMid slice"/></pattern></defs>${t(`fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`)}<g clip-path="url(#tc)">${t('fill="url(#tp)"')}</g>`;
  if(!still)setTimeout(()=>s.querySelector('animate').beginElement(),450)}
let H=null,hraf=0,hrun=false,hwait=0;const HERO=['m19','b2','e1','c764','b85','c312','b196','c272','b153'];let hk=0;
function hsize(){if(!H)return;const s=$('sheet').getBoundingClientRect(),z=Math.min((s.width-14)/H.w,(s.height-18)/H.h),c=$('hc'),d=Math.min(2.5,devicePixelRatio||1);c.style.width=H.w*z+'px';c.style.height=H.h*z+'px';c.width=H.w*z*d;c.height=H.h*z*d;H.z=z*d}
async function hnext(){const id=HERO[hk++%HERO.length];try{H=await load(id)}catch{H=null;return}
  // 近い色ごとに、左から右へ塗り進める
  H.q=[...H.R].sort((a,b)=>a.c-b.c||a.x-b.x);H.t0=0;H.k=0;H.a=[];H.gap=cl(9000/H.q.length,28,260);hsize()}
function hframe(t){hraf=0;if(!hrun||!H)return;if(!H.t0)H.t0=t+500;const e=t-H.t0;
  if(still){H.q.slice(0,H.q.length*.6|0).forEach(r=>{if(!r.on){r.on=true;paint(H,r)}});}
  else while(H.k<H.q.length&&e>H.k*H.gap){const r=H.q[H.k++];H.a.push([r,t]);r.on=true;}
  H.a=H.a.filter(([r,s])=>{if(t-s>=420){paint(H,r);return false}return true});
  const c=$('hc'),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.setTransform(H.z,0,0,H.z,0,0);g.drawImage(H.B,0,0);
  for(const [r,s] of H.a)spread(H,r,g,r.x,r.y,1-(1-(t-s)/420)**2);
  g.drawImage(H.L,0,0);
  for(const r of H.R)if(!r.on&&r.r*H.z>11)num(g,r,H.z,Math.min(r.r*H.z*.8,30),'#5b6b80');
  if(H.k>=H.q.length&&!H.a.length){hwait=setTimeout(async()=>{await hnext();if(hrun&&!hraf)hraf=requestAnimationFrame(hframe)},3200);return}
  if(!still)hraf=requestAnimationFrame(hframe)}
const num=(g,r,z,px,col)=>{g.font=`700 ${px/z}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(r.c+1,r.x,r.y+px/z*.04)};
async function heroOn(){title();hrun=true;if(!H)await hnext();hsize();if(hrun&&!hraf){if(H)H.t0&&=performance.now()-H.k*H.gap;hraf=requestAnimationFrame(hframe)}}
const heroOff=()=>{hrun=false;clearTimeout(hwait);cancelAnimationFrame(hraf);hraf=0;if(H&&H.k>=H.q.length)H=null};
function home(){const l=byId[db.get('last')],p=l&&prog(l.id),go=p&&!p.done;$('cont').hidden=!go;$('toGal').className=go?'sub':'go';if(go){$('cont').innerHTML='つづきから<small></small>';$('cont').lastChild.textContent=`${l.name} ${Math.floor(p.f.length/l.n*100)}%`}}
$('cont').onclick=()=>open(byId[db.get('last')]);
$('toGal').onclick=$('noneGo').onclick=()=>{lev=0;gallery('すべて',cat!='すべて')};$('toMine').onclick=()=>gallery('自分の作品');
$('hSet').onclick=$('gSet').onclick=$('gear').onclick=()=>{back=cur;if(cur=='game')save(true);show('set')};
$('sBack').onclick=()=>{if(back=='game'&&!G)back='gal';if(back=='gal')gallery(cat);else show(back);if(back=='game'){layout(true)}};
document.querySelector('[data-home]').onclick=()=>show('home');

/* ---- 一覧 ---- */
const CATS=['すべて','お気に入り','塗りかけ','完成',...new Set(PICS.map(p=>p.cat)),'自分の作品'];let cat='すべて',lev=0;
CATS.forEach(c=>{const b=document.createElement('button');b.textContent=c;b.onclick=()=>gallery(c,true);$('cats').append(b)});
const LV=['すべて','かんたん','ふつう','じっくり','大作'],lvi=n=>n<45?1:n<100?2:n<250?3:4;
LV.forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{lev=i;gallery(cat,true)};$('lv').append(b)});
const HEART='<svg class="i" viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0112 7.3a4.2 4.2 0 017.5 2.5C19.5 15.4 12 20 12 20z"/></svg>';
const seen=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){const i=e.target;i.style.backgroundImage=`url(${i.dataset.s})`;seen.unobserve(i)}},{rootMargin:'500px'});
// 「すべて」は分類が片よらないように混ぜて並べる
const MIX=(()=>{const g={};PICS.forEach(p=>(g[p.cat]??=[]).push(p));return Object.values(g).flatMap(l=>l.map((p,i)=>[(i+.5)/l.length,p])).sort((a,b)=>a[0]-b[0]).map(x=>x[1])})();
function gallery(c,top){if(c!=cat||top)galY=0;cat=c;$('gt').textContent=c=='自分の作品'?c:'絵をえらぶ';
  [...$('cats').children].forEach((b,i)=>b.setAttribute('aria-pressed',CATS[i]==c));[...$('lv').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==lev));
  const mine=f=>PICS.map(p=>[p,prog(p.id)]).filter(x=>x[1]&&f(x[1])).sort((a,b)=>(b[1].t||0)-(a[1].t||0)).map(x=>x[0]);
  let l=c=='すべて'?MIX:c=='お気に入り'?PICS.filter(p=>FAV.has(p.id)):c=='塗りかけ'?mine(s=>!s.done):c=='完成'?mine(s=>s.done):c=='自分の作品'?mine(()=>1):PICS.filter(p=>p.cat==c);
  const all=l.length;if(lev)l=l.filter(p=>lvi(p.n)==lev);
  seen.disconnect();const g=$('grid');g.textContent='';$('none').hidden=l.length>0;$('noneT').textContent=all?'この多さの絵はありません。':c=='お気に入り'?'お気に入りはまだありません。絵の左上のハートで登録できます。':'まだ塗った絵がありません。';
  if(c=='すべて'&&!lev){const b=document.createElement('button');b.id='myst';b.innerHTML='<span class="q">?</span><span><b>ミステリー</b><small>何の絵かは、塗り終わるまで秘密です</small></span>';b.onclick=()=>{const q=PICS.filter(p=>!prog(p.id)&&p.n<260);const p=q[Math.random()*q.length|0];if(p)open(p,'mystery')};g.append(b)}
  for(const p of l){const s=prog(p.id),sec=s?.m=='mystery'&&!s.done,d=document.createElement('div');d.className='pic'+(s?.done?s.m=='reveal'?' full':' done':s?' mid':'');
    d.innerHTML='<button class="tile"><span class="im"></span><b></b><small></small></button>';const b=d.firstChild,im=b.firstChild;let src=`t/${p.id}.webp?8`;
    if(s&&!s.done){const t=db.get('t:'+p.id);if(t)src=t;else d.className='pic';im.innerHTML=`<span class="pr"><i style="width:${s.f.length/p.n*100}%"></i></span>`}
    if(s?.done){im.innerHTML='<span class="ok"><svg class="i" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';if(s.m=='reveal')src=`a/${p.id}.webp`}
    im.dataset.s=src;b.children[1].textContent=sec?'ミステリー':p.name;b.children[2].textContent=(p.by&&!sec?p.by+' / ':'')+`${p.n}か所 ${p.c}色`;
    b.onclick=()=>s&&!s.done?open(p):pick(p);
    const h=document.createElement('button');h.className='fav';h.innerHTML=HEART;const u=()=>{h.setAttribute('aria-pressed',FAV.has(p.id));h.setAttribute('aria-label',FAV.has(p.id)?'お気に入りから外す':'お気に入りに入れる')};u();h.onclick=()=>{FAV.has(p.id)?FAV.delete(p.id):FAV.add(p.id);db.set('fav',[...FAV]);u();snd('pick')};
    d.append(h);g.append(d);seen.observe(im)}
  show('gal');const a=$('cats').children[CATS.indexOf(c)];$('cats').scrollTo({left:a.offsetLeft-innerWidth/2+a.offsetWidth/2})}
/* 塗る前の確認:絵の大きさと塗りかたをえらぶ */
let pm='';
function pick(p,again){const s=prog(p.id),done=s?.done;pm=again&&s?.m=='reveal'?'reveal':'';$('pkI').style.backgroundImage=`url(t/${p.id}.webp?8)`;$('pkI').style.backgroundPosition=done?'100% 0':'0 0';$('pkT').textContent=p.name;
  $('pkC').textContent='';for(const t of[p.by,p.cat,LV[lvi(p.n)],`${p.n}か所`,`${p.c}色`])if(t){const e=document.createElement('span');e.textContent=t;$('pkC').append(e)}
  const u=()=>{[...$('pkM').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==pm));$('pkN').textContent=(pm?'塗ったところから、元の絵の細かい陰影が現れます。':'番号の色でそのまま塗ります。')+(done?'塗り始めると、今の完成した絵と入れ替わります。':'')};for(const b of $('pkM').children)b.onclick=()=>{pm=b.dataset.m;u();snd('pick')};u();
  $('pkV').hidden=!done||!!again;$('pkV').onclick=()=>{$('pick').hidden=true;open(p)};$('pkG').textContent=done?'もう一度塗る':'塗る';$('pkG').onclick=()=>{$('pick').hidden=true;open(p,pm,true)};$('pick').hidden=false}
$('pick').onclick=e=>{if(e.target==$('pick'))$('pick').hidden=true};$('pkX').onclick=()=>$('pick').hidden=true;

/* ---- 設定 ---- */
const OP=[['o1','snd','効果音'],['o1','bgm','BGM','ピアノ曲を3曲くり返します'],['o1','vib','振動','対応している機種だけ動きます'],['o2','mark','塗る場所に模様をつける','えらんだ色の場所が斜線で見えます'],['o2','near','近くのタップでも塗る','細かい場所から少しずれても塗れます'],['o2','next','次の色へ自動で進む','1色塗り終えると次の番号に変わります']];
for(const [w,k,n,d] of OP){const b=document.createElement('button');b.className='opt';b.setAttribute('role','switch');b.innerHTML=`<span>${n}${d?`<small>${d}</small>`:''}</span><i></i>`;const u=()=>b.setAttribute('aria-checked',opt[k]);u();b.onclick=()=>{opt[k]=!opt[k];u();db.set('opt',opt);music();if(k=='vib')buzz(30);wake();snd('pick')};$(w).append(b)}
{const d=document.createElement('div');d.className='opt';d.innerHTML='<span>番号の大きさ</span><div class="seg"></div>';['小','中','大'].forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{opt.num=i;db.set('opt',opt);u()};d.lastChild.append(b)});const u=()=>[...d.lastChild.children].forEach((b,i)=>b.setAttribute('aria-pressed',opt.num==i));u();$('o2').append(d)}
{const d=document.createElement('div');d.className='opt';d.innerHTML='<span>塗る音</span><div class="seg"></div>';['マリンバ','ハープ','鉄琴'].forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{opt.tone=i;db.set('opt',opt);wake();u();const f=()=>snd('color');bufs[TONE[i]+7]?f():setTimeout(f,350)};d.lastChild.append(b)});const u=()=>[...d.lastChild.children].forEach((b,i)=>b.setAttribute('aria-pressed',opt.tone==i));u();$('o1').firstChild.after(d)}
const ask=(t,p,y,f)=>{$('at').textContent=t;$('ap').textContent=p;$('aY').textContent=y;$('ask').hidden=false;$('aN').onclick=()=>$('ask').hidden=true;$('aY').onclick=()=>{$('ask').hidden=true;f()}};
$('ask').onclick=e=>{if(e.target==$('ask'))$('ask').hidden=true};
$('wipe').onclick=()=>ask('記録をすべて消しますか','塗りかけの絵と完成した絵が、すべて塗る前の状態にもどります。元にはもどせません。','すべて消す',()=>{for(const p of PICS){db.del('p:'+p.id);db.del('t:'+p.id)}db.del('last');G=null;$('wipe').firstChild.textContent='記録を消しました';setTimeout(()=>$('wipe').firstChild.textContent='塗った記録をすべて消す',2500)});

/* ---- 塗る ---- */
const cv=$('cv'),x=cv.getContext('2d');let G=null,V={s:1,x:0,y:0},F0=V,VW=0,VH=0,D=1,raf=0,fly=null,sv=0,busy=false,hatch,replay=null;
const need=()=>{if(!raf)raf=requestAnimationFrame(frame)};
{const c=mk(10,10),g=c.getContext('2d');g.fillStyle='#dbe3e9';g.fillRect(0,0,10,10);g.strokeStyle='#8fa1b2';g.lineWidth=2.6;g.beginPath();g.moveTo(-2,12);g.lineTo(12,-2);g.moveTo(-7,7);g.lineTo(7,-7);g.moveTo(3,17);g.lineTo(17,3);g.stroke();hatch=c}
function layout(keep){if(!G)return;VW=innerWidth;VH=$('game').clientHeight;D=Math.min(3,devicePixelRatio||1);cv.width=VW*D;cv.height=VH*D;
  const top=$('fl').parentNode.querySelector('.top').offsetHeight,bot=G.done?$('win').offsetHeight:$('pal').offsetHeight,m=14,s=Math.min((VW-m*2)/G.w,(VH-top-bot-m*2)/G.h);
  F0={s,x:(VW-G.w*s)/2,y:top+(VH-top-bot-G.h*s)/2};if(!keep)V={...F0};need()}
const goTo=(v,ms=320,f)=>{fly={a:{...V},b:v,t:performance.now(),ms:still?1:ms,f};need()};
async function open(p,mode='',fresh){if(busy)return;busy=true;// もう一度塗るときも、1か所塗るまでは前の完成を残しておく
  const s=!fresh&&prog(p.id)||{f:[],m:mode};let o;try{o=await load(p.id,s.m||'')}catch{busy=false;show('home');return}busy=false;G=o;G.pic=p;G.pc=0;if(s.done&&!G.done){G.done=true;clear(G);G.done=false}G.f=s.f.filter(i=>o.R[i]);G.done=!!s.done;if(G.done)o.R.forEach(r=>{if(!G.f.includes(r.i))G.f.push(r.i)});G.an=[];G.left=o.pal.map(()=>0);G.tot=o.pal.map(()=>0);replay=null;
  for(const i of G.f){o.R[i].on=true;paint(o,o.R[i])}
  for(const r of o.R){G.tot[r.c]++;if(!r.on)G.left[r.c]++}
  G.col=G.left.findIndex(n=>n);db.set('last',p.id);
  $('nm').textContent=G.mode=='mystery'&&!G.done?'ミステリー':p.name;$('win').hidden=!G.done;$('pal').hidden=$('fl').hidden=G.done;if(G.done)$('wt').textContent=p.name;show('game');swatches();sel(G.col,true);meter();layout();
  if(!G.f.length&&!db.get('tip')){db.set('tip',1);toast('番号の色で、斜線の場所をタップ',3200)}}
const meter=()=>$('mt').style.width=G.f.length/G.R.length*100+'%';
function swatches(){const p=$('pal');p.textContent='';G.sw=G.pal.map((h,i)=>{const b=document.createElement('button');b.className='sw'+(G.left[i]?'':' end');b.style.setProperty('--c','#'+h);b.style.color=on(h);b.setAttribute('aria-label',`${i+1}番の色`);b.innerHTML=`<em>${i+1}</em>`;b.onclick=()=>{snd('pick');sel(i)};p.append(b);return b});G.pal.forEach((_,i)=>swp(i))}
const swp=i=>G.sw[i].style.setProperty('--p',(1-G.left[i]/G.tot[i])*100+'%');
function sel(i,now){if(i<0)return;G.col=i;G.hl=null;G.sw.forEach((b,k)=>b.setAttribute('aria-pressed',k==i));const b=G.sw[i];$('pal').scrollTo({left:b.offsetLeft-innerWidth/2+29,behavior:now||still?'auto':'smooth'});need()}
let tt;const toast=(t,ms=1600)=>{$('toast').textContent=t;$('toast').style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>$('toast').style.opacity=0,ms)};
function save(now){clearTimeout(sv);sv=0;const w=()=>{if(!G||!G.f.length)return;const p=G.pic;const o={f:G.f,done:G.done,t:Date.now(),v:3,m:G.mode||undefined};if(!db.set('p:'+p.id,o)){for(const q of PICS)if(q!=p)db.del('t:'+q.id);db.set('p:'+p.id,o)}if(G.done)db.del('t:'+p.id);else if(now)db.set('t:'+p.id,thumb(G))};
  if(now)w();else sv=setTimeout(w,250)}
function hit(px,py){const X=(px-V.x)/V.s,Y=(py-V.y)/V.s;const inb=(r,m)=>X>=r.b[0]-m&&X<=r.b[2]+m&&Y>=r.b[1]-m&&Y<=r.b[3]+m;
  let h=null;for(const r of G.R)if(inb(r,0)&&x.isPointInPath(r.p,X,Y,'evenodd')){h=r;break}
  if(h&&h.c==G.col&&!h.on)return[h,X,Y];
  if(opt.near){ // 指の太さぶんのずれを許す
    const T=16/V.s;let best=null,bd=1e9;for(const r of G.R)if(!r.on&&r.c==G.col&&inb(r,T))for(let k=1;k<=3&&bd>k;k++)for(let a=0;a<12;a++)if(x.isPointInPath(r.p,X+Math.cos(a*TAU/12)*T*k/3,Y+Math.sin(a*TAU/12)*T*k/3,'evenodd')){if(k<bd){bd=k;best=r}break}
    if(best)return[best,X,Y]}
  return[h,X,Y]}
function tap(px,py){if(!G||G.done)return;x.setTransform(1,0,0,1,0,0);const [r,X,Y]=hit(px,py);if(!r||r.on)return;
  if(r.c!=G.col){snd('no');return}
  r.on=true;G.f.push(r.i);G.hl=null;G.left[r.c]--;G.an.push({r,x:cl(X,r.b[0],r.b[2]),y:cl(Y,r.b[1],r.b[3]),t:performance.now()});meter();swp(r.c);snd('fill');buzz(12);
  if(!G.left[r.c]){G.sw[r.c].classList.add('end');if(G.left.some(n=>n)){snd('color');if(opt.next){let n=r.c;do n=(n+1)%G.pal.length;while(!G.left[n]);setTimeout(()=>G&&!G.done&&!G.left[G.col]&&sel(n),260)}}}
  if(G.f.length==G.R.length)finish();else save();need()}
function pickAt(px,py){if(!G||G.done)return;x.setTransform(1,0,0,1,0,0);const [r]=hit(px,py);if(r&&!r.on&&r.c!=G.col){sel(r.c);snd('pick');buzz(20)}}
function finish(){G.done=true;save(true);const o=G;setTimeout(()=>{if(G!=o)return;if(o.mode=='mystery'){clear(o);for(const r of o.R){r.on=true;paint(o,r)}o.pc++}o.ft=performance.now();need()},640);setTimeout(()=>{if(G!=o)return;$('pal').hidden=$('fl').hidden=true;$('win').hidden=false;$('wt').textContent=`${o.pic.name}が完成しました`;$('nm').textContent=o.pic.name;snd('win');buzz([30,60,30]);const v={...V};layout(true);V=v;goTo(F0,700)},650)}
const vis=r=>r.b[2]*V.s+V.x>0&&r.b[0]*V.s+V.x<VW&&r.b[3]*V.s+V.y>0&&r.b[1]*V.s+V.y<VH;
const setHatch=(g,z)=>{const p=g.createPattern(hatch,'repeat');p.setTransform?.(new DOMMatrix().scale(D*.8/z));return p};
const nums=g=>{const z=V.s*D,K=[.8,1,1.3][opt.num],mn=7.5*K;for(const r of G.R){if(r.on)continue;if(G.mode=='mystery'&&r.c!=G.col)continue;const px=cl(r.r*V.s*1.05*K,0,22*K);if(px<mn||!vis(r))continue;num(g,r,z,px*D,r.c==G.col?'#111827':'#5d6877')}};
/* 止まっている間は、今の倍率で線と色を描き直す。拡大しても線がぼけない */
const SC=mk(1,1),sg=SC.getContext('2d');
function sharp(){const g=sg,z=V.s*D;if(SC.width!=cv.width||SC.height!=cv.height){SC.width=cv.width;SC.height=cv.height}g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,SC.width,SC.height);g.setTransform(z,0,0,z,V.x*D,V.y*D);
  g.save();g.beginPath();g.rect(0,0,G.w,G.h);g.clip();g.fillStyle='#fff';g.fillRect(0,0,G.w,G.h);g.lineJoin='round';
  if(G.done&&G.pat)g.drawImage(G.img,0,0);else{const lw=Math.min(2.1*D/z,6),R=G.R.filter(vis),an=new Set(G.an.map(a=>a.r)),h=setHatch(g,z);
    for(const r of R)if(!r.on||an.has(r)){const me=r.c==G.col&&!r.on;if(G.mode!='mystery'||me){g.lineWidth=lw;g.strokeStyle=LINE;g.stroke(r.p)}g.fillStyle=me&&(opt.mark||G.mode=='mystery')?h:'#fff';g.fill(r.p,'evenodd')}
    g.lineWidth=Math.max(4.4,lw+.6*D/z);for(const r of R)if(r.on&&!an.has(r)){g.fillStyle=g.strokeStyle=paintOf(G,r);g.stroke(r.p)}for(const r of R)if(r.on&&!an.has(r)){g.fillStyle=paintOf(G,r);g.fill(r.p,'evenodd')}
    if(G.mode!='mystery'||G.done)for(const [c,p] of G.ink){g.fillStyle=c;g.fill(p,'evenodd')}
    if(!G.done)nums(g)}
  g.restore()}
let vk='',vt=0;
function frame(t){raf=0;if(!G||cur!='game')return;let more=false;
  if(fly){const k=cl((t-fly.t)/fly.ms,0,1),e=1-(1-k)**3;for(const q of['s','x','y'])V[q]=fly.a[q]+(fly.b[q]-fly.a[q])*e;if(k<1)more=true;else{const f=fly.f;fly=null;f?.()}}
  const z=V.s*D;x.setTransform(1,0,0,1,0,0);x.fillStyle='#e6f1f4';x.fillRect(0,0,cv.width,cv.height);
  x.setTransform(z,0,0,z,V.x*D,V.y*D);x.shadowColor='rgba(28,43,71,.25)';x.shadowBlur=22*D;x.shadowOffsetY=6*D;x.fillStyle='#fff';x.fillRect(0,0,G.w,G.h);x.shadowColor='transparent';x.shadowBlur=x.shadowOffsetY=0;
  x.save();x.beginPath();x.rect(0,0,G.w,G.h);x.clip();x.imageSmoothingQuality='high';
  if(replay){more=drawReplay(t)||more;x.restore();if(more)need();return}
  G.an=G.an.filter(a=>{if(still||t-a.t>=300){paint(G,a.r);G.pc++;return false}return true});
  const k=[V.s,V.x,V.y,cv.width,cv.height].join();if(k!=vk){vk=k;vt=t}
  const key=[k,G.id,G.col,G.pc,G.done,opt.mark,opt.num].join('|'),idle=!fly&&!P.size&&(t-vt>90||G.sv==k);let ok=G.sk==key;
  if(!ok&&idle){sharp();G.sk=key;G.sv=k;ok=true}
  if(ok){x.setTransform(1,0,0,1,0,0);x.drawImage(SC,0,0);x.setTransform(z,0,0,z,V.x*D,V.y*D)}
  else{x.drawImage(G.B,0,0);if(!G.done&&(opt.mark||G.mode=='mystery')){x.fillStyle=setHatch(x,z);for(const r of G.R)if(!r.on&&r.c==G.col&&vis(r))x.fill(r.p,'evenodd')}if(!fly&&!P.size)more=true}
  if(G.an.length){for(const a of G.an)spread(G,a.r,x,a.x,a.y,1-(1-(t-a.t)/300)**2);more=true}
  if(!ok){x.drawImage(G.L,0,0);if(!G.done)nums(x)}else if(G.an.length&&G.mode!='mystery')for(const [c,p] of G.ink){x.fillStyle=c;x.fill(p,'evenodd')}
  if(!G.done&&G.hl&&!G.hl.on){const r=G.hl,k=(t-G.ht)/900;if(k<3){x.strokeStyle='#d9472b';x.lineWidth=3.5*D/z;x.beginPath();x.arc(r.x,r.y,Math.max(r.r,10/V.s)+(8+6*Math.sin(k*TAU))/V.s,0,TAU);x.stroke();more=true}else G.hl=null}
  // リビールは最後に元の絵へなじませる
  if(G.done&&G.pat){const q=G.ft?cl((t-G.ft)/900,0,1):0;if(q<1&&G.f.length&&ok&&G.ft){x.globalAlpha=1-q;x.drawImage(G.L,0,0);x.globalAlpha=1;more=true}}
  x.restore();if(more)need()}
// 塗った順の再生
function drawReplay(t){const o=G,q=replay;if(!q.t)q.t=t;const N=o.f.length,k=Math.min(N,Math.floor((t-q.t)/q.gap));while(q.k<k){const r=o.R[o.f[q.k++]];r.on=true;paint(o,r);}
  x.drawImage(o.B,0,0);x.drawImage(o.L,0,0);if(q.k>=N){replay=null;o.pc++;o.ft=t;need()}return true}
$('wPlay').onclick=()=>{if(replay)return;clear(G);replay={k:0,t:0,gap:cl(6000/G.f.length,16,160)};need()};
$('wAgain').onclick=()=>{if(!replay)pick(G.pic,true)};
$('wNext').onclick=()=>{const l=MIX,i=l.indexOf(G.pic);for(let k=1;k<l.length;k++){const p=l[(i+k)%l.length];if(!prog(p.id)?.done)return open(p)}gallery('自分の作品')};
$('wSave').onclick=()=>{const p=G.pic,c=mk(G.w,G.h),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(G.pat?G.img:G.L,0,0);c.toBlob(async b=>{const f=new File([b],p.name+'.png',{type:'image/png'});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch{}return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},'image/png')};
$('bFit').onclick=()=>goTo(F0);
$('bHint').onclick=()=>{const c=[(VW/2-V.x)/V.s,(VH/2-V.y)/V.s],l=G.R.filter(r=>!r.on&&r.c==G.col&&r!=G.hl);const r=l.sort((a,b)=>Math.hypot(a.x-c[0],a.y-c[1])-Math.hypot(b.x-c[0],b.y-c[1]))[0]||G.hl;if(!r)return;
  const s=cl(Math.max(V.s,20/r.r),F0.s,Math.max(F0.s*14,3));G.hl=r;G.ht=performance.now();goTo({s,x:VW/2-r.x*s,y:VH*.46-r.y*s},420)};
$('back').onclick=()=>{save(true);G=null;gallery(cat)};
/* 指の操作:1本はタップと移動、2本は拡大 */
const P=new Map;let mv=false,lp=0,start=null,pin=null;
const lim=()=>{const mx=Math.max(F0.s*14,3);if(V.s<F0.s){V.s=F0.s}if(V.s>mx)V.s=mx;const w=G.w*V.s,h=G.h*V.s,a=VW*.5,b=VH*.45;V.x=cl(V.x,a-w,VW-a);V.y=cl(V.y,b-h,VH-b)};
const zoom=(cx,cy,f)=>{const s=cl(V.s*f,F0.s,Math.max(F0.s*14,3)),k=s/V.s;V.x=cx-(cx-V.x)*k;V.y=cy-(cy-V.y)*k;V.s=s;if(s<=F0.s*1.001)V={...F0};need()};
cv.addEventListener('pointerdown',e=>{if(!G)return;try{cv.setPointerCapture(e.pointerId)}catch{}P.set(e.pointerId,[e.clientX,e.clientY]);fly=null;if(P.size==1){mv=false;start=[e.clientX,e.clientY];clearTimeout(lp);lp=setTimeout(()=>{if(!mv&&P.size==1){mv=true;pickAt(...start)}},430)}else{mv=true;clearTimeout(lp);pin=null}});
cv.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p||!G)return;const n=[e.clientX,e.clientY];
  if(P.size==1){if(!mv&&Math.hypot(n[0]-start[0],n[1]-start[1])>9){mv=true;clearTimeout(lp);P.set(e.pointerId,n);return}if(mv){V.x+=n[0]-p[0];V.y+=n[1]-p[1];lim();P.set(e.pointerId,n);need()}return}
  P.set(e.pointerId,n);const [a,b]=[...P.values()],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin){V.x+=m[0]-pin.m[0];V.y+=m[1]-pin.m[1];zoom(m[0],m[1],d/pin.d)}pin={m,d:Math.max(d,1)}});
const up=e=>{if(!P.delete(e.pointerId))return;need();clearTimeout(lp);pin=null;if(!P.size&&!mv&&e.type=='pointerup')tap(e.clientX,e.clientY)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();if(G){fly=null;zoom(e.clientX,e.clientY,Math.exp(-e.deltaY*.0018))}},{passive:false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('gesturestart',e=>e.preventDefault());
addEventListener('resize',()=>{if(cur=='game'){const f=V.s<=F0.s*1.01;layout(!f)}if(cur=='home')hsize()});
addEventListener('pagehide',()=>save(true));
if(navigator.serviceWorker&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});

/* ---- 起動:Lapbit の表示 ---- */
const sp=$('splash'),im=sp.firstElementChild,skip=/nosplash/.test(location.hash);
const end=()=>{sp.style.opacity=0;setTimeout(()=>sp.remove(),500);show('home')};
if(skip)end();else{const go=()=>{im.style.opacity=1;setTimeout(end,1700)};im.complete?go():(im.onload=go,im.onerror=end)}
if(skip)window.__t={bufs,snd,get G(){return G},get V(){return V},open:(id,m)=>open(byId[id],m,true),tap,need,fr:frame};
}
