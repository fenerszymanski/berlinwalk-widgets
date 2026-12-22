/* Two-button email box on the result screen (22 Dec 2026). Off unless mail-box.json answers {"on": true}; missing, unreadable or
   anything else leaves the result screen exactly as it was. Button P sends only the Door Card (one service email). Button L also
   orders the weekly letter (double opt-in in that email). Enter sends P. No cookie, no storage; counters carry no address. */
(function () {
  'use strict';
  var ENDPOINT = 'https://app.berlinwalk.com/api/download-lead?action=previewSubmit';
  var COUNT_MESSAGE = 'bw-berghain-bouncer-count';
  var CONSENT_METHOD = 'letter_button_with_doi_in_first_email';
  var CONSENT_VERSION = 'bouncer-door-card-letter-v1-2026-12-22';
  /* The registered sentence, word for word (server: bouncer-card.js). */
  var CONSENT_TEXT = 'With the first button you also get Walk of Berlin Weekly, my Monday letter about Berlin, and occasional offers from my store and my tours by email. You confirm this in the first email and can unsubscribe at any time. More in the Privacy Policy.';
  var PRIVACY_URL = 'https://www.walkofberlin.com/privacy-policy';
  var HEADING = { rejected: 'Not tonight? Take the Door Card with you.', passed: 'You are in. Keep the Door Card for the real queue.' };
  var SENT_L = 'Sent. Open the email and confirm the letter with one click. Only then will you get it.';
  var SENT_P = 'Sent. Check your inbox.';
  var SENT_NO_LETTER = 'Sent. Check your inbox. The letter is not on.';
  var BAD_EMAIL = 'Please enter a valid email address.';
  var TOO_MANY = 'Too many tries. Please try again later.';
  var FAILED = 'I could not send it just now. Please try again in a minute.';
  var openedAt = new Date().toISOString();
  var on = false, result = '', box = null, sending = false, counted = {};

  function isQa() { return typeof window.bwBouncerIsQa === 'function' && window.bwBouncerIsQa(); }
  /* The page counter lives on the parent page (walkofberlin.com): this frame's own origin is not accepted by it. */
  function count(step) {
    if (counted[step] || isQa() || !window.parent || window.parent === window) return;
    counted[step] = true;
    var origin = typeof window.bwBouncerParentOrigin === 'function' ? window.bwBouncerParentOrigin() : '';
    try { window.parent.postMessage({ type: COUNT_MESSAGE, step: step }, origin || '*'); } catch (error) { /* counting is optional */ }
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function build() {
    var container = document.getElementById('result-container');
    var backup = container.querySelector('.backup-choice');
    var actions = container.querySelector('.action-row');
    box = el('form', 'mail-box');
    box.noValidate = true;
    box.setAttribute('aria-labelledby', 'mail-box-title');
    var title = el('h3', 'mail-box-title'); title.id = 'mail-box-title';
    var sub = el('p', 'mail-box-sub', 'I email you the Berghain Door Card, free. You decide if anything follows.');
    var fields = el('div', 'mail-box-fields');
    var label = el('label', 'bw-visually-hidden', 'Your email address'); label.htmlFor = 'mail-box-email';
    var input = el('input', 'mail-box-input'); input.id = 'mail-box-email'; input.type = 'email'; input.name = 'email';
    input.autocomplete = 'email'; input.placeholder = 'Your email address'; input.enterKeyHint = 'send';
    var trap = el('input', 'mail-box-trap'); trap.type = 'text'; trap.name = 'website'; trap.tabIndex = -1; trap.autocomplete = 'off'; trap.setAttribute('aria-hidden', 'true');
    var letter = el('button', 'mail-box-btn mail-box-letter', 'Send the card + my weekly Berlin letter'); letter.type = 'button';
    var card = el('button', 'mail-box-btn mail-box-card', 'Send only the card'); card.type = 'button';
    var consent = el('p', 'mail-box-consent');
    var cut = CONSENT_TEXT.lastIndexOf('Privacy Policy');
    var link = el('a', '', 'Privacy Policy'); link.href = PRIVACY_URL; link.target = '_blank'; link.rel = 'noopener';
    consent.append(CONSENT_TEXT.slice(0, cut), link, CONSENT_TEXT.slice(cut + 'Privacy Policy'.length));
    fields.append(label, input, trap, letter, card, consent);
    var status = el('p', 'mail-box-status'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
    box.append(title, sub, fields, status);
    letter.addEventListener('click', function () { send(true); });
    card.addEventListener('click', function () { send(false); });
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') { event.preventDefault(); if (!event.repeat) send(false); }
    });
    /* The server ignores a form older than a day: a tab left open overnight starts anew. */
    input.addEventListener('focus', function () { if (Date.now() - Date.parse(openedAt) > 12 * 3600 * 1000) openedAt = new Date().toISOString(); });
    box.addEventListener('submit', function (event) { event.preventDefault(); });
    /* Result, then share and replay, then the box; card art and door stats follow below and the screen scrolls. */
    backup.after(actions);
    actions.after(box);
    document.getElementById('bw-bouncer-sim').classList.add('has-mailbox');
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting && entry.intersectionRatio >= 0.5; })) { observer.disconnect(); count('mailbox-seen'); }
      }, { threshold: [0.5] });
      observer.observe(box.querySelector('.mail-box-title').parentNode);
    } else {
      count('mailbox-seen');
    }
  }

  function status(text, state) {
    var node = box.querySelector('.mail-box-status');
    node.textContent = text;
    box.dataset.state = state;
  }

  function busy(value) {
    sending = value;
    var buttons = box.querySelectorAll('.mail-box-btn');
    for (var i = 0; i < buttons.length; i += 1) buttons[i].disabled = value;
  }

  function send(withLetter) {
    if (sending || /^sent/.test(box.dataset.state || '')) return;
    var input = box.querySelector('.mail-box-input');
    var email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { status(BAD_EMAIL, 'error'); input.focus(); return; }
    var kind = withLetter ? 'mailletter' : 'mailcard';
    count(kind + '-try');
    busy(true);
    status('Sending...', 'wait');
    var body = {
      assetId: 'bouncer-door-card', email: email, result: result, pagePath: '/games/berghain-bouncer',
      consent: withLetter, website: box.querySelector('.mail-box-trap').value,
      startedAt: openedAt, submittedAt: new Date().toISOString(), qa: isQa()
    };
    if (withLetter) { body.consentMethod = CONSENT_METHOD; body.consentVersion = CONSENT_VERSION; body.consentText = CONSENT_TEXT; }
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 20000) : 0;
    window.fetch(ENDPOINT, {
      method: 'POST', mode: 'cors', credentials: 'omit', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body), signal: controller ? controller.signal : undefined
    }).then(function (response) {
      return response.json().catch(function () { return null; }).then(function (data) {
        if (!response.ok || !data || data.ok !== true) {
          status(response.status === 429 ? TOO_MANY : (response.status === 400 ? BAD_EMAIL : FAILED), 'error');
          return;
        }
        if (withLetter && data.marketing === 'failed') { status(SENT_NO_LETTER, 'sent-card'); return; }
        count(kind + '-ok');
        status(withLetter ? SENT_L : SENT_P, withLetter ? 'sent-letter' : 'sent-card');
      });
    }).catch(function () {
      status(FAILED, 'error');
    }).then(function () {
      if (timer) clearTimeout(timer);
      busy(false);
    });
  }

  function paint() {
    if (!on || !result) return;
    if (!box) build();
    box.querySelector('.mail-box-title').textContent = HEADING[result];
    document.getElementById('result-container').scrollTop = 0;
  }

  window.BWBouncerMailBox = {
    result: function (passed) { openedAt = new Date().toISOString(); result = passed ? 'passed' : 'rejected'; paint(); },
    /* A new run: nothing to show until it ends. */
    reset: function () { result = ''; }
  };

  window.fetch('mail-box.json', { cache: 'no-store' }).then(function (response) {
    return response.ok ? response.json() : null;
  }).then(function (data) {
    if (data && data.on === true) { on = true; paint(); }
  }).catch(function () { /* off */ });
})();
