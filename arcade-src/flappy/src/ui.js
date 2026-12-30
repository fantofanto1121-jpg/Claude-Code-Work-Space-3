import {Base,$,F,ic,esc} from '../../ui/src/base.js';
import {CH,RL,UP,COST} from './data.js';
const UI_={dash:'pack',mag:'magnet',guard:'shield',gd:'coin2'};
export class UI extends Base{
  constructor(G,save){super(G,save,{id:'flappy',title:'JET RELIC',best:'ベスト',tag:'遺跡をぬけて、8つの秘宝を集めろ',upTitle:'装備',play:'<button class="b1 xl" data-a="start">飛び立つ</button>',
    side:u=>`<button class="mb" data-a="rel">${ic('urn')}<span class="o">秘宝</span><em>${u.s.d.rel.filter(x=>x).length}/8</em></button>`,
    hud:`<div id="sc"><b class="o">0</b></div><div id="dg">${ic('pack')}<i></i></div><div class="pu" id="cn">${ic('coin2')}<b>0</b></div><div id="ow"></div><div id="se"></div><div id="rl" class="o"></div>`,
    reward:()=>'3つ達成でコイン 250',shop:{title:'飛行士',icon:'user',use:'この人で飛ぶ',list:CH.map(c=>({id:c.id,n:c.n,p:c.p,img:c.id,d:c.d})),cur:()=>save.d.ch,own:i=>save.d.own.includes(i),preview:i=>G.preview(i),take:i=>{save.d.ch=i;return G.preview(i)},back:()=>G.preview(save.d.ch)},
    ups:d=>Object.entries(UP).map(([k,p])=>({k,icon:UI_[k],n:p.n,d:p.d,l:d.up[k],max:COST.length,v:p.v(d.up[k]),c:COST[d.up[k]],buy:()=>d.up[k]++})),
    help:'スマホ: 画面のどこでもタップすると上がる<br>マウス: クリック<br>キーボード: スペースか上矢印<br>柱のすき間の真ん中を通ると得点が増え、つづけるとさらに増えます。噴射の目盛りがたまると、柱をこわして進むジェットダッシュが始まります。赤い線が光ったら、その高さに罠の矢が飛んできます。',lic:'人物: Microsoft Rocketbox (MIT)<br>人の動き: Quaternius (CC0)<br>岩、植物、像、秘宝、石や地面の写真素材: Poly Haven (CC0)'})}
  rel(){const d=this.s.d;this.sheet('秘宝',`<p class="wt">門の間にときどき現れます。はじめて見つけた物は、賞金が大きくなります。</p><div class="rls">${RL.map(([n,v],i)=>`<div class="${d.rel[i]?'':'no'}"><img src="ch/r${i}.webp" alt=""><b>${d.rel[i]?n:'まだ見ぬ秘宝'}</b><small>${d.rel[i]?`${d.rel[i]}個`:`賞金 ${v}`}</small></div>`).join('')}</div>`)}
  play(re){this.set('');this.h.hidden=false;if(!re){for(const q of['#st','#se'])$(q).className='';$('#rl').className='o';$('#ts').className='o';this.tip('');this.lo='';this.ls=this.lc=undefined}}
  hud(r){if(r.score!==this.ls){this.ls=r.score;const e=$('#sc b');e.textContent=F(r.score);e.classList.remove('bm');void e.offsetWidth;e.classList.add('bm')}const c=Math.floor(r.cw);if(c!==this.lc){this.lc=c;$('#cn b').textContent=F(c)}const g=$('#dg');g.style.setProperty('--v',r.dash>0?r.dash/r.dmax:Math.min(1,r.gauge/100));g.classList.toggle('on',r.dash>0);
    const L=[];if(r.guard)L.push(['shield',1]);if(r.mag>0)L.push(['magnet',r.mag/r.magM]);if(r.slow>0)L.push(['hour',r.slow/r.slowM]);const k=L.map(x=>x[0]).join();if(k!==this.lo){this.lo=k;$('#ow').innerHTML=L.map(x=>`<i>${ic(x[0])}<u></u></i>`).join('')}document.querySelectorAll('#ow u').forEach((e,i)=>e.style.transform=`scaleX(${L[i]?.[1]||0})`)}
  band(a,b){const e=$('#se');e.innerHTML=`<em class="o">${a}</em><b class="o">${b}</b>`;e.className='';void e.offsetWidth;e.className='in'}
  relic(i,nw,v){const e=$('#rl');e.innerHTML=`<img src="ch/r${i}.webp" alt=""><span><small>${nw?'新しい秘宝':'秘宝'}</small><b>${RL[i][0]}</b><em>${ic('coin2')}${v}</em></span>`;e.className='o';void e.offsetWidth;e.className='o in'}
  style(l,_,p){this.pop(l?`<b class="o">${l}</b>${p?`<span class="o">+${p}</span>`:''}`:'')}
  cont(){super.cont();$('.big',this.o).textContent=F(this.G.runData().score)}
  result(best,up){const r=this.G.runData();this.res(best?'自己ベスト更新':esc(r.why||'着陸'),F(r.score),[['通った門',r.gate],['真ん中',r.perf],['秘宝',r.relic],['コイン',F(r.cw)]],up&&'課題を全部達成 コイン250を獲得')}
}
