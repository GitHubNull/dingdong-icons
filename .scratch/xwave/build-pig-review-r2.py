#!/usr/bin/env python3
"""猪 serious 重画评审 R2：4 候选（无嘴线版）+ 现行版对照，POST /save?out=picks-pig-r2.json。"""
import os

PROMPT = ('白描线稿……画一只小猪的侧面头颈像，头型圆润饱满，神态安静憨厚端庄：猪首侧面轮廓一笔、'
          '小而圆的贴头耳（绝对不要宽大立耳）、圆鼻，头部轮廓内部除一只眼睛外完全留白，'
          '绝对不要嘴线、不要微笑弧线、不要鼻孔细节。一只眼睛用橙黄色(#f59e0b)实心圆点画出，位置在头部侧面偏上。')

CARDS = []
for i in (1, 2, 3, 4):
    CARDS.append({
        'id': f'v{i}', 'name': f'候选 {i}',
        'src': f'/p2-pig-serious-{i}.png',
        'line': f'/png/p2-pig-serious-{i}-line-sw025.png',
        'solid': f'/png/p2-pig-serious-{i}-solid-sw025.png',
        'real': f'/png/p2-pig-serious-{i}-line24.png',
    })
CARDS.append({
    'id': 'old', 'name': '现行版（已落盘）', 'src': '',
    'line': '/png/old-pig-line.png', 'solid': '/png/old-pig-solid.png', 'real': '',
})

cards_html = []
for c in CARDS:
    src = (f'<div class="srcbox"><div class="srclabel">源图（悬停看提示词）</div>'
           f'<img class="src" src="{c["src"]}" title="{PROMPT}"/></div>') if c['src'] else \
          '<div class="srcbox"><div class="srclabel">对照：现落盘的 dd-zodiac-pig</div></div>'
    real = (f'<div class="realrow"><span class="rlabel">24px 实尺寸</span>'
            f'<img src="{c["real"]}" style="width:24px;height:24px"/></div>') if c['real'] else ''
    cards_html.append(f'''
<div class="card" id="c-{c['id']}">
  <div class="cname">{c['name']}</div>
  {src}
  <div class="pair">
    <div><div class="plabel">线性 · 0.25</div><img src="{c['line']}"/></div>
    <div><div class="plabel">实心</div><img src="{c['solid']}"/></div>
  </div>
  {real}
  <label class="pick"><input type="radio" name="pick" value="{c['id']}" onchange="choose('{c['id']}')"/> 选定这枚</label>
  <div class="notebox" id="n-{c['id']}" style="display:none">
    <input class="note" id="note-{c['id']}" placeholder="评审建议（哪里还要改）" oninput="setNote('{c['id']}')"/>
  </div>
</div>''')

ids = ['v1', 'v2', 'v3', 'v4', 'old']
page = f'''<!DOCTYPE html><html lang="zh"><head><meta charset="utf-8"/>
<title>猪 · 严肃 重画评审 R2</title>
<style>
body{{font-family:"Noto Sans CJK SC","WenQuanYi Micro Hei",sans-serif;background:#f3f4f6;margin:0;padding:16px}}
h1{{font-size:18px;margin:4px 0 2px}} .sub{{color:#666;font-size:13px;margin-bottom:14px}}
.grid{{display:flex;flex-wrap:wrap;gap:14px}}
.card{{background:#fff;border-radius:10px;padding:12px;width:340px;box-shadow:0 1px 3px rgba(0,0,0,.08)}}
.cname{{font-weight:700;font-size:15px;margin-bottom:8px}}
.srcbox{{margin-bottom:8px}} .srclabel{{font-size:12px;color:#888;margin-bottom:4px}}
img.src{{width:190px;height:190px;object-fit:contain;border:1px dashed #ccc;border-radius:6px;background:#fff}}
.pair{{display:flex;gap:14px;align-items:flex-start}}
.pair img{{width:150px;height:150px;object-fit:contain}}
.plabel{{font-size:12px;color:#888;text-align:center}}
.realrow{{display:flex;align-items:center;gap:8px;margin-top:6px}}
.rlabel{{font-size:12px;color:#888}}
.pick{{display:block;margin-top:8px;font-size:14px;cursor:pointer}}
.notebox{{margin-top:6px}} .note{{width:95%;padding:6px;border:1px solid #ddd;border-radius:6px}}
button{{margin-top:16px;padding:10px 22px;font-size:15px;background:#16a34a;color:#fff;border:0;border-radius:8px;cursor:pointer}}
#status{{margin-top:8px;font-size:14px}}
</style></head><body>
<h1>猪 · 严肃（dd-zodiac-pig）重画评审 R2</h1>
<div class="sub">R1 被否（猥琐/搞笑）→ R2 去掉嘴线弧线与鼻孔细节、头型更圆、眼睛抬高、神态安静憨厚。4 枚新候选，线宽 0.25，含源图与现行版对照。</div>
<div class="grid">{''.join(cards_html)}</div>
<button onclick="save()">提交选择</button><div id="status"></div>
<script>
const P = {{}};
function choose(id) {{
  for (const c of {ids!r}) document.getElementById('n-'+c).style.display = 'none';
  if (id !== 'old') document.getElementById('n-'+id).style.display = 'block';
  P.pick = id;
}}
function setNote(id) {{ P.note = document.getElementById('note-'+id).value; }}
function save() {{
  if (!P.pick) {{ document.getElementById('status').textContent = '请先选定一枚'; return; }}
  fetch('/save?out=picks-pig-r2.json', {{method:'POST', body: JSON.stringify(P)}})
    .then(r => r.text()).then(t => document.getElementById('status').textContent = '已提交：' + t);
}}
</script></body></html>'''

open('/tmp/icon-ref/pig-review-r2.html', 'w').write(page)
print('/tmp/icon-ref/pig-review-r2.html')
