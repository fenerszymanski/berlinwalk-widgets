import { openRegistry } from './tree/pipeline/snapshot.mjs';
import { describeTree, rankTrees } from './tree/pipeline/matching.mjs';
import { APPROVED_DESIGN, encodeTreeMatch, MARKETING_TEXT, MARKETING_VERSION, FRAMES, PAPERS, printName, PROOF, TREE_FIELDS, TREE_PATH, treeFormat, treeIdentity } from './tree/contract.js';

const assetURL = filename => new URL('./tree/assets/' + filename, import.meta.url).href;
const CSS = new URL('./tree/berlin-tree.css?v=20261203-audit', import.meta.url).href;
const pageFormat = () => location.pathname.replace(/\/$/,'').endsWith('-digital-file') ? 'digital'
  : location.pathname.replace(/\/$/,'').endsWith('-framed-print') ? 'framed' : 'poster';
const T = {
  en: {
    title:'Your Berlin Tree', lead:'Enter your birth year and a Berlin street you know. I’ll find a tree from that year near your street.',
    year:'Birth year', street:'Berlin street', district:'District', districtHelp:'I’d rather choose a district', streetHelp:'Choose a street', chooseDistrict:'Choose a district',
    find:'Find a tree', fromYear:'Planting year', nearby:'Near your street', here:'On your street', another:'Show another tree',
    round:'For older trees the register often rounds the year.', mailHeading:'Find your tree in Berlin', mailLead:'I’ll email the exact location, a map link and a link to create your print.',
    email:'Email address', send:'Send me my tree', privacy:'Privacy policy',
    gift:'Make it a print', name:'Name on the print', theme:'Theme', dark:'Dark green', light:'Cream', format:'Format', size:'Size', frame:'Frame', paper:'Paper', papers:{},
    fileNote:'30 × 40 cm PDF and JPG, sent by email after payment.',
    poster:'Unframed print', framed:'Framed print', digital:'Digital file', printed:'Printed poster', black:'Black', white:'White', natural:'Natural wood',
    add:'Add to cart', map:'Open the map', date:'Register retrieved', results:'Your match', stats:['Height','Trunk girth','Crown width'],
    genusMissing:'Genus unrecorded', districtEmpty:'There’s no entry for that year in this district.', berlinEmpty:'There are no Berlin entries for that year.', searchBerlin:'Search all of Berlin',
    chooseStreet:'Select a street from the list, including its district.', wait:'Looking in the register…', unavailable:'I couldn’t read the tree register. Please try again.',
    mailWait:'Sending…', mailOK:'Check your inbox for the location and print link.', mailUnknown:'Check your inbox before trying again.', mailFail:'The email could not be sent. Please try again.',
    tokenFail:'That print link has expired. Find the tree again to get a new link.', previewWait:'Preparing your print…', previewFail:'The print preview could not load.', nameFail:'Enter a name of up to 64 characters.',
    cartFail:'The print could not be added. Check your cart before trying again.', cartOK:'Added to your cart.', sample:'Example personalised tree print', streetsCount:'trees recorded in Berlin',
    named:(a,b)=>`${a} of ${b} trees on this street are listed with that planting year.`, dist:n=>`About ${n} m from your street`,
    dated:y=>`Listed in Berlin’s tree register with planting year ${y}.`, last:'You’ve reached the last match.', multiple:'Other people can find the same tree.',
    restart:'Find another tree', sourceQuestion:'Where do the tree records and leaf illustrations come from?', sourceAnswer:'The planting year, location and measurements come from the Berlin Tree Register. I used AI to create the leaf illustrations and checked their shapes against historical botanical plates.', sourceLink:'See the sources',
    gallery:'Print gallery', room:'On the wall', roomFilm:'Room video', roomNote:'Room visualisation of a 30 × 40 cm print. The frame is included only with the framed option.',
    darkArt:'Dark green print with a sweetgum leaf and Treptower Park', lightArt:'Cream print with a linden leaf and Forster Straße',
    wallArt:'Dark green 30 × 40 cm print in a natural wood frame above a sideboard',
    waitFormat:'Checking available formats…', noneFormat:'Print ordering is unavailable at the moment.',
  },
  de: {
    title:'Dein Berliner Baum', lead:'Gib dein Geburtsjahr und eine Berliner Straße ein, die du kennst. Ich suche einen Baum aus diesem Jahr in deiner Nähe.',
    year:'Geburtsjahr', street:'Berliner Straße', district:'Bezirk', districtHelp:'Lieber einen Bezirk wählen', streetHelp:'Eine Straße wählen', chooseDistrict:'Bezirk auswählen',
    find:'Baum finden', fromYear:'Pflanzjahr', nearby:'In der Nähe', here:'In deiner Straße', another:'Weiteren Baum zeigen',
    round:'Bei älteren Bäumen ist das Jahr im Kataster oft gerundet.', mailHeading:'Finde deinen Baum in Berlin', mailLead:'Ich sende dir den genauen Standort, einen Kartenlink und den Link zu deinem Druck.',
    email:'E-Mail-Adresse', send:'Schick mir meinen Baum', privacy:'Datenschutzerklärung',
    gift:'Gestalte deinen Druck', name:'Name auf dem Druck', theme:'Farbe', dark:'Dunkelgrün', light:'Creme', format:'Ausführung', size:'Größe', frame:'Rahmen', paper:'Papier',
    papers:{'Premium Matte':'Premium matt','Classic Matte':'Klassisch matt','Museum-Quality Matte':'Matt in Museumsqualität','Premium Semi-Gloss':'Premium seidenglänzend','Classic Semi-Gloss':'Klassisch seidenglänzend','Fine Art':'Fine Art'},
    fileNote:'PDF und JPG in 30 × 40 cm, per E-Mail nach der Zahlung.',
    poster:'Druck ohne Rahmen', framed:'Gerahmter Druck', digital:'Digitale Datei', printed:'Gedrucktes Poster', black:'Schwarz', white:'Weiß', natural:'Naturholz',
    add:'In den Warenkorb', map:'Karte öffnen', date:'Kataster abgerufen', results:'Dein Ergebnis', stats:['Höhe','Stammumfang','Kronenbreite'],
    genusMissing:'Gattung nicht erfasst', districtEmpty:'Für dieses Jahr gibt es in diesem Bezirk keinen Eintrag.', berlinEmpty:'Für dieses Jahr gibt es in Berlin keinen Eintrag.', searchBerlin:'Ganz Berlin durchsuchen',
    chooseStreet:'Wähle die Straße mit dem passenden Bezirk aus der Liste.', wait:'Ich suche im Baumkataster…', unavailable:'Das Baumkataster war nicht erreichbar. Versuch es noch einmal.',
    mailWait:'Wird gesendet…', mailOK:'Standort und Link zum Druck sind unterwegs. Schau in dein Postfach.', mailUnknown:'Schau in dein Postfach, bevor du es erneut versuchst.', mailFail:'Die E-Mail konnte nicht gesendet werden. Versuch es noch einmal.',
    tokenFail:'Der Link ist abgelaufen. Suche den Baum erneut, um einen neuen Link zu erhalten.', previewWait:'Dein Druck wird vorbereitet…', previewFail:'Die Druckvorschau konnte nicht geladen werden.', nameFail:'Gib einen Namen mit bis zu 64 Zeichen ein.',
    cartFail:'Der Druck konnte nicht hinzugefügt werden. Prüfe vor einem neuen Versuch den Warenkorb.', cartOK:'Im Warenkorb.', sample:'Beispiel für einen personalisierten Baumdruck', streetsCount:'erfasste Bäume in Berlin',
    named:(a,b)=>`${a} von ${b} Bäumen in dieser Straße sind mit diesem Pflanzjahr erfasst.`, dist:n=>`Etwa ${n} m von deiner Straße entfernt`,
    dated:y=>`Im Berliner Baumkataster mit Pflanzjahr ${y} erfasst.`, last:'Das war der letzte Treffer.', multiple:'Auch andere können denselben Baum finden.',
    restart:'Einen anderen Baum suchen', sourceQuestion:'Woher stammen die Baumdaten und die Blattillustrationen?', sourceAnswer:'Pflanzjahr, Standort und Maße stammen aus dem Berliner Baumkataster. Die Blattillustrationen habe ich mit KI erstellt und anhand historischer botanischer Tafeln geprüft.', sourceLink:'Zu den Quellen',
    gallery:'Bilder zum Druck', room:'An der Wand', roomFilm:'Raumvideo', roomNote:'Raumansicht mit einem Druck in 30 × 40 cm. Der Rahmen gehört nur zur gerahmten Ausführung.',
    darkArt:'Dunkelgrüner Druck mit Amberbaumblatt und Treptower Park', lightArt:'Cremefarbener Druck mit Lindenblatt und Forster Straße',
    wallArt:'Dunkelgrüner Druck in 30 × 40 cm im Naturholzrahmen über einem Sideboard',
    waitFormat:'Verfügbare Ausführungen werden geprüft…', noneFormat:'Die Bestellung ist gerade nicht verfügbar.',
  }
};
const galleryAsset = name => new URL('./assets/berlin-tree-'+name,import.meta.url).href;
function galleryHtml(t,lock) {
  const choices={dark:t.dark,light:t.light,wall:t.room,film:t.roomFilm};
  return `<section class="bt-gallery" aria-labelledby="bt-gallery-title">
    <h2 id="bt-gallery-title">${t.gallery}</h2>
    <div class="bt-media-buttons" role="group" aria-labelledby="bt-gallery-title">${Object.entries(choices).map(([id,label])=>
    `<button type="button" class="bt-secondary" aria-pressed="${id==='dark'}" aria-controls="bt-media-${id}" data-bt-media="${id}" ${lock}>${label}</button>`).join('')}</div>
    <div id="bt-media-dark" data-bt-panel="dark"><img data-src="${galleryAsset('dark-full.jpg')}" alt="${t.darkArt}" width="1080" height="1440"></div>
    <div id="bt-media-light" data-bt-panel="light" hidden><img data-src="${galleryAsset('light-full.jpg')}" alt="${t.lightArt}" width="1080" height="1440"></div>
    <div id="bt-media-wall" data-bt-panel="wall" hidden><img data-src="${galleryAsset('room.jpg')}" alt="${t.wallArt}" width="800" height="1000"><p>${t.roomNote}</p></div>
    <div id="bt-media-film" data-bt-panel="film" hidden><video controls playsinline muted preload="none" width="800" height="1000" data-poster="${galleryAsset('room.jpg')}" aria-label="${t.roomFilm}" data-src="${galleryAsset('room.mp4')}"></video><p>${t.roomNote}</p></div>
  </section>`;
}
export const treeHtml = ({ german, early = false }) => {
  const language = german ? 'de' : 'en';
  const t = T[language], lock = early ? 'disabled data-bt-start' : '';
  const digitalPage = pageFormat()==='digital';
  const sample = german ? 'example' : 'example-en';
  const familyPath = (german ? '/de' : '') + TREE_PATH;
  const alternate = digitalPage ? 'poster' : 'digital';
  const alternatePath = familyPath + (digitalPage ? '' : '-digital-file');
  return `<link rel="stylesheet" data-tree-style href="${CSS}">
  <main class="wrap bt-page bw-raw" data-tree-host lang="${language}">
  <div class="bt-top">
    <div class="bt-search">
      <h1>${t.title}</h1><p class="bt-entry-price" data-bt-entry-price>${t[pageFormat()]}</p><p class="bt-lead">${t.lead}</p>
      <form data-tree-search>
        <label for="bt-y">${t.year}</label><input id="bt-y" name="year" type="number" inputmode="numeric" min="1000" max="9999" step="1" autocomplete="bday-year" placeholder="1987" required ${lock}>
        <div data-bt-street-wrap>
          <label for="bt-s">${t.street}</label><input id="bt-s" name="street" type="search" role="combobox" aria-controls="bt-streets" aria-expanded="false" aria-autocomplete="list" autocomplete="off" placeholder="Forster Straße" ${lock}>
          <div class="bt-suggestions" id="bt-streets" role="listbox" hidden></div>
        </div>
        <div data-bt-district-wrap hidden>
          <label for="bt-d">${t.district}</label><select id="bt-d" name="district" ${lock}><option value="">${t.chooseDistrict}</option></select>
        </div>
        <button class="bt-link" type="button" data-bt-switch ${lock}>${t.districtHelp}</button>
        <button class="bt-primary" type="submit" ${lock}>${t.find}</button>
      </form>
      <p class="bt-status" data-bt-search-status role="status"></p>
      <button type="button" class="bt-link" data-bt-all hidden>${t.searchBerlin}</button>
      <p class="bt-date bt-register-date" data-bt-date aria-live="off"></p>
      <p class="bt-date" data-bt-format-link="${alternate}" hidden><a class="bt-link" href="${alternatePath}">${digitalPage ? t.printed : t.digital}</a></p>
    </div>
    <div class="bt-art"><img data-bt-example fetchpriority="high" src="${assetURL(sample+'-900.webp')}" srcset="${assetURL(sample+'-480.webp')} 480w, ${assetURL(sample+'-900.webp')} 900w" sizes="(max-width:720px) min(100vw,365px), 462px" width="900" height="1200" alt="${t.sample}"><canvas data-bt-canvas hidden role="img"></canvas><p class="bt-status" data-bt-preview-status role="status" hidden></p></div>
  </div>
  <div class="bt-follow">
    <section data-bt-result hidden>
      <h2 tabindex="-1">${t.results}</h2><p class="bt-chip" data-bt-badge hidden></p>
      <h3 data-bt-genus></h3><p data-bt-dated></p><dl class="bt-stats" data-bt-stats></dl>
      <p data-bt-count></p><p data-bt-onstreet></p><p data-bt-round hidden>${t.round}</p><p class="bt-date">${t.multiple}</p>
      <button class="bt-secondary" type="button" data-bt-another>${t.another}</button>
    </section>
    <section data-bt-mail hidden>
      <h2>${t.mailHeading}</h2><p>${t.mailLead}</p>
      <form data-bt-mail-form>
        <label for="bt-email">${t.email}</label><input id="bt-email" name="email" type="email" maxlength="180" autocomplete="email" required>
        <input tabindex="-1" type="text" name="website" autocomplete="off" hidden>
        <button class="bt-primary" type="submit">${t.send}</button>
        <label class="bt-consent"><input type="checkbox" name="offers"> <span>${MARKETING_TEXT[language]}</span></label>
        <a href="${german ? '/de/privacy-policy' : '/privacy-policy'}">${t.privacy}</a>
      </form><p data-bt-mail-status role="status"></p>
    </section>
    <section data-bt-gift hidden>
      <h1 class="bt-gift-title">${t.gift}</h1>
      <p class="bt-location" data-bt-location></p><p data-bt-map></p>
      <form data-bt-gift-form>
        <label for="bt-name">${t.name}</label><input id="bt-name" name="name" type="text" maxlength="64" required>
        <label for="bt-theme">${t.theme}</label><select id="bt-theme" name="theme"><option value="dark">${t.dark}</option><option value="light">${t.light}</option></select>
        <label for="bt-format">${t.format}</label><select id="bt-format" name="format"></select>
        <div data-bt-size-wrap><label for="bt-size">${t.size}</label><select id="bt-size" name="size"><option value="30 x 40 cm">30 × 40 cm</option></select></div>
        <div data-bt-frame-wrap><label for="bt-frame">${t.frame}</label><select id="bt-frame" name="frame"></select></div>
        <div data-bt-paper-wrap><label for="bt-paper">${t.paper}</label><select id="bt-paper" name="paper"></select></div>
        <p data-bt-file-note hidden>${t.fileNote}</p>
        <p data-bt-price class="bt-price" role="status">${t.waitFormat}</p>
        <button class="bt-primary" type="submit" disabled>${t.add}</button>
      </form><p data-bt-cart-status role="status"></p>
      <p class="bt-restart"><a href="${location.pathname}">${t.restart}</a></p>
    </section>
  </div>
  ${galleryHtml(t,lock)}
  <details class="bt-source"><summary>${t.sourceQuestion}</summary><p>${t.sourceAnswer} <a href="/sources?post=your-berlin-tree">${t.sourceLink}</a></p></details>
</main>`;
};

