// Shared "review before sending" email modal + send call — one real implementation instead of
// four separate copies (offers.html, orders.html, trading-tool.html, plants.html) that had
// already drifted apart in real, confirmed ways: plants.html had no CC/attachments/WhatsApp at
// all, trading-tool.html had no EMAIL_SIGNATURE constant and silently ignored edits to the To
// field, and three of the four had a wrong phone number in their local signature copy. This is
// the fix for that whole class of bug, not just the phone number.
//
// quotes.html is deliberately NOT part of this unification — it has a genuinely different,
// working batch/multi-recipient modal (rqOpenEmailModal, one card per recipient, per-item
// onSent callbacks, an isOffer-gated real-API-vs-Gmail-link split) built for a different job
// (asking many plants for a price at once). Folding a real, working, differently-shaped system
// into this one would be a rewrite risking regression to a system that isn't broken, not a fix.
//
// Deliberately keeps every calling file's own sendEmailApi(...) function signature and every one
// of its ~50 real call sites completely unchanged — only the modal markup, the open/cancel/confirm
// logic, and the actual fetch to the backend move here. Each file's sendEmailApi becomes a thin
// wrapper wiring its own existing positional args into bcSendEmailApi's one shared implementation.

// THE HISTORY OF WHAT WENT OUT (owner 2026-11-21): every real send (an e-mail that left, a WhatsApp the trader confirmed) is noted here, and the page hands it to the server with the document it just marked as sent
// (bcTakeSends). Only what mentions that order in its subject / message is handed over, and only what is under two minutes old, so a send of another order or an older one is never written on the wrong step.
let bcSendLog = [];
// E-MAILS TO A PLANT: "release number" and "proforma" are in BOLD (owner 2026-12-09: "pon en negrita release number y proforma… para todos los correos a planta").
// The HTML twin of the plain text (the window sends it only while the text is unedited, like the customs e-mail): escaped, lines kept, the two words wrapped. "proforma invoice" is one bold phrase.
function btPlantBoldHtml(text){ // the words "proforma" and "release" go in bold (owner 2026-12-10, on the PO e-mail he approved: "proforma and release en negrita")
  const esc = String(text == null ? '' : text).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  return esc.replace(/\b(release|proforma|payment)\b/gi, '<b>$1</b>').replace(/\n/g, '<br>');
}
function bcNoteSend(s){
  bcSendLog = bcSendLog.filter(x => Date.now() - x.at < 120000);
  bcSendLog.push(Object.assign({ at: Date.now(), ref: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random() }, s));
}
function bcTakeSends(orderNumber){
  const tail = String(orderNumber || '').replace(/^BT-/, '');
  const mine = bcSendLog.filter(x => Date.now() - x.at < 120000 && tail && String(x.subject || '').includes(tail));
  bcSendLog = bcSendLog.filter(x => !mine.includes(x));
  return mine.map(x => ({ channel: x.channel, from: x.from, to: x.to, cc: x.cc, subject: x.subject, ref: x.ref }));
}
const BC_EMAIL_SIGNATURE = '\n\n--\nBuenTrade — GOOD TRADE. GOOD BUSINESS.\nBuenTrade LLC\n1525 N Park Dr, Suite 104, Weston, FL 33326\n+1 754-248-1016 · buentradegroup.com';

let bcEmailModalResolve = null;
let bcEmailModalWaInfo = null;

