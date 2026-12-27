'use strict';
/* q:問題文 h:ヒント a:答え w:正解したときの説明 set:舞台 */
const ST=[
{q:'いちばん大きい動物はどれ？',h:'本物が目の前にいたら、と考えてみて。',a:'小さくかかれたゾウをタップ。',w:'大きいのは絵だけ。本物なら、ゾウがいちばん大きい。',set(S){
 [['chick',112,120,176],['elephant',300,72,58],['dog',84,322,120],['bee',250,276,140]].forEach(([n,x,y,w])=>S.img(n,x,y,w,{tap:b=>n==='elephant'?S.win(b):S.miss('大きいのは絵だけ',b)}))}},
{q:'リンゴが5こある。\nあなたは3こ取った。\nあなたのリンゴは何こ？',h:'聞かれているのは「残り」かな？',a:'3こ。',w:'残りは2こ。でも、あなたが取ったのは3こだから、持っているのは3こ。',set(S){
 [70,125,180,235,290].forEach((x,i)=>S.img('apple',x,i%2?96:140,74));S.pad(3,{unit:'こ',miss:{2:'それは残ったほう'}})}},
{q:'リンゴはぜんぶで何こ？',h:'見えているものが全部とはかぎらない。',a:'スイカを動かすと、うしろに1こ。ぜんぶで6こ。',w:'スイカのうしろに、1こかくれていた。',set(S){
 S.img('apple',214,128,54,{z:1});[[52,70],[110,160],[60,176],[310,64],[318,170]].forEach(p=>S.img('apple',p[0],p[1],64));
 S.img('watermelon',210,118,140,{drag:1});S.pad(6,{unit:'こ',miss:{5:'ほんとうに、それで全部？'}})}},
{q:'赤いボタンを\nぜったいに押さないで',h:'問題文のとおりにするだけ。',a:'何もさわらずに、6秒くらい待つ。',w:'何もしないのが正解。待つのも立派な答え。',set(S){
 let t;const arm=()=>{clearTimeout(t);t=S.in(()=>S.win(b),6500)};
 const b=S.img('btnR',180,210,220,{tap:x=>{x.set('btnRd');S.miss('押さないでって言ったのに',x);S.in(()=>x.set('btnR'),500);arm()}});arm();S.in(()=>!S.over&&b.fx('wob'),2600)}},
{q:'冷蔵庫に、ゾウを入れよう',h:'まずドアを開ける。入れたあとも、わすれずに。',a:'冷蔵庫をタップして開け、ゾウを入れて、もう一度タップして閉める。',w:'1. ドアを開ける　2. ゾウを入れる　3. ドアを閉める。かんたん。',set(S){fridge(S,{inn:null,out:'elephant',name:'ゾウ'})}},
{q:'冷蔵庫に、キリンを入れよう',h:'さっき、中に何を入れた？',a:'冷蔵庫を開け、ゾウを出してから、キリンを入れて閉める。',w:'さっき入れたゾウを出すのが先。冷蔵庫はつながっている。',set(S){fridge(S,{inn:'elephant',out:'giraffe',name:'キリン',inName:'ゾウ'})}},
{q:'動物みんなの集まりに、\n1匹だけ来ていない。だれ？',h:'ひとつ前の問題で、何をした？',a:'キリン。まだ冷蔵庫の中。',w:'キリンは、さっきあなたが冷蔵庫に入れた。',set(S){
 [['lion',180,76,96],['elephant',66,96,86],['monkey',292,96,76],['panda',110,186,80],['pig',250,186,80],['bunny',180,206,64]].forEach(a=>S.img(...a));
 S.choice(['ニワトリ','キリン','カメ','シマウマ'],1,298,['その子も来ていないけど…','','のんびり向かっている','しま模様を直している'])}},
{q:'重いのは、どっち？',h:'有名な問題とは、少しちがう。数字をよく見て。',a:'2kgのまくら。',w:'「鉄もまくらも同じ重さ」という問題に見せかけて、まくらは2kg。',set(S){
 S.img('iron',96,190,118,{tap:b=>S.miss('数字をよく見て',b),lb:'鉄の玉 1kg'});S.img('pillow',262,186,150,{tap:b=>S.win(b),lb:'まくら 2kg'});
 S.btn('どっちも同じ',180,350,220,b=>S.miss('その問題、知ってるつもり？',b.c))}},
{q:'パンはパンでも、\n食べられるパンはどれ？',h:'なぞなぞの答えを、先に言おうとしていない？',a:'ふつうの食パン。',w:'「食べられないパン」なら、フライパン。これは「食べられるパン」。',set(S){
 S.img('panF',98,112,160,{tap:b=>S.miss('それは食べられない',b)});S.img('panda',262,130,120,{tap:b=>S.miss('食べないで',b)});S.img('loaf',180,310,150,{tap:b=>S.win(b)})}},
{q:'ウサギにニンジンを\n食べさせてあげて',h:'ウサギは柵をこえられない。では、ニンジンは？',a:'ニンジンのほうを、ウサギまで引っぱる。',w:'動かすのはウサギじゃなくて、ニンジン。',set(S){
 for(let i=0;i<3;i++)S.img('fence_simple',196,120+i*88,150,{flat:1,r:90});
 let said=0;const r=S.img('bunny',84,230,104,{drag:1,move:(x,y,b)=>{if(x>124){if(!said){said=1;S.say('柵があって通れない',b);S.in(()=>said=0,1900)}return[124,y]}}});
 const c=S.img('carrot',300,210,48,{drag:1,drop:b=>{if(S.near(b,r,80)){b.show(false);r.fx('hop');S.win(r,350)}}})}},

{q:'夜にしてください',h:'明るいのは、だれのせい？',a:'太陽を画面の外まで引っぱる。',w:'太陽がしずめば、夜になる。',set(S){
 S.img('house',110,300,170);S.img('tree',268,290,100);const n=S.bg('linear-gradient(#16203f,#27345f)',0);
 S.img('sun',250,90,130,{drag:1,flat:1,lim:[-150,-200,510,600],drop:b=>{if(b.x<-12||b.x>372||b.y<-28||b.y>395||(b.y>270&&S.near(b,{x:110,y:300,w:1},50))){n.style.opacity=1;S.qEl.style.color='#fff6e4';const m=S.img('moon',260,90,84,{flat:1});m.size(.2);void m.el.offsetWidth;m.go(260,84,500).size(1);b.show(false);S.win(m,700)}else S.say('まだ明るい',b)}})}},
{q:'かけっこで、2位の子を\n追いぬいた。いま何位？',h:'ぬいた相手が、いた場所を考えて。',a:'2位。',w:'2位の子がいた場所に入るだけ。1位はまだ前にいる。',set(S){
 S.add('<div style="height:8px;border-radius:8px;background:currentColor;opacity:.25"></div>',180,190,350,{z:0});
 S.img('bunny',304,120,72);S.img('dog',196,130,84);S.img('cat',76,130,82);S.pad(2,{unit:'位',miss:{1:'1位の子は、まだ前にいる'}})}},
{q:'赤い文字をタップしよう',h:'読むのではなく、色を見る。',a:'赤い色で書かれた「みどり」。',w:'「あか」と書いてあっても、色は青。色を見るのが正解。',set(S){
 [['あか','#2b62b0',96,100],['みどり','#d8351f',264,100],['きいろ','#2c8a4e',96,290],['あお','#b98300',264,290]].forEach(([t,c,x,y])=>S.add(`<div class="card" style="height:140px;font-size:${t.length>2?40:48}px;color:${c}">${t}</div>`,x,y,150,{h:140,tap:b=>t==='みどり'?S.win(b):S.miss('文字の色は？',b)}))}},
{q:'[[cat|ネコ]]をさがして',h:'部屋の中には、いないかもしれない。文字なら見えているのに。',a:'問題文の「ネコ」をタップ。',w:'「ネコ」は、ずっと問題文の中にいた。',set(S){
 S.img('loungeSofa',122,220,200,{drag:1});S.img('pottedPlant',300,180,62,{drag:1});S.img('lampRoundTable',290,60,56,{drag:1});
 const bx=(x,y,w,a,t)=>S.img('cardboardBoxClosed',x,y,w,{tap:b=>{if(b.done)return;b.done=1;se('open');b.set('cardboardBoxOpen');const o=S.img(a,x,y-6,w*.52,{flat:1});o.go(x,y-w*.62,350);S.say(t,o)}});bx(90,350,112,'dog','イヌだった');bx(254,340,130,'fish','サカナだった');
 S.word('cat',()=>{const r=S.qEl.querySelector('[data-w]').getBoundingClientRect(),p=S.pt({clientX:r.left+r.width/2,clientY:r.top+r.height/2});S.win({x:p.x,y:p.y,w:90,h:60})})}},
{q:'28日がある月は、\n1年に何回ある？',h:'「28日まで」とは書いていない。',a:'12回。',w:'28日はどの月にもある。だから12回。',set(S){
 S.add('<div class="card" style="height:176px;overflow:hidden;grid-template-rows:44px 1fr"><div style="background:var(--red);width:100%;height:100%"></div><div style="font:400 82px/1 Head">28</div></div>',180,116,176,{h:176});S.pad(12,{unit:'回',miss:{1:'ほかの月にも28日はある'}})}},
{q:'大人の牛が、いつも\n飲んでいるのは？',h:'牛乳を飲むのは、だれ？',a:'水。',w:'牛乳は牛が「出す」もの。大人の牛は水を飲む。',set(S){
 S.img('cow',180,96,140);S.img('carton',100,290,76,{tap:b=>S.miss('それは牛が出すほう',b),lb:'牛乳'});S.img('glass',262,292,72,{tap:b=>S.win(b),lb:'水'})}},
{q:'「8」をつくって',h:'同じ形を2つ、重ねると？',a:'「0」を、もうひとつの「0」のすぐ上に重ねる。',w:'0の上に0を重ねると、8になる。',set(S){
 const N=[];const f=b=>{for(const o of N)if(o!==b&&b.t==='0'&&o.t==='0'&&Math.abs(b.x-o.x)<34&&Math.abs(b.y-o.y)<100&&Math.abs(b.y-o.y)>14){const u=b.y<o.y?b:o,d=u===b?o:b;b.go(b===u?d.x:u.x,b===u?d.y-61:u.y+61,160);S.win({x:d.x,y:d.y-30,w:80,h:150},220);return}};
 [['3',70,90],['0',250,110],['5',110,290],['0',290,300],['1',190,200]].forEach(([t,x,y])=>{const b=S.add(`<div style="font:400 86px/76px Head;text-align:center;height:76px">${t}</div>`,x,y,66,{h:76,drag:1,drop:f});b.t=t;N.push(b)})}},
{q:'雪だるまをとかそう',h:'空があやしい。',a:'雲をどかして、太陽を出す。',w:'雲がどけば、太陽が顔を出す。',set(S){
 S.img('sun',270,84,112,{flat:1});const m=S.img('snowman',130,270,150,{tap:b=>S.say('つめたい！',b)});
 S.img('cloud',262,92,176,{drag:1,flat:1,lim:[-120,-120,480,440],drop:b=>{if(Math.hypot(b.x-270,b.y-84)>100){S.over=true;m.el.style.cssText+=';transition:transform 1.3s ease-in,opacity 1.3s;transform-origin:50% 100%';m.el.style.transform='translate(-50%,-50%) scale(1.25,.12)';m.el.style.opacity=.55;se('rub',.7);S.in(()=>{S.over=false;S.win({x:130,y:350,w:130,h:70})},1300)}else S.say('まだ、かくれている',b)}})}},
{q:'まっくらな部屋に、マッチが1本。\n最初に火をつけるのはどれ？',h:'火をつけるために、まず必要なことは？',a:'マッチ。',w:'マッチに火をつけないと、ほかの何にもつけられない。',set(S){
 S.bg('#1c2b2c',.72);S.img('candle',84,120,44,{tap:b=>S.miss('その火はどこから？',b),lb:'ロウソク'});S.img('lampRoundTable',268,112,74,{tap:b=>S.miss('その火はどこから？',b),lb:'ランプ'});S.img('campfire_logs',96,310,140,{tap:b=>S.miss('その火はどこから？',b),lb:'まき'});
 const m=S.img('match',268,306,14,{tap:b=>{b.set('matchL');S.win(b,250)},lb:'マッチ'})}},
{q:'これを計算すると？',h:'かけ算が先。',a:'5。',w:'1×0だけが0になる。1+1+1+1+0+1で5。',set(S){
 S.add('<div class="card" style="height:130px;font:400 31px Head">1+1+1+1+1×0+1</div>',180,130,326,{h:130});S.pad(5,{miss:{0:'0になるのは一か所だけ',1:'0になるのは一か所だけ',6:'かけ算をわすれている'}})}},

{q:'2つのボタンを\n同時に押して',h:'指が1本でも、押せるようにできる。',a:'2本の指で押す。または、片方をもう片方に重ねて押す。',w:'2本の指で押しても、重ねて押しても正解。',set(S){
 const dn=new Set();let a,c;const P=(b,v)=>{const nm=b===a?'btnR':'btnB';if(v){dn.add(b);if(dn.size===2){a.set('btnRd');S.win({x:(a.x+c.x)/2,y:(a.y+c.y)/2,w:160,h:120})}}else dn.delete(b)};
 const T=b=>Math.hypot(a.x-c.x,a.y-c.y)<62?S.win(b):S.miss('片方しか押せていない',b);
 a=S.img('btnR',96,210,132,{drag:1,press:P,tap:T});c=S.img('btnB',264,210,132,{drag:1,press:P,tap:T})}},
{q:'この中で、いちばん\n遠くにあるものは？',h:'小さく見えるものが遠い、とはかぎらない。',a:'太陽。',w:'太陽まで、およそ1億5000万キロ。',set(S){
 S.bg('rgba(30,10,0,.17)').style.top='216px';const f=t=>b=>S.miss(t,b);
 S.img('sun',84,74,112,{flat:1,tap:b=>S.win(b)});S.img('cloud',252,84,120,{flat:1,tap:f('雲は数キロ先')});S.img('house2',300,206,46,{tap:f('歩いて行ける')});S.img('tree',206,214,26,{tap:f('小さくても、近い')});S.img('dog',110,320,110,{tap:f('目の前にいる')})}},
{q:'あなたは、からっぽの電車の運転士。\n5人乗って、2人おりて、4人乗った。\nいま、電車に何人いる？',h:'お客さんだけを数えていない？',a:'8人。お客さん7人と、運転士のあなた。',w:'お客さんは7人。運転しているあなたを入れて8人。',set(S){
 S.img('tram',180,122,146);S.pad(8,{unit:'人',miss:{7:'だれか、わすれていない？'}})}},
{q:'サルに[[b|バナナ]]を\n5本あげて',h:'4本しかない。もう1本は、文字の中に。',a:'4本のバナナと、問題文の「バナナ」をサルにわたす。',w:'5本めは、問題文の「バナナ」。',set(S){
 let n=0;const m=S.img('monkey',180,120,140,{});const c=S.text('0 / 5',180,226,26);
 const eat=b=>{if(!S.near(b,m,110))return false;b.show&&b.show(false);n++;c.textContent=n+' / 5';se('key',1+n*.12);m.fx('hop');if(n===5)S.win(m,300);else if(n===4)S.say('もう1本たべたい',m);return true};
 [[56,320],[138,350],[222,350],[304,320]].forEach(p=>S.img('banana',p[0],p[1],82,{drag:1,drop:eat}));
 let used=0;S.word('b',(e,w)=>{if(used)return;e.preventDefault();used=1;const p=S.pt(e);w.style.opacity=.25;se('pick');const g=S.add('<div style="font-size:26px;color:var(--fg);text-align:center">バナナ</div>',p.x,p.y,110,{h:36,z:60});
  const mv=ev=>{if(ev.pointerId===e.pointerId){const q=S.pt(ev);g.at(q.x,q.y)}},up=ev=>{if(ev.pointerId!==e.pointerId)return;off();if(!S.dead&&!eat(g)){g.show(false);w.style.opacity='';used=0}};
  const off=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);S.T.push(off)})}},
{q:'ペンギンが暑がっている。\nすずしくしてあげて',h:'冷蔵庫がある。でも、中にはだれかいたような。',a:'冷蔵庫を開け、キリンを出してから、ペンギンを入れて閉める。',w:'キリン、まだ入っていた。',set(S){fridge(S,{inn:'giraffe',out:'penguin',name:'ペンギン',inName:'キリン',ice:1})}},
{q:'3枚のカードをならべて、\nいちばん大きい数をつくろう',h:'カードは入れかえるだけじゃない。タップしてみて。',a:'6をタップして9にし、「952」とならべる。',w:'6をひっくり返すと9。だから952。',set(S){
 const X=[72,180,288],C=[];const pos=(b,i,m)=>{b.i=i;b.go(X[i],150,m)};
 ['2','6','5'].forEach((t,i)=>{const b=S.add(`<div class="card" style="height:136px;font:400 84px/1 Head">${t}</div>`,X[i],150,98,{h:136,drag:1,tap:b=>{b.f=!b.f;b.el.classList.add('go');b.el.style.setProperty('--t','.25s');b.rot(b.f?180:0);se('tap');S.in(()=>b.el.classList.remove('go'),280)},drop:b=>{let j=X.reduce((m,x,k)=>Math.abs(x-b.x)<Math.abs(X[m]-b.x)?k:m,0);const o=C.find(c=>c!==b&&c.i===j);if(o)pos(o,b.i,220);pos(b,j,180)}});b.t=t;b.i=i;C.push(b)});
 S.btn('これで決定',180,320,220,b=>{const v=[...C].sort((a,c)=>a.i-c.i).map(c=>c.f&&c.t==='6'?'9':c.t).join('');v==='952'?S.win({x:180,y:150,w:300,h:140}):S.miss(v==='652'?'まだ大きくできる':v+'より大きくできる',b.c)},60)}},
{q:'10本のロウソクに火をつけた。\n3本だけ吹き消して、朝まで待った。\n残っているロウソクは何本？',h:'火がついたままのロウソクは、朝までにどうなる？',a:'3本。',w:'火がついた7本は、燃えつきてなくなる。消した3本だけが残る。',set(S){
 for(let i=0;i<10;i++){const off=[2,5,6].includes(i),x=42+i%5*69,y=i<5?66:172;S.img(off?'candle':'candleL',x,y+(off?9:0),off?21:18.6)}S.pad(3,{unit:'本',miss:{7:'朝まで燃えつづけたら？',10:'朝まで燃えつづけたら？',0:'消したロウソクは？'}})}},
{q:'このドアを開けて',h:'押しても引いても開かないドアは、日本によくある。',a:'ドアを横に引っぱる。',w:'引き戸だった。取っ手にだまされてはいけない。',set(S){
 S.add('<div style="height:324px;background:#1b2338;border-radius:3px"></div>',180,199,146,{h:324,z:1});S.img('cat',180,300,104,{z:2,flat:1});S.img('doorframe',180,200,166,{z:3,flat:1});let k=0;
 S.img('door',180,200,166,{flat:1,drag:1,z:4,tap:b=>S.say(['カギはかかっていない','押してもだめ','引いてもだめ'][k++%3],{x:180,y:200,h:120}),move:x=>[Math.max(20,Math.min(340,x)),200],drop:b=>{if(Math.abs(b.x-180)>70){b.go(b.x<180?20:340,200,250);S.win({x:180,y:300,w:110,h:110},250)}else b.go(180,200,200)}})}},
{q:'通りすぎるブタを、\nぜんぶ数えて',h:'ブタだけ見ていると、足をすくわれる。もう一度見て、ほかの子も数えておこう。',a:'ヒヨコは4わ。',w:'数えていないものを聞かれるのが、いちばん困る。',set(S){
 let P=[];const run=()=>{S.ask('通りすぎるブタを、\nぜんぶ数えて');P.forEach(e=>e.remove());P=[];const L='pig chick dog pig pig cow chick pig chick bunny pig chick dog pig'.split(' ');
  L.forEach((n,i)=>S.in(()=>{const b=S.img(n,-60,200+(i%3-1)*46,n==='chick'?64:86);b.el.style.zIndex=10+i%3;const a=b.el.animate([{left:'-60px'},{left:'430px'}],{duration:2700,easing:'linear'});$('img',b.el).animate([{transform:'translateY(0)'},{transform:'translateY(-12px)'},{transform:'translateY(0)'}],{duration:330,iterations:9});b.el.style.left='500px';S.in(()=>b.el.remove(),2750)},300+i*560));
  S.in(()=>{S.ask('では、ヒヨコは\n何わいた？');const t=S.btn('もう一度見る',180,140,210,()=>run());P=[S.pad(4,{unit:'わ',miss:{6:'それはブタの数'}}),t]},300+14*560+2500)};
 P=[S.btn('スタート',180,210,200,()=>run(),64)]}},
{q:'これを計算すると？',h:'「½でわる」と「2でわる」は、ちがう。',a:'70。',w:'½でわると、2倍になる。30÷½は60。10をたして70。',set(S){
 S.add('<div class="card" style="height:130px;font:400 48px Head"><span style="display:flex;align-items:center;gap:12px">30 ÷ <span style="font-size:28px;line-height:1.1;text-align:center"><span style="display:block;border-bottom:4px solid">1</span>2</span> + 10</span></div>',180,130,310,{h:130});S.pad(70,{miss:{25:'½でわると、ふえる'}})}},

