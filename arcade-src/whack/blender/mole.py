# もぐら: なめらかにつながる形を式で作り、面にする
import numpy as np
from skimage.measure import marching_cubes as mc
L=np.linalg.norm
def grid(lo,hi,h):
    a=[np.arange(l,u+h,h) for l,u in zip(lo,hi)];return np.stack(np.meshgrid(*a,indexing='ij'),-1)
def ell(p,c,r):q=(p-np.array(c));r=np.array(r);k0=L(q/r,axis=-1);k1=L(q/(r*r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def cone(p,a,b,ra,rb):a,b=np.array(a,float),np.array(b,float);d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return L(p-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def su(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def ss(a,b,k):h=np.clip(.5-.5*(a+b)/k,0,1);return a*(1-h)+(-b)*h+k*h*(1-h)
def mesh(f,lo,hi,h):
    g=grid(lo,hi,h);v,fc,_,_=mc(f(g),0,spacing=(h,)*3);return v+np.array(lo),fc[:,::-1]
def fur(p):
    d=cone(p,(0,.06,-1.1),(0,.05,.30),.50,.49);d=su(d,ell(p,(0,.02,.70),(.45,.44,.43)),.22)
    d=su(d,cone(p,(0,-.20,.66),(0,-.66,.60),.29,.135),.13)
    for s in(-1,1):d=su(d,ell(p,(s*.20,-.30,.58),(.20,.19,.17)),.10);d=su(d,cone(p,(s*.42,-.02,.24),(s*.52,-.36,.16),.17,.135),.12);d=ss(d,ell(p,(s*.205,-.435,.83),(.085,.075,.085)),.05)
    return d
def skin(p):
    d=cone(p,(0,-.60,.60),(0,-.76,.615),.125,.115);d=su(d,ell(p,(0,-.80,.645),(.125,.085,.10)),.05)
    for s in(-1,1):d=ss(d,ell(p,(s*.052,-.885,.655),(.024,.04,.03)),.02)
    for s in(-1,1):
        c=np.array((s*.55,-.47,.15));h=ell(p,c,(.17,.13,.13))
        for i in range(5):
            a=(i-2)*.36+s*.10;t=c+np.array((np.sin(a)*.15,-.075-abs(np.cos(a))*.05,.045-.02*abs(i-2)));e=t+np.array((np.sin(a)*.085,-.11,-.035));h=su(h,cone(p,t,e,.052,.040),.035)
        d=np.minimum(d,h)
    return d
def horn(p):
    d=np.full(p.shape[:-1],9.)
    for s in(-1,1):
        c=np.array((s*.55,-.47,.15))
        for i in range(5):
            a=(i-2)*.36+s*.10;t=c+np.array((np.sin(a)*.15,-.075-abs(np.cos(a))*.05,.045-.02*abs(i-2)));e=t+np.array((np.sin(a)*.085,-.11,-.035));m=e+np.array((np.sin(a)*.05,-.09,-.03));d=np.minimum(d,cone(p,e,m,.036,.024));d=np.minimum(d,cone(p,m,m+np.array((np.sin(a)*.02,-.05,-.05)),.024,.008))
        q=np.abs(p-np.array((s*.042,-.655,.435)))-np.array((.026,.004,.060));d=np.minimum(d,L(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-.014)
    return d
def mouth(p):return ell(p,(0,-.585,.485),(.105,.085,.055))
if __name__=='__main__':
    O={}
    for n,f,lo,hi,h in(('fur',fur,(-.8,-.95,-1.25),(.8,.65,1.25),.034),('skin',skin,(-.95,-1.05,-.1),(.95,-.3,.9),.0145),('horn',horn,(-.95,-1.1,-.2),(.95,-.5,.6),.0085),('mouth',mouth,(-.2,-.75,.38),(.2,-.45,.6),.015)):
        v,t=mesh(f,lo,hi,h);O[n+'_v']=v;O[n+'_f']=t;print(n,len(v))
    np.savez('/tmp/mole.npz',**O)
