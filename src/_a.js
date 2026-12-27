import {FB} from './config.js';import {ODAI,ORDER} from './odai.js';
const BGM=[['宵闇','静かなピアノ'],['初雪','ローファイ'],['朝のコーヒー','ローファイ'],['暖炉','アコースティックギター'],['静かな村','ゆったりした環境音楽']];
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const app=$('#app'),modal=$('#modal');
const LS={get(k,d){try{return JSON.parse(localStorage.getItem('gg_'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('gg_'+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem('gg_'+k)}catch{}}};
// ---- 設定
const DEF={soundOn:true,soundVolume:80,bgmOn:true,bgmVolume:25,bgmTrack:2,vibration:true,quality:'high',camMove:'full',lineHint:true,blind:true,rival:true,showOnline:true};
let S={...DEF,...LS.get('settings',{})};
let saveT;function setS(k,v){S[k]=v;LS.set('settings',S);applyAudio();clearTimeout(saveT);saveT=setTimeout(()=>{if(net&&me)Promise.resolve(net.saveSettings(S)).catch(()=>{})},900)}
// ---- 音
const SN={tap:1,start:1,point:1,cheer:1,win:1,lose:1,cup:1,pour:1,inflate:1,roll:1,fry:1,pop:1,tick:1,ring:1,chain:1,quack:1,glass:3,brake:1,push:1,thud:1,clang:1,drip:1,soft:1},ONE=new Set(['glass']);
const FILE=(n,i)=>['pour','inflate','roll','fry','pop','tick','ring','chain','quack','brake','push'].includes(n)?n:n+i;const SND={};let ac,gain;const bgm=new Audio();bgm.loop=true;bgm.preload='none';let bgmNow=-1,unlocked=false;
async function unlock(){if(unlocked)return;unlocked=true;try{ac=new(window.AudioContext||window.webkitAudioContext)();gain=ac.createGain();gain.connect(ac.destination);for(const n in SN)for(let i=1;i<=SN[n];i++)fetch(`snd/${FILE(n,i)}.mp3`).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>(SND[n]??=[]).push(b)).catch(()=>{})}catch{}applyAudio()}
addEventListener('pointerdown',unlock,{capture:true});addEventListener('keydown',unlock,{capture:true});
const lastP={};function play(n,v=1,rate=1){if(!S.soundOn||!SND[n]?.length)return;const t=ac.currentTime;if(t-(lastP[n]||0)<.018)return;lastP[n]=t;const s=ac.createBufferSource(),g=ac.createGain(),l=SND[n];s.buffer=l[Math.random()*l.length|0];s.playbackRate.value=rate;g.gain.value=v;s.connect(g);g.connect(gain);s.start();}
const vibe=n=>{if(S.vibration)navigator.vibrate?.(n)};
function loop(n){let s,g;const o={set(v,r){if(!S.soundOn||!SND[n]?.length||!ac)return;if(!s){if(v<.02)return;s=ac.createBufferSource();g=ac.createGain();g.gain.value=0;s.buffer=SND[n][0];s.loop=true;s.connect(g);g.connect(gain);s.start(0,Math.random()*s.buffer.duration*.5)}g.gain.setTargetAtTime(v,ac.currentTime,.04);s.playbackRate.setTargetAtTime(r,ac.currentTime,.05)},stop(){if(s){g.gain.setTargetAtTime(0,ac.currentTime,.05);const q=s;setTimeout(()=>{try{q.stop()}catch{}},400);s=null}}};return o}
function applyAudio(){if(!unlocked)return;if(gain)gain.gain.value=S.soundVolume/100;bgm.volume=S.bgmVolume/100;if(S.bgmOn&&S.bgmVolume>0&&!document.hidden){if(bgmNow!==S.bgmTrack){bgmNow=S.bgmTrack;bgm.src=`snd/m${bgmNow+1}.mp3`}bgm.play().catch(()=>{})}else bgm.pause()}
document.addEventListener('visibilitychange',()=>{applyAudio();if(ac)document.hidden?ac.suspend():ac.resume()});
// ---- 小物
let toastT;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2600)}
function dialog(html,on={}){return new Promise(res=>{modal.innerHTML=`<div class="dlg ${on.cls||''}" role="dialog" aria-modal="true">${html}</div>`;modal.hidden=false;const done=v=>{modal.hidden=true;modal.innerHTML='';res(v)};modal.onclick=e=>{const b=e.target.closest('[data-v]');if(b){play('tap');done(b.dataset.v)}else if(e.target===modal&&!on.force)done(null)};modal.close=done;(modal.querySelector('.btn.main')||modal.querySelector('.btn'))?.focus({preventScroll:true})})}
const ask=(t,p,yes,no='やめる')=>dialog(`<h2>${t}</h2><p>${p}</p><button class="btn main" data-v="1">${yes}</button><button class="btn text" data-v="">${no}</button>`).then(v=>!!v);
const BACK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4l-8 8 8 8"/></svg>';
const AVP=['ou','gyoku','hi','kaku','kin','gin','kei','kyo','fu','ryu','uma','to'],AVI=['tora','lion','cheetah','zou','kuma','shika','inu','inu2','pug','neko','neko2','inko','toucan','niwatori','kame','kurage','sakura','momiji','hana','fuji','hoshi','nami'];
const AVN={ou:'王将',gyoku:'玉将',hi:'飛車',kaku:'角行',kin:'金将',gin:'銀将',kei:'桂馬',kyo:'香車',fu:'歩兵',ryu:'龍王',uma:'龍馬',to:'と金',tora:'トラ',lion:'ライオン',cheetah:'チーター',zou:'ゾウ',kuma:'シロクマ',shika:'シカ',inu:'茶色い犬',inu2:'クリーム色の犬',pug:'パグ',neko:'茶白の猫',neko2:'白黒の猫',inko:'インコ',toucan:'オニオオハシ',niwatori:'ニワトリ',kame:'ウミガメ',kurage:'クラゲ',sakura:'桜',momiji:'もみじ',hana:'花',fuji:'赤富士',hoshi:'星月夜',nami:'大波'};
const AVG=[['動物',AVI.slice(0,16)],['花と絵',AVI.slice(16)],['駒',AVP],['自分の画像',null]];
const JPG=/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/,NOAV='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44"><path fill="#cfd6d6" d="M0 0h44v44H0z"/><g fill="#8d9a9b"><circle cx="22" cy="17" r="7.5"/><path d="M7 44c0-10 6.700-16 15-16s15 6 15 16z"/></g></svg>'),avSrc=i=>JPG.test(i||'')?i:AVN[i]?`img/av/${i}.webp`:NOAV,
  avP=(p,c='')=>{if(p.icon!=='custom')icons[p.uid]=p.icon;else loadCustom(p);return avU(p.uid,c)},avU=(u,c='')=>`<img class="av ${c}" data-av="${u}" src="${avSrc(icons[u])}" alt="" width="44" height="44">`;const icons={};
