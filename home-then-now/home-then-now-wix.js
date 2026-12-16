/* Homepage-only adapter for "Berlin, then and now". Disable its Wix embed to restore the previous page. */
(() => {
  'use strict';
  if (window.__bwHomeThenNowAdapter) return;
  window.__bwHomeThenNowAdapter = true;
  const base = new URL('./', document.currentScript.src);
  const style = document.createElement('style');
  style.textContent = `
    html.bw-home-then-now-active, html.bw-home-then-now-active body { overflow-x:clip!important; }
    #c1dmp .bw-home-then-now-layout { display:flex!important; flex-direction:column!important; gap:0!important; height:auto!important; min-height:0!important; }
    #c1dmp .bw-home-then-now-layout > #comp-kbgakxea { position:relative!important; inset:auto!important; order:0!important; flex:none!important; width:100%!important; margin:0!important; min-height:var(--bw-home-header-h,0px)!important; }
    #c1dmp .bw-home-then-now-layout > #PAGE_SECTIONSc1dmp { display:block!important; order:1!important; width:100%!important; min-height:0!important; height:auto!important; margin:0!important; padding:0!important; }
    #PAGE_SECTIONSc1dmp.bw-home-then-now-mounted > :not(bw-home-then-now) { display:none!important; }
    #PAGE_SECTIONSc1dmp.bw-home-then-now-mounted > bw-home-then-now { display:block!important; width:100%!important; pointer-events:auto!important; }
    #c1dmp .bw-home-then-now-layout > #comp-mpbojue4 { order:2!important; position:relative!important; inset:auto!important; width:100%!important; margin:0!important; }
  `;
  // Enhance only the currently mounted home header and its portalled menus.
  // Leave the global header definition and every non-home route intact.
  // Match the four home navigation groups in the footer. The shared footer continues
  // to own the wordmark, newsletter, social, legal, privacy and image-credit controls.
  let footerRoot = null;
  function installFooter() {
    const footer = document.getElementById('bw-site-footer-restore');
    if (!footer || footerRoot === footer || !component?.homeNavigation) return;
    const { groups, de, url } = component.homeNavigation;
    const cols = [...footer.querySelectorAll('.bw-footer-col')];
    const bottom = footer.querySelector('.bw-footer-bottom-links');
    if (cols.length !== 4 || !bottom || cols.some(n => !n.querySelector('h3') || !n.querySelector('.bw-footer-links'))) return;
    footerRoot = footer;
    const cleanup = [];
    const make = ([name, href]) => {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = name;
      if (href === url) a.setAttribute('aria-haspopup','dialog');
      a.addEventListener('click', event => {
        if (event.button !== 0 || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        event.stopPropagation();
        if (href === url && component?.showWalkDates && typeof window.HTMLDialogElement?.prototype.showModal === 'function') {
          component.showWalkDates(a, 'footer');
        } else if (href.startsWith('#bwh-')) goToSection(href);
        else location.assign(a.href);
      });
      return a;
    };
    const configs = de ? [] : [['Store',groups.shop],['Walking Tours',groups.walk],['Blog',groups.blog],['Free tools',groups.tools]];
    configs.forEach(([title, items], i) => {
      const col = cols[i], h = col.querySelector('h3'), links = col.querySelector('.bw-footer-links');
      const oldLinks = [...links.childNodes], oldTitle = h.textContent, oldLabel = col.getAttribute('aria-label');
      cleanup.push(() => {
        col.setAttribute('aria-label', oldLabel);
        h.textContent = oldTitle;
        links.replaceChildren(...oldLinks);
      });
      h.textContent = title;
      col.setAttribute('aria-label', title);
      links.replaceChildren(...items.slice(0,4).map(make));
    });
    const up = make([de ? 'Nach oben ↑' : 'Back to top ↑','#bwh-top']);
    bottom.append(up);
    restore.set(footer, () => { up.remove(); cleanup.forEach(fn => fn()); footerRoot = null; });
  }
  function goToSection(href) {
    const target = component.querySelector(href);
    if (!target) return;
    target.tabIndex = -1;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  }

  let headerHost, menuObserver, frame;
  const restore = new Map();
  function clearHomeMenu() {
    menuObserver?.disconnect();
    headerHost = null;
    cancelAnimationFrame(frame);
    for (const reset of restore.values()) reset();
    restore.clear();
  }
  function watchHomeMenu() {
    installFooter();
    const host = layout?.querySelector(':scope > #comp-kbgakxea');
    if (!host || !component?.homeNavigation || host === headerHost) return;
    clearHomeMenu();
    headerHost = host;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(installMenu);
    };
    menuObserver = new MutationObserver(schedule);
    menuObserver.observe(host, {childList:true, subtree:true});
    schedule();
  }
  function installMenu() {
    if (!headerHost?.isConnected || !component?.isConnected || location.pathname !== '/') return;
    const {groups, de, personalPrints, url} = component.homeNavigation;
    for (const [node, reset] of restore) if (!node.isConnected) { reset(); restore.delete(node); }
    for (const main of headerHost.querySelectorAll('.bw-header-main')) {
      const burger = main.querySelector('.bw-header-hamburger');
      const mobile = document.getElementById(burger?.getAttribute('aria-controls'));
      const header = main.closest('.bw-header-wrap')?.parentElement;
      const link = (text, href, trigger) => {
        const a = document.createElement('a');
        a.textContent = text;
        a.href = href;
        if (href === url) {
          a.setAttribute('data-bwh-book','');
          a.setAttribute('aria-haspopup','dialog');
        }
        a.addEventListener('click', event => {
          if (event.button !== 0 || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
          event.preventDefault();
          event.stopPropagation();
          if (mobile?.classList.contains('bw-header-mobile-open')) mobile.querySelector('.bw-header-mobile-close')?.click();
          header?._closeDropdowns?.();
          if (href === url && component?.showWalkDates && typeof window.HTMLDialogElement?.prototype.showModal === 'function') {
            component.showWalkDates(trigger || a, 'header', () => header?._closeDropdowns?.());
          } else if (href.startsWith('#bwh-')) {
            goToSection(href);
          } else location.assign(a.href);
        });
        return a;
      };
      if (!main.querySelector('[data-bwh-head-date]')) {
        const action = link(de ? 'Tourtermine · 15 €' : 'See walk dates · €15', url);
        action.setAttribute('data-bwh-head-date','');
        const icon = component.querySelector('.bwh-quick-links [data-bwh-dates] svg');
        if (icon) action.prepend(icon.cloneNode(true));
        main.append(action);
        restore.set(action, () => action.remove());
      }
      // The German homepage keeps the full Store menu. Add the same shortcut next
      // to the existing poster links in both portals, without replacing the groups.
      if (de && personalPrints) {
        const toggle = main.querySelector('[aria-controls$="-shop-menu"]');
        const desktop = document.getElementById(toggle?.getAttribute('aria-controls'));
        const details = mobile?.querySelector('details[data-bw-menu-group="shop"]');
        for (const container of [desktop, details]) {
          // The group heading includes guides and tours. The Audiotouren child stays audio-only.
          const explore = container?.querySelector('.bw-header-store-group-title[href$="/category/all-products?tab=audio"]');
          if (explore) {
            const original = explore.getAttribute('href');
            explore.href = original.replace('?tab=audio', '?tab=all&view=explore');
            restore.set(explore, () => explore.setAttribute('href', original));
          }
          const posters = container?.querySelector('.bw-header-store-group-title[href$="/category/all-products?tab=print"]');
          const list = container === desktop ? posters?.parentElement.querySelector('ul') : posters?.parentElement;
          if (!list || Array.from(list.querySelectorAll('a')).some(a => a.href === personalPrints[1])) continue;
          const a = link(...personalPrints, container === desktop ? toggle : burger);
          const row = container === desktop ? document.createElement('li') : a;
          if (row !== a) row.append(a);
          if (container === desktop) list.insertBefore(row, list.children[1] || null);
          else posters.after(row);
          restore.set(row, () => row.remove());
        }
      }
      for (const [key, items] of Object.entries(groups)) {
        const trigger = main.querySelector(`[aria-controls$="-${key}-menu"]`);
        const desktop = document.getElementById(trigger?.getAttribute('aria-controls'));
        const details = mobile?.querySelector(`details[data-bw-menu-group="${key}"]`);
        for (const container of [desktop, details]) {
          if (!container || restore.has(container)) continue;
          const original = [...container.childNodes];
          const summary = container.querySelector('summary');
          const links = items.map(([name, href]) => {
            const a = link(name, href, summary ? burger : trigger);
            if (summary) return a;
            const li = document.createElement('li');
            li.append(a);
            return li;
          });
          container.setAttribute('data-bwh-list', key);
          container.replaceChildren(...(summary ? [summary] : []), ...links);
          restore.set(container, () => {
            container.removeAttribute('data-bwh-list');
            container.replaceChildren(...original);
          });
        }
      }
    }
  }
  style.textContent += `
    html.bw-home-then-now-active #bw-site-footer-restore .bw-footer-col a {font:500 14px/1.45 'BWH Space Grotesk',sans-serif;min-height:36px;display:flex;align-items:center}
    html.bw-home-then-now-active #bw-site-footer-restore .bw-footer-col .bw-footer-links {gap:4px}
    html.bw-home-then-now-active #bw-site-footer-restore p {font:400 16px/1.5 'BWH Space Grotesk',sans-serif}
    @media(max-width:760px){html.bw-home-then-now-active #bw-site-footer-restore .bw-footer-col a {min-height:44px}}
    html.bw-home-then-now-active:has(.bwh-modal[open]) {overflow:hidden!important}
    html.bw-home-then-now-active [data-bwh-head-date] {display:none!important}
    html.bw-home-then-now-active .bw-header-submenu[data-bwh-list]:not([hidden]) {display:block!important;width:min(298px,calc(100vw - 28px))!important;padding:9px!important;border-radius:12px!important;max-height:calc(100dvh - 118px)!important;overflow-y:auto!important}
    html.bw-home-then-now-active [data-bwh-list] a {display:flex!important;align-items:center!important;padding:10px 13px!important;font:600 15px/1.35 'BWH Space Grotesk',sans-serif!important;min-height:44px!important;letter-spacing:0!important;border-radius:8px!important;text-transform:none!important}
    html.bw-home-then-now-active [data-bwh-list] a[data-bwh-book] {background:#ffe600!important;color:#102414!important;font-weight:700!important}
    html.bw-home-then-now-active [data-bwh-list] a:focus-visible,html.bw-home-then-now-active [data-bwh-head-date]:focus-visible {outline:3px solid #166cca!important}
    html.bw-home-then-now-active .bw-header-main .bw-header-store-expand {width:44px!important;min-width:44px!important;min-height:44px!important;justify-content:center!important;margin-inline:0 -16px!important}
    @media(min-width:981px){
      html.bw-home-then-now-active .bw-header-main [data-bwh-head-date] {display:inline-flex!important;align-items:center;justify-content:center;flex:none;gap:8px;white-space:nowrap;min-height:46px;padding:10px 18px;font:700 15px/1.25 'BWH Space Grotesk',sans-serif;text-decoration:none;background:#ffe600;color:#102414!important;border-radius:100px}
      html.bw-home-then-now-active [data-bwh-head-date]:hover {background:#ffed65}
      html.bw-home-then-now-active .bw-header-main {gap:clamp(16px,2.4vw,36px)!important}
      html.bw-home-then-now-active .bw-header-main .bw-header-nav-list {gap:clamp(18px,2.15vw,34px)!important}
    }
    @media(min-width:1161px){
      html.bw-home-then-now-active #comp-kbgakxea .bw-header-main {box-sizing:border-box;max-width:none!important;padding-inline:max(4.4vw,calc((100% - 1220px)/2))!important;padding-block:24px!important}
      html.bw-home-then-now-active #comp-kbgakxea .bw-header-logo img {width:218px!important;height:auto!important}
    }
    @media(min-width:981px) and (max-width:1160px){
      html.bw-home-then-now-active .bw-header-main .bw-header-logo img {width:176px!important;height:auto!important}
      html.bw-home-then-now-active .bw-header-main .bw-header-dropdown-trigger,html.bw-home-then-now-active .bw-header-main .bw-header-store-link {font-size:17px!important}
      html.bw-home-then-now-active .bw-header-main [data-bwh-head-date] {padding-inline:13px;font-size:14px}
    }
    @media(max-width:980px){
      html.bw-home-then-now-active #comp-kbgakxea .bw-header-main {padding-block:10px!important;min-height:64px!important}
      html.bw-home-then-now-active #comp-kbgakxea .bw-header-logo img {width:174px!important;height:auto!important}
      html.bw-home-then-now-active #comp-kbgakxea .bw-header-hamburger {min-width:44px;min-height:44px}
    }
  `;

  document.head.appendChild(style);
  // The HEAD embed starts CSS and the element in parallel with this adapter.
  // Reuse those nodes even when either resource finished before we executed.
  let css = document.querySelector('link[rel="stylesheet"][data-bw-home-then-now-css],style[data-bw-home-then-now-css]');
  if (!css) {
    css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = new URL('home-then-now.css?release=home-then-now-20261212', base).href;
    css.dataset.bwHomeThenNowCss = 'true';
  }
  let cssReady = css.localName === 'style' || !!css.sheet;
  css.addEventListener('load', () => { cssReady = true; reconcile(); }, { once: true });
  if (!css.isConnected) document.head.appendChild(css);
  let script = document.head.querySelector('script[data-bw-home-then-now-script]');
  if (!script && !customElements.get('bw-home-then-now')) {
    script = document.createElement('script');
    script.src = new URL('home-then-now-element.js?release=home-then-now-20261212', base).href;
    script.dataset.bwHomeThenNowScript = 'true';
  }
  if (script) {
    script.addEventListener('load', reconcile, { once: true });
    if (!script.isConnected) document.head.appendChild(script);
  }
  let mounted = null;
  let layout = null;
  let component = null;
  let earlyOfferRefreshed = false;
  let headerSection = null;
  let headerObserver = null;
  // Wix sometimes client-renders the whole page: for a frame or two every section,
  // the header included, is an empty placeholder. Keep the header's last real
  // height reserved so the page below it does not jump (CLS, 8 Dec 2026).
  function watchHeader() {
    watchHomeMenu();
    const section = layout?.querySelector(':scope > #comp-kbgakxea > section');
    if (!section || section === headerSection || !('ResizeObserver' in window)) return;
    headerObserver = headerObserver || new ResizeObserver((entries) => {
      const entry = entries[entries.length - 1];
      const height = Math.round(entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height);
      if (height >= 40) document.documentElement.style.setProperty('--bw-home-header-h', height + 'px');
    });
    if (headerSection) headerObserver.unobserve(headerSection);
    headerSection = section;
    headerObserver.observe(section);
  }
  function setClass(node, name, active) {
    if (node && node.classList.contains(name) !== active) node.classList.toggle(name, active);
  }
  function mountIntact() {
    return mounted?.isConnected && component?.parentElement === mounted
      && mounted.parentElement === layout
      && mounted.classList.contains('bw-home-then-now-mounted')
      && layout.classList.contains('bw-home-then-now-layout')
      && document.documentElement.classList.contains('bw-home-then-now-active');
  }
  function clearMount() {
    clearHomeMenu();
    setClass(layout, 'bw-home-then-now-layout', false);
    setClass(mounted, 'bw-home-then-now-mounted', false);
    mounted = null;
    layout = null;
  }
  function reconcile() {
    const readyScreen = window.__bwHomeReadyBoot;
    if (readyScreen?.ready || readyScreen?.pending) {
      component?.remove();
      clearMount();
      setClass(document.documentElement, 'bw-home-then-now-active', false);
      return;
    }
    const isHome = location.pathname === '/';
    if (!isHome) {
      setClass(document.documentElement, 'bw-home-then-now-active', false);
      component?.remove();
      clearMount();
      return;
    }
    if (!cssReady || !customElements.get('bw-home-then-now')) return;
    if (mountIntact()) { watchHeader(); return; }
    const main = document.getElementById('PAGE_SECTIONSc1dmp');
    // Do not wait for the native hero: during a Wix client render the sections are
    // empty placeholders, and an unmounted frame let the footer jump into view
    // (mobile CLS 0.40, desktop 0.16, 8 Dec 2026).
    if (!main || !main.parentElement.querySelector('#comp-kbgakxea')) return;
    if (mounted !== main || layout !== main.parentElement) clearMount();
    const existing = main.querySelector('bw-home-then-now');
    if (existing) {
      component = existing;
    } else {
      // Reuse the rendered node when Wix hydration replaces the container, so the
      // element is not rebuilt (and its letter form state is not lost).
      if (!component) {
        component = document.createElement('bw-home-then-now');
        component.setAttribute('embedded', '');
      }
      main.prepend(component);
    }
    setClass(main, 'bw-home-then-now-mounted', true);
    setClass(document.documentElement, 'bw-home-then-now-active', true);
    setClass(main.parentElement, 'bw-home-then-now-layout', true);
    mounted = main;
    layout = main.parentElement;
    watchHeader();
    // An early mount can paint before the offer's DOMContentLoaded pass.
    // Render only this component; the global observer waits for document parsing.
    if (!earlyOfferRefreshed && document.readyState === 'loading'
      && typeof window.BWTourOffer?.render === 'function') {
      earlyOfferRefreshed = true;
      window.BWTourOffer.render(component);
    }
  }
  let scheduled = false;
  new MutationObserver(() => {
    // Element content and price text change inside the mounted page.
    // They cannot affect its placement: avoid re-querying the Wix shell or
    // rewriting its classes for every such change (including our own mount).
    if (window.__bwHomeReadyBoot?.ready || window.__bwHomeReadyBoot?.pending) return;
    if (location.pathname === '/') {
      if (!footerRoot?.isConnected && mountIntact()) installFooter();
      if (!cssReady || !customElements.get('bw-home-then-now')
        || (mountIntact() && headerSection?.isConnected)) return;
    } else if (!mounted) return;
    if (scheduled) return;
    scheduled = true;
    // rAF alone stalls in hidden or throttled views (some in-app browsers);
    // the timer makes sure a Wix re-render never leaves the page unmounted.
    const run = () => { if (!scheduled) return; scheduled = false; reconcile(); };
    requestAnimationFrame(run);
    setTimeout(run, 150);
  }).observe(document.documentElement, { childList:true, subtree:true });
  window.addEventListener('popstate', reconcile);
  window.addEventListener('bw-home-ready', reconcile);
  customElements.whenDefined('bw-home-then-now').then(reconcile);
  reconcile();
})();
