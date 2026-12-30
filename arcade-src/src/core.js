// 10本で共通の土台: 画面、入力、音、設定、記録、結果、LapBitアカウント
const $=(s,r=document)=>r.querySelector(s);
export const rnd=(a,b)=>a+Math.random()*(b-a),irnd=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const store={get(k,d){try{const v=localStorage.getItem('arc:'+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('arc:'+k,JSON.stringify(v))}catch{}}};
export {store};
const svg=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={pause:svg('<path d="M8 5v14M16 5v14"/>'),gear:svg('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.4"/><circle cx="8" cy="17" r="2.4"/>'),x:svg('<path d="M6 6l12 12M18 6L6 18"/>'),rank:svg('<path d="M5 21V11h4v10M10 21V4h4v17M15 21v-7h4v7"/>'),user:svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>')};

// ---- 音
let ac=null,master={},buffers={},music=null,musicName='';
const set=Object.assign({bgm:55,se:80,vib:true},store.get('set',{}));
export const settings=set;
export function audio(){if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C();for(const k of['bgm','se']){master[k]=ac.createGain();master[k].connect(ac.destination)}vol()}if(ac.state==='suspended')ac.resume();return ac}
export const bus=k=>master[k];
function vol(){if(!ac)return;master.bgm.gain.value=set.bgm/100*.7;master.se.gain.value=set.se/100}
async function sound(n){if(!(n in buffers)){buffers[n]=null;try{const a=await(await fetch(`../snd/${n}.mp3`)).arrayBuffer();buffers[n]=await new Promise((ok,ng)=>ac.decodeAudioData(a,ok,ng))}catch{delete buffers[n]}}return buffers[n]}
export function sfx(n,rate=1,gain=1){if(!ac||!set.se)return;const b=buffers[n];if(b===undefined){sound(n);return}if(!b)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=gain;s.connect(g).connect(master.se);s.start()}
async function playMusic(n){musicName=n;if(!ac||!n)return;const b=await sound(n);if(!b||musicName!==n||music)return;music=ac.createBufferSource();music.buffer=b;music.loop=true;music.connect(master.bgm);music.start()}
function stopMusic(){musicName='';try{music?.stop()}catch{}music=null}
export const vibrate=ms=>{if(set.vib)navigator.vibrate?.(ms)};

// ---- 画像
export function loadImages(map){return Promise.all(Object.entries(map).map(([k,src])=>new Promise((ok,ng)=>{const i=new Image();i.onload=()=>ok([k,i]);i.onerror=()=>ng(new Error(src));i.src=src}))).then(Object.fromEntries)}
export function sprite(c,img,x,y,w,h=w*img.height/img.width,rot=0,flip=false){if(!rot&&!flip){c.drawImage(img,x-w/2,y-h/2,w,h);return}c.save();c.translate(x,y);if(rot)c.rotate(rot);if(flip)c.scale(-1,1);c.drawImage(img,-w/2,-h/2,w,h);c.restore()}
export function text(c,s,x,y,size,{fill='#fff',stroke='rgba(8,10,14,.85)',lw=size*.14,align='center',font='Num'}={}){c.font=`700 ${size}px ${font},Seed,sans-serif`;c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.strokeText(s,x,y)}c.fillStyle=fill;c.fillText(s,x,y)}
export function particles(){const L=[];return{burst(x,y,color,n=14,sp=420,size=12){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=rnd(sp*.3,sp);L.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.25,t:0,life:rnd(.4,.8),s:rnd(size*.5,size*1.2),color,r:Math.random()*TAU,w:rnd(-12,12),k:rnd(.4,1)})}},
  spark(x,y,n=14,sp=700,color='#ffb347'){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=rnd(sp*.25,sp);L.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:rnd(.2,.55),spark:1,color,s:rnd(2,5)})}},
  ring(x,y,r=120,color='#ffd9a0',life=.35){L.push({x,y,vx:0,vy:0,t:0,life,ring:r,color})},
  glow(x,y,r=120,color='255,170,80',life=.3){L.push({x,y,vx:0,vy:0,t:0,life,glow:r,color})},
  pop(x,y,s,color='#fff',size=44){L.push({x,y,vx:0,vy:-90,t:0,life:.9,s:size,text:s,color})},clear(){L.length=0},
  step(dt){for(let i=L.length;i--;){const p=L[i];p.t+=dt;if(p.t>p.life){L.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.spark){p.vx*=1-dt*3;p.vy=p.vy*(1-dt*3)+500*dt}else if(!p.text&&!p.ring&&!p.glow){p.vy+=1300*dt;p.r+=dt*p.w}}},
  draw(c){for(const p of L){const k=p.t/p.life,a=1-k*k;c.globalAlpha=a;if(p.text){const z=k<.12?.6+k/.12*.5:1.1-Math.min(.1,(k-.12));text(c,p.text,p.x,p.y,p.s*z,{fill:p.color})}
    else if(p.spark||p.ring||p.glow){c.globalCompositeOperation='lighter';if(p.spark){c.strokeStyle=p.color;c.lineWidth=p.s*a;c.lineCap='round';c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.045,p.y-p.vy*.045);c.stroke()}else if(p.ring){c.strokeStyle=p.color;c.lineWidth=10*(1-k);c.beginPath();c.arc(p.x,p.y,p.ring*(1-(1-k)**3),0,TAU);c.stroke()}else{const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.glow);g.addColorStop(0,`rgba(${p.color},.9)`);g.addColorStop(1,`rgba(${p.color},0)`);c.fillStyle=g;c.fillRect(p.x-p.glow,p.y-p.glow,p.glow*2,p.glow*2)}c.globalCompositeOperation='source-over'}
    else{c.save();c.translate(p.x,p.y);c.rotate(p.r);c.fillStyle=p.color;c.beginPath();c.moveTo(-p.s*.6,-p.s*.3*p.k);c.lineTo(p.s*.2,-p.s*.6);c.lineTo(p.s*.6,p.s*.3*p.k);c.lineTo(-p.s*.2,p.s*.5);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(-p.s*.6,-p.s*.3*p.k);c.lineTo(p.s*.2,-p.s*.6);c.lineTo(0,0);c.fill();c.restore()}}c.globalAlpha=1}}}

