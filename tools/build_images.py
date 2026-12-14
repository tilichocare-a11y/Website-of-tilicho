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

def crop_alpha(im, pad=14):
    im = im.convert('RGBA')
    bb = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    return im.crop((max(bb[0] - pad, 0), max(bb[1] - pad, 0), min(bb[2] + pad, im.width), min(bb[3] + pad, im.height)))

def crop_white(im, pad=24):
    im = im.convert('RGB')
    bb = ImageOps.invert(im).point(lambda v: 255 if v > 10 else 0).getbbox()
    return im.crop((max(bb[0] - pad, 0), max(bb[1] - pad, 0), min(bb[2] + pad, im.width), min(bb[3] + pad, im.height)))

# Wand in its caddy (transparent background)
wand = crop_alpha(Image.open(os.path.join(SRC, 'wand-product-v2.webp')), pad=16)
save(wand, 'wand', [240, 400], q=85)

# Box: 3D render (hero, shop card) and flat front (toilet wand section). White backgrounds blend via CSS multiply.
save(crop_white(Image.open(os.path.join(SRC, 'box-3d-v2.jpg'))), 'wand-box', [360, 560], q=82)
save(crop_white(Image.open(os.path.join(SRC, 'box-front-v2.jpg'))), 'box-front', [360, 560], q=82)

# New Pine pouch: front side only, cut from the print PDF (panel edges found at 200 dpi)
import subprocess, tempfile
PINE = os.path.join(SRC, 'pouch-pine-new.pdf')
if os.path.exists(PINE):
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['pdftoppm', '-r', '200', '-png', '-singlefile', PINE, os.path.join(tmp, 'pine')], check=True)
        sheet = Image.open(os.path.join(tmp, 'pine.png')).convert('RGB')
    front = sheet.crop((94, 189, 1418, 1740))          # front side, 16.8 x 19.7 cm
    front = front.resize((360 * 2, round(front.height * 720 / front.width)), Image.LANCZOS)
    save(front, 'pouch-pine', [360, 600], q=82)

if PDF:
    for n, name in [(1, 'lemon'), (3, 'lavender'), (7, 'ocean')]:   # Pine now comes from pouch-pine-new.pdf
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
