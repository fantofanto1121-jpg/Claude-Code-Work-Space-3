from lib import *
BK=['#7a2a2a','#2a4a6a','#2f5a44','#8a6a2a','#5a3a5a','#c8b898','#3a3a44','#a8502c','#4a6a7a']
def study():# 書斎の棚
    rs();wall('#3f5a4c','#38524a');W=wd('#7a4a28','#55301a')
    for z in(-2.95,-1.05,.95,2.85):shelf(z,8.6,W)
    for x in(-4.05,4.05):box((x,.35,0),(.18,1.6,7),W,.03)
    R=random.Random(4);B=lambda n:[(R.uniform(.20,.36),R.uniform(1.05,1.45),R.choice(BK)) for _ in range(n)]
    x=books(B(5),-3.9,.95)
    with df('本の色') as k:book(x+.17,.95,.32,1.4,'#c8a02c' if k else '#2a4a6a')
    books(B(3),x+.36,.95)
    with df('置き時計') as k:clock(-.75,1.50,.50,hm=(3,40) if k else (10,10));box((-.75,.05,1.0),(.7,.3,.12),W,.02)
    globe(.75,.95,.46)
    with df('ろうそく') as k:candle(1.95,.95,.35 if k else .75)
    books(B(6),2.35,.95)
    with df('額の絵') as k:frame(-2.75,-.10,1.5,1.05,art='mt' if k else 'sea',y=.9)
    e=cat(-1.35,-1.05,.92,'#e8dcc8',col='#c8283a')
    with df('花びんの花') as k:
        lathe([(.18,0),(.30,.25),(.28,.45),(.13,.68),(.17,.78),(.14,.78)],mat('#3a68a8',.15,coat=1),(.05,.1,-1.05));g=mat('#4a7a3a',.6)
        for i in range(4 if k else 6):
            a=-.6+i*.24;X,Z=.05+sin(a)*.9,-1.05+.75+cos(a)*.65;tube([(.05,.1,-.35),(.05+(X-.05)*.5,.1,-.35+(Z+.35)*.6),(X,.1,Z)],.018,g);[ball((X+cos(b)*.09,.06,Z+sin(b)*.09),(.075,.04,.06),mat('#f0b030',.5,sss=.3),(0,-b,0),None,16) for b in[j*pi/3 for j in range(6)]];ball((X,.02,Z),.05,mat('#7a3a1c',.7))
    x=books(B(4),.95,-1.05)
    with df('倒れた本') as k:
        if k:book(x+.55,-1.05+.05,.26,1.2,'#a8502c',tilt=-.42)
        else:book(x+.16,-1.05,.28,1.25,'#a8502c')
    books(B(4),2.62,-1.05)
    lamp(-3.05,-2.95,h=1.55)
    with df('インクびん') as k:
        if not k:lathe([(.16,0),(.20,.04),(.20,.22),(.10,.30),(.12,.36)],mat('#20304a',.08,coat=1),(-1.95,-.2,-2.95));cyl((-1.95,-.2,-2.56),.10,.08,mat('#1a1a1c',.4),.01)
    for i in range(3):box((-.95,.0,-2.88+i*.15),(1.35-i*.12,.95,.14),mat(('#7a2a2a','#c8b898','#2f5a44')[i],.6),.02,(0,0,.06*i))
    with df('めがね') as k:
        y=-.1;m=mat('#2a2018',.3,coat=.8);X=-.7 if k else -1.15;[ring((X+q*.17,y-.30,-2.40),.12,.018,m,(pi/2-.25,0,0)) for q in(-1,1)];tube([(X-.05,y-.3,-2.38),(X+.05,y-.3,-2.38)],.015,m)
    with df('箱のふた') as k:box((.85,.05,-2.62),(1.1,.8,.62),mat('#3a6a6a' if k else '#a84a3a',.5,coat=.3),.05);box((.85,-.38,-2.55),(.14,.06,.16),mat('#c89a3c',.25,metal=1),.02);[box((.85+q*.42,.04,-2.62),(.08,.84,.64),mat('#c89a3c',.3,metal=1),.01) for q in(-1,1)]
    bottle(1.85,-2.95,'#2f7a5a',1.2,.2,lab='#f0e4c8');books(B(5),2.3,-2.95)
    lit(1);return cm()
def toys():
    rs();wall('#e8c890','#e2bf84');W=wd('#c89458','#a87038');[shelf(z,8.6,W) for z in(-2.95,-.95,1.05,2.95)];[box((x,.35,0),(.16,1.6,7),W,.03) for x in(-4.05,4.05)]
    bear(-3.1,1.05,1.0,'#a8743c','#c8283a')
    def blk(x,z,c,s=.46,r=0,y=0):box((x,y,z+s/2),(s,)*3,mat(c,.4,coat=.5),.05,(0,0,r));box((x+sin(r)*0,y-s*.5*cos(r)-.012,z+s/2),(s*.6,.02,s*.6),mat('#fdf4e0',.6),.01,(0,0,r))
    blk(-2.05,1.05,'#c8382c');blk(-1.5,1.05,'#3a78b8');blk(-1.78,1.51,'#e8b02c')
    with df('つみ木') as k:
        if k:extrude([(-.25,0),(.25,0),(0,.42)],.4,mat('#4a8a4a',.4,coat=.5),(-1.78,0,1.98),.03,(pi/2,0,0))
        else:blk(-1.78,1.97,'#4a8a4a')
    # 汽車
    r=mat('#c02a20',.25,coat=.8);b=mat('#1f2a3a',.3,coat=.7);g=mat('#d8a23a',.25,metal=1);cyl((.05,0,1.58),.27,1.0,r,.03,(0,pi/2,0));box((.72,0,1.72),(.52,.62,.86),b,.04);box((.72,0,2.20),(.70,.76,.09),r,.03);box((.2,0,1.27),(1.7,.55,.14),b,.03);cyl((-.55,0,1.58),.29,.12,g,.02,(0,pi/2,0))
    with df('汽車のけむり出し') as k:cyl((-.28,0,1.98 if not k else 1.93),.09,.42 if not k else .30,b,.01,r2=.09 if not k else .17)
    with df('汽車の車輪') as k:[ (cyl((x,-.33,1.24),.19,.09,mat('#e8b02c' if k else '#c02a20',.4,coat=.5),.02,(pi/2,0,0)),cyl((x,-.385,1.24),.06,.04,g,.01,(pi/2,0,0))) for x in(-.38,.12,.72)]
    box((.72,-.325,1.86),(.28,.02,.26),mat('#bfe0ea',.1,coat=1),.01)
    # こま、ボール
    with df('ボール') as k:ball((1.75,0,1.47),.42,mat('#3a8a9a' if k else '#e8683a',.3,coat=.8));ring((1.75,0,1.47),.425,.03,mat('#fdf4e0',.5),(.5,.3,0))
    [ (lathe([(.06,0),(.30,.28),(.34,.36),(.30,.44),(.07,.50),(.06,.72),(.09,.76)],mat(c,.3,coat=.8),(x,0,1.05),rot=(0,.0,0))) for x,c in((2.62,'#7a4a9a'),(3.4,'#4a9a5a'))]
    # 中の段: 人形の家
    h=mat('#f4ead8',.7);box((-2.7,.1,-.35),(1.7,1.0,1.2),h,.02);[box((-2.7+q*.50,.1,.52),(1.30,1.2,.10),mat('#b8443a',.6),.02,(0,q*.72,0)) for q in(-1,1)];extrude([(-.85,0),(.85,0),(0,.76)],.96,h,(-2.7,.1,.24),.0,(pi/2,0,0))
    with df('家の窓') as k:[box((-2.7+q*.45,-.41,-.15),(.34,.03,.38),mat('#ffd888' if (k and q>0) else '#6aa0b8',.2,coat=1,emit=.6 if (k and q>0) else 0),.01) for q in(-1,1)]
    box((-2.7,-.41,-.68),(.34,.04,.54),mat('#4a6a8a',.5),.01);ball((-2.6,-.45,-.68),.03,g)
    with df('けむり出し') as k:box((-2.25 if not k else -3.12,.1,.78),(.2,.24,.6),mat('#8a4a38',.8),.01)
    # ロボット
    s=mat('#9ab0b8',.35,metal=.6,coat=.4);box((-.85,0,-.38),(.62,.45,.66),s,.05);box((-.85,0,.18),(.46,.40,.36),s,.05);[cyl((-.85+q*.17,0,-.84),.08,.24,s,.02) for q in(-1,1)];[ball((-.85+q*.11,-.21,.21),.055,mat('#ffc040',.3,emit=2),seg=16) for q in(-1,1)];tube([(-.85,0,.36),(-.85,0,.56)],.018,s);ball((-.85,0,.60),.06,mat('#c8283a',.3,coat=.8))
    with df('ロボットのうで') as k:
        a=1 if k else -1;tube([(-.52,0,-.18),(-.32,-.02,-.18+a*.16),(-.28,-.05,-.18+a*.42)],.06,s)
    tube([(-1.18,0,-.18),(-1.38,-.02,-.30),(-1.42,-.05,-.58)],.06,s)
    with df('胸のメーター') as k:[cyl((-.85+(i-1)*.17,-.235,-.38),.055,.03,mat(('#c8283a','#e8b02c','#3a8a4a')[(i+k)%3],.3,coat=.8),.01,(pi/2,0,0)) for i in range(3)]
    # 積み重ねる輪
    cyl((.55,0,-.90),.42,.10,W,.02);cyl((.55,0,-.45),.05,.9,W,.02)
    with df('輪の順') as k:
        cs=['#c8382c','#e8a02c','#4a8a4a','#3a78b8'];
        if k:cs[1],cs[2]=cs[2],cs[1]
        [ring((.55,0,-.76+i*.185),.27-i*.035,.095,mat(c,.35,coat=.6)) for i,c in enumerate(cs)]
    # ヨット
    extrude([(-.5,.28),(.55,.28),(.36,0),(-.32,0)],.30,mat('#2a5a8a',.3,coat=.7),(1.95,0,-.93),.03,(pi/2,0,0));cyl((1.95,0,.05),.025,1.45,W,0)
    with df('ヨットの帆') as k:extrude([(.05,0),(.05,1.05),(.62,0)] if not k else [(.05,0),(.05,.78),(.62,0)],.02,mat('#fdf6e6',.8),(1.95,-.02,-.42),.0,(pi/2,0,0));extrude([(-.06,.05),(-.06,.85),(-.44,.05)],.02,mat('#d8443a',.8),(1.95,-.02,-.42),0,(pi/2,0,0))
    cat(3.15,-.95,.85,'#4a4a54',col='#e8b02c')
    # 下の段
    with df('太鼓') as k:cyl((-3.1,0,-2.58),.5,.62,mat('#c8382c',.4,coat=.5),.02);[cyl((-3.1,0,z),.53,.09,mat('#f0c040' if not k else '#3a78b8',.4,coat=.5),.02) for z in(-2.86,-2.27)];cyl((-3.1,0,-2.21),.48,.03,mat('#fbf4e4',.7),0)
    [tube([(-3.1+cos(a)*.515,sin(a)*.515,-2.82),(-3.1+cos(a+.26)*.515,sin(a+.26)*.515,-2.31),(-3.1+cos(a+.52)*.515,sin(a+.52)*.515,-2.82)],.014,mat('#fdf4e0',.6)) for a in[pi+i*.52 for i in range(6)]]
    # 木馬
    m=wd('#d8a868','#b88448');fuse([ball((-1.3,0,-2.2),(.5,.2,.24)),ball((-1.75,0,-1.85),(.16,.13,.34),rot=(0,.5,0)),ball((-1.98,0,-1.62),(.22,.12,.13),rot=(0,-.3,0))],m,.03,6);[tube([(-1.3+q*.34,0,-2.3),(-1.3+q*.46,0,-2.72)],.06,m) for q in(-1,1)];tube([(-2.05,0,-2.62),(-1.7,0,-2.80),(-1.3,0,-2.86),(-.9,0,-2.80),(-.55,0,-2.62)],.055,mat('#c8382c',.4,coat=.5))
    with df('木馬のくら') as k:
        if not k:ball((-1.28,0,-2.0),(.24,.23,.09),mat('#2f7a6a',.6,sheen=.4))
    tube([(-.82,0,-2.12),(-.62,0,-2.25),(-.62,0,-2.52)],.05,mat('#6a4428',.9))
    plant(.35,-2.95,2,1.05,'#3a78a8',fc='#e8507a')
    # 車
    def car(x,c):extrude([(-.72,0),(-.72,.26),(-.42,.32),(-.22,.60),(.30,.60),(.50,.32),(.76,.26),(.76,0)],.5,mat(c,.25,coat=.9),(x,0,-2.78),.04,(pi/2,0,0));[cyl((x+q*.42,-.31,-2.78),.17,.1,mat('#1c1c20',.7),.02,(pi/2,0,0)) for q in(-1,1)];[cyl((x+q*.42,-.37,-2.78),.08,.02,mat('#e8e8ea',.3,metal=.8),.005,(pi/2,0,0)) for q in(-1,1)];box((x+.03,-.29,-2.34),(.48,.02,.18),mat('#24343c',.1,coat=1),.01)
    with df('車の色') as k:car(1.65,'#e8b02c' if k else '#3a8a5a')
    with df('本の数') as k:books([(.24,1.2,'#c8382c'),(.24,1.05,'#3a78b8'),(.24,1.3,'#e8b02c'),(.24,1.15,'#4a8a4a')][:3 if k else 4],2.92,-2.95)
    lit(1.0,warm='#fff0d8');return cm()
