import {stage,daily,cells,big,TOTAL} from './logic.js';
import {PACKS} from './words.js';
import {PICS} from './pics.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],el=(t,p={})=>Object.assign(document.createElement(t),p);
const body=document.body,KEY='wordatlas-1',COLORS=['#a9503c','#2f6f73','#9a7422','#6d4a6e','#56743f','#3d5a80','#8a5a3b','#7d3f55'];
const blank={st:'0'.repeat(TOTAL),day:{},bgm:45,se:70,vib:true};
let S={...blank};try{S={...blank,...JSON.parse(localStorage.getItem(KEY))}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const stars=i=>+S.st[i]||0,setStars=(i,n)=>{S.st=S.st.slice(0,i)+Math.max(n,stars(i))+S.st.slice(i+1)};
const total=()=>[...S.st].reduce((a,c)=>a+ +c,0),nextStage=()=>{const i=[...S.st].indexOf('0');return i<0?TOTAL-1:i};
const today=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,10); // 日本時間の日付
const fmt=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`;
const img=(p,i)=>`img/${p}${i}.webp`;
let toastT;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2200)};

// ---- 音
let ac,buf={},bgm;const NAMES=['tap1','point1','win1','start1','push','cup1','wall1'];
function audio(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();for(const n of NAMES)fetch(`snd/${n}.mp3`).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>buf[n]=b).catch(()=>{})}
  if(ac.state==='suspended')ac.resume();if(!bgm){bgm=new Audio('snd/bgm.mp3');bgm.loop=true}bgm.volume=S.bgm/100*.6;if(S.bgm&&bgm.paused&&!document.hidden)bgm.play().catch(()=>{})}
function se(n,rate=1,vol=1){if(!ac||!buf[n]||!S.se)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[n];s.playbackRate.value=rate;g.gain.value=S.se/100*vol;s.connect(g).connect(ac.destination);s.start()}
const vib=p=>{if(S.vib)navigator.vibrate?.(p)};
addEventListener('pointerdown',audio,true);
addEventListener('click',e=>{if(e.target.closest('button'))se('tap1',1,.6)});
document.addEventListener('visibilitychange',()=>{if(!bgm)return;if(document.hidden)bgm.pause();else if(S.bgm)bgm.play().catch(()=>{})});

// ---- 画面の切り替え
function go(s){body.dataset.s=s;if(s==='home')home();if(s==='map')map();if(s==='album')album()}
function home(){const n=nextStage(),p=PACKS[n/8|0],done=total()>0;
  const got=[...S.st].map((c,i)=>c>'0'?i:-1).filter(i=>i>=0),pic=got.length?stage(got[Math.random()*got.length|0]).pic:PACKS[6].pics[3];
  $('.hero').style.backgroundImage=`url(${img('p',pic)})`;
  $('#start b').textContent=done?'旅をつづける':'旅をはじめる';$('#start span').textContent=`${p.name} ${n%8+1}`;
  const d=today(),ds=daily(d),t=S.day[d];$('#today img').src=img('t',ds.pic);
  $('#today img').style.filter=t?'':'blur(5px) saturate(.7)';
  $('#today small').textContent=t?`クリア済み ${fmt(t)}`:'全員同じ盤で、速さを競う'}
function map(){const box=$('#map .scroll'),cur=nextStage();$('#map .total').textContent=`★ ${total()} / ${TOTAL*3}`;box.textContent='';
  PACKS.forEach((p,pi)=>{const d=el('div',{className:'chap'});
    d.innerHTML=`<div class="cv" style="background-image:url(${img('p',p.pics[0])})"><div><small>CHAPTER ${pi+1}</small><b>${p.name}</b></div></div><ol></ol>`;
    for(let k=0;k<8;k++){const i=pi*8+k,n=stars(i),b=el('button',{disabled:i>cur&&!n,className:i===cur&&!n?'now':''});
      b.innerHTML=`${k+1}<i>${'★'.repeat(n)}</i>`;b.setAttribute('aria-label',`${p.name} ${k+1} 星${n}`);b.onclick=()=>start(i);const li=el('li');li.append(b);d.lastChild.append(li)}
    box.append(d)});
  box.children[cur/8|0].scrollIntoView({block:'start'})}
function album(){const box=$('#album .scroll');box.textContent='';const g=el('div',{className:'alb'});let n=0;
  for(let i=0;i<TOTAL;i++){const pic=PACKS[i/8|0].pics[i%8],has=stars(i)>0,b=el('button',{disabled:!has});
    b.innerHTML=has?`<img src="${img('t',pic)}" alt="" loading="lazy">${PICS[pic][0]}`:`<div class="q">?</div>${PACKS[i/8|0].name} ${i%8+1}`;
    if(has){n++;b.onclick=()=>{const v=$('#view');v.querySelector('img').src=img('p',pic);v.querySelector('figcaption').textContent=PICS[pic][0];
      $('.credit').textContent=[PICS[pic][1],PICS[pic][2]].filter(Boolean).join(' / ');v.hidden=false}}g.append(b)}
  box.append(g);$('#album .total').textContent=`${n} / ${TOTAL} 枚`}

// ---- 遊ぶ
let G=null,timer;
const grid=$('#board .grid'),svg=$('#board svg'),board=$('#board'),NS='http://www.w3.org/2000/svg';
function start(i,day){const L=day?daily(day):stage(i);
  G={L,i,day,found:new Set,bonus:false,sec:0,hints:3,used:0,anchor:null,drag:null,over:false};
  go('game');se('start1',1,.6);
  $('#game h2 b').textContent=day?'今日の1枚':PACKS[L.pack].name;$('#game h2 small').textContent=day?day.replaceAll('-','.'):`${L.k+1} / 8${L.veiled?'　ふせ字の面':''}`;
  $('#game .bg').style.backgroundImage=`url(${img('t',L.pic)})`;
  $('.stage>.post img').src=img('p',L.pic);develop();
  grid.textContent='';svg.textContent='';board.style.setProperty('--n',L.n);$('#trace').textContent='';
  L.g.forEach(c=>grid.append(el('span',{textContent:c})));
  $('#words').textContent='';L.words.forEach(w=>$('#words').append(el('li',{textContent:L.veiled?w.b[0]+'○'.repeat(w.b.length-1):w.w})));
  $('#bonus').textContent='かくれことば: ？？？';hintUI();fit();
  clearInterval(timer);$('time').textContent='0:00';timer=setInterval(()=>{if(!document.hidden&&$$('.sheet:not([hidden])').length===0&&body.dataset.s==='game')$('time').textContent=fmt(++G.sec)},1000)}
function develop(){const t=G.found.size/G.L.words.length,r=1-t,done=t===1;
  $('.stage>.post img').style.filter=done?'none':`blur(${2+r*7}px) grayscale(${r*.85})`;
  $('.stage>.post figcaption').textContent=done?PICS[G.L.pic][0]:`ことばを見つけると写真が現れる　${G.found.size} / ${G.L.words.length}`}
function fit(){if(!G||body.dataset.s!=='game')return;const land=innerWidth>innerHeight&&innerWidth>=700,h=$('.stage').clientHeight,
  extra=$('#words').offsetHeight+92,w=Math.min(land?innerWidth*.46:innerWidth-20,540),
  size=Math.max(170,Math.floor(Math.min(w,h-extra-(land||innerHeight<=560?0:Math.min(h*.24,190)))));
  body.style.setProperty('--board',size+'px')}
addEventListener('resize',()=>{fit();fit()});
const hintUI=()=>{$('#hint em').textContent=G.hints;$('#hint').disabled=!G.hints};
$('#hint').onclick=()=>{const left=G.L.words.filter(w=>!G.found.has(w));if(!left.length||!G.hints)return;
  const w=left[Math.random()*left.length|0];G.hints--;G.used++;hintUI();const s=grid.children[w.a];s.classList.remove('hint');void s.offsetWidth;s.classList.add('hint');se('push');
  toast(G.L.veiled?`はじめの文字が光ります(${w.b.length}文字)`:`「${w.w}」のはじめの文字が光ります`)};
function line(a,b,color,op){const n=G.L.n,l=document.createElementNS(NS,'line'),u=board.clientWidth-16,c=u/n;
  svg.setAttribute('viewBox',`0 0 ${n} ${n}`);
  for(const[k,v]of Object.entries({x1:a%n+.5,y1:(a/n|0)+.5,x2:b%n+.501,y2:(b/n|0)+.5,stroke:color,'stroke-width':.76,opacity:op}))l.setAttribute(k,v);
  svg.append(l);return l}
function cellAt(e){const r=grid.getBoundingClientRect(),n=G.L.n;return{x:(e.clientX-r.left)/r.width*n-.5,y:(e.clientY-r.top)/r.height*n-.5}}
function snap(a,p){const n=G.L.n,ax=a%n,ay=a/n|0,dx=p.x-ax,dy=p.y-ay;if(Math.hypot(dx,dy)<.45)return a;
  const o=Math.round(Math.atan2(dy,dx)/(Math.PI/4)),ux=Math.round(Math.cos(o*Math.PI/4)),uy=Math.round(Math.sin(o*Math.PI/4));
  let len=Math.round((dx*ux+dy*uy)/(ux*ux+uy*uy));
  while(len>0&&(ax+ux*len<0||ax+ux*len>=n||ay+uy*len<0||ay+uy*len>=n))len--;
  return(ay+uy*len)*n+ax+ux*len}
const text=(a,b)=>cells(G.L.n,a,b).map(i=>G.L.g[i]).join('');
function preview(a,b){const d=G.drag;d.line?.remove();d.line=line(a,b,COLORS[G.found.size%8],.34);$('#trace').textContent=text(a,b);
  if(b!==d.end){d.end=b;se('tap1',1+cells(G.L.n,a,b).length*.07,.35)}}
const at=p=>{const n=G.L.n,x=Math.round(p.x),y=Math.round(p.y);return x<0||y<0||x>=n||y>=n?null:y*n+x};
function unanchor(){grid.querySelector('.anchor')?.classList.remove('anchor');G.anchor=null}
board.addEventListener('pointerdown',e=>{if(!G||G.over||G.drag)return;const i=at(cellAt(e));if(i===null)return;e.preventDefault();board.setPointerCapture(e.pointerId);
  G.drag={id:e.pointerId,a:i,end:i,moved:false};preview(G.anchor??i,i)});
board.addEventListener('pointermove',e=>{const d=G?.drag;if(!d||e.pointerId!==d.id)return;const a=d.moved?d.a:G.anchor??d.a,b=snap(d.a,cellAt(e));
  if(b!==d.a&&!d.moved){d.moved=true;unanchor()}if(d.moved)preview(d.a,b);else preview(a,d.a)});
function release(e,cancel){const d=G?.drag;if(!d||e.pointerId!==d.id)return;d.line?.remove();G.drag=null;$('#trace').textContent='';
  if(cancel)return;
  if(d.moved)return judge(d.a,d.end);
  if(G.anchor===null){G.anchor=d.a;grid.children[d.a].classList.add('anchor');$('#trace').textContent=G.L.g[d.a]+' …';return}
  const a=G.anchor;unanchor();if(a!==d.a){const n=G.L.n,dx=d.a%n-a%n,dy=(d.a/n|0)-(a/n|0);if(!dx||!dy||Math.abs(dx)===Math.abs(dy))judge(a,d.a);else miss()}}
board.addEventListener('pointerup',e=>release(e));board.addEventListener('pointercancel',e=>release(e,true));
function miss(){se('wall1',1,.5);board.classList.remove('shake');void board.offsetWidth;board.classList.add('shake')}
const pop=(a,b)=>cells(G.L.n,a,b).forEach((i,k)=>setTimeout(()=>{const s=grid.children[i];if(!s)return;s.classList.remove('pop');void s.offsetWidth;s.classList.add('pop')},k*55));
function judge(a,b){if(a===b)return;const t=text(a,b),rv=[...t].reverse().join(''),L=G.L,hit=w=>w.b===t||w.b===rv;
  if(!G.bonus&&hit(L.bonus)){G.bonus=true;line(a,b,'#b8913f',.6);pop(a,b);se('cup1');vib([20,40,20]);$('#bonus').textContent=`かくれことば: ${L.bonus.w}`;toast(`かくれことば「${L.bonus.w}」を見つけた`);return}
  const i=L.words.findIndex(w=>hit(w));
  if(i<0||G.found.has(L.words[i]))return t.length>1&&miss();
  const w=L.words[i],c=COLORS[G.found.size%8];G.found.add(w);line(a,b,c,.46);pop(a,b);se('point1',1+G.found.size*.06);vib(25);
  const li=$('#words').children[i];li.textContent=w.w;li.style.setProperty('--c',c);li.classList.add('done');develop();
  if(G.found.size===L.words.length)finish()}
const STAR='<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.100 1.200-6.500L2.500 9.400l6.600-.9z"/>';
function finish(){G.over=true;clearInterval(timer);unanchor();const g=G,n=1+(g.used?0:1)+(g.bonus?1:0),sec=Math.max(1,g.sec);
  if(g.day){S.day={[g.day]:Math.min(sec,S.day[g.day]||1e9)}}else setStars(g.i,n);save();sync(g.day?sec:0,g.day);
  setTimeout(()=>{if(G!==g||body.dataset.s!=='game')return;const r=$('#res');r.hidden=false;se('win1');vib([30,60,30]);
    r.querySelector('img').src=img('p',g.L.pic);r.querySelector('figcaption').textContent=PICS[g.L.pic][0]+(PICS[g.L.pic][1]?`　${PICS[g.L.pic][1]}`:'');
    const d=today();r.querySelector('.d').textContent=`${+d.slice(5,7)}.${+d.slice(8)}`;
    r.querySelector('.stars').innerHTML=[0,1,2].map(k=>`<svg viewBox="0 0 24 24" class="${k<n?'on':''}">${STAR}</svg>`).join('');
    r.querySelector('.info').textContent=`タイム ${fmt(sec)}　/　${g.bonus?'かくれことば発見':'かくれことばは「'+g.L.bonus.w+'」'}${g.used?`　/　ヒント${g.used}回`:''}`;
    $('#next b').textContent=g.day?'旅をつづける':g.i===TOTAL-1?'地図へ':'次の面へ';g.res={n,sec}},900)}
const closeAll=()=>$$('.sheet').forEach(s=>s.hidden=true);
$('#next').onclick=()=>{closeAll();if(G.day)return start(nextStage());G.i===TOTAL-1?go('map'):start(G.i+1)};
$('#tomap').onclick=()=>{closeAll();go(G.day?'home':'map')};
$('#share').onclick=async()=>{const t=`WORD ATLAS ${G.day?'今日の1枚 '+G.day:PACKS[G.L.pack].name+' '+(G.L.k+1)}\n${'★'.repeat(G.res.n)} ${fmt(G.res.sec)}\n${location.origin+location.pathname}`;
  try{if(navigator.share)await navigator.share({text:t});else{await navigator.clipboard.writeText(t);toast('結果をコピーしました')}}catch{}};
$('#quit').onclick=()=>{clearInterval(timer);go(G.day?'home':'map')};
$('#start').onclick=()=>start(nextStage());$('#today').onclick=()=>start(-1,today());
$$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));$$('.back').forEach(b=>b.onclick=()=>go('home'));
$$('.sheet .x').forEach(b=>b.onclick=()=>b.closest('.sheet').hidden=true);
$$('[data-open]').forEach(b=>b.onclick=()=>{closeAll();$('#'+b.dataset.open).hidden=false;if(b.dataset.open==='rank')showRank('stars');if(b.dataset.open==='acct')acct()});
for(const k of['bgm','se','vib']){const e=$('#'+k);if(k==='vib'){e.checked=S.vib;e.onchange=()=>{S.vib=e.checked;save()}}else{e.value=S[k];e.oninput=()=>{S[k]=+e.value;save();if(k==='bgm'&&bgm){bgm.volume=S.bgm/100*.6;S.bgm?bgm.play().catch(()=>{}):bgm.pause()}}}}
$('#reset').onclick=()=>{if(!confirm('この端末の記録を消します。よろしいですか?'))return;S={...blank,bgm:S.bgm,se:S.se,vib:S.vib};save();closeAll();go('home')};

// ---- LapBitアカウント(通信の部品は必要になったら読み込む)
let N=null,me=null,netP,mode='login';
const net=()=>netP||=import('./net.js').then(m=>(N=m,new Promise(res=>{let first=true;m.init(u=>{me=u;$('#acctb').textContent=u&&!u.incomplete?`${u.username} さん`:'ログイン';if(u&&!u.incomplete)sync();if(!$('#acct').hidden)acct();if(first){first=false;res(m)}})}))).catch(e=>{netP=null;throw e});
async function sync(sec,day){try{await net();if(!me||me.incomplete)return;const st=await N.push(S.st);if(st){const m=N.merge(S.st,st).padEnd(TOTAL,'0').slice(0,TOTAL);if(m!==S.st){S.st=m;save();if(body.dataset.s==='home')home()}}
  if(day)await N.pushDay(day,sec);else if(S.day[today()])await N.pushDay(today(),S.day[today()])}catch{}}
async function acct(){$('.err').textContent='';try{await net()}catch{$('.err').textContent='通信できませんでした。接続を確認してください';return}
  const inn=me&&!me.incomplete;$('#af').hidden=inn;$('#am').hidden=!inn;if(inn)$('#aname').textContent=`${me.username} さんとしてログイン中`;else tab(me?.incomplete?'name':mode)}
function tab(m){mode=m;$$('#acct [data-a]').forEach(b=>b.setAttribute('aria-selected',b.dataset.a===m));$('.f.n').hidden=m==='login';
  $('#ae').parentNode.hidden=$('#ap').parentNode.hidden=m==='name';$('#forgot').hidden=m!=='login';$('#ago b').textContent=m==='login'?'ログイン':m==='new'?'アカウントを作る':'ユーザー名を決める'}
$$('#acct [data-a]').forEach(b=>b.onclick=()=>tab(b.dataset.a));
$('#af').onsubmit=async e=>{e.preventDefault();const b=$('#ago'),er=$('.err');er.textContent='';b.disabled=true;
  try{await net();me=mode==='login'?await N.login($('#ae').value,$('#ap').value):mode==='new'?await N.register($('#an').value,$('#ae').value,$('#ap').value):await N.complete($('#an').value);
    if(!me.incomplete){$('#acctb').textContent=`${me.username} さん`;sync()}$('#ap').value='';acct()}catch(x){er.textContent=N?N.msg(x):'通信できませんでした'}b.disabled=false};
$('#forgot').onclick=async()=>{try{await net();await N.resetPw($('#ae').value);toast('再設定のメールを送りました')}catch(x){$('.err').textContent=N?N.msg(x):'通信できませんでした'}};
$('#out').onclick=async()=>{await N.logout();me=null;$('#acctb').textContent='ログイン';acct()};
let rk='stars';
async function showRank(k){rk=k;$$('[data-r]').forEach(b=>b.setAttribute('aria-selected',b.dataset.r===k));const ol=$('#rank ol'),note=$('#rank .note'),mine=$('#mine');ol.textContent=mine.textContent='';note.textContent='読み込んでいます';
  try{await net();const r=await N.ranking(k,today());if(rk!==k)return;const f=v=>k==='day'?fmt(v):`★ ${v}`;
    note.textContent=r.list.length?'':'まだ記録がありません';r.list.forEach(x=>{const li=el('li');li.append(el('span',{textContent:x.name}),el('b',{textContent:f(x.score)}));ol.append(li)});
    mine.textContent=r.mine?`あなた: ${r.mine.rank}位 ${f(r.mine.score)}`:me&&!me.incomplete?'':'ログインすると、記録がランキングにのります'}
  catch(e){if(rk===k)note.textContent=N?N.msg(e):'通信できませんでした'}}
$$('[data-r]').forEach(b=>b.onclick=()=>showRank(b.dataset.r));
// ---- 起動。LapBitの看板を出してからホームへ
home();Promise.all([document.fonts.load('600 20px klee'),new Promise(r=>setTimeout(r,1300))]).finally(()=>go('home'));
net().catch(()=>{});
