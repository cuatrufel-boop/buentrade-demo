// THE TIMELINE OF A LOAD'S MONEY — ONE RULE FOR THE WHOLE OS (owner 2026-12-10: "debe ser todo el OS · parches"). Every screen and every alert reads the days from HERE; nobody counts them a second time.
// The owner's rule (G249): the days are counted from EACH order's own ship day P (never from today, never one batch for all orders), because the plants want the money 48 hours before the load leaves:
//   P-4  ask the plant for the load status                      (Load Status cube; the alert "Ask the plant for the load status")
//   P-3  breakdown to Summar (Send 2 Factoring, only after the plant answered Load Status) + our wire after Summar's OK (Wire)   (the alert "Pay plant")
//   P-2  Summar pays the plant (48 h before the ship day)         (what the Wire e-mail asks of Summar)
// A Saturday or Sunday moves BACK to the Friday ("se corren, la gente no trabaja fines de semana"). The ship day P is the order's pick-up day; a load the plant DELIVERS at the border ships 2 days before
// the border day (a weekend day goes back to Friday: the arrival rule backwards).
// The same file is the Edge Functions' copy: supabase/functions/_shared/loadTimeline.ts is GENERATED from it by scripts/sync-load-timeline.js (a test fails if they differ). Change the days HERE only.
(function (root) {
  const DAYS = { loadStatus: 4, wire: 3, plantPaid: 2 };
  // which cube of the Workflow is due on which day
  const STEP_KEY = { 'Load Status': 'loadStatus', 'Send 2 Factoring': 'wire', 'Wire': 'wire' };

  function ymdOfDay(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function backToWorkday(x) { const w = x.getDay(); if (w === 6) x.setDate(x.getDate() - 1); else if (w === 0) x.setDate(x.getDate() - 2); return x; }
  // the ship day of a load: its pick-up day; a plant-delivered load ships 2 days before the border day
  function shipDay(pickupYmd, plantDelivers) {
    let x = new Date(String(pickupYmd).slice(0, 10) + 'T00:00:00');
    if (plantDelivers) { x.setDate(x.getDate() - 2); x = backToWorkday(x); }
    return ymdOfDay(x);
  }
  // the day a step of the timeline is due: key = 'loadStatus' | 'wire' | 'plantPaid' (or a number of days)
  function dueDay(pickupYmd, plantDelivers, key) {
    const n = typeof key === 'number' ? key : DAYS[key];
    const x = new Date(shipDay(pickupYmd, plantDelivers) + 'T00:00:00');
    x.setDate(x.getDate() - n);
    return ymdOfDay(backToWorkday(x));
  }
  // is it already time (today is the due day or later)? todayDate = a Date
  function isDue(pickupYmd, plantDelivers, key, todayDate) { return ymdOfDay(todayDate) >= dueDay(pickupYmd, plantDelivers, key); }

  const api = { DAYS, STEP_KEY, ymdOfDay, shipDay, dueDay, isDue };
  root.BTLoadTimeline = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