// Injected once, on first use — the exact same modal every calling page used to hand-copy, using
// the same CSS classes (.email-modal-overlay/.email-modal-box/.email-modal-field/...) every one
// of those pages already defines in its own <style> block, so nothing there needs to change.
// icons and the grow-to-fit box shared by every message window (same as Quotes' review windows — css/bt-ui.css "MESSAGE WINDOWS")
const BT_WA_SVG = `<svg viewBox="0 0 24 24" fill="currentColor" ><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.86 9.86 0 0 0 12.04 2zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.22 8.22 0 0 1-1.26-4.4c0-4.55 3.7-8.25 8.26-8.25 2.2 0 4.27.86 5.83 2.42a8.2 8.2 0 0 1 2.42 5.84c0 4.55-3.71 8.25-8.26 8.25zm4.52-6.18c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.78.97-.15.16-.29.18-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43-.14-.01-.31-.01-.47-.01-.16 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.16 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.07-.1-.23-.16-.48-.28z"/></svg>`;
const BT_MAIL_SVG = `<svg viewBox="0 0 24 24" fill="currentColor" ><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>`;
const BT_X_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
function btFitBox(t){ if (!t || !t.offsetParent) return; t.style.overflowY = 'hidden'; t.style.height = 'auto'; t.style.height = (t.scrollHeight + (t.offsetHeight - t.clientHeight)) + 'px'; t.style.overflowY = t.scrollHeight > t.clientHeight + 1 ? 'auto' : 'hidden'; } // grows to its text (+ its border); a scrollbar only appears once the max height is reached
// a tiny window (owner 2026-11-23, a ~460px-high screen): if the message still does not fit its window, the letters get a little smaller (down to 10.5px) until ALL of it shows — no inner scroll bar
function btShrinkToFit(overlayId){ const ov = document.getElementById(overlayId), box = ov && ov.querySelector('.email-modal-box'), t = ov && ov.querySelector('#emailModalBody'); if (!t || !t.offsetParent) return; t.style.fontSize = ''; btFitBox(t); let fs = parseFloat(getComputedStyle(t).fontSize) || 14; while (fs > 10.5 && (t.scrollHeight > t.clientHeight + 1 || (box && box.scrollHeight > box.clientHeight + 1))){ fs -= .5; t.style.fontSize = fs + 'px'; btFitBox(t); } }
function btFitAll(overlayId){ const fit = () => { document.querySelectorAll('#' + overlayId + ' textarea').forEach(t => btFitBox(t)); btShrinkToFit(overlayId); }; fit(); setTimeout(fit, 80); }
function bcEnsureEmailModal(){
  if (document.getElementById('emailModalOverlay')) return;
  const wrap = document.createElement('div');
  wrap.innerHTML = `
<div id="emailModalOverlay" class="email-modal-overlay" style="display:none;">
  <div class="email-modal-box">
    <div class="bt-modal-head">
      <div class="rq-wa-titlebar"><span class="rq-wa-logo rq-em-logo">${BT_MAIL_SVG}</span><h3 id="emailModalTitle">Review before sending</h3></div>
      <button type="button" class="bt-x" onclick="emailModalCancel()" title="Close" aria-label="Close">${BT_X_SVG}</button>
    </div>
    <div class="email-modal-from" id="emailModalFrom"></div>
    <div class="rq-em-fields">
      <div class="email-modal-field"><label>To</label><input type="text" id="emailModalTo" autocomplete="off" name="bt-email-to"></div>
      <div class="email-modal-field"><label>CC (optional — comma-separated)</label><input type="text" id="emailModalCc" placeholder="name@example.com, name2@example.com" autocomplete="off" name="bt-email-cc"></div>
    </div>
    <div class="email-modal-field"><label>Subject</label><input type="text" id="emailModalSubject" autocomplete="off" name="bt-email-subject"></div>
    <div class="email-modal-field"><label>Message</label><textarea id="emailModalBody" autocomplete="off" oninput="btFitBox(this)"></textarea></div>
    <div class="email-modal-field" id="emailModalAttachWrap" style="display:none;">
      <label>Attachments</label>
      <div class="email-modal-attachments" id="emailModalAttachments"></div>
      <label class="email-modal-attach-pick" id="emailModalAttachPick" style="display:none;">↑ Attach from computer<input type="file" multiple id="emailModalAttachInput" style="display:none;" onchange="bcEmailModalAttachFiles(this)"></label>
    </div>
    <div class="email-modal-field" id="emailModalSentWrap" style="display:none;">
      <div style="display:flex;align-items:center;gap:8px;color:#3FCB7E;font-weight:700;font-size:13.5px;">✓ Email sent</div>
    </div>
    <div class="email-modal-field" id="emailModalWaWrap" style="display:none;">
      <div class="bt-wa-label">WhatsApp <span class="rq-msg-phone" id="emailModalWaPhone"></span></div>
      <div class="rq-wa-chat"><div class="rq-wa-bubble"><textarea id="emailModalWaBody" autocomplete="off" oninput="btFitBox(this)"></textarea></div></div>
    </div>
    <div id="emailModalErr" style="display:none;color:#FF9C8A;font-size:12.5px;margin-top:4px;"></div>
    <div class="email-modal-actions">
      <button type="button" id="emailModalWaBtn" class="wa-btn outline rq-wa-send" onclick="emailModalSendWhatsApp()" title="Also send via WhatsApp" aria-label="Also send via WhatsApp" style="display:none;margin-right:auto;">${BT_WA_SVG}</button>
      <button type="button" id="emailModalCancelBtn" class="btn secondary" onclick="emailModalCancel()">Cancel</button>
      <button type="button" id="emailModalSendBtn" class="btn" onclick="emailModalConfirm()">Send</button>
      <button type="button" id="emailModalDoneBtn" class="btn" onclick="emailModalDone()" style="display:none;">Done</button>
    </div>
  </div>
</div>`;
  document.body.appendChild(wrap.firstElementChild);
}

