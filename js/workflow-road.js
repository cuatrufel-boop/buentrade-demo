// THE WORKFLOW AS ROWS ON A ROAD (owner 2026-12-04, approved mock-up "M2 corregido": "sí, constrúyela" · "cuidala protegela").
// ONLY HOW IT LOOKS. This file never decides a step, a state, a text or an action: it runs AFTER the Workflow is drawn by renderJourney and
//   · lays the same cards one under another (the layout itself is the CSS in orders.html, <style id="wf-road-css">),
//   · MOVES (never copies or rebuilds) the same buttons and texts: text in the middle, buttons in their own column,
//   · draws the line with a walking person up to Pickup and, from there, a truck in the same round token.
// If anything here fails, the Workflow is shown exactly as renderJourney drew it. Computers only (901px and wider): phones keep their layout.
(function(){
  const WIDE = '(min-width:901px)';
  const WALKER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.2" cy="3.8" r="2"/><g class="up"><path d="M12.6 8.2 11.2 14.2"/><path d="M12.3 9 9.4 10.4 8.2 13.2"/><path d="M12.6 9l2.4 3 3 1"/></g><g class="hip l1"><path d="M11.2 14.2 13.4 17.6"/><g class="knee"><path d="M13.4 17.6 13.8 21.6"/></g></g><g class="hip l2"><path d="M11.2 14.2 10 17.8"/><g class="knee"><path d="M10 17.8 7.4 21"/></g></g></svg>';
  const walk = new Map(); // order_number -> where the traveller is going and since when (a redraw in the middle of a walk carries on, it does not start over)
  let observer = null, swapTimer = 0;

  const nameOf = el => ((el.querySelector('.oj-jh .nm-full') || el.querySelector('.oj-jh .nm') || {}).textContent || '').trim();
  const iconFor = name => ({ Orders: DOC_ICON, 'Sales Confirmation': SIGN_ICON, Proforma: CLIP_ICON, Wire: MONEY_ICON, Release: STEP_ICONS.pending_pickup, Appointment: PIN_ICON, Pickup: STEP_ICONS.picked_up, Customs: CUSTOMS_ICON, Invoice: RECEIPT_ICON })[name] || DOC_ICON;

  function addIcon(step){
    const card = step.querySelector('.oj-jc'); if (!card || card.querySelector(':scope > .wf-ic')) return;
    const s = document.createElement('span'); s.className = 'wf-ic'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = iconFor(nameOf(step));
    card.insertBefore(s, card.firstChild);
  }
  // the SAME nodes, only placed: what is read goes to the middle, the buttons (a row of eyes / e-mail / WhatsApp) to their own column
  function arrange(step){
    const body = step.querySelector('.oj-jb'); if (!body || body.querySelector(':scope > .wf-mid')) return;
    const mid = document.createElement('div'), act = document.createElement('div'); mid.className = 'wf-mid'; act.className = 'wf-act';
    [...body.children].forEach(c => (c.classList.contains('doc-row') && !c.querySelector('.doc-row-status') ? act : mid).appendChild(c));
    body.append(mid, act);
  }

  function track(orderNumber, spine, steps, focus){
    clearTimeout(swapTimer);
    spine.querySelectorAll(':scope > .wf-pill, :scope > .wf-base, :scope > .wf-trail, :scope > .wf-man, :scope > .wf-park').forEach(e => e.remove());
    const top = spine.getBoundingClientRect().top;
    const mid = el => { const r = el.querySelector('.oj-nd').getBoundingClientRect(); return r.top + r.height / 2 - top + spine.scrollTop; };
    const pi = steps.findIndex(el => nameOf(el) === 'Pickup');
    const picked = pi >= 0 && steps[pi].classList.contains('done');
    const fi = steps.every(el => el.classList.contains('done')) ? steps.length - 1 : steps.indexOf(focus);
    const y0 = mid(steps[0]), yEnd = mid(steps[steps.length - 1]), yP = pi >= 0 ? mid(steps[pi]) : yEnd, yT = mid(steps[fi]);
    const add = (cls, y, height) => { const d = document.createElement('div'); d.className = cls; d.setAttribute('aria-hidden', 'true'); d.style.top = y + 'px'; if (height != null) d.style.height = Math.max(0, height) + 'px'; spine.appendChild(d); return d; };
    add('wf-pill', y0 - 26, yEnd - y0 + 52);
    add('wf-base', y0, yEnd - y0);
    if (!picked && pi >= 0 && fi !== pi) add('wf-park', yP).innerHTML = STEP_ICONS.picked_up; // the truck waits at Pickup
    const trail = add('wf-trail', y0, yT - y0);
    const man = add('wf-man', yT);
    const set = (truck, y) => { man.className = 'wf-man ' + (truck ? 'is-truck' : 'is-walk'); man.innerHTML = truck ? STEP_ICONS.picked_up : WALKER; man.style.top = y + 'px'; };
    const rest = () => { set(picked, yT); if (!picked) man.classList.add('arrived'); };

    const now = performance.now();
    let w = walk.get(orderNumber);
    if (!w) w = { row: fi, picked, fromRow: 0, wasPicked: false, start: now };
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
    if (!becomesTruck){ set(picked, yT); const a = move(from, yT, first, elapsed); a.onfinish = () => { if (!picked) man.classList.add('arrived'); }; return; }
    if (elapsed >= first){ drive(elapsed - first); return; }
    set(false, yP); move(from, yP, first, elapsed);
    swapTimer = setTimeout(() => { if (man.isConnected) drive(0); }, first - elapsed);
  }

  function wfRoadDraw(orderNumber){
    const box = document.getElementById('orderDetailBox'), body = document.getElementById('orderDetailBody');
    if (!box || !body) return;
    if (observer){ observer.disconnect(); observer = null; }
    box.classList.remove('wf-road');
    if (!window.matchMedia || !window.matchMedia(WIDE).matches) return;
    const plain = body.innerHTML; // the Workflow as renderJourney drew it: what is shown if anything below fails
    try {
      const spine = body.querySelector('.oj-spine'); if (!spine) return;
      const steps = [...spine.querySelectorAll('.oj-step')]; if (!steps.length) return;
      box.classList.add('wf-road');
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

  window.wfRoadDraw = wfRoadDraw;
  window.wfRoadOpen = wfRoadOpen;
  if (window.matchMedia){
    const mq = window.matchMedia(WIDE);
    if (mq.addEventListener) mq.addEventListener('change', () => { if (typeof refreshOpenOrderDetail === 'function') refreshOpenOrderDetail(); });
  }
})();
