import random
R=random.Random(11);s='';C=['#93b6f8','#749ceb','#9cbdfa','#6b94e6','#8bb0f7']
for x,y,w,c in[(-160,-120,620,0),(240,210,520,1),(1090,-260,640,3),(1420,120,520,2),(880,560,560,4),(-120,700,480,3),(1560,760,420,1),(560,-180,360,2)]:
    s+=f'<rect x="{x}" y="{y}" width="{w}" height="{w}" rx="{round(w*.25)}" fill="{C[c]}"/>'
open('/home/claude/site/lapbit/img/bg.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice"><rect width="1920" height="1080" fill="#82a8f3"/>{s}</svg>')
