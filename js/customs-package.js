// ONE COMPLETE CUSTOMS E-MAIL, SENT EARLY (owner 2026-12-21: "quiero mandar todo con tiempo · no quiero ir y venir con emails a aduanas · esta debe ir a todas las aduanas · default · con tmec etc").
// Every e-mail to a customs agency carries, besides the plant's papers, the customer's T-MEC and a PRE-INVOICE made from the plant's BOL. He sees the BOL beside the pre-invoice and only accepts
// (a wrong number is fixed there). Used by Orders and Offers, the two places that send to customs. The pre-invoice is only paperwork: it records nothing and the real invoice stays apart.
(function (root) {
  const clean = (v) => String(v == null ? '' : v).trim();
  const num = (v) => { const n = Number(String(v == null ? '' : v).replace(/[,\s]/g, '')); return Number.isFinite(n) && n > 0 ? n : null; };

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

  // the sale line with the BOL's numbers (a kg sale gets the weight converted); same arithmetic as the Pre-Invoice of the QT
  function withNumbers(inv, boxes, lb) {
    const li = inv.line_item, weight = li.unit === 'kg' ? Math.round(Number(lb) * 0.45359237 * 100) / 100 : Number(lb);
    li.weight = weight; li.total = Math.round(weight * Number(li.price) * 100) / 100; li.count = Number(boxes); li.count_kind = 'boxes';
    return li;
  }
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const draw = (inv, orderNumber, boxes, lb) => { const c = clone(inv); withNumbers(c, boxes, lb); return { doc: root.bcRenderInvoice(c, orderNumber, null, { pre: true }), li: c.line_item }; };

  // "the BOL, Slaughter Letter (SL), T-MEC, pre-invoice and crossing instructions": his approved sentence, with what else goes
  const extrasText = (extras) => (extras && extras.length ? extras.join(', ') + ' and ' : 'and ');

  // THE BOS LOOK (owner 2026-12-21: "esto no es diseño BOS · botones colores bordes"): the overlay background and header of the invoice window, glass tiles like the QT's, pills and labels in IBM Plex Mono, and the shared buttons of css/bt-ui.css (.btn, .btn.secondary, .btn.green)
  const CSS = `.pir{position:fixed;inset:0;z-index:100000;background:repeating-linear-gradient(90deg,rgba(255,255,255,.02) 0 1px,transparent 1px 26px) fixed,linear-gradient(180deg,#0E3D8F 0%,#0A2547 18%,#111A2C 45%,#0A0E17 100%) fixed;color:#fff;font-family:Inter,sans-serif;display:flex;flex-direction:column}
.pir-top{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:14px;padding:12px 20px;background:linear-gradient(135deg,#0A2547 0%,#123766 100%);box-shadow:0 2px 10px rgba(10,37,71,.25);flex-shrink:0}
.pir-title{grid-column:2;font:700 14.5px 'Space Grotesk',sans-serif;color:#fff;text-align:center}
.pir-x{grid-column:3;justify-self:end;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;background:rgba(229,72,77,.16);border:1.5px solid rgba(255,138,142,.75);color:#FF9DA1;font-size:15px}
.pir-x:hover{background:linear-gradient(135deg,#F0555A,#D83A40);border-color:#FFB3B6;color:#fff}
.pir-grid{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:14px 20px 0}
.pir-col{display:flex;flex-direction:column;min-height:0}.pir-cap{font:500 10px 'IBM Plex Mono',monospace;letter-spacing:.16em;color:rgba(255,255,255,.6);margin:0 0 8px}
.pir-doc{flex:1;min-height:0;display:flex;border:1px solid rgba(255,255,255,.18);border-radius:14px;overflow:hidden;background:#1b2030}
.pir-doc iframe{flex:1;border:0;min-height:0;width:100%}
.pir-src{display:flex;gap:10px;flex-wrap:wrap;align-items:stretch;justify-content:center;padding:12px 20px 0}
.pir-tile{min-width:150px;padding:9px 16px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.18);text-align:center}
.pir-tile small{display:block;font:500 9.5px 'IBM Plex Mono',monospace;letter-spacing:.14em;color:rgba(255,255,255,.6)}.pir-tile b{display:block;margin-top:2px;font:700 20px 'Space Grotesk',sans-serif;color:#fff}
.pir-tile.hot{border-color:rgba(63,203,126,.5);background:rgba(63,203,126,.08)}.pir-tile.hot small{color:#7CF0AE}
.pir-from{align-self:center;font:500 11px 'IBM Plex Mono',monospace;padding:4px 12px;border-radius:999px;border:1px solid rgba(90,170,255,.4);color:#5AAAFF}
.pir-fix{display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap;margin:12px 20px 0;padding:10px 16px;border:1px solid rgba(255,200,118,.45);border-radius:14px;background:rgba(255,200,118,.06)}
.pir-fix[hidden]{display:none}
.pir-fix label{font:500 10px 'IBM Plex Mono',monospace;letter-spacing:.14em;color:#FFC876}
.pir-fix input{width:140px;height:38px;box-sizing:border-box;background:rgba(255,255,255,.05);border:1.5px solid rgba(90,170,255,.4);border-radius:10px;color:#fff;padding:0 12px;font:600 14px 'IBM Plex Mono',monospace;text-align:right}
.pir-go{display:flex;gap:12px;justify-content:center;align-items:center;padding:14px 20px}
@media (max-width:760px){.pir-grid{grid-template-columns:1fr;grid-template-rows:1fr 1fr}.pir-go{flex-wrap:wrap}.pir-go .btn{flex:1}.pir-title{font-size:12.5px}}`;

  // a PDF drawn page by page (pdf.js), no viewer bars and never a blank pane; if it cannot be drawn, the browser's own viewer opens it (same drawing as Orders' half-and-half)
  const pagesDoc = (url) => {
    const u = JSON.stringify(String(url).startsWith('blob:') ? String(url) : encodeURI(decodeURI(String(url))).replace(/#/g, '%23')), lib = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
    return '<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#1b2030}canvas{display:block;width:calc(100% - 20px);max-width:980px;margin:10px auto;background:#fff;border-radius:4px;box-shadow:0 3px 16px rgba(0,0,0,.5)}</style><body>'
      + '<script src="' + lib + 'pdf.min.js"><\/script><script>(async()=>{try{pdfjsLib.GlobalWorkerOptions.workerSrc="' + lib + 'pdf.worker.min.js";const pdf=await pdfjsLib.getDocument(' + u + ').promise;'
      + 'for(let n=1;n<=pdf.numPages;n++){const p=await pdf.getPage(n),v=p.getViewport({scale:2}),c=document.createElement("canvas");c.width=v.width;c.height=v.height;document.body.appendChild(c);await p.render({canvasContext:c.getContext("2d"),viewport:v}).promise;}}catch(e){location.replace(' + u + ')}})()<\/script>';
  };
  const showPdf = (frame, url) => { frame.removeAttribute('src'); frame.srcdoc = pagesDoc(url); };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const stat = (label, value, hot) => { const d = el('div', 'pir-tile' + (hot ? ' hot' : '')); d.appendChild(el('small', null, label)); d.appendChild(el('b', null, value)); return d; };
  const fmt = (n) => Number(n).toLocaleString('en-US');
  const money = (n, unit) => (unit === 'kg' ? 'MX$' : '$') + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2 });

  // the review: the BOL on the left, the pre-invoice on the right, one button. Resolves { attachment } on Accept, null on cancel.
  function review(orderNumber, inv, bol) {
    return new Promise((resolve) => {
      if (!document.getElementById('pirStyle')) { const st = el('style'); st.id = 'pirStyle'; st.textContent = CSS; document.head.appendChild(st); }
      const o = el('div', 'pir'); o.id = 'pirOverlay';
      const top = el('div', 'pir-top'); top.appendChild(el('span', 'pir-title', 'Pre-invoice for customs · ' + orderNumber));
      const x = el('button', 'pir-x', '✕'); x.type = 'button'; x.title = 'Cancel the whole send'; top.appendChild(x); o.appendChild(top);
      const grid = el('div', 'pir-grid'), c1 = el('div', 'pir-col'), c2 = el('div', 'pir-col');
      c1.appendChild(el('div', 'pir-cap', '1 · THE PLANT\'S BOL — WHERE THE NUMBERS COME FROM')); const d1 = el('div', 'pir-doc'), fb = el('iframe'); d1.appendChild(fb); c1.appendChild(d1); showPdf(fb, bol.url);
      c2.appendChild(el('div', 'pir-cap', '2 · THE PRE-INVOICE MADE FROM IT')); const d2 = el('div', 'pir-doc'), fp = el('iframe'); d2.appendChild(fp); c2.appendChild(d2);
      grid.appendChild(c1); grid.appendChild(c2); o.appendChild(grid);
      const src = el('div', 'pir-src'); o.appendChild(src);
      const fix = el('div', 'pir-fix'); fix.hidden = true;
      const lb1 = el('label', null, 'BOXES'), in1 = el('input'), lb2 = el('label', null, 'NET WEIGHT (LB)'), in2 = el('input'), upd = el('button', 'btn secondary small', 'Update');
      in1.setAttribute('inputmode', 'numeric'); in2.setAttribute('inputmode', 'decimal'); upd.type = 'button';
      [lb1, in1, lb2, in2, upd].forEach((n) => fix.appendChild(n)); o.appendChild(fix);
      const go = el('div', 'pir-go'), bFix = el('button', 'btn secondary', 'Fix a number'), bOk = el('button', 'btn green', '✓ Accept — continue to the e-mail'); bOk.style.minHeight = '44px'; bFix.type = bOk.type = 'button';
      go.appendChild(bFix); go.appendChild(bOk); o.appendChild(go);
      document.body.appendChild(o);

      let boxes = bol.boxes, lb = bol.lb, doc = null, url = null;
      const show = () => {
        src.textContent = ''; if (url) { URL.revokeObjectURL(url); url = null; }
        if (!num(boxes) || !num(lb)) {
          fp.srcdoc = '<body style="font:16px Inter,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;color:#334;text-align:center;padding:30px">The numbers could not be read from this BOL.<br>Press “Fix a number” and type the boxes and the net weight you see on the left.</body>';
          src.appendChild(stat('BOXES', '—')); src.appendChild(stat('NET WEIGHT', '—')); bOk.disabled = true; fix.hidden = false; return;
        }
        const d = draw(inv, orderNumber, num(boxes), num(lb)); doc = d.doc; url = doc.output('bloburl').toString(); showPdf(fp, url);
        const unit = d.li.unit === 'kg' ? 'kg' : 'lb';
        src.appendChild(stat('BOXES · FROM THE BOL TOTAL', fmt(num(boxes)))); src.appendChild(stat('NET WEIGHT · FROM THE BOL TOTAL', fmt(num(lb)) + ' lb'));
        src.appendChild(stat('PRICE · FROM THE SALE ORDER', (unit === 'kg' ? 'MX$' : '$') + Number(d.li.price).toFixed(4) + ' / ' + unit));
        src.appendChild(stat('TOTAL', fmt(d.li.weight) + ' ' + unit + ' × ' + Number(d.li.price).toFixed(4) + ' = ' + money(d.li.total, d.li.unit), true));
        src.appendChild(el('span', 'pir-from', 'READ FROM ' + String(bol.name).toUpperCase()));
        bOk.disabled = false;
      };
      const close = (r) => { document.removeEventListener('keydown', onKey); if (url) URL.revokeObjectURL(url); o.remove(); resolve(r); };
      const onKey = (e) => { if (e.key === 'Escape') close(null); };
      document.addEventListener('keydown', onKey);
      x.onclick = () => close(null);
      bFix.onclick = () => { in1.value = boxes == null ? '' : boxes; in2.value = lb == null ? '' : lb; fix.hidden = !fix.hidden; if (!fix.hidden) in1.focus(); };
      upd.onclick = () => { boxes = in1.value; lb = in2.value; show(); };
      bOk.onclick = () => { if (!doc) return; const content = doc.output('datauristring').split(',')[1]; close({ attachment: { filename: 'PRE-INV-' + orderNumber + '.pdf', content } }); };
      show();
    });
  }

  // everything that rides with the plant's papers: the T-MEC (js/tmec.js) and the pre-invoice. { cancelled } stops the send; { extras } are the names for his sentence.
  async function attach(orderNumber, shipment, customer, attachments) {
    const extras = [];
    if (root.BTTmec) {
      try {
        if (!customer) throw new Error('the customer could not be loaded');
        attachments.push(await root.BTTmec.attachment(customer, root.currentActor())); extras.push('T-MEC');
      } catch (e) { if (!(await root.btConfirm('The T-MEC could not be attached: ' + e.message + '. Continue without it?', 'Continue without it', 'Cancel'))) return { cancelled: true }; }
    }
    try {
      const bol = bolOf(shipment);
      if (!bol) throw new Error('there is no BOL on this order');
      const sale = await root.callApi('orders-compose-so', { order_number: orderNumber }), inv = sale.document && sale.document.invoice;
      if (!inv || !inv.line_item) throw new Error('this order has no sale to invoice yet');
      const done = await review(orderNumber, inv, bol);
      if (!done) return { cancelled: true };
      attachments.push(done.attachment); extras.push('pre-invoice');
    } catch (e) { if (!(await root.btConfirm('The pre-invoice could not be made: ' + e.message + '. Continue without it?', 'Continue without it', 'Cancel'))) return { cancelled: true }; }
    return { extras };
  }

  const api = { bolOf, withNumbers, extrasText, review, attach };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BTCustomsPackage = api;
})(typeof window !== 'undefined' ? window : globalThis);
