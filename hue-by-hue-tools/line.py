# 色が大きく違う境目に太い黒線を足す(塗る場所の形と順番は変えない)
import sys,re,json,os; sys.path.insert(0,'/home/claude/work')
import cv2,numpy as np
from multiprocessing import Pool
cv2.setNumThreads(1)
src=open('/home/claude/work/build.py').read(); i=src.index("def path("); exec(src[i:src.index("def tints(")])
num=re.compile(r'-?\d*\.?\d+')
def polys(s):
    o=[]
    for q in s.split('M')[1:]:
        v=np.array([float(t) for t in num.findall(q)]).reshape(-1,2); o.append(np.cumsum(v,axis=0))
    return o
def fill(sh,s,b=None):
    m=np.zeros(sh,np.uint8); P=[np.round(p*16).astype(np.int32) for p in polys(s)]
    if P: cv2.fillPoly(m,P,1,cv2.LINE_8,4)
    return m
def lab(h): return cv2.cvtColor(np.float32([[[int(h[4:6],16),int(h[2:4],16),int(h[:2],16)]]])/255,cv2.COLOR_BGR2Lab)[0,0]
def go(a):
    key,O,cfg=a; d=json.load(open(f'/home/claude/work/d_base/{key}.json')); W,H=d['w'],d['h']; pt=key[0]=='b'
    hi,lo,wd,ln,rm=cfg['b' if pt else 'c']
    L=np.zeros((H,W),np.int32); n=len(d['regs'])
    for k,r in enumerate(d['regs']): L[fill((H,W),r[8])>0]=k+1
    K=np.zeros((H,W),np.uint8)
    for _,s in d['ink']: K|=fill((H,W),s)
    # 場所と場所の間のわずかなすき間を埋める
    ds,li=cv2.distanceTransformWithLabels((L==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    mp=np.zeros(li.max()+1,np.int32); mp[li[L>0]]=L[L>0]; L=np.where((L==0)&(ds<3),mp[li],L)
    if pt: L=np.where(L==0,mp[li],L)
    C=np.array([[100,0,0]]+[lab(d['pal'][r[0]]) for r in d['regs']],np.float32)
    big=np.array([1]+[r[3]>=rm for r in d['regs']],bool)
    def edges(t):
        E=np.zeros((H,W),np.uint8)
        for A,B,sl in((L[:,:-1],L[:,1:],(slice(None),slice(0,W-1))),(L[:-1],L[1:],(slice(0,H-1),slice(None)))):
            q=(A!=B); y,x=np.where(q); a,b=A[q],B[q]; D=(C[a]-C[b])*np.float32([.9,1,1]); D[:,1:]*=np.where(np.abs(D[:,1:])>60,.8,1)
            g=(np.sqrt((D*D).sum(1))>t)&((big[a]&big[b])|(a==0)|(b==0)); E[sl][y[g],x[g]]=1
        return E
    eh,el=edges(hi),edges(lo)
    el&=1-cv2.erode(K,np.ones((3,3),np.uint8))
    g=cv2.dilate(el,np.ones((3,3),np.uint8)); m,lc,st,_=cv2.connectedComponentsWithStats(g,connectivity=8)
    hc=np.bincount(lc[(eh&el)>0],minlength=m); tot=np.bincount(lc[el>0],minlength=m)
    ok=(np.maximum(st[:,2],st[:,3])>=ln)&(hc>=.35*tot); ok[0]=False
    e=(ok[lc]&(el>0)).astype(np.uint8)
    T=(cv2.distanceTransform(1-e,cv2.DIST_L2,5)<=wd/2).astype(np.uint8) if e.any() else e
    # 小さい場所を線でつぶさない
    cv=np.bincount(L[T>0],minlength=n+1)/np.maximum(np.bincount(L.ravel(),minlength=n+1),1); bad=cv>.5; bad[0]=False; T[bad[L]]=0
    K|=T
    if T.any():
        # 線と線の間の細かい白抜けをふさぐ
        w=((K==0)&(L==0)).astype(np.uint8); m,lc,st,_=cv2.connectedComponentsWithStats(w,connectivity=4); z=st[:,4]<220; z[0]=False; K[z[lc]]=1
    d['ink']=[['141414',path(K,0,0,1.8,(W,H))]] if K.any() else []
    json.dump(d,open(f'{O}/{key}.json','w'),separators=(',',':')); return key,int(T.sum())
CFG={'c':(38,20,15,60,11),'b':(46,32,8,110,12)}
if __name__=='__main__':
    # 名画には引かない(筆あとで線がとぎれるため)
    O=sys.argv[1]; os.makedirs(O,exist_ok=True); K=sys.argv[2:] or [f[:-5] for f in sorted(os.listdir('/home/claude/work/d_base')) if f[0]=='c']
    with Pool(2) as p: r=p.map(go,[(k,O,CFG) for k in K],4)
    print(len(r),'枚, 線を足した',sum(x[1]>0 for x in r))
