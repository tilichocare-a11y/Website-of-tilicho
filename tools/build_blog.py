"""Builds the blog: blog/index.html and one page per post in tools/blog_posts.py, re-using the homepage
header/footer (tools/site_chrome.py).  Run: python3 tools/build_blog.py   (also updates sitemap.xml)"""
import os, re, sys, json, html as H
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import site_chrome as C
from blog_posts import POSTS

ROOT = C.ROOT
OUT = os.path.join(ROOT, 'blog')
P = '../'   # blog pages live one folder down
MONTHS = 'January February March April May June July August September October November December'.split()
WAND_LINK = ('https://wa.me/9779763615816?text=Hello%20Tilicho%21%20I%20would%20like%20to%20order%20the%20Tilicho%20Toilet%20Wand'
             '%20starter%20kit%20%28handle%2C%20caddy%20and%2016%20scrub%20heads%29%2C%20launch%20offer%20NPR%201%2C559%20%2820%25%20off'
             '%20NPR%201%2C949%29.%0AQuantity%3A%201%0AName%3A%0ADelivery%20address%3A')


def nice_date(d):
    y, m, dd = d.split('-')
    return f'{int(dd)} {MONTHS[int(m) - 1]} {y}'


def read_minutes(body):
    words = len(re.sub(r'<[^>]+>', ' ', body).split())
    return max(1, round(words / 220))


def ld(obj):
    return '<script type="application/ld+json">\n' + json.dumps(obj, ensure_ascii=False, indent=1) + '\n  </script>'


def shell(title, desc, canonical, body, extra_head='', og_type='website'):
    return f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{H.escape(title)}</title>
  <meta name="description" content="{H.escape(desc)}">
  <link rel="canonical" href="{canonical}">
  <meta name="theme-color" content="#003888">
  <meta property="og:type" content="{og_type}">
  <meta property="og:site_name" content="Tilicho Care">
  <meta property="og:title" content="{H.escape(title)}">
  <meta property="og:description" content="{H.escape(desc)}">
  <meta property="og:url" content="{canonical}">
  <meta property="og:image" content="{C.SITE}/og-image.jpg">
  <meta name="twitter:card" content="summary_large_image">
{C.head_links(P)}
  {extra_head}

{C.ANALYTICS}

</head>
<body class="blog-page">
  <a class="skip-link" href="#main">Skip to content</a>
  {C.SPRITE}
{C.top(P)}
  <main id="main">
{body}
  </main>
  {C.footer(P)}
{C.tail(P)}
</body>
</html>
'''


def card(p, h='h2'):
    return f'''        <article class="post-card reveal">
          <div class="post-meta"><span class="post-cat">{p['cat']}</span><span>{read_minutes(p['body'])} min read</span></div>
          <{h}><a href="{p['slug']}.html">{H.escape(p['title'])}</a></{h}>
          <p>{H.escape(p['desc'])}</p>
          <span class="post-more" aria-hidden="true">Read article <svg class="ico"><use href="#i-arrow"/></svg></span>
        </article>'''


def cta():
    return f'''<aside class="post-cta" aria-label="Tilicho Toilet Wand">
  <img src="{P}images/wand-v2-240.webp" width="240" height="885" alt="Tilicho Toilet Wand in its storage caddy" loading="lazy">
  <div>
    <p class="cta-title">Tilicho Toilet Wand</p>
    <p>A fresh scrub head for every clean. Starter kit with wand, caddy and 16 heads. Delivery in 1–2 days in Kathmandu Valley.</p>
    <p class="price-line"><span class="was">NPR 1,949</span> <span class="price">NPR 1,559</span> <span class="save-tag">20% off</span></p>
    <div class="btns">
      <a class="btn btn-wa" href="{WAND_LINK}" target="_blank" rel="noopener" data-order="wand"><svg class="ico" aria-hidden="true"><use href="#i-whatsapp"/></svg>Order on WhatsApp</a>
      <a class="btn btn-quiet" href="{P}index.html#how">See how it works</a>
    </div>
  </div>
