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
const SI = { card: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>', gauge: '<path d="M4.5 16a8 8 0 1 1 15 0"/><path d="M12 12.5l3.5-3.5"/><circle cx="12" cy="13" r="1"/>', plug: '<path d="M9 3v4M15 3v4M7 7h10v4a5 5 0 0 1-10 0zM12 16v5"/>', code: '<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>', bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5h4"/>', person: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c1.2-3.8 4-5.6 7-5.6s5.8 1.8 7 5.6"/>', lock: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>', phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.3h2"/>', data: '<ellipse cx="12" cy="6" rx="7.5" ry="2.8"/><path d="M4.5 6v12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V6M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>', apps: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>', brush: '<path d="M14.5 4.5l5 5-8 8-5-5z"/><path d="M6.5 12.5c-2 0-3 1.5-3 3.5 0 1.5-.5 2.5-1.5 3h4.5c2 0 3.5-1.5 3.5-3.5"/>' };
const si = n => `<svg class="si" viewBox="0 0 24 24">${SI[n] || ''}</svg>`;
const qrs = () => { let r = 7, o = ''; const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="none" stroke="#111" stroke-width="1"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) { if ((x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16)) continue; r = (r * 1103 + 12345) % 9973; if (r % 5 < 2) o += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }
  return `<figure class="qrc"><svg viewBox="-1 -1 27 27" shape-rendering="crispEdges">${f(0.5, 0.5)}${f(17.5, 0.5)}${f(0.5, 17.5)}${o}</svg><figcaption>見本</figcaption></figure>`; };
