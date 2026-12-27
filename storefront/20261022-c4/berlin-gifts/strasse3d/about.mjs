// Your Street in 3D: what stands under the configurator on the product page, and the cart line. storefront-element.js hands in its own building
// blocks (row, p, qa, gpsr, legal); the words are here. DAYS stays null until the workshop has confirmed its times; the release test asks for it.
import {COLOURS, FIELDS, parseDetails} from './core.mjs?v=strasse3d-20261227-v1';
export const DAYS = null;   // e.g. {en: '8 to 12 working days', de: '8 bis 12 Werktage'}

// Pictures in place of a text (Yusuf, 27 December 2026: less text, more pictures). haus, worte and mass are taken from real print files (bilder-yapimi/foto.mjs), regal and geschenk are illustrations.
const file = name => new URL(`bilder/${name}.webp?v=strasse3d-20261227-v1`, import.meta.url).href;
export function pictures(de) {
  const t = (en, german) => de ? german : en, lang = de ? 'de' : 'en';
  const pic = (cls, name, w, h, alt, caption, over = '') => `<figure class="${cls}"><div><img src="${file(name)}" alt="${alt}" width="${w}" height="${h}" loading="lazy" decoding="async">${over}</div><figcaption>${caption}</figcaption></figure>`;
  const size = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M13.2 88.5H81.8M13.2 86.7v3.6M81.8 86.7v3.6M88.6 81.4 84.4 18.9M86.8 81.5l3.6-.2M82.6 19l3.6-.2"/><text x="47.5" y="95.6">${t('16.4 cm', '16,4 cm')}</text><text x="0" y="0" transform="translate(92.6 50) rotate(86.2)">${t('18.2 cm', '18,2 cm')}</text></svg>`;
  return `<section class="s3-pics"><style>.s3-pics{display:grid;grid-template-columns:1fr 1fr;gap:18px 10px;margin:22px 0 6px}.s3-row{display:contents}.s3-pics figure{margin:0;grid-column:1/-1}.s3-pics .s3-half{grid-column:auto}.s3-pics figure>div{position:relative;overflow:hidden;border-radius:10px;background:#e3d9c7}.s3-pics img{display:block;width:100%;height:auto}.s3-pics figcaption{margin-top:8px;font:600 16px/1.35 'Space Grotesk','Space Grotesk Fallback',sans-serif;color:var(--green)}.s3-pics figcaption small{display:block;font-size:15px;font-weight:400;color:#425548}.s3-pics svg{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:#083818;stroke-width:.55}.s3-pics text{fill:#083818;stroke:none;font:600 5.6px 'Space Grotesk','Space Grotesk Fallback',sans-serif;text-anchor:middle}@media(min-width:900px){.s3-pics{display:block;margin-top:34px}.s3-row{display:grid;gap:16px;margin-bottom:26px;grid-template-columns:minmax(0,1.5fr) minmax(0,.8fr)}.s3-row+.s3-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.599fr)}.s3-pics figure{grid-column:auto}}</style>`
    + '<div class="s3-row">' + pic('s3-room', 'regal', 1500, 1000, t('The model on an oak shelf between books and a plant.', 'Das Modell auf einem Eichenregal zwischen Büchern und einer Pflanze.'), t('Small enough for a shelf', 'Klein genug fürs Regal'))
    + pic('s3-room', 'geschenk', 1200, 1500, t('Two hands lift the model out of a gift box.', 'Zwei Hände heben das Modell aus einer Geschenkschachtel.'), t('For moving in or moving away', 'Zum Einzug oder zum Abschied'))
    + '</div><div class="s3-row">' + pic('s3-half', 'haus', 720, 720, t('Close-up of the highlighted house.', 'Das markierte Haus aus der Nähe.'), t('Your house in your colour', 'Dein Haus in deiner Farbe'))
    + pic('s3-half', `mass-${lang}`, 720, 720, t('The model from the front with its size: 16.4 x 18.2 cm.', 'Das Modell von vorn mit Maßen: 16,4 x 18,2 cm.'), t('300 x 300 metres of Berlin', '300 x 300 Meter Berlin'), size)
    + pic('s3-words', `worte-${lang}`, 1100, 688, t('Two lines of raised lettering on the edge.', 'Zwei Zeilen erhabene Schrift auf dem Rand.'), `${t('Two lines from you', 'Zwei Zeilen von dir')}<small>${t('My tip: the name you use at home.', 'Mein Tipp: der Name, den ihr zu Hause benutzt.')}</small>`)
    + '</div></section>';
}

