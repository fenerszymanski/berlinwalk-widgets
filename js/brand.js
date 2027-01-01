/* brand.js — common runtime for all BerlinWalk widgets
 *
 * Reports content height to the Wix parent so the surrounding HtmlComponent
 * can auto-resize to fit. The parent listens for { type: 'bw-resize', height: N }
 * messages (via Wix Custom Code) and resizes the iframe + its wrappers.
 *
 * IMPORTANT: We must NOT measure document.documentElement.scrollHeight or body
 * heights, because those grow to match the iframe's outer size — which causes
 * a feedback loop (parent grows iframe → html grows → we report bigger → parent
 * grows iframe again → infinite). Instead we measure the bottom edge of body's
 * direct children, which reflects actual widget content regardless of the
 * iframe's outer dimensions.
 */
(function () {
  if (window.parent === window) return; // not embedded — do nothing

  try {
    var params = new URLSearchParams(window.location.search);
    // Tool-page presentation is independent of footer opt-in. Preserve content
    // and attribution on standalone tools and all other embed surfaces.
    if (document.documentElement.hasAttribute('data-bw-ui') &&
        (params.get('surface') === 'tool-page' || window.name === 'bw-fast-tool')) {
      document.documentElement.setAttribute('data-bw-host', 'tool');
    }
    if (params.get('resize') === 'none' || params.get('autoresize') === 'none') return;
  } catch (e) { /* old browser, proceed with resize reporting */ }

  // WebKit can focus a result inside a tall cross-origin frame without
  // bringing it into the outer viewport. Only explicit section links call
  // this helper. The host needs geometry, never labels, URLs or field values.
  if (window.name === 'bw-fast-tool' && params && params.get('surface') === 'tool-page') {
    var revealTask = 0;
    window.bwRevealToolSection = function (element, block) {
      cancelAnimationFrame(revealTask);
      revealTask = requestAnimationFrame(function () {
        if (!element || !element.isConnected) return;
        var box = element.getBoundingClientRect();
        if (box.width < 1 || box.height < 1) return;
        // A newly expanded result can briefly scroll the child document.
        // Send its document position after the new height, in that order.
        var position = Math.round(box.top + (window.pageYOffset || 0));
        reportNow();
        window.parent.postMessage({
          type: 'bw-tool-reveal',
          top: Math.max(0, position),
          size: Math.ceil(box.height),
          block: block || 'start'
        }, 'https://www.walkofberlin.com');
      });
    };
  }

  var lastReported = 0;
  var pending = false;

  function contentHeight() {
    var body = document.body;
    if (!body || !body.children || !body.children.length) return 0;
    var max = 0;
    for (var i = 0; i < body.children.length; i++) {
      var child = body.children[i];
      // Fixed overlays such as modal-style image credits must not influence
      // the iframe's reported content height when they are opened.
      if (child.hasAttribute && child.hasAttribute('data-bw-resize-ignore')) continue;
      var rect = child.getBoundingClientRect();
      // getBoundingClientRect is viewport-relative. Once the frame is a few
      // pixels short the widget can be scrolled, and a measurement taken in
      // that state would report an even smaller height and never recover.
      var bottom = rect.bottom + (window.pageYOffset || 0);
      // getBoundingClientRect ignores margins — add them so iframe doesn't clip
      var cs = window.getComputedStyle ? window.getComputedStyle(child) : null;
      bottom += cs ? (parseFloat(cs.marginBottom) || 0) : 0;
      if (bottom > max) max = bottom;
    }
    // body's own bottom padding and border sit below the last child. Leaving
    // them out sizes the frame shorter than the widget's own document, which
    // reads as a few-pixel scrollbar inside the frame on every widget that
    // declares more bottom padding than the parent's small safety pad.
    var bodyStyle = window.getComputedStyle ? window.getComputedStyle(body) : null;
    if (bodyStyle) {
      max += (parseFloat(bodyStyle.paddingBottom) || 0) +
        (parseFloat(bodyStyle.borderBottomWidth) || 0);
    }
    return Math.ceil(max);
  }

  // A widget nested inside a Wix sandbox reaches the site's resize listener only
  // through window.top, and the listener can only match it back to an iframe by
  // URL because contentWindow !== event.source there. A page opts into that
  // delivery with window.__bwResizePostToTop = true before this script runs; the
  // default single post to window.parent is unchanged for every other widget.
  function postResize(height) {
    var message = { type: 'bw-resize', height: height };
    if (!window.__bwResizePostToTop) {
      try { window.parent.postMessage(message, '*'); } catch (e) { /* parent unreachable, ignore */ }
      return;
    }
    // The host matches a substring of the iframe URL. Its path is sufficient.
    // Keep the entire query and fragment inside the frame.
    message.src = window.location.pathname;
    var posted = false;
    try {
      if (window.top && window.top !== window) { window.top.postMessage(message, '*'); posted = true; }
    } catch (e) { /* cross-origin top, fall through to parent */ }
    try {
      if (!posted || (window.parent && window.parent !== window && window.parent !== window.top)) {
        window.parent.postMessage(message, '*');
      }
    } catch (e) { /* parent unreachable, ignore */ }
  }

  function reportNow() {
    // Opt-in only: async widgets retain their parent's last valid geometry
    // until content (or their explicit empty/error state) has been rendered.
    // All existing widgets without the marker retain their resize behavior.
    if (document.documentElement.hasAttribute('data-bw-resize-pending')) return;
    var h = contentHeight();
    // Skip tiny drift (sub-pixel rendering, font hinting) to avoid loops
    if (h > 0 && Math.abs(h - lastReported) > 2) {
      lastReported = h;
      postResize(h);
    }
  }

  function reportThrottled() {
    if (pending) return;
    pending = true;
    var flushed = false;
    function flush() {
      if (flushed) return;
      flushed = true;
      pending = false;
      reportNow();
    }
    (window.requestAnimationFrame || function (cb) { setTimeout(cb, 16); })(flush);
    // A cross-origin iframe below the fold has its rAF callbacks frozen. Without
    // this fallback the first report after content arrives never flushes, the
    // throttle stays latched, and every later trigger returns early too, so the
    // widget sits at the host's default box until the reader scrolls to it.
    setTimeout(flush, 250);
  }

  var lastViewportWidth = window.innerWidth;
  var widthResize100;
  var widthResize350;

  function reportAfterWidthChange() {
    // A Wix HtmlComponent can become narrower when the page changes breakpoints
    // after the widget has loaded. Its body box can keep the old iframe height
    // while its children wrap lower. Ignore height-only iframe resizes so a
    // parent height update cannot create a resize feedback loop.
    var width = window.innerWidth;
    if (!width || Math.abs(width - lastViewportWidth) < 1) return;
    lastViewportWidth = width;

    reportThrottled();
    clearTimeout(widthResize100);
    clearTimeout(widthResize350);
    // A browser can defer requestAnimationFrame for an iframe that is below
    // the fold. These bounded direct checks still repair the height before a
    // reader reaches it, while lastReported suppresses duplicate messages.
    widthResize100 = setTimeout(reportNow, 100);
    widthResize350 = setTimeout(reportNow, 350);
  }

  // Used by the late first-party CTA runtime below after it changes the body's
  // direct-child content height.
  window.__bwRequestEmbedResize = function () {
    reportNow();
    setTimeout(reportNow, 100);
  };

  // Initial reports
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', reportThrottled);
  } else {
    reportThrottled();
  }
  window.addEventListener('load', reportThrottled);

  // Re-report when widget content changes (clicks, expand/collapse, dynamic).
  // Observe the BODY, not documentElement — the latter grows with iframe size.
  if (typeof ResizeObserver !== 'undefined') {
    try { new ResizeObserver(reportThrottled).observe(document.body); } catch (e) {}
  }

  // Some first-party helpers append a tour CTA or attribution row after the
  // initial load and after the body's own box has already matched the iframe.
  // ResizeObserver on body does not reliably fire for that overflow, so watch
  // DOM additions as well and report the direct-child bottom edge again.
  if (typeof MutationObserver !== 'undefined') {
    try {
      new MutationObserver(reportThrottled).observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
    } catch (e) {}
  }

  // Unlike a content mutation, a width-only responsive change can make the
  // existing controls wrap without changing the body's own observed box.
  window.addEventListener('resize', reportAfterWidthChange);

  // Re-measure after user interactions (calculator buttons, accordion, etc.)
  document.addEventListener('click', function () {
    setTimeout(reportThrottled, 50);
    setTimeout(reportThrottled, 250);
  }, true);

  document.addEventListener('input', function () {
    setTimeout(reportThrottled, 50);
    setTimeout(reportThrottled, 250);
  }, true);

  document.addEventListener('change', function () {
    setTimeout(reportThrottled, 50);
    setTimeout(reportThrottled, 250);
  }, true);

  // Catch late-loading fonts and images
  setTimeout(reportThrottled, 500);
  setTimeout(reportThrottled, 1500);
  setTimeout(reportThrottled, 3000);
})();

