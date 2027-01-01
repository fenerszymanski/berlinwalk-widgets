/* widgets-hub-element.js — <bw-widgets-hub> Custom Element.
 *
 * Renders the third-party widget embed gallery directly into the parent page's
 * light DOM (no Shadow DOM, no iframe) so Google indexes every widget title,
 * description, deep link, and backlink as native page content. Mirrors the
 * <bw-tools-hub> pattern used at /berlin-tools.
 *
 * Usage on the Wix /widgets page:
 *   <bw-widgets-hub></bw-widgets-hub>
 *   <script src="https://fenerszymanski.github.io/berlinwalk-widgets/widgets-hub/widgets-hub-element.js"></script>
 *
 * The element fetches tools-hub/data.json (single source of truth: any tool
 * added there appears here automatically), loads embed-resize.js for the
 * preview iframes' auto-height, and offers Standard / Light / Dark themes
 * in the per-widget embed snippet panel.
 */

const BW_WIDGETS_HUB_DATA_URL = 'https://fenerszymanski.github.io/berlinwalk-widgets/tools-hub/data.json?v=20270101';
const BW_EMBED_RESIZE_URL = 'https://fenerszymanski.github.io/berlinwalk-widgets/embed-resize.js';
// Wobby, the brand headline face (25 Nov 2026): the Wix-hosted site font, the same file every other Wobby heading on the site loads.
// Used only for this gallery's own page headings and widget card titles. The embed snippets that visitors copy stay Arial (third-party sites do not have Wobby).
const BW_WIDGETS_HUB_WOBBY_URL = 'https://fenerszymanski.github.io/berlinwalk-widgets/brand/fonts/wobby/Wobby-Regular.woff2';

// A second Wix mount must not discard the query the visitor just typed.
// Keep this handoff in this page only, for the short hydration window.
let bwGalleryHandoff;

// Wix briefly moves focus to the page's scroll anchor just after hydration.
// Only follow the edit already in progress. A new user action always wins.
function bwRestoreWidgetEdit(field,restore) {
  const active = document.activeElement;
  if (active && active !== document.body && active !== field && active.id !== 'SCROLL_TO_TOP') return;
  if (!field.isConnected) return;
  restore();
  if (document.activeElement !== field) return;
  const pending = new AbortController();
  const stop = () => pending.abort();
  const options = {capture:true,signal:pending.signal};
  for (const type of ['pointerdown','keydown','input','wheel','touchstart']) {
    document.addEventListener(type,stop,{...options,passive:true});
  }
  setTimeout(stop,250);
  field.addEventListener('blur',e => {
    const next = e.relatedTarget;
    if (next?.id !== 'SCROLL_TO_TOP') return stop();
    requestAnimationFrame(() => {
      if (!pending.signal.aborted && field.isConnected && document.activeElement === next) {
        stop();
        restore();
      }
    });
  },{once:true,signal:pending.signal});
}


const BW_WIDGETS_THEMES = {
  standard: {
    label: 'Standard',
    desc: 'Brand green on transparent. Sits on the host site background.',
    aside: '',
    headingColor: '#1B5E20',
    textColor: '#212121',
    linkColor: '#1B5E20',
    footerStrong: '#1B5E20',
    footerArrow: '#1B5E20',
    swatchBg: '#1B5E20',
    swatchBorder: '#1B5E20'
  },
  light: {
    label: 'Light',
    desc: 'Brand cream card. Green heading, yellow accents.',
    aside: 'background:#FAFAF5; border:1px solid #DCE8C8; border-left:4px solid #FFE600; padding:18px 20px 14px; border-radius:10px;',
    headingColor: '#1B5E20',
    textColor: '#212121',
    linkColor: '#1B5E20',
    footerStrong: '#1B5E20',
    footerArrow: '#1B5E20',
    swatchBg: '#FAFAF5',
    swatchBorder: '#FFE600'
  },
  dark: {
    label: 'Dark',
    desc: 'Brand black card. White heading, yellow accents.',
    aside: 'background:#212121; padding:20px 20px 16px; border-radius:10px; color:#FAFAF5;',
    headingColor: '#FFFFFF',
    textColor: '#EFEFEF',
    linkColor: '#FFE600',
    footerStrong: '#FFE600',
    footerArrow: '#FFE600',
    swatchBg: '#212121',
    swatchBorder: '#FFE600'
  }
};

class BWWidgetsHubElement extends HTMLElement {
  constructor() {
    super();
    this._life = null;
  }

  connectedCallback() {
    this._life?.abort();
    this._life = new AbortController();
    this._fromWix = !!this.closest('#comp-mp9s5n32') && ['/widgets','/widgets/'].includes(location.pathname);
    this._pageURL = location.href;
    const saved = this._fromWix && bwGalleryHandoff?.page === location.href ? bwGalleryHandoff : null;
    if (this._fromWix) bwGalleryHandoff = null;
    this._renderShell();
    this._loadResizeScript();
    this._bindGlobalHandlers();
    const query = this.querySelector('#bw-widget-query');
    const topic = this.querySelector('#bw-widget-topic');
    this._searchFocus = '';
    if (this._fromWix) {
      const track = e => { this._searchFocus = e.target === query ? 'query' : e.target === topic ? 'topic' : ''; };
      for (const event of ['pointerdown','focusin']) {
        document.addEventListener(event,track,{signal:this._life.signal});
      }
    }
    if (saved) {
      query.value = saved.value;
      this.querySelector('.bw-terms-card').open = saved.terms;
      if (saved.focus === 'query') bwRestoreWidgetEdit(query,() => {
        query.focus({preventScroll:true});
        query.setSelectionRange(saved.start,saved.end,saved.direction);
      });
    }
    this._loadDataAndRender(saved);
  }

