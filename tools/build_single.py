"""Builds tilicho-website.html: the whole site in ONE file (CSS, JS, images and the reel video inlined) for previewing.
Not for hosting. Run: python3 tools/build_single.py"""
import re, base64, os, mimetypes
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
html = open('index.html', encoding='utf-8').read()
css = open('styles.css', encoding='utf-8').read()
js = open('main.js', encoding='utf-8').read()
cache = {}


def uri(path):
    if path not in cache:
        mime = mimetypes.guess_type(path)[0] or ('image/webp' if path.endswith('.webp') else 'application/octet-stream')
        cache[path] = f'data:{mime};base64,' + base64.b64encode(open(path, 'rb').read()).decode()
    return cache[path]


# One good size per responsive image (srcset removed below)
pick = {'logo': 'images/logo-320.webp', 'box-3d-v2': 'images/box-3d-v2-560.webp', 'wand-v2': 'images/wand-v2-400.webp',
        'logo-tagline': 'images/logo-tagline-480.webp', 'box-front-v2': 'images/box-front-v2-560.webp',
        'drain-sink': 'images/drain-sink-400.webp'}
html = re.sub(r'\s(srcset|sizes)="[^"]*"', '', html)
html = re.sub(r'\s*<link rel="preload" as="image"[^>]*>', '', html)
html = re.sub(r'\s*<link rel="(icon|apple-touch-icon|manifest)"[^>]*>', '', html)


def img(m):
    path = m.group(2)
    sized = re.match(r'images/(.+?)-\d+\.webp$', path)
    if sized and sized.group(1) in pick:
        path = pick[sized.group(1)]
    return m.group(1) + '="' + uri(path) + '"'


# images (src) and reel video files / posters (href, data-poster)
html = re.sub(r'(src|data-poster)="((?:images|videos)/[^"]+\.(?:webp|png|jpg))"', img, html)
html = re.sub(r'(href)="(videos/[^"]+\.mp4)"', lambda m: m.group(1) + '="' + uri(m.group(2)) + '"', html)
html = html.replace('<link rel="stylesheet" href="styles.css?v=7">',
                    f'<link rel="icon" type="image/png" href="{uri("favicon-32.png")}">\n  <style>\n{css}\n  </style>')
left = re.findall(r'["\' ](?:images|videos)/[\w./-]+\.(?:webp|png|jpg|mp4)', html)   # page only (main.js has example paths in comments)
assert not left, left
html = html.replace('<script src="main.js?v=7" defer></script>', f'<script>\n{js}\n</script>')
for p in ('privacy', 'terms', 'returns', 'shipping'):
    html = html.replace(f'href="{p}.html"', f'href="https://tilichocare.com/{p}.html"')
open('tilicho-website.html', 'w', encoding='utf-8').write(html)
print('tilicho-website.html', round(os.path.getsize('tilicho-website.html') / 1024), 'KB')
