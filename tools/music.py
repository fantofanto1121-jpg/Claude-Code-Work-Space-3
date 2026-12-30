# 曲と戦闘の効果音を作る。曲はこのゲーム用の自作(MIDI→FluidR3 GM[MIT]で書き出し)、効果音は合成
# python3 tools/music.py  → toride/snd/*.mp3  (fluidsynth, ffmpeg, numpy, scipy, mido が必要)
import mido,subprocess,tempfile,random,os,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
SF='/usr/share/sounds/sf2/FluidR3_GM.sf2';R=44100;OUT=os.path.join(os.path.dirname(__file__),'..','toride','snd')
random.seed(7);rng=np.random.default_rng(7)
def render(bpm,inst,notes):
    """inst: {ch:(音色,音量,定位)}  notes: (拍,長さ,ch,音,強さ)"""
    m=mido.MidiFile(ticks_per_beat=480);tr=mido.MidiTrack();m.tracks.append(tr);ev=[]
    tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(bpm)))
    for c,(p,v,pan) in inst.items():
        if c!=9:tr.append(mido.Message('program_change',channel=c,program=p))
        tr.append(mido.Message('control_change',channel=c,control=7,value=v));tr.append(mido.Message('control_change',channel=c,control=10,value=pan))
    for t,d,c,n,v in notes:
        j=0 if t==0 else random.uniform(-.008,.008)
        ev+=[(int(max(0,t+j)*480),1,c,n,max(1,min(127,int(v+random.uniform(-5,5))))),(int((t+d)*480)-2,0,c,n,0)]
    now=0
    for t,on,c,n,v in sorted(ev):tr.append(mido.Message('note_on' if on else 'note_off',channel=c,note=n,velocity=v,time=t-now));now=t
    with tempfile.TemporaryDirectory() as d:
        m.save(d+'/a.mid');subprocess.run(['fluidsynth','-ni','-g','0.6','-r',str(R),'-F',d+'/a.wav',SF,d+'/a.mid'],check=True,capture_output=True)
        return wavfile.read(d+'/a.wav')[1].astype(float)/32768
def save(name,x,peak=.89,kbps='96k'):
    x=x/max(1e-9,np.abs(x).max())*peak
    with tempfile.TemporaryDirectory() as d:
        wavfile.write(d+'/a.wav',R,(x*32767).astype(np.int16))
        subprocess.run(['ffmpeg','-y','-v','error','-i',d+'/a.wav','-b:a',kbps,f'{OUT}/{name}.mp3'],check=True)
def loop(name,bpm,beats,inst,notes,drive):
    n=int(round(beats*60/bpm*R));x=render(bpm,inst,notes)
    y=x[:n].copy();tail=x[n:n*2];y[:len(tail)]+=tail            # 残響を頭に重ねてつなぎ目を消す
    y=np.tanh(y/np.abs(y).max()*drive)/np.tanh(drive)           # 音圧をそろえる
    m=R//2;save(name,np.concatenate([y[-m:],y,y[:m]]))           # 前後0.5秒の余白つき
    print(name,round(n/R,3))

