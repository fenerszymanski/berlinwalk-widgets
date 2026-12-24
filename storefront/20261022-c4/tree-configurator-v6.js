import {mountV6,isV6Page,classicLink} from './tree/v6-store.js?v=tree-start-20261213-v2';
import { openRegistry } from './tree/pipeline/snapshot.mjs?v=tree-place-20261211-v1';
import { describeTree, rankTrees } from './tree/pipeline/matching.mjs?v=tree-place-20261211-v1';
import { APPROVED_DESIGN, MARKETING_TEXT, MARKETING_VERSION, PROOF, printName, treeIdentity, treePersonalisation } from './tree/contract.js?v=tree-place-20261211-v1';

import {treeVisitor, treeAvailability, beginTreeCart, treeReservationDate} from './tree/availability.js?v=berlin-tree-20261203-reservation1';

import { loadPosterState, posterText, nearText, formatDistance, NEAR_LIMIT_M } from './tree/poster/poster-model.mjs?v=tree-place-20261211-v1';
import { growthHtml, startGrowth } from './tree/growth.js?v=20261204-grow-slow1';

const assetURL = filename => new URL('./tree/assets/' + filename, import.meta.url).href;
const CSS = new URL('./tree/berlin-tree.css?v=tree-picks-20261211-v1', import.meta.url).href;
let pageCss = '';
try { fetch(CSS).then(r => r.ok ? r.text() : '').then(text => { if (!text.includes('</style')) pageCss = text; }).catch(() => {}); } catch {}
// 10 Dec 2026 (owner decision, Yusuf: "Evet, hazırla"): the tree is sold only as a framed print in a natural wood frame, whichever of the three addresses opened the page.
const pageFormat = () => 'framed';
const T = {
  en: {
    picksTitle:'Choose a tree', pickHere:'On this street', pickAway:distance=>`about ${distance}`, change:"Change year or street", sampleCaption:"Example print", about:'About this tree',
    namePlaceholder:'e.g. Anna', nameNeeded:'Please enter the name for the print.', viewsLabel:'Preview', viewFrame:'Framed', viewRoom:'In a room', quickLine:'Natural wood frame · 30\u00a0×\u00a040\u00a0cm',
    compactLead:'A Berlin tree from your birth year, printed with your name.',
    introLead:"Pick a birth year. I match it with a real tree from Berlin’s official tree register, turned into a custom print with a name, its leaf, and a map so you can visit it.",
    heroLabel:'Choose an example view', heroDark:'Close-up: Dark', heroCream:'Close-up: Cream', heroDarkShort:'Dark', heroCreamShort:'Cream',
    heroBadge:'30 × 40 cm · Real wood frame', instant:'Instant free preview', trust:['Real Berlin tree register data','Great for birthdays and births','Exact map spot by email'],
    title:'Your Berlin Tree', kicker:'Personalised framed Berlin print · 30\u00a0×\u00a040\u00a0cm',
    lead:"Enter a birth year. I find a real Berlin tree with that planting year in the city's official tree register and turn it into a framed print with your name, its leaf and a map of its spot. It can also be a wedding year, or the year someone came to Berlin.",
    planted:year=>`Planted in ${year}`, skip:'Skip', customise:'Customise your print',
    grown:(species,height,date)=>height===null?`${species} in the register (${date})`:`${species}, ${height} m in the register (${date})`,
    year:'Birth year, or a year that matters', street:'A street that matters (optional)',
    streetPlaceholder:'e.g. her first street in Berlin', occasion:'Occasion', occasions:['Birth','Wedding','Together since','In Berlin since'],
    couplePlaceholder:'e.g. Anna & Max', districtSearch:'Search the district',
    far:(year,distance)=>`No tree with planting year ${year} is on record near this street. The nearest is about ${distance} away.`, district:'Berlin district (optional)', districtHelp:'I’d rather choose a district', streetHelp:'I’d rather choose a street', chooseDistrict:'All of Berlin',
    find:'Find your Berlin tree', here:'On this street',
    round:'For older trees the register often rounds the year.', mailCta:"Email me the tree location", mailHeading:"Save your tree for later", mailLead:"I’ll reserve this tree for you for 48 hours and email you its exact location and a link back to your print. The print link works for 30 days. No purchase required.",
    email:'Email address', send:"Reserve my tree & email the map", privacy:'Privacy policy',
    gift:'Make it a print', name:'Name on the print', theme:'Theme', dark:'Dark green', light:'Cream', format:'Format', size:'Size', frame:'Frame', paper:'Paper', papers:{},
    multi:'2 prints 10% off · 3 or more 15%. Taken off in the cart.',   // 10 Dec 2026: unframed prints and digital files only; the tree is framed only now, so print-editor.js never shows this line
    formatLine:'Framed print · Natural real-wood frame',
    add:'Add to cart', map:'Open the map', date:'Tree register as of', stats:['Height','Trunk girth','Crown width'],
    genusMissing:'Genus unrecorded', districtEmpty:'There’s no entry for that year in this district.', berlinEmpty:'There are no Berlin entries for that year.', searchBerlin:'Search all of Berlin',
    chooseStreet:'Select a street from the list, including its district.', wait:'Looking in the register…', unavailable:'I couldn’t read the tree register. Please try again.',
    mailWait:'Sending…', mailUnknown:'Check your inbox before trying again.', mailFail:'The email could not be sent. Please try again.',
    tokenFail:'That print link has expired. Find the tree again to get a new link.', previewWait:'Preparing your print…', previewFail:"I can’t make a print of this tree. Please start a new search.", nameFail:'Enter a name of up to 64 characters.',
    reserveUntil:d=>`This tree is reserved for you until ${d}.`,
    mailReserved:"The link is on its way.", mailNoHold:'The email is on its way, but the reservation could not be confirmed.', sold:"This tree has already been ordered. I’ll look for another from the same year and district.",
    held:"This tree is reserved by someone else. I’ll look for another from the same year and district.",
    noFree:"I couldn't find another available tree for that year and district.",
    exclusiveQ:'Can someone else order this tree?',
    exclusiveA:'Each tree goes on one order only. Once the order is paid, I take the tree out of the search. The tree itself stays where it grows in Berlin.',
    ownQ:'Is the tree mine after I order?',
    ownA:'No. The print is a personal keepsake of a tree listed in Berlin\'s public tree register. It gives you no ownership, sponsorship or other right to the tree. The tree stands on public land and the district office looks after it, so please don\'t attach anything to it. I am independent and not connected to the city or the register.',
    ownLink:'Store terms, section 6b',
    ownHref:'https://app.berlinwalk.com/store-terms#s6b',
    alreadyInCart:'A print of this tree is already in your cart.',
    cartFail:'The print could not be added. Check your cart before trying again.', cartOK:'Added to your cart.', sample:'Example personalised tree print', yearCount:(count,year)=>`Berlin’s tree register lists ${count.toLocaleString("en")} ${count===1?"tree":"trees"} planted in ${year}.`,
    named:(a,b)=>`${a} of ${b} trees on this street are listed with that planting year.`, dist:n=>`About ${n} m from your street`,
    dated:y=>`Listed in Berlin’s tree register with planting year ${y}.`, multiple:"The register is public, so other people can find this tree too. The print carries the name you choose.",
    sourceQuestion:'Where do the tree records and leaf illustrations come from?', sourceAnswer:'The planting year, location and measurements come from the Berlin Tree Register. I used AI to create the leaf illustrations and checked their shapes against historical botanical plates.', sourceLink:'See the sources',
    gallery:'Print gallery', watch:'Watch the film', productFilm:'Product film', room:'On the wall', roomFilm:'Room video', roomNote:'Room visualisation of a 30 × 40 cm print in a real wood frame.',
    darkArt:'Dark green print with a sweetgum leaf and Treptower Park', lightArt:'Cream print with a linden leaf and Forster Straße',
    wallArt:'Dark green 30 × 40 cm print in a natural wood frame above a sideboard',
    howTitle:'How it works',
    steps:[
      ['Enter a year', "I look for a tree with that planting year in Berlin's tree register. With a street, I look for the nearest one to it."],
      ['Add a name', 'Preview the print with your chosen name in dark green or cream.'],
      ['Order your print', 'Your print comes in a real wood frame, 30 × 40 cm. It shows where your tree is listed, with its coordinates.'],
    ],
    printTitle:'What’s on your print', printHelp:'Select a number or a card to see where each detail appears.',
    details:[
      ['Planting year', 'This sweetgum is listed in Berlin’s tree register with planting year 1995.'],
      ['Leaf illustration', 'I match the leaf illustration to the tree’s genus.'],
      ['Map of nearby trees', 'The dots mark trees listed nearby. A ring shows the one I matched to your year.'],
      ['Name, measurements and location', 'I add the name you choose, the recorded address and coordinates, and any measurements listed.'],
    ],
    waitFormat:'Checking available formats…', noneFormat:'Print ordering is unavailable at the moment.',
    secureCheckout:'Secure checkout',
    shipDe:'Free shipping in Germany',tax:'No German VAT charged (§ 19 UStG)',physicalTrust:'Free shipping (Germany, EU & US) · Faulty prints replaced free.',
    makerTitle:'Designed in Berlin by me, Yusuf',
    makerSub:'Questions? <a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a> · <a href="https://www.walkofberlin.com/reviews" target="_blank" rel="noopener">Walk of Berlin guest reviews</a>',
    gpsrQ:'Seller & product safety (GPSR)',
    gpsrBody:'Responsible seller (EU GPSR): Yusuf Ucuz · Walk of Berlin · Marzahner Promenade 28, 12679 Berlin, Germany · <a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a> · +49 1522 8483662. Decorative wall print made to order; keep away from open flames and direct moisture, and use wall fixings suited to your wall type for framed prints.',
  },
  de: {
    picksTitle:'Baum wählen', pickHere:'In dieser Straße', pickAway:distance=>`etwa ${distance}`, change:"Jahr oder Straße ändern", sampleCaption:"Beispieldruck", about:'Über diesen Baum',
    namePlaceholder:'z.\u00a0B. Anna', nameNeeded:'Gib bitte den Namen für den Druck ein.', viewsLabel:'Ansicht', viewFrame:'Im Rahmen', viewRoom:'Im Raum', quickLine:'Echtholzrahmen in Natur · 30\u00a0×\u00a040\u00a0cm',
    introLead:'Wähle ein Geburtsjahr. Ich finde im Berliner Baumkataster einen echten Baum mit diesem Pflanzjahr. Daraus entsteht ein Druck mit Namen, Blatt und einer Karte zum Standort.',
    heroLabel:'Beispielansicht wählen', heroDark:'Detail: Dunkel', heroCream:'Detail: Creme', heroDarkShort:'Dunkel', heroCreamShort:'Creme',
    heroBadge:'30 × 40 cm · Echtholzrahmen', instant:'Sofort zur kostenlosen Vorschau', trust:['Echte Daten aus dem Berliner Baumkataster','Zur Geburt und zum Geburtstag','Genauer Standort per E-Mail'],
    title:'Dein Berliner Baum', kicker:'Personalisierter gerahmter Berlin-Druck · 30\u00a0×\u00a040\u00a0cm',
    compactLead:'Ein Berliner Baum aus deinem Geburtsjahr. Dein Name auf dem Druck.',
    lead:'Gib ein Geburtsjahr ein. Ich suche einen echten Berliner Baum mit diesem Pflanzjahr im offiziellen Baumkataster und mache daraus einen gerahmten Druck mit deinem Namen, seinem Blatt und einer Karte seines Standorts. Es kann auch ein Hochzeitsjahr sein oder das Jahr, in dem jemand nach Berlin kam.',
    planted:year=>`Gepflanzt ${year}`, skip:'Überspringen', customise:'Gestalte deinen Druck',
    grown:(species,height,date)=>height===null?`${species} im Baumkataster (${date})`:`${species}, ${height} m laut Baumkataster (${date})`,
    year:'Geburtsjahr oder ein Jahr, das zählt', street:'Eine Straße, die zählt (optional)',
    streetPlaceholder:'z. B. ihre erste Straße in Berlin', occasion:'Anlass', occasions:['Geburt','Hochzeit','Zusammen seit','In Berlin seit'],
    couplePlaceholder:'z. B. Anna & Max', districtSearch:'Im Bezirk suchen',
    far:(year,distance)=>`Nahe dieser Straße ist kein Baum mit Pflanzjahr ${year} erfasst. Der nächste steht etwa ${distance} entfernt.`, district:'Berliner Bezirk (optional)', districtHelp:'Lieber einen Bezirk wählen', streetHelp:'Lieber eine Straße wählen', chooseDistrict:'Ganz Berlin',
    find:'Finde deinen Berliner Baum', here:'Steht in dieser Straße',
    round:'Bei älteren Bäumen ist das Jahr im Kataster oft gerundet.', mailCta:"Standort per E-Mail erhalten", mailHeading:"Deinen Baum für später merken", mailLead:"Ich reserviere diesen Baum 48 Stunden für dich und schicke dir den genauen Standort und den Link zu deinem Druck per E-Mail. Der Drucklink ist 30 Tage gültig. Du musst nichts kaufen.",
    email:'E-Mail-Adresse', send:"Baum reservieren & Karte erhalten", privacy:'Datenschutzerklärung',
    gift:'Gestalte deinen Druck', name:'Name auf dem Druck', theme:'Farbe', dark:'Dunkelgrün', light:'Creme', format:'Ausführung', size:'Größe', frame:'Rahmen', paper:'Papier',
    papers:{'Premium Matte':'Premium matt','Classic Matte':'Klassisch matt','Museum-Quality Matte':'Matt in Museumsqualität','Premium Semi-Gloss':'Premium seidenglänzend','Classic Semi-Gloss':'Klassisch seidenglänzend','Fine Art':'Fine Art'},
    multi:'2 Drucke 10\u00a0% günstiger · ab 3 Drucke 15\u00a0%. Wird im Warenkorb abgezogen.',
    formatLine:'Gerahmter Druck · Echtholzrahmen in Natur',
    add:'In den Warenkorb', map:'Karte öffnen', date:'Baumkataster, Stand', stats:['Höhe','Stammumfang','Kronenbreite'],
    genusMissing:'Gattung nicht erfasst', districtEmpty:'Für dieses Jahr gibt es in diesem Bezirk keinen Eintrag.', berlinEmpty:'Für dieses Jahr gibt es in Berlin keinen Eintrag.', searchBerlin:'Ganz Berlin durchsuchen',
    chooseStreet:'Wähle die Straße mit dem passenden Bezirk aus der Liste.', wait:'Ich suche im Baumkataster…', unavailable:'Das Baumkataster war nicht erreichbar. Versuch es noch einmal.',
    mailWait:'Wird gesendet…', mailUnknown:'Schau in dein Postfach, bevor du es erneut versuchst.', mailFail:'Die E-Mail konnte nicht gesendet werden. Versuch es noch einmal.',
    tokenFail:'Der Link ist abgelaufen. Suche den Baum erneut, um einen neuen Link zu erhalten.', previewWait:'Dein Druck wird vorbereitet…', previewFail:"Für diesen Baum kann ich keinen Druck erstellen. Starte bitte eine neue Suche.", nameFail:'Gib einen Namen mit bis zu 64 Zeichen ein.',
    reserveUntil:d=>`Dieser Baum ist bis ${d} für dich reserviert.`,
    mailReserved:"Der Link ist unterwegs.", mailNoHold:"Die E-Mail ist unterwegs, aber die Reservierung konnte nicht bestätigt werden.", sold:"Dieser Baum wurde schon bestellt. Ich suche einen weiteren aus demselben Jahr und Bezirk.",
    held:"Dieser Baum ist für jemand anderen reserviert. Ich suche einen weiteren aus demselben Jahr und Bezirk.",
    noFree:"Für dieses Jahr und diesen Bezirk habe ich keinen weiteren verfügbaren Baum gefunden.",
    exclusiveQ:'Kann jemand anderes diesen Baum bestellen?',
    exclusiveA:'Jeder Baum kommt nur auf eine Bestellung. Sobald die Bestellung bezahlt ist, nehme ich den Baum aus der Suche. Der Baum selbst bleibt, wo er in Berlin wächst.',
    ownQ:'Gehört mir der Baum nach der Bestellung?',
    ownA:'Nein. Der Druck ist ein persönliches Erinnerungsstück an einen Baum aus dem öffentlichen Berliner Baumkataster. Du erhältst kein Eigentum, keine Patenschaft und kein anderes Recht an dem Baum. Er steht auf öffentlichem Grund und das Bezirksamt pflegt ihn, also bitte nichts daran befestigen. Ich bin unabhängig und stehe in keiner Verbindung zur Stadt oder zum Kataster.',
    ownLink:'AGB, Abschnitt 6b',
    ownHref:'https://app.berlinwalk.com/store-terms-de#s6b',
    alreadyInCart:'Ein Druck dieses Baums liegt bereits in deinem Warenkorb.',
    cartFail:'Der Druck konnte nicht hinzugefügt werden. Prüfe vor einem neuen Versuch den Warenkorb.', cartOK:'Im Warenkorb.', sample:'Beispiel für einen personalisierten Baumdruck', yearCount:(count,year)=>`Im Berliner Baumkataster ${count===1?"steht":"stehen"} für das Pflanzjahr ${year} ${count.toLocaleString("de")} ${count===1?"Baum":"Bäume"}.`,
    named:(a,b)=>`${a} von ${b} Bäumen in dieser Straße sind mit diesem Pflanzjahr erfasst.`, dist:n=>`Etwa ${n} m von deiner Straße entfernt`,
    dated:y=>`Im Berliner Baumkataster mit Pflanzjahr ${y} erfasst.`, multiple:"Das Kataster ist öffentlich, auch andere können diesen Baum finden. Auf dem Druck steht der Name, den du wählst.",
    sourceQuestion:'Woher stammen die Baumdaten und die Blattillustrationen?', sourceAnswer:'Pflanzjahr, Standort und Maße stammen aus dem Berliner Baumkataster. Die Blattillustrationen habe ich mit KI erstellt und anhand historischer botanischer Tafeln geprüft.', sourceLink:'Zu den Quellen',
    gallery:'Bilder zum Druck', watch:'Film ansehen', productFilm:'Produktfilm', room:'An der Wand', roomFilm:'Raumvideo', roomNote:'Raumansicht mit einem Druck in 30 × 40 cm im Echtholzrahmen.',
    darkArt:'Dunkelgrüner Druck mit Amberbaumblatt und Treptower Park', lightArt:'Cremefarbener Druck mit Lindenblatt und Forster Straße',
    wallArt:'Dunkelgrüner Druck in 30 × 40 cm im Naturholzrahmen über einem Sideboard',
    howTitle:'So funktioniert’s',
    steps:[
      ['Jahr eingeben', 'Ich suche im Berliner Baumkataster einen Baum mit diesem Pflanzjahr. Mit einer Straße suche ich den nächsten Baum dazu.'],
      ['Namen hinzufügen', 'Sieh dir den Druck mit deinem Wunschnamen in Dunkelgrün oder Creme an.'],
      ['Druck bestellen', 'Dein Druck kommt im Echtholzrahmen, 30 × 40 cm. Er zeigt, wo dein Baum im Kataster erfasst ist, und nennt die Koordinaten.'],
    ],
    printTitle:'Das steht auf deinem Druck', printHelp:'Wähle eine Zahl oder eine Karte, um das Detail auf dem Druck zu sehen.',
    details:[
      ['Pflanzjahr', 'Diese Linde ist im Berliner Baumkataster mit Pflanzjahr 1987 erfasst.'],
      ['Blattillustration', 'Ich wähle die Blattillustration passend zur Gattung des Baums.'],
      ['Karte der Bäume in der Umgebung', 'Die Punkte markieren erfasste Bäume in der Nähe. Ein Ring zeigt den Baum, den ich für dein Jahr gefunden habe.'],
      ['Name, Maße und Standort', 'Ich ergänze deinen Wunschnamen sowie die erfasste Adresse, die Koordinaten und die verfügbaren Maße.'],
    ],
    waitFormat:'Verfügbare Ausführungen werden geprüft…', noneFormat:'Die Bestellung ist gerade nicht verfügbar.',
    secureCheckout:'Sichere Zahlung',
    shipDe:'Gratisversand in Deutschland',tax:'Umsatzsteuerfrei nach § 19 UStG',physicalTrust:'Kostenloser Versand (DE, EU & USA) · Kostenloser Ersatz bei Mängeln.',
    makerTitle:'Von mir in Berlin gestaltet – Yusuf',
    makerSub:'Fragen? <a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a> · <a href="https://www.walkofberlin.com/reviews" target="_blank" rel="noopener">Walk of Berlin Gästebewertungen</a>',
    gpsrQ:'Anbieter & Produktsicherheit (GPSR)',
    gpsrBody:'Verantwortlicher Anbieter (GPSR): Yusuf Ucuz · Walk of Berlin · Marzahner Promenade 28, 12679 Berlin, Deutschland · <a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a> · +49 1522 8483662. Dekorativer Druck, auf Bestellung gefertigt; von offenen Flammen und direkter Feuchtigkeit fernhalten und bei gerahmten Drucken geeignetes Befestigungsmaterial für die Wand verwenden.',
  }
};
const galleryAsset = name => new URL('./assets/berlin-tree-'+name+(name==='room.jpg'?'?v=20261203-grow1':name.startsWith('film-')?'?v=20261204-film1':''),import.meta.url).href;
const heroMedia = (t,id) => ({
  wall:['room.jpg',t.wallArt],dark:['dark-full.jpg',t.darkArt],light:['light-full.jpg',t.lightArt],
})[id];
function entryGallery(t, lock, mobile) {
  const options = [['wall',t.room],['dark',mobile?t.heroDarkShort:t.heroDark],['light',mobile?t.heroCreamShort:t.heroCream]];
  return `<div class="bt-entry-gallery bt-entry-gallery-${mobile?'mobile':'desktop'}" data-bt-entry-gallery data-view="wall" style="display:none">
    <div class="bt-entry-media"><img src="${galleryAsset('room.jpg')}" alt="${t.wallArt}" width="800" height="1000" decoding="async">
      ${mobile?'':`<span class="bt-entry-badge">${t.heroBadge}</span>`}</div>
    <div class="bt-entry-tabs" role="group" aria-label="${t.heroLabel}">
      ${options.map(([id,label])=>`<button type="button" data-bt-entry-view="${id}" aria-pressed="${id==='wall'}" ${lock}>${label}</button>`).join('')}
    </div>
  </div>`;
}
function galleryHtml(t,german,lock) {
  const choices={watch:t.watch,light:t.light,dark:t.dark,wall:t.room,film:t.roomFilm};
  const film=german?'film-de':'film-en';
  return `<section class="bt-gallery" aria-labelledby="bt-gallery-title"><details class="bt-fold" data-bt-fold="gallery" open><summary>${t.gallery}</summary>
    <h2 id="bt-gallery-title">${t.gallery}</h2>
    <div class="bt-media-buttons" role="group" aria-labelledby="bt-gallery-title">${Object.entries(choices).map(([id,label])=>
    `<button type="button" class="bt-secondary" aria-pressed="${id==='watch'}" aria-controls="bt-media-${id}" data-bt-media="${id}" ${lock}>${label}</button>`).join('')}</div>
    <div id="bt-media-wall" data-bt-panel="wall" hidden><img data-src="${galleryAsset('room.jpg')}" alt="${t.wallArt}" width="800" height="1000"><p>${t.roomNote}</p></div>
    <div id="bt-media-dark" data-bt-panel="dark" hidden><img data-src="${galleryAsset('dark-full.jpg')}" alt="${t.darkArt}" width="1080" height="1440"></div>
    <div id="bt-media-watch" data-bt-panel="watch"><video controls playsinline preload="none" width="800" height="1000" data-poster="${galleryAsset(film+'.jpg')}" aria-label="${t.productFilm}" src="${galleryAsset(film+'.mp4')}"></video></div>
    <div id="bt-media-light" data-bt-panel="light" hidden><img data-src="${galleryAsset('light-full.jpg')}" alt="${t.lightArt}" width="1080" height="1440"></div>
    <div id="bt-media-film" data-bt-panel="film" hidden><video controls playsinline muted preload="none" width="800" height="1000" data-poster="${galleryAsset('room.jpg')}" aria-label="${t.roomFilm}" data-src="${galleryAsset('room.mp4')}"></video><p>${t.roomNote}</p></div>
  </details></section>`;
}
function stepsHtml(t) {
  return `<section class="bt-explain" aria-labelledby="bt-how-title">
    <h2 id="bt-how-title">${t.howTitle}</h2>
    <ol class="bt-steps" role="list">${t.steps.map(([title,body],i)=>`<li>
      <span class="bt-step-number" aria-hidden="true">0${i+1}</span><h3>${title}</h3><p>${body}</p>
    </li>`).join('')}</ol>
  </section>`;
}
function printDetailsHtml(t,german,lock) {
  return `<section class="bt-explain" aria-labelledby="bt-print-title" data-bt-print-details>
    <h2 id="bt-print-title">${t.printTitle}</h2>
    <p>${t.printHelp}</p>
    <div class="bt-print-details">
      <div class="bt-annotated-print">
        <img src="${galleryAsset(german?'light-full.jpg':'dark-full.jpg')}" alt="${german?t.lightArt:t.darkArt}" width="1080" height="1440" loading="lazy" decoding="async">
        ${t.details.map(([title],i)=>`<button type="button" class="bt-print-marker" data-bt-detail="${i+1}" aria-label="${i+1}. ${title}" aria-pressed="${i===0}" ${lock}>${i+1}</button>`).join('')}
      </div>
      <div class="bt-detail-cards">
        ${t.details.map(([title,body],i)=>`<button type="button" class="bt-detail-card" data-bt-detail="${i+1}" aria-pressed="${i===0}" ${lock}>
          <span class="bt-detail-number" aria-hidden="true">${i+1}</span><span><strong>${title}</strong><span>${body}</span></span>
        </button>`).join('')}
      </div>
    </div>
  </section>`;
}
// These are examples from the shop renderer, never a customer's saved draft.
const storiesCopy={
 de:{
  headline:'Welchen Moment würdest du einrahmen?',
  examples:'Vier Beispiele', choose:'Beispiel auswählen', display:'Ansicht des Beispiels',
  views:['Druck','Im Raum','Alle vier im Film'], zoom:'Beispiel vergrößern', close:'Schließen',
  note:'Die Beispiele ändern deinen Entwurf oben nicht.',
  rows:[
   ['Der Antrag','Tempelhofer Feld','Mila & Max haben hier 2022 Ja gesagt. Unter „Unser Ort“ kannst du auch einen Parkbaum ohne bekanntes Pflanzjahr wählen.','Dunkler Druck mit Pappelblatt und der Widmung „Hier hab ich Ja gesagt ♡“'],
   ['Die erste Wohnung','Ohlauer Straße','Lina & Leo sind 2019 eingezogen. Die Linie verbindet ihr Zuhause mit der Linde am Maybachufer. Die Hausnummer bleibt auf dem Druck verborgen.','Heller Druck mit Haus, Verbindungslinie und Linde am Maybachufer'],
   ['Zum Geburtstag','Bergmannstraße','Nora und die Linde haben etwas gemeinsam. Beide sind Jahrgang 1988. Wähle „Jahr“ und gib das Geburtsjahr eines lieben Menschen ein.','Dunkler Druck für Nora mit Lindenblatt und Pflanzjahr 1988'],
   ['Für Papa','Kreuzberg','Nach dem Sonntagsmarkt immer zur selben Linde. Unter „Karte“ kannst du genau den Baum auswählen, den ihr beide kennt.','Heller Druck für Papa mit der Widmung „Sonntags, nach dem Markt.“']
  ],
  how:'So entsteht dein Druck',
  steps:[
   ['Baum wählen','Tippe auf der Karte auf einen grünen Punkt, suche nach einem Pflanzjahr oder wähle unter „Unser Ort“ eine Adresse oder einen Park.'],
   ['Widmung schreiben','Trag Namen und Überschrift ein. Für die Widmung hast du die Wahl zwischen Text und Schreibschrift. Tippe auf das Herz oder eines der elf anderen Symbole.'],
   ['Vorschau prüfen','Wähle hell oder dunkel und die Sprache des Drucks. Prüfe den Text und den markierten Baum, bevor du den Entwurf bestätigst.']
  ],
  back:'Zurück zu meinem Entwurf', faq:'Fragen zum Baumdruck',
  qa:[
   ['Was ist im Preis enthalten?','Einen personalisierten Druck auf Premium Matte im Naturholzrahmen, 30 × 40 cm. Karte, Blattillustration und Widmung sind im Preis enthalten. Fine Art findest du in der klassischen Ansicht.'],
   ['Was zeigt die Karte?','Der Ring markiert deinen Baum. Die Punkte zeigen weitere erfasste Bäume in der Umgebung. Bei einer Adresse in „Unser Ort“ markiert ein Haus euren Ort. Bei einem Park steht der Parkname am Baum.'],
   ['Ist unser Jahr das Pflanzjahr?','Bei „Jahr“ suchst du nach dem eingetragenen Pflanzjahr. Bei „Unser Ort“ bestimmst du selbst, welches Jahr euch verbindet. Lass es leer, wenn eure Namen im Vordergrund stehen sollen. Ein bekanntes Pflanzjahr steht separat bei der Baumart.'],
   ['Welche Parks kann ich auswählen?','Unter „Unser Ort“ findest du 12.546 Bäume im Park am Gleisdreieck, auf dem Tempelhofer Feld, im Britzer Garten und in den Gärten der Welt. Für 869 davon ist ein Pflanzjahr verzeichnet.'],
   ['Wie kommt meine Nachricht auf den Druck?','Tippe deinen Text ein und wähle „Schreibschrift“. Die Vorschau zeigt dir die Schrift und die Symbole. Du brauchst kein Foto deiner Unterschrift. Die Sprache des Drucks kannst du unabhängig von der Website wählen. Dein Text bleibt so, wie du ihn eingibst.'],
   ['Warum sieht das Bild im Warenkorb anders aus?','Der Warenkorb zeigt ein Beispiel. Gedruckt wird der Entwurf, den du vor dem Hinzufügen in der Vorschau bestätigt hast.'],
   ['Wie lange bleibt mein Baum reserviert?','Sobald du den Druck in den Warenkorb legst, ist der Baum 48 Stunden für dich reserviert. Nach der Bezahlung ist er für weitere Bestellungen gesperrt.']
  ],
  source:'Die Baumdaten stammen aus dem Berliner Baumkataster (Stand 2. Dezember 2026) und für die vier Parks von Grün Berlin GmbH (Stand 13. Dezember 2026). Die Blattillustrationen habe ich mit KI erstellt und mit historischen botanischen Tafeln verglichen. Das Blatt steht für die Gattung deines Baums.',
  own:'Du kaufst einen gerahmten Druck. Du erwirbst weder Eigentum noch eine Patenschaft oder andere Rechte am Baum. Bitte befestige nichts daran. Walk of Berlin ist unabhängig von der Stadt und den Parkbetreibern.'
 },
 en:{
  headline:'Which moment would you frame?',
  examples:'Four examples',choose:'Choose an example',display:'Example view',
  views:['Print','In a room','Watch all four'],zoom:'Enlarge example',close:'Close',
  note:'Your design above stays just as you left it.',
  rows:[
   ['The proposal','Tempelhofer Feld','Mila and Max got engaged here in 2022. In “Our place” you can pick a park tree even when its planting year is unknown.','Dark print with a poplar leaf and the message “Where I said yes ♡”'],
   ['Our first home','Ohlauer Straße','Lina and Leo moved in together in 2019. The line joins their home to the linden on Maybachufer. Their house number stays off the print.','Cream print showing a home linked to a linden on Maybachufer'],
   ['A birthday','Bergmannstraße','Nora was born in 1988, the year this linden was planted. Choose “Year” to find a tree that shares someone’s birth year.','Dark print for Nora with a linden leaf and the planting year 1988'],
   ['For Dad','Kreuzberg','Every Sunday after the market, a stop under the same linden. Choose “Map” to pick the tree you both remember.','Cream print for Dad with the message “Sundays after the market.”']
  ],
  how:'How to make your print',
  steps:[
   ['Choose a tree','Tap a green dot on the map, search by planting year or choose an address or park in “Our place”.'],
   ['Write a dedication','Add a name and a heading. Type your message in plain text or choose “Script”. Tap the heart or one of eleven other symbols.'],
   ['Check the preview','Choose a light or dark background and your print language. Check the wording and the marked tree before you approve your design.']
  ],
  back:'Back to my design',faq:'About your print',
  qa:[
   ['What’s included in the price?','A personalised 30 × 40 cm Premium Matte print in a natural wood frame. The map, leaf illustration and dedication are included. Fine Art is available in the classic view.'],
   ['How do I read the map?','The ring marks your tree. The dots show other trees recorded nearby. In “Our place”, a house marks your chosen address. If you choose a park, the park name appears beside the tree.'],
   ['Is our year the planting year?','“Year” searches for a recorded planting year. In “Our place”, you can add a year that matters to you or leave it blank to put your names at the top. If the planting year is known, it appears separately next to the tree type.'],
   ['Which parks can I choose from?','“Our place” includes 12,546 trees across Park am Gleisdreieck, Tempelhofer Feld, Britzer Garten and Gärten der Welt. Of these, 869 have a recorded planting year.'],
   ['How does the handwriting work?','Type your message and choose “Script”. The preview shows the lettering and symbols. You won’t need a photo of your signature. You can set the print language separately from the website language. Your own words stay as you typed them.'],
   ['Why does the picture in my cart look different?','Your cart shows a sample image. I’ll print the design you approved in the preview before you added it to the cart.'],
   ['How long is my tree reserved?','Adding your print to the cart reserves the tree for 48 hours. Once your order is paid, that tree is no longer available for another order.']
  ],
  source:'Tree records come from the Berlin tree register (2 December 2026) and, for the four parks, Grün Berlin GmbH (13 December 2026). I created the leaf illustrations with AI and checked them against historical botanical plates. Each leaf represents the genus of the selected tree.',
  own:'You buy a framed print. It gives you no ownership, sponsorship or other rights to the tree. Please leave the tree as you found it. Walk of Berlin is independent of the city and the park operators.'
 }
};
const storyIds=['dark','light','year','map'];
const storyFile=(lang,file)=>galleryAsset('stories-'+lang+'-'+file);
const storyCss=`
.bt-page .story{border-top:1px solid #c9d2c2;margin:44px auto 0;padding-top:32px}
.story .story-kicker{display:flex;align-items:center;gap:12px;color:#24592f;letter-spacing:.11em;text-transform:uppercase;justify-content:center;font:700 12px/1.5 "Space Grotesk",sans-serif}
.story .story-kicker:before{content:"";width:26px;height:4px;background:#ffe400}
.bt-page .story h2{font-size:clamp(34px,4.1vw,54px);max-width:23em;letter-spacing:-.01em;margin:8px 0 24px;text-wrap:balance}
.story-grid{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,5vw,68px);align-items:center}
.story-side,.story-stage{min-width:0}
.story .story-stage{width:100%;margin:auto;max-width:448px}
.story .story-art{position:relative;display:grid;place-items:center;aspect-ratio:3/4;overflow:hidden;border-radius:12px;background:#ede8dc}
.bt-page .story [data-bt-panel]{width:100%;max-width:none;position:absolute;inset:0;display:grid;place-items:center}
.bt-page .story [data-bt-panel] :is(img,video){height:100%;width:100%;position:absolute;inset:0;object-fit:contain;background:none;border-radius:0}
.bt-page .story [data-bt-panel].story-paper img{height:92%;width:92%;inset:4%;box-shadow:0 6px 12px #3523112b}
.bt-page .story .story-zoom{position:absolute;top:6px;right:6px;width:44px;height:44px;padding:0;display:grid;place-items:center;background:#fffef9;color:#154523;box-shadow:0 2px 6px #0002;border-radius:50%;border:1px solid #c4c6b8;cursor:zoom-in}
.story .story-toggle{display:flex;justify-content:center;gap:4px;flex-wrap:wrap;margin-top:12px}
.bt-page .story-toggle button{flex:1 0 auto;color:#164923;border:1px solid #bac9b6;border-radius:7px;background:transparent;padding:6px 9px;font-size:15px;cursor:pointer}
.bt-page .story-toggle button[aria-pressed=true]{background:#174724;color:white;border-color:#174724}
.story-picks{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.bt-page .story-picks button{position:relative;display:flex;align-items:center;padding:11px 9px;gap:12px;border:1px solid #cbd4c3;border-radius:10px;background:transparent;color:#193e20;text-align:left;cursor:pointer;min-width:0}
.bt-page .story-picks button[aria-pressed=true]{background:#e8efdf;border-color:#1b5e20;box-shadow:inset 0 0 0 1px #1b5e20}
.story-picks img{width:clamp(38px,4vw,56px);height:auto;flex:none;box-shadow:0 2px 5px #0002}
.story-picks strong{display:block;color:#194e25;font:400 clamp(18px,1.8vw,23px)/1.08 Wobby,Arial,sans-serif}
.story-picks small{display:block;color:#475e49;font-size:13px;font-weight:500;line-height:1.28;margin-top:5px}
.story-picks span{overflow-wrap:anywhere;hyphens:auto}
.story .story-text{padding:24px 0 8px;min-height:160px}
.story .story-text p{font-size:clamp(16px,1.4vw,19px);max-width:38ch;text-wrap:pretty}
.story .story-text h3{margin:0 0 10px}
.story .story-note{border-top:1px solid #cbd4c3;padding-top:14px;color:#526454;font-size:14px}
.story dialog{padding:0;border:0;background:transparent;overflow:visible;margin:auto;max-width:96vw;max-height:92dvh}
.story dialog::backdrop{background:#122217e8}
.story dialog img{display:block;width:auto;height:auto;max-width:96vw;max-height:90dvh}
.story dialog button{position:absolute;right:4px;top:4px;width:44px;border:1px solid #ddd;border-radius:50%;background:#fffef9;color:#143a19;cursor:pointer;font-size:24px}
.bt-page .story-how{margin:48px 0 30px;padding:32px clamp(18px,3vw,40px);background:#123a20;border-radius:14px;color:#fffef9}
.bt-page .story-how :is(h2,h3){color:#fffef9}
.story-how ol{display:grid;grid-template-columns:repeat(3,1fr);gap:26px;list-style:none;padding:0;margin:24px 0}
.story-how li{border-top:1px solid #62806a;padding-top:14px}
.bt-page .story-how h3{font-size:clamp(23px,2.1vw,29px);line-height:1.13}
.story-how h3 span{color:#ffe500;margin-right:10px}
.bt-page .story-how p{margin:0;color:#f8faef;font-size:16px}
.bt-page .story-back{padding:12px 20px;background:#ffe600;color:#123a20;border:0;border-radius:8px;cursor:pointer}
.bt-page .story-back:focus-visible{outline-color:white}
.bt-page .story-faq{margin:40px 0 16px}
.bt-page .story-faq~details{margin-top:0}
.bt-page .story-faq~details :is(p,summary){max-width:78ch}
.bt-page .story-faq~details summary{max-width:none;line-height:1.35;gap:14px}
@media(min-width:761px) and (max-width:1030px){.story-picks{grid-template-columns:1fr}.story-picks img{width:34px}.bt-page .story-picks button{padding:6px 10px}.story-picks strong,.story-picks small{display:inline}.story-picks small{margin-left:8px}.story .story-text{min-height:0}}
@media(max-width:760px){
.bt-page .story{margin-top:22px;padding-top:24px}.story .story-kicker{justify-content:flex-start}.bt-page .story h2{margin-bottom:18px}
.story-grid{grid-template-columns:1fr;gap:16px}
.story .story-stage{max-width:min(100%,45svh)}
.story-picks{gap:7px}
.bt-page .story-picks button{padding:8px;gap:8px}
.story-picks img{width:32px}.story-picks small{display:none}
.story .story-text{padding:18px 0 0;min-height:0}
.bt-page .story-text h3{font-size:26px}
.bt-page .story-how{margin:24px 0;padding:24px 18px}.story-how ol{grid-template-columns:1fr;gap:16px;margin:17px 0 22px}
.bt-page .story-how h3{margin-bottom:6px}.story-back{width:100%}
.bt-page .story-toggle button{font-size:14px;padding:6px}
}
`;
function storiesHtml(t,lang,lock){
 const c=storiesCopy[lang],src=file=>storyFile(lang,file);
 const faq=(label,body)=>`<details class="bt-source"><summary>${label}</summary><p>${body}</p></details>`;
 return `<style>${storyCss}</style>
 <section class="bt-gallery story" aria-labelledby="bt-gallery-title">
 <div class="story-kicker">${c.examples}</div><h2 id="bt-gallery-title">${c.headline}</h2>
 <div class="story-grid">
 <div class="story-stage">
 <div class="story-art">
 ${storyIds.map((id,i)=>`<div data-bt-panel="${id}" class="story-paper" ${i?'hidden':''}><img data-src="${src(id+'.jpg')}" width="720" height="960" alt="${c.rows[i][3]}"></div>`).join('')}
 <div data-bt-panel="wall" hidden><img data-src="${src('dark-room.jpg')}" width="1080" height="1440" alt="${c.rows[0][3]} · ${t.room}"></div>
 <div data-bt-panel="film" id="bt-media-film" hidden><video controls playsinline muted preload="none" width="720" height="960" data-poster="${src('dark-room.jpg')}" data-src="${src('room.mp4')}" aria-label="${c.views[2]}"></video></div>
 <button type="button" class="story-zoom" aria-label="${c.zoom}" aria-haspopup="dialog" ${lock}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 4h6v6M4 14v6h6M20 4l-6 6M4 20l6-6"/></svg></button>
 </div>
 <div role="group" class="story-toggle" aria-label="${c.display}">${['print','wall','film'].map((key,i)=>`<button type="button" data-bt-media="${key}" aria-pressed="${i===0}" ${lock}>${i===2?'<svg viewBox="0 0 10 10" width=".7em" height=".7em" aria-hidden="true" focusable="false"><path d="M2 1 9 5 2 9Z" fill="currentColor"/></svg> ':''}${c.views[i]}</button>`).join('')}</div>
 </div>
 <div class="story-side">
 <div role="group" class="story-picks" aria-label="${c.choose}">${c.rows.map(([heading,place],i)=>`<button type="button" data-story="${storyIds[i]}" aria-pressed="${i===0}" ${lock}><img src="${src(storyIds[i]+'.jpg')}" loading="lazy" alt="" width="45" height="60"><span><strong>${heading}</strong><small>${place}</small></span></button>`).join('')}</div>
 <div aria-live="polite" aria-atomic="true" class="story-text"><h3>${c.rows[0][1]}</h3><p>${c.rows[0][2]}</p></div>
 <p class="story-note">${c.note}</p>
 </div></div>
 <dialog aria-label="${c.zoom}"><img alt=""><button type="button" aria-label="${c.close}" autofocus>×</button></dialog>
 </section>
 <section class="story-how" aria-labelledby="bt-how-title"><h2 id="bt-how-title">${c.how}</h2>
 <ol>${c.steps.map(([title,text],i)=>`<li><h3><span aria-hidden="true">0${i+1}</span>${title}</h3><p>${text}</p></li>`).join('')}</ol>
 <button type="button" class="story-back" ${lock}>↑ &nbsp;${c.back}</button></section>
 <h2 class="story-faq">${c.faq}</h2>
 ${c.qa.map(row=>faq(...row)).join('')}
 ${faq(t.sourceQuestion,`<span data-bt-date hidden></span>${c.source} <a href="/sources?post=your-berlin-tree" target="_blank" rel="noopener">${t.sourceLink}</a>`)}
 <details class="bt-source" data-bt-own><summary>${t.ownQ}</summary><p>${c.own} <a href="${t.ownHref}" target="_blank" rel="noopener">${t.ownLink}</a></p></details>`;
}