  disconnectedCallback() {
    this._life?.abort();
    const field = this.querySelector('#bw-widget-query');
    if (this._fromWix && field && this._pageURL === location.href) {
      const saved = bwGalleryHandoff = {
        page:this._pageURL, data:this._payload, focus:this._searchFocus,
        value:field.value, start:field.selectionStart, end:field.selectionEnd, direction:field.selectionDirection,
        topic:this.querySelector('#bw-widget-topic')?.value,
        terms:!!this.querySelector('.bw-terms-card')?.open
      };
      setTimeout(() => { if (bwGalleryHandoff === saved) bwGalleryHandoff = null; },2500);
    }
    this._payload = null;
  }

  _loadResizeScript() {
    if (document.querySelector('script[data-bw-embed-resize]')) return;
    const s = document.createElement('script');
    s.src = BW_EMBED_RESIZE_URL;
    s.async = true;
    s.setAttribute('data-bw-embed-resize', '');
    document.head.appendChild(s);
  }

  _renderShell() {
    // Wix caps these two native /widgets hosts at 99,999px. Let the gallery's
    // real content set their height so the last mobile cards precede the footer.
    const nativeGalleryHeight = /^\/widgets\/?$/.test(window.location.pathname) ? `
        #PAGE_SECTIONSbmge5 #comp-mp9s515e,
        #PAGE_SECTIONSbmge5 #comp-mp9s5n32,
        #PAGE_SECTIONSbmge5 #comp-mp9s5n32 > bw-widgets-hub {
          height: auto !important;
          min-height: 0 !important;
          max-height: none !important;
        }
    ` : '';
    this.innerHTML = `
      <style>
        ${nativeGalleryHeight}
        @font-face {
          font-family: Wobby;
          font-style: normal;
          font-weight: 400;
          font-display: swap;
          src: url(${BW_WIDGETS_HUB_WOBBY_URL}) format('woff2');
        }

        bw-widgets-hub {
          display: block;
          width: 100%;
        }

        @font-face{
          font-family:BWGallery;
          font-weight:300 700;
          font-display:swap;
          src:url("https://fenerszymanski.github.io/berlinwalk-widgets/home-two-doors/assets/fonts/SpaceGrotesk-Variable-latin.woff2") format("woff2");
        }
        .bw-widgets-hub {
          color:#123d18;
          font:450 16px/1.49 BWGallery,Montserrat,Arial,sans-serif;
          background:#fafaf5;
          width:100%;
          --pad:clamp(15px,4vw,36px);
        }
        .bw-widgets-hub [hidden]{display:none!important}
        .bw-widgets-hub *,.bw-widgets-hub *::before,.bw-widgets-hub *::after{box-sizing:border-box}
        .bw-widgets-hub :is(h1,h2,h3,p){margin:0;overflow-wrap:anywhere}
        .bw-widgets-hub :is(h1,h2,h3) {font:400 32px/1.13 Wobby,Montserrat,sans-serif;letter-spacing:0;text-wrap:balance;font-synthesis:none}
        .bw-widgets-hub a {color:#18531e;text-underline-offset:3px}
        .bw-widgets-hub :is(button,input,select,textarea){font:inherit;color:#123d18}
        .bw-widgets-hub :is(button,select,summary){cursor:pointer;touch-action:manipulation}
        .bw-widgets-hub button {display:inline-flex;align-items:center;justify-content:center;min-height:44px;background:white;padding:9px 16px;border:1px solid #799778;border-radius:10px;font-weight:650;font-size:15px;text-align:center;line-height:1.28}
        .bw-widgets-hub :is(button,a,select,input,textarea,summary,[tabindex]):focus-visible{outline:3px solid #123d18!important;outline-offset:2px!important;box-shadow:0 0 0 6px white}
        .bw-widgets-hub .bw-hub-hero,.bw-widgets-hub .bw-hub-footer{background:#123d18;color:#fff;padding:clamp(25px,4vw,42px) var(--pad)}
        .bw-widgets-hub .bw-hub-hero-inner,.bw-widgets-hub .bw-hub-main{max-width:1020px;margin:0 auto}
        .bw-widgets-hub h1{font-size:clamp(38px,6vw,57px);color:white}
        .bw-widgets-hub h1 span{color:#ffe600}
        .bw-widgets-hub .bw-hero-lead{font-size:clamp(16px,2vw,18px);max-width:61ch;margin-top:8px;color:#fff}
        .bw-widgets-hub .bw-find{margin-top:22px;display:grid;grid-template-columns:minmax(0,1.8fr) minmax(205px,1fr) max-content;gap:12px;align-items:end}
        .bw-widgets-hub .bw-find label{display:grid;font-size:14px;font-weight:600;gap:6px;min-width:0}
        .bw-widgets-hub .bw-find :is(input,select){min-width:0;width:100%;height:50px;border:1px solid #dce8c8;border-radius:11px;padding:8px 13px;font:500 16px/1.3 BWGallery,Arial,sans-serif;background:#fff}
        .bw-widgets-hub .bw-find input::placeholder{color:#526953;opacity:1}
        .bw-widgets-hub .bw-find .bw-clear-search{height:50px;color:#123d18;background:#ffe600;border-color:#ffe600}
        .bw-widgets-hub .bw-find .bw-clear-search:disabled{background:transparent;color:#e5efdf;border-color:#85a286;cursor:default}
        .bw-widgets-hub .bw-found {min-height:20px;margin-top:11px;font-size:14px;font-weight:550;color:#ecf5e8}
        .bw-widgets-hub .bw-hub-main{width:calc(100% - var(--pad) * 2);padding:10px 0 34px}
        .bw-widgets-hub .bw-terms-card {border-bottom:1px solid #c5d6be;margin-bottom:22px}
        .bw-widgets-hub summary{font-weight:650;font-size:15px;min-height:46px;padding:12px 0;list-style:revert}
        .bw-widgets-hub .bw-terms-card>div {padding:8px 6px 18px;font-size:15px;max-width:78ch}
        .bw-widgets-hub ul {list-style:disc;margin:14px 0;padding-left:22px}
        .bw-widgets-hub li {list-style:disc}
        .bw-widgets-hub .bw-terms-note {font-size:14px}
        .bw-widgets-hub .bw-start-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:14px}
        .bw-widgets-hub .bw-start-card {display:flex;align-items:center;min-width:0;gap:11px;border:1px solid #c4d6be;border-radius:13px;font-size:16px;line-height:1.22;font-weight:650;background:#fff;color:#123d18;text-decoration:none;padding:10px;overflow-wrap:anywhere}
        .bw-widgets-hub .bw-start-card img{display:block;width:52px;height:52px;border-radius:10px}
        .bw-widgets-hub .bw-start-card:hover{background:#f0f7e9;border-color:#1b5e20}
        .bw-widgets-hub .bw-category-section{margin-top:32px;scroll-margin-top:114px}
        .bw-widgets-hub .bw-category-heading {display:flex;align-items:center;gap:8px;flex-wrap:wrap}
        .bw-widgets-hub [data-topic-count] {font:600 16px/1.2 BWGallery,Arial,sans-serif;color:#456047}
        .bw-widgets-hub .bw-category-blurb {color:#455744;margin-top:6px;max-width:72ch}
        .bw-widgets-hub .bw-widget-card{padding:18px 22px;background:#fff;border:1px solid #c4d6be;margin-top:12px;border-radius:16px;scroll-margin-top:118px}
        .bw-widgets-hub .bw-widget-card:target,.bw-widgets-hub .bw-widget-card:focus {border-color:#1b5e20;box-shadow:0 0 0 2px #1b5e20}
        .bw-widgets-hub .bw-widget-title-row{display:flex;gap:16px;align-items:flex-start}
        .bw-widgets-hub .bw-widget-title-row>div {min-width:0;flex:1}
        .bw-widgets-hub .bw-widget-icon {display:flex;flex:0 0 64px;align-items:center;justify-content:center;height:64px;border-radius:13px;font-weight:700;font-size:22px;background:#f2f7ee;overflow:hidden}
        .bw-widgets-hub .bw-widget-icon img {display:block;width:100%;height:100%;object-fit:cover}
        .bw-widgets-hub h3 {font-size:27px}
        .bw-widgets-hub .bw-widget-lead {max-width:78ch;margin-top:5px;font-size:16px;color:#314836}
        .bw-widgets-hub .bw-widget-actions,.bw-widgets-hub .bw-category-actions,.bw-widgets-hub .bw-embed-actions,.bw-widgets-hub .bw-embed-row,.bw-widgets-hub .bw-theme-pills{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px}
        .bw-widgets-hub .bw-widget-actions{margin-left:80px}
        .bw-widgets-hub .bw-category-actions{justify-content:space-between}
        .bw-widgets-hub .bw-category-actions a,.bw-widgets-hub .bw-open-link{display:inline-flex;align-items:center;min-height:44px;font-weight:650;font-size:14px;text-decoration:underline}
        .bw-widgets-hub .bw-open-link {margin-left:auto}
        .bw-widgets-hub .bw-embed-toggle,.bw-widgets-hub .bw-copy-btn,.bw-widgets-hub .bw-tools-error button {background:#123d18;border-color:#123d18;color:white}
        .bw-widgets-hub .bw-btn-primary,.bw-widgets-hub button:not(:disabled):hover,.bw-widgets-hub [aria-expanded="true"],.bw-widgets-hub .bw-theme-pill.is-active {color:#123d18;background-color:#ffe600;border-color:#123d18}
        .bw-widgets-hub .bw-embed-panel,.bw-widgets-hub .bw-preview-panel {border-top:1px solid #c4d6be;margin-top:14px;padding-top:16px}
        .bw-widgets-hub .bw-preview-hint {font-size:14px;font-weight:650;margin-bottom:12px}
        .bw-widgets-hub .bw-preview-frame iframe {display:block;width:100%;max-width:100%;border:0}
        .bw-widgets-hub .bw-theme-pills {margin-top:0;gap:8px}
        .bw-widgets-hub .bw-theme-pill {padding:8px 12px;gap:6px}
        .bw-widgets-hub .bw-theme-swatch {display:block;width:14px;height:14px;border:1px solid;border-radius:50%}
        .bw-widgets-hub textarea.bw-embed-code {width:100%;min-height:140px;padding:14px;display:block;margin-top:15px;border:1px solid #759372;border-radius:10px;background:#f7faf4;resize:vertical;font:16px/1.4 monospace}
        .bw-widgets-hub .bw-copy-feedback {font-size:15px;color:#18531e;font-weight:600}
        .bw-widgets-hub .bw-empty,.bw-widgets-hub .bw-tools-error {padding:30px 0}
        /* Leave room for results until the directory has arrived. */
        .bw-widgets-hub .bw-tools-root[aria-busy="true"] {min-height:max(420px, 85vh)}
        .bw-widgets-hub .bw-hub-footer {text-align:center}
        .bw-widgets-hub .bw-hub-footer p {margin:10px auto 16px;max-width:64ch}
        .bw-widgets-hub .bw-btn-primary{display:inline-flex;align-items:center;justify-content:center;font-weight:700;padding:10px 22px;min-height:48px;border-radius:30px;text-decoration:none}
        @media(max-width:735px){
          .bw-widgets-hub .bw-find {grid-template-columns:minmax(0,1fr) auto;gap:9px}
          .bw-widgets-hub .bw-find>label:first-child{grid-column:1/-1}
          .bw-widgets-hub .bw-start-grid {grid-template-columns:repeat(2,minmax(0,1fr))}
          .bw-widgets-hub .bw-widget-actions {margin-left:0}
          .bw-widgets-hub .bw-widget-card{padding:14px}
          .bw-widgets-hub .bw-widget-icon {flex-basis:50px;height:50px}
          .bw-widgets-hub .bw-widget-title-row {gap:11px}
          .bw-widgets-hub .bw-preview-frame {margin-inline:-10px}
        }
        @media(max-width:550px){
          .bw-widgets-hub .bw-hub-hero {padding-block:22px 18px}
          .bw-widgets-hub .bw-find {margin-top:15px}
          .bw-widgets-hub .bw-start-grid {gap:7px}
          .bw-widgets-hub .bw-start-card {font-size:14px;padding:8px;gap:5px}
          .bw-widgets-hub .bw-start-card img {width:37px;height:37px}
          .bw-widgets-hub .bw-start-here h2 {font-size:28px}
          .bw-widgets-hub .bw-open-link{margin-left:0}
          .bw-widgets-hub .bw-widget-lead{margin-left:-61px;padding-top:10px}
          .bw-widgets-hub .bw-widget-title {min-height:50px;display:flex;align-items:center}
          .bw-widgets-hub .bw-widget-actions {display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:8px}
          .bw-widgets-hub .bw-widget-actions a {grid-column:1/-1;min-height:32px}
          .bw-widgets-hub .bw-widget-actions button {padding:8px;min-width:0}
        }
        @media(max-width:365px){
          .bw-widgets-hub .bw-start-grid {grid-template-columns:1fr}
          .bw-widgets-hub .bw-theme-pill {padding:7px 9px}
        }
        @media(prefers-reduced-motion:reduce) {
          .bw-widgets-hub *{transition:none!important;scroll-behavior:auto!important}
        }
      </style>

      <section class="bw-widgets-hub">
        <div class="bw-hub-hero" aria-labelledby="bw-widgets-hub-title">
          <div class="bw-hub-hero-inner">
            <h1 id="bw-widgets-hub-title">Berlin widgets <span>for your site</span></h1>
            <p class="bw-hero-lead">Add a map, calculator or day planner to your site for free. Keep the Walk of Berlin credit visible.</p>
            <div class="bw-find" role="search" aria-label="Find a widget">
              <label>Search widgets
                <input type="search" id="bw-widget-query" placeholder="Try luggage, tickets or rain" autocomplete="off" maxlength="120">
              </label>
              <label>Topic
                <select id="bw-widget-topic"><option value="">All topics</option></select>
              </label>
              <button type="button" class="bw-clear-search" data-clear-search>Clear</button>
            </div>
            <p class="bw-found" role="status" aria-atomic="true"></p>
          </div>
        </div>

        <main class="bw-hub-main">
          <details class="bw-terms-card">
            <summary>How to embed a widget and keep the credit</summary>
            <div>
            <p>Choose a widget, check the preview and select “Get embed code”. Copy the code into an HTML block on your site.</p>
            <ul>
              <li>Free for any use, including commercial sites and hotels.</li>
              <li>The "by @walkofberlin" badge at the bottom of each widget must stay visible.</li>
              <li>Updates and mobile fixes appear automatically.</li>
              <li>Previews load when you open them. Embedded widgets resize to their content height.</li>
            </ul>
            <p class="bw-terms-note">Curious how your own site does in Google and AI answers? I ran Walk of Berlin through <a href="https://www.odaq.ai/free-website-ai-audit" target="_blank" rel="noopener">Odaq's free website audit</a>.</p>
            </div>
          </details>

          <div class="bw-tools-root" aria-live="polite" aria-busy="true">Loading widgets...</div>
        </main>

        <div class="bw-hub-footer">
          <h2>Walk Berlin with a real local</h2>
          <p>I start my Berlin Then and Now walk at Alexanderplatz. Come along to see how the old centre has changed.</p>
          <a href="https://walkofberlin.com/book-berlin-walking-tour/berlin-then-and-now" class="bw-btn-primary">See dates and book</a>
        </div>
      </section>
    `;
  }

