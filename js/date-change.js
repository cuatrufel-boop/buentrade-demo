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

  // pure: who is told and with what words, written the way the BOS writes its e-mails (owner 2026-12-18: "mirar la forma en que redactamos los emails en BOS").
  // Customs only cares about the ARRIVAL day. The plant always gets Exporter, Consignee and the customs agency (the same blocks as its Purchase Order). Summar is not told of a date change.
  // c = { num, ship, delivery, product, quantity, consigneeName, customer:{first, emails, phone}, customs:{name, to}, plant:{name, contact, to, cc}, carrier:{name, to}, blocks:{exporter, consignee, customs} }
  const us = (d) => day(d).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
  const esLong = (d) => day(d).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
  function messages(c) {
    const out = [], b = c.blocks || {}, agency = (c.customs && c.customs.name) || '';
    if (c.customer && (c.customer.emails.length || c.customer.phone)) out.push({ key: 'customer', title: 'Customer', alias: 'logistics', to: c.customer.emails, cc: [], subject: `SO-BT-${c.num} | Nueva fecha de llegada`,
      text: `Hola ${c.customer.first},\n\nTe avisamos que tu carga de la Orden SO-BT-${c.num} tiene nueva fecha de llegada.\n\n* Cruce estimado: ${esLong(c.delivery)}\n\nTe avisamos en cuanto llegue${agency ? ' a ' + agency : ''}.\n\nSaludos,`,
      wa: c.customer.phone ? { phone: c.customer.phone, message: `Hola ${c.customer.first},\n\n✅ Nueva fecha de llegada de Nuestra orden\nSO-BT-${c.num}.\n\n▪ Origen: ${es(c.ship)}\n▪ Destino: ${es(c.delivery)}\n\nTe avisamos en cuanto lleguemos${agency ? ' a ' + agency : ''}.` } : null });
    if (c.customs && c.customs.to.length) out.push({ key: 'customs', title: 'Customs', alias: 'logistics', to: c.customs.to, cc: [], subject: `BT-${c.num} | New Arrival Date – ${c.consigneeName}`,
      text: `Hi ${agency} team,\n\nPlease note that the shipment under Order BT-${c.num} is now scheduled to arrive on ${long(c.delivery)}.\n\nKindly confirm receipt.\n\nBest regards,` });
    if (c.plant && c.plant.to.length) out.push({ key: 'plant', title: 'Plant', alias: 'purchasing', to: c.plant.to, cc: c.plant.cc, subject: `PO-BT-${c.num} | New Delivery Date – ${c.plant.name}`,
      text: [`Dear ${c.plant.contact || 'Team'},`, `Please note the new dates for our Purchase Order PO-BT-${c.num}.`,
        [`Product: ${c.product}`, c.quantity ? `Quantity: ${Number(c.quantity).toLocaleString('en-US')} lbs` : '', `Ship Date: ${us(c.ship)}`, `Delivery Date: ${us(c.delivery)}`].filter(Boolean).join('\n'),
        b.exporter, b.consignee ? 'Consignee:\n' + b.consignee : '', b.customs, 'Kindly confirm receipt.', 'Best regards,'].filter(Boolean).join('\n\n') });
    if (c.carrier && c.carrier.to.length) out.push({ key: 'carrier', title: 'Carrier', alias: 'logistics', to: c.carrier.to, cc: [], subject: `FO-BT-${c.num} | New Dates – ${c.plant.name}`,
      text: `Hi ${c.carrier.name} team,\n\nPlease note the new dates for Order BT-${c.num}:\n\n* Pick-up: ${long(c.ship)}\n* Delivery: ${long(c.delivery)}\n\nKindly confirm receipt.\n\nBest regards,` });
    return out;
  }

  const api = { arrive, messages, monday, weekend, addDays };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.BTDateChange = api;

  // ---- the window (screen only): the BOS calendar, then one line per party; each opens the BOS e-mail window ("Review before sending")
  const CSS = `
.dc-ov{position:fixed;inset:0;z-index:6100;background:rgba(4,8,18,.74);display:flex;align-items:center;justify-content:center;padding:14px}
.dc-win{width:min(640px,100%);max-height:96vh;overflow:auto;border:1.5px solid rgba(232,181,76,.4);border-radius:18px;background:linear-gradient(180deg,#132245,#0b1428);box-shadow:0 30px 80px rgba(0,0,0,.55);padding:16px 18px;color:#eaf1ff;font-family:Inter,sans-serif}
.dc-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px}.dc-head b{font:700 16px 'Space Grotesk',sans-serif}.dc-head span{display:block;color:#8fa3c8;font-size:12px}
.dc-x{background:none;border:1px solid rgba(120,165,255,.3);color:#eaf1ff;border-radius:10px;width:32px;height:32px;cursor:pointer}
.dc-cals{display:grid;grid-template-columns:1fr 1fr;gap:12px}.dc-cal{border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:9px;background:rgba(15,31,51,.96)}
.dc-k{font:600 9.5px 'IBM Plex Mono',monospace;letter-spacing:.14em;color:#8fa3c8;text-transform:uppercase}.dc-n{font:700 20px 'Space Grotesk',sans-serif;margin:2px 0 6px}.dc-n s{color:#ff8f7a}.dc-n em{font-style:normal;color:#4ade80}
.dc-cal .bt-dp-head{margin-bottom:4px}.dc-cal .bt-dp-day{padding:3px 0;font-size:12px;border:1px solid transparent}
.dc-cal .bt-dp-day.off{opacity:.25;cursor:not-allowed}.dc-cal .bt-dp-day.was{border:1px dashed #ff8f7a}.dc-cal .bt-dp-day.hol{color:#ffd479}
.dc-warn{color:#ffd479;font-size:11.5px;min-height:14px;margin:6px 0 0}
.dc-save{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:6px 0 10px;font-size:12.5px;color:#8fa3c8}
.dc-btn{border:1px solid rgba(120,165,255,.4);background:rgba(62,130,255,.16);color:#eaf1ff;border-radius:10px;padding:8px 14px;font:600 12.5px Inter,sans-serif;cursor:pointer;white-space:nowrap}
.dc-btn.go{background:linear-gradient(180deg,#3f86ff,#2563d9);border-color:#6ea8ff}.dc-btn:disabled{opacity:.4;cursor:not-allowed}
.dc-row{display:flex;gap:10px;align-items:center;justify-content:space-between;border:1px solid rgba(120,165,255,.25);border-radius:12px;background:rgba(10,20,40,.55);padding:8px 10px;margin-top:8px}.dc-row.sent{border-color:#4ade80;background:rgba(34,120,70,.22)}
.dc-row b{font:700 13px 'Space Grotesk',sans-serif}.dc-row div{min-width:0}.dc-who{font:500 10.5px 'IBM Plex Mono',monospace;color:#b9c9ea;max-height:30px;overflow:auto;word-break:break-all}
.oc[data-order] .oc-tk .oc-box:not(.act){cursor:pointer}
@media (max-width:640px){.dc-ba{grid-template-columns:1fr}.dc-n{font-size:24px}}
@media (max-width:640px){.dc-cals{grid-template-columns:1fr}}`;

  const esc = (t) => String(t == null ? '' : t).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
  const list = (...v) => [...new Set(v.flatMap((x) => String(x || '').split(/[,;\s]+/)).map((x) => x.trim()).filter((x) => x.includes('@')))];

  async function context(o) {
    const sent = ((await callApi('sent-offers-search', { order_number: o.order_number, limit: 1 })).results || [])[0] || {};
    const customer = o.customer_id ? (((await callApi('customers-search', { ids: [o.customer_id] })).results || [])[0] || null) : null;
    const agencyId = sent.customs_agency_provider_id || (customer && customer.customs_agency_provider_id);
    const agency = agencyId ? ((await callApi('providers-search', { id: agencyId })).results || [])[0] : null;
    const everyone = typeof customerEveryone === 'function' ? await customerEveryone(o) : null;
    const plant = o.plant_id ? (((await callApi('plants-search', { id: o.plant_id })).results || [])[0] || null) : null;
    const blocked = /andes|mbg/i.test(String(o.customer_name || ''));
    const phone = everyone && everyone.phones.length ? everyone.phones[0] : { name: o.customer_contact_name, phone: o.customer_whatsapp || o.customer_phone };
    return { sent, customer, agency, plant, person: phone,
      emails: blocked ? [] : (everyone && everyone.emails.length ? list(everyone.emails.map((e) => (typeof e === 'string' ? e : e.email)).join(',')) : list(o.customer_email, o.customer_email_cc)),
      phone: blocked ? '' : phone.phone || '' };
  }

  let open_ = false;
  async function open(orderNumber) {
    if (open_) return;
    const o = findStatusOrder(orderNumber);
    if (!o || o.cancelled_at || o.load_status === 'delivered') return;
    open_ = true;
    if (typeof btDpEnsureStyles === 'function') btDpEnsureStyles();
    if (!document.getElementById('dcCss')) { const s = document.createElement('style'); s.id = 'dcCss'; s.textContent = CSS; document.head.appendChild(s); }
    const ov = document.createElement('div'); ov.className = 'dc-ov'; ov.innerHTML = '<div class="dc-win">Loading…</div>';
    document.body.appendChild(ov);
    const close = () => { ov.remove(); open_ = false; };
    let info;
    try { info = await context(o); } catch (e) { close(); await btAlert('Could not open the dates: ' + e.message); return; }

    const was = { ship: ocPickupDay(o), delivery: ocDeliveryDay(o) };
    let saved = Object.assign({}, was), ship = was.ship || today(), delivery = was.delivery || arrive(ship);
    const view = { ship: ship.slice(0, 7), delivery: delivery.slice(0, 7) };
    const sentKeys = new Set();
    const win = ov.firstChild;
    win.innerHTML = `<div class="dc-head"><div><b>${esc(o.order_number)} · ${esc(o.customer_name)}</b><span>${esc(o.plant_name)} · change the dates and tell who is affected</span></div><button class="dc-x" aria-label="Close">✕</button></div>
      <div class="dc-cals"><div class="dc-cal" data-cal="ship"></div><div class="dc-cal" data-cal="delivery"></div></div>
      <div class="dc-warn"></div><div class="dc-save"><span></span><button class="dc-btn go" data-save>Save new dates</button></div>
      <div class="dc-rows"></div>`;
    win.querySelector('.dc-x').onclick = close;
    const changed = () => ship !== saved.ship || delivery !== saved.delivery;

    function calendar(which) {
      const el = win.querySelector(`[data-cal="${which}"]`), cur = which === 'ship' ? ship : delivery;
      const first = view[which] + '-01', start = monday(first), month = day(first).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      let cells = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d) => `<div class="bt-dp-dow">${d}</div>`).join('');
      for (let i = 0; i < 42; i++) {
        const d = addDays(start, i), other = d.slice(0, 7) !== view[which];
        const off = weekend(d) || (which === 'delivery' && d < ship);
        const hol = typeof BTHolidays !== 'undefined' && !weekend(d) && BTHolidays.btHolidayWarnings([{ step: which, ymd: d, who: which === 'ship' ? ['US'] : ['US', 'MX'] }], d)[0];
        cells += `<div class="bt-dp-day${other ? ' bt-dp-other' : ''}${off ? ' off' : ''}${d === cur ? ' bt-dp-selected' : ''}${d === was[which] && d !== cur ? ' was' : ''}${hol ? ' hol' : ''}"${off ? '' : ` data-d="${d}"`}${hol ? ` title="${esc(hol.name)}"` : ''}>${day(d).getDate()}</div>`;
      }
      const label = was[which] && was[which] !== cur ? `<s>${short(was[which])}</s> → <em>${short(cur)}</em>` : short(cur);
      el.innerHTML = `<div class="dc-k">${which === 'ship' ? 'Ship' : 'Delivery'}</div><div class="dc-n">${label}</div><div class="bt-dp-head"><div class="bt-dp-month">${month}</div><div class="bt-dp-nav"><button type="button" data-go="-1">‹</button><button type="button" data-go="1">›</button></div></div><div class="bt-dp-grid">${cells}</div>`;
      el.querySelectorAll('[data-go]').forEach((b) => { b.onclick = () => { const m = day(view[which] + '-01'); m.setMonth(m.getMonth() + +b.dataset.go); view[which] = ymd(m).slice(0, 7); calendar(which); }; });
      el.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => { if (which === 'ship') { ship = b.dataset.d; delivery = arrive(ship); view.delivery = delivery.slice(0, 7); } else delivery = b.dataset.d; view[which] = b.dataset.d.slice(0, 7); sentKeys.clear(); draw(); }; });
    }

    function parties() {
      const customer = info.customer, carrierHere = !(typeof ocPlantDelivers === 'function' && ocPlantDelivers(o));
      return messages({ num: btNum(o.order_number), ship, delivery, product: o.product_spec || o.product_name || '', quantity: info.sent.weight || 0,
        consigneeName: (customer && customer.trade_name) || o.customer_name,
        customer: { first: String((info.person && info.person.name) || o.customer_contact_name || o.customer_name || '').trim().split(/\s+/)[0], emails: info.emails, phone: info.phone },
        customs: info.agency ? { name: info.agency.name, to: list(info.agency.email, info.agency.email_cc) } : null,
        plant: { name: o.plant_name, contact: String((info.plant && info.plant.contact_name) || '').trim().split(/\s+/)[0], to: list(o.plant_email), cc: list(o.plant_email_cc) },
        carrier: carrierHere && o.carrier_email ? { name: o.carrier_name, to: list(o.carrier_email) } : null,
        blocks: { exporter: BTCustomsBlock.exporterText(), consignee: customer ? BTCustomsBlock.consigneeText(customer, o) : '', customs: BTCustomsBlock.customsBlockText(info.agency) } });
    }

    function rows() {
      const box = win.querySelector('.dc-rows'), all = parties(), wait = changed();
      box.innerHTML = all.map((m) => `<div class="dc-row${sentKeys.has(m.key) ? ' sent' : ''}" data-k="${m.key}"><div><b>${sentKeys.has(m.key) ? '✓ ' : ''}${m.title}</b><div class="dc-who">${esc([...m.to, ...(m.cc || [])].join(', ') || (m.wa ? 'WhatsApp ' + m.wa.phone : ''))}</div></div>
        <button class="dc-btn"${wait ? ' disabled' : ''}>${wait ? 'Save first' : sentKeys.has(m.key) ? 'Send again' : 'Review e-mail'}</button></div>`).join('');
      all.forEach((m) => {
        box.querySelector(`[data-k="${m.key}"] button`).onclick = async () => {
          try {
            if (m.to.length) await sendEmailApi(m.alias, m.to, m.subject, m.text, [], m.wa || null, m.cc && m.cc.length ? m.cc : undefined);
            else if (m.wa) await bcConfirmWaSend(m.wa.phone, m.wa.message, null, { label: m.title });
            sentKeys.add(m.key); rows();
          } catch (e) { if (!e.cancelled) await btAlert('Not sent: ' + e.message); }
        };
      });
    }

    function draw() {
      calendar('ship'); calendar('delivery');
      const warn = typeof BTHolidays !== 'undefined' ? BTHolidays.btHolidayWarnings([{ step: 'Ship', ymd: ship, who: ['US'] }, { step: 'Delivery', ymd: delivery, who: ['US', 'MX'] }], today()) : [];
      win.querySelector('.dc-warn').textContent = warn.map((w) => w.text).join(' · ');
      win.querySelector('.dc-save span').textContent = changed() ? 'Save, then tell each one' : 'Pick a day on the calendar, or tell them again';
      win.querySelector('[data-save]').disabled = !changed();
      rows();
    }

    win.querySelector('[data-save]').onclick = async (ev) => {
      const b = ev.currentTarget; b.disabled = true; b.textContent = 'Saving…';
      try {
        await callApi('shipments-set-dates', { actor: currentActor(), order_number: o.order_number, ship_date: ship, delivery_date: delivery });
        saved = { ship, delivery };
        o.moved_ship_date = ship; o.moved_delivery_date = delivery;
        showToast('Dates saved', short(ship) + ' → ' + short(delivery));
        draw();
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
