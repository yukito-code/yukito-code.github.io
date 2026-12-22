/* 回を短く書くための道具。LS[番号] に入れると content.js の目次に出る
   文字列の | は区切り。m はくわしい説明 '見出し|本文'、最後の引数 x は { f: 下の一言 } など */
window.LS = {};
(() => {
const sp = s => String(s).split('|'), ms = m => m?.map(sp);
const mk = k => (t, v, n, m, x) => ({ k, t, v: v.map(sp), n, m: ms(m), ...x });
window.$ = {
  L: (no, t, g, s) => { LS[no] = { t, g, s }; },
  B: (t, d, i, n, m, x) => ({ k: 'big', t, d, i, n, m: ms(m), ...x }),                 // 大きな一文
  P: mk('points'), S: mk('steps'), G: mk('grid'), F: mk('flow'), A: (t, best, v, n, m, x) => ({ ...mk('answer')(t, v, n, m, x), best }),
  C: (t, a, b, n, m, x) => ({ k: 'cmp', t, v: [a, b].map(([ih, ...v]) => { const [i, h] = sp(ih); return { i, h, v }; }), n, m: ms(m), ...x }),       // 2つを比べる
  T: (t, h, v, n, m, x) => ({ k: 'table', t, h: sp(h), v: v.map(sp), n, m: ms(m), ...x }),
  D: (t, w, v, n, m, x) => ({ k: 'doc', t, w, v: v.map(sp), n, m: ms(m), ...x }),       // 書類の画面
  E: (t, w, h, v, n, m, x) => ({ k: 'sheet', t, w, h: sp(h), v: v.map(sp), n, m: ms(m), ...x }), // 表計算の画面
  H: (t, v, n, m, x) => ({ k: 'chat', t, v: v.map(([h, i, w, ...g]) => ({ h, i, w, m: g.map(y => { const [a, b, c] = sp(y); return [a, b, c]; }) })), n, m: ms(m), ...x }),
  Q: (t, p, v, n, m) => ({ k: 'quiz', t, p, v, n, m: ms(m) }),
  W: (t, now, v, n, m, x) => ({ k: 'gantt', t, now, v: v.map(sp), n, m: ms(m), ...x }),  // 週の工程表 '名前|始|終|種類'
  M: mk('bars'), O: mk('org'),
  R: (v, tr, n, m) => ({ k: 'recap', t: 'まとめ', v, try: tr, n, m: ms(m) })
};
})();
