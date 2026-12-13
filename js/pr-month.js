// THE MONTH P&L AND THE ACCOUNTANT'S FILE (owner approved the drawing 2026-12-12): closed loads (real profit), delivered and still to close,
// loads on the way (the QT's profit — not money yet) and general expenses that belong to no load. It only adds up the page's own numbers.
(function (root) {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const c2 = (n) => Math.round(Number(n || 0) * 100) / 100;
  const usd = (n) => (Number(n) < 0 ? '−$' : '$') + Math.abs(Number(n)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // THE MONTH A PROFIT BELONGS TO (owner 2026-12-12, "ok hazlo así", as companies do it): the month the load was delivered — "estimated" until the load
  // is closed, then final. What is written after closing counts in the month it was written; a general expense in the month it was paid. A load on the
  // way is in no month.
  function byMonth(loads, expenses) {
    const months = {};
    const at = (ym) => (months[ym] ??= { ym, final: 0, estimated: 0, adjustments: 0, expenses: 0, loads: [] });
    loads.forEach((l) => {
      if (l.state === 'way' || l.profit === null || l.profit === undefined || !l.delivered) return;
      const later = (l.adjustments || []).reduce((n, a) => n + Number(a.amount || 0), 0), m = at(l.delivered.slice(0, 7));
      m.loads.push(l.order);
      if (l.state === 'closed') m.final = c2(m.final + l.profit - later); else m.estimated = c2(m.estimated + l.profit - later);
      (l.adjustments || []).forEach((a) => { const x = at(String(a.date).slice(0, 7)); x.adjustments = c2(x.adjustments + Number(a.amount || 0)); });
    });
    expenses.forEach((e) => { if (e.date) { const x = at(e.date.slice(0, 7)); x.expenses = c2(x.expenses + Number(e.amount || 0)); } });
    return Object.values(months).sort((a, b) => a.ym.localeCompare(b.ym)).map((m) => ({ ...m, result: c2(m.final + m.estimated + m.adjustments - m.expenses) }));
  }

  // loads = [{ order, state: 'closed'|'delivered'|'way', profit, delivered, adjustments }] ; expenses = [{ note, amount, date }]
  function prMonth(loads, expenses) {
    const col = (state) => { const list = loads.filter((l) => l.state === state && l.profit !== null && l.profit !== undefined); return { list, total: c2(list.reduce((n, l) => n + l.profit, 0)) }; };
    const closed = col('closed'), delivered = col('delivered'), way = col('way');
    const spent = c2(expenses.reduce((n, e) => n + Number(e.amount || 0), 0));
    return { closed, delivered, way, expenses: { list: expenses, total: spent }, result: c2(closed.total + delivered.total - spent), months: byMonth(loads, expenses) };
  }

  function monthHtml(m) {
    const col = (title, cls, c, empty, tag) => `<div class="prm-col ${cls}"><h4>${title}</h4>${c.list.length ? c.list.map((l) => `<div><span>${esc(l.order)}${tag}</span><b>${usd(l.profit)}</b></div>`).join('') : `<div><span>${empty}</span><b>—</b></div>`}<div class="tot"><span>Total</span><b>${usd(c.total)}</b></div></div>`;
    return `<div class="prm"><div class="prm-h">Month P&amp;L · all loads</div><div class="prm-cols">${col('Closed · real', 'ok', m.closed, 'No load yet', '')}${col('Delivered · to close', 'open', m.delivered, 'None', '')}${col('On the way · not profit', 'way', m.way, 'None', ' (QT)')}
      <div class="prm-col out"><h4>General expenses</h4>${m.expenses.list.length ? m.expenses.list.map((e) => `<div><span>${esc(e.note)}</span><b>${usd(e.amount)}</b></div>`).join('') : '<div><span>None written</span><b>—</b></div>'}<div class="tot"><span>Total</span><b>${usd(m.expenses.total)}</b></div></div></div>
      ${monthsHtml(m.months)}
      <div class="prm-res"><span>Closed + delivered − expenses</span><b>${usd(m.result)}</b></div>
      </div>`;
  }

  function monthsHtml(months) {
    if (!months.length) return '';
    const name = (ym) => new Date(ym + '-15T12:00:00Z').toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    const cell = (v) => (v ? usd(v) : '—');
    return `<table class="prm-months"><thead><tr><th>By delivery month</th><th>Final</th><th>Estimated</th><th>Adjustments</th><th>Expenses</th><th>Result</th></tr></thead><tbody>${months.map((m) => `<tr><td>${esc(name(m.ym))}${m.estimated ? '<em>estimated</em>' : ''}</td><td>${cell(m.final)}</td><td>${cell(m.estimated)}</td><td>${cell(m.adjustments)}</td><td>${m.expenses ? '−' + usd(m.expenses) : '—'}</td><td><b>${usd(m.result)}</b></td></tr>`).join('')}</tbody></table>`;
  }

  // THE COMPANY'S EXPENSES have their own place on Pay & Receive (owner 2026-12-13: "no se pueden mezclar cargas con otra cosa"): a tab apart from the
  // loads, with what was spent this month, what repeats, the list and the button to write one
  function companyView(events, today) {
    const ym = today.slice(0, 7), all = expenseLines(events, today).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const repeats = events.filter((e) => e.kind === 'general_expense' && !e.resolved_at && e.detail && e.detail.monthly);
    const total = (a) => a.reduce((t, e) => t + Number(e.amount || 0), 0);
    const month = (d) => new Date(String(d).slice(0, 7) + '-15T12:00:00Z').toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    const box = (name, v) => `<div class="co-box"><small>${name}</small><b>${usd(v)}</b></div>`;
    const lineOf = (e) => (events.find((x) => x.kind === 'general_expense' && x.note === e.note && x.detail && x.detail.category) || { detail: {} }).detail.category || 'Other';
    const monthly = (e) => repeats.some((x) => x.note === e.note);
    return `<div class="card pr-co"><div class="co-head"><h2>Company expenses</h2><button type="button" class="btn" onclick="prAct('general_expense','','margin')">+ Add expense</button></div>
      <div class="co-boxes">${box('This month', total(all.filter((e) => String(e.date).slice(0, 7) === ym)))}${box('Every month', total(repeats))}</div>
      <table class="co-list"><thead><tr><th>What</th><th>Line of the P&amp;L</th><th>Month</th><th>How often</th><th>Amount</th></tr></thead><tbody>${all.map((e) => `<tr><td>${esc(e.note)}</td><td><span class="payment-badge active">${esc(lineOf(e))}</span></td><td>${month(e.date)}</td><td><span class="payment-badge ${monthly(e) ? 'due-soon' : 'ok'}">${monthly(e) ? 'Every month' : 'Once'}</span></td><td>${usd(e.amount)}</td></tr>`).join('') || '<tr><td colspan="5">Nothing written yet</td></tr>'}</tbody></table></div>`;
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
      const delivered = r.delivered_at ? new Date(r.delivered_at).toLocaleDateString('en-CA', { timeZone: 'America/New_York' }) : null;
      const closedAt = ((root.prData.events || []).find((e) => e.shipment_id === r.id && e.kind === 'close' && !e.resolved_at) || {}).created_at;
      const adjustments = closedAt ? (root.prData.events || []).filter((e) => e.shipment_id === r.id && e.kind === 'adjustment' && String(e.created_at) > String(closedAt)).map((e) => ({ amount: Number(e.amount), date: new Date(e.created_at).toLocaleDateString('en-CA', { timeZone: 'America/New_York' }) })) : [];
      if (L) {
        const p = root.profitOf(L), f = root.prFacts(L);
        out.push({ order: L.order_number, client: L.client, state: root.closedOf(L) ? 'closed' : 'delivered', delivered, adjustments, profit: p ? c2(p.profit) : null, rows: f ? root.prAccounts(f).rows : [] });
      } else {
        const n = (v) => (v == null || v === '' ? null : Number(v));
        const plan = root.qtPlanMargin({ order_number: r.order_number, fin: r.financing_method === 'summar' ? 'summar' : 'direct', qt_sale: n(r.qt_sale), offer_cost: n(r.offer_cost), us_freight_amount: n(r.us_freight_amount), inspection: n(r.inspection_amount) || 0, qt_pay_days: n(r.qt_pay_days), payment_days: n(r.summar_payment_days) });
        out.push({ order: r.order_number, client: (r.customer_name || '').trim(), state: r.delivered_at ? 'delivered' : 'way', delivered, adjustments, profit: plan, rows: [] });
      }
    }
    return out;
  }
  // an expense that repeats every month (his salary) counts in each month from its own to today
  function expenseLines(events, today) {
    return events.filter((e) => e.kind === 'general_expense' && !e.resolved_at).flatMap((e) => {
      const date = e.event_date ? String(e.event_date).slice(0, 10) : '', one = { note: e.note, amount: Number(e.amount), date };
      if (!(e.detail && e.detail.monthly) || !date) return [one];
      const out = [one];
      for (let m = date.slice(0, 7); m < today.slice(0, 7); ) {
        const y = Number(m.slice(0, 4)), k = Number(m.slice(5));
        m = k === 12 ? (y + 1) + '-01' : y + '-' + String(k + 1).padStart(2, '0');
        out.push({ ...one, date: m + '-01' });
      }
      return out;
    });
  }
  const expensesNow = () => expenseLines(root.prData.events || [], new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' }));

  function prDrawMonth() {
    const host = document.getElementById('prMonth');
    if (host) host.innerHTML = monthHtml(prMonth(loadsNow(), expensesNow()));
  }
  function prAccountantFile() {
    const blob = new Blob(['﻿' + accountantCsv(loadsNow(), expensesNow())], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `BuenTrade_accounts_${new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  const api = { byMonth, prMonth, monthHtml, accountantCsv, prDrawMonth, prAccountantFile, expenseLines, companyView };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
