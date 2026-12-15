(function () {
  'use strict';
  var CFG = window.PET_CONFIG || {};
  var MENU_ID = 'pet';
  var main = document.getElementById('main');
  if (!main) return;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function $(id) { return document.getElementById(id); }
  function safe(fn) {
    try { fn(); } catch (err) { if (window.console) console.error('[FROM2MAM PET PhotoStudio] 予約のページの一部を作れませんでした：', err); }
  }

  var lineId = (typeof CFG.lineId === 'string' && /^@[0-9a-z._-]+$/i.test(CFG.lineId.trim())) ? CFG.lineId.trim() : '';
  var lineFriendUrl = lineId ? 'https://line.me/R/ti/p/' + encodeURIComponent(lineId) : '';
  function lineMessageUrl(text) { return 'https://line.me/R/oaMessage/' + encodeURIComponent(lineId) + '/?' + encodeURIComponent(text); }
  window.PET_lineMessageUrl = lineMessageUrl;

  var finished = false;
  function unavailable(reason) {
    if (finished) return;
    finished = true;
    if (window.console) console.warn('[FROM2MAM PET PhotoStudio] 予約のページを表示できません：', reason);
    $('rv-loading').hidden = true;
    $('rv-main').hidden = true; $('rv-result').hidden = true;
    var a = $('rv-unavailable-line');
    if (lineFriendUrl) a.href = lineFriendUrl; else a.hidden = true;
    $('rv-unavailable').hidden = false;
  }

  function onData(st) {
    if (finished) return;
    if (!st || st.state !== 'ready' || !st.data) { unavailable((st && st.reason) || '読み込めませんでした'); return; }
    var ok = false;
    try { ok = reservePage(st.data); } catch (err) { if (window.console) console.error(err); ok = false; }
    if (!ok) { unavailable('ペットのプランを作れませんでした'); return; }
    finished = true;
  }
  var cur = window.PET_STUDIO;
  if (cur && cur.state !== 'loading') onData(cur);
  else {
    document.addEventListener('pet:studio-data', function (e) { onData(e.detail); });
    setTimeout(function () { if (!finished) unavailable('時間切れ'); }, 12000);
  }

  function reservePage(DATA) {
    var m = (DATA.menus || []).filter(function (x) { return x && x.id === MENU_ID && x.published !== false && x.name; })[0];
    if (!m || !(m.plans || []).length) return false;
    var booking = DATA.booking || {};
    var params = new URLSearchParams(location.search);

    var pricing = DATA.pricing || {};
    function priceOk(item) { return pricing.displayPrices === true && item && typeof item.price === 'number' && item.priceStatus === 'confirmed'; }
    function yen(n) { return n.toLocaleString('ja-JP') + '円'; }
    function priceText(item) { return priceOk(item) ? yen(item.price) + (pricing.taxIncluded === true ? '（税込）' : '') : '料金はお問い合わせください'; }
    function surchargeFor(mm) {
      var ws = (mm && Object.prototype.hasOwnProperty.call(mm, 'weekendSurcharge')) ? mm.weekendSurcharge : booking.weekendSurcharge;
      return (ws && typeof ws.price === 'number') ? ws : null;
    }
    var QTY_CAP = 99;
    function maxQtyOf(o) {
      if (!o || o.maxQty === undefined || o.maxQty === 1) return 1;
      if (typeof o.maxQty === 'number' && o.maxQty > 1) return Math.min(o.maxQty, QTY_CAP);
      return QTY_CAP;
    }

    document.querySelectorAll('[data-bind="booking-notice"]').forEach(function (n) { n.textContent = booking.notice || ''; });
    $('rv-menu').textContent = m.name.ja + '（' + m.name.en + '）';

    var order = Array.isArray(CFG.planOrder) ? CFG.planOrder : [];
    function rank(pl) { var k = order.indexOf(pl.id); return k === -1 ? order.length : k; }
    var plans = m.plans.map(function (pl, i) { return { pl: pl, i: i }; })
      .sort(function (a, b) { return (rank(a.pl) - rank(b.pl)) || (a.i - b.i); })
      .map(function (x) { return x.pl; });

    var state = { plan: plans.filter(function (p) { return p.id === params.get('plan'); })[0] || plans[0], qty: {} };

    var plansBox = $('rv-plans');
    plans.forEach(function (pl, i) {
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
          var set = function (n) {
            state.qty[key] = Math.max(0, Math.min(max, n));
            out.textContent = String(state.qty[key]);
            minus.disabled = state.qty[key] === 0; plus.disabled = state.qty[key] === max;
            render();
          };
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
    function parseDate(v) {
      var mt = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
      if (!mt) return null;
      var d = new Date(+mt[1], +mt[2] - 1, +mt[3]);
      return (d.getFullYear() === +mt[1] && d.getMonth() === +mt[2] - 1 && d.getDate() === +mt[3]) ? d : null;
    }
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
    function refreshSlots(r) {

      var d = parseDate(r.date.value), keep = r.time.value, sel = r.time;
      var open = slots.filter(function (sl) { return !d || !(slotBusy(d, sl) || slotPast(d, sl)); });
      sel.textContent = '';
      var o0 = el('option', null, open.length ? '選んでください' : 'この日は空いている時間がありません'); o0.value = ''; sel.appendChild(o0);
      open.forEach(function (sl) { var o = el('option', null, sl); o.value = sl; sel.appendChild(o); });
      sel.value = open.indexOf(keep) !== -1 ? keep : '';
    }

    function loadAvailFile() {
      if (gcal.on) return;
      var s = document.createElement('script');
      s.src = (typeof CFG.studioBaseUrl === 'string' ? CFG.studioBaseUrl.trim() : '') + 'data/availability.js?t=' + Math.floor(Date.now() / 3600000);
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
        .catch(function (err) { gcal.failed = true; if (window.console) console.warn('[FROM2MAM PET PhotoStudio] 空き状況を読み込めませんでした：', err); drawCal(); });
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
        var timed = slots.filter(function (sl) { return slotRange(d, sl); });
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
      var out = [{ name: state.plan.name, item: state.plan, qty: 1 }];
      options.forEach(function (o) { if (state.qty['o:' + o.id]) out.push({ name: o.name, item: o, qty: state.qty['o:' + o.id], kind: 'option' }); });
      products.forEach(function (o) { if (state.qty['p:' + o.id]) out.push({ name: o.name, item: o, qty: state.qty['p:' + o.id], kind: 'product' }); });
      return out;
    }
    function total(ls) {
      var sum = 0;
      for (var i = 0; i < ls.length; i++) { if (!priceOk(ls[i].item)) return null; sum += ls[i].item.price * ls[i].qty; }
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
        row.appendChild(el('dd', null, priceOk(l.item) ? yen(l.item.price * l.qty) : 'お問い合わせ'));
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
      if (state.plan.duration) box.appendChild(el('p', 'note', '撮影時間：' + state.plan.duration));
      if (state.plan.note) box.appendChild(el('p', 'note', '※ ' + state.plan.note));
      var inc = booking.included;
      if (inc && inc.length) box.appendChild(el('p', 'note', '含まれるもの：' + inc.join('、')));
      $('rv-total-bar').textContent = info.text;
      $('rv-live').textContent = '合計 ' + info.text;
    }

    var form = $('reserve-form'), errorsBox = $('rv-errors'), nameInput = $('rv-name'), nameErr = $('rv-name-err');
    var telInput = $('rv-tel'), telErr = $('rv-tel-err');
    var isPet = Array.isArray(booking.petMenus) && booking.petMenus.indexOf(m.id) !== -1;
    var nameLabel = 'お名前';
    $('rv-name-label').textContent = nameLabel;
    var pet = { box: $('rv-pet'), kind: $('rv-pet-kind'), kindErr: $('rv-pet-kind-err'), color: $('rv-pet-color'), colorErr: $('rv-pet-color-err'),
      birth: $('rv-pet-birth'), birthErr: $('rv-pet-birth-err'), unknown: $('rv-pet-birth-unknown'), birthReq: $('rv-pet-birth-req'), name: $('rv-pet-name') };
    function showGroup(box, on, fields) {
      box.hidden = !on;
      fields.forEach(function (f) { f.disabled = !on; f.required = on && !f.hasAttribute('data-optional'); });
    }
    pet.name.setAttribute('data-optional', ''); pet.unknown.setAttribute('data-optional', '');
    showGroup(pet.box, isPet, [pet.kind, pet.color, pet.birth, pet.unknown, pet.name]);
    pet.birth.max = iso(today);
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
    function jpDate(v) { var d = parseDate(v); return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日（' + '日月火水木金土'[d.getDay()] + '）'; }
    function plainDate(v) { var d = parseDate(v); return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日'; }
    function validate() {
      var errs = [], seen = {};
      function check(node, field, msg, focusTo) { setErr(node, field, msg); if (msg) errs.push({ msg: msg, field: focusTo || field }); }
      check(nameErr, nameInput, nameInput.value.trim() ? '' : nameLabel + 'を入力してください。');
      var tel = normTel(telInput.value), digits = tel.replace(/-/g, '').length;
      check(telErr, telInput, !tel ? '連絡先（電話番号）を入力してください。'
        : !/^[0-9-]+$/.test(tel) ? '電話番号は、ハイフンなしの数字で入力してください（例：09000000000）。'
        : (digits < 10 || digits > 11) ? '電話番号の数字が' + digits + 'けたです。10〜11けたで入力してください。' : '');
      if (isPet) {
        check(pet.kindErr, pet.kind, pet.kind.value.trim() ? '' : 'ペットの種類（犬種・猫種など）を入力してください。');
        check(pet.colorErr, pet.color, pet.color.value.trim() ? '' : 'ペットの毛の色を入力してください。');
        check(pet.birthErr, pet.birth, pet.unknown.checked ? '' : birthMsg(pet.birth.value, 'ペットの生年月日').replace('を選んでください。', 'を選んでください（わからないときは「わからない」にチェック）。'));
      }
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
    function message() {
      var ls = lines(), sum = total(ls), t = [];
      function item(l) { return l.name + (l.qty > 1 ? ' × ' + l.qty : '') + (priceOk(l.item) ? '　' + yen(l.item.price * l.qty) : ''); }
      t.push('【FROM2MAM PET PhotoStudio ご予約申し込み】');
      t.push('');
      t.push('■ メニュー：' + m.name.ja);
      t.push('■ プラン：' + item(ls[0]));
      if (state.plan.duration) t.push('　撮影時間：' + state.plan.duration);
      if (state.plan.note) t.push('　※ ' + state.plan.note);
      t.push('');
      t.push('■ ご希望の撮影日時');
      dateRows.forEach(function (r) {
        t.push('　第' + r.n + '希望：' + jpDate(r.date.value) + ' ' + r.time.value + (/^\d{1,2}:\d{2}$/.test(r.time.value) ? '〜' : '') + (surcharge && isWeekend(parseDate(r.date.value)) ? '（土日祝）' : ''));
      });
      t.push('');
      t.push('■ ' + nameLabel + '：' + nameInput.value.trim());
      t.push('■ 電話番号：' + normTel(telInput.value).replace(/-/g, ''));
      if (isPet) {
        t.push('');
        t.push('■ ペットについて');
        if (pet.name.value.trim()) t.push('　お名前：' + pet.name.value.trim());
        t.push('　種類：' + pet.kind.value.trim());
        t.push('　毛の色：' + pet.color.value.trim());
        t.push('　生年月日：' + (pet.unknown.checked ? 'わからない' : plainDate(pet.birth.value)));
      }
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

    drawCal(); calBox.hidden = false;
    dateRows.forEach(function (r) { r.date.addEventListener('change', function () { refreshSlots(r); drawCal(); render(); }); });
    render();
    $('rv-loading').hidden = true;
    $('rv-main').hidden = false;
    loadGcal();
    loadAvailFile();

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

    var status = $('rv-copy-status'), openBtn = $('rv-copy-open');
    if (!lineId) {
      openBtn.hidden = true;
      $('rv-result-lead').textContent = 'まだ送信されていません。下のボタンで内容をコピーして、FROM2MAM PET PhotoStudio の LINE のトークに貼り付けて送ってください。';
    }
    var AFTER = 'LINE が開いたら、内容を確かめて送信ボタンを押してください。開かないときは、コピーした内容を FROM2MAM PET PhotoStudio の LINE のトークに貼り付けてください。';
    function copy(opening) {
      var ta = $('rv-message');
      var okText = opening ? '申し込み内容をコピーしました。' + AFTER : '申し込み内容をコピーしました。FROM2MAM PET PhotoStudio の LINE のトークに貼り付けて送ってください。';
      function ok() { status.textContent = okText; }
      function manual() { ta.focus(); ta.select(); status.textContent = '自動でコピーできませんでした。上の内容を長押し（または選択）してコピーしてください。' + (opening ? '　' + AFTER : ''); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(ok, function () {
        try { ta.focus(); ta.select(); if (document.execCommand('copy')) ok(); else manual(); } catch (err) { manual(); }
      });
      else { try { ta.focus(); ta.select(); if (document.execCommand('copy')) ok(); else manual(); } catch (err) { manual(); } }
    }
    $('rv-copy').addEventListener('click', function () { copy(false); });
    openBtn.addEventListener('click', function () {
      if (!lineId) return;
      copy(true);
      window.open(lineMessageUrl($('rv-message').value), '_blank', 'noopener');
    });
    form.addEventListener('input', invalidate);
    form.addEventListener('change', invalidate);

    var cancel = $('rv-cancel');
    (booking.cancelPolicy || []).forEach(function (t) { cancel.appendChild(el('li', null, t)); });
    return true;
  }
})();
