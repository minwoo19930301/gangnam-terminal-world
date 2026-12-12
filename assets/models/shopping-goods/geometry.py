"""Modelling helpers; dimensions in metres, +depth faces the shopper."""
from math import cos, sin, tau, pi
from pathlib import Path
import sys

import bpy
from mathutils import Vector

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / 'tools'))
import blender_shop_mesh as m


def initialize():
    swatches = {
        'chalk': 'f4ebdb', 'cream': 'e9cf9f', 'wheat': 'd5a365', 'toast': '9f6235',
        'saffron': 'f1ba43', 'copper': 'aa643b', 'cocoa': '55342e', 'espresso': '34282a',
        'coral': 'dc7567', 'tomato': 'c94336', 'wine': '7c3944', 'rose': 'e2a6a2',
        'leaf': '73945a', 'pesto': '42664d', 'olive': 'adb974', 'turquoise': '6faba7',
        'celadon': '9db8aa', 'aqua': 'adcac8', 'stone': 'b6ada4', 'ink': '293138',
        'navy': '344660', 'denim': '637d96', 'lavender': 'ab95b3', 'pearl': 'e9e5db',
        'gold': 'c69e60', 'steel': 'a4b2b4', 'brass': 'ae8148', 'silver': 'c4cbce',
        'glass': 'a4c4c1', 'clearGlass': 'c2dedb', 'screen': '253f52', 'amber': 'bd8540', 'skin': 'cf926e',
    }
    for key, rgb in swatches.items():
        metal = .72 if key in ('gold','steel','brass','silver') else 0
        material = m.material(key, rgb, metal)
        surface = material.node_tree.nodes.get('Principled BSDF')
        surface.inputs['Roughness'].default_value = .25 if metal or key in ('glass','screen') else .62
        if key=='clearGlass':
            surface.inputs['Alpha'].default_value=.27
            surface.inputs['Roughness'].default_value=.16
            material.diffuse_color=(*material.diffuse_color[:3],.27)
        m.palette[key] = material


models = {}


def model(fn):
    models[fn.__name__] = fn
    return fn


def group(collection):
    m.group = collection


block = m.block
rod = m.rod
piece = m.piece


def lathe(name, x, d, z, rings, color, ratio=1, sides=32):
    obj = m.profile(name, x, d, z, rings, color, sides, ratio)
    for poly in obj.data.polygons[:-2]:
        poly.use_smooth = True
    return obj


def oval(name, x, d, z, rx, ry, rz, color, sides=20):
    rings = [(rx * max(.008, sin(pi*i/10)), rz * (1-cos(pi*i/10))) for i in range(11)]
    return lathe(name, x,d,z-rz, rings, color, ry/rx, sides)


def ring(name,x,d,z,radius,wire,color,ratio=1,sides=32):
    # A closed torus, used for pencil trim, wheel rims, and bread.
    v=[(x+(radius+wire*cos(tau*j/10))*cos(tau*i/sides),
        d+(radius+wire*cos(tau*j/10))*sin(tau*i/sides)*ratio,
        z+wire*sin(tau*j/10)) for i in range(sides) for j in range(10)]
    f=[(i*10+j, ((i+1)%sides)*10+j, ((i+1)%sides)*10+(j+1)%10, i*10+(j+1)%10)
       for i in range(sides) for j in range(10)]
    obj=piece(name,v,f,color)
    for face in obj.data.polygons: face.use_smooth=True
    return obj


def front(name,outline,d,depth,color,bevel=0):
    """Extrude an x/z silhouette with its front at d + depth/2."""
    area=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(outline,outline[1:]+outline[:1]))
    if area<0: outline=outline[::-1]
    n=len(outline)
    verts=[(x,d+offset,z) for offset in (-depth/2,depth/2) for x,z in outline]
    faces=[tuple(range(n)),tuple(reversed(range(n,2*n)))]
    faces += [(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    return piece(name,verts,faces,color,bevel)


def disc(name,x,d,z,radius,height,color,ratio=1):
    return lathe(name,x,d,z,[(radius*.97,0),(radius,height*.18),(radius,height*.82),(radius*.97,height)],color,ratio)


def badge(name,x,d,z,rx,rz,color):
    return oval(name,x,d,z,rx,max(.0005,.06*rx),rz,color)


def arch(name,x,d,z,rx,rz,wire,color,points=20):
    rod(name,[(x+rx*cos(pi*i/points),d,z+rz*sin(pi*i/points)) for i in range(points+1)],wire,color)


def face_ring(name,x,d,z,rx,rz,wire,color,points=32):
    rod(name,[(x+rx*cos(tau*i/points),d,z+rz*sin(tau*i/points)) for i in range(points+1)],wire,color)


def dish(radius=.115,color='chalk',height=.016):
    return lathe('Foot, recessed well and upturned rim',0,0,0,
                 [(radius*.51,0),(radius*.54,.002),(radius*.75,.003),(radius,height-.002),
                  (radius,height),(radius*.96,height+.001),(radius*.7,.005),(radius*.05,.005)], color)


def basin(radius=.093,height=.069,color='celadon'):
    return lathe('Rounded bowl with inner wall and foot',0,0,0,
                 [(radius*.38,0),(radius*.43,.005),(radius*.56,.009),(radius*.84,height*.45),
                  (radius*.98,height*.86),(radius,height),(radius*.96,height+.001),
                  (radius*.91,height*.84),(radius*.72,height*.45),(radius*.28,.012)],color)
