// The frame shared by the store's shops (26 Dec 2026, Yusuf: every category as a shop of its own, "Hepsini kur ve canlıya al").
// Each shop file (shop-posters.js, shop-clothing.js, shop-souvenirs.js, shop-digital.js) brings its own words, look and sections; this file brings what must be
// the same everywhere: the path line, headings, picture markup, shelves that keep their place, questions, the way to the other shops, and what search engines read.
// The Personalised shop (shop-personal.js) is older than this frame and stands on its own.
export const SITE='https://www.walkofberlin.com';
export const SHOPS=Object.freeze([
 {id:'posters',slug:'berlin-posters',en:'Posters',de:'Poster'},
 {id:'personal',slug:'personalised-berlin-prints',en:'Personalised',de:'Personalisiert'},
 {id:'clothing',slug:'berlin-clothing',en:'Clothing',de:'Kleidung'},
 {id:'souvenirs',slug:'berlin-souvenirs',en:'Souvenirs',de:'Souvenirs'},
 {id:'digital',slug:'digital-downloads',en:'Digital',de:'Digital'}
]);
export const shopUrl=(id,de)=>SITE+(de?'/de':'')+'/category/'+SHOPS.find(s=>s.id===id).slug;
// The front page of the store (shop-home.js, 27 Dec 2026) uses the same frame; it is the way to the five shops, not one of them.
const HOME={id:'home',slug:'all-products',en:'Store',de:'Shop'},placeOf=id=>SHOPS.find(s=>s.id===id)||HOME;
const COMMON={
 en:{store:'Store',more:'More from my store',guide:'Not sure? Open the gift guide',faq:['Good to','know'],prev:'Back',next:'Forward'},
 de:{store:'Shop',more:'Mehr aus meinem Shop',guide:'Noch unsicher? Zum Geschenkefinder',faq:['Gut zu','wissen'],prev:'Zurück',next:'Weiter'}
};
const plainUrl=url=>{try{const u=new URL(url,SITE);u.search='';u.hash='';return u.href;}catch{return url;}};

