import {Base,$,F,ic} from '../../ui/src/base.js';
import {ORD,NM,LAST,stage} from './data.js';
const star=(n,c='')=>`<s class="ra ${c}">${[0,1,2].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</s>`,mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
export class UI extends Base{
  constructor(G,save){super(G,save,{id:'look',title:'SECOND LOOK',best:'',tag:'',upTitle:'',play:'',
    hud:`<div id="tp_"><button class="cb" data-a="menu" aria-label="メニュー">${ic('menu')}</button><div id="nm_"></div><div id="ck_"><i></i><b></b></div></div><div id="bt_"><div id="dt_"></div><button data-a="hi" aria-label="ヒント">${ic('loupe')}<span>ヒント</span><em></em></button></div><div id="mn_">−5</div>`,
    reward:()=>'3つ達成でコイン 150、ヒント 2',shop:{title:'',icon:'x',use:'',list:[],cur:()=>0,own:()=>true,preview(){},take(){},back(){}},ups:()=>[],
    help:'上と下(横画面では左と右)の絵を見くらべて、違うところにさわります。どちらの絵にさわってもかまいません。<br>違わないところにさわると、のこり時間が5秒へります。<br>2本指で広げると絵が大きくなり、2枚が一緒に動きます。パソコンではホイールで大きくします。<br>「ヒント」は、まだ見つけていない場所を1つ照らします。<br>同じ場面でも、違う場所は毎回変わります。<br>「時間なし」にすると、ゆっくり探せます(もらえる星は1つ)',lic:'11の場面: このゲームのために制作<br>書体: M PLUS 1p、Archivo Black (SIL OFL 1.1)'});
    this.h.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)this[b.dataset.a]?.()})}
  home(){const d=this.s.d,m=this.s.missions(),n=Math.min(d.lv,LAST);this.h.hidden=true;this.set(`<header class="tb"><div class="pu">${ic('coin2','コイン')}${F(d.coins)}</div><div class="pu">${ic('star','星')}${this.s.stars()}</div><button class="cb" data-a="settings" aria-label="設定">${ic('gear')}</button></header><h1 class="ti"><img src="title.webp" alt="SECOND LOOK"></h1><section class="go"><button class="b1 xl" data-a="nx">見くらべる<small>${n}/${LAST}　${NM[stage(n).k]}</small></button><div class="rw"><button class="b2" data-a="pics">絵をえらぶ</button><button class="b2" data-a="rn">続けて勝負${d.run?` <u>${d.run}</u>`:''}</button></div></section><nav class="dk"><button data-a="mis">${ic('list')}<span>課題 ${m.filter(x=>x.done).length}/3</span></button><button data-a="cm_">${ic('time')}<span>${d.calm?'時間なし':'時間あり'}</span></button><button data-a="rank">${ic('trophy')}<span>順位</span></button><button data-a="acct">${ic('card')}<span>登録</span></button></nav>`,'home')}
  cm_(){this.s.d.calm^=1;this.s.write();this.home()}
  nx(){this.G.start(Math.min(this.s.d.lv,LAST))}rn(){this.G.start('run')}go_(n){this.G.start(+n)}
  pics(){const d=this.s.d,q=Math.ceil(LAST/ORD.length);this.sheet('絵をえらぶ',`<div class="pc">${ORD.map((k,i)=>{const L=Array.from({length:q},(_,v)=>v*ORD.length+i+1),op=L[0]<=d.lv;return`<div class="${op?'':'n'}"><img src="ch/${k}.webp" alt=""><b>${op?NM[k]:'まだ'}</b><p>${L.map((n,v)=>`<button data-a="go_" data-v="${n}" ${n<=d.lv?'':'disabled'} class="${n===d.lv?'now':''}">${v+1}${star(d.star[n]||0)}</button>`).join('')}</p></div>`}).join('')}</div>`)}
  wait(t){this.set(`<p class="wt_">${t}</p>`,'wt')}
  play(re){this.set('');this.h.hidden=false;const r=this.G.runData();$('#nm_').innerHTML=NM[r.o.k];this._c='';this.hud(r);this.clock(r);if(!re)this.tip(this.s.d.tut<2?'2枚の絵の違うところにさわる':'')}
  hud(r){$('#dt_').innerHTML=r.D.map(q=>`<i class="${q.f===1?'on':''}"></i>`).join('')+(r.seq?`<b>${r.tot}</b>`:'');const h=this.s.d.hint,e=$('#bt_ em');e.innerHTML=h>0?h:ic('coin2')+40;e.classList.toggle('z',h<=0);if(r.tot>0&&this.s.d.tut<2){this.s.d.tut=2;this.tip('')}}
  clock(r){const s=r.calm?mmss(r.el):Math.ceil(r.t)+'';if(s!==this._c){this._c=s;const e=$('#ck_');$('b',e).textContent=s;e.classList.toggle('lo',!r.calm&&r.t<10)}$('#ck_ i').style.transform=`scaleX(${r.calm?1:Math.max(0,Math.min(1,r.t/r.T))})`}
  minus(){const e=$('#mn_');e.className='';void e.offsetWidth;e.className='on_'}
  hi(){this.G.hint()}menu(){this.G.pause()}
  pause(){this.h.hidden=true;this.set(this.pn('ひと休み',`<div class="col"><button class="b1 xl" data-a="resume">続ける</button><button class="b2" data-a="rs_">はじめから</button><button class="b2" data-a="settings">設定</button><button class="b2" data-a="back">ホームへ</button></div>`,'',0),'pan')}
  rs_(){this.G.restart()}
  result(w,up){const r=this.G.runData();this.h.hidden=true;this.set(this.pn(r.seq?`${r.tot}個 見つけた`:w?'全部見つけた':'時間切れ',`${r.seq?`<p class="wt">${r.rec?'自己最高':`自己最高 ${this.s.d.run}個`}</p>`:w?star(r.st,'bg'):`<p class="wt">青い丸が、のこっていた場所</p>`}<div class="sts"><div><small>${r.seq?'絵':'時間'}</small><b>${r.seq?r.lv+1+'枚':mmss(r.el)}</b></div><div><small>まちがい</small><b>${r.miss}</b></div><div><small>コイン</small><b>+${r.coin}</b></div></div>${up?'<p class="lv">課題を全部達成 コイン 150、ヒント 2</p>':this.ml()}<div class="rw"><button class="b2" data-a="back">ホーム</button>${r.seq||!w||r.n>=LAST?'<button class="b1" data-a="rs_">もう一度</button>':'<button class="b1" data-a="nn">次の絵</button>'}</div>`,'rs',0),'pan')}
  nn(){this.G.start(this.G.runData().n+1)}
}
