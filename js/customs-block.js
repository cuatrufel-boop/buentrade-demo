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

  // ONE LOAD, ONE AGENCY (owner 2026-12-18: "no puedes mandar cosas de una carga a una aduana incorrecta" · "1005 es una cosa y 1001 es otra cosa"). Live, BT-2026-1005: RG got our Purchase Order of 1001 and Seaboard's
  // A/R credit report. Customs gets the load's own shipping papers only; a file is judged by its name and, when it can be read, by its own words. A scan or a photo has no words and goes.
  async function pdfText(bytes) {
    if (!(bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) || bytes.length > 3000000) return '';
    const raw = Array.from(bytes, (c) => String.fromCharCode(c)).join('');
    const words = [];
    const re = /stream\r?\n/g;
    for (let m; (m = re.exec(raw)); ) {
      const from = m.index + m[0].length, to = raw.indexOf('endstream', from);
      if (to < 0) break;
      let end = to;
      while (end > from && (bytes[end - 1] === 10 || bytes[end - 1] === 13)) end--;
      let text = raw.slice(from, end);
      try { text = await new Response(new Blob([bytes.slice(from, end)]).stream().pipeThrough(new DecompressionStream('deflate'))).text(); } catch (e) { /* not compressed */ }
      for (const w of text.matchAll(/\(((?:\\.|[^\\()])*)\)/g)) words.push(w[1]);
      re.lastIndex = to;
    }
    return words.join(' ').replace(/\s+/g, ' ');
  }
  const SHIPPING_PAPER = /\b(bol|bill of lading|packing (list|slip)|slaughter|usda|certificate|certificado|weight ticket|label)s?\b/i;
  const citedOrders = (s) => [...new Set([...String(s || '').matchAll(/BT[-_ ]{0,3}(\d{4})[-_ ]{1,3}(\d{3,6})/gi)].map((m) => `BT-${m[1]}-${m[2]}`))];
  // '' = it may go to this order's customs agency; otherwise the reason it must not
  function notForCustoms(filename, text, orderNumber) {
    const name = String(filename || '').replace(/[_.]+/g, ' '), words = String(text || '');
    const mine = String(orderNumber || '').toUpperCase();
    for (const cited of [citedOrders(name), citedOrders(words)]) if (cited.length && !cited.includes(mine)) return `belongs to ${cited[0]}`;
    if (/^\s*(PO|SO|FO|INV)[- ]?BT[- ]?\d{4}[- ]?\d+/i.test(name) && !SHIPPING_PAPER.test(name)) return 'our own order paper';
    if (/\b(bank(ing)? (instructions|info\w*|details|letter)|wir(e|ing) instructions|remit(tance)? (instructions|info\w*)|w ?9|(new )?customer (packet|app(lication)?)|credit app(lication)?)\b/i.test(name)) return 'bank or customer paperwork';
    if (/accounts receivable|credit check|credit limit/i.test(words)) return 'plant accounting report';
    if (!SHIPPING_PAPER.test(name) && !/bill of lading|packing (list|slip)|certificate|slaughter|weight ticket/i.test(words)
      && /unit (cost|price)|\bPrc\b.{0,40}\bPrice\b|acknowledge?ment|purchase order|sales order|pro ?forma|amount due/i.test(words)) return 'order or price paper';
    return '';
  }

  // THE SAME RULE FOR EVERY E-MAIL OF THE BOS (owner 2026-12-18: "todos los arreglos no son parches son para todo el BOS"): an e-mail about one order never carries another order's file, whoever it goes to
  // (customs, plant, carrier, Summar, customer). netlify/functions/send-email.js asks this before anything leaves. An e-mail that names no order is not checked.
  async function otherLoadFiles(subject, text, attachments) {
    const about = citedOrders(subject).length ? citedOrders(subject) : citedOrders(text);
    const wrong = [];
    if (!about.length) return wrong;
    for (const a of attachments || []) {
      let named = citedOrders(String((a && a.filename) || '').replace(/[_.]+/g, ' '));
      if (!named.some((n) => !about.includes(n))) {
        let words = '';
        try { words = await pdfText(Uint8Array.from(atob(String((a && a.content) || '')), (c) => c.charCodeAt(0))); } catch (e) { /* unreadable: the name decides */ }
        named = citedOrders(words);
      }
      if (named.length && !named.some((n) => about.includes(n))) wrong.push({ file: a.filename, order: named[0], about: about.join(', ') });
    }
    return wrong;
  }

  const api = { otherLoadFiles, pdfText, notForCustoms, citedOrders, addressLine, blockLines, customsBlockText, agencyOfFO, appendCustoms, consigneeText, poDelivered, exporterText: () => EXPORTER };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BTCustomsBlock = api;
})(typeof window !== 'undefined' ? window : globalThis);
