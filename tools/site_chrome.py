"""Shared page parts (announcement bar, header, footer, icons, <head> links) copied from index.html,
so the policy pages and the blog always match the homepage. Used by build_pages.py and build_blog.py."""
import os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VERSION = '12'   # cache-busting number for styles.css / main.js (keep in sync with index.html)
SITE = 'https://tilichocare.com'
_index = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()

SPRITE = re.search(r'(<svg width="0" height="0".*?</defs>\s*</svg>)', _index, re.S).group(1)
ANALYTICS = re.search(r'(  <!-- ===== ANALYTICS SLOT 1.*?)\s*</head>', _index, re.S).group(1)
_top = re.search(r'(  <!-- Announcement bar.*?</header>)', _index, re.S).group(1)
_footer = re.search(r'(<footer class="site-footer">.*?</footer>)', _index, re.S).group(1)
_float = re.search(r'(<a class="wa-float".*?</a>)', _index, re.S).group(1)


def relink(html, prefix):
    """Point the homepage's links at the right place from a page that lives at `prefix` (e.g. '' or '../')."""
    html = html.replace('href="#top"', f'href="{prefix}index.html"')
    html = re.sub(r'href="#(?!i-)([\w-]+)"', lambda m: f'href="{prefix}index.html#{m.group(1)}"', html)
    if prefix:
        html = re.sub(r'(href|src)="(?!https?:|mailto:|tel:|viber:|data:|#|/|\.\./)([^"]+)"',
                      lambda m: f'{m.group(1)}="{prefix}{m.group(2)}"', html)
        html = re.sub(r'srcset="([^"]+)"', lambda m: 'srcset="' + m.group(1).replace('images/', prefix + 'images/') + '"', html)
    return html


def head_links(prefix):
    return f'''  <link rel="icon" href="{prefix}favicon.ico" sizes="48x48">
  <link rel="icon" type="image/png" sizes="32x32" href="{prefix}favicon-32.png">
  <link rel="apple-touch-icon" href="{prefix}apple-touch-icon.png">
  <link rel="manifest" href="{prefix}site.webmanifest">
  <link rel="preload" href="{prefix}fonts/inter-latin-v1.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="{prefix}styles.css?v={VERSION}">'''


def top(prefix):
    return relink(_top, prefix).replace('aria-label="Tilicho, back to top"', 'aria-label="Tilicho home"')


def footer(prefix):
    return relink(_footer, prefix)


def tail(prefix):
    return f'''  {relink(_float, prefix)}
  <script src="{prefix}main.js?v={VERSION}" defer></script>'''
