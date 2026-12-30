import {Base,$,F,ic,esc} from '../../ui/src/base.js';
import {BALL,SKL,UP,COST,DIFF} from './data.js';
const UI_={dm:'pow',nb:'ball',em:'salvo',gd:'coin2'};
export class UI extends Base{
  constructor(G,save){super(G,save,{id:'breakout',title:'CANNON SIEGE',best:'ベスト',tag:'大砲で城壁を撃ち崩せ',upTitle:'工房',get play(){const k=save.d.diff??1;return`<div class="dfw"><div class="df">${DIFF.map((d,i)=>`<button class="${i===k?'on':''}" data-a="df" data-v="${i}">${d.n}</button>`).join('')}</div><p class="o">${DIFF[k].d}</p><button class="b1 xl" data-a="start">砲撃開始</button></div>`},
    hud:`<div id="sc"><b class="o">0</b><span id="rk" class="o"></span></div><div id="xp"><i></i><b class="o"></b></div><div class="pu" id="cn">${ic('coin2')}<b>0</b></div><div id="ow"></div><div id="bs" hidden><span class="o">城門</span><i></i></div><div id="se"></div><div id="vg"></div><button id="bd" class="rb" aria-label="一斉砲撃"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45"/><circle class="v" cx="50" cy="50" r="45"/></svg>${ic('salvo')}${ic('rate')}</button><button id="rc" class="b2" hidden>${ic('home')}回収</button>`,
    reward:()=>'3つ達成でコイン 250',shop:{title:'砲弾',icon:'ball',use:'この砲弾を使う',list:BALL.map((c,i)=>({id:i,n:c.n,p:c.p,img:'a'+i,d:c.d+(c.sk?`。最初から「${SKL[c.sk].n}」を持つ`:''),bars:[['威力',c.dm/1.5],['数',c.n0/16]]})),cur:()=>save.d.ball,own:i=>save.d.own.includes(i),preview:i=>G.preview(i),take:i=>{save.d.ball=i;G.preview(i)},back:()=>G.preview(save.d.ball)},
    ups:d=>Object.entries(UP).map(([k,p])=>({k,icon:UI_[k],n:p.n,d:p.d,l:d.up[k],max:COST.length,v:p.v(d.up[k]),c:COST[d.up[k]],buy:()=>d.up[k]++})),
    help:'スマホ: 指で画面をさわって動かすとねらいが付き、はなすと撃つ。手前まで戻してはなすと、やめられる<br>マウス: 矢印の方向をねらい、クリックで撃つ<br>キーボード: 左右の矢印でねらい、スペースで撃つ、E で一斉砲撃、1〜3で強化を選ぶ<br>数字が0になると崩れます。撃つたびに城壁が1列ずつ近づき、手前の線を越えると終わりです。金色のかなめ石を崩すと、同じ列の石にもひびが入ります。城門は中央の扉が急所で、2.5倍の傷が付きます。金の輪の砲弾を取ると、次から1発増えます。',lic:'大砲、城門、塔、たる、宝箱、石や地面の写真素材: Poly Haven (CC0)'});
    const b=(q,f)=>{$(q).onpointerdown=e=>{e.preventDefault();e.stopPropagation();f()}};b('#bd',()=>G.emp());b('#rc',()=>G.recall())}
  df(v){this.s.d.diff=+v;this.s.write();this.home()}
  play(re){this.set('');this.h.hidden=false;if(!re){for(const q of['#st','#se'])$(q).className='';$('#ts').className='o';this.tip('');$('#bs').hidden=true;this.lo='';this.ls=this.lm=this.ll=this.lc=undefined}this.own()}
  own(){const r=this.G.runData();if(!r)return;const t=Object.entries(r.sk).filter(([k])=>k!=='ball').map(([k,n])=>`<i>${ic(SKL[k].i||k)}<b class="o">${n}</b></i>`).join('');if(t!==this.lo){this.lo=t;$('#ow').innerHTML=t}}
  btn(r,G){const f=G.ph==='fire'&&r.ft>1.2,e=$('#bd');e.classList.toggle('fa',f);e.classList.toggle('fo',f&&!!r.fast);e.setAttribute('aria-label',f?'早送り':'一斉砲撃');$('#rc').hidden=!(f&&r.ft>3.5&&r.q<=0)}
  hud(r,b,G){const s=Math.floor(r.score);if(s!==this.ls){this.ls=s;$('#sc b').textContent=F(s)}const g=10-r.wave%10,t=b?`${r.wave}列目 城門`:`${r.wave}列目 城門まで${g}`;if(t!==this.lm){this.lm=t;$('#rk').textContent=t}$('#xp i').style.transform=`scaleX(${Math.min(1,r.xp/r.nx)})`;if(r.L!==this.ll){this.ll=r.L;$('#xp b').textContent='Lv '+r.L}const c=Math.floor(r.coin);if(c!==this.lc){this.lc=c;$('#cn b').textContent=c}const e=$('#bd');e.style.setProperty('--p',r.em/100);e.classList.toggle('ok',r.em>=100&&G.ph==='aim');this.btn(r,G);const q=$('#bs');if(q.hidden===!!b)q.hidden=!b;if(b)$('i',q).style.setProperty('--v',Math.max(0,b.hp/b.max))}
  boss(){}
  band(a,b,w){const e=$('#se');e.innerHTML=`<em class="o">${a}</em><b class="o">${b}</b>`;e.className='';void e.offsetWidth;e.className='in'+(w?' w':'')}
  warn(){const e=$('#vg');e.className='';void e.offsetWidth;e.className='in';this.toast('次で届く。手前の石を崩せ')}
  pick(l,r){this.set(`<div class="pk"><h2 class="o">レベル ${r.L}</h2><p class="o">強化を1つ選ぶ</p><div class="sks">${l.map(k=>{const q=SKL[k],n=r.sk[k]||0;return`<button class="sk r${q.r}" data-a="take2" data-v="${k}">${ic(q.i||k)}<span><b>${q.n}</b><small>${q.d}</small></span><em>${k==='keep'?'':n?q.m>6?`<b>${n}</b>`:Array.from({length:q.m},(_,i)=>`<u class="${i<=n?(i===n?'nx':'on'):''}"></u>`).join(''):'新規'}</em></button>`}).join('')}</div></div>`,'pan pkw');this.pt=performance.now()}
  take2(k){if(performance.now()-this.pt<260)return;this.G.take(k)}
  style(l,m){this.pop(`<b class="o">${l}</b>${m?`<span class="o">x${m.toFixed(1)}</span>`:''}`)}
  result(best,up){const r=this.G.runData();this.res(best?'自己ベスト更新':esc(r.why||'砲撃終了'),F(r.score),[['進んだ列',r.wave],['崩した数',r.brk],['1回の最多',r.turn1],['コイン',F(r.coin)]],up&&'課題を全部達成 コイン250を獲得')}
}
