// THE CLEAN CARD OF PAY & RECEIVE (owner 2026-12-13, approved working drawing mockups/PR-FLUJO-2026-12-13.html: "Sí, así"): as in Orders — logos only (what each does is read standing on it), ONE money box
// per card (plus the difference, in red, only when there is one), no written sentences; "something is wrong" and the by-hand e-mail of a document wait behind "…". Nothing is removed: the same nodes are
// hidden or moved, so every button, box and click keeps what it did. Computers only; phones are as they were.
(function (root) {
  const filled = (b) => !!b && !!b.v && b.v !== '—';
  const EXTRA = /prMailDoc\(|prAct\('(claim|dispute|reverse|charge|promise|short_pay|credit_note|adjustment|reopen)'/;
  const isExtra = (action) => EXTRA.test(String(action || ''));

  // which of the card's amounts is THE money, and what it is called
  function prMoneyOf(key, boxes, done) {
    const b = (k) => boxes.find((x) => x.k === k), pick = (from, label, green) => (filled(b(from)) ? { from, label, tone: green ? 'green' : 'amber' } : null);
    if (key === 'delivery') return boxes[0] && filled(boxes[0]) ? { from: boxes[0].k, label: boxes[0].k, tone: 'green' } : null;
    if (key === 'balance') return pick('RECEIVED', 'RECEIVED', true) || pick('EXPECTED', 'TO RECEIVE');
    if (key === 'customs' || key === 'carrier') return done ? pick('PAID', 'PAID', true) || pick('INVOICE', 'PAID', true) : pick('INVOICE', 'TO PAY') || pick('QT', 'TO PAY');
    if (key === 'reminder') return done ? pick('PAID', 'PAID', true) : pick('TO COLLECT', 'TO COLLECT');
    if (key === 'client') return done ? pick('CONFIRMED', 'PAID', true) || pick('EXPECTED', 'PAID', true) : pick('EXPECTED', 'CUSTOMER PAYS');
    if (key === 'rem') return pick('IN BANK', 'RECEIVED', true) || pick('EXPECTED', 'TO RECEIVE');
    if (key === 'margin') return pick('REAL', 'PROFIT', true);
    return null;
  }

  const LOGO = {
    bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l9-6 9 6"/><path d="M5 10v8M9 10v8M15 10v8M19 10v8"/><path d="M3 20h18"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l1.7-5A9 9 0 1 1 8 19.3L3 21z"/><path d="M9 9c0 3 3 6 6 6"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>',
  };
  const GREEN = 'color:#4ADE80 !important;border-color:rgba(74,222,128,.55) !important;background:rgba(74,222,128,.14) !important;';
  function button(word, icon, run) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn secondary pr-named';
    b.innerHTML = `${icon}<small>${word}</small>`;
    b.addEventListener('click', (e) => { e.stopPropagation(); run(); });
    return b;
  }
  const actionOf = (el) => (el.getAttribute('onclick') || '') + [...el.querySelectorAll('input')].map((i) => i.getAttribute('onchange') || '').join('');
  const wordOf = (el) => { const s = el.querySelector('small'); return s ? s.textContent.trim() : el.textContent.trim(); };
  // eyes first, then the bank, then the by-hand records, then what goes out
  function rank(el) {
    const w = wordOf(el);
    if (el.tagName === 'A' || w === 'QT' || /prReadEmail/.test(actionOf(el))) return 0;
    if (w === 'Pay') return 1;
    if (/^(Record|Review|Add|Orders)$/.test(w)) return 2;
    return 3;
  }

  function cleanCard(row, key, c) {
    const card = row.querySelector('.oj-jc'); if (!card || !card.classList.contains('prd-tidy') || card.dataset.clean) return;
    card.dataset.clean = '1';
    card.classList.remove('pr-many');
    const done = row.classList.contains('done');
    let docs = card.querySelector('.prd-docs');
    if (!docs) { docs = document.createElement('div'); docs.className = 'prd-docs'; card.appendChild(docs); }
    const own = [...docs.querySelectorAll('.btn')].filter((b) => b.style.display !== 'none');
    // what the drawing shows on the card that was only reachable at its moment or on a box
    if ((key === 'customs' || key === 'carrier') && !done) own.push(button('Pay', LOGO.bank, () => root.prCustomsPay()));
    if (key === 'reminder' && !c.clientDone && !own.some((b) => wordOf(b) === 'Remind')) { const r = button('Remind', c.wa ? LOGO.wa : LOGO.mail, () => root.sendReminder(c.order)); r.style.cssText = GREEN; own.push(r); }
    // behind "…": what is for when something is wrong, the by-hand e-mail of a document and the copy of the e-mail that brought it; a button that cannot be used yet is not drawn
    const copy = (b) => b.tagName === 'A' && wordOf(b) === 'E-mail' && !!b.closest('.pr-doc:not(.pr-advance)');
    const later = (b) => isExtra(actionOf(b)) || copy(b);
    const main = own.filter((b) => !later(b)).sort((a, b) => rank(a) - rank(b)), extra = own.filter((b) => later(b) && !b.disabled);
    const line = document.createElement('div'); line.className = 'doc-row pr-doc pr-line';
    const holder = document.createElement('span'); holder.className = 'pr-doc-b'; line.appendChild(holder);
    main.forEach((b) => holder.appendChild(b));
    // "…" never stands for one thing, and never stands alone: then the buttons are simply shown
    if (extra.length === 1 || (extra.length && !main.length)) extra.forEach((b) => holder.appendChild(b));
    else if (extra.length) {
      extra.forEach((b) => { b.classList.add('pr-ex'); holder.appendChild(b); });
      holder.appendChild(button('More', LOGO.more, () => card.classList.toggle('pr-open'))); // "…" is always the last one, opened or not
    }
    holder.querySelectorAll('.btn').forEach((b) => {
      const w = wordOf(b), doc = /prMailDoc\(/.test(actionOf(b));
      b.classList.add('pr-named');
      b.dataset.tip = w === 'More' ? 'More' : doc ? 'E-mail the document' : w || b.getAttribute('title') || '';
      b.setAttribute('aria-label', b.dataset.tip); b.removeAttribute('title');
    });
    [...docs.children].forEach((e) => { e.style.display = 'none'; });
    docs.appendChild(line);
    drawMoney(card, key, done);
  }

  // ONE money box: the same box node is moved to the right end (so a tap on it still does what it did)
  function drawMoney(card, key, done) {
    const nodes = [...card.querySelectorAll(':scope > .pra > .pra-row > .pra-bx')];
    const text = (n, s) => { const e = n.querySelector(s); return e ? e.textContent.trim() : ''; };
    const boxes = nodes.map((n) => ({ k: text(n, '.k'), v: text(n, '.d') }));
    const m = prMoneyOf(key, boxes, done); if (!m) return; // nothing to show: the card stays as it was
    let side = card.querySelector('.prd-side'); if (!side) { side = document.createElement('div'); side.className = 'prd-side'; card.appendChild(side); }
    [...side.children].forEach((e) => { e.style.display = 'none'; });
    const diff = nodes.find((n, i) => boxes[i].k === 'DIFFERENCE' && (n.classList.contains('bad') || n.querySelector('.s')) && filled(boxes[i]));
    if (diff) { diff.classList.add('prd-money', 'pr-diff'); diff.querySelector('.k').textContent = 'DIFF'; side.appendChild(diff); }
    const node = nodes[boxes.findIndex((x) => x.k === m.from)];
    node.classList.remove('green', 'bad', 'z', 'amber'); node.classList.add('prd-money', m.tone);
    node.querySelector('.k').textContent = m.label;
    const s = node.querySelector('.s'); if (s) s.style.display = 'none';
    side.appendChild(node);
    card.classList.toggle('prd-two', !!diff);
    if (key === 'margin') { // the load's accounts open under the profit box
      node.classList.add('pr-tap'); node.dataset.tip = 'Load accounts';
      node.addEventListener('click', (e) => { e.stopPropagation(); card.classList.toggle('pr-acc-open'); });
    }
  }

  function prDrawClean(host, keys, c) {
    if (!host || !c) return;
    if (!(root.matchMedia && root.matchMedia('(min-width:901px)').matches)) return;
    const rows = [...host.querySelectorAll('.prwf .oj-step')];
    if (rows.length !== keys.length) return;
    host.classList.add('pr-clean');
    rows.forEach((row, i) => cleanCard(row, keys[i], c));
  }

  const api = { prMoneyOf, isExtra, prDrawClean };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
