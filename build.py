import base64,io,re,os
from fontTools import subset
from fontTools.ttLib import TTFont
js='\n'.join(open('src/'+f,encoding='utf8').read() for f in ['art.js','scene.js','game.js'])
h=open('src/index.html',encoding='utf8').read()
chars=''.join(sorted(set(js+h+''.join(chr(i) for i in range(32,127)))))
css=''
for n,f in [('Dela','DelaGothicOne-Regular'),('Yuji','YujiBoku-Regular'),('Zen','ZenKakuGothicNew-Bold')]:
    ft=TTFont(f'src/fonts/{f}.ttf'); use=chars if n!='Yuji' else 'お詫謝状平伏許すさん神出禁'
    o=subset.Options(); o.layout_features=['kern']; o.flavor='woff2'; s=subset.Subsetter(o); s.populate(text=use); s.subset(ft); ft.flavor='woff2'; b=io.BytesIO(); ft.save(b)
    print(n,len(b.getvalue())); css+=f"@font-face{{font-family:{n};src:url(data:font/woff2;base64,{base64.b64encode(b.getvalue()).decode()}) format('woff2');font-display:swap}}\n"
ic=base64.b64encode(open('icon64.png','rb').read()).decode() if os.path.exists('icon64.png') else ''
os.makedirs('sliding-dogeza',exist_ok=True)
open('sliding-dogeza/index.html','w',encoding='utf8').write(h.replace('@@FONTS@@',css).replace('@@ICON@@',ic).replace('@@JS@@',js))
print(os.path.getsize('sliding-dogeza/index.html'))
