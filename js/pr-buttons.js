// ONE BUTTON STYLE ON EVERY CARD OF PAY & RECEIVE (owner 2026-12-13: "revisa todo lo que queremos en TODAS las cards de pay and receive, no las quites, y aplica a pay and receive botones acciones"): the buttons
// that were written out as text become the same logo buttons as Delivery Day, Factoring Advance and Pay Customs (icon + one short word), in the middle of the card. THE SAME NODES are only dressed and moved:
// every button keeps its own action. Pay Carrier also pays the way Pay Customs does: "Pay" (on the PAID box) opens the bank, "Proof" takes the screenshot, replies to the carrier and only then records it.
(function (root) {
  const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICON = {
    mail: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
    wa: svg('<path d="M3 21l1.7-5A9 9 0 1 1 8 19.3L3 21z"/><path d="M9 9c0 3 3 6 6 6"/>'),
    bank: svg('<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9 10v8M15 10v8M19 10v8"/><path d="M3 20h18"/>'),
    up: svg('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 20h16"/>'),
    doc: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    check: svg('<path d="M20 6 9 17l-5-5"/>'),
    flag: svg('<path d="M4 22V4h13l-2 4 2 4H4"/>'),
    minus: svg('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>'),
    receipt: svg('<path d="M5 3v18l2.5-1.5L10 21l2-1.5 2 1.5 2.5-1.5L19 21V3z"/><path d="M9 12h6"/>'),
    back: svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'),
    cal: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'),
  };
  const BADGE = '<i class="ord-badge"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></i>';
  const GREEN = 'color:#4ADE80 !important;border-color:rgba(74,222,128,.55) !important;background:rgba(74,222,128,.14) !important;';
  const PR = { charge: ['Charge', 'plus'], dispute: ['Dispute', 'flag'], claim: ['Claim', 'flag'], credit_note: ['Credit', 'receipt'], promise: ['Promise', 'cal'], short_pay: ['Short', 'minus'], reverse: ['Reverse', 'back'], close: ['Close', 'check'], reopen: ['Reopen', 'back'], adjustment: ['Adjust', 'plus'] };

  // what a button does decides its logo and its one word (never its long text)
  function prButtonFace(action, wa) {
    const a = String(action || ''), pr = (a.match(/prAct\('([a-z_]+)'/) || [])[1];
    if (pr && PR[pr]) return { word: PR[pr][0], icon: PR[pr][1], green: false };
    if (/sendReminder\(/.test(a)) return { word: 'Remind', icon: wa ? 'wa' : 'mail', green: true };
    if (/tellSummar\(/.test(a)) return { word: 'Summar', icon: 'mail', green: true };
    if (/proofReply\(/.test(a)) return { word: 'Proof', icon: 'mail', green: true };
    if (/uploadProof\(/.test(a)) return { word: 'Proof', icon: 'up', green: false };
    if (/prBankFile\(/.test(a)) return { word: 'Bank', icon: 'up', green: false };
    if (/payInvoiceOpen\(/.test(a)) return { word: 'Pay', icon: 'bank', green: false };
    if (/billOpen\(|invReviewOpen\(/.test(a)) return { word: 'Review', icon: 'doc', green: false };
    if (/invCreateOpen\(/.test(a)) return { word: 'Add', icon: 'plus', green: false };
    if (/payOpen\(/.test(a)) return { word: 'Record', icon: 'check', green: false };
    if (/orders\.html/.test(a)) return { word: 'Orders', icon: 'bank', green: false };
    return null;
  }

  const hidden = (e, card) => { for (let n = e; n && n !== card; n = n.parentElement) if (n.style && n.style.display === 'none') return true; return false; };
  function column(card) {
    let docs = card.querySelector('.prd-docs');
    if (!docs) { docs = document.createElement('div'); docs.className = 'prd-docs'; card.appendChild(docs); }
    let row = docs.querySelector('.pr-btns > .pr-doc-b');
    if (!row) { docs.insertAdjacentHTML('beforeend', '<div class="doc-row pr-doc pr-btns"><span class="pr-doc-b"></span></div>'); row = docs.querySelector('.pr-btns > .pr-doc-b'); }
    return row;
  }
  // the element stays the same (and so does what it does): only its face and its place change
  function dress(el, face) {
    const input = el.querySelector('input');
    el.classList.remove('wa-btn', 'pra-btn', 'small');
    el.classList.add('btn', 'secondary', 'pr-named');
    if (!el.getAttribute('title')) el.setAttribute('title', el.textContent.replace(/[→↑]/g, '').replace(/\s+/g, ' ').trim());
    el.innerHTML = `${ICON[face.icon]}<small>${face.word}</small>`;
    if (input) el.appendChild(input);
    if (face.green) el.style.cssText += ';' + GREEN;
    if (el.disabled) el.style.opacity = '.4';
    el.addEventListener('click', (e) => e.stopPropagation());
  }
  function newButton(word, icon, green, sent, run) {
    const b = document.createElement('button'); b.className = 'btn secondary pr-named' + (sent ? ' ord-sent' : '');
    if (green) b.style.cssText = GREEN;
    b.setAttribute('aria-label', word); b.innerHTML = `${ICON[icon]}<small>${word}</small>${sent ? BADGE : ''}`;
    b.addEventListener('click', (e) => { e.stopPropagation(); run(); });
    return b;
  }

  // the copy of the e-mail that brought a document is not the document: it says so (and waits behind "…")
  const prDocName = (file, name) => (/\.txt$|_links\.pdf$/i.test(String(file)) ? 'E-mail' : name);

  // the documents of a card (an eye and a green e-mail each) get their short name under the logo
  function nameDocs(card, key) {
    const seen = new Set();
    card.querySelectorAll('.doc-row.pr-doc:not(.pr-btns):not(.pr-reception):not(.pr-advance):not(.pr-customs)').forEach((row) => {
      const label = row.querySelector('.doc-row-label'), text = label ? label.textContent.trim() : '';
      const name = text === 'QT' ? null : key === 'carrier' ? 'Bill' : key === 'client' ? 'Proof' : /cert/i.test(text) ? 'Cert' : /proof/i.test(text) ? 'Proof' : /invoice|^inv/i.test(text) ? 'Invoice' : 'Doc';
      if (!name) return; // the QT button already says QT
      const eye = row.querySelector('.pr-doc-b > a.btn'), mail = row.querySelector('.pr-doc-b > button.btn');
      const href = eye && eye.getAttribute('href');
      if (href && seen.has(href)) { row.remove(); return; } // the same file twice: one eye
      if (href) seen.add(href);
      const file = (eye && eye.getAttribute('aria-label')) || '';
      if (eye && !eye.querySelector('small')) { eye.classList.add('pr-named'); eye.insertAdjacentHTML('beforeend', `<small>${prDocName(file, name)}</small>`); }
      if (mail && !mail.querySelector('small')) { mail.classList.add('pr-named'); mail.insertAdjacentHTML('beforeend', '<small>Send</small>'); }
    });
  }

  function dressCard(row, key, c) {
    const card = row.querySelector('.oj-jc'); if (!card || !card.classList.contains('prd-tidy') || card.dataset.prb) return;
    card.dataset.prb = '1';
    nameDocs(card, key);
    const carrier = key === 'carrier' && c.carrier && c.carrier.flow ? c.carrier : null;
    [...card.querySelectorAll('.wf-act .wa-btn, .wf-mid .wa-btn, .wf-act a.btn.small, .pra-wrong .pra-btn')].forEach((el) => {
      if (hidden(el, card)) return;
      const action = (el.getAttribute('onclick') || '') + (el.getAttribute('href') || '') + [...el.querySelectorAll('input')].map((i) => i.getAttribute('onchange') || '').join('');
      const face = prButtonFace(action, c.wa); if (!face) return; // a button this file does not know stays exactly as it is
      if (carrier && /payInvoiceOpen\(|proofReply\(/.test(action)) { el.style.display = 'none'; return; } // replaced by "Pay" on the PAID box and "Proof"
      dress(el, face); column(card).appendChild(el);
    });
    card.querySelectorAll('.pra-wrong').forEach((w) => { if (!w.querySelector('button, a, label')) w.remove(); });
    // once it went, the same button stays with its check (as in Orders), to send it again
    if (key === 'reminder' && c.reminded && !c.clientDone) column(card).appendChild(newButton('Remind', c.wa ? 'wa' : 'mail', true, true, () => root.sendReminder(c.order)));
    if (key === 'client' && c.told && !c.clientDone) column(card).appendChild(newButton('Summar', 'mail', true, true, () => root.tellSummar(c.order)));
    if (carrier) drawCarrier(row, card, c.order, carrier);
    // more than two buttons do not fit beside the amounts: they take their own line of the card, side by side
    if (card.querySelectorAll('.prd-docs .btn').length > 2) card.classList.add('pr-many');
  }

  function drawCarrier(row, card, order, k) {
    ['onclick', 'role', 'tabindex'].forEach((n) => row.removeAttribute(n));
    row.style.cursor = 'default';
    card.querySelectorAll('.oj-note').forEach((n) => { if (/Proof sent/.test(n.textContent)) n.style.display = 'none'; });
    column(card).appendChild(newButton('Proof', 'mail', true, k.proofSent, () => root.prCarrierProof(order)));
    const paid = [...card.querySelectorAll('.pra-row .pra-bx')].find((b) => b.querySelector('.k') && b.querySelector('.k').textContent === 'PAID');
    if (paid && !k.paid) {
      paid.insertAdjacentHTML('beforeend', '<div class="s">Pay</div>'); paid.classList.add('pr-tap');
      paid.addEventListener('click', (e) => { e.stopPropagation(); root.prCustomsPay(); }); // "Pay" only opens the bank, as in Orders
    } else if (paid && k.proofFile) {
      paid.classList.add('pr-tap');
      paid.addEventListener('click', (e) => { e.stopPropagation(); root.open(k.proofFile.storage_url, '_blank'); });
    }
  }

  // the carrier's own invoice came by e-mail and is of this load only: it can be paid and answered from the card
  function prCarrierOf(L) {
    const inv = invoiceFor(L, 'freight');
    if (!inv || !inv.mail_from || invLoads(inv).length > 1) return { flow: false };
    const st = steps(L).find((z) => z.key === 'freight');
    return { flow: true, paid: !!(st && st.done), proofSent: !!flowDone(L, 'freight_proof_sent'),
      proofFile: (prData.provider_docs || []).filter((d) => d.shipment_id === L.id && d.kind === 'bank_statement' && String(d.file_name).startsWith('Bank_Carrier_')).pop() || null };
  }

  // the same steps and the same approved text as Pay Customs: screenshot -> reply e-mail -> only after Send is the payment recorded
  async function prCarrierProof(orderNumber) {
    const L = LOADS.find((x) => x.order_number === orderNumber), inv = L && invoiceFor(L, 'freight'), st = L && steps(L).find((z) => z.key === 'freight');
    if (!inv || !inv.mail_from) return showToast('Proof', 'This invoice did not come by e-mail.', true);
    if (st && st.done) return proofReply(orderNumber, 'carrier'); // already recorded as paid: only the proof goes
    if (invLoads(inv).length > 1) return stepClick(orderNumber, 'carrier_pay');
    const total = Number(inv.invoice_total), before = invoiceState(inv), diff = Math.round((total - before.ours) * 100) / 100;
    if (inv.status !== 'approved' && diff < -0.005) return btAlert(`${inv.payee_name} billed ${fmtMoney(total)}, less than the ${fmtMoney(before.ours)} on this load: review their invoice first.`);
    const file = await prPickFile(); if (!file) return;
    const file_base64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(file); });
    const ext = (file.name.match(/\.[A-Za-z0-9]+$/) || [''])[0] || (file.type === 'application/pdf' ? '.pdf' : '.png'), name = `Bank_Carrier_${orderNumber}${ext}`;
    const who = (String(inv.mail_subject || '').match(/\bfrom\s+([A-Za-z0-9&]+)/i) || [])[1] || String(inv.payee_name || '').split(/\s+/)[0];
    const subject = /^\s*re\s*:/i.test(inv.mail_subject || '') ? inv.mail_subject : 'Re: ' + (inv.mail_subject || `Invoice ${inv.invoice_number}`) + ` · PO ${orderNumber}`;
    const text = `Dear ${who} Team,

The payment of ${fmtMoney(total)} for invoice ${inv.invoice_number} (PO ${orderNumber}) has been sent.
The bank screenshot is attached.

Thank you,
BuenTrade`;
    try {
      await bcSendEmailApi({ fromAlias: 'logistics', to: [inv.mail_from], cc: [], subject, text, attachments: [{ filename: name, content: file_base64, contentType: file.type }], allowAttach: true, waInfo: null, fromDisplay: 'Logistics BuenTrade <logistics@buentradegroup.com>', title: `Send the proof — ${orderNumber}` });
    } catch (e) { if (!e.cancelled) showToast('Proof not sent', e.message, true); return; } // nothing is recorded unless the e-mail went out
    try {
      const actor = currentActor();
      if (inv.status !== 'approved') {
        if (diff > 0.005) await callApi('shipments-apply-payment', { kind: 'surcharge', idempotency_key: `pay-carrier-${inv.id}-diff`, actor, order_number: orderNumber, payable_kind: 'freight', cost_type: 'Other', amount: diff, notes: `Billed by the carrier above the agreed freight (invoice ${inv.invoice_number})` });
        await callApi('shipments-apply-payment', { kind: 'invoice_approve', idempotency_key: `approve-${inv.id}`, actor, invoice_id: inv.id, loads: [{ shipment_id: L.id, amount: total }] });
        if (!flowDone(L, 'freight_confirmed')) await callApi('shipments-apply-payment', { kind: 'flow_step', step: 'freight_confirmed', idempotency_key: `invapprove-${inv.id}-${L.id}`, actor, order_number: orderNumber, detail: { invoice: inv.invoice_number } });
      }
      await callApi('shipments-apply-payment', { kind: 'freight', idempotency_key: `paid-freight-${inv.id}`, actor, party_name: inv.payee_name, invoice_id: inv.id, bank_entry_date: prData.today, collection_account: 'Buentrade', allocations: [{ shipment_id: L.id, amount: total, settles: true }] });
      await callApi('shipments-mark-doc-sent', { actor, order_number: orderNumber, doc_type: 'received_file', kind: 'bank_statement', file_name: name, file_base64, content_type: file.type || null, from_party: 'trader', from_name: actor });
      await callApi('shipments-apply-payment', { kind: 'flow_step', step: 'freight_proof_sent', idempotency_key: `proof-${orderNumber}-freight`, actor, order_number: orderNumber, detail: { to: inv.mail_from, invoice: inv.invoice_number } });
      await loadCollections(); showToast('Paid and proof sent', `${orderNumber} — ${fmtMoney(total)}`);
    } catch (e) { await loadCollections(); showToast('The e-mail went out, but the payment was not saved', e.data && e.data.message ? e.data.message : e.message, true); }
  }

  function prButtonsOf(L) {
    const client = steps(L).find((z) => z.key === 'client');
    return { order: L.order_number, wa: !(L.payments_contact_email || L.customer_email) && !!(L.payments_contact_whatsapp || L.payments_contact_phone || L.customer_whatsapp || L.customer_phone), // the reminder goes by e-mail when there is one (owner 2026-12-21)
     
      reminded: !!flowDone(L, 'customer_reminder_sent'), told: !!flowDone(L, 'summar_told_paid'), clientDone: !!(client && client.done), carrier: prCarrierOf(L) };
  }

  function prDrawButtons(host, keys, c) {
    if (!host || !c) return;
    const rows = [...host.querySelectorAll('.prwf .oj-step')];
    if (rows.length !== keys.length) return;
    rows.forEach((row, i) => dressCard(row, keys[i], c));
  }

  const api = { prDocName, prButtonFace, prCarrierOf, prCarrierProof, prButtonsOf, prDrawButtons };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
