// Where a FOB load is collected (the plant FACILITY with its street address) and, for a load the plant delivers at the border, the customs agency
// with its street address — asked from the trader BEFORE an order is created, and again when a Purchase Order / Freight Order is composed for an
// order that does not have it complete. The system never guesses it and never prints the plant's offices. Shared by trading-tool.html, offers.html
// and orders.html; needs the page's own callApi() and currentActor().
//
//   bcCallWithAsk(fn, body)           for endpoints that take the answer inline (sent-offers-mark-won): asks, then sends the call again with
//                                     `pickup` / `customs` in the body.
//   bcComposeDocument(fn, orderNumber) for the read-only composers (orders-compose-po / -fo): asks, saves the answer on the order
//                                     (shipments-set-pickup-location), then composes again.
// Cancelling rejects with an Error whose .cancelled is true — nothing is created or issued, nothing is saved.

let bcAskResolve = null;

function bcEscape(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function bcEnsureAskModal(){
  if (document.getElementById('bcAskOverlay')) return;
  const wrap = document.createElement('div');
  wrap.innerHTML = `
<div id="bcAskOverlay" class="email-modal-overlay" style="display:none;">
  <div class="email-modal-box" style="max-width:520px;">
    <h3 id="bcAskTitle"></h3>
    <div class="email-modal-from" id="bcAskText"></div>
    <div id="bcAskList" style="display:flex;flex-direction:column;gap:8px;margin-top:14px;"></div>
    <div id="bcAskNewWrap" style="display:none;margin-top:12px;">
      <div class="email-modal-field"><label id="bcAskNameLabel">Location (City, ST)</label><input type="text" id="bcAskName" autocomplete="off" placeholder="e.g. Storm Lake, IA"></div>
    </div>
    <div id="bcAskAddrWrap" style="display:none;margin-top:12px;">
      <div class="email-modal-field"><label>Street address</label><input type="text" id="bcAskAddr" autocomplete="off" placeholder="e.g. 1009 Richland Dr, Storm Lake, IA 50588"></div>
    </div>
    <div id="bcAskErr" style="display:none;color:#FF9C8A;font-size:12.5px;margin-top:4px;"></div>
    <div class="email-modal-actions">
      <button id="bcAskNewBtn" onclick="bcAskToggleNew()" style="margin-right:auto;background:var(--card);color:var(--blue-bright);border:1.5px solid var(--blue);border-radius:8px;padding:9px 16px;font-weight:600;font-size:13px;cursor:pointer;">+ New location</button>
      <button onclick="bcAskFinish(null)" style="background:var(--card);color:var(--blue-bright);border:1.5px solid var(--blue);border-radius:8px;padding:9px 16px;font-weight:600;font-size:13px;cursor:pointer;">Cancel</button>
      <button id="bcAskOk" onclick="bcAskConfirm()" style="background:var(--blue);color:#fff;border:none;border-radius:8px;padding:9px 16px;font-weight:600;font-size:13px;cursor:pointer;">Confirm</button>
    </div>
  </div>
</div>`;
  document.body.appendChild(wrap.firstElementChild);
}

let bcAskState = null;

function bcAskFinish(value){
  document.getElementById('bcAskOverlay').style.display = 'none';
  const resolve = bcAskResolve;
  bcAskResolve = null; bcAskState = null;
  if (resolve) resolve(value);
}

function bcAskError(msg){ const el = document.getElementById('bcAskErr'); el.textContent = msg || ''; el.style.display = msg ? 'block' : 'none'; }

function bcAskRender(){
  const st = bcAskState;
  const list = document.getElementById('bcAskList');
  list.innerHTML = st.options.map((o) => {
    const on = st.selectedId === o.id && !st.adding;
    return `<button type="button" data-id="${bcEscape(o.id)}" onclick="bcAskSelect('${bcEscape(o.id)}')" style="display:block;width:100%;height:auto !important;line-height:1.35 !important;text-align:left;padding:10px 14px !important;border-radius:8px;cursor:pointer;font-size:13.5px;font-family:inherit;background:${on ? 'var(--blue)' : 'var(--card)'};color:${on ? '#fff' : 'var(--blue-bright)'};border:1.5px solid var(--blue);">
      <strong>${bcEscape(o.label)}</strong><br><span style="opacity:.75;font-size:12.5px;">${o.sub ? bcEscape(o.sub) : 'street address not on file yet'}</span></button>`;
  }).join('');
  const picked = st.options.find((o) => o.id === st.selectedId);
  const needAddr = st.adding || st.mode === 'address' || (picked && !picked.sub);
  document.getElementById('bcAskNewWrap').style.display = st.adding ? 'block' : 'none';
  document.getElementById('bcAskAddrWrap').style.display = needAddr ? 'block' : 'none';
  document.getElementById('bcAskNewBtn').style.display = st.canAdd ? 'inline-block' : 'none';
  document.getElementById('bcAskNewBtn').textContent = st.adding ? 'Choose from the list' : '+ New location';
  st.needAddr = needAddr;
}

function bcAskSelect(id){ bcAskState.selectedId = id; bcAskState.adding = false; bcAskError(''); bcAskRender(); }
function bcAskToggleNew(){ bcAskState.adding = !bcAskState.adding; bcAskError(''); bcAskRender(); }

function bcAskConfirm(){
  const st = bcAskState;
  const address = document.getElementById('bcAskAddr').value.trim();
  const name = document.getElementById('bcAskName').value.trim();
  if (st.kind === 'customs'){
    if (!st.selectedId) return bcAskError('Choose the customs agency.');
    if (st.needAddr && !address) return bcAskError('Type the street address.');
    return bcAskFinish({ customs_agency_provider_id: st.selectedId, address: st.needAddr ? address : null });
  }
  if (st.adding){
    if (!name) return bcAskError('Type the location (City, ST).');
    if (!address) return bcAskError('Type the street address.');
    return bcAskFinish({ new_location_name: name, address });
  }
  if (!st.selectedId) return bcAskError('Choose the pickup location.');
  if (st.needAddr && !address) return bcAskError('Type the street address.');
  return bcAskFinish({ pickup_location_id: st.selectedId, address: st.needAddr ? address : null });
}

// info = the 409 body of pickup_location_required: { need: 'facility' | 'address', message, options: [{id, location_name, address}], facility, hint_name }
function bcAskPickup(info){
  bcEnsureAskModal();
  const options = info.need === 'address' && info.facility
    ? [{ id: info.facility.id, label: info.facility.location_name, sub: '' }]
    : (info.options || []).map((o) => ({ id: o.id, label: o.location_name, sub: o.address || '' }));
  bcAskState = { kind: 'pickup', mode: info.need, options, selectedId: info.need === 'address' && info.facility ? info.facility.id : null, adding: false, canAdd: info.need !== 'address', needAddr: false };
  if (info.need !== 'address' && !options.length) bcAskState.adding = true;
  document.getElementById('bcAskTitle').textContent = 'Pickup location';
  document.getElementById('bcAskText').textContent = info.message;
  document.getElementById('bcAskName').value = info.hint_name || '';
  document.getElementById('bcAskAddr').value = '';
  bcAskError('');
  bcAskRender();
  document.getElementById('bcAskOverlay').style.display = 'flex';
  return new Promise((resolve) => { bcAskResolve = resolve; });
}

// info = the 409 body of customs_agency_required: { need: 'agency' | 'address', message, options: [{id, name, address}], agency }
function bcAskCustoms(info){
  bcEnsureAskModal();
  const options = info.need === 'address' && info.agency
    ? [{ id: info.agency.id, label: info.agency.name, sub: '' }]
    : (info.options || []).map((o) => ({ id: o.id, label: o.name, sub: o.address || '' }));
  bcAskState = { kind: 'customs', mode: info.need, options, selectedId: info.need === 'address' && info.agency ? info.agency.id : null, adding: false, canAdd: false, needAddr: false };
  document.getElementById('bcAskTitle').textContent = 'Customs agency';
  document.getElementById('bcAskText').textContent = info.message;
  document.getElementById('bcAskAddr').value = '';
  bcAskError('');
  bcAskRender();
  document.getElementById('bcAskOverlay').style.display = 'flex';
  return new Promise((resolve) => { bcAskResolve = resolve; });
}

// WHERE WILL IT CROSS (owner 2026-12-19: "el sistema me pregunta por donde va a cruzar antes de crear la orden en el qt para poner la aduana correcta y precio correcto"):
// asked before every order is created, from Offers and from the QT. The customer's usual agency comes marked; any other can be picked.
const BC_CROSSING_FIELDS = [['inspectionCases', 'inspection_cases', 'inspection'], ['inspectionCombos', 'inspection_combos', 'inspection'], ['tramiteAduanal', 'tramite_aduanal', 'customs processing'], ['bodegaAmericana', 'bodega_americana', 'warehouse'], ['inbondRelease', 'inbond_release', 'in-bond release']];

// What the picked agency changes in the QT's numbers, from its own price list. Docs (inspection 0) stays 0; a price the agency does not have is left as it is and named.
function bcCrossingCosts(rates, fromId, toId, current){
  const changes = {}, missing = [];
  if (!toId || toId === fromId) return { changes, missing };
  const num = (v) => Number(v) || 0;
  const price = (type) => { const r = (rates || []).find((x) => x.provider_id === toId && x.service_type === type && num(x.rate) > 0); return r ? num(r.rate) : null; };
  const imported = num(current.freightMx) > 0 || num(current.tramiteAduanal) > 0 || num(current.bodegaAmericana) > 0;
  for (const [field, type, label] of BC_CROSSING_FIELDS){
    const now = num(current[field]), next = price(type);
    if (type.startsWith('inspection') ? now === 0 : !(imported || now > 0)) continue;
    if (next === null){ if (now > 0) missing.push(label); }
    else if (next !== now) changes[field] = next;
  }
  return { changes, missing };
}

// Returns { id, rates, agency } — id '' when the order crosses with none (only offered when we pick up and the customer has no usual one) — or null when cancelled.
// THE WINDOW AS HE APPROVED IT (owner 2026-12-19: "ese diseno esta bien"): the order on top with the usual agency, the one it crosses through and what that does to his profit;
// one card per agency with its price; the agencies with no price on file below. The numbers shown are the same ones bcCrossingCosts puts in the QT.
function bcShortAgency(name){
  const words = String(name || '').replace(/[,.]/g, '').split(/\s+/).filter(Boolean), first = words[0] || '';
  if (first.length > 1 && first.length <= 6 && (first === first.toUpperCase() || first.includes('-'))) return first;
  return words.slice(0, 3).map((w) => w[0].toUpperCase()).join('');
}
function bcCrossingView({ agencies, rates, usualId, pricedId, current }){
  const sum = (o) => BC_CROSSING_FIELDS.reduce((t, [field]) => t + (Number(o[field]) || 0), 0);
  const base = sum(current);
  return (agencies || []).map((a) => {
    const onFile = BC_CROSSING_FIELDS.some(([, type]) => (rates || []).some((r) => r.provider_id === a.id && r.service_type === type && Number(r.rate) > 0));
    const { changes, missing } = bcCrossingCosts(rates, pricedId, a.id, current);
    const known = a.id === pricedId || (onFile && !missing.length);
    const cost = sum({ ...current, ...changes });
    return { id: a.id, name: a.name, city: a.city || '', short: bcShortAgency(a.name), usual: a.id === usualId, priced: a.id === pricedId, listed: onFile || a.id === pricedId || a.id === usualId, cost: known ? cost : null, profit: known ? base - cost : null };
  });
}
const BC_CROSS_CSS = `
#bcCross{position:fixed;inset:0;z-index:100000;overflow:auto;background:linear-gradient(180deg,#0E3D8F 0%,#0A2547 22%,#111A2C 60%,#0B0E17 100%);color:#fff;font-family:Inter,sans-serif;}
#bcCross *{box-sizing:border-box;}
#bcCross .wx{max-width:860px;margin:0 auto;padding:22px 16px 30px;}
#bcCross h1{font:700 26px 'Space Grotesk',sans-serif;text-align:center;margin:0 0 16px;color:#fff;} #bcCross h1 span{color:#5AAAFF;}
#bcCross .head{display:grid;grid-template-columns:1fr auto;align-items:center;gap:14px;padding:12px 20px;border:1px solid rgba(90,170,255,.35);border-radius:14px;background:linear-gradient(165deg,rgba(90,170,255,.14),rgba(90,170,255,.03) 70%);margin-bottom:14px;}
#bcCross .who small{display:block;font:500 9px 'IBM Plex Mono',monospace;letter-spacing:.16em;color:#9FB0C8;} #bcCross .who b{display:block;font:700 19px 'Space Grotesk',sans-serif;} #bcCross .who em{font-style:normal;font-size:12.5px;color:#9FB0C8;}
#bcCross .top{display:flex;gap:8px;}
#bcCross .box{min-height:54px;padding:6px 6px 7px;border-radius:12px;border:1px solid rgba(90,170,255,.4);background:linear-gradient(165deg,rgba(90,170,255,.20),rgba(90,170,255,.04) 70%);box-shadow:0 6px 18px -10px rgba(90,170,255,.5),inset 0 1px 0 rgba(255,255,255,.18);display:flex;flex-direction:column;justify-content:center;align-items:center;gap:3px;text-align:center;}
#bcCross .box .k{font:500 8px 'IBM Plex Mono',monospace;letter-spacing:.12em;color:#5AAAFF;white-space:nowrap;} #bcCross .box .d{font:600 17px/1.15 'Space Grotesk',sans-serif;color:#fff;white-space:nowrap;}
#bcCross .top .box{width:112px;}
#bcCross .box.amber{border-color:rgba(255,200,118,.6);background:linear-gradient(165deg,rgba(255,200,118,.18),rgba(255,200,118,.04) 70%);} #bcCross .box.amber .k{color:#FFC876;}
#bcCross .box.green{border-color:rgba(63,203,126,.55);background:linear-gradient(165deg,rgba(63,203,126,.2),rgba(63,203,126,.04) 70%);} #bcCross .box.green .k,#bcCross .box.green .d{color:#3FCB7E;}
#bcCross .box.bad{border-color:rgba(255,156,138,.55);background:linear-gradient(165deg,rgba(255,156,138,.18),rgba(255,156,138,.04) 70%);} #bcCross .box.bad .k,#bcCross .box.bad .d{color:#FF9C8A;}
#bcCross .box.z .d{color:rgba(255,255,255,.4);}
#bcCross .box.shade{border:1px dashed rgba(255,255,255,.32);background:repeating-linear-gradient(135deg,rgba(255,255,255,.07) 0 7px,rgba(255,255,255,.015) 7px 14px);box-shadow:none;min-height:40px;} #bcCross .box.shade .k{color:#9FB0C8;}
#bcCross button.row{display:grid;grid-template-columns:96px minmax(0,1fr) 120px 104px;align-items:center;gap:14px;width:100%;height:auto !important;text-align:left;margin:0 0 8px;padding:9px 14px !important;border:1px solid rgba(255,255,255,.12) !important;border-radius:14px !important;background:rgba(255,255,255,.045) !important;color:#fff !important;cursor:pointer;font-family:Inter,sans-serif;line-height:1.35 !important;}
#bcCross button.row.on{border-color:rgba(255,200,118,.75) !important;box-shadow:0 0 22px -8px rgba(255,200,118,.6);}
#bcCross button.row.no{grid-template-columns:96px minmax(0,1fr);padding:6px 14px !important;opacity:.6;} #bcCross button.row.no.on{opacity:1;}
#bcCross .nm{display:block;font:700 17px 'Space Grotesk',sans-serif;} #bcCross .ct{display:block;font-size:12.5px;color:#9FB0C8;margin-top:2px;}
#bcCross .sec{font:500 10px 'IBM Plex Mono',monospace;letter-spacing:.18em;color:#9FB0C8;margin:14px 4px 8px;}
#bcCross .foot{display:flex;justify-content:flex-end;gap:10px;margin-top:16px;flex-wrap:wrap;}
#bcCross .foot button{padding:11px 20px !important;height:auto !important;border-radius:10px !important;border:1.5px solid rgba(90,170,255,.55) !important;background:transparent !important;color:#5AAAFF !important;font:600 14px Inter,sans-serif !important;cursor:pointer;}
#bcCross .foot button.go{background:linear-gradient(135deg,rgba(63,203,126,.32),rgba(63,203,126,.08)) !important;border-color:rgba(63,203,126,.6) !important;color:#3FCB7E !important;} #bcCross .foot button:disabled{opacity:.4;cursor:default;}
@media(max-width:640px){#bcCross .wx{padding:16px 8px 24px;} #bcCross button.row{grid-template-columns:62px minmax(0,1fr) 84px 76px;gap:8px;padding:8px !important;} #bcCross button.row.no{grid-template-columns:62px minmax(0,1fr);} #bcCross .nm{font-size:13.5px;} #bcCross .ct{font-size:11px;} #bcCross .head{grid-template-columns:1fr;justify-items:center;text-align:center;} #bcCross .top .box{width:104px;} #bcCross .row .box .k{font-size:7.5px;letter-spacing:.06em;}}`;
async function bcAskCrossing({ usualId, pricedId, allowNone, current = {}, who = '', what = '' }){
  const [list, rateRes] = await Promise.all([callApi('providers-search', { role: 'customs_broker' }), callApi('provider-rates-search', {})]);
  const agencies = (list && list.results) || [], rates = (rateRes && rateRes.results) || [];
  if (!agencies.length) return { id: '', rates, agency: null };
  const rows = bcCrossingView({ agencies, rates, usualId, pricedId, current });
  if (allowNone && !usualId && !pricedId) rows.push({ id: 'none', name: 'No customs crossing', city: 'This load does not cross', short: '—', listed: false, cost: null, profit: null });
  const money = (n) => '$' + Math.abs(n).toLocaleString('en-US'), signed = (n) => (n === 0 ? '$0' : (n > 0 ? '+' : '−') + money(n));
  const box = (k, v, cls) => `<div class="box ${cls || ''}"><div class="k">${bcEscape(k)}</div><div class="d">${bcEscape(v)}</div></div>`;
  const tone = (n) => (n === null ? 'z' : n > 0 ? 'green' : n < 0 ? 'bad' : 'z');
  const ref = rows.find((r) => r.id === (pricedId || usualId));
  let picked = ref ? ref.id : null;
  const wrap = document.createElement('div');
  wrap.id = 'bcCross';
  wrap.innerHTML = `<style>${BC_CROSS_CSS}</style><div class="wx" role="dialog" aria-label="Where will it cross?"><h1>Where will it <span>cross?</span></h1>
    <div class="head"><div class="who"><small>NEW ORDER</small><b>${bcEscape(who)}</b><em>${bcEscape(what)}</em></div><div class="top"></div></div><div class="list"></div>
    <div class="foot"><button type="button" class="cancel close-window">Cancel</button><button type="button" class="go"></button></div></div>`;
  document.body.appendChild(wrap);
  const draw = () => {
    const now = rows.find((r) => r.id === picked);
    wrap.querySelector('.top').innerHTML = (ref ? box((ref.usual ? 'USUAL · ' : 'IN QT · ') + ref.short, ref.cost === null ? '—' : money(ref.cost)) : '')
      + box('NOW · ' + (now ? now.short : '—'), now && now.cost !== null ? money(now.cost) : 'NO PRICE', 'amber')
      + box('YOUR PROFIT', now && now.profit !== null ? signed(now.profit) : '—', tone(now ? now.profit : null));
    const card = (r) => {
      const on = r.id === picked, tag = on ? 'CROSSES' : r.usual ? 'USUAL' : 'PICK';
      const head = `<div class="box ${on ? 'amber' : r.usual ? 'green' : ''}"><div class="k">${tag}</div><div class="d">${bcEscape(r.short)}</div></div><div><span class="nm">${bcEscape(r.name)}</span><span class="ct">${bcEscape([r.city, r.usual ? 'usual agency' : ''].filter(Boolean).join(' · '))}</span></div>`;
      if (!r.listed) return `<button type="button" class="row no${on ? ' on' : ''}" data-id="${bcEscape(r.id)}">${on ? head : `<div class="box shade"><div class="k">NO PRICE</div></div><div><span class="nm">${bcEscape(r.name)}</span><span class="ct">${bcEscape(r.city)}</span></div>`}</button>`;
      return `<button type="button" class="row${on ? ' on' : ''}" data-id="${bcEscape(r.id)}">${head}${box('CUSTOMS COST', r.cost === null ? 'NO PRICE' : money(r.cost))}${box('YOUR PROFIT', r.profit === null ? '—' : signed(r.profit), tone(r.profit))}</button>`;
    };
    const priced = rows.filter((r) => r.listed), rest = rows.filter((r) => !r.listed);
    wrap.querySelector('.list').innerHTML = priced.map(card).join('') + (rest.length ? '<div class="sec">NO PRICE ON FILE</div>' + rest.map(card).join('') : '');
    const go = wrap.querySelector('.go');
    go.disabled = !now;
    go.textContent = now ? (now.id === 'none' ? 'No crossing · Create order' : 'Cross with ' + now.short + ' · Create order') : 'Pick the agency';
    wrap.querySelectorAll('button.row').forEach((b) => { b.onclick = () => { picked = b.dataset.id; draw(); }; });
  };
  draw();
  const chosen = await new Promise((resolve) => { wrap.querySelector('.cancel').onclick = () => resolve(null); wrap.querySelector('.go').onclick = () => resolve(picked); });
  wrap.remove();
  if (!chosen) return null;
  const id = chosen === 'none' ? '' : chosen;
  return { id, rates, agency: agencies.find((a) => a.id === id) || null };
}

const bcCancelled = (what) => Object.assign(new Error(`Nothing was ${what}: the ${what === 'created' ? 'pickup / customs details were' : 'pickup location was'} not confirmed.`), { cancelled: true });

// The trader's answers are kept while the order is still being created, so the credit-limit "create anyway" retry never asks again.
const bcAnswerMemo = {};

async function bcCallWithAsk(fn, body){
  const key = fn + '|' + (body.sent_offer_id || '');
  const extra = bcAnswerMemo[key] || (bcAnswerMemo[key] = {});
  for (let attempt = 0; attempt < 4; attempt++){
    try { const result = await callApi(fn, { ...body, ...extra }); delete bcAnswerMemo[key]; return result; }
    catch (e) {
      const code = e.data && e.data.error;
      if (code === 'pickup_location_required'){
        const answer = await bcAskPickup(e.data);
        if (!answer){ delete bcAnswerMemo[key]; throw bcCancelled('created'); }
        extra.pickup = answer; continue;
      }
      if (code === 'customs_agency_required' && e.data.need){
        const answer = await bcAskCustoms(e.data);
        if (!answer){ delete bcAnswerMemo[key]; throw bcCancelled('created'); }
        extra.customs = answer; continue;
      }
      if ((code === 'invalid_address' || code === 'invalid_location_name' || code === 'pickup_location_not_of_this_plant') && (extra.pickup || extra.customs)){
        await btAlert(e.data.message || e.message);
        delete extra.pickup; delete extra.customs; continue;
      }
      throw e;
    }
  }
  throw new Error('The pickup / customs details could not be confirmed.');
}

async function bcComposeDocument(fn, orderNumber){
  for (let attempt = 0; attempt < 3; attempt++){
    try { return await callApi(fn, { order_number: orderNumber }); }
    catch (e) {
      if (e.data && e.data.error === 'customs_agency_required' && e.data.need){ await bcResolveCustoms(e.data); continue; }
      if (!(e.data && e.data.error === 'pickup_location_required')) throw e;
      const answer = await bcAskPickup(e.data);
      if (!answer) throw bcCancelled('issued');
      try { await callApi('shipments-set-pickup-location', { actor: currentActor(), order_number: orderNumber, ...answer }); }
      catch (err) { throw new Error('Could not save the pickup location: ' + ((err.data && err.data.message) || err.message)); }
    }
  }
  throw new Error('The pickup location could not be confirmed.');
}

// A document of a customer with no customs agency yet (or an agency without its street address): the trader chooses it here, and the answer is
// saved where it belongs — the agency on the customer (agencies are assigned customer by customer as orders come), the address on the agency —
// so the next document of that customer finds it. info = customs_agency_required { need: 'agency' | 'address', options, agency, customer_id }.
async function bcResolveCustoms(info){
  const answer = await bcAskCustoms(info);
  if (!answer) throw Object.assign(new Error('Nothing was issued: the customs agency was not confirmed.'), { cancelled: true });
  try {
    if (answer.address) await callApi('providers-update', { actor: currentActor(), id: answer.customs_agency_provider_id, address: answer.address });
    if (info.need === 'agency' && info.customer_id) await callApi('customers-update', { actor: currentActor(), id: info.customer_id, customs_agency_provider_id: answer.customs_agency_provider_id });
  } catch (err) { throw new Error('Could not save the customs agency: ' + ((err.data && err.data.message) || err.message)); }
}

// The Sales Order / Invoice composition (orders-compose-so): asks for the customs agency when the customer has none yet, then composes again.
async function bcComposeSO(orderNumber){
  for (let attempt = 0; attempt < 3; attempt++){
    const result = await callApi('orders-compose-so', { order_number: orderNumber });
    const problem = result.document && result.document.sales_order_problem;
    if (!problem || !problem.need) return result;
    await bcResolveCustoms(problem);
  }
  throw new Error('The customs agency could not be confirmed.');
}
