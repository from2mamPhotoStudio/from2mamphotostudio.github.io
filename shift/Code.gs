/**
 * シフト確認ページの読み取り窓口（Google Apps Script に貼り付けて使う）
 * Notion「シフト」の確定分とNG日を読み、リンクの持ち主に見せてよい種類だけを返す。Notion への書き込みはしない。
 * NG日は、本人と「すべて」の人のリンクにだけ出す。メモ（「メモ」の欄）は、シフトと同じ見える範囲で出す。
 * 「ほか」が "同じ撮影" の人は、ほかの人の分は、本人が入る日の同じ撮影（同じ日・同じ撮影区分・同じ撮影種類）だけを出す。
 * 見せる期間は先月〜3か月先の月末。{"本人":…,"ほか":…,"まで":"2027-12"} のように「まで」（年-月）を書いた人だけ、その月の終わりまで見せる。
 * 終わったペット撮影会（撮影区分「フォトレコペット」）の「ペット売上」「ペット当日件数」は、スクリプト プロパティ SALES に名前がある人のリンクにだけ出す。
 * 手順は README.md。Notion の鍵・合言葉・スタッフの名前は、このファイルには書かない
 * （スクリプト プロパティの NOTION_TOKEN・RULES・CODES に入る）。
 */
var DATA_SOURCE_ID = 'e7b6101f-7549-4427-a4e6-9ed3e1f805d7'; // シフト
var PAGE_URL = 'https://from2mamphotostudio.github.io/shift/';
var TZ = 'Asia/Tokyo';
var CACHE_SECONDS = 20;
var EVERYTHING = 'すべて';
var NOTHING = 'なし';
var SAME = '同じ撮影';
var PET = 'フォトレコペット';

/** スタッフ1人ずつのリンクを表示する。最初と、スタッフや RULES を変えたときに実行（前からある人のリンクは変わらない） */
function makeLinks() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('NOTION_TOKEN')) {
    throw new Error('先に「プロジェクトの設定」→「スクリプト プロパティ」へ NOTION_TOKEN を入れてください');
  }
  var rules = rules_(), all = readShifts_(new Date()).shifts;
  var names = notion_('get', '').properties['スタッフ'].select.options.map(function (o) { return o.name; });
  Object.keys(rules).forEach(function (n) {
    if (n !== '*' && names.indexOf(n) < 0) throw new Error('RULES の「' + n + '」が Notion のスタッフにいません');
  });
  var old = JSON.parse(props.getProperty('CODES') || '{}'), codes = {}, lines = [], warnings = [];
  names.forEach(function (n) {
    var rule = ruleFor_(rules, n);
    if (rule === NOTHING) return;
    codes[n] = old[n] || Utilities.getUuid().replace(/-/g, '').slice(0, 16);
    lines.push(n + '（' + label_(rule) + '）\n' + PAGE_URL + '#' + codes[n]);
    var hidden = all.filter(function (x) { return x.n === n && !x.g && !allowed_(rule, x, n); });
    if (hidden.length) {
      warnings.push(n + ': ' + hidden.map(function (x) { return x.d + ' ' + (x.k || '撮影区分なし'); }).join('、'));
    }
  });
  // 共通リンク：RULES の「*」の人みんなで使う。名前を押すと自分の分だけになる
  var shared = ruleFor_(rules, '*');
  if (shared !== NOTHING) {
    codes['*'] = old['*'] || Utilities.getUuid().replace(/-/g, '').slice(0, 16);
    lines.push('共通リンク（「*」の人みんな：' + label_(shared) + '。名前を押して自分の分を見る）\n' + PAGE_URL + '#' + codes['*']);
  }
  props.setProperty('CODES', JSON.stringify(codes));
  console.log('スタッフ用リンク（本人だけに送る）\n\n' + lines.join('\n\n'));
  if (warnings.length) console.warn('注意：担当なのに、本人のページに出ないシフトがあります\n' + warnings.join('\n'));
}

/** RULES の例: {"山田":"すべて","川口":["フォトレコペット"],"*":["幼稚園着物撮影会"]}  「*」は書いていない人全員
 *  本人の分とほかの人の分を分けるとき: {"山田":{"本人":"すべて","ほか":["フォトレコペット"]}}
 *  本人が入る撮影の、ほかの担当だけを見せるとき: {"川口":{"本人":["フォトレコペット"],"ほか":"同じ撮影"}}
 *  ページの「表示する人」の選ぶ欄は、"すべて" の人と共通リンクだけに出す（スタッフ1人ずつのリンクには出さない） */
