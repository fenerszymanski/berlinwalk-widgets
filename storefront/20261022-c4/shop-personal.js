// The Personalised shop (26 Dec 2026, Yusuf: "Kur"): everything made from an address, a name, a year, a date or a route, as a shop of its own.
// Lives on /category/personalised-berlin-prints and loads on that page only (design2.js, d2shopPage). It opens with a question, not with a list.
// Product names, links and prices always come from the shared catalogue. Only the words around them live here, in both languages.
export const SLUG='personalised-berlin-prints';
export const BASE='/category/'+SLUG;
const SITE='https://www.walkofberlin.com';
const TEXT={
 en:{
  store:'Store',crumb:'Personalised',abroad:'Outside Germany it depends on the print. The product page shows where yours can go.',title:['Personalised','Berlin prints'],
  lead:'Give me an address, a name or a year. I make your print to order',
  ask:'Which street is yours?',askPlace:'Street and number',askGo:'See it in 1928',askHint:'Type a street and a number, for example Chamissoplatz 3.',
  sampleAlt:'Print of Chamissoplatz from above, 1928 on top and today below',sample:'Chamissoplatz',sampleNote:'1928 above, today below',
  ways:'Or start with',jump:[['name','A name'],['year','A birth year'],['date','A birthday'],['route','A route']],
  address:['One address,','four prints'],address3d:['One address,','five presents'],addressText:'Your home now, your first flat or the house your grandparents left. All you need is the street and the number.',
  cards:{ys:'Your street from the air, 1928 above and today below.',ys1979:'From the May 1979 flight over West Berlin, with today below it.',yshouse:'Your house in four pictures, from 1928 to today.',yszuhause:'Your address on a Berlin map, with your names and move-in month.',strasse3d:'The streets around you as a small model, your house in colour.'},
  fileNote:'Both aerial prints also come as a file to print yourself: type your address on the product page, then choose “Digital file”.',formats:'Framed or on canvas instead? Both aerial prints come that way too:',formatNames:{'ys-framed':'1928, framed','ys-canvas':'1928, canvas','ys1979-framed':'1979, framed','ys1979-canvas':'1979, canvas'},
  voucher:'You do not know the address?',voucherLink:'Give a voucher for the 1928 print and let them choose the street',
  name:['A name on','a street sign'],nameText:'Berlin street signs are white with black letters. Type a name and see yours. It is made for a wall at home, not an official sign.',
  nameAsk:'Whose name?',namePlace:'Clara Müller',nameGo:'Make this sign',nameAlt:'White Berlin street sign with a name and a plaque below it',nameNote:'Aluminium, 45\u00a0x\u00a030\u00a0cm',nameLetters:'The sign cannot print these characters:',
  year:['A tree as old','as you'],yearText:'Berlin keeps a register of its street trees. Search it by planting year, find one from the year you were born and add a few words.',
  yearGo:'Find your tree',yearAlt:'Framed print of a lime tree planted in 1988, with a dedication for Nora',yearNote:'Framed, 30\u00a0x\u00a040\u00a0cm',
  date:['One day in Berlin,','as a newspaper'],dateText:'Eight printed pages, written for one person. You see the whole paper as a proof before it prints.',
  papers:{'np-birthday':['A birthday','The day they were born, with the real news and weather.'],'np-big-day':['A wedding','What the city was doing while you said yes.'],'np-first-day':['An arrival','The day they moved to Berlin.'],'np-last-day':['A goodbye','Their Berlin years, with letters from friends.']},
  route:['The way','to your place'],routeText:'My Line draws the Berlin route between your two homes. It also works for Sundays at Grandma’s or the way to work.',
  routeGo:'Draw your line',routeAlt:'My Line print: the route between two homes, for Mia and Jonas',routeNote:'Wood frame or aluminium. I ship it within Germany only.',
  steps:['How','it works'],stepList:[['You type','An address, a name, a year or a date.'],['You see it','The preview on the page is free. A newspaper comes as a proof by email.'],['It is checked','Every print is checked before production. Then it is on its way to you.']],
  faq:['Good','to know'],questions:[
   ['Do I see my print before I pay?','Yes. You type your address, name or route on the product page and your print appears there. The preview is free. The newspapers work differently: you order first, I email you the whole paper as a proof, and nothing is printed until you approve it.'],
   ['Which Berlin addresses work?','The 1928 print covers almost all of Berlin, the 1979 print covers West Berlin and the streets along the Wall. The house print only works where the 1945 damage map reaches, mostly inside the S-Bahn ring. If a spot is missing, the page tells you as soon as you pick it.'],
   ['How long does it take?','Every piece is made after you order. The product page shows when it should arrive, with production time included.'],
   ['What does shipping cost?','Nothing within Germany. Each product page shows where else it ships.'],
   ['Can I return a personalised print?','It is made for you, so I cannot take it back for a change of mind. With a newspaper you get your money back if you do not like the proof and have not approved it yet. If a piece arrives faulty, I replace it free of charge.']
  ],
  more:'More from my store',moreLinks:[['berlin-posters','Posters'],['berlin-clothing','Clothing'],['berlin-souvenirs','Souvenirs'],['digital-downloads','Digital']],
  seoTitle:'Personalised Berlin Prints and Gifts | Walk of Berlin',seoText:"Your street from above in 1928, your house in four views or your name on a Berlin street sign. Designed in Berlin, made to order, with a free preview."
 },
 de:{
  store:'Shop',crumb:'Personalisiert',abroad:'Außerhalb Deutschlands kommt es auf das Produkt an. Auf der Produktseite steht, wohin es geliefert wird.',title:['Personalisierte','Berlin-Drucke'],
  lead:'Eine Adresse, ein Name oder ein Jahr: Daraus mache ich deinen Druck',
  ask:'Welche Straße ist deine?',askPlace:'Straße und Nummer',askGo:'1928 ansehen',askHint:'Gib eine Straße mit Hausnummer ein, zum Beispiel Chamissoplatz 3.',
  sampleAlt:'Druck vom Chamissoplatz aus der Luft, oben 1928, unten heute',sample:'Chamissoplatz',sampleNote:'oben 1928, unten heute',
  ways:'Oder starte mit',jump:[['name','Name'],['year','Geburtsjahr'],['date','Geburtstag'],['route','Strecke']],
  address:['Eine Adresse,','vier Drucke'],address3d:['Eine Adresse,','fünf Geschenke'],addressText:'Deine Wohnung von heute, die erste eigene oder das Haus der Großeltern. Du brauchst nur Straße und Hausnummer.',
  cards:{ys:'Deine Straße aus der Luft, oben 1928, unten heute.',ys1979:'Aus dem Flug über West-Berlin im Mai 1979, darunter heute.',yshouse:'Dein Haus auf vier Bildern, von 1928 bis heute.',yszuhause:'Deine Adresse auf einer Berlin-Karte, mit euren Namen und dem Einzugsmonat.',strasse3d:'Die Straßen um dich herum als kleines Modell, dein Haus in Farbe.'},
  fileNote:'Beide Luftbild-Drucke gibt es auch als Datei zum Selbstausdrucken: Adresse auf der Produktseite eingeben, dann „Digitale Datei“ wählen.',formats:'Lieber gerahmt oder auf Leinwand? Beide Luftbild-Drucke gibt es auch so:',formatNames:{'ys-framed':'1928, gerahmt','ys-canvas':'1928, Leinwand','ys1979-framed':'1979, gerahmt','ys1979-canvas':'1979, Leinwand'},
  voucher:'Du kennst die Adresse nicht?',voucherLink:'Verschenk einen Gutschein für den Druck von 1928, dann wählt die beschenkte Person ihre Straße',
  name:['Ein Name auf','dem Straßenschild'],nameText:'Berliner Straßenschilder sind weiß mit schwarzer Schrift. Tipp einen Namen ein und sieh dir deins an. Gedacht für die Wand zu Hause, kein amtliches Schild.',
  nameAsk:'Wessen Name?',namePlace:'Clara Müller',nameGo:'Schild gestalten',nameAlt:'Weißes Berliner Straßenschild mit einem Namen und einer Tafel darunter',nameNote:'Aluminium, 45\u00a0x\u00a030\u00a0cm',nameLetters:'Diese Zeichen kann ich auf dem Schild nicht drucken:',
  year:['Ein Baum, so alt','wie du'],yearText:'Berlin führt ein Kataster seiner Straßenbäume. Such nach dem Pflanzjahr, finde einen aus deinem Geburtsjahr und schreib ein paar Worte dazu.',
  yearGo:'Baum suchen',yearAlt:'Gerahmter Druck einer Linde, gepflanzt 1988, mit Widmung für Nora',yearNote:'Gerahmt, 30\u00a0x\u00a040\u00a0cm',
  date:['Ein Tag in Berlin','als Zeitung'],dateText:'Acht gedruckte Seiten, geschrieben für einen Menschen. Vor dem Druck siehst du die ganze Zeitung als Vorschau.',
  papers:{'np-birthday':['Zum Geburtstag','Der Tag der Geburt, mit echten Nachrichten und dem Wetter.'],'np-big-day':['Zur Hochzeit','Was in der Stadt los war, als ihr Ja gesagt habt.'],'np-first-day':['Zur Ankunft','Der Tag des Umzugs nach Berlin. Auf Englisch.'],'np-last-day':['Zum Abschied','Die Berliner Jahre, mit Briefen von Freunden. Auf Englisch.']},
  route:['Der Weg','zu dir'],routeText:'My Line zeichnet die Berliner Strecke zwischen euren beiden Wohnungen. Das geht auch für die Sonntage bei Oma oder deinen Arbeitsweg.',
  routeGo:'Strecke zeichnen',routeAlt:'My-Line-Druck: die Strecke zwischen zwei Wohnungen, für Leyla und Ben',routeNote:'Holzrahmen oder Aluminium. Versand nur innerhalb Deutschlands.',
  steps:['So','läuft es ab'],stepList:[['Du tippst','Eine Adresse, einen Namen, ein Jahr oder ein Datum.'],['Du siehst es vorher','Die Vorschau auf der Seite ist kostenlos. Die Zeitung bekommst du als Vorschau per E-Mail.'],['Prüfung','Jeder Druck wird vor der Produktion geprüft. Danach macht er sich auf den Weg zu dir.']],
  faq:['Gut','zu wissen'],questions:[
   ['Sehe ich meinen Druck vor dem Bezahlen?','Ja. Du gibst Adresse, Name oder Strecke auf der Produktseite ein und siehst deinen Druck dort. Die Vorschau ist kostenlos. Bei den Zeitungen ist es anders: Du bestellst zuerst, ich schicke dir die ganze Zeitung als Vorschau per E-Mail, und gedruckt wird erst nach deiner Freigabe.'],
   ['Welche Berliner Adressen gehen?','Den Druck von 1928 gibt es für fast ganz Berlin, den von 1979 für West-Berlin und die Straßen entlang der Mauer. Den Hausdruck gibt es nur dort, wo die Schadenskarte von 1945 reicht, also vor allem innerhalb des S-Bahn-Rings. Fehlt ein Ort, sagt es dir die Seite, sobald du ihn auswählst.'],
   ['Wie lange dauert es?','Jedes Stück entsteht erst nach deiner Bestellung. Auf der Produktseite steht, wann es voraussichtlich ankommt. Die Herstellung ist schon eingerechnet.'],
   ['Was kostet der Versand?','Innerhalb Deutschlands nichts. Wohin ein Stück sonst noch geschickt wird, steht auf seiner Produktseite.'],
   ['Kann ich einen personalisierten Druck zurückgeben?','Er wird nur für dich gemacht. Deshalb nehme ich ihn nicht zurück, wenn du es dir anders überlegst. Gefällt dir bei einer Zeitung die Vorschau nicht, bekommst du dein Geld zurück, solange du den Druck noch nicht freigegeben hast. Kommt ein Stück fehlerhaft an, ersetze ich es kostenlos.']
  ],
  more:'Mehr aus meinem Shop',moreLinks:[['berlin-posters','Poster'],['berlin-clothing','Kleidung'],['berlin-souvenirs','Souvenirs'],['digital-downloads','Digital']],
  seoTitle:'Personalisierte Berlin-Drucke und Geschenke | Walk of Berlin',seoText:"Deine Straße von oben im Jahr 1928, dein Haus in vier Bildern oder dein Name auf einem Straßenschild. In Berlin entworfen, mit kostenloser Vorschau."
 }
};
const ADDRESS=['ys','strasse3d','ys1979','yshouse','yszuhause'],FORMATS=['ys-framed','ys-canvas','ys1979-framed','ys1979-canvas'],PAPERS=['np-birthday','np-big-day','np-first-day','np-last-day'];
const VOUCHER={en:SITE+'/category/berlin-gifts#xg-email',de:SITE+'/de/category/berlin-geschenke#xg-email'};
// Pictures per product: [small, large, width, height]. All of them are the products' own pictures in lighter copies.
const pictures=l=>({
 ys:['lcp-20261101/ys-sample-'+(l==='de'?'de-':'')+'480.webp','lcp-20261101/ys-sample-'+(l==='de'?'de-':'')+'800.webp',800,1067],
 ys1979:['lcp-20261119/ys1979-sample-480.webp','lcp-20261119/ys1979-sample-800.webp',800,1067],
 yshouse:['shop-personal-20261226/house-'+l+'-480.webp','shop-personal-20261226/house-'+l+'-800.webp',800,1067],
 strasse3d:['shop-personal-20261226/strasse-3d-480.webp','shop-personal-20261226/strasse-3d-800.webp',800,1067],
 yszuhause:['lcp-20261119/ys-zuhause-sample-'+l+'-480.webp','lcp-20261119/ys-zuhause-sample-'+l+'-800.webp',800,1067],
 'np-birthday':['lcp-20261101/np-birthday-'+(l==='de'?'de-':'')+'480.webp','lcp-20261101/np-birthday-'+(l==='de'?'de-':'')+'800.webp',800,1132],
 'np-big-day':['lcp-20261101/np-big-day-'+(l==='de'?'de-':'')+'480.webp','lcp-20261101/np-big-day-'+(l==='de'?'de-':'')+'800.webp',800,1132],
 'np-first-day':['shop-personal-20261226/np-first-day-480.webp','shop-personal-20261226/np-first-day-800.webp',800,1132],
 'np-last-day':['shop-personal-20261226/np-last-day-480.webp','shop-personal-20261226/np-last-day-800.webp',800,1132]
});

