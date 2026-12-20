// THE BUENTRADE CALENDAR (owner 2026-12-14: "este es el calendario buentrade de ahora en adelante", approved drawing mockups/PR-FECHAS-2026-12-13.html), the same on every module: a date box says Today,
// Tomorrow or the day's name for the next six days; from a week on, and for what already passed, it keeps its number. Standing on it says what to do; a day already gone with the work pending is red.
// One file for every screen: it dresses the date boxes each page already draws (nothing about how a page builds them changes). Miami time, as the rest of the system.
(function (root) {
  const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], WD = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const miami = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
  const plus = (ymd, n) => new Date(Date.parse(ymd + 'T00:00:00Z') + n * 86400000);
  const wordFor = (n, d) => (n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n > 1 && n < 7 ? d.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }) : null);

  function btDayWord(ymd, today) {
    const s = String(ymd || '').slice(0, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    const t = today || miami(), n = Math.round((Date.parse(s + 'T00:00:00Z') - Date.parse(t + 'T00:00:00Z')) / 86400000);
    return wordFor(n, plus(s, 0));
  }
  // a box carries "14 · Dec · Mon" but no year: it is the nearest day that matches all of them (how many days from today, or null)
  function btOffset(month, day, weekday, today) {
    const t = today || miami(), mo = String(month).toLowerCase(), wd = weekday ? String(weekday).toLowerCase() : null;
    for (let k = 0; k <= 200; k++) {
      for (const n of k ? [k, -k] : [0]) {
        const d = plus(t, n);
        if (MON[d.getUTCMonth()] === mo && d.getUTCDate() === Number(day) && (!wd || WD[d.getUTCDay()] === wd)) return n;
      }
    }
    return null;
  }
  const wordAt = (n, today) => (n === null ? null : wordFor(n, plus(today || miami(), n)));

  // what has to be done on the day, by the name of the step (only actions that exist on that step)
  const TODO = {
    'Orders': 'Send the documents', 'Purchase Order': 'Send the purchase order', 'Sales Order': 'Send the sales order', 'Freight Order': 'Send the freight order',
    'Sales Confirmation / Proforma': 'Get the sales confirmation and proforma', 'SC / PF': 'Get the sales confirmation and proforma',
    'Load Status': 'Ask the plant for the load status', 'Status': 'Ask the plant for the load status', 'Send 2 Factoring': 'Send the documents to Summar', 'Factoring Breakdown': 'Send the documents to Summar', 'Factoring': 'Send the documents to Summar',
    'Wire': 'Wire the payment', 'Factoring Wire': 'Wire the payment', 'Plant Wire': 'The plant gets paid', 'Pay Plant': 'The plant gets paid', 'Release': 'Send the release number to the carrier', 'Appointment': 'Confirm the pick-up appointment', 'Appt.': 'Confirm the pick-up appointment',
    'Pickup': 'Confirm the pick-up', 'Ship': 'The load ships', 'PU': 'Confirm the pick-up', 'Customs': 'Send the documents to customs', 'Invoice': 'Create and send the invoice', 'Delivery': 'The load reaches the border', 'Sign & Close': 'The customer signs the invoice',
    'Delivery Day': 'Check the reception; claim if short', 'Factoring Advance': 'Record what Summar sent', 'Pay Customs': 'Pay customs, then send the proof', 'Pay Carrier': 'Pay the carrier, then send the proof', 'Carrier': 'Pay the carrier',
    'Collection Day': 'Remind the customer', 'Collect': 'Remind the customer', 'Client Full Payment Confirmation': 'Upload the customer’s proof, tell Summar', 'Client Pays': 'The customer pays',
    'Factoring Closing Payment': 'Record Summar’s last payment', 'BuenTrade Final Profit': 'Close the load',
  };
  function btWhatToDo(name, o) {
    const s = o || {};
    if (s.done) return 'Done';
    const what = s.sent ? 'Sent — waiting for the answer' : TODO[String(name || '').trim()] || '';
    const warn = (s.warnings || []).join(' · ');
    return [s.late && what ? 'Late — ' + what : what, warn].filter(Boolean).join(' · ');
  }

  const api = { btDayWord, btOffset, btWhatToDo };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  Object.assign(root, api);

  // ---------- on the screen ----------
  const doc = root.document; if (!doc) return;
  const text = (e, q) => { const n = e && e.querySelector(q); return n ? n.textContent.trim() : ''; };
  const stageOfCard = (card) => { const rt = card && card.querySelector('.oc-sg .oc-rt'); return rt ? text(rt.parentElement, 'span') : ''; };
  function warningsOf(row) {
    const out = [], notes = [...row.querySelectorAll('.pra-note')];
    if (notes.some((n) => text(n, 'b') === 'CHECK PAYEE') || [...row.querySelectorAll('.pra-bx .s')].some((s) => s.textContent.trim() === 'Check payee')) out.push('Invoice from another e-mail: check the bank');
    const friday = notes.map((n) => (text(n, 'span').match(/pay Friday [\d/]+/) || [])[0]).find(Boolean);
    if (friday) out.push('Weekend: ' + friday);
    return out;
  }
  // where the box stands tells what it is about
  function contextOf(box, offset) {
    if (!box.closest('.prd-date, .pr-moment, .pra-day, .oc-tk')) return null; // only a date box speaks: an amount box keeps its own look and its own hover
    const row = box.closest('.oj-step'), green = box.classList.contains('green');
    if (row) {
      const done = row.classList.contains('done'), warnings = done ? [] : warningsOf(row);
      return { name: text(row, '.oj-jh .nm-full') || text(row, '.oj-jh .nm'), done, sent: text(box, '.k') === 'SENT', late: !done && offset !== null && offset < 0, warnings };
    }
    const tile = box.closest('.pr-moment, .pra-day');
    if (tile) return { name: text(tile, '.n') || text(tile, ':scope > span'), done: green, late: !green && offset !== null && offset < 0 };
    if (box.closest('.oc-tk')) {
      const card = box.closest('.oc'), stage = stageOfCard(card); if (!stage) return null;
      return { name: stage, done: green, late: !green && offset !== null && offset < 0 };
    }
    return null;
  }
  function tell(box, ctx) {
    const what = btWhatToDo(ctx.name, ctx); if (!what) return;
    box.dataset.btDo = what;
    if (ctx.done) box.dataset.btDone = '1';
    if ((ctx.late || (ctx.warnings || []).some((w) => /another e-mail/.test(w)))) box.classList.add('bt-late');
  }
  function setWord(box, d, w) { d.textContent = w; box.classList.add('bt-word'); }
  function dressBox(box) {
    box.dataset.bt = '1';
    const d = box.querySelector(':scope > .d'), m = box.querySelector(':scope > .m'), k = box.querySelector(':scope > .k');
    let offset = null, x;
    if (d && m && /^\d{1,2}$/.test(d.textContent.trim()) && (x = m.textContent.trim().match(/^([A-Za-z]{3})\s*·\s*([A-Za-z]{3})$/))) { // the date box: 14 · Dec · Mon
      offset = btOffset(x[1], d.textContent.trim(), x[2]);
      const w = wordAt(offset); if (w) setWord(box, d, w);
    } else if (d && m && (x = d.textContent.trim().match(/^(\d{1,2}) ([A-Za-z]{3})$/)) && /^[A-Za-z]{3}$/.test(m.textContent.trim())) { // the date box: "6 Jan" with the weekday under it (owner 2026-12-19)
      offset = btOffset(x[2], x[1], m.textContent.trim());
      const w = wordAt(offset); if (w) setWord(box, d, w);
    } else if (d && (x = d.textContent.trim().match(/^([A-Za-z]{3}) (\d{1,2})$/))) { // "Dec 14" as the big line
      const w = wordAt(btOffset(x[1], x[2])); if (w) d.textContent = w;
    } else if (m && (x = m.textContent.trim().match(/^([A-Za-z]{3}) (\d{1,2}) · ([A-Za-z]{3})$/))) { // the small line under a price
      const w = wordAt(btOffset(x[1], x[2], x[3])); if (w) m.textContent = w;
    } else if (m && (x = m.textContent.trim().match(/^(\d{1,2}) ([A-Za-z]{3}) · ([A-Za-z]{3})$/))) { // the same line, day first
      const w = wordAt(btOffset(x[2], x[1], x[3])); if (w) m.textContent = w;
    }
    if (k && (x = k.textContent.trim().match(/^FROM ([A-Z]{3}) (\d{1,2})$/))) { const w = wordAt(btOffset(x[1], x[2])); if (w) k.textContent = 'FROM ' + w.toUpperCase(); }
    const ctx = contextOf(box, offset); if (ctx) tell(box, ctx);
  }
  // Pay & Receive's list: "COLLECT DEC 22 · 8 DAYS" becomes "COLLECT · Today / Tomorrow / Friday"
  function dressHero(hero) {
    hero.dataset.bt = '1';
    const small = hero.querySelector('small'), big = hero.querySelector('b'); if (!small || !big) return;
    const x = small.textContent.trim().match(/^(COLLECT|PAY) ([A-Z]{3}) (\d{1,2})$/), card = hero.closest('.oc');
    const y = x ? null : small.textContent.trim().match(/^(COLLECT|PAY) (\d{1,2}) ([A-Z]{3})$/); // day first (owner 2026-12-19)
    if (x || y) { const w = wordAt(x ? btOffset(x[2], x[3]) : btOffset(y[3], y[2])); if (w) { small.textContent = (x || y)[1]; big.textContent = w; hero.classList.add('bt-word'); } }
    const company = card && card.classList.contains('pr-co'), name = company ? 'Pay ' + text(card, '.nm') : '';
    const what = company ? (hero.textContent.includes('✓') ? 'Done' : name) : btWhatToDo(stageOfCard(card), { done: hero.textContent.includes('✓'), late: /^LATE/.test(small.textContent) });
    if (what) hero.dataset.btDo = what;
  }
  function scan() {
    doc.querySelectorAll('.oc-box:not([data-bt])').forEach(dressBox);
    doc.querySelectorAll('.pr3-bx.hero:not([data-bt])').forEach(dressHero);
  }

  function start() {
    const style = doc.createElement('style');
    style.textContent = 'html body .oc-box.bt-word > .d{font-size:14px !important;line-height:1.25 !important;white-space:nowrap;} html body .oc-box.bt-word > .m{display:none !important;}'
      + ' html body .oc-box.bt-word > .r{display:none !important;}'
      + ' html body .pr3-bx.hero.bt-word > b{font-size:15px !important;white-space:nowrap;}'
      + ' html body .oc-box.bt-late{border-color:rgba(255,120,110,.8) !important;background:rgba(255,120,110,.18) !important;} html body .oc-box.bt-late > .d,html body .oc-box.bt-late > .k{color:#FF9C8A !important;}'
      + ' [data-bt-do]{cursor:help;} #btTip{position:fixed;z-index:2147483000;pointer-events:none;display:none;max-width:320px;font:600 12px Inter,system-ui,sans-serif;background:#06122a;color:#fff;border:1px solid rgba(90,170,255,.55);border-radius:8px;padding:8px 11px;box-shadow:0 8px 24px rgba(0,0,0,.45);}';
    doc.head.appendChild(style);
    const tip = doc.createElement('div'); tip.id = 'btTip'; doc.body.appendChild(tip);
    // one hover, not two: while ours shows, the browser's own is held back and then given back (the sentences a page keeps on the date box stay where they are, and are read in ours)
    let held = [];
    const release = () => { held.forEach(([n, t]) => n.setAttribute('title', t)); held = []; };
    const hide = () => { tip.style.display = 'none'; release(); };
    const show = (el) => {
      release();
      for (let n = el; n && n !== doc.body; n = n.parentElement) if (n.hasAttribute('title')) { held.push([n, n.getAttribute('title')]); n.removeAttribute('title'); }
      const why = el.dataset.btDone ? '' : held.filter(([n]) => n === el || n.classList.contains('prd-date')).map(([, t]) => t.replace(/\n/g, ' · ')).filter(Boolean).join(' · ');
      tip.textContent = why ? el.dataset.btDo + ' · ' + why : el.dataset.btDo; tip.style.display = 'block';
      const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      let left = r.right + 10, top = r.top + r.height / 2 - h / 2;
      if (left + w > root.innerWidth - 8) left = Math.max(8, r.left - w - 10);
      tip.style.left = left + 'px'; tip.style.top = Math.max(8, Math.min(top, root.innerHeight - h - 8)) + 'px';
    };
    doc.addEventListener('mouseover', (e) => { const el = e.target.closest && e.target.closest('[data-bt-do]'); if (el) show(el); else hide(); });
    doc.addEventListener('scroll', hide, true);
    new MutationObserver(scan).observe(doc.body, { childList: true, subtree: true });
    scan();
  }
  if (doc.body && doc.readyState !== 'loading') start(); else doc.addEventListener('DOMContentLoaded', start);
})(typeof window !== 'undefined' ? window : globalThis);
