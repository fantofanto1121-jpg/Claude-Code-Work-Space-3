import {Base,$,F,ic,esc} from '../../ui/src/base.js';
import {SK,UP,COST,DIFF} from './data.js';
const UI_={fire:'chili',ice:'ice',combo:'apple',gd:'coin2'};
export class UI extends Base{
  constructor(G,save){super(G,save,{id:'snake',title:'GREEDY PYTHON',best:'ベスト',tag:'王の食卓を、端から食べつくせ',upTitle:'鍛える',get play(){const k=save.d.diff??1;return`<div class="dfw"><div class="df">${DIFF.map((d,i)=>`<button class="${i===k?'on':''}" data-a="df" data-v="${i}">${d.n}</button>`).join('')}</div><p class="o">${DIFF[k].d}</p><button class="b1 xl" data-a="start">いただく</button></div>`},
    hud:`<div id="sc"><b class="o">0</b><span id="rk" class="o"></span></div><div id="dg">${ic('dish')}<i></i><b class="o"></b></div><div class="pu" id="cn">${ic('coin2')}<b>0</b></div><div id="ow"></div><div id="se"></div>`,
    reward:()=>'3つ達成でコイン 250',shop:{title:'蛇',icon:'snake',use:'この蛇にする',list:SK.map((c,i)=>({id:i,n:c.n,p:c.p,img:'a'+i,d:c.d})),cur:()=>save.d.sk,own:i=>save.d.own.includes(i),preview:i=>G.preview(i),take:i=>{save.d.sk=i;G.preview(i)},back:()=>G.preview(save.d.sk)},
    ups:d=>Object.entries(UP).map(([k,p])=>({k,icon:UI_[k],n:p.n,d:p.d,l:d.up[k],max:COST.length,v:p.v(d.up[k]),c:COST[d.up[k]],buy:()=>d.up[k]++})),
    help:'スマホ: 曲がりたい向きへ指をすべらせる。はなさずに続けて曲がれる<br>キーボード: 矢印か WASD、スペースで一時停止<br>決まった数を食べると銀のふたが現れ、入ると次の皿へ進みます。間をあけずに食べると得点が増えます。唐辛子は火をまとって食器をこわし、氷はゆっくりに、しょうがは体を短くします。赤いしま模様は、玉ねぎや包丁が来る場所です。ネズミは食べ物を盗みますが、食べられます。',lic:'食べ物、食器、ネズミ、布や木の写真素材: Poly Haven (CC0)'})}
  df(v){this.s.d.diff=+v;this.s.write();this.home()}
  play(re){this.set('');this.h.hidden=false;if(!re){for(const q of['#st','#se'])$(q).className='';$('#ts').className='o';this.tip('');this.lo='';this.ls=this.lc=this.lm=undefined}}
  hud(r){const s=Math.floor(r.score);if(s!==this.ls){this.ls=s;$('#sc b').textContent=F(s)}const t=`${r.course}皿目 長さ${r.len}`;if(t!==this.lm){this.lm=t;$('#rk').textContent=t}const c=Math.floor(r.cw);if(c!==this.lc){this.lc=c;$('#cn b').textContent=F(c)}$('#dg').style.setProperty('--v',Math.min(1,r.ate/r.need));const n=Math.max(0,r.need-r.ate),g=n?`あと${n}`:'出口へ';if(g!==this.lg){this.lg=g;$('#dg b').textContent=g}
    const L=[];if(r.fire>0)L.push(['chili',r.fire/r.fm]);if(r.ice>0)L.push(['ice',r.ice/r.im]);if(r.gd)L.push(['shield',1]);const k=L.map(x=>x[0]).join();if(k!==this.lo){this.lo=k;$('#ow').innerHTML=L.map(x=>`<i>${ic(x[0])}<u></u></i>`).join('')}document.querySelectorAll('#ow u').forEach((e,i)=>e.style.transform=`scaleX(${L[i]?.[1]||0})`)}
  band(a,b){const e=$('#se');e.innerHTML=`<em class="o">${a}</em><b class="o">${b}</b>`;e.className='';void e.offsetWidth;e.className='in'}
  style(l,_,p){if(l)this.pop(`<b class="o">${l}</b>${p?`<span class="o">+${F(p)}</span>`:''}`)}
  result(best,up){const r=this.G.runData();this.res(best?'自己ベスト更新':esc(r.why||'ごちそうさま'),F(r.score),[['皿',r.course],['食べた数',r.eat],['最大の長さ',r.mlen],['コイン',F(r.cw)]],up&&'課題を全部達成 コイン250を獲得')}
}
