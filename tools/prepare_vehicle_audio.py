#!/usr/bin/env python3
"""Build the small redistributable PCM samples from the listed original previews.

Pass the directory containing the six .mp3 sources by ID (see
assets/audio/vehicles/CREDITS.md). Requires ffmpeg; no network or Python packages.
"""
import array
import math
from pathlib import Path
import subprocess
import sys
import wave

SR = 24000
# basename, Freesound ID, start/end, loop seam blend, low/high cuts, target peak
CLIPS = [
    ('idle', 369054, .16, 3.44, .12, 35, 6500, .72),
    ('rev', 678961, 1.10, 2.29, .10, 42, 7800, .78),
    ('road', 685074, 32.05, 35.65, .16, 55, 5100, .62),
    ('impact', 346299, 3.565, 4.76, 0, 42, 8100, .84),
    ('skid', 104026, .016, 1.43, 0, 230, 8500, .76),
    ('pass', 663532, .75, 4.92, 0, 40, 7900, .68),
]


def prepare(root, output, clip):
    name, sid, start, end, overlap, low, high, peak = clip
    source = root / f'{sid}.mp3'
    pcm = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-i', str(source), '-ss', str(start),
        '-t', str(end-start), '-ac', '1', '-ar', str(SR),
        '-af', f'highpass=f={low},lowpass=f={high}',
        '-f', 'f32le', '-',
    ])
    x = array.array('f')
    x.frombytes(pcm)
    if sys.byteorder != 'little':
        x.byteswap()
    y = array.array('f', x)
    if overlap:
        # Put the cosine blend of the tail and the head before the unmodified middle;
        # the boundary to the next repetition joins adjacent samples from the tail.
        n = round(overlap * SR)
        h = []
        for i in range(n):
            w = (1 - math.cos(math.pi * i / (n - 1))) / 2
            h.append(x[len(x) - n + i] * (1 - w) + x[i] * w)
        y = array.array('f', h)
        y.extend(x[n:len(x)-n])
    else:
        fadein = round(.008 * SR)
        fadeout = round(.13 * SR)
        for i in range(fadein):
            y[i] *= i / fadein
        for i in range(fadeout):
            y[-1-i] *= i / fadeout
    k = peak / max(map(abs, y))
    out = array.array('h', (round(sample*k*32767) for sample in y))
    if sys.byteorder != 'little':
        out.byteswap()
    with wave.open(str(output / f'{name}.wav'), 'wb') as f:
        f.setparams((1, 2, SR, 0, 'NONE', 'not compressed'))
        f.writeframes(out.tobytes())


if __name__ == '__main__':
    out = Path(__file__).resolve().parents[1] / 'assets/audio/vehicles'
    out.mkdir(parents=True, exist_ok=True)
    for c in CLIPS:
        prepare(Path(sys.argv[1]), out, c)