let emailModalSendText = 'Send'; // the Send button's words for this window (opts.sendLabel)
// opts: { fromAlias, to, cc, subject, text, attachments, fromDisplay, waInfo, title }
// to/cc may be an array or a comma-joined string either way — always normalized to a display
// string for the input, and re-split back into an array before the real send.
// Real ask 2026-09-14: "deberia primero enviar correo, confirmar que envio correo y despues dar
// la opcion de enviar whatsapp... como esta es confuso y no tiene un flujo" — the WhatsApp box and
// its button used to sit right next to Send, both visible before anything was actually sent, so
// clicking Send looked like it silently ignored WhatsApp. The real send now happens INSIDE this
// modal (moved here from bcSendEmailApi) so it can walk through real states: compose → Sending… →
// either an inline error (stays open, edit and retry) or Email sent ✓ (WhatsApp box/button appear
// only now, as the next optional step, with a Done button to close without it). Resolves
// { cancelled: true } | { sent: true, result } | { failed: true, error } — bcSendEmailApi below
// unwraps this into the same throw/return contract every caller already had, so none of the ~50
// real call sites (or their own catch-block Gmail-fallback logic) change at all.
let bcEmailModalOpts = null;
// the chips of the files that will go with the e-mail; when the window allows attaching, each one has an ✕ to take it off
function bcRenderEmailAttachments(){
  const opts = bcEmailModalOpts || {};
  const attachments = opts.attachments || [];
  document.getElementById('emailModalAttachWrap').style.display = attachments.length || opts.allowAttach ? '' : 'none';
  const esc = (t) => String(t || '').replace(/[<>&"]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
  document.getElementById('emailModalAttachments').innerHTML = attachments
    .map((a, i) => `<span class="email-modal-attachment-chip">📎 ${esc(a.filename)}${opts.allowAttach ? `<button type="button" class="email-modal-attachment-x" title="Remove" onclick="bcEmailModalRemoveAttachment(${i})">✕</button>` : ''}</span>`)
    .join('');
}
function bcEmailModalRemoveAttachment(i){
  if (!bcEmailModalOpts || !bcEmailModalOpts.attachments) return;
  bcEmailModalOpts.attachments.splice(i, 1);
  bcRenderEmailAttachments();
}
async function bcEmailModalAttachFiles(input){
  const files = [...(input.files || [])]; input.value = '';
  if (!files.length || !bcEmailModalOpts) return;
  for (const f of files){
    try {
      const content = await new Promise((resolve, reject) => { const r = new FileReader(); r.onloadend = () => resolve(String(r.result).split(',')[1]); r.onerror = reject; r.readAsDataURL(f); });
      bcEmailModalOpts.attachments = (bcEmailModalOpts.attachments || []).concat([{ filename: f.name, content, contentType: f.type || 'application/octet-stream' }]);
    } catch (e) { document.getElementById('emailModalErr').textContent = 'Could not read ' + f.name; document.getElementById('emailModalErr').style.display = ''; }
  }
  bcRenderEmailAttachments();
}
// EVERY E-MAIL TO SEABOARD COPIES CYNTHIA AND TONI, from any screen (owner 2026-12-19: "todas las cargas de Seaboard" · "TODO el BOS para seaboard"). No other plant is touched; the trader sees the CC line before sending.
function bcSeaboardCopy(to, cc){
  const list = v => (Array.isArray(v) ? v : String(v || '').split(/[,;]/)).map(e => String(e).trim()).filter(Boolean);
  const main = list(to), copy = list(cc);
  if (!main.some(e => /@seaboardfoods\.com>?$/i.test(e))) return copy;
  const have = new Set([...main, ...copy].map(e => e.toLowerCase()));
  return [...copy, ...['Cynthia.Molina@seaboardfoods.com', 'toni.farrell@seaboardfoods.com'].filter(e => !have.has(e.toLowerCase()))];
}
function bcOpenEmailModal(opts){
  opts = opts || {};
  bcEmailModalOpts = opts;
  bcEnsureEmailModal();
  const joinList = (v) => Array.isArray(v) ? v.join(', ') : (v || '');

  document.getElementById('emailModalTitle').textContent = opts.title || 'Review before sending';
  const fromEl = document.getElementById('emailModalFrom');
  fromEl.textContent = opts.fromDisplay ? `From: ${opts.fromDisplay}` : '';
  fromEl.style.display = opts.fromDisplay ? '' : 'none';
  document.getElementById('emailModalTo').value = joinList(opts.to);
  document.getElementById('emailModalCc').value = joinList(bcSeaboardCopy(opts.to, opts.cc));
  document.getElementById('emailModalSubject').value = opts.subject || '';
  document.getElementById('emailModalBody').value = opts.text || '';
  ['emailModalTo', 'emailModalCc', 'emailModalSubject', 'emailModalBody'].forEach(id => document.getElementById(id).disabled = false);

  // a window that allows it (allowAttach) lets the trader attach files from his computer before sending (owner 2026-11-27: "si lo abro debo poder attached desde el pc"); they go out with the e-mail and are not filed anywhere else
  bcEmailModalOpts.attachments = (opts.attachments || []).slice();
  document.getElementById('emailModalAttachPick').style.display = opts.allowAttach ? '' : 'none';
  bcRenderEmailAttachments();

  bcEmailModalWaInfo = (opts.waInfo && opts.waInfo.phone) ? opts.waInfo : null;
  document.getElementById('emailModalWaWrap').style.display = 'none';
  document.getElementById('emailModalWaBtn').style.display = 'none';
  document.getElementById('emailModalSentWrap').style.display = 'none';
  if (bcEmailModalWaInfo){
    document.getElementById('emailModalWaPhone').textContent = bcEmailModalWaInfo.phone;
    document.getElementById('emailModalWaBody').value = bcEmailModalWaInfo.message || '';
  }

  document.getElementById('emailModalErr').style.display = 'none';
  document.getElementById('emailModalCancelBtn').style.display = '';
  document.getElementById('emailModalSendBtn').style.display = '';
  document.getElementById('emailModalSendBtn').disabled = false;
  document.getElementById('emailModalSendBtn').textContent = emailModalSendText = (opts && opts.sendLabel) || 'Send';
  document.getElementById('emailModalDoneBtn').style.display = 'none';

  document.getElementById('emailModalOverlay').style.display = 'flex';
  btFitAll('emailModalOverlay');
  return new Promise(resolve => { bcEmailModalResolve = resolve; });
}

function emailModalCancel(){
  document.getElementById('emailModalOverlay').style.display = 'none';
  if (bcEmailModalResolve) bcEmailModalResolve({ cancelled: true });
  bcEmailModalResolve = null;
}

// Fires the real send right here, while the modal stays open so the trader sees it actually go
// out before WhatsApp is even offered — see the real ask quoted above bcOpenEmailModal.
async function emailModalConfirm(){
  const to = document.getElementById('emailModalTo').value;
  const cc = document.getElementById('emailModalCc').value;
  const subject = document.getElementById('emailModalSubject').value;
  let text = document.getElementById('emailModalBody').value;
  // the price in the message is the QT's (js/price-lock.js): put back, and the trader presses Send again
  const lockE = btLockPricesInText(text, (bcEmailModalOpts || {}).lockPrices);
  if (lockE.changed){
    document.getElementById('emailModalBody').value = lockE.text; btFitAll('emailModalOverlay');
    document.getElementById('emailModalErr').textContent = btPriceLockNote(lockE.changes);
    document.getElementById('emailModalErr').style.display = '';
    return;
  }
  const finalTo = to.split(',').map(s => s.trim()).filter(Boolean);
  const finalCc = cc.split(',').map(s => s.trim()).filter(Boolean);

  document.getElementById('emailModalSendBtn').disabled = true;
  document.getElementById('emailModalSendBtn').textContent = 'Sending…';
  document.getElementById('emailModalCancelBtn').style.display = 'none';
  document.getElementById('emailModalErr').style.display = 'none';

  const opts = bcEmailModalOpts || {};
  let result;
  try {
    const res = await fetch('/.netlify/functions/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: opts.fromAlias, to: finalTo, cc: finalCc.length ? finalCc : undefined,
        subject, text, attachments: opts.attachments || [],
        // a designed body (the carriers' card) goes only while the trader has not edited the text it was made from
        html: opts.html && opts.htmlText === text ? opts.html : undefined,
      }),
    });
    if (!res.ok){
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Send failed');
    }
    result = await res.json();
  } catch (e){
    document.getElementById('emailModalErr').textContent = e.message;
    document.getElementById('emailModalErr').style.display = '';
    document.getElementById('emailModalSendBtn').disabled = false;
    document.getElementById('emailModalSendBtn').textContent = emailModalSendText;
    document.getElementById('emailModalCancelBtn').style.display = '';
    return; // stays open — trader can fix and retry, or Cancel to fall back to Gmail
  }

  bcNoteSend({ channel: 'email', from: opts.fromAlias ? opts.fromAlias + '@buentradegroup.com' : '', to: finalTo, cc: finalCc, subject });
  // Sent — lock the compose fields, show confirmation, and only now offer WhatsApp as the next
  // optional step (or close outright when there's nothing to offer).
  ['emailModalTo', 'emailModalCc', 'emailModalSubject', 'emailModalBody'].forEach(id => document.getElementById(id).disabled = true);
  document.getElementById('emailModalSentWrap').style.display = '';
  document.getElementById('emailModalSendBtn').style.display = 'none';
  document.getElementById('emailModalDoneBtn').style.display = '';
  if (bcEmailModalWaInfo){
    document.getElementById('emailModalWaWrap').style.display = '';
    document.getElementById('emailModalWaBtn').style.display = '';
    btFitAll('emailModalOverlay');
  } else {
    document.getElementById('emailModalOverlay').style.display = 'none';
    if (bcEmailModalResolve) bcEmailModalResolve({ sent: true, result });
    bcEmailModalResolve = null;
    return;
  }
  bcEmailModalSentResult = result;
}
let bcEmailModalSentResult = null;