</aside>'''


def post_page(p):
    url = f'{C.SITE}/blog/{p["slug"]}.html'
    body = p['body'].strip()
    heads = re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body)
    toc = ''
    if p.get('toc') and len(heads) > 2:
        toc = '<nav class="toc" aria-label="In this article"><b>In this article</b><ol>' + ''.join(
            f'<li><a href="#{i}">{t}</a></li>' for i, t in heads) + '</ol></nav>'
    # product box: see `cta` in blog_posts.py
    where = p.get('cta', 2)
    parts = re.split(r'(?=<h2 id=)', body)
    if where == 'end':
        body += cta()
    elif where:
        body = ''.join(parts[:where + 1]) + cta() + ''.join(parts[where + 1:])
    faq = ''.join(f'''
      <details class="acc">
        <summary class="acc-btn"><span>{H.escape(q)}</span><svg aria-hidden="true"><use href="#i-chev"/></svg></summary>
        <div class="acc-panel"><p>{H.escape(a)}</p></div>
      </details>''' for q, a in p['faq'])
    sources = ''.join(f'<li><a href="{u}" target="_blank" rel="noopener nofollow">{H.escape(t)}</a></li>' for t, u in p['sources'])
    related = [q for s in p['related'] for q in POSTS if q['slug'] == s] if p.get('related') else [q for q in POSTS if q['slug'] != p['slug']][:3]
    schema = {
        '@context': 'https://schema.org',
        '@graph': [
            {'@type': 'BlogPosting', 'headline': p['title'], 'description': p['desc'], 'datePublished': p['date'],
             'dateModified': p.get('updated', p['date']), 'image': f'{C.SITE}/og-image.jpg', 'mainEntityOfPage': url,
             'author': {'@type': 'Organization', 'name': 'Tilicho Care', 'url': f'{C.SITE}/'},
             'publisher': {'@type': 'Organization', 'name': 'Tilicho Care Pvt. Ltd.',
                           'logo': {'@type': 'ImageObject', 'url': f'{C.SITE}/favicon-512.png'}}},
            {'@type': 'BreadcrumbList', 'itemListElement': [
                {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': f'{C.SITE}/'},
                {'@type': 'ListItem', 'position': 2, 'name': 'Cleaning tips', 'item': f'{C.SITE}/blog/'},
                {'@type': 'ListItem', 'position': 3, 'name': p['title'], 'item': url}]},
            {'@type': 'FAQPage', 'mainEntity': [
                {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in p['faq']]},
        ]}
    main = f'''    <article>
      <header class="post-head">
        <div class="container container-narrow">
          <ol class="crumbs" aria-label="Breadcrumb"><li><a href="{P}index.html">Home</a></li><li><a href="index.html">Cleaning tips</a></li><li aria-current="page">{p['cat']}</li></ol>
          <div class="post-meta"><span class="post-cat">{p['cat']}</span><time datetime="{p.get('updated', p['date'])}">Updated {nice_date(p.get('updated', p['date']))}</time><span>·</span><span>{read_minutes(p['body'])} min read</span><span>·</span><span>By the Tilicho Care team</span></div>
          <h1>{H.escape(p['title'])}</h1>
          <p class="lead">{H.escape(p['lead'])}</p>
          {toc}
        </div>
      </header>
      <div class="container container-narrow prose">
{body}
        <h2 id="faq">Frequently asked questions</h2>
        <div class="accordion">{faq}
        </div>
        <div class="sources">
          <h2 class="footer-h" style="color:var(--muted)">Sources</h2>
          <ol>{sources}</ol>
          <p>This article is general cleaning advice. Always follow the instructions on your cleaning products.</p>
        </div>
      </div>
    </article>
    <section class="related" aria-labelledby="related-title">
      <div class="container">
        <h2 id="related-title">More cleaning tips</h2>
        <div class="post-grid">
{chr(10).join(card(q, 'h3') for q in related)}
        </div>
      </div>
    </section>'''
    return shell(f'{p["seo_title"]} | Tilicho Care', p['desc'], url, main, ld(schema), 'article')


def index_page():
    url = f'{C.SITE}/blog/'
    desc = 'Practical cleaning tips for Nepali homes from Tilicho Care: how to clean a toilet, cleaning routines, removing hard water stains and safe use of cleaning products.'
    schema = {'@context': 'https://schema.org', '@type': 'Blog', 'name': 'Tilicho Care cleaning tips', 'url': url, 'description': desc,
              'publisher': {'@type': 'Organization', 'name': 'Tilicho Care Pvt. Ltd.', 'url': f'{C.SITE}/'},
              'blogPost': [{'@type': 'BlogPosting', 'headline': p['title'], 'url': f'{C.SITE}/blog/{p["slug"]}.html',
                            'datePublished': p['date']} for p in POSTS]}
    main = f'''    <section class="blog-hero">
      <div class="container">
        <ol class="crumbs" aria-label="Breadcrumb"><li><a href="{P}index.html">Home</a></li><li aria-current="page">Cleaning tips</li></ol>
        <p class="eyebrow">The Tilicho blog</p>
        <h1>Cleaning tips for a fresher home</h1>
        <p>Simple, honest advice on keeping your bathroom clean, from the team behind the Tilicho Toilet Wand.</p>
      </div>
    </section>
    <section class="container" aria-label="Articles">
      <div class="post-grid">
{chr(10).join(card(p) for p in POSTS)}
      </div>
    </section>'''
    return shell('Cleaning Tips & Guides | Tilicho Care Blog', desc, url, main, ld(schema))


os.makedirs(OUT, exist_ok=True)
for p in POSTS:
    open(os.path.join(OUT, p['slug'] + '.html'), 'w', encoding='utf-8').write(post_page(p))
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(index_page())

# sitemap
today = max(p.get('updated', p['date']) for p in POSTS)
urls = [('', '1.0', today), ('blog/', '0.8', today)] + [(f'blog/{p["slug"]}.html', '0.7', p.get('updated', p['date'])) for p in POSTS] + \
       [(f'{s}.html', pr, '2026-12-18') for s, pr in (('shipping', '0.4'), ('returns', '0.4'), ('terms', '0.3'), ('privacy', '0.3'))]
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
    f'  <url><loc>{C.SITE}/{u}</loc><lastmod>{d}</lastmod><priority>{pr}</priority></url>\n' for u, pr, d in urls) + '</urlset>\n'
open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write(sm)
print('blog written:', len(POSTS), 'posts + index; sitemap updated')
