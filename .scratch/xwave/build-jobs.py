#!/usr/bin/env python3
"""生成 X 波（全量重制 66 枚）jobs 文件：name|prompt，每枚 --count 2。"""
import os

OUT = os.path.join(os.path.dirname(__file__), 'x-jobs.txt')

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
    'cute': '画{subj}的萌系大头正面像：{feat}，对称构图。',
    'elegant': '画{subj}的全身侧面像，修长舒展的剪影构图：{feat}。',
}

ZODIAC = {
    'rat': ('一只老鼠', '弓背侧影一笔、双圆耳、尖吻、拖地长尾'),
    'ox': ('一只牛', '牛头侧面轮廓一笔、双角一对、圆耳、宽鼻'),
    'tiger': ('一只老虎', '虎首侧面轮廓一笔、圆耳、额头王字纹、张口弧线'),
    'rabbit': ('一只兔子', '兔首侧面轮廓一笔、双长耳'),
    'dragon': ('一只中国龙', '龙首轮廓一笔、鹿角一对、蛇颈一笔、长须一根'),
    'snake': ('一条眼镜蛇', '昂首轮廓一笔、S形蛇身一笔、吐信一笔'),
    'horse': ('一匹马', '马头侧面轮廓一笔、尖耳、长脸、鬃毛一笔'),
    'goat': ('一只山羊', '羊首侧面轮廓一笔、弯角一对、短须一笔'),
    'monkey': ('一只猴子', '猴首侧面轮廓一笔、心形脸、圆耳'),
    'rooster': ('一只公鸡', '头颈轮廓一笔、鸡冠一笔、尖喙'),
    'dog': ('一只狗', '狗首侧面轮廓一笔、垂耳、尖吻'),
    'pig': ('一只猪', '猪首侧面轮廓一笔、大圆耳、圆鼻'),
}

SHANHAIJING = {
    'jiuweihu': ('一只九尾狐', '狐狸侧影轮廓一笔、双尖耳、九条尾巴只用三笔大弧线概括'),
    'taotie': ('饕餮兽首', '正面轮廓一笔、双角一对、巨口弧线一笔'),
    'zhulong': ('烛龙人面蛇身', '人脸侧面轮廓一笔、蛇身盘绕一笔'),
    'jingwei': ('精卫鸟', '侧影一笔、长喙、头顶羽冠'),
    'xingtian': ('刑天无头巨人', '无头躯干一笔、双乳画成眼睛、执盾握斧一笔'),
    'baize': ('白泽神兽', '侧面轮廓一笔、羊角一对、背上一笔大弧线示意双翼'),
    'kuafu': ('夸父巨人', '奔跑侧面剪影一笔、手拄木杖一笔'),
    'nvwa': ('女娲人首蛇身', '人脸侧面一笔、蛇身盘绕一笔'),
    'pangu': ('盘古巨人', '立姿剪影一笔、巨斧一笔'),
    'qiongqi': ('穷奇', '虎形轮廓一笔、牛角一对、背上一笔大弧线示意双翼'),
}

lines = []
for group in (ZODIAC, SHANHAIJING):
    for name, (subj, feat) in group.items():
        for temp in ('serious', 'cute', 'elegant'):
            eye = EYE[temp]
            if name == 'xingtian':
                eye = ('双乳位置用两个橙黄色(#f59e0b)实心圆点画出，圆点直径约为线条宽度的3倍。'
                       if temp != 'cute' else EYE['cute'])
            comp = COMP[temp].format(subj=subj, feat=feat)
            lines.append(f'{name}-{temp}|{BASE}{comp}{eye}')

with open(OUT, 'w') as f:
    f.write('\n'.join(lines) + '\n')
print(f'{len(lines)} jobs -> {OUT}')
