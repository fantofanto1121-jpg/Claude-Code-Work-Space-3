import sys,os,json;sys.path.insert(0,'/home/claude/momo/art')
from momo_r import *
O='/home/claude/momo/hair/';FR=[('f',a,.3) for a in(-52,-34,-17,0,17,34,52)]+[('h',a,b) for b in(-.55,.8) for a in range(24,157,11 if 0 else 132//10+0)]
FR=[('f',a,.3) for a in(-52,-34,-17,0,17,34,52)]+[(k,24+13.2*i,b) for k,b in(('p',-.55),('q',.8)) for i in range(11)]
FR+=[('p',11,-.55),('p',-2,-.55)]
if __name__=='__main__':
  only=sys.argv[1:];S=Scene(512,36,4.6);M=json.load(open(O+'meta.json')) if os.path.exists(O+'meta.json') else {}
  for k,(t,a,b) in enumerate(FR):
    if only and str(k) not in only or not only and os.path.exists(f'{O}m{k}.png'):continue
    rng.bit_generator.state=np.random.default_rng(3).bit_generator.state
    if t=='f':Rw=rot('z',rad(a))@rot('x',rad(32));J,W=animal(S,'fly',Rw,bend=b,look=(1,.02+.45*math.sin(rad(a)),.13))
    else:Rw=rot('z',rad(a))@rot('x',rad(-6));J,W=animal(S,'hang',Rw,bend=b,s=1 if t=='p' else -1,look=(1,.04+.3*math.sin(rad(a-90)),.13))
    M[str(k)]=dict(t=t,a=a,h=W((J['wrL']+J['wrR'])/2+(A([.1,0,0]) if t!='f' else 0)).round(4).tolist());S.render(f'{O}c{k}.png');S.render(f'{O}m{k}.png',mask=True);S.clear();json.dump(M,open(O+'meta.json','w'));print('@@',k,t,round(a),flush=True)
