/* =========================================================
   Tilicho Cleaning: site script
   ---------------------------------------------------------
   EDIT YOUR DETAILS HERE. Every page reads them from this block,
   so you only change them in one place.
   ========================================================= */
var TILICHO = {
  // WhatsApp / Viber / phone number: digits only, with country code 977, no "+" or spaces.
  phoneIntl: '9779763615816',
  // How the number is shown on the page.
  phoneDisplay: '+977 9763615816',
  email: 'tilichocare@gmail.com',
  address: '',   // e.g. 'Baneshwor, Kathmandu, Nepal' (address lines stay hidden while empty)
  // Full profile links, e.g. 'https://www.facebook.com/tilichocare'
  facebook: '',
  instagram: 'https://www.instagram.com/tilicho_care/',
  tiktok: '',

  // PRODUCT VIDEOS ("Watch it work" section).
  // Fill ONE option per product. Leave both empty to show the animated demo.
  //   mp4:     a file you upload into the "videos" folder, e.g. 'videos/toilet-wand.mp4'
  //   poster:  (optional) a still image shown before the video plays, e.g. 'videos/toilet-wand.jpg'
  //   youtube: just the video ID from the YouTube link, e.g. for https://youtu.be/AbC123xyz use 'AbC123xyz'
  videos: {
    wand:  { mp4: '', poster: '', youtube: '' }
  }

  // REELS ("Tilicho in real homes" section) are listed directly in index.html (section id="reels"),
  // one <li class="reel-item"> per video. Copy the existing product video block to add another:
  //   data-type="review" for customer feedback, data-type="product" for product description videos;
  //   href = the MP4 file in videos/reels/, data-poster / <img> = its cover image.
  //   For a YouTube Short use href="https://youtube.com/shorts/ID" and add data-youtube="ID".
  //   For an Instagram / TikTok / Facebook reel, use its link as href and leave out data-reel.
  // Use REAL customer videos only, with their permission.
};

