'use strict';
/* q:問題文 h:ヒント a:答え w:正解したときの説明 set:舞台 */
const ST=[
{q:'リンゴはぜんぶで何こ？',h:'見えているものが全部とはかぎらない。さわれるものは、全部さわってみて。',a:'7こ。スイカのうしろに1こ、はこの中に1こ。',w:'見えていたのは5こ。スイカのうしろと、はこの中に1こずつ。',set(S){
 S.img('apple',186,150,46,{z:1});[[42,70],[92,160],[44,176],[322,62],[262,186]].forEach(p=>S.img('apple',p[0],p[1],58));S.img('watermelon',186,116,126,{drag:1});
 S.img('cardboardBoxClosed',312,150,78,{z:4,tap:b=>{if(b.k)return;b.k=1;se('open');b.set('cardboardBoxOpen');const o=S.img('apple',312,142,46);o.go(312,104,300)}});S.pad(7,{unit:'こ'})}},
{q:'赤いボタンを\n10回押して',h:'「赤い」ボタンを押す。文は、とちゅうで変わることもある。',a:'青くなったら、赤にもどるまで待つ。9回めのあと文が変わったら、何も押さずに待つ。',w:'色も、問題文も、さいごまで見つづけた人の勝ち。',set(S){
 let n=0,blue=0,t;const c=S.text('0 / 10',180,58,30);const stop=new Set([3,4,7]);const reset=()=>{n=0;clearTimeout(t);S.ask('赤いボタンを\n10回押して');c.textContent='0 / 10'};
 S.img('btnR',180,220,220,{tap:b=>{if(blue){S.miss('それは青い',b);return reset()}if(n===9){S.miss('文が変わったのに',b);return reset()}n++;se('key',1+n*.05);c.textContent=n+' / 10';
  if(n===9){S.in(()=>S.ask('やっぱり、\nもう押さないで'),90);t=S.in(()=>S.win(b),4800)}else if(stop.has(n)){S.in(()=>{blue=1;b.set('btnB')},70);S.in(()=>{blue=0;b.set('btnR')},1300+Math.random()*1300)}}})}},
{q:'[[cat|ネコ]]をさがして',h:'部屋の中とは、だれも言っていない。',a:'問題文の「ネコ」をタップ。',w:'「ネコ」は、ずっと問題文の中にいた。',set(S){
 S.img('loungeSofa',122,220,200,{drag:1});S.img('pottedPlant',300,180,62,{drag:1});S.img('lampRoundTable',290,60,56,{drag:1});
 const bx=(x,y,w,a,t)=>S.img('cardboardBoxClosed',x,y,w,{tap:b=>{if(b.done)return;b.done=1;se('open');b.set('cardboardBoxOpen');const o=S.img(a,x,y-6,w*.52,{flat:1});o.go(x,y-w*.62,350);S.say(t,o)}});bx(90,350,112,'dog','イヌだった');bx(254,340,130,'fish','サカナだった');
 S.word('cat',()=>{const r=S.qEl.querySelector('[data-w]').getBoundingClientRect(),p=S.pt({clientX:r.left+r.width/2,clientY:r.top+r.height/2});S.win({x:p.x,y:p.y,w:90,h:60})})}},
{q:'冷蔵庫に、キリンを入れよう',h:'まず開けてみる。中は、空とはかぎらない。',a:'冷蔵庫を開け、ゾウを出してから、キリンを入れて閉める。',w:'先客のゾウには、出てもらった。キリンのことは、おぼえておこう。',set(S){fridge(S,{inn:'elephant',out:'giraffe',name:'キリン',inName:'ゾウ'})}},
{q:'文字の色が赤でも青でもなく、\n文字の意味が「みどり」でもない\nカードをタップしよう',h:'条件は3つ。1まいずつ、消していく。',a:'緑色で書かれた「あか」。',w:'色が緑で、意味は「あか」。条件に合うのはこれだけ。',set(S){
 const R='#d8351f',B='#2b62b0',G='#2c8a4e',Y='#b98300';[['きいろ',B],['みどり',Y],['あお',R],['みどり',G],['あか',G],['あか',R]].forEach(([t,c],i)=>S.add(`<div class="card" style="height:112px;font-size:${t.length>2?38:44}px;color:${c}">${t}</div>`,98+i%2*164,66+Math.floor(i/2)*128,150,{h:112,tap:b=>i===4?S.win(b):S.miss('条件に合わない',b)}))}},
{q:'ケーキとリンゴで、1100円。\nケーキは、リンゴより1000円高い。\nリンゴはいくら？',h:'リンゴが100円だとすると、ケーキは1100円になってしまう。',a:'50円。',w:'リンゴ50円、ケーキ1050円。差がちょうど1000円になる。',set(S){S.img('cake',122,116,170);S.img('apple',282,140,84);S.pad(50,{unit:'円',miss:{100:'それだと差が1000円にならない'}})}},
{q:'2つのボタンを\n同時に押して',h:'ボタンは、動かせる。',a:'2本の指で押す。または、片方をもう片方に重ねて押す。',w:'2本の指で押しても、重ねて押しても正解。',set(S){
 const dn=new Set();let a,c;const P=(b,v)=>{const nm=b===a?'btnR':'btnB';if(v){dn.add(b);if(dn.size===2){a.set('btnRd');S.win({x:(a.x+c.x)/2,y:(a.y+c.y)/2,w:160,h:120})}}else dn.delete(b)};
 const T=b=>Math.hypot(a.x-c.x,a.y-c.y)<62?S.win(b):S.miss('片方しか押せていない',b);
 a=S.img('btnR',96,210,132,{drag:1,press:P,tap:T});c=S.img('btnB',264,210,132,{drag:1,press:P,tap:T})}},
{q:'「8」をつくって',h:'1つで8になる数字はない。',a:'「0」を、もうひとつの「0」のすぐ上に重ねる。',w:'0の上に0を重ねると、8になる。',set(S){
 const N=[];const f=b=>{for(const o of N)if(o!==b&&b.t==='0'&&o.t==='0'&&Math.abs(b.x-o.x)<34&&Math.abs(b.y-o.y)<100&&Math.abs(b.y-o.y)>14){const u=b.y<o.y?b:o,d=u===b?o:b;b.go(b===u?d.x:u.x,b===u?d.y-61:u.y+61,160);S.win({x:d.x,y:d.y-30,w:80,h:150},220);return}};
 [['3',70,90],['0',250,110],['5',110,290],['0',290,300],['1',190,200]].forEach(([t,x,y])=>{const b=S.add(`<div style="font:400 86px/76px Head;text-align:center;height:76px">${t}</div>`,x,y,66,{h:76,drag:1,drop:f});b.t=t;N.push(b)})}},
{q:'だれがいるか、\nしっかりおぼえて',h:'「おぼえた」を押すと、ならび順が変わって、1匹ふえる。',a:'あとから1匹だけ加わる。「やりなおす」で、もう一度おぼえなおせる。',w:'9匹の中から、よく見やぶった。',set(S){
 const sh=a=>{for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};const P=sh('fox tiger penguin pig deer monkey dog panda koala bunny cow lion'.split(' ')).slice(0,9),nw=P[8],p=i=>[66+i%3*114,62+Math.floor(i/3)*112];let O=P.slice(0,8).map((n,i)=>S.img(n,...p(i),78));
 const b=S.btn('おぼえた',180,390,200,()=>{b.remove();const c=S.add('<div style="height:430px;border-radius:24px;background:#7c2a1c;box-shadow:inset 0 0 0 8px rgba(255,255,255,.12)"></div>',180,-300,350,{h:430,z:50});c.go(180,205,400);
  S.in(()=>{O.forEach(o=>o.el.remove());sh(P.slice()).forEach((n,i)=>S.img(n,...p(i),78,{tap:x=>{if(n===nw)S.win(x);else S.miss('さっきもいた',x)}}).nw=n===nw);S.ask('さっき、いなかったのは\nだれ？');c.go(180,-400,500);S.in(()=>c.el.remove(),550)},900)},52)}},
{q:'みんなを、向こう岸へ運ぼう。\n舟にのせられるのは1つ。\n目をはなすと、キツネはウサギを、\nウサギはニンジンを食べてしまう。',h:'一度運んだものを、つれて帰ってもいい。',a:'ウサギを運ぶ→もどる→キツネを運ぶ→ウサギをつれて帰る→ニンジンを運ぶ→もどる→ウサギを運ぶ。',w:'つれて帰る、という一手に気づけるかどうか。',set(S){
 S.add('<div style="height:176px;background:#4f8fb8"></div>',180,190,1600,{h:176,z:0});let side=0,on=null,mv=0;const Y=[322,64],BY=[238,136];const boat=S.img('boat',180,238,124,{flat:1,z:2}),dog=S.img('dog',154,224,50,{flat:1,z:3});const I=[];
 const put=(b,m=250)=>{b.el.style.zIndex=4;if(on===b)b.go(206,BY[side]-12,m);else b.go(b.X,Y[b.s],m)};
 const tap=b=>{if(mv)return;if(on===b){on=null;b.s=side;put(b);se('drop');if(I.every(x=>x.s===1&&x!==on))S.win({x:180,y:64,w:160,h:80},300)}else if(b.s!==side)S.say('舟が向こう側にある',b);else if(on)S.say('舟はもういっぱい',boat);else{on=b;put(b);se('pick')}};
 [['fox',76,66],['bunny',180,58],['carrot',284,28]].forEach(([n,x,w])=>{const b=S.img(n,x,322,w,{tap});b.X=x;b.s=0;I.push(b)});
 const reset=()=>{side=0;on=null;boat.go(180,238,300);dog.go(154,224,300);I.forEach(b=>{b.s=0;b.show(true);put(b,300)});mv=0};
 S.btn('舟を出す',180,394,190,()=>{if(mv)return;mv=1;const from=side;side=1-side;if(on)on.s=side;boat.go(180,BY[side],600);dog.go(154,BY[side]-14,600);if(on)on.go(206,BY[side]-12,600);const[f,r,c]=I,at=b=>b!==on&&b.s===from;
  S.in(()=>{const e=at(f)&&at(r)?r:at(r)&&at(c)?c:null;if(e){e.show(false);S.miss(e===r?'ウサギが食べられた':'ニンジンが食べられた',{x:e.X,y:Y[from],w:60,h:60});S.in(reset,1300)}else mv=0},640)},52)}},
{q:'3枚のカードをならべて、\nいちばん大きい数をつくろう',h:'カードは入れかえるだけじゃない。タップしてみて。',a:'6をタップして9にし、「952」とならべる。',w:'6をひっくり返すと9。だから952。',set(S){
 const X=[72,180,288],C=[];const pos=(b,i,m)=>{b.i=i;b.go(X[i],150,m)};
 ['2','6','5'].forEach((t,i)=>{const b=S.add(`<div class="card" style="height:136px;font:400 84px/1 Head">${t}</div>`,X[i],150,98,{h:136,drag:1,tap:b=>{b.f=!b.f;b.el.classList.add('go');b.el.style.setProperty('--t','.25s');b.rot(b.f?180:0);se('tap');S.in(()=>b.el.classList.remove('go'),280)},drop:b=>{let j=X.reduce((m,x,k)=>Math.abs(x-b.x)<Math.abs(X[m]-b.x)?k:m,0);const o=C.find(c=>c!==b&&c.i===j);if(o)pos(o,b.i,220);pos(b,j,180)}});b.t=t;b.i=i;C.push(b)});
 S.btn('これで決定',180,320,220,b=>{const v=[...C].sort((a,c)=>a.i-c.i).map(c=>c.f&&c.t==='6'?'9':c.t).join('');v==='952'?S.win({x:180,y:150,w:300,h:140}):S.miss(v==='652'?v+'より大きくできる':v+'より大きくできる',b.c)},60)}},
{q:'丸いケーキを、同じ大きさの\n8つに切り分けたい。\n包丁は最低で何回？',h:'上から切るだけが、切り方じゃない。',a:'3回。十字に2回、横から1回。',w:'上から十字に2回、横からまっぷたつに1回。これで8つ。',set(S){
 S.img('cake',180,116,200);S.pad(3,{unit:'回',miss:{4:'もっと少なくできる'}})}},
{q:'このドアを開けて',h:'押しても引いても開かないドアは、日本によくある。',a:'ドアを横に引っぱる。',w:'引き戸だった。取っ手にだまされてはいけない。',set(S){
 S.add('<div style="height:324px;background:#1b2338;border-radius:3px"></div>',180,199,146,{h:324,z:1});S.img('cat',180,300,104,{z:2,flat:1});S.img('doorframe',180,200,166,{z:3,flat:1});let k=0;
 S.img('door',180,200,166,{flat:1,drag:1,z:4,tap:b=>S.say(['カギはかかっていない','押してもだめ','引いてもだめ'][k++%3],{x:180,y:200,h:120}),move:x=>[Math.max(20,Math.min(340,x)),200],drop:b=>{if(Math.abs(b.x-180)>70){b.go(b.x<180?20:340,200,250);S.win({x:180,y:300,w:110,h:110},250)}else b.go(180,200,200)}})}},
{q:'37匹で、かけっこの勝ちぬき戦。\n1対1で、負けたらおしまい。\n優勝が決まるまで、何試合？',h:'試合の数より、負ける子の数を数えてみて。',a:'36試合。',w:'1試合で1匹が負ける。優勝の1匹をのぞく36匹が負けるまで、36試合。',set(S){[['fox',66,130],['bunny',142,92],['dog',218,130],['tiger',294,92]].forEach(a=>S.img(...a,82));S.pad(36,{unit:'試合'})}},
{q:'10本のロウソクに火をつけた。\n3本だけ吹き消して、朝まで待った。\n残っているロウソクは何本？',h:'火がついたままのロウソクは、朝までにどうなる？',a:'3本。',w:'火がついた7本は、燃えつきてなくなる。消した3本だけが残る。',set(S){
 for(let i=0;i<10;i++){const off=[2,5,6].includes(i),x=42+i%5*69,y=i<5?66:172;S.img(off?'candle':'candleL',x,y+(off?9:0),off?21:18.6)}S.pad(3,{unit:'本',miss:{7:'朝まで燃えつづけたら？',10:'朝まで燃えつづけたら？',0:'消したロウソクは？'}})}},
{q:'光る順番を\nおぼえて',h:'さいごの1匹から、さかのぼる。声に出しておぼえるのがコツ。',a:'はねた順番の、逆の順にタップする。まちがえると、新しい順番でもう一度。',w:'逆からでも思い出せるなら、本物。',set(S){
 let q=[],k=0,go=0;const A=['pig','penguin','fox','koala','chick','cow'].map((n,i)=>S.img(n,66+i%3*114,120+Math.floor(i/3)*150,88,{tap:b=>{if(!go)return;b.fx('hop');if(b===q[q.length-1-k]){se('key',1+k*.1);if(++k===q.length)S.win(b,250)}else{go=0;S.miss('ちがう順番',b);S.in(run,1500)}}}));
 const run=()=>{go=0;k=0;q=[];S.ask('光る順番を\nおぼえて');while(q.length<5){const b=A[Math.floor(Math.random()*6)];if(b!==q[q.length-1])q.push(b)}q.forEach((b,i)=>S.in(()=>{se('key',1+i*.08);b.el.animate([{filter:'brightness(1)',translate:'0 0'},{filter:'brightness(1.5)',translate:'0 -20px'},{filter:'brightness(1)',translate:'0 0'}],480)},700+i*640));S.in(()=>{go=1;S.ask('では、逆の順番で\nタップして')},900+q.length*640)};run()}},
{q:'「？」に入る数は？',h:'さいごの行の絵は、上の行とまったく同じ？ かけ算の順番にも注意。',a:'22。リンゴ10、バナナ4、イチゴ2、半分のリンゴは5。',w:'半分のリンゴは5。2+5×4で、22。',set(S){
 const i=(n,h=34)=>`<img src="img/${n}.webp" alt="" style="height:${h}px;vertical-align:middle;margin:0 5px">`,a=i('apple'),b=i('banana',28),s=i('strawberry'),r=t=>`<div style="height:51px;display:flex;align-items:center;justify-content:center">${t}</div>`;
 S.add(`<div class="card" style="height:222px;font:400 25px Head"><div>${r(a+'+'+a+'+'+a+' = 30')}${r(a+'+'+b+'+'+b+' = 18')}${r(b+'−'+s+' = 2')}${r(s+'+'+i('appleHalf')+'×'+b+' = ？')}</div></div>`,180,112,300,{h:222});S.pad(22,{y:244,miss:{42:'さいごの行の絵を、よく見て',28:'かけ算が先',48:'さいごの行の絵を、よく見て'}})}},
{q:'まっくらで見えない。\n明かりをつけて',h:'画面をなぞると、まわりが見える。物は、引っぱって動かせる。',a:'右下の箱をどかすと、うしろにランプがある。それをタップ。',w:'ランプが見つかって、ひと安心。',set(S){
 const L=S.img('lampRoundTable',288,342,46,{tap:b=>{d.style.transition='opacity .5s';d.style.opacity=0;se('open');S.win(b,500)}});
 S.img('loungeSofa',110,300,170,{drag:1,tap:b=>S.say('ソファだった',b)});S.img('pottedPlant',70,110,54,{drag:1,tap:b=>S.say('植木ばちだった',b)});S.img('candle',300,120,26,{tap:b=>S.say('火がない',b)});S.img('cardboardBoxClosed',288,338,104,{drag:1,tap:b=>S.say('はこだった',b)});S.img('cardboardBoxClosed',190,150,92,{drag:1,tap:b=>S.say('はこだった',b)});S.img('koala',196,376,58,{tap:b=>S.say('ねむい…',b)});
 const d=document.createElement('div');d.className='bgfx';d.style.zIndex=30;S.el.append(d);const lit=(x,y)=>{const r=d.getBoundingClientRect(),s=S.el.getBoundingClientRect();const X=(s.left-r.left)/S.k+x,Y=(s.top-r.top)/S.k+y;d.style.background=`radial-gradient(circle at ${X}px ${Y}px,rgba(12,10,20,.05) 0,rgba(12,10,20,.45) 24px,#0f0d18 54px)`};lit(180,30);
 const f=e=>{const p=S.pt(e);lit(p.x,p.y)};S.area.addEventListener('pointermove',f);S.area.addEventListener('pointerdown',f);}},
{q:'いま、冷蔵庫の中に\nいるのは、だれ？',h:'第4問で、あなたは何をした？',a:'キリン。第4問で入れたまま。',w:'第4問で入れたきり、だれも出していない。',set(S){S.img('fridgeC',180,120,132,{tap:b=>S.miss('開けて見るのは、なし',b)});S.choice(['ゾウ','キリン','ペンギン','だれもいない'],1,300,['もう出ていった','','まだ入っていない','ほんとうに？'])}},
{q:'深さ10メートルの井戸の底に、イモムシ。\n昼に3メートル登り、夜に2メートルすべる。\n外に出られるのは、何日め？',h:'さいごの日だけは、すべり落ちない。',a:'8日め。',w:'7日で7メートル。8日めの昼に3メートル登って、外に出る。',set(S){
 S.add('<div style="height:214px;background:rgba(20,10,0,.32);border-left:16px solid #a58a78;border-right:16px solid #a58a78"></div>',180,116,150,{h:214});S.img('caterpillar',180,178,76);S.pad(8,{unit:'日め',miss:{10:'さいごの日は、どうなる？'}})}},
{q:'サルに[[b|バナナ]]を\n5本あげて',h:'もう1本も、画面の中に見えている。',a:'4本のバナナと、問題文の「バナナ」をサルにわたす。',w:'5本めは、問題文の「バナナ」。',set(S){
 let n=0;const m=S.img('monkey',180,120,140,{});const c=S.text('0 / 5',180,226,26);
 const eat=b=>{if(!S.near(b,m,110))return false;b.show&&b.show(false);n++;c.textContent=n+' / 5';se('key',1+n*.12);m.fx('hop');if(n===5)S.win(m,300);else if(n===4)S.say('もう1本たべたい',m);return true};
 [[56,320],[138,350],[222,350],[304,320]].forEach(p=>S.img('banana',p[0],p[1],82,{drag:1,drop:eat}));
 let used=0;S.word('b',(e,w)=>{if(used)return;e.preventDefault();used=1;const p=S.pt(e);w.style.opacity=.25;se('pick');const g=S.add('<div style="font-size:26px;color:var(--fg);text-align:center">バナナ</div>',p.x,p.y,110,{h:36,z:60});
  const mv=ev=>{if(ev.pointerId===e.pointerId){const q=S.pt(ev);g.at(q.x,q.y)}},up=ev=>{if(ev.pointerId!==e.pointerId)return;off();if(!S.dead&&!eat(g)){g.show(false);w.style.opacity='';used=0}};
  const off=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);S.T.push(off)})}},
{q:'3つの箱の名札は、ぜんぶまちがい。\n1つの箱から、くだものを1こだけ見て、\n3つとも中身を当てたい。どの箱から？',h:'「リンゴとバナナ」の箱の本当の中身は、2種類にしぼれる。',a:'「リンゴとバナナ」の箱。',w:'この箱は名札がうそだから、中身は1種類だけ。1こ見れば、のこりも全部決まる。',set(S){
 [['リンゴ',90,110],['バナナ',270,110],['リンゴとバナナ',180,310]].forEach(([t,x,y],i)=>S.img('cardboardBoxClosed',x,y,132,{lb:t,tap:b=>i===2?S.win(b):S.miss('それだと決まらないことがある',b)}))}},
{q:'車がとまっている場所の番号は？',h:'運転する人の向きから見てみよう。',a:'87。番号は、さかさまに書かれている。',w:'さかさまに見ると、86・87・88・89・90・91とならんでいる。',set(S){
 S.add('<div style="height:196px;border-radius:14px;background:#2b2f38"></div>',180,112,352,{h:196,z:0});['16','06','68','88','','98'].forEach((t,i)=>{const x=36+i*57.600;if(i)S.add('<div style="height:170px;background:#fff6e4;border-radius:3px"></div>',x-28.800,106,4,{h:170,z:1});if(t)S.text(t,x,150,24,{css:{color:'#fff6e4'}});else S.img('carTop',x,104,48,{flat:1})});S.pad(87,{miss:{78:'おしい。向きがさかさま',97:'さかさまに見てみて'}})}},
{q:'ロウソクを、ぜんぶつけよう',h:'タップすると、その上下左右も入れかわる。同じ場所は、2回押すと元にもどる。',a:'左上、右上、まん中、下のまん中を1回ずつ。順番は自由。',w:'9本ぜんぶに火がついた。',set(S){
 const st=Array(9).fill(1),nb=i=>[i,i%3?i-1:-1,i%3<2?i+1:-1,i-3,i+3].filter(j=>j>=0&&j<9);const E=[];const dr=()=>E.forEach((b,i)=>{b.el.children[0].style.display=st[i]?'none':'';b.el.children[1].style.display=st[i]?'':'none'});
 for(let i=0;i<9;i++)E.push(S.add('<img src="img/candle.webp" alt="" style="position:absolute;bottom:4px;left:37px;width:30px"><img src="img/candleL.webp" alt="" style="position:absolute;bottom:4px;left:39px;width:26px">',68+i%3*112,72+Math.floor(i/3)*138,104,{h:128,tap:()=>{nb(i).forEach(j=>st[j]^=1);dr();se(st[i]?'open':'close');if(st.every(x=>x))S.win({x:180,y:210,w:160,h:160},250)}}));
 [0,2,4,7].forEach(i=>nb(i).forEach(j=>st[j]^=1));dr()}},
{q:'ペンギンが暑がっている。\nすずしくしてあげて',h:'冷蔵庫の中には、まだだれかいたはず。',a:'冷蔵庫を開け、キリンを出してから、ペンギンを入れて閉める。',w:'キリン、まだ入っていた。',set(S){fridge(S,{inn:'giraffe',out:'penguin',name:'ペンギン',inName:'キリン',ice:1})}},
{q:'5匹のネコが、5分で、魚を5匹食べる。\n100分で、魚を100匹食べるには、\nネコは何匹いればいい？',h:'ネコ1匹が、魚1匹を食べるのに何分かかる？',a:'5匹。',w:'1匹のネコが5分で1匹食べる。100分なら20匹。だから5匹でたりる。',set(S){
 [44,112,180,248,316].forEach((x,i)=>{S.img('cat',x,74,58);S.img('fish',x,172,48)});S.pad(5,{unit:'匹',miss:{100:'時間もふえている'}})}},
{q:'通りすぎるブタを、\nぜんぶ数えて',h:'ブタだけ見ていると、足をすくわれる。聞かれるのは、毎回ちがう。',a:'聞かれる動物は、毎回変わる。ブタ以外の、ヒヨコ・イヌ・ウサギも同時に数えておく。',w:'数えていないものを聞かれるのが、いちばん困る。',set(S){
 let P=[];const run=()=>{S.ask('通りすぎるブタを、\nぜんぶ数えて');P.forEach(e=>e.remove());P=[];const L='pig chick dog pig bunny pig cow chick dog pig chick bunny pig dog chick pig bunny chick pig'.split(' ');
  L.forEach((n,i)=>S.in(()=>{const b=S.img(n,-60,200+(i%3-1)*46,n==='chick'?64:86);b.el.style.zIndex=10+i%3;const a=b.el.animate([{left:'-60px'},{left:'430px'}],{duration:2300,easing:'linear'});$('img',b.el).animate([{transform:'translateY(0)'},{transform:'translateY(-12px)'},{transform:'translateY(0)'}],{duration:330,iterations:9});b.el.style.left='500px';S.in(()=>b.el.remove(),2350)},300+i*430));
  S.in(()=>{const[nm,un,an]=[['ヒヨコ','わ',5],['イヌ','匹',3],['ウサギ','匹',3]][Math.floor(Math.random()*3)];S.ans=an;S.ask('では、'+nm+'は\n何'+un+'いた？');const t=S.btn('もう一度見る',180,140,210,()=>run());P=[S.pad(an,{unit:un,miss:{7:'それはブタの数'}}),t]},300+19*430+2500)};
 P=[S.btn('スタート',180,210,200,()=>run(),64)]}},
{q:'正方形は、\nぜんぶでいくつ？',h:'小さい正方形が集まっても、正方形。',a:'30こ。1マスが16、2×2が9、3×3が4、全体が1。',w:'16+9+4+1で、30こ。',set(S){S.add('<svg viewBox="-4 -4 208 208" style="width:206px;display:block" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="square"><path d="M0 0H200V200H0ZM50 0V200M100 0V200M150 0V200M0 50H200M0 100H200M0 150H200"/></svg>',180,116,206,{h:206});S.pad(30,{unit:'こ',miss:{16:'大きい正方形もある',17:'まだある'}})}},
{q:'これに1つだけたして、\n「6」にしよう',h:'ローマ数字とはかぎらない。',a:'「S」を前につけて「SIX」。',w:'SIX。英語の6になった。',set(S){
 S.add('<div class="card" style="height:150px;font:400 96px/1 Head;letter-spacing:.04em"><span id="ix">IX</span></div>',180,110,280,{h:150});[['I',60],['S',140],['V',220],['+',300]].forEach(([t,x])=>S.add(`<div class="card" style="height:76px;font:400 48px/1 Head">${t}</div>`,x,310,68,{h:76,drag:1,drop:b=>{if(Math.abs(b.y-110)<80&&b.x>30&&b.x<330){if(t==='S'){b.show(false);$('#ix').textContent='SIX';S.win({x:180,y:110,w:200,h:120},260)}else{S.miss('6にならない',b);b.go(x,310,300)}}else b.go(x,310,300)}}))}},
{q:'3リットルと5リットルの入れ物で、\nちょうど4リットルをはかろう',h:'5から3へうつすと、2リットルのこる。その2を、とっておく。',a:'5に入れる→3へうつす→3をすてる→3へうつす→5に入れる→3へうつす。',w:'5リットルの入れ物に、ぴったり4リットル。',set(S){
 const v=[0,0],M=[3,5],u=34;const J=M.map((m,i)=>S.add(`<div style="position:relative;height:${m*u+8}px;border:5px solid var(--paper);border-top:0;border-radius:4px 4px 16px 16px;overflow:hidden;background:repeating-linear-gradient(to top,transparent 0 ${u-2}px,rgba(255,246,228,.35) ${u-2}px ${u}px)"><div style="position:absolute;left:0;right:0;bottom:0;height:0;background:#8fd0ec;opacity:.85;transition:height .35s"></div></div>`,i?270:90,196-(m*u+8)/2,104,{h:m*u+8}));
 const L=[0,1].map(i=>S.text('',i?270:90,220,20,{css:{fontFamily:'Body'}}));const dr=()=>{v.forEach((x,i)=>{J[i].el.firstChild.firstChild.style.height=x*u+'px';L[i].textContent=x+' / '+M[i]+' リットル'});se('rub',1.3);if(v[1]===4)S.win(J[1],400)};
 const mv=(a,b)=>{const t=Math.min(v[a],M[b]-v[b]);v[a]-=t;v[b]+=t;dr()};[0,1].forEach(i=>{const x=i?270:90;S.btn('入れる',x,270,152,()=>{v[i]=M[i];dr()},50);S.btn(i?'3へうつす':'5へうつす',x,328,152,()=>mv(i,1-i),50);S.btn('すてる',x,386,152,()=>{v[i]=0;dr()},50)});dr()}},
{q:'赤い手ぶくろが5組、青い手ぶくろが5組。\nまっくらな中で、かならず同じ色の\n左右をそろえるには、最低何枚取る？',h:'手ぶくろには右と左がある。いちばん運が悪いと、どうなる？',a:'11枚。',w:'運が悪いと、左ばかり10枚。次の1枚は右だから、かならずそろう。',set(S){
 const g=(c,f)=>`<svg viewBox="0 0 60 72" style="width:100%;display:block;${f?'transform:scaleX(-1)':''}"><path fill="${c}" d="M14 50V20a5 5 0 0 1 10 0V8a5 5 0 0 1 10 0V7a5 5 0 0 1 10 0V12a5 5 0 0 1 9 2V50Z"/><path fill="${c}" d="M18 52L3 36a5 5 0 0 1 8-7L24 42Z"/><rect x="13" y="50" width="41" height="17" rx="5" fill="#fff6e4"/></svg>`;
 for(let i=0;i<10;i++)for(let k=0;k<2;k++)S.add(g(i<5?'#d8351f':'#8fc0ea',k),40+i%5*70+(k?17:-17),64+Math.floor(i/5)*100,33,{h:40});S.pad(11,{unit:'枚',miss:{3:'左が2枚かもしれない',10:'おしい'}})}},
{q:'1匹だけ、なかまはずれ',h:'色も大きさも同じ。向きは？',a:'1匹だけ、左右が反対のネコがいる。',w:'36匹の中から、よく見つけた。',set(S){const z=Math.floor(Math.random()*36);for(let i=0;i<36;i++){const b=S.img('cat',35+i%6*58,42+Math.floor(i/6)*68,46,{tap:b=>i===z?S.win(b):S.miss('みんなと同じ',b)});if(i===z)$('img',b.el).style.transform='scaleX(-1)'}}},
{q:'「？」に入る数は？',h:'2つの数で、ひき算とたし算をしてみて。',a:'410。',w:'前の部分は、ひき算。うしろは、たし算。7−3=4、7+3=10で、410。',set(S){S.add('<div class="card" style="height:216px;font:400 32px/1.5 Head"><span>5 + 3 = 28<br>9 + 1 = 810<br>8 + 6 = 214<br>7 + 3 = ？</span></div>',180,112,260,{h:216});S.pad(410,{y:244,miss:{10:'ふつうの計算ではない'}})}},
{q:'下のボタンを押せば、クリア',h:'追いかけるほど、にげる。',a:'3秒ほど何もせず、ボタンがねむるのを待ってから押す。',w:'追わなければ、つかまる。',set(S){
 let last=performance.now(),sl=0;const b=S.add('<div class="card" style="height:70px;font-size:24px;background:var(--red);color:#fff">クリア</div>',180,320,170,{h:70,press:(b,v)=>{if(!v)return;if(sl){S.win(b);return}last=performance.now();let x,y;do{x=90+Math.random()*180;y=50+Math.random()*320}while(Math.hypot(x-b.x,y-b.y)<130);se('pick',1.3);b.go(x,y,170)}});b.el.style.cursor='pointer';
 S.area.addEventListener('pointerdown',()=>{if(!sl)last=performance.now()});S.every(()=>{if(!sl&&performance.now()-last>3200){sl=1;b.el.firstChild.textContent='すや…';b.el.firstChild.style.background='#7a6a58';b.go(180,200,700)}},100)}},
{q:'ちょうど10秒で止めて',h:'数字は1秒で消える。心の中で数えて。',a:'スタートのあと10秒で止める。前後0.4秒までは正解。',w:'体内時計、ばっちり。',set(S){
 const t=S.text('0.0',180,130,92,{css:{fontVariantNumeric:'tabular-nums'}});let s=0,iv;const b=S.btn('スタート',180,310,230,()=>{if(!s){s=performance.now();b.textContent='ストップ';iv=S.every(()=>{const v=(performance.now()-s)/1000;t.textContent=v<1?v.toFixed(1):'？'},50)}else{const v=(performance.now()-s)/1000;iv();s=0;t.textContent=v.toFixed(2);b.textContent='もう一度';Math.abs(v-10)<=.4?S.win({x:180,y:130,w:170,h:120}):S.miss(v<10?'早すぎた':'おそすぎた',b.c)}},74)}},
{q:'毎日、ちょうど2倍にふえる草。\n1株だと、30日で池がいっぱいになる。\n2株から始めると、何日かかる？',h:'1株は、1日たつと何株になる？',a:'29日。',w:'2株は「1株の1日後」と同じ。早くなるのは、たった1日。',set(S){S.add('<div style="height:180px;border-radius:50%;background:#6fb3d6;box-shadow:inset 0 10px 0 rgba(0,20,40,.2)"></div>',180,122,330,{h:180});[[138,120],[222,138]].forEach(p=>{const b=S.img('pottedPlant',p[0],p[1],50,{flat:1});$('img',b.el).style.clipPath='inset(0 0 43% 0)'});S.pad(29,{unit:'日',miss:{15:'半分にはならない'}})}},
{q:'影がまちがっているのは、だれ？',h:'形は合っている。では、向きは？',a:'上の段のまん中、シカ。影だけ左右が反対。',w:'シカの影だけ、左右が反対だった。',set(S){
 [['bunny'],['deer',1],['elephant'],['monkey'],['fox'],['bee']].forEach(([n,s],i)=>{const x=66+i%3*114,y=66+Math.floor(i/3)*204;const w=84;S.add(`<img src="img/${n}.webp" alt="" style="filter:brightness(0);opacity:.36;${s?'transform:scaleX(-1)':''}">`,x,y+92,w,{z:1});S.img(n,x,y,w,{flat:1,tap:b=>s?S.win(b):S.miss('それは合っている',b)})})}},
{q:'リンゴが入った箱を、\n目で追って',h:'まばたきはがまん。見失ったら、もう一度見られる。',a:'リンゴの入った箱を目で追ってタップ。まちがえると、どこにあったか見せてくれる。',w:'すばらしい集中力。',set(S){
 const X=[66,180,294];let B=[],go=0,ap;const start=()=>{go=0;B.forEach(b=>b.el.remove());ap&&ap.el.remove();B=X.map((x,i)=>{const b=S.img('present',x,250,96,{tap:pick});b.i=i;return b});const w=Math.floor(Math.random()*3);B[w].win=1;ap=S.img('apple',X[w],110,62,{flat:1});S.in(()=>{ap.go(X[w],240,450);S.in(()=>{ap.show(false);se('drop');sh(0)},480)},900)};
 const sh=n=>{if(n>=15){go=1;S.say('リンゴはどれ？',null,130);return}const ms=Math.max(190,360-n*20);let a=Math.floor(Math.random()*3),c=(a+1+Math.floor(Math.random()*2))%3;const p=B.find(b=>b.i===a),q=B.find(b=>b.i===c);p.i=c;q.i=a;p.top();[[p,X[c],-1],[q,X[a],1]].forEach(([b,x,d])=>{b.el.animate([{left:b.x+'px',top:'250px'},{top:250+d*46+'px',offset:.5},{left:x+'px',top:'250px'}],{duration:ms,easing:'ease-in-out'});b.at(x,250)});se('tick');S.in(()=>sh(n+1),ms+50)};
 const pick=b=>{if(!go)return;go=0;const w=B.find(x=>x.win);ap.at(w.x,240).show(true).top().go(w.x,120,350);if(b===w)S.win({x:w.x,y:120,w:80,h:80},380);else{S.miss('こっちだった',{x:w.x,y:120,h:70,w:60});S.in(start,2000)}};start()}},
{q:'「おととい、わたしは8さいだった。\n来年、11さいになる」\nうそではない。今日は何月何日？',h:'おとといから来年までに、誕生日が3回ある。',a:'1月1日。誕生日は12月31日。',w:'誕生日は12月31日。きのう9さい、今年の終わりに10さい、来年11さい。',set(S){S.img('bunny',180,100,124);S.choice(['1月1日','12月31日','2月29日','4月1日'],0,270,['','おしい。あと1日','うるう年は関係ない','うそではない'])}},
{q:'1本も動かさずに、\n正しい式にしよう',h:'マッチを動かさないなら、紙を動かせばいい。',a:'紙を指でぐるっと回して、さかさまにする。',w:'さかさまにすると X = I + IX。10 = 1 + 9 で正しい。',set(S){
 const m=(x,y,l,r)=>`<img src="img/match.webp" style="position:absolute;height:${l}px;left:${x}px;top:${y}px;transform:translate(-50%,-50%) rotate(${r}deg)">`,H=75;
 const X=x=>m(x,H,96,32)+m(x,H,96,-32),I=x=>m(x,H,88,0);const b=S.add(`<div class="card" style="height:150px;position:relative">${X(48)}${I(98)}${m(140,H,40,90)}${m(140,H,40,0)}${I(182)}${m(226,H-11,42,90)}${m(226,H+11,42,90)}${X(286)}</div>`,180,205,334,{h:150,press:()=>{}});
 b.el.style.cursor='grab';let a0=null,r=0;const ang=e=>{const p=S.pt(e);return Math.atan2(p.y-205,p.x-180)*180/Math.PI};
 b.el.addEventListener('pointerdown',e=>{a0=ang(e)});b.el.addEventListener('pointermove',e=>{if(a0===null||S.over)return;const a=ang(e);let d=a-a0;if(d>180)d-=360;if(d<-180)d+=360;a0=a;r+=d;b.rot(r)});
 const up=()=>{if(a0===null||S.over)return;a0=null;const t=((r%360)+360)%360;b.el.classList.add('go');b.el.style.setProperty('--t','.3s');if(t>140&&t<220){b.rot(Math.round((r-180)/360)*360+180);S.win({x:180,y:205,w:150,h:150},350)}else{r=Math.round(r/360)*360;b.rot(r);S.say('ななめのままだと読みにくい',{x:180,y:205,h:160})}S.in(()=>b.el.classList.remove('go'),320)};b.el.addEventListener('pointerup',up);b.el.addEventListener('pointercancel',up)}},
{q:'文の中のまちがいを、\nぜんぶタップしよう',h:'まちがいは2つ見つかるはず。でも、文には何と書いてある？',a:'「分」「がが」「三つ」。',w:'「分」と「がが」で2つ。だから「三つ」と書いてあるのも、まちがい。',set(S){
 S.add('<div class="card" style="height:210px"></div>',180,190,340,{h:210,z:1});let n=0;const T=(t,x,y,k)=>S.add(`<div style="font-size:31px;line-height:44px;color:var(--ink);white-space:nowrap">${t}</div>`,x,y,t.length*31,{h:44,z:5,tap:b=>{if(b.k)return;if(!k){S.miss('そこは合っている',b);return}b.k=1;n++;se('key',1+n*.15);S.el.append(S.mark('o',{x:b.x,y:b.y,w:k,h:44}));if(n===3)S.win({x:180,y:190,w:150,h:150},300);else if(n===2)S.say('ほんとうに、それだけ？',null,70)}});
 T('この',75,130);T('分',121.5,130,40);T('には、',183.5,130);T('まちがい',106,190);T('がが',199,190,56);T('三つ',75,250,56);T('あります。',183.5,250)}},
{q:'長い線は、どっち？',h:'「同じ長さに見えない錯覚」を、知っている人ほど…',a:'下。ほんとうに少し長い。',w:'「どちらも同じ」が有名な答え。でも、この下の線はほんとうに長い。',set(S){
 S.add(`<svg viewBox="0 0 340 230" style="width:340px;display:block;overflow:visible" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="7"><path stroke="#fff6e4" d="M75 50H265"/><path class="fin" d="M45 22L75 50L45 78M295 22L265 50L295 78"/><path stroke="#fff6e4" d="M63 180H277"/><path class="fin" d="M93 152L63 180L93 208M247 152L277 180L247 208"/></svg>`,180,125,340,{h:230});
 S.text('上',20,58,20);S.text('下',20,188,20);const f=g=>b=>{S.el.querySelectorAll('.fin').forEach(p=>{p.style.transition='opacity .5s';p.style.opacity=g?0:1});g?S.win(b.c,500):S.miss(b.textContent==='上'?'矢印にだまされている':'ほんとうに？ よく見て',b.c)};
 S.btn('上',66,326,104,f(0));S.btn('同じ',180,326,104,f(0));S.btn('下',294,326,104,f(1))}},
{q:'時計の長い針と短い針は、\n1日に何回重なる？',h:'12時間のあいだに、何回重なるか数えてみて。11時台は？',a:'22回。',w:'11時台には重ならず、次は12時ちょうど。12時間で11回、1日で22回。',set(S){
 let t='';for(let i=0;i<12;i++)t+=`<path d="M100 14V${i%3?24:32}" transform="rotate(${i*30} 100 100)"/>`;S.add(`<svg viewBox="0 0 200 200" style="width:210px;display:block" stroke="#2b1a0e" stroke-linecap="round"><circle cx="100" cy="100" r="95" fill="#fff6e4" stroke="#2b1a0e" stroke-width="8"/><g stroke-width="6">${t}</g><path d="M100 100V52" stroke-width="11" transform="rotate(33 100 100)"/><path d="M100 100V30" stroke-width="7" stroke="#d8351f" transform="rotate(33 100 100)"/><circle cx="100" cy="100" r="8" fill="#2b1a0e"/></svg>`,180,116,210,{h:210});S.pad(22,{unit:'回',miss:{24:'11時台は？',23:'おしい',12:'1日は24時間'}})}},
{q:'「？」に入る数は？',h:'計算ではない。数字の形を見て。',a:'2。数字の中にある「あな」の数。',w:'8にはあなが2つ、0と6と9には1つ。2581なら、8の2つだけ。',set(S){S.add('<div class="card" style="height:216px;font:400 26px/1.75 Head"><span>8809=6　7111=0<br>2172=0　6666=4<br>9313=1　0000=4<br>8193=3　2581=？</span></div>',180,112,344,{h:216});S.pad(2,{y:244})}},
{q:'1から100まで書くと、\n数字の「9」は何回出てくる？',h:'一の位だけでなく、十の位にも9がある。',a:'20回。',w:'一の位に10回、十の位に10回。99は2回と数えて、20回。',set(S){S.add('<div class="card" style="height:170px;font:400 44px Head"><span>1 〜 100</span></div>',180,122,290,{h:170});S.pad(20,{unit:'回',miss:{10:'十の位にもある',11:'十の位にもある',19:'99には、9がいくつ？'}})}},
{q:'夜の橋を、4匹でわたる。\n一度にわたれるのは2匹まで。\n明かりは1つ。わたるときは必ず持ち、\n2匹なら、おそい子に合わせる。\n全員がわたるのに、最短で何分？',h:'おそい2匹を、いっしょにわたらせる。',a:'17分。1と2が行く→1がもどる→5と10が行く→2がもどる→1と2が行く。',w:'2+1+10+2+2で、17分。いちばん速い子に全部まかせると19分。',set(S){
 [['bunny',48,'1分'],['fox',136,'2分'],['pig',224,'5分'],['koala',312,'10分']].forEach(([n,x,t])=>S.img(n,x,116,76,{lb:t}));S.pad(17,{unit:'分',miss:{19:'もう少し速くできる',18:'もう少し速くできる'}})}},
{q:'ケーキを食べたのは1匹だけ。\n3匹のうち、ほんとうのことを\n言っているのも1匹だけ。犯人は？',h:'「もしネコが犯人なら…」と、順番にためしてみて。',a:'サル。',w:'サルが犯人なら、ネコとサルがうそつきで、正直なのはイヌだけ。ぴったり合う。',set(S){
 [['cat','ネコ','食べたのはイヌだよ'],['dog','イヌ','ぼくは食べていない'],['monkey','サル','わたしは食べていない']].forEach(([n,t,s],i)=>{const y=72+i*132;S.add(`<div class="card" style="height:84px;font-size:18px;line-height:1.5"><span><small style="color:var(--red)">${t}</small><br>${s}</span></div>`,232,y,232,{h:84});S.img(n,60,y,96,{tap:b=>n==='monkey'?S.win(b):S.miss(n==='cat'?'正直者が2匹になってしまう':'正直者が2匹になってしまう',b)})})}},
{q:'8この玉のうち、1こだけ重い。\nてんびんを使って、かならず見つけるには、\n最低で何回はかればいい？',h:'半分ずつではなく、3つのグループに分けてみて。',a:'2回。3こと3こをくらべて、つぎは1こと1こ。',w:'3対3ではかる。重いほうの3こか、のこりの2こから、もう1回で決まる。',set(S){for(let i=0;i<8;i++)S.img('iron',54+i%4*84,72+Math.floor(i/4)*92,64);S.pad(2,{unit:'回',miss:{3:'もっと少なくできる'}})}},
{q:'このゲームの名前は、\nアルファベットで何文字？',h:'ホーム画面を見に行ってもいい。',a:'10文字。THINKで5、TWICEで5。',w:'THINK TWICE。毎回見ていたのに、意外と出てこない。',set(S){S.img('apple',180,116,160);S.pad(10,{unit:'文字'})}},
{q:'1. この5つのうち、奇数の番号だけを守る。\n2. リンゴを押す。\n3. バナナを2回押す。\n4. イチゴを押す。\n5. さいごに、リンゴを1回押す。',h:'守るのは、1と3と5。',a:'バナナを2回、そのあとリンゴを1回。',w:'さいごまで読んで、もう一度考える。それがTHINK TWICE。',set(S){
 let s='';[['apple',90,120,118,'a'],['banana',262,130,140,'b'],['strawberry',180,300,100,'c']].forEach(([n,x,y,w,k])=>S.img(n,x,y,w,{tap:b=>{s+=k;if(!'bba'.startsWith(s)){s='';S.miss('さいしょから',b)}else if(s==='bba')S.win(b);else{se('key',1+s.length*.12);b.fx('hop')}}}))}}
];
const OPEN=1.37;
function fridge(S,o){
 const FX=118,FY=212,H=S.img('fridgeC',FX,FY,150,{z:2,tap:t});let open=0,inside=null;
 const mk=(n,x,y,w,nm)=>{const b=S.img(n,x,y,w,{drag:1,drop});b.nm=nm;b.fw=w;return b};
 const seat=b=>{b.in=1;inside=b;b.go(FX,FY+46,250).size(74/b.fw);b.el.style.zIndex=3};
 const sync=()=>{H.set(open?'fridgeL':'fridgeC');H.el.style.width=(open?150*OPEN:150)+'px';if(inside)inside.show(open)};
 function t(){open=!open;se(open?'open':'close');sync();if(!open&&inside===goal){S.win({x:FX,y:FY,w:150,h:200},150)}else if(open&&inside&&inside!==goal)S.say(o.inName+'がいる',{x:FX,y:FY,h:60})}
 function drop(b){const hit=Math.abs(b.x-FX)<78&&Math.abs(b.y-FY)<150;if(b.ice){if(S.near(b,goal,90)){b.show(false);S.say('おいしい。でも、まだ暑い',goal)}return}
  if(b.in&&!hit){b.in=0;inside=null;b.size(1);return}if(!hit)return;if(b.in){seat(b);return}
  if(!open){S.say('ドアが閉まっている',{x:FX,y:FY,h:200});b.go(280,b.home[1],300);return}
  if(inside){S.say('もう、いっぱい',{x:FX,y:FY,h:100});b.go(280,b.home[1],300);return}
  seat(b);if(b===goal)S.say('ドアが開けっぱなし',{x:FX,y:FY,h:220})}
 const goal=mk(o.out,280,290,o.out==='penguin'?96:124,o.name);
 if(o.inn){const g=mk(o.inn,FX,FY,124,o.inName);seat(g);g.el.classList.remove('go')}
 if(o.ice){const i=mk('icecream',296,120,44,'');i.ice=1}
 sync()}
