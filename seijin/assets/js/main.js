(function () {
  'use strict';

  var CFG = window.SEIJIN_CONFIG || {};
  var PHOTOS = window.SEIJIN_PHOTOS || {};
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var MENU_ID = 'seijin';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function $(id) { return document.getElementById(id); }

  function safe(fn) {
    try { fn(); } catch (err) { if (window.console) console.error('[FROM2MAM 成人式] 表示の一部を作れませんでした：', err); }
  }
  function isHttp(u) { return typeof u === 'string' && /^https?:\/\/[^\s]+$/i.test(u.trim()); }
  function bind(name, value) {
    if (!value) return;
    document.querySelectorAll('[data-bind="' + name + '"]').forEach(function (n) { n.textContent = value; });
  }

  var base = isHttp(CFG.studioBaseUrl) ? CFG.studioBaseUrl.trim() : '';
  if (base && base.slice(-1) !== '/') base += '/';

  var reserveUrl = 'reserve.html';

  safe(function links() {
    document.querySelectorAll('[data-reserve-link]').forEach(function (a) {
      var plan = a.getAttribute('data-plan');
      a.href = reserveUrl + (plan ? '?plan=' + encodeURIComponent(plan) : '');
    });
    if (!base) return;
    document.querySelectorAll('[data-studio-link]').forEach(function (a) { a.href = base; });
  });

  safe(function lineInquiry() {
    var id = typeof CFG.lineId === 'string' ? CFG.lineId.trim() : '';
    if (!/^@[A-Za-z0-9_.-]+$/.test(id)) return;
    var url = 'https://line.me/R/ti/p/' + encodeURIComponent(id);
    ['line-slot', 'line-slot-2'].forEach(function (sid) {
      var slot = $(sid); if (!slot) return;
      var a = el('a', 'btn btn--line', 'LINEでお問い合わせ'); a.href = url; a.rel = 'noopener';
      slot.appendChild(a); slot.appendChild(el('p', 'note', 'ご質問だけでもどうぞ。ボタンを押すと、LINE が開きます。'));
      slot.hidden = false;
    });
    var li = $('footer-line');
    if (li) {
      var b = el('a'); b.href = url; b.rel = 'noopener';
      var en = el('span', null, 'LINE'); en.lang = 'en';
      b.appendChild(en); b.appendChild(el('span', 'visually-hidden', 'お問い合わせ（外部サイト）'));
      li.appendChild(b); li.hidden = false;
    }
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

  safe(function instagram() {
    function handleOf(u) { var m = /instagram\.com\/([A-Za-z0-9_.]+)/i.exec(u); return m ? '@' + m[1] : ''; }
    var list = [
      { url: CFG.instagramUrl, ja: '成人式の Instagram', foot: '成人式', footLang: null },
      { url: CFG.studioInstagramUrl, ja: 'PhotoStudio の Instagram', foot: 'PhotoStudio', footLang: 'en' }
    ].filter(function (x) { return isHttp(x.url); });
    if (!list.length) return;
    var slot = $('instagram-slot');
    var li = $('footer-instagram');
    list.forEach(function (x) {
      var url = x.url.trim(), handle = handleOf(url);
      if (slot) {
        var a = el('a', 'text-link ig-link ig-link--account'); a.href = url; a.rel = 'noopener';
        a.appendChild(igIcon());
        a.appendChild(el('span', 'ig-link__name', x.ja));
        if (handle) { var h = el('span', 'ig-link__handle', handle); h.lang = 'en'; a.appendChild(h); }
        a.appendChild(el('span', 'visually-hidden', '（外部サイト）'));
        slot.appendChild(a); slot.hidden = false;
      }
      if (li) {
        var item = li.cloneNode(false); item.removeAttribute('id');
        var b = el('a', 'ig-link'); b.href = url; b.rel = 'noopener'; b.appendChild(igIcon());
        var en = el('span', null, 'Instagram'); en.lang = 'en';
        var sub = el('span', 'site-footer__ig-sub', x.foot); if (x.footLang) sub.lang = x.footLang;
        b.appendChild(en); b.appendChild(sub); b.appendChild(el('span', 'visually-hidden', '（外部サイト）'));
        item.appendChild(b); item.hidden = false;
        li.parentNode.insertBefore(item, li);
      }
    });
  });

  function photoBox(image, o) {
    var box = el(o.tag || 'div', 'photo' + (o.cls ? ' ' + o.cls : ''));
    var img = document.createElement('img');
    img.src = image.src;
    img.alt = image.alt || '';
    if (!image.alt && window.console) console.warn('[FROM2MAM 成人式] 写真の説明文（alt）が未入力です：', image.src);
    if (typeof image.width === 'number' && typeof image.height === 'number') { img.width = image.width; img.height = image.height; }
    img.style.setProperty('--pos', image.position || '50% 50%');
    if (image.positionSp) img.style.setProperty('--pos-sp', image.positionSp);
    if (o.priority) img.setAttribute('fetchpriority', 'high');
    else { img.loading = 'lazy'; img.decoding = 'async'; }
    if (image.srcSp) {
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

  safe(function cover() {
    var c = PHOTOS.cover, slot = $('cover-photo');
    if (!slot || !c || !c.src) return;
    slot.appendChild(photoBox(c, { priority: true }));
  });

  safe(function nav() {
    var toggle = $('nav-toggle'), menu = $('global-nav'), header = $('site-header');
    if (!toggle || !menu) return;
    var wide = window.matchMedia('(min-width: 1024px)'), text = toggle.querySelector('.nav-toggle__text'), open = false;
    function set(v, returnFocus) {
      open = v;
      if (v) menu.style.top = Math.round(header.getBoundingClientRect().bottom) + 'px';
      menu.classList.toggle('is-open', v);
      toggle.setAttribute('aria-expanded', String(v));
      toggle.setAttribute('aria-label', v ? 'メニューを閉じる' : 'メニューを開く');
      if (text) text.textContent = v ? 'Close' : 'Menu';
      document.body.classList.toggle('is-locked', v);
      if (!v && returnFocus) toggle.focus();
    }
    toggle.addEventListener('click', function () { set(!open); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a') && open) set(false); });
    document.addEventListener('keydown', function (e) {
      if (!open) return;
      if (e.key === 'Escape') { set(false, true); return; }
      if (e.key !== 'Tab') return;
      var items = Array.prototype.slice.call(header.querySelectorAll('a[href], button')).filter(function (n) { return n.offsetParent !== null; });
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    function onWide() { if (wide.matches && open) set(false); }
    if (wide.addEventListener) wide.addEventListener('change', onWide); else wide.addListener(onWide);
  });

  function studioDataFailed(reason) {
    var list = $('plan-list');
    if (list) list.removeAttribute('aria-busy');
    if (window.console) console.warn('[FROM2MAM 成人式] PhotoStudio の料金データを読み込めませんでした（「料金は予約ページでご確認ください」のまま表示します）：', reason);
  }

  function renderStudioData(DATA) {
    var menu = (DATA.menus || []).filter(function (m) { return m && m.id === MENU_ID; })[0];
    if (!menu) { studioDataFailed('menus に seijin がありません'); return; }
    var pricing = DATA.pricing || {}, booking = DATA.booking || {};
    function priceOk(item) { return pricing.displayPrices === true && item && typeof item.price === 'number' && item.priceStatus === 'confirmed'; }
    function yen(n) { return n.toLocaleString('ja-JP') + '円'; }

    safe(function () {
      bind('lead', menu.lead && menu.lead.ja);
      bind('description', menu.description && menu.description.ja);
    });

    safe(function plans() {
      var list = $('plan-list'), plans = (menu.plans || []).slice();
      if (!list) return;
      if (!plans.length) { studioDataFailed('プランがありません'); return; }

      var order = Array.isArray(CFG.planOrder) ? CFG.planOrder : [];
      function rank(pl) { var k = order.indexOf(pl.id); return k === -1 ? order.length : k; }
      plans = plans.map(function (pl, i) { return { pl: pl, i: i }; })
        .sort(function (a, b) { return (rank(a.pl) - rank(b.pl)) || (a.i - b.i); })
        .map(function (x) { return x.pl; });
      list.textContent = '';
      plans.forEach(function (pl, i) {
        var li = el('li', 'plan-card reveal');
        var no = el('p', 'plan-card__no', 'Plan ' + pad(i + 1)); no.lang = 'en'; no.setAttribute('aria-hidden', 'true');
        li.appendChild(no);
        li.appendChild(el('h3', 'plan-card__name', pl.name));
        var price = el('p', 'plan-card__price');
        if (priceOk(pl)) {
          price.textContent = yen(pl.price);
          if (pricing.taxIncluded === true) price.appendChild(el('span', 'plan-card__tax', '税込'));
        } else {
          price.className = 'plan-card__name';
          price.textContent = '料金は予約ページでご確認ください';
        }
        li.appendChild(price);
        if (pl.duration) li.appendChild(el('p', 'plan-card__time', '撮影時間　' + pl.duration));
        if (pl.includes && pl.includes.length) {
          var ul = el('ul', 'bullet-list');
          pl.includes.forEach(function (t) { ul.appendChild(el('li', null, t)); });
          li.appendChild(ul);
        }
        if (pl.note) li.appendChild(el('p', 'note', pl.note));
        var a = el('a', 'btn btn--primary plan-card__btn', 'このプランで予約する');
        a.href = reserveUrl + '?plan=' + encodeURIComponent(pl.id);
        a.setAttribute('aria-label', pl.name + 'で予約する（予約のページへ）');
        li.appendChild(a);
        list.appendChild(li);
        li.classList.add('is-visible');
      });
      list.removeAttribute('aria-busy');

      var ws = Object.prototype.hasOwnProperty.call(menu, 'weekendSurcharge') ? menu.weekendSurcharge : booking.weekendSurcharge;
      var shown = false;
      if (ws && priceOk({ price: ws.price, priceStatus: 'confirmed' })) {
        $('plan-weekend').textContent = '土曜・日曜・祝日の撮影は、どのプランも ' + yen(ws.price) + ' が加わります。';
        $('plan-weekend').hidden = false; shown = true;
      }
      if (booking.included && booking.included.length) {
        $('plan-included').textContent = 'どのプランにも含まれるもの：' + booking.included.join('、');
        $('plan-included').hidden = false; shown = true;
      }
      if (pricing.taxIncluded === true) {
        $('plan-tax').textContent = '料金はすべて税込です。オプションと合計の金額は、予約ページでご確認いただけます。';
        $('plan-tax').hidden = false; shown = true;
      }
      $('plan-common').hidden = !shown;
    });

    safe(function studio() {
      var st = DATA.studio, dl = $('studio-details');
      if (st && st.address && st.reservation) bind('studio-line', st.address + '｜' + st.reservation);
      if (!st || !dl || !st.details || !st.details.length) return;
      dl.textContent = '';
      st.details.forEach(function (d) {
        if (!d || !d.label || !d.value) return;
        var row = el('div', 'info-list__row');
        row.appendChild(el('dt', null, d.label));
        var dd = el('dd');
        if (d.url && /^https:\/\//i.test(d.url)) {
          var a = el('a', 'text-link', d.value + '（外部サイト）'); a.href = d.url; a.rel = 'noopener';
          dd.appendChild(a);
        } else {
          dd.textContent = d.value;
        }
        row.appendChild(dd);
        dl.appendChild(row);
      });
    });

    safe(function () { bind('booking-notice', booking.notice); });
  }

  window.SEIJIN_STUDIO = { state: 'loading', data: null, reason: '' };
  function announce(state, data, reason) {
    window.SEIJIN_STUDIO = { state: state, data: data || null, reason: reason || '' };
    try { document.dispatchEvent(new CustomEvent('seijin:studio-data', { detail: window.SEIJIN_STUDIO })); } catch (err) { }
  }
  function loadFailed(reason) { studioDataFailed(reason); announce('failed', null, reason); }

  safe(function loadStudioData() {
    if (!base) { loadFailed('config.js の studioBaseUrl が空です'); return; }
    var done = false;
    var s = document.createElement('script');
    s.src = base + 'data/site-data.js?t=' + Math.floor(Date.now() / 3600000);
    s.async = true;
    var timer = setTimeout(function () { if (!done) { done = true; loadFailed('時間切れ'); } }, 10000);
    s.onload = function () {
      if (done) return;
      done = true; clearTimeout(timer);
      if (window.FROM2MAM_DATA) {
        safe(function () { renderStudioData(window.FROM2MAM_DATA); });
        announce('ready', window.FROM2MAM_DATA);
      } else loadFailed('データが空です');
    };
    s.onerror = function () { if (done) return; done = true; clearTimeout(timer); loadFailed('ファイルを開けません'); };
    document.body.appendChild(s);
  });

  var GALLERY_MAX = 10;
  function isLandscape(g) { return typeof g.width === 'number' && typeof g.height === 'number' && g.width > g.height; }
  function galleryPlace(items) {
    return items.map(function (g, i) {
      var row = Math.floor(i / 2), first = i % 2 === 0, mirror = row % 2 === 1;
      var land = isLandscape(g), partner = items[first ? i + 1 : i - 1];
      var wideOf = function (x, r) { return r === 0 ? (isLandscape(x) ? 8 : 6) : (isLandscape(x) ? 7 : 5); };
      if (first && !partner) {
        var s = land ? 7 : 5;
        return { col: mirror ? 'span ' + s + ' / -2' : '3 / span ' + s, row: row + 1, offset: false };
      }
      var w = wideOf(first ? g : partner, row);
      var nOf = function (x) { return Math.min(isLandscape(x) ? 5 : 4, 12 - w); };
      if (first) return { col: mirror ? 'span ' + w + ' / -1' : '1 / span ' + w, row: row + 1, offset: false };
      var n = nOf(g), inset = (12 - w - n) >= 1 ? 1 : 0;
      return { col: mirror ? (1 + inset) + ' / span ' + n : 'span ' + n + ' / ' + (-1 - inset), row: row + 1, offset: true };
    });
  }

  var lb = null;
  function buildLightbox() {
    var box = el('div', 'lightbox'); box.hidden = true;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', '成人式のギャラリー（写真の拡大表示）');
    var top = el('div', 'lightbox__bar lightbox__bar--top');
    var title = el('p', 'lightbox__title', 'Coming of Age — Gallery'); title.setAttribute('aria-hidden', 'true');
    var close = el('button', 'icon-btn'); close.type = 'button'; close.setAttribute('aria-label', '閉じる');
    var ci = el('span', 'icon icon--close'); ci.setAttribute('aria-hidden', 'true'); close.appendChild(ci);
    top.appendChild(title); top.appendChild(close);
    var stage = el('div', 'lightbox__stage');
    var img = document.createElement('img'); img.className = 'lightbox__img'; img.decoding = 'async';
    stage.appendChild(img);
    var bottom = el('div', 'lightbox__bar lightbox__bar--bottom');
    var prev = el('button', 'icon-btn'); prev.type = 'button'; prev.setAttribute('aria-label', '前の写真'); prev.appendChild(el('span', 'icon icon--prev'));
    var next = el('button', 'icon-btn'); next.type = 'button'; next.setAttribute('aria-label', '次の写真'); next.appendChild(el('span', 'icon icon--next'));
    var count = el('p', 'lightbox__count'); count.setAttribute('aria-live', 'polite');
    bottom.appendChild(prev); bottom.appendChild(count); bottom.appendChild(next);
    box.appendChild(top); box.appendChild(stage); box.appendChild(bottom);
    document.body.appendChild(box);

    var state = { items: [], index: 0, opener: null, inerted: [] };
    function show(i) {
      var n = state.items.length;
      state.index = (i + n) % n;
      var g = state.items[state.index];
      img.removeAttribute('width'); img.removeAttribute('height');
      if (typeof g.width === 'number' && typeof g.height === 'number') { img.width = g.width; img.height = g.height; }
      img.src = g.src;
      img.alt = g.alt || ('成人式の写真 ' + (state.index + 1));
      count.textContent = pad(state.index + 1) + ' / ' + pad(n);
      count.setAttribute('aria-label', n + '枚中 ' + (state.index + 1) + '枚目');
      [state.index - 1, state.index + 1].forEach(function (k) { var x = state.items[(k + n) % n]; if (x) { var pre = new Image(); pre.src = x.src; } });
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); hide(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(state.index - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); show(state.index + 1); }
      else if (e.key === 'Tab') {
        var f = [close, prev, next], at = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(at + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    }
    function open(items, i, opener) {
      state.items = items; state.opener = opener;
      show(i);
      var sw = window.innerWidth - document.documentElement.clientWidth;
      if (sw > 0) document.body.style.paddingRight = sw + 'px';
      document.documentElement.classList.add('is-lightbox-open');
      state.inerted = Array.prototype.filter.call(document.body.children, function (c) { return c !== box && c.tagName !== 'SCRIPT' && !c.inert; });
      state.inerted.forEach(function (c) { c.inert = true; c.setAttribute('aria-hidden', 'true'); });
      box.hidden = false;
      requestAnimationFrame(function () { box.classList.add('is-open'); });
      document.addEventListener('keydown', onKey);
      close.focus();
    }
    function hide() {
      if (box.hidden) return;
      document.removeEventListener('keydown', onKey);
      box.classList.remove('is-open');
      box.hidden = true;
      state.inerted.forEach(function (c) { c.inert = false; c.removeAttribute('aria-hidden'); });
      state.inerted = [];
      document.documentElement.classList.remove('is-lightbox-open');
      document.body.style.paddingRight = '';
      if (state.opener) state.opener.focus();
    }
    close.addEventListener('click', hide);
    prev.addEventListener('click', function () { show(state.index - 1); });
    next.addEventListener('click', function () { show(state.index + 1); });
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target === stage || e.target === top || e.target === bottom) hide();
    });
    var sx = null, sy = 0;
    stage.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { sx = null; return; }
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) { show(state.index + (dx < 0 ? 1 : -1)); e.preventDefault(); }
    });
    return { open: open };
  }

  safe(function gallery() {
    var section = $('gallery'), list = $('gallery-list');
    if (!section || !list) return;
    var items = (Array.isArray(PHOTOS.gallery) ? PHOTOS.gallery : [])
      .filter(function (g) { return g && typeof g.src === 'string' && g.src; }).slice(0, GALLERY_MAX);
    if (items.length < 2) { section.hidden = true; return; }
    var places = galleryPlace(items);
    items.forEach(function (g, i) {
      var li = el('li', 'gallery__item ' + (isLandscape(g) ? 'is-landscape' : 'is-portrait'));
      li.style.setProperty('--col', places[i].col);
      li.style.setProperty('--row', String(places[i].row));
      if (places[i].offset) li.classList.add('is-offset');
      var btn = el('button', 'gallery__btn'); btn.type = 'button';
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.appendChild(photoBox(g, { tag: 'span', cls: 'gallery__frame' }));
      btn.appendChild(el('span', 'visually-hidden', '（' + (i + 1) + '枚目／' + items.length + '枚。押すと大きく見られます）'));
      btn.addEventListener('click', function () { if (!lb) lb = buildLightbox(); lb.open(items, i, btn); });
      li.appendChild(btn);
      list.appendChild(li);
    });
  });

  safe(function seasonal() {
    var today = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
    var ok = /^\d{4}-\d{2}-\d{2}$/;
    document.querySelectorAll('[data-show-from][data-show-until]').forEach(function (n) {
      var from = n.getAttribute('data-show-from'), until = n.getAttribute('data-show-until');
      n.hidden = !(ok.test(from) && ok.test(until) && today >= from && today <= until);
    });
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
