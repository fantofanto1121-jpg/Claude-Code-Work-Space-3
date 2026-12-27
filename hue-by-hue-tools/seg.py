import cv2,numpy as np,subprocess,sys,os,json
S=1600
def load(p):
    r=subprocess.run(['rsvg-convert','-w','1500','-h','1500','-a','-b','white',p],timeout=60,capture_output=True)
    a=cv2.imdecode(np.frombuffer(r.stdout,np.uint8),cv2.IMREAD_COLOR)
    if a is None: return None
    m=(np.abs(a.astype(np.int16)-255).max(2)>14)
    ys,xs=np.where(m.any(1))[0],np.where(m.any(0))[0]
    if len(ys)<50 or len(xs)<50: return None
    y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1
    h,w=y1-y0,x1-x0
    if max(h,w)<1300:   # 余白が多い絵は拡大して描画し直す
        z=1500/max(h,w)
        r=subprocess.run(['rsvg-convert','-w',str(int(min(1500*z,6000))),'-h',str(int(min(1500*z,6000))),'-a','-b','white',p],timeout=60,capture_output=True)
        b=cv2.imdecode(np.frombuffer(r.stdout,np.uint8),cv2.IMREAD_COLOR)
        if b is not None:
            a=b; m=(np.abs(a.astype(np.int16)-255).max(2)>14)
            ys,xs=np.where(m.any(1))[0],np.where(m.any(0))[0]
            y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1; h,w=y1-y0,x1-x0
    a=a[y0:y1,x0:x1]; z=1480/max(h,w)
    a=cv2.resize(a,(max(1,round(w*z)),max(1,round(h*z))),interpolation=cv2.INTER_AREA if z<1 else cv2.INTER_CUBIC)
    return cv2.copyMakeBorder(a,60,60,60,60,cv2.BORDER_CONSTANT,value=(255,255,255))
def comps(lab,n):
    out=np.zeros(lab.shape,np.int32); k=0; info=[None]
    for c in range(n):
        m=(lab==c).astype(np.uint8)
        nn,cc,st,_=cv2.connectedComponentsWithStats(m,connectivity=4,ltype=cv2.CV_32S)
        if nn<2: continue
        out+=np.where(cc>0,cc+k,0).astype(np.int32)
        info+= [(c,int(st[i,4])) for i in range(1,nn)]; k+=nn-1
    return out,info
