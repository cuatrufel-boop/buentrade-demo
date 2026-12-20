// THE WORKFLOW AS ROWS ON A ROAD (owner 2026-12-04, approved mock-up "M2 corregido": "sí, constrúyela" · "cuidala protegela").
// ONLY HOW IT LOOKS. This file never decides a step, a state, a text or an action: it runs AFTER the Workflow is drawn by renderJourney and
//   · lays the same cards one under another (the layout itself is the CSS in orders.html, <style id="wf-road-css">),
//   · MOVES (never copies or rebuilds) the same buttons and texts: numbers in the middle, buttons in their own column; every sentence stays on its card as the cubes had it,
//   · draws the line with a walking person up to Pickup and, from there, a truck in the same round token.
// If anything here fails, the Workflow is shown exactly as renderJourney drew it. Computers only (901px and wider): phones keep their layout.
(function(){
  const WIDE = '(min-width:901px)';
  const WALKER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.2" cy="3.8" r="2"/><g class="up"><path d="M12.6 8.2 11.2 14.2"/><path d="M12.3 9 9.4 10.4 8.2 13.2"/><path d="M12.6 9l2.4 3 3 1"/></g><g class="hip l1"><path d="M11.2 14.2 13.4 17.6"/><g class="knee"><path d="M13.4 17.6 13.8 21.6"/></g></g><g class="hip l2"><path d="M11.2 14.2 10 17.8"/><g class="knee"><path d="M10 17.8 7.4 21"/></g></g></svg>';
  const walk = new Map(); // order_number -> where the traveller is going and since when (a redraw in the middle of a walk carries on, it does not start over)
  let observer = null, swapTimer = 0;

  const nameOf = el => ((el.querySelector('.oj-jh .nm-full') || el.querySelector('.oj-jh .nm') || {}).textContent || '').trim();
  // PAY & RECEIVE wears the same rows (owner 2026-12-05: "despliega mismo diseño en pay and receive"): its own icons, and the traveller is the walking figure, never a truck (owner 2026-12-05: "camión ya no hay, es muñeco")
  const isPay = el => !!el.closest('.prwf');
  const payIcon = name => ({ 'Delivery Day': OC_ICO.down, 'Pay Customs': OC_ICO.shield, 'Factoring Advance': RECEIPT_ICON, 'Collection Day': EMAIL_ICON_PR, 'Client Full Payment Confirmation': MONEY_ICON, 'Pay Carrier': OC_ICO.truck, 'Factoring Closing Payment': RECEIPT_ICON, 'BuenTrade Final Profit': MONEY_ICON })[name] || MONEY_ICON;
  const truckIcon = () => (typeof STEP_ICONS !== 'undefined' ? STEP_ICONS.picked_up : OC_ICO.truck);
  const iconFor = name => ({ Orders: DOC_ICON, 'Sales Confirmation': SIGN_ICON, Proforma: CLIP_ICON, Wire: MONEY_ICON, 'Factoring Wire': MONEY_ICON, 'Plant Wire': MONEY_ICON, Release: STEP_ICONS.pending_pickup, Appointment: PIN_ICON, Pickup: STEP_ICONS.picked_up, Customs: CUSTOMS_ICON, Invoice: RECEIPT_ICON })[name] || DOC_ICON;

  function addIcon(step){
    const card = step.querySelector('.oj-jc'); if (!card || card.querySelector(':scope > .wf-ic')) return;
    const s = document.createElement('span'); s.className = 'wf-ic'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = isPay(step) ? payIcon(nameOf(step)) : iconFor(nameOf(step));
    card.insertBefore(s, card.firstChild);
  }
  // the SAME nodes, only placed: what is read goes to the middle, the buttons (a row of eyes / e-mail / WhatsApp) to their own column
  function arrange(step){
    const body = step.querySelector('.oj-jb'); if (!body || body.querySelector(':scope > .wf-mid')) return;
    const mid = document.createElement('div'), act = document.createElement('div'); mid.className = 'wf-mid'; act.className = 'wf-act';
    [...body.children].forEach(c => (c.classList.contains('doc-row') && !c.querySelector('.doc-row-status') ? act : mid).appendChild(c));
    body.append(mid, act);
  }

  // ONLY WHAT MATTERS ON THE CARD (owner 2026-12-05: "solo era lo importante, el numero o el monto, no un texto explicativo"): the sentences that explain are not shown on the card;
  // they stay in the page and are read by standing on the card's state (Done / Next / Waiting). Data is never hidden: the pick-up address, the crossing day and the tracking link stay.
  const isData = n => /10\.5px/.test(n.getAttribute('style') || '') || /^\s*(Crossing |Tracking |\d{2}\/\d{2}\/\d{4})/.test(n.textContent);
  function explain(step, sentences){
    const chip = step && step.querySelector('.oj-chip'); if (!chip || !sentences.length) return;
    chip.title = [chip.title].concat(sentences).filter(Boolean).join('\n');
  }
  function onlyWhatMatters(step){
    const mid = step.querySelector('.wf-mid'), act = step.querySelector('.wf-act'); if (!mid || !act) return;
    const why = [];
    mid.querySelectorAll('.oj-note').forEach(note => {
      if (note.classList.contains('wf-why') || isData(note)) return;
      let text = note.textContent.replace(/\s+/g, ' ').trim();
      // a sentence that carries a document (Summar's OK): the document stays, as an eye with the others
      const link = note.querySelector('a[href]');
      if (link){
        text = text.replace(/\s*—\s*read\.?$/, '');
        const holder = document.createElement('span'); holder.className = 'wf-doc'; holder.title = text;
        link.classList.add('btn', 'secondary'); link.setAttribute('aria-label', holder.title); link.innerHTML = PREVIEW_ICON;
        holder.appendChild(link); act.prepend(holder);
      }
      // the wire's amount is the number that matters: shown alone when it was only written inside the sentence
      const money = text.match(/\$[\d,]+\.\d{2}(?= to wire)/);
      if (money && !mid.querySelector('.pay-amt, .wf-amt')){ const a = document.createElement('div'); a.className = 'wf-amt'; a.textContent = money[0]; mid.prepend(a); }
      note.classList.add('wf-why'); if (text) why.push(text);
    });
    explain(step, why);
  }
  // the note that sits under the cards (waiting for the proforma…) goes to the Proforma card's state the same way; it stays if it holds a button
  function underNotes(spine, steps){
    spine.querySelectorAll('.fd-send').forEach(n => {
      if (n.querySelector('button, a, label, input')) return;
      const proforma = steps.find(s => nameOf(s) === 'Proforma'); if (!proforma) return;
      n.classList.add('wf-why'); explain(proforma, [n.textContent.replace(/\s+/g, ' ').trim()]);
    });
  }

  function track(orderNumber, spine, steps, focus){
    clearTimeout(swapTimer);
    spine.querySelectorAll(':scope > .wf-pill, :scope > .wf-base, :scope > .wf-trail, :scope > .wf-man, :scope > .wf-park').forEach(e => e.remove());
    const top = spine.getBoundingClientRect().top;
    const mid = el => { const r = el.querySelector('.oj-nd').getBoundingClientRect(); return r.top + r.height / 2 - top + spine.scrollTop; };
    const pi = steps.findIndex(el => nameOf(el) === 'Pickup');
    const pay = isPay(spine);
    const picked = pay || (pi >= 0 && steps[pi].classList.contains('done'));
    // THE TRAVELLER STANDS WHERE THE ORDER IS — ONE RULE FOR EVERY SCREEN (owner 2026-12-09: "es todo el sistema… debe quedar igual"): the stage comes from the SAME model the list's ribbon uses (ocRibbonModel, written on the spine as data-stage):
    // the first stage that is not done, N/A stages passed, a waiting one not. This file never works it out again; only if the spine carries no stage does it fall back to the first step that is not done.
    // The card that blinks (the next thing he can DO) keeps its light.
    const stage = (spine.dataset && spine.dataset.stage) || '';
    const open = steps.find(el => stage && nameOf(el) === stage) || steps.find(el => !el.classList.contains('done') && !/\bN\/A\b/.test(el.innerText || ''));
    const fi = steps.every(el => el.classList.contains('done')) ? steps.length - 1 : steps.indexOf(open || focus);
    const y0 = mid(steps[0]), yEnd = mid(steps[steps.length - 1]), yP = pi >= 0 ? mid(steps[pi]) : yEnd, yT = mid(steps[fi]);
    const add = (cls, y, height) => { const d = document.createElement('div'); d.className = cls; d.setAttribute('aria-hidden', 'true'); d.style.top = y + 'px'; if (height != null) d.style.height = Math.max(0, height) + 'px'; spine.appendChild(d); return d; };
    add('wf-pill', y0 - 26, yEnd - y0 + 52);
    add('wf-base', y0, yEnd - y0);
    // NO TRUCK ON THE ROAD BEFORE THE PICK-UP (owner 2026-12-09: "el camión sale solo cuando se hace pickup, no antes"): the truck is born from the walker when Pickup is done, never parked ahead.
    const trail = add('wf-trail', y0, yT - y0);
    const man = add('wf-man', yT);
    const set = (truck, y) => { const t = truck && !pay; man.className = 'wf-man ' + (t ? 'is-truck' : 'is-walk'); man.innerHTML = t ? truckIcon() : WALKER; man.style.top = y + 'px'; };
    const rest = () => { set(picked, yT); if (!picked || pay) man.classList.add('arrived'); };

    const now = performance.now();
    let w = walk.get(orderNumber);
    if (!w) w = { row: fi, picked, fromRow: 0, wasPicked: pay, start: now };
    else if (w.row !== fi || w.picked !== picked) w = { row: fi, picked, fromRow: w.row, wasPicked: w.picked, start: now };
    walk.set(orderNumber, w);

    const from = mid(steps[Math.min(w.fromRow, steps.length - 1)]);
    const becomesTruck = picked && !w.wasPicked;
    const time = (a, b) => Math.min(2600, Math.max(700, Math.abs(b - a) * 8));
    const first = becomesTruck ? time(from, yP) : (from === yT ? 0 : time(from, yT));
    const second = becomesTruck && yT > yP ? time(yP, yT) : 0;
    const elapsed = now - w.start;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm || !man.animate || elapsed >= first + second){ rest(); return; }
    const move = (a, b, ms, since) => {
      man.style.top = b + 'px';
      trail.animate([{ height: Math.max(0, a - y0) + 'px' }, { height: Math.max(0, b - y0) + 'px' }], { duration: ms, delay: -since, easing: 'ease-in-out' });
      return man.animate([{ top: a + 'px' }, { top: b + 'px' }], { duration: ms, delay: -since, easing: 'ease-in-out' });
    };
    const drive = since => { set(true, yT); if (second) move(yP, yT, second, since); };
    if (!becomesTruck){ set(picked, yT); const a = move(from, yT, first, elapsed); a.onfinish = () => { if (!picked || pay) man.classList.add('arrived'); }; return; }
    if (elapsed >= first){ drive(elapsed - first); return; }
    set(false, yP); move(from, yP, first, elapsed);
    swapTimer = setTimeout(() => { if (man.isConnected) drive(0); }, first - elapsed);
  }

  function wfRoadDraw(orderNumber){
    const box = document.getElementById('orderDetailBox'), body = document.getElementById('orderDetailBody') || box; // Pay & Receive draws straight into the box
    if (!box || !body) return;
    if (observer){ observer.disconnect(); observer = null; }
    box.classList.remove('wf-road');
    if (!window.matchMedia || !(window.matchMedia(WIDE).matches || window.WF_PHONE)) return; // window.WF_PHONE: a screen that has its own phone layout for the road (Orders)
    const plain = body.innerHTML; // the Workflow as renderJourney drew it: what is shown if anything below fails
    try {
      const spine = body.querySelector('.oj-spine'); if (!spine) return;
      const steps = [...spine.querySelectorAll('.oj-step')]; if (!steps.length) return;
      box.classList.add('wf-road');
      // owner 2026-12-05 ("solo cambia diseño"): the rows keep every sentence, button and amount exactly as the cubes had them
      steps.forEach(s => { addIcon(s); arrange(s); });
      const focus = steps.find(x => x.classList.contains('blinkcard')) || steps.find(x => x.classList.contains('now')) || steps.find(x => x.classList.contains('wait')) || steps[steps.length - 1];
      steps.forEach(s => s.classList.toggle('wf-cur', s === focus));
      spine.classList.toggle('wf-many', steps.length > 9);
      track(orderNumber, spine, steps, focus);
      // if the cards move afterwards (fonts, window size, a document arriving) the line is drawn again on the new places
      if (window.ResizeObserver){
        const places = () => steps.map(s => s.offsetTop + ':' + s.offsetHeight).join() + '|' + spine.offsetWidth;
        let last = places();
        observer = new ResizeObserver(() => {
          if (!spine.isConnected || places() === last) return;
          last = places();
          try { track(orderNumber, spine, steps, focus); } catch (e) { console.warn('Workflow road: line not redrawn', e); }
        });
        steps.forEach(s => observer.observe(s));
      }
    } catch (e) {
      console.warn('Workflow road: showing the plain Workflow', e);
      box.classList.remove('wf-road');
      body.innerHTML = plain;
    }
  }
  // opening an order walks from the top; a redraw of the open order only moves from where the traveller was
  function wfRoadOpen(orderNumber){ walk.delete(orderNumber); wfRoadDraw(orderNumber); }

  // NO TEXT WE DID NOT AGREE, THE BUTTONS AT THE END (owner 2026-12-05: "botones no están bien en el extremo… llenas de texto cada vez más… botones con texto largo"). LOOK ONLY, both screens:
  // the same buttons are placed in the last column; an explaining sentence is read by standing on the card, not printed on it; a long button shows one of its own words; the "waiting for an e-mail" notice stays as it was, with its words.
  // Nothing is removed from the page, no text is rewritten and no action changes.
  function wfTidy(box){
    box.querySelectorAll('.oj-step .oj-jc.prd').forEach(card => {
      const mid = card.querySelector('.wf-mid'), act = card.querySelector('.wf-act'); if (!mid || !act || card.classList.contains('prd-tidy')) return;
      card.classList.add('prd-tidy');
      mid.querySelectorAll(':scope > .pr-act, :scope > button, :scope > label, :scope > .pr-in, :scope > .pay-acts').forEach(e => act.appendChild(e));
      const why = [];
      card.querySelectorAll('.oj-note').forEach(n => {
        const text = n.textContent.replace(/\s+/g, ' ').trim();
        if (n.querySelector('a, button, input, label') || isData(n) || !(/\.$/.test(text) || /^(Expected|Final margin)/.test(text))) return;
        n.classList.add('prd-why'); why.push(text);
      });
      act.querySelectorAll('.pr-in').forEach(p => { p.title = p.textContent.replace(/\s+/g, ' ').trim(); });
      if (why.length){ const date = card.querySelector('.prd-date'); if (date) date.title = why.join('\n'); } // (on the date box: it has no action of its own)
      // owner 2026-12-05 (approved mock-up): "números en los extremos, docs en el centro" — the same document buttons, placed in the middle of the card
      const docs = document.createElement('div'); docs.className = 'prd-docs';
      [...act.children].filter(e => e.matches('.doc-row, .eye-stack, .eye-tip, .cube-tip, .wf-doc, .doc-row-btn') && !e.matches('.pr-act, .pr-in')).forEach(e => docs.appendChild(e));
      card.appendChild(docs);
    });
  }
  window.wfTidy = wfTidy;
  window.wfRoadDraw = wfRoadDraw;
  window.wfRoadOpen = wfRoadOpen;
  if (window.matchMedia){
    const mq = window.matchMedia(WIDE);
    if (mq.addEventListener) mq.addEventListener('change', () => { if (typeof refreshOpenOrderDetail === 'function') refreshOpenOrderDetail(); });
  }
})();
