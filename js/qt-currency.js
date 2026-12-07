// USD | MXN IN EVERY QT (owner 2026-12-07: "ahí tiene las dos opciones de MX y USD… " → "sí", in all of them). One at a time, like the Quoting Tool tab: USD shows the border quote,
// MXN the pesos view (js/quote-pesos.js). It is a VIEW: no number of a saved QT is changed. When a QT has no Mexican costs yet, MXN fills the Import Cost only to show it, saves nothing,
// hides Confirm / Create Order while it is there, and puts everything back on USD. A pesos customer's own QT and the Quoting Tool tab keep what they already had.
(function(){
  const q = new URLSearchParams(location.search);
  if (!(q.get('ppId') || q.get('offerId')) || q.get('pesosCustomerId') || q.get('prepare') === '1') return;
  const el = (id) => document.getElementById(id);
  const USD_ONLY = 'html body #appContent #profitCard #mxProfitBlock#mxProfitBlock, html body #appContent #profitCard #profitColDivider#profitColDivider, .qb-item.qb-out:has(#financeOutTopMx), '
    + 'html body .prod-row > .divider, html body .prod-row > .divider + .section-label, html body .prod-row > .prod-grid2, html body .prod-row > .prod-grid2 + div, html body .prod-out .o:has([id^="prodSaleMxOut"]) { display: none !important; } '
    + 'html body #appContent .profit-cols.split { grid-template-columns: minmax(0, 1fr) !important; }';
  const HIDE_ACTIONS = '#qbConfirmPriceBtn, #negoCreateOrderBtn { display: none !important; }';
  const style = (id, css) => { let s = el(id); if (css === null){ if (s) s.remove(); return; } if (!s){ s = document.createElement('style'); s.id = id; document.head.appendChild(s); } s.textContent = css; };
  const money = (v) => parseFloat(String(v).replace(/,/g, '')) || 0;
  let on = false, before = null;

  function paint(){
    const sw = el('pt_sw'); if (!sw) return;
    sw.setAttribute('aria-checked', on ? 'true' : 'false');
    el('pt_sw_thumb').style.transform = on ? 'translateX(100%)' : 'translateX(0)';
    el('pt_sw_usd').style.color = on ? 'rgba(255,255,255,.55)' : '#fff';
    el('pt_sw_mxn').style.color = on ? '#fff' : 'rgba(255,255,255,.55)';
  }
  const redraw = () => { window.buildProductRows(); window.calc(); };
  async function show(mxn){
    on = mxn;
    const imp = el('importCost'), mx = el('freightMx'), box = el('mexicanFreightField');
    if (mxn){
      style('qt_usd_only_css', null);
      const real = money(imp.value) > 0 && money(mx.value) > 0; // a QT that already carries its Mexican costs: nothing is filled
      before = { imp: imp.value, mx: mx.value, box: box ? box.style.display : '', temporary: !real };
      if (!real){
        if (window.ttFlushStateSave) await window.ttFlushStateSave(); // what he typed so far is saved first
        window.ttViewOnly = true;
        style('qt_view_actions_css', HIDE_ACTIONS);
        if (imp.value === '') imp.value = RQ_PESOS_IMPORT_COST_USD;
        if (mx.value === '') mx.value = '0';
      }
      const fx = money(el('fxRate').value);
      rqPesosApplyView(window, fx > 0 ? money(mx.value) / fx : 0, real ? 'MXN' : 'USD');
      const usd = el('pt_freight_usd_val');
      if (usd){
        usd.disabled = false; usd.placeholder = '0';
        usd.oninput = () => { mx.value = rqPesosFreightMx(money(usd.value), 'USD', money(el('fxRate').value)).toFixed(2); redraw(); };
      }
      redraw();
    } else {
      rqPesosRemoveView(window);
      if (before){
        if (before.temporary){ imp.value = before.imp; mx.value = before.mx; }
        if (box) box.style.display = before.box;
      }
      style('qt_usd_only_css', USD_ONLY);
      redraw();
      window.ttViewOnly = false;
      style('qt_view_actions_css', null);
      before = null;
    }
    paint();
    if (window.qtViewRun) window.qtViewRun();
  }

  let tries = 0;
  const wait = setInterval(() => {
    if (++tries > 100){ clearInterval(wait); return; }
    if (!window.__calc || (window.ttIsSettled && !window.ttIsSettled() && tries < 40) || el('pt_switch')) return;
    clearInterval(wait);
    rqGenericQtSwitch({ contentWindow: window }); // the same switch, drawn the same way, as in the Quoting Tool tab
    const drawn = setInterval(() => {
      const sw = el('pt_sw'); if (!sw) return;
      clearInterval(drawn);
      const mine = sw.cloneNode(true); sw.parentNode.replaceChild(mine, sw); // the tab's own click rewrites the numbers: here the switch only changes what is shown
      mine.addEventListener('click', () => show(!on));
      mine.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); show(!on); } });
      let pesos = false; try { pesos = !!negoOffer && negoOffer.sale_currency === 'MXN'; } catch (e) {} // an offer sent in pesos opens in pesos
      if (pesos) show(true); else { style('qt_usd_only_css', USD_ONLY); paint(); if (window.qtViewRun) window.qtViewRun(); }
    }, 100);
  }, 250);
})();
