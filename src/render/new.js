N1
{q:'リンゴはぜんぶで何こ？',h:'見えているものが全部とはかぎらない。さわれるものは、全部さわってみて。',a:'7こ。スイカのうしろに1こ、はこの中に1こ。',w:'見えていたのは5こ。スイカのうしろと、はこの中に1こずつ。',set(S){
 S.img('apple',186,150,46,{z:1});[[42,70],[92,160],[44,176],[322,62],[262,186]].forEach(p=>S.img('apple',p[0],p[1],58));S.img('watermelon',186,116,126,{drag:1});
 S.img('cardboardBoxClosed',312,150,78,{z:4,tap:b=>{if(b.k)return;b.k=1;se('open');b.set('cardboardBoxOpen');const o=S.img('apple',312,142,46);o.go(312,104,300)}});S.pad(7,{unit:'こ'})}},
N2
{q:'赤いボタンを\n10回押して',h:'「赤い」ボタンを押す。文は、とちゅうで変わることもある。',a:'青くなったら、赤にもどるまで待つ。9回めのあと文が変わったら、何も押さずに待つ。',w:'色も、問題文も、さいごまで見つづけた人の勝ち。',set(S){
 let n=0,blue=0,t;const c=S.text('0 / 10',180,58,30);const stop=new Set([3,4,7]);const reset=()=>{n=0;clearTimeout(t);S.ask('赤いボタンを\n10回押して');c.textContent='0 / 10'};
 S.img('btnR',180,220,220,{tap:b=>{if(blue){S.miss('それは青い',b);return reset()}if(n===9){S.miss('文が変わったのに',b);return reset()}n++;se('key',1+n*.05);c.textContent=n+' / 10';
  if(n===9){S.in(()=>S.ask('やっぱり、\nもう押さないで'),90);t=S.in(()=>S.win(b),4800)}else if(stop.has(n)){S.in(()=>{blue=1;b.set('btnB')},70);S.in(()=>{blue=0;b.set('btnR')},1300+Math.random()*1300)}}})}},
FR
{q:'冷蔵庫に、キリンを入れよう',h:'まず開けてみる。中は、空とはかぎらない。',a:'冷蔵庫を開け、ゾウを出してから、キリンを入れて閉める。',w:'先客のゾウには、出てもらった。キリンのことは、おぼえておこう。',set(S){fridge(S,{inn:'elephant',out:'giraffe',name:'キリン',inName:'ゾウ'})}},
ST
{q:'文字の色が赤でも青でもなく、\n文字の意味が「みどり」でもない\nカードをタップしよう',h:'条件は3つ。1まいずつ、消していく。',a:'緑色で書かれた「あか」。',w:'色が緑で、意味は「あか」。条件に合うのはこれだけ。',set(S){
 const R='#d8351f',B='#2b62b0',G='#2c8a4e',Y='#b98300';[['きいろ',B],['みどり',Y],['あお',R],['みどり',G],['あか',G],['あか',R]].forEach(([t,c],i)=>S.add(`<div class="card" style="height:112px;font-size:${t.length>2?38:44}px;color:${c}">${t}</div>`,98+i%2*164,66+Math.floor(i/2)*128,150,{h:112,tap:b=>i===4?S.win(b):S.miss('条件に合わない',b)}))}},
