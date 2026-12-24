// /reels (24 Dec 2026, Yusuf: "Hazırla"): the page a viewer lands on after a reel. Lives on /category/berlin-reels-collection; walkofberlin.com/reels leads here.
// The visitor taps the cover of the reel they watched and sees the products of its end card, then the free 1928 preview, then the four prints made from a reel.
// Loaded only on this page (design2.js, d2reels). Data: data/reels-page.json, written by the reels data builder from published reels only.
// Every product link carries utm_source=reels and utm_content=<entry>.<reel>, so a paid order names the reel in its cart source (cart-source.js) without any storage on the device.
import {sourceLabel} from './cart-source.js?v=reels-page-20261224-v1';
export const BASE='/category/berlin-reels-collection';
const TEXT={
 en:{title:'Seen it in my reel?',text:'Tap the reel you watched. The prints and clothes that go with it are right below.',prev:'Earlier covers',next:'More covers',pick:'Choose a reel',newest:'Newest',
  street:'And your own street?',streetText:'Type a Berlin address and see it from the air, around 1928 and today. The preview is free.',streetCta:'Enter an address',streetAlt:'Aerial print of a Berlin street around 1928 with the same place today below it',
  made:'Four reels I turned into prints',madeText:'The tram map, the ghost stations, the Berlin-Uhr and the treehouse by the Wall.',all:'All posters'},
 de:{title:'In meinem Reel gesehen?',text:'Tippe auf das Reel, das du gesehen hast. Drucke und Kleidung dazu findest du direkt darunter.',prev:'Vorherige Cover',next:'Weitere Cover',pick:'Reel auswählen',newest:'Neu',
  street:'Und deine eigene Straße?',streetText:'Gib eine Berliner Adresse ein und sieh sie aus der Luft, um 1928 und heute. Die Vorschau ist kostenlos.',streetCta:'Adresse eingeben',streetAlt:'Luftbild-Druck einer Berliner Straße um 1928, darunter derselbe Ort heute',
  made:'Vier Reels, aus denen ich Drucke gemacht habe',madeText:'Der Straßenbahnplan, die Geisterbahnhöfe, die Berlin-Uhr und das Baumhaus an der Mauer.',all:'Alle Poster'}
};
const MADE_SLUGS=['berlin-tram-map-and-wall-art-print-berlin-reels-collection','ghost-stations-berlin-art-print-berlin-reels-collection','berlin-uhr-art-print-berlin-reels-collection','osman-kalın-s-treehouse-berlin-art-print-berlin-reels-collection'];
const STREET_URL='https://www.walkofberlin.com/product-page/your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm';
// How the visitor came: the short address sets utm_source=reels, the referrer still tells a tapped Facebook link from an address typed off the screen.
export function entryLabel(search='',referrer=''){
 const label=sourceLabel(search,referrer);
 if(label!=='reels')return label;
 const from=sourceLabel('',referrer);
 return from==='direct'?'typed':from;
}
const short=id=>String(id).replace(/^(open-the-map|name-check|line-logic|from-above|building-decoder|through-time|claim-court|street-check|same-spot|still-moving)-\d+-/,'').slice(0,20).replace(/-+$/,'');
export function tagged(href,entry,where){
 try{const u=new URL(href);u.searchParams.set('utm_source','reels');u.searchParams.set('utm_medium','store');u.searchParams.set('utm_campaign','reels-page');u.searchParams.set('utm_content',(entry.slice(0,10)+'.'+short(where)).slice(0,32));return u.href;}catch{return href;}
}
const arrow=(dir,label)=>`<button type="button" class="rp-nav" data-reel-scroll="${dir}" aria-label="${label}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${dir<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7'}"/></svg></button>`;
export function usable(data){return (Array.isArray(data?.reels)?data.reels:[]).filter(r=>/^[a-z0-9-]{2,40}$/.test(r?.id||'')&&r.title&&/^reels\/[a-z0-9-]+\.webp$/.test(r.cover||'')&&Array.isArray(r.products)&&r.products.length);}
const dayText=(iso,de)=>{try{return new Intl.DateTimeFormat(de?'de-DE':'en-GB',{day:'numeric',month:'long',timeZone:'Europe/Berlin'}).format(new Date(iso));}catch{return '';}};
export function page(host,model,skeleton,data,{esc,asset}){
 const de=host.campaignGerman(),t=TEXT[de?'de':'en'],entry=entryLabel(location.search,document.referrer),find=id=>model?.products?.find(p=>p.id===id);
 const card=(product,where)=>{const p={...product,productUrl:tagged(product.productUrl,entry,where),imageFit:product.imageFit||'contain'};return skeleton||host.d2Loading?host.skeletonCard(p):host.card(p);};
 // A reel whose products are all gone from the shop is not offered.
 const reels=usable(data).map(r=>({...r,items:r.products.map(find).filter(Boolean)})).filter(r=>r.items.length);
 const wanted=host.reelPick||decodeURIComponent(location.hash.slice(1)),picked=reels.find(r=>r.id===wanted||short(r.id)===wanted)||reels[0];
 const tabs=reels.map((r,i)=>`<button type="button" role="tab" id="rp-t-${r.id}" aria-controls="rp-p-${r.id}" aria-selected="${r===picked}" tabindex="${r===picked?0:-1}" data-reel="${r.id}"><img src="${esc(asset('assets/'+r.cover))}" alt="${esc(r.title)}" width="360" height="640" decoding="async"${i>4?' loading="lazy"':''}>${i?'':`<span>${esc(t.newest)}</span>`}</button>`).join('');
 const panels=reels.map(r=>`<section class="wrap rp-panel" role="tabpanel" id="rp-p-${r.id}" aria-labelledby="rp-t-${r.id}" data-reel-panel="${r.id}"${r===picked?'':' hidden'}><div class="grid category-grid d2-grid"><div class="rp-story bw-raw"><time datetime="${esc(r.date)}">${esc(dayText(r.date,de))}</time><h2 lang="en">${esc(r.title)}</h2></div><div class="rp-row">${r.items.map(p=>card(p,r.id)).join('')}</div></div></section>`).join('');
 const bySlug=s=>model?.products?.find(p=>{try{return decodeURIComponent(new URL(p.productUrl).pathname).normalize('NFC').endsWith('/product-page/'+s.normalize('NFC'));}catch{return false;}});
 const made=MADE_SLUGS.map(bySlug).filter(Boolean),street=new URL(host.d2href(STREET_URL));street.searchParams.set('more','1');
 const streetBox=`<section class="rp-street"><div class="wrap rp-street-in bw-raw"><img src="${esc(asset('assets/lcp-20261101/ys-sample-'+(de?'de-':'')+'800.webp'))}" alt="${esc(t.streetAlt)}" width="600" height="800" loading="lazy" decoding="async"><div><h2>${esc(t.street)}</h2><p>${esc(t.streetText)}</p><a class="rp-cta" data-reel-street href="${esc(tagged(street.href,entry,'street-1928'))}">${esc(t.streetCta)}</a></div></div></section>`;
 const madeBox=made.length?`<section class="wrap rp-made"><div class="rp-head bw-raw"><div><h2>${esc(t.made)}</h2><p>${esc(t.madeText)}</p></div><a href="${esc(host.storeHref('print'))}">${esc(t.all)} →</a></div><div class="grid category-grid d2-grid">${made.map(p=>card(p,'reel-print')).join('')}</div></section>`:'';
 return `<style>${CSS}</style><div class="rp" lang="${de?'de':'en'}"><section class="rp-hero"><div class="wrap bw-raw"><h1 class="lead">${esc(t.title)}</h1><p>${esc(t.text)}</p></div>${tabs?`<div class="rp-box" data-at="start"><div class="rp-strip" role="tablist" aria-label="${esc(t.pick)}">${tabs}</div>${arrow(-1,t.prev)}${arrow(1,t.next)}</div>`:'<div class="rp-strip" aria-hidden="true">'+'<i></i>'.repeat(6)+'</div>'}</section>${panels}${host.bwShopTrustBar(de)}${streetBox}${madeBox}${host.credits?host.credits():''}</div>`;
}
// The covers show third-party pictures: every reel's source page is linked from the store's own "Image credits" item, the last line of the page (Yusuf, 24 Dec 2026).
export function credits(data,de,esc){
 const links=usable(data).filter(r=>r.credits).map(r=>`<a href="https://www.walkofberlin.com/sources?post=${encodeURIComponent(r.credits)}" lang="en">${esc(r.title.replace(/[.?!]+$/,''))}</a>`);
 return links.length?`<p data-reel-credits>${de?'Bilder der Reels':'Pictures in the reels'}: ${links.join(' · ')}</p>`:'';
}
// One listener per element: tapping a cover swaps the panel in place (no redraw, no navigation), arrow keys move along the strip. host.reelPick keeps the choice across a redraw.
export function bind(host){
 if(host.reelsBound)return;host.reelsBound=true;
 const count=step=>{try{host.funnel?.count?.(step,BASE);}catch{}};
 count('entry-'+entryLabel(location.search,document.referrer).replace(/[^a-z0-9-]+/g,'-').slice(0,24));
 const root=host.shadowRoot;
 const pick=(tab,focus)=>{
  const id=tab.dataset.reel;host.reelPick=id;count('reel-tap');
  for(const other of root.querySelectorAll('[data-reel]')){const on=other===tab;other.setAttribute('aria-selected',on);other.tabIndex=on?0:-1;}
  for(const panel of root.querySelectorAll('[data-reel-panel]'))panel.hidden=panel.dataset.reelPanel!==id;
  const still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,behavior=still?'auto':'smooth';
  const strip=tab.parentElement,left=tab.offsetLeft-strip.offsetLeft-(strip.clientWidth-tab.offsetWidth)/2;strip.scrollTo({left,behavior});
  if(focus)tab.focus({preventScroll:true});
  // On a short screen the products would stay below the fold: bring them up, but keep the covers in view.
  const top=root.querySelector(`[data-reel-panel="${id}"]`)?.getBoundingClientRect().top||0;if(top>innerHeight*.62)window.scrollBy({top:top-innerHeight*.5,behavior});
 };
 root.addEventListener('click',event=>{
  const tab=event.target.closest?.('[data-reel]');if(tab){pick(tab);return;}
  const nav=event.target.closest?.('[data-reel-scroll]');if(nav){const strip=nav.parentElement.querySelector('.rp-strip');strip.scrollBy({left:Number(nav.dataset.reelScroll)*strip.clientWidth*.7,behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return;}
  if(event.target.closest?.('[data-reel-street]'))count('street-tap');
  else if(event.target.closest?.('.rp .d2-card a[href]'))count('product-tap');
 });
 // An arrow stands only where there is something to scroll to; at the start it would cover the newest reel.
 root.addEventListener('scroll',event=>{const strip=event.target;if(!strip.matches?.('.rp-strip'))return;strip.parentElement.dataset.at=strip.scrollLeft<8?'start':strip.scrollLeft+strip.clientWidth>strip.scrollWidth-8?'end':'';},{capture:true,passive:true});
 root.addEventListener('keydown',event=>{
  const tab=event.target.closest?.('[data-reel]');if(!tab)return;
  const all=[...root.querySelectorAll('[data-reel]')],i=all.indexOf(tab),to={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:all.length-1}[event.key];
  if(to===undefined||!all[to])return;event.preventDefault();pick(all[to],true);
 });
}
const CSS=`
.rp-hero{background:#123D18;color:#FAFAF5;padding:34px 0 26px}
.rp-hero h1.lead{margin:0 0 10px;color:#FAFAF5;font:400 clamp(34px,5vw,56px)/1.05 'DM Serif Display',Georgia,serif;letter-spacing:-.01em;max-width:none}
.rp-hero p{margin:0;max-width:560px;font-size:17px;line-height:1.5;color:rgba(250,250,245,.9)}
.rp-strip{display:flex;gap:12px;overflow-x:auto;scrollbar-width:none;margin-top:22px;padding:5px max(24px,calc((100% - 1216px)/2)) 8px;scroll-padding-inline:24px}
.rp-strip::-webkit-scrollbar{display:none}
.rp-strip button,.rp-strip i{position:relative;flex:0 0 auto;width:132px;aspect-ratio:9/16;padding:0;border:0;border-radius:10px;overflow:hidden;background:#1d4d25;cursor:pointer;transition:opacity .2s,box-shadow .2s;opacity:.68}
.rp-strip img{display:block;width:100%;height:100%;object-fit:cover}
.rp-strip span{position:absolute;left:0;bottom:0;right:0;padding:5px 0;background:#FFE600;color:#123D18;font:600 13px/1.2 'Space Grotesk',Arial,sans-serif;text-align:center}
.rp-strip button:hover{opacity:1}
.rp-strip button[aria-selected=true]{opacity:1;box-shadow:0 0 0 4px #FFE600}
.rp-strip button:focus-visible{outline:3px solid #fff;outline-offset:4px;opacity:1}
.rp-panel{padding-top:30px;padding-bottom:36px}.rp-panel[hidden]{display:none}
.rp-row{display:contents}
.rp-story{display:flex;flex-direction:column;align-items:flex-start;gap:12px;min-width:0;border-top:3px solid #123D18;padding-top:14px}
.rp-story time{font-size:14px;color:#5A6455}
.rp-story h2{margin:0;font:400 clamp(23px,2.5vw,33px)/1.14 'DM Serif Display',Georgia,serif;color:#123D18;overflow-wrap:break-word;hyphens:manual}
:host([design2]) .rp-row .d2-color-options{display:none}
:host([design2]) .rp-row .d2-card .product-name{overflow-wrap:break-word}
.rp-box{position:relative}.rp-nav{position:absolute;top:50%;margin-top:-10px;width:46px;height:46px;border:0;border-radius:50%;background:#FAFAF5;color:#123D18;display:none;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35)}.rp-nav[data-reel-scroll="-1"]{left:16px}.rp-nav[data-reel-scroll="1"]{right:16px}.rp-box[data-at=start] [data-reel-scroll="-1"],.rp-box[data-at=end] [data-reel-scroll="1"]{visibility:hidden}.rp-nav:hover{background:#FFE600}.rp-nav:focus-visible{outline:3px solid #fff;outline-offset:3px}
@media(hover:hover) and (min-width:741px){.rp-nav{display:inline-flex}}
.rp-street{background:#123D18;color:#FAFAF5;margin:36px 0 0}
.rp-street-in{display:grid;grid-template-columns:minmax(0,330px) minmax(0,480px);justify-content:center;gap:72px;align-items:center;padding-top:44px;padding-bottom:44px}
.rp-street img{display:block;width:100%;height:auto;background:#fff}
.rp-street h2,.rp-head h2{margin:0;font:400 clamp(28px,3.6vw,42px)/1.1 'DM Serif Display',Georgia,serif}
.rp-street h2{color:#FAFAF5}.rp-street p{margin:12px 0 22px;max-width:480px;font-size:17px;line-height:1.5}
.rp a.rp-cta{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 26px;border-radius:6px;background:#FFE600;color:#123D18;font:600 17px/1.2 'Space Grotesk',Arial,sans-serif;text-decoration:none}
.rp a.rp-cta:hover{background:#fff}.rp a.rp-cta:focus-visible{outline:3px solid #fff;outline-offset:3px}
.rp-made{padding-top:46px;padding-bottom:40px}
.rp-head{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:22px}.rp-head h2{color:#123D18}.rp-head p{margin:8px 0 0;color:#42523d}
.rp-head a{white-space:nowrap;font-weight:600;min-height:44px;display:inline-flex;align-items:center}
@media(max-width:1100px) and (min-width:741px){:host([design2]) .rp-panel .d2-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:24px 16px}}
@media(max-width:740px){.rp-hero{padding:18px 0 12px}.rp-hero h1.lead{font-size:32px;margin-bottom:6px}.rp-hero p{font-size:16px;line-height:1.4}.rp-strip{gap:10px;margin-top:12px;padding-inline:16px;scroll-padding-inline:16px}.rp-strip button,.rp-strip i{width:104px}
.rp-panel{padding-top:16px;padding-bottom:12px}:host([design2]) .rp-panel .d2-grid{display:flex;flex-wrap:wrap;gap:0}.rp-story{flex:0 0 100%;gap:2px;border-top:0;padding-top:0}.rp-story h2{font-size:26px}.rp-row{flex:0 0 calc(100% + 32px);margin:14px -16px 0;padding:0 16px 4px;display:flex;gap:12px;overflow-x:auto;scrollbar-width:none;scroll-snap-type:x proximity;scroll-padding-inline:16px}.rp-row::-webkit-scrollbar{display:none}.rp-row>*{flex:0 0 min(172px,44vw);scroll-snap-align:start}:host([design2]) .rp-row .d2-card .product-name{font-size:17px}.rp-street{margin-top:24px}.rp-street-in{grid-template-columns:124px minmax(0,1fr);gap:18px;padding-top:28px;padding-bottom:28px}.rp-street h2{font-size:26px}.rp-street p{font-size:16px;line-height:1.4;margin:8px 0 14px}.rp a.rp-cta{padding:0 18px;font-size:16px}.rp-head{display:block}.rp-made{padding-top:34px}}
@media(max-width:340px){:host([design2]) .rp-row .d2-card .product-name{font-size:15px}:host([design2]) .rp .d2-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){.rp-strip button{transition:none}}
`;
