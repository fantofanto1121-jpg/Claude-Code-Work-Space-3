import re
p='/home/claude/claude-code-work-space-3/think-twice/stages.js';import subprocess
src=subprocess.check_output(['git','-C','/home/claude/claude-code-work-space-3','show','f752085:think-twice/stages.js']).decode()
head,rest=src.split('const ST=[\n');body,tail=rest.split('\n];\n',1)
E=[x.strip().rstrip(',') for x in re.split(r'\n(?=\{q:)',body)];assert len(E)==50
N={};k=None
for l in open('new.js').read().split('\n'):
    if re.fullmatch(r'[A-Z0-9]{2}',l):k=l;N[k]=''
    elif k:N[k]+=l+'\n'
N={a:b.strip().rstrip(',') for a,b in N.items()}
def ed(i,*r):
    s=E[i-1]
    for a,b in r:
        assert a in s,(i,a);s=s.replace(a,b)
    return s
mem=r"""{q:'だれがいるか、\nしっかりおぼえて',h:'「おぼえた」を押すと、ならび順が変わって、1匹ふえる。',a:'あとから1匹だけ加わる。「やりなおす」で、もう一度おぼえなおせる。',w:'9匹の中から、よく見やぶった。',set(S){
 const sh=a=>{for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};const P=sh('fox tiger penguin pig deer monkey dog panda koala bunny cow lion'.split(' ')).slice(0,9),nw=P[8],p=i=>[66+i%3*114,62+Math.floor(i/3)*112];let O=P.slice(0,8).map((n,i)=>S.img(n,...p(i),78));
 const b=S.btn('おぼえた',180,390,200,()=>{b.remove();const c=S.add('<div style="height:430px;border-radius:24px;background:#7c2a1c;box-shadow:inset 0 0 0 8px rgba(255,255,255,.12)"></div>',180,-300,350,{h:430,z:50});c.go(180,205,400);
  S.in(()=>{O.forEach(o=>o.el.remove());sh(P.slice()).forEach((n,i)=>S.img(n,...p(i),78,{tap:x=>{if(n===nw)S.win(x);else S.miss('さっきもいた',x)}}).nw=n===nw);S.ask('さっき、いなかったのは\nだれ？');c.go(180,-400,500);S.in(()=>c.el.remove(),550)},900)},52)}}"""
par=ed(29,("ヒヨコは4わ。","聞かれる動物は、毎回変わる。ブタ以外の、ヒヨコ・イヌ・ウサギも同時に数えておく。"),("もう一度見て、ほかの子も数えておこう。","聞かれるのは、毎回ちがう。"),
 ("'pig chick dog pig pig cow chick pig chick bunny pig chick dog pig'","'pig chick dog pig bunny pig cow chick dog pig chick bunny pig dog chick pig bunny chick pig'"),
 ("300+i*560)","300+i*430)"),("300+14*560+2500","300+19*430+2500"),("duration:2700","duration:2300"),("2750)}","2350)}"),
 ("S.ask('では、ヒヨコは\\n何わいた？');","const[nm,un,an]=[['ヒヨコ','わ',5],['イヌ','匹',3],['ウサギ','匹',3]][Math.floor(Math.random()*3)];S.ans=an;S.ask('では、'+nm+'は\\n何'+un+'いた？');"),
 ("S.pad(4,{unit:'わ',miss:{6:'それはブタの数'}})","S.pad(an,{unit:un,miss:{7:'それはブタの数'}})"))
dark=ed(31,("画面を指でなぞると、まわりが少し見える。","画面をなぞると、まわりが見える。物は、引っぱって動かせる。"),("暗い中でランプを見つけて、タップ。右下にある。","右下の箱をどかすと、うしろにランプがある。それをタップ。"),
 ("S.img('lampRoundTable',290,338,64,{tap:b=>{","S.img('lampRoundTable',288,342,46,{tap:b=>{"),
 ("S.img('cardboardBoxClosed',190,150,92,{tap:b=>S.say('はこだった',b)})","S.img('cardboardBoxClosed',288,338,104,{drag:1,tap:b=>S.say('はこだった',b)});S.img('cardboardBoxClosed',190,150,92,{drag:1,tap:b=>S.say('はこだった',b)})"),
 ("S.img('loungeSofa',110,300,170,{tap","S.img('loungeSofa',110,300,170,{drag:1,tap"),("S.img('pottedPlant',70,110,54,{tap","S.img('pottedPlant',70,110,54,{drag:1,tap"),("S.img('koala',206,346,62","S.img('koala',196,376,58"),
 (".35) 34px,#0f0d18 74px",".45) 24px,#0f0d18 54px"))
ten=ed(35,("3秒で消える","1秒で消える"),("前後0.7秒","前後0.4秒"),("v<3?","v<1?"),("<=.7","<=.4"))
shad=ed(37,("耳の形をくらべてみて。","形は合っている。では、向きは？"),("下の段のまん中、キツネ。影がネコになっている。","上の段のまん中、シカ。影だけ左右が反対。"),("キツネの影だけ、しっぽの立ったネコだった。","シカの影だけ、左右が反対だった。"),
 ("['deer']","['deer',1]"),("['fox','cat']","['fox']"),("${s||n}","${n}"),("opacity:.36\"","opacity:.36;${s?'transform:scaleX(-1)':''}\""))
shell=ed(38,("n>=9","n>=15"),("Math.max(210,420-n*26)","Math.max(190,360-n*20)"))
cat=ed(14,("部屋の中には、いないかもしれない。文字なら見えているのに。","部屋の中とは、だれも言っていない。"))
cake=ed(36,("miss:{4:'もっと少なくできる',7:'もっと少なくできる',8:'もっと少なくできる'}","miss:{4:'もっと少なくできる'}"))
bana=ed(24,("4本しかない。もう1本は、文字の中に。","もう1本も、画面の中に見えている。"))
two=ed(21,("指が1本でも、押せるようにできる。","ボタンは、動かせる。"))
eight=ed(17,("同じ形を2つ、重ねると？","1つで8になる数字はない。"))
card=ed(26,("'まだ大きくできる'","v+'より大きくできる'"))
peng=ed(25,("冷蔵庫がある。でも、中にはだれかいたような。","冷蔵庫の中には、まだだれかいたはず。"))
six=ed(39,("ローマ数字にこだわらない。英語で6は？","ローマ数字とはかぎらない。"))
e=lambda i:E[i-1]
L=[N['N1'],N['N2'],cat,N['FR'],N['ST'],N['PR'],two,eight,mem,N['RI'],
 card,cake,e(28),N['TO'],e(27),N['SI'],N['FE'],dark,N['FQ'],N['SN'],
 bana,N['BX'],e(43),N['LO'],peng,N['CT'],par,N['SQ'],six,N['JU'],
 N['GL'],N['OD'],N['SE'],e(40),ten,N['GR'],shad,shell,N['BD'],e(48),
 e(41),e(42),N['CL'],N['HO'],N['NI'],N['BR'],e(49),N['WE'],N['NA'],N['FI']]
assert len(L)==50
open(p,'w').write(head+'const ST=[\n'+',\n'.join(L)+'\n];\n'+tail)
