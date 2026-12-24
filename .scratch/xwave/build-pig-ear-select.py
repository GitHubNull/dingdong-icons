#!/usr/bin/env python3
"""猪耳朵纤细化最终评审：c4 大竖耳 / c5 小竖耳 / orig 保留原版，POST /save?out=picks-pig-ear.json。"""
CARDS = [
    {'id': 'c4', 'name': '候选 A：竖耳（较大）', 'line': '/png/cand-c4.png', 'solid': '/png/cand-c4-solid.png', 'real': '/png/cand-c4-24.png'},
    {'id': 'c5', 'name': '候选 B：竖耳（较小）', 'line': '/png/cand-c5.png', 'solid': '/png/cand-c5-solid.png', 'real': '/png/cand-c5-24.png'},
    {'id': 'orig', 'name': '保留原版（大圆耳）', 'line': '/png/cand-orig.png', 'solid': '/png/old-pig-solid.png', 'real': ''},
]

cards_html = []
for c in CARDS:
    real = (f'<div class="realrow"><span class="rlabel">24px 实尺寸</span>'
            f'<img src="{c["real"]}" style="width:24px;height:24px"/></div>') if c['real'] else ''
    cards_html.append(f'''
<div class="card" id="c-{c['id']}">
  <div class="cname">{c['name']}</div>
  <div class="pair">
    <div><div class="plabel">线性 · 0.25</div><img src="{c['line']}"/></div>
    <div><div class="plabel">实心</div><img src="{c['solid']}"/></div>
  </div>
  {real}
  <label class="pick"><input type="radio" name="pick" value="{c['id']}" onchange="choose('{c['id']}')"/> 选定这枚</label>
  <div class="notebox" id="n-{c['id']}" style="display:none">
    <input class="note" id="note-{c['id']}" placeholder="评审建议（耳朵还要怎么调）" oninput="setNote('{c['id']}')"/>
  </div>
</div>''')

ids = ['c4', 'c5', 'orig']
page = f'''<!DOCTYPE html><html lang="zh"><head><meta charset="utf-8"/>
<title>猪耳朵纤细化 · 最终评审</title>
<style>
body{{font-family:"Noto Sans CJK SC","WenQuanYi Micro Hei",sans-serif;background:#f3f4f6;margin:0;padding:16px}}
h1{{font-size:18px;margin:4px 0 2px}} .sub{{color:#666;font-size:13px;margin-bottom:14px}}
.grid{{display:flex;flex-wrap:wrap;gap:14px}}
.card{{background:#fff;border-radius:10px;padding:12px;width:340px;box-shadow:0 1px 3px rgba(0,0,0,.08)}}
.cname{{font-weight:700;font-size:15px;margin-bottom:8px}}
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
<h1>猪 · 严肃 耳朵纤细化（dd-zodiac-pig）</h1>
<div class="sub">现行已恢复为原版大圆耳。以下两个候选只改耳朵：大耳换成清晰可辨的竖立纤细耳（A 较大 / B 较小），头背线顺势抚平，其余笔画与原版逐字节一致。选定后我才落盘。</div>
<div class="grid">{''.join(cards_html)}</div>
<button onclick="save()">提交选择</button><div id="status"></div>
<script>
const P = {{}};
function choose(id) {{
  for (const c of {ids!r}) document.getElementById('n-'+c).style.display = 'none';
  if (id !== 'orig') document.getElementById('n-'+id).style.display = 'block';
  P.pick = id;
}}
function setNote(id) {{ P.note = document.getElementById('note-'+id).value; }}
function save() {{
  if (!P.pick) {{ document.getElementById('status').textContent = '请先选定一枚'; return; }}
  fetch('/save?out=picks-pig-ear.json', {{method:'POST', body: JSON.stringify(P)}})
    .then(r => r.text()).then(t => document.getElementById('status').textContent = '已提交：' + t);
}}
</script></body></html>'''

open('/tmp/icon-ref/pig-ear-select.html', 'w').write(page)
print('/tmp/icon-ref/pig-ear-select.html')
