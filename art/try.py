import sys;sys.path.insert(0,'/home/claude/momo/art')
from momo_r import *
import time
S=Scene(512,20,4.6)
for i,(k,z,x,b) in enumerate((('fly',0,28,.3),('fly',0,-22,.3),('hang',100,-6,-.55))):
  t=time.time();Rw=rot('z',rad(z))@rot('x',rad(x));animal(S,k,Rw,bend=b,s=1,look=(1,.03,.1));t1=time.time();S.render(f'/home/claude/momo/hair/c{100+i}.png');S.clear();print('@@',i,t1-t,time.time()-t1,flush=True)
