#!/usr/bin/env python3
"""生成 r-select.html：R 波 26 组 × 3 候选，0.5/0.25 线宽标签页切换，中文角色名，含源图。
PNG 约定: png/r-<key>-line-sw{05,025}.png / -solid-sw{05,025}.png；源图 r-<key>.png"""
import html
import os

HERE = os.path.dirname(os.path.abspath(__file__))
groups = [l.split('|')[0] for l in open(os.path.join(HERE, 'r-jobs.txt')) if l.strip()]

ROLE_ZH = {
    'rat': '鼠', 'ox': '牛', 'tiger': '虎', 'rabbit': '兔', 'dragon': '龙', 'snake': '蛇',
    'horse': '马', 'goat': '羊', 'monkey': '猴', 'rooster': '鸡', 'dog': '狗', 'pig': '猪',
    'jiuweihu': '九尾狐', 'taotie': '饕餮', 'zhulong': '烛龙', 'jingwei': '精卫',
    'xingtian': '刑天', 'baize': '白泽', 'kuafu': '夸父', 'nvwa': '女娲', 'pangu': '盘古',
    'qiongqi': '穷奇',
}
TEMP_ZH = {'serious': '严肃', 'cute': '可爱', 'elegant': '优雅'}

cards = []
for g in groups:
    role, temp = g.rsplit('-', 1)
    title = f'{ROLE_ZH.get(role, role)} · {TEMP_ZH.get(temp, temp)}'
    opts = []
    for c in ('1', '2', '3'):
        key = f'{g}-{c}'
        e = html.escape(key)
        gesc = html.escape(g)
        opts.append(f'''
      <div class="opt" data-g="{gesc}" data-c="{c}" onclick="pick(this)">
        <div class="cand">候选 {c}</div>
        <img src="png/r-{e}-line-sw{{SW}}.png" class="line"/>
        <div class="row2">
          <img src="png/r-{e}-solid-sw{{SW}}.png" class="solid"/>
          <img src="r-{e}.png" class="src"/>
        </div>
      </div>''')
    cards.append(f'''<div class="group" id="g-{html.escape(g)}">
    <h3>{html.escape(title)} <span class="badge" id="b-{html.escape(g)}">未选</span>
      <button class="redraw" onclick="toggleRedraw('{html.escape(g)}')">三个都不行</button></h3>
    <div class="opts">{''.join(opts)}
    </div>
  </div>''')

page = f'''<!DOCTYPE html>
<html lang="zh"><head><meta charset="utf-8"/>
<title>重画批选择（26 组 × 3 候选 × 2 线宽）</title>
<style>
  body {{ font-family: "Noto Sans CJK SC", sans-serif; margin: 0; background: #f3f4f6; }}
  #bar {{ position: sticky; top: 0; background: #111827; color: #fff; padding: 10px 16px;
         display: flex; gap: 14px; align-items: center; z-index: 9; flex-wrap: wrap; }}
  #bar button {{ padding: 8px 18px; border: 0; border-radius: 6px; cursor: pointer; font-size: 15px; }}
  #save {{ background: #f59e0b; color: #111; font-weight: 700; }}
  #dl {{ background: #e5e7eb; }}
  .tab {{ padding: 6px 16px; border-radius: 6px; background: #374151; color: #d1d5db; cursor: pointer; }}
  .tab.on {{ background: #10b981; color: #fff; font-weight: 700; }}
  #strokevote {{ display: flex; gap: 8px; align-items: center; font-size: 14px; background: #1f2937; padding: 6px 12px; border-radius: 6px; }}
  #status {{ font-size: 14px; }}
  main {{ max-width: 1250px; margin: 16px auto; padding: 0 12px; }}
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
  <b>重画批 26 组选择</b>
  <span class="tab on" data-sw="05" onclick="setSw('05')">线宽 0.5</span>
  <span class="tab" data-sw="025" onclick="setSw('025')">线宽 0.25（试）</span>
  <span id="count">已选 0 / {len(groups)}</span>
  <span id="strokevote">线宽投票:
    <label><input type="radio" name="sw" value="0.5"> 0.5</label>
    <label><input type="radio" name="sw" value="0.25"> 0.25</label>
  </span>
  <button id="save" onclick="save()">提交选择</button>
  <button id="dl" onclick="download()">导出 JSON</button>
  <span id="status"></span>
</div>
<main>{''.join(cards)}
</main>
<script>
let SW = '05';
const state = {{}};
function setSw(sw) {{
  SW = sw;
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.sw === sw));
  document.querySelectorAll('img.line, img.solid').forEach(img => {{
    img.src = img.src.replace(/-sw(05|025)(\\.png)/, '-sw' + SW + '$2');
  }});
}}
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
  const v = document.querySelector('input[name="sw"]:checked');
  return {{picks, total: {len(groups)}, stroke_vote: v ? v.value : null}};
}}
async function save() {{
  const st = document.getElementById('status');
  try {{
    const r = await fetch('/save?out=picks-r', {{method: 'POST', headers: {{'Content-Type': 'application/json'}}, body: JSON.stringify(payload())}});
    st.textContent = r.ok ? '✔ 已保存到 picks-r.json' : '保存失败';
  }} catch (e) {{
    st.textContent = '后端不可达，已改为导出 JSON';
    download();
  }}
}}
function download() {{
  const blob = new Blob([JSON.stringify(payload(), null, 1)], {{type: 'application/json'}});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'picks-r.json';
  a.click();
}}
</script></body></html>'''

out = '/tmp/icon-ref/r-select.html'
open(out, 'w').write(page)
print(f'{out}: {len(groups)} groups')