def kitchen():
    rs();T=mat('#e8f0ec',.2,coat=.7);T2=mat('#5a9aa0',.2,coat=.7);box((0,1.25,0),(16,.1,10),mat('#c8c0b0',.9),0)
    for i in range(-10,11):
        for j in range(-7,8):box((i*.52+(j%2)*.26,1.17,j*.52),(.49,.07,.49),T2 if (i+j*2)%7==0 else T,.02)
    W=wd('#a8703c','#7a4a24');shelf(1.55,8.8,W,1.1);[tube([(x,.9,1.4),(x,.9,.95),(x,.0,1.42)],.03,mat('#2a2a2e',.5,metal=.8)) for x in(-3.6,0,3.6)]
    for i,(x,c) in enumerate(((-3.75,'#e8d8b0'),(-3.0,'#8a4a24'),(-2.25,'#c8382c'),(-1.5,'#e0b850'))):
        if i==2:
            with df('びんの中身') as k:jar(x,1.55,'#5a8a3a' if k else c)
        else:jar(x,1.55,c)
    with df('重ねた皿') as k:[lathe([(.2,0),(.5,.09),(.52,.10),(.2,.03)],mat(('#fbf8f0','#3a78a8')[i%2],.2,coat=.8),(-.35,.1,1.56+i*.085)) for i in range(4 if k else 6)]
    [mug(.65+i*.68,1.55,c,.95,y=0) for i,c in enumerate(('#c84a3a','#e8b84a'))]
    with df('カップの持ち手') as k:mug(2.05,1.55,'#4a8a7a',.95,side=-1 if k else 1)
    plant(3.25,1.55,0,.85,'#fbf6ea',seed=5)
    # つるした道具
    s=mat('#b8bec6',.2,metal=1);tube([(-3.9,.95,.78),(.6,.95,.78)],.035,mat('#c89a3c',.25,metal=1));cu=mat('#c8743c',.2,metal=1)
    for i,(x,r) in enumerate(((-3.3,.42),(-2.25,.34))):cyl((x,.92,-.25-r*.2),r,.16,cu,.04,(pi/2,0,0));cyl((x,.83,-.25-r*.2),r*.88,.02,mat('#8a4a28',.3,metal=1),0,(pi/2,0,0));tube([(x,.9,.10),(x,.9,.74)],.035,s)
    with df('お玉') as k:
        if k:tube([(-1.3,.9,.76),(-1.3,.9,-.25)],.03,s);box((-1.3,.88,-.45),(.30,.03,.42),s,.02)
        else:tube([(-1.3,.9,.76),(-1.3,.9,-.35)],.03,s);ball((-1.3,.82,-.5),(.19,.13,.17),s)
    tube([(-.65,.9,.76),(-.65,.9,-.05)],.03,s);[tube([(-.65+a,.9,-.05),(-.65+a*2.2,.88,-.35),(-.65,.88,-.72)],.012,s) for a in(-.09,-.045,0,.045,.09)]
    with df('布巾の柄') as k:
        box((.15,.88,-.02),(.62,.04,1.5),mat('#fbf4e6',.9,sheen=.3),.02);[box((.15,.855,-.62+i*.16),(.62,.01,.07),mat('#3a78a8' if k else '#c83a34',.9),0) for i in range(3)]
    # 窓
    box((2.7,1.10,.12),(2.2,.1,1.75),mat('#bfe2f4',.3,emit=.9),0);[box(p,q,mat('#fbf6ea',.4,coat=.3),.02) for p,q in(((2.7,1.0,1.02),(2.4,.16,.12)),((2.7,1.0,-.78),(2.5,.3,.12)),((1.56,1.0,.12),(.12,.16,1.8)),((3.84,1.0,.12),(.12,.16,1.8)),((2.7,1.02,.12),(.07,.1,1.8)))]
    with df('窓の雲') as k:[ball((3.2+a-(.95 if k else 0),1.04,.42+b),(r,.02,r*.7),mat('#ffffff',.8,emit=1.0),seg=20) for a,b,r in((0,0,.2),(.2,-.03,.15),(-.2,-.03,.14))]
    # 台
    box((0,.1,-2.55),(10,2.2,.22),mat('#e8e0d2',.25,coat=.6,bump=.04,scale=5,col2='#d8cdbb',noise=2),.03);box((0,.2,-3.3),(10,1.9,1.4),mat('#3f6a68',.45,coat=.3),.02);[ (box((x,-.77,-3.05),(1.9,.05,.6),mat('#4a7a78',.45,coat=.3),.03),ball((x,-.84,-3.05),.07,mat('#c89a3c',.25,metal=1))) for x in(-3.3,-1.1,1.1,3.3)]
    # やかん
    with df('やかんの色') as k:
        m=mat('#3a6a9a' if k else '#c8382c',.18,coat=1);lathe([(.40,0),(.52,.06),(.55,.30),(.42,.62),(.20,.74),(.02,.76)],m,(-3.2,0,-2.44));tube([(-2.75,0,-2.10),(-2.52,0,-1.95),(-2.40,0,-1.72)],.075,m);ball((-3.2,0,-1.64),.075,mat('#1c1c20',.3));tube([(-3.62,0,-1.95),(-3.55,0,-1.42),(-3.2,0,-1.24),(-2.85,0,-1.42),(-2.78,0,-1.95)],.045,mat('#1c1c20',.4))
    # パンと板
    box((-1.35,-.2,-2.39),(1.7,1.0,.10),W,.04);B=mat('#c88a44',.6,bump=.3,scale=14,col2='#a8682c');fuse([ball((-1.35,-.2,-2.08),(.62,.32,.28))],B,.04,3)
    with df('パンの切れ目') as k:[tube([(-1.35+(i-(1.5 if not k else 1))*(.28 if not k else .4)-.06,-.42,-1.95),(-1.35+(i-(1.5 if not k else 1))*(.28 if not k else .4)+.02,-.24,-1.81),(-1.35+(i-(1.5 if not k else 1))*(.28 if not k else .4)+.08,-.05,-1.83)],.03,mat('#f0d8a8',.8)) for i in range(4 if not k else 3)]
    # 果物の鉢
    lathe([(.24,0),(.28,.05),(.70,.40),(.73,.44),(.68,.44),(.25,.10)],mat('#fbf6ea',.15,coat=1),(.65,-.05,-2.44));[ball((.65+a,b,-2.44+h),.25,mat(c,.25,coat=.7,sss=.15)) for a,b,h,c in((-.30,-.1,.48,'#c8281c'),(.30,-.12,.48,'#e87a1c'),(0,.2,.5,'#7aa83a'))]
    with df('果物') as k:
        if k:tube([(.42,-.1,.72-2.44),(.62,-.18,.80-2.44),(.88,-.12,.92-2.44)],.10,mat('#f0c830',.4,coat=.4),taper=[.5,1.1,.4])
        else:ball((.65,-.1,-1.67),.25,mat('#c8281c',.25,coat=.7))
    with df('牛乳びん') as k:
        if not k:bottle(1.75,-2.44,'#f4f4f0',.95,.2,cork='#3a78a8',y=-.1)
    lathe([(.22,0),(.34,.05),(.36,.42),(.26,.62),(.30,.72),(.26,.72)],mat('#e8b84a',.2,coat=.9),(2.65,0,-2.44));[tube([(2.65,0,-1.9),(2.65+a*.6,.0,-1.45),(2.65+a,.0,-1.15)],.03,W) for a in(-.28,.0,.26)];ball((2.37,0,-1.10),(.11,.05,.16),W);box((2.93,0,-1.08),(.18,.04,.3),W,.03);ball((2.65,0,-1.08),(.09,.05,.15),s)
    with df('卵') as k:[ball((3.45+(i%2)*.30,-.25+(i//2)*.3,-2.27),(.13,.13,.17),mat('#e8c8a4',.5,sss=.2)) for i in range(3 if k else 4)]
    lit(1.05,key=(4,-8,6),warm='#fff6e6');return cm()
def green():# 温室
    rs();box((0,2.6,.3),(16,.05,9),mat('#cfe8f0',.4,emit=.75),0);w=mat('#f4f4ee',.4,coat=.4);[box((x,2.45,.2),(.12,.12,9),w,.02) for x in(-4.6,-2.75,-.9,.95,2.8,4.65)];[box((0,2.45,z),(16,.10,.10),w,.02) for z in(-.9,.9,2.6)]
    T=mat('#5a8a4a',.9,sss=.1);r=random.Random(3);[ball((r.uniform(-7,7),2.9+r.uniform(0,.5),r.uniform(-3,-.8)),(r.uniform(.6,1.2),.2,r.uniform(.5,1.1)),mat(r.choice(['#7ab07a','#8abc84','#6aa06e']),.9),seg=20) for _ in range(24)]
    W=wd('#a87a4a','#855a30');box((0,.4,1.38),(9,1.0,.12),W,.02);box((0,.2,-1.15),(10,1.5,.16),W,.02);box((0,-.1,-2.98),(10,2.2,.16),W,.02);[box((x,.5,-2),(.14,.14,2),W,.02) for x in(-4.1,0,4.1)];[tube([(x,.4,1.45),(x,.4,4)],.02,mat('#6a6a6a',.5,metal=.8)) for x in(-4,0,4)]
    plant(-3.4,1.44,0,.85,seed=2);plant(-2.2,1.44,2,.85,'#e8e0cc')
    with df('花の色') as k:plant(-1.05,1.44,1,.95,'#5a7a9a',fc='#f0b830' if k else '#e85a7a',seed=3)
    plant(1.0,1.44,0,.75,'#e8e0cc',seed=8)
    with df('鉢の大きさ') as k:plant(2.2,1.44,2,1.05 if k else .72,'#b8623a')
    plant(3.35,1.44,1,.9,'#b8623a',fc='#8a6ac8',seed=6)
    plant(-3.55,-1.07,1,1.25,'#b8623a',fc='#f4f0e8',seed=4)
    # じょうろ
    with df('じょうろの向き') as k:
        q=-1 if k else 1;m=mat('#4a8a9a',.3,coat=.7,metal=.2);X=-1.75;lathe([(.40,0),(.42,.03),(.40,.62),(.36,.64),(.36,.60)],m,(X,-.05,-1.07));tube([(X+q*.36,-.05,-.92),(X+q*.72,-.05,-.62),(X+q*.98,-.05,-.22)],.06,m);cyl((X+q*1.02,-.05,-.17),.15,.10,m,.02,(0,q*.75,0),r2=.09);tube([(X-q*.36,-.05,-.52),(X-q*.72,-.05,-.55),(X-q*.70,-.05,-.92),(X-q*.38,-.05,-.96)],.04,m)
    plant(.35,-1.07,0,1.15,'#6a8a5a',seed=9)
    with df('温度計') as k:
        box((1.42,-.1,-.62),(.24,.07,.9),mat('#fbf6ea',.4,coat=.4),.03);cyl((1.42,-.15,-.68+(.12 if k else -.02)),.022,.35+(.28 if k else 0),mat('#d02a22',.3),0);ball((1.42,-.15,-.92),.055,mat('#d02a22',.3))
    plant(2.45,-1.07,2,1.15,'#c8a868')
    with df('ちょうちょ') as k:
        X,Z=(3.45,.55) if not k else (2.95,.30);[ball((X+q*.13,-.35,Z+z),(.13,.015,.11 if z>0 else .08),mat('#e8903a',.6),(0,q*.5,0)) for q in(-1,1) for z in(.07,-.08)];ball((X,-.36,Z),(.018,.018,.11),mat('#2a1c14',.6))
    plant(3.6,-1.07,1,1.0,'#5a7a9a',fc='#d84a4a',seed=12)
    # 下の段
    with df('スコップ') as k:
        if not k:e=empty((-3.4,-.15,-2.84),(-.0,0,1.2));ball((0,.42,.05),(.16,.30,.04),mat('#8a929a',.3,metal=1),parent=e);tube([(0,.12,.06),(0,-.1,.10)],.03,mat('#8a929a',.3,metal=1),parent=e);cyl((0,-.32,.10),.065,.46,mat('#c8382c',.4,coat=.6),.03,(pi/2,0,0),e)
    [lathe([(.25,0),(.36,.5),(.41,.5),(.42,.62),(.36,.62)],mat('#b8623a',.7,bump=.2,scale=14),(-2.35,0,-2.90+i*.16)) for i in range(4)]
    with df('重ねた鉢') as k:
        if k:lathe([(.25,0),(.36,.5),(.41,.5),(.42,.62),(.36,.62)],mat('#b8623a',.7,bump=.2,scale=14),(-2.35,0,-2.90+4*.16))
    # 袋と箱
    fuse([box((-.95,.1,-2.40),(.95,.55,.95),None,.1)],mat('#d8c49a',.9,bump=.4,scale=50),.05,8)
    with df('袋の印') as k:leaf=mat('#4a7a3a',.7);[ball((-.95+q*.12,-.22,-2.36),(.14,.03,.07),leaf,(0,-q*.6 if not k else q*.6,0)) for q in(-1,1)];tube([(-.95,-.22,-2.62),(-.95,-.23,-2.30)],.018,leaf)
    for x in(.55,):[box((x,-.35,-2.72+i*.26),(1.5,.06,.2),W,.02) for i in range(2)];[box((x+q*.75,.0,-2.6),(.06,.8,.5),W,.02) for q in(-1,1)];[ball((x-.55+i*.28,-.05+.1*(i%2),-2.36),(.16,.16,.15),mat(('#d84a2c','#e87a2c')[i%2],.3,coat=.6)) for i in range(5)]
    with df('トマト') as k:
        if not k:ball((.55,-.12,-2.16),.16,mat('#d84a2c',.3,coat=.6));[ball((.55+cos(a)*.05,-.12+sin(a)*.05,-2.0),(.05,.02,.01),mat('#4a7a3a',.7),(0,0,a)) for a in[i*1.26 for i in range(5)]]
    cat(2.05,-2.90,.95,'#e0a058',y=-.2,ry=.2)
    with df('手袋') as k:
        c='#4a8a9a' if k else '#e8b84a';fuse([ball((3.3,.0,-2.78),(.30,.20,.12))]+[ball((3.55+.02*i,-.15+i*.11,-2.78),(.17,.055,.07)) for i in range(4)],mat(c,.9,sheen=.4),.025,4)
    lit(.95,key=(-5,-6,8),warm='#fff4da',amb=.8);return cm()
def sewing():
    import importlib.util as iu
    sp=iu.spec_from_file_location('tl','/home/claude/thim/b/tl.py');a=sys.argv;sys.argv=['x','none_'];src=open('/home/claude/thim/b/tl.py').read();src=src[:src.index('def go(a):')];ns={};exec(compile(src,'tl','exec'),ns);sys.argv=a;rs();IT=ns['IT']
    box((0,0,-.3),(14,11,.2),mat('#33507e',.95,bump=.6,scale=90,sheen=.3,col2='#2a4470',noise=50),0)
    def g(f,x,y,r=0,s=1.9,z=-.18):
        a=set(D.objects);f();e=empty((x,y,z),(0,0,r),s)
        for o in set(D.objects)-a-{e}:
            if o.parent is None:o.parent=e
    box((-2.4,1.5,-.19),(2.6,2.1,.03),mat('#e8d8b8',.95,bump=.5,scale=80),.004,(0,0,.2));box((2.5,-1.3,-.19),(2.4,2.3,.03),mat('#c85a4a',.95,bump=.5,scale=80),.004,(0,0,-.25));box((2.3,1.8,-.19),(2.2,1.7,.03),mat('#7a9a6a',.95,bump=.5,scale=80),.004,(0,0,.1))
    g(IT['cu'],-3.1,1.9,0,2.4)
    with df('はさみ') as k:g(IT['sc'],-1.35,1.5,.5 if k else -.4,2.3)
    g(IT['ta'],.55,1.9,.1,2.2);g(IT['s0'],1.9,2.1,.4);g(IT['s1'],2.95,1.5,-.2)
    with df('毛糸玉') as k:g(IT['y1' if k else 'y0'],3.45,.2,0,2.0)
    g(IT['bo'],-3.2,-.1,.2,2.1)
    B=[(-1.9,.05,'#c82a2a',4),(-1.2,-.45,'#f4eee6',2),(-2.1,-.75,'#2a5cae',4),(-.38,.42,'#e8b02c',4),(-1.3,.45,'#3a8a5a',2)]
    for i,(x,y,c,h) in enumerate(B):
        if i==2:
            with df('ボタンの穴') as k:g(lambda:ns['button'](c,2 if k else 4),x,y,.4,1.5)
        elif i==3:
            with df('黄色いボタン') as k:
                if not k:g(lambda:ns['button'](c,h),x,y,.4,1.3)
        else:g(lambda:ns['button'](c,h),x,y,i,1.4)
    with df('星の色') as k:g(lambda:ns['patch'](ns['star'](5,.34,.17),'#4a8ab8' if k else '#e8b02c','#fdf0e4'),.55,-.35,.1,2.0)
    g(IT['th'],1.65,-.15,.2,1.9)
    with df('レースの花') as k:g(IT['la'],2.35,-1.35,0,1.35 if k else 1.95)
    with df('安全ピン') as k:g(IT['pi'],-3.35,-2.05,1.7 if k else 0,1.9)
    g(IT['zi'],-1.55,-1.95,-1.0,2.2);g(IT['ho'],.1,-1.9,-.9,2.2)
    with df('ハート') as k:
        if not k:g(IT['he'],1.05,-2.35,-.2,1.5)
    g(IT['ne'],3.4,-1.9,.3,1.9)
    with df('チャコ') as k:g(lambda:ns['extrude']([(-.28,-.19),(.28,-.19),(.0,.29)],.10,mat('#e8a0b0' if k else '#8ac4e4',.95),(0,0,.06),.04),1.75,1.05,.5,1.2)
    lit(.60,key=(-4,5,8),amb=.95);area((-4,5,8),(0,0,0),300,3,'#fff0d8');c=cam((0,0,20),(0,0,0),ortho=6.2);c.rotation_euler=(0,0,0);return c
def table():
    src=open('/home/claude/forno/b/pz2.py').read();src=src[:src.index('def go(a):')];ns={};exec(compile(src,'pz','exec'),ns);rs();ns['rs']=lambda *a:None;ns['light']=lambda *a:None;ns['catch']=lambda *a:None;ns['top']=lambda *a:None
    box((0,0,-.3),(12,9,.2),mat('#f6efe2',.9,bump=.3,scale=90),0);r=mat('#c8352a',.9,bump=.3,scale=90,alpha=.62);[box((i*.64,0,-.197),(.32,9,.004),r,0) for i in range(-8,9)];[box((0,j*.64,-.194),(12,.32,.004),r,0) for j in range(-6,7)]
    def g(f,x,y,s=1,rz=0,z=-.17):
        a=set(D.objects);f();e=empty((x,y,z),(0,0,rz),s)
        for o in set(D.objects)-a-{e}:
            if o.parent is None:o.parent=e
    TP,pts,item,KS=ns['TP'],ns['pts'],ns['item'],ns['KS']
    def tops(k,z=.04,skip=0):
        n,R_,mn=TP[k];R=random.Random(7+KS.index(k)*3);[item(k,p,R.random()*6.28,R,z) for p in(pts(n,R_,mn,11+KS.index(k)*5) if n>1 else[(0,0)])[skip:]]
    def pz(s,ks):ns['plate']();ns['crust'](1);ns['sauce'](s);[tops(k) if k!='melt' else ns['melt']() for k in ks]
    g(lambda:pz(0,['melt','sal']),-1.85,.75,1.15)
    with df('オリーブ') as k:
        if not k:g(lambda:[ring((x,y,.14),.085,.05,mat('#241c28',.18,coat=.8)) for x,y in((-.52,.38),(-.30,.58))],-1.85,.75,1.15)
    with df('バジルの葉') as k:g(lambda:[ns['leaf']((0,.1),.32,.4,mat('#3f7a24',.35,coat=.35))] if k else [ns['leaf']((x,y),.32,a,mat('#3f7a24',.35,coat=.35)) for x,y,a in((0,.1,.4),(-.12,-.1,2.4),(.14,-.12,4.4))],-1.85,.75,1.15,0,.0)
    with df('白いピザ') as k:g(lambda:pz(2 if k else 1,['ham','egg']),1.35,-1.05,1.0)
    g(ns['bowl'].__get__('oli') if 0 else (lambda:ns['bowl']('oli')),1.55,1.75,.62,0,.12)
    with df('小鉢の中身') as k:g(lambda:ns['bowl']('cor' if k else 'pep'),3.1,1.3,.62,0,.12)
    g(ns['glass'],3.35,-.35,.95)
    with df('レモンの輪') as k:
        X,Y=(-3.35,-1.0) if not k else (-3.6,-1.55);cyl((X,Y,-.14),.24,.05,mat('#f8d838',.3,coat=.5),.015);cyl((X,Y,-.115),.20,.04,mat('#fdf4b8',.3),.01);[tube([(X,Y,-.09),(X+cos(a)*.18,Y+sin(a)*.18,-.09)],.010,mat('#f8d838',.4)) for a in[i*pi/4 for i in range(8)]]
    S=mat('#c8ccd4',.18,metal=1)
    def fork(x,y,r):
        e=empty((x,y,-.15),(0,0,r));tube([(0,-.75,0),(0,-.2,.03),(0,.25,.02)],.04,S,parent=e);box((0,.36,.02),(.20,.18,.03),S,.02,parent=e);[tube([(q*.07,.40,.02),(q*.07,.72,.04)],.016,S,parent=e) for q in(-1.2,-.4,.4,1.2)]
    fork(-3.65,.8,.05)
    with df('ナイフの向き') as k:e=empty((-.24,1.35,-.15),(0,0,pi*k));tube([(0,-.75,0),(0,-.1,0)],.045,S,parent=e);extrude([(-.055,-.1),(.06,-.1),(.075,.5),(.0,.75),(-.055,.7)],.02,S,(0,0,.01),.006,parent=e)
    # 布とコショウ
    box((-2.1,-2.1,-.17),(1.7,1.2,.05),mat('#4a7a5a',.95,sheen=.4,bump=.4,scale=60),.02,(0,0,.15));box((-2.0,-2.1,-.13),(1.5,.9,.04),mat('#5a8a68',.95,sheen=.4,bump=.4,scale=60),.02,(0,0,.22))
    with df('びんのふた') as k:cyl((-.55,-1.55,0),.22,.4,mat('#f4f4f0',.1,trans=.6,coat=1),.03);cyl((-.55,-1.55,.24),.20,.12,mat('#3a78b8' if k else '#c89a3c',.25,metal=.8),.03);[ball((-.55+cos(a)*.10,-1.55+sin(a)*.10,.305),.016,mat('#1c1c1c',.8),seg=8) for a in[i*1.05 for i in range(6)]]
    with df('パンくず') as k:
        if k:ball((-.30,-2.62,-.10),(.30,.22,.14),mat('#c88a44',.7,bump=.5,scale=14,col2='#a8682c'))
    with df('チェリー') as k:[ball((-3.35+a,2.1+b,-.02),.17,mat('#b81c24',.15,coat=1)) for a,b in(((0,0),(.36,-.08),(.14,.30)) if not k else ((0,0),(.36,-.08)))];tube([(-3.35,2.1,.12),(-3.1,2.4,.2),(-2.95,2.5,.1)],.018,mat('#5a7a2a',.6))
    lit(.56,key=(-4,5,8),amb=.95);area((-4,5,8),(0,0,0),270,3,'#fff0d8');c=cam((0,0,20),(0,0,0),ortho=6.0);c.rotation_euler=(0,0,0);return c
def washitsu():
    rs();box((0,1.25,1),(16,.2,10),mat('#d8c8a0',.95,bump=.25,scale=40,col2='#cdbb90',noise=6),0);T=mat('#b8b070',.85,bump=.35,scale=60,col2='#a8a060',noise=3);box((0,-3,-2.95),(20,12,.2),T,0)
    for x in(-2.6,2.6):box((x,-3,-2.845),(.16,12,.02),mat('#2f4a3a',.8),0)
    K=wd('#4a2c1a','#30190c');[box((x,1.0,0),(.28,.3,9),K,.02) for x in(-1.5,4.3)];box((0,1.0,2.75),(16,.28,.24),K,.02)
    # 障子
    W=wd('#c8a878','#a88858');box((-3.45,1.08,.1),(3.6,.02,5.4),mat('#fdf8ea',.9,emit=.55),0)
    [box((-5.1+i*.55,1.02,.1),(.045,.06,5.4),W,0) for i in range(8)];[box((-3.45,1.02,-2.3+i*.62),(3.7,.06,.045),W,0) for i in range(9)];box((-3.45,1.0,-2.4),(3.7,.1,.7),W,.01)
    with df('障子のつぎ当て') as k:
        if k:[ball((-2.62+cos(a)*.10,1.03,.95+sin(a)*.10),(.09,.012,.06),mat('#e8a8b8',.8),(0,-a,0)) for a in[i*2*pi/5 for i in range(5)]]
    # 床の間
    box((1.4,.8,-2.62),(5.5,1.2,.45),K,.02);box((1.4,1.12,.9),(1.55,.03,3.3),mat('#7a8a78',.9),0);box((1.4,1.10,.95),(1.2,.03,2.4),mat('#fbf6e6',.9),0);[cyl((1.4,1.06,z),.06,1.75,K,.02,(0,pi/2,0)) for z in(-.78,2.6)]
    with df('掛け軸の月') as k:cyl((1.65 if not k else 1.15,1.07,1.72),.26,.02,mat('#e8b84a',.7),0,(pi/2,0,0))
    i_=mat('#2a2a2e',.8);[tube([(1.0+q*.17,1.07,-.15),(1.05+q*.20,1.07,.6+q*.1),(1.2+q*.24,1.07,1.3-q*.16)],.02,i_) for q in(0,1,2)];[ball((1.1+a,1.06,.4+b),(.16,.01,.035),i_,(0,r,0),seg=16) for a,b,r in((.05,.1,.5),(.25,.3,-.6),(.0,.55,.7),(.45,.15,.4),(.35,.75,-.5))]
    with df('花入れ') as k:lathe([(.20,0),(.34,.25),(.36,.5),(.16,.85),(.20,1.0),(.16,1.0)],mat('#3a5a78' if not k else '#8a4a34',.25,coat=.8),(3.05,.75,-2.40))
    g=mat('#4a7a3a',.6);[tube([(3.05,.75,-1.5),(3.05+a*.5,.7,-1.1),(3.05+a,.6,-.75+b)],.022,g) for a,b in((-.45,.2),(.1,.6),(.55,.0))]
    with df('花') as k:[[ball((3.05+a+cos(t)*.11,.55,-.75+b+sin(t)*.11),(.10,.04,.07),mat('#d84a5a',.5,sss=.3),(0,-t,0),None,16) for t in[j*pi/3 for j in range(6)]]+[ball((3.05+a,.50,-.75+b),.055,mat('#f0c030',.5))] for a,b in((-.45,.2),(.1,.6),(.55,.0))[:3 if not k else 2]]
    # 行灯
    [box((-.55+a*.36,.35+b*.36,-2.0),(.06,.06,1.6),K,0) for a in(-1,1) for b in(-1,1)];box((-.55,.35,-1.95),(.66,.66,1.2),mat('#fff0cc',.9,emit=1.7),.0);[box((-.55,.35,z),(.84,.84,.07),K,.01) for z in(-2.8,-1.22)]
    # 座卓と茶
    box((-.35,-2.2,-2.12),(4.4,1.9,.14),mat('#6a2a1c',.18,coat=1,wood=True,col2='#4a1a10'),.05);[box((-.35+a*1.9,-2.2+b*.75,-2.5),(.16,.16,.72),K,.02) for a in(-1,1) for b in(-1,1)]
    with df('急須') as k:
        m=mat('#3f6a58' if not k else '#b86a3a',.35,coat=.5);X=-1.35;ball((X,-2.1,-1.76),(.38,.38,.27),m);ball((X,-2.1,-1.50),(.20,.20,.06),m);ball((X,-2.1,-1.41),.055,m);tube([(X-.30,-2.1,-1.76),(X-.55,-2.1,-1.66),(X-.62,-2.1,-1.50)],.06,m);tube([(X+.2,-2.4,-1.72),(X+.45,-2.75,-1.62)],.06,m)
    def yunomi(x,c):lathe([(.13,0),(.17,.03),(.19,.36),(.165,.36),(.15,.08)],mat(c,.3,coat=.7),(x,-2.45,-2.05));cyl((x,-2.45,-1.78),.16,.02,mat('#8aa03a',.1,coat=1),0)
    yunomi(-.45,'#e8dcc4')
    with df('湯のみ') as k:
        if not k:yunomi(.25,'#e8dcc4')
    box((1.15,-2.2,-2.02),(1.0,.62,.05),K,.02);[ball((.9+i*.27,-2.2,-1.86),.13,mat(('#f0a8b8','#fdf6ea','#8aae5a')[i],.6,sss=.3)) for i in range(3)]
    with df('だんごの串') as k:tube([(.62 if not k else .9,-2.2,-1.86),(1.62 if not k else 1.90,-2.2,-1.86)],.018,mat('#d8b880',.7))
    with df('ざぶとん') as k:
        o=box((-3.35,-1.7,-2.72),(1.7,1.7,.28),mat('#8a2f3f' if not k else '#3a5a8a',.8,sheen=.5,bump=.2,scale=50),.14,seg=8);ball((-3.35,-1.7,-2.58),.06,mat('#e8c050',.5))
    cat(2.75,-2.85,1.1,'#f4ece0',y=-1.6,ry=-.35,col='#c8283a')
    with df('ねこの柄') as k:ball((2.64,-1.66,-1.66),(.13,.12,.09),mat('#d8843a',.8,sheen=.6)) if not k else None
    # 天井の下の風鈴、うちわ
    with df('風鈴の短冊') as k:tube([(3.35,-.4,2.6),(3.35,-.4,2.05)],.012,K);ball((3.35,-.4,1.85),(.24,.24,.21),mat('#bfe8f0',.05,trans=.85,coat=1));tube([(3.35,-.4,1.8),(3.35,-.4,1.35)],.008,K);box((3.35,-.4,1.02),(.17,.01,.66),mat('#e85a6a' if not k else '#4a9a8a',.8),0)
    lit(.95,key=(-6,-7,5),warm='#fff0d4',amb=.62);return cm(p=(0,-17,2.0),to=(0,0,-.42),h=6.6)
def night():# 夜の天文台
    rs(40,.1);wall('#24304e','#1e2842',bump=.05);W=wd('#6a4428','#452a16')
    box((-.2,1.08,.95),(4.6,.06,3.6),mat('#0c1a3c',.9,emit=.5),0);r=random.Random(7);[ball((r.uniform(-2.4,2.0),1.04,r.uniform(-.75,2.65)),r.choice([.012,.018,.028]),mat('#fff6d8',.5,emit=9),seg=8) for _ in range(90)]
    with df('月') as k:cyl((1.15,1.03,1.95),.36,.02,mat('#fff0b8',.6,emit=5),0,(pi/2,0,0));cyl((1.30 if not k else 1.00,1.015,2.02),.33,.02,mat('#0c1a3c',.9,emit=.5),0,(pi/2,0,0))
    S_=[(-1.9,2.2),(-1.45,2.35),(-1.0,2.15),(-.65,1.85),(-.70,1.4),(-.1,1.3),(-.05,1.8)]
    [ball((x,1.03,z),.045,mat('#fff6d8',.5,emit=12),seg=12) for x,z in S_]
    with df('星座の線') as k:[tube([(a[0],1.035,a[1]),(b[0],1.035,b[1])],.009,mat('#9ab8f0',.5,emit=2)) for i,(a,b) in enumerate(list(zip(S_,S_[1:]))+[(S_[6],S_[3])]) if not (k and i==3)]
    [box(p,s,W,.03) for p,s in(((-.2,.95,2.8),(5.0,.3,.2)),((-.2,.85,-.92),(5.2,.5,.2)),((-2.6,.95,.95),(.2,.3,3.8)),((2.2,.95,.95),(.2,.3,3.8)),((-.2,.98,.95),(.1,.16,3.7)))]
    C=mat('#7a2a3a',.85,sheen=.5);[ [tube([(s*3.15-.2+q*.14*s,.55+.10*(q%2),2.95),(s*3.1-.2+q*.14*s,.55+.10*(q%2),.8),(s*3.2-.2+q*.17*s,.55+.10*(q%2),-1.0)],.115,C) for q in range(-3,4)] for s in(-1,1)]
    # 望遠鏡
    b=mat('#c89a3c',.2,metal=1);dk=mat('#2a3a5a',.3,coat=.8,metal=.3);e=empty((-1.35,-.6,-.35),(0,-.72,0))
    cyl((0,0,0),.27,2.1,dk,.03,(0,pi/2,0),e);cyl((1.12,0,0),.33,.24,b,.03,(0,pi/2,0),e);cyl((-1.18,0,0),.17,.42,b,.02,(0,pi/2,0),e);cyl((-.5,0,0),.285,.10,b,.02,(0,pi/2,0),e);cyl((.5,0,0),.285,.10,b,.02,(0,pi/2,0),e)
    with df('小さい筒') as k:
        if not k:cyl((-.55,0,.36),.075,.7,b,.02,(0,pi/2,0),e)
    [tube([(-1.35,-.6,-.6),(-1.35+a,-.6+c,-2.95)],.055,W) for a,c in((-.85,-.3),(.85,-.3),(0,.7))];ball((-1.35,-.6,-.6),.14,b)
    # 右: 机
    box((2.35,-.1,-1.75),(3.4,1.5,.14),W,.03);[box((2.35+q*1.5,-.1,-2.4),(.16,1.2,1.2),W,.02) for q in(-1,1)]
    with df('地球儀の色') as k:globe(1.35,-1.68,.42,'#3a78b0' if not k else '#7a5a9a',y=0)
    lamp(3.55,-1.68,'#c8a040',h=1.35,y=.05)
    box((2.35,-.5,-1.665),(1.15,.75,.02),mat('#e8dcb8',.9),0,(0,0,.1));[ring((2.35,-.5,-1.65),q,.008,mat('#6a4a3a',.7)) for q in(.13,.22,.31)]
    with df('羽根ペン') as k:
        cyl((2.85,-.25,-1.56),.11,.22,mat('#1c2438',.15,coat=1),.03);
        s=1 if not k else -1;o=ball((2.85+s*.22,-.25,-1.0),(.09,.02,.42),mat('#f0ece4',.8,sheen=.4),(0,s*.45,0));tube([(2.85,-.25,-1.5),(2.85+s*.36,-.25,-.66)],.012,mat('#d8d0c0',.6))
    # 棚
    shelf(-.35,2.0,W,.8);
    for o in[]:pass
    # 左の本の山と猫
    for i in range(4):box((-3.35+.05*(i%2),-.3,-2.84+i*.2),(1.25-i*.06,.9,.19),mat(('#5a2a3a','#c8a85a','#2f5a5a','#7a4a2a')[i],.6),.02,(0,0,.08*(i%3-1)))
    with df('ねこの首輪') as k:cat(-3.3,-2.05,.92,'#3a3a44',y=-.3,col='#e8b02c' if not k else '#d8384a')
    with df('巻いた地図') as k:[cyl((.1+i*.27,-.4,-2.82+(i==2)*0),.12,1.5 if not(k and i==1) else .9,mat(('#e8d8a8','#d8c890','#f0e4c0')[i],.85),.01,(pi/2,0,.12*(i-1))) for i in range(3)]
    with df('ろうそくの火') as k:candle(-.35,-.82,.42,on=not k,y=.62)
    with df('窓べの鉢') as k:
        if not k:plant(1.35,-.82,2,.62,'#b8623a',y=.65)
    ring((0,-1.4,-2.94),0.01,.01,W);cyl((-.4,-1.2,-2.97),2.6,.03,mat('#7a3a44',.95,sheen=.5,bump=.4,scale=60),.0);[ring((-.4,-1.2,-2.95),q,.03,mat('#d8a85a',.9)) for q in(2.4,1.9)]
    box((0,-3,-3.05),(18,10,.1),W,0)
    world('#4a5a88','#2a2a3a',.5);area((-4,-8,6),(0,0,0),950,3,'#b8c8ff');area((5,-5,2),(2,0,-1),260,2,'#ffc880');return cm()
def camp():# 森のキャンプ
    from land import leaftree,inst,rk
    rs();sun((.85,-.55,0),3.2,.04,'#fff0d4');world('#a8d0f0','#c8c8a0',.8);G=mat('#7a9a48',.95,bump=.6,scale=6,col2='#5f8238',noise=2);bpy.ops.mesh.primitive_grid_add(x_subdivisions=120,y_subdivisions=120,size=60,location=(0,18,-2.6));g=bpy.context.object
    for v in g.data.vertices:v.co.z=NZ.fractal(Vector((v.co.x*.25,v.co.y*.25,1)),1,2,4)*.22+max(0,v.co.y+4)*.045
    g.data.materials.append(G);[setattr(p,'use_smooth',True) for p in g.data.polygons]
    T=[leaftree(('#3f6a24','#5f8a30','#8aa848'),1,3,'b',5200,.062),leaftree(('#2f5a34','#3f6e3a','#5a8444'),1,5,'p',6000,.055)]
    for t in T:t.hide_render=True
    r=random.Random(5)
    for i in range(44):q=inst(r.choice(T),(r.uniform(-17,17),r.uniform(9,24),-2.4),r.uniform(2.0,3.0),r.random()*6);q.hide_render=False
    for x,y,k,s in((-6.2,5,0,2.6),(6.3,4.5,1,2.7),(4.4,7,0,2.4)):q=inst(T[k],(x,y,-2.5),s,1);q.hide_render=False
    # 山
    [extrude([(-w,0),(w,0),(w*.1,h)],.5,mat(c,.9),(x,40+i,.5),.1,(pi/2,0,0)) for i,(x,w,h,c) in enumerate(((-9,12,8.5,'#8aa0b4'),(8,14,7.2,'#9ab0c0')))]
    # テント
    m=lambda c:mat(c,.8,bump=.1,scale=30);P=[(-1.7,0,0),(1.7,0,0),(0,0,2.3),(-1.7,3,0),(1.7,3,0),(0,3,2.3)]
    with df('テントの色') as k:
        me=D.meshes.new('t');me.from_pydata([(a-1.9,b+.6,c-2.55) for a,b,c in P],[],[(0,2,5,3),(1,4,5,2),(3,5,4)]);me.materials.append(m('#e8742c' if not k else '#3a8a8a'));bpy.context.collection.objects.link(D.objects.new('t',me))
    for s in(-1,1):me=D.meshes.new('d');me.from_pydata([(-1.9+s*1.7,.6,-2.55),(-1.9,.6,-.25),(-1.9+s*.55,.45,-2.55)],[],[(0,1,2)]);me.materials.append(m('#f4d8a8'));bpy.context.collection.objects.link(D.objects.new('d',me))
    box((-1.9,.9,-1.6),(2.0,.1,1.7),mat('#2a1a14',.9),0)
    with df('旗') as k:
        tube([(-1.9,.6,-.3),(-1.9,.6,.55)],.03,wd());extrude([(0,.0),(.62,.17),(0,.34)] if not k else [(0,.0),(-.62,.17),(0,.34)],.02,m('#c8283a'),(-1.9,.58,.18),0,(pi/2,0,0))
    # たき火
    for a in[i*pi/4 for i in range(8)]:rk((1.2+cos(a)*.55,-1.6+sin(a)*.42,-2.5),.17,'#8a867a',int(a*9))
    [tube([(1.2+cos(a)*.42,-1.6+sin(a)*.3,-2.48),(1.2-cos(a)*.1,-1.6,-2.15)],.075,wd('#5a3a24','#3a2214')) for a in(.3,1.5,2.7,3.9,5.1)]
    with df('炎') as k:[ball((1.2+x,-1.6,-2.05+z),(r,r*.7,h*(.6 if k else 1)),mat(c,.5,emit=e_),seg=24) for x,z,r,h,c,e_ in((0,.1,.22,.48,'#ff7a1c',4),(-.13,-.02,.14,.32,'#ffb03a',5),(.13,.0,.14,.34,'#ffb03a',5),(0,-.06,.11,.24,'#fff0a0',8))]
    [tube([(1.2+s*.95,-1.6,-2.55),(1.2+s*.8,-1.6,-.95)],.045,wd()) for s in(-1,1)];tube([(.3,-1.6,-1.0),(2.1,-1.6,-1.0)],.04,wd());tube([(1.2,-1.6,-1.0),(1.2,-1.6,-1.22)],.012,mat('#2a2a2e',.5,metal=1))
    with df('なべのふた') as k:lathe([(.26,0),(.30,.04),(.31,.30),(.27,.30)],mat('#3a4a5a',.35,metal=.6),(1.2,-1.6,-1.55));(ball((1.2,-1.6,-1.25),(.31,.31,.07),mat('#c8382c',.35,coat=.5)),ball((1.2,-1.6,-1.16),.045,mat('#1c1c20',.4))) if not k else None
    # 丸太、いす、荷物
    cyl((-.7,-2.1,-2.36),.26,1.6,mat('#7a5434',.9,bump=.8,scale=8,col2='#5a3a22'),.02,(0,pi/2,.12));[cyl((-.7+s*.81,-2.1+s*.1,-2.36),.23,.03,mat('#d8b080',.8),0,(0,pi/2,.12)) for s in(-1,1)]
    with df('リュック') as k:
        c=mat('#3a5a8a',.85,sheen=.3,bump=.2,scale=50);box((3.35,-1.3,-2.02),(.95,.6,1.15),c,.18,seg=8);box((3.35,-1.62,-2.22),(.62,.16,.5),c,.08);box((3.35,-1.3,-1.40),(1.0,.66,.22),mat('#c8a050',.85),.08)
        if not k:cyl((3.35,-1.3,-1.12),.17,1.15,mat('#8a4a34',.9,sheen=.4),.04,(0,pi/2,0))
    with df('ランタン') as k:
        X=2.45;L=mat('#2f6a4a' if not k else '#c8382c',.35,coat=.6);cyl((X,-2.3,-2.46),.18,.12,L,.02);cyl((X,-2.3,-2.24),.13,.34,mat('#ffe8a8',.2,emit=3),.02);cyl((X,-2.3,-2.03),.17,.09,L,.02,r2=.08);ring((X,-2.3,-1.90),.12,.014,L,(pi/2,0,0))
    # きのこ、鳥、雲
    with df('きのこ') as k:[(cyl((-3.6+i*.34,-2.6,-2.42),.06,.26,mat('#f4ecd8',.7),.01),ball((-3.6+i*.34,-2.6,-2.27),(.17,.17,.11),mat('#c8382c',.4,coat=.4)),[ball((-3.6+i*.34+cos(a)*.09,-2.6-.10,-2.24+sin(a)*.04),.02,mat('#ffffff',.6),seg=8) for a in(0,2,4)]) for i in range(3 if not k else 2)]
    with df('鳥') as k:
        if not k:[tube([(2.2+a-.22,6,2.3+b+.08),(2.2+a-.08,6,2.3+b+.14),(2.2+a,6,2.3+b),(2.2+a+.08,6,2.3+b+.14),(2.2+a+.22,6,2.3+b+.08)],.022,mat('#2a3440',.8)) for a,b in((0,0),(.6,.35))]
    with df('雲') as k:[ball((-4.2+a+(1.3 if k else 0),36,7.6+b),(r_,.5,r_*.62),mat('#ffffff',.95,emit=.5),seg=24) for a,b,r_ in((0,0,1.1),(1.1,-.15,.85),(-1.1,-.2,.8))]
    c=cam((0,-15,.3),(0,0,-.15),lens=76);return c
def beach():
    rs();S=mat('#e8cc94',.95,bump=.5,scale=14,col2='#dcbc80',noise=2);bpy.ops.mesh.primitive_grid_add(x_subdivisions=260,y_subdivisions=200,size=1,location=(0,0,0));g=bpy.context.object;g.scale=(16,12,1);bpy.ops.object.transform_apply(scale=True)
    for v in g.data.vertices:v.co.z=NZ.fractal(Vector((v.co.x*.5,v.co.y*.5,1)),1,2,4)*.07-max(0,v.co.y-1.75-.25*sin(v.co.x*1.1))*.22
    g.data.materials.append(S);[setattr(p,'use_smooth',True) for p in g.data.polygons];box((0,8,-.36),(30,14,.3),mat('#2a9ab0',.08,coat=1,bump=.25,scale=1.6,col2='#3ab0c0',noise=1),0)
    f=mat('#ffffff',.7,bump=.5,scale=20);[tube([(x*.8,1.95+o+.25*sin(x*.8*1.1)+.05*sin(x*3+o*9),-.13) for x in range(-10,11)],.045,f) for o in(0,.55)]
    def g_(f,x,y,r=0,s=1,z=0):
        a=set(D.objects);f();e=empty((x,y,z),(0,0,r),s)
        for o in set(D.objects)-a-{e}:
            if o.parent is None:o.parent=e
    # パラソル(上から)
    def para(cs):
        for i in range(12):
            a,b=i*pi/6,(i+1)*pi/6;me=D.meshes.new('p');n=8;V=[(0,0,1.5)];F=[]
            for j in range(1,n+1):
                for q in range(5):t=a+(b-a)*q/4;rr=j/n*1.35*(1-.03*sin(pi*q/4)*(j/n)**4*2);V.append((cos(t)*rr,sin(t)*rr,1.5-.55*(j/n)**2))
            for q in range(4):F.append((0,1+q,2+q))
            for j in range(n-1):
                for q in range(4):k=1+j*5+q;F.append((k,k+5,k+6,k+1))
            me.from_pydata(V,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(mat(cs[i%2],.75,sheen=.2));bpy.context.collection.objects.link(D.objects.new('p',me))
        ball((0,0,1.53),.06,mat('#ffffff',.4))
    with df('パラソルの色') as k:g_(lambda:para(('#e8483a','#fdf6e8') if not k else ('#2f7ab0','#fdf6e8')),-2.45,-.85,.1)
    def towel(c,c2,n):box((0,0,.05),(1.15,2.2,.05),mat(c,.95,sheen=.4,bump=.4,scale=60),.02);[box((0,-.8+i*.4,.08),(1.15,.12,.012),mat(c2,.95),0) for i in range(n)]
    with df('タオルのしま') as k:g_(lambda:towel('#f0b83a','#fdf6e8',5 if not k else 3),.05,-1.05,-.12)
    # 浮き輪、ボール
    with df('浮き輪の模様') as k:
        ring((2.55,.45,.20),.55,.21,mat('#fdfaf2',.25,coat=.8));[ (lambda t:[ball((2.55+cos(t+d)*.55,.45+sin(t+d)*.55,.21),(.10,.218,.216),mat('#e8483a' if not k else '#3a9a5a',.25,coat=.8),(0,0,t+d),None,20) for d in(-.12,-.04,.04,.12)])(i*pi/2+.4) for i in range(4)]
    def bb_(c):
        for i in range(6):
            me=D.meshes.new('b');V=[];F=[];n=14
            for j in range(n+1):
                for q in range(6):t=i*pi/3+q*pi/15;u=j/n*pi;V.append((cos(t)*sin(u)*.42,sin(t)*sin(u)*.42,cos(u)*.42))
            for j in range(n):
                for q in range(5):k=j*6+q;F.append((k,k+6,k+7,k+1))
            me.from_pydata(V,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(mat(c[i%len(c)],.2,coat=.9));bpy.context.collection.objects.link(D.objects.new('b',me))
    with df('ボールの場所') as k:g_(lambda:bb_(['#e8483a','#fdfaf2','#f0b83a','#fdfaf2','#3a7ab8','#fdfaf2']),1.45 if not k else 1.95,-.62 if not k else -.95,.3,1,.4)
    # ひとで、貝、かに
    def star_(c):fuse([ball((cos(a)*q,sin(a)*q,.05),(.13*(1-q*1.4),.13*(1-q*1.4),.06)) for a in[pi/2+i*2*pi/5 for i in range(5)] for q in(0,.1,.2,.3,.38)],mat(c,.8,bump=.6,scale=40),.025,3)
    with df('ひとで') as k:g_(lambda:star_('#e8743a'),3.35,-1.15,.3 if not k else .95)
    def shell(c):
        V=[];F=[];n=20
        for i in range(9):
            for j in range(n+1):t=(j/n-.5)*2.5;r=i/8*.32*(1+.07*cos(j*pi));V.append((sin(t)*r,cos(t)*r-.1,.03+.12*sin(i/8*pi*.9)))
        for i in range(8):
            for j in range(n):q=i*(n+1)+j;F.append((q,q+n+1,q+n+2,q+1))
        me=D.meshes.new('s');me.from_pydata(V,[],F);me.materials.append(mat(c,.4,coat=.5));bpy.context.collection.objects.link(D.objects.new('s',me))
    g_(lambda:shell('#f4c0b0'),2.35,-1.75,.4);g_(lambda:shell('#fbf0dc'),-1.0,-2.35,-.6)
    with df('貝がら') as k:
        if not k:g_(lambda:shell('#e8a0c0'),2.95,-2.1,-.3)
    def crab():
        m=mat('#d8402c',.35,coat=.7);ball((0,0,.14),(.30,.22,.13),m)
        for s in(-1,1):
            [tube([(s*.22,q*.08-.05,.12),(s*.42,q*.14-.05,.20),(s*.52,q*.20-.08,.02)],.026,m) for q in(-1,0,1)];tube([(s*.22,.12,.14),(s*.36,.28,.18)],.04,m);ball((s*.38,.38,.18),(.09,.14,.08),m,(0,0,-s*.2));ball((s*.09,.22,.24),.035,mat('#1c1210',.1,coat=1))
    with df('かに') as k:g_(crab,1.0 if not k else .75,1.15 if not k else 1.3,.2 if not k else -.4,1)
    # バケツとスコップ、砂の城
    with df('バケツ') as k:
        def bk():lathe([(.24,0),(.36,.55),(.39,.56),(.38,.60),(.33,.58),(.22,.04)],mat('#3a8ac0' if not k else '#e8b02c',.3,coat=.7));cyl((0,0,.45),.32,.05,S,0);tube([(-.36,0,.56),(-.30,-.34,.60),(0,-.48,.62),(.30,-.34,.60),(.36,0,.56)],.022,mat('#fdfaf2',.4))
        g_(bk,-.75,1.0,.3)
    def castle():
        s=mat('#d8b478',.95,bump=.6,scale=20);box((0,0,.2),(1.3,.95,.4),s,.05);[ (cyl((x,y,.4),.21,.8,s,.02,r2=.18),cyl((x,y,.86),.22,.16,s,.02),[box((x+cos(a)*.17,y+sin(a)*.17,.98),(.09,.09,.10),s,.01,(0,0,a)) for a in[i*pi/2.5 for i in range(5)]]) for x,y in((-.6,.4),(.6,.4),(-.6,-.4),(.6,-.4))];cyl((0,0,.65),.24,.9,s,.02,r2=.2);cyl((0,0,1.25),.27,.4,s,.0,r2=.01)
    g_(castle,-3.0,1.30,.15,.78)
    with df('城の旗') as k:
        if not k:tube([(-3.0,1.30,1.0),(-3.0,1.30,1.42)],.018,mat('#6a4428',.8));box((-2.83,1.30,1.31),(.34,.22,.02),mat('#e8483a',.8),0)
    [ball((x,y,.03),(r,r*.8,r*.5),mat(c,.7,bump=.2,scale=10),seg=16) for x,y,r,c in((3.6,.9,.14,'#8a8a84'),(3.35,1.15,.09,'#a8a49a'),(-1.5,-2.0,.08,'#8a8a84'))]
    # サングラス、ぞうり
    with df('サングラス') as k:
        def sg():
            m=mat('#1c1c22',.12,coat=1);[ball((q*.17,0,.10),(.14,.10,.03),m) for q in(-1,1)];tube([(-.05,.04,.11),(.05,.04,.11)],.018,m);[tube([(q*.29,.05,.10),(q*.31,.36,.09)],.016,m) for q in(-1,1)]
        if not k:g_(sg,.25,-.55,.5,1.2)
    for i,(x,y,r) in enumerate(((1.15,-2.0,.2),(1.55,-1.95,.05))):
        if i:
            with df('ぞうり') as k:g_(lambda:(extrude([(sin(t)*.17*(1+.12*cos(t)),cos(t)*.38) for t in[j*pi/16 for j in range(32)]],.06,mat('#4ab0a0',.7),(0,0,.06),.02),tube([(-.12,-.08,.10),(0,.16,.16),(.12,-.08,.10)],.03,mat('#f0b83a',.5))),x,y if not k else y+.35,r if not k else 1.2)
        else:g_(lambda:(extrude([(sin(t)*.17*(1+.12*cos(t)),cos(t)*.38) for t in[j*pi/16 for j in range(32)]],.06,mat('#4ab0a0',.7),(0,0,.06),.02),tube([(-.12,-.08,.10),(0,.16,.16),(.12,-.08,.10)],.03,mat('#f0b83a',.5))),x,y,r)
    sun((.6,-.5,0),3.4,.03,'#fff4dc');world('#c8e4f8','#e8d8b8',.75);c=cam((0,-4.5,20),(0,-.12,0),ortho=6.0);return c
def snow():# 雪の日の店先
    rs();B=mat('#8a4a38',.9,bump=.5,scale=5,col2='#7a3e2e');box((0,1.3,0),(16,.2,10),mat('#6a3a2c',.95),0);r=random.Random(3)
    for j in range(-11,12):
        for i in range(-8,9):box((i*1.0+(j%2)*.5,1.18,j*.29),(.95,.12,.25),mat(r.choice(['#8a4a38','#94523e','#7e4232']),.9,bump=.4,scale=6),.02)
    W=wd('#2f5a4a','#24483a');N=mat('#f4f8fc',.8,sss=.2,bump=.3,scale=8);box((0,-3,-2.98),(20,9,.2),N,0);[ball((r.uniform(-6,6),r.uniform(-4,1),-2.95),(r.uniform(.6,1.4),r.uniform(.4,.8),r.uniform(.08,.2)),N) for _ in range(18)]
    # 窓
    box((-2.05,1.0,-.55),(3.7,.1,2.9),mat('#ffd890',.6,emit=.9),0);[box(p,s,W,.03) for p,s in(((-2.05,.9,.98),(4.0,.3,.22)),((-2.05,.85,-2.08),(4.2,.5,.22)),((-3.98,.9,-.55),(.2,.3,3.1)),((-.12,.9,-.55),(.2,.3,3.1)),((-2.05,.95,.3),(3.8,.12,.08)),((-2.05,.95,-.55),(.08,.12,2.9)))]
    # 窓の中のおもちゃ
    bear(-3.2,-1.95,.95,'#a8743c','#2f7a4a',y=.72)
    with df('窓のくま') as k:
        if k:ball((-3.2,.45,-1.02+.42),(.27,.24,.11),mat('#c8283a',.8,sheen=.4));ball((-3.2,.45,-.42),.07,mat('#ffffff',.8))
    [(box((-1.35+a,.72,-1.75+h/2),(w,.4,h),mat(c,.6),.03),box((-1.35+a,.51,-1.75+h/2),(.07,.02,h),mat(c2,.5),0)) for a,w,h,c,c2 in((-.35,.6,.5,'#c8283a','#f0c84a'),(.32,.5,.75,'#3a6a9a','#fdf6ea'))]
    with df('上の箱') as k:
        c,c2=('#4a8a5a','#c8283a') if not k else ('#e8a83a','#7a3a8a');box((-1.7,.72,-1.02),(.42,.36,.36),mat(c,.6),.03);box((-1.7,.53,-1.02),(.06,.02,.36),mat(c2,.5),0)
    [tube([(-3.9+i*.62,.80,.86),(-3.6+i*.62,.80,.70),(-3.28+i*.62,.80,.86)],.012,mat('#2a3a2a',.8)) for i in range(6)]
    with df('電球の色') as k:[ball((-3.59+i*.62,.76,.66),.065,mat(['#ff5a4a','#ffd04a','#5ac86a'][(i+(2 if k else 0))%3],.3,emit=2.5),seg=16) for i in range(6)]
    # 日よけ
    for i in range(10):box((-4.0+i*.44+.2,.35,1.55),(.44,1.5,.06),mat(('#c8382c','#fdf6ea')[i%2],.8),.0,(.55,0,0))
    [ball((-3.7+i*.62,.0,1.52+.16*(i%2)*0+.18),(.5,.6,.13),N,(.5,0,0)) for i in range(6)]
    # 看板
    box((-1.9,.95,2.45),(4.4,.14,.75),W,.05);
    with df('看板の飾り') as k:[ball((-3.6+i*.85,.84,2.45),(.17,.04,.17),mat('#e8c050',.3,metal=.8),seg=20) if not(k and i==2) else None for i in range(5)]
    # ドア
    box((2.2,1.0,-1.05),(1.75,.12,3.7),mat('#a8342c',.4,coat=.5),.04);box((2.2,.92,-.15),(1.1,.06,1.35),mat('#ffe0a0',.5,emit=.8),0);box((2.2,.88,-.15),(.06,.08,1.35),mat('#a8342c',.4),0);box((2.2,.88,-.15),(1.15,.08,.06),mat('#a8342c',.4),0);[box((2.2+q*.40,.92,-1.95),(.6,.05,1.0),mat('#94281f',.4,coat=.5),.03) for q in(-1,1)];[box(p,s,W,.03) for p,s in(((1.22,.9,-1.0),(.2,.3,3.9)),((3.18,.9,-1.0),(.2,.3,3.9)),((2.2,.9,.92),(2.2,.35,.22)))]
    ball((2.2,.55,1.08),(1.15,.35,.12),N)
    with df('ドアの取っ手') as k:ball((2.88 if not k else 1.52,.82,-1.25),.09,mat('#e8c050',.2,metal=1))
    # リース
    g=mat('#2f6a3a',.9);[ball((2.2+cos(a)*.40+r.uniform(-.04,.04),.74,-.10+sin(a)*.40+r.uniform(-.04,.04)),(.12,.07,.09),g,(0,a,0),seg=12) for a in[i*2*pi/34 for i in range(34)]];[ball((2.2+cos(a)*.40,.64,-.10+sin(a)*.40),.045,mat('#c8283a',.2,coat=1),seg=12) for a in[i*2*pi/9+.2 for i in range(9)]]
    with df('リースのリボン') as k:
        b=mat('#c8283a' if not k else '#e8c050',.5,sheen=.4);z=-.50;[ball((2.2+q*.14,.60,z),(.15,.05,.10),b,(0,q*.35,0)) for q in(-1,1)];ball((2.2,.56,z),.06,b);[tube([(2.2,.6,z),(2.2+q*.14,.6,z-.36)],.035,b) for q in(-1,1)]
    # 灯り
    tube([(3.75,1.0,1.6),(3.75,.5,1.75),(3.75,.35,1.45)],.035,mat('#1c2420',.5,metal=.8));box((3.75,.35,1.10),(.34,.34,.5),mat('#ffd880',.3,emit=2.2),.02);cyl((3.75,.35,1.42),.30,.16,mat('#1c2420',.5,metal=.8),0,r2=.06,v=4)
    # 雪だるま
    def sman(k):
        ball((3.75,-1.4,-2.45),(.62,.6,.55),N);ball((3.75,-1.4,-1.62),.43,N);ball((3.75,-1.4,-1.0),.31,N);[ball((3.75+q*.11,-1.68,-.93),.035,mat('#1c1c20',.3),seg=12) for q in(-1,1)];cyl((3.75,-1.82,-1.02),.05,.28,mat('#e8782c',.6),0,(pi/2,0,0),r2=.005);ring((3.75,-1.4,-1.27),.29,.085,mat('#3a78b8',.9,sheen=.4))
    sman(0)
    with df('雪だるまのぼうし') as k:
        h=mat('#2a2a34',.7)
        if not k:cyl((3.75,-1.4,-.74),.40,.05,h,.02);cyl((3.75,-1.4,-.50),.26,.46,h,.02);cyl((3.75,-1.4,-.66),.27,.09,mat('#c8283a',.7),0)
        else:lathe([(.40,0),(.30,.40),(.27,.40)],mat('#4a8ab0',.5,coat=.5),(3.75,-1.4,-.78))
    with df('雪だるまのボタン') as k:[ball((3.75,-1.4-.43*cos(a),-1.62+.43*sin(a)),.042,mat('#1c1c20',.3),seg=12) for a in((-.35,.0,.35) if not k else (-.2,.25))]
    # そり、街路
    s=mat('#c8382c',.35,coat=.7)
    with df('そり') as k:
        X=.55 if not k else .25;[box((X,-1.3+q*.18,-2.45),(1.5,.14,.05),wd('#c89458'),.01) for q in(-1,0,1)];[tube([(X-.8,-1.3+q*.24,-2.82),(X+.5,-1.3+q*.24,-2.82),(X+.95,-1.3+q*.24,-2.62),(X+.85,-1.3+q*.24,-2.36)],.035,s) for q in(-1,1)];[tube([(X+a,-1.3+q*.24,-2.82),(X+a,-1.3+q*.24,-2.47)],.03,s) for a in(-.5,.35) for q in(-1,1)]
    plant(-3.9,-2.9,0,1.0,'#3a4a5a',y=-.2,seed=3) if 0 else None
    cat(-1.6,-2.86,.95,'#d8843a',y=-1.1,ry=.25,col='#3a78b8')
    f=mat('#ffffff',.8,emit=.6);[ball((r.uniform(-4.4,4.4),r.uniform(-5,0),r.uniform(-2.6,3)),r.uniform(.018,.045),f,seg=8) for _ in range(150)]
    lit(.75,key=(-6,-9,7),warm='#e8ecff',top='#c8d8f0',bot='#d8dce8',amb=.75);return cm()
ALL=dict(study=study,toys=toys,kitchen=kitchen,green=green,sewing=sewing,table=table,wa=washitsu,night=night,camp=camp,beach=beach,snow=snow)
for a in(sys.argv[1:] or list(ALL)):run(a,ALL[a])
