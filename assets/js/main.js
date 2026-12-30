(function () {
  'use strict';

  var DATA = window.FROM2MAM_DATA;
  if (!DATA) {
    document.documentElement.className = document.documentElement.className.replace(/\bjs\b/, '');
    return;
  }

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function pad(n) { return String(n).padStart(2, '0'); }

  function safe(fn) {
    try { fn(); } catch (err) { if (window.console) console.error('[FROM2MAM] 表示の一部を作れませんでした：', err); }
  }
  function names(o) { return { en: (o && o.en) || '', ja: (o && o.ja) || '' }; }

  function externalUrlOf(m) {
    var u = m && typeof m.externalUrl === 'string' ? m.externalUrl.trim() : '';
    if (!/^https?:\/\/\S+$/i.test(u)) return '';

    var local = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i;
    if (local.test(u)) {
      if (/^(localhost|127\.0\.0\.1)$/i.test(location.hostname)) return u;

      if (/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname)) return u.replace(/(localhost|127\.0\.0\.1)/i, location.hostname);
      return '';
    }
    return u;
  }

  function photoBox(image, o) {
    var src = image && (image.src || (typeof image === 'string' ? image : null));
    if (src) {
      var box = el('div', 'photo' + (o.hero ? ' photo--hero' : ''));
      var img = document.createElement('img');
      img.src = src;
      var alt = (image && image.alt) || o.alt || '';
      if (!alt) {
        alt = o.nameJa ? o.nameJa + 'の写真' : '';
        if (window.console) console.warn('[FROM2MAM] 写真の説明文（alt）が未入力です：', src);
      }
      img.alt = alt;
      img.style.setProperty('--pos', (image && image.position) || '50% 50%');
      if (image && image.positionSp) img.style.setProperty('--pos-sp', image.positionSp);
      if (o.lazy) img.loading = 'lazy';
      if (o.priority) {
        img.setAttribute('fetchpriority', 'high');
      } else {
        img.decoding = 'async';
      }
      if (image && image.srcSp) {
        var pic = document.createElement('picture');
        var source = document.createElement('source');
        source.media = '(max-width: 767px)'; source.srcset = image.srcSp;
        pic.appendChild(source); pic.appendChild(img);
        box.appendChild(pic);
      } else {
        box.appendChild(img);
      }
      return box;
    }
    var ph = el('div', 'ph' + (o.hero ? ' ph--hero' : '') + (o.alt2 ? ' ph--alt' : ''));
    ph.setAttribute('data-name', o.nameEn);
    var label = el('p', 'ph__label');
    var en = el('span', null, 'Photo to be selected'); en.lang = 'en';
    label.appendChild(en);
    label.appendChild(el('span', null, '写真選定中'));
    label.appendChild(el('span', 'visually-hidden', '（' + o.nameJa + 'の写真が入ります）'));
    ph.appendChild(label);
    return ph;
  }

  window.F2M = { el: el, pad: pad, photoBox: photoBox, safe: safe, externalUrlOf: externalUrlOf };

  function bind(name, value) {
    if (!value) return;
    document.querySelectorAll('[data-bind="' + name + '"]').forEach(function (n) { n.textContent = value; });
  }
  bind('tagline-ja', DATA.brand && DATA.brand.tagline && DATA.brand.tagline.ja);

  (function () {
    var intro = DATA.brand && DATA.brand.intro && DATA.brand.intro.ja;
    if (!intro) return;
    (Array.isArray(intro) ? intro : [intro]).forEach(function (t, i) { bind('intro-ja-' + (i + 1), t); });
  })();
  bind('pricing-notice', DATA.pricing && DATA.pricing.notice);
  if (DATA.studio) {
    bind('studio-address', DATA.studio.address);
    bind('studio-reservation', DATA.studio.reservation);
    if (DATA.studio.address && DATA.studio.reservation) bind('studio-line', DATA.studio.address + '｜' + DATA.studio.reservation);
  }

  safe(function logo() {
    var lg = DATA.brand && DATA.brand.logo;
    if (!lg || !lg.src) return;
    var mark = document.getElementById('logo-mark');
    if (mark) {
      var m = document.createElement('img');
      m.src = lg.src; m.alt = ''; m.decoding = 'async';
      mark.appendChild(m); mark.hidden = false;

      mark.style.setProperty('--logo-mask', 'url("' + new URL(lg.src, document.baseURI).href + '")');
    }
    var foot = document.getElementById('footer-logo');
    if (foot) {
      var f = document.createElement('img');
      f.src = lg.src; f.alt = lg.alt || 'FROM2MAM PHOTO STUDIO'; f.decoding = 'async'; f.loading = 'lazy';
      f.width = 1536; f.height = 1024;
      foot.textContent = ''; foot.classList.add('site-footer__logo--image'); foot.appendChild(f);
    }
  });

  safe(function studio() {
    var st = DATA.studio, dl = document.getElementById('studio-details');
    if (!st || !dl || !st.details || !st.details.length) return;
    dl.textContent = '';
    st.details.forEach(function (d) {
      if (!d || !d.label || !d.value) return;
      var row = el('div', 'info-list__row');
      row.appendChild(el('dt', null, d.label));
      var dd = el('dd');
      if (d.url) {
        var a = el('a', 'text-link', d.value + (/^https?:/i.test(d.url) ? '（外部サイト）' : ''));
        a.href = d.url; a.rel = 'noopener';
        dd.appendChild(a);
      } else {
        dd.textContent = d.value;
      }
      row.appendChild(dd);
      dl.appendChild(row);
    });
    var note = document.getElementById('studio-note');
    if (note) { if (st.note) note.textContent = st.note; else note.hidden = true; }
  });

  safe(function studioPhoto() {
    var img = DATA.studio && DATA.studio.image;
    var box = document.querySelector('.studio__photo');
    if (!box || !img || !img.src) return;
    var photo = photoBox(img, { nameEn: 'Studio', nameJa: 'スタジオ', lazy: true });
    photo.style.setProperty('--ratio', '4 / 3'); photo.style.setProperty('--ratio-text', "'4:3'");
    box.textContent = '';
    box.appendChild(photo);

    var more = (img.more || []).filter(function (m) { return m && m.src; }).slice(0, 3);
    if (more.length) {
      var row = el('ul', 'studio__more');
      more.forEach(function (m) {
        var li = el('li');
        var p = photoBox(m, { nameEn: 'Studio', nameJa: 'スタジオ', lazy: true });
        p.style.setProperty('--ratio', '1 / 1');
        li.appendChild(p);
        row.appendChild(li);
      });
      box.appendChild(row);
    }
  });

  safe(function menus() {
    var grid = document.getElementById('menu-grid');
    if (!grid || !DATA.menus) return;
    var list = DATA.menus.filter(function (m) { return m && m.published !== false && m.name && (m.name.en || m.name.ja); })
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    var anyLink = false;
    if (!list.length) return;
    grid.textContent = '';
    grid.classList.remove('menu-grid--static');
    list.forEach(function (m, i) {
      var li = el('li', 'menu-tile reveal');
      var article = el('article');
      var media = el('div', 'menu-tile__media');
      media.appendChild(photoBox(m.image, { nameEn: m.name.en, nameJa: m.name.ja, alt2: i % 2 === 1, lazy: true }));
      article.appendChild(media);

      var no = el('p', 'menu-tile__no', pad(i + 1)); no.setAttribute('aria-hidden', 'true');
      article.appendChild(no);

      var h3 = el('h3', 'menu-tile__title');
      var en = el('span', 'menu-tile__en'); en.lang = 'en';
      en.appendChild(el('span', 'menu-tile__en-text', m.name.en));
      var ja = el('span', 'menu-tile__ja', m.name.ja);
      if (m.href) {
        anyLink = true;
        li.classList.add('menu-tile--link');

        var a = el('a', 'menu-tile__link'); a.href = externalUrlOf(m) || m.href;
        a.appendChild(en); a.appendChild(document.createTextNode(' ')); a.appendChild(ja);
        h3.appendChild(a);
      } else {
        h3.appendChild(en); h3.appendChild(document.createTextNode(' ')); h3.appendChild(ja);
      }
      article.appendChild(h3);
      if (m.lead && m.lead.ja) article.appendChild(el('p', 'menu-tile__lead', m.lead.ja));
      if (m.href) {
        var more = el('p', 'menu-tile__more'); more.setAttribute('aria-hidden', 'true');
        var v = el('span', null, 'View more'); v.lang = 'en';
        more.appendChild(v); more.appendChild(el('span', null, '詳しく見る'));
        article.appendChild(more);
      }
      li.appendChild(article);
      grid.appendChild(li);
    });
    var note = document.getElementById('menu-detail-note');
    if (note && anyLink && list.every(function (m) { return m.href; })) note.hidden = true;
  });

  function igIcon() {
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'ig-icon'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
    [['rect', { x: 3, y: 3, width: 18, height: 18, rx: 5 }], ['circle', { cx: 12, cy: 12, r: 4.2 }], ['circle', { cx: 17.3, cy: 6.7, r: 1.1, fill: 'currentColor', stroke: 'none' }]].forEach(function (s) {
      var e = document.createElementNS(ns, s[0]);
      Object.keys(s[1]).forEach(function (k) { e.setAttribute(k, s[1][k]); });
      svg.appendChild(e);
    });
    return svg;
  }

  safe(function contact() {
    var slot = document.getElementById('contact-slot');
    var c = DATA.contact && DATA.contact.current;
    if (!slot || !c || !c.url) return;
    var external = /^https?:/i.test(c.url);
    var isLine = /^https?:\/\/(lin\.ee|line\.me)\//i.test(c.url);
    var a = el('a', 'btn', (c.label || 'お問い合わせはこちら') + (!isLine && external ? '（外部サイト）' : ''));
    a.href = c.url;
    if (external) a.rel = 'noopener';
    slot.textContent = '';
    slot.appendChild(a);
    if (isLine) slot.appendChild(el('p', 'note', 'ボタンを押すと、LINE が開きます。'));

    if (c.instagram && /^https:\/\//i.test(c.instagram)) {
      var ig = el('a', 'text-link reservation__sns ig-link', 'Instagram（外部サイト）'); ig.href = c.instagram; ig.rel = 'noopener'; ig.insertBefore(igIcon(), ig.firstChild);
      var p = el('p', 'reservation__sns-row'); p.appendChild(ig); slot.appendChild(p);
    }
  });

  function faqAuto(kind) {
    var ms = (DATA.menus || []).filter(function (m) { return m && m.published !== false && m.plans && m.plans.length; })
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    var yenT = function (n) { return n.toLocaleString('ja-JP') + '円'; };
    if (kind === 'prices') {
      var all = [];
      ms.forEach(function (m) { m.plans.forEach(function (p) { if (typeof p.price === 'number') all.push(p.price); }); });
      var items = ms.map(function (m) {
        return m.plans.length === 1 ? m.name.ja + '：' + yenT(m.plans[0].price)
          : m.name.ja + '：' + m.plans.map(function (p) { return p.name + ' ' + yenT(p.price); }).join('／');
      });
      return { text: 'FROM2MAM PHOTO STUDIO の撮影料金は、プランごとに ' + yenT(Math.min.apply(null, all)) + '〜' + yenT(Math.max.apply(null, all)) + '（税込）です。', items: items };
    }
    var groups = [], idx = {};
    ms.forEach(function (m) {
      var ds = {}; m.plans.forEach(function (p) { if (p.duration) (ds[p.duration] = ds[p.duration] || []).push(p.name); });
      var keys = Object.keys(ds);
      keys.forEach(function (d) {
        var label = keys.length === 1 ? m.name.ja : m.name.ja + '（' + ds[d].join('・') + '）';
        if (!(d in idx)) { idx[d] = groups.length; groups.push([d, []]); }
        groups[idx[d]][1].push(label);
      });
    });
    return { text: 'FROM2MAM PHOTO STUDIO の撮影時間は、メニューやプランによって変わります（目安）。', items: groups.map(function (g) { return g[0] + '：' + g[1].join('・'); }) };
  }
  safe(function faq() {
    var list = document.getElementById('faq-list');
    if (!list || list.children.length || !Array.isArray(DATA.faq)) return;
    var pick = (list.getAttribute('data-faq-pick') || '').split(',').filter(Boolean).map(Number);
    DATA.faq.forEach(function (f, i) {
      if (!f || !f.q) return;
      if (pick.length && pick.indexOf(i) < 0) return;
      var d = el('details', 'faq__item'), s = el('summary', 'faq__q');
      s.appendChild(el('span', 'faq__mark', 'Q')); s.appendChild(el('span', 'faq__q-text', f.q));
      var a = el('div', 'faq__a'), ans = f.auto ? faqAuto(f.auto) : { text: f.a || '', items: [] };
      a.appendChild(el('p', null, ans.text));
      if (ans.items.length) { var ul = el('ul', 'bullet-list'); ans.items.forEach(function (t) { ul.appendChild(el('li', null, t)); }); a.appendChild(ul); }
      d.appendChild(s); d.appendChild(a); list.appendChild(d);
    });
  });

  safe(function news() {
    var sec = document.getElementById('news'), list = document.getElementById('news-list');
    if (!sec || !list || !Array.isArray(DATA.news)) return;
    var today = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
    DATA.news.forEach(function (n) {
      if (!n || !n.title || (n.from && today < n.from) || (n.until && today > n.until)) return;
      var item = el('article', 'news__item'), head = el('div', 'news__head'), body = el('div', 'news__body');
      head.appendChild(el('p', 'news__label', 'お知らせ'));
      head.appendChild(el('h2', 'news__title', n.title));
      if (n.period) head.appendChild(el('p', 'news__period', n.period));
      var lead = el('p', 'news__lead');
      (n.lead || []).forEach(function (t) { lead.appendChild(el('span', 'news__line', t)); });
      body.appendChild(lead);
      if (n.notes && n.notes.length) {
        var ul = el('ul', 'news__notes');
        n.notes.forEach(function (t) { ul.appendChild(el('li', null, t)); });
        body.appendChild(ul);
      }
      if (n.link && n.link.href) {
        var p = el('p', 'news__link'), a = el('a', 'text-link', n.link.text);
        a.href = n.link.href; p.appendChild(a); body.appendChild(p);
      }
      item.appendChild(head); item.appendChild(body); list.appendChild(item);
    });
    sec.hidden = !list.children.length;
  });

  safe(function voices() {
    var list = document.getElementById('voice-list');
    if (!list || !Array.isArray(DATA.voices)) return;
    var mode = list.getAttribute('data-voice'), id = (location.search.match(/[?&]id=([^&]+)/) || [])[1] || '';
    var vs = DATA.voices.filter(function (v) { return v && v.text && (mode === 'top' ? v.top : (v.menus || []).indexOf(id) >= 0); });
    if (!vs.length) return;
    vs.forEach(function (v) {
      var li = el('li', 'voice__item'), fig = el('figure', 'voice__fig');
      var stars = el('p', 'voice__stars', '★★★★★'); stars.setAttribute('aria-label', '5つ星のうち5');
      var bq = el('blockquote', 'voice__text'); bq.appendChild(el('p', null, v.text));
      var cap = el('figcaption', 'voice__cat', v.cat + 'のお客様');
      fig.appendChild(stars); fig.appendChild(bq); fig.appendChild(cap); li.appendChild(fig); list.appendChild(li);
    });
    var note = document.getElementById('voice-note'); if (note && DATA.voicesNote) note.textContent = DATA.voicesNote;
    var sec = document.getElementById('voice'); if (sec) sec.hidden = false;
  });

  safe(function footerContact() {
    var c = DATA.contact && DATA.contact.current;
    var ul = document.querySelector('.site-footer__nav ul');
    if (!c || !ul) return;
    var top = ul.lastElementChild;
    [[c.url, 'LINE', 'お問い合わせ（LINE・外部サイト）'], [c.instagram, 'Instagram', '（外部サイト）']].forEach(function (x) {
      if (!x[0] || !/^https:\/\//i.test(x[0])) return;
      var li = el('li'), a = el('a'); a.href = x[0]; a.rel = 'noopener';
      var en = el('span', null, x[1]); en.lang = 'en'; a.appendChild(en); a.appendChild(el('span', 'visually-hidden', x[2]));
      if (x[1] === 'Instagram') { a.classList.add('ig-link'); a.insertBefore(igIcon(), a.firstChild); }
      li.appendChild(a); ul.insertBefore(li, top);
    });
  });

  var navIsOpen = false;
  safe(function nav() {
    var toggle = document.getElementById('nav-toggle');
    var nav = document.getElementById('global-nav');
    var header = document.getElementById('site-header');
    if (!toggle || !nav) return;
    var wide = window.matchMedia('(min-width: 1024px)');
    var text = toggle.querySelector('.nav-toggle__text');

    function set(open, returnFocus) {
      navIsOpen = open;
      if (open) nav.style.top = Math.round(header.getBoundingClientRect().bottom) + 'px';
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
      if (text) text.textContent = open ? 'Close' : 'Menu';
      document.body.classList.toggle('is-locked', open);
      document.dispatchEvent(new CustomEvent('f2m:nav', { detail: open }));
      if (!open && returnFocus) toggle.focus();
    }
    toggle.addEventListener('click', function () { set(!navIsOpen); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a') && navIsOpen) set(false); });
    document.addEventListener('keydown', function (e) {
      if (!navIsOpen) return;
      if (e.key === 'Escape') { set(false, true); return; }
      if (e.key !== 'Tab') return;
      var items = Array.prototype.slice.call(header.querySelectorAll('a[href], button'))
        .filter(function (n) { return n.offsetParent !== null; });
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    function onWide() { if (wide.matches && navIsOpen) set(false); }
    if (wide.addEventListener) wide.addEventListener('change', onWide); else wide.addListener(onWide);
  });

  safe(function hero() {
    var root = document.getElementById('top');
    var frame = document.getElementById('hero-slides');
    var slides = ((DATA.hero && DATA.hero.slides) || []).filter(Boolean).map(function (s) {
      var copy = {}; for (var k in s) copy[k] = s[k];
      copy.label = names(s.label);

      copy.tone = (s.image && s.tone === 'light') ? 'light' : 'dark';

      copy.toneSp = !s.image ? 'dark' : (s.toneSp === 'light' || s.toneSp === 'dark') ? s.toneSp : copy.tone;
      return copy;
    });
    if (!root || !frame || !slides.length) return;

    var interval = (DATA.hero && DATA.hero.intervalMs) || 6000;
    root.style.setProperty('--hero-interval', interval + 'ms');

    frame.textContent = '';
    var nodes = slides.map(function (s, i) {
      var d = el('div', 'hero__slide' + (i === 0 ? ' is-current' : ''));
      d.setAttribute('role', 'group');
      d.setAttribute('aria-roledescription', 'スライド');
      d.setAttribute('aria-label', (i + 1) + ' / ' + slides.length + '：' + s.label.ja);
      if (i !== 0) d.setAttribute('aria-hidden', 'true');
      d.appendChild(photoBox(s.image ? { src: s.image, srcSp: s.imageSp, alt: s.alt, position: s.position, positionSp: s.positionSp } : null,
        { hero: true, nameEn: s.label.en, nameJa: s.label.ja, alt2: i % 2 === 1, lazy: i !== 0, priority: i === 0 }));
      frame.appendChild(d);
      return d;
    });

    var current = document.getElementById('hero-current');
    var controls = document.getElementById('hero-controls');
    var dotsBox = document.getElementById('hero-dots');
    var pauseBtn = document.getElementById('hero-pause');
    var index = 0, timer = null;
    var smallScreen = window.matchMedia('(max-width: 767px)');
    var userPaused = reduceMotion.matches;
    var hover = false, focus = false, hiddenTab = false, navOpen = false;

    function renderCurrent() {
      var s = slides[index];
      applyTone();
      current.textContent = '';
      current.appendChild(el('span', 'label', pad(index + 1) + ' / ' + pad(slides.length)));
      var en = el('span', 'hero__current-name', s.label.en); en.lang = 'en';

      var ext = externalUrlOf((DATA.menus || []).filter(function (x) { return x && x.id === s.menuId; })[0]);
      if (ext) {
        var link = el('a', 'hero__current-link'); link.href = ext;
        link.setAttribute('aria-label', s.label.ja + '（' + s.label.en + '）の専用ページへ');
        link.appendChild(en);
        en = link;
      }
      current.appendChild(en);
      current.appendChild(el('span', null, s.label.ja));
    }
    function applyTone() {
      var s = slides[index];
      var t = smallScreen.matches ? s.toneSp : s.tone;
      root.setAttribute('data-tone', t);
      document.dispatchEvent(new CustomEvent('f2m:tone', { detail: t }));
    }

    if (smallScreen.addEventListener) smallScreen.addEventListener('change', applyTone); else smallScreen.addListener(applyTone);
    renderCurrent();
    current.hidden = false;
    if (slides.length < 2) return;

    var dots = slides.map(function (s, i) {
      var b = el('button', 'hero-dot'); b.type = 'button';
      b.setAttribute('aria-label', 'スライド ' + (i + 1) + '（' + s.label.ja + '）を表示');
      if (i === 0) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function () { go(i); });
      dotsBox.appendChild(b);
      return b;
    });
    controls.hidden = false;

    function shouldPlay() { return !userPaused && !hover && !focus && !hiddenTab && !navOpen; }
    function schedule() {
      clearTimeout(timer);
      root.classList.remove('is-playing');
      if (!shouldPlay()) return;
      void root.offsetWidth;
      root.classList.add('is-playing');
      timer = setTimeout(function () { go(index + 1, true); }, interval);
    }
    function go(n, auto) {
      index = (n + slides.length) % slides.length;
      nodes.forEach(function (d, i) {
        d.classList.toggle('is-current', i === index);
        if (i === index) d.removeAttribute('aria-hidden'); else d.setAttribute('aria-hidden', 'true');
      });
      dots.forEach(function (b, i) { if (i === index) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      renderCurrent();
      schedule();
    }
    function setPaused(p) {
      userPaused = p;
      root.classList.toggle('is-paused', p);
      pauseBtn.setAttribute('aria-label', p ? 'スライドの自動切り替えを再開' : 'スライドの自動切り替えを停止');
      current.setAttribute('aria-live', p ? 'polite' : 'off');
      schedule();
    }

    pauseBtn.addEventListener('click', function () { setPaused(!userPaused); });
    document.getElementById('hero-prev').addEventListener('click', function () { go(index - 1); });
    document.getElementById('hero-next').addEventListener('click', function () { go(index + 1); });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
    });
    if (window.matchMedia('(hover: hover)').matches) {
      root.addEventListener('mouseenter', function () { hover = true; schedule(); });
      root.addEventListener('mouseleave', function () { hover = false; schedule(); });
    }
    root.addEventListener('focusin', function (e) {
      var kb = false;
      try { kb = e.target.matches(':focus-visible'); } catch (err) { kb = true; }
      focus = kb; schedule();
    });
    root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) { focus = false; schedule(); } });
    document.addEventListener('visibilitychange', function () { hiddenTab = document.hidden; schedule(); });
    document.addEventListener('f2m:nav', function (e) { navOpen = !!e.detail; schedule(); });

    setPaused(userPaused);
  });

  safe(function headerState() {
    var header = document.getElementById('site-header');
    if (!header) return;
    var hero = document.body.classList.contains('has-hero') ? document.getElementById('top') : null;
    var small = window.matchMedia('(max-width: 767px)');
    var lastY = window.pageYOffset || 0, ticking = false, keyboard = false, focusInside = false;

    function update() {
      ticking = false;
      var y = window.pageYOffset || 0;
      var h = header.offsetHeight;
      if (hero) {
        var over = !navIsOpen && hero.getBoundingClientRect().bottom > h;
        header.classList.toggle('is-solid', !over);
        header.setAttribute('data-tone', over ? (hero.getAttribute('data-tone') || 'dark') : 'solid');
      }
      var hide = header.classList.contains('is-hidden');
      if (!small.matches || navIsOpen || keyboard || focusInside || y <= h) {
        hide = false; lastY = y;
      } else if (y > lastY + 8) {
        hide = true; lastY = y;
      } else if (y < lastY - 8) {
        hide = false; lastY = y;
      }
      header.classList.toggle('is-hidden', hide);
    }
    function request() { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    document.addEventListener('f2m:nav', update);
    document.addEventListener('f2m:tone', update);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;
      keyboard = true; update();
    });
    document.addEventListener('pointerdown', function () { keyboard = false; });
    header.addEventListener('focusin', function () { focusInside = true; update(); });
    header.addEventListener('focusout', function (e) { if (!header.contains(e.relatedTarget)) { focusInside = false; } });
    update();
  });

  safe(function reveal() {
    var items = document.querySelectorAll('.reveal');
    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      items.forEach(function (n) { n.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    items.forEach(function (n) { io.observe(n); });

    setTimeout(function () { items.forEach(function (n) { if (n.getBoundingClientRect().top < window.innerHeight) n.classList.add('is-visible'); }); }, 1500);
  });
})();
