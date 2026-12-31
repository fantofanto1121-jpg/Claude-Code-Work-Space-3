import {Base,$,F,ic,esc} from '../../ui/src/base.js';
import {SK,UP,COST} from './data.js';
const PI={save:'ring',kick:'spring',mult:'x2',coin:'coin2'};
export class UI extends Base{
  constructor(G,save){super(G,save,{id:'pin',title:'KRAKEN TILT',best:'最高得点',tag:'大だこが巣くう船の上で、玉を打ち返せ',upTitle:'船の備え',play:`<button class="b1 xl" data-a="start">出航</button>`,
    hud:`<div id="sc2"><b>0</b><span></span></div><div id="bl"></div><div id="pp"></div><div id="bn"></div><div id="pg" hidden><i></i></div><div id="kh" hidden><span>クラーケン</span><i></i></div>`,
    reward:()=>'3つ達成でコイン 200',shop:{title:'玉',icon:'ball',use:'この玉で遊ぶ',list:SK.map((c,i)=>({...c,id:i,img:'b'+i})),cur:()=>save.d.sk,own:i=>save.d.own.includes(i),preview:i=>G.preview(i),take:i=>{save.d.sk=i;G.preview(i)},back:()=>G.preview(save.d.sk)},
    ups:d=>Object.entries(UP).map(([k,p])=>({k,icon:PI[k],n:p[0],d:p[1],l:d.up[k],max:5,v:p[2](d.up[k]),c:COST[d.up[k]],buy:()=>d.up[k]++})),
    guide:{p:{t:'ピンボール',p:[['p1','玉を打つ','長押しして離すと玉が飛び出します。画面の左半分で左の羽根、右半分で右の羽根。パソコンはスペースで打ち出し、左右キーで羽根です。'],['p2','点を取る','赤いブイに当てるたびに点が入ります。赤い坂を続けてかけあがるほど点が増え、5回で宝箱が開きます。'],['p3','大だこ退治','左右の触手の的を6つ全部たたくと、真ん中に大だこが現れます。何度も当てて沈めると大きな点です。'],['p4','海戦','大砲の穴に3回入れると、玉が3つに増えて得点が2倍になります。1つ残るまで続きます。'],['p5','倍率と終わり方','上の3つの道を全部通ると、得点の倍率が上がります。玉は3つ。羽根の間や外側に落ちると減り、なくなると終わりです。']]}},help:'スマホ: 画面の左半分と右半分で左右の羽根、長押しして離すと打ち出し、すばやく上へはらうと台をゆする<br>パソコン: 左右キーか Z と M で羽根、スペースか下キーの長押しで打ち出し、上キーで台をゆする、P で一時停止<br><b>触手の的</b>を全部たたくとクラーケンが現れます。何度も当てて沈めましょう。<br><b>大砲の穴</b>に3回入れると海戦です。玉が3つになり、得点が2倍になります。<br><b>坂</b>を続けてかけあがるほど高得点。5回で宝箱が開きます。<br><b>潮の3つの道</b>を全部通ると倍率が上がります。',lic:'板、樽、木箱: Poly Haven (CC0)<br>台、大だこ、大砲、海、効果音: このゲームのために制作<br>書体: Staatliches、Saira Extra Condensed、Yuji Syuku (SIL OFL 1.1)'})}
  start(v){if(!this.gseen('p'))return this.howto('p',0,()=>this.start(v));super.start(v)}
  shop(v,b){document.body.classList.add('shp');super.shop(v,b)}
  close(){document.body.classList.remove('shp');super.close()}
  play(re){document.body.classList.remove('shp');this.set('');this.h.hidden=false;if(!re){$('#pp').innerHTML='';$('#bn').className='';this.tip('');this._b=-1}$('#pg').hidden=true}
  power(v){const e=$('#pg');e.hidden=!v;e.firstChild.style.transform=`scaleY(${v})`}
  hud(T,s,lane){const t=F(Math.round(s/10)*10);if(this._t!==t){this._t=t;$('#sc2 b').textContent=t}const m=`${T.multi?'海戦 ×2 ':''}${T.x>1?`倍率 ×${T.x}`:''}`;if(this._m!==m){this._m=m;$('#sc2 span').textContent=m}if(this._b!==T.left){this._b=T.left;$('#bl').innerHTML=Array.from({length:Math.max(0,T.left)},()=>'<i></i>').join('')}const k=T.kr,e=$('#kh');if(e.hidden===!!k.up)e.hidden=!k.up;if(k.up)e.lastChild.style.setProperty('--v',k.hp/k.mx)}
  pop3(v,x,y,c=''){const E=$('#pp');if(E.children.length>10)E.firstChild.remove();const[a,b]=this.G.proj(x,y,.9),e=document.createElement('i');e.textContent=F(v);e.className=c||'';e.style.left=Math.min(innerWidth-50,Math.max(50,a))+'px';e.style.top=b+'px';E.append(e);setTimeout(()=>e.remove(),c?1300:760)}
  band(a,b,c=''){const e=$('#bn');e.innerHTML=`<b>${esc(a)}</b>${b?`<span>${b}</span>`:''}`;e.className='';void e.offsetWidth;e.className='in '+c}
  result(r,up){document.body.classList.remove('shp');this.res(r.best?'自己ベスト更新':'航海日誌',F(r.score),[['沈めた数',r.st.kra],['坂',r.st.ramp],['海戦',r.st.multi],['コイン',F(r.coin)]],up&&'課題を全部達成 コイン 200 を受け取りました')}
}
