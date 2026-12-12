"""Build the standalone flower-market and jewellery-counter stock with Blender -b -P."""
from math import cos, sin, tau
from pathlib import Path
from random import Random
import sys

here = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(here))
import geometry as g
from build import build
from florists import leaf


def terracotta():
    g.lathe('Open tapered clay pot with rolled lip', 0, 0, 0,
            [(.049,0),(.052,.006),(.072,.102),(.078,.105),(.078,.12),(.070,.12),(.067,.106),(.044,.011)], 'toast')


def sprig(x,d,z,length,spread,angle):
    dx, dd = cos(angle)*spread, sin(angle)*spread
    g.rod('Stem',[(x,d,z),(x+dx*.38,d+dd*.38,z+length*.58),(x+dx,d+dd,z+length)],.0019,'pesto')
    for i in range(9):
        s=(i+1)/10
        a=angle+(1 if i%2 else -1)*.95
        leaf(x+dx*s,d+dd*s,z+length*s,cos(a)*.023,sin(a)*.023,.015,.007,'leaf' if i%3 else 'olive')


def terrarium():
    g.disc('Cork plinth',0,0,0,.074,.013,'toast')
    g.lathe('Open glass bowl',0,0,.012,[(.047,0),(.074,.021),(.091,.071),(.083,.116),(.065,.144),(.06,.145),
            (.077,.113),(.085,.071),(.069,.024),(.044,.004)],'clearGlass')
    g.lathe('Drainage gravel',0,0,.02,[(.049,0),(.069,.017)],'stone')
    g.lathe('Potting soil',0,0,.032,[(.065,0),(.077,.02)],'espresso')
    for n in range(7):
        a=n*2.4;r=.052*(n/7)**.5
        g.oval('Moss cushion',r*cos(a),r*sin(a),.055,.026,.024,.014,'pesto' if n%2 else 'olive')
        sprig(r*cos(a),r*sin(a),.06,.04+.011*(n%3),.018,a)
    g.ring('Polished glass rim',0,0,.156,.062,.002,'glass')


def velvetroll():
    g.lathe('Roll of burgundy ribbon',0,0,0,[(.007,0),(.047,0),(.047,.038),(.007,.038)],'wine')
    for z in [.001,.037]:
        g.lathe('Reel disc with hollow centre',0,0,z,[(.006,0),(.050,0),(.050,.001),(.006,.001)],'cream')
    end=[(.043,.012,.006),(.05,.032,.006),(.087,.037,.006),(.113,.024,.006)]
    vs=[(x,d,z+side*.031) for x,d,z in end for side in [0,1]]
    g.piece('Short unrolled tail',vs,[(0,2,3,1),(2,4,5,3),(4,6,7,5)],'wine')


def minifir(frosted=False):
    g.lathe('Wooden stand',0,0,0,[(.037,0),(.052,.018),(.045,.07)],'toast')
    g.rod('Central leader',[(0,0,.04),(0,0,.37)],.006,'cocoa')
    rng=Random(197)
    for tier in range(10):
        z=.075+tier*.03
        for n in range(9):
            a=tau*n/9+tier*.39+rng.uniform(-.07,.07)
            L=.134*(1-tier/11)
            dx,dd=L*cos(a),L*sin(a)
            g.rod('Branch',[(0,0,z+.021),(dx*.55,dd*.55,z),(dx,dd,z+.015)],.0028,'pesto')
            for j in range(4):
                q=(j+1)/5
                for side in [-1,1]:
                    b=a+side*.71; reach=.043*(1-.58*q)*(1-.63*tier/10)
                    leaf(dx*q,dd*q,z+.008,reach*cos(b),reach*sin(b),.029*(1-.60*tier/10),.011*(1-.51*tier/10),'chalk' if frosted and j>=2 else ('pesto' if (n+j)%3 else 'leaf'))


def frostfir():
    minifir(True)


def crownring():
    R=.0093
    g.ring('Polished shank',0,0,.0015,R,.0013,'gold')
    for i in range(8):
        a=tau*i/8
        def at(t,h):return ((R+.0002)*cos(t),(R+.0002)*sin(t),h)
        g.rod('Crown point',[at(a-.34,.0022),at(a,.0065),at(a+.34,.0022)],.00052,'gold')
        g.oval('Rounded crown finial',*at(a,.0065),.0008,.0008,.0008,'gold',8)


def fishring():
    g.ring('Fine band',0,0,.0013,.0092,.0011,'gold')
    g.oval('Fish motif',0,.0085,.0031,.0052,.002,.0013,'gold')
    g.piece('Fanned fish tail',[(-.004,.0084,.0035),(-.007,.011,.0036),(-.007,.006,.0036),(-.006,.0085,.0042)],[(0,1,3),(0,3,2),(1,2,3)],'gold')
    g.oval('Set eye',.0028,.0084,.0043,.0005,.0005,.0004,'ink',8)


if __name__ == '__main__':
    products=[terracotta, terrarium, velvetroll, minifir, frostfir, crownring, fishring]
    build({fn.__name__:fn for fn in products}, 'flower-market.blend')
