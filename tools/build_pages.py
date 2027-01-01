"""Regenerates privacy/terms/returns/shipping/404 pages from the text below,
re-using the header, footer and icons from index.html.  Run: python3 tools/build_pages.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import site_chrome as C
ROOT = C.ROOT
analytics = C.ANALYTICS
UPDATED = 'Last updated: 21 December 2026'

def page(slug, title, desc, body, noindex=False):
    robots = "\n  <meta name=\"robots\" content=\"noindex\">\n  <base href=\"/\">" if noindex else ""
    canonical = '' if noindex else f'\n  <link rel="canonical" href="https://tilichocare.com/{slug}.html">'
    return f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{title} | Tilicho Care</title>
  <meta name="description" content="{desc}">{canonical}{robots}
  <meta name="theme-color" content="#003888">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Tilicho Care">
  <meta property="og:title" content="{title} | Tilicho Care">
  <meta property="og:description" content="{desc}">
  <meta property="og:image" content="https://tilichocare.com/og-image.jpg">
{C.head_links('')}

{analytics}

</head>
<body class="legal-page">
  <a class="skip-link" href="#main">Skip to content</a>
  {C.SPRITE}
{C.top('')}
  <main id="main" class="legal">
    <div class="container container-narrow">
      <a class="back-link" href="index.html"><svg class="ico" style="transform:scaleX(-1)" aria-hidden="true"><use href="#i-arrow"/></svg>Back to home</a>
{body}
    </div>
  </main>
  {C.footer('')}
{C.tail('')}
</body>
</html>
'''

CONTACT = '<p>Questions? Contact us on WhatsApp at <a data-link="whatsapp" href="index.html#contact"><span data-fill="phoneDisplay">+977 9763615816</span></a> or email <a data-link="email" href="mailto:tilichocare@gmail.com" data-fill="email">tilichocare@gmail.com</a>.</p>'

PAGES = {
'privacy': ('Privacy Policy', 'How Tilicho Care collects, uses and protects your personal information.', f'''
      <h1>Privacy Policy</h1>
      <p class="updated">{UPDATED}</p>
      <p>Tilicho Care Pvt. Ltd. ("Tilicho", "we", "us") respects your privacy. This policy explains what information we collect when you visit tilichocare.com or order from us, and how we use it.</p>
      <h2>Information we collect</h2>
      <ul>
        <li><strong>Details you give us:</strong> your name, phone number, delivery address and any message you send through our website forms, WhatsApp, Viber, email or social media.</li>
        <li><strong>Order details:</strong> the products you order, the quantity and delivery information.</li>
        <li><strong>Website usage:</strong> if we use analytics tools (such as Google Analytics or the Meta Pixel), they may collect information like your device type, pages visited and how you reached our site, using cookies or similar technology.</li>
      </ul>
      <h2>How we use your information</h2>
      <ul>
        <li>To confirm, prepare and deliver your orders.</li>
        <li>To reply to your questions, distributor enquiries and feedback.</li>
        <li>To arrange replacements for products that arrive damaged.</li>
        <li>To improve our website, products and service.</li>
        <li>To tell you about new products or offers, only if you have agreed to hear from us.</li>
      </ul>
      <h2>Sharing your information</h2>
      <p>We do not sell your personal information. We only share it with people who help us serve you, such as delivery partners who need your name, phone number and address to deliver your order, or where the law requires it.</p>
      <h2>WhatsApp and other messaging apps</h2>
      <p>When you contact us through WhatsApp, Viber or social media, those messages are also handled by those companies under their own privacy policies.</p>
      <h2>How long we keep information</h2>
      <p>We keep your information only as long as we need it for the purposes above, or as required by the laws of Nepal.</p>
      <h2>Your choices</h2>
      <p>You can ask us to show, correct or delete the personal information we hold about you, or to stop sending you updates, by contacting us.</p>
      <h2>Contact us</h2>
      {CONTACT}'''),
'terms': ('Terms & Conditions', 'Terms and conditions for using tilichocare.com and buying Tilicho products.', f'''
      <h1>Terms &amp; Conditions</h1>
      <p class="updated">{UPDATED}</p>
      <p>These terms apply when you use tilichocare.com or buy products from Tilicho Care Pvt. Ltd. By placing an order you agree to them.</p>
      <h2>Products and prices</h2>
      <ul>
        <li>All prices are in Nepali Rupees (NPR). Delivery charges, where they apply, are confirmed with you before dispatch.</li>
        <li>Prices and product availability may change. The price confirmed to you when we accept your order is the price you pay.</li>
        <li>Product photos are for illustration. Packaging may vary slightly.</li>
      </ul>
      <h2>Orders</h2>
      <p>Orders are placed by contacting us on WhatsApp or our other channels. An order is accepted once we confirm it with you. We may decline or cancel an order, for example if a product is out of stock or the delivery details cannot be confirmed.</p>
      <h2>Launch offer</h2>
      <p>Our first 500 customers get 20% off the Tilicho Toilet Wand starter kit (NPR 1,559 instead of NPR 1,949). The offer ends once 500 customers have ordered. It does not apply to Scrub Heads Refills and cannot be exchanged for cash.</p>
      <h2>Refill packs, Refill Club and add-on</h2>
      <ul>
        <li>Scrub Heads Refills come in packs of 8 heads (NPR 399), 24 heads (NPR 1,099) and 32 heads (NPR 1,399).</li>
        <li><strong>Add-on offer:</strong> when you buy the Tilicho Toilet Wand, you can add one 24-head refill pack for NPR 999. It ships with your set and is a one-time offer per wand order.</li>
        <li><strong>Refill Club:</strong> members can reorder 24-head packs for NPR 999 each, with free delivery inside the valley. We send a WhatsApp reminder when it's time to reorder. You can leave the club at any time by messaging us.</li>
      </ul>
      <h2>Using our products safely</h2>
      <ul>
        <li>Always follow the instructions on the pack.</li>
        <li>Do not flush toilet wand heads. Throw used heads in the bin.</li>
      </ul>
      <h2>Returns</h2>
      <p>Please see our <a href="returns.html">Return &amp; Refund Policy</a>.</p>
      <h2>Liability</h2>
      <p>To the extent allowed by law, Tilicho is not responsible for loss or damage caused by using a product in a way that does not follow its instructions.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of Nepal.</p>
      <h2>Contact us</h2>
      {CONTACT}'''),
'returns': ('Return & Refund Policy', 'Tilicho Care return and replacement policy for products that arrive damaged.', f'''
      <h1>Return &amp; Refund Policy</h1>
      <p class="updated">{UPDATED}</p>
      <p>We want every Tilicho order to reach you in perfect condition. If something arrives damaged, we'll make it right.</p>
      <h2>Damaged on arrival</h2>
      <p>If your product arrives damaged, we will replace it.</p>
      <ul>
        <li>Contact us on WhatsApp <strong>within 48 hours of delivery</strong>.</li>
        <li>Send clear photos (or a short video) of the damaged product and its packaging, plus your name and order details.</li>
        <li>Keep the product and packaging until we have resolved your request.</li>
      </ul>
      <p>Once we confirm the damage, we will send you a replacement. If a replacement is not available, we will discuss a refund with you.</p>
      <h2>What we cannot accept</h2>
      <ul>
        <li>Products that were delivered in good condition but are no longer wanted. Because these are hygiene products, we cannot take back opened or used items.</li>
        <li>Damage caused after delivery, or by not following the product instructions.</li>
        <li>Requests made more than 48 hours after delivery.</li>
      </ul>
      <h2>Contact us</h2>
      {CONTACT}'''),
'shipping': ('Shipping Policy', 'Tilicho Care delivers all over Nepal. Delivery times and charges explained.', f'''
      <h1>Shipping Policy</h1>
      <p class="updated">{UPDATED}</p>
      <h2>Where we deliver</h2>
      <p>We deliver all over Nepal.</p>
      <h2>Delivery time</h2>
      <p>Orders usually take 1–2 days inside Kathmandu Valley and about 3–4 days in the rest of Nepal. When you order, we confirm the delivery date for your address.</p>
      <h2>Delivery charges</h2>
      <ul>
        <li><strong>32-head refill packs:</strong> free delivery anywhere in Nepal.</li>
        <li><strong>24-head refill packs and Refill Club orders:</strong> free delivery inside the valley.</li>
        <li><strong>A refill add-on bought with the wand</strong> ships with your set.</li>
        <li><strong>All other orders:</strong> the charge depends on your location. We always confirm it with you before we dispatch your order.</li>
      </ul>
      <h2>Your delivery details</h2>
      <ul>
        <li>Please give a complete address and a phone number that is reachable on the delivery day.</li>
        <li>If we cannot reach you after several tries, we may need to cancel or reschedule the delivery.</li>
      </ul>
      <h2>When your order arrives</h2>
      <p>Please check your package when it arrives. If anything is damaged, contact us within 48 hours. See our <a href="returns.html">Return &amp; Refund Policy</a>.</p>
      <h2>Contact us</h2>
      {CONTACT}'''),
'404': ('Page not found', 'This page could not be found.', '''
      <h1>Sorry, we couldn't find that page</h1>
      <p>The link may be old or mistyped.</p>
      <p><a class="btn btn-primary" href="index.html">Go to the homepage</a></p>'''),
}

for slug, (title, desc, body) in PAGES.items():
    open(os.path.join(ROOT, f'{slug}.html'), 'w', encoding='utf-8').write(page(slug, title, desc, body, noindex=(slug == '404')))
print('pages written')
