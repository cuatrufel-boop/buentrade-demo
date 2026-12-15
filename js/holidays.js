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
      (d.who || ['US']).forEach((c) => {
        const name = (c === 'MX' ? MX : US)[d.ymd];
        if (name) out.push({ step: d.step, ymd: d.ymd, country: c === 'MX' ? 'Mexico' : 'US', name, text: `${short(d.ymd)} · ${name} (${c === 'MX' ? 'Mexico' : 'US'}) · ${d.step}` });
      });
    });
    return out.sort((a, b) => (a.ymd < b.ymd ? -1 : a.ymd > b.ymd ? 1 : 0));
  }

  const api = { US, MX, btHolidayWarnings };
  root.BTHolidays = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
