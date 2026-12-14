// PAY CUSTOMS = THE MONEY THAT GOES OUT TO THE AGENCY (owner 2026-12-13: "debe recibir respuesta de factura que manda aduana y cruzar con el precio cotizado y la diferencia para pagar el precio real o preguntar por la diferencia"):
// QT · INVOICE (filled by the agency's e-mail) · DIFFERENCE (tap "Ask") · PAID (tap "Pay": opens the bank). "Proof" takes the bank screenshot, replies to their e-mail and, once sent, records the payment. Two buttons: "Bill" = their invoice,
// "Proof" = the reply to their e-mail with the bank screenshot, once paid. The same size as the other cards.
(function (root) {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const usd = (n) => '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const MAIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
  const CHECK = '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>';
  const GREEN = 'color:#4ADE80 !important;border-color:rgba(74,222,128,.55) !important;background:rgba(74,222,128,.14) !important;';
  const ASKED = 'Asked the agency about the difference';

  // the agency's own invoice PDF (not the e-mail's text nor the list of its links)
  function prBillDoc(docs) {
    return (docs || []).filter((d) => d.kind === 'customs_invoice' && d.storage_url && /\.pdf$/i.test(d.file_name) && !/_links\.pdf$/i.test(d.file_name)).pop() || null;
  }

  // THE AGREED PRICE is the agency's own, kept on its profile (Providers → Customs & Fees), never our quote (owner 2026-12-13: RG charges $480; asking about the $350 we once quoted would claim for nothing)
  function prAgreedPrice(rates, agencyId, boxesKind) {
    const type = boxesKind === 'combos' ? 'inspection_combos' : 'inspection_cases';
    const own = (rates || []).find((r) => r.provider_id === agencyId && r.service_type === type && Number(r.rate) > 0);
    return own ? Number(own.rate) : null;
  }
  const longDay = (iso) => (iso ? new Date(String(iso).slice(0, 10) + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '[ ]');

  // THE QUESTION, his approved letter (2026-12-13)
  function prAskEmail(q) {
    const who = (String(q.mailSubject || '').match(/\bfrom\s+([A-Za-z0-9&]+)/i) || [])[1] || String(q.payee || '').trim().split(/\s+/)[0] || '';
    const qty = [q.boxes != null ? `${Number(q.boxes).toLocaleString('en-US')} ${q.boxesKind === 'combos' ? 'combos' : 'boxes'}` : '', q.netLb != null ? `${Number(q.netLb).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lb` : ''].filter(Boolean).join(' · ');
    const agreed = q.agreed != null ? usd(q.agreed) : '$[ ]', diff = q.agreed != null ? usd(q.total - q.agreed) : '$[ ]';
    const subject = `Invoice ${q.number} · PO ${q.order} · Price Difference`;
    const text = `Dear ${who ? who + ' ' : ''}Team,

We received invoice ${q.number}, due ${longDay(q.due)}, for the USDA inspection of the load below.

Purchase Order:    ${q.order}
Product:           ${q.product || '[ ]'}
Quantity:          ${qty || '[ ]'}
Received by you:   ${longDay(q.received)}

Agreed price:      ${agreed}
Amount billed:     ${usd(q.total)}
Difference:        ${diff}

We kindly ask you to review this invoice and send us a corrected one, or the detail that supports the difference, before the due date.

Thank you for your prompt attention.

Sincerely,
BuenTrade LLC`;
    return { subject, text };
  }

  // c = { order, bill, paid, canProof, proofSent, askable, asked }
  function prCustomsButtons(c) {
    const bill = c.bill ? `<a class="btn secondary pr-named" href="${esc(c.bill.storage_url)}" target="_blank" rel="noopener" aria-label="The agency's invoice" onclick="event.stopPropagation()">${EYE}<small>Bill</small></a>` : '';
    const proof = `<button class="btn secondary pr-named${c.proofSent ? ' ord-sent' : ''}" style="${GREEN}${c.canProof ? '' : 'opacity:.4;'}"${c.canProof ? '' : ' disabled'} title="${c.canProof ? 'Attach the bank screenshot and reply to their e-mail' : 'Their invoice did not come by e-mail'}" onclick="event.stopPropagation();prCustomsProof('${esc(c.order)}')">${MAIL}<small>Proof</small>${c.proofSent ? `<i class="ord-badge">${CHECK}</i>` : ''}</button>`;
    return `<div class="doc-row pr-doc pr-customs"><span class="pr-doc-b">${bill}${proof}</span></div>`;
  }

  function prDrawCustoms(host, keys, c) {
    if (!host || !c) return;
    const rows = [...host.querySelectorAll('.prwf .oj-step')];
    const card = rows.length === keys.length && rows[keys.indexOf('customs')] && rows[keys.indexOf('customs')].querySelector('.oj-jc');
    if (!card || card.dataset.customs) return;
    card.dataset.customs = '1';
    // tapping the card itself does nothing (owner 2026-12-13: "seguimos con las mismas cosas raras" — any tap opened the old "Customs Bill" window): only Bill, Proof, Ask and Pay act
    const row = rows[keys.indexOf('customs')];
    ['onclick', 'role', 'tabindex'].forEach((n) => row.removeAttribute(n));
    row.style.cursor = 'default';
    card.querySelectorAll('.wf-act, .pr-act, .oj-note').forEach((e) => { e.style.setProperty('display', 'none', 'important'); });
    card.querySelectorAll('.pra-note').forEach((n) => { if (n.textContent.indexOf(ASKED) >= 0) n.remove(); });
    let docs = card.querySelector('.prd-docs');
    if (!docs) { docs = document.createElement('div'); docs.className = 'prd-docs'; card.appendChild(docs); }
    docs.innerHTML = prCustomsButtons(c);
    const boxes = [...card.querySelectorAll('.pra-row .pra-bx')], box = (k) => boxes.find((b) => b.querySelector('.k') && b.querySelector('.k').textContent === k);
    const diff = box('DIFFERENCE'), paid = box('PAID');
    if (diff && c.askable) {
      diff.insertAdjacentHTML('beforeend', `<div class="s">${c.asked ? 'Asked ✓' : 'Ask'}</div>`);
      diff.classList.add('pr-tap');
      diff.setAttribute('onclick', `event.stopPropagation();prCustomsAsk('${esc(c.order)}')`);
    }
    if (paid && !c.paid) { // as in Orders: "Pay" only takes him to the bank
      paid.insertAdjacentHTML('beforeend', '<div class="s">Pay</div>');
      paid.classList.add('pr-tap');
      paid.addEventListener('click', (e) => { e.stopPropagation(); root.prCustomsPay(); });
    } else if (paid && c.proofFile) { // once paid, the box opens the bank screenshot kept on the load
      paid.classList.add('pr-tap');
      paid.addEventListener('click', (e) => { e.stopPropagation(); window.open(c.proofFile.storage_url, '_blank'); });
    }
  }

  const api = { prBillDoc, prAgreedPrice, prAskEmail, prCustomsButtons, prDrawCustoms, PR_ASKED_NOTE: ASKED };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
