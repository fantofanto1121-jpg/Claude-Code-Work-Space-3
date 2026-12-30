import {Base,$,F,ic} from '../../ui/src/base.js';
import {SK,BGS,FR} from './data.js';
const MD={cl:'3回まで',tm:'60秒勝負',ez:'ゆったり'};
export class UI extends Base{
  constructor(G,save){super(G,save,{id:'cut',title:'CLEAN CUT',best:'',tag:'',upTitle:'',play:'',
    hud:`<button class="cb" id="mu_" data-a="menu" aria-label="メニュー">${ic('menu')}</button><div id="sc_"><b>0</b><small></small></div><div id="lf_"><i></i><i></i><i></i></div><div id="tm_"></div><div id="cl_"></div><div id="fr_"></div>`,
    reward:()=>'3つ達成でコイン 200',shop:{title:'刃',icon:'blade',use:'この刃を使う',list:SK.map((c,i)=>({...c,id:i,img:'k'+i})),cur:()=>save.d.sk,own:i=>save.d.own.includes(i),preview:i=>G.preview(i),take:i=>{save.d.sk=i;G.preview(null)},back:()=>G.preview(null)},ups:()=>[],
    help:'飛んでくる果物を、指でなぞって切ります。<br>一振りで3つ以上切ると、切った数だけ点が増えます。まれに真ん中を切ると5倍です。<br>青い光は動きがゆっくりに、金の光は点が2倍になります。<br>つぼは切らないでください。<br><b>3回まで</b> 果物を落とすか、つぼを割ると1つ減ります。3つでおしまい<br><b>60秒勝負</b> つぼを割ると10点と3秒へります<br><b>ゆったり</b> 90秒、つぼはなし<br>パソコン: 押したまま動かす',lic:'果物、つぼ、台: このゲームのために制作<br>書体: Kaisei Opti、Bebas Neue (SIL OFL 1.1)'});
    this.h.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)this[b.dataset.a]?.()})}
  home(){const d=this.s.d,m=this.s.missions(),B=(k,c)=>`<button class="${c}" data-a="go_" data-v="${k}">${MD[k]}<small>${d.b[k]?F(d.b[k])+'点':'まだ'}</small></button>`;this.h.hidden=true;document.body.classList.remove('shp');this.set(`<header class="tb"><div class="pu">${ic('coin2','コイン')}${F(d.coins)}</div><button class="cb" data-a="settings" aria-label="設定">${ic('gear')}</button></header><h1 class="ti"><img src="title.webp" alt="CLEAN CUT"></h1><section class="go">${B('cl','b1 xl')}<div class="rw">${B('tm','b2')}${B('ez','b2')}</div></section><nav class="dk"><button data-a="shop">${ic('blade')}<span>刃</span></button><button data-a="bgs">${ic('tile')}<span>台</span></button><button data-a="book">${ic('fru')}<span>果物</span></button><button data-a="mis">${ic('list')}<span>課題 ${m.filter(x=>x.done).length}/3</span></button><button data-a="more">${ic('card')}<span>順位・登録</span></button></nav>`,'home')}
  more(){this.sheet('順位と登録',`<div class="col"><button class="b1" data-a="rank">順位を見る</button><button class="b2" data-a="acct">LapBitアカウント</button></div>`)}
  go_(m){this.G.start(m)}
  bgs(){const c=this.s.d.bg;this.sheet('台をえらぶ',`<div class="bg_">${BGS.map(b=>`<button data-a="sb" data-v="${b.i}" class="${b.i===c?'on':''}"><img src="t/bg${b.i}.webp" alt=""><span>${b.n}</span></button>`).join('')}</div>`)}
  sb(i){this.G.bg(+i);this.bgs()}
  book(){const c=this.s.d.cnt,k=Object.keys(c).length;this.sheet('切った果物',`<p class="wt">${k}/12 種類　あわせて <u>${F(Object.values(c).reduce((a,b)=>a+b,0))}</u> 個</p><div class="bk">${FR.map(f=>`<div class="${c[f.k]?'':'n'}"><img src="t/${f.k}_${c[f.k]?'c':'a'}.webp" alt=""><b>${c[f.k]?f.n:'まだ'}</b><u>${c[f.k]?F(c[f.k]):''}</u></div>`).join('')}</div>`)}
  play(re){this.set('');this.h.hidden=false;const g=this.G.game(),r=this.G.runData();this._k={};$('#lf_').hidden=r.m!=='cl';$('#tm_').hidden=r.m==='cl';this.life(g.life);$('#sc_ small').textContent=this.s.d.b[r.m]?'最高 '+F(this.s.d.b[r.m]):'';if(!re){$('#cl_').className='';$('#fr_').className='';this.tip(this.s.d.tut<1?'果物をなぞって切る':'')}}
  t(k,v,f){if(this._k[k]!==v){this._k[k]=v;f(v)}}
  hud(g,r){this.t('s',g.score,v=>{const e=$('#sc_ b');e.textContent=F(v);e.className='';void e.offsetWidth;e.className='on_'});if(r.m!=='cl')this.t('t',Math.ceil(g.T),v=>{const e=$('#tm_');e.textContent=v;e.classList.toggle('lo',v<=10)});this.t('d',g.dbl>0?1:0,v=>$('#sc_').classList.toggle('db',!!v))}
  life(n){this.h.querySelectorAll('#lf_ i').forEach((e,i)=>e.classList.toggle('x',i>=n))}
  call(t){const e=$('#cl_');e.innerHTML=t;e.className='';void e.offsetWidth;e.className='on_'}
  fresh(k){const f=FR.find(q=>q.k===k),e=$('#fr_');e.innerHTML=`<img src="t/${k}_c.webp" alt=""><span>${f.n}</span>`;e.className='';void e.offsetWidth;e.className='on_'}
  menu(){this.G.pause()}
  pause(){this.h.hidden=true;this.set(this.pn('ひと休み',`<div class="col"><button class="b1 xl" data-a="resume">続ける</button><button class="b2" data-a="rs_">はじめから</button><button class="b2" data-a="settings">設定</button><button class="b2" data-a="quit">やめる</button></div>`,'',0),'pan')}
  rs_(){this.G.restart()}
  shop(v,b){document.body.classList.add('shp');super.shop(v,b)}
  close(){document.body.classList.remove('shp');super.close()}
  result(up){const r=this.G.runData(),g=this.G.game();this.h.hidden=true;this.set(this.pn(r.why||'おしまい',`<p class="big_">${F(g.score)}<small>${r.rec?'自己最高':`最高 ${F(this.s.d.b[r.m])}`}</small></p><div class="sts"><div><small>切った</small><b>${g.cut}</b></div><div><small>一振り</small><b>${g.best||'-'}</b></div><div><small>真ん中</small><b>${r.cr}</b></div><div><small>コイン</small><b>+${r.coin}</b></div></div>${up?'<p class="lv">課題を全部達成 コイン 200</p>':this.ml()}<div class="rw"><button class="b2" data-a="back">ホーム</button><button class="b1" data-a="rs_">もう一度</button></div>`,'rs',0),'pan')}
}