function emailModalDone(){
  document.getElementById('emailModalOverlay').style.display = 'none';
  if (bcEmailModalResolve) bcEmailModalResolve({ sent: true, result: bcEmailModalSentResult });
  bcEmailModalResolve = null;
}

function emailModalSendWhatsApp(){
  if (!bcEmailModalWaInfo) return;
  const message = document.getElementById('emailModalWaBody').value;
  const lockW = btLockPricesInText(message, (bcEmailModalOpts || {}).lockPrices);
  if (lockW.changed){ document.getElementById('emailModalWaBody').value = lockW.text; btFitAll('emailModalOverlay'); (typeof btAlert === 'function' ? btAlert : alert)(btPriceLockNote(lockW.changes)); return; }
  const { phone, filename, content, contentType } = bcEmailModalWaInfo;
  if (content && typeof downloadBase64File === 'function') downloadBase64File(filename, content, contentType);
  bcConfirmWaSend(phone, message, content ? filename : null, { ask: false });
  emailModalDone();
}

// Real addition 2026-09-22 ("carga cerrada, avisar a otros clientes"): a candidate with a
// WhatsApp/phone number but no email has no path through bcOpenEmailModal at all (that modal
// always needs a To/email address). Same "review, edit, or skip before anything sends" rule as
// every other outbound message in the app — this is the WhatsApp-only twin, same shared classes
// (.email-modal-overlay/.email-modal-box/.email-modal-field/.email-modal-actions) so it looks like
// the rest of this exact modal family instead of a new, invented look. Resolves { cancelled: true }
// | { sent: true } — same two-outcome contract as bcOpenEmailModal, so callers can log a real send
// the same way for both channels.
let bcWaOnlyModalResolve = null, bcWaOnlyModalLocks = null;
function bcEnsureWaOnlyModal(){
  if (document.getElementById('waOnlyModalOverlay')) return;
  const wrap = document.createElement('div');
  wrap.innerHTML = `
<div id="waOnlyModalOverlay" class="email-modal-overlay" style="display:none;">
  <div class="email-modal-box">
    <div class="bt-modal-head">
      <div class="rq-wa-titlebar"><span class="rq-wa-logo">${BT_WA_SVG}</span><h3 id="waOnlyModalTitle">Review before sending</h3></div>
      <button type="button" class="bt-x" onclick="waOnlyModalCancel()" title="Close" aria-label="Close">${BT_X_SVG}</button>
    </div>
    <div class="bt-wa-label">WhatsApp <span class="rq-msg-phone" id="waOnlyModalPhone"></span></div>
    <div class="rq-wa-row">
      <div class="rq-wa-chat"><div class="rq-wa-bubble"><textarea id="waOnlyModalBody" autocomplete="off" oninput="btFitBox(this)"></textarea></div></div>
      <button type="button" id="waOnlyModalSendBtn" class="wa-btn outline rq-wa-send" onclick="waOnlyModalConfirm()" title="Open WhatsApp" aria-label="Open WhatsApp">${BT_WA_SVG}</button>
    </div>
    <div class="email-modal-actions" style="margin-top:14px;">
      <button type="button" id="waOnlyModalSkipBtn" class="btn secondary" onclick="waOnlyModalCancel()">Skip</button>
    </div>
  </div>
</div>`;
  document.body.appendChild(wrap.firstElementChild);
}
// opts: { title, phone, message }
function bcOpenWaOnlyModal(opts){
  opts = opts || {};
  bcEnsureWaOnlyModal();
  bcWaOnlyModalLocks = opts.lockPrices || null;
  document.getElementById('waOnlyModalTitle').textContent = opts.title || 'Review before sending';
  document.getElementById('waOnlyModalPhone').textContent = opts.phone || '';
  document.getElementById('waOnlyModalBody').value = opts.message || '';
  document.getElementById('waOnlyModalOverlay').style.display = 'flex';
  btFitAll('waOnlyModalOverlay');
  return new Promise(resolve => { bcWaOnlyModalResolve = resolve; });
}
function waOnlyModalCancel(){
  document.getElementById('waOnlyModalOverlay').style.display = 'none';
  if (bcWaOnlyModalResolve) bcWaOnlyModalResolve({ cancelled: true });
  bcWaOnlyModalResolve = null;
}
async function waOnlyModalConfirm(){
  const phone = document.getElementById('waOnlyModalPhone').textContent;
  const message = document.getElementById('waOnlyModalBody').value;
  const label = (document.getElementById('waOnlyModalTitle').textContent || '').replace(/^WhatsApp\s*—\s*/, '') || phone;
  const lock = btLockPricesInText(message, bcWaOnlyModalLocks);
  if (lock.changed){ document.getElementById('waOnlyModalBody').value = lock.text; btFitAll('waOnlyModalOverlay'); (typeof btAlert === 'function' ? btAlert : alert)(btPriceLockNote(lock.changes)); return; } // put back, press again
  document.getElementById('waOnlyModalOverlay').style.display = 'none';
  const resolve = bcWaOnlyModalResolve; bcWaOnlyModalResolve = null;
  const sent = await bcConfirmWaSend(phone, message, null, { label });
  if (resolve) resolve(sent ? { sent: true } : { cancelled: true });
}

