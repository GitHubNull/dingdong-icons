#!/usr/bin/env python3
"""R 波（26 组重画）jobs：x-jobs 模板 + 按物种特征强化（cute 批"圆头 blob"教训：特征件必须写到脸上）。"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
REDRAW = ['dog-serious', 'dragon-cute', 'dragon-elegant', 'dragon-serious', 'goat-cute',
          'horse-cute', 'jiuweihu-cute', 'jiuweihu-serious', 'kuafu-cute', 'kuafu-elegant',
          'kuafu-serious', 'monkey-cute', 'nvwa-cute', 'nvwa-serious', 'pangu-elegant',
          'pangu-serious', 'pig-serious', 'qiongqi-cute', 'rat-cute', 'snake-serious',
          'taotie-elegant', 'xingtian-cute', 'xingtian-serious', 'zhulong-cute',
          'zhulong-elegant', 'zhulong-serious']

BASE = ('白描线稿，极简构图，纯黑色细线条，均匀线宽，无填充色块，全身不超过6笔大弧线，'
        '大面积留白，线条间距至少占画面宽度的五分之一，主体占画面60%，居中，1:1构图，'
        '不要排线、不要纹理、不要阴影、不要细密胡须。')

EYE = {
    'serious': '一只眼睛用橙黄色(#f59e0b)实心圆点画出，圆点直径约为线条宽度的3倍，位置在头部侧面眉弓下方。',
    'cute': '双眼都用橙黄色(#f59e0b)实心圆点对称画出，圆点直径约为线条宽度的3倍。',
    'elegant': '一只眼睛用橙黄色(#f59e0b)实心圆点画出，圆点直径约为线条宽度的3倍，位置在头部侧上方。',
}

COMP = {
    'serious': '画{subj}的侧面头颈像：{feat}，头部轮廓内部除眼睛外完全留白。',
    'cute': '画{subj}的萌系大头正面像：{feat}，对称构图，特征必须清晰可辨。',
    'elegant': '画{subj}的全身侧面像，修长舒展的剪影构图：{feat}。',
}

# 26 组各自的特征件（针对首轮被否决的结构弱点补强）
FEAT = {
    'dog-serious': ('一只狗', '狗首侧面轮廓一笔、垂耳一片、尖吻、鼻端小圆鼻'),
    'dragon-cute': ('一只中国龙', '圆头、头顶小鹿角一对、吻部弧线、鼻旁小须一根'),
    'dragon-elegant': ('一只中国龙', '龙首轮廓一笔、鹿角一对、蛇颈长身一笔、长须一根'),
    'dragon-serious': ('一只中国龙', '龙首轮廓一笔、鹿角一对、蛇颈一笔、长须一根、额顶脊线一笔'),
    'goat-cute': ('一只山羊', '圆头、弯角一对、短山羊胡一笔'),
    'horse-cute': ('一匹马的头部', '尖耳、长脸、额发一笔、吻部弧线'),
    'jiuweihu-cute': ('一只九尾狐', '圆头、尖耳一对、九条尾巴三笔大弧线'),
    'jiuweihu-serious': ('一只九尾狐', '狐首侧面轮廓一笔、尖耳一对、九尾三笔大弧线'),
    'kuafu-cute': ('巨人夸父', '大头人身、粗壮手臂一笔、手拄木杖'),
    'kuafu-elegant': ('巨人夸父', '奔跑全身剪影一笔、大步迈开、手拄木杖一笔'),
    'kuafu-serious': ('巨人夸父', '躯干轮廓一笔、手臂前伸、手拄木杖一笔'),
    'monkey-cute': ('一只猴子', '心形脸、圆耳一对、吻部凸起弧线'),
    'nvwa-cute': ('女娲人首蛇身', '人脸圆头、蛇身盘绕一笔'),
    'nvwa-serious': ('女娲人首蛇身', '人脸侧面轮廓一笔、蛇身盘绕一笔'),
    'pangu-elegant': ('巨人盘古', '立姿全身剪影一笔、巨斧一笔'),
    'pangu-serious': ('巨人盘古', '躯干轮廓一笔、巨斧一笔、昂首'),
    'pig-serious': ('一只猪', '猪首侧面轮廓一笔、大圆耳、圆鼻、嘴线弧线'),
    'qiongqi-cute': ('穷奇', '虎形圆头、牛角一对、背上一笔大弧线示意双翼'),
    'rat-cute': ('一只老鼠', '圆头、双圆耳、尖吻、两颗大门牙'),
    'snake-serious': ('一条眼镜蛇', '昂首轮廓一笔、颈部皮褶张开如扇一笔、吐信一笔'),
    'taotie-elegant': ('饕餮兽首', '兽首正面轮廓一笔、双角一对、巨口弧线一笔'),
    'xingtian-cute': ('刑天无头巨人', '无头圆躯干、双乳位置两眼、执盾握斧一笔'),
    'xingtian-serious': ('刑天无头巨人', '无头躯干一笔、执盾握斧一笔'),
    'zhulong-cute': ('烛龙人面蛇身', '人脸圆头、蛇身盘绕一笔'),
    'zhulong-elegant': ('烛龙人面蛇身', '人脸侧面一笔、蛇身长盘绕一笔'),
    'zhulong-serious': ('烛龙人面蛇身', '人脸侧面轮廓一笔、纵目、蛇身盘绕一笔'),
}

lines = []
for g in REDRAW:
    temp = g.rsplit('-', 1)[1]
    subj, feat = FEAT[g]
    lines.append(f'{g}|{BASE}{COMP[temp].format(subj=subj, feat=feat)}{EYE[temp]}')

out = os.path.join(HERE, 'r-jobs.txt')
open(out, 'w').write('\n'.join(lines) + '\n')
print(f'{len(lines)} redraw jobs -> {out}')