async function readJson(url, init) {
  const res = await fetch(url, { credentials:'omit', cache:'no-store', referrerPolicy:'no-referrer', ...init });
  const result = await res.json();
  if (!res.ok) throw Error(result.code || 'TREE_REQUEST_FAILED');
  return result;
}

const proofFromUrl = () => {
  const proof = new URLSearchParams(location.hash.slice(1)).get(PROOF);
  return proof && /^[A-Za-z0-9._-]{24,375}$/.test(proof) ? proof : '';
};
const option = (label,value) => new Option(label,value);
const currency = (language, amount, code) => new Intl.NumberFormat(language, {style:'currency',currency:code || 'EUR'}).format(amount);

export function mountTree(host, app) {
  const { config, german } = app;
  const language = german ? 'de' : 'en', t = T[language], startedAt = Date.now();
  const scope = new AbortController();
  const on = (el,event,handler) => el.addEventListener(event,handler,{signal:scope.signal});
  const $ = sel => host.querySelector(sel);
  const search = $('[data-tree-search]'), street = search.elements.street, year = search.elements.year, district = search.elements.district;
  const menu = $('#bt-streets'), status = $('[data-bt-search-status]'), switcher = $('[data-bt-switch]');
  for(const control of host.querySelectorAll('[data-bt-start]'))control.disabled=false;
  const resultBox = $('[data-bt-result]'), emailBox = $('[data-bt-mail]'), giftBox = $('[data-bt-gift]');
  const emailForm = $('[data-bt-mail-form]'), gift = $('[data-bt-gift-form]');
  const formats = gift.elements.format, frames = gift.elements.frame, papers = gift.elements.paper, purchase = gift.querySelector('[type=submit]');
  const alternateFormatLink = $('[data-bt-format-link]');
  const entryPrice = $('[data-bt-entry-price]');
  const map = $('[data-bt-map]'), canvas = $('[data-bt-canvas]'), example = $('[data-bt-example]');
  const mediaButtons=[...host.querySelectorAll('[data-bt-media]')],panels=[...host.querySelectorAll('[data-bt-panel]')];
  const roomVideo=host.querySelector('.bt-gallery video');
  function loadGalleryImage(panel){
    const img=panel?.querySelector('img[data-src]');
    if(img&&!img.hasAttribute('src'))img.src=img.dataset.src;
  }
  const galleryObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting)){loadGalleryImage(panels.find(p=>!p.hidden));galleryObserver.disconnect();}
  },{rootMargin:'160px'}):null;
  if(galleryObserver)galleryObserver.observe($('.bt-gallery'));else loadGalleryImage(panels[0]);
  for(const button of mediaButtons)on(button,'click',()=>{
    for(const choice of mediaButtons)choice.setAttribute('aria-pressed',String(choice===button));
    for(const panel of panels)panel.hidden=panel.dataset.btPanel!==button.dataset.btMedia;
    if(button.dataset.btMedia==='film'){
      if(!roomVideo.hasAttribute('poster'))roomVideo.poster=roomVideo.dataset.poster;
      if(!roomVideo.hasAttribute('src')){
        roomVideo.preload='auto';
        roomVideo.src=roomVideo.dataset.src;
        roomVideo.load();
      }
      // Selecting the room video is the visitor's play gesture. Native controls remain available for replay.
      roomVideo.play().catch(()=>{});
    }else{roomVideo.pause();loadGalleryImage(panels.find(p=>!p.hidden));}
  });

  let registryPromise, generaPromise, leavesPromise, list = [], selected = null, active = -1, districtMode = false;
  let ranking, shown, index = 0, searchTicket = 0, previewTicket = 0, openProof = null, printState = null;
  let emailInFlight = false, inCart = false, mailKey = null;
  let posterModel;

  const registryUrl = new URL(config.registryUrl, location.href);
  function registry() {
    registryPromise ??= openRegistry(registryUrl).then(store => {
      year.max = Math.min(Number(store.acquiredDate.slice(0,4)),new Date().getFullYear());
      district.replaceChildren(option(t.chooseDistrict,''),...store.catalog.districts.map((d,i)=>option(d,String(i))));
      $('[data-bt-date]').textContent = t.date + ' · ' + new Intl.DateTimeFormat(language,{dateStyle:'long',timeZone:'UTC'}).format(new Date(store.acquiredDate+'T12:00:00Z'));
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
  function closeMenu() {
    menu.hidden=true;street.setAttribute('aria-expanded','false');street.removeAttribute('aria-activedescendant');active=-1;
  }
  function invalidateSearch() {
    searchTicket++;
    shown=null;ranking=null;mailKey=null;
    resultBox.hidden=true;emailBox.hidden=true;
    $('[data-bt-all]').hidden=true;
    status.textContent='';
  }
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
  on(street,'blur',()=>closeMenu());
  on(switcher,'click',()=>{
    invalidateSearch();districtMode=!districtMode;closeMenu();
    $('[data-bt-street-wrap]').hidden=districtMode;
    $('[data-bt-district-wrap]').hidden=!districtMode;
    switcher.textContent=districtMode?t.streetHelp:t.districtHelp;
    (districtMode?district:street).focus();
    if(districtMode)registry().catch(()=>{status.textContent=t.unavailable;});
  });

  function showResult(store, table) {
    const entry=ranking.matches[index];
    shown = describeTree(entry.row,store.catalog,table);
    mailKey = crypto.randomUUID();
    resultBox.hidden=false;emailBox.hidden=false;
    const badge=$('[data-bt-badge]');
    badge.hidden=entry.distanceM===null;
    badge.textContent=entry.onStreet?t.here:t.dist(Math.max(1,Math.round(entry.distanceM??0)));
    const common=shown.genus?.[language];
    $('[data-bt-genus]').textContent=common && common!==shown.genus.latin ? common+' · '+shown.genus.latin : (common||t.genusMissing);
    $('[data-bt-dated]').textContent=t.dated(ranking.year);
    const values=[shown.heightM,shown.girthCm,shown.crownM];
    const type=['m','cm','m'];
    const stats=values.flatMap((v,i)=>{
      if(v===null)return [];
      const term=document.createElement('dt'), detail=document.createElement('dd');
      term.textContent=t.stats[i];detail.textContent=v.toLocaleString(language)+' '+type[i];return [term,detail];
    });
    $('[data-bt-stats]').replaceChildren(...stats);
    $('[data-bt-count]').textContent=ranking.berlinCount.toLocaleString(language)+' '+t.streetsCount;
    $('[data-bt-onstreet]').textContent=ranking.streetCount===null?'':t.named(ranking.streetYearCount,ranking.streetCount);
    $('[data-bt-round]').hidden=!ranking.approximateYear;
    $('[data-bt-another]').disabled=index>=ranking.matches.length-1;
    $('[data-bt-mail-status]').textContent='';
    app.track('result');
  }
  let lastResultInputs;
  async function find(all = false) {
    const ticket=++searchTicket;
    const targetYear = Number(year.value);
    status.textContent=t.wait;$('[data-bt-all]').hidden=true;
    resultBox.hidden=true;emailBox.hidden=true;shown=null;mailKey=null;
    try{
      const store=await registry();
      if(ticket!==searchTicket||scope.signal.aborted)return;
      let selectedStreet=null;
      if(!districtMode&&!all){
        if(!selected){
          const typed=street.value.trim().toLowerCase();
          const exact=store.search(typed).filter(s=>s.name.toLowerCase()===typed);
          if(exact.length===1)selected=exact[0];
        }
        if(!selected){status.textContent=t.chooseStreet;street.focus();return;}
        selectedStreet=selected.id;
      } else if(!all&&district.value===''){status.textContent=t.chooseDistrict;district.focus();return;}
      if(!Number.isInteger(targetYear)||targetYear<1000||targetYear>Number(year.max)){status.textContent=t.berlinEmpty;return;}
      closeMenu();app.track('search');
      const [data,ref,table]=await Promise.all([store.loadYear(targetYear),selectedStreet===null?null:store.loadStreet(selectedStreet),genera(store)]);
      if(ticket!==searchTicket||scope.signal.aborted)return;
      ranking=rankTrees(data,{street:ref,district:districtMode&&!all?Number(district.value):null});
      index=0;
      if(!ranking.matches.length){
        status.textContent=ranking.suggestBerlin?t.districtEmpty:t.berlinEmpty;
        $('[data-bt-all]').hidden=!ranking.suggestBerlin;
        return;
      }
      lastResultInputs={store,table};status.textContent='';showResult(store,table);
      const heading=resultBox.querySelector('h2');
      heading.focus({preventScroll:true});
      heading.scrollIntoView({block:'start',behavior:'instant'});
    }catch{if(ticket===searchTicket)status.textContent=t.unavailable;}
  }
  on(search,'submit',event=>{event.preventDefault();void find();});
  on($('[data-bt-all]'),'click',()=>void find(true));
  on($('[data-bt-another]'),'click',()=>{
    if(!ranking?.matches[index+1])return;
    index+=1;app.track('another');showResult(lastResultInputs.store,lastResultInputs.table);
  });

  on(emailForm,'submit',async event=>{
    event.preventDefault();if(!shown||emailInFlight)return;
    const info=new FormData(emailForm), button=emailForm.querySelector('button'), requestKey=mailKey;
    const emailStatus=$('[data-bt-mail-status]');
    emailInFlight=true;button.disabled=true;emailStatus.textContent=t.mailWait;
    try{
      const selection=treeIdentity({gisid:shown.gisid,year:ranking.year,version:lastResultInputs.store.version});
      const requested=info.has('offers');
      const answer=await readJson(mailEndpoint('treeSubmit'),{method:'POST',headers:{'content-type':'application/json'},
        body:JSON.stringify({ ...selection, email:info.get('email'), website:info.get('website'), locale:language,
          startedAt,idempotencyKey:requestKey, format:pageFormat(), offers:requested, consentVersion:requested?MARKETING_VERSION:null })});
      app.track('email');
      if(requestKey===mailKey)emailStatus.textContent=answer.status==='unknown'?t.mailUnknown:t.mailOK;
    } catch {if(requestKey===mailKey)emailStatus.textContent=t.mailFail;}
    finally {emailInFlight=false;button.disabled=false;}
  });

  let inventoryKey='';
  function chosen() {
    const rows=treeFormat(app.variants(),formats.value);
    if(formats.value==='digital')return rows[0];
    return rows.find(row=>row.choices.Paper===papers.value&&
      (formats.value!=='framed'||row.choices.Frame===frames.value));
  }
  function refreshInventory() {
    const inventory=app.variants(), key=JSON.stringify(inventory);
    if(key!==inventoryKey){
      inventoryKey=key;
      alternateFormatLink.hidden=!treeFormat(inventory,alternateFormatLink.dataset.btFormatLink).length;
      const format=pageFormat(), rows=treeFormat(inventory,format);
      if(rows.length){
        const amounts=rows.map(row=>row.price), min=Math.min(...amounts);
        const from=Math.max(...amounts)>min?(german?'ab ':'from '):'';
        entryPrice.textContent=t[format]+' · '+from+currency(language,min,rows[0].currency);
      }else entryPrice.textContent=t[format];
      const pathname=location.pathname.replace(/\/$/,'');
      const initial=pathname.endsWith('/your-berlin-tree-digital-file')?'digital':'framed';
      const previous=formats.value||initial;
      formats.replaceChildren(...['framed','poster','digital'].filter(f=>treeFormat(inventory,f).length).map(f=>option(t[f],f)));
      if([...formats.options].some(o=>o.value===previous))formats.value=previous;
      updateOptions();
    }
    const variant=chosen();
    $('[data-bt-price]').textContent=variant?currency(language,variant.price,variant.currency):t.noneFormat;
    purchase.disabled=!(variant&&openProof&&printState)||inCart||app.busy();
  }
  function setOptions(select, values, names) {
    const previous=select.value;
    select.replaceChildren(...values.map(value=>option(names[value]??value,value)));
    if(values.includes(previous))select.value=previous;
  }
  function updateOptions() {
    const format=formats.value, framed=format==='framed', physical=Object.hasOwn(PAPERS,format);
    const rows=treeFormat(app.variants(),format);
    if(framed){
      const available=FRAMES.filter(frame=>rows.some(row=>row.choices.Frame===frame));
      setOptions(frames,available,{Black:t.black,White:t.white,'Natural wood':t.natural});
    }
    if(physical){
      const available=PAPERS[format].filter(paper=>rows.some(row=>row.choices.Paper===paper&&
        (!framed||row.choices.Frame===frames.value)));
      setOptions(papers,available,t.papers);
    }
    $('[data-bt-frame-wrap]').hidden=!framed;
    $('[data-bt-size-wrap]').hidden=!physical;
    $('[data-bt-paper-wrap]').hidden=!physical;
    $('[data-bt-file-note]').hidden=format!=='digital';
  }
  function changeOptions(){updateOptions();refreshInventory();}
  on(formats,'change',changeOptions);
  on(frames,'change',changeOptions);
  on(papers,'change',refreshInventory);

  let previewTimer;
  async function drawPreview() {
    if(!printState)return;
    const ticket=++previewTicket;
    const label=$('[data-bt-preview-status]');label.hidden=false;label.textContent=t.previewWait;
    try {
      const state={...printState,name:gift.elements.name.value,theme:gift.elements.theme.value};
      state.text=posterModel.posterText(state);
      leavesPromise??=readJson(assetURL('leaves.json'),{signal:scope.signal}).catch(error=>{leavesPromise=null;throw error;});
      const [leaves,{renderPoster}]=await Promise.all([leavesPromise,import('./tree/poster/poster-renderer.mjs')]);
      const leaf=leaves[state.tree.genus?.latin];
      const wordmarkUrl=assetURL('wordmark-'+(state.theme==='dark'?'white':'green')+'.png');
      const staging=document.createElement('canvas');
      await renderPoster(staging,state,{trimWidth:540,trimHeight:720,leafUrl:leaf?assetURL(leaf+'.webp'):null,wordmarkUrl,assetUrl:assetURL});
      if(ticket!==previewTicket||scope.signal.aborted)return;
      canvas.width=staging.width;canvas.height=staging.height;canvas.getContext('2d').drawImage(staging,0,0);
      canvas.setAttribute('aria-label',t.gift+' · '+state.year);canvas.hidden=false;example.hidden=true;label.hidden=true;
    } catch {
      if(ticket===previewTicket){label.textContent=t.previewFail;}
    }
  }
  on(gift.elements.name,'input',()=>{clearTimeout(previewTimer);previewTimer=setTimeout(drawPreview,100);});
  on(gift.elements.theme,'change',()=>void drawPreview());
  on(gift,'submit',async event=>{
    event.preventDefault();if(inCart||app.busy()||!openProof||!printState)return;
    const selected=chosen();if(!selected)return;
    let name;try{name=printName(gift.elements.name.value);}catch{$('[data-bt-cart-status]').textContent=t.nameFail;return;}
    inCart=true;refreshInventory();
    try{
      const fields={[TREE_FIELDS.name]:name,[TREE_FIELDS.match]:encodeTreeMatch({...openProof,theme:gift.elements.theme.value,language})};
      await app.add(selected,fields);
      $('[data-bt-cart-status]').textContent=t.cartOK;
    }catch{$('[data-bt-cart-status]').textContent=t.cartFail;}
    finally{inCart=false;refreshInventory();}
  });

  const proof=proofFromUrl();
  // An email link may change only the fragment of an already open product page.
  on(window,'hashchange',()=>{if(proofFromUrl()!==proof)location.reload();});
  if(!proof)registry().catch(()=>{if(!scope.signal.aborted)status.textContent=t.unavailable;});
  if(proof)void (async()=>{
    status.textContent=t.wait;
    try{
      const [response,model]=await Promise.all([readJson(mailEndpoint('treeContext',proof),{signal:scope.signal}),import('./tree/poster/poster-model.mjs')]);
      posterModel=model;
      const selection=treeIdentity(response.tree);
      const pinned=await openRegistry(registryUrl,undefined,selection.version);
      const full=await model.loadPosterState(pinned,{...selection,name:'',theme:'dark',language,...APPROVED_DESIGN});
      if(scope.signal.aborted)return;
      printState=full;openProof=selection;
      const coord=model.geographicCoordinates(full.tree.x,full.tree.y);
      const osm=new URL('https://www.openstreetmap.org/');
      osm.searchParams.set('mlat',coord.lat.toFixed(5));osm.searchParams.set('mlon',coord.lon.toFixed(5));
      osm.hash=`map=19/${coord.lat.toFixed(5)}/${coord.lon.toFixed(5)}`;
      const mapLink=document.createElement('a');
      mapLink.href=osm.href;
      mapLink.target='_blank';
      mapLink.rel='noopener noreferrer';
      mapLink.textContent=t.map;
      map.replaceChildren(mapLink);
      $('[data-bt-location]').textContent=[full.text.location,full.text.district,full.text.coords].filter(Boolean).join(' · ');
      const searchCard=$('.bt-search');
      searchCard.replaceWith(giftBox);
      giftBox.hidden=false;status.textContent='';refreshInventory();void drawPreview();
    }catch{if(!scope.signal.aborted){status.textContent=t.tokenFail;registry().catch(()=>{});}}
  })();
  return {host, rebind(next){app=next;refreshInventory();}, destroy(){scope.abort();galleryObserver?.disconnect();roomVideo.pause();clearTimeout(previewTimer);} };
}
