import PZ from './puzzles.js';
const done=()=>new Set(LS.get('pz',[]));
const TIER=[[2,'初級','あと2手'],[3,'中級','あと3手'],[4,'上級','4手以上']];
const nextPz=from=>{const d=done();for(let k=0;k<PZ.length;k++){const i=(from+k)%PZ.length;if(!d.has(i))return i}return from%PZ.length};
V.puzzle=()=>{const d=done(),e=page('詰め五目',`<p class="note">黒番です。四を打ち続けて、五を作ってください。</p><div class="pzsum"><b class="num">${d.size}</b><span class="num">/ ${PZ.length} 問を解きました</span></div><div class="meter"><i style="width:${d.size/PZ.length*100}%"></i></div><button class="btn main wide" id="go">${d.size===PZ.length?'最初から解き直す':'次の問題を解く'}</button>${TIER.map(([n,t,s])=>`<h3>${t}　${s}</h3><div class="pzg">${PZ.map((p,i)=>(n===4?p.n>=4:p.n===n)?`<button data-p="${i}" class="num${d.has(i)?' ok':''}" aria-label="第${i+1}問${d.has(i)?' 解答済み':''}">${i+1}</button>`:'').join('')}</div>`).join('')}`);
  e.addEventListener('click',ev=>{const b=ev.target.closest('[data-p],#go');if(b){play('tap');go('solve',b.id?nextPz(0):+b.dataset.p)}});return e};
V.solve=i=>{if(i==null){setTimeout(back);return h('')}const e=document.createElement('div');view=new Puzzle(e,{mode:'puzzle',idx:i,opt:'f'});return e};
class Puzzle extends Play{
  constructor(el,a){
    super(el,a);this.reset();
    $('.ctl',el).innerHTML=`<button class="btn sm" id="pr">やり直す</button><button class="btn sm" id="ph">ヒント</button><button class="btn sm" id="pl">問題一覧</button><button class="btn sm" id="vw">${this.look()}</button>`;
    el.addEventListener('click',ev=>{const id=ev.target.closest('.ctl button')?.id;if(id==='pr')this.reset();else if(id==='ph')this.tip();else if(id==='pl')back()});
  }
  reset(){clearTimeout(this.tm);const p=PZ[this.a.idx],g=new Game('f');for(const u of p.b.split(' '))g.b[M.sq(u)]=1;for(const u of p.w.split(' '))g.b[M.sq(u)]=2;this.g=g;this.left=p.n;this.over=false;this.busy=false;this.hintM=null;this.build()}
  paint(){super.paint();if(this.left===undefined)return;$('.opp .who',this.el).innerHTML=`<b>第${this.a.idx+1}問</b>`;$('.mine .who',this.el).innerHTML=`<b>${this.over?'黒番':`あと${this.left}手で勝ち`}</b><small>黒番</small>`;$$('.pl',this.el).forEach(x=>x.classList.remove('turn'));$('.opp .tray',this.el).innerHTML='<small>四追いで勝ってください</small>'}
  myTurn(){return !this.over&&!this.busy&&this.g.t===0&&this.left>0}
  save(){}
  menu(){back()}
  play(m){
    this.hintM=null;this.left--;this.apply(m);const b=this.g.b;
    if(this.g.line)return this.win();
    const mine=M.fiveSpots(b,1),his=M.fiveSpots(b,2);this.busy=true;
    const bad=his.length?'相手が先に五を作れます。':!mine.length?'四ではないので、相手に反撃の時間ができます。':!this.left?'決められた手数を超えました。':'';
    if(bad&&!his.length&&!mine.length){this.tm=setTimeout(()=>this.lose(bad),500);return}
    this.tm=setTimeout(()=>{if(this.dead)return;const r=his.length?his[0]:mine[0];this.apply(M.name(r));
      if(this.g.line)return this.lose('相手に五を作られました。');
      if(bad)return this.lose(bad);
      if(mine.length<2&&M.solveVcf(this.g.b.slice(),this.left)<0)return this.lose('この順番では、四が続きません。');
      this.busy=false;this.paint()},520);
  }
  tip(){if(!this.myTurn())return;const s=M.solveVcf(this.g.b.slice(),this.left);if(s<0)return toast('やり直してみましょう');this.hintM=M.name(s);this.paint()}
  win(){this.over=true;this.busy=false;const d=done();d.add(this.a.idx);LS.set('pz',[...d]);this.paint();this.msg('正解');setTimeout(()=>play('end',.9),300);
    this.tm=setTimeout(async()=>{if(this.dead)return;const v=await dialog(`<h2>正解</h2><p class="num">${d.size} / ${PZ.length} 問を解きました</p><button class="btn main" data-v="next">次の問題</button><button class="btn" data-v="look">盤を見る</button><button class="btn text" data-v="list">問題一覧</button>`,{cls:'res'});if(this.dead)return;if(v==='next')go('solve',nextPz(this.a.idx+1),true);else if(v==='list')back()},1500)}
  async lose(why){if(this.dead)return;this.over=true;this.paint();const v=await dialog(`<h2>不正解</h2><p>${why}</p><button class="btn main" data-v="again">もう一度</button><button class="btn text" data-v="list">問題一覧</button>`,{cls:'res',force:true});if(this.dead)return;if(v==='list')back();else this.reset()}
}
