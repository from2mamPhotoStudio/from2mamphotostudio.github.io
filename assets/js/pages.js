(function () {
  'use strict';
  var DATA = window.FROM2MAM_DATA, F = window.F2M;
  var main = document.getElementById('main');
  if (!DATA || !F || !main) return;
  var el = F.el, pad = F.pad, safe = F.safe;
  var page = main.getAttribute('data-page');
  var params = new URLSearchParams(location.search);

  var menus = (DATA.menus || []).filter(function (m) { return m && m.published !== false && m.name; })
    .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  function findMenu(id) { return menus.filter(function (m) { return m.id === id; })[0] || null; }
  function $(id) { return document.getElementById(id); }

  var pricing = DATA.pricing || {};
  function priceOk(item) { return pricing.displayPrices === true && item && typeof item.price === 'number' && item.priceStatus === 'confirmed'; }
  function yen(n) { return n.toLocaleString('ja-JP') + '円'; }
  function priceText(item) { return priceOk(item) ? yen(item.price) + (pricing.taxIncluded === true ? '（税込）' : '') : '料金はお問い合わせください'; }

  function surchargeFor(m) {
    var ws = (m && Object.prototype.hasOwnProperty.call(m, 'weekendSurcharge')) ? m.weekendSurcharge
      : (DATA.booking && DATA.booking.weekendSurcharge);
    return (ws && typeof ws.price === 'number') ? ws : null;
  }

  var QTY_CAP = 99;
  function maxQtyOf(o) {
    if (!o || o.maxQty === undefined || o.maxQty === 1) return 1;
    if (typeof o.maxQty === 'number' && o.maxQty > 1) return Math.min(o.maxQty, QTY_CAP);
    return QTY_CAP;
  }

  document.querySelectorAll('[data-bind="booking-notice"]').forEach(function (n) {
    n.textContent = (DATA.booking && DATA.booking.notice) || '';
  });

  function notFound(message) {
    var c = main.querySelector('.container');
    c.textContent = '';
    c.appendChild(el('p', 'lead', message));
    var p = el('p', 'back'); var a = el('a', 'text-link', '← 撮影メニューの一覧へ'); a.href = 'index.html#menu';
    p.appendChild(a); c.appendChild(p);
    Array.prototype.slice.call(main.querySelectorAll('section')).slice(1).forEach(function (s) { s.hidden = true; });
  }

  function chooseMenu() {
    var bookable = menus.filter(function (x) { return (x.plans || []).length; });
    var head = main.querySelector('.page-head .container'), text = main.querySelector('.page-head .section-head__text');
    if (!bookable.length || !head || !text) { notFound('プランが選ばれていません。撮影メニューからプランをお選びください。'); return; }
    Array.prototype.slice.call(main.querySelectorAll('section')).slice(1).forEach(function (sec) { sec.hidden = true; });
    text.textContent = '撮影メニューをお選びください。選んだメニューのプランと料金、空き状況のカレンダーが表示されます。';
    var ul = el('ul', 'menu-choose'); ul.setAttribute('role', 'list'); ul.setAttribute('aria-label', '撮影メニュー');
    bookable.forEach(function (x) {
      var li = el('li'), a = el('a', 'menu-choose__link');
      a.href = 'reserve.html?menu=' + encodeURIComponent(x.id);
      var en = el('span', 'menu-choose__en', x.name.en); en.lang = 'en';
      a.appendChild(en); a.appendChild(el('span', 'menu-choose__ja', x.name.ja));
      li.appendChild(a); ul.appendChild(li);
    });
    head.appendChild(ul);
  }

  var GALLERY_MAX = 10;
  function galleryItems(m) {
    return (Array.isArray(m.gallery) ? m.gallery : [])
      .filter(function (g) { return g && typeof g.src === 'string' && g.src; })
      .slice(0, GALLERY_MAX);
  }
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
      if (first) {
        return { col: mirror ? 'span ' + w + ' / -1' : '1 / span ' + w, row: row + 1, offset: false, big: true };
      }
      var n = nOf(g), inset = (12 - w - n) >= 1 ? 1 : 0;
      return { col: mirror ? (1 + inset) + ' / span ' + n : 'span ' + n + ' / ' + (-1 - inset), row: row + 1, offset: true };
    });
  }

  function galleryFor(m, no) {
    var section = $('gallery'), list = $('gallery-list');
    if (!section || !list) return;
    var items = galleryItems(m);
    if (items.length < 2) { section.hidden = true; return; }
    $('gallery-no').textContent = pad(no);
    var places = galleryPlace(items);
    var buttons = items.map(function (g, i) {
      var li = el('li', 'gallery__item ' + (isLandscape(g) ? 'is-landscape' : 'is-portrait'));
      var pl = places[i];
      li.style.setProperty('--col', pl.col);
      li.style.setProperty('--row', String(pl.row));
      if (pl.offset) li.classList.add('is-offset');
      if (pl.big) li.classList.add('is-big');
      var btn = el('button', 'gallery__btn'); btn.type = 'button';
      btn.setAttribute('aria-haspopup', 'dialog');
      var frame = el('span', 'photo gallery__frame');
      var img = document.createElement('img');
      img.src = g.src;
      img.alt = g.alt || (m.name.ja + 'の写真 ' + (i + 1));
      if (!g.alt && window.console) console.warn('[FROM2MAM] ギャラリーの写真の説明文（alt）が未入力です：', g.src);
      img.loading = 'lazy'; img.decoding = 'async';
      if (typeof g.width === 'number' && typeof g.height === 'number') { img.width = g.width; img.height = g.height; }
      img.style.setProperty('--pos', g.position || '50% 50%');
      frame.appendChild(img);
      btn.appendChild(frame);
      btn.appendChild(el('span', 'visually-hidden', '（' + (i + 1) + '枚目／' + items.length + '枚。押すと大きく見られます）'));
      btn.addEventListener('click', function () { openLightbox(m, items, i, btn); });
      li.appendChild(btn);
      list.appendChild(li);
      return btn;
    });
    section.hidden = false;
    return buttons;
  }

  var lb = null;
  function buildLightbox() {
    var box = el('div', 'lightbox'); box.hidden = true;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    var top = el('div', 'lightbox__bar lightbox__bar--top');
    var title = el('p', 'lightbox__title'); title.setAttribute('aria-hidden', 'true');
    var close = el('button', 'icon-btn lightbox__close'); close.type = 'button'; close.setAttribute('aria-label', '閉じる');
    close.appendChild(el('span', 'icon icon--close')); close.firstChild.setAttribute('aria-hidden', 'true');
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

    var state = { items: [], index: 0, opener: null, menu: null, inerted: [] };
    function show(i) {
      var n = state.items.length;
      state.index = (i + n) % n;
      var g = state.items[state.index];
      img.removeAttribute('width'); img.removeAttribute('height');
      if (typeof g.width === 'number' && typeof g.height === 'number') { img.width = g.width; img.height = g.height; }
      img.src = g.src;
      img.alt = g.alt || (state.menu.name.ja + 'の写真 ' + (state.index + 1));
      count.textContent = pad(state.index + 1) + ' / ' + pad(n);
      count.setAttribute('aria-label', n + '枚中 ' + (state.index + 1) + '枚目');
      [state.index - 1, state.index + 1].forEach(function (k) {
        var x = state.items[(k + n) % n]; if (x) { var pre = new Image(); pre.src = x.src; }
      });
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
    function open(menu, items, i, opener) {
      state.items = items; state.opener = opener; state.menu = menu;
      box.setAttribute('aria-label', menu.name.ja + 'のギャラリー（写真の拡大表示）');
      title.textContent = menu.name.en + ' — Gallery';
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
    return { open: open, close: hide };
  }
  function openLightbox(m, items, i, opener) {
    if (!lb) lb = buildLightbox();
    lb.open(m, items, i, opener);
  }

  if (page === 'menu') safe(function menuPage() {
    var m = findMenu(params.get('id'));
    if (!m) { notFound('お探しの撮影メニューが見つかりませんでした。'); return; }

    var ext = F.externalUrlOf ? F.externalUrlOf(m) : '';
    if (ext) { location.replace(ext); return; }
    var no = menus.indexOf(m) + 1;
    document.title = ((m.seoName && m.seoName.ja) || m.name.ja) + '｜大阪府和泉市のフォトスタジオ FROM2MAM PHOTO STUDIO';
    $('menu-no').textContent = pad(no);
    $('menu-en').textContent = m.name.en;
    $('menu-ja').textContent = m.name.ja;
    if (m.lead && m.lead.ja) $('menu-lead').textContent = m.lead.ja; else $('menu-lead').hidden = true;
    if (m.description && m.description.ja) $('menu-desc').textContent = m.description.ja; else $('menu-desc').hidden = true;

    if (m.extraLink && m.extraLink.href) {
      var xl = el('p', 'menu-page__extra'); var xa = el('a', 'btn btn--primary', m.extraLink.label || '詳しく見る'); xa.href = m.extraLink.href;
      xl.appendChild(xa); if (m.extraLink.note) xl.appendChild(el('span', 'menu-page__extra-note', m.extraLink.note));
      $('menu-desc').insertAdjacentElement('afterend', xl);
    }

    var pageImg = (m.pageImage && m.pageImage.src) ? m.pageImage : m.image;
    var photo = F.photoBox(pageImg, { nameEn: m.name.en, nameJa: m.name.ja, alt2: no % 2 === 0 });
    photo.style.setProperty('--ratio', '4 / 5'); photo.style.setProperty('--ratio-text', "'4:5'");
    $('menu-photo').appendChild(photo);
    safe(function () { galleryFor(m, no); });
    if ((m.plans || []).length) {
      document.querySelectorAll('[data-reserve-cta]').forEach(function (a) {
        a.href = 'reserve.html?menu=' + encodeURIComponent(m.id);
        a.setAttribute('aria-label', m.name.ja + 'のご予約・空き状況');
      });
    }

    var list = $('plan-list'), plans = m.plans || [];
    if (!plans.length) {
      $('plans-intro').textContent = 'このメニューの料金は、LINE でお問い合わせください。';
      var c = DATA.contact && DATA.contact.current;
      if (c && c.url) { var li0 = el('li'); var b = el('a', 'btn', c.label || 'お問い合わせ'); b.href = c.url; b.rel = 'noopener'; li0.appendChild(b); list.appendChild(li0); }
    }
    plans.forEach(function (pl) {
      var li = el('li', 'plan-card');
      var h = el('h3', 'plan-card__name', pl.name);
      var price = el('p', 'plan-card__price', priceText(pl));
      li.appendChild(h); li.appendChild(price);
      if (pl.duration) li.appendChild(el('p', 'plan-card__time', '撮影時間　' + pl.duration));
      if (pl.includes && pl.includes.length) {
        var ul = el('ul', 'bullet-list');
        pl.includes.forEach(function (t) { ul.appendChild(el('li', null, t)); });
        li.appendChild(ul);
      }
      if (pl.note) li.appendChild(el('p', 'note', pl.note));
      var a = el('a', 'btn btn--primary plan-card__btn', 'このプランで料金を確認・予約へ');
      a.href = 'reserve.html?menu=' + encodeURIComponent(m.id) + '&plan=' + encodeURIComponent(pl.id);
      a.setAttribute('aria-label', pl.name + 'で料金を確認し、予約の申し込みへ進む');
      li.appendChild(a);
      list.appendChild(li);
    });

    var anchor = $('plans-included');
    function infoBlock(title, rows) {
      var box = el('div', 'plan-info');
      box.appendChild(el('h3', 'plan-info__title', title));
      rows.forEach(function (r) { box.appendChild(el('p', 'plan-info__' + r[1], r[0])); });
      anchor.parentNode.insertBefore(box, anchor);
      return box;
    }
    var ws = surchargeFor(m);
    if (ws && plans.length) infoBlock('土曜・日曜・祝日の撮影', [['どのプランも ＋' + yen(ws.price), 'main']]);
    if (m.siblings && m.siblings.max > 1) {
      var sr = [['いちばん高いプランのお子さま以外は、', 'main'], ['プラン料金が半額になります。', 'main']];
      if (m.siblings.twoSlotsFrom) sr.push(['※ ' + m.siblings.twoSlotsFrom + '人以上は、撮影時間を2枠お取りします。', 'note']);
      infoBlock('ごきょうだいの同時撮影', sr);
    }
    if (m.sameDayAddon) infoBlock('同じ日に、ほかの撮影も', [['ご一緒に申し込むと、', 'main'], ['そのプラン料金も半額になります。', 'main']]);

    var menuOpts = (DATA.options || []).filter(function (o) { return o.showOnMenu && o.appliesTo && o.appliesTo.indexOf(m.id) !== -1; });
    if (menuOpts.length) {
      var mo = infoBlock('オプション', []);
      menuOpts.forEach(function (o) {
        var it = el('div', 'plan-info__item');
        it.appendChild(el('p', 'plan-info__main', o.name));
        it.appendChild(el('p', 'plan-info__main', priceText(o) + (o.unit ? '／1' + o.unit : '')));
        if (o.note) it.appendChild(el('p', 'plan-info__note', '※ ' + o.note));
        mo.appendChild(it);
      });
    }
    var inc = DATA.booking && DATA.booking.included;
    if (inc && inc.length) infoBlock('どのプランにも含まれるもの', inc.map(function (t) { return ['・' + t, 'main']; }));
    anchor.hidden = true;
  });

  if (page === 'reserve') safe(function reservePage() {
    var m = findMenu(params.get('menu'));
    if (!m || !(m.plans || []).length) { chooseMenu(); return; }
    var booking = DATA.booking || {};
    var back = $('back-link'); back.href = m.href || 'index.html#menu'; back.textContent = '← ' + m.name.ja + 'のページへ';
    $('rv-menu').textContent = m.name.ja + '（' + m.name.en + '）';

    var state = { plan: m.plans.filter(function (p) { return p.id === params.get('plan'); })[0] || m.plans[0], qty: {} };

    var plansBox = $('rv-plans');
    m.plans.forEach(function (pl, i) {
      var id = 'rv-plan-' + i;
      var label = el('label', 'choice'); label.htmlFor = id;
      var input = el('input'); input.type = 'radio'; input.name = 'plan'; input.id = id; input.value = pl.id;
      if (pl === state.plan) input.checked = true;
      input.addEventListener('change', function () { state.plan = pl; render(); });
      var body = el('span', 'choice__body');
      body.appendChild(el('span', 'choice__name', pl.name));
      body.appendChild(el('span', 'choice__price', priceText(pl)));
      if (pl.duration) body.appendChild(el('span', 'choice__note', '撮影時間：' + pl.duration));
      if (pl.includes && pl.includes.length) body.appendChild(el('span', 'choice__note', pl.includes.join('／')));
      if (pl.note) body.appendChild(el('span', 'choice__note', '※ ' + pl.note));
      label.appendChild(input); label.appendChild(body);
      plansBox.appendChild(label);
    });

    var sib = (m.siblings && m.siblings.max > 1) ? m.siblings : null;
    var sibRate = sib && typeof sib.discountRate === 'number' ? sib.discountRate : 0.5;
    var addonCfg = m.sameDayAddon || null;
    var addonRate = addonCfg && typeof addonCfg.discountRate === 'number' ? addonCfg.discountRate : 0.5;
    var kidCountSel = null, kidPlanRows = [], firstKidTitle = null;
    function planOption(sel, pl) { var o = el('option', null, pl.name + '　' + priceText(pl)); o.value = pl.id; sel.appendChild(o); }
    function kidCount() { return kidCountSel ? +kidCountSel.value || 1 : 1; }
    if (sib) {
      var group = plansBox.parentNode;
      var cf = el('div', 'field'); var cl = el('label', 'field__label', '撮影するお子さまの人数'); cl.htmlFor = 'rv-kids';
      kidCountSel = el('select', 'field__input'); kidCountSel.id = 'rv-kids';
      for (var k = 1; k <= sib.max; k++) { var ko = el('option', null, k + '人' + (k === 1 ? '' : '（ごきょうだいで同時に撮影）')); ko.value = String(k); kidCountSel.appendChild(ko); }
      cf.appendChild(cl); cf.appendChild(kidCountSel);
      cf.appendChild(el('p', 'note note--lines', 'ごきょうだいで同時に撮影すると、\nいちばん高いプランのお子さま以外は、\nプラン料金が半額になります。'
        + (sib.twoSlotsFrom ? '\n※ ' + sib.twoSlotsFrom + '人以上は、撮影時間を2枠お取りします。' : '')));
      group.insertBefore(cf, plansBox);
      firstKidTitle = el('p', 'child-fields__title', '1人目のお子さまのプラン'); firstKidTitle.hidden = true;
      group.insertBefore(firstKidTitle, plansBox);
      var kidsBox = el('div', 'kid-plans'); group.appendChild(kidsBox);
      for (var kk = 2; kk <= sib.max; kk++) {
        var rf = el('div', 'field'); rf.hidden = true;
        var rl = el('label', 'field__label', kk + '人目のお子さまのプラン'); rl.htmlFor = 'rv-kid-plan-' + kk;
        rl.appendChild(el('span', 'half-tag', '2人目以降は半額'));
        var rs = el('select', 'field__input'); rs.id = 'rv-kid-plan-' + kk;
        m.plans.forEach(function (pl) { planOption(rs, pl); });
        rs.value = state.plan.id;
        rs.addEventListener('change', function () { render(); });
        rf.appendChild(rl); rf.appendChild(rs); kidsBox.appendChild(rf);
        kidPlanRows.push({ n: kk, box: rf, select: rs });
      }
    }
    var addon = null;
    if (addonCfg) {
      var others = menus.filter(function (x) { return x.id !== m.id && (x.plans || []).length && !(F.externalUrlOf && F.externalUrlOf(x)); });
      if (others.length) {
        var g2 = plansBox.parentNode, ab = el('div', 'addon');
        var alab = el('label', 'qty__check'); var acb = el('input'); acb.type = 'checkbox'; acb.id = 'rv-addon';
        alab.appendChild(acb); alab.appendChild(el('span', null, '同じ日に、ほかの撮影も申し込む（そのプラン料金も半額）'));
        ab.appendChild(alab);
        var adet = el('div', 'addon__detail'); adet.hidden = true;
        var mf = el('div', 'field'); var ml = el('label', 'field__label', 'ほかの撮影のメニュー'); ml.htmlFor = 'rv-addon-menu';
        var msel = el('select', 'field__input'); msel.id = 'rv-addon-menu';
        others.forEach(function (x) { var o = el('option', null, x.name.ja); o.value = x.id; msel.appendChild(o); });
        mf.appendChild(ml); mf.appendChild(msel);
        var pf = el('div', 'field'); var pl2 = el('label', 'field__label', 'ほかの撮影のプラン'); pl2.htmlFor = 'rv-addon-plan';
        var psel = el('select', 'field__input'); psel.id = 'rv-addon-plan';
        pf.appendChild(pl2); pf.appendChild(psel);
        adet.appendChild(mf); adet.appendChild(pf);
        adet.appendChild(el('p', 'note', 'ほかの撮影の内容（撮る方のお名前・生年月日など）は、下の「ご要望・ご質問」の欄にお書きください。撮影時間が長くなるときは、スタジオから時間をご相談します。'));
        ab.appendChild(adet); g2.appendChild(ab);
        addon = { cb: acb, detail: adet, menu: msel, plan: psel, others: others };
        var fillPlans = function () {
          var mm = findMenu(msel.value); psel.textContent = '';
          (mm ? mm.plans : []).forEach(function (pl) { planOption(psel, pl); });
        };
        fillPlans();
        acb.addEventListener('change', function () { adet.hidden = !acb.checked; render(); });
        msel.addEventListener('change', function () { fillPlans(); render(); });
        psel.addEventListener('change', function () { render(); });
      }
    }
    function kidPlans() {
      var ps = [state.plan];
      kidPlanRows.forEach(function (r) { if (r.n <= kidCount()) ps.push(m.plans.filter(function (p) { return p.id === r.select.value; })[0] || state.plan); });
      return ps;
    }
    function addonPick() {
      if (!addon || !addon.cb.checked) return null;
      var mm = findMenu(addon.menu.value), pl = mm && mm.plans.filter(function (p) { return p.id === addon.plan.value; })[0];
      return pl ? { menu: mm, plan: pl } : null;
    }
    function needTwoSlots() { return !!(sib && sib.twoSlotsFrom && kidCount() >= sib.twoSlotsFrom); }
    function half(price, rate) { return Math.round(price * rate); }
    function planLines() {
      var ps = kidPlans(), out = [];
      if (ps.length === 1) out.push({ name: ps[0].name, item: ps[0], qty: 1, kind: 'plan' });
      else {
        var top = 0;
        ps.forEach(function (p, i) { if ((p.price || 0) > (ps[top].price || 0)) top = i; });
        ps.forEach(function (p, i) {
          var full = i === top;
          out.push({ name: (i + 1) + '人目　' + p.name + (full ? '' : '（ごきょうだい半額）'), item: p, qty: 1, kind: 'plan',
            price: full || !priceOk(p) ? null : half(p.price, sibRate), kid: i });
        });
      }
      var ad = addonPick();
      if (ad) out.push({ name: ad.menu.name.ja + '　' + ad.plan.name + '（同じ日の撮影・半額）', item: ad.plan, qty: 1, kind: 'addon',
        price: priceOk(ad.plan) ? half(ad.plan.price, addonRate) : null, menu: ad.menu });
      return out;
    }
    function priceOf(l) { return typeof l.price === 'number' ? l.price : l.item.price * l.qty; }
    function syncKids() {
      var n = kidCount();
      kidPlanRows.forEach(function (r) { r.box.hidden = r.n > n; r.select.disabled = r.n > n; });
      if (firstKidTitle) firstKidTitle.hidden = n < 2;
      if (typeof syncKidFields === 'function') syncKidFields();
      if (typeof dateRows !== 'undefined') { dateRows.forEach(refreshSlots); drawCal(); }
      render();
    }
    if (kidCountSel) kidCountSel.addEventListener('change', syncKids);

    function forMenu(list) { return (list || []).filter(function (o) { return o && o.id && (!o.appliesTo || o.appliesTo.indexOf(m.id) !== -1); }); }
    var options = forMenu(DATA.options), products = forMenu(DATA.products);
    var rowsByPlan = [];
    function qtyRows(box, items, prefix) {
      items.forEach(function (o) {
        var max = maxQtyOf(o), key = prefix + o.id;
        state.qty[key] = 0;
        var row = el('div', 'qty');
        var reset = function () {};
        var text = el('div', 'qty__text');
        text.appendChild(el('span', 'qty__name', o.name));
        text.appendChild(el('span', 'qty__price', priceText(o) + (max > 1 && o.unit ? '／1' + o.unit : '')));
        if (o.note) text.appendChild(el('span', 'qty__note', o.note));
        row.appendChild(text);
        if (max === 1) {
          var lab = el('label', 'qty__check');
          var cb = el('input'); cb.type = 'checkbox'; cb.id = 'rv-' + key;
          cb.setAttribute('aria-label', o.name + 'を追加する');
          cb.addEventListener('change', function () { state.qty[key] = cb.checked ? 1 : 0; render(); });
          lab.appendChild(cb); lab.appendChild(el('span', null, '追加する'));
          row.appendChild(lab);
          reset = function () { cb.checked = false; state.qty[key] = 0; };
        } else {
          var ctl = el('div', 'qty__ctl');
          var minus = el('button', 'icon-btn qty__btn', '−'); minus.type = 'button'; minus.setAttribute('aria-label', o.name + 'を1つ減らす');
          var out = el('output', 'qty__num', '0'); out.setAttribute('aria-label', o.name + 'の数');
          var plus = el('button', 'icon-btn qty__btn', '＋'); plus.type = 'button'; plus.setAttribute('aria-label', o.name + 'を1つ増やす');
          var unit = el('span', 'qty__unit', o.unit || '');
          function set(n) {
            state.qty[key] = Math.max(0, Math.min(max, n));
            out.textContent = String(state.qty[key]);
            minus.disabled = state.qty[key] === 0; plus.disabled = state.qty[key] === max;
            render();
          }
          minus.addEventListener('click', function () { set(state.qty[key] - 1); });
          plus.addEventListener('click', function () { set(state.qty[key] + 1); });
          ctl.appendChild(minus); ctl.appendChild(out); ctl.appendChild(unit); ctl.appendChild(plus);
          row.appendChild(ctl);
          minus.disabled = true;
          reset = function () { state.qty[key] = 0; out.textContent = '0'; minus.disabled = true; plus.disabled = false; };
        }
        if (o.excludePlans && o.excludePlans.length) rowsByPlan.push({ o: o, row: row, reset: reset });
        box.appendChild(row);
      });
    }
    if (options.length) qtyRows($('rv-options'), options, 'o:'); else $('rv-options-group').hidden = true;
    if (products.length) { qtyRows($('rv-products'), products, 'p:'); $('rv-products-note').hidden = true; }

    var today = new Date(); today.setHours(0, 0, 0, 0);
    function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
    var monthsAhead = (booking.bookingWindow && typeof booking.bookingWindow.monthsAhead === 'number' && booking.bookingWindow.monthsAhead > 0)
      ? booking.bookingWindow.monthsAhead : 3;
    var firstDay = today;
    var slots = (m.timeSlots && m.timeSlots.length) ? m.timeSlots
      : (booking.timeSlots && booking.timeSlots.length) ? booking.timeSlots : ['午前', '午後', 'いつでも'];
    var lastDay = (function () {
      var y = today.getFullYear(), mo = today.getMonth() + monthsAhead;
      var end = new Date(y, mo + 1, 0).getDate();
      return new Date(y, mo, Math.min(today.getDate(), end));
    })();
    var windowExtended = false;
    (function () {
      var u = booking.bookingWindow && booking.bookingWindow.untilAtLeast;
      var mu = typeof u === 'string' && u.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!mu) return;
      var ud = new Date(+mu[1], +mu[2] - 1, +mu[3]);
      if (ud > lastDay) { lastDay = ud; windowExtended = true; }
    })();
    function mdText(d) { return (d.getMonth() + 1) + '月' + d.getDate() + '日'; }
    var dateRows = [1, 2, 3].map(function (n) {
      var row = el('div', 'date-row');
      row.appendChild(el('p', 'date-row__title', '第' + n + '希望'));
      var f1 = el('div', 'field');
      var l1 = el('label', 'field__label'); l1.htmlFor = 'rv-date-' + n;
      l1.appendChild(el('span', 'visually-hidden', '第' + n + '希望の')); l1.appendChild(document.createTextNode('日にち'));
      var d = el('input', 'field__input'); d.type = 'date'; d.id = 'rv-date-' + n; d.required = true; d.min = iso(firstDay); d.max = iso(lastDay);
      d.setAttribute('aria-describedby', 'rv-date-err-' + n);
      f1.appendChild(l1); f1.appendChild(d);
      var f2 = el('div', 'field');
      var l2 = el('label', 'field__label'); l2.htmlFor = 'rv-time-' + n;
      l2.appendChild(el('span', 'visually-hidden', '第' + n + '希望の')); l2.appendChild(document.createTextNode('開始時間の目安'));
      var t = el('select', 'field__input'); t.id = 'rv-time-' + n; t.required = true;
      t.setAttribute('aria-describedby', 'rv-date-err-' + n);
      var o0 = el('option', null, '選んでください'); o0.value = ''; t.appendChild(o0);
      slots.forEach(function (sl) { var o = el('option', null, sl); o.value = sl; t.appendChild(o); });
      f2.appendChild(l2); f2.appendChild(t);
      var err = el('p', 'field__error'); err.id = 'rv-date-err-' + n; err.hidden = true;
      row.appendChild(f1); row.appendChild(f2); row.appendChild(err);
      $('rv-dates').appendChild(row);
      return { n: n, date: d, time: t, err: err };
    });

    var gcalCfg = booking.googleCalendar || {};
    var gcal = { on: !!(gcalCfg.enabled === true && gcalCfg.calendarId && gcalCfg.apiKey), loaded: false, failed: false, busy: [], allDay: {} };
    function slotRange(d, sl) {
      var mt = /^(\d{1,2}):(\d{2})(?:\s*[〜~\-－]\s*(\d{1,2}):(\d{2}))?/.exec(sl || '');
      if (!mt) return null;
      var st = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +mt[1], +mt[2]).getTime();
      var en = mt[3] ? new Date(d.getFullYear(), d.getMonth(), d.getDate(), +mt[3], +mt[4]).getTime() : st + (m.durationMin || 60) * 60000;
      return [st, en];
    }
    function slotBusy(d, sl) {
      if (!gcal.loaded) return false;
      var r = slotRange(d, sl);
      if (!r) return false;
      return gcal.busy.some(function (b) { return b[0] < r[1] && b[1] > r[0]; });
    }
    function slotPast(d, sl) {
      var r = slotRange(d, sl);
      return !!r && iso(d) === iso(new Date()) && r[0] <= Date.now();
    }
    function slotsNow() {
      if (!needTwoSlots()) return slots;
      var out = [], re = /^(\d{1,2}:\d{2})\s*[〜~\-－]\s*(\d{1,2}:\d{2})$/;
      for (var i = 0; i + 1 < slots.length; i++) {
        var a = re.exec(slots[i]), b = re.exec(slots[i + 1]);
        if (a && b && a[2] === b[1]) out.push(a[1] + '〜' + b[2]);
      }
      return out.length ? out : slots;
    }
    function refreshSlots(r) {

      var d = parseDate(r.date.value), keep = r.time.value, sel = r.time;
      var open = slotsNow().filter(function (sl) { return !d || !(slotBusy(d, sl) || slotPast(d, sl)); });
      sel.textContent = '';
      var o0 = el('option', null, open.length ? '選んでください' : 'この日は空いている時間がありません'); o0.value = ''; sel.appendChild(o0);
      open.forEach(function (sl) { var o = el('option', null, sl); o.value = sl; sel.appendChild(o); });
      sel.value = open.indexOf(keep) !== -1 ? keep : '';
    }

    function loadAvailFile() {
      if (gcal.on) return;
      var s = document.createElement('script');
      s.src = '' + 'data/availability.js?t=' + Math.floor(Date.now() / 3600000);
      gcal.file = true;
      s.onload = function () {
        var av = window.FROM2MAM_AVAILABILITY;
        if (!av || av.ready !== true) { gcal.file = false; drawCal(); return; }
        (av.busy || []).forEach(function (b) {
          var b0 = Date.parse(b[0]), b1 = Date.parse(b[1]);
          if (!isNaN(b0) && !isNaN(b1)) gcal.busy.push([b0, b1]);
        });
        (av.closed || []).forEach(function (d) { gcal.allDay[d] = true; });
        gcal.updated = av.updated || '';
        gcal.loaded = true; drawCal(); dateRows.forEach(refreshSlots);
      };
      s.onerror = function () { gcal.file = false; drawCal(); };
      document.head.appendChild(s);
    }
    function loadGcal() {
      if (!gcal.on) return;
      var url = 'https://www.googleapis.com/calendar/v3/calendars/' + encodeURIComponent(gcalCfg.calendarId) + '/events'
        + '?key=' + encodeURIComponent(gcalCfg.apiKey) + '&singleEvents=true&maxResults=2500'
        + '&timeMin=' + encodeURIComponent(firstDay.toISOString())
        + '&timeMax=' + encodeURIComponent(new Date(lastDay.getTime() + 86400000).toISOString())
        + '&fields=' + encodeURIComponent('items(start,end,status,transparency)');
      fetch(url).then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
        .then(function (j) {
          (j.items || []).forEach(function (ev) {
            if (!ev || ev.status === 'cancelled' || ev.transparency === 'transparent' || !ev.start || !ev.end) return;
            if (ev.start.date) {
              var a = parseDate(ev.start.date), z = parseDate(ev.end.date);
              for (var x = a; a && z && x < z; x = new Date(x.getFullYear(), x.getMonth(), x.getDate() + 1)) gcal.allDay[iso(x)] = true;
            } else if (ev.start.dateTime) {
              var b0 = Date.parse(ev.start.dateTime), b1 = Date.parse(ev.end.dateTime);
              if (!isNaN(b0) && !isNaN(b1)) gcal.busy.push([b0, b1]);
            }
          });
          gcal.loaded = true; drawCal(); dateRows.forEach(refreshSlots);
        })
        .catch(function (err) { gcal.failed = true; if (window.console) console.warn('[FROM2MAM] 空き状況を読み込めませんでした：', err); drawCal(); });
    }
    var holidays = {};
    (booking.holidays || []).forEach(function (d) { holidays[d] = true; });

    var avail = booking.availability || {};
    var blocked = {};
    (avail.closed || []).forEach(function (d) { blocked[d] = 'closed'; });
    (avail.full || []).forEach(function (d) { blocked[d] = 'full'; });
    var weeklyClosed = avail.weeklyClosed || [];
    function dayState(d) {
      if (d < firstDay || d > lastDay) return 'out';
      if (blocked[iso(d)]) return blocked[iso(d)];
      if (weeklyClosed.indexOf(d.getDay()) !== -1) return 'closed';
      if (gcal.loaded) {
        if (gcal.allDay[iso(d)]) return 'closed';
        var timed = slotsNow().filter(function (sl) { return slotRange(d, sl); });
        if (timed.length && timed.every(function (sl) { return slotBusy(d, sl); })) return 'full';

        var free = timed.filter(function (sl) { return !slotBusy(d, sl) && !slotPast(d, sl); }).length;
        if (timed.length && free === 0) return 'out';
        if (timed.some(function (sl) { return slotBusy(d, sl); })) return 'few';
      }
      return 'open';
    }
    function isWeekend(d) { return d.getDay() === 0 || d.getDay() === 6 || holidays[iso(d)] === true; }
    var calBox = $('rv-cal'), calMonth = new Date(firstDay.getFullYear(), firstDay.getMonth(), 1), calStatus;
    function pickedDates() { var o = {}; dateRows.forEach(function (r) { if (r.date.value) o[r.date.value] = r.n; }); return o; }
    function fillDate(d) {
      var key = iso(d), row = dateRows.filter(function (r) { return !r.date.value; })[0];
      var label = (d.getMonth() + 1) + '月' + d.getDate() + '日';
      if (pickedDates()[key]) { calStatus.textContent = label + ' は、第' + pickedDates()[key] + '希望に入っています。'; return; }
      if (!row) { calStatus.textContent = '第1〜第3希望はすべて入っています。変えたいときは、下の日にちを選び直してください。'; return; }
      row.date.value = key;
      row.date.dispatchEvent(new Event('change', { bubbles: true }));
      drawCal();
      calStatus.textContent = '第' + row.n + '希望に ' + label + ' を入れました。開始時間を選んでください。';
      var again = calBox.querySelector('[data-date="' + key + '"]'); if (again) again.focus();
    }
    function drawCal() {
      var statusText = calStatus ? calStatus.textContent : '';
      calBox.textContent = '';
      if (gcal.on || gcal.file) {
        calBox.appendChild(el('p', gcal.failed ? 'cal__sample' : 'note', gcal.failed ? '空き状況を読み込めませんでした。最新の空きは LINE でおたずねください。'
          : gcal.loaded ? 'スタジオの予定をもとに表示しています' + (gcal.updated ? '（' + gcal.updated + ' 時点）' : '') + '。満・休の日はご予約いただけません。日にちを選ぶと、空いている時間だけが出ます。' : '空き状況を読み込んでいます…'));
      } else if (avail.ready !== true) {
        calBox.appendChild(el('p', 'cal__sample', '【確認用の見本】空き状況はまだ入力されていません。いまは、すべての日が「○」と表示されています。'));
      }
      calBox.appendChild(el('p', 'note cal__range', '今日（' + mdText(firstDay) + '）から ' + mdText(lastDay) + ' まで' + (windowExtended ? '' : '（' + monthsAhead + 'か月先まで）') + 'の日をお選びいただけます。当日・前日のお申し込みもどうぞ。'));
      var head = el('div', 'cal__head');
      var title = el('p', 'cal__month', calMonth.getFullYear() + '年' + (calMonth.getMonth() + 1) + '月'); title.id = 'rv-cal-title';
      var nav = el('div', 'cal__nav');
      var prev = el('button', 'icon-btn'); prev.type = 'button'; prev.setAttribute('aria-label', '前の月'); prev.appendChild(el('span', 'icon icon--prev'));
      var next = el('button', 'icon-btn'); next.type = 'button'; next.setAttribute('aria-label', '次の月'); next.appendChild(el('span', 'icon icon--next'));
      var firstMonth = new Date(firstDay.getFullYear(), firstDay.getMonth(), 1), lastMonth = new Date(lastDay.getFullYear(), lastDay.getMonth(), 1);
      prev.disabled = calMonth <= firstMonth; next.disabled = calMonth >= lastMonth;
      prev.addEventListener('click', function () { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1); drawCal(); calBox.querySelector('[aria-label="前の月"]').focus(); });
      next.addEventListener('click', function () { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1); drawCal(); calBox.querySelector('[aria-label="次の月"]').focus(); });
      nav.appendChild(prev); nav.appendChild(next);
      head.appendChild(title); head.appendChild(nav); calBox.appendChild(head);

      var table = el('table', 'cal__table'); table.setAttribute('aria-labelledby', 'rv-cal-title');
      var thead = el('thead'), hr = el('tr');
      '日月火水木金土'.split('').forEach(function (w) { var th = el('th', null, w); th.scope = 'col'; hr.appendChild(th); });
      thead.appendChild(hr); table.appendChild(thead);
      var tbody = el('tbody'), tr = el('tr'), picked = pickedDates();
      var first = new Date(calMonth.getFullYear(), calMonth.getMonth(), 1), days = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 0).getDate();
      for (var i = 0; i < first.getDay(); i++) tr.appendChild(el('td'));
      for (var n = 1; n <= days; n++) {
        var d = new Date(calMonth.getFullYear(), calMonth.getMonth(), n), st = dayState(d), td = el('td');
        var name = (d.getMonth() + 1) + '月' + n + '日（' + '日月火水木金土'[d.getDay()] + '）';
        var cell;
        if (st === 'open' || st === 'few') {
          cell = el('button', 'cal__day'); cell.type = 'button'; cell.setAttribute('data-date', iso(d));
          if (picked[iso(d)]) { cell.classList.add('is-picked'); cell.setAttribute('aria-pressed', 'true'); }
          cell.setAttribute('aria-label', name + (st === 'few' ? '　残りわずか' : '　空きあり') + (picked[iso(d)] ? '（第' + picked[iso(d)] + '希望に入っています）' : '。押すと希望日に入ります'));
          (function (dd) { cell.addEventListener('click', function () { fillDate(dd); }); })(d);
          cell.appendChild(el('span', 'cal__day-num', String(n)));
          cell.appendChild(el('span', 'cal__day-mark', picked[iso(d)] ? '第' + picked[iso(d)] : st === 'few' ? '△' : '○'));
        } else {
          cell = el('span', 'cal__day ' + (st === 'out' ? 'cal__day--out' : 'cal__day--off'));
          cell.appendChild(el('span', 'cal__day-num', String(n)));
          cell.appendChild(el('span', 'cal__day-mark', st === 'out' ? '−' : st === 'closed' ? '休' : '満'));
          cell.appendChild(el('span', 'visually-hidden', name + (st === 'full' ? '　予約がいっぱいです' : st === 'closed' ? '　お休みです' : '　受付の期間外です')));
          cell.firstChild.setAttribute('aria-hidden', 'true'); cell.childNodes[1].setAttribute('aria-hidden', 'true');
        }
        if (isWeekend(d)) cell.classList.add('cal__day--weekend');
        td.appendChild(cell); tr.appendChild(td);
        if (d.getDay() === 6) { tbody.appendChild(tr); tr = el('tr'); }
      }
      if (tr.childNodes.length) tbody.appendChild(tr);
      table.appendChild(tbody); calBox.appendChild(table);
      var legend = el('p', 'cal__legend');
      ['○ 空きあり（押すと希望日に入ります）', '△ 残りわずか', '満 予約でいっぱい', '休 お休み', '下線 土曜・日曜・祝日'].forEach(function (t) { legend.appendChild(el('span', null, t)); });
      calBox.appendChild(legend);
      calStatus = el('p', 'cal__status', statusText); calStatus.setAttribute('role', 'status');
      calBox.appendChild(calStatus);
    }
    drawCal(); calBox.hidden = false;
    dateRows.forEach(function (r) { r.date.addEventListener('change', function () { refreshSlots(r); drawCal(); render(); }); });
    loadGcal();
    loadAvailFile();

    var surcharge = surchargeFor(m);
    function weekendMode() {
      var wk = 0, wd = 0;
      dateRows.forEach(function (r) { var d = parseDate(r.date.value); if (d) { if (isWeekend(d)) wk++; else wd++; } });
      return (!wk && !wd) ? 'none' : !wk ? 'weekday' : !wd ? 'weekend' : 'mixed';
    }
    function totalInfo(sum) {
      var tax = pricing.taxIncluded === true ? '（税込）' : '';
      if (sum === null) return { text: 'お問い合わせください', plain: 'お問い合わせ', single: null };
      if (!surcharge) return { text: yen(sum) + tax, plain: yen(sum) + tax, single: sum };
      var mode = weekendMode();
      if (mode === 'weekday') return { text: yen(sum) + tax, plain: yen(sum) + tax, single: sum };
      if (mode === 'weekend') return { text: yen(sum + surcharge.price) + tax, plain: yen(sum + surcharge.price) + tax, single: sum + surcharge.price };
      var both = '平日 ' + yen(sum) + '／土日祝 ' + yen(sum + surcharge.price) + tax;
      return { text: both, plain: both, single: null };
    }

    function lines() {
      var out = planLines();
      options.forEach(function (o) { if (state.qty['o:' + o.id]) out.push({ name: o.name, item: o, qty: state.qty['o:' + o.id], kind: 'option' }); });
      products.forEach(function (o) { if (state.qty['p:' + o.id]) out.push({ name: o.name, item: o, qty: state.qty['p:' + o.id], kind: 'product' }); });
      return out;
    }
    function total(ls) {
      var sum = 0;
      for (var i = 0; i < ls.length; i++) { if (!priceOk(ls[i].item)) return null; sum += priceOf(ls[i]); }
      return sum;
    }
    var created = false;
    function invalidate() {
      if (!created) return;
      created = false;
      $('rv-result').hidden = true; $('rv-message').value = '';
      $('rv-stale').hidden = false;
    }
    function render() {
      rowsByPlan.forEach(function (x) {
        var off = x.o.excludePlans.indexOf(state.plan.id) !== -1;
        if (off) x.reset();
        x.row.hidden = off;
      });
      invalidate();
      var box = $('rv-summary'), ls = lines(), sum = total(ls);
      box.textContent = '';
      box.appendChild(el('p', 'summary__menu', m.name.ja));
      var dl = el('dl', 'summary__list');
      ls.forEach(function (l) {
        var row = el('div', 'summary__row');
        row.appendChild(el('dt', null, l.name + (l.qty > 1 ? ' × ' + l.qty : '')));
        row.appendChild(el('dd', null, priceOk(l.item) ? yen(priceOf(l)) : 'お問い合わせ'));
        dl.appendChild(row);
      });
      var info = totalInfo(sum);
      if (surcharge) {
        var mode = weekendMode(), srow = el('div', 'summary__row');
        srow.appendChild(el('dt', null, surcharge.label + (mode === 'weekend' ? '' : mode === 'weekday' ? '（希望日はすべて平日）' : '（希望日が土日祝の場合）')));
        srow.appendChild(el('dd', null, mode === 'weekday' ? '0円' : '+' + yen(surcharge.price)));
        dl.appendChild(srow);
      }
      box.appendChild(dl);
      var tr = el('p', 'summary__total');
      tr.appendChild(el('span', 'summary__total-label', '合計'));
      if (info.single !== null) {
        tr.appendChild(el('span', 'summary__total-num', yen(info.single)));
        if (pricing.taxIncluded === true) tr.appendChild(el('span', 'summary__tax', '税込'));
      } else {
        tr.appendChild(el('span', 'summary__total-num summary__total-num--text', info.text));
      }
      box.appendChild(tr);
      if (needTwoSlots()) box.appendChild(el('p', 'note', '撮影時間：' + kidCount() + '人のため、2枠続けてお取りします'));
      else if (state.plan.duration) box.appendChild(el('p', 'note', '撮影時間：' + state.plan.duration + (kidCount() > 1 ? '（ごきょうだい' + kidCount() + '人で1枠）' : '')));
      if (state.plan.note) box.appendChild(el('p', 'note', '※ ' + state.plan.note));
      if (ls.some(function (l) { return l.kind === 'addon'; })) box.appendChild(el('p', 'note', '同じ日のほかの撮影は、撮影時間が長くなるときにスタジオから時間をご相談します。'));
      var inc = booking.included;
      if (inc && inc.length) box.appendChild(el('p', 'note', '含まれるもの：' + inc.join('、')));
      $('rv-total-bar').textContent = info.text.replace('／土日祝', '\n土日祝');
      $('rv-live').textContent = '合計 ' + info.text;
    }
    render();

    var form = $('reserve-form'), errorsBox = $('rv-errors'), nameInput = $('rv-name'), nameErr = $('rv-name-err');
    var telInput = $('rv-tel'), telErr = $('rv-tel-err');

    function inList(list) { return Array.isArray(list) && list.indexOf(m.id) !== -1; }
    var isChild = inList(booking.childMenus), isPet = inList(booking.petMenus);
    var occasions = (booking.longevityOccasions || []).filter(function (x) { return typeof x === 'string' && x; });
    var isLongevity = inList(booking.longevityMenus) && occasions.length > 0;
    var nameLabel = isChild ? '保護者のお名前' : 'お名前';
    $('rv-name-label').textContent = nameLabel;
    var child = { box: $('rv-child'), name: $('rv-child-name'), nameErr: $('rv-child-name-err'), birth: $('rv-child-birth'), birthErr: $('rv-child-birth-err'),
      sex: Array.prototype.slice.call(document.querySelectorAll('input[name="child-sex"]')), sexErr: $('rv-child-sex-err') };
    var pet = { box: $('rv-pet'), kind: $('rv-pet-kind'), kindErr: $('rv-pet-kind-err'), color: $('rv-pet-color'), colorErr: $('rv-pet-color-err'),
      birth: $('rv-pet-birth'), birthErr: $('rv-pet-birth-err'), unknown: $('rv-pet-birth-unknown'), birthReq: $('rv-pet-birth-req'), name: $('rv-pet-name') };
    var occ = { box: $('rv-occasion-box'), select: $('rv-occasion'), err: $('rv-occasion-err') };
    occasions.forEach(function (x) { var o = el('option', null, x); o.value = x; occ.select.appendChild(o); });
    function showGroup(box, on, fields) {
      box.hidden = !on;
      fields.forEach(function (f) { f.disabled = !on; f.required = on && !f.hasAttribute('data-optional'); });
    }
    pet.name.setAttribute('data-optional', ''); pet.unknown.setAttribute('data-optional', '');
    showGroup(child.box, isChild, [child.name, child.birth].concat(child.sex));

    var extraKids = [];
    if (isChild && sib) {
      var noteEl = $('rv-child-note'); if (noteEl) noteEl.textContent = 'ごきょうだいで撮影するときは、「1 プラン」で人数を選ぶと、お子さまの欄が増えます。';
      var after = child.box;
      for (var ki = 2; ki <= sib.max; ki++) {
        var kb = el('div', 'child-fields'); kb.hidden = true;
        kb.appendChild(el('p', 'child-fields__title', ki + '人目のお子さまについて'));
        var kx = { n: ki, box: kb };
        var f1 = el('div', 'field'); var l1 = el('label', 'field__label'); l1.htmlFor = 'rv-child-name-' + ki;
        l1.appendChild(document.createTextNode(ki + '人目のお子さまのお名前')); l1.appendChild(el('span', 'field__req', '（必須）'));
        kx.name = el('input', 'field__input'); kx.name.type = 'text'; kx.name.id = 'rv-child-name-' + ki; kx.name.autocomplete = 'off';
        kx.nameErr = el('p', 'field__error'); kx.nameErr.id = 'rv-child-name-err-' + ki; kx.nameErr.hidden = true; kx.name.setAttribute('aria-describedby', kx.nameErr.id);
        f1.appendChild(l1); f1.appendChild(kx.name); f1.appendChild(kx.nameErr); kb.appendChild(f1);
        var f2 = el('div', 'field'); var l2 = el('label', 'field__label'); l2.htmlFor = 'rv-child-birth-' + ki;
        l2.appendChild(document.createTextNode(ki + '人目のお子さまの生年月日')); l2.appendChild(el('span', 'field__req', '（必須）'));
        kx.birth = el('input', 'field__input'); kx.birth.type = 'date'; kx.birth.id = 'rv-child-birth-' + ki; kx.birth.max = iso(today);
        kx.birthErr = el('p', 'field__error'); kx.birthErr.id = 'rv-child-birth-err-' + ki; kx.birthErr.hidden = true; kx.birth.setAttribute('aria-describedby', kx.birthErr.id);
        f2.appendChild(l2); f2.appendChild(kx.birth); f2.appendChild(kx.birthErr); kb.appendChild(f2);
        var f3 = el('fieldset', 'field field--radios'); var lg = el('legend', 'field__label'); lg.appendChild(document.createTextNode('性別')); lg.appendChild(el('span', 'field__req', '（必須）'));
        f3.appendChild(lg); var rr = el('div', 'radio-row'); kx.sex = [];
        child.sex.forEach(function (orig, j) {
          var lab = el('label', 'qty__check'); var r = el('input'); r.type = 'radio'; r.name = 'child-sex-' + ki; r.id = 'rv-child-sex-' + ki + '-' + (j + 1); r.value = orig.value;
          lab.appendChild(r); lab.appendChild(el('span', null, orig.value)); rr.appendChild(lab); kx.sex.push(r);
        });
        kx.sexErr = el('p', 'field__error'); kx.sexErr.id = 'rv-child-sex-err-' + ki; kx.sexErr.hidden = true; f3.setAttribute('aria-describedby', kx.sexErr.id);
        f3.appendChild(rr); f3.appendChild(kx.sexErr); kb.appendChild(f3);
        after.parentNode.insertBefore(kb, after.nextSibling); after = kb;
        [kx.name, kx.birth].concat(kx.sex).forEach(function (f) { f.addEventListener('input', invalidate); f.addEventListener('change', invalidate); });
        extraKids.push(kx);
      }
    }
    function activeKids() { return extraKids.filter(function (k) { return k.n <= kidCount(); }); }
    function syncKidFields() {
      extraKids.forEach(function (k) { showGroup(k.box, k.n <= kidCount(), [k.name, k.birth].concat(k.sex)); });
      var title = child.box.querySelector('.child-fields__title');
      if (title) title.textContent = kidCount() > 1 ? '1人目のお子さまについて' : 'お子さまについて';
    }
    syncKidFields();
    showGroup(pet.box, isPet, [pet.kind, pet.color, pet.birth, pet.unknown, pet.name]);
    showGroup(occ.box, isLongevity, [occ.select]);
    child.birth.max = iso(today); pet.birth.max = iso(today);
    pet.unknown.addEventListener('change', function () {
      pet.birth.required = !pet.unknown.checked; pet.birth.disabled = pet.unknown.checked;
      pet.birthReq.textContent = pet.unknown.checked ? '（「わからない」を選んでいます）' : '（必須）';
      if (pet.unknown.checked) { pet.birth.value = ''; setErr(pet.birthErr, pet.birth, ''); }
    });
    function normTel(v) {
      return (v || '').trim().replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).replace(/[－‐―−ーｰ‑–—]/g, '-');
    }
    function birthMsg(v, label) {
      var d = parseDate(v);
      if (!v) return label + 'を選んでください。';
      if (!d) return label + 'は「2020-05-03」のように入力してください。';
      if (d > today) return label + 'は、今日までの日にちを選んでください。';
      return '';
    }
    function setErr(node, field, msg) {
      node.textContent = msg || ''; node.hidden = !msg;
      [].concat(field).forEach(function (f) { if (msg) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid'); });
    }
    function parseDate(v) {
      var mt = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
      if (!mt) return null;
      var d = new Date(+mt[1], +mt[2] - 1, +mt[3]);
      return (d.getFullYear() === +mt[1] && d.getMonth() === +mt[2] - 1 && d.getDate() === +mt[3]) ? d : null;
    }
    function jpDate(v) { var d = parseDate(v); return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日（' + '日月火水木金土'[d.getDay()] + '）'; }
    function validate() {
      var errs = [], seen = {};
      function check(node, field, msg, focusTo) { setErr(node, field, msg); if (msg) errs.push({ msg: msg, field: focusTo || field }); }
      check(nameErr, nameInput, nameInput.value.trim() ? '' : nameLabel + 'を入力してください。');
      var tel = normTel(telInput.value), digits = tel.replace(/-/g, '').length;
      check(telErr, telInput, !tel ? '連絡先（電話番号）を入力してください。'
        : !/^[0-9-]+$/.test(tel) ? '電話番号は、ハイフンなしの数字で入力してください（例：09000000000）。'
        : (digits < 10 || digits > 11) ? '電話番号の数字が' + digits + 'けたです。10〜11けたで入力してください。' : '');
      if (isChild) {
        check(child.nameErr, child.name, child.name.value.trim() ? '' : 'お子さまのお名前を入力してください。');
        check(child.birthErr, child.birth, birthMsg(child.birth.value, 'お子さまの生年月日'));
        check(child.sexErr, child.sex, child.sex.some(function (r) { return r.checked; }) ? '' : 'お子さまの性別を選んでください。', child.sex[0]);
        activeKids().forEach(function (k) {
          check(k.nameErr, k.name, k.name.value.trim() ? '' : k.n + '人目のお子さまのお名前を入力してください。');
          check(k.birthErr, k.birth, birthMsg(k.birth.value, k.n + '人目のお子さまの生年月日'));
          check(k.sexErr, k.sex, k.sex.some(function (r) { return r.checked; }) ? '' : k.n + '人目のお子さまの性別を選んでください。', k.sex[0]);
        });
      }
      if (isPet) {
        check(pet.kindErr, pet.kind, pet.kind.value.trim() ? '' : 'ペットの種類（犬種・猫種など）を入力してください。');
        check(pet.colorErr, pet.color, pet.color.value.trim() ? '' : 'ペットの毛の色を入力してください。');
        check(pet.birthErr, pet.birth, pet.unknown.checked ? '' : birthMsg(pet.birth.value, 'ペットの生年月日').replace('を選んでください。', 'を選んでください（わからないときは「わからない」にチェック）。'));
      }
      if (isLongevity) check(occ.err, occ.select, occ.select.value ? '' : '何のお祝いかを選んでください。');
      dateRows.forEach(function (r) {
        var msg = '';
        var day = parseDate(r.date.value);
        if (!r.date.value || !r.time.value) msg = '第' + r.n + '希望の日にちと時間を選んでください。';
        else if (!day) msg = '第' + r.n + '希望の日にちは「2026-10-20」のように入力してください。';
        else if (day < firstDay) msg = '第' + r.n + '希望は、今日以降の日にちを選んでください。';
        else if (day > lastDay) msg = '第' + r.n + '希望は、' + mdText(lastDay) + (windowExtended ? '' : '（' + monthsAhead + 'か月先）') + 'までの日にちを選んでください。';
        else if (dayState(day) !== 'open' && dayState(day) !== 'few') msg = '第' + r.n + '希望の日は、ご予約をお受けできない日です。カレンダーの「○」「△」の日からお選びください。';
        else if (slotPast(day, r.time.value)) msg = '第' + r.n + '希望の時間は、もう過ぎています。ほかの時間か日にちをお選びください。';
        else if (slotBusy(day, r.time.value)) msg = '第' + r.n + '希望の時間は、すでに予定が入っています。ほかの時間をお選びください。';
        else if (seen[r.date.value + ' ' + r.time.value]) msg = '第' + r.n + '希望が、ほかの希望と同じ日時になっています。';
        if (!msg) seen[r.date.value + ' ' + r.time.value] = true;
        setErr(r.err, [r.date, r.time], msg);
        if (msg) errs.push({ msg: msg, field: !r.date.value ? r.date : r.time });
      });
      return errs;
    }
    function plainDate(v) { var d = parseDate(v); return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日'; }
    function message() {
      var ls = lines(), sum = total(ls), t = [];
      function item(l) { return l.name + (l.qty > 1 ? ' × ' + l.qty : '') + (priceOk(l.item) ? '　' + yen(priceOf(l)) : ''); }
      var pls = ls.filter(function (l) { return l.kind === 'plan'; }), adl = ls.filter(function (l) { return l.kind === 'addon'; })[0];
      t.push('【撮影のご予約申し込み】');
      t.push('');
      t.push('■ メニュー：' + m.name.ja);
      if (pls.length > 1) { t.push('■ プラン（ごきょうだい ' + pls.length + '人）'); pls.forEach(function (l) { t.push('　' + item(l)); }); }
      else t.push('■ プラン：' + item(pls[0]));
      if (needTwoSlots()) t.push('　撮影時間：' + pls.length + '人のため、2枠続けて希望');
      else if (state.plan.duration) t.push('　撮影時間：' + state.plan.duration);
      if (state.plan.note) t.push('　※ ' + state.plan.note);
      if (adl) t.push('■ 同じ日のほかの撮影：' + item(adl));
      t.push('');
      t.push('■ ご希望の撮影日時');
      dateRows.forEach(function (r) {
        t.push('　第' + r.n + '希望：' + jpDate(r.date.value) + ' ' + r.time.value + (/^\d{1,2}:\d{2}$/.test(r.time.value) ? '〜' : '') + (surcharge && isWeekend(parseDate(r.date.value)) ? '（土日祝）' : ''));
      });
      t.push('');
      t.push('■ ' + nameLabel + '：' + nameInput.value.trim());
      t.push('■ 電話番号：' + normTel(telInput.value).replace(/-/g, ''));
      if (isChild) {
        var sex = child.sex.filter(function (r) { return r.checked; })[0];
        t.push('');
        var kids = activeKids();
        t.push('■ お子さまについて' + (kids.length ? '（' + (kids.length + 1) + '人）' : ''));
        if (kids.length) t.push('　［1人目］' + state.plan.name);
        t.push('　お名前：' + child.name.value.trim());
        t.push('　生年月日：' + plainDate(child.birth.value));
        t.push('　性別：' + (sex ? sex.value : ''));
        var kp = kidPlans();
        kids.forEach(function (k) {
          var ks = k.sex.filter(function (r) { return r.checked; })[0];
          t.push('　［' + k.n + '人目］' + (kp[k.n - 1] ? kp[k.n - 1].name : ''));
          t.push('　お名前：' + k.name.value.trim());
          t.push('　生年月日：' + plainDate(k.birth.value));
          t.push('　性別：' + (ks ? ks.value : ''));
        });
      }
      if (isPet) {
        t.push('');
        t.push('■ ペットについて');
        if (pet.name.value.trim()) t.push('　お名前：' + pet.name.value.trim());
        t.push('　種類：' + pet.kind.value.trim());
        t.push('　毛の色：' + pet.color.value.trim());
        t.push('　生年月日：' + (pet.unknown.checked ? 'わからない' : plainDate(pet.birth.value)));
      }
      if (isLongevity) { t.push(''); t.push('■ お祝い：' + occ.select.value); }
      t.push('');
      var opts = ls.filter(function (l) { return l.kind === 'option'; }), prods = ls.filter(function (l) { return l.kind === 'product'; });
      if (options.length) {
        t.push('■ オプション' + (opts.length ? '' : '：なし'));
        opts.forEach(function (l) { t.push('　' + item(l)); });
      }
      if (prods.length) { t.push('■ 商品'); prods.forEach(function (l) { t.push('　' + item(l)); }); }
      if (surcharge && weekendMode() !== 'weekday') t.push('■ ' + surcharge.label + '：+' + yen(surcharge.price) + (weekendMode() === 'mixed' ? '（土日祝に決まった場合）' : ''));
      t.push('■ 合計：' + totalInfo(sum).plain);
      var memo = $('rv-memo').value.trim();
      if (memo) { t.push(''); t.push('■ ご要望・ご質問'); t.push(memo); }
      t.push('');
      t.push('※ この申し込みの時点では、予約は確定していないことを確認しました。');
      return t.join('\n');
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var errs = validate();
      errorsBox.textContent = '';
      if (errs.length) {
        errorsBox.appendChild(el('p', 'form-errors__title', '入力をご確認ください（' + errs.length + '件）'));
        var ul = el('ul', 'bullet-list');
        errs.forEach(function (x) {
          var li = el('li'); var a = el('a', null, x.msg); a.href = '#' + x.field.id;
          a.addEventListener('click', function (ev) { ev.preventDefault(); x.field.focus(); });
          li.appendChild(a); ul.appendChild(li);
        });
        errorsBox.appendChild(ul);
        errorsBox.hidden = false; errorsBox.focus();
        $('rv-result').hidden = true;
        return;
      }
      errorsBox.hidden = true;
      $('rv-message').value = message();
      created = true; $('rv-stale').hidden = true;
      var result = $('rv-result'); result.hidden = false;
      $('rv-copy-status').textContent = '';
      $('result-title').focus();
      result.scrollIntoView({ block: 'start' });
    });

    var cur = (DATA.contact && DATA.contact.current) || {};
    var lineId = typeof cur.lineId === 'string' ? cur.lineId.trim() : '';
    var lineUrl = cur.url;
    var status = $('rv-copy-status'), openBtn = $('rv-copy-open');
    function lineMessageUrl(text) { return 'https://line.me/R/oaMessage/' + encodeURIComponent(lineId) + '/?' + encodeURIComponent(text); }
    window.F2M_lineMessageUrl = lineMessageUrl;
    if (lineId) {
      openBtn.textContent = 'コピーして LINE で送る';
      $('rv-result-lead').textContent = 'まだ送信されていません。下のボタンを押すと、内容をコピーしてから、申し込み文が入った状態で FROM2MAM の LINE のトーク画面が開きます。LINE が開いたら、内容を確かめて送信ボタンを押してください。開かないときは、コピーした内容を FROM2MAM のトークに貼り付けてください。';
    }
    if (!lineId && !lineUrl) openBtn.hidden = true;
    function copy(opening) {
      var ta = $('rv-message');
      var tail = !opening ? '' : lineId ? '' : '　LINE が開かないときは、LINE アプリで FROM2MAM のトークを開いて貼り付けてください。';
      var okText = (opening && lineId) ? '申し込み内容をコピーしました。LINE が開いたら、内容を確かめて送信ボタンを押してください。開かないときは、コピーした内容を FROM2MAM のトークに貼り付けてください。'
        : '申し込み内容をコピーしました。LINE のトーク画面に貼り付けて送ってください。' + tail;
      function ok() { status.textContent = okText; }
      function manual() { ta.focus(); ta.select(); status.textContent = '自動でコピーできませんでした。上の内容を長押し（または選択）してコピーしてください。' + ((opening && lineId) ? '　LINE が開いたら、内容を確かめて送信ボタンを押してください。開かないときは、コピーした内容を FROM2MAM のトークに貼り付けてください。' : tail); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(ok, function () {
        try { ta.focus(); ta.select(); if (document.execCommand('copy')) ok(); else manual(); } catch (err) { manual(); }
      });
      else { try { ta.focus(); ta.select(); if (document.execCommand('copy')) ok(); else manual(); } catch (err) { manual(); } }
    }
    $('rv-copy').addEventListener('click', function () { copy(false); });
    openBtn.addEventListener('click', function () {
      copy(true);
      window.open(lineId ? lineMessageUrl($('rv-message').value) : lineUrl, '_blank', 'noopener');
    });

    form.addEventListener('input', invalidate);
    form.addEventListener('change', invalidate);

    var cancel = $('rv-cancel');
    (booking.cancelPolicy || []).forEach(function (t) { cancel.appendChild(el('li', null, t)); });
  });
})();
