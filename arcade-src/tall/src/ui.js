import {Base,$,F,ic} from '../../ui/src/base.js';
import {SK,LAST} from './data.js';
import {order} from './core.js';
export class UI extends Base{
  constructor(G,save){super(G,save,{id:'tall',title:'TALL ORDER',best:'',tag:'',upTitle:'',play:'',
    hud:`<div id="sc_"><b>0</b><small>階</small></div><div id="pp_"></div><div id="lf_"><i></i><i></i><i></i></div><button class="cb" id="mu_" data-a="menu" aria-label="メニュー">${ic('menu')}</button>`,
    reward:()=>'3つ達成でコイン 200',shop:{title:'建物',icon:'home',use:'この建物を積む',list:SK.map((c,i)=>({...c,id:i,img:'k'+i})),cur:()=>save.d.sk,own:i=>save.d.own.includes(i),preview:i=>G.preview(i),take:i=>{save.d.sk=i;G.preview(i)},back:()=>G.preview(save.d.sk)},ups:()=>[],
    help:'クレーンにつられた階を、タップで落として積みます。<br>下の階とのずれが小さいほど、住人が増えます。<br>「ぴったり」を続けると、もっと増えます。<br>大きくずれた階は落ちてしまい、3つ落とすと終わりです。<br>片がわへ寄りすぎると、塔が崩れます。少しずつ真ん中へもどしましょう。<br>ずれが多いと塔がゆれて、ねらいにくくなります。<br><b>注文</b> 決まった階数まで積み、住人の数も満たすとできあがり<br>パソコン: スペースキーかクリック',lic:'建物、街、クレーン: このゲームのために制作<br>書体: M PLUS 2、Barlow Condensed (SIL OFL 1.1)'});
    this.h.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)this[b.dataset.a]?.(b.dataset.v)})}
  home(){const d=this.s.d,m=this.s.missions(),n=Math.min(d.lv,LAST);this.h.hidden=true;document.body.classList.remove('shp');this.set(`<header class="tb"><div class="pu">${ic('coin2','コイン')}${F(d.coins)}</div><button class="cb" data-a="settings" aria-label="設定">${ic('gear')}</button></header><h1 class="ti"><img src="title.webp" alt="TALL ORDER"></h1><section class="go"><button class="b1 xl" data-a="en">どこまでも積む<small>${d.hi?`最高 ${d.hi}階`:'タップで落とす'}</small></button><button class="b2" data-a="nx">注文 ${n}<small>${order(n).goal}階建て</small></button></section><nav class="dk"><button data-a="boxes">${ic('list')}<span>注文</span></button><button data-a="mis">${ic('check2')}<span>課題 ${m.filter(x=>x.done).length}/3</span></button><button data-a="shop">${ic('home')}<span>建物</span></button><button data-a="rank">${ic('trophy')}<span>順位</span></button><button data-a="acct">${ic('card')}<span>登録</span></button></nav>`,'home')}
  en(){this.G.start('end')}nx(){this.G.start(Math.min(this.s.d.lv,LAST))}bx(n){this.G.start(+n)}
  boxes(){const d=this.s.d;this.sheet('注文をえらぶ',`<p class="wt"><span>${ic('crown')} は1つも落とさずに建てた注文</span></p><div class="dy">${Array.from({length:LAST},(_,i)=>{const n=i+1,o=n<=d.lv;return`<button data-a="bx" data-v="${n}" ${o?'':'disabled'} class="${n===d.lv?'now':n%5===0?'hd_':''}"><b>${n}</b>${d.cr[n]===2?ic('crown','落とさず'):d.cr[n]?ic('check','済み'):''}</button>`}).join('')}</div>`);this.o.querySelector('.now')?.scrollIntoView({block:'center'})}
  play(re){this.set('');this.h.hidden=false;const g=this.G.game(),r=this.G.runData();this._k='';this.hud(g,r);this.life(g.life);if(!re)this.tip(r.m!=='end'?`${r.o.goal}階建て、住人${r.o.min}人`:this.s.d.fl<3?'タップで落とす':'')}
  hud(g,r){const k=g.n+'|'+g.pop;if(k===this._k)return;this._k=k;const e=$('#sc_ b');e.textContent=g.n;$('#sc_ small').textContent=r.o.goal?`/ ${r.o.goal}階`:'階';$('#pp_').innerHTML=ic('man')+F(g.pop)+(r.o.min?`<small>/ ${r.o.min}</small>`:'');$('#pp_').classList.toggle('ok',!!r.o.min&&g.pop>=r.o.min);e.className='';void e.offsetWidth;e.className='on_'}
  view(){this.h.hidden=true;const g=this.G.game();this.set(`<div class="vw_"><b>${g.n}<i>階</i></b><span>タップで結果へ</span></div>`,'vw')}
  look(on){if(on){this._r=this.o.innerHTML;this._c=this.o.className;const g=this.G.game();this.set(`<div class="vw_"><b>${g.n}<i>階</i></b><span>タップでもどる</span></div>`,'vw')}else{this.o.className=this._c;this.o.innerHTML=this._r}}
  see(){this.G.whole()}
  life(n){this.h.querySelectorAll('#lf_ i').forEach((e,i)=>e.classList.toggle('x',i>=n))}
  menu(){this.G.pause()}
  pause(){const e=this.G.runData().m==='end';this.h.hidden=true;this.set(this.pn('ひと休み',`<div class="col"><button class="b1 xl" data-a="resume">続ける</button><button class="b2" data-a="rs_">はじめから</button><button class="b2" data-a="settings">設定</button><button class="b2" data-a="quit">${e?'ここで終える':'ホームへ'}</button></div>`,'',0),'pan')}
  rs_(){this.G.restart()}
  shop(v,b){document.body.classList.add('shp');super.shop(v,b)}
  close(){document.body.classList.remove('shp');super.close()}
  result(ok,up){const n_=this.G.runData().max||this.G.game().n,r=this.G.runData(),g=this.G.game(),d=this.s.d,e=r.m==='end';this.h.hidden=true;const T=e?g.over||'おしまい':r.win?`注文 ${r.m} できあがり`:g.win?'住人が足りない':g.over;
    this.set(this.pn(T,`<p class="big_">${n_}<i>階</i><small>${e?(r.rec?'自己最高':'最高 '+d.hi+'階'):r.win?(g.life===3?'落とさずに完成':''):`${r.o.goal}階 / 住人${r.o.min}人`}</small></p><div class="sts"><div><small>住人</small><b>${F(g.pop)}</b></div><div><small>ぴったり</small><b>${g.perf}</b></div><div><small>連続</small><b>${g.best}</b></div><div><small>コイン</small><b>+${r.coin}</b></div></div><button class="b2 se_" data-a="see">塔の全体を見る</button>${up?'<p class="lv">課題を全部達成 コイン 200</p>':this.ml()}<div class="rw"><button class="b2" data-a="back">ホーム</button><button class="b1" data-a="${!e&&r.win&&r.m<LAST?'nb':'rs_'}">${!e&&r.win&&r.m<LAST?'次の注文':'もう一度'}</button></div>`,'rs',0),'pan')}
  nb(){this.G.start(this.G.runData().m+1)}
}
