/* PM/PMO学習会員サイトの動き。中身は content.js（window.COURSE）。部（parts）→ 章 → 回 → スライド。s のない回は「準備中」 */
(() => {
const C = window.COURSE, app = document.getElementById('app'), KEY = 'course:' + C.id;
// アイコン：Phosphor Icons（塗りつぶし・MIT）。動画と同じもの
const A = 'ic/';
C.chapters = C.parts.flatMap((p, pi) => p.c.map(c => ({ ...c, pi })));
const every = C.chapters.flatMap((c, ci) => c.lessons.map((l, li) => ({ ...l, c, ci, id: `${ci + 1}-${li + 1}` })));
every.forEach((l, i) => l.no = i + 1);
const all = every.filter(l => l.s); // 読める回
let st = {}; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
st.done ||= {}; st.q ||= {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = s => esc(s).replace(/"/g, '&quot;');
// 文中の書き方： **強調** と `コマンド` と 改行
const T = s => esc(s ?? '').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
const ic = n => n ? `<img src="${A}${n}.svg" alt="">` : '';
const big = (n, hot) => !n ? '' : `<i class="mi${hot ? ' hot' : ''}" style="--m:url('${new URL(A + n + '.svg', location.href)}')"></i>`;
const bar = (t, i, c) => `<div class="wb"><i></i><i></i><i></i>${ic(i)}<strong>${T(t)}</strong>${c ? `<button type="button" data-copy="${attr(c)}">コピー</button>` : ''}</div>`;
const row = (l, on, m) => l.s ? `<a href="#/${l.id}"${on ? ' class="on" aria-current="page"' : ''}>${ck(l.id)}<span><em>${l.no}</em>${T(l.t)}</span>${m ? `<small>${l.s.length + 1}枚</small>` : ''}</a>` : `<div class="wait">${ck()}<span><em>${l.no}</em>${T(l.t)}</span>${m ? '<small>準備中</small>' : ''}</div>`;
const ck = id => `<i class="ck${st.done[id] ? ' on' : ''}"></i>`;

const K = {
  big: s => `<div class="w"><div><h2>${T(s.t)}</h2>${s.d ? `<p>${T(s.d)}</p>` : ''}</div>${big(s.i, s.hot)}</div>`,
  points: s => `<ul class="pts">${s.v.map(([h, d]) => `<li><strong>${T(h)}</strong><span>${T(d)}</span></li>`).join('')}</ul>`,
  steps: s => `<ol class="stp">${s.v.map(([h, d], i) => `<li><i>${i + 1}</i><div><strong>${T(h)}</strong>${d ? `<span>${T(d)}</span>` : ''}</div></li>`).join('')}</ol>`,
  grid: s => `<ul class="grd" style="--c:${s.c || 3}">${s.v.map(([i, h, d]) => `<li>${ic(i)}<strong>${T(h)}</strong><span>${T(d)}</span></li>`).join('')}</ul>`,
  cmp: s => `<div class="cmp">${s.v.map(x => `<div><h3>${ic(x.i)}${T(x.h)}</h3><ul>${x.v.map(y => `<li>${T(y)}</li>`).join('')}</ul></div>`).join('')}</div>`,
  table: s => `<table class="tb${s.h.length > 3 && s.v.every(r => r.slice(1).every(x => x.length < 5)) ? ' mk' : ''}${s.nw ? ' nw' : ''}"><thead><tr>${s.h.map(x => `<th>${T(x)}</th>`).join('')}</tr></thead><tbody>${s.v.map((r, i) => `<tr${s.hl === i ? ' class="hl"' : ''}>${r.map((x, j) => j ? `<td data-l="${attr(s.h[j])}">${T(x)}</td>` : `<th>${T(x)}</th>`).join('')}</tr>`).join('')}</tbody></table>`,
  flow: s => `<ol class="flw">${s.v.map(([i, h, d]) => `<li>${ic(i)}<strong>${T(h)}</strong>${d ? `<span>${T(d)}</span>` : ''}</li>`).join('')}</ol>${s.back ? `<div class="back"><span>${T(s.back)}</span></div>` : ''}`,
  // 書類：w=題名 v=[[見出し, 中身, アイコン]] side=右の一言 copy=コピーする文
  doc: s => `<div class="dc${s.side ? '' : ' one'}" style="--k:${s.kw || 3}em"><div class="win">${bar(s.w, s.i || 'doc', s.copy)}<dl>${s.v.map(([h, d, i]) => `<div><dt>${T(h)}</dt><dd>${T(d)}</dd>${ic(i)}</div>`).join('')}</dl></div>${s.side ? `<ul>${s.side.map(x => `<li>${T(x)}</li>`).join('')}</ul>` : ''}</div>`,
  // チャット：v=[{h, i, w, m:[[名前, 文, 自分か]]}]。名前が空なら時間の経過
  chat: s => `<div class="ch2${s.v.length < 2 ? ' one' : ''}">${s.v.map(x => `<div>${x.h ? `<h3>${ic(x.i)}${T(x.h)}</h3>` : ''}<div class="win">${bar(x.w, 'chat')}<div class="msgs">${x.m.map(([n, t, my]) => n ? `<div class="msg${my ? ' my' : ''}"><span>${T(n)}</span><p>${T(t)}</p></div>` : `<p class="mm">${T(t)}</p>`).join('')}</div></div></div>`).join('')}</div>`,
  // 表計算の画面
  sheet: s => `<div class="win sh">${bar(s.w, 'table', s.copy)}${K.table(s)}</div>`,
  // 工程表：全 s.w 週。種類は plan 予定 / done 完了 / late 遅れ / hot 注目 / mile 節目
  gantt: s => { const w = s.w || 16; return `<div class="gan" style="--w:${w}"><div class="gh"><span></span>${Array.from({ length: w }, (_, i) => `<i${s.now === i + 1 ? ' class="now"' : ''}>${i + 1}</i>`).join('')}</div>${s.v.map(([t, a, b, c, x]) => `<div class="gr"><strong>${T(t)}</strong><span class="${c || 'plan'}" style="--a:${+a};--b:${+b + 1}">${T(x)}</span></div>`).join('')}<p>数字は週${s.now ? `。色の付いた${s.now}週目が、いま` : ''}</p></div>`; },
  // 進み具合の棒 '名前|数字|補足|hot'
  bars: s => `<ul class="brs">${s.v.map(([t, p, d, c]) => `<li><strong>${T(t)}</strong><div><i class="${c || ''}" style="width:${p / (s.max || 100) * 100}%"></i></div><b>${s.u === '' && !s.max ? '' : p + (s.u ?? '%')}</b>${d ? `<span>${T(d)}</span>` : ''}</li>`).join('')}</ul>`,
  // 体制図：1行が1段。'名前/役割|名前/役割'
  org: s => `<div class="org">${s.v.map(r => `<div>${r.map(x => { const [a, b, h] = x.split('/'); return `<p${h ? ' class="hl"' : ''}><strong>${T(a)}</strong><span>${T(b)}</span></p>`; }).join('')}</div>`).join('')}</div>`,
  quiz: s => `<div class="qz"><p>${T(s.p)}</p><div>${s.v.map((x, i) => `<button type="button" data-q="${i}" aria-pressed="${st.q[cur.id] === i}"${st.q[cur.id] === i ? ' class="on"' : ''}><i>${'ABCD'[i]}</i><span>${T(x)}</span><small>${st.q[cur.id] === i ? 'あなたの答え' : ''}</small></button>`).join('')}</div></div>`,
  answer: s => `<ul class="an">${s.v.map(([h, d], i) => `<li${s.best === i ? ' class="best"' : ''}><i>${'ABCD'[i]}</i><div><strong>${T(h)}</strong><span>${T(d)}</span></div><small>${[s.best === i ? 'おすすめ' : '', st.q[cur.id] === i ? 'あなたの答え' : ''].filter(Boolean).join('<br>')}</small></li>`).join('')}</ul>`,
  recap: s => `<ul>${s.v.map(x => `<li>${T(x)}</li>`).join('')}</ul>${s.try ? `<div class="try"><strong>やってみよう</strong><p>${T(s.try)}</p></div>` : ''}`,
};
const slide = s => `<section class="sl ${s.k === 'big' ? 'big' : s.k === 'recap' ? 'rec' : ''}">${s.k === 'big' ? '' : `<h2>${T(s.t || 'まとめ')}</h2>`}<div class="bd">${K[s.k](s)}</div>${s.f ? `<p class="ft">${T(s.f)}</p>` : ''}</section>`;
const cover = l => `<section class="sl cover"><div><p class="ch">${T(C.parts[l.c.pi].t)}　第${l.no}回</p><h2>${T(l.t)}</h2></div><ul>${l.g.map(x => `<li>${T(x)}</li>`).join('')}</ul></section>`;

let cur = null, n = 0;
const count = () => all.filter(l => st.done[l.id]).length;
const next = () => all.find(l => l.id === st.last?.id && !st.done[l.id]) || all.find(l => !st.done[l.id]) || all[0];

function home() {
  cur = null; document.body.className = ''; document.title = C.title;
  const d = count(), nx = next();
  app.innerHTML = `<header class="top"><a href="#/">${ic(C.icon)}${C.title}</a></header><main class="home">
  <div class="hero"><div><h1>${T(C.lead)}</h1><p>${T(C.desc.replace('%N%', every.length))}</p></div><div class="prog"><span>${all.length < every.length ? `見本を公開中（全${every.length}回のうち${all.length}回）` : `全${all.length}回のうち ${d}回を完了`}</span><div class="bar"><i style="width:${d / all.length * 100}%"></i></div><a class="go" href="#/${nx.id}">${d === all.length ? '最初から見直す' : d || st.last ? '続きから読む' : '最初から読む'}</a></div></div>
  ${C.parts.map((p, pi) => `<details class="part"${pi === (nx.c.pi || 0) ? ' open' : ''}><summary>${big(p.i)}<div><h2>${T(p.t)}</h2><p>${T(p.d)}</p></div><small>${p.c.length}章・${p.c.reduce((a, c) => a + c.lessons.length, 0)}回</small></summary>${C.chapters.map((c, ci) => c.pi !== pi ? '' : `<section class="chap"><div><h3>${ci + 1}章　${T(c.t)}</h3></div><div class="les">${every.filter(l => l.ci === ci).map(l => row(l, 0, 1)).join('')}</div></section>`).join('')}</details>`).join('')}
  <footer class="foot">${T(C.foot)}</footer></main>`;
  scrollTo(0, 0);
}
function lesson(l, k) {
  cur = l; n = Math.min(Math.max(k || 0, 0), l.s.length); document.title = `${l.t}｜${C.title}`;
  const full = document.body.classList.contains('full'); document.body.className = 'lesson' + (full ? ' full' : '');
  app.innerHTML = `<header class="top"><a href="#/">${ic(C.icon)}${C.title}</a><span class="sp">${count()} / ${all.length} 完了</span><button class="menu" type="button" data-a="nav">目次</button></header><button class="shade" type="button" data-a="nav" aria-label="目次を閉じる"></button>
  <div class="lay"><nav class="side" aria-label="目次">${C.parts.map((p, pi) => `<details${pi === l.c.pi ? ' open' : ''}><summary>${T(p.t)}</summary><div>${C.chapters.map((c, ci) => c.pi !== pi ? '' : `<h4>${ci + 1}章　${T(c.t)}</h4>${every.filter(x => x.ci === ci).map(x => row(x, x.id === l.id)).join('')}`).join('')}</div></details>`).join('')}</nav>
  <main class="main"><div class="in"><h1>第${l.no}回　${T(l.t)}</h1><div class="stage" tabindex="-1" aria-live="polite"></div><div class="ctl"><div class="dots">${[0, ...l.s].map((_, i) => `<button type="button" data-go="${i}" aria-label="${i + 1}枚目"><i></i></button>`).join('')}</div><span class="cnt"></span><button type="button" class="fs" data-a="full">全画面</button><button type="button" class="pv" data-a="prev">戻る</button><button type="button" class="nx" data-a="next"></button></div>
  <p class="note"></p><div class="more"></div><p class="ref">${T(C.note)}</p></div></main></div>`;
  draw(); scrollTo(0, 0);
}
function draw() {
  const l = cur, last = n === l.s.length, i = all.indexOf(all.find(x => x.id === l.id)), $ = q => app.querySelector(q);
  $('.stage').innerHTML = n ? slide(l.s[n - 1]) : cover(l);
  const x = n ? l.s[n - 1] : {}; $('.note').innerHTML = T(x.n); $('.note').hidden = !x.n;
  $('.more').innerHTML = (x.m || []).map(([h, d]) => `<div><strong>${T(h)}</strong><p>${T(d)}</p></div>`).join(''); $('.more').hidden = !x.m;
  $('.cnt').textContent = `${n + 1} / ${l.s.length + 1}`;
  $('.pv').disabled = !n && !i;
  $('.nx').textContent = !last ? '次へ' : all[i + 1] ? '次の講義へ' : '完了する';
  app.querySelectorAll('.dots button').forEach((b, j) => b.classList.toggle('on', j <= n));
  st.last = { id: l.id, n }; save();
  history.replaceState(null, '', `#/${l.id}/${n + 1}`);
}
function step(d) {
  const i = all.findIndex(x => x.id === cur.id);
  if (d > 0 && n === cur.s.length) {
    st.done[cur.id] = 1; save();
    if (all[i + 1]) return lesson(all[i + 1], 0);
    if (document.fullscreenElement) document.exitFullscreen();
    location.hash = '#/'; return;
  }
  if (d < 0 && !n) return i ? lesson(all[i - 1], 99) : 0;
  n += d; draw(); if (innerWidth <= 640) scrollTo(0, 0);
}
function route() {
  const [, id, k] = location.hash.split('/'), l = all.find(x => x.id === id);
  l ? lesson(l, k ? +k - 1 : 0) : home();
}
let tt;
async function doCopy(t) {
  let ok = true; try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); }
  const e = document.getElementById('toast'); e.textContent = ok ? 'コピーしました' : 'コピーできませんでした。文字を選んでコピーしてください'; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 1800);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-copy],[data-go],[data-a],[data-q]'); if (!b) return;
  if (b.dataset.copy != null) return doCopy(b.dataset.copy);
  if (b.dataset.go != null) { n = +b.dataset.go; return draw(); }
  if (b.dataset.q != null) { st.q[cur.id] = +b.dataset.q; return draw(); }
  const a = b.dataset.a;
  if (a === 'next') step(1); else if (a === 'prev') step(-1); else if (a === 'nav') document.body.classList.toggle('nav');
  else if (a === 'full') document.fullscreenElement ? document.exitFullscreen() : (document.documentElement.requestFullscreen?.().catch(() => {}));
});
document.addEventListener('fullscreenchange', () => document.body.classList.toggle('full', !!document.fullscreenElement));
document.addEventListener('keydown', e => { if (!cur || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'Escape') document.body.classList.remove('nav'); });
let x0, y0; document.addEventListener('touchstart', e => { const s = e.target.closest('.stage'); x0 = s ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
document.addEventListener('touchend', e => { if (x0 == null || !cur) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) step(dx < 0 ? 1 : -1); }, { passive: true });
addEventListener('hashchange', route); route();
window.__course = { all, lesson };
})();
