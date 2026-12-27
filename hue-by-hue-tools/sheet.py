import subprocess,os,sys
from concurrent.futures import ThreadPoolExecutor
R='/home/claude/src/oca/x/usr/share/openclipart/svg'
inc=['animals','buildings','food','plants','recreation/toys','recreation/holiday','recreation/party','recreation/music','transportation','unsorted','geography/astronomy','people/clothing/hats','containers','special/patterns','decorations','science','education','recreation/art','recreation/sports','people','tools/toys','office','electronics']
exc=['hummers','roadsigns','logos','stickmen','smilies','pantyhose','weapons','stickmen','patterns/','bodypart']
fs=[]
for i in inc:
  for d,_,f in os.walk(f'{R}/{i}'):
    if any(e in d for e in exc): continue
    for x in sorted(f):
      p=os.path.join(d,x)
      if x.endswith('.svg') and os.path.getsize(p)<1500000 and p not in fs: fs.append(p)
os.makedirs('png',exist_ok=True)
def go(a):
  i,p=a; o=f'png/{i}.png'
  try: subprocess.run(['rsvg-convert','-w','600','-h','600','-a','-b','white','-o',o,p],timeout=25,capture_output=True)
  except Exception: pass
  return os.path.exists(o)
with ThreadPoolExecutor(3) as ex: ok=list(ex.map(go,enumerate(fs)))
open('list.txt','w').write('\n'.join(fs))
print(len(fs),sum(ok))
