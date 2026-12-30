import {Base,$,F,ic} from '../../ui/src/base.js';
import {SK,TOOL,LAST,NM,IT,today} from './data.js';
const mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
export class UI extends Base{
  constructor(G,save){super(G,save,{id:'thim',title:'TRIPLE THREAD',best:'',tag:'',upTitle:'',play:'',
    hud:`<div id="tp_"><button class="cb" data-a="menu" aria-label="メニュー">${ic('menu')}</button><div id="nm_"></div><div id="ck_"></div></div><div id="tl_">${TOOL.map(t=>`<button data-a="tl" data-v="${t.k}" aria-label="${t.n}">${ic(t.k)}<span>${t.n}</span><em></em></button>`).join('')}</div>`,
    reward:()=>'3つ達成でコイン 200、道具 2',shop:{title:'台',icon:'desk',use:'この台で遊ぶ',list:SK.map((c,i)=>({...c,id:i,img:'k'+i})),cur:()=>save.d.sk,own:i=>save.d.own.includes(i),preview:i=>G.preview(i),take:i=>{save.d.sk=i;G.pv=null},back:()=>{G.pv=null}},ups:()=>[],
    help:'上に何ものっていない札にさわると、下の箱へ移ります。<br>箱の中で同じ絵が3つそろうと消えます。<br>箱は7つまで。いっぱいになると終わりです。<br>全部の札を片づけるとクリア。続けて早くそろえるほどコインが増えます。<br>「もどす」は1手もどす。「まぜる」は残りの絵を入れかえる。「3つよける」は箱の左から3枚を外へ出します。<br>1箱片づけるごとに、キルトの布が1枚つながります。',lic:'裁縫道具、台、キルト: このゲームのために制作<br>書体: Kaisei Decol、Fraunces (SIL OFL 1.1)'});
    this.h.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)this[b.dataset.a]?.(b.dataset.v)})}
  home(){const d=this.s.d,m=this.s.missions(),n=Math.min(d.lv,LAST),dn=d.day===today();this.h.hidden=true;document.body.classList.remove('shp');this.set(`<header class="tb"><div class="pu">${ic('coin2','コイン')}${F(d.coins)}</div><button class="cb" data-a="settings" aria-label="設定">${ic('gear')}</button></header><h1 class="ti"><img src="title.webp" alt="TRIPLE THREAD"></h1><section class="go"><button class="b1 xl" data-a="nx">${d.lv>LAST?'もう一度遊ぶ':'箱を開ける'}<small>${n}/${LAST} 箱目</small></button><div class="rw"><button class="b2" data-a="boxes">箱をえらぶ</button><button class="b2" data-a="dly" ${d.lv>8?'':'disabled'}>${d.lv>8?`今日の箱${dn?ic('check','済み'):''}`:'8箱で開く'}</button></div></section><nav class="dk"><button data-a="mis">${ic('list')}<span>課題 ${m.filter(x=>x.done).length}/3</span></button><button data-a="shop">${ic('desk')}<span>台</span></button><button data-a="rank">${ic('trophy')}<span>順位</span></button><button data-a="acct">${ic('card')}<span>登録</span></button></nav>`,'home')}
  nx(){this.G.start(Math.min(this.s.d.lv,LAST))}dly(){this.G.start('day')}bx(n){this.G.start(+n)}
  boxes(){const d=this.s.d;this.sheet('箱をえらぶ',`<p class="wt"><span>${ic('crown')} は道具なしで片づけた箱</span></p><div class="dy">${Array.from({length:LAST},(_,i)=>{const n=i+1,o=n<=d.lv;return`<button data-a="bx" data-v="${n}" ${o?'':'disabled'} class="${n===d.lv?'now':n%10===0?'hd_':''}"><b>${n}</b>${d.cr[n]?ic('crown','道具なし'):''}</button>`}).join('')}</div>`);const b=this.o.querySelector('.now');b?.scrollIntoView({block:'center'})}
  play(re){this.set('');this.h.hidden=false;const r=this.G.runData();$('#nm_').innerHTML=r.day?'今日の箱':`<u>${r.n}</u> 箱目`;this._c='';this.hud(this.G.box(),r);this.clock(r.t);if(!re)this.tip(r.n===1&&this.s.d.tut<9?'同じ絵を3つ、下の箱に集める':'')}
  hud(s,r){const d=this.s.d;this.h.querySelectorAll('#tl_ button').forEach(b=>{const t=TOOL.find(q=>q.k===b.dataset.v),e=$('em',b);e.innerHTML=d[t.k]>0?d[t.k]:ic('coin2')+t.c;e.classList.toggle('z',d[t.k]<=0)});if(d.tut>=9)this.tip('')}
  clock(t){const s=mmss(t);if(s!==this._c){this._c=s;$('#ck_').textContent=s}}
  tl(k){this.G.tool(k)}
  menu(){this.G.pause()}
  pause(){this.h.hidden=true;this.set(this.pn('ひと休み',`<div class="col"><button class="b1 xl" data-a="resume">続ける</button><button class="b2" data-a="rs_">はじめから</button><button class="b2" data-a="settings">設定</button><button class="b2" data-a="back">ホームへ</button></div>`,'',0),'pan')}
  rs_(){this.G.restart()}
  shop(v,b){document.body.classList.add('shp');super.shop(v,b)}
  close(){document.body.classList.remove('shp');super.close()}
  ct_(){this.G.cont()}
  result(w,up){const r=this.G.runData(),d=this.s.d;this.h.hidden=true;if(!w){this.set(this.pn('箱がいっぱい',`<p class="wt">左の3枚をよけて、続きから遊べます</p><div class="col"><button class="b1 xl" data-a="ct_" ${d.coins>=100?'':'disabled'}>続ける ${ic('coin2')}100</button><div class="rw"><button class="b2" data-a="back">ホーム</button><button class="b2" data-a="rs_">はじめから</button></div></div>`,'',0),'pan');return}
    this.set(this.pn(r.day?'今日の箱を片づけた':`${r.n}箱目を片づけた`,`<i data-q></i>${r.used?'':`<p class="cr_">${ic('crown')}道具なし</p>`}<div class="sts"><div><small>時間</small><b>${mmss(r.t)}</b></div><div><small>連続</small><b>${r.best}</b></div><div><small>コイン</small><b>+${r.coin}</b></div></div>${up?'<p class="lv">課題を全部達成 コイン 200、道具 2</p>':this.ml()}<div class="rw"><button class="b2" data-a="back">ホーム</button><button class="b1" data-a="${r.day?'back':'nb'}">${r.day?'とじる':r.n<LAST?'次の箱':'終わり'}</button></div>`,'rs',0),'pan');const c=this.G.quilt(),e=$('[data-q]',this.o);if(!r.day){const q=document.createElement('canvas'),i=r.n-1,row=Math.max(0,Math.min(9,Math.floor(i/10)-1));q.width=604;q.height=190;q.className='ql';q.getContext('2d').drawImage(c,0,22+row*56-8,604,190,0,0,604,190);e.replaceWith(q)}else e.remove()}
  nb(){const n=this.G.runData().n;n<LAST?this.G.start(n+1):this.G.goHome()}
}
