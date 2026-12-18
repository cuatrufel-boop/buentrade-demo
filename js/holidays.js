// FORESEE THE HOLIDAYS (owner 2026-12-14: "solo preveer siempre para que el flujo nunca se pase"): the moment an order exists, every day of its flow that is still ahead is looked up here, and the card says so.
// NOTHING IS MOVED: the days stay the ones of js/load-timeline.js and the trader decides. US days for the plant, Summar and the banks; Mexico's for the customer and the crossing.
// The lists end on 2027-12-31: add the next year here (US: federalreserve.gov/aboutthefed/k8.htm; Mexico: art. 74 LFT and the CNBV bank days).
(function (root) {
  const US = {
    '2026-01-01': 'New Year', '2026-01-19': 'MLK Day', '2026-02-16': 'Presidents’ Day', '2026-05-25': 'Memorial Day', '2026-06-19': 'Juneteenth', '2026-09-07': 'Labor Day', '2026-10-12': 'Columbus Day', '2026-11-11': 'Veterans Day', '2026-11-26': 'Thanksgiving', '2026-12-25': 'Christmas',
    '2027-01-01': 'New Year', '2027-01-18': 'MLK Day', '2027-02-15': 'Presidents’ Day', '2027-05-31': 'Memorial Day', '2027-07-05': 'Independence Day', '2027-09-06': 'Labor Day', '2027-10-11': 'Columbus Day', '2027-11-11': 'Veterans Day', '2027-11-25': 'Thanksgiving', '2027-12-25': 'Christmas',
  };
  const MX = {
    '2026-11-02': 'Day of the Dead', '2026-11-16': 'Revolution Day', '2026-12-12': 'Bank Employee Day', '2026-12-25': 'Christmas',
    '2027-01-01': 'New Year', '2027-02-01': 'Constitution Day', '2027-03-15': 'Juárez Day', '2027-03-25': 'Holy Thursday', '2027-03-26': 'Good Friday', '2027-05-01': 'Labor Day', '2027-09-16': 'Independence Day', '2027-11-02': 'Day of the Dead', '2027-11-15': 'Revolution Day', '2027-12-25': 'Christmas',
  };
  const short = (ymd) => new Date(ymd + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });

  // days = [{ step, ymd, who: ['US'] | ['MX'] | ['US','MX'] }] -> the ones still ahead that fall on a holiday, nearest first
  function btHolidayWarnings(days, today) {
    const out = [];
    (days || []).forEach((d) => {
      if (!d || !d.ymd || d.ymd < today) return;
      // weekends are foreseen too (owner 2026-12-14: "siempre previendo festivos fines de semana"): a day that falls on a Saturday or Sunday is said, once
      const wd = new Date(d.ymd + 'T12:00:00Z').getUTCDay();
      if (wd === 0 || wd === 6) out.push({ step: d.step, ymd: d.ymd, country: '', name: 'Weekend', text: `${short(d.ymd)} · Weekend · ${d.step}` });
      (d.who || ['US']).forEach((c) => {
        const name = (c === 'MX' ? MX : US)[d.ymd];
        if (name) out.push({ step: d.step, ymd: d.ymd, country: c === 'MX' ? 'Mexico' : 'US', name, text: `${short(d.ymd)} · ${name} (${c === 'MX' ? 'Mexico' : 'US'}) · ${d.step}` });
      });
    });
    return out.sort((a, b) => (a.ymd < b.ymd ? -1 : a.ymd > b.ymd ? 1 : 0));
  }

  // WHILE HE IS CHOOSING THE DATE, BEFORE THE ORDER EXISTS (owner 2026-12-14: "Sí, también ahí"): the days that date would give the flow (counted by js/load-timeline.js), the ones on a holiday.
  // isFob: the date is the pick-up day, else the day the plant delivers at the border. financing: 'summar' | 'direct' | '' (not chosen yet). Nothing is blocked or moved.
  function btHolidayDays(date, isFob, financing, timeline) {
    const T = timeline || root.BTLoadTimeline, plantDelivers = !isFob;
    if (!T || !/^\d{4}-\d{2}-\d{2}$/.test(String(date || ''))) return [];
    const due = (key) => T.dueDay(date, plantDelivers, key);
    const days = [{ step: 'Load Status', ymd: due('loadStatus') }, { step: financing === 'summar' ? 'Wire to Summar' : 'Pay the plant', ymd: due('wire') }];
    if (financing !== 'direct') days.push({ step: financing === 'summar' ? 'Summar pays the plant' : 'Plant is paid', ymd: due('plantPaid') });
    days.push({ step: plantDelivers ? 'Plant ships' : 'Pickup', ymd: due('ship') });
    let delivery = date;
    if (isFob) { const x = new Date(date + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + 2); const w = x.getUTCDay(); if (w === 6) x.setUTCDate(x.getUTCDate() + 2); else if (w === 0) x.setUTCDate(x.getUTCDate() + 1); delivery = x.toISOString().slice(0, 10); } // the approved arrival rule
    days.push({ step: 'Delivery', ymd: delivery, who: ['US', 'MX'] });
    return days;
  }
  function btHolidayHint(inputId, isFob) {
    const doc = root.document, input = doc && doc.getElementById(inputId); if (!input) return;
    input.dataset.fob = isFob ? '1' : '';
    let box = doc.getElementById(inputId + 'Holidays');
    if (!box) { box = doc.createElement('div'); box.id = inputId + 'Holidays'; box.style.cssText = 'display:none;margin:8px 0 0;padding:8px 10px;border:1px solid rgba(255,200,118,.65);background:rgba(255,200,118,.12);border-radius:8px;color:#FFC876;font:600 12px/1.6 Inter,sans-serif;white-space:pre-line;'; input.insertAdjacentElement('afterend', box); if (inputId === 'dateConfirmInput') { box.style.color = '#7a4a00'; box.style.background = '#fff3da'; box.style.borderColor = '#e0a63a'; } } // the Offers window is light: dark ink, so it reads
    const draw = () => {
      const today = root.BTLoadTimeline ? root.BTLoadTimeline.miamiNow().ymd : '';
      const w = btHolidayWarnings(btHolidayDays(input.value, input.dataset.fob === '1', input.dataset.financing || ''), today);
      box.textContent = w.map((x) => '⚠ ' + x.text).join('\n'); box.style.display = w.length ? 'block' : 'none';
    };
    if (!input.__btHol) { input.__btHol = true; input.addEventListener('change', draw); input.addEventListener('input', draw); }
    draw();
  }

  // A SATURDAY OR SUNDAY CANNOT BE CHOSEN as the date of an order (owner 2026-12-14: "Sí, bloquear" · "domingo nunca"): the message to show, or '' when the day is fine
  function btWeekendBlock(ymd) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(ymd || ''))) return '';
    const w = new Date(ymd + 'T12:00:00Z').getUTCDay();
    return w === 0 || w === 6 ? 'That is a ' + (w === 0 ? 'Sunday' : 'Saturday') + ': pick a weekday.' : '';
  }

  const api = { US, MX, btHolidayWarnings, btHolidayDays, btHolidayHint, btWeekendBlock };
  root.BTHolidays = api;
  root.btHolidayHint = btHolidayHint;
  root.btWeekendBlock = btWeekendBlock;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
