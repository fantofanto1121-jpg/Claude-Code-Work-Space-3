import * as G from './logic.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],body=document.body,cv=$('#cv'),cx=cv.getContext('2d');
const el=(t,p)=>Object.assign(document.createElement(t),p);
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const O={bgm:40,se:70,nums:true,vib:true,...store.get('toride_opt',{})};
const R={best:0,wave:0,day:{},tut:0,...store.get('toride_rec',{})};
const today=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`};

// ---- 画面の大きさ
let scale=1,dpr=1;
function fit(){const w=innerWidth,h=innerHeight;scale=Math.min(w/720,h/1280);$('#stage').style.transform=`scale(${scale}) translate(-50%,-50%)`;
  const k=Math.min(1.5,Math.max(.75,scale*(devicePixelRatio||1)));if(k!==dpr){dpr=k;cv.width=720*k;cv.height=1280*k}}
addEventListener('resize',fit);fit();

// ---- 絵
const IMG={},SIL={},FROST={};
const NAMES=['field','base',...G.TYPES.map(t=>'u-'+t),...Object.keys(G.E).map(t=>'e-'+t)];
const loadImg=n=>new Promise((ok,ng)=>{const i=new Image();i.onload=()=>ok(IMG[n]=i);i.onerror=()=>ng(n);i.src=`img/${n}.webp`});
function tinted(im,color){const c=el('canvas',{width:im.width,height:im.height}),x=c.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=color;x.fillRect(0,0,c.width,c.height);return c}
const portrait=(e,t,w,h)=>{const k=Math.max(w/120,h/136);Object.assign(e.style,{backgroundImage:`url(img/u-${t}.webp)`,backgroundSize:`${1600*k}px ${1050*k}px`,backgroundPosition:`${-40*k-(120*k-w)/2}px ${-46*k}px`})};

// ---- 音
let ac,buf={},seGain,music;
const SND=['tap1','push','point1','cup1','start1','wall1','win1'];
function audio(){if(ac){if(ac.state==='suspended')ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();seGain=ac.createGain();seGain.connect(ac.destination);vol();
  SND.forEach(n=>fetch(`snd/${n}.mp3`).then(r=>r.arrayBuffer()).then(a=>ac.decodeAudioData(a)).then(b=>buf[n]=b).catch(()=>{}));
  music=new Audio('snd/bgm.mp3');music.loop=true;vol();if(O.bgm)music.play().catch(()=>{})}
function vol(){if(seGain)seGain.gain.value=O.se/100;if(music){music.volume=O.bgm/100*.55;O.bgm&&!document.hidden?music.play().catch(()=>{}):music.pause()}}
const last={};
function se(n,rate=1,gap=.05){if(!ac||!buf[n]||!O.se)return;if(ac.currentTime-(last[n]||0)<gap)return;last[n]=ac.currentTime;const s=ac.createBufferSource();s.buffer=buf[n];s.playbackRate.value=rate;s.connect(seGain);s.start()}
const vib=p=>O.vib&&navigator.vibrate?.(p);
addEventListener('pointerdown',audio,{capture:true});

// ---- 状態
let S=null,speed=1,acc=0,prev=0,drag=null,sel=-1,fx=[],born=[],time=0;
const paused=()=>!S||S.over||S.offer||!!$('dialog[open]');
const planning=()=>!paused()&&S.phase==='plan';
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('on'),1800)}
function banner(t,boss){const e=$('#banner');e.textContent=t;e.className='';void e.offsetWidth;e.className='on'+(boss?' boss':'')}
const open=d=>{const e=$('#'+d);if(!e.open)e.show()},close=e=>e.close();

function begin(run){S=run;fx=[];born=[];sel=-1;drag=null;acc=0;$$('dialog[open]').forEach(close);body.dataset.s='game';hud.last='';if(S.offer)offer();else banner(`第${S.wave}戦`)}
const save=()=>{if(S&&!S.over)store.set('toride_run',G.freeze(S))};
function start(day=''){store.set('toride_run',null);begin(G.create(day?G.seedOf('toride'+day):Math.random()*2**31,day))}
function title(){body.dataset.s='title';S=null;const j=store.get('toride_run');let r=null;try{r=j&&G.thaw(j)}catch{}
  $('#cont').hidden=!r;if(r)$('#cont small').textContent=`${r.day?'今日の戦い':'通常'}　第${r.wave}戦　城の耐久 ${r.lives}`;
  $('#start').classList.toggle('gold',!r);$('#start').classList.toggle('big',!r);
  const d=today();$('#daily small').textContent=R.day[d]?`今日の最高 ${R.day[d].toLocaleString()}`:'全員が同じ運で競う';
  $('.best').textContent=R.best?`自己ベスト ${R.best.toLocaleString()}　/　最高 第${R.wave}戦`:'';draw()}

function record(){const isNew=S.score>R.best;R.best=Math.max(R.best,S.score);R.wave=Math.max(R.wave,S.wave);if(S.day)R.day={[S.day]:Math.max(S.score,R.day[S.day]||0)};store.set('toride_rec',R);sync();return isNew}
function result(){store.set('toride_run',null);const g=S,isNew=record();se('win1',g.won?1:.7);vib(g.won?[40,60,40,60,80]:200);
  setTimeout(()=>{if(S!==g)return;$$('dialog[open]').forEach(close);$('#result h2').textContent=g.won?'城を守りきった':'城が落ちた';$('#result .sub').textContent=g.won?`城の耐久 ${g.lives} を残して勝利`:g.day?`今日の戦い ${g.day}`:'兵の組み合わせと並べ方を変えて再挑戦';
    $('#r-wave').textContent=g.wave;$('#r-kill').textContent=g.kills;$('#r-top').textContent=g.top+'段';$('#r-score').textContent=g.score.toLocaleString();$('.newbest').hidden=!isNew;$('#endless').hidden=!g.won;$('#again').hidden=g.won;open('result')},g.won?900:1100)}

const ICON={hp:'M12 21C4 15 2 11 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 3-2 7-10 13z',all:'M4 5l8 7-8 7zM13 5l8 7-8 7z',call:'M3 10v4h4l9 6V4l-9 6zM18 8v8h3V8z',gold:'M12 2 20 12 12 22 4 12z',wall:'M4 21V8h2V5h3v3h2V4h2v4h2V5h3v3h2v13h-5v-5a3 3 0 0 0-6 0v5z',elite:'m12 2 3 6.5 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z',crit:'M14 2 4 14h6l-1 8 11-13h-7z',haste:'M4 5l8 7-8 7zM13 5l8 7-8 7z',gift:'M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z'};
function offer(){const box=$('#bless .cards');box.textContent='';
  for(const id of S.offer){const b=G.BLESS.find(x=>x.id===id),c=el('button',{className:'card'}),pic=el('span');
    if(G.TYPES.includes(id))portrait(pic,id,104,112);else{pic.className='ico';pic.innerHTML=`<svg viewBox="0 0 24 24"><path d="${ICON[id]}"/></svg>`}
    const t=el('div');t.append(el('b',{textContent:b.name}),el('p',{textContent:b.text}));if(S.bl[id])t.append(el('small',{textContent:`重ね掛け ${S.bl[id]+1}回目`}));
    c.append(pic,t);c.onclick=()=>{if(!S||!G.choose(S,id))return;se('point1');close($('#bless'));events();save();banner(`第${S.wave}戦`)};box.append(c)}
  open('bless')}

// ---- 出来事(音と演出)
const puff=(x,y,color,n,sp=140,size=9,life=.5)=>{for(let i=0;i<n;i++){const a=Math.random()*7,v=sp*(.35+Math.random()*.65);fx.push({k:'dot',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,g:260,size:size*(.6+Math.random()*.7),color,t:0,life:life*(.7+Math.random()*.5)})}};
const text=(x,y,s,color,size=26,life=.8)=>fx.push({k:'text',x,y,s,color,size,t:0,life,vx:0,vy:-55,g:0});
function events(){for(const e of S.ev){
  if(e.k==='summon'){born[e.i]=0;const[x,y]=G.slotXY(e.i);puff(x,y+25,'#e9dcc0',10,150);se('push',1.1)}
  else if(e.k==='merge'){born[e.i]=0;const[x,y]=G.slotXY(e.i);fx.push({k:'ring',x,y:y+20,r:95,color:'#ffd35c',t:0,life:.45});puff(x,y,'#ffd35c',18,230,10,.65);text(x,y-90,`${e.lv}段`,'#ffe296',38);se('point1',.85+e.lv*.08);vib(20)}
  else if(e.k==='sell'){const[x,y]=G.slotXY(e.i);puff(x,y,'#f0c04a',10);text(x,y-40,`+${e.v}`,'#ffe296',30);se('cup1')}
  else if(e.k==='hit'){puff(e.x,e.y-45,e.t==='ice'?'#cdeeff':'#fff2c8',3,100,6,.25);if(O.nums)text(e.x+(Math.random()*30-15),e.y-70,Math.round(e.dmg),e.side?'#ffa08a':'#fff',21,.5);se('tap1',.9,.12)}
  else if(e.k==='slash'){fx.push({k:'ring',x:e.x,y:e.y-20,r:e.R,color:'#f4f1e6',t:0,life:.22});se('tap1',.6,.12)}
  else if(e.k==='boom'){fx.push({k:'ring',x:e.x,y:e.y-30,r:e.R,color:'#ff9b42',t:0,life:.3,fill:true});puff(e.x,e.y-40,'#f7b23c',6,150,11,.35);puff(e.x,e.y-40,'#5a4a44',4,80,12,.45)}
  else if(e.k==='die'){const u=e.u;puff(u.x,u.y-35,u.side?'#e8e0cc':'#8aa6e0',u.k==='boss'?40:12,u.k==='boss'?330:150,u.k==='boss'?15:9);if(u.k==='boss'){se('cup1',.6);vib(80)}else se('wall1',1.4,.15)}
  else if(e.k==='fight'){banner(e.boss?'大将との決戦':'開戦',e.boss);se('start1',e.boss?.7:1)}
  else if(e.k==='rally'){for(const u of S.allies)if(u.hp>0){puff(u.x,u.y-50,'#8fe06a',6,70,7,.7)}text(360,600,'進め！','#ffe296',54);se('start1',1.3);vib(40)}
  else if(e.k==='rage'){text(360,230,'敵がいきり立った','#ff8d72',34,1.4)}
  else if(e.k==='victory'){banner('勝利');se('win1');vib([30,50,30])}
  else if(e.k==='defeat'){banner('敗北',true);se('wall1',.6);vib(120)}
  else if(e.k==='reward'){fx=[];text(360,590,`${e.lost?'立て直しの金貨':'ごほうび'}　+${e.v}`,'#ffe296',36,1.6);if(e.lost){const l=$('.life');l.classList.remove('hit');void l.offsetWidth;l.classList.add('hit')}if(!S.offer&&!S.over){save();setTimeout(()=>S&&S.phase==='plan'&&banner(`第${S.wave}戦`),900)}}
  else if(e.k==='offer'){save();offer()}
  else if(e.k==='win'||e.k==='lose')result()
  }S.ev.length=0}

// ---- 描画。コマ絵の行: 0待機 1歩く(下) 2攻撃(下) 3歩く(上) 4攻撃(上)
const cellRect=(i,pad=8)=>{const[x,y]=G.slotXY(i);return[x-G.LAY.cw/2+pad,y-G.LAY.ch/2+pad,G.LAY.cw-pad*2,G.LAY.ch-pad*2]};
function pips(lv,x,y){const w=13;for(let i=0;i<lv;i++){const px=x+(i-(lv-1)/2)*w;cx.beginPath();cx.moveTo(px,y-8);cx.lineTo(px+6,y);cx.lineTo(px,y+8);cx.lineTo(px-6,y);cx.closePath();cx.fillStyle='#ffd35c';cx.fill();cx.lineWidth=2.5;cx.strokeStyle='#46261c';cx.stroke()}}
const pedestal=(lv,x,y,k=1)=>cx.drawImage(IMG.base,(lv-1)*128,0,128,96,x-56*k,y-36*k,112*k,84*k);
// (x,y) は足元
function figure(name,x,y,row,fr,k,sheet=IMG[name]){const foe=name[0]==='e',w=foe?168:200,h=foe?180:210;cx.drawImage(sheet,(fr%8)*w,row*h,w,h,x-w*k/2,y-h*.82*k,w*k,h*k)}
const idle=id=>((time*6+id*3)|0)%8;
function shot(s){if(s.melee||s.left>s.time)return;const o=s.o,k0=s.a.k,p=1-s.left/s.time,x=s.x+(o.x-s.x)*p,y=s.y-55+(o.y-s.y+10)*p-Math.sin(p*Math.PI)*(k0==='fire'?55:22),a=Math.atan2(o.y-s.y,o.x-s.x),k=1+(s.a.lv-1)*.08;
  cx.save();cx.translate(x,y);cx.scale(k,k);cx.lineWidth=3;cx.strokeStyle='#3a2416';
  if(k0==='bow'){cx.rotate(a);cx.fillStyle='#8a5a2b';cx.fillRect(-20,-2.500,30,5);cx.fillStyle='#e6e9ef';cx.beginPath();cx.moveTo(19,0);cx.lineTo(7,-7);cx.lineTo(7,7);cx.closePath();cx.fill();cx.stroke();cx.fillStyle='#fff';cx.fillRect(-23,-6,8,12)}
  else if(k0==='fire'){for(const[dx,r,c]of[[-20,6,'#8a4a2a'],[-11,9,'#d8502a'],[0,13,'#f2822e'],[2,6,'#ffd25a']]){cx.beginPath();cx.arc(Math.cos(a)*dx,Math.sin(a)*dx,r,0,7);cx.fillStyle=c;cx.fill()}}
  else if(k0==='ice'){cx.rotate(a);cx.fillStyle='#bfe8ff';cx.strokeStyle='#2a6a9a';cx.beginPath();cx.moveTo(16,0);cx.lineTo(0,-8);cx.lineTo(-16,0);cx.lineTo(0,8);cx.closePath();cx.fill();cx.stroke()}
  else{cx.fillStyle='#7fd06a';cx.strokeStyle='#2c5a26';cx.beginPath();cx.arc(0,0,11,0,7);cx.fill();cx.stroke()}
  cx.restore()}
function hpBar(u,x,y){const w=u.k==='boss'?120:52;if(u.hp>=u.max&&u.k!=='boss')return;cx.fillStyle='#2a1a12';cx.fillRect(x-w/2-3,y-3,w+6,13);cx.fillStyle=u.side?'#e8553c':'#6cc24a';cx.fillRect(x-w/2,y,w*Math.max(0,u.hp/u.max),7)}
function actor(u){const name=(u.side?'e-':'u-')+u.k,k=u.side?(u.k==='boss'?1.45:.98+u.lv*.025):.9+u.lv*.025,
    d=u.side?G.E[u.k]:G.U[u.k];let row,fr;
  if(S.phase==='end'){row=0;fr=idle(u.id)}else if(u.act<.42){row=u.up?4:2;fr=Math.min(7,u.act/.42*8|0)}else if(u.moving){row=u.up?3:1;fr=(u.walk/13|0)%8}else{row=u.up?4:2;fr=0}
  if(!u.side&&u.lv>1){cx.globalAlpha=.9;pedestal(u.lv,u.x,u.y+6,.55);cx.globalAlpha=1}
  figure(name,u.x,u.y+12,row,fr,k,u.hit>.04?SIL[name]:u.st>0?FROST[name]:IMG[name]);
  hpBar(u,u.x,u.y-(u.k==='boss'?150:84))}
function unit(u,x,y,i,k=1,alpha=1){cx.globalAlpha=alpha;pedestal(u.lv,x,y+28,k);figure('u-'+u.t,x,y+28,0,idle(i),k*.94);cx.globalAlpha=1}
function draw(){if(!IMG.field)return;cx.setTransform(dpr,0,0,dpr,0,0);cx.drawImage(IMG.field,0,0,720,1280);if(!S)return;
  if(S.phase==='plan'){
    // 次の敵の布陣が見える
    for(const a of[...S.army].sort((p,q)=>p.y-q.y)){const k=a.k==='boss'?1.45:.98+a.lv*.025;figure('e-'+a.k,a.x,a.y+12,0,idle(a.x|0),k)}
    for(const a of S.army){if(a.lv>1)pips(a.lv,a.x,a.y+28)}
    const src=drag?drag.i:sel;
    if(src>=0&&S.units[src])for(let i=0;i<G.SLOTS;i++)if(G.canMerge(S,src,i)){const[x,y,w,h]=cellRect(i,6);cx.fillStyle=`rgba(255,211,92,${.34+Math.sin(time*8)*.14})`;cx.fillRect(x,y,w,h);cx.strokeStyle='#ffd35c';cx.lineWidth=6;cx.strokeRect(x,y,w,h)}
    if(sel>=0&&!drag){const[x,y,w,h]=cellRect(sel,6);cx.strokeStyle='#fff';cx.lineWidth=5;cx.strokeRect(x,y,w,h)}
    for(let i=0;i<G.SLOTS;i++){const u=S.units[i];if(!u)continue;const[x,y]=G.slotXY(i),b=born[i]??1,k=b<.22?.6+b/.22*.55:b<.34?1.15-(b-.22)/.12*.15:1;
      unit(u,x,y,i,k,drag?.i===i&&drag.moved?.3:1);pips(u.lv,x,y+46)}
  }else{[...S.allies,...S.foes].filter(u=>u.hp>0).sort((a,b)=>a.y-b.y).forEach(actor);S.shots.forEach(shot)}
  for(const p of fx){const q=p.t/p.life;cx.globalAlpha=Math.min(1,(1-q)*1.8);
    if(p.k==='dot'){const s=p.size*(1-q*.6);cx.fillStyle=p.color;cx.beginPath();cx.arc(p.x,p.y,s,0,7);cx.fill()}
    else if(p.k==='ring'){cx.beginPath();cx.arc(p.x,p.y,p.r*(.35+q*.65),0,7);if(p.fill){cx.globalAlpha=(1-q)*.45;cx.fillStyle=p.color;cx.fill()}else{cx.lineWidth=10*(1-q)+2;cx.strokeStyle=p.color;cx.stroke()}}
    else{cx.font=`700 ${p.size}px ui,sans-serif`;cx.textAlign='center';cx.lineWidth=6;cx.lineJoin='round';cx.strokeStyle='#2a1a12';cx.strokeText(p.s,p.x,p.y);cx.fillStyle=p.color;cx.fillText(p.s,p.x,p.y)}}
  cx.globalAlpha=1;
  if(drag?.moved&&S.units[drag.i])unit(S.units[drag.i],drag.x,drag.y-30,drag.i,1.12,.95)}

// ---- 表示の更新
const hireBox=$('#hire');
for(const t of G.TYPES){const b=el('button'),p=el('span');portrait(p,t,56,66);const d=el('div');d.append(el('small',{textContent:G.U[t].name}),el('em',{innerHTML:`<i></i>${G.U[t].cost}`}));b.append(p,d);b.dataset.t=t;b.setAttribute('aria-label',G.U[t].name+'を雇う');
  b.onclick=()=>{if(!S||!planning())return;if(G.hire(S,t)<0){se('tap1',.5);toast(S.units.every(u=>u)?'布陣がいっぱいです。重ねて合体しよう':'金貨が足りません')}else{sel=-1;events()}};hireBox.append(b);
  const li=el('li'),q=el('span');portrait(q,t,66,76);const w=el('div');w.append(el('b',{textContent:`${G.U[t].name}（${G.U[t].role}）`}),el('p',{textContent:G.U[t].desc}));li.append(q,w);$('#codex').append(li)}
function hud(){const plan=S.phase==='plan',sig=[S.wave,S.lives,S.gold,S.phase,S.called,S.units.map(u=>!!u).join(''),S.endless,speed].join();
  if(sig!==hud.last){hud.last=sig;$('#wave').textContent=S.wave;$('#of').textContent=S.endless?'':'/'+G.LAST;$('#life').textContent=S.lives;$('#gold').textContent=S.gold;$('#fast').textContent='×'+speed;
    const full=S.units.every(u=>u);for(const b of hireBox.children)b.disabled=!plan||full||S.gold<G.U[b.dataset.t].cost;
    $('#fight').disabled=!plan||!S.units.some(u=>u);$('#fight').textContent=plan?'戦え！':'戦闘中';$('#rally').hidden=plan||S.called||S.phase==='end'}
  tip()}
function tip(){const e=$('#tip');let s='';
  if(S.phase==='plan'){
    if(sel>=0&&S.units[sel]){const u=S.units[sel],v=G.statOf(S,u.t,u.lv);s=`${G.U[u.t].name}　${u.lv}段　体力${Math.round(v.hp)}　攻撃${Math.round(v.dmg)}\n${G.U[u.t].desc}`}
    else if(R.tut<2){const n=S.units.filter(u=>u).length;let pair=false;for(let a=0;a<G.SLOTS&&!pair;a++)for(let b=0;b<G.SLOTS;b++)if(G.canMerge(S,a,b)){pair=true;break}
      if(n<3&&S.wave===1)s='下の顔ボタンで、兵を雇おう';else if(pair&&R.tut===0)s='同じ兵どうしを指で重ねると\n1段強くなる';else if(S.wave===1)s='準備ができたら「戦え！」'}}
  e.hidden=!s;if(e.textContent!==s){e.textContent=s;e.style.whiteSpace='pre-line'}}

function loop(now){const dt=Math.min(.1,(now-prev)/1000||0);prev=now;
  if(S&&body.dataset.s==='game'){
    if(!paused()){const d=dt*(S.phase==='plan'?1:speed);acc+=d;let n=0;while(acc>=G.STEP&&n++<12){G.step(S);acc-=G.STEP;if(S.ev.length)events();if(paused())break}
      time+=d;born=born.map(a=>a+d)}
    const fd=dt*(S.phase==='plan'?1:speed);for(const p of fx){p.t+=fd;if(p.vx!=null){p.x+=p.vx*fd;p.y+=p.vy*fd;p.vy+=p.g*fd}}fx=fx.filter(p=>p.t<p.life);if(fx.length>260)fx.splice(0,fx.length-260);
    hud();draw()}
  requestAnimationFrame(loop)}

// ---- 指の操作
const point=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*720,(e.clientY-r.top)/r.height*1280]};
const slotAt=(x,y)=>{const L=G.LAY,i=Math.floor((x-L.gx)/L.cw),j=Math.floor((y-L.gy)/L.ch);return i>=0&&i<L.cols&&j>=0&&j<L.rows?j*L.cols+i:-1};
const barTop=()=>$('#bar').getBoundingClientRect().top;
function tut(n){if(R.tut<n){R.tut=n;store.set('toride_rec',R)}}
function act(a,b){const r=G.move(S,a,b);if(r==='merge')tut(1);if(r)events();return r}
cv.addEventListener('pointerdown',e=>{if(!S||!planning())return;const[x,y]=point(e),i=slotAt(x,y);if(i>=0&&S.units[i]){drag={i,x,y,sx:x,sy:y,moved:false,id:e.pointerId};cv.setPointerCapture(e.pointerId)}else if(i>=0&&sel>=0){act(sel,i);sel=-1}else sel=-1});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const[x,y]=point(e);drag.x=x;drag.y=y;if(Math.hypot(x-drag.sx,y-drag.sy)>14&&!drag.moved){drag.moved=true;sel=-1;$('#sell').classList.add('on');$('#sell b').textContent=`+${G.refund(S.units[drag.i].t,S.units[drag.i].lv)} 金貨`}
  if(drag.moved)$('#sell').classList.toggle('over',e.clientY>barTop())});
function drop(e,cancel){if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;$('#sell').classList.remove('on','over');if(cancel||!S||!S.units[d.i])return;
  if(!d.moved){if(sel>=0&&sel!==d.i&&G.canMerge(S,sel,d.i)){act(sel,d.i);sel=-1}else{sel=sel===d.i?-1:d.i;se('tap1')}return}
  if(e.clientY>barTop()){G.sell(S,d.i);events();return}const to=slotAt(...point(e));if(to>=0)act(d.i,to)}
cv.addEventListener('pointerup',e=>drop(e));cv.addEventListener('pointercancel',e=>drop(e,true));

$('#fight').onclick=()=>{if(!S||!planning())return;save();sel=-1;drag=null;if(G.fight(S)){tut(1);if(S.wave>=2)tut(2);events()}};
$('#rally').onclick=()=>{if(S&&!paused()&&G.rally(S))events()};
$('#fast').onclick=()=>{speed=speed===1?2:speed===2?3:1;se('tap1')};
$('#pause').onclick=()=>{save();sel=-1;open('menu')};
$('#quit').onclick=()=>{save();$$('dialog[open]').forEach(close);title()};
$('#start').onclick=()=>{if(!$('#cont').hidden&&!confirm('途中の戦いは消えます。はじめから出陣しますか?'))return;se('start1');start()};
$('#daily').onclick=()=>{if(!$('#cont').hidden&&!confirm('途中の戦いは消えます。今日の戦いをはじめますか?'))return;se('start1');start(today())};
$('#cont').onclick=()=>{const j=store.get('toride_run');if(j)begin(G.thaw(j))};
$('#again').onclick=()=>start(S?.day?today():'');
$('#home').onclick=()=>{close($('#result'));title()};
$('#endless').onclick=()=>{S.over=false;S.won=false;S.endless=true;S.wave++;S.army=G.formation(S);close($('#result'));save()};
$('#share').onclick=async()=>{const t=`合体砦 ${S.day?'今日の戦い '+S.day:''} 第${S.wave}戦 / スコア ${S.score.toLocaleString()}\n${location.origin+location.pathname}`;
  try{if(navigator.share)await navigator.share({text:t});else{await navigator.clipboard.writeText(t);toast('結果をコピーしました')}}catch{}};
$$('[data-open]').forEach(b=>b.onclick=()=>{se('tap1');open(b.dataset.open);if(b.dataset.open==='rank')showRank(S?.day?'day':'all');if(b.dataset.open==='acct')acct()});
$$('[data-close]').forEach(b=>b.onclick=()=>{se('tap1');close(b.closest('dialog'))});
for(const k of['bgm','se','nums','vib']){const e=$('#'+k),c=e.type==='checkbox';e[c?'checked':'value']=O[k];e.oninput=()=>{O[k]=c?e.checked:+e.value;store.set('toride_opt',O);vol()}}
addEventListener('visibilitychange',()=>{vol();if(document.hidden&&S&&!S.over&&body.dataset.s==='game'){save();if(!$('dialog[open]'))open('menu')}});
addEventListener('keydown',e=>{if(!S||paused())return;if(e.key===' '){e.preventDefault();$(S.phase==='plan'?'#fight':'#rally').click()}});

// ---- LapBitアカウント(通信の部品は必要になったら読み込む)
let N=null,me=null,netP,mode='login';
const net=()=>netP||=import('./net.js').then(m=>(N=m,new Promise(res=>{let first=true;m.init(u=>{me=u;label();if(u&&!u.incomplete)sync();if($('#acct').open)acct();if(first){first=false;res(m)}})}))).catch(e=>{netP=null;throw e});
const label=()=>$('#acctb').textContent=me&&!me.incomplete?`${me.username} さん`:'LapBitアカウントでログイン';
async function sync(){try{await net();if(!me||me.incomplete||!R.best)return;await N.push(R.best,R.wave);const d=today();if(R.day[d])await N.pushDay(d,R.day[d])}catch{}}
async function acct(){$('.err').textContent='';try{await net()}catch{$('.err').textContent='通信できませんでした。接続を確認してください';return}
  const inn=me&&!me.incomplete;$('#af').hidden=inn;$('#am').hidden=!inn;if(inn)$('#aname').textContent=`${me.username} さんとしてログイン中`;else tab(me?.incomplete?'name':mode)}
function tab(m){mode=m;$$('[data-a]').forEach(b=>b.setAttribute('aria-selected',b.dataset.a===m));$('.f.n').hidden=m==='login';$('.f.e').hidden=$('.f.p').hidden=m==='name';$('#forgot').hidden=m!=='login';$('#ago').textContent=m==='login'?'ログイン':m==='new'?'アカウントを作る':'ユーザー名を決める'}
$$('[data-a]').forEach(b=>b.onclick=()=>tab(b.dataset.a));
$('#af').onsubmit=async e=>{e.preventDefault();const b=$('#ago'),er=$('.err');er.textContent='';b.disabled=true;
  try{await net();me=mode==='login'?await N.login($('#ae').value,$('#ap').value):mode==='new'?await N.register($('#an').value,$('#ae').value,$('#ap').value):await N.complete($('#an').value);label();if(!me.incomplete)sync();$('#ap').value='';acct()}catch(x){er.textContent=N?N.msg(x):'通信できませんでした'}b.disabled=false};
$('#forgot').onclick=async()=>{try{await net();await N.resetPw($('#ae').value);toast('再設定のメールを送りました')}catch(x){$('.err').textContent=N?N.msg(x):'通信できませんでした'}};
$('#out').onclick=async()=>{await N.logout();me=null;label();acct()};
let rk='all';
async function showRank(k){rk=k;$$('[data-r]').forEach(b=>b.setAttribute('aria-selected',b.dataset.r===k));const ol=$('#rank ol'),note=$('#rank .note'),mine=$('#mine');ol.textContent=mine.textContent='';note.textContent='読み込んでいます';
  try{await net();const r=await N.ranking(k,today());if(rk!==k)return;note.textContent=r.list.length?'':'まだ記録がありません';
    r.list.forEach(x=>{const li=el('li');li.append(el('span',{textContent:x.name}),el('b',{textContent:x.score.toLocaleString()}));ol.append(li)});
    mine.textContent=r.mine?`あなた: ${r.mine.rank}位 ${r.mine.score.toLocaleString()}`:me&&!me.incomplete?'':'ログインすると、記録がランキングにのります'}
  catch(e){if(rk===k)note.textContent=N?N.msg(e):'通信できませんでした'}}
$$('[data-r]').forEach(b=>b.onclick=()=>showRank(b.dataset.r));

// ---- 起動
let done=0;
Promise.all([...NAMES.map(n=>loadImg(n).then(()=>$('#load u').style.width=++done/NAMES.length*100+'%')),document.fonts.load('700 20px ui').catch(()=>{}),document.fonts.load('40px head').catch(()=>{})])
  .then(()=>{for(const k of NAMES.slice(2)){SIL[k]=tinted(IMG[k],'rgba(255,255,255,.7)');FROST[k]=tinted(IMG[k],'rgba(80,170,255,.45)')}
    title();requestAnimationFrame(loop);net().catch(()=>{})})
  .catch(n=>{$('#load p').textContent='読み込めませんでした。ページを開き直してください'});
if(location.hostname==='localhost')window.__t={get S(){return S},G,begin,events,open};