{q:'まっくらで見えない。\n明かりをつけて',h:'画面を指でなぞると、まわりが少し見える。',a:'暗い中でランプを見つけて、タップ。右下にある。',w:'ランプが見つかって、ひと安心。',set(S){
 const L=S.img('lampRoundTable',290,338,64,{tap:b=>{d.style.transition='opacity .5s';d.style.opacity=0;se('open');S.win(b,500)}});
 S.img('loungeSofa',110,300,170,{tap:b=>S.say('ソファだった',b)});S.img('pottedPlant',70,110,54,{tap:b=>S.say('植木ばちだった',b)});S.img('candle',300,120,26,{tap:b=>S.say('火がない',b)});S.img('cardboardBoxClosed',190,150,92,{tap:b=>S.say('はこだった',b)});S.img('koala',206,346,62,{tap:b=>S.say('ねむい…',b)});
 const d=document.createElement('div');d.className='bgfx';d.style.zIndex=30;S.el.append(d);const lit=(x,y)=>{const r=d.getBoundingClientRect(),s=S.el.getBoundingClientRect();const X=(s.left-r.left)/S.k+x,Y=(s.top-r.top)/S.k+y;d.style.background=`radial-gradient(circle at ${X}px ${Y}px,rgba(12,10,20,.05) 0,rgba(12,10,20,.35) 34px,#0f0d18 74px)`};lit(180,30);
 const f=e=>{const p=S.pt(e);lit(p.x,p.y)};S.area.addEventListener('pointermove',f);S.area.addEventListener('pointerdown',f);}},
{q:'だれがいるか、\nしっかりおぼえて',h:'「おぼえた」を押すと、メンバーが変わる。',a:'コアラ。あとから1匹だけ加わる。',w:'コアラがこっそり加わっていた。',set(S){
 const A=['fox','tiger','penguin','pig','deer'],p=[[80,90],[280,90],[180,190],[80,290],[280,290]];let O=A.map((n,i)=>S.img(n,p[i][0],p[i][1],94));
 const b=S.btn('おぼえた',180,384,200,()=>{b.remove();const c=S.add('<div style="height:430px;border-radius:24px;background:#7c2a1c;box-shadow:inset 0 0 0 8px rgba(255,255,255,.12)"></div>',180,-300,350,{h:430,z:50});c.go(180,205,400);
  S.in(()=>{O.forEach(o=>o.el.remove());const q=[[72,80],[180,80],[288,80],[72,230],[180,230],[288,230]];['deer','pig','koala','fox','penguin','tiger'].forEach((n,i)=>S.img(n,q[i][0],q[i][1],88,{tap:x=>n==='koala'?S.win(x):S.miss('さっきもいた',x)}));S.ask('さっき、いなかったのは\nだれ？');c.go(180,-400,500);S.in(()=>c.el.remove(),550)},900)})}},
{q:'「？」に入る数は？',h:'いちばん上の行を、もう一度よく見て。',a:'1。',w:'1行めに「1=5」とある。だから5=1。',set(S){
 S.add('<div class="card" style="height:226px;font:400 28px/1.5 Head"><span>1 = 5<br>2 = 15<br>3 = 215<br>4 = 3215<br>5 = ？</span></div>',180,112,240,{h:226});S.pad(1,{y:244,miss:{43215:'1行めを見て'}})}},
{q:'タマゴを割って',h:'かたいなら、落としてみる？',a:'タマゴを画面の上のほうまで持ち上げて、はなす。',w:'高いところから落とせば、ぱかっと割れる。',set(S){
 S.img('egg',180,320,96,{drag:1,tap:b=>{S.say('かたくて割れない',b);b.fx('shake')},drop:b=>{const h=b.y;b.lock=1;const t=Math.max(120,Math.sqrt(Math.max(0,320-h))*24);b.el.animate([{top:h+'px'},{top:'320px'}],{duration:t,easing:'cubic-bezier(.5,0,.9,.5)'});b.at(b.x,320);S.in(()=>{b.lock=0;if(h<150){se('glass');b.set('eggHalf');S.win(b,350)}else{se('drop');b.fx('shake');if(h<300)S.say('もっと高く！',b)}},t)}})}},
{q:'ちょうど10秒で止めて',h:'数字は3秒で消える。心の中で数えて。',a:'スタートのあと10秒で止める。前後0.7秒までは正解。',w:'体内時計、ばっちり。',set(S){
 const t=S.text('0.0',180,130,92,{css:{fontVariantNumeric:'tabular-nums'}});let s=0,iv;const b=S.btn('スタート',180,310,230,()=>{if(!s){s=performance.now();b.textContent='ストップ';iv=S.every(()=>{const v=(performance.now()-s)/1000;t.textContent=v<3?v.toFixed(1):'？'},50)}else{const v=(performance.now()-s)/1000;iv();s=0;t.textContent=v.toFixed(2);b.textContent='もう一度';Math.abs(v-10)<=.7?S.win({x:180,y:130,w:170,h:120}):S.miss(v<10?'早すぎた':'おそすぎた',b.c)}},74)}},
{q:'丸いケーキを、同じ大きさの\n8つに切り分けたい。\n包丁は最低で何回？',h:'上から切るだけが、切り方じゃない。',a:'3回。十字に2回、横から1回。',w:'上から十字に2回、横からまっぷたつに1回。これで8つ。',set(S){
 S.img('cake',180,116,200);S.pad(3,{unit:'回',miss:{4:'もっと少なくできる',7:'もっと少なくできる',8:'もっと少なくできる'}})}},
{q:'影がまちがっているのは、だれ？',h:'耳の形をくらべてみて。',a:'下の段のまん中、キツネ。影がネコになっている。',w:'キツネの影だけ、しっぽの立ったネコだった。',set(S){
 [['bunny'],['deer'],['elephant'],['monkey'],['fox','cat'],['bee']].forEach(([n,s],i)=>{const x=66+i%3*114,y=66+Math.floor(i/3)*204;const w=84;S.add(`<img src="img/${s||n}.webp" alt="" style="filter:brightness(0);opacity:.36">`,x,y+92,w,{z:1});S.img(n,x,y,w,{flat:1,tap:b=>s?S.win(b):S.miss('それは合っている',b)})})}},
{q:'リンゴが入った箱を、\n目で追って',h:'まばたきはがまん。見失ったら、もう一度見られる。',a:'リンゴの入った箱を目で追ってタップ。まちがえると、どこにあったか見せてくれる。',w:'すばらしい集中力。',set(S){
 const X=[66,180,294];let B=[],go=0,ap;const start=()=>{go=0;B.forEach(b=>b.el.remove());ap&&ap.el.remove();B=X.map((x,i)=>{const b=S.img('present',x,250,96,{tap:pick});b.i=i;return b});const w=Math.floor(Math.random()*3);B[w].win=1;ap=S.img('apple',X[w],110,62,{flat:1});S.in(()=>{ap.go(X[w],240,450);S.in(()=>{ap.show(false);se('drop');sh(0)},480)},900)};
 const sh=n=>{if(n>=9){go=1;S.say('リンゴはどれ？',null,130);return}const ms=Math.max(210,420-n*26);let a=Math.floor(Math.random()*3),c=(a+1+Math.floor(Math.random()*2))%3;const p=B.find(b=>b.i===a),q=B.find(b=>b.i===c);p.i=c;q.i=a;p.top();[[p,X[c],-1],[q,X[a],1]].forEach(([b,x,d])=>{b.el.animate([{left:b.x+'px',top:'250px'},{top:250+d*46+'px',offset:.5},{left:x+'px',top:'250px'}],{duration:ms,easing:'ease-in-out'});b.at(x,250)});se('tick');S.in(()=>sh(n+1),ms+50)};
 const pick=b=>{if(!go)return;go=0;const w=B.find(x=>x.win);ap.at(w.x,240).show(true).top().go(w.x,120,350);if(b===w)S.win({x:w.x,y:120,w:80,h:80},380);else{S.miss('こっちだった',{x:w.x,y:120,h:70,w:60});S.in(start,2000)}};start()}},
{q:'これに1つだけたして、\n「6」にしよう',h:'ローマ数字にこだわらない。英語で6は？',a:'「S」を前につけて「SIX」。',w:'SIX。英語の6になった。',set(S){
 S.add('<div class="card" style="height:150px;font:400 96px/1 Head;letter-spacing:.04em"><span id="ix">IX</span></div>',180,110,280,{h:150});[['I',60],['S',140],['V',220],['+',300]].forEach(([t,x])=>S.add(`<div class="card" style="height:76px;font:400 48px/1 Head">${t}</div>`,x,310,68,{h:76,drag:1,drop:b=>{if(Math.abs(b.y-110)<80&&b.x>30&&b.x<330){if(t==='S'){b.show(false);$('#ix').textContent='SIX';S.win({x:180,y:110,w:200,h:120},260)}else{S.miss('6にならない',b);b.go(x,310,300)}}else b.go(x,310,300)}}))}},
{q:'下のボタンを押せば、クリア',h:'追いかけるほど、にげる。',a:'3秒ほど何もせず、ボタンがねむるのを待ってから押す。',w:'追わなければ、つかまる。',set(S){
 let last=performance.now(),sl=0;const b=S.add('<div class="card" style="height:70px;font-size:24px;background:var(--red);color:#fff">クリア</div>',180,320,170,{h:70,press:(b,v)=>{if(!v)return;if(sl){S.win(b);return}last=performance.now();let x,y;do{x=90+Math.random()*180;y=50+Math.random()*320}while(Math.hypot(x-b.x,y-b.y)<130);se('pick',1.3);b.go(x,y,170)}});b.el.style.cursor='pointer';
 S.area.addEventListener('pointerdown',()=>{if(!sl)last=performance.now()});S.every(()=>{if(!sl&&performance.now()-last>3200){sl=1;b.el.firstChild.textContent='すや…';b.el.firstChild.style.background='#7a6a58';b.go(180,200,700)}},100)}},

