/* BerlinWalk Blog Post Redesign C. Runs only behind bwredesign=1. */
(function () {
  'use strict';

  var DEFAULT_ON = window.BW_REDESIGN_DEFAULT_ON === true;
  var MARK = 'data-bw-redesign-c';
  var STYLE_ID = 'bw-blog-redesign-c-style';
  var BASE = 'https://fenerszymanski.github.io/berlinwalk-widgets/';
  var ARCHIVE_URL = BASE + 'blog-index/archive.json?v=blog-redesign-c-20260823';
  var TOOLS_URL = BASE + 'tools-hub/data.json?v=blog-redesign-c-20260823';
  var LOCAL_OFFERS_URL = BASE + 'blog-index/local-offers.json?v=1';
  var HERO_HIGHLIGHTS_URL = BASE + 'blog-hero/data.json?v=blog-redesign-c-20260823-qa1';
  // Berlin Then and Now, the paid walking tour (Wix service 145cb27e).
  var BOOKING_URL = 'https://www.walkofberlin.com/book-berlin-walking-tour/berlin-then-and-now';
  var AUDIO_TOURS_URL = 'https://www.walkofberlin.com/audio-tours';
  var RAIL_GIFTS = [
    { label: '1928 street print', image: '5a08a3_434eecbe3eae4805af00fac3e2283451~mv2.jpg' },
    { label: 'Tempelhof hoodie', image: '5a08a3_1d05740ef0104e718ea19a6d5e2159ce~mv2.png' },
    { label: '2027 calendar', image: '5a08a3_de1802442ecc44c8afac5a2b5fbaeef9~mv2.jpg' }
  ];
  var PORTRAIT_URL = BASE + 'blog-hero/assets/yusuf-guide-portrait.jpg';
  var TOUR_BAND_IMAGE = BASE + 'blog-hero/assets/tour-cta-yusuf-rathaus-solo.jpg';
  // Category offer (Yusuf, 27 Nov 2026: "her yazının kategorisine göre değişen offer kuralım"). The closing band and one card
  // inside the article follow the post's category. Tourist Tips holds about 75 % of blog views, so its topic and a few slug or
  // title words pick the offer there. History, myths, tour-route and before/after posts keep the Berlin Then and Now tour.
  // Views and clicks go to the identifier-free counter as /blog-offer/<offer>/step-<mid|end>-<seen|click> (path only: no
  // cookie, no id) and, with analytics consent, to GA4 as bw_blog_offer_seen / bw_blog_offer_click.
  var OFFER_IMAGES = BASE + 'blog-hero/assets/offers/';
  var GIFT_IMAGES = BASE + 'storefront/20261022-c4/assets/gift-week-';
  var COUNTER_URL = 'https://app.berlinwalk.com/api/traffic-count';
  // 16 Dec 2026 (Yusuf: "blogdaki noel kartını da kaldıralım, başka noel izi varsa siteden kaldıralım store işlerinden"): the Christmas gift card
  // and the Christmas product box on the Christmas posts end today, not on 24 Dec; those posts fall back to their category offer.
  // 25 Dec 2026 (Yusuf: "Noel pazarları sesli yürüyüşünü kaldıralım artık"): the Christmas Markets audio walk is off sale (0 sales), its card and
  // band are gone and the nine Christmas posts show what every other post shows (XMAS_UNTIL is in the past).
  var CHRISTMAS_OFFER_UNTIL = Date.parse('2026-12-15T23:59:59+01:00');
  var XMAS_PRODUCTS_UNTIL = Date.parse('2026-12-15T23:59:59+01:00');
  // Winter (Yusuf, 12 Dec 2026: "Evet, çevir"): the tour card got 0 clicks in 14 days and the walk runs on weekends only, so history
  // and route posts show no tour until this date; after it the tour band and booking card come back by themselves.
  var TOUR_OFFER_BACK_FROM = Date.parse('2027-03-01T00:00:00+01:00');
  // Readers in Germany (Yusuf, 22 Dec 2026: "Evet hepsini yap ve yayına al", after the audit of 591 posts): 28 % of blog readers sit in
  // Germany and saw an arrival plan. They now see the store product that shows the subject of the post (blog-index/local-offers.json,
  // cards + post slug -> card); a post that is not listed there shows the weekly letter form instead of a card, and no closing band.
  // Everyone else sees no card and no band there (NONE, below). Club posts lead to the Berghain Bouncer game for every reader. The country is the browser's
  // time zone, read in the page and sent nowhere. Read the numbers with scripts/blog-offer-report.mjs (ids de-* and bouncer).
  var LETTER = 'de-letter';
  // 26 Dec 2026 (Yusuf: "İlk Gün planı kutusunu da kaldıralım", "O da hiç satmadı"): the First-Day plan card and band left every post and
  // nothing takes their place. The plan itself stays on sale; its entry stays in OFFERS, unused, for a quick way back.
  var NONE = 'none';
  var OFFERS = {
    bouncer: { kicker: 'THE BERGHAIN BOUNCER · ONLINE GAME', title: 'Would you get past the door tonight?', text: 'Pick your outfit, answer the bouncer and see if you get in. It takes about two minutes on your phone.', cta: 'Face the bouncer', href: '/games/berghain-bouncer', image: BASE + 'berlin-bouncer/assets/optimized/berghain_exterior.webp', alt: 'The entrance of a Berlin techno club in the game at night' },
    'club-night': { kicker: 'CLUB NIGHT RESCUE PLAN · €4.99', title: 'Turned away at the door? Have tonight’s Plan B ready.', text: 'Seven Berlin club doors, what to bring, the station exit for each, and a Plan B for tonight if the door says no.', cta: 'See the plan', href: 'https://app.berlinwalk.com/products/club-night-rescue-plan', image: OFFER_IMAGES + 'club-night-dj-controller_AdobeStock_519006631.webp', alt: 'A DJ mixer glowing blue and orange in a dark club' },
    'wall-audio': { kicker: 'BERLIN WALL AUDIO WALK · €9.90', title: 'Follow the Wall on foot, with the story in your ears.', text: 'From Nordbahnhof to Mauerpark: ten outdoor stops, English audio, MP3s and a PDF route guide. Listen to a sample first.', cta: 'Listen to a sample', href: '/products/death-strip-audio-route', image: OFFER_IMAGES + 'wall-chapel-of-reconciliation-koreng-cc-by-3-de.webp', alt: 'The wooden Chapel of Reconciliation on the former death strip at Bernauer Straße', credit: { text: 'Photo: Ansgar Koreng, CC BY 3.0 DE', href: 'https://commons.wikimedia.org/wiki/File:Kapelle_der_Vers%C3%B6hnung.jpg' } },
    'first-day': { kicker: 'FIRST-DAY RESCUE PLAN · €4.99', title: 'Land in Berlin with your first hour already planned.', text: 'Transport, bags, food, one easy first stop and a backup, built for your stay, your group and your landing time.', cta: 'Build my plan', href: '/products/berlin-first-day-rescue-plan', from: true, image: OFFER_IMAGES + 'first-day-tv-tower-s-bahn_AdobeStock_281368074.webp', alt: 'An S-Bahn train crossing a brick viaduct below the TV Tower at dusk' },
    gifts: { kicker: 'BERLIN GIFTS', title: 'A Berlin gift for someone who loves the city.', text: 'Their street from above in 1928, Berlin posters, hoodies, mugs and my audio walks.', cta: 'See the gifts', href: '/category/berlin-gifts', image: GIFT_IMAGES + 'gifts.webp', alt: 'A framed 1928 street print beside gift wrap' },
    'street-1928': { kicker: 'YOUR STREET IN 1928', title: 'See your Berlin street from above, almost a hundred years ago.', text: 'Type your Berlin address and see your street from above in 1928, with the same spot today right below it. A personalised print for your wall.', cta: 'Find my street', href: '/product-page/your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm', image: GIFT_IMAGES + '1928.webp', alt: 'A 1928 street print in a wooden frame on a dark green wall' },
    sprueche: { kicker: 'BERLINER SPRÜCHE', title: 'Wear the German you hear every day in Berlin.', text: 'Zurückbleiben bitte, Mit Karte bitte, Zug fällt aus, Pfand: Berlin sayings on T-shirts, hoodies and tote bags.', cta: 'See the sayings', href: '/category/berliner-sprueche', image: 'https://static.wixstatic.com/media/5a08a3_e9620aafceeb4265a3defe7fc5325b16~mv2.jpg/v1/fill/w_960,h_840,al_c,q_82/file.jpg', alt: 'Someone in a black Zug fällt aus hoodie on a train platform bench' },
    posters: { kicker: 'BERLIN EVERYDAY POSTERS', title: 'The Späti, the Currywurst, the U-Bahn: Berlin for your wall.', text: 'Everyday Berlin as art prints, from the Späti at night to the Currywurst stand. Printed posters or printable downloads.', cta: 'See the posters', href: '/category/berlin-everyday-posters', image: GIFT_IMAGES + 'poster.webp', alt: 'The Späti poster in a wooden frame on a light wall' },
    'baby-tees': { kicker: 'BERLIN BEAR BABY T-SHIRTS', title: 'One bear, thirteen Berlin places.', text: 'White cotton baby T-shirts in size 12 months, each with the bear in one Berlin scene. Free delivery to Germany, the EU and the US.', cta: 'See the baby T-shirts', href: '/category/berlin-baby-t-shirts', image: 'https://static.wixstatic.com/media/5a08a3_626cf7d689cc4fc4b006b7f2560093f0~mv2.jpg/v1/fill/w_960,h_840,al_c,q_82/file.jpg', alt: 'A white baby T-shirt with the Berlin bear on the Oberbaum Bridge' }
  };
  // 26 Dec 2026 (Yusuf: "Tamam tüm önerilerini hayata geçir"): no closing band on any post (1,217 seen, 8 clicks in a month), and one product or
  // game stands on a post once. true brings the band back.
  var END_BAND = false;
  // Christmas posts (Yusuf, 28 Nov 2026: "bu yazıların içindeki diğer bannerları bulalım. Bu Christmas sesli yürüyüş hariç diğerlerini
  // çıkaralım. Sonra bu yazıya bizim Christmas ürünlerimizi entegre edelim ... oradan mı geliyorsunuz, evinize yollayalım"). On these posts
  // the gift card, the Date Check card, the rail gift and tour boxes and the gift band go; one Christmas product box takes the card's
  // place (its shipping line follows the reader's country, guessed from the browser language and time zone, nothing sent anywhere) and
  // the closing band sold the Christmas Markets of Mitte audio walk (off sale since 25 Dec 2026). Checkout was verified on 28 Nov 2026:
  // hoodies free to DE, EU, US; no UK since 24 Dec 2026; mugs free to DE, US and EUR 4.90 to the rest of the EU (output/store/mug-shipping-eu-us-20261128).
  var XMAS_POSTS = { 'best-christmas-markets-berlin-2026': true, 'berlin-in-december-2026': true, 'christmas-in-berlin-what-is-open': true, 'berlin-christmas-market-souvenirs': true, 'christmas-markets-near-berlin': true, 'christmas-markets-in-mitte': true, 'christmas-garden-berlin': true, 'berlin-christmas-events-beyond-markets': true, 'christmas-shipping-deadlines-berlin': true };
  // Posts that show neither the Date Check card nor the in-article tour card (Yusuf, 29 Nov 2026, berlin-with-a-baby). Hidden, not removed.
  var NO_CARD_POSTS = { 'berlin-with-a-baby': true };
  var XMAS_UNTIL = Date.parse('2026-12-25T12:00:00+01:00');
  var XMAS_POST_BY = Date.parse('2026-12-12T23:59:00+01:00');
  var XMAS_IMG = 'https://static.wixstatic.com/media/';
  var XMAS_ITEMS = [
    { id: 'hoodie', name: 'Christmas ornaments hoodie', price: '€59.90', href: '/product-page/berlin-christmas-ornaments-hoodie', image: '5a08a3_177fe780a7b645779276c5a20ef4b063~mv2.png', alt: 'A forest green hoodie with the Berlin bear and the TV Tower as Christmas ornaments' },
    { id: 'mug', name: 'Berlin mugs, six places', price: '€21.90', href: '/category/berlin-mugs', image: '5a08a3_6669a6797e0747cdba46ebb50e37d31d~mv2.jpg', alt: 'A white mug with the Brandenburg Gate in red' },
    { id: 'print', name: 'Christmas ornaments printable', price: '€3.95', href: '/product-page/berlin-christmas-ornaments-printable-berlin-poster', image: '5a08a3_a8a0527da07e47a18ba1a48371eb3c94~mv2.jpg', alt: 'A poster of the Berlin bear and the TV Tower as ornaments among fir branches' },
    { id: 'print', name: 'Breite Straße market printable', price: '€3.95', href: '/product-page/breite-strasse-christmas-market-printable-berlin-poster', image: '5a08a3_42cbd57957224fd08ff7284a33aa5468~mv2.jpg', alt: 'A poster of Berlin’s old Christmas market on Breite Straße, after a 1796 engraving' }
  ];
  var EU_NAMES = { AT: 'Austria', BE: 'Belgium', BG: 'Bulgaria', HR: 'Croatia', CY: 'Cyprus', CZ: 'the Czech Republic', DK: 'Denmark', EE: 'Estonia', FI: 'Finland', FR: 'France', GR: 'Greece', HU: 'Hungary', IE: 'Ireland', IT: 'Italy', LV: 'Latvia', LT: 'Lithuania', LU: 'Luxembourg', MT: 'Malta', NL: 'the Netherlands', PL: 'Poland', PT: 'Portugal', RO: 'Romania', SK: 'Slovakia', SI: 'Slovenia', ES: 'Spain', SE: 'Sweden' };
  var ZONE_COUNTRY = { 'Europe/Vienna': 'AT', 'Europe/Brussels': 'BE', 'Europe/Sofia': 'BG', 'Europe/Zagreb': 'HR', 'Asia/Nicosia': 'CY', 'Europe/Nicosia': 'CY', 'Europe/Prague': 'CZ', 'Europe/Copenhagen': 'DK', 'Europe/Tallinn': 'EE', 'Europe/Helsinki': 'FI', 'Europe/Paris': 'FR', 'Europe/Athens': 'GR', 'Europe/Budapest': 'HU', 'Europe/Dublin': 'IE', 'Europe/Rome': 'IT', 'Europe/Riga': 'LV', 'Europe/Vilnius': 'LT', 'Europe/Luxembourg': 'LU', 'Europe/Malta': 'MT', 'Europe/Amsterdam': 'NL', 'Europe/Warsaw': 'PL', 'Europe/Lisbon': 'PT', 'Europe/Bucharest': 'RO', 'Europe/Bratislava': 'SK', 'Europe/Ljubljana': 'SI', 'Europe/Madrid': 'ES', 'Europe/Stockholm': 'SE', 'Europe/London': 'GB', 'Europe/Berlin': 'DE', 'Europe/Zurich': 'CH', 'Europe/Oslo': 'NO', 'Europe/Istanbul': 'TR' };
  function inGermany() {
    try { return /^Europe\/(?:Berlin|Busingen)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ''); } catch (error) { return false; }
  }
  function noCardPost() { return NO_CARD_POSTS[slug()] === true; }
  function xmasPost(slugValue) { return Date.now() <= XMAS_UNTIL && XMAS_POSTS[slugValue === undefined ? slug() : slugValue] === true; }
  // A phone keeps its home language in Berlin, so a Berlin time zone defers to the language's region; any other zone wins over
  // the language, because "en-US" is the default English of many European browsers.
  function readerCountry(zone, languages) {
    var fromZone = ZONE_COUNTRY[zone] || (/^America\/(?:New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Indiana|Kentucky|North_Dakota|Juneau|Sitka|Nome|Yakutat|Metlakatla|Adak|Menominee)/.test(zone || '') || zone === 'Pacific/Honolulu' ? 'US' : '');
    var fromLanguage = '';
    (languages || []).some(function (tag) { var m = /^[a-z]{2,3}[-_]([A-Za-z]{2})\b/.exec(String(tag || '')); if (m) { fromLanguage = m[1].toUpperCase(); return true; } return false; });
    if (fromZone && fromZone !== 'DE') return fromZone;
    if (fromZone === 'DE') return fromLanguage && fromLanguage !== 'DE' && (fromLanguage === 'US' || fromLanguage === 'GB' || EU_NAMES[fromLanguage]) ? fromLanguage : 'DE';
    return fromLanguage || '';
  }
  function xmasShipping(country, now) {
    var bucket = country === 'DE' ? 'de' : country === 'US' ? 'us-uk' : EU_NAMES[country] ? 'eu' : 'other';
    var where = country === 'US' ? 'the US' : EU_NAMES[country] || '';
    var line, hoodie = 'Free shipping', mug = 'Free shipping';
    if (bucket === 'de') line = (now || Date.now()) <= XMAS_POST_BY ? 'Free delivery in Germany. Order the hoodie or a mug by 12 December to have it for Christmas.' : 'Too late for the post? The printables arrive by email a minute after you pay.';
    else if (bucket === 'us-uk') line = 'Visiting from ' + where + '? The hoodie and the mugs ship free to your home, and the printables are a download you can print tonight.';
    else if (bucket === 'eu') { line = 'Visiting from ' + where + '? The hoodie ships free to your home, a mug costs €4.90 to send, and the printables are a download.'; mug = '€4.90 shipping'; }
    else { line = 'I ship to Germany, the EU and the US. From anywhere else, the printables are a download you can print at home.'; hoodie = 'DE, EU, US'; mug = 'DE, EU, US'; }
    return { bucket: bucket, line: line, meta: { hoodie: hoodie, mug: mug, print: 'Instant download' } };
  }
  function xmasCardHtml(id, ship) {
    var tiles = XMAS_ITEMS.map(function (item) {
      var src = XMAS_IMG + item.image + '/v1/fit/w_320,h_320,q_80/' + item.image.replace(/~mv2\.(png|jpg)$/, '.$1');
      return '<a class="bw-c-xmas-item" href="' + escapeHtml(item.href) + '"' + offerAttrs(id, 'mid') + '><span class="bw-c-xmas-media"><img src="' + escapeHtml(src) + '" alt="' + escapeHtml(item.alt) + '" width="320" height="320" loading="lazy" decoding="async"></span><span class="bw-c-xmas-name">' + escapeHtml(item.name) + '</span><span class="bw-c-xmas-meta">' + escapeHtml(item.price) + ' · ' + escapeHtml(ship.meta[item.id]) + '</span></a>';
    }).join('');
    return '<div class="bw-c-xmas-kicker">TAKE BERLIN’S CHRISTMAS HOME</div><strong class="bw-c-xmas-title">The market mug goes back for the Pfand. These stay with you.</strong><div class="bw-c-xmas-geo">' + escapeHtml(ship.line) + '</div><div class="bw-c-xmas-grid">' + tiles + '</div><a class="bw-c-xmas-all" href="/category/berlin-christmas-gifts"' + offerAttrs(id, 'mid') + '>See all my Christmas gifts <span aria-hidden="true">→</span></a>';
  }
  var state = { archive: null, tools: null, heroHighlights: null, local: null, timer: null, observer: null, until: 0, adviceObserver: null, adviceBody: null, adviceScheduled: false, rendering: false };

  function enabled() {
    try {
      var params = new URLSearchParams(location.search);
      return DEFAULT_ON || params.get('bwredesign') === '1' || localStorage.getItem('bwRedesign') === '1';
    } catch (error) { return DEFAULT_ON; }
  }

  function postPage() { return location.pathname.indexOf('/post/') === 0; }
  // Decoded and NFC: a slug such as "5-best-döner-..." arrives percent-encoded in the path and never matched the archive.
  function slug() { var raw = location.pathname.replace(/^\/post\//, '').replace(/\/+$/, ''); try { raw = decodeURIComponent(raw); } catch (error) {} return raw.normalize ? raw.normalize('NFC') : raw; }
  function text(value) { return String(value || '').replace(/\s+/g, ' ').trim(); }
  function escapeHtml(value) { return String(value || '').replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function safeUrl(value) { try { return new URL(value, location.href).toString(); } catch (error) { return ''; } }
  function visible(node) { return !!(node && node.isConnected && getComputedStyle(node).display !== 'none' && getComputedStyle(node).visibility !== 'hidden'); }
  function findBody() { return document.querySelector('[data-hook="post-description"], [data-hook="post-content"], [data-hook="rich-content-viewer"], [data-hook="rich-content"], .blog-post-page-content'); }
  function findTitle() { return document.querySelector('.bw-c-hero h1') || Array.prototype.find.call(document.querySelectorAll('h1'), function (node) { return visible(node) && !node.closest('[' + MARK + ']'); }) || null; }
  function postMeta() { return state.archive && (state.archive.allPosts || []).find(function (post) { var current = slug(); return post.slug === current || String(post.slug || '').normalize('NFC') === current; }) || null; }
  function toolFor(post) { return post && state.tools && (state.tools.tools || []).find(function (tool) { return tool.slug === post.relatedToolSlug; }) || null; }
  function meta(property) { var node = document.querySelector('meta[property="' + property + '"]'); return node ? text(node.getAttribute('content')) : ''; }

  function postRoot(body) {
    var article = body && body.closest('article');
    return article && article.closest('#content-wrapper');
  }

  function stageFor(body) {
    var root = postRoot(body), article = body && body.closest('article');
    if (!root || !article) return null;
    var stage = root.querySelector(':scope > .bw-c-stage');
    if (stage) { fitStage(stage); return stage; }
    var nativeSection = Array.prototype.find.call(root.children, function (child) { return child.contains(article); });
    if (!nativeSection) return null;
    stage = document.createElement('div'); stage.className = 'bw-c-stage'; stage.setAttribute(MARK, 'stage'); root.insertBefore(stage, nativeSection); fitStage(stage);
    return stage;
  }

  function fitStage(stage) {
    if (!stage) return;
    function correct() {
      if (!stage.isConnected) return;
      stage.style.setProperty('width', innerWidth + 'px', 'important'); stage.style.setProperty('max-width', 'none', 'important'); stage.style.setProperty('margin-left', '0', 'important');
      stage.style.setProperty('margin-left', -Math.round(stage.getBoundingClientRect().left) + 'px', 'important');
    }
    requestAnimationFrame(correct); setTimeout(correct, 460);
  }

  function fitPage(page) {
    if (!page) return;
    function correct() {
      if (!page.isConnected) return;
      if (innerWidth <= 1000) { page.style.width = ''; page.style.maxWidth = ''; page.style.marginLeft = ''; return; }
      var width = innerWidth >= 1240 ? Math.min(1160, innerWidth - 56) : Math.min(680, innerWidth - 56);
      page.style.width = width + 'px'; page.style.maxWidth = 'none'; page.style.marginLeft = '0';
      page.style.marginLeft = Math.round((innerWidth - width) / 2 - page.getBoundingClientRect().left) + 'px';
    }
    requestAnimationFrame(correct); setTimeout(correct, 460);
  }

  function pageFor(body) {
    var existing = body.closest('.bw-c-page'); if (existing) { fitPage(existing); return existing; }
    var shell = body.parentElement; if (!shell) return null;
    shell.setAttribute('data-bw-redesign-content-shell', '1');
    var article = body.closest('article'), root = postRoot(body), cursor = article && article.parentElement;
    while (cursor && cursor !== root) {
      if (parseFloat(getComputedStyle(cursor).paddingTop || '0') > 0) { cursor.setAttribute('data-bw-redesign-trim-top', '1'); break; }
      cursor = cursor.parentElement;
    }
    var page = document.createElement('div'); page.className = 'bw-c-page'; page.setAttribute(MARK, 'page'); shell.insertBefore(page, body); page.appendChild(body); fitPage(page); return page;
  }

  function loadData() {
    if (state.dataPromise) return state.dataPromise;
    state.dataPromise = Promise.all([
      fetch(ARCHIVE_URL, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }),
      fetch(TOOLS_URL, { cache: 'force-cache' }).then(function (r) { return r.ok ? r.json() : null; }),
      fetch(HERO_HIGHLIGHTS_URL, { cache: 'force-cache' }).then(function (r) { return r.ok ? r.json() : null; }),
      inGermany() ? fetch(LOCAL_OFFERS_URL, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }) : null
    ]).then(function (result) {
      state.archive = result[0]; state.tools = result[1]; state.heroHighlights = result[2] || {}; state.local = result[3]; state.dataSettled = true; schedule(0); return result;
    }).catch(function () { state.dataSettled = true; schedule(0); return null; });
    return state.dataPromise;
  }

  function headings(body) {
    var used = {};
    return Array.prototype.filter.call(body.querySelectorAll('h2'), function (node) {
      var value = text(node.textContent);
      return value.length > 2 && !node.closest('[data-bw-redesign-end], [data-bw-leadform], [data-bw-tourcta], [data-bw-date-check-card], [data-bw-blog-booking]');
    }).map(function (node, index) {
      var base = text(node.textContent).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'section';
      var id = node.id || 'bw-c-' + base, suffix = 2;
      while (used[id] || (document.getElementById(id) && document.getElementById(id) !== node)) id = 'bw-c-' + base + '-' + suffix++;
      used[id] = true; node.id = id; node.setAttribute('data-bw-section', String(index + 1).padStart(2, '0'));
      return { node: node, id: id, title: text(node.textContent), number: String(index + 1).padStart(2, '0') };
    });
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style'); style.id = STYLE_ID;
    style.textContent = [
      // Wobby step 8 (25 Nov 2026): a gift label never breaks inside a word. Wix's blog CSS inherits overflow-wrap:break-word into
      // the rail, and a 10 px label such as "Tempelhof" (56 px) sat in a 57 px column, so any browser whose Montserrat ran a pixel wider
      // split it ("Tempelho / f hoodie"). Words stay whole (overflow-wrap/word-break/hyphens), the columns may grow to the longest word
      // (minmax(min-content,1fr)), and the box gives the grid 4 px more width (side padding 10, gap 5).
      'html[data-bw-redesign="1"] .bw-c-rail-gifts{background:#F4F7EE;border:1px solid #D6E2CD;border-radius:12px;box-sizing:border-box;color:#123D18!important;display:block;margin-top:26px;padding:12px 10px;text-decoration:none!important;}',
      'html[data-bw-redesign="1"] .bw-c-rail .bw-c-rail-gifts strong{font:800 16px/1.25 Montserrat,Arial,sans-serif;margin:0 0 9px;}',
      'html[data-bw-redesign="1"] .bw-c-rail-gift-grid{display:grid;gap:5px;grid-template-columns:repeat(3,minmax(min-content,1fr));}',
      'html[data-bw-redesign="1"] .bw-c-rail-gift-item{display:block;font:600 10px/1.25 Montserrat,Arial,sans-serif;hyphens:none;overflow-wrap:normal;word-break:normal;text-wrap:balance;}',
      'html[data-bw-redesign="1"] .bw-c-rail-gift-item img{aspect-ratio:1/1;background:#E8EEE0;border-radius:5px;display:block;height:auto;margin-bottom:5px;object-fit:cover;width:100%;}',
      'html[data-bw-redesign="1"] .bw-c-rail-gifts-cta{align-items:center;background:#FFE600;border-radius:6px;color:#123D18!important;display:flex;font:750 11px/1.25 Montserrat,Arial,sans-serif;justify-content:space-between;margin-top:10px;min-height:34px;padding:0 9px;}',
      'html[data-bw-redesign="1"] .bw-c-rail-gifts:hover .bw-c-rail-gifts-cta,html[data-bw-redesign="1"] .bw-c-rail-gifts:focus-visible .bw-c-rail-gifts-cta{background:#C5E1A5;}',
      'html[data-bw-redesign="1"] .bw-c-rail-gifts:focus-visible{outline:2px solid #1B5E20;outline-offset:-2px;}',
      'html[data-bw-redesign="1"] .bw-c-rail-gifts + .bw-c-rail-tour{margin-top:12px;}',
      // Declare both Fraunces faces here rather than trusting the head embed:
      // the redesign must not depend on another surface for its own fonts, and a
      // family that carries only one style is worse than none, because the
      // browser then uses that single face for BOTH styles. Without a real
      // italic face the browser skews the roman one, and that synthetic italic
      // is what made the yellow hero word read bolder than the rest of the
      // title, so synthesis is refused wherever the redesign asks for italic.
      '@font-face{font-family:Fraunces;font-style:normal;font-weight:100 900;font-display:swap;src:url(' + BASE + 'brand/fonts/editorial-v2/Fraunces-Variable.woff2) format("woff2");}',
      '@font-face{font-family:Fraunces;font-style:italic;font-weight:100 900;font-display:swap;src:url(' + BASE + 'brand/fonts/editorial-v2/Fraunces-Italic-Variable.woff2) format("woff2");}',
      // Wobby, the brand headline face (Yusuf, 25 Nov 2026): one weight (400), no italic, so every Wobby heading
      // below sets font-weight 400, letter-spacing 0 and never asks for bold or italic.
      '@font-face{font-family:"Wobby";src:url("https://fenerszymanski.github.io/berlinwalk-widgets/brand/fonts/wobby/Wobby-Regular.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}',
      'html[data-bw-redesign="1"]{scroll-behavior:smooth;}',
      'html[data-bw-redesign="1"] [data-bw-redesign-native-header="1"]{display:none!important;}',
      'html[data-bw-redesign="1"] .bw-c-stage{margin:0!important;padding:0!important;width:100%!important;}html[data-bw-redesign="1"] .bw-c-hero{background-color:#102414;background-image:linear-gradient(rgba(250,250,245,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(250,250,245,.055) 1px,transparent 1px);background-size:34px 34px;box-sizing:border-box;color:#FAFAF5;left:50%;margin:0;position:relative;padding:70px max(28px,calc((100vw - 880px)/2)) 62px;transform:translateX(-50%);width:100vw;}html[data-bw-redesign="1"] .bw-c-stage .bw-c-hero{left:auto!important;margin:0!important;transform:none!important;width:100%!important;}',
      'html[data-bw-redesign="1"] .bw-c-hero-inner{max-width:880px;margin:0 auto;}html[data-bw-redesign="1"] .bw-c-eyebrow,html[data-bw-redesign="1"] .bw-c-byline,html[data-bw-redesign="1"] .bw-c-rail,html[data-bw-redesign="1"] .bw-c-mobile-toc,html[data-bw-redesign="1"] .bw-c-cover-caption,html[data-bw-redesign="1"] .bw-c-tile-label,html[data-bw-redesign="1"] .bw-c-end-kicker{font-family:"IBM Plex Mono",ui-monospace,monospace;}',
      'html[data-bw-redesign="1"] .bw-c-eyebrow{color:#C5E1A5;font-size:11px;font-weight:600;letter-spacing:.12em;margin:0 0 17px;text-transform:uppercase;}html[data-bw-redesign="1"] .bw-c-eyebrow a{color:inherit;text-decoration-color:#FFE600;text-underline-offset:3px;}',
      'html[data-bw-redesign="1"] .bw-c-hero h1{color:#FAFAF5!important;font-family:Fraunces,Merriweather,Georgia,serif!important;font-size:clamp(40px,5.2vw,60px)!important;font-style:normal!important;font-weight:600!important;letter-spacing:-.035em!important;line-height:1.03!important;margin:0!important;max-width:860px;text-shadow:none!important;-webkit-text-stroke:0!important;}html[data-bw-redesign="1"] .bw-c-hero h1 .bw-c-hero-highlight{color:#FFE600!important;font-style:italic!important;font-weight:600!important;font-synthesis:none!important;font-synthesis-weight:none!important;font-synthesis-style:none!important;}html[data-bw-redesign="1"] .bw-c-dek{color:#FAFAF5;font:italic 18px/1.65 Merriweather,Georgia,serif;margin:22px 0 23px;max-width:730px;}html[data-bw-redesign="1"] .bw-c-byline{align-items:center;color:#C5E1A5;display:flex;font-size:10px;font-weight:600;gap:10px;letter-spacing:.08em;text-transform:uppercase;}html[data-bw-redesign="1"] .bw-c-byline img{border:1px solid #C5E1A5;border-radius:50%;height:31px;object-fit:cover;width:31px;}',
      'html[data-bw-redesign="1"] .bw-c-cover{box-sizing:border-box;height:520px;left:50%;margin:0;overflow:hidden;position:relative;transform:translateX(-50%);width:100vw;}html[data-bw-redesign="1"] .bw-c-stage .bw-c-cover{left:auto!important;margin:0!important;transform:none!important;width:100%!important;}html[data-bw-redesign="1"] .bw-c-cover img{display:block;height:100%;object-fit:cover;width:100%;}html[data-bw-redesign="1"] .bw-c-cover-caption{background:rgba(16,36,20,.82);bottom:0;color:#FAFAF5;font-size:10px;left:auto;letter-spacing:.04em;max-width:min(540px,calc(100% - 32px));padding:10px 16px;position:absolute;right:0;}',
      'html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] h2{border-top:0!important;color:#212121!important;font-family:"BW Montserrat Black",Montserrat,Arial,sans-serif!important;font-size:28px!important;line-height:1.1!important;margin:48px 0 15px!important;padding:18px 0 0!important;position:relative;text-shadow:none!important;-webkit-text-stroke:0!important;}html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] h2:before{background:#1B5E20;content:"";height:5px;left:0;position:absolute;top:0;width:38px;}html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] h2:after{color:#1B5E20;content:attr(data-bw-section);font:600 10px/1 "IBM Plex Mono",monospace;letter-spacing:.12em;position:absolute;right:0;top:0;}html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] h3{font-family:"BW Montserrat Black",Montserrat,Arial,sans-serif!important;font-size:21px!important;text-shadow:none!important;-webkit-text-stroke:0!important;}html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] p.bw-c-dropcap:first-letter{color:#1B5E20;float:left;font-family:Fraunces,Georgia,serif;font-size:4.1em;font-weight:600;line-height:.74;margin:.12em .1em 0 0;}html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] p.bw-c-advice{border-bottom:1px solid #DDE4D6;border-top:1px solid #DDE4D6;color:#212121!important;font-family:Fraunces,Merriweather,Georgia,serif!important;font-size:22.5px!important;font-style:italic!important;font-synthesis:none!important;font-weight:400!important;line-height:1.5!important;margin:34px 0!important;padding:35px 0 25px!important;position:relative;}html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] p.bw-c-advice span,html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] p.bw-c-advice span *{color:inherit!important;font-family:Fraunces,Merriweather,Georgia,serif!important;font-size:22.5px!important;font-style:italic!important;font-synthesis:none!important;font-weight:400!important;line-height:1.5!important;}html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] p.bw-c-advice:before{color:#5C665A;content:"MY ADVICE";display:block;font:600 10px/1 "IBM Plex Mono",monospace;letter-spacing:.14em;margin-bottom:15px;}html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] p.bw-c-advice:after{background:#FFE600;content:"";height:4px;left:0;position:absolute;top:24px;width:37px;}',
      'html[data-bw-redesign="1"] [data-bw-redesign-content-shell="1"]{display:block!important;padding:60px 0 40px!important;}html[data-bw-redesign="1"] [data-bw-redesign-trim-top="1"]{padding-top:0!important;}html[data-bw-redesign="1"] .bw-c-page{box-sizing:border-box;margin:0 auto;min-width:0;}html[data-bw-redesign="1"] .bw-c-page>[data-bw-blog-post-body="1"]{min-width:0;width:100%!important;}html[data-bw-redesign="1"] .bw-c-rail{display:none;}html[data-bw-redesign="1"] .bw-c-mobile-toc{background:#FAFAF5;border-bottom:1px solid #DDE4D6;border-top:1px solid #DDE4D6;display:none;margin:0 0 20px;padding:9px 0;position:sticky;top:0;z-index:80;}html[data-bw-redesign="1"] .bw-c-mobile-toc-scroll{display:flex;gap:7px;overflow-x:auto;padding:0 16px;scrollbar-width:none;}html[data-bw-redesign="1"] .bw-c-mobile-toc a{background:#fff;border:1px solid #DDE4D6;border-radius:999px;color:#123D18;font:600 11px/1 "IBM Plex Mono",monospace;padding:9px 11px;text-decoration:none;white-space:nowrap;}html[data-bw-redesign="1"] .bw-c-mobile-toc .bw-c-rail-number{display:none!important;}',
      'html[data-bw-redesign="1"] [data-bw-redesign-native-share="1"],html[data-bw-redesign="1"] [data-hook="post-main-actions-desktop"],html[data-bw-redesign="1"] [data-hook="post-main-actions-mobile"]{display:none!important;}html[data-bw-redesign="1"] .bw-c-end{background:#102414;box-sizing:border-box;color:#FAFAF5;margin:54px 0 35px;position:relative;padding:52px max(24px,calc((100vw - 1040px)/2));width:100%;}html[data-bw-redesign="1"] .bw-c-end-inner{margin:0 auto;max-width:1040px;}html[data-bw-redesign="1"] .bw-c-end-kicker{color:#C5E1A5;font-size:10px;font-weight:600;letter-spacing:.13em;margin:0 0 12px;}html[data-bw-redesign="1"] .bw-c-end h2{color:#FAFAF5!important;font:400 clamp(32px,4vw,48px)/1.05 "Wobby",Fraunces,Merriweather,Georgia,serif!important;font-synthesis:none!important;letter-spacing:0!important;margin:0 0 13px!important;text-shadow:none!important;-webkit-text-stroke:0!important;}html[data-bw-redesign="1"] .bw-c-end-copy{color:#FAFAF5;font:16px/1.6 Merriweather,Georgia,serif;max-width:680px;}html[data-bw-redesign="1"] .bw-c-book{background:#FFE600;border-radius:999px;color:#123D18!important;display:inline-block;font:800 13px/1 Montserrat,Arial,sans-serif;margin:21px 0 30px;padding:14px 20px;text-decoration:none!important;}html[data-bw-redesign="1"] .bw-c-book:hover{background:#C5E1A5;color:#123D18!important;}html[data-bw-redesign="1"] .bw-c-related{display:grid;gap:15px;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:23px;}html[data-bw-redesign="1"] .bw-c-related a{background:#FAFAF5;border-radius:12px;color:#212121;display:block;overflow:hidden;text-decoration:none;}html[data-bw-redesign="1"] .bw-c-related img{aspect-ratio:16/9;display:block;object-fit:cover;width:100%;}html[data-bw-redesign="1"] .bw-c-related-copy{padding:13px;}html[data-bw-redesign="1"] .bw-c-related-kicker{color:#1B5E20;font:600 10px/1 "IBM Plex Mono",monospace;letter-spacing:.1em;text-transform:uppercase;}html[data-bw-redesign="1"] .bw-c-related strong{display:block;font:800 16px/1.16 Montserrat,Arial,sans-serif;margin-top:8px;}html[data-bw-redesign="1"] .bw-c-share{display:flex;flex-wrap:wrap;gap:9px;margin-top:29px;}html[data-bw-redesign="1"] .bw-c-share a,html[data-bw-redesign="1"] .bw-c-share button{background:transparent;border:1px solid #C5E1A5;border-radius:999px;color:#FAFAF5;cursor:pointer;font:600 11px/1 "IBM Plex Mono",monospace;padding:10px 12px;text-decoration:none;}',
      '@media (min-width:1001px){html[data-bw-redesign="1"] .bw-c-page{display:grid;gap:72px;grid-template-columns:210px minmax(0,680px);justify-content:center;padding:0 28px;}html[data-bw-redesign="1"] .bw-c-page>[data-bw-blog-post-body="1"]{grid-column:2;max-width:680px;}html[data-bw-redesign="1"] .bw-c-rail{align-self:start;background:transparent;display:block;grid-column:1;grid-row:1;max-height:calc(100vh - 80px);overflow:auto;padding:0 0 4px;position:sticky;scrollbar-width:none;top:40px;width:auto;z-index:auto;}html[data-bw-redesign="1"] .bw-c-rail::-webkit-scrollbar{height:0;width:0;}html[data-bw-redesign="1"] .bw-c-rail-title{color:#5C665A;font:600 10px/1 "IBM Plex Mono",monospace;letter-spacing:.12em;margin:0 0 15px;}html[data-bw-redesign="1"] .bw-c-rail-list{border-left:1px solid #DDE4D6;list-style:none;margin:0;padding:0 0 0 10px;position:relative;}html[data-bw-redesign="1"] .bw-c-rail-list a{color:#5C665A;display:block;font:600 11px/1.3 "IBM Plex Mono",monospace;margin:0;padding:7px 0;text-decoration:none;}html[data-bw-redesign="1"] .bw-c-rail-list a[data-active="1"]{color:#212121;}html[data-bw-redesign="1"] .bw-c-rail-list a[data-active="1"]:before{background:#FFE600;content:"";height:100%;left:-11px;position:absolute;width:3px;}html[data-bw-redesign="1"] .bw-c-rail-number{color:#1B5E20;margin-right:7px;}html[data-bw-redesign="1"] .bw-c-rail-tour,html[data-bw-redesign="1"] .bw-c-rail-tool{box-sizing:border-box;border-radius:12px;width:100%;}html[data-bw-redesign="1"] .bw-c-rail-tour{background:#102414;color:#FAFAF5;margin-top:30px;padding:18px 18px 20px;}html[data-bw-redesign="1"] .bw-c-rail-tool{background:#fff;border:1px solid #DDE4D6;color:#212121;display:block;margin-top:14px;padding:14px 16px;text-decoration:none!important;}html[data-bw-redesign="1"] .bw-c-rail-label{color:#C5E1A5;display:block;font:600 9.5px/1 "IBM Plex Mono",monospace;letter-spacing:.16em;}html[data-bw-redesign="1"] .bw-c-rail-tool .bw-c-rail-label{color:#5C665A;}html[data-bw-redesign="1"] .bw-c-rail strong{display:block;font:800 14.5px/1.35 Montserrat,Arial,sans-serif;margin:10px 0 8px;}html[data-bw-redesign="1"] .bw-c-rail-tour small{color:#CBDCC2;display:block;font:500 10.5px/1.7 "IBM Plex Mono",monospace;}html[data-bw-redesign="1"] .bw-c-rail-tool strong{font-size:13.5px;line-height:1.3;margin:8px 0 7px;}html[data-bw-redesign="1"] .bw-c-rail-tool small{color:#1B5E20;display:block;font:700 11.5px/1.2 Montserrat,Arial,sans-serif;}html[data-bw-redesign="1"] .bw-c-rail .bw-c-book{display:block;font-size:11px;margin:13px 0 0;padding:11px 8px;text-align:center;}html[data-bw-redesign="1"] .bw-c-rail-all{color:#123D18;display:block;font:600 10px/1 "IBM Plex Mono",monospace;margin-top:16px;text-decoration:none;}}',
      '@media (max-width:1000px){html[data-bw-redesign="1"] .bw-c-mobile-toc{display:block;}}@media (max-width:899px){html[data-bw-redesign="1"] .bw-c-hero{padding:34px 16px 38px;}html[data-bw-redesign="1"] .bw-c-cover{height:340px;}html[data-bw-redesign="1"] .bw-c-cover-caption{bottom:0;right:0;}html[data-bw-redesign="1"] [data-bw-redesign-content-shell="1"]{padding:28px 0 32px!important;}html[data-bw-redesign="1"] .bw-c-related{grid-template-columns:1fr;}html[data-bw-redesign="1"] .bw-c-end{padding:0;}}',
      'html[data-bw-redesign="1"] .bw-c-byline{font-size:11px;gap:16px;letter-spacing:.12em;}html[data-bw-redesign="1"] .bw-c-byline img{border:2px solid rgba(255,230,0,.5);height:38px;width:38px;}html[data-bw-redesign="1"] .bw-c-hero h1{line-height:1.06!important;letter-spacing:-.015em!important;}html[data-bw-redesign="1"] .bw-c-dek{color:rgba(250,250,245,.85);font-size:19.5px;line-height:1.6;max-width:660px;margin-bottom:32px;}',
      '@media (min-width:1001px){html[data-bw-redesign="1"] [data-bw-redesign-body-gutter="1"]{padding-left:0!important;padding-right:0!important;}html[data-bw-redesign="1"] .bw-c-page>[data-bw-blog-post-body="1"]{width:680px!important;max-width:680px!important;}}',
      'html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] .bw-c-body-list,html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] .bw-c-body-list>li{list-style:none!important;}html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] .bw-c-body-list>li::marker{content:""!important;}html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] .bw-c-body-list{margin:0 0 24px!important;padding-left:0!important;}html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] .bw-c-body-list>li{font-size:17.5px;line-height:1.68;margin:0!important;padding:8px 0 8px 26px!important;position:relative;}html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] ul.bw-c-body-list>li:before{background:#7CB342;border-radius:50%;content:"";height:9px;left:4px;position:absolute;top:18px;width:9px;}html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] .bw-c-body-list.bw-c-body-list>li>p{margin:0!important;}html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] ol.bw-c-body-list{counter-reset:bwcstep;}html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] ol.bw-c-body-list>li{counter-increment:bwcstep;padding-left:40px!important;}html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] ol.bw-c-body-list>li:before{background:#123D18;border-radius:50%;color:#FFE600;content:counter(bwcstep);font:800 13px/26px Montserrat,Arial,sans-serif;height:26px;left:0;position:absolute;text-align:center;top:8px;width:26px;}',
      // The rail already carries the tour card on every post, so the site-wide
      // sticky booking pill is a duplicate here and covers the article.
      'html[data-bw-redesign="1"] #bw-desktop-cta{display:none!important;}',
      'html[data-bw-redesign="1"] .bw-c-date-card{background:#fff!important;border:1px solid #DDE4D6!important;border-radius:14px!important;display:block!important;margin:38px 0 42px!important;overflow:hidden!important;}html[data-bw-redesign="1"] .bw-c-date-card .bw-date-check-blog-card__visual{background:#102414!important;display:block!important;min-height:0!important;width:100%!important;}html[data-bw-redesign="1"] .bw-c-date-card .bw-date-check-blog-card__visual img{display:none!important;}html[data-bw-redesign="1"] .bw-c-date-card .bw-date-check-blog-card__scrim{background:#102414!important;display:block!important;padding:11px 18px!important;position:static!important;}html[data-bw-redesign="1"] .bw-c-date-card .bw-date-check-blog-card__eyebrow{color:#EAF2E6!important;font:600 11px/1 "IBM Plex Mono",monospace!important;letter-spacing:.16em!important;text-transform:uppercase!important;}html[data-bw-redesign="1"] .bw-c-date-card .bw-date-check-blog-card__eyebrow:before{background:#FFE600;border-radius:50%;content:"";display:inline-block;height:8px;margin-right:10px;width:8px;}html[data-bw-redesign="1"] .bw-c-date-card .bw-date-check-blog-card__scrim>.bw-date-check-blog-card__title,html[data-bw-redesign="1"] .bw-c-date-card .bw-date-check-blog-card__scrim>.bw-date-check-blog-card__copy,html[data-bw-redesign="1"] .bw-c-date-card .bw-date-check-blog-card__proof{display:none!important;}html[data-bw-redesign="1"] .bw-c-date-card .bw-date-check-blog-card__form{display:block!important;padding:28px 28px 30px!important;width:100%!important;}html[data-bw-redesign="1"] .bw-c-date-card .bw-c-date-intro h2.bw-date-check-blog-card__title{color:#212121!important;font:400 22px/1.25 "Wobby",Montserrat,Arial,sans-serif!important;font-synthesis:none!important;letter-spacing:0!important;-webkit-text-stroke:0!important;text-shadow:none!important;margin:0 0 6px!important;padding:0!important;}html[data-bw-redesign="1"] .bw-c-date-intro h2:before,html[data-bw-redesign="1"] .bw-c-date-intro h2:after{display:none!important;}html[data-bw-redesign="1"] .bw-c-date-intro p{color:#5C665A!important;font:400 14.5px/1.6 Merriweather,Georgia,serif!important;margin:0 0 18px!important;}html[data-bw-redesign="1"] .bw-c-date-card .bw-date-check-blog-card__fields{display:flex!important;gap:12px!important;margin-bottom:14px!important;}html[data-bw-redesign="1"] .bw-c-date-card .bw-date-check-blog-card__field{flex:1!important;min-width:0!important;}html[data-bw-redesign="1"] .bw-c-date-card .bw-date-check-blog-card__submit{background:#FFE600!important;border-radius:999px!important;color:#123D18!important;font:800 14px/1 Montserrat,Arial,sans-serif!important;height:auto!important;min-height:0!important;padding:13px 26px!important;width:auto!important;}html[data-bw-redesign="1"] .bw-c-date-card a.bw-date-check-blog-card__submit{align-items:center!important;display:inline-flex!important;gap:10px!important;text-decoration:none!important;}html[data-bw-redesign="1"] .bw-c-date-card .bw-date-check-blog-card__micro{display:none!important;}',
      'html[data-bw-redesign="1"] [data-bw-blog-post-body="1"] .bw-c-advice-highlight{background:linear-gradient(transparent 58%,rgba(255,230,0,.82) 58%,rgba(255,230,0,.82) 91%,transparent 91%);box-decoration-break:clone;-webkit-box-decoration-break:clone;}',
      'html[data-bw-redesign="1"] .bw-c-rail-list{border-left:0;padding-left:0;}html[data-bw-redesign="1"] .bw-c-rail-progress{background:#DDE4D6;bottom:8px;left:-18px;position:absolute;top:34px;width:1px;}html[data-bw-redesign="1"] .bw-c-rail-progress i{background:#1B5E20;border-radius:2px;display:block;height:0;margin-left:-1px;transition:height .16s linear;width:3px;}html[data-bw-redesign="1"] .bw-c-rail-list a{display:flex;gap:12px;padding:6px 0;}html[data-bw-redesign="1"] .bw-c-rail-list a[data-active="1"] .bw-c-rail-text{background:linear-gradient(transparent 62%,rgba(255,230,0,.55) 62%);}html[data-bw-redesign="1"] .bw-c-rail-list a[data-active="1"]:before{display:none;}html[data-bw-redesign="1"] .bw-c-rail-number{flex:0 0 auto;margin-right:0;}html[data-bw-redesign="1"] .bw-c-rail-tour strong{font-size:14.5px;line-height:1.35;}html[data-bw-redesign="1"] .bw-c-rail-schedule{margin-top:0;}html[data-bw-redesign="1"] .bw-c-rail-rating{margin-top:2px;}',
      'html[data-bw-redesign="1"] .bw-c-rail-tour .bw-c-rail-choice{align-items:center;border:1px solid rgba(250,250,245,.55);border-radius:9px;box-sizing:border-box;color:#FAFAF5!important;display:flex;font:700 11px/1.25 Montserrat,Arial,sans-serif;gap:7px;justify-content:space-between;margin-top:9px;min-height:52px;padding:10px;text-decoration:none!important;}html[data-bw-redesign="1"] .bw-c-rail-choice span:first-child{min-width:0;}html[data-bw-redesign="1"] .bw-c-rail-choice small{color:inherit;display:block;font:500 9.5px/1.4 "IBM Plex Mono",monospace;margin-top:3px;}html[data-bw-redesign="1"] .bw-c-rail-choice span:last-child{font-size:15px;}html[data-bw-redesign="1"] .bw-c-rail-tour .bw-c-rail-choice-audio,html[data-bw-redesign="1"] .bw-c-rail-tour .bw-c-rail-choice-audio:visited{background:#FFE600;border-color:#FFE600;color:#123D18!important;}html[data-bw-redesign="1"] .bw-c-rail-tour .bw-c-rail-choice-audio:hover,html[data-bw-redesign="1"] .bw-c-rail-tour .bw-c-rail-choice-audio:focus-visible{background:#C5E1A5;border-color:#C5E1A5;color:#123D18!important;}html[data-bw-redesign="1"] .bw-c-rail-tour .bw-c-rail-choice-walk:hover,html[data-bw-redesign="1"] .bw-c-rail-tour .bw-c-rail-choice-walk:focus-visible{border-color:#FFE600;color:#FFE600!important;}html[data-bw-redesign="1"] .bw-c-rail-choice:focus-visible{outline:2px solid #FFE600;outline-offset:3px;}',
      'html[data-bw-redesign="1"] .bw-c-end{background:#FAFAF5;color:#212121;margin:20px 0 0;padding:0;}html[data-bw-redesign="1"] .bw-c-tourband{background-color:#102414;background-image:linear-gradient(rgba(250,250,245,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(250,250,245,.05) 1px,transparent 1px);background-size:34px 34px;color:#FAFAF5;padding:0;}html[data-bw-redesign="1"] .bw-c-tourband-inner{display:grid;grid-template-columns:minmax(320px,44%) minmax(0,1fr);margin:0 auto;max-width:1120px;min-height:430px;}html[data-bw-redesign="1"] .bw-c-tourband-photo{margin:0;min-height:430px;overflow:hidden;}html[data-bw-redesign="1"] .bw-c-tourband-photo img{display:block;height:100%;object-fit:cover;object-position:54% center;width:100%;}html[data-bw-redesign="1"] .bw-c-tourband-copy{align-self:center;padding:54px clamp(34px,5vw,70px);text-align:left;}html[data-bw-redesign="1"] .bw-c-end .bw-c-tourband h2{color:#FAFAF5!important;font:400 clamp(34px,4vw,46px)/1.1 "Wobby",Fraunces,Merriweather,Georgia,serif!important;font-synthesis:none!important;letter-spacing:0!important;margin:0 0 18px!important;max-width:620px;}html[data-bw-redesign="1"] .bw-c-tourband-sub{color:rgba(250,250,245,.72);font:500 13px/1.8 "IBM Plex Mono",monospace;text-transform:uppercase;}html[data-bw-redesign="1"] .bw-c-tourband-div{border-top:2px dashed #FFE600;margin:26px 0 0;width:120px;}html[data-bw-redesign="1"] .bw-c-tourband .bw-c-book{margin:28px 0 0;padding:16px 34px;}html[data-bw-redesign="1"] .bw-c-bottom{box-sizing:border-box;margin:0 auto;max-width:1016px;padding:56px 28px 72px;}html[data-bw-redesign="1"] .bw-c-section-label{align-items:center;color:#5C665A;display:flex;font:600 11px/1 "IBM Plex Mono",monospace;gap:14px;letter-spacing:.22em;margin:0 0 24px;text-transform:uppercase;}html[data-bw-redesign="1"] .bw-c-section-label:after{background:#DDE4D6;content:"";flex:1;height:1px;}html[data-bw-redesign="1"] .bw-c-related{gap:18px;margin:0 0 52px;}html[data-bw-redesign="1"] .bw-c-related a{border:1px solid #E4E9DF;border-radius:14px;}html[data-bw-redesign="1"] .bw-c-related img{height:130px;}html[data-bw-redesign="1"] .bw-c-related-copy{padding:14px 16px 18px;}html[data-bw-redesign="1"] .bw-c-faq-slot{margin-bottom:8px;}html[data-bw-redesign="1"] .bw-c-faq-slot [data-hook="html-component"],html[data-bw-redesign="1"] .bw-c-faq-slot iframe{display:block!important;margin:0!important;max-width:none!important;width:100%!important;}html[data-bw-redesign="1"] .bw-c-share{align-items:center;gap:12px;margin-top:44px;}html[data-bw-redesign="1"] .bw-c-share .bw-c-share-label{color:#5C665A;font:600 10.5px/1 "IBM Plex Mono",monospace;letter-spacing:.2em;margin-right:8px;}html[data-bw-redesign="1"] .bw-c-share a,html[data-bw-redesign="1"] .bw-c-share button{background:#fff;border:1.5px solid #DDE4D6;color:#123D18;font:700 12.5px/1 Montserrat,Arial,sans-serif;padding:10px 18px;}',
      '@media (min-width:1001px) and (max-width:1239px){html[data-bw-redesign="1"] .bw-c-page{display:block!important;padding:0!important;}html[data-bw-redesign="1"] .bw-c-rail{display:none!important;}html[data-bw-redesign="1"] .bw-c-mobile-toc{display:block!important;}}@media (max-width:1000px){html[data-bw-redesign="1"] .bw-c-date-card .bw-date-check-blog-card__fields{display:grid!important;grid-template-columns:1fr 1fr!important;}html[data-bw-redesign="1"] .bw-c-bottom{padding:40px 16px 56px;}html[data-bw-redesign="1"] .bw-c-tourband-inner{grid-template-columns:minmax(260px,42%) minmax(0,1fr);}html[data-bw-redesign="1"] .bw-c-tourband-copy{padding:44px 32px;}}@media (max-width:700px){html[data-bw-redesign="1"] .bw-c-tourband-inner{display:block;min-height:0;}html[data-bw-redesign="1"] .bw-c-tourband-photo{height:250px;min-height:0;}html[data-bw-redesign="1"] .bw-c-tourband-photo img{object-position:54% 42%;}html[data-bw-redesign="1"] .bw-c-tourband-copy{padding:38px 22px 44px;}html[data-bw-redesign="1"] .bw-c-end .bw-c-tourband h2{font-size:36px!important;}}@media (max-width:520px){html[data-bw-redesign="1"] .bw-c-date-card .bw-date-check-blog-card__form{padding:22px 18px 24px!important;}html[data-bw-redesign="1"] .bw-c-date-card .bw-date-check-blog-card__fields{grid-template-columns:1fr!important;}html[data-bw-redesign="1"] .bw-c-date-card .bw-date-check-blog-card__submit{width:100%!important;}html[data-bw-redesign="1"] .bw-c-related{grid-template-columns:1fr!important;}}',
      // Category offer: the card inside the article and the offer version of the closing band. The tour booking card that the
      // offer card replaces is hidden, not removed, so its own script keeps working and comes back for tour posts.
      'html[data-bw-redesign="1"] [data-bw-c-offer-replaced="1"]{display:none!important;}',
      'html[data-bw-redesign="1"] .bw-c-offer-card{display:block!important;margin:38px 0 42px!important;max-width:100%;}',
      'html[data-bw-redesign="1"] .bw-c-offer-card a.bw-c-offer-card-link{background:#102414!important;border-radius:14px;color:#FAFAF5!important;display:grid!important;grid-template-columns:190px minmax(0,1fr);overflow:hidden;text-decoration:none!important;}',
      'html[data-bw-redesign="1"] .bw-c-offer-card .bw-c-offer-card-media{display:block;min-height:214px;overflow:hidden;position:relative;}',
      'html[data-bw-redesign="1"] .bw-c-offer-card .bw-c-offer-card-media img{display:block!important;height:100%!important;left:0;margin:0!important;max-width:none!important;object-fit:cover;position:absolute;top:0;width:100%!important;}',
      'html[data-bw-redesign="1"] .bw-c-offer-card .bw-c-offer-card-copy{display:flex;flex-direction:column;gap:9px;padding:22px 24px;}',
      'html[data-bw-redesign="1"] .bw-c-offer-card .bw-c-offer-card-kicker{color:#C5E1A5!important;font:600 10.5px/1.35 "IBM Plex Mono",monospace!important;letter-spacing:.13em!important;}',
      'html[data-bw-redesign="1"] .bw-c-offer-card .bw-c-offer-card-title{color:#FAFAF5!important;font:400 25px/1.15 "Wobby",Montserrat,Arial,sans-serif!important;font-synthesis:none!important;letter-spacing:0!important;}',
      'html[data-bw-redesign="1"] .bw-c-offer-card .bw-c-offer-card-text{color:rgba(250,250,245,.82)!important;font:400 14.5px/1.55 Montserrat,Arial,sans-serif!important;}',
      'html[data-bw-redesign="1"] .bw-c-offer-card .bw-c-offer-card-cta{align-self:flex-start;background:#FFE600;border-radius:999px;color:#123D18!important;font:800 13px/1 Montserrat,Arial,sans-serif!important;margin-top:5px;padding:13px 20px;}',
      'html[data-bw-redesign="1"] .bw-c-offer-card a.bw-c-offer-card-link:hover .bw-c-offer-card-cta,html[data-bw-redesign="1"] .bw-c-offer-card a.bw-c-offer-card-link:focus-visible .bw-c-offer-card-cta{background:#C5E1A5;}',
      'html[data-bw-redesign="1"] .bw-c-offer-card a.bw-c-offer-card-link:focus-visible{outline:3px solid #1B5E20;outline-offset:3px;}',
      'html[data-bw-redesign="1"] .bw-c-offer-card .bw-c-offer-card-credit{display:block;font:500 10.5px/1.4 Montserrat,Arial,sans-serif!important;margin-top:7px;}',
      'html[data-bw-redesign="1"] .bw-c-offer-card .bw-c-offer-card-credit a{color:#5C665A!important;}',
      'html[data-bw-redesign="1"] .bw-c-end .bw-c-offer-desc{color:rgba(250,250,245,.82);font:400 16px/1.6 Montserrat,Arial,sans-serif;margin:0;max-width:560px;}',
      'html[data-bw-redesign="1"] .bw-c-offerband .bw-c-tourband-photo{position:relative;}',
      'html[data-bw-redesign="1"] .bw-c-offer-fit{background:#F3F0E6;}html[data-bw-redesign="1"] .bw-c-offer-card .bw-c-offer-fit img{box-sizing:border-box!important;object-fit:contain!important;padding:12px!important;}html[data-bw-redesign="1"] .bw-c-offerband .bw-c-offer-fit img{box-sizing:border-box;left:0;object-fit:contain!important;object-position:center!important;padding:28px;position:absolute;top:0;}',
      'html[data-bw-redesign="1"] .bw-c-offerband .bw-c-offer-credit{bottom:0;left:0;margin:0;position:absolute;}',
      'html[data-bw-redesign="1"] .bw-c-offerband .bw-c-offer-credit a{background:rgba(16,36,20,.74);color:#FAFAF5!important;display:block;font:500 10.5px/1.3 Montserrat,Arial,sans-serif;padding:6px 9px;text-decoration:none!important;}',
      'html[data-bw-no-cards="1"][data-bw-redesign="1"] [data-bw-date-check-card].bw-c-date-card,html[data-bw-no-cards="1"] [data-bw-date-check-card],html[data-bw-no-cards="1"] [data-bw-blog-booking]{display:none!important;}',
      'html[data-bw-xmas-post="1"][data-bw-redesign="1"] [data-bw-date-check-card].bw-c-date-card,html[data-bw-xmas-post="1"] [data-bw-date-check-card],html[data-bw-xmas-post="1"] [data-bw-leadform],html[data-bw-xmas-post="1"] [data-bw-tourcta],html[data-bw-xmas-post="1"] .bw-c-rail-gifts,html[data-bw-xmas-post="1"] .bw-c-rail-tour,html[data-bw-xmas-post="1"] [id^="viewer-"]:has(iframe[src*="2b2e4b_d767b483cae16e027c4ea8ac7906fbf4"]){display:none!important;}',
      'html[data-bw-redesign="1"] .bw-c-xmas-card{background:#102414;border-radius:14px;box-sizing:border-box;color:#FAFAF5;display:block!important;margin:38px 0 42px!important;max-width:100%;padding:24px 24px 20px;}',
      'html[data-bw-redesign="1"] .bw-c-xmas-card .bw-c-xmas-kicker{color:#C5E1A5!important;display:block;font:600 10.5px/1.35 "IBM Plex Mono",monospace!important;letter-spacing:.13em!important;margin:0 0 8px!important;}',
      'html[data-bw-redesign="1"] .bw-c-xmas-card .bw-c-xmas-title{color:#FAFAF5!important;display:block;font:400 25px/1.15 "Wobby",Montserrat,Arial,sans-serif!important;font-synthesis:none!important;letter-spacing:0!important;}',
      'html[data-bw-redesign="1"] .bw-c-xmas-card .bw-c-xmas-geo{background:rgba(255,230,0,.14);border-left:3px solid #FFE600;display:block;border-radius:4px;color:#FAFAF5!important;font:600 14.5px/1.5 Montserrat,Arial,sans-serif!important;margin:14px 0 16px!important;padding:9px 12px;}',
      'html[data-bw-redesign="1"] .bw-c-xmas-card .bw-c-xmas-grid{display:grid;gap:10px;grid-template-columns:repeat(4,minmax(0,1fr));}',
      'html[data-bw-redesign="1"] .bw-c-xmas-card a.bw-c-xmas-item{background:#FAFAF5;border-radius:10px;color:#123D18!important;display:flex;flex-direction:column;overflow:hidden;text-decoration:none!important;}',
      'html[data-bw-redesign="1"] .bw-c-xmas-card .bw-c-xmas-media{aspect-ratio:1/1;background:#fff;display:block;overflow:hidden;}',
      'html[data-bw-redesign="1"] .bw-c-xmas-card .bw-c-xmas-media img{display:block!important;height:100%!important;margin:0!important;max-width:none!important;object-fit:contain;width:100%!important;}',
      'html[data-bw-redesign="1"] .bw-c-xmas-card .bw-c-xmas-name{display:block;font:750 12.5px/1.3 Montserrat,Arial,sans-serif!important;padding:9px 10px 2px;}',
      'html[data-bw-redesign="1"] .bw-c-xmas-card .bw-c-xmas-meta{color:#3D5A3F!important;display:block;font:500 11.5px/1.35 Montserrat,Arial,sans-serif!important;padding:0 10px 10px;}',
      'html[data-bw-redesign="1"] .bw-c-xmas-card a.bw-c-xmas-item:hover,html[data-bw-redesign="1"] .bw-c-xmas-card a.bw-c-xmas-item:focus-visible{outline:2px solid #FFE600;outline-offset:2px;}',
      'html[data-bw-redesign="1"] .bw-c-xmas-card a.bw-c-xmas-all{align-items:center;background:#FFE600;border-radius:999px;color:#123D18!important;display:inline-flex;font:800 13px/1 Montserrat,Arial,sans-serif!important;gap:6px;margin-top:16px;padding:13px 20px;text-decoration:none!important;}',
      'html[data-bw-redesign="1"] .bw-c-xmas-card a.bw-c-xmas-all:hover,html[data-bw-redesign="1"] .bw-c-xmas-card a.bw-c-xmas-all:focus-visible{background:#C5E1A5;}',
      '@media (max-width:600px){html[data-bw-redesign="1"] .bw-c-xmas-card{padding:20px 16px 16px;}html[data-bw-redesign="1"] .bw-c-xmas-card .bw-c-xmas-grid{grid-template-columns:repeat(2,minmax(0,1fr));}html[data-bw-redesign="1"] .bw-c-xmas-card .bw-c-xmas-title{font-size:22px!important;}}',
      '@media (max-width:700px){html[data-bw-redesign="1"] .bw-c-offerband .bw-c-offer-fit{height:330px;}html[data-bw-redesign="1"] .bw-c-offerband .bw-c-offer-fit img{padding:20px;}}@media (max-width:600px){html[data-bw-redesign="1"] .bw-c-offer-card .bw-c-offer-card-media.bw-c-offer-fit{height:270px;}}',
      '@media (max-width:600px){html[data-bw-redesign="1"] .bw-c-offer-card a.bw-c-offer-card-link{grid-template-columns:1fr;}html[data-bw-redesign="1"] .bw-c-offer-card .bw-c-offer-card-media{height:180px;min-height:0;}html[data-bw-redesign="1"] .bw-c-offer-card .bw-c-offer-card-copy{padding:20px;}html[data-bw-redesign="1"] .bw-c-offer-card .bw-c-offer-card-title{font-size:23px!important;}}'
    ].join(''); document.head.appendChild(style);
    if (!state.bleedListener) { state.bleedListener = true; addEventListener('resize', function () { document.querySelectorAll('.bw-c-stage,.bw-c-end').forEach(fitStage); document.querySelectorAll('.bw-c-page').forEach(fitPage); }, { passive: true }); }
  }

  function balanceBleed(node) {
    if (!node) return;
    function correct() { if (!node.isConnected) return; node.style.left = '0'; node.style.transform = 'none'; node.style.width = innerWidth + 'px'; node.style.marginLeft = '0'; node.style.marginLeft = -Math.round(node.getBoundingClientRect().left) + 'px'; }
    requestAnimationFrame(correct); setTimeout(correct, 450);
  }

  function highlightHeroTitle(title, post) {
    if (!title || !post || title.querySelector('.bw-c-hero-highlight')) return;
    var entry = state.heroHighlights && state.heroHighlights[post.slug];
    var phrase = text(typeof entry === 'string' ? entry : entry && entry.highlightPhrase);
    var value = text(title.textContent);
    if (!phrase || !value) return;
    var start = value.toLocaleLowerCase().indexOf(phrase.toLocaleLowerCase());
    if (start < 0) return;
    var end = start + phrase.length;
    title.innerHTML = escapeHtml(value.slice(0, start)) + '<em class="bw-c-hero-highlight">' + escapeHtml(value.slice(start, end)) + '</em>' + escapeHtml(value.slice(end));
  }

  function categoryHref(post) {
    var slug = post && post.categorySlug;
    return slug && slug !== 'guide' ? '/blog/categories/' + encodeURIComponent(slug) : '/blog';
  }

  function hero(title, post, body) {
    var old = document.querySelector('.bw-c-hero');
    if (old) {
      var existingEyebrow = old.querySelector('.bw-c-eyebrow');
      if (existingEyebrow && post) existingEyebrow.innerHTML = '<a href="' + escapeHtml(categoryHref(post)) + '">' + escapeHtml(post.category || 'Berlin guide') + '</a>' + (post.readTime ? ' · ' + escapeHtml(post.readTime) : '');
      highlightHeroTitle(old.querySelector('h1'), post);
      var currentStage = stageFor(body); if (currentStage && old.parentElement !== currentStage) currentStage.appendChild(old);
      return old;
    }
    var header = title.closest('header') || title.parentElement;
    if (!header || !header.parentElement) return null;
    var category = post && post.category || 'Berlin guide'; var read = post && post.readTime || ((text(header.textContent).match(/\b\d+\s+min\s+read\b/i) || [])[0] || '');
    var wrapper = document.createElement('section'); wrapper.className = 'bw-c-hero'; wrapper.setAttribute(MARK, 'hero');
    wrapper.innerHTML = '<div class="bw-c-hero-inner"><p class="bw-c-eyebrow"><a href="' + escapeHtml(categoryHref(post)) + '">' + escapeHtml(category) + '</a>' + (read ? ' · ' + escapeHtml(read) : '') + '</p><div data-bw-c-title-slot></div>' + (meta('og:description') ? '<p class="bw-c-dek">' + escapeHtml(meta('og:description')) + '</p>' : '') + '<div class="bw-c-byline"><img alt="Yusuf Ucuz" src="' + PORTRAIT_URL + '"><span>BY YUSUF UCUZ · BERLIN WALKING TOUR GUIDE</span></div></div>';
    var stage = stageFor(body);
    if (stage) stage.appendChild(wrapper);
    else if (body && body.parentElement) body.parentElement.insertBefore(wrapper, body);
    else {
    var article = header.closest('article');
    var host = document.querySelector('main');
    var branch = article;
    while (branch && branch.parentElement && branch.parentElement !== host) branch = branch.parentElement;
    if (host && branch && branch.parentElement === host) host.insertBefore(wrapper, branch);
    else header.parentElement.insertBefore(wrapper, header);
    }
    wrapper.querySelector('[data-bw-c-title-slot]').appendChild(title); highlightHeroTitle(title, post); header.setAttribute('data-bw-redesign-native-header', '1'); if (!stage) balanceBleed(wrapper); return wrapper;
  }

  // Wix replaces main_MF during hydration. Keep only this article's photo
  // outside that disposable root, with an equal-height slot in the article.
  function releaseWallPhoto() {
    if (state.wallPhotoObserver) state.wallPhotoObserver.disconnect();
    if (state.wallPhotoHero && state.wallPhotoHero.getAttribute('aria-owns') === 'bw-wall-persistent-cover') state.wallPhotoHero.removeAttribute('aria-owns');
    if (state.wallPhoto) state.wallPhoto.remove();
    if (state.wallPhotoSlot) state.wallPhotoSlot.remove();
    state.wallPhoto = state.wallPhotoSlot = state.wallPhotoStage = null;
  }
  function positionWallPhoto() {
    if (slug() !== 'where-was-the-berlin-wall-interactive-map') { releaseWallPhoto(); return; }
    var photo = state.wallPhoto, slot = state.wallPhotoSlot;
    if (!photo || !slot || !slot.isConnected) return;
    var height = photo.getBoundingClientRect().height;
    if (slot.style.height !== height + 'px') slot.style.height = height + 'px';
    var rect = slot.getBoundingClientRect();
    [['top', rect.top + scrollY + 'px'], ['left', rect.left + scrollX + 'px'], ['width', rect.width + 'px']].forEach(function (pair) {
      if (photo.style.getPropertyValue(pair[0]) !== pair[1]) photo.style.setProperty(pair[0], pair[1], 'important');
    });
  }
  function persistWallPhoto(photo, heroNode) {
    var slot = state.wallPhotoSlot;
    if (!slot || !slot.isConnected || slot.previousElementSibling !== heroNode) {
      if (slot) slot.remove();
      slot = document.createElement('div'); slot.className = 'bw-c-wall-cover-space'; slot.setAttribute(MARK, 'cover-space');
      slot.setAttribute('aria-hidden', 'true'); slot.style.height = photo.getBoundingClientRect().height + 'px'; heroNode.after(slot);
      state.wallPhotoSlot = slot;
    }
    state.wallPhoto = photo;
    photo.id = 'bw-wall-persistent-cover';
    heroNode.setAttribute('role', 'group'); heroNode.setAttribute('aria-owns', photo.id); state.wallPhotoHero = heroNode;
    if (photo.parentElement !== document.body) document.body.appendChild(photo);
    photo.style.setProperty('position', 'absolute', 'important'); photo.style.setProperty('margin', '0', 'important');
    photo.style.setProperty('z-index', '1', 'important');
    photo.style.setProperty('transform', 'none', 'important');
    var stage = heroNode.parentElement;
    if (state.wallPhotoStage !== stage) {
      if (state.wallPhotoObserver) state.wallPhotoObserver.disconnect();
      state.wallPhotoObserver = new ResizeObserver(positionWallPhoto); state.wallPhotoObserver.observe(stage); state.wallPhotoStage = stage;
    }
    if (!state.wallPhotoListeners) {
      state.wallPhotoListeners = true; addEventListener('resize', positionWallPhoto, {passive:true}); addEventListener('popstate', positionWallPhoto);
    }
    positionWallPhoto(); requestAnimationFrame(positionWallPhoto);
  }

  function cover(heroNode, post) {
    var old = document.querySelector('.bw-c-cover');
    var image = meta('og:image') || post && post.image;
    var source = image ? safeUrl(image) : '';
    if (!source || !heroNode) {
      if (old) old.remove();
      return;
    }

    var isW = source.indexOf('5a08a3_eadb1c41a6db') !== -1;
    var w12 = isW ? source.replace('/w_1672,h_941,al_c/', '/w_1200,h_675,al_c,q_85,enc_auto/') : '';
    var w8 = isW && slug() === 'where-was-the-berlin-wall-interactive-map' ? source.replace('/w_1672,h_941,al_c/', '/w_800,h_450,al_c,q_85,enc_auto/') : '';
    var ss = w12 ? (w8 ? escapeHtml(w8) + ' 800w, ' : '') + escapeHtml(w12) + ' 1200w, ' + escapeHtml(source) + ' 1672w' : '';
    var sz = ss ? '100vw' : '';

    // Re-creating the cover on every hydration render re-decodes the LCP image
    // and feeds this script's own mutation observer. Keep a correct one.
    var wallPhoto = slug() === 'where-was-the-berlin-wall-interactive-map';
    if (wallPhoto && old && old.isConnected && old.querySelector('img')?.getAttribute('src') === source) {
      var existingImage = old.querySelector('img'); if (ss && existingImage.getAttribute('srcset') !== ss) { existingImage.setAttribute('srcset', ss); existingImage.setAttribute('sizes', sz); }
      persistWallPhoto(old, heroNode); return;
    }
    if (old && old.isConnected && heroNode && old.previousElementSibling === heroNode) {
      var currentImage = old.querySelector('img');
      if (currentImage && currentImage.getAttribute('src') === source) {
        if (ss && !currentImage.getAttribute('srcset')) {
          currentImage.setAttribute('srcset', ss);
          currentImage.setAttribute('sizes', sz);
        }
        return;
      }
    }
    if (old) old.remove();

    var alt = meta('og:image:alt') || post && post.alt || '';
    var node = document.createElement('figure');
    node.className = 'bw-c-cover';
    node.setAttribute(MARK, 'cover');
    node.innerHTML = '<img src="' + escapeHtml(source) + '"' + (ss ? ' srcset="' + ss + '" sizes="' + sz + '"' : '') + ' alt="' + escapeHtml(alt) + '" fetchpriority="high">' + (alt ? '<figcaption class="bw-c-cover-caption">' + escapeHtml(alt) + '</figcaption>' : '');
    heroNode.after(node);
    if (wallPhoto) persistWallPhoto(node, heroNode);
    if (!heroNode.closest('.bw-c-stage')) {
      balanceBleed(heroNode);
      balanceBleed(node);
    }
  }

  function lockAdviceTypography(p) {
    var nodes = [p].concat(Array.prototype.slice.call(p.querySelectorAll('span')));
    nodes.forEach(function (node) {
      node.style.setProperty('font-family', 'Fraunces, Merriweather, Georgia, serif', 'important');
      node.style.setProperty('font-size', '22.5px', 'important');
      node.style.setProperty('font-style', 'italic', 'important');
      node.style.setProperty('font-synthesis', 'none', 'important');
      node.style.setProperty('font-weight', '400', 'important');
      node.style.setProperty('line-height', '1.5', 'important');
    });
  }

  function formatAdvice(p) {
    if (!p) return;
    var hasAdvicePrefix = /^My advice:/i.test(text(p.textContent));
    if (!hasAdvicePrefix && !p.classList.contains('bw-c-advice')) return;
    p.classList.add('bw-c-advice');
    lockAdviceTypography(p);
    if (!hasAdvicePrefix || p.querySelector('.bw-c-advice-highlight')) return;
    var walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    var firstText = null;
    while (walker.nextNode()) {
      if (text(walker.currentNode.nodeValue)) { firstText = walker.currentNode; break; }
    }
    if (!firstText) return;
    var withoutPrefix = firstText.nodeValue.replace(/^\s*My advice:\s*/i, '');
    if (withoutPrefix === firstText.nodeValue) return;
    firstText.nodeValue = withoutPrefix.replace(/^(\s*)([a-z])/, function (_match, leading, letter) { return leading + letter.toUpperCase(); });
    var sentenceEnd = firstText.nodeValue.indexOf('.');
    if (sentenceEnd < 0) return;
    var highlight = document.createElement('span');
    highlight.className = 'bw-c-advice-highlight';
    highlight.textContent = firstText.nodeValue.slice(0, sentenceEnd + 1);
    firstText.nodeValue = firstText.nodeValue.slice(sentenceEnd + 1);
    firstText.parentNode.insertBefore(highlight, firstText);
  }

  function observeAdvice(body) {
    if (state.adviceObserver && state.adviceBody !== body) {
      state.adviceObserver.disconnect();
      state.adviceObserver = null;
      state.adviceScheduled = false;
    }
    if (state.adviceObserver) return;
    state.adviceObserver = new MutationObserver(function () {
      if (state.adviceScheduled) return;
      state.adviceScheduled = true;
      requestAnimationFrame(function () {
        state.adviceScheduled = false;
        Array.prototype.forEach.call(body.querySelectorAll('p'), formatAdvice);
      });
    });
    state.adviceObserver.observe(body, { childList: true, characterData: true, subtree: true });
    state.adviceBody = body;
  }

  function markBody(body) {
    body.setAttribute('data-bw-blog-post-body', '1');
    Array.prototype.forEach.call(body.querySelectorAll('[data-breakout="normal"]'), function (block) {
      var blockStyle = getComputedStyle(block);
      if ((parseFloat(blockStyle.paddingLeft || '0') + parseFloat(blockStyle.paddingRight || '0')) >= 40) block.setAttribute('data-bw-redesign-body-gutter', '1');
    });
    Array.prototype.forEach.call(body.querySelectorAll('p'), formatAdvice);
    observeAdvice(body);
    var first = Array.prototype.find.call(body.querySelectorAll('p'), function (p) { return text(p.textContent).length > 35 && !p.closest('iframe,[data-bw-leadform],[data-bw-c-offer-card]'); });
    if (first) {
      first.classList.add('bw-c-dropcap');
      var gutter = first.parentElement;
      while (gutter && gutter !== body) {
        var gutterStyle = getComputedStyle(gutter);
        if ((parseFloat(gutterStyle.paddingLeft || '0') + parseFloat(gutterStyle.paddingRight || '0')) >= 40) {
          gutter.setAttribute('data-bw-redesign-body-gutter', '1');
          break;
        }
        gutter = gutter.parentElement;
      }
    }
    Array.prototype.forEach.call(body.querySelectorAll('ul,ol'), function (list) {
      if (list.closest('[data-bw-leadform],[data-bw-tourcta],[data-bw-blog-booking],[data-bw-date-check-card]')) return;
      list.classList.add('bw-c-body-list');
    });
  }

  // The Quick Summary is never relocated. Lifting its Wix component out of the
  // article and into a band under the cover left an empty ~900px placeholder
  // behind in the body, and the band itself was rejected. The summary keeps its
  // authored position and its classic card, so there is nothing to promote and
  // no cover-width block to build.
  function keepQuickSummaryInBody() {
    var strip = document.querySelector('.bw-c-glance');
    if (strip) strip.remove();
  }

  function retagFaq() {
    Array.prototype.forEach.call(document.querySelectorAll('iframe[src*="/faq/"]'), function (frame) {
      try { var url = new URL(frame.src); if (url.searchParams.get('bwredesign') !== '1') { url.searchParams.set('bwredesign', '1'); frame.src = url.toString(); } } catch (error) {}
    });
  }

  function hideNativeShare() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-hook="post-main-actions-desktop"],[data-hook="post-main-actions-mobile"]'), function (group) {
      group.setAttribute('data-bw-redesign-native-share', '1');
    });
    Array.prototype.forEach.call(document.querySelectorAll('button'), function (button) {
      var label = text(button.textContent) || text(button.getAttribute('aria-label')) || text(button.getAttribute('title'));
      if (!/^Share via (Facebook|X \(Twitter\)|LinkedIn|link)$|^Print Post$/.test(label)) return;
      var group = button.parentElement;
      while (group && group !== document.body) {
        var matching = Array.prototype.filter.call(group.querySelectorAll('button'), function (candidate) {
          var candidateLabel = text(candidate.textContent) || text(candidate.getAttribute('aria-label')) || text(candidate.getAttribute('title'));
          return /^Share via (Facebook|X \(Twitter\)|LinkedIn|link)$|^Print Post$/.test(candidateLabel);
        });
        if (matching.length >= 3 && group.querySelectorAll('button').length <= 6) { group.setAttribute('data-bw-redesign-native-share', '1'); break; }
        group = group.parentElement;
      }
    });
  }

  function fitInlineSurfaces(body) {
    function compactDateCard(node) {
      if (!node || node.classList.contains('bw-c-date-card')) return;
      var form = node.querySelector('.bw-date-check-blog-card__form');
      var scrim = node.querySelector('.bw-date-check-blog-card__scrim');
      var title = scrim && scrim.querySelector('.bw-date-check-blog-card__title');
      var copy = scrim && scrim.querySelector('.bw-date-check-blog-card__copy');
      var eyebrow = scrim && scrim.querySelector('.bw-date-check-blog-card__eyebrow');
      var fields = form && form.querySelector('.bw-date-check-blog-card__fields');
      // The one-click arm of the Date Check card experiment has no fields, so
      // the intro goes to the top of the panel instead of above them.
      if (form && title && copy) {
        var intro = document.createElement('div');
        intro.className = 'bw-c-date-intro';
        intro.appendChild(title);
        var paragraph = document.createElement('p');
        paragraph.textContent = text(copy.textContent);
        intro.appendChild(paragraph);
        form.insertBefore(intro, fields || form.firstChild);
      }
      if (eyebrow && !/^INTERACTIVE\s*·/.test(text(eyebrow.textContent))) eyebrow.textContent = 'INTERACTIVE · ' + text(eyebrow.textContent);
      node.classList.add('bw-c-date-card');
    }
    function apply() {
      Array.prototype.forEach.call(body.querySelectorAll('[data-bw-blog-booking],[data-bw-date-check-card]'), function (node) {
        if (node.matches('[data-bw-date-check-card]')) compactDateCard(node);
        var alreadyFitted = node.style.getPropertyValue('width') === '100%' && node.style.getPropertyValue('max-width') === 'none' && parseFloat(node.style.getPropertyValue('margin-left') || '0') === 0 && parseFloat(node.style.getPropertyValue('margin-right') || '0') === 0;
        if (alreadyFitted) return;
        node.style.setProperty('width', '100%', 'important');
        node.style.setProperty('max-width', 'none', 'important');
        node.style.setProperty('margin-left', '0', 'important');
        node.style.setProperty('margin-right', '0', 'important');
      });
    }
    apply();
    if (state.surfaceObserver && state.surfaceBody !== body) {
      state.surfaceObserver.disconnect();
      state.surfaceObserver = null;
    }
    if (!state.surfaceObserver) {
      state.surfaceObserver = new MutationObserver(function () { requestAnimationFrame(apply); });
      state.surfaceObserver.observe(body, { attributes: true, attributeFilter: ['style'], childList: true, subtree: true });
      state.surfaceBody = body;
    }
  }

  function shortTocTitle(value) {
    var title = text(value);
    var map = [
      [/^The 18:00 wall/i, 'The 18:00 wall'],
      [/^Four places that stay open properly late/i, 'Open properly late'],
      [/^Watch the cascade for the night you are actually here/i, 'Check your dates'],
      [/^Thursday is Berlin's late museum night/i, 'Thursday nights'],
      [/^The free half is the better half/i, 'The free half'],
      [/^One walk that works, and it is twenty minutes/i, 'The 20-minute walk'],
      [/^How much evening you get depends enormously on the month/i, 'Month by month'],
      [/^Eating, and getting back/i, 'Eating, getting back']
    ];
    for (var i = 0; i < map.length; i += 1) if (map[i][0].test(title)) return map[i][1];
    return title;
  }

  function unlockEndHeights(node) {
    if (state.endHeightObserver) state.endHeightObserver.disconnect();
    function clear() {
      if (!node || !node.isConnected) return;
      [node, node.querySelector('.bw-c-bottom'), node.querySelector('.bw-c-faq-slot')].forEach(function (target) {
        if (!target) return;
        target.style.removeProperty('height');
        target.style.removeProperty('min-height');
        target.style.removeProperty('max-height');
      });
    }
    clear();
    state.endHeightObserver = new MutationObserver(function () { requestAnimationFrame(clear); });
    state.endHeightObserver.observe(node, { attributes: true, attributeFilter: ['style'], subtree: true });
  }

  function railGifts() {
    var gifts = RAIL_GIFTS.map(function (item) {
      var imageUrl = 'https://static.wixstatic.com/media/' + item.image + '/v1/fill/w_144,h_144,al_c,q_82/' + item.image;
      return '<span class="bw-c-rail-gift-item"><img src="' + escapeHtml(imageUrl) + '" alt="" width="144" height="144" loading="lazy" decoding="async">' + escapeHtml(item.label) + '</span>';
    }).join('');
    return '<a class="bw-c-rail-gifts" href="/gifts"><strong>Berlin Gifts</strong>' +
      '<span class="bw-c-rail-gift-grid">' + gifts + '</span>' +
      '<span class="bw-c-rail-gifts-cta">Shop gifts <span aria-hidden="true">↗</span></span></a>';
  }

  function toc(items, body, post, tool) {
    var page = pageFor(body); if (!page) return;
    var links = items.map(function (item) { return '<a href="#' + item.id + '"><span class="bw-c-rail-number">' + item.number + '</span><span class="bw-c-rail-text">' + escapeHtml(shortTocTitle(item.title)) + '</span></a>'; }).join('');
    var signature = links + '||' + (tool && tool.slug || '');
    var currentRail = page.querySelector(':scope > .bw-c-rail');
    var currentMobile = document.querySelector('.bw-c-mobile-toc');
    // Renders run on every Wix mutation for the first 31s. Tearing the rail and
    // the mobile TOC down each time is churn that re-triggers this script's own
    // observer, so rebuild only when the links or the tool changed.
    if (currentRail && currentMobile
      && currentRail.getAttribute('data-bw-toc-signature') === signature
      && currentMobile.nextElementSibling === body
      && page.firstElementChild === currentRail) {
      if (state.updateToc) state.updateToc();
      return;
    }
    document.querySelectorAll('.bw-c-mobile-toc,.bw-c-rail').forEach(function (node) { node.remove(); });
    var mobile = document.createElement('nav'); mobile.className = 'bw-c-mobile-toc'; mobile.setAttribute(MARK, 'toc'); mobile.innerHTML = '<div class="bw-c-mobile-toc-scroll">' + links + '</div>'; body.before(mobile);
    var rail = document.createElement('aside'); rail.className = 'bw-c-rail'; rail.setAttribute(MARK, 'rail'); rail.setAttribute('data-bw-toc-signature', signature);
    rail.innerHTML = '<span class="bw-c-rail-progress" aria-hidden="true"><i></i></span><p class="bw-c-rail-title">ON THIS PAGE</p><nav class="bw-c-rail-list">' + links + '</nav>' + railGifts() +
      '<div class="bw-c-rail-tour"><span class="bw-c-rail-label">EXPLORE BERLIN</span><strong>Walk at your pace or with me.</strong><a class="bw-c-rail-choice bw-c-rail-choice-audio" href="' + AUDIO_TOURS_URL + '"><span>AUDIO TOURS<small>Listen as you walk</small></span><span aria-hidden="true">↗</span></a><a class="bw-c-rail-choice bw-c-rail-choice-walk" href="' + BOOKING_URL + '"><span>BERLIN THEN AND NOW<small>With me · about 2.5 hours · €15</small></span><span aria-hidden="true">↗</span></a></div>' + (tool ? '<a class="bw-c-rail-tool" href="/tools/' + escapeHtml(tool.slug) + '"><span class="bw-c-rail-label">ARTICLE TOOL</span><strong>' + escapeHtml(tool.title) + '</strong><small>Open the tool →</small></a>' : '') + '<a class="bw-c-rail-all" href="/blog">← ALL GUIDES</a>';
    page.insertBefore(rail, page.firstChild);
    function followSection(event) {
      var link = event.target.closest('a[href^="#"]'); if (!link) return;
      var target = document.getElementById(link.getAttribute('href').slice(1)); if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    rail.addEventListener('click', followSection);
    mobile.addEventListener('click', followSection);
    function position() {
      var active = items[0];
      items.forEach(function (item) { if (item.node.getBoundingClientRect().top < 155) active = item; });
      rail.querySelectorAll('.bw-c-rail-list a').forEach(function (a) { a.setAttribute('data-active', a.getAttribute('href') === '#' + active.id ? '1' : '0'); });
      var bodyRect = body.getBoundingClientRect();
      var distance = Math.max(1, bodyRect.height - innerHeight * .55);
      var progress = Math.max(0, Math.min(1, (155 - bodyRect.top) / distance));
      var fill = rail.querySelector('.bw-c-rail-progress i');
      if (fill) fill.style.height = (progress * 100).toFixed(1) + '%';
    }
    state.updateToc = position;
    if (!state.tocListener) { state.tocListener = true; addEventListener('scroll', function () { if (state.updateToc) state.updateToc(); }, { passive: true }); addEventListener('resize', function () { if (state.updateToc) state.updateToc(); }, { passive: true }); }
    position();
  }

  var RELATED_STOP_WORDS = {
    about: true, after: true, almost: true, berlin: true, best: true, centre: true, central: true, city: true, day: true, dead: true,
    every: true, for: true, from: true, guide: true, here: true, hour: true, how: true, is: true, it: true, its: true, one: true,
    part: true, plan: true, that: true, the: true, their: true, this: true, to: true, tourist: true, trip: true, use: true, visitors: true,
    what: true, when: true, with: true, you: true, your: true
  };
  var RELATED_INTENT_WORDS = {
    dinner: true, evening: true, floodlit: true, food: true, late: true, light: true, museum: true, night: true, open: true, transport: true, walk: true
  };
  var SEASONAL_RELATED_WORDS = { advent: true, christmas: true, winter: true };

  function normalRelatedToken(value) {
    var token = String(value || '').toLowerCase();
    if (token.length > 5 && /ies$/.test(token)) return token.slice(0, -3) + 'y';
    if (token.length > 4 && /s$/.test(token)) return token.slice(0, -1);
    return token;
  }

  function relatedTokens(item) {
    var raw = [item && item.title, item && item.excerpt, item && item.topicLabel, item && item.topic].join(' ').toLowerCase().match(/[a-z0-9]+/g) || [];
    var seen = {};
    return raw.map(normalRelatedToken).filter(function (token) {
      if (token.length < 4 || RELATED_STOP_WORDS[token] || seen[token]) return false;
      seen[token] = true;
      return true;
    });
  }

  function related(post) {
    var sourceTokens = relatedTokens(post).filter(function (token) { return RELATED_INTENT_WORDS[token]; });
    var sourceSeasonal = sourceTokens.some(function (token) { return SEASONAL_RELATED_WORDS[token]; });
    return (state.archive && state.archive.allPosts || []).map(function (candidate) {
      if (!candidate || candidate.slug === post.slug) return null;
      var candidateTokens = relatedTokens(candidate);
      var categoryMatch = candidate.categorySlug && candidate.categorySlug === post.categorySlug;
      var topicMatch = candidate.topic && candidate.topic === post.topic;
      var overlap = candidateTokens.filter(function (token) { return sourceTokens.indexOf(token) > -1; });
      var candidateSeasonal = candidateTokens.some(function (token) { return SEASONAL_RELATED_WORDS[token]; });
      if ((!categoryMatch && !topicMatch && !overlap.length) || (!sourceSeasonal && candidateSeasonal)) return null;
      return {
        candidate: candidate,
        score: (categoryMatch ? 18 : 0) + (topicMatch ? 42 : 0) + overlap.length * 17,
        published: Date.parse(candidate.publishedDate || '') || 0
      };
    }).filter(Boolean).sort(function (a, b) {
      return b.score - a.score || b.published - a.published;
    }).slice(0, 3).map(function (entry) { return entry.candidate; });
  }
  async function copyArticleLink(button, container) {
    var url = location.href.split('#')[0];
    button.disabled = true;
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(url);
      button.textContent = 'Copied';
      button.removeAttribute('aria-label');
      setTimeout(function () { button.textContent = 'Copy link'; }, 1200);
    } catch (_) {
      var field = container.querySelector('[data-bw-c-link-field]');
      if (!field) {
        field = document.createElement('input');
        field.type = 'text'; field.readOnly = true;
        field.setAttribute('data-bw-c-link-field', '1');
        field.setAttribute('aria-label', 'Page link, select and copy');
        field.style.cssText = 'box-sizing:border-box;flex-basis:100%;width:100%;min-width:0;max-width:100%;padding:10px;border:1px solid #DDE4D6;border-radius:8px;color:#123D18;background:#fff;font:12px/1.5 sans-serif;';
        container.appendChild(field);
      }
      field.value = url; field.focus(); field.select();
      button.textContent = 'Select link';
      button.setAttribute('aria-label', 'Select and copy the page link');
    } finally {
      button.disabled = false;
    }
  }

  // Slug and title words win over the category, because they name the reader's real intent: a club post filed under
  // Tourist Tips wants the club plan, a Wall post in any category wants the Wall walk. Christmas words count until 24 Dec.
  // 12 Dec 2026 (Yusuf: "Evet, çıkar", after the 27 Nov - 10 Dec read): the store offers (street-1928, sprueche, posters) and the club
  // plan left the blog; those posts show no offer (the First-Day plan stood there until 26 Dec). Wall posts keep the Wall walk, Christmas
  // offers run out on their own dates, the baby post keeps its band. The unused entries stay in OFFERS for a quick way back.
  function offerIdFor(post, slugValue) {
    // Slug and title only: the topic label of every food post says "Food & Nightlife", which is not a club post.
    var words = [slugValue === undefined ? slug() : slugValue, post && post.title].join(' ').toLowerCase();
    if ((slugValue === undefined ? slug() : slugValue) === 'berlin-with-a-baby') return 'baby-tees';
    var category = post && post.categorySlug || '', topic = post && post.topic || '';
    if (/berlin[- ]wall|\bthe[- ]wall\b|\bwall[- ](?:trace|remains|trail|memorial|map|museum|in[- ]mitte)|mauerweg|\bmauer\b|death[- ]strip|checkpoint|east[- ]side[- ]gallery|east[- ]vs\.?[- ]west|divided/.test(words)) return 'wall-audio';
    if (!/football|hertha|stadium|matchday|bundesliga|basketball|sports[- ]club/.test(words) && /\bclubs?\b|clubbing|clubkultur|berghain|kitkat|techno|\brave\b|tresor|sisyphos|nightlife|dress[- ]codes?|bouncer/.test(words)) return 'bouncer';
    if (Date.now() <= CHRISTMAS_OFFER_UNTIL && /christmas|\badvent\b|xmas|weihnacht|gl(?:ü|ue)hwein|\bgifts?\b|souvenirs?/.test(words)) return 'gifts';
    if (category === 'living-in-berlin' || category === 'german-language') return NONE;
    if (category === 'tourist-tips' && topic === 'food-nightlife') return NONE;
    if (category === 'tourist-tips' && /^(?:first-day|practical|when-to-visit|free-budget)$/.test(topic)) return NONE;
    return Date.now() < TOUR_OFFER_BACK_FROM ? NONE : 'tour';
  }

  // What this reader sees: offerIdFor for the world, and for a reader in Germany the store card of the post, or the letter form.
  // Christmas posts, club posts, the baby post and the tour (from 1 March 2027) stay the same for everyone.
  function offerFor(post) {
    var id = offerIdFor(post);
    if ((id !== NONE && id !== 'wall-audio' && id !== 'gifts') || !inGermany()) return id;
    if (!state.dataSettled) return 'pending';
    if (!state.local || !state.local.posts || !state.local.cards) return id === NONE ? LETTER : id;
    var key = Object.prototype.hasOwnProperty.call(state.local.posts, slug()) ? state.local.posts[slug()] : '', localId = 'de-' + key, card = state.local.cards[key];
    if (!key || (!card && !OFFERS[key])) return LETTER;
    if (!OFFERS[localId]) OFFERS[localId] = card ? { kicker: card.kicker, title: card.title, text: card.text, cta: card.cta, href: card.href, alt: card.alt, fit: true, image: 'https://static.wixstatic.com/media/' + card.media + '/v1/fit/w_640,h_800,q_82/' + card.media.replace(/~mv2\.(\w+)$/, '.$1') } : OFFERS[key];
    return localId;
  }
  function noCard(id) { return id === NONE || id === LETTER || id === 'pending'; }
  // js/early-gift-strip.js writes on <html data-bw-early-strip-for="<path>|<gift>"> what stands at the top of this post for this reader.
  // null = no answer yet; after six seconds without one the card is drawn as if there were no row.
  function stripGift() {
    var value = document.documentElement.getAttribute('data-bw-early-strip-for') || '', cut = value.lastIndexOf('|');
    if (cut > 0 && value.slice(0, cut) === location.pathname) return value.slice(cut + 1);
    return Date.now() - (state.bootedAt || 0) < 6000 ? null : '';
  }
  // No card for what the row at the top already offers: the Bouncer game, or the 1928 street with its address field.
  function withoutRepeat(id) {
    var same = id === 'bouncer' ? 'bouncer' : id === 'de-street-1928' ? 'street' : '';
    if (!same) return id;
    var gift = stripGift();
    return gift === null ? 'pending' : gift === same ? NONE : id;
  }
  // js/lead-form-direct-inject.js places the letter form and waits for this: in the card's place on a post without a card, else at 80 %.
  function announceLocalOffer(id) {
    if (!inGermany() || id === 'pending') return; // since 26 Dec 2026 nothing in Germany waits for this; kept for the letter form's way back
    var value = location.pathname + '|' + (id === LETTER ? 'letter' : 'card');
    if (document.documentElement.getAttribute('data-bw-local-offer') === value) return;
    document.documentElement.setAttribute('data-bw-local-offer', value);
    try { window.dispatchEvent(new CustomEvent('bwLocalOffer')); } catch (error) {}
  }
  function watchLetter(id) {
    var form = inGermany() && document.querySelector('[data-bw-resident-letter]');
    if (!form) return;
    state.letterSlot = id === LETTER ? 'mid' : 'end';
    watchOffer(form, LETTER, state.letterSlot);
  }

  // First-Day plan only (offer.from): the link carries ?from=blog-mid or ?from=blog-end. The Wix page passes its own URL to the app
  // frame as parent_page, the app forwards it as landing_page, and the identifier-free page counter reads the tag (step-from-blog-mid|end).
  function offerHref(offer, slotName) { return offer.from ? offer.href + (offer.href.indexOf('?') < 0 ? '?' : '&') + 'from=blog-' + slotName : offer.href; }
  function offerAttrs(id, slotName) { return ' data-bw-offer-link="1" data-bw-offer="' + id + '" data-bw-slot="' + slotName + '"'; }

  function tourBandHtml() {
    var bandSub = 'ABOUT 2.5 HOURS · 11 STOPS, 16 PLACES · MAX 10 · €15' + '.<br> STARTS AT THE WORLD CLOCK · ENDS AT HACKESCHER MARKT';
    return '<div class="bw-c-tourband" data-bw-offer="tour"><div class="bw-c-tourband-inner"><figure class="bw-c-tourband-photo"><img src="' + TOUR_BAND_IMAGE + '" alt="Yusuf guiding in front of Berlin’s Rotes Rathaus" loading="lazy" decoding="async"></figure><div class="bw-c-tourband-copy"><p class="bw-c-end-kicker">BERLIN THEN AND NOW · AN ARCHIVE PHOTO AT EVERY STOP</p><h2>Walk the Berlin that disappeared, with me.</h2><p class="bw-c-tourband-sub">' + bandSub + '</p><div class="bw-c-tourband-div"></div><a class="bw-c-book" href="' + BOOKING_URL + '"' + offerAttrs('tour', 'end') + '>See dates and book</a></div></div></div>';
  }

  function bandHtml(id) {
    var offer = OFFERS[id];
    if (!END_BAND || noCard(id)) return '<div class="bw-c-noband" data-bw-offer="' + id + '" hidden></div>';
    if (!offer) return tourBandHtml();
    var credit = offer.credit ? '<figcaption class="bw-c-offer-credit"><a href="' + escapeHtml(offer.credit.href) + '" target="_blank" rel="noopener">' + escapeHtml(offer.credit.text) + '</a></figcaption>' : '';
    return '<div class="bw-c-tourband bw-c-offerband" data-bw-offer="' + id + '"><div class="bw-c-tourband-inner"><figure class="bw-c-tourband-photo' + (offer.fit ? ' bw-c-offer-fit' : '') + '"><img src="' + escapeHtml(offer.image) + '" alt="' + escapeHtml(offer.alt) + '" loading="lazy" decoding="async">' + credit + '</figure><div class="bw-c-tourband-copy"><p class="bw-c-end-kicker">' + escapeHtml(offer.kicker) + '</p><h2>' + escapeHtml(offer.title) + '</h2><p class="bw-c-offer-desc">' + escapeHtml(offer.text) + '</p><div class="bw-c-tourband-div"></div><a class="bw-c-book" href="' + escapeHtml(offerHref(offer, 'end')) + '"' + offerAttrs(id, 'end') + '>' + escapeHtml(offer.cta) + '</a></div></div></div>';
  }

  // The archive arrives after the first paint, so a band drawn from the slug alone is swapped in place once the category is
  // known. Only the band changes: rebuilding the whole end module would reload the FAQ iframe.
  function syncBand(node, id) {
    var band = node && node.querySelector('.bw-c-tourband,.bw-c-noband');
    if (!band) return;
    if (band.getAttribute('data-bw-offer') !== id) {
      var holder = document.createElement('div'); holder.innerHTML = bandHtml(id);
      band.replaceWith(holder.firstChild); band = node.querySelector('.bw-c-tourband,.bw-c-noband');
    }
    if (END_BAND && !noCard(id)) watchOffer(band, id, 'end');
  }

  function midCardHtml(id) {
    var offer = OFFERS[id];
    return '<a class="bw-c-offer-card-link" href="' + escapeHtml(offerHref(offer, 'mid')) + '"' + offerAttrs(id, 'mid') + '><span class="bw-c-offer-card-media' + (offer.fit ? ' bw-c-offer-fit' : '') + '"><img src="' + escapeHtml(offer.image) + '" alt="' + escapeHtml(offer.alt) + '" loading="lazy" decoding="async"></span><span class="bw-c-offer-card-copy"><span class="bw-c-offer-card-kicker">' + escapeHtml(offer.kicker) + '</span><strong class="bw-c-offer-card-title">' + escapeHtml(offer.title) + '</strong><span class="bw-c-offer-card-text">' + escapeHtml(offer.text) + '</span><span class="bw-c-offer-card-cta">' + escapeHtml(offer.cta) + ' <span aria-hidden="true">→</span></span></span></a>' +
      (offer.credit ? '<span class="bw-c-offer-card-credit"><a href="' + escapeHtml(offer.credit.href) + '" target="_blank" rel="noopener">' + escapeHtml(offer.credit.text) + '</a></span>' : '');
  }

  // One card inside the article: it takes the place of the tour booking card (hidden, not removed), or, on a post without
  // one, sits before the heading about a third of the way down. Tour posts keep the booking card as it is.
  function midOffer(body, items, id) {
    var card = document.querySelector('[data-bw-c-offer-card]');
    var bookings = body.querySelectorAll('[data-bw-blog-booking]');
    var xmasId = /^xmas-products-/.test(id);
    if (noCardPost()) { if (card) card.remove(); return; }
    if (noCard(id)) {
      if (card) card.remove();
      Array.prototype.forEach.call(bookings, function (node) { if (node.getAttribute('data-bw-c-offer-replaced') !== '1') node.setAttribute('data-bw-c-offer-replaced', '1'); });
      return;
    }
    if (!OFFERS[id] && !xmasId) {
      if (card) card.remove();
      Array.prototype.forEach.call(document.querySelectorAll('[data-bw-c-offer-replaced]'), function (node) { node.removeAttribute('data-bw-c-offer-replaced'); });
      if (bookings[0]) watchOffer(bookings[0], 'tour', 'mid');
      return;
    }
    Array.prototype.forEach.call(bookings, function (node) { if (node.getAttribute('data-bw-c-offer-replaced') !== '1') node.setAttribute('data-bw-c-offer-replaced', '1'); });
    var anchor = bookings[0] || null;
    if (!anchor) {
      var heading = items.length >= 2 ? items[Math.max(1, Math.floor(items.length * 0.3))] : null;
      anchor = heading && heading.node;
    }
    if (!anchor || !anchor.parentNode) { if (card) card.remove(); return; }
    if (!card || card.getAttribute('data-bw-offer') !== id) {
      if (card) card.remove();
      card = document.createElement('aside'); card.className = xmasId ? 'bw-c-xmas-card' : 'bw-c-offer-card';
      card.setAttribute('data-bw-c-offer-card', '1'); card.setAttribute('data-bw-offer', id); card.setAttribute('aria-label', xmasId ? 'Christmas gifts from Walk of Berlin' : OFFERS[id].kicker);
      card.innerHTML = xmasId ? xmasCardHtml(id, state.xmasShip) : midCardHtml(id);
    }
    if (anchor.previousElementSibling !== card) anchor.parentNode.insertBefore(card, anchor);
    watchOffer(card, id, 'mid');
  }

  function counterAllowed() {
    try {
      if (location.hostname !== 'www.walkofberlin.com' || window.top !== window.self) return false;
      if (navigator.webdriver === true || navigator.globalPrivacyControl === true) return false;
      if (new URLSearchParams(location.search).get('bwqa') === '1') return false;
    } catch (error) { return false; }
    try { if (localStorage.getItem('bwTrafficCountOptOut') === '1') return false; } catch (error) { /* storage blocked: still count */ }
    return true;
  }

  function countOffer(id, slotName, action) {
    if (!id || !slotName) return;
    // Until 26 Dec 2026 posts with the early gift row stayed out of these counts. The row now stands on most posts, so every card counts;
    // the 19 Jan 2027 read of the store cards starts on 27 Dec 2026.
    state.offerSent = state.offerSent || {};
    var key = id + '|' + slotName + '|' + action;
    if (state.offerSent[key]) return;
    state.offerSent[key] = true;
    try {
      var measurement = window.BWDateCheckMeasurement;
      if (measurement && measurement.analyticsAllowed && measurement.analyticsAllowed() && typeof window.gtag === 'function') window.gtag('event', 'bw_blog_offer_' + action, { offer_id: id, offer_slot: slotName, post_slug: slug().slice(0, 90) });
    } catch (error) {}
    if (!counterAllowed()) return;
    try {
      fetch(COUNTER_URL, { method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store', keepalive: true, referrerPolicy: 'no-referrer', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ v: 1, p: '/blog-offer/' + id + '/step-' + slotName + '-' + action }) }).catch(function () {});
    } catch (error) {}
  }

  // Seen = at least half of the box on screen. A box drawn before the archive arrived only counts once the offer is final.
  function watchOffer(node, id, slotName) {
    if (!node || node.__bwOfferWatch === id + '|' + slotName || !('IntersectionObserver' in window)) return;
    node.__bwOfferWatch = id + '|' + slotName;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.5) return;
        function settle() {
          if (!node.isConnected || node.__bwOfferWatch !== id + '|' + slotName) { observer.disconnect(); return; }
          if (!state.dataSettled) { setTimeout(settle, 400); return; }
          var rect = node.getBoundingClientRect(), shown = Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0);
          if (rect.height && shown / Math.min(rect.height, innerHeight) >= 0.5 && getComputedStyle(node).display !== 'none') { countOffer(id, slotName, 'seen'); observer.disconnect(); }
        }
        settle();
      });
    }, { threshold: [0.5] });
    observer.observe(node);
  }

  function listenOfferClicks() {
    if (state.offerClicks) return;
    state.offerClicks = true;
    // The letter form tells when a reader sent it (no address in the event); counted like a click on a card.
    window.addEventListener('bwLetterSent', function () { if (inGermany() && state.letterSlot) countOffer(LETTER, state.letterSlot, 'click'); });
    document.addEventListener('click', function (event) {
      var link = event.target && event.target.closest && event.target.closest('a[href]');
      if (!link) return;
      if (link.hasAttribute('data-bw-offer-link')) { countOffer(link.getAttribute('data-bw-offer'), link.getAttribute('data-bw-slot'), 'click'); return; }
      if (link.closest('[data-bw-blog-booking]') && !link.closest('[data-bw-c-offer-replaced]') && /berlin-then-and-now/.test(link.getAttribute('href') || '')) countOffer('tour', 'mid', 'click');
    }, true);
  }

  function endModule(body, post) {
    var old = document.querySelector('[data-bw-redesign-end]');
    var faqFrame = Array.prototype.find.call(document.querySelectorAll('iframe[src*="/faq/"]'), function (candidate) { return candidate.isConnected; });
    var faqHost = faqFrame && (faqFrame.closest('[data-hook="html-component"]') || faqFrame.parentElement);
    var anchor = body.closest('.bw-c-page') || body;
    var currentSlot = old && old.querySelector('.bw-c-faq-slot');
    // The mobile document mounts an iframe only when it nears the viewport, so
    // a FAQ that has not loaded yet has no frame to find. Keep the host the slot
    // already owns, and otherwise find the empty host by its embed id.
    if (!faqHost && currentSlot) faqHost = currentSlot.querySelector('[data-hook="html-component"]');
    if (!faqHost) {
      var faqEmbed = Array.prototype.find.call(body.querySelectorAll('[id^="viewer-"]'), function (candidate) {
        return /^viewer-(?:embed[_-]|emb_)?faq/i.test(candidate.id) && candidate.querySelector('[data-hook="html-component"]');
      });
      faqHost = faqEmbed && faqEmbed.querySelector('[data-hook="html-component"]');
    }
    var faqWrap = faqHost && faqHost.closest('[id^="viewer-"]');
    // Moving an iframe in the DOM reloads it. This module used to be torn down
    // and rebuilt on every hydration render, which reloaded the FAQ iframe
    // roughly a hundred times in the first 31s and left its height swinging
    // between the empty shell and the loaded content the whole time. A module
    // that is already in the right place and already owns the FAQ host is done.
    if (old && old.isConnected && anchor.nextElementSibling === old && (!faqHost || faqHost.parentElement === currentSlot)) {
      syncBand(old, offerFor(post));
      unlockEndHeights(old);
      return;
    }
    var faqFragment = document.createDocumentFragment();
    if (faqHost) faqFragment.appendChild(faqHost);
    // The empty embed left behind keeps its reserved height otherwise.
    if (faqWrap) faqWrap.style.setProperty('display', 'none', 'important');
    Array.prototype.forEach.call(body.querySelectorAll('[id^="viewer-faq_"]'), function (placeholder) {
      if (!placeholder.querySelector('iframe[src*="/faq/"]')) placeholder.remove();
    });
    if (old) old.remove();
    var node = document.createElement('section'); node.className = 'bw-c-end'; node.setAttribute('data-bw-redesign-end', '1');
    var cards = post ? related(post).map(function (item) { return '<a href="' + escapeHtml(item.path || '/post/' + item.slug) + '">' + (item.thumb || item.image ? '<img src="' + escapeHtml(item.thumb || item.image) + '" alt="' + escapeHtml(item.alt || '') + '">' : '') + '<div class="bw-c-related-copy"><span class="bw-c-related-kicker">' + escapeHtml(item.category || 'Guide') + '</span><strong>' + escapeHtml(item.title) + '</strong></div></a>'; }).join('') : '';
    var shareUrl = encodeURIComponent(location.href.split('#')[0]), title = encodeURIComponent(document.title);
    var offerId = offerFor(post);
    node.innerHTML = bandHtml(offerId) + '<div class="bw-c-bottom">' + (cards ? '<p class="bw-c-section-label">RELATED GUIDES</p><div class="bw-c-related">' + cards + '</div>' : '') + (faqHost ? '<p class="bw-c-section-label">QUESTIONS PEOPLE ACTUALLY ASK</p><div class="bw-c-faq-slot"></div>' : '') + '<div class="bw-c-share"><span class="bw-c-share-label">SHARE THIS GUIDE</span><a target="_blank" rel="noopener" href="https://wa.me/?text=' + shareUrl + '">WhatsApp</a><a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + shareUrl + '">Facebook</a><a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?url=' + shareUrl + '&text=' + title + '">X</a><button type="button" data-bw-c-copy>Copy link</button></div></div>';
    node.addEventListener('click', function (event) { if (!event.target.matches('[data-bw-c-copy]')) return; copyArticleLink(event.target, event.target.closest('.bw-c-share')); }); var pageNode = body.closest('.bw-c-page'); (pageNode || body).after(node); fitStage(node);
    var faqSlot = node.querySelector('.bw-c-faq-slot');
    if (faqSlot && faqHost) faqSlot.appendChild(faqFragment);
    watchOffer(node.querySelector('.bw-c-tourband'), offerId, 'end');
    unlockEndHeights(node);
  }

  // The country guess is made once a page view; the counter path carries only its bucket (de, us-uk, eu, other).
  function xmasMidId(post) {
    if (noCardPost()) {
      document.documentElement.setAttribute('data-bw-no-cards', '1');
      Array.prototype.forEach.call(document.querySelectorAll('[data-bw-date-check-card],[data-bw-blog-booking]'), function (node) { if (node.style.getPropertyValue('display') !== 'none') node.style.setProperty('display', 'none', 'important'); });
      return offerFor(post);
    }
    document.documentElement.removeAttribute('data-bw-no-cards');
    if (!xmasPost()) { document.documentElement.removeAttribute('data-bw-xmas-post'); return offerFor(post); }
    document.documentElement.setAttribute('data-bw-xmas-post', '1');
    if (!state.xmasShip) {
      var zone = ''; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (error) {}
      state.xmasShip = xmasShipping(readerCountry(zone, navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]));
    }
    // The Date Check card styles itself with !important rules of the same weight, so it is hidden on the node as well.
    Array.prototype.forEach.call(document.querySelectorAll('[data-bw-date-check-card],[data-bw-leadform],[data-bw-tourcta]'), function (node) {
      if (node.style.getPropertyValue('display') !== 'none') node.style.setProperty('display', 'none', 'important');
    });
    if (Date.now() > XMAS_PRODUCTS_UNTIL) return offerFor(post);
    return 'xmas-products-' + state.xmasShip.bucket;
  }

  function paint() {
    document.documentElement.setAttribute('data-bw-redesign', '1'); injectStyle(); var body = findBody(), title = findTitle(); if (!body || !title) return;
    markBody(body); var post = postMeta(), heroNode = hero(title, post, body); cover(heroNode, post); var items = headings(body); toc(items, body, post, toolFor(post)); fitInlineSurfaces(body); var midId = withoutRepeat(xmasMidId(post)); midOffer(body, items, midId); announceLocalOffer(midId); watchLetter(midId); listenOfferClicks(); keepQuickSummaryInBody(); retagFaq(); hideNativeShare(); endModule(body, post);
    // Change the commercial band only, preserving the FAQ iframe and related guides.
    if (window.BWGiftWeek202611) window.BWGiftWeek202611.scan();
  }
  // Every write below is a mutation, and the hydration observer watches the whole
  // document. Without this pause the script answers its own edits and re-runs
  // roughly every 120ms until the 31s window closes.
  function render() {
    if (!enabled() || !postPage() || state.rendering) return;
    state.rendering = true;
    var watching = !!state.observer;
    if (watching) state.observer.disconnect();
    try { paint(); } finally {
      state.rendering = false;
      if (watching) {
        // Reconnect before yielding: Wix can insert the replacement article
        // before the next animation frame. Our own writes happened detached.
        state.observer.takeRecords();
        if (state.observer && (Date.now() < state.until || (slug() === 'where-was-the-berlin-wall-interactive-map' && state.wallPhoto))) state.observer.observe(document.documentElement, { childList: true, subtree: true });
      }
    }
  }
  function schedule(delay) { clearTimeout(state.timer); state.timer = setTimeout(render, delay || 0); }
  function boot() {
    if (!enabled() || !postPage()) return;
    // The first complete native header must be enhanced in this task, not a
    // later timer after it has already painted. Hydration remains observed.
    state.until = Date.now() + 31000; state.bootedAt = Date.now(); if (!state.stripListener) { state.stripListener = true; addEventListener('bwEarlyStrip', function () { schedule(0); }); } loadData(); render(); [160, 650, 1600, 4000, 9000, 16000, 30000].forEach(function (delay) { setTimeout(render, delay); });
    if (state.observer) state.observer.disconnect();
    // A hydration pass that removes the hero must be repaired in the same
    // mutation microtask, before the browser paints. The trailing debounce
    // alone is not enough: every mutation in the burst resets the 120ms timer,
    // which held the old layout on screen for 571ms in live measurement.
    state.observer = new MutationObserver(function () {
      if (state.wallPhoto && slug() !== 'where-was-the-berlin-wall-interactive-map') releaseWallPhoto();
      if (slug() === 'where-was-the-berlin-wall-interactive-map' && state.wallPhoto && (!document.querySelector('.bw-c-hero') || !state.wallPhotoSlot || !state.wallPhotoSlot.isConnected || !state.wallPhoto.isConnected)) {
        render(); return;
      }
      if (Date.now() >= state.until) return;
      if (!state.rendering && !document.querySelector('.bw-c-hero')) render();
      schedule(120);
    });
    state.observer.observe(document.documentElement, { childList: true, subtree: true });
  }
  window.BWBlogOffers = { idFor: offerIdFor, forReader: offerFor, withoutRepeat: withoutRepeat, bandHtml: bandHtml, setLocal: function (data) { state.local = data; state.dataSettled = true; }, inGermany: inGermany, offers: OFFERS, xmasPost: xmasPost, xmasProducts: function () { return Date.now() <= XMAS_PRODUCTS_UNTIL; }, readerCountry: readerCountry, xmasShipping: xmasShipping };
  boot();
})();