// A typed name becomes a Berlin street name: "Clara Müller" reads Clara-Müller-Straße; a name that already ends in a street word stays as it is.
const STREET_WORD=/(straße|strasse|weg|platz|allee|ufer|gasse|damm|ring|chaussee|promenade|steig|brücke|park)$/i;
export function streetName(raw,limit=32){
 let s=String(raw??'').normalize('NFC').replace(/[^\p{L}\p{M}\p{N}.'’ -]/gu,'').replace(/[\s-]+/g,' ').trim();
 if(!s)return '';
 if(s===s.toLocaleLowerCase('de'))s=s.replace(/(^| )(\p{L})/gu,(m,gap,letter)=>gap+letter.toLocaleUpperCase('de'));
 s=s.replace(/ /g,'-');
 const full=STREET_WORD.test(s)?s:s+'-Straße';
 return full.length<=limit?full:s.slice(0,limit);
}
// What the page tells search engines and answer engines: the same questions, answers and products a visitor sees.
export function seo(de){const t=TEXT[de?'de':'en'];return {title:t.seoTitle,description:t.seoText,canonical:SITE+(de?'/de':'')+BASE,en:SITE+BASE,de:SITE+'/de'+BASE};}
export function structured(host,model,de){
 const t=TEXT[de?'de':'en'],about=seo(de),plain=url=>{try{const u=new URL(url);u.search='';u.hash='';return u.href;}catch{return url;}};
 const items=[...ADDRESS,'berlin-street-sign','berlin-tree-poster',...PAPERS,'my-line',...FORMATS].map(id=>model?.products?.find(p=>p.id===id)).filter(p=>p&&!p.unavailable).map(p=>host.d2product(p));
 return {'@context':'https://schema.org','@graph':[
  {'@type':'CollectionPage','@id':about.canonical+'#page',url:about.canonical,name:t.title.join(' '),description:about.description,inLanguage:de?'de':'en',mainEntity:{'@id':about.canonical+'#list'},breadcrumb:{'@id':about.canonical+'#path'}},
  {'@type':'BreadcrumbList','@id':about.canonical+'#path',itemListElement:[{'@type':'ListItem',position:1,name:t.store,item:SITE+(de?'/de':'')+'/category/all-products'},{'@type':'ListItem',position:2,name:t.crumb,item:about.canonical}]},
  {'@type':'ItemList','@id':about.canonical+'#list',numberOfItems:items.length,itemListElement:items.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.name,url:plain(p.productUrl)}))},
  {'@type':'FAQPage','@id':about.canonical+'#faq',inLanguage:de?'de':'en',mainEntity:t.questions.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}
 ]};
}

