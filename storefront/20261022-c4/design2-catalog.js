// Presentation-only helpers. Native catalogue eligibility always wins.
export const normaliseSearch = value => String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();
export const SEARCH_SYNONYMS = Object.freeze([
 ['hoodie','hoodies','kapuzenpullover','kapuzenpulli'],['tote','tote bag','tote bags','bag','bags','beutel','stoffbeutel','jutebeutel','tasche','tragetasche'],['fernsehturm','tv tower','television tower'],['mauer','wall','divided berlin'],['weltzeituhr','world clock'],
 ['geisterbahnhofe','ghost stations'],['siegessaule','victory column'],['bezirk','district'],['bezirke','districts'],
 ['spati','spaeti','late shop'],['schonhauser','schoenhauser'],['neukolln','neukoelln'],['kopenick','koepenick'],
 ['markthallen','market halls'],['strassenbahn','tram'],['ubahn','u bahn','underground'],['flughafen','airport','tempelhof'],
 ['kalender','calendar'],['zeitung','newspaper'],['geschenk','gift'],['luftbild','aerial','1928'],
 ['geburtstag','birthday'],['hochzeit','wedding'],['foto','photo'],['bahnhof','station'],['grunewald','forest','wald'],
 ['download','printable','digital','selbstdrucken'],['abend','evening','night'],['courtyard','hinterhof','hof'],['fenster','window']
].map(row=>row.map(normaliseSearch)));
export function matchesSearch(product,query,{family,translations={}}={}) {
  const source=[product.name,product.place,product.group,product.typeLine,...(family?.themes||[])];
  const hay=normaliseSearch([...source,...source.map(s=>translations['design2:'+s]||translations[s]||'')].join(' '));
  const expanded=[hay,...SEARCH_SYNONYMS.filter(row=>row.some(term=>(' '+hay+' ').includes(' '+term+' '))).flat()].join(' ');
  return normaliseSearch(query).split(' ').filter(Boolean).every(word=>expanded.includes(word));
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