  async _loadDataAndRender(saved) {
    const { signal } = this._life;
    const root = this.querySelector('.bw-tools-root');
    root.setAttribute('aria-busy','true');
    const request = new AbortController();
    const cancel = () => request.abort();
    signal.addEventListener('abort',cancel,{once:true});
    const timeout = setTimeout(cancel,7500);
    try {
      let data = saved?.data;
      if (!data) {
        const response = await fetch(BW_WIDGETS_HUB_DATA_URL, { signal:request.signal });
        if (!response.ok) throw new Error('Could not load widgets');
        data = await response.json();
      }
      if (!signal.aborted) this._renderHub(data,saved);
    } catch (error) {
      if (!signal.aborted) this._renderError();
    } finally {
      clearTimeout(timeout);
      signal.removeEventListener('abort',cancel);
      if (!signal.aborted) root.removeAttribute('aria-busy');
    }
  }

  _renderHub(data,saved) {
    const root = this.querySelector('.bw-tools-root');
    const categories = data && Array.isArray(data.categories) ? data.categories : [];
    const tools = data && Array.isArray(data.tools)
      ? data.tools.filter(tool => this._isVisibleTool(tool))
      : [];
    // The full trip planner accepts frames only on Walk of Berlin. For
    // external publishers use the interactive, self-contained itinerary.
    const planner = tools.findIndex(tool => tool.slug === 'ultimate-berlin-trip-planner');
    if (planner >= 0) tools[planner] = {
      ...tools[planner], title:'Berlin trip planner',
      lead:'Choose a focus and a length of stay to get one part of Berlin for each day, with two places to explore on foot.',
      widgetUrl:new URL('itinerary.html',tools[planner].widgetUrl).href
    };
    this._data = Object.assign({}, data, { tools });
    if (!root || !categories.length || !tools.length) {
      this._renderError();
      return;
    }
    root.removeAttribute('aria-live');

    const q = this.querySelector('#bw-widget-query');
    const topic = this.querySelector('#bw-widget-topic');
    const count = this.querySelector('.bw-found');
    const clear = this.querySelector('[data-clear-search]');
    const {signal} = this._life;
    const featured = this._renderStartHere(tools);
    const sections = categories.map(category => this._renderCategory(category, tools)).join('');
    root.innerHTML = featured + '<p hidden class="bw-empty">No matches. Try a place name or clear the filters.</p>' + sections;
    const start = root.querySelector('.bw-start-here');
    const empty = root.querySelector('.bw-empty');
    const normalize = value => String(value || '').toLowerCase().replace(/ß/g,'ss')
      .normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
    const tokens = new Map(tools.map(t => [t.slug, normalize([
      t.title, t.slug, t.lead, t.category, t.hubCategory, t.aliases, t.tags
    ].flat().join(' '))]));
    const titles = new Map(tools.map(t => [t.slug, normalize(t.title)]));
    function inOrder(rows, cursor) {
      for (const row of rows) {
        if (row === cursor) cursor = cursor.nextElementSibling;
        else cursor.before(row);
      }
    }
    const all = [...root.querySelectorAll('.bw-category-section')].map(section => {
      const key = section.dataset.topic;
      const label = categories.find(c => c.key === key).label;
      const cards = [...section.querySelectorAll('.bw-widget-card')];
      const more = section.querySelector('[data-more]');
      topic.add(new Option(label + ' (' + cards.length + ')', key));
      const group = {section, label, cards, key, more, visible:3, total:section.querySelector('[data-topic-count]')};
      more.addEventListener('click', () => {
        const first = group.matches[group.visible];
        group.visible += 12;
        draw(group);
        first?.focus({preventScroll:true});
        first?.scrollIntoView({block:'nearest'});
      },{signal});
      return group;
    });
    function draw(g) {
      const size = g.matches.length;
      g.section.hidden = !size;
      g.total.textContent = '(' + size + ')';
      g.matches.forEach((card,i) => { card.hidden = i >= g.visible; });
      const remaining = size - g.visible;
      g.more.hidden = remaining <= 0;
      if (remaining > 0) g.more.textContent = 'Show ' + Math.min(12,remaining) + ' more in ' + g.label;
    }
    function filter() {
      const words = normalize(q.value).split(' ').filter(Boolean);
      const active = Boolean(topic.value || words.length);
      // Exact title matches take priority over a mention in another card.
      // Keep screen reader and Tab order consistent with the visual order.
      const phrase = words.join(' ');
      function score(card) {
        if (!phrase || !card) return 0;
        const title = titles.get(card.dataset.slug);
        return (title === phrase ? 1000 : title.includes(phrase) ? 100 : 0)
          + words.filter(word => title.includes(word)).length * 10
          + (title.replace(/^berlin /,'').startsWith(phrase) ? 5 : 0);
      }
      let found = 0;
      for (const g of all) {
        const inTopic = !topic.value || topic.value === g.key;
        g.matches = g.cards.filter(card => {
          const match = inTopic && words.every(word => tokens.get(card.dataset.slug).includes(word));
          if (!match) {
            card.hidden = true;
            card.querySelector('[data-preview-slug][aria-expanded="true"]')?.click();
          }
          return match;
        });
        g.matches.sort((a,b) => score(b)-score(a));
        inOrder(g.matches, g.section.querySelector('.bw-widget-card'));
        found += g.matches.length;
        g.visible = active ? 12 : 3;
        draw(g);
      }
      const ordered = all.slice().sort((a,b) => score(b.matches[0])-score(a.matches[0]));
      inOrder(ordered.map(g => g.section), root.querySelector('.bw-category-section'));
      if (start) start.hidden = active;
      clear.disabled = !q.value && !topic.value;
      empty.hidden = found !== 0;
      count.textContent = active
        ? found + (found === 1 ? ' widget matches' : ' widgets match')
        : found + ' widgets in ' + all.length + ' topics';
    }
    const reset = () => { q.value = ''; topic.value = ''; filter(); };
    function reveal(id) {
      const target = document.getElementById(id);
      if (!target || !root.contains(target)) return;
      const group = all.find(g => g.section.contains(target));
      if (!group) return;
      if (group.section.hidden || (target.matches('.bw-widget-card') && !group.matches.includes(target))) reset();
      const at = group.matches.indexOf(target);
      if (at >= group.visible) {
        // Keep deep links fast without opening hundreds of unrelated panels.
        group.visible = at + 1;
        draw(group);
      }
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'start'});
    }
    q.addEventListener('input', filter, {signal});
    q.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); reset(); }
      if (e.key === 'Enter') {
        e.preventDefault();
        root.querySelector('.bw-category-section:not([hidden]) .bw-widget-card:not([hidden])')?.focus();
      }
    },{signal});
    topic.addEventListener('change',filter,{signal});
    clear.addEventListener('click',() => { reset(); q.focus(); },{signal});
    root.addEventListener('click', e => {
      const back = e.target.closest('[data-back]');
      if (back) { e.preventDefault(); q.focus({preventScroll:true}); q.scrollIntoView({block:'center'}); return; }
      const jump = e.target.closest('a.bw-start-card');
      if (jump && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        if (location.hash === jump.hash) reveal(jump.hash.slice(1));
        else location.hash = jump.hash;
      }
    },{signal});
    const fromHash = () => {
      this._pageURL = location.href;
      const hash = location.hash.slice(1);
      if (/^bw-(widget|wcat)-[-a-z0-9]+$/.test(hash)) reveal(hash);
    };
    window.addEventListener('hashchange',fromHash,{signal});
    if (saved?.topic && [...topic.options].some(o => o.value === saved.topic)) topic.value = saved.topic;
    filter();
    this._payload = data;
    if (saved?.focus === 'topic') bwRestoreWidgetEdit(topic,() => topic.focus({preventScroll:true}));
    if (location.hash && !saved) requestAnimationFrame(fromHash);
  }

  _image(raw) {
    if (!raw) return '';
    try {
      const u = new URL(raw);
      if (u.hostname !== 'static.wixstatic.com') return raw;
      return u.origin + u.pathname.split('/v1/')[0] + '/v1/fill/w_120,h_120,al_c,q_82,enc_avif,quality_auto/tool.avif';
    } catch { return ''; }
  }

  _renderStartHere(tools) {
    const featured = tools.filter(tool => tool.featured === true).slice(0, 6);
    if (!featured.length) return '';
    const cards = featured.map(tool => {
      const slug = this._escapeAttribute(tool.slug || '');
      const title = this._escapeHtml(tool.title || '');
      const image = this._escapeAttribute(this._image(tool.image));
      return `
        <a class="bw-start-card" href="#bw-widget-${slug}">
          ${image ? `<img src="${image}" alt="" loading="eager" decoding="async" width="56" height="56">` : ''}
          <span>${title}</span>
        </a>`;
    }).join('');
    return `
      <section class="bw-start-here" aria-labelledby="bw-start-here-title">
        <h2 id="bw-start-here-title">Six useful widgets for visitors</h2>
        <div class="bw-start-grid">${cards}</div>
      </section>`;
  }

  _renderCategory(category, tools) {
    const categoryTools = tools.filter(t => t.category === category.key && t.widgetUrl);
    if (!categoryTools.length) return '';
    const id = `bw-wcat-${String(category.key || '').toLowerCase()}`;
    return `
      <section class="bw-category-section" data-topic="${this._escapeAttribute(category.key)}" id="${this._escapeAttribute(id)}" aria-labelledby="${this._escapeAttribute(id + '-h')}">
        <h2 class="bw-category-heading" id="${this._escapeAttribute(id + '-h')}">
          ${this._escapeHtml(category.label || '')} <span data-topic-count>(${categoryTools.length})</span>
        </h2>
        <p class="bw-category-blurb">${this._escapeHtml(category.blurb || '')}</p>
        ${categoryTools.map(tool => this._renderWidgetCard(tool)).join('')}
        <div class="bw-category-actions">
          <button type="button" data-more></button>
          <a href="#bw-widget-query" data-back>Back to search ↑</a>
        </div>
      </section>`;
  }

  _isVisibleTool(tool) {
    if (!tool || !tool.widgetUrl) return false;
    const hosted = /^https:\/\/fenerszymanski\.github\.io\/berlinwalk-widgets\/[a-zA-Z0-9-]+\/$/;
    const itinerary = tool.slug === 'ultimate-berlin-trip-planner' &&
      tool.widgetUrl === 'https://fenerszymanski.github.io/berlinwalk-widgets/ultimate-berlin-trip-planner/itinerary.html';
    if (!hosted.test(tool.widgetUrl) && !itinerary) return false;
    const status = String(tool.status || '').toLowerCase();
    return tool.hidden !== true && tool.embedHidden !== true && tool.published !== false && status !== 'draft';
  }

  // The article embeds keep their editorial month. In the gallery, readers
  // can choose instead. Do not opt external pages into the Wix host layout.
  _widgetUrl(tool) {
    const url = new URL(tool.widgetUrl);
    if (/^\/berlinwalk-widgets\/(month-comparison|daylight-visualizer)\/$/.test(url.pathname)) {
      url.searchParams.set('view', 'interactive');
    }
    return url.href;
  }

  _renderWidgetCard(tool) {
    const slug = this._escapeAttribute(tool.slug || '');
    const title = this._escapeHtml(tool.title || '');
    const lead = this._escapeHtml(tool.lead || '');
    const image = this._escapeAttribute(this._image(tool.image));
    const fallbackLetter = this._escapeHtml((tool.title || tool.slug || 'B').trim().charAt(0).toUpperCase());
    const standaloneUrl = this._escapeAttribute(this._widgetUrl(tool));
    return `
      <article class="bw-widget-card" tabindex="-1" id="bw-widget-${slug}" data-slug="${slug}">
        <div class="bw-widget-head">
          <div class="bw-widget-head-row">
            <div class="bw-widget-title-row">
              <span class="bw-widget-icon" aria-hidden="true">
                ${image ? `<img src="${image}" alt="" loading="lazy" decoding="async">` : fallbackLetter}
              </span>
              <div>
                <h3 class="bw-widget-title">${title}</h3>
                <p class="bw-widget-lead">${lead}</p>
              </div>
            </div>
          </div>
        </div>
        <div class="bw-widget-actions">
          <button class="bw-preview-toggle" type="button" data-preview-slug="${slug}" aria-controls="bw-preview-${slug}" aria-expanded="false">Preview</button>
          <button class="bw-embed-toggle" type="button" data-toggle-slug="${slug}" aria-controls="bw-code-${slug}" aria-expanded="false">Get embed code</button>
          <a class="bw-open-link" href="${standaloneUrl}" target="_blank" rel="noopener">Open in a new tab &rarr;</a>
        </div>
        <div class="bw-preview-panel" id="bw-preview-${slug}" hidden data-preview-panel-slug="${slug}">
          <div class="bw-preview-hint">Live preview</div>
          <div class="bw-preview-frame" data-preview-frame-slug="${slug}" data-preview-title="${this._escapeAttribute(tool.title || '')}"></div>
        </div>
        <div class="bw-embed-panel" id="bw-code-${slug}" hidden data-panel-slug="${slug}"></div>
      </article>`;
  }

  _panel(tool) {
    const slug = this._escapeAttribute(tool.slug);
    const initialCode = this._escapeHtml(this._buildSnippet(tool, 'standard'));
    const themePills = Object.keys(BW_WIDGETS_THEMES)
      .map(key => {
        const theme = BW_WIDGETS_THEMES[key];
        const active = key === 'standard';
        return `
          <button class="bw-theme-pill${active ? ' is-active' : ''}" type="button" role="radio" tabindex="${active ? 0 : -1}" aria-checked="${active}" data-theme="${this._escapeAttribute(key)}" data-slug="${slug}" title="${this._escapeAttribute(theme.desc)}">
            <span class="bw-theme-swatch" style="background:${theme.swatchBg}; border-color:${theme.swatchBorder};"></span>
            <span>${this._escapeHtml(theme.label)}</span>
          </button>`;
      })
      .join('');
    return `
          <p class="bw-embed-info">Pick a theme for the title and credit. The frame adjusts to the height of the widget.</p>
          <div class="bw-embed-row">
            <span>Theme</span>
            <div class="bw-theme-pills" role="radiogroup" aria-label="Embed theme">${themePills}</div>
          </div>
          <textarea class="bw-embed-code" readonly aria-label="Embed code for ${this._escapeAttribute(tool.title)}" data-code-slug="${slug}">${initialCode}</textarea>
          <div class="bw-embed-actions">
            <button class="bw-copy-btn" type="button" data-copy-slug="${slug}">Copy code</button>
            <span class="bw-copy-feedback" role="status" data-feedback-slug="${slug}"></span>
          </div>`;
  }

  _buildSnippet(tool, themeKey) {
    const theme = BW_WIDGETS_THEMES[themeKey] || BW_WIDGETS_THEMES.standard;
    const safeTitle = this._escapeHtml(tool.title || tool.slug);
    const safeLead = this._escapeHtml(tool.lead || '');
    const dedicated = {
      'ultimate-berlin-trip-planner':'/berlin-trip-planner',
      'berlin-dates-check':'/berlin-dates-check'
    };
    const deepLink = 'https://walkofberlin.com' + (dedicated[tool.slug] || '/tools/' + tool.slug);
    const utmHome = 'https://walkofberlin.com/widgets?utm_source=embed&amp;utm_medium=textlink&amp;utm_campaign=' + (tool.slug || '');
    return `<!-- ${safeTitle}: BerlinTools by Walk of Berlin -->
<aside class="bw-embed" style="margin:1em 0; max-width:100%; font-family:Arial,Helvetica,sans-serif;${theme.aside ? ' ' + theme.aside : ''}">
  <h3 style="font:800 18px/1.3 Arial,sans-serif; color:${theme.headingColor}; margin:0 0 6px;">
    <a href="${this._escapeHtml(deepLink)}" rel="noopener" style="color:${theme.headingColor}; text-decoration:none;">${safeTitle}</a>
  </h3>
  <p style="font:14px/1.55 Arial,sans-serif; color:${theme.textColor}; margin:0 0 10px;">${safeLead}</p>
  <iframe data-bw-frame src="${this._escapeAttribute(this._widgetUrl(tool))}"
    title="${safeTitle}: BerlinTools by Walk of Berlin"
    width="100%" height="480"
    frameborder="0" loading="lazy" scrolling="auto"
    style="border:0; width:100%; max-width:100%; transition:height .2s ease;"></iframe>
  <p style="margin:8px 0 0; font:600 12px/1.4 Arial,sans-serif; text-align:center;">
    <a href="${utmHome}" rel="noopener" style="color:${theme.linkColor}; text-decoration:none;">
      BerlinTools by <strong style="color:${theme.footerStrong};">Walk of Berlin</strong> <span style="color:${theme.footerArrow};">&rarr;</span>
    </a>
  </p>
</aside>
<script src="${BW_EMBED_RESIZE_URL}" async></` + `script>`;
  }

  _bindGlobalHandlers() {
    // The preview may also be mounted in a detached element.
    if (!this._life || this._life.signal.aborted) this._life = new AbortController();
    const {signal} = this._life;
    this.addEventListener('keydown', ev => {
      const current = ev.target.closest('.bw-theme-pill');
      if (!current || !['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End'].includes(ev.key)) return;
      ev.preventDefault();
      const group = Array.from(current.parentElement.querySelectorAll('.bw-theme-pill'));
      const delta = ['ArrowRight','ArrowDown'].includes(ev.key) ? 1 : -1;
      const i = ev.key === 'Home' ? 0 : ev.key === 'End' ? group.length-1 :
        (group.indexOf(current) + delta + group.length) % group.length;
      group[i].focus();
      group[i].click();
    },{signal});
    this.addEventListener('click', (ev) => {
      if (ev.target.closest('[data-retry]')) {
        this.querySelector('.bw-tools-root').textContent = 'Loading widgets…';
        this._loadDataAndRender();
        return;
      }
      const previewToggle = ev.target.closest('[data-preview-slug]');
      if (previewToggle) {
        const slug = previewToggle.getAttribute('data-preview-slug');
        const tool = this._toolBySlug(slug);
        if (!tool) return;
        const card = previewToggle.closest('.bw-widget-card');
        const section = card && card.closest('.bw-category-section');
        const panel = card && card.querySelector('[data-preview-panel-slug]');
        if (!panel || !section) return;
        const opening = panel.hidden;

        section.querySelectorAll('[data-preview-panel-slug]').forEach(otherPanel => {
          if (otherPanel === panel) return;
          otherPanel.hidden = true;
          const otherCard = otherPanel.closest('.bw-widget-card');
          const otherButton = otherCard && otherCard.querySelector('[data-preview-slug]');
          if (otherButton) {
            otherButton.setAttribute('aria-expanded', 'false');
            otherButton.textContent = 'Preview';
          }
          const otherFrame = otherPanel.querySelector('iframe[data-bw-frame]');
          if (otherFrame) otherFrame.remove();
        });

        panel.hidden = !opening;
        previewToggle.setAttribute('aria-expanded', String(opening));
        previewToggle.textContent = opening ? 'Close preview' : 'Preview';
        const frameHost = panel.querySelector('[data-preview-frame-slug]');
        if (opening && frameHost && !frameHost.querySelector('iframe')) {
          const frame = document.createElement('iframe');
          frame.setAttribute('data-bw-frame', '');
          const preview = new URL(this._widgetUrl(tool));
          preview.searchParams.set('attribution', 'none');
          frame.src = preview.href;
          frame.title = (frameHost.getAttribute('data-preview-title') || slug) + ' live preview';
          frame.loading = 'eager';
          frame.setAttribute('frameborder', '0');
          frame.setAttribute('scrolling', 'auto');
          frame.height = '420';
          frame.style.cssText = 'width:100%; border:0; transition:height .2s ease;';
          frameHost.appendChild(frame);
        } else if (!opening && frameHost) {
          const frame = frameHost.querySelector('iframe[data-bw-frame]');
          if (frame) frame.remove();
        }
        return;
      }

      const toggle = ev.target.closest('[data-toggle-slug]');
      if (toggle) {
        const slug = toggle.getAttribute('data-toggle-slug');
        const panel = this.querySelector('[data-panel-slug="' + CSS.escape(slug) + '"]');
        if (!panel) return;
        if (!panel.childElementCount) {
          const tool = this._toolBySlug(slug);
          if (!tool) return;
          panel.innerHTML = this._panel(tool);
        }
        const open = !panel.hidden;
        panel.hidden = open;
        toggle.setAttribute('aria-expanded', String(!open));
        toggle.textContent = open ? 'Get embed code' : 'Hide embed code';
        return;
      }

      const pill = ev.target.closest('.bw-theme-pill');
      if (pill && this.contains(pill)) {
        const slug = pill.getAttribute('data-slug');
        const key = pill.getAttribute('data-theme');
        if (!slug || !key) return;
        const group = pill.parentElement;
        group.querySelectorAll('.bw-theme-pill').forEach(p => {
          const active = p === pill;
          p.classList.toggle('is-active', active);
          p.setAttribute('aria-checked', String(active));
          p.tabIndex = active ? 0 : -1;
        });
        const tool = this._toolBySlug(slug);
        if (!tool) return;
        const code = this.querySelector('[data-code-slug="' + CSS.escape(slug) + '"]');
        if (code) code.value = this._buildSnippet(tool, key);
        const copyBtn = this.querySelector('[data-copy-slug="' + CSS.escape(slug) + '"]');
        if (copyBtn) {
          copyBtn.classList.remove('is-copied');
          copyBtn.textContent = 'Copy code';
        }
        const fb = this.querySelector('[data-feedback-slug="' + CSS.escape(slug) + '"]');
        if (fb) { fb.textContent = ''; fb.classList.remove('ok'); }
        return;
      }

      const copyBtn = ev.target.closest('[data-copy-slug]');
      if (copyBtn) {
        const slug = copyBtn.getAttribute('data-copy-slug');
        const code = this.querySelector('[data-code-slug="' + CSS.escape(slug) + '"]');
        const fb = this.querySelector('[data-feedback-slug="' + CSS.escape(slug) + '"]');
        if (!code) return;
        const done = () => {
          copyBtn.classList.add('is-copied');
          copyBtn.textContent = 'Copied';
          if (fb) { fb.textContent = 'Embed code copied'; fb.classList.add('ok'); }
          setTimeout(() => {
            copyBtn.classList.remove('is-copied');
            copyBtn.textContent = 'Copy code';
            if (fb) { fb.textContent = ''; fb.classList.remove('ok'); }
          }, 2400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code.value).then(done, () => this._fallbackCopy(code, done, fb));
        } else {
          this._fallbackCopy(code, done, fb);
        }
      }
    },{signal});
  }

  _fallbackCopy(code, done, fb) {
    try {
      code.select();
      if (!document.execCommand('copy')) throw new Error('Manual copy needed');
      done();
    } catch (e) {
      if (fb) fb.textContent = 'Select the code and use Copy on your device.';
    }
  }

  _toolBySlug(slug) {
    if (!this._data || !Array.isArray(this._data.tools)) return null;
    return this._data.tools.find(t => t.slug === slug && this._isVisibleTool(t)) || null;
  }

  _renderError() {
    const root = this.querySelector('.bw-tools-root');
    if (!root) return;
    root.setAttribute('aria-live', 'polite');
    root.innerHTML = '<p class="bw-tools-error">The widgets could not load. <button data-retry type="button">Try again</button></p>';
  }

  _escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  _escapeAttribute(value) {
    return this._escapeHtml(value).replace(/'/g, '&#39;');
  }
}

if (!customElements.get('bw-widgets-hub')) {
  customElements.define('bw-widgets-hub', BWWidgetsHubElement);
}
