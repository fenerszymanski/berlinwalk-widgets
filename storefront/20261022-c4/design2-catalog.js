// Presentation-only helpers. Native catalogue eligibility always wins.
export const normaliseSearch = value => String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();
export const SEARCH_SYNONYMS = Object.freeze([
 ['hoodie','hoodies','kapuzenpullover','kapuzenpulli'],['tote','tote bag','tote bags','bag','bags','beutel','stoffbeutel','jutebeutel','tasche','tragetasche'],['fernsehturm','tv tower','television tower'],['mauer','wall','divided berlin'],['weltzeituhr','world clock'],
 ['geisterbahnhofe','ghost stations'],['siegessaule','victory column'],['bezirk','district'],['bezirke','districts'],
 ['spati','spaeti','late shop'],['schonhauser','schoenhauser'],['neukolln','neukoelln'],['kopenick','koepenick'],['oberschoneweide','oberschoeneweide'],['schoneberg','schoeneberg'],
 ['markthallen','market halls'],['strassenbahn','tram'],['ubahn','u bahn','underground'],['flughafen','airport','tempelhof'],
 ['kalender','calendar'],['zeitung','newspaper'],['geschenk','geschenke','gift','gifts'],['luftbild','aerial','luftbilder'],
 ['geburtstag','birthday'],['foto','photo'],['bahnhof','station'],['grunewald','forest','wald'],
 ['download','printable','digital','selbstdrucken'],['abend','evening','night'],['courtyard','hinterhof','hof'],['fenster','window']
].map(row=>row.map(normaliseSearch)));
// Help requests should lead to the relevant store page, not to an accidental title match.
export function searchHelp(query, de = false) {
  const q = normaliseSearch(query).replace(/^(berlin |store )/,'');
  const app = 'https://app.berlinwalk.com/store-', lang = de ? '-de' : '';
  if (/^(gift ?(cards?|vouchers?)|vouchers?|(geschenk)?gutscheine?)( 1928)?$/.test(q)) {
    return {href:'https://www.walkofberlin.com/'+(de?'de/category/berlin-geschenke':'category/berlin-gifts')+'#xg-email',
      title:de?'Geschenkgutscheine per E-Mail':'Gift vouchers by email', label:de?'Zu den Gutscheinen':'See gift vouchers'};
  }
  if (/^(versand(kosten|zeit|dauer)?|lieferung|lieferzeiten?|lieferzeit|porto|shipping( costs?| times?)?|delivery( costs?| times?)?)$/.test(q))
    return {href:app+'terms'+lang+'#s5',title:de?'Versand und Lieferzeiten':'Shipping and delivery times',label:de?'Versanddetails ansehen':'See delivery details'};
  if (/^(ruckgabe(n)?|rueckgabe(n)?|rucksendung(en)?|retoure(n)?|widerruf|returns?|refunds?)$/.test(q))
    return {href:app+'withdrawal'+lang,title:de?'Rückgabe und Widerruf':'Returns and cancellation',label:de?'Bedingungen und Formular':'See conditions and form'};
  if (/^(pay ?pal|klarna|apple pay|google pay|zahlung(sarten|smethoden)?|bezahlung|payments?( methods?)?)$/.test(q))
    return {href:app+'terms'+lang+'#s4',title:de?'Zahlungsarten siehst du an der Kasse.':'Available payment methods appear at checkout.',label:de?'Informationen zur Zahlung':'Payment details'};
  return null;
}
const searchWords = value => normaliseSearch(value)
  .replace(/\b(\d{2,3})\s*(?:x\s*|\s+)(\d{2,3})\s*(?:cm\b)?/g,'$1x$2 ')
  .replace(/\bt ?shirts?\b/g,'tshirt').replace(/\bdoener\b/g,'doner')
  .replace(/\bkreuzburg\b/g,'kreuzberg').replace(/\bberliner\b/g,'berlin')
  .replace(/\b(weihnachts|geburtstags|hochzeits|einzugs)geschenk(e)?\b/g,(_,w)=>({weihnachts:'weihnachten',geburtstags:'geburtstag',hochzeits:'hochzeit',einzugs:'einzug'})[w]+' geschenk')
  .replace(/\b(mein(e|en|em)?|dein(e|en|em)?|zur|zum|fur|fuer|my|your|for|a|the)\b/g,' ')
  .replace(/\s+/g,' ').trim();
