from PIL import Image
for n in 'pl':
    i=Image.open(f'/home/claude/cards/art/bg-{n}.png').convert('RGBA');w=1080 if n=='p' else 1800;i=i.resize((w,int(w*i.height/i.width)),1);i.save(f'/home/claude/cards/pub/t/bg-{n}.webp',quality=93,alpha_quality=95,method=5)
