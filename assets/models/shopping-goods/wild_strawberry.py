"""Editable 1053287 tea set. Run Blender -b -P wild_strawberry.py to rebuild it."""
from math import cos, pi, sin, tau
from pathlib import Path
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from build import build
from geometry import lathe, piece, ring, rod


def strawberry_sprig(surface):
    """Original silhouettes fitted to the ceramic surface in tangent coordinates."""
    def enamel(name, center, points, color):
        outline = [(x + center[0], y + center[1]) for x, y in points]
        area = sum(x * v - y * u for (x, y), (u, v) in zip(outline, outline[1:] + outline[:1]))
        if area < 0:
            outline.reverse()
        vertices = [surface(x, y) for x, y in outline]
        piece(name, vertices, [tuple(range(len(vertices)))], color)

    stem = [(-.008,-.001),(-.005,.001),(-.002,.002),(.002,.0017),(.007,.004)]
    rod('Stem', [surface(x,y) for x,y in stem], .00023, 'pesto', 5)
    leaf = [(-.004,0),(-.0028,.0018),(-.0014,.00165),(-.0005,.0024),
            (.0017,.0016),(.0046,0),(.002,-.0012),(.0009,-.0018),(-.001,-.0017),(-.0026,-.001)]
    for x, y, angle, color in [(-.004,.0027,.8,'leaf'),(.002,.0036,1.0,'pesto'),(.007,.0044,.27,'leaf')]:
        enamel('Serrated leaflet', (x,y), [(u*cos(angle)-v*sin(angle),u*sin(angle)+v*cos(angle)) for u,v in leaf], color)
    berry = [(-.0026,.0014),(-.0016,.0023),(0,.0019),(.0015,.0021),(.0025,.0011),
             (.00225,-.0005),(.0011,-.0024),(-.0001,-.0034),(-.0016,-.0021),(-.0026,-.0004)]
    enamel('Strawberry', (0,-.0012), berry, 'tomato')
    enamel('Strawberry calyx', (0,.0009), [(-.0027,0),(-.0006,.0005),(0,.0015),(.0005,.0005),
           (.0026,.0002),(.0009,-.0005),(.0011,-.0013),(-.0002,-.0006),(-.0015,-.0011)], 'pesto')


def tea_set():
    # Wedgwood specifies a 14.75 cm span and 6.13 cm overall height.
    # https://www.wedgwood.com/en-int/products/wild-strawberry-teacup-saucer-peony
    lathe('Saucer with recessed well',0,0,0,[(.029,0),(.033,.001),(.048,.003),(.068,.009),
          (.07345,.0102),(.0736,.012),(.072,.0125),(.058,.00845),(.045,.0050),(.033,.0034),(.003,.0034)],'pearl',sides=64)
    ring('Gold saucer rim',0,0,.01203,.07335,.0004,'gold',sides=64)
    lathe('Raised cup foot',0,0,.0034,[(.021,0),(.022,.0015),(.021,.003),(.017,.005)],'pearl',sides=56)
    lathe('Flared peony cup',0,0,0,[(.016,.0077),(.021,.010),(.029,.015),(.037,.025),
          (.0408,.038),(.043,.052),(.0449,.0604),(.0444,.061),(.043,.0607),(.041,.051),
          (.039,.038),(.035,.026),(.027,.017),(.017,.013),(.002,.0123)],'pearl',sides=64)
    ring('Gold cup rim',0,0,.06075,.0444,.00055,'gold',sides=64)
    handle = [(.0413,.052),(.047,.0564),(.051,.057),(.0555,.0545),(.057,.0495),
              (.056,.044),(.053,.037),(.048,.032),(.043,.029),(.037,.027)]
    rod('Porcelain loop handle',[(x,0,z) for x,z in handle],.00245,'pearl',12)
    rod('Gilded handle line',[(x,.00234,z) for x,z in handle[1:-1]],.00043,'gold',6)
    for i in range(8):
        angle=tau*(i+.48)/8
        def cup_face(x,y):
            z=.038+y
            r=(.037+(z-.025)*(.0038/.013) if z<.038 else .0408+(z-.038)*(.0022/.014))+.00018
            return (r*cos(angle+x/.0405),r*sin(angle+x/.0405),z)
        strawberry_sprig(cup_face)
    for i in range(12):
        angle=tau*(i+.28)/12
        def saucer_face(x,y):
            r=.058-y
            z=(.005+(r-.045)*(.00345/.013) if r<.058 else .00845+(r-.058)*(.00405/.014))+.00019
            return (r*cos(angle+x/.058),r*sin(angle+x/.058),z)
        strawberry_sprig(saucer_face)


if __name__ == '__main__':
    build({'wild-strawberry-peony':tea_set}, 'wild-strawberry-peony.blend')