{q:'文の中のまちがいを、\nぜんぶタップしよう',h:'まちがいは2つ見つかるはず。でも、文には何と書いてある？',a:'「分」「がが」「三つ」。',w:'「分」と「がが」で2つ。だから「三つ」と書いてあるのも、まちがい。',set(S){
 S.add('<div class="card" style="height:210px"></div>',180,190,340,{h:210,z:1});let n=0;const T=(t,x,y,k)=>S.add(`<div style="font-size:31px;line-height:44px;color:var(--ink);white-space:nowrap">${t}</div>`,x,y,t.length*31,{h:44,z:5,tap:b=>{if(b.k)return;if(!k){S.miss('そこは合っている',b);return}b.k=1;n++;se('key',1+n*.15);S.el.append(S.mark('o',{x:b.x,y:b.y,w:k,h:44}));if(n===3)S.win({x:180,y:190,w:150,h:150},300);else if(n===2)S.say('ほんとうに、それだけ？',null,70)}});
 T('この',75,130);T('分',121.5,130,40);T('には、',183.5,130);T('まちがい',106,190);T('がが',199,190,56);T('三つ',75,250,56);T('あります。',183.5,250)}},
{q:'長い線は、どっち？',h:'「同じ長さに見えない錯覚」を、知っている人ほど…',a:'下。ほんとうに少し長い。',w:'「どちらも同じ」が有名な答え。でも、この下の線はほんとうに長い。',set(S){
 S.add(`<svg viewBox="0 0 340 230" style="width:340px;display:block;overflow:visible" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="7"><path stroke="#fff6e4" d="M75 50H265"/><path class="fin" d="M45 22L75 50L45 78M295 22L265 50L295 78"/><path stroke="#fff6e4" d="M63 180H277"/><path class="fin" d="M93 152L63 180L93 208M247 152L277 180L247 208"/></svg>`,180,125,340,{h:230});
 S.text('上',20,58,20);S.text('下',20,188,20);const f=g=>b=>{S.el.querySelectorAll('.fin').forEach(p=>{p.style.transition='opacity .5s';p.style.opacity=g?0:1});g?S.win(b.c,500):S.miss(b.textContent==='上'?'矢印にだまされている':'ほんとうに？ よく見て',b.c)};
 S.btn('上',66,326,104,f(0));S.btn('同じ',180,326,104,f(0));S.btn('下',294,326,104,f(1))}},
{q:'車がとまっている場所の番号は？',h:'運転する人の向きから見てみよう。',a:'87。番号は、さかさまに書かれている。',w:'さかさまに見ると、86・87・88・89・90・91とならんでいる。',set(S){
 S.add('<div style="height:196px;border-radius:14px;background:#2b2f38"></div>',180,112,352,{h:196,z:0});['16','06','68','88','','98'].forEach((t,i)=>{const x=36+i*57.600;if(i)S.add('<div style="height:170px;background:#fff6e4;border-radius:3px"></div>',x-28.800,106,4,{h:170,z:1});if(t)S.text(t,x,150,24,{css:{color:'#fff6e4'}});else S.img('carTop',x,104,48,{flat:1})});S.pad(87,{miss:{78:'おしい。向きがさかさま',97:'さかさまに見てみて'}})}},
{q:'お父さんが2人と、息子が2人。\nみんなにリンゴを1つずつ。\nリンゴは最低でいくついる？',h:'お父さんにも、お父さんがいる。',a:'3つ。おじいさん、お父さん、息子の3人。',w:'おじいさん、お父さん、息子。3人だけで「お父さん2人と息子2人」になる。',set(S){
 [96,180,264].forEach((x,i)=>S.img('apple',x,i===1?92:140,86));S.pad(3,{unit:'こ',miss:{4:'もっと少なくできる'}})}},
{q:'くもりガラスのむこうに\nいるのは、だれ？',h:'くもったガラスは、指でふける。',a:'トラ。',w:'しましま模様は、トラのしるし。',set(S){
 S.add('<div style="height:250px;border-radius:14px;background:#8fc0d8;overflow:hidden"></div>',180,132,320,{h:250,z:1});S.img('tiger',196,146,170,{z:2,flat:1});S.img('tree',62,150,90,{z:2,flat:1});
 const c=document.createElement('canvas');c.width=640;c.height=500;c.style.cssText='width:320px;height:250px;border-radius:14px;display:block;touch-action:none;cursor:pointer';const w=S.add('',180,132,320,{h:250,z:3});w.el.append(c);w.el.style.pointerEvents='auto';const g=c.getContext('2d'),G=g.createLinearGradient(0,0,640,500);G.addColorStop(0,'#dfe9ec');G.addColorStop(1,'#bfd0d6');g.fillStyle=G;g.fillRect(0,0,640,500);g.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<500;i++){g.beginPath();g.arc(Math.random()*640,Math.random()*500,Math.random()*5+1,0,7);g.fill()}g.globalCompositeOperation='destination-out';g.lineCap='round';g.lineWidth=58;let p=null,k=0;
 const f=e=>{const q=S.pt(e),x=(q.x-20)*2,y=(q.y-7)*2;if(p){g.beginPath();g.moveTo(...p);g.lineTo(x,y);g.stroke();if(++k%14===0)se('rub',.9+Math.random()*.2)}p=[x,y]};c.onpointerdown=e=>{try{c.setPointerCapture(e.pointerId)}catch(_){}p=null;f(e);f(e)};c.onpointermove=e=>{if(p)f(e)};c.onpointerup=c.onpointercancel=()=>p=null;
 S.add('<div style="height:266px;border:9px solid #fff6e4;border-radius:20px"></div>',180,132,336,{h:266,z:4});S.choice(['キツネ','ライオン','トラ'],2,340,['もっとふいてみて','たてがみがない'])}},
{q:'おとといの、あさっての、\nあしたは、いつ？',h:'ひとつずつ動かす。おとといの2日あとは？',a:'あした。',w:'おとといの2日あとは、きょう。そのあしただから、あした。',set(S){
 S.img('koala',180,104,150);S.choice(['きのう','きょう','あした','あさって'],2,260,['もどりすぎ','あと1日','','進みすぎ'])}},
{q:'いちばん速いものを\nタップしよう',h:'乗り物とはかぎらない。',a:'懐中電灯の光。',w:'光は1秒で地球を7周半。ロケットでも追いつけない。',set(S){
 const f=b=>S.miss('もっと速いものがある',b);S.bg('#14233d',.45);
 S.add('<div style="height:120px;background:linear-gradient(90deg,rgba(255,238,170,.95),rgba(255,238,170,0));clip-path:polygon(0 38%,100% 0,100% 100%,0 62%)"></div>',250,80,210,{h:120,tap:b=>S.win(b)});S.img('flash',88,80,130,{flat:1,tap:b=>S.win({x:190,y:80,w:170,h:120})});
 S.img('shinkansen',96,220,130,{tap:f});S.img('rocket',286,256,62,{tap:f});S.img('c_race',120,350,140,{tap:f})}},
{q:'1本も動かさずに、\n正しい式にしよう',h:'マッチを動かさないなら、紙を動かせばいい。',a:'紙を指でぐるっと回して、さかさまにする。',w:'さかさまにすると X = I + IX。10 = 1 + 9 で正しい。',set(S){
 const m=(x,y,l,r)=>`<img src="img/match.webp" style="position:absolute;height:${l}px;left:${x}px;top:${y}px;transform:translate(-50%,-50%) rotate(${r}deg)">`,H=75;
 const X=x=>m(x,H,96,32)+m(x,H,96,-32),I=x=>m(x,H,88,0);const b=S.add(`<div class="card" style="height:150px;position:relative">${X(48)}${I(98)}${m(140,H,40,90)}${m(140,H,40,0)}${I(182)}${m(226,H-11,42,90)}${m(226,H+11,42,90)}${X(286)}</div>`,180,205,334,{h:150,press:()=>{}});
 b.el.style.cursor='grab';let a0=null,r=0;const ang=e=>{const p=S.pt(e);return Math.atan2(p.y-205,p.x-180)*180/Math.PI};
 b.el.addEventListener('pointerdown',e=>{a0=ang(e)});b.el.addEventListener('pointermove',e=>{if(a0===null||S.over)return;const a=ang(e);let d=a-a0;if(d>180)d-=360;if(d<-180)d+=360;a0=a;r+=d;b.rot(r)});
 const up=()=>{if(a0===null||S.over)return;a0=null;const t=((r%360)+360)%360;b.el.classList.add('go');b.el.style.setProperty('--t','.3s');if(t>140&&t<220){b.rot(Math.round((r-180)/360)*360+180);S.win({x:180,y:205,w:150,h:150},350)}else{r=Math.round(r/360)*360;b.rot(r);S.say('ななめのままだと読みにくい',{x:180,y:205,h:160})}S.in(()=>b.el.classList.remove('go'),320)};b.el.addEventListener('pointerup',up);b.el.addEventListener('pointercancel',up)}},
{q:'ケーキを食べたのは1匹だけ。\n3匹のうち、ほんとうのことを\n言っているのも1匹だけ。犯人は？',h:'「もしネコが犯人なら…」と、順番にためしてみて。',a:'サル。',w:'サルが犯人なら、ネコとサルがうそつきで、正直なのはイヌだけ。ぴったり合う。',set(S){
 [['cat','ネコ','食べたのはイヌだよ'],['dog','イヌ','ぼくは食べていない'],['monkey','サル','わたしは食べていない']].forEach(([n,t,s],i)=>{const y=72+i*132;S.add(`<div class="card" style="height:84px;font-size:18px;line-height:1.5"><span><small style="color:var(--red)">${t}</small><br>${s}</span></div>`,232,y,232,{h:84});S.img(n,60,y,96,{tap:b=>n==='monkey'?S.win(b):S.miss(n==='cat'?'正直者が2匹になってしまう':'正直者が2匹になってしまう',b)})})}},
{q:'さいごの問題。\n1. ぜんぶ読んでから始める。\n2. リンゴを押す。\n3. バナナを2回押す。\n4. 2と3はやらずに、イチゴを押す。',h:'さいごの行まで、ちゃんと読んだ？',a:'イチゴだけを押す。',w:'さいごまで読む。それが、ひっかからない一番のコツ。',set(S){
 S.img('apple',90,120,118,{tap:b=>S.miss('さいごまで読んだ？',b)});S.img('banana',262,130,140,{tap:b=>S.miss('さいごまで読んだ？',b)});S.img('strawberry',180,300,110,{tap:b=>S.win(b)})}}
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
