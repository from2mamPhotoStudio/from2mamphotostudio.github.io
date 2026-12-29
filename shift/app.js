(function () {
  'use strict';
  var POLL_MS = 30000;
  var ALL = '';
  var API = window.SHIFT_API_URL || '';
  var DEMO = new URLSearchParams(location.search).has('demo');
  var $ = function (id) { return document.getElementById(id); };
  var WEEK = '日月火水木金土';

  // 端末に保存できない設定（プライベートモードなど）でも動くようにする
  var store = {
    get: function (k) { try { return localStorage.getItem('shift.' + k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('shift.' + k, v); } catch (e) { /* 保存なしで続ける */ } },
    del: function (k) { try { localStorage.removeItem('shift.' + k); } catch (e) { /* 同上 */ } }
  };

  // 合言葉は # の後ろに残す。ホーム画面に追加したときも入力し直さずに開ける
  var code = decodeHash() || store.get('code') || '';
  var me = null; // 最初は自分（リンクの持ち主）を表示する
  var raw = null, data = null, month = null, selected = null, shownToday = null;
  var busy = false, toastTimer;

  function decodeHash() {
    try { return decodeURIComponent(location.hash.slice(1)).trim(); } catch (e) { return ''; }
  }
  function tokyo(options) { return new Date().toLocaleString('sv-SE', Object.assign({ timeZone: 'Asia/Tokyo' }, options)); }
  function today() { return tokyo().slice(0, 10); }
  function clock() { return tokyo().slice(11, 16); }
  function addMonths(ym, n) {
    return new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7);
  }
  function weekday(d) { return new Date(d + 'T00:00:00Z').getUTCDay(); }
  function dateLabel(d) { return +d.slice(5, 7) + '月' + +d.slice(8) + '日（' + WEEK[weekday(d)] + '）'; }
  function endLabel(x) { return x.e && x.e <= x.s ? '翌' + x.e : x.e; }
  function timeLabel(x) { return x.g ? 'NG' : x.s ? x.s + '〜' + endLabel(x) : '時間未定'; }
  function el(tag, className, text) {
    var n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---- 読み込み ---- */

  function request() {
    if (DEMO) return Promise.resolve(JSON.stringify(demoData()));
    var abort = new AbortController();
    var timer = setTimeout(function () { abort.abort(); }, 20000);
    // text/plain にすると Apps Script が受け取れる（事前確認の通信が起きない）
    return fetch(API, {
      method: 'POST', body: JSON.stringify({ code: code }),
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: abort.signal
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).finally(function () { clearTimeout(timer); });
  }

  function load() {
    if (busy || (!code && !DEMO)) return;
    busy = true;
    if (!data) setStatus('読み込み中…');
    request().then(function (text) {
      var next = JSON.parse(text);
      if (next.error === 'passcode') return signOut();
      if (next.error || !next.shifts) throw new Error(next.error || 'format');
      store.set('code', code);
      if (!DEMO && decodeHash() !== code) history.replaceState(null, '', '#' + encodeURIComponent(code));
      var changed = raw !== null && JSON.stringify(data.shifts) !== JSON.stringify(next.shifts);
      if (text !== raw) {
        raw = text;
        if (!DEMO) store.set('data', text);
        show(next);
      } else if (shownToday !== today()) {
        render();
      }
      if (changed) toast('シフトが更新されました');
      setStatus(DEMO ? '見本（架空のデータ）' : clock() + ' 時点');
    }).catch(function () {
      setStatus(data ? '更新できません（前回の内容を表示中）' : '読み込めません。電波を確認してください', true);
    }).finally(function () { busy = false; });
  }

  function signOut() {
    var hadCode = code;
    code = ''; raw = data = me = null;
    store.del('code'); store.del('data');
    history.replaceState(null, '', location.pathname + location.search);
    $('app').hidden = true;
    $('login').hidden = false;
    $('code').value = '';
    $('login-error').textContent = hadCode ? 'リンクが正しくないか、使えなくなっています。社長に確認してください。' : '';
    setStatus('');
  }

  function setStatus(text, bad) {
    $('status').textContent = text;
    $('status').className = bad ? 'bad' : '';
  }
  function toast(text) {
    $('toast').textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { $('toast').textContent = ''; }, 5000);
  }

  /* ---- 表示 ---- */

  function show(next) {
    data = next;
    // 共通リンク（me が空）のときは、前に押した名前を覚えておく
    if (me === null) me = next.me || store.get('who') || ALL;
    // 選ぶ欄を出さない決まりの人（Apps Script が pick: false を返す）は、いつも本人の表示にする
    if (next.pick === false) me = next.me;
    $('login').hidden = true;
    $('app').hidden = false;
    render();
  }

  function render() {
    var now = today();
    // 日付が変わったら、今日を選んだままの人は新しい今日へ進める
    if (!selected || selected === shownToday) { selected = now; month = now.slice(0, 7); }
    shownToday = now;
    renderWho(); renderNext(now); renderGrid(now); renderDay();
  }

  function renderWho() {
    $('who').parentNode.style.display = data.pick === false ? 'none' : '';
    // 1人ずつのリンクは、選ぶ欄の代わりに本人の名前を出す（名前は窓口が返す。ページには書かない）
    var owner = data.pick === false && data.me ? data.me + 'さんのシフト' : '';
    $('owner').textContent = owner;
    $('owner').hidden = !owner;
    var names = data.shifts.map(function (x) { return x.n; }).filter(function (n, i, a) { return n && a.indexOf(n) === i; });
    if (me && names.indexOf(me) < 0) names.push(me);
    names.sort(function (a, b) { return a.localeCompare(b, 'ja'); });
    var options = [new Option('みんな', ALL)].concat(names.map(function (n) { return new Option(n, n); }));
    $('who').replaceChildren.apply($('who'), options);
    $('who').value = me;
  }

  function staffNames() {
    return data.shifts.map(function (x) { return x.n; })
      .filter(function (n, i, a) { return n && a.indexOf(n) === i; })
      .sort(function (a, b) { return a.localeCompare(b, 'ja'); });
  }

  function choose(name) {
    me = name;
    if (!data.me) { if (name) store.set('who', name); else store.del('who'); }
    render();
  }

  function renderNext(now) {
    var box = $('next');
    // 共通リンクで名前をまだ選んでいないときは、名前のボタンを出す
    if (!me && !data.me) {
      box.hidden = false;
      box.className = 'pick';
      var buttons = el('div', 'names');
      staffNames().forEach(function (n) {
        var b = el('button', '', n);
        b.type = 'button';
        b.addEventListener('click', function () { choose(n); });
        buttons.append(b);
      });
      box.replaceChildren(el('p', '', '自分の名前を押すと、自分のシフトだけになります'), buttons);
      return;
    }
    box.className = '';
    box.hidden = !me;
    if (!me) return;
    var t = clock();
    var x = data.shifts.find(function (x) {
      return x.n === me && !x.g && (x.d > now || (x.d === now && (!x.s || x.e <= x.s || x.e > t)));
    });
    box.replaceChildren(el('p', '', x && x.d === now ? '今日の出勤' : '次の出勤'),
      el('strong', '', x ? dateLabel(x.d) + ' ' + timeLabel(x) : 'まだ入っていません'));
    if (x && x.t) box.append(el('p', '', x.t));
    if (x && x.m) box.append(el('p', 'memo', x.m));
  }

  function marks(list) {
    if (me) {
      return list.filter(function (x) { return x.n === me; }).map(function (x) {
        if (x.g) return el('span', 'mark ng', 'NG');
        var m = el('span', 'mark work', x.s || '出勤');
        if (x.s) m.append(el('br'), endLabel(x));
        return m;
      });
    }
    var working = list.filter(function (x) { return x.n && !x.g; }).map(function (x) { return x.n; });
    var count = new Set(working).size;
    var out = count ? [el('span', 'mark work', count + '人')] : [];
    if (list.some(function (x) { return x.g; })) out.push(el('span', 'mark ng', 'NG'));
    return out;
  }

  function renderGrid(now) {
    $('month').textContent = +month.slice(0, 4) + '年' + +month.slice(5) + '月';
    $('prev').disabled = month <= data.from.slice(0, 7);
    $('following').disabled = addMonths(month, 1) >= data.to.slice(0, 7);
    var first = month + '-01', cells = [], i;
    for (i = 0; i < weekday(first); i++) cells.push(el('span'));
    var last = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)).getUTCDate();
    for (i = 1; i <= last; i++) {
      var d = month + '-' + String(i).padStart(2, '0'), w = weekday(d);
      var list = on(d);
      var c = el('button', 'cell' + (w === 0 ? ' sun' : w === 6 ? ' sat' : '') + (d === now ? ' today' : ''));
      c.type = 'button';
      c.dataset.d = d;
      c.setAttribute('aria-pressed', d === selected);
      c.append(el('span', 'num', i));
      c.append.apply(c, marks(list));
      if (list.some(function (x) { return !x.n; })) c.append(el('span', 'mark off', '担当未定'));
      cells.push(c);
    }
    while (cells.length % 7) cells.push(el('span'));
    $('grid').replaceChildren.apply($('grid'), cells);
  }

  function on(d) { return data.shifts.filter(function (x) { return x.d === d; }); }

  function renderDay() {
    var list = on(selected);
    var box = $('day');
    box.replaceChildren(el('h3', '', dateLabel(selected)));
    if (!list.length) { box.append(el('p', 'empty', 'シフトは入っていません')); return; }
    var ul = el('ul');
    list.forEach(function (x) {
      var li = el('li', (x.n && x.n === me ? 'me' : '') + (x.g ? ' ng' : ''));
      var name = el('span', 'name', x.n || '担当未定');
      if (x.t && !x.g) name.append(el('small', '', x.t));
      if (x.m) name.append(el('small', 'memo', x.m));
      li.append(name);
      li.append(el('span', 'time', timeLabel(x)));
      ul.append(li);
    });
    box.append(ul);
    // 終わったペット撮影会の売上と当日件数（見てよい人のリンクにだけ届く）。同じ撮影（同じ数）は1回だけ、いちばん短い撮影名で出す
    var groups = {}, order = [];
    list.forEach(function (x) {
      if (x.g || (typeof x.y !== 'number' && typeof x.c !== 'number')) return;
      var key = x.y + '|' + x.c, t = x.t || '';
      if (!groups[key]) { groups[key] = { x: x, t: t }; order.push(key); }
      else if (t.length < groups[key].t.length) groups[key].t = t;
    });
    order.forEach(function (key) {
      var g = groups[key], parts = [];
      if (typeof g.x.y === 'number') parts.push('売上¥' + g.x.y.toLocaleString('ja-JP'));
      if (typeof g.x.c === 'number') parts.push('当日' + g.x.c + '件');
      box.append(el('p', 'sales', (g.t ? g.t + '：' : '') + parts.join('・')));
    });
  }

  /* ---- 操作 ---- */

  $('who').addEventListener('change', function () { choose(this.value); });
  $('grid').addEventListener('click', function (e) {
    var c = e.target.closest('.cell');
    if (!c) return;
    selected = c.dataset.d;
    $('grid').querySelectorAll('.cell').forEach(function (n) { n.setAttribute('aria-pressed', n === c); });
    renderDay();
  });
  function move(n) {
    month = addMonths(month, n);
    selected = month === today().slice(0, 7) ? today() : month + '-01';
    renderGrid(today()); renderDay();
  }
  $('prev').addEventListener('click', function () { move(-1); });
  $('following').addEventListener('click', function () { move(1); });
  $('login').addEventListener('submit', function (e) {
    e.preventDefault();
    code = $('code').value.trim();
    $('login-error').textContent = '';
    load();
  });
  // 開いているページで新しい合言葉のリンクを踏んだとき
  window.addEventListener('hashchange', function () {
    var h = decodeHash();
    if (h && h !== code) { code = h; raw = data = me = null; $('app').hidden = true; load(); }
  });

  /* ---- 見本（?demo を付けたとき。名前はすべて架空） ---- */

  function demoData() {
    var base = today().slice(0, 7), shifts = [];
    var from = addMonths(base, -1) + '-01', to = addMonths(base, 4) + '-01';
    for (var t = Date.parse(from); t < Date.parse(to); t += 86400000) {
      var d = new Date(t).toISOString().slice(0, 10), w = weekday(d);
      if (w === 2 || w === 4) {
        ['田中', '佐藤', '鈴木'].forEach(function (n) { shifts.push({ d: d, n: n, s: '08:30', e: '14:30', t: 'さくら幼稚園（見本）', m: 'さくら幼稚園\n8:00〜15:00(30人)\n①田中②佐藤③鈴木' }); });
      }
      if (w === 5) shifts.push({ d: d, n: '佐藤', s: '08:00', e: '12:30', t: 'ひまわり保育園（見本）' });
      if (w === 6) shifts.push({ d: d, n: '田中', s: '09:00', e: '15:00', t: 'ひまわり保育園（見本）' });
      if (w === 3 && !new URLSearchParams(location.search).has('shared')) shifts.push({ d: d, n: '田中', s: '', e: '', t: 'NG', g: 1 });
    }
    // ?demo&shared で共通リンクの見え方
    return { from: from, to: to, me: new URLSearchParams(location.search).has('shared') ? '' : '田中', shifts: shifts };
  }

  /* ---- 開始 ---- */

  if (!API && !DEMO) {
    $('message').textContent = 'ただいま準備中です。';
    $('message').hidden = false;
    return;
  }
  if (!code && !DEMO) signOut();
  else {
    // 前回の内容をすぐ出してから、最新を取りに行く
    var saved = DEMO || code !== store.get('code') ? null : store.get('data');
    if (saved) {
      try { var parsed = JSON.parse(saved); show(parsed); raw = saved; } catch (e) { data = null; store.del('data'); }
    }
    load();
  }
  setInterval(function () { if (!document.hidden) load(); }, POLL_MS);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
  window.addEventListener('online', load);
})();
