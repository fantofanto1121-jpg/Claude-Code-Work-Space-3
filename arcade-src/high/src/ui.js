import {Base,$,F,ic} from '../../ui/src/base.js';
import {SK,WHO,LV,RULE} from './data.js';
import {TT} from './core.js';
export class UI extends Base{
  constructor(G,save){super(G,save,{id:'high',title:'HIGH TABLE',best:'',tag:'',upTitle:'',play:'',
    hud:`<button class="cb" id="mu_" data-a="menu" aria-label="メニュー">${ic('menu')}</button><div id="rd_"></div><div id="st_"></div><div id="cl_"></div><div id="me_"></div><div id="bt_"><button class="b2" data-a="ps_">パス</button><button class="b1" data-a="ou_">出す</button></div>`,
    reward:()=>'3つ達成でコイン 200',shop:{title:'卓',icon:'tile',use:'この卓で遊ぶ',list:SK.map((c,i)=>({...c,id:i,img:'k'+i})),cur:()=>save.d.sk,own:i=>save.d.own.includes(i),preview:i=>G.preview(i),take:i=>{save.d.sk=i;G.preview(null)},back:()=>G.preview(null)},ups:()=>[],
    guide:{h:{t:'大富豪',p:[['h1','目指すこと','4人で順番に札を出し、手札を先になくした人から順に、大富豪、富豪、貧民、大貧民になります。5回戦の合計点で優勝が決まります。'],['h2','札の強さ','3 がいちばん弱く、K、A、2 と強くなります。いちばん強いのはジョーカーです。'],['h3','出し方','場に出ている札と同じ枚数、同じ形で、もっと強い札を出します。場に何もなければ、好きな形で出せます。'],['h4','パスと場の流れ','出せないとき、出したくないときはパス。全員がパスすると場が流れ、最後に出した人が次を始めます。'],['h5','特別な決まり','8切り、革命、しばり、スペ3返し、都落ちがあります。ホームの「ルール」で、1つずつ入り切りできます。'],['h6','札の交換','2回戦からは、前の順位で札を交換します。大富豪と富豪は、わたす札を自分でえらべます。']]}},help:'手札を早く出しきった人から、大富豪、富豪、貧民、大貧民になります。<br>場の札より強い札を、同じ枚数で出します。弱い順に 3 4 5 … K A 2 ジョーカーです。<br>同じ数字は2枚から4枚までまとめて出せます。ジョーカーはどの札の代わりにもなります。<br>出せないとき、出したくないときはパス。全員がパスすると、最後に出した人が好きな札から始めます。<br>2回戦からは、大貧民は強い札2枚を大富豪に、貧民は1枚を富豪にわたします。<br>ジョーカー1枚には♠3だけが勝てます。<br>5回戦の合計点で優勝が決まります。1位5点、2位3点、3位1点。<br>パソコン: Enterかスペースで出す、何もえらばずに押すとパス',lic:'札、似顔絵、卓: このゲームのために制作<br>書体: Zen Old Mincho、Limelight (SIL OFL 1.1)'});
    this.h.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)this[b.dataset.a]?.(b.dataset.v)})}
  home(){const d=this.s.d,m=this.s.missions();this.h.hidden=true;document.body.classList.remove('shp');this.set(`<header class="tb"><div class="pu">${ic('coin2','コイン')}${F(d.coins)}</div><button class="cb gq" data-a="guide">遊び方</button><button class="cb" data-a="settings" aria-label="設定">${ic('gear')}</button></header><h1 class="ti"><img src="title.webp" alt="HIGH TABLE"></h1><section class="go"><button class="b1 xl" data-a="g5">大富豪を始める<small>5回戦${d.win?`　優勝 ${F(d.win)}回`:''}</small></button><div class="rw"><button class="b2" data-a="g1">1回だけ</button><button class="b2" data-a="lv_">相手: ${LV[d.lv]}</button></div></section><nav class="dk"><button data-a="rules">${ic('list')}<span>ルール</span></button><button data-a="mis">${ic('check2')}<span>課題 ${m.filter(x=>x.done).length}/3</span></button><button data-a="shop">${ic('tile')}<span>卓</span></button><button data-a="rank">${ic('trophy')}<span>順位</span></button><button data-a="acct">${ic('card')}<span>登録</span></button></nav>`,'home')}
  g5(n=5){n=+n||5;if(!this.gseen('h'))return this.howto('h',0,()=>this.G.start(n));this.G.start(n)}g1(){this.g5(1)}lv_(){const d=this.s.d;d.lv=(d.lv+1)%3;this.s.write();this.home()}
  rules(){const r=this.s.d.rule;this.sheet('ルール',`<div class="rl">${RULE.map(([k,n,t])=>`<button data-a="ru" data-v="${k}" class="${r[k]?'on':''}" aria-pressed="${r[k]}"><b>${n}</b><span>${t}</span><i></i></button>`).join('')}</div>`)}
  ru(k){const r=this.s.d.rule;r[k]=!r[k];this.s.write();this.rules()}
  play(re){this.set('');this.h.hidden=false;const g=this.G.game();this.hud(g);this.rev(g.rev);this.btn();$('#cl_').className=''}
  round(g){this.rev(false);this.tip('');this.ask()}
  hud(g){$('#rd_').innerHTML=g.rounds>1?`<u>${g.round}</u> / ${g.rounds} 回戦`:'1回勝負';const t=g.round>1&&g.rank&&!g.over?TT[g.rank.indexOf(0)]:'';$('#me_').innerHTML=`${t?`<b>${t}</b>`:''}${g.rounds>1?`<span>${g.pt[0]}点</span>`:''}`;$('#me_').hidden=!t&&g.rounds<2;$('#st_').innerHTML=[g.rev?'<b class="r">革命中</b>':'',g.lock?`<b>しばり ${g.lock.map(s=>'♠♥♦♣'[s]).join('')}</b>`:''].join('')}
  rev(on){document.body.classList.toggle('rv',!!on)}
  ask(to,n){const e=$('#bt_');this._n=n||0;$('[data-a=ou_]',e).textContent=n?'わたす':'出す';this.tip(n?`${WHO[to]}にわたす札を${n}枚えらぶ`:'')}
  btn(){const G=this.G,g=G.game();if(!g)return;const e=$('#bt_'),n=G.need(),my=G.myturn();e.classList.toggle('off',!n&&!my);if(!n&&this._n)this.ask();$('[data-a=ou_]',e).disabled=!G.can();const p=$('[data-a=ps_]',e);p.hidden=!!n;p.disabled=!(my&&g.f);p.classList.toggle('hot',my&&g.f&&!G.legal().length);if(!n)this.tip(my&&this.s.d.tut<2?(g.f?'光っている札から出せる。なければパス':'好きな札をえらんで出す'):'')}
  ou_(){this.G.out()}ps_(){this.G.pass()}
  call(t){const e=$('#cl_');e.innerHTML=`<span>${t}</span>`;e.className='';void e.offsetWidth;e.className='on_'}
  menu(){this.G.pause()}
  pause(){this.h.hidden=true;this.set(this.pn('ひと休み',`<div class="col"><button class="b1 xl" data-a="resume">続ける</button><button class="b2" data-a="rs_">はじめから</button><button class="b2" data-a="guide">遊び方</button><button class="b2" data-a="settings">設定</button><button class="b2" data-a="back">ホームへ</button></div>`,'',0),'pan')}
  rs_(){this.G.restart()}nr_(){this.G.nextRound()}
  shop(v,b){document.body.classList.add('shp');super.shop(v,b)}
  close(){document.body.classList.remove('shp');super.close()}
  result(last,up){const r=this.G.runData(),g=this.G.game(),p=g.rank.indexOf(0);this.h.hidden=true;const o=last&&g.rounds>1?[0,1,2,3].sort((a,b)=>g.pt[b]-g.pt[a]||g.rank.indexOf(a)-g.rank.indexOf(b)):g.rank;const T=last&&g.rounds>1?(r.win?'優勝':'試合終了'):TT[p];
    this.set(this.pn(T,`<ol class="rk_">${o.map((i,k)=>`<li class="${i===0?'me':''}"><img src="t/f${i===0?3:i-1}.webp" alt=""><b>${WHO[i]}</b><span>${TT[g.rank.indexOf(i)]}</span>${g.rounds>1?`<u>${g.pt[i]}</u>`:''}</li>`).join('')}</ol><p class="wt">コイン +${r.gain}</p>${last?(up?'<p class="lv">課題を全部達成 コイン 200</p>':this.ml()):''}<div class="rw"><button class="b2" data-a="back">ホーム</button><button class="b1" data-a="${last?'rs_':'nr_'}">${last?'もう一度':'次の回戦'}</button></div>`,'rs',0),'pan')}
}
