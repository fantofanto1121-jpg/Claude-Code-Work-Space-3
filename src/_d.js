// ---- 遊ぶ画面
V.play=a=>{const e=document.createElement('div');e.className='scr play';view=new Run(e,a);return e};
const wait=t=>new Promise(r=>setTimeout(r,t));
class Run{
  constructor(el,a){this.el=el;this.a=a;this.day=a.mode==='day';this.score=0;this.n=0;this.life=3;this.chain=0;this.bestChain=0;this.log=[];this.hold=false;this.state='load';
    el.innerHTML=`<div class="hud"><div class="sc"><b class="num" id="sc">0</b><small id="rv"></small></div><div class="lf">${this.day?'<b class="num" id="cn">1/10</b>':'<i></i><i></i><i></i>'}</div></div><button class="ib mn" aria-label="メニュー"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button><div class="odai"></div><div class="ok" hidden>合格圏</div><div class="mask"><span>勘で止める</span></div><div class="jd"></div><div class="hint">押しているあいだ進む</div><div class="ld">準備しています</div>`;
    $('.mn',el).onclick=()=>{play('tap');this.menu()};const dn=e=>{if(e.target.closest?.('.mn'))return;if(e.button>0)return;e.preventDefault?.();this.down()},up=()=>this.up();
    el.addEventListener('pointerdown',dn);this.off=[];const on=(t,n,f)=>{t.addEventListener(n,f);this.off.push(()=>t.removeEventListener(n,f))};on(window,'pointerup',up);on(window,'pointercancel',up);on(window,'blur',up);on(window,'keydown',e=>{if(e.code==='Space'&&!e.repeat&&modal.hidden){e.preventDefault();this.down()}});on(window,'keyup',e=>{if(e.code==='Space')up()});el.addEventListener('contextmenu',e=>e.preventDefault());
    this.start()}
  async start(){const m=await import('./game.js').catch(()=>null);if(this.dead)return;if(!m){toast('読み込めませんでした。もう一度お試しください');return go('home',null,true)}this.m=m;
    this.r=m.rng(this.day?m.hash('giri'+this.a.day):Math.random()*2**31|0);this.G=new m.Game({el:this.el,S,snd:play,vibe,tick:dt=>this.tick(dt)});this.bag=[];this.seq=[];this.seeds=[];this.G.ready(this.peek(0),this.sd(0)).catch(()=>{});
    if(!this.day&&S.rival)net.rivals().then(l=>{this.rv=l.sort((a,b)=>a.best-b.best);this.hud()}).catch(()=>{});this.next()}
  // 8種類をひと回りずつ混ぜて出す
  peek(i){while(this.seq.length<=i){if(!this.bag.length){this.bag=[...ORDER];for(let j=7;j>0;j--){const k=this.r()*(j+1)|0;[this.bag[j],this.bag[k]]=[this.bag[k],this.bag[j]]}if(!this.seq.length){/* 最初はわかりやすいお題から */const e=['tea','car','chest'].find(x=>this.bag[0]===x);if(!e){const i=this.bag.indexOf(['tea','car','chest'][this.r()*3|0]);[this.bag[0],this.bag[i]]=[this.bag[i],this.bag[0]]}}else if(this.bag[0]===this.seq[this.seq.length-1])this.bag.push(this.bag.shift())}this.seq.push(this.bag.shift())}return this.seq[i]}
  sd(i){const r=this.m.rng(this.sd0??=this.r()*2**31|0);let v;for(let j=0;j<=i;j++)v=r()*2**31|0;return v}
  async next(){if(this.dead)return;if(this.day?this.n>=10:this.life<=0)return this.finish();const i=this.n++,k=this.peek(i),el=this.el;this.k=1+Math.min(1.2,i*.05);this.line=Math.min(.9,.55+i*.022);this.blind=i>=9&&this.r()<.28||this.day&&i===9;
    this.state='load';const w=setTimeout(()=>$('.ld',el).classList.add('on'),250);let o;try{o=await this.G.show(k,this.sd(i))}catch(e){console.warn(e);clearTimeout(w);if(this.dead)return;this.fails=(this.fails||0)+1;if(this.fails>3){toast('通信できませんでした。接続を確認してください');return go('home',null,true)}$('.ld',el).classList.add('on');await wait(900);this.n--;return this.next()}
    clearTimeout(w);if(this.dead)return;$('.ld',el).classList.remove('on');this.o=o;this.k0=k;this.lp=o.loop?loop(o.loop[0]):null;this.passed=false;$('.jd',el).innerHTML='';$('.ok',el).hidden=true;el.classList.remove('dark');
    $('.odai',el).innerHTML=`<b>${ODAI[k][0]}</b>${this.blind?'<small>途中で見えなくなります</small>':''}`;$('.hint',el).classList.toggle('on',i<2);this.hud();this.state='ready';this.G.state='ready';{const f=j=>this.G.ready(this.peek(j),this.sd(j));f(i+1).then(()=>f(i+2)).catch(()=>{})}if(this.hold)this.go()}
  hud(){const el=this.el;$('#sc',el).textContent=this.score.toLocaleString();if(this.day)$('#cn',el).textContent=`${this.n}/10`;else $$('.lf i',el).forEach((x,i)=>x.classList.toggle('x',i>=this.life));const r=this.rv?.find(p=>p.best>this.score);$('#rv',el).textContent=this.day?'今日の10本':r?`あと${(r.best-this.score+1).toLocaleString()}で ${r.username} を抜く`:this.rv?.length?'いまトップです':''}
  down(){this.hold=true;if(this.skip){this.skip();this.hold=false}if(this.state==='ready')this.go()}
  up(){this.hold=false;if(this.state==='run'&&this.held){this.held=false;this.lp?.set(0,1)}}
  go(){this.state='run';this.held=true;this.G.state='run';this.acc=0;$('.hint',this.el).classList.remove('on')}
  tick(dt){const o=this.o;if(!o)return;
    if(this.state==='run'){this.acc+=dt;let done=false;while(this.acc>=1/120){this.acc-=1/120;done=o.step(1/120,this.held,this.k);if(o.p>=1)break;if(done&&!this.held)break;done=false}
      if(this.lp)this.held||o.vol()>.03?this.lp.set(o.loop[1]*o.vol(),o.rate()):this.lp.set(0,1);
      if(!this.passed&&o.p>=this.line){this.passed=true;if(S.lineHint){$('.ok',this.el).hidden=false;play('point',.5)}vibe(12)}
      if(this.blind&&this.held&&o.p>Math.max(.45,this.line-.22))this.el.classList.add('dark');
      if(o.p>=1)this.judge(true);else if(done&&!this.held)this.judge(false)}
    else if(this.state==='over'){this.ot+=dt;o.over(dt,this.ot)}
    else if(this.state==='judge'||this.state==='ready')o.idle?.(dt)}
  async judge(over){this.hold=false;const el=this.el,o=this.o,p=o.p;this.lp?.stop();el.classList.remove('dark');const miss=over||p<this.line;let t,c='',pts=0,g='';
    if(over){t='アウト';c='bad';g='やりすぎ';this.state='over';this.G.state='over';this.ot=0}
    else{this.state='judge';this.G.state='judge';const q=(p-.5)/.5;g=`${ODAI[this.k0][2]} ${o.gap(p)}`;if(miss){t='はやすぎ';c='bad'}else{pts=Math.round(100*q*q);if(p>=.97){this.chain++;pts=(pts+50)*Math.min(5,this.chain);t='神ぎり';c='kami'}else{this.chain=0;[t,c]=p>=.93?['ぎりぎり','good']:p>=.85?['おしい','']:['セーフ','']}}}
    if(miss){this.chain=0;this.life--;vibe(over?[60,40,90]:50);if(!over)play('lose',.6)}else{play(c==='kami'?'win':'cup',c==='kami'?.8:.9);if(c==='kami'){vibe([15,30,15]);play('cheer',.3)}}
    this.bestChain=Math.max(this.bestChain,this.chain);this.score+=pts;this.log.push({k:this.k0,p,miss,over,g:over?'':o.gap(p),pts});$('.ok',el).hidden=true;
    if(over)await wait(260);if(this.dead)return;$('.jd',el).innerHTML=`<div class="${c}"><b>${t}</b><span class="num">${g}</span>${pts?`<em class="num">+${pts}${this.chain>1?`<small>${this.chain}連続</small>`:''}</em>`:''}</div>`;this.hud();await Promise.race([wait(over?1300:c==='kami'?1200:950),new Promise(r=>setTimeout(()=>this.skip=r,420))]);this.skip=null;while(!modal.hidden&&!this.dead)await wait(200);this.next()}
  async finish(){this.state='end';this.lp?.stop();const best=me?.st?.best||0,ok=this.log.filter(l=>!l.miss).sort((a,b)=>b.p-a.p)[0];let rank=0,saved=true;
    try{if(this.day){await net.endDay(this.a.day,this.score);dayRec[this.a.day]={score:this.score,done:true};const r=await net.ranking('day',this.a.day);rank=r.rank}else if(this.score>0){await net.save(this.score,this.bestChain);if(this.score>best){const r=await net.ranking('best');rank=r.rank}}}catch(e){console.warn(e);saved=false}
    if(this.dead)return;const nb=!this.day&&this.score>best;play(nb||this.day?'win':'lose',.7);
    const v=await dialog(`<p class="rl">${this.day?'今日の10本':nb?'自己ベスト更新':'結果'}</p><p class="rs num">${this.score.toLocaleString()}</p>${rank?`<p class="rk1">${this.day?'今日':'全体'}で <b class="num">${rank}</b> 位</p>`:!this.day&&!nb?`<p class="rk1">自己ベスト <b class="num">${best.toLocaleString()}</b></p>`:''}${saved?'':'<p class="err">記録を保存できませんでした。接続を確認してください。</p>'}<ol class="lg" aria-label="1本ごとの結果">${this.log.map(l=>`<li class="${l.miss?'m':l.p>=.97?'k':''}" style="--p:${Math.round(Math.max(0,(Math.min(1,l.p)-.5)*200))}%" title="${ODAI[l.k][1]}"></li>`).join('')}</ol>${ok?`<p class="bg">いちばんのぎりぎり<br><b>${ODAI[ok.k][1]}　${ODAI[ok.k][2]} ${ok.g}</b></p>`:''}<button class="btn main" data-v="${this.day?'rank':'again'}">${this.day?'今日の順位を見る':'もう一度'}</button><div class="row2"><button class="btn" data-v="share">結果を送る</button><button class="btn" data-v="home">ホーム</button></div>`,{force:true,cls:'res'});if(this.dead)return;
    if(v==='share'){const t=`「ぎりぎり」${this.day?`今日の10本(${this.a.day.slice(5).replace('-','/')})`:''}で${this.score.toLocaleString()}点。${ok?`${ODAI[ok.k][1]}は${ODAI[ok.k][2]}${ok.g}。`:''}`;try{if(navigator.share)await navigator.share({text:t,url:location.origin});else{await navigator.clipboard.writeText(t+' '+location.origin);toast('結果をコピーしました')}}catch{}return go('home',null,true)}
    if(v==='again')go('play',{...this.a},true);else if(v==='rank')go('ranking',{t:'day'},true);else go('home',null,true)}
  async menu(){if(this.state==='end'||!modal.hidden)return;if(this.state==='run')this.up();const v=await dialog(`<h2>一時停止</h2><label class="set"><div>効果音</div><input type="checkbox" class="sw" id="ms" ${S.soundOn?'checked':''}></label><label class="set"><div>BGM</div><input type="checkbox" class="sw" id="mb" ${S.bgmOn?'checked':''}></label><button class="btn main" data-v="">続ける</button>${this.day?'':'<button class="btn" data-v="re">最初からやり直す</button>'}<button class="btn text" data-v="q">${this.day?'やめる(今日は0点になります)':'やめる'}</button>`,{open:setTimeout(()=>{$('#ms').onchange=e=>setS('soundOn',e.target.checked);$('#mb').onchange=e=>setS('bgmOn',e.target.checked)})});if(this.dead)return;if(v==='re')go('play',{...this.a},true);if(v==='q')go('home',null,true)}
  destroy(){this.dead=true;this.lp?.stop();this.off?.forEach(f=>f());this.G?.destroy()}
}
// ---- 起動
for(const t of['gesturestart','dblclick'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
document.fonts?.load('40px Logo');document.fonts?.load('700 40px Num');
cur='welcome';history.replaceState({n:cur},'');draw();
const sp=$('#splash');if(sessionStorage.gg_s)sp.remove();else{sessionStorage.gg_s=1;setTimeout(()=>{sp.classList.add('off');setTimeout(()=>sp.remove(),450)},750)}
initNet();window.__gg={go,get view(){return view}};
const idle=window.requestIdleCallback||(f=>setTimeout(f,400));addEventListener('load',()=>idle(()=>import('./game.js').then(m=>m.warm()).catch(()=>{})));
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