// Real ask 2026-09-13: "no manda atachment" — WhatsApp has no way to auto-attach a file to a
// wa.me link (a real platform limit, nothing any code can work around). A toast that fades in a
// couple seconds isn't enough — the trader clicked past it and reached an empty chat with no PDF.
// This stays on screen until they actually confirm, and only THEN opens wa.me (also keeps that
// window.open on a fresh click/user-gesture, so it isn't popup-blocked). One shared implementation
// so every page's WhatsApp button — inside this modal and any page's own share-and-open helper —
// gets the same real confirmation instead of each hand-rolling its own toast.
function bcEnsureWaAttachModal(){
  if (document.getElementById('bcWaAttachModalOverlay')) return;
  const wrap = document.createElement('div');
  wrap.innerHTML = `
<div id="bcWaAttachModalOverlay" class="email-modal-overlay" style="display:none;">
  <div class="email-modal-box" style="max-width:440px;text-align:center;">
    <div class="rq-wa-titlebar" style="justify-content:center;margin-bottom:10px;"><span class="rq-wa-logo">${BT_WA_SVG}</span><h3 style="color:#fff;margin:0;">PDF downloaded</h3></div>
    <div class="email-modal-from" id="bcWaAttachModalFilename" style="font-weight:700;color:#fff;"></div>
    <div class="email-modal-from" style="color:rgba(255,255,255,.75);line-height:1.5;">It was just downloaded to your computer. When WhatsApp opens, drag it into the chat (or attach it with the clip) before sending the message — WhatsApp doesn't allow attaching it automatically.</div>
    <div class="email-modal-actions" style="justify-content:center;">
      <button type="button" class="btn win" onclick="bcWaAttachModalContinue()">Got it, open WhatsApp</button>
    </div>
  </div>
</div>`;
  document.body.appendChild(wrap.firstElementChild);
}
let bcWaAttachPending = null;
function bcWaAttachModalContinue(){
  document.getElementById('bcWaAttachModalOverlay').style.display = 'none';
  const pending = bcWaAttachPending;
  bcWaAttachPending = null;
  if (pending) pending.go().then(pending.resolve);
}
// Call right after downloading the file (or with filename=null when there's nothing to attach —
// e.g. no phone on file already stopped it earlier, or the message alone has no document).
// WhatsApp never tells us whether the message went out (no API: wa.me only pre-fills the text), so nothing may be RECORDED as sent just because the window opened (user 2026-10-12:
// "si no abro el whatsapp para enviar no quiere decir que lo envie"). These resolve true only when the trader says "Yes, sent" after coming back; callers record on true only.
function bcWaAskSent(label){
  const q = `Did you send the WhatsApp to ${label || 'this contact'}?`;
  return typeof btConfirm === 'function' ? btConfirm(q, 'Yes, sent', 'Not sent') : Promise.resolve(window.confirm(q));
}
function bcWaWaitSent(label){
  return new Promise(resolve => {
    let left = false, done = false, timer = null;
    const finish = async () => {
      if (done) return; done = true; clearTimeout(timer);
      window.removeEventListener('blur', onBlur); window.removeEventListener('focus', onFocus); document.removeEventListener('visibilitychange', onVis);
      resolve(!!(await bcWaAskSent(label)));
    };
    const onBlur = () => { left = true; };
    const onFocus = () => { if (left) finish(); };
    const onVis = () => { if (document.hidden) left = true; else if (left) finish(); };
    window.addEventListener('blur', onBlur); window.addEventListener('focus', onFocus); document.addEventListener('visibilitychange', onVis);
    timer = setTimeout(finish, 10000); // a browser that never reports the page losing focus still gets the question
  });
}
function bcWaOpenAndConfirm(phone, message, label){
  window.open('https://api.whatsapp.com/send?phone=' + String(phone || '').replace(/\D/g, '') + '&text=' + encodeURIComponent(message), '_blank');
  return bcWaWaitSent(label || phone).then(sent => { if (sent) bcNoteSend({ channel: 'whatsapp', to: [phone], subject: String(message || '') }); return sent; });
}
// Returns a promise: true = the trader confirmed he sent it; false = he did not. opts.ask === false: nothing depends on it, no question (a follow-up after an email that already went).
function bcConfirmWaSend(phone, message, filename, opts){
  opts = opts || {};
  const label = opts.label || phone;
  const go = () => opts.ask === false ? (window.open('https://api.whatsapp.com/send?phone=' + String(phone).replace(/\D/g, '') + '&text=' + encodeURIComponent(message), '_blank'), bcNoteSend({ channel: 'whatsapp', to: [phone], subject: String(message || '') }), Promise.resolve(true)) : bcWaOpenAndConfirm(phone, message, label);
  if (!filename) return go();
  bcEnsureWaAttachModal();
  return new Promise(resolve => {
    bcWaAttachPending = { phone, message, go, resolve };
    document.getElementById('bcWaAttachModalFilename').textContent = filename;
    document.getElementById('bcWaAttachModalOverlay').style.display = 'flex';
  });
}

// Real ask 2026-09-14: "que no quede con diseno nativo... ventanas blancas etc cambialo por
// diseno buentrade" — the browser's own native alert() (a plain white OS dialog, "localhost says")
// replaced everywhere with this same dark-glass modal every other popup in the app already uses.
// One shared implementation instead of ~100 individual call sites styling their own. Resolves once
// the trader clicks OK — every call site now does `await btAlert(...)` instead of `alert(...)`, so
// the code-after-the-alert still waits for it exactly like the native one did.
let btAlertResolveFn = null;
function bcEnsureAlertModal(){
  if (document.getElementById('btAlertOverlay')) return;
  const wrap = document.createElement('div');
  wrap.innerHTML = `
<div id="btAlertOverlay" class="email-modal-overlay" style="display:none;z-index:9000;">
  <div class="email-modal-box" style="max-width:420px;">
    <div id="btAlertMessage" style="font-size:13.5px;color:var(--ink);line-height:1.5;white-space:pre-wrap;"></div>
    <div class="email-modal-actions" style="justify-content:flex-end;margin-top:18px;">
      <button type="button" class="btn" onclick="btAlertResolve()">OK</button>
    </div>
  </div>
</div>`;
  document.body.appendChild(wrap.firstElementChild);
}
function btAlert(message){
  bcEnsureAlertModal();
  document.getElementById('btAlertMessage').textContent = message;
  document.getElementById('btAlertOverlay').style.display = 'flex';
  return new Promise(resolve => { btAlertResolveFn = resolve; });
}
function btAlertResolve(){
  document.getElementById('btAlertOverlay').style.display = 'none';
  if (btAlertResolveFn) btAlertResolveFn();
  btAlertResolveFn = null;
}