/* Attribution badge — injects a "by @walkofberlin" footer link into every
 * widget so embeds on third-party sites carry our branding + backlink. Skipped
 * when ?attribution=none is in the URL (used by gallery preview iframes that
 * don't need a second badge). The first-party BerlinTools shell also passes
 * ?surface=tool-page, which keeps resize reporting but removes the widget-level
 * badge and booking CTA so the parent page owns the single conversion surface.
 * Runs in both standalone and iframe contexts.
 */
(function () {
  // OFF since 27 Nov 2026 (Yusuf: "ikisini de kaldır"): no "Next Berlin Then
  // and Now walk" row and no "by @walkofberlin" badge in any widget, first- or
  // third-party. Flip to true to bring both back; the code below is unchanged.
  var WIDGET_FOOTER_ENABLED = false;
  if (!WIDGET_FOOTER_ENABLED) return;

  // Berlin Then and Now, the paid walking tour (Wix service 145cb27e). The CTA
  // row only appears when that service has a live bookable date; the old
  // hard-coded weekday/start-time schedule is never used for a label.
  var BOOKING_URL = 'https://www.walkofberlin.com/book-berlin-walking-tour/berlin-then-and-now';
  var TOUR_AVAILABILITY_URL = 'https://berlinwalk-content-app.vercel.app/api/booking-calendar-availability?days=60&serviceId=145cb27e-c5bd-456d-bfbd-a09d4d6f5f9d';
  var nextTourSlotRequested = false;
  var params = null;
  var isToolPageSurface = false;
  var isQuickSummary = false;

  try {
    params = new URLSearchParams(window.location.search);
    isToolPageSurface = params.get('surface') === 'tool-page' && window.parent !== window;
  } catch (e) { /* old browser, proceed */ }

  try {
    isQuickSummary = document.documentElement.getAttribute('data-bw-component') === 'quick-summary'
      || /(?:^|\/)quick-summary(?:\/|$)/.test(window.location.pathname || '');
  } catch (e) { /* missing marker/path, keep the global widget contract */ }

  // Redesign C owns this summary's conversion surface in the parent article
  // rail, so its compact tile strip deliberately has no iframe footer CTA.
  var isRedesignCQuickSummary = !!(isQuickSummary && params && params.get('bwredesign') === '1');
  if (isRedesignCQuickSummary) return;

  if (isToolPageSurface) {
    try {
      document.documentElement.setAttribute('data-bw-surface', 'tool-page');
    } catch (e) {}
    return;
  }

  if (params && params.get('attribution') === 'none') return;

  function resolveAdjacentScriptUrl(fileName) {
    try {
      if (document.currentScript && document.currentScript.src) {
        return new URL(fileName, document.currentScript.src).toString();
      }
    } catch (e) {}
    return 'https://fenerszymanski.github.io/berlinwalk-widgets/js/' + fileName;
  }

  var NEXT_TOUR_SLOT_URL = resolveAdjacentScriptUrl('next-tour-slot.js');

  function widgetSlug() {
    var path = (window.location.pathname || '').replace(/\/(index\.html?)?$/, '');
    var parts = path.split('/').filter(Boolean);
    return parts[parts.length - 1] || 'unknown';
  }

  function isFirstPartyEmbed() {
    try {
      var params = new URLSearchParams(window.location.search);
      if (params.get('host') === 'berlinwalk') return true;
    } catch (e) {}
    try {
      if (!document.referrer) return false;
      var refHost = new URL(document.referrer).hostname.toLowerCase();
      return refHost === 'www.berlinwalk.com'
        || refHost === 'berlinwalk.com'
        || refHost.endsWith('.berlinwalk.com')
        || refHost === 'www.walkofberlin.com'
        || refHost === 'walkofberlin.com'
        || refHost.endsWith('.walkofberlin.com');
    } catch (e) {
      return false;
    }
  }

  function badgeUrl(slug) {
    return 'https://walkofberlin.com/'
      + '?utm_source=embed&utm_medium=widget'
      + '&utm_campaign=' + encodeURIComponent(slug)
      + '&utm_content=footer-badge';
  }

  function bookingUrl(slug) {
    var url = new URL(BOOKING_URL);
    url.searchParams.set('utm_source', 'berlinwalk');
    url.searchParams.set('utm_medium', 'widget_tour_cta');
    url.searchParams.set('utm_campaign', 'widget_tour_cta');
    url.searchParams.set('utm_content', slug + '_widget_nextslot');
    return url.toString();
  }

  function badgeNode(slug, extraClass, target) {
    var a = document.createElement('a');
    a.className = 'bw-attr-badge' + (extraClass ? ' ' + extraClass : '');
    a.href = badgeUrl(slug);
    a.target = target || '_blank';
    a.rel = 'noopener';
    a.setAttribute('aria-label', 'BerlinTools by Walk of Berlin. Open walkofberlin.com');
    a.innerHTML =
      '<span class="bw-attr-text">by <strong>@walkofberlin</strong></span>' +
      '<span class="bw-attr-arrow" aria-hidden="true">&rarr;</span>';
    return a;
  }

  function requestContentReflow() {
    // The resize reporter lives in the first runtime block above. Explicitly
    // notify it after this late footer changes document height; this is more
    // reliable than relying only on body observation in embedded Wix frames.
    if (typeof window.__bwRequestEmbedResize === 'function') {
      window.__bwRequestEmbedResize();
    }
  }

  function injectBadgeOnly() {
    // Quick Summary already carries its own BERLINWALK.COM line. Do not add a
    // second, green global attribution surface when no tour slot is available.
    if (isQuickSummary) return;
    if (document.querySelector('.bw-attr-badge')) return;
    var slug = widgetSlug();
    document.body.appendChild(badgeNode(slug));
    requestContentReflow();
  }

  function ensureNextTourSlotHelper(done, fail) {
    if (typeof window.bwLiveNextTourSlot === 'function') {
      if (done) done();
      return;
    }
    if (nextTourSlotRequested) return;
    nextTourSlotRequested = true;
    var script = document.createElement('script');
    script.src = NEXT_TOUR_SLOT_URL;
    script.async = true;
    script.onload = function () {
      if (done) done();
    };
    script.onerror = function () {
      if (fail) fail();
    };
    document.head.appendChild(script);
  }

  function tourCtaText(slot) {
    if (slot && slot.relativeLabel && slot.slotsLabel) {
      return 'Next Berlin Then and Now walk' + (slot.slotCount > 1 ? 's' : '') + ': ' + slot.relativeLabel + ' ' + slot.slotsLabel;
    }
    return '';
  }

  function injectFirstPartyTourCta() {
    var slug = widgetSlug();
    var live = null;
    try {
      if (typeof window.bwLiveNextTourSlot === 'function') {
        live = window.bwLiveNextTourSlot({ days: 60, endpoint: TOUR_AVAILABILITY_URL });
      }
    } catch (e) {}
    if (!live || typeof live.then !== 'function') {
      injectBadgeOnly();
      return;
    }
    live.then(function (liveSlot) {
      var text = tourCtaText(liveSlot);
      if (!text) {
        injectBadgeOnly();
        return;
      }
      renderFirstPartyTourCta(slug, text);
    }, injectBadgeOnly);
  }

  function renderFirstPartyTourCta(slug, text) {
    var existing = document.querySelector('.bw-tour-cta-row');
    if (existing) {
      if (isQuickSummary) {
        existing.classList.add('bw-tour-cta-row--full');
        Array.prototype.forEach.call(existing.querySelectorAll('.bw-attr-badge'), function (badge) { badge.remove(); });
      }
      var existingText = existing.querySelector('.bw-tour-cta-text');
      if (existingText && existingText.textContent !== text) existingText.textContent = text;
      requestContentReflow();
      return;
    }
    var row = document.createElement('div');
    row.className = 'bw-tour-cta-row' + (isQuickSummary ? ' bw-tour-cta-row--full' : '');
    row.innerHTML =
      '<a class="bw-tour-cta-link" href="' + bookingUrl(slug) + '" target="_top" rel="noopener">\
        <span class="bw-tour-cta-text">' + text + '</span>\
      </a>';
    if (!isQuickSummary) row.appendChild(badgeNode(slug, 'bw-attr-badge-inline', '_top'));
    document.body.appendChild(row);
    requestContentReflow();
  }

  function inject() {
    if (!isFirstPartyEmbed()) {
      injectBadgeOnly();
      return;
    }
    ensureNextTourSlotHelper(injectFirstPartyTourCta, injectBadgeOnly);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inject);
  } else {
    inject();
  }
})();

