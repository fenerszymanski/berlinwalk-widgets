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
// Choose all rows together: a family can occur only once across the whole page.
export function recommendationRows(data,product,products,related=[],{similarLimit=3,hangLimit=2,exploreLimit=1}={}) {
 const family=familyFor(data,product.id),excluded=excludedFamilies(data,family);
 const digital=p=>p.kind==='digital'||p.nativeProductType==='digital';
 const key=p=>familyFor(data,p.id)?.id||p.id;
 // A printed poster and its download are one design: a row never shows both halves of a pair.
 const twin=p=>p?.wixProductId&&p.alternativeProductId?[p.wixProductId,p.alternativeProductId].sort().join('|'):'';
 const used=new Set([...excluded,key(product),twin(product)].filter(Boolean)), rows={similar:[],'hang-together':[],explore:[]};
 const personalSimilar=kind=>kind==='similar'&&Array.isArray(family?.similarOnly);
 const eligible=(p,kind)=>p&&p.id!==product.id&&p.visible!==false&&p.inStock===true&&p.status==='available'&&!used.has(key(p))&&!(twin(p)&&used.has(twin(p)))&&
  (!personalSimilar(kind)||family.similarOnly.includes(key(p)))&&
  (personalSimilar(kind)&&p.action==='external'?family.similarOnly.includes(key(p)):kind==='explore'?p.action==='external'&&!p.externalSourceKey?.startsWith('newspaper-'):product.action==='external'?p.action==='external'&&p.categoryIds?.some(c=>product.categoryIds?.includes(c)):p.fulfilment?.cartEligible===true)&&
  (!product.alternativeProductId||p.wixProductId!==product.alternativeProductId)&&(!p.alternativeProductId||p.alternativeProductId!==product.wixProductId);
 const members=(id,kind)=>{const f=data.families.find(f=>f.id===id);return (personalSimilar(kind)?f?.members:kind==='explore'?f?.exploreMembers:f?.eligibleMembers)?.map(id=>products.find(p=>p.id===id)).filter(Boolean).sort((a,b)=>Number(digital(b)===digital(product))-Number(digital(a)===digital(product)))||[];};
 const editorial=kind=>(family?.[{similar:'similar','hang-together':'hangTogether',explore:'explore'}[kind]]||[]).flatMap(id=>members(id,kind));
 // Editorial choices are filled first; related() leads the fallback order.
 const sameCollection=p=>(product.group&&p.group===product.group)||p.nativeCategoryIds?.some(id=>product.nativeCategoryIds?.includes(id))||familyFor(data,p.id)?.themes.some(t=>family?.themes.includes(t));
 const fallback=[...related,...products.filter(sameCollection),...products.filter(p=>digital(p)===digital(product)),...products];
 // 8 Dec 2026 (Yusuf: "şu storedaki düzeni daha güzel yapmalıyız"): a poster from a series (Cubist Berlin, Berlin Plakat) fills both rows
 // from its own series before any other poster, so a new series never falls back to the first posters on the shelf. Same format first
 // (print beside print, download beside download), then the nearest neighbours in shelf order, the earlier one first on a tie.
 const shelf=product.series?products.filter(p=>p.series===product.series):[],at=Math.max(0,shelf.findIndex(p=>p.id===product.id));
 const series=shelf.map((p,i)=>({p,i})).sort((a,b)=>Number(digital(a.p)!==digital(product))-Number(digital(b.p)!==digital(product))||Math.abs(a.i-at)-Math.abs(b.i-at)||a.i-b.i).map(({p})=>p);
 const fill=(kind,candidates,limit)=>{for(const p of candidates){if(rows[kind].length===limit)break;if(eligible(p,kind)){rows[kind].push(p);used.add(key(p));if(twin(p))used.add(twin(p));}}};
 // Reserve each row's editorial choices before filling gaps in either row.
 fill('similar',editorial('similar'),similarLimit);fill('hang-together',editorial('hang-together'),hangLimit);
 fill('similar',series,similarLimit);fill('hang-together',series,hangLimit);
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
