import {Base,$,F,ic} from '../../ui/src/base.js';
import {SK} from './data.js';
export class UI extends Base{
  constructor(G,save){super(G,save,{id:'nine',title:'NINE LIVES',best:'自己ベスト',tag:'',upTitle:'',play:'',
    hud:`<div id="tp_"><button class="cb" data-a="menu" aria-label="メニュー">${ic('menu')}</button><div id="sc_">0</div><div id="fi_">${ic('fish','魚')}<b>0</b></div></div><div id="lf_"></div><div id="cl_"></div>`,
    reward:()=>'3つ達成でコイン 150',shop:{title:'猫',icon:'cat',use:'この猫で行く',list:SK.map((c,i)=>({...c,id:i,img:'n'+i})),cur:()=>save.d.sk,own:i=>save.d.own.includes(i),preview:i=>{G.pv=i},take:i=>{save.d.sk=i;G.pv=null},back:()=>{G.pv=null}},ups:()=>[],
    help:'画面をたたくと前へ1歩、横や後ろへはらうとその向きへ動きます。<br>車や電車をよけ、水路では舟に飛びのって渡ります。電車は鐘が鳴ってから来ます。<br>立ち止まりすぎると、街に置いていかれます。<br>魚を10匹ひろうか鈴を取ると、命がひとつ増えます。命が残っていれば、近くの歩道からやり直せます。<br>パソコン: 矢印キーか WASD',lic:'猫、車、路面電車、街並み: このゲームのために制作<br>書体: Zen Antique、Limelight、Federo (SIL OFL 1.1)'});
    this.h.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)this[b.dataset.a]?.()})}
  home(){const d=this.s.d,m=this.s.missions();this.h.hidden=true;document.body.classList.remove('shp');this.set(`<header class="tb"><div class="pu">${ic('coin2','コイン')}${F(d.coins)}</div><button class="cb" data-a="settings" aria-label="設定">${ic('gear')}</button></header><h1 class="ti"><img src="title.webp" alt="NINE LIVES"></h1><section class="go"><button class="b1 xl" data-a="start">歩きだす</button><p>${d.best?`いちばん遠くまで <b>${F(d.best)}</b> 列`:'まだ歩いていない'}</p></section><nav class="dk"><button data-a="mis">${ic('list')}<span>課題 ${m.filter(x=>x.done).length}/3</span></button><button data-a="shop">${ic('cat')}<span>猫</span></button><button data-a="rank">${ic('trophy')}<span>順位</span></button><button data-a="acct">${ic('card')}<span>登録</span></button></nav>`,'home')}
  start(){this.G.start()}
  play(re){this.set('');this.h.hidden=false;this._k='';if(!re){$('#cl_').className='';this.tip(this.s.d.tut?'':'たたくと前へ、はらうと横へ')}this.hud(this.G.runData())}
  hud(r){const k=r.n+'|'+r.fish+'|'+r.life;if(k===this._k)return;this._k=k;$('#sc_').textContent=F(r.n);$('#fi_ b').textContent=r.fish;$('#lf_').innerHTML=Array.from({length:Math.max(0,r.life)},()=>ic('cat')).join('')}
  call(t){const e=$('#cl_');e.innerHTML=`<b>${t}</b>`;e.className='';void e.offsetWidth;e.className='on_'}
  menu(){this.G.pause()}again(){this.G.again()}
  pause(){this.h.hidden=true;this.set(this.pn('ひと休み',`<div class="col"><button class="b1 xl" data-a="resume">続ける</button><button class="b2" data-a="again">はじめから</button><button class="b2" data-a="settings">設定</button><button class="b2" data-a="back">ホームへ</button></div>`,'',0),'pan')}
  shop(v,b){document.body.classList.add('shp');super.shop(v,b)}
  close(){document.body.classList.remove('shp');super.close()}
  result(up){const r=this.G.runData();this.h.hidden=true;this.set(this.pn(r.rec?'自己ベスト更新':r.why||'おしまい',`<p class="tot"><b>${F(r.n)}</b><small>列</small></p>${r.rec&&r.why?`<p class="wy">${r.why}</p>`:''}<div class="sts"><div><small>魚</small><b>${r.fish}</b></div><div><small>命の最大</small><b>${r.mx}</b></div><div><small>コイン</small><b>+${r.coin}</b></div></div>${up?'<p class="lv">課題を全部達成 コイン 150</p>':this.ml()}<div class="rw"><button class="b2" data-a="back">ホーム</button><button class="b1" data-a="again">もう一度</button></div>`,'rs',0),'pan')}
}
