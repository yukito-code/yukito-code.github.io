/* 講座サイト共通の動き。中身と色（theme）は各コースの content.js（window.COURSE）に書く */
(() => {
document.documentElement.dataset.theme = window.COURSE.theme || '';
const C = window.COURSE, app = document.getElementById('app'), KEY = 'course:' + C.id;
// アイコン：Phosphor Icons（塗りつぶし・MIT）と、ツール自身のロゴ。大きく見せる時は講座の色で塗る
const A = '../assets/ic/', LOGO = 'apple chatgpt claude claudecode codex drive excel gcal github gmail gsheets notion openai powerpoint slack windows word'.split(' ');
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
const big = n => !n || LOGO.includes(n) || n === 'check' || n === 'warning' ? ic(n) : `<i class="mi" style="--m:url('${new URL(A + n + '.svg', location.href)}')"></i>`;
const copy = t => `<div class="cp"><pre>${esc(t)}</pre><button type="button" data-copy="${attr(t)}">コピー</button></div>`;
// 疑似画面。CX が真なら Codex のアプリ、偽なら Claude のアプリ（動画の CLW・INP・ME・REP と同じ形）
const CX = C.theme === 'codex';
const cb = t => `<button type="button" class="cb" data-copy="${attr(t)}">コピー</button>`;
const snd = CX ? `${ic('cx-microphone')}<span class="snd">${ic('cx-arrow-up')}</span>` : `${ic('ui-microphone')}<span class="snd">${ic('ui-send')}</span>`;
const hello = CX ? `<div class="hello">${ic('cx-mark')}何に取り組みますか？</div>` : `<div class="hello">${ic('claude')}何について考えましょうか？</div>`;
// Codex：上の帯（場所・プロジェクト）と入力欄（承認・モデル）。row.on は 0 場所、1 プロジェクト、2 承認、3 モデル
const cxv = ['このコンピューター', 'プロジェクト', '承認を求める', 'GPT-6.2 Sol 中'];
const cxi = (t, row = { v: cxv, t }, c = 1) => { const v = row.v.map((x, i) => `<span${row.on === i ? ' class="on"' : ''}>${i < 2 ? ic(i ? 'cx-folder' : 'cx-laptop') : ''}${esc(x)}</span>`); return `<div class="cxi"><div class="cxb">${v[0]}${v[1]}</div><div class="inp"><p${row.t ? '' : ' class="ph"'}>${T(t)}</p><div class="cxr"><span class="pl">＋</span>${v[2]}${c ? cb(t) : ''}<i></i>${v[3]}${snd}</div></div></div>`; };
const inp = (t, row) => CX ? cxi(t, row, !row) : `<div class="inp"><p${row && !row.t ? ' class="ph"' : ''}>${T(t)}</p><div>${row ? `<div class="row">${row.v.map((x, i) => `<span${row.on === i ? ' class="on"' : ''}>${esc(x)}</span>`).join('')}</div>` : `<span class="pl">＋</span>${cb(t)}`}${snd}</div></div>`;
const mini = `<div class="inp mini"><p class="ph">${CX ? '何でもどうぞ' : 'Claude に返信'}</p><div>${snd}</div></div>`;
const me = (t, c) => `<div class="me"><p>${T(t)}</p>${c ? cb(t) : ''}</div>`;
const ai = t => `<div class="ai">${CX ? '' : ic('claude')}<p>${T(t)}</p></div>`;
const cw = (main, tab, side, ov = '') => CX ? `<div class="cw cx"><div class="cwb">${ic('cx-sidebar-simple')}${ic('cx-arrow-left')}${ic('cx-arrow-right')}<span>ファイル</span><span>編集</span><span>表示</span><span>ヘルプ</span><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg><svg viewBox="0 0 24 24"><rect x="5.5" y="5.5" width="13" height="13" rx="2"/></svg><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></div><div class="cws">${['house', 'cards', 'calendar-check', 'at', 'dots-three', 'git-pull-request', 'squares-four'].map((i, j) => `<span${(typeof side === 'number' ? j === side : !j) ? ' class="on"' : ''}>${ic('cx-' + i)}</span>`).join('')}</div><div class="cwm">${main}</div>${ov}</div>` : `<div class="cw"><div class="cwb">${ic('ui-sidebar-simple')}${ic('ui-arrow-left')}${ic('ui-arrow-right')}<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg><svg viewBox="0 0 24 24"><rect x="5.5" y="5.5" width="13" height="13" rx="2"/></svg><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></div><div class="cws"><p>${ic('claude')}Claude</p>${tab ? '<div class="tab"><i>チャット</i><i>Cowork</i><i class="on">Code</i></div>' : ''}${[['plus', '新規作成'], ['magnifying-glass', '検索'], ['folders', 'プロジェクト'], ['books', 'ライブラリ'], ['plugs', 'プラグイン'], ...(side ? [side] : [])].map(([i, t], j, l) => `<span${(side ? j === l.length - 1 : !j) ? ' class="on"' : ''}>${ic('ui-' + i)}${t}</span>`).join('')}</div><div class="cwm">${main}</div>${ov}</div>`;
// 設定の窓の部品：灰色の細い線のアイコン・見本の QR コード
const SI = { gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>', bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5h4"/>', person: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c1.2-3.8 4-5.6 7-5.6s5.8 1.8 7 5.6"/>', lock: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>', phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.3h2"/>', data: '<ellipse cx="12" cy="6" rx="7.5" ry="2.8"/><path d="M4.5 6v12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V6M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>', apps: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>', brush: '<path d="M14.5 4.5l5 5-8 8-5-5z"/><path d="M6.5 12.5c-2 0-3 1.5-3 3.5 0 1.5-.5 2.5-1.5 3h4.5c2 0 3.5-1.5 3.5-3.5"/>' };
const si = n => `<svg class="si" viewBox="0 0 24 24">${SI[n] || ''}</svg>`;
const qrs = () => { let r = 7, o = ''; const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="none" stroke="#111" stroke-width="1"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) { if ((x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16)) continue; r = (r * 1103 + 12345) % 9973; if (r % 5 < 2) o += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }
  return `<figure class="qrc"><svg viewBox="-1 -1 27 27" shape-rendering="crispEdges">${f(0.5, 0.5)}${f(17.5, 0.5)}${f(0.5, 17.5)}${o}</svg><figcaption>見本</figcaption></figure>`; };
const dlg = (h, body, b) => `<div class="dlg"><div class="dh"><b>${T(h)}</b><i>✕</i></div><div class="db">${body}</div>${b ? `<div class="fb">${b.map((x, i) => `<span${i === b.length - 1 ? ' class="on"' : ''}>${esc(x)}</span>`).join('')}</div>` : ''}</div>`;
const UI = {
  me: ([, t]) => me(t), ai: ([, t]) => ai(t), mini: () => mini,
  hello: () => hello,
  inp: ([, t, on]) => inp(t || (CX ? '何でもどうぞ' : 'Claude にやってほしいことを書く'), { v: CX ? cxv : ['Local', 'フォルダ', 'Auto', 'Opus 5.5'], on }),
  tabs: ([, l, on]) => `<div class="tg">${l.map((x, i) => `<span${i === on ? ' class="on"' : ''}>${esc(x)}</span>`).join('')}</div>`,
  // 窓：見出し・✕・中身・下のボタン（本物の設定の窓と同じ形）
  menu: ([, h, l, on, b]) => h ? dlg(h, `<div class="rd">${l.map(([x, d], i) => `<div${i === on ? ' class="on"' : ''}><i></i><span><b>${T(x)}</b>${d ? `<em>${T(d)}</em>` : ''}</span></div>`).join('')}</div>`, b)
    : `<div class="pop">${l.map(([x, d], i) => `<div${i === on ? ' class="on"' : ''}><span><b>${T(x)}</b>${d ? `<em>${T(d)}</em>` : ''}</span>${i === on ? '<i class="tick"></i>' : ''}</div>`).join('')}</div>`,
  set: ([, h, nav, on, rows]) => `<div class="dlg st"><div class="dh"><b>${T(h)}</b><i>✕</i></div><div class="sb"><nav>${nav.map(([i, t], j) => `<span${j === on ? ' class="on"' : ''}>${si(i)}${esc(t)}</span>`).join('')}</nav><div class="sc"><p class="sh">${esc(nav[on][1])}</p>${rows.map(([l, d, c]) => `<div class="sr"><div><b>${T(l)}</b>${d ? `<em>${T(d)}</em>` : ''}</div>${c === 'on' || c === 'off' ? `<i class="tgl ${c}"></i>` : c === 'qr' ? qrs() : c ? `<span class="btn">${esc(c)}</span>` : ''}</div>`).join('')}</div></div></div>`,
  diff: ([, f, n, l]) => `<div class="df"><div class="dfh"><b>${esc(f)}</b><span>${esc(n)}</span></div>${l.map(([m, t]) => `<p${m === '+' ? ' class="a"' : m === '-' ? ' class="d"' : ''}><i>${m.trim()}</i>${esc(t)}</p>`).join('')}</div>`,
  ask: ([, h, d, c, b]) => `<div class="ask"><p class="ah">${ic('warning')}${T(h)}</p><p>${T(d)}</p>${c ? `<code>${esc(c)}</code>` : ''}<div>${b.map((x, i) => `<span${i ? '' : ' class="on"'}>${esc(x)}</span>`).join('')}</div></div>`,
  form: ([, h, f, b]) => dlg(h, f.map(([l, v, k]) => `<label><span>${esc(l)}</span><div class="fi${k ? ' ' + k : ''}">${T(v)}</div></label>`).join(''), ['キャンセル', b]),
};
const chatCmd = c => /^([/$@]|ultrathink)/.test(c);
const ck = id => `<i class="ck${st.done[id] ? ' on' : ''}"></i>`;

const K = {
  big: s => `<div class="w"><div><h2>${T(s.t)}</h2>${s.d ? `<p>${T(s.d)}</p>` : ''}</div>${big(s.i)}</div>`,
  points: s => `<ul class="pts">${s.v.map(([h, d]) => `<li><strong>${T(h)}</strong><span>${T(d)}</span></li>`).join('')}</ul>`,
  steps: s => `<ol class="stp">${s.v.map(([h, d], i) => `<li><i>${i + 1}</i><div><strong>${T(h)}</strong>${d ? `<span>${T(d)}</span>` : ''}</div></li>`).join('')}</ol>`,
  grid: s => `<ul class="grd" style="--c:${s.c || 3}">${s.v.map(([i, h, d]) => `<li>${ic(i)}<strong>${T(h)}</strong><span>${T(d)}</span></li>`).join('')}</ul>`,
  cmp: s => `<div class="cmp">${s.v.map(x => `<div><h3>${ic(x.i)}${T(x.h)}</h3><ul>${x.v.map(y => `<li>${T(y)}</li>`).join('')}</ul></div>`).join('')}</div>`,
  table: s => `<table class="tb${s.h.length > 3 && s.v.every(r => r.slice(1).every(x => x.length < 5)) ? ' mk' : ''}"><thead><tr>${s.h.map(x => `<th>${T(x)}</th>`).join('')}</tr></thead><tbody>${s.v.map((r, i) => `<tr${s.hl === i ? ' class="hl"' : ''}>${r.map((x, j) => j ? `<td data-l="${attr(s.h[j])}">${T(x)}</td>` : `<th>${T(x)}</th>`).join('')}</tr>`).join('')}</tbody></table>`,
  flow: s => `<ol class="flw">${s.v.map(([i, h, d]) => `<li>${ic(i)}<strong>${T(h)}</strong>${d ? `<span>${T(d)}</span>` : ''}</li>`).join('')}</ol>${s.back ? `<div class="back"><span>${T(s.back)}</span></div>` : ''}`,
  cmd: s => s.v.every(x => chatCmd(x[2])) ? cw(s.v.map(([, h, c]) => `${h ? `<div class="lab">${T(h)}</div>` : ''}${me(c, 1)}`).join('') + mini) : s.v.map(([i, h, c]) => `${h ? `<div class="lb">${ic(i)}${T(h)}</div>` : ''}${copy(c)}`).join(''),
  prompt: s => cw(Array.isArray(s.p) ? s.p.map(p => me(p, 1)).join('') + mini : (s.p.split('\n').length < 6 ? hello : '') + inp(s.p)),
  app: s => cw((s.v?.length ? s.v.map(([w, t]) => w === 'me' ? me(t) : ai(t)).join('') : hello) + inp(s.box || (CX ? '何でもどうぞ' : 'Claude にやってほしいことを書く'), { v: CX ? cxv.map((x, i) => [s.loc, s.dir, s.mode, s.model][i] || x) : ['Local', s.dir || 'フォルダ', s.mode || 'Auto', s.model || 'Opus 5.5'], on: s.on, t: s.box }), 1),
  // 疑似画面の図解：会話・変更の表示・確認の画面・入力の画面を並べる
  ui: s => { const dl = b => b[0] === 'form' || b[0] === 'set' || (b[0] === 'menu' && b[1]), m = s.v.filter(b => !dl(b)), d = s.v.filter(dl);
    return cw(m.length ? m.map(b => UI[b[0]](b)).join('') : hello + inp(CX ? '何でもどうぞ' : 'Claude にやってほしいことを書く', { v: CX ? cxv : ['Local', 'フォルダ', 'Auto', 'Opus 5.5'] }), 0, s.side, d.length ? `<div class="ov">${d.map(b => UI[b[0]](b)).join('')}</div>` : ''); },
  shot: s => `<div class="shot${s.w ? ' wd' : ''}"${s.s ? ` style="--s:${s.s}"` : ''}><figure>${s.src.startsWith('ss_') ? `<a href="img/${s.src}" target="_blank" rel="noopener" title="押すと大きく開きます">` : ''}<img src="img/${s.src}" alt="${attr(s.alt)}">${s.src.startsWith('ss_') ? '</a>' : ''}</figure><ul>${s.v.map(x => `<li>${T(x)}</li>`).join('')}</ul></div>`,
  shot2: s => `<div class="shot" style="--s:1fr 1fr">${s.v.map(([c, f]) => `<figure><figcaption>${T(c)}</figcaption><img src="img/${f}" alt="${attr(c)}"></figure>`).join('')}</div>`,
  phone2: s => `<div class="shot sp2">${s.im.map(([c, f]) => `<figure><figcaption>${T(c)}</figcaption><img src="img/${f}" alt="${attr(c)}"></figure>`).join('')}<ul>${s.v.map(x => `<li>${T(x)}</li>`).join('')}</ul></div>`,
  talk: s => cw(s.v.map(([w, t]) => w === 'me' ? me(t) : ai(t)).join('') + mini),
  tree: s => `<div class="tre${s.p.split("\n").length > 13 ? " lg xl" : s.p.split("\n").length > 9 ? " lg" : ""}"><pre>${esc(s.p)}</pre><ul>${s.v.map(([h, d]) => `<li><strong>${T(h)}</strong><span>${T(d)}</span></li>`).join('')}</ul></div>`,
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
  app.innerHTML = `<header class="top"><a href="#/">${ic(C.icon)}${C.title}</a>${C.other ? `<a class="oth" href="${C.other.u}">${ic(C.other.i)}${T(C.other.t)}</a>` : ''}</header><main class="home">
  <div class="hero"><div><h1>${T(C.lead)}</h1><p>${T(C.desc.replace('%N%', all.length))}</p></div><div class="prog"><span>全${all.length}回のうち ${d}回を完了</span><div class="bar"><i style="width:${d / all.length * 100}%"></i></div><a class="go" href="#/${nx.id}">${d === all.length ? '最初から見直す' : d || st.last ? '続きから読む' : '最初から読む'}</a></div></div>
  ${C.chapters.map((c, ci) => `<section class="chap"><div>${big(c.i)}<h2>${T(c.t)}</h2><p>${T(c.d)}</p></div><div class="les">${all.filter(l => l.ci === ci).map(l => `<a href="#/${l.id}">${ck(l.id)}<span><em>${l.no}</em>${T(l.t)}</span><small>${l.s.length + 1}枚</small></a>`).join('')}</div></section>`).join('')}
  ${C.foot?`<footer class="foot">${T(C.foot)}</footer>`:""}</main>`;
  scrollTo(0, 0);
}
function lesson(l, k) {
  cur = l; n = Math.min(Math.max(k || 0, 0), l.s.length); document.title = `${l.t}｜${C.title}`;
  const full = document.body.classList.contains('full'); document.body.className = 'lesson' + (full ? ' full' : '');
  app.innerHTML = `<header class="top"><a href="#/">${ic(C.icon)}${C.title}</a><span class="sp">${count()} / ${all.length} 完了</span><button class="menu" type="button" data-a="nav">目次</button></header><button class="shade" type="button" data-a="nav" aria-label="目次を閉じる"></button>
  <div class="lay"><nav class="side" aria-label="目次">${C.chapters.map((c, ci) => `<details${ci === l.ci ? ' open' : ''}><summary>${T(c.t)}</summary><div>${all.filter(x => x.ci === ci).map(x => `<a href="#/${x.id}"${x.id === l.id ? ' class="on" aria-current="page"' : ''}>${ck(x.id)}<span><em>${x.no}</em>${T(x.t)}</span></a>`).join('')}</div></details>`).join('')}</nav>
  <main class="main"><div class="in"><h1>第${l.no}回　${T(l.t)}</h1><div class="stage" tabindex="-1" aria-live="polite"></div><div class="ctl"><div class="dots">${[0, ...l.s].map((_, i) => `<button type="button" data-go="${i}" aria-label="${i + 1}枚目"><i></i></button>`).join('')}</div><span class="cnt"></span><button type="button" class="fs" data-a="full">全画面</button><button type="button" class="pv" data-a="prev">戻る</button><button type="button" class="nx" data-a="next"></button></div>
  <p class="note"></p><div class="more"></div><p class="ref">${C.checked}に公式ドキュメントで確認${l.r ? `：<a href="${C.docs}${l.r}" target="_blank" rel="noopener">このテーマの公式ページ</a>` : ''}</p></div></main></div>`;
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