PR
{q:'ケーキとリンゴで、1100円。\nケーキは、リンゴより1000円高い。\nリンゴはいくら？',h:'リンゴが100円だとすると、ケーキは1100円になってしまう。',a:'50円。',w:'リンゴ50円、ケーキ1050円。差がちょうど1000円になる。',set(S){S.img('cake',122,116,170);S.img('apple',282,140,84);S.pad(50,{unit:'円',miss:{100:'それだと差が1000円にならない'}})}},
RI
{q:'みんなを、向こう岸へ運ぼう。\n舟にのせられるのは1つ。\n目をはなすと、キツネはウサギを、\nウサギはニンジンを食べてしまう。',h:'一度運んだものを、つれて帰ってもいい。',a:'ウサギを運ぶ→もどる→キツネを運ぶ→ウサギをつれて帰る→ニンジンを運ぶ→もどる→ウサギを運ぶ。',w:'つれて帰る、という一手に気づけるかどうか。',set(S){
 S.add('<div style="height:176px;background:#4f8fb8"></div>',180,190,1600,{h:176,z:0});let side=0,on=null,mv=0;const Y=[322,64],BY=[238,136];const boat=S.img('boat',180,238,124,{flat:1,z:2}),dog=S.img('dog',154,224,50,{flat:1,z:3});const I=[];
 const put=(b,m=250)=>{b.el.style.zIndex=4;if(on===b)b.go(206,BY[side]-12,m);else b.go(b.X,Y[b.s],m)};
 const tap=b=>{if(mv)return;if(on===b){on=null;b.s=side;put(b);se('drop');if(I.every(x=>x.s===1&&x!==on))S.win({x:180,y:64,w:160,h:80},300)}else if(b.s!==side)S.say('舟が向こう側にある',b);else if(on)S.say('舟はもういっぱい',boat);else{on=b;put(b);se('pick')}};
 [['fox',76,66],['bunny',180,58],['carrot',284,28]].forEach(([n,x,w])=>{const b=S.img(n,x,322,w,{tap});b.X=x;b.s=0;I.push(b)});
 const reset=()=>{side=0;on=null;boat.go(180,238,300);dog.go(154,224,300);I.forEach(b=>{b.s=0;b.show(true);put(b,300)});mv=0};
 S.btn('舟を出す',180,394,190,()=>{if(mv)return;mv=1;const from=side;side=1-side;if(on)on.s=side;boat.go(180,BY[side],600);dog.go(154,BY[side]-14,600);if(on)on.go(206,BY[side]-12,600);const[f,r,c]=I,at=b=>b!==on&&b.s===from;
  S.in(()=>{const e=at(f)&&at(r)?r:at(r)&&at(c)?c:null;if(e){e.show(false);S.miss(e===r?'ウサギが食べられた':'ニンジンが食べられた',{x:e.X,y:Y[from],w:60,h:60});S.in(reset,1300)}else mv=0},640)},52)}},
TO
{q:'37匹で、かけっこの勝ちぬき戦。\n1対1で、負けたらおしまい。\n優勝が決まるまで、何試合？',h:'試合の数より、負ける子の数を数えてみて。',a:'36試合。',w:'1試合で1匹が負ける。優勝の1匹をのぞく36匹が負けるまで、36試合。',set(S){[['fox',66,130],['bunny',142,92],['dog',218,130],['tiger',294,92]].forEach(a=>S.img(...a,82));S.pad(36,{unit:'試合'})}},
SI
{q:'光る順番を\nおぼえて',h:'さいごの1匹から、さかのぼる。声に出しておぼえるのがコツ。',a:'はねた順番の、逆の順にタップする。まちがえると、新しい順番でもう一度。',w:'逆からでも思い出せるなら、本物。',set(S){
 let q=[],k=0,go=0;const A=['pig','penguin','fox','koala','chick','cow'].map((n,i)=>S.img(n,66+i%3*114,120+Math.floor(i/3)*150,88,{tap:b=>{if(!go)return;b.fx('hop');if(b===q[q.length-1-k]){se('key',1+k*.1);if(++k===q.length)S.win(b,250)}else{go=0;S.miss('ちがう順番',b);S.in(run,1500)}}}));
 const run=()=>{go=0;k=0;q=[];S.ask('光る順番を\nおぼえて');while(q.length<5){const b=A[Math.floor(Math.random()*6)];if(b!==q[q.length-1])q.push(b)}q.forEach((b,i)=>S.in(()=>{se('key',1+i*.08);b.el.animate([{filter:'brightness(1)',translate:'0 0'},{filter:'brightness(1.5)',translate:'0 -20px'},{filter:'brightness(1)',translate:'0 0'}],480)},700+i*640));S.in(()=>{go=1;S.ask('では、逆の順番で\nタップして')},900+q.length*640)};run()}},
