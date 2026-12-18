import {readStoreJson,shareSuccessful} from './store-data.js';
import {designCards,designName,qualityOf,mergeDesignReviews} from './tshirt-designs.js?v=all-pages2-20261130-v1';
import {berlinParts,estimate,dateRange,crossFormats,extrasAllowedFor,RELEASE_1928_AT} from './delivery-engine.mjs?v=posterflow-de-20261217-v1';
export const STORE_EXTRAS=true;
export const extrasEnabled=()=>STORE_EXTRAS||new URLSearchParams(location.search).get('storeExtras')==='1';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let routes,formats,reviewConfig;
export const loadExtras=shareSuccessful(async ()=>{
 const files=['delivery-routes.json','cross-format.json','reviews-config.json'];
 [routes,formats,reviewConfig]=await Promise.all(files.map(file=>readStoreJson(new URL('data/'+file+'?v=reviews-live-20261116-v1',import.meta.url))));
});
export const prepareExtras=extrasEnabled()?loadExtras():Promise.resolve();
prepareExtras.catch(()=>{});
const css=`[data-rw-delivery]~.delivery{display:none}.rw-delivery{margin:16px 0;padding:18px;border:1px solid #c9d6c7;border-radius:6px;background:#f1f5ed;color:#123d18}.rw-delivery p{margin:5px 0;font-size:13px}.rw-delivery strong{display:block;font-size:19px;line-height:1.4}.rw-christmas{color:#1b5e20;font-weight:600}.rw-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:16px;border-top:1px solid #ccd6c8;padding-top:12px}.rw-tile{font-size:11px;text-align:center;line-height:1.4}.rw-tile svg{display:block;margin:0 auto 5px;width:22px;height:22px}.rw-cross{margin:22px 0;padding-top:16px;border-top:1px solid #d5d9cf}.rw-cross h2{font:500 22px Fraunces,Georgia,serif;margin:0 0 10px}.rw-cross a{display:flex;align-items:center;gap:12px;margin:8px 0;color:#123d18;min-height:66px}.rw-cross-price{display:block;font-size:12px;margin-top:4px}.rw-cross img{width:58px;height:70px;object-fit:contain;background:#f3f1e8}.rw-reviews{clear:both;padding:36px 0;margin:20px 0;border-top:1px solid #c9d6c7}.rw-reviews h2{font:500 32px Fraunces,Georgia,serif}.rw-reviews form{max-width:560px;display:grid;gap:15px;margin-top:20px}.rw-reviews label{display:grid;gap:6px;font-size:14px}.rw-reviews input:not([type=checkbox]):not([type=radio]),.rw-reviews textarea,.rw-reviews select{width:100%;box-sizing:border-box;font:inherit;padding:12px;border:1px solid #82917e;background-color:#fff;color:#212121;min-height:44px;border-radius:3px}.rw-reviews select{color:#123d18;border-color:#789078;border-radius:2px}.rw-reviews input[type=file]{font-size:12px}.rw-reviews textarea{min-height:96px}.rw-reviews .rw-check{display:flex;align-items:flex-start;font-size:12px;line-height:1.5}.rw-check input{margin:4px 8px 0 0;flex:0 0 auto}.rw-star-picker{border:0;margin:0;padding:0}.rw-star-picker legend{font-size:14px;padding:0;margin:0 0 6px}.rw-star-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.rw-reviews .rw-star-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:0;width:44px;height:44px;border:1px solid #c9d6c7;border-radius:6px;background:#fff;cursor:pointer;font-size:24px;line-height:1;color:#c5ccb8;transition:color .12s,border-color .12s,background .12s;user-select:none}.rw-reviews .rw-star-btn[data-on="1"]{color:#c98a00;border-color:#d8b458;background:#fdf8e7}.rw-star-btn input{position:absolute;opacity:0;width:1px;height:1px;margin:0;pointer-events:none}.rw-star-btn:has(input:focus-visible){outline:2px solid #123d18;outline-offset:2px}.rw-star-val{margin-left:6px;font-size:13px;font-weight:600;color:#123d18}.rw-invite-pill{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border:1px solid #b7ccb3;border-radius:6px;background:#f1f5ed;color:#123d18;font-size:13px;line-height:1.4}.rw-invite-switch{background:none;border:0;padding:0;color:#123d18;text-decoration:underline;cursor:pointer;font:inherit;font-size:12px}.rw-reviews details{max-width:700px;margin:14px 0}.rw-reviews summary{cursor:pointer;font-weight:600}.rw-reviews p{font-size:14px;line-height:1.6;max-width:720px}.rw-reviews article{padding:20px 0;border-top:1px solid #d5d9cf}.rw-review-photo{max-width:200px;max-height:240px;object-fit:contain}.rw-private-field{position:absolute;left:-10000px;width:1px;height:1px;overflow:hidden}.rw-stars{display:block;font-size:14px;color:#123d18;margin:12px 0}.rw-reward{display:block;font-size:12px}.rw-reviews [role=status]{min-height:24px}@media(max-width:600px){.rw-delivery{padding:14px}.rw-delivery strong{font-size:17px}.rw-tiles{gap:5px}.rw-tile{font-size:10px}.rw-reviews{padding:24px 0}.rw-reviews h2{font-size:27px}}`;
const icons={shipping:'<path d="M2 5h12v12H2zM14 10h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',made:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',secure:'<rect x="4" y="10" width="16" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 6v3"/>'};
function reviewProduct(store,p){if(['ys','ys-framed','ys-canvas'].includes(p.id)&&store.ysMod&&store.ys)return store.ysMod.ysProductId(store.ys);return p.wixProductId;}
// 1979 pages read the same configurator state as 1928 (store.ys / store.ysMod switch to the 1979 product on its page).
const STREET=/^ys(?:1979|house)?(?:-(?:framed|canvas))?$/,STREET_POSTER=/^ys(?:1979|house)?$/;
function selection(store,p){const s={...(store.posterChoices?.[p.wixProductId]||{})};if(store.ys&&STREET.test(p.id)&&store.ysMod){Object.assign(s,store.ysMod.ysChoices(store.ys),{format:store.ys.format||'poster',digital:store.ysMod.ysDigital(store.ys),homes:Number(store.ys.homesCount)>1});}return s;}
function deliveryHtml(store,p){const t=s=>esc(store.d2text(s)),s=selection(store,p),e=estimate(p,s,routes),de=store.campaignGerman();if(e.unsupported)return '';if(e.digital)return `<p class="rw-digital">${t(STREET_POSTER.test(p.id)?'Digital file · nothing is shipped. After payment, my system checks for new orders every two minutes and prepares your file. I email the download when it is ready; processing can take longer.':'Digital download after payment · no physical delivery.')}</p>`;if(e.expired)return `<p>${t('I will confirm the delivery estimate before printing.')}</p>`;
 const profile=p.id.startsWith('shirt-')?'44b6f79a-b246-4219-a43a-365fdbf917a1':STREET_POSTER.test(p.id)?(s.format==='framed'||s.format==='canvas'?'515d1f09-f233-4fd1-920a-c365ed2e8ddf':'f277153c-6055-48aa-9052-79fc84cd09f5'):/^ys(?:1979)?-/.test(p.id)?'515d1f09-f233-4fd1-920a-c365ed2e8ddf':p.id==='dein-berlin-2027'?'a42775b0-be4e-4ebc-995f-427efa385b3c':'e14f5be8-effd-4d3b-ab67-2a8c1a077754';
 const tiles=[...(routes.shippingProfiles[profile]?[['shipping',/^mug-/.test(p.id)?'Free shipping · Germany, UK & US':p.id==='dein-berlin-2027'?'Free shipping · Germany, EU & UK':STREET.test(p.id)||/^(shirt|hoodie|tote|baby-tee)-/.test(p.id)||e.route==='gelato-poster'||e.route==='gelato-metal'||e.route==='gelato-calendar'?'Free shipping · Germany, EU, UK & US':'Free shipping in Germany']]:[]),['made','Made to order'],['secure','Secure checkout']];
 // 16 Dec 2026 (Yusuf: "başka noel izi varsa siteden kaldıralım store işlerinden"): the Christmas lines under the delivery date end on 15 Dec.
 const xmasLines=berlinParts().date<='2026-12-15',festive=xmasLines&&(routes?.christmas?.year?berlinParts().date<=`${routes.christmas.year}-12-26`:false),xmas=xmasLines&&e.christmas;
 return `<div class="rw-delivery" data-route="${esc(e.route)}"><p>${t('Estimated delivery to Germany')}</p><strong>${esc(store.d2text('Arrives {range}').replace('{range}',dateRange(e.earliest,e.latest,de)))}</strong>${e.personal&&xmas?'':`<p class="rw-sub">${t(e.personal?'Estimate; I check every print first.':'Production and delivery included. Dates are estimates.')}</p>`}${xmas?`<p class="rw-christmas">✓ ${t(e.personal?'Before Christmas (estimate; I check every print first)':'Arrives before Christmas · estimated')}</p>`:festive?`<p class="rw-christmas-late">${t('Christmas delivery is no longer expected.')}</p>`:''}<div class="rw-tiles">${tiles.map(([i,label])=>`<span class="rw-tile"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${icons[i]}</svg>${t(label)}</span>`).join('')}</div></div>`;
}
const reviewsVisible=()=>['preview','live'].includes(reviewConfig?.mode);
function reviewsHtml(store,p){
 const apparel=Boolean(p&&(p.group==='apparel'&&p.apparelKind!=='tote')),de=store.campaignGerman?.();const t=s=>esc(store.d2text(s)),id=reviewProduct(store,p),state=store.rwReviewState?.[id],reviews=state?.reviews||[],inv=store.rwInvite?.productId===id?store.rwInvite:null,invActive=Boolean(inv&&!store.rwInviteManual),selRating=Number(store.rwPresetRating||(typeof window!=='undefined'?window.__bwReviewInvite?.rating:0)||0),invName=invActive?(inv.firstName||''):'';return `<section class="rw-reviews bw-raw" id="rw-reviews" data-review-product="${esc(id)}"><h2>${t('Product reviews')}</h2><div data-review-list>${state?.error?`<p>${t('Reviews are temporarily unavailable.')}</p>`:!reviews.length?`<p>${t('No product reviews yet.')}</p>`:reviews.map(r=>`<article><strong>${esc(r.name)}</strong> · <span aria-label="${esc(r.rating)} / 5">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</span>${r.verified?`<small> · ${t('Verified buyer')}</small>`:''}<p>${esc(r.text)}</p>${r.photoUrl?`<img class="rw-review-photo" src="${esc(r.photoUrl)}" alt="${t('Review photo')}" loading="lazy">`:''}${r.rewarded?`<small class="rw-reward">${t('Received a €5 voucher for the photo')}</small>`:''}</article>`).join('')}</div><p>${t('A photo of the product earns a €5 voucher after approval, at any rating. These reviews are marked. One discount per order; cannot be combined.')}</p><details><summary>${t('Write a review')}</summary><form data-rw-review><fieldset class="rw-star-picker"><legend>${t('Rating')}</legend><div class="rw-star-row">${[1,2,3,4,5].map(n=>`<label class="rw-star-btn" data-star="${n}" data-on="${selRating>=n?'1':'0'}"><input type="radio" name="rating" value="${n}"${selRating===n?' checked':''} required aria-label="${n} / 5"><span aria-hidden="true">★</span></label>`).join('')}<span class="rw-star-val" data-rw-star-val>${selRating?`${selRating} / 5`:t('Tap a star')}</span></div></fieldset><label>${t('Your review')}<textarea name="text" required minlength="10" maxlength="3000" placeholder="${apparel?esc(de?'Wie sitzt das Teil? Was hältst du vom Stoff und vom Druck?':'How does it fit? What do you think of the fabric and the print?'):t('A sentence or two is plenty — how did the paper, colours or delivery feel?')}"></textarea></label><label>${apparel?esc(de?'Optionales Foto vom Stoff oder Druck · bis 5 MB · 5 € Gutschein nach Freigabe':'Optional photo of the fabric or print · up to 5 MB · €5 voucher after approval'):t('Optional photo (+€5 voucher after approval) · on the wall, on a table or in hand · up to 5 MB')}<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label><label class="rw-check" data-rw-photo-consent hidden><input type="checkbox" name="photoConsent">${t('If I add a photo, it is mine and I allow Yusuf to display it with this review on Walk of Berlin. This non-exclusive permission covers resizing for the review, not ads. I have permission from any identifiable people. I can withdraw permission at info@walkofberlin.com.')}</label><label>${t('Your name')}<input name="name" required maxlength="80" autocomplete="name" value="${esc(invName)}"></label><div class="rw-invite-pill" data-rw-invite-pill${invActive?'':' hidden'}><span>${esc(store.d2text('Order #{order} recognised · your email is linked privately').replace('{order}',inv?.orderNumber||''))}</span><button type="button" class="rw-invite-switch" data-rw-use-email>${t('Use another email')}</button></div><label data-rw-email-wrap${invActive?' hidden':''}>${t('Order email (kept private)')}<input type="email" name="email"${invActive?' disabled':' required'} maxlength="254" autocomplete="email"></label><label class="rw-check"><input type="checkbox" name="experience" required>${t('I wrote this review from my own experience.')}</label><label class="rw-private-field" aria-hidden="true">${t('Leave this field empty')}<input name="website" tabindex="-1" autocomplete="off"></label><button class="primary" type="submit">${t('Submit for approval')}</button><p role="status" aria-live="polite" data-rw-status></p></form></details><details><summary>${t('How I check reviews')}</summary><p>${t('I match the order email to a paid Wix order containing this exact product. Only a match receives the verified buyer label. I check positive and negative reviews by the same rules: real experience, no spam, abuse or private details. An unmatched review can appear without that label.')}</p></details><details><summary>${t('Privacy for reviews')}</summary><p>${t('I store your name, rating, review, optional photo, email and order-match result to check and publish your review and manage any voucher. Your email and order details stay private. Ask info@walkofberlin.com for access or deletion. No newsletter signup.')}</p><p><a href="${store.campaignGerman()?'https://walkofberlin.com/de/privacy-policy':'https://walkofberlin.com/privacy-policy'}#bw-product-reviews-privacy-addendum" target="_blank" rel="noopener">${t('Privacy Policy')}</a></p></details></section>`;}
export function installExtras(Store){if(!extrasEnabled())return;const P=Store.prototype,render=P.render,disconnect=P.disconnectedCallback;
 P.rwRefreshDelivery=function(){const root=this.shadowRoot,p=this.model?.products.find(p=>p.wixProductId===this.productViewId());if(!p||!routes||!extrasAllowedFor(p))return;const button=root.querySelector('[data-ys-add],[data-cal-add],[data-sg-add],.buy-row'),anchor=button?.matches('.buy-row')?button:button?.closest('.buy-row')||button;if(!anchor)return;let box=root.querySelector('[data-rw-delivery]');if(!box){box=document.createElement('div');box.dataset.rwDelivery='';box.className='bw-raw';anchor.after(box);}const html=deliveryHtml(this,p);if(box.innerHTML!==html)box.innerHTML=html;
 if(STREET.test(p.id)){const digital=selection(this,p).digital;const shipping=this.d2text(digital?'Digital file · nothing is shipped.':'Free shipping to Germany, the EU, the UK and the US. The dated estimate above is for Germany; other destinations are estimated at checkout.');const shippingFaq=root.querySelector('[data-ys-shipping]')?.closest('details')?.querySelector('.details-body > p');if(shippingFaq&&shippingFaq.textContent!==shipping)shippingFaq.textContent=shipping;for(const el of root.querySelectorAll('[data-ys-shipping]')){el.hidden=Boolean(digital);if(el.textContent!==shipping)el.textContent=shipping;}for(const el of root.querySelectorAll('.ys-buy > .delivery,[data-ys-mounted-delivery]'))el.hidden=true;}
 const id=reviewProduct(this,p),section=root.querySelector('.rw-reviews');if(section&&!section.hasAttribute('data-rw-early')&&section.dataset.reviewProduct!==id){section.outerHTML=reviewsHtml(this,p);this.rwPaintStars(id);this.rwFetch(id);this.rwLoadInvite(id);}};
 P.rwSyncInviteForm=function(id){const root=this.shadowRoot,sec=root?.querySelector('.rw-reviews[data-review-product]'),f=sec?.querySelector('form[data-rw-review]');if(!f||sec.dataset.reviewProduct!==id)return;
  const r=Number(this.rwPresetRating||(typeof window!=='undefined'?window.__bwReviewInvite?.rating:0)||0);
  if(r>=1&&r<=5&&!f.querySelector('input[name=rating]:checked')){const rad=f.querySelector(`input[name=rating][value="${r}"]`);if(rad){rad.checked=true;for(const b of f.querySelectorAll('.rw-star-btn'))b.dataset.on=Number(b.dataset.star)<=r?'1':'0';const sv=f.querySelector('[data-rw-star-val]');if(sv)sv.textContent=`${r} / 5`;}}
  const inv=this.rwInvite?.productId===id&&!this.rwInviteManual?this.rwInvite:null,pill=f.querySelector('[data-rw-invite-pill]'),wrap=f.querySelector('[data-rw-email-wrap]'),em=wrap?.querySelector('input[name=email]'),nm=f.querySelector('input[name=name]');
  if(inv&&pill&&wrap&&em){if(nm&&!nm.value&&inv.firstName)nm.value=inv.firstName;const msg=pill.querySelector('span');if(msg)msg.textContent=this.d2text('Order #{order} recognised · your email is linked privately').replace('{order}',inv.orderNumber||'');pill.hidden=false;wrap.hidden=true;em.disabled=true;em.required=false;}
 };
 P.rwLoadInvite=async function(id){
  if(typeof window==='undefined'||!id)return;
  const pending=window.__bwReviewInvite;
  if(pending?.rating&&!this.rwPresetRating){this.rwPresetRating=pending.rating;this.rwSyncInviteForm(id);}
  if(!pending?.token||!reviewConfig?.endpoint)return;
  const key=`${pending.token}|${id}`;
  this.rwInviteDone??=new Set();
  if(this.rwInviteDone.has(key))return;
  this.rwInviteDone.add(key);
  try{
   const r=await fetch(`${reviewConfig.endpoint}?action=invite&token=${encodeURIComponent(pending.token)}&productId=${encodeURIComponent(id)}`,{credentials:'omit'});
   if(!r.ok)return;
   const d=await r.json();
   if(d?.ok&&d.productId===id){this.rwInvite={token:pending.token,firstName:d.firstName||'',orderNumber:d.orderNumber||'',productId:d.productId};this.rwSyncInviteForm(id);}
  }catch{}
 };
 // A slow review response must never replace a customer's active address, preview or mail form.
 P.rwPaintStars=function(id){
  const root=this.shadowRoot, approved=this.rwReviewState?.[id]?.reviews||[];
  const previous=root.querySelector('.rw-stars');
  if(!approved.length){
   const section=root.querySelector('details.bw-acc-reviews form[data-rw-review]');
   if(!section||this.rwReviewState?.[id]?.error){previous?.remove();return;}
   const a=previous||document.createElement('a');
   a.className='rw-stars bw-raw';a.href='#rw-reviews';a.dataset.writeReview='1';
   a.style.cssText='display:inline-flex;align-items:center;min-height:44px;font-weight:600;text-decoration:underline;text-underline-offset:4px;margin:0';
   a.textContent=this.d2text('Write a review');
   if(!previous)root.querySelector('.product-title h1')?.after(a);
   return;
  }
  if(previous?.dataset.writeReview){delete previous.dataset.writeReview;previous.removeAttribute('style');}
  const a=previous||document.createElement('a');
  a.className='rw-stars bw-raw';a.href='#rw-reviews';
  const german=this.campaignGerman?.(),score=(approved.reduce((n,r)=>n+r.rating,0)/approved.length).toLocaleString(german?'de-DE':'en-GB',{minimumFractionDigits:1,maximumFractionDigits:1});
  a.textContent=approved.length===1?score+(german?' von 5 · 1 Bewertung':' out of 5 · 1 review'):this.d2text('{average} out of 5 · {count} reviews').replace('{average}',score).replace('{count}',approved.length);
  if(!previous)root.querySelector('.product-title h1')?.after(a);
 };
 P.rwPaintList=function(id){
  if(!this.isConnected||this.context?.mode!=='product'||!reviewsVisible())return;
  const root=this.shadowRoot, section=root?.querySelector('.surface .rw-reviews[data-review-product]');
  if(section?.dataset.reviewProduct!==id)return;
  const p=this.model?.products.find(item=>item.wixProductId===this.productViewId());
  if(!p||reviewProduct(this,p)!==id)return;
  const list=section.querySelector('[data-review-list]');
  if(!list)return;
  // Reuse the escaped markup of the normal render. Keep the form, open details and invite intact.
  const tpl=document.createElement('template');tpl.innerHTML=reviewsHtml(this,p);
  const updated=tpl.content.querySelector('[data-review-list]');
  if(updated&&list.innerHTML!==updated.innerHTML)list.replaceWith(updated);
  this.rwPaintStars(id);
 };
 P.rwFetch=async function(id){
  if(reviewConfig.mode==='off'||!reviewConfig.endpoint||this.rwReviewState?.[id])return;
  this.rwReviewState??={};this.rwReviewState[id]={loading:true};
  try{
   const p=this.model?.products.find(p=>p.wixProductId===id),ids=this.designReviewIds?.(p)||[id];
   const lists=await Promise.all(ids.map(async productId=>{
    const r=await fetch(reviewConfig.endpoint+'?action=list&productId='+encodeURIComponent(productId),{credentials:'omit'});
    if(!r.ok)throw Error();
    return r.json();
   }));
   this.rwReviewState[id]={reviews:mergeDesignReviews(lists)};
  }catch{this.rwReviewState[id]={error:true};}
  this.rwPaintList(id);
 };
 // The "Also as ..." blocks of a product (store-extras, 30 Nov 2026): the finished page and the early view in the loading box build them the same way.
 P.rwCrossSections=function(p,products){const out=[];
 const targets=designCards(crossFormats(formats,p,products),products);
 const kind=target=>target.apparelKind==='hoodie'?'hoodie':qualityOf(target)?'tee':'poster';
 for(const type of ['tee','poster','hoodie']){const group=targets.filter(target=>kind(target)===type);if(!group.length)continue;
 const section=document.createElement('section');section.className='rw-cross bw-raw';section.dataset.crossFormat=type;
 const label=type==='hoodie'?'Also as a hoodie':type==='tee'?'Also as a T-shirt':'Also as a poster';
 section.innerHTML=`<h2>${esc(this.d2text(label))}</h2>`+group.map(target=>`<a href="${esc((()=>{const u=new URL(this.d2href(target.productUrl));if(!STORE_EXTRAS)u.searchParams.set('storeExtras','1');return u.href;})())}"><img src="${esc(this.image(target))}" alt="" width="58" height="70"><span>${esc(this.d2product({...target,name:qualityOf(target)?designName(target):target.name}).name)}${(qualityOf(target)||type==='poster')?`<small class="rw-cross-price">${esc(this.campaignGerman()?'ab '+new Intl.NumberFormat('de-DE',{style:'currency',currency:target.currency}).format(target.priceCents/100):'From '+this.d2hoodiePrice(target))}</small>`:type==='hoodie'?`<small class="rw-cross-price">${esc(this.d2hoodiePrice(target))}</small>`:''}</span><span aria-hidden="true">→</span></a>`).join('');
 out.push(section);
 }
  return out;};
 // Early product view (30 Nov 2026, Yusuf: "final tasarım çok geç yükleniyor, önce eski tasarım geliyor"): the loading box drew the product without the three things this file adds to the finished page (the dated delivery card, the "Also as ..." blocks, the "Product reviews" row), so the page grew by 90 to 176 px below the button at reveal. The same code now runs for the box.
 // The dated estimate is date arithmetic on data/delivery-routes.json (nothing from Wix), so the box shows the same dates the page will; the reviews row is an empty section (design2 builds the row, the reviews follow with the page).
 P.rwEarlyExtras=function(data){
  try{
   const p=data?.product;if(!p||!routes||!extrasAllowedFor(p))return null;
   return {delivery:deliveryHtml(this,p),cross:this.rwCrossSections(p,data.model.products).map(section=>section.outerHTML),reviews:reviewsVisible(),reviewId:reviewProduct(this,p),style:css};
  }catch{return null;}
 };
 P.rwPlaceEarly=function(fragment,extras){
  if(!extras)return;
  const buyBox=fragment.querySelector('.buy-box'),row=buyBox?.querySelector('.buy-row');
  if(row){const box=document.createElement('div');box.dataset.rwDelivery='';box.className='bw-raw';box.innerHTML=extras.delivery||'';row.after(box);}
  for(const html of extras.cross||[]){const holder=document.createElement('template');holder.innerHTML=html;buyBox?.append(holder.content);}
  const wrap=fragment.querySelector('.wrap');
  if(extras.reviews&&wrap&&!wrap.querySelector('.rw-reviews')){const section=document.createElement('section');section.className='rw-reviews bw-raw';section.setAttribute('aria-hidden','true');section.dataset.reviewProduct=String(extras.reviewId??'');section.dataset.rwEarly='';wrap.insertBefore(section,wrap.querySelector('.d2-recommendations'));}
 };
 // The finished "Product reviews" section (empty-list state) for the loading box of the pages that show it as a section (street sign, calendar): the box draws the same markup, so its height follows the same text at every width and in both languages (30 Nov 2026, second pass). No id, so the finished page's own section stays the only one.
 P.rwEarlyReviewsHtml=function(p){try{return routes&&reviewsVisible()?reviewsHtml(this,p).replace(' id="rw-reviews"','').replace(/ data-review-product="[^"]*"/,''):'';}catch{return '';}};
 P.render=function(){render.call(this);if(!this.rwReleaseTimer&&Date.now()<RELEASE_1928_AT){this.rwReleaseTimer=setTimeout(()=>{this.rwReleaseTimer=null;if(this.isConnected)this.render();},RELEASE_1928_AT-Date.now());}if(!routes||this.context.mode!=='product')return;const p=this.model?.products.find(p=>p.wixProductId===this.productViewId());if(!p||!extrasAllowedFor(p))return;const root=this.shadowRoot;if(!root.querySelector('[data-rw-style]')){const style=document.createElement('style');style.dataset.rwStyle='';style.textContent=css;root.append(style);}this.rwRefreshDelivery();
 if(!root.querySelector('.rw-cross')){for(const section of this.rwCrossSections(p,this.model.products))(root.querySelector('.buy-box')||root.querySelector('.d2-ys-content'))?.append(section);}
 const shell=root.querySelector('.wrap.d2-standard,.wrap.d2-special'),reviewSection=root.querySelector('.rw-reviews');
 if(!reviewsVisible()){reviewSection?.remove();root.querySelector('.rw-stars')?.remove();}
 else {
  if(shell&&!reviewSection){const t=document.createElement('template');t.innerHTML=reviewsHtml(this,p);const rec=shell.querySelector('.d2-recommendations');shell.insertBefore(t.content,rec||null);}
  const id=reviewProduct(this,p);
  this.rwPaintStars(id);
  this.rwFetch(id);
  this.rwLoadInvite(id);
 }
 if(!this.rwBound){this.rwBound=true;root.addEventListener('click',e=>{const sw=e.target.closest?.('[data-rw-use-email]');if(sw){const f=sw.closest('form[data-rw-review]');this.rwInviteManual=true;const pill=f?.querySelector('[data-rw-invite-pill]'),wrap=f?.querySelector('[data-rw-email-wrap]'),em=wrap?.querySelector('input[name=email]');if(pill)pill.hidden=true;if(wrap)wrap.hidden=false;if(em){em.disabled=false;em.required=true;em.focus();}return;}queueMicrotask(()=>this.rwRefreshDelivery());});root.addEventListener('change',e=>{if(e.target.matches?.('input[name=rating]')){const f=e.target.closest('form[data-rw-review]'),v=Number(e.target.value);if(f&&v>=1&&v<=5){this.rwPresetRating=v;for(const b of f.querySelectorAll('.rw-star-btn'))b.dataset.on=Number(b.dataset.star)<=v?'1':'0';const sv=f.querySelector('[data-rw-star-val]');if(sv)sv.textContent=`${v} / 5`;}}else if(e.target.matches?.('input[name=photo]')){const f=e.target.closest('form[data-rw-review]'),has=Boolean(e.target.files?.[0]?.size),pcWrap=f?.querySelector('[data-rw-photo-consent]'),pc=pcWrap?.querySelector('input');if(pcWrap)pcWrap.hidden=!has;if(pc){pc.required=has;if(!has)pc.checked=false;}}queueMicrotask(()=>this.rwRefreshDelivery());});root.addEventListener('submit',async e=>{if(!e.target.matches('[data-rw-review]'))return;e.preventDefault();e.stopImmediatePropagation();const f=e.target,status=f.querySelector('[data-rw-status]'),data=new FormData(f),file=data.get('photo'),hasPhoto=file?.size>0;if(hasPhoto&&(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024)){status.textContent=this.d2text('Please choose a JPEG, PNG or WebP file up to 5 MB.');return;}if(hasPhoto&&!data.get('photoConsent')){status.textContent=this.d2text('Photo consent is required when adding a photo.');return;}if(reviewConfig.mode!=='live'||!reviewConfig.endpoint){status.textContent=this.d2text('Preview only · nothing is submitted, uploaded or emailed.');return;}const submit=f.querySelector('[type=submit]');submit.disabled=true;try{const pid=f.closest('[data-review-product]').dataset.reviewProduct;data.set('productId',pid);data.set('language',this.campaignGerman()?'de':'en');const invActive=this.rwInvite?.productId===pid&&!this.rwInviteManual;if(invActive){data.set('inviteToken',this.rwInvite.token);data.delete('email');}const r=await fetch(reviewConfig.endpoint,{method:'POST',body:data,credentials:'omit'});let receipt=null;try{receipt=await r.json();}catch{}if(r.status===400&&receipt?.error==='INVITE_EXPIRED'){this.rwInvite=null;this.rwInviteManual=true;const pill=f.querySelector('[data-rw-invite-pill]'),wrap=f.querySelector('[data-rw-email-wrap]'),em=wrap?.querySelector('input[name=email]');if(pill)pill.hidden=true;if(wrap)wrap.hidden=false;if(em){em.disabled=false;em.required=true;em.focus();}status.textContent=this.d2text('This invite link expired — enter your order email below to submit.');return;}if(!r.ok||!receipt||receipt.accepted!==true||receipt.status!=='PENDING')throw Error();status.textContent=this.d2text('Your review and photo stay private until I approve them.');f.reset();this.rwPresetRating=0;for(const b of f.querySelectorAll('.rw-star-btn'))b.dataset.on='0';const sv=f.querySelector('[data-rw-star-val]');if(sv)sv.textContent=this.d2text('Tap a star');const pcWrap=f.querySelector('[data-rw-photo-consent]'),pc=pcWrap?.querySelector('input');if(pcWrap)pcWrap.hidden=true;if(pc)pc.required=false;if(typeof window!=='undefined')delete window.__bwReviewInvite;}catch{status.textContent=this.d2text('I could not submit your review. Please try again later.');}finally{submit.disabled=false;}},true);this.rwTimer=setInterval(()=>this.rwRefreshDelivery(),60000);}
 };
 P.disconnectedCallback=function(){clearInterval(this.rwTimer);clearTimeout(this.rwReleaseTimer);this.rwReleaseTimer=null;return disconnect.call(this);};
}
