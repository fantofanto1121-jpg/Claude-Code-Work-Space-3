# 使い方: run.sh スクリプト Q 対象... 1つずつ別プロセスで描く
s=$1;q=$2;shift 2;for k in "$@";do Q=$q timeout 1500 python3 $s $k 2>&1 | grep -A3 "Traceback\|Error:" ;echo "$(date +%T) $k";done
