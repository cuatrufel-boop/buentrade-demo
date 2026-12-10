// The customs agency's data as it goes in the order e-mails (owner 2026-11-04: "los correos de POs nuevas a plantas deben mandar, además de todo lo que ya
// llevan, los datos de la aduana: teléfono, dirección, etc… cuando la carga es entregada por la planta. Cuando la entregamos nosotros esta info debe ir al
// fletero"). ONE block, used by both pages (orders.html and offers.html):
//   - the PO e-mail to the PLANT, when the plant delivers (DAP: the PO has an agency, composed by orders-compose-po);
//   - the FO e-mail to the CARRIER, on the US leg we book (the agency is where the carrier delivers, composed by orders-compose-fo).
// It prints only what is on file for the agency (name, street address, contact, phone, WhatsApp, e-mail); nothing is invented and a missing field is left out.
(function (root) {
  const clean = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').replace(/[\s,;]+$/, '').trim();

  // The street address on one line: the city and the country are added only when the address does not already carry them.
  function addressLine(a) {
    const address = clean(a.address);
    const city = clean(a.city);
    const country = clean(a.country_name) || clean(a.country);
    const parts = [address];
    if (city && !address.toLowerCase().includes(city.toLowerCase())) parts.push(city);
    if (country && !address.toLowerCase().includes(country.toLowerCase())) parts.push(country);
    return parts.filter(Boolean).join(', ');
  }

  function blockLines(a) {
    if (!a || !clean(a.name)) return [];
    const lines = ['DELIVER TO — CUSTOMS AGENCY:', clean(a.name)];
    const add = (label, v) => { const t = clean(v); if (t) lines.push(`${label}: ${t}`); };
    add('Address', addressLine(a));
    add('Contact', a.contact_name);
    add('Phone', a.phone);
    add('WhatsApp', a.whatsapp);
    add('Email', a.email);
    return lines;
  }

  // The e-mail text: empty when there is no agency (nothing is added to the body then).
  const customsBlockText = (a) => blockLines(a).join('\n');

  // The agency of a composed Freight Order. The server sends the whole record (`customs_agency`); an older answer without it still gives the delivery block
  // (name, street address, city) and the agency's phone, which is read here so the carrier gets the phone either way. Only the US leg has an agency.
  function agencyOfFO(composed) {
    if (!composed || !composed.is_us_leg) return null;
    if (composed.customs_agency) return composed.customs_agency;
    if (!composed.customs_broker) return null;
    const lines = Array.isArray(composed.delivery_lines) ? composed.delivery_lines : [];
    return { name: composed.customs_broker, address: lines.slice(1).join(', '), phone: composed.delivery_phone || '' };
  }

  // What the e-mail body gets after its approved text: a blank line and the block, or nothing.
  const appendCustoms = (body, a) => { const t = customsBlockText(a); return t ? `${body}\n\n${t}` : body; };

  // PO DELIVERED AT THE BORDER BY THE PLANT (owner 2026-12-08: "cuando la carga es entregada en frontera por la planta también debe informar a la planta consignee etc con la misma info que mandamos a aduana… pidiendo proforma y release number").
  // Exporter and Consignee are written exactly as the customs e-mail writes them (customsEmailMarked): fixed BuenTrade data, the customer's record, nothing invented.
  const EXPORTER = 'Exporter:\nBuenTrade LLC\nEIN (Tax ID): 30-1499465\nDUNS: 14-732-2738\n1525 N Park Dr, Suite 104, Weston, FL 33326\nPhone: +1 754 248 1016\nEmail: purchasing@buentradegroup.com'; // the Exporter's e-mail is purchasing@ in every e-mail that carries the block (owner 2026-12-10); ONE definition, the customs e-mails read it from here
  function consigneeText(customer, shipment) {
    const c = customer || {};
    const place = [c.city, c.state, c.country].map((x) => String(x || '').trim()).filter(Boolean).join(', ');
    return [String(c.legal_name || c.trade_name || (shipment && shipment.customer_name) || '').trim(), String(c.address || '').trim(), place, c.phone ? 'Phone: ' + String(c.phone).trim() : ''].filter(Boolean).join('\n');
  }
  const PO_ASKS = 'Kindly confirm receipt and share the order confirmation, the proforma invoice and the release number once available.'; // the same line for every PO (owner 2026-12-10): the release number is always asked
  const PO_ASKS_DELIVERED = 'Kindly confirm receipt and share the order confirmation, the proforma invoice and the release number once available.';
  // Exporter and Consignee go above DELIVER TO (the order of the e-mail he typed to Seaboard on 11-05); the closing line also asks for the release number.
  const poDelivered = (body, customer, shipment) => body
    .replace('DELIVER TO — CUSTOMS AGENCY:', () => `${EXPORTER}\n\nConsignee:\n${consigneeText(customer, shipment)}\n\nDELIVER TO — CUSTOMS AGENCY:`)
    .replace(PO_ASKS, () => PO_ASKS_DELIVERED);

  const api = { addressLine, blockLines, customsBlockText, agencyOfFO, appendCustoms, consigneeText, poDelivered, exporterText: () => EXPORTER };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BTCustomsBlock = api;
})(typeof window !== 'undefined' ? window : globalThis);
