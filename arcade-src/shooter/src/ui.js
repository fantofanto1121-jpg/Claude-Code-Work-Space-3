import {Base,$,F,ic,esc} from '../../ui/src/base.js';
import {JET,SKL,UP,COST} from './data.js';
const UI_={dm:'pow',hp:'shield',em:'emp',gd:'coin2'};
export class UI extends Base{
  constructor(G,save){super(G,save,{id:'shooter',title:'ORBIT BREAKER',best:'ベスト',tag:'強化を選んで、星の海の果てまで',upTitle:'整備',play:'<button class="b1 xl" data-a="start">出撃</button>',
    hud:`<div id="sc"><b class="o">0</b><span id="rk" class="o"></span></div><div id="hp"><i></i><b class="o"></b></div><div id="xp"><i></i><b class="o"></b></div><div class="pu" id="cn">${ic('coin2')}<b>0</b></div><div id="ow"></div><div id="bs" hidden><span class="o"></span><i></i></div><div id="se"></div><div id="vg"></div><button id="bd" class="rb" aria-label="電磁パルス"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45"/><circle class="v" cx="50" cy="50" r="45"/></svg>${ic('emp')}</button>`,
    reward:()=>'3つ達成でコイン 250',shop:{title:'機体',icon:'ship',use:'この機体で出撃',list:JET.map((c,i)=>({id:i,n:c.n,p:c.p,img:'j'+i,d:c.d+(c.sk?`。最初から「${SKL[c.sk].n}」を持つ`:''),bars:[['装甲',c.hp/170],['火力',c.dm/1.35],['連射',c.rt/1.2]]})),cur:()=>save.d.jet,own:i=>save.d.own.includes(i),preview:i=>G.preview(i),take:i=>{save.d.jet=i;G.preview(i)},back:()=>G.preview(save.d.jet)},
    ups:d=>Object.entries(UP).map(([k,p])=>({k,icon:UI_[k],n:p.n,d:p.d,l:d.up[k],max:COST.length,v:p.v(d.up[k]),c:COST[d.up[k]],buy:()=>d.up[k]++})),
    help:'スマホ: 指を置いて動かすと、同じだけ機体が動く。右下のボタンか2本目の指で電磁パルス<br>マウス: 矢印の位置へ動く。右クリックで電磁パルス<br>キーボード: 矢印か WASD、スペースで電磁パルス、1〜3で強化を選ぶ<br>弾は自動で撃ちます。敵の弾をかすめると電磁パルスが早くたまります。横画面では右へ向かって進みます。',lic:'宇宙船: Quaternius (CC0)<br>岩: Poly Haven (CC0)<br>地球: <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener">Solar System Scope</a> (CC BY 4.0) / three.js 収録<br>月: three.js 収録の画像'});
    $('#bd').onpointerdown=e=>{e.preventDefault();e.stopPropagation();G.emp()}}
  play(re){this.set('');this.h.hidden=false;if(!re){for(const q of['#st','#se'])$(q).className='';$('#ts').className='o';this.tip('');$('#bs').hidden=true;this.lo=''}this.own()}
  own(){const r=this.G.runData();if(!r)return;const t=Object.entries(r.sk).map(([k,n])=>`<i>${ic(k)}<b class="o">${n}</b></i>`).join('');if(t!==this.lo){this.lo=t;$('#ow').innerHTML=t}}
  hud(r,p,b){const s=Math.floor(r.score);if(s!==this.ls){this.ls=s;$('#sc b').textContent=F(s)}const t=r.chain>4?`${r.chain}連続 x${Math.min(5,1+r.chain*.05).toFixed(1)}`:`第${r.lv0+1}宙域`;if(t!==this.lm){this.lm=t;$('#rk').textContent=t}const h=Math.max(0,p.hp/p.max);$('#hp i').style.transform=`scaleX(${h})`;$('#hp').classList.toggle('lo',h<.3);const ht=Math.ceil(p.hp);if(ht!==this.lh){this.lh=ht;$('#hp b').textContent=ht}$('#xp i').style.transform=`scaleX(${Math.min(1,r.xp/r.nx)})`;if(r.L!==this.ll){this.ll=r.L;$('#xp b').textContent='Lv '+r.L}const c=Math.floor(r.coin);if(c!==this.lc){this.lc=c;$('#cn b').textContent=c}const e=$('#bd');e.style.setProperty('--p',r.em/100);e.classList.toggle('ok',r.em>=100);if(b)$('#bs i').style.setProperty('--v',Math.max(0,b.hp/b.max))}
  band(a,b,w){const e=$('#se');e.innerHTML=`<em class="o">${a}</em><b class="o">${b}</b>`;e.className='';void e.offsetWidth;e.className='in'+(w?' w':'')}
  boss(n){const e=$('#bs');if(!n){e.hidden=true;return}e.hidden=false;$('span',e).textContent=n;this.band('接近警報',n,1)}
  sector(n,t){this.band(`第${n}宙域`,t)}
  hit(){const e=$('#vg');e.className='';void e.offsetWidth;e.className='in'}
  pick(l,r){this.set(`<div class="pk"><h2 class="o">レベル ${r.L}</h2><p class="o">強化を1つ選ぶ</p><div class="sks">${l.map(k=>{const q=SKL[k],n=r.sk[k]||0;return`<button class="sk r${q.r}" data-a="take2" data-v="${k}">${ic(k)}<span><b>${q.n}</b><small>${q.d}</small></span><em>${k==='repair'?'':n?Array.from({length:q.m},(_,i)=>`<u class="${i<=n?(i===n?'nx':'on'):''}"></u>`).join(''):'新規'}</em></button>`}).join('')}</div></div>`,'pan pkw');this.pt=performance.now()}
  take2(k){if(performance.now()-this.pt<260)return;this.G.take(k)}
  style(l,m){this.pop(`<b class="o">${l}</b>${m?`<span class="o">x${m.toFixed(1)}</span>`:''}`)}
  result(best,up){const r=this.G.runData();this.res(best?'自己ベスト更新':esc(r.why||'帰投'),F(r.score),[['宙域',r.lv0+1],['撃墜',r.kill],['最大連続',r.maxc],['コイン',F(r.coin)]],up&&'課題を全部達成 コイン250を獲得')}
}