const exactWords = new Set(('tshirt mug mugs cup cups coffee tasse tassen kaffeetasse kaffeetassen becher kaffeebecher framed unframed rahmen gerahmt gerahmte gerahmter gerahmtes frame poster posters tree trees baum baume geschenk geschenke gift gifts wedding hochzeit').split(' '));
export function matchesSearch(product,query,{family,translations={}}={}) {
  if (searchHelp(query)) return false;
  const raw=normaliseSearch(query), words=searchWords(query);
  if (!words) return !raw;
  const id=product.id||'', categories=product.categoryIds||[], street=/^ys(1979)?(-framed|-canvas)?$/.test(id);
  const house=id==='yshouse'||id==='yszuhause', tree=id==='berlin-tree-poster', paper=id.startsWith('np-');
  if (/^(?:my|your|mein(?:e|en)?|dein(?:e|en)?) (?:street|strasse|haus|house|home|kiez|adresse|address)\b/.test(raw) && !categories.includes('personalised') && !street && !house) return false;
  const tags=[];
  if (product.group==='berlin-mugs'||/^mug-/.test(id)) tags.push('coffee mug mugs cup cups tasse tassen kaffeetasse kaffeetassen becher kaffeebecher');
  if (product.apparelKind==='tote') tags.push('tragetaschen jutebeutel stoffbeutel taschen');
  if (categories.includes('print')||street||house) tags.push('poster posters');
  if (categories.includes('personalised')) tags.push('personalisiert personalisierte personalisiertes personalised personalized');
  if (product.kind==='digital'||product.nativeProductType==='digital') tags.push('instant download sofortdownload');
  if (street) tags.push('strasse street adresse address kiez luftbild luftbilder aerial photo von oben haus zuhause home einzug new house housewarming');
  if (house) tags.push('haus hauser house home adresse address kiez einzug new housewarming');
  if (id==='berlin-street-sign') tags.push('strassenschild strasse street kiez einzug new home housewarming');
  if (tree) tags.push('baum baume tree geburtsjahr geburt geburtstag birth year birthday baby');
  if (tree||/-framed$/.test(id)) tags.push('framed frame rahmen gerahmt gerahmte gerahmter gerahmtes');
  if (id==='my-line') tags.push('strecke route weg karte map paar parchen couple liebe love beziehung fernbeziehung jahrestag anniversary valentinstag valentine zuhause home');
  if (id==='yszuhause') tags.push('karte map stadtplan paar parchen couple zuhause');
  if (id==='gd-now-live') tags.push('expat expats guide guidebook ebook handbook survival moving to moved relocation relocating newcomer anmeldung bureaucracy flat apartment rent doctor doctors german walk walks ratgeber handbuch umzug umziehen zugezogen wohnung miete arzt arztpraxis spaziergang spaziergange');   // the book: what people who just moved here type
  if (id==='np-big-day') tags.push('hochzeit wedding');
  if (id==='np-first-day') tags.push('einzug new home housewarming');
  if (paper) tags.push('zeitung newspaper');
  if (tree||house||paper||id==='my-line'||id==='ys'||id==='ys1979'||id==='berlin-street-sign'||categories.includes('calendar'))
    tags.push('berlin geschenk geschenke gift gifts weihnachten christmas');
  const source=[product.name,product.place,product.group,product.typeLine,...(family?.themes||[])];
  const hay=searchWords([...source,...source.map(s=>translations['design2:'+s]||translations[s]||''),...tags].join(' '));
  const terms=new Set(hay.split(' ')), padded=' '+hay+' ';
  for (const row of SEARCH_SYNONYMS) {
    if (row.some(t=>padded.includes(' '+t+' '))) for(const t of row) for(const word of t.split(' ')) terms.add(word);
  }
  return words.split(' ').every(w=>terms.has(w)||(!exactWords.has(w)&&w.length>2&&!/^\d/.test(w)&&hay.includes(w)));
}
export function familyFor(data,id) {return data?.families?.find(f=>f.members.includes(id));}
// Our Home in Berlin (22 Dec 2026) has no rows in recommendations.json. Once it is on sale it stands right after the house poster in the personalised
// rows (after the 1928 print on the house poster's own page) and gets such a row itself; while it is not in the pool the data is returned untouched.
export function withHomePrint(data,products) {
  const id='yszuhause';
  if (!products?.some(p=>p.id===id)) return data;
  const after=(list,anchor)=>list?.flatMap(entry=>entry===anchor?[entry,id]:[entry]);
  const families=(data?.families||[]).map(f=>{
    const anchor=f.id==='yshouse'?'ys':'yshouse';
    return f.similarOnly?.includes(anchor)?{...f,similar:after(f.similar,anchor),similarOnly:after(f.similarOnly,anchor)}:f;
  });
  const own=['ys','my-line','berlin-tree-poster','ys1979','yshouse','berlin-street-sign'];
  return {...data,families:[...families,{id,members:[id],themes:[],eligibleMembers:[],exploreMembers:[],similar:own,hangTogether:[],explore:[],similarOnly:own}]};
}
export function excludedFamilies(data,family) {return new Set([family?.id,...(data?.bundleContents?.[family?.id]||[])]);}
// The store shelf a product sits on (8 Dec 2026, Yusuf: "diğer tüm serilerin sayfalarına da bakmalıyız"): a poster series, a poster
// collection (Everyday, Landmarks, Berlin Stories, Districts, Sets), a clothing kind, or the mugs. Older prints without a group take
// the collection of their family (World Clock print -> Landmarks, like its download). Personal products have no shelf here.
export const POSTER_SHELVES=Object.freeze(['everyday','landmarks','stories','districts','sets']);
export const isWear=p=>p?.group==='apparel'||p?.group==='berlin-mugs';
export function shelfOf(data,p,products=[]) {
 if(!p)return '';
 if(p.series)return 'series:'+p.series;
 if(p.group==='apparel')return 'apparel:'+(!p.apparelKind||p.apparelKind==='standalone-tee'?'tee':p.apparelKind);
 if(p.group==='berlin-mugs')return 'mugs';
 if(POSTER_SHELVES.includes(p.group))return 'posters:'+p.group;
 const g=familyFor(data,p.id)?.members.map(id=>products.find(x=>x.id===id)?.group).find(g=>POSTER_SHELVES.includes(g));
 return g?'posters:'+g:'';
}
// A personalised headline is a promise about every card. The 3D preview has no
// native category or editorial family. A new configurator may be in the same position.
// Only the public design entry points qualify, never their production variants or a voucher.
const PERSONAL_DESIGNS=Object.freeze(['ys','yszuhause','yshouse','ys1979','berlin-tree-poster','my-line','berlin-street-sign','dein-berlin-2027']);
export const isGiftVoucher=p=>!!p?.giftLabel||p?.id==='gift-ys-poster'||p?.id==='gift-ys-digital';
export function isPersonalGiftPage(p) {
 return !!p && !isGiftVoucher(p) && p.action!=='external' && p.source!=='external' &&
  (p.id==='strasse3d'||PERSONAL_DESIGNS.includes(p.id)||p.categoryIds?.includes('personalised')===true||
   p.nativeCategoryIds?.includes('bw-personalised-print')===true||p.group==='ys1928-mounted'||p.group==='ys1979-mounted');
}
// Keep the editor's order. Only rows that already include personalised
// newspapers can draw on the other dated editions in the Personalised shop.
const DATED_EDITIONS=['np-birthday','np-big-day','np-first-day','np-last-day'];
function personalChoices(family,voucher) {
 const chosen=(family?.similarOnly||[]).filter(id=>PERSONAL_DESIGNS.includes(id)||DATED_EDITIONS.includes(id));
 if(voucher&&chosen.length)return [...new Set(chosen)];
 const papers=chosen.some(id=>DATED_EDITIONS.includes(id))?DATED_EDITIONS:[];
 return [...new Set([...chosen,...PERSONAL_DESIGNS,...papers])];
}
// Choose all rows together: a family can occur only once across the whole page.
export function recommendationRows(data,product,products,related=[],{similarLimit=3,hangLimit=2,exploreLimit=1,wall=[]}={}) {
 const family=familyFor(data,product.id),excluded=excludedFamilies(data,family);
 const digital=p=>p.kind==='digital'||p.nativeProductType==='digital';
 // Mounted prints cannot recommend the unframed version of themselves, even if an editorial row disappears.
 const key=p=>familyFor(data,p.id)?.id||(p.group==='ys1928-mounted'?'ys':p.group==='ys1979-mounted'?'ys1979':p.id);
 // A printed poster and its download are one design, and so are the Classic and Premium cut of one T-shirt: a page never shows both halves.
 const twin=p=>p?.wixProductId&&p.alternativeProductId?[p.wixProductId,p.alternativeProductId].sort().join('|'):'';
 const cut=p=>p?.group==='apparel'&&/-(classic|premium)$/.test(p.id)?'cut:'+p.id.replace(/-(classic|premium)$/,''):'';
 const used=new Set([...excluded,key(product),twin(product),cut(product)].filter(Boolean)), rows={similar:[],'hang-together':[],explore:[]};
 const voucher=isGiftVoucher(product),giftRow=voucher||isPersonalGiftPage(product);
 const similarOnly=giftRow?personalChoices(family,voucher):family?.similarOnly;
 const personalSimilar=kind=>kind==='similar'&&Array.isArray(similarOnly);
 const byId=new Map(products.map(p=>[p.id,p]));
 const isPoster=p=>!isWear(p)&&!isGiftVoucher(p)&&p.action!=='external'&&!isPersonalGiftPage(p)&&
  (!p.categoryIds?.length||p.categoryIds.some(c=>c==='print'||c==='digital'));
 const own=shelfOf(data,product,products);
 const eligible=(p,kind)=>{
  if(!p||p.id===product.id||p.soon||p.visible===false||p.inStock!==true||p.status!=='available')return false;
  if(used.has(key(p))||used.has(twin(p))||used.has(cut(p)))return false;
  if(product.alternativeProductId&&p.wixProductId===product.alternativeProductId)return false;
  if(p.alternativeProductId&&p.alternativeProductId===product.wixProductId)return false;
  if(kind==='explore')return p.action==='external'&&!p.externalSourceKey?.startsWith('newspaper-');
  if(kind==='hang-together'){
   // A desk model, a voucher or a digital guide has no wall companions.
   if(product.action==='external'||voucher||product.id==='strasse3d'||!isPoster(p))return false;
  }else if(personalSimilar(kind)){
   if(!similarOnly.includes(giftRow?p.id:key(p)))return false;
   if(p.action==='external')return DATED_EDITIONS.includes(p.id)&&p.externalSourceKey==='newspaper-'+p.id.slice(3);
   if(giftRow&&p.source==='wix'&&(!Number.isFinite(p.priceCents)||p.priceCents<=0||!p.productUrl))return false;
  }else if(product.action==='external'){
   return p.action==='external'&&p.categoryIds?.some(c=>product.categoryIds?.includes(c));
  }else if(isWear(product)?shelfOf(data,p,products)!==own:!isPoster(p))return false;
  return p.fulfilment?.cartEligible===true;
 };
 const members=(id,kind)=>{
  if(giftRow&&kind==='similar')return byId.has(id)?[byId.get(id)]:[];
  const f=data.families.find(f=>f.id===id);
  return (personalSimilar(kind)?f?.members:kind==='explore'?f?.exploreMembers:f?.eligibleMembers)?.map(id=>byId.get(id)).filter(Boolean).sort((a,b)=>Number(digital(b)===digital(product))-Number(digital(a)===digital(product)))||[];
 };
 const editorial=kind=>(giftRow&&kind==='similar'?similarOnly:family?.[{similar:'similar','hang-together':'hangTogether',explore:'explore'}[kind]]||[]).flatMap(id=>members(id,kind));
 // Editorial choices are filled first; related() leads the fallback order. Wix puts every product in its "All Products"
 // collection, so that one never counts as a shared collection (it made the fallback the first posters of the whole store).
 const ALL_PRODUCTS='00000000-000000-000000-000000000001';
 const sameCollection=p=>(product.group&&p.group===product.group)||p.nativeCategoryIds?.some(id=>id!==ALL_PRODUCTS&&product.nativeCategoryIds?.includes(id))||familyFor(data,p.id)?.themes.some(t=>family?.themes.includes(t));
 // related() ranks the entire model, including provisional or unpriced cards.
 // Use its order only. It must not bypass the verified recommendation pool.
 const fallback=[...related.map(p=>byId.get(p.id)).filter(Boolean),...products.filter(sameCollection),...products.filter(p=>digital(p)===digital(product)),...products];
 // 8 Dec 2026 (Yusuf: "şu storedaki düzeni daha güzel yapmalıyız", then "diğer tüm serilerin sayfalarına da bakmalıyız"): every page fills
 // its gaps from its own shelf before anything else. Same format first (print beside print, download beside download), then the
 // nearest neighbours in shelf order, the earlier one first on a tie.
 const nearest=(list,self)=>{const base=id=>String(id).replace(/-(classic|premium)$/,''),at=Math.max(0,list.findIndex(p=>base(p.id)===base(self.id)));
  return list.map((p,i)=>({p,i})).sort((a,b)=>Number(digital(a.p)!==digital(product))-Number(digital(b.p)!==digital(product))||Math.abs(a.i-at)-Math.abs(b.i-at)||a.i-b.i).map(({p})=>p);};
 const shelf=own?nearest(products.filter(p=>shelfOf(data,p,products)===own),product):[];
 const fill=(kind,candidates,limit)=>{for(const p of candidates){if(rows[kind].length===limit)break;if(eligible(p,kind)){rows[kind].push(p);used.add(key(p));for(const k of [twin(p),cut(p)])if(k)used.add(k);}}};
 if(isWear(product)){
  // Clothing and mugs: "Similar designs" shows the same kind of thing (hoodies on a hoodie page). The editorial picks of a design
  // family are posters, so they lead the wall row, then posters from that design's own collection, then the store's featured posters.
  const posterShelf=(g=>g?nearest(products.filter(p=>shelfOf(data,p,products)==='posters:'+g),product):[])(family?.members.map(id=>products.find(x=>x.id===id)?.group).find(g=>POSTER_SHELVES.includes(g)));
  fill('similar',shelf,similarLimit);
  // The same design as a poster leads the wall row (the Berlin in Pink hoodie page shows the Berlin in Pink print first; printed before download).
  // It shares the page's own family, so that family is let through for this one card only.
  const self=key(product),same=(family?.members||[]).map(id=>products.find(p=>p.id===id)).filter(p=>p&&!isWear(p)).sort((a,b)=>Number(digital(a))-Number(digital(b)));
  used.delete(self);fill('hang-together',same,1);used.add(self);
  // The featured posters start at a different place on each page, so the clothing pages do not all show the same four.
  const turn=wall.length?Math.max(0,products.findIndex(p=>p.id===product.id))%wall.length:0;
  fill('hang-together',[...editorial('similar'),...editorial('hang-together'),...posterShelf,...wall.slice(turn),...wall.slice(0,turn)],hangLimit);
 } else {
  // Reserve each row's editorial choices before filling gaps in either row.
  fill('similar',editorial('similar'),similarLimit);fill('hang-together',editorial('hang-together'),hangLimit);
  fill('similar',shelf,similarLimit);fill('hang-together',shelf,hangLimit);
 }
 fill('similar',fallback,similarLimit);fill('hang-together',fallback,hangLimit);
 fill('explore',[...editorial('explore'),...products],exploreLimit);
 return rows;
}
export function chooseRecommendations(data,product,products,kind) {return recommendationRows(data,product,products)[kind];}
export function nativeRecommendationEligible(row,{trustedBridge=false}={}) {
 if(!row||(trustedBridge?row.visible===false:row.visible!==true)||row.inStock!==true||!Number.isFinite(row.discountedPrice??row.price)||(row.discountedPrice??row.price)<0)return false;
 return row.requiresOptions===true
  ? (trustedBridge&&row.posterOptions===true)||row.variants?.some(v=>v.visible===true&&v.inStock===true&&Number.isFinite(v.price)&&v.price>=0)===true
  : row.directAddAllowed===true;
}

