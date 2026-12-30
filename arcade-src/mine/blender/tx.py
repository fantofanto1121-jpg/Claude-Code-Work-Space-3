from PIL import Image,ImageEnhance as E
import glob,numpy as np,shutil,wave
PH='/home/claude/dl/ph/';W='/home/claude/mine/pub/'
def t(p,o,z=512,q=84,br=1,sat=1):
    i=Image.open(glob.glob(PH+p+'*_diff_1k*')[0]).convert('RGB').resize((z,z),1);E.Color(E.Brightness(i).enhance(br)).enhance(sat).save(W+f't/{o}.webp',quality=q);Image.open(glob.glob(PH+p+'*_nor_gl_1k*')[0]).convert('RGB').resize((z,z),1).save(W+f't/{o}n.webp',quality=90)
t('stone/dry_riverbed_rock/1k/','rock',1024,84,1.5,.55);t('wood/brown_planks_09/1k/','plank',512);t('ground2/grass_ground/1k/','grass',512,82,1.5)
shutil.copy('/home/claude/snake/pub/t/noise.webp',W+'t/noise.webp')
SR=32000;r=np.random.default_rng(5);T=np.arange(int(SR*.5))/SR;N=lambda:r.normal(size=len(T))
from scipy.signal import butter,lfilter
bp=lambda x,a,b:lfilter(*butter(2,[a/(SR/2),b/(SR/2)],'band'),x)
def sv(n,x,d):x=x[:int(SR*d)];x=x/abs(x).max()*.9;q=wave.open(W+f'syn/{n}.wav','wb');q.setnchannels(1);q.setsampwidth(2);q.setframerate(SR);q.writeframes((x*32767).astype('<i2').tobytes());q.close()
for i,f in enumerate((2100,2480,1820)):sv(f'pick{i}',sum(np.sin(2*np.pi*f*k*T+k)*np.exp(-T*d)*a for k,d,a in((1,34,1),(1.51,48,.6),(2.37,60,.4),(3.1,80,.3)))+bp(N(),600,7000)*np.exp(-T*70)*1.5,.18)
sv('rock',bp(N(),150,2200)*np.exp(-T*16)*(.4+.6*(np.sin(2*np.pi*19*T)>0)),.32)
T=np.arange(int(SR*1.6))/SR;x=np.tanh((np.sin(2*np.pi*np.cumsum(30+90*np.exp(-T*9))/SR)*np.exp(-T*3)*2+bp(N(),40,900)*np.exp(-T*3.2)*2.2+bp(N(),900,5000)*np.exp(-T*9)*.5)*1.4);sv('blast',x,1.6)
