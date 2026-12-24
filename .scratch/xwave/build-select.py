#!/usr/bin/env python3
"""生成 x-select.html：66 组候选点选页。组清单取 x-jobs.txt 的 name 字段。"""
import html
import os

HERE = os.path.dirname(os.path.abspath(__file__))
names = [l.split('|')[0] for l in open(os.path.join(HERE, 'x-jobs.txt')) if l.strip()]
groups = {n: ['1', '2'] for n in names}  # jobs 名即组名（role-temp），候选恒为 1/2

TEMPS = {'serious': '严肃', 'cute': '可爱', 'elegant': '优雅'}
cards = []
for g in sorted(groups):
    parts = g.split('-')
    temp = parts[-1]
    role = '-'.join(parts[:-1])
    title = f'{role} · {TEMPS.get(temp, temp)}'
    opts = []
    for c in sorted(groups[g]):
        key = f'{g}-{c}'
        opts.append(f'''
      <div class="opt" data-g="{html.escape(g)}" data-c="{c}" onclick="pick(this)">
        <div class="cand">候选 {c}</div>
        <img src="png/x-{html.escape(key)}-line.png" class="line"/>
        <div class="row2">
          <img src="png/x-{html.escape(key)}-solid.png" class="solid"/>
          <img src="x-{html.escape(key)}.png" class="src"/>
        </div>
      </div>''')
    cards.append(f'''<div class="group" id="g-{html.escape(g)}">
    <h3>{html.escape(title)} <span class="badge" id="b-{html.escape(g)}">未选</span>
      <button class="redraw" onclick="toggleRedraw('{html.escape(g)}')">两个都不行</button></h3>
    <div class="opts">{''.join(opts)}
    </div>
  </div>''')

page = f'''<!DOCTYPE html>
<html lang="zh"><head><meta charset="utf-8"/>
<title>生肖/山海经候选选择</title>
<style>
  body {{ font-family: sans-serif; margin: 0; background: #f3f4f6; }}
  #bar {{ position: sticky; top: 0; background: #111827; color: #fff; padding: 10px 16px;
         display: flex; gap: 14px; align-items: center; z-index: 9; }}
  #bar button {{ padding: 8px 18px; border: 0; border-radius: 6px; cursor: pointer; font-size: 15px; }}
  #save {{ background: #f59e0b; color: #111; font-weight: 700; }}
  #dl {{ background: #e5e7eb; }}
  #status {{ margin-left: auto; font-size: 14px; }}
  main {{ max-width: 1200px; margin: 16px auto; padding: 0 12px; }}
  .group {{ background: #fff; border-radius: 10px; padding: 12px 16px; margin-bottom: 14px; }}
  .group h3 {{ margin: 0 0 10px; font-size: 17px; }}
  .badge {{ font-size: 12px; background: #e5e7eb; color: #374151; border-radius: 10px; padding: 2px 10px; margin-left: 8px; }}
  .badge.sel {{ background: #10b981; color: #fff; }}
  .badge.rd {{ background: #ef4444; color: #fff; }}
  .redraw {{ float: right; font-size: 12px; padding: 4px 10px; background: #fee2e2; color: #b91c1c;
             border: 1px solid #fecaca; border-radius: 6px; cursor: pointer; }}
  .redraw.on {{ background: #ef4444; color: #fff; }}
  .opts {{ display: flex; gap: 14px; flex-wrap: wrap; }}
  .opt {{ border: 3px solid #e5e7eb; border-radius: 8px; padding: 8px; cursor: pointer; width: 330px; }}
  .opt:hover {{ border-color: #93c5fd; }}
  .opt.sel {{ border-color: #10b981; background: #ecfdf5; }}
  .cand {{ font-size: 13px; color: #6b7280; margin-bottom: 4px; }}
  .opt img {{ display: block; }}
  .line {{ width: 310px; height: auto; }}
  .row2 {{ display: flex; gap: 8px; margin-top: 6px; align-items: flex-start; }}
  .solid {{ width: 110px; height: auto; }}
  .src {{ width: 90px; height: auto; opacity: .85; }}
</style></head><body>
<div id="bar">
  <b>生肖 36 + 山海经 30 候选选择</b>
  <span id="count">已选 0 / {len(groups)}</span>
  <button id="save" onclick="save()">提交选择</button>
  <button id="dl" onclick="download()">导出 JSON</button>
  <span id="status"></span>
</div>
<main>{''.join(cards)}
</main>
<script>
const state = {{}};
function upd() {{
  let n = 0;
  for (const g in state) if (state[g].choice || state[g].redraw) n++;
  document.getElementById('count').textContent = `已选 ${{n}} / {len(groups)}`;
}}
function pick(el) {{
  const g = el.dataset.g, c = el.dataset.c;
  state[g] = state[g] || {{}};
  state[g].choice = (state[g].choice === c) ? null : c;
  state[g].redraw = false;
  document.querySelectorAll(`.opt[data-g="${{g}}"]`).forEach(o => o.classList.toggle('sel', o.dataset.c === state[g].choice));
  const b = document.getElementById('b-' + g);
  b.className = 'badge' + (state[g].choice ? ' sel' : '');
  b.textContent = state[g].choice ? ('候选 ' + state[g].choice) : '未选';
  document.querySelector(`.redraw[onclick*="'${{g}}'"]`).classList.remove('on');
  upd();
}}
function toggleRedraw(g) {{
  state[g] = state[g] || {{}};
  state[g].redraw = !state[g].redraw;
  if (state[g].redraw) state[g].choice = null;
  document.querySelectorAll(`.opt[data-g="${{g}}"]`).forEach(o => o.classList.toggle('sel', false));
  const b = document.getElementById('b-' + g);
  b.className = 'badge' + (state[g].redraw ? ' rd' : '');
  b.textContent = state[g].redraw ? '重画' : '未选';
  document.querySelector(`.redraw[onclick*="'${{g}}'"]`).classList.toggle('on', !!state[g].redraw);
  upd();
}}
function payload() {{
  const picks = {{}};
  for (const g in state) if (state[g].choice || state[g].redraw)
    picks[g] = state[g].redraw ? {{redraw: true}} : {{choice: Number(state[g].choice)}};
  return {{picks, total: {len(groups)}}};
}}
async function save() {{
  const st = document.getElementById('status');
  try {{
    const r = await fetch('/save', {{method: 'POST', headers: {{'Content-Type': 'application/json'}}, body: JSON.stringify(payload())}});
    st.textContent = r.ok ? '✔ 已保存到 picks.json' : '保存失败';
  }} catch (e) {{
    st.textContent = '后端不可达，请用导出 JSON';
    download();
  }}
}}
function download() {{
  const blob = new Blob([JSON.stringify(payload(), null, 1)], {{type: 'application/json'}});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'picks.json';
  a.click();
}}
</script></body></html>'''

out = '/tmp/icon-ref/x-select.html'
open(out, 'w').write(page)
print(f'{out}: {len(groups)} groups')