FE
{q:'「？」に入る数は？',h:'さいごの行の絵は、上の行とまったく同じ？ かけ算の順番にも注意。',a:'22。リンゴ10、バナナ4、イチゴ2、半分のリンゴは5。',w:'半分のリンゴは5。2+5×4で、22。',set(S){
 const i=(n,h=34)=>`<img src="img/${n}.webp" alt="" style="height:${h}px;vertical-align:middle;margin:0 5px">`,a=i('apple'),b=i('banana',28),s=i('strawberry'),r=t=>`<div style="height:51px;display:flex;align-items:center;justify-content:center">${t}</div>`;
 S.add(`<div class="card" style="height:222px;font:400 25px Head"><div>${r(a+'+'+a+'+'+a+' = 30')}${r(a+'+'+b+'+'+b+' = 18')}${r(b+'−'+s+' = 2')}${r(s+'+'+i('appleHalf')+'×'+b+' = ？')}</div></div>`,180,112,300,{h:222});S.pad(22,{y:244,miss:{42:'さいごの行の絵を、よく見て',28:'かけ算が先',48:'さいごの行の絵を、よく見て'}})}},
FQ
{q:'いま、冷蔵庫の中に\nいるのは、だれ？',h:'第4問で、あなたは何をした？',a:'キリン。第4問で入れたまま。',w:'第4問で入れたきり、だれも出していない。',set(S){S.img('fridgeC',180,120,132,{tap:b=>S.miss('開けて見るのは、なし',b)});S.choice(['ゾウ','キリン','ペンギン','だれもいない'],1,300,['もう出ていった','','まだ入っていない','ほんとうに？'])}},
SN
{q:'深さ10メートルの井戸の底に、イモムシ。\n昼に3メートル登り、夜に2メートルすべる。\n外に出られるのは、何日め？',h:'さいごの日だけは、すべり落ちない。',a:'8日め。',w:'7日で7メートル。8日めの昼に3メートル登って、外に出る。',set(S){
 S.add('<div style="height:214px;background:rgba(20,10,0,.32);border-left:16px solid #a58a78;border-right:16px solid #a58a78"></div>',180,116,150,{h:214});S.img('caterpillar',180,178,76);S.pad(8,{unit:'日め',miss:{10:'さいごの日は、どうなる？'}})}},
BX
{q:'3つの箱の名札は、ぜんぶまちがい。\n1つの箱から、くだものを1こだけ見て、\n3つとも中身を当てたい。どの箱から？',h:'「リンゴとバナナ」の箱の本当の中身は、2種類にしぼれる。',a:'「リンゴとバナナ」の箱。',w:'この箱は名札がうそだから、中身は1種類だけ。1こ見れば、のこりも全部決まる。',set(S){
 [['リンゴ',90,110],['バナナ',270,110],['リンゴとバナナ',180,310]].forEach(([t,x,y],i)=>S.img('cardboardBoxClosed',x,y,132,{lb:t,tap:b=>i===2?S.win(b):S.miss('それだと決まらないことがある',b)}))}},
LO
{q:'ロウソクを、ぜんぶつけよう',h:'タップすると、その上下左右も入れかわる。同じ場所は、2回押すと元にもどる。',a:'左上、右上、まん中、下のまん中を1回ずつ。順番は自由。',w:'9本ぜんぶに火がついた。',set(S){
 const st=Array(9).fill(1),nb=i=>[i,i%3?i-1:-1,i%3<2?i+1:-1,i-3,i+3].filter(j=>j>=0&&j<9);const E=[];const dr=()=>E.forEach((b,i)=>{b.el.children[0].style.display=st[i]?'none':'';b.el.children[1].style.display=st[i]?'':'none'});
 for(let i=0;i<9;i++)E.push(S.add('<img src="img/candle.webp" alt="" style="position:absolute;bottom:4px;left:37px;width:30px"><img src="img/candleL.webp" alt="" style="position:absolute;bottom:4px;left:39px;width:26px">',68+i%3*112,72+Math.floor(i/3)*138,104,{h:128,tap:()=>{nb(i).forEach(j=>st[j]^=1);dr();se(st[i]?'open':'close');if(st.every(x=>x))S.win({x:180,y:210,w:160,h:160},250)}}));
 [0,2,4,7].forEach(i=>nb(i).forEach(j=>st[j]^=1));dr()}},
