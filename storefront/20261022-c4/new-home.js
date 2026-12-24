// "New home in Berlin" collection view (19 Dec 2026, local candidate; idea from The House Portrait's moving-house and estate-agent pages,
// output/research/pod-brands-20261219/OZET_TR.md). Opens at /category/all-products?newhome=1 (DE: /de/...). A collection value after ?collection= would need an
// entry in js/store-navigation.js (resolveStoreRoute answers "This collection is not available" for unknown values), so, like ?bahnliebe=, this view has its own parameter.
//
// Nothing here prices or promises anything: prices come from the live catalogue rows the store already holds, every claim below is one the product pages already make
// (the 1928 text: "Type your address in Berlin and see your street from above in 1928, the way a survey plane photographed it, with the same spot today right below it";
// "The 1928 photographs cover almost all of Berlin"), no delivery date, no offer, no seasonal wording.
// The intro text was approved by Yusuf on 19 Dec 2026 ("Evet, yayına al"): the flag is on and the yellow draft ribbon is gone.
export const NEW_HOME_APPROVED = true;
// 19 Dec 2026 (Yusuf: "soru işaretleri ... nerede varsa"): the arrow after a tile name is drawn, like design2.js NE_ARROW_SVG; Wobby and Arial have no ↗ glyph.
const NH_ARROW = '<svg viewBox="0 0 12 12" width=".55em" height=".55em" aria-hidden="true" focusable="false" style="overflow:visible"><path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const NEW_HOME_PARAM = 'newhome';
export const NEW_HOME_BASE = '/newhome';   // counter paths: /newhome/step-<name> (view, entry, p-<product>, agent-mail), same contract as every other step
export const NEW_HOME_AGENT_EMAIL = 'info@walkofberlin.com';
export const NEW_HOME_PRODUCTS = Object.freeze(['ys', 'ys1979', 'yshouse', 'yszuhause', 'berlin-tree-poster', 'my-line', 'berlin-street-sign']);   // the lead print first
const FROM = new Set(['ys', 'ys1979', 'yshouse', 'yszuhause', 'my-line']);   // products that sell in several sizes or formats: the tile shows the catalogue price with "From"; the tree print (framed) and the sign have one price

