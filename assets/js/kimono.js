(function () {
  'use strict';
  var K = window.FROM2MAM_KIMONO;
  var SITE = window.FROM2MAM_DATA || {};
  if (!K || !Array.isArray(K.items)) return;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function yen(n) { return n.toLocaleString('ja-JP') + '円'; }

  var items = K.items.filter(function (x) { return x && !x.hidden && x.photos && x.photos.length; });
  var groups = K.groups || [];
  function groupOf(x) { for (var i = 0; i < groups.length; i++) if (groups[i].id === x.group) return groups[i]; return null; }
  function gname(g) { return g ? g.label + (g.sub ? '・' + g.sub : '') : ''; }
  var gq = (location.search.match(/[?&]g=([^&]+)/) || [])[1];
  var filter = { group: (groups.some(function (g) { return g.id === gq; }) ? gq : (groups[0] && groups[0].id)), color: 'すべて' };
  var picked = null;

  if (K.sample && $('hk-sample')) $('hk-sample').hidden = false;

  var tabs = $('hk-tabs');
  function drawTabs() {
    tabs.textContent = '';
    groups.forEach(function (g) {
      var b = el('button', 'hk-tab'); b.type = 'button'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', g.id === filter.group ? 'true' : 'false');
      b.appendChild(el('span', 'hk-tab__label', g.label));
      if (g.sub) b.appendChild(el('span', 'hk-tab__sub', g.sub));
      b.addEventListener('click', function () { filter.group = g.id; filter.color = 'すべて'; drawTabs(); drawFilters(); render(); });
      tabs.appendChild(b);
    });
  }
  function inGroup(x) { return x.group === filter.group; }

  var fbox = $('hk-filter');
  function drawFilters() {
    fbox.textContent = '';
    var mine = items.filter(inGroup);
    var cs = (K.colors || []).filter(function (c) { return mine.some(function (x) { return x.color === c; }); });
    if (cs.length < 2) return;
    var row = el('div', 'hk-filter__row');
    row.appendChild(el('span', 'hk-filter__label', '着物の色'));
    ['すべて'].concat(cs).forEach(function (v) {
      var b = el('button', 'hk-chip', v); b.type = 'button';
      b.setAttribute('aria-pressed', v === filter.color ? 'true' : 'false');
      b.addEventListener('click', function () {
        filter.color = v;
        row.querySelectorAll('.hk-chip').forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
        render();
      });
      row.appendChild(b);
    });
    fbox.appendChild(row);
  }

  var grid = $('hk-grid');
  function render() {
    grid.textContent = '';
    var shown = items.filter(function (x) { return inGroup(x) && (filter.color === 'すべて' || x.color === filter.color); });
    if (!shown.length) grid.appendChild(el('li', 'hk-empty', items.some(inGroup) ? 'この条件の着物はありません。' : 'こちらの写真は準備中です。もうしばらくお待ちください。'));
    shown.forEach(function (x) {
      var li = el('li', 'hk-card');
      var b = el('button', 'hk-card__btn'); b.type = 'button';
      var fig = el('span', 'hk-card__photo');
      var img = el('img'); img.src = x.photos[0].src; img.alt = x.photos[0].alt || x.name; img.loading = 'lazy'; img.decoding = 'async';
      fig.appendChild(img);
      if (x.photos.length > 1) fig.appendChild(el('span', 'hk-card__more', x.photos.length + '枚'));
      b.appendChild(fig);
      b.appendChild(el('span', 'hk-card__no', 'No.' + x.id));
      b.appendChild(el('span', 'hk-card__name kg-name', x.name));
      if (x.desc) b.appendChild(el('span', 'kg-desc', x.desc));
      b.addEventListener('click', function () { openDetail(x); });
      li.appendChild(b); grid.appendChild(li);
    });
    $('hk-count').textContent = shown.length ? shown.length + '点' : '';
  }
  drawTabs(); drawFilters(); render();

  var info = $('hk-info');
  if (info && K.priceBlocks && K.priceBlocks.length) {
    var head = el('div', 'kg-price__head');
    head.appendChild(el('p', 'kg-price__en', 'Rental Price'));
    head.appendChild(el('h3', 'kg-price__title', 'お参り用の着物レンタルの料金'));
    info.appendChild(head);
    var wrap = el('div', 'kg-price');
    K.priceBlocks.forEach(function (b) {
      var card = el('section', 'kg-price__card');
      var h = el('h4', 'kg-price__card-title', b.title);
      if (b.sub) h.appendChild(el('span', 'kg-price__card-sub', b.sub));
      card.appendChild(h);
      var dl = el('dl', 'kg-price__rows');
      (b.rows || []).forEach(function (r) {
        var row = el('div', 'kg-price__row');
        row.appendChild(el('dt', null, r[0]));
        var dd = el('dd', null);
        dd.appendChild(el('span', 'kg-price__yen' + (r[1] === '無料' ? ' kg-price__yen--free' : ''), r[1]));
        if (r[2]) dd.appendChild(el('span', 'kg-price__memo', r[2]));
        row.appendChild(dd); dl.appendChild(row);
      });
      card.appendChild(dl);
      if (b.notes && b.notes.length) { var u = el('ul', 'kg-price__notes'); b.notes.forEach(function (n) { u.appendChild(el('li', null, n)); }); card.appendChild(u); }
      wrap.appendChild(card);
    });
    info.appendChild(wrap);
    if (K.priceNotes && K.priceNotes.length) { var pn = el('ul', 'kg-price__foot'); K.priceNotes.forEach(function (n) { pn.appendChild(el('li', null, n)); }); info.appendChild(pn); }
    var p = el('p', 'note hk-info__plan', '撮影のプランと料金は、七五三のページでご案内しています。 ');
    var a = el('a', 'text-link', '七五三のページを見る'); a.href = 'menu.html?id=shichigosan'; p.appendChild(a);
    info.appendChild(p);
  }

  var dlg = $('hk-dialog');
  var current = null;
  function showPhoto(x, i) {
    var ph = x.photos[i];
    $('hk-d-main').src = ph.src; $('hk-d-main').alt = ph.alt || x.name;
    $('hk-d-thumbs').querySelectorAll('button').forEach(function (t, j) { t.setAttribute('aria-current', j === i ? 'true' : 'false'); });
  }
  function openDetail(x) {
    current = x;
    $('hk-d-no').textContent = 'No.' + x.id + '　' + gname(groupOf(x));
    $('hk-d-name').textContent = x.name;
    $('hk-d-desc').textContent = x.desc || '';
    $('hk-d-price').textContent = '撮影プランのお客様は、お参り用のレンタルが平日無料です（土日祝は ' + yen(K.weekendYen) + '・着付け・ヘアセット込み。プレミアムプランは土日祝も無料）。' + (K.rentalOnly && K.rentalOnly.yen ? '\n撮影なしのレンタルだけは ' + yen(K.rentalOnly.yen) + '（税込' + (K.rentalOnly.note ? '・' + K.rentalOnly.note : '') + '）です。' : '');
    var th = $('hk-d-thumbs'); th.textContent = '';
    if (x.photos.length > 1) x.photos.forEach(function (ph, i) {
      var li = el('li'); var b = el('button', 'hk-thumb'); b.type = 'button'; b.setAttribute('aria-label', (i + 1) + '枚目の写真');
      var im = el('img'); im.src = ph.src; im.alt = ''; b.appendChild(im);
      b.addEventListener('click', function () { showPhoto(x, i); });
      li.appendChild(b); th.appendChild(li);
    });
    showPhoto(x, 0);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }
  function closeDetail() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  $('hk-d-close').addEventListener('click', closeDetail);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDetail(); });
  $('hk-d-pick').addEventListener('click', function () { closeDetail(); pick(current); });

  var apply = $('hk-apply');
  function pick(x) {
    picked = x;
    var box = $('hk-picked'); box.textContent = '';
    var im = el('img'); im.src = x.photos[0].src; im.alt = ''; box.appendChild(im);
    var t = el('div', 'hk-picked__text');
    t.appendChild(el('p', 'hk-picked__label', '選んだ着物（' + gname(groupOf(x)) + '）'));
    t.appendChild(el('p', 'hk-picked__name', 'No.' + x.id + '　' + x.name));
    if (x.desc) t.appendChild(el('p', 'hk-picked__price', x.desc));
    var ch = el('button', 'text-link hk-picked__change', 'ほかの着物を選ぶ'); ch.type = 'button';
    ch.addEventListener('click', function () { grid.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    t.appendChild(ch); box.appendChild(t);

    var warn = $('kg-confirm'); warn.textContent = '';
    warn.appendChild(document.createTextNode('こちらは'));
    warn.appendChild(el('strong', null, gname(groupOf(x)) + 'の着物'));
    warn.appendChild(document.createTextNode('です。'));
    warn.appendChild(document.createElement('br'));
    warn.appendChild(document.createTextNode('お子さまの年齢・男の子／女の子に、お間違いはないでしょうか？'));
    warn.hidden = false;
    apply.hidden = false;
    var cta = $('hk-cta'); if (cta) { cta.href = '#hk-apply'; cta.querySelector('.reserve-cta__ja').textContent = '申し込みへ'; }
    apply.scrollIntoView({ behavior: 'smooth', block: 'start' });
    checkDate(); showPrice();
  }

  function plan() { var r = document.querySelector('input[name="kg-plan"]:checked'); return r ? r.value : ''; }
  function isWeekend(d) { if (!d) return null; var p = d.split('-'); var w = new Date(+p[0], +p[1] - 1, +p[2]).getDay(); return w === 0 || w === 6; }
  function priceText() {
    var pl = plan(), d = $('hk-date').value, we = isWeekend(d);
    if (!pl) return '';
    if (pl === 'premium') return 'レンタル料金：無料（プレミアムプラン）';
    if (pl === 'ls') {
      if (we === null) return 'レンタル料金：平日は無料、土日祝は ' + yen(K.weekendYen) + '（着付け・ヘアセット込み）';
      return we ? 'レンタル料金：' + yen(K.weekendYen) + '（土日・着付け・ヘアセット込み・税込）' : 'レンタル料金：無料（平日）※祝日の場合は ' + yen(K.weekendYen) + '（着付け・ヘアセット込み）';
    }
    return K.rentalOnly && K.rentalOnly.yen ? 'レンタル料金：' + yen(K.rentalOnly.yen) + '（税込' + (K.rentalOnly.note ? '・' + K.rentalOnly.note : '') + '）' : 'レンタル料金：スタジオからご案内します';
  }

  var optBox = $('kg-opts');
  (K.options || []).forEach(function (o) {
    var lb = el('label', 'qty__check'); var cb = el('input'); cb.type = 'checkbox'; cb.value = o.id; cb.name = 'kg-opt';
    lb.appendChild(cb); var sp = el('span'); sp.setAttribute('data-opt', o.id); lb.appendChild(sp);
    cb.addEventListener('change', showPrice); optBox.appendChild(lb);
  });
  function optYen(o) { var we = isWeekend($('hk-date').value); if (we === null) return null; return we ? o.weekend : o.weekday; }
  function optLabel(o) {
    if (o.weekday == null) return o.name + '　料金はスタジオからご案内します';
    if (o.weekday === o.weekend) return o.name + '　' + yen(o.weekday);
    var y = optYen(o);
    return o.name + '　' + (y == null ? '平日 ' + yen(o.weekday) + '・土日祝 ' + yen(o.weekend) : yen(y) + '（' + (isWeekend($('hk-date').value) ? '土日' : '平日') + '）');
  }
  function chosenOpts() { if (plan() !== 'none') return []; return (K.options || []).filter(function (o) { var c = optBox.querySelector('input[value="' + o.id + '"]'); return c && c.checked; }); }
  function optLine() { var cs = chosenOpts(); return cs.length ? cs.map(function (o) { var y = optYen(o); return o.name + (o.weekday == null ? '（料金はご案内）' : y == null ? '' : '（' + yen(y) + '）'); }).join('・') : 'なし'; }
  function showPrice() {
    $('kg-opts-field').hidden = plan() !== 'none' || !(K.options || []).length;
    (K.options || []).forEach(function (o) { var sp = optBox.querySelector('[data-opt="' + o.id + '"]'); if (sp) sp.textContent = optLabel(o); });
    var t = priceText();
    if (plan() === 'none' && K.rentalOnly && K.rentalOnly.yen && chosenOpts().length) {
      var sum = K.rentalOnly.yen, unknown = false, nodate = false;
      chosenOpts().forEach(function (o) { if (o.weekday == null) { unknown = true; return; } var y = optYen(o); if (y == null) nodate = true; else sum += y; });
      t = nodate ? t + '\n※着付けの料金は、お参りの日（平日・土日祝）で決まります' : '合計：' + yen(sum) + '（税込・レンタル ' + yen(K.rentalOnly.yen) + '＋' + optLine() + '）' + (unknown ? '\n※ヘアセットの料金はスタジオからご案内します' : '') + (isWeekend($('hk-date').value) === false ? '\n※祝日の場合は土日の料金になります' : '');
    }
    $('hk-total').textContent = t;
    $('kg-return').hidden = plan() !== 'none';
  }
  document.querySelectorAll('input[name="kg-plan"]').forEach(function (r) { r.addEventListener('change', showPrice); });

  function err(id, msg) { var e = $(id); if (!e) return; e.textContent = msg || ''; e.hidden = !msg; }
  function checkDate() {
    var d = $('hk-date').value;
    if (picked && d && (picked.booked || []).indexOf(d) >= 0) { err('hk-date-err', 'この日は、この着物はすでにご予約が入っています。ほかの着物か、ほかの日をお選びください。'); return false; }
    err('hk-date-err', ''); return true;
  }
  $('hk-date').addEventListener('change', function () { checkDate(); showPrice(); });

  function fmt(d) { if (!d) return ''; var p = d.split('-'); var w = '日月火水木金土'.charAt(new Date(+p[0], +p[1] - 1, +p[2]).getDay()); return p[0] + '年' + Number(p[1]) + '月' + Number(p[2]) + '日（' + w + '）'; }
  var lineId = (SITE.contact && SITE.contact.current && SITE.contact.current.lineId) || '';
  var lineUrl = (SITE.contact && SITE.contact.current && SITE.contact.current.url) || '';
  var planName = { ls: 'ライト・スタンダードプランで撮影', premium: 'プレミアムプランで撮影', none: '撮影はしない（レンタルだけ）' };

  $('hk-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true, first = null;
    function need(id, cond, msg, focusEl) { if (!cond) { err(id + '-err', msg); ok = false; first = first || focusEl || $(id); } else err(id + '-err', ''); }
    need('hk-date', !!$('hk-date').value, 'お参りの日を選んでください。');
    if ($('hk-date').value && !checkDate()) { ok = false; first = first || $('hk-date'); }
    need('kg-plan', !!plan(), '撮影のプランを選んでください。', document.querySelector('input[name="kg-plan"]'));
    var h = Number($('hk-height').value);
    need('hk-height', h >= 70 && h <= 150, '身長を cm で入れてください（例：95）。');
    need('hk-name', !!$('hk-name').value.trim(), 'お名前を入れてください。');
    need('hk-tel', /^[0-9０-９\-－ ]{10,}$/.test($('hk-tel').value.trim()), '電話番号を入れてください。');
    if (!ok) { if (first) first.focus(); return; }

    var lines = [
      '【七五三 お参り用の着物レンタルの申し込み】',
      '着物：No.' + picked.id + '　' + picked.name + '（' + gname(groupOf(picked)) + '）',
      'お参りの日：' + fmt($('hk-date').value),
      '撮影：' + planName[plan()],
      'お子さまの身長：' + h + 'cm'
    ];
    if (plan() === 'none' && (K.options || []).length) lines.push('お参りの日の着付け・ヘアセット：' + optLine());
    var pt = $('hk-total').textContent; if (pt) lines.push(pt);
    lines.push('お名前：' + $('hk-name').value.trim(), '電話番号：' + $('hk-tel').value.trim());
    if ($('hk-memo').value.trim()) lines.push('ご質問・ご希望：' + $('hk-memo').value.trim());
    lines.push('', '※' + gname(groupOf(picked)) + 'の着物であることを確認しました。');
    if (plan() === 'none') lines.push('※レンタルだけの場合は、当日中のご返却です。');
    lines.push('※お支払いは店頭で。スタジオからのお返事で確定となります。');
    var text = lines.join('\n');
    var ta = $('hk-message'); ta.value = text; ta.hidden = false; document.querySelector('.hk-msg-label').hidden = false;
    var st = $('hk-status');
    function opened() { st.textContent = '申し込み内容をコピーしました。LINE が開いたら、内容を確かめて送信ボタンを押してください。開かないときは、コピーした内容を FROM2MAM のトークに貼り付けてください。'; }
    function manual() { ta.focus(); ta.select(); st.textContent = '自動でコピーできませんでした。下の内容を長押ししてコピーし、FROM2MAM の LINE に貼り付けて送ってください。'; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(opened, manual); else manual();
    var url = lineId ? 'https://line.me/R/oaMessage/' + encodeURIComponent(lineId) + '/?' + encodeURIComponent(text) : lineUrl;
    if (url) window.open(url, '_blank', 'noopener');
  });
})();
