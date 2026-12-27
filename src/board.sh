# 4本を1つのサイトにまとめる: bash board.sh "メッセージ"
set -e
cd /home/claude/trio; S=/home/claude/board/site; E=/home/claude/dl/npm/node_modules/.bin/esbuild; export NODE_PATH=/home/claude/dl/npm/node_modules
rm -rf $S; mkdir -p $S/img $S/snd; cp -r ../game/next-move $S/shogi; for g in reversi chess go; do cp -r site/$g $S/$g; done
sed 's/if(!me)go(.welcome.,null,true)/if(!me)stopHub(),go("welcome",null,true)/' src/shell_head.js > src/shell_hub.js; cat src/hub.js /tmp/hub_tail.js >> src/shell_hub.js
python3 - <<'P'
p='src/shell_hub.js';s=open(p).read()
def r(a,b):
    global s
    assert a in s,a; s=s.replace(a,b)
r("['put1','put2','put3','end','tap']","['tap']")
r("名前とアイコンを決めると、すぐに遊べます。LapBitアカウントは対応作品で共通です。ほかの作品で作った方は、同じメールアドレスでログインできます。","1回のログインで、将棋・リバーシ・チェス・囲碁の全部を遊べます。前にほかの作品で作った方は、同じメールアドレスとパスワードでログインしてください。")
open(p,'w').write(s)
P
echo "import './def_hub.js';import './shell_hub.js';" > src/main_hub.js
cat style.css hub.css > $S/style.css
$E src/main_hub.js --bundle --splitting --format=esm --minify --target=es2021 --outdir=$S --entry-names=app --chunk-names='[name]-[hash]' --legal-comments=none --log-level=warning
python3 board.py
