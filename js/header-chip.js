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
  // capital labels, no iPhone auto-resize of text, a soft tap flash, and the notch / home-bar safe areas (the viewport is viewport-fit=cover, so the installed
  // home-screen app draws edge to edge). The measuring tool is scripts/phone-check.js (+ the tap/text audit in scripts/phone-audit.js).
  css.textContent += 'html{-webkit-text-size-adjust:100%;text-size-adjust:100%;-webkit-tap-highlight-color:rgba(90,160,255,.22);}' +
    'body{padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right);padding-bottom:env(safe-area-inset-bottom);}' +
    '@media (max-width: 760px){' +
      'html body header{padding-top:max(12px,env(safe-area-inset-top)) !important;}' +
      // a last stat card with no partner (3 or 5 cards in a 2-column grid) takes the whole line instead of leaving a hole
      '.stats-row > .stat-card:last-child:nth-child(odd){grid-column:1 / -1;}' +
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
  // the bell (js/os-bell.js): what arrived, in the header of every screen (owner 2026-10-27); not inside the embedded QT
  if (chip && !/(?:^|[?&])embed=1/.test(location.search)) { var bellJs = document.createElement('script'); bellJs.src = 'js/os-bell.js'; document.head.appendChild(bellJs); }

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