// Delete confirmation that can't be clicked through by accident (2026-09-29, user: "ese delete ahí
// está peligroso"): the trader types the exact name of what is being deleted. Resolves true/false.
let btTypedResolveFn = null;
function btConfirmTyped(message, expected){
  if (!document.getElementById('btTypedOverlay')){
    const wrap = document.createElement('div');
    wrap.innerHTML = `
<div id="btTypedOverlay" class="email-modal-overlay" style="display:none;z-index:9000;">
  <div class="email-modal-box" style="max-width:440px;">
    <div id="btTypedMessage" style="font-size:13.5px;color:var(--ink);line-height:1.5;white-space:pre-wrap;"></div>
    <input id="btTypedInput" type="text" autocomplete="off" oninput="document.getElementById('btTypedOk').disabled = this.value.trim().toLowerCase() !== (this.dataset.expected || '').trim().toLowerCase()" style="width:100%;box-sizing:border-box;margin-top:12px;padding:9px 12px;border-radius:8px;border:1.5px solid rgba(255,156,138,.5);background:rgba(255,255,255,.05);color:var(--ink);font-family:inherit;font-size:13.5px;">
    <div class="email-modal-actions" style="justify-content:flex-end;gap:10px;margin-top:18px;">
      <button class="btn secondary" onclick="btTypedResolve(false)">Cancel</button>
      <button class="btn danger" id="btTypedOk" disabled onclick="btTypedResolve(true)">Delete</button>
    </div>
  </div>
</div>`;
    document.body.appendChild(wrap.firstElementChild);
  }
  document.getElementById('btTypedMessage').textContent = message;
  const input = document.getElementById('btTypedInput');
  input.value = ''; input.dataset.expected = expected; input.placeholder = expected;
  document.getElementById('btTypedOk').disabled = true;
  document.getElementById('btTypedOverlay').style.display = 'flex';
  setTimeout(() => input.focus(), 50);
  return new Promise(resolve => { btTypedResolveFn = resolve; });
}
function btTypedResolve(ok){
  document.getElementById('btTypedOverlay').style.display = 'none';
  if (btTypedResolveFn) btTypedResolveFn(ok);
  btTypedResolveFn = null;
}

// A whole number the trader types (owner 2026-11-21, step 11: the real box count from the customs document). Resolves the number (1 or more), or null when he cancels.
let btNumberResolveFn = null;
let btNumberDecimal = false;
function btCleanDecimal(v){ const t = String(v).replace(/[^\d.]/g, ''); const k = t.indexOf('.'); return k < 0 ? t : t.slice(0, k + 1) + t.slice(k + 1).replace(/\./g, '').slice(0, 2); }
let btNumberChoice = null; // when the prompt offers choices (opts.choices = [[value, label, message], ...]) this is the one picked on OK
function btPromptNumber(message, initial){
  const opts = arguments[2]; // optional { choices: [[value, label, message], ...] }
  if (!document.getElementById('btNumberOverlay')){
    const wrap = document.createElement('div');
    wrap.innerHTML = `
<div id="btNumberOverlay" class="email-modal-overlay" style="display:none;z-index:9000;">
  <div class="email-modal-box" style="max-width:420px;">
    <div id="btNumberChoices" style="display:none;gap:10px;margin-bottom:12px;"></div>
    <div id="btNumberMessage" style="font-size:13.5px;color:var(--ink);line-height:1.5;white-space:pre-wrap;"></div>
    <input id="btNumberInput" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="7" autocomplete="off" oninput="this.value=this.value.replace(/\D/g,'')" onkeydown="if(event.key==='Enter')btNumberResolve(true)" style="width:100%;box-sizing:border-box;margin-top:12px;padding:10px 12px;border-radius:8px;border:1.5px solid var(--line);background:rgba(255,255,255,.05);color:var(--ink);font-size:15px;">
    <div class="email-modal-actions" style="justify-content:flex-end;gap:10px;margin-top:18px;">
      <button class="btn secondary" onclick="btNumberResolve(false)">Cancel</button>
      <button class="btn" onclick="btNumberResolve(true)">OK</button>
    </div>
  </div>
</div>`;
    document.body.appendChild(wrap.firstElementChild);
  }
  document.getElementById('btNumberMessage').textContent = message;
  const choices = (opts && opts.choices) || null;
  const choicesEl = document.getElementById('btNumberChoices');
  btNumberChoice = choices ? choices[0][0] : null;
  choicesEl.style.display = choices ? 'flex' : 'none';
  choicesEl.innerHTML = '';
  (choices || []).forEach(([value, label, msg]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn secondary'; b.textContent = label; b.dataset.value = value;
    b.onclick = () => {
      btNumberChoice = value;
      document.getElementById('btNumberMessage').textContent = msg || message;
      choicesEl.querySelectorAll('button').forEach(x => x.classList.toggle('secondary', x !== b));
      document.getElementById('btNumberInput').focus();
    };
    choicesEl.appendChild(b);
  });
  if (choices){ choicesEl.firstChild.classList.remove('secondary'); document.getElementById('btNumberMessage').textContent = choices[0][2] || message; }
  const input = document.getElementById('btNumberInput');
  // opts.decimal (a weight such as 39,978.70): digits and ONE dot, two decimals; the count prompts keep whole numbers only
  btNumberDecimal = !!(opts && opts.decimal);
  input.setAttribute('inputmode', btNumberDecimal ? 'decimal' : 'numeric');
  input.setAttribute('maxlength', btNumberDecimal ? '10' : '7');
  input.oninput = () => { input.value = btNumberDecimal ? btCleanDecimal(input.value) : input.value.replace(/\D/g, ''); };
  input.value = initial || '';
  document.getElementById('btNumberOverlay').style.display = 'flex';
  setTimeout(() => input.focus(), 50);
  return new Promise(resolve => { btNumberResolveFn = resolve; });
}
function btNumberResolve(ok){
  const n = btNumberDecimal ? parseFloat(document.getElementById('btNumberInput').value) : parseInt(document.getElementById('btNumberInput').value, 10);
  if (ok && !(n >= 1)){ document.getElementById('btNumberInput').focus(); return; }
  document.getElementById('btNumberOverlay').style.display = 'none';
  if (btNumberResolveFn) btNumberResolveFn(ok ? n : null);
  btNumberResolveFn = null;
}

