import sys;src=open('/home/claude/lamp/b/spr.py').read().replace("\nall_()\n","\n");exec(src)
def one(k,p,s,r=0):
    a=set(D.objects);body(paper(C[k],k),mat('#1a1210',.25,coat=1));N=[o for o in D.objects if o not in a];e=empty(p,(0,r,0),s)
    for o in N:o.parent=e
def paper2():pass
def sc(L,w,h,out,o,z=0):
    s=base(56,0,'Punchy');s.view_settings.view_transform='Khronos PBR Neutral';world('#3a4a70','#2a1c14',.5);area((-3,-6,5),(0,0,0),260,2,'#ffe6c0')
    for q in L:one(*q)
    cam((0,-20,z),(0,0,z),ortho=o);shot(O+out,w,h,True)
if 's' in sys.argv[1]:sc([('red',(0,-1.2,-.10),1.22,-.06),('blu',(-1.30,.6,.95),.72,.05),('ora',(1.28,.6,1.0),.74,-.08),('grn',(1.34,.4,-1.02),.70,.1),('pur',(-1.30,.4,-1.05),.72,-.05)],1024,1024,'isq.png',3.7)
if 'w' in sys.argv[1]:sc([('red',(.9,-1.2,-.15),1.12,-.06),('ora',(2.75,-.6,.75),.86,.06),('pur',(2.55,-.8,-1.02),.80,-.08),('blu',(-.75,-.2,-1.12),.74,.08),('grn',(1.35,.8,1.38),.60,.05),('wht',(4.0,.6,-.35),.66,.05),('blu',(3.95,.9,1.5),.55,-.06),('ora',(-2.1,.7,-1.35),.42,.08),('red',(-2.9,.9,-1.02),.32,0),('grn',(-1.9,1,-.62),.28,0)],1600,900,'iw.png',3.6)
