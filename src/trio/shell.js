import {helpHtml} from './help.js';
const {M,U}=globalThis.GAME,{Game}=M;
import {FB} from './config.js';
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const app=$('#app'),modal=$('#modal');
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(U.key+k))??d}catch{return d}},set(k,v){try{localStorage.setItem(U.key+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem(U.key+k)}catch{}}};
// ---- 設定
const DEF={soundOn:true,soundVolume:80,bgmOn:true,bgmVolume:35,bgmTrack:0,boardTheme:U.themes[0][0],showLegalMoves:true,showLastMove:true,showCoords:true,confirmMove:false,autoFlip:false,showOnline:true,simple:false,...U.defaults};
let S={...DEF,...LS.get('settings',{})};
let saveT;function setS(k,v){S[k]=v;LS.set('settings',S);applyAudio();clearTimeout(saveT);saveT=setTimeout(()=>{if(net&&me)Promise.resolve(net.saveSettings(S)).catch(()=>{})},900)}
// ---- 音
const SND={};let ac,gain;const BGM=[['宵闇','静かなピアノ'],['初雪','ローファイ'],['朝のコーヒー','ローファイ'],['暖炉','アコースティックギター'],['静かな村','ゆったりした環境音楽']];const bgm=new Audio();bgm.loop=true;bgm.preload='none';let bgmNow=-1,unlocked=false;
async function unlock(){if(unlocked)return;unlocked=true;try{ac=new (window.AudioContext||window.webkitAudioContext)();gain=ac.createGain();gain.connect(ac.destination);for(const n of['put1','put2','put3','end','tap'])fetch(`snd/${n}.mp3`).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>SND[n]=b).catch(()=>{})}catch{}applyAudio()}
addEventListener('pointerdown',unlock,{capture:true});addEventListener('keydown',unlock,{capture:true});
function play(n,v=1){if(!S.soundOn||!SND[n])return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=SND[n];g.gain.value=v;s.connect(g);g.connect(gain);s.start()}
const startSnd=()=>{play('put1',.8);setTimeout(()=>play('put3',1),260)};
function applyAudio(){if(!unlocked)return;if(gain)gain.gain.value=S.soundVolume/100;bgm.volume=S.bgmVolume/100;if(S.bgmOn&&S.bgmVolume>0&&!document.hidden){if(bgmNow!==S.bgmTrack){bgmNow=S.bgmTrack;bgm.src=`snd/m${bgmNow+1}.mp3`}bgm.play().catch(()=>{})}else bgm.pause()}
document.addEventListener('visibilitychange',()=>{applyAudio();if(ac)document.hidden?ac.suspend():ac.resume()});
// ---- 小物
let toastT;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2600)}
function dialog(html,on={}){return new Promise(res=>{modal.innerHTML=`<div class="dlg ${on.cls||''}" role="dialog" aria-modal="true">${html}</div>`;modal.hidden=false;const done=v=>{modal.hidden=true;modal.innerHTML='';res(v)};modal.onclick=e=>{const b=e.target.closest('[data-v]');if(b){play('tap');done(b.dataset.v)}else if(e.target===modal&&!on.force)done(null)};modal.close=done;(modal.querySelector('.btn.main')||modal.querySelector('.btn'))?.focus({preventScroll:true})})}
const ask=(t,p,yes,no='やめる')=>dialog(`<h2>${t}</h2><p>${p}</p><button class="btn main" data-v="1">${yes}</button><button class="btn text" data-v="">${no}</button>`).then(v=>!!v);
const BACK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4l-8 8 8 8"/></svg>';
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
  const st=netState,e=h(`<div class="top"><div class="logo"><h1>${U.title}</h1></div></div><div class="gate">${st==='loading'?'<p class="wait">接続しています</p>':st==='error'?'<h2>通信できませんでした</h2><p>電波のよいところで、もう一度お試しください。</p><button class="btn main wide" id="re">もう一度つなぐ</button>':APP?'<h2>LapBitアカウントでログイン</h2><p>ホーム画面のアプリでは、初めの1回だけログインが必要です。LINEやSafariで登録したときのメールアドレスとパスワードを入れてください。</p><button class="btn main wide" id="in">ログインする</button><button class="btn wide" id="up">LapBitアカウントを新しく作る</button>':'<h2>LapBitアカウントを作成</h2><p>名前とアイコンを決めると、すぐに遊べます。LapBitアカウントは対応作品で共通です。ほかの作品で作った方は、同じメールアドレスでログインできます。</p><button class="btn main wide" id="up">LapBitアカウントを作る</button><button class="btn wide" id="in">持っている方はログイン</button>'+(LINE?`<p class="note" style="margin-top:14px">LINEの中で開いています。ホーム画面に追加して遊ぶ方は、先に<a href="${location.origin}/?openExternalBrowser=1" style="color:var(--wood);text-decoration:underline">いつものブラウザで開く</a>のがおすすめです。</p>`:'')}</div>`,'home');
  $('#re',e)?.addEventListener('click',()=>location.reload());$('#up',e)?.addEventListener('click',()=>{play('tap');lgTab='up';go('login')});$('#in',e)?.addEventListener('click',()=>{play('tap');lgTab='in';go('login')});return e};
V.home=()=>{
  const sv=LS.get('save',null),pend=friends.filter(f=>f.status==='pending'&&!f.mine).length+invites.length;
  const chip=me?`<button class="chip" data-go="account">${avP(me)}<div><b>${esc(me.username)}</b><span class="num">${grade(me.rating)}　レート ${me.rating}</span></div></button>`:`<button class="chip" id="lg"><b>${netState==='loading'?'接続中':'LapBitアカウント'}</b></button>`;
  const e=h(`${HUB}<div class="top"><div class="logo"><h1>${U.title}</h1></div>${chip}</div>
  <nav class="menu">${sv?`<button class="resume" id="rs"><b>続きから</b><span class="num">${sv.mode==='cpu'?'CPU レベル'+(sv.level+1):'二人対戦'}　${sv.moves.length}手目</span></button>`:''}
  <button data-go="cpu"><b>CPU対戦</b><span>6段階の強さ</span></button><button data-go="local"><b>二人対戦</b><span>1台で向かい合って</span></button><button data-n="online"><b>オンライン対戦</b><span>レートをかけて</span></button><button data-n="friends"><b>フレンド${pend?`<i class="badge" style="font-style:normal">${pend}</i>`:''}</b><span>友達と対局</span></button><button data-n="ranking"><b>ランキング</b><span>全国の順位</span></button><button data-go="help"><b>遊び方</b><span>ルールの説明</span></button><button data-go="settings"><b>設定</b><span>${U.setLabel}</span></button></nav>`,'home');
  e.addEventListener('click',ev=>{const b=ev.target.closest('[data-n]');if(b){play('tap');if(b.dataset.n==='ranking'?ON&&net:!needLogin())go(b.dataset.n);else if(b.dataset.n==='ranking')needLogin()}});
  $('#lg',e)?.addEventListener('click',()=>{play('tap');needLogin()});
  $('#rs',e)?.addEventListener('click',()=>{play('tap');go('game',{...sv,resume:true})});
  return e};
