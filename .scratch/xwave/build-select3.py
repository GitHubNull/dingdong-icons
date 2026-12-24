#!/usr/bin/env python3
"""生成 final-select.html：66 组全量（40 已选预选 + 26 重画），0.5/0.25 线宽标签页，中文名+源图。
PNG 约定: png/<key>-line-sw{05,025}.png / -solid-sw{...}.png；key 形如 x-rat-serious-1 / r-dragon-cute-2；
源图 <key>.png（/tmp/icon-ref 根）。"""
import html
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
prev = json.load(open(os.path.join(HERE, 'picks.json')))['picks']
redraw_groups = [l.split('|')[0] for l in open(os.path.join(HERE, 'r-jobs.txt')) if l.strip()]
prev_groups = sorted(k for k, v in prev.items() if v.get('choice'))

# 生图提示词（悬停展示）：x-jobs（40 组已选）+ r-jobs（26 组重画）
PROMPTS = {}
for fn in ('x-jobs.txt', 'r-jobs.txt'):
    for l in open(os.path.join(HERE, fn)):
        if '|' in l:
            k, p = l.strip().split('|', 1)
            PROMPTS[k] = p

# 山海经角色一句话介绍（来历 + 形态特征，供用户辨认评审）
LORE = {
    'jiuweihu': '九尾狐：青丘之狐，狐身九尾，声如婴儿；上古祥瑞亦作食人异兽，特征=狐身+九条尾巴。',
    'taotie': '饕餮：上古四大凶兽之一，贪食无底；特征=兽首巨口、双角、双目在腋/额。',
    'zhulong': '烛龙（烛阴）：钟山之神，人面蛇身而赤，睁眼为昼闭眼为夜；特征=人面+盘绕蛇身。',
    'jingwei': '精卫：炎帝之女溺亡所化，花首白喙赤足，衔木石填海；特征=鸟形+长喙+衔石。',
    'xingtian': '刑天：与黄帝争神被斩首，以乳为目、脐为口，操干戚而舞；特征=无头躯干+乳目+盾斧。',
    'baize': '白泽：昆仑神兽，狮身羊角通晓万物、逢凶化吉；特征=羊角+双翼。',
    'kuafu': '夸父：逐日巨人，渴饮河渭、北饮大泽；特征=巨人奔跑+手杖。',
    'nvwa': '女娲：创世女神，人首蛇身，抟土造人、炼石补天；特征=人面+蛇尾盘绕。',
    'pangu': '盘古：开天辟地之神，巨斧劈混沌、身化山川；特征=巨人立姿+巨斧。',
    'qiongqi': '穷奇：四大凶兽之一，似牛有翼（一说虎形有角），食人助恶；特征=虎/牛形+角+翼。',
}

ROLE_ZH = {
    'rat': '鼠', 'ox': '牛', 'tiger': '虎', 'rabbit': '兔', 'dragon': '龙', 'snake': '蛇',
    'horse': '马', 'goat': '羊', 'monkey': '猴', 'rooster': '鸡', 'dog': '狗', 'pig': '猪',
    'jiuweihu': '九尾狐', 'taotie': '饕餮', 'zhulong': '烛龙', 'jingwei': '精卫',
    'xingtian': '刑天', 'baize': '白泽', 'kuafu': '夸父', 'nvwa': '女娲', 'pangu': '盘古',
    'qiongqi': '穷奇',
}
TEMP_ZH = {'serious': '严肃', 'cute': '可爱', 'elegant': '优雅'}


def group_card(g, wave, ncand, preselect=None):
    role, temp = g.rsplit('-', 1)
    title = f'{ROLE_ZH.get(role, role)} · {TEMP_ZH.get(temp, temp)}'
    lore = LORE.get(role)
    prompt = PROMPTS.get(g, '')
    opts = []
    for c in range(1, ncand + 1):
        key = f'{wave}-{g}-{c}'
        e = html.escape(key)
        gesc = html.escape(g)
        opts.append(f'''
      <div class="opt" data-g="{gesc}" data-c="{c}" onclick="pick(this)">
        <div class="cand">候选 {c}</div>
        <img src="png/{e}-line-sw{{SW}}.png" class="line"/>
        <div class="row2">
          <div class="cell"><div class="lbl">实心</div><img src="png/{e}-solid-sw{{SW}}.png" class="solid"/></div>
          <div class="cell"><div class="lbl">源图（悬停看提示词）</div><img src="{e}.png" class="src" title="生图提示词（悬停）：{html.escape(prompt)}"/></div>
        </div>
      </div>''')
    ps = f"preselect('{html.escape(g)}', {preselect});" if preselect else ''
    lore_html = f'<div class="lore">{html.escape(lore)}</div>' if lore else ''
    return f'''<div class="group">
    <h3>{html.escape(title)} <span class="badge" id="b-{html.escape(g)}">未选</span>
      <button class="redraw" onclick="toggleRedraw('{html.escape(g)}')">全部不行</button></h3>
    {lore_html}
    <div class="notebox" id="n-{html.escape(g)}" style="display:none">
      <input class="note" placeholder="评审建议（必填更好）：哪里不行？想要什么效果？" oninput="setNote('{html.escape(g)}', this.value)"/>
    </div>
    <div class="opts">{''.join(opts)}
    </div>
  </div>
  <script>{ps}</script>'''


