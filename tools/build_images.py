"""Builds optimised web images from images/src. Run: python3 tools/build_images.py [pdf_pages_dir]"""
import sys, os
from PIL import Image, ImageDraw, ImageFilter, ImageOps
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = os.path.join(ROOT, 'images/src'), os.path.join(ROOT, 'images')
PDF = sys.argv[1] if len(sys.argv) > 1 else None

def save(im, name, widths, q=80):
    for w in widths:
        r = im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        r.save(os.path.join(OUT, f'{name}-{w}.webp'), 'WEBP', quality=q, method=6)

def transparent_bg(im, seed_tol=38):
    im = im.convert('RGBA')
    mask = im.convert('RGB').copy()
    for xy in [(0, 0), (im.width - 1, 0), (0, im.height - 1), (im.width - 1, im.height - 1)]:
        ImageDraw.floodfill(mask, xy, (255, 0, 255), thresh=seed_tol)
    m = Image.new('L', im.size, 255)
    px, mp = mask.load(), m.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y] == (255, 0, 255):
                mp[x, y] = 0
    m = m.filter(ImageFilter.GaussianBlur(0.8))
    im.putalpha(m)
    return im.crop(im.getbbox())

# Logo
logo = Image.open(os.path.join(SRC, '3.jpg')).convert('RGB')
badge = transparent_bg(logo.crop((60, 60, 1480, 860)))
save(badge, 'logo', [180, 320, 640], q=88)
full = transparent_bg(logo)
save(full, 'logo-tagline', [480, 800], q=88)
# favicons
sq = max(badge.size); canvas = Image.new('RGBA', (sq, sq), (0, 0, 0, 0))
canvas.paste(badge, ((sq - badge.width) // 2, (sq - badge.height) // 2), badge)
for s in (16, 32, 48, 192, 512):
    canvas.resize((s, s), Image.LANCZOS).save(os.path.join(ROOT, f'favicon-{s}.png'))
canvas.resize((48, 48), Image.LANCZOS).save(os.path.join(ROOT, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])
apple = Image.new('RGBA', (180, 180), (255, 255, 255, 255))
b = badge.resize((164, round(badge.height * 164 / badge.width)), Image.LANCZOS)
apple.paste(b, (8, (180 - b.height) // 2), b); apple.convert('RGB').save(os.path.join(ROOT, 'apple-touch-icon.png'))

# Wand product photo (wand-product.webp: white background -> transparent, cropped)
def cut_white(im, tol=12):
    im = im.convert('RGB')
    mask = im.copy()
    for xy in [(0, 0), (im.width - 1, 0), (0, im.height - 1), (im.width - 1, im.height - 1)]:
        ImageDraw.floodfill(mask, xy, (255, 0, 255), thresh=tol)
    m = Image.new('L', im.size, 255)
    px, mp = mask.load(), m.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y] == (255, 0, 255):
                mp[x, y] = 0
    m = m.filter(ImageFilter.GaussianBlur(1))
    out = im.convert('RGBA'); out.putalpha(m)
    bb = m.point(lambda v: 255 if v > 20 else 0).getbbox()
    pad = 16
    return out.crop((max(bb[0] - pad, 0), max(bb[1] - pad, 0), min(bb[2] + pad, im.width), min(bb[3] + pad, im.height)))

wand = cut_white(Image.open(os.path.join(SRC, 'wand-product.webp')))
save(wand, 'wand', [240, 400], q=85)

def crop_alpha(im, pad=14):
    im = im.convert('RGBA')
    bb = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    return im.crop((max(bb[0] - pad, 0), max(bb[1] - pad, 0), min(bb[2] + pad, im.width), min(bb[3] + pad, im.height)))

# Box: 3D render (hero, shop card) and flat front (toilet wand section)
save(crop_alpha(Image.open(os.path.join(SRC, 'box-3d.webp'))), 'wand-box', [360, 560], q=82)
save(crop_alpha(Image.open(os.path.join(SRC, 'box-front.webp'))), 'box-front', [360, 560], q=82)

# 3D preview faces, cut from the box dieline (box-dieline.pdf). Panel edges in PDF points.
import subprocess, tempfile
DIE = os.path.join(SRC, 'box-dieline.pdf')
if os.path.exists(DIE):
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['pdftoppm', '-r', '144', '-png', '-singlefile', DIE, os.path.join(tmp, 'die')], check=True)
        die = Image.open(os.path.join(tmp, 'die.png')).convert('RGB')
    k = 144 / 72
    Y0, Y1 = 382, 1278                      # main band (front/sides/back) top and bottom
    panels = {                               # name: (x0, y0, x1, y1) in points
        'front': (325, Y0, 797, Y1),
        'right': (797, Y0, 1113, Y1),        # "DO NOT FLUSH" side
        'back':  (1113, Y0, 1576, Y1),       # "How to use" side
        'left':  (0, Y0, 325, Y1),           # features side
        'top':   (325, 56, 797, Y0),         # top flap
    }
    H = 800                                  # face height in px (front is 472 x 896 pt)
    W, D = round(472 / 896 * H), round(320 / 896 * H)
    sizes = {'front': (W, H), 'back': (W, H), 'right': (D, H), 'left': (D, H), 'top': (W, D)}
    for name, (x0, y0, x1, y1) in panels.items():
        face = die.crop((round(x0 * k), round(y0 * k), round(x1 * k), round(y1 * k))).resize(sizes[name], Image.LANCZOS)
        face.save(os.path.join(OUT, f'box3d-{name}.webp'), 'WEBP', quality=80, method=6)
    print('3D faces:', W, H, D)

if PDF:
    for n, name in [(1, 'lemon'), (3, 'lavender'), (5, 'pine'), (7, 'ocean')]:
        save(Image.open(os.path.join(PDF, f'hi-{n}.png')).convert('RGB'), f'pouch-{name}', [360, 600])
    sink = Image.open(os.path.join(PDF, 'hi-2.png')).convert('RGB').crop((60, 165, 510, 650))
    save(sink, 'drain-sink', [400])

# Open Graph share image 1200x630
og = Image.new('RGB', (1200, 630), (0, 56, 136))
d = ImageDraw.Draw(og)
for i in range(630):  # soft vertical gradient
    t = i / 630; d.line([(0, i), (1200, i)], fill=(0, int(56 + 30 * t), int(136 + 40 * t)))
d.ellipse((640, 40, 1190, 590), fill=(255, 255, 255))
w = wand.resize((round(wand.width * 520 / wand.height), 520), Image.LANCZOS)
og.paste(w, (915 - w.width // 2, 55), w)
lb = full.resize((520, round(full.height * 520 / full.width)), Image.LANCZOS)
plate = Image.new('RGBA', (580, lb.height + 50), (255, 255, 255, 255))
pm = Image.new('L', plate.size, 0); ImageDraw.Draw(pm).rounded_rectangle((0, 0, *plate.size), 28, fill=255)
og.paste(plate, (40, (630 - plate.height) // 2), pm)
og.paste(lb, (70, (630 - lb.height) // 2), lb)
og.save(os.path.join(ROOT, 'og-image.jpg'), quality=85)
print('done')
