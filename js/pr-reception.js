// DELIVERY DAY = WHAT THE RECEPTION OF THE LOAD SHOWS (owner 2026-12-13: "delivery day debe mostrarnos datos de lo que arroja la recepción de la carga"): boxes, pallets, net weight, the difference
// with the QT and the lumper; the stamped BOL (eye "Bol") and the claim e-mail to the plant (envelope "Claim", with the sent check). Nothing is invented: a figure or a paper with no source shows "—"
// or stays "[ ]" for the trader to write. The documents and readings are Orders' own (shipments-search); nothing new is stored.
(function (root) {
  const num = (v) => (v === null || v === undefined || v === '' || Number.isNaN(Number(v)) ? null : Number(v));
  const fix2 = (n) => Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const longDay = (iso) => (iso ? new Date(String(iso).slice(0, 10) + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '[ ]');

  // op = the load as Orders sees it; L = the load as Pay & Receive sees it; extra = the charges paid on the carrier's bill
  function prReceptionFacts(op, L, extra) {
    const o = op || {}, docs = o.pickup_documents || [], received = o.received_documents || [], readings = o.load_readings || [];
    const stamped = readings.find((r) => r.doc_kind === 'bol' && r.customs_stamp) || readings.find((r) => r.doc_kind === 'bol');
    const bolDoc = stamped && docs.find((d) => d.filename === stamped.file_name && d.storage_url);
    const first = String(L.plant || o.plant_name || '').trim().split(/\s+/)[0] || '';
    const plantInvoice = first && received.find((d) => d.storage_url && (d.kind === 'folder_file' || d.kind === 'plant_invoice') && /inv/i.test(d.file_name) && d.file_name.toLowerCase().includes(first.toLowerCase()));
    const names = docs.map((d) => d.filename || '').join(' | ');
    const found = (re) => (names.match(re) || [])[1] || null;
    const lumper = (extra || []).filter((r) => /lumper/i.test(`${r.cost_type || ''} ${r.name || ''} ${r.label || ''}`)).reduce((n, r) => n + Number(r.amount || 0), 0);
    const perLb = num(o.sale_per_lb), qtSale = num(L.qt_sale);
    return {
      boxes: num(o.real_boxes), boxesLabel: o.real_boxes_kind === 'combos' ? 'COMBOS' : 'BOXES',
      pallets: null, // no document reading gives pallets yet
      netLb: num(L.real_weight), qtLb: qtSale && perLb ? Math.round((qtSale / perLb) * 100) / 100 : null,
      lumper: lumper > 0 ? Math.round(lumper * 100) / 100 : null,
      bol: bolDoc ? { url: bolDoc.storage_url, name: bolDoc.filename, stamped: !!stamped.customs_stamp } : null,
      plantInvoice: plantInvoice ? { url: plantInvoice.storage_url, name: plantInvoice.file_name } : null,
      plantShort: first, plantOrder: found(/order[ _#-]*(\d{5,})/i), bolNumber: found(/(?:^|\| )bol[ _#-]*(\d{5,})/i),
      to: o.plant_email || '', cc: String(o.plant_email_cc || '').split(/[,;\s]+/).filter(Boolean),
    };
  }

  // THE CLAIM E-MAIL, his wording and his order (2026-12-13): "Dear <Plant> Team," > formal notice > shipment > weights and amount > noted on the BOL > request > enclosed > no prejudice > thanks.
  // The weight the plant invoiced is not read from its invoice yet, so it, the shortage and the amount stay "[ ]" for him to write.
  function prClaimEmail(f) {
    const v = (x) => x || '[ ]';
    const subject = `Claim · PO ${f.order} · Short Weight`;
    const text = `Dear ${f.plantShort ? f.plantShort + ' ' : ''}Team,

Please accept this e-mail as formal written notice of a short-weight claim on the shipment below.

Purchase Order: ${f.order}
${f.plantShort || 'Plant'} Order: ${v(f.plantOrder)}
Bill of Lading: ${v(f.bolNumber)}
Product: ${v(f.product)}
Shipped: ${longDay(f.shipped)}
Received: ${longDay(f.received)}

Invoiced weight: [ ] lb
Received weight: ${f.netLb != null ? fix2(f.netLb) : '[ ]'} lb
Shortage: [ ] lb
Unit price: $${f.price != null ? fix2(f.price) : '[ ]'} per lb
Claim amount: $[ ]

The shortage was noted on the signed Bill of Lading at delivery.

We kindly request a credit memo or refund for the claim amount, and your written confirmation by [date].

Enclosed: Purchase Order, your invoice, signed Bill of Lading, weight records and proof of payment.

This notice is submitted without prejudice to any other rights we may have.

Thank you for your prompt attention.

Sincerely,
BuenTrade LLC`;
    return { subject, text };
  }

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const MAIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
  const CHECK = '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>';
  const GREEN = 'color:#4ADE80 !important;border-color:rgba(74,222,128,.55) !important;background:rgba(74,222,128,.14) !important;';

  // the two buttons of the card: the stamped BOL and the claim e-mail, the name under each logo
  function prReceptionButtons(f) {
    const eye = f.bol ? `<a class="btn secondary pr-named" href="${esc(f.bol.url)}" target="_blank" rel="noopener" aria-label="${f.bol.stamped ? 'Stamped BOL' : 'BOL'}" onclick="event.stopPropagation()">${EYE}<small>Bol</small></a>` : '';
    const mail = `<button class="btn secondary pr-named${f.sent ? ' ord-sent' : ''}" style="${GREEN}" aria-label="Claim e-mail to the plant" onclick="event.stopPropagation();prClaimSend('${esc(f.order)}')">${MAIL}<small>Claim</small>${f.sent ? `<i class="ord-badge">${CHECK}</i>` : ''}</button>`;
    return `<div class="doc-row pr-doc pr-reception"><span class="pr-doc-b">${eye}${mail}</span></div>`;
  }

  function prDrawReception(host, keys, f) {
    if (!host || !f) return;
    const rows = [...host.querySelectorAll('.prwf .oj-step')];
    const card = rows.length === keys.length && rows[keys.indexOf('delivery')] && rows[keys.indexOf('delivery')].querySelector('.oj-jc');
    if (!card || card.querySelector('.pr-reception')) return;
    let docs = card.querySelector('.prd-docs');
    if (!docs) { docs = document.createElement('div'); docs.className = 'prd-docs'; card.appendChild(docs); }
    docs.insertAdjacentHTML('beforeend', prReceptionButtons(f));
  }

  const api = { prReceptionFacts, prClaimEmail, prReceptionButtons, prDrawReception };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
