// THE T-MEC CERTIFICATE (owner 2026-12-21: "docs para enviar a aduana siempre adjuntar tmec … ese lo hacemos nosotros, es una sola vez … sino esta lo hacemos nuevo").
// One per customer for a year: the one already kept goes as it is; when the customer has none, it is made here with his certificate's own wording and kept.
(function (root) {
  const PRODUCTS = [
    ['RECORTE DE PECHUGA DE POLLO CONGELADA (FILETE)', '020714'], ['PECHUGA/TROZOS DE POLLO CONGELADOS NO COC', '160232'], ['POLLOS ENTEROS CONGELADOS', '020712'],
    ['PIERNA Y MUSLO DE POLLO CONGELADO', '020714'], ['PIERNA Y MUSLO DE POLLO REFRIGERADO', '020713'], ['PECHUGA DE POLLO FRESCA', '020713'], ['PECHUGA DE POLLO CONGELADA', '020714'],
    ['PECHUGA DE POLLO CONGELADA SIN HUESO', '020714'], ['ALAS DE POLLO CONGELADAS', '020714'], ['CARNE DE PORCINO CONGELADA DESHUESADA', '020329'], ['DESPOJOS Y VICERAS DE PROCINO CONGELADOS', '020649'],
    ['TRIPAS Y ESTOMAGS DE PORCINO', '050400'], ['CARNE DE PROCINO REFRIGERADA', '020319'], ['GRASA DE PORCINO', '020910'], ['PIEL DE PORCINO CONGELADA', '020649'], ['PIEL DE PORCINO FRESCA', '020630'],
    ['CARNE DE BOVINO SIN DESHUESAR CONGELADA', '020220'], ['TROMPAS DE PROCINO CONGELADO', '020649'], ['CARNE DE BOVINO DESHUESADA CONGELADA', '020230'], ['Papas Cortadas Cpngeladas', '20041001'],
    ['VICERAS DE BOVINO CONGELADA', '050400'],
  ];
  const DECLARATION = 'CERTIFICO QUE LAS MERCANCIAS DESCRITAS EN ESTE DOCUMENTO CALIFICAN COMO ORIGINARIAS Y QUE LA INFORMACION CONTENIDA EN ESTE DOCUMENTO ES VERDADERA Y EXACTA. ASUMO LA RESPONSABILIDAD DE COMPROBAR LO AQUI DECLARADO Y ME COMPROMETO A CONSERVAR Y PRESENTAR EN CASO DE SER REQUIRIDO O A PONER A DISPOCISION DURANTE UNA VISITA DE VERIFICACION LA DOCUMENTACION NECESARIA QUE SOPORTE ESTA CERTIFICACION.';
  const us = (day) => day.slice(5, 7) + '/' + day.slice(8, 10) + '/' + day.slice(0, 4);
  const clean = (v) => String(v || '').trim();

  // one year from the day it is signed
  function period(now) {
    const from = (now || new Date()).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
    const end = new Date(from + 'T12:00:00Z'); end.setUTCFullYear(end.getUTCFullYear() + 1); end.setUTCDate(end.getUTCDate() - 1);
    return { from, to: end.toISOString().slice(0, 10) };
  }

  // the importer, only from the customer's record: a field he does not have stays blank
  function importer(c) {
    const place = [c.city, c.state, c.country].map(clean).filter(Boolean).join(', ');
    return {
      name: clean(c.legal_name) || clean(c.trade_name),
      address: [clean(c.address), place, clean(c.postal_code) ? 'CP ' + clean(c.postal_code) : ''].filter(Boolean).join(', '),
      phone: clean(c.phone), email: [clean(c.contact_name), clean(c.email)].filter(Boolean).join(' '),
    };
  }

  function render(customer, p, signature) {
    const doc = new root.jspdf.jsPDF({ unit: 'pt', format: 'letter' });
    const L = 36, W = 540, R = L + W;
    let y = 42;
    const font = (size, bold) => { doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); };
    const text = (s, x, at, bold, opts) => { font(8, bold); doc.text(String(s), x, at, opts); };
    const rule = (at) => doc.line(L, at, R, at);
    font(11, true); doc.text('USMC/CUSMA/T-MEC-1600', L + W / 2, y, { align: 'center' }); doc.text('CERTIFICACION DE ORIGEN', L + W / 2, y + 15, { align: 'center' });
    const top = y = 74;
    doc.setLineWidth(1);
    text('1. CERTIFICACION DE ORIGEN', L + W / 2, y + 11, true, { align: 'center' }); y += 16; rule(y);
    text('IMPORTADOR', L + 5, y + 11, true); text('EXPORTADOR', L + 155, y + 11, true); text('PRODUCTOR', L + 305, y + 11, true); y += 16; rule(y);
    const mid = L + 290, x2 = mid + 5;
    const pair = (label, value, x, at) => { text(label, x, at); text(value, x + 55, at); };
    text('2. CERTIFICADOR', L + 5, y + 11, true); text('3. EXPORTADOR', x2, y + 11, true);
    pair('NOMBRE:', 'Felipe Cuartas', L + 5, y + 23); pair('CARGO:', 'Manager', L + 5, y + 34);
    ['1525 N PARK DR, SUITE 104', 'WESTON FL 33326, USA'].forEach((s, i) => { text(s, L + 5, y + 45 + i * 11); text(s, x2, y + 45 + i * 11); });
    pair('TEL:', '+1 754 248 1016', L + 5, y + 67); pair('EMAIL:', 'purchasing@buentradegroup.com', L + 5, y + 78);
    text('BUENTRADE LLC', x2, y + 23); pair('TAX ID:', '30-1499465', x2, y + 67); pair('TEL:', '+1 754 248 1016', x2, y + 78); pair('EMAIL:', 'purchasing@buentradegroup.com', x2, y + 89);
    doc.line(mid, y, mid, y + 95); y += 95; rule(y);
    const who = importer(customer);
    const boxTop = y;
    text('4. PRODUCTOR', L + 5, y + 11, true); text('DISPONIBLE A SOLICITUD DE LAS AUTORIDADES IMPORTADORAS', L + 145, y + 40, false, { align: 'center' });
    text('5. IMPORTADORA', x2, y + 11, true);
    let at = y + 23;
    font(8, false);
    [who.name, who.address].filter(Boolean).forEach((s) => doc.splitTextToSize(s, R - x2 - 5).forEach((line) => { text(line, x2, at); at += 11; }));
    pair('RFC:', clean(customer.tax_id), x2, at); pair('TEL:', who.phone, x2, at + 11); pair('CORREO:', who.email, x2, at + 22);
    y = Math.max(at + 28, boxTop + 70); doc.line(mid, boxTop, mid, y); rule(y);
    text('6. DESCRIPCION DE MERCANCIAS Y CLASIFICACION ARANCELARIA', L + 5, y + 11, true); y += 16; rule(y);
    const cols = [L, L + 300, L + 366, L + 418, L + 480, R], head = y;
    const centre = (i) => (cols[i] + cols[i + 1]) / 2;
    text('(A) DESCRIPCION', L + 5, y + 16, true); text('HC CLASS', centre(1), y + 16, true, { align: 'center' });
    ['PAIS', 'ORIGEN'].forEach((s, i) => text(s, centre(2), y + 11 + i * 10, true, { align: 'center' }));
    text('(B) FACTURA', centre(3), y + 16, true, { align: 'center' });
    ['7. CRITERIO', 'DE ORIGEN'].forEach((s, i) => text(s, centre(4), y + 11 + i * 10, true, { align: 'center' }));
    y += 26; rule(y);
    PRODUCTS.forEach(([name, code]) => {
      y += 12.4;
      text(name, L + 5, y - 3);
      [code, 'USA', 'VARIAS', 'A'].forEach((v, i) => text(v, centre(i + 1), y - 3, false, { align: 'center' }));
    });
    y += 3; cols.slice(1, 5).forEach((x) => doc.line(x, head, x, y)); rule(y);
    text('8.', L + 5, y + 11, true); text('PERIODO GLOBAL', L + 25, y + 11, true); text('DE', L + 175, y + 11, true);
    text(us(p.from), L + 215, y + 11, true); text('A', L + 305, y + 11, true); text(us(p.to), L + 335, y + 11, true); y += 16; rule(y);
    font(7, false);
    const lines = doc.splitTextToSize(DECLARATION, W - 20);
    lines.forEach((line, i) => doc.text(line, L + W / 2, y + 10 + i * 9, { align: 'center' })); y += lines.length * 9 + 8; rule(y);
    text('9. FIRMA AUTORIZADA', L + 5, y + 14, true); text('FECHA:', L + 5, y + 27, true); text(us(p.from), L + 75, y + 27, true);
    if (signature) doc.addImage(signature, 'PNG', L + 150, y + 3, 74, 40);
    y += 48;
    doc.rect(L, top, W, y - top);
    return doc;
  }

  // the file to attach for this customer: the one kept, or a new one (kept from then on)
  async function attachment(customer, actor) {
    const filename = 'TMEC ' + (clean(customer.trade_name) || clean(customer.legal_name)) + '.pdf';
    const kept = await root.callApi('customer-tmec', { action: 'get', customer_id: customer.id });
    if (kept.found) return { filename, content: kept.file_base64 };
    if (!kept.signature_base64) throw new Error('the certifier signature is not on file');
    const p = period();
    const content = render(customer, p, 'data:image/png;base64,' + kept.signature_base64).output('datauristring').split(',')[1];
    await root.callApi('customer-tmec', { action: 'save', actor, customer_id: customer.id, from: p.from, to: p.to, file_base64: content });
    return { filename, content };
  }

  const api = { PRODUCTS, period, importer, render, attachment };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BTTmec = api;
})(typeof window !== 'undefined' ? window : globalThis);