CT
{q:'5匹のネコが、5分で、魚を5匹食べる。\n100分で、魚を100匹食べるには、\nネコは何匹いればいい？',h:'ネコ1匹が、魚1匹を食べるのに何分かかる？',a:'5匹。',w:'1匹のネコが5分で1匹食べる。100分なら20匹。だから5匹でたりる。',set(S){
 [44,112,180,248,316].forEach((x,i)=>{S.img('cat',x,74,58);S.img('fish',x,172,48)});S.pad(5,{unit:'匹',miss:{100:'時間もふえている'}})}},
SQ
{q:'正方形は、\nぜんぶでいくつ？',h:'小さい正方形が集まっても、正方形。',a:'30こ。1マスが16、2×2が9、3×3が4、全体が1。',w:'16+9+4+1で、30こ。',set(S){S.add('<svg viewBox="-4 -4 208 208" style="width:206px;display:block" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="square"><path d="M0 0H200V200H0ZM50 0V200M100 0V200M150 0V200M0 50H200M0 100H200M0 150H200"/></svg>',180,116,206,{h:206});S.pad(30,{unit:'こ',miss:{16:'大きい正方形もある',17:'まだある'}})}},
JU
{q:'3リットルと5リットルの入れ物で、\nちょうど4リットルをはかろう',h:'5から3へうつすと、2リットルのこる。その2を、とっておく。',a:'5に入れる→3へうつす→3をすてる→3へうつす→5に入れる→3へうつす。',w:'5リットルの入れ物に、ぴったり4リットル。',set(S){
 const v=[0,0],M=[3,5],u=34;const J=M.map((m,i)=>S.add(`<div style="position:relative;height:${m*u+8}px;border:5px solid var(--paper);border-top:0;border-radius:4px 4px 16px 16px;overflow:hidden;background:repeating-linear-gradient(to top,transparent 0 ${u-2}px,rgba(255,246,228,.35) ${u-2}px ${u}px)"><div style="position:absolute;left:0;right:0;bottom:0;height:0;background:#8fd0ec;opacity:.85;transition:height .35s"></div></div>`,i?270:90,196-(m*u+8)/2,104,{h:m*u+8}));
 const L=[0,1].map(i=>S.text('',i?270:90,220,20,{css:{fontFamily:'Body'}}));const dr=()=>{v.forEach((x,i)=>{J[i].el.firstChild.firstChild.style.height=x*u+'px';L[i].textContent=x+' / '+M[i]+' リットル'});se('rub',1.3);if(v[1]===4)S.win(J[1],400)};
 const mv=(a,b)=>{const t=Math.min(v[a],M[b]-v[b]);v[a]-=t;v[b]+=t;dr()};[0,1].forEach(i=>{const x=i?270:90;S.btn('入れる',x,270,152,()=>{v[i]=M[i];dr()},50);S.btn(i?'3へうつす':'5へうつす',x,328,152,()=>mv(i,1-i),50);S.btn('すてる',x,386,152,()=>{v[i]=0;dr()},50)});dr()}},