(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var C = TILICHO;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasPhone = /^\d{10,15}$/.test(C.phoneIntl);
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- WhatsApp messages ---------- */
  var MSG = {
    hello: 'Hello Tilicho! ',
    wand: 'Hello Tilicho! I would like to order the Tilicho Toilet Wand starter kit (handle, caddy and 16 scrub heads), ' +
      'launch offer NPR 1,559 (20% off NPR 1,949).\nQuantity: 1\nName:\nDelivery address:',
    refill: function (n, f) {
      var price = { '8': '399', '24': '1,099', '32': '1,399' }[n] || '1,099';
      return 'Hello Tilicho! I would like to order the Scrub Heads Refill, ' + n + ' heads, ' + f + ' fragrance, NPR ' + price + '.\n' +
        'Quantity: 1\nName:\nDelivery address:';
    },
    club: 'Hello Tilicho! I would like to join the Refill Club: 24 scrub heads for NPR 999, with a WhatsApp reminder when it\'s time to reorder.\n' +
      'Fragrance (Blue Ocean / Scentless / Forest):\nName:\nDelivery address:',
    addon: 'Hello Tilicho! I would like to order the Tilicho Toilet Wand starter kit at the launch offer NPR 1,559 (20% off NPR 1,949), ' +
      'plus the 24-head add-on for NPR 999 (total NPR 2,558).\nRefill fragrance (Blue Ocean / Scentless / Forest):\nName:\nDelivery address:',
    notify: function (x) { return 'Hello Tilicho! Please let me know when ' + x + ' is available.'; },
    claim: 'Hello Tilicho! I would like to claim the 20% launch offer on the Tilicho Toilet Wand starter kit: NPR 1,559 instead of NPR 1,949.\nQuantity: 1\nName:\nDelivery address:',
    share: 'Hello Tilicho! I would like to share a video review of my Tilicho product.',
    dist: 'Hello Tilicho! I am interested in becoming a Tilicho distributor.\nName:\nBusiness:\nCity/District:'
  };
  function waLink(text) {
    var base = 'https://wa.me/' + (hasPhone ? C.phoneIntl : '');
    return text ? base + '?text=' + encodeURIComponent(text) : base;
  }
  // Order buttons are real links (they work in in-app browsers that block pop-ups)
  function setWa(a, text) { a.href = waLink(text); a.target = '_blank'; a.rel = 'noopener'; }
  // Used only after a form is submitted
  function openWhatsApp(text) {
    var url = waLink(text);
    var w = window.open(url, '_blank');
    if (w) { try { w.opener = null; } catch (e) {} } else { window.location.href = url; }
  }

  /* ---------- Fill in contact details and links ---------- */
  $$('[data-fill]').forEach(function (el) { var v = C[el.getAttribute('data-fill')]; if (v) el.textContent = v; });
  if (C.address) $$('[data-fill="address"]').forEach(function (el) { var box = el.closest('[hidden]'); if (box) box.hidden = false; });
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  $$('[data-link]').forEach(function (a) {
    var type = a.getAttribute('data-link');
    if (type === 'whatsapp') setWa(a, MSG.hello);
    else if (type === 'tel') a.href = 'tel:+' + C.phoneIntl;
    else if (type === 'viber') a.href = 'viber://chat?number=%2B' + C.phoneIntl;
    else if (type === 'email') a.href = 'mailto:' + C.email;
  });
  $$('[data-order="wand"]').forEach(function (a) { setWa(a, MSG.wand); });
  $$('[data-order="refill"]').forEach(function (a) {
    setWa(a, MSG.refill(a.getAttribute('data-pack') || '24', a.getAttribute('data-fragrance') || 'Blue Ocean'));
  });
  $$('[data-order="claim"]').forEach(function (a) { setWa(a, MSG.claim); });
  $$('[data-order="club"]').forEach(function (a) { setWa(a, MSG.club); });
  $$('[data-order="addon"]').forEach(function (a) { setWa(a, MSG.addon); });

  /* Refill pack + fragrance (CSS :has() does the switching; this keeps older browsers in step) */
  var refillBox = document.querySelector('.prod-refill');
  function syncRefill() {
    var pack = refillBox.querySelector('input[name="refill-pack"]:checked');
    var frag = refillBox.querySelector('input[name="refill-fragrance"]:checked');
    var p = pack ? pack.value : '24', f = frag ? frag.value : 'Blue Ocean';
    refillBox.setAttribute('data-fragrance', f);
    refillBox.setAttribute('data-pack', p);
    refillBox.setAttribute('data-pick', p + '|' + f);
  }
  if (refillBox) { syncRefill(); refillBox.addEventListener('change', syncRefill); }
  $$('[data-notify]').forEach(function (a) { setWa(a, MSG.notify(a.getAttribute('data-notify'))); });
  $$('.dist .nojs-only').forEach(function (a) { setWa(a, MSG.dist); });
  // Social icons: link them when a profile URL is set, hide them otherwise (no dead buttons)
  $$('[data-social]').forEach(function (a) {
    var url = C[a.getAttribute('data-social')];
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.hidden = false; } else { a.hidden = true; }
  });
  $$('.social-row').forEach(function (row) {
    if (!row.querySelector('.social:not([hidden])')) row.hidden = true;
  });

  /* ---------- Header: shadow on scroll + mobile menu ---------- */
  var header = document.querySelector('.site-header');
  var ticking = false;
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); ticking = false; }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');
  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && !e.target.closest('.site-header')) setMenu(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) setMenu(false); });
  }

  /* ---------- How it works: product tabs, demo player, real videos ---------- */
  var watch = document.querySelector('.watch');
  var player = document.querySelector('[data-player]');
  if (watch && player) {
    $$('[data-pane]', player).forEach(function (pane) {
      var key = pane.getAttribute('data-pane');
      var v = (C.videos && C.videos[key]) || {};
      var screen = pane.querySelector('.screen');
      var label = 'Tilicho toilet wand';
      if (v.mp4) {
        screen.innerHTML = '';
        var vid = document.createElement('video');
        vid.src = v.mp4; vid.controls = true; vid.playsInline = true; vid.preload = 'metadata';
        if (v.poster) vid.poster = v.poster;
        vid.setAttribute('aria-label', 'Video: how to use the ' + label);
        screen.appendChild(vid);
        pane.setAttribute('data-video', '1');
      } else if (v.youtube) {
        screen.innerHTML = '';
        var btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'yt';
        btn.style.backgroundImage = 'url(https://i.ytimg.com/vi/' + encodeURIComponent(v.youtube) + '/hqdefault.jpg)';
        btn.setAttribute('aria-label', 'Play video: how to use the ' + label);
        btn.innerHTML = '<span class="yt-play"><svg aria-hidden="true"><use href="#i-play"/></svg></span>';
        btn.addEventListener('click', function () {
          var f = document.createElement('iframe');
          f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.youtube) + '?autoplay=1&playsinline=1&rel=0';
          f.title = 'Video: how to use the ' + label;
          f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
          screen.replaceChild(f, btn);
        });
        screen.appendChild(btn);
        pane.setAttribute('data-video', '1');
      }
    });

    var restart = function () {
      if (!watch.getAnimations) return;
      watch.getAnimations({ subtree: true }).forEach(function (a) { a.currentTime = 0; });
    };
    var current = function () { var r = watch.querySelector('.demo-radio:checked'); return r ? r.value : 'wand'; };
    var sync = function () {
      var key = current();
      watch.setAttribute('data-current', key);   // fallback for browsers without :has()
      var pane = player.querySelector('[data-pane="' + key + '"]');
      var isVideo = pane.getAttribute('data-video') === '1';
      player.classList.toggle('has-video', isVideo);
      $$('[data-steps]', watch).forEach(function (ol) { ol.classList.toggle('is-static', isVideo); });
      $$('video', player).forEach(function (v) { if (!v.closest('[data-pane="' + key + '"]')) v.pause(); });
    };
    $$('.demo-radio', watch).forEach(function (r) {
      r.addEventListener('change', function () { sync(); requestAnimationFrame(restart); });
    });
    sync();

    var toggleBtn = player.querySelector('[data-action="toggle"]');
    toggleBtn.addEventListener('click', function () {
      var paused = !watch.classList.contains('is-paused');
      watch.classList.toggle('is-paused', paused);
      player.classList.toggle('is-paused', paused);
      toggleBtn.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
    });
    player.querySelector('[data-action="restart"]').addEventListener('click', restart);
  }

  /* ---------- Reels (listed in index.html; the player is an enhancement, links still work without it) ---------- */
  var reelRow = document.getElementById('reel-row');
  var reelModal = document.getElementById('reel-modal');
  if (reelRow) {
    $$('[data-share-reel]', reelRow).forEach(function (a) { setWa(a, MSG.share); });
    $$('.reel-filters input').forEach(function (r) {
      r.addEventListener('change', function () {
        $$('.reel-item', reelRow).forEach(function (it) {   // fallback for browsers without :has()
          var ty = it.getAttribute('data-type');
          it.style.display = (r.value === 'all' || ty === 'all' || ty === r.value) ? '' : 'none';
        });
        reelRow.scrollTo({ left: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    });
    $$('[data-reel-scroll]').forEach(function (b) {
      b.addEventListener('click', function () {
        var card = reelRow.querySelector('.reel-item');
        var stepW = card ? card.getBoundingClientRect().width + 14 : 260;
        reelRow.scrollBy({ left: +b.getAttribute('data-reel-scroll') * stepW * 2, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    });

    /* slider: arrows, dots, gentle auto-slide (only when the cards don't all fit) */
    (function () {
      var navBox = document.querySelector('.reel-nav'); if (!navBox) return;
      var dotsBox = navBox.querySelector('.reel-dots'), items = [], dots = [], idx = 0, auto = null, userTouched = false;
      function cards() { return $$('.reel-item', reelRow).filter(function (it) { return it.offsetParent !== null; }); }
      function overflow() { return reelRow.scrollWidth - reelRow.clientWidth > 8; }
      function current() {
        var max = reelRow.scrollWidth - reelRow.clientWidth;
        if (reelRow.scrollLeft <= 4) return 0;
        if (reelRow.scrollLeft >= max - 4) return items.length - 1;
        var mid = reelRow.getBoundingClientRect().left + reelRow.clientWidth / 2, best = 0, bestD = 1e9;
        items.forEach(function (it, i) { var r = it.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < bestD) { bestD = d; best = i; } });
        return best;
      }
      function go(i) {
        if (!items.length) return;
        idx = (i + items.length) % items.length;
        var it = items[idx];
        reelRow.scrollTo({ left: it.offsetLeft - (reelRow.clientWidth - it.offsetWidth) / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      function mark() { idx = current(); dots.forEach(function (d, i) { d.setAttribute('aria-current', i === idx ? 'true' : 'false'); }); }
      function build() {
        items = cards(); dotsBox.innerHTML = ''; dots = [];
        navBox.hidden = !overflow();
        items.forEach(function (it, i) {
          var d = document.createElement('button'); d.type = 'button'; d.className = 'reel-dot';
          d.setAttribute('aria-label', 'Show video ' + (i + 1) + ' of ' + items.length);
          d.addEventListener('click', function () { stop(); go(i); });
          dotsBox.appendChild(d); dots.push(d);
        });
        mark();
      }
      function stop() { userTouched = true; clearInterval(auto); auto = null; }
      function start() {
        if (reduceMotion || userTouched || auto || !overflow()) return;
        auto = setInterval(function () { if (!document.hidden && !(reelModal && reelModal.open)) go(idx + 1); }, 4500);
      }
      $$('[data-reel-go]', navBox).forEach(function (b) { b.addEventListener('click', function () { stop(); go(current() + +b.getAttribute('data-reel-go')); }); });
      ['pointerdown', 'touchstart', 'wheel', 'keydown', 'focusin'].forEach(function (ev) { reelRow.addEventListener(ev, stop, { passive: true }); });
      var t; reelRow.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(mark, 60); }, { passive: true });
      window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { build(); start(); }, 200); });
      $$('.reel-filters input').forEach(function (r) { r.addEventListener('change', function () { setTimeout(build, 50); }); });
      build();
      if ('IntersectionObserver' in window) {   // only slide while the section is on screen
        new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) start(); else { clearInterval(auto); auto = null; } }); }, { threshold: 0.5 }).observe(reelRow);
      }
    })();

    var esc = function (t) { return String(t || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var tagOf = function (el) { var t = el.querySelector('.reel-tag'); return t ? t.textContent : 'Video'; };
    if (reelModal && reelModal.showModal) {
      var stage = reelModal.querySelector('.reel-stage');
      var cap = reelModal.querySelector('.reel-modal-cap');
      var cur = null;
      var visible = function () { return $$('[data-reel]', reelRow).filter(function (a) { return a.offsetParent !== null; }); };
      var closeReel = function () { stage.innerHTML = ''; if (reelModal.open) reelModal.close(); document.body.style.overflow = ''; };
      var showReel = function (a) {
        cur = a;
        stage.innerHTML = '';
        var title = a.getAttribute('data-title') || '', name = a.getAttribute('data-name') || '';
        var yt = a.getAttribute('data-youtube');
        if (yt) {
          var f = document.createElement('iframe');
          f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(yt) + '?autoplay=1&playsinline=1&rel=0';
          f.title = tagOf(a) + ': ' + title;
          f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
          stage.appendChild(f);
        } else {
          var v = document.createElement('video');
          v.src = a.getAttribute('href'); v.controls = true; v.playsInline = true; v.autoplay = true;
          var pst = a.getAttribute('data-poster'); if (pst) v.poster = pst;
          v.setAttribute('aria-label', tagOf(a) + ': ' + title);
          stage.appendChild(v);
          var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
        }
        cap.innerHTML = '<span class="reel-tag">' + esc(tagOf(a)) + '</span><b>' + esc(title) + '</b>' + (name ? '<span>' + esc(name) + '</span>' : '');
        var vis = visible(), k = vis.indexOf(a);
        reelModal.querySelector('[data-reel-step="-1"]').hidden = k <= 0;
        reelModal.querySelector('[data-reel-step="1"]').hidden = k < 0 || k >= vis.length - 1;
        if (!reelModal.open) { reelModal.showModal(); document.body.style.overflow = 'hidden'; }
      };
      var stepReel = function (d) { var vis = visible(), k = vis.indexOf(cur) + d; if (k >= 0 && k < vis.length) showReel(vis[k]); };
      reelRow.addEventListener('click', function (e) {
        var a = e.target.closest('[data-reel]');
        if (a) { e.preventDefault(); showReel(a); }
      });
      reelModal.querySelector('[data-reel-close]').addEventListener('click', closeReel);
      $$('[data-reel-step]', reelModal).forEach(function (b) { b.addEventListener('click', function () { stepReel(+b.getAttribute('data-reel-step')); }); });
      reelModal.addEventListener('close', function () { stage.innerHTML = ''; document.body.style.overflow = ''; });
      reelModal.addEventListener('click', function (e) { if (e.target === reelModal || e.target.classList.contains('reel-modal-inner')) closeReel(); });
      reelModal.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') stepReel(1); if (e.key === 'ArrowLeft') stepReel(-1); });
      var sx = 0, sy = 0;
      reelModal.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
      reelModal.addEventListener('touchend', function (e) {
        var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) stepReel(dx < 0 ? 1 : -1);
        else if (dy > 100 && Math.abs(dy) > Math.abs(dx)) closeReel();
      }, { passive: true });
    }
  }

  /* ---------- Forms → WhatsApp / email ---------- */
  function validate(form) {
    var ok = true;
    $$('[required]', form).forEach(function (f) {
      var bad = !f.value.trim();
      f.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (bad && ok) { f.focus(); ok = false; }
    });
    var err = form.querySelector('.form-error');
    if (err) err.hidden = ok;
    return ok;
  }
  function val(form, name) { var f = form.elements[name]; return f ? f.value.trim() : ''; }

  var dForm = document.getElementById('distributor-form');
  if (dForm) dForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate(dForm)) return;
    openWhatsApp('Hello Tilicho! I am interested in becoming a distributor.' +
      '\nName: ' + val(dForm, 'name') + '\nBusiness: ' + val(dForm, 'business') +
      '\nCity/District: ' + val(dForm, 'city') + '\nPhone: ' + val(dForm, 'phone') +
      (val(dForm, 'message') ? '\nMessage: ' + val(dForm, 'message') : ''));
  });

  var cForm = document.getElementById('contact-form');
  if (cForm) cForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate(cForm)) return;
    var name = val(cForm, 'name'), phone = val(cForm, 'phone'), message = val(cForm, 'message');
    var via = e.submitter ? e.submitter.value : 'whatsapp';
    if (via === 'email') {
      window.location.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent('Website enquiry from ' + name) +
        '&body=' + encodeURIComponent(message + '\n\nName: ' + name + '\nPhone: ' + phone);
    } else {
      openWhatsApp('Hello Tilicho! My name is ' + name + ' (' + phone + ').\n' + message);
    }
  });
  $$('.form [required]').forEach(function (f) {
    f.addEventListener('input', function () { if (f.value.trim()) f.setAttribute('aria-invalid', 'false'); });
  });

  /* ---------- Scroll reveal, pause off-screen loops, floating buttons ---------- */
  if ('IntersectionObserver' in window) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-visible');
        revealObs.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.reveal').forEach(function (el) {
      var sibs = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); }) : [];
      var i = sibs.indexOf(el);
      if (i > 0) el.style.transitionDelay = Math.min(i, 4) * 90 + 'ms';
      revealObs.observe(el);
    });
    // safety net: never leave content invisible
    setTimeout(function () { $$('.reveal').forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-visible'); }); }, 2500);

    var animObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle('is-offscreen', !en.isIntersecting); });
    });
    $$('[data-anim]').forEach(function (el) { animObs.observe(el); });

    var hero = document.querySelector('.hero');
    var waFloat = document.querySelector('.wa-float');
    var buybar = document.querySelector('.buybar');
    var heroVisible = true, contactVisible = false, typing = false;
    var syncBars = function () {
      if (waFloat) waFloat.classList.toggle('is-hidden', heroVisible);
      if (buybar) buybar.classList.toggle('is-hidden', heroVisible || contactVisible || typing);
    };
    if (hero) {
      if (waFloat) waFloat.classList.add('is-hidden');
      new IntersectionObserver(function (entries) { heroVisible = entries[0].isIntersecting; syncBars(); }).observe(hero);
    }
    var contactSec = document.getElementById('contact');
    if (contactSec && buybar) {
      new IntersectionObserver(function (entries) { contactVisible = entries[0].isIntersecting; syncBars(); }, { threshold: 0.15 }).observe(contactSec);
    }
    document.addEventListener('focusin', function (e) { if (e.target.matches('input:not([type="radio"]), textarea')) { typing = true; syncBars(); } });
    document.addEventListener('focusout', function (e) { if (e.target.matches('input:not([type="radio"]), textarea')) { typing = false; syncBars(); } });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Starter kit choice ---------- */
  $$('.kit input[name="kit"]').forEach(function (i) {
    function sync() { if (i.checked) i.closest('.kit').setAttribute('data-kit', i.value); }
    i.addEventListener('change', sync); sync();
  });

  /* ---------- 20% offer pop-up ---------- */
  (function () {
    var pop = document.getElementById('offer-pop');
    if (!pop || typeof pop.showModal !== 'function') return;
    var KEY = 'tilicho-offer-shown', DAYS = 3;
    try { var last = +localStorage.getItem(KEY); if (last && Date.now() - last < DAYS * 864e5) return; } catch (e) {}
    var timer = null, done = false;
    function busy() {
      var el = document.activeElement;
      return document.querySelector('dialog[open]') || (nav && nav.classList.contains('is-open')) ||
        (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
    }
    function show() {
      if (done) return;
      if (busy()) { timer = setTimeout(show, 2000); return; }   // menu open or typing: try again shortly
      done = true;
      pop.showModal();
      try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
    }
    timer = setTimeout(show, 5000);   // owner (Jan 2027): pop up after about 5 s on the site
    pop.addEventListener('click', function (e) { if (e.target === pop) pop.close(); });   // tap outside the card closes it
    var claim = pop.querySelector('.offer-claim');
    if (claim) claim.addEventListener('click', function () { setTimeout(function () { pop.close(); }, 300); });
  })();
})();
