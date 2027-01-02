import {clothingCards,garmentDesign,syncClothingSeo} from './clothing.js?v=shops-20261226-v1';
import {qualityOf,designKey,displayName,designName,designCards,designMembers,designRepresentative,QUALITY_TEXT,installQuality} from './tshirt-designs.js?v=dash-cleanup-20261225-v1';
import {extrasEnabled,loadExtras,installExtras} from './store-extras.js?v=hoodies7-261228';
import {readStoreJson,shareSuccessful} from './store-data.js';
import {COLOR_SWATCHES,apparelCardColors,apparelCardSelection,apparelCardProduct,colorName} from './apparel-card-colors.js?v=list-filters-20261221-v1';
import {CARRIED_KEYS,FILTER_KEYS,appliedHtml,buildFilterList,cardValues,colorFamily,countFor,countText,filterBarHtml,filterTailHtml,filterView,formatCount,optionCount,optionName,readSelection,showText,writeSelection} from './listing-filters.js?v=bezirk15-270102-v1';
import {DESIGN2_TEXT,translateDesign2} from './ys-de.js?v=shops-20261226-v1';
import {searchCorrection,isAddressSearch,placeSearch,designAreas} from './search-fuzzy.js?v=bezirk-270102';
import {HOME_THEMES,HOME_TYPES,homeThemeView,matchesSearch,searchHelp,familyFor,isGiftVoucher,isPersonalGiftPage,recommendationRows,withHomePrint,nativeRecommendationEligible,isWear} from './design2-catalog.js?v=bezirk15-270102-v1';
import {languageUrl,navigateLanguageLink} from './language-navigation.js?v=store-design2-fix4b-20261113-v1';
import {installGalleryZoom} from './gallery-zoom.js?v=cardz-270102';
import {BLACK_WEEK,blackWeekActive,blackWeekEligibleRow,BLACK_FRIDAY,blackFridayActive} from './black-week.js?v=bf-hero-20261127-v1';
import {pageMedia,offerLineHtml,pickSecondItems,secondItemsHtml,sizeGuideHtml,armBlackWeekEnd} from './clothing-boost.js?v=apparel-photos-20261212-v1';
import {puzzleRow,armPuzzle,puzzleLoadSwitch} from './puzzle-notify.js?v=ys-puzzle-notify-20261202-v1';
// 19 Dec 2026 (Yusuf: "bu store'daki soru işaretleri neler? düzeltmeliyiz nerede varsa"): the north-east arrow after the tile and product titles is
// drawn, not typed. Neither Wobby nor Arial has the U+2197 glyph, so a browser without a fallback font showed a boxed "?" after every label.
const NE_ARROW_SVG=(size='.72em')=>'<svg viewBox="0 0 12 12" width="'+size+'" height="'+size+'" aria-hidden="true" focusable="false" style="overflow:visible"><path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
import {requestHtml,mountRequest} from './station-request.js?v=release-20261219-v1';
import {newHomeHtml,isNewHomeView,newHomeEntryHtml,NEW_HOME_PARAM,NEW_HOME_BASE} from './new-home.js?v=ys-ad-20261224-v6';
import {installMediaLabel} from './media-label.js?v=novis3012';
const OPTION_TITLES_DE=Object.freeze({Size:'Größe',Color:'Farbe',Paper:'Papier',Frame:'Rahmen',Format:'Format'}),OPTION_VALUES_DE=Object.freeze({
 Color:{'Ceramic Red':'Rot','Ceramic Yellow':'Gelb','Ceramic Green':'Grün','Ceramic Blue':'Blau','Ceramic Pink':'Rosa','Ceramic Black':'Schwarz'},
 Size:{'White 11oz Ceramic Mug':'Weiße Keramiktasse, 325 ml'},Frame:{Black:'Schwarz',White:'Weiß','Natural wood':'Naturholz'},
 Format:{'Wood frame A5':'Holzrahmen A5','Light frame':'Leuchtrahmen'}
});
const STORE_BASE_URL=import.meta.url;   // the station list sits next to this module (data/rail-stations.json)
let recommendations,translations,exploreImages,listingOrder=null;
// 19 Dec 2026 (Yusuf: "Başla", first-visit weight): English product and cart pages no longer wait for the German word list (data/de-store.json, 135 KB packed, 1 MB).
// It is read there only when the search box gets focus, for the search count. German pages, ?lang=de, searches and the German cart load it up front as before.
let loadWordsLater=null,wordsLater=null;
const wantWords=()=>{if(!loadWordsLater||wordsLater)return;wordsLater=loadWordsLater().then(j=>{if(j&&typeof j==='object'&&!(translations&&Object.keys(translations).length))translations=j;}).catch(()=>{});};
// Personalised aerial pages (1928, 1979, house poster), 30 Nov 2026, Yusuf: the folded options block had an older, longer label. One word per language, change it here.
export const MORE_OPTIONS_LABEL=Object.freeze({en:'Customise',de:'Anpassen'});
// Size box of those pages (30 Nov 2026): false = the box lists the size only ("30 x 40 cm"; the Add to cart button shows the price). true = "30 x 40 cm · €29.90": the price is added when it is
// first known and then kept (an empty read, e.g. during a Black Friday re-render, never takes it away again), so the text never toggles. One switch, no other code path.
export const SIZE_PRICE_IN_BOX=false;
// The text of one size option. `known` keeps the last real price per size for the life of the box (a Map owned by the select).
export function sizeOptionLabel(size,priceText,known,showPrice=SIZE_PRICE_IN_BOX,scope=''){
 if(!showPrice)return size;
 const price=String(priceText||'').trim(),key=scope+'|'+size;
 if(/\d/.test(price))known?.set(key,price);
 const kept=known?.get(key);
 return kept?`${size} · ${kept}`:size;
}
// The open text of the gift pages and the sayings page (29 Dec 2026, card K181): read with the design files on its own address, so it stands in the first drawing.
// Without the file these pages stay as they were. A visitor who comes by a tap inside the store gets it with one more drawing, unless they already scrolled.
const GUIDE_AT=/^\/(?:de\/)?category\/(?:berlin-posters|berlin-poster|berlin-landmark-posters|berlin-u-bahn-poster|berlin-everyday-posters|berlin-districts-prints|berlin-souvenirs|berlin-mugs|berlin-tote-bags|berlin-clothing|berlin-t-shirts|berlin-hoodies|berliner-sprueche|berlin-gifts|berlin-geschenke|personalised-berlin-prints|berlin-baby-t-shirts)\/?$/,guidePage=()=>typeof location!=='undefined'&&GUIDE_AT.test(String(location.pathname||''));
let categoryGuides=null,guidesLoad=null,guideAsked=false;
const loadGuides=()=>guidesLoad||(guidesLoad=import(new URL('category-guides.js?v=who-270102',import.meta.url).href).then(m=>{categoryGuides=m;},()=>{guidesLoad=null;}));
const guideFile=store=>{
 if(!guidePage())return null;
 if(!categoryGuides&&!guideAsked){guideAsked=true;loadGuides().then(()=>{guideAsked=false;if(categoryGuides&&store.isConnected&&guidePage()&&scrollY<200)store.render();});}
 return categoryGuides;
};
const guideHtml=(store,slug)=>{
 const g=guideFile(store)?.CATEGORY_GUIDES[slug];return g?`<style>${categoryGuides.GUIDE_CSS}</style><div class="cat-guide bw-raw" lang="${g.lang}">${g.html}</div>`:'';
};
// Sort data for store listings (Yusuf, 17 Nov 2026). Built by scripts/store-listing-order.mjs; a missing file keeps the curated order.
// Selections survive Wix replacing the loading element within the same document.
const apparelSelections=new Map();
// Garments whose colour dot was tapped while a colour filter is on: the tap wins over the filter for that card.
const filterColorTaps=new Set();
const HOME_APPAREL=['shirt-berlin-in-pink','shirt-berlin-uhr','hoodie-tempelhof','hoodie-teufelsberg'];
// storefront-element.js asks for these files as soon as it runs; take that answer where there is one (each answer is used once).
function earlyJson(url) {
 const store=globalThis.__bwStoreEarly, hit=store?.[url.href];
 if(hit)delete store[url.href];
 return readStoreJson(url,{},hit);
}
const listingOrderReady=earlyJson(new URL('data/listing-order.json?v=zoom-sort-20261117-v1',import.meta.url)).catch(()=>null).then(j=>{if(j&&Array.isArray(j.popular)&&j.created&&typeof j.created==='object')listingOrder=j;});
// The five shops (26 Dec 2026, Yusuf: every category as a shop of its own). Each one loads on its own address only, together with the design files, so its first drawing is already the shop.
// With ?tab=, ?collection=, ?q=, ?format= or ?view= the same address stays a normal list (storeLanding in js/store-navigation.js holds the rule).
const SHOP_FILES={posters:'shop-posters.js',personal:'shop-personal.js',clothing:'shop-clothing.js',souvenirs:'shop-souvenirs.js',digital:'shop-digital.js',home:'shop-home.js'},SHOP_KEY='?v=home-20261227-v1',SHOP_NEWER={'shop-clothing.js':'?v=facts-261231','shop-posters.js':'?v=facts-261231','shop-personal.js':'?v=facts-261231','shop-souvenirs.js':'?v=facts-261231','shop-home.js':'?v=book-261229','shop-digital.js':'?v=editions-261231'};   // a shop file that changed on its own; the early list in storefront-element.js names the same keys
const SHOP_SLUGS={'berlin-posters':'posters','berlin-poster':'posters','personalised-berlin-prints':'personal','berlin-clothing':'clothing','berlin-souvenirs':'souvenirs','digital-downloads':'digital'};
const SHOP_DEPARTMENTS={posters:'posters',clothing:'clothing',gifts:'souvenirs',explore:'digital'};   // the department pages of 17 Dec 2026; the same table as STORE_DEPARTMENTS in js/store-navigation.js, needed here before that file is read
const shopAt=()=>{
 if(typeof location==='undefined')return '';
 const slug=String(location.pathname||'').match(/^\/(?:de\/)?category\/([a-z0-9-]+)\/?$/)?.[1],q=new URLSearchParams(location.search||'');
 if(!slug||q.has('tab')||q.has('collection')||q.get('q')||q.has('format')||q.has('view'))return '';
 return (slug==='all-products'?SHOP_DEPARTMENTS[q.get('department')]:SHOP_SLUGS[slug])||'';
};
// The front page (27 Dec 2026, Yusuf: "Store anasayfayı da bu iç lplere benzetsek") is such a file too, on its plain address and on ?tab=all, which the store's own "Store" links carry (storeHref). The views that share the address (a station, "New home", the sets, searches and lists) keep their older drawing below.
const homeAt=()=>typeof location!=='undefined'&&/^\/(?:de\/)?category\/all-products\/?$/.test(String(location.pathname||''))&&!/[?&](?:department|tab(?!=all(?:&|$))|collection|q|format|view|bahnliebe|newhome|sets)=/.test(String(location.search||''));
// A shop's file that is lost on the way is asked for again, each time under a new address (a browser can keep a failed module under its first one). `lost` tells the
// page to open without waiting for the later tries: grey cards first, then the shop; after the last lost try the shop opens as a plain list of its products.
const shopPages={},shopLoads={},SHOP_PAUSE=[0,600,2000,5000];
const SHOP_SHELVES={posters:['prints'],personal:['personal-prints','signs','papers'],clothing:['tees','hoodies','baby'],souvenirs:['mugs','totes','calendars'],digital:['audio','guides','missions','virtual','planning','files']};
const loadShop=(id,lost)=>{
 if(shopLoads[id])return shopLoads[id];   // one reading per shop, however often the page is drawn meanwhile
 const file=async name=>{
  for(let round=0;;round++){
   if(round)await new Promise(done=>setTimeout(done,SHOP_PAUSE[round]));
   try{return await import(new URL(name+(SHOP_NEWER[name]||SHOP_KEY)+(round?'&startup-retry='+round:''),import.meta.url).href);}
   catch(error){lost?.();if(round+1>=SHOP_PAUSE.length)throw error;}
  }
 };
 const settle=page=>{if(id!=='home'||!shopPages.home)shopPages[id]=page;};   // a front page that came too late waits for the next visit
 return shopLoads[id]=Promise.all([file(SHOP_FILES[id]),id==='personal'?null:file('shop-kit.js')]).then(([module])=>settle({module}),()=>settle({failed:true}));
};
// The front page waits for its file, the later tries included, but five seconds at most. Then the page of 19 December opens and stays until the next visit: nothing is swapped under somebody who reads.
const HOME_PATIENCE=5000;let homeWait=null;
const homeReady=()=>homeWait||(homeWait=Promise.race([loadShop('home'),new Promise(done=>setTimeout(done,HOME_PATIENCE))]).then(()=>{if(!shopPages.home)shopPages.home={failed:true};}));
// Whether the visitor has scrolled this address by hand: a page that opens at one of its parts then leaves them where they are. (Wix adds ?lang=de after loading, that is no new address.)
// A scroll bar and a tap on the phone's status bar give no event of their own: they show as several steps away from the place the page opened at. A page that Wix builds anew makes one jump.
let scrolledAt='',openedAt=null,steps=0;
const plainAddress=href=>{const u=new URL(href);u.searchParams.delete('lang');return u.pathname+'?'+u.searchParams;},scrolledHere=()=>!!scrolledAt&&plainAddress(scrolledAt)===plainAddress(location.href);
const openAt=(part,below)=>{if(below)part.style.scrollMarginTop=below;part.scrollIntoView({block:'start',behavior:'instant'});openedAt=scrollY;steps=0;},stillThere=()=>openedAt!==null&&Math.abs(scrollY-openedAt)<=120,stationBelow=()=>innerWidth<741?'105px':'62px';
if(typeof document!=='undefined'&&document.addEventListener){
 for(const type of ['wheel','touchmove','keydown'])document.addEventListener(type,()=>{scrolledAt=location.href;},{capture:true,passive:true});
 document.addEventListener('scroll',()=>{if(openedAt!==null&&!stillThere()&&++steps>2){scrolledAt=location.href;openedAt=null;}},{passive:true});
}
// A station tile tapped in the first drawing opens a new document. That page then opens at the station too, as a tap on the finished page does.
let askedStation='';try{askedStation=sessionStorage.getItem('bwHomeStation')||'';sessionStorage.removeItem('bwHomeStation');}catch{}
export const prepareDesign=shareSuccessful(async ()=>{
 const guidesReady=guidePage()?loadGuides():null;
 const shopId=shopAt(),shopReady=homeAt()?homeReady():shopId?new Promise(done=>{loadShop(shopId,done).then(done);}):null;
 const files=['recommendations.json','de-store.json','explore-images.json'];
 // English category browsing does not require the German product dictionary.
 // Keep it for search, products, cart, German-only landings and all German URLs.
 const englishListing=typeof location!=='undefined'&&/^\/category\/(?!berlin-poster\/?$|berlin-geschenke\/?$|berlin-kalender-2027\/?$|berliner-sprueche\/?$)/.test(location.pathname)
  &&new URLSearchParams(location.search).get('lang')!=='de'&&!new URLSearchParams(location.search).get('q');
 const englishPage=typeof location!=='undefined'&&/^\/(?:product-page\/|cart-page(?:\/|$))/.test(location.pathname)&&new URLSearchParams(location.search).get('lang')!=='de'&&!new URLSearchParams(location.search).get('q')&&!(/^\/cart-page/.test(location.pathname)&&(()=>{try{return /"lang":"de"/.test(sessionStorage.getItem('bwYsLastChoice')||'')}catch(e){return true}})());
 const read=file=>earlyJson(new URL('data/'+file+'?v='+(file==='explore-images.json'?'guide4-261231':file==='de-store.json'?'bezirk15-270102-v1':'tree-shelves-20261204-v1'),import.meta.url));
 const data=files.map(file=>(englishListing||englishPage)&&file==='de-store.json'?{}:read(file));
 if(englishPage)loadWordsLater=()=>read('de-store.json');
 [recommendations,translations,exploreImages]=await Promise.all([...data,listingOrderReady,extrasEnabled()?loadExtras():undefined]);
 await shopReady;await guidesReady;
});
export const prepare=prepareDesign();
prepare.catch(()=>{});
// The legacy page has two question groups. Keep every body and legal hook,
// merge their accordions, and retain the contact sentence after the last item.
export function mergeProductQuestions(root) {
 for(const info of root.querySelectorAll('.product-info')) {
  const faq=info.querySelector('.ys-faq'),disclosures=info.querySelector('.disclosures');
  if(!faq||!disclosures)continue;
  const contact=faq.querySelector('.ys-contact');
  const shipping=[...faq.querySelectorAll(':scope > details')].find(d=>d.querySelector('summary')?.textContent.startsWith('Where do you deliver'));
  for(const detail of [...disclosures.querySelectorAll(':scope > details')]) {
   if(shipping&&detail.matches('.delivery-returns')) {
    const body=shipping.querySelector('.details-body');
    for(const child of [...detail.querySelector('.details-body').children]) {
     const exactRepeat=child.matches('p')&&!child.attributes.length&&[...body.children].some(n=>n.outerHTML===child.outerHTML);
     if(!exactRepeat)body.append(child);
    }
    detail.remove();
   }else faq.insertBefore(detail,contact);
  }
  // Attribution and other non-accordion content must remain on the page.
  for(const node of [...disclosures.childNodes])faq.insertBefore(node,contact);
  disclosures.remove();
 }
}
export function syncStoreSeo(store){
 if(typeof document==='undefined')return;
 const q=new URLSearchParams(location.search).get('q');
 const de=!!store.campaignGerman?.();
 const path=String(location.pathname||'').replace(/\/+$/,'');
 const clothingActive=store.context?.mode==='shop'&&store.category==='clothing'&&!q&&!store.landing?.shop;
 const shopDe=!clothingActive&&!store.landing?.shop&&store.context?.mode==='shop'&&de&&path==='/de/category/all-products'&&!q;
 const productDe=store.context?.mode==='product'&&de&&typeof translations!=='undefined'&&!!translations;
 const product=productDe?store.model?.products.find(p=>p.wixProductId===store.productViewId()):null;
 const titleName=product?store.d2product(product).name:'';
 const shopSeo=store.context?.mode==='shop'&&store.landing?.shop&&!q?shopPages[store.landing.shop]?.module?.seo(de):null;
 if(!shopDe&&!shopSeo&&!(productDe&&titleName)){if(store.storeSeoUndo){store.storeSeoUndo();store.storeSeoUndo=null;}return;}
 if(!store.storeSeoUndo){const title=document.title,undo=[];store.storeSeoUndo=()=>{document.title=title;for(const fn of undo.reverse())fn();};store.storeSeoOriginals=undo;}
 const undo=store.storeSeoOriginals;
 const set=(selector,tag,attrs,value,field)=>{
  let node=document.head.querySelector(selector);
  if(!node){node=document.createElement(tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);document.head.append(node);undo.push(()=>node.remove());}
  else if(!node.dataset.storeSeoSaved){const old=node.getAttribute(field);node.dataset.storeSeoSaved='1';undo.push(()=>{if(old===null)node.removeAttribute(field);else node.setAttribute(field,old);delete node.dataset.storeSeoSaved;});}
  node.setAttribute(field,value);
 };
 if(shopDe){
  const title='Berlin-Poster, T-Shirts, Hoodies & Geschenke | Walk of Berlin';
  const description='Berliner Wahrzeichen, alle 12 Bezirke und Geschichten aus Berlin als Poster, T-Shirts, Hoodies, Tassen, Kalender 2027 und personalisierte Geschenke.';
  const canonical='https://www.walkofberlin.com/de/category/all-products';
  const en='https://www.walkofberlin.com/category/all-products';
  document.title=title;
  set('meta[name="description"]','meta',{name:'description'},description,'content');
  set('meta[property="og:title"]','meta',{property:'og:title'},title,'content');
  set('meta[property="og:description"]','meta',{property:'og:description'},description,'content');
  set('meta[property="og:url"]','meta',{property:'og:url'},canonical,'content');
  set('link[rel="canonical"]','link',{rel:'canonical'},canonical,'href');
  for(const lang of ['en','de','x-default'])set(`link[rel="alternate"][hreflang="${lang}"]`,'link',{rel:'alternate',hreflang:lang},lang==='de'?canonical:en,'href');
 }else if(shopSeo){
  document.title=shopSeo.title;
  set('meta[name="description"]','meta',{name:'description'},shopSeo.description,'content');
  set('meta[property="og:title"]','meta',{property:'og:title'},shopSeo.title,'content');
  set('meta[property="og:description"]','meta',{property:'og:description'},shopSeo.description,'content');
  set('meta[property="og:url"]','meta',{property:'og:url'},shopSeo.canonical,'content');
  set('link[rel="canonical"]','link',{rel:'canonical'},shopSeo.canonical,'href');
  // Wix writes en-de and de-de itself; both follow the same two addresses, so the page never names two different ones for a language.
  for(const lang of ['en','de','x-default','en-de','de-de'])if(!lang.endsWith('-de')||document.head.querySelector(`link[hreflang="${lang}"]`))set(`link[rel="alternate"][hreflang="${lang}"]`,'link',{rel:'alternate',hreflang:lang},/^de/.test(lang)?shopSeo.de:shopSeo.en,'href');
  let data=document.head.querySelector('script[data-shop-seo]');
  if(!data){data=document.createElement('script');data.type='application/ld+json';data.dataset.shopSeo='';document.head.append(data);undo.push(()=>data.remove());}
  const text=JSON.stringify(shopPages[store.landing.shop].module.structured(store,store.model,de));if(data.textContent!==text)data.textContent=text;
 }else if(productDe&&titleName){
  const title=`${titleName} | Walk of Berlin`;
  document.title=title;
  set('meta[property="og:title"]','meta',{property:'og:title'},title,'content');
 }
}
export function install(Store,{asset,esc,BW_CHECK_SVG="",BW_CLOSE_SVG="",STORE_LOGO,money,editionHref,isDigital,POSTER_DELIVERY_SHORT,NOTICE_GIFT,cartPageUrl,ysGermanTab}) {
 if(Store.prototype.design2Installed)return;
 const P=Store.prototype,old=Object.fromEntries(['shopbar','langSwitch','card','shop','product','skeletonBar','skeletonCard','skeletonShop','skeletonProduct','render','input','click','change','storeHref','connectedCallback','disconnectedCallback','ensureLink','applyContextCategory','navigateStore','signalReady','showWhenStyled','campaignGerman','landingView'].map(k=>[k,P[k]]));
 P.design2Installed=true;
 // Wix replaces the initial element on hydration. Only carry an explicit
 // home selection across that brief swap, never products or prices.
 let pendingHome;
 const rememberHome=store=>{
  pendingHome={url:location.href,until:Date.now()+30000,group:store.fourGroup,theme:store.homeTheme,type:store.homeType};
 };
 const homePendingLabel=de=>'<p class="home-await bw-raw" role="status">'+(de?'Produkte werden geladen…':'Loading products…')+'</p>';
 const cityKeys=['posters','clothing','gifts','explore'];   // ?department= values of old links; the shops draw these pages since 26 Dec 2026, d2LandingCount still counts them
 const cityHomeUrl=de=>'https://www.walkofberlin.com'+(de?'/de':'')+'/category/all-products';
 const installSections=(()=>{
const groups={"bba9bfd6-3390-420f-9cf9-a4efa9b6567c":["wear","baby","physical"],"2143a977-3655-4197-b705-e963c8ed5307":["wear","baby","physical"],"15fd3eb0-3dae-4a18-bae5-30288670e69c":["wear","baby","physical"],"53dabbb9-e79d-457c-bdd6-aad7fc336e7f":["wear","baby","physical"],"1507157a-30bb-4ffd-90e5-25426a5e8266":["wear","baby","physical"],"66b61948-bcf2-4525-a406-08362d33d0a2":["wear","baby","physical"],"2a58b56a-8bff-4a75-9636-6741ee131e93":["wear","baby","physical"],"67c6d0cc-082c-436f-b0f2-78819591d087":["wear","baby","physical"],"fee98b98-a8f8-4cb6-be44-415225a66d9b":["wear","baby","physical"],"def81afd-f596-4f69-bd84-90cf502538e4":["wear","baby","physical"],"5dc473dc-a7ef-4703-befc-9a2926eeb4dd":["wear","baby","physical"],"21f3229c-4672-4a24-bc2a-055c0cb39174":["wear","baby","physical"],"c25e83ee-a04b-45c3-9915-9dfb5346f29b":["wear","baby","physical"],"b932a33e-9db6-4b2d-99e3-d161a2b929de":["wear","hoodies","physical"],"45a8280e-0f2f-4386-abf2-e8a8138bc4dc":["wear","hoodies","physical"],"ceae3743-8ee1-4e63-ae25-c60a76f1503f":["wear","hoodies","physical"],"179eaf9f-9bbf-4197-b1e9-08e623480575":["wear","hoodies","physical"],"f0d1098c-992f-4ebc-995f-39507dd5fa36":["wear","hoodies","physical"],"1f7c1449-675e-4fd1-aeb9-32209ff26770":["wear","hoodies","physical"],"ffa0510b-5e4c-4d01-b805-b2a054a9c7ef":["wear","hoodies","physical"],"6b99c8cb-512d-4337-9680-e1396ad0c705":["wear","hoodies","physical"],"03e2c3c0-b88e-4549-9edc-44961d467698":["wear","hoodies","physical"],"c0cc5d95-9e4f-42ad-ad2d-627ea47a9e83":["wear","hoodies","physical"],"5fd6a09b-490e-46ec-8a71-7461f6984f41":["wear","hoodies","physical"],"67a01065-9ac7-4869-8962-1d1d114a4cf2":["wear","hoodies","physical"],"c947e4db-d524-4577-b265-7b603316e4f0":["wear","hoodies","physical"],"0180ca5a-fd5d-4553-8c01-128bc1bfa1bc":["wear","hoodies","physical"],"8332d620-4311-4c07-8f5b-7112656b028d":["wear","hoodies","physical"],"610b564d-341f-4127-bc2f-6375c0205003":["wear","hoodies","physical"],"59de9c19-bc45-4056-9446-a250c1341cd7":["wear","hoodies","physical"],"05b617e0-7f7e-47a7-835a-c5fe267b00a4":["wear","hoodies","physical"],"5ec6aaee-6f5d-4e9c-8d20-9872f40b4534":["wear","hoodies","physical"],"f85d3a24-0dfc-4ff8-8ed3-eea7b8e7eee8":["wear","hoodies","physical"],"595b0820-ecba-4560-9646-1111beed9b1a":["wear","hoodies","physical"],"c560e1fa-89ed-4e9c-a245-63051cc08fa6":["wear","hoodies","physical"],"7147b899-e860-4d1d-8e16-dc93a644393f":["wear","hoodies","physical"],"67be4359-ff50-4de3-a6a4-59954ec62c1f":["wear","hoodies","physical"],"5e98f27e-2d27-4461-8ee2-734e73bcee8e":["wear","hoodies","physical"],"b01a9cf1-d970-4dc5-a03c-50b0f93a00cb":["wear","hoodies","physical"],"1cdacce2-33bc-4202-a841-5504f14a077e":["wear","hoodies","physical"],"d0d4e797-61fa-4476-990a-3b7cd14de889":["wear","hoodies","physical"],"a54dd446-4abe-4f2f-9ebe-c3ecfc96bc31":["wear","hoodies","physical"],"ff2f7415-6e80-4925-9255-b16f8392e14f":["wear","hoodies","physical"],"29a9827e-67a4-4a7e-8794-c6ebb65a716c":["wear","hoodies","physical"],"03f4ed01-fab5-4446-9e8f-cdca7e80317d":["wear","hoodies","physical"],"6ecba539-d756-4181-8f66-f680b6d36929":["wear","hoodies","physical"],"783d5296-6ab3-44bb-b2f8-be896f5b7899":["wear","hoodies","physical"],"bcd6e352-e848-4202-8039-5965a9e33e9a":["wear","hoodies","physical"],"7a3d7ddc-6736-4995-85eb-fa66072fb805":["wear","tees","physical"],"b19ee674-2ef2-4313-96a6-8b185e90fc4c":["wear","tees","physical"],"2215895d-8b46-4617-8b95-79ebd1b34e32":["wear","tees","physical"],"6f180d70-366b-4831-8a09-5236520a1051":["wear","tees","physical"],"976e411d-bb30-44c1-a6f4-9d05f5f59e07":["wear","tees","physical"],"7f911817-c413-4ab4-b925-b605ac1dc380":["wear","tees","physical"],"a1de38e7-acec-4602-9292-9681a015ab09":["wear","tees","physical"],"27c518e0-e7e8-4ed8-9257-d88bcf28813e":["wear","tees","physical"],"4050130b-5e00-4cb2-99f5-90181cca1806":["wear","tees","physical"],"2c0932d2-1233-43de-a591-9386224ab038":["wear","tees","physical"],"07e2a2e4-84d9-4853-9521-f06339691506":["wear","tees","physical"],"31ff8ee9-d597-4003-98ad-2cd9b1bc60ec":["wear","tees","physical"],"90896b84-fa3a-42f2-8265-916ac810046b":["wear","tees","physical"],"165ec826-3387-4b65-abb1-39ccd04e3ed5":["wear","tees","physical"],"331eb848-e3d1-4eee-bb52-f26d15bb9061":["wear","tees","physical"],"78a2b015-49e6-4d46-a4a2-9137198f33f1":["wear","tees","physical"],"0e2862e7-d9b0-4f5e-9ac4-7484009add6a":["wear","tees","physical"],"14f414a1-7cae-4004-955c-3ba08f5e677b":["wear","tees","physical"],"553fe9ff-f874-4722-8985-471bd39e4e77":["wear","tees","physical"],"b72387c5-8740-4ed7-bc4c-475eaf622cdc":["wear","tees","physical"],"b4356876-c51f-4612-93da-044bcc8b12d7":["wear","tees","physical"],"059318ae-d56c-4a21-9180-1bdc9d306462":["wear","tees","physical"],"37cd2f1e-c627-4af0-aac3-bff452e3533e":["wear","tees","physical"],"ba835f1d-8021-4b18-b9f0-2f77627a7614":["wear","tees","physical"],"1fbed459-34aa-47b6-a5c1-21db62dd61f8":["wear","tees","physical"],"73efcc9b-5fb1-4bba-a941-9d699d8f9367":["wear","tees","physical"],"fabe2050-b590-40b3-a107-5137d9a900f2":["wear","tees","physical"],"c47cf4e3-5078-49c0-9b26-139fd4f94ca4":["wear","tees","physical"],"4ad91cfb-2480-4332-ac26-f083d71de734":["wear","tees","physical"],"19352c6a-0eb8-4fef-8078-5c5de1eb081f":["wear","tees","physical"],"eb5cc59f-6c39-496a-a6fe-35ec69362082":["wear","tees","physical"],"6f269552-6848-4219-b767-9d5926c964c0":["wear","tees","physical"],"40a73ce4-ea61-4c12-bd58-1e9d953afbb2":["wear","tees","physical"],"c1fd75c0-2988-43bd-852c-50143cdc6f15":["wear","tees","physical"],"f059a071-1f86-4d8f-be41-b2b422f0069e":["wear","tees","physical"],"16c4555b-2fcd-4a48-a57c-c9f56d4cea7b":["wear","tees","physical"],"ext:hidden-berlin-photo-missions":["explore","missions","Harici"],"ext:berlin-trip-planner":["explore","planning","Harici"],"ext:berlin-now-that-you-live-here":["explore","guides","Harici"],"ext:club-night-rescue-plan":["explore","guides","Harici"],"ext:berlin-first-day-rescue-plan":["explore","guides","Harici"],"ext:berlin-landmarks-guide":["explore","guides","Harici"],"ext:berlin-night-in":["explore","virtual","Harici"],"ext:berlin-wall-virtual-tour":["explore","virtual","Harici"],"ext:medieval-berlin-virtual-tour":["explore","virtual","Harici"],"ext:hidden-berlin-virtual-tour":["explore","virtual","Harici"],"ext:berlin-audio-trio-bundle":["explore","audio","Harici"],"ext:death-strip-audio-route":["explore","audio","Harici"],"ext:christmas-markets-mitte-audio-tour":["explore","audio","Harici"],"ext:hidden-berlin-audio-route":["explore","audio","Harici"],"ext:medieval-berlin-audio-tour":["explore","audio","Harici"],"ext:third-reich-berlin-audio-tour":["explore","audio","Harici"],"3decd6d0-aafd-4aa1-bcf0-5a30453c63b3":["gifts","prints","physical"],"37456c3f-6153-4b4f-8f85-e760809bb5e1":["gifts","prints","physical"],"536eecf0-3fb8-4bfd-9a68-9996860f6ea3":["gifts","prints","physical"],"1aa77312-f6c7-4d6e-b309-ef65dc8fcb75":["gifts","prints","physical"],"3a236fae-16fe-495e-8031-0e799c1bbf38":["gifts","prints","physical"],"7c2f473b-ecbd-4a19-9d1f-18a12fa56652":["gifts","prints","physical"],"dc3c8b2c-852a-48ec-aa3f-fa3ad72686e1":["gifts","prints","physical"],"1f9ad3cb-74f8-48ac-ac53-f41e71a09610":["gifts","prints","physical"],"4935fe7a-a33e-42c9-a315-4cb5644395a2":["gifts","prints","physical"],"3040bf5b-72d6-41b1-923b-c82dbdfabbc1":["gifts","prints","physical"],"1e5af6a4-4628-4f6a-adfb-744e2fc2049e":["gifts","prints","physical"],"f7dfe71a-2223-4f7f-be86-00e90d45a153":["gifts","prints","physical"],"3752fbf4-175d-4711-9e84-6d8aa8a85f1c":["gifts","prints","physical"],"3d9ee4d8-cd5a-495e-906d-94f159d949c8":["gifts","prints","physical"],"19ddf759-5d70-4d25-b496-c479c4fd5568":["gifts","prints","physical"],"9afb7ce0-2065-497d-8443-19d1147d687e":["gifts","prints","physical"],"52d20d32-021d-4024-875c-440d29784322":["gifts","prints","physical"],"2156be29-7e90-4ebc-8b1b-c76633ff09e6":["gifts","prints","physical"],"84f02433-e2fb-4e40-98c2-b6cfcc3a551f":["gifts","prints","physical"],"2006359b-930e-4df4-8faa-fb4785e9015a":["gifts","prints","physical"],"3aedfdff-4cfe-4ac1-9893-7bf8f4319052":["gifts","prints","physical"],"065e316b-6066-4e5b-9e98-ade7ec33e696":["gifts","prints","physical"],"e09c84e5-cc48-434d-adc0-e9d9be484689":["gifts","prints","physical"],"e236bbb0-9f06-4921-a535-aa5ad8be3656":["gifts","prints","physical"],"a7ea3f8a-db73-4560-bb54-fdb67e46fbbc":["gifts","prints","physical"],"ac77d226-ca62-4a76-a745-08e085862523":["gifts","prints","physical"],"ce873d7b-284a-47ca-93a3-30675a0b77d4":["gifts","prints","physical"],"eb528417-cda2-4e2d-a46e-00ddd582213e":["gifts","prints","physical"],"3ec962f4-b4a5-4cb1-858c-ddfc9af1c10d":["gifts","prints","physical"],"612f4241-e95e-4984-96b8-4ef48d9923ea":["gifts","prints","physical"],"ef062074-bbab-4a5e-b73e-229ff354d769":["gifts","prints","physical"],"3f54173e-df8a-4de3-ba9b-5e2fb29bc3eb":["gifts","prints","physical"],"49b55612-78c3-4ae9-a449-daa94bee16e2":["gifts","prints","physical"],"6722fada-c4d9-4ac0-ab8a-6e2c6e911823":["gifts","prints","physical"],"5d4474b8-8ad7-40a4-8005-7a73579adb75":["gifts","prints","physical"],"788fa678-c3ce-494e-b7a5-6e923a5d4637":["gifts","prints","physical"],"8a4fc4d9-76f1-4cd1-a4cd-ea6d20190157":["gifts","prints","physical"],"1016e56b-e167-478a-b114-d036e7da40c3":["gifts","prints","physical"],"b8a29704-0786-40c4-aa61-aa0e06583536":["gifts","prints","physical"],"9ed3ca8a-f262-48eb-978b-c40f1b46a984":["gifts","prints","physical"],"63a4a738-87a6-4ca5-966b-3faee17d0722":["gifts","prints","physical"],"7665157c-568e-459d-b4d8-fc7dd4148060":["gifts","prints","physical"],"cd3b2f77-7311-4ba2-ba3e-ca5f80fb2665":["gifts","prints","physical"],"368cfc38-c970-4c71-9ace-1f999e922213":["gifts","prints","physical"],"876c210a-788e-491f-930a-7602b9d3d0bf":["gifts","prints","physical"],"78a644e1-00f3-44e4-8f1f-ea3092085637":["gifts","prints","physical"],"963dbf53-f03b-449b-b52c-ae75bdacd1e6":["gifts","prints","physical"],"f2c0c374-5e5e-4ec2-b6f0-7775331b3d66":["gifts","prints","physical"],"b35df559-a0f9-407c-859a-ca2a4176b6df":["gifts","prints","physical"],"a9fd57b3-ea60-4f4a-a8bf-07e6dc7e774f":["gifts","prints","physical"],"3060a10e-6c2a-48f0-87c4-70707de56ca9":["gifts","prints","physical"],"f43b6ad7-a7ee-4df6-bedb-591d934c6f96":["gifts","prints","physical"],"21ad834a-4a86-4135-a43f-fc940896fe0a":["gifts","prints","physical"],"ed3108d5-120e-4145-b998-d4277ebc9ca9":["gifts","prints","physical"],"db5d95e1-c762-4da9-81e4-40e8e8b2a3d4":["gifts","prints","physical"],"b16be611-bff7-4fce-93b7-2eb2345a9020":["gifts","prints","physical"],"b0e49888-d1b1-4bc3-be8d-e827b3ca57a9":["gifts","prints","physical"],"4be10620-241f-4b76-9be1-2d5100730374":["gifts","prints","physical"],"b75a9e57-d01e-4828-8743-14185be8fd34":["gifts","prints","physical"],"54340232-e832-487c-879f-f90c5b55addf":["gifts","prints","physical"],"ca508c16-df9a-46a7-b92a-303b90c4c2bc":["gifts","prints","physical"],"33aa9cfb-3abb-4e8c-87ae-aff47e2586bb":["gifts","prints","physical"],"79862e25-1921-4e8f-9ae8-1334ae133a7e":["gifts","prints","physical"],"765cb574-8ed2-4149-b6da-7cbc1955958f":["gifts","prints","physical"],"081d0dfb-3e49-4b27-8cd6-104dd88b695b":["gifts","prints","physical"],"d395c2ae-ccf5-454d-a00f-33f1f06a16d5":["gifts","prints","physical"],"bf9e1d17-a768-4a18-a6e7-89567d31fca8":["gifts","prints","physical"],"08a254a1-9cdb-4cb0-9c0c-098409bcf230":["gifts","prints","physical"],"0354f523-ff49-4b73-b5b9-01c1215a1b20":["gifts","prints","physical"],"53bdf281-5909-4785-b1a7-5e5d3dabcc62":["gifts","prints","physical"],"84dfa699-71c7-45b8-8088-4387f0b65289":["gifts","prints","physical"],"13221f90-3735-40dc-9cdc-79638d237411":["gifts","prints","physical"],"f00ec7b9-f51d-4602-9a14-250fae7bd563":["gifts","prints","physical"],"6d961197-0a9f-476e-8265-d70d4aee7c65":["gifts","prints","physical"],"e63c5403-ab00-453c-9969-95eb8ff3046c":["gifts","prints","physical"],"92b66616-e550-4fe2-b267-8193d0e63603":["gifts","prints","physical"],"bff3fa49-832f-4044-9175-08a60e0f4137":["gifts","prints","physical"],"6d1a4a4d-b804-45c5-8858-698627e21791":["gifts","prints","physical"],"f62a88e8-3ad0-4424-a83f-2c40c2f78360":["gifts","prints","physical"],"bc489d9d-0d8e-4520-8ae5-14aa1b4c1c3a":["gifts","prints","physical"],"69d12671-9896-46eb-acc8-8f398a1938c3":["gifts","prints","physical"],"24702a8b-b79a-412b-9db7-e36954e40f62":["gifts","prints","physical"],"d8f0b964-aac9-48d2-a69d-93fb3cc1280d":["gifts","prints","physical"],"8e2956c5-74e6-440e-b4c3-6cf0a3df23f2":["gifts","prints","physical"],"48fd50dd-1a5c-4867-b289-620980283cbc":["gifts","prints","physical"],"01eb3a93-8d93-41dd-a786-7d730bb2f976":["gifts","prints","physical"],"39f091f3-a907-4634-8249-096a097cfbeb":["gifts","prints","physical"],"3432e54a-14f5-4d57-97dc-12889399cbb5":["gifts","prints","physical"],"b681965b-308b-445f-bb89-b16b08ebb8ca":["gifts","prints","physical"],"d96734fa-ec60-4e0a-9f38-c59ae8459f0a":["gifts","prints","physical"],"ed545698-4cbc-41dc-8f0d-5fb0a335d70d":["gifts","prints","physical"],"08c22a8d-bc0a-4fb6-a57b-b37c59785e98":["gifts","prints","physical"],"65587cf3-a81d-441a-84ab-f140888fd431":["gifts","prints","physical"],"777b70f1-3d7f-4286-a73a-25f5858721c1":["gifts","prints","physical"],"d035e581-eaaf-4ee1-a16a-4c76c106029b":["gifts","prints","physical"],"075fc392-c6af-4497-bf2e-9e911809ed99":["gifts","prints","physical"],"ac0fef58-8a16-49be-a858-9ac8867e16d7":["gifts","prints","physical"],"8ef303ef-7e6e-4d0b-829f-bc11a48febb2":["gifts","prints","physical"],"62001c29-9901-4616-ab03-002fbd7a2910":["gifts","prints","physical"],"51521a23-5d4c-43a7-aca7-62c174da77ee":["gifts","prints","physical"],"45b65a32-76e5-42c7-a4ba-c482d3a955ea":["gifts","prints","physical"],"76898232-91ee-45fb-83fd-f8377ba54610":["gifts","prints","physical"],"ac249468-9de5-4969-9ec3-fe70b98a97c1":["gifts","prints","physical"],"4a3d2749-510e-49e0-b6d4-8ef7056d7a6a":["gifts","prints","physical"],"678c8523-6380-49a3-aafd-dab48f9dfe64":["gifts","prints","physical"],"3204f8c0-8537-4721-88a2-dff050aa0e3b":["gifts","mugs","physical"],"0a83a6d2-d6b8-49d1-9480-d4cce0da9f33":["gifts","mugs","physical"],"33104f0a-c50e-43d7-80cf-46bd31ff3e05":["gifts","mugs","physical"],"3f78879e-09ce-4abc-bca6-83cd8ed96ad0":["gifts","mugs","physical"],"27ba7fee-2c7e-4d21-b954-92f6baa083e6":["gifts","mugs","physical"],"eb49d369-615f-4dcb-91d0-fcacae8214ca":["gifts","mugs","physical"],"d22a506c-105c-49ef-88f6-2f3dcb8a734c":["gifts","mugs","physical"],"ff7b8be0-7c46-451b-909d-02942464d52c":["gifts","mugs","physical"],"b1c7f33c-1070-4ad3-8fa4-42b8b0be058d":["gifts","mugs","physical"],"4a41e520-01f6-480f-a9b8-2850074da9fd":["gifts","mugs","physical"],"315bc374-5359-4aa6-a674-0e2486dd569e":["gifts","mugs","physical"],"4b78ef8c-c2b9-4c8c-a1b2-f70f2e9c0fb9":["gifts","mugs","physical"],"76105947-bdd3-40fb-ab7f-e042501e8a5f":["gifts","mugs","physical"],"b23bdba8-e2d6-41ef-89dc-065e6fc340f2":["gifts","mugs","physical"],"e59d4dd5-1915-49a4-ac40-1401d4de2a98":["gifts","mugs","physical"],"9de4fc5c-cf8f-4560-aa4a-7c003b83776e":["gifts","mugs","physical"],"8af15519-5188-4dd1-9714-3797c28761ab":["gifts","mugs","physical"],"8022f602-c244-954d-7744-b56ce8a9a71d":["gifts","calendars","digital"],"54584152-d3f1-4197-86e0-1c4c99ba5ccf":["gifts","calendars","physical"],"a1bcdfc5-44cf-4126-b477-4342e9267429":["gifts","totes","physical"],"92b79915-b3df-422e-a13e-3015382861dd":["gifts","totes","physical"],"b6dfdf2c-cd64-46f8-8bfc-cda5368afba2":["gifts","totes","physical"],"d3837204-37f0-48c9-8e1a-7b8982673cb3":["gifts","totes","physical"],"178ef370-8777-4478-81bf-acbf9b73eb23":["gifts","totes","physical"],"422542a2-7e12-43ad-909a-bd2585508fa4":["gifts","totes","physical"],"3d965298-8d5b-42df-83d4-4d39203d7f22":["gifts","totes","physical"],"3ce476b1-9e3b-4a25-9673-91dd9fff5a67":["gifts","totes","physical"],"5fa821fc-b47f-419d-966f-36c40c0fa678":["gifts","totes","physical"],"0a2ebedf-205a-4531-a6f8-3f4fe918ef85":["gifts","totes","physical"],"762393af-4dac-43a8-b2b4-f3d257e9d4f6":["gifts","totes","physical"],"cdd7fbf3-2b1d-41de-84b3-d37beee82787":["gifts","totes","physical"],"177b9ae9-06a9-4b4d-a670-7dd18689a51a":["gifts","totes","physical"],"bea51a7c-c3f3-fcd5-907b-4223d65e936b":["gifts","files","digital"],"15fc3a07-27bd-2013-839f-9751c8d01d93":["gifts","files","digital"],"48be1058-a606-6961-e9fa-4d3d92a72713":["gifts","files","digital"],"690ab195-e08f-80d1-31e8-eb73b33e0758":["gifts","files","digital"],"89b2e91d-9f9f-e6af-175a-b305f8f0ccdb":["gifts","files","digital"],"483bac55-ff62-556b-09d2-e50c9a33749d":["gifts","files","digital"],"8ee6f556-55e6-6c46-8035-98eab94f526f":["gifts","files","digital"],"8ec98cfc-353c-dfd7-7865-cb42ca31fb30":["gifts","files","digital"],"d61cd54b-af7a-e10e-731c-fb71ebba9b82":["gifts","files","digital"],"8fa21ca6-39a9-146c-209a-0cb7de8e0853":["gifts","files","digital"],"b4759f68-7121-8cec-9bd9-88676849c41c":["gifts","files","digital"],"e4e7e498-0734-f0c8-16c2-f1664489fb11":["gifts","files","digital"],"aec7c580-f556-adcd-f1e6-e49fa1e05026":["gifts","files","digital"],"ed6f94a6-b06d-b045-92b8-35b4e59c9771":["gifts","files","digital"],"d00ef91a-2015-2bad-a728-4f719c80d8df":["gifts","files","digital"],"bf9a00ff-c6b4-a8a8-d263-93645924a2bc":["gifts","files","digital"],"636478eb-9f1c-2149-065a-67238a6b7817":["gifts","files","digital"],"54393e50-1970-466c-a437-ecda2a2954a8":["gifts","files","digital"],"62bce0f4-f82b-25c5-af0b-867438d5d7bc":["gifts","files","digital"],"8c444df7-5283-0a63-adcd-402ab35e0474":["gifts","files","digital"],"52c127de-fc06-b40f-3f5e-e33305924ae6":["gifts","files","digital"],"aa39bafc-c9da-f732-1416-5d7d00cdf215":["gifts","files","digital"],"d5850545-47f0-e05d-066c-5da5667fe4a9":["gifts","files","digital"],"0b292e54-c1de-1fc5-6075-080c9a1dc3ed":["gifts","files","digital"],"d7a9d281-eef3-db2c-c0d1-cdaf18201456":["gifts","files","digital"],"370721da-165b-5a4a-bd27-5e9693cd442c":["gifts","files","digital"],"6cdf500f-6367-381f-faf1-6ab67c216e3e":["gifts","files","digital"],"787bc5f1-8dbe-09c7-7c64-6c8614b11001":["gifts","files","digital"],"90039ae1-d2f6-7ea7-5154-fabbfab2a9e7":["gifts","files","digital"],"5de23d66-1570-9111-f62c-a5854b79ca5d":["gifts","files","digital"],"39d13cb5-3a4d-c52f-0803-b2b48763873f":["gifts","files","digital"],"37fafd04-bf6d-4175-7f07-ec0b47bb46b3":["gifts","files","digital"],"035021b9-988d-08de-c938-6ea8fb3d135b":["gifts","files","digital"],"55f07a7d-f522-8eb1-1630-c7a541e25adb":["gifts","files","digital"],"5f2d63f9-ecef-7fd3-ed24-e6931d88be22":["gifts","files","digital"],"249031ee-b803-44ab-cce0-2402d42d5eaa":["gifts","files","digital"],"55856388-e455-4e1c-648f-39fbc5207b4b":["gifts","files","digital"],"13b87605-13e7-52c5-9675-5a4618cd2047":["gifts","files","digital"],"e28d3607-8429-8fc8-e670-e75747e6fee0":["gifts","files","digital"],"587ee282-0b93-22f6-69fc-bf34d46f23aa":["gifts","files","digital"],"c9745096-1e42-6e82-ea18-621a79f05c33":["gifts","files","digital"],"a1b5950b-1849-e3a7-4078-7eae09e1ddfe":["gifts","files","digital"],"05afa86e-6862-fbde-4035-3abc3f4f9902":["gifts","files","digital"],"ee69ccf1-f5ac-288b-bdab-f25ecdec8674":["gifts","files","digital"],"2b65c7f1-e2aa-0cd9-e672-02340df5a8af":["gifts","files","digital"],"e9aa01fa-cda4-549a-9bbf-5399e571f380":["gifts","files","digital"],"a2ea2403-34ae-052b-4320-287b1b19db8c":["gifts","files","digital"],"17ea71bb-b94f-137b-8e18-ecb741a08d3c":["gifts","files","digital"],"9b6730fb-aa0f-9b20-b820-c9501d37f4f8":["gifts","files","digital"],"3eff5963-0bde-2d0e-6013-da58ee1c44e4":["gifts","files","digital"],"223eeefa-e954-5cf8-8172-d14fcb4705fd":["gifts","files","digital"],"98cae17e-2ca4-2a63-02e6-02f4862fc06d":["gifts","files","digital"],"76f1bd54-1253-5d1e-03ae-a77d98cc15de":["gifts","files","digital"],"684163ce-2c25-f8a9-9c7f-80a7f3038e05":["gifts","files","digital"],"3d83d0fd-d03d-ba85-583d-60df20bfdf4b":["gifts","files","digital"],"8785ffc0-266c-51e2-90ed-f1812fff39d2":["gifts","files","digital"],"59d0c49f-bbe9-e936-85f5-34de5de1709d":["gifts","files","digital"],"3e6a5a7e-eafd-51da-65dc-6bcb5a0165d8":["gifts","files","digital"],"f0ee1b68-5332-e31e-18a1-dfb0015fbe48":["gifts","files","digital"],"d49e53dc-69f9-c5f3-ab11-999827699ecc":["gifts","files","digital"],"dac91255-469c-5e8d-26ae-e7df2a7af794":["gifts","files","digital"],"71614b86-56e8-02b2-840d-43a09de3f883":["gifts","files","digital"],"df18ab5c-9483-7b3b-f288-73eb00868595":["gifts","files","digital"],"3fd4ce1b-44c0-9c56-3fee-0220c668e177":["gifts","files","digital"],"ef0814ac-7264-c7f1-19e9-d8d42d04c42c":["gifts","files","digital"],"fe9bbb4c-5c9d-7984-787e-ce02a29adeb4":["gifts","files","digital"],"7a64328a-e189-7411-190e-99f3ce8fa9b9":["gifts","files","digital"],"9f319031-42a7-5411-ea5b-7b95d9b2250f":["gifts","files","digital"],"3e0f81ad-9709-da47-cfd4-c543bedf2ff7":["gifts","files","digital"],"bab5589e-cc13-57b0-921f-c192c7ebd2c5":["gifts","files","digital"],"1c6745e0-dfef-af13-3791-8bb8313ee15e":["gifts","files","digital"],"d302f343-cf9f-233f-58fe-f2ef4fb3d9d0":["gifts","files","digital"],"f604804a-247f-b64e-bd1c-2c6839e06254":["gifts","files","digital"],"ab0842e0-aa33-97c2-64aa-27367d6c15e0":["gifts","files","digital"],"5d1624a6-5571-e5b4-b0ab-f97f067fb270":["gifts","files","digital"],"8ceab74c-02da-dc40-e083-d219d9879e7a":["gifts","files","digital"],"3670efb9-ec6e-9cc8-e32b-85c11349f5a8":["gifts","files","digital"],"2c714cef-cc9b-4241-e9c2-8c1f332dfc03":["gifts","files","digital"],"90a93e63-df98-371a-2df2-e787e129bfa9":["gifts","files","digital"],"e7e37b6f-1334-1de8-b9e8-aaef0a30ce64":["gifts","files","digital"],"004badf9-5cbb-d2e3-fa42-1a6a9ce6c654":["gifts","files","digital"],"4f2d9d97-1eed-5869-8c3c-471409eaa2f5":["gifts","files","digital"],"0b3e173f-b8b6-4873-07e4-a257f78af882":["gifts","files","digital"],"ebdf7d90-36a2-69cb-12ec-353077e0fc2e":["gifts","files","digital"],"20bef6b9-d825-f5d8-cd29-b45b0eddd57c":["gifts","files","digital"],"d4b3ed35-6f67-ebf2-01a6-8896692c1d26":["gifts","files","digital"],"77c89873-6ece-ec49-5444-2acf29cc85e1":["gifts","files","digital"],"2149e001-c835-73b9-1bfd-c087d48c625e":["gifts","files","digital"],"77d4a24b-a6ab-9481-e6ff-ca015fe6192d":["gifts","files","digital"],"32880d41-c5ed-4aea-e363-dcc8ee7a9305":["gifts","files","digital"],"9b072e24-aaca-bb16-ce3b-7d60f8bcf1a6":["gifts","files","digital"],"b64d22c9-2596-8feb-87e2-b1d2beec3cc9":["gifts","files","digital"],"f585b76c-981f-f7ef-13b2-bfb44c266cf0":["gifts","files","digital"],"081db4b6-07d0-1280-5352-e21dd787d0e5":["gifts","files","digital"],"29243c17-8df6-40e2-fbc0-1e5d33a1ecd3":["gifts","files","digital"],"bfcbcb8b-3075-2ba8-76b2-7b8c5ff0bd76":["gifts","files","digital"],"3ca75d71-e552-6bfd-ed07-bddc4c3a1416":["gifts","files","digital"],"261fd171-35b4-3188-65e3-9b75a62515e3":["gifts","files","digital"],"bd1697e9-3bc4-a234-17f7-a49af527e71b":["gifts","files","digital"],"fc19d527-80fa-ecb0-7bce-683ef13011d0":["gifts","files","digital"],"2b5fb760-eed6-2c7f-638f-fa2c45532c20":["gifts","files","digital"],"ed0a5beb-cd22-ae76-453d-fe51868600e3":["gifts","files","digital"],"28159971-ea62-eb7b-3fa2-d8d6ded8837e":["gifts","files","digital"],"181b85b2-0bfb-d1e1-71ea-ed2fe42aa0d1":["gifts","files","digital"],"73a6b49e-0435-da63-feb5-ad09d92e86b0":["gifts","files","digital"],"d19175a9-aeb2-2463-9c91-155264c58f94":["gifts","files","digital"],"5dd85732-cef6-2d4f-5d0e-cda0b15c67b4":["gifts","files","digital"],"fae4afa8-e3cf-e20c-57b3-c1de44875800":["gifts","files","digital"],"cc2e2464-61a1-b1e7-3f70-8cad2bdefa9e":["gifts","files","digital"],"b965e7a4-fc1f-8ab3-d680-7d6e15de1f5f":["gifts","files","digital"],"aa559932-8166-dfa1-0bf1-98971df5373d":["gifts","files","digital"],"61937fcc-1eff-3f6e-d5f9-7336dc87d3cc":["gifts","files","digital"],"1a6f46e4-abbf-d60e-35ca-e8bae2802879":["gifts","files","digital"],"1c6b96ce-d0dc-89a1-ca8e-21c85bb0e53e":["gifts","files","digital"],"84e7492d-e5c4-6637-4ce0-2b76e3ef005d":["gifts","files","digital"],"4507fae6-3d8b-6a79-7ab0-b3b010908cc0":["gifts","files","digital"],"779f3d9f-bca0-86ac-0ad1-75299ca1c8a4":["gifts","files","digital"],"c86baec7-48ed-32d1-d8b0-a8d46c27bcc0":["gifts","files","digital"],"cf246e8e-f5a6-10fc-0c07-659ea901d0d7":["gifts","files","digital"],"2bddb91c-7218-f0fa-279e-22b097b48407":["gifts","files","digital"],"e25e176e-e5b5-0dba-242a-2b3a78a58719":["gifts","files","digital"],"ae584657-fa80-a31f-894f-ee2f90096027":["gifts","files","digital"],"a22bddc7-3731-1482-aad9-4d85995522ac":["gifts","files","digital"],"8df4e292-d1af-5841-ae3a-aaf48bee4779":["gifts","files","digital"],"42bac8cd-a8a9-bdf9-c858-1edbd30ace60":["gifts","files","digital"],"52a1be10-4383-f2c5-6be8-7eac2fe5c11f":["gifts","files","digital"],"2fa81547-3fe5-2e27-f159-1832e962fcfe":["gifts","files","digital"],"1b022358-bcd0-3745-c986-1f03cdd3b0da":["gifts","files","digital"],"d4539af9-3a96-a0e3-5cbd-97f7bf5146c5":["gifts","files","digital"],"cece05f1-8b5b-ce12-3d60-5e6b963225b4":["gifts","files","digital"],"390f42f2-03e6-670a-7018-861ba3382b94":["gifts","files","digital"],"77a8ba1c-92d2-088b-5048-44dc60a240f5":["gifts","files","digital"],"fe07550b-11f4-24fd-6ad7-8b6a15c66bbd":["gifts","files","digital"],"113e5031-b177-19e2-19dd-720e1dfe6c1e":["gifts","files","digital"],"dce0ae82-59de-3672-4fb2-d16375ad6aef":["gifts","files","digital"],"ae3fda47-c3aa-ad64-2134-0307dc0510e4":["gifts","files","digital"],"cada2892-2286-d52d-f313-650c3719b0c7":["gifts","files","digital"],"689bb424-5b55-721a-245b-149d160a6b29":["gifts","files","digital"],"09d99895-be23-2dc4-5c9b-a577b8ee9abc":["gifts","files","digital"],"19c6ce43-c5e5-fde4-9046-c6165d4a9c26":["gifts","files","digital"],"c5596e7b-07e7-94ab-9961-df5f5dac3113":["gifts","files","digital"],"cc308541-6743-9407-15a2-edad27318ffd":["gifts","files","digital"],"8d167479-5cdc-8384-fe89-c59f3bd2afc1":["gifts","files","digital"],"9d37b821-13a5-43b4-6e31-536c1805ba1a":["gifts","files","digital"],"0d8ce219-578e-8143-0086-77105e92c322":["gifts","files","digital"],"5ad8b924-c473-24a7-e68b-8b8a3e395b80":["gifts","files","digital"],"69fabc6e-f2fb-e0e9-67dc-cef78cffc44d":["gifts","files","digital"],"8566a144-d13c-ab44-f73b-0aba7fedbfd5":["gifts","files","digital"],"ext:newspaper-big-day":["personal","papers","Harici"],"ext:newspaper-first-day":["personal","papers","Harici"],"ext:newspaper-birthday":["personal","papers","Harici"],"ext:newspaper-last-day":["personal","papers","Harici"],"f06ca073-474d-887d-9e7a-9d110c5ebb31":["personal","gift-cards","digital"],"63dbf359-73aa-4053-049d-f07048f1bc3d":["personal","gift-cards","digital"],"25bc8435-341a-4abf-8341-ca64dfbe1b75":["personal","personal-prints","physical"],"25958058-efb1-4304-b996-91a39bc30ccf":["personal","personal-prints","physical"],"6cf293bb-ae66-4cc0-a028-e6c08a15b325":["personal","personal-prints","physical"],"33c1b670-fadc-4bcf-a1a5-82cc14b668ea":["personal","personal-prints","physical"],"8aaf5412-7f21-42c7-acfb-85dd8417d68c":["personal","personal-prints","physical"],"1ee96867-9969-4bf4-ace5-8807b8b7362d":["personal","personal-prints","physical"],"0f55e7a9-de79-436e-8b57-bc5c8f2e1892":["personal","personal-prints","physical"],"c438afb4-ad5d-4e9e-a2b3-280c29eb80de":["personal","personal-prints","physical"],"923c7a4c-93fe-460a-8e53-1ef546906021":["personal","personal-prints","physical"],"47769d05-a3fa-4e22-8b0b-ae9cd3cc67e3":["personal","signs","physical"],"b3c2b661-a6cd-46a5-b636-c780d7413793":["gifts","totes","physical"],"fac1649f-51d3-43cf-b91c-cf082349499c":["wear","tees","physical"],"ed2b8215-b3ef-41ba-8e20-235adca8e65c":["gifts","totes","physical"],"7dd22851-0abd-4e48-b68d-009a9ff6dccd":["wear","tees","physical"],"290a4ce2-28da-4a26-bf28-c50fea02113a":["wear","tees","physical"],"b54c482e-d10c-4f17-a8d9-e0a43dc424a0":["wear","hoodies","physical"],"958159e0-f5ce-4614-822f-b8615c664a45":["personal","personal-prints","physical"]}
const links={"pr-zurueckbleiben-alexanderplatz":"mug-zurueckbleiben-alexanderplatz","mug-zurueckbleiben-alexanderplatz":"pr-zurueckbleiben-alexanderplatz","pr-zurueckbleiben-wittenbergplatz":"mug-zurueckbleiben-wittenbergplatz","mug-zurueckbleiben-wittenbergplatz":"pr-zurueckbleiben-wittenbergplatz","pr-zurueckbleiben-kleistpark":"mug-zurueckbleiben-kleistpark","mug-zurueckbleiben-kleistpark":"pr-zurueckbleiben-kleistpark","pr-landwehrkanal-feierabend":"mug-landwehrkanal","shirt-mauerpark-seite-b-premium":"mug-mauerpark","tote-spaeti-nur-kurz":"shirt-spaeti-premium","mug-tempelhofer-feld-gegenwind":"tote-tempelhofer-feld","shirt-currywurst-classic":"shirt-doner-bear-eating-classic","shirt-doner-bear-eating-classic":"shirt-currywurst-classic","shirt-spaeti-premium":"shirt-mit-karte-bitte-premium","ys":"mug-berlin-1928-heute","mug-berlin-1928-heute":"ys","shirt-nachtbus-0247-premium":"mug-berlin-bei-nacht","mug-berlin-bei-nacht":"shirt-nachtbus-0247-premium","tote-ein-bund-berlin":"mug-berliner-wochenmarkt","mug-berliner-wochenmarkt":"tote-ein-bund-berlin","shirt-bitte-drei-punkte-classic":"tote-zurueckbleiben-drei-punkte","shirt-bitte-drei-punkte-premium":"tote-zurueckbleiben-drei-punkte","hoodie-bitte-drei-punkte-sf500":"tote-zurueckbleiben-drei-punkte","tote-zurueckbleiben-drei-punkte":"mug-zurueckbleiben-alexanderplatz"}


const sections=[
 ['personal','Personalised Berlin','Berlin personalisieren','Your address, your story','Deine Adresse, deine Geschichte',['ys','strasse3d','my-line','yszuhause','berlin-tree-poster','np-birthday','berlin-street-sign','ys1979','yshouse']],
 ['gifts','Gifts & prints','Geschenke & Drucke','For home or on the go','Für zu Hause und unterwegs',['tote-ein-bund-berlin','my-line','tote-zurueckbleiben-drei-punkte','mug-berliner-wochenmarkt','pr-landwehrkanal-feierabend','mug-zurueckbleiben-alexanderplatz','mug-berlin-bei-nacht','dl-landwehrkanal-feierabend']],
 ['wear','Berlin clothing','Berlin zum Anziehen','T-shirts, hoodies and baby tees','Shirts, Hoodies und Baby-T‑Shirts',['shirt-nachtbus-0247-premium','shirt-bitte-drei-punkte-classic','hoodie-bitte-drei-punkte-sf500','shirt-mauerpark-seite-b-premium','hoodie-berlin-uhr-sf500','shirt-currywurst-classic']],
 ['explore','Explore Berlin','Berlin entdecken','Audio walks, guides and virtual tours','Audiotouren, Reiseführer und virtuelle Touren',['gd-photo','au-wall','gd-trip-planner','gd-landmarks','gd-hidden-virtual','gd-medieval-virtual','au-hidden']]
]
const shelves={
 'personal-prints':['Personalised prints','Persönliche Drucke'],papers:['Newspapers','Zeitungen'],'gift-cards':['Vouchers','Gutscheine'],signs:['Street signs','Straßenschilder'],
 prints:['Art prints','Kunstdrucke'],mugs:['Mugs','Tassen'],totes:['Tote bags','Stofftaschen'],files:['Printable posters','Poster zum Ausdrucken'],calendars:['Calendars','Kalender'],
 tees:['T-shirts','T-Shirts'],hoodies:['Hoodies','Hoodies'],baby:['Baby tees','Baby-T‑Shirts'],
 audio:['Audio walks','Audiotouren'],guides:['Guides','Reiseführer'],virtual:['Virtual tours','Virtuelle Touren'],planning:['Trip planner','Reiseplaner'],missions:['Photo missions','Fotomissionen']
}
const key=p=>p.wixProductId||('ext:'+p.externalSourceKey)
const live=p=>!!(p&&p.image&&p.enabled!==false&&p.status==='available'&&p.inStock===true&&p.currency==='EUR'&&Number.isSafeInteger(p.priceCents)&&(p.priceCents>0||p.priceCents===0&&p.source==='external'&&p.id==='gd-trip-planner'&&p.productUrl==='https://www.walkofberlin.com/berlin-trip-planner')&&(/^https:\/\/(www\.)?walkofberlin\.com\//.test(p.productUrl)||p.source==='external'&&groups[key(p)]?.[1]==='papers'&&p.productUrl.startsWith('https://editions.walkofberlin.com/')))
const productOk=(p,read)=>{if(!live(p))return false
 if(p.source==='external')return p.approvedForShop===true
 if(p.source!=='wix')return false
 const row=read(p),value=row?.discountedPrice??row?.price
 return row?.visible!==false&&row?.inStock===true&&row.currency==='EUR'&&Number.isFinite(value)&&Math.round(value*100)===p.priceCents&&/^https:\/\/(www\.)?walkofberlin\.com\/(de\/)?product-page\/[^/?#]+/.test(p.productUrl)
}
// The same physical print belongs on both shelves. Keep its canonical group for cart and recommendation logic.
// Use the shop's current clothing filters, including products released after
// the editorial map was written. An unknown filter returns the whole category,
// so never read its rows unless the catalogue confirmed the requested filter.
function clothingGroups(model){
 const wear=new Map();
 for(const [filter,shelf] of [['t-shirts','tees'],['hoodies','hoodies'],['baby-tee','baby']]){
  const view=model.getCategoryView?.('clothing',filter);
  if(view?.selectedFilterId!==filter)continue;
  for(const p of view.products){
   if(p.source!=='wix'||!p.wixProductId||p.approvedForShop!==true||p.nativeProductType==='digital'||!p.fulfilment?.cartEligible)continue;
   if(!wear.has(key(p)))wear.set(key(p),['wear',shelf,'physical']);
  }
 }
 return wear;
}
const departmentGroup=(p,group,wear)=>group==='wear'?wear?.get(key(p)):group==='gifts'&&p.id==='my-line'&&groups[key(p)]?.[1]==='personal-prints'
 ?['gifts','prints','physical']:groups[key(p)]
function departmentItems(products,group,filter,read,wear){
 const definition=sections.find(s=>s[0]===group)
 if(!definition)return []
 const order=definition[5],rank=p=>order.includes(p.id)?order.indexOf(p.id):1e5
 const seen=new Set()
 return products.filter(p=>{
  const id=key(p),pair=departmentGroup(p,group,wear)
  if(p.id==='au-christmas-mitte'&&!filter||pair?.[0]!==group||filter&&pair[1]!==filter||!productOk(p,read)||seen.has(id))return false
  seen.add(id);return true
 }).sort((a,b)=>rank(a)-rank(b))
}
function companion(products,source,read,lines=[],owned=[]){
 if(!source||!productOk(source,read)||source.source!=='wix'||!groups[key(source)])return null
 const skip=new Set([key(source),...lines.map(l=>l.productId),...owned])
 const id=links[source.id],p=products.find(x=>x.id===id)
 if(!id||!p||!groups[key(p)]||skip.has(key(p))||skip.has(p.id)||!productOk(p,read)||p.source!=='wix'||p.unavailable||p.fulfilment?.cartEligible!==true||groups[key(p)][2]!=='physical')return null
 return p
}
// The evergreen entry points do not belong to the November gift promotion.
function evergreen(href){
 if(!href.includes('utm_campaign=gift-week-202611'))return href
 const url=new URL(href,location.href)
 if(url.searchParams.get('utm_campaign')==='gift-week-202611'){
  for(const name of ['utm_source','utm_medium','utm_campaign','utm_content'])url.searchParams.delete(name)
 }
 return url.href
}
function departmentCards(html){
 if(!html.includes('utm_campaign=gift-week-202611'))return html
 const t=document.createElement('template');t.innerHTML=html
 for(const a of t.content.querySelectorAll('a[href*="utm_campaign=gift-week-202611"]'))a.href=evergreen(a.href)
 return t.innerHTML
}
function attach(P,esc,designCards){
 const items=(h,model)=>{
 const pool=new Map(model.products.map(p=>[key(p),p]))
 for(const row of h.d2giftOffers()){
  let u=row.row.productPageUrl;if(typeof u!=='string')continue
  if(u.startsWith('/product-page/'))u='https://www.walkofberlin.com'+u
  pool.set(row.id,{...row.info,source:'wix',wixProductId:row.id,status:'available',inStock:true,priceCents:Math.round(row.price*100),currency:row.row.currency,productUrl:u,action:'view',fulfilment:{cartEligible:true}})
 }
 return [...pool.values()]
 }
 // The four shop fronts share the native catalogue, cart, language and search.
 const cityImg=(key,priority=false,alt='')=>'<img src="'+esc(asset('assets/city-1217/'+key+'.webp'))+'" alt="'+esc(alt)+'" decoding="async" '+(priority?'fetchpriority="high"':'loading="lazy"')+'>';
 // The five shop doors on the store home (26 Dec 2026; four departments before).
 // A menu file from before 26 December can stay in a browser for ten minutes after the release: its two old departments then open the doors of the shops that took their place.
 const OLD_GROUPS={gifts:'souvenirs',explore:'digital'};
 const shopDoors=(store,de)=>store.d2groups().map(g=>({...g,id:OLD_GROUPS[g.id]||g.id})).filter(g=>SHOP_FILES[g.id]).map(g=>'<a data-city-link="'+esc(g.id)+'" href="'+esc(g.href)+'"><div>'+cityImg('door-'+g.id)+'</div><strong>'+esc(g.label)+' <span aria-hidden="true">'+NE_ARROW_SVG()+'</span></strong></a>').join('');
 const cityLink=(url,label)=>'<a class="ci-cta" href="'+esc(url)+'">'+esc(label)+' <span aria-hidden="true">→</span></a>';
 const cityJump=(target,label)=>'<button type="button" class="ci-cta" data-ci-jump="'+target+'">'+esc(label)+' <span aria-hidden="true">→</span></button>';
 const cityRows=(store,model)=>{
  const read=p=>store.d2cardNative(p);
  return items(store,model).filter(p=>productOk(p,read));
 };
 const cityReady=store=>store.catalogue&&!store.d2Loading;
 // The Club Night guide has its own app address. Validate it for storefront
 // eligibility without changing the product or its actual destination.
 const shopCandidate=p=>p?.source==='external'&&/^https:\/\/app\.berlinwalk\.com\/products\/[a-z0-9-]+\/?$/.test(p.productUrl||'')?{...p,productUrl:'https://www.walkofberlin.com/'}:p;
 P.d2themeProducts=function(model){
  // Use the same live Wix checks as the department pages, including their
  // voucher offers. A disabled edition cannot become a design representative.
  const eligible=items(this,model).filter(p=>{
   if(p.source==='external')return p.categoryIds?.some(c=>c==='audio'||c==='guides')&&productOk(shopCandidate(p));
   return p.source==='wix'&&p.fulfilment?.cartEligible===true&&
    (p.approvedForShop===true||p.id==='gift-ys-poster'||p.id==='gift-ys-digital')&&productOk(p,r=>this.d2cardNative(r));
  });
  return designCards(eligible,eligible);
 };
 const cityFmt=(cents,de)=>new Intl.NumberFormat(de?'de-DE':'en-IE',{style:'currency',currency:'EUR'}).format(cents/100);
 const cityProductUrl=(store,p)=>store.d2href(evergreen(p.productUrl));
 const citySets=[
  [0,1,'alex-wittenberg'],[3,5,'kleistpark'],[6,7,'spaeti'],[0,2,'alexanderplatz'],
  [1,3,'wittenberg-kleistpark'],[1,4,'wittenbergplatz'],[0,3,'alex-kleistpark']
 ];
 P.d2landingSets=['all',...citySets.map(s=>s[2])];   // the set values d2LandingCount counts (20 Dec 2026)
 const citySetProducts=['mug-zurueckbleiben-alexanderplatz','mug-zurueckbleiben-wittenbergplatz','pr-zurueckbleiben-alexanderplatz','mug-zurueckbleiben-kleistpark','pr-zurueckbleiben-wittenbergplatz','pr-zurueckbleiben-kleistpark','shirt-spaeti-premium','shirt-mit-karte-bitte-premium'];
 // The sets with a saving at checkout, as data for the shops (26 Dec 2026): {key,kind:'tees'|'mugs'|'poster-mug',a,b,sum,save,total} in cents. A set disappears when a price or the stock changes, like cityPairs below.
 P.d2shopSets=function(model){
  if(!cityReady(this))return [];
  const rows=cityRows(this,model),products=citySetProducts.map(id=>rows.find(p=>p.id===id));
  return citySets.map(([a,b,k])=>{
   const tee=a===6,save=tee?990:390;
   if(![a,b].every(i=>products[i]?.priceCents===(tee?3990:[2,4,5].includes(i)?2990:2190)))return null;
   const sum=products[a].priceCents+products[b].priceCents;
   return {key:k,kind:tee?'tees':b===1||b===3?'mugs':'poster-mug',a:products[a],b:products[b],sum,save,total:sum-save};
  }).filter(Boolean);
 };
 // Native inventory and prices come from cityRows. Only the photography is curated.
 const bhPhotos={
  "pr-zurueckbleiben-alexanderplatz": "https://static.wixstatic.com/media/5a08a3_a41af45c79c74dcd95da4d6b0d648897~mv2.jpg",
  "dl-zurueckbleiben-alexanderplatz": "https://static.wixstatic.com/media/5a08a3_78b045c52b794027bd5c166bb8a2abd1~mv2.jpg",
  "mug-zurueckbleiben-alexanderplatz": "https://static.wixstatic.com/media/5a08a3_51eac50179694d1fa769e5941d134031~mv2.jpg",
  "pr-zurueckbleiben-wittenbergplatz": "https://static.wixstatic.com/media/5a08a3_cd1e1f4434d5461aa1f1668721c44474~mv2.jpg",
  "dl-zurueckbleiben-wittenbergplatz": "https://static.wixstatic.com/media/5a08a3_ceda4a2ab24d4161b6fb26a746b8b98e~mv2.jpg",
  "mug-zurueckbleiben-wittenbergplatz": "https://static.wixstatic.com/media/5a08a3_7bf93131806f4de8b3caefd32481269d~mv2.jpg",
  "pr-zurueckbleiben-kleistpark": "https://static.wixstatic.com/media/5a08a3_4223e73233f945a5be73730c6c990ede~mv2.jpg",
  "dl-zurueckbleiben-kleistpark": "https://static.wixstatic.com/media/5a08a3_5596190cb3fc4eec9bc9baf5ea996a13~mv2.jpg",
  "mug-zurueckbleiben-kleistpark": "https://static.wixstatic.com/media/5a08a3_f6854b660c71426daa2d7787957299bc~mv2.jpg",
  "tote-spaeti-nur-kurz": "https://static.wixstatic.com/media/5a08a3_4d2ad34d563449ada4835809e54cf9a0~mv2.png",
  "shirt-mauerpark-seite-b-premium": "https://static.wixstatic.com/media/5a08a3_07c74d88bcb5445bb3854a4a189e778d~mv2.png",
  "mug-tempelhofer-feld-gegenwind": "https://static.wixstatic.com/media/5a08a3_623d35b0c3ba4fdab86b93bb35fa83e2~mv2.png",
  "pr-landwehrkanal-feierabend": "https://static.wixstatic.com/media/5a08a3_5f8b82a1671044108d57c0be2b884ff0~mv2.jpg"
};
 const bhStops=['Alexanderplatz','Kleistpark','Wittenbergplatz'];
 const bhId=n=>bhStops[n].toLowerCase();
 P.d2landingStops=bhStops.map(s=>s.toLowerCase());   // the station values d2LandingCount counts (20 Dec 2026)
 const bhUrl=(de,n)=>cityHomeUrl(de)+'?bahnliebe='+bhId(n);
 const bhPhoto=(key,mode='lazy')=>'<img alt="" loading="'+mode+'" decoding="async" src="'+esc(bhPhotos[key])+'/v1/fit/w_720,h_780,q_87/file.jpg">';
 // Keep the new collection in one place. The first three designs share the station theme.
 const bhDrop=[
  ['shirt-einsteigen-bitte-premium','Einsteigen, bitte.','ein-1'],
  ['hoodie-weiterfahren-bitte-sf500','Weiterfahren, bitte.','weiter-1'],
  ['shirt-ringbahn-einmal-rum-premium','Ringbahn · Einmal rum.','ring-0'],
  ['shirt-berlin-after-dark-spaeti-premium','Berlin After Dark · Späti','nacht-0'],
  ['shirt-mein-kiez-vorderhaus-hinterhof-premium','Mein Kiez','kiez-0']
 ];
 const bhNewPrints=[
  ['my-line','line','My Line','My Line','Personalised route print','Persönlicher Streckendruck'],
  ['yszuhause','home-map-*','Our Home in Berlin','Unser Zuhause in Berlin','Personalised map print','Persönlicher Kartendruck']
 ];
 // Separate the monthly editorial pick from the nightly 30-day view order.
 const ringId='shirt-ringbahn-einmal-rum-premium';
 P.d2monthId=ringId;   // "Design of the month", also shown in the clothing shop
 function ringFeature(store,find,de){
  const p=find(ringId);if(!p)return '';
  const t=(en,ger)=>de?ger:en;
  const url=cityProductUrl(store,p);
  return '<section class="rb-month bw-raw" data-month="'+ringId+'"><div class="rb-copy"><b>'+t('Design of the month','Design des Monats')+'</b>'+
   '<h2>Ringbahn. <em>Einmal rum.</em></h2><p>'+t('You meant to ride two stops. Then your favourite song came on. By the time the album ends, you’re back where you started.','Du wolltest nur zwei Stationen fahren. Dann kam dein Lieblingslied. Als das Album zu Ende ist, bist du wieder da, wo du eingestiegen bist.')+'</p>'+
   '<div>'+cityLink(url,t('Shop the Ringbahn tee','Zum Ringbahn-Shirt'))+'<strong>'+cityFmt(p.priceCents,de)+(store.d2shipLine?.(p)||'')+'</strong></div></div>'+
   '<figure><img src="'+esc(asset('assets/alltag-ring-0.jpg'))+'" alt="'+t('Charcoal T-shirt with the orange and yellow S41 and S42 loops','Anthrazitfarbenes T-Shirt mit den orangefarbenen und gelben Schleifen der S41 und S42')+'" loading="lazy" decoding="async"></figure></section>';
 }
 function byViews(rows){
  if(listingOrder?.popularWindow?.basis!=='views'||listingOrder.popularWindow.viewDays!==30||listingOrder.popularWindow.counter!=='OK')return [];
  const byId=new Map(rows.map(p=>[p.wixProductId,p]));
  return listingOrder.popular.map(k=>byId.get(k)).filter(p=>p&&p.source==='wix'&&p.fulfilment?.cartEligible);
 }
 function tilePrice(store,p,de){
  const print=p.categoryIds?.includes('print')&&p.requiresOptions;
  if((print||p.id==='berlin-tree-poster')&&store.d2cardNative(p)?.listingPricePending)return de?'Optionen ansehen':'View options';
  const from=print||p.id.startsWith('pr-')||['ys','ys1979','yshouse','yszuhause','my-line','berlin-tree-poster'].includes(p.id);
  return (from?(de?'Ab ':'From '):'')+cityFmt(p.priceCents,de);
 }
 function pickedTile(store,p,de,kind){
  const t=(en,ger)=>de?ger:en;
  const station=bhStops.find(n=>p.id.endsWith('-zurueckbleiben-'+n.toLowerCase()));
  const labels={ys:t('Your street in 1928','Deine Straße 1928'),ys1979:t('West Berlin in 1979','West-Berlin 1979'),'berlin-tree-poster':t('Your Berlin Tree','Dein Berliner Baum'),'my-line':'My Line',yszuhause:t('Our Home in Berlin','Unser Zuhause in Berlin'),strasse3d:t('Your Street in 3D','Deine Straße in 3D'),[ringId]:'Ringbahn · Einmal rum.'};
  const label=station?station+' · '+(p.id.startsWith('mug-')?t('Mug','Tasse'):p.id.startsWith('dl-')?t('Digital poster','Digitales Poster'):t('Art print','Kunstdruck')):labels[p.id]||store.d2product(p).name;
  const cover={ys:'city-1217/green.webp',ys1979:'ys1979-wall/01-altbau-room-light.webp','berlin-tree-poster':'city-1217/tree.webp','my-line':'city-1217/line.webp',yszuhause:'city-1217/home-map-'+(de?'de':'en')+'.webp',strasse3d:'strasse-3d-card.webp',[ringId]:'alltag-ring-0.jpg'};
  const src=cover[p.id]?asset('assets/'+cover[p.id]):store.productMedia(p.cardPhoto?.image||p.image);
  const pic=bhPhotos[p.id]?bhPhoto(p.id):'<img alt="" decoding="async" loading="lazy" src="'+esc(src)+'">';
  const price=tilePrice(store,p,de);
  return '<a data-'+kind+'="'+esc(p.id)+'" href="'+esc(cityProductUrl(store,p))+'"><div class="'+(p.group==='apparel'?'rb-garment':'')+'">'+pic+'</div><strong>'+esc(label)+' <span aria-hidden="true">'+NE_ARROW_SVG()+'</span></strong><small class="price">'+price+(store.d2shipLine?.(p)||'')+'</small></a>';
 }
 function trending(store,rows,de){
  const top=byViews(rows).slice(0,4);if(top.length!==4)return '';
  return '<section class="ci-section rb-trends bw-raw"><div><h2>'+(de?'Gerade beliebt':'Trending now')+'</h2><small>'+(de?'Meistangesehen in den letzten 30 Tagen':'Most viewed in the last 30 days')+'</small></div><div class="ci-tiles">'+top.map(p=>pickedTile(store,p,de,'trending')).join('')+'</div></section>';
 }
 // Only use same-origin navigation, no visitor IDs, storage or extra requests.
 function emptySuggestions(store,model){
  const rows=model.products.filter(p=>p.fulfilment?.cartEligible&&productOk(p,r=>store.d2cardNative(r)));
  const byId=new Map(rows.map(p=>[p.id,p]));
  let stop,group,previous;
  try{
   const ref=new URL(document.referrer);
   if(ref.origin===location.origin){
    const path=u=>u.pathname.replace(/^\/de\//,'/').replace(/\/$/,'');
    const fromShop={'berlin-posters':'posters','personalised-berlin-prints':'posters','berlin-clothing':'clothing','berlin-souvenirs':'gifts','digital-downloads':'explore'}[path(ref).match(/^\/category\/([a-z0-9-]+)$/)?.[1]];
    if(fromShop)group=fromShop;
    else if(path(ref)==='/category/all-products'){
     stop=ref.searchParams.get('bahnliebe');group=ref.searchParams.get('department');
    }else if(path(ref).startsWith('/product-page/')){
     previous=rows.find(p=>path(new URL(p.productUrl))===path(ref));
     if(previous){group=({wear:'clothing',personal:'posters'})[groups[key(previous)]?.[0]]||groups[key(previous)]?.[0];stop=previous.id.split('-zurueckbleiben-')[1];}
    }
   }
  }catch{}
  const slug=bhStops.map(n=>n.toLowerCase()).includes(stop)?stop:'';
  const station=slug||'alexanderplatz';
  const picks=[ringId,'mug-zurueckbleiben-'+station,'dl-zurueckbleiben-'+station];
  const index=cityKeys.indexOf(group);
  const preferences=slug||index<0?picks:index===1?[ringId,...bhDrop.map(r=>r[0])]:cityPriority[index];
  return [...new Set([...preferences,...picks,...byViews(rows).map(p=>p.id)])].filter(id=>id!==previous?.id&&byId.has(id)).slice(0,3).map(id=>byId.get(id));
 }
 P.rbEmpty=function(model){
  const de=this.cartGerman(),list=emptySuggestions(this,model);
  return list.length?'<div class="rb-empty bw-raw"><h2>'+(de?'Für dich ausgesucht':'Picks for you')+'</h2><div class="ci-tiles">'+list.map(p=>pickedTile(this,p,de,'suggestion')).join('')+'</div></div>':'';
 };
 function bhGarments(find,store,de,campaign=false,limit=5){
  return bhDrop.slice(0,campaign?3:limit).map(([id,title,photo])=>{
   const p=find(id);if(!p)return '';
   const format=id.startsWith('hoodie-')?'Hoodie':de?'Premium-Shirt':'Premium T-shirt';
   const image='<img loading="lazy" decoding="async" alt="" src="'+esc(asset('assets/alltag-'+photo+'.jpg'))+'">';
   const price=cityFmt(p.priceCents,de);
   return '<a '+(campaign?'data-bh-wear':'data-new')+'="'+id+'" href="'+esc(cityProductUrl(store,p))+'"><div>'+image+'</div><strong>'+esc(title)+'<span aria-hidden="true"> '+NE_ARROW_SVG()+'</span></strong><small>'+format+(campaign?'':' · '+price+(store.d2shipLine?.(p)||''))+'</small>'+(campaign?'<b>'+price+(store.d2shipLine?.(p)||'')+'</b>':'')+'</a>';
  }).join('');
 }
 function bhShelf(store,de,find,personal){
  const t=(a,b)=>de?b:a;
  // 22 Dec 2026 (Yusuf did not find them in the store): the row opens on New arrivals, so the two newest personalised prints lead it and three garments follow (five cards, as before).
  const prints=bhNewPrints.map(([id,cover,en,ger,kind,art])=>{
   const p=find(id);if(!p)return '';
   return '<a data-new="'+id+'" href="'+esc(cityProductUrl(store,p))+'"><div><img loading="lazy" decoding="async" alt="" style="object-fit:cover;mix-blend-mode:normal;padding:0" src="'+esc(asset('assets/city-1217/'+cover.replace('*',de?'de':'en')+'.webp'))+'"></div><strong>'+esc(t(en,ger))+'<span aria-hidden="true"> '+NE_ARROW_SVG()+'</span></strong><small>'+t(kind,art)+' · '+tilePrice(store,p,de)+(store.d2shipLine?.(p)||'')+'</small></a>';
  }).filter(Boolean);
  const latest=prints.join('')+bhGarments(find,store,de,false,5-prints.length);
  const more=new URL(store.d2href(store.navigation.clothingHref()));more.searchParams.set('collection','all');
  more.searchParams.set('sort','newest');
  const fresh=latest?'<div class="ci-tiles bh-latest">'+latest+'</div><a class="bh-more" href="'+esc(more.href)+'">'+t('More recent arrivals','Weitere Neuheiten')+' '+NE_ARROW_SVG('.8em')+'</a>':'';
  const showNew=!!fresh&&!store.bhPersonal;
  const switcher=(key,txt,selected)=>'<button type="button" aria-controls="bh-'+key+'" data-bh-switch="'+key+'" aria-pressed="'+selected+'">'+txt+'</button>';
  return '<section class="ci-section ci-personal bw-raw bh-shelf" id="ci-personal"><h2 id="home-personal-title" tabindex="-1">'+(fresh?switcher('new',t('New arrivals','Neu im Shop'),showNew):'')+switcher('own',t('Make Berlin personal','Dein persönliches Berlin'),!showNew)+'</h2><div id="bh-new" '+(showNew?'':'hidden')+'>'+fresh+'</div><style>@media(min-width:741px){:host([design2]) #bh-own{grid-template-columns:repeat(3,minmax(0,1fr))}}</style><div class="ci-tiles" id="bh-own" '+(showNew?'hidden':'')+'>'+personal+newHomeEntryHtml(esc,cityHomeUrl(de)+'?'+NEW_HOME_PARAM+'=1',de)+'</div></section>';
 }
 function bhPage(store,rows,de,n,ready){
  const t=(a,b)=>de?b:a,name=bhStops[n],slug=bhId(n);
  const get=kind=>rows.find(p=>p.id===kind+'-zurueckbleiben-'+slug);
  const story=[
   t('Turquoise tiles, one yellow stripe. You know it’s Alex before you read the sign.','Türkise Fliesen, ein gelber Streifen. Du weißt schon vor dem Stationsschild, dass du am Alex bist.'),
   t('Cream tiles, a stripe of yellow. You’re already reaching for your keys.','Cremefarbene Fliesen, ein gelber Streifen. Schon greifst du nach deinem Schlüssel.'),
   t('Deep green tiles. The train pulls in and you look for the person you came to meet.','Dunkelgrüne Fliesen. Die Bahn fährt ein und du suchst schon nach dem Menschen, der auf dich wartet.')
  ][n];
  const options=bhStops.map((s,i)=>'<a data-bh-stop="'+i+'" href="'+esc(bhUrl(de,i))+'" '+(n===i?'aria-current="page"':'')+'><i aria-hidden="true"></i>'+s+'</a>').join('');
  const formats=[['mug',t('Station mug','Bahnhofstasse'),t('Ceramic · 325 ml','Keramik · 325 ml')],['pr',t('Art print','Kunstdruck'),t('Unframed · 2 sizes','Ohne Rahmen · 2 Größen')],['dl',t('Digital poster','Digitales Poster'),t('JPEG download','JPEG zum Download')]];
  const cards=formats.map(([kind,title,detail])=>{
   const p=get(kind);if(!p)return '';
   return '<a data-bh-item="'+kind+'" href="'+esc(cityProductUrl(store,p))+'"><div>'+bhPhoto(p.id,'eager')+'</div><strong>'+title+' '+NE_ARROW_SVG('.55em')+'</strong><small>'+detail+'</small><b>'+(kind==='pr'?t('From ','Ab '):'')+cityFmt(p.priceCents,de)+(store.d2shipLine?.(p)||'')+'</b></a>';
  }).join('');
  const wear=bhGarments(id=>rows.find(p=>p.id===id),store,de,true);
  const clothes=wear?'<section class="bh-collection bh-clothes"><h2>'+t('Wear your Berlin commute','Bahnliebe zum Anziehen')+'</h2><div class="bh-products">'+wear+'</div></section>':'';
  const line=rows.find(p=>p.id==='my-line');
  const bundles=ready?cityPairs(store,rows,2,de,n):'';
  return '<div class="ci-page bw-raw bh-page" data-city-page="bahnliebe" data-station="'+n+'">'+
   '<header class="bh-head"><div><a href="'+cityHomeUrl(de)+'">← '+t('Store','Shop')+'</a> / Bahnliebe</div><h1>'+t('Which stop feels like home?','Wo steigst du zu Hause aus?')+'</h1></header>'+
   '<nav aria-label="'+t('Choose a station','Station wählen')+'">'+options+'</nav>'+requestHtml(esc,de)+
   '<section class="bh-collection"><div class="bh-story"><div><h2>'+name+'</h2><p>'+story+'</p></div><div class="bh-action"><button type="button" data-bh-share="'+n+'"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 16V2m-5 5 5-5 5 5M6 10H3v11h18V10h-3"/></svg>'+t('Share this stop','Station teilen')+'</button><output aria-live="polite"></output></div></div>'+
   '<div class="bh-products">'+(ready?(cards||'<p>'+t('No products available for this stop.','Für diese Station sind gerade keine Produkte verfügbar.')+'</p>'):homePendingLabel(de))+'</div></section>'+
   clothes+bundles+(line?'<aside class="bh-line"><div><h2>'+t('Want your own route?','Lieber deine eigene Strecke?')+'</h2><p>'+t('Turn your own Berlin route into a My Line poster.','Mach aus deiner eigenen Strecke ein My Line Poster.')+'</p></div>'+cityLink(cityProductUrl(store,line),t('Create my route','Meine Strecke gestalten'))+'</aside>':'')+'</div>';
 }
 // "New home in Berlin" (19 Dec 2026, local candidate): the collection view on /category/all-products?newhome=1. Content and counting rules: new-home.js.
 function nhPage(store,rows,de,ready){
  const img=(p,id)=>{
   const item=store.d2product(p);
   const src=store.image(id==='yshouse'?{...item,image:de?'ys-house-sample-de.jpg':'ys-house-sample-en.jpg'}:item);
   return '<img src="'+esc(src)+'"'+(store.cardSrcset?.(src)||'')+' alt="'+esc(item.alt||item.name)+'" width="600" height="600" loading="lazy" decoding="async">';
  };
  if(ready)store.measure('count','view',NEW_HOME_BASE);
  return newHomeHtml({esc,de,rows:ready?rows:[],ready,waiting:homePendingLabel(de),home:cityHomeUrl(de),fmt:c=>cityFmt(c,de),url:p=>cityProductUrl(store,p),ship:p=>store.d2shipLine?.(p)||'',img});
 }
 async function bhShare(button,de){
  const n=Number(button.dataset.bhShare),url=bhUrl(de,n),title=bhStops[n]+' · Bahnliebe',status=button.nextElementSibling;
  status.textContent='';
  try{if(navigator.share){await navigator.share({title,url});return}}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(url);status.textContent=de?'Link kopiert':'Link copied'}
  catch{const input=document.createElement('input');input.readOnly=true;input.setAttribute('aria-label',de?'Link zur Station':'Station link');input.value=url;status.replaceChildren(input);input.select()}
 }
 function bhClick(store,el,event){
  const button=el.closest?.('[data-bh-switch],[data-bh-share],[data-bh-stop],[data-bh-start],[data-bh-request-open]');
  if(!button)return false;
  if(button.hasAttribute('data-bh-request-open')){
   // 19 Dec 2026: "Your station isn't here yet?" The panel is wired on the first click (station-request.js); a later click opens or closes it.
   const root=button.closest('[data-bh-request]');
   root.__bhRequest??=mountRequest(root.parentNode,{de:store.campaignGerman(),esc,base:STORE_BASE_URL,count:(slug,base)=>store.measure('count',slug,base)});
   root.__bhRequest?.toggle();
   return true;
  }
  if(button.matches('a')){
   if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button>0)return true;
   event.preventDefault();
   const n=button.dataset.bhStop;
   if(n==null){location.assign(button.href);return true}
   if(button.hasAttribute('aria-current'))return true;
   const page=button.closest('.bh-page'),de=store.campaignGerman(),ready=cityReady(store);
   const html=bhPage(store,ready?cityRows(store,store.model):[],de,+n,ready);
   const url=new URL(location.href);url.searchParams.set('bahnliebe',bhId(+n));
   history.replaceState(history.state,'',url);
   const parent=page.parentNode;page.outerHTML=html;
   parent.querySelector('[data-bh-stop][aria-current]')?.focus({preventScroll:true});
   const lang=store.shadowRoot.querySelectorAll('.lang-switch a[href]');
   for(const a of lang){const href=new URL(a.href);href.searchParams.set('bahnliebe',bhId(+n));a.href=href}
   return true;
  }
  if(button.hasAttribute('data-bh-share')){bhShare(button,store.campaignGerman());return true}
  const section=button.closest('.bh-shelf');
  store.bhPersonal=button.dataset.bhSwitch==='own';
  for(const node of section.querySelectorAll('[data-bh-switch]')){
   node.setAttribute('aria-pressed',String(node===button));
   section.querySelector('#'+node.getAttribute('aria-controls')).hidden=node!==button;
  }
  return true;
 }

 function cityPairs(store,rows,index,de,station=-1){
  if(index===3)return '';
  const t=(en,ger)=>de?ger:en;
  const labels=['Alexanderplatz','Wittenbergplatz','Alexanderplatz','Kleistpark','Wittenbergplatz','Kleistpark','Späti','Mit Karte bitte'];
  const products=citySetProducts.map(id=>rows.find(p=>p.id===id));
  const order=station>=0?[[3,0,6],[1,6,4],[5,4,0]][station]:index<0?[0,1,2,3,4,5,6]:[[3,5,1],[2],[0,1,4,3,5,6]][index];
  const focus=new URLSearchParams(location.search).get('sets');
  const first=order.findIndex(i=>citySets[i][2]===focus);
  if(first>0)order.unshift(order.splice(first,1)[0]);
  const cards=order.map(i=>{
   const [a,b,key]=citySets[i],tee=a===6,mugs=b===1||b===3,save=tee?990:390;
   // These are the existing checkout pairs. Do not promise the offer after a price or stock change.
   if(![a,b].every(k=>products[k]?.priceCents===(tee?3990:[2,4,5].includes(k)?2990:2190)))return '';
   const sum=products[a].priceCents+products[b].priceCents;
   const title=tee?t('Two Premium tees','Zwei Premium-Shirts'):mugs?t('Two station mugs','Zwei Bahnhofstassen'):t('Poster & mug','Poster & Tasse');
   const part=k=>{
    const format=tee?t('Black Premium T-shirt','Schwarzes Premium-Shirt'):[2,4,5].includes(k)?'Poster · 30 × 40 cm':t('Mug · 325 ml','Tasse · 325 ml');
    return '<a href="'+esc(cityProductUrl(store,products[k]))+'">'+cityImg('set-'+k)+'<strong>'+labels[k]+'</strong><small>'+format+'</small></a>';
   };
   return '<div class="ci-pair" data-city-set="'+key+'"><div><h3>'+title+'</h3><span>'+t('Save ','')+cityFmt(save,de)+t('',' sparen')+'</span></div><div>'+part(a)+'<span aria-hidden="true">+</span>'+part(b)+'</div><div><strong>'+cityFmt(sum-save,de)+'</strong><del>'+cityFmt(sum,de)+'</del></div>'+(store.d2ships?.(products[a])&&store.d2ships?.(products[b])?store.d2shipLine(products[a]):'')+'</div>';
  }).filter(Boolean);
  if(!cards.length)return '';
  const title=[t('Better together','Berlin im Doppelpack'),t('A matching mug for your print','Die passende Tasse zum Poster'),t('Two tees, one set','Zwei Shirts, ein Set'),t('Gifts for two','Geschenke für zwei')][index+1];
  const expanded=focus==='all'||store.cityShowSets;
  return '<section class="ci-sets" id="ci-sets"><div class="ci-top"><h2>'+title+'</h2>'+(cards.length>3?'<button type="button" data-ci-sets aria-controls="ci-pairs" aria-expanded="'+!!expanded+'">'+(expanded?t('Show fewer','Weniger anzeigen'):t('All '+cards.length+' sets','Alle '+cards.length+' Sets'))+'</button>':'')+'</div><p>'+t('Add both items in the formats shown. Check your saving in the cart.','Lege beide Artikel in den gezeigten Varianten in den Warenkorb. Dort siehst du die Ersparnis.')+'</p><div id="ci-pairs" class="ci-pairs'+(expanded?' open':'')+'">'+cards.join('')+'</div></section>';
 }
 const cityPriority=[
  // 22 Dec 2026 (Yusuf: "kendi ilgili yerlerine koyar mısın"): Our Home in Berlin stands beside My Line on the poster and gift pages.
  ['ys','my-line','yszuhause','berlin-tree-poster','berlin-street-sign','pr-tempelhof','pr-schoenhauser-allee','ed-print-04-spaeti','ys1979'],
  ['shirt-spaeti-premium','shirt-zurueckbleiben-bitte-classic','shirt-nachtbus-0247-premium','hoodie-bitte-drei-punkte-sf500','shirt-mit-karte-bitte-premium','shirt-bitte-drei-punkte-classic'],
  ['mug-zurueckbleiben-alexanderplatz','my-line','yszuhause','tote-ein-bund-berlin','mug-zurueckbleiben-wittenbergplatz','mug-zurueckbleiben-kleistpark','tote-zurueckbleiben-drei-punkte'],
  ['au-hidden','gd-hidden-virtual','gd-photo','gd-wall-virtual','gd-landmarks','au-wall','au-medieval','gd-trip-planner','gd-medieval-virtual']
 ];
 // The shelves of the five shops (26 Dec 2026): {prints,files,tees,hoodies,baby,mugs,totes,calendars,papers,'gift-cards',signs,'personal-prints',audio,guides,missions,virtual,planning}, newest first,
 // one card per design. Same live checks as the lists above. In the loading box the known copy of the catalogue stands in, so the shelves do not fill up piece by piece.
 P.d2shopShelves=function(model){
  const ready=cityReady(this),read=p=>this.d2cardNative(p),wear=clothingGroups(model),seen=new Set(),lists={};
  const ok=p=>ready?productOk(shopCandidate(p),read):live(shopCandidate(p))&&(p.source==='external'?p.approvedForShop===true:p.source==='wix'&&p.approvedForShop!==false);
  const kind=p=>groups[key(p)]?.[0]==='wear'||wear.has(key(p))?wear.get(key(p))?.[1]:groups[key(p)]?.[1]||(p.categoryIds?.includes('print')?(/^dl-/.test(p.id)?'files':/^pr-/.test(p.id)?'prints':''):p.categoryIds?.includes('berlin-mugs')?'mugs':p.categoryIds?.includes('tote-bags')?'totes':p.categoryIds?.includes('audio')?'audio':p.categoryIds?.includes('guides')?'guides':'');
  for(const p of ready?items(this,model):model?.products||[]){
   const shelf=kind(p);if(!shelf||seen.has(key(p))||!ok(p))continue;
   seen.add(key(p));(lists[shelf]=lists[shelf]||[]).push(p);
  }
  for(const shelf of Object.keys(lists))lists[shelf]=this.d2sortCards(designCards(lists[shelf],lists[shelf]),model,'all','newest');
  return lists;
 };
 P.cityClick=function(el,event){
  const counted=el.closest?.('[data-nh-count]');   // New home in Berlin: one identifier-free count per link kind (new-home.js); the click itself carries on
  if(counted)this.measure('count',counted.dataset.nhCount,NEW_HOME_BASE);
  if(bhClick(this,el,event))return true;
  const button=el.closest?.('[data-ci-jump],[data-ci-sets]');
  if(!button)return false;
  const root=this.shadowRoot;
  if(button.hasAttribute('data-ci-jump')){
   const node=root.getElementById(button.dataset.ciJump);
   if(node){node.scrollIntoView({block:'start'});node.querySelector('h2')?.focus({preventScroll:true});}
  }else if(button.hasAttribute('data-ci-sets')){
   const open=button.getAttribute('aria-expanded')!=='true',pairs=root.getElementById('ci-pairs');
   this.cityShowSets=open;pairs.classList.toggle('open',open);button.setAttribute('aria-expanded',String(open));
   button.textContent=this.campaignGerman()?(open?'Weniger anzeigen':'Alle '+pairs.children.length+' Sets'):(open?'Show fewer':'All '+pairs.children.length+' sets');
  }
  return true;
 };
 function cityComparison(left,right,rows){
  const cell=(icon,label)=>'<td><span>'+icon+'<span>'+esc(label)+'</span></span></td>';
  return '<table class="ci-compare" aria-labelledby="ci-contrast-title"><thead><tr><th scope="col">'+esc(left)+'</th><th scope="col">'+esc(right)+'</th></tr></thead><tbody>'+
   rows.map(([a,b])=>'<tr>'+cell(BW_CHECK_SVG,a)+cell(BW_CLOSE_SVG,b)+'</tr>').join('')+'</tbody></table>';
 }
 P.cityHome=function(model){
  const de=this.campaignGerman(),t=(en,ger)=>de?ger:en;
  const ready=cityReady(this);
  const rows=ready?cityRows(this,model):[],find=id=>rows.find(p=>p.id===id);
  const pairs=ready?cityPairs(this,rows,-1,de):'';
  const membership=ready?'<section class="ci-member"><div><b>'+t('First order with a verified account','Erstbestellung mit bestätigtem Konto')+'</b><h2>'+t('15% off one T-shirt','15 % Rabatt auf ein T-Shirt')+'</h2><p>'+t('Sign in or register at checkout and verify your email. The discount applies automatically to the lowest-priced T-shirt, including baby sizes. Cannot be combined with other offers.','Melde dich an der Kasse an oder registriere dich und bestätige deine E-Mail-Adresse. Der Rabatt gilt automatisch für das günstigste T-Shirt, auch in Babygrößen. Nicht mit anderen Rabatten kombinierbar.')+'</p></div>'+cityLink((de?'/de':'')+'/category/berlin-t-shirts',t('Browse T-shirts','T-Shirts ansehen'))+'</section>':'';
  const tail=this.bwShopTrustBar()+this.bwShopTrustBar(undefined,true)+this.d2homeFaq()+this.credits();
  const bhParam=new URLSearchParams(location.search).get('bahnliebe');
  const stop=bhStops.findIndex(name=>name.toLowerCase()===bhParam);
  if(stop>=0)return bhPage(this,rows,de,stop,ready)+tail;
  if(isNewHomeView(location.search))return nhPage(this,rows,de,ready)+tail;
  const landmarks=de?[['Deine erste Wohnung','Brandenburger Tor'],['Dein täglicher Arbeitsweg','Stadtrundfahrt'],['Dein Lieblingsspäti','Fernsehturm'],['Dein Kiez','Berliner Skyline'],['Deine Geschichte','Eine Sehenswürdigkeit']]:[['Your first apartment','Brandenburg Gate'],['Your daily commute','The sightseeing bus'],['Your favourite Späti','The TV Tower'],['Your neighbourhood','The city skyline'],['Your own story','A famous landmark']];
  const personal=[['ys','green',t('Your street in 1928','Deine Straße 1928')],['my-line','line','My Line'],['yszuhause','home-map-'+(de?'de':'en'),t('Our Home in Berlin','Unser Zuhause in Berlin')],['berlin-tree-poster','tree',t('Your Berlin Tree','Dein Berliner Baum')],['yshouse','house-'+(de?'de':'en'),t('Your house, 1928 to today','Dein Haus, 1928 bis heute')],['berlin-street-sign','sign',t('Your street sign','Dein Straßenschild')]].map(([id,img,label])=>{
   const p=find(id);if(!p)return '';
   return '<a data-city-product="'+id+'" href="'+esc(cityProductUrl(this,p))+'"><div>'+cityImg(img)+'</div><strong>'+label+'</strong><small>'+tilePrice(this,p,de)+(this.d2shipLine?.(p)||'')+'</small></a>';
  }).join('');
  // 19 Dec 2026: the theme chips sit right under the categories and start closed, so they work as a second menu and do not push the page down.
  if(this.homeTheme===undefined)this.homeTheme=null;
  // 19 Dec 2026 (Yusuf: "eski sloganı tutalım, yeni yazdığımız alt kısımda açıklama olarak kalsın"; "görseli gerçek stok görselleri stoklarımızdan seçelim"): the slogan stays the heading,
  // the line under it says what the store sells, and the photo is the licensed Adobe Stock tram (AdobeStock_1574126285, see content/stock/adobe-stock-berlin/INDEX.md).
  return `<section class="ci-main d2-home-hero bw-raw" data-city-page="home">
   <picture><source media="(max-width:740px)" srcset="${esc(asset('assets/city-1217/mobile-tram.webp'))}">${cityImg('hero-tram',true)}</picture>
   <div><h1>${t('Everyone has','Jeder hat sein')}<br>${t('their own Berlin.','eigenes Berlin.')}<br><em>${t('Discover yours.','Entdecke deins.')}</em></h1><p class="ci-sub">${t('Posters, clothing and gifts for your Berlin.','Poster, Kleidung und Geschenke für dein Berlin.')}</p>${cityJump('ci-collection',t('Shop the collection','Kollektion entdecken'))}</div>
   </section>
   <div class="ci-page ci-home">
   <section id="ci-collection" class="ci-section ci-cats bw-raw"><h2 tabindex="-1">${t('Which Berlin is yours?','Welches Berlin ist deins?')}</h2><div class="ci-tiles ci-doors">${shopDoors(this,de)}</div></section>
   ${this.d2homeThemes(model)}
   ${this.bwProofHtml?.('home',de)||''}
   ${trending(this,rows,de)}
   <section class="ci-yusuf bw-raw">${cityImg('yusuf')}<div><b>${t('Behind Walk of Berlin','Hinter Walk of Berlin')}</b>
   <h2>${t('That’s my street!','Das ist doch meine Straße!')}</h2>
   <p>${t('I’m Yusuf. I bring old photographs on my walks through Berlin. Sometimes we stop at a corner, look up and try to match the windows in the picture to the ones above us.','Ich bin Yusuf. Auf meine Berlin-Touren nehme ich alte Fotos mit. Manchmal bleiben wir an einer Ecke stehen, schauen hoch und suchen die Fenster vom Foto an der Fassade vor uns.')}</p>
   <p>${t('I wanted you to have that moment at home. So I started making prints from aerial photographs of Berlin taken in 1928.','Diesen Moment wollte ich zu dir nach Hause bringen. So entstanden meine Drucke aus Berliner Luftbildern von 1928.')}</p>
   <p><strong>${t('A thousand rooftops, and your eyes go straight to one.','Tausend Dächer. Und dein Blick fällt auf genau eins.')}</strong></p></div></section>
   <section class="ci-diff bw-raw" lang="${de?'de':'en'}"><div class="ci-chart"><h2 id="ci-contrast-title">${t('The Berlin everyone knows.','Das Berlin, das alle kennen.')}<br><em>${t('The Berlin you know.','Das Berlin, das du kennst.')}</em></h2>
   ${cityComparison(t('Your Berlin','Dein Berlin'),t('Postcard Berlin','Postkartenberlin'),landmarks)}</div>
   <div class="ci-stop">
    <div><b>${t('Life in Berlin','Berliner Alltag')}</b><h2>${t('Which stop feels like home?','Wo steigst du zu Hause aus?')}</h2></div>
    ${cityImg('alexanderplatz-mug',false,t('A coffee mug with the turquoise tile pattern from Alexanderplatz station and the words “Zurückbleiben bitte.”','Kaffeetasse mit dem türkisen Fliesenmuster vom U-Bahnhof Alexanderplatz und der Aufschrift „Zurückbleiben bitte.“'))}
    <div>
     <p>${t('You can spot the TV Tower from across the city. But sometimes all it takes to feel at home is a glimpse of the tiles at your station.','Den Fernsehturm erkennst du schon von Weitem. Aber manchmal reicht ein Blick auf die Fliesen an deiner Station, und du fühlst dich zu Hause.')}</p>
     <p>${t('Maybe it’s the turquoise of Alexanderplatz on your morning mug. Or the route from your first flat to the person you still cross Berlin to see.','Vielleicht ist es das Türkis vom Alex auf deiner Kaffeetasse. Oder der Weg von deiner ersten Wohnung zu dem Menschen, für den du noch heute durch ganz Berlin fährst.')}</p>
     <a data-bh-start class="ci-cta" href="${bhUrl(de,0)}">${t('Choose your stop','Station wählen')} →</a>
    </div>
   </div></section>
   ${bhShelf(this,de,find,personal||homePendingLabel(de))}
   ${ringFeature(this,find,de)}
   ${pairs}
   <section class="ci-spot ci-night bw-raw"><figure>${cityImg('night')}</figure><div><b>${t('Berlin after dark','Berlin bei Nacht')}</b><h2>${t('One last stop.','Noch ein Stopp.')}</h2>
   <p>${t('It’s 00:47. The pavement is still wet, the Späti is still open, and your friends are on the bench outside.','Es ist 00:47 Uhr. Das Pflaster ist noch nass, der Späti hat noch auf und deine Freunde sitzen draußen auf der Bank.')}</p>
   ${cityLink(this.d2href(this.navigation.STORE_SHOPS?.clothing||'https://www.walkofberlin.com/category/berlin-clothing'),t('Shop Berlin nights','Berlin bei Nacht entdecken'))}</div></section>
   ${membership}</div>${tail}`;
 };

 P.isPersonalPrint=p=>departmentGroup(p,'personal')?.[1]==='personal-prints';
 P.fourSections=function(model){
  if(!model)return ''
  const waiting=!this.catalogue||this.d2Loading
  const de=this.campaignGerman(),read=p=>this.d2cardNative(p),all=waiting?model.products:items(this,model),sel=this.fourGroup,filter=this.fourShelf||''
  const wear=waiting?null:clothingGroups(model)
  const buttons=sections.map(([g,en,dt,sub,ds,order])=>{
   // The category artwork is editorial. Offers are still built from the live rows below.
   const cover=waiting?order.map(id=>all.find(p=>p.id===id&&p.image)).find(Boolean):departmentItems(all,g,'',read,wear)[0]
   if(!cover&&!waiting)return ''
   return `<button type="button" class="four-link" data-four="${g}" aria-controls="bw-four-panel" aria-expanded="${sel===g}">${cover?this.d2homeThumb(cover):'<i aria-hidden="true"></i>'}<span><b>${esc(de?dt:en)}</b><small>${esc(de?ds:sub)}</small></span><span aria-hidden="true">${sel===g?'−':'+'}</span></button>`
  }).join('')
  if(!buttons)return ''
  const start=`<section class="wrap four-home bw-raw" aria-label="${de?'Sortiment':'Shop by category'}"><div class="four-nav">${buttons}</div>`
  if(waiting)return `${start}<div id="bw-four-panel" data-home-wait ${sel?'':'hidden'}>${sel?homePendingLabel(de):''}</div></section>`
  const full=departmentItems(all,sel,'',read,wear),available=departmentItems(all,sel,filter,read,wear),ids=new Set(available.map(key))
  const active=designCards(available,available).filter(p=>{
   if(filter)return true
   if(groups[key(p)]?.[1]==='files'&&ids.has(key(model.getTwin?.(p)||{})))return false
   if(/^ys(1979)?-(framed|canvas)$/.test(p.id)&&available.some(parent=>parent.id===p.id.replace(/-(framed|canvas)$/,'')))return false
   return true
  })
  const sub=new Set(full.map(p=>departmentGroup(p,sel,wear)[1])),limit=this.fourLimit||8
  const filters=['',...Object.keys(shelves).filter(k=>sub.has(k))].map(k=>`<button type="button" data-four-shelf="${k}" aria-pressed="${filter===k}">${esc(k?shelves[k][Number(de)]:de?'Alle':'All')}</button>`).join('')
  return `${start}<div id="bw-four-panel" ${full.length?'':'hidden'}><div class="four-filters">${filters}</div><div class="grid category-grid d2-grid">${departmentCards(this.d2themeCards({items:active.slice(0,limit)}))}</div>${active.length>limit?'<button type="button" data-four-more>'+ (de?'Mehr anzeigen':'Show more')+'</button>':''}</div></section>`
 }
 P.fourClick=function(el){
  const button=el.closest?.('[data-four],[data-four-shelf],[data-four-more]'),section=button?.closest('.four-home')
  if(!section)return false
  const prevLimit=this.fourLimit||8,more=button.hasAttribute('data-four-more')
  if(button.hasAttribute('data-four')){const group=button.dataset.four;this.fourGroup=this.fourGroup===group?'':group;this.fourShelf=''}
  if(button.hasAttribute('data-four-shelf'))this.fourShelf=button.dataset.fourShelf
  this.fourLimit=more?prevLimit+8:8
  if(!this.revealed)rememberHome(this)
  const pending=section.querySelector('[data-home-wait]')
  if(pending){
   for(const node of section.querySelectorAll('[data-four]')){
    const selected=node.dataset.four===this.fourGroup
    node.setAttribute('aria-expanded',String(selected))
    node.lastElementChild.textContent=selected?'−':'+'
   }
   pending.hidden=!this.fourGroup
   pending.innerHTML=this.fourGroup?homePendingLabel(this.campaignGerman()):''
   return true
  }
  const tmp=document.createElement('template');tmp.innerHTML=this.fourSections(this.model);const next=tmp.content.firstElementChild
  if(!next)return true
  section.replaceWith(next)
  const focus=more?next.querySelectorAll('article[data-product]')[prevLimit]?.querySelector('a'):button.hasAttribute('data-four')?next.querySelector('[data-four="'+button.dataset.four+'"]'):next.querySelector('[data-four-shelf][aria-pressed=true]')
  focus?.focus({preventScroll:!more})
  return true
 }
 P.fourPair=function(product){
  if(this.d2Loading||!this.catalogue||!this.model)return null
  const p=companion(this.model.products,product,x=>this.d2cardNative(x),this.cart?.lines||[])
  if(!p)return null
  const de=this.campaignGerman(),item=this.d2product(p),price=this.d2hoodiePrice(p)
  if(!item.productUrl||!item.name||!price)return null
  return {id:p.id,html:`<aside class="bw-raw four-pair" data-four-pair="${esc(p.id)}"><a href="${esc(evergreen(item.productUrl))}">${this.d2homeThumb(p)}<span><small>${de?'Passt dazu':'Pairs well with'}</small><b>${esc(item.name)}</b><span>${esc(price)}</span></span><span aria-hidden="true">→</span></a></aside>`}
 }
}

return attach;
})();
 installSections(P,esc,(...args)=>designCards(...args));
 // 26 Dec 2026: a product's own German text (story, notes, sources) stands in product-text-de/<first character of the product id>.json and is read only on
 // that product's German page, so the word file every German page waits for stays light. Nothing waits for it: these texts stand in closed rows.
 const productTexts={};
 P.d2productText=function(){
  const route=this.skeletonRoute(),part=route.mode==='product'&&/^[0-9a-f]/.exec(route.productId||'')?.[0];
  if(!part||productTexts[part]>2||productTexts[part]===true)return;
  const tries=productTexts[part]||0;productTexts[part]=true;
  fetch(new URL('product-text-de/'+part+'.json',STORE_BASE_URL),{cache:'no-cache',signal:AbortSignal.timeout(25000)}).then(r=>{if(!r.ok)throw Error('DE_TEXT');return r.json();})
   .then(words=>translateDesign2(this.shadowRoot,words)).catch(()=>{productTexts[part]=tries+1;});
 };
 P.creditText=function(){const de=this.campaignGerman();return `<p>${de?'Die Hörspaziergänge Berliner Mauer, Hidden Berlin und Mittelalterliches Berlin sowie der Plan für den ersten Tag sind mit KI-generierten Produktbildern von OpenAI illustriert. Die Geräte und Ansichten sind Beispiele. Du erhältst digitale Inhalte. Weitere Berlin-Fotos unter Adobe-Stock-Lizenz.':'The Berlin Wall, Hidden Berlin and Medieval Berlin audio walks and the First-Day Rescue Plan use AI-generated illustrations by OpenAI. Devices and screens are examples. These products are digital downloads. Other Berlin photographs are licensed from Adobe Stock.'} <a href="https://stock.adobe.com/images/berlin-panorama-great-view-in-the-city-center/297782708" target="_blank" rel="noopener">${de?'Berliner Stadtpanorama':'Berlin skyline'} (297782708)</a>; <a href="https://stock.adobe.com/images/panorama-of-the-illuminated-brandenburger-tor-in-berlin-at-dawn-with-no-people/339049498" target="_blank" rel="noopener">${de?'Brandenburger Tor':'Brandenburg Gate'} (339049498)</a>; <a href="https://stock.adobe.com/images/high-resolution-image-of-the-museum-island-in-berlin-with-the-cathedral/636143031" target="_blank" rel="noopener">${de?'Berliner Dom und Museumsinsel':'Berliner Dom and Museum Island'} (636143031)</a>; <a href="https://stock.adobe.com/images/289999064" target="_blank" rel="noopener">${de?'Berliner Mauerrest':'Berlin Wall remnant'} (289999064)</a>; <a href="https://stock.adobe.com/images/781238330" target="_blank" rel="noopener">${de?'Bahnhof Friedrichstraße':'Friedrichstraße station'} (781238330)</a>; <a href="https://stock.adobe.com/images/305214431" target="_blank" rel="noopener">${de?'Berliner Bahngleise bei Sonnenuntergang':'Berlin railway tracks at sunset'} (305214431)</a>. ${de?'Zugeschnitten und verkleinert. Adobe Stock Standardlizenz.':'Cropped and resized. Adobe Stock Standard licence.'}</p><p>${de?'Explore-Bilder: weitere Fotos von Yusuf Ucuz und lizenzierte Adobe-Stock-Fotografie.':'Explore pictures: additional photographs by Yusuf Ucuz and licensed Adobe Stock photography.'}</p><p>${de?'Topographie des Terrors':'Topography of Terror'}: <a href="https://commons.wikimedia.org/wiki/File:Topographie_des_Terrors_November_2013.jpg" target="_blank" rel="noopener">Arild Vågen</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>. Anhalter Bahnhof: <a href="https://commons.wikimedia.org/wiki/File:Berlin_Anhalter_Bahnhof_-_01.jpg" target="_blank" rel="noopener">Carlos Delgado</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. ${de?'Fotos für die Karten zugeschnitten; es gelten die ursprünglichen Lizenzen.':'Photographs cropped for the cards; original licences apply.'}</p>`;};
 const legacyCredits=P.credits;
 P.credits=function(){const html=legacyCredits.call(this);if(!window.__bwStoreCreditsHtml.includes('Explore pictures:')&&!window.__bwStoreCreditsHtml.includes('Explore-Bilder:'))window.__bwStoreCreditsHtml+=this.creditText();if(this.landing?.reels&&this.d2reelCredits&&!window.__bwStoreCreditsHtml.includes('data-reel-credits'))window.__bwStoreCreditsHtml=this.d2reelCredits()+window.__bwStoreCreditsHtml;return html;};
 const oldTile=P.tile;
 P.tile=function(product){const picture=exploreImages[product.id];if(picture)return `<a class="tile d2-picture${picture.guide?' d2-guide-photo':''}" href="${esc(editionHref(product.productUrl))}"><img class="tile-photo" src="${esc(asset('assets/'+picture.image))}"${this.cardSrcset?.(asset('assets/'+picture.image))||''} alt="${esc(this.campaignGerman()?picture.altDe:picture.alt)}" width="${picture.width}" height="${picture.height}" loading="lazy" decoding="async">${picture.badge?`<span class="d2-kind-badge"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${picture.badge==='audio'?'<path d="M4 14v-3a8 8 0 0 1 16 0v3M4 12h3v8H4zM17 12h3v8h-3z"/>':picture.badge==='plan'?'<path d="M5 5h5l4 14h5M8 5h11M5 19h6"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/>':picture.badge==='photo'?'<path d="M3 6h4l2-3h6l2 3h4v15H3Z"/><circle cx="12" cy="13" r="4"/>':picture.badge==='virtual'||picture.badge==='video'?'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="m10 7 5 3-5 3ZM8 21h8m-4-4v4"/>':'<path d="M12 5C8 2 3 4 3 4v15s5-2 9 1c4-3 9-1 9-1V4s-5-2-9 1Zm0 0v15"/>'}</svg>${esc(this.campaignGerman()?picture.badgeDe:picture.badgeEn)}</span>`:''}${this.campaignGerman()&&this.d2explore(product)?`<span class="d2-language-badge">${esc(this.d2text('In English'))}</span>`:''}</a>`;return oldTile.call(this,product.id==='dein-berlin-2027'?{...product,image:'design2/calendar-cover.webp?v=1',imageFit:'contain'}:product);};
 // The browser can paint fallback fonts. A slow font must not hold the Wix render acknowledgement.
 const fontsReady=Promise.race([
   Promise.all(["600 48px 'Fraunces'","400 16px 'Space Grotesk'","400 12px 'IBM Plex Mono'","400 48px 'Wobby'","700 17px 'Wobby'"].map(font=>document.fonts.load(font).catch(()=>{}))),
   new Promise(resolve=>setTimeout(resolve,3000))
 ]);
 P.showWhenStyled=function(box){fontsReady.then(()=>{if(this.isConnected)old.showWhenStyled.call(this,box);});};
 P.campaignGerman=function(){return /^\/de(?:\/|$)/.test(location.pathname)||old.campaignGerman.call(this)||(this.skeletonRoute().mode==='cart'&&ysGermanTab())||/\/category\/(?:berlin-poster|berlin-geschenke|berlin-kalender-2027)\/?$/.test(location.pathname);};
 // Gift guide (Christmas dress since 17 Nov 2026, everyday page since 15 Dec 2026; Yusuf, 17 Nov 2026: "şu sayfayı elden geçirelim, şu an çok kısıtlı kaldı ... gifty ve christmasy look"):
// the two gift landings draw four themed shelves instead of one grid (d2giftGuide). Kept here, not in js/store-navigation.js, which may only grow at its end.
// Christmas hoodies (Yusuf, 26 Nov 2026: "Yeni christmas temalı hoodiler satışta. Hem store ana sayfaya hem de gift sayfasına uygun bir şekilde o ürünleri koyar mısın"):
// the six Berlin winter hoodies of 26 Nov get their own shelf on the store home page and on the two gift landings, three across on desktop, until the
// festive end. Their own shelf, not the "Wear Berlin" one: that shelf promises free shipping to the EU and the US, these hoodies shipped free
// within Germany only (their deliveryNote); since 28 Nov 2026 they check out free to the EU and the US too and the shelf says so. XMAS_HOODIE_PHOTOS swaps a card's picture for its model photo (asset path) once one is on the product.
// Store home poster shelf (Yusuf, 26 Nov 2026: "store anasayfadaki poster seçkisini değiştirelim. daha renkli full posterleri koyalım"): colourful full-sheet artworks first; a missing id is skipped and the shelf fills from the poster list.
const HOME_POSTERS = Object.freeze(['ed-print-09-teufelsberg','ed-print-10-currywurst','ed-print-02-pink','ed-print-11-mauerpark','ed-print-05-schoenhauser','ed-print-08-marzahn','pr-berolina-modernist','ed-print-12-grunewald','gs','ed-print-01-tempelhof','ed-print-07-window','ed-print-03-courtyard']);
const XMAS_HOODIES = Object.freeze(['hoodie-neptunbrunnen-on-ice-sf500','hoodie-fernsehturm-sleigh-sf500','hoodie-berlin-christmas-ornaments-sf500','hoodie-gift-bundle-santa-bear-sf500','hoodie-marienkirche-cargo-bike-sf500','hoodie-berlin-lebkuchen-sf500']);
const XMAS_HOODIE_PHOTOS = Object.freeze({ // the first model photo of each product gallery (Codex, 26 Nov 2026, commits da222fbe + a83bd086)
  'hoodie-neptunbrunnen-on-ice-sf500':'gallery-e0d341090e691e5ad0e52eda-1000px-q70.jpg',
  'hoodie-fernsehturm-sleigh-sf500':'gallery-2cc160ca0d9bf4cb9b06d9c5-1000px-q70.jpg',
  'hoodie-berlin-christmas-ornaments-sf500':'gallery-5e1c8cf1127421b10476be38-1000px-q70.jpg',
  'hoodie-gift-bundle-santa-bear-sf500':'gallery-5f3dd1e6234c79a8104995b9-1000px-q70.jpg',
  'hoodie-marienkirche-cargo-bike-sf500':'gallery-6967b5a3f97ca297b3ea72bd-1000px-q70.jpg',
  'hoodie-berlin-lebkuchen-sf500':'gallery-72c1972e6fc0798e018ec593-1000px-q70.jpg'
});
// Apparel cards draw apparelMedia's printDetail (else the colour lead), not product.image, so the card copy gets the model photo as its printDetail.
const xmasPhoto=p=>{const image=XMAS_HOODIE_PHOTOS[p?.id],am=p?.apparelMedia,c=am?.defaultColor,entry=am?.colors?.[c];if(!image||!entry)return {};const g=(am.sharedGallery||[]).find(x=>x.image===image);return g?{apparelMedia:{...am,colors:{...am.colors,[c]:{...entry,printDetail:{image,alt:g.alt}}}}}:{};};
const XMAS_HOODIE_TEXT = Object.freeze({
  en:{title:'Christmas hoodies',text:'Berlin at Christmas on fleece hoodies: the Neptune Fountain on ice, a sleigh round the TV Tower, Lebkuchen and a Santa bear. Made to order. Free shipping to Germany, the EU and the US.',more:'All hoodies'},
  de:{title:'Weihnachts-Hoodies',text:'Berlin zu Weihnachten auf Fleece-Hoodies: der Neptunbrunnen auf dem Eis, ein Schlitten um den Fernsehturm, Lebkuchen und ein Weihnachtsbär. Auf Bestellung gefertigt. Kostenloser Versand nach Deutschland, in die EU und in die USA.',more:'Alle Hoodies'}
});
// Berlin mugs (Yusuf, 28 Nov 2026: "yeni mug kategorisini store ana sayfasına ve gifts sayfasına koyalım"): the six ceramic mugs of 27 Nov get their own shelf on the store home page
// (after the Christmas hoodies) and on the two gift landings (after the hoodie shelf), three across on desktop. Their own shelf, not part of "Wear Berlin": the mugs have their own delivery profile (28 Nov 2026: Germany and the US free, EUR 4.90 to the rest of the EU).
const MUG_IDS = Object.freeze(['mug-kotti','mug-mauerpark','mug-wannsee','mug-gaerten-der-welt','mug-brandenburg-gate','mug-tiergarten']);
const MUG_HREF = 'https://www.walkofberlin.com/category/berlin-mugs';
const MUG_TEXT = Object.freeze({
  en:{title:'For their morning coffee',homeTitle:'Berlin mugs',text:'325 ml ceramic mugs. Free shipping to Germany and the US, €4.90 to the rest of the EU per order.',more:'All mugs'},
  de:{title:'Für ihren Morgenkaffee',homeTitle:'Berlin-Tassen',text:'Keramiktassen mit 325 ml. Kostenloser Versand nach Deutschland und in die USA, 4,90 € in die übrige EU (pro Bestellung).',more:'Alle Tassen'}
});
// Your Berlin Tree card picture (4 Dec 2026): the product's own 3:4 example print, English (Anton 1995) or the German one (tree/assets/example.jpg, copied).
const treeSample=de=>de?'berlin-tree-card-de.jpg':'berlin-tree-card.jpg';
const GIFT_GUIDE_SECTIONS = Object.freeze([
  // One row since 24 Nov 2026 (Yusuf: "bu gazete işi anlaşılmıyor burada ... tek satıra çevirebiliriz ... 1928, 1979, 1928 framed ve takvimi koyabiliriz"). The newspapers, the 1928 canvas and the framed 1979 print stay on sale; they left this shelf only.
  // 27 Nov 2026 (Yusuf chose A: "5 columns"): the street sign is card 5 after his four; storefront.css gives this shelf 5 columns above 1100 px.
  // 1 Dec 2026 (Yusuf: "mağazaya ve ilgili ürünler kısımlarına ve menülere koyabiliriz"): the house poster takes card 3 and the framed 1928 print leaves this shelf
  // (still on sale, and a format on the 1928 page), so the shelf stays the one row of five he chose on 27 Nov; six across was too narrow at 1280 px (look check).
  // 4 Dec 2026 (Yusuf: "gift sayfasına ... bu ürün feature olsun"): Your Berlin Tree takes card 2, after the 1928 print; the street sign leaves this shelf
  // (still on sale, in the Gifts menu and in the Similar designs rows), so the shelf stays one row of five.
  // 15 Dec 2026: the personalised calendar closed on 10 Dec (hidden, its page 301s), which left four cards in the row of five; the street sign is card 5 again, as Yusuf chose on 27 Nov.
  // 22 Dec 2026 (Yusuf: "kendi ilgili yerlerine koyar mısın"): My Line joins as card 3 and the framed 1928 print returns, so with Our Home (added beside the house poster below) the shelf is two rows of four.
  {id:'personal',ids:['ys','berlin-tree-poster','my-line','ys1979','yshouse','berlin-street-sign','ys-framed'],voucher:true,
   en:{title:'Their own Berlin',text:'Made from their address or their places.'},
   de:{title:'Ihr eigenes Berlin',text:'Aus ihrer Adresse oder ihren Orten gemacht.'}},
  {id:'xmas',festive:true,offer:true,ids:XMAS_HOODIES,more:'hoodies',en:XMAS_HOODIE_TEXT.en,de:XMAS_HOODIE_TEXT.de},
  {id:'mugs',ids:MUG_IDS,more:'mugs',chip:{en:'Mugs',de:'Tassen'},en:MUG_TEXT.en,de:MUG_TEXT.de},   // 28 Nov 2026: after the hoodie shelf; no Black Week line (the mugs are not in that collection)
  {id:'wear',offer:true,ids:['hoodie-tempelhof-sf500','shirt-berlin-in-pink-classic','hoodie-schoenhauser-allee-sf500','shirt-currywurst-classic','hoodie-spaeti-sf500','tote-berlin-in-pink','hoodie-berlin-uhr-sf500','tote-zurueckbleiben-bitte'],more:'clothing',
   en:{title:'Wear Berlin',text:'My Berlin designs on T-shirts, fleece hoodies and tote bags. Free shipping to Germany, the EU and the US.',more:'All clothing'},
   de:{title:'Berlin zum Anziehen',text:'Meine Berliner Motive auf T-Shirts, Fleece-Hoodies und Stoffbeuteln. Kostenloser Versand nach Deutschland, in die EU und in die USA.',more:'Alle Kleidung'}},
  {id:'wall',offer:true,ids:['pr-berlin-2027-wall-calendar','ed-print-02-pink','ed-print-01-tempelhof','ed-print-09-teufelsberg','ed-print-04-spaeti','pr-kottbusser-tor','wc','pr-berolina-modernist'],more:'print',
   en:{title:'For their wall',text:'Posters of places they know, printed to order. Frames not included.',more:'All posters'},
   de:{title:'Für ihre Wand',text:'Poster von Orten, die sie kennen, auf Bestellung gedruckt. Ohne Rahmen.',more:'Alle Poster'}},
  {id:'email',ids:['ys-digital-file','ys1979-digital-file','au-wall','trio'],voucher:true,chip:{de:'Per E-Mail'},   // 28 Nov 2026 (Yusuf: "Ekle"): the 1928 voucher card also sits at the end of this shelf, so the menu line "Digital gifts & vouchers" lands on it; the personal shelf keeps its own voucher card
   en:{title:'Digital gifts & vouchers',text:'These arrive by email, so there is no post to wait for. A street file reaches you within 24 hours. The voucher comes with a printable card. The audio walks are in English.'},
   de:{title:'Digitale Geschenke & Gutscheine',text:'Diese Geschenke kommen per E-Mail, ganz ohne Postweg. Eine Straßen-Datei kommt innerhalb von 24 Stunden. Der Gutschein kommt mit einer Karte zum Ausdrucken. Die Audio-Spaziergänge sind auf Englisch.'}}
]);
// Gift guide refresh (24 Nov 2026, Yusuf: "gifts sayfası güncel mi baksana ... Evet, hazırla"): the 1979 family, the tote bags and the two digital street
// files join the shelves, the clothing and poster shelves follow the last 30 days of product page views, and the one "16 December" line becomes
// dated steps that drop out by themselves. Sources of the dates: the product pages' own Christmas lines (framed and canvas 8 Dec, calendar 10 Dec)
// and delivery-engine.mjs with data/delivery-routes.json as of 24 Nov, latest arrival 23 Dec (clothing and tote bags 12 Dec, 1928 print 15 Dec,
// posters 16 Dec; the shared step uses the earlier 15 Dec). Each `until` is the first instant after that day in Berlin.
// 5 Dec 2026 (Yusuf: "Evet, kaldır"): every row now equals the last day the product pages tick "arrives before Christmas", computed with the engine on the
// 4 Dec routes (personalised physical prints count one more approval day, data textCheckBusinessDays 1; routes treated as valid to 31 Dec, the same `far`
// config as tests/store-extras.test.mjs, 09:00 UTC each day): framed and canvas street prints 8 Dec, personalised calendar (dein-berlin-2027) 9 Dec,
// A3 wall calendar (pr-berlin-2027-wall-calendar) 10 Dec, street signs 11 Dec, clothing and tote bags 12 Dec, street and house prints 14 Dec, posters 15 Dec.
// The test asserts each row against the engine, so a routes change that moves a tick fails there until the row follows.
// The digital street files have no row in presentation.json (their page is the print's page in its digital format), so each card borrows its
// print's picture and takes its id and price from the catalogue row with that page address (the 1979 ids may live only in storefront-element.js,
// ys1979.test.mjs). No row, or a hidden one, and the card is left out.
const XG_FILES = Object.freeze({
  'ys-digital-file':{from:'ys',slug:'your-berlin-street-in-1928-digital-file',
   en:{name:'Your Berlin Street in 1928, Digital File',place:'By email within 24 hours',type:'DIGITAL FILE · JPG + PDF'},
   de:{name:'Deine Berliner Straße um 1928, digitale Datei',place:'Per E-Mail innerhalb von 24 Stunden',type:'DIGITALE DATEI · JPG + PDF'}},
  'ys1979-digital-file':{from:'ys1979',slug:'your-west-berlin-street-in-1979-digital-file',
   en:{name:'Your West Berlin Street in 1979, Digital File',place:'By email within 24 hours',type:'DIGITAL FILE · JPG + PDF'},
   de:{name:'Deine West-Berliner Straße 1979, digitale Datei',place:'Per E-Mail innerhalb von 24 Stunden',type:'DIGITALE DATEI · JPG + PDF'}}
});
const GIFT_GUIDE = Object.freeze({
  en:{kicker:'Gift guide',title:'Berlin gifts for people who love the city',text:'I picked these for a birthday, a new flat or a friend who has moved away: their street in 1928 or 1979, a hoodie or tote bag with their corner of Berlin, a poster for the wall or an audio walk.',jump:'Jump to',
      by:'Christmas delivery in Germany: order by',abroad:'Outside Germany, order earlier.',own:'Each product page shows its own date.',email:'Digital gifts and vouchers arrive by email.',late:'Too late for the post? Digital gifts and vouchers still arrive by email.'},
  de:{kicker:'Geschenkefinder',title:'Berlin-Geschenke für alle, die die Stadt lieben',text:'Ich habe sie für einen Geburtstag, einen Einzug oder für jemanden ausgesucht, der weggezogen ist: ihre Straße im Luftbild von 1928 oder 1979, ein Hoodie oder Stoffbeutel mit ihrer Ecke von Berlin, ein Poster für die Wand oder ein Audio-Spaziergang.',jump:'Direkt zu',
      by:'Lieferung vor Weihnachten in Deutschland: bestellen bis',abroad:'Ins Ausland bitte früher bestellen.',own:'Jede Produktseite zeigt ihr eigenes Datum.',email:'Digitale Geschenke und Gutscheine kommen per E-Mail.',late:'Zu spät für die Post? Digitale Geschenke und Gutscheine kommen trotzdem per E-Mail.'},
  deadlines:Object.freeze([
    {until:'2026-12-09T00:00:00+01:00',en:['8 December','framed and canvas prints'],de:['8. Dezember','gerahmte Drucke, Leinwände']},
    {until:'2026-12-10T00:00:00+01:00',en:['9 December','personalised calendar'],de:['9. Dezember','persönlicher Kalender']},
    {until:'2026-12-11T00:00:00+01:00',en:['10 December','A3 wall calendar'],de:['10. Dezember','A3-Wandkalender']},
    {until:'2026-12-12T00:00:00+01:00',en:['11 December','street signs'],de:['11. Dezember','Straßenschilder']},   // gelato-metal route, requoted 29 Nov (3-5 days) + one text-check day (4 Dec 2026)
    {until:'2026-12-13T00:00:00+01:00',en:['12 December','clothing and tote bags'],de:['12. Dezember','Kleidung und Stoffbeutel']},
    {until:'2026-12-15T00:00:00+01:00',en:['14 December','street prints'],de:['14. Dezember','Straßen-Drucke']},   // 1928, 1979 and house poster: one text-check day more since 4 Dec 2026
    {until:'2026-12-16T00:00:00+01:00',en:['15 December','posters'],de:['15. Dezember','Poster']}
  ]),
  // 15 Dec 2026 (Yusuf: "store'daki christmas gifts sayfasını normal berlin gifts'e çevirmenin zamanı geldi"): the two gift landings are the year-round
  // Berlin gift page again. landingFestive:false takes the Christmas dress off them (snow, order-by strip, candy-cane rules, the Christmas hoodie shelf);
  // the store home page keeps its own holiday hero and hoodie shelf until festiveUntil. For a season, set landingFestive:true with new dates and copy.
  // 16 Dec 2026 (Yusuf: "mağaza ana sayfasındaki noel bölümünü de şimdi kaldıralım"): homeFestive:false takes the holiday hero, its gift links and the
  // Christmas hoodie shelf off the store home page now, not on festiveUntil; the evergreen hero (the 1928 print) is back. The hoodies stay on sale in the hoodie listing.
  festiveUntil:'2026-12-27T00:00:00+01:00',landingFestive:false,homeFestive:false,sections:GIFT_GUIDE_SECTIONS
});
// The English landing moved to /category/berlin-gifts (15 Dec 2026); the old Christmas address 301s to it and still draws the same page if it is ever served.
// Picture tiles of the everyday gift hero (16 Dec 2026), per shelf: photo = a picture file of its own, id = the product whose card picture the tile shows (default: the shelf's first product), en/de = a shorter label than the shelf title.
const XG_TILES={personal:{photo:'ys-1928-white-cross-gift-shelf.jpg'},wall:{id:'ed-print-02-pink'},email:{id:'au-wall',en:'By email'}};
const XG_SLUGS=['berlin-gifts','berlin-christmas-gifts','berlin-geschenke'];
const GIFTS_HREF_EN='https://www.walkofberlin.com/category/berlin-gifts',GIFTS_HREF_DE='https://www.walkofberlin.com/de/category/berlin-geschenke';
const landingFestive=now=>GIFT_GUIDE.landingFestive&&now<Date.parse(GIFT_GUIDE.festiveUntil);
const homeFestive=now=>GIFT_GUIDE.homeFestive&&now<Date.parse(GIFT_GUIDE.festiveUntil);
const christmasDeadlines=now=>GIFT_GUIDE.deadlines.filter(day=>now<Date.parse(day.until));
const featuredPrintCopy={
 en:{name:'Your Berlin Street in 1928',cta:'Find your street',frame:'Styling example · Frames not included',delivery:'Christmas delivery dates (Germany)',digital:'Digital gifts & vouchers'},
 de:{name:'Deine Berliner Straße um 1928',cta:'Finde deine Straße',frame:'Einrichtungsbeispiel · Ohne Rahmen',delivery:'Weihnachtslieferung (Deutschland)',digital:'Digitale Geschenke & Gutscheine'}
};
// A menu link may carry #xg-<shelf> (Gifts menu "Gifts by email", 28 Nov 2026). The shelves live in the shadow root, where the browser cannot find the anchor, so the landing scrolls to it once its shelves are drawn.
const xgHashScroll=host=>{if(host.__xgHashDone||host.d2Loading||!host.catalogue)return;const m=/^#xg-([a-z]+)$/.exec(location.hash||'');if(!m||!host.xgGuide?.()||!host.shadowRoot?.getElementById('xg-'+m[1]))return;host.__xgHashDone=true;let stop=false;const cancel=()=>{stop=true;};for(const type of ['wheel','touchstart','keydown'])window.addEventListener(type,cancel,{once:true,passive:true});
 // The page settles for a few seconds (pictures, the Black Week line), so the scroll is repeated until the shelf sits at the top or the visitor scrolls.
 [350,1100,2200,3600].forEach(delay=>setTimeout(()=>{if(stop)return;try{const target=host.shadowRoot.getElementById('xg-'+m[1]);if(target&&Math.abs(target.getBoundingClientRect().top)>60)target.scrollIntoView({block:'start'});}catch{}},delay));};
// Review link (29 Nov 2026): the review mail and the stars under the title link to #rw-reviews, but the section sits in the shadow root inside the closed "Product reviews" row, so the browser never found it. Open that row and bring it to the top; repeated while the page settles (on standard product pages the row is built after the first render), stopped when the visitor scrolls.
const rwTopCover=host=>{let bottom=0;const roots=[document,host?.shadowRoot].filter(Boolean);for(let grew=true,round=0;grew&&round<4;round++){grew=false;for(const x of [innerWidth*.2,innerWidth*.5,innerWidth*.8])for(const root of roots)for(let n of root.elementsFromPoint?.(x,bottom+2)||[]){for(;n&&n!==document.body&&n!==document.documentElement;n=n.parentElement||n.getRootNode?.()?.host){const p=getComputedStyle(n).position;if(p==='fixed'||p==='sticky'){const r=n.getBoundingClientRect();if(r.top<=bottom+1&&r.height<=160&&r.bottom>bottom){bottom=r.bottom;grew=true;}break;}}}}return Math.min(bottom,innerHeight/2);};
// The fixed site header and the store bar sit over the top of the window (thin bars pinned at the top, chained; a tall sticky column does not count), so the row stops just under them. A visitor from the review mail also finds the "Write a review" form open; the stars link only opens the reviews.
const rwOpenReviews=(host,smooth,write)=>{const acc=host?.shadowRoot?.querySelector('details.bw-acc-reviews');if(!acc)return false;acc.open=true;if(write){const form=[...acc.querySelectorAll('.rw-reviews details')].find(d=>d.querySelector('form'));if(form)form.open=true;}const go=behavior=>window.scrollTo({top:Math.max(0,acc.getBoundingClientRect().top+scrollY-rwTopCover(host)-8),behavior});if(smooth&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)go('smooth');else{go('auto');requestAnimationFrame(()=>go('auto'));}return true;};
const rwConsumeHash=()=>{try{const h=String(location.hash||'');if(!h.startsWith('#rw-reviews;'))return;const inv={};for(const part of h.slice('#rw-reviews;'.length).split(';')){const eq=part.indexOf('=');if(eq<1)continue;const k=part.slice(0,eq).trim(),v=decodeURIComponent(part.slice(eq+1).trim());if(k==='t'&&v&&v.length<=1024)inv.token=v;else if(k==='r'&&/^[1-5]$/.test(v))inv.rating=Number(v);}if(inv.token||inv.rating)window.__bwReviewInvite={...(window.__bwReviewInvite||{}),...inv};history.replaceState(history.state,'',location.pathname+location.search+'#rw-reviews');}catch{}};
rwConsumeHash();
const rwHashOpen=host=>{rwConsumeHash();if(host.__rwHashDone||host.d2Loading||!host.catalogue||location.hash!=='#rw-reviews')return;host.__rwHashDone=true;let stop=false;const cancel=()=>{stop=true;};for(const type of ['wheel','touchstart','keydown'])window.addEventListener(type,cancel,{once:true,passive:true});
 [350,1100,2200,3600,5200,7500].forEach(delay=>setTimeout(()=>{if(stop)return;try{const acc=host.shadowRoot?.querySelector('details.bw-acc-reviews');if(acc){const top=acc.getBoundingClientRect().top,cover=rwTopCover(host);if(!acc.open||top<cover-2||top>cover+70)rwOpenReviews(host,false,true);}}catch{}},delay));};
if(!window.__rwJump){window.__rwJump=true;document.addEventListener('click',event=>{const path=event.composedPath?.()||[];const a=path.find(n=>n?.tagName==='A'&&n.getAttribute?.('href')==='#rw-reviews');if(!a)return;const host=a.getRootNode?.()?.host;if(!host||!rwOpenReviews(host,true,a.dataset.writeReview==="1"))return;event.preventDefault();event.stopPropagation();},true);}
// Christmas gift guide (17 Nov 2026): themed shelves, a dated post line and festive styling for the two gift landings.
const XG_BOW='<svg class="xg-bow" viewBox="0 0 120 80" aria-hidden="true"><path d="M60 40C44 14 14 6 10 22s24 26 50 18" fill="#E63946"/><path d="M60 40c16-26 46-34 50-18s-24 26-50 18" fill="#c62f3b"/><path d="M60 40l-22 34 12-2 6 8 4-40zM60 40l22 34-12-2-6 8-4-40z" fill="#E63946"/><circle cx="60" cy="40" r="9" fill="#a8222d"/></svg>';
const XG_STAR='<svg class="xg-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.6 6.9 7.4.3-5.8 4.6 2 7.2L12 16.3l-6.2 4.2 2-7.2L2 8.7l7.4-.3z"/></svg>';
const XG_ORN={personal:'M12 3h0a2 2 0 0 1 2 2v1h-4V5a2 2 0 0 1 2-2zm-7 7a7 7 0 1 0 14 0 7 7 0 0 0-14 0z',wear:'M8 3l-5 3 2 5 2-1v11h10V10l2 1 2-5-5-3c-.5 1.5-2 2.5-4 2.5S8.5 4.5 8 3z',xmas:'M12 2l2 4h-4zM12 6l5 8h-3l4 6H6l4-6H7z',mugs:'M5 8h11v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h1.5a2.5 2.5 0 0 1 0 5H16',wall:'M3 4h18v14H3zM6 15l4-5 3 3 2-2 3 4z',email:'M3 6h18v12H3zm0 0l9 7 9-7'};
// Jump chips live in the shadow root; a capture listener on the document scrolls to the shelf before Wix's router sees the hash link.
if(!window.__xgJump){window.__xgJump=true;document.addEventListener('click',event=>{const path=event.composedPath?.()||[];const a=path.find(n=>n?.dataset?.xgJump);if(!a)return;const root=a.getRootNode?.();const target=root?.getElementById?.('xg-'+a.dataset.xgJump);if(!target)return;event.preventDefault();event.stopPropagation();target.scrollIntoView({block:'start',behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});},true);}
P.d2giftGuide=function(page,model,skeleton){
 const de=page.lang==='de',lang=de?'de':'en',g=GIFT_GUIDE,t=g[lang],now=Date.now(),festive=landingFestive(now),dates=christmasDeadlines(now),shelves=g.sections.filter(s=>festive||!s.festive);
 const render=p=>skeleton||this.d2Loading?this.skeletonCard(p):this.card(p);
 const listed=id=>model.products.find(p=>p.wixProductId===id||p.id===id);
 const find=id=>{const file=XG_FILES[id];if(!file)return listed(id);const print=listed(file.from),native=(this.catalogue?.products||this.snapshotRows()||(this.saleListing?this.catalogSnapshot?.products:null)||[]).find(row=>String(row.productPageUrl||'').split(/[?#]/)[0].endsWith('/product-page/'+file.slug)),price=native?.discountedPrice??native?.price;if(!print||!native||native.visible===false||native.inStock===false||!Number.isFinite(price)||price<=0)return null;const l=file[lang];return {...print,id,wixProductId:native.productId,productUrl:'https://www.walkofberlin.com/product-page/'+file.slug,name:l.name,place:l.place,typeLine:l.type,priceCents:Math.round(price*100),requiresOptions:false,priceFrom:false,group:undefined,gallery:undefined};};
 const item=(product,section)=>{const o={...product,...page.cards?.[product.id],...(product.id==='yshouse'?{image:de?'ys-house-sample-de.jpg':'ys-house-sample-en.jpg'}:product.id==='berlin-tree-poster'?this.d2treeCard(product):{})};/* house: the 3:4 sample print (the square card picture is cropped by the 3:4 shelf tile) */try{const u=new URL(o.productUrl);u.searchParams.set('utm_source','store');u.searchParams.set('utm_campaign','gift-guide');u.searchParams.set('utm_content','gifts-'+section+'-'+(de?'de':'en'));o.productUrl=u.href;}catch{}return {...o,cardSummary:this.layer.cardSummary(o.cardSummary||o.description),imageFit:section==='wear'||section==='xmas'?'cover':section==='mugs'?'contain':(o.imageFit||'contain'),...(section==='xmas'?xmasPhoto(product):{})};};
 let voucher='';
 if(page.voucher){try{voucher=this.gift?.giftCardHtml?.(this.d2giftOffers(),page.voucher,{assetUrl:asset,printUrl:this.navigation.STORE_PERSONALISED_PRODUCT,redirecting:this.cartRedirect==='gift'})||'';voucher=this.d2giftTax(voucher);if(skeleton)voucher=voucher.replace(/data-action="gift-add"/g,'data-action="preview-wait" aria-disabled="true" aria-busy="true"');}catch{voucher='';}}
 const offer=blackWeekActive(now)?BLACK_WEEK.copy[lang]:null;
 const offerLine=offer?`<p class="xg-offer bw-raw" data-xg-offer><strong>${esc(offer.name)} ${esc(offer.until)}:</strong> ${esc(offer.title)} ${esc(offer.line)}</p>`:'';
 const more=s=>s.more==='mugs'?this.d2href(MUG_HREF):s.more==='hoodies'?this.navigation.clothingHref('hoodies'):s.more==='clothing'?this.navigation.clothingHref():s.more==='print'?this.navigation.storeHref('print'):'';
 // Our Home in Berlin (22 Dec 2026) stands next to the house poster once it is on sale; with eight cards the desktop shelf goes four across, so none stands alone.
 const sections=shelves.map(s=>{const rows=s.ids.flatMap(id=>id==='yshouse'?[id,'yszuhause']:[id]).map(find).filter(Boolean);const wide=s.id==='personal'&&rows.length>6?'<style>@media(min-width:1101px){:host([design2]) .xg-shelf[data-xg-section="personal"] .d2-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}</style>':'';const cards=(s.id==='wear'?designCards(rows,model.products):rows).map(p=>render(item(p,s.id)));if(s.voucher&&voucher)cards.push(voucher);if(!cards.length)return '';const st=s[de?'de':'en'],href=more(s);
  return `<section class="wrap xg-shelf" id="xg-${s.id}" data-xg-section="${s.id}"><div class="xg-head"><svg class="xg-orn" viewBox="0 0 24 24" aria-hidden="true"><path d="${XG_ORN[s.id]||XG_ORN.personal}"/></svg><div><h2 class="bw-raw">${esc(st.title)}</h2><p class="bw-raw">${esc(st.text)}</p></div>${href?`<a class="xg-more bw-raw" href="${esc(href)}">${esc(st.more)} →</a>`:''}</div>${s.offer?offerLine:''}${wide}<div class="grid category-grid d2-grid${s.voucher?' d2-gifts-grid':''}">${cards.join('')}</div></section>`;}).join('');
 const jump=shelves.filter(s=>s.ids.some(find)).map(s=>`<a href="#xg-${s.id}" data-xg-jump="${s.id}">${esc(s.chip?.[de?'de':'en']||s[de?'de':'en'].title)}</a>`).join('');
 const strip=festive?`<div class="wrap xg-post bw-raw" id="xg-delivery" role="note">${XG_STAR}<div class="xg-post-copy">${dates.length?`<p><strong>${esc(t.by)}</strong></p><ul class="xg-dates">${dates.map(d=>`<li><b>${esc(d[lang][0])}</b> ${esc(d[lang][1])}</li>`).join('')}</ul><p><span>${esc(t.abroad)}</span> <span class="xg-mail">${esc(t.own)} ${esc(t.email)}</span></p>`:`<p><strong>${esc(t.late)}</strong></p>`}</div></div>`:'';
 // Everyday hero (16 Dec 2026). Yusuf found the drawn gift box weak, then passed on a fan of prints and on one hero photograph ("tek header görsel yerine başka bir yaklaşım"): the hero's right side is the jump navigation itself, one picture tile per shelf (the 1928 print large, then mugs, clothing, wall, email), each showing a product of that shelf with the same picture file as its card further down (the large tile: the 1928 print as a wrapped gift, a picture from its product page). On a phone the tiles are one row to swipe; the pictures are not lazy, because a lazy picture in the swipe row stays blank until its tile is swiped into view. The Christmas dress keeps the chips and the gift box.
 const tiles=festive?'':shelves.map(s=>{const tile=XG_TILES[s.id]||{},p=(tile.id&&find(tile.id))||s.ids.map(find).find(Boolean);if(!p)return '';const o=item(p,s.id),src=tile.photo?this.productMedia(tile.photo):this.image(o);return `<a href="#xg-${s.id}" data-xg-jump="${s.id}">${src?`<img class="xg-tile-${tile.photo?'photo':s.id}" src="${esc(src)}" alt="" width="300" height="400" decoding="async">`:''}<span>${esc(tile[de?'de':'en']||s.chip?.[de?'de':'en']||s[de?'de':'en'].title)}</span></a>`;}).join('');
 const gift=festive?`<div class="xg-gift" aria-hidden="true"><div class="xg-box"><span class="xg-ribbon-v"></span><span class="xg-ribbon-h"></span>${XG_BOW}</div></div>`:`<nav class="xg-jump xg-tiles bw-raw" aria-label="${esc(t.jump)}">${tiles}</nav>`;
 // Which gift for whom: one occasion at a time, each with four products (category-guides.js, 2 Jan 2027). The small cards show one price and a short mug name.
 const plain=model&&Object.create(model,{getTwin:{value:()=>null},themeResults:{value:true}}),small=p=>{const before=this.d2Loading;if(skeleton)this.d2Loading=!this.catalogue&&!this.snapshotUsable()&&!this.saleListing;try{return this.card(p,false,'all',plain).replace(/ sizes="[^"]*"/,' sizes="(max-width:740px) calc(50vw - 35px), 220px"').replace(/(class="product-name"[^>]*>)([^<]*)/,(m,tag,name)=>tag+name.replaceAll(' · ','\u00a0· '));}finally{this.d2Loading=before;}};
 const who=guideFile(this)?.giftWhoHtml(lang,{esc,babies:model.products.filter(p=>p.apparelKind==='baby-tee').length,cards:(ids,tab)=>ids.map(find).filter(Boolean).map(p=>small({...item(p,'who-'+tab),...categoryGuides.GIFT_CARDS[p.id]})).join('')}),longText=who?who:page.more?.length?`<section class="wrap xg-long"><div class="d2-intro bw-raw" lang="${lang}"><details class="intro-more"><summary>${de?'Mehr lesen':'Read more'}</summary>${page.more.map(x=>`<p>${esc(x)}</p>`).join('')}</details></div></section>`:'';
 return `<div class="xg${festive?' xg-festive':''}" data-gift-dates="${festive?dates.length:-1}" lang="${de?'de':'en'}"><section class="xg-hero"><div class="xg-snow" aria-hidden="true"></div><div class="wrap xg-hero-inner"><div class="xg-hero-copy"><span class="xg-kicker bw-raw">${XG_STAR}${esc(t.kicker)}</span><h1 class="lead bw-raw">${esc(t.title)}</h1><p class="bw-raw">${esc(t.text)}</p>${festive?`<nav class="xg-jump bw-raw" aria-label="${esc(t.jump)}">${jump}</nav>`:''}</div>${gift}</div></section>${strip}${this.bwShopTrustBar(de)}${longText}${sections}${this.credits?this.credits():''}</div>`;
};
const insertLandingTrust=(html,bar)=>html.includes('<section class="wrap shelf">')?html.replace('<section class="wrap shelf">',bar+'<section class="wrap shelf">'):html;
P.xgGuide=function(){return this.landing?.voucher&&XG_SLUGS.includes(this.skeletonRoute?.().categorySlug)?GIFT_GUIDE:null;};
// The page behind walkofberlin.com/reels (24 Dec 2026): reels-page.js and its data load on this page only; until they arrive the heading and empty covers stand there.
let reelsPage=null,reelsLoad=null;
P.d2reels=function(model,skeleton){
 if(!reelsLoad)reelsLoad=Promise.all([import(asset('reels-page.js')),readStoreJson(asset('data/reels-page.json'),{cache:'no-cache'}).catch(()=>null)]).then(([module,data])=>{reelsPage={module,data};},()=>{reelsPage={failed:true};});
 if(!reelsPage){reelsLoad.then(()=>{if(this.isConnected&&this.landing?.reels)this.render();});return `<section class="wrap intro"><h1 class="lead bw-raw">${esc(this.landing.title)}</h1></section>`;}
 if(reelsPage.failed)return `<section class="wrap intro"><h1 class="lead bw-raw">${esc(this.landing.title)}</h1><p><a href="${esc(this.storeHref('print','stories'))}">${this.campaignGerman()?'Alle Poster ansehen':'Browse all posters'}</a></p></section>`;
 if(!skeleton)reelsPage.module.bind(this);
 return reelsPage.module.page(this,model,skeleton,reelsPage.data,{esc,asset});
};
// The shops: one page for the loading box and the finished page. If a shop's file is lost or breaks, the heading stays with a way on.
const SHOP_LISTS={posters:nav=>nav.storeHref('print'),personal:nav=>nav.STORE_PERSONALISED_PRODUCT,clothing:nav=>nav.clothingHref()+'?collection=all',souvenirs:()=>'https://walkofberlin.com/category/berlin-mugs',digital:nav=>nav.storeHref('print')+'&format=digital'};
P.d2shopPage=function(model,skeleton){
 const id=this.landing.shop,shopPage=shopPages[id],head=`<h1 class="lead bw-raw">${esc(this.landing.title)}</h1>`;
 const plain=loading=>{
  const shelves=this.d2shopShelves(model)||{},list=SHOP_SHELVES[id].flatMap(name=>shelves[name]||[]).slice(0,48),de=this.campaignGerman();
  return `<section class="wrap intro">${head}<p><a href="${esc(this.d2href(SHOP_LISTS[id](this.navigation)))}">${id==='personal'?(de?'Deine Straße um 1928 ansehen':'See your street in 1928'):de?'Alle Produkte ansehen':'See all products'}</a></p></section><section class="wrap shelf"><div class="grid category-grid d2-grid">${list.map(p=>loading||skeleton||this.d2Loading?this.skeletonCard(p):this.card(p)).join('')}</div></section>`;
 };
 if(!shopPage){loadShop(id).then(()=>{if(globalThis.scrollY>200)shopPages[id]={failed:true};   // somebody already reads the list: it stays, the shop comes with the next page
  const box=this.shadowRoot?.querySelector('.skeleton');if(box)box.dataset.key='';if(this.isConnected)this.render();});return plain(true);}
 if(shopPage.failed)return plain();
 try{shopPage.module.bind(this,{asset});return shopPage.module.page(this,model,skeleton,{esc,asset,link:this.d2shopLink()});}
 catch(error){console.error('[bw-shop]',error);return plain();}
};
P.d2shopLink=function(){
 this.spLocal=href=>{const u=new URL(href,location.href);if(['walkofberlin.com','www.walkofberlin.com'].includes(u.hostname)){u.protocol=location.protocol;u.host=location.host;}return u.href;};   // the same host as this page, as d2navigate does
 // The same address rules as the shop cards: German pages under /de, no tags of the November gift promotion.
 return href=>{
  const u=new URL(href,location.href),paper=u.hostname==='editions.walkofberlin.com';
  if(u.host===location.host){u.protocol='https:';u.host='www.walkofberlin.com';u.port='';}
  if(u.searchParams.get('utm_campaign')==='gift-week-202611'){for(const name of ['utm_source','utm_medium','utm_campaign','utm_content'])u.searchParams.delete(name);if(paper)for(const [name,value] of [['utm_source','store'],['utm_medium','internal'],['utm_campaign','newspaper']])u.searchParams.set(name,value);}
  return editionHref(this.d2href(u.href));
 };
};
// The front page: '' when its file is lost, late or broken, then d2home draws the page of 19 December.
P.d2homeHouse=function(model){
 const own=shopPages.home;
 if(!own){homeReady().then(()=>{const box=this.shadowRoot?.querySelector('.skeleton');if(box)box.dataset.key='';if(this.isConnected)this.render();});   // reached from a search or a list of the store: the heading stands there until the file has come
  return `<section class="wrap intro" style="min-height:90vh"><h1 class="lead bw-raw">${this.campaignGerman()?'Jeder hat sein eigenes Berlin.':'Everyone has their own Berlin.'}</h1></section>`;}
 if(own.failed)return '';
 try{own.module.bind(this,{asset});return own.module.page(this,model,false,{esc,asset,link:this.d2shopLink()});}
 catch(error){console.error('[bw-home]',error);this.homeThemeTitle='';return '';}
};
// The one shop a product belongs to (26 Dec 2026). Vouchers belong to none.
P.d2shopOf=function(p){
 if(!p)return '';
 const cats=p.categoryIds||[],id=String(p.id||'');
 if(/^(?:ys|np-)|^(?:berlin-tree-poster|berlin-street-sign|my-line|dein-berlin-2027)$/.test(id)||cats.some(c=>c==='personalised'||c==='newspapers'))return 'personal';
 if(p.group==='apparel')return p.apparelKind==='tote'?'souvenirs':'clothing';
 if(cats.some(c=>c==='audio'||c==='guides')||isDigital(p))return 'digital';
 if(p.group==='berlin-mugs'||cats.includes('calendar'))return 'souvenirs';
 return cats.includes('print')?'posters':'';
};
// "Store / name" becomes "Posters / name": the first word leads to the product's own shop. About the same length, so the first screen of a product page does not move.
P.d2shopCrumb=function(root,product){
 const shop=this.d2shopOf(product),group=shop&&this.d2groups().find(g=>g.id===shop),first=root.querySelector('.breadcrumb')?.firstElementChild;
 if(!group||!first)return;
 first.textContent=group.label;first.classList.add('bw-raw');first.dataset.shop=shop;if(first.tagName==='A')first.setAttribute('href',group.href);   // data-shop: afterRender leaves this word alone
};
P.d2shopTyping=function(old){if(this.landing?.shop)shopPages[this.landing.shop]?.module?.keepTyping?.(this,old);};
P.d2reelCredits=function(){return reelsPage?.module?.credits(reelsPage.data,this.campaignGerman(),esc)||'';};
// The sayings page: its open text takes the place of the folded one. The loading box and the finished page both draw their intro with introHtml.
const plainIntro=P.introHtml;P.introHtml=function(...args){const html=plainIntro.apply(this,args);if(typeof location==='undefined'||!/\/berliner-sprueche\/?$/.test(location.pathname))return html;const g=guideHtml(this,'berliner-sprueche');return g?html.replace(/<details class="intro-more">[\s\S]*?<\/details>/,()=>g):html;};
P.makerNote=function(){
 if(this.context?.mode==='product'){
  const id=this.context.productId;
  const note=this.presentationAll?.find(p=>p.wixProductId===id)?.descriptionNote;
  if(!note)return '';
  const lang=location.pathname.startsWith('/de/')||this.campaignGerman()?'de':'en';
  return '<div class="wrap bw-raw" lang="'+lang+'"><p data-product-description-note style="max-width:65ch;margin:24px auto 36px;line-height:1.55">'+esc(note[lang])+'</p></div>';
 }
 if(this.context?.mode!=='shop'||!guidePage())return '';
 const slug=location.pathname.split('/').filter(Boolean).pop();
 if(!categoryGuides)guideHtml(this,slug);
 const note=categoryGuides?.MAKER_NOTES?.[slug];
 if(!note)return '';
 const de=location.pathname.startsWith('/de/')||this.campaignGerman()||note[0]===note[1];
 return '<div class="wrap bw-raw" lang="'+(de?'de':'en')+'"><p data-maker-note style="max-width:65ch;margin:24px auto 36px;line-height:1.55">'+esc(note[de?1:0])+'</p></div>';
};
P.landingView=function(){if(this.landing?.shop)return this.d2shopPage(this.model||this.skeletonModel,false);if(this.landing?.reels)return this.d2reels(this.model||this.skeletonModel,false);if(this.xgGuide()){const t=document.createElement('template');t.innerHTML=this.d2giftGuide(this.landing,this.model||this.skeletonModel,false);for(const price of t.content.querySelectorAll('[data-gift-card] .gift-card-prices>div'))price.classList.add('price');if(this.campaignGerman())for(const a of t.content.querySelectorAll('a[href]:not([href^="#"])'))a.setAttribute('href',this.d2href(a.getAttribute('href')));return t.innerHTML;}
 const html=insertLandingTrust(old.landingView.call(this),this.bwShopTrustBar(this.landing?.lang==='de'||this.campaignGerman())),t=document.createElement('template');t.innerHTML=html;if(this.landing?.voucher)t.content.querySelector('.category-grid')?.classList.add('d2-gifts-grid');const sortGrid=this.landing?.category&&!this.landing.productIds&&!this.landing.voucher?t.content.querySelector('.category-grid'):null;if(sortGrid)this.d2sortLanding(sortGrid,this.model||this.skeletonModel);this.d2landingFirst(t.content);for(const price of t.content.querySelectorAll('[data-gift-card] .gift-card-prices>div'))price.classList.add('price');if(this.campaignGerman())for(const a of t.content.querySelectorAll('a[href]'))a.setAttribute('href',this.d2href(a.getAttribute('href')));return t.innerHTML;};
 // 30 Nov 2026 (audit LP-1 / CR-2): the poster landing is sorted and carries the sort bar on the finished page, so the loading box draws the same list. One block for both.
 P.d2sortLanding=function(grid,model){const cards=[...grid.children].filter(c=>c.dataset.product),byId=new Map(cards.map(c=>[c.dataset.product,c])),ps=cards.map(c=>model.products.find(p=>p.id===c.dataset.product)).filter(Boolean);if(ps.length===cards.length&&ps.length>1){const sorted=this.d2sortCards(ps,model),tools=this.d2tools(sorted,model,{use:FILTERS_FOR[this.landing.category]||[],first:this.d2productsFirst?.()});for(const p of sorted){const card=byId.get(p.id);card.hidden=tools.card(p.id,'<article ')!=='<article ';grid.append(card);}grid.dataset.d2Filtered='';grid.insertAdjacentHTML('beforebegin',tools.bar);grid.insertAdjacentHTML('afterend',tools.tail);}};
 P.d2sortLandingHtml=function(html,model){if(!(this.landing?.category&&!this.landing.productIds&&!this.landing.voucher))return html;const t=document.createElement('template');t.innerHTML=html;const grid=t.content.querySelector('.category-grid');if(grid)this.d2sortLanding(grid,model);return t.innerHTML;};
 // The gift voucher card in the loading box: the offers come from the catalogue copy (the live read does not exist yet). The buy buttons stay locked.
 P.d2giftOffers=function(){if(this.catalogue)return this.giftOffersAll();const rows=this.snapshotRows()||(this.saleListing?this.catalogSnapshot?.products:null);if(!rows||!this.gift||!this.presentation)return [];return this.gift.giftOffers({products:rows},this.presentation,money).map(o=>({...o,campaignHtml:this.campaignPrice({source:'wix',wixProductId:o.id,currency:o.row.currency,priceCents:Math.round(o.price*100)},o.price)}));};
 // 24 Dec 2026 (Yusuf: "her ürünün altına yazmak lazım ... Standart"): one line under the price of everything I ship. "In Germany" on purpose: that is free on every
 // physical product (all nine Wix delivery profiles read that day), while mugs cost EUR 4.90 to the rest of the EU and 65 posters ship within Germany only.
 P.d2ships=function(p){return !!p&&!p.soon&&(p.source!=='external'||/^np-/.test(p.id||''))&&!p.unavailable&&!isDigital(p)&&!/^gift-|-digital-file$/.test(p.id||'');};
 P.d2shipText=function(){return this.campaignGerman()?'Gratisversand in Deutschland':'Free shipping in Germany';};
 P.d2shipLine=function(p){return p?.soon?`<span class="d2-ship">${this.campaignGerman()?'Bald bestellbar':'Available soon'}</span>`:this.d2ships(p)?`<span class="d2-ship">${esc(this.d2shipText())}</span>`:'';};
 P.d2posterPrice=function(product,twin,format){
  const line=(label,p)=>Number.isFinite(p?.priceCents)?`<span class="d2-price-line"><span class="d2-price-label">${esc(label)}</span> ${this.campaignPrice(p).replace(/^(Ab|From) /,m=>m.toLowerCase())}</span>`:'';
  if(format!=='all')return line(this.d2text(format==='digital'?'Digital file':'Printed poster'),product)+(format==='digital'?'':this.d2shipLine?.(product)||'');
  const [print,file]=isDigital(product)?[twin,product]:[product,twin];
  return `<span class="d2-price-pair">${line(this.d2text('Poster'),print)}${this.d2shipLine?.(print)||''}${line('Download',file)}</span>`;
 };
 // 22 Dec 2026: a chosen option in the German cart reads German ("Farbe: Sportgrau"). DISPLAY ONLY, the cart data keeps the Wix words. Only the option names Wix adds are
 // touched, never a text the buyer typed; a value without a German word stays as it is (paper names read the same as in the menu they were chosen from).
 P.optionDe=function({title,value}={}){
  if(!Object.hasOwn(OPTION_TITLES_DE,title))return null;
  const text=String(value??''),words=OPTION_VALUES_DE[title]||{};
  return {title:OPTION_TITLES_DE[title],value:title==='Color'&&!Object.hasOwn(words,text)?colorName(text,true):Object.hasOwn(words,text)?words[text]:title==='Size'?text.replace(/^(\d+) months$/,'$1 Monate'):text};
 };
 const posterOptions=P.posterOptions;P.posterOptions=function(product,pack){const html=posterOptions.call(this,product,pack);if(!this.campaignGerman()||product.group!=='apparel')return html;const t=document.createElement('template');t.innerHTML=html;for(const option of t.content.querySelectorAll('[data-poster-option=Color] option'))option.textContent=colorName(option.value,true);return t.innerHTML;};
 P.d2moneyEn=function(currency,value){const code=String(currency||'EUR').toUpperCase();return ({EUR:'€',USD:'$',GBP:'£'}[code]||code+' ')+Number(value).toFixed(2);};   // English prices: euro sign first, like the cart and the poster cards ("€59.90"); 30 Nov 2026 round 2: tees and hoodies said "EUR 59.90"
 P.d2hoodiePrice=function(p,value=p.priceCents/100){return this.campaignGerman()?new Intl.NumberFormat('de-DE',{style:'currency',currency:p.currency}).format(value):this.d2moneyEn(p.currency,value);};
 P.d2text=function(en){return displayName(this.campaignGerman()?(QUALITY_TEXT[en]||DESIGN2_TEXT[en]||translations?.['design2:'+en]||translations?.[en]||en):en);};
 P.d2href=function(href){
  const url=this.navigation.design2Href(href,this.campaignGerman());
  // These English products open at their canonical product paths.
  return url.replace(/^https:\/\/www\.walkofberlin\.com\/de(\/products\/(?:hidden-berlin-(?:photo-missions|virtual-tour)|berlin-now-that-you-live-here))(?=[/?#]|$)/,'https://www.walkofberlin.com$1');
 };
 P.storeHref=function(...args){return this.d2href(old.storeHref.apply(this,args));};
 P.d2explore=function(p){return p.source==='external'&&p.categoryIds?.some(c=>['audio','guides'].includes(c));};
 P.d2languageNote=function(){return this.campaignGerman()?`<p class="d2-language-note bw-raw">${esc(this.d2text('All in English'))}</p>`:'';};
 P.d2product=function(p){
  if(!this.campaignGerman())return {...p,name:this.productDisplayName(p,displayName(p.name))};
  const override=this.navigation.GIFT_CARDS_DE?.[p.id]||{};
  const target=override.productUrl||p.productUrl;
  const image=override.image||(p.image==='berlin-tree-card.jpg'?treeSample(true):p.image==='ys-sample.jpg'?'ys-sample-de.jpg':p.image==='ys-house-sample-en.jpg'?'ys-house-sample-de.jpg':p.image);
  const trAlt=a=>a?(translations?.['@alt: '+a]||a):a;
  const cardPhoto=p.cardPhoto?{...p.cardPhoto,alt:trAlt(p.cardPhoto.alt)}:undefined;
  const apparelMedia=p.apparelMedia?.printDetail?{...p.apparelMedia,printDetail:{...p.apparelMedia.printDetail,alt:trAlt(p.apparelMedia.printDetail.alt)}}:p.apparelMedia;
  return {...p,name:this.productDisplayName(p,displayName(this.d2explore(p)?p.name:override.name||this.d2text(p.name))),place:override.place||this.d2text(p.place),alt:trAlt(p.alt),image,cardPhoto,apparelMedia,typeLine:['np-first-day','np-last-day'].includes(p.id)?this.d2text(p.typeLine)+' · ENGLISCH':p.typeLine,productUrl:this.d2href(target)};
 };
 P.d2groups=function(){return this.navigation.STORE_MENU_DESIGN2.map(g=>({...g,label:this.d2text(g.label),href:this.d2href(this.campaignGerman()&&g.hrefDe?g.hrefDe:g.href),items:g.items.map(i=>({...i,label:this.d2text(i.label),href:this.d2href(this.campaignGerman()&&i.hrefDe?i.hrefDe:i.href)}))}));};
 P.langSwitch=function(){const t=document.createElement('template');t.innerHTML=old.langSwitch.call(this);const slug=location.pathname.split('/').filter(Boolean).at(-1),en=t.content.querySelector('[hreflang="en"]'),de=t.content.querySelector('[hreflang="de"]');let target;
 if(slug==='berlin-kalender-2027')target=this.navigation.storeHref('calendar');else if(slug==='berlin-geschenke')target=GIFTS_HREF_EN;else if(slug==='berlin-poster')target='https://www.walkofberlin.com/category/berlin-posters';
 if(target&&en){const u=new URL(target),original=new URL(en.getAttribute('href'),location.origin);for(const [k,v] of original.searchParams)if(k!=='lang'&&k!=='baseline')u.searchParams.set(k,v);en.setAttribute('href',u.href);}
 if((slug==='berlin-gifts'||slug==='berlin-christmas-gifts')&&de){const u=new URL(de.getAttribute('href'),location.origin);u.pathname='/de/category/berlin-geschenke';de.setAttribute('href',u.pathname+u.search);}
 const choices=this.posterChoices?.[this.productViewId()];for(const a of t.content.querySelectorAll('a')){const u=new URL(a.getAttribute('href'),location.origin);if(choices?.Size)u.searchParams.set('size',choices.Size);if(choices?.Paper)u.searchParams.set('paper',choices.Paper);if(choices?.Color)u.searchParams.set('color',choices.Color);u.hash=location.hash;a.setAttribute('href',languageUrl(u.href,a.hreflang));}return t.innerHTML;};

 P.d2search=function(id='d2-query'){return `<form class="d2-search bw-raw" role="search" data-d2-search><label class="sr-only" for="${id}">${esc(this.d2text('Search the store'))}</label><input id="${id}" name="q" type="search" maxlength="100" autocomplete="off" placeholder="${esc(this.d2text(window.matchMedia?.('(min-width:741px) and (max-width:1100px)').matches ? 'Search' : 'Search the store…'))}" value="${esc(new URLSearchParams(location.search).get('q')||'')}"><button type="submit" aria-label="${esc(this.d2text('Search'))}">${esc(this.d2text('Search'))}</button></form>`;};
 // 19 Dec 2026 (Yusuf: "hepsini tek seferde düzelt"): the store bar had no Walk of Berlin name and no way back to the site, tour or blog except the footer.
 // A thin strip above the bar on the store home and listing pages; it scrolls away, the bar below stays sticky. Product and cart pages keep their tuned first screen.
 P.siteStrip=function(){const de=this.campaignGerman();return `<nav class="bw-site-strip bw-raw" aria-label="Walk of Berlin"><div class="wrap"><a class="bw-site-home" href="https://www.walkofberlin.com/${de?'?bw_lang=de':''}" aria-label="${de?'Walk of Berlin Startseite':'Walk of Berlin home'}"><img src="https://fenerszymanski.github.io/berlinwalk-widgets/assets/walkofberlin-wordmark-green.png" alt="Walk of Berlin" width="900" height="142" decoding="async"></a><span><a href="https://www.walkofberlin.com/berlin-then-and-now">${de?'Stadtführung':'Walking tour'}</a><a href="https://www.walkofberlin.com/${de?'de/':''}blog">Blog</a></span></div></nav>`;};
 // 19 Dec 2026 (Yusuf: "store iç sayfalarda o ... walk of berlin kısa bandı yok. onu store geneline yayalım"): the site strip sits above the store bar on every store page (listing, product, cart).
 // 26 Dec 2026: the groups are the five shops. The first line opens the shop itself, the lines under it its shelves.
 P.shopbar=function(){const de=this.campaignGerman(),groups=this.d2groups(),product=this.skeletonRoute().mode!=='shop';return `${this.siteStrip()}<aside class="shopbar d2-bar bw-raw"><div class="wrap d2-bar-row"><a class="shopbar-home" aria-label="${esc(this.d2text('Store home'))}" href="${esc(this.storeHref())}">${STORE_LOGO}</a><button type="button" class="d2-browse" aria-expanded="false" aria-controls="d2-groups" data-d2-browse>${esc(this.d2text('Browse categories'))}</button><nav class="d2-groups${de?' d2-groups-de':''}" id="d2-groups" aria-label="${esc(this.d2text('Store categories'))}">${groups.map(g=>`<div class="d2-group"><button type="button" aria-expanded="false" aria-controls="d2-menu-${g.id}" data-d2-group="${g.id}"${!product&&this.landing?.shop===g.id?' aria-current="page"':''}>${esc(g.label)}</button><div class="d2-menu" id="d2-menu-${g.id}" hidden>${de&&g.noteDe?`<small class="d2-menu-note">${esc(g.noteDe)}</small>`:''}<a class="d2-all" data-city-link="${esc(g.id)}" href="${esc(g.href)}">${esc(g.label)} →</a>${g.items.map(i=>`<a href="${esc(i.href)}">${esc(i.label)}</a>`).join('')}</div></div>`).join('')}</nav><div class="d2-bar-search ${product?'d2-compact-search':''}">${this.d2search()}</div><button type="button" class="d2-search-toggle" data-d2-search-toggle aria-expanded="false" aria-label="${esc(this.d2text('Search the store'))}"><img src="${esc(asset('assets/design2/search.svg?v=1'))}" width="20" height="20" alt=""></button>${this.langSwitch()}<a class="cart-link" href="${esc(cartPageUrl(this.campaignGerman()))}"><span>${esc(this.d2text('Cart'))} (<span class="d2-cart-count">${this.cart?this.cart.count:'…'}</span>)</span></a></div></aside>`;};
 P.skeletonBar=function(){return this.shopbar();};
 P.d2cardNative=function(product){
  const row=(this.catalogue?.products||this.snapshotRows()||(this.saleListing?this.catalogSnapshot?.products:null))?.find(row=>row.productId===product.wixProductId);
  return this.listingRow(row);
 };
 P.d2swatches=function(product,color,enabled){
  const colors=apparelCardColors(product,this.d2cardNative(product));
  if(!colors.length)return '';
  const de=this.campaignGerman();
  return `<div class="d2-color-options" role="group" aria-label="${de?'Verfügbare Farben':'Available colours'}">${colors.map(value=>`<button type="button" class="d2-color-swatch" data-d2-color="${esc(value)}" data-d2-color-product="${esc(product.id)}" aria-label="${esc(colorName(value,de))}" title="${esc(colorName(value,de))}" aria-pressed="${value===color}" ${enabled?'':'disabled'} style="--swatch:${COLOR_SWATCHES[value][0]}"><span aria-hidden="true"></span></button>`).join('')}<span class="d2-color-name" aria-live="polite">${esc(colorName(color,de))}</span></div>`;
 };
 P.card=function(product,feature=false,format='all',model=this.model||this.skeletonModel){
  // The full catalogue has separate cards for paper and file. Each shows
  // the price and shipping terms of the edition its link actually opens.
  if(format==='separate')format=isDigital(product)?'digital':'printed';
  const merged=!!qualityOf(product);
  if(merged){
   product=this.d2filterMember(designRepresentative(product,model?.products||[product]),model);
   product={...product,name:designName(product),typeLine:'UNISEX T-SHIRT · CLASSIC / PREMIUM'};
  }
  if(this.context.mode==='cart')return old.card.call(this,this.d2product(product),feature);
  const apparel=product.group==='apparel',poster=product.categoryIds?.includes('print');
  const ready=!this.d2Loading&&(!apparel||(product.priceCents>0&&/^https:\/\/[^/]+\/(?:de\/)?product-page\/[^/?#]+/.test(product.productUrl)));
  const color=apparelCardSelection(product,this.d2filterColor(product)||apparelSelections.get(product.id),this.d2cardNative(product));
  let p=this.d2product(ready&&product.apparelKind!=='baby-tee'?apparelCardProduct(product,color):product);
  // Keep the selected colour and the same destination on the photo, title and CTA, including a swatch redraw.
  if(ready&&apparel&&p.id.startsWith('shirt-')&&this.campaignGerman()&&globalThis.location?.search?.includes('motiv=')){
   const link=boroughShirtLink(p,location.search);
   if(link!==p.productUrl)p={...p,productUrl:link};
  }
  if(model?.themeResults){
   // Compact translated catalogue names only on these cards. Keep canonical
   // product titles, the translation lookup and the product page untouched.
   const cleanName=s=>s?.replace(/\s*\u2014\s*|\s+\u2013\s+/g,', ');
   p.name=cleanName(p.name.replace(/\.? (?:(?:Berlin )?Ceramic Mug|Keramiktasse)(?: [\u2013-]|,) 325 ml(?: \(11 oz\))?$/i,this.campaignGerman()?' Tasse':' mug'));
   p.place=cleanName(p.place);
  }
  const href=apparel&&!ready?'':editionHref(p.productUrl);
  const twin=poster?model?.getTwin(product):null;
  const typeLine=this.d2text(p.typeLine||'');
  const type=product.apparelKind==='hoodie'?this.cardType(product,model)
   :product.id==='my-line'?(this.campaignGerman()?'Personalisierter Streckendruck':'Personalised route print')
   :poster?(product.id==='berlin-tree-poster'?displayName(this.campaignGerman()?'Gerahmter Druck':'Framed print'):this.d2text(twin?'Printed / Digital':isDigital(product)?'Digital file':'Printed poster'))
   :this.d2explore(product)?typeLine.replace(/ · ENGLISCH$/,''):typeLine;
  const art={...p,imageFit:product.source==='external'||poster?'contain':p.imageFit};
  const tile=href?this.tile(art):this.tile({...art,productUrl:null}).replace(' href="#"','');
  let price='';
  if(!ready&&product.source!=='external'){
   // The loading box reserves the same lines as the finished card (1 Dec 2026: a poster with a twin or a fixed format has the two-line "Poster / File" price, the box had one grey line, +25 px per card row): label words are not prices, every amount stays a grey block.
   const grey='<span class="sk-block sk-price"></span>',line=label=>`<span class="d2-price-line"><span class="d2-price-label">${esc(this.d2text(label))}</span> ${grey}</span>`;
   price=poster&&format==='all'&&twin?`<span class="d2-price-pair">${line('Poster')}${this.d2shipLine?.(isDigital(product)?twin:product)||''}${line('Download')}</span>`:poster&&format!=='all'?line(format==='digital'?'Digital file':'Printed poster')+(format==='digital'?'':this.d2shipLine?.(product)||''):grey+(this.d2shipLine?.(product)||'');
  }
  else if(poster&&(format!=='all'||twin))price=this.d2posterPrice(product,twin,format);
  else if(Number.isFinite(product.priceCents)){
   if(product.apparelKind==='hoodie')price=this.d2hoodiePrice(product);
   else if(merged)price=this.campaignGerman()?'ab '+new Intl.NumberFormat('de-DE',{style:'currency',currency:product.currency}).format(product.priceCents/100):'From '+this.d2moneyEn(product.currency,product.priceCents/100);
   else price=this.campaignPrice(product);
   if(price)price+=this.d2shipLine?.(product)||'';
  }
  const mug=product.group==='berlin-mugs', paired=poster&&format==='all'&&twin;
  const mugName=mug?p.name.replace(/(?: Berlin Ceramic Mug|(?:,| [–-]) Berliner Keramiktasse)\s*[-–].*$/i,'').trim():'';
  const shortName=mug&&mugName!==p.name?(this.campaignGerman()?'Tasse '+mugName:mugName+' mug'):p.name;
  const summary=mug?'':`<span class="place">${esc(p.place)}</span>${poster&&(format!=='all'||paired)?'':`<span class="type">${esc(type)}</span>`}`;
  const external=product.source==='external'?'d2-external '+(product.id.startsWith('np-')?'d2-paper-cover':product.id.startsWith('gd-')?'d2-green-cover':'d2-dark-cover'):'';
  return `<article class="${feature?'feature':'card'} d2-card ${external} bw-raw" data-product="${esc(product.id)}" ${apparel&&ready?'data-d2-apparel-ready':''}>${tile}<div class="${feature?'feature-copy':'card-copy'}"><a class="product-name"${href?` href="${esc(href)}"`:''}>${esc(shortName)}</a>${summary}${this.d2swatches(product,color,ready)}<div class="card-bottom"><span class="price">${price}</span>${href?`<a class="d2-card-link sr-only" href="${esc(href)}">${esc(this.d2text('View design'))}: ${esc(p.name)}</a>`:''}</div></div></article>`;
 };
 P.skeletonCard=function(p,feature=false,format='all'){
  const before=this.d2Loading;
  this.d2Loading=!this.catalogue&&!this.snapshotUsable()&&!this.saleListing;
  try{return this.card(p,feature,format,this.skeletonModel);}finally{this.d2Loading=before;}
 };
 P.d2collections=function(){
  const format=new URLSearchParams(location.search).get('format');
  const links=this.navigation.STORE_POSTER_COLLECTIONS.map(({id,label,de})=>{
   const href=new URL(this.d2href(this.storeHref('print',id)));
   if(['printed','digital'].includes(format))href.searchParams.set('format',format);
   const active=this.category==='print'&&this.filter===id?' aria-current="page"':'';
   return `<a href="${esc(href.href)}"${active}>${esc(this.campaignGerman()?de:label)}</a>`;
  });
  return `<nav class="d2-collections bw-raw" aria-label="${esc(this.d2text('Collections'))}">${links.join('')}</nav>`;
 };
 P.d2personal=function(model){
  const streetLabel='Find your street',de=this.campaignGerman();
  // Keep the calendar conditional on the live catalog. The sign follows the aerial prints.
  const live=id=>model.products.some(p=>p.id===id&&!p.unavailable&&p.priceCents>0&&p.productUrl);
  const products=[['ys',streetLabel],['ys1979',streetLabel],['yshouse','Find your house'],['dein-berlin-2027','Make your calendar']];
  if(live('yszuhause'))products.splice(3,0,['yszuhause',de?'Karte gestalten':'Design your map']);
  if(live('strasse3d'))products.splice(1,0,['strasse3d',de?'Modell gestalten':'Design your model']);
  if(live('berlin-street-sign'))products.push(['berlin-street-sign',de?'Schild gestalten':'Design your sign']);
  if(live('my-line'))products.push(['my-line',de?'Strecke gestalten':'Design your route']);
  const count=products.filter(([id])=>live(id)).length;
  const style=count===4?`<style>
   @media(max-width:740px){:host([design2]) .d2-personal-grid.d2-personal-four{grid-auto-rows:1fr}}
  </style>`:count===3?`<style>
   @media(min-width:1100px){:host([design2]) .d2-personal-grid.d2-personal-three{grid-template-columns:repeat(3,minmax(0,1fr))}}
   @media(max-width:740px){:host([design2]) .d2-personal-grid.d2-personal-three{grid-auto-rows:1fr}}
  </style>`:'';
  const cards=products.map(([id,label])=>{
   const p=model.products.find(item=>item.id===id);
   if(!p||!live(id))return '';
   const names={'my-line':'My Line',ys:de?'Deine Straße um 1928':'Your street in 1928',ys1979:de?'West-Berlin 1979':'West Berlin in 1979',yshouse:de?'Dein Haus im Wandel':'Your house over time',yszuhause:de?'Unser Zuhause':'Our home',strasse3d:de?'Deine Straße in 3D':'Your street in 3D','berlin-street-sign':de?'Dein Straßenschild':'Your street sign'};
   const captions={'my-line':de?'Die Strecke zwischen euren Wohnungen':'The line between your two homes',ys:de?'Deine Adresse damals und heute':'Your address then and now',ys1979:de?'Deine Straße aus der Luft':'Your street from above',yshouse:de?'Ein Haus, vier Aufnahmen':'One house, four images',yszuhause:de?'Deine Adresse auf der Berlin-Karte':'Your address on a Berlin map',strasse3d:de?'Dein Haus in Farbe, als 3D-Druck':'Your house in colour, 3D printed','berlin-street-sign':de?'Dein Name auf Aluminium':'Your name on aluminium'};
   const item=this.d2product(p),href=esc(item.productUrl);
   const img=this.image(id==='dein-berlin-2027'?{...item,image:'design2/calendar-cover.webp?v=1'}:id==='yshouse'?{...item,image:this.campaignGerman()?'ys-house-sample-de.jpg':'ys-house-sample-en.jpg'}:item);   // the 3:4 sample print, not the square card picture
   const price=this.d2Loading?'<span class="sk-block sk-price"></span>':this.campaignPrice(p);
   return `<article class="d2-personal-card bw-raw" data-product="${esc(id)}">
    <a class="d2-sample" href="${href}"><img src="${esc(img)}"${this.cardSrcset?.(img)||''} alt="${esc(item.alt||item.name)}" width="600" height="600" loading="lazy"></a>
    <div><h2><a href="${href}">${esc(names[id]||item.name)}</a></h2><p>${esc(captions[id]||item.place)}</p>
     <span class="price">${price}${this.d2shipLine?.(p)||''}</span><a class="outline" href="${href}">${esc(id==='berlin-street-sign'||id==='my-line'||id==='yszuhause'||id==='strasse3d'?label:this.d2text(label))}</a>
    </div>
   </article>`;
  }).join('');
  return `${style}<section class="wrap d2-personal"><div class="d2-personal-grid${count===4?' d2-personal-four':count===3?' d2-personal-three':''}">${cards}</div></section>`;
 };
 // 4 Dec 2026 (Yusuf: "store ana sayfaya ... bu ürün feature olsun"): Your Berlin Tree as one wide featured card above the four personal cards
 // (picture left, text right; one column on phones). Its own block, so the two-by-two grid and its equal heights stay as they were.
 // The tree as a small card on shelves and in Similar designs: short name, a place line that says what it is, the 3:4 example print in the page's language,
 // and one price like its neighbours (the digital twin stays a format on its own page; without this the card drew "Printed / Digital" and two price lines).
 // 10 Dec 2026 (framed-only release, Yusuf: "Evet, bul ve ekle"): the tree card's type line says "Framed print" / "Gerahmter Druck" in card(), not "Printed poster".
 P.d2treeCard=function(p){return {...p,image:treeSample(this.campaignGerman()),name:this.d2text('Your Berlin Tree'),place:this.d2text('A real street tree from your birth year'),alternativeProductId:undefined};};
 P.d2treeFeature=function(model){
  const p=model.products.find(x=>x.id==='berlin-tree-poster');
  if(!p||p.unavailable||!(p.priceCents>0)||!p.productUrl)return '';
  const item=this.d2product(p),href=esc(item.productUrl),img=this.image({...item,image:treeSample(this.campaignGerman())});
  const price=this.d2Loading?'<span class="sk-block sk-price"></span>':this.campaignPrice(p);
  return `<style>
   :host([design2]) .d2-tree-feature{display:grid;grid-template-columns:minmax(0,260px) minmax(0,1fr);gap:32px;align-items:center;margin-bottom:28px;padding:24px 28px;background:#e7ece3;min-width:0}
   :host([design2]) .d2-tree-feature .d2-sample{display:block}
   :host([design2]) .d2-tree-feature .d2-sample img{display:block;width:100%;height:auto;aspect-ratio:3/4;object-fit:contain;box-shadow:0 2px 10px rgba(18,61,24,.18)}
   :host([design2]) .d2-tree-feature .d2-new{display:inline-block;margin:0 0 10px;padding:3px 9px;background:var(--green);color:var(--cream);font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
   :host([design2]) .d2-tree-feature h2{font-size:32px;margin:0 0 10px}
   :host([design2]) .d2-tree-feature h2 a{text-decoration:none}
   :host([design2]) .d2-tree-feature p{font-size:16px;line-height:1.45;color:var(--ink);max-width:48ch;margin:0 0 12px}
   :host([design2]) .d2-tree-feature .price{display:block;margin-bottom:14px}
   :host([design2]) .d2-tree-feature .outline{font-size:14px;display:inline-flex;min-height:44px;align-items:center;justify-content:center}
   @media(max-width:740px){:host([design2]) .d2-tree-feature{grid-template-columns:38% minmax(0,1fr);gap:16px;padding:14px;margin-bottom:16px}:host([design2]) .d2-tree-feature h2{font-size:24px}:host([design2]) .d2-tree-feature p{font-size:14px;margin-bottom:8px}:host([design2]) .d2-tree-feature .outline{font-size:13px;padding:7px 12px}}
   @media(max-width:360px){:host([design2]) .d2-tree-feature{grid-template-columns:minmax(0,1fr)}:host([design2]) .d2-tree-feature .d2-sample{max-width:200px;width:100%;margin-inline:auto}}
  </style><article class="d2-tree-feature bw-raw" data-product="berlin-tree-poster">
   <a class="d2-sample" href="${href}"><img src="${esc(img)}"${this.cardSrcset?.(img)||''} alt="${esc(this.d2text('Your Berlin Tree: example print of a real Berlin street tree with a name'))}" width="900" height="1200" loading="lazy"></a>
   <div><span class="d2-new">${esc(this.d2text('New'))}</span><h2><a href="${href}">${esc(this.d2text('Your Berlin Tree'))}</a></h2><p>${esc(this.d2text('A real Berlin street tree from your birth year, as a print with your name.'))}</p>
    <span class="price">${price}${this.d2shipLine?.(p)||''}</span><a class="outline" href="${href}">${esc(this.d2text('Find your tree'))}</a>
   </div>
  </article>`;
 };
 P.d2xmas=function(model){
  if(!homeFestive(Date.now()))return '';
  const products=XMAS_HOODIES.map(id=>model.products.find(p=>p.id===id)).filter(Boolean);
  if(products.length<3)return '';
  const t=XMAS_HOODIE_TEXT[this.campaignGerman()?'de':'en'],href=this.d2href(this.navigation.clothingHref('hoodies'));
  const cards=products.slice(0,products.length-products.length%3).map(p=>{const o={...p,imageFit:'cover',...xmasPhoto(p)};return this.d2Loading?this.skeletonCard(o):this.card(o);});
  // 27 Nov 2026 (Yusuf: "bu vitrindeki ürünler için %25 ikinciyi al kampanyamızın da bilgisi olsa mı daha iyi olmaz mı"): all six hoodies sit in the
  // Black Week collection (Wix query, 27 Nov), so the shelf carries the Black Week line while the offer runs and every shown hoodie is eligible.
  const offer=this.d2bwShelfLine(products.slice(0,cards.length));
  return `<section class="wrap d2-shelf" data-d2-xmas><div class="d2-clothing-head bw-raw"><h2 class="d2-section-title">${esc(t.title)}</h2><a href="${esc(href)}">${esc(t.more)} →</a></div><p class="bw-raw">${esc(t.text)}</p>${offer}<div class="grid category-grid d2-grid">${cards.join('')}</div></section>`;
 };
 // Black Week on every store home shelf in its scope (Yusuf, 27 Nov 2026: "sadece onlar değil, kapsam dahilindeki hepsi"): a shelf with at least one printed
 // item from the Black Week collection carries the Black Week line (offerLineHtml names the offer and its scope). Digital cards never count.
 P.d2bwShelfLine=function(products){
  if(!blackWeekActive()||!products.some(p=>p&&!isDigital(p)&&blackWeekEligibleRow(this.d2cardNative(p))))return '';
  const line=offerLineHtml({de:this.campaignGerman(),esc});if(!line)return '';
  if(this.isConnected)armBlackWeekEnd(this);
  return '<style>:host([design2]) .d2-shelf>.bw-offer{display:inline-block;max-width:100%;margin:2px 0 18px;padding:.5em 1em .45em;border-radius:12px;background:#FFE600;color:#123D18;font-size:15px;font-weight:600;line-height:1.35}</style>'+line;
 };
 P.d2BabyTees=function(model){
  const products=model.getCategoryView('berlin-baby-t-shirts')?.products || [];
  if (!products.length) return '';
  const german=this.campaignGerman();
  const title=german?'Berliner Bären · Baby-T-Shirts':'Berlin Bear Baby T-shirts';
  const more=german?'Alle Baby-T-Shirts':'All baby T-shirts';
  const text=german?'13 Berliner Motive auf weißen Baumwollshirts in Größe 12 Monate.':'13 Berlin scenes on white cotton T-shirts in size 12 months.';
  const href=this.d2href('https://www.walkofberlin.com/category/berlin-baby-t-shirts');
  const cards=products.slice(0,6).map(product=>this.d2Loading?this.skeletonCard(product):this.card({...product,imageFit:'contain'},model));
  return `<section class="wrap d2-shelf" data-d2-baby-tees><div class="d2-clothing-head bw-raw"><h2 class="d2-section-title">${esc(title)}</h2><a href="${esc(href)}">${esc(more)} →</a></div><p class="bw-raw">${esc(text)}</p><div class="grid category-grid d2-grid">${cards.join('')}</div></section>`;
 };
 P.d2mugs=function(model){
  const products=MUG_IDS.map(id=>model.products.find(p=>p.id===id)).filter(Boolean);
  if(products.length<3)return '';
  const t=MUG_TEXT[this.campaignGerman()?'de':'en'],href=this.d2href(MUG_HREF);
  const cards=products.slice(0,products.length-products.length%3).map(p=>{const o={...p,imageFit:'contain'};return this.d2Loading?this.skeletonCard(o):this.card(o);});
  return `<section class="wrap d2-shelf" data-d2-mugs><div class="d2-clothing-head bw-raw"><h2 class="d2-section-title">${esc(t.homeTitle)}</h2><a href="${esc(href)}">${esc(t.more)} →</a></div><p class="bw-raw">${esc(t.text)}</p><div class="grid category-grid d2-grid">${cards.join('')}</div></section>`;
 };
 P.d2clothing=function(model){
  const cards=designCards(model.products.filter(p=>p.group==='apparel'&&!['tote','baby-tee'].includes(p.apparelKind)));
  const key=p=>p.id.split('-')[0]+'-'+garmentDesign(p);
  const preferred=HOME_APPAREL.map(id=>cards.find(p=>key(p)===id)).filter(Boolean);
  const candidates=[...preferred,...cards],used=new Set();
  // Fill each garment row without repeating the same artwork across rows.
  const products=[];
  for(const hoodie of [false,true]){
   let count=0;
   for(const p of candidates){
    const id=garmentDesign(p);
    if((p.apparelKind==='hoodie')!==hoodie||used.has(id))continue;
    products.push(p);
    used.add(id);
    if(++count===2)break;
   }
  }
  if(!products.length)return '';
  const href=this.d2href(this.navigation.clothingHref());
  return `<section class="wrap d2-shelf" data-d2-clothing><div class="d2-clothing-head bw-raw"><h2 class="d2-section-title">${esc(this.d2text('Clothing'))}</h2><a href="${esc(href)}">${esc(this.d2text('All clothing'))} →</a></div><p class="bw-raw">${esc(this.d2text('Berlin designs on T-shirts and fleece hoodies.'))}</p>${this.d2bwShelfLine(products)}<div class="grid category-grid d2-grid">${products.map(p=>this.d2Loading?this.skeletonCard(p):this.card(p)).join('')}</div></section>`;
 };
 // Black Week hero (Yusuf, 20 Nov 2026): replaces the holiday or evergreen hero from 20 Nov until 30 Nov 23:59:59 Berlin time (black-week.js
 // holds the gate); the code below it is untouched, so the holiday hero comes back by itself on 1 Dec. The button opens the poster tab, the
 // same target as the evergreen hero, because this page already is the store landing.
 P.d2blackWeekHero=function(){
  // 27 Nov 2026: Black Friday copy and photos from the 27th (black-week.js > BLACK_FRIDAY); the button opens the digital files.
  const bf=typeof blackFridayActive==='function'&&blackFridayActive(),K=bf?BLACK_FRIDAY:BLACK_WEEK;
  const de=this.campaignGerman(),c=K.copy[de?'de':'en'];
  const ctaHref=bf?(()=>{const u=new URL(this.storeHref('print'));u.searchParams.set('format','digital');return u.href;})():this.d2href(this.navigation.clothingHref());
  const title=c.keep.reduce((text,chunk)=>text.replace(esc(chunk),`<span class="d2-bw-nb">${esc(chunk)}</span>`),esc(c.title));
  const photo=(kind,alt,first)=>{const base=K.images[kind];return `<img src="${esc(asset(base+'-800.webp'))}" srcset="${esc(asset(base+'-480.webp'))} 480w, ${esc(asset(base+'-800.webp'))} 800w" sizes="(max-width:740px) 46vw, 330px" alt="${esc(alt)}" width="800" height="1000"${first?' fetchpriority="high"':''} decoding="async">`;};
  return `<section class="d2-hero d2-hero-bw bw-raw" data-bw-campaign="${esc(K.id)}">
   <div class="d2-hero-copy"><p class="d2-bw-kicker"><b>${esc(c.name)}</b> <span class="d2-bw-until"><span class="d2-bw-dot" aria-hidden="true">·</span> ${esc(c.until)}</span></p><h1>${title}</h1><p class="bw-offer-note">${esc(c.note)}</p><p class="d2-bw-line">${esc(c.line)}</p><a class="primary" data-d2-hero href="${esc(ctaHref)}">${esc(c.cta)}</a></div>
   <div class="d2-bw-visual">${photo('woman',c.altWoman,true)}${photo('man',c.altMan,false)}</div>
  </section>`;
 };
 P.bwCartOffer=function(){
  const html=offerLineHtml({de:this.cartGerman(),esc});
  if(html)armBlackWeekEnd(this);
  return html;
 };
 P.d2homePrint=function(model){
  const product=model?.products.find(p=>p.id==='ys');
  if(!product||product.unavailable||!product.productUrl)return '';
  const de=this.campaignGerman(),copy=featuredPrintCopy[de?'de':'en'];
  const sample=de?'home-print-de-160.webp':'home-print-160.webp';
  const price=!this.d2Loading&&product.priceCents>0?this.campaignPrice(product):'';
  return `<a class="d2-home-print" href="${esc(this.d2href(product.productUrl))}" data-store-home-link="street-1928">
   <img src="${esc(asset('assets/design2/'+sample))}" alt="" width="80" height="80" fetchpriority="low" decoding="async">
   <span><strong>${esc(copy.name)}</strong><span class="d2-home-price">${price}</span>
    <span class="d2-home-print-link">${esc(copy.cta)} <span aria-hidden="true">→</span></span></span>
  </a>`;
 };
 P.refreshGiftDates=function(now=Date.now()){
  const hero=this.shadowRoot?.querySelector('.d2-home-hero');
  const guide=this.shadowRoot?.querySelector('.xg');
  const view=hero||guide;
  if(!view||!view.dataset.giftDates)return;
  const signature=String((hero?homeFestive(now):landingFestive(now))?christmasDeadlines(now).length:-1);
  if(view.dataset.giftDates!==signature)this.render();
 };
 P.d2homeHero=function(model){
  if(blackWeekActive()){if(this.isConnected)armBlackWeekEnd(this);return this.d2blackWeekHero();}
  const now=Date.now(),holiday=homeFestive(now);
  const de=this.campaignGerman(),feature=featuredPrintCopy[de?'de':'en'];
  const gifts=holiday?this.navigation.STORE_GIFT_GUIDE||this.navigation.STORE_MENU_DESIGN2?.find(g=>g.id==='gifts'):null;
  const copy=holiday
   ? de?{title:'Berlin-Geschenke zu Weihnachten',cta:'Geschenke entdecken',alt:'Ein gerahmter Berlin-Druck, eine Berlin-Tasse und ein Hoodie in einer Geschenkbox unter dem Weihnachtsbaum.'}
       : {title:'Christmas gifts from Berlin',cta:'Explore gifts',alt:'A framed Berlin print, a Berlin mug and a hoodie in a gift box under a Christmas tree.'}
   : {title:this.d2text('Find your Berlin.'),cta:this.d2text('Shop the prints'),alt:this.d2text('Two Berlin prints in oak frames above a cabinet.')};
  const href=gifts?this.d2href(de?gifts.hrefDe:gifts.href):this.storeHref('print');
  const media='assets/design2/';
  const mobileSrc=asset(media+(holiday?'holiday-20261210-mobile-700.webp':'hero-mobile.webp?v=3'));
  const desktopSrc=asset(media+(holiday?'holiday-20261210-desktop-1120.webp':'hero-desktop.webp?v=3'));
  const next=holiday?christmasDeadlines(now)[0]:null;
  const digitalFirst=holiday&&gifts&&!next;
  const phoneTitle=digitalFirst?feature.digital:holiday&&de?'Weihnachtsgeschenke aus Berlin':copy.title;
  const phoneFrame=de?'Ohne Rahmen':holiday?'Frame not included':'Frames not included';
  const day=next?.[de?'de':'en'];
  const dateLine=day?(de?`Deutschland · ${day[1]} bis ${day[0]} bestellen`:`Germany · Order ${day[1]} by ${day[0]}`):'';
  const giftLinks=holiday&&gifts?`<div class="d2-home-gift-links">
   ${next?`<a href="${esc(href)}#xg-delivery" data-store-home-link="delivery">${esc(dateLine)} →</a>`:''}
   ${digitalFirst?`<a href="${esc(href)}" data-store-home-link="gifts">${esc(copy.cta)}</a>`:`<a href="${esc(href)}#xg-email" data-store-home-link="digital-gifts">${esc(feature.digital)}</a>`}
  </div>`:'';
  return `<section class="wrap d2-home-hero d2-hero${holiday?' d2-hero-holiday':''} bw-raw" data-gift-dates="${holiday?christmasDeadlines(now).length:-1}" lang="${de?'de':'en'}">
   <figure class="d2-home-photo">
    <picture><source media="(max-width:740px)" srcset="${esc(mobileSrc)}" width="${holiday?700:780}" height="${holiday?300:700}">
     <img src="${esc(desktopSrc)}" alt="${esc(copy.alt)}" width="${holiday?1120:1600}" height="${holiday?700:900}" fetchpriority="high" decoding="async"></picture>
    <figcaption><span class="home-wide">${esc(feature.frame)}</span><span class="home-phone">${esc(phoneFrame)}</span></figcaption>
   </figure>
   <div class="d2-home-copy">
    <h1><span class="home-wide">${esc(copy.title)}</span><span class="home-phone">${esc(phoneTitle)}</span></h1>
    <a class="primary" data-d2-hero data-store-home-link="${digitalFirst?'digital-gifts':holiday?'gifts':'posters'}" href="${esc(href)}${digitalFirst?'#xg-email':''}"><span class="home-action-label">${esc(digitalFirst?feature.digital:copy.cta)}</span><span aria-hidden="true">→</span></a>
    ${giftLinks}
    ${this.d2homePrint(model)}
   </div>
  </section>`;
 };
 P.d2posterSeries=function(model){
  const cards=this.navigation.STORE_POSTER_SERIES.map(({id,label,coverId})=>{
   const cover=model.products.find(product=>product.id===coverId);
   if(!cover?.image)return '';
   const href=this.d2href(this.storeHref('print',id));
   const source=this.thumbnailMedia(cover.image);
   const image=source.startsWith('https://static.wixstatic.com/media/')
    ?source+'/v1/fit/w_480,h_640,q_85/file.jpg'
    :source;
   return `<a class="d2-series-card" href="${esc(href)}">
    <img src="${esc(image)}" alt="" loading="lazy" decoding="async">
    <span>${esc(label)} <span aria-hidden="true">→</span></span>
   </a>`;
  }).filter(Boolean);
  if(!cards.length)return '';
  return `<section class="wrap d2-shelf d2-poster-series bw-raw" aria-labelledby="d2-poster-series-title">
   <h2 class="d2-section-title" id="d2-poster-series-title">${esc(this.d2text('Poster series'))}</h2>
   <div class="d2-series-grid">${cards.join('')}</div>
  </section>`;
 };
 P.bwShopTrustBar=function(forceDe,phoneHome=false){
  const de=typeof forceDe==='boolean'?forceDe:this.campaignGerman();
  const items=de
   ?['In Berlin gestaltet · Walk of Berlin','Gratisversand in Deutschland','Klarna, PayPal & Karte']
   :['Designed in Berlin · Walk of Berlin','Free shipping in Germany','Klarna, PayPal & cards'];
  const label=de?'Versand ins Ausland':'International shipping';
  const info=de?'Tassen kosten in der übrigen EU 4,90 € Versand pro Bestellung. In die USA ist der Tassenversand kostenlos. Weitere Lieferländer und Ausnahmen stehen auf der Produktseite.':'Mugs ship for €4.90 per order to the rest of the EU and free to the US. Check each product for destinations and exceptions.';
  const terms='https://app.berlinwalk.com/store-terms'+(de?'-de':'')+'#s5';
  if(phoneHome){
   // Read the same Berlin cutoffs as the gift guide. refreshGiftDates redraws both at rollover.
   const now=Date.now(),dates=homeFestive(now)?christmasDeadlines(now):[];
   const summary=dates.length?(de?'Versand & Bestellfristen':'Shipping & Christmas order dates'):(de?'Versand & Zahlung':'Shipping & payment');
   let calendar='';
   if(dates.length){
    const gifts=this.navigation.STORE_GIFT_GUIDE||this.navigation.STORE_MENU_DESIGN2?.find(g=>g.id==='gifts');
    const href=this.d2href(de?gifts.hrefDe:gifts.href);
    const rows=dates.map(day=>{
     const [date,group]=day[de?'de':'en'];
     return `<div><dt>${esc(group[0].toUpperCase()+group.slice(1))}</dt><dd>${esc(date)}</dd></div>`;
    }).join('');
    calendar=`<p>${de?'Empfohlene Bestellfristen für Weihnachten in Deutschland':'Suggested order dates for Christmas in Germany'}</p><dl>${rows}</dl>
     <p><a href="${esc(href)}#xg-delivery" data-store-home-link="delivery">${de?'Zum Geschenkefinder':'See the Christmas gift guide'}</a></p>`;
   }
   return `<div class="wrap home-shipping bw-raw"><details><summary>${ZALANDO_ICONS.truck}${summary}</summary>
    <div><p>${de?'Kostenloser Standardversand in Deutschland.':'Free standard shipping in Germany.'}</p>${calendar}
     <p>${esc(info)}</p><p><a href="${terms}">${esc(label)}</a></p><p>${esc(items[2])}</p></div></details></div>`;
  }
  return `<div class="wrap bw-shop-trust bw-raw" data-bw-shop-trust role="note"><ul>${items.map(item=>`<li>${esc(item)}</li>`).join('')}<li><details><summary>${label}</summary><p>${info} <a href="${terms}">${de?'Versanddetails':'Shipping details'}</a></p></details></li></ul></div>`;
 };
 P.d2homePicks=function(model,render){
  const items=['berlin-after-dark','room-to-breathe','berlin-clocks'].flatMap(id=>{
   const pick=recommendations.pairSelections.find(p=>p.id===id);
   if(!pick)return [];
   const products=pick.families.map(fid=>recommendations.families.find(f=>f.id===fid))
    .map(f=>f?.members.map(pid=>model.products.find(p=>p.id===pid)).find(p=>p?.fulfilment?.cartEligible&&!isDigital(p))).filter(Boolean);
   return products.length>=2?[{name:pick.name,products:products.slice(0,2)}]:[];
  });
  return `<section class="wrap d2-shelf" data-d2-home-picks>
   <h2 class="d2-section-title bw-raw">${esc(this.d2text('My picks'))}</h2>
   ${this.d2bwShelfLine(items.flatMap(item=>item.products))}
   <div class="d2-picks">${items.map(({name,products})=>`<section>
    <h3 class="bw-raw">${esc(this.d2text(name))}</h3>
    <div class="d2-pair">${products.map(render).join('')}</div>
   </section>`).join('')}</div>
  </section>`;
 };
 // Small images from the existing product catalog. Reuse the storefront's sized copies.
 P.d2homeThumb=function(product){
  const source=this.thumbnailMedia(this.d2product(product).image);
  const src=source.startsWith('https://static.wixstatic.com/media/')&&!source.includes('/v1/')
   ?source+'/v1/fit/w_240,h_240,q_85/file.jpg':source;
  return `<img alt="" width="96" height="96" loading="lazy" decoding="async" src="${esc(src)}"${(this.cardSrcset?.(src)||'').replace(/sizes="[^"]*"/,'sizes="96px"')}>`;
 };
 P.d2homeCategories=function(model){
  const de=this.campaignGerman();
  const gifts=this.navigation.STORE_GIFT_GUIDE||this.navigation.STORE_MENU_DESIGN2?.find(g=>g.id==='gifts');
  const categories=[
   ['ys','Personalised','Persönlich',null,de?'design2/home-print-de-160.webp':'design2/home-print-160.webp'],
   ['ed-print-04-spaeti','Posters','Poster',this.storeHref('print'),'lcp-20261101/everyday-04-spaeti-480.webp'],
   ['mug-kotti','Mugs','Tassen',MUG_HREF,'https://static.wixstatic.com/media/5a08a3_8dcae7cb8d6d4434affb7152dae84d68~mv2.jpg/v1/fit/w_320,h_320,q_85/file.jpg'],
   ['tote-berlin-in-pink','Tote bags','Stoffbeutel','https://www.walkofberlin.com/category/berlin-tote-bags','lcp-20261119/tote-bags-20261124/berlin-in-pink-premium-tote-bag--natural-thumb.webp'],
   ['hoodie-berlin-uhr-sf500','Clothing','Kleidung',this.navigation.clothingHref(),'lcp-20261119/hoodies-20261116/berlin-uhr-sf500-sand-480.webp'],
   ['wc','Digital gifts','Digitales',(de?gifts.hrefDe:gifts.href)+'#xg-email','lcp-20261119/dl-world-clock-480.webp']
  ];
  return `<nav class="wrap home-categories bw-raw" aria-label="${de?'Nach Kategorie einkaufen':'Shop by category'}">${categories.map(([id,en,dt,url,phone])=>{
   const cover=model.products.find(p=>p.id===id);
   const src=phone.startsWith('https:')?phone:asset('assets/'+phone);
   const thumb=cover?.image?this.d2homeThumb(cover):`<img alt="" width="96" height="96" loading="lazy" src="${esc(src)}">`;
   const inner=`<picture data-cover="${id}"><source media="(max-width:740px)" srcset="${esc(src)}">${thumb}</picture><span>${esc(de?dt:en)}</span>`;
   return url?`<a href="${esc(this.d2href(url))}">${inner}</a>`:`<button type="button" data-home-personal>${inner}</button>`;
  }).join('')}</nav>`;
 };
 // A selection per budget, never a hard-coded price. Only show eligible products
 // in the current currency, with the same starting price as the rest of the shop.
 P.d2homeBudget=function(model){
  const de=this.campaignGerman();
  const choices=[
   ['ed-digital-04-spaeti','Späti · Download'],['dl-world-clock','World Clock · Download','Weltzeituhr · Download'],
   ['ed-digital-01-tempelhof','Tempelhof · Download'],['dl-tempelhofer-feld-kites','Kites · Download','Drachen · Download'],
   ['mug-kotti','Kotti mug','Tasse Kotti'],['mug-mauerpark','Mauerpark mug','Tasse Mauerpark'],
   ['shirt-tempelhof-classic','Tempelhof T-shirt','Tempelhof T-Shirt'],['mug-wannsee','Wannsee mug','Tasse Wannsee'],
   ['ys','Your street in 1928','Deine Straße um 1928'],['tote-berlin-in-pink','Berlin in Pink tote','Stoffbeutel Berlin in Pink'],
   ['wc','World Clock poster','Poster Weltzeituhr'],['ys1979','West Berlin 1979'],
   ['berlin-tree-poster','Your Berlin Tree','Dein Berliner Baum'],['berlin-street-sign','Your street sign','Dein Straßenschild'],
   ['hoodie-berlin-uhr-sf500','Berlin-Uhr hoodie','Berlin-Uhr Hoodie'],['hoodie-tempelhof-sf500','Tempelhof hoodie','Tempelhof Hoodie']
  ];
  const picks=choices.flatMap(([id,en,dt])=>{
   const p=model.products.find(p=>p.id===id);
   if(!p||p.unavailable||p.inStock===false||p.currency!=='EUR'||!p.productUrl||!p.image||!(p.priceCents>0)||p.fulfilment?.cartEligible===false)return [];
   return [{p,title:de&&dt?dt:en}];
  });
  const panels=[10,25,40,Infinity].flatMap(limit=>{
   const eligible=picks.filter(({p})=>limit===Infinity?p.priceCents>=4000:p.priceCents<limit*100);
   const sorted=eligible.sort((a,b)=>b.p.priceCents-a.p.priceCents).slice(0,4);
   if(!sorted.length)return [];
   const label=limit===Infinity?(de?'Ab 40 €':'€40+'):(de?'Unter '+limit+' €':'Under €'+limit);
   const cards=sorted.map(({p,title})=>{
    const price=this.d2Loading?'<span class="sk-block sk-price"></span>':this.campaignPrice(p);
    return `<a href="${esc(this.d2product(p).productUrl)}">${this.d2homeThumb(p)}<span>${esc(title)}<strong>${price}</strong></span></a>`;
   }).join('');
   return [{limit,label,cards}];
  });
  if(!panels.length)return '';
  const active=panels.some(o=>o.limit===this.homeBudget)?this.homeBudget:panels.find(o=>o.limit===25)?.limit||panels[0].limit;
  return `<section class="wrap home-budget bw-raw" aria-labelledby="home-budget-title">
   <h2 class="d2-section-title" id="home-budget-title">${de?'Geschenke nach Budget':'Gifts by budget'}</h2>
   <div role="group" aria-labelledby="home-budget-title">${panels.map(({label,limit},i)=>`<button type="button" data-budget="${i}" data-limit="${limit}" aria-pressed="${active===limit}">${esc(label)}</button>`).join('')}</div>
   <div aria-live="polite">${panels.map(({limit,cards},i)=>`<div data-picks="${i}" ${active===limit?'':'hidden'}>${cards}</div>`).join('')}</div>
   <small>${de?'Auswahl nach Einstiegspreis. Gratisversand in Deutschland.':'Selected gifts by starting price. Free shipping in Germany.'}</small>
  </section>`;
 };
 // The separate Wix category FAQ only serves English URLs.
 P.d2homeFaq=function(){
  if(!this.campaignGerman())return '';
  const questions=[
   ['Wird erst nach der Bestellung gedruckt?', 'Ja. Meine Produktionspartner drucken Poster, Kalender, T-Shirts, Hoodies und Stoffbeutel auf Bestellung. Digitale Poster lädst du herunter und druckst sie selbst.'],
   ['Wohin lieferst du und was kostet der Versand?', 'Ich liefere nach Deutschland, in die übrige EU und in die USA. Der Standardversand ist dort in der Regel kostenlos. Etwa die Hälfte der Poster verschicke ich nur innerhalb Deutschlands, das steht auf der Produktseite. Für Tassen zahlst du in den übrigen EU-Ländern 4,90 € pro Bestellung, in den USA nichts. Den persönlichen Kalender „Dein Berlin 2027“ verschicke ich nicht in die USA. Weitere Ausnahmen findest du beim Produkt und in den Shop-AGB.'],
   ['Wie lange dauert die Lieferung?', 'Die Produktion ist in der Lieferzeit enthalten. In Deutschland brauchen Standardposter und Kalender meist 3 bis 6 Werktage, Kleidung und Stoffbeutel 5 bis 10. Standardposter brauchen in den meisten anderen EU-Ländern und in den USA 3 bis 10 Werktage. Für personalisierte Produkte gelten eigene Zeiten. Schau vor der Bestellung auf die jeweilige Produktseite.'],
   ['Kann ich meine Bestellung widerrufen?', 'Bei Standardware hast du als Verbraucher 14 Tage ab Erhalt der letzten Ware Zeit für den Widerruf. Die Rücksendung zahlst du. Für individuell angefertigte Produkte gilt das Widerrufsrecht in der Regel nicht. Deine Rechte bei Mängeln bleiben bestehen. Für druckbare Dateien gelten 14 Tage ab Vertragsschluss.'],
   ['Welche Größen gibt es bei T-Shirts und Hoodies?', 'Die meisten Unisex-Modelle gibt es von S bis 3XL, einige nur bis 2XL. Auf der Produktseite findest du die verfügbaren Größen, Farben und Maße. Vergleiche sie mit einem Kleidungsstück, das dir gut passt.'],
   ['Gibt es einen Geschenkgutschein?', 'Ja, für „Deine Berliner Straße um 1928“ als Poster oder digitale Datei. Du bekommst den Code und eine Karte zum Ausdrucken per E-Mail, meist innerhalb einer Stunde, spätestens 24 Stunden nach der Zahlung. Du kannst ihn bis zum 31. Dezember des dritten Jahres nach dem Kaufjahr einlösen.']
  ];
  return `<section class="wrap home-faq bw-raw" lang="de" aria-labelledby="home-faq-title"><h2 class="d2-section-title" id="home-faq-title">Fragen vor der Bestellung</h2>
   <div>${questions.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
   <p><a href="https://app.berlinwalk.com/store-terms-de">Shop-AGB</a> · <a href="https://app.berlinwalk.com/store-withdrawal-de">Widerrufsbelehrung</a></p></section>`;
 };
 // Shop by theme. Keep only the choice and the page size across Wix remounts.
 const themePreview=6,themeStep=12;
 P.d2themeView=function(model){
  if(!this.catalogue||this.d2Loading||!model){
   return {waiting:true,themes:HOME_THEMES,types:HOME_TYPES,selected:this.homeTheme,type:this.homeType,items:[]};
  }
  return homeThemeView(this.d2themeProducts(model),this.homeTheme,this.homeType);
 };
 P.d2themeCards=function(theme){
  const format=theme.type==='files'?'digital':theme.type==='prints'?'printed':'all';
  return theme.items.map(p=>this.card(p.id==='berlin-tree-poster'?this.d2treeCard(p):
   p.id==='yshouse'?{...p,image:this.campaignGerman()?'ys-house-sample-de.jpg':'ys-house-sample-en.jpg'}:p,
   false,format,theme.model)).join('');
 };
 function themeCount(shown,total,de){
  if(!total)return de?'Keine passenden Produkte':'No matching products';
  if(shown===total)return total+' '+(de?(total===1?'Produkt':'Produkte'):(total===1?'product':'products'));
  return de?`${shown} von ${total} Produkten`:`${shown} of ${total} products`;
 }
 const themeMore=(n,de)=>de?`${n} weitere anzeigen`:`Show ${n} more`;
 P.d2homeThemes=function(model,view=this.d2themeView(model)){
  const {waiting,themes,types,selected,type,items}=view;
  if(!themes.length&&!selected&&!type)return '';
  const de=this.campaignGerman(),label=this.homeThemeTitle||(de?'Nach Thema stöbern':'Shop by theme'),open=!!(selected||type);
  const total=items.length,shown=Math.min(total,this.homeLimit||themePreview),more=Math.min(themeStep,total-shown);
  const cards=waiting?'':this.d2themeCards({...view,items:items.slice(0,shown)});
  return `<section class="wrap home-themes" aria-labelledby="bw-theme-title">
   <div class="home-theme-head bw-raw"><h2 class="d2-section-title" id="bw-theme-title" tabindex="-1">${label}</h2>
    <label class="d2-sort"><select data-home-type aria-label="${de?'Produktart':'Product type'}" aria-controls="bw-theme-grid">
     <option value="">${de?'Alle Produktarten':'All product types'}</option>
     ${types.map(([key,en,dt])=>`<option value="${key}"${type===key?' selected':''}>${esc(de?dt:en)}</option>`).join('')}
    </select></label>
   </div>
   <div class="home-theme-options bw-raw" role="group" aria-labelledby="bw-theme-title">${themes.map(t=>`<button type="button" data-home-theme="${t.key}" aria-controls="bw-theme-grid" aria-pressed="${t.key===selected}">${esc(de?t.de:t.en)}</button>`).join('')}</div>
   <div class="home-theme-summary bw-raw"${open?'':' hidden'}>
    <span role="status" aria-atomic="true">${open?(waiting?(de?'Produkte werden geladen…':'Loading products…'):themeCount(shown,total,de)):''}</span>
    <button type="button" data-theme-reset>${de?'Filter löschen':'Clear filters'}</button>
   </div>
   <div id="bw-theme-grid" class="grid category-grid d2-grid"${shown?'':' hidden'}>${cards}</div>
   <div class="home-theme-actions bw-raw"${shown?'':' hidden'}>
    <button type="button" data-theme-more aria-controls="bw-theme-grid"${more?'':' hidden'}>${themeMore(more,de)}</button>
    <button type="button" data-theme-top>${de?'Zurück zu den Filtern':'Back to filters'}</button>
   </div>
  </section>`;
 };
 function homeSelection(url,store){
  for(const [key,value] of [['theme',store.homeTheme],['productType',store.homeType]]){
   if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
  }
  return url;
 }
 function rememberThemePage(store,cardId){
  // Wix replaces history.state on reload. Retain the filter keys, number of
  // open cards and last visited card in this tab, never product or price data.
  try{sessionStorage.setItem('bwHomeThemePage',JSON.stringify([store.homeTheme,store.homeType,store.homeLimit,cardId]));}catch{}
 }
 P.d2saveTheme=function(){
  // Keep the filters shareable. Leave the Wix history state intact and do
  // not rewrite the URL on every expansion of the grid.
  const url=homeSelection(new URL(location.href),this);
  try{sessionStorage.removeItem('bwHomeThemePage');}catch{}
  try{if(url.href!==location.href)history.replaceState(history.state,'',url);}catch{}
  for(const a of this.shadowRoot.querySelectorAll('.lang-switch a[href]')){
   a.href=homeSelection(new URL(a.href),this).href;
  }
  if(!this.revealed)rememberHome(this);
 };
 P.d2filterTheme=function(button){
  const section=button.closest('.home-themes');
  if(!section)return;
  this.homePositioned=true;
  if(button.hasAttribute('data-theme-top')){
   const target=section.querySelector('[data-home-theme][aria-pressed=true]')||section.querySelector('[data-home-type]');
   target.focus({preventScroll:true});section.scrollIntoView({block:'start'});return;
  }
  if(button.hasAttribute('data-theme-more')){
   const grid=section.querySelector('#bw-theme-grid'),view=this.d2themeView(this.model),start=grid.childElementCount;
   const total=view.items.length,end=Math.min(total,start+themeStep),de=this.campaignGerman();
   if(view.waiting||end<=start)return;
   grid.insertAdjacentHTML('beforeend',this.d2themeCards({...view,items:view.items.slice(start,end)}));
   this.homeLimit=end;
   rememberThemePage(this);
   section.querySelector('[role=status]').textContent=themeCount(end,total,de);
   button.hidden=end===total;
   if(!button.hidden)button.textContent=themeMore(Math.min(themeStep,total-end),de);
   grid.children[start]?.querySelector('a[href]')?.focus({preventScroll:true});
   return;
  }
  const select=button.hasAttribute('data-home-type'),reset=button.hasAttribute('data-theme-reset');
  if(reset){this.homeTheme=null;this.homeType='';}
  else if(select)this.homeType=button.value;
  else this.homeTheme=this.homeTheme===button.dataset.homeTheme?null:button.dataset.homeTheme;
  this.homeLimit=themePreview;
  this.d2saveTheme();
  const temp=document.createElement('template');
  temp.innerHTML=this.d2homeThemes(this.model);
  const next=temp.content.firstElementChild;
  if(!next){section.remove();return;}
  // Keep the live region mounted, so assistive technology hears count changes.
  const summary=section.querySelector('.home-theme-summary');
  for(const part of ['.home-theme-head','.home-theme-options','#bw-theme-grid','.home-theme-actions']){
   const current=section.querySelector(part),replacement=next.querySelector(part);
   if(select&&part==='.home-theme-head'&&current.querySelector('select').length===replacement.querySelector('select').length)continue;
   current.replaceWith(replacement);
  }
  summary.hidden=next.querySelector('.home-theme-summary').hidden;
  summary.querySelector('[role=status]').textContent=next.querySelector('[role=status]').textContent;
  const focus=reset?'#bw-theme-title':select?'[data-home-type]':'[data-home-theme="'+button.dataset.homeTheme+'"]';
  section.querySelector(focus)?.focus({preventScroll:true});
  // A tap at the bottom of the screen must show what changed below the chips.
  if(!summary.hidden&&summary.getBoundingClientRect().bottom>innerHeight-100)section.scrollIntoView({block:'start'});
 };
 // A shared address with a theme opens at the themes: with the first drawing already, and once more when the live prices have moved things. Whoever has scrolled by then is left alone.
 P.d2positionHome=function(){
  const station=!!askedStation&&new URLSearchParams(location.search).get('bahnliebe')===askedStation;
  if(this.homePositioned||(!this.homeTheme&&!this.homeType&&!station))return;
  const live=!!(this.revealed&&this.catalogue&&!this.d2Loading),route=location.href,back=performance.getEntriesByType('navigation')[0]?.type==='back_forward';
  if(live)this.homePositioned=true;
  if(location.hash||new URLSearchParams(location.search).has('sets')||(back&&!live))return;
  let frames=0;
  const open=()=>{
   if(!this.isConnected||location.href!==route)return;
   const section=this.shadowRoot.querySelector((live?'.surface:not([hidden]) ':'.skeleton ')+(station?'.bh-collection':'.home-themes'));
   if(!section)return;
   if(!live&&!section.clientWidth){if(frames++<120)requestAnimationFrame(open);return;}   // the first drawing stands hidden until its style sheet is there
   const card=back&&this.homeReturnCard&&[...section.querySelectorAll('article')].find(a=>a.dataset.product===this.homeReturnCard);
   if(card){
    // Native restoration may have run against a shorter Wix loading screen.
    const rect=card.getBoundingClientRect();
    if(rect.top>innerHeight-100||rect.bottom<180)card.scrollIntoView({block:'center',behavior:'instant'});
   }else if(!scrolledHere()&&(this.homeOpened?stillThere():section.getBoundingClientRect().top>innerHeight/2)){this.homeOpened=true;openAt(section,station&&stationBelow());}
  };
  requestAnimationFrame(open);
 };
 P.d2home=function(model){
  const qHome=new URLSearchParams(location.search);
  this.homeTheme=HOME_THEMES.find(t=>t.key===qHome.get('theme'))?.key||null;
  this.homeType=HOME_TYPES.find(([key])=>key===qHome.get('productType'))?.[0]||'';
  this.homeLimit=themePreview;
  this.homeReturnCard=null;
  if(pendingHome){
   if(pendingHome.url===location.href&&Date.now()<pendingHome.until){
    this.fourGroup=pendingHome.group;
    this.homeTheme=pendingHome.theme;this.homeType=pendingHome.type;
   }
   if(this.revealed||pendingHome.url!==location.href||Date.now()>=pendingHome.until)pendingHome=null;
  }
  if(this.homeTheme||this.homeType)try{
   const [key,type,limit,id]=JSON.parse(sessionStorage.getItem('bwHomeThemePage')||'[]');
   if(key===this.homeTheme&&type===this.homeType&&Number.isSafeInteger(limit)&&limit>=themePreview){
    this.homeLimit=limit;
    if(typeof id==='string')this.homeReturnCard=id;
   }
  }catch{}
  if(model&&/^\/(?:de\/)?category\/all-products\/?$/.test(location.pathname))return homeAt()&&this.d2homeHouse?.(model)||this.cityHome(model);
  const render=p=>this.d2Loading?this.skeletonCard(p):this.card(p);
  const all=model.getCategoryView('print')?.products||[];
  const picked=HOME_POSTERS.map(id=>all.find(p=>p.id===id)).filter(Boolean);
  const posters=[...picked,...all.filter(p=>!picked.includes(p))].slice(0,8);
  const tree=this.d2treeFeature(model);
  const shelves=`${this.fourSections(model)}
   ${this.bwShopTrustBar(undefined,true)}
   ${this.d2homeThemes(model)}
   ${this.d2homeBudget(model)}
   <section class="home-personal" aria-labelledby="home-personal-title">
   <h2 tabindex="-1" class="wrap d2-section-title bw-raw" id="home-personal-title">${this.campaignGerman()?'Dein ganz persönliches Berlin':'Make Berlin personal'}</h2>
   ${tree?`<section class="wrap d2-personal d2-home-tree" aria-label="${esc(this.d2text('Your Berlin Tree'))}">${tree}</section>`:''}
   ${this.d2personal(model)}</section>
   ${this.d2posterSeries(model)}${this.d2homePicks(model,render)}
   ${this.d2xmas(model)}${this.d2mugs(model)}${this.d2BabyTees(model)}${this.d2clothing(model)}
   <section class="wrap d2-shelf">${this.d2collections()}${this.d2bwShelfLine(posters)}
    <div class="grid category-grid d2-grid">${posters.map(render).join('')}</div>
   </section>
   <section class="wrap d2-shelf"><h2 class="d2-section-title bw-raw">${esc(this.d2text('Explore Berlin'))}</h2>
    ${this.d2languageNote()}<div class="d2-explore">${['trio','gd-trip-planner','gd-landmarks'].map(id=>model.products.find(p=>p.id===id)).filter(Boolean).map(render).join('')}</div>
   </section>
   ${this.d2homeFaq()}${this.credits()}`;
  // With the styles still loading, native lazy loading can discover distant cards as if they were all above the fold.
  // Reserve the existing card layout, then give shelf images their URLs when they approach the viewport.
  const deferred=shelves.replace(/<img\b[^>]*\bloading="lazy"[^>]*>/g,markup=>markup
   .replace(/\s(src|srcset)=/g,' data-bw-home-$1=')
   .replace('loading="lazy"','loading="lazy" fetchpriority="low"'));
  return `${this.d2homeHero(model)}${this.bwShopTrustBar()}` + deferred;
 };
 P.loadHomeShelfImages=function(){
  this.homeImageObserver?.disconnect();
  const images=this.shadowRoot.querySelectorAll('img[data-bw-home-src],img[data-bw-home-srcset]');
  if(!images.length)return;
  const load=image=>{
   if(image.dataset.bwHomeSrcset)image.srcset=image.dataset.bwHomeSrcset;
   if(image.dataset.bwHomeSrc)image.src=image.dataset.bwHomeSrc;
   delete image.dataset.bwHomeSrcset;
   delete image.dataset.bwHomeSrc;
  };
  if(typeof IntersectionObserver!=='function'){images.forEach(load);return;}
  this.homeImageObserver=new IntersectionObserver((entries,observer)=>{
   for(const entry of entries){
    if(!entry.isIntersecting)continue;
    observer.unobserve(entry.target);
    load(entry.target);
   }
  },{rootMargin:'320px'});
  images.forEach(image=>this.homeImageObserver.observe(image));
 };
 P.d2clothingFilters=function(tabs={}){const chosen=this.d2list?readSelection(location.search,this.d2list):{};return `<p class="bw-raw d2-clothing-lead">${esc(this.d2text('Berlin designs on T-shirts and hoodies. Choose a garment, then pick your colour and size.'))}</p><nav class="d2-formats bw-raw" data-clothing-filters aria-label="${esc(this.d2text('Garment'))}">${[['all','All'],['t-shirts','T-shirts'],['hoodies','Hoodies'],['baby-tee','Baby T-shirts']].map(([id,label])=>`<a href="${esc(this.d2href(this.navigation.clothingHref(id)+(id==='all'?'?collection=all':'')))}" data-clothing-tab="${id}" ${this.filter===id?'aria-current="page"':''}>${esc(this.d2text(label))}${tabs[id]?` <small>${countFor(tabs[id],chosen)}</small>`:''}</a>`).join('')}</nav>`;};
 // Store listing sort (Yusuf, 17 Nov 2026: Most popular default, Newest, Cheapest). A card stands for its
 // printed/digital twin and every colour/quality member of the same design, so it ranks by its best member.
 // Lowest price uses the cheapest format the card offers; a product missing from the data file counts as newest.
 const D2_SORTS=[['popular','Most popular','Beliebteste'],['newest','Newest','Neueste'],['price','Lowest price','Preis aufsteigend']];
 P.d2sortValue=function(){const s=new URLSearchParams(location.search).get('sort');return D2_SORTS.some(([id])=>id===s)?s:'popular';};
 P.d2sortCards=function(cards,model,format='all',sort=this.d2sortValue()){const all=model.products||[];
  const members=card=>{const ids=new Set([card.wixProductId]);const twin=model.getTwin?.(card);if(twin)ids.add(twin.wixProductId);if(qualityOf(card)){const name=designName(card);for(const p of all)if(qualityOf(p)&&designName(p)===name)ids.add(p.wixProductId);}ids.delete(undefined);return [...ids];};
  const key=card=>{const ids=members(card);if(sort==='price'){const twin=format==='all'?model.getTwin?.(card):null,prices=[card.priceCents,twin?.priceCents].filter(Number.isFinite);return prices.length?Math.min(...prices):Infinity;}if(!listingOrder)return 0;if(sort==='newest'){const d=ids.map(id=>listingOrder.created[id]||'').sort().pop()||'';return d?-Date.parse(d+'T00:00:00Z'):-Infinity;}const r=ids.map(id=>listingOrder.popular.indexOf(id)).filter(i=>i>=0);return r.length?Math.min(...r):Infinity;};
  return cards.map((card,i)=>({card,i,k:key(card)})).sort((a,b)=>(a.k===b.k?0:a.k<b.k?-1:1)||a.i-b.i).map(x=>x.card);};
 P.d2sortSelect=function(){const de=this.campaignGerman(),now=this.d2sortValue();return `<label class="d2-sort"><span>${de?'Sortieren':'Sort by'}</span><select data-d2-sort aria-label="${de?'Produkte sortieren':'Sort products'}">${D2_SORTS.map(([id,en,dt])=>`<option value="${id}" ${id===now?'selected':''}>${esc(de?dt:en)}</option>`).join('')}</select></label>`;};
 P.d2sortBar=function(count,{shown=count,sort=true}={}){return `<div class="d2-sortbar bw-raw"><span class="d2-count" role="status">${countText(shown,count,this.campaignGerman())}</span>${sort?this.d2sortSelect():''}</div>`;};
 P.change=function(event){const f=event.target;if(f?.matches?.('[data-home-type]'))return this.d2filterTheme(f);if(f?.matches?.('[data-d2-filter]'))return this.d2pickFilter(f);if(f?.matches?.('[data-d2-format]'))return this.d2pickFormat(f);if(f?.matches?.('[data-d2-sort]')){const u=new URL(location.href);if(f.value==='popular')u.searchParams.delete('sort');else u.searchParams.set('sort',f.value);if(u.href!==location.href)history.replaceState({...history.state},'',u);this.measure?.('design2Step','sort-'+f.value);const at=f.closest('.d2-facets')?.scrollLeft||0;this.render();const next=this.shadowRoot.querySelector('[data-d2-sort]'),row=next?.closest('.d2-facets');next?.focus({preventScroll:true});if(row)row.scrollLeft=at;return;}return old.change.call(this,event);};
 // Filters on the product lists (21 Dec 2026, Yusuf: "ürünler listelenirken olan filtrelemeleri geliştirelim"). listing-filters.js counts
 // and draws. Here: what a card stands for, the taps, and the drawn cards. A card is hidden, never taken out, so a choice answers at once
 // and every product link stays in the page. The address holds the choice; Wix's own history entry is only replaced, as the sort does.
 const FILTERS_FOR={clothing:['theme','color','district'],apparel:['theme','color','district'],hoodies:['theme','color','district'],'berlin-baby-t-shirts':['theme','district'],'tote-bags':['theme','color','district'],'berlin-mugs':['theme','color','district'],print:['theme','size','district']};
 const filterWidth=()=>window.matchMedia?.('(max-width:740px)'),filterSheet=()=>!!filterWidth()?.matches;
 // 2 Jan 2027 (measured at 390 x 664: first T-shirt at 894 px, hoodie at 745, mug at 673, all below the first screen): on a phone a list starts with its products.
 // Order: heading, first-order line (its place is kept free, it arrives seconds later), what leads on (garments, collections, search field), one row of filters with the sorting, products.
 // The box about delivery and payment and the way to the district finder follow after the second row of products, the intro text after the last one. Nothing is taken out.
 // Wide screens keep their order, except on the pages where a small laptop (1366 x 650) showed no product either. Visitors of the five-shop ads (window.__wobS5List, until 5 January) keep the markup their own box is made for.
 const OFFER_LISTS=/^\/(?:de\/)?category\/(?:berlin-t-shirts|berlin-baby-t-shirts|berlin-clothing)\/?$/,LONG_LANDINGS=/^\/(?:de\/)?category\/(?:berliner-sprueche|berlin-u-bahn-poster)\/?$/;
 const lowScreen=()=>typeof matchMedia==='function'&&matchMedia('(max-height:500px)').matches;   // a phone on its side
 P.d2productsFirst=function(){return !window.__wobS5List&&(filterSheet()||lowScreen()||OFFER_LISTS.test(location.pathname)||LONG_LANDINGS.test(location.pathname));};
 // Where the first-order line (Wix embed, window.wobTees15) will stand: '', or the language of its text, which decides its height on narrow phones.
 P.d2offerRoom=function(district=false){return window.wobTees15&&!window.__wobS5List&&(district||OFFER_LISTS.test(location.pathname))?location.pathname.startsWith('/de/')?'de':'en':'';};
 // Two rows of cards, then the note: two cards a row on phones, four on wide screens. Hidden cards do not count, so a filter moves the note (d2placeNote).
 const noteAfter=()=>filterSheet()?4:8;
 const noteHtml=(html,hidden=false)=>`<div class="d2-note" data-d2-note${hidden?' hidden':''}>${html}</div>`;
 const withNote=(cards,ids,shown,html)=>{if(!html)return cards.join('');const seen=ids.flatMap((id,i)=>shown.has(id)?[i]:[]),at=seen.length?seen[Math.min(noteAfter(),seen.length)-1]+1:cards.length;return [...cards.slice(0,at),noteHtml(html,!seen.length),...cards.slice(at)].join('');};
 P.d2placeNote=function(grid){
  const note=grid?.querySelector(':scope>[data-d2-note]');
  if(!note)return;
  const shown=[...grid.children].filter(card=>card.dataset.product&&!card.hidden),last=shown[Math.min(noteAfter(),shown.length)-1];
  note.hidden=!last;
  if(last&&last.nextElementSibling!==note)last.after(note);
 };
 // The landings with a text of their own (sayings, U-Bahn posters, calendar): storefront-element.js draws heading and text in one section and the cards in the next. One function for the finished page and the loading box.
 P.d2landingFirst=function(root){
  if(!this.d2productsFirst())return;
  const head=root.querySelector('.wrap.intro'),shelf=root.querySelector('.wrap.shelf'),grid=shelf?.querySelector('.category-grid'),trust=root.querySelector('[data-bw-shop-trust]');
  if(!head||!grid?.querySelector(':scope>[data-product]'))return;
  const text=head.cloneNode(false);
  text.append(...[...head.children].filter(node=>node.tagName!=='H1'));
  head.classList.add('d2-head');shelf.classList.add('d2-first');text.classList.add('d2-after');
  if(text.childElementCount)shelf.after(text);
  if(trust){grid.insertAdjacentHTML('beforeend',noteHtml(''));grid.lastElementChild.append(trust);this.d2placeNote(grid);}
 };
 P.d2landingFirstHtml=function(html){if(!this.d2productsFirst())return html;const t=document.createElement('template');t.innerHTML=html;this.d2landingFirst(t.content);return t.innerHTML;};
 const filterCards=new WeakMap();
 // While the page loads, Wix puts a fresh element in place of this one. A filter that is open then opens again in the new one.
 let loadingFilter=null;
 // Sizes and mug colours are only in my own hourly catalogue copy: the live list reads carry no variants.
 P.d2filterVariants=function(p,key){
  const source=this.catalogSnapshot?.products;
  if(!Array.isArray(source))return [];
  if(this.d2variantRows?.source!==source)this.d2variantRows={source,rows:new Map(source.map(row=>[row.productId,row]))};
  return (this.d2variantRows.rows.get(p.wixProductId)?.variants||[]).filter(v=>v.visible!==false&&v.inStock!==false).map(v=>v.choices?.[key]);
 };
 P.d2filterCards=function(cards,model,format='all'){
  const source=this.catalogSnapshot?.products;
  let known=filterCards.get(model);
  if(!known||known.source!==source)filterCards.set(model,known={source,map:new Map()});
  const from={
   sizes:p=>isDigital(p)?[]:this.d2filterVariants(p,'Size'),
   colors:p=>p.group==='berlin-mugs'?this.d2filterVariants(p,'Color'):apparelCardColors(p,this.d2cardNative(p)),
   districts:districtSlugs};
  return cards.map(card=>{
   const key=card.id+'|'+format;
   if(!known.map.has(key)){
    const twin=format==='all'&&!qualityOf(card)?model.getTwin?.(card):null;
    const members=qualityOf(card)?designMembers(card,model.products):twin?[card,twin]:[card];
    known.map.set(key,{id:card.id,ids:members.map(p=>p.id),values:cardValues(members.length?members:[card],from)});
   }
   return known.map.get(key);
  });
 };
 // Everything a list needs around its cards. `extra` are cards without a store product (the 1928 and 1979 files).
 P.d2tools=function(cards,model,{use=[],format='all',sort=true,formats=null,extra=[],tabs=null,first=false}={}){
  const list=this.d2list=buildFilterList([...extra,...this.d2filterCards(cards,model,format)],{use,districts:boroughs,format:formats,search:location.search});
  list.cardFormat=format;list.tabs=tabs;
  const selected=readSelection(location.search,list),view=filterView(list,selected),shown=new Set(view.shown.map(c=>c.id)),de=this.campaignGerman();
  list.colors=(selected.color||[]).join();
  const oneRow=!!first&&filterSheet()&&!!(list.facets.length||list.format);
  return {shown,bar:view.total>1?filterBarHtml(list,selected,view,{de,esc,close:BW_CLOSE_SVG,sortBar:this.d2sortBar(view.total,{shown:view.shown.length,sort:sort&&!oneRow}),oneRow,sortSelect:oneRow&&sort?this.d2sortSelect():''}):'',
   tail:filterTailHtml(list,view,{de}),
   card:(id,html)=>shown.has(id)?html:html.replace('<article ','<article hidden ')};
 };
 P.d2filterFamilies=function(){return this.context?.mode==='shop'&&this.d2list?.facets.some(f=>f.key==='color')?(new URLSearchParams(location.search).get('color')||'').split(',').filter(Boolean):[];};
 // Some shirts have a colour only in the other quality. With that colour chosen, the card shows the quality that has it.
 P.d2filterMember=function(product,model){
  const families=this.d2filterFamilies();
  if(!families.length)return product;
  const has=p=>apparelCardColors(p,this.d2cardNative(p)).some(c=>families.includes(colorFamily(c)));
  return has(product)?product:designMembers(product,model?.products||[]).find(has)||product;
 };
 P.d2filterColor=function(product){
  const families=product.group==='apparel'&&!filterColorTaps.has(product.id)?this.d2filterFamilies():[];
  if(!families.length)return null;
  const colors=apparelCardColors(product,this.d2cardNative(product)).filter(c=>families.includes(colorFamily(c)));
  return [apparelSelections.get(product.id),product.apparelMedia?.defaultColor,colors[0]].find(c=>colors.includes(c))||null;
 };
 P.d2filterRoots=function(){return [...this.shadowRoot.querySelectorAll('.surface,.skeleton')].filter(root=>root.querySelector('[data-d2-tools]'));};
 P.d2applyFilters=function(){
  const list=this.d2list;
  if(!list)return;
  const de=this.campaignGerman(),selected=readSelection(location.search,list),view=filterView(list,selected);
  const shown=new Set(view.shown.flatMap(c=>c.ids)),colors=(selected.color||[]).join(),recolor=colors!==list.colors;
  list.colors=colors;
  const text=(node,value)=>{if(node&&node.textContent!==String(value))node.textContent=value;};
  const badge=(node,n)=>{text(node,n);if(node)node.hidden=!n;};
  for(const root of this.d2filterRoots()){
   const model=root.classList.contains('skeleton')?this.skeletonModel:this.model,grid=root.querySelector('[data-d2-filtered]'),all=s=>root.querySelectorAll(s),one=s=>root.querySelector(s);
   for(let card of [...grid?.children||[]]){
    const id=card.dataset.product;
    if(!id)continue;   // the note between the rows
    if(recolor&&model&&card.querySelector('[data-d2-color]')){
     const product=model.products.find(p=>p.id===id),temp=document.createElement('template');
     if(product){
      temp.innerHTML=root.classList.contains('skeleton')?this.skeletonCard(product,false,list.cardFormat):this.card(product,false,list.cardFormat,model);
      const next=temp.content.firstElementChild,on=c=>c.dataset.product+c.querySelector('[data-d2-color][aria-pressed=true]')?.dataset.d2Color;
      if(on(next)!==on(card)){card.replaceWith(next);card=next;}
     }
    }
    card.hidden=!shown.has(id);
   }
   this.d2placeNote(grid);
   text(one('.d2-count'),countText(view.shown.length,view.total,de));
   for(const input of all('[data-d2-filter]')){
    const n=view.counts[input.name]?.[input.value]??0,add=n?view.adds[input.name]?.[input.value]:undefined;
    input.checked=!!selected[input.name]?.includes(input.value);
    input.disabled=!n&&!input.checked;
    text(input.closest('label').querySelector('small'),optionCount(n,add));
    input.setAttribute('aria-label',optionName(input.dataset.name,n,de,add));
   }
   for(const input of all('[data-d2-format]'))text(input.closest('label').querySelector('small'),formatCount(view,input.value,de));
   for(const button of all('[data-d2-facet]')){const key=button.dataset.d2Facet;badge(button.querySelector('.d2-filter-badge'),key==='format'?Number(list.format.value!=='all'):key?selected[key]?.length||0:view.active);}
   const applied=one('[data-d2-applied]');
   applied.innerHTML=appliedHtml(list,selected,{de,esc,close:BW_CLOSE_SVG});applied.hidden=!view.active;
   one('.d2-filter-foot [data-d2-filter-clear]').hidden=!view.active;
   text(one('.d2-filter-show'),showText(view.shown.length,de));
   // Behind the open sheet the count of the page is silent, so the sheet says it itself.
   if(filterSheet()&&one('dialog.d2-filter').open)text(one('.d2-filter-status'),countText(view.shown.length,view.total,de));
   one('[data-d2-filter-none]').hidden=view.shown.length>0;
   for(const [id,tab] of Object.entries(list.tabs||{}))text(one('[data-clothing-tab="'+id+'"] small'),countFor(tab,selected));
  }
  this.d2carryFilters();
  if(!view.shown.length)this.measure?.('design2Step','filter-none');
 };
 // Hoodies after T-shirts, the German page after the English one: the choice comes along.
 P.d2carryFilters=function(){
  const now=new URLSearchParams(location.search);
  for(const a of this.shadowRoot.querySelectorAll('.d2-listing .d2-collections a[href],[data-clothing-filters] a[href],.lang-switch a[href]')){
   const u=new URL(a.getAttribute('href'),location.origin);
   for(const key of CARRIED_KEYS){if(now.get(key))u.searchParams.set(key,now.get(key));else u.searchParams.delete(key);}
   if(u.href!==new URL(a.getAttribute('href'),location.origin).href)a.setAttribute('href',u.href);
  }
 };
 P.d2setFilters=function(selected,format,keys=this.d2list.facets.map(f=>f.key)){
  const url=writeSelection(new URL(location.href),selected,keys),redraw=format!==undefined&&this.d2list?.format&&format!==this.d2list.format.value;
  if(redraw){if(format==='all')url.searchParams.delete('format');else url.searchParams.set('format',format);}
  try{if(url.href!==location.href)history.replaceState({...history.state},'',url);}catch{}
  // Printed and digital are different products with their own prices, so that choice draws the list again.
  if(redraw)this.render();else this.d2applyFilters();
 };
 P.d2pickFilter=function(input){
  const selected=readSelection(location.search,this.d2list),values=new Set(selected[input.name]||[]);
  if(input.checked)values.add(input.value);else values.delete(input.value);
  selected[input.name]=[...values];
  const open=this.d2filterOpen;
  if(open?.box.contains(input)){open.focus=[input.name,input.value];open.scroll=open.box.querySelector('.d2-filter-body').scrollTop;}
  if(input.name==='color')filterColorTaps.clear();
  if(input.checked)this.measure?.('design2Step','filter-'+input.name);
  this.d2setFilters(selected);
 };
 P.d2pickFormat=function(input){this.measure?.('design2Step','filter-format');this.d2setFilters(readSelection(location.search,this.d2list),input.value);};
 P.d2dropFilter=function(button){
  const clear=button.hasAttribute('data-d2-filter-clear'),root=button.closest('.surface,.skeleton'),inBox=button.closest('dialog');
  const chips=[...root.querySelectorAll('[data-d2-drop]')],at=chips.indexOf(button),selected=clear?{}:readSelection(location.search,this.d2list),key=button.dataset.d2Drop;
  if(clear)this.measure?.('design2Step','filter-clear');
  else if(key!=='format')selected[key]=selected[key].filter(v=>v!==button.value);
  if(clear||key==='color')filterColorTaps.clear();
  this.d2setFilters(selected,clear||key==='format'?'all':undefined,clear?FILTER_KEYS:undefined);
  const now=this.d2filterRoots().at(-1);
  if(!now)return;
  const next=inBox?now.querySelector('.d2-filter-show'):now.querySelectorAll('[data-d2-drop]')[at]||now.querySelector('[data-d2-drop]')||now.querySelector('[data-d2-facet]');
  next?.focus({preventScroll:true});
  if(!inBox)this.d2showListTop(now);
 };
 // After a choice far down the page the list is shorter. Go back to its first card instead of leaving the shopper under it.
 P.d2showListTop=function(root){const tools=root.querySelector('[data-d2-tools]');if(tools&&tools.getBoundingClientRect().top<0)tools.scrollIntoView({block:'start',behavior:'instant'});};
 P.d2openFilter=function(key,trigger,restore=null){
  const root=trigger?.closest('.surface,.skeleton')||this.d2filterRoots().at(-1),tools=root?.querySelector('[data-d2-tools]'),box=tools?.querySelector('dialog.d2-filter');
  if(!box)return;
  const sheet=filterSheet(),before=this.d2filterOpen;
  if(box.open){
   if(!sheet&&before?.key===key){box.close();return;}
   before?.clean();box.close();
  }
  this.d2closeMenus();
  if(!sheet&&!key){tools.scrollIntoView({block:'start',behavior:'instant'});tools.querySelector('[data-d2-facet]')?.focus({preventScroll:true});return;}
  const button=tools.querySelector('[data-d2-facet="'+key+'"]');
  if(!sheet&&!button)return;
  for(const group of box.querySelectorAll('[data-d2-facet-box]'))group.hidden=!sheet&&group.dataset.d2FacetBox!==key;
  const outside=event=>{const path=event.composedPath();if(!path.includes(box)&&!path.some(n=>n.matches?.('[data-d2-facet]')))box.close();};
  const start=restore?.start??location.search,width=filterWidth(),turned=()=>box.close();
  // Only the Tab key counts as leaving: Safari also moves the focus on a click, and would close the panel before the button's own click.
  let tabbed=false;
  const leave=event=>{const to=event.relatedTarget;if(tabbed&&box.open&&to&&!box.contains(to))box.close();tabbed=false;};
  const pageScroll=document.body.style.overflow;
  let cleaned=false;
  const clean=()=>{
   if(cleaned)return;cleaned=true;
   window.removeEventListener('pointerdown',outside);box.removeEventListener('focusout',leave);width?.removeEventListener?.('change',turned);
   button?.setAttribute('aria-expanded','false');
   if(sheet)document.body.style.overflow=pageScroll;
  };
  this.d2filterOpen={key,start,box,clean,scroll:restore?.scroll,focus:restore?.focus,path:location.pathname,until:Date.now()+30000};
  loadingFilter=this.revealed?null:this.d2filterOpen;
  button?.setAttribute('aria-expanded','true');
  box.onclose=()=>{
   // The close event comes late: by now another filter can have opened the same panel.
   if(box.open||this.d2filterOpen?.box!==box)return;
   clean();
   this.d2filterOpen=loadingFilter=null;
   // Closing with a key or a button gives the focus back. A tap elsewhere on the page keeps its own.
   const focus=this.shadowRoot.activeElement;
   if(!focus||box.contains(focus))(trigger?.isConnected&&!trigger.hidden?trigger:button)?.focus({preventScroll:true});
   if(sheet&&start!==location.search)this.d2showListTop(root);
  };
  box.onkeydown=event=>{tabbed=event.key==='Tab';if(event.key==='Escape'&&!sheet){event.preventDefault();event.stopPropagation();box.close();}};
  box.onclick=event=>{if(sheet&&event.target===box)box.close();};
  // A phone turned on its side changes the sheet into a dropdown: close it instead of drawing one as the other.
  width?.addEventListener?.('change',turned);
  if(sheet){box.style.left=box.style.top='';box.querySelector('.d2-filter-body').style.maxHeight='';document.body.style.overflow='hidden';box.showModal();}
  else{
   box.show();
   box.style.left=Math.max(0,Math.min(button.offsetLeft,tools.clientWidth-box.offsetWidth))+'px';
   box.style.top=button.offsetTop+button.offsetHeight+8+'px';
   window.addEventListener('pointerdown',outside);box.addEventListener('focusout',leave);
  }
  const body=box.querySelector('.d2-filter-body'),group=key&&box.querySelector('[data-d2-facet-box="'+key+'"]');
  if(!sheet){
   // Keep the whole dropdown in the window: first a shorter list inside it, and where even that has no room the page moves up.
   const frame=box.offsetHeight-body.offsetHeight,room=()=>innerHeight-box.getBoundingClientRect().top-frame-16;
   body.style.maxHeight='';
   const wanted=Math.min(body.offsetHeight,300);
   const short=Math.min(wanted-room(),tools.getBoundingClientRect().top-100);
   if(!restore&&short>0)scrollBy({top:short,behavior:'instant'});
   if(body.offsetHeight>room())body.style.maxHeight=Math.max(140,room())+'px';
  }
  body.scrollTop=restore?.scroll!=null?restore.scroll:sheet&&group?group.getBoundingClientRect().top-body.getBoundingClientRect().top-4:0;
  const wanted=restore?.focus&&[...box.querySelectorAll('input')].find(i=>i.name===restore.focus[0]&&i.value===restore.focus[1]);
  (wanted||(group||box).querySelector('input:not(:disabled)')||box.querySelector('button'))?.focus({preventScroll:true});
  if(!restore)this.measure?.('design2Step','filter-open');
 };
 // A redraw (new stock, the format choice) makes new nodes. An open filter stays open, at the same place.
 P.d2keepFilter=function(){
  const open=this.d2filterOpen;
  if(!open?.box.open)return null;
  const focus=this.shadowRoot.activeElement;
  return {key:open.key,path:open.path,start:open.start,box:open.box,scroll:open.box.querySelector('.d2-filter-body').scrollTop,focus:focus?.matches?.('.d2-filter input')?[focus.name,focus.value]:null};
 };
 P.d2filterReady=function(keep){
  this.d2pillWatch?.disconnect();this.d2pillWatch=null;
  // The row of garments or collections scrolls sideways on phones: the open one stays in view.
  for(const nav of this.shadowRoot.querySelectorAll('.d2-listing :is(.d2-collections,.d2-formats)')){const on=nav.querySelector('[aria-current]');if(on?.previousElementSibling&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft=on.offsetLeft-nav.offsetLeft-16;}
  const roots=this.d2filterRoots();
  // The panel of the page before is gone: take its listeners and the page lock with it.
  if(this.d2filterOpen&&!this.d2filterOpen.box.isConnected){this.d2filterOpen.clean();this.d2filterOpen=null;}
  if(!roots.length)return;
  this.d2carryFilters();
  if(!keep&&loadingFilter&&this.isConnected&&!loadingFilter.box.isConnected){
   if(loadingFilter.path===location.pathname&&Date.now()<loadingFilter.until)keep=loadingFilter;
   loadingFilter.clean();loadingFilter=null;
  }
  // Back to another list closes the panel.
  if(keep&&!keep.box.isConnected&&keep.path===location.pathname)this.d2openFilter(keep.key,null,keep);
  if(!globalThis.IntersectionObserver)return;
  this.d2pillWatch=new IntersectionObserver(entries=>{for(const e of entries){const pill=e.target.closest('.surface,.skeleton')?.querySelector('.d2-filter-pill');if(pill)pill.hidden=e.isIntersecting||e.boundingClientRect.top>0;}});
  for(const root of roots)this.d2pillWatch.observe(root.querySelector('[data-d2-tools]'));
 };
 // 27 Nov 2026 (Yusuf: "bu sayfada 1928 ve 1979 yok"): the personalised 1928 and 1979 files are options of their configurator pages, not
 // model products, so the digital files page opens with one card each, priced from the live Wix catalogue (Black Friday label included).
 P.d2fileCards=function(){
  const de=this.campaignGerman();
  return [['your-berlin-street-in-1928-digital-file','Your Berlin Street in 1928, Digital File','Deine Berliner Straße um 1928, digitale Datei',de?'lcp-20261101/ys-sample-de-800.webp':'lcp-20261101/ys-sample-800.webp','Your address · c. 1928 and today','Deine Adresse · um 1928 und heute'],
   ['your-west-berlin-street-in-1979-digital-file','Your West Berlin Street in 1979, Digital File','Deine West-Berliner Straße 1979, digitale Datei','ys1979-sample.jpg','Your West Berlin address · 1979 and today','Deine West-Berliner Adresse · 1979 und heute']]
   .map(([slug,en,deName,img,placeEn,placeDe])=>{const n=(this.catalogue?.products||this.snapshotRows()||(this.saleListing?this.catalogSnapshot?.products:null))?.find(p=>p.slug===slug),id=n?.productId,amount=n?.discountedPrice??n?.price;if(!n||n.visible===false||!Number.isFinite(amount))return null;
    const href=this.d2href('https://www.walkofberlin.com/product-page/'+slug),name=de?deName:en;
    return {id:'file-'+slug,html:`<article class="card d2-card bw-raw" data-product="file-${esc(slug)}"><a class="tile" href="${esc(href)}"><img class="tile-photo" src="${esc(asset('assets/'+img))}"${this.cardSrcset?.(asset('assets/'+img))||''} alt="${esc(name)}" decoding="async" loading="lazy"></a><div class="card-copy"><a class="product-name" href="${esc(href)}">${esc(name)}</a><span class="place">${esc(de?placeDe:placeEn)}</span><span class="type">${esc(de?'Digitale Datei':'Digital file')}</span><div class="card-bottom"><span class="price">${this.campaignPrice({source:'wix',currency:'EUR',wixProductId:id,priceCents:Math.round(amount*100)},amount,null)}</span><a class="d2-card-link sr-only" href="${esc(href)}">${esc((de?'Motiv ansehen: ':'View design: ')+name)}</a></div></div></article>`};}).filter(Boolean);
 };
 const largeListingCss=`@media(max-width:1024px){
/* Keep every item within the Wix page height on long All Products lists. */
:host([design2]) .d2-listing .d2-grid:has(>article:nth-child(350)){
 grid-template-columns:repeat(auto-fit,minmax(min(100%,max(134px,calc(20% - 14px))),1fr));
 gap:20px 12px;
}
:host([design2]) .d2-listing .d2-grid:has(>article:nth-child(350)) .d2-card .tile{
 width:100%;height:clamp(128px,38vw,165px);aspect-ratio:auto;min-height:0;
}
:host([design2]) .d2-listing .d2-grid:has(>article:nth-child(350)) .d2-card .card-copy{padding-top:8px;gap:3px}
:host([design2]) .d2-listing .d2-grid:has(>article:nth-child(350)) .d2-card .product-name{font-size:clamp(18px,4.7vw,22px);line-height:1.13;overflow-wrap:anywhere;hyphens:auto}
}
/* The two-column list must stay below Wix’s 99,999px clipping boundary. */
@media(max-width:479px){
:host([design2]) .d2-listing .d2-grid:has(>article:nth-child(350)){row-gap:14px}
:host([design2]) .d2-listing .d2-grid:has(>article:nth-child(350)) .d2-card .tile{height:clamp(110px,31vw,122px)}
:host([design2]) .d2-listing .d2-grid:has(>article:nth-child(350)) .d2-card .card-copy{padding-top:6px;gap:2px}
:host([design2]) .d2-listing .d2-grid:has(>article:nth-child(350)) .d2-card .product-name{font-size:18px}
}`;
 const boroughs=[{"id":1,"name":"Mitte","slug":"mitte","story":["Vom Gesundbrunnen zum Alex, vom Wedding bis zur Museumsinsel.","From Gesundbrunnen to Alexanderplatz, from Wedding to Museum Island."]},{"id":2,"name":"Friedrichshain-Kreuzberg","slug":"friedrichshain-kreuzberg","story":["Samstags über den Boxi, abends zu Fuß über die Oberbaumbrücke.","A Saturday at Boxi, an evening walk across the Oberbaum Bridge."]},{"id":3,"name":"Pankow","slug":"pankow","story":["Sonntags am Mauerpark. Und auf dem Rückweg die Schönhauser entlang.","Sunday at Mauerpark. Schönhauser Allee on the way home."]},{"id":4,"name":"Charlottenburg-Wilmersdorf","slug":"charlottenburg-wilmersdorf","story":["Vom Lietzensee bis zum Teufelsberg, mit einem Abstecher zum Ku’damm.","From Lietzensee to Teufelsberg, with a detour to the Ku’damm."]},{"id":5,"name":"Spandau","slug":"spandau","story":["Der Juliusturm an der Havel und die kleine Dorfkirche in Staaken.","The Juliusturm by the Havel and the little village church in Staaken."]},{"id":6,"name":"Steglitz-Zehlendorf","slug":"steglitz-zehlendorf","story":["Vom Bierpinsel bis zum Strandbad Wannsee.","From the Bierpinsel to the beach at Wannsee."]},{"id":7,"name":"Tempelhof-Schöneberg","slug":"tempelhof-schoeneberg","story":["Am Kleistpark aussteigen oder mit dem Rad übers Tempelhofer Feld.","Step off at Kleistpark or cycle across Tempelhofer Feld."]},{"id":8,"name":"Neukölln","slug":"neukoelln","story":["Radieschen vom Maybachufer und ein Nachmittag im Britzer Garten.","Radishes from the market on Maybachufer and an afternoon in Britzer Garten."]},{"id":9,"name":"Treptow-Köpenick","slug":"treptow-koepenick","story":["Das Rathaus am Wasser, der Müggelturm über den Bäumen.","Köpenick town hall by the water, the Müggelturm above the treetops."]},{"id":10,"name":"Marzahn-Hellersdorf","slug":"marzahn-hellersdorf","story":["Die Mühle in Alt-Marzahn, die Gärten der Welt und das Licht in den Fenstern.","The windmill in Alt-Marzahn, the Gardens of the World and windows glowing at dusk."]},{"id":11,"name":"Lichtenberg","slug":"lichtenberg","story":["Durch den Schlosspark in Friedrichsfelde, am Abend an die Rummelsburger Bucht.","A walk by Friedrichsfelde Palace, an evening on Rummelsburg Bay."]},{"id":12,"name":"Reinickendorf","slug":"reinickendorf","story":["Vom alten Dorfanger in Wittenau bis zur Startbahn in Tegel.","From the old village green in Wittenau to the runway at Tegel."]}];
 const boroughRanks={"abe17036-73be-46e1-a9d6-7c44d1d2c99e":{"7":0,"8":113},"b8fc3587-d968-48f4-b675-71ab253ee434":{"1":4},"6d77daa8-cb78-45a4-ac00-8e8cf7e97bac":{"2":3,"1":243,"4":243,"8":243},"f747c618-d591-495d-8ff2-ffb1d35fc49e":{"1":5},"9f856ad0-79f0-4f4a-8612-0f3c10277619":{"2":4},"712a8a84-d6d2-4742-911c-ba1ebfb06add":{"2":5},"71951676-5b2e-44fc-9d68-88dd51b04aa7":{"7":4},"9872da5b-f8dc-4151-8455-2f721e31b7ec":{"12":2},"3d7f82ce-9862-4455-918b-4b5fd27f4825":{"1":255},"1cc907aa-e7dc-4ada-9d8a-91c5fed7bd28":{"6":4},"98af02cd-a20f-44d3-af9e-e12138ba38ea":{"1":6},"4d1c044b-409d-4b69-902d-4d326024fb94":{"2":6},"b3bb9582-d2df-4c1c-a32a-b714e3f8f829":{"12":1},"b1ca40f2-01bb-4910-a27c-ac4fd591bb9f":{"7":3,"8":161},"5640104f-5470-4564-a7f3-c643b60755b4":{"5":1},"d47bfe40-4503-4891-b562-4c9e390a7d99":{"4":5},"ec5fe38a-6e02-420d-a075-1a0e3528b8c6":{"1":7},"2d1b4b63-be82-4af5-b038-f62347bd1d0e":{"1":8},"e0ff4f2e-7fa5-4f92-aae1-acfd7a157300":{"1":9},"e9df55a0-7537-47a4-a2a4-d5cd99f70f64":{"2":7},"0da39c52-77b8-4cad-8fa4-92ead1bae5f7":{"1":10},"276e4950-7075-46ef-bc78-2879d8a9079d":{"1":11},"328d947d-3059-4b31-b867-86d0aedd202d":{"1":12},"e4c51c89-656a-44e8-b0f0-ad80189f3fcd":{"2":8},"f4ee4074-5b48-4fcc-a2f2-f7aca6ecbd33":{"1":13},"63703d9b-c54a-4b3b-8541-ec20a7c43d76":{"1":14},"a60259fa-d09d-4fcb-bcad-a7979f6a82cf":{"4":6},"7436fe09-9b1d-4e21-b000-857dd95fdf0e":{"1":15},"61b85397-4ddf-4264-a6ae-cde773a21591":{"1":16},"5cd95f39-229f-4627-8f72-e2ca0ad4cccb":{"2":9},"70c0b901-6532-46bf-bdf5-993b6fe26d83":{"1":17},"579aab27-3fb6-48fa-af7f-d2017738a42a":{"6":5},"66f0ccde-5423-42fe-afa3-6d7d90a1bced":{"1":18},"f667e6fc-a081-45ed-a95a-ad2c254ac319":{"1":19},"3d54c716-bc24-484c-8141-25de7259b061":{"8":3},"80ce23c0-1954-4d14-a7f3-1025d194e31b":{"1":20},"4534302a-af06-4e54-b386-07d8c4937a9a":{"1":21},"0535daed-804f-4d0f-899c-1b887e0b854f":{"1":22},"82796a33-88f6-4ebd-afe9-597ade9dd692":{"1":23},"ce32eb7f-0641-44d8-8922-9f05b806e705":{"1":24},"b3c2b661-a6cd-46a5-b636-c780d7413793":{"8":0},"09d99895-be23-2dc4-5c9b-a577b8ee9abc":{"12":4},"3fd4ce1b-44c0-9c56-3fee-0220c668e177":{"2":10,"1":301,"4":301,"8":301},"963dbf53-f03b-449b-b52c-ae75bdacd1e6":{"2":11,"1":302,"4":302,"8":302},"b23bdba8-e2d6-41ef-89dc-065e6fc340f2":{"7":1,"8":203},"fabe2050-b590-40b3-a107-5137d9a900f2":{"3":0},"9d37b821-13a5-43b4-6e31-536c1805ba1a":{"7":5},"0d8ce219-578e-8143-0086-77105e92c322":{"7":6},"8d167479-5cdc-8384-fe89-c59f3bd2afc1":{"1":25},"4a3d2749-510e-49e0-b6d4-8ef7056d7a6a":{"7":7},"8af15519-5188-4dd1-9714-3797c28761ab":{"7":8},"678c8523-6380-49a3-aafd-dab48f9dfe64":{"7":9},"0a83a6d2-d6b8-49d1-9480-d4cce0da9f33":{"7":10},"ac249468-9de5-4969-9ec3-fe70b98a97c1":{"1":26},"3204f8c0-8537-4721-88a2-dff050aa0e3b":{"1":2},"8ef303ef-7e6e-4d0b-829f-bc11a48febb2":{"1":27},"ac0fef58-8a16-49be-a858-9ac8867e16d7":{"1":28},"cf246e8e-f5a6-10fc-0c07-659ea901d0d7":{"2":12},"2b65c7f1-e2aa-0cd9-e672-02340df5a8af":{"2":13},"261fd171-35b4-3188-65e3-9b75a62515e3":{"1":29},"d4b3ed35-6f67-ebf2-01a6-8896692c1d26":{"2":14},"3e6a5a7e-eafd-51da-65dc-6bcb5a0165d8":{"4":7},"fae4afa8-e3cf-e20c-57b3-c1de44875800":{"1":30},"ed0a5beb-cd22-ae76-453d-fe51868600e3":{"4":8},"55f07a7d-f522-8eb1-1630-c7a541e25adb":{"1":31,"2":15},"8c444df7-5283-0a63-adcd-402ab35e0474":{"1":32},"e28d3607-8429-8fc8-e670-e75747e6fee0":{"1":33},"29243c17-8df6-40e2-fbc0-1e5d33a1ecd3":{"1":34},"370721da-165b-5a4a-bd27-5e9693cd442c":{"1":35},"e7e37b6f-1334-1de8-b9e8-aaef0a30ce64":{"1":36},"54393e50-1970-466c-a437-ecda2a2954a8":{"1":37},"90a93e63-df98-371a-2df2-e787e129bfa9":{"1":38},"636478eb-9f1c-2149-065a-67238a6b7817":{"1":39},"3ca75d71-e552-6bfd-ed07-bddc4c3a1416":{"1":40},"20bef6b9-d825-f5d8-cd29-b45b0eddd57c":{"2":16},"59d0c49f-bbe9-e936-85f5-34de5de1709d":{"4":9},"5dd85732-cef6-2d4f-5d0e-cda0b15c67b4":{"1":41},"2b5fb760-eed6-2c7f-638f-fa2c45532c20":{"4":10},"035021b9-988d-08de-c938-6ea8fb3d135b":{"1":42,"2":17},"62bce0f4-f82b-25c5-af0b-867438d5d7bc":{"1":43},"13b87605-13e7-52c5-9675-5a4618cd2047":{"1":44},"081db4b6-07d0-1280-5352-e21dd787d0e5":{"1":45},"d7a9d281-eef3-db2c-c0d1-cdaf18201456":{"1":46},"7665157c-568e-459d-b4d8-fc7dd4148060":{"4":11},"e63c5403-ab00-453c-9969-95eb8ff3046c":{"1":47},"d395c2ae-ccf5-454d-a00f-33f1f06a16d5":{"2":1},"f62a88e8-3ad0-4424-a83f-2c40c2f78360":{"4":12},"ce873d7b-284a-47ca-93a3-30675a0b77d4":{"1":48,"2":18},"d8f0b964-aac9-48d2-a69d-93fb3cc1280d":{"1":49},"ef062074-bbab-4a5e-b73e-229ff354d769":{"1":50},"19ddf759-5d70-4d25-b496-c479c4fd5568":{"1":51},"13221f90-3735-40dc-9cdc-79638d237411":{"1":52},"3752fbf4-175d-4711-9e84-6d8aa8a85f1c":{"1":53},"3aedfdff-4cfe-4ac1-9893-7bf8f4319052":{"1":54},"33aa9cfb-3abb-4e8c-87ae-aff47e2586bb":{"1":55},"6d961197-0a9f-476e-8265-d70d4aee7c65":{"1":56},"ca508c16-df9a-46a7-b92a-303b90c4c2bc":{"1":57},"f7dfe71a-2223-4f7f-be86-00e90d45a153":{"1":58},"24702a8b-b79a-412b-9db7-e36954e40f62":{"1":59},"63a4a738-87a6-4ca5-966b-3faee17d0722":{"4":13},"081d0dfb-3e49-4b27-8cd6-104dd88b695b":{"2":19},"6d1a4a4d-b804-45c5-8858-698627e21791":{"4":14},"ac77d226-ca62-4a76-a745-08e085862523":{"1":60,"2":20},"3d9ee4d8-cd5a-495e-906d-94f159d949c8":{"1":61},"84dfa699-71c7-45b8-8088-4387f0b65289":{"1":62},"612f4241-e95e-4984-96b8-4ef48d9923ea":{"1":63},"2006359b-930e-4df4-8faa-fb4785e9015a":{"1":64},"2c0932d2-1233-43de-a591-9386224ab038":{"1":65},"3d965298-8d5b-42df-83d4-4d39203d7f22":{"1":3},"b6dfdf2c-cd64-46f8-8bfc-cda5368afba2":{"1":66},"762393af-4dac-43a8-b2b4-f3d257e9d4f6":{"7":2,"8":271},"d3837204-37f0-48c9-8e1a-7b8982673cb3":{"1":67},"178ef370-8777-4478-81bf-acbf9b73eb23":{"2":21,"1":376,"4":376,"8":376},"422542a2-7e12-43ad-909a-bd2585508fa4":{"2":0},"4b78ef8c-c2b9-4c8c-a1b2-f70f2e9c0fb9":{"2":22,"1":384,"4":384,"8":384},"787bc5f1-8dbe-09c7-7c64-6c8614b11001":{"8":4},"05afa86e-6862-fbde-4035-3abc3f4f9902":{"1":68},"4f2d9d97-1eed-5869-8c3c-471409eaa2f5":{"1":69},"0b3e173f-b8b6-4873-07e4-a257f78af882":{"1":70},"a1b5950b-1849-e3a7-4078-7eae09e1ddfe":{"1":71},"1507157a-30bb-4ffd-90e5-25426a5e8266":{"2":23,"1":394,"4":394,"8":394},"67c6d0cc-082c-436f-b0f2-78819591d087":{"6":3},"2143a977-3655-4197-b705-e963c8ed5307":{"2":24},"15fd3eb0-3dae-4a18-bae5-30288670e69c":{"2":25},"5dc473dc-a7ef-4703-befc-9a2926eeb4dd":{"1":72},"bba9bfd6-3390-420f-9cf9-a4efa9b6567c":{"1":73},"2a58b56a-8bff-4a75-9636-6741ee131e93":{"2":26},"66b61948-bcf2-4525-a406-08362d33d0a2":{"3":4},"53dabbb9-e79d-457c-bdd6-aad7fc336e7f":{"4":3},"fee98b98-a8f8-4cb6-be44-415225a66d9b":{"3":5},"21f3229c-4672-4a24-bc2a-055c0cb39174":{"7":11,"8":306},"b8a29704-0786-40c4-aa61-aa0e06583536":{"8":1},"fe07550b-11f4-24fd-6ad7-8b6a15c66bbd":{"1":74},"113e5031-b177-19e2-19dd-720e1dfe6c1e":{"1":75},"4a41e520-01f6-480f-a9b8-2850074da9fd":{"10":1},"b1c7f33c-1070-4ad3-8fa4-42b8b0be058d":{"1":76},"e59d4dd5-1915-49a4-ac40-1401d4de2a98":{"1":77},"9de4fc5c-cf8f-4560-aa4a-7c003b83776e":{"6":1},"76105947-bdd3-40fb-ab7f-e042501e8a5f":{"3":1},"315bc374-5359-4aa6-a674-0e2486dd569e":{"2":2},"9b6730fb-aa0f-9b20-b820-c9501d37f4f8":{"1":78},"8ee6f556-55e6-6c46-8035-98eab94f526f":{"1":79},"28159971-ea62-eb7b-3fa2-d8d6ded8837e":{"1":80},"67be4359-ff50-4de3-a6a4-59954ec62c1f":{"1":81},"c560e1fa-89ed-4e9c-a245-63051cc08fa6":{"1":82},"1cdacce2-33bc-4202-a841-5504f14a077e":{"1":83},"d61cd54b-af7a-e10e-731c-fb71ebba9b82":{"1":84},"3670efb9-ec6e-9cc8-e32b-85c11349f5a8":{"1":85},"32880d41-c5ed-4aea-e363-dcc8ee7a9305":{"1":86},"8785ffc0-266c-51e2-90ed-f1812fff39d2":{"1":87},"98cae17e-2ca4-2a63-02e6-02f4862fc06d":{"4":15},"ffa0510b-5e4c-4d01-b805-b2a054a9c7ef":{"1":88},"dce0ae82-59de-3672-4fb2-d16375ad6aef":{"1":434},"51521a23-5d4c-43a7-aca7-62c174da77ee":{"1":1},"cc308541-6743-9407-15a2-edad27318ffd":{"7":12},"8df4e292-d1af-5841-ae3a-aaf48bee4779":{"7":13,"8":338},"77d4a24b-a6ab-9481-e6ff-ca015fe6192d":{"2":27},"b0e49888-d1b1-4bc3-be8d-e827b3ca57a9":{"1":89},"ebdf7d90-36a2-69cb-12ec-353077e0fc2e":{"6":6},"df18ab5c-9483-7b3b-f288-73eb00868595":{"4":17},"dac91255-469c-5e8d-26ae-e7df2a7af794":{"2":28},"3d83d0fd-d03d-ba85-583d-60df20bfdf4b":{"1":90},"2c714cef-cc9b-4241-e9c2-8c1f332dfc03":{"1":91},"bd1697e9-3bc4-a234-17f7-a49af527e71b":{"2":29,"11":3},"b64d22c9-2596-8feb-87e2-b1d2beec3cc9":{"1":92},"8ceab74c-02da-dc40-e083-d219d9879e7a":{"9":3},"5d1624a6-5571-e5b4-b0ab-f97f067fb270":{"2":30},"77c89873-6ece-ec49-5444-2acf29cc85e1":{"4":18},"71614b86-56e8-02b2-840d-43a09de3f883":{"3":6},"0b292e54-c1de-1fc5-6075-080c9a1dc3ed":{"1":93},"3eff5963-0bde-2d0e-6013-da58ee1c44e4":{"1":94},"779f3d9f-bca0-86ac-0ad1-75299ca1c8a4":{"6":7},"689bb424-5b55-721a-245b-149d160a6b29":{"4":19},"c9745096-1e42-6e82-ea18-621a79f05c33":{"12":5},"55856388-e455-4e1c-648f-39fbc5207b4b":{"6":8},"ef0814ac-7264-c7f1-19e9-d8d42d04c42c":{"6":9},"181b85b2-0bfb-d1e1-71ea-ed2fe42aa0d1":{"7":14},"39d13cb5-3a4d-c52f-0803-b2b48763873f":{"4":20},"368cfc38-c970-4c71-9ace-1f999e922213":{"2":31},"9ed3ca8a-f262-48eb-978b-c40f1b46a984":{"1":95},"78a644e1-00f3-44e4-8f1f-ea3092085637":{"4":21},"765cb574-8ed2-4149-b6da-7cbc1955958f":{"6":10},"54340232-e832-487c-879f-f90c5b55addf":{"1":96},"4be10620-241f-4b76-9be1-2d5100730374":{"2":32},"92b66616-e550-4fe2-b267-8193d0e63603":{"2":33,"11":1},"53bdf281-5909-4785-b1a7-5e5d3dabcc62":{"1":97},"876c210a-788e-491f-930a-7602b9d3d0bf":{"3":7},"b75a9e57-d01e-4828-8743-14185be8fd34":{"9":1},"84f02433-e2fb-4e40-98c2-b6cfcc3a551f":{"1":98},"bf9e1d17-a768-4a18-a6e7-89567d31fca8":{"4":22},"1016e56b-e167-478a-b114-d036e7da40c3":{"1":99},"b681965b-308b-445f-bb89-b16b08ebb8ca":{"6":11},"49b55612-78c3-4ae9-a449-daa94bee16e2":{"12":3},"45b65a32-76e5-42c7-a4ba-c482d3a955ea":{"4":23},"3ec962f4-b4a5-4cb1-858c-ddfc9af1c10d":{"6":12},"f2c0c374-5e5e-4ec2-b6f0-7775331b3d66":{"6":13},"bc489d9d-0d8e-4520-8ae5-14aa1b4c1c3a":{"7":15},"e236bbb0-9f06-4921-a535-aa5ad8be3656":{"4":24},"fc19d527-80fa-ecb0-7bce-683ef13011d0":{"2":34},"bff3fa49-832f-4044-9175-08a60e0f4137":{"2":35},"76898232-91ee-45fb-83fd-f8377ba54610":{"7":16},"1b022358-bcd0-3745-c986-1f03cdd3b0da":{"1":100},"d19175a9-aeb2-2463-9c91-155264c58f94":{"1":101},"6cdf500f-6367-381f-faf1-6ab67c216e3e":{"1":102},"1c6b96ce-d0dc-89a1-ca8e-21c85bb0e53e":{"5":3},"45a8280e-0f2f-4386-abf2-e8a8138bc4dc":{"1":103},"05b617e0-7f7e-47a7-835a-c5fe267b00a4":{"1":104},"610b564d-341f-4127-bc2f-6375c0205003":{"4":25},"f0d1098c-992f-4ebc-995f-39507dd5fa36":{"6":2},"67a01065-9ac7-4869-8962-1d1d114a4cf2":{"1":105,"10":4},"684163ce-2c25-f8a9-9c7f-80a7f3038e05":{"8":5},"d4539af9-3a96-a0e3-5cbd-97f7bf5146c5":{"6":14},"a54dd446-4abe-4f2f-9ebe-c3ecfc96bc31":{"3":3},"5e98f27e-2d27-4461-8ee2-734e73bcee8e":{"10":3},"03f4ed01-fab5-4446-9e8f-cdca7e80317d":{"4":26},"59de9c19-bc45-4056-9446-a250c1341cd7":{"1":106},"8332d620-4311-4c07-8f5b-7112656b028d":{"4":2},"29a9827e-67a4-4a7e-8794-c6ebb65a716c":{"7":17,"8":439},"e25e176e-e5b5-0dba-242a-2b3a78a58719":{"12":6},"690ab195-e08f-80d1-31e8-eb73b33e0758":{"1":107},"73efcc9b-5fb1-4bba-a941-9d699d8f9367":{"10":5},"27c518e0-e7e8-4ed8-9257-d88bcf28813e":{"10":0},"31ff8ee9-d597-4003-98ad-2cd9b1bc60ec":{"3":8},"19352c6a-0eb8-4fef-8078-5c5de1eb081f":{"3":9},"6f180d70-366b-4831-8a09-5236520a1051":{"1":108},"059318ae-d56c-4a21-9180-1bdc9d306462":{"1":109},"165ec826-3387-4b65-abb1-39ccd04e3ed5":{"7":18,"8":455},"6f269552-6848-4219-b767-9d5926c964c0":{"7":19,"8":456},"cada2892-2286-d52d-f313-650c3719b0c7":{"1":110},"aa559932-8166-dfa1-0bf1-98971df5373d":{"4":27},"ab0842e0-aa33-97c2-64aa-27367d6c15e0":{"1":111},"b4356876-c51f-4612-93da-044bcc8b12d7":{"4":28},"40a73ce4-ea61-4c12-bd58-1e9d953afbb2":{"4":29},"331eb848-e3d1-4eee-bb52-f26d15bb9061":{"4":0},"2215895d-8b46-4617-8b95-79ebd1b34e32":{"4":30},"37456c3f-6153-4b4f-8f85-e760809bb5e1":{"1":112},"89b2e91d-9f9f-e6af-175a-b305f8f0ccdb":{"1":113},"f585b76c-981f-f7ef-13b2-bfb44c266cf0":{"1":114},"5f2d63f9-ecef-7fd3-ed24-e6931d88be22":{"6":15},"223eeefa-e954-5cf8-8172-d14fcb4705fd":{"1":115},"48be1058-a606-6961-e9fa-4d3d92a72713":{"1":116},"15fc3a07-27bd-2013-839f-9751c8d01d93":{"1":117},"f0ee1b68-5332-e31e-18a1-dfb0015fbe48":{"2":36},"19c6ce43-c5e5-fde4-9046-c6165d4a9c26":{"7":20},"3060a10e-6c2a-48f0-87c4-70707de56ca9":{"4":31},"9f319031-42a7-5411-ea5b-7b95d9b2250f":{"4":32},"17ea71bb-b94f-137b-8e18-ecb741a08d3c":{"1":118},"8a4fc4d9-76f1-4cd1-a4cd-ea6d20190157":{"1":119},"b35df559-a0f9-407c-859a-ca2a4176b6df":{"1":120},"fe9bbb4c-5c9d-7984-787e-ce02a29adeb4":{"1":121},"5d4474b8-8ad7-40a4-8005-7a73579adb75":{"2":37},"cd3b2f77-7311-4ba2-ba3e-ca5f80fb2665":{"2":38},"b16be611-bff7-4fce-93b7-2eb2345a9020":{"2":39},"d96734fa-ec60-4e0a-9f38-c59ae8459f0a":{"2":40},"3432e54a-14f5-4d57-97dc-12889399cbb5":{"6":16},"4507fae6-3d8b-6a79-7ab0-b3b010908cc0":{"6":17},"e9aa01fa-cda4-549a-9bbf-5399e571f380":{"2":41},"c86baec7-48ed-32d1-d8b0-a8d46c27bcc0":{"2":42},"f604804a-247f-b64e-bd1c-2c6839e06254":{"2":43},"d49e53dc-69f9-c5f3-ab11-999827699ecc":{"2":44},"8e2956c5-74e6-440e-b4c3-6cf0a3df23f2":{"1":122},"cc2e2464-61a1-b1e7-3f70-8cad2bdefa9e":{"1":123},"aa39bafc-c9da-f732-1416-5d7d00cdf215":{"1":124},"52d20d32-021d-4024-875c-440d29784322":{"1":125},"788fa678-c3ce-494e-b7a5-6e923a5d4637":{"4":33},"db5d95e1-c762-4da9-81e4-40e8e8b2a3d4":{"3":10},"65587cf3-a81d-441a-84ab-f140888fd431":{"4":34},"21ad834a-4a86-4135-a43f-fc940896fe0a":{"10":6},"69d12671-9896-46eb-acc8-8f398a1938c3":{"3":11},"ed545698-4cbc-41dc-8f0d-5fb0a335d70d":{"7":21,"8":525},"a2ea2403-34ae-052b-4320-287b1b19db8c":{"4":35},"d302f343-cf9f-233f-58fe-f2ef4fb3d9d0":{"3":12},"42bac8cd-a8a9-bdf9-c858-1edbd30ace60":{"4":36},"bab5589e-cc13-57b0-921f-c192c7ebd2c5":{"10":7},"73a6b49e-0435-da63-feb5-ad09d92e86b0":{"3":13},"ae584657-fa80-a31f-894f-ee2f90096027":{"7":22,"8":537},"f00ec7b9-f51d-4602-9a14-250fae7bd563":{"12":0},"a9fd57b3-ea60-4f4a-a8bf-07e6dc7e774f":{"11":0},"ed3108d5-120e-4145-b998-d4277ebc9ca9":{"10":2},"d035e581-eaaf-4ee1-a16a-4c76c106029b":{"9":0},"79862e25-1921-4e8f-9ae8-1334ae133a7e":{"8":2},"08c22a8d-bc0a-4fb6-a57b-b37c59785e98":{"7":23},"39f091f3-a907-4634-8249-096a097cfbeb":{"6":0},"48fd50dd-1a5c-4867-b289-620980283cbc":{"5":0},"a7ea3f8a-db73-4560-bb54-fdb67e46fbbc":{"4":1},"3f54173e-df8a-4de3-ba9b-5e2fb29bc3eb":{"2":45},"0354f523-ff49-4b73-b5b9-01c1215a1b20":{"3":2},"2149e001-c835-73b9-1bfd-c087d48c625e":{"2":46},"ee69ccf1-f5ac-288b-bdab-f25ecdec8674":{"1":126},"bf9a00ff-c6b4-a8a8-d263-93645924a2bc":{"4":37},"69fabc6e-f2fb-e0e9-67dc-cef78cffc44d":{"1":127,"2":47},"8566a144-d13c-ab44-f73b-0aba7fedbfd5":{"1":128,"3":14,"6":18},"bfcbcb8b-3075-2ba8-76b2-7b8c5ff0bd76":{"12":7},"7a64328a-e189-7411-190e-99f3ce8fa9b9":{"11":2},"1c6745e0-dfef-af13-3791-8bb8313ee15e":{"10":8},"cece05f1-8b5b-ce12-3d60-5e6b963225b4":{"9":2},"004badf9-5cbb-d2e3-fa42-1a6a9ce6c654":{"8":6},"a22bddc7-3731-1482-aad9-4d85995522ac":{"7":24},"84e7492d-e5c4-6637-4ce0-2b76e3ef005d":{"6":19},"b965e7a4-fc1f-8ab3-d680-7d6e15de1f5f":{"5":2},"37fafd04-bf6d-4175-7f07-ec0b47bb46b3":{"4":38},"9b072e24-aaca-bb16-ce3b-7d60f8bcf1a6":{"3":15},"587ee282-0b93-22f6-69fc-bf34d46f23aa":{"2":48},"ae3fda47-c3aa-ad64-2134-0307dc0510e4":{"3":16},"d5850545-47f0-e05d-066c-5da5667fe4a9":{"6":20},"c5596e7b-07e7-94ab-9961-df5f5dac3113":{"1":129},"2bddb91c-7218-f0fa-279e-22b097b48407":{"1":130},"08a254a1-9cdb-4cb0-9c0c-098409bcf230":{"2":49},"6722fada-c4d9-4ac0-ab8a-6e2c6e911823":{"1":131},"1e5af6a4-4628-4f6a-adfb-744e2fc2049e":{"4":39},"3a236fae-16fe-495e-8031-0e799c1bbf38":{"1":0},"1f9ad3cb-74f8-48ac-ac53-f41e71a09610":{"1":132},"2156be29-7e90-4ebc-8b1b-c76633ff09e6":{"6":21},"62001c29-9901-4616-ab03-002fbd7a2910":{"3":17},"34b35afb-83b1-4c30-b665-066da2421df1":{"5":1},"90a5bb5f-66f7-4429-a470-7fc6fb072ab2":{"5":2},"80025488-c040-426b-a62c-790bac37641d":{"5":3},"033cb22a-a2de-4bd8-9fa9-03727c0fa8db":{"5":3},"f98f7073-ec88-410a-b9d4-789d6c07c2ab":{"6":1},"54cfdf95-65fc-4d93-9256-755ef5180495":{"6":1},"9ac534a3-33cf-4333-a977-a788797ae2fb":{"6":2},"c2d545b0-6be9-44cf-812b-aeaf2fcdf357":{"6":2},"fab68913-4e65-490a-a37c-4a53b7ffe22d":{"6":3},"e50006ba-0c84-4300-a7b4-164e4bae59f2":{"6":3},"f97f2741-8f4f-47ab-a43a-fee9e73391e4":{"9":2},"f9ae1aaf-ffca-49c5-9ec8-5e439352de18":{"9":2},"73736e83-46fc-47d1-bddf-37437db5e146":{"9":3},"069b53b7-0944-41b8-b0f6-105752e6ea0e":{"9":3},"316c6f6d-271d-49d9-94d8-c891c4f11010":{"11":1},"f459d233-fc95-444f-9761-f1265e537fc3":{"11":1},"29c67ca7-6402-4f63-af68-a135f916e887":{"11":2},"ad3b0db0-f634-4464-a606-a69b5789b8c6":{"11":2},"d3eaccc8-4992-43e7-94be-5c3a75ea56ea":{"11":3},"9a4744fd-b0e2-4d07-844c-21e3dacfbb4b":{"11":3},"04cd6fd0-859b-43b7-a2da-258a3d6949de":{"12":1},"4579a5e2-321f-408b-b3f5-6dc5d78a74a8":{"12":2},"b8f8d79b-4624-440a-b988-f06048c649db":{"12":2},"52c9991f-8257-41a7-93c0-f056fa409ae9":{"12":3},"e917d5ce-c6f0-4d57-9033-0a102bac2531":{"12":3},"10f1cfae-ec43-4219-b7d0-dc849823ea96":{"5":1},"aff922c3-bd3a-4769-ad5c-7d09c80f23b4":{"5":2},"e9453bdb-ab8d-4769-94b1-103bc5ea21ba":{"12":1},"d8beaa5c-ffdb-459f-8361-71f8c363fb8d":{"9":1},"9fd02d13-1d3d-47d4-b5f7-4223a9f7a085":{"9":1},"d26bfcd4-ec29-45ed-a078-7d7b7714afd0":{"12":4},"c27529db-50b5-4c21-9c01-59b2172442c5":{"12":4},"b925ba69-9fcb-4bf9-b474-587c6e1524d7":{"7":2},"9c9a031f-48c5-442d-947f-a39e444e99b1":{"7":2},"5b88990e-4ead-4fd3-a998-1a8cbe7ec9d1":{"11":4},"5ecd980d-de7f-4dff-ab06-1c9ce6699718":{"11":4},"499c6783-9d3d-4166-adec-08311e9f5ecd":{"3":2},"7af899f8-a6ae-4c6b-a324-2526be9b22b2":{"3":2},"c38e15dd-6c62-4749-9682-d9e2d749c71e":{"10":1},"84d92e31-27d7-4641-aaa4-f7a0b6f3227e":{"10":1},"2de2b91e-fd7d-4d48-bb36-2a3e0d7d3ccc":{"10":2},"152a9978-4a40-4326-977c-debdd526b2d8":{"10":2},"43a12361-e053-479e-9d7a-a6d99edde259":{"3":3},"ac0c8786-0645-4a45-aabc-6ef7ec8a3704":{"3":3},"09023850-7284-496b-a4fe-0703fb273992":{"9":4},"364e4b6e-a0ed-43d9-a57a-7e7246f32b8d":{"9":4},"495efd39-c4e3-4470-b989-d7a6604a3680":{"6":4},"1a052ec8-dd4b-48e6-b843-1f47f06f965b":{"6":4},"20bbd8e4-fe2f-4ff9-ac37-1b0360e691ce":{"5":4},"ac3a5669-fc4a-4b68-9184-6d76c86ceed6":{"5":4},"784e8b63-69eb-41f9-be2c-b6c998d858c4":{"8":2},"30829a89-9e8a-4d43-bb31-b43ecaa3452f":{"8":2},"fb563793-4412-439b-b97c-fd9d8c0bc00b":{"1":2},"430a586b-9d32-41b6-902d-dc242c99140b":{"1":2},"dccdfc89-9e9d-4482-9bf1-31f36af29b79":{"2":2},"b312745f-c8d1-4688-be6f-3e635398ae3c":{"2":2},"197f6cfc-caf9-4a8c-b800-848af2e19dd3":{"4":2},"fa5a081f-ac82-4391-8b74-926309db1b6c":{"4":2},"c82c0e5c-e01a-4ed6-9b54-43cc65545113":{"10":3},"db6de2c3-3ab3-49b7-b16a-92cc92c1d67a":{"10":3},"f5da101c-4b2e-4148-b458-3cd8ccd0683a":{"1":600},"86319194-a1eb-4078-b625-163966ae35c5":{"1":600},"ded221f9-5aea-4b9e-83b0-552ab91e228d":{"1":600},"82660c19-736f-431a-bdb1-cb53b4475c2d":{"1":601},"fe1d6d3c-55d0-497d-b6cd-d7b0f8e64f72":{"1":601},"0ff38183-244a-4e67-afa5-59f86c817a86":{"1":601},"971034fe-6264-4ffe-9be0-7b15e2066032":{"1":602},"626309b8-9f7b-4050-977c-1fd00588c671":{"1":602},"24e80a10-2335-4095-a4f7-bc35ffa18a7f":{"1":602},"b65e706b-70c4-4122-a0c4-543f58d5c1ea":{"1":603},"0e72601d-143d-47c1-b532-da98f1ed1088":{"1":603},"d531ee86-c192-4072-8bfd-a8616491afe9":{"1":603},"bdf52fa7-dbaf-4aac-b9f7-07691c1caaa1":{"1":604},"611463a1-b678-4bd2-80df-97b4b4d67d08":{"1":604},"913a5946-94b3-4424-9030-32b9d14de174":{"1":605},"34e9d64e-1411-46a6-924d-563ef6e02c91":{"1":605},"72e88a93-9e79-4d38-b29d-adfbe468f10f":{"1":605},"6cd33b2c-e78c-444c-a27f-62338d27361b":{"1":606},"5d21d5a4-19a0-474b-aff7-8d5d43707456":{"1":606},"8405065e-4bae-44fb-b6bf-00da98f52562":{"1":607},"203fe185-85d6-4085-ae46-14962c66ae18":{"1":607},"2b3008c3-264e-4892-b5fe-1417977d49cf":{"1":608},"47ac400f-b54f-45e7-9ed9-b93ef2998b31":{"1":608},"682074c3-2d2f-4b7d-8ac7-02059c77252d":{"1":609},"90823845-3844-421f-87d9-65f56cc26b71":{"1":609},"b8f6fd72-2491-48b8-af7c-c5096bf999cf":{"1":610},"3a1443f7-ac99-4131-b8d0-9bed65ebcb1d":{"1":611},"640ecb7c-91bd-445f-bb62-ad2818fa1579":{"1":612},"fac1649f-51d3-43cf-b91c-cf082349499c":{"1":613},"24867876-3a28-4849-b824-53425a5d78ef":{"1":613},"668ac656-4ef5-4b27-9489-394eedd01da2":{"1":614},"bf8ab76a-55c0-4654-a8e5-95934825d01f":{"1":615},"f07565ab-f421-4a3b-a12f-3b5e3274ee9b":{"1":616},"2bde1eb0-2f7e-4c03-8355-0daac44b4547":{"1":616},"a4f4a644-e0dc-4eb8-8e70-3b97cd08537b":{"1":617},"2efd1c81-483a-47e7-b961-a3b7f2c5a9ea":{"1":617},"f55be9db-6777-41a9-85fb-b02216ee9a8a":{"1":618},"408c4b61-d366-4b62-a42f-6822f4e910b8":{"1":619,"2":600},"c47a6084-8fa3-4022-bce9-d5acabaa3f33":{"1":619,"2":600},"d3fb6e56-63f7-4f73-a7b8-4d4b99461352":{"1":619,"2":600},"5fd29fbf-fcd5-48b6-9b9e-068a79ae63a2":{"1":243,"2":3,"4":243,"8":243},"6c6ad1bd-7818-43b6-8eb4-aec1fa5dc038":{"1":620,"2":601,"4":600,"8":600},"2ee4410d-790b-4bd1-b396-df264d4ca696":{"1":620,"2":601,"4":600,"8":600},"83708aed-6bce-4393-a48e-f6072ce2a557":{"1":621,"2":602,"4":601,"8":601},"4f7f5ff8-b50c-4386-b0fb-41ef8596a58a":{"2":603},"2445b5a3-a12d-4448-9a09-849352c429e1":{"2":603},"26751a24-31ff-4ed1-a832-86e416b72890":{"2":604},"ec55d27d-486d-4a0b-9081-ff5bfdd7d860":{"2":605},"c7e14b5e-f26f-431a-8b01-ca20177184d2":{"2":605},"f386da2d-b043-4575-87d1-2cd370d7e12b":{"2":606},"080d6422-7bdf-4f4d-a9e5-c9e036d74b1d":{"2":607},"df4c2a83-8366-429c-bf4b-bb93432208ff":{"2":608},"7ab542bd-98fe-460e-915f-f1d2d46b8bf3":{"2":609},"6b395e4a-71a4-4b86-a3aa-b417b6cc96b9":{"2":610},"b95b7833-0dba-4286-805a-ad342a447065":{"3":0},"cb99a3d9-07c4-438a-a94b-2306bdfc89dd":{"3":600},"56652f57-849d-44f9-a208-202b1cb7902a":{"3":600},"f8274bc3-58d9-4a92-923a-0ac0910fa2e3":{"4":602},"5c99a941-2816-4175-87b7-d1727c9598ea":{"4":602},"72c58130-a6c9-435a-a7f8-1079d1eeb441":{"4":603},"894c90ba-4f86-42af-b7b6-e8a6187eac7e":{"4":603},"ae32e290-2189-4927-b0ad-5ad7ff5c5a01":{"4":604},"ea5873d2-342b-46d9-b3a4-473b850e144b":{"4":604},"05b3dbcb-faf4-4ed2-b379-6efcfb620167":{"4":605},"a6cd8bcd-7e42-4141-89ba-3684a6265120":{"4":605},"e5948bf1-30fa-49a7-8fe5-365406b65ea1":{"4":606},"0bdc8e1f-054f-494d-bac1-1703d8d5f15e":{"4":607},"1542c2f2-57a3-47bb-86b1-4e7c266a1061":{"4":607},"7bf21fa8-2b32-42e3-8c97-fd4ab051bf78":{"5":1},"b7222dde-f112-4c6e-98d9-c866b7afc084":{"5":2},"4b61ed0c-967e-426b-b56f-9a4455b2f886":{"5":3},"c0039a8a-bdd9-4517-9a93-a1288e7bc004":{"5":600},"190a9b94-bc93-4d1d-9f3c-d1c8acabe5aa":{"5":600},"e016d29f-4628-46f1-9ff3-d62bcb2dc79e":{"6":1},"d524cfda-62e4-4b07-8a71-11be30b86856":{"6":2},"0bb7ead4-440e-4e23-bb8c-fb71715cba75":{"6":3},"12c539b6-deef-4c09-a71a-f6aabfa45f37":{"6":600},"c265f59a-1cd4-40a7-9a77-92b7d300e5e0":{"6":600},"0f99f066-cc82-4a8c-bbd8-a2ad15d04d5e":{"7":0,"8":113},"31287973-219f-4dea-87c5-2bd2fe991733":{"7":600,"8":602},"004495d9-0ebb-44db-ab6b-2c1a45ce39e5":{"8":603},"1fbd013d-fb54-47ce-a12c-3d05a6f018bc":{"8":604},"49ba38fb-347c-4687-9493-ccb41a0bd268":{"8":605},"2008a665-d229-415c-897c-9fec0f1326cc":{"9":2},"0d1e0eb3-94ac-4d4e-af14-314e55e3bac7":{"9":3},"b06e5e08-42bb-4b28-995b-9759fbb29279":{"9":1},"ba4f0c04-49ea-4c49-9520-8340bdcfbb1f":{"11":1},"75cd573a-4e7a-4ee1-8542-1f916b3c80e9":{"11":2},"f2d35720-0a97-42c2-ab8e-3dc9b60a8192":{"11":3},"e724d966-d8d1-4f80-99e7-945310797768":{"12":1},"2538d66f-bd65-4c15-a6ed-9c96a1766f3e":{"12":2},"d6656f56-9dac-40fe-a34b-079e36e19e99":{"12":3}};
 // The districts of a product's label, for the filter and for the search.
 const districtSlugs=p=>Object.keys(boroughRanks[p.wixProductId]||{}).map(id=>boroughs[id-1]?.slug);
 const boroughURL=(de,slug)=> (de?'/de':'')+'/category/all-products?view=bezirke'+(slug?'&bezirk='+slug:'');
 // The creative identifies the entry. Only the visitor's choice selects a district and its lead shirt.
 const districtTees=[
  "shirt-neptunbrunnen-on-ice-classic",
  "shirt-sommerabend-am-kanal-premium",
  "shirt-mauerpark-seite-b-premium",
  "shirt-teufelsberg-classic",
  "shirt-juliusturm-classic",
  "shirt-bierpinsel-classic",
  "shirt-tempelhof-classic",
  "shirt-tempelhof-wind-club-classic",
  "shirt-mueggelsee-kayak-classic",
  "shirt-marzahn-classic",
  "shirt-lichtenberg-balcony-classic",
  "shirt-tegel-takeoff-classic"
];
 const districtSource=q=>{
  if(q.get('view')!=='bezirke'||q.get('utm_source')!=='meta'||q.get('utm_medium')!=='paid_social'||q.get('utm_campaign')!=='wob_bz26')return '';
  return /^(?:bz26_|codex_bz_)(?:0[1-9]|1[012])_de(?:_b(?:0[1-9]|1[012]))?$/.test(q.get('utm_content'))?q.get('utm_content'):'';
 };
 const choiceLink=(de,d,search)=>{
  const path=boroughURL(de,d?.slug);
  if(!de||!search.includes('wob_bz26'))return path;
  const source=districtSource(new URLSearchParams(search)).replace(/_b[0-9]{2}$/,'');
  if(!source)return path;
  const chosen=d?'&motiv='+districtTees[d.id-1]:'';
  return path+chosen+'&utm_source=meta&utm_medium=paid_social&utm_campaign=wob_bz26&utm_content='+source+(d?'_b'+String(d.id).padStart(2,'0'):'');
 };
 const boroughShirtLink=(p,search)=>{
  const q=new URLSearchParams(search),area=boroughs.find(d=>d.slug===q.get('bezirk'));
  if(!area||!p.id.startsWith('shirt-')||boroughRanks[p.wixProductId]?.[area.id]==null)return p.productUrl;
  const number=String(area.id).padStart(2,'0'),tag=districtSource(q);
  const fromPicker=tag.endsWith('_b'+number)&&q.get('motiv')===districtTees[area.id-1];
  const direct=q.get('motiv')===p.id&&(tag==='bz26_'+number+'_de'||tag==='codex_bz_'+number+'_de');
  if(!fromPicker&&!direct)return p.productUrl;
  let u;
  try{u=new URL(p.productUrl);}catch{return p.productUrl;}
  if(u.origin!=='https://www.walkofberlin.com'||!u.pathname.startsWith('/de/product-page/'))return p.productUrl;
  u.searchParams.set('utm_source','meta');
  u.searchParams.set('utm_medium','paid_social');
  u.searchParams.set('utm_campaign','wob_bz26');
  u.searchParams.set('utm_content',tag+'_p');
  return u.href;
 };
 P.districtListing=function(model,slug,search=globalThis.location?.search||''){
  const de=this.campaignGerman(),area=boroughs.find(d=>d.slug===slug),url=d=>esc(choiceLink(de,d,search));
  const links=boroughs.map(d=>`<a href="${url(d)}" ${d===area?'aria-current="page"':''}><small>${String(d.id).padStart(2,'0')}</small> ${esc(d.name)}</a>`).join('');
  const title=area?area.name:(de?'In welchem Bezirk wohnst du?':'Which Berlin district do you call home?');
  const intro=area?area.story[de?0:1]:(de?'Wähle deinen Bezirk oder schau dich in allen zwölf um.':'Choose your district or explore all twelve.');
  const rows=area?model.products.filter(p=>boroughRanks[p.wixProductId]?.[area.id]!=null).sort((a,b)=>boroughRanks[a.wixProductId][area.id]-boroughRanks[b.wixProductId][area.id]):[];
  // A poster card already carries its download ("Poster ... Download ..."), so the file does not get a second card on the same page.
  const printed=new Set(rows.filter(p=>!isDigital(p)).map(p=>p.wixProductId));
  const items=designCards(rows,rows).filter(p=>!(isDigital(p)&&printed.has(p.alternativeProductId)));
  if(de&&area&&search.includes('motiv=')){
   const wanted=new URLSearchParams(search).get('motiv');
   const i=items.findIndex(p=>p.group==='apparel'&&p.id.startsWith('shirt-')&&p.id===wanted);
   if(i>0)items.unshift(...items.splice(i,1));
  }
  const first=!!this.d2productsFirst?.(),room=this.d2offerRoom?.(true)||'',tools=area?this.d2tools(items,model,{use:['type','theme'],sort:false,first}):null;
  const cards=items.map(p=>tools.card(p.id,this.d2Loading?this.skeletonCard(p,false,'all'):this.card(p,false,'all',model)));
  const nav=`<nav aria-label="${de?'Berliner Bezirke':'Berlin districts'}">${links}</nav>`,change=area?`<details><summary>${de?'Bezirk wechseln':'Change district'}</summary>${nav}</details>`:nav,later=first&&items.length>0;   // on a phone the other districts follow after the second row; the link to all twelve stays on top
  const grid=area?`${tools.bar}<div class="grid category-grid d2-grid" data-d2-filtered data-bezirk="${area.slug}">${later?withNote(cards,items.map(p=>p.id),tools.shown,`<div class="wob-bz bw-raw">${change}</div>`):cards.join('')}</div>${tools.tail}`:'';
  return `<section class="wrap d2-listing${first?' d2-first':''}"${room?` data-d2-room="${room}"`:''}><style>
  .wob-bz{background:#f4f6ed;border:1px solid #d5e0cc;padding:clamp(16px,3vw,36px);border-radius:18px;margin:12px 0 24px;color:#103e27}
  .wob-bz h1{margin:8px 0;overflow-wrap:anywhere;line-height:1.04;font-size:clamp(31px,5vw,60px)}
  .wob-bz p{font-size:17px;margin:6px 0 18px;line-height:1.45}
  .wob-bz nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(223px,100%),1fr));gap:8px}
  .wob-bz a{display:inline-flex;align-items:center;gap:8px;color:inherit;text-decoration:underline;font-weight:650;min-height:44px}
  .wob-bz nav a{padding:10px 12px;border:1px solid #c9d8c1;background:white;border-radius:10px;text-decoration:none}
  .wob-bz nav a:hover,.wob-bz nav a:focus-visible,.wob-bz nav a[aria-current]{background:#103e27;color:white}
  .wob-bz small{font-size:12px;font-variant-numeric:tabular-nums;background:#ffed00;color:#103e27;padding:3px 6px;border-radius:4px}
  .wob-bz summary{cursor:pointer;min-height:42px;font-weight:700}
  </style><header class="wob-bz bw-raw" lang="${de?'de':'en'}">
  ${area?`<a href="${url()}">← ${de?'Alle zwölf Bezirke':'All twelve districts'}</a>`:'<small>WALK OF BERLIN</small>'}
  <h1 class="d2-list-title">${esc(title)}</h1><p>${esc(intro)}</p>
  ${later?'':change}
  ${area?'':`<a href="${de?'/de':''}/category/all-products">${de?'Zum ganzen Shop':'Explore the whole shop'} →</a>`}
  </header>${grid}</section>`;
 };
 // A search without an exact hit is tried with the nearest words of the catalogue (search-fuzzy.js); the answer is kept until the catalogue or the word list changes.
 // Was the last thing a tap or the keyboard? (Enter on a phone's own keyboard after tapping into a field counts as a tap.)
 P.d2watchInput=function(){
  this.shadowRoot.addEventListener('pointerdown',event=>{this.d2pointer=event.pointerType||'mouse';this.d2keyboard=false;},true);
  this.shadowRoot.addEventListener('keydown',event=>{if(event.key==='Tab'||this.d2pointer!=='touch')this.d2keyboard=true;},true);
 };
 P.d2keepTyping=function(){
  const field=this.shadowRoot?.activeElement;
  if(!field?.matches?.('[data-d2-inline] input'))return null;
  const {value,selectionStart,selectionEnd}=field,path=location.pathname+location.search;
  return ()=>{const next=this.shadowRoot.querySelector('.surface:not([hidden]) [data-d2-inline] input')||this.shadowRoot.querySelector('.skeleton [data-d2-inline] input');if(!next||next===field||path!==location.pathname+location.search)return;next.value=value;next.focus({preventScroll:true});try{next.setSelectionRange(selectionStart,selectionEnd);}catch{}};
 };
 // 2 Jan 2027: a district or a neighbourhood in the words also brings the products labelled with it (placeSearch in search-fuzzy.js).
 P.d2places=matches=>placeSearch({matches,districtsOf:districtSlugs,areasOf:p=>designAreas(p.id)});
 // One line under the search field: why these products, when none or not all of them carry the typed words.
 P.d2searchLine=function(search,corrected,found,de){
  const line=html=>`<p class="bw-raw d2-corrected">${html}</p>`,area=found?.place?`<strong>${esc(found.place.district)}</strong>`:'';
  if(found?.missing)return line(de?`Keine genauen Treffer. Hier siehst du Motive aus dem Bezirk ${area}.`:`No exact match. Here are designs from the ${area} district.`);
  if(corrected)return line(de?`Keine genauen Treffer für „${esc(search)}“. Das sind die Ergebnisse für <strong>${esc(corrected)}</strong>.`:`No exact match for “${esc(search)}”. Showing results for <strong>${esc(corrected)}</strong>.`);
  if(found?.more.length)return line(de?`Auch dabei: weitere Motive aus dem Bezirk ${area}.`:`Also shown: more designs from the ${area} district.`);
  return `<p class="bw-raw d2-query">${esc(search)}</p>`;
 };
 P.d2correction=function(model,search){
  const key=search+'|'+model.products.length+'|'+(translations&&Object.keys(translations).length?1:0);
  if(this.d2corrected?.key===key)return this.d2corrected.word;
  const families=new Map(),places=this.d2places((p,q)=>matchesSearch(p,q,{family:families.get(p.id),translations})),texts=[...places.names];
  for(const p of model.products){
   const family=familyFor(recommendations,p.id);families.set(p.id,family);
   for(const text of [p.name,p.place,p.typeLine,p.group,...(family?.themes||[])])if(text){texts.push(text);const de=translations?.['design2:'+text]||translations?.[text];if(de)texts.push(de);}
  }
  let word='';try{word=searchCorrection(search,model.products,{texts,matches:places.matches});}catch{}
  this.d2corrected={key,word};
  return word;
 };
 // 1 Jan 2027: nothing found, but the words look like a street or an address: my 1928 print is made for exactly such a place. The typed address travels in
 // sessionStorage like from the blog and the Personalised shop (bwYsStreet, read once by street-configurator.js), never in a URL. No promise for every
 // address: the survey misses a few places, and the print goes to addresses in Germany only.
 P.d2addressOffer=function(search,de){
  if(!isAddressSearch(search))return '';
  const t=de?{title:'Suchst du eine Adresse in Berlin?',text:'Ich drucke deine Straße aus der Luft, oben 1928 und unten heute. Das geht für fast ganz Berlin.',go:'Diese Adresse 1928 ansehen',note:'Du siehst die Vorschau, bevor du bestellst. Ich verschicke den Druck nur innerhalb Deutschlands.',alt:'Druck vom Chamissoplatz aus der Luft, oben 1928, unten heute'}
   :{title:'Looking for an address in Berlin?',text:'I print your street from the air, 1928 on top and today below, for almost all of Berlin.',go:'See this address in 1928',note:'You see the preview before you order. I ship this print within Germany only.',alt:'Print of Chamissoplatz from above, 1928 on top and today below'};
  const picture=size=>esc(asset('assets/lcp-20261101/ys-sample-'+(de?'de-':'')+size+'.webp'));
  return `<section class="d2-address" aria-labelledby="d2-address-title"><figure><img src="${picture(480)}" width="480" height="640" alt="${esc(t.alt)}" decoding="async"><figcaption>${de?'Beispiel':'Example'}</figcaption></figure><div><h2 id="d2-address-title">${esc(t.title)}</h2><p>${esc(t.text)}</p></div><a class="d2-address-go" href="${esc(this.d2href('https://www.walkofberlin.com/product-page/your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm'))}" data-d2-address="${esc(search.slice(0,80))}">${esc(t.go)}</a><p class="d2-address-note">${esc(t.note)}</p></section>`;
 };
 P.d2listing=function(model){const areaQuery=new URLSearchParams(location.search);if(areaQuery.get('view')==='bezirke')return this.districtListing(model,areaQuery.get('bezirk'));const q=new URLSearchParams(location.search),search=q.get('q')?.trim()||'',format=q.get('format')||'all',selected=model.getCategoryView(this.category,this.filter);let products=selected?.products||model.products;
 // 27 Nov 2026 (Yusuf: "sadece digital ürünlerin olduğu bir sayfa yapalım"): /category/digital-downloads is its own page with every digital
 // file (printables, sets, the printable calendar, 1928/1979/Homes files), no format chips; gift vouchers are not files.
 const digitalPage=!search&&!q.get('format')&&!q.get('view')&&/\/category\/digital-downloads\/?$/.test(location.pathname),de2=this.campaignGerman();
 if(this.category==='print'&&format==='digital')products=(model.getCategoryView('print',this.filter)?.products||[]).map(p=>isDigital(p)?p:model.getTwin(p)).filter(p=>p&&isDigital(p));
 if(this.category==='print'&&format==='printed')products=products.filter(p=>!isDigital(p));
 if(digitalPage)products=model.products.filter(p=>isDigital(p)&&!['f06ca073-474d-887d-9e7a-9d110c5ebb31','63dbf359-73aa-4053-049d-f07048f1bc3d'].includes(p.wixProductId));
 // The home menu promises prints. The unfiltered personalised tab also has newspapers and signs.
 const personalPrints=!search&&this.category==='personalised'&&q.get('view')==='prints';
 if(personalPrints)products=products.filter(this.isPersonalPrint);
 if(q.get('view')==='explore')products=model.products.filter(p=>p.categoryIds?.some(c=>['audio','guides'].includes(c)));
 if(q.get('view')==='virtual')products=products.filter(p=>/virtual|night-in/.test(p.id));
 const help=search&&searchHelp(search,de2),corrected=search&&!help&&!this.d2Loading?this.d2correction(model,search):'';
 if(help)products=[];
 // Products named after the place stand first, then the words' other hits, then the rest of the district. A sorting the visitor picks goes over all of them.
 let found=null,lead=null,named=null;
 if(search&&!help){
  found=this.d2places((p,q)=>matchesSearch(p,q,{family:familyFor(recommendations,p.id),translations})).find(model.products,corrected||search);
  const shownAs=p=>{if(p.apparelKind==='hoodie')return p.id;if(qualityOf(p))return designRepresentative(p,model.products).id;const family=familyFor(recommendations,p.id),representative=family?.members.map(id=>model.products.find(p=>p.id===id)).find(p=>p&&!isDigital(p));return representative?.id||p.id;};
  lead=new Set(found.exact.map(shownAs));named=new Set(found.named.map(shownAs));
  const ids=new Set([...lead,...found.more.map(shownAs)]);products=model.products.filter(p=>ids.has(p.id));
 }
 products=this.category==='clothing'&&!search?clothingCards(products,model.products):designCards(products,model.products);
 const separate=!search&&this.category==='all'&&q.get('view')==='all';
 const cardFormat=separate?'separate':digitalPage?'digital':this.category==='print'&&!search&&['digital','printed'].includes(format)?format:'all';
 products=this.d2sortCards(products,model,cardFormat);
 if(found?.place&&this.d2sortValue()==='popular'){const step=p=>(named.has(p.id)?0:lead.has(p.id)?2:4)+(/^baby-/.test(p.id)?1:0);products=[0,1,2,3,4,5].flatMap(n=>products.filter(p=>step(p)===n));}   // baby T-shirts after the others, or two of them fill the first screen of "Pankow T-Shirt"
 // 22 Dec 2026: on the Personalised tab the framed and canvas formats of the 1928 and 1979 prints follow the products themselves (the formats are also a choice on those pages).
 if(this.category==='personalised'&&!search&&!['newest','price'].includes(q.get('sort'))){const mounted=p=>/^ys(1979)?-(framed|canvas)$/.test(p.id);products=[...products.filter(p=>!mounted(p)),...products.filter(mounted)];}
 // Which filters this list offers. The garment tabs carry the number of cards their page would show with the current choice.
 const view=q.get('view');
 const use=search?['type','theme','color','district']:view==='all'||view==='explore'?['type','theme']:view?[]:digitalPage?['theme','district']:FILTERS_FOR[this.category]||[];
 const printList=this.category==='print'&&!search&&!digitalPage&&!q.get('view')?selected?.products||[]:null;
 const formats=printList?.length?{value:cardFormat,cards:{all:this.d2filterCards(printList,model),printed:this.d2filterCards(printList.filter(p=>!isDigital(p)),model,'printed'),digital:this.d2filterCards(printList.map(p=>isDigital(p)?p:model.getTwin(p)).filter(p=>p&&isDigital(p)),model,'digital')}}:null;
 const tabs=this.category==='clothing'&&!search?Object.fromEntries(['all','t-shirts','hoodies','baby-tee'].map(id=>[id,this.d2filterCards(clothingCards(model.getCategoryView('clothing',id)?.products||[],model.products),model)])):null;
 const files=digitalPage&&!this.d2Loading?this.d2fileCards():[];
 const first=products.length+files.length>0&&!!this.d2productsFirst?.(),room=this.d2offerRoom?.()||'';   // a search without a hit keeps its own page
 const tools=this.d2tools(products,model,{use,format:cardFormat,formats,tabs,first,extra:files.map(f=>({id:f.id,ids:[f.id],values:{theme:['geschichte']}}))});
 // This shelf is made up of external digital products. Physical delivery and cart terms do not apply.
 const bookShelf=!search&&this.category==='guides'&&!view&&!digitalPage;
 const guideInfo=bookShelf?`<p class="d2-language-intro bw-raw">${esc(de2?'Mein Buch, die Guides und die virtuellen Touren sind auf Englisch. Alle Angebote hier sind digital.':'My book, guides and virtual tours are in English. Everything here is digital.')}</p>`:'';
 const title=bookShelf?'Books & Guides':personalPrints?(de2?'Personalisierte Drucke':'Personalised prints')
  :q.get('view')==='explore'?'Explore Berlin':search?'Search results':this.category==='print'?this.navigation.STORE_POSTER_COLLECTIONS.find(collection=>collection.id===this.filter)?.label||'All posters':selected?.title||'Available products';
 const introPage=!search&&!q.has('tab')&&!q.has('collection')&&!q.get('format')&&!q.get('view')&&!digitalPage?this.navigation.STORE_INTROS?.[this.context?.categorySlug||this.skeletonRoute?.().categorySlug]:null,intro=introPage?`<div class="d2-intro bw-raw" lang="${introPage.lang||'en'}">${this.introHtml(introPage.text,introPage.lang||'en')}</div>`:'';
 const hasOffer=!search&&blackWeekActive()&&products.some(p=>blackWeekEligibleRow(this.d2cardNative(p)));
 const offer=hasOffer?offerLineHtml({de:this.campaignGerman(),esc}):'';
 if(offer&&this.isConnected)armBlackWeekEnd(this);
 const trust=guideInfo?'':this.bwShopTrustBar(de2);
 const kiez=!search&&['apparel','clothing'].includes(this.category)?`<p class="bw-raw"><a class="outline" href="${esc(boroughURL(de2))}">${de2?'Finde deinen Kiez':'Find your Kiez'} →</a></p>`:'';
 const digitalText=digitalPage?`<p class="d2-language-intro bw-raw">${esc(de2?'Berliner Poster, Sets, der Kalender 2027 und deine eigene Straße um 1928 oder 1979 als Datei. Herunterladen und zu Hause oder im Copyshop drucken.':'Berlin posters, sets, the 2027 calendar and your own street in 1928 or 1979 as a file. Download it and print at home or at a print shop.')}</p>`:'';
 const cards=[...files.map(f=>tools.card(f.id,f.html)),...products.map(p=>tools.card(p.id,this.d2Loading?this.skeletonCard(p,false,cardFormat):this.card(p,false,cardFormat,model)))];
 return `<section class="wrap d2-listing${first?' d2-first':''}"${room?` data-d2-room="${room}"`:''}><h1 class="d2-list-title bw-raw">${esc(digitalPage?(de2?'Digitale Dateien':'Digital files'):this.d2text(this.category==='clothing'&&!search?'Berlin Clothing':title))}</h1>${first?guideInfo:intro+(guideInfo||trust)+kiez+digitalText}${offer}${this.category==='clothing'&&!search?this.d2clothingFilters(tabs):''}${!bookShelf&&this.campaignGerman()&&!search&&(['audio','guides'].includes(this.category)||['virtual','explore'].includes(q.get('view')))?`<p class="d2-language-intro bw-raw">${esc(this.d2text('My audio walks, guides and virtual tours are available in English.'))}</p>`:''}${search?`<div class="d2-page-search" data-d2-inline>${this.d2search('d2-query-page')}</div>`+this.d2searchLine(search,corrected,this.d2Loading?null:found,de2):''}${this.category==='print'&&!search&&!digitalPage?this.d2collections():''}${tools.bar}${products.length>=350?'<style>'+largeListingCss+'</style>':''}<div class="grid category-grid d2-grid" data-d2-filtered>${first?withNote(cards,[...files,...products].map(item=>item.id),tools.shown,digitalText+trust+kiez):cards.join('')}</div>${tools.tail}${help?`<div class="d2-empty bw-raw" data-search-help><h2>${esc(help.title)}</h2><a class="outline" href="${esc(help.href)}">${esc(help.label)}</a></div>`:!products.length&&!(search&&this.d2Loading)?`<div class="d2-empty bw-raw">${this.d2addressOffer(search,de2)||`<h2>${esc(this.d2text('No results found.'))}</h2>`}<p>${esc(this.d2text('Try one of these categories.'))}</p><nav>${this.d2groups().map(g=>`<a class="outline" href="${esc(g.href)}">${esc(g.label)}</a>`).join('')}</nav></div>`:''}${first?intro:''}</section>`;};
 P.shop=function(){this.d2list=null;if(this.routeError)return old.shop.call(this);const model=this.model||this.skeletonModel;if(this.landing)return this.landingView();const q=new URLSearchParams(location.search);return this.category==='all'&&!q.get('q')&&!q.get('view')?this.d2home(model):this.d2listing(model);};
 P.skeletonShop=function(route,model){const routeState=this.navigation.resolveStoreRoute({categorySlug:route.categorySlug||'all-products',search:location.search});const saved={category:this.category,filter:this.filter,landing:this.landing,d2Loading:this.d2Loading};this.category=routeState.category||'all';this.filter=routeState.filter||'all';this.landing=this.navigation.storeLanding?this.navigation.storeLanding(this.navigation,route.categorySlug,location.search):this.navigation.STORE_LANDINGS?.[route.categorySlug]||null;this.d2Loading=!this.catalogue&&!this.snapshotUsable()&&!this.saleListing;try{if(this.landing?.shop)return this.skeletonBar(model,this.category)+this.d2shopPage(model,true);if(this.landing?.reels)return this.skeletonBar(model,this.category)+this.d2reels(model,true);const body=this.xgGuide()?this.d2giftGuide(this.landing,model,true):this.landing?this.d2sortLandingHtml(old.skeletonShop.call(this,route,model).replace(/^.*?<\/aside>/s,''),model):this.shop();return this.skeletonBar(model,this.category)+(this.landing&&!this.xgGuide()?this.d2landingFirstHtml(insertLandingTrust(body,this.bwShopTrustBar(this.landing?.lang==='de'||this.campaignGerman()))):body);}finally{Object.assign(this,saved);}};
 P.skeletonProduct=function(route,model){const tree=this.treeBody(true);if(tree)return this.shopbar()+tree;const html=old.skeletonProduct.call(this,route,model),special=route.productId==='8aaf5412-7f21-42c7-acfb-85dd8417d68c'||route.productId==='923c7a4c-93fe-460a-8e53-1ef546906021'||route.productId==='d35601ed-3b43-4269-afb9-32e7c3b1e128';const t=document.createElement('template');t.innerHTML=html;{const own=model?.products?.find(p=>p.wixProductId===route.productId);this.d2shipTitle(t.content,own);this.d2shopCrumb(t.content,own);}return special?t.innerHTML:t.innerHTML.replace('<div class="wrap">','<div class="wrap d2-standard">');};
 P.d2rowTarget=function(cards,kind,product){
 if(kind==='similar'&&isPersonalGiftPage(product))return {
  href:this.d2href(this.navigation.STORE_PERSONAL_SHOP),
  label:this.campaignGerman()?'Alle personalisierten Geschenke':'All personalised gifts'
 };
 if(kind==='explore')return {href:this.storeHref('all')+'&view=explore',label:'Explore all audio walks & guides'};
 const ps=Array.isArray(cards)?cards:[cards],all=test=>ps.length>0&&ps.every(test);
 if(all(p=>p.categoryIds?.includes('audio')))return {href:this.storeHref('audio'),label:'All audio walks'};
 if(all(p=>p.categoryIds?.includes('guides')))return {href:this.storeHref('guides'),label:'All guides'};
 const poster=p=>p.categoryIds?.includes('print')||p.categoryIds?.includes('digital');
 if(all(poster)){
  // 8 Dec 2026: a row from one poster series links to that series' shelf.
  const series=this.navigation?.STORE_POSTER_SERIES?.find(s=>all(p=>p.series===s.id));
  if(series)return {href:this.storeHref('print',series.id)+(all(isDigital)?'&format=digital':''),label:this.campaignGerman()?`Alle Motive der Serie ${series.label}`:`All ${series.label} posters`};
  if(all(isDigital))return {href:this.storeHref('print')+'&format=digital',label:'Print at home'};
  const collection=['everyday','landmarks','stories','districts','sets'].find(id=>all(p=>this.model.getCategoryView('print',id)?.products.some(x=>x.id===p.id)));
  return {href:this.storeHref('print',collection||'all'),label:collection?({everyday:'All Everyday posters',landmarks:'All Landmarks posters',stories:'All Berlin Stories posters',districts:'All Districts posters',sets:'All poster sets'}[collection]):'All posters'};
 }
 // 8 Dec 2026 (Yusuf: "diğer tüm serilerin sayfalarına da bakmalıyız"): a row of one clothing kind or of mugs links to that shelf.
 const wear=[['hoodie','All hoodies','https://walkofberlin.com/category/berlin-hoodies'],['tote','All tote bags','https://walkofberlin.com/category/berlin-tote-bags'],['baby-tee','All baby T-shirts','https://walkofberlin.com/category/berlin-baby-t-shirts']].find(([k])=>all(p=>p.group==='apparel'&&p.apparelKind===k));
 if(wear)return {href:this.d2href(wear[2]),label:wear[1]};
 if(all(p=>p.group==='apparel'&&(!p.apparelKind||p.apparelKind==='standalone-tee')))return {href:this.d2href('https://walkofberlin.com/category/berlin-t-shirts'),label:'All T-shirts'};
 if(all(p=>p.group==='berlin-mugs'))return {href:this.d2href(MUG_HREF),label:'All mugs'};
 if(all(p=>p.id==='ys'||p.group==='ys1928-mounted'||/calendar|gift|newspaper/.test(p.id+' '+p.kind)||p.categoryIds?.some(c=>['calendar','personalised','newspapers'].includes(c))))return {href:this.d2href(this.campaignGerman()?GIFTS_HREF_DE:GIFTS_HREF_EN),label:'All gifts'};
 return {href:this.storeHref('all'),label:'All products'};
 };
 const PERSONAL_POSTERS=new Set(['ys','ys1979','yshouse','berlin-tree-poster']);   // 4 Dec 2026: the tree print is bought on its own page too
 PERSONAL_POSTERS.add('yszuhause');   // 22 Dec 2026: Our Home in Berlin, bought on its own page
 PERSONAL_POSTERS.add('my-line');   // Route editor, no options on the link card.
 const westPrints=new Set(['kottbusser-tor','mehringplatz','gleisdreieck','gleisdreieck-linocut','lietzensee-the-cut','wittenbergplatz-grenander-hall','moabit-water-ring','wedding-fields','tegel-runway']);
 P.d2westPrint=function(product){
  if(!/^(pr|dl)-/.test(product.id)||!westPrints.has(product.id.slice(3)))return '';
  const row=this.model?.products?.find(p=>p.id==='ys1979');
  if(!row)return '';
  const native=(this.catalogue?.products||this.earlyRecRows||[]).find(p=>p.productId===row.wixProductId);
  if(!native||native.visible===false||native.inStock!==true)return '';
  const de=this.campaignGerman(),url='https://www.walkofberlin.com'+(de?'/de':'')+'/product-page/your-west-berlin-street-in-1979-personalised-aerial-print?utm_source=store&utm_content=west1979';
  const example=url+'#ys=52.48799%2C13.39110&t=CHAMISSOPLATZ&a=Kreuzberg%2C+Berlin';
  return `<aside class="bw-west-print bw-raw"><img loading="lazy" decoding="async" width="100" height="133" src="${esc(this.productMedia('ys1979-sample.jpg'))}" alt="${de?'Spandauer Damm im Mai 1979 und heute':'Spandauer Damm in May 1979 and today'}">
    <div><h2>${de?'Deine Straße in West-Berlin':'Your street in West Berlin'}</h2>
    <p>${de?'Vergleiche das Luftbild vom Mai 1979 mit derselben Stelle heute.':'Compare the May 1979 aerial photograph with the same spot today.'}</p>
    <div class="bw-west-links"><a href="${esc(url)}">${de?'Meine Adresse prüfen':'Check my address'}</a><a href="${esc(example)}">${de?'Beispiel am Chamissoplatz':'See Chamissoplatz'}</a></div></div></aside>`;
 };
 P.d2recommendations=function(product){
 const gifts=(familyFor(recommendations,product.id)?.similarOnly?(this.earlyRecRows?this.earlyGiftOffers():this.giftOffersAll()):[]).map(o=>({...o.info,wixProductId:o.id,productUrl:o.row.productPageUrl,priceCents:Math.round(o.price*100),currency:o.row.currency,source:'wix',inStock:true,status:'available',action:'view',fulfilment:{cartEligible:true}}));
 // The loading box reads the catalogue copy, whose rows carry option rows (variants) that the live read leaves out for the two personalised posters and the mugs (they open their own pages / have one colour). Without that, the box drew the 1928 poster where the finished page draws the framed print, and a mug where the page draws a poster (1 Dec 2026): the box judges those rows the way the live read delivers them.
 const earlyRow=p=>{const row=this.earlyRecRows?.find(r=>r.productId===p.wixProductId);return row&&(p.group==='berlin-mugs'||PERSONAL_POSTERS.has(p.id))?{...row,variants:undefined}:row;};
 // 1 Dec 2026: the three personalised posters (1928, 1979, house) are bought on their own pages, so their rows never pass the "can be added from a card" test
 // (options required, no variants in the live read). A card only links to that page: on sale, in stock and priced is enough for them.
 // 8 Dec 2026: the mugs pass the same way (one colour, no variants in the live read); their card only links to the mug's page.
 const personalCard=(p,row)=>(PERSONAL_POSTERS.has(p.id)||p.group==='berlin-mugs')&&!!row&&row.visible!==false&&row.inStock===true&&Number.isFinite(row.discountedPrice??row.price)&&(row.discountedPrice??row.price)>0;
 const cardRow=p=>this.catalogue?.products.find(row=>row.productId===p.wixProductId)||earlyRow(p);
 // 16 Dec 2026 (Yusuf: "başka noel izi varsa siteden kaldıralım store işlerinden"): the Christmas Markets audio walk leaves the product page rows (it sat in Explore Berlin on almost every page); it stays on sale in the audio walks listing and on the Christmas-market blog posts.
 // My Line opens its own editor. Include it only for personal recommendations:
 // the clothing wall rotation depends on the order of the rest of the pool.
 const allowRoute=isPersonalGiftPage(product);
 const pool=[...this.model.products,...gifts.filter(g=>!this.model.products.some(p=>p.id===g.id))]
  .filter(p=>p.id!=='au-christmas-mitte'&&(p.id!=='my-line'||allowRoute))
  .filter(p=>p.source!=='wix'||nativeRecommendationEligible(cardRow(p),{trustedBridge:true})||personalCard(p,cardRow(p)));
 const products=designCards(pool,this.model.products);
 const rows=recommendationRows(withHomePrint(recommendations,products),product,products,designCards(this.related(product),this.model.products),{
  similarLimit:4,hangLimit:4,exploreLimit:4,
  wall:(this.definitions?.categories?.find(c=>c.id==='print')?.shelf?.featuredProductIds||[]).map(id=>products.find(p=>p.id===id)).filter(Boolean)
 }),usedLinks=new Set();
 // 9 Dec 2026 (Yusuf: too much text everywhere): on a phone the plain 1928 page keeps ONE row of other products, "Looking for a different personalised gift?" (the Similar row); Made to hang together and Explore Berlin leave it.
 const oneRow=['ys','ys1979','yshouse'].includes(product.id)&&!!this.bwFlowActive?.();
 const companionCard=oneRow?null:this.fourPair(product);
 return (companionCard?.html||'')+[['similar','Similar designs'],['hang-together','Made to hang together'],['explore','Explore Berlin']].filter(([kind])=>!oneRow||kind==='similar').map(([kind,title])=>{
  const ps=rows[kind].filter(p=>!companionCard||p.id!==companionCard.id);if(ps.length<2)return ''; // Omit a lone eligible card; never stretch it or leave a two-column orphan.
  if(kind==='similar'&&isGiftVoucher(product))title=this.campaignGerman()?'Weitere Geschenkideen':'More gift ideas';
  let target=this.d2rowTarget(ps,kind,product);
  if(usedLinks.has(target.href))target=ps.every(p=>p.categoryIds?.includes('print')||p.categoryIds?.includes('digital'))?{href:this.storeHref('print'),label:'All posters'}:null;
  if(target&&usedLinks.has(target.href))target=null;
  if(target)usedLinks.add(target.href);
  // 2 Dec 2026 (Yusuf: "koyalım"): the 1928 and 1979 pages show ONE "notify me" card for the 1000-piece puzzle in the last of the four places of this row, in both A/B arms alike (puzzle-notify.js).
  const cards=kind==='similar'?puzzleRow(ps,{productId:product.id,german:this.campaignGerman(),assetUrl:name=>this.productMedia(name)}):ps;
  if(cards!==ps){puzzleLoadSwitch(this);armPuzzle(this);}
  // Recommendation trees are assembled off-document. Eager loading prevents a
  // native lazy-image observer from remaining attached to a discarded staging tree.
  return `<section class="d2-recommendations bw-raw" data-d2-recommendations="${kind}"><h2>${esc(kind==='similar'&&isPersonalGiftPage(product)?(this.campaignGerman()?'Suchst du ein anderes persönliches Geschenk?':'Looking for a different personalised gift?'):kind==='hang-together'&&isWear(product)?(this.campaignGerman()?'Für deine Wand':'For your wall'):this.d2text(title))}</h2>${kind==='explore'?this.d2languageNote():''}<div class="grid category-grid d2-grid">${cards.map(p=>p.puzzleCard?p.html:this.card(p.id==='yshouse'?{...p,image:this.campaignGerman()?'ys-house-sample-de.jpg':'ys-house-sample-en.jpg'}:p.id==='berlin-tree-poster'?this.d2treeCard(p):p).replace('<article ',`<article data-d2-rec="${kind}" `).replaceAll('loading="lazy"','loading="eager"')).join('')}</div>${target?`<a class="d2-view-all" href="${esc(target.href)}">${esc(this.d2text(target.label))} →</a>`:''}</section>`;
 }).join('');
 };
 // Clothing page boost (Yusuf approved 21 Nov 2026; helpers and words in clothing-boost.js and black-week.js). d2boost adds, to a clothing product page only:
 // the Black Week sentence next to the price, a size guide above "Add to cart" and a row of up to three other Black Week items below the buy box text.
 // Eligibility is the Black Week collection id on the catalogue row (live Velo row, or our own hourly copy while the page is still loading).
 P.pageMedia=function(media,garmentFirst){const shown=pageMedia(media,media?.color,garmentFirst);this.bwPersonFirst=shown?.person?.image||null;return shown;};
 P.d2boost=function(root,product){
  // A person photo on stage fills the stage (the stock rule leaves a product picture at the 260 px its srcset hint names, two thirds of a phone): same file, no extra bytes.
  const person=this.bwPersonFirst;this.bwPersonFirst=null;
  const stage=person?root.querySelector('.gallery-stage > img:not(.extra)'):null;
  if(stage){stage.classList.add('bw-person');stage.setAttribute('sizes','(max-width:740px) 100vw, 50vw');}
  // 27 Nov 2026 (Yusuf: "kapsam dahilindeki hepsi"): printed posters in the Black Week collection get the same line next to the price.
  if(product.group!=='apparel'&&!product.unavailable&&!isDigital(product)&&blackWeekActive()&&blackWeekEligibleRow(this.d2cardNative(product))){const price=root.querySelector('.product-title .price'),line=offerLineHtml({de:this.campaignGerman(),esc});if(price&&line){price.insertAdjacentHTML('afterend',line);armBlackWeekEnd(this);}}
  if(product.group!=='apparel'||product.unavailable)return;
  const de=this.campaignGerman(),native=this.d2cardNative(product),eligible=blackWeekEligibleRow(native),buy=root.querySelector('.buy-box'),row=buy?.querySelector(':scope > .buy-row');
  if(eligible&&blackWeekActive()){const price=root.querySelector('.product-title .price'),line=offerLineHtml({de,esc});if(price&&line){price.insertAdjacentHTML('afterend',line);armBlackWeekEnd(this);}}
  // Tote bags (24 Nov 2026): one size, colour only, so no fit line and no size guide.
  if(row&&!['tote','baby-tee'].includes(product.apparelKind))row.insertAdjacentHTML('beforebegin',`<p class="bw-unisex bw-raw" data-bw-unisex>${esc(this.d2text('Unisex fit. Size up for a looser look.'))}</p>`);
  const guide=sizeGuideHtml({product,de,esc});if(guide&&row)row.insertAdjacentHTML('beforebegin',guide);
  if(eligible&&row){const picks=secondItemsHtml({de,esc,cards:this.d2secondItems(product)}),note=buy.querySelector(':scope > .delivery');if(picks){if(note)note.insertAdjacentHTML('afterend',picks);else row.insertAdjacentHTML('afterend',picks);armBlackWeekEnd(this);}}
 };
 // Order of preference: the curated "made to hang together" and "similar" rows of the design, then the most viewed garments and posters. The same design in its other
 // formats is left out on purpose: the "Also as a ..." blocks right below already show it. Every card must be on sale in the Black Week collection; T-shirt designs
 // count once (Classic stands for the design) and no more than two cards share a kind; two garments and one poster when they exist.
 P.d2secondItems=function(product){
  const products=this.model?.products||[],byId=new Map(products.map(p=>[p.id,p]));
  const usable=p=>p&&p.source==='wix'&&p.id!==product.id&&!isDigital(p)&&p.status==='available'&&p.inStock===true&&(p.group==='apparel'||p.categoryIds?.includes('print'))&&this.d2cardNative(p)&&blackWeekEligibleRow(this.d2cardNative(p))&&nativeRecommendationEligible(this.d2cardNative(p),{trustedBridge:true});
  const family=familyFor(recommendations,product.id),ownDesign=designKey(product),same=new Set(family?.members||[]);
  const ids=[...(family?.hangTogether||[]),...(family?.similar||[]),...(listingOrder?.popular||[])];
  const named=ids.map(id=>byId.get(id)||products.find(p=>p.wixProductId===id)).filter(Boolean);
  const cards=designCards(named.filter(p=>usable(p)&&!same.has(p.id)&&!(ownDesign&&designKey(p)===ownDesign)),products).map(p=>{
   const kind=p.apparelKind==='hoodie'?'hoodie':qualityOf(p)?'tee':'poster',rep=designRepresentative(p,products),d=this.d2product(qualityOf(p)?{...rep,name:designName(rep)}:rep),art={...d,imageFit:kind==='poster'?'contain':d.imageFit};
   const tile=this.tile(art).replace('<a class="tile','<a tabindex="-1" aria-hidden="true" class="tile');
   return {id:p.id,designKey:designKey(p),kind,name:d.name,href:editionHref(d.productUrl),tile};
  });
  // Two garments and a poster when they exist (this is a clothing page, the offer covers posters too); the order inside each group stays as ranked above.
  const garments=cards.filter(c=>c.kind!=='poster'),posters=cards.filter(c=>c.kind==='poster');
  return pickSecondItems([garments[0],garments[1],posters[0],...garments.slice(2),...posters.slice(1)].filter(Boolean));
 };
 P.d2giftOffer=function(){return this.context.mode==='product'&&this.gift?.isGiftId(this.context.productId)?this.giftOffersAll().find(o=>o.id===this.context.productId):null;};
 P.signalReady=function(){if(!this.d2FontsReady){if(!this.d2FontsWaiting){this.d2FontsWaiting=true;fontsReady.then(()=>{if(this.isConnected){this.d2FontsReady=true;this.signalReady();this.render();}});}return;}if(!this.d2giftOffer())return old.signalReady.call(this);if(this.readySent||!this.model)return;const sheet=this.shadowRoot.querySelector('link[rel=stylesheet]');if(sheet&&!sheet.sheet){sheet.addEventListener('load',()=>this.signalReady(),{once:true});return;}this.sendRenderReady();};
 P.d2giftProduct=function(offer){const item=this.d2product({...offer.info,productUrl:offer.row.productPageUrl}),product={...offer.info,wixProductId:offer.id,priceCents:Math.round(offer.price*100),currency:offer.row.currency,source:'wix'};if(this.giftOpen===undefined)this.giftOpen=true;if(!this.giftKind)this.giftKind=offer.kind;return `<div class="wrap d2-standard d2-special"><nav class="breadcrumb"><a href="${esc(this.storeHref())}">Store</a> / ${esc(item.name)}</nav><section class="product-layout"><div class="product-title"><h1>${esc(item.name)}</h1><span class="place">${esc(item.place)}</span><span class="price">${this.campaignPrice(product)}</span><span class="d2-tax" data-bw-da-keep-clear>${esc(this.d2taxText())}</span></div><div class="gallery"><div class="gallery-stage"><img src="${esc(this.image(item))}" alt="${esc(item.alt)}" width="600" height="800" decoding="async" fetchpriority="high"></div></div><div class="buy-box">${this.giftEntry()}<p class="delivery">${esc(this.d2text(offer.info.giftNote))}</p></div><section class="product-info"><p>${esc(this.d2text(NOTICE_GIFT))}</p>${this.legalLinks()}${this.withdrawButton()}</section></section>${this.d2recommendations(product)}</div>`;};
 // 5 Dec 2026 (Yusuf: "Ekle"): the tree page ends with one row of other personalised gifts above the footer, the tree family's own "similar" list
 // (1928, house, 1979, Dein Berlin), drawn like the Similar designs row of the other product pages, under its own heading. Only when the tree page itself
 // is drawn (not the "page unavailable" box) and only after the catalogue is read, so the cards carry live prices; the tree host above it never moves.
 P.d2treeMore=function(){
  if(!this.catalogue||!this.model)return '';
  const product=this.model.products.find(p=>p.id==='berlin-tree-poster');if(!product)return '';
  const box=document.createElement('template');box.innerHTML=this.d2recommendations(product);
  const row=box.content.querySelector('[data-d2-recommendations="similar"]');if(!row||row.querySelectorAll('article[data-product]').length<2)return '';
  row.setAttribute('data-d2-tree-more','');row.querySelector('h2').textContent=this.treeGerman()?'Suchst du ein anderes persönliches Geschenk?':'Looking for a different personalised gift?';
  return `<div class="wrap d2-tree-more" style="max-width:1120px;padding-bottom:24px">${row.outerHTML}</div>`;
 };
 // Counts for that row (identifier-free, same counter as the tree steps): "xsell-seen" once the row is half on screen, "xsell-<product id>" per card click,
 // "xsell-all" for the row's view-all link. Each counts once per document.
 P.d2treeMoreWatch=function(){
  const row=this.shadowRoot.querySelector('.surface [data-d2-tree-more]'),path=this.treeContract?.TREE_PATH;
  this.d2treeSeenObserver?.disconnect();this.d2treeSeenObserver=null;
  if(!row||!path)return;
  if(!this.d2treeClickBound){this.d2treeClickBound=true;this.shadowRoot.addEventListener('click',event=>{const a=event.target.closest?.('[data-d2-tree-more] a[href]');if(!a||!this.treeContract)return;const id=a.closest('article[data-product]')?.dataset.product;this.measure('count','tree-xsell-'+(id?String(id).replace(/[^a-z0-9-]/gi,'').slice(0,40):'all'),this.treeContract.TREE_PATH);},true);}
  if(this.d2treeSeen||typeof IntersectionObserver!=='function')return;
  this.d2treeSeenObserver=new IntersectionObserver(entries=>{if(!entries.some(e=>e.intersectionRatio>=0.5))return;this.d2treeSeen=true;this.d2treeSeenObserver?.disconnect();this.d2treeSeenObserver=null;this.measure('count','tree-xsell-seen',path);},{threshold:[0.5]});
  this.d2treeSeenObserver.observe(row);
 };
 // Product page: the same line under the price in the title. The configurators rewrite the price text, so the line stands beside it; a chosen digital file hides it (store-extras.js).
 // PAngV section 6: a price that can be put in the cart says how it is taxed. Small business (UStG section 19), so never "incl. VAT"; "German" because the rule says nothing about tax elsewhere.
 P.d2taxText=function(){return this.campaignGerman()?'Umsatzsteuerfrei nach § 19 UStG':'No German VAT charged (§ 19 UStG)';};
 P.d2giftTax=function(html){return String(html||'').replace('<div class="gift-card-buttons">',`<span class="d2-tax">${esc(this.d2taxText())}</span>$&`);};
 P.d2shipTitle=function(root,product){const price=root.querySelector('.product-title .price');if(!price||!product||root.querySelector('.d2-tax'))return;let last=price;if(this.d2ships(product)){const line=document.createElement('span'),file=/^ys(?:1979|house)?(?:-(?:framed|canvas))?$/.test(product.id)&&!!(this.ys&&this.ysMod?.ysDigital?.(this.ys))||this.productAlias?.()?.format==='digital';line.className='d2-ship d2-ship-title';line.textContent=this.d2shipText();line.hidden=file;line.setAttribute('data-bw-da-keep-clear','');price.after(line);last=line;}const tax=document.createElement('span');tax.className='d2-tax';tax.textContent=this.d2taxText();tax.setAttribute('data-bw-da-keep-clear','');last.after(tax);};
 P.product=function(){const tree=this.treeBody();if(tree)return tree.includes('data-tree-host')?tree+this.d2treeMore():tree;const giftOffer=this.d2giftOffer();if(giftOffer)return this.d2giftProduct(giftOffer);let html=old.product.call(this);const product=this.model.products.find(p=>p.wixProductId===this.productViewId());if(!product||!html)return html;const template=document.createElement('template');template.innerHTML=html;template.content.querySelector('.more')?.remove();this.d2shopCrumb(template.content,product);mergeProductQuestions(template.content);for(const story of template.content.querySelectorAll('.story')){const body=story.querySelector(':scope > div');if(!body?.textContent.trim())story.remove();}if(this.campaignGerman()&&product.id!=='ys'&&product.id!=='dein-berlin-2027'){const h=template.content.querySelector('.product-title h1'),place=template.content.querySelector('.product-title .place');if(h)h.textContent=this.productDisplayName(product,this.d2text(product.name));if(place)place.textContent=this.d2text(product.place);const crumb=template.content.querySelector('.breadcrumb');if(crumb?.lastChild?.nodeType===3)crumb.lastChild.textContent=' / '+this.productDisplayName(product,this.d2text(product.name));}if(product.apparelKind==='hoodie'){const price=template.content.querySelector('.product-title .price'),n=this.catalogue?.products.find(n=>n.productId===product.wixProductId),pack=this.posterPack(product,n);if(price)price.textContent=this.d2hoodiePrice(product,pack?.selected?.price??product.priceCents/100);}this.d2shipTitle(template.content,product);this.d2boost(template.content,product);const ysLayout=template.content.querySelector('.ys-layout');if(ysLayout&&!usesCompactProductLayout()){const visual=document.createElement('div'),content=document.createElement('div');visual.className='d2-ys-visual';content.className='d2-ys-content';const info=ysLayout.querySelector('.product-info');for(const node of [...ysLayout.children]){if(node===info)continue;(node.matches('.gallery')?visual:content).append(node);}if(info){for(const node of [...info.children])(node.matches('.story,.p12-real-print')?visual:content).append(node);info.remove();}ysLayout.append(visual,content);}const shell=template.content.querySelector('.wrap');if(shell){const special=product.id==='ys'||product.id==='ys1979'||product.id==='yshouse'||product.group==='ys1928-mounted'||product.id==='dein-berlin-2027'||/^gift-/.test(product.id);shell.classList.add(special?'d2-special':'d2-standard');const rec=document.createElement('template');rec.innerHTML=this.d2westPrint(product)+this.d2recommendations(product);shell.append(rec.content);}return template.innerHTML;};
 P.applyContextCategory=function(){old.applyContextCategory.call(this);};
 P.d2navigate=function(href,event){
 const anchor=event.target?.closest?.('a[href]');
 if(navigateLanguageLink(event,anchor,{currentLanguage:this.campaignGerman()?'de':'en',beforeNavigate:language=>{
  this.d2closeMenus();
  if(this.context.mode==='cart'&&anchor.closest('.lang-switch'))try{const choice=JSON.parse(sessionStorage.getItem('bwYsLastChoice')||'null');if(choice)sessionStorage.setItem('bwYsLastChoice',JSON.stringify({...choice,lang:language}));}catch{}
 }}))return true;
 if((event.button!==undefined&&event.button!==0)||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return false;
 if(anchor&&((anchor.target&&anchor.target!=='_self')||anchor.hasAttribute('download')))return false;
 const target=new URL(href,location.href),local=['walkofberlin.com','www.walkofberlin.com',location.hostname].includes(target.hostname);
 if(!local||!/^\/(?:de\/)?(?:category|product-page)\//.test(target.pathname))return false;
 event.preventDefault();event.stopImmediatePropagation();
 const source=anchor?.closest('#bw-theme-grid article[data-product]');
 if(source)rememberThemePage(this,source.dataset.product);
 const menu=event.target?.closest?.('.d2-group')?.querySelector('[data-d2-group]');
 if(menu)this.measure('design2Step','menu-'+menu.dataset.d2Group);
 this.d2closeMenus();
 if(target.pathname===location.pathname&&this.context.mode==='shop'&&!event.target?.closest?.('.skeleton')){
  const next=new URL(location.href);next.search=target.search;next.hash=target.hash;
  if(next.href!==location.href)history.pushState({...history.state},'',next);
  this.applyContextCategory();this.render();this.scrollIntoView({block:'start',behavior:'instant'});
  // A station tile of the front page: the choice is made already, so the page opens at that station; the other two stand above it.
  const station=anchor?.matches?.('.ho-stop')&&this.shadowRoot.querySelector('.surface:not([hidden]) .bh-collection');
  if(station)openAt(station,stationBelow());
  const heading=this.shadowRoot.querySelector('.surface h1');if(heading){heading.setAttribute('tabindex','-1');heading.toggleAttribute('data-d2-quiet',!this.d2keyboard);heading.focus({preventScroll:true});}
 }else{
  // Wix SPA navigation can lose a query and reuse a stale element/context.
  // A document navigation runs the existing page bridge with the exact URL.
  if(anchor?.matches?.('.ho-stop'))try{sessionStorage.setItem('bwHomeStation',target.searchParams.get('bahnliebe')||'');}catch{}
  target.protocol=location.protocol;target.host=location.host;location.assign(target.href);
 }
 return true;
 };
 P.d2closeMenus=function(focus=false){this.shadowRoot.querySelectorAll('[data-d2-group][aria-expanded="true"]').forEach(b=>{b.setAttribute('aria-expanded','false');this.shadowRoot.getElementById(b.getAttribute('aria-controls')).hidden=true;if(focus)b.focus();});};
 P.click=function(event){const el=event.target;
 if(this.cityClick(el,event)||this.fourClick(el))return;
 const facet=el.closest?.('[data-d2-facet]');
 if(facet)return this.d2openFilter(facet.dataset.d2Facet,facet);
 const filterClose=el.closest?.('[data-d2-filter-close]');
 if(filterClose)return filterClose.closest('dialog').close();
 const filterDrop=el.closest?.('[data-d2-drop],[data-d2-filter-clear]');
 if(filterDrop)return this.d2dropFilter(filterDrop);
 const option=el.closest?.('[data-home-theme],[data-theme-more],[data-theme-reset],[data-theme-top]');
 if(option)return this.d2filterTheme(option);
 if(el.closest?.('[data-home-personal]')){
  this.shadowRoot.querySelector('[data-bh-switch=own]')?.click();
  const heading=this.shadowRoot.getElementById('home-personal-title');
  heading?.focus({preventScroll:true});heading?.scrollIntoView({block:'start'});return;
 }
 const budget=el.closest?.('[data-budget]');
 if(budget){
  const area=budget.closest('.home-budget');
  this.homeBudget=Number(budget.dataset.limit);
  for(const button of area.querySelectorAll('[data-budget]'))button.setAttribute('aria-pressed',String(button===budget));
  for(const panel of area.querySelectorAll('[data-picks]'))panel.hidden=panel.dataset.picks!==budget.dataset.budget;
  return;
 }
 const swatch=el.closest?.('[data-d2-color]');
 if(swatch){
  const loading=swatch.closest('.skeleton'),surface=loading||swatch.closest('.surface');
  const model=loading?this.skeletonModel:this.model;
  const product=model?.products.find(p=>p.id===swatch.dataset.d2ColorProduct),color=swatch.dataset.d2Color;
  if(swatch.disabled||!product||!apparelCardColors(product,this.d2cardNative(product)).includes(color))return;
  event.preventDefault();
  event.stopImmediatePropagation();
  apparelSelections.set(product.id,color);filterColorTaps.add(product.id);
  for(const card of surface.querySelectorAll('article[data-product]')){
   if(card.dataset.product!==product.id)continue;
   const active=card.contains(this.shadowRoot.activeElement),template=document.createElement('template'),feature=card.classList.contains('feature');
   const themed=card.closest('#bw-theme-grid')?this.d2themeView(model).model:undefined;
   template.innerHTML=loading?this.skeletonCard(product,feature):this.card(product,feature,'all',themed);
   const next=template.content.firstElementChild;
   card.replaceWith(next);
   if(active)[...next.querySelectorAll('[data-d2-color]')].find(b=>b.dataset.d2Color===color)?.focus({preventScroll:true});
  }
  return;
 }
if(el.closest?.('[data-d2-hero]'))this.measure('design2Step','hero');const rec=el.closest?.('[data-d2-rec]');if(rec&&el.closest('a'))this.measure('design2Step',rec.dataset.d2Rec==='hang-together'?'recommendation-hang-together':rec.dataset.d2Rec==='similar'?'recommendation-similar':'recommendation-explore');const group=el.closest?.('[data-d2-group]');if(group){const open=group.getAttribute('aria-expanded')!=='true';this.d2closeMenus();group.setAttribute('aria-expanded',String(open));this.shadowRoot.getElementById(group.getAttribute('aria-controls')).hidden=!open;if(open)this.measure('design2Step','menu-'+group.dataset.d2Group);return;}
 const browse=el.closest?.('[data-d2-browse]');if(browse){const on=browse.getAttribute('aria-expanded')!=='true';browse.setAttribute('aria-expanded',String(on));this.shadowRoot.querySelector('.d2-groups').classList.toggle('d2-open',on);return;}
 const search=el.closest?.('[data-d2-search-toggle]');if(search){
  // On the search results a field with the visitor's words already stands on screen: the icon goes there instead of opening a second one.
  const inline=search.getAttribute('aria-expanded')!=='true'&&[...this.shadowRoot.querySelectorAll('[data-d2-inline] input')].find(field=>{const r=field.getBoundingClientRect();return r.width&&r.top>=0&&r.bottom<=innerHeight;});
  if(inline){inline.focus();return;}
  const on=search.getAttribute('aria-expanded')!=='true';search.setAttribute('aria-expanded',String(on));this.shadowRoot.querySelector('.d2-bar-search').classList.toggle('d2-open',on);if(on)this.shadowRoot.querySelector('#d2-query')?.focus();return;}
 const a=el.closest?.('a[href]');if(a&&this.d2navigate(a.href,event))return;
 this.d2closeMenus();return old.click.call(this,event);};
 P.render=function(){if(this.catalogue)this.d2Loading=false;const openFilter=this.d2keepFilter(),typing=this.d2keepTyping();old.render.call(this);this.d2treeMoreWatch();this.d2filterReady(openFilter);typing?.();this.loadHomeShelfImages();syncClothingSeo(this);syncStoreSeo(this);xgHashScroll(this);rwHashOpen(this);this.credits();const address=this.shadowRoot.querySelector('#cal-search');if(address)address.placeholder=this.d2text('Berlin address');
 if(!this.d2NavigationBound){this.d2NavigationBound=true;this.d2watchInput();this.shadowRoot.addEventListener('click',event=>{const a=event.target.closest?.('a[href]');if(!a||a.target==='_blank'||a.hasAttribute('download'))return;this.measure('homeLink',a.href,a.dataset.storeHomeLink);if(a.dataset.d2Address){try{sessionStorage.setItem('bwYsStreet',JSON.stringify({q:a.dataset.d2Address,at:Date.now()}));}catch{}this.measure('design2Step','search-address');}const rec=a.closest('[data-d2-rec]');if(this.d2navigate(a.href,event)){if(rec)this.measure('design2Step','recommendation-'+rec.dataset.d2Rec);if(a.matches('[data-d2-hero]'))this.measure('design2Step','hero');if(a.closest('[data-bw-pick]'))this.measure('design2Step','second-item');}},true);}
for(const crumb of this.shadowRoot.querySelectorAll('.breadcrumb > :is(a,span):first-child:not([data-shop])')){crumb.classList.add('bw-raw');crumb.textContent='Store';}if(this.d2Outside&&!this.d2OutsideAttached){window.addEventListener('pointerdown',this.d2Outside);this.d2OutsideAttached=true;}if(this.campaignGerman()){translateDesign2(this.shadowRoot,translations);this.d2productText();}for(const el of this.shadowRoot.querySelectorAll('.product-title h1,.breadcrumb,.cart-line h3')){const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let node;while((node=walker.nextNode()))node.textContent=displayName(node.textContent);}if(!this.d2Bound){this.d2Bound=true;this.d2Key=event=>{if(event.key==='Escape'){this.d2closeMenus(true);const browse=this.shadowRoot.querySelector('[data-d2-browse]');if(browse?.getAttribute('aria-expanded')==='true'){browse.setAttribute('aria-expanded','false');this.shadowRoot.querySelector('.d2-groups')?.classList.remove('d2-open');browse.focus();}const search=this.shadowRoot.querySelector('[data-d2-search-toggle]');if(search?.getAttribute('aria-expanded')==='true'){search.setAttribute('aria-expanded','false');this.shadowRoot.querySelector('.d2-bar-search')?.classList.remove('d2-open');search.focus();}}
 const trigger=event.target.closest?.('[data-d2-group]');if(trigger&&['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();if(trigger.getAttribute('aria-expanded')!=='true')trigger.click();const links=this.shadowRoot.getElementById(trigger.getAttribute('aria-controls')).querySelectorAll('a');(event.key==='ArrowDown'?links[0]:links[links.length-1])?.focus();}
 const link=event.target.closest?.('.d2-menu a');if(link&&['ArrowDown','ArrowUp','Home','End'].includes(event.key)){event.preventDefault();const links=[...link.parentElement.querySelectorAll('a')],i=links.indexOf(link);links[event.key==='Home'?0:event.key==='End'?links.length-1:(i+(event.key==='ArrowDown'?1:-1)+links.length)%links.length]?.focus();}};this.shadowRoot.addEventListener('keydown',this.d2Key);this.shadowRoot.addEventListener('focusout',event=>{if(event.relatedTarget&&!event.relatedTarget.closest?.('.d2-group')&&!this.d2PointerLink)this.d2closeMenus();});this.shadowRoot.addEventListener('pointerdown',event=>{this.d2PointerLink=!!event.target.closest?.('.d2-menu a');});this.shadowRoot.addEventListener('pointerup',()=>setTimeout(()=>{this.d2PointerLink=false;},0));this.d2Outside=e=>{if(!e.composedPath().includes(this))this.d2closeMenus();};window.addEventListener('pointerdown',this.d2Outside);this.d2OutsideAttached=true;this.shadowRoot.addEventListener('focusin',event=>{if(event.target.closest?.('[data-d2-search]'))wantWords();});this.shadowRoot.addEventListener('submit',event=>{if(!event.target.matches('[data-d2-search]'))return;event.preventDefault();const value=event.target.querySelector('input').value.trim().slice(0,100);const u=new URL(this.storeHref());if(value)u.searchParams.set('q',value);this.measure('design2Step','search');const found=searchHelp(value)||this.model?.products.some(p=>matchesSearch(p,value,{family:familyFor(recommendations,p.id),translations}));if(value&&found===false)this.measure('design2Step','search-empty');if(!this.d2navigate(u.href,event))location.assign(u.href);});}};
 P.disconnectedCallback=function(){this.d2pillWatch?.disconnect();this.d2pillWatch=null;this.d2filterOpen?.clean();this.d2filterOpen=null;window.removeEventListener('pointerdown',this.d2Outside);this.d2OutsideAttached=false;return old.disconnectedCallback.call(this);};
 installExtras(Store);
 installQuality(Store,{esc});

 const usesCompactProductLayout=()=>new URLSearchParams(location.search).get('design')!=='old';
 const LOADING_VIEW='.skeleton ';
 const ZALANDO_ICONS={
  lock:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>',
  truck:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5h12v11H2zM14 9h4l4 4v3h-8"/><circle cx="6.5" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/></svg>',
  box:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 9 4.5v11L12 22l-9-4.5v-11z"/><path d="M3 6.5 12 11l9-4.5M12 11v11"/></svg>',
  undo:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
  mail:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  info:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/></svg>',
  check:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/></svg>',
  chevron:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
 };

 const mobileGallery=()=>matchMedia('(max-width:740px)').matches;
 const animateGallerySlide=(stage,from,to,count)=>{
  if(!stage||from===to||!mobileGallery()||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const media=stage.querySelector(':scope > img,:scope > video')||stage.querySelector('.ys-sheet:not([hidden])');
  if(!media)return;
  const offset=(to===0&&from===count-1?1:from===0&&to===count-1?-1:Math.sign(to-from))*28;
  media.getAnimations().forEach(animation=>{if(animation.id==='bw-gallery-slide')animation.cancel();});
  const animation=media.animate([{translate:offset+'px 0px',opacity:.35},{translate:'0px 0px',opacity:1}],{duration:230,easing:'cubic-bezier(.2,.65,.3,1)'});
  animation.id='bw-gallery-slide';
 };
 const galleryButtons=gallery=>[...gallery.querySelectorAll('.thumbnails > button.thumb')];
 const currentSlide=buttons=>Math.max(0,buttons.findIndex(button=>button.getAttribute('aria-pressed')==='true'));
 const slideStage='.gallery-stage,.ys-stage,.bw-ys-photo-view';
 const legacyGalleryClick=P.click;
 P.click=function(event){
  const thumb=event.target.closest?.('.thumbnails > .thumb[data-action]');
  const buttons=thumb&&this.dataset.bwPdp==='c'?galleryButtons(thumb.closest('.gallery')):null;
  const from=buttons&&currentSlide(buttons),to=buttons&&buttons.indexOf(thumb);
  const result=legacyGalleryClick.call(this,event);
  if(buttons&&to>=0)animateGallerySlide(this.shadowRoot.querySelector('.surface .gallery-stage'),from,to,buttons.length);
  return result;
 };

 const bindGallerySwipe=(gallery,root,at='.surface ')=>{
  if(gallery.dataset.bwSwipeBound)return;
  gallery.dataset.bwSwipeBound='1';
  let start=null;
  const finish=event=>{
   const point=start,touch=event.changedTouches[0];
   start=null;
   if(!point||!touch||!mobileGallery()||point.route!==location.href)return;
   const dx=touch.clientX-point.x,dy=touch.clientY-point.y;
   if(Math.abs(dx)<42||Math.abs(dx)<=Math.abs(dy)*1.2)return;
   const current=root.querySelector(at+'.gallery');
   if(!current)return;
   const buttons=galleryButtons(current);
   if(buttons.length<2)return;
   const next=(currentSlide(buttons)+(dx<0?1:-1)+buttons.length)%buttons.length;
   if(event.cancelable)event.preventDefault();
   buttons[next].click();
  };
  gallery.addEventListener('touchstart',event=>{
   if(event.touches.length!==1||!event.target.closest?.(slideStage)){start=null;return;}
   const touch=event.touches[0];
   start={x:touch.clientX,y:touch.clientY,route:location.href};
   // Keep the listener on the touch target when a catalogue refresh replaces the gallery.
   event.target.addEventListener('touchend',finish,{once:true,passive:false});
  },{passive:true});
  gallery.addEventListener('touchcancel',()=>{start=null;},{passive:true});
  gallery.addEventListener('touchend',finish,{passive:false});
 };

 // Desktop apparel (30 Nov 2026): the stage takes its height from the picture, so it was 0 px until the file was decoded; totes and the Brutalism hoodie grew by 136 and 85 px 100 to 260 ms after the loading box appeared. Until the picture is loaded the stage keeps the ratio every picture of that kind has (width / height of the first photo of all 36 hoodies and both totes).
 const APPAREL_STAGE_RATIO={tote:'594/1000',hoodie:'2/3'};
 P.bwReserveStage=function(gallery,product){
  const stage=gallery.querySelector('.gallery-stage'),img=stage?.querySelector(':scope > img'),ratio=APPAREL_STAGE_RATIO[product?.apparelKind];
  if(!img||!ratio||img.getAttribute('height')||(img.complete&&img.naturalWidth)||!matchMedia('(min-width:900px)').matches)return;
  stage.style.aspectRatio=ratio;
  const done=()=>stage.style.removeProperty('aspect-ratio');
  img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true});
 };

 P.bwSetupZalandoGallery=function(root,product,at='.surface '){
  const gallery=root.querySelector(at+'.gallery');if(!gallery)return;
  const isYs=!!root.querySelector(at+'.ys-layout');
  const de=this.campaignGerman();
  if(product?.group==='apparel')gallery.dataset.bwKind='apparel';
  else if(isYs)gallery.dataset.bwKind='ys';
  else gallery.dataset.bwKind='poster';
  if(product?.group==='apparel')this.bwReserveStage(gallery,product);

  bindGallerySwipe(gallery,root,at);
  if(!isYs){
   const thumbs=gallery.querySelector('.thumbnails'),stage=gallery.querySelector('.gallery-stage');
   if(!thumbs||!stage)return;
   if(!thumbs.parentElement.classList.contains('bw-thumb-rail')){
    const rail=document.createElement('div');rail.className='bw-thumb-rail';
    thumbs.before(rail);rail.append(thumbs);
    const buttons=[...thumbs.querySelectorAll('button.thumb')];
    if(buttons.length>5){
     const more=document.createElement('button');more.type='button';more.className='bw-thumb-more';
     more.setAttribute('aria-label',de?'Weitere Bilder anzeigen':'More images');
     more.innerHTML=ZALANDO_ICONS.chevron;
     more.addEventListener('click',()=>{thumbs.scrollBy({top:260,behavior:'smooth'});});
     rail.append(more);
    }
   }
   const buttons=[...thumbs.querySelectorAll('button.thumb')];
   if(buttons.length>1){
    let dots=gallery.querySelector('.bw-dots');
    if(!dots){dots=document.createElement('div');dots.className='bw-dots bw-raw';dots.setAttribute('role','tablist');dots.setAttribute('aria-label',de?'Produktbilder':'Product images');stage.after(dots);}
    dots.innerHTML=buttons.map((b,i)=>`<button type="button" class="bw-dot" data-bw-dot="${i}" aria-label="${esc(b.getAttribute('aria-label')||`Image ${i+1}`)}" aria-current="${b.getAttribute('aria-pressed')==='true'?'true':'false'}"></button>`).join('');
    dots.querySelectorAll('[data-bw-dot]').forEach(d=>d.addEventListener('click',()=>{buttons[Number(d.dataset.bwDot)]?.click();}));
   }else if(at===LOADING_VIEW&&!buttons.length&&!gallery.querySelector('.bw-dots')){
    // The loading placeholder has one picture and no buttons yet; keep the phone's dot row so the title does not move when the pictures arrive.
    const dots=document.createElement('div');dots.className='bw-dots bw-raw';dots.setAttribute('aria-hidden','true');stage.after(dots);
   }
   if(buttons.length)installMediaLabel(gallery,product,de,stage);   // "Photo of a real print" under a real photo; other pictures have no line since 30 Dec 2026 (media-label.js)
   return;
  }

  // 1928 & 1979 configurators: vertical thumbnail rail + sample viewer + mobile dots
  const visual=gallery.querySelector('.ys-visual'),stage=gallery.querySelector('.ys-stage');
  if(!visual||!stage)return;
  const sampleImg=gallery.querySelector('.ys-sample img')?.getAttribute('src')||this.productMedia(product?.image||'ys-sample.jpg');
  const extras=(product?.gallery||[]).map(g=>({src:this.productMedia(g.image),alt:g.alt||product.name||''})).filter(x=>x.src);
  const film=product?.id==='ys'?{video:this.productMedia('ys-1928-room.mp4'),poster:this.productMedia('ys-1928-room-start.jpg'),src:this.productMedia('ys-1928-room-thumb.jpg'),alt:de?'Video: der Chamissoplatz-Druck an der Wand eines Wohnzimmers. Rahmen nicht enthalten.':'Video: the Chamissoplatz print on a living room wall. Frame not included.'}:null;   // 30 Dec 2026 (Yusuf): the 3D room film is the second slide of the 1928 page
  const slides=[{live:true,src:sampleImg,alt:de?'Live-Vorschau':'Live print preview'},...(film?[film]:[]),...extras];
  if(!visual.querySelector('.bw-ys-photo-view')){
   const pv=document.createElement('div');pv.className='bw-ys-photo-view';pv.hidden=true;
   pv.innerHTML='<img alt="" decoding="async">';
   stage.after(pv);
  }
  const photoView=visual.querySelector('.bw-ys-photo-view'),photoImg=photoView.querySelector('img');
  // The film has its own view: the photo zoom belongs to pictures only. Nothing is fetched before the visitor opens the slide.
  let filmView=visual.querySelector('.bw-ys-film-view');
  if(film&&!filmView){
   filmView=document.createElement('div');filmView.className='bw-ys-photo-view bw-ys-film-view';filmView.hidden=true;
   filmView.innerHTML=`<video muted loop playsinline preload="none" poster="" aria-label="${esc(film.alt)}" style="display:block;width:100%;height:100%;object-fit:contain"></video>`;
   photoView.after(filmView);
  }
  const filmEl=filmView?.querySelector('video');
  const showFilm=on=>{
   if(!filmEl)return;
   filmView.hidden=!on;
   if(!on){filmEl.pause();return;}
   if(!filmEl.getAttribute('src')){filmEl.poster=film.poster;filmEl.muted=true;filmEl.src=film.video;}
   if(matchMedia('(prefers-reduced-motion: reduce)').matches){filmEl.controls=true;return;}
   filmEl.play()?.catch(error=>{if(error?.name==='NotAllowedError')filmEl.controls=true;});   // iPhone low power mode: the visitor starts it
  };
  let rail=gallery.querySelector('.bw-thumb-rail');
  if(!rail){
   rail=document.createElement('div');rail.className='bw-thumb-rail';
   const list=document.createElement('div');list.className='thumbnails';
   list.innerHTML=slides.map((s,i)=>`<button type="button" class="thumb${s.video?' play':''}" data-bw-ys-slide="${i}" aria-label="${esc(s.alt)}" aria-pressed="${i===0?'true':'false'}"><img src="${esc(s.src)}" alt="" loading="lazy" decoding="async">${s.video?'<span class="play-badge" aria-hidden="true"></span>':''}</button>`).join('');
   rail.append(list);
   if(slides.length>5){
    const more=document.createElement('button');more.type='button';more.className='bw-thumb-more';
    more.setAttribute('aria-label',de?'Weitere Bilder anzeigen':'More images');
    more.innerHTML=ZALANDO_ICONS.chevron;
    more.addEventListener('click',()=>{list.scrollBy({top:260,behavior:'smooth'});});
    rail.append(more);
   }
   gallery.prepend(rail);
  }
  let dots=visual.querySelector('.bw-dots');
  if(!dots&&slides.length>1){
   dots=document.createElement('div');dots.className='bw-dots bw-raw';dots.setAttribute('role','tablist');dots.setAttribute('aria-label',de?'Produktbilder':'Product images');
   dots.innerHTML=slides.map((s,i)=>`<button type="button" class="bw-dot" data-bw-ys-slide="${i}" aria-label="${esc(s.alt)}" aria-current="${i===0?'true':'false'}"></button>`).join('');
   (filmView||photoView).after(dots);
  }
  const productId=this.productViewId();
  const selectSlide=(idx,motion=false)=>{
   const i=Math.max(0,Math.min(slides.length-1,Number(idx)||0));
   const from=currentSlide(galleryButtons(gallery));
   this.bwPersonalSlide={productId,index:i};
   const live=i===0,moving=!!slides[i].video;
   stage.hidden=!live;photoView.hidden=live||moving;showFilm(moving);
   if(!live&&!moving&&photoImg){photoImg.src=slides[i].src;photoImg.alt=slides[i].alt;}
   gallery.querySelectorAll('.thumbnails [data-bw-ys-slide]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.bwYsSlide)===i)));
   gallery.querySelectorAll('.bw-dots [data-bw-ys-slide]').forEach(b=>b.setAttribute('aria-current',String(Number(b.dataset.bwYsSlide)===i)));
   if(motion)animateGallerySlide(live?stage:moving?filmView:photoView,from,i,slides.length);
  };
  if(this.bwPersonalSlide?.productId===productId&&this.bwPersonalSlide.index)selectSlide(this.bwPersonalSlide.index);
  if(product?.id!=='ys')installMediaLabel(gallery,product,de,photoView);   // 30 Dec 2026 (Yusuf: "gerek yok, zaten belli"): no line at all on the 1928 page
  if(!gallery.dataset.bwYsBound){
   gallery.dataset.bwYsBound='1';
   gallery.addEventListener('click',e=>{
    if(e.target.closest?.('[data-ys="wordstag"]')){
     const more=root.querySelector('.bw-more-options');
     if(more)more.open=true;
    }
   },true);
   gallery.addEventListener('click',e=>{
    const b=e.target.closest?.('[data-bw-ys-slide]');
    if(b)selectSlide(b.dataset.bwYsSlide,true);
   });
   const rightCol=root.querySelector('.bw-right-col');
   if(rightCol){
    rightCol.addEventListener('input',()=>selectSlide(0));
    rightCol.addEventListener('click',e=>{if(e.target.closest?.('[data-ys-pick],[data-ys-go],[data-ys-format],[data-ys-size],[data-ys-layout],[data-ys-colour],[data-home-count]'))selectSlide(0);});
   }
  }
 };

 P.bwSetupApparelSwatches=function(root,product,at='.surface '){
  if(!product||product.group!=='apparel')return;
  const buyBox=root.querySelector(at+'.buy-box'),titleEl=root.querySelector(at+'.product-title');
  if(!buyBox||!titleEl)return;
  const colorSel=buyBox.querySelector('select[data-poster-option="Color"]');
  const de=this.campaignGerman();
  if(colorSel&&product.apparelMedia?.colors){
   colorSel.closest('label')?.classList.add('bw-hidden-control');
   const active=colorSel.value,opts=[...colorSel.options].filter(o=>!o.disabled&&product.apparelMedia.colors[o.value]?.lead?.image);
   let box=root.querySelector(at+'.bw-zalando-colors');
   if(!box&&opts.length){
    box=document.createElement('div');box.className='bw-zalando-colors bw-raw';
    titleEl.after(box);
   }
   if(box&&opts.length){
    const labelName=colorName(active,de)||active;
    box.innerHTML=`<p class="bw-color-label">${de?'Farbe':'Colour'}: <strong>${esc(labelName)}</strong></p><div class="bw-color-thumbs" role="group" aria-label="${de?'Verfügbare Farben':'Available colours'}">${opts.map(o=>{
     const img=this.thumbnailMedia(product.apparelMedia.colors[o.value].lead.image);
     const nm=colorName(o.value,de)||o.value;
     // While Wix is still starting only the small copies are fetched (see earlyProductHtml); a colour without one shows its picture with the finished page.
     const later=at!=='.surface '&&!/-thumb\.webp(?:\?|$)/.test(img);
     return `<button type="button" class="bw-color-thumb" data-bw-color-pick="${esc(o.value)}" aria-pressed="${o.value===active}" aria-label="${esc(nm)}" title="${esc(nm)}"><img ${later?'data-early-src':'src'}="${esc(img)}" alt="" decoding="async"></button>`;
    }).join('')}</div>`;
    box.querySelectorAll('[data-bw-color-pick]').forEach(btn=>btn.addEventListener('click',()=>{
     if(btn.dataset.bwColorPick===colorSel.value)return;
     colorSel.value=btn.dataset.bwColorPick;
     colorSel.dispatchEvent(new Event('change',{bubbles:true}));
    }));
   }
  }
  const unisex=buyBox.querySelector('.bw-unisex');
  if(unisex){
   let bar=root.querySelector(at+'.bw-info-bar');
   if(!bar){
    bar=document.createElement('div');bar.className='bw-info-bar bw-raw';
    bar.innerHTML=ZALANDO_ICONS.info;
    const afterEl=root.querySelector(at+'.bw-zalando-colors')||titleEl;
    afterEl.after(bar);
   }
   if(!bar.contains(unisex))bar.append(unisex);
  }
 };

 P.bwSetupChoiceDropdowns=function(root,product,at='.surface '){
  const buyBox=root.querySelector(at+'.buy-box');if(!buyBox)return;
  const de=this.campaignGerman(),isYs=!!root.querySelector(at+'.ys-layout');

  // Poster & Digital format switch -> single clean dropdown
  const fmtSwitch=buyBox.querySelector('.format-switch');
  if(fmtSwitch&&!buyBox.querySelector('[data-bw-format-nav]')){
   const items=[...fmtSwitch.querySelectorAll('.format-option')];
   if(items.length){
    fmtSwitch.classList.add('bw-hidden-control');
    const lbl=document.createElement('label');lbl.className='bw-field-line bw-raw';
    lbl.innerHTML=`<span>Format</span><select data-bw-format-nav>${items.map((el,i)=>{
     const name=el.querySelector('strong')?.textContent.trim()||'';
     const pr=el.querySelector('.format-price')?.textContent.trim()||'';
     const cur=el.getAttribute('aria-current')==='true';
     return `<option value="${i}" ${cur?'selected':''}>${esc(name)}${pr?' · '+esc(pr):''}</option>`;
    }).join('')}</select>`;
    const sel=lbl.querySelector('select');
    sel.addEventListener('change',e=>{
     const target=items[Number(sel.value)];
     if(target&&target.tagName==='A')target.click();
    });
    fmtSwitch.before(lbl);
   }
  }

  // T-shirt Classic/Premium quality -> single clean dropdown
  const tq=buyBox.querySelector('fieldset.tshirt-quality');
  if(tq&&!buyBox.querySelector('[data-bw-quality-nav]')){
   const btns=[...tq.querySelectorAll('button[data-tshirt-quality]')];
   if(btns.length){
    tq.classList.add('bw-hidden-control');
    const lbl=document.createElement('label');lbl.className='bw-field-line bw-raw';
    const legend=tq.querySelector('legend')?.textContent.trim()||(de?'Qualität':'Quality');
    lbl.innerHTML=`<span>${esc(legend)}</span><select data-bw-quality-nav>${btns.map((b,i)=>{
     const txt=b.querySelector('strong')?.textContent.replace(/\s+/g,' ').trim()||b.textContent.trim();
     return `<option value="${i}" ${b.getAttribute('aria-pressed')==='true'?'selected':''} ${b.disabled?'disabled':''}>${esc(txt)}</option>`;
    }).join('')}</select>`;
    const sel=lbl.querySelector('select');
    sel.addEventListener('change',()=>{btns[Number(sel.value)]?.click();});
    tq.before(lbl);
   }
  }

  if(isYs){
   const optForm=buyBox.querySelector('.ys-optform');if(!optForm)return;
   const searchSlot=root.querySelector('.surface .ys-search-slot');
   const homesCount=searchSlot?.querySelector('.homes-count');
   const fmtBlock=optForm.querySelector('[data-ys="format"]');
   const oldOptDetails=optForm.querySelector('[data-ys="options"]');
   const variantBox=optForm.querySelector('[data-ys="variant"]');
   const fieldsBox=optForm.querySelector('[data-ys="fields"]');
   const choiceRows=[...optForm.querySelectorAll(':scope > .ys-choice-row')];
   const frameChoices=optForm.querySelector('[data-ys="framechoices"]');
   const paperLbl=optForm.querySelector('[data-ys="paperlabel"]');
   const paperSel=optForm.querySelector('[data-ys="paper"]');
   const paperNote=optForm.querySelector('[data-ys="papernote"]');
   const house=!!root.querySelector(at+'.ys-wrap-house');   // the house poster page (1 Dec 2026): paper is a line of its own, Customise holds only the print text

   if(!optForm.querySelector('.bw-ys-primary-fields')){
    const wrapFields=document.createElement('div');wrapFields.className='bw-ys-primary-fields';
    const fmtBtns=[...optForm.querySelectorAll('[data-ys-format]')];
    if(fmtBtns.length){
     fmtBlock?.classList.add('bw-hidden-control');
     const fLbl=document.createElement('label');fLbl.className='bw-field-line bw-raw';
     fLbl.innerHTML=`<span>Format</span><select data-bw-ys-format>${fmtBtns.map(b=>`<option value="${esc(b.dataset.ysFormat)}">${esc(b.textContent.trim())}</option>`).join('')}</select>`;
     fLbl.querySelector('select').addEventListener('change',e=>{
      optForm.querySelector(`[data-ys-format="${CSS.escape(e.target.value)}"]`)?.click();
     });
     wrapFields.append(fLbl);
    }
    const sizeBtns=[...optForm.querySelectorAll('[data-ys-size]')];
    if(sizeBtns.length){
     variantBox?.querySelector('#ys-size-l')?.classList.add('bw-hidden-control');
     variantBox?.querySelector('.ys-sizes')?.classList.add('bw-hidden-control');
     const sizeKnown=this.bwSizePrices=this.bwSizePrices||new Map();
     const sLbl=document.createElement('label');sLbl.className='bw-field-line bw-raw';sLbl.dataset.bwYsSizeWrap='';
     sLbl.innerHTML=`<span>${de?'Größe':'Size'}</span><select data-bw-ys-size>${sizeBtns.map(b=>`<option value="${esc(b.dataset.ysSize)}">${esc(sizeOptionLabel(b.dataset.ysSize,b.querySelector('[data-ys-sizeprice]')?.textContent,sizeKnown,SIZE_PRICE_IN_BOX,location.pathname))}</option>`).join('')}</select>`;
     sLbl.querySelector('select').addEventListener('change',e=>{
      optForm.querySelector(`[data-ys-size="${CSS.escape(e.target.value)}"]`)?.click();
     });
     wrapFields.append(sLbl);
     // Switch true only: the prices of the size buttons are filled by the configurator after this select is built; the box follows them the moment they are written (never a later tap or re-render).
     const sizesBox=variantBox?.querySelector('.ys-sizes');
     if(SIZE_PRICE_IN_BOX&&sizesBox&&!sizesBox.dataset.bwPriceWatch){sizesBox.dataset.bwPriceWatch='1';new MutationObserver(()=>this.bwSyncYsControls?.()).observe(sizesBox,{subtree:true,childList:true,characterData:true});}
    }
    // House poster (1 Dec 2026, Yusuf: "poster tipini customizeın içinden dışarı çıkaralım"): the paper choice sits under Size with its own label, outside Customise.
    // data-ys="paperlabel" lets bwSyncYsControls hide the whole line for the digital file, as on the street pages.
    if(house&&paperSel&&!paperLbl){
     const pLbl=document.createElement('label');pLbl.className='bw-field-line bw-raw';pLbl.dataset.ys='paperlabel';
     pLbl.innerHTML=`<span>${de?'Papier':'Paper'}</span>`;pLbl.append(paperSel);wrapFields.append(pLbl);
     if(paperNote)wrapFields.append(paperNote);
    }
    optForm.prepend(wrapFields);
   }

   if(!optForm.querySelector('.bw-more-options')){
    oldOptDetails?.classList.add('bw-hidden-control');
    const more=document.createElement('details');more.className='bw-more-options';
    more.innerHTML=`<summary>${esc(MORE_OPTIONS_LABEL[de?'de':'en'])}</summary><div class="bw-more-body"></div>`;
    const body=more.querySelector('.bw-more-body');
    if(homesCount)body.append(homesCount);
    if(fieldsBox)body.append(fieldsBox);
    for(const cr of choiceRows)body.append(cr);
    if(frameChoices)body.append(frameChoices);
    if(!house){
     if(paperLbl)body.append(paperLbl);
     if(paperSel)body.append(paperSel);
     if(paperNote)body.append(paperNote);
    }else{
     // Before an address the house page has no print text to change, so Customise is not shown; the configurator unhides the fields after a pick (observed, a pick by keyboard has no click).
     more.hidden=!fieldsBox||fieldsBox.hidden;
     if(fieldsBox&&at!==LOADING_VIEW&&typeof MutationObserver==='function'&&!fieldsBox.dataset.bwHiddenWatch){fieldsBox.dataset.bwHiddenWatch='1';new MutationObserver(()=>this.bwSyncYsControls?.()).observe(fieldsBox,{attributes:true,attributeFilter:['hidden']});}
    }
    const confirmForm=optForm.querySelector('[data-ys-confirm="form"]');
    if(confirmForm)confirmForm.before(more);else optForm.append(more);
   }

   // The house loading box (1 Dec 2026) has no configurator and bwSyncYsControls reads the page only: the box starts in the page's first state here (the format the page starts in,
   // and no size or paper line on the digital-file page), so it has the page's layout.
   if(house&&at===LOADING_VIEW){
    const active=optForm.querySelector('[data-ys-format][aria-checked="true"]')?.dataset.ysFormat||'poster',fmtSel=optForm.querySelector('[data-bw-ys-format]');
    if(fmtSel)fmtSel.value=active;
    for(const node of optForm.querySelectorAll('[data-bw-ys-size-wrap],[data-ys="paperlabel"],[data-ys="papernote"]'))node.hidden=active==='digital';
   }
   if(!buyBox.dataset.bwYsSyncBound){
    buyBox.dataset.bwYsSyncBound='1';
    const sync=()=>queueMicrotask(()=>this.bwSyncYsControls());
    buyBox.addEventListener('click',event=>{
     if(!event.target.closest('select'))sync();
    });
    buyBox.addEventListener('change',sync);
    buyBox.addEventListener('input',event=>{
     if(!event.target.matches('[data-bw-ys-format],[data-bw-ys-size]'))sync();
    });
    root.querySelector('.surface .ys-search-slot')?.addEventListener('click',()=>queueMicrotask(()=>this.bwSyncYsControls?.()));
   }
   this.bwSyncYsControls();
  }
 };

 P.bwSyncYsControls=function(){
  const root=this.shadowRoot;if(!root)return;
  const buyBox=root.querySelector('.surface .ys-buy');if(!buyBox)return;
  const fmtSel=buyBox.querySelector('[data-bw-ys-format]');
  const activeFmt=buyBox.querySelector('[data-ys-format][aria-checked="true"]')?.dataset.ysFormat||'poster';
  if(fmtSel&&fmtSel.value!==activeFmt)fmtSel.value=activeFmt;
  const digital=activeFmt==='digital';
  const sizeWrap=buyBox.querySelector('[data-bw-ys-size-wrap]'),sizeSel=buyBox.querySelector('[data-bw-ys-size]');
  const oldOptDetails=buyBox.querySelector('[data-ys="options"]');
  const showSize=!digital&&(!oldOptDetails||!oldOptDetails.hidden);
  if(sizeWrap)sizeWrap.hidden=!showSize;
  if(sizeSel&&showSize){
   const btns=[...buyBox.querySelectorAll('[data-ys-size]')];
   for(const opt of sizeSel.options){
    const b=btns.find(x=>x.dataset.ysSize===opt.value);
    if(!b)continue;
    const label=sizeOptionLabel(b.dataset.ysSize,b.querySelector('[data-ys-sizeprice]')?.textContent,this.bwSizePrices||(this.bwSizePrices=new Map()),SIZE_PRICE_IN_BOX,location.pathname);
    // Rewriting a native option can close Chrome's open select menu.
    if(opt.textContent!==label)opt.textContent=label;
    if(b.getAttribute('aria-checked')==='true'&&sizeSel.value!==opt.value)sizeSel.value=opt.value;
   }
  }
  const paperLbl=buyBox.querySelector('[data-ys="paperlabel"]'),paperSel=buyBox.querySelector('[data-ys="paper"]'),paperNote=buyBox.querySelector('[data-ys="papernote"]');
  const hidePaper=digital||activeFmt==='canvas'||activeFmt==='aluminium'||activeFmt==='acrylic';
  if(paperLbl)paperLbl.hidden=hidePaper;
  if(paperSel)paperSel.hidden=hidePaper;
  if(paperNote)paperNote.hidden=hidePaper;

  const more=buyBox.querySelector('.bw-more-options');
  if(more&&root.querySelector('.surface .ys-wrap-house')){const f=buyBox.querySelector('[data-ys="fields"]');more.hidden=!f||f.hidden;}   // house poster: Customise only once there is print text (1 Dec 2026)
  if(more&&!more.dataset.userToggled){
   const fields=buyBox.querySelector('[data-ys="fields"]');
   const needsText=fields&&!fields.hidden&&(!fields.querySelector('[data-ys="title"]')?.value.trim()||!fields.querySelector('[data-ys="area"]')?.value.trim());
   const homesActive=Number(buyBox.querySelector('.homes-count [aria-checked="true"]')?.dataset.homeCount||1)>1;
   if(needsText||homesActive)more.open=true;
  }
  if(more&&!more.dataset.toggleBound){
   more.dataset.toggleBound='1';
   more.addEventListener('toggle',()=>{more.dataset.userToggled='1';});
  }
  const specText=buyBox.querySelector('.spec')?.textContent.trim()||'';
  const specMirror=root.querySelector('.bw-spec-copy');
  if(specMirror&&specText)specMirror.textContent=specText;
  if(this.ysIs1979())this.bwSyncDeliveryCard();
 };


 // ---- Phone flow of the plain 1928 page (9 Dec 2026; Yusuf: the poster must stay on screen while colour, design, text and size change) ----
 // Once a spot is picked, on a phone, the poster (.ys-stage), the tab bar, the four option panels and the buy box share one wrapper (.bw-flow, in the right column where the buy box was).
 // storefront.css pins the poster inside it (position: sticky) for as long as the wrapper is on screen; the wrapper ends after the delivery lines, so the poster leaves with them.
 // The rows are the configurator's own (the same buttons, the same listeners): they are only moved. Before a pick nothing here runs, and the page keeps its old layout.
 // A remount of the configurator (mountConfigurator) calls bwFlowTeardown first, because it writes the poster and the rows again.
 P.bwFlowSync=function(){
  const root=this.shadowRoot;if(!root)return;
  const layout=root.querySelector('.surface .ys-layout[data-ys-flow]');
  if(!layout||layout.dataset.ysPicked!=='1')return;
  const rightCol=layout.querySelector(':scope > .bw-right-col'),buyBox=rightCol?.querySelector(':scope > .buy-box');
  if(!rightCol||!buyBox)return;   // not arranged yet: bwCalmArrange calls this again when it is done
  this.setAttribute('data-bw-flow','');
  if(!this.bwFlowMql&&typeof matchMedia==='function'){
   // Turning the phone sideways crosses 740 px: the page is drawn again, from the start, in the layout of the new width.
   this.bwFlowMql=matchMedia('(max-width:740px)');
   this.bwFlowMql.addEventListener?.('change',()=>{try{this.render();}catch{}});
  }
  if(layout.querySelector(':scope > .bw-right-col > .bw-flow, .bw-flow'))return;
  const q=sel=>layout.querySelector(sel),stage=q('.ys-stage'),tabs=q('[data-ys="tabs"]'),addr=q('[data-ys="addrrow"]');
  if(!stage||!tabs)return;
  const flow=document.createElement('div');flow.className='bw-flow';
  buyBox.before(flow);
  const panels=document.createElement('div');panels.className='bw-panels';
  const panel=name=>{const el=document.createElement('section');el.className='bw-panel ys-form ys-optform';el.id='ys-panel-'+name;el.dataset.panel=name;el.setAttribute('role','tabpanel');el.setAttribute('aria-labelledby','ys-tab-'+name);panels.append(el);return el;};
  // One panel for each tab the configurator wrote: Colour, Design, Text, Size on the 1928 and 1979 pages, Size and Text on the house page (10 Dec 2026).
  const made={};for(const button of tabs.querySelectorAll('[data-ys-tab]'))made[button.dataset.ysTab]=panel(button.dataset.ysTab);
  const colour=made.colour,design=made.design,text=made.text,size=made.size;
  // The design2 arrangement hid some of these controls (bw-hidden-control); in the flow they are the visible ones.
  const take=(el,into)=>{if(!el||!into)return null;el.classList.remove('bw-hidden-control');into.append(el);return el;};
  take(q('[data-ys="colourrow"]'),colour);
  const pairAboveBuy=q('[data-ys="pricepair"][data-ys-pair-buy]');
  if(!pairAboveBuy)take(q('[data-ys="pricepair"]'),colour);
  take(q('[data-ys="layoutrow"]'),design);take(q('[data-ys="designrow"]'),design);take(q('[data-ys="designhint"]'),design);
  take(q('[data-ys="fields"]'),text);
  take(q('[data-ys="format"]'),size);
  const variant=take(q('[data-ys="variant"]'),size);
  variant?.querySelectorAll('.bw-hidden-control').forEach(n=>n.classList.remove('bw-hidden-control'));
  // The frame colours of the framed print: the design2 arrangement put them into the Customise fold, which the flow hides; they sit between the size and the paper.
  take(q('[data-ys="framechoices"]'),size);
  const paperLbl=q('[data-ys="paperlabel"]'),paperSel=q('[data-ys="paper"]'),paperNote=q('[data-ys="papernote"]');
  if(size&&(paperLbl||paperSel)){
   const line=document.createElement('div');line.className='bw-paperline';
   if(paperLbl){paperLbl.classList.remove('bw-hidden-control');line.append(paperLbl);}
   if(paperSel){paperSel.classList.remove('bw-hidden-control');line.append(paperSel);}
   size.append(line);
  }
  if(paperNote)take(paperNote,size);
  take(q('.homes-count'),size);
  // The 1979 page's "Also add the digital file" box (written into the option form before the panel existed, or straight into the panel afterwards): it sits last in the Size panel.
  take(q('.ys-optform > .ys-addfile'),size);   // (the 1928 page keeps its box in the confirm step: not a direct child of the form, never taken)
  // The 1979 and house pages: the zoom button sits on the pinned poster, and the card of the blocked states (no 1979 photo, spot off the damage map, unclear reading, empty pictures) comes right under it, where the buyer is looking.
  // The house page's "Found: ..." line (is the ring on your house?) ends the wrapper, below the delivery lines (there is no room for it between the poster and the add button on a phone).
  const zoom=q('[data-ys-zoom]');if(zoom)stage.append(zoom);
  const nocover=q('[data-ys="nocover"]'),found=q('[data-ys="found"]');
  const mailBox=this.bwFlowKind?.()==='1928'?q('[data-ys="mail"]'):null;
  // The German help button steps aside while it would sit on a panel, the tab bar or the buy box (deAssistantYield reads this attribute; the buy box carries the add button, the delivery and saving lines and the card) and comes back once they have scrolled past.
  for(const el of [tabs,...panels.children,buyBox,q('.ys-search-slot'),q('[data-ys="mail"]'),nocover])el?.setAttribute('data-bw-da-keep-clear','');   // the search field (Change address) and the mail form too
  // 21 Dec 2026 candidate: on plain 1928 the mail step is the first action directly under the preview, before tabs and buy box.
  flow.append(...[addr,stage,nocover,mailBox,tabs,panels,buyBox,found].filter(Boolean));
  if(mailBox&&layout.hasAttribute('data-ys-adv'))buyBox.after(mailBox);   // ad visitors only (24 Dec 2026): the mail box comes after the buy block, not between the preview and it
  if(pairAboveBuy){pairAboveBuy.classList.remove('bw-hidden-control');pairAboveBuy.setAttribute('data-bw-da-keep-clear','');buyBox.before(pairAboveBuy);}
  const ownLine=q('[data-ys="own"]');if(ownLine)stage.after(ownLine);   // ad visitors only: the own-address line right under the pinned print
  const lookRow=q('[data-ys="look"]');if(lookRow)stage.after(lookRow);   // ad visitors only: "See the photos large" first under the print
  // Keep the original form and its distinct consent choices together. Only 1979 keeps the collapsed opener pill in buyRow.
  const opener=q('[data-ys="mailopen"]'),buyRow=buyBox.querySelector('.buy-row');
  // The title with the tax note is out of sight in this flow (24 Dec 2026): the note stands above the add button and in the question before the cart.
  const taxNote=()=>{const p=document.createElement('p');p.className='bw-flow-tax bw-raw';p.textContent=this.d2taxText();return p;};
  if(buyRow&&!buyRow.previousElementSibling?.classList.contains('bw-flow-tax'))buyRow.before(taxNote());
  for(const row of flow.querySelectorAll('.ys-confirm-row'))if(!row.nextElementSibling?.classList.contains('bw-flow-tax'))row.after(taxNote());
  if(opener&&buyRow&&this.bwFlowKind?.()==='1928'&&!mailBox){
   opener.classList.add('bw-raw','bw-preview-link');
   opener.textContent=this.campaignGerman()?'Vorschau kostenlos per E-Mail':'Email my free preview';
   buyRow.append(opener);
  }
 };
 P.bwFlowTeardown=function(){
  const root=this.shadowRoot;if(!root)return;
  const layout=root.querySelector('.surface .ys-layout');
  const flow=layout?.querySelector('.bw-flow');if(!flow)return;
  const buyBox=flow.querySelector(':scope > .buy-box');
  // The poster, the tab bar and the rows inside are stale: the configurator writes new ones next. Only the buy box (and its slot) must survive.
  buyBox?.querySelector('.bw-preview-link')?.remove();
  if(buyBox)flow.replaceWith(buyBox);else flow.remove();
  this.removeAttribute('data-bw-flow');
 };

 P.bwSyncDeliveryCard=function(at){
  const root=this.shadowRoot;if(!root)return;
  if(at!==LOADING_VIEW)at='.surface ';
  const buyBox=root.querySelector(at+'.buy-box');if(!buyBox)return;
  const buyRow=buyBox.querySelector('.buy-row');if(!buyRow)return;
  const confirmBox=buyBox.querySelector('[data-ys-confirm="form"]');
  if(confirmBox&&!(buyRow.compareDocumentPosition(confirmBox)&Node.DOCUMENT_POSITION_FOLLOWING))buyRow.after(confirmBox);
  const why=buyBox.querySelector('[data-ys-why]');
  if(why&&buyRow.nextElementSibling!==why)buyRow.after(why);
  // The multi-print line (1 Dec 2026) sits directly under the button: button, status line, saving line, then the confirm panel and the delivery card. The loading box and the page run this same code.
  const multiLine=buyBox.querySelector(':scope > [data-ys-multi-line]');
  if(multiLine&&(why||buyRow).nextElementSibling!==multiLine)(why||buyRow).after(multiLine);
  const anchor=confirmBox||multiLine||why||buyRow;
  let card=buyBox.querySelector('.bw-delivery-card');
  if(!card){card=document.createElement('div');card.className='bw-delivery-card bw-raw';anchor.after(card);}

  const rw=root.querySelector(at+'[data-rw-delivery]');
  const delBody=root.querySelector(at+'details.delivery-returns .details-body');
  if(rw&&delBody&&!delBody.contains(rw))delBody.prepend(rw);

  const strong=rw?.querySelector('.rw-delivery strong')?.textContent.trim()||'';
  const christmas=rw?.querySelector('.rw-christmas')?.textContent.trim()||'';
  const christmasLate=rw?.querySelector('.rw-christmas-late')?.textContent.trim()||'';
  const rwSub=rw?.querySelector('.rw-delivery .rw-sub')?.textContent.trim()||'';
  const shipTile=rw?.querySelector('.rw-tile')?.textContent.trim()||'';
  const rwDig=rw?.querySelector('.rw-digital');
  const plainEl=buyBox.querySelector(':scope > .delivery');
  const plain=plainEl?.textContent.trim()||'';
  // The configurator can rewrite this line after the click that changed the format (1928: poster -> digital file left the poster line in the card).
  // Redraw the card whenever the line changes. The card never writes to this element, so this cannot loop.
  if(plainEl&&at==='.surface '&&!plainEl.bwCardWatch&&typeof MutationObserver==='function'){plainEl.bwCardWatch=new MutationObserver(()=>this.bwSyncDeliveryCard());plainEl.bwCardWatch.observe(plainEl,{childList:true,characterData:true,subtree:true});}
  const plainNote=delBody?.querySelector('.bw-plain-delivery');
  if(plainNote){
   plainNote.hidden=!plain||Boolean(strong)||!rwDig||Array.from(delBody.querySelectorAll('p:not(.bw-plain-delivery)')).some(node=>node.textContent.trim()===plain);
   if(plainNote.textContent!==plain)plainNote.textContent=plain;
  }
  const isYs=!!root.querySelector(at+'.ys-layout');
  const de=this.campaignGerman();
  const berlinDate=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  // 16 Dec 2026 (Yusuf: "başka noel izi varsa siteden kaldıralım"): the Christmas lines of the delivery card end on 15 Dec, not 26 Dec; after it the rescue row asks "Need it sooner?".
  const festive=berlinDate<='2026-12-15';

  // 1979 framed and canvas in the loading view (30 Nov 2026, second pass): the finished page's card holds the two static mounted-delivery lines, so the box draws the same lines (they need no dates) instead of a grey stand-in sized by width.
  // Phone, plain 1928 page (9 Dec 2026, Yusuf: "too much text everywhere"): ONE line with the delivery estimate directly under the button, then the saving line, then a card of the payment marks and two short lines.
  // The long rows (dates, Christmas sentence, return sentence) keep their full text in "Delivery & returns" and in the steps line under the card.
  const compact=isYs&&!!this.bwFlowActive?.();
  if(compact&&buyBox){
   let line=buyBox.querySelector(':scope > .bw-flow-delivery');
   const shortXmas=(christmas||christmasLate).replace(/\s*\((estimate|geschätzt)\b[^)]*\)/i,' ($1)').trim();
   const text=[strong,christmas?shortXmas:''].filter(Boolean).join(' · ');
   if(!line){line=document.createElement('p');line.className='bw-flow-delivery bw-raw';}
   // button, status line, the delivery line, then the saving line (the lines above put the saving line right under the button first; the delivery line goes between)
   if((why||buyRow).nextElementSibling!==line)(why||buyRow).after(line);
   if(multiLine&&line.nextElementSibling!==multiLine)line.after(multiLine);
   // The box has no dates yet: it keeps the line's height as an empty grey bar, so nothing under it moves when the page replaces the box.
   line.classList.toggle('bw-flow-delivery-wait',!text&&at===LOADING_VIEW);line.hidden=!text&&at!==LOADING_VIEW;
   if(line.textContent!==text)line.textContent=text;
  }else buyBox?.querySelector(':scope > .bw-flow-delivery')?.remove();
  const earlyMounted=at===LOADING_VIEW&&!!this.ysMod1979&&!!root.querySelector(at+'[data-early-year="1979"]:is([data-early-kind="framed"],[data-early-kind="canvas"])'),ysm=earlyMounted?this.ysMod1979:this.ysMod;
  const mounted1979=earlyMounted||(this.ysIs1979()&&this.ysMod?.ysMounted(this.ys||{}));
  const isYsPhysical=isYs&&(mounted1979||(!!strong&&!rwDig));
  let rows='';
  if(mounted1979){
   const delivery=de?'Kostenloser Versand. Deutschland 5 bis 8 Werktage, fast die ganze EU 6 bis 12, USA 8 bis 14. Genaue Tage an der Kasse.':ysm.MOUNTED_DELIVERY;
   const cutoff=de?'Für Weihnachten: gerahmt oder auf Leinwand bis 8. Dezember (Deutschland), 4. Dezember (fast die ganze EU, UK) oder 1. Dezember (USA) bestellen.':ysm.MOUNTED_CHRISTMAS;
   const deadline=ysm.mountedChristmasOpen()?`<span data-ys1979-christmas>${esc(cutoff)}</span>`:(festive?`<span data-ys1979-christmas-late>${esc(this.d2text('Christmas delivery is no longer expected.'))}</span>`:'');
   rows=`<div class="bw-del-row" data-ys1979-delivery>${ZALANDO_ICONS.truck}<div><strong>${esc(delivery)}</strong>${deadline}</div></div>`;
  }else if(compact&&!rwDig){
   // The two lines are fixed words, so the loading box draws them too (bw-del-static) and only the rescue row below them is a grey stand-in there.
   rows=[
    `<div class="bw-del-row bw-del-static">${ZALANDO_ICONS.box}<div><span>${de?'Kostenloser Versand · Deutschland, EU & USA':'Free shipping · Germany, EU & US'}</span></div></div>`,
    `<div class="bw-del-row bw-del-static">${ZALANDO_ICONS.undo}<div><span>${de?'Für dich angefertigt, daher kein Widerruf.':'Made for you, so no change-of-mind returns.'}</span></div></div>`
   ].join('');
  }else if(strong){
   const returnLine=isYs
    ?(buyBox.querySelector('.ys-legalline[data-ys-legal="poster"]')?.textContent.replace(/\s*Terms\s*$/i,'').trim()||root.querySelector(at+'.bw-acc-details .ys-legalline[data-ys-legal="poster"]')?.textContent.replace(/\s*Terms\s*$/i,'').trim()||(de?'Für dich gefertigt · Rückgabe nur bei Mängeln.':'Made for you, so no returns for a change of mind. Faulty prints replaced free.'))
    :(root.querySelector(at+'.bw-acc-details .ys-trust li:last-child')?.textContent.trim()||buyBox.querySelector('.ys-trust li:last-child')?.textContent.trim()||(de?'14 Tage Widerrufsrecht für Verbraucher':'14-day right of withdrawal for consumers'));
   const subParts=[christmas||christmasLate,rwSub].filter(Boolean).join(' · ');
   rows=[
    `<div class="bw-del-row">${ZALANDO_ICONS.truck}<div><strong>${esc(strong)}</strong>${subParts?`<span>${esc(subParts)}</span>`:''}</div></div>`,
    shipTile?`<div class="bw-del-row">${ZALANDO_ICONS.box}<div><span>${esc(shipTile)}</span></div></div>`:'',
    returnLine?`<div class="bw-del-row">${ZALANDO_ICONS.undo}<div><span>${esc(returnLine)}</span></div></div>`:''
   ].filter(Boolean).join('');
  }else if(rwDig){
   const txt=rwDig.textContent.trim();
   const shown=txt.length>90&&plain?plain:txt;
   rwDig.hidden=txt.length<=90;
   rows=`<div class="bw-del-row">${ZALANDO_ICONS.mail}<div><span>${esc(shown)}</span></div></div>`;
  }else if(plain){
   rows=`<div class="bw-del-row">${ZALANDO_ICONS.mail}<div><span>${esc(plain)}</span></div></div>`;
  }
  const rescue=this.bwDeliveryRescueHtml?.(at,{de,isYs,mounted1979,earlyMounted,ysm,strong,rwDig,christmasLate,berlinDate,festive,compact})||'';
  const paymentLabel=de?'Sichere Zahlung':'Secure checkout';
  const html=`<div class="bw-del-row bw-payment-row">${ZALANDO_ICONS.lock}<div><strong>${paymentLabel}</strong><div class="bw-payment-marks">${this.bwPaymentChips(de)}</div></div></div>${rows}${rescue}`;
  card.classList.toggle('bw-card-compact',compact);
  if(card.__bwHtml!==html||!card.firstElementChild){card.__bwHtml=html;card.innerHTML=html;}
  const stepsEl=root.querySelector(at+'[data-bw-steps]');
  if(stepsEl)stepsEl.hidden=at===LOADING_VIEW?!!root.querySelector(at+'[data-early-kind="digital"]'):!isYsPhysical;   // the loading box knows the format before it knows the dates (24 Dec 2026: the rows below moved by 135 px when the page came)
 };
 P.bwDeliveryRescueHtml=function(at,{de,isYs,mounted1979,earlyMounted,ysm,strong,rwDig,christmasLate,berlinDate,festive,compact=false}){
  if((at===LOADING_VIEW&&!earlyMounted)||!isYs)return '';
  const root=this.shadowRoot;if(!root)return '';
  const isDigital=!!rwDig||(!strong&&!mounted1979&&(this.ys?!!this.ysMod?.ysDigital?.(this.ys):this.productAlias()?.format==='digital'));
  if(isDigital)return '';
  const is1979=!!earlyMounted||!!this.ysIs1979?.(),isHouse=!!this.ysIsHouse?.(),isHomes=Number(this.ys?.homesCount)>1,is1928Single=!is1979&&!isHouse&&!isHomes;
  const isMounted=mounted1979||!!this.ysMod?.ysMounted?.(this.ys||{});
  const isLate=mounted1979?(!ysm?.mountedChristmasOpen?.()&&festive):(!!christmasLate&&festive);
  const posterStillChristmas=isMounted&&isLate&&berlinDate<='2026-12-15'&&(!!earlyMounted||!!root.querySelector(at+'[data-ys-format="poster"]'));
  const mode=!isLate?'pre':posterStillChristmas?'mounted-late':'late';
  const actions=[];
  const btn=(action,label)=>earlyMounted?`<button type="button" class="bw-del-rescue-btn" data-action="preview-wait" aria-disabled="true" tabindex="-1">${label}</button>`:`<button type="button" class="bw-del-rescue-btn" data-action="${action}">${label}</button>`;
  if(posterStillChristmas)actions.push(btn('ys-rescue-poster',esc(this.d2text('Poster (before Christmas)'))));
  const earlyDigId=earlyMounted?ysm?.YS_DIGITAL_ID:null;
  const earlyDigRow=earlyDigId?(this.snapshotRows?.()||[])?.find(r=>r.productId===earlyDigId):null;
  const digPrice=earlyMounted?(earlyDigRow?.discountedPrice??earlyDigRow?.price):isHomes?this.ysHomesDigitalPrice?.():(this.ysDigitalNative?.()?.price??this.ysApi?.digitalPrice);
  const digReady=earlyMounted?(!!earlyDigRow&&earlyDigRow.inStock!==false&&earlyDigRow.visible!==false):isHomes?!!root.querySelector(at+'[data-homes-format="digital"]'):(!!this.ysApi?.digital&&!!root.querySelector(at+'[data-ys-format="digital"]'));
  if(digReady&&Number.isFinite(digPrice)&&digPrice>0){
   const priceText=de?new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(digPrice):'€'+Number(digPrice).toFixed(2);
   actions.push(btn('ys-rescue-digital',`${esc(this.d2text('Digital file'))} (${esc(priceText)})`));
  }
  const hasGift=is1928Single&&(this.giftOffersAll?.().length>0)&&!!root.querySelector(at+'[data-ys-gift]');
  if(hasGift)actions.push(btn('ys-rescue-gift',esc(this.d2text('Gift voucher'))));
  if(!actions.length)return '';
  const lead=this.d2text(mode==='pre'?'Need it sooner?':'Too late for Christmas?');
  const note=this.d2text('Sent by email within 24 hours.');
  return `<div class="bw-del-row bw-del-rescue" data-ys-rescue="${mode}"${earlyMounted?' aria-hidden="true" inert':''}>${ZALANDO_ICONS.mail}<div><strong>${esc(lead)}</strong><div class="bw-del-rescue-actions">${actions.join('<span class="bw-del-sep" aria-hidden="true"> · </span>')}</div>${compact?'':`<span class="bw-del-rescue-note">${esc(note)}</span>`}</div></div>`;
 };

 // The loading box gets the same layout as the finished page (24 Nov 2026, Yusuf: "ilk açılışta eski tasarım geliyor ve birkaç saniye sonra yeni tasarıma geçiyoruz").
 // Measured before: the box showed the previous product layout for 2 s on a desktop and 9 s on a 4 Mbit/s phone, then the page rearranged itself when the bridge revealed the storefront.
 P.bwCalmTargets=function(){
  const root=this.shadowRoot,targets=[];
  if(!root||!usesCompactProductLayout())return targets;
  const box=this.revealed||this.hidden?null:root.querySelector('.skeleton');
  if(box){
   let route=null;try{route=this.skeletonRoute();}catch{}
   const wrap=route?.mode==='product'?box.querySelector(':scope > div > .wrap,:scope > div > [data-early] > .wrap,:scope > div > [data-early-ys] > .wrap,:scope > div > [data-early-gift] > .wrap'):null,layout=wrap?.querySelector('.product-layout');
   if(layout&&(wrap.classList.contains('d2-standard')||layout.classList.contains('ys-layout')))targets.push({at:LOADING_VIEW,wrap,layout,product:(this.model||this.skeletonModel)?.products?.find(p=>p.wixProductId===route.productId)});
  }
  const wrap=this.context?.mode==='product'?root.querySelector('.surface > .wrap'):null,layout=wrap?.querySelector('.product-layout');
  if(layout&&(layout.classList.contains('ys-layout')||wrap.classList.contains('d2-standard')))targets.push({at:'.surface ',wrap,layout,product:this.model?.products?.find(p=>p.wixProductId===this.productViewId())});
  return targets;
 };
 // The plain single-home 1928 page (not the 1979 page, not the house page, not a framed / canvas / digital entry page, not the 2 to 3 homes preset): the one page the phone flow of 9 Dec 2026 changes.
 // The phone flow is on: a phone, the plain 1928 page, and the gate (?flow=2 or data/ys-flow.json, see ysFlowOn in storefront-element.js). The one place every piece of the flow asks.
 // 10 Dec 2026: the same flow on the 1979 page and the house poster, each behind its own value of data/ys-flow.json. bwFlowKind names the page by its address (the box knows it before Wix names the page): '1928', '1979', 'house' or ''
 // (the framed / canvas / digital entry pages, the 2 to 3 homes preset and every other page keep their layout). bwFlowActive is the one question every piece asks: a phone, a flow page, and the gate of that page.
 P.bwFlowActive=function(){const kind=this.bwFlowKind?.();return !!kind&&(typeof matchMedia==='function'&&matchMedia('(max-width:740px)').matches)&&!!this.ysFlowOn?.(kind);};
 P.bwFlowKind=function(){
  const path=location.pathname.replace(/^\/de(?=\/)/,'');
  if(/^\/product-page\/your-west-berlin-street-in-1979-personalised-aerial-print\/?$/.test(path))return '1979';
  if(/^\/product-page\/what-these-walls-have-seen-personalised-house-print\/?$/.test(path))return this.ysIsHouse?.()||this.ysEarlyHouse?.()?'house':'';
  return /^\/product-page\/your-berlin-street-in-1928-personalised-aerial-print/.test(path)&&this.bwYsPlain?.()?'1928':'';
 };
 P.bwYsPlain=function(){return !this.ysIs1979?.()&&!this.ysIsHouse?.()&&!this.productAlias?.()&&!(Number(this.ys?.homesCount)>1);};
 // The first-order T-shirt offer (Wix embed, window.wobTees15) adds its band above the photo and one line under the price only after the page is drawn (86 px and 55 px).
// Mark the element for the shirts on the offer's own list, so storefront.css keeps that room from the first paint; the room closes itself as soon as the offer's element is there.
P.bwOfferSlot=function(){
 let slot='',price=false;
 try{
  const route=this.skeletonRoute();
  if(window.wobTees15&&route.mode==='product'&&route.productId){
   const known=this.bwOfferKnown||(this.bwOfferKnown=new Map());
   if(!known.get(route.productId)){
    const key=btoa(String.fromCharCode(...route.productId.replace(/-/g,'').match(/../g).map(hex=>parseInt(hex,16)))).slice(0,22);
    known.set(route.productId,[...document.scripts].some(script=>{const code=script.textContent;return code.includes("host.id='wob-first'")&&code.includes(key);}));
   }
   if(known.get(route.productId)){
    slot=this.campaignGerman()?'de':'en';
    const node=this.shadowRoot.querySelector('.surface .product-title .price')||this.shadowRoot.querySelector('.skeleton .product-title .price');
    price=/\b(27|32|39)[.,]90\b/.test(node?.textContent||'');
   }
  }
 }catch{}
 if(slot)this.setAttribute('data-bw-tee-room',slot);else this.removeAttribute('data-bw-tee-room');
 if(slot&&price)this.setAttribute('data-bw-tee-room-line',slot);else this.removeAttribute('data-bw-tee-room-line');
};
P.bwCalmProductLayout=function(){
 this.bwOfferSlot();
  const targets=this.bwCalmTargets();
  if(!targets.length){this.removeAttribute('data-bw-pdp');return;}
  this.setAttribute('data-bw-pdp','c');
  for(const target of targets){
   // A fault while arranging the loading box must never keep the finished page from being arranged.
   if(target.at===LOADING_VIEW){try{this.bwCalmArrange(target);}catch{}}
   else this.bwCalmArrange(target);
  }
 };

 // 19 Dec 2026 (trust proof, local preview): the only real proof I can show today, as numbers with their source.
 // 35 guest reviews of my earlier Berlin walks (data of https://www.walkofberlin.com/_functions/listReviews, read 19 Dec 2026, 32 first posted on FreeTour.com and 3 sent to me directly),
 // average 4.9714, shown as 4.97 (never rounded up). They are reviews of my walks, not of a product, and the line says so. No product reviews exist yet (0 approved on 19 Dec), so none are shown.
 // The press line is the one real article: Entwicklungsstadt Berlin, 9 Nov 2026, about the free 1928 street tool. The numbers below are the fallback; the page reads the same endpoint the
 // /reviews page reads and shows its live count and average, so the claim cannot drift from the page it links to. No link to freetour.com anywhere.
 // 22 Dec 2026 (Yusuf: "evet, dördünü de yap ve yayınla"): the article sits behind a paywall and is in German, so the shop no longer sends a buyer there. The card names the outlet and
 // opens my own 1928 print, the reviews open in the same tab, and the source link lives at the foot of /reviews (reviews/reviews-element.js).
 const BW_PROOF={count:35,average:4.97,asOf:'2026-12-19',reviews:'https://www.walkofberlin.com/reviews',list:'/_functions/listReviews',reviewsDe:'https://www.walkofberlin.com/de/reviews',street:'https://www.walkofberlin.com/product-page/your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm'};
 let bwProofLive=null,bwProofFetch=null;
 const bwProofAvg=(value,de)=>{const text=Number(value).toFixed(2);return de?text.replace('.',','):text;};
 P.bwProofHtml=function(kind,de){
  const live=bwProofLive||BW_PROOF,avg=bwProofAvg(live.average,de),count=String(live.count);
  const stats=`<span data-bw-proof-avg>${avg}</span> / 5`;
  const n=`<span data-bw-proof-count>${count}</span>`;
  const reviews=de?BW_PROOF.reviewsDe:BW_PROOF.reviews,street=kind==='pdp'?BW_PROOF.street:this.d2href?.(BW_PROOF.street)||BW_PROOF.street;   // 24 Dec 2026: Wix makes the element twice while a page opens; the second one has no navigation yet, d2href threw and the loading box lost its lower half until the page came ("as if the page had a fault")
  // 19 Dec 2026 (Yusuf: "sepet sayfasını da kontrol et"): the star is drawn; Space Grotesk and Arial have no ★ glyph, a boxed "?" in some browsers.
  const star='<span class="bw-proof-star" aria-hidden="true"><svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false" style="vertical-align:-.125em"><path d="M12 2.8l2.85 5.95 6.55.85-4.8 4.55 1.2 6.5L12 17.5l-5.8 3.15 1.2-6.5L2.6 9.6l6.55-.85z" fill="currentColor"/></svg></span>';
  if(!bwProofLive&&!bwProofFetch)setTimeout(()=>{try{this.bwProofRefresh();}catch{}},0);
  if(kind==='pdp')return `<p class="bw-proof bw-raw" data-bw-proof="pdp"><a href="${reviews}">${star} ${de?`${stats} aus ${n} Gästebewertungen meiner früheren Berlin-Rundgänge`:`${stats} from ${n} guest reviews of my earlier Berlin walks`}</a></p>`;
  return `<section class="bw-proof bw-proof-home bw-raw" data-bw-proof="home" aria-label="${de?'Bewertungen und Presse':'Reviews and press'}"><a class="bw-proof-cell" href="${reviews}"><b>${star} ${stats}</b><span>${de?`${n} Gästebewertungen meiner früheren Berlin-Rundgänge`:`${n} guest reviews of my earlier Berlin walks`}</span><i>${de?'Bewertungen lesen':'Read the reviews'}</i></a><a class="bw-proof-cell" href="${street}"><b>Entwicklungsstadt Berlin</b><span>${de?'Artikel über mein Tool „Deine Straße um 1928“, 9. November 2026':'German article about my tool that shows your street in 1928, 9 November 2026'}</span><i>${de?'Deine Straße 1928 ansehen':'See your street in 1928'}</i></a></section>`;
 };
 // A design in progress is not kept across a page change (tested 22 Dec 2026: address picked on the 1928 page, /reviews, Back: empty form). So once the buyer has typed anything, the reviews open beside the page.
 P.bwProofHasDraft=function(){return [...(this.shadowRoot?.querySelectorAll('input,textarea')||[])].some(e=>e.name!=='d2-query'&&e.id!=='d2-query'&&!/^(radio|checkbox|hidden|number|submit|button)$/.test(e.type)&&String(e.value||'').trim());};
 P.bwProofGuard=function(link){link?.addEventListener('click',()=>{if(this.bwProofHasDraft()){link.target='_blank';link.rel='noopener';}else{link.removeAttribute('target');link.removeAttribute('rel');}});};
 P.bwProofApply=function(){
  const root=this.shadowRoot;if(!root)return;
  const live=bwProofLive||BW_PROOF,de=this.campaignGerman?.(),avg=bwProofAvg(live.average,de),count=String(live.count);
  for(const node of root.querySelectorAll('[data-bw-proof-avg]'))if(node.textContent!==avg)node.textContent=avg;
  for(const node of root.querySelectorAll('[data-bw-proof-count]'))if(node.textContent!==count)node.textContent=count;
 };
 P.bwProofRefresh=function(){
  if(typeof fetch!=='function'||typeof document==='undefined')return;
  if(!bwProofFetch){
   const read=data=>{const list=Array.isArray(data?.reviews)?data.reviews:Array.isArray(data)?data:null,ratings=(list||[]).map(item=>Number(item?.rating));if(!ratings.length||ratings.some(value=>!(value>=1&&value<=5)))return;bwProofLive={count:ratings.length,average:Math.round(ratings.reduce((sum,value)=>sum+value,0)/ratings.length*100)/100};};
   let cached=null;try{cached=JSON.parse(sessionStorage.getItem('bwProofReviews')||'null');}catch{}
   if(cached&&Date.now()-cached.at<3600000&&cached.count>=1&&cached.average>=1&&cached.average<=5){bwProofLive={count:cached.count,average:cached.average};bwProofFetch=Promise.resolve();}
   else bwProofFetch=fetch(BW_PROOF.list,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout?.(6000)}).then(response=>response.ok?response.json():null).then(read).then(()=>{if(bwProofLive){try{sessionStorage.setItem('bwProofReviews',JSON.stringify({at:Date.now(),...bwProofLive}));}catch{}}}).catch(()=>{});
  }
  return bwProofFetch.then(()=>this.bwProofApply());
 };
 P.bwMakerStripHtml=function(product,de){
  const box1928=!this.revealed&&!product&&this.bwFlowKind?.()==='1928',is1928=box1928||Boolean(product&&(product.id==='ys'||product.group==='ys1928-mounted'||/^ys(?:-(?:framed|canvas))?$/.test(product.id||'')||product.id==='file-your-berlin-street-in-1928-digital-file'))&&!this.ysIs1979?.()&&!this.ysIsHouse?.();
  const alt=de?'Yusuf, der Berliner Stadtführer hinter Walk of Berlin':'Yusuf, the Berlin guide behind Walk of Berlin';
  const copy=de
   ?'<strong>Von mir in Berlin gestaltet, Yusuf</strong><span>Fragen? <a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a> (Antwort meist am selben Tag) · <a href="https://www.walkofberlin.com/reviews" target="_blank" rel="noopener">Walk of Berlin Gästebewertungen</a></span>'
   :'<strong>Designed in Berlin by me, Yusuf</strong><span>Questions? <a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a> (usually reply same day) · <a href="https://www.walkofberlin.com/reviews" target="_blank" rel="noopener">Walk of Berlin guest reviews</a></span>';
  // In the compact layout, keep the maker, contact and reviews in one block.
  if(this.bwFlowActive?.()||(!this.revealed&&this.bwFlowKind?.()==='1928'&&matchMedia('(max-width:740px)').matches)){   // the loading box draws it before data/ys-flow.json has answered (24 Dec 2026)
   const mail='<a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a>',reviews=`<a href="https://www.walkofberlin.com/reviews" target="_blank" rel="noopener">${de?'Gästebewertungen':'guest reviews'}</a>`;
   return `<div class="bw-maker-strip bw-raw bw-compact" data-bw-maker><img src="${esc(asset('assets/yusuf-maker.jpg'))}" alt="${esc(alt)}" width="44" height="44" loading="lazy" decoding="async"><div class="bw-maker-copy"><strong>${de?'Von mir in Berlin gestaltet, Yusuf':'Designed in Berlin by me, Yusuf'}</strong><span>${de?'Fragen?':'Questions?'} ${mail} · ${reviews}</span></div></div>`;
  }
  const press=is1928?`<p class="bw-press-note" data-bw-press>${de?'Entwicklungsstadt Berlin, 9. November 2026: Artikel über mein kostenloses Tool „Deine Straße um 1928“':'Entwicklungsstadt Berlin, 9 November 2026: German article about my free tool that shows your street in 1928'}</p>`:'';
  return `<div class="bw-maker-strip bw-raw" data-bw-maker><img src="${esc(asset('assets/yusuf-maker.jpg'))}" alt="${esc(alt)}" width="44" height="44" loading="lazy" decoding="async"><div class="bw-maker-copy">${copy}</div>${press}</div>`;
 };
 P.bwOrderStepsHtml=function(de){
  const heading=de?'So läuft deine Bestellung ab':'What happens after you order';
  const steps=de
   ?[['Bestellen','Adresse & Wunschtext werden gespeichert'],['Druck & Versand','Auf Bestellung gefertigt, kostenlos geliefert']]
   :[['Order','Your address & custom text are saved'],['Print & ship','Made to order, free tracked delivery']];
  return `<section class="bw-order-steps bw-raw" data-bw-steps aria-label="${esc(heading)}"><strong class="bw-steps-title">${esc(heading)}</strong><ol class="bw-steps-list">${steps.map(([t,b],i)=>`<li><span class="bw-step-num" aria-hidden="true">${i+1}</span><div><strong>${esc(t)}</strong><span>${esc(b)}</span></div></li>`).join('')}</ol></section>`;
 };
 P.bwGpsrBodyHtml=function(product,de){
  const seller=de
   ?'<p><strong>Verantwortlicher Anbieter (GPSR):</strong><br>Yusuf Ucuz · Walk of Berlin<br>Marzahner Promenade 28, 12679 Berlin, Deutschland<br>E-Mail: <a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a> · Tel.: +49 1522 8483662</p>'
   :'<p><strong>Responsible seller (EU GPSR):</strong><br>Yusuf Ucuz · Walk of Berlin<br>Marzahner Promenade 28, 12679 Berlin, Germany<br>Email: <a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a> · Tel: +49 1522 8483662</p>';
  let safety='';
  if(product?.apparelKind==='baby-tee'){
   safety=de
    ?'<p><strong>Sicherheitshinweis (Baby-Textil):</strong> Auf Bestellung bedrucktes Baumwoll-T-Shirt. Vor dem ersten Tragen auf links waschen; Versandverpackung/Folie von Babys und Kleinkindern fernhalten (Erstickungsgefahr).</p>'
    :'<p><strong>Safety note (baby garment):</strong> Printed cotton T-shirt made to order. Wash inside out before first wear; keep shipping packaging film away from babies and small children (suffocation hazard).</p>';
  }else if(product?.group==='apparel'){
   safety=de
    ?'<p><strong>Produkt- &amp; Pflegehinweis:</strong> Auf Bestellung bedrucktes Textil. Bei niedriger Temperatur auf links waschen; Versandverpackung von Kleinkindern fernhalten.</p>'
    :'<p><strong>Product &amp; care note:</strong> Printed textile made to order. Wash inside out at low temperature; keep shipping packaging away from small children.</p>';
  }else if(product?.group==='berlin-mugs'){
   safety=de
    ?'<p><strong>Sicherheitshinweis (Keramiktasse):</strong> Auf Bestellung bedruckte Keramiktasse (325 ml). Vor dem ersten Gebrauch ausspülen; Vorsicht bei heißen Getränken und starken Temperaturschocks.</p>'
    :'<p><strong>Safety note (ceramic mug):</strong> Printed ceramic mug (325 ml), made to order. Rinse before first use; handle hot liquids carefully and avoid sudden thermal shock.</p>';
  }else if(product&&(isDigital(product)||/^gift-/.test(product.id||''))){
   safety=de
    ?'<p>Digitales Produkt zum Herunterladen. Es wird keine physische Ware versendet.</p>'
    :'<p>Digital download. No physical goods are shipped.</p>';
  }else{
   safety=de
    ?'<p><strong>Sicherheitshinweis (Kunstdruck / Wandbild):</strong> Dekorativer Druck, auf Bestellung gefertigt. Von offenen Flammen und direkter Feuchtigkeit fernhalten; bei gerahmten Drucken geeignetes Befestigungsmaterial für die Wand verwenden.</p>'
    :'<p><strong>Safety note (wall print):</strong> Decorative print made to order. Keep away from open flames and direct moisture; for framed prints, use wall fixings suited to your wall type.</p>';
  }
  return seller+safety;
 };
 // Phone first screen of the normal product pages (26 Dec 2026). Pages with their own first screen (an address, a name, a route, a tree or a date first, and the gift vouchers) are not normal ones and keep theirs.
 const OWN_FIRST_SCREEN=/^(?:ys|yshouse|my-line|berlin-tree|berlin-street-sign|dein-berlin-2027|np-|gift-)/;
 // On a normal product page the phone bar waits until the real button has left the screen at the top. From the start it covered the title and the price.
 const bwBarTarget=P.buyBarTarget;
 if(bwBarTarget)P.buyBarTarget=function(){
  const target=bwBarTarget.call(this);
  if(!target?.box.closest?.('.product-layout[data-bw-plain]'))return target;
  const head=target.box.closest('.surface,.skeleton')?.querySelector('.d2-bar')?.getBoundingClientRect().bottom||0;
  return target.real.getBoundingClientRect().bottom<=Math.max(0,head)?target:null;
 };
 // Clothing: a size link at the size field. It moves the one existing size guide under itself and back; there is no second table.
 P.bwSizeLink=function(buyBox,guide,de){
  const field=buyBox.querySelector('select[data-poster-option="Size"]')?.closest('label');
  if(!field||buyBox.querySelector('[data-bw-size-link]'))return;
  const link=document.createElement('button'),home=document.createComment('size-guide'),key=this.context?.productId||'product';
  link.type='button';link.className='bw-size-link bw-raw';link.dataset.bwSizeLink='';link.textContent=de?'Größentabelle':'Size guide';link.setAttribute('aria-expanded','false');
  const show=()=>{guide.before(home);link.after(guide);guide.classList.add('bw-guide-here');guide.open=true;link.setAttribute('aria-expanded','true');};
  const close=()=>{if(!home.parentNode)return;this.bwGuideFor=null;home.replaceWith(guide);guide.classList.remove('bw-guide-here');guide.open=false;link.setAttribute('aria-expanded','false');};
  link.addEventListener('click',()=>{if(home.parentNode){close();return;}this.bwGuideFor=key;show();});
  guide.addEventListener('toggle',()=>{if(!guide.open)close();});
  field.after(link);
  if(this.bwGuideFor===key)show();   // picking a size or colour draws the buy box again: the open guide stays under the field
 };
 P.bw1928Privacy=function(layout){
  if(!layout.hasAttribute('data-ys-lean'))return;
  const questions=layout.querySelector('.bw-acc-faq > .details-body');
  const notice=layout.querySelector('.ys-search-slot .ys-address-list');
  if(!questions||!notice)return;
  questions.querySelector('.ys-address-list')?.remove();
  questions.prepend(notice);
 };
 P.bwCalmArrange=function({at,wrap,layout,product}){
  const root=this.shadowRoot,page=at==='.surface ';
  if(layout.dataset.bwCalm==='c'){this.bwSyncDeliveryCard(at);if(page){this.bwSyncYsControls?.();this.bwFlowSync?.();}return;}
  layout.dataset.bwCalm='c';
  layout.dataset.bwGroup=product?.group||'';
  const de=this.campaignGerman(),isYs=layout.classList.contains('ys-layout');
  const titleEl=layout.querySelector('.product-title'),galleryEl=layout.querySelector('.gallery'),searchSlot=layout.querySelector('.ys-search-slot'),buyBox=layout.querySelector('.buy-box'),infoBox=layout.querySelector('.product-info');
  if(!titleEl||!galleryEl||!buyBox)return;
  const plain=!isYs&&!!product&&!!wrap?.classList.contains('d2-standard')&&!OWN_FIRST_SCREEN.test(product.id||'');
  if(plain)layout.dataset.bwPlain='1';
  const nameLength=plain?titleEl.querySelector?.('h1')?.textContent?.trim().length||0:0;
  if(nameLength>52)layout.dataset.bwLong='1';
  // Measured with all 168 T-shirt names at 360 and 390 px: from 36 letters a name can take a second line, from 43 it does so in the smaller type too. Used on the pages with the first-order offer.
  if(nameLength>35)layout.dataset.bwName=nameLength>42?'3':'2';

  let rightCol=layout.querySelector('.bw-right-col');
  if(!rightCol){rightCol=document.createElement('div');rightCol.className='bw-right-col';layout.append(rightCol);}
  rightCol.append(titleEl);
  if(searchSlot)rightCol.append(searchSlot);
  rightCol.append(buyBox);

  this.bwSetupZalandoGallery(root,product,at);
  this.bwSetupApparelSwatches(root,product,at);
  this.bwSetupChoiceDropdowns(root,product,at);

  const accList=document.createElement('div');accList.className='bw-accordions';
  const makeAcc=(cls,titleText,attrs={})=>{
   const d=document.createElement('details');d.className=`bw-acc ${cls}`;
   for(const [k,v] of Object.entries(attrs))d.setAttribute(k,v);
   const s=document.createElement('summary');s.innerHTML=`<span>${esc(titleText)}</span>${ZALANDO_ICONS.chevron}`;
   const body=document.createElement('div');body.className='details-body';
   d.append(s,body);return {d,s,body};
  };
  const enhanceExistingAcc=(d,cls)=>{
   d.open=false;d.classList.add('bw-acc',cls);
   const s=d.querySelector(':scope > summary');
   if(s&&!s.querySelector('svg')){s.innerHTML=`<span>${s.innerHTML}</span>${ZALANDO_ICONS.chevron}`;}
  };

  // 1. Description / Story
  const ysLead=titleEl.querySelector('.ys-lead');
  const stories=[...layout.querySelectorAll('.story'),...wrap.querySelectorAll(':scope > .product-info > .story')];
  const clockBox=infoBox?.querySelector('.clock-box'),mapCard=infoBox?.querySelector('.map-card');
  if(stories.length||ysLead||clockBox||mapCard){
   const genericHeading=de?'Beschreibung':'Description';
   const heading=this.ysIs1979()?genericHeading:(stories.find(st=>!st.hidden)?.querySelector('h2')?.textContent.trim()||stories[0]?.querySelector('h2')?.textContent.trim()||genericHeading);
   const storyAcc=makeAcc('bw-acc-story',heading);
   if(ysLead)storyAcc.body.append(ysLead);
   for(const st of stories){
    const sectionHeading=st.querySelector(':scope > h2');
    if(sectionHeading?.textContent.trim()===heading)sectionHeading.remove();
    storyAcc.body.append(st);
   }
   if(clockBox)storyAcc.body.append(clockBox);
   if(mapCard)storyAcc.body.append(mapCard);
   accList.append(storyAcc.d);
  }

  layout.querySelectorAll('.ys-pay,.ys-maker').forEach(node=>node.remove());

  // 2. Details & paper / materials (includes spec mirror, paper note, trust, multi-buy, voucher, legalline, real-print, Black Week picks, cross-formats)
  const specEl=buyBox.querySelector('.spec');if(specEl)specEl.classList.add('bw-hidden-control');
  const paperNote=buyBox.querySelector('#poster-paper-note');
  const detailNodes=[];
  for(const sel of ['.ys-multi','[data-ys-mounted-saving]','.ys-trust','[data-ys-gift]','[data-ys-mounted-spec]','[data-ys-mounted-christmas]','.ys-legalline']){
   for(const n of buyBox.querySelectorAll(`:scope > ${sel}`))detailNodes.push(n);
  }
  const wallPhotos=this.ysIs1979()?[...(infoBox?.querySelectorAll('.p12-real-print')||[])]:[];
  const realPrint=this.ysIs1979()?null:infoBox?.querySelector('.p12-real-print');
  const captions=galleryEl.querySelectorAll('.gallery-caption,.ys-caption,.ys-quick');
  const bwPicks=buyBox.querySelector('.bw-picks'),uniqueCross=[...new Set([...buyBox.querySelectorAll(':scope > .rw-cross'),...layout.querySelectorAll('.rw-cross')])];
  if(specEl||paperNote||detailNodes.length||captions.length||bwPicks||uniqueCross.length){
   const hasMaterial=product?.group==='apparel'||product?.group==='berlin-mugs';
   const dtTitle=hasMaterial?(de?'Details & Material':'Details & material'):(de?'Details & Papier':'Details & paper');
   const dtAcc=makeAcc('bw-acc-details',dtTitle);
   if(specEl){const p=document.createElement('p');p.className='bw-spec-copy meta';p.textContent=specEl.textContent.trim();dtAcc.body.append(p);}
   if(paperNote){paperNote.classList.add('bw-moved-note');dtAcc.body.append(paperNote);}
   dtAcc.body.append(...captions);
   for(const n of detailNodes)dtAcc.body.append(n);
   if(bwPicks)dtAcc.body.append(bwPicks);
   for(const cr of uniqueCross)dtAcc.body.append(cr);
   accList.append(dtAcc.d);
  }

  // 28 Dec 2026 (Yusuf): in one column (phones, upright tablets) the 1979 wall photos stand open where the 1928 page has its photos; two columns keep the row.
  const wallOpen=typeof matchMedia==='function'&&matchMedia('(max-width:899px)').matches;
  if(wallPhotos.length&&!wallOpen){
   const wall=makeAcc('bw-acc-wall',de?'Dein Druck an der Wand':'Your print on the wall');
   wall.d.hidden=wallPhotos.every(photo=>photo.hidden);
   for(const photo of wallPhotos){
    photo.querySelector(':scope > h2')?.remove();
    wall.body.append(photo);
   }
   accList.append(wall.d);
  }

  // 3. Size guide (apparel)
  const sizeGuide=buyBox.querySelector('details.bw-size-guide');
  if(sizeGuide){enhanceExistingAcc(sizeGuide,'bw-acc-size');accList.append(sizeGuide);if(plain)this.bwSizeLink(buyBox,sizeGuide,de);}

  // 4. Delivery & returns
  const deliveryDetails=layout.querySelector('details.delivery-returns')||infoBox?.querySelector('details.delivery-returns');
  const rwDelivery=buyBox.querySelector('[data-rw-delivery]');
  const plainDeliveries=[...buyBox.querySelectorAll(':scope > [data-ys-mounted-delivery]')];
  const plainDelivery=document.createElement('p');
  plainDelivery.className='bw-plain-delivery';
  plainDelivery.hidden=true;
  if(deliveryDetails){
   enhanceExistingAcc(deliveryDetails,'bw-acc-delivery');
   const delBody=deliveryDetails.querySelector('.details-body');
   if(delBody){if(rwDelivery)delBody.prepend(rwDelivery);delBody.append(plainDelivery,...plainDeliveries);}
   accList.append(deliveryDetails);
  }else if(rwDelivery){
   const delAcc=makeAcc('bw-acc-delivery delivery-returns',de?'Lieferung & Rückgabe':'Delivery & returns');
   delAcc.body.append(rwDelivery,plainDelivery);accList.append(delAcc.d);
  }

  // 5. FAQ / Questions
  const faqSection=infoBox?.querySelector('.ys-faq'),disclosures=infoBox?.querySelector('.disclosures');
  let creditDetails=null;const faqItems=[];
  for(const container of [faqSection,disclosures].filter(Boolean)){
   for(const d of [...container.querySelectorAll(':scope > details')]){
    const txt=d.querySelector('summary')?.textContent.trim()||'';
    if(/^(?:Image credits|Bildnachweise)$/i.test(txt))creditDetails=d;
    else faqItems.push(d);
   }
  }
  const faqContact=faqSection?.querySelector('.ys-contact');
  if(faqItems.length||faqContact){
   const faqHeading=faqSection?.querySelector('h2')?.textContent.trim()||(de?'Fragen':'Questions');
   const faqAcc=makeAcc('bw-acc-faq',faqHeading);
   for(const item of faqItems){item.open=false;faqAcc.body.append(item);}
   if(faqContact)faqAcc.body.append(faqContact);
   accList.append(faqAcc.d);
  }

  // 5b. EU GPSR seller & product safety
  if(!accList.querySelector('[data-bw-gpsr]')){
   const gpsrAcc=makeAcc('bw-acc-gpsr',de?'Anbieter & Produktsicherheit (GPSR)':'Seller & product safety (GPSR)',{'data-bw-gpsr':''});
   gpsrAcc.body.innerHTML=this.bwGpsrBodyHtml(product,de);
   accList.append(gpsrAcc.d);
  }

  // 6. Legal & withdrawal
  let legalFoot=wrap.querySelector('.legal-foot');
  if(legalFoot){
   if(legalFoot.tagName.toLowerCase()!=='details'){
    const legAcc=makeAcc('legal-foot bw-acc',de?'Widerrufsbelehrung, AGB & rechtliche Hinweise':'Withdrawal notice, terms and legal information');
    for(const child of [...legalFoot.childNodes])legAcc.body.append(child);
    legalFoot.remove();legalFoot=legAcc.d;
   }else{enhanceExistingAcc(legalFoot,'bw-acc-legal');}
   accList.append(legalFoot);
  }

  // 7. Image credits (plus .ys-attr)
  const ysAttr=infoBox?.querySelector('.ys-attr');
  if(creditDetails){
   enhanceExistingAcc(creditDetails,'bw-acc-credits');
   if(ysAttr)creditDetails.querySelector('.details-body')?.append(ysAttr);
   accList.append(creditDetails);
  }else if(ysAttr){
   const crAcc=makeAcc('bw-acc-credits',de?'Bildnachweise':'Image credits');
   crAcc.body.append(ysAttr);accList.append(crAcc.d);
  }

  // 8. Product reviews
  const rwReviews=wrap.querySelector('.rw-reviews');
  if(rwReviews){
   const revTitle=rwReviews.querySelector('h2')?.textContent.trim()||(de?'Produktbewertungen':'Product reviews');
   rwReviews.querySelector(':scope > h2')?.remove();
   const revAcc=makeAcc('bw-acc-reviews',revTitle);
   revAcc.body.append(rwReviews);accList.append(revAcc.d);
  }

  if(infoBox){
   const remaining=[...infoBox.children].flatMap(node=>node.matches('.disclosures,.ys-faq')?[...node.children].filter(child=>!child.matches('h2')):[node]);
   if(remaining.length){
    const details=accList.querySelector('.bw-acc-details > .details-body');
    if(details)details.append(...remaining);
    else{const extra=makeAcc('bw-acc-details','Details');extra.body.append(...remaining);accList.append(extra.d);}
   }
   infoBox.remove();
  }
  if(!rightCol.querySelector('[data-bw-maker]')){
   const makerHolder=document.createElement('template');
   makerHolder.innerHTML=this.bwMakerStripHtml(product,de);
   rightCol.append(makerHolder.content);
  }
  // 19 Dec 2026: one line under the price, in the box and on the page alike (fixed text, so the box and the page keep one height).
  if(!layout.querySelector('[data-bw-proof]')){
   const proofHolder=document.createElement('template');
   proofHolder.innerHTML=this.bwProofHtml?.('pdp',de)||'';
   if(isYs&&searchSlot&&buyBox.querySelector('.bw-start-line'))searchSlot.after(proofHolder.content);else titleEl.append(proofHolder.content);   // 24 Dec 2026: the plain 1928 page keeps title, price and address box together
   this.bwProofGuard?.(layout.querySelector('[data-bw-proof] a'));
  }
  if(isYs&&!rightCol.querySelector('[data-bw-steps]')){
   const stepsHolder=document.createElement('template');
   stepsHolder.innerHTML=this.bwOrderStepsHtml(de);
   rightCol.append(stepsHolder.content);
  }
  rightCol.append(accList);
  // The plain 1928 page and its loading view share the same information rows.
  // Move the existing localised nodes after placing the review link below search.
  if(layout.hasAttribute('data-ys-lean')){
   const body=kind=>accList.querySelector('.bw-acc-'+kind+' > .details-body');
   const details=body('details'),delivery=body('delivery');
   const formats=buyBox.querySelector('.bw-start-line'),sample=realPrint?.querySelector(':scope > p');
   const tax=titleEl.querySelector('.d2-tax');
   if(details&&sample){
    for(const attr of ['data-ys-poster-only','data-ys-legal'])sample.setAttribute(attr,realPrint.getAttribute(attr));
    sample.hidden=realPrint.hidden;
    details.prepend(sample);
   }
   if(details&&formats){formats.classList.remove('bw-start-line');details.prepend(formats);}
   if(delivery&&tax)delivery.prepend(tax);
   this.bw1928Privacy(layout);
  }
  // 28 Dec 2026 (Yusuf): in one column (phones, upright tablets) the photos of the print come before the order steps and the information rows. From 900 px storefront.css keeps them last.
  for(const photos of realPrint?[realPrint]:wallOpen?wallPhotos:[]){photos.classList.add('bw-real-print-open');(rightCol.querySelector(':scope > [data-bw-steps]')||accList).before(photos);}
  this.bwSyncDeliveryCard(at);
  if(page)this.bwFlowSync?.();
 };

 const prevRw=P.rwRefreshDelivery;
 if(prevRw){P.rwRefreshDelivery=function(){prevRw.apply(this,arguments);if(this.dataset.bwPdp==='c'){this.bwSyncDeliveryCard?.();this.bwSyncYsControls?.();}};}

 // 20 Dec 2026 (Yusuf: "Kalan işleri de hallet"; output/store/bahnliebe-next-20261218/olcum/HUNI_TR.md): the page counter keeps no query string, so the station
 // (?bahnliebe=), set (?sets=) and department (?department=) views of the store page were not countable. Each view is now counted once per page load as a step
 // under the store page, the way step-checkout already is (funnel.js count: same privacy skips, no identifier). Known values only, anything else is not counted;
 // "-de" marks the German page.
 P.d2LandingCount=function(){
  const here=location.pathname.replace(/^\/de(?=\/|$)/,'').replace(/\/+$/,'').toLowerCase();
  if(here!=='/category/all-products')return;
  const q=new URLSearchParams(location.search),de=this.campaignGerman?.()?'-de':'';
  const known=[['bahnliebe',this.d2landingStops||[]],['sets',this.d2landingSets||[]],['department',cityKeys]];   // attach() puts the station and set lists on the prototype
  for(const [key,values] of known){const v=q.get(key);if(v&&values.includes(v))this.measure('count',key+'-'+v+de,'/category/all-products');}
 };

 const prevCalmRender=P.render;
 P.render=function(){
  const route=location.href;
  this.removeAttribute('data-bw-flow');   // the phone flow (bwFlowSync) sets it again when this render ends with a picked spot on the plain 1928 page
  const group=this.d2RenderedRoute===route?this.shadowRoot.querySelector('[data-d2-group][aria-expanded="true"]')?.dataset.d2Group:null;
  const res=prevCalmRender.apply(this,arguments);
  this.d2RenderedRoute=route;
  try{this.d2LandingCount();}catch(e){}
  const sets=new URLSearchParams(location.search).get('sets');
  if(sets&&this.catalogue&&!this.d2Loading&&this.cityJumped!==route&&this.shadowRoot.getElementById('ci-sets')){
   this.cityJumped=route;
   requestAnimationFrame(()=>this.shadowRoot.getElementById('ci-sets')?.scrollIntoView({block:'start'}));
  }
  if(!sets)this.cityJumped=null;
  this.d2positionHome();
  this.bwCalmProductLayout?.();
  this.restoreEarlyRows?.();
  if(group){
   const button=this.shadowRoot.querySelector(`[data-d2-group="${CSS.escape(group)}"]`);
   const menu=button&&this.shadowRoot.getElementById(button.getAttribute('aria-controls'));
   if(menu){button.setAttribute('aria-expanded','true');menu.hidden=false;}
  }
  return res;
 };
 // Decorate the final gallery, after the room photos and the phone layout are mounted.
 installGalleryZoom(Store);
}