function rules_() {
  var text = PropertiesService.getScriptProperties().getProperty('RULES');
  if (!text) throw new Error('スクリプト プロパティに RULES を入れてください');
  var rules = JSON.parse(text);
  Object.keys(rules).forEach(function (n) {
    var r = rules[n];
    var parts = (r && typeof r === 'object' && !Array.isArray(r)) ? [r['本人'], r['ほか']] : [r];
    parts.forEach(function (x, i) {
      if (!Array.isArray(x) && x !== EVERYTHING && x !== NOTHING && !(x === SAME && i === 1)) {
        throw new Error('RULES の「' + n + '」は "すべて"・"なし"・["撮影区分", …]・{"本人":…,"ほか":…} のどれかにしてください（「ほか」だけ "同じ撮影" も使えます）');
      }
    });
    if (r && r['まで'] !== undefined && !/^\d{4}-(0[1-9]|1[0-2])$/.test(r['まで'])) {
      throw new Error('RULES の「' + n + '」の「まで」は "2027-12" のような年-月にしてください');
    }
  });
  return rules;
}

function ruleFor_(rules, name) {
  return rules.hasOwnProperty(name) ? rules[name] : rules['*'] || NOTHING;
}

function allowed_(rule, shift, me, mine) {
  // NG日は本人と「すべて」の人だけ（ほかの人のリンクと共通リンクには出さない）
  if (shift.g) return shift.n === me || rule === EVERYTHING;
  if (rule && typeof rule === 'object' && !Array.isArray(rule)) {
    rule = shift.n === me ? rule['本人'] : rule['ほか'];
    if (rule === SAME) return !!(mine && mine[same_(shift)]);
  }
  return rule === EVERYTHING || (rule !== NOTHING && rule.indexOf(shift.k) >= 0);
}

/** 同じ撮影の目印：日付・撮影区分・撮影種類（後ろの「（午前）」などは外す） */
function same_(shift) {
  return shift.d + '|' + shift.k + '|' + shift.t.replace(/[（(][^（()）]*[)）]\s*$/, '').trim();
}

/** 本人が入る撮影の目印の一覧（「ほか」が "同じ撮影" のときに使う） */
function mine_(rule, shifts, me) {
  var mine = {};
  shifts.forEach(function (x) { if (x.n === me && !x.g && allowed_(rule, x, me)) mine[same_(x)] = true; });
  return mine;
}

/** 「まで」がある人の見せる期間の終わり（その次の月の1日）。ない人は空 */
function until_(rule) {
  var m = rule && typeof rule === 'object' && !Array.isArray(rule) && rule['まで'];
  return m ? monthStart_(+m.slice(0, 4), +m.slice(5, 7) + 1) : '';
}

function label_(rule) {
  if (rule && typeof rule === 'object' && !Array.isArray(rule)) {
    return '本人：' + [].concat(rule['本人']).join('・') + '／ほか：' + [].concat(rule['ほか']).join('・') +
      (rule['まで'] ? '／' + rule['まで'] + 'まで' : '');
  }
  return [].concat(rule).join('・');
}

function doPost(e) {
  var codes = JSON.parse(PropertiesService.getScriptProperties().getProperty('CODES') || '{}');
  var given = null;
  try { given = JSON.parse(e.postData.contents).code; } catch (err) { /* 下で拒否する */ }
  var name = given && Object.keys(codes).filter(function (n) { return codes[n] === given; })[0];
  try {
    var rules = rules_();
    var rule = name ? ruleFor_(rules, name) : NOTHING;
    if (rule === NOTHING) {
      Utilities.sleep(1000);
      return json_('{"error":"passcode"}');
    }
    var cache = CacheService.getScriptCache();
    var body = cache.get('shifts');
    if (!body) {
      var far = Object.keys(rules).map(function (n) { return until_(rules[n]); }).sort().pop() || '';
      body = JSON.stringify(readShifts_(new Date(), far));
      try { cache.put('shifts', body, CACHE_SECONDS); } catch (err) { /* 大きすぎるときは毎回読む */ }
    }
    var all = JSON.parse(body);
    var to = defaultTo_(new Date()), until = until_(rule);
    if (until > to) to = until;
    var mine = mine_(rule, all.shifts, name);
    var sales = name !== '*' && JSON.parse(PropertiesService.getScriptProperties().getProperty('SALES') || '[]').indexOf(name) >= 0;
    var out = {
      from: all.from, to: to, me: name === '*' ? '' : name,
      shifts: all.shifts.filter(function (x) { return x.d < to && allowed_(rule, x, name, mine); })
        .map(function (x) {
          var o = { d: x.d, n: x.n, s: x.s, e: x.e, t: x.t };
          if (x.m) o.m = x.m;
          if (x.g) o.g = 1;
          if (sales && x.k === PET && !x.g) {
            if (x.y !== null && x.y !== undefined) o.y = x.y;
            if (x.c !== null && x.c !== undefined) o.c = x.c;
          }
          return o;
        })
    };
    // スタッフ1人ずつのリンクは、ページの「表示する人」の選ぶ欄を出さない（"すべて" の人と共通リンクは出す）
    if (name !== '*' && rule !== EVERYTHING) out.pick = false;
    return json_(JSON.stringify(out));
  } catch (err) {
    console.error(err);
    return json_('{"error":"notion"}');
  }
}

