import { estimate, dateRange } from './delivery-engine.mjs';
import { count as funnelCount } from './funnel.js';

const ASSISTANT_STEPS = new Set(['chat-open', 'chat-chip', 'chat-ai', 'chat-mail']);
function defaultMeasure(step) {
  if (!ASSISTANT_STEPS.has(step)) return;
  const page = String(globalThis.location?.pathname || '').replace(/^\/de(?=\/|$)/, '').replace(/\/+$/, '').toLowerCase();
  if (page.startsWith('/product-page/')) funnelCount(step, page);
}

const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC_MAP[c]);

function normalizePath(pathname) {
  return String(pathname || '').replace(/\/+$/, '');
}

export function extractSlugFromPath(pathname) {
  const m = /^\/de\/product-page\/([^/?#]+)$/i.exec(normalizePath(pathname));
  if (m) return decodeURIComponent(m[1]).toLowerCase();
  const mEn = /^\/product-page\/([^/?#]+)$/i.exec(normalizePath(pathname));
  return mEn ? decodeURIComponent(mEn[1]).toLowerCase() : '';
}

export function resolveAssistantTarget({ pathname = '', productId = '', german = false, config = null } = {}) {
  if (!german || !config || config.enabled !== true || !config.products) return null;
  const slug = extractSlugFromPath(pathname);
  if (slug && config.products[slug]) {
    return { slug, ...config.products[slug] };
  }
  if (productId) {
    for (const [entrySlug, info] of Object.entries(config.products)) {
      if (info?.productId === productId) return { slug: entrySlug, ...info };
    }
  }
  return null;
}

function liveDeliveryNote({ family, format, deliveryRoutes }) {
  if (format === 'digital') {
    return 'Digitale Datei: kein Versand – JPG und PDF kommen per E-Mail, in der Regel innerhalb von 24 Stunden nach Zahlung.';
  }
  if (deliveryRoutes) {
    try {
      const productStub = {
        id:
          family === 'tree'
            ? (format === 'framed' ? 'berlin-tree-framed' : 'berlin-tree-poster')
            : family === '1979'
              ? `ys1979${format === 'framed' ? '-framed' : format === 'canvas' ? '-canvas' : ''}`
              : family === 'house'
                ? 'yshouse'
                : `ys${format === 'framed' ? '-framed' : format === 'canvas' ? '-canvas' : ''}`,
        nativeProductType: 'physical',
        typeLine: 'PERSONALISED PRINT',
      };
      const res = estimate(productStub, { format }, deliveryRoutes);
      if (res && !res.expired && !res.digital && !res.unsupported) {
        const range = dateRange(res.earliest, res.latest, true);
        const xmas = res.christmas
          ? (format === 'framed' || format === 'canvas'
              ? 'Richtwert für Weihnachten in Deutschland: Bestellung bis 8. Dezember (Schätzung, keine Garantie).'
              : 'Richtwert für Weihnachten in Deutschland: Bestellung bis 15. Dezember (Schätzung, keine Garantie).')
          : 'Eine Lieferung vor Weihnachten wird laut aktueller Laufzeit nicht mehr erwartet (nur unverbindliche Schätzung).';
        return `Aktuelle Schätzung für Deutschland: ${range} (inkl. 8-Stunden-Textprüfung nach der Bestellung). ${xmas} Versand nach DE ist kostenlos.`;
      }
    } catch {
      // Fall through to deterministic copy
    }
  }
  if (format === 'framed' || format === 'canvas') {
    return 'Geschätzte Lieferzeit in Deutschland: ca. 5–8 Werktage (inkl. 8-Stunden-Textprüfung). Weihnachtsschätzung DE: bis 8. Dezember bestellen (keine Garantie). Kostenloser Versand.';
  }
  return 'Geschätzte Lieferzeit in Deutschland: ca. 3–5 Werktage (inkl. 8-Stunden-Textprüfung). Weihnachtsschätzung DE: bis 15. Dezember bestellen (keine Garantie). Kostenloser Versand.';
}

export function buildQuickChips({ family, format, deliveryRoutes }) {
  const deliveryAnswer = liveDeliveryNote({ family, format, deliveryRoutes });

  const commonTail = [
    {
      id: `${family}-text-check`,
      label: 'Tippfehler nach Bestellung?',
      answerDe:
        'Nach der Bestellung eines gedruckten Exemplars bekommst du eine Prüf-E-Mail („Bitte kurz prüfen“) mit der Vorschau. Der Druck startet erst nach 8 Stunden – bis dahin kannst du einfach auf die Mail antworten.',
    },
    {
      id: `${family}-payment-returns`,
      label: 'Zahlung & Widerruf',
      answerDe:
        'Zahlung per Karte, PayPal oder Klarna; Versand nach Deutschland ist kostenlos. Physische personalisierte Drucke haben kein 14-tägiges Widerrufsrecht (§ 312g Abs. 2 Nr. 1 BGB), fehlerhafte Drucke werden kostenlos ersetzt. Bei digitalen Dateien gilt das 14-tägige Widerrufsrecht bis zur Bereitstellung.',
    },
  ];

  if (family === '1928') {
    return [
      { id: '1928-delivery', label: 'Lieferzeit & Weihnachten', answerDe: deliveryAnswer },
      {
        id: '1928-sizes-prices',
        label: 'Größen, Farben & Preise',
        answerDe:
          'Poster (30 × 40 cm / 45 × 60 cm): 29,90 €–69,90 € (Classic, Premium, Museum-Quality).\nGerahmt (Schwarz, Weiß, Naturholz): 69,90 €–139,90 €.\nLeinwand (2 cm Holzrahmen): 69,90 € / 94,90 €.\nDigital (JPG + PDF, 300 ppi): 14,90 €.\nFarbthemes: Sepia, Schwarzweiß, Creme, Blau, Dunkel.',
      },
      {
        id: '1928-multi',
        label: '2 oder 3 Adressen kombinieren',
        answerDe:
          'Über „Wie viele Adressen?“ kannst du bis zu 3 Berliner Orte auf einem einzigen Druck kombinieren („Mehrere Berliner Adressen 1928“, Poster ab 54,90 €, digital 24,90 €). Deine Hausnummer wird nie gedruckt.',
      },
      ...commonTail,
    ];
  }

  if (family === '1979') {
    return [
      {
        id: '1979-coverage',
        label: 'Welche Adressen sind 1979 drauf?',
        answerDe:
          'Die Mai-1979-Befliegung deckt ganz West-Berlin sowie einen schmalen Streifen von Ost-Berlin direkt an der Mauer (z. B. Pariser Platz) ab. Weiter östlich gibt es kein 1979-Foto – dort passt mein berlinweites 1928-Poster.',
      },
      { id: '1979-delivery', label: 'Lieferzeit & Weihnachten', answerDe: deliveryAnswer },
      {
        id: '1979-sizes-themes',
        label: 'Größen, Farbthemes & Preise',
        answerDe:
          'Poster (30 × 40 / 45 × 60 cm): 29,90 €–69,90 €.\nGerahmt (Schwarz, Weiß, Naturholz): 69,90 €–139,90 €.\nLeinwand: 69,90 € / 94,90 €.\nDigital (JPG + PDF, 300 ppi): 14,90 €.\nFarbthemes: Eisblau, Gebrochenes Weiß, Warmes Leinen, Nachtblau.',
      },
      ...commonTail,
    ];
  }

  if (family === 'house') {
    return [
      {
        id: 'house-views',
        label: 'Was zeigen die 4 Bilder?',
        answerDe:
          'Du siehst dein Haus heute groß von oben sowie darunter 1928, die Schadenskarte von 1945 und 1953 – plus einen kurzen Satz aus den alten Karten („eingetragen“), deine Adresse, den Ortsteil und optional eine eigene Zeile.',
      },
      {
        id: 'house-coverage',
        label: 'Welche Adressen gehen (1945)?',
        answerDe:
          'Die 1945-Schadenskarte umfasst ein ca. 13 × 10 km großes Innenstadt-Blatt (grob S-Bahn-Ring außer Ostende um Ostkreuz, plus Westend und ein Randstreifen im Norden/Süden). Außerhalb davon bietet die Seite mein berlinweites 1928-Poster an.',
      },
      { id: 'house-delivery', label: 'Lieferzeit & Weihnachten', answerDe: deliveryAnswer },
      {
        id: 'house-prices',
        label: 'Größen, Papier & Preise',
        answerDe:
          'Poster 30 × 40 cm: 29,90 € (Classic), 34,90 € (Premium), 49,90 € (Museum-Quality).\nPoster 45 × 60 cm: 44,90 € / 47,90 € / 69,90 €.\nDigitale Datei (JPG + PDF): 14,90 €.\nDas Design ist fest, eine Farbauswahl gibt es nicht.',
      },
      ...commonTail,
    ];
  }

  // tree
  return [
    {
      id: 'tree-ownership',
      label: 'Gehört mir der Baum?',
      answerDe:
        'Nein. Der Druck ist ein persönliches Erinnerungsstück an einen Baum aus dem öffentlichen Berliner Baumkataster. Du erhältst kein Eigentum, keine Patenschaft und kein anderes Recht am Baum – er steht auf öffentlichem Grund (Bezirksamt) und es darf nichts daran befestigt werden (AGB, Abschnitt 6b).',
    },
    {
      id: 'tree-single-sale',
      label: 'Einzelverkauf & 48-Std.-Reservierung',
      answerDe:
        'Jeder Baum kommt nur auf eine einzige Bestellung (über alle Formate hinweg). Beim Hinzufügen zum Warenkorb oder per E-Mail-Merken ist er 48 Stunden reserviert; nach Kauf verschwindet er aus der Suche.',
    },
    { id: 'tree-delivery', label: 'Lieferzeit & Weihnachten', answerDe: deliveryAnswer },
    {
      id: 'tree-prices',
      label: 'Größe, Farben & Preise',
      answerDe:
        'Alle Varianten sind 30 × 40 cm: Druck ohne Rahmen 29,90 €–49,90 €, gerahmt (Schwarz, Weiß oder Naturholz) 69,90 € (Premium) / 99,90 € (Fine Art), digitale Datei (JPG + PDF) 14,90 €.\nFarbthemes: Dunkelgrün oder Creme.',
    },
    ...commonTail,
  ];
}

export function mountDeProductAssistant({
  shadowRoot,
  cssHref,
  getContext,
  config,
  deliveryRoutes = null,
  measure = defaultMeasure,
  fetchImpl = globalThis.fetch,
}) {
  if (!shadowRoot || !config) return null;

  let cssLink = shadowRoot.querySelector('link[data-bw-da-css]');
  if (cssHref && !cssLink) {
    cssLink = document.createElement('link');
    cssLink.rel = 'stylesheet';
    cssLink.href = cssHref;
    cssLink.dataset.bwDaCss = '1';
    shadowRoot.prepend(cssLink);
  }

  let root = [...shadowRoot.children].find((n) => n.classList?.contains('bw-da-root'));
  if (!root) {
    root = document.createElement('div');
    root.className = 'bw-da-root';
    root.hidden = true;
    shadowRoot.append(root);
  }

  const state = {
    open: false,
    openedAtMs: 0,
    sessionToken: '',
    aiAvailable: true,
    aiConsent: false,
    contactConsent: false,
    showContact: false,
    remainingTurns: 6,
    busyChat: false,
    busyContact: false,
    lastTopicTag: 'other',
    lastQuestion: '',
    history: [],
    messages: [],
    activeChipId: '',
    chatError: '',
    contactError: '',
    contactSuccess: '',
    currentTarget: null,
  };

  function syncViewportFlags() {
    const buyBarOpen = Boolean(shadowRoot.querySelector('.buy-bar:not([hidden])'));
    const cartOpen = Boolean(shadowRoot.querySelector('dialog.drawer[open]'));
    root.dataset.buyBarOpen = buyBarOpen ? 'true' : 'false';
    root.dataset.cartDrawerOpen = cartOpen ? 'true' : 'false';
    root.dataset.panelOpen = state.open ? 'true' : 'false';
  }

  const observer = typeof MutationObserver === 'function'
    ? new MutationObserver(() => syncViewportFlags())
    : null;
  observer?.observe(shadowRoot, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] });

  async function ensureSession() {
    if (state.sessionToken) return state.sessionToken;
    const res = await fetchImpl(config.endpoint, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.sessionToken) {
      state.sessionToken = data.sessionToken;
      state.aiAvailable = data.aiAvailable !== false;
    } else {
      state.aiAvailable = false;
    }
    return state.sessionToken;
  }

  function render() {
    const target = resolveAssistantTarget({ ...(getContext?.() || {}), config });
    state.currentTarget = target;
    if (!target) {
      root.hidden = true;
      return;
    }
    root.hidden = false;
    syncViewportFlags();

    const chips = buildQuickChips({ family: target.family, format: target.format, deliveryRoutes });
    const privacyHref = esc(config.privacyUrl || 'https://www.walkofberlin.com/privacy-policy');

    const chatLocked = state.busyChat || state.remainingTurns <= 0;
    root.innerHTML = `
      <button type="button" class="bw-da-launcher" data-da-open ${state.open ? 'hidden' : ''} aria-expanded="${state.open ? 'true' : 'false'}" aria-label="Produktassistent öffnen: Frage zum Druck?">
        <span class="bw-da-launcher-dot" aria-hidden="true"></span>
        <span>Frage zum Druck?</span>
      </button>
      <section class="bw-da-panel" role="dialog" aria-label="Produktassistent" ${state.animateIn ? 'data-anim="in"' : ''} ${state.open ? '' : 'hidden'}>
        <header class="bw-da-head">
          <div class="bw-da-title-wrap">
            <h2 class="bw-da-title">Fragen zum Druck</h2>
          </div>
          <button type="button" class="bw-da-close" data-da-close aria-label="Assistent schließen">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
          </button>
          <span class="bw-da-ai-badge">KI-Produktassistent · kein Live-Chat mit Yusuf</span>
        </header>
        <div class="bw-da-body">
          <div class="bw-da-chips" role="group" aria-label="Schnellfragen">
            ${chips.map((c) => `<button type="button" class="bw-da-chip" data-da-chip="${esc(c.id)}" aria-pressed="${state.activeChipId === c.id ? 'true' : 'false'}">${esc(c.label)}</button>`).join('')}
          </div>
          ${state.messages.length ? `
            <div class="bw-da-thread" aria-live="polite">
              ${state.messages.map((m) => `
                <div class="bw-da-msg ${m.role === 'user' ? 'bw-da-msg-user' : 'bw-da-msg-bot'}">
                  <div>${esc(m.text)}</div>
                  ${m.needsHuman ? '<div class="bw-da-msg-note">Du kannst deine Frage unten direkt an Yusuf senden.</div>' : ''}
                </div>
              `).join('')}
              ${state.busyChat ? '<div class="bw-da-msg bw-da-msg-bot bw-da-typing" aria-label="Antwort wird geschrieben"><span></span><span></span><span></span></div>' : ''}
            </div>
          ` : ''}
          ${state.showContact ? `
            <div class="bw-da-contact-box">
              <p class="bw-da-sec-label">Nachricht an Yusuf</p>
              ${state.contactSuccess ? `<p class="bw-da-status" role="status">${esc(state.contactSuccess)}</p>` : `
                <form class="bw-da-field-stack" data-da-contact-form>
                  <input type="text" name="website" class="bw-da-hp" tabindex="-1" autocomplete="off" aria-hidden="true">
                  <input type="email" class="bw-da-input" data-da-contact-email maxlength="254" autocomplete="email" placeholder="Deine E-Mail-Adresse" required aria-label="Deine E-Mail-Adresse">
                  <textarea class="bw-da-textarea" data-da-contact-msg maxlength="1000" placeholder="Wobei kann Yusuf dir helfen?" required aria-label="Deine Frage an Yusuf">${esc(state.lastQuestion)}</textarea>
                  <label class="bw-da-consent">
                    <input type="checkbox" data-da-contact-consent ${state.contactConsent ? 'checked' : ''}>
                    <span>Einverstanden, dass meine E-Mail und Frage an <strong>info@walkofberlin.com</strong> gesendet werden (<a href="${privacyHref}" target="_blank" rel="noopener">Datenschutz</a>).</span>
                  </label>
                  <button type="submit" class="bw-da-submit" ${state.busyContact ? 'disabled' : ''}>${state.busyContact ? 'Wird gesendet…' : 'An Yusuf senden'}</button>
                  ${state.contactError ? `<p class="bw-da-status" data-kind="error" role="alert">${esc(state.contactError)}</p>` : ''}
                </form>
              `}
            </div>
          ` : ''}
        </div>
        <footer class="bw-da-foot bw-da-ai-box">
          ${state.chatError ? `<p class="bw-da-status" data-kind="error" role="alert">${esc(state.chatError)}</p>` : ''}
          ${state.showContact ? '' : `
            <form class="bw-da-composer" data-da-chat-form>
              <input type="text" class="bw-da-input" data-da-chat-input maxlength="500" placeholder="Eigene Frage stellen…" value="" ${chatLocked ? 'disabled' : ''} aria-label="Eigene Frage an den KI-Assistenten">
              <button type="submit" class="bw-da-send" ${chatLocked ? 'disabled' : ''} aria-label="Fragen">
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
            </form>
            <label class="bw-da-consent" ${state.aiConsent ? 'data-compact="true"' : ''}>
              <input type="checkbox" data-da-ai-consent ${state.aiConsent ? 'checked' : ''}>
              ${state.aiConsent
                ? `<span>KI-Antworten über Anthropic · <a href="${privacyHref}" target="_blank" rel="noopener">Datenschutz</a></span>`
                : `<span>Ich bin einverstanden, dass meine Frage zur Beantwortung an Anthropic (KI) geht. Bitte keine Bestellnummern, Adressen oder Zahlungsdaten. <a href="${privacyHref}" target="_blank" rel="noopener">Datenschutz</a></span>`}
            </label>
          `}
          <div class="bw-da-meta-row">
            <span>${state.showContact ? 'Antwort per E-Mail von Yusuf' : `Noch ${state.remainingTurns} KI-Fragen`}</span>
            <button type="button" class="bw-da-link" data-da-toggle-contact>${state.showContact ? '← Zurück zur KI' : 'Yusuf schreiben →'}</button>
          </div>
        </footer>
      </section>
    `;

    state.animateIn = false;
    const bodyEl = root.querySelector('.bw-da-body');
    if (bodyEl && (state.messages.length || state.showContact)) {
      bodyEl.scrollTop = bodyEl.scrollHeight;
    }
  }

  root.addEventListener('click', (event) => {
    const openBtn = event.target.closest?.('[data-da-open]');
    if (openBtn) {
      state.open = true;
      state.animateIn = true;
      state.openedAtMs = Date.now();
      measure('chat-open');
      render();
      root.querySelector('[data-da-close]')?.focus();
      void ensureSession().catch(() => {});
      return;
    }
    if (event.target.closest?.('[data-da-close]')) {
      state.open = false;
      render();
      root.querySelector('[data-da-open]')?.focus();
      return;
    }
    const chipBtn = event.target.closest?.('[data-da-chip]');
    if (chipBtn) {
      const target = state.currentTarget;
      const chips = target ? buildQuickChips({ family: target.family, format: target.format, deliveryRoutes }) : [];
      const found = chips.find((c) => c.id === chipBtn.dataset.daChip);
      if (found) {
        state.activeChipId = found.id;
        state.messages.push({ role: 'user', text: found.label });
        state.messages.push({ role: 'assistant', text: found.answerDe, needsHuman: false });
        measure('chat-chip');
        render();
      }
      return;
    }
    if (event.target.closest?.('[data-da-toggle-contact]')) {
      state.showContact = !state.showContact;
      state.contactError = '';
      render();
    }
  });

  root.addEventListener('change', (event) => {
    if (event.target.matches?.('[data-da-ai-consent]')) {
      state.aiConsent = event.target.checked;
      state.chatError = '';
    } else if (event.target.matches?.('[data-da-contact-consent]')) {
      state.contactConsent = event.target.checked;
      state.contactError = '';
    }
  });

  root.addEventListener('submit', async (event) => {
    if (event.target.matches?.('[data-da-chat-form]')) {
      event.preventDefault();
      const input = root.querySelector('[data-da-chat-input]');
      const question = String(input?.value || '').trim();
      if (question.length < 2) {
        state.chatError = 'Bitte gib eine kurze Frage ein.';
        render();
        return;
      }
      if (!state.aiConsent) {
        state.chatError = 'Bitte bestätige zuerst das Einverständnis für die KI-Antwort.';
        render();
        return;
      }
      state.chatError = '';
      state.lastQuestion = question;
      state.busyChat = true;
      state.messages.push({ role: 'user', text: question });
      render();

      try {
        const token = await ensureSession();
        const target = state.currentTarget;
        const res = await fetchImpl(config.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'X-Store-Assistant-Session': token } : {}),
          },
          body: JSON.stringify({
            action: 'chat',
            aiConsent: true,
            productFamily: target.family,
            format: target.format,
            message: question,
            history: state.history.slice(-4),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          state.chatError = data.error || 'Gerade nicht verfügbar – schreib Yusuf gern direkt unten.';
          if (data.needsHuman) state.showContact = true;
        } else {
          state.messages.push({ role: 'assistant', text: data.answer_de, needsHuman: Boolean(data.needs_human) });
          state.history.push({ role: 'user', text: question }, { role: 'assistant', text: data.answer_de });
          state.lastTopicTag = data.topic_tag || 'other';
          if (Number.isInteger(data.remaining_turns)) state.remainingTurns = data.remaining_turns;
          if (data.needs_human) state.showContact = true;
          measure('chat-ai');
        }
      } catch {
        state.chatError = 'Verbindungsfehler. Schreib Yusuf gern direkt über das Formular.';
        state.showContact = true;
      } finally {
        state.busyChat = false;
        render();
      }
      return;
    }

    if (event.target.matches?.('[data-da-contact-form]')) {
      event.preventDefault();
      const email = String(root.querySelector('[data-da-contact-email]')?.value || '').trim();
      const msg = String(root.querySelector('[data-da-contact-msg]')?.value || '').trim();
      const hp = String(root.querySelector('input[name="website"]')?.value || '');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        state.contactError = 'Bitte gib eine gültige E-Mail-Adresse ein.';
        render();
        return;
      }
      if (msg.length < 5) {
        state.contactError = 'Bitte schreib mindestens ein paar Wörter zu deiner Frage.';
        render();
        return;
      }
      if (!state.contactConsent) {
        state.contactError = 'Bitte bestätige die Übermittlung an info@walkofberlin.com.';
        render();
        return;
      }

      state.contactError = '';
      state.busyContact = true;
      render();
      try {
        const token = await ensureSession();
        const target = state.currentTarget;
        const res = await fetchImpl(config.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'X-Store-Assistant-Session': token } : {}),
          },
          body: JSON.stringify({
            action: 'contact',
            contactConsent: true,
            productFamily: target.family,
            format: target.format,
            email,
            message: msg,
            pageUrl: globalThis.location?.href || '',
            topicTag: state.lastTopicTag,
            website: hp,
            openedAtMs: state.openedAtMs || Date.now(),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          state.contactError = data.error || 'Senden fehlgeschlagen. Schreib gern an info@walkofberlin.com.';
        } else {
          state.contactSuccess = data.message || 'Danke! Deine Frage ist direkt bei Yusuf.';
          measure('chat-mail');
        }
      } catch {
        state.contactError = 'Verbindungsfehler. Schreib bitte direkt an info@walkofberlin.com.';
      } finally {
        state.busyContact = false;
        render();
      }
    }
  });

  render();
  return {
    root,
    cssLink,
    sync: render,
    openPanel() {
      state.open = true;
      state.animateIn = true;
      state.openedAtMs = Date.now();
      measure('chat-open'); // the first open comes from the storefront launcher through here (7 Dec 2026: it was never counted)
      render();
      void ensureSession().catch(() => {});
    },
    destroy() {
      observer?.disconnect();
      root.remove();
    },
  };
}
