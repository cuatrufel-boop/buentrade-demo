// THE QT ON ONE SCREEN (owner 2026-12-05, approved mock-up "E3"). LOOK ONLY: this file never reads or writes a number, never calls the system
// and never changes what a button does. It (1) switches the look on for computers, (2) puts the Exchange Rate over Create Order in the middle of
// the top bar, (3) draws the icon beside each card title, (4) keeps the two optional cost groups closed while they hold no amount, and (5) sizes
// the three cards to the window. If anything here fails the calculator is shown as before. css/qt-view.css is the look.
(function(){
  const WIDE = '(min-width:1101px)';
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const ICONS = {
    productsCard: ['b', '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'],
    profitCard: ['g', '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'],
    directCostsCard: ['a', '<path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>'],
  };
  const FOLDS = ['customsBrokerageSection', 'coldStorageSection'];
  const chosen = {}; // a group the trader opened or closed himself stays as he left it

  function icons(){
    Object.keys(ICONS).forEach((id) => {
      const title = document.querySelector('#' + id + ' .card-head h2'); if (!title || title.parentElement.classList.contains('qt-head')) return;
      const wrap = document.createElement('span'); wrap.className = 'qt-head';
      title.parentElement.insertBefore(wrap, title);
      const ic = document.createElement('span'); ic.className = 'qt-ic ' + ICONS[id][0]; ic.setAttribute('aria-hidden', 'true');
      ic.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICONS[id][1] + '</svg>';
      wrap.append(ic, title);
    });
  }
  const used = (section) => [...section.querySelectorAll('input')].some((i) => (parseFloat(String(i.value).replace(/,/g, '')) || 0) !== 0);
  function folds(){
    FOLDS.forEach((id) => {
      const s = $(id); if (!s) return;
      const label = s.querySelector('.section-label'); if (!label) return;
      if (!label.classList.contains('qt-fold')){
        label.classList.add('qt-fold'); label.setAttribute('role', 'button'); label.tabIndex = 0;
        const flip = () => { if (!root.classList.contains('qt-view')) return; chosen[id] = !s.classList.contains('qt-closed') ? 'closed' : 'open'; s.classList.toggle('qt-closed', chosen[id] === 'closed'); };
        label.addEventListener('click', flip);
        label.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); flip(); } });
      }
      // an amount is never out of sight: a group that holds one is open unless he closed it after seeing it
      s.classList.toggle('qt-closed', chosen[id] ? chosen[id] === 'closed' : !used(s));
    });
  }
  function bar(){
    const mid = $('qbMid'), fx = $('qbMxFxWrap'); if (!mid || !fx) return;
    const left = document.querySelector('#qbBar > .qb-side-l');
    if (root.classList.contains('qt-view')){ if (fx.parentNode !== mid) mid.insertBefore(fx, mid.firstChild); }
    else if (fx.parentNode === mid && left) left.appendChild(fx);
    // Create Invoice goes in the middle too, so Terms stays centred over Product(s) as in every QT (owner 2026-12-18: "desalineaste la linea del qt donde esta create")
    const pre = $('preInvoiceWrap'); if (pre && left && root.classList.contains('qt-view') && pre.parentNode !== mid) mid.appendChild(pre);
    const inv = $('createShareInvoiceWrap'); if (!inv || !left) return;
    if (root.classList.contains('qt-view')){ if (inv.parentNode !== mid) mid.appendChild(inv); }
    else if (inv.parentNode === mid) left.appendChild(inv);
  }
  function state(){
    const cols = $('profitCols'), status = $('fxRateStatusText');
    root.classList.toggle('qt-pesos', !!$('rq_pesos_only_css'));
    root.classList.toggle('qt-split', !!(cols && cols.classList.contains('split')) && !$('rq_pesos_only_css') && !$('qt_usd_only_css'));
    // no plant / customer buttons (a won offer, a read-only view, Quotes): each block sits centred over its card
    const shown = (id) => { const e = $(id); return !!(e && e.getClientRects().length); };
    root.classList.toggle('qt-nobtns', !shown('negoQbLeft') && !shown('negoQbRight'));
    root.classList.toggle('qt-fx-ok', !!(status && /✓/.test(status.textContent))); // the "today, rounded up ✓" line hides; any warning stays in sight
  }
  function fit(){
    if (!root.classList.contains('qt-view')) return;
    const card = $('productsCard'), summar = $('summarCard'); if (!card || !card.offsetParent) return;
    const top = card.getBoundingClientRect().top + window.scrollY;
    const below = summar && summar.offsetHeight ? summar.offsetHeight + 8 : 0;
    const h = Math.max(400, Math.floor(window.innerHeight - top - below - 12)) + 'px';
    if (root.style.getPropertyValue('--qt-h') !== h) root.style.setProperty('--qt-h', h);
  }
  function run(){
    try {
      root.classList.toggle('qt-view', window.matchMedia(WIDE).matches || (root.classList.contains('qt-half') && window.matchMedia('(min-width:761px)').matches)); // half a screen beside a paper wears the same look (owner 2026-12-21)
      bar();
      if (!root.classList.contains('qt-view')) return;
      icons(); folds(); state(); fit();
    } catch (e) { root.classList.remove('qt-view'); console.warn('QT view: showing the calculator as before', e); }
  }
  run();
  window.addEventListener('resize', run);
  window.addEventListener('load', run);
  setInterval(run, 600); // the calculator loads its offer, its saved version and its carriers after the page: follow it
  window.qtViewRun = run;
})();
