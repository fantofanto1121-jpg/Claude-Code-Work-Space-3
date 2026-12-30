# 使う文字だけの書体を作る
import glob,os
from fontTools import subset
D='/home/claude/deps/node_modules/@fontsource/'
text=''.join(open(f,encoding='utf-8').read() for f in glob.glob('src/*.js')+glob.glob('gomoku/index.html'))
text+=''.join(chr(c) for c in list(range(32,127))+list(range(0x3041,0x30ff))+list(range(0xff01,0xff5f)))+'　、。・「」×↑↓→←'
for out,fam,sub,w in [('fude','yuji-boku','japanese',400),('mincho','shippori-mincho','japanese',600),('ui-400','zen-kaku-gothic-new','japanese',400),('ui-700','zen-kaku-gothic-new','japanese',700)]:
    subset.main([f'{D}{fam}/files/{fam}-{sub}-{w}-normal.woff2',f'--text={text}','--flavor=woff2',f'--output-file=gomoku/font/{out}.woff2'])
    print(out,os.path.getsize(f'gomoku/font/{out}.woff2'))
