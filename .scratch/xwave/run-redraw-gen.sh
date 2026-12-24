#!/usr/bin/env bash
# R 波重画：26 组 × 3 候选（--count 3），下载 r-<name>-{1,2,3}.png
set -u
cd "$(dirname "$0")"
export PATH="/home/wgh/dev_env/jimeng/bin:$PATH"
PID="6629f2b1-9223-4fc5-8bd5-b4de69fcb4f7"
DIR=/tmp/icon-ref
mkdir -p "$DIR" gen-r
: > gen-r.log

gen_one() {
  local name="$1" prompt="$2"
  local out="gen-r/$name.json"
  if [ -s "$out" ] && grep -q '"resourceId"' "$out" 2>/dev/null; then
    echo "$name skip" >> gen-r.log; return 0
  fi
  dreamina-canvas node create image --project-id "$PID" --mode t2i \
    --model seedream_5.0_lite --ratio 1:1 --resolution 2K --count 3 \
    --prompt "$prompt" --run --wait --timeout 8m \
    --non-interactive --format json > "$out" 2>&1
  if [ $? -ne 0 ] || ! grep -q '"resourceId"' "$out"; then
    echo "$name GEN_FAIL" >> gen-r.log; return 1
  fi
  echo "$name submitted" >> gen-r.log
}
export -f gen_one
export PID

cat r-jobs.txt | xargs -P 3 -L1 bash -c 'IFS="|" read -r name prompt <<< "$0"; gen_one "$name" "$prompt"'
echo "ALL_SUBMITS_DONE" >> gen-r.log

python3 - <<'PYEOF'
import json, subprocess, glob, os
os.makedirs('/tmp/icon-ref', exist_ok=True)
fails = []
for f in sorted(glob.glob('gen-r/*.json')):
    name = os.path.basename(f)[:-5]
    d = json.load(open(f))
    rids = []
    def walk(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k == 'resourceId' and isinstance(v, str): rids.append(v)
                else: walk(v)
        elif isinstance(o, list):
            for i in o: walk(i)
    walk(d)
    for i, rid in enumerate(list(dict.fromkeys(rids))[:3], 1):
        out = f'/tmp/icon-ref/r-{name}-{i}.png'
        if os.path.exists(out) and os.path.getsize(out) > 10000: continue
        r = subprocess.run(['dreamina-canvas', 'resource', 'download', rid,
                            '--output', out, '--non-interactive'],
                           capture_output=True, text=True)
        if r.returncode != 0 or not (os.path.exists(out) and os.path.getsize(out) > 10000):
            fails.append((name, i))
with open('gen-r.log', 'a') as f:
    f.write(f'DL_FAILS {fails}\nALL_DONE png={len(glob.glob("/tmp/icon-ref/r-*.png"))}\n')
PYEOF