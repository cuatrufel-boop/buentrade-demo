// CHANGE THE DATES OF A LOAD AND TELL WHO IS AFFECTED (owner 2026-12-18: "cambiar el dia de pu y el dia de entrega… notificando a involucrados"; approved drawing "es la B").
// Tap SHIP or DELIVERY INSIDE the order (owner 2026-12-18: "debe ser dentro"; a box on the card only enters the order): before → after, weekdays only, and every message in sight, editable. Nothing goes by itself: each one is sent by his own button,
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
  const short = (s) => day(s).toLocaleDateString('en-US', { weekday: 'short' }) + ' ' + day(s).getDate() + ' ' + day(s).toLocaleDateString('en-US', { month: 'short' });
  const es = (s) => day(s).getDate() + ' ' + ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][day(s).getMonth()];

  // pure: who is told and with what words, written the way the BOS writes its e-mails (owner 2026-12-18: "mirar la forma en que redactamos los emails en BOS").
  // The CUSTOMER and Customs only care about the ARRIVAL day (owner 2026-12-18: "al cliente no le importa cuando recoge solo cuando entrega"). The plant always gets Exporter, Consignee and the customs agency (the same blocks as its Purchase Order). Summar is not told of a date change.
  // c = { num, ship, delivery, product, quantity, consigneeName, customer:{first, emails, phone}, customs:{name, to}, plant:{name, contact, to, cc}, carrier:{name, to}, blocks:{exporter, consignee, customs} }
  const us = (d) => day(d).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
  function messages(c) {
    const out = [], b = c.blocks || {}, agency = (c.customs && c.customs.name) || '';
    // the customer e-mail is the text he approved word for word (owner 2026-12-18: "a cliente aprobado"); the team and the company are greeted, never one person ("no es romina es equipo...... nombre de empresa")
    const team = `Hola equipo ${c.consigneeName},`;
    const esFull = day(c.delivery).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', '');
    const at = c.customs ? [agency, c.customs.city].filter(Boolean).join(', ') : '';
    if (c.customer && (c.customer.emails.length || c.customer.phone)) out.push({ key: 'customer', title: 'Customer', alias: 'logistics', to: c.customer.emails, cc: [], subject: `SO-BT-${c.num} | Actualización de fecha de entrega – ${c.consigneeName}`,
      text: [team, `Te informamos que se actualizó la fecha de entrega de la orden SO-BT-${c.num}.`,
        [`Producto: ${c.productEs || c.product}`, c.quantity ? `Cantidad: ${Number(c.quantity).toLocaleString('en-US')} lbs` : '', `Nueva fecha de llegada a frontera: ${esFull}`, at ? `Aduana: ${at}` : ''].filter(Boolean).join('\n'),
        'Los mantendremos al tanto del cruce. Quedamos atentos a cualquier duda.', 'Saludos,'].join('\n\n'),
      wa: c.customer.phone ? { phone: c.customer.phone, message: `${team}\n\n✅ Nueva fecha de llegada de Nuestra orden\nSO-BT-${c.num}.\n\n▪ Llegada a frontera: ${es(c.delivery)}\n\nTe avisamos en cuanto lleguemos${agency ? ' a ' + agency : ''}.` } : null });
    // the customs e-mail is the text he approved word for word (owner 2026-12-18: "aprobado"): only the arrival day, with Exporter and Consignee ("y el exporter?")
    if (c.customs && c.customs.to.length) out.push({ key: 'customs', title: 'Customs', alias: 'logistics', to: c.customs.to, cc: [], subject: `BT-${c.num} | Updated Arrival Date – ${c.consigneeName}`,
      text: [`Hi ${agency.replace(/,?\s+(LLC|L\.L\.C\.|Inc\.?|Ltd\.?)$/i, '')} team,`, `Please note that the arrival date of order BT-${c.num} has been updated.`,
        [`Product: ${c.product}`, c.quantity ? `Quantity: ${Number(c.quantity).toLocaleString('en-US')} lbs` : '', `New arrival date: ${long(c.delivery)}, ${day(c.delivery).getFullYear()}`].filter(Boolean).join('\n'),
        b.exporter, b.consignee ? 'Consignee:\n' + b.consignee : '', 'Kindly confirm receipt and let us know if you need anything else for the crossing.', 'Best regards,'].filter(Boolean).join('\n\n') });
    // THE PLANT IS NOT WRITTEN (owner 2026-12-18: "no necesito ese correo"): the plant is who tells him the date moved.
    if (c.carrier && c.carrier.to.length) out.push({ key: 'carrier', title: 'Carrier', alias: 'logistics', to: c.carrier.to, cc: [], subject: `FO-BT-${c.num} | New Dates – ${c.consigneeName}`,
      text: `Hi ${c.carrier.name} team,\n\nPlease note the new dates for Order BT-${c.num}:\n\n* Pick-up: ${long(c.ship)}\n* Delivery: ${long(c.delivery)}\n\nKindly confirm receipt.\n\nBest regards,` });
    return out;
  }

  const api = { arrive, messages, monday, weekend, addDays };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.BTDateChange = api;

  // ---- the window (screen only), in the look of the Workflow screen (owner 2026-12-18: "eso no es diseño BuenTrade ni nada" · "dame correos… no lo obvies"):
  // the title and the date boxes of a load, the BOS calendar, and EVERY e-mail in sight with its To, Subject and Message, ready to edit. "Review & send" opens the BOS e-mail window.
  const CSS = `
.dc-ov{position:fixed;inset:0;z-index:6300;display:flex;flex-direction:column;color:#eaf1ff;font-family:Inter,sans-serif;background:repeating-linear-gradient(90deg,rgba(255,255,255,.02) 0 1px,transparent 1px 26px),linear-gradient(180deg,#0E3D8F 0%,#0A2547 18%,#111A2C 45%,#0A0E17 100%)}
.dc-top{position:relative;display:flex;justify-content:center;align-items:center;padding:12px 56px 8px}.dc-title{font:700 24px 'Space Grotesk',sans-serif;color:#fff}.dc-title span{color:#6EA8FF}
.dc-top .bt-x{position:absolute;right:16px;top:10px}
.dc-bar{display:grid;grid-template-columns:1fr auto 1fr;gap:14px;align-items:center;margin:0 16px 10px;padding:10px 16px;border:1px solid rgba(120,165,255,.28);border-radius:16px;background:linear-gradient(165deg,rgba(90,170,255,.14),rgba(90,170,255,.03) 70%);box-shadow:inset 0 1px 0 rgba(255,255,255,.12)}
.dc-id span{display:block;font:600 10px 'IBM Plex Mono',monospace;letter-spacing:.14em;color:#8fa3c8}.dc-id b{display:block;font:700 18px 'Space Grotesk',sans-serif}.dc-id i{font-style:normal;font-size:12px;color:#b9c9ea}
.dc-moments{display:flex;gap:14px;justify-content:center}.dc-m{width:104px;text-align:center;cursor:pointer;background:none;border:0;padding:0;color:inherit;font-family:inherit}
.dc-m .oc-box{display:flex;flex-direction:column;align-items:center;padding:6px 4px}.dc-m.on .oc-box{box-shadow:0 0 0 2px #6EA8FF,0 0 24px rgba(95,168,232,.65)}
.dc-m .oc-box .d{font:700 24px 'Space Grotesk',sans-serif;line-height:1.1}.dc-m .oc-box .m{font:600 9.5px 'IBM Plex Mono',monospace;letter-spacing:.1em;text-transform:uppercase}
.dc-m .n{font:700 11.5px Inter,sans-serif;margin-top:4px}.dc-m s{display:block;font:500 10px 'IBM Plex Mono',monospace;color:#ff9c8a;min-height:13px}
.dc-do{justify-self:end}
.dc-body{flex:1;min-height:0;display:grid;grid-template-columns:300px 1fr;gap:14px;padding:0 16px 14px}
.dc-side .bt-dp-panel{position:static;width:auto;z-index:auto;box-shadow:none}.dc-side .bt-dp-day{border:1px solid transparent;text-align:center}
.dc-side .bt-dp-day.off{opacity:.25;cursor:not-allowed}.dc-side .bt-dp-day.was{border:1px dashed #ff8f7a}.dc-side .bt-dp-day.other-date{border:1px solid #3FCB7E}.dc-side .bt-dp-day.hol{color:#ffd479}
.dc-warn{color:#ffd479;font-size:11.5px;margin-top:8px}
.dc-mails{overflow:auto;padding-right:6px}
.dc-mail{background:rgba(15,31,51,.92);border:1.5px solid rgba(232,181,76,.4);border-radius:14px;padding:14px 18px;margin-bottom:12px;box-shadow:0 18px 40px rgba(4,12,26,.45)}.dc-mail.sent{border-color:#3FCB7E}
.dc-mail-head{display:flex;align-items:center;gap:10px;margin-bottom:8px}.dc-mail-head h3{margin:0;font:700 15px 'Space Grotesk',sans-serif;flex:1}.dc-mail-head em{font-style:normal;font:600 11px 'IBM Plex Mono',monospace;color:#E8B54C}
.dc-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.dc-mail .email-modal-field{margin-bottom:8px}.dc-mail .email-modal-field textarea{min-height:0;line-height:1.45;overflow:hidden;resize:none}
.dc-foot{display:flex;justify-content:flex-end;align-items:center;gap:10px}.dc-foot span{font-size:12px;color:#8fa3c8}
.oc[data-order] .oc-tk .oc-box:not(.act){cursor:pointer}
#orderDetailOverlay .pr-moment{cursor:pointer}
@media (max-width:820px){.dc-ov{overflow:auto}.dc-bar{grid-template-columns:1fr}.dc-do{justify-self:center}.dc-body{grid-template-columns:1fr;flex:none}.dc-mails{overflow:visible}.dc-two{grid-template-columns:1fr}}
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
    const blocked = /andes|mbg/i.test(String(o.customer_name || ''));
    const person = everyone && everyone.phones.length ? everyone.phones[0] : { name: o.customer_contact_name, phone: o.customer_whatsapp || o.customer_phone };
    return { sent, customer, agency, person,
      emails: blocked ? [] : (everyone && everyone.emails.length ? list(everyone.emails.map((e) => (typeof e === 'string' ? e : e.email)).join(',')) : list(o.customer_email, o.customer_email_cc)),
      phone: blocked ? '' : person.phone || '' };
  }

  let open_ = false;
  async function open(orderNumber) {
    if (open_) return;
    const o = findStatusOrder(orderNumber);
    if (!o || o.cancelled_at || o.load_status === 'delivered') return;
    open_ = true;
    if (typeof btDpEnsureStyles === 'function') btDpEnsureStyles();
    if (!document.getElementById('dcCss')) { const s = document.createElement('style'); s.id = 'dcCss'; s.textContent = CSS; document.head.appendChild(s); }
    const ov = document.createElement('div'); ov.className = 'dc-ov'; ov.innerHTML = '<div class="dc-top"><div class="dc-title">Change<span>dates</span></div></div>';
    document.body.appendChild(ov);
    const close = () => { ov.remove(); open_ = false; };
    let info;
    try { info = await context(o); } catch (e) { close(); await btAlert('Could not open the dates: ' + e.message); return; }

    const was = { ship: ocPickupDay(o), delivery: ocDeliveryDay(o) };
    let saved = Object.assign({}, was), ship = was.ship || today(), delivery = was.delivery || arrive(ship), active = 'ship', view = ship.slice(0, 7);
    const sentKeys = new Set();
    const changed = () => ship !== saved.ship || delivery !== saved.delivery;
    ov.innerHTML = `<div class="dc-top"><div class="dc-title">Change<span>dates</span></div><button type="button" class="bt-x" aria-label="Close">${typeof BT_X_SVG === 'string' ? BT_X_SVG : '✕'}</button></div>
      <div class="dc-bar"><div class="dc-id"><span>ORDER</span><b>${esc(o.order_number)}</b><i>${esc(o.customer_name)} · ${esc(o.product_spec || o.product_name || '')} · ${esc(o.plant_name)}</i></div><div class="dc-moments"></div><div class="dc-do"><button type="button" class="btn" data-save>Save new dates</button></div></div>
      <div class="dc-body"><div class="dc-side"></div><div class="dc-mails"></div></div>`;
    ov.querySelector('.bt-x').onclick = close;

    function moments() {
      ov.querySelector('.dc-moments').innerHTML = ['ship', 'delivery'].map((k) => {
        const v = k === 'ship' ? ship : delivery, moved = was[k] && was[k] !== v;
        return `<button type="button" class="dc-m${active === k ? ' on' : ''}" data-m="${k}"><div class="oc-box ${moved ? 'green' : 'amber'}"><div class="d">${day(v).getDate()} ${day(v).toLocaleDateString('en-US', { month: 'short' })}</div><div class="m">${day(v).toLocaleDateString('en-US', { weekday: 'short' })}</div></div><div class="n">${k === 'ship' ? (typeof ocPlantDelivers === 'function' && ocPlantDelivers(o) ? 'Ship' : 'PU') : 'Delivery'}</div><s>${moved ? short(was[k]) : ''}</s></button>`;
      }).join('');
      ov.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { active = b.dataset.m; view = (active === 'ship' ? ship : delivery).slice(0, 7); moments(); calendar(); }; });
      ov.querySelector('[data-save]').disabled = !changed();
    }

    function calendar() {
      const cur = active === 'ship' ? ship : delivery, other = active === 'ship' ? delivery : ship;
      const first = view + '-01', start = monday(first);
      let cells = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d) => `<div class="bt-dp-dow">${d}</div>`).join('');
      for (let i = 0; i < 42; i++) {
        const d = addDays(start, i), off = weekend(d) || (active === 'delivery' && d < ship);
        const hol = typeof BTHolidays !== 'undefined' && !weekend(d) && BTHolidays.btHolidayWarnings([{ step: active, ymd: d, who: active === 'ship' ? ['US'] : ['US', 'MX'] }], d)[0];
        cells += `<div class="bt-dp-day${d.slice(0, 7) !== view ? ' bt-dp-other' : ''}${off ? ' off' : ''}${d === cur ? ' bt-dp-selected' : d === other ? ' other-date' : d === was[active] ? ' was' : ''}${hol ? ' hol' : ''}"${off ? '' : ` data-d="${d}"`}${hol ? ` title="${esc(hol.name)}"` : ''}>${day(d).getDate()}</div>`;
      }
      const warn = typeof BTHolidays !== 'undefined' ? BTHolidays.btHolidayWarnings([{ step: 'Ship', ymd: ship, who: ['US'] }, { step: 'Delivery', ymd: delivery, who: ['US', 'MX'] }], today()) : [];
      const side = ov.querySelector('.dc-side');
      side.innerHTML = `<div class="bt-dp-panel"><div class="bt-dp-head"><div class="bt-dp-month">${day(first).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</div><div class="bt-dp-nav"><button type="button" data-go="-1">‹</button><button type="button" data-go="1">›</button></div></div><div class="bt-dp-grid">${cells}</div></div><div class="dc-warn">${esc(warn.map((w) => w.text).join(' · '))}</div>`;
      side.querySelectorAll('[data-go]').forEach((b) => { b.onclick = () => { const m = day(view + '-01'); m.setMonth(m.getMonth() + +b.dataset.go); view = ymd(m).slice(0, 7); calendar(); }; });
      side.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => {
        if (active === 'ship') { ship = b.dataset.d; delivery = arrive(ship); active = 'delivery'; view = delivery.slice(0, 7); } else delivery = b.dataset.d;
        sentKeys.clear(); moments(); calendar(); mails(); }; });
    }

    function parties() {
      const customer = info.customer, carrierHere = !(typeof ocPlantDelivers === 'function' && ocPlantDelivers(o));
      return messages({ num: btNum(o.order_number), ship, delivery, product: o.product_spec || o.product_name || '', productEs: o.product_spec_es || o.product_name_es || '', quantity: info.sent.weight || 0,
        consigneeName: (customer && customer.trade_name) || o.customer_name,
        customer: { first: String((info.person && info.person.name) || o.customer_contact_name || o.customer_name || '').trim().split(/\s+/)[0], emails: info.emails, phone: info.phone },
        customs: info.agency ? { name: info.agency.name, city: info.agency.city, to: list(info.agency.email, info.agency.email_cc) } : null,
        carrier: carrierHere && o.carrier_email ? { name: o.carrier_name, to: list(o.carrier_email) } : null,
        blocks: { exporter: BTCustomsBlock.exporterText(), consignee: customer ? BTCustomsBlock.consigneeText(customer, o) : '', customs: BTCustomsBlock.customsBlockText(info.agency) } });
    }

    const fit = (t) => { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 4) + 'px'; };
    function states() {
      ov.querySelectorAll('.dc-mail').forEach((card) => {
        const done = sentKeys.has(card.dataset.k), wait = changed();
        card.classList.toggle('sent', done);
        card.querySelector('.dc-foot span').textContent = wait ? 'Save the new dates first' : done ? '✓ Sent' : '';
        const b = card.querySelector('[data-send]'); b.disabled = wait; b.textContent = done ? 'Send again' : 'Review & send';
      });
    }
    function mails() {
      const box = ov.querySelector('.dc-mails'), all = parties();
      const field = (label, k, v) => `<div class="email-modal-field"><label>${label}</label><input type="text" data-f="${k}" value="${esc(v)}"></div>`;
      box.innerHTML = all.map((m) => `<div class="dc-mail" data-k="${m.key}"><div class="dc-mail-head"><span class="rq-wa-logo rq-em-logo">${typeof BT_MAIL_SVG === 'string' ? BT_MAIL_SVG : ''}</span><h3>${esc(m.title)}</h3><em>From: ${m.alias}@buentradegroup.com</em></div>
        <div class="dc-two">${field('To', 'to', m.to.join(', '))}${field('CC', 'cc', (m.cc || []).join(', '))}</div>${field('Subject', 'subject', m.subject)}
        <div class="email-modal-field"><label>Message</label><textarea data-f="text">${esc(m.text)}</textarea></div>
        ${m.wa ? `<div class="email-modal-field"><label>WhatsApp · ${esc(m.wa.phone)}</label><textarea data-f="wa">${esc(m.wa.message)}</textarea></div>` : ''}
        <div class="dc-foot"><span></span><button type="button" class="btn" data-send>Review &amp; send</button></div></div>`).join('');
      box.querySelectorAll('textarea').forEach((t) => { fit(t); t.oninput = () => fit(t); });
      all.forEach((m) => {
        const card = box.querySelector(`[data-k="${m.key}"]`), v = (k) => { const el = card.querySelector(`[data-f="${k}"]`); return el ? el.value : ''; };
        card.querySelector('[data-send]').onclick = async () => {
          const to = list(v('to')), cc = list(v('cc')), wa = m.wa ? { phone: m.wa.phone, message: v('wa') } : null;
          try {
            if (to.length) await sendEmailApi(m.alias, to, v('subject'), v('text'), [], wa, cc.length ? cc : undefined);
            else if (wa) await bcConfirmWaSend(wa.phone, wa.message, null, { label: m.title });
            sentKeys.add(m.key); states();
          } catch (e) { if (!e.cancelled) await btAlert('Not sent: ' + e.message); }
        };
      });
      states();
    }

    ov.querySelector('[data-save]').onclick = async (ev) => {
      const b = ev.currentTarget; b.disabled = true; b.textContent = 'Saving…';
      try {
        await callApi('shipments-set-dates', { actor: currentActor(), order_number: o.order_number, ship_date: ship, delivery_date: delivery });
        saved = { ship, delivery };
        o.moved_ship_date = ship; o.moved_delivery_date = delivery;
        showToast('Dates saved', short(ship) + ' → ' + short(delivery));
        moments(); states();
        await loadStatusOrders();
      } catch (e) { b.disabled = false; await btAlert('Could not save the dates: ' + e.message); }
      b.textContent = 'Save new dates';
    };
    moments(); calendar(); mails();
  }
  api.open = open;
  const hint = document.createElement('style'); hint.textContent = '#orderDetailOverlay .pr-moment,.oc[data-order] .oc-tk .oc-box:not(.act),.oc[data-order] .end.p,#orderDetailOverlay .prd-date.prd-change .oc-box,#orderDetailOverlay .pr-moment.prd-change .oc-box{cursor:pointer}'; document.head.appendChild(hint);

  // inside the order (the Workflow) the two day boxes at the top open it too (owner 2026-12-18: "no dice delivery" — he was inside the order)
  document.addEventListener('click', (ev) => {
    const moment = ev.target.closest && ev.target.closest('#orderDetailOverlay .pr-moment');
    if (!moment || !/^((Ship|Delivery)|PU)$/.test(String((moment.querySelector('.n') || {}).textContent || '').trim())) return;
    const number = (document.querySelector('#orderDetailOverlay .oj-orderid b') || {}).textContent;
    if (!number) return;
    ev.stopPropagation(); ev.preventDefault();
    open(number.trim());
  }, true);

  // the date of the PICKUP card in the flow opens it (owner 2026-12-18: "ir a la card del pickup que tenia una fecha darle click y que de la opcion de cambiar la fecha, notificar a involucrados").
  // On a phone a closed step opens first, as every step does.
  document.addEventListener('click', (ev) => {
    const box = ev.target.closest && ev.target.closest('#orderDetailOverlay .prd-date.prd-change .oc-box');
    if (!box || (box.closest('.bt-acc') && !box.closest('.oj-step.bt-open'))) return;
    const number = (document.querySelector('#orderDetailOverlay .oj-orderid b') || {}).textContent;
    if (!number) return;
    ev.stopPropagation(); ev.preventDefault();
    open(number.trim());
  }, true);

  // outside, on the card, a date box (or the PICK-UP box of the city) only ENTERS the order: the dates are changed inside, where the day it had is in sight
  // (owner 2026-12-18: "pusiste el cambio afuera sin entrar a la orden debe ser dentro"); the box that is the next step keeps doing its step
  document.addEventListener('click', (ev) => {
    const box = ev.target.closest && ev.target.closest('.oc[data-order] .oc-tk .oc-box, .oc[data-order] .end.p');
    if (!box || box.classList.contains('act')) return;
    ev.stopPropagation(); ev.preventDefault();
    openOrderDetail(box.closest('.oc[data-order]').dataset.order);
  }, true);
})(typeof window !== 'undefined' ? window : globalThis);