// What a visitor types is kept here and not on the element: Wix builds the page's element a second time about four seconds after it opened.
// Back from a product loads the page again, and Wix builds the page's element twice: what was typed or opened here comes back, for this visit only.
const KEPT='bw-sp-kept',kept=(()=>{try{const type=performance.getEntriesByType?.('navigation')[0]?.type;return history.state?.wobList||(type&&type!=='navigate')?JSON.parse(sessionStorage.getItem(KEPT)||'{}'):{};}catch{return {};}})();
const opened=new Set(kept.open||[]),keep=()=>{try{sessionStorage.setItem(KEPT,JSON.stringify({street:typed.street,name:typed.name,open:[...opened]}));}catch{}};
const typed={street:kept.street||'',name:kept.name||'',hint:false},caret={field:'',start:0,end:0};let builtAt=0,tapAt=0,moved=false;
const FIELDS=['[data-sp-q]','[data-sp-name]'],fieldOf=el=>FIELDS.find(f=>el?.matches?.(f))||'',keyOf=field=>field===FIELDS[0]?'street':'name';

const RULER=(()=>{let s='';for(let i=0;i<=240;i++)s+=`<path d="M${(8+i*7.8).toFixed(1)} 0v${i%10===0?13:i%5===0?9:5}"/>`;let n='';for(let i=0;i<24;i++)n+=`<text x="${(11+i*78).toFixed(1)}" y="21">${i+1}</text>`;
 return `<svg class="sp-ruler" width="1880" height="25" viewBox="0 0 1880 25" aria-hidden="true" focusable="false"><g stroke="#d9eadf" stroke-opacity=".8">${s}</g><g fill="#d9eadf" fill-opacity=".9">${n}</g></svg>`;})();
const STRING='<svg class="sp-string" width="120" height="90" viewBox="0 0 120 90" aria-hidden="true" focusable="false"><circle cx="99" cy="73" r="6.5" fill="#176048" stroke="#b08a4c" stroke-width="2"/><path d="M99 73C92 38 48 52 9 12M99 73C80 62 44 28 9 12" fill="none" stroke="#f3ead6" stroke-width="1.6" stroke-linecap="round"/><circle cx="9" cy="12" r="2.6" fill="#f3ead6" stroke="#8d7440"/></svg>';

