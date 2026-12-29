# 大きさのちがうタイルを、すき間なく並べる(深さ優先で敷きつめる)
import random,sys
sys.setrecursionlimit(5000)
def pack(cols,rows,sizes,fixed=(),seed=1):
    """sizes: [(id,幅,高さ)] 前にあるほど上に置く。fixed: [(id,x,y,幅,高さ)]"""
    assert cols*rows==sum(w*h for _,w,h in sizes)+sum(f[3]*f[4] for f in fixed),(cols*rows,sum(w*h for _,w,h in sizes)+sum(f[3]*f[4] for f in fixed))
    base=[[0]*cols for _ in range(rows)]
    for _,x,y,w,h in fixed:
        for j in range(h):
            for i in range(w):base[y+j][x+i]=1
    cnt={}
    for _,w,h in sizes:cnt[(w,h)]=cnt.get((w,h),0)+1
    for s in range(seed,seed+400):
        R=random.Random(s);g=[r[:] for r in base];c=dict(cnt);out=[];n=[0]
        def go():
            n[0]+=1
            if n[0]>4000:return False
            p=next(((x,y) for y in range(rows) for x in range(cols) if not g[y][x]),None)
            if p is None:return True
            x,y=p;o=[k for k in c if c[k]];o.sort(key=lambda k:-R.random()*(k[0]*k[1])**.6)
            for w,h in o:
                if x+w>cols or y+h>rows or any(g[y+j][x+i] for j in range(h) for i in range(w)):continue
                for j in range(h):
                    for i in range(w):g[y+j][x+i]=1
                c[(w,h)]-=1;out.append((x,y,w,h))
                if go():return True
                out.pop();c[(w,h)]+=1
                for j in range(h):
                    for i in range(w):g[y+j][x+i]=0
            return False
        if go():
            q={k:[i for i,w,h in sizes if (w,h)==k] for k in cnt};r={f[0]:f[1:] for f in fixed}
            for x,y,w,h in sorted(out,key=lambda t:(t[1],t[0])):r[q[(w,h)].pop(0)]=(x,y,w,h)
            return r
    raise SystemExit('並べられない')
def css(sel,r):return ''.join(f'{sel}{i}{{grid-area:{y+1}/{x+1}/span {h}/span {w}}}' for i,(x,y,w,h) in r.items())
