"""Public-side lobby, panelled returns and check-in fixtures from the branch visit."""
from math import cos, pi, sin
import bpy


def furnish(bank,mesh,box,moulding,material,here):
    texture=bpy.data.images.load(str(here/'lobby-finishes.jpg'))
    texture.pack()
    board=bpy.data.materials.new('강남점 현관 · 패턴 타일과 접수 안내')
    board.use_nodes=True
    board.diffuse_color=(1,1,1,1)
    tex=board.node_tree.nodes.new('ShaderNodeTexImage');tex.image=texture
    bs=board.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Roughness'].default_value=.56
    board.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])

    def art(name,quad,rect):
        ob=mesh(name,quad,[(0,1,2,3)],'FFFFFF')
        ob.data.materials[0]=board
        uv=ob.data.uv_layers.new(name='LobbyFinish')
        l,t,r,b=rect
        for pt,(x,y) in zip(uv.data,[(l,b),(r,b),(r,t),(l,t)]):
            pt.uv=(x/1536,1-y/1024)
        return ob

    # Individual tile edges remain editable. The artwork includes grout, grain, patina
    # and foot shadows in store coordinates. Scene lighting still applies when walking.
    for j in range(8):
        for i in range(14):
            x=-2.48+4.96*i/14;y=-.44+2.85*j/8
            w=4.96/14;h=2.85/8
            art('패턴 석재 · 현관 타일',[(x,y,.038),(x+w,y,.038),(x+w,y+h,.038),(x,y+h,.038)],
                (i*96,(7-j)*96,(i+1)*96,(8-j)*96))
    for side in [-1,1]:
        x=side*2.48
        length=1.23 if side>0 else 1.96
        middle=length/2-.06
        box('전실 옆면 짙은 청록 목판',x,middle,.035,.10,length,2.68,'343D3E')
        for z,h,w,tone in [(.036,.13,.16,'212829'),(.166,.055,.14,'56605F'),(.222,.033,.135,'414A4A'),
                              (2.53,.066,.14,'242B2B'),(2.596,.05,.18,'536060'),(2.646,.065,.21,'343B3B')]:
            box('측벽 연속 걸레받이와 코니스',x,middle,z,w,length,h,tone)
        for j in range(2 if side>0 else 3):
            y=.24+j*.63
            for yy in [y-.25,y+.25]:
                box('측벽 세로 몰딩',x-side*.061,yy,.40,.020,.027,1.95,'596360')
            for z in [.40,2.32]:
                box('측벽 가로 몰딩',x-side*.061,y,z,.020,.53,.028,'596360')
    # Only the left-hand return closes behind the terminals. The centre lane stays open.
    box('대기 단말기 뒤 낮은 폭의 벽',-1.76,1.87,.035,1.34,.12,2.65,'353E3E')
    for z,w,h,tone in [(.035,.18,.15,'232B2C'),(.185,.16,.048,'535C59'),(2.55,.16,.047,'545E59'),(2.60,.20,.078,'263031')]:
        box('안쪽 벽의 몰딩',-1.76,1.855,z,1.36,w,h,tone)

    for x in [-2.09,-1.48]:
        for z,w,h,d,tone in [(0.039,.39,.045,.34,'252A2B'),(.084,.26,.91,.19,'323739'),
                               (.99,.33,.11,.21,'222527'),(1.1,.37,.52,.15,'292D30')]:
            box('현장 접수 키오스크',x,1.60,z,w,d,h,tone)
        art('대기등록 단말 화면',[(x-.15,1.521,1.17),(x+.15,1.521,1.17),
            (x+.15,1.521,1.46),(x-.15,1.521,1.46)],(353,782,894,1022))
        box('단말기 앞 결제구',x,1.495,1.04,.15,.04,.028,'788388')
    # The framed posters in the source are too small to reproduce. Use understated
    # layered brass frames and original neutral inserts at the same approximate scale.
    for x,w in [(-2.09,.36),(-1.56,.48)]:
        box('벽 액자 황동 테',x,1.793,1.86,w,.036,.48,'9F8864')
        box('액자 띠의 음영',x,1.77,1.88,w-.04,.022,.44,'4E463A')
        box('액자 속지',x,1.755,1.905,w-.08,.02,.39,'B5A68E')
        for j,ww in enumerate([.16,.22,.19]):
            box('액자 속지의 인쇄',x,1.743,2.17-j*.026,ww,.003,.008,'786B5D')

    # Right-hand podium projects in front of two raised panels and a brass lip.
    box('접수대 기단 그림자',2.04,.83,.038,.76,.59,.035,'222726')
    moulding('접수대 이중 패널',2.04,.608,.20,.50,.022,.61,'64706C')
    box('접수대 상판 황동선',2.04,.83,1.021,.73,.53,.012,'A6936A')
    for x in [1.84,2.17]:
        box('카운터 POS 밑판',x,.80,1.048,.17,.16,.014,'242B2C')
        box('카운터 POS 기둥',x,.83,1.062,.036,.04,.15,'495150')
        box('카운터 POS 외함',x,.82,1.182,.198,.034,.145,'272D2E')
        box('카운터 POS 화면',x,.799,1.20,.173,.003,.110,'778E98')
    # Align guide with the existing painted face. Its two brass rings clear the frame.
    art('대기 안내판 인쇄', [(-2.37,-.048,.652),(-1.97,-.048,.652),
        (-1.97,-.048,1.306),(-2.37,-.048,1.306)],(3,781,335,1021))
    for x in [-2.32,-2.02]:
        box('안내판 위쪽 황동 고리',x,-.055,1.292,.011,.025,.045,'B89E6B')
    # Tip the tablet artwork with the same incline as its native mount.
    def pt(x,z):
        return (2.38+x,.218+(z-1.07)*.53-.008,z)
    art('대기 등록 태블릿 · 번호 입력 화면',[pt(-.145,1.038),pt(.145,1.038),
        pt(.145,1.21),pt(-.145,1.21)],(353,782,894,1022))

    box('전실의 낮은 목재 천장',0,1.26,2.72,4.98,2.63,.07,'35302D')
    for y in [.3,.85,1.65,2.35]:
        box('천장 판 이음',0,y,2.715,4.72,.012,.014,'252423')
    for x in [-1.87,-.98,.97,1.87]:
        for y in [.4,1.79]:
            for r,z,tone,lit in [(.068,2.711,'554F46',False),(.052,2.706,'FFF3C5',True)]:
                mesh('작은 매입등의 렌즈와 테',[(x+r*cos(2*pi*i/12),y+r*sin(2*pi*i/12),z) for i in range(12)],
                     [tuple(reversed(range(12)))],tone,lit)
    box('사각 천장형 냉난방기 틀',0,1.14,2.677,.82,.72,.038,'C4BDAA')
    box('냉난방기 안쪽 그릴',0,1.14,2.669,.68,.57,.012,'726C61')
    for i in range(12):
        box('흡입구 라멜라',0,.893+i*.044,2.663,.57,.018,.009,'A8A292')
