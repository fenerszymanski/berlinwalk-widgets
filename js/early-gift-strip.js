// early-gift-strip.js (25 Dec 2026). One slim row after the opening paragraph(s) of English posts, before the first H2,
// offering that post's own free gift. Loaded by Wix embed 8a6b34d4 next to the inline lead loader; it touches no other surface.
// Which posts and which gift: js/early-gift-strip.json on GitHub Pages. "on" must be exactly true; off, missing or broken
// means nothing is added. Each gift keeps its own endpoint, asset, consent sentence and consent version; only the
// placement "post_early_strip" is new. Counters are cookie-free path counts: /blog-strip/<gift>/step-<seen|open|sent|close>.
//
// 26 Dec 2026 (Yusuf: "Tamam tüm önerilerini hayata geçir", "Daha satış odaklı ilerleyelim"):
// - "street", an address field. A reader in Germany sees it on every English post (config.street), except posts about victims, crime,
//   death, illness or hardship (SENSITIVE below plus config.street.skip) and the club posts, which keep the Bouncer game. It takes the
//   place of the letter forms (248 seen, 0 sent). The reader types a street and lands on the 1928 page with that street already on the
//   print. The address travels in sessionStorage under the key that page already reads (used once, ten minutes), never in a URL and
//   never to a counter. Any post can also name "street" for every reader; German posts only through config.postsDe.
// - "gifts", a plain link to my gifts, only for readers I can post a parcel to; everyone else sees the Arrival Card there.
// - config.texts: a line of its own for one post. config.street.price: the "from" price in the small line; missing = no price.
(function () {
  'use strict';
  if (window.__bwEarlyGiftStrip) return;
  window.__bwEarlyGiftStrip = true;

  var SWITCH_URL = 'https://fenerszymanski.github.io/berlinwalk-widgets/js/early-gift-strip.json';
  var API = 'https://app.berlinwalk.com/api/download-lead';
  var COUNTER_URL = 'https://app.berlinwalk.com/api/traffic-count';
  var PLACEMENT = 'post_early_strip';
  var ID = 'bw-early-strip';
  var STRIP_ATTR = 'data-bw-early-strip';
  var SENT_ATTR = 'data-bw-early-sent';
  var BOUNCER_PATH = '/games/berghain-bouncer';
  var BOUNCER_FLAG = 'bwEarlyStripBouncer';
  var GIFTS_PATH = '/gifts';
  var STREET_KEY = 'bwYsStreet'; // read once by storefront/20261022-c4/street-configurator.js: {"q": address, "at": Date.now()}
  var STREET_PATH = '/product-page/your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm';
  var STREET_IMAGE = 'https://fenerszymanski.github.io/berlinwalk-widgets/js/assets/street-1928-today-20261226.webp';
  var DECIDED_ATTR = 'data-bw-early-strip-for';
  var WALK_URL = 'https://www.walkofberlin.com/walk';
  var PRIVACY_URL = 'https://walkofberlin.com/privacy-policy';
  var LETTER_JOINED_KEY = 'bwLetterBarJoined'; // the key every weekly letter form on the blog already uses
  var CLOSED_FOR_MS = 30 * 24 * 60 * 60 * 1000;
  var MIN_FILL_MS = 750; // the server drops a form filled faster than this without saying so

  // The registered sentences, word for word (tests compare them with the existing forms).
  var LETTER_CONSENT_VERSION = 'berlin-weekly-letter-v2-2026-10-02';
  var LETTER_CONSENT_TEXT = 'Send me Walk of Berlin Weekly, my Monday letter: one email a week about what is actually changing in Berlin, plus occasional Walk of Berlin emails. I can unsubscribe from any email with one click.';
  var ARRIVAL_CONSENT_VERSION = 'berlin-arrival-card-submit-v2-2026-10-04';
  var ARRIVAL_CONSENT_TEXT = 'By clicking “Send me the card”, you agree to receive the Arrival Card and occasional Berlin tips and offers from Walk of Berlin by email. You can unsubscribe at any time.';
  var WALK_CONSENT_VERSION = 'free-walk-chapters-v1-2026-11-07';
  var WALK_CONSENT_TEXT = 'By tapping "Email me the route map and all four free chapters", you agree to get the map and chapter links by email, three useful Berlin walk emails about a week apart, one email about my Berlin Audio Trio, and Walk of Berlin Weekly, my Monday letter about Berlin. Your optional answer only picks which emails fit. One click in my email confirms your address. You can unsubscribe from any email with one click. Read the Privacy Policy.';

  // The one optional question /walk asks, in its words and with its values: the walk sentence names it ("Your optional answer").
  var WALK_SEGMENTS = [['resident', 'I live in Berlin'], ['visitor', 'I\'m visiting'], ['gift', 'I\'m looking for a gift']];

  var GIFTS = {
    walk: {
      text: '4 free audio stories, one on the Wall.', open: 'Get them', send: 'Email me the route map and all four free chapters',
      error: 'That did not go through. Try again in a minute.',
      done: 'Check your inbox. One click confirms your address and opens the map.'
    },
    bouncer: { text: 'Would Berghain let you in? Two-minute game.', open: 'Try it' },
    arrival: {
      text: 'Which ticket from BER? Free card.', open: 'Get card', send: 'Send me the card',
      error: 'I could not send the confirmation email. Please try again.',
      done: 'Check your inbox. Open the email link to get your Arrival Card. For a first request, that link also confirms your email. If it is missing, check your spam folder.'
    },
    letter: {
      text: 'What changes in Berlin, free every Monday.', open: 'Get it', send: 'Send it to me',
      error: 'That did not go through. Try again in a moment.',
      done: 'One click left. I just emailed {email}. Tap the button in that email and the next letter reaches you on Monday morning.'
    },
    gifts: { text: 'Berlin gifts I design, sent to your home.', open: 'See them' },
    street: { text: 'See your Berlin street in 1928.' }
  };
  var STREET = {
    en: { text: GIFTS.street.text, field: 'Your street and number', hint: 'Street and number', go: 'See it', free: 'Free aerial view.', price: 'Free aerial view, prints from {price}.', empty: 'Type a Berlin street first.', close: 'Close this box' },
    de: { text: 'So sah deine Straße 1928 aus.', field: 'Deine Straße und Hausnummer', hint: 'Straße und Nr.', go: 'Ansehen', free: 'Luftbild kostenlos.', price: 'Luftbild kostenlos, Drucke ab {price}.', empty: 'Gib zuerst eine Berliner Straße ein.', close: 'Diesen Kasten schließen' }
  };
  // Gifts that are one link and no form.
  var LINKS = { bouncer: BOUNCER_PATH, gifts: GIFTS_PATH };
  // The address field never stands on posts about victims, crime, death, illness or hardship; new posts are covered by these words.
  var SENSITIVE = /memorial|holocaust|stolperstein|cemeter|friedhof|totentanz|nazi-|third-reich|hitler|topography-of-terror|bebelplatz|jewish-museum|stasi|sachsenhausen|prison|anhalter-bahnhof|tunnel-57|traenenpalast|unterwelten|theft|scam|crime|is-berlin-safe|emergenc|doctor|dentist|pharmac|hospital|-vet-|^vet-|flu-|vaccin|sick-leave|health-insurance|allerg|blood-donation|kaeltehilfe|wohngeld|wbs-|power-cut/;
  // Parcels go to Germany, the EU and the US (checked 24 Dec 2026). The browser's time zone decides, read in the page and sent nowhere.
  var PARCEL_ZONES = /^(?:Europe\/(?:Berlin|Busingen|Vienna|Brussels|Sofia|Zagreb|Nicosia|Prague|Copenhagen|Tallinn|Helsinki|Mariehamn|Paris|Athens|Budapest|Dublin|Rome|Riga|Vilnius|Luxembourg|Malta|Amsterdam|Warsaw|Lisbon|Bucharest|Bratislava|Ljubljana|Madrid|Stockholm)|Asia\/(?:Nicosia|Famagusta)|America\/(?:New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Boise|Anchorage|Juneau|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+))$/;

  // BW-EMAIL-TYPO:START
  // Suggests a fix for a mistyped email domain (yahoo.dea -> yahoo.de) before
  // a lead form sends. A typo means the confirmation email bounces and the lead
  // is lost (16 Oct 2026). The first submit with a likely typo stops and shows
  // the suggestion; submitting the same address again sends it as typed.
  // The same block ships in js/lead-form-direct-inject.js,
  // blog-category/blog-category-element.js, berlin-dates-check/index.html and
  // arrival-card/arrival-card-element.js; tests/email-typo-suggest.test.mjs
  // keeps the copies identical.
  var bwEmailTypo = (function () {
    var DOMAINS = ['gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.de', 'yahoo.co.uk', 'yahoo.fr', 'yahoo.it',
      'yahoo.es', 'yahoo.ca', 'ymail.com', 'rocketmail.com', 'hotmail.com', 'hotmail.de', 'hotmail.co.uk',
      'hotmail.fr', 'hotmail.it', 'outlook.com', 'outlook.de', 'outlook.fr', 'live.com', 'live.de', 'live.co.uk',
      'msn.com', 'icloud.com', 'me.com', 'mac.com', 'aol.com', 'gmx.de', 'gmx.net', 'gmx.com', 'gmx.at', 'gmx.ch',
      'web.de', 't-online.de', 'freenet.de', 'posteo.de', 'mailbox.org', 'proton.me', 'protonmail.com', 'pm.me',
      'duck.com', 'fastmail.com', 'mail.com', 'bluewin.ch', 'orange.fr', 'free.fr', 'libero.it', 'btinternet.com',
      'sky.com', 'comcast.net', 'verizon.net', 'att.net', 'sbcglobal.net'];
    // Optimal string alignment distance: one typed letter too many, too few,
    // wrong or two swapped letters each count as one edit.
    function distance(a, b) {
      var rows = [], i, j;
      for (i = 0; i <= a.length; i++) { rows[i] = [i]; }
      for (j = 0; j <= b.length; j++) { rows[0][j] = j; }
      for (i = 1; i <= a.length; i++) {
        for (j = 1; j <= b.length; j++) {
          var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
          rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
          if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) {
            rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
          }
        }
      }
      return rows[a.length][b.length];
    }
    function suggest(email) {
      var at = email.lastIndexOf('@');
      if (at < 1) return '';
      var domain = email.slice(at + 1);
      if (!domain || DOMAINS.indexOf(domain) !== -1) return '';
      var best = '', bestScore = 3;
      for (var k = 0; k < DOMAINS.length; k++) {
        var score = distance(domain, DOMAINS[k]);
        if (score <= (DOMAINS[k].length < 9 ? 1 : 2) && score < bestScore) { best = DOMAINS[k]; bestScore = score; }
      }
      return best ? email.slice(0, at + 1) + best : '';
    }
    function check(input, slot) {
      var email = String(input.value || '').trim().toLowerCase();
      var fixed = suggest(email);
      if (!fixed || input.getAttribute('data-bw-typo-kept') === email) return false;
      input.setAttribute('data-bw-typo-kept', email);
      slot.textContent = 'Did you mean ';
      var use = document.createElement('button');
      use.type = 'button';
      use.textContent = fixed;
      use.setAttribute('style', 'display:inline;width:auto;height:auto;min-height:0;min-width:0;background:none;border:0;border-radius:0;box-shadow:none;padding:0;margin:0;font:inherit;font-weight:700;letter-spacing:inherit;text-transform:none;color:inherit;text-decoration:underline;cursor:pointer');
      use.addEventListener('click', function () {
        input.value = fixed;
        slot.textContent = 'Fixed. Send it again.';
        input.focus();
      });
      slot.appendChild(use);
      slot.appendChild(document.createTextNode('? To keep ' + email + ', send again.'));
      return true;
    }
    check.suggest = suggest;
    return check;
  })();
  // BW-EMAIL-TYPO:END

  function escapeText(value) {
    return String(value).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; });
  }

  function read(kind, key) { try { return window[kind].getItem(key); } catch (e) { return null; } }
  function write(kind, key, value) { try { window[kind].setItem(key, String(value)); } catch (e) {} }

  function zone() {
    try { return new Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; }
  }

  function inGermany() { return /^Europe\/(?:Berlin|Busingen)$/.test(zone()); }

  function germanPost(pathname) { return /^\/de\/post\/[^/]+\/?$/.test(String(pathname || '')); }

  function postSlug(pathname) {
    var match = String(pathname || '').match(/^(?:\/de)?\/post\/([^/]+)\/?$/);
    if (!match) return '';
    try { return decodeURIComponent(match[1]).normalize('NFC'); } catch (e) { return ''; }
  }

  // The value a list keeps for this post, or ''. Keys may be typed with either form of an umlaut.
  function named(list, slug) {
    var found = '';
    if (list && typeof list === 'object') Object.keys(list).forEach(function (key) { if (key.normalize('NFC') === slug) found = String(list[key]); });
    return found;
  }

  function streetFits(street, slug) {
    if (SENSITIVE.test(slug)) return false;
    return !(Array.isArray(street.skip) ? street.skip : []).some(function (item) { return String(item).normalize('NFC') === slug; });
  }

  // The gift of this post for this reader, or '' (nothing). where = {germany, german, zone}: reader in Germany, German post, time zone.
  function giftFor(config, slug, where) {
    if (!config || config.on !== true || !slug) return '';
    // German posts carry only the address field, and only where the list names it.
    if (where.german) return named(config.postsDe, slug) === 'street' ? 'street' : '';
    var gift = named(config.posts, slug);
    if (!Object.prototype.hasOwnProperty.call(GIFTS, gift)) gift = '';
    if (gift === 'bouncer' || gift === 'street') return gift;
    if (where.germany && config.street && config.street.on === true) return streetFits(config.street, slug) ? 'street' : '';
    if (gift === 'arrival' && where.germany) return 'letter';
    if (gift === 'gifts' && !PARCEL_ZONES.test(where.zone || '')) return 'arrival';
    return gift;
  }

  // The "from" price of the prints, only where a print can be posted to. A value that does not look like a price is left out.
  function streetPrice(street, german, where) {
    var price = String((street && (german ? street.priceDe : street.price)) || '');
    return PARCEL_ZONES.test(where || '') && /^(?:€\d{1,3}(?:\.\d{2})?|\d{1,3}(?:,\d{2})? €)$/.test(price) ? price : '';
  }

  function seriesPost(street, slug) {
    return !!(street && Array.isArray(street.series) && street.series.indexOf(slug) !== -1);
  }

  function suppressed(gift) {
    if (read('localStorage', 'bwEarlyStripSent.' + gift)) return true;
    if (gift === 'letter' && read('localStorage', LETTER_JOINED_KEY)) return true;
    return Number(read('localStorage', 'bwEarlyStripClosedUntil.' + gift) || 0) > Date.now();
  }

  var counted = {};
  function count(gift, step) {
    // The posts of the then-and-now series count under their own name, so the series can be judged on its own.
    if (gift === 'street' && state.series) gift = 'kiez';
    var path = '/blog-strip/' + gift + '/step-' + step;
    var key = location.pathname + '|' + path;
    if (counted[key]) return;
    counted[key] = true;
    try {
      if (location.hostname !== 'www.walkofberlin.com' || window.top !== window.self) return;
      if (navigator.webdriver === true || navigator.globalPrivacyControl === true) return;
      if (new URLSearchParams(location.search).get('bwqa') === '1') return;
      if (read('localStorage', 'bwTrafficCountOptOut') === '1') return;
      window.fetch(COUNTER_URL, { method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store', keepalive: true, referrerPolicy: 'no-referrer', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ v: 1, p: path }) }).catch(function () {});
    } catch (e) {}
  }

  // ---------- where ----------

  var SKIP = 'figure,li,blockquote,aside,table,bw-arrival-card,[data-bw-blog-booking],[data-bw-date-check-card],[data-bw-arrival-offer],[data-bw-post-banner],[data-bw-resident-letter],[data-bw-c-offer-card],#' + ID;

  function findBody() {
    return document.querySelector('[data-hook="post-description"]') || document.querySelector('[data-hook="post-content"]');
  }

  // The outermost wrapper that holds only this block, so the row lands between article blocks and never inside one.
  function block(node, body) {
    while (node.parentNode !== body && node.parentElement && node.parentElement.children.length === 1) node = node.parentElement;
    return node;
  }

  // After the opening paragraph(s) (about 200 characters), always before the first H2. A new row goes in only where it is
  // below the screen, so no text the reader can see moves. restore = the same row was here and the page dropped it.
  function findSpot(body, restore) {
    var fold = window.innerHeight || document.documentElement.clientHeight || 0;
    var nodes = body.querySelectorAll('p,h2');
    var picked = null, chars = 0, paragraphs = 0;
    var hidden = function (node) { return restore || node.getBoundingClientRect().bottom >= fold; };
    var after = function (node) { return { parent: node.parentNode, before: node.nextSibling }; };
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.closest(SKIP)) continue;
      if (node.tagName === 'H2') {
        if (picked && hidden(picked)) return after(picked);
        var heading = block(node, body);
        return restore || heading.getBoundingClientRect().top >= fold ? { parent: heading.parentNode, before: heading } : null;
      }
      var length = String(node.textContent || '').replace(/\s+/g, ' ').trim().length;
      if (length < 40) continue;
      picked = block(node, body);
      chars += length;
      paragraphs += 1;
      if ((chars >= 200 || paragraphs >= 3) && hidden(picked)) return after(picked);
    }
    return picked && hidden(picked) ? after(picked) : null;
  }

  // ---------- the row ----------

  function addStyles() {
    if (document.getElementById(ID + '-style')) return;
    var s = '#' + ID, style = document.createElement('style');
    style.id = ID + '-style';
    style.textContent = [
      s + '{display:block;box-sizing:border-box;clear:both;width:100%;margin:22px 0!important;padding:0;border:1.5px solid #1B5E20;border-radius:14px;background:#FAFAF5;color:#212121;text-align:left;font-family:"Space Grotesk",Montserrat,Arial,sans-serif;letter-spacing:0}',
      s + ' *{box-sizing:border-box;letter-spacing:0}',
      s + ' [hidden]{display:none!important}',
      s + ' .bw-es-row{display:flex;align-items:center;gap:8px;padding:6px 3px 6px 12px}',
      s + ' .bw-es-text{flex:1 1 auto;min-width:0;margin:0;font-size:14.5px!important;line-height:1.3!important;font-weight:600;color:#212121!important}',
      s + ' .bw-es-open{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;min-height:44px;margin:0;padding:0 11px;border:1.5px solid #123D18;border-radius:999px;background:#FFE600!important;color:#123D18!important;font:700 14px/1.1 "Space Grotesk",Montserrat,Arial,sans-serif!important;text-decoration:none!important;white-space:nowrap;cursor:pointer}',
      s + ' .bw-es-close{flex:0 0 32px;display:inline-flex;align-items:center;justify-content:center;width:32px;height:44px;margin:0;padding:0;border:0;border-radius:10px;background:transparent;color:#47524a;cursor:pointer}',
      s + ' .bw-es-panel{padding:2px 14px 14px}',
      s + ' form{display:block;margin:0}',
      s + ' .bw-es-input{display:block;width:100%;min-height:46px;margin:0;padding:0 12px;border:1px solid #7d8d80;border-radius:10px;background:#fff;color:#212121;font:400 16px/1.2 "Space Grotesk",Montserrat,Arial,sans-serif}',
      s + ' .bw-es-segment{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0}',
      s + ' .bw-es-which{flex:0 0 100%;font-size:13px;line-height:1.3;font-weight:600;color:#212121}',
      s + ' .bw-es-chip{display:inline-flex;align-items:center;min-height:44px;margin:0;padding:0 12px;border:1px solid #7d8d80;border-radius:999px;background:#fff!important;color:#212121!important;font:500 13.5px/1.2 "Space Grotesk",Montserrat,Arial,sans-serif;cursor:pointer}',
      s + ' .bw-es-chip[aria-pressed="true"]{border-color:#1B5E20;background:#1B5E20!important;color:#fff!important}',
      s + ' .bw-es-check{display:flex;gap:10px;align-items:flex-start;margin:11px 0;cursor:pointer}',
      s + ' .bw-es-check input{flex:0 0 auto;width:20px;height:20px;margin:1px 0 0;accent-color:#1B5E20}',
      s + ' .bw-es-consent{display:block;margin:10px 0;font-size:12.5px!important;line-height:1.45!important;font-weight:400;color:#3d463e!important}',
      s + ' .bw-es-check .bw-es-consent{margin:0}',
      s + ' a{color:#1B5E20!important;text-decoration:underline!important}',
      s + ' .bw-es-send{display:block;width:100%;min-height:46px;margin:0;padding:10px 16px;border:0;border-radius:999px;background:#1B5E20;color:#fff;font:700 15px/1.25 "Space Grotesk",Montserrat,Arial,sans-serif;white-space:normal;cursor:pointer}',
      s + ' .bw-es-send:disabled{opacity:.65;cursor:default}',
      s + ' .bw-es-msg{display:block;margin:0;font-size:14px;line-height:1.45;color:#212121}',
      s + ' .bw-es-msg:not(:empty){margin-top:9px}',
      s + ' .bw-es-msg.bw-es-bad{color:#A4161F;font-weight:600}',
      s + ' .bw-es-done{margin:0;font-size:15px;line-height:1.5;font-weight:600}',
      s + ' .bw-es-alt{display:inline-block;margin-top:8px;padding:6px 0;font-size:14px;line-height:1.3;font-weight:600}',
      s + ' .bw-es-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
      s + ' .bw-es-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}',
      // The address field: picture and line, then field and button; on a wide screen the field stands beside the picture.
      // The German article layout sets padding-inline:0 !important on every block of the text, so this one has to insist.
      s + '.bw-es-street{position:relative;padding:12px!important}',
      s + ' .bw-es-street-top{display:flex;align-items:flex-start;gap:12px}',
      s + ' .bw-es-street-pic{flex:0 0 auto;align-self:center;display:block;width:clamp(72px,24vw,92px);height:auto;aspect-ratio:4/3;margin:0;border-radius:8px;object-fit:cover}',
      s + ' .bw-es-street-copy{flex:1 1 auto;align-self:center;min-width:0;display:block;padding-right:14px}',
      s + '.bw-es-street .bw-es-text{display:block;font-size:16px!important;line-height:1.28!important;font-weight:700;text-wrap:balance}',
      s + ' .bw-es-street-small{display:block;margin:4px 0 0;font-size:13.5px!important;line-height:1.35!important;font-weight:500;color:#3d463e!important;text-wrap:balance}',
      s + '.bw-es-street .bw-es-close{position:absolute;top:3px;right:3px;height:32px}',
      s + ' .bw-es-street-form{display:flex;gap:8px;margin:10px 0 0}',
      s + ' .bw-es-street-form .bw-es-input{flex:1 1 auto;min-width:0;width:auto;padding:0 10px}',
      s + ' .bw-es-street-form .bw-es-input::placeholder{font-size:15px;color:#5b665d;opacity:1}',
      s + ' .bw-es-street-form .bw-es-open{min-height:46px;padding:0 15px;font-size:15px!important}',
      '@media(min-width:700px){' + s + '.bw-es-street{display:grid;grid-template-columns:132px minmax(0,1fr);column-gap:16px;align-items:center}' + s + ' .bw-es-street-top{display:contents}' +
        s + ' .bw-es-street-pic{grid-column:1;grid-row:1/span 2;align-self:center;width:132px}' + s + ' .bw-es-street-copy{grid-column:2;align-self:end;padding-right:30px}' + s + ' .bw-es-street-form{grid-column:2;align-self:start}' + s + '.bw-es-street>.bw-es-msg{grid-column:2}}',
      s + ' a:focus-visible,' + s + ' button:focus-visible,' + s + ' input:focus-visible{outline:3px solid #1B5E20;outline-offset:2px}',
      // After a send, the same ask further down this page is hidden for this view.
      'html[' + SENT_ATTR + '="letter"] #bw-letter-bar,html[' + SENT_ATTR + '="letter"] [data-bw-resident-letter],html[' + SENT_ATTR + '="arrival"] [data-bw-arrival-offer],html[' + SENT_ATTR + '="arrival"] bw-arrival-card{display:none!important}'
    ].join('');
    document.head.appendChild(style);
  }

  function formHtml(gift) {
    var info = GIFTS[gift];
    var privacy = '<a href="' + PRIVACY_URL + '" target="_blank" rel="noopener">Privacy Policy</a>';
    var fields = '<label class="bw-es-sr" for="' + ID + '-email">Email address</label>' +
      '<input class="bw-es-input" id="' + ID + '-email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="Your email" required>' +
      '<input class="bw-es-hp" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">';
    if (gift === 'walk') {
      fields += '<div class="bw-es-segment" role="group" aria-labelledby="' + ID + '-which"><span class="bw-es-which" id="' + ID + '-which">Which fits you? (optional)</span>' +
        WALK_SEGMENTS.map(function (option) { return '<button class="bw-es-chip" type="button" data-segment="' + option[0] + '" aria-pressed="false">' + option[1] + '</button>'; }).join('') + '</div>';
    }
    var consent;
    if (gift === 'letter') {
      consent = '<label class="bw-es-check"><input type="checkbox" name="consent" required><span class="bw-es-consent">' + LETTER_CONSENT_TEXT + ' Read the ' + privacy + '.</span></label>';
    } else if (gift === 'walk') {
      consent = '<span class="bw-es-consent" id="' + ID + '-consent">' + WALK_CONSENT_TEXT.replace('Privacy Policy', privacy) + '</span>';
    } else {
      consent = '<span class="bw-es-consent" id="' + ID + '-consent">' + ARRIVAL_CONSENT_TEXT + ' ' + privacy + '</span>';
    }
    var described = gift === 'letter' ? '' : ' aria-describedby="' + ID + '-consent"';
    return '<form novalidate>' + fields + consent + '<button class="bw-es-send" type="submit"' + described + '>' + info.send + '</button><span class="bw-es-msg" role="status" aria-live="polite"></span></form>';
  }

  var CLOSE_ICON = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M2 2l10 10M12 2L2 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  // Where the field leads. The tag names the post in the order's source line; the address itself is never part of it.
  function streetUrl(slug, german) {
    var tag = slug.normalize('NFKD').toLowerCase().replace(/[^a-z0-9-]+/g, '').slice(0, 32);
    return (german ? '/de' : '') + STREET_PATH + '?utm_source=blog&utm_medium=strip&utm_campaign=street_box&utm_content=' + tag;
  }

  function streetHtml(german, price, text) {
    var copy = STREET[german ? 'de' : 'en'];
    var small = price ? copy.price.replace('{price}', escapeText(price)) : copy.free;
    return '<div class="bw-es-street-top"><img class="bw-es-street-pic" src="' + STREET_IMAGE + '" width="92" height="69" alt="" loading="lazy" decoding="async">' +
      '<span class="bw-es-street-copy"><span class="bw-es-text" id="' + ID + '-text">' + escapeText(text || copy.text) + '</span><span class="bw-es-street-small">' + small + '</span></span>' +
      '<button class="bw-es-close" type="button" aria-label="' + copy.close + '">' + CLOSE_ICON + '</button></div>' +
      '<form class="bw-es-street-form" novalidate><label class="bw-es-sr" for="' + ID + '-street">' + copy.field + '</label>' +
      '<input class="bw-es-input" id="' + ID + '-street" name="street" type="text" maxlength="80" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="search" placeholder="' + copy.hint + '" aria-describedby="' + ID + '-text">' +
      '<button class="bw-es-open" type="submit">' + copy.go + '</button></form><span class="bw-es-msg" role="status" aria-live="polite"></span>';
  }

  function buildStreet(root, german) {
    var copy = STREET[german ? 'de' : 'en'], slug = postSlug(location.pathname);
    root.className = 'bw-es-street';
    root.setAttribute('aria-label', german ? 'Deine Straße 1928' : 'Your street in 1928');
    if (german) root.setAttribute('lang', 'de');
    root.innerHTML = streetHtml(german, state.price, state.text);
    wireClose(root, 'street');
    var input = root.querySelector('.bw-es-input'), message = root.querySelector('.bw-es-msg');
    root.querySelector('form').addEventListener('submit', function (event) {
      event.preventDefault();
      var street = String(input.value || '').replace(/\s+/g, ' ').trim().slice(0, 80);
      if (street.length < 3) {
        input.setAttribute('aria-invalid', 'true');
        message.textContent = copy.empty;
        message.classList.add('bw-es-bad');
        input.focus();
        return;
      }
      write('sessionStorage', STREET_KEY, JSON.stringify({ q: street, at: Date.now() }));
      count('street', 'open');
      go(streetUrl(slug, german));
    });
    return root;
  }

  // Its own function so a test can watch it; a full page load, because the 1928 page reads the address when it starts.
  function go(url) { window.location.assign(url); }

  function build(gift, german) {
    var info = GIFTS[gift];
    var root = document.createElement('div');
    root.id = ID;
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', gift === 'gifts' ? 'Gifts from Walk of Berlin' : 'Free from Walk of Berlin');
    root.setAttribute('data-bw-gift', gift);
    if (gift === 'street') return buildStreet(root, german);
    var action = LINKS[gift]
      ? '<a class="bw-es-open" href="' + LINKS[gift] + '" aria-describedby="' + ID + '-text">' + info.open + '</a>'
      : '<button class="bw-es-open" type="button" aria-expanded="false" aria-controls="' + ID + '-panel" aria-describedby="' + ID + '-text">' + info.open + '</button>';
    var alt = gift === 'walk' ? '<a class="bw-es-alt" href="' + WALK_URL + '">Listen without email</a>' : '';
    root.innerHTML = '<div class="bw-es-row"><span class="bw-es-text" id="' + ID + '-text">' + (state.text ? escapeText(state.text) : info.text) + '</span>' + action +
      '<button class="bw-es-close" type="button" aria-label="' + (gift === 'gifts' ? 'Close this offer' : 'Close this free offer') + '">' + CLOSE_ICON + '</button></div>' +
      (LINKS[gift] ? '' : '<div class="bw-es-panel" id="' + ID + '-panel" hidden><div class="bw-es-body"></div>' + alt + '</div>');
    wire(root, gift);
    return root;
  }

  function wireClose(root, gift) {
    root.querySelector('.bw-es-close').addEventListener('click', function (event) {
      if (!root.getAttribute('data-bw-sent')) {
        write('localStorage', 'bwEarlyStripClosedUntil.' + gift, Date.now() + CLOSED_FOR_MS);
        count(gift, 'close');
      }
      var previous = root.previousElementSibling;
      state.closed = true;
      root.remove();
      // A keyboard user lands on the paragraph above instead of the top of the page.
      if (event.detail === 0 && previous && previous.focus) {
        previous.setAttribute('tabindex', '-1');
        previous.focus({ preventScroll: true });
      }
    });
  }

  function wire(root, gift) {
    var open = root.querySelector('.bw-es-open');
    var panel = root.querySelector('.bw-es-panel');
    wireClose(root, gift);
    open.addEventListener('click', function () {
      if (LINKS[gift]) {
        if (gift === 'bouncer') write('sessionStorage', BOUNCER_FLAG, Date.now());
        count(gift, 'open');
        return;
      }
      panel.hidden = false;
      open.setAttribute('aria-expanded', 'true');
      // Once open, the send button is the only action; a button left above it reads as a second send. The close control stays.
      open.hidden = true;
      count(gift, 'open');
      mountForm(root, gift, Date.now());
      var input = root.querySelector('.bw-es-input');
      if (input) input.focus();
    });
  }

  function mountForm(root, gift, startedMs) {
    var holder = root.querySelector('.bw-es-body');
    holder.innerHTML = formHtml(gift);
    var form = holder.querySelector('form');
    var input = form.querySelector('.bw-es-input');
    var button = form.querySelector('.bw-es-send');
    var message = form.querySelector('.bw-es-msg');
    var sending = false;
    var segment = 'none';
    var chips = form.querySelector('.bw-es-segment');
    if (chips) {
      chips.addEventListener('click', function (event) {
        var chip = event.target.closest('[data-segment]');
        if (!chip) return;
        var value = chip.getAttribute('data-segment');
        segment = segment === value ? 'none' : value;
        Array.prototype.forEach.call(chips.querySelectorAll('[data-segment]'), function (other) {
          other.setAttribute('aria-pressed', other.getAttribute('data-segment') === segment ? 'true' : 'false');
        });
      });
    }
    var say = function (text, bad) {
      message.textContent = text;
      message.classList.toggle('bw-es-bad', !!bad);
    };
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (sending) return;
      var email = String(input.value || '').trim().toLowerCase();
      input.removeAttribute('aria-invalid');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        input.setAttribute('aria-invalid', 'true');
        say('Please enter a valid email address.', true);
        input.focus();
        return;
      }
      var box = form.querySelector('[name="consent"]');
      if (box && !box.checked) {
        say('Tick the box so I am allowed to email you.', true);
        box.focus();
        return;
      }
      if (bwEmailTypo(input, message)) { message.classList.remove('bw-es-bad'); return; }
      sending = true;
      button.disabled = true;
      say('Sending.', false);
      window.setTimeout(function () {
        submit(gift, email, form.querySelector('[name="website"]').value, startedMs, segment).then(function () {
          finish(root, gift, email);
        }).catch(function () {
          sending = false;
          button.disabled = false;
          say(GIFTS[gift].error, true);
        });
      }, Math.max(0, MIN_FILL_MS + 100 - (Date.now() - startedMs)));
    });
    if (gift !== 'walk') return;
    // The walk sign-up can be switched off on the server, which then accepts and drops the request. Then only the link stays.
    window.fetch(API + '?action=leadEngineConfig', { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (config) {
      if (config && config.walkSignup === false) holder.innerHTML = '';
    }).catch(function () {});
  }

  // Same bodies as the existing forms: js/lead-form-direct-inject.js (letter), arrival-card-element.js, /walk/walk.js.
  function request(gift, email, website, startedMs, segment) {
    var startedAt = new Date(startedMs).toISOString(), submittedAt = new Date().toISOString();
    var slug = postSlug(location.pathname);
    var options = { method: 'POST', headers: { 'content-type': 'application/json' } };
    var body;
    if (gift === 'letter') {
      var local = inGermany();
      body = {
        email: email, consent: true, consentVersion: LETTER_CONSENT_VERSION, assetId: 'berlin-weekly-letter', assetVersion: '2026-09-v1',
        sourceSlug: slug, sourceUrl: location.href, placement: PLACEMENT, variant: local ? 'letter_local' : 'letter_bar', analyticsConsentAtSubmit: false,
        screenWidth: Number(window.innerWidth || 0), screenHeight: Number(window.innerHeight || 0), website: website, startedAt: startedAt, submittedAt: submittedAt
      };
    } else if (gift === 'arrival') {
      options.credentials = 'include';
      body = {
        email: email, consent: true, consentVersion: ARRIVAL_CONSENT_VERSION, consentMethod: 'submit_button_with_visible_disclosure',
        assetId: 'berlin-arrival-card', assetVersion: '2026-10-v2', sourceSlug: slug, pagePath: location.pathname, sourceUrl: location.origin + location.pathname,
        placement: PLACEMENT, variant: 'brandenburg-split', analyticsConsentAtSubmit: false, advertisingConsent: false, website: website, startedAt: startedAt, submittedAt: submittedAt
      };
    } else {
      options.credentials = 'omit';
      body = {
        assetId: 'free-walk-chapters', email: email, segment: segment || 'none', consent: true, consentMethod: 'button_click_with_doi', consentVersion: WALK_CONSENT_VERSION,
        consentText: WALK_CONSENT_TEXT, startedAt: startedAt, submittedAt: submittedAt, website: website, pagePath: location.pathname, sourceSlug: slug,
        placement: PLACEMENT, qa: false, analyticsConsentAtSubmit: false,
        idempotencyKey: 'walk_' + (window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2))
      };
    }
    options.body = JSON.stringify(body);
    return options;
  }

  function submit(gift, email, website, startedMs, segment) {
    var controller = window.AbortController ? new window.AbortController() : null;
    var options = request(gift, email, website, startedMs, segment);
    if (controller) options.signal = controller.signal;
    var timer = window.setTimeout(function () { if (controller) controller.abort(); }, 20000);
    return window.fetch(API + '?action=submit', options).then(function (response) {
      if (!response.ok) throw new Error('submit ' + response.status);
      return response.json().catch(function () { return {}; });
    }).then(function (result) {
      window.clearTimeout(timer);
      if (result && result.ok === false) throw new Error('submit refused');
    }, function (error) {
      window.clearTimeout(timer);
      throw error;
    });
  }

  function finish(root, gift, email) {
    root.setAttribute('data-bw-sent', '1');
    write('localStorage', 'bwEarlyStripSent.' + gift, Date.now());
    if (gift === 'letter') write('localStorage', LETTER_JOINED_KEY, Date.now());
    document.documentElement.setAttribute(SENT_ATTR, gift);
    count(gift, 'sent');
    var done = document.createElement('div');
    done.className = 'bw-es-done';
    done.setAttribute('role', 'status');
    done.setAttribute('tabindex', '-1');
    var holder = root.querySelector('.bw-es-body');
    holder.innerHTML = '';
    holder.appendChild(done);
    done.textContent = GIFTS[gift].done.replace('{email}', email);
    done.focus({ preventScroll: true });
  }

  // ---------- the Bouncer door: a card sent from the game after the strip's link counts as this door's send ----------

  window.addEventListener('message', function (event) {
    var data = event && event.data;
    if (!data || data.type !== 'bw-berghain-bouncer-count' || (data.step !== 'mailletter-ok' && data.step !== 'mailcard-ok')) return;
    if (event.origin !== 'https://fenerszymanski.github.io' && event.origin !== 'https://cdn.jsdelivr.net') return;
    var clicked = Number(read('sessionStorage', BOUNCER_FLAG) || 0);
    if (!clicked || Date.now() - clicked > 2 * 60 * 60 * 1000) return;
    write('sessionStorage', BOUNCER_FLAG, '0');
    count('bouncer', 'sent');
  });

  // ---------- page life ----------

  var state = { path: null, gift: '', node: null, closed: false, since: 0, german: false, text: '', price: '', series: false };
  var config = null;

  function loadSwitch() {
    if (!config) {
      config = window.fetch(SWITCH_URL, { cache: 'no-cache', credentials: 'omit' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    }
    return config;
  }

  function watchSeen(node, gift) {
    if (!('IntersectionObserver' in window)) return;
    var timer = 0;
    var observer = new window.IntersectionObserver(function (entries) {
      var entry = entries[entries.length - 1];
      if (!entry.isIntersecting || entry.intersectionRatio < 0.5) { window.clearTimeout(timer); timer = 0; return; }
      if (timer) return;
      timer = window.setTimeout(function () {
        timer = 0;
        var rect = node.getBoundingClientRect();
        if (document.visibilityState === 'hidden' || !node.isConnected || !rect.height) return;
        if (Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0) < rect.height / 2) return;
        count(gift, 'seen');
        observer.disconnect();
      }, 800);
    }, { threshold: [0, 0.5, 1] });
    observer.observe(node);
  }

  function route() {
    state.path = location.pathname;
    state.gift = '';
    state.german = germanPost(state.path);
    state.text = '';
    state.price = '';
    state.series = false;
    state.closed = false;
    if (state.node) state.node.remove();
    state.node = null;
    state.since = Date.now();
    document.documentElement.removeAttribute(STRIP_ATTR);
    document.documentElement.removeAttribute(SENT_ATTR);
    var slug = postSlug(state.path);
    if (!slug) return;
    var path = state.path;
    loadSwitch().then(function (data) {
      if (location.pathname !== path) return;
      var gift = giftFor(data, slug, { germany: inGermany(), german: state.german, zone: zone() });
      // js/blog-redesign-c-inject.js waits for this answer before it draws a card that would repeat the row.
      document.documentElement.setAttribute(DECIDED_ATTR, path + '|' + gift);
      try { window.dispatchEvent(new CustomEvent('bwEarlyStrip')); } catch (e) {}
      if (!gift) return;
      state.price = streetPrice(data.street, state.german, zone());
      state.series = seriesPost(data.street, slug);
      state.text = named(data.posts, slug) === gift || state.german ? named(state.german ? data.textsDe : data.texts, slug) : '';
      // Set for every visitor of a listed post while the switch is on, closed or not: other counters can leave these posts out.
      document.documentElement.setAttribute(STRIP_ATTR, gift);
      if (!suppressed(gift)) state.gift = gift;
    });
  }

  function place() {
    var body = findBody();
    if (!body) return;
    // Wait (a few seconds at most) for the redesign to frame the article, so the fold is measured on the real layout.
    if (document.documentElement.getAttribute('data-bw-redesign') === '1' && !body.closest('.bw-c-page') && Date.now() - state.since < 6000) return;
    var spot = findSpot(body, !!state.node);
    if (!spot) return;
    var fresh = !state.node;
    if (fresh) {
      addStyles();
      state.node = build(state.gift, state.german);
    }
    spot.parent.insertBefore(state.node, spot.before);
    if (fresh) watchSeen(state.node, state.gift);
  }

  function tick() {
    if (location.pathname !== state.path) route();
    if (!state.gift || state.closed || (state.node && state.node.isConnected)) return;
    // Never placed after half a minute (the reader is already past the opening): leave the page as it is.
    if (!state.node && Date.now() - state.since > 30000) return;
    place();
  }

  if (window.BW_EARLY_STRIP_TEST_HOOKS) {
    window.__bwEarlyStripHooks = {
      state: state, GIFTS: GIFTS, STREET: STREET, LINKS: LINKS, SENSITIVE: SENSITIVE, PARCEL_ZONES: PARCEL_ZONES, streetUrl: streetUrl, streetHtml: streetHtml, streetPrice: streetPrice, seriesPost: seriesPost, streetFits: streetFits, buildStreet: buildStreet, WALK_SEGMENTS: WALK_SEGMENTS, wire: wire, giftFor: giftFor, postSlug: postSlug, findSpot: findSpot, request: request, suppressed: suppressed, formHtml: formHtml,
      LETTER_CONSENT_TEXT: LETTER_CONSENT_TEXT, ARRIVAL_CONSENT_TEXT: ARRIVAL_CONSENT_TEXT, WALK_CONSENT_TEXT: WALK_CONSENT_TEXT,
      LETTER_CONSENT_VERSION: LETTER_CONSENT_VERSION, ARRIVAL_CONSENT_VERSION: ARRIVAL_CONSENT_VERSION, WALK_CONSENT_VERSION: WALK_CONSENT_VERSION
    };
    return;
  }

  window.setInterval(tick, 400);
  tick();
})();
