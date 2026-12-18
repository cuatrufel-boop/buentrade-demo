// CHANGE THE DATES OF A LOAD AND TELL WHO IS AFFECTED (owner 2026-12-18: "cambiar el dia de pu y el dia de entrega… notificando a involucrados"; approved drawing "es la B").
// Tap DELIVERY (or SHIP, when it is not the next step) on the card: before → after, weekdays only, and every message in sight, editable. Nothing goes by itself: each one is sent by his own button,
// through the same e-mail window and WhatsApp step as the rest of the BOS. The customer's text, once the load left the plant, is his approved pick-up WhatsApp, word for word.
(function (root) {
  const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const day = (s) => new Date(s + 'T00:00:00');
  const addDays = (s, n) => { const x = day(s); x.setDate(x.getDate() + n); return ymd(x); };
  const weekend = (s) => [0, 6].includes(day(s).getDay());
  const monday = (s) => addDays(s, -((day(s).getDay() + 6) % 7));
  // the approved arrival rule: pick-up + 2 calendar days, a Saturday or Sunday rolls to Monday
  const arrive = (s) => { let d = addDays(s, 2); while (weekend(d)) d = addDays(d, 1); return d; };
  const long = (s) => day(s).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const short = (s) => day(s).toLocaleDateString('en-US', { weekday: 'short' }) + ' ' + day(s).getDate();
  const es = (s) => day(s).getDate() + ' ' + ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][day(s).getMonth()];

  // pure: who is told and with what words. c = { num, ship, delivery, today, customer:{first, text}, customs:{name, to}, plant:{name, to, cc}, summar, carrier:{name, to} }
  function messages(c) {
    // "picked up" is said only when it did: recorded on the load or marked by him, never guessed from a date
    const left = !!c.left, out = [];
    const dates = `Pick-up: ${long(c.ship)}\nDelivery: ${long(c.delivery)}`;
    if (c.customer) out.push({ key: 'customer', channel: 'wa', title: c.customer.label, approved: left,
      text: left ? c.customer.text : `Hola ${c.customer.first},\n\nTe aviso que cambió la fecha de nuestra orden\nSO-BT-${c.num}.\n\n▪ Origen: ${es(c.ship)}\n▪ Destino: ${es(c.delivery)}\n\nCualquier duda me avisas.` });
    if (c.customs && c.customs.to.length) out.push({ key: 'customs', channel: 'email', title: c.customs.name + ' · Customs', to: c.customs.to, subject: `BT-${c.num} | New crossing date`,
      text: `Hi ${c.customs.name} team,\n\nOrder BT-${c.num} ${left ? 'was picked up' : 'will be picked up'} on ${long(c.ship)}.\n\nThe new crossing date is ${long(c.delivery)}.\n\nBest regards,` });
    if (c.plant && c.plant.to.length) out.push({ key: 'plant', channel: 'email', title: c.plant.name + ' · Plant', to: c.plant.to, cc: c.plant.cc, subject: `PO-BT-${c.num} | Updated dates`,
      text: `Hi ${c.plant.name} team,\n\nPlease note the updated dates for order BT-${c.num}:\n${dates}\n\nKindly confirm.\n\nBest regards,` });
    if (c.carrier && c.carrier.to.length) out.push({ key: 'carrier', channel: 'email', title: c.carrier.name + ' · Carrier', to: c.carrier.to, subject: `BT-${c.num} | Updated dates`,
      text: `Hi ${c.carrier.name} team,\n\nPlease note the updated dates for order BT-${c.num}:\n${dates}\n\nKindly confirm.\n\nBest regards,` });
    if (c.summar) out.push({ key: 'summar', channel: 'email', title: 'Summar · Factoring', to: [c.summar], subject: `BT-${c.num} | Updated dates`,
      text: `Hi Summar team,\n\nOrder BT-${c.num} ${left ? 'was picked up' : 'will be picked up'} on ${long(c.ship)} and will be delivered on ${long(c.delivery)}.\n\nBest regards,` });
    return out;
  }

  const api = { arrive, messages, monday, weekend, addDays };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.BTDateChange = api;

  // ---- the window (screen only)
  const CSS = `
.dc-ov{position:fixed;inset:0;z-index:9000;background:rgba(4,8,18,.74);display:flex;align-items:center;justify-content:center;padding:16px}
.dc-win{width:min(1180px,100%);max-height:94vh;overflow:auto;border:1px solid rgba(120,165,255,.3);border-radius:20px;background:linear-gradient(180deg,#132245,#0b1428);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 30px 80px rgba(0,0,0,.55);padding:20px;color:#eaf1ff;font-family:Inter,sans-serif}
.dc-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px}.dc-head b{font:700 18px 'Space Grotesk',sans-serif}.dc-head span{display:block;color:#8fa3c8;font-size:12px}
.dc-x{background:none;border:1px solid rgba(120,165,255,.3);color:#eaf1ff;border-radius:10px;width:34px;height:34px;cursor:pointer}
.dc-body{display:grid;grid-template-columns:390px 1fr;gap:16px;align-items:start}.dc-ba{display:grid;grid-template-columns:1fr;gap:10px}
.dc-right{max-height:calc(94vh - 110px);overflow:auto;padding-right:4px}.dc-new{position:sticky;top:0;z-index:2;border:1px solid rgba(74,222,128,.45);border-radius:14px;background:#10291f;padding:10px 14px;margin-bottom:10px;font:700 17px 'Space Grotesk',sans-serif}.dc-new small{display:block;font:500 11px 'IBM Plex Mono',monospace;color:#8fa3c8;margin-top:3px}.dc-bx{border:1px solid rgba(120,165,255,.28);border-radius:14px;padding:12px;text-align:center;background:rgba(10,20,40,.45)}
.dc-lbl{font:600 10px 'IBM Plex Mono',monospace;letter-spacing:.14em;color:#8fa3c8;text-transform:uppercase;margin:14px 0 8px}.dc-bx .dc-lbl{margin:0 0 6px;display:flex;justify-content:space-between;align-items:center}
.dc-n{font:700 28px 'Space Grotesk',sans-serif;margin-bottom:10px}.dc-n s{color:#ff8f7a}.dc-n em{font-style:normal;color:#4ade80}
.dc-cal{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}
.dc-nav,.dc-day{border:1px solid rgba(120,165,255,.25);border-radius:12px;background:rgba(10,20,40,.45);color:#eaf1ff;cursor:pointer;font-family:inherit}
.dc-nav{width:24px;height:20px;line-height:1}.dc-day{padding:4px 0;text-align:center;border-radius:9px}.dc-day b{display:block;font:700 16px 'Space Grotesk',sans-serif}.dc-day i{display:block;font:500 8.5px 'IBM Plex Mono',monospace;color:#8fa3c8;font-style:normal;text-transform:uppercase}
.dc-day.on{border-color:#62a3ff;background:rgba(62,130,255,.3);box-shadow:0 0 18px rgba(62,130,255,.45)}.dc-day.was{border-style:dashed;border-color:#ff8f7a}.dc-day.hol i{color:#ffd479}.dc-day:disabled{opacity:.3;cursor:not-allowed}
.dc-warn{color:#ffd479;font-size:12px;margin-top:8px;min-height:14px}
.dc-save{display:flex;justify-content:flex-end;margin-top:10px}.dc-btn{border:1px solid rgba(120,165,255,.4);background:rgba(62,130,255,.16);color:#eaf1ff;border-radius:10px;padding:9px 16px;font:600 13px Inter,sans-serif;cursor:pointer}
.dc-btn.go{background:linear-gradient(180deg,#3f86ff,#2563d9);border-color:#6ea8ff}.dc-btn:disabled{opacity:.45;cursor:not-allowed}
.dc-left{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:2px 0 4px;font-size:13px}.dc-left .dc-btn.on{background:rgba(62,130,255,.45);border-color:#62a3ff;box-shadow:0 0 14px rgba(62,130,255,.4)}
.dc-msgs{display:grid;grid-template-columns:1fr;gap:10px}
.dc-mc{border:1px solid rgba(120,165,255,.28);border-radius:14px;padding:11px;background:rgba(6,12,28,.7);display:flex;flex-direction:column;gap:7px}.dc-mc.wa{border-color:rgba(74,222,128,.5)}.dc-mc.sent{border-color:#4ade80;background:rgba(34,120,70,.2)}
.dc-mc h4{margin:0;font:700 14px 'Space Grotesk',sans-serif}.dc-to{font:500 11px 'IBM Plex Mono',monospace;color:#b9c9ea;word-break:break-all}.dc-rcp{max-height:58px;overflow:auto;border:1px solid rgba(120,165,255,.18);border-radius:8px;padding:5px 8px}
.dc-mc textarea{width:100%;box-sizing:border-box;height:175px;background:rgba(255,255,255,.04);color:#eaf1ff;border:1px solid rgba(120,165,255,.2);border-radius:8px;padding:8px;font:12.5px/1.45 Inter,sans-serif;resize:vertical}.dc-mc.wa textarea{background:rgba(34,120,70,.2)}
.oc[data-order] .oc-tk .oc-box:not(.act){cursor:pointer}
@media (max-width:900px){.dc-body{grid-template-columns:1fr}.dc-right{max-height:none}.dc-n{font-size:24px}}
@media (max-width:640px){.dc-ba{grid-template-columns:1fr}.dc-n{font-size:24px}}
@media (max-height:760px){.dc-n{font-size:21px;margin-bottom:5px}.dc-day{padding:1px 0}.dc-day i:last-child{display:none}.dc-day b{font-size:14px}.dc-bx{padding:8px}.dc-save{margin-top:6px}.dc-btn{padding:7px 12px}}`;

  const esc = (t) => String(t == null ? '' : t).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
  const list = (...v) => [...new Set(v.flatMap((x) => String(x || '').split(/[,;\s]+/)).map((x) => x.trim()).filter((x) => x.includes('@')))];

  async function context(o) {
    const sent = ((await callApi('sent-offers-search', { order_number: o.order_number, limit: 1 })).results || [])[0];
    let agencyId = sent && sent.customs_agency_provider_id;
    if (!agencyId && o.customer_id) agencyId = (((await callApi('customers-search', { ids: [o.customer_id] })).results || [])[0] || {}).customs_agency_provider_id;
    const agency = agencyId ? ((await callApi('providers-search', { id: agencyId })).results || [])[0] : null;
    const everyone = typeof customerEveryone === 'function' ? await customerEveryone(o) : null;
    const phones = everyone ? everyone.phones : (o.customer_whatsapp || o.customer_phone ? [{ name: o.customer_contact_name || '', phone: o.customer_whatsapp || o.customer_phone }] : []);
    return { agency, phones: /andes|mbg/i.test(String(o.customer_name || '')) ? [] : phones };
  }
  const firstName = (o, p) => String((p && p.name) || o.customer_contact_name || o.customer_name || '').trim().split(/\s+/)[0];
  const approvedText = (o, first, ship, delivery) => STAGE_WHATSAPP_ES.picked_up(Object.assign({}, o, { pu_capture: Object.assign({}, o.pu_capture, { puDate: ship, crossing: delivery }) }), first);

  let open_ = false;
  async function open(orderNumber) {
    if (open_) return;
    const o = findStatusOrder(orderNumber);
    if (!o || o.cancelled_at || o.load_status === 'delivered') return;
    open_ = true;
    if (!document.getElementById('dcCss')) { const s = document.createElement('style'); s.id = 'dcCss'; s.textContent = CSS; document.head.appendChild(s); }
    const ov = document.createElement('div'); ov.className = 'dc-ov'; ov.innerHTML = '<div class="dc-win">Loading…</div>';
    document.body.appendChild(ov);
    const close = () => { ov.remove(); open_ = false; };
    let info;
    try { info = await context(o); } catch (e) { close(); await btAlert('Could not open the dates: ' + e.message); return; }

    const was = { ship: ocPickupDay(o), delivery: ocDeliveryDay(o) };
    let saved = Object.assign({}, was), ship = was.ship || today(), delivery = was.delivery || arrive(ship), week = monday([ship, delivery].sort()[0]);
    const sentKeys = new Set();
    const win = ov.firstChild;
    win.innerHTML = `<div class="dc-head"><div><b>${esc(o.order_number)} · ${esc(o.customer_name)}</b><span>${esc(o.plant_name)} · change the dates and tell who is affected</span></div><button class="dc-x" aria-label="Close">✕</button></div>
      <div class="dc-body"><div>
      <div class="dc-ba">${['ship', 'delivery'].map((k) => `<div class="dc-bx"><div class="dc-lbl"><button class="dc-nav" data-go="-7" aria-label="Previous week">‹</button><span>${k === 'ship' ? 'Ship' : 'Delivery'}</span><button class="dc-nav" data-go="7" aria-label="Next week">›</button></div><div class="dc-n" data-n="${k}"></div><div class="dc-cal" data-cal="${k}"></div></div>`).join('')}</div>
      <div class="dc-warn"></div><div class="dc-save"><button class="dc-btn go" data-save>Save new dates</button></div>
      <div class="dc-left">Has it left the plant? <button class="dc-btn" data-left="1">Yes, picked up</button><button class="dc-btn" data-left="0">Not yet</button></div></div>
      <div class="dc-right"><div class="dc-new"></div><div class="dc-lbl" style="margin-top:0">What goes out, and to whom — each one only when you press its button</div><div class="dc-msgs"></div></div></div>`;
    win.querySelector('.dc-x').onclick = close;
    let left = null; // null = not told yet: only what is recorded on the load
    const isLeft = () => (left != null ? left : !!(o.picked_up_at || o.carrier_picked_up_at));
    win.querySelectorAll('[data-go]').forEach((b) => { b.onclick = () => { week = addDays(week, +b.dataset.go); calendar('ship'); calendar('delivery'); }; });
    win.querySelectorAll('[data-left]').forEach((b) => { b.onclick = () => { left = b.dataset.left === '1'; sentKeys.clear(); drawMessages(); }; });
    const changed = () => ship !== saved.ship || delivery !== saved.delivery;

    function calendar(which) {
      const el = win.querySelector(`[data-cal="${which}"]`), cur = which === 'ship' ? ship : delivery;
      let html = '';
      for (let w = 0; w < 2; w++) {
        for (let i = 0; i < 5; i++) {
          const d = addDays(week, w * 7 + i);
          const hol = typeof BTHolidays !== 'undefined' && BTHolidays.btHolidayWarnings([{ step: which, ymd: d, who: which === 'ship' ? ['US'] : ['US', 'MX'] }], d).length;
          html += `<button class="dc-day${d === cur ? ' on' : ''}${d === was[which] ? ' was' : ''}${hol ? ' hol' : ''}" data-d="${d}"${which === 'delivery' && d < ship ? ' disabled' : ''}><i>${hol ? 'holiday' : day(d).toLocaleDateString('en-US', { weekday: 'short' })}</i><b>${day(d).getDate()}</b><i>${day(d).toLocaleDateString('en-US', { month: 'short' })}</i></button>`;
        }
      }
      el.innerHTML = html;
      el.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => { if (which === 'ship') { ship = b.dataset.d; delivery = arrive(ship); } else delivery = b.dataset.d; draw(); }; });
    }

    function cards() {
      const first = info.phones[0];
      const summar = o.financing && o.financing.financing_method === 'summar' && typeof BC_SUMMAR_EMAIL !== 'undefined' ? BC_SUMMAR_EMAIL : null;
      const carrierHere = !(typeof ocPlantDelivers === 'function' && ocPlantDelivers(o));
      return messages({ num: btNum(o.order_number), ship, delivery, today: today(), left: isLeft(),
        customer: first ? { label: o.customer_name + ' · WhatsApp', first: firstName(o, first), text: approvedText(o, firstName(o, first), ship, delivery) } : null,
        customs: info.agency ? { name: info.agency.short_name || info.agency.name, to: list(info.agency.email, info.agency.email_cc) } : null,
        plant: { name: o.plant_name, to: list(o.plant_email), cc: list(o.plant_email_cc) },
        carrier: carrierHere && o.carrier_email ? { name: o.carrier_name, to: list(o.carrier_email) } : null,
        summar });
    }

    function drawMessages() {
      win.querySelectorAll('[data-left]').forEach((b) => b.classList.toggle('on', (b.dataset.left === '1') === isLeft()));
      const box = win.querySelector('.dc-msgs'), all = cards(), wait = changed();
      box.innerHTML = all.map((m) => `<div class="dc-mc ${m.channel === 'wa' ? 'wa' : ''}${sentKeys.has(m.key) ? ' sent' : ''}" data-k="${m.key}"><h4>${esc(m.title)}</h4>
        ${m.channel === 'wa' ? `<div class="dc-to">WhatsApp to: ${esc(info.phones.map((p) => [p.name, p.phone].filter(Boolean).join(' ')).join(', '))}<br>${m.approved ? 'Your approved text' : 'New text — check it'}</div>`
          : `<div class="dc-to">From: logistics@buentradegroup.com</div><div class="dc-to">To (${m.to.length}):</div><div class="dc-to dc-rcp">${esc(m.to.join(', '))}</div>${m.cc && m.cc.length ? `<div class="dc-to">Cc: ${esc(m.cc.join(', '))}</div>` : ''}<div class="dc-to">Subject: ${esc(m.subject)}</div>`}
        <textarea>${esc(m.text)}</textarea><button class="dc-btn"${wait ? ' disabled' : ''}>${sentKeys.has(m.key) ? '✓ Sent — send again' : wait ? 'Save the dates first' : m.channel === 'wa' ? 'Send by WhatsApp' : 'Review and send'}</button></div>`).join('') || '<div class="dc-to">Nobody on file to tell.</div>';
      all.forEach((m) => {
        const card = box.querySelector(`[data-k="${m.key}"]`), button = card.querySelector('button');
        button.onclick = async () => {
          const text = card.querySelector('textarea').value;
          button.disabled = true;
          try {
            let went = false;
            if (m.channel === 'wa') {
              for (const p of info.phones) {
                const own = text === m.text ? (m.approved ? approvedText(o, firstName(o, p), ship, delivery) : text.replace(/^Hola [^,\n]*,/, `Hola ${firstName(o, p)},`)) : text;
                if (await bcConfirmWaSend(p.phone, own, null, { label: p.name || p.phone })) went = true;
              }
            } else {
              await sendEmailApi('logistics', m.to, m.subject, text, [], null, m.cc && m.cc.length ? m.cc : undefined);
              went = true;
            }
            if (went) { sentKeys.add(m.key); card.classList.add('sent'); button.textContent = '✓ Sent — send again'; }
          } catch (e) { if (!e.cancelled) await btAlert('Not sent: ' + e.message); }
          button.disabled = false;
        };
      });
    }

    function draw() {
      for (const k of ['ship', 'delivery']) {
        const now = k === 'ship' ? ship : delivery;
        win.querySelector(`[data-n="${k}"]`).innerHTML = was[k] && was[k] !== now ? `<s>${short(was[k])}</s> → <em>${short(now)}</em>` : short(now);
      }
      calendar('ship'); calendar('delivery');
      const warn = typeof BTHolidays !== 'undefined' ? BTHolidays.btHolidayWarnings([{ step: 'Ship', ymd: ship, who: ['US'] }, { step: 'Delivery', ymd: delivery, who: ['US', 'MX'] }], today()) : [];
      win.querySelector('.dc-warn').textContent = warn.map((w) => w.text || w.message || `${w.step}: holiday`).join(' · ');
      win.querySelector('[data-save]').disabled = !changed();
      const moved = ship !== was.ship || delivery !== was.delivery;
      win.querySelector('.dc-new').innerHTML = `${moved ? 'New dates' : 'Dates today'}: Ship ${esc(long(ship))} · Delivery ${esc(long(delivery))}<small>${moved ? `Was: ship ${was.ship ? esc(short(was.ship)) : '—'} · delivery ${was.delivery ? esc(short(was.delivery)) : '—'}` : 'Pick another day on the left'}</small>`;
      sentKeys.clear(); drawMessages();
    }

    win.querySelector('[data-save]').onclick = async (ev) => {
      const b = ev.currentTarget; b.disabled = true; b.textContent = 'Saving…';
      try {
        await callApi('shipments-set-dates', { actor: currentActor(), order_number: o.order_number, ship_date: ship, delivery_date: delivery });
        saved = { ship, delivery };
        o.moved_ship_date = ship; o.moved_delivery_date = delivery;
        showToast('Dates saved', short(ship) + ' → ' + short(delivery));
        drawMessages();
        await loadStatusOrders();
      } catch (e) { b.disabled = false; await btAlert('Could not save the dates: ' + e.message); }
      b.textContent = 'Save new dates';
    };
    draw();
  }
  api.open = open;

  // the card's own boxes open it; the box that is the next step keeps doing its step
  document.addEventListener('click', (ev) => {
    const box = ev.target.closest && ev.target.closest('.oc[data-order] .oc-tk .oc-box');
    if (!box || box.classList.contains('act')) return;
    ev.stopPropagation(); ev.preventDefault();
    open(box.closest('.oc[data-order]').dataset.order);
  }, true);
})(typeof window !== 'undefined' ? window : globalThis);