// Store home. Tag artwork, not sale SKUs, mutable descriptions or translated titles.
// A word in a saying (e.g. "Ich verstehe nur Bahnhof") need not depict a station.
// The first few picks order the preview only. Every matching offer stays reachable.
const shortArtwork = {
  wc:'world-clock', bu:'berlin-uhr', wt:'wasserturm', gs:'ghost-stations', tv:'tv-tower',
  tm:'berlin-tram-map', bp:'bierpinsel', ok:'osman-kalin-treehouse', ca:'cafe-achteck',
};
export function themeArtwork(id) {
  if(Object.hasOwn(shortArtwork,id))return shortArtwork[id];
  return id.replace(/^ed-(?:digital|print)-\d+-|^(?:pr|dl|shirt|hoodie|mug|tote|baby-tee)-/,'')
    .replace(/-(?:sf500|classic|premium|plakat|cubist|winter-2026)$/,'')
    .replace(/^(ys(?:1979)?)-(?:framed|canvas)$/,'$1');
}
const topic=(key,en,de,first,art)=>({key,en,de,first:first.split(' '),art:new Set(art.trim().split(/\s+/))});
export const HOME_THEMES=[
  topic('bahn','Trains & buses','Bahn & Bus',
    'my-line mug-zurueckbleiben-alexanderplatz shirt-nachtbus-0247-premium pr-gleisdreieck tote-ringbahn-in-or-out-red baby-tee-u-bahn',
    `my-line zurueckbleiben-alexanderplatz zurueckbleiben-wittenbergplatz zurueckbleiben-kleistpark
    zurueckbleiben-bitte zurueckbleiben-drei-punkte bitte-drei-punkte einsteigen-bitte weiterfahren-bitte zug-faellt-aus
    u-bahn berlin-city-ubahn berlin-city-sbahn ringbahn-in-or-out-red ringbahn-einmal-rum ringbahn-sleeping-club
    potsdamer-strasse-deco nachtbus-0247 nachtfahrt-berlin berlin-tram-map alexanderplatz-tram ghost-stations gleisdreieck gleisdreieck-linocut
    u-bahn-two-sizes u8-blue-above-orange u8-weinmeisterstrasse anhalter-bahnhof-etching lehrter-stadtbahnhof-deco hauptbahnhof-winter-light
    ostbahnhof-seven-arches ostkreuz-ligne-claire hochbahn-bauhaus old-u-bahn-bauhaus landwehrkanal-rain-night fox-on-the-ringbahn railway-mushroom-plate bellevue-platform-watercolour heidelberger-platz jannowitzbruecke kottbusser-tor kottbusser-tor-k-or-c
    hackescher-markt-curve spichernstrasse-crossing wittenbergplatz-grenander-hall yorckbruecken-bridge-row
    schlesisches-tor schoenhauser schoenhauser-allee dahlem spree-art-deco
    elevated-railway-1925 evening-tram-1924
    berlin-0317-nachtfahrt berlin-0317-currywurst-for-two
    berlin-m10-pigeon
    berlin-nur-eine-station
    two-level-u-bahn tram-overhead-crossing tram-s-curve tram-turning-loop berlin-viaduct-teapot
    wohnung-mit-durchzug
    berlin-auf-links-kotti
    hellersdorf kladow`),
  topic('imbiss','Spätis & snacks','Späti & Imbiss',
    'shirt-doner-bear-eating-classic ed-print-04-spaeti tote-ein-bund-berlin mug-berliner-wochenmarkt baby-tee-kreuzberg-currywurst hoodie-currywurst-sf500',
    `currywurst kreuzberg-currywurst doner-bear-queue doner-bear-eating spaeti berlin-after-dark-spaeti spaeti-nur-kurz
    spaeti-social-club ein-bund-berlin berliner-wochenmarkt berlin-market-halls berlin-lebkuchen wegbier
    mit-allem-bitte-vintage mit-allem-bitte-watercolour fuer-hier-oder-zum-mitnehmen-vintage fuer-hier-oder-zum-mitnehmen-watercolour
    berlin-0317-wedding-bakery berlin-0317-spaeti-cat berlin-0317-currywurst-for-two
    berlin-spaeti-fox berlin-schrippe-sparrow
    bienenstich-cake-box berlin-pfannkuchen-box plum-crumble-cake-box
    schoeneberg`),
  topic('kiez','Neighbourhoods','Kieze & Bezirke',
    'pr-berlin-twelve-districts yszuhause shirt-mein-kiez-vorderhaus-hinterhof-premium tote-fundstuecke-vom-boxi mug-kotti shirt-lichtenberg-balcony-classic berlin-street-sign',
    `berlin-twelve-districts all-12-berlin-districts-set friedrichshain-kreuzberg pankow charlottenburg-wilmersdorf spandau
    steglitz-zehlendorf tempelhof-schoeneberg neukoelln treptow-koepenick marzahn-hellersdorf lichtenberg reinickendorf
    berlin-street-sign yszuhause mein-kiez-vorderhaus-hinterhof fundstuecke-vom-boxi berliner-tueren berlin-plattenbau dog-waits-pastel kottbusser-tor
    kotti prenzlauer-berg arkonaplatz-morning charlottenburg schoeneberg kreuzberg kudamm lankwitz dahlem frohnau nikolassee
    westend schoenhauser schoenhauser-allee marzahn moabit-water-ring wedding-fields staaken-church steinstuecken
    suedstern-midcentury wittenau-watercolour nikolaiviertel-bauhaus nikolaiviertel-linocut gesundbrunnen-linocut karlshorst-linocut rosenthaler-platz-watercolour viktoriapark-watercolour
    karl-marx-allee-wide-band strausberger-platz mehringplatz schlesisches-tor kulturbrauerei wasserturm
    havel-kingfisher havel-sunset juliusturm bierpinsel wannsee-sailing strandbad-wannsee mueggelsee-kayak mueggelsee-pier
    schloss-friedrichsfelde rummelsburg-heron lichtenberg-balcony borsigtor tegel-takeoff tegeler-see
    rathaus-koepenick
    berlin-0317-wedding-bakery berlin-0317-currywurst-for-two berlin-0317-above-the-rooftops
    berlin-zu-verschenken-cat berlin-spaeti-fox berlin-balcony-neighbours berlin-fotoautomat-raccoon
    berlin-hinterhofkino berlin-ab-hier-zu-zweit berlin-kocht berlin-4-og-ohne-aufzug
    open-door-brandwand yellow-lamp-brandwand tiled-stove-brandwand top-step-brandwand red-curtain-brandwand basement-launderette underground-water-vault cellar-rehearsal-room cornflower-street-bin poppy-water-pump cherry-blossom-postbox white-lilac-gas-lantern primrose-utility-box berlin-pink-balloon berlin-staircase-type berlin-long-shadow no-photos-tonight kreuzberg-36-safety-pin berlin-night-out-fotoautomat oberbaum-walk-home altbau-key-ring record-crate-fire-escape record-crate-frankfurter-tor oberbaumbruecke-at-night altbau-bookends factory-studio-bookends winged-griffins-bridge courtyard-noir-cinema corner-cafe-teacup
    heiligensee karlshorst hellersdorf alt-marzahn weissensee oberschoeneweide kladow moabit friedrichshain wilmersdorf mahlsdorf`),
  topic('natur','Parks & waterways','Parks & Wasser',
    'ed-print-14-strandbad-wannsee tote-tempelhofer-feld shirt-mueggelsee-kayak-classic mug-landwehrkanal berlin-tree-poster baby-tee-mauerpark',
    `tempelhof tempelhof-wind-club tempelhofer-feld tempelhofer-feld-gegenwind tempelhofer-feld-kites tiergarten
    tiergarten-young-trees grunewald teufelsberg landwehrkanal landwehrkanal-feierabend feierabend-am-kanal
    sommerabend-am-kanal paul-lincke-ufer-winter-night wannsee wannsee-sailing strandbad-wannsee rummelsburger-bucht rummelsburg-heron pfaueninsel
    havel-kingfisher havel-sunset tegeler-see mueggelsee-kayak mueggelsee-pier mueggelturm berlin-spree spree-art-deco
    britzer-garten-map humboldthain gaerten-der-welt mauerpark mauerpark-seite-b rundlauf-im-park maerchenbrunnen
    lietzensee-the-cut moabit-water-ring nikolassee berlin-tree-poster berlin-tree-digital berlin-bear-in-the-marsh
    coffee-by-the-lake-1923
    laptop-boar-2020 shoe-fox-2020 almost-a-lioness-2023 rainy-day-crayfish-2017
    berlin-0317-berlin-fox berlin-0317-landwehrkanal
    berlin-canal-swans berlin-teufelssee-picnic im-sumpf-night viktoriapark-watercolour landwehrkanal-rain-night fox-on-the-ringbahn berlin-cherry-blossom-birds
    berlin-water-map berlin-lime-leaf-map
    berlin-ab-hier-zu-zweit
    one-slide-after-swimming pine-lake-sunglasses daisy-swim-cap melting-ice-lolly-towel through-the-swim-ring cornflower-street-bin poppy-water-pump cherry-blossom-postbox white-lilac-gas-lantern primrose-utility-box berlin-spree-wave record-crate-teufelsberg pool-locker-key-ring tram-turning-loop green-bridge-in-moonlight garden-shed-bookends open-air-park-cinema lakeside-wave-cinema
    berlin-auf-links-landwehrkanal berlin-auf-links-tempelhofer-feld berlin-auf-links-tiergarten berlin-auf-links-britzer-garten
    heiligensee pankow weissensee dahlem kladow moabit friedrichshain`),
  topic('alltag','Everyday Berlin','Alltag & Sprüche',
    'shirt-mit-karte-bitte-classic ed-print-03-courtyard hoodie-berlin-dresscode-sf500 tote-zwischen-den-steinen shirt-ach-so-watercolour-classic mug-berliner-tueren',
    `mit-karte-bitte zu-verschenken pfand-you-deserve-better 14-grad-in-berlin sonntag-alles-zu berlin-dresscode
    ach-so-vintage ach-so-watercolour alsooo-vintage alsooo-watercolour doch-doch-vintage doch-doch-watercolour
    na-ja-vintage na-ja-watercolour nur-bar-vintage nur-bar-watercolour ich-habe-einen-termin-vintage ich-habe-einen-termin-watercolour
    meine-hobbys-sind-lesen-und-schwimmen-vintage meine-hobbys-sind-lesen-und-schwimmen-watercolour
    alles-in-butter-watercolour da-steppt-der-baer-watercolour das-ist-mir-wurst-watercolour die-nase-voll-watercolour
    du-hast-einen-vogel-watercolour ich-glaub-mein-schwein-pfeift-watercolour ich-verstehe-nur-bahnhof-watercolour
    schwein-gehabt-watercolour tomaten-auf-den-augen-watercolour fuer-hier-oder-zum-mitnehmen-vintage
    fuer-hier-oder-zum-mitnehmen-watercolour mit-allem-bitte-vintage mit-allem-bitte-watercolour
    berlin-balcony-gardening-club berlin-couch-transport-club berlin-leergut-orchestra schlange-stehen-racing-team
    5-og-ohne-aufzug altbau-alpine-club berlin-apartment-queue a-window-in-berlin window courtyard altbau-fourth-floor-deco altbau-first-floor-cat berliner-hinterhof-watercolour berliner-tueren
    berlin-0417 berlin-bei-nacht berliner-gehweg zwischen-den-steinen up-close berlin-gaslaterne berlin-litfass street-lights
    pink berlin-in-pink cafe-achteck cafe-achteck-lamplight gift-bundle-santa-bear berlin-christmas-ornaments
    twenty-four-windows halbe-treppe-paper wrapped-corner-shop spaeti
    laptop-boar-2020 delivery-peacock-2026 shoe-fox-2020 almost-a-lioness-2023 rainy-day-crayfish-2017 car-park-raccoon-2008
    berlin-0317-fotoautomat berlin-0317-oberbaumbruecke berlin-0317-wedding-bakery berlin-0317-berlin-fox berlin-0317-nachtfahrt berlin-0317-spaeti-cat berlin-0317-landwehrkanal berlin-0317-currywurst-for-two berlin-0317-dancing-on-vinyl berlin-0317-above-the-rooftops
    berlin-zu-verschenken-cat berlin-spaeti-fox berlin-balcony-neighbours berlin-fotoautomat-raccoon berlin-m10-pigeon berlin-schrippe-sparrow berlin-juten-morjen-bear
    berlin-sign-letters almost-finished-berlin berlin-grey-summer-grey berlin-disco-ball-tv-tower berlin-water-map berlin-house-front-bear berlin-doorbells berlin-lime-leaf-map
    berlin-nur-eine-station berlin-hinterhofkino berlin-ab-hier-zu-zweit berlin-kocht berlin-4-og-ohne-aufzug
    open-door-brandwand yellow-lamp-brandwand tiled-stove-brandwand top-step-brandwand red-curtain-brandwand one-slide-after-swimming pine-lake-sunglasses daisy-swim-cap melting-ice-lolly-towel through-the-swim-ring two-level-u-bahn basement-launderette cellar-rehearsal-room berlin-pink-balloon berlin-staircase-type berlin-spree-wave berlin-long-shadow no-photos-tonight kreuzberg-36-safety-pin berlin-night-out-fotoautomat oberbaum-walk-home altbau-key-ring record-crate-fire-escape pool-locker-key-ring tram-overhead-crossing bienenstich-cake-box tram-s-curve berlin-pfannkuchen-box plum-crumble-cake-box altbau-bookends factory-studio-bookends garden-shed-bookends courtyard-noir-cinema open-air-park-cinema berlin-viaduct-teapot berlin-porcelain-plate corner-cafe-teacup lakeside-wave-cinema
    wohnung-mit-durchzug
    berlin-auf-links-friedrichshain berlin-auf-links-gleisdreieck berlin-auf-links-rixdorf berlin-auf-links-boxhagener-platz berlin-auf-links-westhafen berlin-auf-links-gropiusstadt
    schoeneberg karlshorst pankow hellersdorf moabit wilmersdorf`),
  topic('geschichte','Sights & history','Orte & Geschichte',
    'ys pr-berliner-mauer-cyclist tote-museumsinsel hoodie-berlin-brutalism-sf500 pr-oberbaumbruecke-plakat mug-brandenburg-gate',
    `ys ys1979 yshouse gift-ys-digital gift-ys-poster dein-berlin-2027 berlin-1928-heute berlin-2027-wall-calendar
    berlin-2027-printable-calendar berlin-landmarks-set-of-5 berlin-icons-set-of-3 berlin-east-west berliner-mauer
    berliner-mauer-cyclist east-side-gallery checkpoint-charlie ghost-stations berlin-tram-map berlin-colln-1652
    berlin-colln-1652-bauhaus muehlendamm-mills-map glienicker-bruecke-birds-eye palast-der-republik red-castle-alexanderplatz schlossplatz-three-layers
    brandenburg-gate brandenburger-tor brandenburger-tor-berlin brandenburg-gate-etching brandenburg-gate-christmas-night-pastel brandenburg-gate-christmas-watercolour berlin-368-m fernsehturm fernsehturm-sleigh tv-tower funkturm-art-deco stadion-der-weltjugend-pastel maerkisches-museum-etching unter-den-linden-clear-line
    oberbaumbruecke reichstag siegessaeule berliner-dom rotes-rathaus schloss-charlottenburg gedaechtniskirche
    world-clock berlin-uhr wasserturm museumsinsel neues-museum bode-museum haus-der-kulturen-der-welt neue-nationalgalerie
    philharmonie haus-des-lehrers olympiastadion gendarmenmarkt-winter-konzerthaus neptunbrunnen-on-ice marienkirche-cargo-bike
    bierpinsel berlin-bierpinsel berolina-modernist berlin-brutalism berlin-bear berlin-bear-map berlin-bear-map-black
    teufelsberg berlin-market-halls breite-strasse-market clayallee-outpost alexanderplatz-behrens-blocks dennewitzstrasse-blueprint
    hufeisensiedlung hufeisensiedlung-horseshoe leipziger-platz-octagon osman-kalin-treehouse shell-haus-travertine
    tegel-runway tegel-takeoff titania-palast-corner umlauftank-2 juliusturm borsigtor schloss-friedrichsfelde
    searchlights-and-spires-1922 night-flight-1923 traffic-tower-1924 elevated-railway-1925 radio-tower-on-air-1926 cinema-premiere-night-1927 potsdamer-platz-dome-1928 tango-and-jazz-1929 evening-tram-1924 gallery-opening-1926 cafe-night-1927 beach-chair-summer-1928 ballroom-night-1929
    coffee-by-the-lake-1923
    rainy-evening-1922 jazz-cellar-1925
    rathaus-koepenick
    berlin-0317-oberbaumbruecke berlin-0317-above-the-rooftops
    berlin-kocht
    underground-water-vault record-crate-frankfurter-tor record-crate-teufelsberg oberbaumbruecke-at-night green-bridge-in-moonlight winged-griffins-bridge berlin-porcelain-plate
    berlin-auf-links-teufelsberg
    heiligensee karlshorst alt-marzahn oberschoeneweide neukoelln friedrichshain mahlsdorf`),
];