export const NEW_HOME_TEXT = Object.freeze({
  en: {
    title: 'New home in Berlin', back: 'Store', entry: 'Moving in or moving out? New home in Berlin',
    intro: [
      'A move starts with an address, so I start there too. I make prints from aerial photographs of Berlin taken in 1928: type your address and you see your street from above, the way a survey plane photographed it, with the same spot today right below it.',
      'The photographs cover almost all of Berlin, and the preview shows your print before you add it to your cart. My advice: begin with the flat you are moving into, or the one you are leaving.',
    ],
    occasionsLabel: 'Choose your moment',
    occasions: [
      ['first', 'Your first flat', 'Most Berlin Altbau blocks were already standing in 1928, so you can often find your own courtyard.', 'Find your street'],
      ['together', 'Moving in together', 'Your place or mine? The route between your two old flats, as a print for the new one.', 'Design your route'],
      ['leaving', 'Leaving Berlin', 'The street, the line you always took, a tree you passed every morning. Pick the one that is yours.', 'Find your tree'],
    ],
    leadKicker: 'Start here', leadName: 'Your street in 1928', leadText: 'Your address then and now, at the same scale. The preview starts with your address.', leadCta: 'Find your street',
    moreTitle: 'More prints for a new address',
    names: {ys1979: 'West Berlin in 1979', yshouse: 'What These Walls Have Seen', yszuhause: 'Our Home in Berlin', 'berlin-tree-poster': 'Your Berlin Tree, framed', 'my-line': 'My Line', 'berlin-street-sign': 'Berlin street sign with your name'},
    captions: {ys1979: 'Your street from above', yshouse: 'One house, four images', yszuhause: 'Your address on a Berlin map', 'berlin-tree-poster': 'The tree you know, in print', 'my-line': 'The line between your two homes', 'berlin-street-sign': 'Your name on aluminium'},
    from: 'From ',
    agentsTitle: 'For estate agents and property managers',
    agentsText: 'A handover gift idea: the street of the sold flat, photographed from above in 1928, with the same spot today below it. If you would like to see how that could work for your handovers, write to me.',
    agentsCta: 'Write to me', agentsSubject: 'Handover gift idea for estate agents and property managers',
    unavailable: 'This collection is not available right now.',
  },
  de: {
    title: 'Neues Zuhause in Berlin', back: 'Shop', entry: 'Umzug? Neues Zuhause in Berlin',
    intro: [
      'Ein Umzug beginnt mit einer Adresse, deshalb fange ich auch damit an. Ich mache Drucke aus Luftbildern von Berlin aus dem Jahr 1928: Gib deine Adresse ein und du siehst deine Straße von oben, so wie ein Vermessungsflugzeug sie fotografiert hat, mit derselben Stelle heute direkt darunter.',
      'Die Aufnahmen decken fast ganz Berlin ab, und die Vorschau zeigt dir deinen Druck, bevor du ihn in den Warenkorb legst. Mein Rat: Fang mit der Wohnung an, in die du ziehst, oder mit der, die du verlässt.',
    ],
    occasionsLabel: 'Wähle deinen Anlass',
    occasions: [
      ['first', 'Deine erste Wohnung', 'Die meisten Berliner Altbauten standen 1928 schon, deshalb findest du oft deinen eigenen Hinterhof.', 'Straße finden'],
      ['together', 'Zusammenziehen', 'Zu dir oder zu mir? Die Strecke zwischen euren zwei alten Wohnungen als Druck für die neue.', 'Strecke gestalten'],
      ['leaving', 'Berlin verlassen', 'Die Straße, deine Bahnlinie, ein Baum, an dem du jeden Morgen vorbeikamst. Such dir deins aus.', 'Baum finden'],
    ],
    leadKicker: 'Hier anfangen', leadName: 'Deine Straße um 1928', leadText: 'Deine Adresse damals und heute, im gleichen Maßstab. Die Vorschau beginnt mit deiner Adresse.', leadCta: 'Straße finden',
    moreTitle: 'Mehr Drucke für eine neue Adresse',
    names: {ys1979: 'West-Berlin 1979', yshouse: 'What These Walls Have Seen', yszuhause: 'Unser Zuhause in Berlin', 'berlin-tree-poster': 'Dein Berliner Baum, gerahmt', 'my-line': 'My Line', 'berlin-street-sign': 'Berliner Straßenschild mit deinem Namen'},
    captions: {ys1979: 'Deine Straße aus der Luft', yshouse: 'Ein Haus, vier Aufnahmen', yszuhause: 'Deine Adresse auf der Berlin-Karte', 'berlin-tree-poster': 'Der Baum, den du kennst, als Druck', 'my-line': 'Die Strecke zwischen euren Wohnungen', 'berlin-street-sign': 'Dein Name auf Aluminium'},
    from: 'Ab ',
    agentsTitle: 'Für Makler und Hausverwaltungen',
    agentsText: 'Eine Idee für die Übergabe: die Straße der verkauften Wohnung, 1928 von oben fotografiert, mit derselben Stelle heute darunter. Wenn Sie sehen möchten, wie das für Ihre Übergaben aussehen könnte, schreiben Sie mir.',
    agentsCta: 'Schreib mir', agentsSubject: 'Übergabe-Geschenk für Makler und Hausverwaltungen',
    unavailable: 'Diese Auswahl ist gerade nicht verfügbar.',
  },
});
export const newHomeText = de => NEW_HOME_TEXT[de ? 'de' : 'en'];
export const isNewHomeView = search => new URLSearchParams(search || '').get(NEW_HOME_PARAM) === '1';
export const agentMailto = de => 'mailto:' + NEW_HOME_AGENT_EMAIL + '?subject=' + encodeURIComponent(newHomeText(de).agentsSubject);
export const newHomePath = name => NEW_HOME_BASE + '/step-' + name;
export const newHomeEntryHtml = (esc, href, de, hidden) => '<p class="nh-entry" data-nh-entry-wrap' + (hidden ? ' hidden' : '') + '><a data-nh-count="entry" href="' + esc(href) + '">' + esc(newHomeText(de).entry) + ' <span aria-hidden="true">→</span></a></p>';