// ---- 本体
// def: {id,name,lead,how,music,unit,images,custom(3D),init(G),reset(G),update(G,dt),draw(G,c),down/move/up(G,p),swipe(G,dir),key(G,code,isDown)}
export async function boot(def){
  const F=v=>def.format?def.format(v):v.toLocaleString();
  const root=document.body;
  root.insertAdjacentHTML('beforeend',`<div id="app"><canvas id="cv" aria-label="${def.name}"></canvas><div id="hud" hidden><button class="ic" id="pause" aria-label="ポーズ">${IC.pause}</button><div id="score">0</div><div id="sub"></div></div><div id="ui"></div></div>`);
  const app=$('#app'),cv=$('#cv'),ui=$('#ui'),hud=$('#hud'),scoreEl=$('#score'),subEl=$('#sub'),ctx=def.custom3d?null:cv.getContext('2d');
  const G={W:720,H:1280,cv,ctx,app,t:0,state:'load',score:0,data:{},fx:particles(),shake:0,keys:{},
    get best(){return store.get('best:'+def.id,0)},
    setScore(v){v=Math.floor(v);if(v!==G.score){G.score=v;scoreEl.textContent=F(v)}},
    sub(t){if(subEl.textContent!==t)subEl.textContent=t},
    over(info={}){if(G.state!=='play')return;G.state='over';setTimeout(()=>result(info),info.delay??700)},
    record(save){const s=G.score,prev=G.best;if(s>prev)store.set('best:'+def.id,s);acct().then(a=>a?.record(def.id,Math.max(s,prev),save)).catch(()=>{});return s>prev}};
  let acctP=null;const acct=()=>acctP||=import('./account.js').then(async a=>{const sync=u=>{if(!u)return;const r=u.arcade?.[def.id]||0;if(r>G.best){store.set('best:'+def.id,r);if(G.state==='home')home()}def.cloud?.(G,u.save?.[def.id])};a.onUser(sync);sync(await a.user());return a}).catch(()=>{acctP=null;return null});
  function resize(){const vw=app.parentElement.clientWidth||innerWidth,vh=innerHeight;const ar=clamp(vh/vw,1.3,2.2);let w=vw,h=vw*ar;if(h>vh){h=vh;w=h/ar}app.style.width=w+'px';app.style.height=h+'px';
    const d=Math.min(devicePixelRatio||1,2);G.H=Math.round(720*h/w);G.cssScale=w/720;app.style.setProperty('--u',(w/390)+'px');
    if(!def.custom3d){cv.width=Math.round(w*d);cv.height=Math.round(h*d);ctx.setTransform(cv.width/720,0,0,cv.height/G.H,0,0);ctx.imageSmoothingQuality='high'}def.resize?.(G,w,h,d)}
  // 画面
  const panel=(html,cls='')=>{ui.innerHTML=`<div class="scr ${cls}">${html}</div>`;return ui.firstChild};
  function home(){G.state='home';hud.hidden=true;stopMusic();G.fx.clear();def.reset(G);const b=G.best;
    const s=panel(`<img class="key" src="key.webp" alt=""><i class="veil"></i><button class="ic gear" data-a="set" aria-label="設定">${IC.gear}</button><h1><img src="title.webp" alt="${def.name}"></h1><div class="menu"><p class="best">${b?`自己ベスト <b>${F(b)}</b>${def.unit||''}`:def.lead}</p><button class="big" data-a="go">はじめる</button><div class="row">${def.homeExtra?.(G)||''}<button data-a="rank">${IC.rank}ランキング</button><button data-a="acct">${IC.user}アカウント</button></div></div>`,'home');
    s.onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;audio();sfx('tap');if(a==='go')start();else if(a==='set')settingsPanel(home);else if(a==='rank')rankPanel();else if(a==='acct')accountPanel();else def.action?.(G,a,home)}}
  function start(){audio();ui.innerHTML='';hud.hidden=false;G.score=-1;G.setScore(0);G.sub('');G.t=0;if(!store.get('seen:'+def.id,0)){store.set('seen:'+def.id,1);const h=document.createElement('p');h.className='hint';if(def.hintTop)h.style.cssText=`top:${def.hintTop}%;bottom:auto`;h.textContent=def.how;app.append(h);setTimeout(()=>h.remove(),5200)}G.fx.clear();G.shake=0;def.reset(G);G.state='play';playMusic(def.music?.(G)??'bgm');sfx('start')}
  G.start=start;G.home=home;
  function pause(){if(G.state!=='play')return;G.state='pause';def.pause?.(G,true);const s=panel(`<div class="card"><h2>ひと休み</h2><button class="big" data-a="res">つづける</button><button data-a="re">最初から</button><button data-a="set">設定</button><button data-a="home">タイトルへ</button></div>`,'dim');
    s.onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;sfx('tap');if(a==='res'){ui.innerHTML='';G.state='play';def.pause?.(G,false)}else if(a==='re'){def.pause?.(G,false);def.abort?.(G);G.record();start()}else if(a==='home'){def.pause?.(G,false);def.abort?.(G);G.record();home()}else settingsPanel(()=>{G.state='play';pause()})}}
  function result(info){stopMusic();hud.hidden=true;const prev=G.best,isNew=G.record(info.save);sfx(isNew?'fanfare':'lose');
    const s=panel(`<div class="card"><h2>${info.title||'結果'}</h2><p class="num">${F(G.score)}<small>${def.unit||''}</small></p><p class="best">${isNew?'<em>自己ベスト更新</em>':`自己ベスト <b>${F(prev)}</b>${def.unit||''}`}</p>${info.stats?`<dl>${info.stats.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`:''}<button class="big" data-a="re">もう一度</button><div class="two"><button data-a="rank">${IC.rank}ランキング</button><button data-a="home">タイトルへ</button></div></div>`,'dim');
    const t=performance.now();s.onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a||performance.now()-t<350)return;sfx('tap');if(a==='re')start();else if(a==='home')home();else rankPanel()}}
  const sheet=(title,body,back)=>{const s=panel(`<div class="card sheet"><button class="ic x" data-a="x" aria-label="とじる">${IC.x}</button><h2>${title}</h2>${body}</div>`,'dim');s.addEventListener('click',e=>{if(e.target.closest('[data-a=x]')){sfx('tap');back()}});return s};
  function settingsPanel(back){const s=sheet('設定',`<label>音楽<input type="range" id="bgm" min="0" max="100" value="${set.bgm}"></label><label>効果音<input type="range" id="se" min="0" max="100" value="${set.se}"></label><label class="sw">振動<input type="checkbox" id="vib" ${set.vib?'checked':''}></label>${def.settingsExtra?.()||''}<details><summary>遊び方</summary><p>${def.how}</p></details><details><summary>素材とライセンス</summary><p>画像: このゲームのために制作 (Blender で作成)<br>効果音: Kenney、OpenGameArt (CC0)<br>音楽: HoliznaCC0、Net Forge 収録曲 (CC0)<br>書体: Zen Kaku Gothic New、Saira Extra Condensed ほか (SIL OFL 1.1)<br>3D描画: three.js (MIT)</p></details>`,back);
    s.oninput=e=>{const t=e.target;if(t.id==='vib')set.vib=t.checked;else if(t.id in set)set[t.id]=+t.value;else def.setting?.(G,t.id,+t.value);vol();store.set('set',set)}}
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  async function rankPanel(){const back=G.state==='over'?()=>{G.state='over';home()}:home;const s=sheet('ランキング','<div class="rk"><p>読み込んでいます</p></div>',back),box=$('.rk',s);
    try{const a=await acct();const r=await a.ranking(def.id);box.innerHTML=r.list.length?`<ol>${r.list.map(x=>`<li${x.uid===r.me?' class="me"':''}><span>${esc(x.name)}</span><b>${F(x.best)}</b></li>`).join('')}</ol>${r.rank?`<p>あなたは ${r.rank}位</p>`:''}`:'<p>まだ記録がありません。LapBitアカウントで遊ぶと、ここに載ります。</p>'}
    catch(e){box.innerHTML=`<p>${e?.code==='permission-denied'?'このゲームのランキングは準備中です。自己ベストは保存されています。':'ランキングを読み込めませんでした。'}</p>`}}
  async function accountPanel(mode='login'){const s=sheet('LapBitアカウント','<div class="ac"><p>読み込んでいます</p></div>',home),box=$('.ac',s);const a=await acct();if(!box.isConnected)return;if(!a){box.innerHTML='<p>通信できませんでした。</p>';return}const u=await a.user();if(!box.isConnected)return;
    const form=(f,btn)=>`<form>${f}<p class="err" role="alert"></p><button class="big">${btn}</button></form>`,name='<input name="name" placeholder="ユーザー名(2〜12文字)" autocomplete="username" required maxlength="12">',mail='<input name="email" type="email" placeholder="メールアドレス" autocomplete="email" required>',pw=`<input name="pw" type="password" placeholder="パスワード(6文字以上)" autocomplete="${mode==='new'?'new':'current'}-password" required minlength="6">`;
    if(u&&!u.incomplete)box.innerHTML=`<p class="who"><b>${esc(u.username)}</b> でログイン中です</p><p>自己ベストはアカウントに保存されます。</p><button data-b="out">ログアウト</button>`;
    else if(u)box.innerHTML=`<p>ユーザー名を決めて登録を終えてください。</p>${form(name,'登録する')}<button data-b="out">ログアウト</button>`;
    else box.innerHTML=`<p>将棋やNICE SHOTと同じアカウントが使えます。</p>${mode==='new'?form(name+mail+pw,'登録する'):form(mail+pw,'ログイン')}<button data-b="sw">${mode==='new'?'ログインはこちら':'はじめての方は登録'}</button>${mode==='login'?'<button data-b="pw" class="link">パスワードを忘れた</button>':''}`;
    box.onclick=async e=>{const b=e.target.dataset.b;if(b==='out'){await a.logout();accountPanel()}else if(b==='sw')accountPanel(mode==='new'?'login':'new');else if(b==='pw'){const m=$('[name=email]',box).value,er=$('.err',box);if(!m){er.textContent='メールアドレスを入れてから押してください';return}try{await a.resetPw(m);er.textContent='再設定のメールを送りました'}catch(x){er.textContent=a.msg(x)}}};
    const f=$('form',box);if(f)f.onsubmit=async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f)),btn=$('button',f),er=$('.err',f);btn.disabled=true;er.textContent='';try{if(u)await a.completeProfile(v.name);else if(mode==='new')await a.register(v.name,v.email,v.pw);else await a.login(v.email,v.pw);accountPanel()}catch(x){er.textContent=a.msg(x);btn.disabled=false}}}
  // 入力
  const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*720,y:(e.clientY-r.top)/r.height*G.H,id:e.pointerId}};
  const touches=new Map();
  cv.addEventListener('pointerdown',e=>{e.preventDefault();if(G.state!=='play')return;audio();try{cv.setPointerCapture(e.pointerId)}catch{}const p=pos(e);touches.set(e.pointerId,{x:p.x,y:p.y,done:false});def.down?.(G,p)});
  cv.addEventListener('pointermove',e=>{if(G.state!=='play'||!touches.has(e.pointerId))return;const p=pos(e),s=touches.get(e.pointerId);def.move?.(G,p,s);
    if(def.swipe&&!s.done){const dx=p.x-s.x,dy=p.y-s.y;if(Math.max(Math.abs(dx),Math.abs(dy))>42){s.done=!def.repeatSwipe;def.swipe(G,Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));s.x=p.x;s.y=p.y}}});
  const up=e=>{if(!touches.has(e.pointerId))return;touches.delete(e.pointerId);if(G.state==='play')def.up?.(G,pos(e))};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  const DIR={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down'};
  addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.code==='Escape'){if(G.state==='play')pause();return}if(G.state!=='play')return;if(DIR[e.code]||e.code==='Space')e.preventDefault();G.keys[e.code]=true;if(e.repeat)return;if(DIR[e.code])def.swipe?.(G,DIR[e.code]);def.key?.(G,e.code,true)});
  addEventListener('keyup',e=>{G.keys[e.code]=false;if(G.state==='play')def.key?.(G,e.code,false)});
  $('#pause').onclick=()=>{sfx('tap');pause()};
  document.addEventListener('visibilitychange',()=>{if(document.hidden){G.keys={};touches.clear();pause();ac?.suspend()}else ac?.resume()});
  addEventListener('contextmenu',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()});
  addEventListener('resize',resize);
  // 読み込み
  panel(`<div class="load"><img src="icon-192.png" alt="" width="112" height="112"><p>読み込み中</p><i></i></div>`);
  resize();
  try{G.img=await loadImages(def.images||{});await Promise.all([document.fonts.load('700 40px Num'),document.fonts.load('800 40px Seed')]);await def.init?.(G)}
  catch(e){console.error(e);panel(`<div class="load"><p>読み込めませんでした。通信を確かめて開き直してください。</p><button class="big" onclick="location.reload()">開き直す</button></div>`);return}
  addEventListener('pointerdown',()=>audio(),{once:true});
  resize();home();acct();
  let last=performance.now();
  requestAnimationFrame(function loop(now){const dt=clamp((now-last)/1000,0,.033);last=now;
    if(G.state!=='pause'){if(G.state!=='home'||def.idleAnim)G.t+=dt;if(G.state==='play'||def.always||(G.state==='over'))def.update(G,dt,G.state==='play');G.fx.step(dt)}
    if(def.custom3d)def.draw(G);else{ctx.save();if(G.shake>0){G.shake=Math.max(0,G.shake-dt*40);ctx.translate(rnd(-1,1)*G.shake,rnd(-1,1)*G.shake)}def.draw(G,ctx);G.fx.draw(ctx);ctx.restore()}
    requestAnimationFrame(loop)});
  window.__G=G;return G;
}