export const HOME_TYPES=[
  ['personal','Personalised','Personalisiert'],['prints','Posters','Poster'],['files','Printables','Druckdateien'],
  ['virtual','Virtual tours','Virtuelle Touren'],['audio','Audio walks','Audiotouren'],['guides','Digital guides','Digitale Guides'],
  ['tees','T-shirts','T-Shirts'],['hoodies','Hoodies','Hoodies'],['baby','Baby T-shirts','Baby-T‑Shirts'],
  ['mugs','Mugs','Tassen'],['totes','Tote bags','Stoffbeutel'],['calendar','Calendars','Kalender'],['vouchers','Gift vouchers','Gutscheine'],
];
export function homeType(p){
  if(p.source==='external'){
    if(p.categoryIds?.includes('audio'))return 'audio';
    if(p.categoryIds?.includes('guides'))return /-virtual$/.test(p.id)||p.id==='gd-night-in'?'virtual':'guides';
    return '';
  }
  if(p.id==='gift-ys-poster'||p.id==='gift-ys-digital')return 'vouchers';
  if(p.categoryIds?.includes('personalised'))return 'personal';
  if(p.nativeProductType==='digital')return 'files';
  if(p.categoryIds?.includes('calendar'))return 'calendar';
  if(p.categoryIds?.includes('print'))return 'prints';
  if(p.group==='berlin-mugs')return 'mugs';
  if(p.apparelKind==='tote')return 'totes';
  if(p.apparelKind==='baby-tee')return 'baby';
  if(p.apparelKind==='hoodie')return 'hoodies';
  if(p.categoryIds?.includes('clothing'))return 'tees';
  return '';
}

