# アニメ(Ren'Py のデモの絵, MIT)とミュシャ(パブリックドメイン)を塗り絵データにする。元の線は黒い線画として残す
import sys; sys.path.insert(0,'/home/claude/work')
from seg import *
import glob
from multiprocessing import Pool
cv2.setNumThreads(1)
src=open('/home/claude/work/build.py').read(); i=src.index("def path("); exec(src[i:src.index("def fine(")])
Q='/tmp/rq/x/usr/share/games/renpy/the_question/game/images/'; Y='/tmp/rq/y/usr/share/games/renpy/demo/game/images/'
MU=sorted(glob.glob('/tmp/rp/Alphonse_Mucha/*.jpg'))
AN=[(1,'ノートを抱えた少女',Q+'sylvie green smile.png',Q+'bg uni.jpg',1.0,.55),(2,'並木道でほほえむ',Q+'sylvie blue giggle.png',Q+'bg uni.jpg',1.25,.35),(3,'春の校舎',Q+'sylvie green giggle.png',Q+'bg club.jpg',1.35,.5),(4,'講堂にて',Q+'sylvie blue smile.png',Q+'bg lecturehall.jpg',1.0,.45),
(5,'雨上がりの道',Q+'sylvie green normal.png',Q+'bg meadow.jpg',1.0,.5),(6,'びっくり',Q+'sylvie blue surprised.png',Q+'bg meadow.jpg',1.5,.45),(7,'カーディガンの少女',Y+'eileen vhappy.png',Q+'bg club.jpg',1.1,.35),(8,'放課後の並木道',Y+'eileen happy.png',Q+'bg uni.jpg',1.5,.3),
(9,'めがねの少女',Y+'lucy happy.png',Q+'bg lecturehall.jpg',1.05,.4),(10,'おこった少女',Y+'lucy mad.png',Q+'bg meadow.jpg',1.0,.55),(11,'バンドのライブ',Y+'concert1.png',None,1,.5),(12,'大きな講堂',None,Q+'bg lecturehall.jpg',1,.5),(13,'校舎とヤシの木',None,Q+'bg club.jpg',1,.5),(14,'雲と一本道',None,Q+'bg meadow.jpg',1,.5)]
ML=[(0,'ジスモンダ',.6),(1,'ビスケットの広告',.42),(3,'フラート',.5),(5,'トスカ',.55),(6,'香水ロド',.55),(7,'ロレンザッチオ',.6),(8,'サロン・デ・サン',.4),(9,'クリスマスの表紙',.5),(10,'椿姫',.4),(12,'黄道十二宮',.45),(14,'自転車パーフェクタ',.4),(16,'果実',.5),(17,'絵画',.6),(18,'サロメ',.4),(19,'ダンス',.5),(20,'ウェイヴァリー自転車',.5),(22,'ハムレット',.5),(23,'レスリー・カーター',.5),(24,'スラヴィア',.45),(25,'ボヘミアの歌',.55)]
def anime(j):
    _,_,sp,bg,z,cx=j
    if sp is None or bg is None:
        a=cv2.imread(bg or sp); 
        if a.shape[1]/a.shape[0]>1.5: a=a[:,:int(a.shape[0]*1.5)] if j[0]!=13 else a[:,int(a.shape[1]-a.shape[0]*1.5):]
    else:
        # 背景の前に人物を置いて縦長の一枚にする
        B=cv2.imread(bg); h,w=B.shape[:2]; cw=int(h*.8); x0=int(np.clip(cx*w-cw/2,0,w-cw)); B=cv2.resize(B[:,x0:x0+cw],(1280,1600),interpolation=cv2.INTER_CUBIC)
        S=cv2.imread(sp,cv2.IMREAD_UNCHANGED).astype(np.float32); al=S[...,3]>10; ys=np.where(al.any(1))[0]; xs=np.where(al.any(0))[0]; S=S[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]
        k=1480*z/S.shape[0]; al=cv2.resize(S[...,3:],None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC); C=cv2.resize(S[...,:3]*S[...,3:]/255,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC); al=np.clip(al/255,0,1)[...,None]
        H,W=C.shape[:2]; x=640-W//2; y=100; v0=max(0,x); u0=max(0,-x); ww=min(1280-v0,W-u0); hh=min(1600-y,H)
        B=B.astype(np.float32); r=B[y:y+hh,v0:v0+ww]; r[:]=r*(1-al[:hh,u0:u0+ww])+C[:hh,u0:u0+ww]; a=np.clip(B,0,255).astype(np.uint8)
    z=1600/max(a.shape[:2]); return cv2.resize(a,None,fx=z,fy=z,interpolation=cv2.INTER_AREA if z<1 else cv2.INTER_CUBIC)
def mucha(j):
    a=cv2.imread(MU[j[0]]); h,w=a.shape[:2]; cw=int(h*4/3); x0=int(np.clip(j[2]*w-cw/2,0,w-cw)); return cv2.resize(a[:,x0:x0+cw],(1600,1200),interpolation=cv2.INTER_AREA)
