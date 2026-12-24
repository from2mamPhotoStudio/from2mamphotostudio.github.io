(function () {
  'use strict';
  var H = window.FROM2MAM_HAKAMA;
  var SITE = window.FROM2MAM_DATA || {};
  if (!H || !Array.isArray(H.items)) return;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  var items = H.items.filter(function (x) { return x && !x.hidden && x.photos && x.photos.length; });
  var groups = (H.groups || []);
  function groupOf(x) { for (var i = 0; i < groups.length; i++) if (groups[i].id === x.group) return groups[i]; return null; }
  function priceOf(x) { var g = groupOf(x); return g && g.price ? g.label + '　' + g.price : '料金はお問い合わせください'; }
  var picked = null;
  var gq = (location.search.match(/[?&]g=([^&]+)/) || [])[1];
  var filter = { group: (groups.some(function (g) { return g.id === gq; }) ? gq : (groups[0] && groups[0].id)), kimono: 'すべて', color: 'すべて' };

  if (H.sample && $('hk-sample')) $('hk-sample').hidden = false;

  var fbox = $('hk-filter');
  function addRow(label, key, values) {
    var row = el('div', 'hk-filter__row');
    row.appendChild(el('span', 'hk-filter__label', label));
    ['すべて'].concat(values).forEach(function (v) {
      var b = el('button', 'hk-chip', v); b.type = 'button';
      b.setAttribute('aria-pressed', v === filter[key] ? 'true' : 'false');
      b.addEventListener('click', function () {
        filter[key] = v;
        row.querySelectorAll('.hk-chip').forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
        render();
      });
      row.appendChild(b);
    });
    fbox.appendChild(row);
  }

  var tabs = $('hk-tabs');
  function drawTabs() {
    tabs.textContent = '';
    groups.forEach(function (g) {
      var b = el('button', 'hk-tab'); b.type = 'button'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', g.id === filter.group ? 'true' : 'false');
      b.appendChild(el('span', 'hk-tab__label', g.label)); if (g.sub) b.appendChild(el('span', 'hk-tab__sub', g.sub)); if (g.price) b.appendChild(el('span', 'hk-tab__price', g.price));
      b.addEventListener('click', function () { filter.group = g.id; filter.kimono = 'すべて'; filter.color = 'すべて'; drawTabs(); drawFilters(); render(); });
      tabs.appendChild(b);
    });
    var g = groups.filter(function (x) { return x.id === filter.group; })[0];
    $('hk-group-price').textContent = g && g.price ? g.label + 'の袴レンタル　' + g.price + (H.kitsukeNote ? '\n※' + H.kitsukeNote : '') : '';
  }
  function inGroup(x) { return !groups.length || x.group === filter.group; }
  function drawFilters() {
    fbox.textContent = '';
    var mine = items.filter(inGroup);
    var kc = (H.kimonoColors || []).filter(function (c) { return mine.some(function (x) { return x.kimono === c; }); });
    if (kc.length > 1) addRow('着物の色', 'kimono', kc);
    var hc = (H.colors || []).filter(function (c) { return mine.some(function (x) { return x.hakama === c; }); });
    if (hc.length > 1) addRow('袴の色', 'color', hc);
  }
  drawTabs(); drawFilters();

  var grid = $('hk-grid');
  function render() {
    grid.textContent = '';
    var shown = items.filter(function (x) {
      return inGroup(x) && (filter.color === 'すべて' || x.hakama === filter.color) && (filter.kimono === 'すべて' || x.kimono === filter.kimono);
    });
    if (!shown.length) {
      var none = el('li', 'hk-empty', items.some(inGroup) ? 'この条件の袴はありません。' : 'こちらの写真は準備中です。もうしばらくお待ちください。');
      grid.appendChild(none);
    }
    shown.forEach(function (x) {
      var li = el('li', 'hk-card');
      var b = el('button', 'hk-card__btn'); b.type = 'button';
      var fig = el('span', 'hk-card__photo');
      var img = el('img'); img.src = x.photos[0].src; img.alt = x.photos[0].alt || x.name; img.loading = 'lazy'; img.decoding = 'async';
      fig.appendChild(img);
      if (x.photos.length > 1) fig.appendChild(el('span', 'hk-card__more', x.photos.length + '枚'));
      b.appendChild(fig);
      b.appendChild(el('span', 'hk-card__no', 'No.' + x.id));
      b.appendChild(el('span', 'hk-card__name', x.name));
      b.addEventListener('click', function () { openDetail(x); });
      li.appendChild(b); grid.appendChild(li);
    });
    $('hk-count').textContent = shown.length ? shown.length + '点' : '';
  }
  render();

  var info = $('hk-info');
  if (info) {
    if (H.includes && H.includes.length) { info.appendChild(el('h3', 'hk-info__title', 'セットの中身')); var u = el('ul', 'hk-info__list'); H.includes.forEach(function (s) { u.appendChild(el('li', null, s)); }); info.appendChild(u); }
    if (H.rules && H.rules.length) { info.appendChild(el('h3', 'hk-info__title', 'レンタルについて')); var u2 = el('ul', 'hk-info__list'); H.rules.forEach(function (s) { u2.appendChild(el('li', null, s)); }); info.appendChild(u2); }
    if (H.planNote) {
      var p = el('p', 'note hk-info__plan', H.planNote + ' ');
      var a = el('a', 'text-link', '卒園・卒業フォトを見る'); a.href = 'menu.html?id=graduation'; p.appendChild(a);
      info.appendChild(p);
    }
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
    $('hk-d-no').textContent = 'No.' + x.id;
    $('hk-d-name').textContent = x.name;
    $('hk-d-price').textContent = priceOf(x) + (H.kitsukeNote ? '\n' + H.kitsukeNote : '');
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
    t.appendChild(el('p', 'hk-picked__label', '選んだ袴'));
    t.appendChild(el('p', 'hk-picked__name', 'No.' + x.id + '　' + x.name));
    t.appendChild(el('p', 'hk-picked__price', priceOf(x)));
    var ch = el('button', 'text-link hk-picked__change', 'ほかの袴を選ぶ'); ch.type = 'button';
    ch.addEventListener('click', function () { $('hk-grid').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    t.appendChild(ch); box.appendChild(t);
    apply.hidden = false;
    var cta = $('hk-cta'); if (cta) { cta.href = '#hk-apply'; cta.querySelector('.reserve-cta__ja').textContent = '申し込みへ'; }
    apply.scrollIntoView({ behavior: 'smooth', block: 'start' });
    checkDate(); updateBoots();
  }

  var szSel = $('hk-boots-size');
  var o0 = el('option', null, 'サイズを選んでください'); o0.value = ''; szSel.appendChild(o0);
  (H.bootSizes || []).forEach(function (z) { var o = el('option', null, z + 'cm'); o.value = z + 'cm'; szSel.appendChild(o); });
  function bootFor(x) { return (H.boots || []).filter(function (b) { return !b.groups || b.groups.indexOf(x.group) >= 0; })[0] || null; }
  function bootChosen() { return !$('hk-boots-field').hidden && $('hk-boots').checked ? bootFor(picked) : null; }
  function updateBoots() {
    var b = picked && bootFor(picked);
    $('hk-boots-field').hidden = !b;
    if (!b) { $('hk-boots').checked = false; }
    else $('hk-boots-label').textContent = b.name + 'を借りる' + (b.price ? '　' + yen(b.price) : '');
    $('hk-boots-size-wrap').hidden = !(b && $('hk-boots').checked);
    showTotal();
  }
  $('hk-boots').addEventListener('change', updateBoots);

  function yen(n) { return n.toLocaleString('ja-JP') + '円'; }
  var optBox = $('hk-opts');
  (H.options || []).forEach(function (o) {
    var lb = el('label', 'qty__check'); var cb = el('input'); cb.type = 'checkbox'; cb.value = o.id; cb.name = 'hk-opt';
    lb.appendChild(cb); lb.appendChild(el('span', null, o.name + '　' + yen(o.price)));
    cb.addEventListener('change', showTotal); optBox.appendChild(lb);
  });
  if (!(H.options || []).length) $('hk-options').hidden = true;
  function chosenOpts() { return (H.options || []).filter(function (o) { var c = optBox.querySelector('input[value="' + o.id + '"]'); return c && c.checked; }); }
  function total() { var g = picked && groupOf(picked); if (!g || !g.yen) return 0; var bc = bootChosen(); return chosenOpts().reduce(function (s, o) { return s + o.price; }, g.yen) + (bc && bc.price ? bc.price : 0); }
  function showTotal() { var tt = total(); $('hk-total').textContent = tt ? '合計　' + yen(tt) + '（税込・お支払いは受け取りのときに店頭で）' : ''; }

  function err(id, msg) { var e = $(id); if (!e) return; e.textContent = msg || ''; e.hidden = !msg; }
  function checkDate() {
    var d = $('hk-date').value;
    if (picked && d && (picked.booked || []).indexOf(d) >= 0) { err('hk-date-err', 'この日は、この袴はすでにご予約が入っています。ほかの袴か、ほかの日をお選びください。'); return false; }
    err('hk-date-err', ''); return true;
  }
  $('hk-date').addEventListener('change', checkDate);

  function fmt(d) { if (!d) return ''; var p = d.split('-'); return p[0] + '年' + Number(p[1]) + '月' + Number(p[2]) + '日'; }
  var lineId = (SITE.contact && SITE.contact.current && SITE.contact.current.lineId) || '';
  var lineUrl = (SITE.contact && SITE.contact.current && SITE.contact.current.url) || '';

  $('hk-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true, first = null;
    function need(id, cond, msg) { if (!cond) { err(id + '-err', msg); ok = false; first = first || $(id); } else err(id + '-err', ''); }
    need('hk-date', !!$('hk-date').value, '卒業式・卒園式の日を選んでください。');
    if ($('hk-date').value && !checkDate()) { ok = false; first = first || $('hk-date'); }
    var h = Number($('hk-height').value);
    need('hk-height', h >= 80 && h <= 180, '身長を cm で入れてください（例：135）。');
    if (bootChosen()) need('hk-boots-size', !!$('hk-boots-size').value, '足のサイズを選んでください。');
    need('hk-name', !!$('hk-name').value.trim(), 'お名前を入れてください。');
    need('hk-tel', /^[0-9０-９\-－ ]{10,}$/.test($('hk-tel').value.trim()), '電話番号を入れてください。');
    if (!ok) { if (first) first.focus(); return; }

    var lines = [
      '【卒業袴レンタルの申し込み】',
      '袴：No.' + picked.id + '　' + picked.name + '（' + priceOf(picked) + '）',
      '卒業式・卒園式の日：' + fmt($('hk-date').value),
      'お子さまの身長：' + h + 'cm',
      '当日の着付け・ヘアセット：' + (chosenOpts().length ? chosenOpts().map(function (o) { return o.name + '（' + yen(o.price) + '）'; }).join('・') : 'なし')
    ];
    if ($('hk-pickup').value) lines.push('受け取りのご希望日：' + fmt($('hk-pickup').value));
    var bc = bootChosen(); if (!$('hk-boots-field').hidden) lines.push('ブーツ：' + (bc ? bc.name + '（足のサイズ ' + $('hk-boots-size').value + '・' + yen(bc.price) + '）' : '借りない'));
    var tt = total(); if (tt) lines.push('合計：' + yen(tt) + '（税込・お支払いは受け取りのときに店頭で）');
    lines.push('お名前：' + $('hk-name').value.trim(), '電話番号：' + $('hk-tel').value.trim());
    if ($('hk-memo').value.trim()) lines.push('ご質問・ご希望：' + $('hk-memo').value.trim());
    lines.push('', '※お支払いは受け取りのときに店頭で。スタジオからのお返事で確定となります。');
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
