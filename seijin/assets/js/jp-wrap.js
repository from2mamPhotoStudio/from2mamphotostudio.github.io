(function () {
  'use strict';
  if (!window.MutationObserver || !document.createTreeWalker) return;

  var JA = /[぀-ヿ一-鿿]/;
  var HIRA = /[ぁ-ゟ]/;
  var WORD = /[゠-ヿ一-鿿㐀-䶿々〆A-Za-z0-9０-９Ａ-Ｚａ-ｚ]/;
  var PARTICLE = 'のをにがはでともへやか';
  var AFTER = '、。・，．！？）」』】〉》〕：；…';
  var BEFORE = '（「『【〈《〔';
  var SKIP = 'script,style,textarea,input,select,option,noscript,code,pre,svg,[lang="en"],[data-no-wrap]';
  var done = typeof WeakSet === 'function' ? new WeakSet() : null;

  function points(s) {
    var out = [], run = 0;
    for (var i = 1; i < s.length; i++) {
      var a = s.charAt(i - 1), b = s.charAt(i);
      run = HIRA.test(a) ? run + 1 : 0;
      if (a === '・' && WORD.test(s.charAt(i - 2)) && !WORD.test(s.charAt(i - 3))) continue;
      if (a === 'の' && 'こそあど'.indexOf(s.charAt(i - 2)) > -1 && !HIRA.test(s.charAt(i - 3))) continue;
      if (AFTER.indexOf(a) > -1 && AFTER.indexOf(b) < 0 && b !== ' ') out.push(i);
      else if (BEFORE.indexOf(b) > -1 && BEFORE.indexOf(a) < 0) out.push(i);
      else if (HIRA.test(a) && WORD.test(b) && (run >= 2 || PARTICLE.indexOf(a) > -1)) out.push(i);
    }
    return out;
  }

  function wrapText(node) {
    if (done && done.has(node)) return;
    var s = node.nodeValue;
    if (!s || s.length < 6 || !JA.test(s)) return;
    var p = node.parentNode;
    if (!p || p.nodeType !== 1 || (p.closest && p.closest(SKIP))) return;
    var pts = points(s);
    if (!pts.length) { if (done) done.add(node); return; }
    var frag = document.createDocumentFragment(), last = 0;
    for (var i = 0; i < pts.length; i++) {
      var t = document.createTextNode(s.slice(last, pts[i]));
      if (done) done.add(t);
      frag.appendChild(t);
      frag.appendChild(document.createElement('wbr'));
      last = pts[i];
    }
    var tail = document.createTextNode(s.slice(last));
    if (done) done.add(tail);
    frag.appendChild(tail);
    p.replaceChild(frag, node);
  }

  function run(root) {
    if (!root) return;
    if (root.nodeType === 3) { wrapText(root); return; }
    if (root.nodeType !== 1 || (root.closest && root.closest(SKIP))) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false), list = [], n;
    while ((n = w.nextNode())) list.push(n);
    for (var i = 0; i < list.length; i++) wrapText(list[i]);
  }

  var queue = [], scheduled = false;
  function flush() {
    scheduled = false;
    var q = queue; queue = [];
    for (var i = 0; i < q.length; i++) run(q[i]);
  }
  function later(node) {
    queue.push(node);
    if (!scheduled) { scheduled = true; (window.requestAnimationFrame || setTimeout)(flush); }
  }

  function start() {
    run(document.body);
    document.documentElement.classList.add('jp-wrap');
    new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === 'characterData') later(m.target);
        for (var j = 0; j < m.addedNodes.length; j++) later(m.addedNodes[j]);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
