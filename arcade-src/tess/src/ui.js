import {Base,$,F,ic} from '../../ui/src/base.js';
import {PIC,ROOM,SK} from './data.js';
const mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
export class UI extends Base{
  constructor(G,save){super(G,save,{id:'tess',title:'TESSERA',best:'',tag:'',upTitle:'',play:'',
    hud:`<div id="tp_"><button class="cb" data-a="menu" aria-label="メニュー">${ic('menu')}</button><div id="nm_"></div><div id="ck_">0:00</div></div><div id="tl_"><div class="sw_"><button data-a="m1" class="on" aria-label="石を置く"><i class="ti_"></i><span>石</span></button><button data-a="m2" aria-label="しるし"><i class="xi_"></i><span>しるし</span></button></div><button data-a="un" aria-label="もどす">${ic('undo')}<span>もどす</span></button><button data-a="hi" aria-label="ヒント">${ic('bulb')}<span>ヒント</span><em></em></button></div>`,
    reward:()=>'3つ達成でコイン 150、ヒント 2',shop:{title:'石',icon:'tile',use:'この石を使う',list:SK.map((c,i)=>({...c,id:i,img:'k'+i})),cur:()=>save.d.sk,own:i=>save.d.own.includes(i),preview:i=>G.preview(i),take:i=>{save.d.sk=i;G.pv=null},back:()=>{G.pv=null}},ups:()=>[],
    help:'数字は、その列に続けて並ぶ石の数です。「3 1」なら、3つ続いた石のあと、1つ以上あけて石が1つあります。<br>石を置くマスにさわります。なぞると続けて置けます。もう一度さわると取れます。<br>石がないと分かったマスには「しるし」を付けます。<br>全部そろうと、石が色づいて絵が現れます。<br>パソコン: 左クリックで石、右クリックでしるし。矢印キーとスペース、X でも動かせます',lic:'石、発掘現場、絵: このゲームのために制作<br>書体: Shippori Mincho、Cinzel (SIL OFL 1.1)'});
    this.h.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)this[b.dataset.a]?.()})}
  home(){const d=this.s.d,m=this.s.missions(),k=Object.keys(d.ok).length,c=d.cur;this.h.hidden=true;document.body.classList.remove('shp');this.set(`<header class="tb"><div class="pu">${ic('coin2','コイン')}${F(d.coins)}</div><button class="cb" data-a="settings" aria-label="設定">${ic('gear')}</button></header><h1 class="ti"><img src="title.webp" alt="TESSERA"></h1><section class="go">${c?`<button class="b1 xl" data-a="cont_">続きから<small>${c.k==='pic'?`${ROOM[Math.floor(c.i/7)]} ${c.i%7+1}`:'文様'} ${mmss(c.t)}</small></button>`:`<button class="b1 xl" data-a="nx">${k<PIC.length?'掘りはじめる':'もう一度掘る'}<small>${k}/${PIC.length} 枚</small></button>`}<div class="rw"><button class="b2" data-a="pics">絵をえらぶ</button><button class="b2" data-a="orns">文様 <u>${d.orn}</u></button></div></section><nav class="dk"><button data-a="mis">${ic('list')}<span>課題 ${m.filter(x=>x.done).length}/3</span></button><button data-a="shop">${ic('tile')}<span>石</span></button><button data-a="rank">${ic('trophy')}<span>順位</span></button><button data-a="acct">${ic('card')}<span>登録</span></button></nav>`,'home')}
  cont_(){this.G.resumeCur()}
  nx(){const d=this.s.d;let i=PIC.findIndex((_,j)=>!d.ok[j]);this.G.start('pic',i<0?0:i)}
  pics(){const d=this.s.d,k=Object.keys(d.ok).length,op=r=>r===0||k>=r*4;this.sheet('モザイクの館',ROOM.map((r,q)=>`<h3>${r}${op(q)?'':`<small>${q*4}枚仕上げると開く</small>`}</h3><div class="rm">${PIC.slice(q*7,q*7+7).map((p,j)=>{const i=q*7+j,o=d.ok[i];return`<button data-a="gp" data-v="${i}" ${op(q)?'':'disabled'} class="${o?'ok':''}"><i data-m="${i}"></i><span>${o?p.n:`${p.g.length}×${p.g.length}`}</span>${o&&!o.h?ic('check','ヒントなし'):''}</button>`}).join('')}</div>`).join(''));this.o.querySelectorAll('[data-m]').forEach(e=>{const i=+e.dataset.m;e.replaceWith(this.G.mini(PIC[i],120,!d.ok[i]))})}
  gp(i){this.G.start('pic',+i)}
  orns(){const d=this.s.d;this.sheet('文様',`<p class="wt">対称な文様が、いくらでも出てくる</p><div class="rw">${[10,15].map(n=>`<button class="b1" data-a="go_" data-v="${n}">${n}×${n}</button>`).join('')}</div><p class="wt">仕上げた文様 <u>${d.orn}</u> 枚</p>`)}
  go_(n){this.s.d.sz=+n;this.G.start('orn',this.s.d.orn*2+(+n>10?1:0)+7)}
  play(re){this.set('');this.h.hidden=false;const r=this.G.runData();$('#nm_').innerHTML=r.k==='pic'?`${ROOM[Math.floor(r.i/7)]} <u>${r.i%7+1}</u>`:'文様';$('#tl_').hidden=false;this.mode(this.G.mode());if(!re)this.tip(this.s.d.tut?'':'数字は続けて並ぶ石の数')}
  hud(r,d){$('#tl_ em').innerHTML=d.hint>0?d.hint:ic('coin2')+40;$('#tl_ em').classList.toggle('z',d.hint<=0)}
  clock(t){const s=mmss(t);if(s!==this._c){this._c=s;$('#ck_').textContent=s}}
  end(){$('#tl_').hidden=true}
  mode(m){$('[data-a=m1]').classList.toggle('on',m===1);$('[data-a=m2]').classList.toggle('on',m===2);$('.ti_').style.background=SK[this.s.d.sk].c}
  m1(){this.G.setMode(1)}m2(){this.G.setMode(2)}un(){this.G.undo()}hi(){this.G.hint()}menu(){this.G.pause()}
  pause(){this.h.hidden=true;const d=this.s.d;this.set(this.pn('ひと休み',`<div class="col"><button class="b1 xl" data-a="resume">続ける</button><button class="b2" data-a="rs_">はじめから</button><button class="b2" data-a="ax">そろった列に自動でしるし: ${d.ax?'する':'しない'}</button><button class="b2" data-a="settings">設定</button><button class="b2" data-a="back">ホームへ</button></div>`,'',0),'pan')}
  rs_(){this.G.restart()}ax(){this.s.d.ax^=1;this.pause()}
  shop(v,b){document.body.classList.add('shp');super.shop(v,b)}
  close(){document.body.classList.remove('shp');super.close()}
  result(up){const r=this.G.runData();this.h.hidden=true;const pic=r.k==='pic';this.set(this.pn(pic?r.p.n:'文様',`<i data-m></i><div class="sts"><div><small>時間</small><b>${mmss(r.t)}</b></div><div><small>ヒント</small><b>${r.hint}</b></div><div><small>コイン</small><b>+${r.coin}</b></div></div>${up?'<p class="lv">課題を全部達成 コイン 150、ヒント 2</p>':this.ml()}<div class="rw"><button class="b2" data-a="back">ホーム</button><button class="b1" data-a="${pic?'nx':'on_'}">${pic?'次の絵':'次の文様'}</button></div>`,'rs',0),'pan');const c=this.G.mini(r.p,420);c.className='mn';$('[data-m]',this.o).replaceWith(c)}
  on_(){this.go_(this.s.d.sz)}
}
