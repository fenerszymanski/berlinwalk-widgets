
/* Opt-in keyboard navigation for a row of symbols, a diagram or a venue matrix.
   Leave the existing click, Enter and Space actions on each tool in charge. */
(() => {
  'use strict';
  const mode = document.currentScript?.dataset.keyGroup;
  if (!document.documentElement.hasAttribute('data-bw-ui') ||
      !['diagram', 'matrix', 'matches'].includes(mode) ||
      document.getElementById('bw-key-help')) return;

  const item = mode === 'matches' ? '.lane button.pip' :
    mode === 'matrix' ? 'svg [role="gridcell"][tabindex]' : 'svg [role="button"][tabindex], [data-key-row] > button';
  const help = document.createElement('span');
  help.hidden = true;
  help.id = 'bw-key-help';
  help.textContent = 'Use the arrow keys to move. Home and End go to the first and last choices. Press Enter to select or Tab to leave.';
  const style = document.createElement('style');
  style.textContent =
    '#bw-key-help[hidden]{display:none!important}' +
    'html[data-bw-ui] [data-bw-key]:focus-visible{outline:3px solid #123d18!important;outline-offset:3px!important;filter:drop-shadow(0 0 2px #fff) drop-shadow(0 0 1px #fff)}';
  document.head.append(style);
  document.body.append(help);

  const groups = new Map();
  const groupOf = el => mode === 'matches' ? el.closest('.lane') : el.ownerSVGElement || el.closest('[data-key-row]');
  const nameOf = el => el.getAttribute('aria-label') || el.textContent;
  const mark = (el, active) => {
    if (!el.hasAttribute('data-bw-key')) {
      el.setAttribute('data-bw-key', '');
      const previous = el.getAttribute('aria-describedby');
      el.setAttribute('aria-describedby', previous ? previous + ' ' + help.id : help.id);
    }
    const value = active ? '0' : '-1';
    if (el.getAttribute('tabindex') !== value) el.setAttribute('tabindex', value);
  };
  function move(group, el) {
    if (group.stop === el) return;
    if (group.stop) mark(group.stop, false);
    mark(el, true);
    group.stop = el;
  }

  // A tool can redraw an entire SVG after an input, filter or activation.
  // Never bring a disabled pin or an intentionally untabbable shape into the group.
  function sync() {
    const next = new Map();
    for (const el of document.querySelectorAll(item)) {
      if ((el.tabIndex < 0 && !el.hasAttribute('data-bw-key')) || el.disabled ||
          el.getAttribute('aria-disabled') === 'true') continue;
      if (el.closest('[aria-hidden="true"]')) {
        if (el.hasAttribute('data-bw-key') || el.tabIndex === 0) mark(el, false);
        continue;
      }
      const owner = groupOf(el);
      if (!owner) continue;
      if (!next.has(owner)) next.set(owner, []);
      next.get(owner).push(el);
    }
    for (const [owner, items] of next) {
      const current = groups.get(owner)?.stop;
      const selected = items.find(el => el.matches('[aria-selected="true"],[aria-pressed="true"]'));
      const stop = items.includes(current) ? current :
        (current && items.find(el => nameOf(el) === nameOf(current))) || selected || items[0];
      groups.set(owner, { items, stop });
      items.forEach(el => mark(el, el === stop));
    }
    for (const owner of groups.keys()) if (!next.has(owner)) groups.delete(owner);
  }
  sync();
  const affects = el => el.nodeType === 1 && (el.hasAttribute('data-bw-key') ||
    el.matches(item) || el.querySelector(item + ',[data-bw-key]'));
  new MutationObserver(records => {
    if (records.some(r => (r.type === 'attributes' && r.target.matches(item)) || Array.from(r.addedNodes).some(affects) ||
        Array.from(r.removedNodes).some(affects))) sync();
  }).observe(document.body, { childList:true, subtree:true, attributes:true, attributeFilter:['aria-hidden'] });

  function remember(event) {
    const el = event.target.closest?.('[data-bw-key]');
    if (!el) return;
    const group = groups.get(groupOf(el));
    if (group) move(group, el);
  }
  document.addEventListener('focusin', remember);
  document.addEventListener('click', remember, true);
  document.addEventListener('keydown', event => {
    const el = event.target.closest?.('[data-bw-key]');
    if (!el || event.altKey || event.metaKey || event.shiftKey) return;
    const owner = groupOf(el);
    const group = groups.get(owner);
    if (!group || !group.items.includes(el)) return;
    const key = event.key;
    if (key === 'Enter' || key === ' ') {
      // If the action replaces the focused item, restore it. A deliberate
      // focus move by the tool or by the visitor always wins.
      const ownerIndex = Array.from(groups.keys()).indexOf(owner);
      const label = nameOf(el);
      const index = group.items.indexOf(el);
      requestAnimationFrame(() => {
        if (el.isConnected || document.activeElement !== document.body) return;
        const next = groups.get(owner) || Array.from(groups.values())[ownerIndex];
        if (!next) return;
        const replacement = next.items.find(n => nameOf(n) === label) || next.items[index];
        if (replacement && replacement.getClientRects().length) {
          move(next, replacement);
          replacement.focus({ preventScroll:true });
        }
      });
      return;
    }
    if (!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Home','End'].includes(key)) return;
    if (event.ctrlKey && key !== 'Home' && key !== 'End') return;
    let items = group.items;
    const first = key === 'Home', last = key === 'End';
    const vertical = key === 'ArrowUp' || key === 'ArrowDown';
    if (mode === 'matrix' && !event.ctrlKey) {
      const row = el.closest('[role="row"]');
      const col = items.filter(n => n.closest('[role="row"]') === row).indexOf(el);
      if (vertical) {
        const rows = owner.querySelectorAll('[role="row"]');
        items = Array.from(rows, r => r.querySelectorAll('[role="gridcell"]')[col]).filter(Boolean);
      } else {
        items = items.filter(n => n.closest('[role="row"]') === row);
      }
    }
    const previous = key === 'ArrowLeft' || key === 'ArrowUp';
    const pos = items.indexOf(el);
    const index = first ? 0 : last ? items.length - 1 : (pos + (previous ? -1 : 1) + items.length) % items.length;
    const target = items[index];
    if (!target || target.disabled) return;
    event.preventDefault();
    move(group, target);
    target.focus();
  }, true);
})();