function json_(text) {
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.JSON);
}

/** ふつうの見せる期間の終わり：3か月先の月末の次の日 */
function defaultTo_(now) {
  var ym = Utilities.formatDate(now, TZ, 'yyyy-MM').split('-');
  return monthStart_(+ym[0], +ym[1] + 4);
}

/** 先月から3か月先まで（until がもっと先ならそこまで）の、社長が決めた確定シフトとNG日を読む（交通費は取り出さない） */
function readShifts_(now, until) {
  var ym = Utilities.formatDate(now, TZ, 'yyyy-MM').split('-');
  var from = monthStart_(+ym[0], +ym[1] - 1);
  var to = defaultTo_(now);
  if (until && until > to) to = until;
  var date = '日付';
  var query = {
    page_size: 100,
    filter: { and: [
      { property: date, date: { on_or_after: from } },
      { property: date, date: { before: to } },
      { or: [
        { property: '区分', select: { equals: '確定シフト' } },
        { property: '区分', select: { equals: 'NG日' } }
      ] },
      { property: '社長確認', checkbox: { equals: true } }
    ] }
  };
  var shifts = [], res;
  do {
    res = notion_('post', '/query', query);
    res.results.forEach(function (row) {
      var p = row.properties;
      var ng = text_(p['区分']) === 'NG日';
      var note = noMoney_(text_(p['撮影種類'])), s = text_(p['開始']), e = text_(p['終了']);
      var memo = p['メモ'] ? noMoney_(text_(p['メモ'])) : '';
      var start = time_(s), end = time_(e);
      // 「午後から」など時刻として読めない書き方は、消さずにメモとして見せる
      if ((s && !start) || (e && !end)) note += '（' + s + '〜' + e + '）';
      if (ng) { note = 'NG'; memo = ''; start = end = ''; }
      var kind = text_(p['撮影区分']);
      var item = { d: p[date].date.start.slice(0, 10), n: text_(p['スタッフ']), s: start, e: end, t: note, m: memo, g: ng, k: kind };
      // ペット撮影会の売上と当日件数（数の欄だけ。見せるかは doPost で決める）
      if (kind === PET && !ng) { item.y = num_(p['ペット売上']); item.c = num_(p['ペット当日件数']); }
      shifts.push(item);
    });
    query.start_cursor = res.next_cursor;
  } while (res.has_more);
  shifts.sort(function (a, b) {
    var x = a.d + (a.s || '00:00') + a.n + a.t, y = b.d + (b.s || '00:00') + b.n + b.t;
    return x < y ? -1 : x > y ? 1 : 0;
  });
  return { from: from, to: to, shifts: shifts };
}

function notion_(method, path, body) {
  var options = {
    method: method, contentType: 'application/json', muteHttpExceptions: true,
    headers: {
      Authorization: 'Bearer ' + PropertiesService.getScriptProperties().getProperty('NOTION_TOKEN'),
      'Notion-Version': '2025-09-03'
    }
  };
  if (body) options.payload = JSON.stringify(body);
  var r = UrlFetchApp.fetch('https://api.notion.com/v1/data_sources/' + DATA_SOURCE_ID + path, options);
  if (r.getResponseCode() !== 200) {
    throw new Error('Notion を読めません（' + r.getResponseCode() + '）: ' + r.getContentText().slice(0, 300));
  }
  return JSON.parse(r.getContentText());
}

function text_(prop) {
  // 列の名前が変わったときは、空のシフトを見せずにエラーにする
  if (!prop) throw new Error('Notion の列が見つかりません（列名が変わっていないか確認してください）');
  if (prop.type === 'select') return prop.select ? prop.select.name : '';
  return prop[prop.type].map(function (t) { return t.plain_text; }).join('').trim();
}

/** 念のため、料金（¥3,300・3300円など）を消す。お客様の名前はエリックが Notion に入れる前に外す */
function noMoney_(s) {
  return s.replace(/[¥￥]\s*[\d,，．.]+|[\d,，．.]+\s*円/g, '').replace(/[ \t　]{2,}/g, ' ').trim();
}

/** 「8:30」「８：３０」→「08:30」。時刻でなければ空 */
function time_(s) {
  var m = /^(\d{1,2}):(\d{2})$/.exec(s.normalize('NFKC'));
  return m ? ('0' + m[1]).slice(-2) + ':' + m[2] : '';
}

/** Notion の数の欄。空や数でないときは null */
function num_(prop) {
  return prop && prop.type === 'number' && typeof prop.number === 'number' && isFinite(prop.number) ? prop.number : null;
}

function monthStart_(y, m) {
  return new Date(Date.UTC(y, m - 1, 1)).toISOString().slice(0, 10);
}
