"""The magnetic memo board assortment photographed at the B1 branch in April 2026."""
from math import cos, pi, sin
from pathlib import Path
import sys

import bpy
from mathutils import Vector

here = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(here.parents[2] / 'tools'))
import blender_shop_mesh as mesh


def rounded(x, z, w, h, r):
    points = []
    for k, (cx, cz) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
        for i in range(4):
            a = (k + i / 3) * pi / 2
            points.append((x + cx * (w / 2 - r) + r * cos(a), z + cz * (h / 2 - r) + r * sin(a)))
    return points


def panel(name, outline, d, thick, color):
    n = len(outline)
    vertices = [(x, depth, z) for depth in (d, d + thick) for x, z in outline]
    faces = [tuple(range(n)), tuple(reversed(range(n, 2*n)))]
    faces.extend((i, n+i, n+(i+1)%n, (i+1)%n) for i in range(n))
    return mesh.piece(name, vertices, faces, color)


def button(name, x, d, z, radius, color):
    mesh.rod(name, [(x, d, z), (x, d+.004, z)], radius, color, 14)


def add_boards():
    root = bpy.data.collections['DaisoStationeryEndcap']
    section = bpy.data.collections.new('사무보드 · 자석 메모판과 선반 앞 철사')
    root.children.link(section)
    mesh.group = section
    for color in ['wire','paper','shadow','steel','ivory','salmon','rose','mat','ice','ink']:
        mesh.palette[color] = bpy.data.materials[color]
    mesh.palette['sunflower'] = mesh.material('sunflower','EDBD26')
    mesh.palette['charcoal'] = mesh.material('board-charcoal','343939')

    # Shelf and bent-wire dividers register against the gondola rather than floating.
    h = 1.39
    mesh.block('얇은 철판 선반', -.114, .135, h-.019, .81, .268, .019, 'ivory')
    mesh.block('선반 앞 레일', -.114, .267, h-.026, .81, .012, .029, 'steel')
    for x in [-.37,-.11,.15]:
        mesh.rod('앞으로 넘어지지 않게 받치는 철사', [
            (x-.061,.245,h), (x-.061,.265,h+.057), (x-.054,.267,h+.065),
            (x+.054,.267,h+.065), (x+.061,.265,h+.057), (x+.061,.245,h)
        ],.003,'wire',8)

    for i, (x, frame, writing) in enumerate([(-.37,'sunflower','paper'),(-.11,'steel','charcoal'),(.15,'ice','paper')]):
        for copy, d in enumerate([.166,.198]):
            z=h+.108+.008*(1-copy)
            panel('메모판 둥근 외곽', rounded(x,z,.24,.208,.016),d,.011,frame)
            panel('매끄러운 필기 면', rounded(x,z,.22,.179,.011),d+.011,.002,writing)
            if i == 0:
                crown = [(x-.112,z+.082),(x-.109,z+.104),(x-.08,z+.107),
                         (x-.031,z+.122),(x,z+.125),(x+.035,z+.122),
                         (x+.082,z+.107),(x+.11,z+.103),(x+.112,z+.081)]
                panel('노란색 곡선 상단과 빨간 원형 장식',crown,d+.01,.004,frame)
                button('상단 빨간 장식',x,d+.014,z+.106,.009,'salmon')
                for k, col in enumerate(['rose','salmon','sunflower']):
                    xx=x+.092-.009*(k%2); zz=z-.042+k*.023
                    panel('작은 하트 인쇄',[(xx-.006,zz+.002),(xx-.003,zz+.005),(xx,zz+.002),
                          (xx+.003,zz+.005),(xx+.006,zz+.002),(xx,zz-.005)],d+.014,.0006,col)
                mesh.block('보드마카 받침 홈',x,d+.025,z-.087,.173,.032,.009,frame)
                mesh.rod('마카 몸통',[(x-.064,d+.026,z-.077),(x+.064,d+.026,z-.077)],.0054,'paper',8)
                mesh.rod('마카 뚜껑',[(x+.041,d+.026,z-.077),(x+.066,d+.026,z-.077)],.0062,'shadow',8)
            elif i == 1:
                mesh.block('포장 앞면의 하얀 상품 띠',x,d+.014,z+.038,.21,.002,.040,'paper')
                for j,w in enumerate([.085,.052]):
                    mesh.block('포장 인쇄줄',x-.051,d+.016,z+.062-j*.010,w,.001,.003,'ink')
                button('미니 블랙보드 노란 자석',x+.068,d+.014,z-.047,.012,'sunflower')
            else:
                for dx in [.056,.086]:
                    button('원형 노란 보드 자석',x+dx,d+.014,z+.059,.014,'sunflower')
                mesh.block('흰색 상품 스티커',x-.057,d+.014,z-.020,.081,.002,.051,'ivory')
                for j in range(4):
                    mesh.block('스티커 인쇄줄',x-.058,d+.016,z+.017-j*.008,.058-.006*j,.001,.002,'wire')
    for obj in section.objects:
        obj.location += Vector(root['origin'])
    section['evidence'] = 'https://noopy0402.tistory.com/464 · 사무보드/마카 진열 사진. 폭, 수량, 지점 내 위치는 게임용 재구성.'