// ctx: {esc, de, rows (live catalogue rows), fmt(cents), url(row), img(row, id) -> html, home (store URL), header (breadcrumb html)}
export function newHomeHtml(ctx) {
  const {esc, de, rows} = ctx, t = newHomeText(de);
  const find = id => rows.find(p => p.id === id);
  const tile = (id, lead) => {
    const p = find(id); if (!p) return '';
    const price = (FROM.has(id) ? t.from : '') + ctx.fmt(p.priceCents);
    if (lead) return '<a class="nh-lead" data-nh-lead data-nh-count="p-' + esc(id) + '" href="' + esc(ctx.url(p)) + '"><div>' + ctx.img(p, id) + '</div><span><b>' + esc(t.leadKicker) + '</b><strong>' + esc(t.leadName) + '</strong><small>' + esc(t.leadText) + '</small><em>' + esc(price) + (ctx.ship?.(p) || '') + '</em><u>' + esc(t.leadCta) + ' →</u></span></a>';
    return '<a data-nh-item="' + esc(id) + '" data-nh-count="p-' + esc(id) + '" href="' + esc(ctx.url(p)) + '"><div>' + ctx.img(p, id) + '</div><strong>' + esc(t.names[id]) + ' ' + NH_ARROW + '</strong><small>' + esc(t.captions[id]) + '</small><b>' + esc(price) + (ctx.ship?.(p) || '') + '</b></a>';
  };
  const target = {first: 'ys', together: 'my-line', leaving: 'berlin-tree-poster'};
  const occasions = t.occasions.map(([key, title, line, cta]) => {
    const p = find(target[key]); if (!p) return '';
    return '<li data-nh-occasion="' + key + '"><h3>' + esc(title) + '</h3><p>' + esc(line) + '</p><a data-nh-count="occasion-' + key + '" href="' + esc(ctx.url(p)) + '">' + esc(cta) + ' →</a></li>';
  }).join('');
  const lead = tile(NEW_HOME_PRODUCTS[0], true), more = NEW_HOME_PRODUCTS.slice(1).map(id => tile(id, false)).join('');
  if (!lead && !more) return '<div class="ci-page bw-raw bh-page nh-page" data-city-page="newhome"><header class="bh-head"><div><a href="' + esc(ctx.home) + '">← ' + esc(t.back) + '</a> / ' + esc(t.title) + '</div><h1>' + esc(t.title) + '</h1></header><p class="nh-wait" role="status">' + esc(ctx.ready ? t.unavailable : ctx.waiting) + '</p></div>';
  return '<div class="ci-page bw-raw bh-page nh-page" data-city-page="newhome" data-nh-approved="' + NEW_HOME_APPROVED + '">' +
    '<header class="bh-head"><div><a href="' + esc(ctx.home) + '">← ' + esc(t.back) + '</a> / ' + esc(t.title) + '</div><h1>' + esc(t.title) + '</h1></header>' +
    '<section class="bh-collection nh-intro">' + t.intro.map(s => '<p>' + esc(s) + '</p>').join('') + '</section>' +
    '<section class="bh-collection nh-occasions" aria-label="' + esc(t.occasionsLabel) + '"><ul>' + occasions + '</ul></section>' +
    '<section class="bh-collection nh-products">' + lead + '<h2>' + esc(t.moreTitle) + '</h2><div class="bh-products">' + more + '</div></section>' +
    '<aside class="bh-line nh-agents" data-nh-agents><div><h2>' + esc(t.agentsTitle) + '</h2><p>' + esc(t.agentsText) + '</p></div><a class="ci-cta" data-nh-count="agent-mail" href="' + esc(agentMailto(de)) + '">' + esc(t.agentsCta) + '</a></aside></div>';
}
