"""img/ab/monster.svg from Cookie's own drawing img/ld-monster.webp: the same lines as crisp vectors, filled with brand colours.
Run: python3 tools/build-monster.py   (needs pillow, numpy, scipy, potracer)"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
import potrace

ROOT = Path(__file__).resolve().parent.parent
K = 4                                                       # trace at four times the size, write at the original one
src = Image.open(ROOT / 'img/ld-monster.webp').convert('RGBA').getchannel('A')
W, H = src.size
ink = np.asarray(src.resize((W * K, H * K), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.6))) > 128

pad = np.pad(~ink, ((K, K), (K, K)), constant_values=True)
lab, n = nd.label(pad)
outside = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
size = nd.sum(np.ones_like(lab), lab, range(n + 1)); box = nd.find_objects(lab)
face, teeth, eyes = (np.zeros_like(pad) for _ in range(3))
for i in range(1, n + 1):
    if i in outside or size[i] < 60 * K: continue
    y, x = box[i - 1]; cy, cx = (y.start + y.stop) / 2 / K / H, (x.start + x.stop) / 2 / K / W; area = size[i] / K / K
    where = teeth if cy > .52 and .48 < cx < .74 and area < 2600 else eyes if .33 < cy < .52 and .3 < cx < .8 and 300 < area < 5000 else face
    where |= lab == i
    if area > 150: print(round(cx, 2), round(cy, 2), round(area), 'teeth' if where is teeth else 'eye' if where is eyes else 'face')
# the lower fangs grow out of the lip without a line between them, so they are cut out by hand (page pixels of the drawing)
jaw = Image.new('1', pad.shape[::-1]); ImageDraw.Draw(jaw).polygon([(x * K / 2 + K, y * K / 2 + K) for x, y in ((603, 890), (715, 890), (716, 990), (700, 1006), (642, 1010), (610, 990))], fill=1)
low = face & np.asarray(jaw); teeth |= low

cut = lambda m: m[K:-K, K:-K]

def path(mask, turd=160):
    out = []; f = lambda p: f'{p.x / K:.1f} {p.y / K:.1f}'
    for c in potrace.Bitmap(~mask).trace(turdsize=turd, alphamax=1.0, opttolerance=.9):
        out.append('M' + f(c.start_point))
        for s in c.segments: out.append(f'L{f(s.c)}L{f(s.end_point)}' if s.is_corner else f'C{f(s.c1)} {f(s.c2)} {f(s.end_point)}')
        out.append('Z')
    return ''.join(out).replace('.0 ', ' ')

grow = lambda m: nd.binary_dilation(cut(m), iterations=5)     # colour goes a little under the ink, no hairlines
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" preserveAspectRatio="none">'
       f'<path fill="#F58634" d="{path(grow(face))}"/><path fill="#80F566" d="{path(grow(eyes))}"/><path fill="#FFF4E5" d="{path(grow(teeth))}"/>'
       f'<path fill="#110B09" fill-rule="evenodd" d="{path(ink)}"/></svg>')
(ROOT / 'img/ab/monster.svg').write_text(svg); print(len(svg) // 1024, 'KB')
