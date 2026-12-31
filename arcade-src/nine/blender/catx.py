# 猫: 骨つきの1枚の体。毛は画面側で何枚も重ねて描く
exec(open('/home/claude/nine/b/kit.py').read())
S=lambda a,b,r0,r1:(Vector(a),Vector(b),r0,r1)
B=[] # 骨: 名前 親 根元 先 太さ
def bone(n,p,a,b,r0,r1,sy=1):B.append((n,p,Vector(a),Vector(b),r0,r1,sy))
bone('pel',-1,(-.27,0,.355),(-.14,0,.375),.098,.100)
bone('sp',0,(-.14,0,.375),(.04,0,.372),.098,.108)
bone('ch',1,(.04,0,.368),(.175,0,.372),.112,.100)
bone('nk',2,(.175,0,.385),(.265,0,.470),.082,.074)
bone('hd',3,(.285,0,.515),(.350,0,.520),.108,.090)
for i,(a,b,r,q) in enumerate((((-.33,0,.395),(-.43,0,.415),.036,.031),((-.43,0,.415),(-.52,0,.475),.031,.029),((-.52,0,.475),(-.565,0,.575),.029,.027),((-.565,0,.575),(-.555,0,.69),.027,.021))):bone(f't{i}',0 if i==0 else 4+i,a,b,r,q)
for s,q in((-1,'l'),(1,'r')):
    k=len(B);bone('fu'+q,2,(.140,s*.068,.330),(.105,s*.072,.215),.060,.040);bone('fl'+q,k,(.105,s*.072,.215),(.140,s*.066,.085),.038,.026);bone('fp'+q,k+1,(.140,s*.066,.075),(.172,s*.066,.034),.029,.036)
    k=len(B);bone('hu'+q,0,(-.245,s*.066,.335),(-.175,s*.080,.215),.086,.050);bone('hl'+q,k,(-.175,s*.080,.215),(-.300,s*.076,.115),.044,.026);bone('hp'+q,k+1,(-.300,s*.076,.105),(-.235,s*.072,.032),.025,.036)
NB={b[0]:i for i,b in enumerate(B)};MM=m('#888888',2);O=[]
def cap(a,b,r0,r1,n=7):
    a,b=Vector(a),Vector(b);return[ball(tuple(a.lerp(b,i/(n-1))),r0+(r1-r0)*i/(n-1),MM,3) for i in range(n)]
for n,p,a,b,r0,r1,sy in B:O+=cap(a,b,r0,r1,3 if n[0]in'ft' and n[1]=='p' else 6)
O+=[ball((.115,0,.315),(.10,.088,.095),MM,3),ball((-.06,0,.325),(.17,.088,.082),MM,3)]
for s in(-1,1):O+=[ball((.372,s*.040,.487),(.052,.046,.042),MM,3),ball((.305,s*.058,.500),(.070,.060,.062),MM,3)];O.append(fix(lathe([(.056,0),(.050,.03),(.030,.075),(.010,.115),(.004,.122)],MM,(.285,s*.070,.578),10,(s*-.30,.10,0))));O[-1].scale=(.55,1,1)
O+=[ball((.402,0,.492),(.034,.030,.028),MM,3),ball((.385,0,.462),(.038,.032,.024),MM,3)]
for o in O:act(o);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in O];C.view_layer.objects.active=O[0];bpy.ops.object.join();o=C.object
mod(o,'REMESH',mode='VOXEL',voxel_size=.0085);mod(o,'SMOOTH',factor=.5,iterations=5);mod(o,'DECIMATE',ratio=.42);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.triangulate(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();me=o.data
n=len(me.vertices);V=np.zeros(n*3);me.vertices.foreach_get('co',V);V=V.reshape(-1,3);N=np.array([v.normal for v in me.vertices]);I=np.array([p.vertices for p in me.polygons]).reshape(-1)
D_=[]
for q,p,a,b,r0,r1,sy in B:
    a,b=np.array(a),np.array(b);ab=b-a;t=np.clip(((V-a)@ab)/(ab@ab),0,1);d=np.linalg.norm(V-(a+t[:,None]*ab),axis=1)-(r0+(r1-r0)*t)
    if q[-1]=='l' and q not in('pel',) and len(q)==3:d=np.where(V[:,1]>.012,d+1,d)
    if q[-1]=='r' and len(q)==3:d=np.where(V[:,1]<-.012,d+1,d)
    if q=='hd':d=np.where(V[:,0]>.33,d-.05,d);d=np.where(V[:,2]>.56,np.where(V[:,0]>.1,d-.12,d),d)
    if q[0] in 'fh' and q not in('hd',):d=d+.012*(q[1]=='u')
    D_.append(d)
W=np.exp(-np.maximum(np.stack(D_,1),-.02)/.016);ix=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,ix,1);w/=w.sum(1,keepdims=True)
# 毛の長さ: 顔・足先・耳は短く、ほお・胸・しっぽ・もも裏は長く
x,y,z=V.T;hd=(x>.24)&(z>.42);L=np.full(n,.034);L=np.where(hd,.013,L);L=np.where(hd&(np.abs(y)>.075)&(z<.54),.030,L);L=np.where(z<.10,.010,L);L=np.where(hd&(z>.585),.010,L);L=np.where((x<-.36),.040,L);L=np.where((x>.17)&(z<.42)&(z>.24),.042,L);L=np.where((z>=.10)&(z<.22),.018,L)
EYE=np.hypot(np.hypot(x-.400,np.abs(y)-.045),z-.535)
for _ in range(4): # ならす
    s=np.zeros(n);c=np.zeros(n)
    for a,b in((0,1),(1,2),(2,0)):e0,e1=I[a::3],I[b::3];np.add.at(s,e0,L[e1]);np.add.at(s,e1,L[e0]);np.add.at(c,e0,1);np.add.at(c,e1,1)
    L=.4*L+.6*s/np.maximum(c,1)
