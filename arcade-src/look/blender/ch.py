from PIL import Image
import glob,os
T='/home/claude/look/pub/t/'
for k in 'toys kitchen study sewing green table camp wa beach snow night'.split():
    if os.path.exists(T+k+'.webp'):Image.open(T+k+'.webp').convert('RGB').resize((336,252),1).save(f'/home/claude/look/pub/ch/{k}.webp',quality=84)
