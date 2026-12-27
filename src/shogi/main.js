import {Game,Pos,HANDICAP,P,K,mk,mFrom,mTo,mPro,toUsi,fromUsi} from './shogi.js';
import {helpHtml} from './help.js';import HELP from './help_shogi.js';
import {FB} from './config.js';
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const app=$('#app'),modal=$('#modal');
const LS={get(k,d){try{return JSON.parse(localStorage.getItem('nm_'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('nm_'+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem('nm_'+k)}catch{}}};
// ---- 設定
const DEF={soundOn:true,soundVolume:80,bgmOn:true,bgmVolume:35,bgmTrack:0,pieceStyle:2,boardTheme:'kaya',showLegalMoves:true,showLastMove:true,showCheck:true,showCoords:true,confirmMove:false,autoFlip:false,showOnline:true,simple:false};
let S={...DEF,...LS.get('settings',{})};
let saveT;function setS(k,v){S[k]=v;LS.set('settings',S);applyAudio();clearTimeout(saveT);saveT=setTimeout(()=>{if(net&&me)Promise.resolve(net.saveSettings(S)).catch(()=>{})},900)}
// ---- 音
const SND={};let ac,gain;const BGM=[['宵闇','静かなピアノ'],['初雪','ローファイ'],['朝のコーヒー','ローファイ'],['暖炉','アコースティックギター'],['静かな村','ゆったりした環境音楽']];const bgm=new Audio();bgm.loop=true;bgm.preload='none';let bgmNow=-1,unlocked=false;
async function unlock(){if(unlocked)return;unlocked=true;try{ac=new (window.AudioContext||window.webkitAudioContext)();gain=ac.createGain();gain.connect(ac.destination);for(const n of['koma1','koma2','koma3','ote','tap'])fetch(`snd/${n}.mp3`).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>SND[n]=b).catch(()=>{})}catch{}applyAudio()}
addEventListener('pointerdown',unlock,{capture:true});addEventListener('keydown',unlock,{capture:true});
function play(n,v=1){if(!S.soundOn||!SND[n])return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=SND[n];g.gain.value=v;s.connect(g);g.connect(gain);s.start()}
const startSnd=()=>{play('koma1',.8);setTimeout(()=>play('koma3',1),260)};
function applyAudio(){if(!unlocked)return;if(gain)gain.gain.value=S.soundVolume/100;bgm.volume=S.bgmVolume/100;if(S.bgmOn&&S.bgmVolume>0&&!document.hidden){if(bgmNow!==S.bgmTrack){bgmNow=S.bgmTrack;bgm.src=`snd/m${bgmNow+1}.mp3`}bgm.play().catch(()=>{})}else bgm.pause()}
document.addEventListener('visibilitychange',()=>{applyAudio();if(ac)document.hidden?ac.suspend():ac.resume()});
// ---- 小物
let toastT;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2600)}
function dialog(html,on={}){return new Promise(res=>{modal.innerHTML=`<div class="dlg ${on.cls||''}" role="dialog" aria-modal="true">${html}</div>`;modal.hidden=false;const done=v=>{modal.hidden=true;modal.innerHTML='';res(v)};modal.onclick=e=>{const b=e.target.closest('[data-v]');if(b){play('tap');done(b.dataset.v)}else if(e.target===modal&&!on.force)done(null)};modal.close=done;(modal.querySelector('.btn.main')||modal.querySelector('.btn'))?.focus({preventScroll:true})})}
const ask=(t,p,yes,no='やめる')=>dialog(`<h2>${t}</h2><p>${p}</p><button class="btn main" data-v="1">${yes}</button><button class="btn text" data-v="">${no}</button>`).then(v=>!!v);
const BACK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4l-8 8 8 8"/></svg>';
const PI={K:0,k:1,R:2,B:3,G:4,S:5,N:6,L:7,P:8,pR:9,pB:10,pS:11,pN:12,pL:13,pP:14},PT=['','P','L','N','S','B','R','G','k','pP','pL','pN','pS','pB','pR'];
function pcStyle(p,opp){let n=PI[PT[p]];if(p===K&&opp)n=0;const i=n+(opp?15:0);return `background-position:${(i%8)/7*100}% ${(i/8|0)/3*100}%`}
const AVP=['ou','gyoku','hi','kaku','kin','gin','kei','kyo','fu','ryu','uma','to'],AVI=['tora','lion','cheetah','zou','kuma','shika','inu','inu2','pug','neko','neko2','inko','toucan','niwatori','kame','kurage','sakura','momiji','hana','fuji','hoshi','nami'];
const AVN={ou:'王将',gyoku:'玉将',hi:'飛車',kaku:'角行',kin:'金将',gin:'銀将',kei:'桂馬',kyo:'香車',fu:'歩兵',ryu:'龍王',uma:'龍馬',to:'と金',tora:'トラ',lion:'ライオン',cheetah:'チーター',zou:'ゾウ',kuma:'シロクマ',shika:'シカ',inu:'茶色い犬',inu2:'クリーム色の犬',pug:'パグ',neko:'茶白の猫',neko2:'白黒の猫',inko:'インコ',toucan:'オニオオハシ',niwatori:'ニワトリ',kame:'ウミガメ',kurage:'クラゲ',sakura:'桜',momiji:'もみじ',hana:'花',fuji:'赤富士',hoshi:'星月夜',nami:'大波'};
const JPG=/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/,NOAV='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44"><path fill="#232a2c" d="M0 0h44v44H0z"/><g fill="#5b6567"><circle cx="22" cy="17" r="7.5"/><path d="M7 44c0-10 6.700-16 15-16s15 6 15 16z"/></g></svg>'),avSrc=i=>JPG.test(i||'')?i:AVN[i]?`img/av/${i}.webp`:NOAV,
  avP=(p,c='')=>{if(p.icon!=='custom')icons[p.uid]=p.icon;else loadCustom(p);return avU(p.uid,c)},avU=(u,c='')=>`<img class="av ${c}" data-av="${u}" src="${avSrc(icons[u])}" alt="" width="44" height="44">`;const icons={};
const paintIcon=u=>$$(`[data-av="${u}"]`).forEach(x=>x.src=avSrc(icons[u]));
// 読み込みに失敗しても間をあけて取り直す。一度読んだ画像は端末に残して、次からすぐ出す
const cusAt={};const keepIcon=(u,at,d)=>{icons[u]=d;cusAt[u]=at;LS.set('av_'+u,{at,d});paintIcon(u)};
async function loadCustom(p,n=0){const u=p.uid,at=p.iconAt?.toMillis?.()||1;if(!n){if(cusAt[u]===at)return;cusAt[u]=at;const c=LS.get('av_'+u,null);if(c?.at===at){icons[u]=c.d;setTimeout(()=>paintIcon(u));return}}
  try{const d=await net.avatar(u);if(cusAt[u]===at&&d)keepIcon(u,at,d)}catch{if(cusAt[u]===at)setTimeout(()=>loadCustom(p,n+1),Math.min(15000,1200*(n+1)))}}
