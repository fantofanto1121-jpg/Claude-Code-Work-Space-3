// ---- 対局画面
let worker=null,wid=0;function cpuThink(d){return new Promise((res,rej)=>{worker??=new Worker('worker.js',{type:'module'});const id=++wid;worker.onmessage=e=>{if(e.data.id===id)e.data.error?rej(e.data.error):res(e.data)};worker.onerror=()=>rej('worker');worker.postMessage({...d,id})})}
const stopThink=()=>{wid++;worker?.terminate();worker=null};
const REASON={five:'五が並びました',full:'引き分け',count:'終局',mate:'チェックメイト',stale:'ステイルメイト',three:'同じ局面が3回',fifty:'50手ルール',few:'駒不足',loop:'同じ形のくり返し',long:'手数の上限',resign:'投了',time:'時間切れ'};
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
    if(!this.opt&&S.showLegalMoves&&g.t===0&&!g.line&&this.myTurn())for(let s=0;s<225;s++)if(!g.b[s]&&M.forbidden(g.b,s))this.sqs[s].classList.add('ng');
    if(!g.line){$$('.wl',this.grid).forEach(x=>x.remove());this.els.forEach(e=>e.classList.remove('win'))}
    else if(!$('.wl',this.grid)){const G=this.geo,p=g.line.map(s=>this.xy(s)),[x0,y0]=p[0],[x1,y1]=p.at(-1),d=document.createElement('div');d.className='wl';d.style.left=`calc(var(--c)*${(x0+.5)*G.cw})`;d.style.top=`calc(var(--c)*${(y0+.5)*G.ch})`;d.style.width=`calc(var(--c)*${Math.hypot(x1-x0,y1-y0)*G.cw})`;d.style.rotate=`${Math.atan2(y1-y0,x1-x0)}rad`;this.grid.append(d);g.line.forEach(s=>this.els.get(s)?.classList.add('win'))}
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
    const show=x=>{if(x>=0&&!this.opt&&this.g.t===0&&!this.g.b[x]){const why=M.forbidden(this.g.b,x);if(why)toast(`${why}の禁じ手なので、黒はここに打てません`)}if(x<0||!this.g.can?.(this.g.name(x))&&!(this.g.can===undefined&&this.legal().includes(M.name(x)))){this.ghost?.remove();this.ghost=null;return}if(this.ghost?.s===x)return;this.ghost?.remove();const d=document.createElement('div');d.className='pc ghost';d.s=x;U.look(d,this.g.t+1,x);this.place(d,x);this.grid.append(d);this.ghost=d};show(s);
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
  apply(m,fast){this.sc=null;this.ghost?.remove();this.ghost=null;const cap=U.isCap?.(m,this.g);this.g.push(m);if(m==='pass'){play('tap');if(!this.g.ended?.())this.msg('パス')}else{this.sync2(U.squares(m,this.g).at(-1),fast?1:0);setTimeout(()=>play('put'+(1+Math.random()*3|0),cap?1:.85),fast?0:U.moves?170:60);if(U.check&&U.check(this.g)>=0&&!this.g.result())setTimeout(()=>{if(!this.over&&!this.dead)this.msg('チェック')},330)}this.paint();if(S.showThreat&&!this.g.line&&this.mode!=='puzzle'){const t=M.shapeOf(this.g.b,M.sq(m),this.opt);if(t)setTimeout(()=>{if(!this.dead&&!this.over)this.msg(t)},230)}}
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
