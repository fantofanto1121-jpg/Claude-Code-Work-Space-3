import re,base64,io
from PIL import Image
from playwright.sync_api import sync_playwright
JS=re.search(r'JS="""(.*?)"""',open('icon.py').read(),re.S)[1]
O='/home/claude/claude-code-work-space-3/lapbit/img/'
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(); g.goto('file:///home/claude/dogeza-branch/sliding-dogeza/index.html'); g.wait_for_timeout(1000)
    for n,a,s in [('dogeza',[1024,1024,0],(512,512)),('dogeza-c',[1920,1080,1],(960,540))]:
        i=Image.open(io.BytesIO(base64.b64decode(g.evaluate(JS,a).split(',')[1]))).convert('RGB').resize(s,Image.LANCZOS); i.save(O+n+'.webp',quality=88,method=6)
