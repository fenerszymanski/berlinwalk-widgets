// The front page of the store (27 Dec 2026, Yusuf: "Store anasayfayı da bu iç lplere benzetsek"): one Berlin house with the five shops behind its windows, and below it one
// room per shop in that shop's own look. Lives on /category/all-products and loads there only (design2.js, homeAt). Without this file the front page of 19 December opens.
// The frame under the same address the first try used; a second try (startup-retry) asks for it anew, so a lost frame does not stay lost.
const again=new URL(import.meta.url).searchParams.get('startup-retry'),{shop,SHOPS,shopUrl,SITE,CHEVRON}=await import('./shop-kit.js?v=home-20261227-v1'+(again?'&startup-retry='+again:''));

const DIR='shop-home-20261227/';
const TEXT={
 en:{
  title:['Everyone has their own Berlin.','Discover yours.'],lead:'Posters, clothing and gifts for your Berlin.',house:'The five shops and the gift guide',themes:'Which Berlin is yours?',gifts:'Gift guide',fresh:'New',
  rooms:{
   posters:{head:['Berlin','posters'],text:'Streets, stations and landmarks for your wall, printed to order.',go:'Into the poster shop'},
   personal:{head:['Personalised','Berlin prints'],text:'Give me an address, a name or a year. I make your print to order.',go:'Make your own print'},
   clothing:{head:['Berlin T-shirts','and hoodies'],text:'Places and phrases every Berliner knows. Unisex, up to\u00a03XL.',go:'Into the clothing shop'},
   souvenirs:{head:['Berlin','souvenirs'],text:'Mugs and tote bags with my own Berlin designs.',go:'Into the souvenir shop'},
   virtual:{head:['Explore Berlin','in 3D'],text:'Turn the model of Anhalter Bahnhof or explore the old town from home. Follow along in English with captions.',go:'All virtual tours'},
   audio:{head:['Audio','Walks'],text:'Choose a route, download the English audio and take the map with you.',bundle:'The trio covers the Wall, Hidden Berlin and the old town.',go:'All audio walks'},
   digital:{head:['Digital Guides','& Printables'],text:'Plan your first day in Berlin, take a photo walk or choose a Berlin poster to print at home.',go:'Into the digital shop'}
  },
  asks:{ys:'an address',strasse3d:'an address',ys1979:'an address',yszuhause:'an address','my-line':'two stations','berlin-tree-poster':'a birth year',yshouse:'an address','berlin-street-sign':'a name','np-birthday':'a name and a birthday'},needs:'You give me',kinds:{'np-birthday':'Birthday newspaper'},
  offer:['15% off one T-shirt','First order with a verified account'],
  stops:{head:['Which stop','feels like home?'],text:'The tiles of your station on a mug, an art print or a poster file.'},
  me:{head:['That’s','my street!'],text:['I’m Yusuf. I bring old photographs on my walks through Berlin. Sometimes we stop at a corner, look up and try to match the windows in the picture to the ones above us.','I wanted you to have that moment at home. So I started making prints from aerial photographs of Berlin taken in 1928.'],last:'A thousand rooftops, and your eyes go straight to one.',go:'See your street in 1928'},
  guide:'Not sure? Open the gift guide'
 },
 de:{
  title:['Jeder hat sein eigenes Berlin.','Entdecke deins.'],lead:'Poster, Kleidung und Geschenke für dein Berlin.',house:'Die fünf Läden und der Geschenkefinder',themes:'Welches Berlin ist deins?',gifts:'Geschenke',fresh:'Neu',
  rooms:{
   posters:{head:['Berlin-','Poster'],text:'Straßen, Bahnhöfe und Wahrzeichen für deine Wand, auf Bestellung gedruckt.',go:'Zum Posterladen'},
   personal:{head:['Personalisierte','Berlin-Drucke'],text:'Eine Adresse, ein Name oder ein Jahr: Daraus mache ich deinen Druck.',go:'Eigenen Druck gestalten'},
   clothing:{head:['Berliner T-Shirts','und Hoodies'],text:'Orte und Sprüche, die man in Berlin kennt. Unisex, bis\u00a03XL.',go:'Zur Kleidung'},
   souvenirs:{head:['Souvenirs','aus Berlin'],text:'Tassen und Stoffbeutel mit meinen eigenen Berlin-Motiven.',go:'Zum Souvenirladen'},
   virtual:{head:['Berlin in 3D','entdecken'],text:'Dreh das Modell des Anhalter Bahnhofs oder erkunde von zu Hause aus die Altstadt. Ton und Untertitel sind auf Englisch.',go:'Alle virtuellen Touren'},
   audio:{head:['Berliner','Audiotouren'],text:'Wähle eine Route und lade die englische Audiotour mit Karte herunter.',bundle:'Im Trio erkundest du die Mauer, das verborgene Berlin und die Altstadt.',go:'Alle Audiotouren'},
   digital:{head:['Digitale Guides','& Druckdateien'],text:'Plane deinen ersten Tag in Berlin, geh auf Fototour oder druck dir ein Berlin-Poster aus. Touren und Guides sind auf Englisch.',go:'Zu Touren und Downloads'}
  },
  asks:{ys:'eine Adresse',strasse3d:'eine Adresse',ys1979:'eine Adresse',yszuhause:'eine Adresse','my-line':'zwei Stationen','berlin-tree-poster':'ein Geburtsjahr',yshouse:'eine Adresse','berlin-street-sign':'einen Namen','np-birthday':'Namen und Geburtstag'},needs:'Du gibst mir',kinds:{'np-birthday':'Geburtstagszeitung'},
  offer:['15 % Rabatt auf ein T-Shirt','Erstbestellung mit bestätigtem Konto'],
  stops:{head:['Wo steigst du','zu Hause aus?'],text:'Die Fliesen deiner Station auf einer Tasse, einem Kunstdruck oder als Posterdatei.'},
  me:{head:['Das ist doch','meine Straße!'],text:['Ich bin Yusuf. Auf meine Berlin-Touren nehme ich alte Fotos mit. Manchmal bleiben wir an einer Ecke stehen, schauen hoch und suchen die Fenster vom Foto an der Fassade vor uns.','Diesen Moment wollte ich zu dir nach Hause bringen. So entstanden meine Drucke aus Berliner Luftbildern von 1928.'],last:'Tausend Dächer. Und dein Blick fällt auf genau eins.',go:'Deine Straße um 1928 ansehen'},
  guide:'Noch unsicher? Zum Geschenkefinder'
 }
};
const STOPS=['Alexanderplatz','Kleistpark','Wittenbergplatz'];   // the station pages of design2.js (bhStops), each with a tile picture here; tests/shop-home.test.mjs keeps the two in step
const GIFTS={en:SITE+'/category/berlin-gifts',de:SITE+'/de/category/berlin-geschenke'};
// The personalised prints on the table: product id and its picture [file, width, height]. * is the language, # the German copy. A new one that is not named here follows with its catalogue picture.
const TABLE={ys:['lcp-20261101/ys-sample-#480.webp',480,640],strasse3d:['shop-personal-20261226/strasse-3d-480.webp',480,640],yszuhause:['lcp-20261119/ys-zuhause-sample-*-480.webp',480,640],'my-line':['shop-personal-20261226/line-*.webp',640,800],'berlin-tree-poster':['city-1217/tree.webp',560,747],yshouse:['shop-personal-20261226/house-*-480.webp',480,640],'berlin-street-sign':['city-1217/sign.webp',520,520],'np-birthday':['lcp-20261101/np-birthday-#480.webp',480,679],ys1979:['lcp-20261119/ys1979-sample-480.webp',480,640]};
// Mugs and bags with a cut-out picture of their own (made for the Souvenirs shop); every other one stands there with its catalogue picture.
const SO='shop-souvenirs-20261226/',FRONT=new Set(['mug-kotti','mug-berlin-city-sbahn','mug-berlin-city-ubahn']);
const MUG_CUT=new Set(['mug-kotti','mug-mauerpark','mug-wannsee','mug-gaerten-der-welt','mug-brandenburg-gate','mug-tiergarten','mug-berlin-city-ubahn','mug-berlin-city-sbahn','mug-berlin-bei-nacht','mug-berliner-wochenmarkt','mug-landwehrkanal','mug-berlin-1928-heute','mug-berliner-tueren','mug-zurueckbleiben-alexanderplatz','mug-zurueckbleiben-wittenbergplatz','mug-zurueckbleiben-kleistpark','mug-tempelhofer-feld-gegenwind']);
// Ten mugs whose shop pictures stand on white: cut out for this page, one side each.
const MUG_SIDE=new Set(['mug-berlin-zu-verschenken-cat','mug-berlin-spaeti-fox','mug-berlin-balcony-neighbours','mug-berlin-fotoautomat-raccoon','mug-berlin-m10-pigeon','mug-berlin-canal-swans','mug-berlin-schrippe-sparrow','mug-berlin-teufelssee-picnic','mug-berlin-cherry-blossom-birds','mug-berlin-juten-morjen-bear']);
const BAG_CUT=new Set(['tote-berlin-in-pink','tote-tempelhofer-feld','tote-ein-bund-berlin','tote-zurueckbleiben-drei-punkte','tote-spaeti-nur-kurz','tote-berlin-368-m','tote-museumsinsel','tote-berlin-0417','tote-ringbahn-in-or-out-red','tote-zwischen-den-steinen','tote-fundstuecke-vom-boxi','tote-feierabend-am-kanal','tote-rundlauf-im-park','tote-zurueckbleiben-bitte','tote-brandenburger-tor']);
const WALKS={'au-wall':'art-wall.webp','au-hidden':'art-hidden.webp','au-medieval':'art-medieval.webp','au-third-reich':'art-third.webp'};

