'use strict';
const $=(s,r=document)=>r.querySelector(s),app=$('#app'),sheet=$('#sheet');
const KEY='think-twice-1';
const DEF={done:[],seen:0,cur:0,music:55,se:80,song:'fair',vib:true,calm:false,big:false};
let D={...DEF};try{D={...DEF,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
if(D.v!==2){D.v=2;D.done=[];D.seen=D.cur=0}/* 問題を入れかえたので記録だけ新しくする */
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
const CH=[['#f2ad22','#2b1a0e'],['#2f7d75','#fff6e4'],['#c9523d','#fff6e4'],['#3c67a3','#fff6e4'],['#5a762d','#fff6e4']];
const IC={
 gear:'<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-2.88 1.2V21a2 2 0 0 1-4 0v-.09a1.7 1.7 0 0 0-2.95-1.15l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 3.09 14H3a2 2 0 0 1 0-4h.09a1.7 1.7 0 0 0 1.15-2.95l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 10 3.09V3a2 2 0 0 1 4 0v.09a1.7 1.7 0 0 0 2.95 1.15l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 20.91 10H21a2 2 0 0 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',home:'<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>',
 bulb:'<path d="M9 18h6M10 21.500h4"/><path d="M8.500 15c-2-1.400-3-3.200-3-5.500a6.500 6.500 0 0 1 13 0c0 2.300-1 4.100-3 5.500z"/>',
 redo:'<path d="M20 12a8 8 0 1 1-2.600-5.900"/><path d="M18 2v5h-5"/>',skip:'<path d="M5 5l9 7-9 7zM19 5v14"/>',go:'<path d="M9 5l7 7-7 7"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* ---------- 音 ---------- */
const A={ctx:null,buf:{},el:null,gain:null};
const SE='tap pick drop good bad open close glass hint key rub tick'.split(' ');
function audioOn(){
 if(A.ctx){if(A.ctx.state!=='running')A.ctx.resume();if(A.el&&A.el.paused&&D.music&&!document.hidden)A.el.play().catch(()=>{});return}
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
 A.ctx=new C();SE.forEach(n=>fetch('snd/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>A.ctx.decodeAudioData(b,x=>A.buf[n]=x,()=>{})).catch(()=>{}));
 A.el=new Audio();A.el.loop=true;A.gain=A.ctx.createGain();A.ctx.createMediaElementSource(A.el).connect(A.gain);A.gain.connect(A.ctx.destination);song();
}
function song(){if(!A.el)return;A.el.src='snd/'+D.song+'.mp3';vol();if(D.music)A.el.play().catch(()=>{})}
function vol(){if(A.gain)A.gain.gain.value=Math.pow(D.music/100,1.6)*.7;if(A.el){if(!D.music)A.el.pause();else if(A.el.paused&&!document.hidden)A.el.play().catch(()=>{})}}
function se(n,rate=1){const b=A.buf[n];if(!b||!D.se)return;const s=A.ctx.createBufferSource(),g=A.ctx.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=Math.pow(D.se/100,1.4);s.connect(g);g.connect(A.ctx.destination);s.start()}
const buzz=p=>{if(D.vib&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}};
addEventListener('pointerdown',audioOn,true);addEventListener('pointerup',audioOn,true);
document.addEventListener('visibilitychange',()=>{if(!A.el)return;if(document.hidden){A.el.pause()}else vol()});
document.addEventListener('contextmenu',e=>e.preventDefault());
/* ダブルタップや2本指での拡大を止める */
for(const t of['gesturestart','gesturechange','dblclick'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});

/* ---------- 問題の舞台 ---------- */
class Stage{
 constructor(n,def){
  this.n=n;this.def=def;this.over=false;this.T=[];this.objs=[];this.z=10;this.words={};
  this.area=$('.area');this.el=document.createElement('div');this.el.className='st';this.area.append(this.el);
  this.qEl=$('.q');this.ask(def.q);
  this.fit=()=>{const w=this.area.clientWidth,h=this.area.clientHeight;this.k=Math.min(w/360,h/424);this.el.style.transform=`scale(${this.k})`};
  this.ro=new ResizeObserver(this.fit);this.ro.observe(this.area);this.fit();def.set(this);
 }
 ask(q){this.qEl.innerHTML='<span>'+q.replace(/\n/g,'<br>').replace(/\[\[(.+?)\|(.+?)\]\]/g,'<span data-w="$1">$2</span>')+'</span>';const l=q.split('\n').length,m=Math.max(...q.replace(/\[\[.+?\|/g,'').split('\n').map(s=>s.length));this.qEl.className='q'+(l>4||(l>2&&m>15)?' l':l>2||m>14?' m':'')}
 word(k,f){const e=this.qEl.querySelector(`[data-w="${k}"]`);e.addEventListener('pointerdown',ev=>{if(!this.over)f(ev,e)});return e}
 in(f,ms){const t=setTimeout(()=>{if(!this.dead)f()},ms);this.T.push(()=>clearTimeout(t));return t}
 every(f,ms){const t=setInterval(()=>{if(!this.dead&&!this.over)f()},ms);this.T.push(()=>clearInterval(t));return()=>clearInterval(t)}
 pt(e){const r=this.el.getBoundingClientRect();return{x:(e.clientX-r.left)/this.k,y:(e.clientY-r.top)/this.k}}
 add(html,x,y,w,o={}){
  const el=document.createElement('div');el.className='o'+(o.cls?' '+o.cls:'');el.innerHTML=html;
  const b={el,x,y,w,o,home:[x,y],h:o.h||w};
  b.at=(X,Y)=>{b.x=X;b.y=Y;el.style.left=X+'px';el.style.top=Y+'px';return b};
  b.go=(X,Y,ms=400)=>{el.style.setProperty('--t',ms/1000+'s');el.classList.add('go');void el.offsetWidth;b.at(X,Y);this.in(()=>el.classList.remove('go'),ms+30);return b};
  b.rot=d=>{b.r=d;el.style.setProperty('--r',d+'deg');return b};b.size=s=>{el.style.setProperty('--s',s);return b};
  b.top=()=>{el.style.zIndex=++this.z;return b};b.show=v=>{el.style.display=v?'':'none';b.hid=!v;return b};
  b.fx=c=>{el.classList.remove(c);void el.offsetWidth;el.classList.add(c);return b};
  b.drag=v=>{b.canDrag=v;el.classList.toggle('drag',!!v);return b};
  el.style.width=w+'px';if(o.h)el.style.height=o.h+'px';b.at(x,y);el.style.zIndex=o.z??++this.z;if(o.r)b.rot(o.r);
  if(o.tap)el.classList.add('tap');if(o.drag)b.drag(true);if(o.lb){const l=document.createElement('span');l.className='lb';l.textContent=o.lb;el.append(l)}
  if(!o.tap&&!o.drag&&!o.press)el.style.pointerEvents='none';
  let s=null;
  el.addEventListener('pointerdown',e=>{if(this.over||s||b.lock)return;const p=this.pt(e);s={id:e.pointerId,p,x:b.x,y:b.y,mv:0};try{el.setPointerCapture(e.pointerId)}catch(_){}if(o.press)o.press(b,1);if(b.canDrag){b.top();el.classList.add('held');se('pick')}e.preventDefault()});
  el.addEventListener('pointermove',e=>{if(!s||e.pointerId!==s.id||!b.canDrag||this.over)return;const p=this.pt(e),dx=p.x-s.p.x,dy=p.y-s.p.y;if(!s.mv&&Math.hypot(dx,dy)<6)return;s.mv=1;const L=o.lim||[-30,-40,390,440];let X=Math.max(L[0],Math.min(L[2],s.x+dx)),Y=Math.max(L[1],Math.min(L[3],s.y+dy));if(o.move){const r=o.move(X,Y,b);if(r)[X,Y]=r}b.at(X,Y)});
  const end=e=>{if(!s||e.pointerId!==s.id)return;const m=s.mv;s=null;el.classList.remove('held');if(o.press)o.press(b,0);if(this.over)return;if(m){se('drop');o.drop&&o.drop(b)}else if(e.type==='pointerup'&&o.tap)o.tap(b)};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  this.el.append(el);this.objs.push(b);return b}
 img(n,x,y,w,o={}){const a=SZ[n]||1;const b=this.add(`<img src="img/${n}.webp" alt="" draggable="false">`,x,y,w,{cls:o.flat?'':'sh',...o});b.name=n;b.h=w*a;b.set=m=>{b.name=m;b.h=w*(SZ[m]||1);$('img',b.el).src=`img/${m}.webp`;return b};return b}
 text(t,x,y,size,o={}){const e=document.createElement('div');e.className='tx '+(o.cls||'');e.innerHTML=t;Object.assign(e.style,{left:x+'px',top:y+'px',fontSize:size+'px',...(o.css||{})});this.el.append(e);return e}
 btn(t,x,y,w,f,h=56){const b=document.createElement('button');b.className='ans';b.innerHTML=t;Object.assign(b.style,{left:x-w/2+'px',top:y-h/2+'px',width:w+'px',height:h+'px',zIndex:9});b.onclick=()=>{if(!this.over){se('tap');f(b)}};b.c={x,y,w:Math.min(w,96),h};this.el.append(b);return b}
 choice(list,ok,y=300,why){const c=list.length>3?2:list.length;const w=c===3?106:c===2?158:300;list.forEach((t,i)=>{const X=180+((i%c)-(c-1)/2)*(w+10),Y=y+Math.floor(i/c)*66;this.btn(t,X,Y,w,b=>i===ok?this.win(b.c):this.miss((why&&why[i])||'ざんねん',b.c))})}
 pad(ans,{unit='',y=238,miss={}}={}){const p=document.createElement('div');p.className='pad';p.style.top=y+'px';p.innerHTML=`<output><span>？</span><small>${unit}</small></output><button class="key w">消す</button><button class="key w ok">決定</button>`+[1,2,3,4,5,6,7,8,9,0].map(n=>`<button class="key">${n}</button>`).join('');let v='';const sp=$('span',p);
  p.onclick=e=>{const b=e.target.closest('button');if(!b||this.over)return;const t=b.textContent;if(t==='決定'){if(!v)return;const c={x:100,y:y+26,w:120,h:52};if(+v===ans)this.win(c);else{const m=miss[+v]||'ちがうみたい';v='';sp.textContent='？';this.miss(m,c)}return}se('key',1+(t==='消す'?-.2:+t*.03));v=t==='消す'?v.slice(0,-1):v.length<4?(v==='0'?'':v)+t:v;sp.textContent=v||'？'};this.el.append(p);return p}
 say(t,o,y){this.el.querySelectorAll('.say').forEach(e=>e.remove());const e=document.createElement('div');e.className='say';e.textContent=t;const p=o?{x:o.x,y:o.y-(o.h||0)/2-8}:{x:180,y:y||60};this.el.append(e);const w=e.offsetWidth/2+4;e.style.left=Math.max(w,Math.min(360-w,p.x))+'px';e.style.top=Math.max(38,p.y)+'px';this.in(()=>e.remove(),1900)}
 mark(k,o){const s=Math.max(74,Math.min(170,Math.max(o.w||0,o.h||0)*1.15)),d=document.createElement('div');const P=k==='o'?['M50 7C24 6 6 26 7 51s21 43 45 42 42-20 41-44S74 8 47 8']:['M16 16Q46 46 84 86','M84 15Q52 47 15 85'];const L=(c,w)=>P.map((p,i)=>`<path class="${c}${i?' b':''}" pathLength="1" d="${p}" stroke-width="${w}"/>`).join('');d.innerHTML=`<svg class="mk ${k}" viewBox="0 0 100 100" style="left:${o.x}px;top:${o.y}px;width:${s}px;height:${s}px">${L('halo',17)}${L('',10)}</svg>`;const e=d.firstChild;this.el.append(e);if(k==='x')this.in(()=>e.remove(),1100);return e}
 miss(t,o){if(this.over)return;se('bad');buzz([30,40,30]);const c=o||{x:180,y:200};this.mark('x',c);this.say(t||'ざんねん',c);this.area.classList.remove('shake');void this.area.offsetWidth;this.area.classList.add('shake')}
 win(o,ms=0){if(this.over)return;this.over=true;const c=o||{x:180,y:200};this.in(()=>{this.mark('o',c);se('good');buzz(40);if(!D.calm)this.chips(c);this.in(()=>cleared(this),1050)},ms)}
 chips(c){const C=['#d8351f','#fff6e4','#f2ad22','#2f7d75','#3c67a3'];for(let i=0;i<22;i++){const e=document.createElement('i');e.className='chip';e.style.cssText=`left:${c.x}px;top:${c.y}px;background:${C[i%5]}`;this.el.append(e);const a=-Math.PI/2+(Math.random()-.5)*2.6,v=90+Math.random()*130,x=Math.cos(a)*v,y=Math.sin(a)*v;e.animate([{transform:'translate(0,0) rotate(0)'},{transform:`translate(${x}px,${y}px) rotate(${Math.random()*400}deg)`,offset:.35,easing:'ease-in'},{transform:`translate(${x*1.35}px,${y+300}px) rotate(${Math.random()*900}deg)`,opacity:0}],{duration:1300+Math.random()*400,easing:'ease-out',fill:'forwards'})}}
 bg(css,o=1){const e=document.createElement('div');e.className='bgfx';e.style.background=css;e.style.opacity=0;this.el.prepend(e);void e.offsetWidth;e.style.opacity=o;return e}
 near(a,b,d){return Math.hypot(a.x-b.x,a.y-b.y)<(d||(a.w+b.w)/2*.8)}
 kill(){this.dead=true;this.T.forEach(f=>f());this.ro.disconnect();this.el.remove()}
}

/* ---------- 画面 ---------- */
let stage=null,view='home';
const theme=(c,f)=>{document.documentElement.style.setProperty('--bg',c);document.documentElement.style.setProperty('--fg',f);$('meta[name=theme-color]').content=c};
const leave=()=>{if(stage){stage.kill();stage=null}closeSheet()};
const opened=i=>i<=D.seen||D.done.includes(i);
function home(){leave();view='home';theme(...CH[0]);
 const all=D.done.length>=ST.length,fresh=!D.done.length&&!D.seen;
 app.innerHTML=`<section class="scr home"><div class="top"><button class="sq" id="g" aria-label="設定">${ic('gear')}</button></div><div class="hero"><img src="img/hero.webp" alt="" width="644" height="840"></div><h1>THINK<br>TWICE</h1><p>すなおに答えると、だいたいまちがえる。</p><div class="menu"><button class="big" id="go">${fresh?'はじめる':all?'もう一度さいしょから':'つづきから　第'+(D.cur+1)+'問'}</button><button class="sub" id="ls"><span>問題をえらぶ</span><b>${D.done.length} / ${ST.length}</b></button></div></section>`;
 $('#go').onclick=()=>{se('tap');play(all?0:D.cur)};$('#ls').onclick=()=>{se('tap');list()};$('#g').onclick=()=>{se('tap');settings(home)}}
function list(){leave();view='list';theme(...CH[0]);
 let h='';for(let c=0;c<5;c++){h+=`<div class="grid" style="--c:${c?CH[c][0]:'#b0720a'}">`;for(let i=c*10;i<c*10+10;i++){const d=D.done.includes(i);h+=`<button data-i="${i}" class="${d?'done':''}${i===D.cur?' now':''}" ${opened(i)?'':'disabled'} aria-label="第${i+1}問${d?' クリア済み':''}">${d?'<svg viewBox="0 0 100 100"><path d="M50 7C24 6 6 26 7 51s21 43 45 42 42-20 41-44S74 8 47 8"/></svg>':''}${i+1}</button>`}h+='</div>'}
 app.innerHTML=`<section class="scr"><div class="bar"><button class="sq" id="b" aria-label="もどる">${ic('back')}</button><span>問題をえらぶ</span></div><div class="list">${h}</div></section>`;
 $('#b').onclick=()=>{se('tap');home()};$('.list').onclick=e=>{const b=e.target.closest('[data-i]');if(b&&!b.disabled){se('tap');play(+b.dataset.i)}};const n=$('.now');if(n)n.scrollIntoView({block:'center'})}
function play(i){leave();view='play';D.cur=i;D.seen=Math.max(D.seen,i);save();theme(...CH[Math.floor(i/10)]);
 app.innerHTML=`<section class="scr play"><div class="bar no"><button class="sq" id="b" aria-label="ホームへ">${ic('home')}</button><span>第${i+1}問</span><button class="sq" id="g" aria-label="設定">${ic('gear')}</button></div><div class="q"></div><div class="area"></div><div class="foot"><button id="h">${ic('bulb')}ヒント</button><button id="r">${ic('redo')}やりなおす</button><button id="s">${ic('skip')}とばす</button></div></section>`;
 stage=new Stage(i,ST[i]);
 $('#b').onclick=()=>{se('tap');home()};$('#g').onclick=()=>{se('tap');settings(()=>play(i))};$('#r').onclick=()=>{se('tap');play(i)};$('#s').onclick=()=>{se('tap');next(i)};$('#h').onclick=()=>{if(!stage.over)hint(i)};
 for(const m of(ST[i+1]&&ST[i+1].pre)||[])new Image().src=`img/${m}.webp`}
const next=i=>i+1<ST.length?play(i+1):D.done.length>=ST.length?finale():list();
function openSheet(h,cls=''){sheet.innerHTML=`<div class="sh-in ${cls}" role="dialog" aria-modal="true">${h}</div>`;sheet.hidden=false;sheet.onclick=null}
function closeSheet(){sheet.hidden=true;sheet.innerHTML=''}
function hint(i){se('hint');const s=ST[i];openSheet(`<h2>ヒント</h2><p>${s.h}</p><button class="big" id="c">考えてみる</button><div class="two one"><button class="plain" id="a">答えを見る</button></div>`);
 $('#c').onclick=()=>{se('tap');closeSheet()};sheet.onclick=e=>{if(e.target===sheet)closeSheet()};
 $('#a').onclick=()=>{se('hint');openSheet(`<h2>答え</h2><p>${s.a}</p><button class="big" id="c">やってみる</button>`);$('#c').onclick=()=>{se('tap');closeSheet()};sheet.onclick=e=>{if(e.target===sheet)closeSheet()}}}
function cleared(s){const i=s.n,first=!D.done.includes(i);if(first)D.done.push(i);D.seen=Math.max(D.seen,Math.min(ST.length-1,i+1));D.cur=Math.min(ST.length-1,i+1);save();
 const last=i===ST.length-1,all=D.done.length>=ST.length;
 openSheet(`<h2>${['せいかい！','お見事！','ひらめいた！','さすが！'][i%4]}</h2><p>${ST[i].w}</p><button class="big" id="n">${last||(all&&first)?'結果を見る':'つぎの問題へ'}</button><div class="two"><button class="plain" id="r">もう一度</button><button class="plain" id="l">問題をえらぶ</button></div>`,'ok');
 $('#n').onclick=()=>{se('tap');last||(all&&first)?finale():play(i+1)};$('#r').onclick=()=>{se('tap');D.cur=i;play(i)};$('#l').onclick=()=>{se('tap');list()}}
function finale(){leave();theme(...CH[0]);const n=D.done.length,r=ST.length-n;view='end';
 app.innerHTML=`<section class="scr home"><div class="hero" style="margin-top:0"><img src="img/hero.webp" alt=""></div><h1 style="font-size:40px;line-height:1.2">${r?'あと'+r+'問':'全問クリア！'}</h1><p>${r?'とばした問題がのこっています。':'もう、だれのひっかけにも負けません。<br>友だちにも出してみてください。'}</p><div class="menu"><button class="big" id="l">問題をえらぶ</button><button class="sub" id="h" style="justify-content:center">ホームへ</button></div></section>`;
 $('#l').onclick=()=>{se('tap');list()};$('#h').onclick=()=>{se('tap');home()}}

const SONGS=[['fair','市場の日'],['jazz','ジャズ'],['walk','おさんぽ'],['puzzle','パズル']];
function settings(back){leave();view='set';theme(...CH[0]);
 const sw=(k,t)=>`<div class="row"><span id="t-${k}">${t}</span><button class="sw${D[k]?' on':''}" data-k="${k}" role="switch" aria-checked="${D[k]}" aria-labelledby="t-${k}"></button></div>`;
 const rg=(k,t)=>`<label class="row col">${t}<input type="range" min="0" max="100" step="5" value="${D[k]}" data-r="${k}" style="--v:${D[k]}%"></label>`;
 app.innerHTML=`<section class="scr set"><div class="bar"><button class="sq" id="b" aria-label="もどる">${ic('back')}</button><span>設定</span></div><div class="list">${rg('music','音楽の音量')}<div class="row col">曲<div class="seg" id="sg">${SONGS.map(s=>`<button data-s="${s[0]}" class="${D.song===s[0]?'on':''}">${s[1]}</button>`).join('')}</div></div>${rg('se','効果音の音量')}${sw('vib','振動')}${sw('big','問題の文字を大きく')}${sw('calm','動きをひかえめに')}<button class="row link" id="how">遊び方${ic('go')}</button><button class="row link" id="cr">素材とライセンス${ic('go')}</button><button class="row link" id="wipe" style="color:var(--red)">記録を消す${ic('go')}</button></div></section>`;
 $('#b').onclick=()=>{se('tap');back()};
 app.querySelectorAll('[data-r]').forEach(r=>{r.oninput=()=>{D[r.dataset.r]=+r.value;r.style.setProperty('--v',r.value+'%');vol()};r.onchange=()=>{save();if(r.dataset.r==='se')se('good')}});
 $('#sg').onclick=e=>{const b=e.target.closest('button');if(!b)return;D.song=b.dataset.s;save();$('#sg .on').classList.remove('on');b.classList.add('on');song()};
 app.querySelectorAll('.sw').forEach(b=>b.onclick=()=>{const k=b.dataset.k;D[k]=!D[k];b.classList.toggle('on',D[k]);b.setAttribute('aria-checked',D[k]);save();opts();se('tap');if(k==='vib')buzz(40)});
 const pop=(t,h)=>{se('tap');openSheet(`<h2>${t}</h2>${h}<button class="big" id="c">とじる</button>`);$('#c').onclick=()=>{se('tap');closeSheet()};sheet.onclick=e=>{if(e.target===sheet)closeSheet()}};
 $('#how').onclick=()=>pop('遊び方','<div class="box">問題文を読んで、答えを見つけます。<br>絵や文字は、押せたり、引っぱって動かせたりします。</div><div class="box">思いこみをうたがうのがコツ。問題文に書いていないことや、画面のすみずみまで見てみてください。</div><div class="box">こまったら「ヒント」。それでもだめなら「とばす」で先に進めます。まちがえても、何回でもやり直せます。</div>');
 $('#cr').onclick=()=>{fetch('LICENSES.txt').then(r=>r.text()).then(t=>{const p=document.createElement('p');p.textContent=t;pop('素材とライセンス',`<p class="cred">${p.innerHTML}</p>`)})};
 $('#wipe').onclick=()=>{se('tap');openSheet('<h2>記録を消しますか？</h2><p>クリアした問題の記録が、すべて消えます。元にはもどせません。</p><button class="big" id="y" style="background:var(--red)">消す</button><div class="two one"><button class="plain" id="c">やめる</button></div>');$('#c').onclick=()=>{se('tap');closeSheet()};$('#y').onclick=()=>{D.done=[];D.seen=D.cur=0;save();se('drop');closeSheet();settings(home)}}}
function opts(){document.documentElement.style.setProperty('--qs',D.big?1.14:1);document.body.classList.toggle('calm',D.calm)}

opts();home();
Promise.race([Promise.all([document.fonts.load('20px Head','あ'),document.fonts.load('20px Body','あ'),new Promise(r=>setTimeout(r,1500))]),new Promise(r=>setTimeout(r,4000))]).then(()=>{$('#splash').classList.add('off');setTimeout(()=>$('#splash').remove(),500)});
