// ONE ORDER BY TIME FOR EVERY LIST OF LOADS, IN EVERY MODULE (owner 2026-12-21: "siempre debe aparecer en orden de fecha" · "en todo el OS" · "en todos los módulos ordenado por tiempo" · "no quiero más parches").
// The soonest day first, rows with no day after the dated ones, finished rows last. A new list of loads uses btByTime, never its own sort.
(function (root) {
  const ymd = (v) => {
    if (v instanceof Date || typeof v === 'number') { const d = new Date(v); return isNaN(d) ? '' : d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
    const s = String(v || '').slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
  };
  const by = (p, q) => (p && q ? (p < q ? -1 : p > q ? 1 : 0) : p ? -1 : q ? 1 : 0);
  // day(x) = the day the row shows; finished(x) = goes last; then(x) = a second day when two share the first
  function btByTime(list, day, finished, then) {
    return (list || []).map((x, i) => ({ x, i, d: ymd(day(x)), f: finished && finished(x) ? 1 : 0, t: then ? ymd(then(x)) : '' }))
      .sort((a, b) => a.f - b.f || by(a.d, b.d) || by(a.t, b.t) || a.i - b.i).map((o) => o.x);
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { btByTime }; else root.btByTime = btByTime;
})(typeof window !== 'undefined' ? window : globalThis);
