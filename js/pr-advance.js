// FACTORING ADVANCE = THE MONEY THAT COMES IN (owner 2026-12-13: "pay and receive es lo que entra y lo que sale, aquí entra el avance; debemos ver cálculo que coincida, respuesta del correo"):
// EXPECTED (what the agreement says should arrive) · RECEIVED (Summar's advance, filled by its e-mail) · DIFFERENCE (red with "Dispute" when they do not match) · IN BANK (tapped with the bank's screenshot).
// Two eyes: "Email" = Summar's own e-mail, "Report" = its advance statement. The same size as the other cards.
(function (root) {
  const c2 = (n) => Math.round(Number(n || 0) * 100) / 100;
  const PO_ADVANCE_PCT = 80; // the agreement: 80% of the pro-forma before delivery

  // WHAT SHOULD ARRIVE (the sum the owner approved): the invoice advance (100 − reserve %) of the Sales Order, less the pro-forma already advanced to the plant (80%), its fee for the first 5 days,
  // the wire fee and the amount Summar holds with it. Only where our own wire covered a gap (cost above the 80%): that is the case proven with Summar's statements. Otherwise nothing is guessed.
  function prAdvanceExpected(soSale, cost, rates) {
    const so = Number(soSale), own = Number(cost);
    if (!(so > 0) || !(own > so * PO_ADVANCE_PCT / 100)) return null;
    return c2(so * (100 - rates.reservePct) / 100 - so * PO_ADVANCE_PCT / 100 - c2(so * rates.poFeePct / 100) - 2 * rates.wireFee);
  }

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';

  // docs = Summar's files of the load: the .txt is its e-mail, the advance .pdf is its report
  function prAdvanceDocs(docs) {
    const adv = (docs || []).filter((d) => d.kind === 'summar_advance' && d.storage_url);
    return { email: adv.filter((d) => /\.txt$/i.test(d.file_name)).pop() || null, report: adv.filter((d) => /\.pdf$/i.test(d.file_name)).pop() || null };
  }
  function prAdvanceButtons(docs) {
    const d = prAdvanceDocs(docs);
    const eye = (doc, name, label) => (doc ? `<a class="btn secondary pr-named" href="${esc(doc.storage_url)}" target="_blank" rel="noopener" aria-label="${label}" onclick="event.stopPropagation()">${EYE}<small>${name}</small></a>` : '');
    const both = eye(d.email, 'Email', 'Summar\'s e-mail') + eye(d.report, 'Report', 'Summar\'s advance report');
    return both ? `<div class="doc-row pr-doc pr-advance"><span class="pr-doc-b">${both}</span></div>` : '';
  }

  // a = { order, docs, difference (number or null), bank (the proof file or null) }
  function prDrawAdvance(host, keys, a) {
    if (!host || !a) return;
    const rows = [...host.querySelectorAll('.prwf .oj-step')];
    const card = rows.length === keys.length && rows[keys.indexOf('balance')] && rows[keys.indexOf('balance')].querySelector('.oj-jc');
    if (!card || card.dataset.advance) return;
    card.dataset.advance = '1';
    const html = prAdvanceButtons(a.docs);
    if (html) {
      let docs = card.querySelector('.prd-docs');
      if (!docs) { docs = document.createElement('div'); docs.className = 'prd-docs'; card.appendChild(docs); }
      docs.innerHTML = html;
    }
    const boxes = [...card.querySelectorAll('.pra-row .pra-bx')], box = (k) => boxes.find((b) => b.querySelector('.k') && b.querySelector('.k').textContent === k);
    const order = esc(a.order), diff = box('DIFFERENCE'), bank = box('IN BANK');
    if (diff && a.difference !== null && Math.abs(a.difference) >= 0.01) {
      diff.insertAdjacentHTML('beforeend', '<div class="s">Dispute</div>');
      diff.classList.add('pr-tap');
      diff.setAttribute('onclick', `event.stopPropagation();prAct('dispute','${order}','balance')`);
    }
    if (bank) {
      if (a.bank) {
        bank.classList.remove('z'); bank.classList.add('green', 'pr-tap');
        bank.querySelector('.d').textContent = '✓';
        bank.setAttribute('onclick', `event.stopPropagation();window.open('${esc(a.bank.storage_url)}','_blank')`);
      } else {
        bank.classList.add('pr-tap');
        bank.insertAdjacentHTML('beforeend', `<div class="s">Confirm</div><input type="file" accept="image/*,.pdf,application/pdf" style="display:none;" onclick="event.stopPropagation()" onchange="prAdvanceBank('${order}',this)">`);
        bank.setAttribute('onclick', 'event.stopPropagation();this.querySelector(\'input\').click()');
      }
    }
  }

  // IN BANK is only green with the bank's own proof: the screenshot he attaches is kept on the load
  async function prAdvanceBank(order, input) {
    const f = input.files && input.files[0]; input.value = ''; if (!f) return;
    try {
      const file_base64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(f); });
      const actor = root.currentActor();
      await root.callApi('shipments-mark-doc-sent', { actor, order_number: order, doc_type: 'received_file', kind: 'bank_statement', file_name: `Bank_Advance_${order}_${f.name}`, file_base64, content_type: f.type || null, from_party: 'trader', from_name: actor });
      await root.loadCollections(); root.showToast('In bank', order);
    } catch (e) { root.showToast('Not saved', e.message, true); }
  }

  const api = { prAdvanceExpected, prAdvanceDocs, prAdvanceButtons, prDrawAdvance, prAdvanceBank };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
