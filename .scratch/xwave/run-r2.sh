#!/usr/bin/env bash
# R2 波：3 组带批注重画 × 3 候选 → 流水线 → 仅 0.25 组装 → PNG → 迷你评审页 r2-select.html
set -u
cd "$(dirname "$0")"
export PATH="/home/wgh/dev_env/jimeng/bin:$PATH"
PID="6629f2b1-9223-4fc5-8bd5-b4de69fcb4f7"
PY=/home/wgh/dev/vue_dev/dingdong-icons/.venv/bin/python
AP=/home/wgh/dev/vue_dev/dingdong-icons/.qoder/skills/lineart-icon-pipeline/scripts
mkdir -p gen-r2 /tmp/icon-ref/tr025 /tmp/icon-ref/png
: > gen-r2.log

gen_one() {
  local name="$1" prompt="$2" out="gen-r2/$1.json"
  [ -s "$out" ] && grep -q '"resourceId"' "$out" && { echo "$1 skip" >> gen-r2.log; return 0; }
  dreamina-canvas node create image --project-id "$PID" --mode t2i \
    --model seedream_5.0_lite --ratio 1:1 --resolution 2K --count 3 \
    --prompt "$prompt" --run --wait --timeout 8m --non-interactive --format json > "$out" 2>&1
  grep -q '"resourceId"' "$out" && echo "$1 submitted" >> gen-r2.log || echo "$1 GEN_FAIL" >> gen-r2.log
}
export -f gen_one; export PID
cat r2-jobs.txt | xargs -P 3 -L1 bash -c 'IFS="|" read -r name prompt <<< "$0"; gen_one "$name" "$prompt"'