L=L*np.clip((EYE-.030)/.030,0.02,1);L=np.where((x>.41)&(np.abs(y)<.03)&hd,.004,L)
hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)]);nz=lambda k,f,o=0:np.array([noise.noise(Vector((p[0]*k+o,p[1]*k,p[2]*k))) for p in V])*f;ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1));mx=lambda a,b,t:a*(1-t[:,None])+b*t[:,None]
inn=ss(.0,.25,N[:,0])*hd*(z>.592)*ss(.25,.05,np.abs(np.abs(y)-.074)/.1*2)  # 耳の内側
muz=hd*ss(.35,.385,x)*ss(.53,.505,z);bel=ss(.30,.25,z+nz(9,.03))*(x>-.3)*(x<.2)*(z>.17)+((x>.13)&(z<.43)&(np.abs(y)<.075)&~hd)*ss(.44,.38,z);bel=np.clip(bel,0,1);sock=ss(.075,.055,z);tip=(x<-.42)*ss(.60,.64,z)
stp=ss(.15,.55,np.sin((x*1.0+nz(7,.05))*78+np.abs(y)*6))*(1-hd)*ss(.20,.27,z);leg=ss(.2,.6,np.sin(z*105))*(z<.24)*(z>.08);tst=ss(.0,.5,np.sin((x*.6-z)*75))*(x<-.36);mst=hd*ss(.2,.7,np.sin(y*105+1.57))*ss(.565,.58,z)*(x>.26);chk=hd*ss(.3,.7,np.sin((z-x*.4)*120))*(np.abs(y)>.07)
tab=np.clip(stp+leg+tst+mst+chk*.7,0,1);P1=nz(7.5,1,3);P2=nz(8.5,1,11);wh=hx('#f6f1e8');pk=hx('#d89088')
def face_white(c,w):t=np.clip(muz+hd*ss(.05,.02,np.abs(y)-ss(.52,.60,z)*-.028)*(x>.33)*ss(.605,.57,z)+hd*(z<.50)*(x>.30),0,1);return mx(c,w,t)
R=[]
def sk(base,f):c=np.tile(hx(base),(n,1));c=f(c);c=c*(1+nz(26,.10))[:,None];c=mx(c,pk*.9,inn*.8);R.append(np.clip(c,0,1))
sk('#26262c',lambda c:c)
def mike(c):c=np.tile(wh,(n,1));up=ss(.26,.33,z)*(1-.0*hd);c=mx(c,hx('#d9842f'),ss(.02,.07,P1)*up);c=mx(c,hx('#2b2724'),ss(.10,.14,P2)*up);c=mx(c,hx('#d9842f'),hd*(y>.02)*ss(.55,.57,z));c=mx(c,hx('#2b2724'),hd*(y<-.03)*ss(.56,.58,z));c=mx(c,hx('#2b2724'),(x<-.36)*1.*(z>.45));return c
sk('#f6f1e8',mike)
sk('#d98a3e',lambda c:mx(face_white(mx(mx(c,hx('#a8561f'),tab*.8),hx('#f6e6cc'),bel*.9),hx('#f6e6cc')),hx('#f6ead6'),sock))
sk('#f7f4ee',lambda c:c)
sk('#8d9196',lambda c:mx(face_white(mx(mx(c,hx('#4a4d53'),tab*.9),hx('#eeece8'),bel),hx('#eeece8')),hx('#eeece8'),sock))
sk('#ecdcc0',lambda c:mx(c,hx('#46342a'),np.clip(hd*ss(.13,.05,np.hypot(x-.385,(y)*.9)+np.abs(z-.51)*.5)+hd*ss(.575,.595,z)+ss(.15,.06,z)+(x<-.36)*ss(-.36,-.44,x),0,1)*.95))
sk('#26262b',lambda c:mx(mx(mx(c,wh,np.clip(bel*1.3,0,1)),wh,np.clip(ss(.15,.11,z)+tip,0,1)),wh,np.clip(muz+hd*ss(.012,.0,np.abs(y)-np.clip((.60-z),0,1)*.42)*(x>.30),0,1)))
sk('#e2b24a',lambda c:mx(face_white(mx(mx(c,hx('#b8791f'),tab*.65),hx('#f8e6b8'),bel),hx('#f8e6b8')),hx('#f8e6b8'),sock))
f3=lambda P:np.stack([P[:,0],P[:,2],-P[:,1]],1)
b=f3(V).astype('<f4').tobytes()+np.concatenate([np.clip(f3(N)*127,-127,127).astype('i1'),np.zeros((n,1),'i1')],1).tobytes()+ix.astype('u1').tobytes()+(lambda q:(np.concatenate([255-q[:,1:].sum(1,keepdims=True),q[:,1:]],1)).astype('u1'))(np.round(w*255).astype(int)).tobytes()+np.concatenate([np.clip(L/.05*255,0,255).astype('u1')]).tobytes()+b'\0'*(-n%4)
for c in R:b+=np.concatenate([(c*255).astype('u1'),np.full((n,1),255,'u1')],1).tobytes()
b+=I.astype('<u2').tobytes()
open('/home/claude/nine/pub/m/cat.bin','wb').write(b);json.dump({'n':n,'ni':len(I),'b':[[q,p,*[round(v,4) for v in(a[0],a[2],-a[1])]] for q,p,a,_,_,_,_ in B]},open('/home/claude/nine/pub/m/cat.json','w'));print('点',n,'三角',len(I)//3,len(b)//1024,'KB')