export const treeHtml = ({ german, early = false, paymentChips = '', makerImg = '' }) => {
  const language = german ? 'de' : 'en';
  const t = T[language], lock = early ? 'disabled data-bt-start' : '';
  const makerSrc = makerImg || new URL('./assets/yusuf-maker.jpg', import.meta.url).href;
  // Page styles travel inside the markup once their text is known. The store redraws this markup several times while it
  // loads; a <link> starts again on every redraw and left a few frames without the page styles (headings in the store's
  // bold weight and size: the font flash of 3 Dec 2026). Only the very first paint can still use the link. The heading
  // font is always set inline; "Wobby" is the store's document-level face, loaded before this markup exists.
  return `<style>.bt-page :is(h1,h2,h3){font-family:"Wobby",Arial,sans-serif;font-weight:400;font-synthesis:none}</style>${pageCss?`<style data-tree-style>${pageCss}</style>`:`<link rel="stylesheet" data-tree-style href="${CSS}">`}
  <main class="wrap bt-page bw-raw" data-tree-host lang="${language}">
  ${isV6Page()?`<section data-v6-slot style="position:relative;display:block;width:100%;min-height:320px">
    <div role="status" style="position:absolute;inset:30px 12px auto;text-align:center;pointer-events:none">${german?'Deine Baumkarte wird geladen …':'Loading your tree map…'}</div>
    <button type="button" class="text-button" style="margin-top:85px" hidden>${german?'Klassische Ansicht öffnen':'Open classic view'}</button>
    <slot name="tree-v6"></slot>
    <div hidden data-prepare role="status" style="position:absolute;inset:0;z-index:2;background:#faf9f2ad;cursor:progress;text-align:center;padding-top:clamp(72px,23vh,220px)"><strong style="display:inline-block;padding:12px 20px;border-radius:8px;color:#123a20;background:#fffef9;box-shadow:0 3px 20px #13251316">${german?'Gleich kannst du loslegen …':'Getting your design ready…'}</strong></div>
  </section>`:`<button type="button" class="text-button" data-v6-open>${german?'Zur neuen Baumkarte':'Open the new tree map'}</button>`}
  <div class="bt-top" ${isV6Page()?'style="display:none" hidden':''}><div class="bt-left">
    <div class="bt-search">
      ${entryGallery(t,lock,true)}
      <p class="bt-kicker">${t.kicker}</p>
      <h1 tabindex="-1">${t.title}</h1>
      <img class="bt-search-image" src="${galleryAsset('room.jpg')}" width="800" height="1000" alt="${t.wallArt}" decoding="async" style="display:none">
      <p class="bt-lead"><span>${t.lead}</span><span class="bt-compact-lead" style="display:none">${t.compactLead}</span><span class="bt-intro-lead" style="display:none">${t.introLead}</span></p>
      <div class="bt-form-stage">
      <form data-tree-search data-bw-da-keep-clear>
        <label for="bt-y">${t.year}</label><input id="bt-y" name="year" type="number" inputmode="numeric" min="1000" max="9999" step="1" placeholder="1995" required ${lock}>
        <div data-bt-name-early><label for="bt-n">${t.name}</label><input id="bt-n" name="printname" type="text" maxlength="64" autocomplete="off" placeholder="${t.namePlaceholder}" ${lock}></div>
        <div data-bt-street-wrap>
          <label for="bt-s">${t.street}</label><input id="bt-s" name="street" type="search" role="combobox" aria-controls="bt-streets" aria-expanded="false" aria-autocomplete="list" autocomplete="off" placeholder="${t.streetPlaceholder}" ${lock}>
          <div class="bt-suggestions" id="bt-streets" role="listbox" hidden></div>
        </div>
        <div data-bt-district-wrap hidden>
          <label for="bt-d">${t.district}</label><select id="bt-d" name="district" ${lock}><option value="">${t.chooseDistrict}</option></select>
        </div>
        <button class="bt-primary" type="submit" ${lock}>${t.find}</button>
        <button class="bt-link" type="button" data-bt-switch ${lock}>${t.districtHelp}</button>
      </form>
      ${growthHtml(t)}
      </div>
      <p id="bt-grow-address" class="bt-grow-address" hidden></p>
      <button class="bt-secondary" type="button" data-bt-mail-cta aria-controls="bt-mail-panel" style="margin-top:8px;min-height:44px" hidden>${t.mailCta}</button>
      <p class="bt-grow-count" data-bt-count hidden></p>
      <button type="button" class="bt-link bt-change" data-bt-change style="display:none">${t.change}</button>
      <button class="bt-primary bt-mobile-customise" type="button" aria-controls="bt-print-form" style="display:none">${t.customise}</button>
      <p class="bt-entry-price"><strong class="bt-intro-instant" style="display:none">${t.instant}</strong></p>
      <ul class="bt-intro-trust" style="display:none">${t.trust.map(label=>`<li>${label}</li>`).join('')}</ul>
      <p class="bt-status" data-bt-far hidden><span></span> <button type="button" class="bt-link" data-bt-far-district>${t.districtSearch}</button></p>
      <p class="bt-status" data-bt-search-status role="status"></p>
      <button type="button" class="bt-link" data-bt-all hidden>${t.searchBerlin}</button>
    </div>
    <section data-bt-result hidden>
      <p class="bt-status" data-bt-conflict role="status" hidden></p>
      <details class="bt-fold" data-bt-fold="about" open><summary>${t.about}</summary>
      <p class="bt-summary"><span data-bt-summary></span></p>
      <p class="bt-chip" data-bt-badge hidden></p><div data-bt-heading><h2 data-bt-species hidden></h2></div>
      <p data-bt-dated></p><p class="bt-location" data-bt-location></p><p data-bt-map hidden></p>
      </details>
    </section>
    <section data-bt-gift hidden>
      <h2 class="bt-gift-title" tabindex="-1" data-bw-da-keep-clear>${t.gift}</h2>
      <form data-bt-gift-form id="bt-print-form">
        <label for="bt-name">${t.name}</label><input id="bt-name" name="name" type="text" maxlength="64" form="bt-print-form" placeholder="${t.namePlaceholder}" required>
        <div data-bt-occasion><label for="bt-occasion">${t.occasion}</label><select id="bt-occasion" name="occasion" form="bt-print-form">${['birth','wedding','together','berlin'].map((value,index)=>`<option value="${value}">${t.occasions[index]}</option>`).join('')}</select></div>
        <label for="bt-theme">${t.theme}</label><select id="bt-theme" name="theme"><option value="dark">${t.dark}</option><option value="light">${t.light}</option></select>
        <p class="bt-date" data-bt-format-line>${t.formatLine}</p>
        <select id="bt-format" name="format" hidden aria-hidden="true" tabindex="-1"></select><select id="bt-frame" name="frame" hidden aria-hidden="true" tabindex="-1"></select>
        <p class="bt-date" data-bt-size-wrap>${t.size} · 30 × 40 cm</p>
        <div data-bt-paper-wrap><label for="bt-paper">${t.paper}</label><select id="bt-paper" name="paper"></select></div>
        <p data-bt-price class="bt-price" role="status" style="margin-bottom:0">${t.waitFormat}</p>
        <p class="bt-ship" data-bw-da-keep-clear style="margin:2px 0 0;font-size:14px;font-weight:500;color:#1B5E20">${t.shipDe}</p>
        <p class="bt-tax" data-bw-da-keep-clear style="margin:2px 0 12px;font-size:12px;color:#4a5548">${t.tax}</p>
        <button class="bt-primary" type="submit" disabled>${t.add}</button>
        <p class="bt-multi-line" data-bt-multi-line hidden>${t.multi}</p>
        <div class="bt-delivery" data-bt-delivery hidden></div>
      </form><p data-bt-cart-status role="status"></p>
      <div class="bt-trust-card" data-bt-trust>
        ${paymentChips ? `<div class="bt-pay-row"><strong>${t.secureCheckout}</strong><div class="bt-pay-marks">${paymentChips}</div></div>` : ''}
        <p class="bt-trust-line" data-bt-trust-physical>${t.physicalTrust}</p>
      </div>
      <div class="bt-maker" data-bt-maker>
        <img src="${makerSrc}" alt="${german ? 'Yusuf, der Berliner Stadtführer hinter Walk of Berlin' : 'Yusuf, the Berlin guide behind Walk of Berlin'}" width="44" height="44" loading="lazy" decoding="async">
        <div><strong>${t.makerTitle}</strong><span>${t.makerSub}</span></div>
      </div>
    </section>
    <section data-bt-mail hidden>
      <details id="bt-mail-panel" class="bt-fold" data-bt-fold="mail" open><summary>${t.mailHeading}</summary>
      <h2>${t.mailHeading}</h2><p>${t.mailLead}</p>
      <form data-bt-mail-form>
        <label for="bt-email">${t.email}</label><input id="bt-email" name="email" type="email" maxlength="180" autocomplete="email" required>
        <input tabindex="-1" type="text" name="website" autocomplete="off" hidden>
        <button class="bt-secondary" type="submit">${t.send}</button>
        <label class="bt-consent"><input type="checkbox" name="offers"> <span>${MARKETING_TEXT[language]}</span></label>
        <a href="${german ? '/de/privacy-policy' : '/privacy-policy'}">${t.privacy}</a>
      </form></details><p data-bt-mail-status role="status"></p>
    </section>
    <section data-bt-facts hidden><dl class="bt-stats" data-bt-stats></dl><p data-bt-onstreet></p><p data-bt-round hidden>${t.round}</p><p class="bt-date">${t.multiple}</p></section>
  </div>
    <div class="bt-visual">${entryGallery(t,lock,false)}<div class="bt-picks" data-bt-picks role="radiogroup" aria-label="${t.picksTitle}" hidden></div><div class="bt-art"><img data-bt-example fetchpriority="high" src="${galleryAsset('room.jpg')}" width="800" height="1000" alt="${t.wallArt}"><span data-bt-caption>${t.sampleCaption}</span><div class="bt-frame" data-bt-frame data-view="frame"><img class="bt-scene-frame" data-bt-scene="frame" alt="" width="760" height="972" decoding="async"><img class="bt-scene-room" data-bt-scene="room" alt="" width="720" height="960" decoding="async"><div class="bt-zoombox"><canvas data-bt-canvas hidden role="img"></canvas></div></div><div class="bt-views" data-bt-views role="group" aria-label="${t.viewsLabel}"><button type="button" data-bt-view="frame" aria-pressed="true">${t.viewFrame}</button><button type="button" data-bt-view="room" aria-pressed="false">${t.viewRoom}</button></div><p class="bt-status" data-bt-preview-status role="status" hidden></p></div><div class="bt-buy" data-bt-buy data-bw-da-keep-clear><div class="bt-buy-name" data-bt-buy-name></div><div class="bt-buy-row"><p class="bt-buy-price"><strong data-bt-price-quick></strong><span>${t.quickLine}</span></p><button class="bt-primary" type="submit" form="bt-print-form" data-bt-quick disabled>${t.add}</button></div></div></div>
  </div>
  ${isV6Page()?storiesHtml(t,language,lock):`  ${stepsHtml(t)}
  ${galleryHtml(t,german,lock)}
  ${printDetailsHtml(t,german,lock)}
  <details class="bt-source"><summary>${t.exclusiveQ}</summary><p>${t.exclusiveA}</p></details>
  <details class="bt-source"><summary>${t.sourceQuestion}</summary><p data-bt-date></p><p>${t.sourceAnswer} <a href="/sources?post=your-berlin-tree">${t.sourceLink}</a></p></details>
  <details class="bt-source" data-bt-own><summary>${t.ownQ}</summary><p>${t.ownA} <a href="${t.ownHref}" target="_blank" rel="noopener">${t.ownLink}</a></p></details>`}
  <details class="bt-gpsr" data-bt-gpsr><summary>${t.gpsrQ}</summary><p>${t.gpsrBody}</p></details>
</main>`;
};

