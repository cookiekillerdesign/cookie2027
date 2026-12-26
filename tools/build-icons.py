"""Icons from Cookie's own drawing: tools/favicon-source.svg -> favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png.
The drawing is untouched. The hole inside the flame gets the cream of the site, so the dark cookie stays visible on dark tabs.
Needs playwright with Chrome and Pillow. After a change bump ?v= in the pages."""
import base64, io, os, re
from PIL import Image
from playwright.sync_api import sync_playwright
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src = open(os.path.join(R, 'tools/favicon-source.svg'), encoding='utf8').read()
paths = re.findall(r'<path d="([^"]+)"[^>]*fill="(#[0-9A-Fa-f]{6})"/>', src)
assert len(paths) == 2
hole = max((p for p in re.findall(r'M[^M]*?Z', paths[0][0])[1:]), key=len)      # the longest inner contour of the flame
art = f'<path d="{hole}" fill="#FFF4E5" stroke="#FFF4E5" stroke-width=".6"/>' + ''.join(f'<path d="{d}" fill="{c}" fill-rule="evenodd"/>' for d, c in paths)
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-5.5 0 90 90">{art}</svg>\n'
tile = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#120C0A"/><g transform="translate(256 246) scale(4.1) translate(-39.3 -45)">{art}</g></svg>'
open(os.path.join(R, 'favicon.svg'), 'w', encoding='utf8').write(svg)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); g = b.new_page()
    def shot(s, n, clear):
        g.set_viewport_size({'width': n, 'height': n})
        g.set_content(f'<style>*{{margin:0}}img{{display:block}}</style><img width="{n}" height="{n}" src="data:image/svg+xml;base64,{base64.b64encode(s.encode()).decode()}">'); g.wait_for_timeout(150)
        return Image.open(io.BytesIO(g.screenshot(omit_background=clear)))
    ico = [shot(svg, n, True).convert('RGBA') for n in (48, 32, 16)]
    ico[0].save(os.path.join(R, 'favicon.ico'), sizes=[(48, 48), (32, 32), (16, 16)], append_images=ico[1:])
    for f, n in (('apple-touch-icon.png', 180), ('icon-192.png', 192), ('icon-512.png', 512)):
        shot(tile, n, False).convert('RGB').quantize(64).save(os.path.join(R, f), optimize=True)