const AVG=[['駒',AVP],['動物',AVI.slice(0,16)],['花と絵',AVI.slice(16)],['自分の画像',null]];
// 自分の画像: 指で動かして拡大し、正方形に切り抜く
let cus=null;const CS=240;
const picker=v=>{const g=v==='custom'?3:Math.max(0,AVG.findIndex(a=>a[1]?.includes(v)));return `<div class="picks"><div class="ptabs" role="tablist">${AVG.map((a,i)=>`<button type="button" role="tab" data-pg="${i}" aria-selected="${i===g}">${a[0]}</button>`).join('')}</div>${AVG.map((a,i)=>a[1]?`<div class="pick" role="radiogroup" aria-label="${a[0]}のアイコン" ${i===g?'':'hidden'}>${a[1].map(k=>`<button type="button" role="radio" aria-checked="${k===v}" aria-label="${AVN[k]}" data-i="${k}"><img src="${avSrc(k)}" alt=""></button>`).join('')}</div>`:`<div class="pick own" ${i===g?'':'hidden'}><div class="crop" ${cus?'':'hidden'}><canvas width="${CS*2}" height="${CS*2}" aria-label="切り抜く範囲"></canvas><label>大きさ<input type="range" min="1" max="4" step=".01" value="${cus?.z||1}"></label><small>画像を動かして位置を合わせられます</small></div><button type="button" class="btn" data-file>${cus?'別の画像を選ぶ':'画像を選ぶ'}</button><input type="file" accept="image/*" hidden><small class="own-n">ランキングやフレンドなど、ほかの人にも表示されます。顔写真や、ほかの人が作った画像は避けてください。</small><p class="err" role="alert"></p></div>`).join('')}</div>`};
function cropDraw(x,size){const {img,z}=cus,k=size/Math.min(img.naturalWidth,img.naturalHeight)*z,w=img.naturalWidth*k,h=img.naturalHeight*k;cus.x=Math.min(1,Math.max(0,cus.x));cus.y=Math.min(1,Math.max(0,cus.y));x.fillStyle='#fff';x.fillRect(0,0,size,size);x.imageSmoothingQuality='high';x.drawImage(img,-(w-size)*cus.x,-(h-size)*cus.y,w,h);return [w-size,h-size]}
function customData(){if(!cus)return '';const c=document.createElement('canvas');c.width=c.height=176;cropDraw(c.getContext('2d'),176);for(const q of[.86,.76,.64,.5,.35]){const d=c.toDataURL('image/jpeg',q);if(d.length<=28000)return d}return ''}
function onPick(e,cb){
  const box=$('.picks',e),pg=$$('.pick',box),own=$('.own',box),cv=$('canvas',own),cx=cv.getContext('2d'),fi=$('input[type=file]',own),er=t=>$('.err',own).textContent=t;
  const mark=i=>$$('[data-i]',box).forEach(x=>x.setAttribute('aria-checked',x.dataset.i===i)),redraw=()=>cus&&cropDraw(cx,CS*2);redraw();
  box.addEventListener('click',ev=>{const t=ev.target.closest('[data-pg]');if(t){play('tap');$$('[data-pg]',box).forEach(x=>x.setAttribute('aria-selected',x===t));pg.forEach((x,i)=>x.hidden=i!==+t.dataset.pg);if(t.dataset.pg==='3'&&cus){mark('');cb('custom')}return}
    if(ev.target.closest('[data-file]')){play('tap');fi.click();return}const b=ev.target.closest('[data-i]');if(!b)return;play('tap');mark(b.dataset.i);cb(b.dataset.i)});
  fi.addEventListener('change',()=>{const f=fi.files[0];fi.value='';if(!f)return;er('');const u=URL.createObjectURL(f),img=new Image();img.onload=()=>{URL.revokeObjectURL(u);if(!img.naturalWidth)return er('この画像は開けませんでした。');cus={img,z:1,x:.5,y:.5};$('.crop',own).hidden=false;$('input[type=range]',own).value=1;$('[data-file]',own).textContent='別の画像を選ぶ';redraw();mark('');cb('custom')};img.onerror=()=>{URL.revokeObjectURL(u);er('この画像は開けませんでした。JPEGかPNGの画像を選んでください。')};img.src=u});
  $('input[type=range]',own).addEventListener('input',ev=>{cus.z=+ev.target.value;redraw()});
  cv.addEventListener('pointerdown',ev=>{ev.preventDefault();cv.setPointerCapture(ev.pointerId);let px=ev.clientX,py=ev.clientY;const s=CS*2/cv.getBoundingClientRect().width,mv=v=>{const [w,h]=cropDraw(cx,CS*2);if(w>1)cus.x-=(v.clientX-px)*s/w;if(h>1)cus.y-=(v.clientY-py)*s/h;px=v.clientX;py=v.clientY;redraw()},up=()=>{cv.removeEventListener('pointermove',mv);cv.removeEventListener('pointerup',up);cv.removeEventListener('pointercancel',up)};cv.addEventListener('pointermove',mv);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)});
}
const fillIcon=u=>net.profile(u).then(p=>{if(p.icon==='custom')loadCustom(p);else{icons[u]=p.icon;paintIcon(u)}return p}).catch(()=>{});
export function grade(r){const i=Math.floor((r-1500)/60);if(i<5)return Math.min(15,5-i)+'級';return ['初','二','三','四','五','六','七','八','九'][Math.min(8,i-5)]+'段'}
// ---- 通信
const ON=FB||window.__net;
let net=null,me=null,netState=ON?'loading':'off',friends=[],invites=[],unF=null,unI=null,pingT;
async function initNet(){
  if(!ON)return;
  try{net=window.__net||await import('./net.js');net.init(async(u,e)=>{
    me=u&&!u.incomplete?u:null;netState=e?'error':'ready';unF?.();unI?.();unF=unI=null;friends=[];invites=[];clearInterval(pingT);
        if(u?.incomplete)return go('finish');
    if(me){S={...DEF,...me.settings,...(Object.keys(me.settings||{}).length?{}:S)};LS.set('settings',S);applyAudio();
      unF=net.watchFriends(l=>{friends=l;refresh('friends')});unI=net.watchInvites(l=>{const n=l.filter(g=>!invites.some(x=>x.id===g.id));invites=l;if(n.length&&cur!=='game')toast(`${n[0].names[n[0].players.indexOf(n[0].host)]}さんから対局の申し込みです`);refresh('friends')});
      const ping=()=>{if(!document.hidden&&S.showOnline)net.ping()};ping();pingT=setInterval(ping,150000);
      checkActive();
    }
    if(!me)go('welcome',null,true);else if(['home','account','login','welcome'].includes(cur))go(cur==='account'?cur:'home',null,true);
    if(me)fromHub();
  })}catch(e){netState='error';refresh('welcome')}
}
async function checkActive(){const id=me.activeGame||LS.get('active','');if(!id||cur==='game')return;let un;un=net.watchGame(id,g=>{setTimeout(()=>un(),0);if(g&&g.status==='playing')ask('対局が続いています','途中になっている対局があります。戻りますか。','対局に戻る','あとで').then(y=>y&&openOnline(id));else{net.setActive('');LS.del('active')}})}
function needLogin(){if(!ON){dialog('<h2>準備中です</h2><p>LapBitアカウントとオンライン機能は、もうすぐ使えるようになります。CPU対戦と二人対戦は今すぐ遊べます。</p><button class="btn" data-v="1">閉じる</button>');return true}if(me)return false;if(netState==='loading'){toast('接続しています。少し待ってください');return true}if(netState==='error'){toast('通信できませんでした。再読み込みしてください');return true}go('login');return true}
// ---- 画面の切り替え
let cur='',curArg=null,view=null;const V={};
const OPEN=['welcome','login','finish'];
function go(n,arg=null,rep=false){if(ON&&!me&&!OPEN.includes(n)){n='welcome';arg=null}leave();cur=n;curArg=arg;if(rep)history.replaceState({n},'');else history.pushState({n},'');draw()}
function leave(){if(view){view.destroy();view=null}if(cur==='seek')net?.stopSeek();$$('.promo,.shade').forEach(e=>e.remove())}
function draw(){app.innerHTML='';const el=V[cur](curArg);if(el)app.append(el)}
function refresh(n){if(cur===n)draw();if(cur==='home'&&n!=='home')draw()}
const PARENT={cpu:'home',local:'home',online:'home',seek:'online',friends:'home',invite:'friends',ranking:'home',settings:'home',account:'home',login:'welcome',finish:'welcome',credits:'settings',game:'home',review:'home',person:'ranking'};
addEventListener('popstate',async()=>{if(!modal.hidden){modal.close(null);history.pushState({n:cur},'');return}if(cur==='game'&&view&&!view.over&&view.mode==='online'){history.pushState({n:cur},'');view.menu();return}if(cur==='home'||cur==='welcome')return;leave();cur=PARENT[cur]||'home';curArg=null;draw()});
function h(html,cls=''){const d=document.createElement('div');d.className='scr '+cls;d.innerHTML=html;d.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){play('tap');const n=b.dataset.go;if(b.classList.contains('back'))back();else go(n)}});return d}
function back(){leave();cur=PARENT[cur]||'home';curArg=null;history.replaceState({n:cur},'');draw()}
const page=(t,body)=>h(`<div class="sub"><div class="hd"><button class="back" data-go="x" aria-label="戻る">${BACK}</button><h2>${t}</h2></div>${body}</div>`,'wrap');
const seg=(k,o,v)=>`<div class="seg" data-k="${k}">${o.map(([a,b,c])=>`<button data-x="${a}" aria-pressed="${String(a)===String(v)}">${b}${c?`<small>${c}</small>`:''}</button>`).join('')}</div>`;
const onSeg=(e,cb)=>$$('.seg',e).forEach(s=>s.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;$$('button',s).forEach(x=>x.setAttribute('aria-pressed',x===b));play('tap');cb(s.dataset.k,b.dataset.x)}));
const APP=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,LINE=/ Line\//i.test(navigator.userAgent);
// 4本をまとめたサイトの中では、ゲーム一覧へ戻れるようにする
const HUB=window.HUB?`<a class="tohub" href="${window.HUB}">${BACK}ゲーム一覧</a>`:'';
function fromHub(){const m=/^#(friends|i=([\w-]+))$/.exec(location.hash);if(!m||!me)return;history.replaceState({n:cur},'',location.pathname);go('friends');if(m[2])net.profile(m[2]).then(p=>{names[m[2]]=p.username;go('invite',m[2])}).catch(()=>{})}
V.welcome=()=>{
  const st=netState,e=h(`<div class="top"><div class="logo"><h1>次の一手</h1></div></div><div class="gate">${st==='loading'?'<p class="wait">接続しています</p>':st==='error'?'<h2>通信できませんでした</h2><p>電波のよいところで、もう一度お試しください。</p><button class="btn main wide" id="re">もう一度つなぐ</button>':APP?'<h2>LapBitアカウントでログイン</h2><p>ホーム画面のアプリでは、初めの1回だけログインが必要です。LINEやSafariで登録したときのメールアドレスとパスワードを入れてください。</p><button class="btn main wide" id="in">ログインする</button><button class="btn wide" id="up">LapBitアカウントを新しく作る</button>':'<h2>LapBitアカウントを作成</h2><p>名前とアイコンを決めると、すぐに遊べます。レートや設定は、どの端末からでも引き継げます。</p><button class="btn main wide" id="up">LapBitアカウントを作る</button><button class="btn wide" id="in">持っている方はログイン</button>'+(LINE?`<p class="note" style="margin-top:14px">LINEの中で開いています。ホーム画面に追加して遊ぶ方は、先に<a href="${location.origin}/?openExternalBrowser=1" style="color:var(--wood);text-decoration:underline">いつものブラウザで開く</a>のがおすすめです。</p>`:'')}</div>`,'home');
  $('#re',e)?.addEventListener('click',()=>location.reload());$('#up',e)?.addEventListener('click',()=>{play('tap');lgTab='up';go('login')});$('#in',e)?.addEventListener('click',()=>{play('tap');lgTab='in';go('login')});return e};
V.home=()=>{
  const sv=LS.get('save',null),pend=friends.filter(f=>f.status==='pending'&&!f.mine).length+invites.length;
  const chip=me?`<button class="chip" data-go="account">${avP(me)}<div><b>${esc(me.username)}</b><span class="num">${grade(me.rating)}　レート ${me.rating}</span></div></button>`:`<button class="chip" id="lg"><b>${netState==='loading'?'接続中':'LapBitアカウント'}</b></button>`;
  const e=h(`${HUB}<div class="top"><div class="logo"><h1>次の一手</h1></div>${chip}</div>
  <nav class="menu">${sv?`<button class="resume" id="rs"><b>続きから</b><span class="num">${sv.mode==='cpu'?'CPU レベル'+(sv.level+1):'二人対戦'}　${sv.moves.length}手目</span></button>`:''}
  <button data-go="cpu"><b>CPU対戦</b><span>6段階の強さ</span></button><button data-go="local"><b>二人対戦</b><span>1台で向かい合って</span></button><button data-n="online"><b>オンライン対戦</b><span>レートをかけて</span></button><button data-n="friends"><b>フレンド${pend?`<i class="badge" style="font-style:normal">${pend}</i>`:''}</b><span>友達と対局</span></button><button data-n="ranking"><b>ランキング</b><span>全国の順位</span></button><button data-go="help"><b>遊び方</b><span>ルールと駒の動き</span></button><button data-go="settings"><b>設定</b><span>音・盤・駒</span></button></nav>`,'home');
  e.addEventListener('click',ev=>{const b=ev.target.closest('[data-n]');if(b){play('tap');if(b.dataset.n==='ranking'?ON&&net:!needLogin())go(b.dataset.n);else if(b.dataset.n==='ranking')needLogin()}});
  $('#lg',e)?.addEventListener('click',()=>{play('tap');needLogin()});
  $('#rs',e)?.addEventListener('click',()=>{play('tap');go('game',{...sv,resume:true})});
  return e};
const setup=LS.get('setup',{level:1,side:'b',handicap:'none'});
const HOPT=Object.entries(HANDICAP).map(([k,v])=>[k,v]);
V.cpu=()=>{const e=page('CPU対戦',`<h3>強さ</h3>${seg('level',[[0,'レベル1','はじめて指す人'],[1,'レベル2','駒の動きを覚えた人'],[2,'レベル3','少し慣れてきた人'],[3,'レベル4','駒損しなくなった人'],[4,'レベル5','定跡を少し知る人'],[5,'レベル6','いちばん強い']],setup.level)}<h3>手番</h3>${seg('side',[['b','先手'],['w','後手'],['r','振り駒']],setup.side)}<h3>手合割(CPUが駒を落とします)</h3>${seg('handicap',HOPT,setup.handicap)}<p class="note" style="margin-top:8px">駒落ちでは、CPUが先に指します。</p><div style="margin-top:26px"><button class="btn main wide" id="st">対局を始める</button></div>`);
  onSeg(e,(k,v)=>{setup[k]=k==='level'?+v:v;LS.set('setup',setup)});
  $('#st',e).onclick=()=>go('game',{mode:'cpu',level:setup.level,handicap:setup.handicap,side:setup.handicap!=='none'?0:setup.side==='r'?(Math.random()<.5?0:1):setup.side==='w'?1:0,moves:[]});return e};
let lh='none';V.local=()=>{const e=page('二人対戦',`<p class="note">1台の端末を二人で使います。</p><h3>手合割(後手側が駒を落とします)</h3>${seg('h',HOPT,lh)}<h3>盤の向き</h3><div class="set" style="border:0;padding-top:0"><div>一手ごとに盤を回す<small>オフのときは、向かい合って座って指せます</small></div><input type="checkbox" class="sw" id="af" ${S.autoFlip?'checked':''}></div><div style="margin-top:22px"><button class="btn main wide" id="st">対局を始める</button></div><h3>離れた友達と指すとき</h3><button class="btn wide" id="fr">フレンドと対局する</button>`);
  onSeg(e,(k,v)=>lh=v);$('#af',e).onchange=ev=>setS('autoFlip',ev.target.checked);$('#fr',e).onclick=()=>{if(!needLogin())go('friends')};$('#st',e).onclick=()=>go('game',{mode:'local',handicap:lh,side:0,moves:[]});return e};
V.online=()=>{const e=page('オンライン対戦',`<div class="prof">${profCells(me)}</div><p class="note" style="margin:14px 0 22px">レートの近い相手と、1手60秒で指します。時間が切れると負けになります。勝つとレートが上がり、ランキングに反映されます。</p><button class="btn main wide" id="s">相手を探す</button>`);$('#s',e).onclick=()=>go('seek');return e};
const profCells=p=>`<div><b class="num">${p.rating}</b><small>レート</small></div><div><b>${grade(p.rating)}</b><small>段級位</small></div><div><b class="num">${p.wins}勝${p.losses}敗</b><small>${p.draws?`引き分け ${p.draws}`:'戦績'}</small></div><div><b class="num">${p.peak}</b><small>最高レート</small></div>`;
V.seek=()=>{const e=page('相手を探しています',`<div class="seek s${S.pieceStyle}"><div class="spin"><div class="pc" style="${pcStyle(K,false)}"></div></div><p id="tm" class="num">0秒</p><p class="note" style="margin:8px 0 26px">見つかると、自動で対局が始まります。</p><button class="btn" data-go="x" id="c">やめる</button></div>`);$('#c',e).classList.add('back');$('#c',e).style.width='auto';
  const t0=Date.now(),iv=setInterval(()=>{const m=$('#tm');if(!m)return clearInterval(iv);const s=(Date.now()-t0)/1000|0;m.textContent=s<60?s+'秒':`${s/60|0}分${s%60}秒`},500);
  net.startSeek(id=>{cur='online';openOnline(id)},er=>{toast(net.msg(er))});return e};
V.friends=()=>{
  if(!me){setTimeout(()=>go('home',null,true));return h('')}
  const req=friends.filter(f=>f.status==='pending'&&!f.mine),wait=friends.filter(f=>f.status==='pending'&&f.mine),ok=friends.filter(f=>f.status==='accepted');
  const e=page('フレンド',`<form class="find" id="ff"><input type="search" id="q" placeholder="ユーザー名で探す" autocomplete="off" aria-label="ユーザー名"><button class="btn">探す</button></form><div id="fr"></div>
  ${invites.length?`<h3>対局の申し込み</h3><div class="list">${invites.map(g=>`<div>${avU(g.host)}<div class="g"><b>${esc(g.names[g.players.indexOf(g.host)])}</b><small>${perName(g.per)}　あなたは${g.players[0]===me.uid?'先手':'後手'}</small></div><button class="btn sm main" data-ia="${g.id}">受ける</button><button class="btn sm" data-id="${g.id}">断る</button></div>`).join('')}</div>`:''}
  ${req.length?`<h3>届いた申請</h3><div class="list">${req.map(f=>`<div>${avU(f.uid)}<div class="g"><b data-u="${f.uid}">…</b><small data-r="${f.uid}"></small></div><button class="btn sm main" data-a="${f.id}">承認</button><button class="btn sm" data-x="${f.id}">断る</button></div>`).join('')}</div>`:''}
  <h3>フレンド ${ok.length}人</h3>${ok.length?`<div class="list">${ok.map(f=>`<div><span class="avw">${avU(f.uid)}<i class="dot" data-o="${f.uid}"></i></span><div class="g"><b data-u="${f.uid}">…</b><small data-r="${f.uid}"></small></div><button class="btn sm" data-p="${f.uid}">対局する</button><button class="btn sm text" data-x="${f.id}" data-ok="1">解除</button></div>`).join('')}</div>`:'<p class="empty">まだフレンドがいません。ユーザー名で探して申請してみましょう。</p>'}
  ${wait.length?`<h3>承認待ち</h3><div class="list">${wait.map(f=>`<div>${avU(f.uid)}<div class="g"><b data-u="${f.uid}">…</b></div><button class="btn sm" data-x="${f.id}">取り消す</button></div>`).join('')}</div>`:''}`);
  const fill=(uid)=>fillIcon(uid).then(p=>{if(!p)return;names[uid]=p.username;const on=p.lastSeen&&Date.now()-p.lastSeen.toMillis()<200000;$$(`[data-u="${uid}"]`).forEach(x=>x.textContent=p.username);$$(`[data-r="${uid}"]`).forEach(x=>x.textContent=p.gone?'':on?`オンライン　${grade(p.rating)}`:`${grade(p.rating)}　${p.rating}`);$$(`[data-o="${uid}"]`).forEach(x=>x.classList.toggle('on',!!on))}).catch(()=>{});
  setTimeout(()=>{friends.forEach(f=>fill(f.uid));invites.forEach(g=>fillIcon(g.host))});
  $('#ff',e).onsubmit=async ev=>{ev.preventDefault();const q=$('#q',e).value;if(!q.trim())return;const r=$('#fr',e);r.innerHTML='<p class="note" style="margin-top:10px">探しています</p>';try{const p=await net.findUser(q);const f=p&&friends.find(x=>x.uid===p.uid);r.innerHTML=!p?'<p class="note" style="margin-top:10px">その名前の人は見つかりませんでした。つづりを確かめてください。</p>':`<div class="list"><div>${avP(p)}<div class="g"><b>${esc(p.username)}</b><small>${grade(p.rating)}　レート ${p.rating}</small></div>${p.uid===me.uid?'<span class="note">あなたです</span>':f?`<span class="note">${f.status==='accepted'?'フレンドです':'申請中です'}</span>`:'<button class="btn sm main" id="ad">申請する</button>'}</div></div>`;$('#ad',r)?.addEventListener('click',async()=>{try{await net.addFriend(p.uid);toast('申請を送りました')}catch(x){toast(net.msg(x))}})}catch(x){r.innerHTML=`<p class="err">${net.msg(x)}</p>`}};
  e.addEventListener('click',async ev=>{const b=ev.target.closest('button[data-a],button[data-x],button[data-p],button[data-ia],button[data-id]');if(!b)return;play('tap');const d=b.dataset;try{
    if(d.a)await net.acceptFriend(d.a);else if(d.x){if(!d.ok||await ask('フレンドを解除しますか','相手の一覧からも消えます。','解除する'))await net.removeFriend(d.x)}
    else if(d.p)go('invite',d.p);else if(d.ia){await net.acceptInvite(d.ia);openOnline(d.ia)}else if(d.id)await net.dropInvite(d.id)}catch(x){toast(net.msg(x))}});
  return e};
const names={};const perName=p=>p?`1手${p<60?p+'秒':p/60+'分'}`:'時間制限なし';
let inv={per:60,side:'rand'};
V.invite=uid=>{if(!uid){setTimeout(back);return h('')}const e=page('対局を申し込む',`<p>相手　<b>${esc(names[uid]||'')}</b></p><h3>持ち時間</h3>${seg('per',[[30,'1手30秒'],[60,'1手1分'],[180,'1手3分'],[0,'制限なし']],inv.per)}<h3>あなたの手番</h3>${seg('side',[['rand','振り駒'],['b','先手'],['w','後手']],inv.side)}<p class="note" style="margin:10px 0 24px">フレンド対局ではレートは変わりません。</p><button class="btn main wide" id="s">申し込む</button>`);
  onSeg(e,(k,v)=>inv[k]=k==='per'?+v:v);$('#s',e).onclick=async ev=>{ev.target.disabled=true;try{const id=await net.invite(uid,inv.per,inv.side);let ok=false;const un=net.watchGame(id,g=>{if(!g){un2();modal.hidden||modal.close('gone');if(!ok)toast('申し込みは断られました');}else if(g.status==='playing'){ok=true;un2();modal.close('go');openOnline(id)}});const un2=()=>setTimeout(()=>un(),0);
    const r=await dialog(`<h2>返事を待っています</h2><p>${esc(names[uid]||'相手')}さんが受けると、対局が始まります。</p><button class="btn" data-v="c">申し込みを取り消す</button>`,{force:true});if(r==='c'){ok=true;un2();await net.dropInvite(id).catch(()=>{})}ev.target.disabled=false}catch(x){ev.target.disabled=false;toast(net.msg(x))}};return e};
let rkTab='rating';V.ranking=()=>{const e=page('ランキング',`<div class="tabs" role="tablist"><button role="tab" data-t="rating" aria-selected="${rkTab==='rating'}">レート</button><button role="tab" data-t="wins" aria-selected="${rkTab==='wins'}">勝利数</button>${me?`<button role="tab" data-t="fr" aria-selected="${rkTab==='fr'}">フレンド</button>`:''}</div><div id="rl"><p class="empty">読み込んでいます</p></div>`);
  $$('[data-t]',e).forEach(b=>b.onclick=()=>{rkTab=b.dataset.t;play('tap');draw()});const tab=rkTab==='fr'&&!me?'rating':rkTab;
  (async()=>{let list,rank=0;if(tab==='fr'){list=await Promise.all([me.uid,...friends.filter(f=>f.status==='accepted').map(f=>f.uid)].map(net.profile));list.sort((a,b)=>b.rating-a.rating)}else({list,rank}=await net.ranking(tab));
    const row=(p,i)=>`<div class="${me&&p.uid===me.uid?'me':''}"><div class="rk num ${i<3?'t':''}">${i+1}</div>${avP(p)}<div class="g"><b>${esc(p.username)}</b><small class="num">${grade(p.rating)}　${p.wins}勝${p.losses}敗${p.draws?p.draws+'分':''}</small></div><div class="rate num">${tab==='wins'?p.wins+'勝':p.rating}</div></div>`;
    let r=0,html=list.map((p,i)=>{if(i&&(tab==='wins'?p.wins!==list[i-1].wins:p.rating!==list[i-1].rating))r=i;return row(p,r)}).join('');if(rank&&!list.some(p=>p.uid===me.uid))html+=`<div class="note" style="min-height:36px">あなたの順位</div>`+row(me,rank-1);
    const el=$('#rl',e);el.innerHTML=html?`<div class="list">${html}</div>`:'<p class="empty">まだ誰も登録していません。最初のひとりになりましょう。</p>'})().catch(x=>{$('#rl',e).innerHTML=`<p class="empty">${net.msg(x)}</p>`});return e};
V.settings=()=>{const sw=(k,t,s='')=>`<label class="set"><div>${t}${s?`<small>${s}</small>`:''}</div><input type="checkbox" class="sw" data-s="${k}" ${S[k]?'checked':''}></label>`,rg=(k,t)=>`<label class="set"><div>${t}</div><input type="range" min="0" max="100" step="5" data-s="${k}" value="${S[k]}"></label>`;
  const e=page('設定',`<h3>音</h3>${sw('soundOn','効果音')}${rg('soundVolume','効果音の大きさ')}${sw('bgmOn','BGM')}${rg('bgmVolume','BGMの大きさ')}<h3>曲</h3>${seg('bgmTrack',BGM.map((b,i)=>[i,...b]),S.bgmTrack)}
  <h3>駒の文字</h3>${seg('pieceStyle',[[2,'二文字','王将・飛車'],[1,'一文字','大きくて見やすい']],S.pieceStyle)}<h3>盤の色</h3>${seg('boardTheme',[['kaya','榧','明るい木目'],['dark','欅','濃い木目']],S.boardTheme)}
  <h3>表示</h3>${sw('simple','簡略表示','平らな絵で見やすくします')}${sw('showLegalMoves','動ける場所を示す')}${sw('showLastMove','直前の手に色をつける')}${sw('showCheck','王手を知らせる')}${sw('showCoords','盤のまわりに段と筋を出す')}<h3>操作</h3>${sw('confirmMove','指す前に確認する','押しまちがいを防げます')}${sw('autoFlip','二人対戦で一手ごとに盤を回す')}
  ${me?`<h3>オンライン</h3>${sw('showOnline','オンライン中であることをフレンドに見せる')}<p class="note" style="margin-top:12px">設定は ${esc(me.username)} さんのLapBitアカウントに保存されます。</p>`:''}<div style="margin-top:28px" class="foot"><button data-go="credits">素材とライセンス</button></div>`);
  onSeg(e,(k,v)=>setS(k,k==='boardTheme'?v:+v));e.addEventListener('input',ev=>{const k=ev.target.dataset.s;if(!k)return;setS(k,ev.target.type==='checkbox'?ev.target.checked:+ev.target.value);if(k==='soundVolume')clearTimeout(e._t),e._t=setTimeout(()=>play('koma1'),120);if(k==='showOnline'&&S.showOnline)net?.ping()});return e};
V.help=()=>page('遊び方',helpHtml(HELP));
V.credits=()=>page('素材とライセンス',`<p class="note" style="margin-bottom:18px">すべて商用利用が認められている素材です。</p><div class="list">${[['木目の画像','Poly Haven','CC0 1.0'],['アイコンの写真と絵','Unsplash(2017年6月以前)/ 葛飾北斎 / ゴッホ','CC0 1.0・パブリックドメイン'],['効果音','Kenney(Impact Sounds / Interface Sounds)','CC0 1.0'],['音楽','Yoiyami / HoliznaCC0 ほか(OpenGameArt)','CC0 1.0'],['駒と題字の書体','Yuji Boku','SIL Open Font License 1.1'],['本文の書体','Zen Kaku Gothic New / Shippori Mincho','SIL Open Font License 1.1'],['会員登録と通信','Firebase JavaScript SDK','Apache License 2.0']].map(a=>`<div><div class="g"><b>${a[0]}</b><small>${a[1]}</small></div><small class="note">${a[2]}</small></div>`).join('')}</div><p class="note" style="margin-top:16px"><a href="LICENSES.txt" style="color:var(--wood)">くわしい出典を見る</a></p>`);
// ---- 会員登録・ログイン
let lgTab='up',regIcon=AVP[0];V.login=()=>{const up=lgTab==='up';if(regIcon==='custom'&&!cus)regIcon=AVP[0];const e=page(up?'LapBitアカウント作成':'LapBitアカウント',`<div class="tabs" role="tablist"><button role="tab" data-t="in" aria-selected="${!up}">ログイン</button><button role="tab" data-t="up" aria-selected="${up}">会員登録</button></div><form id="f" style="margin-top:20px" novalidate>
  ${up?`<div class="fld"><span>アイコン</span>${picker(regIcon)}</div>`+'<label class="fld"><span>ユーザー名</span><input type="text" id="n" maxlength="12" autocomplete="nickname"><small>2〜12文字。ランキングやフレンドに表示されます。本名は避けてください。名前とアイコンは、あとから月に1回ずつ変えられます。</small></label>':''}
  <label class="fld"><span>メールアドレス</span><input type="email" id="m" autocomplete="email" autocapitalize="off" autocorrect="off" spellcheck="false"></label><label class="fld"><span>パスワード</span><span class="pwb"><input type="password" id="p" autocomplete="${up?'new-password':'current-password'}" autocapitalize="off" autocorrect="off" spellcheck="false"><button type="button" id="sp" aria-pressed="false">表示</button></span>${up?'<small>6文字以上</small>':''}</label>
  ${up?'<p class="note" style="margin-bottom:12px">メールアドレス・ユーザー名・設定は、会員情報として保存され、運営者が確認できます。ほかの人にメールアドレスが見えることはありません。パスワードは暗号化され、運営者にも見えません。</p>':''}<p class="err" id="e" role="alert"></p><button class="btn main wide" id="s">${up?'登録する':'ログインする'}</button>${up?'':'<button type="button" class="btn text wide" id="r">パスワードを忘れたとき</button>'}</form>`);
  $$('[data-t]',e).forEach(b=>b.onclick=()=>{lgTab=b.dataset.t;draw()});const er=t=>$('#e',e).textContent=t,b=$('#s',e);if(up)onPick(e,i=>regIcon=i);
  $('#sp',e).onclick=ev=>{const p=$('#p',e),on=p.type==='password';p.type=on?'text':'password';ev.currentTarget.textContent=on?'隠す':'表示';ev.currentTarget.setAttribute('aria-pressed',on)};
  $('#f',e).onsubmit=async ev=>{ev.preventDefault();er('');const m=$('#m',e).value,p=$('#p',e).value;if(!m||!p||up&&!$('#n',e).value)return er('入力していない欄があります');b.disabled=true;const t=b.textContent;b.textContent='送信しています';
    try{if(up){const u=await net.register($('#n',e).value,regIcon,m,p,S,regIcon==='custom'?customData():'');await afterRegister(u);toast('登録しました')}else await net.login(m,p)}catch(x){er(net.msg(x))}b.disabled=false;b.textContent=t};
  $('#r',e)?.addEventListener('click',async()=>{const m=$('#m',e).value;if(!m)return er('先にメールアドレスを入れてください');try{await net.resetPw(m);er('');dialog(`<h2>メールを送りました</h2><p>${esc(m)} あてに、パスワードを決め直すリンクを送りました。リンクを開いて新しいパスワードを決めたら、この画面に戻ってログインしてください。</p><p>数分待っても届かないときは、迷惑メールを見てください。</p><button class="btn main" data-v="">閉じる</button>`)}catch(x){er(net.msg(x))}});return e};
async function afterRegister(){location.reload()}
V.finish=()=>{const e=page('名前とアイコンを決める',`<p class="note" style="margin-bottom:14px">登録が途中で止まっていました。名前とアイコンを決めると完了します。</p><form id="f"><div class="fld"><span>アイコン</span>${picker(regIcon)}</div><label class="fld"><span>ユーザー名</span><input type="text" id="n" maxlength="12"></label><p class="err" id="e"></p><button class="btn main wide">決定</button></form><button class="btn text wide" id="o">ログアウト</button>`);onPick(e,i=>regIcon=i);$('#f',e).onsubmit=async ev=>{ev.preventDefault();try{await net.completeProfile($('#n',e).value,regIcon,S,regIcon==='custom'?customData():'');location.reload()}catch(x){$('#e',e).textContent=net.msg(x)}};$('#o',e).onclick=()=>net.logout();return e};
V.account=()=>{if(!me){setTimeout(()=>go('home',null,true));return h('')}const nA=net.nextChange(me,'nameAt'),iA=net.nextChange(me,'iconAt'),dt=d=>`${d.getMonth()+1}月${d.getDate()}日から変えられます`;
  const e=page('プロフィール',`<div class="set">${avP(me,'xl')}<div class="g"><b>${esc(me.username)}</b></div></div><div class="set"><div>名前<small>${nA?dt(nA):'月に1回変えられます'}</small></div><button class="btn sm" id="cn" ${nA?'disabled':''}>変更する</button></div><div class="set"><div>アイコン<small>${iA?dt(iA):'月に1回変えられます'}</small></div><button class="btn sm" id="ci" ${iA?'disabled':''}>変更する</button></div><h3>成績</h3><div class="prof">${profCells(me)}</div><h3>メールアドレス</h3><p>${esc(me.email)}</p><h3>LapBitアカウント</h3><div class="row"><button class="btn" id="pw">パスワードを変える</button><button class="btn" id="lo">ログアウト</button></div><div style="margin-top:44px"><button class="btn text sm" id="rm" style="padding-left:0">退会する</button></div>`);
  $('#cn',e).onclick=()=>{dialog(`<h2>名前を変える</h2><p>変えると、次に変えられるのは30日後です。</p><label class="fld"><span>新しいユーザー名</span><input type="text" id="nn" maxlength="12" value="${esc(me.username)}"></label><p class="err" id="ne" role="alert"></p><button class="btn main" id="ng">この名前にする</button><button class="btn text" data-v="">やめる</button>`);$('#ng').onclick=async ev=>{ev.target.disabled=true;try{await net.rename($('#nn').value);modal.close();toast('名前を変えました');refresh('account')}catch(x){const n=$('#ne');if(n)n.textContent=net.msg(x);ev.target.disabled=false}}};
  $('#ci',e).onclick=()=>{cus=null;let v=me.icon;const v0=v;let own=false;dialog(`<h2>アイコンを変える</h2><p>変えると、次に変えられるのは30日後です。</p>${picker(v)}<p class="err" id="ne" role="alert"></p><button class="btn main" id="ng">このアイコンにする</button><button class="btn text" data-v="">やめる</button>`);onPick(modal,i=>{v=i;own=i==='custom'});$('#ng').onclick=async ev=>{if(v===v0&&!own)return $('#ne').textContent='今と同じアイコンです';ev.target.disabled=true;try{const img=own?customData():'';if(own&&!img)throw {jp:'画像を読み込めませんでした。別の画像でお試しください'};await net.setIcon(v,img);if(own)keepIcon(me.uid,me.iconAt?.toMillis?.()||1,img);modal.close();toast('アイコンを変えました');refresh('account')}catch(x){const n=$('#ne');if(n)n.textContent=net.msg(x);ev.target.disabled=false}}};
  $('#lo',e).onclick=async()=>{await net.logout();go('welcome',null,true)};$('#pw',e).onclick=async()=>{try{await net.resetPw(me.email);toast('再設定のメールを送りました')}catch(x){toast(net.msg(x))}};
  $('#rm',e).onclick=()=>{dialog('<h2>LapBitアカウントを退会しますか</h2><p>ユーザー名、レート、フレンド、設定がすべて消えます。元には戻せません。</p><label class="fld"><span>パスワード</span><input type="password" id="dp" autocomplete="current-password"></label><p class="err" id="de"></p><button class="btn main" id="dg">退会する</button><button class="btn text" data-v="">やめる</button>');$('#dg').onclick=async()=>{try{await net.removeAccount($('#dp').value);modal.close();toast('退会しました');go('welcome',null,true)}catch(x){$('#de').textContent=net.msg(x)}}};return e};
// ---- 対局画面
let worker=null,wid=0;function cpuThink(d){return new Promise((res,rej)=>{worker??=new Worker('worker.js',{type:'module'});const id=++wid;worker.onmessage=e=>{if(e.data.id===id)e.data.error?rej(e.data.error):res(e.data)};worker.onerror=()=>rej('worker');worker.postMessage({...d,id})})}
const stopThink=()=>{wid++;worker?.terminate();worker=null};
const REASON={mate:'詰み',resign:'投了',time:'時間切れ',sennichite:'千日手',perpetual:'連続王手の千日手',declare:'入玉宣言',long:'500手',illegal:'反則'};
V.game=a=>{const e=document.createElement('div');view=new Play(e,a);return e};
function openOnline(id){if(net){net.setActive(id);LS.set('active',id)}go('game',{mode:'online',id})}
const HORD=[6,5,7,4,3,2,1];
class Play{
  constructor(el,a){
    this.el=el;this.a=a;this.mode=a.mode;this.g=Game.from(a.handicap||'none',a.moves||[]);this.side=a.side||0;this.over=a.mode==='review';this.cur=null;this.busy=false;this.sel=null;this.els=new Map();this.flip=this.side===1;this.uids=a.mode==='cpu'&&me?(this.side?[null,me.uid]:[me.uid,null]):null;this.names=a.names||(a.mode==='cpu'?(this.side?['CPU レベル'+(a.level+1),me?.username||'あなた']:[me?.username||'あなた','CPU レベル'+(a.level+1)]):['先手','後手']);
    el.className=`scr game s${S.pieceStyle}${S.simple?' simple':''}`;
    const btn=(i,t)=>`<button class="btn sm" id="${i}">${t}</button>`;
    el.innerHTML=`<div class="pl opp"><div class="who"></div><div class="stand"></div></div><div class="bd ${S.boardTheme}"><div class="cos"></div><div class="grid"></div></div><div class="pl mine"><div class="who"></div><div class="stand"></div></div><div class="info"><div class="kifu"></div></div><div class="ctl">${this.mode==='review'?btn('rf','最初')+btn('rp','一手戻る')+btn('rn','一手進む')+btn('re','最後')+btn('mn','メニュー'):(this.mode==='online'?'':btn('ud','待った'))+(this.mode==='cpu'?btn('ht','ヒント'):'')+btn('rs','投了')+btn('mn','メニュー')}${btn('vw',this.look())}</div>`;
    this.bd=$('.bd',el);this.grid=$('.grid',el);
    this.key=e=>{if(!modal.hidden)return;if(this.mode==='review'){if(e.key==='ArrowLeft')this.jump(this.ply-1);if(e.key==='ArrowRight')this.jump(this.ply+1)}if(e.key==='Escape')this.unsel()};addEventListener('keydown',this.key);
    this.down=this.onDown.bind(this);el.addEventListener('pointerdown',this.down);
    el.addEventListener('click',e=>{const b=e.target.closest('button[id]');if(!b||!el.contains(b))return;play('tap');({ud:()=>this.undo(),ht:()=>this.hint(),rs:()=>this.resign(),mn:()=>this.menu(),vw:()=>this.toggleLook(),rf:()=>this.jump(0),rp:()=>this.jump(this.ply-1),rn:()=>this.jump(this.ply+1),re:()=>this.jump(this.full.length)})[b.id]?.()});
    if(this.mode==='review'){this.full=a.moves.filter(m=>m!=='win');this.ply=this.full.length;$('.kifu',el).addEventListener('click',e=>{const b=e.target.closest('button');if(b)this.jump(+b.dataset.n)});this.allNames=this.g.names.slice()}
    if(this.mode==='online'){this.g=new Game();this.online();this.tick=setInterval(()=>this.clock(),250)}
    this.build();
    if(this.mode==='cpu'||this.mode==='local'){setTimeout(()=>{if(!a.resume)startSnd();if(!a.moves.length)this.msg('対局開始')},60);setTimeout(()=>this.next(),a.resume?200:900)}
  }
  destroy(){removeEventListener('keydown',this.key);clearInterval(this.tick);this.un?.();if(this.mode==='cpu')stopThink();this.dead=true}
  // 描画
  look(){return S.simple?'立体表示':'簡略表示'}
  toggleLook(){if(this.busy)return;setS('simple',!S.simple);this.el.classList.toggle('simple',S.simple);$('#vw',this.el).textContent=this.look();this.sel=null;this.build()}
  xy(s){return this.flip?[8-s%9,8-(s/9|0)]:[s%9,s/9|0]}
  tf(s){const [x,y]=this.xy(s);return `translate(calc(var(--c)*${x}),calc(var(--c)*${(y*1.1).toFixed(2)}))`}
  opp(p){return (p<0)!==this.flip}
  build(){
    this.grid.innerHTML='';this.els.clear();this.sqs=[];
    for(let i=0;i<81;i++){const d=document.createElement('div');d.className='sq';d.style.transform=this.tf(i);this.grid.append(d);this.sqs[i]=d}
    this.g.pos.b.forEach((p,s)=>{if(p)this.mkPc(s,p)});
    const c=$('.cos',this.el);c.innerHTML='';if(S.showCoords)for(let i=0;i<9;i++){const f=this.flip?i+1:9-i,r='一二三四五六七八九'[this.flip?8-i:i];c.insertAdjacentHTML('beforeend',`<div class="co" style="left:calc(var(--c)*${.35+i});top:calc(var(--c)*.09);width:var(--c)">${f}</div><div class="co" style="left:calc(var(--c)*9.35);top:calc(var(--c)*${(.36+i*1.1+.44).toFixed(2)});width:calc(var(--c)*.35)">${r}</div>`)}
    this.paint()
  }
  mkPc(s,p){const d=document.createElement('div');d.className='pc';d.style.cssText=pcStyle(Math.abs(p),this.opp(p));d.style.transform=this.tf(s);this.grid.append(d);this.els.set(s,d);return d}
  paint(){
    const g=this.g,p=g.pos,last=g.moves.at(-1);
    this.sqs.forEach((d,i)=>{d.className='sq'});
    if(last!==undefined&&S.showLastMove){this.sqs[mTo(last)].classList.add('last');if(mFrom(last)<81)this.sqs[mFrom(last)].classList.add('last')}
    if(S.showCheck&&p.inCheck())this.sqs[p.k[p.t]].classList.add('chk');
    if(this.sel){if(this.sel.from<81)this.sqs[this.sel.from].classList.add('sel');if(S.showLegalMoves)for(const m of this.sel.ms){const c=this.sqs[mTo(m)].classList;c.add('can');if(p.b[mTo(m)])c.add('cap')}}
    if(this.hintM){for(const s of[mFrom(this.hintM),mTo(this.hintM)])if(s<81)this.sqs[s].classList.add('hint')}
    ['.opp','.mine'].forEach((q,i)=>{const sd=(i===1)!==this.flip?0:1,el=$(q,this.el);el.classList.toggle('turn',p.t===sd&&!this.over);
      $('.who',el).innerHTML=`${this.uids?.[sd]?avU(this.uids[sd],'gv'):''}<b>${esc(this.names[sd])}</b><small>${this.mode==='local'?'':sd?'△後手':'▲先手'}${this.a.ratings&&this.a.rated?'　'+this.a.ratings[sd]:''}</small>${this.mode==='online'?`<div class="clk" data-sd="${sd}"></div>`:''}`;
      $('.stand',el).innerHTML=HORD.filter(t=>p.h[sd][t]).map(t=>`<button class="hp ${this.sel?.from===81+t&&p.t===sd?'sel':''} ${this.hintM&&mFrom(this.hintM)===81+t&&p.t===sd?'sel':''}" data-h="${t}" data-sd="${sd}" aria-label="持ち駒"><div class="pc" style="${pcStyle(t,i===0)}"></div>${p.h[sd][t]>1?`<i>${p.h[sd][t]}</i>`:''}</button>`).join('')});
    const ks=$('.kifu',this.el),nm=this.allNames||g.names,n=this.mode==='review'?this.ply:nm.length;
    ks.innerHTML=(this.mode==='review'?`<button data-n="0" class="${n===0?'on':''}"><span>0</span>開始局面</button>`:'')+nm.map((x,i)=>`<button data-n="${i+1}" ${this.mode==='review'?'':'disabled'} class="${i+1===n?'on':''}"><span>${i+1}</span>${x}</button>`).join('');const on=$('.on',ks);if(on)ks.scrollTop=on.offsetTop-ks.clientHeight/2;
    this.clock();
  }
  msg(t){const d=document.createElement('div');d.className='msg';d.textContent=t;this.bd.append(d);setTimeout(()=>d.remove(),1150)}
  // 操作
  myTurn(){if(this.over||this.busy)return false;const t=this.g.pos.t;return this.mode==='local'||(this.mode==='cpu'||this.mode==='online'&&this.data?.status==='playing'&&!this.sent)&&t===this.side}
  sqAt(x,y){const r=this.grid.getBoundingClientRect(),c=Math.floor((x-r.left)/r.width*9),w=Math.floor((y-r.top)/r.height*9);if(c<0||c>8||w<0||w>8)return -1;return this.flip?(8-w)*9+8-c:w*9+c}
  unsel(){this.sel=null;$$('.promo,.shade',this.el).forEach(e=>e.remove());this.paint()}
  pick(from){const ms=this.legal().filter(m=>mFrom(m)===from);this.sel={from,ms};this.hintM=null;this.paint()}
  legal(){const k=this.g.moves.length;if(this.lk!==k||this.lg!==this.g){this.lk=k;this.lg=this.g;this.lm=this.g.pos.legal()}return this.lm}
  onDown(e){
    if(e.target.closest('.promo')||e.target.closest('.ctl')||e.target.closest('.info')||e.button)return;if(!this.myTurn())return;
    const hb=e.target.closest('.hp'),p=this.g.pos,s=hb?-1:this.sqAt(e.clientX,e.clientY);
    if(hb){if(+hb.dataset.sd!==p.t)return;const f=81+ +hb.dataset.h;if(this.sel?.from===f)return this.unsel();this.pick(f);return this.drag(e,f)}
    if(s<0)return this.sel&&this.unsel();
    const own=p.b[s]&&(p.b[s]<0?1:0)===p.t;
    if(this.sel&&!own){return this.target(s)}
    if(own){if(this.sel?.from===s)return this.unsel();this.pick(s);this.drag(e,s)}
  }
  drag(e,from){
    const x0=e.clientX,y0=e.clientY;let d=null,base;const cs=this.grid.getBoundingClientRect(),cw=cs.width/9;
    const mv=v=>{if(!d&&Math.hypot(v.clientX-x0,v.clientY-y0)<7)return;if(!d){d=from<81?this.els.get(from):this.mkPc(40,this.g.pos.t?-(from-81):from-81);d.classList.add('drag')}
      d.style.transform=`translate(${v.clientX-cs.left-cw/2}px,${v.clientY-cs.top-cw*.55}px)`};
    const up=v=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(!d)return;d.classList.remove('drag');const s=v.type==='pointerup'?this.sqAt(v.clientX,v.clientY):-1;if(from>=81){d.remove();if(this.els.get(40)===d){this.els.delete(40);if(this.g.pos.b[40])this.build()}}else d.style.transform=this.tf(from);if(this.dead)return;if(s>=0&&s!==from&&this.sel)this.target(s,true)};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)
  }
  async target(s,fast){
    const c=this.sel.ms.filter(m=>mTo(m)===s);if(!c.length)return this.unsel();let m=c[0];
    if(c.length>1){const pr=await this.promo(s);if(pr===null)return this.unsel();m=c.find(x=>mPro(x)===pr)}
    else if(S.confirmMove){const pr=await this.confirm(s,m);if(!pr)return this.unsel()}
    if(this.dead||!this.myTurn())return;this.play(m,fast)
  }
  pop(s,html){return new Promise(res=>{this.busy=true;const [x,y]=this.xy(s),sh=document.createElement('div');sh.className='shade';const d=document.createElement('div');d.className='promo';d.innerHTML=html;d.style.left=`calc(var(--c)*${Math.min(7.6,Math.max(2.1,x+.85))})`;d.style.top=`calc(var(--c)*${(Math.min(8.9,Math.max(1.5,y*1.1+.9))).toFixed(2)})`;const end=v=>{sh.remove();d.remove();this.busy=false;res(v)};sh.onclick=()=>end(null);d.onclick=e=>{const b=e.target.closest('button');if(b)end(+b.dataset.p)};this.bd.append(sh,d);$('button',d).focus({preventScroll:true})})}
  promo(s){const pt=Math.abs(this.g.pos.b[this.sel.from]),o=this.opp(this.g.pos.b[this.sel.from]);return this.pop(s,`<button data-p="1"><div class="pc" style="${pcStyle(pt+8,o)}"></div>成る</button><button data-p="0"><div class="pc" style="${pcStyle(pt,o)}"></div>成らない</button>`)}
  confirm(s,m){return this.pop(s,`<button data-p="1" style="padding:12px 6px">指す</button><button data-p="0" style="padding:12px 6px">やめる</button>`)}
  // 着手
  play(m,fast){
    this.sel=null;this.hintM=null;this.apply(m,fast);
    if(this.mode==='online')return this.send(toUsi(m));
    this.save();this.next()
  }
  apply(m,fast){
    const p=this.g.pos,f=mFrom(m),t=mTo(m),sd=p.t,cap=p.b[t];let d;
    const oldEl=this.els.get(t);
    if(f>=81){d=this.mkPc(t,sd?-(f-81):f-81);const st=$((sd===0)!==this.flip?'.mine .stand':'.opp .stand',this.el).getBoundingClientRect(),gr=this.grid.getBoundingClientRect();if(!fast){d.style.transform=`translate(${st.left+st.width/2-gr.left-gr.width/18}px,${st.top+st.height/2-gr.top-gr.height/18}px)`;d.getBoundingClientRect()}}
    else{d=this.els.get(f);this.els.delete(f);this.els.set(t,d)}
    this.g.push(m);
    if(!fast){d.classList.add('mv');setTimeout(()=>d.classList.remove('mv'),220)}
    d.style.transform=this.tf(t);
    const q=p.b[t];setTimeout(()=>{oldEl?.remove();d.style.backgroundPosition=pcStyle(Math.abs(q),this.opp(q)).slice(20);play('koma'+(1+Math.random()*3|0),cap?1:.85);if(p.inCheck()&&!this.over&&S.showCheck)setTimeout(()=>{play('ote',.8);if(!this.over&&!this.dead)this.msg('王手')},130)},fast?0:150);
    this.grid.append(d);this.paint();
  }
  save(){if(this.mode==='online'||this.mode==='review')return;if(this.over||!this.g.moves.length)LS.del('save');else LS.set('save',{mode:this.mode,level:this.a.level,handicap:this.g.handicap,side:this.side,moves:this.g.usi()})}
  async next(){
    if(this.dead||this.over)return;const r=this.g.result();if(r)return this.end(r.winner,r.reason);
    if(this.mode==='local'&&S.autoFlip){const f=this.g.pos.t===1;if(f!==this.flip){this.busy=true;setTimeout(()=>{if(this.dead)return;this.flip=f;this.busy=false;this.build()},430)}}
    if(this.mode==='cpu'&&this.g.pos.t!==this.side){
      const n=this.g.moves.length,t0=Date.now();
      if(n>40&&this.g.canDeclare())return this.end(1-this.side,'declare');
      try{const r=await cpuThink({handicap:this.g.handicap,moves:this.g.usi(),level:this.a.level});const w=Math.max(0,550-(Date.now()-t0));await new Promise(x=>setTimeout(x,w));if(this.dead||this.over||this.g.moves.length!==n)return;
        if(r.score<-3200&&this.a.level>=3&&n>30)return this.end(this.side,'resign');this.sel=null;this.apply(fromUsi(r.move));this.save();this.next()}catch(e){if(!this.dead)toast('CPUが考えられませんでした。待ったを押すとやり直せます')}
    }
  }
  undo(){if(this.over||!this.g.moves.length||this.busy)return;if(this.mode==='cpu'){stopThink();this.g.pop();if(this.g.pos.t!==this.side&&this.g.moves.length)this.g.pop()}else this.g.pop();this.sel=this.hintM=null;if(this.mode==='local'&&S.autoFlip)this.flip=this.g.pos.t===1;this.build();this.save();if(this.mode==='cpu'&&this.g.pos.t!==this.side)this.next()}
  async hint(){if(!this.myTurn()||this.thinking)return;this.thinking=true;const n=this.g.moves.length,b=$('#ht',this.el);b.disabled=true;b.textContent='考え中';try{const r=await cpuThink({handicap:this.g.handicap,moves:this.g.usi(),level:6});if(!this.dead&&this.g.moves.length===n){this.sel=null;this.hintM=fromUsi(r.move);this.paint()}}catch{}this.thinking=false;b.disabled=false;b.textContent='ヒント'}
  async resign(){if(this.over)return;if(this.mode==='online'&&this.data?.status!=='playing')return;const sd=this.mode==='local'?this.g.pos.t:this.side;if(!await ask('投了しますか',this.mode==='local'?`${sd?'後手':'先手'}の負けになります。`:'この対局は負けになります。','投了する','続ける'))return;if(this.over||this.dead)return;if(this.mode==='online')return this.fin(1-this.side,'resign');if(this.mode==='cpu')stopThink();this.end(1-sd,'resign')}
  async menu(){
    const dec=!this.over&&this.myTurn()&&this.g.canDeclare();
    const v=await dialog(`<h2>メニュー</h2>${dec?'<button class="btn main" data-v="dec">入玉を宣言する</button>':''}<button class="btn" data-v="flip">盤の向きを変える</button><button class="btn" data-v="kifu">棋譜をコピー</button><button class="btn" data-v="rule">遊び方を見る</button>${this.mode==='online'&&!this.over?'':'<button class="btn" data-v="home">ホームに戻る</button>'}<button class="btn text" data-v="">閉じる</button>${this.mode==='cpu'||this.mode==='local'?'<p class="note" style="margin:12px 0 0;text-align:center">途中でやめても「続きから」再開できます</p>':''}`);
    if(v==='rule')return void dialog(`<h2>遊び方</h2>${helpHtml(HELP)}<button class="btn" data-v="" style="position:sticky;bottom:0">閉じる</button>`,{cls:'hd2'});if(v==='flip'){this.flip=!this.flip;this.sel=null;this.build()}else if(v==='kifu')this.copy();else if(v==='home')go('home');else if(v==='dec'){if(this.mode==='online')this.send('win');else this.end(this.g.pos.t,'declare')}
  }
  copy(){const g=this.full?Game.from(this.a.handicap||'none',this.full):this.g,t=`# 次の一手\n手合割：${HANDICAP[g.handicap].replace('平手','平手　　')}\n先手：${this.names[0]}\n後手：${this.names[1]}\n手数----指手---------\n`+g.names.map((n,i)=>{const m=g.moves[i],f=mFrom(m);return `${String(i+1).padStart(4)} ${n.slice(1).replace(/[右左直上引寄]/g,'').replace('同　','同　')}${f<81?`(${9-f%9}${(f/9|0)+1})`:n.includes('打')?'':'打'}`.replace('不成','')}).join('\n')+'\n';navigator.clipboard?.writeText(t).then(()=>toast('棋譜をコピーしました'),()=>toast('コピーできませんでした'))}
  end(w,reason,extra){
    if(this.over)return;this.over=true;this.busy=false;this.sel=null;this.save();this.paint();
    const lo=this.mode==='local',t=w<0?'引き分け':lo?(w?'後手の勝ち':'先手の勝ち'):w===this.side?'勝ち':'負け';this.msg(reason==='mate'?'詰み':REASON[reason]||'終局');setTimeout(()=>play('ote',.9),500);
    setTimeout(async()=>{if(this.dead)return;const v=await dialog(`<p style="margin:0;color:var(--sub)">${this.g.moves.length}手　${REASON[reason]||''}</p><h2${lo?' style="font-size:44px"':''}>${t}</h2>${extra?.()||''}<div id="rx"></div>${this.mode==='online'?'<button class="btn main" data-v="home">ホームに戻る</button>':'<button class="btn main" data-v="again">もう一局</button>'}<button class="btn" data-v="rev">棋譜を見る</button>${this.mode==='online'?'':'<button class="btn text" data-v="home">ホームに戻る</button>'}`,{cls:'res',force:true});if(this.dead)return;
      if(v==='again')go('game',{...this.a,resume:false,moves:[],side:this.a.side},true);else if(v==='rev')go('game',{mode:'review',handicap:this.g.handicap,moves:this.g.usi(),names:this.names,side:this.side},true);else go('home',null,true)},1500)
  }
  jump(n){n=Math.max(0,Math.min(this.full.length,n));if(n===this.ply)return;const fwd=n===this.ply+1;if(fwd){this.ply=n;this.apply(fromUsi(this.full[n-1]))}else{this.g=Game.from(this.a.handicap||'none',this.full.slice(0,n));this.ply=n;this.build();play('koma1',.5)}}
  // オンライン
  online(){this.names=['',''];this.un=net.watchGame(this.a.id,g=>this.sync(g))}
  sync(d){
    if(this.dead)return;if(!d){if(!this.over){toast('対局が見つかりません');net.setActive('');LS.del('active');go('home',null,true)}return}
    const first=!this.data;const prev=this.data;this.data=d;
    if(first){this.uids=d.players;d.players.forEach(fillIcon);this.side=d.players[0]===me.uid?0:1;this.flip=this.side===1;this.names=d.names;this.a.ratings=d.ratings;this.a.rated=d.rated;this.g=Game.from('none',[]);
      for(const u of d.moves)if(u!=='win')this.g.push(fromUsi(u));this.build();if(!d.moves.length){startSnd();this.msg(this.side?'後手です':'先手です')}this.t0=Date.now()}
    else{
      const mv=d.moves.filter(x=>x!=='win'),mine=this.g.usi();
      if(mv.length>mine.length&&mine.every((x,i)=>x===mv[i])){for(const u of mv.slice(mine.length)){const m=fromUsi(u);if(!this.g.pos.legal().includes(m)){this.over=true;this.paint();net.setActive('');LS.del('active');dialog('<h2>対局を続けられません</h2><p>相手から、ルールにない手が送られてきました。</p><button class="btn" data-v="1">ホームに戻る</button>').then(()=>go('home',null,true));return}this.sel=null;this.apply(m)}}
      else if(!this.sent&&!d.pending&&(mv.length!==mine.length||mv.some((x,i)=>x!==mine[i]))){this.g=Game.from('none',mv);this.sel=null;this.build()}
      if(d.moves.length!==prev.moves.length)this.t0=Date.now();
    }
    if(d.status==='done'){net.setActive('');LS.del('active');const before=d.ratings[this.side],df=d.rated&&d.winner>=0?net.delta(d.ratings[d.winner],d.ratings[1-d.winner])*(d.winner===this.side?1:-1):0;
      this.end(d.winner,d.reason,()=>d.rated?`<p class="rt num" style="margin:6px 0 14px">${before} → ${before+df} <span class="${df<0?'dn':'up'}">${df>0?'+':''}${df}</span></p>`:'');if(d.rated&&!this.upd){this.upd=true;net.profile(me.uid).then(p=>Object.assign(me,p)).catch(()=>{})}return}
    if(d.pending)return;this.judge(d);this.clock();
  }
  judge(d){
    if(this.finSent)return;
    if(d.moves.at(-1)==='win'){const sd=1-d.turn;if(sd!==this.side&&this.g.canDeclare(sd))this.fin(sd,'declare');else if(sd!==this.side)toast('入玉宣言の条件を満たしていません');return}
    const r=this.g.result();if(!r)return;
    if(r.winner===1-this.side)this.fin(r.winner,r.reason);
    else if(r.winner<0){const mine=this.side?d.drawW:d.drawB,his=this.side?d.drawB:d.drawW;if(!mine)net.flagDraw(d,this.side).catch(()=>{});else if(his)this.fin(-1,r.reason)}
  }
  async send(u){this.sent=true;for(let i=0;i<4;i++){try{const d=this.data;await net.sendMove(d,u);this.sent=false;return}catch(e){if(this.dead||this.over)return;if(e?.code==='permission-denied'||i===3){this.sent=false;toast('指し手を送れませんでした');this.g=Game.from('none',this.data.moves.filter(x=>x!=='win'));this.build();return}await new Promise(r=>setTimeout(r,1500))}}}
  async fin(w,reason){if(this.finSent)return;this.finSent=true;try{await net.finish(this.a.id,w,reason)}catch(e){setTimeout(()=>{this.finSent=false},4000)}}
  clock(){
    const d=this.data;if(this.mode!=='online'||!d)return;
    $$('.clk',this.el).forEach(c=>{const sd=+c.dataset.sd;if(!d.per){c.textContent='';return}const on=d.turn===sd&&d.status==='playing',l=on?Math.max(0,Math.ceil(d.per-(Date.now()-this.t0)/1000)):d.per;c.textContent=on||!this.over?`${l/60|0}:${String(l%60).padStart(2,'0')}`:'';c.classList.toggle('low',on&&l<=10)});
    if(!d.per||d.status!=='playing'||this.over)return;const el=(Date.now()-this.t0)/1000;
    if(d.turn===this.side){if(el>d.per+1&&!this.sent)this.fin(1-this.side,'time')}else if(el>d.per+7)this.fin(this.side,'time');
  }
}
// ---- 起動
cur=ON?'welcome':'home';history.replaceState({n:cur},'');draw();
const sp=$('#splash');if(sessionStorage.nm_s)sp.remove();else{sessionStorage.nm_s=1;setTimeout(()=>{sp.classList.add('off');setTimeout(()=>sp.remove(),600)},1500)}
initNet();
window.__nm={go,Play,get view(){return view}};
