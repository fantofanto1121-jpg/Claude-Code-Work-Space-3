import {Board,hash} from './logic.js';
import {makeScene,ware,WARE} from './scene.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY='kasane2048-v1';
const fresh=()=>({mode:'4',best:0,best3:0,best5:0,tile:0,plays:0,dayBest:{},games:{},bgm:45,se:80,vib:true,lite:false});
let save=fresh();try{Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}};
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(new Date());
const fmt=n=>n.toLocaleString('ja-JP');

addEventListener('error',e=>{const t=document.querySelector('#toast');if(!e.message)return;t.querySelector('img').removeAttribute('src');t.querySelector('span').textContent='不具合: '+e.message.slice(0,60);t.classList.add('on')});
// ---- 音
let ac,buf={},gain,bg;
function audio(){if(ac){if(ac.state==='suspended')ac.resume();if(bg?.paused&&save.bgm)bg.play().catch(()=>{});return}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();gain=ac.createGain();gain.gain.value=save.se/100;gain.connect(ac.destination);
  for(const n of['tap1','cup1','point1','win1','start1','push','wall1'])fetch(`snd/${n}.mp3`).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(d=>buf[n]=d).catch(()=>{});
  bg=new Audio('snd/bgm.mp3');bg.loop=true;bg.volume=save.bgm/100*.5;if(save.bgm)bg.play().catch(()=>{})}
const play=(n,rate=1,vol=1)=>{if(!ac||!buf[n])return;const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=vol;s.buffer=buf[n];s.playbackRate.value=rate;s.connect(g).connect(gain);s.start()};
const buzz=t=>{if(save.vib)navigator.vibrate?.(t)};
for(const e of['pointerdown','keydown'])addEventListener(e,audio,{capture:true});
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden){bg.pause();ac.suspend()}else{ac.resume();if(save.bgm)bg.play().catch(()=>{})}});

// ---- 画面
let V,B=null,mode=save.mode,day=today(),meshes=new Map(),tw=[],queued=null,busyUntil=0,dirty=true,undos=3,hist=[],over=false,won=false,pics=null;
const screen=()=>document.body.dataset.s;
try{V=await makeScene($('#c'))}catch(e){$('#load p').textContent=`このブラウザでは表示できません。別のブラウザで開いてください。(${e?.message||e})`;throw e}

function fit(){const W=innerWidth,H=innerHeight;let box;
  if(matchMedia('(min-width:760px) and (min-aspect-ratio:1/1)').matches){
    const pw=Math.round(Math.min(380,Math.max(300,W*.28))),gap=36,bs=Math.min(H-32,W-pw-gap-48,820),left=Math.max(12,(W-pw-gap-bs)/2),st=document.documentElement.style;
    st.setProperty('--pw',pw+'px');st.setProperty('--pl',left+'px');box={x:left+pw+gap,y:(H-bs)/2,w:bs,h:bs}}
  else if(screen()==='home'){const top=$('.lead').offsetParent?$('.lead').getBoundingClientRect().bottom+8:110,bot=$('#home .menu').getBoundingClientRect().top-8;
    box={x:14,y:top,w:W-28,h:Math.max(120,bot-top)}}
  else box={x:8,y:118,w:W-16,h:Math.max(160,H-118-90)};
  V.frame(box);dirty=true}
addEventListener('resize',fit);

const ease=t=>1-(1-t)**3,back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2;
const tween=(dur,fn,delay=0)=>tw.push({t:-delay,dur,fn});
function add(t,delay=0,from=0){const m=V.tile(t.v);m.position.set(V.px(t.x),-.12,V.px(t.y));m.scale.setScalar(from||1);V.S.add(m);meshes.set(t.id,m);if(from!==1&&from){m.visible=!delay;tween(.2,k=>{m.visible=true;m.scale.setScalar(from+(1-from)*back(k))},delay)}return m}
function rebuild(tiles,n,drop){tw=[];for(const m of meshes.values())V.S.remove(m);meshes.clear();V.setSize(n);
  tiles.forEach((t,i)=>{const m=add(t);if(drop){m.visible=false;tween(.38,k=>{m.visible=true;m.position.y=-.12+(1-back(k))*2.2},i*drop)}});dirty=true}
