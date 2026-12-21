/* 講座サイト共通の動き。中身は各コースの content.js（window.COURSE）に書く */
(() => {
const C = window.COURSE, app = document.getElementById('app'), KEY = 'course:' + C.id;
// アイコン：Phosphor Icons（塗りつぶし・MIT）と、ツール自身のロゴ。--teal の付くものは大きく見せる時の色
const A = '../assets/ic/', LOGO = 'apple claude claudecode drive excel gcal github gmail gsheets notion powerpoint slack windows word'.split(' ');
const all = C.chapters.flatMap((c, ci) => c.lessons.map((l, li) => ({ ...l, c, ci, id: `${ci + 1}-${li + 1}` })));
all.forEach((l, i) => l.no = i + 1);
let st = {}; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
st.done ||= {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = s => esc(s).replace(/"/g, '&quot;');
// 文中の書き方： **強調** と `コマンド` と 改行
const T = s => esc(s ?? '').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
const ic = n => n ? `<img src="${A}${n}.svg" alt="">` : '';
const big = n => ic(n && !LOGO.includes(n) ? n + '--teal' : n);
const copy = (t, pr) => `<div class="cp${pr ? ' pr' : ''}"><pre>${esc(t)}</pre><button type="button" data-copy="${attr(t)}">コピー</button></div>`;
const ck = id => `<i class="ck${st.done[id] ? ' on' : ''}"></i>`;

const K = {
  big: s => `<div class="w"><div><h2>${T(s.t)}</h2>${s.d ? `<p>${T(s.d)}</p>` : ''}</div>${big(s.i)}</div>`,
  points: s => `<ul class="pts">${s.v.map(([h, d]) => `<li><strong>${T(h)}</strong><span>${T(d)}</span></li>`).join('')}</ul>`,
  steps: s => `<ol class="stp">${s.v.map(([h, d], i) => `<li><i>${i + 1}</i><div><strong>${T(h)}</strong>${d ? `<span>${T(d)}</span>` : ''}</div></li>`).join('')}</ol>`,
  grid: s => `<ul class="grd" style="--c:${s.c || 3}">${s.v.map(([i, h, d]) => `<li>${ic(i)}<strong>${T(h)}</strong><span>${T(d)}</span></li>`).join('')}</ul>`,
  cmp: s => `<div class="cmp">${s.v.map(x => `<div><h3>${ic(x.i)}${T(x.h)}</h3><ul>${x.v.map(y => `<li>${T(y)}</li>`).join('')}</ul></div>`).join('')}</div>`,
  table: s => `<table class="tb"><thead><tr>${s.h.map(x => `<th>${T(x)}</th>`).join('')}</tr></thead><tbody>${s.v.map((r, i) => `<tr${s.hl === i ? ' class="hl"' : ''}>${r.map((x, j) => j ? `<td data-l="${attr(s.h[j])}">${T(x)}</td>` : `<th>${T(x)}</th>`).join('')}</tr>`).join('')}</tbody></table>`,
  flow: s => `<ol class="flw">${s.v.map(([i, h, d]) => `<li>${ic(i)}<strong>${T(h)}</strong>${d ? `<span>${T(d)}</span>` : ''}</li>`).join('')}</ol>${s.back ? `<div class="back"><span>${T(s.back)}</span></div>` : ''}`,
  cmd: s => s.v.map(([i, h, c]) => `${h ? `<div class="lb">${ic(i)}${T(h)}</div>` : ''}${copy(c)}`).join(''),
  prompt: s => (Array.isArray(s.p) ? s.p : [s.p]).map(p => copy(p, 1)).join(''),
  app: s => `<div class="win"><aside>${['チャット', 'Cowork', 'Code'].map(x => `<span${x === 'Code' ? ' class="on"' : ''}>${x}</span>`).join('')}</aside><main>${(s.v || []).map(([w, t]) => `<div class="${w}">${T(t)}</div>`).join('')}<div class="box"><p>${T(s.box || 'Claude にやってほしいことを書く')}</p><div class="row">${['Local', s.dir || 'フォルダ', s.mode || 'Auto', s.model || 'Opus 5.5'].map((x, i) => `<span${s.on === i ? ' class="on"' : ''}>${x}</span>`).join('')}</div></div></main></div><p class="cap">配置を簡単にした画面イメージです。実際の画面は更新で変わることがあります。</p>`,
  shot: s => `<div class="shot"><figure><img src="img/${s.src}" alt="${attr(s.alt)}"></figure><ul>${s.v.map(x => `<li>${T(x)}</li>`).join('')}</ul></div>`,
  shot2: s => `<div class="shot" style="--s:1fr 1fr">${s.v.map(([c, f]) => `<figure><figcaption>${T(c)}</figcaption><img src="img/${f}" alt="${attr(c)}"></figure>`).join('')}</div>`,
  phone2: s => `<div class="shot sp2">${s.im.map(([c, f]) => `<figure><figcaption>${T(c)}</figcaption><img src="img/${f}" alt="${attr(c)}"></figure>`).join('')}<ul>${s.v.map(x => `<li>${T(x)}</li>`).join('')}</ul></div>`,
  talk: s => `<div class="talk">${s.v.map(([w, t]) => `<div class="${w}"><b>${w === 'me' ? '自分' : 'Claude'}</b><p>${T(t)}</p></div>`).join('')}</div>`,
  tree: s => `<div class="tre${s.p.split("\n").length > 9 ? " lg" : ""}"><pre>${esc(s.p)}</pre><ul>${s.v.map(([h, d]) => `<li><strong>${T(h)}</strong><span>${T(d)}</span></li>`).join('')}</ul></div>`,
  recap: s => `<ul>${s.v.map(x => `<li>${T(x)}</li>`).join('')}</ul>${s.try ? `<div class="try"><strong>やってみよう</strong><p>${T(s.try)}</p></div>` : ''}`,
};
const slide = s => `<section class="sl ${s.k === 'big' ? 'big' : s.k === 'recap' ? 'rec' : ''}">${s.k === 'big' ? '' : `<h2>${T(s.t || 'まとめ')}</h2>`}<div class="bd">${K[s.k](s)}</div>${s.f ? `<p class="ft">${T(s.f)}</p>` : ''}</section>`;
const cover = l => `<section class="sl cover"><div><p class="ch">第${l.no}回　${T(l.c.t)}</p><h2>${T(l.t)}</h2></div><ul>${l.g.map(x => `<li>${T(x)}</li>`).join('')}</ul></section>`;

let cur = null, n = 0;
const count = () => all.filter(l => st.done[l.id]).length;
const next = () => all.find(l => l.id === st.last?.id && !st.done[l.id]) || all.find(l => !st.done[l.id]) || all[0];

function home() {
  cur = null; document.body.className = ''; document.title = C.title;
  const d = count(), nx = next();
  app.innerHTML = `<header class="top"><a href="#/">${ic(C.icon)}${C.title}</a></header><main class="home">
  <div class="hero"><div><h1>${T(C.lead)}</h1><p>${T(C.desc.replace('%N%', all.length))}</p></div><div class="prog"><span>全${all.length}回のうち ${d}回を完了</span><div class="bar"><i style="width:${d / all.length * 100}%"></i></div><a class="go" href="#/${nx.id}">${d === all.length ? '最初から見直す' : d || st.last ? '続きから読む' : '最初から読む'}</a></div></div>
  ${C.chapters.map((c, ci) => `<section class="chap"><div>${big(c.i)}<h2>${T(c.t)}</h2><p>${T(c.d)}</p></div><div class="les">${all.filter(l => l.ci === ci).map(l => `<a href="#/${l.id}">${ck(l.id)}<span><em>${l.no}</em>${T(l.t)}</span><small>${l.s.length + 1}枚</small></a>`).join('')}</div></section>`).join('')}
  <footer class="foot">${T(C.foot)}</footer></main>`;
  scrollTo(0, 0);
}
function lesson(l, k) {
  cur = l; n = Math.min(Math.max(k || 0, 0), l.s.length); document.title = `${l.t}｜${C.title}`;
  const full = document.body.classList.contains('full'); document.body.className = 'lesson' + (full ? ' full' : '');
  app.innerHTML = `<header class="top"><a href="#/">${ic(C.icon)}${C.title}</a><span class="sp">${count()} / ${all.length} 完了</span><button class="menu" type="button" data-a="nav">目次</button></header><button class="shade" type="button" data-a="nav" aria-label="目次を閉じる"></button>
  <div class="lay"><nav class="side" aria-label="目次">${C.chapters.map((c, ci) => `<details${ci === l.ci ? ' open' : ''}><summary>${T(c.t)}</summary><div>${all.filter(x => x.ci === ci).map(x => `<a href="#/${x.id}"${x.id === l.id ? ' class="on" aria-current="page"' : ''}>${ck(x.id)}<span><em>${x.no}</em>${T(x.t)}</span></a>`).join('')}</div></details>`).join('')}</nav>
  <main class="main"><div class="in"><h1>第${l.no}回　${T(l.t)}</h1><div class="stage" tabindex="-1" aria-live="polite"></div><div class="ctl"><button type="button" class="pv" data-a="prev">戻る</button><div class="dots">${[0, ...l.s].map((_, i) => `<button type="button" data-go="${i}" aria-label="${i + 1}枚目"><i></i></button>`).join('')}</div><span class="cnt"></span><button type="button" class="fs" data-a="full">全画面</button><button type="button" class="nx" data-a="next"></button></div>
  <p class="note"></p><p class="ref">${C.checked}に公式ドキュメントで確認${l.r ? `：<a href="${C.docs}${l.r}" target="_blank" rel="noopener">このテーマの公式ページ</a>` : ''}</p></div></main></div>`;
  draw(); scrollTo(0, 0);
}
function draw() {
  const l = cur, last = n === l.s.length, i = all.indexOf(all.find(x => x.id === l.id)), $ = q => app.querySelector(q);
  $('.stage').innerHTML = n ? slide(l.s[n - 1]) : cover(l);
  $('.note').textContent = n ? (l.s[n - 1].n || '') : '';
  $('.cnt').textContent = `${n + 1} / ${l.s.length + 1}`;
  $('.pv').disabled = !n && !i;
  $('.nx').textContent = !last ? '次へ' : all[i + 1] ? '完了して次の講義へ' : '完了する';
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
  const b = e.target.closest('[data-copy],[data-go],[data-a]'); if (!b) return;
  if (b.dataset.copy != null) return doCopy(b.dataset.copy);
  if (b.dataset.go != null) { n = +b.dataset.go; return draw(); }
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