// Dated Then and Now offer: only existing guided-tour prices are decorated.
(function(){if(document.querySelector('script[data-bw-tour-offer-loader]'))return;var s=document.createElement('script');s.dataset.bwTourOfferLoader='';s.src='https://app.berlinwalk.com/then-and-now-landing/tour-offer.js?v=20261008-layout1';document.head.appendChild(s);})();

/* Several tools redraw a complete row of choices when one is selected.
   Keep the same choice focused when possible. A tool can name its new
   question or result when a control goes away. Explicit focus always wins. */
(function () {
  'use strict';
  if (!document.documentElement.hasAttribute('data-bw-ui')) return;
  let pending = 0;
  const content = el => (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g,' ');
  const usable = el => el && !el.disabled && !el.closest('[hidden],[inert],[aria-hidden=true]') &&
    el.getClientRects().length && getComputedStyle(el).visibility === 'visible';
  function remember(event) {
    if (event.type === 'click' ? event.detail !== 0 : !['Enter',' '].includes(event.key)) return;
    const button = document.activeElement;
    if (!button?.matches('button,[role=button],[role=tab],[role=radio]') || !button.contains(event.target)) return;
    const region = button.parentElement?.closest('[id]');
    const step = button.closest('[data-bw-focus-next]');
    const group = button.classList[0];
    const id = button.id, name = content(button), tag = button.localName;
    const keys = Object.keys(button.dataset).filter(k => !/^bw/.test(k)).map(k => [k, button.dataset[k]]);
    const scope = button.parentElement;
    const role = button.getAttribute('role');
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      if (!document.hasFocus() || (document.activeElement !== document.body && document.activeElement !== button)) return;
      if (button.isConnected && usable(button)) {
        if (button.ownerSVGElement && document.activeElement !== button) button.focus({preventScroll:true});
        return;
      }
      let next;
      if (id) next = document.getElementById(id);
      else {
        const root = scope.isConnected ? scope : region && document.getElementById(region.id);
        const choices = !root || (!keys.length && !name) ? [] : Array.from(root.getElementsByTagName(tag)).filter(el =>
          el.getAttribute('role') === role && (keys.length ? keys.every(([k,v]) => el.dataset[k] === v) : content(el) === name));
        if (choices.length === 1) next = choices[0];
        else if (group && keys.length && choices.filter(el => el.classList.contains(group)).length === 1) {
          next = choices.find(el => el.classList.contains(group));
        } else if (name) {
          const exact = choices.filter(el => content(el) === name);
          if (exact.length === 1) next = exact[0];
        }
      }
      if (next?.localName === tag && usable(next)) {
        next.focus({preventScroll:true});
        return;
      }
      if (!step?.isConnected) return;
      const target = Array.from(step.querySelectorAll(step.dataset.bwFocusNext)).find(usable);
      if (!target) return;
      if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) target.tabIndex = -1;
      target.focus({preventScroll:true});
      const box = target.getBoundingClientRect();
      if (box.top < 0 || box.top > innerHeight - 24) target.scrollIntoView({block:'nearest'});
    });
  }
  document.addEventListener('keydown',remember,true);
  document.addEventListener('click',remember,true);
  document.addEventListener('pointerdown',() => cancelAnimationFrame(pending),true);
})();