const setup={level:1,side:'b',opt:U.opts?.[0][0]??'',...LS.get('setup',{})};
const optSeg=(k,v)=>U.opts?`<h3>${U.optTitle}</h3>${seg(k,U.opts,v)}`:'';
V.cpu=()=>{const e=page('CPU対戦',`<h3>強さ</h3>${seg('level',U.levels.map((d,i)=>[i,'レベル'+(i+1),d]),setup.level)}${optSeg('opt',setup.opt)}<h3>手番</h3>${seg('side',[['b',`先手(${U.sides[0]})`],['w',`後手(${U.sides[1]})`],['r','おまかせ']],setup.side)}<div style="margin-top:28px"><button class="btn main wide" id="st">対局を始める</button></div>`);
  onSeg(e,(k,v)=>{setup[k]=k==='level'?+v:v;LS.set('setup',setup)});
  $('#st',e).onclick=()=>go('game',{mode:'cpu',level:setup.level,opt:setup.opt,side:setup.side==='r'?(Math.random()<.5?0:1):setup.side==='w'?1:0,moves:[]});return e};
let lopt=U.opts?.[0][0]??'';V.local=()=>{const e=page('二人対戦',`<p class="note">1台の端末を二人で使います。</p>${optSeg('h',lopt)}${U.flip?`<h3>盤の向き</h3><div class="set" style="border:0;padding-top:0"><div>一手ごとに盤を回す<small>オフのときは、向きを変えません</small></div><input type="checkbox" class="sw" id="af" ${S.autoFlip?'checked':''}></div>`:''}<div style="margin-top:24px"><button class="btn main wide" id="st">対局を始める</button></div><h3>離れた友達と遊ぶとき</h3><button class="btn wide" id="fr">フレンドと対局する</button>`);
  onSeg(e,(k,v)=>lopt=v);const af=$('#af',e);if(af)af.onchange=ev=>setS('autoFlip',ev.target.checked);$('#fr',e).onclick=()=>{if(!needLogin())go('friends')};$('#st',e).onclick=()=>go('game',{mode:'local',opt:lopt,side:0,moves:[]});return e};
V.online=()=>{const e=page('オンライン対戦',`<div class="prof">${profCells(me)}</div><p class="note" style="margin:14px 0 22px">レートの近い相手と、1手60秒で対局します。${U.ratedNote||''}時間が切れると負けになります。勝つとレートが上がり、ランキングに反映されます。</p><button class="btn main wide" id="s">相手を探す</button>`);$('#s',e).onclick=()=>go('seek');return e};
const profCells=p=>`<div><b class="num">${p.rating}</b><small>レート</small></div><div><b>${grade(p.rating)}</b><small>段級位</small></div><div><b class="num">${p.wins}勝${p.losses}敗</b><small>${p.draws?`引き分け ${p.draws}`:'戦績'}</small></div><div><b class="num">${p.peak}</b><small>最高レート</small></div>`;
V.seek=()=>{const e=page('相手を探しています',`<div class="seek"><div class="spin">${U.spin}</div><p id="tm" class="num">0秒</p><p class="note" style="margin:8px 0 26px">見つかると、自動で対局が始まります。</p><button class="btn" data-go="x" id="c">やめる</button></div>`);$('#c',e).classList.add('back');$('#c',e).style.width='auto';
  const t0=Date.now(),iv=setInterval(()=>{const m=$('#tm');if(!m)return clearInterval(iv);const s=(Date.now()-t0)/1000|0;m.textContent=s<60?s+'秒':`${s/60|0}分${s%60}秒`},500);
  net.startSeek(id=>{cur='online';openOnline(id)},er=>{toast(net.msg(er))});return e};