// Everything a shop needs to draw itself. `k` is handed to every function a shop file brings.
function context(id,TEXT,host,model,skeleton,{esc,asset,link}){
 const de=!!host.campaignGerman?.(),l=de?'de':'en',c=COMMON[l],t={faq:c.faq,...TEXT[l]},shelves=host.d2shopShelves?.(model)||{},ready=!host.d2Loading;
 const view=p=>host.d2product(p),known=new Map((model?.products||[]).map(p=>[p.id,p]));
 const k={id,host,model,skeleton:!!skeleton,de,l,t,esc,asset,link,shelves,ready,view};
 // One product by its id, only while it can be bought.
 k.find=pid=>{const p=known.get(pid);return p&&!p.unavailable?p:null;};
 k.shelf=name=>shelves[name]||[];
 // Newest first is the order every shelf already has; popular = most viewed in the last 30 days (data/listing-order.json).
 k.popular=list=>host.d2sortCards?.(list,model,'all','popular')||list;
 // A few chosen pieces first, the rest of the shelf behind them. Ids that are gone are skipped, so a shop never shows a hole.
 k.first=(ids,list)=>{const chosen=ids.map(pid=>list.find(p=>p.id===pid)||k.find(pid)).filter(Boolean);return [...chosen,...list.filter(p=>!chosen.includes(p))];};
 k.name=p=>esc(view(p).name);k.place=p=>esc(view(p).place||'');
 k.url=p=>esc(link(view(p).productUrl));
 k.href=url=>esc(link(url));
 // "from" is small in a running price; the store writes it with a capital letter on its own cards.
 k.price=p=>(ready||p.source==='external'?String(host.campaignPrice(p)||''):'<span class="sk-block sk-price"></span>').replace(/^(Ab|From) /,m=>m.toLowerCase());
 k.lowest=list=>{const cents=list.map(p=>p.priceCents).filter(n=>Number.isSafeInteger(n)&&n>0);return cents.length?new Intl.NumberFormat(de?'de-DE':'en-IE',{style:'currency',currency:'EUR'}).format(Math.min(...cents)/100):'';};
 k.ship=p=>host.d2shipLine?.(p)||'';
 // The product's own card picture, in the sizes the store already keeps. `sizes` is what the picture takes on screen.
 k.pic=(p,{sizes='(max-width:740px) 44vw, 280px',alt,eager=false,cls=''}={})=>{
  let src='',set='',w='',h='',words='';
  try{
   const box=document.createElement('template');box.innerHTML=host.tile(view(p));const img=box.content.querySelector('img');
   if(img){src=img.getAttribute('src')||'';set=img.getAttribute('srcset')||'';w=img.getAttribute('width')||'';h=img.getAttribute('height')||'';words=img.getAttribute('alt')||'';}
  }catch{}
  if(!src)src=host.productMedia?.(view(p).image)||'';
  if(!set&&/^https:\/\/static\.wixstatic\.com\/media\/[^/]+$/.test(src)){const at=n=>src+'/v1/fit/w_'+n+',h_'+Math.round(n*4/3)+',q_85/file.jpg';set=[320,480,800].map(n=>at(n)+' '+n+'w').join(', ');src=at(800);}   // a new product without small copies yet: never the full file
  return `<img${cls?` class="${cls}"`:''} src="${esc(src)}"${set?` srcset="${esc(set)}" sizes="${sizes}"`:''}${w&&h?` width="${w}" height="${h}"`:''} alt="${esc(alt??words)}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
 };
 // A picture of the shop's own folder: k.photo('hero.webp',{w,h,alt}) reads assets/<folder>/hero.webp.
 k.photo=(file,{w,h,alt='',eager=false,cls='',set='',sizes=''}={})=>`<img${cls?` class="${cls}"`:''} src="${esc(asset('assets/'+file))}"${set?` srcset="${esc(set.split(',').map(s=>{const [f,x]=s.trim().split(' ');return asset('assets/'+f)+' '+x;}).join(', '))}" sizes="${sizes||'100vw'}"`:''}${w&&h?` width="${w}" height="${h}"`:''} alt="${esc(alt)}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
 k.crumbs=()=>`<nav class="sh-crumbs" aria-label="${de?'Navigationspfad':'Breadcrumb'}"><a href="${esc(host.storeHref('all'))}">${esc(c.store)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(SHOPS.find(s=>s.id===id)[l])}</span></nav>`;
 k.h1=()=>`<h1 class="sh-h1">${esc(t.title[0])}${t.title[0].endsWith('-')?'':' '}<em>${esc(t.title[1])}</em></h1>`;
 k.h2=([a,b],hid)=>`<h2 class="sh-h2"${hid?` id="sh-${hid}-t"`:''}>${esc(a)}${b?`${a.endsWith('-')?'':' '}<em>${esc(b)}</em>`:''}</h2>`;
 // A shelf that moves sideways. It keeps its place when the page is drawn again; `label` is read out by screen readers.
 k.rail=(rid,items,label,cls='')=>`<div class="sh-shelf"><ul class="sh-rail${cls?' '+cls:''}" data-sh-rail="${rid}" tabindex="0" aria-label="${esc(label)}">${items}</ul><div class="sh-steps-nav" aria-hidden="true"><button type="button" tabindex="-1" data-sh-step="${rid}:-1" title="${esc(c.prev)}">${CHEVRON}</button><button type="button" tabindex="-1" data-sh-step="${rid}:1" title="${esc(c.next)}">${CHEVRON}</button></div></div>`;
 k.jump=(target,label,cls='')=>`<a${cls?` class="${cls}"`:''} href="#${target}" data-sh-jump="${target}">${esc(label)}</a>`;
 k.faq=()=>t.questions?.length?`<section class="sh-part sh-faq" aria-labelledby="sh-faq-t"><div class="wrap">${k.h2(t.faq,'faq')}<div>${t.questions.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></div></section>`:'';
 // The sets with a saving at checkout: [{key,kind:'tees'|'mugs'|'poster-mug',a,b,sum,save,total}] in cents; empty while the live prices load. k.money(cents) writes a price.
 k.sets=()=>host.d2shopSets?.(model)||[];
 k.money=cents=>new Intl.NumberFormat(de?'de-DE':'en-IE',{style:'currency',currency:'EUR'}).format(cents/100);
 // Guest reviews of the walks and, where a shop has to do with 1928, the newspaper article on that print. {press:false} leaves the article out.
 k.proof=({press=true,guided=false}={})=>(host.bwProofHtml?.('home',de)||'').replace(guided?/earlier Berlin walks|früheren Berlin-Rundgänge/g:/(?!)/,m=>de?'früheren geführten Berlin-Rundgänge':'earlier guided walks in Berlin').replace(press?/(?!)/:/<a class="bw-proof-cell"(?:(?!<\/a>)[\s\S])*?Entwicklungsstadt[\s\S]*?<\/a>/,'').replace(/href="([^"]+)"/g,(m,url)=>`href="${esc(link(url.replace(/&amp;/g,'&')))}"`);
 // The shared box speaks about mugs abroad; a shop that sells something else says its own sentence there (t.abroad).
 k.trust=()=>{const box=host.bwShopTrustBar?.(de)||'';return t.abroad?box.replace(/(<\/summary><p>)[\s\S]*?( <a )/,(m,a,b)=>a+esc(t.abroad)+b):box;};
 k.more=()=>`<nav class="sh-more" aria-label="${esc(c.more)}"><div class="wrap"><p>${esc(c.more)}</p><div>${SHOPS.filter(s=>s.id!==id).map(s=>`<a href="${shopUrl(s.id,de)}" data-sh-go="shop-${s.id}">${esc(s[l])}</a>`).join('')}</div><p class="sh-guide"><a href="${SITE}${de?'/de/category/berlin-geschenke':'/category/berlin-gifts'}" data-sh-go="gift-guide">${esc(c.guide)}</a></p></div></nav>`;
 return k;
}
export const CHEVRON='<svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2 2l8 8-8 8"/></svg>';