const dlg = (h, body, b) => `<div class="dlg"><div class="dh"><b>${T(h)}</b><i>✕</i></div><div class="db">${body}</div>${b ? `<div class="fb">${b.map((x, i) => `<span${i === b.length - 1 ? ' class="on"' : ''}>${esc(x)}</span>`).join('')}</div>` : ''}</div>`;
// Claude の設定の窓（実物と同じ構成：左上「設定」・✕・検索・14項目の一覧・API キー）
const CI = { search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', acct: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5.5 19.5c1.2-3.3 3.8-5 6.5-5s5.3 1.7 6.5 5"/>', bill: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17M7 14.5h3"/>', use: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l-3 2.5"/>', look: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2-1 2-2s-.8-1.6-.8-2.6 1-1.9 2.2-1.9h1.8a3.3 3.3 0 0 0 3.3-3.3C20.5 7 16.7 3.5 12 3.5z"/><circle cx="7.8" cy="11" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15" cy="7.8" r="1"/>', my: '<path d="M4.5 17.5h15M6 17.5a6 6 0 0 1 12 0M12 9.5v-2M10.5 7.5h3M4 20.5h16"/>', feat: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V5.5h6v2"/>', note: '<path d="M6.5 16v-5a5.5 5.5 0 0 1 11 0v5l1.5 2h-14z"/><path d="M10 20.5h4"/>', priv: '<path d="M12 3.5l7 2.8v5.2c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V6.3z"/><rect x="9.3" y="11" width="5.4" height="4.3" rx=".8"/><path d="M10.5 11v-1.3a1.5 1.5 0 0 1 3 0V11"/>', well: '<path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10z"/>', plug: '<path d="M8.5 15.5l-4 4M15.5 8.5l4-4M7 13l4 4 2-2a4 4 0 0 0 0-5.7l-1.3-1.3a4 4 0 0 0-5.7 0l-2 2zM13 7l1.5-1.5M17 11l1.5-1.5"/>', code: '<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>', desk: '<rect x="3.5" y="4.5" width="17" height="12" rx="1.8"/><path d="M9 20h6M12 16.5V20"/>', out: '<path d="M8 16L16 8M9.5 8H16v6.5"/>', chev: '<path d="M10 7l5 5-5 5"/>', down: '<path d="M7 10l5 5 5-5"/>', filt: '<path d="M4 7h16M7 12h10M10 17h4"/>', fold: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>', ok: '<circle cx="12" cy="12" r="8"/><path d="M8.5 12.2l2.4 2.3 4.6-4.8"/>' };
const ci = n => `<svg class="ci" viewBox="0 0 24 24">${CI[n] || ''}</svg>`;
const CNAV = [['acct', 'アカウント'], ['bill', '請求'], ['use', '使用量'], 0, ['look', '外観'], ['my', 'マイ Claude'], ['feat', '機能'], ['note', '通知'], ['priv', 'プライバシー'], ['well', 'ウェルビーイング'], 0, ['plug', 'プラグイン'], ['code', 'Code'], 0, ['desk', 'デスクトップアプリ']];
const cctl = c => !c ? '' : c === 'on' || c === 'off' ? `<i class="tgl ${c}"></i>` : c === 'chev' ? ci('chev') : (([k, v]) => k === 'val' ? `<span class="cv">${T(v)}</span>` : k === 'red' ? `<span class="cb2 red">${esc(v)}</span>` : k === 'link' ? `<span class="cv dk">${esc(v)}</span>` : k === 'btnv' ? `<span class="cv dk">${esc(v.split('|')[0])}</span><span class="cb2">${esc(v.split('|')[1])}</span>` : `<span class="cb2">${esc(v)}</span>`)(c.includes(':') ? [c.slice(0, c.indexOf(':')), c.slice(c.indexOf(':') + 1)] : ['btn', c]);
const CC = {
  h: ([, t, b]) => `<div class="ch"><b>${T(t)}</b>${b ? `<span${/^chip:/.test(b) ? ' class="chip"' : ''}>${/^chip:/.test(b) ? ci('fold') + esc(b.slice(5)) : esc(b)}</span>` : ''}</div>`,
  p: ([, t, b]) => `<p class="cp2${b ? ' b' : ''}">${T(t)}</p>`,
  sub: ([, t]) => `<p class="csub">${T(t)}</p>`,
  hr: () => '<hr class="chr">',
  row: ([, t, d, c]) => `<div class="crow"><div>${t ? `<b>${T(t)}</b>` : ''}${d ? `<em>${T(d)}</em>` : ''}</div>${cctl(c)}</div>`,
  usage: ([, t, d, pct, mk, cap]) => `<div class="cuse"><div><b>${T(t)}</b><em>${T(d)}</em></div><div class="cbar"><span><i style="width:${pct}%"></i><u style="left:${mk}%"></u></span><small style="padding-left:${Math.max(0, mk - 8)}%">${T(cap)}</small></div><span class="cv">${pct}%</span></div>`,
  btnr: ([, t]) => `<div class="cbr"><span class="cb2 big">${T(t)}</span></div>`,
  btnc: ([, t]) => `<div class="cbr c"><span class="cb2">${T(t)}</span></div>`,
  link: ([, t]) => `<p class="clk">${T(t)}</p>`,
  table: ([, h, r]) => `<div class="ctb"><div class="ctr th">${h.map(x => `<span>${esc(x)}</span>`).join('')}</div>${r.map(x => `<div class="ctr">${x.map((y, j) => `<span${j === 3 ? ' class="lk"' : ''}>${esc(y)}</span>`).join('')}</div>`).join('')}</div>`,
  ptop: ([, on]) => `<div class="cpt"><span class="cs">${ci('search')}プラグインを絞り込む</span><span class="cseg">${['すべて', 'コネクタ', 'Skills'].map((x, i) => `<i${i === on ? ' class="on"' : ''}>${x}</i>`).join('')}</span>${ci('filt')}</div>`,
  conn: ([, i, t, d]) => `<div class="ccn">${ic(i)}<div><b>${esc(t)}${ci('ok')}</b><em>${esc(d)}</em></div><span class="dots">···</span></div>`,
  box: ([, l]) => `<div class="cbox">${l.map(b => CC[b[0]](b)).join('')}</div>`,
};
const cset = s => `<div class="csw"><div class="cst"><b>設定</b><span>✕</span></div><div class="csb"><nav><span class="cs">${ci('search')}検索</span>${CNAV.map(x => x ? `<span class="${x[1] === s.on ? (s.navbox ? 'on bx' : 'on') : ''}">${ci(x[0])}${x[1]}</span>` : '<hr>').join('')}<span class="api">API キー${ci('out')}</span></nav><div class="csc">${s.c.map(b => CC[b[0]](b)).join('')}</div></div></div>`;
// Claude アプリの窓（実物と同じ構成）
Object.assign(CI, { menu: '<path d="M4 7h16M4 12h11M4 17h16"/>', side: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M9 5v14"/>', cl: '<path d="M14.5 6.5L9 12l5.5 5.5"/>', cr: '<path d="M9.5 6.5L15 12l-5.5 5.5"/>', chat: '<path d="M19.5 11.5a7.5 7 0 0 1-10.8 6.3L4.5 19l1.2-3.6A7 7 0 1 1 19.5 11.5z"/><circle cx="12.5" cy="11.5" r="2.6"/><path d="M14.4 13.4l2 2"/>', plus: '<path d="M12 5v14M5 12h14"/>', proj: '<rect x="5" y="9" width="14" height="10.5" rx="1.8"/><path d="M7 6.2h10M9 3.5h6"/>', lib: '<path d="M4.5 5v14.5M8.5 5v14.5M4.5 5h4M4.5 19.5h4M12 5.5l3.6-.8 3 14-3.6.8z"/>', dots3: '<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>', mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>', wave: '<path d="M4 11v2M8 8.5v7M12 5v14M16 8.5v7M20 11v2"/>', lap: '<rect x="5.5" y="6" width="13" height="9" rx="1.2"/><path d="M3 18.5h18"/>', snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>', pnr: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M15 5v14"/>', clip: '<path d="M19 11.5l-7 7a4.6 4.6 0 0 1-6.5-6.5l7.4-7.4a3.1 3.1 0 0 1 4.4 4.4l-7.3 7.3a1.5 1.5 0 0 1-2.2-2.2l6.6-6.6"/>', slash: '<rect x="4.5" y="4.5" width="15" height="15" rx="2.5"/><path d="M14 8.5l-4 7"/>', gh: '<path d="M12 4a8 8 0 0 0-2.5 15.6c.4 0 .5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.2 1.9.9 2.3.7.1-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.2-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.5 7.5 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.2 0 3.1-1.9 3.8-3.6 4 .3.3.6.8.6 1.5v2.3c0 .2.1.5.6.4A8 8 0 0 0 12 4z"/>', shl: '<path d="M12 3.5l7 2.8v5.2c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V6.3z"/><rect x="9.3" y="11" width="5.4" height="4.3" rx=".8"/><path d="M10.5 11v-1.3a1.5 1.5 0 0 1 3 0V11"/>', tick: '<path d="M5 12.5l4.5 4.5L19 7"/>', info: '<circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8v.01"/>', warn: '<path d="M12 4.5l8.5 15h-17z"/><path d="M12 10v4.5M12 17v.01"/>' });
const rb = (s, k) => (s.box || []).includes(k) ? ' rb' : '';
const capCompose = s => `<div class="cpw"><div class="cpc${rb(s, 'comp')}"><div class="cpi"><p>タスクを説明するか、質問を入力してください</p><div class="cpb"><span class="pl${s.menu === 'mode' ? ' on' : ''}">${ci('plus')}</span><i></i>${ci('mic')}${ci('wave')}</div></div><div class="cpr${rb(s, 'row')}"><span>${ci('fold')}Biz${ci('down')}</span><span>${ci('lap')}ローカル${ci('down')}</span><i></i><span class="${s.menu === 'model' ? 'on' : ''}">Opus 5.5 <em>中</em>${ci('down')}</span></div></div>${s.menu === 'mode' ? capMode(s) : s.menu === 'model' ? capModel(s) : ''}</div>`;
const capMode = s => `<div class="cpm m1"><div class="cmi">${ci('clip')}ファイルまたは写真を追加<small>Ctrl+U</small></div><div class="cmi">${ci('fold')}フォルダを追加</div><div class="cmi dim">${ci('gh')}GitHub Issueをインポート</div><div class="cmi">${ci('slash')}スラッシュコマンド</div><div class="cmi">${ci('plug')}プラグイン<small>${ci('chev')}</small></div><div class="cmi sel${rb(s, 'perm')}">${ci('shl')}権限モード<small>自動${ci('chev')}</small></div></div><div class="cpm m2${rb(s, 'modes')}">${[['自動', '低リスクと判断した操作は実行し、それ以外はブロックします。確認はほとんど求めません', 1], ['手動', '編集やほとんどのコマンドの実行前に確認します'], ['編集を承認', '確認なしでプロジェクトのファイルを編集・削除します'], ['プラン', '編集する前に調査し、計画を提示します'], ['権限をバイパス', '危険なコマンドも確認なしで実行します']].map(([a, b, c]) => `<div class="md"><b>${a}</b><em>${b}</em>${c ? ci('tick') : ''}</div>`).join('')}</div>`;
const capModel = s => `<div class="cpm m3${rb(s, 'effort')}"><p>エフォートを高くすると回答がより綿密になりますが、時間がかかり、利用制限の消費も速くなります。</p><div class="cmi">低</div><div class="cmi">中<u>おすすめ</u><small class="tk">${ci('tick')}</small></div><div class="cmi">高</div><div class="cmi">超高</div><div class="cmi">最大<u class="w">${ci('warn')}3.5× 以上の使用量</u></div><hr><div class="cmi uc"><span><b>Ultracode</b><em>大規模なコーディングタスク。Claude がワークフローを計画して実行します。</em></span><i class="tgl off"></i></div></div><div class="cpm m4${rb(s, 'model')}"><p class="h">モデル</p><div class="cmi dim">Opus 5.6 ${ci('info')}</div><div class="cmi">Fable 5.2<small>1</small></div><div class="cmi dim">Sonnet 5.6 ${ci('info')}</div><div class="cmi">Haiku 5.5<small>2</small></div><div class="cmi">Opus 5.5<small class="tk">${ci('tick')}</small></div><hr><div class="cmi sel">エフォート<small>中 ${ci('chev')}</small></div><hr><div class="cmi">他のモデル<small>${ci('chev')}</small></div><hr><p class="h">高速モード</p><div class="cmi">高速モードを有効にする<i class="tgl off"></i></div></div>`;
const capp = s => s.view === 'zoom' ? `<div class="cap zm">${capCompose(s)}</div>` : `<div class="cap${s.m ? ' chat' : ''}"><aside><div class="ctop">${ci('menu')}${ci('side')}${ci('cl')}${ci('cr')}<span class="seg${rb(s, 'sw')}"><i>${ci('chat')}</i><i class="on">${ci('code')}</i></span></div><div class="cnv"><span class="on">${ci('plus')}新規作成</span><span>${ci('search')}検索</span><span>${ci('proj')}プロジェクト<u>ベータ</u></span><span>${ci('lib')}ライブラリ</span><span>${ci('plug')}プラグイン</span><span>${ci('dots3')}その他</span></div><div class="csk">${[92, 52, 72, 92, 52, 72, 92].map(w => `<i style="width:${w}%"></i>`).join('')}</div><div class="cup">アップデートが利用可能です<b>→</b></div></aside><main><div class="cmt"><span>${esc(s.title || '新しいセッション')}</span><i></i>${s.pop ? `<span class="shb rb">共有</span>` : ''}${ci('snow')}<span class="nw">新着情報</span>${ci('pnr')}<span class="wc">–</span><span class="wc">▫</span><span class="wc">✕</span></div>${s.m ? `<div class="cmb">${s.m.map(b => UI[b[0]](b)).join('')}</div>` : ''}${s.blank ? '' : capCompose(s)}</main>${s.ov ? `<div class="cov">${UI[s.ov[0]](s.ov)}</div>` : ''}${s.pop ? `<div class="cpop">${UI[s.pop[0]](s.pop)}</div>` : ''}</div>`;
// ChatGPT アプリ（Codex）の設定とプラグイン（実物と同じ構成）
Object.assign(CI, { phone: '<rect x="7" y="3.5" width="10" height="17" rx="2.2"/><path d="M11 17.5h2"/>', back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', sec: '<path d="M4.5 12.5a4 4 0 0 1 7.5-2M8.5 15.5a3 3 0 1 0 0-6M14 10.5h6v3M18 13.5v2"/><circle cx="8.5" cy="12.5" r="1"/>', pc: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="10" r="2.8"/><path d="M6.8 18a6 6 0 0 1 10.4 0"/>', shd: '<path d="M12 3.5l7 2.8v5.2c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V6.3z"/>', gau: '<path d="M4.5 15.5a7.5 7.5 0 1 1 15 0"/><path d="M12 15.5l3.5-4"/>', crd: '<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M3.5 10.5h17M7 14.5h3"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.3M12 18.2v2.3M3.5 12h2.3M18.2 12h2.3M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6"/>', sun: '<circle cx="12" cy="12" r="3.5"/><path d="M12 3.5v1.5M12 19v1.5M3.5 12H5M19 12h1.5M6 6l1 1M17 17l1 1M6 18l1-1M17 7l1-1"/>', smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 13.5a4 4 0 0 0 7 0M15 9.5v.01"/>', db: '<ellipse cx="12" cy="6.5" rx="7" ry="2.8"/><path d="M5 6.5v11c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-11M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/>', pen: '<path d="M4.5 19.5l1-4 9.5-9.5 3 3-9.5 9.5z"/><path d="M13.5 6.5l3 3"/>', face: '<path d="M5 9a7 7 0 0 1 14 0v6a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z"/><path d="M9.5 12v.01M14.5 12v.01"/>', copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>', at: '<circle cx="12" cy="12" r="3.5"/><path d="M15.5 12v1.3a2.5 2.5 0 0 0 5 0V12a8.5 8.5 0 1 0-3.4 6.8"/>', grid4: '<circle cx="8" cy="8" r="2.6"/><circle cx="16" cy="8" r="2.6"/><circle cx="8" cy="16" r="2.6"/><circle cx="16" cy="16" r="2.6"/>', ext: '<path d="M8 16L16 8M9.5 8H16v6.5"/>' });
const GNAV = [['h', 'プロフィール'], ['prof'], ['h', 'アカウント'], ['sec', 'セキュリティとログイン'], ['pc', 'アカウント'], ['pc', 'ペアレンタルコントロール'], ['pc', '信頼できる連絡先'], ['shd', '安全とウェルビーイング'], ['gau', '使用状況'], ['crd', '請求'], ['h', 'アプリ'], ['gear', '一般'], ['sun', '外観'], ['note', '通知'], ['mic', '音声'], ['smile', 'パーソナライズ'], ['db', 'データコントロール'], ['phone', '接続']];
const GC = {
  title: ([, t, d]) => `<div class="gtt"><b>${T(t)}</b><em>${T(d)}</em></div>`,
  tabs: ([, l]) => `<div class="gtb">${l.map((x, i) => `<i${i ? '' : ' class="on"'}>${x}</i>`).join('')}</div>`,
  h: ([, t, d]) => `<div class="gh"><b>${T(t)}</b>${d ? `<em>${T(d)}</em>` : ''}</div>`,
  row: ([, t, d, c, i]) => { const bx = /^box/.test(c || ''); if (bx) c = c.slice(4); return `<div class="grow${bx ? ' rb' : ''}">${i ? ci(i) : ''}<div><b>${T(t)}</b>${d ? `<em>${T(d)}</em>` : ''}</div>${c ? (c === 'qr' ? `<span class="gqr">${qrs()}</span>` : c === 'on' || c === 'off' ? `<i class="gtg ${c}"></i>` : c.startsWith('red:') ? `<span class="gbt red">${esc(c.slice(4))}</span>` : `<span class="gbt">${esc(c)}</span>`) : ''}</div>`; },
  sk: ([, c]) => `<div class="grow"><div><i class="gsk"></i></div>${c ? `<span class="gbt">${esc(c)}</span>` : ''}</div>`,
  meter: ([, t, a, b, pct, box]) => `<div class="gmt${box ? ' rb' : ''}"><b>${T(t)}</b><div><em>${T(a)}</em><em>${T(b)}</em></div><span><i style="width:${pct}%"></i></span></div>`,
};
const gset = s => `<div class="gsw"><nav><span class="gbk">${ci('back')}アプリに戻る</span><span class="gs">${ci('search')}検索</span><div class="gnl">${GNAV.map(([a, b]) => a === 'h' ? `<p>${b}</p>` : a === 'prof' ? '<span class="gpf"><i></i><i></i></span>' : `<span class="${b === s.on ? 'on' : ''}${(s.navbox || '') === b ? ' rb' : ''}">${ci(a)}${b}</span>`).join('')}</div></nav><div class="gsc"><div>${s.c.map(b => GC[b[0]](b)).join('')}</div></div></div>`;
const gplug = s => `<div class="gpw"><aside><span class="lg">${ic('openai')}</span>${['pen', 'face', 'copy', 'at', 'grid4'].map(x => `<span${x === 'at' ? ' class="on"' : ''}>${ci(x)}</span>`).join('')}</aside><div class="gpm"><div class="gpt"><b>プラグイン</b><span class="gs">${ci('search')}プラグインを検索</span><span class="gadd">追加 ${ci('down')}</span></div><div class="gpt2"><span class="gtb"><i class="on">プラグイン</i><i>スキル</i></span><i></i><small>管理 ${ci('ext')}</small><small class="sep"></small>${ci('filt')}</div>${s.c.map(([h, l]) => `<p class="gph">${h} ${ci('chev')}</p><div class="gpg">${l.map(([i, t, d, a]) => `<div class="gpi"><span class="gic">${ic(i)}</span><div><b>${esc(t)}</b><em>${esc(d)}</em></div><span class="ga${a === 'box' ? ' rb' : ''}">${a === 'dots' ? ci('dots3') : ci('plus')}</span></div>`).join('')}</div>`).join('')}</div></div>`;
// ChatGPT アプリの Codex（左の細い列は実物のプラグイン画面と同じ）
Object.assign(CI, { cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>' });
const cxRail = on => `<aside class="cxrl"><span class="lg">${ic('openai')}</span>${['pen', 'face', 'copy', 'at', 'cal', 'grid4'].map(x => `<span${x === on ? ' class="on"' : ''}>${ci(x)}</span>`).join('')}</aside>`;
const cxComp = s => `<div class="cxco"><div class="cxin${rb(s, 'comp')}"><p>何でもどうぞ</p><div class="cxbr"><span class="pl">${ci('plus')}</span>${cxv.map((x, i) => `<span class="cxch${rb(s, 'c' + i)}${s.menu === 'appr' && i === 2 ? ' on' : ''}">${esc(x)}${ci('down')}</span>`).join('')}<i></i>${ci('mic')}<span class="snd">${ci('up')}</span></div></div>${s.menu === 'appr' ? `<div class="cpm cxmn${rb(s, 'menu')}">${[['承認を求める', 'フォルダの外やネットに出る前に聞く', 1], ['代わりに承認', '別の AI が確かめて進める'], ['フルアクセス', '確かめずに進める。使わない']].map(([a, b, c]) => `<div class="md"><b>${a}</b><em>${b}</em>${c ? ci('tick') : ''}</div>`).join('')}</div>` : ''}</div>`;
const cxa = s => s.view === 'zoom' ? `<div class="cxa zm">${cxComp(s)}</div>` : `<div class="cxa">${cxRail(s.rail)}<div class="cxm"><div class="cxt">${s.sw ? `<span class="cxsw rb"><i>ChatGPT</i><i class="on">Codex</i></span>` : ''}<span class="ttl">${esc(s.title || '')}</span><i></i>${s.pop ? '<span class="shb rb">共有</span>' : ''}</div>${s.m ? `<div class="cmb">${s.m.map(b => UI[b[0]](b)).join('')}</div>` : `<div class="cxh">${s.hello ? '何に取り組みますか？' : ''}</div>`}${cxComp(s)}</div>${s.ov ? `<div class="cov">${UI[s.ov[0]](s.ov)}</div>` : ''}${s.pop ? `<div class="cpop">${UI[s.pop[0]](s.pop)}</div>` : ''}</div>`;
const UI = {
  me: ([, t]) => me(t), ai: ([, t]) => ai(t), mini: () => mini,
  hello: () => hello,
  inp: ([, t, on, v]) => inp(t || (CX ? '何でもどうぞ' : 'Claude にやってほしいことを書く'), { v: v || (CX ? cxv : ['Local', 'フォルダ', 'Auto', 'Opus 5.5']), on }),
  tabs: ([, l, on]) => `<div class="tg">${l.map((x, i) => `<span${i === on ? ' class="on"' : ''}>${esc(x)}</span>`).join('')}</div>`,
  // 窓：見出し・✕・中身・下のボタン（本物の設定の窓と同じ形）
  menu: ([, h, l, on, b]) => h ? dlg(h, `<div class="rd">${l.map(([x, d], i) => `<div${i === on ? ' class="on"' : ''}><i></i><span><b>${T(x)}</b>${d ? `<em>${T(d)}</em>` : ''}</span></div>`).join('')}</div>`, b)
    : `<div class="pop">${l.map(([x, d], i) => `<div${i === on ? ' class="on"' : ''}><span><b>${T(x)}</b>${d ? `<em>${T(d)}</em>` : ''}</span>${i === on ? '<i class="tick"></i>' : ''}</div>`).join('')}</div>`,
  set: ([, h, nav, on, rows]) => `<div class="dlg st"><div class="dh"><b>${T(h)}</b><i>✕</i></div><div class="sb"><nav>${nav.map(([i, t], j) => `<span${j === on ? ' class="on"' : ''}>${si(i)}${esc(t)}</span>`).join('')}</nav><div class="sc"><p class="sh">${esc(nav[on][1])}</p>${rows.map(([l, d, c, i]) => c === 'h' ? `<p class="sh2">${T(l)}</p>` : `<div class="sr">${i ? ic(i) : ''}<div><b>${T(l)}</b>${d ? `<em>${T(d)}</em>` : ''}</div>${c === 'on' || c === 'off' ? `<i class="tgl ${c}"></i>` : c === 'qr' ? qrs() : /^bar:/.test(c) ? `<span class="bar"><i style="width:${c.slice(4)}%"></i></span><span class="pct">${c.slice(4)}%</span>` : /^red:/.test(c) ? `<span class="btn red">${esc(c.slice(4))}</span>` : c ? `<span class="btn">${esc(c)}</span>` : ''}</div>`).join('')}</div></div></div>`,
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
    return cw(m.length ? m.map(b => UI[b[0]](b)).join('') : hello + inp(CX ? '何でもどうぞ' : 'Claude にやってほしいことを書く', { v: CX ? cxv : ['Local', 'フォルダ', 'Auto', 'Opus 5.5'] }), s.tab, s.side, d.length ? `<div class="ov">${d.map(b => UI[b[0]](b)).join('')}</div>` : ''); },
  cset: s => cset(s),
  capp: s => capp(s),
  gset: s => gset(s),
  cxa: s => cxa(s),
  gplug: s => gplug(s),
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