const paintIcon=u=>$$(`[data-av="${u}"]`).forEach(x=>x.src=avSrc(icons[u]));
// 読み込みに失敗しても間をあけて取り直す。一度読んだ画像は端末に残して、次からすぐ出す
const cusAt={};const keepIcon=(u,at,d)=>{icons[u]=d;cusAt[u]=at;LS.set('av_'+u,{at,d});paintIcon(u)};
async function loadCustom(p,n=0){const u=p.uid,at=p.iconAt?.toMillis?.()||1;if(!n){if(cusAt[u]===at)return;cusAt[u]=at;const c=LS.get('av_'+u,null);if(c?.at===at){icons[u]=c.d;setTimeout(()=>paintIcon(u));return}}
  try{const d=await net.avatar(u);if(cusAt[u]===at&&d)keepIcon(u,at,d)}catch{if(cusAt[u]===at)setTimeout(()=>loadCustom(p,n+1),Math.min(15000,1200*(n+1)))}}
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
// ---- 通信
const ON=true;let net=null,me=null,netState=ON?'loading':'off',friends=[],unF=null,pingT;
async function initNet(){try{net=window.__net||await import('./net.js');net.init(async(u,e)=>{me=u&&!u.incomplete?u:null;netState=e?'error':'ready';unF?.();unF=null;friends=[];clearInterval(pingT);if(u?.incomplete)return go('finish');
    if(me){S={...DEF,...(Object.keys(me.settings||{}).length?me.settings:S)};LS.set('settings',S);applyAudio();unF=net.watchFriends(l=>{friends=l;refresh('friends')});const ping=()=>{if(!document.hidden&&S.showOnline)net.ping()};ping();pingT=setInterval(ping,150000)}
    if(!me)go('welcome',null,true);else if(['account','login','welcome',''].includes(cur))go(cur==='account'?cur:'home',null,true);else if(cur==='home')draw()})}catch(e){console.error(e);netState='error';refresh('welcome')}}
