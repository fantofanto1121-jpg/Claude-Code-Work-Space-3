// ---- 遊ぶ画面
const load={billiards:()=>import('./g_billiards.js'),golf:()=>import('./g_golf.js'),hockey:()=>import('./g_hockey.js'),pong:()=>import('./g_pong.js')};
V.play=a=>{const e=document.createElement('div');view=new Match(e,a);return e};
class Match{
  constructor(el,a){this.el=el;this.a=a;this.g=a.g;this.mode=a.mode;this.seat=0;this.over=false;this.start()}
  async start(){const a=this.a;let link=null;
    if(this.mode==='online'){this.el.className='scr play';this.el.innerHTML='<div class="cn"><p class="big">相手とつないでいます</p><button class="btn" id="cx">やめる</button></div>';$('#cx',this.el).onclick=()=>this.menu();
      try{link=await this.connect(a.room)}catch(x){if(this.dead)return;toast(x?.jp||net.msg(x));return go('sport',{g:this.g},true)}if(this.dead)return link.close();this.link=link}
    const m=await load[this.g]().catch(()=>null);if(this.dead)return;if(!m){toast('読み込めませんでした。もう一度お試しください');return go('sport',{g:this.g},true)}this.boot(m,link)}
  boot(m,link){const a=this.a,el=this.el,g=this.g,mine=me?.username||'あなた';this.names=this.mode==='cpu'?[mine,'CPU レベル'+(a.level+1)]:this.mode==='online'?this.room.names:this.mode==='solo'?[mine]:['プレイヤー1','プレイヤー2'];
    const uid=i=>this.mode==='online'?this.room.players[i]:i===0&&this.mode!=='local'?me?.uid:null,pl=i=>`<div class="pl p${this.pos(i)}" data-i="${i}">${uid(i)?avU(uid(i)):''}<div class="w"><b>${esc(this.names[i])}</b><div class="inf"></div></div></div>`;
    el.className=`scr play g-${g} m-${this.mode}`;el.innerHTML=`${this.names.map((_,i)=>pl(i)).join('')}<button class="ib mn" aria-label="メニュー"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button><div class="clk num" hidden></div><div class="ui"></div><div class="msgs"></div>`;
    [0,1].forEach(i=>uid(i)&&(i===this.seat&&me?avP(me)&&paintIcon(me.uid):fillIcon(uid(i))));$('.mn',el).onclick=()=>{play('tap');this.menu()};
    this.goalN=this.mode==='online'?(this.room.opt||(g==='hockey'?7:11)):goalOf(g);play('start',.7);
    const c={el,ui:$('.ui',el),mode:this.mode,level:a.level||0,seat:this.seat,names:this.names,link,S,opt:{goal:this.goalN},snd:play,toast,mine:i=>this.mode==='local'||this.mode==='solo'||i===this.seat,info:(i,t)=>{const e=$(`.pl[data-i="${i}"] .inf`,el);if(e)e.innerHTML=t},turn:i=>$$('.pl',el).forEach(e=>e.classList.toggle('turn',+e.dataset.i===i)),clock:n=>{const e=$('.clk',el);e.hidden=!n;if(n){e.textContent=n;e.classList.toggle('low',n<11)}},msg:(t,sm)=>this.msg(t,sm),end:(w,d,x)=>this.end(w,d,x)};
    this.game=new m.Game(c);window.__g=this.game}
  pos(i){return i===this.seat?0:1}
  msg(t,sm){const b=$('.msgs',this.el);if(!b)return;b.innerHTML=`<div class="msg ${sm||[...t].length>7?'sm':''}">${esc(t)}</div>`;clearTimeout(this.mt);this.mt=setTimeout(()=>b.innerHTML='',1500)}
  // 部屋の状態を見張り、つながるのを待つ
  connect(id){return new Promise((ok,ng)=>{let link=null;const rt=['hockey','pong'].includes(this.g);const no=t=>ng({jp:t});
    this.un=net.watchRoom(id,r=>{if(this.dead)return;if(!r){if(!link)no('対戦が取り消されました');return}const first=!this.room;this.room=r;this.seat=r.players.indexOf(me.uid);if(first){if(r.status!=='playing')return no('この対戦は終わっています');link=new net.Link(r,rt,{open:()=>ok(link),fail:()=>{this.lost=true;net.flagDraw(id,this.seat).catch(()=>{});link.close();no('相手と直接つなげませんでした。別の回線で試すか、ビリヤードかミニゴルフをお試しください')},lost:()=>{if(this.over||this.dead)return;this.lost=true;toast('相手との接続が切れました。確かめています');net.flagDraw(id,this.seat).catch(()=>{})},error:e=>toast(net.msg(e))});
        this.iv=setInterval(()=>{const r=this.room;if(r.status!=='playing'||this.fin)return;const my=r['h'+this.seat]?.toMillis?.()||0,op=r['h'+(1-this.seat)]?.toMillis?.()||0;if(my-op>28000)this.settle(this.seat,'left')},3000)}
      if(r.status==='playing'&&r.d0&&r.d1&&!this.fin)this.settle(-1,'draw');if(r.status==='done')this.result(r)})})}
  async settle(w,why){if(this.fin)return;this.fin=true;try{await net.finish(this.room.id,w,why)}catch(e){console.warn(e);this.fin=false}}
  end(w,detail,x={}){if(this.over)return;this.over=true;this.detail=detail;this.x=x;
    if(this.mode==='online'){if(x.total&&net.solo)net.solo('golf',{best:x.total}).catch(()=>{});if(w===-1)net.flagDraw(this.room.id,this.seat).catch(()=>{});else if(w!==this.seat)this.settle(w,'end');else if(this.room.status==='done')this.result(this.room);else setTimeout(()=>{if(!this.shown&&!this.dead)toast('結果をまとめています')},2500);return}
    this.show(w)}
  async result(r){if(this.shown||this.dead)return;if(r.reason==='end'&&!this.detail&&!this.wt){this.wt=1;setTimeout(()=>this.result(r),14000);return}if(this.rs)return;if(r.reason==='end'&&!this.detail&&this.wt===1){this.wt=2}this.rs=1;this.over=true;const o=me.st[this.g],b=o.rating;let n=o;if(r.rated)try{n=me.st[this.g]=await net.stat(this.g,me.uid)}catch{}const why={left:'相手の接続が切れました',resign:r.winner===this.seat?'相手がやめました':'途中でやめました',draw:'引き分け'}[r.reason];this.show(r.winner,why||this.detail,r.rated?[b,n.rating]:null)}
  async show(w,detail=this.detail,rt){if(this.shown||this.dead)return;this.shown=true;const cpu=this.mode==='cpu',solo=this.mode==='solo',win=w===this.seat,g=this.g;let extra='';const T=this.x?.total,oldB=me?.st?.golf?.best;
    if((cpu||solo)&&me){const u={};if(cpu&&win)u.pts=this.a.level+1;if(T)u.best=T;if(u.pts||u.best)net.solo(g,u).catch(e=>console.warn(e));if(u.pts)extra+=`<p class="pt">CPU戦ポイント <b class="num">+${u.pts}</b></p>`;if(T&&(!oldB||T<oldB))extra+='<p class="pt">自己ベスト更新</p>'}
    const t=solo?'ホールアウト':w===-1?'引き分け':this.mode==='local'?`${this.names[w]}の勝ち`:win?'勝ち':'負け';if(!solo)play(this.mode==='local'||win?'win':'lose',.8);else play('win',.8);if(win||this.mode==='local')play('cheer',.4);
    if(g==='golf'&&this.game?.card){const s=this.game.card();extra+=`<table class="card num"><tr><th></th>${s[0].map((_,i)=>`<th>${i+1}</th>`).join('')}<th>計</th></tr>${this.names.map((n,i)=>`<tr><th>${esc(n.slice(0,6))}</th>${s[i].map(v=>`<td>${v}</td>`).join('')}<td><b>${s[i].reduce((a,b)=>a+b,0)}</b></td></tr>`).join('')}</table>`}
    if(rt)extra+=`<p class="rt num">レート ${rt[0]} → <b>${rt[1]}</b></p>`;
    const v=await dialog(`<h2>${t}</h2><p>${esc(detail||'')}</p>${extra}<button class="btn main" data-v="again">${this.mode==='online'?(this.room.rated?'次の相手を探す':'フレンドの画面へ'):'もう一度'}</button><button class="btn text" data-v="home">種目の画面へ</button>`,{force:true,cls:'res '+(solo||this.mode==='local'?'':win?'win':w===-1?'':'lose')});if(this.dead)return;
    if(v==='again')this.mode==='online'?go(this.room.rated?'seek':'friends',{g},true):go('play',{...this.a},true);else if(v==='home')go('sport',{g},true)}
  async menu(){if(this.shown)return;const on=this.mode==='online',st=this.game?.st;if(!on&&st)st.pause=true;const v=await dialog(`<h2>${on?'メニュー':'一時停止'}</h2><label class="set"><div>効果音</div><input type="checkbox" class="sw" id="ms" ${S.soundOn?'checked':''}></label><label class="set"><div>BGM</div><input type="checkbox" class="sw" id="mb" ${S.bgmOn?'checked':''}></label><button class="btn main" data-v="">続ける</button>${on?'':'<button class="btn" data-v="re">最初からやり直す</button>'}<button class="btn text" data-v="q">${on&&this.room?.rated?'やめる(負けになります)':'やめる'}</button>`,{open:setTimeout(()=>{$('#ms').onchange=e=>setS('soundOn',e.target.checked);$('#mb').onchange=e=>setS('bgmOn',e.target.checked)})});if(st)st.pause=false;if(this.dead)return;
    if(v==='re')go('play',{...this.a},true);if(v==='q'){if(on&&this.room?.status==='playing'){this.over=this.shown=true;await this.settle(1-this.seat,'resign')}go('sport',{g:this.g},true)}}
  destroy(){this.dead=true;clearInterval(this.iv);clearTimeout(this.mt);this.link?.close();this.un?.();this.game?.destroy()}
}
