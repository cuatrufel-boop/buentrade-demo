// ONE HOVER BUBBLE FOR THE WHOLE OS (owner 2026-12-14: "La B" · "todo el OS" · "es solo cuando me paro arriba"): a dark card with the name in bold and, when the thing has one,
// its date under it. Nothing is written on the page. It replaces the browser's grey tooltip and the older little bubbles. The rich product cards (HTML in data-tip), the order
// ribbon's own card (.hastip) and the P&L chart keep theirs. Best practice followed: W3C 1.4.13 (Esc closes it, the mouse can go onto it, it stays), keyboard focus, long press
// on a phone, the browser's top layer (never clipped by a card or a window).
(function (root) {
  const EYE_PATH = 'path[d^="M1 12s4-8"], path[d^="M2 12s"]';
  const SAYS_NOTHING = /^\s*(open|view|preview(\s*&\s*send)?)?\s*$/i; // a title that does not say WHICH document
  const attr = (el, k) => el.getAttribute(k);

  // the name of one eye: its own short tip, the name of its row, its title when it names the document, its aria-label
  function btEyeName(el) {
    const row = el.closest('.doc-row'), label = row && row.querySelector('.doc-row-label');
    const found = [attr(el, 'data-tip'), label && label.textContent, attr(el, 'title') || attr(el, 'data-bt-title'), attr(el, 'aria-label')]
      .find(v => v && !SAYS_NOTHING.test(v));
    return found ? found.trim() : 'Document';
  }
  // the day a file arrived, looked up by its address in what the page has loaded; nothing is shown when it is not known
  function btDocWhen(url, data) {
    const seen = new Set(), stack = [data];
    while (url && stack.length) {
      const v = stack.pop();
      if (!v || typeof v !== 'object' || seen.has(v)) continue;
      seen.add(v);
      if (v.storage_url === url || v.url === url) {
        const t = v.created_at || v.uploaded_at || v.received_at, d = t ? new Date(t) : null;
        if (d && !isNaN(d)) return 'Filed ' + d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/New_York' });
      }
      for (const k in v) stack.push(v[k]);
    }
    return '';
  }
  // [name, the line under it]
  function btTipText(el, isEye, data) {
    const text = isEye ? btEyeName(el) : (attr(el, 'data-tip') || attr(el, 'title') || attr(el, 'data-bt-title') || '').trim();
    if (!text) return null;
    const cut = text.match(isEye ? /\n| — / : /\n/);
    const name = cut ? text.slice(0, cut.index) : text;
    let line = cut ? text.slice(cut.index + cut[0].length) : '';
    if (!line && isEye) line = btDocWhen(attr(el, 'href') || (String(attr(el, 'onclick') || '').match(/https?:[^'"]+/) || [])[0], data);
    return [name.trim(), line.trim()];
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { btEyeName, btDocWhen, btTipText };
  if (!root.document) return;

  const doc = root.document;
  const style = doc.createElement('style');
  style.textContent = '.bt-tip{position:fixed;inset:auto;left:0;top:0;z-index:99999;margin:0;overflow:visible;box-sizing:border-box;max-width:280px;width:max-content;text-align:center;white-space:pre-line;overflow-wrap:anywhere;'
    + 'background:#1b2030;border:1px solid #343b50;border-radius:10px;padding:8px 14px;color:#fff;font:700 13px/1.35 Inter,-apple-system,sans-serif;box-shadow:0 16px 34px -10px rgba(0,0,0,.8);opacity:0;transform:translateY(4px);transition:opacity .12s,transform .12s;}'
    + '.bt-tip.on{opacity:1;transform:none;}.bt-tip small{display:block;margin-top:2px;font-weight:500;font-size:11px;color:#9aa6c4;}.bt-tip.long b{font-weight:500;font-size:12px;}.bt-tip b{font-weight:inherit;}'
    + '.bt-tip i{position:absolute;bottom:-5px;width:8px;height:8px;background:#1b2030;border-right:1px solid #343b50;border-bottom:1px solid #343b50;transform:rotate(45deg);}.bt-tip.under i{bottom:auto;top:-5px;transform:rotate(225deg);}'
    + ".bt-tip::before{content:'';position:absolute;left:0;right:0;bottom:-10px;height:10px;}.bt-tip.under::before{bottom:auto;top:-10px;}"
    + '.bt-tipped::after{display:none !important;}@media (prefers-reduced-motion:reduce){.bt-tip{transition:none;}}';
  doc.head.appendChild(style);

  let bubble = null, on = null, saved = null, wait = 0, out = 0, press = 0, held = false, closedAt = 0;

  // the element under the pointer that has something to say: an eye first, else whatever carries a tip or a title
  function hostOf(t) {
    if (!t || !t.closest) return null;
    const b = t.closest('a, button'), eye = b && b.querySelector(EYE_PATH) ? b : null, el = eye || t.closest('[data-tip], [title], [data-bt-title]');
    if (!el || el.tagName === 'IFRAME' || el.tagName === 'OPTION' || el.classList.contains('hastip')) return null;
    const tip = el.getAttribute('data-tip');
    if (tip != null && (tip.charAt(0) === '<' || root.BTProductContext || (root.SVGElement && el instanceof root.SVGElement))) return null; // it draws its own card
    return el;
  }
  // the page's own data, where the day of each file is kept
  const pageData = () => [typeof statusOrders === 'undefined' ? null : statusOrders, typeof prData === 'undefined' ? null : prData]; // eslint-disable-line no-undef

  function hide() {
    root.clearTimeout(wait); root.clearTimeout(out);
    if (on) {
      if (on.getAttribute('title') === '') { if (saved == null) on.removeAttribute('title'); else on.setAttribute('title', saved); }
      on.removeAttribute('data-bt-title'); on.removeAttribute('aria-describedby');
      closedAt = Date.now();
    }
    on = null; saved = null;
    if (!bubble) return;
    bubble.classList.remove('on');
    if (bubble.hidePopover && bubble.matches(':popover-open')) bubble.hidePopover(); else if (!bubble.showPopover) bubble.style.display = 'none';
  }
  // the grey tooltip and the older bubble of the element step aside as soon as the pointer arrives; the name shows a moment later
  function take(el, delay) {
    hide();
    const parts = btTipText(el, !!el.querySelector(EYE_PATH), pageData());
    if (!parts) return;
    const own = el.getAttribute('data-tip'), after = own ? root.getComputedStyle(el, '::after').content : '';
    if (after && after !== 'none' && after.indexOf(own.split('\n')[0].slice(0, 8)) >= 0) el.classList.add('bt-tipped');
    on = el; saved = el.getAttribute('title');
    if (saved != null) el.setAttribute('data-bt-title', saved);
    el.setAttribute('title', '');
    wait = root.setTimeout(() => show(el, parts), delay);
  }
  function show(el, parts) {
    if (el !== on || !el.isConnected) return hide();
    if (!bubble) {
      bubble = doc.createElement('div');
      bubble.id = 'btEyeTip'; bubble.className = 'bt-tip'; bubble.setAttribute('role', 'tooltip');
      if ('popover' in bubble) bubble.popover = 'manual';
      bubble.innerHTML = '<b></b><small></small><i></i>';
      doc.body.appendChild(bubble);
    }
    const name = bubble.querySelector('b'), line = bubble.querySelector('small'), arrow = bubble.querySelector('i');
    name.textContent = parts[0]; line.textContent = parts[1]; line.style.display = parts[1] ? '' : 'none';
    bubble.classList.toggle('long', parts[0].length > 60);
    if (bubble.showPopover) { if (!bubble.matches(':popover-open')) bubble.showPopover(); } else bubble.style.display = 'block';
    const r = el.getBoundingClientRect(), w = bubble.offsetWidth, h = bubble.offsetHeight, cx = r.left + r.width / 2;
    const x = Math.max(6, Math.min(cx - w / 2, root.innerWidth - w - 6)), under = r.top - h - 10 < 4;
    bubble.style.left = x + 'px'; bubble.style.top = (under ? r.bottom + 10 : r.top - h - 10) + 'px';
    bubble.classList.toggle('under', under);
    arrow.style.left = Math.max(8, Math.min(cx - x - 5, w - 16)) + 'px';
    bubble.classList.add('on');
    el.setAttribute('aria-describedby', 'btEyeTip');
  }

  doc.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (bubble && bubble.contains(e.target)) return root.clearTimeout(out);
    const el = hostOf(e.target);
    if (el && el === on) return root.clearTimeout(out);
    if (el) return take(el, Date.now() - closedAt < 400 || on ? 0 : 100);
    if (on) { root.clearTimeout(out); out = root.setTimeout(hide, 100); }
  });
  doc.documentElement.addEventListener('mouseleave', hide);
  doc.addEventListener('focusin', (e) => { const el = hostOf(e.target); if (el && e.target.matches(':focus-visible')) take(el, 0); });
  doc.addEventListener('focusout', hide);
  doc.addEventListener('touchstart', (e) => { held = false; hide(); const el = hostOf(e.target); if (el) press = root.setTimeout(() => { held = true; take(el, 0); }, 450); }, { passive: true });
  doc.addEventListener('touchmove', () => root.clearTimeout(press), { passive: true });
  doc.addEventListener('touchend', () => { root.clearTimeout(press); if (held) root.setTimeout(hide, 1500); });
  doc.addEventListener('contextmenu', (e) => { if (held) e.preventDefault(); });
  doc.addEventListener('click', (e) => { if (held) { e.preventDefault(); e.stopPropagation(); held = false; return; } hide(); }, true);
  doc.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  root.addEventListener('scroll', hide, true);
})(typeof window !== 'undefined' ? window : {});
