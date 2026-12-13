// THE MONTH P&L AND THE ACCOUNTANT'S FILE (owner approved the drawing 2026-12-12): closed loads (real profit), delivered and still to close,
// loads on the way (the QT's profit — not money yet) and general expenses that belong to no load. It only adds up the page's own numbers.
(function (root) {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const c2 = (n) => Math.round(Number(n || 0) * 100) / 100;
  const usd = (n) => (Number(n) < 0 ? '−$' : '$') + Math.abs(Number(n)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // loads = [{ order, state: 'closed'|'delivered'|'way', profit }] ; expenses = [{ note, amount, date }]
  function prMonth(loads, expenses) {
    const col = (state) => { const list = loads.filter((l) => l.state === state && l.profit !== null && l.profit !== undefined); return { list, total: c2(list.reduce((n, l) => n + l.profit, 0)) }; };
    const closed = col('closed'), delivered = col('delivered'), way = col('way');
    const spent = c2(expenses.reduce((n, e) => n + Number(e.amount || 0), 0));
    return { closed, delivered, way, expenses: { list: expenses, total: spent }, result: c2(closed.total + delivered.total - spent) };
  }

  function monthHtml(m) {
    const col = (title, cls, c, empty, tag) => `<div class="prm-col ${cls}"><h4>${title}</h4>${c.list.length ? c.list.map((l) => `<div><span>${esc(l.order)}${tag}</span><b>${usd(l.profit)}</b></div>`).join('') : `<div><span>${empty}</span><b>—</b></div>`}<div class="tot"><span>Total</span><b>${usd(c.total)}</b></div></div>`;
    return `<div class="prm"><div class="prm-h">Month P&amp;L · all loads</div><div class="prm-cols">${col('Closed · real', 'ok', m.closed, 'No load yet', '')}${col('Delivered · to close', 'open', m.delivered, 'None', '')}${col('On the way · not profit', 'way', m.way, 'None', ' (QT)')}
      <div class="prm-col out"><h4>General expenses</h4>${m.expenses.list.length ? m.expenses.list.map((e) => `<div><span>${esc(e.note)}</span><b>${usd(e.amount)}</b></div>`).join('') : '<div><span>None written</span><b>—</b></div>'}<div class="tot"><span>Total</span><b>${usd(m.expenses.total)}</b></div></div></div>
      <div class="prm-res"><span>Closed + delivered − expenses</span><b>${usd(m.result)}</b></div>
      <div class="prm-btns"><button class="btn secondary" onclick="prAct('general_expense','','margin')">Add general expense</button><button class="btn secondary" onclick="prAccountantFile()">Download for accountant</button></div></div>`;
  }

  // one spreadsheet (Excel opens it): every line of every load's accounts, then the general expenses
  function accountantCsv(loads, expenses) {
    const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""').replace(/^([=+\-@])(?!\d)/, "'$1")}"`;
    const rows = [['Load', 'State', 'Customer', 'Line', 'QT', 'Real', 'Paid / received', 'Difference']];
    loads.forEach((l) => (l.rows && l.rows.length ? l.rows : [['Profit (QT)', l.profit, null, null, null]]).forEach((r) => rows.push([l.order, l.state, l.client, ...r])));
    expenses.forEach((e) => rows.push(['General expense', e.date || '', '', e.note, '', e.amount, e.amount, '']));
    return rows.map((r) => r.map(q).join(',')).join('\r\n');
  }

  // state of every load of the system, from what the page holds
  function loadsNow() {
    const out = [];
    for (const r of root.prData.loads || []) {
      const L = root.LOADS.find((x) => x.id === r.id);
      if (L) {
        const p = root.profitOf(L), f = root.prFacts(L);
        out.push({ order: L.order_number, client: L.client, state: root.closedOf(L) ? 'closed' : 'delivered', profit: p ? c2(p.profit) : null, rows: f ? root.prAccounts(f).rows : [] });
      } else {
        const n = (v) => (v == null || v === '' ? null : Number(v));
        const plan = root.qtPlanMargin({ order_number: r.order_number, fin: r.financing_method === 'summar' ? 'summar' : 'direct', qt_sale: n(r.qt_sale), offer_cost: n(r.offer_cost), us_freight_amount: n(r.us_freight_amount), inspection: n(r.inspection_amount) || 0, qt_pay_days: n(r.qt_pay_days), payment_days: n(r.summar_payment_days) });
        out.push({ order: r.order_number, client: (r.customer_name || '').trim(), state: r.delivered_at ? 'delivered' : 'way', profit: plan, rows: [] });
      }
    }
    return out;
  }
  const expensesNow = () => (root.prData.events || []).filter((e) => e.kind === 'general_expense').map((e) => ({ note: e.note, amount: Number(e.amount), date: e.event_date ? String(e.event_date).slice(0, 10) : '' }));

  function prDrawMonth() {
    const host = document.getElementById('prMonth');
    if (host) host.innerHTML = monthHtml(prMonth(loadsNow(), expensesNow()));
  }
  function prAccountantFile() {
    const blob = new Blob(['﻿' + accountantCsv(loadsNow(), expensesNow())], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `BuenTrade_accounts_${new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  const api = { prMonth, monthHtml, accountantCsv, prDrawMonth, prAccountantFile };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