// What stands in a room: the two newest pieces, then what visitors looked at most in the last 30 days. Both lists come from the store, so a room renews itself.
const mix=(k,list,n)=>{const fresh=list.slice(0,2),rest=k.popular(list).filter(p=>!fresh.includes(p));return [...fresh,...rest].slice(0,n);};
const shorter=name=>String(name||'').replace(/(,\s*|\s+)(Art Print|Kunstdruck)$/i,'').replace(/\s*(?:[-,]|\()\s*325\s?ml.*$/i,'').replace(/(?:,?\s+Berliner|\s+Berlin)?\s+(?:Ceramic Mug|Keramiktasse)$/,'').replace(/\s*·?\s*Premium[ -](?:Tote Bag|Stoffbeutel|Stofftasche)$/,'').replace(/\s*·?\s*(?:Classic|Premium)?[ -]?Unisex[ -](?:T.Shirt|Hoodie)$/i,'').replace(/\.$/,'').trim().replace(/ · (.{1,16})$/,(all,end)=>' · '+end.replaceAll(' ','\u00a0'));   // a short second half stays on one line
const label=(k,p)=>`<span class="ho-tag"><strong>${k.esc(shorter(k.view(p).name))}</strong><b>${k.price(p)}</b>${k.ship(p)}</span>`;
const fresh=(k,p,shelf)=>shelf.slice(0,2).includes(p)?`<i class="ho-new">${k.esc(k.t.fresh)}</i>`:'';
const sized=(html,w,h)=>/\swidth=/.test(html)?html:html.replace('<img ',`<img width="${w}" height="${h}" `);

/* ---------- the house: upstairs three windows, on the ground floor two shops and the front door ---------- */
const CANS='<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><defs><linearGradient id="ho-pad" x2="1"><stop stop-color="#fff38a"/><stop offset=".55" stop-color="#ffe500"/><stop offset="1" stop-color="#d9b400"/></linearGradient></defs><path d="M8.500 60V47C8.500 20 27 5 50 5s41.500 15 41.500 42v13" fill="none" stroke="#1a2a55" stroke-width="5" stroke-linecap="round"/><path d="M8 52V47C8 20 27 4.200 50 4.200S92 20 92 47v5" fill="none" stroke="#6f80b3" stroke-width="1"/><rect x="1.500" y="48" width="15" height="33" rx="7" fill="url(#ho-pad)" stroke="#1a2a55" stroke-width="2.500"/><rect x="83.500" y="48" width="15" height="33" rx="7" fill="url(#ho-pad)" stroke="#1a2a55" stroke-width="2.500"/><circle cx="50" cy="57" r="13" fill="#fff" fill-opacity=".94"/><path d="M46 50.500v13l10.500-6.500z" fill="#1a2a55"/></svg>';
const GIFT='<svg class="ho-gift" viewBox="0 0 44 42" aria-hidden="true" focusable="false"><defs><linearGradient id="ho-box" x2="1"><stop stop-color="#e9533b"/><stop offset="1" stop-color="#b82a15"/></linearGradient></defs><ellipse cx="22" cy="39.500" rx="21" ry="2.500" opacity=".35"/><rect x="4" y="15" width="36" height="24.500" rx="1.500" fill="url(#ho-box)"/><rect x="1.500" y="10" width="41" height="8" rx="1.500" fill="#f2684f"/><path d="M1.500 16h41v2h-41z" fill="#a32410" opacity=".5"/><rect x="18.500" y="10" width="7" height="29.500" fill="#ffd93b"/><path d="M22 10C15-1 5 1 8 6c2 4 9 4 14 4s12 0 14-4C39 1 29-1 22 10z" fill="#ffe15c" stroke="#b99a00"/></svg>';
const HOOK='<svg class="ho-hook" viewBox="0 0 40 24" aria-hidden="true" focusable="false"><path d="M20 15V9c5-1 5-7 0-7-3 0-4.500 2-4.500 4M20 15L2 23M20 15l18 8" fill="none" stroke="#4a3216" stroke-width="2.400" stroke-linecap="round"/></svg>';
function scenes(k){
 const pic=(file,w,h,cls='')=>k.photo(DIR+file,{w,h,alt:'',eager:true,cls});
 return {
  posters:`<i class="ho-railbar"></i><span class="ho-print">${pic('print.webp',236,315)}</span>`,
  personal:`<span class="ho-sheet">${pic('line-'+k.l+'.webp',248,340)}</span>`,
  clothing:`<i class="ho-pole"></i><span class="ho-hang">${HOOK}${pic('shirt.webp',300,290)}</span><i class="ho-board"></i>`,
  souvenirs:`<i class="ho-neon">Späti</i><i class="ho-board"></i>${pic('mug.webp',282,248,'ho-mug')}`,
  digital:`<span class="ho-cans">${k.photo('shop-digital-20261226/art-wall.webp',{w:240,h:240,alt:'',eager:true})}${CANS}</span>`,
  gifts:`<i class="ho-arch"></i><i class="ho-leaf"></i><i class="ho-leaf"></i>${GIFT}`
 };
}
function hero(k){
 const {t,esc}=k,art=scenes(k);
 const bay=(id,href,name)=>`<li class="ho-bay ho-b-${id}"><a href="${href}" data-sh-go="house-${id}"><span class="ho-win"><span class="ho-scene" aria-hidden="true">${art[id]}</span></span><b><span>${esc(name)}</span></b></a></li>`;
 return `<header class="sh-hero ho-hero ho-${k.l}"><i class="ho-eaves" aria-hidden="true"></i><div class="wrap ho-words"><h1 class="sh-h1">${esc(t.title[0])} <em>${esc(t.title[1])}</em></h1><p class="sh-lead">${esc(t.lead)}</p></div>
  <nav class="ho-front" aria-label="${esc(t.house)}"><ul class="wrap ho-house">${SHOPS.map(s=>bay(s.id,esc(shopUrl(s.id,k.de)),s[k.l])).join('')}${bay('gifts',esc(GIFTS[k.l]),t.gifts)}</ul></nav><div class="ho-walk" aria-hidden="true"></div></header>`;
}

/* ---------- one room per shop ---------- */
const CRATE=[['#f0513f','#b92c1d'],['#5b85f5','#2f55c0'],['#ffca2b','#c48f00'],['#36b877','#1d7d4c']];
const CRATES=`<svg class="ho-crates" viewBox="0 0 1312 72" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${Array.from({length:16},(_,i)=>{const [c,d]=CRATE[i%4];return `<g transform="translate(${i*82+2})">${[0,1,2,3,4].map(n=>`<path d="M${9+n*13} 16V7a3 3 0 0 1 1-2V1h5v4a3 3 0 0 1 1 2v9z" fill="${(i+n)%3?'#5d3a16':'#1f5a35'}"/><rect x="${10+n*13}" width="5" height="2.500" fill="#d9cfae"/>`).join('')}<rect y="14" width="78" height="58" rx="4" fill="${c}"/><rect y="14" width="78" height="7" rx="3" fill="${d}"/><rect x="25" y="27" width="28" height="9" rx="4.500" fill="#0a0e24"/>${[0,1,2,3,4].map(n=>`<rect x="${8+n*13}" y="43" width="8" height="22" rx="2" fill="${d}"/>`).join('')}</g>`;}).join('')}</svg>`;

const room=(k,id,inside,extra='')=>{
 const r=k.t.rooms[id];
 return inside?`<section class="ho-room ho-r-${id}" id="sh-${id}" aria-labelledby="sh-${id}-t"><div class="wrap ho-in"><div class="ho-head">${k.h2(r.head,id)}<p>${k.esc(r.text)}</p></div><div class="ho-goods">${inside}</div><div class="ho-out"><a class="sh-go" href="${k.esc(shopUrl(id,k.de))}" data-sh-go="room-${id}">${k.esc(r.go)}<span aria-hidden="true">→</span></a>${extra}</div></div></section>`:'';
};
const railName=(k,id)=>{const [a,b]=k.t.rooms[id].head;return a+(a.endsWith('-')?'':' ')+b;};
function posters(k){
 const shelf=k.shelf('prints'),list=mix(k,shelf,9);if(!list.length)return '';
 const items=list.map(p=>`<li><a class="ho-art" href="${k.url(p)}" data-sh-go="poster"><span class="ho-hung">${sized(k.pic(p,{sizes:'(max-width:740px) 42vw, 220px'}),600,800)}${fresh(k,p,shelf)}</span>${label(k,p)}</a></li>`).join('');
 return room(k,'posters',k.rail('home-posters',items,railName(k,'posters'),'ho-line'))+(items?'<div class="ho-boards" aria-hidden="true"></div>':'');
}
function personal(k){
 const known=Object.keys(TABLE).map(k.find).filter(Boolean),later=[...k.shelf('personal-prints'),...k.shelf('signs')].filter(p=>!TABLE[p.id]&&!/-(?:framed|canvas)$/.test(p.id));
 const items=[...known,...later].map(p=>{
  const [file,w,h]=TABLE[p.id]||[],asks=k.t.asks[p.id],kind=k.t.kinds[p.id],still=file?k.photo(file.replace('*',k.l).replace('#',k.de?'de-':''),{w,h,alt:''}):sized(k.pic(p,{sizes:'(max-width:740px) 44vw, 220px',alt:''}),600,800);
  return `<li><a class="ho-own ho-own-${p.id==='berlin-street-sign'?'sign':'sheet'}" href="${k.url(p)}" data-sh-go="own-${k.esc(p.id)}"><span class="ho-paper">${still}</span><span class="ho-ticket"><strong>${k.esc(String(k.view(p).name||'').split(', ')[0])}</strong>${kind?`<em>${k.esc(kind)}</em>`:''}${asks?`<span>${k.esc(k.t.needs)} ${k.esc(asks)}</span>`:''}<b>${k.price(p)}</b>${k.ship(p)}</span></a></li>`;
 }).join('');
 return room(k,'personal',items?k.rail('home-personal',items,railName(k,'personal'),'ho-mat'):'');
}
function clothing(k){
 const shelf=k.shelf('tees'),tees=mix(k,shelf,6),hoods=mix(k,k.shelf('hoodies'),3),list=[];
 while(tees.length||hoods.length)list.push(...tees.splice(0,2),...hoods.splice(0,1));
 const items=list.map(p=>`<li><a class="ho-shopwin" href="${k.url(p)}" data-sh-go="wear"><span class="ho-glass">${sized(k.pic(p,{sizes:'(max-width:740px) 58vw, 250px'}),600,800)}${fresh(k,p,shelf)}</span>${label(k,p)}</a></li>`).join('');
 const offer=k.shelf('tees').length?`<a class="ho-offer" href="${k.esc(shopUrl('clothing',k.de))}#offers" data-sh-go="first-tee"><b>${k.esc(k.t.offer[0])}</b><span>${k.esc(k.t.offer[1])}</span></a>`:'';
 return room(k,'clothing',items?k.rail('home-clothing',items,railName(k,'clothing'),'ho-street'):'',offer);
}
function souvenirs(k){
 const mugs=mix(k,k.shelf('mugs'),6),bags=mix(k,k.shelf('totes'),3),list=[];
 while(mugs.length||bags.length)list.push(...mugs.splice(0,2),...bags.splice(0,1));
 const still=p=>{
  const alt=k.view(p).name;
  if(MUG_CUT.has(p.id))return k.photo(SO+p.id+(FRONT.has(p.id)?'-front':'')+'.webp',{w:376,h:330,alt});
  if(MUG_SIDE.has(p.id))return k.photo(DIR+p.id.replace('mug-berlin-','mug-')+'.webp',{w:360,h:338,alt});
  if(BAG_CUT.has(p.id))return k.photo(SO+'win-'+p.id+'.webp',{w:255,h:344,alt,cls:'ho-hangs'});
  return sized(k.pic(p,{sizes:'(max-width:740px) 38vw, 190px',cls:'ho-flat'}),600,800);
 };
 const items=list.map((p,i)=>`<li><a class="ho-stand" href="${k.url(p)}" data-sh-go="souvenir"><span class="ho-item">${still(p)}</span><i class="ho-ledge" aria-hidden="true"></i><span class="ho-neontag ho-c${i%3}"><strong>${k.esc(shorter(k.view(p).name))}</strong><b>${k.price(p)}</b>${k.ship(p)}</span></a></li>`).join('');
 return room(k,'souvenirs',items?`<div class="ho-lit"><p class="ho-fascia" aria-hidden="true"><i class="ho-neon">Späti</i></p>${k.rail('home-souvenirs',items,railName(k,'souvenirs'),'ho-shelf')}</div>${CRATES}`:'');
}
// Give the first two places on a phone to the two interactive tours. Only move
// items already on this shelf, so a withdrawn product cannot come back.
function digital(k){
 const lead=(list,ids)=>[...ids.map(id=>list.find(p=>p.id===id)).filter(Boolean),...list.filter(p=>!ids.includes(p.id))];
 const virtual=lead(k.shelf('virtual'),['gd-hidden-virtual','gd-medieval-virtual']);
 const audio=lead(k.shelf('audio'),['trio',...Object.keys(WALKS)]);
 const guides=lead([...k.shelf('guides'),...k.shelf('missions'),...k.shelf('planning')],['gd-now-live']);
 const files=mix(k,k.shelf('files'),2);
 const reading=[...guides.slice(0,1),...files.slice(0,1),...guides.slice(1),...files.slice(1)];
 const card=p=>{
  const own=WALKS[p.id],price=p.priceCents===0?(k.de?'Kostenlos':'Free'):k.price(p);
  const image=own?k.photo('shop-digital-20261226/'+own,{w:240,h:240,alt:''}):sized(k.pic(p,{sizes:'(max-width:740px) 44vw, 200px',alt:''}),600,600);
  return `<li><a class="ho-app" href="${k.url(p)}" data-sh-go="digital"><span class="ho-cover">${image}</span><strong>${k.esc(shorter(k.view(p).name))}</strong><b>${price}</b></a></li>`;
 };
 const band=(key,list,href)=>{
  if(!list.length)return '';
  const t=k.t.rooms[key],id='digital-'+key,copy=t.bundle&&list.some(p=>p.id==='trio')?t.text+' '+t.bundle:t.text;
  return `<div class="wrap ho-in ho-band" role="group" aria-labelledby="sh-${id}-t" data-digital="${key}">
   <div class="ho-head">${k.h2(t.head,id)}<p>${k.esc(copy)}</p></div>
   <div class="ho-goods">${k.rail('home-'+key,list.map(card).join(''),railName(k,key),'ho-apps')}</div>
   <div class="ho-out"><a class="sh-go" href="${k.href(href)}" data-sh-go="room-${key}">${k.esc(t.go)}<span aria-hidden="true">→</span></a></div>
  </div>`;
 };
 const rows=band('virtual',virtual,k.host.storeHref('guides')+'&view=virtual')+
  band('audio',audio,k.host.storeHref('audio'))+band('digital',reading,shopUrl('digital',k.de));
 return rows?`<section class="ho-room ho-r-digital" id="sh-digital" aria-label="Digital">${rows}</section>`:'';
}

/* ---------- below the shops ---------- */
function stops(k){
 const t=k.t.stops,home=SITE+(k.de?'/de':'')+'/category/all-products?bahnliebe=';
 return `<section class="ho-stops" aria-labelledby="sh-stops-t"><div class="wrap">${k.h2(t.head,'stops')}<p>${k.esc(t.text)}</p></div><ul>${STOPS.map((name,i)=>`<li><a class="ho-stop" style="background-image:url('${k.asset('assets/'+DIR+'tiles-'+name.toLowerCase()+'.webp')}')" href="${k.esc(home+name.toLowerCase())}" data-sh-go="stop-${i}"><span lang="de">${name}${CHEVRON}</span>${k.find('mug-zurueckbleiben-'+name.toLowerCase())?k.photo(SO+'mug-zurueckbleiben-'+name.toLowerCase()+'.webp',{w:376,h:330,alt:''}):''}</a></li>`).join('')}</ul></section>`;
}
function me(k){
 const t=k.t.me,ys=k.find('ys');
 return `<section class="ho-me" aria-labelledby="sh-me-t"><div class="wrap"><div class="ho-photo">${k.photo('city-1217/yusuf.webp',{w:880,h:1100,alt:''})}</div><div>${k.h2(t.head,'me')}${t.text.map(x=>`<p>${k.esc(x)}</p>`).join('')}<p><strong>${k.esc(t.last)}</strong></p><p class="ho-more"><a href="${ys?k.url(ys):k.esc(shopUrl('personal',k.de))}" data-sh-go="me"><span class="ho-u">${k.esc(t.go)}</span><span aria-hidden="true">→</span></a></p></div></div></section>`;
}
const items=k=>[...k.shelf('prints').slice(0,8),...Object.keys(TABLE).map(k.find).filter(Boolean),...k.shelf('tees').slice(0,6),...k.shelf('hoodies').slice(0,3),...k.shelf('mugs').slice(0,6),...k.shelf('totes').slice(0,3),...k.shelf('audio').slice(0,5)];
// Which words head the bells: the section is drawn again when a bell is pressed, so the store keeps them (design2.js, d2homeThemes).
const themes=k=>{k.host.homeThemeTitle=k.t.themes;return k.host.d2homeThemes?.(k.model)||'';};
const body=k=>hero(k)+posters(k)+personal(k)+clothing(k)+souvenirs(k)+digital(k)+
 `<div class="ho-themes">${themes(k)}<p class="wrap ho-guide"><a href="${SITE}${k.de?'/de':''}/category/all-products?view=all" data-sh-go="all-products">${k.de?'Alle Produkte ansehen':'Browse all products'} →</a><a href="${k.esc(GIFTS[k.l])}" data-sh-go="gift-guide">${k.esc(k.t.guide)}</a></p></div>`+
 stops(k)+me(k)+k.proof()+k.trust()+(k.host.d2homeFaq?.()||'');

const CLIP=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='26'%3E%3Cpath d='M5 9a4 5 0 0 1 8 0' fill='none' stroke='%238a8a80' stroke-width='1.7'/%3E%3Cpath d='M3.6 9h10.8L17 22H1z' fill='%23262621'/%3E%3Cpath d='M3.6 9h10.8l.5 2.2H3.100z' fill='%23565650'/%3E%3C/svg%3E")`;
const PLANKS=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='310' height='36'%3E%3Cg stroke='%235c3c18' stroke-opacity='.3' fill='none'%3E%3Cpath d='M0 12.5h310M0 24.5h310M38 0v12M196 0v12M112 13v11M272 13v11M70 25v11M232 25v11'/%3E%3C/g%3E%3C/svg%3E")`;
const BRICKS=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='24'%3E%3Cpath d='M0 .5h44M0 12.5h44M10.5 0v12M32.500 12v12' fill='none' stroke='%23fff' stroke-opacity='.055'/%3E%3C/svg%3E")`;
const GRID='repeating-linear-gradient(0deg,rgba(255,255,255,.3) 0 1px,transparent 1px 90px),repeating-linear-gradient(90deg,rgba(255,255,255,.3) 0 1px,transparent 1px 90px),repeating-linear-gradient(0deg,rgba(255,255,255,.12) 0 1px,transparent 1px 18px),repeating-linear-gradient(90deg,rgba(255,255,255,.12) 0 1px,transparent 1px 18px)';
const TICKS='repeating-linear-gradient(90deg,#d9eadf 0 1px,transparent 1px 90px) 0 0/100% 15px repeat-x,repeating-linear-gradient(90deg,#d9eadf 0 1px,transparent 1px 45px) 0 0/100% 11px repeat-x,repeating-linear-gradient(90deg,rgba(217,234,223,.85) 0 1px,transparent 1px 9px) 0 0/100% 6px repeat-x';
// An awning: an uneven number of stripes, so both ends look the same, with a scalloped lower edge.
const awning=(stripe,edge)=>`background:linear-gradient(rgba(255,255,255,.34),rgba(255,255,255,0) 34%,rgba(0,0,0,.2) calc(100% - ${edge} - 1px),rgba(0,0,0,.04) calc(100% - ${edge})),repeating-linear-gradient(90deg,var(--a) 0 ${stripe},#fff6e2 ${stripe} calc(${stripe}*2));-webkit-mask:radial-gradient(50% 100% at 50% 0,#000 96%,transparent) 0 100%/${stripe} ${edge} repeat-x,linear-gradient(#000,#000) 0 0/100% calc(100% - ${edge} + .5px) no-repeat;mask:radial-gradient(50% 100% at 50% 0,#000 96%,transparent) 0 100%/${stripe} ${edge} repeat-x,linear-gradient(#000,#000) 0 0/100% calc(100% - ${edge} + .5px) no-repeat`;
const QUOIN=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='44'%3E%3Cg fill='%23fff1cb'%3E%3Cpath d='M0 1h17v20H0zM0 23h11v20H0z'/%3E%3C/g%3E%3Cg fill='none' stroke='%23b27d30'%3E%3Cpath d='M0 21.5h17.500V1M0 43.5h11.500V22'/%3E%3C/g%3E%3Cg fill='none' stroke='%23fffcf0'%3E%3Cpath d='M0 1.5h17M0 23.5h11'/%3E%3C/g%3E%3C/svg%3E")`;
const SCREWS=['12px 12px','calc(100% - 12px) 12px','12px calc(100% - 12px)','calc(100% - 12px) calc(100% - 12px)'].map(at=>`radial-gradient(circle at ${at},#7c6124 0 3px,#f4e6ba 3px 4px,transparent 4.500px)`).join();
const GROUND='repeating-linear-gradient(0deg,rgba(92,50,0,.36) 0 2px,rgba(255,240,205,.5) 2px 3px,transparent 3px 24px),linear-gradient(#e6b15c,#d39a42)';
const css=`
.sh-home{overflow:clip}
.sh.sh-home .sh-h1,.sh.sh-home .sh-h2{color:inherit}
.sh.sh-home .ho-room .d2-ship{font-size:13px;line-height:1.3;color:inherit}

/* the house: a cornice, corner stones, sunny plaster with the name painted on, windows with gables, a stone ground floor with awnings and the front door */
.sh-home .ho-hero{position:relative;min-height:0;--accent:#8f2314;--h:clamp(100px,calc((100svh - 448px)/2),172px);background:radial-gradient(85% 44% at 20% 8%,rgba(255,246,208,.95),rgba(255,246,208,0) 76%),linear-gradient(#f8d678,#efbc48)}
.sh-home .ho-hero.ho-de{--h:clamp(96px,calc((100svh - 470px)/2),172px)}
.ho-eaves{display:block;position:relative;z-index:1;height:19px;background:linear-gradient(#fffaf0,#f1deb1 68%,#c2954b) 0 0/100% 11px no-repeat,repeating-linear-gradient(90deg,#fff1cd 0 9px,#a3752f 9px 10px,#d2ab5f 10px 17px) 0 11px/100% 8px no-repeat;box-shadow:0 7px 8px -3px rgba(96,56,0,.42)}
.ho-hero::before,.ho-hero::after{content:'';position:absolute;top:19px;bottom:18px;left:0;width:18px;background:${QUOIN} 0 0/18px 44px repeat-y;pointer-events:none}
.ho-hero::after{left:auto;right:0;transform:scaleX(-1)}
.sh-home .ho-words{position:relative;z-index:1;padding:11px 24px 0}.sh-home .ho-words .sh-h1{font-size:clamp(32px,10vw,44px)}.sh-home .ho-words .sh-h1 em{color:var(--accent)}
.sh-home .ho-words .sh-lead{margin-top:4px;font-size:16px;line-height:22px;font-weight:500}
.ho-front{position:relative;z-index:1;margin-top:10px;padding-bottom:20px}
.ho-front::after{content:'';position:absolute;left:0;right:0;bottom:0;height:calc(var(--h) + 88px);background:linear-gradient(#fffaf0,#ecd6a3 65%,#b98f45) 0 0/100% 9px no-repeat,linear-gradient(rgba(84,46,0,.46),transparent) 0 9px/100% 7px no-repeat,linear-gradient(#6a6257,#4a453d) 0 100%/100% 11px no-repeat,${GROUND}}
.sh-home .ho-house{position:relative;z-index:1;margin-inline:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:39px 20px;padding:24px 28px 0}
.ho-bay a{display:block;text-decoration:none;text-align:center;color:#072f1e}.ho-bay a:focus-visible{outline-offset:7px}
.ho-win{position:relative;display:block;height:var(--h);box-sizing:border-box;border:4px solid #fff6df;box-shadow:0 0 0 1px rgba(110,68,0,.55),0 12px 12px -6px rgba(84,46,0,.55)}
.ho-win::before{content:'';position:absolute;z-index:2;left:-11px;right:-11px;top:-20px;height:17px;background:linear-gradient(#fffaf0 30%,#ecd6a3 80%,#b98f45);clip-path:polygon(0 100%,0 74%,50% 0,100% 74%,100% 100%)}
.ho-win::after{content:'';position:absolute;z-index:2;left:4px;right:4px;top:-13px;height:6px;background:#cda45a;clip-path:polygon(0 100%,50% 0,100% 100%)}
.ho-bay b{position:relative;display:block;margin:0 -12px;padding-top:12px;font:700 14px/18px 'Space Grotesk','Space Grotesk Fallback',sans-serif}
.ho-bay b::before{content:'';position:absolute;left:7px;right:7px;top:0;height:8px;background:linear-gradient(#fffaf0,#ecd6a3 62%,#a97c35);box-shadow:0 4px 5px -1px rgba(84,46,0,.5)}
.ho-bay b>span{display:inline-block;padding:3px 7px;background:#fffdf6;border:1.5px solid #072f1e;border-radius:3px;white-space:nowrap}
.ho-bay a:hover b>span{background:#072f1e;color:#fffdf6}
.ho-b-posters{--a:#1b5e20}.ho-b-personal{--a:#c26a00}.ho-b-clothing{--a:#b8332a}.ho-b-souvenirs{--a:#d9316f}.ho-b-digital{--a:#1a3fd1}
.ho-b-souvenirs .ho-win::before,.ho-b-digital .ho-win::before{left:-11px;right:-11px;top:-17px;height:32px;clip-path:polygon(7% 0,93% 0,100% 100%,0 100%);${awning('9.0909%','7px')}}
.ho-b-souvenirs .ho-win::after,.ho-b-digital .ho-win::after{left:-5px;right:-5px;top:-19px;height:3px;background:#4a3216;clip-path:none;border-radius:2px}
.ho-b-gifts .ho-win{border-width:4px 4px 0}.ho-b-gifts .ho-win::before{left:-9px;right:-9px;top:-18px;height:14px;clip-path:none;box-shadow:0 4px 5px -1px rgba(84,46,0,.45)}
.ho-b-gifts .ho-win::after{display:none}.sh-home .ho-b-gifts b::before{left:2px;right:2px;height:10px;background:linear-gradient(#f2ead9 0 38%,#b6aa91 38% 46%,#ddd3be 46% 88%,#857b67)}
.ho-walk{position:relative;z-index:1;height:18px;background:repeating-linear-gradient(90deg,rgba(70,62,46,.42) 0 1px,transparent 1px 78px),linear-gradient(#d3ccbc,#b3ab99);box-sizing:border-box;border-bottom:6px solid #6e685c}
/* behind the panes: one thing each, in warm light */
.ho-scene{position:absolute;inset:0;overflow:hidden;container-type:size;background:radial-gradient(95% 75% at 50% 26%,#fffbf0,#ffebba 62%,#f2ca7c)}
.ho-scene::after{content:'';position:absolute;inset:0;box-shadow:inset 0 9px 10px -5px rgba(70,34,0,.62),inset 5px 0 7px -5px rgba(70,34,0,.5),inset -5px 0 7px -5px rgba(70,34,0,.4)}
.ho-b-souvenirs .ho-scene::after,.ho-b-digital .ho-scene::after{box-shadow:inset 0 27px 13px -12px rgba(60,24,0,.62),inset 5px 0 7px -5px rgba(70,34,0,.5),inset -5px 0 7px -5px rgba(70,34,0,.4)}
.sh-home .ho-scene img{display:block;max-width:none}
.ho-railbar{position:absolute;left:0;right:0;top:8%;height:3px;background:#2c2c27;box-shadow:0 2px 3px rgba(60,30,0,.3)}
.ho-print{position:absolute;left:50%;top:17%;width:58%;width:min(78cqw,57cqh);transform:translateX(-50%)}.ho-print img{width:100%;height:auto;box-shadow:0 5px 8px rgba(60,30,0,.42)}
.ho-print::before,.ho-print::after{content:'';position:absolute;z-index:1;top:-9px;left:10%;width:8px;height:12px;background:${CLIP} center/contain no-repeat}.ho-print::after{left:auto;right:10%}
.ho-b-personal .ho-scene{background:radial-gradient(90% 80% at 50% 0,rgba(255,243,190,.6),rgba(255,243,190,0)),${GRID},#176048}
.ho-sheet{position:absolute;left:50%;top:51%;width:60%;width:min(76cqw,61cqh);transform:translate(-50%,-50%)}.ho-sheet img{width:100%;height:auto;box-shadow:0 6px 10px rgba(0,0,0,.5)}
.ho-pole{position:absolute;left:0;right:0;top:9%;height:4px;background:linear-gradient(#a06a32,#5f3a14);box-shadow:0 2px 3px rgba(60,30,0,.3)}
.ho-hang{position:absolute;left:50%;top:4%;width:82%;width:min(90cqw,82cqh);transform:translateX(-50%)}.ho-hang img{position:relative;width:100%;height:auto;filter:drop-shadow(0 4px 4px rgba(60,30,0,.4))}
.ho-hook{display:block;width:44%;margin:0 auto -7%}
.ho-board{position:absolute;left:0;right:0;bottom:0;height:8%;background:linear-gradient(#d29a55,#a56f2f 30%,#7c4e1b)}
.ho-neon{display:inline-block;padding:1px 8px 0;border:1.5px solid #ff6db3;border-radius:6px;font:400 17px/19px var(--head);color:#ffe3f0;text-shadow:0 0 4px #ff3d97,0 0 9px #ff3d97;box-shadow:0 0 7px rgba(255,61,151,.85),inset 0 0 6px rgba(255,61,151,.6);background:#0d1230}
.ho-scene .ho-neon{position:absolute;left:50%;top:20%;font-size:16px;line-height:18px;transform:translateX(-50%) rotate(-3deg)}
.sh-home .ho-scene .ho-mug{position:absolute;left:53%;bottom:6%;width:58%;width:min(78cqw,52cqh);height:auto;transform:translateX(-50%);filter:drop-shadow(0 3px 2px rgba(90,60,20,.4))}
.ho-b-digital .ho-scene{background:linear-gradient(#8fc6ff,#d9ecff 70%,#fff0cf)}
.ho-cans{position:absolute;left:50%;bottom:4%;width:74%;width:min(86cqw,72cqh);aspect-ratio:1;transform:translateX(-50%)}.ho-cans img{position:absolute;left:14%;top:21%;width:72%;height:72%;object-fit:cover;border:2px solid #fff;box-sizing:border-box;box-shadow:0 5px 9px rgba(20,50,110,.35)}.ho-cans svg{position:absolute;inset:0;width:100%;height:100%}
.ho-b-gifts .ho-scene{background:#0b2b1e}
.ho-arch{position:absolute;left:7%;right:7%;top:6%;height:24%;border-radius:50% 50% 0 0/100% 100% 0 0;background:repeating-conic-gradient(from -91.500deg at 50% 100%,#0b2b1e 0 3deg,transparent 3deg 45deg),radial-gradient(90% 120% at 50% 100%,#fff6d2,#ffd978)}
.ho-leaf{position:absolute;top:34%;bottom:0;left:7%;width:41.500%;box-sizing:border-box;border:solid #14573b;border-width:4px 4px 0;background:linear-gradient(#fff4cc,#ffdc82) 0 0/100% 52% no-repeat,linear-gradient(#0b2b1e,#0b2b1e) 0 52%/100% 2px no-repeat,linear-gradient(90deg,#1c6b4a,#14573b)}
.ho-leaf+.ho-leaf{left:auto;right:7%}.ho-leaf::after{content:'';position:absolute;right:-2px;top:56%;width:3px;height:14%;border-radius:2px;background:#ffd45e}.ho-leaf+.ho-leaf::after{right:auto;left:-2px}
.ho-gift{position:absolute;right:5%;bottom:0;width:29%;width:min(30cqw,27cqh);height:auto}

/* the rooms */
.ho-room{position:relative;padding:36px 0 40px;scroll-margin-top:105px}
.ho-head p{margin-top:8px;max-width:28em;font-size:16px;line-height:23px;text-wrap:pretty}
.ho-goods{margin-top:20px;position:relative}
.ho-out{display:flex;flex-wrap:wrap;gap:14px 20px;align-items:center;margin-top:20px}
.sh-home .sh-go{gap:10px}.ho-r-personal .sh-go,.ho-r-clothing .sh-go,.ho-r-souvenirs .sh-go{background:#ffe500;color:#072f1e}
.sh-home .ho-art,.sh-home .ho-shopwin,.sh-home .ho-stand,.sh-home .ho-own,.sh-home .ho-app{display:block;text-decoration:none}
.ho-tag{display:block}.ho-tag strong{display:block;font-size:15px;line-height:1.25;text-wrap:balance;overflow-wrap:break-word;hyphens:auto}.ho-tag b{display:block;margin-top:3px;font-size:15px;line-height:1.3}
.ho-room a:hover strong{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px}
.ho-new{position:absolute;z-index:2;right:-5px;top:10px;padding:2px 8px;background:#ffe500;color:#072f1e;font:700 13px/18px 'Space Grotesk','Space Grotesk Fallback',sans-serif;transform:rotate(4deg);box-shadow:0 2px 3px rgba(25,20,8,.3)}
/* posters: a wall with a picture rail */
.ho-r-posters{background:radial-gradient(75% 60% at 50% 40%,#fefdfa,#eeebe2);padding-bottom:26px}
.ho-r-posters .sh-shelf{margin:0 -16px}.ho-r-posters .sh-shelf::before{content:'';position:absolute;left:0;right:0;top:0;height:5px;background:linear-gradient(#7b7b73,#34342f);box-shadow:0 4px 5px rgba(20,16,6,.28)}
.sh-home .sh-rail.ho-line{margin:0;padding:0 16px 22px;gap:20px;align-items:flex-start}
.ho-line>li{--drop:0px;width:clamp(134px,calc(50vw - 42px),200px);padding-top:calc(32px + var(--drop))}.ho-line>li:nth-child(even){--drop:26px}.ho-line>li:nth-child(3n){--drop:12px}
.ho-hung{position:relative;display:block;margin-bottom:10px}.sh-home .ho-hung>img{width:100%;height:auto;aspect-ratio:3/4;object-fit:cover;background:#fffdf8;box-shadow:0 1px 2px rgba(25,20,8,.4),0 15px 22px -8px rgba(25,20,8,.46)}
.ho-hung::before,.ho-hung::after{content:'';position:absolute;z-index:1;left:14%;width:18px;top:calc(-32px - var(--drop));height:calc(37px + var(--drop));background:${CLIP} bottom center/18px 26px no-repeat,linear-gradient(#8d8c83,#8d8c83) top center/1.4px calc(100% - 18px) no-repeat;pointer-events:none}.ho-hung::after{left:auto;right:14%}
.ho-r-posters .ho-tag{padding:8px 9px 9px;background:#fffdf8;border:1px solid #e0dbcc;box-shadow:0 1px 2px rgba(25,20,8,.22)}.sh.sh-home .ho-r-posters .d2-ship{color:#1B5E20}
.ho-boards{height:44px;background:#c9a87d ${PLANKS};border-top:11px solid #fffdf8;box-shadow:inset 0 4px 5px -2px rgba(60,40,15,.45)}
/* personalised: the cutting mat on the green desk */
.ho-r-personal{background:#0c3f2e;color:#f9f6ec;--ink:#f9f6ec;--accent:#ffe500}
.sh-home .sh-rail.ho-mat{margin:0 -16px;padding:36px 18px 26px;scroll-padding:0 18px;gap:22px;background:${TICKS},${GRID},#176048;border:solid #d9eadf;border-width:2px 0;box-shadow:0 -5px 12px rgba(0,0,0,.3),0 5px 12px rgba(0,0,0,.3)}
.ho-mat>li{width:clamp(136px,calc(50vw - 42px),200px)}
.ho-paper{display:block;height:clamp(181px,calc((50vw - 42px)*1.333),266px)}.sh-home .ho-paper img{width:100%;height:100%;object-fit:cover;object-position:50% 0;box-sizing:border-box;border:4px solid #fff;box-shadow:0 9px 16px rgba(0,0,0,.42);transform:rotate(-2deg)}
.sh-home .ho-mat>li:nth-child(even) .ho-paper img{transform:rotate(1.6deg)}.sh-home .ho-own-sign .ho-paper img{object-fit:cover;object-position:50% 50%}
.ho-ticket{position:relative;display:block;margin:15px 2px 0;padding:21px 11px 12px;background:radial-gradient(circle at 50% 11px,#176048 0 4px,#a9834a 4px 6px,transparent 6.500px),#ecd3a4;clip-path:polygon(15px 0,calc(100% - 15px) 0,100% 15px,100% 100%,0 100%,0 15px);color:#072f1e;font-size:14px;line-height:1.3}
.ho-own{position:relative}.ho-mat>li{position:relative}.ho-mat>li::before{content:'';position:absolute;z-index:1;left:50%;top:clamp(178px,calc((50vw - 42px)*1.333 - 3px),263px);width:1.500px;height:29px;background:#f3ead6;transform:rotate(7deg)}
.ho-ticket strong{display:block;font-size:16px;line-height:1.22;text-wrap:balance}.ho-ticket>em{display:block;font-style:normal;font-weight:600}.ho-ticket>span{display:block;margin-top:2px}.ho-ticket b{display:block;margin-top:5px;font-size:17px;line-height:1.25}
/* clothing: shop windows on an evening street */
.ho-r-clothing{background:linear-gradient(#262e34,#12181c) 0 100%/100% 22px no-repeat,linear-gradient(#4a555d,#4a555d) 0 calc(100% - 22px)/100% 3px no-repeat,${BRICKS},linear-gradient(#141b20,#1b252c);color:#f3efe3;--ink:#f3efe3;--accent:#ffe500;padding-bottom:62px}
.sh-home .sh-rail.ho-street{padding:10px 28px 10px;scroll-padding:0 28px;gap:38px}
.ho-street>li{position:relative;width:min(58vw,240px);padding-top:20px;--a:#b8332a}.ho-street>li:nth-child(3n+2){--a:#1f6b4a}.ho-street>li:nth-child(3n){--a:#24588a}
.ho-street>li::before{content:'';position:absolute;left:-14px;right:-14px;top:0;height:42px;z-index:1;clip-path:polygon(5% 0,95% 0,100% 100%,0 100%);${awning('9.0909%','11px')};pointer-events:none}
.ho-street>li::after{content:'';position:absolute;z-index:1;left:0;right:0;top:-3px;height:4px;border-radius:2px;background:#5d6a73}
.ho-glass{position:relative;display:block;aspect-ratio:3/4;background:linear-gradient(transparent 93%,#b98142 93%,#7f5220),radial-gradient(85% 62% at 50% 20%,#fffcf0,#fdebc3 62%,#f0cd8b);box-shadow:0 0 0 7px #05080a,0 0 0 8px #37434a,0 0 24px 8px rgba(255,186,90,.3)}.sh-home .ho-glass img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}
.ho-glass::after{content:'';position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 34px 22px -18px rgba(60,24,0,.4)}
.ho-glass .ho-new{top:auto;right:-3px;bottom:14px}
.ho-r-clothing .ho-tag strong{min-height:2.5em}.ho-r-clothing .ho-tag{margin:7px -12px 0;padding:14px 12px 0;border-top:6px solid #37434a;background:radial-gradient(60% 100% at 50% 0,rgba(255,186,90,.24),transparent) no-repeat}
.sh-home .ho-offer{display:block;padding:8px 14px 9px;background:#fff6e2;color:#072f1e;text-decoration:none;transform:rotate(-1deg);box-shadow:0 4px 9px rgba(0,0,0,.4);font-size:14px;line-height:1.3}.ho-offer b{display:block;font-size:17px;line-height:1.25}
/* souvenirs: the lit window of a Späti at night */
.ho-r-souvenirs{background:radial-gradient(120% 48% at 50% 50%,#43407a 0%,#1c2254 52%,#0d1230 92%);color:#fff7e4;--ink:#fff7e4;--accent:#ffe500}
.ho-fascia{position:relative;display:flex;align-items:center;justify-content:center;height:50px;background:linear-gradient(#2b3168,#1a1f4c)}.ho-fascia .ho-neon{font-size:26px;line-height:29px;padding:3px 14px 1px}
.ho-fascia::after{content:'';position:absolute;z-index:1;left:-3px;right:-3px;top:100%;height:20px;--a:#cf2a20;${awning('calc(100%/21)','8px')}}
.ho-crates{display:block;width:calc(100% + 32px);height:50px;margin:16px -16px 0;border-bottom:4px solid #2c3268;filter:brightness(.88)}
.ho-lit{position:relative;margin:0 -4px;border:5px solid #20264a;border-radius:6px;background:linear-gradient(#fffdf1,#ffeebd);box-shadow:0 0 46px rgba(255,210,100,.5),0 14px 24px rgba(0,0,0,.45);color:#072f1e;overflow:hidden}
.sh-home .sh-rail.ho-shelf{margin:0;padding:32px 0 16px;gap:0;scroll-padding:0}
.ho-shelf>li{width:clamp(132px,calc(50vw - 30px),190px)}
.sh-home .ho-stand{text-align:center}.ho-item{display:flex;align-items:flex-end;justify-content:center;height:138px;padding:0 9px}.sh-home .ho-item img{width:auto;height:auto;max-width:100%;max-height:100%;object-fit:contain;filter:drop-shadow(0 3px 3px rgba(80,55,20,.3))}
.sh-home .ho-item img.ho-flat{width:118px;height:118px;object-fit:cover;background:#fff;border:5px solid #fff;box-sizing:border-box;filter:none;box-shadow:0 2px 6px rgba(80,55,20,.35)}
.ho-ledge{display:block;height:11px;margin-top:-1px;background:linear-gradient(#fffefa 0 30%,#d8d2bf 36%,#aba48f);box-shadow:0 9px 12px rgba(110,80,30,.28)}
.sh-home .ho-lit a:focus-visible,.sh-home .ho-lit [tabindex]:focus-visible{outline-color:#072f1e;outline-offset:-3px}
.ho-neontag{position:relative;display:block;box-sizing:border-box;width:calc(100% - 16px);margin:-3px auto 0;padding:7px 5px;color:#072f1e;box-shadow:0 2px 4px rgba(20,14,0,.3);transform:rotate(-1deg)}.ho-shelf>li:nth-child(even) .ho-neontag{transform:rotate(.9deg)}
.ho-c0{background:#ffe500}.ho-c1{background:#ff9ecb}.ho-c2{background:#b9f25a}
.ho-neontag strong{display:block;font-weight:500;font-size:13.5px;line-height:16px;text-wrap:balance;overflow-wrap:break-word;hyphens:auto}.ho-neontag b{display:block;font-size:17px;line-height:21px}
/* digital: the morning after, over the roofs */
.ho-r-digital{background:linear-gradient(#9fd0ff,#cfe7ff 55%,#fff0da);color:#072f1e;--accent:#1a3fd1}
.sh-home .sh-rail.ho-apps{gap:14px;padding-bottom:20px}.ho-r-digital .ho-out{margin-top:4px}
.ho-band+.ho-band{margin-top:32px;padding-top:32px;position:relative}
.ho-band+.ho-band::before{content:'';position:absolute;top:0;left:16px;right:16px;border-top:1px solid rgba(7,47,30,.24)}
.ho-band .ho-goods{container-type:inline-size}
.sh-home .ho-band .ho-app{display:flex;flex-direction:column}
.ho-band .ho-app strong{overflow-wrap:anywhere;hyphens:auto;padding-bottom:4px}
.ho-band .ho-app b{margin-top:auto}
.ho-band .ho-cover{flex:none}
.ho-band .sh-steps-nav{display:flex;justify-content:flex-end;gap:8px;margin:0}
.ho-band .sh-steps-nav button{display:grid;place-items:center;width:44px;height:44px;border:1.5px solid currentColor;border-radius:50%;background:transparent;padding:0;color:inherit;cursor:pointer}
.ho-band .sh-steps-nav button:first-child svg{transform:rotate(180deg)}
.ho-band .sh-steps-nav svg{width:20px;height:20px}
.ho-band .sh-shelf:not(:has(li:nth-child(3))) .sh-steps-nav{display:none}
@media(max-width:740px){
 .sh-home .ho-band .sh-rail{scroll-snap-type:x mandatory}
 .ho-band .ho-apps>li{width:clamp(130px,calc(50vw - 31px),190px)}
 .ho-band .ho-goods:has(li:nth-child(3)) .sh-steps-nav{position:absolute;right:0;top:calc(100% + 8px)}
 .ho-band .ho-goods:has(li:nth-child(3))+.ho-out{padding-right:104px;min-height:52px}
 .ho-band .sh-go{font-size:15px;line-height:1.2;padding:10px 15px;box-sizing:border-box}
}
@container(min-width:690px){
 .ho-band .ho-apps:has(li:nth-child(4):last-child)>li{width:min(204px,calc((100% - 42px)/4))}
 .ho-band .sh-shelf:not(:has(li:nth-child(5))) .sh-steps-nav{display:none}
}
@container(min-width:808px){
 .ho-band .ho-apps:has(li:nth-child(5):last-child)>li{width:min(192px,calc((100% - 56px)/5))}
 .ho-band .sh-shelf:not(:has(li:nth-child(6))) .sh-steps-nav{display:none}
}
.ho-apps>li{width:clamp(146px,calc(50vw - 31px),190px)}.sh-home .ho-app{height:100%;box-sizing:border-box;padding:9px 9px 13px;background:#fff;border-radius:18px;box-shadow:0 1px 2px rgba(20,50,110,.1),0 6px 20px rgba(20,50,110,.14)}
.ho-cover{display:block;aspect-ratio:1;border-radius:11px;overflow:hidden;background:#dcefff}.sh-home .ho-cover img{width:100%;height:100%;object-fit:cover}
.ho-app strong{display:block;min-height:2.5em;margin-top:9px;font-size:15px;line-height:1.25;text-wrap:balance}.ho-app b{display:block;margin-top:4px;font-size:15px}

/* below the shops */
.ho-themes{padding:18px 0 26px;background:var(--sheet)}.sh.sh-home .ho-themes #bw-theme-title{font:400 36px/1.06 var(--head);letter-spacing:0;color:inherit}
/* the themes are the names on the brass plate beside the door: press a bell */
.sh-home .ho-themes .home-theme-head{flex-direction:column;align-items:flex-start;gap:12px}
.sh-home .ho-themes .home-theme-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px 12px;margin:16px 0 6px;padding:20px 16px;border-radius:7px;background:${SCREWS},linear-gradient(112deg,#ecd9a2,#cfb067 42%,#e6cf92 58%,#bd9a4f);box-shadow:inset 0 1px 0 rgba(255,255,255,.8),inset 0 -2px 3px rgba(80,55,0,.4),0 9px 16px -7px rgba(60,40,0,.55)}
.sh-home .ho-themes .home-theme-options button{position:relative;min-height:50px;padding:6px 33px 6px 9px;text-align:left;hyphens:manual;overflow-wrap:break-word;border:0;border-radius:3px;background:#fffdf4;color:#072f1e;font-size:13.5px;line-height:16px;box-shadow:inset 0 1px 3px rgba(60,40,0,.6)}
.sh-home .ho-themes .home-theme-options button::after{content:'';position:absolute;right:7px;top:50%;width:20px;height:20px;margin-top:-10px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#fff,#dcdfd9 38%,#8d938c 74%,#5c615b);box-shadow:0 1px 2px rgba(0,0,0,.55)}
.sh-home .ho-themes .home-theme-options button[aria-pressed=true]{background:#ffe500}.sh-home .ho-themes .home-theme-options button[aria-pressed=true]::after{background:radial-gradient(circle at 40% 36%,#fffef0,#ffd94a 60%,#c98f00);box-shadow:0 0 9px 3px rgba(255,214,64,.9)}
.sh-home .ho-guide{margin:4px auto 0;display:flex;flex-wrap:wrap;gap:0 28px}.sh-home .ho-guide a{display:inline-flex;align-items:center;min-height:44px;font-weight:700;text-underline-offset:5px;text-decoration-thickness:2px}
.ho-stops{padding:34px 0 0;background:#e9e6dc}.ho-stops p{margin-top:8px;max-width:34em;font-size:16px;line-height:23px;text-wrap:pretty}.ho-stops ul{margin-top:20px}
.ho-stop{position:relative;display:flex;align-items:center;justify-content:space-between;gap:12px;height:118px;padding:0 14px 0 16px;text-decoration:none;background:0 0/180px 118px repeat-x}
.sh-home .ho-stop img{align-self:flex-end;width:auto;height:98px;margin-bottom:8px;filter:drop-shadow(0 1px 1px rgba(0,0,0,.35)) drop-shadow(0 6px 7px rgba(0,0,0,.5))}
.ho-stop::after{content:'';position:absolute;left:0;right:0;bottom:0;height:8px;background:linear-gradient(#f3efe3,#b9b2a0)}
.sh-home .ho-stop span{display:inline-flex;align-items:center;gap:11px;margin-bottom:8px;padding:7px 11px 6px 14px;background:linear-gradient(#fff,#f4f2ea);color:#111;border:2px solid #111;border-radius:2px;box-shadow:0 0 0 3px #fffefa,0 4px 7px rgba(0,0,0,.4);font:700 18px/24px 'Space Grotesk','Space Grotesk Fallback',sans-serif}.ho-stop svg{width:8px;height:14px}
.ho-stop:hover span{background:#111;color:#fffefa}.sh-home .ho-stop:focus-visible{outline-offset:-6px;outline-color:#fff}
.ho-me{padding:44px 0 46px;background:#0c3f2e;color:#f9f6ec;--ink:#f9f6ec;--accent:#ffe500}.ho-me .wrap{display:grid;gap:22px}.sh-home .ho-photo img{width:100%;height:auto;aspect-ratio:5/4;object-fit:cover;object-position:50% 30%}
.ho-me p{margin-top:12px;max-width:34em;text-wrap:pretty}.sh-home .ho-more a{display:inline-flex;gap:8px;align-items:center;min-height:44px;color:#ffe500;font-weight:700;text-decoration:none}.ho-u{text-decoration:underline;text-underline-offset:6px;text-decoration-thickness:2px}.sh-home :is(.ho-me,.ho-r-personal,.ho-r-clothing) a:focus-visible,.sh-home .ho-r-souvenirs .ho-out a:focus-visible{outline-color:#fff}
.ho-r-souvenirs .sh-shelf{position:relative}
@media(max-width:374px){.sh-home .ho-themes .home-theme-options{gap:8px;padding-inline:10px}.sh-home .ho-en .sh-lead{font-size:15px}.ho-bay b{font-size:13px}.ho-bay b>span{padding:3px 5px}.sh-home .ho-house{column-gap:18px;padding-inline:24px}}
@media(min-width:741px){
.sh-home .ho-hero,.sh-home .ho-hero.ho-de{--h:clamp(150px,calc((100svh - 620px)/2),260px)}
.ho-eaves{height:30px;background:linear-gradient(#fffaf0,#f1deb1 68%,#c2954b) 0 0/100% 17px no-repeat,repeating-linear-gradient(90deg,#fff1cd 0 15px,#a3752f 15px 16px,#d2ab5f 16px 28px) 0 17px/100% 13px no-repeat}
.ho-hero::before,.ho-hero::after{top:30px;bottom:30px;width:32px;background-size:32px 78px}
.sh-home .ho-words{padding:22px 48px 0}.sh-home .ho-words .sh-h1{font-size:clamp(44px,6.2vw,64px)}.sh-home .ho-words .sh-lead{margin-top:8px;font-size:20px;line-height:28px}
.ho-front{margin-top:20px;padding-bottom:34px}.ho-front::after{height:calc(var(--h) + 154px);background:linear-gradient(#fffaf0,#ecd6a3 65%,#b98f45) 0 0/100% 15px no-repeat,linear-gradient(rgba(84,46,0,.46),transparent) 0 15px/100% 10px no-repeat,linear-gradient(#6a6257,#4a453d) 0 100%/100% 20px no-repeat,repeating-linear-gradient(0deg,rgba(92,50,0,.36) 0 2px,rgba(255,240,205,.5) 2px 4px,transparent 4px 42px),linear-gradient(#e6b15c,#d39a42)}
.sh-home .ho-house{gap:76px 44px;padding:42px 60px 0}
.ho-win{border-width:7px}.ho-win::before{left:-19px;right:-19px;top:-35px;height:29px}.ho-win::after{left:6px;right:6px;top:-23px;height:10px}
.ho-bay b{padding-top:18px;font-size:18px;line-height:24px}.ho-bay b::before{left:2px;right:2px;height:12px}.sh-home .ho-b-gifts b::before{left:-6px;right:-6px;height:16px}.ho-bay b>span{padding:4px 12px;border-width:2px}
.ho-b-souvenirs .ho-win::before,.ho-b-digital .ho-win::before{left:-18px;right:-18px;top:-32px;height:56px;${awning('9.0909%','12px')}}.ho-b-souvenirs .ho-win::after,.ho-b-digital .ho-win::after{left:-8px;right:-8px;top:-35px;height:5px}
.ho-b-gifts .ho-win{border-width:7px 7px 0}.ho-b-gifts .ho-win::before{left:-16px;right:-16px;top:-34px;height:26px}
.ho-b-souvenirs .ho-scene::after,.ho-b-digital .ho-scene::after{box-shadow:inset 0 42px 20px -18px rgba(60,24,0,.55),inset 8px 0 10px -7px rgba(70,34,0,.5),inset -8px 0 10px -7px rgba(70,34,0,.4)}
.ho-railbar{height:5px}.ho-print::before,.ho-print::after{width:15px;height:22px;top:-16px}
.ho-scene .ho-neon{font-size:26px;line-height:29px;padding:3px 13px 1px;top:19%}
.ho-pole{height:6px}.ho-leaf{border-width:7px 7px 0}
.ho-walk{height:30px;border-bottom-width:9px}
.ho-room{padding:72px 0 76px;scroll-margin-top:62px}.ho-head p{margin-top:16px;font-size:19px;line-height:1.5}.ho-goods{margin-top:34px}.ho-out{margin-top:30px}
.ho-tag strong,.ho-tag b{font-size:17px}.ho-new{font-size:15px;line-height:21px}
.sh-home .sh-rail.ho-line{padding:0 0 22px;gap:36px}.ho-r-posters .sh-shelf{margin:0}.ho-line>li{width:214px}
.sh-home .sh-rail.ho-mat{margin:0;padding:46px 34px 36px;scroll-padding:0 34px;gap:36px;border-width:2px}.ho-mat>li{width:210px}.ho-paper{height:280px}.ho-mat>li::before{top:277px}
.ho-r-clothing{padding-bottom:104px;background-size:100% 30px,100% 4px,auto,auto;background-position:0 100%,0 calc(100% - 30px),0 0,0 0}
.sh-home .sh-rail.ho-street{margin:-14px -22px 0;padding:14px 36px 20px;scroll-padding:0 36px;gap:44px}.ho-street>li{width:236px}
.ho-lit{margin:0;border-width:9px}.ho-fascia{height:76px}.ho-fascia .ho-neon{font-size:40px;line-height:44px;padding:4px 20px 2px}.ho-fascia::after{height:28px;${awning('calc(100%/41)','11px')}}.sh-home .sh-rail.ho-shelf{padding:46px 0 22px}.ho-lit .sh-steps-nav{position:absolute;z-index:2;right:16px;top:-61px;margin:0;color:#fff7e4}.ho-crates{width:100%;height:66px;margin:22px 0 0}.ho-shelf>li{width:196px}.ho-item{height:180px}
.ho-apps>li{width:204px}.ho-app strong,.ho-app b{font-size:17px}
.ho-themes{padding:60px 0 64px}.sh.sh-home .ho-themes #bw-theme-title{font-size:clamp(44px,4.6vw,60px)}.sh-home .ho-themes .home-theme-head{flex-direction:row;align-items:center;justify-content:flex-start;gap:14px 34px;flex-wrap:wrap}.sh-home .ho-themes .home-theme-options{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 20px;margin-top:26px;padding:30px 28px}.sh-home .ho-themes .home-theme-options button{min-height:62px;padding:8px 58px 8px 18px;font-size:19px;line-height:23px}.sh-home .ho-themes .home-theme-options button::after{right:14px;width:32px;height:32px;margin-top:-16px}
.ho-stops{padding-top:64px}.ho-stops ul{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:32px}.ho-stop{flex-direction:column;justify-content:space-between;height:280px;padding:34px 20px 0;background-size:auto 210px}.sh-home .ho-stop img{align-self:center;height:158px;margin-bottom:14px}.ho-stop::after{height:13px}.sh-home .ho-stop span{font-size:24px;line-height:32px;padding:10px 20px 9px 24px}
.ho-me{padding:80px 0 84px}.ho-me .wrap{grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:0 64px;align-items:center}.sh-home .ho-photo img{aspect-ratio:4/5}.ho-me p{font-size:19px;margin-top:18px}
}
@media(min-width:1000px){
/* a wide screen shows the ground floor only: five shops in a row and the front door */
.sh-home .ho-hero,.sh-home .ho-hero.ho-de{--h:clamp(200px,min(calc(100svh - 500px),21vw),400px)}
.ho-hero::before,.ho-hero::after{display:none}.sh-home .ho-words .sh-h1{font-size:clamp(44px,4.5vw,84px);white-space:nowrap}
.ho-front::after{height:100%}.sh-home .ho-house{grid-template-columns:repeat(6,minmax(0,1fr));gap:0 clamp(26px,3vw,54px);padding:62px 56px 0}
.ho-bay:not(.ho-b-gifts) .ho-win::before{left:-18px;right:-18px;top:-32px;height:56px;border-radius:0;clip-path:polygon(7% 0,93% 0,100% 100%,0 100%);${awning('9.0909%','12px')}}
.ho-bay:not(.ho-b-gifts) .ho-win::after{left:-8px;right:-8px;top:-35px;height:5px;background:#4a3216;clip-path:none;border-radius:2px}
.ho-bay:not(.ho-b-gifts) .ho-scene::after{box-shadow:inset 0 42px 20px -18px rgba(60,24,0,.55),inset 8px 0 10px -7px rgba(70,34,0,.5),inset -8px 0 10px -7px rgba(70,34,0,.4)}
.ho-railbar{top:14%}.ho-print{top:21%;width:min(84cqw,53cqh)}.ho-pole{top:15%}.ho-hang{top:11%;width:min(96cqw,66cqh)}.ho-sheet{top:54%;width:min(80cqw,56cqh)}.ho-scene .ho-neon{top:21%;font-size:26px;line-height:29px}.ho-cans{bottom:13%;width:min(94cqw,74cqh)}
}
@media(min-width:1100px){
.ho-in{display:grid;grid-template-columns:318px minmax(0,1fr);grid-template-rows:auto 1fr;gap:0 60px}.ho-head{grid-column:1;grid-row:1}.ho-out{grid-column:1;grid-row:2;align-self:start;flex-direction:column;align-items:flex-start}.ho-goods{grid-column:2;grid-row:1/3;margin-top:0}
.ho-street>li{width:214px}.ho-apps>li{width:182px}.ho-r-digital .ho-out{margin-top:30px}
.sh-home .ho-in .sh-h2{font-size:54px}.sh-home .ho-r-digital .sh-h2{font-size:38px;line-height:1.12}
}
/* browsers that do not know svh (before 2022): fixed window heights, after every rule that sets --h */
@supports not (height:1svh){.sh-home .ho-hero,.sh-home .ho-hero.ho-de{--h:112px}@media(min-width:741px){.sh-home .ho-hero,.sh-home .ho-hero.ho-de{--h:170px}}@media(min-width:1000px){.sh-home .ho-hero,.sh-home .ho-hero.ho-de{--h:260px}}}
@media(prefers-reduced-motion:no-preference){.ho-scene{transition:filter .25s}.ho-bay a:hover .ho-scene{filter:brightness(1.08)}.ho-hung{transition:transform .35s ease;transform-origin:50% -26px}.ho-art:hover .ho-hung{transform:rotate(1.1deg)}}
`;
export const {seo,structured,page,bind}=shop({id:'home',text:TEXT,css,items,body,jumps:['posters','personal','clothing','souvenirs','digital']});