def lines(a,an):
    L=cv2.cvtColor(a.astype(np.float32)/255,cv2.COLOR_BGR2Lab)[...,0]; L=cv2.GaussianBlur(L,(0,0),1.0)
    s=cv2.resize(L,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); m=cv2.resize(cv2.GaussianBlur(s,(0,0),5),(L.shape[1],L.shape[0]))
    K=(((m-L)>(11 if an else 10))&(L<(46 if an else 48))).astype(np.uint8)
    n,lc,st,_=cv2.connectedComponentsWithStats(K,connectivity=8); ok=(st[:,4]>=130)&(np.maximum(st[:,2],st[:,3])>=26); ok[0]=False; K=ok[lc].astype(np.uint8)
    K=cv2.morphologyEx(K,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
    w=1-K; n,lc,st,_=cv2.connectedComponentsWithStats(w,connectivity=4); z=st[:,4]<70; K[z[lc]]=1; return K
def go(j):
    an=len(j)>3; key=('e' if an else 'm')+str(j[0]); a=anime(j) if an else mucha(j); K=lines(a,an); H,W=K.shape
    # 線の下は、となりの色で埋めてから色分けする
    kk=cv2.dilate(K,np.ones((3,3),np.uint8)); _,li=cv2.distanceTransformWithLabels(kk,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); mp=np.zeros((li.max()+1,3),np.uint8); mp[li[kk==0]]=a[kk==0]
    b=np.where(kk[...,None]>0,mp[li],a); s=cv2.resize(b,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); s=cv2.pyrMeanShiftFiltering(s,8,18,maxLevel=1); s=cv2.medianBlur(s,5); b=cv2.resize(s,(W,H),interpolation=cv2.INTER_CUBIC)
    mr=5.5
    while True:
        r=seg(b,48,mr,5.2,painting=True)
        if len(r['regs'])<=900 or mr>26: break
        mr*=1.13
    cc=r['cc']; 
    # 線にほとんど隠れる場所は作らない
    keep=[];n=cc.max()+1; tot=np.bincount(cc.ravel(),minlength=n); vis=np.bincount(cc[K==0],minlength=n); drop=[g for g in r['regs'] if vis[g[0]]<110 or vis[g[0]]<.22*tot[g[0]]]; ds={g[0] for g in drop}
    if ds:
        q=np.isin(cc,list(ds)); _,li=cv2.distanceTransformWithLabels(q.astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); mp=np.zeros(li.max()+1,np.int32); mp[li[~q]]=cc[~q]; cc=np.where(q,mp[li],cc)
    R=[g for g in r['regs'] if g[0] not in ds]; tn=[0]*len(R)
    ar=np.bincount(cc.ravel(),minlength=n); cols=sorted({x[1] for x in R},key=lambda c:-sum(ar[x[0]] for x in R if x[1]==c)); pal=[]
    for c in cols:
        m=np.isin(cc,[x[0] for x in R if x[1]==c])&(K==0); v=np.median(a[m],axis=0); pal.append('%02x%02x%02x'%(int(v[2]),int(v[1]),int(v[0])))
    regs=[]
    for (l,c,_) in R:
        yy=np.where((cc==l).any(1))[0]; y0,y1=yy[0],yy[-1]+1; sub=cc[y0:y1]==l; xx=np.where(sub.any(0))[0]; x0,x1=xx[0],xx[-1]+1
        m=np.pad(sub[:,x0:x1].astype(np.uint8),1); mv=m.copy(); mv[1:-1,1:-1]&=1-K[y0:y1,x0:x1]; d=cv2.distanceTransform(mv,cv2.DIST_L2,5); mx=d.max(); cy,cx=np.argwhere(mv).mean(0); q=np.argwhere(d>=mx*.88); k=q[((q-[cy,cx])**2).sum(1).argmin()]
        p=path(m,x0-1,y0-1,WH=(W,H))
        if p: regs.append([cols.index(c),int(k[1]+x0-1),int(k[0]+y0-1),max(3,int(d[k[0],k[1]])),int(x0),int(y0),int(x1),int(y1),p,0])
    regs.sort(key=lambda g:g[0]); O=sys.argv[1]
    json.dump(dict(w=W,h=H,pal=pal,regs=regs,ink=[['1c1716',path(K,0,0,1.1,(W,H))]]),open(f'{O}/d/{key}.json','w'),separators=(',',':'))
    cv2.imwrite(f'{O}/a/{key}.webp',a,[cv2.IMWRITE_WEBP_QUALITY,82])
    return [key,j[1],'アニメ' if an else 'ミュシャ',len(regs),len(pal),"Ren'Py" if an else 'ミュシャ']
if __name__=='__main__':
    J=AN+ML
    if len(sys.argv)>2: J=[j for j in J if (('e' if len(j)>3 else 'm')+str(j[0])) in sys.argv[2:]]
    with Pool(2) as p: res=p.map(go,J,1)
    json.dump(res,open('meta2.json','w'),ensure_ascii=False); print([(r[0],r[3],r[4]) for r in res])
