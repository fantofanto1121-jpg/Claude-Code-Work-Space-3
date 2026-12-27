import sys; sys.path.insert(0,'/home/claude/work')
import json
from seg import load; from art import art
import cv2; from multiprocessing import Pool
cv2.setNumThreads(1); fs=open('list.txt').read().split('\n')
def go(k):
    i=int(k[1:]); a=load(fs[i]) if k[0]=='c' else art(i); d=json.load(open(f'site/d/{k}.json'))
    cv2.imwrite(f'site/a/{k}.webp',a,[cv2.IMWRITE_WEBP_QUALITY,80]); return a.shape[:2]==(d['h'],d['w'])
if __name__=='__main__':
    with Pool(2) as p: r=p.map(go,[m[0] for m in json.load(open('meta.json'))],4)
    print(len(r),all(r))
