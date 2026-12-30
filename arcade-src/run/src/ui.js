import {Base,$,F,ic} from '../../ui/src/base.js';
import {CH,PW,COST,BOARD} from './data.js';
const PI={magnet:'magnet',double:'x2',shoes:'shoe',drone:'drone'};
export class UI extends Base{
  constructor(G,save){super(G,save,{id:'run',title:'DOWNTOWN DASH',best:'ベスト',tag:'街を駆け抜けて、警官から逃げきれ',upTitle:'強化',play:'<button class="b1 xl" data-a="start">走る</button>',
    hud:`<div id="sc"><b class="o">0</b><span id="mu" class="o">x1</span></div><div class="pu" id="cn">${ic('coin2')}<b>0</b></div><div id="pw"></div><button id="bd" class="rb" aria-label="ボードを使う">${ic('board')}<em>0</em></button><div id="wn"></div>`,
    purse:d=>`<div class="pu">${ic('board','ボード')}${d.boards}</div>`,side:u=>u.word(u.s.daily()),misMore:u=>`<p class="wt" style="padding:.4em 0 0">今日の6文字を集めると コイン500とボード2</p>${u.word(u.s.daily())}`,reward:s=>`3つ達成で得点の倍率が x${Math.min(30,s.mult+1)} に`,
    shop:{title:'走者',icon:'user',use:'この走者で走る',list:CH.map(c=>({...c,img:c.id})),cur:()=>save.d.ch,own:i=>save.d.own.includes(i),preview:i=>G.preview(i),take:i=>G.setHero(i),back:()=>{if(this.sel&&this.sel!==save.d.ch)G.preview(save.d.ch);this.sel=0}},
    ups:d=>[...Object.entries(PW).map(([k,p])=>({k,icon:PI[k],n:p.n,d:p.d,l:d.lv[k],max:5,v:p.t[d.lv[k]]+'秒',c:COST[d.lv[k]],buy:()=>d.lv[k]++})),{k:'board',icon:'board',n:'ボード',d:'ぶつかっても1回守る。2回タップで使う',l:0,v:`いま ${d.boards}枚`,c:BOARD,buy:()=>d.boards++}],
    help:'スワイプ: 左右で車線変更、上で跳ぶ、下でくぐる<br>青い工事壁の横で外側へスワイプ: 壁走り<br>2回タップ: ボード<br>キーボード: 矢印か WASD、Shift でボード、P で一時停止',lic:'人物: Microsoft Rocketbox (MIT)<br>動き: Universal Animation Library / Quaternius (CC0)<br>街: Downtown City MegaKit / Quaternius (CC0)<br>乗用車: octopodas/carKit (MIT)'});
    $('#bd').onclick=()=>G.board();this.pe={};for(const k in PW){const e=document.createElement('div');e.className='pw';e.innerHTML=ic(PI[k]);e.hidden=true;$('#pw').append(e);this.pe[k]=e}}
  word(n){return`<div class="word" aria-label="今日の文字 ${n}/6">${[...'LAPBIT'].map((c,i)=>`<i class="${i<n?'on':''}">${c}</i>`).join('')}</div>`}
  play(){this.set('');this.h.hidden=false;this.boards();$('#cn b').textContent=this.G.runData()?.coin||0;$('#ts').className='o';$('#st').innerHTML='';this.warn(false);this.tip('')}
  boards(){$('#bd em').textContent=this.s.d.boards;$('#bd').classList.toggle('no',!this.s.d.boards)}
  coin(n){const e=$('#cn');e.lastChild.textContent=n;e.classList.remove('k');void e.offsetWidth;e.classList.add('k')}
  hud(r,m){r.score+=r.style;r.style=0;const s=Math.floor(r.score);if(s!==this.ls){this.ls=s;$('#sc b').textContent=F(s)}const t='x'+m;if(t!==this.lm){this.lm=t;$('#mu').textContent=t}for(const k in PW){const v=k==='drone'?r.fly:r.pow[k]||0,e=this.pe[k];e.hidden=!(v>0);if(v>0)e.style.setProperty('--v',v/PW[k].t[this.s.d.lv[k]])}}
  pr(){return[]}
  style(l,p,c){this.pop(`<b class="o">${l}</b><span class="o">+${F(p)}</span>${c>1?`<em class="o">${c}<small>連続</small></em>`:''}`)}
  letter(n){this.toast(this.word(n))}
  warn(on){$('#wn').classList.toggle('on',!!on)}
  result(best,up){const r=this.G.runData();this.res(best?'自己ベスト更新':r.why||'結果',F(r.score),[['距離',F(r.dist)+'m'],['コイン',r.coin],['回避',r.near],['最大連続',r.maxc]],up&&`課題を全部達成 得点の倍率が x${this.s.mult} になりました`)}
}
