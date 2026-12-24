#!/usr/bin/env bash
# X 波生成：逐 job 即梦 t2i --count 2 --wait，下载到 /tmp/icon-ref/x-<name>-{1,2}.png
# 持久记录：提交 JSON 存本目录 gen/，日志 gen.log
set -u
cd "$(dirname "$0")"
export PATH="/home/wgh/dev_env/jimeng/bin:$PATH"
PID="6629f2b1-9223-4fc5-8bd5-b4de69fcb4f7"
DIR=/tmp/icon-ref
mkdir -p "$DIR" gen
: > gen.log

gen_one() {
  local name="$1" prompt="$2"
  local out="gen/$name.json"
  if [ -s "$out" ] && grep -q '"resourceId"' "$out" 2>/dev/null; then
    echo "$name skip(submitted)" >> gen.log; return 0
  fi
  dreamina-canvas node create image --project-id "$PID" --mode t2i \
    --model seedream_5.0_lite --ratio 1:1 --resolution 2K --count 2 \
    --prompt "$prompt" --run --wait --timeout 8m \
    --non-interactive --format json > "$out" 2>&1
  local rc=$?
  if [ $rc -ne 0 ] || ! grep -q '"resourceId"' "$out"; then
    echo "$name GEN_FAIL rc=$rc" >> gen.log; return 1
  fi
  echo "$name submitted" >> gen.log
}

export -f gen_one
export PID

# 3 路并行提交（提交+等待 ~1-2min/枚）
cat x-jobs.txt | xargs -P 3 -L1 bash -c 'IFS="|" read -r name prompt <<< "$0"; gen_one "$name" "$prompt"'
echo "ALL_SUBMITS_DONE" >> gen.log

# 下载
dl_one() {
  local name="$1"
  python3 - "$name" <<'PYEOF'
import json, subprocess, sys
name = sys.argv[1]
d = json.load(open(f'gen/{name}.json'))
rids = []
def walk(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == 'resourceId' and isinstance(v, str):
                rids.append(v)
            else:
                walk(v)
    elif isinstance(o, list):
        for i in o:
            walk(i)
walk(d)
for i, rid in enumerate(list(dict.fromkeys(rids))[:2], 1):
    subprocess.run(['dreamina-canvas', 'resource', 'download', rid,
                    '--output', f'/tmp/icon-ref/x-{name}-{i}.png',
                    '--non-interactive'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
PYEOF
  echo "$name downloaded" >> gen.log
}
export -f dl_one
ls gen/*.json | xargs -P 4 -I{} bash -c 'n=$(basename {} .json); grep -q FAIL <(grep "$n" gen.log) || dl_one "$n"'
echo "ALL_DOWNLOADS_DONE png=$(ls /tmp/icon-ref/x-*.png 2>/dev/null | wc -l)" >> gen.log
