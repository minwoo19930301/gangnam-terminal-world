"""Purchasable yarn and woven tie samples for the terminal's wholesale floors."""
from math import cos, pi, sin, tau
from pathlib import Path
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from build import build
from geometry import front, piece, rod


def skein(colour, thread, length, radius, turns):
    # Cross-sections along the fibre axis. Both ends turn inwards around the
    # hollow centre, and the paper band squeezes the middle of the winding.
    knots = [(-1,.17),(-.93,.56),(-.78,.83),(-.54,1),(-.19,.95),
             (0,.88),(.19,.95),(.54,1),(.78,.83),(.93,.56),(1,.17)]
    def profile(t):
        for (a,ra),(b,rb) in zip(knots,knots[1:]):
            if t <= b:
                return ra+(rb-ra)*(t-a)/(b-a)
        return knots[-1][1]

    def point(t,angle,thickness=0):
        r = radius*profile(t)+thickness
        return (.5*length*t, r*cos(angle), radius+r*.9*sin(angle))

    segments=28
    vertices=[point(t,tau*i/segments) for t,_ in knots for i in range(segments)]
    faces=[(j*segments+i,j*segments+(i+1)%segments,
            (j+1)*segments+(i+1)%segments,(j+1)*segments+i)
           for j in range(len(knots)-1) for i in range(segments)]
    faces.extend([tuple(reversed(range(segments))), tuple(range(len(vertices)-segments,len(vertices)))])
    body=piece('Wound fibre core',vertices,faces,colour)
    for face in body.data.polygons: face.use_smooth=True

    for end in [-1,1]:
        for phase in [0,pi]:
            path=[]
            for i in range(151):
                f=i/150
                path.append(point(end*(.17+.82*f),phase+end*tau*turns*f,.00045))
            rod('Spun strand',path,.00088,thread,5)
    # Paper label, open at both sides. Printed rules follow the paper curvature.
    for label,left,right,colour in [('Paper belly band',-.21,.21,'cream'),
                                    ('Left print rule',-.174,-.155,'ink'),('Right print rule',.148,.171,'ink')]:
        inset=.0008 if colour=='cream' else .0011
        strips=[point(t,tau*i/segments,inset) for t in [left,right] for i in range(segments)]
        piece(label,strips,[(i,(i+1)%segments,(i+1)%segments+segments,i+segments) for i in range(segments)],colour)


def reppnecktie():
    # A slight centre ridge keeps the folded blade visible from either side.
    rows=[(0,0),(.052,.041),(.42,.022),(.50,.015)]
    vertices=[(x,.003 if x==0 else 0,z) for z,width in rows for x in [-width,0,width]]
    faces=[(0,4,3),(0,5,4),(3,4,7,6),(4,5,8,7),(6,7,10,9),(7,8,11,10)]
    piece('Bias-cut navy blade',vertices,faces,'navy')
    front('Narrow reverse blade',[(-.014,.47),(.014,.47),(.026,.18),(0,.148),(-.024,.18)],-.005,.004,'navy')
    for z in [.082,.151,.220,.289,.358,.427]:
        width=.041-(z-.052)*.052
        for shift,thickness,colour in [(0,.007,'wine'),(.010,.002,'wheat')]:
            front('Diagonal woven stripe',[(-width,z+shift),(width,z+shift+.022),
                  (width,z+shift+.022+thickness),(-width,z+shift+thickness)],.004,.0008,colour)
    front('Folded knot',[(-.026,.537),(.026,.537),(.031,.524),(.014,.487),(-.014,.487),(-.031,.524)],
          .002,.019,'navy',.003)
    rod('Fold on knot',[(-.015,.012,.531),(-.007,.012,.511),(-.006,.012,.495)],.0015,'denim',6)


if __name__ == '__main__':
    build({'cottonskein':lambda: skein('turquoise','aqua',.152,.037,8),
           'woolskein':lambda: skein('rose','cream',.180,.047,6),
           'reppnecktie':reppnecktie},'wholesale-textiles.blend')