GL
{q:'赤い手ぶくろが5組、青い手ぶくろが5組。\nまっくらな中で、かならず同じ色の\n左右をそろえるには、最低何枚取る？',h:'手ぶくろには右と左がある。いちばん運が悪いと、どうなる？',a:'11枚。',w:'運が悪いと、左ばかり10枚。次の1枚は右だから、かならずそろう。',set(S){
 const g=(c,f)=>`<svg viewBox="0 0 60 72" style="width:100%;display:block;${f?'transform:scaleX(-1)':''}"><path fill="${c}" d="M14 50V20a5 5 0 0 1 10 0V8a5 5 0 0 1 10 0V7a5 5 0 0 1 10 0V12a5 5 0 0 1 9 2V50Z"/><path fill="${c}" d="M18 52L3 36a5 5 0 0 1 8-7L24 42Z"/><rect x="13" y="50" width="41" height="17" rx="5" fill="#fff6e4"/></svg>`;
 for(let i=0;i<10;i++)for(let k=0;k<2;k++)S.add(g(i<5?'#d8351f':'#8fc0ea',k),40+i%5*70+(k?17:-17),64+Math.floor(i/5)*100,33,{h:40});S.pad(11,{unit:'枚',miss:{3:'左が2枚かもしれない',10:'おしい'}})}},
OD
{q:'1匹だけ、なかまはずれ',h:'色も大きさも同じ。向きは？',a:'1匹だけ、左右が反対のネコがいる。',w:'36匹の中から、よく見つけた。',set(S){const z=Math.floor(Math.random()*36);for(let i=0;i<36;i++){const b=S.img('cat',35+i%6*58,42+Math.floor(i/6)*68,46,{tap:b=>i===z?S.win(b):S.miss('みんなと同じ',b)});if(i===z)$('img',b.el).style.transform='scaleX(-1)'}}},
SE
{q:'「？」に入る数は？',h:'2つの数で、ひき算とたし算をしてみて。',a:'410。',w:'前の部分は、ひき算。うしろは、たし算。7−3=4、7+3=10で、410。',set(S){S.add('<div class="card" style="height:216px;font:400 32px/1.5 Head"><span>5 + 3 = 28<br>9 + 1 = 810<br>8 + 6 = 214<br>7 + 3 = ？</span></div>',180,112,260,{h:216});S.pad(410,{y:244,miss:{10:'ふつうの計算ではない'}})}},
GR
{q:'毎日、ちょうど2倍にふえる草。\n1株だと、30日で池がいっぱいになる。\n2株から始めると、何日かかる？',h:'1株は、1日たつと何株になる？',a:'29日。',w:'2株は「1株の1日後」と同じ。早くなるのは、たった1日。',set(S){S.add('<div style="height:180px;border-radius:50%;background:#6fb3d6;box-shadow:inset 0 10px 0 rgba(0,20,40,.2)"></div>',180,122,330,{h:180});[[138,120],[222,138]].forEach(p=>{const b=S.img('pottedPlant',p[0],p[1],50,{flat:1});$('img',b.el).style.clipPath='inset(0 0 43% 0)'});S.pad(29,{unit:'日',miss:{15:'半分にはならない'}})}},
BD
{q:'「おととい、わたしは8さいだった。\n来年、11さいになる」\nうそではない。今日は何月何日？',h:'おとといから来年までに、誕生日が3回ある。',a:'1月1日。誕生日は12月31日。',w:'誕生日は12月31日。きのう9さい、今年の終わりに10さい、来年11さい。',set(S){S.img('bunny',180,100,124);S.choice(['1月1日','12月31日','2月29日','4月1日'],0,270,['','おしい。あと1日','うるう年は関係ない','うそではない'])}},
CL
{q:'時計の長い針と短い針は、\n1日に何回重なる？',h:'12時間のあいだに、何回重なるか数えてみて。11時台は？',a:'22回。',w:'11時台には重ならず、次は12時ちょうど。12時間で11回、1日で22回。',set(S){
 let t='';for(let i=0;i<12;i++)t+=`<path d="M100 14V${i%3?24:32}" transform="rotate(${i*30} 100 100)"/>`;S.add(`<svg viewBox="0 0 200 200" style="width:210px;display:block" stroke="#2b1a0e" stroke-linecap="round"><circle cx="100" cy="100" r="95" fill="#fff6e4" stroke="#2b1a0e" stroke-width="8"/><g stroke-width="6">${t}</g><path d="M100 100V52" stroke-width="11" transform="rotate(33 100 100)"/><path d="M100 100V30" stroke-width="7" stroke="#d8351f" transform="rotate(33 100 100)"/><circle cx="100" cy="100" r="8" fill="#2b1a0e"/></svg>`,180,116,210,{h:210});S.pad(22,{unit:'回',miss:{24:'11時台は？',23:'おしい',12:'1日は24時間'}})}},
