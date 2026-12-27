import os,json;from sheet import *
K='/src3d/ken/3d/'
L=[]
def a(n,u,**k):L.append(dict(name=n,url=u,**k))
for f in os.listdir('/home/claude'+K+'cube-pets'):
    if f.endswith('.glb'):a(f[7:-4],K+'cube-pets/'+f,flat=1)
food=dict(apple='',pear='',banana='',strawberry='',watermelon='',tomato='',loaf='',carton='',glass='',grapes='',orange='',lemon='',pineapple='',croissant='',cheese='',cherries='',fries='',burger='',pizza='',donut='donut-sprinkles',carrot='',eggHalf='egg-half',eggCooked='egg-cooked',cake='cake',panF='frying-pan',icecream='ice-cream',appleHalf='apple-half')
for n,f in food.items():a(n,K+'food/'+(f or n)+'.glb',**({'p':32} if n in('panF','eggCooked','pizza') else {}))
a('fridge',K+'furniture/kitchenFridge.glb',ry=-14,p=10,flat=1);a('fridgeOpen',K+'furniture/kitchenFridge.glb',ry=-14,p=10,flat=1,open={'doorFridge':-1.9})
a('fridgeOpen2',K+'furniture/kitchenFridge.glb',ry=-14,p=10,flat=1,open={'doorFridge':1.9})
a('fridgeC',K+'furniture/kitchenFridgeLarge.glb',ry=0,p=8);a('fridgeL',K+'furniture/kitchenFridgeLarge.glb',ry=0,p=8,flat=1,open={'doorLeft':-1.9,'doorRight':1.9})
a('doorframe',K+'furniture/doorway.glb',ry=0,p=4,flat=1,hide=['door']);a('door',K+'furniture/doorway.glb',ry=0,p=4,flat=1)
for n in 'cardboardBoxClosed cardboardBoxOpen loungeSofa pottedPlant lampRoundTable pillow bookcaseClosed rugRound bear toilet'.split():a(n,K+'furniture/'+n+'.glb',**({'rx':0,'ry':200} if n=='bear' else {}))
a('pillowF',K+'furniture/pillowBlue.glb',ry=-60);a('bearB',K+'furniture/bear.glb',ry=20)
a('present',K+'holiday/present-a-cube.glb');a('present2',K+'holiday/present-b-cube.glb');a('snowman',K+'holiday/snowman-hat.glb');a('tree',K+'holiday/tree.glb');a('lantern',K+'holiday/lantern.glb')
M='/src3d/mint/glb/'
a('ball',M+'cannonball.glb',cr=2);a('anvil',M+'blacksmith-anvil-workbench.glb');a('oak',M+'low-poly-game-oak-tree.glb');a('flash',M+'survival-flashlight.glb',ry=0,rz=-90);a('shinkansen',M+'electric-bullet-train.glb')
a('house',K+'city-suburban/building-type-a.glb');a('house2',K+'city-suburban/building-type-c.glb')
for c in 'sedan race taxi suv police'.split():a('c_'+c,K+'car/'+c+'.glb')
a('carTop',K+'car/sedan-sports.glb',ry=0,p=89);a('bus',K+'city-roads/x.glb') if 0 else None
for n in 'fence_simple fence_planks campfire_logs tree_default'.split():a(n,K+'nature/'+n+'.glb',ry=0 if 'fence' in n else -28)
a('boat',M+'pirate-rowboat.glb',ry=90,p=30);a('tram',M+'classic-streetcar-tram.glb');a('rocket',K+'space/rocket_finsA.glb',ry=-20,stack=[K+'space/rocket_fuelA.glb',K+'space/rocket_sidesA.glb',K+'space/rocket_topA.glb'])
for n,o in dict(egg=dict(make='egg',p=8),iron=dict(make='iron'),sun=dict(make='sun',ry=-12,p=0),moon=dict(make='moon',ry=-12,p=0),cloud=dict(make='cloud',ry=0,p=5),candle=dict(make='candle'),candleL=dict(make='candle',lit=1),match=dict(make='match',ry=0,p=0),matchL=dict(make='match',lit=1),flame=dict(make='flame',p=0),btnR=dict(make='button',col='#d8402e',p=38),btnRd=dict(make='button',col='#d8402e',down=1,p=38),btnB=dict(make='button',col='#2f6fb5',p=38)).items():L.append(dict(name=n,**o))
L=[i for i in L if 'make' in i or os.path.exists('/home/claude'+i['url']) or print('no',i['name'],i['url'])]
if __name__=='__main__':
    r=shots(L);contact(r,'c2.png',13,110,'#4f8f86')
    os.makedirs('png',exist_ok=True)
    for o,im in r: im.save('png/'+o['name']+'.png')
    print([o['name'] for o,_ in r if o['name']=='rocket'])
