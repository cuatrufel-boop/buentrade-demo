// THE ACCOUNTS ON THE WORKFLOW OF PAY & RECEIVE (owner approved the drawing 2026-12-12, "esta aprobado y no esta construido construye"):
// each card says QT, invoice, paid, difference and the profit up to that step; a short line when something is due or wrong; the last card closes the
// load's accounts and the bank check. It only ARRANGES numbers the page already computes (profitOf, the QT, the invoices, the records): no new formula
// for money, and the differences add up to the page's own profit exactly. Nothing it cannot know is invented: a figure with no source shows "—".
(function (root) {
  const c2 = (n) => Math.round(Number(n || 0) * 100) / 100;
  const has = (n) => n !== null && n !== undefined && !Number.isNaN(Number(n));
  const money = (n) => (n < 0 ? '−$' : '$') + Math.abs(Number(n)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const signed = (n) => (c2(n) > 0 ? '+' + money(n) : money(c2(n)));
  const md = (iso) => (iso ? `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}/${iso.slice(0, 4)}` : '');
  const box = (k, v, tone) => ({ k, v: has(v) ? money(v) : '—', tone: has(v) ? tone || '' : 'z' });
  const txt = (k, v, tone) => ({ k, v: v || '—', tone: v ? tone || '' : 'z' });
  const diff = (n) => ({ k: 'DIFFERENCE', v: has(n) ? signed(n) : '—', tone: !has(n) || Math.abs(n) < 0.005 ? 'z' : n < 0 ? 'bad' : 'good' });
  const gain = (n) => box('PROFIT', n, 'profit');

  // a Saturday or Sunday due date is paid the Friday before
  function payDay(iso) {
    if (!iso) return null;
    const d = new Date(iso + 'T12:00:00Z'), w = d.getUTCDay();
    if (w !== 0 && w !== 6) return null;
    d.setUTCDate(d.getUTCDate() - (w === 6 ? 1 : 2));
    return d.toISOString().slice(0, 10);
  }
  // the invoice came from an address that carries no word of the name the load has for that provider
  function otherPayee(from, name) {
    const domain = String(from || '').split('@')[1];
    if (!domain || !name) return false;
    const host = domain.split('.')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
    const words = String(name).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !/^(llc|inc|logistics|transport\w*|group|services|exports?)$/.test(w));
    const whole = String(name).toLowerCase().replace(/[^a-z0-9]/g, '');
    return !words.some((w) => host.includes(w)) && !host.includes(whole) && !(host.length > 2 && whole.includes(host));
  }

  // f = the facts of one load, every amount already computed by the page
  function prAccounts(f) {
    const summar = f.fin === 'summar';
    const d = {
      sale: has(f.qtSale) ? c2(f.sale - f.qtSale) : null,
      purchase: has(f.qtCost) ? c2(f.qtCost - f.purchase) : null,
      customs: c2(f.qtCustoms - f.customs),
      freight: c2(f.qtFreight - f.freight),
      other: c2(f.qtCharges - f.extras),
      fee: has(f.qtFee) ? c2(f.qtFee - f.fee) : null,
      events: c2(f.eventMoney), // adjustments and credit notes that take money from the load
    };
    const plan = has(f.qtPlan) ? c2(f.qtPlan) : null;
    const step = (...parts) => (plan === null ? null : c2(plan + parts.reduce((n, x) => n + (x || 0), 0)));
    const p1 = step(d.sale, d.purchase), p2 = step(d.sale, d.purchase, d.customs, d.other), p3 = step(d.sale, d.purchase, d.customs, d.other, d.freight);
    const cards = {};

    // DELIVERY DAY = THE RECEPTION (owner 2026-12-13): what arrived, not the money. The money lines stay in the load accounts below.
    const count = (k, v, dec) => ({ k, v: has(v) ? Number(v).toLocaleString('en-US', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 }) : '—', tone: has(v) ? '' : 'z' });
    const r = f.reception || {}, lb = has(r.netLb) && has(r.qtLb) ? c2(r.netLb - r.qtLb) : null;
    cards.delivery = {
      boxes: [count(r.boxesLabel || 'BOXES', r.boxes), count('NET LB', r.netLb, 2),
        { ...diff(d.sale), s: lb !== null && Math.abs(lb) >= 0.005 ? (lb > 0 ? '+' : '−') + Math.abs(lb).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' lb' : '' }, box('LUMPER', r.lumper)],
      sub: null,
      notes: [],
    };
    // FACTORING ADVANCE = the money that comes in (owner 2026-12-13: "solo es ver que coincida"): expected, received, the difference (green when it matches, red when money is missing). The fourth place stays empty so the columns line up with the other cards.
    if (summar) {
      const gap = has(f.advance) && has(f.advanceExpected) ? c2(f.advance - f.advanceExpected) : null;
      cards.balance = { boxes: [box('EXPECTED', f.advanceExpected), box('RECEIVED', f.advance, 'good'), gap === null ? diff(null) : { ...diff(gap), tone: gap < -0.005 ? 'bad' : 'good' }, { k: '', v: '', tone: 'void' }], sub: null, notes: [] };
    }

    const bill = (b, qt, real, deltaValue, profit, name) => {
      const notes = [];
      if (b.paidOn) notes.push({ tag: 'PAID', tone: 'ok', text: md(b.paidOn) });
      else if (b.due) {
        const friday = payDay(b.due);
        notes.push({ tag: 'DUE ' + md(b.due), tone: 'due', text: `${b.invoiceNumber ? 'Invoice ' + b.invoiceNumber : name}${b.dueFromInvoice ? '' : ' · date from the payment terms'}${friday ? ` · a weekend: pay Friday ${md(friday)}` : ''}` });
      }
      if (!b.paidOn && otherPayee(b.mailFrom, b.payee)) notes.push({ tag: 'CHECK PAYEE', tone: 'warn', text: `The invoice came from ${b.mailFrom}, the load says ${b.payee} · confirm name and bank before paying` });
      return { boxes: [box('QT', qt), box('INVOICE', b.invoice), box('PAID', b.paid, 'good'), diff(has(b.invoice) || has(b.paid) ? deltaValue : null), gain(profit)], notes, sub: null };
    };
    // PAY CUSTOMS (owner 2026-12-13): quoted, invoiced, the difference, paid. The due date is on the date box; a payee nobody knows stays marked on the INVOICE box
    const cb = bill(f.customsBill, f.qtCustoms, f.customs, d.customs, p2, 'Customs'), payee = cb.notes.find((n) => n.tag === 'CHECK PAYEE');
    if (payee) Object.assign(cb.boxes[1], { s: 'Check payee', title: payee.text });
    cards.customs = { boxes: [cb.boxes[0], cb.boxes[1], cb.boxes[3], cb.boxes[2]], sub: null, notes: [] };
    cards.carrier = bill(f.freightBill, f.qtFreight, f.freight, d.freight, p3, 'Carrier');

    cards.reminder = {
      boxes: [box('TO COLLECT', c2(f.sale - (f.clientPaid || 0))), txt('PROMISED', f.promised ? md(String(f.promised).slice(0, 10)) : null), box('PAID', f.clientPaid, 'good'), gain(p3)],
      notes: f.clientDone || !f.collectOn ? [] : [{ tag: 'COLLECT ' + md(f.collectOn), tone: 'due', text: 'Ask the customer for the payment date' }], sub: null,
    };
    cards.client = {
      boxes: [box('EXPECTED', f.sale), txt('PROOF', f.hasProof ? 'Received' : null, 'good'), box('CONFIRMED', f.clientPaid, 'good'), diff(has(f.clientPaid) ? c2(f.clientPaid - f.sale) : null), gain(p3)],
      notes: [], sub: null,
    };
    if (!f.clientDone && f.clientDue) {
      cards.client.notes.push({ tag: 'DUE ' + md(f.clientDue), tone: 'due', text: summar && f.perDay ? `Every day after it costs ${money(f.perDay)}` : 'Customer payment' });
      if (summar) cards.client.notes.push({ tag: 'IF THEY PAY YOU', tone: 'warn', text: 'Send it to Summar the next business day, or 15% (minimum $1,000)' });
    }

    if (summar) {
      cards.rem = {
        boxes: [box('EXPECTED', f.closingExpected), box('IN BANK', f.closingReceived, 'good'), gain(f.profit)],
        sub: { name: 'Summar fees', boxes: [box('QT', f.qtFee), box('REAL', f.fee), diff(d.fee), ...(f.held > 0 ? [box('HELD', f.held, 'bad')] : [])] },
        notes: f.closingReceived ? [] : [{ tag: 'AFTER THE CUSTOMER PAYS', tone: 'due', text: f.feeDaysReal ? 'Summar fee with the real days' : `Summar fee counted at ${f.planDays} days until the customer pays` }],
      };
    }

    const total = plan === null ? null : c2(f.profit - plan);
    cards.margin = { boxes: [box('QT', plan), box('REAL', f.profit, 'profit'), diff(total)], notes: [], sub: null };

    // THE LOAD'S ACCOUNTS: what was quoted, what it really is, what already moved
    const rows = [
      ['Sale', f.qtSale, f.sale, f.clientPaid, d.sale],
      ['Purchase', f.qtCost, f.purchase, f.plantPaid, d.purchase],
      ['Freight', f.qtFreight, f.freight, f.freightBill.paid, d.freight],
      ['Customs', f.qtCustoms, f.customs, f.customsBill.paid, d.customs],
      ...(Math.abs(d.other) >= 0.005 ? [['Other charges', f.qtCharges, f.extras, null, d.other]] : []),
      [summar ? 'Summar fees' : 'Interest', f.qtFee, f.fee, null, d.fee],
      ...(Math.abs(d.events) >= 0.005 ? [['Credits and adjustments', 0, d.events, null, d.events]] : []),
      ['Profit', plan, f.profit, null, total],
    ];
    // THE BANK CHECK: what goes out and comes in for this load
    const bank = [];
    if (summar) {
      if (f.wirePlan > 0) bank.push({ what: 'Your wire to Summar' + (f.wireFee ? ' · with the wire fee' : ''), out: c2(f.wirePlan + (f.wireFee || 0)), status: f.wireSentOn ? 'Sent ' + md(f.wireSentOn) : f.plantPaid ? 'Sent' : 'Pending' });
      if (has(f.advance)) bank.push({ what: 'Factoring advance', in: f.advance, status: 'Summar says sent' });
    } else {
      bank.push({ what: 'Plant', out: has(f.plantPaid) ? f.plantPaid : f.purchase, status: f.plantPaid ? 'Paid' : 'Pending' });
    }
    bank.push({ what: 'Customs', out: f.customsBill.paid ?? f.customs, status: f.customsBill.paidOn ? 'Paid ' + md(f.customsBill.paidOn) : 'Pending' });
    bank.push({ what: 'Carrier', out: f.freightBill.paid ?? f.freight, status: f.freightBill.paidOn ? 'Paid ' + md(f.freightBill.paidOn) : 'Pending' });
    if (summar) {
      const closing = f.closingReceived ?? f.closingExpected;
      if (has(closing)) bank.push({ what: 'Factoring closing payment', in: closing, status: f.closingReceived ? 'Received' : 'Expected' });
    } else bank.push({ what: 'Customer', in: f.clientPaid ?? f.sale, status: f.clientDone ? 'Received' : 'Expected' });
    // what Summar held back and owes: it is ours, shown to be asked back
    if (summar && f.held > 0) bank.push({ what: 'Held by Summar', in: f.held, status: 'To ask back' });
    // a credit note that takes money, or an adjustment after closing, moves the bank too
    if (d.events) bank.push({ what: 'Credits and adjustments', [d.events > 0 ? 'in' : 'out']: Math.abs(d.events), status: 'Written on the load' });
    const totalIn = c2(bank.reduce((n, x) => n + (x.in || 0), 0)), totalOut = c2(bank.reduce((n, x) => n + (x.out || 0), 0));
    const net = c2(totalIn - totalOut);
    const checks = [['Customer', !!f.clientDone], ...(summar ? [['Summar', has(f.closingReceived)]] : []), ['Plant', has(f.plantPaid)], ['Carrier', !!f.freightBill.paidOn || !f.qtFreight], ['Customs', !!f.customsBill.paidOn || !f.qtCustoms], ['Bank', !!f.closed]];
    return { cards, rows, bank, totalIn, totalOut, net, matches: Math.abs(net - c2(f.profit)) < 0.015, profit: c2(f.profit), plan, difference: total, checks };
  }

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const OC = { good: 'green', profit: 'green', bad: 'bad', z: 'z', void: 'pr-void' }; // the Orders box, in its colours
  const boxesHtml = (list) => list.map((b) => `<div class="pra-bx oc-box ${OC[b.tone] || ''}"${b.title ? ` title="${esc(b.title)}"` : ''}><div class="k">${esc(b.k)}</div><div class="d">${esc(b.v)}</div>${b.s ? `<div class="s">${esc(b.s)}</div>` : ''}</div>`).join('');
  function cardHtml(card) {
    if (!card) return '';
    return `<div class="pra"><div class="pra-row">${boxesHtml(card.boxes)}</div>${card.sub ? `<div class="pra-sub"><span>${esc(card.sub.name)}</span><div class="pra-row">${boxesHtml(card.sub.boxes)}</div></div>` : ''}${card.notes.map((n) => `<div class="pra-note ${n.tone}"><b>${esc(n.tag)}</b><span>${esc(n.text)}</span></div>`).join('')}</div>`;
  }
  function accountsHtml(a) {
    const num = (v) => (has(v) ? esc(money(v)) : '—');
    const dif = (v) => (has(v) && Math.abs(v) >= 0.005 ? `<td class="${v < 0 ? 'bad' : 'good'}">${esc(signed(v))}</td>` : `<td>${has(v) ? '$0.00' : '—'}</td>`);
    const chips = `<div class="pra-checks">${(a.checks || []).map(([name, done]) => `<span class="${done ? 'done' : ''}">${done ? '✓' : '○'} ${esc(name)}</span>`).join('')}</div>`;
    return `<div class="pra-acc"><table><thead><tr><th>Load accounts</th><th>QT</th><th>Real</th><th>Paid / received</th><th>Difference</th></tr></thead><tbody>${a.rows.map((r) => `<tr class="${r[0] === 'Profit' ? 'tot' : ''}"><td>${esc(r[0])}</td><td>${num(r[1])}</td><td>${num(r[2])}</td><td>${num(r[3])}</td>${dif(r[4])}</tr>`).join('')}</tbody></table>`
      + `<table><thead><tr><th>Bank check</th><th>In</th><th>Out</th><th>Status</th></tr></thead><tbody>${a.bank.map((x) => `<tr><td>${esc(x.what)}</td><td class="good">${x.in ? esc(money(x.in)) : ''}</td><td class="out">${x.out ? esc(money(x.out)) : ''}</td><td class="st">${esc(x.status)}</td></tr>`).join('')}<tr class="tot"><td>Total · in − out ${esc(money(a.net))}</td><td class="good">${esc(money(a.totalIn))}</td><td class="out">${esc(money(a.totalOut))}</td><td class="st">${a.matches ? 'Same as the accounts above' : 'Differs from the profit by ' + esc(money(c2(a.net - a.profit)))}</td></tr></tbody></table>${chips}</div>`;
  }

  // puts them on the Workflow already drawn (looks only: nothing is rebuilt or removed; a failure leaves the Workflow as it was)
  function prDrawAccounts(host, keys, facts) {
    if (!host || !facts) return;
    const a = prAccounts(facts);
    const rows = [...host.querySelectorAll('.prwf .oj-step')];
    if (rows.length !== keys.length) return;
    rows.forEach((row, i) => {
      const card = row.querySelector('.oj-jc');
      if (!card || card.querySelector('.pra')) return;
      card.insertAdjacentHTML('beforeend', cardHtml(a.cards[keys[i]]) + (keys[i] === 'margin' ? accountsHtml(a) : ''));
      if (a.cards[keys[i]]) card.classList.add('has-pra');
    });
    const head = host.querySelector('.pr-days');
    if (head && !head.classList.contains('pra-head')) {
      head.classList.add('pra-head');
      head.innerHTML = headHtml(facts, a);
    }
  }

  // THE TOP CARD AS DRAWN (owner 2026-12-12, his drawing): the order, the next dates one by one, and the profit
  function headHtml(f, a) {
    const tile = (iso, name, done, next) => {
      if (!iso) return '';
      const d = new Date(String(iso).slice(0, 10) + 'T12:00:00Z'), of = (o) => d.toLocaleDateString('en-US', { ...o, timeZone: 'UTC' });
      return `<div class="pra-day"><div class="oc-box ${done ? 'green' : next ? 'amber' : ''}"><div class="d">${d.getUTCDate()}</div><div class="m">${esc(of({ month: 'short' }))} · ${esc(of({ weekday: 'short' }))}</div></div><span>${esc(name)}</span></div>`;
    };
    const days = [[f.customsBill.paidOn || f.customsBill.due, 'Pay Customs', !!f.customsBill.paidOn], [f.freightBill.paidOn || f.freightBill.due, 'Pay Carrier', !!f.freightBill.paidOn], [f.collectOn, 'Collect', !!f.clientDone], [f.clientDue, 'Client Pays', !!f.clientDone]];
    const first = days.filter((x) => x[0] && !x[2]).map((x) => String(x[0]).slice(0, 10)).sort()[0];
    const tone = a.difference === null || Math.abs(a.difference) < 0.005 ? 'z' : a.difference < 0 ? 'bad' : 'good';
    return `<div class="pra-order"><small>ORDER</small><b>${esc(f.order)}</b></div><div class="pra-days">${days.map(([d, n, done]) => tile(d, n, done, !done && String(d).slice(0, 10) === first)).join('')}</div>`
      + `<div class="pra-top">${boxesHtml([box('QT PROFIT', a.plan), box('REAL PROFIT', a.profit, 'profit'), { k: 'DIFFERENCE', v: a.difference === null ? '—' : signed(a.difference), tone }])}</div>`;
  }

  const api = { prAccounts, prDrawAccounts, cardHtml, accountsHtml, headHtml, otherPayee };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