# ---- 戦闘の曲: ニ短調 150、太鼓と低弦の刻みに金管の主題
CH={'Dm':(38,[50,57,62,65]),'Bb':(34,[46,53,58,62]),'C':(36,[48,55,60,64]),'A':(33,[45,52,57,61]),'Gm':(31,[43,50,55,58]),'F':(29,[41,48,53,57])}
prog=['Dm','Dm','Bb','C','Dm','Dm','Gm','A','Bb','C','Dm','Dm','Gm','Bb','A','A']
I={0:(48,112,50),1:(61,108,72),2:(60,100,40),3:(43,115,70),4:(47,110,64),5:(116,120,58),6:(52,84,64),9:(0,118,64)}
N=[]
for b,name in enumerate(prog):
    t=b*4;root,tri=CH[name]
    for i,(a,v) in enumerate(zip([0,0,1,0,0,2,0,1],[110,72,88,72,104,90,72,88])):   # 低弦の刻み
        p=root+12+[0,7,12][a];N.append((t+i*.5,.3,0,p,v));N.append((t+i*.5,.3,3,p-12,v-8))
    for i in (0,1.5,2,3,3.5):N.append((t+i,.3,5,root+12,112 if i in(0,2) else 84))     # 大太鼓
    for i,v in((0,120),(.75,70),(1.5,100),(2,115),(2.75,70),(3,96),(3.5,104)):N.append((t+i,.2,9,41,v));N.append((t+i,.2,9,36,v-10))
    for i in (1,3):N.append((t+i,.2,9,38,92))
    if b%4==0:N.append((t,1.5,9,49,100));N.append((t,1,4,root+12,120))
    if b%8==7:
        for i in range(16):N.append((t+2+i*.125,.12,9,[45,43,41,38][i//4],70+i*3))
        for i in range(8):N.append((t+2+i*.25,.25,4,root+12,70+i*7))
    for i in (0,2.5):
        for p in tri[1:]:N.append((t+i,.45,2,p,92))                                    # ホルンの合いの手
    if b>=8:
        for p in tri[1:]:N.append((t,3.9,6,p+12,70))                                    # 後半は合唱
mel=[[(0,1.5,62),(1.5,.5,65),(2,2,69)],[(0,1,67),(1,.5,65),(1.5,.5,64),(2,2,62)],[(0,1.5,65),(1.5,.5,70),(2,2,74)],[(0,1,72),(1,1,67),(2,2,76)],
     [(0,1.5,74),(1.5,.5,72),(2,1,69),(3,1,65)],[(0,.5,67),(.5,.5,69),(1,3,62)],[(0,1,70),(1,1,69),(2,1,67),(3,1,70)],[(0,2,69),(2,1,73),(3,1,76)],
     [(0,.75,77),(.75,.25,77),(1,1,74),(2,2,70)],[(0,.75,76),(.75,.25,76),(1,1,72),(2,2,67)],[(0,1,74),(1,1,77),(2,2,81)],[(0,.5,79),(.5,.5,77),(1,3,74)],
     [(0,1.5,70),(1.5,.5,74),(2,2,79)],[(0,1,77),(1,1,74),(2,2,70)],[(0,1,73),(1,1,76),(2,2,81)],[(0,3,69),(3,.5,73),(3.5,.5,76)]]
for b,bar in enumerate(mel):
    for s,d,p in bar:N.append((b*4+s,d*.94,1,p-12 if b<8 else p-5 if p>79 else p,108));N.append((b*4+s,d*.94,2,p-12,90))
loop('battle',150,64,I,N,2.2)

# ---- 準備の曲: ニ短調→ヘ長調 100、竪琴と笛のゆったりした行進
prog=['Dm','C','Bb','F','Gm','Dm','Bb','C','F','C','Dm','Bb','F','Gm','A','A']
I={0:(46,100,46),1:(73,92,70),2:(48,62,64),3:(45,105,58),4:(60,80,44),9:(0,70,64)}
N=[]
for b,name in enumerate(prog):
    t=b*4;root,tri=CH[name]
    for i,k in enumerate([0,1,2,3,2,1,2,1]):N.append((t+i*.5,.6,0,tri[k]+12,74 if i%4==0 else 56))
    for p in tri[1:]:N.append((t,3.9,2,p,58))
    N+=[(t,.5,3,root+12,100),(t+2,.5,3,root+19,86),(t,.2,9,41,72),(t+2,.2,9,41,54),(t+1,.1,9,54,36),(t+3,.1,9,54,42)]
    if b>=8:N.append((t,3.8,4,tri[1],62))
mel=[[(0,1,69),(1,1,74),(2,2,77)],[(0,1.5,76),(1.5,.5,74),(2,2,72)],[(0,1,74),(1,1,70),(2,2,65)],[(0,3,69)],
     [(0,1,70),(1,1,74),(2,2,79)],[(0,1.5,77),(1.5,.5,76),(2,2,74)],[(0,1,70),(1,1,74),(2,1,77),(3,1,74)],[(0,3,76)],
     [(0,1,81),(1,1,77),(2,2,72)],[(0,1.5,79),(1.5,.5,76),(2,2,72)],[(0,1,77),(1,1,74),(2,2,69)],[(0,1,70),(1,1,74),(2,2,77)],
     [(0,1,72),(1,1,77),(2,2,81)],[(0,1.5,79),(1.5,.5,77),(2,2,74)],[(0,2,76),(2,2,73)],[(0,3,69)]]
for b,bar in enumerate(mel):
    for s,d,p in bar:N.append((b*4+s,d*.96,1,p,84))
loop('march',100,64,I,N,1.3)

# ---- 合図(角笛・勝利・敗北)
def jingle(name,bpm,inst,notes,sec):
    x=render(bpm,inst,notes)[:int(sec*R)];f=R//4;x[-f:]*=np.linspace(1,0,f)[:,None];save(name,x)
jingle('horn',120,{0:(60,127,60),1:(61,100,68),4:(47,120,64),9:(0,120,64)},
  [(0,.5,0,50,110),(.5,2,0,57,120),(0,.5,1,62,90),(.5,2,1,69,104),(.5,.4,4,38,120),(.5,.4,9,36,120),(.5,1.5,9,49,96)]+[(i*.12,.1,4,38,50+i*14) for i in range(4)],2.0)
jingle('fanfare',130,{0:(56,120,54),1:(61,110,74),4:(47,110,64),9:(0,110,64)},
  [(a,d,0,p,112) for a,d,p in[(0,.3,74),(.33,.3,74),(.66,.3,74),(1,.9,78),(2,.45,76),(2.5,2,81)]]+[(a,d,1,p,96) for a,d,p in[(1,.9,69),(2,.45,67),(2.5,2,74),(2.5,2,78)]]+[(1,.4,4,38,110),(2.5,1.5,4,38,120),(2.5,2,9,49,104)],2.8)
jingle('fall',80,{0:(60,118,58),1:(42,110,70),4:(47,100,64)},
  [(0,.9,0,62,96),(1,.9,0,60,90),(2,2.4,0,57,84),(0,.9,1,50,90),(1,.9,1,46,90),(2,2.4,1,45,90),(2,1,4,38,90)],3.2)

# ---- 効果音(合成)
def T(s):return np.arange(int(s*R))/R
def band(x,lo,hi):return sosfilt(butter(2,[lo,hi],'bandpass',fs=R,output='sos'),x)
def low(x,hz):return sosfilt(butter(3,hz,'low',fs=R,output='sos'),x)
def noise(t):return rng.uniform(-1,1,len(t))
def sweep(t,a,b,k):f=b+(a-b)*np.exp(-t*k);return np.sin(2*np.pi*np.cumsum(f)/R)
def sfx(name,x,peak):
    f=int(.008*R);x[-f:]*=np.linspace(1,0,f);save(name,np.tanh(x*1.6),peak,'80k')
t=T(.32);sfx('clang',sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*d) for f,a,d in[(1180,.5,16),(1873,.4,20),(2941,.3,26),(4410,.2,34)])+band(noise(t),2000,9000)*np.exp(-t*70)*1.4+sweep(t,240,70,30)*np.exp(-t*22)*.9,.8)
t=T(.22);sfx('thud',sweep(t,200,55,28)*np.exp(-t*20)*1.2+low(noise(t),900)*np.exp(-t*40)*1.3+band(noise(t),1500,5000)*np.exp(-t*90)*.6,.85)
t=T(.2);sfx('arrow',band(noise(t),900,3500)*np.sin(np.pi*t/.2)**2*np.exp(-t*6)*1.6,.45)
t=T(.95);sfx('blast',sweep(t,130,34,7)*np.exp(-t*4.5)*1.3+low(noise(t),1400)*np.exp(-t*6)*1.5+low(noise(t),260)*np.exp(-t*2.6)*3+band(noise(t),1800,7000)*np.exp(-t*30)*.7,.95)
t=T(.34);x=band(noise(t),4000,11000)*np.exp(-t*24)
for i in range(9):
    s=rng.uniform(0,.12);u=np.maximum(t-s,0);x+=(t>s)*np.sin(2*np.pi*rng.uniform(2300,6200)*u)*np.exp(-u*55)*.3
sfx('frost',x,.6)
t=T(.36);x=np.zeros_like(t)
for i,s in enumerate([0,.045,.085,.14,.21]):
    u=np.maximum(t-s,0);x+=(t>s)*(np.sin(2*np.pi*rng.uniform(380,900)*u)+band(noise(t),700,3000))*np.exp(-u*75)*(1-i*.14)
sfx('bones',x,.6)