HO
{q:'「？」に入る数は？',h:'計算ではない。数字の形を見て。',a:'2。数字の中にある「あな」の数。',w:'8にはあなが2つ、0と6と9には1つ。2581なら、8の2つだけ。',set(S){S.add('<div class="card" style="height:216px;font:400 26px/1.75 Head"><span>8809=6　7111=0<br>2172=0　6666=4<br>9313=1　0000=4<br>8193=3　2581=？</span></div>',180,112,344,{h:216});S.pad(2,{y:244})}},
NI
{q:'1から100まで書くと、\n数字の「9」は何回出てくる？',h:'一の位だけでなく、十の位にも9がある。',a:'20回。',w:'一の位に10回、十の位に10回。99は2回と数えて、20回。',set(S){S.add('<div class="card" style="height:170px;font:400 44px Head"><span>1 〜 100</span></div>',180,122,290,{h:170});S.pad(20,{unit:'回',miss:{10:'十の位にもある',11:'十の位にもある',19:'99には、9がいくつ？'}})}},
BR
{q:'夜の橋を、4匹でわたる。\n一度にわたれるのは2匹まで。\n明かりは1つ。わたるときは必ず持ち、\n2匹なら、おそい子に合わせる。\n全員がわたるのに、最短で何分？',h:'おそい2匹を、いっしょにわたらせる。',a:'17分。1と2が行く→1がもどる→5と10が行く→2がもどる→1と2が行く。',w:'2+1+10+2+2で、17分。いちばん速い子に全部まかせると19分。',set(S){
 [['bunny',48,'1分'],['fox',136,'2分'],['pig',224,'5分'],['koala',312,'10分']].forEach(([n,x,t])=>S.img(n,x,116,76,{lb:t}));S.pad(17,{unit:'分',miss:{19:'もう少し速くできる',18:'もう少し速くできる'}})}},
WE
{q:'8この玉のうち、1こだけ重い。\nてんびんを使って、かならず見つけるには、\n最低で何回はかればいい？',h:'半分ずつではなく、3つのグループに分けてみて。',a:'2回。3こと3こをくらべて、つぎは1こと1こ。',w:'3対3ではかる。重いほうの3こか、のこりの2こから、もう1回で決まる。',set(S){for(let i=0;i<8;i++)S.img('iron',54+i%4*84,72+Math.floor(i/4)*92,64);S.pad(2,{unit:'回',miss:{3:'もっと少なくできる'}})}},
NA
{q:'このゲームの名前は、\nアルファベットで何文字？',h:'ホーム画面を見に行ってもいい。',a:'10文字。THINKで5、TWICEで5。',w:'THINK TWICE。毎回見ていたのに、意外と出てこない。',set(S){S.img('apple',180,116,160);S.pad(10,{unit:'文字'})}},
FI
{q:'1. この5つのうち、奇数の番号だけを守る。\n2. リンゴを押す。\n3. バナナを2回押す。\n4. イチゴを押す。\n5. さいごに、リンゴを1回押す。',h:'守るのは、1と3と5。',a:'バナナを2回、そのあとリンゴを1回。',w:'さいごまで読んで、もう一度考える。それがTHINK TWICE。',set(S){
 let s='';[['apple',90,120,118,'a'],['banana',262,130,140,'b'],['strawberry',180,300,100,'c']].forEach(([n,x,y,w,k])=>S.img(n,x,y,w,{tap:b=>{s+=k;if(!'bba'.startsWith(s)){s='';S.miss('さいしょから',b)}else if(s==='bba')S.win(b);else{se('key',1+s.length*.12);b.fx('hop')}}}))}}
