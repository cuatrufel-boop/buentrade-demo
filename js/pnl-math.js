// THE P&L BY MONTH, QUARTER AND YEAR (owner 2026-12-13). It only adds up what the server sends (collections-search, view "pnl").
// A load counts in the period it was DELIVERED (owner 2026-12-12), estimated until it is closed; what is written after closing counts where it was
// written; a general expense where it was paid. A load on the way is in no period: it is not money yet.
(function (root) {
  const c2 = (n) => Math.round(Number(n || 0) * 100) / 100;
  const sum = (a, f) => c2(a.reduce((t, x) => t + Number(f(x) || 0), 0));
  const LINES = ['sale', 'cost', 'freight', 'customs', 'other', 'financing', 'adjust'];

  const periodKey = (date, g) => (g === 'year' ? date.slice(0, 4) : g === 'quarter' ? date.slice(0, 4) + '-Q' + (Math.floor((Number(date.slice(5, 7)) - 1) / 3) + 1) : date.slice(0, 7));
  function periodLabel(key, long) {
    if (key.length === 4) return key;
    if (key.includes('Q')) return key.slice(5) + ' ' + key.slice(0, 4);
    return new Date(key + '-15T12:00:00Z').toLocaleDateString('en-US', { month: long ? 'long' : 'short', year: 'numeric', timeZone: 'UTC' });
  }
  function nextKey(key) {
    if (key.length === 4) return String(Number(key) + 1);
    const y = Number(key.slice(0, 4));
    if (key.includes('Q')) { const q = Number(key.slice(6)); return q === 4 ? (y + 1) + '-Q1' : y + '-Q' + (q + 1); }
    const m = Number(key.slice(5));
    return m === 12 ? (y + 1) + '-01' : y + '-' + String(m + 1).padStart(2, '0');
  }

  // one box of totals
  function box(key) { return { key, loads: [], n: 0, lbs: 0, sale: 0, cost: 0, freight: 0, customs: 0, other: 0, financing: 0, adjust: 0, profit: 0, expenses: 0, expenseList: [], estimated: false }; }
  function finish(b) { b.gross = c2(b.sale - b.cost); b.ebitda = c2(b.profit - b.expenses); b.adj = c2(b.ebitda + b.financing); return b; }
  const later = (l) => sum(l.later || [], (a) => a.amount);

  function putLoad(b, l) {
    const after = later(l);
    b.loads.push({ ...l, profit: c2(l.profit - after), adjust: c2(l.adjust - after) });
    b.n += 1;
    b.lbs = c2(b.lbs + (l.lbs || 0));
    LINES.forEach((k) => { b[k] = c2(b[k] + Number(l[k] || 0) - (k === 'adjust' ? after : 0)); });
    b.profit = c2(b.profit + l.profit - after);
    if (l.state === 'est') b.estimated = true;
  }

  // every period from the first one with something to today's (empty ones included, so a trend has no holes)
  function byPeriod(data, g) {
    const map = new Map(), at = (date) => { const k = periodKey(date, g); if (!map.has(k)) map.set(k, box(k)); return map.get(k); };
    data.loads.forEach((l) => {
      if (l.state === 'way' || l.profit === null || !l.date) return;
      putLoad(at(l.date), l);
      (l.later || []).forEach((a) => { const b = at(a.date); b.adjust = c2(b.adjust + a.amount); b.profit = c2(b.profit + a.amount); });
    });
    data.expenses.forEach((e) => { const b = at(e.date); b.expenses = c2(b.expenses + e.amount); b.expenseList.push(e); });
    at(data.today);
    const keys = [...map.keys()].sort();
    for (let k = keys[0]; k < keys[keys.length - 1]; k = nextKey(k)) if (!map.has(k)) map.set(k, box(k));
    return [...map.values()].sort((a, b) => a.key.localeCompare(b.key)).map(finish);
  }

  // several boxes as one (the "All" column)
  function total(boxes) {
    const t = box('all');
    boxes.forEach((b) => {
      t.loads.push(...b.loads); t.expenseList.push(...b.expenseList); t.n += b.n; t.estimated = t.estimated || b.estimated;
      [...LINES, 'lbs', 'profit', 'expenses'].forEach((k) => { t[k] = c2(t[k] + b[k]); });
    });
    return finish(t);
  }

  const onTheWay = (data) => data.loads.filter((l) => l.state === 'way');
  const noCost = (data) => data.loads.filter((l) => l.state !== 'way' && l.profit === null);

  // ranking by customer, plant or product: delivered money first, what is on the way apart
  function ranking(data, loads, field) {
    const map = new Map(), at = (k) => { if (!map.has(k)) map.set(k, { name: k, n: 0, sale: 0, profit: 0, lbs: 0, way: 0, wayProfit: 0 }); return map.get(k); };
    loads.forEach((l) => { const r = at(l[field]); r.n += 1; r.sale = c2(r.sale + l.sale); r.profit = c2(r.profit + l.profit); r.lbs = c2(r.lbs + (l.lbs || 0)); });
    onTheWay(data).forEach((l) => { const r = at(l[field]); r.way += 1; r.wayProfit = c2(r.wayProfit + (l.profit || 0)); });
    return [...map.values()].sort((a, b) => b.profit - a.profit || b.wayProfit - a.wayProfit);
  }

  // the money of the loads and expenses, day by day; pending money keeps its due date (never before today)
  function cashLine(data) {
    let balance = 0;
    return data.cash.map((e) => ({ ...e, late: !e.done && e.date < data.today }))
      .sort((a, b) => ((a.done || a.date >= data.today ? a.date : data.today)).localeCompare(b.done || b.date >= data.today ? b.date : data.today) || Number(b.done) - Number(a.done))
      .map((e) => ({ ...e, balance: (balance = c2(balance + e.amount)) }));
  }
  const lowestAhead = (line) => line.filter((e) => !e.done).reduce((a, b) => (!a || b.balance < a.balance ? b : a), null);

  // the file for the accountant: every load line by line, QT beside real (a cost saved is a positive difference), then the general expenses
  function accountantRows(data) {
    const rows = [['Load', 'State', 'Customer', 'Line', 'QT', 'Real', 'Difference']];
    const L = [['Sale', 'sale', 1], ['Product', 'cost', -1], ['Freight', 'freight', -1], ['Customs', 'customs', -1], ['Other charges', 'other', -1], ['Factoring', 'financing', -1], ['Profit', 'profit', 1]];
    data.loads.forEach((l) => {
      if (l.state === 'way') { rows.push([l.order, 'On the way', l.client, 'Profit planned by the QT (not money yet)', l.profit, '', '']); return; }
      L.forEach(([name, key, sign]) => {
        const real = l[key], plan = l.qt ? l.qt[key] : null;
        rows.push([l.order, l.state === 'final' ? 'Final' : 'Estimated', l.client, name, plan ?? '', real ?? '', plan == null || real == null ? '' : c2((real - plan) * sign)]);
      });
    });
    data.expenses.forEach((e) => rows.push(['General expense', e.date, '', e.note, '', e.amount, '']));
    return rows;
  }

  const api = { accountantRows, c2, sum, periodKey, periodLabel, nextKey, byPeriod, total, onTheWay, noCost, ranking, cashLine, lowestAhead };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.pnlMath = api;
})(typeof window !== 'undefined' ? window : globalThis);