// ホームの飾り
function showcase(){const v=[[2048,1024,512,256],[16,32,64,128],[8,4,2,4],[2,0,0,0]],l=[];let id=1;v.forEach((r,y)=>r.forEach((n,x)=>n&&l.push({id:id++,x,y,v:n})));rebuild(l,4,.035)}

const bestKey=()=>mode==='4'?'best':mode==='day'?null:'best'+mode;
const best=()=>mode==='day'?save.dayBest[day]||0:save[bestKey()];
function goal(){if(!B)return;const m=B.max,next=m<2048?2048:m*2;$('#goal').textContent=(mode==='day'?`今日の盤 ${+day.slice(5,7)}月${+day.slice(8)}日 ・ `:'')+`次の目標は「${ware(Math.min(next,Math.max(8,m*2))).at(3)}」の ${Math.min(next,Math.max(8,m*2))}`}
function hud(plus){$('#sc').textContent=fmt(B.score);$('#bs').textContent=fmt(best());if(plus){const p=$('#plus');p.textContent='+'+plus;p.classList.remove('go');p.offsetWidth;p.classList.add('go')}
  $('#un').textContent=mode==='day'?0:undos;$('#undo').disabled=mode==='day'||!undos||!hist.length;goal()}
function keepGame(){if(!B)return;save.games[mode]=over?undefined:{b:B.save(),undos,hist,won,day:mode==='day'?day:undefined};store()}
const saved=m=>{const g=save.games[m];return g&&(m!=='day'||g.day===today())?g:null};

function start(restart){day=today();const g=!restart&&saved(mode);over=false;queued=null;
  if(g){B=Board.load(g.b);undos=g.undos;hist=g.hist||[];won=g.won}
  else{B=new Board(mode==='day'?4:+mode,mode==='day'?hash('kasane'+day):undefined);B.spawn();B.spawn();undos=3;hist=[];won=false;save.plays++;play('start1',1,.6)}
  document.body.dataset.s='game';$('#res').hidden=true;rebuild(B.tiles,B.n,.02);fit();hud();keepGame()}

function home(){keepGame();B=null;document.body.dataset.s='home';$('#res').hidden=true;menu();showcase();fit()}
function menu(){day=today();$$('.modes button').forEach(b=>b.setAttribute('aria-checked',b.dataset.m===mode));$('[data-m=day] small').textContent=+day.slice(5,7)+'/'+ +day.slice(8);
  const g=saved(mode),bv=mode==='day'?save.dayBest[day]||0:save[bestKey()];$('#start b').textContent=g?'つづきから':'はじめる';$('#start span').textContent=g?`スコア ${fmt(g.b.score)}`:bv?`自己ベスト ${fmt(bv)}`:''}

function move(d){if(screen()!=='game'||!B||over||$$('.sheet').some(s=>!s.hidden))return;
  if(performance.now()<busyUntil){queued=d;return}
  const before=B.save(),r=B.move(d);if(!r){play('wall1',.8,.25);nudge(d);return}
  if(mode!=='day'){hist.push(before);if(hist.length>3)hist.shift()}
  // 前の動きを終わらせてから
  for(const t of tw)t.fn(1);tw=[];
  const dur=.11;busyUntil=performance.now()+dur*1000;
  for(const mv of r.moves){const m=meshes.get(mv.id),a=m.position.clone(),x=V.px(mv.x),z=V.px(mv.y);tween(dur,k=>{m.position.x=a.x+(x-a.x)*ease(k);m.position.z=a.z+(z-a.z)*ease(k)})}
  const sound=r.merges.reduce((a,m)=>Math.max(a,m.v),0);
  for(const mg of r.merges){const old=mg.from.map(id=>{const m=meshes.get(id);meshes.delete(id);return m});const n=add(mg);n.visible=false;
    tween(.22,k=>{if(!n.visible){old.forEach(m=>V.S.remove(m));n.visible=true;V.burst(mg.x,mg.y,mg.v,mg.v>=128?22:mg.v>=32?10:5)}const s=Math.sin(k*Math.PI);n.scale.set(1+s*.16,1-s*.12,1+s*.16);n.position.y=-.12+s*.16},dur)}
  const s=B.spawn();if(s)add(s,dur,.2);
  play('push',1.15,.35);if(sound){const lv=Math.log2(sound);setTimeout(()=>{play('cup1',.75+lv*.06,.8);if(sound>=128)play('point1',.9+lv*.02,.7);buzz(sound>=128?[18,40,28]:12)},dur*1000)}
  const k=bestKey();if(mode==='day')save.dayBest={[day]:Math.max(save.dayBest[day]||0,B.score)};else save[k]=Math.max(save[k],B.score);
  const top=B.max;if(top>save.tile){save.tile=top;if(top>=32)toast(`新しい器「${ware(top)[3]}」${top}`,top)}
  if(mode!=='day'&&r.merges.some(m=>m.v>=512)&&undos<3){undos++}
  hud(r.gain);
  if(top>=2048&&!won){won=true;setTimeout(()=>finish(true),650)}else if(B.stuck()){over=true;setTimeout(()=>finish(false),900)}
  keepGame()}
