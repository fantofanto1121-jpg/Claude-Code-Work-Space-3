import sys; sys.path.insert(0,'/home/claude/work')
from seg import *
from art import art,aseg,rows
from multiprocessing import Pool
cv2.setNumThreads(1)
C={
'どうぶつ':'6 バイソン,14 コウテイペンギン,39 アザラシ,45 リクガメ,33 考えるカエル,36 アカメアマガエル,102 けむりをはく竜,104 首の長い恐竜,106 とげのある恐竜,108 草を食べる恐竜,114 ほえる恐竜,123 ラクダ,124 カンガルー,155 さんぽの子犬,162 ゾウ,167 ロバ,169 ヤギ,182 ヒツジ,187 オオカミ,192 ヒグマ,193 ほえるクマ,198 冬眠するクマ,212 歩くトラ,215 ねそべるライオン,217 トラの顔,220 走るトラ,226 まどろむネコ,228 しっぽの長いネコ,229 シャムネコ,232 ならんだネコ,237 ブルドッグ,239 子犬,9 ロブスター',
'鳥と虫':'250 黄色い小鳥,264 フラミンゴ,265 水辺のカモメ,266 おんどり,267 フクロウ,268 カモメ,277 ツノメドリ,284 七面鳥,276 おどろく七面鳥,1364 ガチョウ,1366 ハト,1452 休むカモ,52 ミツバチ,49 おどるミツバチ,56 アゲハチョウ,57 むらさきのチョウ,66 タテハチョウ,68 オレンジのチョウ,77 テントウムシ,64 青い頭のテントウムシ,75 バッタ,84 カマキリ,272 花とチョウ',
'海と川':'1454 金魚,299 口の大きな魚,300 しまもようの魚,309 川の魚,312 海の中,315 黄色い魚,314 タツノオトシゴ,899 海とヨット,1342 灯台',
'花と自然':'756 サボテン,761 もみじ,763 秋の木,764 秋の景色,765 黄色い花たば,774 きのこ,779 水辺のガマ,781 桜,785 青空のひまわり,810 花びん,829 ゼラニウム,833 色とりどりの花,835 バラ,838 オレンジの花,1423 苗を植える,1713 地球,1527 木星,1433 丘の木',
'食べもの':'445 サンドイッチ,404 フライドポテト,412 オレンジジュース,420 ホットドッグの昼食,421 スパゲッティ,425 パイとコーヒー,426 ハンバーガーセット,433 ピザ,436 きのこのピザ,456 スイカ,458 りんご,474 バナナ,408 マスカット,492 プラム,526 桃,537 いちご,573 レモネード,594 ティーポット,592 コーヒーカップ,608 にんにく,615 とうもろこし,618 ラディッシュ,649 チョコレートケーキ,650 三段のケーキ,660 うずまきキャンディ,669 四段アイス,685 花火のケーキ,686 バースデーケーキ,687 ワッフル,688 アイスクリーム,702 アイスバー,715 いちごのケーキ,723 ハンバーガー,726 チーズバーガー,732 サブサンド,745 ホットドッグ,739 たき火で焼く魚,1507 クラブサンド',
'たてもの':'319 赤い屋根の城,327 丘の家,325 消防署,324 工場,343 緑の家,345 山小屋,346 街のアパート,348 三角のテント,349 丸太小屋,353 青い屋根の家,354 木組みの家,355 和風の家,356 南の島の家,357 かやぶきの家,360 雪の石小屋,363 クリーム色の家,372 きのこの家,374 水晶の城,340 ゆがんだ家,341 庭のある家,342 林の中の家,1880 キャンプの夜,1744 秋の学校',
'のりもの':'1130 気球,1124 バイク,1360 トラクター,1361 クルーザー,1362 マウンテンバイク,1322 ロードバイク,1331 赤い車,1146 ダンプカー,1370 フォークリフト,1302 ヨットあそび,1316 ジェット機,1091 赤いバス,1902 消防車,1390 ミキサー車,877 夏のドライブ,1404 ブルドーザー,876 赤いワゴン',
'くらしと行事':'803 クリスマスツリー,919 かざりつきツリー,896 月夜のちょうちん,902 雪だるま,914 ベルとひいらぎ,940 風船,976 たき火,988 プレゼント,1413 花のかざり,442 かぼちゃのランプ,844 つみき,850 ビーチボール,874 テディベア,862 アヒルの親子,1019 ドラムセット,1021 ジュークボックス,1026 蓄音機,1030 ギター,1072 木琴,1004 太鼓,2140 ステンドグラスのランプ,2081 ニット帽,1551 羽根つきの帽子,1558 ソンブレロ,2134 毛糸玉,1733 絵の具のパレット,2102 砂時計,1772 本の山,1782 リュックサック,974 王冠,1776 ビリヤード,1883 道化師,1884 王さま,1885 女王さま,1495 かかし,1617 タイルもよう,1868 青いひとみ'}
A=[2,7,9,17,28,35,39,45,52,55,63,72,75,85,102,106,113,121,130,137,142,143,152,153,161,166,171,185,189,196,210,226,229,234,250,256,264,267,272,292,296]
fs=open('list.txt').read().split('\n')
JOB=[('c',int(x.split(' ')[0]),x.split(' ')[1],c) for c,s in C.items() for x in s.split(',')]+[('a',i,rows[i][1],'名画') for i in A]
O='/home/claude/work/site'
def path(m,x0,y0,sg=2.6,WH=(0,0)):
    # 輪郭をなめらかにしてから書き出す
    m=np.pad(m,1); cs,_=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); s=''
    for c in cs:
        p=c[:,0].astype(np.float32)
        if len(p)<8: continue
        g=min(sg,len(p)/14); k=int(g*3)+1; w=np.exp(-np.arange(-k,k+1)**2/(2*g*g)); w/=w.sum()
        e=np.array([p[0,0],p[0,1]]); q=np.stack([np.convolve(np.concatenate([p[-k:,a],p[:,a],p[:k,a]]) if len(p)>=k else np.pad(p[:,a],k,mode='wrap'),w,'valid') for a in(0,1)],1)
        # 絵のふちの直線は丸めない
        A=p+[x0-1,y0-1]; ed=(A[:,0]<=0)|(A[:,1]<=0)|(A[:,0]>=WH[0]-1)|(A[:,1]>=WH[1]-1); q=np.where(ed[:,None],p,q)
        q=cv2.approxPolyDP(q.astype(np.float32)[:,None],.4,True)[:,0]+[x0-1,y0-1]
        if len(q)<3: continue
        z=np.round(q*10).astype(int); f=lambda v:('%g'%(v/10))
        s+=f'M{f(z[0][0])} {f(z[0][1])}l'+' '.join(f(a)+' '+f(b) for a,b in np.diff(z,axis=0)).replace(' -','-')+'z'
    return s
