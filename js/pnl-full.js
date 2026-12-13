// THE P&L SCREEN (owner 2026-12-13, drawing J: "primero construyamos pnl" · "completo con gastos y con todo lo que lleva un pnl"): income statement
// actual / quote / budget / forecast, why it moved, profit to cash, loads by month, expenses, cash flow, balance sheet and month close.
// Every figure comes from collections-search (view "pnl"): a delivered load's profit is Pay & Receive's. The only things written from here are his
// own inputs (budget, opening balances, close ticks) and the general expense form of Pay & Receive.
(function (root) {
  const M = root.pnlMath;
  const $ = (id) => document.getElementById(id);
  const esc = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const c2 = (v) => Math.round(Number(v || 0) * 100) / 100;
  const sum = (a, f) => c2(a.reduce((t, x) => t + Number(f(x) || 0), 0));
  const z = '<span class="zero">—</span>';
  const num = (v, cost) => (Math.abs(v) < .005 ? z : (cost ? v > 0 : v < 0) ? `(${Math.round(Math.abs(v)).toLocaleString('en-US')})` : Math.round(Math.abs(v)).toLocaleString('en-US'));
  const usd = (v) => (Math.abs(v) < .005 ? z : (v < 0 ? '−$' : '$') + Math.round(Math.abs(v)).toLocaleString('en-US'));
  const signed = (v) => (Math.abs(v) < .5 ? z : (v > 0 ? '+' : '−') + '$' + Math.round(Math.abs(v)).toLocaleString('en-US'));
  const k = (v) => (Math.abs(v) >= 1000 ? (v < 0 ? '−$' : '$') + (Math.abs(v) / 1000).toFixed(1) + 'k' : (v < 0 ? '−$' : '$') + Math.round(Math.abs(v)));
  const pc = (a, b) => (b ? (a / b * 100).toFixed(1) + '%' : z);
  const tone = (v) => (v > .5 ? 'up' : v < -.5 ? 'dn' : '');
  const dName = (d) => (d ? new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', timeZone: 'UTC' }) : '—');
  const mName = (m) => new Date(m + '-15T12:00:00Z').toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const mShort = (m) => new Date(m + '-15T12:00:00Z').toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
  const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
  const prevMonth = (m) => { const y = +m.slice(0, 4), n = +m.slice(5); return n === 1 ? (y - 1) + '-12' : y + '-' + String(n - 1).padStart(2, '0'); };
  const nextMonth = (m) => { const y = +m.slice(0, 4), n = +m.slice(5); return n === 12 ? (y + 1) + '-01' : y + '-' + String(n + 1).padStart(2, '0'); };

  const OPEX = ['Salaries', 'Rent & office', 'Software & phone', 'Bank fees', 'Professional fees', 'Travel', 'Insurance', 'Marketing', 'Other'];
  const BELOW = ['Depreciation & amortization', 'Interest expense', 'Income tax'];
  const TABS = [['pl', 'P&L'], ['exp', 'Expenses & budget'], ['cash', 'Cash flow'], ['bal', 'Balance sheet'], ['close', 'Month close']];
  // ONE filter for the whole screen (owner 2026-12-13: "uno solo para que no se enloquezca el sistema"): month, quarter or year, and one arrow to move.
  // BuenTrade's history starts in October 2026, so Q4 2026 is its first quarter.
  const START = '2026-10';
  const S = { tab: 'pl', kind: 'month', sel: '' };
  let D = null; // what the server sent

  // ---------- what a period holds ----------
  const NOW = () => D.today.slice(0, 7);
  const delivered = () => D.loads.filter((l) => l.state !== 'way' && l.profit !== null);
  const onWay = () => D.loads.filter((l) => l.state === 'way' && l.profit !== null);
  const expenseLines = () => [...D.expenses.flatMap((e) => { const out = [e.date.slice(0, 7)];
    if (e.monthly) for (let m = out[0]; m < NOW();) { m = nextMonth(m); out.push(m); }
    return out.map((m) => ({ ...e, m })); }), ...(D.fees || []).map((e) => ({ ...e, m: e.date.slice(0, 7) }))];
  function periods(kind = S.kind) {
    const lastWay = onWay().map((l) => (l.date || '').slice(0, 7)).sort().pop() || '', end = lastWay > NOW() ? lastWay : NOW();
    const months = []; for (let m = START; m <= end; m = nextMonth(m)) months.push(m);
    if (kind === 'month') return months.map((m) => ({ key: m, n: mName(m), ms: [m], prev: [prevMonth(m)], pn: mName(prevMonth(m)).split(' ')[0] }));
    const keys = [...new Set(months.map((m) => M.periodKey(m + '-01', kind)))];
    return keys.map((key) => {
      const year = key.slice(0, 4), first = kind === 'year' ? 1 : (Number(key.slice(6)) - 1) * 3 + 1, count = kind === 'year' ? 12 : 3;
      const ms = Array.from({ length: count }, (_, i) => year + '-' + String(first + i).padStart(2, '0')).filter((m) => m >= START);
      const prev = []; for (let m = prevMonth(ms[0]), i = 0; i < count; i++, m = prevMonth(m)) prev.push(m);
      return { key, n: kind === 'year' ? year : key.slice(5) + ' ' + year, ms, prev, pn: kind === 'year' ? 'prior year' : 'prior quarter' };
    });
  }
  const lastWithLoads = () => { const l = delivered().map((x) => x.date.slice(0, 7)).sort(); return l.length ? l[l.length - 1] : NOW(); };
  const period = () => { const all = periods(); return all.find((p) => p.key === S.sel) || all.find((p) => p.key === M.periodKey(lastWithLoads() + '-01', S.kind)) || all[all.length - 1]; };

  function totals(loads, pick, ms, withExpenses) {
    const g = (key) => sum(loads, (l) => pick(l)[key]);
    const t = { n: loads.length, sale: g('sale'), cost: g('cost'), freight: g('freight'), customs: g('customs'), other: g('other'), financing: g('financing'), adjust: g('adjust') };
    t.cogs = c2(t.cost + t.freight + t.customs + t.other); t.gross = c2(t.sale - t.cogs);
    const lines = withExpenses ? expenseLines().filter((e) => ms.includes(e.m)) : [];
    [...OPEX, ...BELOW].forEach((c) => { t[c] = sum(lines.filter((e) => (OPEX.includes(e.category) || BELOW.includes(e.category) ? e.category : 'Other') === c), (e) => e.amount); });
    t.ga = sum(OPEX, (c) => t[c]); t.opex = c2(t.financing + t.ga); t.ebitda = c2(t.gross - t.opex + t.adjust);
    t.net = c2(t.ebitda - sum(BELOW, (c) => t[c])); t.expenseLines = lines;
    return t;
  }
  const actualOf = (l) => l;
  const quoteOf = (l) => ({ ...(l.qt || l), adjust: 0 });
  const budgetOf = (ms, key) => { const v = ms.map((m) => (D.settings['budget:' + m] || {})[key]).filter((x) => x !== undefined && x !== null); return v.length ? sum(v, (x) => x) : null; };
  function data() {
    const p = period(), inP = (l, ms) => l.date && ms.includes(l.date.slice(0, 7));
    const done = delivered().filter((l) => inP(l, p.ms)), way = onWay().filter((l) => inP(l, p.ms)), prevL = delivered().filter((l) => inP(l, p.prev));
    const act = totals(done, actualOf, p.ms, true), plan = totals(done, quoteOf, p.ms, false), prev = totals(prevL, actualOf, p.prev, true);
    const fc = totals([...done, ...way], actualOf, p.ms, true);
    const bs = budgetOf(p.ms, 'sales'), bg = budgetOf(p.ms, 'gross'), bo = budgetOf(p.ms, 'opex');
    const net = bg !== null && bo !== null ? c2(bg - bo) : null;
    return { p, done, way, act, plan, prev, fc, budget: { sale: bs, gross: bg, opex: bo, ebitda: net, net, loads: budgetOf(p.ms, 'loads') }, hasPrev: prevL.length > 0 || prev.ga > 0, quoted: done.some((l) => l.qt) };
  }

  // the money of the loads and the company, as it stands today
  function money() {
    const done = D.cash.filter((c) => c.done), pend = D.cash.filter((c) => !c.done);
    const salary = sum(pend.filter((c) => !c.order), (c) => -c.amount);
    return { done, moved: sum(done, (c) => c.amount), toReceive: sum(pend.filter((c) => c.amount > 0), (c) => c.amount),
      toPayLoads: sum(pend.filter((c) => c.amount < 0 && c.order), (c) => -c.amount), salary };
  }
  const allTime = () => totals(delivered(), actualOf, [...new Set([...delivered().map((l) => l.date.slice(0, 7)), ...expenseLines().map((e) => e.m)])], true);
  const setting = (key) => (D.settings[key] === undefined || D.settings[key] === null ? null : D.settings[key]);

  // ---------- P&L ----------
  // the summary of the period (owner 2026-12-13: "esto no esta alineado y no se de que es"): four answers side by side, each with its own name
  function headline(d) {
    const v = c2((d.act.gross - d.act.financing) - (d.plan.gross - d.plan.financing));
    const spent = c2(d.act.ga + sum(BELOW, (c) => d.act[c]));
    const open = d.done.filter((l) => l.state !== 'final');
    const item = (name, value, note, cls) => `<div><span>${name}</span><b class="${cls || ''}">${value}</b><small>${note}</small></div>`;
    const quote = d.done.length && d.quoted
      ? item('Against your quote', Math.abs(v) < .5 ? 'As quoted' : signed(v), Math.abs(v) < .5 ? 'the loads earned what you quoted' : `the load${d.done.length > 1 ? 's' : ''} earned ${v < 0 ? 'less' : 'more'} than quoted`, tone(v))
      : item('Against your quote', '—', 'no load delivered in this period');
    const status = !d.done.length ? item('Status', '—', `${d.way.length} load${d.way.length === 1 ? '' : 's'} on the way`)
      : open.length ? item('Status', 'Open', open.map((l) => esc(l.order)).join(', ') + ' not closed yet', 'warn') : item('Status', 'Closed', 'the figures are final', 'up');
    return `<div class="card head"><h2>Summary · ${esc(d.p.n)}</h2><div class="sumrow">
      ${item('You earned (EBITDA)', usd(d.act.ebitda), 'after loads and company expenses', d.act.ebitda < 0 ? 'dn' : 'up')}${quote}
      ${item('Company expenses', usd(spent), 'salary, bank and others, of no load')}${status}</div></div>`;
  }
  function kpis(d) {
    const cash = money();
    const vs = (val, base, label) => (base === null || base === undefined ? `<span class="tag">no ${label}</span>` : `<span class="tag ${tone(c2(val - base))}">${signed(c2(val - base))} ${label}</span>`);
    const box = (cls, name, v, m, tags) => `<div class="box ${cls}"><div class="k">${name}</div><div class="v">${v}</div><div class="m">${m}</div><div class="cmp">${tags}</div></div>`;
    const q = d.quoted, hp = d.hasPrev;
    return `<div class="kpis">`
      + box('', 'Revenue', usd(d.act.sale), d.budget.loads ? `${d.act.n} of ${d.budget.loads} loads budgeted` : `${d.act.n} load${d.act.n === 1 ? '' : 's'}`, vs(d.act.sale, q ? d.plan.sale : null, 'vs QT') + vs(d.act.sale, d.budget.sale, 'vs budget'))
      + box('', 'Gross profit', usd(d.act.gross), `${pc(d.act.gross, d.act.sale)} margin`, vs(d.act.gross, q ? d.plan.gross : null, 'vs QT') + vs(d.act.gross, hp ? d.prev.gross : null, 'vs ' + d.p.pn))
      + box('g', 'EBITDA', usd(d.act.ebitda), `${pc(d.act.ebitda, d.act.sale)} margin`, vs(d.act.ebitda, q ? d.plan.ebitda : null, 'vs QT') + vs(d.act.ebitda, d.budget.ebitda, 'vs budget'))
      + box('a', 'Cash of the business', usd(cash.moved), 'in minus out, today', `<span class="tag up">+${usd(cash.toReceive)} to come</span><span class="tag dn">−${usd(cash.toPayLoads + cash.salary)} to pay</span>`)
      + `</div>`;
  }
  function statement(d) {
    const A = d.act, Q = d.plan, R = d.prev, F = d.fc, B = d.budget, hp = d.hasPrev;
    const maxVar = Math.max(1, ...['sale', 'cost', 'freight', 'customs', 'financing', 'gross'].map((key) => Math.abs(A[key] - Q[key])));
    const cell = (x, cls) => `<td class="${cls || ''}">${x}</td>`;
    const row = (label, key, o = {}) => {
      const good = (x) => (o.cost ? -x : x), f = o.money ? usd : (x) => num(x, o.cost), noq = o.noplan || !d.quoted, v = noq ? 0 : c2(good(A[key] - Q[key]));
      const b = B[key], hb = o.budget && b !== null && b !== undefined, vb = hb ? c2(good(A[key] - b)) : 0;
      return `<tr class="${o.cls || ''}"><td>${label}</td>${cell(f(A[key]))}${cell(noq ? z : f(Q[key]), 'plan')}${cell(noq ? z : signed(v), noq ? '' : tone(v))}<td class="vb">${noq || Math.abs(v) < .5 ? '' : `<div class="vbar"><i class="${tone(v)}" style="width:${Math.max(2, Math.min(50, Math.abs(v) / maxVar * 50))}%"></i></div>`}</td>${cell(hb ? f(b) : z, 'plan')}${cell(hb ? signed(vb) : z, hb ? tone(vb) : '')}${hp ? cell(f(R[key]), 'plan') : ''}${cell(pc(Math.abs(A[key]), A.sale), 'pct-col')}${cell(f(F[key]), 'fc')}</tr>`;
    };
    const pr = (label, key) => `<tr class="pct"><td>${label}</td><td>${pc(A[key], A.sale)}</td><td>${d.quoted ? pc(Q[key], Q.sale) : z}</td><td>${d.quoted && A.sale && Q.sale ? ((A[key] / A.sale - Q[key] / Q.sale) * 100).toFixed(1) + ' pts' : z}</td><td></td><td></td><td></td>${hp ? `<td>${pc(R[key], R.sale)}</td>` : ''}<td></td><td class="fc">${pc(F[key], F.sale)}</td></tr>`;
    const sec = (name) => `<tr class="sec"><td>${name}</td><td></td><td></td><td></td><td></td><td></td><td></td>${hp ? '<td></td>' : ''}<td></td><td class="fc"></td></tr>`;
    const has = (key) => Math.abs(A[key]) > .004 || Math.abs(Q[key]) > .004 || Math.abs(F[key]) > .004;
    return `<div class="card scroll"><table class="st" id="st"><thead><tr><th>Income statement</th><th class="act"><em>${esc(d.p.n)}</em><span>Actual</span></th><th class="plan"><em>the quote</em><span>QT</span></th><th><em>actual − QT</em>Variance</th><th><em>red hurts</em>Effect</th><th class="plan"><em>your target</em>Budget</th><th><em>actual − budget</em>Variance</th>${hp ? `<th class="plan"><em>previous</em>${esc(d.p.pn)}</th>` : ''}<th class="pct-col"><em>of revenue</em>%</th><th class="fc"><em>actual + on the way</em>Forecast</th></tr></thead><tbody>`
      + sec('Revenue') + `<tr><td>Loads delivered</td><td>${A.n}</td><td class="plan">${z}</td><td></td><td></td><td class="plan">${B.loads ?? z}</td><td class="${B.loads === null || B.loads === undefined ? '' : tone(A.n - B.loads)}">${B.loads === null || B.loads === undefined ? z : (A.n - B.loads > 0 ? '+' : A.n - B.loads < 0 ? '−' : '') + Math.abs(A.n - B.loads)}</td>${hp ? `<td class="plan">${R.n || z}</td>` : ''}<td></td><td class="fc">${F.n || z}</td></tr>` + row('Product sales', 'sale', { money: true }) + row('Total revenue', 'sale', { cls: 'sum', money: true, budget: true })
      + sec('Cost of goods sold') + row('Product from the plants', 'cost', { cost: true }) + row('Freight', 'freight', { cost: true }) + row('Customs', 'customs', { cost: true }) + (has('other') ? row('Other charges of the loads', 'other', { cost: true }) : '') + row('Total cost of goods sold', 'cogs', { cost: true, cls: 'sum' })
      + row('Gross profit', 'gross', { cls: 'key', money: true, budget: true }) + pr('Gross margin', 'gross')
      + sec('Operating expenses') + row('Factoring fees (Summar)', 'financing', { cost: true }) + OPEX.map((c) => row(esc(c), c, { cost: true, noplan: true })).join('') + row('Total operating expenses', 'opex', { cost: true, cls: 'sum', budget: true })
      + (has('adjust') ? row('Adjustments after closing', 'adjust', { noplan: true }) : '')
      + row('EBITDA', 'ebitda', { cls: 'ebitda', money: true, budget: true }) + pr('EBITDA margin', 'ebitda')
      + sec('Below EBITDA') + BELOW.map((c) => row(esc(c), c, { cost: true, noplan: true })).join('')
      + row('Net income', 'net', { cls: 'key', money: true, budget: true }) + pr('Net margin', 'net')
      + `</tbody></table><div class="foot"><span><span class="pill">Estimated</span> until the month is closed</span><span>Company expenses have no quote: compare them with your budget</span><span>— nothing written on that line</span><span>Ask your accountant: factoring as operating cost or interest</span></div></div>`;
  }
  // the reasons are facts of the load's own records
  function drivers(d) {
    const q = d.done.filter((l) => l.qt);
    if (!q.length) return [];
    const diff = (key, cost) => c2(sum(q, (l) => (cost ? l.qt[key] - l[key] : l[key] - l.qt[key])));
    const extra = q.flatMap((l) => l.surcharges || []).map((x) => `${x.name} ${usd(x.amount)}`).join(' · ');
    const lbs = sum(q, (l) => l.lbs);
    const list = [
      { n: 'Sale', v: diff('sale'), why: lbs ? `${Math.round(lbs).toLocaleString('en-US')} lb really shipped` : 'the invoice against the quote' },
      { n: 'Product', v: diff('cost', true), why: 'paid to the plant against the quoted cost' },
      { n: 'Freight', v: diff('freight', true), why: extra ? 'added on the carrier’s bill: ' + extra : `billed ${usd(sum(q, (l) => l.freight))}, quoted ${usd(sum(q, (l) => l.qt.freight))}` },
      { n: 'Customs', v: diff('customs', true), why: `billed ${usd(sum(q, (l) => l.customs))}, the quote had ${usd(sum(q, (l) => l.qt.customs))}` },
      { n: 'Other charges', v: diff('other', true), why: 'charges of the order' },
      { n: 'Factoring', v: diff('financing', true), why: `Summar takes ${usd(sum(q, (l) => l.financing))}, the quote estimated ${usd(sum(q, (l) => l.qt.financing))}` },
    ];
    const names = d.act.expenseLines.map((e) => e.note);
    const spent = c2(d.act.ga + sum(BELOW, (c) => d.act[c]));
    if (spent) list.push({ n: 'Company expenses', v: -spent, why: [...new Set(names)].join(' · ') });
    return list.filter((x) => Math.abs(x.v) > .5);
  }
  function why(d) {
    const R = drivers(d);
    return `<div class="card pad" style="--edge:#FF9C8A"><h2>Why it moved</h2><p>Every difference against the quote and what made it</p>${R.length ? `<div class="scroll"><table class="why"><thead><tr><th>Line</th><th>What happened</th><th style="text-align:right">EBITDA effect</th></tr></thead><tbody>${R.map((x) => `<tr><td><b>${x.n}</b></td><td>${esc(x.why).replace(/&lt;span class=&quot;zero&quot;&gt;—&lt;\/span&gt;/g, '—')}</td><td class="n ${x.v > 0 ? 'good' : ''}">${signed(x.v)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Nothing moved against a quote in this period.</p>'}</div>`;
  }
  const HUE = { gB: '90,170,255', gG: '63,203,126', gR: '255,156,138', gA: '255,200,118' };
  function glass(x, y, w, h, id) {
    if (h < 10) return `<rect x="${x}" y="${y}" width="${w}" height="${Math.max(7, h)}" rx="3.5" fill="rgb(${HUE[id]})"/>`;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(10, h / 2)}" fill="url(#${id})" stroke="rgba(${HUE[id]},.65)" stroke-width="1.5"/>`;
  }
  function waterfall(steps) {
    if (!steps.length) return '<p class="muted">Nothing delivered in this period.</p>';
    let run = 0;
    const S2 = steps.map(([n, v, tot]) => { if (tot) { run = v; return { n, v, a: 0, b: v, c: v < 0 ? 'gR' : tot }; } const a = run; run += v; return { n, v, a, b: run, c: v < 0 ? 'gR' : 'gG' }; });
    const W = 540, H = 270, hi = Math.max(1, ...S2.map((s) => Math.max(s.a, s.b))), lo = Math.min(0, ...S2.map((s) => Math.min(s.a, s.b))), y = (v) => 28 + (hi - v) / (hi - lo) * (H - 66), step = W / S2.length, bw = Math.min(58, step - 12);
    return `<svg viewBox="0 0 ${W} ${H}" width="100%">` + S2.map((s, i) => { const x = i * step + (step - bw) / 2, top = Math.min(y(s.a), y(s.b)), h = Math.max(7, Math.abs(y(s.a) - y(s.b)));
      return `<g data-tip="${s.n.replace('|', ' ')}: ${s.v < 0 ? '−' : ''}$${Math.round(Math.abs(s.v)).toLocaleString('en-US')}">${glass(x, top, bw, h, s.c)}${i < S2.length - 1 ? `<line x1="${x + bw}" x2="${x + step}" y1="${y(s.b)}" y2="${y(s.b)}" stroke="rgba(255,255,255,.28)" stroke-dasharray="3 4"/>` : ''}<text x="${x + bw / 2}" y="${top - 8}" text-anchor="middle" fill="${s.c === 'gR' ? '#FF9C8A' : '#fff'}" font-size="11.5" font-weight="700">${k(s.v)}</text>${s.n.split('|').map((t, j) => `<text x="${x + bw / 2}" y="${H - 18 + j * 11}" text-anchor="middle" fill="rgba(255,255,255,.6)" font-size="8.5" letter-spacing=".6">${t.toUpperCase()}</text>`).join('')}</g>`; }).join('') + `<line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="rgba(255,255,255,.22)"/></svg>`;
  }
  function bridges(d) {
    const R = drivers(d), cash = money(), all = allTime();
    const owed = c2(cash.toPayLoads + cash.salary), rest = c2(cash.moved - (all.ebitda - cash.toReceive + owed));
    const quoteProfit = c2(d.plan.gross - d.plan.financing);
    const one = d.done.length && d.quoted ? [['Quote|profit', quoteProfit, 'gB'], ...R.map((x) => [x.n === 'Company expenses' ? 'Expenses' : x.n === 'Other charges' ? 'Other' : x.n, x.v]), ['EBITDA', d.act.ebitda, 'gG']] : [];
    const two = delivered().length ? [['EBITDA|to date', all.ebitda, 'gG'], ['Not yet|collected', -cash.toReceive], ['Not yet|paid', owed], ...(Math.abs(rest) > .5 ? [['Paid|ahead', rest]] : []), ['Cash|today', cash.moved, 'gA']] : [];
    return `<div class="half"><div class="card pad"><h2>Quote to EBITDA</h2><p>The drivers add up exactly</p>${waterfall(one)}</div><div class="card pad" style="--edge:#3FCB7E"><h2>Profit to cash</h2><p>Why the bank does not show the EBITDA yet</p>${waterfall(two)}</div></div>`;
  }
  function trend(d) {
    const g = S.kind, boxes = M.byPeriod(D, g), wayBy = new Map();
    onWay().forEach((l) => { if (!l.date) return; const key = M.periodKey(l.date, g), v = wayBy.get(key) || { sale: 0, n: 0 }; v.sale = c2(v.sale + l.sale); v.n += 1; wayBy.set(key, v); });
    const every = periods().map((x) => x.key), at = every.indexOf(period().key), keys = every.slice(Math.max(0, Math.min(at - 2, every.length - 6)), Math.max(0, Math.min(at - 2, every.length - 6)) + 6);
    const V = keys.map((key) => { const b = boxes.find((x) => x.key === key), w = wayBy.get(key); return { key, a: b ? b.sale : 0, n: b ? b.n : 0, f: w ? w.sale : 0, wn: w ? w.n : 0, lbs: b ? b.lbs : 0, profit: b ? b.profit : 0, exp: b ? b.expenses : 0 }; });
    const W = 1180, H = 210, base = H - 22, top = 26, step = W / V.length, bw = Math.min(84, step - 14), max = Math.max(1, ...V.map((v) => v.a + v.f));
    const chart = `<svg viewBox="0 0 ${W} ${H}" width="100%">` + V.map((v, i) => { const x = i * step + (step - bw) / 2, val = v.a || v.f, h = val ? Math.max(12, val / max * (base - top)) : 0;
      return (v.a ? glass(x, base - h, bw, h, 'gB') : v.f ? `<rect x="${x}" y="${base - h}" width="${bw}" height="${h}" rx="10" fill="rgba(255,200,118,.09)" stroke="#FFC876" stroke-width="1.5" stroke-dasharray="5 4"/>` : `<rect x="${x}" y="${base - 7}" width="${bw}" height="7" rx="3.5" fill="rgba(255,255,255,.12)"/>`)
        + (val ? `<text x="${x + bw / 2}" y="${base - h - 8}" text-anchor="middle" fill="${v.a ? '#fff' : '#FFC876'}" font-size="11" font-weight="700">${k(val)} · ${v.a ? v.n : v.wn}</text>` : '')
        + `<text x="${x + bw / 2}" y="${H - 5}" text-anchor="middle" fill="rgba(255,255,255,.55)" font-size="9.5" letter-spacing="1">${M.periodLabel(v.key).replace(/ \d{4}$/, '').toUpperCase()}</text>`; }).join('') + '</svg>';
    const table = `<div class="scroll"><table class="tbl"><thead><tr><th>Loads by ${g}</th>${V.map((v) => `<th>${M.periodLabel(v.key)}</th>`).join('')}</tr></thead><tbody>${[
      ['Loads delivered', (v) => v.n || z], ['Loads on the way', (v) => (v.wn ? `<span class="w">${v.wn}</span>` : z)], ['Pounds delivered', (v) => (v.lbs ? Math.round(v.lbs).toLocaleString('en-US') : z)],
      ['Sales', (v) => usd(v.a)], ['Sales on the way', (v) => (v.f ? `<span class="w">${usd(v.f)}</span>` : z)], ['Load profit', (v) => usd(v.profit)], ['Profit per load', (v) => usd(v.n ? v.profit / v.n : 0)], ['Company expenses', (v) => usd(v.exp)],
    ].map(([n, f]) => `<tr><td>${n}</td>${V.map((v) => `<td>${f(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    return `<div class="card pad"><h2>Loads and sales by ${g}</h2><p>Blue delivered · dashed amber on the way (the quote’s plan, not money yet)</p>${chart}${table}</div>`;
  }
  function ratios(d) {
    const A = d.act, lbs = sum(d.done, (l) => l.lbs), per = d.done.length ? (A.gross - A.financing) / d.done.length : 0;
    const fixed = sum(D.expenses.filter((e) => e.monthly), (e) => e.amount);
    const allDone = delivered(), perAll = allDone.length ? sum(allDone, (l) => l.sale - l.cost - l.freight - l.customs - l.other - l.financing) / allDone.length : 0;
    const unpaid = allDone.filter((l) => D.cash.some((c) => !c.done && c.order === l.order && c.amount > 0));
    const wait = unpaid.length ? Math.round(unpaid.reduce((t, l) => t + days(l.date, D.today), 0) / unpaid.length) : null;
    const cyc = allDone.filter((l) => l.plant_paid && l.due), cycle = cyc.length ? Math.round(cyc.reduce((t, l) => t + days(l.plant_paid, l.due), 0) / cyc.length) : null;
    const row = (n, v, note) => `<tr><td>${n}<small>${note}</small></td><td>${v}</td></tr>`;
    return `<div class="card pad"><h2>Ratios and break-even</h2><p>What a CFO checks every month</p><table class="tbl">${row('Gross margin', pc(A.gross, A.sale), 'gross profit ÷ sales')}${row('EBITDA margin', pc(A.ebitda, A.sale), 'EBITDA ÷ sales')}${row('Net margin', pc(A.net, A.sale), 'net income ÷ sales')}
      ${row('Profit per load', usd(per), 'after factoring')}${row('Profit per pound', lbs ? ((A.gross - A.financing) / lbs * 100).toFixed(1) + '¢' : z, 'after factoring')}
      ${row('Days waiting for the money', wait === null ? z : wait + ' days', 'delivered, not collected yet')}${row('Cash cycle', cycle === null ? z : cycle + ' days', 'plant paid → customer due')}
      ${row('Fixed expenses per month', usd(fixed), 'what repeats every month')}${row('Break-even', fixed && perAll > 0 ? (fixed / perAll).toFixed(1) + ' loads / month' : z, 'loads like yours needed to pay the fixed expenses')}</table></div>`;
  }
  function partners(d) {
    const loads = [...d.done, ...d.way];
    const table = (title, field) => { const names = [...new Set(loads.map((l) => l[field]))];
      return `<div class="scroll"><table class="tbl"><thead><tr><th>${title}</th><th>Loads</th><th>Sales</th><th>Profit</th><th>Margin</th><th>Share</th><th>On the way</th></tr></thead><tbody>${names.map((n) => { const a = d.done.filter((l) => l[field] === n), w = d.way.filter((l) => l[field] === n), sl = sum(a, (l) => l.sale), p = sum(a, (l) => l.profit);
        return { n, a, w, sl, p, wp: sum(w, (l) => l.profit) }; }).sort((x, y) => y.p - x.p || y.wp - x.wp).map((r) => `<tr><td>${esc(r.n)}</td><td>${r.a.length || z}</td><td>${usd(r.sl)}</td><td>${usd(r.p)}</td><td>${pc(r.p, r.sl)}</td><td>${pc(r.p, sum(d.done, (l) => l.profit))}</td><td class="w">${r.w.length ? r.w.length + ' · ' + usd(r.wp) : z}</td></tr>`).join('')}</tbody></table></div>`; };
    const by = new Map(); d.done.forEach((l) => by.set(l.client, c2((by.get(l.client) || 0) + l.profit)));
    const risk = by.size === 1 ? '<p class="risk">Risk: all booked profit of the period comes from one customer.</p>' : '';
    return `<div class="card pad"><h2>Where the margin is made</h2><p>By customer, plant and product</p>${loads.length ? table('Customer', 'client') + table('Plant', 'plant') + table('Product', 'product') + risk : '<p class="muted">Nothing in this period.</p>'}</div>`;
  }
  // Pay & Receive's month block (the owner asked for it here): the same js/pr-month.js, so both screens say the same
  function monthBlock() {
    const loads = D.loads.map((l) => ({ order: l.order, client: l.client, state: l.state === 'way' ? 'way' : l.state === 'final' ? 'closed' : 'delivered', profit: l.profit, delivered: l.state === 'way' ? null : l.date, adjustments: l.later || [] }));
    return root.prMonth ? root.monthHtml(root.prMonth(loads, expenseLines().map((e) => ({ note: e.note, amount: e.amount, date: e.m + '-01' })))) : '';
  }
  function plTab() {
    const d = data();
    return headline(d) + kpis(d) + statement(d) + why(d) + bridges(d) + trend(d) + `<div class="half">${ratios(d)}${partners(d)}</div>` + monthBlock();
  }

  // ---------- the other tabs ----------
  // NO OPEN BOXES ON THE SCREEN (owner 2026-12-13: "mal hecho falta diseno homogeneo campos abiertos"): every tab is the same clean table; what he
  // can write shows its value and an "Edit" button that opens the system's own window (the look of the expense form)
  const badge = (t, cls) => `<span class="payment-badge ${cls || 'active'}">${t}</span>`;
  const editBtn = (key, has) => `<button type="button" class="btn secondary small" data-edit="${key}">${has ? 'Edit' : 'Write'}</button>`;
  const BUDGET = [['sales', 'Sales', 'money'], ['loads', 'Loads', 'count'], ['gross', 'Gross profit', 'money'], ['opex', 'Operating expenses', 'money']];
  const LABEL = { 'opening:bank': 'Opening bank balance', 'opening:capital': 'Money the owners put in', 'opening:assets': 'Equipment and other assets', 'opening:loans': 'Loans' };
  function expTab() {
    const R = expenseLines().slice().sort((a, b) => b.m.localeCompare(a.m));
    const months = []; let m = NOW(); months.push(prevMonth(m), m); for (let i = 0; i < 2; i++) { m = nextMonth(m); months.push(m); }
    const value = (mm, key, kind) => { const v = (D.settings['budget:' + mm] || {})[key]; return v === undefined || v === null ? z : kind === 'money' ? usd(v) : String(v); };
    return `<div class="card pad"><h2>Company expenses <button type="button" class="btn secondary small" onclick="prAct('general_expense','','margin')">Add expense</button></h2><p>Each one lands on its own line of the P&amp;L</p><div class="scroll"><table class="tbl clean"><thead><tr><th>What</th><th>Line of the P&amp;L</th><th>Month</th><th>How often</th><th>Amount</th></tr></thead><tbody>${R.map((e) => `<tr><td>${esc(e.note)}</td><td>${badge(esc(e.category))}</td><td>${mName(e.m)}</td><td>${badge(e.auto ? 'With each wire' : e.monthly ? 'Every month' : 'Once', e.monthly ? 'due-soon' : 'ok')}</td><td>${usd(e.amount)}</td></tr>`).join('') || `<tr><td colspan="5">No expense written yet</td></tr>`}</tbody></table></div></div>
      <div class="card pad"><h2>Monthly budget</h2><p>Your own target. The P&amp;L compares the real month against it</p><div class="scroll"><table class="tbl clean"><thead><tr><th></th>${months.map((mm) => `<th>${mName(mm)}</th>`).join('')}</tr></thead><tbody>${BUDGET.map(([key, n, kind]) => `<tr><td>${n}</td>${months.map((mm) => `<td>${value(mm, key, kind)}</td>`).join('')}</tr>`).join('')}<tr class="act"><td></td>${months.map((mm) => `<td>${editBtn('budget:' + mm, !!D.settings['budget:' + mm])}</td>`).join('')}</tr></tbody></table></div></div>`;
  }
  const input = (key) => { const v = setting(key); return `<span class="val">${v === null ? z : usd(v)}</span> ${editBtn(key, v !== null)}`; };
  // one window for everything he writes, with the system's money field
  function edit(key) {
    const budget = key.startsWith('budget:');
    const title = budget ? 'Budget · ' + mName(key.slice(7)) : key.startsWith('close:statement:') ? 'Balance on the bank statement' : LABEL[key];
    const now = budget ? D.settings[key] || {} : { v: setting(key) };
    const fields = budget ? BUDGET : [['v', 'Amount (USD)', 'money']];
    let ov = $('pnlEdit');
    if (!ov) { ov = document.createElement('div'); ov.id = 'pnlEdit'; ov.className = 'email-modal-overlay'; document.body.appendChild(ov); }
    ov.innerHTML = `<div class="email-modal-box" style="max-width:460px;"><h3>${esc(title)}</h3><div class="email-modal-from">BuenTrade</div>${fields.map(([f, n, kind]) => `<div class="email-modal-field"><label>${esc(budget && kind === 'money' ? n + ' (USD)' : n)}</label><input id="pnlF_${f}" class="mono" type="text" ${kind === 'money' ? 'data-money' : 'inputmode="numeric"'} value="${now[f] === undefined || now[f] === null ? '' : now[f]}"></div>`).join('')}<div class="email-modal-actions"><button type="button" class="btn secondary" id="pnlCancel">Cancel</button><button type="button" class="wa-btn" id="pnlSave">Save</button></div></div>`;
    ov.style.display = 'flex';
    $('pnlCancel').onclick = () => { ov.style.display = 'none'; };
    $('pnlSave').onclick = () => {
      const read = (f) => { const raw = String($('pnlF_' + f).value).replace(/[$,\s]/g, ''); return raw === '' || !Number.isFinite(Number(raw)) ? null : Number(raw); };
      let value = budget ? {} : read('v');
      if (budget) fields.forEach(([f]) => { const v = read(f); if (v !== null) value[f] = v; });
      ov.style.display = 'none';
      put(key, value);
    };
  }
  const line = (n, v, cls, small) => `<tr class="${cls || ''}"><td>${n}${small ? `<small>${small}</small>` : ''}</td><td>${v}</td></tr>`;
  const head = (n) => `<tr class="h"><td>${n}</td><td></td></tr>`;
  const bankNow = () => (setting('opening:bank') === null ? null : c2(setting('opening:bank') + money().moved));
  function cashTab() {
    const cash = money(), end = bankNow();
    const inflows = cash.done.filter((c) => c.amount > 0), wires = cash.done.filter((c) => /^Wire to Summar/.test(c.label)), loadOut = cash.done.filter((c) => c.amount < 0 && c.order && !/^Wire to Summar/.test(c.label)), company = cash.done.filter((c) => c.amount < 0 && !c.order);
    return `<div class="card pad"><h2>Cash flow</h2><p>Direct method, since the first load · only money that moved</p><table class="sheet">${line('Opening bank balance', input('opening:bank'), '', 'your bank before the first load')}
      ${head('Operating activities')}${line('Received from Summar and customers', usd(sum(inflows, (c) => c.amount)))}${line('Wired to Summar for the plants', signed(sum(wires, (c) => c.amount)), '', 'includes the $20 of each wire')}${line('Carriers, customs and plants', signed(sum(loadOut, (c) => c.amount)))}${line('Company expenses paid', signed(sum(company, (c) => c.amount)))}${line('Net cash from operations', signed(cash.moved) === z ? usd(0) : signed(cash.moved), 't')}
      ${line('Bank balance today', end === null ? '<span class="tag">write the opening balance</span>' : usd(end), 'g')}
      ${head('Already committed')}${line('Still to come in', signed(cash.toReceive))}${line('Loads still to pay', signed(-cash.toPayLoads))}${line('Company expenses still to pay', signed(-cash.salary), '', 'repeating expenses not yet recorded as paid')}${line('Balance after all of it', end === null ? z : usd(c2(end + cash.toReceive - cash.toPayLoads - cash.salary)), 't')}</table></div>`;
  }
  function balTab() {
    const cash = money(), bank = bankNow(), other = setting('opening:assets') || 0, loans = setting('opening:loans') || 0, capital = setting('opening:capital'), net = allTime().net;
    const owed = c2(cash.toPayLoads + cash.salary), ahead = c2(net + owed - cash.moved - cash.toReceive); // paid for loads not delivered yet
    const assets = c2((bank || 0) + cash.toReceive + other + ahead), liab = c2(owed + loans), equity = c2((capital || 0) + net), gap = c2(assets - liab - equity), known = bank !== null && capital !== null;
    return `<div class="card pad"><h2>Balance sheet</h2><p>As of ${dName(D.today)}/${D.today.slice(0, 4)}</p><div class="half"><table class="sheet">${head('Assets')}${line('Cash in the bank', bank === null ? '<span class="tag">write the opening balance in Cash flow</span>' : usd(bank))}${line('Receivable from Summar and customers', usd(cash.toReceive))}${Math.abs(ahead) > .5 ? line('Paid ahead on loads not delivered', usd(ahead)) : ''}${line('Equipment and other assets', input('opening:assets'))}${line('Total assets', usd(assets), 't')}</table>
      <table class="sheet">${head('Liabilities')}${line('Carriers and customs to pay', usd(cash.toPayLoads))}${line('Company expenses to pay', usd(cash.salary))}${line('Loans', input('opening:loans'))}${line('Total liabilities', usd(liab), 't')}
      ${head('Equity')}${line('Money the owners put in', input('opening:capital'))}${line('Retained earnings (from the P&amp;L)', usd(net))}${line('Total equity', usd(equity), 't')}${line('Liabilities + equity', usd(c2(liab + equity)), 't')}</table></div>
      <p style="margin:14px 0 0;font-size:13px;color:${known && Math.abs(gap) < 1 ? '#3FCB7E' : '#FFC876'}">${!known ? 'Write the opening bank balance and the owners’ money to check that it balances.' : Math.abs(gap) < 1 ? '✓ The balance sheet balances.' : 'Does not balance by ' + usd(gap) + ': something is not written yet.'}</p></div>`;
  }
  function closeTab() {
    const month = lastWithLoads(), loads = delivered().filter((l) => l.date.startsWith(month)), open = loads.filter((l) => l.state !== 'final');
    const bank = bankNow(), stmt = setting('close:statement:' + month), match = bank !== null && stmt !== null && Math.abs(bank - stmt) < .5;
    const tick = (key, label) => `<button type="button" class="btn secondary small" data-tick="${key}" aria-label="${label}">${setting(key) ? 'Undo' : 'Mark done'}</button>`;
    const items = [
      [!open.length, `Every load of ${mName(month)} is closed`, open.length ? open.map((l) => esc(l.order)).join(', ') + ' not closed yet (Pay & Receive)' : 'all closed', ''],
      [!!setting('close:expenses:' + month), 'Every expense of the month is written', 'salary, rent, software, bank…', tick('close:expenses:' + month, 'All expenses written')],
      [match, 'The bank statement matches', bank === null ? 'write the opening balance in Cash flow first' : 'the system says ' + usd(bank), input('close:statement:' + month)],
      [!!setting('close:accountant:' + month), 'Your accountant confirmed the treatment', 'factoring, taxes, depreciation', tick('close:accountant:' + month, 'Accountant confirmed')],
    ];
    const all = items.every((i) => i[0]);
    return `<div class="card pad" style="--edge:#FFC876"><h2>Month close · ${mName(month)} ${all ? '<span class="payment-badge ok">Ready</span>' : '<span class="payment-badge due-soon">Open</span>'}</h2><p>The figures stay “Estimated” until the four are done</p>${items.map((i) => `<div class="chk ${i[0] ? 'ok' : ''}"><span class="d">${i[0] ? '✓' : '!'}</span><div class="t">${i[1]}<small>${i[2]}</small></div>${i[3]}</div>`).join('')}</div>`;
  }

  // ---------- frame, saving, touches ----------
  function frame() {
    const p = period(); S.sel = p.key;
    $('pnlTabs').innerHTML = TABS.map(([v, n]) => `<button type="button" class="seg-btn ${S.tab === v ? 'active' : ''}" data-tab="${v}">${esc(n)}</button>`).join('');
    const all = periods(), at = all.findIndex((x) => x.key === p.key);
    const arrow = (to, mark, name) => `<button type="button" class="seg-btn" ${to ? `data-period="${to.key}"` : 'disabled'} aria-label="${name}">${mark}</button>`;
    $('pnlPeriods').style.display = S.tab === 'pl' ? '' : 'none';
    $('pnlPeriods').innerHTML = `<div class="seg-control">${[['month', 'Month'], ['quarter', 'Quarter'], ['year', 'Year']].map(([v, n]) => `<button type="button" class="seg-btn ${S.kind === v ? 'active' : ''}" data-kind="${v}">${n}</button>`).join('')}</div>
      <div class="seg-control nav">${arrow(all[at - 1], '‹', 'Previous')}<span class="now">${esc(p.n)}</span>${arrow(all[at + 1], '›', 'Next')}</div>`;
    const miss = D.loads.filter((l) => l.state !== 'way' && l.profit === null);
    $('pnlWarn').innerHTML = miss.length ? `<div class="warn-note">Not counted, no cost on file: ${miss.map((l) => esc(l.order)).join(', ')}</div>` : '';
    $('pnlBody').innerHTML = ({ pl: plTab, exp: expTab, cash: cashTab, bal: balTab, close: closeTab })[S.tab]();
  }
  function toast(title, detail, bad) {
    const el = document.createElement('div'); el.className = 'toast' + (bad ? ' error' : '');
    el.innerHTML = `<span class="toast-text"><b>${esc(title)}</b>${detail ? esc(detail) : ''}</span>`;
    $('toastStack').appendChild(el); setTimeout(() => el.remove(), bad ? 7000 : 5000);
  }
  async function put(key, value) {
    try {
      await root.callApi('shipments-apply-payment', { kind: 'pnl_setting', key, value, actor: root.currentActor(), idempotency_key: `pnl-${key}-${Date.now()}` });
      D.settings[key] = value; frame();
    } catch (e) { toast('Not saved', e.message, true); }
  }
  function csv() {
    const rows = [...document.querySelectorAll('#st tr')].map((tr) => [...tr.children].filter((c) => !c.classList.contains('vb')).map((td) => `"${td.textContent.trim().replace(/"/g, '""')}"`).join(','));
    return rows.join('\r\n');
  }
  function accountantFile() {
    const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""').replace(/^([=+\-@])(?!\d)/, "'$1")}"`;
    const rows = M.accountantRows({ loads: D.loads, expenses: expenseLines().map((e) => ({ date: e.m, note: e.note, amount: e.amount })) });
    save(rows.map((r) => r.map(q).join(',')).join('\r\n'), `BuenTrade_accounts_${D.today}.csv`);
  }
  function save(text, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function wire() {
    const tip = $('tip');
    document.addEventListener('mousemove', (e) => {
      const el = e.target.closest ? e.target.closest('[data-tip]') : null;
      if (!el) { tip.style.display = 'none'; return; }
      tip.textContent = el.getAttribute('data-tip'); tip.style.display = 'block';
      tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + 'px'; tip.style.top = (e.clientY + 16) + 'px';
    });
    $('pnlMain').addEventListener('click', (e) => {
      if (!D) return;
      const hit = (a) => e.target.closest(`[data-${a}]`);
      let el;
      if ((el = hit('tab'))) { S.tab = el.dataset.tab; history.replaceState(null, '', '#' + S.tab); }
      else if ((el = hit('period'))) S.sel = el.dataset.period;
      else if ((el = hit('kind'))) { S.kind = el.dataset.kind; S.sel = ''; }
      else if ((el = hit('edit'))) { edit(el.dataset.edit); return; }
      else if ((el = hit('tick'))) { put(el.dataset.tick, !setting(el.dataset.tick)); return; }
      else if (e.target.closest('#pnlCsv')) { if (S.tab !== 'pl') { S.tab = 'pl'; frame(); } save(csv(), `BuenTrade_PnL_${D.today}.csv`); return; }
      else return;
      frame();
    });
  }

  let wired = false;
  async function load() {
    if (!wired) { wired = true; wire(); const h = location.hash.slice(1); if (TABS.some((t) => t[0] === h)) S.tab = h; }
    if (!D) $('pnlBody').innerHTML = '<div class="empty">Loading…</div>';
    try {
      D = await root.callApi('collections-search', { view: 'pnl' });
      if (!D || !Array.isArray(D.loads)) throw new Error('the server did not send the P&L');
      D.settings = D.settings || {}; D.fees = D.fees || [];
    } catch (e) {
      D = null;
      $('pnlBody').innerHTML = `<div class="card pad"><div class="empty">Could not load the P&amp;L: ${esc(e.message)}<br><button class="btn" id="pnlRetry">Try again</button></div></div>`;
      $('pnlRetry').addEventListener('click', load);
      return;
    }
    frame();
  }

  root.pnlLoad = load;
  // what Pay & Receive's two buttons need here: "Add general expense" is its own form (js/pr-actions.js), then this screen reads again
  Object.assign(root, { prAccountantFile: accountantFile, loadCollections: load, showToast: toast });
})(window);
