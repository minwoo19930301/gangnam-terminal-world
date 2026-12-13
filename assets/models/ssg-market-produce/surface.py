"""Bake the fruit skins and cabinet veneer into one small atlas in the .blend."""
from pathlib import Path
from tempfile import TemporaryDirectory

import bpy
import numpy as np


def skin_atlas():
    size = 384
    y, x = np.mgrid[0:size, 0:size] / size
    random = np.random.default_rng(492)
    noise = random.normal(0, 1, (size, size))
    pixels = np.ones((size, size, 4), dtype=np.float32)
    for bank in range(4):
        u = x * 2
        v = y * 4 - bank
        mask = (x < .5) & (v >= 0) & (v < 1)
        height = np.clip(v, 0, 1)
        crown = np.sin(np.pi * height)
        streaks = np.sin(2*np.pi*(11*u + .24*np.sin(13*v)+.1*np.sin(27*u)))
        flecks = random.random((size, size))
        # Blush and lenticels, pear russet, orange pores, and the dusty plum bloom.
        if bank == 0:
            shade = .79+.085*streaks+.045*np.sin(31*u+2*v)+.014*noise
            tint = [.98+.02*crown, .81+.15*crown, .77+.18*crown]
            shade += .20*(flecks>.978)
        elif bank == 1:
            shade = .88+.05*np.sin(15*u+3*v)+.021*noise-.23*(flecks>.965)
            tint = [1, .97, .86]
        elif bank == 2:
            shade = .96+.024*noise-.16*(flecks>.935)
            tint = [1, .98, .83]
        else:
            shade = .91+.06*np.sin(15*u+9*v)*np.sin(7*u-11*v)+.012*noise
            tint = [.96, .95, 1]
        for c in range(3):
            pixels[:,:,c][mask] = np.clip(((.72+.28*height)*shade*tint[c])[mask],0,1)
    # Quarter-sawn walnut with long pores, rippled growth lines and occasional knots.
    u=(x-.5)*2
    wav = y+.042*np.sin(10*u)+.019*np.sin(22*u+7*y)+.03*np.sin(21*y+1.9*u)
    grain = .78+.09*np.sin(260*wav)+.049*np.sin(92*wav+5*u)+.032*noise
    for cx,cy in [(.27,.32),(.74,.71)]:
        ellipse=np.sqrt(((u-cx)*1.45)**2+((y-cy)*4.5)**2)
        grain += .1*np.cos(ellipse*60)*np.exp(-ellipse*6)
    wood = (x>.505)&(y<.965)
    for i in range(3):
        pixels[:,:,i][wood]=np.clip(grain[wood]*(1.02-.028*i),0,1)
    weave=(x>.505)&(y>.686)&(y<.96)
    col=u*36
    row=(y-.69)*100
    under=(np.floor(col).astype(int)+np.floor(row).astype(int))%2==0
    cross=np.where(under,np.sin(np.pi*(col%1)),np.sin(np.pi*(row%1)))
    wicker=.54+.38*np.maximum(cross,0)**.40+.04*np.sin(15*col+9*row)+.017*noise
    for i in range(3):
        pixels[:,:,i][weave]=np.clip(wicker[weave]*(1.01-.026*i),0,1)
    image=bpy.data.images.new('청과 껍질과 월넛 결',width=size,height=size,alpha=False)
    image.pixels.foreach_set(pixels.ravel())
    with TemporaryDirectory() as temp:
        image.filepath_raw=str(Path(temp)/'produce-finish.jpg')
        image.file_format='JPEG'
        image.save()
        image.pack()
    return image