def tints(cc,regs):
    # となり合う場所どうしが違う濃さになるように割りふる
    idx={r[0]:i for i,r in enumerate(regs)}; nb=[set() for _ in regs]
    for d in(3,7):
        for A,B in((cc[:,:-d],cc[:,d:]),(cc[:-d],cc[d:])):
            u=np.unique(np.stack([A[A!=B],B[A!=B]],1),axis=0) if (A!=B).any() else []
            for a,b in u:
                if a in idx and b in idx: nb[idx[a]].add(idx[b]); nb[idx[b]].add(idx[a])
    t=[-1]*len(regs)
    for i in sorted(range(len(regs)),key=lambda i:-len(nb[i])):
        us=[t[n] for n in nb[i] if t[n]>=0]; t[i]=max(range(5),key=lambda v:(-us.count(v),min([abs(v-u) for u in us] or [0]),-abs(v-1)))
    return t
def fine(a):
    # 陰影や模様まで拾う。場所が多くなりすぎる絵だけ少し粗くする
    mr,mg=5.5,5.5
    while True:
        r=seg(a,K=36,minr=mr,merge=mg)
        if r is None or len(r['regs'])<=380 or mr>14: return r
        mr*=1.2; mg*=1.12
def go(j):
    kind,i,name,cat=j; key=f'{kind}{i}'.replace('a','b')
    if kind=='c': r=seg(load(fs[i]),minr=7,merge=9) if i==844 else fine(load(fs[i]))
    else:
        mr=4.5
        while True:
            r=aseg(art(i),mr)
            if len(r['regs'])<=800 or mr>26: break
            mr*=1.13
    a,cc=r['a'],r['cc']; H,W=cc.shape
    redo=0
    if kind=='c':
        # 太い輪郭の一部が塗る場所になって線がとぎれるのを防ぐ
        keep=[]; ik=r['ink'].astype(np.uint8)
        for g_ in r['regs']:
            c=r['cen'][g_[1]]; q=(cc==g_[0])
            if c[0]<32 and np.hypot(c[1],c[2])<34:
                m=np.pad(q.astype(np.uint8),1); mx=cv2.distanceTransform(m,cv2.DIST_L2,5).max()
                e=(cv2.dilate(m,np.ones((5,5),np.uint8))[1:-1,1:-1]>0)&~q; t=ik[e].mean() if e.any() else 0
                if mx<25 and t>.12: r['ink'][q]=True; r['ink'][:]=r['ink']; cc[q]=0; redo+=1; continue
            keep.append(g_)
        if len(keep)<5: keep=r['regs']; r=fine(load(fs[i])); a,cc=r['a'],r['cc']; keep=r['regs']; redo=0
        r['regs']=keep
    cols=sorted({x[1] for x in r['regs']},key=lambda c:-sum(x[2] for x in r['regs'] if x[1]==c))
    pal=[]
    for c in cols:
        m=np.isin(cc,[x[0] for x in r['regs'] if x[1]==c]); v=np.median(a[m],axis=0); pal.append('%02x%02x%02x'%(int(v[2]),int(v[1]),int(v[0])))
    st=cv2.connectedComponentsWithStats
    regs=[]; tn=tints(cc,r['regs'])
    ys,xs=np.indices(cc.shape,dtype=np.int32)
    for (l,c,ar),tt in zip(r['regs'],tn):
        yy=np.where((cc==l).any(1))[0]; y0,y1=yy[0],yy[-1]+1; sub=cc[y0:y1]==l; xx=np.where(sub.any(0))[0]; x0,x1=xx[0],xx[-1]+1
        m=np.pad(sub[:,x0:x1].astype(np.uint8),1); d=cv2.distanceTransform(m,cv2.DIST_L2,5)
        # 数字は広くて中央に近い場所へ
        mx=d.max(); cy,cx=np.argwhere(m).mean(0); q=np.argwhere(d>=mx*.88); k=q[((q-[cy,cx])**2).sum(1).argmin()]
        regs.append([cols.index(c),int(k[1]+x0-1),int(k[0]+y0-1),int(d[k[0],k[1]]),int(x0),int(y0),int(x1),int(y1),path(m,x0-1,y0-1,WH=(W,H)),tt])
    regs.sort(key=lambda g:g[0])
    # 最初から見せるのは黒い線だけ。ほかの色は小さくても番号を付けて塗る場所にする
    ink=[]; I=r['ink']
    if I.any():
        g=cv2.cvtColor(a.astype(np.float32)/255,cv2.COLOR_BGR2Lab); f=cv2.GaussianBlur(g,(0,0),1.2); ch=np.hypot(f[...,1],f[...,2])
        dk=I&((f[...,0]<22)|((f[...,0]<42)&(ch<46)))
        # 細い濃い色は輪郭なので黒にそろえる。広い面だけ塗る場所にする
        dk&=cv2.morphologyEx((dk&(f[...,0]>=12)&(ch>=16)).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(53,53)))==0; K=dk.astype(np.uint8); C_=(I&~dk).astype(np.uint8)
        # 黒のふちのにじみは黒に含める
        op=cv2.morphologyEx(C_,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))); op=cv2.dilate(op,np.ones((3,3),np.uint8))&C_
        nk=cv2.dilate(K,np.ones((9,9),np.uint8)); K|=(C_&(op==0)&nk); C_&=1-K
        tm=np.full(cc.shape,-1,np.int8)
        for (l,_,_),tt in zip(r['regs'],tn): tm[cc==l]=tt
        P=[cv2.cvtColor(np.float32([[[int(h[4:6],16),int(h[2:4],16),int(h[:2],16)]]])/255,cv2.COLOR_BGR2Lab)[0,0] for h in pal]
        n,lc,st_,_=cv2.connectedComponentsWithStats(C_,connectivity=4)
        for k in range(1,n):
            x,y,w,h,ar=st_[k]; q=lc[y:y+h,x:x+w]==k; m=np.pad(q.astype(np.uint8),1); d=cv2.distanceTransform(m,cv2.DIST_L2,5); mx=d.max()
            Y0,X0=max(0,y-5),max(0,x-5); sl=(slice(Y0,y+h+5),slice(X0,x+w+5)); ring=(cv2.dilate((lc[sl]==k).astype(np.uint8),np.ones((9,9),np.uint8))>0)&(lc[sl]!=k)
            if not((mx>=4 and ar>=130) or ar>=420):
                if K[sl][ring].mean()>.25: K[y:y+h,x:x+w][q]=1
                continue
            v=np.median(a[y:y+h,x:x+w][q],axis=0); L=cv2.cvtColor(np.float32([[v]])/255,cv2.COLOR_BGR2Lab)[0,0]
            if L[0]>95 and np.hypot(L[1],L[2])<6: continue
            D=[np.linalg.norm(L-p) for p in P]; c=int(np.argmin(D))
            if D[c]>20: c=len(pal); pal.append('%02x%02x%02x'%(int(v[2]),int(v[1]),int(v[0]))); P.append(L)
            us=set(tm[sl][ring].tolist())-{-1}; tt=max(range(5),key=lambda t:(min([abs(t-u) for u in us] or [0]),t)); tm[y:y+h,x:x+w][q]=tt
            cy,cx=np.unravel_index(d.argmax(),d.shape)
            regs.append([c,int(cx+x-1),int(cy+y-1),max(3,int(mx)),int(x),int(y),int(x+w),int(y+h),path(m,x-1,y-1,1.6,(W,H)),tt])
        regs=[g_ for g_ in regs if g_[8]]
        if K.any(): ink=[['141414',path(K,0,0,1.8,(W,H))]]
    json.dump(dict(w=W,h=H,pal=pal,regs=regs,ink=ink),open(f'{O}/d/{key}.json','w'),separators=(',',':'))
    # 一覧用: 左=白抜き 右=完成
    T=360
    e=cv2.morphologyEx(cc.astype(np.float32),cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8))>0
    o=np.full(a.shape,255,np.uint8); o[cv2.dilate(e.astype(np.uint8),np.ones((7,7)))>0]=(128,112,100); o[r['ink']]=a[r['ink']]
    t=np.full((T,2*T,3),255,np.uint8)
    for n,x in enumerate((o,a)):
        z=(T-(24 if kind=='c' else 0))/max(H,W); x=cv2.resize(x,(round(W*z),round(H*z)),interpolation=cv2.INTER_AREA); y,xx=(T-x.shape[0])//2,(T-x.shape[1])//2; t[y:y+x.shape[0],n*T+xx:n*T+xx+x.shape[1]]=x
    cv2.imwrite(f'{O}/t/{key}.webp',t,[cv2.IMWRITE_WEBP_QUALITY,78])
    by='' if kind=='c' else rows[i][2]
    return [key,name,cat,len(regs),len(pal),by]+([1] if redo else [])
if __name__=='__main__':
    for d in 'dt': os.makedirs(f'{O}/{d}',exist_ok=True)
    if len(sys.argv)>1: JOB=[j for j in JOB if j[0]==sys.argv[1]]; old=[r for r in json.load(open('meta.json')) if (r[0][0]=='c')!=(sys.argv[1]=='c')]
    with Pool(2) as p: res=p.map(go,JOB,2)
    print(len(res),min(r[3] for r in res),max(r[3] for r in res)); print([r[:5] for r in res if r[3]<12 or r[4]<4 or r[3]>200])
    if len(sys.argv)>1: res=(res+old if sys.argv[1]=='c' else old+res)
    json.dump(res,open('meta.json','w'),ensure_ascii=False)
