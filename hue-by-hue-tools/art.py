import sys; sys.path.insert(0,'/home/claude/work')
from seg import *
from multiprocessing import Pool
cv2.setNumThreads(1)
rows=[l.split('\t') for l in open('/home/claude/prev/piece-by-piece/SOURCES.txt').read().split('\n')[1:]]
IDX=[i for i,r in enumerate(rows) if r[0].startswith('r')]
raw=open('/home/claude/prev/piece-by-piece/pics.js').read(); P=json.loads(raw[raw.index('=[')+1:raw.rindex(']')+1].replace(',\n]','\n]'))
def art(i):
    im=cv2.imread(f'/home/claude/prev/piece-by-piece/p{i>>2}.webp'); k=i&3; w,h=P[i][3],P[i][4]
    a=im[(k>>1)*1440:(k>>1)*1440+h,(k&1)*1440:(k&1)*1440+w]
    z=1600/max(a.shape[:2]); return cv2.resize(a,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC)
def aseg(a,minr=14):
    # 筆あとをならしてから分ける
    s=cv2.resize(a,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
    s=cv2.pyrMeanShiftFiltering(s,14,26,maxLevel=1); s=cv2.medianBlur(s,11)
    b=cv2.resize(s,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC)
    r=seg(b,24,minr,9,painting=True); r['a']=a; return r
def go(i):
    mr=13
    while True:
        r=aseg(art(i),mr)
        if len(r['regs'])<=330 or mr>26: break
        mr*=1.2
    x,y=preview(r,230); cv2.imwrite(f'pa/{i}.jpg',np.hstack([x,y])); return i,len(r['regs']),len({x[1] for x in r['regs']})
if __name__=='__main__':
    os.makedirs('pa',exist_ok=True)
    with Pool(2) as p: res=p.map(go,IDX,1)
    json.dump(res,open('resa.json','w')); print(res)
    C=5;R=12;c=np.full((R*175,C*340,3),255,np.uint8)
    for k,(i,n,cc) in enumerate(res):
        y,x=divmod(k,C); c[y*175+13:y*175+173,x*340:x*340+320]=cv2.resize(cv2.imread(f'pa/{i}.jpg'),(320,160),interpolation=cv2.INTER_AREA)
        cv2.putText(c,f'{i}:{n}/{cc}',(x*340+2,y*175+11),0,.42,(0,0,220),1,cv2.LINE_AA)
    cv2.imwrite('csa.jpg',c,[1,82])