// opts: { fromAlias, to, subject, text, attachments, waInfo, cc, fromDisplay, title }
// The real send now happens inside bcOpenEmailModal itself (see the real ask quoted there) — this
// just unwraps its { cancelled | sent | failed } result into the same throw/return contract every
// caller already had: a cancelled-flagged Error on Cancel, a plain Error with the backend's message
// on a real send failure, or the backend's result object on success. No caller changes.
async function bcSendEmailApi(opts){
  opts = opts || {};
  const attachments = opts.attachments || [];
  // Same real feature orders.html's version already had: WhatsApp's own "download the file first"
  // step gets the email's first attachment automatically, contentType included, so the trader
  // never has to separately go find the PDF to drag into WhatsApp.
  const waInfoWithFile = (opts.waInfo && opts.waInfo.phone && attachments[0])
    ? { ...opts.waInfo, filename: attachments[0].filename, content: attachments[0].content, contentType: attachments[0].contentType }
    : opts.waInfo;

  const outcome = await bcOpenEmailModal({
    fromAlias: opts.fromAlias, to: opts.to, cc: opts.cc, subject: opts.subject, text: opts.text,
    attachments, fromDisplay: opts.fromDisplay, waInfo: waInfoWithFile, title: opts.title, lockPrices: opts.lockPrices,
    html: opts.html, htmlText: opts.text, allowAttach: opts.allowAttach === true, sendLabel: opts.sendLabel,
  });
  if (outcome.cancelled){
    const cancelErr = new Error('Cancelled by user');
    cancelErr.cancelled = true;
    throw cancelErr;
  }
  if (outcome.failed) throw new Error(outcome.error);
  return outcome.result;
}

// Owner 2026-11-19: when the load is paid with Summar factoring, the PO (to the plant) and the SO (to the customer) go copying Summar in the SAME send.
// The one place that knows Summar's address; the page's own Pay via Summar email uses it too. A load not paid with Summar, or a lookup that fails,
// gives no copy (the trader still sees the CC line of every email before it goes).
const BC_SUMMAR_EMAIL = 'jramos@summar.com'; // Jessica Ramos instead of Andres Chavez (owner 2026-12-19)
async function bcSummarCopy(callApi, orderNumber){
  try {
    const sh = ((await callApi('shipments-search', { order_number: orderNumber, limit: 1 })).results || [])[0];
    return sh && sh.financing && sh.financing.financing_method === 'summar' ? [BC_SUMMAR_EMAIL] : [];
  } catch (e) { console.warn('bcSummarCopy failed (the email goes without the Summar copy):', e && e.message); return []; }
}

