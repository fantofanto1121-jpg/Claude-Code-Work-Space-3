# VCSL (CC0) の録音から、塗る音を作る。どの音もト長調の五音音階にそろえる
import glob,os,re,numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly,butter,sosfiltfilt
from math import gcd
R='/tmp/rp/vcsl/'; O='/home/claude/work/site/s/'; SR=32000
S={'marimba':(R+'Idiophones/Struck Idiophones/Marimba/*_soft_01.wav',.85,5200),'harp':(R+'Chordophones/Composite Chordophones/Concert Harp/*_mf*.wav',1.25,6500),'glock':(R+'Idiophones/Struck Idiophones/Glockenspiel/glock_soft*.wav',1.1,7000)}
def rd(p):
    import subprocess
    b=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar','48000','-'],capture_output=True).stdout; return np.frombuffer(b,np.float32).astype(float)
def f0(x,lo=60,hi=4500):
    e=np.abs(x); i=int(np.argmax(e>.2*e.max())); w=x[i+1200:i+1200+16384]; w=np.pad(w,(0,16384-len(w)))*np.hanning(16384); F=np.abs(np.fft.rfft(w,1<<17)); f=np.fft.rfftfreq(1<<17,1/48000); m=(f>lo)&(f<hi); return f[m][F[m].argmax()]
T=[392.0,440.0,493.88,587.33,659.26,783.99,880.0,987.77]
for k,(g,dur,lp) in S.items():
    src=[(f0(x),x,p) for p in glob.glob(g) for x in [rd(p)]]; src=[s for s in src if 150<s[0]<3000]
    if k=='harp': # 倍音を拾った録音は使わない
        N=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11); nm=lambda p:(lambda m:440*2**((N[m[1]]+12*int(m[2])-57)/12))(re.search(r'_([A-G])(\d)_',p)); src=[s for s in src if abs(np.log2(s[0]/nm(s[2])))<.05]
    print(k,sorted((round(s[0]),os.path.basename(s[2])[:34]) for s in src))
    tg=[t*(2 if k=='glock' else 1) for t in T]
    for n,t in enumerate(tg):
        f,x,p=min(src,key=lambda s:abs(np.log2(s[0]/t))); r=t/f; 
        idx=np.arange(0,len(x)-1,r*48000/SR)
        if r*48000/SR>1: x=sosfiltfilt(butter(6,min(.95,.9/(r*48000/SR)),output='sos'),x)
        y=np.interp(idx,np.arange(len(x)),x); y=sosfiltfilt(butter(2,lp/(SR/2),output='sos'),y); y=sosfiltfilt(butter(2,120/(SR/2),'high',output='sos'),y)
        e=np.abs(y); i=max(0,int(np.argmax(e>.06*e.max()))-20); y=y[i:i+int(dur*SR)]; y=np.pad(y,(0,int(dur*SR)-len(y)))
        L=len(y); y[:16]*=np.linspace(0,1,16); a=int(L*.35); y[a:]*=(.5+.5*np.cos(np.linspace(0,np.pi,L-a)))
        rms=np.sqrt((y[:int(.18*SR)]**2).mean()); y*=.13/rms; y=np.clip(y/max(1,np.abs(y).max()/.89),-1,1)
        wavfile.write(f'{O}{k}{n}.wav',SR,(y*32767).astype(np.int16)); g0=f0(np.interp(np.arange(0,L-1,SR/48000),np.arange(L),y))
        print('  ',n,round(t),'元',os.path.basename(p)[:34],'倍率%.2f'%r,'確認%.0f'%g0,'最大%.2f'%np.abs(y).max())