python3 - <<'PYEOF'
import json, subprocess, glob, os
for f in sorted(glob.glob('gen-r2/*.json')):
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
        subprocess.run(['dreamina-canvas', 'resource', 'download', rid,
                        '--output', f'/tmp/icon-ref/r2-{name}-{i}.png', '--non-interactive'],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
print('dl done', len(glob.glob('/tmp/icon-ref/r2-*.png')))
PYEOF

cd /tmp/icon-ref
ls r2-*.png | xargs -P 6 -I{} sh -c 'cd /tmp/icon-ref && /home/wgh/dev/vue_dev/dingdong-icons/.venv/bin/python /home/wgh/dev/vue_dev/dingdong-icons/.qoder/skills/lineart-icon-pipeline/scripts/auto-pipeline.py {} "r2auto-$(basename {} .png).json" --style serious > /dev/null 2>&1'
echo "pipeline: $(ls r2auto-*.json 2>/dev/null | grep -v report | wc -l)/9"

for f in r2auto-*.json; do
  case "$f" in *report*) continue;; esac
  n=$(basename "$f" .json); n=${n#r2auto-}
  node $AP/auto-compose.mjs "$f" "tr025/$n" --stroke 0.25 >/dev/null
done
python3 $AP/offset-qa.py tr025/r2-*-line.svg tr025/r2-*-solid.svg 2>&1 | grep -vE '^OK' | grep . | head -5
echo QA_DONE

$PY - <<'PYEOF'
import subprocess, tempfile, glob, os
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
CSS = '<style>.dd-accent{fill:#f59e0b;stroke:none}.dd-accent-fill{fill:#f59e0b;stroke:none}</style>'
def render(args):
    svg, out, w = args
    s = open(svg).read().replace('</svg>', CSS + '</svg>')
    t = tempfile.NamedTemporaryFile('w', suffix='.svg', delete=False); t.write(s); t.close()
    subprocess.run(['rsvg-convert', '-w', str(w), t.name, '-o', out], check=True)
    im = Image.open(out).convert('RGBA')
    Image.alpha_composite(Image.new('RGBA', im.size, 'white'), im).convert('RGB').save(out)
jobs = []
for f in glob.glob('/tmp/icon-ref/tr025/r2-*-line.svg'):
    n = os.path.basename(f)[:-9]
    jobs.append((f, f'/tmp/icon-ref/png/{n}-line.png', 300))
    jobs.append((f.replace('-line.svg', '-solid.svg'), f'/tmp/icon-ref/png/{n}-solid.png', 150))
with ThreadPoolExecutor(6) as ex:
    list(ex.map(render, jobs))
print('rendered', len(jobs))
PYEOF

python3 - <<'PYEOF'
# 迷你评审页：3 组 × 3 候选，仅 0.25，含中文名/源图/提示词悬停/你的批注
import html, json
HERE = '/home/wgh/dev/vue_dev/dingdong-icons/.scratch/xwave'
groups = [l.split('|')[0] for l in open(f'{HERE}/r2-jobs.txt') if l.strip()]
prompts = {l.split('|')[0]: l.strip().split('|',1)[1] for l in open(f'{HERE}/r2-jobs.txt') if '|' in l}
notes = json.load(open(f'{HERE}/picks-final.json'))['picks']
ZH = {'dog-serious':'狗 · 严肃','pangu-serious':'盘古 · 严肃','xingtian-serious':'刑天 · 严肃'}
cards = []
for g in groups:
    note = notes.get(g, {}).get('note', '')
    opts = []
    for c in (1,2,3):
        k = f'r2-{g}-{c}'
        e = html.escape(k)
        opts.append(f'''<div class="opt" data-g="{html.escape(g)}" data-c="{c}" onclick="pick(this)">
      <div class="cand">候选 {c}</div>
      <img src="png/{e}-line.png" class="line"/>
      <div class="row2">
        <div class="cell"><div class="lbl">实心</div><img src="png/{e}-solid.png" class="solid"/></div>
        <div class="cell"><div class="lbl">源图（悬停看提示词）</div><img src="{e}.png" class="src" title="{html.escape(prompts[g])}"/></div>
      </div></div>''')
    cards.append(f'''<div class="group"><h3>{ZH[g]} <span class="badge" id="b-{html.escape(g)}">未选</span>
    <button class="redraw" onclick="toggleRedraw('{html.escape(g)}')">全部不行</button></h3>
    <div class="lore">你的批注：{html.escape(note)}</div>
    <div class="notebox" id="n-{html.escape(g)}" style="display:none"><input class="note" placeholder="新的评审建议" oninput="setNote('{html.escape(g)}', this.value)"/></div>
    <div class="opts">{''.join(opts)}</div></div>''')
page = f'''<!DOCTYPE html><html lang="zh"><head><meta charset="utf-8"/><title>R2 重画批（3 组）</title>
<style>
body{{font-family:"Noto Sans CJK SC",sans-serif;margin:0;background:#f3f4f6}}
#bar{{position:sticky;top:0;background:#111827;color:#fff;padding:10px 16px;display:flex;gap:14px;align-items:center;z-index:9}}
#bar button{{padding:8px 18px;border:0;border-radius:6px;cursor:pointer;font-size:15px}}
#save{{background:#f59e0b;font-weight:700}}#dl{{background:#e5e7eb}}
main{{max-width:1250px;margin:16px auto;padding:0 12px}}
.group{{background:#fff;border-radius:10px;padding:12px 16px;margin-bottom:14px}}
.group h3{{margin:0 0 10px;font-size:17px}}
.badge{{font-size:12px;background:#e5e7eb;border-radius:10px;padding:2px 10px;margin-left:8px}}
.badge.sel{{background:#10b981;color:#fff}}.badge.rd{{background:#ef4444;color:#fff}}
.redraw{{float:right;font-size:12px;padding:4px 10px;background:#fee2e2;color:#b91c1c;border:1px solid #fecaca;border-radius:6px;cursor:pointer}}
.redraw.on{{background:#ef4444;color:#fff}}
.opts{{display:flex;gap:14px;flex-wrap:wrap}}
.opt{{border:3px solid #e5e7eb;border-radius:8px;padding:8px;cursor:pointer;width:330px}}
.opt.sel{{border-color:#10b981;background:#ecfdf5}}
.cand{{font-size:13px;color:#6b7280;margin-bottom:4px}}
.line{{width:310px}}
.row2{{display:flex;gap:10px;margin-top:6px;align-items:flex-start}}
.cell{{display:flex;flex-direction:column;gap:2px}}
.lbl{{font-size:11px;color:#9ca3af}}
.solid{{width:120px}}.src{{width:190px;border:1px solid #e5e7eb;border-radius:4px}}
.lore{{font-size:13px;color:#b45309;background:#fffbeb;border:1px solid #fde68a;border-radius:6px;padding:6px 10px;margin-bottom:10px}}
.notebox{{margin:0 0 10px}}.note{{width:640px;max-width:100%;padding:7px 10px;font-size:14px;border:1.5px solid #f59e0b;border-radius:6px;outline:none}}
</style></head><body>
<div id="bar"><b>R2 重画批（线宽 0.25）</b><span id="count">已选 0 / 3</span>
<button id="save" onclick="save()">提交选择</button><button id="dl" onclick="download()">导出 JSON</button><span id="status"></span></div>
<main>{''.join(cards)}</main>
<script>
const state={{}};
function upd(){{let n=0;for(const g in state)if(state[g].choice||state[g].redraw)n++;document.getElementById('count').textContent=`已选 ${{n}} / 3`;}}
function pick(el){{const g=el.dataset.g,c=el.dataset.c;state[g]=state[g]||{{}};state[g].choice=(state[g].choice===c)?null:c;state[g].redraw=false;
document.querySelectorAll(`.opt[data-g="${{g}}"]`).forEach(o=>o.classList.toggle('sel',o.dataset.c===state[g].choice));
const b=document.getElementById('b-'+g);b.className='badge'+(state[g].choice?' sel':'');b.textContent=state[g].choice?('候选 '+state[g].choice):'未选';
document.querySelector(`.redraw[onclick*="'${{g}}'"]`).classList.remove('on');document.getElementById('n-'+g).style.display='none';upd();}}
function toggleRedraw(g){{state[g]=state[g]||{{}};state[g].redraw=!state[g].redraw;if(state[g].redraw)state[g].choice=null;
document.querySelectorAll(`.opt[data-g="${{g}}"]`).forEach(o=>o.classList.toggle('sel',false));
const b=document.getElementById('b-'+g);b.className='badge'+(state[g].redraw?' rd':'');b.textContent=state[g].redraw?'重画':'未选';
document.querySelector(`.redraw[onclick*="'${{g}}'"]`).classList.toggle('on',!!state[g].redraw);
document.getElementById('n-'+g).style.display=state[g].redraw?'block':'none';upd();}}
function setNote(g,v){{state[g]=state[g]||{{}};state[g].note=v;}}
function payload(){{const picks={{}};for(const g in state)if(state[g].choice||state[g].redraw)
picks[g]=state[g].redraw?Object.assign({{redraw:true}},state[g].note?{{note:state[g].note}}:{{}}):{{choice:Number(state[g].choice)}};return{{picks,total:3}};}}
async function save(){{const st=document.getElementById('status');try{{const r=await fetch('/save?out=picks-r2',{{method:'POST',headers:{{'Content-Type':'application/json'}},body:JSON.stringify(payload())}});st.textContent=r.ok?'✔ 已保存到 picks-r2.json':'保存失败';}}catch(e){{st.textContent='后端不可达，已导出';download();}}}}
function download(){{const blob=new Blob([JSON.stringify(payload(),null,1)],{{type:'application/json'}});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='picks-r2.json';a.click();}}
</script></body></html>'''
open('/tmp/icon-ref/r2-select.html','w').write(page)
print('r2-select.html written')
PYEOF
curl -s -o /dev/null -w 'page http=%{http_code}\n' http://127.0.0.1:8901/r2-select.html
echo R2_DONE