// ---- 画面の切り替え
let cur='',arg=null,view=null;const V={},OPEN=['welcome','login','finish'];
function go(n,a=null,rep=false){if(ON&&!me&&!OPEN.includes(n)){n='welcome';a=null}leave();cur=n;arg=a;history[rep?'replaceState':'pushState']({n},'');draw()}
function leave(){if(view){view.destroy();view=null}}
function draw(){app.innerHTML='';const el=V[cur](arg);if(el)app.append(el)}
function refresh(n){if(cur===n||cur==='home'&&n==='friends')draw()}
const PARENT={friends:['home'],ranking:['home'],settings:['home'],account:['home'],login:['welcome'],finish:['welcome'],credits:['settings'],help:['home'],play:['home']};
function back(){leave();cur=(PARENT[cur]||['home'])[0];arg=null;history.replaceState({n:cur},'');draw()}
addEventListener('popstate',()=>{if(!modal.hidden){modal.close(null);history.pushState({n:cur},'');return}if(cur==='play'&&view){history.pushState({n:cur},'');view.menu();return}if(cur==='home'||cur==='welcome')return;back()});
function h(html,cls=''){const d=document.createElement('div');d.className='scr '+cls;d.innerHTML=html;d.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){play('tap');if(b.classList.contains('back'))back();else go(b.dataset.go)}});return d}
const page=(t,body)=>h(`<div class="sub"><div class="hd"><button class="back" data-go="x" aria-label="戻る">${BACK}</button><h2>${t}</h2></div>${body}</div>`,'wrap');
const seg=(k,o,v)=>`<div class="seg" data-k="${k}">${o.map(([a,b,c])=>`<button data-x="${a}" aria-pressed="${String(a)===String(v)}">${b}${c?`<small>${c}</small>`:''}</button>`).join('')}</div>`;
const onSeg=(e,cb)=>$$('.seg',e).forEach(s=>s.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;$$('button',s).forEach(x=>x.setAttribute('aria-pressed',x===b));play('tap');cb(s.dataset.k,b.dataset.x)}));
const IC={friends:'<path d="M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.300 3.300 0 0 1 0 6.200M18 14.300c2.200.7 3.500 2.600 3.500 5.700"/>',ranking:'<path d="M4 20v-7h5v7M9.500 20V5h5v15M15 20v-10h5v10M2.500 20h19"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.300 9.300a2.700 2.700 0 1 1 3.900 2.500c-.8.4-1.200 1-1.200 1.900M12 17v.1"/>',settings:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>'};
const fillIcon=u=>net.profile(u).then(p=>{if(p.icon==='custom')loadCustom(p);else{icons[u]=p.icon;paintIcon(u)}return p}).catch(()=>{});