cards = []
PRE = {}
for g in prev_groups:
    cards.append(group_card(g, 'x', 2, preselect=prev[g]['choice']))
    PRE[g] = prev[g]['choice']
for g in redraw_groups:
    cards.append(group_card(g, 'r', 3))
pre_js = 'const PRE = ' + json.dumps(PRE, ensure_ascii=False) + ';\nfor (const g in PRE) preselect(g, PRE[g]);'

n = len(prev_groups) + len(redraw_groups)
page = f'''<!DOCTYPE html>
<html lang="zh"><head><meta charset="utf-8"/>
<title>全量 66 组最终选择（40 已选 + 26 重画，双线宽对比）</title>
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
  .row2 {{ display: flex; gap: 10px; margin-top: 6px; align-items: flex-start; }}
  .cell {{ display: flex; flex-direction: column; gap: 2px; }}
  .lbl {{ font-size: 11px; color: #9ca3af; }}
  .solid {{ width: 120px; height: auto; }}
  .src {{ width: 190px; height: auto; border: 1px solid #e5e7eb; border-radius: 4px; }}
  .lore {{ font-size: 13px; color: #6b7280; margin: -4px 0 10px; }}
  .notebox {{ margin: 0 0 10px; }}
  .note {{ width: 640px; max-width: 100%; padding: 7px 10px; font-size: 14px;
          border: 1.5px solid #f59e0b; border-radius: 6px; outline: none; }}
</style></head><body>
<div id="bar">
  <b>全量 66 组最终选择（前 40 组已预选可改）</b>
  <span class="tab on" data-sw="05" onclick="setSw('05')">线宽 0.5</span>
  <span class="tab" data-sw="025" onclick="setSw('025')">线宽 0.25（试）</span>
  <span id="count">已选 0 / {n}</span>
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
  document.getElementById('count').textContent = `已选 ${{n}} / {n}`;
}}
function preselect(g, c) {{
  state[g] = {{choice: String(c), redraw: false}};
  document.querySelectorAll(`.opt[data-g="${{g}}"]`).forEach(o => o.classList.toggle('sel', o.dataset.c === String(c)));
  const b = document.getElementById('b-' + g);
  b.className = 'badge sel';
  b.textContent = '候选 ' + c;
  upd();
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
  document.getElementById('n-' + g).style.display = state[g].redraw ? 'block' : 'none';
  upd();
}}
function setNote(g, v) {{
  state[g] = state[g] || {{}};
  state[g].note = v;
}}
function payload() {{
  const picks = {{}};
  for (const g in state) if (state[g].choice || state[g].redraw)
    picks[g] = state[g].redraw
      ? Object.assign({{redraw: true}}, state[g].note ? {{note: state[g].note}} : {{}})
      : {{choice: Number(state[g].choice)}};
  const v = document.querySelector('input[name="sw"]:checked');
  return {{picks, total: {n}, stroke_vote: v ? v.value : null}};
}}
async function save() {{
  const st = document.getElementById('status');
  try {{
    const r = await fetch('/save?out=picks-final', {{method: 'POST', headers: {{'Content-Type': 'application/json'}}, body: JSON.stringify(payload())}});
    st.textContent = r.ok ? '✔ 已保存到 picks-final.json' : '保存失败';
  }} catch (e) {{
    st.textContent = '后端不可达，已改为导出 JSON';
    download();
  }}
}}
function download() {{
  const blob = new Blob([JSON.stringify(payload(), null, 1)], {{type: 'application/json'}});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'picks-final.json';
  a.click();
}}
{pre_js}
</script></body></html>'''

page = page.replace('-sw{{SW}}.png', '-sw05.png') if '-sw{{SW}}.png' in page else page
import re
page = re.sub(r'-sw\{SW\}\.png', '-sw05.png', page)
out = '/tmp/icon-ref/final-select.html'
open(out, 'w').write(page)
print(f'{out}: {n} groups ({len(prev_groups)} prev + {len(redraw_groups)} redraw)')
