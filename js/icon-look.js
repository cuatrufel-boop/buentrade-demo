// ONE LOOK FOR EVERY EYE AND E-MAIL ICON OF THE OS (owner 2026-12-14: drawing 1, "la 1 ejecutala en todo el OS" · "ojo a tamanos iguales"): while it is pending only the border, when it
// is done the soft glass of his "With a new price" card (blue = document, green = what was sent), never a solid colour; every button the same size. A sent e-mail carries its check
// inside the envelope, never a badge on a corner. Only icon buttons change; a button with words keeps its own look. Done = the e-mail went (.ord-sent) / the document is there.
(function (root) {
  const EYE = ':scope > svg > path[d^="M1 12s4-8"], :scope > svg > path[d^="M2 12s"]';
  const MAIL = ':scope > svg > polyline[points^="22 6"], :scope > svg > polyline[points^="22,6"], :scope > svg > path[d^="M4 7"], :scope > svg > path[d^="m3 7"]';
  const WA = ':scope > svg > path[d^="M12.04 2"], :scope > svg > path[d^="M3 21l1.7-5"]'; // the two WhatsApp drawings of the OS
  // the words of a button, without the little name some cards keep under the logo
  const words = (el) => { const s = el.querySelector(':scope > small'); return el.textContent.replace(s ? s.textContent : '', '').trim(); };

  // 'eye' | 'mail' | 'wa' | null
  function btIconKind(el) {
    if (words(el)) return null;
    if (el.querySelector(EYE)) return 'eye';
    if (el.querySelector(MAIL)) return 'mail';
    // WhatsApp follows the look only inside an order's flow, where it was drawn
    if (el.querySelector(WA) && el.closest('#orderDetailBox')) return 'wa';
    return null;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { btIconKind };
  if (!root.document) return;

  const doc = root.document;
  const TOP = ':not(#z#z#z#z)'; // wins over the older per-screen rules
  const sel = (s) => `.bt-ic${TOP}${s}`;
  const fill = (rgb) => `border:1.5px solid rgba(${rgb},.55) !important;background:linear-gradient(135deg,rgba(${rgb},.32),rgba(${rgb},.08)) !important;box-shadow:0 3px 12px -3px rgba(${rgb},.45),inset 0 1px 0 rgba(255,255,255,.14) !important;color:#fff !important;`;
  const empty = (rgb, ink) => `border:1.5px solid rgba(${rgb},.55) !important;background:transparent !important;box-shadow:none !important;color:${ink} !important;`;
  const BLUE = '90,170,255', GREEN = '63,203,126';
  const CHECK_ENVELOPE = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'black\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M22 12.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8\'/%3E%3Cpath d=\'m22 7-9 5.7a1.9 1.9 0 0 1-2 0L2 7\'/%3E%3Cpath d=\'m15.5 18.5 2.3 2.3 4.7-4.7\'/%3E%3C/svg%3E")';
  const style = doc.createElement('style');
  style.textContent = [
    `.bt-size${TOP}{box-sizing:border-box !important;width:40px !important;min-width:40px !important;max-width:40px !important;height:34px !important;min-height:34px !important;max-height:34px !important;padding:0 !important;align-items:center !important;justify-content:center !important;flex:0 0 40px !important;}`,
    `.bt-ic.bt-size${TOP} > svg{width:17px !important;height:17px !important;margin:0 !important;}`,
    `${sel('.bt-eye')}{${fill(BLUE)}}`,
    // a document that is not there or did not go yet: the border only
    `${sel('.bt-eye[data-tip*="ot generated"]')},${sel('.bt-eye[data-tip*="ot sent"]')}{${empty(BLUE, '#5AAAFF')}}`,
    `${sel('.bt-mail')},${sel('.bt-wa')}{${empty(GREEN, '#3FCB7E')}}`,
    `${sel('.bt-mail.ord-sent')},${sel('.bt-wa.ord-sent')}{${fill(GREEN)}position:relative !important;}`,
    `.bt-mail.ord-sent${TOP} > svg{visibility:hidden !important;}`,
    `.bt-mail.ord-sent${TOP} > .ord-badge{position:absolute !important;left:50% !important;top:50% !important;right:auto !important;width:18px !important;height:18px !important;transform:translate(-50%,-50%) !important;border:0 !important;border-radius:0 !important;background:currentColor !important;-webkit-mask:${CHECK_ENVELOPE} center/contain no-repeat;mask:${CHECK_ENVELOPE} center/contain no-repeat;}`,
    `.bt-mail.ord-sent${TOP} > .ord-badge svg,.bt-wa${TOP} > .ord-badge{display:none !important;}`,
  ].join('\n');
  doc.head.appendChild(style);

  // older inline colours would win over the look; some cards paint them again after drawing
  const plain = (el) => ['color', 'border-color', 'background', 'background-color'].forEach((p) => { if (el.style.getPropertyValue(p)) el.style.removeProperty(p); });
  function dress(el) {
    const kind = btIconKind(el);
    if (!kind) return;
    el.classList.add('bt-ic', 'bt-' + kind);
    plain(el);
    if (kind === 'mail' && el.classList.contains('ord-sent') && !el.querySelector(':scope > .ord-badge')) el.insertAdjacentHTML('beforeend', '<i class="ord-badge"></i>');
    const small = el.querySelector(':scope > small');
    if (small && root.getComputedStyle(small).display !== 'none') return; // the name is printed under the logo: that card keeps its size
    el.classList.add('bt-size');
    // the buttons that share its row get the same size
    const row = el.closest('.wf-act, .prd-docs, .doc-row, .pr-doc-b');
    if (row) row.querySelectorAll('a, button').forEach((b) => { if (words(b).length <= 2 && !b.querySelector(':scope > small')) b.classList.add('bt-size'); });
  }
  let todo = new Set(), queued = false;
  const later = (node) => {
    todo.add(node);
    if (queued) return;
    queued = true;
    root.requestAnimationFrame(() => {
      const nodes = todo; todo = new Set(); queued = false;
      nodes.forEach((n) => {
        if (!n.isConnected || !n.querySelectorAll) return;
        const own = n.closest('a, button'); if (own) dress(own);
        n.querySelectorAll('a, button').forEach(dress);
      });
    });
  };
  const start = () => {
    later(doc.body);
    new root.MutationObserver((list) => list.forEach((m) => {
      if (m.type === 'attributes') { if (m.target.classList.contains('bt-ic')) plain(m.target); return; }
      m.addedNodes.forEach((n) => { if (n.nodeType === 1) later(n); });
    })).observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
  };
  if (doc.body) start(); else doc.addEventListener('DOMContentLoaded', start);
})(typeof window !== 'undefined' ? window : {});
