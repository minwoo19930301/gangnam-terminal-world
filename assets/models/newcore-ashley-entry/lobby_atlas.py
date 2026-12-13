"""Generate the authored lobby finish plate. Run with uv run --with pillow --with numpy."""
from math import cos, pi, sin
from pathlib import Path
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

here=Path(__file__).resolve().parent
rng=random.Random(41)
size=96
img=Image.new('RGB',(1536,1024),'white')
patterns=['flower','diamond','lattice','corners','wheel','leaves','stripes','star','plain']
tones=[(205,183,154),(187,160,131),(211,196,168),(177,163,145),(199,173,142)]
inks=[(139,116,97),(148,126,100),(153,127,111),(118,125,118),(171,131,95)]
def motif(kind,paper,ink):
    tile=Image.new('RGB',(size,size),paper);d=ImageDraw.Draw(tile);c=48
    def polar(r,a):return (c+cos(a)*r,c+sin(a)*r)
    if kind in ('flower','wheel','leaves','star'):
        n={'flower':8,'wheel':12,'leaves':4,'star':8}[kind]
        for i in range(n):
            a=i*2*pi/n
            d.polygon([polar(7,a),polar(25,a-.17),polar(43,a),polar(26,a+.17)],fill=ink)
            if kind=='flower':d.ellipse([polar(37,a)[0]-3,polar(37,a)[1]-3,polar(37,a)[0]+3,polar(37,a)[1]+3],fill=paper)
        d.ellipse((42,42,54,54),fill=ink)
    if kind in ('corners','leaves','diamond'):
        for x,y in [(0,0),(0,96),(96,0),(96,96)]:
            for r in [15,24,28]:
                d.ellipse((x-r,y-r,x+r,y+r),outline=ink,width=2)
    if kind=='diamond':
        for r in (20,24,42):
            pts=[polar(r,i*pi/2) for i in range(4)]
            d.line(pts+[pts[0]],fill=ink,width=3)
    if kind in ('stripes','lattice'):
        for x in range(-96,98,22):
            d.line((x,0,x+96,96),fill=ink,width=7 if kind=='stripes' else 2)
            if kind=='lattice':d.line((x,96,x+96,0),fill=ink,width=3)
    if kind!='plain':
        d.rectangle((2,2,93,93),outline=ink,width=1)
    return tile
# An uninterrupted 14 by 8 run. The two dark front rows and side returns frame the carpet.
for j in range(8):
    for i in range(14):
        p=rng.choice(tones);ink=rng.choice(inks);edge=i in (0,13) or j in (0,7)
        tile=motif('plain' if edge else rng.choice(patterns),rng.choice([(108,97,86),(116,99,85),(124,109,96)]) if edge else p,ink)
        img.paste(tile,(i*size,j*size));d=ImageDraw.Draw(img)
        d.line((i*size,j*size,(i+1)*size-1,j*size),fill=(114,105,95),width=2)
        d.line((i*size,j*size,i*size,(j+1)*size-1),fill=(114,105,95),width=2)
# Stone wear, pits and contact shading around the podium and posts.
randomfield=np.random.default_rng(9)
w,h=14*size,8*size
noise=randomfield.normal(0,2.8,(h,w))
for spacing,gain in [(12,2.3),(50,3.1),(120,2.4)]:
    field=Image.fromarray(randomfield.integers(1,253,(h//spacing+2,w//spacing+2),dtype=np.uint8))
    noise+=(np.asarray(field.resize((w,h),Image.Resampling.BICUBIC)).astype(float)-128)*gain/55
xx,yy=np.meshgrid(np.linspace(-2.48,2.48,w),np.linspace(2.41,-.44,h))
ao=np.ones((h,w))
for x,y,rx,ry,strength in [(2.04,.83,.53,.42,.42),(2.38,.26,.29,.28,.40),(-2.17,-.02,.36,.23,.26),(2.38,1.88,.30,.83,.25),(-2.38,1.88,.30,.83,.25)]:
    ao-=strength*np.exp(-((xx-x)/rx)**2-((yy-y)/ry)**2)
ao-=.12*np.exp(-((abs(xx)-2.42)/.16)**2)
arr=np.asarray(img.crop((0,0,w,h))).astype(float)
img.paste(Image.fromarray(np.clip(arr*ao[:,:,None]+noise[:,:,None],0,255).astype(np.uint8)),(0,0))

# A legible original registration guide and kiosk display; omit transient queue counts.
d=ImageDraw.Draw(img)
kr='/System/Library/Fonts/Supplemental/AppleGothic.ttf'
def txt(x,y,t,s,fill,font=kr):
    d.text((x,y),t,fill=fill,font=ImageFont.truetype(font,s))
d.rectangle((0,780,338,1023),fill='#342f30')
txt(17,795,'웨이팅 등록 안내',30,'#e4c894')
txt(18,829,'Waiting Registration Guide',15,'#cbb590','/System/Library/Fonts/Supplemental/Georgia.ttf')
for i,t in enumerate(['휴대폰 번호로 등록','카카오톡 알림 확인','입장 순서 안내']):
    y=866+i*43
    txt(18,y,'0'+str(i+1),16,'#d4b992')
    d.rounded_rectangle((54,y,79,y+25),radius=3,outline='#ceb782',width=2)
    txt(92,y+1,t,17,'#ddcfb9')
d.rectangle((352,780,895,1023),fill='#dce7ec')
txt(373,796,'휴대폰 번호를 입력해주세요',27,'#394d57')
txt(373,834,'애슐리퀸즈 뉴코아강남점',17,'#647582')
d.rounded_rectangle((374,873,570,994),radius=7,fill='#cddde5')
txt(392,903,'현장 대기 등록',20,'#557185')
for i,t in enumerate('123456789←0'):
    x=594+(i%3)*96;y=857+(i//3)*33
    d.rounded_rectangle((x,y,x+82,y+29),radius=3,outline='#aabcc5',width=1)
    txt(x+34,y+2,t,18,'#435864')
d.rectangle((786,956,866,985),fill='#bc743f');txt(803,959,'다음',15,'white')
img.resize((1152,768),Image.Resampling.LANCZOS).save(here/'lobby-finishes.jpg',quality=76,optimize=True)
