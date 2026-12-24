#!/usr/bin/env bash
# R 波后处理：流水线 → 双线宽组装 → PNG 渲染 → 生成最终选择页。用法: bash post-r.sh
set -u
cd /tmp/icon-ref
PY=/home/wgh/dev/vue_dev/dingdong-icons/.venv/bin/python
AP=/home/wgh/dev/vue_dev/dingdong-icons/.qoder/skills/lineart-icon-pipeline/scripts
XW=/home/wgh/dev/vue_dev/dingdong-icons/.scratch/xwave

echo "== 1/5 R 波流水线 =="
ls r-*.png | xargs -P 8 -I{} sh -c 'cd /tmp/icon-ref && /home/wgh/dev/vue_dev/dingdong-icons/.venv/bin/python /home/wgh/dev/vue_dev/dingdong-icons/.qoder/skills/lineart-icon-pipeline/scripts/auto-pipeline.py {} "rauto-$(basename {} .png).json" --style "$(basename {} .png | awk -F- "{print \$(NF-1)}")" > /dev/null 2>&1'
echo "rauto json: $(ls rauto-*.json 2>/dev/null | grep -v report | wc -l)/78"

echo "== 2/5 R 波双线宽组装 =="
mkdir -p traced traced025
for f in rauto-*.json; do
  case "$f" in *report*) continue;; esac
  n=$(basename "$f" .json); n=${n#rauto-}
  node $AP/auto-compose.mjs "$f" "traced/$n" --stroke 0.5 >/dev/null
  node $AP/auto-compose.mjs "$f" "traced025/$n" --stroke 0.25 >/dev/null
done
echo "r traced: $(ls traced/r-*-line.svg 2>/dev/null | wc -l), traced025: $(ls traced025/r-*-line.svg 2>/dev/null | wc -l)"

echo "== 3/5 X 波 0.25 组装（0.5 已有） =="
for f in x-auto-*.json; do
  case "$f" in *report*) continue;; esac
  n=$(basename "$f" .json); n=${n#x-auto-}; n=${n#x-}
  node $AP/auto-compose.mjs "$f" "traced025/x-$n" --stroke 0.25 >/dev/null
done
echo "traced025 total: $(ls traced025/*-line.svg 2>/dev/null | wc -l)"

echo "== 4/5 居中质检 =="
python3 $AP/offset-qa.py traced/r-*-line.svg traced/r-*-solid.svg 2>&1 | grep -vE '^OK' | grep . | head -10
python3 $AP/offset-qa.py traced025/r-*-line.svg traced025/r-*-solid.svg 2>&1 | grep -vE '^OK' | grep . | head -10
echo QA_DONE

echo "== 5/5 渲染 PNG =="
$PY - <<'PYEOF'
import subprocess, tempfile, glob, os
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
CSS = '<style>.dd-accent{fill:#f59e0b;stroke:none}.dd-accent-fill{fill:#f59e0b;stroke:none}</style>'
os.makedirs('/tmp/icon-ref/png', exist_ok=True)
def render(args):
    svg, out, w = args
    s = open(svg).read().replace('</svg>', CSS + '</svg>')
    t = tempfile.NamedTemporaryFile('w', suffix='.svg', delete=False); t.write(s); t.close()
    subprocess.run(['rsvg-convert', '-w', str(w), t.name, '-o', out], check=True)
    im = Image.open(out).convert('RGBA')
    Image.alpha_composite(Image.new('RGBA', im.size, 'white'), im).convert('RGB').save(out)
jobs = []
for wave, sw in (('traced', '05'), ('traced025', '025')):
    for f in glob.glob(f'/tmp/icon-ref/{wave}/*-line.svg'):
        n = os.path.basename(f)[:-9]
        jobs.append((f, f'/tmp/icon-ref/png/{n}-line-sw{sw}.png', 300))
        jobs.append((f.replace('-line.svg', '-solid.svg'), f'/tmp/icon-ref/png/{n}-solid-sw{sw}.png', 150))
with ThreadPoolExecutor(8) as ex:
    list(ex.map(render, jobs))
print('rendered', len(jobs))
PYEOF

python3 $XW/build-select3.py
pkill -f 'serve[.]py' 2>/dev/null; sleep 1
setsid python3 $XW/serve.py 8901 </dev/null > $XW/serve.log 2>&1 &
sleep 1
curl -s -o /dev/null -w 'page http=%{http_code}\n' http://127.0.0.1:8901/final-select.html
echo POST_R_DONE