// THE E-MAIL WINDOW, IN THE BRAND LOOK AND BIG ENOUGH TO READ IT ALL (owner 2026-11-23: "abre más grande el correo que no haya que scrollear · hazlo bonito con estos colores, sin scrolles, con alegría"): wide glass window, blue borders, green attachment pills,
// the message grows to its text (btFitBox) and the window only gets a bar if the screen is really too short. One shared skin for every page that opens the e-mail / WhatsApp windows (it comes after each page's own older rules).
(function(){
  var s = document.createElement('style'); s.id = 'bt-email-skin';
  s.textContent =
    '.email-modal-overlay{padding:2vh 2vw;}' +
    '.email-modal-box{width:100%;max-width:min(1040px,96vw);max-height:96vh;padding:26px 30px 22px;border-radius:22px;border:1.5px solid transparent;' +
      'background:linear-gradient(160deg,rgba(26,40,72,.98),rgba(11,19,38,.99)) padding-box,linear-gradient(90deg,#FFC876,#5AAAFF 55%,#3FCB7E) border-box;box-shadow:0 30px 90px rgba(2,10,28,.65),0 0 0 1px rgba(90,170,255,.10),0 0 60px rgba(63,140,255,.14);}' +
    '.email-modal-box h3{font:700 22px "Space Grotesk",sans-serif;letter-spacing:.005em;color:#fff;}' +
    '.email-modal-from{font:500 12.5px "IBM Plex Mono",monospace;color:#FFC876;margin-bottom:16px;}' +
    '.email-modal-field{margin-bottom:14px;}' +
    // lettering and colours of the Orders list: Space Grotesk title, small spaced mono capitals with a dot (like "• LOADS IN TRANSIT"), each label in a road colour — blue for the addresses, amber for the message, green for the files
    '.email-modal-field label{display:flex;align-items:center;gap:7px;font:600 11px "IBM Plex Mono",monospace;text-transform:uppercase;color:#5AAAFF;letter-spacing:.14em;margin-bottom:7px;}' +
    '.email-modal-field label::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;box-shadow:0 0 8px currentColor;flex-shrink:0;}' +
    '.email-modal-field:has(#emailModalBody) label{color:#FFC876;}.email-modal-field:has(#emailModalAttachments) label{color:#7BE0A8;}' +
    '.email-modal-field input,.email-modal-field textarea{font-family:Inter,sans-serif;}.email-modal-field input::placeholder{color:rgba(190,215,255,.4);}' +
    '.email-modal-field input,.email-modal-field textarea{padding:11px 14px;border:1.5px solid rgba(90,170,255,.38);border-radius:14px;font-size:14.5px;background:rgba(90,170,255,.06);color:#fff;transition:border-color .15s,box-shadow .15s;}' +
    '.email-modal-field input:focus,.email-modal-field textarea:focus{outline:none;border-color:#5AAAFF;box-shadow:0 0 0 3px rgba(90,170,255,.2);}' +
    '.email-modal-field:has(#emailModalBody) textarea{border-color:rgba(255,200,118,.5);background:rgba(255,200,118,.05);}.email-modal-field:has(#emailModalBody) textarea:focus{border-color:#FFC876;box-shadow:0 0 0 3px rgba(255,200,118,.18);}' +
    '.email-modal-field textarea{min-height:150px;resize:none;line-height:1.55;overflow:hidden;}' +
    '.email-modal-attach-pick{display:inline-flex;align-items:center;gap:6px;margin-top:8px;cursor:pointer;font:700 12px "IBM Plex Mono",monospace;letter-spacing:.04em;color:#7BE0A8;border:1px dashed rgba(63,203,126,.55);border-radius:20px;padding:5px 12px;}.email-modal-attachment-x{background:none;border:0;color:inherit;cursor:pointer;font-size:12px;padding:0 0 0 4px;}' +
    '.email-modal-chip,.email-modal-attachment-chip{display:inline-flex;align-items:center;gap:6px;letter-spacing:.04em;background:rgba(63,203,126,.12);color:#7BE0A8;border:1px solid rgba(63,203,126,.42);font:600 12px "IBM Plex Mono",monospace;padding:5px 12px;border-radius:20px;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere;word-break:break-all;}.email-modal-attachments{min-width:0;max-width:100%;}' + // a long file name wraps inside its pill and never runs over the message (owner 2026-11-26, screenshot of the Customs e-mail)
    '.email-modal-actions{gap:12px;margin-top:18px;}' +
    // Send / Done: the same outlined glass pill as Send 2 Factoring on Orders — road-colour border (amber → blue → green), green glow; Cancel stays the blue outlined button
    'html body .email-modal-box .email-modal-actions #emailModalSendBtn,html body .email-modal-box .email-modal-actions #emailModalDoneBtn{border:1.5px solid transparent !important;border-radius:999px !important;padding:0 30px !important;min-height:40px;color:#fff !important;font-weight:700 !important;' +
      'background:linear-gradient(90deg,rgba(255,200,118,.10),rgba(90,170,255,.12) 55%,rgba(63,203,126,.2)) padding-box,linear-gradient(#0d2250,#0d2250) padding-box,linear-gradient(90deg,#FFC876,#5AAAFF 55%,#3FCB7E) border-box !important;box-shadow:0 0 22px -8px rgba(63,203,126,.5) !important;}' +
    'html body .email-modal-box .email-modal-actions #emailModalSendBtn:hover:not(:disabled),html body .email-modal-box .email-modal-actions #emailModalDoneBtn:hover:not(:disabled){color:#fff !important;border-color:transparent !important;' +
      'background:linear-gradient(90deg,rgba(255,200,118,.2),rgba(90,170,255,.22) 55%,rgba(63,203,126,.36)) padding-box,linear-gradient(#0d2250,#0d2250) padding-box,linear-gradient(90deg,#FFC876,#5AAAFF 55%,#3FCB7E) border-box !important;box-shadow:0 0 28px -4px rgba(63,203,126,.6) !important;}' +
    // Cancel and the other buttons stay the Orders-list ones (translucent sky-blue, blue border, from css/bt-ui.css)
    'html body .email-modal-box .email-modal-field textarea#emailModalBody,html body .email-modal-box .email-modal-field textarea#emailModalWaBody{max-height:calc(100vh - 210px);}' +
    // a short screen (a laptop, a half window): the fields go on the left and the message on the right, so everything fits without a bar
    '@media (max-height:860px) and (min-width:900px){' +
      '#emailModalOverlay .email-modal-box{display:grid;grid-template-columns:minmax(300px,.72fr) minmax(0,1.5fr);column-gap:26px;align-content:start;padding:18px 26px 16px;}' +
      '#emailModalOverlay .email-modal-box > .bt-modal-head,#emailModalOverlay .email-modal-box > .email-modal-from,#emailModalOverlay .email-modal-box > #emailModalSentWrap,#emailModalOverlay .email-modal-box > #emailModalWaWrap,#emailModalOverlay .email-modal-box > #emailModalErr,#emailModalOverlay .email-modal-box > .email-modal-actions{grid-column:1 / -1;}' +
      '#emailModalOverlay .email-modal-box > .rq-em-fields{grid-column:1;display:block;}' +
      '#emailModalOverlay .email-modal-box > .email-modal-field:has(#emailModalSubject){grid-column:1;}' +
      '#emailModalOverlay .email-modal-box > #emailModalAttachWrap{grid-column:1;}' +
      '#emailModalOverlay .email-modal-box > .email-modal-field:has(#emailModalBody){grid-column:2;grid-row:3 / span 3;}' +
      '.email-modal-field{margin-bottom:10px;}.email-modal-field textarea{min-height:200px;}.email-modal-actions{margin-top:8px;}' +
    '}' +
    '@media (max-height:760px){.email-modal-overlay{padding:1vh 2vw;}#emailModalOverlay .email-modal-box{max-height:98vh;padding:14px 22px 12px;}.email-modal-box h3{font-size:18px;}.email-modal-from{margin-bottom:8px;}.email-modal-field textarea{font-size:13px;line-height:1.4;padding:9px 12px;}.email-modal-actions{margin-top:6px;}html body .email-modal-box .email-modal-field textarea#emailModalBody{max-height:calc(100vh - 175px);}}' +
    // a really short screen (a laptop with the dock and tabs, ~530px): the buttons go under the fields on the left, so the message gets the whole height and shows ALL its text with no bar
    '@media (max-height:640px) and (min-width:900px){' +
      '#emailModalOverlay .email-modal-box{padding:10px 22px 10px;}.email-modal-box .bt-modal-head{margin:0 0 4px;}.email-modal-box .bt-x{width:32px;height:32px;}.email-modal-from{margin-bottom:2px;}.email-modal-field{margin-bottom:7px;}.email-modal-field label{margin-bottom:3px;}' +
      '.email-modal-field input{padding:8px 12px;}.email-modal-attachment-chip{padding:3px 10px;font-size:11.5px;}' +
      '#emailModalOverlay .email-modal-box > .email-modal-field:has(#emailModalBody){grid-row:3 / span 4;}' +
      '#emailModalOverlay .email-modal-box > .email-modal-actions{grid-column:1;grid-row:6;align-self:end;justify-content:flex-start;margin-top:4px;}' +
      'html body .email-modal-box .email-modal-field textarea#emailModalBody{max-height:calc(100vh - 118px);}' +
    '}';
  (document.head || document.documentElement).appendChild(s);
})();
