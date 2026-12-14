// THE BUTTONS OF PAY & RECEIVE (owner approved the drawing 2026-12-12): on each card "If something is wrong" (claim, credit note, dispute with proof,
// reason, promised date, short payment, reversal), the closing of the load and what was written down. A button with nothing to act on stays grey and says why.
// Everything is sent to shipments-apply-payment; nothing is ever erased.
(function (root) {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const usd = (n) => (Number(n) < 0 ? '−$' : '$') + Math.abs(Number(n)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const md = (d) => (d ? `${Number(String(d).slice(5, 7))}/${Number(String(d).slice(8, 10))}/${String(d).slice(0, 4)}` : '');

  const LABEL = { claim: 'Claim', credit_note: 'Credit note', dispute: 'Dispute + proof', reason: 'Reason', charge: 'Add charge', promise: 'Promise', short_pay: 'Short pay reason', reverse: 'Reverse', close: 'Close the load', adjustment: 'Adjustment after closing', reopen: 'Reopen' };
  const CARDS = {
    delivery: [] /* the reception card is the size of an Orders card (owner 2026-12-13) */, balance: [] /* the advance card: Dispute is on its DIFFERENCE box (owner 2026-12-13); Reverse stays on the Final Profit card */, customs: [] /* the Pay Customs card: "Ask" is on DIFFERENCE, charges are added in the bill window, Reverse on the Final Profit card (owner 2026-12-13) */, carrier: ['charge', 'dispute', 'reverse'],
    reminder: ['claim', 'promise'], client: ['short_pay', 'credit_note', 'claim', 'reverse'], rem: ['dispute', 'reverse'], margin: ['close', 'reverse'],
  };

  // the payments recorded on the step of a card (what "Reverse" can act on)
  function paymentsFor(card, records) {
    const of = (k, settled) => records.filter((r) => r.kind === k && (settled === undefined || !!r.settles === settled));
    if (card === 'balance') return of('summar_remanente', false);
    if (card === 'rem') return of('summar_remanente', true);
    if (card === 'customs') return of('customs');
    if (card === 'carrier') return of('freight');
    if (card === 'client') return of('client_paid_summar');
    if (card === 'margin') return records.slice();
    return [];
  }

  // c = { records, events } of ONE load
  function buttonsFor(card, c) {
    const closed = c.events.find((e) => e.kind === 'close' && !e.resolved_at);
    const list = card === 'margin' && closed ? ['adjustment', 'reopen'] : CARDS[card] || [];
    return list.map((a) => {
      let off = '';
      if (closed && card !== 'margin') off = 'This load is closed';
      else if (a === 'reverse' && !paymentsFor(card, c.records).length) off = 'No payment recorded on this step yet';
      else if (a === 'short_pay' && !c.records.some((r) => r.kind === 'client_paid_summar' && !r.settles)) off = 'No partial payment recorded';
      return { action: a, label: LABEL[a], off };
    });
  }

  // what was written on a card, newest last
  function notesFor(card, c) {
    return c.events.filter((e) => (e.step || 'margin') === card || (card === 'margin' && e.kind === 'close')).map((e) => {
      const open = !e.resolved_at, amount = e.amount != null ? ' · ' + usd(e.amount) : '';
      if (e.kind === 'claim' || e.kind === 'dispute') return { id: e.id, tone: open ? 'warn' : 'ok', tag: (e.kind === 'claim' ? 'CLAIM' : 'DISPUTE') + (open ? ' OPEN' : ' SOLVED'), text: e.note + amount + (open ? '' : ' → ' + e.resolution), solve: open };
      if (e.kind === 'credit_note') return { id: e.id, tone: 'warn', tag: 'CREDIT NOTE', text: e.note + amount + (e.detail && e.detail.lowers_profit ? ' · takes money from this load' : ' · record only') };
      if (e.kind === 'reason') return { id: e.id, tone: '', tag: 'REASON', text: e.note };
      if (e.kind === 'promise') return { id: e.id, tone: '', tag: 'PROMISED ' + md(e.event_date), text: e.note || 'the customer said this date' };
      if (e.kind === 'short_pay') return { id: e.id, tone: 'warn', tag: 'PAID SHORT', text: e.note };
      if (e.kind === 'adjustment') return { id: e.id, tone: 'warn', tag: 'ADJUSTMENT ' + md(e.created_at), text: e.note + amount };
      if (e.kind === 'reversal') return { id: e.id, tone: 'warn', tag: 'REVERSED ' + md(e.created_at), text: e.note + amount };
      if (e.kind === 'close') return open ? { id: e.id, tone: 'ok', tag: 'CLOSED ' + md(e.created_at), text: 'Profit ' + (e.detail && e.detail.profit != null ? usd(e.detail.profit) : '—') + ' is kept' } : { id: e.id, tone: '', tag: 'REOPENED', text: e.resolution };
      return null;
    }).filter(Boolean);
  }

  function barHtml(card, order, c) {
    const notes = notesFor(card, c).map((n) => `<div class="pra-note ${n.tone}"><b>${esc(n.tag)}</b><span>${esc(n.text)}</span>${n.solve ? `<button class="pra-mini" onclick="event.stopPropagation();prAct('resolve','${esc(order)}','${card}','${esc(n.id)}')">Solved</button>` : ''}</div>`).join('');
    const buttons = buttonsFor(card, c);
    if (!buttons.length && !notes) return '';
    return `<div class="pra pra-actions" onclick="event.stopPropagation()">${notes}${buttons.length ? `<div class="pra-wrong"><span>If something is wrong</span>${buttons.map((b) => `<button class="btn secondary pra-btn"${b.off ? ` disabled title="${esc(b.off)}"` : ''} onclick="event.stopPropagation();prAct('${b.action}','${esc(order)}','${card}')">${esc(b.label)}</button>`).join('')}</div>` : ''}</div>`;
  }

  // ---------- the form ----------
  const FORMS = {
    claim: { title: 'Claim', fields: [['note', 'What happened'], ['amount', 'Amount (USD, if any)', 'money']] },
    credit_note: { title: 'Credit note', fields: [['note', 'Why'], ['amount', 'Amount (USD)', 'money'], ['lowers', 'Does it take money from this load?', 'pick', [['', 'Select...'], ['no', 'No — the invoice already shows it'], ['yes', 'Yes — we lose this amount']]]] },
    dispute: { title: 'Dispute with proof', fields: [['note', 'What does not match'], ['amount', 'Amount (USD, if any)', 'money'], ['file', 'Proof (picture or PDF)', 'file']] },
    reason: { title: 'Reason for the difference', fields: [['note', 'Why it differs from the QT']] },
    promise: { title: 'The date the customer promised', fields: [['date', 'Date', 'date'], ['note', 'What they said (optional)']] },
    short_pay: { title: 'Close a short payment', fields: [['note', 'Why they paid less']], hint: 'The step closes with what was paid; the rest is written here.' },
    adjustment: { title: 'Adjustment after closing', fields: [['note', 'What it is'], ['amount', 'Amount (USD; minus takes money away)', 'signed']] },
    close: { title: 'Close the load', fields: [['bank', 'I saw every movement of this load in the bank', 'check']], hint: 'The profit is kept as it is today. Later changes are adjustments.' },
    reopen: { title: 'Reopen the load', fields: [['note', 'Why']] },
    reverse: { title: 'Reverse a payment', fields: [['record', 'Which payment', 'record'], ['note', 'Why it was wrong']], hint: 'It is kept and marked as reversed.' },
    resolve: { title: 'Solved', fields: [['note', 'How it was solved']] },
    general_expense: { title: 'General expense (not of one load)', fields: [['note', 'What it is'], ['category', 'Line of the P&L', 'pick', ['Salaries', 'Rent & office', 'Software & phone', 'Bank fees', 'Professional fees', 'Travel', 'Insurance', 'Marketing', 'Other', 'Depreciation & amortization', 'Interest expense', 'Income tax'].map((c) => [c, c])], ['amount', 'Amount (USD)', 'money'], ['date', 'Date paid', 'date'], ['monthly', 'How often', 'pick', [['', 'Once'], ['1', 'Every month from that date']]]] },
  };
  const KIND = { customs: 'Customs', freight: 'Carrier', summar_remanente: 'Summar to us', client_paid_summar: 'Customer to Summar' };
  let ctx = null;

  function fieldHtml([id, label, type, options], c) {
    const i = 'praF_' + id;
    if (type === 'pick') return `<div class="email-modal-field"><label>${esc(label)}</label><select id="${i}">${options.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select></div>`;
    if (type === 'record') return `<div class="email-modal-field"><label>${esc(label)}</label><select id="${i}">${paymentsFor(c.card, c.records).map((r) => `<option value="${esc(r.id)}">${esc(KIND[r.kind] || r.kind)} · ${esc(usd(r.amount))} · ${esc(md(r.bank_entry_date))}</option>`).join('')}</select></div>`;
    if (type === 'check') return `<div class="email-modal-field"><label style="display:flex;gap:8px;align-items:center;"><input type="checkbox" id="${i}" style="width:auto;"> ${esc(label)}</label></div>`;
    if (type === 'file') return `<div class="email-modal-field"><label>${esc(label)}</label><input type="file" id="${i}" accept="image/*,.pdf,application/pdf"></div>`;
    return `<div class="email-modal-field"><label>${esc(label)}</label><input id="${i}"${type === 'date' ? ' type="date"' : ''}${type === 'money' ? ' class="mono" data-money placeholder="0.00"' : ''}${type === 'signed' ? ' class="mono" inputmode="decimal" placeholder="-0.00"' : ''}></div>`;
  }

  // c (optional) = { records, events } of the load, given by the page
  function prAct(action, order, card, eventId) {
    if (action === 'charge') return root.surOpen(order, card === 'customs' ? 'customs' : 'freight');
    const form = FORMS[action]; if (!form) return;
    const c = { card, ...(order ? root.prLoadBook(order) : { records: [], events: [] }) };
    ctx = { action, order, card, eventId, c, key: `pr-${action}-${order || 'general'}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` };
    let ov = document.getElementById('praOverlay');
    if (!ov) { ov = document.createElement('div'); ov.id = 'praOverlay'; ov.className = 'email-modal-overlay'; document.body.appendChild(ov); }
    ov.innerHTML = `<div class="email-modal-box" style="max-width:460px;"><h3>${esc(form.title)}</h3><div class="email-modal-from">${esc(order || 'BuenTrade')}</div>${form.fields.map((f) => fieldHtml(f, c)).join('')}${form.hint ? `<div class="muted" style="font-size:12px;">${esc(form.hint)}</div>` : ''}<div id="praMsg" style="font-size:12.5px;margin-top:6px;"></div><div class="email-modal-actions"><button class="btn secondary" onclick="prActClose()">Cancel</button><button class="wa-btn" id="praSave" onclick="prActSave()">Save</button></div></div>`;
    ov.style.display = 'flex';
    // the same lists and the same calendar as every other window (owner 2026-12-13: "todo igual"), never the computer's own
    if (root.btEnhanceSelect) ov.querySelectorAll('select').forEach((s) => root.btEnhanceSelect(s));
    if (root.btDpAttach) ov.querySelectorAll('input[type="date"]').forEach((i) => root.btDpAttach(i.id));
  }
  function prActClose() { const ov = document.getElementById('praOverlay'); if (ov) ov.style.display = 'none'; }

  async function prActSave() {
    const { action, order, card, eventId, c, key } = ctx;
    const msg = document.getElementById('praMsg'), err = (t) => { msg.textContent = t; msg.style.color = '#FF9C8A'; };
    const val = (id) => { const e = document.getElementById('praF_' + id); return e ? (e.type === 'checkbox' ? e.checked : String(e.value || '').trim()) : ''; };
    const num = (id) => { const v = val(id).replace(/[$,\s]/g, ''); return v === '' ? null : Number(v); };
    const note = val('note'), amount = num('amount'), btn = document.getElementById('praSave');
    if (amount !== null && !Number.isFinite(amount)) return err('Enter a valid amount.');
    if (action === 'credit_note' && !val('lowers')) return err('Say whether it takes money from this load.');
    if (action === 'close' && !val('bank')) return err('Confirm you saw every movement in the bank.');
    if (action !== 'close' && action !== 'promise' && !note) return err('Write what happened.');
    if (action === 'promise' && !val('date')) return err('Enter the date.');
    btn.disabled = true; msg.textContent = 'Saving…'; msg.style.color = 'var(--ink-soft)';
    try {
      const actor = root.currentActor();
      const file = document.getElementById('praF_file'), f = file && file.files && file.files[0];
      if (f) {
        const file_base64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(f); });
        await root.callApi('shipments-mark-doc-sent', { actor, order_number: order, doc_type: 'received_file', kind: 'dispute_proof', file_name: `Dispute_${card}_${order}_${f.name}`, file_base64, content_type: f.type || null, from_party: 'trader', from_name: actor });
      }
      if (action === 'reverse') await root.callApi('shipments-apply-payment', { kind: 'pr_reverse', idempotency_key: key, actor, record_id: val('record'), reason: note });
      else if (action === 'reopen') await root.callApi('shipments-apply-payment', { kind: 'pr_reverse', idempotency_key: key, actor, event_id: c.events.find((e) => e.kind === 'close' && !e.resolved_at).id, reason: note });
      else await root.callApi('shipments-apply-payment', {
        kind: 'pr_event', event: action, event_id: eventId || null, idempotency_key: key, actor, order_number: order || null, step: card || null,
        note: note || null, amount, event_date: val('date') || null,
        detail: action === 'credit_note' ? { lowers_profit: val('lowers') === 'yes' } : action === 'close' ? { bank_seen: true } : action === 'general_expense' ? { category: val('category'), monthly: !!val('monthly') } : null,
      });
      prActClose(); await root.loadCollections(); root.showToast(FORMS[action].title, order || 'Saved');
    } catch (e) { btn.disabled = false; err(e.message || 'Not saved.'); }
  }

  // the files kept by these buttons: the bank statement of the load and the proofs of a dispute
  function filesHtml(card, order, c) {
    const docs = (c.docs || []).filter((d) => (card === 'margin' && d.kind === 'bank_statement') || (d.kind === 'dispute_proof' && String(d.file_name).startsWith(`Dispute_${card}_`)));
    const links = docs.map((d) => `<a class="btn secondary pra-btn" href="${esc(d.storage_url)}" target="_blank" rel="noopener">${d.kind === 'bank_statement' ? 'Bank file' : 'Proof'} · ${esc(String(d.file_name).split('_').pop())}</a>`).join('');
    const upload = card === 'margin' ? `<label class="btn secondary pra-btn" style="cursor:pointer;">Bank file<input type="file" accept="image/*,.pdf,.csv,application/pdf,text/csv" style="display:none;" onchange="prBankFile('${esc(order)}',this)"></label>` : '';
    return links || upload ? `<div class="pra pra-actions" onclick="event.stopPropagation()"><div class="pra-wrong">${upload}${links}</div></div>` : '';
  }
  async function prBankFile(order, input) {
    const f = input.files && input.files[0]; input.value = ''; if (!f) return;
    try {
      const file_base64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(f); });
      await root.callApi('shipments-mark-doc-sent', { actor: root.currentActor(), order_number: order, doc_type: 'received_file', kind: 'bank_statement', file_name: `Bank_${order}_${f.name}`, file_base64, content_type: f.type || null, from_party: 'trader', from_name: root.currentActor() });
      await root.loadCollections(); root.showToast('Bank file saved', order);
    } catch (e) { root.showToast('Bank file not saved', e.message, true); }
  }

  // puts them under each card of the Workflow already drawn
  function prDrawActions(host, order, keys, book) {
    if (!host || !book) return;
    const rows = [...host.querySelectorAll('.prwf .oj-step')];
    if (rows.length !== keys.length) return;
    rows.forEach((row, i) => {
      const card = row.querySelector('.oj-jc');
      if (!card || card.querySelector('.pra-actions')) return;
      card.insertAdjacentHTML('beforeend', filesHtml(keys[i], order, book) + barHtml(keys[i], order, book));
    });
  }

  const api = { paymentsFor, buttonsFor, notesFor, barHtml, filesHtml, prBankFile, prAct, prActClose, prActSave, prDrawActions };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