function nudge(d){const[dx,dz]=[[0,-1],[1,0],[0,1],[-1,0]][d],l=[...meshes.values()].map(m=>[m,m.position.x,m.position.z]);tween(.16,k=>{const s=Math.sin(k*Math.PI)*.045;l.forEach(([m,x,z])=>{m.position.x=x+dx*s;m.position.z=z+dz*s})})}
function undo(){if(!hist.length||!undos||mode==='day'||over&&!undos)return;B=Board.load(hist.pop());undos--;over=false;$('#res').hidden=true;rebuild(B.tiles,B.n);hud();keepGame();play('tap1',.8)}

let tt;function toast(text,v){const t=$('#toast'),i=t.querySelector('img');if(v){i.src=portrait(v)}else i.removeAttribute('src');t.querySelector('span').textContent=text;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2200)}
function portrait(v){pics??={};if(!pics[v]){pics[v]=V.portraits([v])[0];fit()}return pics[v]}

async function finish(clear){if(!B)return;const top=B.max;$('#res h2').textContent=clear?'金彩の器ができました':'これ以上動かせません';
  $('#ri').src=portrait(top);$('#rn').textContent=`一番の器は「${ware(top)[3]}」の ${top}`;$('#rs').textContent=fmt(B.score);$('#rb').textContent=fmt(best());
  $('#keep').hidden=!clear&&!(mode!=='day'&&undos&&hist.length);$('#keep').textContent=clear?'このまま続ける':'一手戻して続ける';$('#keep').dataset.clear=clear?1:'';
  $('#res').hidden=false;play(clear?'win1':'tap1',clear?1:.6);sync(true)}

// ---- ホーム・共通ボタン
$$('.modes button').forEach(b=>b.onclick=()=>{mode=save.mode=b.dataset.m;store();menu();play('tap1')});
$('#start').onclick=()=>start();$('#back').onclick=home;$('#tohome').onclick=home;$('#again').onclick=()=>start(true);
$('#redo').onclick=()=>{if(B.turn<10||confirm('今の盤をやめて、最初から始めますか?')){if(B.score)sync(true);start(true)}};
$('#undo').onclick=undo;
$('#keep').onclick=e=>{if(e.target.dataset.clear){$('#res').hidden=true;if(B.stuck()){over=true;finish(false);keepGame()}}else undo()};
$('#share').onclick=async()=>{const t=`かさね2048${mode==='day'?`「今日の盤」${day}`:`(${mode}×${mode})`}で「${ware(B.max)[3]}」${B.max}、スコア${fmt(B.score)}`,u=location.origin+location.pathname;
  try{if(navigator.share)await navigator.share({text:t,url:u});else{await navigator.clipboard.writeText(t+' '+u);toast('結果をコピーしました')}}catch{}};
