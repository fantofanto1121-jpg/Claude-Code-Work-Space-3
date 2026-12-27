#!/bin/sh
# 使っている文字だけのフォントを作る:  sh src/fonts.sh <ttfのフォルダ>
cd "$(dirname "$0")/../think-twice" && cat index.html app.js stages.js LICENSES.txt > /tmp/tt-chars.txt
printf '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz?！？。、「」' >> /tmp/tt-chars.txt
pyftsubset "$1/DelaGothicOne-Regular.ttf" --text-file=/tmp/tt-chars.txt --flavor=woff2 --output-file=font/head.woff2 --layout-features='*'
pyftsubset "$1/MPLUSRounded1c-ExtraBold.ttf" --text-file=/tmp/tt-chars.txt --flavor=woff2 --output-file=font/body.woff2
