// ONE COMPLETE CUSTOMS E-MAIL, SENT EARLY (owner 2026-12-21: "quiero mandar todo con tiempo · no quiero ir y venir con emails a aduanas · esta debe ir a todas las aduanas · default · con tmec etc").
// Send to Customs (Orders and Offers, the two places that send to a customs agency) does, in this order: 1) says what the e-mail promises and the order does not have yet (he decides),
// 2) attaches the customer's T-MEC (js/tmec.js), 3) opens the QT with the plant's BOL beside it so he creates the PRE-INVOICE (only paperwork for customs: no signature, no wire, not the invoice
// the client signs), which is KEPT on the order with the pick-up papers (so it has its eye in the Customs cube and rides again on a resend), 4) the customs e-mail opens with every paper.
(function (root) {
  const clean = (v) => String(v == null ? '' : v).trim();

  // the BOL of the order and the boxes / net weight read from it (nothing is invented: what was not read comes back null)
  function bolOf(s) {
    const docs = ((s && s.pickup_documents) || []).filter((d) => d.storage_url && !/old/i.test(d.label || '')), reads = (s && s.load_readings) || [];
    const plain = (d) => reads.find((r) => r.file_name === d.filename && r.doc_kind === 'bol' && !r.customs_stamp);
    const bol = docs.find((d) => d.label === 'BOL') || docs.find(plain) || docs.find((d) => /(^|[^a-z])bol([^a-z]|$)/i.test(d.filename || ''));
    if (!bol) return null;
    const good = (r) => r.boxes != null && r.net_weight_lb != null && !r.read_error && r.origin !== 'customs_document';
    const r = reads.find((x) => x.file_name === bol.filename && good(x)) || reads.find(good);
    return { url: bol.storage_url, name: clean(bol.label) || clean(bol.filename) || 'BOL', boxes: r ? Number(r.boxes) : null, lb: r ? Number(r.net_weight_lb) : null };
  }

  // what his own customs e-mail promises ("the BOL, Slaughter Letter (SL)…") and what a load WITH documents carries (the USDA certificate): the ones the order does not have yet. It only warns; he decides.
  function missing(s) {
    const docs = ((s && s.pickup_documents) || []).filter((d) => d.storage_url), reads = (s && s.load_readings) || [];
    const has = (rx, kind) => docs.some((d) => rx.test(clean(d.label) + ' ' + clean(d.filename)) || reads.some((r) => r.file_name === d.filename && r.doc_kind === kind));
    const out = [];
    if (!bolOf(s)) out.push('BOL');
    if (!has(/(^|[^a-z])(sl|slaughter)([^a-z]|$)/i, 'slaughter_letter')) out.push('Slaughter Letter (SL)');
    if (s && s.docs_on === true && !has(/usda|certificate|health/i, 'export_certificate')) out.push('USDA certificate');
    return out;
  }

  // the sale line with the BOL's numbers (a kg sale gets the weight converted); the same arithmetic as the real invoice
  function withNumbers(inv, boxes, lb) {
    const li = inv.line_item, weight = li.unit === 'kg' ? Math.round(Number(lb) * 0.45359237 * 100) / 100 : Number(lb);
    li.weight = weight; li.total = Math.round(weight * Number(li.price) * 100) / 100; li.count = Number(boxes); li.count_kind = 'boxes';
    return li;
  }

  // "the BOL, Slaughter Letter (SL), T-MEC, pre-invoice and crossing instructions": his approved sentence, with what else goes
  const extrasText = (extras) => (extras && extras.length ? extras.join(', ') + ' and ' : 'and ');

  // a PDF drawn page by page (pdf.js), no viewer bars and never a blank pane; if it cannot be drawn, the browser's own viewer opens it (same drawing as Orders' half-and-half)
  const pagesDoc = (url) => {
    const u = JSON.stringify(String(url).startsWith('blob:') ? String(url) : encodeURI(decodeURI(String(url))).replace(/#/g, '%23')), lib = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
    return '<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#1b2030}canvas{display:block;width:calc(100% - 20px);max-width:980px;margin:10px auto;background:#fff;border-radius:4px;box-shadow:0 3px 16px rgba(0,0,0,.5)}</style><body>'
      + '<script src="' + lib + 'pdf.min.js"><\/script><script>(async()=>{try{pdfjsLib.GlobalWorkerOptions.workerSrc="' + lib + 'pdf.worker.min.js";const pdf=await pdfjsLib.getDocument(' + u + ').promise;'
      + 'for(let n=1;n<=pdf.numPages;n++){const p=await pdf.getPage(n),v=p.getViewport({scale:2}),c=document.createElement("canvas");c.width=v.width;c.height=v.height;document.body.appendChild(c);await p.render({canvasContext:c.getContext("2d"),viewport:v}).promise;}}catch(e){location.replace(' + u + ')}})()<\/script>';
  };

  // THE BOS LOOK: the invoice window's background and header, the QT's glass, mono labels (the same values as Orders' overlay)
  const CSS = `.pir{position:fixed;inset:0;z-index:100000;background:repeating-linear-gradient(90deg,rgba(255,255,255,.02) 0 1px,transparent 1px 26px) fixed,linear-gradient(180deg,#0E3D8F 0%,#0A2547 18%,#111A2C 45%,#0A0E17 100%) fixed;color:#fff;font-family:Inter,sans-serif;display:flex;flex-direction:column}
.pir-top{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:14px;padding:12px 20px;background:linear-gradient(135deg,#0A2547 0%,#123766 100%);box-shadow:0 2px 10px rgba(10,37,71,.25);flex-shrink:0}
.pir-title{grid-column:2;font:700 14.5px 'Space Grotesk',sans-serif;color:#fff;text-align:center}
.pir-x{grid-column:3;justify-self:end;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;background:rgba(229,72,77,.16);border:1.5px solid rgba(255,138,142,.75);color:#FF9DA1;font-size:15px}
.pir-x:hover{background:linear-gradient(135deg,#F0555A,#D83A40);border-color:#FFB3B6;color:#fff}
.pir-grid{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:14px 20px 20px}
.pir-col{display:flex;flex-direction:column;min-height:0}.pir-cap{font:500 10px 'IBM Plex Mono',monospace;letter-spacing:.16em;color:rgba(255,255,255,.6);margin:0 0 8px}
.pir-doc{flex:1;min-height:0;display:flex;border:1px solid rgba(255,255,255,.18);border-radius:14px;overflow:hidden;background:#1b2030}
.pir-doc iframe{flex:1;border:0;min-height:0;width:100%}
.pir-qt{display:block;position:relative}.pir-qt iframe{position:absolute;top:0;left:0;transform-origin:0 0}
.pir-bar{display:none;justify-content:center;padding:0 20px 16px}
@media (max-width:760px){.pir-grid{grid-template-columns:1fr;grid-template-rows:1fr 1.5fr;padding-bottom:10px}.pir-title{font-size:12.5px}.pir-bar{display:flex}}`;

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  let waiting = null; // the open "pre-invoice" window: { finish(result|null) }

  // the QT inside the window calls this when the pre-invoice was made and kept on the order: { attachment: { filename, content }, docId }
  function deliver(result) { if (waiting) waiting.finish(result || null); }

  // the QT with the plant's BOL beside it; he presses Create Pre-Invoice there. Resolves the delivered pre-invoice, or null if he closes the window (the whole send stops).
  function askPreInvoice(orderNumber, bol, sentOfferId) {
    return new Promise((resolve) => {
      if (!document.getElementById('pirStyle')) { const st = el('style'); st.id = 'pirStyle'; st.textContent = CSS; document.head.appendChild(st); }
      const o = el('div', 'pir'); o.id = 'pirOverlay';
      const top = el('div', 'pir-top'); top.appendChild(el('span', 'pir-title', 'Pre-invoice for customs · ' + orderNumber));
      const x = el('button', 'pir-x', '✕'); x.type = 'button'; x.title = 'Cancel the whole send'; top.appendChild(x); o.appendChild(top);
      const grid = el('div', 'pir-grid'), c1 = el('div', 'pir-col'), c2 = el('div', 'pir-col');
      c1.appendChild(el('div', 'pir-cap', 'THE PLANT\'S BOL'));
      const d1 = el('div', 'pir-doc'), fb = el('iframe'); d1.appendChild(fb); c1.appendChild(d1); fb.srcdoc = pagesDoc(bol.url);
      c2.appendChild(el('div', 'pir-cap', 'THE QT — PRESS CREATE PRE-INVOICE'));
      const d2 = el('div', 'pir-doc pir-qt'), fq = el('iframe'); d2.appendChild(fq); c2.appendChild(d2);
      fq.src = 'trading-tool.html?' + new URLSearchParams({ offerId: sentOfferId, embed: '1', v: String(Date.now()), invoice: '1', half: '1', pre: '1', customs: '1', preBoxes: bol.boxes || '', preLb: bol.lb || '' }).toString();
      grid.appendChild(c1); grid.appendChild(c2); o.appendChild(grid);
      // on a phone the QT keeps its own phone layout, which has no quick bar: the same button, here (the shared green .btn)
      const bar = el('div', 'pir-bar'), mk = el('button', 'btn green', 'Create Pre-Invoice'); mk.type = 'button';
      mk.onclick = () => { try { fq.contentWindow.createAndSendPreInvoice(); } catch (e) { /* the QT is still loading */ } };
      bar.appendChild(mk); o.appendChild(bar);
      document.body.appendChild(o);
      // the QT is drawn at the width it needs for its three columns (the same 780 as Orders' half-and-half) and shrunk to fit its half; on a phone it keeps its own phone layout
      const fit = () => {
        const w = d2.clientWidth, h = d2.clientHeight; if (!w) return;
        const phone = typeof root.matchMedia === 'function' && root.matchMedia('(max-width:760px)').matches, scale = phone || w >= 780 ? 1 : w / 780;
        fq.style.width = (scale === 1 ? w : 780) + 'px'; fq.style.height = (h / scale) + 'px'; fq.style.transform = scale === 1 ? 'none' : 'scale(' + scale + ')';
      };
      setTimeout(fit, 0); setTimeout(fit, 400); if (root.addEventListener) root.addEventListener('resize', fit);
      const finish = (r) => { document.removeEventListener('keydown', onKey); if (root.removeEventListener) root.removeEventListener('resize', fit); waiting = null; o.remove(); resolve(r); };
      const onKey = (e) => { if (e.key === 'Escape') finish(null); };
      document.addEventListener('keydown', onKey);
      x.onclick = () => finish(null);
      waiting = { finish };
    });
  }

  // everything that rides with the plant's papers. { cancelled } stops the send; { extras } are the names for his sentence; { attachment, filed } is the pre-invoice made now.
  async function attach(orderNumber, shipment, customer, attachments, opts) {
    const extras = [], gone = missing(shipment);
    if (gone.length && !(await root.btConfirm('Not found yet on this order: ' + gone.join(', ') + '.\nSend to customs anyway?', 'Send anyway', 'Cancel'))) return { cancelled: true };
    if (root.BTTmec) {
      try {
        if (!customer) throw new Error('the customer could not be loaded');
        attachments.push(await root.BTTmec.attachment(customer, root.currentActor())); extras.push('T-MEC');
      } catch (e) { if (!(await root.btConfirm('The T-MEC could not be attached: ' + e.message + '. Continue without it?', 'Continue without it', 'Cancel'))) return { cancelled: true }; }
    }
    // already made: it was kept with the pick-up papers, so it is among the attachments (and has its eye in Customs)
    if (attachments.some((a) => /^PRE-INV-/i.test(a.filename))) { extras.push('pre-invoice'); return { extras }; }
    try {
      const bol = bolOf(shipment);
      if (!bol) throw new Error('there is no BOL on this order');
      if (!(opts && opts.sentOfferId)) throw new Error('this order has no offer to open the QT');
      const done = await askPreInvoice(orderNumber, bol, opts.sentOfferId);
      if (!done) return { cancelled: true };
      attachments.push(done.attachment); extras.push('pre-invoice');
      return { extras, attachment: done.attachment, filed: done.docId || null };
    } catch (e) {
      if (!(await root.btConfirm('The pre-invoice could not be made: ' + e.message + '. Continue without it?', 'Continue without it', 'Cancel'))) return { cancelled: true };
    }
    return { extras };
  }

  const api = { bolOf, missing, withNumbers, extrasText, askPreInvoice, deliver, attach };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BTCustomsPackage = api;
})(typeof window !== 'undefined' ? window : globalThis);
