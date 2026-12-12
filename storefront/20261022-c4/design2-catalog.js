// Presentation-only helpers. Native catalogue eligibility always wins.
export const normaliseSearch = value => String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();
export const SEARCH_SYNONYMS = Object.freeze([
 ['hoodie','hoodies','kapuzenpullover','kapuzenpulli'],['tote','tote bag','tote bags','bag','bags','beutel','stoffbeutel','jutebeutel','tasche','tragetasche'],['fernsehturm','tv tower','television tower'],['mauer','wall','divided berlin'],['weltzeituhr','world clock'],
 ['geisterbahnhofe','ghost stations'],['siegessaule','victory column'],['bezirk','district'],['bezirke','districts'],
 ['spati','spaeti','late shop'],['schonhauser','schoenhauser'],['neukolln','neukoelln'],['kopenick','koepenick'],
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
    return {href:'https://www.walkofberlin.com/'+(de?'de/category/berlin-geschenke':'category/berlin-christmas-gifts')+'#xg-email',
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
  const house=id==='yshouse', tree=id==='berlin-tree-poster', paper=id.startsWith('np-');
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
  if (id==='np-big-day') tags.push('hochzeit wedding');
  if (id==='np-first-day') tags.push('einzug new home housewarming');
  if (paper) tags.push('zeitung newspaper');
  if (tree||house||paper||id==='ys'||id==='ys1979'||id==='berlin-street-sign'||categories.includes('calendar'))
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
// Choose all rows together: a family can occur only once across the whole page.
export function recommendationRows(data,product,products,related=[],{similarLimit=3,hangLimit=2,exploreLimit=1,wall=[]}={}) {
 const family=familyFor(data,product.id),excluded=excludedFamilies(data,family);
 const digital=p=>p.kind==='digital'||p.nativeProductType==='digital';
 const key=p=>familyFor(data,p.id)?.id||p.id;
 // A printed poster and its download are one design, and so are the Classic and Premium cut of one T-shirt: a page never shows both halves.
 const twin=p=>p?.wixProductId&&p.alternativeProductId?[p.wixProductId,p.alternativeProductId].sort().join('|'):'';
 const cut=p=>p?.group==='apparel'&&/-(classic|premium)$/.test(p.id)?'cut:'+p.id.replace(/-(classic|premium)$/,''):'';
 const used=new Set([...excluded,key(product),twin(product),cut(product)].filter(Boolean)), rows={similar:[],'hang-together':[],explore:[]};
 const personalSimilar=kind=>kind==='similar'&&Array.isArray(family?.similarOnly);
 // On a T-shirt, hoodie, tote or mug page the second row is wall art: posters only.
 const eligible=(p,kind)=>p&&p.id!==product.id&&p.visible!==false&&p.inStock===true&&p.status==='available'&&!used.has(key(p))&&!(twin(p)&&used.has(twin(p)))&&!(cut(p)&&used.has(cut(p)))&&
  (kind!=='hang-together'||!isWear(product)||!isWear(p))&&
  (!personalSimilar(kind)||family.similarOnly.includes(key(p)))&&
  (personalSimilar(kind)&&p.action==='external'?family.similarOnly.includes(key(p)):kind==='explore'?p.action==='external'&&!p.externalSourceKey?.startsWith('newspaper-'):product.action==='external'?p.action==='external'&&p.categoryIds?.some(c=>product.categoryIds?.includes(c)):p.fulfilment?.cartEligible===true)&&
  (!product.alternativeProductId||p.wixProductId!==product.alternativeProductId)&&(!p.alternativeProductId||p.alternativeProductId!==product.wixProductId);
 const members=(id,kind)=>{const f=data.families.find(f=>f.id===id);return (personalSimilar(kind)?f?.members:kind==='explore'?f?.exploreMembers:f?.eligibleMembers)?.map(id=>products.find(p=>p.id===id)).filter(Boolean).sort((a,b)=>Number(digital(b)===digital(product))-Number(digital(a)===digital(product)))||[];};
 const editorial=kind=>(family?.[{similar:'similar','hang-together':'hangTogether',explore:'explore'}[kind]]||[]).flatMap(id=>members(id,kind));
 // Editorial choices are filled first; related() leads the fallback order. Wix puts every product in its "All Products"
 // collection, so that one never counts as a shared collection (it made the fallback the first posters of the whole store).
 const ALL_PRODUCTS='00000000-000000-000000-000000000001';
 const sameCollection=p=>(product.group&&p.group===product.group)||p.nativeCategoryIds?.some(id=>id!==ALL_PRODUCTS&&product.nativeCategoryIds?.includes(id))||familyFor(data,p.id)?.themes.some(t=>family?.themes.includes(t));
 const fallback=[...related,...products.filter(sameCollection),...products.filter(p=>digital(p)===digital(product)),...products];
 // 8 Dec 2026 (Yusuf: "şu storedaki düzeni daha güzel yapmalıyız", then "diğer tüm serilerin sayfalarına da bakmalıyız"): every page fills
 // its gaps from its own shelf before anything else. Same format first (print beside print, download beside download), then the
 // nearest neighbours in shelf order, the earlier one first on a tie.
 const nearest=(list,self)=>{const base=id=>String(id).replace(/-(classic|premium)$/,''),at=Math.max(0,list.findIndex(p=>base(p.id)===base(self.id)));
  return list.map((p,i)=>({p,i})).sort((a,b)=>Number(digital(a.p)!==digital(product))-Number(digital(b.p)!==digital(product))||Math.abs(a.i-at)-Math.abs(b.i-at)||a.i-b.i).map(({p})=>p);};
 const own=shelfOf(data,product,products),shelf=own?nearest(products.filter(p=>shelfOf(data,p,products)===own),product):[];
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