export function page(host,model,skeleton,{esc,asset,link}){
 const de=!!host.campaignGerman?.(),l=de?'de':'en',t=TEXT[l],pics=pictures(l),find=id=>{const p=model?.products?.find(p=>p.id===id);return p&&!p.unavailable?p:null;};
 const ready=!host.d2Loading,price=p=>(ready||p.source==='external'?String(host.campaignPrice(p)||''):'<span class="sk-block sk-price"></span>').replace(/^(Ab|From) /,m=>m.toLowerCase());
 const go=p=>esc(link(host.d2product(p).productUrl)),ship=p=>host.d2shipLine?.(p)||'',name=p=>esc(host.d2product(p).name);
 const heading=([a,b],id)=>`<h2 class="sp-h2"${id?` id="sp-${id}-t"`:''}>${esc(a)} <em>${esc(b)}</em></h2>`;
 const tag=(p,note='')=>`<p class="sp-tag"><b>${price(p)}</b>${note?`<span>${esc(note)}</span>`:''}${ship(p)}</p>`;
 const img=(id,alt,sizes)=>{const [small,large,w,h]=pics[id];return `<img src="${esc(asset('assets/'+small))}" srcset="${esc(asset('assets/'+small))} 480w, ${esc(asset('assets/'+large))} 800w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async">`;};
 const ys=find('ys'),sign=find('berlin-street-sign'),tree=find('berlin-tree-poster'),line=find('my-line');
 const from=ys&&ready?String(host.campaignPrice(ys)||'').replace(/^(Ab|From) /,m=>m.toLowerCase()):'',lead=esc(t.lead)+(from&&!from.includes('<')?', '+esc(from)+'.':!ready?`<span class="sp-hold" aria-hidden="true">, ${de?'ab 00,00 €':'from €00.00'}.</span>`:'.');
 const streetHref=ys?go(ys):esc(host.storeHref('all'));
 const hero=`<section class="sp-hero" aria-labelledby="sp-title"><div class="sp-head"><nav class="sp-crumbs" aria-label="${de?'Navigationspfad':'Breadcrumb'}"><a href="${esc(host.storeHref('all'))}">${esc(t.store)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(t.crumb)}</span></nav><h1 class="sp-h1" id="sp-title">${esc(t.title[0])} <em>${esc(t.title[1])}</em></h1><p class="sp-lead">${lead}</p></div><div class="sp-mat" aria-hidden="true">${RULER}</div>`+
  `<form class="sp-paper sp-ask" data-sp-street action="${streetHref}" novalidate><label for="sp-street">${esc(t.ask)}</label><div class="sp-row"><input id="sp-street" data-sp-q type="text" maxlength="80" autocomplete="address-line1" autocorrect="off" autocapitalize="words" enterkeyhint="go" spellcheck="false" placeholder="${esc(t.askPlace)}" value="${esc(typed.street)}" aria-describedby="sp-street-hint"><button type="submit">${esc(t.askGo)}</button></div><p class="sp-hint" id="sp-street-hint" role="status"${typed.hint?'':' hidden'}>${esc(t.askHint)}</p></form>`+
  `<div class="sp-table">${ys?`<a class="sp-set" href="${streetHref}" data-sp-go="sample"><img class="sp-print" src="${esc(asset('assets/'+pics.ys[1]))}" width="800" height="1067" alt="${esc(t.sampleAlt)}" fetchpriority="high" decoding="async"><span class="sp-hang"><span class="sp-tag"><strong>${esc(t.sample)}</strong><span>${esc(t.sampleNote)}</span><b>${price(ys)}</b>${ship(ys)}</span></span>${STRING}</a>`:''}</div>`+
  `<nav class="sp-ways" aria-label="${esc(t.ways)}"><span class="sp-or" aria-hidden="true">${esc(t.ways)}</span>${t.jump.map(([id,label])=>`<a href="#sp-${id}" data-sp-jump="${id}">${esc(label)}</a>`).join('')}</nav></section>`;
 const addressCards=ADDRESS.map(find).filter(Boolean).map(p=>`<li><a class="sp-card" href="${go(p)}" data-sp-go="${esc(p.id)}"><span class="sp-sheet">${img(p.id,'','(max-width:740px) 44vw, 280px')}</span><strong>${name(p)}</strong><span class="sp-what">${esc(t.cards[p.id])}</span><b class="sp-price">${price(p)}</b>${ship(p)}</a></li>`).join('');
 const formats=FORMATS.map(find).filter(Boolean).map(p=>`<a href="${go(p)}" data-sp-go="${esc(p.id)}"><span>${esc(t.formatNames[p.id])}</span><b>${price(p)}</b></a>`).join('');
 const address=`<section class="sp-part" id="sp-address" aria-labelledby="sp-address-t"><div class="wrap">${heading(find('strasse3d')?t.address3d:t.address,'address')}<p class="sp-text">${esc(t.addressText)}</p><ul class="sp-four">${addressCards}</ul>${formats?`<div class="sp-formats"><p>${esc(t.formats)}</p><div>${formats}</div></div>`:''}<p class="sp-gift">${esc(t.fileNote)}</p><p class="sp-gift">${esc(t.voucher)} <a href="${VOUCHER[l]}" data-sp-go="voucher">${esc(t.voucherLink)}</a>.</p></div></section>`;
 const nameBox=sign?`<section class="sp-part sp-onmat" id="sp-name" aria-labelledby="sp-name-t"><div class="wrap sp-two sp-live"><div class="sp-sign"><img src="${esc(asset('assets/berlin-sign-20261127/close-emma.webp'))}" width="1200" height="1200" alt="${esc(t.nameAlt)}" loading="lazy" decoding="async"><canvas data-sp-sign width="1200" height="800" role="img" aria-label="${esc(t.nameAlt)}" hidden></canvas></div><div class="sp-side">${heading(t.name,'name')}<p class="sp-text">${esc(t.nameText)}</p><form class="sp-paper" data-sp-signform action="${go(sign)}" novalidate><label for="sp-person">${esc(t.nameAsk)}</label><div class="sp-row"><input id="sp-person" data-sp-name type="text" maxlength="24" autocomplete="off" autocorrect="off" autocapitalize="words" enterkeyhint="go" spellcheck="false" placeholder="${esc(t.namePlace)}" value="${esc(typed.name)}"><button type="submit">${esc(t.nameGo)}</button></div><p class="sp-hint" data-sp-letters role="status" hidden></p><p class="sp-facts"><b>${price(sign)}</b><span>${esc(t.nameNote)}</span>${ship(sign)}</p></form></div></div></section>`:'';
 const treeUrl=tree?(()=>{const u=new URL(link(host.d2product(tree).productUrl),SITE);u.hash=de?'jahr':'year';return esc(u.href);})():'';
 const yearBox=tree?`<section class="sp-part" id="sp-year" aria-labelledby="sp-year-t"><div class="wrap sp-two sp-flip"><a class="sp-photo" href="${treeUrl}" data-sp-go="tree-photo" tabindex="-1"><img src="${esc(asset('assets/shop-personal-20261226/tree-1988-'+l+'.webp'))}" width="960" height="1280" alt="${esc(t.yearAlt)}" loading="lazy" decoding="async">${tag(tree,t.yearNote)}</a><div class="sp-side">${heading(t.year,'year')}<p class="sp-text">${esc(t.yearText)}</p><a class="sp-go" href="${treeUrl}" data-sp-go="tree">${esc(t.yearGo)}</a></div></div></section>`:'';
 const papers=PAPERS.map(find).filter(Boolean).map(p=>`<li><a class="sp-card" href="${go(p)}" data-sp-go="${esc(p.id)}"><span class="sp-sheet sp-news">${img(p.id,'','(max-width:740px) 44vw, 280px')}</span><strong>${esc(t.papers[p.id][0])}</strong><span class="sp-what">${esc(t.papers[p.id][1])}</span><b class="sp-price">${price(p)}</b>${ship(p)}</a></li>`).join('');
 const dateBox=papers?`<section class="sp-part sp-kraft" id="sp-date" aria-labelledby="sp-date-t"><div class="wrap">${heading(t.date,'date')}<p class="sp-text">${esc(t.dateText)}</p><ul class="sp-four">${papers}</ul></div></section>`:'';
 const routeBox=line?`<section class="sp-part sp-desk" id="sp-route" aria-labelledby="sp-route-t"><div class="wrap sp-two"><a class="sp-photo" href="${go(line)}" data-sp-go="line-photo" tabindex="-1"><img src="${esc(asset('assets/shop-personal-20261226/line-'+l+'.webp'))}" width="640" height="800" alt="${esc(t.routeAlt)}" loading="lazy" decoding="async">${tag(line,t.routeNote)}</a><div class="sp-side">${heading(t.route,'route')}<p class="sp-text">${esc(t.routeText)}</p><a class="sp-go" href="${go(line)}" data-sp-go="line">${esc(t.routeGo)}</a></div></div></section>`:'';
 const steps=`<section class="sp-part sp-steps" aria-labelledby="sp-steps-t"><div class="wrap">${heading(t.steps,'steps')}<ol>${t.stepList.map(([a,b],i)=>`<li><i aria-hidden="true">${i+1}</i><div><strong>${esc(a)}</strong><p>${esc(b)}</p></div></li>`).join('')}</ol></div></section>`;
 const faq=`<section class="sp-part sp-faq" aria-labelledby="sp-faq-t"><div class="wrap">${heading(t.faq,'faq')}<div>${t.questions.map(([q,a],i)=>`<details data-sp-answer="${i}"${opened.has(i)?' open':''}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></div></section>`;
 const proof=(host.bwProofHtml?.('home',de)||'').replace(/href="([^"]+)"/g,(m,url)=>`href="${esc(link(url.replace(/&amp;/g,'&')))}"`);   // the shared strip writes English addresses, the store home translates them too
 const more=`<nav class="sp-more" aria-label="${esc(t.more)}"><div class="wrap"><p>${esc(t.more)}</p><div>${t.moreLinks.map(([id,label])=>`<a href="${SITE}${de?'/de':''}/category/${id}">${esc(label)}</a>`).join('')}</div></div></nav>`;
 if(typeof setTimeout==='function'&&host.shadowRoot)setTimeout(()=>paint(host),0);
 return `<style>${CSS}</style><div class="sp bw-raw" lang="${l}">${hero}${(host.bwShopTrustBar?.(de)||'').replace(/(<\/summary><p>)[\s\S]*?( <a )/,(m,a,b)=>a+esc(t.abroad)+b)}${address}${nameBox}${yearBox}${dateBox}${routeBox}${steps}${proof}${faq}${more}${host.credits?host.credits():''}</div>`;
}

// The sign is drawn by the sign page's own drawing (sign-preview.js), so the shop never shows a sign the product page would not print.
let drawing=null;
const loadDrawing=host=>drawing||(drawing=import(host.spAsset('sign-preview.js')).then(async m=>{try{await document.fonts.load('400 100px '+m.FONT,'ÄÖÜß');}catch{}return m;}).catch(()=>{drawing=null;return null;}));
// Letters the sign cannot print (Cyrillic, Chinese, some symbols): sign-encoding.js knows them. They are named under the field; without this the sign page would open without the name.
let letters=null;
const loadLetters=host=>letters||(letters=import(host.spAsset('sign-encoding.js')).catch(()=>{letters=null;return null;}));
async function checkLetters(host){
 const m=typed.name?await loadLetters(host):null,bad=m?m.badSignChars(streetName(typed.name)):[],t=TEXT[host.campaignGerman?.()?'de':'en'];
 for(const line of host.shadowRoot.querySelectorAll('[data-sp-letters]')){line.hidden=!bad.length;line.textContent=bad.length?t.nameLetters+' '+bad.join(' '):'';}
 return bad.length>0;
}
export function signFields(name,de,year=new Date().getFullYear()){
 return {name:name||streetName(TEXT.en.namePlace),ortsteil:'Prenzlauer Berg',left:{text:(de?'seit ':'since ')+year,arrow:'right'},right:{text:'10437 Berlin',arrow:'none'},
  caption:de?['Hier wohnen wir seit '+year,'Die erste eigene Wohnung','Hinterhaus, 4. Stock']:['Our home since '+year,'First flat of our own','Back building, 4th floor']};
}
export async function paint(host){
 refocus(host);if(typed.name&&letters)void checkLetters(host);
 const boxes=[...host.shadowRoot.querySelectorAll('canvas[data-sp-sign]')];if(!boxes.length||!host.spAsset)return;
 const m=await loadDrawing(host);if(!m)return;
 for(const canvas of boxes){
  if(!canvas.isConnected)continue;
  const ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);
  m.drawSign(ctx,signFields(streetName(typed.name),!!host.campaignGerman?.()),0,0,canvas.width);
  canvas.hidden=false;const photo=canvas.previousElementSibling;if(photo?.tagName==='IMG')photo.hidden=true;
 }
}
// The page is drawn again when the live prices and the cart arrive, and once more with Wix's second element. Whoever is typing keeps the text and the cursor.
const place=(field,value,start,end)=>{field.value=value;field.focus({preventScroll:true});try{field.setSelectionRange(start,end);}catch{}caret.start=start;caret.end=end;};   // focusing alone would report the cursor at the start
function refocus(host){
 const root=host.shadowRoot;if(!caret.field||root.activeElement)return;
 const next=[...root.querySelectorAll(caret.field)].find(n=>n.getClientRects().length);if(next)place(next,typed[keyOf(caret.field)],caret.start,caret.end);
}
export function keepTyping(host,old){
 const kind=fieldOf(old),next=kind&&[...host.shadowRoot.querySelectorAll(kind)].find(n=>n!==old);
 if(next)place(next,old.value,old.selectionStart,old.selectionEnd);
}
const hand=(key,value)=>{try{sessionStorage.setItem(key,JSON.stringify(value));}catch{}};
const keepStreet=()=>{const q=typed.street.trim();if(q.length>=3)hand('bwYsStreet',{q,at:Date.now()});return q.length>=3;};
const counter=host=>step=>{try{host.funnel?.count?.(step,BASE);}catch{}};
function jump(root,id,smooth){
 const part=root.querySelector('.surface:not([hidden]) #sp-'+id)||root.querySelector('#sp-'+id);if(!part)return;
 part.scrollIntoView({block:'start',behavior:!smooth||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
// Links: the site's own link guard stops their clicks before they reach the shop, so this listens on the document, as the gift guide does (design2.js, xgJump).
let watching=false;
function watchLinks(){
 if(watching)return;watching=true;watchKeyboard();
 document.addEventListener('click',event=>{
  const link=(event.composedPath?.()||[]).find(n=>n?.tagName==='A'&&(n.dataset.spJump||n.dataset.spGo)),host=link?.getRootNode?.()?.host;if(!host)return;
  const count=counter(host);
  if(link.dataset.spJump){event.preventDefault();event.stopPropagation();count('way-'+link.dataset.spJump);jump(host.shadowRoot,link.dataset.spJump,true);return;}
  count('tap-'+link.dataset.spGo);
  if(['sample','ys','ys1979','yshouse','ys-framed','ys-canvas','ys1979-framed','ys1979-canvas'].includes(link.dataset.spGo))keepStreet();   // the street typed above travels along to the pages that ask for one
 },true);
 // Between the two element builds no field has the cursor for a moment (Wix even moves it to its own "scroll to top" box). Letters typed then go where they were meant to.
 document.addEventListener('pointerdown',()=>{tapAt=Date.now();},true);
 for(const type of ['wheel','touchmove','keydown','click'])document.addEventListener(type,()=>{moved=true;},{capture:true,passive:true});
 document.addEventListener('keydown',event=>{
  if(event.key==='Tab')tapAt=Date.now();
  if(!caret.field||event.key.length!==1||event.metaKey||event.ctrlKey||event.altKey)return;
  const at=document.activeElement;if(at?.shadowRoot?.activeElement||at?.matches?.('input,textarea,select,[contenteditable]'))return;
  const key=keyOf(caret.field);typed[key]=typed[key].slice(0,caret.start)+event.key+typed[key].slice(caret.end);caret.start=caret.end=caret.start+1;keep();event.preventDefault();
  const host=document.querySelector('bw-storefront');if(host?.shadowRoot)refocus(host);
 },true);
}
// The keyboard takes half of a phone screen. While a name is typed, the sign and the field stay in view together.
function showSign(){
 const view=window.visualViewport,root=document.querySelector('bw-storefront')?.shadowRoot,field=root?.activeElement;
 if(!view||!field?.matches?.('[data-sp-name]')||!matchMedia('(pointer:coarse)').matches)return;
 const sign=field.closest('section').querySelector('.sp-sign').getBoundingClientRect(),bar=[...root.querySelectorAll('.shopbar')].find(n=>n.getClientRects().length)?.getBoundingClientRect().bottom||0;
 const by=Math.max(sign.top-Math.max(view.offsetTop,bar)-8,field.getBoundingClientRect().bottom-view.offsetTop-view.height+12);   // if both do not fit, the field wins
 if(Math.abs(by)>6)window.scrollBy(0,by);
}
// Once per opening of the keyboard, when its movement has ended. The first time, iOS shows a hint before the keyboard, so the tap alone is no sign that it is there.
function watchKeyboard(){
 const view=window.visualViewport;if(!view)return;
 let rest=view.height,done=false,timer=0;
 view.addEventListener('resize',()=>{
  rest=Math.max(rest,view.height);
  if(view.height>rest-120){done=false;clearTimeout(timer);return;}
  if(done)return;clearTimeout(timer);timer=setTimeout(()=>{done=true;showSign();},160);
 });
}
export function bind(host,{asset}){
 host.spAsset=asset;watchLinks();
 if(host.spBound||!host.shadowRoot)return;host.spBound=true;builtAt=Date.now();
 const root=host.shadowRoot,count=counter(host);
 const remember=event=>{const field=fieldOf(event.target);if(field){caret.field=field;caret.start=event.target.selectionStart;caret.end=event.target.selectionEnd;}};
 for(const type of ['focusin','input','keyup','pointerup'])root.addEventListener(type,remember);
 root.addEventListener('focusin',event=>{if(fieldOf(event.target)==='[data-sp-name]')setTimeout(showSign,500);});
 root.addEventListener('focusout',event=>{
  const el=event.target;if(!fieldOf(el))return;
  setTimeout(()=>{
   if(!el.isConnected||root.activeElement===el||fieldOf(root.activeElement))return;
   if(Date.now()-builtAt<2500&&Date.now()-tapAt>700)refocus(host);else caret.field='';   // taken away by the page itself, or left on purpose
  },0);
 });
 root.addEventListener('input',event=>{
  const field=fieldOf(event.target);
  if(field==='[data-sp-q]'){typed.street=event.target.value;if(typed.hint&&typed.street.trim().length>=3){typed.hint=false;root.querySelectorAll('.sp-hint').forEach(n=>{n.hidden=true;});}}
  if(field==='[data-sp-name]'){if(!typed.name)count('name-typed');typed.name=event.target.value;void paint(host);void checkLetters(host);}
  if(field)keep();
 });
 root.addEventListener('toggle',event=>{const i=event.target.dataset?.spAnswer;if(i===undefined||!event.target.isConnected)return;if(event.target.open)opened.add(+i);else opened.delete(+i);keep();},true);
 root.addEventListener('submit',event=>{
  const street=event.target.closest?.('[data-sp-street]'),person=event.target.closest?.('[data-sp-signform]');
  if(!street&&!person)return;
  event.preventDefault();event.stopPropagation();
  if(street){
   typed.street=street.querySelector('[data-sp-q]').value;
   if(!keepStreet()){typed.hint=true;street.querySelector('.sp-hint').hidden=false;street.querySelector('[data-sp-q]').focus();return;}
   count('street-go');location.assign(host.spLocal(street.action));return;
  }
  typed.name=person.querySelector('[data-sp-name]').value;
  const go=()=>{const name=streetName(typed.name);if(name)hand('bwSignName',{name,at:Date.now()});count('name-go');location.assign(host.spLocal(person.action));};
  if(typed.name)checkLetters(host).then(bad=>bad?person.querySelector('[data-sp-name]').focus():go());else go();
 },true);
 // A link such as #name opens the page at that part. Keeping the place through the second element build, and giving it back after Back, is the work of page-place.js:
 // once that has noted a place for this visit (wobList), or when the visitor came here with Back (German pages lose the note), the part is not jumped to.
 const wanted=(location.hash||'').replace(/^#(?:sp-)?/,'');
 if(/^(address|name|year|date|route)$/.test(wanted))setTimeout(()=>{if(!moved&&!history.state?.wobList&&(performance.getEntriesByType?.('navigation')[0]?.type||'navigate')==='navigate')jump(root,wanted,false);},400);
}

const GRID='repeating-linear-gradient(0deg,rgba(255,255,255,.2) 0 1px,transparent 1px 90px),repeating-linear-gradient(90deg,rgba(255,255,255,.2) 0 1px,transparent 1px 90px),repeating-linear-gradient(0deg,rgba(255,255,255,.08) 0 1px,transparent 1px 18px),repeating-linear-gradient(90deg,rgba(255,255,255,.08) 0 1px,transparent 1px 18px)';
const CSS=`
.sp{--pine:#072f1e;--leafy:#1B5E20;--gold:#ffe500;--sheet:#f9f6ec;--desk:#0c3f2e;--mat:#176048;--kraft:#ecd3a4;background:var(--sheet);color:var(--pine);font:400 17px/1.5 'Space Grotesk','Space Grotesk Fallback',sans-serif}
.sp a{color:inherit}.sp img{display:block;max-width:100%}.sp-hero p,.sp-part p,.sp-more p{margin:0}.surface:has(>.sp){padding-bottom:0}
.skeleton .sp a,.skeleton .sp button,.skeleton .sp input{pointer-events:auto;cursor:pointer}.skeleton .sp input{cursor:text}
.sp .sp-h1,.sp .sp-h2{margin:0;font-family:var(--head);font-weight:400;font-style:normal;letter-spacing:0;text-wrap:balance}
.sp .sp-h1 em,.sp .sp-h2 em{display:inline-block;font-style:normal;transform:skewX(-9deg);transform-origin:0 100%}
.sp .sp-h2{font-size:36px;line-height:1.06;color:var(--pine)}.sp .sp-h2 em{color:var(--leafy)}
.sp .sp-text{max-width:34em;margin-top:12px}
.sp .d2-ship{display:block;margin:0;font:500 13px/1.3 'Space Grotesk','Space Grotesk Fallback',sans-serif;color:inherit;letter-spacing:0;text-transform:none;white-space:normal}

.sp-hero{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto 1fr auto;min-height:calc(min(100lvh,900px) - 84px);background:var(--desk);color:var(--sheet);overflow:hidden}
@supports(-webkit-touch-callout:none){.sp-hero{min-height:calc(min(100lvh + 72px,900px) - 84px)}}
.sp-head{grid-area:1/1;padding:12px 16px 14px}
.sp-crumbs{display:flex;gap:7px;align-items:center;font-size:13px;line-height:18px;color:#dfe9dc}.sp-crumbs a{position:relative;text-decoration:underline;text-underline-offset:3px}.sp-crumbs a::after{content:'';position:absolute;inset:-13px -8px}
.sp .sp-h1{margin-top:2px;font-size:clamp(36px,11.03vw,48px);line-height:1.02;color:var(--sheet)}.sp .sp-h1 em{display:block;color:var(--gold)}
.sp .sp-lead{max-width:26em;margin-top:8px;font-size:16px;line-height:23px}
.sp-hold{visibility:hidden}
.sp-mat{grid-area:2/1/4/2;position:relative;overflow:hidden;background-color:var(--mat);background-image:${GRID};border-top:2px solid #d9eadf;box-shadow:0 -5px 12px rgba(0,0,0,.3)}
.sp-ruler{position:absolute;left:0;top:0;display:block;font:500 12px/1 'Space Grotesk',sans-serif}
.sp-paper{display:block;margin:0;padding:11px 14px 14px;background:var(--sheet);color:var(--pine);box-shadow:0 6px 14px rgba(0,0,0,.32)}
.sp-paper label{display:block;font-weight:700;font-size:19px;line-height:24px}
.sp-row{display:flex;gap:8px;margin-top:8px}
.sp-row input{flex:1 1 auto;min-width:0;height:48px;margin:0;padding:0 12px;border:2px solid var(--pine);border-radius:4px;background:#fff;color:var(--pine);font:400 16px/1.2 'Space Grotesk','Space Grotesk Fallback',sans-serif;-webkit-appearance:none;appearance:none}
.sp-row input::placeholder{color:#5a6455;opacity:1}
.sp-row button,.sp .sp-go{flex:none;display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 16px;border:0;border-radius:4px;background:var(--gold);color:var(--pine);font:700 16px/1.1 'Space Grotesk','Space Grotesk Fallback',sans-serif;text-decoration:none;white-space:nowrap;cursor:pointer}
.sp .sp-go{margin-top:20px;min-height:52px;padding:0 26px;font-size:17px;background:var(--pine);color:var(--sheet)}
.sp-row button:hover,.sp-desk .sp-go:hover{background:#fff27a}.sp .sp-go:hover{background:var(--leafy)}
.sp a,.sp button,.sp summary{scroll-margin-top:112px}
.sp-row input:focus-visible,.sp-row button:focus-visible,.sp a:focus-visible,.sp summary:focus-visible{outline:3px solid var(--leafy);outline-offset:2px}.sp-hero a:focus-visible,.sp-desk a:focus-visible,.sp-more a:focus-visible{outline-color:#fff}
.sp .sp-hint{margin-top:8px;font-size:14px;line-height:1.35}
.sp-ask{grid-area:2/1;z-index:1;margin:28px 12px 0}
.sp-table{--u:calc(min(100vw,440px)/390);grid-area:3/1;z-index:1;display:grid;justify-items:center;align-items:start;box-sizing:border-box;height:calc(306*var(--u));padding-top:calc(14*var(--u))}
.sp .sp-set{position:relative;display:block;width:calc(366*var(--u));height:calc(284*var(--u));text-decoration:none;color:var(--pine)}
.sp .sp-print{position:absolute;left:calc(3*var(--u));top:calc(4*var(--u));width:calc(204*var(--u));height:calc(272*var(--u));object-fit:cover;transform:rotate(-3deg);box-shadow:0 10px 20px rgba(0,0,0,.42)}
.sp-hang{position:absolute;left:calc(222*var(--u));top:calc(52*var(--u));width:calc(144*var(--u));filter:drop-shadow(0 5px 6px rgba(0,0,0,.35));transform:rotate(3deg)}
.sp .sp-tag{display:block;box-sizing:border-box;margin:0;padding:34px 11px 15px;background:var(--kraft);color:var(--pine);clip-path:polygon(24% 0,76% 0,100% 17%,100% 100%,0 100%,0 17%);font-size:14px;line-height:1.28}
.sp-tag strong{display:block;font-size:17px;line-height:1.24}.sp-tag>span{display:block}.sp-tag b{display:block;margin-top:6px;font-size:20px;line-height:1.2;white-space:nowrap}.sp .sp-tag .d2-ship{font-size:12.5px;line-height:1.28}
.sp .sp-hang .sp-tag{padding:calc(34*var(--u)) calc(10*var(--u)) calc(15*var(--u));font-size:max(12px,calc(14*var(--u)))}.sp-hang strong{font-size:calc(17*var(--u))}.sp-hang b{font-size:calc(20*var(--u))}.sp .sp-hang .d2-ship{font-size:max(11.5px,calc(12.5*var(--u)))}
.sp-string{position:absolute;left:calc(189*var(--u));top:calc(-2*var(--u));width:calc(120*var(--u));height:calc(90*var(--u));overflow:visible}
.sp-ways{grid-area:4/1;position:relative;display:flex;justify-content:space-between;align-items:center;min-height:62px;padding:0 16px}
.sp-or{display:none}.sp-ways a{display:flex;align-items:center;min-height:48px;font-weight:700;font-size:clamp(14px,4.1vw,17px);line-height:1;text-decoration:underline;text-decoration-color:var(--gold);text-decoration-thickness:2px;text-underline-offset:6px;white-space:nowrap}

.sp-part{padding:46px 0 50px;scroll-margin-top:105px}
.sp-four{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:30px 16px;margin:24px 0 0;padding:0;list-style:none}
.sp-four li{display:flex;min-width:0}
.sp .sp-card{display:flex;flex-direction:column;width:100%;min-width:0;text-decoration:none}
.sp-sheet{display:block;margin-bottom:14px;background:#fff;box-shadow:0 1px 2px rgba(40,34,20,.3),0 14px 18px -9px rgba(40,34,20,.42)}
.sp-sheet img{width:100%;height:auto;aspect-ratio:3/4;object-fit:cover}.sp-news img{aspect-ratio:800/1132}
.sp-card strong{font-size:17px;line-height:1.22;text-wrap:balance}.sp-what{margin:5px 0 10px;font-size:15px;line-height:1.38}
.sp-price{margin-top:auto;font-size:18px;line-height:1.3;font-weight:700}.sp-card:hover strong{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px}
.sp-formats{margin-top:34px;padding-top:18px;border-top:2px dashed rgba(7,47,30,.35);font-size:16px}
.sp-formats>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 16px;margin-top:14px}
.sp-formats a{display:flex;flex-direction:column;justify-content:center;min-height:62px;padding:8px 12px;border:2px solid var(--pine);border-radius:4px;line-height:1.3;text-decoration:none}.sp-formats a span{font-weight:700}.sp-formats a b{font-weight:400;font-size:15px}.sp-formats a:hover{background:#fff}
.sp .sp-gift{margin-top:14px;font-size:16px}.sp-gift a{font-weight:700;text-underline-offset:4px;text-decoration-thickness:2px}

.sp-onmat{background-color:var(--mat);background-image:${GRID};color:var(--sheet)}
.sp-hero,.sp-desk,.sp-more{box-shadow:1px 0 0 var(--desk)}.sp-onmat{box-shadow:1px 0 0 var(--mat)}
.sp-onmat .sp-h2,.sp-desk .sp-h2{color:var(--sheet)}.sp-onmat .sp-h2 em,.sp-desk .sp-h2 em{color:var(--gold)}
.sp-onmat .sp-text{padding:2px 0;text-shadow:0 0 3px var(--mat),0 0 6px var(--mat)}
.sp-sign{position:relative;margin:4px 0 30px;transform:rotate(-1.4deg)}
.sp-sign canvas,.sp-sign img{display:block;width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;background:#fdfdfb;box-shadow:2px 3px 0 #b9bab2,0 14px 24px rgba(0,0,0,.42)}.sp-sign [hidden]{display:none}
.sp-onmat .sp-paper{margin-top:20px}
.sp .sp-facts{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:0 12px;align-items:baseline;margin-top:12px;font-size:14px;line-height:1.35}
.sp-facts b{font-size:20px;line-height:1.2}.sp .sp-facts .d2-ship{grid-column:2;font-size:13px}

.sp .sp-photo{position:relative;display:block;margin:-46px -16px 52px;text-decoration:none}
.sp-photo img{width:100%;height:auto;aspect-ratio:4/5;object-fit:cover}
.sp .sp-photo .sp-tag{position:absolute;right:16px;bottom:-36px;width:164px;padding:14px 12px 13px 28px;clip-path:polygon(0 50%,12% 0,100% 0,100% 100%,12% 100%);transform:rotate(-2.5deg)}
.sp .sp-photo .sp-tag b{margin:0;font-size:19px}.sp-photo .sp-tag::before{content:'';position:absolute;left:12px;top:50%;width:8px;height:8px;margin-top:-4px;border-radius:50%;background:var(--sheet);box-shadow:0 0 0 2px #b08a4c}
.sp-kraft{background:#f1e1bf}
.sp-desk{background:var(--desk);color:var(--sheet)}.sp-desk .sp-photo .sp-tag::before{background:var(--desk)}
.sp .sp-desk .sp-go{background:var(--gold);color:var(--pine)}

.sp-steps ol{margin:22px 0 0;padding:0;list-style:none;border-bottom:2px dashed rgba(7,47,30,.35)}
.sp-steps li{display:grid;grid-template-columns:44px minmax(0,1fr);gap:0 12px;padding:18px 0;border-top:2px dashed rgba(7,47,30,.35)}
.sp-steps i{font:400 44px/.9 var(--head);color:var(--leafy)}.sp-steps strong{font-size:19px;line-height:1.25}.sp-steps p{margin-top:3px}
.sp .bw-proof-home{display:grid;max-width:1280px;margin:0 auto;padding:0 16px}
.sp .bw-proof-cell{display:block;padding:18px 0 20px;border-bottom:2px dashed rgba(7,47,30,.35);text-decoration:none}
.sp .bw-proof-cell b{display:flex;align-items:center;gap:8px;font:400 28px/1.1 var(--head)}.sp .bw-proof-star{color:#c98a00;font-size:24px;line-height:1}
.sp .bw-proof-cell>span{display:block;margin-top:4px;font-size:16px;line-height:1.4}.sp .bw-proof-cell i{display:inline-block;margin-top:6px;font-style:normal;font-weight:700;font-size:16px;text-decoration:underline;text-decoration-color:var(--leafy);text-decoration-thickness:2px;text-underline-offset:5px}
.sp-faq{padding-top:40px}.sp-faq .wrap>div{margin-top:16px;border-bottom:1px solid rgba(7,47,30,.3)}
.sp-faq details{border-top:1px solid rgba(7,47,30,.3)}
.sp-faq summary{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:58px;padding:10px 0;font:700 17px/1.3 'Space Grotesk','Space Grotesk Fallback',sans-serif;color:var(--pine);cursor:pointer;list-style:none}.sp-faq summary::-webkit-details-marker{display:none}
.sp-faq summary::after{content:''!important;position:static;flex:none;width:10px;height:10px;margin:-4px 4px 0 0;border:solid var(--leafy);border-width:0 2.5px 2.5px 0;transform:rotate(45deg)}.sp-faq details[open] summary::after{margin-top:6px;transform:rotate(225deg)}
.sp-faq details p{max-width:42em;padding:0 28px 20px 0;font-size:16.5px}
.sp-more{background:var(--desk);color:var(--sheet);padding:34px 0 40px}.sp-more p{font-size:16px}.sp-more .wrap>div{display:grid;grid-template-columns:repeat(2,max-content);gap:2px clamp(20px,8vw,34px);margin-top:6px}
.sp-more a{display:flex;align-items:center;min-height:48px;font:400 clamp(24px,7.6vw,30px)/1 var(--head);color:var(--gold);text-decoration:none}.sp-more a:hover{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}

@media(max-width:740px) and (max-height:700px){.sp .sp-head{padding-top:8px;padding-bottom:8px}.sp .sp-ask{margin-top:12px}.sp .sp-table{padding-top:6px}}
@media(max-width:740px){.sp-live{display:grid;grid-template-columns:minmax(0,1fr)}.sp-live .sp-side{display:contents}.sp-live .sp-sign{order:1;margin:22px 0 0}.sp-live .sp-paper{order:2;margin-top:18px}.surface:has([data-sp-name]:focus) .shopbar{position:static}}
@media(max-width:359px){.sp .sp-photo{margin-bottom:68px}.sp .sp-photo .sp-tag{bottom:-54px}.sp-row button{padding:0 12px;font-size:15px}.sp .sp-h2{font-size:32px}}
@media(min-width:741px){
.sp{font-size:18px}.sp-hero{min-height:0}.sp .sp-h2{font-size:clamp(44px,4.6vw,60px)}.sp .sp-text{margin-top:18px}
.sp-hero{grid-template-columns:minmax(0,1.02fr) minmax(0,1fr);grid-template-rows:auto auto 1fr auto}
.sp-head{grid-area:1/1;padding:26px 32px 0 max(32px,calc((100vw - 1280px)/2 + 32px))}
.sp .sp-h1{margin-top:clamp(18px,3.4vw,52px);font-size:clamp(46px,5.9vw,84px)}.sp .sp-lead{margin-top:16px;font-size:19px;line-height:1.5}
.sp-mat{grid-area:1/2/4/3;border-top:0;border-left:2px solid #d9eadf;box-shadow:-5px 0 14px rgba(0,0,0,.3)}
.sp-ask{grid-area:2/1;margin:26px 40px 40px max(32px,calc((100vw - 1280px)/2 + 32px));max-width:560px;padding:18px 22px 22px}.sp-ask label{font-size:22px;line-height:28px}.sp-row button,.sp-row input{height:54px;font-size:17px}.sp-row button{padding:0 22px}
.sp-table{--u:min(1.42px,calc(46vw/390));grid-area:1/2/4/3;align-items:center;height:auto;min-height:calc(352*var(--u));padding:0}
.sp-ways{grid-area:4/1/5/3;justify-content:flex-start;gap:44px;min-height:76px;padding:0 max(32px,calc((100vw - 1280px)/2 + 32px));border-top:1px solid rgba(217,234,223,.35)}.sp-ways a{font-size:18px}.sp-or{display:block;font-size:17px;color:#dfe9dc}
.sp-part{padding:84px 0 88px;scroll-margin-top:62px}
.sp-four{grid-template-columns:repeat(4,minmax(0,1fr));gap:28px;margin-top:38px}.sp-card strong{font-size:19px}.sp-what{font-size:16px}
.sp-formats{margin-top:46px;padding-top:24px}.sp-formats>div{grid-template-columns:repeat(4,minmax(0,1fr));gap:28px;margin-top:16px}
.sp-two{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);gap:clamp(36px,6vw,92px);align-items:center}.sp-flip>:first-child{order:2}
.sp-sign{margin:0}.sp .sp-photo{width:100%;max-width:456px;margin:0;justify-self:center}.sp-side .sp-text{font-size:20px}.sp .sp-photo .sp-tag{right:28px;bottom:-34px;width:196px;font-size:15px}.sp .sp-photo .sp-tag b{font-size:23px;line-height:28px}
.sp-steps ol{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 40px}.sp-steps li{padding:24px 0}.sp-steps i{font-size:54px}
.sp .bw-proof-home{grid-template-columns:repeat(2,minmax(0,1fr));gap:0 60px;padding:0 32px}.sp .bw-proof-cell{border-top:2px dashed rgba(7,47,30,.35);padding:24px 0 26px}.sp .bw-proof-cell b{font-size:34px}
.sp-faq .wrap{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr);gap:0 60px}.sp-faq .wrap>div{margin-top:0}
.sp-more a{font-size:40px;min-height:56px}.sp-more .wrap>div{display:flex;flex-wrap:wrap;gap:4px 44px}
}
@media(min-width:741px) and (max-width:1000px){.sp-ask{margin-right:24px}.sp-four,.sp-formats>div{gap:20px}.sp-side .sp-text{font-size:18px}}
@media(prefers-reduced-motion:no-preference){.sp-sheet{transition:transform .18s ease}.sp-card:hover .sp-sheet{transform:translateY(-3px)}}
`;