// Input is the shop's verified, available pool. Keep shirt qualities grouped and
// offer the file separately when shoppers explicitly ask for downloads.
export function homeThemeView(products, selected, type) {
  const byWix=new Map(products.filter(p=>p.wixProductId).map(p=>[p.wixProductId,p]));
  const getTwin=p=>byWix.get(p.alternativeProductId)||null;
  const byId=new Set(products.map(p=>p.id));
  const rows=products.filter(p=>!(/^ys(1979)?-(framed|canvas)$/.test(p.id)&&byId.has(p.id.split('-')[0])))
    .map(p=>({p,kind:homeType(p)}));
  const topic=HOME_THEMES.find(t=>t.key===selected);
  const scope=topic?rows.filter(r=>matchesTopic(topic,r.p)):rows;
  // A saved choice can sell out or arrive before stock does. Keep it visible
  // with a reset, never substitute another product type for an empty result.
  const kind=HOME_TYPES.some(([k])=>k===type)?type:'';
  const types=HOME_TYPES.filter(([k])=>k===kind||scope.some(r=>r.kind===k));
  const matches=r=>kind?r.kind===kind:!(r.kind==='files'&&getTwin(r.p)?.nativeProductType==='physical');
  const pool=rows.filter(matches);
  const themes=HOME_THEMES.filter(t=>t===topic||pool.some(r=>matchesTopic(t,r.p)));
  const items=topic||kind?scope.filter(matches).map(r=>r.p):[];
  const first=kind==='virtual'?['gd-hidden-virtual','gd-medieval-virtual']:topic?.first;
  if(first){
    const rank=p=>{const i=first.indexOf(p.id);return i<0?first.length:i;};
    items.sort((a,b)=>rank(a)-rank(b));
  }
  return {themes,types,selected:topic?.key||null,type:kind,items,model:{products,getTwin,themeResults:true}};
}

// Services have subjects, not a print design or a printable twin. Both
// the home chooser and the full catalogue use these same subject matches.
const serviceTopics={
  bahn:['gd-night-in','gd-hidden-virtual','au-hidden','trio'],
  kiez:['gd-now-live','gd-medieval-virtual','au-medieval','gd-photo'],
  alltag:['gd-now-live','gd-rescue','gd-club-night','gd-trip-planner'],
  geschichte:['gd-hidden-virtual','gd-medieval-virtual','gd-wall-virtual','gd-night-in',
    'au-wall','au-hidden','au-medieval','au-third-reich','trio','gd-landmarks','gd-photo']
};
export function matchesTopic(topic,product){
  return product.source==='external'?!!serviceTopics[topic.key]?.includes(product.id):topic.art.has(themeArtwork(product.id));
}
