#!/usr/bin/env python3
"""按 picks-final + picks-r2 落盘 66 枚：0.25 线宽组装 → assets/icons + assets/icons/solid。"""
import json
import os
import shutil
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = '/home/wgh/dev/vue_dev/dingdong-icons'
REF = '/tmp/icon-ref'
AP = f'{ROOT}/.qoder/skills/lineart-icon-pipeline/scripts/auto-compose.mjs'

picks = dict(json.load(open(f'{HERE}/picks-final.json'))['picks'])
picks.update(json.load(open(f'{HERE}/picks-r2.json'))['picks'])
r2_groups = {l.split('|')[0] for l in open(f'{HERE}/r2-jobs.txt') if l.strip()}
r_groups = {l.split('|')[0] for l in open(f'{HERE}/r-jobs.txt') if l.strip()}

ZODIAC = {'rat','ox','tiger','rabbit','dragon','snake','horse','goat','monkey','rooster','dog','pig'}

def src_json(g, c):
    if g in r2_groups:
        return f'{REF}/r2auto-r2-{g}-{c}.json'
    if g in r_groups:
        return f'{REF}/rauto-r-{g}-{c}.json'
    return f'{REF}/x-auto-x-{g}-{c}.json'

def icon_name(g):
    role, temp = g.rsplit('-', 1)
    prefix = 'dd-zodiac' if role in ZODIAC else 'dd-sjh'
    return f'{prefix}-{role}' + ('' if temp == 'serious' else f'-{temp}')

os.makedirs(f'{REF}/land', exist_ok=True)
landed, errors = [], []
for g, v in sorted(picks.items()):
    if v.get('redraw'):
        errors.append((g, 'still redraw'))
        continue
    name = icon_name(g)
    j = src_json(g, v['choice'])
    if not os.path.exists(j):
        errors.append((g, f'missing {j}'))
        continue
    r = subprocess.run(['node', AP, j, f'{REF}/land/{name}', '--stroke', '0.25'],
                       capture_output=True, text=True)
    if r.returncode != 0:
        errors.append((g, r.stderr[-200:]))
        continue
    shutil.copy(f'{REF}/land/{name}-line.svg', f'{ROOT}/assets/icons/{name}.svg')
    shutil.copy(f'{REF}/land/{name}-solid.svg', f'{ROOT}/assets/icons/solid/{name}.svg')
    landed.append(name)

print(f'landed {len(landed)}/66')
for e in errors:
    print('ERR', e)
