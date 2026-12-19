// Shared header account chip (all internal pages). The Market Flash header button was removed 2026-09-27 — the
// bulletin is now only a source inside Quotes → Messaging (Market tab).
// Each page's own login handler still just sets #userBadge's text to the signed-in email (that span
// is hidden now) — this derives the avatar initials and the chip's hover tooltip from that same
// text, so no page's auth code had to change.
(function(){
  var css = document.createElement('style');
  css.textContent =
    '.hdr-logout{width:19px;height:19px;border-radius:50%;background:rgba(255,255,255,.1);border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:background .18s;}' +
    '.hdr-logout:hover{background:rgba(255,255,255,.22);}' +
    // One small round icon button for the whole OS (owner 2026-10-23: the Dashboard refresh and the Quotes back arrow are the same logo): BuenTrade blue, fills on hover, spins while busy.
    '.bt-icon-btn{flex:0 0 30px;width:30px;height:30px;padding:0;margin:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:rgba(90,170,255,.14);color:#5AAAFF;border:1.5px solid #1E6ADB;cursor:pointer;transition:background .15s,color .15s,transform .15s;}' +
    '.bt-icon-btn:hover{background:#1E6ADB;color:#fff;}' +
    '.bt-icon-btn:active{transform:scale(.92);}' +
    '.bt-icon-btn:disabled{cursor:default;opacity:.8;}' +
    '.bt-icon-btn svg{width:15px;height:15px;}' +
    '.bt-icon-btn.spin svg{animation:btIconSpin .8s linear infinite;}' +
    '@keyframes btIconSpin{to{transform:rotate(360deg);}}' +
    '.nav-row{padding-left:76px;padding-right:76px;box-sizing:border-box;}' +
    // Computer (owner 2026-12-13: "alinea y organiza esto" — with the P&L tab the last link ran under the account chip): brand left and chip right on ONE line, the modules alone and centred on the line below
    '@media (min-width:761px){html body header #userChip{top:42px !important;bottom:auto !important;transform:translateY(-50%);}html body header .nav-row{padding-left:0;padding-right:0;}}' +
    // Phones (user 2026-10-05: "no están responsive en el celular"): the nav stacked one link per line and filled half
    // the screen, and iPhone zoomed the whole page in (and stayed zoomed) every time a box under 16px got focus.
    // Brand left and account chip right on one line, the 8 links in two compact lines, every input at 16px.
    '@media (max-width:760px){' +
      'header{padding:12px 16px !important;}' +
      'header .top-row{min-height:40px;}' +
      // the brand link, whatever its address — Netlify rewrites "dashboard.html" to "/dashboard" when it publishes
      'header .top-row > a{left:0 !important;}' +
      // the account chip (view-as, bell, notifications, avatar, log out) is wider than the room beside the brand: on its own line under it, right-aligned (owner 2026-11-20: it ran over "Operating System")
      '#userChip{position:static !important;right:auto !important;top:auto !important;bottom:auto !important;margin:8px 0 0 auto !important;width:fit-content;max-width:100%;}' +
      '.nav-row{padding-left:0;padding-right:0;margin-top:10px;gap:2px 0;}' +
      '.nav-pill{font-size:13.5px;padding:6px 9px;}' +
      'input:not([type=checkbox]):not([type=radio]):not([type=range]),select,textarea{font-size:16px !important;}' +
      // stat cards (same recipe on every page): two per line, smaller icon and number so labels and amounts fit
      '.stats-row{grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:10px !important;}' +
      '.stat-card{padding:12px !important;gap:9px !important;min-width:0;}' +
      '.stat-card > div:last-child{min-width:0;}' +
      '.stat-icon{width:30px !important;height:30px !important;display:flex !important;}' +
      '.stat-icon svg{width:15px;height:15px;}' +
      '.stat-value,.stat-card.hero .stat-value{font-size:clamp(14px,4vw,16px) !important;white-space:nowrap !important;}' +
      '.stat-label{font-size:10.5px;}' +
      // 3-to-6-column form/profile/filter grids (shared .grid3/.grid4/.grid5/.profile-grid, and inline ones like Offers'
      // Status/From/To/Search row, which made the Offers page 464px wide on a 375px phone): two columns
      '.grid3,.grid4,.grid5,.profile-grid,' +
      '[style*="grid-template-columns:1fr 1fr 1fr"],[style*="grid-template-columns:repeat(3"],[style*="grid-template-columns:repeat(4"],' +
      '[style*="grid-template-columns:repeat(5"],[style*="grid-template-columns:repeat(6"]{grid-template-columns:repeat(2,minmax(0,1fr)) !important;}' +
      '.seg-btn{padding:0 5px !important;}' +
      // form grids (the shared .grid3/.grid4/.grid5 of every edit form): one field per line — two per line cut the words inside them ("Productos Nez")
      '.grid3,.grid4,.grid5{grid-template-columns:minmax(0,1fr) !important;}' +
      // a "from … to …" pair of date boxes wraps instead of running off the screen (Pay & Receive's Delivered from / to)
      'span[style*="inline-flex"][style*="white-space:nowrap"]{flex-wrap:wrap !important;white-space:normal !important;}' +
      'input[type=date]{min-width:0;max-width:100%;}' +
      // the From → To date box (Offers, Pay & Receive) wrapped inside the screen on the narrowest phones (320 px: it ran 12 px past the edge and made the whole page slide sideways)
      'html body .bt-range{flex-wrap:wrap !important;height:auto !important;max-width:100% !important;row-gap:2px !important;padding:4px 10px !important;}' +
      // a row of tabs wraps onto a second line instead of running past the card (Plants: Profile · Products & Prices · Locations · Pending · History)
      '.tab-row{flex-wrap:wrap !important;gap:4px !important;}' +
      '.tab-btn{flex:1 1 auto !important;}' +
      '.of-search-wrap,.of-search-input{width:100% !important;max-width:100% !important;box-sizing:border-box;}' +
      // a client's product row (Clients → Products): the name on top, the "how often do they buy it" box full width below, the × beside the icon
      '.cp-product-card{flex-wrap:wrap !important;}' +
      '.cp-product-info{flex:1 1 calc(100% - 60px) !important;}' +
      '.cp-cadence-display{flex:1 1 100% !important;order:3;}' +
      '.cp-cadence-display select,.cp-cadence-display .bt-select-wrap{width:100% !important;}' +
      '.cp-cadence-display{flex-wrap:wrap;}' +
      '.cp-cadence-display > span{min-width:0 !important;}' +
      '.cp-product-card{position:relative;}' +
      '.cp-product-info{padding-right:40px;}' +
      '.cp-remove-btn{position:absolute !important;top:10px;right:10px;width:32px !important;height:32px !important;}' +
      // tables inside their scroll box keep a readable width and size their columns to what is in them, sliding sideways instead of
      // squeezing fixed columns until the numbers run over each other (Offers' "$1.3500 → $1.5400" ran over its Sent tag at 285px)
      // the sign-in card kept 0 px of margin on a phone (user 2026-10-15: localhost orders.html): it touched both screen edges
      '#authGate{padding:16px;box-sizing:border-box;}' + '.auth-box{padding:26px 20px !important;box-sizing:border-box;}' +
      '.table-scroll > table{min-width:600px;table-layout:auto !important;}' +
      // Tables on a phone are CARDS (user 2026-10-10: "el cel no está responsive, todas las tablas se chocan para los lados, se cortan"): a table that
      // slides sideways hides its right-hand columns (price, status, the buttons). Each row becomes a card, each cell its own line with its column
      // name; the header row hides. Marked by the script below (it copies each column's name onto its cells as data-label).
      'table.bt-stack,table.bt-stack > tbody{display:block;width:100% !important;min-width:0 !important;}' +
      '.table-scroll > table.bt-stack{min-width:0 !important;}' +
      'table.bt-stack > thead{display:none;}' +
      'table.bt-stack tr[data-bt-empty]{display:none;}' +
      'table.bt-stack tr{display:block;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:6px 14px;margin:0 0 10px;}' +
      'table.bt-stack tr > td,table.bt-stack tr > th{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:8px 0 !important;border:0 !important;border-bottom:1px solid rgba(255,255,255,.07) !important;text-align:right !important;width:auto !important;min-width:0 !important;white-space:normal !important;}' +
      'table.bt-stack tr > td:last-child{border-bottom:0 !important;}' +
      'table.bt-stack tr > td[data-label]::before{content:attr(data-label);flex:0 0 auto;max-width:40%;font-size:10px;letter-spacing:.06em;text-transform:uppercase;font-weight:700;color:rgba(255,255,255,.5);text-align:left;}' +
      'table.bt-stack tr > td[data-long]{flex-direction:column;align-items:flex-start;gap:4px;text-align:left !important;}' +
      'table.bt-stack tr > td[data-first]{display:block;text-align:left !important;font-weight:600;font-size:14.5px;padding-top:10px !important;}' +
      'table.bt-stack tr > td[data-first]::before{display:none;}' +
      // the pulsing red rail of a late load (Pay & Receive) sits on this cell's left edge: keep the order number off it; the product line has room on a card, so it wraps instead of cutting at 170px
      'table.bt-stack tr > td[data-first]{padding-left:14px !important;padding-bottom:10px !important;}' + 'table.bt-stack .pr-product{max-width:none !important;white-space:normal !important;overflow:visible !important;text-overflow:clip !important;}' +
      'table.bt-stack tr > td[colspan]{display:block;text-align:left !important;}' +
      'table.bt-stack tr > td:empty{display:none;}' +
    '}' +
    // the narrowest phones (320 px): the stat cards drop their icon so the amount and its label fit ("$2,550,296 PIPELINE VALUE" was cut)
    '@media (max-width:360px){.stat-icon{display:none !important;}.stat-card{padding:10px !important;}' +
    // the Pickup / Delivery boxes of an Orders card: tighter letters so the dates fit the half-width box
    '.oc-box .k,.oc-box .m,.oc-box .w,.oc-box .r{letter-spacing:.02em !important;white-space:normal !important;}.oc-box .d{font-size:22px !important;}.oc{padding:16px 12px !important;gap:10px !important;}.oc-box{padding:6px 3px 7px !important;}}';
  document.head.appendChild(css);
  // PHONE BEST PRACTICES (owner 2026-12-11: "déjalo funcionando perfecto en el celular… mejores prácticas"): ADDED on top of the rules above, none of them touched.
  // Finger-size targets (Apple 44 pt / Google 48 dp: here 40+ px, or an invisible 44 px hit area where the look must not change), a floor of 10 px for the small
  // capital labels, no iPhone auto-resize of text, a soft tap flash, and the notch / home-bar safe areas (the page stays BELOW the status bar: black bar, no viewport-fit=cover — owner 2026-12-11 saw the brand and the Workflow close button cut under it). The measuring tool is scripts/phone-check.js (+ the tap/text audit in scripts/phone-audit.js).
  css.textContent += '@view-transition{navigation:auto;}::view-transition-old(root),::view-transition-new(root){animation-duration:.18s;}' + // moving between modules is a native fade, not a white flash (cross-document View Transitions)
    'html{-webkit-text-size-adjust:100%;text-size-adjust:100%;-webkit-tap-highlight-color:rgba(90,160,255,.22);}' +
    'body{padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right);padding-bottom:env(safe-area-inset-bottom);}' +
    '@media (max-width: 760px){' +
      'html,body{max-width:100%;overflow-x:clip;}' +
      'a,button,input,select,textarea,label,[onclick],[role="button"]{touch-action:manipulation;}' + // no 300 ms wait and no double-tap zoom on a tap
      '[id$="Overlay"],.email-modal-box,#btMoreSheet .bt-more-panel{overscroll-behavior:contain;}' + // scrolling inside a window never scrolls the page behind it // owner 2026-12-11 (iPhone, Find Product: the page was pushed sideways, "es / 36 / ked for it?"): the page never scrolls sideways on a phone; what is wider is cut at the screen edge, not pushed
      'html body header{padding-top:max(12px,env(safe-area-inset-top)) !important;}' +
      // a last stat card with no partner (3 or 5 cards in a 2-column grid) takes the whole line instead of leaving a hole
      // ALL THE SUMMARY BOXES THE SAME SIZE AND SMALL (owner 2026-12-11: "los cuadros mas chiquitos todos del mismo tamano"): three across (two across when there are two or four), none spans the row, none is taller than the others
      // THE SUMMARY PANEL IS THE SAME IN EVERY MODULE (owner 2026-12-11: "no tienen una estructura de mobil con panel"): one strip of tiles, three in view, the rest slide sideways with a snap; up to three tiles share the line equally.
      '.stats-row{display:flex !important;flex-wrap:nowrap !important;overflow-x:auto !important;gap:8px !important;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch;padding:0 0 4px !important;scrollbar-width:none;}' +
      '.stats-row::-webkit-scrollbar{display:none;}' +
      '.stats-row > .stat-card{flex:0 0 calc((100% - 16px) / 3) !important;min-height:64px;padding:8px 8px !important;align-items:center;scroll-snap-align:start;}' +
      '.stats-row:not(:has(> .stat-card:nth-child(4))) > .stat-card{flex:1 1 0 !important;}' +
      '.stats-row .stat-icon{display:none !important;}' +
      // THE MAIN ACTION OF A MODULE IS A BUTTON IN THE THUMB ZONE (add customer / plant / product / provider)
      'html body .btn[onclick="openForm()"],html body .btn[onclick="openNewPlant()"],html body .btn[onclick="openNewProviderForm()"]{position:fixed !important;right:14px;bottom:calc(86px + env(safe-area-inset-bottom));z-index:350;height:52px !important;min-height:52px !important;padding:0 20px !important;border-radius:26px !important;box-shadow:0 12px 30px -8px rgba(0,0,0,.7),0 0 0 1px rgba(90,170,255,.6);background:linear-gradient(135deg,#2f7fe6,#1c5fc4) !important;color:#fff !important;font-weight:700 !important;}' +
      'html.bt-kbd body .btn[onclick="openForm()"],html.bt-kbd body .btn[onclick="openNewPlant()"],html.bt-kbd body .btn[onclick="openNewProviderForm()"]{display:none !important;}' +
      '.stats-row .stat-label{font-size:10px !important;line-height:1.2 !important;white-space:normal !important;word-break:break-word !important;}' +
      // a row of tabs is a tidy grid of equal buttons (two per line, the odd last one across), not a ragged wrap (Customers: 4 + 2)
      // THE SECTION TABS ARE ONE SEGMENTED LINE IN EVERY MODULE (owner 2026-12-11): up to three share the line equally, more slide sideways; never a grid with a lone tab
      'html body .tab-row{display:flex !important;flex-wrap:nowrap !important;overflow-x:auto !important;gap:6px !important;scrollbar-width:none;-webkit-overflow-scrolling:touch;}' +
      'html body .tab-row::-webkit-scrollbar{display:none;}' +
      'html body .tab-row > .tab-btn{flex:0 0 auto !important;width:auto !important;min-width:0;min-height:44px;padding:0 16px !important;white-space:nowrap !important;display:flex;align-items:center;justify-content:center;text-align:center;}' +
      'html body .tab-row:not(:has(> .tab-btn:nth-child(4))) > .tab-btn{flex:1 1 0 !important;}' +
      // search boxes as wide as the cards under them (they were 160-280 px pills hanging off the left)
      '.cu-search-wrap,.pv-search-wrap,.pd-search-wrap,.pl-search-wrap{width:100% !important;max-width:100% !important;box-sizing:border-box;}' +
      // Dashboard / Sales Mix: customers, products and traders are three stacked lists on a phone, not three narrow columns that cut the names
      '#dashPanel_mix > div[style*="repeat(3"]{grid-template-columns:minmax(0,1fr) !important;}' +
      // Quotes / Messaging: the send buttons sit on their own row right-aligned like every other line of the card
      'table.bt-stack td .rq-sheet-actions{width:auto !important;flex:0 0 auto !important;justify-content:flex-end !important;}' +
      'table.bt-stack td .qm-msg-cell{text-align:left;display:block;}' +
      'html body header .nav-row .nav-pill{min-height:40px;display:inline-flex;align-items:center;}' +
      'html body #userChip .hdr-logout{width:32px;height:32px;}' +
      'html body #userChip .hdr-notify{min-height:34px;padding:0 13px;font-size:12px;}' +
      'html body #userChip #btViewAs select:not(#x){min-height:34px !important;width:34px !important;}' +
      'html body .btn.small:not(td .btn),html body .btn.secondary.small:not(td .btn){min-height:40px !important;}' +
      'html body #userChip .btb{min-width:40px;min-height:40px;}' +
      '.btn.small,.btn.secondary,.btn.sm,.seg-btn,.tab-btn,.phase-tab,.of-chip,.bt-icon-btn,.add-btn-sm,.oc-btn,.tdg-go,.tdo-c{min-height:40px;box-sizing:border-box;}' +
      '.btn.small,.btn.secondary,.btn.sm,.of-chip,.oc-btn,.tdg-go{display:inline-flex;align-items:center;justify-content:center;}' +
      '.bt-icon-btn{min-width:40px;}' +
      'input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]),select{min-height:40px;box-sizing:border-box;}' +
      'a.name-link,a.tdo-c,.name-link{position:relative;}' +
      'a.name-link::after{content:"";position:absolute;left:0;right:0;top:-12px;bottom:-12px;}' +
      '.oc-box .k,.oc-box .m,.oc-box .w,.oc-box .r,.oc-pill,.oc small,.oc em,#statusCards .oc.thin .oc-box .k,#statusCards .oc.thin .oc-box .m,#statusCards .oc.thin .oc-pill,#orderDetailBox.wf-road #orderDetailBody .prd .prd-date .oc-box .k,#orderDetailBox.wf-road #orderDetailBody .prd .prd-date .oc-box .m,#orderDetailBox.wf-road #orderDetailBody .prd .prd-date .oc-box .r{font-size:10px !important;}' +
      // form buttons (Save / Cancel / Delete) wrap instead of running past a 320 px screen; a long field name breaks inside its box
      '.kact{flex-wrap:wrap !important;gap:8px !important;}' +
      '.profile-row .view-label{min-width:0;max-width:100%;word-break:break-word;}' +
      '.oc-sg span,.pr3-bx.hero b u,.pr3-mb .p span u{font-size:10px !important;}' +
      'html body #userAvatar{width:26px !important;height:26px !important;font-size:11px !important;}' +
      // the narrowest phones (320 px): the account chip's finger-size buttons still fit on one line
      '}@media (max-width: 360px){html body #userChip{gap:3px !important;}html body #userChip .hdr-notify{padding:0 8px;font-size:11px;margin-right:0;}html body #userChip .btb{min-width:36px;}html body #userAvatar{width:24px !important;height:24px !important;font-size:10px !important;}html body #userChip .hdr-logout{width:30px;height:30px;}}@media (max-width: 760px){' +
      '.qb-group-label,.pkg-plant-sub,.sfx,.pfx,.quickbar label,.nego-date,.ag-tag,.prod-grid .mini span,.prod-grid2 .mini span,.totals-mini .t span,#fxRateStatus{font-size:10px !important;}' +
    '}';

  // Phones: a wide table that isn't already inside a sideways-scrolling box gets one, so the table scrolls
  // sideways instead of stretching (and shifting) the whole page. Tables are drawn after data loads, so keep watching.
  if (window.matchMedia && matchMedia('(max-width:760px)').matches && document.body) {
    var queued = false;
    var wrapTables = function(){
      queued = false;
      var tables = document.querySelectorAll('table');
      for (var i = 0; i < tables.length; i++) {
        var t = tables[i], scrolls = false;
        for (var p = t.parentElement; p && p !== document.body; p = p.parentElement) {
          var ox = getComputedStyle(p).overflowX;
          if (ox === 'auto' || ox === 'scroll') { scrolls = true; break; }
        }
        if (scrolls) continue;
        var w = document.createElement('div');
        w.style.cssText = 'overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%;';
        t.parentNode.insertBefore(w, t);
        w.appendChild(t);
      }
    };
    // Every table with a header row becomes a stack of cards: the header's column names are copied onto the cells (data-label). A row that
    // does not line up with the header (a group title, an inline panel, "no rows") is left as a plain full-width block.
    var stackTables = function(){
      var tables = document.querySelectorAll('table');
      for (var i = 0; i < tables.length; i++) {
        var t = tables[i];
        var head = t.tHead && t.tHead.rows[0];
        if (!head || t.hasAttribute('data-no-stack')) continue;
        var labels = [];
        for (var h = 0; h < head.cells.length; h++) labels.push((head.cells[h].textContent || '').replace(/\s+/g, ' ').trim());
        if (!labels.length) continue;
        t.classList.add('bt-stack');
        var rows = t.querySelectorAll('tbody > tr');
        for (var r = 0; r < rows.length; r++) {
          var row = rows[r];
          // an empty row (a closed detail panel) is not a card: no empty boxes between the real ones
          if ((row.textContent || '').trim() === '' && !row.querySelector('input,button,select,textarea,img,svg,a')) row.setAttribute('data-bt-empty', '');
          else row.removeAttribute('data-bt-empty');
          if (row.getAttribute('data-bt') === String(row.cells.length)) continue;
          row.setAttribute('data-bt', String(row.cells.length));
          if (row.cells.length !== labels.length) continue;
          for (var c = 0; c < row.cells.length; c++) {
            var cell = row.cells[c];
            if (cell.hasAttribute('colspan')) continue;
            if (c === 0) cell.setAttribute('data-first', '');
            if (labels[c]) cell.setAttribute('data-label', labels[c]);
            if ((cell.textContent || '').trim().length > 24) cell.setAttribute('data-long', ''); // a sentence reads under its column name, not squeezed beside it
          }
        }
      }
    };
    new MutationObserver(function(){ if (!queued) { queued = true; setTimeout(function(){ wrapTables(); stackTables(); }, 60); } })
      .observe(document.body, { childList: true, subtree: true });
  }

  // Server calls that survive a busy moment (user 2026-10-06: "sistema muerto… quedamos de trabajar normal"). Every screen has its own
  // callApi; this wraps it once, for all of them, after the page defined it:
  //   • the database out of connections ("EMAXCONNSESSION / max clients reached") means the call never touched any data, so any call
  //     is tried again — up to 3 tries, 0.7s and 1.4s apart;
  //   • a lookup (…-search) that gets no answer in 25s, or fails on the network, is tried again too. A save is never re-sent on a
  //     network failure or a timeout, because it may already have gone through.
  // What still fails after that reaches the page as the same error it always did.
  function wrapCallApi(){
    var orig = window.callApi;
    if (typeof orig !== 'function' || orig.__retrying) return;
    var BUSY = /EMAXCONNSESSION|max clients reached/i;
    var NETWORK = /Failed to fetch|NetworkError|Load failed|timed out/i;
    var wrapped = function(fn, body){
      var isLookup = /-search$/.test(String(fn));
      var attempt = function(n){
        var call = orig(fn, body);
        if (isLookup) call = Promise.race([call, new Promise(function(_, rej){ setTimeout(function(){ rej(new Error('The server timed out')); }, 25000); })]);
        return call.catch(function(e){
          var msg = String((e && e.message) || e) + ' ' + JSON.stringify((e && e.data) || '');
          var retry = n < 3 && (BUSY.test(msg) || (isLookup && NETWORK.test(msg)));
          if (!retry) throw e;
          return new Promise(function(r){ setTimeout(r, 700 * n); }).then(function(){ return attempt(n + 1); });
        });
      };
      return attempt(1);
    };
    wrapped.__retrying = true;
    window.callApi = wrapped;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wrapCallApi); else wrapCallApi();

  var badge = document.getElementById('userBadge');
  var avatar = document.getElementById('userAvatar');
  var chip = document.getElementById('userChip');
  // BACK in the installed phone app (owner 2026-12-11: "no puedo volver a la página anterior"): a home-screen app has no browser back button, so the chip carries one,
  // only there (standalone) and only when there is a page to go back to. A browser tab keeps its own.
  if (chip && (window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)) && history.length > 1 && !document.getElementById('btBack')) {
    var bk = document.createElement('button'); bk.type = 'button'; bk.id = 'btBack'; bk.className = 'hdr-back'; bk.setAttribute('aria-label', 'Back'); bk.textContent = '\u2039';
    css.textContent += '.hdr-back{width:32px;height:32px;border-radius:50%;border:none;background:rgba(255,255,255,.12);color:#fff;font:600 24px/1 Inter,system-ui,sans-serif;padding:0 0 3px;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none;}';
    bk.addEventListener('click', function(){ history.back(); });
    chip.insertBefore(bk, chip.firstChild);
  }
  // the bell (js/os-bell.js): what arrived, in the header of every screen (owner 2026-10-27); not inside the embedded QT
  if (chip && !/(?:^|[?&])embed=1/.test(location.search)) { var bellJs = document.createElement('script'); bellJs.src = 'js/os-bell.js'; document.head.appendChild(bellJs); }

  // PHONE TAB BAR (owner 2026-12-11: "analiza qué hacen los mejores en web apps y ejecútalo"): what the best phone apps do (Instagram, Slack, Linear, banking apps) is a BOTTOM bar of 4-5 destinations
  // under the thumb, the rest in a "More" sheet, the top kept for the title. The 8 module links wrapped over two lines and ate a fifth of the screen. Built from the header's own links,
  // so a profile that hides a module (profile-access.js) hides it here too; the links stay in the page (nothing removed), only hidden on a phone. Phones only (CSS media query).
  (function(){
    var navRow = document.querySelector('header .nav-row');
    if (!navRow || window.top !== window || /(?:^|[?&])embed=1/.test(location.search)) return;
    var ICON = {
      quotes: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/>',
      offers: '<path d="M12 3v18M16.5 7.5c-.6-1.4-2.3-2.2-4.5-2.2-2.6 0-4.3 1.2-4.3 3s1.5 2.5 4.3 3.1c2.8.6 4.5 1.4 4.5 3.2s-1.8 3-4.5 3c-2.3 0-4.1-.9-4.7-2.4"/>',
      orders: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>',
      collections: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M16 15h2.5"/>',
      providers: '<path d="M12 21s-6.5-5.7-6.5-11a6.5 6.5 0 0 1 13 0c0 5.3-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
      customers: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 20c.4-3.6 3-5.5 6-5.5s5.6 1.9 6 5.5M16 5.6a3.2 3.2 0 0 1 0 5.8M18 14.8c1.8.6 3 2.3 3.2 5.2"/>',
      plants: '<path d="M3 20V9l6 3V9l6 3V5h3v15z"/><path d="M7 20v-3M12 20v-3"/>',
      products: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
      more: '<circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/>'
    };
    var keyOf = function(href){ return String(href || '').split('?')[0].split('#')[0].replace(/^.*\//, '').replace(/\.html$/, ''); };
    var svg = function(k){ return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[k] || ICON.more) + '</svg>'; };
    var bar = document.createElement('nav'); bar.id = 'btTabBar'; bar.setAttribute('aria-label', 'Modules'); bar.hidden = true;
    var sheet = document.createElement('div'); sheet.id = 'btMoreSheet'; sheet.hidden = true;
    sheet.innerHTML = '<div class="bt-more-back"></div><div class="bt-more-panel" role="dialog" aria-label="More modules"><div class="bt-more-grip"></div><div class="bt-more-grid"></div></div>';
    var here = keyOf(location.pathname) || 'dashboard';
    var build = function(){
      var pills = Array.prototype.filter.call(navRow.querySelectorAll('a.nav-pill'), function(a){ return getComputedStyle(a).display !== 'none' && !a.hidden; });
      if (!pills.length) { document.body.classList.remove('bt-has-tabbar'); bar.hidden = true; return; }
      var main = pills.length > 5 ? pills.slice(0, 4) : pills, rest = pills.length > 5 ? pills.slice(4) : [];
      var item = function(a, cls){ var k = keyOf(a.getAttribute('href')); return '<a class="' + cls + (k === here ? ' on' : '') + '" href="' + a.getAttribute('href') + '"' + (k === here ? ' aria-current="page"' : '') + '>' + svg(k) + '<span>' + a.textContent.replace(/\s+/g, ' ').trim() + '</span></a>'; };
      var moreOn = rest.some(function(a){ return keyOf(a.getAttribute('href')) === here; });
      bar.innerHTML = main.map(function(a){ return item(a, 'bt-tab'); }).join('') + (rest.length ? '<button type="button" class="bt-tab' + (moreOn ? ' on' : '') + '" id="btMoreBtn" aria-haspopup="dialog" aria-expanded="false">' + svg('more') + '<span>More</span></button>' : '');
      sheet.querySelector('.bt-more-grid').innerHTML = rest.map(function(a){ return item(a, 'bt-more-item'); }).join('');
      var app = document.getElementById('appContent'), gate = document.getElementById('authGate');
      var live = (!app || app.offsetHeight > 0) && !(gate && getComputedStyle(gate).display !== 'none');
      bar.hidden = !live; document.body.classList.toggle('bt-has-tabbar', live);
    };
    var closeSheet = function(){ sheet.hidden = true; var b = document.getElementById('btMoreBtn'); if (b) b.setAttribute('aria-expanded', 'false'); document.documentElement.classList.remove('bt-sheet-open'); };
    css.textContent += '#btTabBar,#btMoreSheet{display:none}' +
      '@media (max-width: 760px){' +
        'body.bt-has-tabbar{padding-bottom:calc(72px + env(safe-area-inset-bottom)) !important;}' +
        'body.bt-has-tabbar header .nav-row{display:none !important;}' +
        '#btTabBar:not([hidden]){display:flex;position:fixed;left:0;right:0;bottom:0;z-index:402;padding:6px 6px calc(6px + env(safe-area-inset-bottom));background:rgba(8,22,52,.94);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-top:1px solid rgba(255,255,255,.14);box-shadow:0 -10px 30px -12px rgba(0,0,0,.7);}' +
        '#btTabBar::before{content:"";position:absolute;left:0;right:0;top:-1px;height:1px;background:linear-gradient(90deg,transparent,rgba(232,181,76,.6) 25%,rgba(232,181,76,.6) 75%,transparent);pointer-events:none;}' +
        '.bt-tab{flex:1 1 0;min-width:0;min-height:56px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:3px;padding:7px 2px 4px;border:0;border-radius:12px;background:none;color:rgba(255,255,255,.62);font:600 11px/1.1 "Space Grotesk",Inter,system-ui,sans-serif;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent;}' +
        '.bt-tab span{max-width:100%;text-align:center;overflow-wrap:anywhere;min-height:2.2em;}' + // two lines of room: every icon sits on the same line, Pay & Receive wraps under it (owner 2026-12-11)
        '.bt-tab.on{color:#5AAAFF;background:rgba(90,170,255,.14);}' +
        '.bt-tab:active{background:rgba(255,255,255,.1);}' +
        'html.bt-kbd #btTabBar{display:none !important;}' +
        '#btMoreSheet:not([hidden]){display:block;position:fixed;inset:0;z-index:401;}' +
        '.bt-more-back{position:absolute;inset:0;background:rgba(2,8,22,.6);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);}' +
        '.bt-more-panel{position:absolute;left:0;right:0;bottom:0;padding:10px 16px calc(84px + env(safe-area-inset-bottom));border-radius:22px 22px 0 0;background:linear-gradient(180deg,#143268,#0b1f45);border-top:1px solid rgba(255,255,255,.18);animation:btSheetUp .22s ease-out;}' +
        '@keyframes btSheetUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}' +
        '.bt-more-grip{width:40px;height:4px;border-radius:2px;background:rgba(255,255,255,.3);margin:0 auto 14px;}' +
        '.bt-more-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;}' +
        '.bt-more-item{min-height:64px;display:flex;align-items:center;gap:12px;padding:0 16px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#fff;text-decoration:none;font:600 15px "Space Grotesk",Inter,system-ui,sans-serif;}' +
        '.bt-more-item.on{border-color:#5AAAFF;color:#5AAAFF;background:rgba(90,170,255,.14);}' +
        'html.bt-sheet-open body{overflow:hidden;}' +
        'html body .rqcl .rqcl-send.sdB{bottom:calc(84px + env(safe-area-inset-bottom));}' +
      '}';
    var mount = function(){
      document.body.appendChild(bar); document.body.appendChild(sheet); build();
      // TAP THE TAB YOU ARE ON (the iOS tab-bar habit; owner 2026-12-11: "no deja cerrar la pagina de donde uno esta"): it closes every window that is open on top, and brings the module back to its top
      bar.addEventListener('click', function(e){
        var cur = e.target.closest && e.target.closest('a.bt-tab.on'); if (!cur) return;
        e.preventDefault(); closeSheet();
        for (var n = 0; n < 4; n++) {
          var win = [].slice.call(document.body.children).filter(function(el){ var cs = getComputedStyle(el), r = el.getBoundingClientRect(); return el.id !== 'btTabBar' && el.id !== 'btMoreSheet' && cs.position === 'fixed' && cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > innerWidth * 0.6 && r.height > innerHeight * 0.5 && (parseInt(cs.zIndex, 10) || 0) >= 400; }).pop();
          if (!win) break;
          var x = win.querySelector('[aria-label*="lose" i], .close, [class*="close" i], [onclick*="lose"]'); if (!x) break; x.click();
        }
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (err) { window.scrollTo(0, 0); }
      });
      bar.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('#btMoreBtn'); if (!b) return; if (!sheet.hidden) { closeSheet(); return; } sheet.hidden = false; b.setAttribute('aria-expanded', 'true'); document.documentElement.classList.add('bt-sheet-open'); });
      sheet.addEventListener('click', function(e){ if (e.target.classList.contains('bt-more-back') || (e.target.closest && e.target.closest('a'))) closeSheet(); });
      document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeSheet(); });
      var t; var again = function(){ clearTimeout(t); t = setTimeout(build, 120); };
      new MutationObserver(again).observe(navRow, { attributes: true, childList: true, subtree: true });
      var app = document.getElementById('appContent'), gate = document.getElementById('authGate');
      if (app) new MutationObserver(again).observe(app, { attributes: true, attributeFilter: ['style', 'class'] });
      if (gate) new MutationObserver(again).observe(gate, { attributes: true, attributeFilter: ['style', 'class'] });
      setTimeout(build, 600); setTimeout(build, 2000);
      // the keyboard hides the bar (it would ride on top of the keyboard and cover the field being typed in)
      document.addEventListener('focusin', function(e){ if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) document.documentElement.classList.add('bt-kbd'); });
      document.addEventListener('focusout', function(){ setTimeout(function(){ var a = document.activeElement; if (!a || !/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) document.documentElement.classList.remove('bt-kbd'); }, 150); });
    };
    if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  })();

  // ALWAYS THE LATEST ON THE PHONE (owner 2026-12-11: "no veo cambios"): an iPhone keeps a page it left (home-screen app or a Safari tab) frozen in memory and shows it exactly as it was. When the page comes back after more than 30 seconds away, or from the back/forward memory, it reloads itself so the newest version is what you see.
  (function(){
    if (!window.matchMedia || !matchMedia('(max-width: 760px)').matches) return;
    var left = 0;
    document.addEventListener('visibilitychange', function(){
      if (document.visibilityState === 'hidden') { left = Date.now(); return; }
      if (left && Date.now() - left > 30000 && !document.querySelector('input:focus, textarea:focus')) location.reload();
      left = 0;
    });
    window.addEventListener('pageshow', function(e){ if (e.persisted) location.reload(); });
  })();

  // THE PHONE APP SHELL (owner 2026-12-11: "quiero una app profesional de trading · ultima tecnologia · no una copia de buentrade computadora"): on a phone the tall website header becomes a slim app bar (brand left; view-as, bell and avatar right) that hides while you scroll down and comes back when you scroll up; windows rise from the bottom like sheets and close with a swipe down; everything pressable answers the finger. Same functions as the computer: nothing removed, notifications and sign-out live in "More".
  (function(){
    if (!window.matchMedia || !matchMedia('(max-width: 760px)').matches || /(?:^|[?&])embed=1/.test(location.search) || window.self !== window.top) return;
    var st = document.createElement('style');
    st.textContent =
      'html body header{position:sticky !important;top:0;z-index:300;display:flex !important;align-items:center;justify-content:space-between;gap:8px;min-height:52px;padding:8px 12px !important;background:rgba(8,28,58,.9) !important;backdrop-filter:saturate(1.4) blur(14px);-webkit-backdrop-filter:saturate(1.4) blur(14px);border-bottom:1px solid rgba(255,255,255,.1) !important;transition:transform .26s cubic-bezier(.2,.8,.2,1);}' +
      'html body header.bt-hide{transform:translateY(-110%);}' +
      'html body header .top-row{position:static !important;display:flex !important;align-items:center;height:36px !important;min-height:0 !important;width:auto;flex:0 0 auto;margin:0 !important;padding:0 !important;}' +
      'html body header .top-row > a{position:static !important;transform:none !important;left:auto !important;top:auto !important;display:flex !important;align-items:center;height:36px;width:auto !important;}' +
      'html body header .brand-word{font-size:21px !important;line-height:1 !important;height:36px !important;display:flex !important;align-items:center !important;margin:0 !important;padding:0 !important;}' +
      'html body header .brand-word > div{display:none !important;}' + // the "Operating System" line: the bar is for the work, not the label
      'html body header #userChip{position:static !important;margin:0 !important;padding:0 !important;border:0 !important;background:none !important;box-shadow:none !important;width:auto !important;gap:8px !important;flex:0 1 auto;justify-content:flex-end;}' +
      'html body header #userChip .hdr-notify,html body header #userChip .hdr-logout{display:none !important;}' + // both live in More
      'a:active,button:active,[onclick]:active,.row:active,.oc:active{transition:transform .1s;}' +
      '.oc[onclick]:active,.oc.thin:active,#offerRows .oc:active{transform:scale(.985);}' +
      '@keyframes btRise{from{transform:translateY(100%);opacity:.6}to{transform:none;opacity:1}}' +
      'html body [id$="Overlay"] > *:first-child{animation:btRise .3s cubic-bezier(.2,.9,.25,1);}' +
      '@media (prefers-reduced-motion: reduce){html body [id$="Overlay"] > *:first-child{animation:none;}html body header{transition:none;}}';
    document.head.appendChild(st);
    // hide the bar going down, bring it back going up (and always at the top)
    var last = window.pageYOffset || 0, ticking = false, hdr = null;
    var onScroll = function(){
      if (ticking) return; ticking = true;
      requestAnimationFrame(function(){
        hdr = hdr || document.querySelector('header'); var y = Math.max(0, window.pageYOffset || 0);
        if (hdr) { if (y < 80 || y < last - 6) hdr.classList.remove('bt-hide'); else if (y > last + 6) hdr.classList.add('bt-hide'); }
        last = y; ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    // swipe a window down from its top edge to close it (the window's own close button does the closing)
    var sy = null, sw = null;
    document.addEventListener('touchstart', function(e){
      sy = null; sw = null; var t = e.touches[0]; if (!t) return;
      var el = e.target.closest && e.target.closest('[id$="Overlay"]'); if (!el) return;
      var box = el.firstElementChild; if (!box || t.clientY - box.getBoundingClientRect().top > 90) return;
      var sc = e.target; while (sc && sc !== el) { if (sc.scrollTop > 0) return; sc = sc.parentElement; }
      sy = t.clientY; sw = el;
    }, { passive: true });
    document.addEventListener('touchend', function(e){
      if (sy == null || !sw) return; var t = e.changedTouches[0];
      if (t && t.clientY - sy > 90) { var x = sw.querySelector('[aria-label*="lose" i], .close, [class*="close" i], [onclick*="lose"]'); if (x) x.click(); }
      sy = null; sw = null;
    }, { passive: true });
    // notifications and sign-out, moved out of the bar, are two rows at the end of "More"
    var addRows = function(){
      var grid = document.querySelector('#btMoreSheet .bt-more-grid'); if (!grid || grid.querySelector('.bt-more-extra')) return;
      var mk = function(label, sel){ var b = document.createElement('button'); b.type = 'button'; b.className = 'bt-more-item bt-more-extra'; b.style.gridColumn = '1 / -1'; b.textContent = label; b.addEventListener('click', function(){ var o = document.querySelector(sel); if (o) o.click(); }); return b; };
      if (document.querySelector('#userChip .hdr-notify')) grid.appendChild(mk('Enable notifications', '#userChip .hdr-notify'));
      if (document.querySelector('#userChip .hdr-logout')) grid.appendChild(mk('Sign out', '#userChip .hdr-logout'));
    };
    setInterval(addRows, 1000);
  })();

  // THE APP LAYER (owner 2026-12-11: "dame la mejor version del mercado de lo que te dio el scanneo y ejecuta"): what the best apps have on every list screen, once for all modules — the search stays pinned under the app bar while you scroll, a filter that was a dropdown becomes a row of chips (the dropdown is still there, hidden, and still does the filtering), a list that is loading shows the shape of the rows shimmering instead of the word "Loading", and pulling the page down refreshes it.
  (function(){
    if (!window.matchMedia || !matchMedia('(max-width: 760px)').matches || /(?:^|[?&])embed=1/.test(location.search) || window.self !== window.top) return;
    var st = document.createElement('style');
    st.textContent =
      // A WINDOW NEVER SCROLLS SIDEWAYS (owner 2026-12-12, iPhone Pay & Receive: the window was pushed 100 px to the left with a sideways bar): the documents panel is one column whose rows wrap, and the order window cuts what would still stick out.
      'html body .docs-panel-grid{grid-template-columns:minmax(0,1fr) !important;}' +
      'html body .docs-panel-grid .doc-row,html body .load-detail .doc-row{flex-wrap:wrap !important;max-width:100% !important;min-width:0 !important;box-sizing:border-box;}' +
      'html body .doc-row-status,html body .doc-row-label{white-space:normal !important;overflow-wrap:anywhere !important;max-width:100% !important;}' +
      'html body #orderDetailBox{overflow-x:hidden !important;}' +
      // EVERY CARD OF A LIST HAS THE SAME HEIGHT (owner 2026-12-12: "texto por fuera, texto desordenado, cards de distintos tamanos"): the name and each line of facts are one line, cut with an ellipsis instead of spilling or wrapping, so the cards of a list are the same size.
      'html body .oc-meta h3,html body .oc-meta .sub,html body .oc-meta .loc,html body .oc-meta .info,html body .oc-meta .nm,html body .oc-meta .on{white-space:nowrap !important;overflow:hidden !important;text-overflow:ellipsis !important;max-width:100% !important;min-width:0;}' +
      // SAME HEIGHT PER LIST (owner 2026-12-12: "mismos tamanos"): the cards of a list reserve the height of the tallest one, so a short card is not smaller than its neighbours.
      'html body .customer-item > .oc{min-height:180px;}html body .plant-item > .oc{min-height:236px;}html body .product-item > .oc{min-height:214px;}html body #offerRows > .oc{min-height:200px;}' +
      'html body .oc-meta h3{display:block !important;}html body .oc-meta h3 .name-link,html body .oc-meta h3 .nm{display:inline !important;}' +
      // THE NAME OF A PRODUCT OR A PLANT IS NEVER CUT (owner 2026-12-12: "Sí, arréglalos"): it takes two lines, and every card keeps that room so they stay the same size.
      'html body .product-item > .oc .oc-meta h3,html body .plant-item > .oc .oc-meta h3{white-space:normal !important;text-overflow:clip !important;overflow:visible !important;line-height:1.25 !important;min-height:2.5em;overflow-wrap:anywhere;}' +
      'html body .plant-item > .oc .oc-meta h3 .pkg-plant-sub{display:inline-block !important;}' +
      // THE SAME FOR CLIENTS AND LOGISTICS (owner 2026-12-12: "que queden bien en TODOS los modulos"): names and the facts under them wrap instead of ending in "…"
      'html body .oc:not(.thin):not(.tdk-card):not(.loc) > .oc-meta h3{white-space:normal !important;text-overflow:clip !important;overflow:visible !important;line-height:1.25 !important;overflow-wrap:anywhere;}' +
      'html body .oc:not(.thin):not(.tdk-card):not(.loc) > .oc-meta .loc > *,html body .oc:not(.thin):not(.tdk-card):not(.loc) > .oc-meta .info > *{white-space:normal !important;text-overflow:clip !important;overflow:visible !important;overflow-wrap:anywhere;}' +
      // the label of a card box stays on one line ("SELL TODAY", "FROM DEC 24", "LAST PRICE")
      'html body .oc:not(.thin) .oc-box .k{letter-spacing:.02em !important;white-space:nowrap !important;gap:3px !important;}' +
      // NOTHING CUT AT THE TOP OF A SCREEN (owner 2026-12-12, photo of Orders: "cards mal hechas… cortadas"): the summary boxes start their number at the same height, the ring of the chosen one is drawn inside (outside it was cut by the strip),
      // the section tabs all fit on the screen (six or more make two lines) and the filter chips wrap to a new line instead of running off the edge
      // THE SUMMARY BOXES, CLEAN (owner 2026-12-12: "lo unico que pedi fue esto… las cajas mal con mal diseno… que estas haciendo con esos bordes"): the three are the same — one thin border, a flat ground, no glow, no ring —
      // number on top and its label under it, centered; the chosen one is told by a gold border and a light gold ground (the colours of the bottom bar)
      'html body .stats-row > .stat-card{flex-direction:column !important;justify-content:center !important;align-items:center !important;text-align:center;padding:10px 6px !important;min-height:84px !important;gap:0 !important;background:rgba(255,255,255,.055) !important;border:1px solid rgba(255,255,255,.12) !important;border-radius:14px !important;box-shadow:none !important;outline:0 !important;transform:none !important;}' +
      'html body .stats-row > .stat-card::before,html body .stats-row > .stat-card::after{display:none !important;}' +
      'html body .stats-row > .stat-card > div{width:100%;}' +
      'html body .stats-row > .stat-card .stat-value{font-size:clamp(15px,4.2vw,20px) !important;letter-spacing:-.02em;line-height:1.15 !important;margin:0 0 4px !important;text-shadow:none !important;}' +
      'html body .stats-row .stat-label{display:block !important;min-height:2.4em;text-align:center;color:#aab0bc !important;}' +
      'html body .stats-row .stat-label::before{display:inline-block !important;vertical-align:middle;margin:0 5px 2px 0 !important;box-shadow:none !important;}' +
      'html body .stats-row > .stat-card[style*="outline"],html body .stats-row > .stat-card.active{background:rgba(232,181,76,.12) !important;border-color:#e8b54c !important;}' +
      'html body .tab-row > .tab-btn{flex:1 1 0 !important;min-width:0 !important;padding:2px 3px !important;white-space:normal !important;line-height:1.15 !important;font-size:12px !important;text-align:center;}' +
      'html body .tab-row:has(> .tab-btn:nth-child(6)){flex-wrap:wrap !important;height:auto !important;}html body .tab-row:has(> .tab-btn:nth-child(6)) > .tab-btn{flex:1 0 30% !important;}' +
      'html body .bt-chips{flex-wrap:wrap !important;overflow:visible !important;}' +
      'html body .bt-chips > .bt-chip{flex:1 1 auto !important;}' + // the chips fill their lines: no lonely short one with a hole beside it
      'html body .tab-row > .tab-btn:has(.tab-count){display:flex !important;flex-direction:column !important;align-items:center !important;justify-content:center !important;gap:2px !important;}' + // the number goes under its tab's name
      // a card with no buttons keeps the height of its neighbours with its content in the middle, not an empty strip below
      'html body #offerRows > .oc{align-content:center !important;}' +
      // DASHBOARD "TODAY" (owner 2026-12-12): the whole product name, and each section title on one line with its count at the end
      'html body .tdk .oc-meta h3,html body .tdk .oc-meta .sub{max-height:none !important;overflow:visible !important;}' +
      'html body .tdk .cl-bar{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:10px !important;text-align:left !important;}' +
      'html body .tdk .cl-bar .t{flex:1 1 auto !important;min-width:0;text-align:left !important;}' +
      'html body .tdk .cl-bar .who{flex:0 0 auto !important;white-space:nowrap !important;}' +
      // the pinned search has round corners: it reads as part of the page, not as a black strip
      'html body .bt-pin{border-radius:16px !important;}' +
      // QUOTES → MESSAGING: inside a client's card every part is label on top, content under it, to the left; the two send buttons share one line
      'html body table.bt-stack tr:has(.rq-sheet-actions) > td:not([data-first]){flex-direction:column !important;align-items:stretch !important;gap:6px !important;text-align:left !important;}' +
      'html body table.bt-stack tr:has(.rq-sheet-actions) > td:not([data-first])::before{max-width:none !important;}' +
      // same left edge as the client's name, and the label always on its own line
      'html body #qm_rows table.bt-stack tr > td:not([data-first]){padding-left:14px !important;padding-right:14px !important;flex-direction:column !important;align-items:stretch !important;text-align:left !important;}' +
      'html body table.bt-stack tr .rq-sheet-actions{display:flex !important;gap:8px !important;width:100% !important;}' +
      'html body table.bt-stack tr .rq-sheet-actions .wa-btn{flex:1 1 0 !important;min-height:44px !important;display:inline-flex !important;align-items:center !important;justify-content:center !important;}' +
      'html body .oc-meta .info > *,html body .oc-meta .loc span,html body .oc-meta .adu{display:block !important;white-space:nowrap !important;overflow:hidden !important;text-overflow:ellipsis !important;max-width:100% !important;min-width:0;}' +
      'html body .tdk .oc-meta h3{white-space:normal !important;max-height:2.55em;overflow:hidden !important;line-height:1.25 !important;text-overflow:clip !important;}' +
      'html body .tdk .oc-meta .sub{white-space:normal !important;max-height:2.6em;overflow:hidden !important;text-overflow:clip !important;}' +
      'html body .tdk .oc.tdk-card.thin{min-height:170px;}html body .tdk .oc.tdk-card.thin .who{flex-wrap:nowrap !important;overflow:hidden !important;}' +
      'html body .tdl{min-height:176px;}' +
      'html body .tdo-cs{max-width:100% !important;min-width:0 !important;flex-wrap:wrap !important;box-sizing:border-box;}' +
      'html body .oc-meta .loc{display:block !important;}' +
      'html body .oc-meta .loc > *{white-space:nowrap !important;overflow:hidden !important;text-overflow:ellipsis !important;display:block;max-width:100%;}' +
      // THE TOOLBAR OF EVERY LIST IS THE SAME (owner 2026-12-12: "texto fuera de imagenes, errores"): the search text sits in the middle of its field (it was cut at the bottom edge), the segmented control is a full-width line with buttons as tall as it, and the filters stack one per line with search and its toggle together.
      'html body input[placeholder*="Search" i],html body .of-search-input,html body .st-search-input{height:44px !important;min-height:44px !important;line-height:normal !important;padding-top:0 !important;padding-bottom:0 !important;box-sizing:border-box !important;}' +
      'html body .cu-search-wrap,html body .pd-search-wrap,html body .pl-search-wrap,html body .pv-search-wrap,html body .of-search-wrap,html body .st-search-wrap{flex:0 0 auto !important;height:auto !important;min-height:0 !important;width:100% !important;max-width:none !important;box-sizing:border-box !important;}' +
      'html body .cu-search-wrap > input,html body .pd-search-wrap > input,html body .pl-search-wrap > input,html body .pv-search-wrap > input,html body .of-search-wrap > input,html body .st-search-wrap > input,html body input[placeholder*="Search" i]{display:block !important;}' +
      'html body .bt-toolbar > *{flex:0 0 auto !important;}' +
      'html body .bt-toolbar,html body .bt-toolbar > *,html body .bt-chips{max-width:100% !important;min-width:0 !important;box-sizing:border-box;}' +
      'html body .seg-control{width:100% !important;height:44px !important;box-sizing:border-box !important;}' +
      'html body .seg-control .seg-btn{min-height:0 !important;height:100% !important;font-size:14px !important;}' +
      'html body .bt-toolbar{display:flex !important;flex-direction:column !important;align-items:stretch !important;gap:8px !important;}' +
      'html body .bt-toolbar > .bt-range{width:100% !important;box-sizing:border-box !important;}' +
      'html body #offerRows .oc.of .acts:empty,html body #offerRows .oc.of .oc-meta:empty{display:none !important;}' +
      // THE LIST CARDS OF CLIENTS, PLANTS, PRODUCTS AND LOGISTICS FOLLOW THE SAME THREE SLOTS AS OFFERS AND QUOTES (owner 2026-12-11): box · logo · box on the first line, then the name and the facts, then the buttons.
      '@media (max-width:900px){html body .oc:not(.thin):not(.loc){grid-template-columns:92px minmax(0,1fr) 92px !important;grid-template-areas:"pu lg del" "meta meta meta" "btns btns btns" !important;gap:10px !important;padding:12px !important;align-items:center !important;}' +
      'html body .oc:not(.thin):not(.loc) > .oc-tk.p{grid-area:pu !important;}html body .oc:not(.thin):not(.loc) > .oc-tk.d{grid-area:del !important;}' +
      'html body .oc:not(.thin):not(.loc) > .logo,html body .oc:not(.thin):not(.loc) > .lg{grid-area:lg !important;justify-self:stretch !important;width:100% !important;max-width:100% !important;min-width:0 !important;}' +
      'html body .oc:not(.thin):not(.loc) > .oc-meta{grid-area:meta !important;}html body .oc:not(.thin):not(.loc) > .btns{grid-area:btns !important;}' +
      'html body .oc:not(.thin):not(.loc) .oc-box{width:92px !important;}}' +
      '.bt-pin{position:sticky !important;top:52px;z-index:240;padding:8px 0 8px !important;margin-top:0 !important;margin-bottom:8px !important;background:linear-gradient(rgba(6,20,43,.97),rgba(6,20,43,.9));-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);}' +
      '.bt-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding:2px 0 10px;margin:0;}' +
      '.bt-chips::-webkit-scrollbar{display:none;}' +
      '.bt-chip{flex:0 0 auto;min-height:40px;padding:0 16px;border-radius:99px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#b9c9e6;font:600 14px Inter,system-ui,sans-serif;white-space:nowrap;cursor:pointer;}' +
      '.bt-chip.on{background:rgba(90,170,255,.22);border-color:#5AAAFF;color:#fff;}' +
      '.bt-skel{color:transparent !important;min-height:260px;border-radius:18px;background:linear-gradient(90deg,rgba(255,255,255,.05),rgba(255,255,255,.14),rgba(255,255,255,.05)) 0 0 / 200% 100%;animation:btShimmer 1.1s linear infinite;-webkit-mask:repeating-linear-gradient(#000 0 84px,transparent 84px 96px);mask:repeating-linear-gradient(#000 0 84px,transparent 84px 96px);text-indent:-9999px;overflow:hidden;}' +
      '@keyframes btShimmer{to{background-position:-200% 0}}' +
      '#btPtr{position:fixed;left:50%;top:58px;transform:translate(-50%,-70px);opacity:0;visibility:hidden;z-index:320;padding:8px 16px;border-radius:99px;background:#103a73;border:1px solid #5AAAFF;color:#fff;font:600 13px Inter,system-ui,sans-serif;transition:transform .18s;pointer-events:none;white-space:nowrap;}' +
      '#btPtr.on{transform:translate(-50%,0);opacity:1;visibility:visible;}';
    document.head.appendChild(st);
    var inWin = function(el){ for (var e = el; e && e !== document.body; e = e.parentElement) { var id = e.id || ''; if (/Overlay$/.test(id) || id === 'btMoreSheet') return true; var cs = getComputedStyle(e); if (cs.position === 'fixed' && e !== el) return true; } return false; };
    var vis = function(e){ var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    var pinned = false;
    var pinSearch = function(){
      if (pinned && document.querySelector('.bt-pin')) return;
      var inp = [].slice.call(document.querySelectorAll('input[type=text],input[type=search],input:not([type])')).filter(function(i){ return vis(i) && /^search/i.test(i.placeholder || '') && !inWin(i) && !i.closest('header'); })[0];
      if (!inp) return;
      var el = inp.parentElement, bar = el;
      for (var k = 0; k < 3 && el && el.parentElement && el.parentElement !== document.body; k++) { var pw = el.parentElement.getBoundingClientRect().width; if (el.getBoundingClientRect().width >= pw * 0.9 || k === 0) bar = el; el = el.parentElement; if (el.getBoundingClientRect().width >= pw * 0.98) break; }
      bar.classList.add('bt-pin'); pinned = true;
    };
    var chipify = function(){
      [].slice.call(document.querySelectorAll('select')).forEach(function(sel){
        var wrap = sel.closest('.bt-select-wrap'), shown = wrap || sel;
        if (sel.__btChips || !vis(shown) || inWin(shown) || sel.closest('header') || sel.closest('form') || sel.options.length < 2 || sel.options.length > 8) return;
        var box = document.createElement('div'); box.className = 'bt-chips'; box.setAttribute('role', 'tablist');
        var draw = function(){ box.innerHTML = ''; [].forEach.call(sel.options, function(o, i){ var b = document.createElement('button'); b.type = 'button'; b.className = 'bt-chip' + (i === sel.selectedIndex ? ' on' : ''); b.textContent = o.text; b.addEventListener('click', function(){ sel.selectedIndex = i; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); draw(); }); box.appendChild(b); }); };
        draw(); sel.__btChips = true; shown.parentNode.insertBefore(box, shown.nextSibling); shown.style.setProperty('display', 'none', 'important');
        sel.addEventListener('change', draw);
      });
    };
    var skel = function(){
      [].slice.call(document.querySelectorAll('div,p,td,span')).forEach(function(e){
        if (e.children.length || inWin(e)) return;
        var t = (e.textContent || '').trim();
        if ((/^loading[\s.…]*$/i.test(t) || (e.classList.contains('empty') && /^loading[^]{0,40}…$/i.test(t))) && vis(e)) e.classList.add('bt-skel'); else if (e.classList.contains('bt-skel') && !/^loading/i.test(t)) e.classList.remove('bt-skel');
      });
    };
    var run = function(){ try { pinSearch(); chipify(); skel(); } catch (e) {} };
    var t; var again = function(){ clearTimeout(t); t = setTimeout(run, 200); };
    var start = function(){ run(); setTimeout(run, 1500); setTimeout(run, 4000); new MutationObserver(again).observe(document.body, { childList: true, subtree: true }); };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
    // pull the page down from the top to refresh it
    var ptr = document.createElement('div'); ptr.id = 'btPtr'; ptr.textContent = 'Release to refresh'; document.addEventListener('DOMContentLoaded', function(){ document.body.appendChild(ptr); });
    if (document.body) document.body.appendChild(ptr);
    var y0 = null, pulled = 0;
    document.addEventListener('touchstart', function(e){ y0 = (window.pageYOffset <= 0 && e.touches[0] && !document.querySelector('html.bt-sheet-open') && !e.target.closest('[id$="Overlay"], .bt-chips, .stats-row, .tab-row, input, select, textarea')) ? e.touches[0].clientY : null; pulled = 0; }, { passive: true });
    document.addEventListener('touchmove', function(e){ if (y0 == null) return; pulled = e.touches[0].clientY - y0; ptr.classList.toggle('on', pulled > 90); }, { passive: true });
    document.addEventListener('touchend', function(){
      if (y0 != null && pulled > 90) { ptr.textContent = 'Refreshing…'; ptr.classList.add('on'); var b = [].slice.call(document.querySelectorAll('button,a')).filter(function(x){ return vis(x) && /refresh/i.test((x.getAttribute('aria-label') || '') + ' ' + (x.getAttribute('title') || '') + ' ' + (x.id || '')); })[0]; if (b) { b.click(); setTimeout(function(){ ptr.classList.remove('on'); ptr.textContent = 'Release to refresh'; }, 1200); } else location.reload(); }
      else ptr.classList.remove('on');
      y0 = null; pulled = 0;
    }, { passive: true });
  })();

  // AN X ON EVERY WINDOW (phone; owner 2026-12-11: "no tengo x para salir de cada ventana"): any full-screen window that shows no close control of its own gets one, top right, 44 px; it uses the window's own close button when it has one, else Escape, else hides it.
  (function(){
    if (!window.matchMedia || !matchMedia('(max-width: 760px)').matches) return;
    var st = document.createElement('style');
    st.textContent = '.bt-x{position:fixed;top:10px;right:10px;width:44px;height:44px;border-radius:50%;border:1.5px solid rgba(90,170,255,.75);background:rgba(10,37,71,.92);color:#fff;font:600 20px/1 Inter,sans-serif;display:grid;place-items:center;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent;}';
    document.head.appendChild(st);
    var SKIP = /^(btTabBar|btMoreSheet|authGate|btBoot)$/;
    var isWin = function(el){
      if (!el || el.nodeType !== 1 || SKIP.test(el.id) || el.classList.contains('bt-x')) return false;
      var cs = getComputedStyle(el); if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') return false;
      var r = el.getBoundingClientRect(); if (r.width < innerWidth * 0.8 || r.height < innerHeight * 0.6) return false;
      if ((parseInt(cs.zIndex, 10) || 0) < 400) return false;
      if (el.querySelector('.confirm-box, .auth-box, .toast')) return false;
      return true;
    };
    var closeSel = '[aria-label*="lose" i], .close, [class*="close" i], [onclick*="lose"], [class*="back" i][onclick]';
    var hasOwnX = function(el){ return [].some.call(el.querySelectorAll(closeSel), function(c){ var r = c.getBoundingClientRect(); return r.width >= 24 && r.height >= 24 && r.top < 140 && r.right > innerWidth - 150 && getComputedStyle(c).visibility !== 'hidden'; }); };
    var scan = function(){
      [].slice.call(document.body.children).forEach(function(el){
        var x = el.__btx;
        if (isWin(el) && !hasOwnX(el)) {
          if (!x) {
            x = document.createElement('button'); x.type = 'button'; x.className = 'bt-x'; x.setAttribute('aria-label', 'Close'); x.textContent = '\u2715';
            x.style.zIndex = String((parseInt(getComputedStyle(el).zIndex, 10) || 400) + 1);
            x.addEventListener('click', function(e){
              e.stopPropagation();
              var own = el.querySelector(closeSel); if (own) { own.click(); return; }
              document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
              setTimeout(function(){ if (isWin(el)) el.style.display = 'none'; }, 60);
            });
            document.body.appendChild(x); el.__btx = x;
          }
        } else if (x) { x.remove(); el.__btx = null; }
      });
    };
    var t; var again = function(){ clearTimeout(t); t = setTimeout(scan, 150); };
    var start = function(){ new MutationObserver(again).observe(document.body, { attributes: true, childList: true, attributeFilter: ['style', 'class'], subtree: false }); setInterval(scan, 1500); };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  })();

  // "Enable notifications" (user 2026-10-05, OS added to the iPhone home screen): iPhone only lets a page ask for
  // notification permission after a tap, so the automatic ask on login (orders/offers) never reached the phone.
  // Shown only where push works and this device hasn't answered yet; the tap asks, subscribes and saves the device
  // through push-subscribe (upsert on endpoint, safe to repeat).
  var VAPID_PUBLIC_KEY = 'BF6sg1hoRI0lW7rnTtrq0OjNTpx1QXWd775B30addUWlvqkJIsBuWZaB9mG-zvsIZ9C-cCP2Penh-eUxZTAFmiI';
  if (chip && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && Notification.permission === 'default') {
    var nb = document.createElement('button');
    nb.type = 'button';
    nb.className = 'hdr-notify';
    nb.textContent = 'Enable notifications';
    css.textContent += '.hdr-notify{font-family:"Space Grotesk",sans-serif;font-size:11px;font-weight:700;color:#fff;background:rgba(232,181,76,.18);border:1px solid rgba(232,181,76,.6);border-radius:999px;padding:3px 9px;cursor:pointer;white-space:nowrap;margin-right:2px;}' +
      '.hdr-notify:hover{background:rgba(232,181,76,.3);}';
    nb.addEventListener('click', function(){
      nb.disabled = true;
      Notification.requestPermission().then(function(permission){
        if (permission !== 'granted') { nb.remove(); return; }
        return navigator.serviceWorker.register('/sw.js').then(function(){ return navigator.serviceWorker.ready; }).then(function(reg){
          return reg.pushManager.getSubscription().then(function(sub){
            if (sub) return sub;
            var b64 = VAPID_PUBLIC_KEY + '='.repeat((4 - VAPID_PUBLIC_KEY.length % 4) % 4);
            var raw = atob(b64.replace(/-/g, '+').replace(/_/g, '/'));
            var key = new Uint8Array(raw.length);
            for (var i = 0; i < raw.length; i++) key[i] = raw.charCodeAt(i);
            return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
          });
        }).then(function(sub){
          var j = sub.toJSON();
          return callApi('push-subscribe', { actor: currentActor(), endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth });
        }).then(function(){ nb.remove(); });
      }).catch(function(e){
        nb.disabled = false;
        if (window.btAlert) btAlert('Notifications could not be enabled: ' + e.message); else alert('Notifications could not be enabled: ' + e.message);
      });
    });
    chip.insertBefore(nb, chip.firstChild);
  }

  if (!badge || !avatar) return;
  function sync(){
    var t = (badge.textContent || '').trim();
    var parts = t.split('@');
    avatar.textContent = !t ? '' : (parts.length === 2 && parts[0] && parts[1]) ? (parts[0][0] + parts[1][0]).toUpperCase() : t.slice(0, 2).toUpperCase();
    if (chip) chip.title = t;
  }
  new MutationObserver(sync).observe(badge, { childList: true, characterData: true, subtree: true });
  sync();
})();

// A READ NEVER HANGS THE SCREEN (owner 2026-10-26: "ni today ni monday ni nada carga"). The server sometimes lets ONE request hang (a database connection that died while the function was idle: about 1 in 8 calls of
// `messaging`, measured 2026-10-26), and a screen that waits for it stays on "Loading…" for ever. A READ that is silent for 6 s is asked a second time (and a third at 14 s) without cancelling the first; the first answer wins.
// ONLY reads are retried (the list below); a write is sent exactly once, exactly as before. callApi in every page calls this instead of fetch.
var btMqHigh = [], btMqLow = [], btMqBusy = false;
function btMqPump(){
  if (btMqBusy) return;
  var job = btMqHigh.shift() || btMqLow.shift(); if (!job) return;
  btMqBusy = true; var freed = false;
  var free = function(){ if (freed) return; freed = true; btMqBusy = false; btMqPump(); };
  var wd = setTimeout(free, 60000); // a call that never answers must not hold the line for ever
  job.run().then(function(v){ clearTimeout(wd); free(); job.res(v); }, function(e){ clearTimeout(wd); free(); job.rej(e); });
}
function btMqEnqueue(run, high){ return new Promise(function(res, rej){ (high ? btMqHigh : btMqLow).push({ run: run, res: res, rej: rej }); btMqPump(); }); }
function btFetchOnce(url, opts, read){
  if (!read) return fetch(url, opts);
  // A READ is asked again WITHOUT cancelling the first ask (a slow answer on a busy machine still counts, a hung one is covered): the second ask goes out after 6 s of silence, the third after 14 s, and the first answer
  // that comes back is the one used. Cancelling at a fixed time (the first version, 8 s) broke the real screen on a busy machine: a slow but healthy read was cancelled and never loaded.
  return new Promise(function(resolve, reject){
    var launched = 0, pending = 0, done = false, timers = [];
    function finish(){ done = true; timers.forEach(clearTimeout); }
    function launch(){
      if (done || launched >= 3) return;
      launched++; pending++;
      // a 5xx answer (the platform's 504 in front of a function that was cold: owner 2026-10-27, Today "Error calling API: 504") is asked again too; if all three asks end in 5xx the last one is the answer
      fetch(url, opts).then(function(r){
        if (done) return;
        if (r.status >= 500 && launched < 3) { pending--; launch(); return; }
        finish(); resolve(r);
      }, function(e){
        pending--;
        if (done) return;
        if (launched < 3) launch(); else if (pending === 0) { finish(); reject(e); }
      });
    }
    launch();
    timers.push(setTimeout(launch, 6000), setTimeout(launch, 14000));
  });
}
// MESSAGING ONE AT A TIME (owner 2026-10-26, reproduced: three calls at once = two of them hang for ever). The function has ONE database connection and two requests at once on it hang in the pooler's transaction mode, so the
// page sends its `messaging` calls one after the other, the reads (list, weekly_summary) before the drafts. Nothing else changes.
window.btFetch = async function(url, opts){
  var fn = '', b = {};
  try { fn = String(url).split('/functions/v1/')[1].split('?')[0]; } catch (e) {}
  try { b = JSON.parse((opts && opts.body) || '{}') || {}; } catch (e) {}
  var read = fn === 'dashboard-summary'
    || (/-search$/.test(fn) && fn !== 'sent-offers-search') // every other search only reads (checked 2026-10-26: none of them writes)
    || (fn === 'customer-product-signal' && !b.log_notification)
    || (fn === 'messaging' && (b.action === 'list' || b.action === 'weekly_summary'))
    || (fn === 'sent-offers-search' && b.offer_sheet && (b.offer_sheet.action === 'list' || b.offer_sheet.action === 'get'))
    || (fn === 'sent-offers-search' && !b.offer_sheet && !b.funnel); // the offers list itself only reads: "Who asked for it?" waited on it for ever (owner 2026-12-08)
  // A RECORD NEVER HANGS EITHER (owner 2026-11-09: "TIENEN QUE FUNCIONAR"): the two writes that only RECORD something that already happened — the message record (`messaging` send) and "Yes, sent" (`sent-offers-create` confirm) —
  // carry an idempotency_key and the server answers a repeat with the first one's result (insert … on conflict do nothing; only a draft changes), so a second ask is safe: they are asked again like a read (6 s, 14 s, the first
  // answer wins). Every other write is still sent exactly once.
  var record = !!b.idempotency_key && ((fn === 'messaging' && b.action === 'send') || (fn === 'sent-offers-create' && b.action === 'confirm'));
  // The record of a send goes FIRST IN LINE (2026-11-09, measured in the server logs: the Messaging tab asks the AI to write a message for every client — `compose`, 10 to 68 s each — one at a time in this same line, and the
  // record of Cervantes' email waited behind about ten of them: 2.5 minutes). A record never waits behind the background writing; it only waits for the one call already running.
  if (fn === 'messaging') return btMqEnqueue(function(){ return btFetchOnce(url, opts, read || record); }, read || record);
  return btFetchOnce(url, opts, read || record);
};

// THE BOS LOGO (owner 2026-12-19: "de hoy en adelante el sistema se llama BOS" · "ejecuta k3"): BOS in thin round letters with a blue O, a gold hairline and the full name on three lines,
// on every screen of the OS. On a computer the logo, the modules and the account chip share ONE line, the modules centred; a window too narrow for that keeps the two-line header of 2026-12-13.
(function(){
  if (typeof document === 'undefined' || !document.querySelector || !document.head) return; // the protected tests run this file without a page
  var font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=Jost:wght@300&text=BOS&display=block'; // only the three letters of the mark
  document.head.appendChild(font);
  var st = document.createElement('style');
  st.textContent =
    '.bt-bos{display:flex;align-items:center;height:40px;}.bt-bos svg{display:block;overflow:visible;height:40px;flex:0 0 auto;}.bt-bos-mark{width:98.3px;}.bt-bos-name{width:79.7px;margin-left:9.1px;font-family:"Space Grotesk",sans-serif;}' +
    '@media (min-width:761px){' +
      'html body header::after{display:none;}' + // no gold line under the header (owner 2026-12-19: "esa raya amarilla de borde no me gusta")
      'html body header.bt-one-row{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;column-gap:20px;padding-top:30px;padding-bottom:30px;}' +
      'html body header.bt-one-row .top-row{grid-column:1;grid-row:1;justify-self:start;min-height:0;}' +
      'html body header.bt-one-row .top-row > a{position:static !important;transform:none !important;display:block;}' +
      'html body header.bt-one-row .nav-row{grid-column:2;grid-row:1;justify-self:center;margin-top:0;flex-wrap:nowrap;gap:2px;}' +
      'html body header.bt-one-row.bt-tight{grid-template-columns:auto 1fr auto;}' + // the sides differ too much to mirror: the modules centre between logo and account
      'html body header.bt-one-row .nav-pill{padding:7px 9px;}' +
      'html body header.bt-one-row #userChip{grid-column:3;grid-row:1;justify-self:end;position:static !important;transform:none !important;}' +
    '}' +
    // an order's date box on a phone keeps its whole words ("LOAD STATUS", "DELIVERS TUE" were cut at 94 px)
    '@media (max-width:760px){html body #statusCards .oc.thin .oc-box .k,html body #statusCards .oc.thin .oc-box .m,html body #orderDetailBox .oc-box .k,html body #orderDetailBox .oc-box .m{letter-spacing:0 !important;gap:2px !important;}html body #statusCards .oc.thin .oc-box .m,html body #orderDetailBox .oc-box .m{white-space:normal !important;}html body #statusCards .oc.thin .oc-rl .oc-box,html body #statusCards .oc.thin .oc-box.act{height:auto !important;min-height:58px;}}' +
    // the narrowest phones (320 px): the date box, the client's name, the plant prices and the big total fit instead of being cut
    '@media (max-width:360px){html body #statusCards .oc.thin .oc-box .d,html body #orderDetailBox .oc-box .d{font-size:16px !important;}' +
      'html body #statusCards .oc.thin .oc-box .k,html body #statusCards .oc.thin .oc-box .m{white-space:normal !important;}' +
      'html body #statusCards .oc.thin .oc-meta h3,html body #orderDetailBox .oc-meta h3{white-space:normal !important;flex-wrap:wrap !important;}html body .oc-meta h3 .nm{white-space:normal !important;}' +
      'html body .pd-chip .pd-pr{font-size:13px !important;letter-spacing:-.02em;}html body #pipelineStats .stat-value{font-size:13px !important;letter-spacing:-.03em;}}' +
    // the phone app bar keeps only the mark: the bar is for the work
    '@media (max-width:760px){html body header .bt-bos,html body header .bt-bos svg{height:24px;}html body header .bt-bos-mark{width:59px;}html body header .bt-bos-name{display:none;}}';
  document.head.appendChild(st);
  var blue = '#5AAAFF';
  var logo = '<span class="bt-bos" role="img" aria-label="BOS — BuenTrade Operating System">' +
    '<svg class="bt-bos-mark" viewBox="0 0 172 70" aria-hidden="true"><text x="0" y="70" font-family="Jost, sans-serif" font-size="100" font-weight="300" letter-spacing="-4" fill="#fff">B<tspan fill="' + blue + '">O</tspan>S</text></svg>' +
    '<svg class="bt-bos-name" viewBox="0 0 139.5 70" aria-hidden="true"><rect x="0" y="0" width="2" height="70" fill="#E8B54C" opacity=".8"/>' +
    '<g font-size="22" font-weight="600" letter-spacing="1" fill="#fff"><text x="17" y="15.4">Buen<tspan fill="' + blue + '">Trade</tspan></text><text x="17" y="42.7"><tspan fill="' + blue + '">O</tspan>perating</text><text x="17" y="70"><tspan fill="' + blue + '">S</tspan>ystem</text></g></svg></span>';
  var mount = function(){
    var hdr = document.querySelector('header'), word = hdr && hdr.querySelector('.brand-word');
    if (!word) return;
    word.innerHTML = logo;
    var nav = hdr.querySelector('.nav-row'), brand = hdr.querySelector('.top-row > a'), chip = document.getElementById('userChip');
    if (!nav || !brand || !chip || !window.matchMedia) return;
    // one line only when it truly fits: centred on the page when both sides can mirror the wider one, else centred between logo and account
    var fit = function(){
      if (!matchMedia('(min-width:761px)').matches) { hdr.classList.remove('bt-one-row', 'bt-tight'); return; }
      hdr.classList.add('bt-one-row');
      hdr.classList.remove('bt-tight');
      var links = nav.children, wide = 0;
      for (var i = 0; i < links.length; i++) wide += links[i].offsetWidth;
      wide += 2 * Math.max(0, links.length - 1);
      var s = getComputedStyle(hdr), room = hdr.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      if (wide + 2 * Math.max(brand.offsetWidth, chip.offsetWidth) + 40 <= room) return;
      if (wide + brand.offsetWidth + chip.offsetWidth + 40 <= room) hdr.classList.add('bt-tight');
      else hdr.classList.remove('bt-one-row');
    };
    fit();
    window.addEventListener('resize', fit);
    if (window.ResizeObserver) { // the chip grows when view-as, the bell or "Enable notifications" arrive; a profile hides modules
      var watch = new ResizeObserver(fit); watch.observe(chip);
      for (var k = 0; k < nav.children.length; k++) watch.observe(nav.children[k]);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  };
  if (document.querySelector('header')) mount(); else if (document.addEventListener) document.addEventListener('DOMContentLoaded', mount);
})();

// DARK SCROLLBARS (owner 2026-11-23: "esos scrolls están muy feos"): every scroll box of every page uses a thin BuenTrade-blue bar on a transparent track instead of the OS's white one. A page's own scrollbar rule (more specific) still wins.
(function(){
  if (typeof document === 'undefined') return; // the protected tests run this file without a page
  var s = document.createElement('style'); s.id = 'bt-dark-scroll';
  s.textContent = '*{scrollbar-width:thin;scrollbar-color:rgba(90,170,255,.4) transparent;}'
    + '*::-webkit-scrollbar{width:9px;height:9px;}*::-webkit-scrollbar-track{background:transparent;}'
    + '*::-webkit-scrollbar-thumb{background:rgba(90,170,255,.4);border-radius:8px;border:2px solid transparent;background-clip:padding-box;}'
    + '*::-webkit-scrollbar-thumb:hover{background:rgba(90,170,255,.65);background-clip:padding-box;}*::-webkit-scrollbar-corner{background:transparent;}';
  (document.head || document.documentElement).appendChild(s);
})();

// A CUSTOMER LOGO DRAWN IN WHITE IS NEVER LOST ON A WHITE TILE (owner 2026-12-08: "hay muchos con errores con blancos"): on every screen, a see-through logo whose ink is mostly white sits on navy.
(function () {
  if (typeof document === 'undefined' || !document.addEventListener) return;
  const NAVY = '#0F2149';
  // px = the logo shrunk to 40×40 (r,g,b,a…). See-through enough to need a ground, and more than half of what is drawn is white.
  function btLogoNeedsNavy(px) {
    let ink = 0, light = 0, clear = 0;
    for (let i = 0; i < px.length; i += 4) { if (px[i + 3] < 40) { clear++; continue; } ink++; if (px[i] > 225 && px[i + 1] > 225 && px[i + 2] > 225) light++; }
    return clear > 200 && ink > 0 && light / ink > .5;
  }
  window.btLogoNeedsNavy = btLogoNeedsNavy;
  document.addEventListener('load', (e) => {
    const img = e.target;
    if (!img || img.tagName !== 'IMG' || String(img.src).indexOf('/customer-logos/') < 0) return;
    const probe = new Image(); probe.crossOrigin = 'anonymous';
    probe.onload = () => { try {
      const c = document.createElement('canvas'); c.width = c.height = 40; const x = c.getContext('2d'); x.drawImage(probe, 0, 0, 40, 40);
      const navy = btLogoNeedsNavy(x.getImageData(0, 0, 40, 40).data);
      img.style.background = navy ? NAVY : '';
      if (navy) img.style.borderRadius = 'inherit';
    } catch (err) { /* the tile stays as it was */ } };
    probe.src = img.src + (img.src.indexOf('?') >= 0 ? '&' : '?') + 'probe=1';
  }, true);
})();

// LOADING LIKE AN APP (owner 2026-12-12: "aplicale las mejores practicas de carga de pantallas") — phone only, once for every screen:
// while the sign-in answers there is a spinner instead of an empty page (after 10 s, a reload button), and a thin bar on top moves while data is on its way. No words, no cached prices.
(function(){
  if (typeof window === 'undefined' || typeof document === 'undefined' || !window.matchMedia || !matchMedia('(max-width: 760px)').matches || window.self !== window.top || /(?:^|[?&])embed=1/.test(location.search)) return;
  var st = document.createElement('style');
  st.textContent =
    '#btBar{position:fixed;left:0;top:0;height:3px;width:100%;z-index:10001;pointer-events:none;opacity:0;transition:opacity .2s;background:linear-gradient(90deg,transparent,#5AAAFF,transparent) 0 0 / 50% 100% no-repeat;}' +
    '#btBar.on{opacity:1;animation:btBarRun 1s linear infinite;}' +
    '@keyframes btBarRun{from{background-position:-100% 0}to{background-position:200% 0}}' +
    '#btBoot{position:fixed;inset:0;z-index:9998;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;background:#0B2545;}' +
    '#btBoot i{width:38px;height:38px;border-radius:50%;border:3px solid rgba(90,170,255,.25);border-top-color:#5AAAFF;animation:btBootSpin .8s linear infinite;}' +
    '#btBoot button{width:56px;height:56px;border-radius:50%;border:1px solid #5AAAFF;background:#103a73;color:#fff;font-size:26px;cursor:pointer;}' +
    '#btBoot button[hidden]{display:none;}' +
    '@keyframes btBootSpin{to{transform:rotate(360deg)}}' +
    '@media (prefers-reduced-motion: reduce){#btBar.on,#btBoot i{animation-duration:3s;}}';
  (document.head || document.documentElement).appendChild(st);

  var open = 0, bar = null, show = null, giveUp = null;
  var paint = function(){
    if (!bar && document.body) { bar = document.createElement('div'); bar.id = 'btBar'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar); }
    if (!bar) return;
    clearTimeout(show); clearTimeout(giveUp);
    if (open > 0) { show = setTimeout(function(){ bar.classList.add('on'); }, 150); giveUp = setTimeout(function(){ bar.classList.remove('on'); }, 20000); }
    else bar.classList.remove('on');
  };
  var real = window.btFetch;
  if (real) window.btFetch = function(url, opts){
    var background = false; // the Messaging drafts the AI writes behind the screen take up to a minute each: nobody is waiting for them
    try { background = JSON.parse((opts && opts.body) || '{}').action === 'compose'; } catch (e) {}
    var p = real(url, opts);
    if (!background) { open++; paint(); var end = function(){ open--; paint(); }; p.then(end, end); }
    return p;
  };

  var boot = function(){
    var gate = document.getElementById('authGate'), app = document.getElementById('appContent');
    if (!gate || !app) return;
    var seen = function(){ return getComputedStyle(gate).display !== 'none' || getComputedStyle(app).display !== 'none'; };
    if (seen()) return;
    var box = document.createElement('div'); box.id = 'btBoot'; box.setAttribute('role', 'status'); box.setAttribute('aria-label', 'Loading');
    box.innerHTML = '<i></i><button type="button" aria-label="Reload" hidden>\u21BB</button>';
    document.body.appendChild(box);
    var again = box.querySelector('button'); again.addEventListener('click', function(){ location.reload(); });
    var slow = setTimeout(function(){ again.hidden = false; }, 10000);
    var tick = setInterval(function(){ if (seen()) { clearInterval(tick); clearTimeout(slow); box.remove(); } }, 150);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

// THE BLACK AND GOLD WAVE BAR (owner 2026-12-12, approved on mockups/barra-1-negra-v2.html: "Sí, ponla") — phone only, dresses the existing bottom bar: same five places, same links, same behaviour. Simple on purpose ("sencillo pero bonito"):
// a flat dark bar with one fine gold line, a smooth dip under the module you are on and a gold ball that travels there; slide a finger along it to choose.
(function(){
  if (typeof window === 'undefined' || typeof document === 'undefined' || !window.matchMedia || !matchMedia('(max-width: 760px)').matches || window.self !== window.top || /(?:^|[?&])embed=1/.test(location.search)) return;
  var st = document.createElement('style'); st.id = 'bt-wave';
  var FONT = '-apple-system,"SF Pro Text",Inter,system-ui,sans-serif';
  st.textContent =
    'html body.bt-has-tabbar{padding-bottom:calc(96px + env(safe-area-inset-bottom)) !important;}' +
    'html body #btTabBar:not([hidden]){left:0;right:0;bottom:0;padding:0 0 env(safe-area-inset-bottom);background:none;border:0;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none;height:calc(74px + env(safe-area-inset-bottom));view-transition-name:bt-bar;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;}' +
    'html body #btTabBar::before{content:none;}' +
    '.bt-wave{position:absolute;left:0;bottom:0;width:100%;height:calc(100px + env(safe-area-inset-bottom));overflow:visible;pointer-events:none;}' +
    '.bt-ball{position:absolute;left:0;bottom:calc(45px + env(safe-area-inset-bottom));width:58px;height:58px;margin-left:-29px;border-radius:50%;display:grid;place-items:center;pointer-events:none;z-index:2;color:#15100a;background:linear-gradient(180deg,#f7d58c,#dca63f);box-shadow:inset 0 1px 0 rgba(255,255,255,.65),inset 0 -2px 4px rgba(110,72,0,.25),0 10px 20px -8px rgba(232,181,76,.55),0 4px 10px rgba(0,0,0,.35);}' +
    '.bt-ball svg{width:27px;height:27px;stroke-width:2.1;}' +
    'html body #btTabBar .bt-tab{position:relative;z-index:1;height:74px;justify-content:flex-end;gap:5px;padding:0 0 12px;border-radius:0;background:none;color:#aab0bc;font:600 max(10px,min(11.5px,3.05vw))/1.1 ' + FONT + ';letter-spacing:-.1px;}' +
    'html body #btTabBar .bt-tab span{min-height:0;white-space:nowrap;overflow-wrap:normal;max-width:none;}' +
    'html body #btTabBar .bt-tab svg{width:25px;height:25px;stroke-width:1.9;transition:opacity .18s,transform .3s;}' +
    'html body #btTabBar .bt-tab.bt-lit{color:#f4cd7c;font-weight:700;}' +
    'html body #btTabBar .bt-tab.bt-lit svg{opacity:0;transform:translateY(-16px);}' +
    'html body #btTabBar .bt-tab:active{background:none;}' +
    // "More": the same dark panel with its gold line; the four places in round buttons, the rest as plain lines
    'html body #btMoreSheet .bt-more-panel{background:#111317;border-top:1px solid rgba(232,181,76,.55);border-radius:26px 26px 0 0;box-shadow:0 -18px 40px rgba(0,0,0,.45);padding:12px 12px calc(108px + env(safe-area-inset-bottom));}' +
    'html body #btMoreSheet .bt-more-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:12px 4px;}' +
    'html body #btMoreSheet .bt-more-item{flex-direction:column;justify-content:flex-start;gap:9px;min-height:0;padding:4px 0;border:0;border-radius:0;background:none;color:#fff;font:600 12.5px ' + FONT + ';letter-spacing:-.1px;}' +
    'html body #btMoreSheet .bt-more-item svg{width:60px;height:60px;padding:17px;box-sizing:border-box;border-radius:50%;background:#1b1e24;border:1px solid rgba(232,181,76,.28);}' +
    'html body #btMoreSheet .bt-more-item.on{color:#f4cd7c;}html body #btMoreSheet .bt-more-item.on svg{border-color:#e8b54c;}' +
    'html body #btMoreSheet .bt-more-extra{flex-direction:row;justify-content:center;min-height:46px;margin:0;border-top:1px solid rgba(255,255,255,.09);color:#aab0bc;font-size:14px;cursor:pointer;}' +
    'html body .btn[onclick="openForm()"],html body .btn[onclick="openNewPlant()"],html body .btn[onclick="openNewProviderForm()"]{bottom:calc(114px + env(safe-area-inset-bottom));}';
  document.head.appendChild(st);

  // no shadow filter on the wave: on black it hardly shows, and it is work the phone repaints on every move
  var NS = 'http://www.w3.org/2000/svg';
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bar = null, wave = null, fill = null, edge = null, ball = null, at = -1, x = 0, v = 0, goal = 0, moving = false;
  var tabs = function(){ return [].slice.call(bar.querySelectorAll('.bt-tab')); };
  var middle = function(t){ return t.offsetLeft + t.offsetWidth / 2; };
  // the outline of the bar: flat, with a soft dip under the ball (no dip on a screen that is not in the bar)
  var draw = function(dip){
    var W = bar.offsetWidth, H = wave.clientHeight || 100, y = 26, s = Math.min(16, Math.abs(v) * .8), a = 60 + s, d = 34 - s * .4;
    var top = dip ? 'L' + (x - a) + ' ' + y + ' C' + (x - a + 22) + ' ' + y + ' ' + (x - 37) + ' ' + (y + 4) + ' ' + (x - 32) + ' ' + (y + 13) + ' C' + (x - 26) + ' ' + (y + d - 9) + ' ' + (x - 15) + ' ' + (y + d) + ' ' + x + ' ' + (y + d) +
      ' C' + (x + 15) + ' ' + (y + d) + ' ' + (x + 26) + ' ' + (y + d - 9) + ' ' + (x + 32) + ' ' + (y + 13) + ' C' + (x + 37) + ' ' + (y + 4) + ' ' + (x + a - 22) + ' ' + y + ' ' + (x + a) + ' ' + y + ' L' + W + ' ' + y : 'L' + W + ' ' + y;
    fill.setAttribute('d', 'M0 ' + y + ' ' + top + ' L' + W + ' ' + H + ' L0 ' + H + ' Z');
    edge.setAttribute('d', 'M0 ' + y + ' ' + top);
    wave.querySelector('linearGradient').setAttribute('x2', W); // in pixels: a flat line has no height for a box-based gradient and would vanish
    ball.style.transform = 'translateX(' + x + 'px)';
  };
  var step = function(){
    v += (goal - x) * .1; v *= .7; x += v;
    if (Math.abs(goal - x) < .2 && Math.abs(v) < .2) { x = goal; v = 0; moving = false; }
    draw(true);
    if (moving) requestAnimationFrame(step);
  };
  var slide = function(to){ goal = to; if (calm) { x = to; v = 0; draw(true); return; } if (!moving) { moving = true; requestAnimationFrame(step); } };
  // the module under the ball: gold name, its icon inside the ball
  var light = function(t){
    var changed = false;
    tabs().forEach(function(o){ var on = o === t; if (on && !o.classList.contains('bt-lit')) changed = true; o.classList.toggle('bt-lit', on); });
    var icon = t && t.querySelector('svg');
    if (icon) { ball.innerHTML = icon.outerHTML; if (changed && !calm && ball.firstChild.animate) ball.firstChild.animate([{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 280, easing: 'cubic-bezier(.3,1.6,.4,1)' }); }
  };
  var dress = function(){
    if (!bar || bar.hidden || !bar.offsetWidth) return;
    var all = tabs(); if (!all.length) return;
    if (!wave || !bar.contains(wave)) {
      wave = document.createElementNS(NS, 'svg'); wave.setAttribute('class', 'bt-wave'); wave.setAttribute('aria-hidden', 'true');
      wave.innerHTML = '<defs><linearGradient id="btGold" gradientUnits="userSpaceOnUse" x1="0" x2="390"><stop offset="0" stop-color="#e8b54c" stop-opacity=".12"/><stop offset=".5" stop-color="#f4cd7c" stop-opacity=".85"/><stop offset="1" stop-color="#e8b54c" stop-opacity=".12"/></linearGradient></defs><path fill="#111317"/><path fill="none" stroke="url(#btGold)" stroke-width="1.2"/>';
      fill = wave.children[1]; edge = wave.children[2];
      ball = document.createElement('i'); ball.className = 'bt-ball'; ball.setAttribute('aria-hidden', 'true');
      bar.insertBefore(wave, bar.firstChild); bar.appendChild(ball);
    }
    var i = -1; all.forEach(function(t, n){ if (t.classList.contains('on')) i = n; });
    ball.style.display = i < 0 ? 'none' : '';
    if (i < 0) { light(null); draw(false); return; }
    var from = at;
    if (from < 0) { try { var kept = sessionStorage.getItem('btBarAt'); if (kept !== null) from = Number(kept); } catch (e) {} }
    x = from >= 0 && all[from] ? middle(all[from]) : middle(all[i]); v = 0; goal = x;
    light(all[i]); draw(true); slide(middle(all[i]));
    at = i; try { sessionStorage.setItem('btBarAt', String(i)); } catch (e) {}
  };
  var under = function(cx){ var best = null, gap = 1e9; tabs().forEach(function(t){ var r = t.getBoundingClientRect(), g = Math.abs(cx - (r.left + r.width / 2)); if (g < gap) { gap = g; best = t; } }); return best; };
  var home = function(){ var t = tabs()[at]; if (t) { light(t); slide(middle(t)); } };
  var mount = function(){
    bar = document.getElementById('btTabBar'); if (!bar) return;
    new MutationObserver(function(list){
      // the bar rebuilds its buttons (never because of the wave or the ball this block adds)
      if (list.some(function(m){ return m.type === 'attributes' || [].some.call(m.addedNodes, function(n){ return n.classList && n.classList.contains('bt-tab'); }); })) dress();
    }).observe(bar, { childList: true, attributes: true, attributeFilter: ['hidden'] });
    var start = null, drag = false, over = null;
    bar.addEventListener('touchstart', function(e){ var t = e.target.closest && e.target.closest('.bt-tab'); if (!t) return; start = e.touches[0].clientX; drag = false; over = t; }, { passive: true });
    bar.addEventListener('touchmove', function(e){
      if (start === null || !ball) return;
      var cx = e.touches[0].clientX; if (!drag && Math.abs(cx - start) < 14) return;
      drag = true; e.preventDefault(); ball.style.display = '';
      var t = under(cx); slide(cx - bar.getBoundingClientRect().left);
      if (t !== over) { over = t; light(t); if (navigator.vibrate) navigator.vibrate(8); }
    }, { passive: false });
    var drop = function(go){ return function(e){
      if (start === null) return; start = null;
      if (!drag) return; drag = false; if (e.cancelable) e.preventDefault();
      if (go && over) { light(over); slide(middle(over)); over.click(); if (over.tagName === 'A' || over.id === 'btMoreBtn') return; }
      home();
    }; };
    bar.addEventListener('touchend', drop(true), { passive: false });
    bar.addEventListener('touchcancel', drop(false), { passive: false });
    // a tap answers at once, before the next screen arrives
    bar.addEventListener('click', function(e){ var t = e.target.closest && e.target.closest('a.bt-tab'); if (!t || !ball || t.classList.contains('on')) return; ball.style.display = ''; light(t); slide(middle(t)); });
    // opening "More" sends the ball to it; closing sends it home
    var sheet = document.getElementById('btMoreSheet');
    if (sheet) new MutationObserver(function(){
      var more = document.getElementById('btMoreBtn'); if (!ball || !more) return;
      if (!sheet.hidden) { ball.style.display = ''; light(more); slide(middle(more)); }
      else if (at >= 0) home(); else { ball.style.display = 'none'; light(null); draw(false); }
    }).observe(sheet, { attributes: true, attributeFilter: ['hidden'] });
    window.addEventListener('resize', dress);
    dress(); setTimeout(dress, 700);
  };
  // the bar is built by the block above when the page is ready: dress it right after
  var wait = function(n){ if (document.getElementById('btTabBar')) mount(); else if (n < 40) setTimeout(function(){ wait(n + 1); }, 50); };
  wait(0);
})();

// SCROLL METER (owner 2026-12-12: on his iPhone "los scrolls… no responden" on "todas" and no simulator reproduces it): only when the address carries ?diag=1 (?diag=0 turns it off), a small box says what each finger drag did, so one screenshot shows the cause.
// It only watches: it never stops or changes a touch or a scroll.
(function(){
  if (typeof window === 'undefined' || typeof document === 'undefined' || typeof location === 'undefined' || window.self !== window.top) return;
  try { if (/[?&]diag=1/.test(location.search)) sessionStorage.setItem('btDiag', '1'); if (/[?&]diag=0/.test(location.search)) sessionStorage.removeItem('btDiag'); if (sessionStorage.getItem('btDiag') !== '1') return; } catch (e) { if (!/[?&]diag=1/.test(location.search)) return; }
  var box = document.createElement('div');
  box.setAttribute('style', 'position:fixed;left:6px;right:6px;top:60px;z-index:2147483000;pointer-events:none;background:rgba(0,0,0,.86);color:#7CFF9B;font:11px/1.35 ui-monospace,Menlo,monospace;padding:7px 9px;border:1px solid #7CFF9B;border-radius:8px;white-space:pre-wrap;word-break:break-all;');
  var name = function(e){ return !e || !e.tagName ? '-' : e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : ''); };
  var head = function(){ var os = (navigator.userAgent.match(/OS (\d+)[_.](\d+)/) || []); return (navigator.standalone ? 'APP' : 'SAFARI') + ' iOS ' + (os[1] ? os[1] + '.' + os[2] : '?') + ' · ' + innerWidth + 'x' + innerHeight + ' · pagina ' + document.documentElement.scrollHeight; };
  // the box that would scroll under this finger: the first parent with more inside than it shows, or the page
  var scroller = function(el){ for (var e = el; e && e !== document.body && e !== document.documentElement; e = e.parentElement) { var c = getComputedStyle(e); if (/(auto|scroll)/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 4) return e; } return document.scrollingElement || document.documentElement; };
  var blockers = function(el){ var out = []; for (var e = el; e && e.nodeType === 1; e = e.parentElement) { var c = getComputedStyle(e), b = []; if (c.touchAction !== 'auto' && c.touchAction !== 'manipulation') b.push('touch-action ' + c.touchAction); if (c.overflowY === 'hidden' || c.overflowY === 'clip') b.push('overflow-y ' + c.overflowY); if (c.position === 'fixed') b.push('fijo'); if (b.length) out.push(name(e) + ' [' + b.join(', ') + ']'); } return out.slice(0, 4).join('\n  ') || 'nada'; };
  var t = null;
  var paint = function(text){ if (!box.isConnected && document.body) document.body.appendChild(box); box.textContent = head() + '\n' + text; };
  document.addEventListener('touchstart', function(e){ var p = e.touches[0], s = scroller(e.target); t = { x: p.clientX, y: p.clientY, el: e.target, s: s, top: s.scrollTop, win: window.pageYOffset, moves: 0, stopped: false }; }, { capture: true, passive: true });
  window.addEventListener('touchmove', function(e){ if (!t) return; t.moves++; if (e.defaultPrevented) t.stopped = true; t.dx = e.touches[0].clientX - t.x; t.dy = e.touches[0].clientY - t.y; }, { passive: true });
  var done = function(kind){ return function(){ if (!t) return; var g = t; t = null; setTimeout(function(){ if (Math.abs(g.dy || 0) < 20) return; paint('dedo ' + Math.round(g.dy) + 'px (' + kind + ', ' + g.moves + ' pasos' + (g.stopped ? ', CANCELADO POR LA APP' : '') + ')\nscroll ' + name(g.s) + ' ' + Math.round(g.top) + ' -> ' + Math.round(g.s.scrollTop) + ' de ' + (g.s.scrollHeight - g.s.clientHeight) + ' · ventana ' + Math.round(g.win) + ' -> ' + Math.round(window.pageYOffset) + '\ntoco ' + name(g.el) + '\nbloqueos ' + blockers(g.el) + '\nbody ' + getComputedStyle(document.body).overflowY + ' · html ' + (document.documentElement.className || '-')); }, 700); }; };
  window.addEventListener('touchend', done('fin'), { passive: true });
  window.addEventListener('touchcancel', done('lo tomo el iPhone'), { passive: true });
  var start = function(){ paint('MEDIDOR: desliza el dedo y toma foto'); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

// BLACK AND GOLD ON THE PHONE (owner 2026-12-12, chose picture A "negro y dorado" on his real screens: "esta") — colours only, phone only: graphite ground, flat cards with a thin border, gold for what is chosen. Nothing moves, nothing is renamed.
(function(){
  if (typeof window === 'undefined' || typeof document === 'undefined' || typeof location === 'undefined' || !window.matchMedia || !matchMedia('(max-width: 760px)').matches || window.self !== window.top || /(?:^|[?&])embed=1/.test(location.search)) return;
  var LINE = 'rgba(255,255,255,.09)';
  var st = document.createElement('style'); st.id = 'bt-black-gold';
  st.textContent =
    'html,html body{background:#0b0c0f !important;background-image:none !important;}' +
    'html body::before,html body::after{display:none !important;}' +
    'html body header{background:rgba(11,12,15,.95) !important;border-bottom:1px solid rgba(232,181,76,.35) !important;}' +
    'html body .stats-row > .stat-card{background:#15171c !important;background-image:none !important;border-color:rgba(255,255,255,.1) !important;}' +
    'html body .stats-row > .stat-card[style*="outline"],html body .stats-row > .stat-card.active{background:#1d1a12 !important;border-color:#e8b54c !important;}' +
    'html body input[placeholder*="Search" i],html body .of-search-input{background:#15171c !important;border-color:' + LINE + ' !important;}' +
    'html body .oc,html body .tdl,html body .tdg{background:#131519 !important;border-color:' + LINE + ' !important;box-shadow:none !important;}' +
    'html body .oc .oc-box:not(.green):not(.amber){background:#1b1e24 !important;border-color:rgba(255,255,255,.1) !important;box-shadow:none !important;}' +
    'html body .oc .oc-box::before{display:none !important;}' +
    'html body .oc-box:not(.green):not(.amber) .k{color:#e8b54c !important;}' +
    'html body .bt-pin{background:rgba(11,12,15,.95) !important;}' +
    // inside the windows (Workflow, Pay & Receive, the others): the same ground and the same cards
    'html body [id$="Overlay"],html body [id$="Overlay"] > *:first-child{background-color:#0b0c0f !important;background-image:none !important;}' +
    'html body #orderDetailBox#orderDetailBox .oj-step .oj-jc.prd-tidy.prd-tidy,html body #orderDetailBox#orderDetailBox .pr-days.pr-days{background:#131519 !important;background-image:none !important;box-shadow:none !important;}' +
    'html body #orderDetailBox#orderDetailBox .oj-step:not(.wf-cur) .oj-jc.prd-tidy.prd-tidy{border-color:' + LINE + ' !important;}' +
    'html body #orderDetailBox#orderDetailBox .oj-step.wf-cur .oj-jc.prd-tidy.prd-tidy{border-color:#e8b54c !important;}' +
    'html body .tdk .oc{background:#131519 !important;}' +
    'html body .tt-overlay-head{background:#0b0c0f !important;border-bottom:1px solid rgba(232,181,76,.35) !important;}' +
    // the Trading Tool's top band and its box headings on the same ground
    'html body #qbBar,html body .quickbar{background:#0b0c0f !important;}html body .card-head{background:#1a1d23 !important;}';
  document.head.appendChild(st);
})();
