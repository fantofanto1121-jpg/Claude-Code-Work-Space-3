import json,sys,os,bisect;sys.path.insert(0,'/home/claude/rhythm/b')
from cut import notes
# 曲: 速さの倍率、始めと終わりの小節
S=dict(prelude=(1.35,0,35),elise=(1.12,0,105),enter=(1.25,0,84),turca1=(2.0,0,88),king=(1.12,17,88),minute=(.86,0,140),maple=(.95,0,80),pathet=(1.0,0,78),toccata=(1.35,0,30),revo=(1.08,0,84))
MEL=dict(revo=(1,2),toccata=(1,2))
O='/home/claude/rhythm/pub/song/'
def weight(r,tb,bar,num):
    p=r%bar;b=bar/num
    return 4 if p==0 else 3 if num%2==0 and abs(p-bar/2)<2 else 2.4 if p%tb==0 or p%round(b)==0 else 1.6 if p%(tb//2)==0 else .9 if p%(tb//4)==0 else .4
for k,(sp,b0,b1) in S.items():
    raw,sec,tb,ts=notes(f'/home/claude/rhythm/mid/{k}.mid');bar=tb*4*ts[0]//ts[1];a,z=b0*bar,b1*bar;raw=[r for r in raw if a<=r[0]<z];t0=sec(a);T=lambda x:(sec(x)-t0)/sp
    N=[];M={}
    for s,d,p,v,tr in raw:
        t=T(s);e=T(s+d);N.append([round(t*1000),max(60,round((e-t)*1000)),p,v]);
        if tr in MEL.get(k,(1,)):M.setdefault(s,[]).append((len(N)-1,p,e-t))
    # 終わりの音は長く響かせる
    last=max(n[0] for n in N)
    for n in N:
        if n[0]>=last-60:n[1]=max(n[1],2200)
    on=sorted(M);E=[]
    for i,s in enumerate(on):
        L=M[s];top=max(L,key=lambda x:x[1]);pv=max(M[on[i-1]],key=lambda x:x[1])[1] if i else top[1];nx=T(on[i+1]) if i+1<len(on) else T(s)+3
        E.append(dict(t=T(s),w=weight(s,tb,bar,ts[0])+min(1.2,top[2]*1.2)+min(.8,abs(top[1]-pv)*.09)+min(.6,(len(L)-1)*.25),p=top[1],d=max(x[2] for x in L),ix=[x[0] for x in L],nx=nx))
    C=[]
    for lv,(gap,hold,dbl) in enumerate(((.46,.62,0),(.25,.50,.10),(dict(revo=.17,minute=.142).get(k,.118),.42,.22))):
        sel=[];ord_=sorted(range(len(E)),key=lambda i:-E[i]['w']+E[i]['t']*1e-4)
        ts_=[]
        for i in ord_:
            t=E[i]['t'];j=bisect.bisect(ts_,t)
            if(j and t-ts_[j-1]<gap-.004)or(j<len(ts_) and ts_[j]-t<gap-.004):continue
            ts_.insert(j,t);sel.append(i)
        sel.sort();out=[];lane=1;pp=None;run=0;lastlane=-1;held=(0,-1)
        P=[E[i]['p'] for i in sel];nd=0
        for q,i in enumerate(sel):
            e=E[i];w=sorted(set(P[max(0,q-7):q+8]));rk=w.index(e['p'])/max(1,len(w)-1) if len(w)>1 else .4;tgt=min(3,int(rk*3.999))
            if pp is not None:
                if e['p']==pp:l=lane if run<2 else (lane+1)%4
                else:
                    s=1 if e['p']>pp else -1;l=tgt
                    if (l-lane)*s<=0:l=lane+s
                    if l<0 or l>3:l=lane-s if 0<=lane-s<=3 else lane+s*-1
            else:l=tgt
            l=max(0,min(3,l))
            if l==lane and pp is not None and e['p']!=pp:l=(l+1)%4 if l<3 else l-1
            run=run+1 if l==lane else 0;nxt=E[sel[q+1]]['t'] if q+1<len(sel) else e['t']+3
            h=0
            if e['d']>=hold and nxt-e['t']>=hold*.9:h=min(e['d'],nxt-e['t']-.12,2.6)
            out.append([round(e['t']*1000),l,round(h*1000),e['ix']]);lane=l;pp=e['p']
            # 和音は同時押し
            if dbl and len(e['ix'])>=(3 if lv==2 else 3) and e['w']>=(4 if lv==1 else 3.4) and nxt-e['t']>gap*1.3 and (not out or q>3) and nd<=q*dbl:
                nd+=1;out.append([round(e['t']*1000),(l+2)%4,round(h*1000),[]])
        C.append(out)
    ln=max(n[0]+n[1] for n in N);B=[];bt=tb*4//ts[1]*(1 if ts[1]!=2 else 1);nb=ts[0]
    if k=='minute':bt=bar//3;nb=3
    for b in range(b0,b1+1):
        for q in range(nb):
            x=b*bar+q*bt
            if x<z+bar*.5:B.append([round(T(x)*1000),q])
    json.dump(dict(len=ln,n=N,c=C,b=B,m=nb),open(O+k+'.json','w'),separators=(',',':'))
    print(k,round(ln/1000),'s 音',len(N),'譜面',[len(c) for c in C],'毎秒',[round(len(c)/(ln/1000),1) for c in C],'長押し',[sum(1 for x in c if x[2]) for c in C],'lane',[sum(1 for x in C[2] if x[1]==i) for i in range(4)],os.path.getsize(O+k+'.json')//1024,'KB')
