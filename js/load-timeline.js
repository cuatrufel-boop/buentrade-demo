// THE TIMELINE OF A LOAD'S MONEY — ONE RULE FOR THE WHOLE OS (owner 2026-12-10: "debe ser todo el OS · parches"). Every screen and every alert reads the days from HERE; nobody counts them a second time.
// OWNER 2026-12-11 (G266, "no podemos pasarnos los días" · "hay que darle un día a Summar para que responda el breakdown"): the days are counted from EACH order's own SHIP day S (FOB = the pick-up day; a load the plant DELIVERS at the border ships 2 days before the border day), never from today, never one batch for all orders:
//   S-2  Summar pays the plant                         (48 h before the ship day; Sat/Sun move back to Friday)
//   S-3  BuenTrade wires Summar                        (the business day before Summar pays: Summar has a whole day to answer the breakdown)
//   S-4  Load Status to the plant, and the breakdown   (the business day before the wire: the breakdown goes the same day, as soon as the plant says yes)
// "the business day before" skips Saturday and Sunday: ship Wed Dec 16 -> Summar pays Mon Dec 14, wire Fri Dec 11, status + breakdown Thu Dec 10; ship Fri Jan 15 -> pays Wed Jan 13, wire Tue Jan 12, status Mon Jan 11.
// Reminders to the trader go out at 8:00 AM Miami on each of these days (shipment-alerts-poll), from Load Status on.
// The same file is the Edge Functions' copy: supabase/functions/_shared/loadTimeline.ts is GENERATED from it by scripts/sync-load-timeline.js (a test fails if they differ). Change the days HERE only.
(function (root) {
  const DAYS = { plantPaid: 2 }; // calendar days before the ship day; the other steps are "the business day before" the next one
  // which cube of the Workflow is due on which day
  const STEP_KEY = { 'Load Status': 'loadStatus', 'Send 2 Factoring': 'factoring', 'Wire': 'wire' };

  function ymdOfDay(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function backToWorkday(x) { const w = x.getDay(); if (w === 6) x.setDate(x.getDate() - 1); else if (w === 0) x.setDate(x.getDate() - 2); return x; }
  function dayBefore(x) { const y = new Date(x.getTime()); y.setDate(y.getDate() - 1); return backToWorkday(y); } // the business day before
  // the ship day of a load: its pick-up day; a plant-delivered load ships 2 days before the border day
  function shipDay(pickupYmd, plantDelivers) {
    let x = new Date(String(pickupYmd).slice(0, 10) + 'T00:00:00');
    if (plantDelivers) { x.setDate(x.getDate() - 2); x = backToWorkday(x); }
    return ymdOfDay(x);
  }
  // the day a step of the timeline is due: key = 'loadStatus' | 'factoring' | 'wire' | 'plantPaid' | 'ship' (or a number of calendar days before the ship day, weekend back to Friday)
  function dueDay(pickupYmd, plantDelivers, key) {
    const ship = new Date(shipDay(pickupYmd, plantDelivers) + 'T00:00:00');
    if (key === 'ship') return ymdOfDay(ship);
    if (typeof key === 'number') { const n = new Date(ship.getTime()); n.setDate(n.getDate() - key); return ymdOfDay(backToWorkday(n)); }
    const pays = new Date(ship.getTime()); pays.setDate(pays.getDate() - DAYS.plantPaid); backToWorkday(pays);
    if (key === 'plantPaid') return ymdOfDay(pays);
    const wire = dayBefore(pays);
    if (key === 'wire') return ymdOfDay(wire);
    return ymdOfDay(dayBefore(wire)); // 'loadStatus' and 'factoring' (the breakdown goes the day Load Status is answered)
  }
  // A SHIP DAY THE TRADER SET RULES EVERY COUNT (owner 2026-12-18: "cuando cambio una fecha de recogida TODO el flujo de bos cambia"). `anchor` = the date the counts of this file are fed with for ONE load:
  // the order's own date; once he moved the ship day, the one that makes shipDay() give exactly that day (FOB: that day; the plant delivers: 2 calendar days after it). No other place decides this.
  function anchor(load, plantDelivers) {
    const moved = load && load.moved_ship_date ? String(load.moved_ship_date).slice(0, 10) : '';
    if (!moved) return load && load.pickup_date ? String(load.pickup_date).slice(0, 10) : null;
    if (!plantDelivers) return moved;
    const x = new Date(moved + 'T00:00:00'); x.setDate(x.getDate() + 2); return ymdOfDay(x);
  }
  // is it already time (today is the due day or later)? todayDate = a Date
  function isDue(pickupYmd, plantDelivers, key, todayDate) { return ymdOfDay(todayDate) >= dueDay(pickupYmd, plantDelivers, key); }
  // Miami (America/New_York) right now: { ymd, hour } — the clock every reminder and every due day uses (owner 2026-12-11: "hora Miami")
  function miamiNow(date) {
    const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(date || new Date()).forEach((x) => { p[x.type] = x.value; });
    return { ymd: p.year + '-' + p.month + '-' + p.day, hour: Number(p.hour), date: new Date(Number(p.year), Number(p.month) - 1, Number(p.day)) };
  }

  const api = { DAYS, STEP_KEY, ymdOfDay, shipDay, dueDay, isDue, miamiNow, anchor };
  root.BTLoadTimeline = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
