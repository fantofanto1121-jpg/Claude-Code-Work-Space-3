import sys;sys.path.insert(0,'/home/claude/momo/art')
from momo_r import *
S=Scene(1300,28,4.3);Rw=rot('z',rad(20))@rot('x',rad(32));animal(S,'fly',Rw,bend=.5,look=(1,.2,.13));S.render('/home/claude/momo/hair/big.png');print('@@ok')