def seg(a,K=16,minr=8.5,merge=13,painting=False):
    H,W=a.shape[:2]
    f=cv2.medianBlur(a,5); f=cv2.bilateralFilter(f,7,28,5)
    L=cv2.cvtColor(f.astype(np.float32)/255,cv2.COLOR_BGR2Lab)
    rng=np.random.default_rng(1); P=L.reshape(-1,3); s=P[rng.integers(0,len(P),90000)]
    nw=s[s[:,0]<97]; s=nw if len(nw)>3000 else s
    cv2.setRNGSeed(3)
    _,lb,cen=cv2.kmeans(s[:40000],K,None,(3,30,.4),2,cv2.KMEANS_PP_CENTERS)
    cnt=np.bincount(lb.ravel(),minlength=K).astype(float)
    cen=[c for c in cen]; cnt=list(cnt)
    while len(cen)>3:
        A=np.array(cen); D=np.linalg.norm((A[:,None]-A[None])*[.8,1,1],axis=2)+np.eye(len(A))*1e9
        i,j=np.unravel_index(D.argmin(),D.shape)
        if D[i,j]>merge: break
        t=cnt[i]+cnt[j]; cen[i]=(cen[i]*cnt[i]+cen[j]*cnt[j])/max(t,1); cnt[i]=t; cen.pop(j); cnt.pop(j)
    cen=[np.array([400 if painting else 100,0,0],np.float32)]+[c for c in cen if painting or np.linalg.norm(c-[100,0,0])>6]
    n=len(cen); best=np.full((H,W),1e9,np.float32); lab=np.zeros((H,W),np.uint8)
    for i,c in enumerate(cen):
        d=((L-np.float32(c))**2).sum(2); q=d<best; best[q]=d[q]; lab[q]=i
    lab=cv2.medianBlur(lab,5)
    # 細い黒線 = 線画
    dark=np.isin(lab,[i for i,c in enumerate(cen) if c[0]<30 and np.hypot(c[1],c[2])<32]).astype(np.uint8)
    core=cv2.morphologyEx(dark,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27)))
    # 黒は線画として最初から見せる。黒がほとんどを占める絵だけ、広い黒も塗る場所にする
    ink=dark>0
    blk=np.isin(lab,[i for i,c in enumerate(cen) if c[0]<20 and np.hypot(c[1],c[2])<12])
    ink=blk|(ink&(core==0))
    if blk.sum()>.42*max(1,(lab!=0).sum()): ink=ink&(cv2.morphologyEx(dark,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(49,49)))==0)
    if painting: ink[:]=False
    l2=lab.copy(); l2[ink]=n
    cc,info=comps(l2,n)   # inkは0
    m=len(info); dt=cv2.distanceTransform((cv2.morphologyEx(cc.astype(np.float32),cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8))==0).astype(np.uint8),cv2.DIST_L2,5)
    mx=np.zeros(m); np.maximum.at(mx,cc.ravel(),dt.ravel())
    keep=mx>=minr; keep[0]=False
    seed=keep[cc]
    if not seed.any(): return None
    _,li=cv2.distanceTransformWithLabels((~seed).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    mp=np.zeros(li.max()+1,np.int32); mp[li[seed]]=cc[seed]
    reg=mp[li]
    bgid=[i for i in range(1,m) if info[i][0]==0 and keep[i]]
    white=np.isin(reg,bgid)
    fine=(~seed)&(~ink)&white&(lab!=0)
    reg=reg.copy(); reg[ink|fine]=0; inkm=ink|fine
    # 同色で隣り合って一体化した領域を整理
    cl=np.zeros(m,np.int32); 
    for i in range(1,m): cl[i]=info[i][0]
    lab3=np.where(reg>0,cl[reg],n)
    cc,info=comps(lab3,n)
    ar=np.array([0]+[x[1] for x in info[1:]])
    pal={}; regs=[]
    for i in range(1,len(info)):
        c=info[i][0]
        if c==0: continue
        if ar[i]<260: continue
        regs.append((i,c,int(ar[i])))
    # 小さすぎて番号を付けない切れ端は、となりの塗る場所に含める
    ok=np.zeros(len(info),bool); ok[[g[0] for g in regs]]=True
    drop=(ar<260)&(np.array([0]+[x[0] for x in info[1:]])!=0); drop[0]=False
    if drop.any() and ok.any():
        sd=ok[cc]; ds,li=cv2.distanceTransformWithLabels((~sd).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
        mp=np.zeros(li.max()+1,np.int32); mp[li[sd]]=cc[sd]; q=drop[cc]&(ds<40); cc=cc.copy(); cc[q]=mp[li][q]
    return dict(a=a,cc=cc,regs=regs,cen=cen,ink=inkm,white=lab3==0)
def preview(r,size=300):
    a,cc=r['a'],r['cc']; g=cv2.morphologyEx(cc.astype(np.float32),cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8))>0
    o=np.full(a.shape,255,np.uint8); o[cv2.dilate(g.astype(np.uint8),np.ones((3,3)))>0]=150; o[r['ink']]=a[r['ink']]
    def fit(x):
        h,w=x.shape[:2]; z=size/max(h,w); x=cv2.resize(x,(int(w*z),int(h*z)),interpolation=cv2.INTER_AREA)
        c=np.full((size,size,3),255,np.uint8); yy,xx=(size-x.shape[0])//2,(size-x.shape[1])//2; c[yy:yy+x.shape[0],xx:xx+x.shape[1]]=x; return c
    return fit(a),fit(o)