// What a visitor moved, opened or chose in a shop. Back from a product loads the page again, and Wix builds the page's element a second time a few seconds after
// opening, so this is kept per address for the visit. A shop file uses recall('name') and remember('name',value) for its own choices; shelves and answers are kept here.
// The first drawing already shows the kept state, so the page has its old height when page-place.js puts the visitor back.
const KEPT='bw-shop-kept',memories={},address=()=>String(globalThis.location?.pathname||'').replace(/\/+$/,'');
const memory=()=>{
 const path=address();if(memories[path])return memories[path];memories[path]={};
 try{const type=performance.getEntriesByType?.('navigation')[0]?.type;if(history.state?.wobList||(type&&type!=='navigate'))memories[path]=JSON.parse(sessionStorage.getItem(KEPT)||'{}')[path]||{};}catch{}
 return memories[path];
};
export const recall=name=>memory()[name];
export const remember=(name,value)=>{memory()[name]=value;try{const all=JSON.parse(sessionStorage.getItem(KEPT)||'{}');all[address()]=memory();sessionStorage.setItem(KEPT,JSON.stringify(all));}catch{}};
let railTimer=0;
function placeRails(host){const rails=recall('rails')||{};for(const rail of host.shadowRoot?.querySelectorAll('[data-sh-rail]')||[]){const at=rails[rail.dataset.shRail];if(at&&Math.abs(rail.scrollLeft-at)>2)rail.scrollTo({left:at,behavior:'instant'});}}
// A drawing stands hidden until its style sheet is there (or until the live prices are): nothing in it has a width yet, so shelves and walls are placed again in the very frame that shows it.
function whenShown(host,then){
 if(typeof ResizeObserver!=='function')return;
 const hidden=[...host.shadowRoot.querySelectorAll('.sh')].filter(el=>!el.clientWidth);if(!hidden.length)return;
 const waiting=new ResizeObserver(list=>{for(const entry of list)if(entry.contentRect.width){waiting.unobserve(entry.target);then();}});
 hidden.forEach(el=>waiting.observe(el));
}
// Opened answers: the name of a <details> is its summary in letters and digits, with a number when the same words come twice.
const answerNames=texts=>{const n={};return texts.map(text=>{const name=text.replace(/<[^>]+>|&#?\w+;/g,'').replace(/[^\p{L}\p{N}]/gu,'');n[name]=(n[name]||0)+1;return name+(n[name]>1?n[name]:'');});};
const reopen=html=>{const open=recall('answers');if(!open?.length)return html;const names=answerNames([...html.matchAll(/<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>/g)].map(m=>m[1]));let i=0;return html.replace(/<details([^>]*)>(?=\s*<summary)/g,(tag,rest)=>open.includes(names[i++])&&!/\sopen\b/.test(rest)?`<details${rest} open>`:tag);};
const calm=()=>!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function jump(root,id,smooth){
 const part=root.querySelector('.surface:not([hidden]) #sh-'+id)||root.querySelector('#sh-'+id);if(!part)return;
 part.scrollIntoView({block:'start',behavior:!smooth||calm()?'auto':'smooth'});
}
// Links: the site's own link guard stops their clicks before they reach the shop, so this listens on the document, as the gift guide does (design2.js, xgJump).
let watching=false,moved=false,wantedPart=null;   // wantedPart: the part an address such as #mugs asked for; aimed at again when the page is drawn again with live prices, until the visitor moves
function watchLinks(){
 if(watching)return;watching=true;
 document.addEventListener('click',event=>{
  const link=(event.composedPath?.()||[]).find(n=>n?.tagName==='A'&&(n.dataset.shJump||n.dataset.shGo)),host=link?.getRootNode?.()?.host;if(!host)return;
  const count=step=>{try{host.funnel?.count?.(step,host.shBase);}catch{}};
  if(link.dataset.shJump){event.preventDefault();event.stopPropagation();count('way-'+link.dataset.shJump);jump(host.shadowRoot,link.dataset.shJump,true);return;}
  count('tap-'+link.dataset.shGo);
 },true);
 for(const type of ['wheel','touchmove','keydown','click'])document.addEventListener(type,()=>{moved=true;},{capture:true,passive:true});
}

// Shelves and opened answers are noted, the arrows of a shelf move it: the same for every shop, so once per element.
function watchChoices(root){
 root.addEventListener('scroll',event=>{const rail=event.target?.dataset?.shRail;if(!rail)return;const rails=recall('rails')||(memory().rails={});rails[rail]=event.target.scrollLeft;clearTimeout(railTimer);railTimer=setTimeout(()=>remember('rails',rails),200);},{capture:true,passive:true});
 root.addEventListener('toggle',event=>{
  const shop=event.target?.tagName==='DETAILS'&&event.target.closest('.sh');if(!shop||!event.target.isConnected)return;
  const all=[...shop.querySelectorAll('details')].filter(d=>d.querySelector(':scope>summary')),names=answerNames(all.map(d=>d.querySelector(':scope>summary').textContent)),open=new Set(recall('answers')||[]);
  all.forEach((d,i)=>{if(d.open)open.add(names[i]);else open.delete(names[i]);});remember('answers',[...open]);
 },true);
 root.addEventListener('click',event=>{
  const step=event.target.closest?.('[data-sh-step]');if(!step)return;
  const [rid,way]=step.dataset.shStep.split(':'),rail=step.closest('.sh-shelf')?.querySelector('[data-sh-rail]');if(!rail||rail.dataset.shRail!==rid)return;
  rail.scrollBy({left:Number(way)*rail.clientWidth*.8,behavior:calm()?'auto':'smooth'});
 });
}

// shop({...}) turns a shop file's parts into what design2.js asks for.
//  id      one of SHOPS          text  {en:{title:[a,b],seoTitle,seoText,questions:[[q,a]…],…},de:{…}}
//  css     the shop's own styles, every rule under its root class .sh-<id>
//  items   k => products in the order of the page, for the list search engines read
//  body    k => the page between the bar and the footer (hero first)
//  jumps   ids that an address may open directly (#mugs opens the part with id sh-mugs)
//  start   (host,root,count) => listeners, once per element      paint  (host,root) => after every drawing
export function shop({id,text,css='',items=()=>[],body,jumps=[],start,paint}){
 const slug=placeOf(id).slug,base='/category/'+slug,
  // robots.txt closes /de/ to search engines; /category/berlin-poster is the German address they may read, so it is the main address of the German Posters shop.
  german=id==='posters'?'/category/berlin-poster':'/de'+base;let known=[];
 const seo=de=>{const t=text[de?'de':'en'];return {title:t.seoTitle,description:t.seoText,canonical:SITE+(de?german:base),en:SITE+base,de:SITE+german};};
 const make=(host,model,skeleton,tools)=>context(id,text,host,model,skeleton,tools);
 const structured=(host,model,de)=>{
  const t=text[de?'de':'en'],about=seo(de),list=known.length?known:[],name=placeOf(id)[de?'de':'en'];
  return {'@context':'https://schema.org','@graph':[
   {'@type':'CollectionPage','@id':about.canonical+'#page',url:about.canonical,name:t.title.join(t.title[0].endsWith('-')?'':' '),description:about.description,inLanguage:de?'de':'en',mainEntity:{'@id':about.canonical+'#list'},breadcrumb:{'@id':about.canonical+'#path'}},
   {'@type':'BreadcrumbList','@id':about.canonical+'#path',itemListElement:[{'@type':'ListItem',position:1,name:COMMON[de?'de':'en'].store,item:SITE+(de?'/de':'')+'/category/all-products'},{'@type':'ListItem',position:2,name,item:about.canonical}]},
   {'@type':'ItemList','@id':about.canonical+'#list',numberOfItems:list.length,itemListElement:list.map((p,i)=>{const v=host.d2product(p);return {'@type':'ListItem',position:i+1,name:v.name,url:plainUrl(v.productUrl)};})},
   ...(t.questions?.length?[{'@type':'FAQPage','@id':about.canonical+'#faq',inLanguage:de?'de':'en',mainEntity:t.questions.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}]:[])
  ]};
 };
 const place=host=>{placeRails(host);paint?.(host,host.shadowRoot);if(wantedPart&&!moved&&Date.now()<wantedPart.until)jump(host.shadowRoot,wantedPart.id,false);};
 const page=(host,model,skeleton,tools)=>{
  const k=make(host,model,skeleton,tools),seen=new Set();
  known=(items(k)||[]).filter(p=>p&&!seen.has(p.id)&&seen.add(p.id));
  const html=reopen(body(k));
  if(typeof setTimeout==='function'&&host.shadowRoot)setTimeout(()=>{place(host);whenShown(host,()=>place(host));},0);
  return `<style>${KIT}${css}</style><div class="sh sh-${id} bw-raw" lang="${k.l}">${html}${host.credits?host.credits():''}</div>`;
 };
 const bind=(host,tools)=>{
  host.shAsset=tools.asset;host.shBase=base;watchLinks();
  if(!host.shadowRoot)return;
  const root=host.shadowRoot,count=step=>{try{host.funnel?.count?.(step,host.shBase);}catch{}};
  if(!host.shBound){host.shBound=new Set();watchChoices(root);}
  if(host.shBound.has(id))return;host.shBound.add(id);   // the listeners of a shop: once per element
  start?.(host,root,count);
  // A link such as #mugs opens the page at that part, on a first visit only: the place on the page after Back or Wix's second build belongs to page-place.js.
  const wanted=(location.hash||'').replace(/^#(?:sh-)?/,'');
  if(jumps.includes(wanted)&&!moved&&!history.state?.wobList&&(performance.getEntriesByType?.('navigation')[0]?.type||'navigate')==='navigate'){wantedPart=wantedPart||{id:wanted,until:Date.now()+12000};setTimeout(()=>{if(!moved)jump(root,wanted,false);},400);}
 };
 return {seo,structured,page,bind};
}

const KIT=`
.sh{--pine:#072f1e;--leafy:#1B5E20;--gold:#ffe500;--sheet:#f9f6ec;--ground:var(--sheet);--ink:var(--pine);--accent:var(--leafy);background:var(--ground);color:var(--ink);font:400 17px/1.5 'Space Grotesk','Space Grotesk Fallback',sans-serif}
.sh a{color:inherit}.sh img{display:block;max-width:100%}.sh p,.sh ul,.sh ol,.sh figure{margin:0}.sh ul,.sh ol{padding:0;list-style:none}
.surface:has(>.sh){padding-bottom:0}
.skeleton .sh a,.skeleton .sh button,.skeleton .sh summary{pointer-events:auto;cursor:pointer}
.sh .sh-h1,.sh .sh-h2{margin:0;font-family:var(--head);font-weight:400;font-style:normal;letter-spacing:0;text-wrap:balance}
.sh .sh-h1 em,.sh .sh-h2 em{display:inline-block;font-style:normal;transform:skewX(-9deg);transform-origin:0 100%}
.sh .sh-h1{font-size:clamp(36px,11.03vw,48px);line-height:1.02}.sh .sh-h2{font-size:36px;line-height:1.06}.sh .sh-h2 em{color:var(--accent)}
.sh .sh-lead{max-width:26em;font-size:16px;line-height:23px}.sh .sh-text{max-width:34em;margin-top:12px}
.sh.sh .d2-ship{display:block;margin:0;font:500 13px/1.3 'Space Grotesk','Space Grotesk Fallback',sans-serif;color:inherit;letter-spacing:0;text-transform:none;white-space:normal}
.sh-crumbs{display:flex;gap:7px;align-items:center;font-size:13px;line-height:18px}.sh-crumbs a{position:relative;text-decoration:underline;text-underline-offset:3px}.sh-crumbs a::after{content:'';position:absolute;inset:-13px -8px}
.sh-hero{position:relative;overflow:hidden;min-height:calc(min(100lvh,900px) - 84px)}
@supports(-webkit-touch-callout:none){.sh-hero{min-height:calc(min(100lvh + 72px,900px) - 84px)}}
.sh-part{padding:46px 0 50px;scroll-margin-top:105px}
.sh .sh-go{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 24px;border:0;border-radius:4px;background:var(--pine);color:var(--sheet);font:700 17px/1.1 'Space Grotesk','Space Grotesk Fallback',sans-serif;text-decoration:none;cursor:pointer}
.sh a,.sh button,.sh summary,.sh [tabindex]{scroll-margin-top:112px}
.sh a:focus-visible,.sh button:focus-visible,.sh summary:focus-visible,.sh [tabindex]:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.sh-shelf{position:relative}.sh .sh-rail{display:flex;gap:16px;margin:0 -16px;padding:4px 16px 10px;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x proximity;scroll-padding:0 16px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.sh .sh-rail::-webkit-scrollbar{display:none}.sh-rail>li{flex:none;scroll-snap-align:start}
.sh-steps-nav{display:none}
.sh-faq .wrap>div{margin-top:16px;border-bottom:1px solid rgba(7,47,30,.3)}.sh-faq details{border-top:1px solid rgba(7,47,30,.3)}
.sh-faq summary{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:58px;padding:10px 0;font:700 17px/1.3 'Space Grotesk','Space Grotesk Fallback',sans-serif;color:inherit;cursor:pointer;list-style:none}.sh-faq summary::-webkit-details-marker{display:none}
.sh-faq summary::after{content:''!important;position:static;flex:none;width:10px;height:10px;margin:-4px 4px 0 0;border:solid currentColor;border-width:0 2.5px 2.5px 0;transform:rotate(45deg)}.sh-faq details[open] summary::after{margin-top:6px;transform:rotate(225deg)}
.sh-faq details p{max-width:42em;padding:0 28px 20px 0;font-size:16.5px}
.sh .bw-proof-cell:only-child{grid-column:1/-1}
.sh .bw-proof-home{display:grid;max-width:1280px;margin:0 auto;padding:0 16px}
.sh .bw-proof-cell{display:block;padding:18px 0 20px;border-bottom:1px solid rgba(7,47,30,.3);text-decoration:none}
.sh .bw-proof-cell b{display:flex;align-items:center;gap:8px;font:400 28px/1.1 var(--head)}.sh .bw-proof-star{color:#c98a00;font-size:24px;line-height:1}
.sh .bw-proof-cell>span{display:block;margin-top:4px;font-size:16px;line-height:1.4;text-wrap:balance}.sh .bw-proof-cell i{display:inline-block;margin-top:6px;font-style:normal;font-weight:700;font-size:16px;text-decoration:underline;text-decoration-color:var(--leafy);text-decoration-thickness:2px;text-underline-offset:5px}
.sh .bw-shop-trust ul{justify-content:center;border:0;background:none;padding:4px 16px;column-gap:18px}.sh .bw-shop-trust li{font-size:13px}.sh .bw-shop-trust li+li::before{content:none}.sh .bw-shop-trust details a{display:inline-block;padding:12px 0}
.sh-more{background:#0c3f2e;color:#f9f6ec;padding:34px 0 34px;box-shadow:1px 0 0 #0c3f2e}.sh-more p{font-size:16px}.sh-more .wrap>div{display:grid;grid-template-columns:repeat(2,max-content);gap:2px clamp(20px,8vw,34px);margin-top:6px}
.sh-more .wrap>div a{display:flex;align-items:center;min-height:48px;font:400 clamp(24px,7.6vw,30px)/1 var(--head);color:var(--gold);text-decoration:none}.sh-more .wrap>div a:hover{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}
.sh-more .sh-guide{margin-top:10px}.sh-guide a{display:inline-flex;align-items:center;min-height:44px;font-weight:700;text-underline-offset:5px;text-decoration-thickness:2px}.sh-more a:focus-visible{outline-color:#fff}
@media(max-width:359px){.sh .sh-h2{font-size:32px}}
@media(min-width:741px){
.sh{font-size:18px}.sh-hero{min-height:0}.sh .sh-h1{font-size:clamp(46px,5.9vw,84px)}.sh .sh-h2{font-size:clamp(44px,4.6vw,60px)}.sh .sh-lead{font-size:19px;line-height:1.5}.sh .sh-text{margin-top:18px;font-size:19px}
.sh-part{padding:84px 0 88px;scroll-margin-top:62px}
.sh .sh-rail{margin:0;padding:4px 0 10px;scroll-padding:0;gap:26px}
.sh-steps-nav{display:flex;gap:10px;justify-content:flex-end;margin-top:14px}.sh-steps-nav button{display:grid;place-items:center;width:46px;height:46px;padding:0;border:2px solid currentColor;border-radius:50%;background:none;color:inherit;cursor:pointer}.sh-steps-nav button:first-child svg{transform:rotate(180deg)}.sh-steps-nav button:hover{background:rgba(127,127,127,.18)}
.sh .bw-proof-home{grid-template-columns:repeat(2,minmax(0,1fr));gap:0 60px;padding:0 32px}.sh .bw-proof-cell{border-top:1px solid rgba(7,47,30,.3);padding:24px 0 26px}.sh .bw-proof-cell b{font-size:34px}
.sh-faq .wrap{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr);gap:0 60px}.sh-faq .wrap>div{margin-top:0}
.sh-more .wrap>div a{font-size:40px;min-height:56px}.sh-more .wrap>div{display:flex;flex-wrap:wrap;gap:4px 44px}
}
`;
