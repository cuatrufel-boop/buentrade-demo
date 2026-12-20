// THE PLANT ASKS AGAIN FOR EXPORTER, CONSIGNEE AND CUSTOMS — ONE BUTTON FOR THE WHOLE BOS (owner 2026-12-19: "en todas debe estar ahi para cuando la planta pida
// reconfirmacion de importador exportador y aduana… es todo el BOS"). The button, its check and its e-mail live only here; Orders and Pay & Receive call this file.
(function (root) {
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const emailsOf = (plant) => [...new Set([plant && plant.email, ...String((plant && plant.email_cc) || '').split(',')].map((e) => String(e || '').trim()).filter(Boolean))];

  function button(orderNumber, sendLog) {
    const at = (sendLog || []).filter((g) => g.step === 'plant_data' && g.channel === 'email').map((g) => g.sent_at).sort().pop();
    const tip = 'Exporter, Consignee & Customs\n' + (at ? 'Sent ' + new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'short' }) : 'Not sent');
    return `<button type="button" class="btn secondary eye-tip bt-plant-data${at ? ' ord-sent' : ''}" style="padding:6px 10px;" data-tip="${esc(tip)}" aria-label="E-mail Exporter, Consignee and Customs to the plant" onclick="event.stopPropagation();BTPlantData.send('${orderNumber}')">${ICON}${at ? '<i class="ord-badge"></i>' : ''}</button>`;
  }

  // APPROVED BY THE OWNER 2026-12-19 ("Aprobado"): word for word; only the order's own data changes.
  function message(f) {
    const n = String(f.orderNumber).replace(/^BT-/, '');
    const first = String((f.plant && f.plant.contact_name) || '').trim().split(/\s+/)[0] || 'Team';
    return {
      subject: `PO-BT-${n} | Exporter, Consignee & Customs – ${(f.plant && f.plant.name) || ''}`,
      text: [`Dear ${first},`, `As requested, please find below the Exporter, Consignee and customs agency information for order PO-BT-${n} (${f.product}).`, root.BTCustomsBlock.exporterText(),
        `Consignee:\n${root.BTCustomsBlock.consigneeText(f.customer, f.shipment)}`, root.BTCustomsBlock.customsBlockText(f.agency), 'Kindly confirm receipt.', 'Best regards,'].join('\n\n'),
    };
  }

  // the order's plant, customer and customs agency, as every e-mail to the plant needs them; null (and he is told) when one is missing
  async function load(orderNumber) {
    // Orders has its own composer (it asks for a missing pick-up place or agency); the other screens ask the server directly
    const compose = (fn) => (typeof bcComposeDocument === 'function' ? bcComposeDocument(fn, orderNumber) : callApi(fn, { order_number: orderNumber }));
    let plant, shipment, customer, agency;
    try {
      const po = await compose('orders-compose-po');
      plant = po.plant;
      shipment = ((await callApi('shipments-search', { order_number: orderNumber, limit: 1 })).results || [])[0];
      customer = shipment && shipment.customer_id ? ((await callApi('customers-search', { ids: [shipment.customer_id] })).results || [])[0] : null;
      // the plant delivers: the agency comes with the PO; we pick up: it comes with this order's Freight Order
      agency = po.document.customs_agency || ((await compose('orders-compose-fo')).documents || []).map((d) => root.BTCustomsBlock.agencyOfFO(d.document)).find(Boolean);
    } catch (e) { await btAlert('Not sent: ' + e.message); return null; }
    if (!customer) { await btAlert('The Consignee could not be loaded, so nothing was sent.'); return null; }
    if (!root.BTCustomsBlock.customsBlockText(agency)) { await btAlert('This order has no customs agency on file, so nothing was sent.'); return null; }
    return { plant, shipment, customer, agency };
  }
  const blocksOf = (f) => [root.BTCustomsBlock.exporterText(), `Consignee:\n${root.BTCustomsBlock.consigneeText(f.customer, f.shipment)}`, root.BTCustomsBlock.customsBlockText(f.agency)];

  async function send(orderNumber) {
    const got = await load(orderNumber);
    if (!got) return;
    const { plant, shipment, customer, agency } = got;
    const emails = emailsOf(plant);
    if (!emails.length) { await btAlert('This plant has no email on file.'); return; }
    const m = message({ orderNumber, plant, shipment, customer, agency, product: shipment.product_spec || shipment.product_name || '' });
    try {
      await bcSendEmailApi({ fromAlias: 'purchasing', to: emails, cc: [], subject: m.subject, text: m.text, attachments: [], waInfo: null, fromDisplay: 'Purchasing BuenTrade <purchasing@buentradegroup.com>' });
    } catch (e) { if (!e.cancelled) await btAlert('Not sent: ' + e.message); return; }
    showToast('Sent to the plant', emails.join(', '));
    try { await callApi('shipments-mark-doc-sent', { actor: currentActor(), order_number: orderNumber, doc_type: 'send_log', step: 'plant_data', sends: bcTakeSends(orderNumber) }); }
    catch (e) { console.warn('plant data send not logged (the e-mail itself went out):', e.message); }
    if (typeof loadStatusOrders === 'function') await loadStatusOrders();
    else if (typeof loadCollections === 'function') await loadCollections();
  }

  // a screen without the eyes of the order (Pay & Receive) carries it beside the order number of the load's top card, or above the load when that card is not there
  function place(box, orderNumber, sendLog) {
    const at = box && (box.querySelector('.pra-order') || box.querySelector('.pr-flowtop'));
    if (!at) return;
    const old = at.querySelector('.bt-plant-data');
    if (old) old.parentNode.remove();
    at.insertAdjacentHTML('beforeend', `<div class="bt-plant-data-row" style="display:flex;justify-content:center;margin-top:6px;">${button(orderNumber, sendLog)}</div>`);
  }

  const api = { button, message, send, place, emailsOf, load, blocksOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BTPlantData = api;
})(typeof window !== 'undefined' ? window : globalThis);