export function aboutRows({de, row, p, qa, notice, guarantee, gpsr, legal}) {
  const t = (en, german) => de ? german : en, list = items => `<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`;
  return [
    row('gift-details', t('Details & material', 'Details & Material'),
      p(t('The 300 x 300 metres around your address at a scale of 1:2000.', 'Die 300 x 300 Meter um deine Adresse im Maßstab 1:2000.')) +
      list([t('16.4 x 18.2 cm including the edge, the base is 3 mm thick.', '16,4 x 18,2 cm mit Rand, die Grundplatte ist 3 mm dick.'),
        t('3D print made of PLA, a plastic based on plant starch. The colours are printed, not painted.', '3D-Druck aus PLA, einem Kunststoff auf Basis von Pflanzenstärke. Die Farben sind gedruckt, nicht gemalt.'),
        t('Four colours at most: white houses, green for trees and lawns, light grey or blue for streets or water, and your own colour.', 'Höchstens vier Farben: weiße Häuser, Grün für Bäume und Rasen, Hellgrau für Straßen oder Blau für Wasser, dazu deine Farbe.'),
        t('Fine layer lines are part of this kind of print, and you can see them on sloping roofs.', 'Feine Schichtlinien gehören zu dieser Art Druck. Auf schrägen Dächern sieht man sie.')]) +
      p(t('Houses have their real outline, height and roof shape. Windows, balconies and chimneys are too small for this scale. Trees stand where the city’s tree register has them.', 'Die Häuser haben ihren echten Grundriss, ihre Höhe und ihre Dachform. Fenster, Balkone und Schornsteine sind für diesen Maßstab zu klein. Bäume stehen dort, wo sie im Baumkataster der Stadt eingetragen sind.'))),
    row('delivery-returns', t('Delivery & returns', 'Lieferung & Rückgabe'),
      p(t('I deliver this model within Germany only, and shipping is free.', 'Ich liefere dieses Modell nur nach Deutschland, der Versand ist gratis.') + (DAYS ? ' ' + t(`It is made for you and arrives within ${DAYS.en}.`, `Es wird für dich angefertigt und kommt innerhalb von ${DAYS.de} an.`) : '')) +
      p(t('The model is made for you, so there are no returns for a change of mind. If it arrives misprinted or damaged, I have it made again free of charge.', 'Das Modell wird für dich angefertigt, daher gibt es kein Widerrufsrecht. Kommt es fehlerhaft oder beschädigt an, lasse ich es kostenlos neu anfertigen.')) + (guarantee || '')),
    row('gift-questions', t('Questions', 'Fragen'),
      qa(t('What if the wrong house is highlighted?', 'Was, wenn das falsche Haus markiert ist?'), t('Tap “Is the wrong house highlighted?” under the model and then the right house. You can also leave all houses white.', 'Tippe unter dem Modell auf „Falsches Haus markiert?“ und dann auf das richtige Haus. Du kannst auch alle Häuser weiß lassen.')) +
      qa(t('My house is new or looks different. What now?', 'Mein Haus ist neu oder sieht anders aus. Was nun?'), t('The model follows Berlin’s official survey data, and very recent buildings can be missing there. The preview shows what I print. If something is wrong, write to me before you order.', 'Das Modell folgt den amtlichen Vermessungsdaten von Berlin, ganz neue Gebäude können dort fehlen. Die Vorschau zeigt, was ich drucke. Wenn etwas nicht stimmt, schreib mir vor der Bestellung.')) +
      qa(t('Can I change the words after I order?', 'Kann ich die Worte nach der Bestellung ändern?'), t('Yes, until it goes to print. Write to me with your order number and the new words.', 'Ja, bis das Modell in den Druck geht. Schreib mir mit deiner Bestellnummer und den neuen Worten.')) +
      qa(t('How do I look after it?', 'Wie pflege ich das Modell?'), t('Dust it with a soft brush. Keep it out of the dishwasher, a hot car and strong summer sun, because PLA softens at about 55 °C.', 'Mit einem weichen Pinsel abstauben. Nicht in die Spülmaschine, nicht ins heiße Auto und nicht in die pralle Sommersonne, denn PLA wird bei etwa 55 °C weich.')) +
      qa(t('Are the pictures photos?', 'Sind die Bilder Fotos?'), t('No. The big picture at the top, the shelf and the gift box are illustrations made with AI. All other pictures are computer views of real print files.', 'Nein. Das große Bild oben, das Regal und die Geschenkschachtel sind mit KI erstellte Illustrationen. Alle anderen Bilder sind Computeransichten echter Druckdateien.'))),
    row('gift-gpsr', t('Seller & product safety (GPSR)', 'Anbieter & Produktsicherheit (GPSR)'), (gpsr || '') +
      p(t('Safety note: decorative model, not a toy. Keep it away from children under 3, because small or pointed parts such as towers can break off.', 'Sicherheitshinweis: Dekomodell, kein Spielzeug. Von Kindern unter 3 Jahren fernhalten, denn kleine oder spitze Teile wie Türme können abbrechen.'))),
    row('gift-legal', t('Withdrawal notice, terms and legal information', 'Widerrufsbelehrung, AGB & rechtliche Hinweise'), p(notice) +
      p(t('Please check the highlighted house and every line of text in the preview before you order.', 'Bitte prüf vor dem Bestellen das markierte Haus und jede Textzeile in der Vorschau.')) + (legal || '')),
  ].join('');
}