async function readJson(url, init) {
  const res = await fetch(url, { credentials:'omit', cache:'no-store', referrerPolicy:'no-referrer', ...init });
  const result = await res.json();
  if (!res.ok) throw Error(result.code || result.status || 'TREE_REQUEST_FAILED');
  return result;
}

const proofFromUrl = () => {
  const proof = new URLSearchParams(location.hash.slice(1)).get(PROOF);
  return proof && /^[A-Za-z0-9._-]{24,375}$/.test(proof) ? proof : '';
};
const option = (label,value) => new Option(label,value);

export function mountTree(host, app) {
  const slot=host.querySelector('[data-v6-slot]');
  let mapEditor=null;
  // Wix briefly mounts an early copy, then reparents or replaces the store.
  // Never let a visitor type in a frame that is about to be discarded.
  function syncEditorAccess(){
    if(!slot)return;
    const waiting=!app.owner.revealed;
    // The initial Wix element is replaced. Moving an iframe to the new owner reloads it.
    if(!mapEditor){
      slot.querySelector('[role=status]').hidden=waiting;
      slot.style.minHeight=waiting?'min(85vh, 1050px)':'320px';
      if(!waiting)mapEditor=mountV6(host,app);
    }
    const frame=app.owner.querySelector('iframe[slot="tree-v6"]');
    if(frame){
      frame.inert=waiting;
      frame.style.pointerEvents=waiting?'none':'auto';
    }
    const area=slot;
    area.setAttribute('aria-busy',String(waiting));
    const message=area.querySelector('[data-prepare]');
    if(message)message.hidden=!waiting;
    const content=host.querySelector('.story');
    if(content)content.inert=waiting;
  }
  syncEditorAccess();

  host.querySelector('[data-v6-open]')?.addEventListener('click',()=>classicLink(false));
  const { config, german } = app;
  const language = german ? 'de' : 'en', t = T[language], startedAt = Date.now();
  const scope = new AbortController();
  const on = (el,event,handler) => el.addEventListener(event,handler,{signal:scope.signal});
  const $ = sel => host.querySelector(sel);
  const search = $('[data-tree-search]'), street = search.elements.street, year = search.elements.year, district = search.elements.district;
  const scene = $('[data-bt-growth]');
  const menu = $('#bt-streets'), status = $('[data-bt-search-status]'), switcher = $('[data-bt-switch]');
  for(const control of host.querySelectorAll('[data-bt-start]'))control.disabled=false;
  const resultBox = $('[data-bt-result]'), emailBox = $('[data-bt-mail]'), giftBox = $('[data-bt-gift]');
  const emailCta = $('[data-bt-mail-cta]'), emailFold = $('[data-bt-fold=mail]');
  const emailForm = $('[data-bt-mail-form]'), gift = $('[data-bt-gift-form]');

  const heading=$('h1'), searchCard=$('.bt-search'), facts=$('[data-bt-facts]');
  const giftHeading=$('.bt-gift-title'), species=$('[data-bt-species]');
  const visual=$('.bt-visual');
  // 11 Dec 2026 (Yusuf: "Tamam yap", phone review of 10 Dec): the name can be typed next to the year, the matched print is shown in its natural
  // wood frame (or in a room), and on a phone the name field and a price + Add to cart row sit right under the print.
  const nameEarly=search.elements.printname, nameLabel=$('label[for=bt-name]'), nameInput=$('#bt-name'), buyName=$('[data-bt-buy-name]');
  const frameBox=$('[data-bt-frame]'), viewButtons=[...host.querySelectorAll('[data-bt-view]')];
  const SCENES={frame:new URL('./assets/berlin-tree-frame-view.webp?v=tree-place-20261211-v1',import.meta.url).href,room:new URL('./assets/berlin-tree-room-view.webp?v=tree-place-20261211-v1',import.meta.url).href};
  function loadScenes(){
    for(const img of frameBox.querySelectorAll('[data-bt-scene]'))if(!img.getAttribute('src'))img.src=SCENES[img.dataset.btScene];
  }
  function setView(id){
    frameBox.dataset.view=id;
    for(const button of viewButtons)button.setAttribute('aria-pressed',String(button.dataset.btView===id));
  }
  for(const button of viewButtons)on(button,'click',()=>{loadScenes();setView(button.dataset.btView);app.track('view-'+button.dataset.btView);});
  // One name: whatever is typed in either field is the name on the print.
  on(nameInput,'input',()=>{nameEarly.value=nameInput.value;nameInput.setCustomValidity('');});
  on(nameInput,'invalid',()=>{nameInput.setCustomValidity(nameInput.value.trim()?'':t.nameNeeded);});
  on(nameEarly,'input',()=>{if(!host.classList.contains('bt-matched'))return;nameInput.value=nameEarly.value;nameInput.dispatchEvent(new Event('input',{bubbles:true}));});
  const growthAddress = $('#bt-grow-address');
  const map = $('[data-bt-map]'), canvas = $('[data-bt-canvas]'), example = $('[data-bt-example]');
  const mediaButtons=[...host.querySelectorAll('[data-bt-media]')],panels=[...host.querySelectorAll('[data-bt-panel]')];
  const gallery=$('.bt-gallery'), roomVideo=gallery.querySelector('[data-bt-panel=film] video'), watchVideo=gallery.querySelector('[data-bt-panel=watch] video');
  // 4 Dec 2026 (film2): the store re-parents the page content once, a few seconds after load. A video that was playing (or just started) is then
  // aborted by the browser and stays stuck. Remember the visitor's play intent; on abort/emptied while it is set, reload and play again.
  // Loop guard: ignore the events of our own load(), at most 3 restarts per video, intent cleared on pause and ended.
  function keepPlaying(video){
    let want=false,restarts=0,own=false,last=0;
    on(video,'play',()=>{want=true;});
    on(video,'pause',()=>{want=false;});
    on(video,'ended',()=>{want=false;restarts=0;last=0;});
    on(video,'loadstart',()=>{own=false;});
    on(video,'timeupdate',()=>{if(video.currentTime>0)last=video.currentTime;});
    const restart=()=>{
      if(!want||own||restarts>=3||!video.isConnected||!video.hasAttribute('src'))return;
      restarts++;own=true;const at=last;
      video.addEventListener('loadedmetadata',()=>{if(at>1)try{video.currentTime=at;}catch{}},{once:true});
      video.load();
      video.play().catch(()=>{want=false;});
    };
    on(video,'emptied',restart);
    on(video,'abort',restart);
  }
  if(watchVideo)keepPlaying(watchVideo);
  keepPlaying(roomVideo);
  const entryGalleries=[...host.querySelectorAll('[data-bt-entry-gallery]')];
  for(const entry of entryGalleries) for(const button of entry.querySelectorAll('[data-bt-entry-view]')) {
    on(button,'click',()=>{
      const id=button.dataset.btEntryView, [url,alt]=heroMedia(t,id);
      for(const panel of entryGalleries) {
        panel.dataset.view=id;
        const img=panel.querySelector('img');img.src=galleryAsset(url);img.alt=alt;
        for(const choice of panel.querySelectorAll('[data-bt-entry-view]'))choice.setAttribute('aria-pressed',String(choice.dataset.btEntryView===id));
      }
    });
  }
  const detailButtons=[...host.querySelectorAll('[data-bt-detail]')];
  for(const button of detailButtons)on(button,'click',()=>{
    for(const detail of detailButtons)detail.setAttribute('aria-pressed',String(detail.dataset.btDetail===button.dataset.btDetail));
  });
  function loadGalleryImage(panel){
    const img=panel?.querySelector('img[data-src]');
    if(img&&!img.hasAttribute('src'))img.src=img.dataset.src;
    const film=panel?.querySelector('video[data-poster]');
    if(film&&film===watchVideo&&!film.hasAttribute('poster'))film.poster=film.dataset.poster;
  }
  const activePanel=()=>panels.find(panel=>!panel.hidden);
  const galleryObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting)){
      loadGalleryImage(activePanel());galleryObserver.disconnect();
    }
  },{rootMargin:'160px'}):null;
  let storyId='dark',display='print';
  const storyMode=gallery.classList.contains('story');
  function chooseExample(view) {
    display=view;
    const i=storyIds.indexOf(storyId),c=storiesCopy[language],row=c.rows[i];
    const wall=gallery.querySelector('[data-bt-panel=wall] img');
    wall.dataset.src=storyFile(language,storyId+'-room.jpg');
    wall.alt=row[3]+' · '+t.room;
    if(view==='wall')wall.src=wall.dataset.src;
    const panelId=view==='print'?storyId:view;
    for(const choice of mediaButtons)choice.setAttribute('aria-pressed',String(choice.dataset.btMedia===view));
    for(const panel of panels)panel.hidden=panel.dataset.btPanel!==panelId;
    for(const button of gallery.querySelectorAll('[data-story]'))button.setAttribute('aria-pressed',String(view!=='film'&&button.dataset.story===storyId));
    $('.story-zoom').hidden=view==='film';
    $('.story-text h3').textContent=view==='film'?c.views[2]:row[1];
    $('.story-text p').textContent=view==='film'?(german?'Vier Beispiele im Naturholzrahmen, jeweils 30 × 40 cm.':'Four sample prints in a natural wood frame, each 30 × 40 cm.'):row[2];
    if(view!=='film'){roomVideo.pause();loadGalleryImage(activePanel());}
  }
  if(storyMode){
    const modal=gallery.querySelector('dialog'),large=modal.querySelector('img');
    for(const item of gallery.querySelectorAll('[data-story]'))on(item,'click',()=>{
      storyId=item.dataset.story;
      chooseExample(display==='film'?'print':display);
    });
    on($('.story-zoom'),'click',()=>{
      const img=activePanel().querySelector('img');
      large.src=img.dataset.src;large.alt=img.alt;modal.showModal();
    });
    on(modal,'click',event=>{if(event.target!==large)modal.close();});
    on($('.story-back'),'click',()=>{
      const frame=app.owner.querySelector('iframe[slot="tree-v6"]');
      const area=$('[data-v6-slot]');
      frame?.focus({preventScroll:true});
      const offset=area.getBoundingClientRect().top- (innerWidth<=760?115:90);
      window.scrollBy({top:offset,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    });
  }

  function selectMedia(id){
    if(storyMode)return chooseExample(id);
    for(const choice of mediaButtons)choice.setAttribute('aria-pressed',String(choice.dataset.btMedia===id));
    for(const panel of panels)panel.hidden=panel.dataset.btPanel!==id;
  }
  if(galleryObserver)galleryObserver.observe(gallery);else loadGalleryImage(activePanel());
  for(const button of mediaButtons)on(button,'click',()=>{
    selectMedia(button.dataset.btMedia);
    if(button.dataset.btMedia!=='watch')watchVideo?.pause();
    if(button.dataset.btMedia==='film'){
      if(!roomVideo.hasAttribute('poster'))roomVideo.poster=roomVideo.dataset.poster;
      if(!roomVideo.hasAttribute('src')){
        roomVideo.preload='auto';
        roomVideo.src=roomVideo.dataset.src;
        roomVideo.load();
      }
      // Selecting the room video is the visitor's play gesture. Native controls remain available for replay.
      roomVideo.play().catch(()=>{});
    }else{if(!storyMode){roomVideo.pause();loadGalleryImage(activePanel());}}
  });

  let registryPromise, generaPromise, list = [], selected = null, active = -1, districtMode = false;
  // Street and district share a single optional search field.: the visitor picks a year and a district, the page picks the tree.
  // The order of the first 24 is drawn once per year and district for this visit, so the same search shows the same trees again.
  const picks = new Map(), unprintable = new Set();
  let skips = 0, growth, searched = Boolean(proofFromUrl());
  let ranking, shown, index = 0, searchTicket = 0, matchTicket = 0, resultTicket = 0;
  let exclusionMessage = '';
  let emailInFlight = false, mailKey = null, editor;

  const registryUrl = new URL(config.registryUrl, location.href);
  function registry() {
    registryPromise ??= openRegistry(registryUrl).then(store => {
      year.max = Math.min(Number(store.acquiredDate.slice(0,4)),new Date().getFullYear());
      district.replaceChildren(option(t.chooseDistrict,''),...store.catalog.districts.map((d,i)=>option(d,String(i))));
      $('[data-bt-date]').textContent = t.date + ' ' + new Intl.DateTimeFormat(language,{dateStyle:'long',timeZone:'UTC'}).format(new Date(store.acquiredDate+'T12:00:00Z'));
      return store;
    }).catch(error=>{registryPromise=null;throw error;});
    return registryPromise;
  }
  function genera(store) {
    generaPromise ??= store.loadGenera().catch(error=>{generaPromise=null;throw error;});
    return generaPromise;
  }
  function mailEndpoint(action, proof) {
    const url = new URL(config.mailUrl,location.href);
    url.searchParams.set('action',action);
    if(proof)url.searchParams.set('p',proof);
    return url;
  }
  // The district list comes from the register, so read it before the visitor opens the list.
  const warm=()=>{registry().catch(()=>{});};
  on(year,'focus',warm);on(district,'pointerdown',warm);on(district,'focus',warm);
  if(!slot)setTimeout(()=>{if(!scope.signal.aborted)warm();},1200);
  on(gift.elements.name,'input',()=>{if(gift.elements.name.value.trim())app.track('name');});
  // Phone layout after a direct search (7 Dec 2026, Yusuf: "formun üstünde poster gözüksün, aşağıdaki bilgileri collapse"):
  // one address strip with a change link, the poster, the form; delivery, the tree facts, the email box and the gallery fold
  // closed. Desktop and the email-link page keep every fold open and look as before.
  const phoneQuery=window.matchMedia('(max-width:720px)');
  const conflictLine=$('[data-bt-conflict]'), aboutFold=$('[data-bt-fold=about]');
  let foldScript=false;
  const compact=()=>phoneQuery.matches&&host.classList.contains('bt-matched')&&host.classList.contains('bt-inline');
  const folds=()=>host.querySelectorAll('details[data-bt-fold]');
  function setFolds(open){foldScript=true;for(const fold of folds())fold.open=open;queueMicrotask(()=>{foldScript=false;});}
  function arrange(){
    const occasion=$('[data-bt-occasion]');
    if(compact()){
      if(conflictLine.parentElement!==searchCard)searchCard.append(conflictLine);
      if(facts.parentElement!==aboutFold)aboutFold.append(facts);
      if(nameInput.parentElement!==buyName)buyName.append(nameLabel,nameInput,occasion);
    }else{
      if(conflictLine.parentElement!==resultBox)resultBox.prepend(conflictLine);
      if(facts.parentElement!==emailBox.parentElement||facts.previousElementSibling!==emailBox)emailBox.after(facts);
      if(nameInput.parentElement!==gift)gift.prepend(nameLabel,nameInput,occasion);
    }
    if(!compact())setFolds(true);
  }
  on(phoneQuery,'change',arrange);
  host.addEventListener('toggle',event=>{
    const fold=event.target;
    if(slot&&fold.open&&fold.querySelector?.('[data-bt-date]'))warm();
    if(!foldScript&&fold.open&&fold.dataset?.btFold&&compact())app.track('collapse-'+fold.dataset.btFold);
  },{capture:true,signal:scope.signal});
  on($('[data-bt-change]'),'click',()=>{
    app.track('change');changeSearch();
    year.focus({preventScroll:true});searchCard.scrollIntoView({block:'start'});
  });
  let posterSeen=false;
  const posterWatch=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
    if(!posterSeen&&host.classList.contains('bt-matched')&&entries.some(entry=>entry.isIntersecting&&!canvas.hidden)){
      posterSeen=true;app.track('poster-seen');
    }
  },{threshold:.5}):null;
  posterWatch?.observe(canvas);
  scope.signal.addEventListener('abort',()=>posterWatch?.disconnect(),{once:true});
  function closeMenu() {
    menu.hidden=true;street.setAttribute('aria-expanded','false');street.removeAttribute('aria-activedescendant');active=-1;
  }
  function invalidateSearch() {
    searchTicket++;
    const restoreFocus=growth&&scene.contains(scene.getRootNode().activeElement);
    growth?.stop();growth=null;
    matchTicket++;
    resultTicket++;exclusionMessage='';
    editor?.clear();
    shown=null;ranking=null;mailKey=null;clearCandidates();
    host.classList.remove('bt-matched','bt-inline');
    arrange();
    delete host.dataset.btSearching;
    resultBox.after(giftBox);
    growthAddress.hidden=true;growthAddress.textContent='';
    $('[data-bt-count]').hidden=true;$('[data-bt-count]').textContent='';
    heading.textContent=t.title;$('.bt-kicker').after(heading);searchCard.hidden=false;
    giftBox.hidden=true;facts.hidden=true;canvas.hidden=true;example.hidden=false;
    $('[data-bt-caption]').hidden=false;$('[data-bt-preview-status]').hidden=true;
    map.hidden=true;map.replaceChildren();
    resultBox.hidden=true;emailBox.hidden=true;emailCta.hidden=true;
    $('[data-bt-all]').hidden=true;
    status.textContent='';delete resultBox.dataset.btGisid;
    if(restoreFocus)year.focus({preventScroll:true});
  }
  const changeSearch=()=>{invalidateSearch();year.focus();};
  on($('.bt-mobile-customise'),'click',()=>{
    giftHeading.focus({preventScroll:true});
    giftBox.scrollIntoView({block:'start'});
  });
  on(emailCta,'click',()=>{
    if(emailBox.hidden)return;
    emailFold.open=true;
    emailForm.elements.email.focus({preventScroll:true});
    emailFold.scrollIntoView({block:'center'});
  });
  on($('[data-bt-grow-change]'),'click',changeSearch);
  on(year,'input',invalidateSearch);
  on(district,'change',invalidateSearch);
  function choose(i) {
    if (!list[i]) return;
    selected=list[i];
    street.value=selected.name+' · '+selected.district;
    closeMenu();
  }
  function suggestions(matches) {
    list = matches;
    menu.replaceChildren(...list.map(({name,district},i)=>{
      const row=document.createElement('div');
      row.setAttribute('role','option');row.id='bt-o'+i;row.dataset.option=String(i);
      row.textContent=name+' · '+district;
      return row;
    }));
    menu.hidden=!list.length;street.setAttribute('aria-expanded',String(!!list.length));active=-1;
  }
  on(street,'input',async ()=>{
    invalidateSearch();selected=null;
    const value=street.value;
    try{const store=await registry();if(!scope.signal.aborted&&street.value===value&&!districtMode)suggestions(store.search(value));}
    catch {status.textContent=t.unavailable;}
  });
  on(street,'keydown',event=>{
    if(event.key==='Escape'){closeMenu();return;}
    if(menu.hidden)return;
    if(event.key==='Enter'&&active>=0){event.preventDefault();choose(active);return;}
    if(!['ArrowDown','ArrowUp'].includes(event.key))return;
    event.preventDefault();
    const forward=event.key==='ArrowDown';
    active=active<0?(forward?0:list.length-1):(active+(forward?1:list.length-1))%list.length;
    menu.querySelectorAll('[role=option]').forEach((row,i)=>row.setAttribute('aria-selected',String(i===active)));
    street.setAttribute('aria-activedescendant','bt-o'+active);
  });
  on(menu,'pointerdown',event=>{const row=event.target.closest('[data-option]');if(!row)return;event.preventDefault();choose(Number(row.dataset.option));});
  on(street,'focus',()=>{
    if(phoneQuery.matches)street.scrollIntoView({block:'start',behavior:'smooth'});
  });
  on(street,'blur',()=>closeMenu());
  function setDistrictMode(enabled){
    districtMode=enabled;closeMenu();
    $('[data-bt-street-wrap]').hidden=districtMode;
    $('[data-bt-district-wrap]').hidden=!districtMode;
    switcher.textContent=districtMode?t.streetHelp:t.districtHelp;
  }
  on(switcher,'click',()=>{
    invalidateSearch();setDistrictMode(!districtMode);
    app.track(districtMode?'switch-district':'switch-street');
    (districtMode?district:street).focus();
    if(districtMode)registry().catch(()=>{status.textContent=t.unavailable;});
  });

  function speciesName(tree) {
    const common=tree.genus?.[language], latin=tree.genus?.latin;
    return common && common!==latin ? common+' · '+latin : (common||latin||t.genusMissing);
  }
  function showHeading(tree, plantingYear, fromMail, printText) {
    const title=fromMail?heading:species;
    species.hidden=fromMail;
    title.textContent=speciesName(tree);
    const parent=$('[data-bt-heading]');
    if(fromMail&&heading.parentElement!==parent)parent.append(heading);
    $('[data-bt-dated]').textContent=t.dated(plantingYear);
    const {location,district}=printText??posterText({tree,year:plantingYear,language});
    $('[data-bt-location]').textContent=[location,district].filter(Boolean).join(' · ');
    growthAddress.textContent=fromMail?'':location;
    growthAddress.hidden=fromMail;
    const values=[tree.heightM,tree.girthCm,tree.crownM];
    const type=['m','cm','m'];
    const stats=values.flatMap((v,i)=>{
      if(v===null)return [];
      const term=document.createElement('dt'), detail=document.createElement('dd');
      term.textContent=t.stats[i];detail.textContent=v.toLocaleString(language)+' '+type[i];return [term,detail];
    });
    $('[data-bt-stats]').replaceChildren(...stats);
  }
  async function openMatch(store, selection, tree, fromMail, table, linkProof, prepared, keepView=false) {
    const ticket=++matchTicket;
    editor?.clear();
    const current=()=>ticket===matchTicket&&!scope.signal.aborted;
    if(!$('[data-bt-editor-style]')){
      const style=document.createElement('link');
      style.rel='stylesheet';style.href=new URL('./tree/print-editor.css?v=store-notes-20261224-v1',import.meta.url);
      style.dataset.btEditorStyle='';host.prepend(style);
    }
    host.classList.add('bt-matched');
    host.classList.toggle('bt-inline',!fromMail);
    // 11 Dec 2026 (release 2): a card switch keeps the view and does not count poster-seen again; a new result opens Framed.
    loadScenes();if(!keepView){setView('frame');posterSeen=false;}
    arrange();
    if(compact()){
      setFolds(false);
      // The search card shrinks to one strip; a visitor who scrolled down to tap Find would land below the poster.
      requestAnimationFrame(()=>{
        if(current()&&compact()&&searchCard.getBoundingClientRect().top<100)searchCard.scrollIntoView({block:'start',behavior:'instant'});
      });
    }
    if(!fromMail&&giftBox.parentElement!==visual)visual.prepend(giftBox);
    giftHeading.textContent=fromMail?t.gift:t.customise;
    if(fromMail)giftHeading.removeAttribute('aria-describedby');
    else giftHeading.setAttribute('aria-describedby',growthAddress.id);
    resultBox.dataset.btGisid=selection.gisid;
    searchCard.hidden=fromMail;resultBox.hidden=false;giftBox.hidden=false;facts.hidden=false;
    emailBox.hidden=fromMail;emailCta.hidden=fromMail;
    example.hidden=true;canvas.hidden=true;$('[data-bt-caption]').hidden=true;
    const label=$('[data-bt-preview-status]');label.hidden=false;label.textContent=t.previewWait;
    map.hidden=true;map.replaceChildren();$('[data-bt-cart-status]').textContent='';
    const conflict=conflictLine;
    conflict.textContent=exclusionMessage;conflict.hidden=!exclusionMessage;
    showHeading(tree,selection.year,fromMail,prepared?.text);
    if(fromMail){app.track('mail-open');focusHeading();}
    try {
      const {mountPrintEditor}=await import('./tree/print-editor.js?v=store-notes-20261224-v1');
      if(!current())return;
      editor??=mountPrintEditor({$,on,t,language,german,assetURL,scope,app:()=>app,
        reserve:(identity,proof)=>beginTreeCart(config.mailUrl,identity,proof),compact,
        reservationDate:expiresAt=>treeReservationDate(expiresAt,language),
      });
      await editor.open(store,selection,fromMail?tree:null,table,full=>{
        if(!current())return;
        showHeading(full.tree,selection.year,fromMail,full.text);
      },linkProof,reason=>moveAfterConflict(reason,selection,tree,fromMail),prepared);
    } catch {
      if(!current())return;
      // Some register trees cannot be printed (too few neighbours for the map, mostly at the city's edge). The visitor did
      // not choose this tree, so the page moves on to the next one by itself instead of showing an error (3 Dec 2026).
      if(!fromMail&&tree===shown&&ranking?.matches[index+1]&&skips<12){
        unprintable.add(tree.gisid);skips+=1;index+=1;void showResult(store,table);return;
      }
      label.hidden=false;label.textContent=t.previewFail;
    }
  }
  function focusHeading() {
    if(host.classList.contains('bt-inline')){
      giftHeading.focus({preventScroll:true});
    }else{
      heading.focus({preventScroll:true});
      resultBox.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  const candidateBox=$('[data-bt-picks]');
  let candidateChoices=[], activeCandidate=null;
  function clearCandidates(){
    candidateChoices=[];activeCandidate=null;candidateBox.hidden=true;candidateBox.replaceChildren();
  }
  function paintCandidates(){
    candidateBox.hidden=candidateChoices.length<2;
    candidateBox.replaceChildren(...candidateChoices.map(({tree, entry},position)=>{
      const button=document.createElement('button');
      button.type='button';button.setAttribute('role','radio');
      const checked=tree.gisid===activeCandidate?.tree.gisid;
      button.setAttribute('aria-checked',String(checked));button.tabIndex=checked?0:-1;
      const streetName=lastResultInputs.store.catalog.streets[lastResultInputs.street]?.[0];
      // One line each (species, height, place) so the card row keeps one height on a phone; the badge names the street.
      const place=entry.onStreet?t.pickHere:streetName&&entry.distanceM!=null?t.pickAway(formatDistance(entry.distanceM,language)):tree.place||tree.district;
      const lines=[tree.genus?.[language]||tree.genus?.latin||t.genusMissing,tree.heightM?Math.round(tree.heightM).toLocaleString(language)+' m':'',place||''];
      button.append(...lines.map((text,i)=>{const line=document.createElement(i?'span':'strong');line.textContent=text;return line;}));
      button.title=lines.filter(Boolean).join(' · ');
      on(button,'click',()=>{
        if(checked||app.busy())return;
        exclusionMessage='';
        setCandidate(candidateChoices[position],lastResultInputs.store,lastResultInputs.table,true);
        const role=candidateChoices[position]?.role;
        if(role==='tall'||role==='genus')app.track(role==='tall'?'pick-2':'pick-3');
        candidateBox.children[position]?.focus({preventScroll:true});
      });
      on(button,'keydown',event=>{
        const offset={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[event.key];
        if(!offset)return;
        event.preventDefault();
        candidateBox.children[(position+offset+candidateChoices.length)%candidateChoices.length]?.click();
      });
      return button;
    }));
  }
  function candidateEntry(entry,store,table){
    const tree=describeTree(entry.row,store.catalog,table);
    const streetId=lastResultInputs.street;
    const far=entry.distanceM!==null&&entry.distanceM>NEAR_LIMIT_M;
    const identity={...treeIdentity({gisid:tree.gisid,year:ranking.year,version:store.version}),street:far?null:streetId};
    return {entry,tree,identity,far};
  }
  function setCandidate(candidate,store,table,switching=false){
    const {entry,tree,identity,prepared}=candidate;
    activeCandidate=candidate;shown=tree;shownIdentity=identity;
    mailKey=crypto.randomUUID();
    const streetName=store.catalog.streets[lastResultInputs.street]?.[0];
    const badge=$('[data-bt-badge]');
    badge.hidden=entry.distanceM===null;
    badge.textContent=entry.onStreet?t.here:streetName?nearText({street:streetName,distanceM:entry.distanceM},language):'';
    // The far notice speaks about the nearest free tree of the search (the first card), never about a card picked later.
    const lead=candidateChoices[0]??candidate, farNotice=$('[data-bt-far]');
    farNotice.hidden=!lead.far;
    if(lead.far){
      farNotice.querySelector('span').textContent=t.far(ranking.year,formatDistance(lead.entry.distanceM,language));
      if(!switching)app.track('far');
    }
    $('[data-bt-mail-status]').textContent='';
    if(switching)void growth?.finish(tree,store.acquiredDate,tree.genus?.[language]||tree.genus?.latin||t.genusMissing);
    paintCandidates();
    void openMatch(store,identity,shown,false,table,undefined,prepared,switching);
  }
  async function buildChoices(first,available,store,table,current,previous){
    const choices=[first,...previous.filter(candidate=>candidate!==first&&available.includes(candidate.entry))];
    const others=available.filter(entry=>!choices.some(candidate=>candidate.entry===entry)).map(entry=>candidateEntry(entry,store,table));
    first.role??='first';
    for(const [role,choose] of [
      ['tall',() => others.reduce((best,item)=>item.tree.heightM!=null&&(!best||item.tree.heightM>best.tree.heightM)?item:best,null)],
      ['genus',() => others.find(item=>!choices.some(pick=>pick.tree.genus?.latin===item.tree.genus?.latin))],
    ]){
      // After a conflict a kept card may already hold this role: then the slot is filled with the next tree instead.
      const taken=choices.some(pick=>pick.role===role);
      while(choices.length<3&&others.length&&current()){
        const next=(taken?null:choose())??others[0];
        next.role=taken?'fill':role;
        others.splice(others.indexOf(next),1);
        try{
          next.prepared=await loadPosterState(store,{...next.identity,theme:'dark',language,...APPROVED_DESIGN},table);
          choices.push(next);break;
        }catch{unprintable.add(next.tree.gisid);}
      }
    }
    if(!current())return;
    candidateChoices=choices;
    paintCandidates();
    if(choices.length>1&&!previous.length)app.track('picks-shown');
  }
  async function showResult(store, table, animation, previous=[]) {
    const ticket=++resultTicket;
    const matches=ranking.matches;
    const current=()=>ticket===resultTicket&&!scope.signal.aborted;
    let entry, available;
    while(index<matches.length){
      const pool=matches.slice(index,index+24);
      const candidates=pool.filter(item=>!unprintable.has(item.row[0]));
      let states;
      if(candidates.length){
        try{states=await treeAvailability(config.mailUrl,candidates.map(item=>item.row[0]));}
        catch{
          if(ticket===resultTicket){
            invalidateSearch();status.textContent=t.unavailable;
          }
          return false;
        }
      }
      if(ticket!==resultTicket||scope.signal.aborted)return false;
      available=candidates.filter(item=>!['sold','reserved'].includes(states?.[item.row[0].toLowerCase()]?.status));
      [entry]=available;
      if(entry){index+=pool.indexOf(entry);break;}
      index+=pool.length;
    }
    if(!entry){
      const notice=exclusionMessage;
      invalidateSearch();status.textContent=[notice,t.noFree].filter(Boolean).join(' ');
      return false;
    }
    const first=previous.find(candidate=>available.includes(candidate.entry))??candidateEntry(entry,store,table);
    const {tree,identity}=first;
    let prepared=first.prepared;
    if(!prepared){
      try{
        prepared=await loadPosterState(store,{...identity,theme:'dark',language,...APPROVED_DESIGN},table);
      }catch{
        if(!current())return false;
        unprintable.add(tree.gisid);
        index+=1;
        if(++skips<=12&&index<matches.length)return showResult(store,table,animation,previous);
        invalidateSearch();status.textContent=t.unavailable;
        return false;
      }
    }
    if(!current())return false;
    await growth?.finish(tree,store.acquiredDate,tree.genus?.[language]||tree.genus?.latin||t.genusMissing);
    if(!current())return false;
    first.prepared=prepared;
    candidateChoices=[first];
    setCandidate(first,store,table);
    void buildChoices(first,available,store,table,current,previous);
    const yearCount=$('[data-bt-count]');
    yearCount.textContent=t.yearCount(ranking.berlinCount,ranking.year);
    yearCount.hidden=false;
    $('[data-bt-onstreet]').textContent=ranking.streetCount===null?'':t.named(ranking.streetYearCount,ranking.streetCount);
    $('[data-bt-round]').hidden=!ranking.approximateYear;
    $('[data-bt-mail-status]').textContent='';
    app.track('result');
    return true;
  }
  let lastResultInputs, shownIdentity;
  async function moveAfterConflict(reason, selection, tree, fromMail) {
    const message = reason==='sold'?t.sold:t.held;
    if(!fromMail&&ranking){
      exclusionMessage=message;
      editor?.clear();
      if(activeCandidate)unprintable.add(activeCandidate.tree.gisid);
      skips=0;
      // No cards on screen while the next free tree is looked up, so a tap cannot be overwritten by the re-search.
      const rest=candidateChoices.filter(candidate=>candidate!==activeCandidate);
      clearCandidates();
      if(await showResult(lastResultInputs.store,lastResultInputs.table,false,rest))focusHeading();
      return;
    }
    invalidateSearch();exclusionMessage=message;status.textContent=message;
    const ticket=searchTicket;
    try{
      const store=await registry();
      if(scope.signal.aborted||ticket!==searchTicket)return;
      year.value=selection.year;
      if(selection.street!==null&&selection.street!==undefined){
        const pinned=selection.version===store.version?store:await openRegistry(registryUrl,undefined,selection.version);
        if(scope.signal.aborted||ticket!==searchTicket)return;
        const savedStreet=pinned.catalog.streets[selection.street];
        const corresponding=savedStreet&&store.search(savedStreet[0]).find(item=>
          item.name===savedStreet[0]&&item.district===pinned.catalog.districts[savedStreet[1]]);
        if(corresponding){
          setDistrictMode(false);
          selected=corresponding;
          street.value=selected.name+' · '+selected.district;
          await find(false,selection.gisid);
          return;
        }
      }
      const districtIndex=store.catalog.districts.indexOf(tree.district);
      if(districtIndex<0){status.textContent=[message,t.noFree].join(' ');return;}
      setDistrictMode(true);
      district.value=String(districtIndex);
      await find(false,selection.gisid);
    }catch{status.textContent=[message,t.unavailable].join(' ');}
  }
  async function find(all = false, excluded = '') {
    const ticket=++searchTicket;
    all=all||(districtMode?district.value==='':!street.value.trim());
    $('[data-bt-far]').hidden=true;
    const animate=!searched&&!excluded&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
    searched=true;
    growth?.stop();growth=null;
    resultTicket++;matchTicket++;editor?.clear();
    if(!excluded)exclusionMessage='';
    const targetYear = Number(year.value);
    host.dataset.btSearching='';
    const stage=startGrowth({scene,search,year:targetYear,t,language,assetURL,signal:scope.signal,track:step=>app.track(step),animate});
    growth=stage;
    // The mobile entry card is taller than the search card. Reveal the existing animation if the collapsed gallery left it above the sticky header.
    if(animate&&matchMedia('(max-width:720px)').matches)requestAnimationFrame(()=>{
      if(!scope.signal.aborted&&growth===stage&&searchCard.getBoundingClientRect().top<110)
        searchCard.scrollIntoView({block:'start',behavior:'instant'});
    });
    status.textContent=animate?'':t.wait;$('[data-bt-all]').hidden=true;
    resultBox.hidden=true;emailBox.hidden=true;emailCta.hidden=true;shown=null;mailKey=null;clearCandidates();
    try{
      const store=await registry();
      if(ticket!==searchTicket||scope.signal.aborted)return;
      stage.setEndYear(Number(store.acquiredDate.slice(0,4)));
      let selectedStreet=null;
      if(!districtMode&&!all){
        if(!selected){
          const typed=street.value.trim().toLowerCase();
          const exact=store.search(typed).filter(s=>s.name.toLowerCase()===typed);
          if(exact.length===1)selected=exact[0];
        }
        if(!selected){status.textContent=t.chooseStreet;street.focus();return;}
        selectedStreet=selected.id;
      }
      if(!Number.isInteger(targetYear)||targetYear<1000||targetYear>Number(year.max)){status.textContent=t.berlinEmpty;return;}
      closeMenu();app.track('search');
      app.track(all?'search-all':districtMode?'search-district':'search-street');
      const [data,ref,table]=await Promise.all([store.loadYear(targetYear),selectedStreet===null?null:store.loadStreet(selectedStreet),genera(store)]);
      if(ticket!==searchTicket||scope.signal.aborted)return;
      ranking=rankTrees(data,{street:ref,exactDistance:true,district:districtMode&&!all?Number(district.value):null});
      if(excluded)ranking.matches=ranking.matches.filter(match=>match.row[0]!==excluded);
      index=0;skips=0;
      if(selectedStreet===null&&ranking.matches.length>1){
        // Street trees with a house number come first: their place reads like an address on the print. Park and green-space
        // records often carry internal register names ("Gärtnerstützpunkt", "Ba SCH") and only fill in when nothing else is left.
        const addressed=[],rest=[];
        for(const match of ranking.matches){const d=describeTree(match.row,store.catalog,table);(d.street&&!d.park&&/[0-9]/.test(d.number??'')?addressed:rest).push(match);}
        ranking.matches=addressed.concat(rest);
        const pool=Math.min(addressed.length>=6?addressed.length:ranking.matches.length,24);
        const key=targetYear+'|'+(all?'all':district.value)+'|'+pool;
        if(!picks.has(key)){
          const order=[...Array(pool).keys()];
          for(let i=pool-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
          picks.set(key,order);
        }
        ranking.matches.splice(0,pool,...picks.get(key).map(i=>ranking.matches[i]));
      }
      if(!ranking.matches.length){
        status.textContent=ranking.suggestBerlin?t.districtEmpty:t.berlinEmpty;
        $('[data-bt-all]').hidden=!ranking.suggestBerlin;
        return;
      }
      lastResultInputs={store,table,street:selectedStreet};
      if(!await showResult(store,table,animate)||ticket!==searchTicket)return;
      status.textContent='';
      $('[data-bt-summary]').textContent=[targetYear,all?'Berlin':districtMode?district.selectedOptions[0].textContent:selected.name+' · '+selected.district].join(' · ');
      focusHeading();
    }catch{if(ticket===searchTicket&&!scope.signal.aborted)status.textContent=t.unavailable;}
    finally{
      if(ticket===searchTicket){
        delete host.dataset.btSearching;
      }
      if(growth===stage&&resultBox.hidden){
        const restoreFocus=scene.contains(scene.getRootNode().activeElement);
        stage.stop();growth=null;
        if(restoreFocus)year.focus({preventScroll:true});
      }
    }
  }
  on($('[data-bt-far-district]'),'click',()=>{
    const districtId=lastResultInputs?.store.catalog.streets[lastResultInputs.street]?.[1];
    if(districtId===undefined)return;
    setDistrictMode(true);
    district.value=String(districtId);
    app.track('switch-district');
    void find();
  });
  on(nameInput,'input',()=>{mailKey=crypto.randomUUID();});
  on(gift.elements.occasion,'change',()=>{
    const value=gift.elements.occasion.value;
    nameInput.placeholder=['wedding','together'].includes(value)?t.couplePlaceholder:t.namePlaceholder;
    if(value!=='birth')app.track('occasion-'+value);
    mailKey=crypto.randomUUID();
  });
  on(search,'submit',event=>{
    event.preventDefault();
    loadScenes();
    if(nameEarly.value.trim()&&nameInput.value!==nameEarly.value){nameInput.value=nameEarly.value;app.track('name-early');}
    void find();
  });
  on($('[data-bt-all]'),'click',()=>void find(true));
  on(emailForm,'submit',async event=>{
    event.preventDefault();if(!shown||emailInFlight)return;
    const info=new FormData(emailForm), button=emailForm.querySelector('button'), requestKey=mailKey;
    const emailStatus=$('[data-bt-mail-status]');
    emailInFlight=true;button.disabled=true;emailStatus.textContent=t.mailWait;
    try{
      const selection={...shownIdentity,occasion:gift.elements.occasion.value};
      const name=nameInput.value.trim()?printName(nameInput.value):'';
      const requested=info.has('offers');
      // First-touch source (8 Dec 2026): the channel label of this visit (or of the visit a mail link already carried), the one the order's cart source gets back as "~f.<label>".
      const firstSrc=app.firstSrc?.()||'';
      const answer=await readJson(mailEndpoint('treeSubmit'),{method:'POST',headers:{'content-type':'application/json'},
        body:JSON.stringify({ ...selection, ...(name?{name}:{}), email:info.get('email'), website:info.get('website'), locale:language,
          startedAt,visitor:treeVisitor(),idempotencyKey:requestKey, format:gift.elements.format.value||pageFormat(), offers:requested, consentVersion:requested?MARKETING_VERSION:null,
          ...(firstSrc?{firstSrc}:{}) })});
      app.track('email');
      const until=treeReservationDate(answer.expiresAt,language);
      if(requestKey===mailKey)emailStatus.textContent=until
        ? `${t.reserveUntil(until)} ${answer.status==='unknown'?t.mailUnknown:t.mailReserved}`
        : answer.status==='unknown'?t.mailUnknown:t.mailNoHold;
    } catch(error) {
      if(requestKey===mailKey){
        if(['reserved','sold'].includes(error.message))await moveAfterConflict(error.message,null,null,false);
        else emailStatus.textContent=t.mailFail;
      }
    }
    finally {emailInFlight=false;button.disabled=false;}
  });

  function refreshInventory() {
    editor?.refreshInventory();
  }
  refreshInventory();
  const proof=proofFromUrl();
  // An email link may change only the fragment of an already open product page.
  on(window,'hashchange',()=>{if(proofFromUrl()!==proof)location.reload();});
  if(!proof&&!slot)registry().catch(()=>{if(!scope.signal.aborted)status.textContent=t.unavailable;});
  if(proof)void (async()=>{
    host.dataset.btSearching='';
    status.textContent=t.wait;
    try{
      const response=await readJson(mailEndpoint('treeContext',proof),{signal:scope.signal});
      if(response.firstSrc)void Promise.resolve(app.rememberFirstSrc?.(response.firstSrc)).catch(()=>{});   // first-touch source (8 Dec 2026): in memory for this page load only, read when the tree is added to the cart
      const selection={...treeIdentity(response.tree),...treePersonalisation(response.tree)};
      gift.elements.occasion.value=selection.occasion;
      if(response.tree.name)nameInput.value=printName(response.tree.name);
      nameInput.placeholder=['wedding','together'].includes(selection.occasion)?t.couplePlaceholder:t.namePlaceholder;
      const pinned=await openRegistry(registryUrl,undefined,selection.version);
      if(scope.signal.aborted||searchTicket)return;
      const [snapshot,table]=await Promise.all([pinned.loadYear(selection.year),genera(pinned)]);
      if(scope.signal.aborted||searchTicket)return;
      const row=snapshot.trees.find(row=>row[0]===selection.gisid);
      if(!row)throw Error('TREE_MATCH_MISSING');
      const matchedTree=describeTree(row,pinned.catalog,table);
      $('[data-bt-round]').hidden=selection.year>=2000||selection.year%5!==0;
      status.textContent='';
      $('[data-bt-date]').textContent=t.date+' '+new Intl.DateTimeFormat(language,{dateStyle:'long',timeZone:'UTC'}).format(new Date(pinned.acquiredDate+'T12:00:00Z'));
      const key=selection.gisid.toLowerCase();
      const states=await treeAvailability(config.mailUrl,[key],{gisid:key,proof}).catch(()=>undefined);
      if(scope.signal.aborted||searchTicket)return;
      const reason=states?.[key]?.status;
      if(['sold','reserved'].includes(reason))await moveAfterConflict(reason,selection,matchedTree,true);
      else await openMatch(pinned,selection,matchedTree,true,table,proof);
    }catch{if(!scope.signal.aborted){status.textContent=t.tokenFail;registry().catch(()=>{});}}
    finally{
      if(!searchTicket&&!scope.signal.aborted){
        delete host.dataset.btSearching;
      }
    }
  })();
  return {host, rebind(next){app=next;mapEditor?.rebind(next);syncEditorAccess();refreshInventory();}, destroy(){mapEditor?.destroy();scope.abort();galleryObserver?.disconnect();roomVideo.pause();watchVideo?.pause();editor?.clear();} };
}
