/* Add keyboard navigation to tool tab lists. The widget owns selection,
   content updates, links and measurements. Follow its current state even
   when a click replaces every button in the list. */
(() => {
  for (const list of document.querySelectorAll('[role="tablist"]')) {
    const buttons = () => [...list.querySelectorAll('button[role="tab"]')].filter(tab =>
      !tab.disabled && !tab.hidden && tab.getAttribute('aria-disabled') !== 'true');
    function sync() {
      const tabs = buttons();
      const active = tabs.find(tab => tab.getAttribute('aria-selected') === 'true') || tabs[0];
      for (const tab of tabs) tab.tabIndex = tab === active ? 0 : -1;
      return active;
    }
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(list,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-selected','disabled','aria-disabled','hidden']});
    list.addEventListener('keydown', event => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const tabs = buttons();
      const i = tabs.indexOf(event.target);
      if (i < 0 || tabs.length < 2) return;
      const vertical = list.getAttribute('aria-orientation') === 'vertical';
      const prev = vertical ? 'ArrowUp' : 'ArrowLeft', next = vertical ? 'ArrowDown' : 'ArrowRight';
      let to;
      if (event.key === 'Home') to = 0;
      else if (event.key === 'End') to = tabs.length - 1;
      else if (event.key === prev) to = (i + tabs.length - 1) % tabs.length;
      else if (event.key === next) to = (i + 1) % tabs.length;
      else return;
      event.preventDefault();
      if (to !== i) tabs[to].click();
      sync()?.focus();
    });
    list.addEventListener('click', event => {
      const tab = event.target.closest('button[role="tab"]');
      if (!tab || document.activeElement !== tab) return;
      queueMicrotask(() => {
        if (!tab.isConnected && document.activeElement === document.body) sync()?.focus({preventScroll:true});
      });
    },true);
  }
})();