// Data sources. The line for Brandenburg is a licence condition and stands with every picture of a model that reaches across the border.
export const credits = de => de
  ? 'Häuser, Straßen, Bäume und Wasser: Geoportal Berlin, dl-de/zero-2-0. Häuser jenseits der Stadtgrenze: © GeoBasis-DE/LGB 2026, dl-de/by-2-0, Daten geändert.'
  : 'Houses, streets, trees and water: Geoportal Berlin, dl-de/zero-2-0. Houses beyond the city border: © GeoBasis-DE/LGB 2026, dl-de/by-2-0, data changed.';

// Cart line: [label, text] pairs, null when the fields are not a valid order of this product.
export function cartRows(value, de) {
  let order;
  try { order = parseDetails(String(value(FIELDS.details) ?? '')); } catch (error) { return null; }
  const colour = COLOURS.find(c => c[0] === order.colour)[de ? 2 : 3], font = {hand: de ? 'Handschrift' : 'Handwritten', classic: de ? 'Klassisch' : 'Classic', plain: de ? 'Schlicht' : 'Simple'}[order.font], words = order.lines.filter(Boolean).join(' · ');
  return [[de ? 'Deine Adresse' : 'Your address', value(FIELDS.address)], [de ? 'Farbe' : 'Colour', colour + (order.mark ? '' : de ? ' (kein Haus markiert)' : ' (no house highlighted)')],
    words && [de ? 'Deine Worte' : 'Your words', words + ' · ' + font], [de ? 'Lieferung' : 'Delivery', de ? 'nur nach Deutschland' : 'Germany only']].filter(row => row && row[1]);
}
export const FIELD_NAMES = Object.values(FIELDS);