$$('[data-open]').forEach(b=>b.onclick=()=>{const id=b.dataset.open;$('#'+id).hidden=false;play('tap1');if(id==='zukan')zukan();if(id==='rank')rank(mode==='4'?'best':mode==='day'?'day':'best'+mode);if(id==='acct')acct()});
$$('.sheet .x').forEach(b=>b.onclick=()=>{b.closest('.sheet').hidden=true;play('tap1',.9)});
$$('#set,#zukan,#rank,#acct').forEach(s=>s.onclick=e=>{if(e.target===s)s.hidden=true});
function zukan(){const l=WARE.filter(w=>w[0]<=Math.max(4096,save.tile));pics??={};const need=l.map(w=>w[0]).filter(v=>!pics[v]);if(need.length){V.portraits(need).forEach((p,i)=>pics[need[i]]=p);fit()}
  const got=v=>v<=Math.max(2,save.tile);$('#zukan .note').textContent=`${l.filter(w=>got(w[0])).length} / ${l.length} 種類。作った器がここに残ります。`;
  $('#zukan ul').innerHTML=l.map(([v,,,n])=>`<li class="${got(v)?'':'no'}"><img src="${pics[v]}" alt="">${got(v)?n:'まだ'}<small>${got(v)?v:'?'}</small></li>`).join('')}
for(const k of['bgm','se']){const e=$('#'+k);e.value=save[k];e.oninput=()=>{save[k]=+e.value;store();audio();if(k==='se'){gain&&(gain.gain.value=save.se/100)}else if(bg){bg.volume=save.bgm/100*.5;save.bgm?bg.play().catch(()=>{}):bg.pause()}};e.onchange=()=>k==='se'&&play('cup1')}
for(const k of['vib','lite']){const e=$('#'+k);e.checked=save[k];e.onchange=()=>{save[k]=e.checked;store();if(k==='lite'){V.quality(save.lite);fit()}else buzz(30)}}
$('#reset').onclick=()=>{if(!confirm('この端末の記録と途中の盤を消しますか? この操作は戻せません。'))return;const{bgm,se,vib,lite}=save;save=Object.assign(fresh(),{bgm,se,vib,lite});store();mode='4';$('#set').hidden=true;B=null;home()};

// ---- 入力
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key==='Escape'){$$('.sheet').forEach(s=>s.hidden=true);return}
  const d={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3,w:0,d:1,s:2,a:3,W:0,D:1,S:2,A:3}[e.key];if(d!==undefined&&screen()==='game'){e.preventDefault();move(d)}});
let p0=null;const free=t=>!t.closest?.('button,.sheet,.panel,a,input');
function swipe(x,y,min){if(!p0)return;const dx=x-p0[0],dy=y-p0[1];if(Math.max(Math.abs(dx),Math.abs(dy))<min)return;p0=null;move(Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0)}
addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')p0=free(e.target)?[e.clientX,e.clientY]:null});
addEventListener('pointermove',e=>{if(e.pointerType!=='touch')swipe(e.clientX,e.clientY,26)});
addEventListener('pointerup',e=>{if(e.pointerType!=='touch')p0=null});
addEventListener('touchstart',e=>{const t=e.changedTouches[0];p0=e.touches.length===1&&free(e.target)?[t.clientX,t.clientY]:null;if(p0)audio()},{passive:true});
addEventListener('touchmove',e=>{if(!e.target.closest?.('.sheet'))e.preventDefault();const t=e.changedTouches[0];swipe(t.clientX,t.clientY,22)},{passive:false});
addEventListener('touchend',e=>{const t=e.changedTouches[0];swipe(t.clientX,t.clientY,14);p0=null;audio()});
addEventListener('touchcancel',()=>p0=null);

// ---- LapBitアカウント(あとから読み込む。つながらなくても遊べる)
let N=null,am='login',rk='best';
const net=import('./net.js').then(m=>{N=m;m.init(u=>{acct();sync()});return m}).catch(()=>null);
async function sync(played){const m=await net;if(!m?.user()||m.user().incomplete)return;try{const uid=m.user().uid;
  // 別の人がこの端末でログインしたときは、前の人の記録を送らない
  if(save.owner&&save.owner!==uid){Object.assign(save,{best:0,best3:0,best5:0,tile:0,dayBest:{}});}save.owner=uid;store();const r=await m.push(save,played);if(r){for(const k of['best','best3','best5','tile'])save[k]=Math.max(save[k],r[k]);store();if(screen()==='home')menu()}await m.pushDay(today(),save.dayBest[today()])}catch(e){console.warn('記録を送れませんでした',e.code)}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){keepGame();sync()}});
