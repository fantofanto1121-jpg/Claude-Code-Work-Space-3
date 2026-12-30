import {Base,$,F,ic,esc} from '../../ui/src/base.js';
import {CH,UP,COST} from './data.js';
const UI_={burst:'mount',jet:'pack',mag:'magnet',gd:'coin2'};
export class UI extends Base{
  constructor(G,save){super(G,save,{id:'jumper',title:'MAGMA RISE',best:'最高',tag:'せまる溶岩から、火口の外まで登れ',upTitle:'装備',play:'<button class="b1 xl" data-a="start">登りはじめる</button>',
    hud:`<div id="sc"><b class="o">0</b><small class="o">m</small></div><div id="dg">${ic('mount')}<i></i></div><div class="pu" id="cn">${ic('coin2')}<b>0</b></div><div id="ow"></div><div id="se"></div><div id="lv" class="o"></div>`,
    reward:()=>'3つ達成でコイン 250',shop:{title:'登り手',icon:'user',use:'この人で登る',list:CH.map(c=>({id:c.id,n:c.n,p:c.p,img:c.id,d:c.d})),cur:()=>save.d.ch,own:i=>save.d.own.includes(i),preview:i=>G.preview(i),take:i=>{save.d.ch=i;return G.preview(i)},back:()=>G.preview(save.d.ch)},
    ups:d=>Object.entries(UP).map(([k,p])=>({k,icon:UI_[k],n:p.n,d:p.d,l:d.up[k],max:COST.length,v:p.v(d.up[k]),c:COST[d.up[k]],buy:()=>d.up[k]++})),
    help:'スマホ: 指を置いて左右に動かすと、その分だけ動く。跳ぶのは自動<br>マウス: 矢印の位置へ動く<br>キーボード: 左右の矢印か A と D<br>足場の真ん中に乗ると少し高く跳び、噴火ジャンプが早くたまります。ひびが赤い足場は1回で崩れ、折れた板には乗れません。赤い帯が光ったら、そこに岩が落ちてきます。',lic:'人物: Microsoft Rocketbox (MIT)<br>人の動き: Quaternius (CC0)<br>岩や木の写真素材: Poly Haven (CC0)'})}
  play(re){this.set('');this.h.hidden=false;if(!re){for(const q of['#st','#se'])$(q).className='';$('#ts').className='o';this.tip('');this.lo='';this.ls=this.lc=undefined}}
  hud(r,g){const s=Math.floor(r.my);if(s!==this.ls){this.ls=s;$('#sc b').textContent=F(s)}const c=Math.floor(r.cw);if(c!==this.lc){this.lc=c;$('#cn b').textContent=F(c)}const e=$('#dg');e.style.setProperty('--v',Math.min(1,r.gauge/100));e.classList.toggle('on',r.fly==='burst');const n=Math.max(0,Math.round(g)),w=n<=9&&!r.dead?`溶岩まで ${n}m`:'';if(w!==this.lw){this.lw=w;$('#lv').textContent=w;$('#lv').classList.toggle('w',n<5)}
    const L=[];if(r.guard)L.push(['shield',1]);if(r.mag>0)L.push(['magnet',r.mag/r.magM]);if(r.cool>0)L.push(['clock2',r.cool/r.coolM]);if(r.fly==='jet')L.push(['pack',r.jt/r.jM]);const k=L.map(x=>x[0]).join();if(k!==this.lo){this.lo=k;$('#ow').innerHTML=L.map(x=>`<i>${ic(x[0])}<u></u></i>`).join('')}document.querySelectorAll('#ow u').forEach((e,i)=>e.style.transform=`scaleX(${L[i]?.[1]||0})`)}
  band(a,b){const e=$('#se');e.innerHTML=`<em class="o">${a}</em><b class="o">${b}</b>`;e.className='';void e.offsetWidth;e.className='in'}
  style(l){this.pop(l?`<b class="o">${l}</b>`:'')}
  cont(){super.cont();$('.big',this.o).textContent=F(this.G.runData().my)+'m'}
  result(best,up){const r=this.G.runData();this.res(best?'自己ベスト更新':esc(r.why||'下山'),F(r.my)+'<small>m</small>',[['真ん中',r.mid],['最大連続',r.maxc],['噴火',r.burst],['コイン',F(r.cw)]],up&&'課題を全部達成 コイン250を獲得')}
}