V.friends=()=>{
  if(!me){setTimeout(()=>go('home',null,true));return h('')}
  const req=friends.filter(f=>f.status==='pending'&&!f.mine),wait=friends.filter(f=>f.status==='pending'&&f.mine),ok=friends.filter(f=>f.status==='accepted');
  const e=page('フレンド',`<form class="find" id="ff"><input type="search" id="q" placeholder="ユーザー名で探す" autocomplete="off" aria-label="ユーザー名"><button class="btn">探す</button></form><div id="fr"></div>
  ${invites.length?`<h3>対局の申し込み</h3><div class="list">${invites.map(g=>`<div>${avU(g.host)}<div class="g"><b>${esc(g.names[g.players.indexOf(g.host)])}</b><small>${g.opt&&U.opts?U.opts.find(o=>o[0]===g.opt)?.[1]+'　':''}${perName(g.per)}　あなたは${U.sides[g.players[0]===me.uid?0:1]}</small></div><button class="btn sm main" data-ia="${g.id}">受ける</button><button class="btn sm" data-id="${g.id}">断る</button></div>`).join('')}</div>`:''}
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
let inv={per:60,side:'rand',opt:U.opts?.[0][0]??''};
V.invite=uid=>{if(!uid){setTimeout(back);return h('')}const e=page('対局を申し込む',`<p>相手　<b>${esc(names[uid]||'')}</b></p>${optSeg('opt',inv.opt)}<h3>持ち時間</h3>${seg('per',[[30,'1手30秒'],[60,'1手1分'],[180,'1手3分'],[0,'制限なし']],inv.per)}<h3>あなたの手番</h3>${seg('side',[['rand','おまかせ'],['b',`先手(${U.sides[0]})`],['w',`後手(${U.sides[1]})`]],inv.side)}<p class="note" style="margin:10px 0 24px">フレンド対局ではレートは変わりません。</p><button class="btn main wide" id="s">申し込む</button>`);
  onSeg(e,(k,v)=>inv[k]=k==='per'?+v:v);$('#s',e).onclick=async ev=>{ev.target.disabled=true;try{const id=await net.invite(uid,inv.per,inv.side,inv.opt);let ok=false;const un=net.watchGame(id,g=>{if(!g){un2();modal.hidden||modal.close('gone');if(!ok)toast('申し込みは断られました');}else if(g.status==='playing'){ok=true;un2();modal.close('go');openOnline(id)}});const un2=()=>setTimeout(()=>un(),0);
    const r=await dialog(`<h2>返事を待っています</h2><p>${esc(names[uid]||'相手')}さんが受けると、対局が始まります。</p><button class="btn" data-v="c">申し込みを取り消す</button>`,{force:true});if(r==='c'){ok=true;un2();await net.dropInvite(id).catch(()=>{})}ev.target.disabled=false}catch(x){ev.target.disabled=false;toast(net.msg(x))}};return e};
let rkTab='rating';V.ranking=()=>{const e=page('ランキング',`<div class="tabs" role="tablist"><button role="tab" data-t="rating" aria-selected="${rkTab==='rating'}">レート</button><button role="tab" data-t="wins" aria-selected="${rkTab==='wins'}">勝利数</button>${me?`<button role="tab" data-t="fr" aria-selected="${rkTab==='fr'}">フレンド</button>`:''}</div><div id="rl"><p class="empty">読み込んでいます</p></div>`);
  $$('[data-t]',e).forEach(b=>b.onclick=()=>{rkTab=b.dataset.t;play('tap');draw()});const tab=rkTab==='fr'&&!me?'rating':rkTab;
  (async()=>{let list,rank=0;if(tab==='fr'){list=await Promise.all([me.uid,...friends.filter(f=>f.status==='accepted').map(f=>f.uid)].map(net.profile));list.sort((a,b)=>b.rating-a.rating)}else({list,rank}=await net.ranking(tab));
    const row=(p,i)=>`<div class="${me&&p.uid===me.uid?'me':''}"><div class="rk num ${i<3?'t':''}">${i+1}</div>${avP(p)}<div class="g"><b>${esc(p.username)}</b><small class="num">${grade(p.rating)}　${p.wins}勝${p.losses}敗${p.draws?p.draws+'分':''}</small></div><div class="rate num">${tab==='wins'?p.wins+'勝':p.rating}</div></div>`;
    let r=0,html=list.map((p,i)=>{if(i&&(tab==='wins'?p.wins!==list[i-1].wins:p.rating!==list[i-1].rating))r=i;return row(p,r)}).join('');if(rank&&!list.some(p=>p.uid===me.uid))html+=`<div class="note" style="min-height:36px">あなたの順位</div>`+row(me,rank-1);
    const el=$('#rl',e);el.innerHTML=html?`<div class="list">${html}</div>`:'<p class="empty">まだ誰も登録していません。最初のひとりになりましょう。</p>'})().catch(x=>{$('#rl',e).innerHTML=`<p class="empty">${net.msg(x)}</p>`});return e};
V.settings=()=>{const sw=(k,t,s='')=>`<label class="set"><div>${t}${s?`<small>${s}</small>`:''}</div><input type="checkbox" class="sw" data-s="${k}" ${S[k]?'checked':''}></label>`,rg=(k,t)=>`<label class="set"><div>${t}</div><input type="range" min="0" max="100" step="5" data-s="${k}" value="${S[k]}"></label>`;
  const e=page('設定',`<h3>音</h3>${sw('soundOn','効果音')}${rg('soundVolume','効果音の大きさ')}${sw('bgmOn','BGM')}${rg('bgmVolume','BGMの大きさ')}<h3>曲</h3>${seg('bgmTrack',BGM.map((b,i)=>[i,...b]),S.bgmTrack)}
  <h3>盤の色</h3>${seg('boardTheme',U.themes,S.boardTheme)}
  <h3>表示</h3>${sw('simple','簡略表示','平らな絵で見やすくします')}${U.legalLabel?sw('showLegalMoves',U.legalLabel):''}${sw('showLastMove','直前の手に印をつける')}${sw('showCoords','盤のまわりに記号と数字を出す')}<h3>操作</h3>${sw('confirmMove',U.verb+'前に確認する','押しまちがいを防げます')}${U.flip?sw('autoFlip','二人対戦で一手ごとに盤を回す'):''}
  ${me?`<h3>オンライン</h3>${sw('showOnline','オンライン中であることをフレンドに見せる')}<p class="note" style="margin-top:12px">設定は ${esc(me.username)} さんのLapBitアカウントに保存されます。</p>`:''}<div style="margin-top:28px" class="foot"><button data-go="credits">素材とライセンス</button></div>`);
  onSeg(e,(k,v)=>setS(k,k==='boardTheme'?v:+v));e.addEventListener('input',ev=>{const k=ev.target.dataset.s;if(!k)return;setS(k,ev.target.type==='checkbox'?ev.target.checked:+ev.target.value);if(k==='soundVolume')clearTimeout(e._t),e._t=setTimeout(()=>play('put1'),120);if(k==='showOnline'&&S.showOnline)net?.ping()});return e};
V.help=()=>page('遊び方',helpHtml(U.help));
V.credits=()=>page('素材とライセンス',`<p class="note" style="margin-bottom:18px">すべて商用利用が認められている素材です。</p><div class="list">${[...U.credits,['アイコンの写真と絵','Unsplash(2017年6月以前)/ 葛飾北斎 / ゴッホ','CC0 1.0・パブリックドメイン'],['効果音','Kenney(Impact Sounds / Interface Sounds)','CC0 1.0'],['音楽','Yoiyami / HoliznaCC0 ほか(OpenGameArt)','CC0 1.0'],['題字の書体','Yuji Boku','SIL Open Font License 1.1'],['本文の書体','Zen Kaku Gothic New / Shippori Mincho','SIL Open Font License 1.1'],['会員登録と通信','Firebase JavaScript SDK','Apache License 2.0']].map(a=>`<div><div class="g"><b>${a[0]}</b><small>${a[1]}</small></div><small class="note">${a[2]}</small></div>`).join('')}</div><p class="note" style="margin-top:16px"><a href="LICENSES.txt" style="color:var(--wood)">くわしい出典を見る</a></p>`);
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
  $('#rm',e).onclick=()=>{dialog('<h2>LapBitアカウントを退会しますか</h2><p>LapBitアカウントを使っている全作品から、まとめて退会になります。ユーザー名、レート、フレンド、設定がすべて消え、元には戻せません。</p><label class="fld"><span>パスワード</span><input type="password" id="dp" autocomplete="current-password"></label><p class="err" id="de"></p><button class="btn main" id="dg">退会する</button><button class="btn text" data-v="">やめる</button>');$('#dg').onclick=async()=>{try{await net.removeAccount($('#dp').value);modal.close();toast('退会しました');go('welcome',null,true)}catch(x){$('#de').textContent=net.msg(x)}}};return e};
// ---- 対局画面
let worker=null,wid=0;function cpuThink(d){return new Promise((res,rej)=>{worker??=new Worker('worker.js',{type:'module'});const id=++wid;worker.onmessage=e=>{if(e.data.id===id)e.data.error?rej(e.data.error):res(e.data)};worker.onerror=()=>rej('worker');worker.postMessage({...d,id})})}
const stopThink=()=>{wid++;worker?.terminate();worker=null};
const REASON={count:'終局',mate:'チェックメイト',stale:'ステイルメイト',three:'同じ局面が3回',fifty:'50手ルール',few:'駒不足',loop:'同じ形のくり返し',long:'手数の上限',resign:'投了',time:'時間切れ'};
V.game=a=>{const e=document.createElement('div');view=new Play(e,a);return e};
function openOnline(id){if(net){net.setActive(id);LS.set('active',id)}go('game',{mode:'online',id})}
class Play{
  constructor(el,a){
    this.el=el;this.a=a;this.mode=a.mode;this.opt=a.opt??U.opts?.[0][0]??'';this.g=Game.from(this.opt,a.moves||[]);this.side=a.side||0;this.over=a.mode==='review';this.busy=false;this.sel=null;this.els=new Map();this.flip=!!U.flip&&this.side===1;
    this.uids=a.mode==='cpu'&&me?(this.side?[null,me.uid]:[me.uid,null]):null;this.names=a.names||(a.mode==='cpu'?(this.side?['CPU レベル'+(a.level+1),me?.username||'あなた']:[me?.username||'あなた','CPU レベル'+(a.level+1)]):[...U.sides]);
    el.className='scr game g-'+U.id+(S.simple?' simple':'');
    const btn=(i,t)=>`<button class="btn sm" id="${i}">${t}</button>`;
    el.innerHTML=`<div class="pl opp"><div class="who"></div><div class="tray"></div></div><div class="bd ${S.boardTheme}"><div class="cos"></div><div class="grid"></div></div><div class="pl mine"><div class="who"></div><div class="tray"></div></div><div class="info"><div class="kifu"></div></div><div class="ctl">${this.mode==='review'?btn('rf','最初')+btn('rp','一手戻る')+btn('rn','一手進む')+btn('re','最後')+btn('mn','メニュー'):(U.id==='go'?btn('ps','パス'):'')+(this.mode==='online'?'':btn('ud','待った'))+(this.mode==='cpu'?btn('ht','ヒント'):'')+btn('rs','投了')+btn('mn','メニュー')}${btn('vw',this.look())}</div>`;
    this.bd=$('.bd',el);this.grid=$('.grid',el);
    this.key=e=>{if(!modal.hidden)return;if(this.mode==='review'){if(e.key==='ArrowLeft')this.jump(this.ply-1);if(e.key==='ArrowRight')this.jump(this.ply+1)}if(e.key==='Escape')this.unsel()};addEventListener('keydown',this.key);
    el.addEventListener('pointerdown',e=>this.onDown(e));
    el.addEventListener('click',e=>{const b=e.target.closest('button[id]');if(!b||!el.contains(b))return;play('tap');({ud:()=>this.undo(),ht:()=>this.hint(),rs:()=>this.resign(),mn:()=>this.menu(),vw:()=>this.toggleLook(),ps:()=>this.pass(),rf:()=>this.jump(0),rp:()=>this.jump(this.ply-1),rn:()=>this.jump(this.ply+1),re:()=>this.jump(this.full.length)})[b.id]?.()});
    if(this.mode==='review'){this.full=a.moves;this.ply=this.full.length;$('.kifu',el).addEventListener('click',e=>{const b=e.target.closest('button');if(b)this.jump(+b.dataset.n)});this.allNames=this.g.names().slice()}
    if(this.mode==='online'){this.un=net.watchGame(a.id,g=>this.sync(g));this.tick=setInterval(()=>this.clock(),250);this.names=['','']}
    this.build();
    if(this.mode==='cpu'||this.mode==='local'){setTimeout(()=>{if(!a.resume)startSnd();if(!this.g.moves.length)this.msg('対局開始')},60);setTimeout(()=>this.next(),a.resume?200:900)}
  }
  destroy(){removeEventListener('keydown',this.key);clearInterval(this.tick);this.un?.();if(this.mode==='cpu')stopThink();this.dead=true}
  // 描画
  look(){return S.simple?'立体表示':'簡略表示'}
  toggleLook(){if(this.busy)return;setS('simple',!S.simple);this.el.classList.toggle('simple',S.simple);$('#vw',this.el).textContent=this.look();this.sel=null;this.ghost?.remove();this.ghost=null;this.build()}
  xy(s){const n=this.geo.nx,x=s%n,y=s/n|0;return this.flip?[n-1-x,this.geo.ny-1-y]:[x,y]}
  place(d,s){const [x,y]=this.xy(s),G=this.geo;d.style.transform=`translate(calc(var(--c)*${(x*G.cw).toFixed(4)}),calc(var(--c)*${(y*G.ch).toFixed(4)}))`;if(U.id==='chess'&&!d.classList.contains('sq'))d.style.zIndex=y+2}
  cells(){return this.g.b||this.g.p.b}
  build(){
    const G=this.geo=U.geo(this.opt,S.simple);this.el.style.setProperty('--w',G.W);this.el.style.setProperty('--h',G.H);this.bd.style.backgroundImage=S.simple?'none':`url(img/${U.boardImg(S.boardTheme,this.opt)})`;
    this.grid.style.cssText=`left:calc(var(--c)*${G.ox});top:calc(var(--c)*${G.oy});width:calc(var(--c)*${G.nx*G.cw});height:calc(var(--c)*${G.ny*G.ch});--k:calc(var(--c)*${G.cw});--kh:calc(var(--c)*${G.ch})`;if(S.simple&&U.lines)this.grid.style.backgroundImage=`url("data:image/svg+xml,${encodeURIComponent(U.lines(G.nx))}")`;
    this.grid.innerHTML='';this.els.clear();this.sqs=[];const N=G.nx*G.ny;
    for(let i=0;i<N;i++){const d=document.createElement('div');d.className='sq';this.place(d,i);this.grid.append(d);this.sqs[i]=d}
    this.cells().forEach((p,s)=>{if(p)this.mk(s,p)});
    const c=$('.cos',this.el);c.innerHTML='';if(S.showCoords){const L=U.coords(this.opt);for(let i=0;i<G.nx;i++){const x=this.flip?G.nx-1-i:i;for(const t of G.cx)c.insertAdjacentHTML('beforeend',`<div class="co" style="left:calc(var(--c)*${G.ox+i*G.cw});width:calc(var(--c)*${G.cw});top:calc(var(--c)*${t})">${L[0][x]}</div>`)}for(let i=0;i<G.ny;i++){const y=this.flip?G.ny-1-i:i;c.insertAdjacentHTML('beforeend',`<div class="co" style="left:calc(var(--c)*${G.cy});width:calc(var(--c)*.4);top:calc(var(--c)*${G.oy+(i+.5)*G.ch-.13})">${L[1][y]}</div>`)}}
    this.paint()
  }
  mk(s,p){const d=document.createElement('div');d.className='pc';d.p=p;U.look(d,p,s);this.place(d,s);this.grid.append(d);this.els.set(s,d);return d}
  // 前の盤との差だけを動かす。org は直前の着手点
  sync2(org,fast){
    const b=this.cells(),gone=[],add=[],N=b.length;for(let s=0;s<N;s++){const e=this.els.get(s),o=e?e.p:0;if(o===b[s])continue;if(U.turnOver&&o&&b[s]){const [x,y]=this.xy(s),[u,v]=this.xy(org??s),dl=fast===2?0:90+Math.max(Math.abs(x-u),Math.abs(y-v))*55;e.p=b[s];U.turnOver(e,b[s],dl);continue}if(o){gone.push([s,e,o]);this.els.delete(s)}if(b[s])add.push([s,b[s]])}
    for(const [s,p] of add){let i=U.moves?gone.findIndex(g=>g[2]===p):-1;if(i<0&&U.moves)i=gone.findIndex(g=>Math.abs(g[2])===1&&Math.sign(g[2])===Math.sign(p)&&g[0]!==s&&add.length===1&&Math.abs(p)>1);
      if(i>=0){const [,e]=gone.splice(i,1)[0];if(fast)e.style.transition='none';this.els.set(s,e);e.p=p;this.place(e,s);this.grid.append(e);e.style.zIndex=20;if(!fast)e.classList.add('mv');setTimeout(()=>{e.classList.remove('mv');e.style.transition='';U.look(e,p,s);this.place(e,s)},fast?0:230)}
      else{const e=this.mk(s,p);if(!U.moves&&!fast){e.classList.add('drop');setTimeout(()=>e.classList.remove('drop'),260)}}}
    for(const [,e] of gone){e.classList.add('out');setTimeout(()=>e.remove(),fast?0:U.moves?170:330)}
  }
  marks(){const g=this.g,m=g.moves.at(-1);if(!m||m==='pass')return [];return U.squares(m,g)}
  paint(){
    const g=this.g;this.sqs.forEach(d=>d.className='sq');
    if(S.showLastMove)this.marks().forEach(s=>this.sqs[s].classList.add('last'));
    const ck=U.check?.(g);if(ck>=0)this.sqs[ck].classList.add('chk');
    if(this.sel){this.sqs[this.sel.from].classList.add('sel');if(S.showLegalMoves)for(const m of this.sel.ms){const t=U.squares(m,g)[1],c=this.sqs[t].classList;c.add('can');if(this.cells()[t])c.add('cap')}}
    else if(!U.moves&&U.showAll&&S.showLegalMoves&&this.myTurn())for(const m of this.legal())if(m!=='pass')this.sqs[U.squares(m,g)[0]].classList.add('can');
    if(this.hintM&&this.hintM!=='pass')U.squares(this.hintM,g).forEach(s=>this.sqs[s].classList.add('hint'));
    $$('.ter,.deadm',this.grid).forEach(x=>x.remove());this.els.forEach(e=>e.classList.remove('dim'));if(this.sc){this.sc.ter.forEach((t,s)=>{if(!t)return;const d=document.createElement('div');d.className='ter t'+t;this.place(d,s);this.grid.append(d)});this.sc.dead.forEach(s=>this.els.get(s)?.classList.add('dim'))}
    ['.opp','.mine'].forEach((q,i)=>{const sd=(i===1)!==(U.flip?this.flip:this.side===1)?0:1,el=$(q,this.el);el.classList.toggle('turn',g.t===sd&&!this.over);
      $('.who',el).innerHTML=`${this.uids?.[sd]?avU(this.uids[sd],'gv'):''}<b>${esc(this.names[sd])}</b><small>${this.mode==='local'?'':U.sides[sd]}${this.a.ratings&&this.a.rated?'　'+this.a.ratings[sd]:''}</small>${this.mode==='online'?`<div class="clk" data-sd="${sd}"></div>`:''}`;
      $('.tray',el).innerHTML=U.tray(g,sd)});
    const ks=$('.kifu',this.el),nm=this.allNames||g.names(),n=this.mode==='review'?this.ply:nm.length;
    ks.innerHTML=(this.mode==='review'?`<button data-n="0" class="${n===0?'on':''}"><span>0</span>開始</button>`:'')+nm.map((x,i)=>`<button data-n="${i+1}" ${this.mode==='review'?'':'disabled'} class="${i+1===n?'on':''}"><span>${i+1}</span>${x}</button>`).join('');const on=$('.on',ks);if(on)ks.scrollTop=on.offsetTop-ks.clientHeight/2;
    this.clock();
  }
  msg(t){const d=document.createElement('div');d.className='msg';d.textContent=t;this.bd.append(d);setTimeout(()=>d.remove(),1150)}
  // 操作
  myTurn(){if(this.over||this.busy)return false;const t=this.g.t;return this.mode==='local'||(this.mode==='cpu'||this.mode==='online'&&this.data?.status==='playing'&&!this.sent)&&t===this.side}
  sqAt(x,y){const r=this.grid.getBoundingClientRect(),G=this.geo,c=Math.floor((x-r.left)/r.width*G.nx),w=Math.floor((y-r.top)/r.height*G.ny);if(c<0||c>=G.nx||w<0||w>=G.ny)return -1;return this.flip?(G.ny-1-w)*G.nx+G.nx-1-c:w*G.nx+c}
  unsel(){this.sel=null;this.ghost?.remove();this.ghost=null;$$('.promo,.shade',this.el).forEach(e=>e.remove());this.paint()}
  legal(){const k=this.g.moves.length;if(this.lk!==k||this.lg!==this.g){this.lk=k;this.lg=this.g;this.lm=this.g.legal()}return this.lm}
  onDown(e){
    if(e.target.closest('.promo')||e.target.closest('.ctl')||e.target.closest('.info')||e.button)return;if(!this.myTurn())return;const s=this.sqAt(e.clientX,e.clientY);
    if(U.moves){if(s<0)return this.sel&&this.unsel();const b=this.cells(),own=b[s]&&(b[s]<0?1:0)===this.g.t;if(this.sel&&!own)return this.target(s);if(own){if(this.sel?.from===s)return this.unsel();this.hintM=null;this.sel={from:s,ms:this.legal().filter(m=>U.squares(m,this.g)[0]===s)};this.paint();this.drag(e,s)}return}
    if(s<0)return this.ghost&&this.unsel();if(this.ghost&&this.ghost.s===s)return this.commit(s);
    // 置くゲーム: 押したまま動かすと場所を選び直せる
    const show=x=>{if(x<0||!this.g.can?.(this.g.name(x))&&!(this.g.can===undefined&&this.legal().includes(M.name(x)))){this.ghost?.remove();this.ghost=null;return}if(this.ghost?.s===x)return;this.ghost?.remove();const d=document.createElement('div');d.className='pc ghost';d.s=x;U.look(d,this.g.t+1,x);this.place(d,x);this.grid.append(d);this.ghost=d};show(s);
    const mv=v=>show(this.sqAt(v.clientX,v.clientY)),up=v=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(this.dead||!this.ghost)return;if(v.type==='pointercancel')return this.unsel();if(!S.confirmMove)this.commit(this.ghost.s);else if(!this.told){this.told=true;toast(`もう一度押すと${U.verb0}ます`)}};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);
  }
  commit(s){this.ghost?.remove();this.ghost=null;if(this.myTurn())this.play(this.g.name?this.g.name(s):M.name(s))}
  drag(e,from){const x0=e.clientX,y0=e.clientY;let d=null;const G=this.grid.getBoundingClientRect(),cw=G.width/this.geo.nx,ch=G.height/this.geo.ny;
    const mv=v=>{if(!d&&Math.hypot(v.clientX-x0,v.clientY-y0)<7)return;if(!d){d=this.els.get(from);d.classList.add('drag')}d.style.transform=`translate(${v.clientX-G.left-cw/2}px,${v.clientY-G.top-ch*.6}px)`};
    const up=v=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(!d)return;d.classList.remove('drag');this.place(d,from);if(this.dead)return;const s=v.type==='pointerup'?this.sqAt(v.clientX,v.clientY):-1;if(s>=0&&s!==from&&this.sel)this.target(s,true)};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}
  async target(s,fast){const c=this.sel.ms.filter(m=>U.squares(m,this.g)[1]===s);if(!c.length)return this.unsel();let m=c[0];
    if(c.length>1){const p=await this.pop(s,c.map((x,i)=>`<button data-p="${i}">${U.promo(x,this.g.t)}</button>`).join(''));if(p===null)return this.unsel();m=c[p]}else if(S.confirmMove){if(!await this.pop(s,'<button data-p="1" style="padding:12px 6px">指す</button><button data-p="0" style="padding:12px 6px">やめる</button>'))return this.unsel()}
    if(this.dead||!this.myTurn())return;this.play(m,fast)}
  pop(s,html){return new Promise(res=>{this.busy=true;const [x,y]=this.xy(s),G=this.geo,sh=document.createElement('div');sh.className='shade';const d=document.createElement('div');d.className='promo';d.innerHTML=html;d.style.left='50%';d.style.top=`calc(var(--c)*${Math.min(G.H-1.6,Math.max(1.5,G.oy+(y+.5)*G.ch))})`;const end=v=>{sh.remove();d.remove();this.busy=false;res(v)};sh.onclick=()=>end(null);d.onclick=e=>{const b=e.target.closest('button');if(b)end(+b.dataset.p)};this.bd.append(sh,d)})}
  async pass(){if(!this.myTurn())return;if(!await ask('パスしますか','お互いに続けてパスすると終局です。取れる石は、取りきってからパスしてください。','パスする','打ち続ける'))return;if(this.myTurn())this.play('pass')}
  // 着手
  play(m,fast){this.sel=null;this.hintM=null;this.apply(m,fast);if(this.mode==='online')return this.send(m);this.save();this.next()}
  apply(m,fast){this.sc=null;this.ghost?.remove();this.ghost=null;const cap=U.isCap?.(m,this.g);this.g.push(m);if(m==='pass'){play('tap');if(!this.g.ended?.())this.msg('パス')}else{this.sync2(U.squares(m,this.g).at(-1),fast?1:0);setTimeout(()=>play('put'+(1+Math.random()*3|0),cap?1:.85),fast?0:U.moves?170:60);if(U.check&&U.check(this.g)>=0&&!this.g.result())setTimeout(()=>{if(!this.over&&!this.dead)this.msg('チェック')},330)}this.paint()}
  save(){if(this.mode==='online'||this.mode==='review')return;if(this.over||!this.g.moves.length)LS.del('save');else LS.set('save',{mode:this.mode,level:this.a.level,opt:this.opt,side:this.side,moves:[...this.g.moves]})}
  async next(){
    if(this.dead||this.over)return;const r=this.g.result();if(r)return this.end(r);
    const l=U.autoPass?this.legal():null;if(l&&l.length===1&&l[0]==='pass'){this.busy=true;await new Promise(x=>setTimeout(x,900));this.busy=false;if(this.dead||this.over)return;this.apply('pass');this.save();return this.next()}
    if(this.mode==='local'&&S.autoFlip&&U.flip){const f=this.g.t===1;if(f!==this.flip){this.busy=true;setTimeout(()=>{if(this.dead)return;this.flip=f;this.busy=false;this.build()},480)}}
    if(this.mode==='cpu'&&this.g.t!==this.side){const n=this.g.moves.length,t0=Date.now();
      try{const r=await cpuThink({opt:this.opt,moves:this.g.moves,level:this.a.level});await new Promise(x=>setTimeout(x,Math.max(0,(U.moves?600:850)-(Date.now()-t0))));if(this.dead||this.over||this.g.moves.length!==n)return;if(r.resign)return this.end({winner:this.side,reason:'resign'});this.sel=null;this.apply(r.move);this.save();this.next()}catch(e){if(!this.dead)toast('CPUが考えられませんでした。待ったを押すとやり直せます')}}
  }
  undo(){if(this.over||!this.g.moves.length||this.busy)return;const me=this.side;if(this.mode==='cpu'){stopThink();do this.g.pop();while(this.g.moves.length&&(this.g.t!==me||U.autoPass&&this.g.legal()[0]==='pass'))}else this.g.pop();this.sel=this.hintM=this.sc=null;if(this.thinking){this.thinking=false;const b=$('#ht',this.el);b.disabled=false;b.textContent='ヒント'}if(this.mode==='local'&&S.autoFlip&&U.flip)this.flip=this.g.t===1;this.lk=-1;this.build();this.save();if(this.mode==='cpu'&&this.g.t!==me)this.next()}
  async hint(){if(!this.myTurn()||this.thinking)return;this.thinking=true;const n=this.g.moves.length,b=$('#ht',this.el);b.disabled=true;b.textContent='考え中';try{const r=await cpuThink({opt:this.opt,moves:this.g.moves,level:M.HINT});if(!this.dead&&this.g.moves.length===n){this.sel=null;if(r.move==='pass')toast('ここはパスがよさそうです');else if(r.move){this.hintM=r.move;this.paint()}else toast('形勢がかなり苦しいようです')}}catch{}this.thinking=false;b.disabled=false;b.textContent='ヒント'}
  async resign(){if(this.over)return;if(this.mode==='online'&&this.data?.status!=='playing')return;const sd=this.mode==='local'?this.g.t:this.side;if(!await ask('投了しますか',this.mode==='local'?`${U.sides[sd]}の負けになります。`:'この対局は負けになります。','投了する','続ける'))return;if(this.over||this.dead)return;if(this.mode==='online')return this.fin(1-this.side,'resign');if(this.mode==='cpu')stopThink();this.end({winner:1-sd,reason:'resign'})}
  async menu(){const v=await dialog(`<h2>メニュー</h2>${U.flip?'<button class="btn" data-v="flip">盤の向きを変える</button>':''}<button class="btn" data-v="kifu">${U.recName}をコピー</button><button class="btn" data-v="rule">遊び方を見る</button>${this.mode==='online'&&!this.over?'':'<button class="btn" data-v="home">ホームに戻る</button>'}<button class="btn text" data-v="">閉じる</button>${this.mode==='cpu'||this.mode==='local'?'<p class="note" style="margin:12px 0 0;text-align:center">途中でやめても「続きから」再開できます</p>':''}`);
    if(v==='flip'){this.flip=!this.flip;this.sel=null;this.build()}else if(v==='kifu')navigator.clipboard?.writeText(U.record(this.full?Game.from(this.opt,this.full):this.g,this.names,this.opt)).then(()=>toast('コピーしました'),()=>toast('コピーできませんでした'));else if(v==='home')go('home');else if(v==='rule')dialog(`<h2>遊び方</h2>${helpHtml(U.help)}<button class="btn" data-v="" style="position:sticky;bottom:0">閉じる</button>`,{cls:'hd2'})}
  end(r,extra){
    if(this.over)return;const {winner:w,reason}=r;this.over=true;this.busy=false;this.sel=null;this.sc=r.score||null;this.ghost?.remove();this.save();this.paint();
    const lo=this.mode==='local',t=w<0?'引き分け':lo?U.sides[w]+'の勝ち':w===this.side?'勝ち':'負け',cont=this.g.ended?.()&&reason==='count'&&this.mode!=='online';setTimeout(()=>{if(!this.dead)this.msg(REASON[reason]||'終局')},400);setTimeout(()=>play('end',.9),600);
    setTimeout(async()=>{if(this.dead)return;const on=this.mode==='online',v=await dialog(`<p style="margin:0;color:var(--sub)">${this.g.moves.length}手　${REASON[reason]||''}</p><h2${lo?' style="font-size:44px"':''}>${t}</h2>${r.text?`<p class="rt num" style="font-size:20px">${r.text}</p>`:''}${extra?.()||''}${on?'<button class="btn main" data-v="home">ホームに戻る</button>':'<button class="btn main" data-v="again">もう一局</button>'}${cont?'<button class="btn" data-v="cont">この局面から打ち続ける</button>':''}<button class="btn" data-v="look">盤を見る</button><button class="btn" data-v="rev">${U.recName}を見る</button>${on?'':'<button class="btn text" data-v="home">ホームに戻る</button>'}`,{cls:'res',force:true});if(this.dead)return;
      if(v==='again')go('game',{...this.a,resume:false,moves:[]},true);else if(v==='cont'){this.g.pop();this.g.pop();this.over=false;this.sc=null;this.lk=-1;this.build();this.save();if(this.mode==='cpu'&&this.g.t!==this.side)this.next()}else if(v==='rev')go('game',{mode:'review',opt:this.opt,moves:[...this.g.moves],names:this.names,side:this.side},true);else if(v==='home')go('home',null,true)},U.id==='go'&&this.sc?2400:1700)
  }
  jump(n){n=Math.max(0,Math.min(this.full.length,n));if(n===this.ply)return;if(n===this.ply+1){this.ply=n;this.apply(this.full[n-1])}else{this.g=Game.from(this.opt,this.full.slice(0,n));this.ply=n;this.build();play('put1',.5)}if(n===this.full.length&&this.g.ended?.()){this.sc=this.g.result().score;this.paint()}}
  // オンライン
  sync(d){
    if(this.dead)return;if(!d){if(!this.over){toast('対局が見つかりません');net.setActive('');LS.del('active');go('home',null,true)}return}
    const first=!this.data,prev=this.data;this.data=d;
    if(first){this.uids=d.players;d.players.forEach(fillIcon);this.side=d.players[0]===me.uid?0:1;this.flip=!!U.flip&&this.side===1;this.names=d.names;this.a.ratings=d.ratings;this.a.rated=d.rated;this.opt=d.opt||'';this.g=Game.from(this.opt,d.moves);this.build();if(!d.moves.length){startSnd();this.msg(U.sides[this.side]+'です')}this.t0=Date.now()}
    else{const mv=d.moves,mine=this.g.moves;
      if(mv.length>mine.length&&mine.every((x,i)=>x===mv[i])){for(const u of mv.slice(mine.length)){if(!this.g.legal().includes(u)&&!(u==='pass'&&this.g.result())){this.over=true;this.paint();net.setActive('');LS.del('active');dialog('<h2>対局を続けられません</h2><p>相手から、ルールにない手が送られてきました。</p><button class="btn" data-v="1">ホームに戻る</button>').then(()=>go('home',null,true));return}this.sel=null;this.apply(u)}}
      else if(!this.sent&&!d.pending&&(mv.length!==mine.length||mv.some((x,i)=>x!==mine[i]))){this.g=Game.from(this.opt,mv);this.sel=null;this.build()}
      if(d.moves.length!==prev.moves.length)this.t0=Date.now()}
    if(d.status==='done'){net.setActive('');LS.del('active');const before=d.ratings[this.side],df=d.rated&&d.winner>=0?net.delta(d.ratings[d.winner],d.ratings[1-d.winner])*(d.winner===this.side?1:-1):0,r=this.g.result();
      this.end({winner:d.winner,reason:d.reason,text:d.reason==='count'?r?.text:'',score:d.reason==='count'?r?.score:null},()=>d.rated?`<p class="rt num" style="margin:6px 0 14px">${before} → ${before+df} <span class="${df<0?'dn':'up'}">${df>0?'+':''}${df}</span></p>`:'');if(d.rated&&!this.upd){this.upd=true;net.profile(me.uid).then(p=>Object.assign(me,p)).catch(()=>{})}return}
    if(d.pending)return;this.judge(d);this.clock();
  }
  judge(d){
    if(this.finSent||this.g.moves.length!==d.moves.length)return;const r=this.g.result();
    if(!r){if(U.autoPass&&d.turn===this.side&&!this.sent&&this.legal().length===1&&this.legal()[0]==='pass'){this.busy=true;setTimeout(()=>{this.busy=false;if(!this.dead&&!this.over&&this.g.t===this.side&&this.legal()[0]==='pass')this.play('pass')},1000)}return}
    this.done=r;this.doneAt??=Date.now();if(r.winner===1-this.side)this.fin(r.winner,r.reason);
    else if(r.winner<0){const mine=this.side?d.drawW:d.drawB,his=this.side?d.drawB:d.drawW;if(!mine)net.flagDraw(d,this.side).catch(()=>{});else if(his)this.fin(-1,r.reason)}
  }
  async send(u){this.sent=true;for(let i=0;i<4;i++){try{await net.sendMove(this.data,u);this.sent=false;return}catch(e){if(this.dead||this.over)return;if(e?.code==='permission-denied'||i===3){this.sent=false;toast('手を送れませんでした');this.g=Game.from(this.opt,this.data.moves);this.build();return}await new Promise(r=>setTimeout(r,1500))}}}
  async fin(w,reason){if(this.finSent)return;this.finSent=true;try{await net.finish(this.a.id,w,reason)}catch(e){setTimeout(()=>{this.finSent=false},4000)}}
  clock(){
    const d=this.data;if(this.mode!=='online'||!d)return;
    $$('.clk',this.el).forEach(c=>{const sd=+c.dataset.sd;if(!d.per){c.textContent='';return}const on=d.turn===sd&&d.status==='playing',l=on?Math.max(0,Math.ceil(d.per-(Date.now()-this.t0)/1000)):d.per;c.textContent=on||!this.over?`${l/60|0}:${String(l%60).padStart(2,'0')}`:'';c.classList.toggle('low',on&&l<=10)});
    if(!d.per||d.status!=='playing'||this.over)return;const el=(Date.now()-this.t0)/1000;
    // 勝敗が決まったのに相手が応答しないとき、手番を渡して時間切れを待てるようにする
    if(this.done?.winner===this.side&&d.turn===this.side&&!U.moves){if(!this.sent&&Date.now()-this.doneAt>9000){this.doneAt=Date.now()+1e9;this.send('pass')}return}
    if(d.turn===this.side){if(el>d.per+1&&!this.sent)this.fin(1-this.side,'time')}else if(el>d.per+7)this.fin(this.side,'time');
  }
}
// ---- 起動
cur=ON?'welcome':'home';history.replaceState({n:cur},'');draw();
const sp=$('#splash');if(sessionStorage.nm_s)sp.remove();else{sessionStorage.nm_s=1;setTimeout(()=>{sp.classList.add('off');setTimeout(()=>sp.remove(),600)},1500)}
initNet();
window.__nm={go,Play,get view(){return view}};