function acct(){const u=N?.user(),inn=u&&!u.incomplete;$('#acctb').textContent=inn?u.username:'ログイン';$('#af').hidden=!!inn;$('#am').hidden=!inn;if(inn)$('#aname').textContent=u.username;
  if(u?.incomplete)am='fill';else if(am==='fill')am='login';$('#af .tabs').hidden=am==='fill';$$('[data-a]').forEach(b=>b.setAttribute('aria-selected',b.dataset.a===am));
  $('.f.n').hidden=am==='login';$$('#ae,#ap').forEach(i=>i.parentElement.hidden=am==='fill');$('#forgot').hidden=am!=='login';$('#ago b').textContent={login:'ログイン',new:'登録する',fill:'名前を決める'}[am];$('#ap').autocomplete=am==='new'?'new-password':'current-password'}
$$('[data-a]').forEach(b=>b.onclick=()=>{am=b.dataset.a;$('.err').textContent='';acct()});
$('#af').onsubmit=async e=>{e.preventDefault();const b=$('#ago');b.disabled=true;$('.err').textContent='';
  try{if(!await net)throw 0;if(am==='new')await N.register($('#an').value,$('#ae').value,$('#ap').value);else if(am==='fill')await N.complete($('#an').value);else await N.login($('#ae').value,$('#ap').value);
    $('#ap').value='';acct();await sync();if(N.user()&&!N.user().incomplete){$('#acct').hidden=true;toast(`${N.user().username} でログインしました`)}}
  catch(x){$('.err').textContent=N?N.msg(x):'通信できませんでした'}b.disabled=false};
$('#forgot').onclick=async()=>{if(!$('#ae').value){$('.err').textContent='メールアドレスを入れてから押してください';return}try{await(await net).resetPw($('#ae').value);$('.err').textContent='再設定のメールを送りました'}catch(x){$('.err').textContent=N?N.msg(x):'通信できませんでした'}};
$('#out').onclick=async()=>{await N.logout();am='login';acct()};
$$('[data-r]').forEach(b=>b.onclick=()=>rank(b.dataset.r));
async function rank(k){rk=k;$$('[data-r]').forEach(b=>b.setAttribute('aria-selected',b.dataset.r===k));const note=$('#rank .note'),ol=$('#rank ol'),mine=$('#mine');ol.innerHTML='';mine.textContent='';note.textContent='読み込んでいます';
  const local=k==='day'?save.dayBest[today()]||0:save[k];
  try{const m=await net;if(!m)throw 0;await sync();const r=await m.ranking(k,today());if(rk!==k)return;note.textContent=r.list.length?'':'まだ記録がありません。最初の1人になれます。';
    for(const[i,x]of r.list.entries()){const li=document.createElement('li');li.innerHTML=`<b>${i+1}</b><span></span><em>${fmt(x.score)}</em>`;li.querySelector('span').textContent=x.name;if(x.uid===m.user()?.uid)li.className='me';ol.append(li)}
    mine.textContent=r.mine?`あなたは ${r.mine.rank}位 (${fmt(r.mine.score)})`:m.user()?'':`ログインすると記録がのります。この端末の自己ベストは ${fmt(local)}`}
  catch(e){if(rk!==k)return;note.textContent=N?N.msg(e):'通信できませんでした';mine.textContent=`この端末の自己ベストは ${fmt(local)}`}}

// ---- 描画。動きがあるときだけ描く
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;let act=tw.length>0;
  for(let i=0;i<tw.length;i++){const t=tw[i];t.t+=dt;if(t.t<0)continue;const k=Math.min(1,t.t/t.dur);t.fn(k);if(k>=1){tw.splice(i--,1)}}
  if(V.step(dt))act=true;if(queued!==null&&now>=busyUntil){const d=queued;queued=null;move(d)}
  if(act||dirty){V.render();dirty=false}requestAnimationFrame(loop)}
V.quality(save.lite);menu();document.body.dataset.s='home';acct();showcase();fit();document.fonts.ready.then(fit);requestAnimationFrame(loop);
window.__k={get B(){return B},move,V};
