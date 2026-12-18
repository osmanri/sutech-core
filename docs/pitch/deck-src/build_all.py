"""Turn the downloaded photos (fetch_photos.py) into tinted slide backgrounds.
Usage: python build_all.py <photo-dir> <out-dir>     (writes <out-dir>/full-<name>.jpg)
"""
import os
import sys

import process2 as P

SRC, M = sys.argv[1], sys.argv[2]
os.makedirs(M, exist_ok=True)
have = lambda n: os.path.exists(f'{SRC}/{n}.jpg') and open(f'{SRC}/{n}.jpg', 'rb').read(2) == b'\xff\xd8'
src = lambda want, *fallback: next(n for n in (want, *fallback) if have(n))
plan = {   # slide photo -> (candidates, flip, overlay left, overlay right, colour kept, overlay top, overlay bottom)
    'aral':    (('aral', 'dry'),            False, 150, 150, 0.5, 90, 220),
    'canal':   (('canal',),                 False, 220, 130, 0.4, 0, 0),
    'green':   (('green', 'canal'),         False, 220, 150, 0.4, 0, 0),
    'fields':  (('fields',),                False, 220, 175, 0.4, 0, 0),
    'steppe':  (('steppe', 'fields'),       False, 195, 195, 0.4, 155, 210),
    'fields2': (('fields2', 'fields'),      False, 220, 135, 0.4, 0, 0),
    'dry':     (('dry',),                   False, 220, 165, 0.4, 0, 0),
}
for name, (cands, flip, l, r, keep, tp, bt) in plan.items():
    s = src(*cands)
    P.full(f'{SRC}/{s}.jpg', f'{M}/full-{name}.jpg', blur=9, left=l, right=r, keep=keep, flip=flip, top=tp, bottom=bt)
    print(f'{name:8s} <- {s}')
P.split(f"{SRC}/{src('dry')}.jpg", f"{SRC}/{src('green', 'canal')}.jpg", f'{M}/full-split.jpg')
print('split    <-', src('dry'), '|', src('green', 'canal'))
