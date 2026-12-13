// THE P&L SCREEN (owner 2026-12-13, drawing "B" approved: "haz la B … debo ver loads por mes por quarter … lo más relevante para un CFO").
// It only draws: the numbers come from collections-search (view "pnl") and are added up by js/pnl-math.js. Nothing is written from here.
(function (root) {
  const M = root.pnlMath;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const usd = (n) => (n < -0.004 ? '−$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const short = (n) => (n < -0.5 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
  const k = (n) => { const s = n < -0.5 ? '−$' : '$', a = Math.abs(n); return a >= 1e6 ? s + (a / 1e6).toFixed(2) + 'M' : a >= 1000 ? s + (a / 1000).toFixed(1) + 'k' : s + Math.round(a); };
  const pct = (a, b) => (b ? (a / b * 100).toFixed(1) + '%' : '—');
  const dName = (d) => (d ? new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }) : '—');
  const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
  const empty = (t) => `<div class="empty">${t}</div>`;
  const pill = { final: '<span class="payment-badge ok">Final</span>', est: '<span class="payment-badge due-soon">Estimated</span>', way: '<span class="payment-badge active">On the way</span>' };

  // THE BUENTRADE LOOK OF THE CHARTS (owner 2026-12-13: "las graficas no tienen diseno buentrade mejoralo"): the same recipe as the boxes and pills of the
  // OS — a glass fill in the hue, its own border, a bright edge; figures in pills of the same hue. Gradients live once in pnl.html (#bt-…).
  const HUE = { blue: '#5AAAFF', green: '#3FCB7E', red: '#FF9C8A', amber: '#FFC876' };
  // the system's stat card (css/bt-ui.css): colour is the meaning — blue a figure, green money kept, amber waiting, red a cost
  const TONE = { [HUE.blue]: 'blue', [HUE.green]: 'ok', [HUE.red]: 'danger', [HUE.amber]: 'warn' };
  const ICON = { check: '<path d="M20 6 9 17l-5-5"/>', blue: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>', ok: '<path d="M12 3v18M16.5 7.5c-.6-1.4-2.3-2.2-4.5-2.2-2.6 0-4.3 1.2-4.3 3s1.5 2.5 4.3 3.1c2.8.6 4.5 1.4 4.5 3.2s-1.8 3-4.5 3c-2.3 0-4.1-.9-4.7-2.4"/>', danger: '<path d="M12 5v14M19 12l-7 7-7-7"/>', warn: '<rect x="1" y="7" width="15" height="10" rx="1"/><path d="M16 10h3.5L22 14v3h-6z"/><circle cx="6" cy="19" r="2"/><circle cx="17.5" cy="19" r="2"/>' };
  const statCard = (tone, name, value, sub, icon, extra) => `<div class="stat-card ${tone}"><div class="stat-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon}</svg></div><div style="min-width:0;flex:1;"><div class="stat-value">${value}</div><div class="stat-label">${name}</div><div class="muted mono sub">${sub}</div>${extra || ''}</div></div>`;
  const toneOf = (v) => (v < 0 ? 'red' : 'green');
  function glass(x, y, w, h, tone, down) {
    if (h < 9) return `<rect x="${x}" y="${y}" width="${w}" height="${Math.max(3, h)}" rx="1.5" fill="${HUE[tone]}"/>`;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="url(#bt-${tone})" stroke="${HUE[tone]}" stroke-opacity=".55" stroke-width="1.5"/><rect x="${x + 7}" y="${down ? y + h - 2.5 : y - .5}" width="${Math.max(0, w - 14)}" height="3" rx="1.5" fill="${HUE[tone]}"/>`;
  }
  function tag(cx, cy, text, tone) {
    const w = String(text).length * 7.1 + 14;
    return `<rect x="${cx - w / 2}" y="${cy - 10}" width="${w}" height="19" rx="9.5" fill="#0E2547" stroke="${HUE[tone]}" stroke-opacity=".6"/><text x="${cx}" y="${cy + 3.5}" text-anchor="middle" fill="${HUE[tone]}" font-size="11" font-weight="700">${text}</text>`;
  }
  const axis = (cx, cy, text) => `<text x="${cx}" y="${cy}" text-anchor="middle" fill="rgba(214,230,255,.6)" font-size="8.5" letter-spacing=".8">${String(text).toUpperCase()}</text>`;
  const grid = (W, y0, y1) => [0, .5, 1].map((f) => `<line x1="0" x2="${W}" y1="${y0 + (y1 - y0) * f}" y2="${y0 + (y1 - y0) * f}" stroke="rgba(120,180,255,.09)"/>`).join('');

  const VIEWS = [['overview', 'Overview'], ['loads', 'Loads'], ['statement', 'Statement'], ['cash', 'Cash'], ['partners', 'Customers & plants'], ['flow', 'Money flow']];
  const S = { view: 'overview', g: 'month', period: 'all', open: null, field: 'client', pct: false, node: 'ebitda', touched: false };
  let DATA = null, P = [], T = null; // data, its periods, the totals of the period on screen

  // ---------- frame ----------
  function frame() {
    P = M.byPeriod(DATA, S.g);
    const withData = P.filter((b) => b.n || b.expenses || b.adjust);
    if (S.period !== 'all' && !withData.some((b) => b.key === S.period)) S.period = 'all';
    T = S.period === 'all' ? M.total(P) : P.find((b) => b.key === S.period);
    $('pnlTabs').innerHTML = VIEWS.map(([v, n]) => `<button type="button" data-view="${v}" class="seg-btn ${S.view === v ? 'active' : ''}">${n}</button>`).join('');
    $('pnlBy').innerHTML = [['month', 'Month'], ['quarter', 'Quarter'], ['year', 'Year']].map(([v, n]) => `<button type="button" data-g="${v}" class="seg-btn ${S.g === v ? 'active' : ''}">${n}</button>`).join('');
    $('pnlPeriods').innerHTML = [['all', 'All'], ...withData.map((b) => [b.key, M.periodLabel(b.key)])].map(([v, n]) => `<button type="button" data-period="${v}" class="seg-btn ${S.period === v ? 'active' : ''}">${n}</button>`).join('');
    const miss = M.noCost(DATA);
    $('pnlWarn').innerHTML = miss.length ? `<div class="warn-note">Not counted, no cost on file: ${miss.map((l) => esc(l.order)).join(', ')}</div>` : '';
    $('pnlBody').innerHTML = '';
    ({ overview, loads, statement, cash, partners, flow })[S.view]();
  }

  // ---------- shared pieces ----------
  function tiles() {
    const way = M.onTheWay(DATA), series = (f) => P.map(f);
    const spark = (vals, color) => { if (vals.filter((v) => v).length < 3) return ''; const hi = Math.max(...vals, 1), lo = Math.min(...vals, 0);
      return `<svg viewBox="0 0 120 22" width="100%" height="22" preserveAspectRatio="none"><polyline points="${vals.map((v, i) => (i / (vals.length - 1) * 116 + 2) + ',' + (20 - (v - lo) / (hi - lo || 1) * 18)).join(' ')}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`; };
    const K = [
      ['EBITDA', short(T.ebitda), `${pct(T.ebitda, T.sale)} margin · adj. ${short(T.adj)}`, series((b) => b.ebitda), HUE.green, 'main'],
      ['Sales', k(T.sale), `${T.n} load${T.n === 1 ? '' : 's'} delivered`, series((b) => b.sale), HUE.blue],
      ['Gross margin', pct(T.gross, T.sale), short(T.gross), series((b) => b.gross), HUE.blue],
      ['Profit per load', T.n ? short(T.profit / T.n) : '—', T.lbs ? `${(T.profit / T.lbs * 100).toFixed(1)}¢ per lb` : '', series((b) => (b.n ? b.profit / b.n : 0)), HUE.blue],
      ['Factoring cost', pct(T.financing, T.sale), short(T.financing), series((b) => b.financing), HUE.red],
      ['On the way', k(M.sum(way, (l) => l.sale)), `${way.length} load${way.length === 1 ? '' : 's'} · ${k(M.sum(way, (l) => l.profit))} planned`, [], HUE.amber],
    ];
    return `<div class="stats-row pr-cards">${K.map((t) => statCard(TONE[t[4]], t[0], t[1], t[2], t[5] === 'main' ? ICON.check : ICON[TONE[t[4]]], spark(t[3], t[4]))).join('')}</div>`;
  }

  function bridge() {
    if (!T.n && !T.expenses) return empty('Nothing delivered or spent in this period');
    let run = 0;
    const S2 = [['Gross margin', T.gross, 1, 'blue'], ['Freight', -T.freight], ['Customs', -T.customs], ['Other', -T.other], ['Factoring', -T.financing], ['Adjustments', T.adjust], ['Load profit', T.profit, 1, 'blue'], ['Expenses', -T.expenses], ['EBITDA', T.ebitda, 1, toneOf(T.ebitda)]]
      .filter((s) => s[2] || Math.abs(s[1]) > 0.004)
      .map(([name, v, tot, tone]) => { if (tot) { run = v; return { name, v, a: 0, b: v, tone }; } const a = run; run = M.c2(run + v); return { name, v, a, b: run, tone: toneOf(v) }; });
    const W = 640, H = 290, hi = Math.max(...S2.map((s) => Math.max(s.a, s.b)), 1), lo = Math.min(0, ...S2.map((s) => Math.min(s.a, s.b))), y = (v) => 30 + (hi - v) / (hi - lo) * (H - 64), step = W / S2.length, bw = Math.min(56, step - 16);
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="EBITDA bridge">${grid(W, y(hi), y(lo))}` + S2.map((s, i) => { const x = i * step + (step - bw) / 2, top = Math.min(y(s.a), y(s.b)), h = Math.max(3, Math.abs(y(s.a) - y(s.b)));
      return `<g data-tip="${s.name}: ${usd(s.v)}\n${pct(Math.abs(s.v), T.sale)} of sales">${glass(x, top, bw, h, s.tone, s.v < 0)}${i < S2.length - 1 ? `<line x1="${x + bw}" x2="${x + step}" y1="${y(s.b)}" y2="${y(s.b)}" stroke="rgba(232,181,76,.55)" stroke-dasharray="3 3"/>` : ''}${tag(x + bw / 2, top - 14, k(s.v), s.tone)}${axis(x + bw / 2, H - 8, s.name)}</g>`; }).join('') + '</svg>';
  }

  function attention() {
    const A = [], line = M.cashLine(DATA);
    line.filter((e) => !e.done && e.amount < 0).slice(0, 3).forEach((e) => { const d = days(DATA.today, e.date);
      A.push([d <= 3 ? HUE.red : HUE.amber, short(-e.amount), `${esc(e.label)} · ${esc(e.order)} · ${d < 0 ? -d + ' days late' : d === 0 ? 'today' : 'in ' + d + ' day' + (d === 1 ? '' : 's')} (${dName(e.date)})`]); });
    const low = M.lowestAhead(line);
    if (low && low.balance < 0) A.push([HUE.red, short(low.balance), `Cash goes this low on ${dName(low.date)}, until the money comes back`]);
    const top = M.ranking(DATA, T.loads, 'client')[0];
    if (top && T.profit > 0 && top.profit > 0) { const s = top.profit / T.profit; A.push([s > 0.5 ? HUE.amber : HUE.blue, Math.round(s * 100) + '%', `of load profit comes from one customer: ${esc(top.name)}`]); }
    const q = T.loads.filter((l) => l.qt);
    if (q.length) { const d = M.c2(M.sum(q, (l) => l.profit) - M.sum(q, (l) => l.qt.profit)); A.push([d < 0 ? HUE.amber : HUE.green, (d > 0 ? '+' : '') + short(d), 'real profit against what the QT planned']); }
    return A.map((a) => `<div class="al stat-card ${TONE[a[0]]}"><b class="stat-value">${a[1]}</b><span>${a[2]}</span></div>`).join('') || empty('Nothing needs you');
  }

  function curve() {
    const line = M.cashLine(DATA);
    if (!line.length) return empty('No money has moved yet');
    // the last 75 days and everything ahead; what came before is the starting point
    const from = new Date(Date.parse(DATA.today) - 75 * 86400000).toISOString().slice(0, 10);
    const at = (e) => (e.done || e.date >= DATA.today ? e.date : DATA.today);
    const moves = line.filter((e) => !e.done || e.date >= from), start = M.c2(moves[0].balance - moves[0].amount), pts = [];
    moves.forEach((e) => { const last = pts[pts.length - 1], one = `${e.label} ${e.order}: ${e.amount > 0 ? '+' : ''}${usd(e.amount)}`;
      if (last && at(last) === at(e) && last.done === e.done) { last.amount = M.c2(last.amount + e.amount); last.balance = e.balance; last.what.push(one); }
      else pts.push({ ...e, what: [one] }); });
    const W = 1180, H = 260, pad = 56, all = [...pts.map(at), DATA.today].map((d) => Date.parse(d)), t0 = Math.min(...all), t1 = Math.max(...all);
    const hi = Math.max(0, start, ...pts.map((p) => p.balance)), lo = Math.min(0, start, ...pts.map((p) => p.balance));
    const x = (d) => pad + (Date.parse(d) - t0) / (t1 - t0 || 1) * (W - pad * 2), y = (v) => 40 + (hi - v) / (hi - lo || 1) * (H - 90);
    let path = `M${x(at(pts[0]))},${y(0)}V${y(start)}`, segs = '', px = x(at(pts[0])), py = y(start);
    pts.forEach((p) => { segs += `<path d="M${px},${py}H${x(at(p))}V${y(p.balance)}" fill="none" stroke="${HUE.blue}" stroke-width="2.5" stroke-linejoin="round" ${p.done ? '' : 'stroke-dasharray="6 5" opacity=".75"'}/>`; path += `H${x(at(p))}V${y(p.balance)}`; px = x(at(p)); py = y(p.balance); });
    path += `H${W - pad}V${y(0)}Z`;
    const labels = pts.length <= 10;
    const worst = M.lowestAhead(line), low = worst && pts.find((p) => !p.done && p.balance === worst.balance);
    const dots = pts.map((p, i) => { const tone = toneOf(p.balance), cx = x(at(p)), cy = y(p.balance);
      return `<g data-tip="${dName(p.date)}\n${p.what.map(esc).join('\n')}\nRunning total ${usd(p.balance)}${p.done ? '' : '\n(not happened yet)'}"><circle cx="${cx}" cy="${cy}" r="11" fill="transparent"/><circle cx="${cx}" cy="${cy}" r="7.5" fill="url(#bt-${tone})" stroke="${HUE[tone]}" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="3" fill="${p.done ? HUE[tone] : '#0E2547'}"/>${labels || p === low || i === pts.length - 1 ? tag(cx, cy + (p.amount > 0 ? -20 : 22), k(p.balance), tone) : ''}${labels ? axis(cx, H - (i % 2 ? 3 : 17), dName(p.date)) : ''}</g>`; }).join('');
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Running money of the loads"><clipPath id="neg"><rect x="0" y="${y(0)}" width="${W}" height="${H}"/></clipPath><clipPath id="pos"><rect x="0" y="0" width="${W}" height="${y(0)}"/></clipPath>${grid(W, y(hi), y(lo))}<path d="${path}" fill="url(#bt-red)" clip-path="url(#neg)"/><path d="${path}" fill="url(#bt-green)" clip-path="url(#pos)"/><line x1="${pad - 30}" x2="${W - pad + 30}" y1="${y(0)}" y2="${y(0)}" stroke="rgba(214,230,255,.35)"/>${segs}<line x1="${x(DATA.today)}" x2="${x(DATA.today)}" y1="24" y2="${H - 36}" stroke="#E8B54C" stroke-dasharray="3 4"/>${tag(x(DATA.today), 14, 'TODAY', 'amber')}${dots}</svg>`;
  }
  const lowPill = () => { const low = M.lowestAhead(M.cashLine(DATA)); return low ? `<span class="payment-badge ${low.balance < 0 ? 'overdue' : 'ok'}">lowest ahead ${short(low.balance)} on ${dName(low.date)}</span>` : ''; };

  const ROWS = [['Sales', 'sale', 1, 'b'], ['Product · plant', 'cost', -1], ['Gross margin', 'gross', 1, 'b'], ['Freight', 'freight', -1], ['Customs', 'customs', -1], ['Other charges', 'other', -1], ['Factoring', 'financing', -1], ['Adjustments', 'adjust', 1], ['Load profit', 'profit', 1, 'b'], ['General expenses', 'expenses', -1], ['EBITDA', 'ebitda', 1, 'b'], ['Adj. EBITDA (factoring as financing)', 'adj', 1]];
  const shown = (boxes) => ROWS.filter(([, key]) => !['other', 'adjust'].includes(key) || boxes.some((b) => Math.abs(b[key]) > 0.004));
  const money = (v) => (Math.abs(v) > 0.004 ? short(v) : '—');

  // the Overview's statement: the period on screen beside the one before it
  function compare() {
    const live = P.filter((b) => b.n || b.expenses);
    const cur = S.period === 'all' ? live[live.length - 1] : T;
    if (!cur) return empty('Nothing delivered or spent yet');
    const i = P.findIndex((b) => b.key === cur.key), prev = i > 0 && (P[i - 1].n || P[i - 1].expenses) ? P[i - 1] : null, all = M.total(P);
    return `<table><thead><tr><th>Line</th><th>${M.periodLabel(cur.key)}</th><th>${prev ? M.periodLabel(prev.key) : 'Previous'}</th><th>Change</th><th>All</th><th>% sales</th></tr></thead><tbody>${shown([cur, all]).map(([name, key, sg, cls]) => { const a = cur[key] * sg, b = prev ? prev[key] * sg : 0, d = M.c2(a - b);
      return `<tr class="${cls || ''}"><td>${name}</td><td>${money(a)}</td><td>${prev ? money(b) : '—'}</td><td class="${!prev ? '' : d >= 0 ? 'up' : 'dn'}">${prev ? (d > 0 ? '▲ ' : d < 0 ? '▼ ' : '') + short(Math.abs(d)) : '—'}</td><td>${money(all[key] * sg)}</td><td>${pct(Math.abs(all[key]), all.sale)}</td></tr>`; }).join('')}</tbody></table>`;
  }

  function ladder() {
    const R = [['Gross margin', T.gross], ['Load margin', T.profit], ['EBITDA margin', T.ebitda]], max = Math.max(1, T.gross);
    return R.map(([n, v]) => `<div class="lad" data-tip="${n}: ${usd(v)} of ${usd(T.sale)} sold"><div class="h"><span>${n}</span><b class="payment-badge ${v < 0 ? 'overdue' : 'ok'}">${pct(v, T.sale)}</b></div><div class="bar"><i style="width:${Math.max(0, v) / max * 100}%"></i></div></div>`).join('');
  }

  // columns of one figure, one per period
  function columns(boxes, value, tone, fmt, tipName, width) {
    const W = width || 560, H = 200, vals = boxes.map(value), hi = Math.max(1, ...vals), lo = Math.min(0, ...vals), y = (v) => 30 + (hi - v) / (hi - lo) * (H - 56), step = W / boxes.length, bw = Math.min(58, step * 0.55);
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${tipName} by period">${grid(W, y(hi), y(lo))}` + boxes.map((b, i) => { const v = vals[i], x = i * step + (step - bw) / 2, t = v < 0 ? 'red' : tone, top = Math.min(y(v), y(0));
      return `<g class="hit" data-period="${b.key}" data-tip="${M.periodLabel(b.key, true)}\n${tipName}: ${fmt(v)}" opacity="${S.period === 'all' || S.period === b.key ? 1 : 0.35}"><rect x="${i * step}" y="0" width="${step}" height="${H}" fill="transparent"/>${v ? glass(x, top, bw, Math.max(3, Math.abs(y(v) - y(0))), t, v < 0) : ''}${boxes.length <= 14 ? `${v ? tag(x + bw / 2, top - 14, fmt(v), t) : axis(x + bw / 2, y(0) - 8, '—')}${axis(x + bw / 2, H - 5, M.periodLabel(b.key).replace(/ \d{4}$/, ''))}` : ''}</g>`; }).join('') + `<line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="rgba(214,230,255,.28)"/></svg>`;
  }

  // closed, delivered, on the way and general expenses, month by month (owner 2026-12-13: "pero no estan en el nuevo modulo"): the very block of
  // Pay & Receive (js/pr-month.js), so both screens can never say different things
  function monthBlock() {
    const loads = DATA.loads.map((l) => ({ order: l.order, client: l.client, state: l.state === 'way' ? 'way' : l.state === 'final' ? 'closed' : 'delivered', profit: l.profit, delivered: l.state === 'way' ? null : l.date, adjustments: l.later || [] }));
    return root.prMonth ? root.monthHtml(root.prMonth(loads, DATA.expenses)) : '';
  }
  function accountantFile() {
    const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""').replace(/^([=+\-@])(?!\d)/, "'$1")}"`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + M.accountantRows(DATA).map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    a.download = `BuenTrade_accounts_${DATA.today}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function toast(title, detail, bad) {
    const el = document.createElement('div'); el.className = 'toast' + (bad ? ' error' : '');
    el.innerHTML = `<span class="toast-text"><b>${esc(title)}</b>${detail ? esc(detail) : ''}</span>`;
    $('toastStack').appendChild(el); setTimeout(() => el.remove(), bad ? 7000 : 5000);
  }

  // ---------- views ----------
  const card = (title, body, extra, cls) => `<div class="card ${cls || ''}"><h2>${title}${extra ? extra : ''}</h2>${body}</div>`;
  const note = (t) => `<span class="k">${t}</span>`;

  function overview() {
    $('pnlBody').innerHTML = tiles() + monthBlock()
      + `<div class="g2">${card('EBITDA bridge', bridge(), note('from gross margin'))}${card('Attention', attention(), note('today'))}</div>`
      + card('Cash curve · money of the loads', curve(), lowPill())
      + `<div class="g2">${card('Income statement', `<div class="scroll">${compare()}</div>`, T.estimated ? '<span class="payment-badge due-soon">Estimated</span>' : '')}<div>${card('Margin ladder', ladder())}${card('Load profit by ' + S.g, columns(P, (b) => b.profit, 'green', k, 'Load profit'))}</div></div>`;
  }

  const loadRow = (l) => `<tr class="det"><td>${esc(l.order)} · ${esc(l.client)}</td><td class="tx">${esc(l.product)}</td><td>${dName(l.date)}</td><td>${money(l.sale)}</td><td>${l.profit === null ? '—' : money(l.profit)}</td><td>${l.profit === null ? '—' : pct(l.profit, l.sale)}</td><td>${pill[l.state]}</td></tr>`;

  function loads() {
    const live = P.filter((b) => b.n || b.expenses), rows = S.period === 'all' ? live : [T], all = M.total(rows), way = M.onTheWay(DATA).slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const head = ['Period', 'Loads', 'Pounds', 'Sales', 'Load profit', 'Margin', 'Profit per load', 'Expenses', 'EBITDA'];
    const cells = (b) => `<td>${b.n}</td><td>${b.lbs ? Math.round(b.lbs).toLocaleString('en-US') : '—'}</td><td>${money(b.sale)}</td><td>${money(b.profit)}</td><td>${pct(b.profit, b.sale)}</td><td>${b.n ? money(b.profit / b.n) : '—'}</td><td>${b.expenses ? '−' + short(b.expenses) : '—'}</td><td>${money(b.ebitda)}</td>`;
    const table = rows.length ? `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.slice().reverse().map((b) => {
      const open = S.open === b.key || (S.period !== 'all');
      return `<tr class="row" data-open="${b.key}"><td>${open ? '▾' : '▸'} ${M.periodLabel(b.key, true)}${b.estimated ? ' <span class="payment-badge due-soon">Estimated</span>' : ''}</td>${cells(b)}</tr>`
        + (open ? `<tr class="sub"><td colspan="${head.length}"><table><thead><tr><th>Load · customer</th><th>Product</th><th>Delivered</th><th>Sales</th><th>Profit</th><th>Margin</th><th>State</th></tr></thead><tbody>${b.loads.map(loadRow).join('') || `<tr class="det"><td colspan="7">No load delivered in this period</td></tr>`}</tbody></table></td></tr>` : '');
    }).join('')}${rows.length > 1 ? `<tr class="b"><td>Total</td>${cells(all)}</tr>` : ''}</tbody></table>` : empty('No delivered load yet');
    $('pnlBody').innerHTML = `<div class="g3">${card('Loads delivered', columns(P, (b) => b.n, 'blue', (v) => String(Math.round(v)), 'Loads', 380))}${card('Load profit', columns(P, (b) => b.profit, 'green', k, 'Load profit', 380))}${card('Sales', columns(P, (b) => b.sale, 'blue', k, 'Sales', 380))}</div>`
      + card('Loads by ' + S.g, `<div class="scroll">${table}</div>`, note('touch a line to open its loads'))
      + card('On the way · not profit yet', way.length ? `<div class="scroll"><table><thead><tr><th>Load · customer</th><th>Product</th><th>Expected</th><th>Sales</th><th>QT profit</th><th>Margin</th><th>State</th></tr></thead><tbody>${way.map(loadRow).join('')}<tr class="b"><td>Total · ${way.length}</td><td></td><td></td><td>${money(M.sum(way, (l) => l.sale))}</td><td>${money(M.sum(way, (l) => l.profit))}</td><td>${pct(M.sum(way, (l) => l.profit), M.sum(way, (l) => l.sale))}</td><td></td></tr></tbody></table></div>` : empty('Nothing on the way'));
  }

  function statementCols() {
    const live = P.filter((b) => b.n || b.expenses || b.adjust), cols = (S.period === 'all' ? live.slice(-12) : [T]);
    return { cols, all: M.total(S.period === 'all' ? live : [T]) };
  }
  function statement() {
    const { cols, all } = statementCols();
    if (!cols.length) { $('pnlBody').innerHTML = card('Income statement', empty('Nothing delivered or spent yet')); return; }
    const many = cols.length > 1;
    const cell = (b, key, sg) => (S.pct ? pct(Math.abs(b[key]), b.sale) : money(b[key] * sg));
    $('pnlBody').innerHTML = card('Income statement by ' + S.g, `<div class="scroll"><table><thead><tr><th>Line</th>${cols.map((b) => `<th>${M.periodLabel(b.key)}${b.estimated ? ' *' : ''}</th>`).join('')}${many ? '<th>Total</th>' : ''}</tr></thead><tbody>${shown([all, ...cols]).map(([name, key, sg, cls]) => `<tr class="${cls || ''}"><td>${name}</td>${cols.map((b) => `<td>${cell(b, key, sg)}</td>`).join('')}${many ? `<td>${cell(all, key, sg)}</td>` : ''}</tr>`).join('')}</tbody></table></div><div class="k foot">* estimated: a load of the period is not closed yet</div>`,
      `<span class="tools"><button class="btn secondary small" data-pct="1">${S.pct ? 'Show dollars' : 'Show % of sales'}</button><button class="btn secondary small" data-csv="1">Download</button></span>`)
      + card('General expenses', all.expenseList.length ? `<table><thead><tr><th>What</th><th>Paid</th><th>Amount</th></tr></thead><tbody>${all.expenseList.map((e) => `<tr><td>${esc(e.note)}</td><td>${dName(e.date)}</td><td>${usd(e.amount)}</td></tr>`).join('')}</tbody></table>` : empty('No general expense in this period'), '<button class="btn secondary small" onclick="prAct(\'general_expense\',\'\',\'margin\')">Add general expense</button>');
  }
  function download() {
    const { cols, all } = statementCols();
    const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""').replace(/^([=+\-@])(?!\d)/, "'$1")}"`;
    const rows = [['Line', ...cols.map((b) => M.periodLabel(b.key)), 'Total'], ...shown([all, ...cols]).map(([name, key, sg]) => [name, ...cols.map((b) => M.c2(b[key] * sg)), M.c2(all[key] * sg)]), [], ['Load', 'Customer', 'Plant', 'Product', 'Delivered', 'State', 'Sales', 'Profit'], ...all.loads.map((l) => [l.order, l.client, l.plant, l.product, l.date, l.state === 'final' ? 'Final' : 'Estimated', l.sale, l.profit])];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + rows.map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    a.download = `BuenTrade_PnL_${DATA.today}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  function cash() {
    const line = M.cashLine(DATA), pend = line.filter((e) => !e.done);
    const into = M.sum(pend.filter((e) => e.amount > 0), (e) => e.amount), out = -M.sum(pend.filter((e) => e.amount < 0), (e) => e.amount), moved = M.sum(line.filter((e) => e.done), (e) => e.amount);
    const low = M.lowestAhead(line);
    const tile = (n, v, sub, tone) => statCard({ blue: 'blue', green: 'ok', amber: 'warn', red: 'danger' }[tone], n, v, sub, ICON[{ blue: 'blue', green: 'ok', amber: 'warn', red: 'danger' }[tone]]);
    const rows = (list) => list.map((e) => `<tr class="${e.done ? 'muted' : ''}"><td>${dName(e.date)}</td><td class="tx">${esc(e.label)}</td><td>${esc(e.order) || '—'}</td><td class="up">${e.amount > 0 ? usd(e.amount) : ''}</td><td class="dn">${e.amount < 0 ? usd(-e.amount) : ''}</td><td>${usd(e.balance)}</td><td>${e.done ? '<span class="payment-badge ok">Done</span>' : e.late ? '<span class="payment-badge overdue">Late</span>' : '<span class="payment-badge due-soon">Pending</span>'}</td></tr>`).join('');
    const table = (list, none) => (list.length ? `<div class="scroll"><table><thead><tr><th>Date</th><th>What</th><th>Load</th><th>In</th><th>Out</th><th>Running total</th><th>State</th></tr></thead><tbody>${rows(list)}</tbody></table></div>` : empty(none));
    $('pnlBody').innerHTML = `<div class="stats-row four">${tile('Moved so far', short(moved), 'in minus out', 'blue')}${tile('Still to come in', short(into), 'delivered loads', 'green')}${tile('Still to pay', short(out), 'delivered loads', 'amber')}${tile('Lowest point ahead', low ? short(low.balance) : '—', low ? dName(low.date) : '', low && low.balance < 0 ? 'red' : 'green')}</div>`
      + card('Cash curve · money of the loads', curve(), note('not the bank balance'))
      + card('What is coming', table(pend, 'Nothing pending'))
      + card('What already moved', table(line.filter((e) => e.done).slice(-25).reverse(), 'No money has moved yet'), note('last 25'));
  }

  function partners() {
    const name = { client: 'Customer', plant: 'Plant', product: 'Product' }[S.field], R = M.ranking(DATA, T.loads, S.field), max = Math.max(1, ...R.map((r) => Math.max(0, r.profit) + Math.max(0, r.wayProfit)));
    const q = T.loads.filter((l) => l.qt);
    const diff = (v) => `<td class="${v > 0.004 ? 'up' : v < -0.004 ? 'dn' : ''}">${Math.abs(v) > 0.004 ? (v > 0 ? '+' : '') + short(v) : '—'}</td>`;
    $('pnlBody').innerHTML = card('Profit by ' + name.toLowerCase(), R.length ? `<div class="scroll"><table><thead><tr><th>${name}</th><th></th><th>Loads</th><th>Sales</th><th>Load profit</th><th>Margin</th><th>Share</th><th>On the way</th><th>QT profit</th></tr></thead><tbody>${R.map((r) => `<tr><td>${esc(r.name)}</td><td class="barcell"><span class="rb"><i style="width:${Math.max(0, r.profit) / max * 100}%"></i><i class="way" style="width:${Math.max(0, r.wayProfit) / max * 100}%"></i></span></td><td>${r.n || '—'}</td><td>${money(r.sale)}</td><td>${money(r.profit)}</td><td>${pct(r.profit, r.sale)}</td><td>${r.profit ? pct(r.profit, T.profit) : '—'}</td><td>${r.way || '—'}</td><td>${money(r.wayProfit)}</td></tr>`).join('')}</tbody></table></div>` : empty('Nothing yet'),
      `<span class="seg-control">${[['client', 'Customer'], ['plant', 'Plant'], ['product', 'Product']].map(([v, n]) => `<button type="button" data-field="${v}" class="seg-btn ${S.field === v ? 'active' : ''}">${n}</button>`).join('')}</span>`)
      + card('QT vs real · where the profit moved', q.length ? `<div class="scroll"><table><thead><tr><th>Load</th><th>QT profit</th><th>Sale</th><th>Product</th><th>Freight</th><th>Customs</th><th>Other</th><th>Factoring</th><th>Real profit</th><th>Difference</th></tr></thead><tbody>${q.map((l) => `<tr><td>${esc(l.order)} · ${esc(l.client)}</td><td>${money(l.qt.profit)}</td>${diff(l.sale - l.qt.sale)}${diff(l.qt.cost - l.cost)}${diff(l.qt.freight - l.freight)}${diff(l.qt.customs - l.customs)}${diff(l.qt.other - l.other)}${diff(l.qt.financing - l.financing)}<td>${money(l.profit)}</td>${diff(l.profit - l.qt.profit)}</tr>`).join('')}</tbody></table></div>` : empty('No delivered load with a QT in this period'));
  }

  // ---------- money flow ----------
  const COL = { sale: HUE.blue, gross: HUE.blue, cost: HUE.red, exp: HUE.amber, keep: HUE.green };
  const INFO = {
    sale: ['Sales', 'What your customers are invoiced for the loads delivered.'], cost: ['Product · plant', 'What you pay the plants for the meat.'], gross: ['Gross margin', 'Sales minus the meat. Everything else comes out of here.'],
    freight: ['Freight', 'What the carriers charge to take the load to the customer.'], customs: ['Customs', 'What the customs agency charges to cross.'], other: ['Other charges', 'Charges of the order that are not freight or customs.'],
    financing: ['Factoring', 'What factoring takes. It grows each day after day 30.'], profit: ['Load profit', 'What the loads leave before the company’s own expenses.'], exp: ['General expenses', 'Company costs that belong to no load.'], ebitda: ['EBITDA', 'What the business earned by operating, before taxes, interest and depreciation.'],
  };
  const val = (key) => (key === 'exp' ? T.expenses : T[key]);
  function sankey() {
    const profit = M.c2(T.profit - T.adjust); // the flow shows the loads; adjustments after closing are in the statement
    if (!T.n || T.gross <= 0 || profit <= 0) return empty('No delivered load with a profit in this period');
    const W = 900, unit = 390 / T.sale, h = (v) => Math.max(3, v * unit), GAP = 46, NW = 14, X = [6, 250, 520, 748];
    const N = {}, put = (id, col, y, color, v) => { N[id] = { id, x: X[col], y, h: h(v), color, v, out: 0, in: 0 }; };
    put('sale', 0, 90, COL.sale, T.sale); put('gross', 1, 40, COL.gross, T.gross); put('cost', 1, N.gross.y + N.gross.h + GAP + 16, COL.cost, T.cost);
    let y = 26;
    for (const [id, color, v] of [['profit', COL.keep, profit], ['freight', COL.cost, T.freight], ['customs', COL.cost, T.customs], ['other', COL.cost, T.other], ['financing', COL.cost, T.financing]]) if (v > 0.004) { put(id, 2, y, color, v); y += N[id].h + GAP; }
    const keep = Math.max(0, M.c2(profit - T.expenses)), spent = Math.min(T.expenses, profit);
    let yy = 20;
    if (keep > 0.004) { put('ebitda', 3, yy, COL.keep, keep); yy += N.ebitda.h + GAP; }
    if (spent > 0.004) put('exp', 3, yy, COL.exp, spent);
    const links = [['sale', 'gross', T.gross], ['sale', 'cost', T.cost], ['gross', 'profit', profit], ['gross', 'freight', T.freight], ['gross', 'customs', T.customs], ['gross', 'other', T.other], ['gross', 'financing', T.financing], ['profit', 'ebitda', keep], ['profit', 'exp', spent]].filter((l) => N[l[0]] && N[l[1]] && l[2] > 0.004);
    const H = Math.max(...Object.values(N).map((n) => n.y + n.h)) + 34;
    let defs = '', body = '', dash = '';
    links.forEach(([a, b, v], i) => { const A = N[a], B = N[b], t = v * unit, x0 = A.x + NW, x1 = B.x, mx = (x0 + x1) / 2, y0 = A.y + A.out, y1 = B.y + B.in, th = Math.max(t, 1.5); A.out += t; B.in += t;
      defs += `<linearGradient id="g${i}" gradientUnits="userSpaceOnUse" x1="${x0}" x2="${x1}"><stop offset="0" stop-color="${A.color}"/><stop offset="1" stop-color="${B.color}"/></linearGradient>`;
      body += `<path class="link" data-a="${a}" data-b="${b}" data-tip="${INFO[b][0]}: ${usd(v)}\n${pct(v, T.sale)} of sales" fill="url(#g${i})" d="M${x0},${y0}C${mx},${y0} ${mx},${y1} ${x1},${y1}V${y1 + th}C${mx},${y1 + th} ${mx},${y0 + th} ${x0},${y0 + th}Z"/>`;
      dash += `<path class="flow" stroke-width="${Math.min(3, Math.max(1.4, th / 8))}" d="M${x0},${y0 + th / 2}C${mx},${y0 + th / 2} ${mx},${y1 + th / 2} ${x1},${y1 + th / 2}"/>`; });
    const nodes = Object.values(N).map((n) => { const tx = n.id === 'sale' ? n.x : n.x + NW + 8, ty = n.id === 'sale' ? n.y - 24 : n.y + Math.min(n.h / 2, 20) - 3;
      return `<g class="node" data-node="${n.id}"><rect x="${n.x}" y="${n.y}" width="${NW}" height="${n.h}" rx="${Math.min(5, n.h / 2)}" fill="${n.color}" fill-opacity=".28" stroke="${n.color}" stroke-width="1.5"/><text class="nl" x="${tx}" y="${ty}">${INFO[n.id][0].toUpperCase()}</text><text class="nv" x="${tx}" y="${ty + 16}">${short(n.id === 'ebitda' ? keep : n.id === 'exp' ? T.expenses : n.v)}</text></g>`; }).join('');
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Where the sales money goes"><defs>${defs}</defs>${body}${dash}${nodes}</svg>`;
  }
  function side() {
    const [name, text] = INFO[S.node] || INFO.ebitda, v = val(S.node) || 0;
    const f = { sale: (l) => l.sale, cost: (l) => l.cost, gross: (l) => l.sale - l.cost, freight: (l) => l.freight, customs: (l) => l.customs, other: (l) => l.other, financing: (l) => l.financing, profit: (l) => l.profit }[S.node];
    const rows = f ? T.loads.slice().sort((a, b) => f(b) - f(a)).slice(0, 6).map((l) => [`${esc(l.order)} · ${esc(l.client)}`, usd(f(l))])
      : S.node === 'exp' ? T.expenseList.slice(0, 6).map((e) => [esc(e.note), usd(e.amount)])
        : [['Load profit', usd(T.profit)], ['− General expenses', usd(T.expenses)], ['= EBITDA', usd(T.ebitda)], ['With factoring as financing', usd(T.adj)]];
    return `<div class="k">What is this?</div><div class="big">${short(v)}</div><h2>${name}<span class="payment-badge active">${pct(Math.abs(v), T.sale)} of sales</span></h2><p>${text}</p>${rows.map((r) => `<div class="row"><span>${r[0]}</span><b class="mono">${r[1]}</b></div>`).join('')}`;
  }
  function hundred() {
    if (!T.sale) return empty('No sales in this period');
    const parts = [['cost', COL.cost, T.cost, 'Meat'], ['freight', COL.cost, T.freight, 'Freight'], ['customs', COL.cost, T.customs, 'Customs'], ['other', COL.cost, T.other, 'Other'], ['financing', COL.cost, T.financing, 'Factoring'], ['exp', COL.exp, Math.min(T.expenses, Math.max(0, T.profit)), 'Expenses'], ['ebitda', COL.keep, Math.max(0, T.ebitda), 'You keep']].filter((p) => p[2] > 0.004);
    return `<div class="strip">${parts.map((p) => `<i data-node="${p[0]}" data-tip="${p[3]}: $${(p[2] / T.sale * 100).toFixed(2)} of every $100" style="width:${p[2] / T.sale * 100}%;--h:${p[1]}"></i>`).join('')}</div><div class="leg">${parts.map((p) => `<div data-node="${p[0]}"><i style="--h:${p[1]}"></i><b>$${(p[2] / T.sale * 100).toFixed(2)}</b>${p[3]}</div>`).join('')}</div>`;
  }
  function light(id) {
    const svg = $('pnlBody').querySelector('#flowBox svg'); if (!svg) return;
    svg.classList.toggle('dim', !!id);
    svg.querySelectorAll('.node,.link').forEach((e) => e.classList.remove('hl'));
    svg.querySelectorAll('.link').forEach((l) => { if (l.dataset.a === id || l.dataset.b === id) { l.classList.add('hl'); [l.dataset.a, l.dataset.b].forEach((n) => { const g = svg.querySelector(`[data-node="${n}"]`); if (g) g.classList.add('hl'); }); } });
  }
  function flow() {
    $('pnlBody').innerHTML = `<div class="fl"><div>${card('Follow the money', `<div id="flowBox">${sankey()}</div>`, note('touch any block'))}${card('Out of every $100 you sell', hundred())}</div><div class="card side" id="side">${side()}</div></div>`;
    light(S.touched ? S.node : null);
  }

  // ---------- touches ----------
  function wire() {
    const tip = $('tip');
    document.addEventListener('mousemove', (e) => {
      const el = e.target.closest ? e.target.closest('[data-tip]') : null;
      if (!el) { tip.style.display = 'none'; return; }
      tip.textContent = el.getAttribute('data-tip'); tip.style.display = 'block';
      tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + 'px'; tip.style.top = (e.clientY + 16) + 'px';
    });
    $('pnlMain').addEventListener('click', (e) => {
      if (!DATA) return;
      const hit = (a) => e.target.closest(`[data-${a}]`);
      let el;
      if ((el = hit('view'))) { S.view = el.dataset.view; history.replaceState(null, '', '#' + S.view); }
      else if ((el = hit('g'))) { S.g = el.dataset.g; S.period = 'all'; S.open = null; }
      else if ((el = hit('period'))) { S.period = el.dataset.period; }
      else if ((el = hit('open'))) { S.open = S.open === el.dataset.open ? null : el.dataset.open; }
      else if ((el = hit('field'))) { S.field = el.dataset.field; }
      else if (hit('pct')) { S.pct = !S.pct; }
      else if (hit('csv')) { download(); return; }
      else if ((el = e.target.closest('[data-node],.link'))) { S.node = el.dataset.node || el.dataset.b; S.touched = true; light(S.node); const box = $('side'); if (box) box.innerHTML = side(); return; }
      else return;
      tip.style.display = 'none';
      frame();
    });
  }

  let wired = false;
  async function load() {
    if (!wired) { wired = true; wire(); const h = location.hash.slice(1); if (VIEWS.some((v) => v[0] === h)) S.view = h; }
    $('pnlBody').innerHTML = empty('Loading…');
    try {
      DATA = await root.callApi('collections-search', { view: 'pnl' });
      if (!DATA || !Array.isArray(DATA.loads)) throw new Error('the server did not send the P&L');
    } catch (e) {
      DATA = null;
      $('pnlBody').innerHTML = `<div class="card"><div class="empty">Could not load the P&amp;L: ${esc(e.message)}<br><button class="btn" id="pnlRetry">Try again</button></div></div>`;
      $('pnlRetry').addEventListener('click', load);
      return;
    }
    frame();
  }

  root.pnlLoad = load;
  // what the block's two buttons need here: "Add general expense" is Pay & Receive's own form (js/pr-actions.js), then this screen reads again
  Object.assign(root, { prAccountantFile: accountantFile, loadCollections: load, showToast: toast });
})(window);
