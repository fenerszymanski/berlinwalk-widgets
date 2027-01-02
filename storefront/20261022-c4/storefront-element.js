(function () {
  'use strict';
  const script = document.currentScript;
  if (!script || !script.src || customElements.get('bw-storefront')) return;
  const finderPreview = (() => {
    if (!/^(?:\/de)?\/product-page\/your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm\/?$/.test(location.pathname)) return null;
    const fragment = new URLSearchParams(location.hash.slice(1));
    if (!fragment.has('fh')) return null;
    const token = fragment.get('fh');
    fragment.delete('fh');
    const remaining = fragment.toString();
    try { history.replaceState(history.state, '', location.pathname + location.search + (remaining ? '#' + remaining : '')); } catch {}
    if (!/^[A-Za-z0-9_-]{50,512}$/.test(token)) return Promise.resolve(null);
    return fetch('https://app.berlinwalk.com/api/download-lead?action=finderHandoff', {
      method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
      headers: {'content-type': 'application/json'}, body: JSON.stringify({operation: 'resolve', token}),
      signal: AbortSignal.timeout?.(8000),
    }).then(response => response.ok ? response.json() : null).then(data => data?.preview || null).catch(() => null);
  })();
  // Spot link from the 1979 page (22 Nov 2026): #ys=<lat>,<lon>&t=<title>&a=<area>&q=<address> in the address FRAGMENT. A fragment goes to no server, pixel or analytics
  // request, so the visitor's spot stays out of every URL that is recorded. It is read once here, taken out of the address at once (like the Finder token above) and used
  // once by ysApplySpotLink. Without it nothing happens.
  let ysSpotLink = (() => {
    if (!/^(?:\/de)?\/product-page\/your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm\/?$/.test(location.pathname)) return null;
    const fragment = new URLSearchParams(location.hash.slice(1));
    if (!fragment.has('ys')) return null;
    const found = {point: fragment.get('ys') || '', title: fragment.get('t') || '', area: fragment.get('a') || '', address: fragment.get('q') || ''};
    // `via=share` (25 Nov 2026, "Send this to someone who lived here"): the one value that is accepted; it is handed to street-configurator.js as window.__bwYsVia (read once at its load,
    // labels the landing source "share") and, like the spot, leaves the address at once. Nothing is stored.
    const rawVia = fragment.get('via') || '';
    const via = rawVia === 'share' || /^ysmail-[a-z0-9]{1,8}$/.test(rawVia) ? rawVia : '';
    for (const key of ['ys', 't', 'a', 'q', 'via']) fragment.delete(key);
    const remaining = fragment.toString();
    try { history.replaceState(history.state, '', location.pathname + location.search + (remaining ? '#' + remaining : '')); } catch {}
    const point = /^(-?\d{1,2}\.\d{1,6}),(-?\d{1,3}\.\d{1,6})$/.exec(found.point);
    if (point && via && typeof window !== 'undefined') window.__bwYsVia = via;
    return point ? {lat: Number(point[1]), lon: Number(point[2]), title: found.title.slice(0, 80), area: found.area.slice(0, 80), address: found.address.slice(0, 120)} : null;
  })();
  const base = new URL('.', script.src);
  // The visitor's own place on a store page (26 Dec 2026, page-place.js): kept when Wix builds the element a second time, and given back after Back on a list.
  import(new URL('page-place.js?v=mobile-20261226-v2',base).href).then(m=>{window.__bwPlace=m.pagePlace(window);}).catch(()=>{});
  const CHANNEL = 'wob:shop-cart:v1';
  const LINE_ID='958159e0-f5ce-4614-822f-b8615c664a45';
  const linePath=()=>/^\/(?:de\/)?product-page\/my-line\/?$/.test(location.pathname);
  const lineDir=new URL('my-line/',base).href;
  // Both Wix's initial element and the replacement on hydration use the same
  // public artwork. Share the in-flight reads only across that brief handoff.
  let lineBoot;
  function lineResources(lang){
    const now=Date.now();
    if(lineBoot&&lineBoot.lang===lang&&now-lineBoot.at<10000)return lineBoot;
    const words=fetch(lineDir+'texts.'+lang+'.json?v=ys-ad-20261224-v6',{referrerPolicy:'no-referrer'}).then(r=>r.json()).catch(()=>null);
    const stock=fetch('https://app.berlinwalk.com/api/myline',{method:'POST',headers:{'Content-Type':'text/plain'},
      body:JSON.stringify({op:'availability'}),credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'})
      .then(r=>r.json()).catch(()=>null);
    lineBoot={lang,at:now,words,stock};
    return lineBoot;
  }
  const lineFrame='<style>[data-ml-frame]{display:block;min-height:calc(100svh - var(--bw-pdp-header,65px))}@media(max-width:740px){[data-ml-frame]{min-height:calc(100svh - 112px)}}</style><div data-ml-frame></div>';
  const CALENDAR_PRODUCT_ID='d35601ed-3b43-4269-afb9-32e7c3b1e128';
  // Berlin gift configurators (22 Dec 2026): one module per product under berlin-gifts/, behind data/berlin-gifts.json; each draws into its own shadow root inside the page (until 22 Dec 2026 an iframe with a fixed height, which trapped the form and hid the buy button on phones).
  // The switch is read only where one of these product ids is on screen (its page, or a cart line); while it is off, or the
  // id in berlin-gifts/products.json differs, everything behaves as without this block.
  // strasse3d (Your Street in 3D, 27 Dec 2026) is shown without a price and cannot be ordered yet (Yusuf: "Biz yayına alalım fiyatsız"). Wix has no product without a price, so this one has none there:
  // its number is a placeholder, its page is the empty Wix category SOON.path, which the store reads as a product page, and buildModel adds the card by hand. No list, search, set, offer or feed can meet it.
  // On sale later: a real number here and in products.json, "soon" out of data/presentation.json, config.json open:true, and a 301 from the category to the product page.
  const GIFTS={'25958058-efb1-4304-b996-91a39bc30ccf':{kind:'zuhause',name:'Our Home in Berlin',path:'/product-page/our-home-in-berlin-personalised-map-print'},'3d000000-0000-4000-8000-000000000000':{kind:'strasse3d',name:'Your Street in 3D',path:'/category/your-street-in-3d'}};
  const SOON={id:'3d000000-0000-4000-8000-000000000000',path:/^\/(?:de\/)?category\/your-street-in-3d\/?$/};
  const soonPage=()=>SOON.path.test(location.pathname);
  const soonContext=context=>context?.mode==='shop'&&soonPage()?{...context,mode:'product',productId:SOON.id,categorySlug:null}:context;
  const GIFT_VERSION='berlin-gifts-20261224-v1';
  const giftDir=new URL('berlin-gifts/',base).href;
  const giftFrame='<style>[data-gift-frame]{display:block;min-height:calc(100svh - 112px)}</style><div data-gift-frame></div>';
  const giftActive=new Set();
  // A gift's presentation row joins the product model only while its switch is on: with the switch off (or the Wix product hidden) it is on no shelf, list or search.
  const giftRows=rows=>rows.filter(row=>!Object.hasOwn(GIFTS,row.wixProductId)||giftActive.has(row.wixProductId));
  let giftRead=null,giftCore=null,gift3d=null;
  // Berlin street sign with your name (27 Nov 2026; Wix product 47769d05, page /product-page/berlin-street-sign-with-your-name): sign-configurator.js, loaded on its page and the cart.
  const SIGN_PAGE=/(?:berlin-street-sign|berliner-strassenschild|cart-page)/;
  const STORE_DESIGN2 = true;
  const design2Enabled = (()=>{let choice;try{const q=new URLSearchParams(location.search).get("design");if(q==="2"||q==="0"){choice=q;sessionStorage.setItem("bwStoreDesign",q);}else choice=sessionStorage.getItem("bwStoreDesign");}catch{}return choice==="2"?true:choice==="0"?false:STORE_DESIGN2;})();
  const treePath = /^\/(?:de\/)?product-page\/your-berlin-tree(?:-framed-print|-digital-file)?\/?$/;
  const TREE_DIGITAL_ID='af75397e-0108-0800-28ca-ed67356534a8';
  const TREE_POSTER_ID='5c17c7f9-fc58-4004-b499-e6f359e6bab7';   // the unframed print (data/berlin-tree.json products.poster); the framed print is its own product and never counts for the multi-print saving
  const CALENDAR_LISTED=true;   // Yusuf 13 Nov 2026: "şimdi bunu store'da, menüde vs nerede gerekli varsa koyalım" (12 Nov it was direct link only)
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const DE_ASSISTANT_SLUG_RE = /^\/de\/product-page\/(?:your-berlin-(?:street|homes)-in-1928-(?:personalised-aerial-print(?:-30-x-40-cm)?|framed-print|canvas-print|alu-dibond-print|acrylic-glass-print|digital-file)|your-west-berlin-street-in-1979-(?:personalised-aerial-print|framed-print|canvas-print|digital-file)|what-these-walls-have-seen-(?:personalised-house-print|digital-file)|your-berlin-tree(?:-framed-print|-digital-file)?)\/?$/i;
  // 19 Dec 2026 (Yusuf: "soru işaretleri ... nerede varsa", then "ürün sayfalarını da kontrol et"): marks the store fonts lack are drawn as SVG, not typed; a browser without a fallback font showed a boxed "?" (✓ ✕ ★ ✎ ＋ are in neither Space Grotesk nor Arial).
  const BW_CHECK_SVG = '<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false" style="vertical-align:-.125em"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>', BW_CLOSE_SVG = '<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false" style="vertical-align:-.125em"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  const asset = value => {
    // 2 Jan 2027: gift pages, one occasion at a time next to its products instead of the open text (category-guides.js). The first match wins.
    if(value==='design2.js')return new URL(value+'?v=who-270102',base).href;
    // 2 Jan 2027: product photos in the lists grow under the mouse and between two fingers. The first match wins.
    if(value==='design2.js')return new URL(value+'?v=cardz-270102',base).href;
    // 2 Jan 2027: a district or a neighbourhood in the search brings the products labelled with it. The first match wins.
    if(value==='design2.js'||value==='search-fuzzy.js')return new URL(value+'?v=bezirk-270102',base).href;
    // 2 Jan 2027: Bezirk-15 paired district T-shirts (15 motifs, 30 products). The first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','search-fuzzy.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/de-store.json','data/sized-media.json','data/product-exit-popup.json'].includes(value))return new URL(value+'?v=bezirk15-270102-v1',base).href;
    // 2 Jan 2027: two more digital reel posters (data rows, German texts, theme lists). The first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=bvdog-270102-v1',base).href;
    // 2 Jan 2027: gift pages, a poster of their neighbourhood first for someone who leaves Berlin (category-guides.js). The first match wins.
    if(value==='design2.js')return new URL(value+'?v=kiez-270102',base).href;
    // 2 Jan 2027: the framed print stands first on the 1928 phone page. The first match wins.
    if(['street-configurator.js','storefront.css'].includes(value))return new URL(value+'?v=framed-270102',base).href;
    // 2 Jan 2027: lists start with their products on a phone. The first match wins.
    if(['design2.js','listing-filters.js','storefront.css'].includes(value))return new URL(value+'?v=first-270102',base).href;
    // 1 Jan 2027: a street or an address typed into the search gets the 1928 print as an answer. The first match wins.
    if(['design2.js','storefront.css','funnel.js'].includes(value))return new URL(value+'?v=addr-270101',base).href;
    // 1 Jan 2027: two digital reel posters (data rows, German texts, theme lists). The first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=foxmush-270101-v1',base).href;
    // 31 Dec 2026: 12 reel posters physical prints (BW-DP-55..66); short key for Guard limit.
    if(['design2.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=rp261231',base).href;
    if(value==='design2.js'||value==='data/presentation.json')return new URL(value+'?v=facts-261231',base).href;
    if (['street-configurator.js','storefront.css'].includes(value)) return new URL(value+'?v=ys2-261231',base).href;
    if(['design2.js','data/explore-images.json'].includes(value))return new URL(value+'?v=guide4-261231',base).href;
    if(['data/de-store.json','data/external-products.json'].includes(value))return new URL(value+'?v=editions-261231',base).href;
    if(['design2.js','data/de-store.json'].includes(value))return new URL(value+'?v=books-261231',base).href;   // 31 Dec 2026: book feature and bilingual menu
    // 31 Dec 2026: three digital reel posters (data rows, German texts, theme lists). The first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=duckfl-261231-v1',base).href;
    if(value==='design2.js')return new URL(value+'?v=novis3012',base).href;   // 30 Dec 2026: no "Product visualisation" line under the pictures
    if(['design2.js','data/presentation.json','data/de-store.json'].includes(value))return new URL(value+'?v=tfilm3012',base).href;   // 30 Dec 2026: 3D hanger films in the T-shirt galleries
    if(value==='design2.js')return new URL(value+'?v=ysfilm3012',base).href;
    // 30 Dec 2026: two digital reel posters (data rows, German texts, theme lists). The first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=vpub-digital-20261230-v1',base).href;
    if(value==='design2.js')return new URL(value+'?v=rgw-261229',base).href;   // Product photo zoom, including the 1928 gallery
    if(['design2-catalog.js','search-fuzzy.js','listing-filters.js'].includes(value))return new URL(value+'?v=gift-recs-261229-v1',base).href;
    // Berlin auf links, 29 Dec 2026. Use the same version for changed storefront files.
    if(['data/presentation.json','data/sized-media.json'].includes(value))return new URL(value+'?v=auf-detail-261230',base).href;
    if(['design2.js','design2-catalog.js','listing-filters.js','search-fuzzy.js','data/native-bindings.json','data/categories.json','data/de-store.json','data/product-exit-popup.json'].includes(value))return new URL(value+'?v=auf-links-261229-v2',base).href;
    if(['data/presentation.json','design2.js','data/de-store.json'].includes(value))return new URL(value+'?v=zugfilm-261229',base).href;
    // Wohnung mit Durchzug (29 Dec 2026): one key for the files that release changed; the first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','search-fuzzy.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=durchzug-261229-v1',base).href;
    // The book Berlin, Now That You Live Here (29 Dec 2026): card, German texts, its own group in the Digital shop. The first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','search-fuzzy.js','data/de-store.json','data/categories.json','data/external-products.json','data/explore-images.json','data/sized-media.json'].includes(value))return new URL(value+'?v=book-261229',base).href;
    // 29 Dec 2026: one digital reel poster (data rows, German texts, theme lists). The first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=gate-digital-20261229-v1',base).href;
    // 28 Dec 2026: two digital reel posters (data rows, German texts, theme lists). The first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=psis-digital-20261228-v1',base).href;
    // Phone: photos of the 1928 print before the information rows (28 Dec 2026); the first match wins.
    if(value==='design2.js')return new URL(value+'?v=foto2-261228',base).href;   // the 1979 page too
    if(value==='storefront.css')return new URL(value+'?v=foto-261228',base).href;
    // T-shirts with a corrected print (28 Dec 2026, set A): new pictures; the first match wins.
    if(['data/presentation.json','data/sized-media.json'].includes(value))return new URL(value+'?v=tees8a-261228',base).href;
    // Berlin Selection 50 T-shirts and Premium Tote Bags (27 Dec 2026); the first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','search-fuzzy.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=secim50-261227-v1',base).href;
    // 28 Dec 2026: 1928 photo check, accessible decisions and verified cart responses.
    if(value==='storefront.css')return new URL(value+'?v=ys2812r2',base).href;
    if(value==='street-configurator.js')return new URL(value+'?v=ys2812r6',base).href;
    if(value==='funnel.js')return new URL(value+'?v=ys2812r1',base).href;
    if(value==='design2.js')return new URL(value+'?v=ys2812r4',base).href;
    // 17 hoodies of T-shirt designs and the links between T-shirts and hoodies (28 Dec 2026); the first match wins.
    if(['design2.js','store-extras.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=hoodies7-261228',base).href;
    // Digital sections, catalogue filters and current recording lengths.
    if(['design2.js','design2-catalog.js','listing-filters.js','search-fuzzy.js','data/external-products.json','data/sized-media.json','data/explore-images.json'].includes(value))return new URL(value+'?v=ds261228',base).href;
    // Spaeti Social Club T-shirt (27 Dec 2026): corrected print, new pictures; the first match wins.
    if(['data/presentation.json','data/sized-media.json'].includes(value))return new URL(value+'?v=spaeti-print-20261227',base).href;
    // Hidden Berlin at home is sold separately from the English audio walks.
    if(['design2.js','data/de-store.json','data/categories.json','data/external-products.json','data/explore-images.json','data/sized-media.json'].includes(value))return new URL(value+'?v=hv261227',base).href;
    // Your Street in 3D, shown without a price (27 Dec 2026); the first match wins.
    if(['design2.js','store-extras.js','data/presentation.json','data/de-store.json'].includes(value))return new URL(value+'?v=s3d-261227',base).href;
    // Two hoodies (A4, A5) of T-shirt designs and the links between T-shirts and hoodies (27 Dec 2026); the first match wins.
    if(['design2.js','store-extras.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=hoodies6-261227',base).href;
    // Nine hoodies of T-shirt designs and the links between T-shirts and hoodies (27 Dec 2026); the first match wins.
    if(['design2.js','store-extras.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=hoodies5-261227',base).href;
    // Fifteen hoodies of T-shirt designs and the links between T-shirts and hoodies (27 Dec 2026); the first match wins.
    if(['design2.js','store-extras.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=hoodies4-261227',base).href;
    // Twelve hoodies of T-shirt designs and the links between T-shirts and hoodies (27 Dec 2026); the first match wins.
    if(['design2.js','store-extras.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=hoodies3-261227',base).href;
    // German UIM 1928 phone purchase clarity, calm confirm and print sample (27 Dec 2026); the first match wins.
    if(['design2.js','storefront.css','street-configurator.js'].includes(value))return new URL(value+'?v=uim28-261227',base).href;
    // Fifteen hoodies of T-shirt designs and the links between T-shirts and hoodies (27 Dec 2026); the first match wins.
    if(['design2.js','store-extras.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=hoodies2-261227',base).href;
    // Bir tur daha, five ceramic mugs (27 Dec 2026): data, catalogue, souvenir shelf and card copies; the first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','search-fuzzy.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=btd-261227-v1',base).href;
    // The store's front page as a house with five shops (27 Dec 2026).
    if(value==='design2.js')return new URL(value+'?v=home-20261227-v2',base).href;
    // 27 Dec 2026: two digital reel posters (data rows, German texts, theme lists). The first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=mm-digital-20261227-v1',base).href;
    // Sixteen Berlin 1920s T-shirts with the largest front print (27 Dec 2026): new pictures and sizes; the first match wins.
    if(['design2.js','data/presentation.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=tees20s-max-20261227',base).href;
    // Eight general Berlin T-shirts (26 Dec 2026): one key for the files that release changed; the first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','search-fuzzy.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=genel-261226-v1',base).href;
    // Sixteen hoodies of T-shirt designs and the links between T-shirts and hoodies (27 Dec 2026); the first match wins.
    if(['design2.js','store-extras.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=hoodies1-261227',base).href;
    // Six Berlin animal T-shirts with the larger front print (26 Dec 2026): new pictures and sizes; the first match wins.
    if(['design2.js','data/presentation.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=tiere-max-20261226-v1',base).href;
    // 26 Dec 2026: Maerkisches Museum digital reel poster (data rows, German texts, theme lists). The first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=mm-digital-20261226-v1',base).href;
    // German texts of 322 products and the shipping answer (26 Dec 2026); the first match wins.
    if(['design2.js','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=texts-20261226-v1',base).href;
    // Berlin Neighbours, 10 ceramic mugs
    if(['design2.js','listing-filters.js','search-fuzzy.js','design2-catalog.js','data/presentation.json','data/native-bindings.json','data/de-store.json'].includes(value))return new URL(value+'?v=neighbours-20261226-v1',base).href;
    // 26 Dec 2026: Unter den Linden digital reel poster (data rows, German texts, theme lists). The first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=udl-digital-20261226-v1',base).href;
    // Five shops (26 Dec 2026): one key for the files that release changed.
    if(['design2.js','storefront.css','ys-de.js','clothing.js','calendar-configurator.js'].includes(value))return new URL(value+'?v=shops-20261226-v1',base).href;
    // Berlin 03:17, ten black Classic T-shirts (26 Dec 2026): one key for the files that release changed; the first match wins.
    if(['design2-catalog.js','listing-filters.js','search-fuzzy.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=0317-261226-v1',base).href;
    // 14 Posterflow physical art prints (26 Dec 2026): data rows, German texts, card sizes; short key for Guard limit.
    // Phone fixes (26 Dec 2026): first screen, lists, search; the first match wins.
    if(['design2.js','storefront.css'].includes(value))return new URL(value+'?v=mobile-20261226-v1',base).href;
    if(['data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=dp261226b',base).href;
    // Berlin capsule T-shirts with the larger front print (26 Dec 2026): new pictures and sizes; the first match wins.
    if(['design2.js','data/presentation.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=bc-max-20261226-v1',base).href;
    // Six Berlin animal T-shirts (25 Dec 2026): one key for the files that release changed; the first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=berlin-tiere-20261225-v1',base).href;
    // Three capsule T-shirts (26 Dec 2026): one key for the files that release changed; the first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=bc-tees-20261226-v1',base).href;
    // 25 Dec 2026 (Yusuf: "Noel pazarları sesli yürüyüşünü kaldıralım artık"): the Christmas Markets audio walk left the store; the two lists that named it take a new key.
    if (['data/categories.json', 'data/external-products.json'].includes(value)) {
      const audioListAsset = new URL(value, base);
      audioListAsset.searchParams.set('v', 'audio-walks-20261225-v1');
      return audioListAsset.href;
    }
    if(['design2.js','storefront.css'].includes(value))return new URL(value+'?v=stop-mug-20261225-v1',base).href;
    if(['street-configurator.js','funnel.js'].includes(value))return new URL(value+'?v=ys-uim-cta-20261226-v1',base).href;
    // 25 Dec 2026: no em dashes or spaced en dashes in any visible store text (German texts, names, cart placeholder). The first match wins.
    if(['design2.js','clothing.js','tshirt-designs.js','store-extras.js','ys-de.js','calendar-configurator.js','tree-configurator.js','tree-configurator-v6.js','de-product-assistant.js','data/de-store.json','data/presentation.json'].includes(value))return new URL(value+'?v=dash-cleanup-20261225-v1',base).href;
    // 25 Dec 2026: Funkturm print with the corrected restaurant deck, five corrected texts. The first match wins.
    if(['design2.js','data/presentation.json','data/de-store.json'].includes(value))return new URL(value+'?v=funkturm-deck-20261225-v1',base).href;
    // District T-shirt model photos with the print at its true 25 cm (25 Dec 2026); the first match wins.
    if(['data/presentation.json','data/sized-media.json'].includes(value))return new URL(value+'?v=bezirke-photos-20261225-v1',base).href;
    // 25 Dec 2026: Funkturm and Paul-Lincke-Ufer digital reel posters (data rows, German texts, theme lists). The first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=funkturm-lincke-digital-20261225-v1',base).href;
    // Four district T-shirts and the larger Neptunbrunnen hoodie print (25 Dec 2026): one key for the files that release changed; the first match wins.
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=bezirke-rest-20261225-v1',base).href;
    // 24 Dec 2026, the GMX/WEB.DE inbox ad: the address-first first screen for ad visitors (examples, own-address line, counting). The first match wins.
    if(['storefront.css','street-configurator.js'].includes(value))return new URL(value+'?v=ys-ad-tablet-20261225-v1',base).href;   // 25 Dec 2026: upright tablets, payment badges
    if(['design2.js','storefront.css','street-configurator.js','funnel.js'].includes(value))return new URL(value+'?v=ys-ad-first-20261224-v1',base).href;
    // Berlin 1920s hoodies, 30.5 cm print (24 Dec 2026, evening): new pictures and sizes; the first match wins.
    if(['design2.js','data/presentation.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=berlin-1920s-hoodies-max-20261224-v2',base).href;
    // The letter's small print is one line that opens (24 Dec 2026)
    if(['street-configurator.js','storefront.css'].includes(value))return new URL(value+'?v=ys-letter-note-20261224-v1',base).href;
    // 24 Dec 2026: Glienicker Bruecke digital print (data rows, German texts, theme list).
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=glienicker-digital-20261224-v1',base).href;
    // 24 Dec 2026: Rosenthaler Platz digital reel poster (data rows, German texts, theme list).
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=rosenthaler-digital-20261224-v1',base).href;
    // Berlin 1920s hoodies (24 Dec 2026): one key for the files that release changed; the first match wins.
    if(['design2.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=berlin-1920s-hoodies-20261224-v1',base).href;
    // 24 Dec 2026 (Yusuf): free-shipping line, § 19 UStG note, no UK delivery, the /reels page: one key for every changed file.
    if(['homes-configurator.js','de-product-assistant.js','design2.js','storefront.css','street-configurator.js','calendar-configurator.js','tree-configurator-v6.js','tree-configurator.js','tree/print-editor.js','store-extras.js','ys-de.js','new-home.js','data/de-store.json','data/delivery-routes.json','reels-page.js','data/reels-page.json'].includes(value))return new URL(value+'?v=ys-ad-20261224-v6',base).href;
    // Berlin 1920s T-shirts (data rows, German texts, categories, picture copies).
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=berlin-1920s-20261224-v3',base).href;
    // 23 Dec 2026: Kottbusser Tor K or C and Karlshorst linocut digital reel posters (data rows, German texts, theme lists).
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=kotti-karlshorst-digital-20261223-v1',base).href;
    // 22 Dec 2026 (Yusuf): no open voucher note on products without a review (store-extras.js; design2.js imports it with this key).
    if(['design2.js','store-extras.js'].includes(value))return new URL(value+'?v=review-note-20261222-v1',base).href;
    // 22 Dec 2026: Lehrter Stadtbahnhof digital reel poster (data rows, German texts, theme list).
    // 22 Dec 2026: Halbe Treppe digital reel poster (data rows, German texts, theme list).
    // 22 Dec 2026: My Line and Our Home in Berlin on the store home, the gift pages, the poster list and the search.
    if(['design2.js','design2-catalog.js','listing-filters.js','data/categories.json','data/de-store.json'].includes(value))return new URL(value+'?v=product-places-20261222-v1',base).href;
    if(value==='design2.js')return new URL(value+'?v=proof-links-20261222-v1',base).href;   // 22 Dec 2026: press card and 1928 press line without the outside link, reviews in the same tab
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=halbe-treppe-digital-20261222-v1',base).href;
    if(['design2.js','design2-catalog.js','listing-filters.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=lehrter-digital-20261222-v1',base).href;
    // 22 Dec 2026: Our Home in Berlin joins the store product model (data rows, German texts, design2 lists and its helpers).
    if(['design2.js','design2-catalog.js','listing-filters.js','new-home.js','ys-de.js','data/presentation.json','data/native-bindings.json','data/de-store.json','data/sized-media.json'].includes(value))return new URL(value+'?v=our-home-20261222-v1',base).href;
    // 22 Dec 2026: My Line love version: new tile captions in design2.js and new-home.js.
    if(value==='design2.js')return new URL(value+'?v=my-line-love-20261222-v1',base).href;
    // 21 Dec 2026: filters on the product lists (listing-filters.js), all garment colours on the cards.
    if(['design2.js','storefront.css','funnel.js'].includes(value))return new URL(value+'?v=list-filters-20261221-v1',base).href;
    // 21 Dec 2026: the "picture + letter" door of the 1928 and 1979 mail boxes (data/mail-letter.json {"on": true}; missing or not true = the single picture button of today).
    if(['street-configurator.js','street-configurator-1979.js','data/mail-letter.json'].includes(value))return new URL(value+'?v=ys-letter-door-20261221-v1',base).href;
    // 21 Dec 2026 (Brief 8): approved wall-board pictures, non-schematic captions, direct-URL/cart switch loading, reviewProduct guard.
    if(['street-configurator.js','ys-de.js','store-extras.js','design2.js'].includes(value))return new URL(value+'?v=wall-boards-live-20261221-v1',base).href;
    if(['design2.js','storefront.css','data/sized-media.json'].includes(value))return new URL(value+'?v=guide-cards-20261221-v1',base).href;
    // 21 Dec 2026: Gelato wall boards (Alu-Dibond & Acrylic, switch OFF in data/wall-boards-1928.json).
    if(['street-configurator.js','storefront.css','ys-de.js','store-extras.js','delivery-engine.mjs','design2.js'].includes(value))return new URL(value+'?v=wall-boards-20261221-v1',base).href;
    // 21 Dec 2026: 3-paper ladder (Matte, Semi-Gloss, Museum-Quality Matte) + DE Museum Gelato delivery wording.
    if(['street-configurator.js','street-configurator-1979.js','street-configurator-house.js','homes-configurator.js','de-product-assistant.js','ys-de.js','design2.js'].includes(value))return new URL(value+'?v=ys-paper-ladder-20261221-v1',base).href;
    if(['design2.js','data/presentation.json','data/native-bindings.json','data/categories.json','data/sized-media.json','data/de-store.json'].includes(value))return new URL(value+'?v=landmarks-black-20261221-v2',base).href;
    // 21 Dec 2026: 1928 preview card site line + via=ysmail-<code1..8> source label.
    if(['cart-source.js','street-configurator.js','storefront.css'].includes(value))return new URL(value+'?v=ys-preview-share-20261221-v1',base).href;
    // 21 Dec 2026 candidate (ys-capture-20261221-v1): mail step becomes the first action under the 1928 preview (before tabs and buy box).
    if(['street-configurator.js','storefront.css','design2.js','ys-de.js'].includes(value))return new URL(value+'?v=ys-capture-20261221-v1',base).href;
    if(value==='ys-de.js')return new URL(value+'?v=de-caption-fallback-20261220-v1',base).href;
    // 19 Dec 2026 review fixes (Yusuf: "Ertele ve hazırla"): Berlin Tree review row, review step counters, no dash in the review texts (EN + DE).
    if(value==='store-extras.js')return new URL(value+'?v=review-zero-20261219-v1',base).href;

    // 19 Dec 2026 release (trust strip, "one more copy" row, station request, New home in Berlin, media labels, maker line, assistant button, store text): every file this release changed
    // takes ONE key, in front of every older key. The modules design2.js imports (station-request.js, new-home.js, media-label.js, data/rail-stations.json), the early module list and the one-more-copy.js imports of both street configurators carry the same key in their own strings.
    if(value==='design2.js')return new URL(value+'?v=bezirk-choice-20261220-v2',base).href;
    if(value==='storefront.css')return new URL(value+'?v=comparison-20261220-v1',base).href;
    // 20 Dec 2026: design2.js counts the station, set and department views of the store page (d2LandingCount).
    if(value==='design2.js')return new URL(value+'?v=landing-count-20261220-v2',base).href;
    if(value==='design2.js'||value==='data/de-store.json')return new URL(value+'?v=landmarks-black-20261221-v2',base).href;
    // 20 Dec 2026 (Yusuf: "Göster tabi"): the one-more-copy add buttons show the discounted amount on 1979 too; both configurators import the module with this key in their own strings.
    if (['street-configurator.js','street-configurator-1979.js','one-more-copy.js'].includes(value)) return new URL(value+'?v=cart-discount-20261220-v1',base).href;
    if (['storefront.css','street-configurator.js','street-configurator-1979.js','one-more-copy.js'].includes(value)) return new URL(value+'?v=ys-offers-20261220-v1',base).href;
    if (['design2.js','storefront.css','street-configurator.js','street-configurator-1979.js','one-more-copy.js','tree-configurator-v6.js'].includes(value)) return new URL(value+'?v=release-20261219-v1',base).href;
    if (['store-extras.js','homes-configurator.js','calendar-configurator.js'].includes(value)) return new URL(value+'?v=symbols-20261219-v1',base).href;
    if(['data/presentation.json','data/native-bindings.json','data/sized-media.json','data/categories.json'].includes(value))return new URL(value+'?v=brandenburger-tor-digital-20261220-v1',base).href;
    // 19 Dec 2026 (Yusuf: "soru işaretleri ... düzeltmeliyiz nerede varsa"): the ↗ and ▶ marks are drawn as SVG (no glyph in Wobby or Arial, a boxed "?" in some browsers).
    if (value==='editorial-helpers.js') return new URL(value+'?v=ne-arrow-20261219-v1',base).href;
    if (value==='store-extras.js') return new URL(value+'?v=reviews-20261218-v1',base).href;
    if (value==='storefront.css') return new URL(value+'?v=ringbahn-20261218-v1',base).href;
    if (['street-configurator.js','design2.js','data/product-exit-popup.json'].includes(value)) return new URL(value+'?v=ys-audit-fixes-20261216-v1',base).href;
    if(['data/categories.json','data/native-bindings.json','data/presentation.json','data/de-store.json'].includes(value))return new URL(value+'?v=ml-20261216',base).href;

    // 16 Dec 2026 (Yusuf: "Evet, aç"): the 1928 phone flow paints the picture mail form open from the start. The two files this change touched take one key, in front of every older key.
    if (['street-configurator.js', 'storefront.css'].includes(value)) {
      const mailOpenAsset = new URL(value, base);
      mailOpenAsset.searchParams.set('v', 'ys-mail-open-20261216-v1');
      return mailOpenAsset.href;
    }
    // 15 Dec 2026, gift landings back to the year-round Berlin gift page (Yusuf): design2.js carries the new copy, shelves and the /category/berlin-gifts address, storefront.css the yellow ribbon.
    // 16 Dec 2026 (Yusuf: "başka noel izi varsa siteden kaldıralım store işlerinden"): no Christmas lines under the delivery date and in the German assistant.
    if (['store-extras.js', 'de-product-assistant.js', 'design2.js'].includes(value)) {
      const xmasOffAsset = new URL(value, base);
      xmasOffAsset.searchParams.set('v', 'xmas-off-20261216-v1');
      if (value === 'design2.js') xmasOffAsset.searchParams.set('rev', 'ringbahn-20261218-v1');
      return xmasOffAsset.href;
    }
    if (['design2.js', 'storefront.css'].includes(value)) {
      const giftsAsset = new URL(value, base);
      giftsAsset.searchParams.set('v', 'gifts-evergreen-20261215-v1');
      if (value === 'design2.js') giftsAsset.searchParams.set('rev', 'store-data-20261212');
      return giftsAsset.href;
    }
    if (value === 'data/categories.json') return new URL(value+'?v=bezirke-20261219-v1', base).href;
    // Match the catalogue release before older per-product rules can shadow the bindings.
    if (['data/presentation.json', 'data/native-bindings.json', 'data/de-store.json'].includes(value)) {
      const current = new URL(value, base);
      current.searchParams.set('v', 'bezirke-20261219-v1');
      return current.href;
    }
    if (['design2.js','street-configurator.js','storefront.css','funnel.js'].includes(value)) {
      const street = new URL(value, base);
      street.searchParams.set('v','street-sales-20261212-v1');
      if (value === 'design2.js') street.searchParams.set('rev','store-data-20261212');
      if (value === 'street-configurator.js') street.searchParams.set('rev','ys-design-choice-20261207');
      return street.href;
    }
    if (['street-configurator.js','storefront.css'].includes(value)) {
      const current = new URL(value, base);
      current.searchParams.set('v','preview-format-20261212-v1');
      return current.href;
    }
    if (['design2.js','store-extras.js'].includes(value)) {
      const current = new URL(value, base);
      current.searchParams.set('v','review-focus-20261212-v1');
      return current.href;
    }
    if(value==='design2.js')return new URL(value+'?v=bezirke-20261219-v1',base).href;
    if(value==='storefront.css')return new URL(value+'?v=category-details-20261219-v1',base).href;
    if (['design2.js','storefront.css','street-configurator.js'].includes(value)) {
      const current = new URL(value, base);
      current.searchParams.set('v','preview-search-20261212-v1');
      return current.href;
    }
    if (['design2.js','storefront.css'].includes(value)) {
      const home = new URL(value, base);
      home.searchParams.set('v','home-mobile-20261212-v1');
      return home.href;
    }
    if (['tree-configurator.js','tree-configurator-v6.js'].includes(value)) {
      const treePicksAsset = new URL(value, base);
      treePicksAsset.searchParams.set('v', value==='tree-configurator-v6.js'?'tree-start-20261213-v2':'tree-picks-20261211-v1');
      return treePicksAsset.href;
    }
    // 11 Dec 2026 (Yusuf: "Tamam yap"): tree page phone fixes (name next to the year, print shown framed and in a room, price + Add to cart under
    // the print, German tree cart lines, framed cart picture). The three files this change touched take one key, in front of every older key;
    // tree-configurator.js carries the same key in its own import strings (print-editor.js, print-editor.css, berlin-tree.css).
    if (['tree-configurator.js', 'tree/print-editor.js', 'tree/cart-thumb.js'].includes(value)) {
      const treeUxAsset = new URL(value, base);
      treeUxAsset.searchParams.set('v', 'tree-place-20261211-v1');
      return treeUxAsset.href;
    }
    if (value === 'tree/contract.js') {
      const treeContractAsset = new URL(value, base);
      treeContractAsset.searchParams.set('v', 'tree-place-20261211-v1');
      return treeContractAsset.href;
    }
    // 10 Dec 2026 (Yusuf: "Evet, bul ve ekle"): a disabled presentation row no longer hides an enabled row of the same Wix product, so the
    // Your Berlin Tree card is back on the listings and shelves; design2.js gives that card the type line "Framed print" / "Gerahmter Druck".
    // The two files this change touched take one key, in front of every older key (design2.js still imports ys-de.js with its own key).
    if (['catalog-layer.js', 'design2.js'].includes(value)) {
      const treeCardAsset = new URL(value, base);
      treeCardAsset.searchParams.set('v', 'tree-card-list-20261210-v1');
      if (value === 'catalog-layer.js') treeCardAsset.searchParams.set('rev', 'text-20261212');
      return treeCardAsset.href;
    }
    if (value === 'data/sized-media.json') {
      const media = new URL(value, base);
      media.searchParams.set('v', 'bezirke-20261219-v1');
      return media.href;
    }
    // 10 Dec 2026 (owner decision, Yusuf: "Evet, hazırla"): Your Berlin Tree is sold only as a framed print in a natural wood frame. The files this change touched take one key, in front of every older key.
    // tree-configurator.js carries the same key in its own import strings (print-editor.js, berlin-tree.css); design2.js and storefront.css are not part of this change.
    if (['tree-configurator.js', 'tree/print-editor.js', 'data/presentation.json', 'data/de-store.json', 'data/assistant-config.json', 'de-product-assistant.js'].includes(value)) {
      const treeWoodAsset = new URL(value, base);
      treeWoodAsset.searchParams.set('v', 'tree-wood-only-20261210-v1');
      return treeWoodAsset.href;
    }
    // 10 Dec 2026 (Yusuf: "C olsun"): full-width holiday hero picture (holiday-20261210-desktop-1120.webp / -mobile-700.webp) and centered holiday framing.
    if (['design2.js', 'storefront.css'].includes(value)) {
      const holidayHeroAsset = new URL(value, base);
      holidayHeroAsset.searchParams.set('v', 'holiday-hero-20261210-v1');
      return holidayHeroAsset.href;
    }
    // 10 Dec 2026 (owner decision: the multi-print saving is 2 prints 10 %, 3 or more 15 %, over the poster and digital file of the 1928, 1979, house and Berlin tree pages): the five files this change touched take one key, in front of every older key.
    // design2.js imports ys-de.js with the same key and the early module list below mirrors it, so the page and the dictionary stay one module instance. The two tree files inside tree-configurator.js (print-editor.js, berlin-tree.css) carry the key in its own import strings.
    if (['design2.js', 'storefront.css', 'ys-de.js', 'street-configurator-1979.js', 'tree-configurator.js'].includes(value)) {
      const multiSaveAsset = new URL(value, base);
      multiSaveAsset.searchParams.set('v', 'ys-multi-10pct-20261210-v1');
      return multiSaveAsset.href;
    }
    if (value === 'storefront.css') {
      const stylesheet = new URL(value, base);
      stylesheet.searchParams.set('v', 'store-selects-20261210');
      return stylesheet.href;
    }
    if (['design2.js', 'tree-configurator.js', 'de-product-assistant.js'].includes(value)) {
      const copyAsset = new URL(value, base);
      copyAsset.searchParams.set('v', 'store-proof-copy-20261210');
      return copyAsset.href;
    }
    if (value === 'funnel.js') {
      const currentAsset = new URL(value, base);
      currentAsset.searchParams.set('v', 'home-store-ux-20261210');
      return currentAsset.href;
    }
    // 10 Dec 2026 candidate, the phone flow of the 1979 page and the house poster (the 1928 flow of 9 Dec 2026, shared): the six files this change touched take one key, in front of every older key. street-configurator-1979.js and -house.js are
    // imported with their own extra query by their loaders; the key is the first part of it. ys-de.js did not change and keeps its own key (design2.js imports it with that key: one module instance).
    if (['street-configurator.js', 'street-configurator-1979.js', 'street-configurator-house.js', 'design2.js', 'storefront.css', 'funnel.js'].includes(value)) {
      const flow2Asset = new URL(value, base);
      flow2Asset.searchParams.set('v', 'ys-flow-20261210-v1');
      return flow2Asset.href;
    }
    // Later the same day (Yusuf on his phone: the poster got smaller on the Text tab only): the two files of that fix take a newer key, in front of the flow key.
    if (['street-configurator.js', 'storefront.css'].includes(value)) {
      const flowFixAsset = new URL(value, base);
      flowFixAsset.searchParams.set('v', 'ys-flow-20261209-v2');
      return flowFixAsset.href;
    }
    // 9 Dec 2026, phone purchase flow of the plain 1928 page (Yusuf: poster pinned while colour, design, text and size change; A/B test 1 removed): the five files this release changed take one key, in front of every older key.
    // design2.js imports ys-de.js with the same key, so the page and the dictionary are one module instance.
    if (['street-configurator.js', 'design2.js', 'storefront.css', 'funnel.js', 'ys-de.js'].includes(value)) {
      const flowAsset = new URL(value, base);
      flowAsset.searchParams.set('v', 'ys-flow-20261209-v1');
      return flowAsset.href;
    }
    if (value === 'storefront.css') {
      const stylesheet = new URL(value, base);
      stylesheet.searchParams.set('v', 'poster-room-media-20261208-v2');
      return stylesheet.href;
    }
    // 8 Dec 2026, first-touch source for the tree mail (Yusuf: "bunu kur", second round): the tree page and the cart-source module take the release key, in front of every older key.
    if (['tree-configurator.js', 'cart-source.js'].includes(value)) {
      const firstTouchTreeAsset = new URL(value, base);
      firstTouchTreeAsset.searchParams.set('v', value === 'tree-configurator.js' ? 'berlin-tree-20261209-mail1' : 'first-touch-tree-20261208-v1');
      return firstTouchTreeAsset.href;
    }
    // 8 Dec 2026, first-touch source (Yusuf: "bunu kur"): the two street modules take the release key.
    if (['street-configurator.js', 'street-configurator-1979.js'].includes(value)) {
      const firstTouchAsset = new URL(value, base);
      firstTouchAsset.searchParams.set('v', 'first-touch-20261208-v1');
      return firstTouchAsset.href;
    }
    // 8 Dec 2026, Wave 3 review friction (encrypted invite token + 1-tap stars + email pill): design2.js, store-extras.js and German words take the release key.
    if (value === 'data/de-store.json') {
      const bearMapDeStoreAsset = new URL(value, base);
      bearMapDeStoreAsset.searchParams.set('v', 'hoodie-batch3-set-20261210-v1');
      return bearMapDeStoreAsset.href;
    }
    if (['design2.js', 'store-extras.js', 'data/de-store.json'].includes(value)) {
      const reviewFrictionAsset = new URL(value, base);
      reviewFrictionAsset.searchParams.set('v', 'review-friction-20261208-v1');
      return reviewFrictionAsset.href;
    }
    // 8 Dec 2026, shelf recommendations (Yusuf: "diğer tüm serilerin sayfalarına da bakmalıyız"): every product page fills its rows from its own shelf; clothing and mug pages show their own kind, then posters "For your wall". design2.js carries the new design2-catalog.js import.
    if (value === 'design2.js') {
      const shelfRecsAsset = new URL(value, base);
      shelfRecsAsset.searchParams.set('v', 'shelf-recs-20261208-v1');
      return shelfRecsAsset.href;
    }
    // 8 Dec 2026, poster series recommendations (Yusuf: "Evet, yayınla"): a series poster's Similar / Hang-together rows come from its own series; design2.js carries the new design2-catalog.js import.
    if (value === 'design2.js') {
      const seriesRecsAsset = new URL(value, base);
      seriesRecsAsset.searchParams.set('v', 'series-recs-20261208-v1');
      return seriesRecsAsset.href;
    }
    // 8 Dec 2026, Wave 1.5 trust elements (A1 cart/drawer, A2 store/category strip, A3 1928 real photos, A4 3-step order timeline).
    if (['design2.js', 'storefront.css'].includes(value)) {
      const trust1bAsset = new URL(value, base);
      trust1bAsset.searchParams.set('v', 'trust-wave1b-20261208-v1');
      return trust1bAsset.href;
    }
    // 8 Dec 2026, Wave 1 storefront trust elements (Yusuf): updated Design 2 PDP, CSS and Berlin Tree configurator/editor.
    if (['design2.js', 'storefront.css', 'tree-configurator.js', 'tree/print-editor.js'].includes(value)) {
      const trustAsset = new URL(value, base);
      trustAsset.searchParams.set('v', 'trust-wave1-20261208-v2');
      return trustAsset.href;
    }
    if (['catalog-layer.js','data/categories.json','data/presentation.json','data/de-store.json','design2.js','storefront.css'].includes(value)) {
      const seriesAsset = new URL(value, base);
      seriesAsset.searchParams.set('v', 'poster-series-20261208-v1');
      return seriesAsset.href;
    }
    if (['data/presentation.json', 'data/native-bindings.json', 'data/de-store.json', 'design2.js'].includes(value)) {
      const posterAsset = new URL(value, base);
      posterAsset.searchParams.set('v', 'berlin-landmark-posterflow-20261208-v3');
      return posterAsset.href;
    }
    if (['de-product-assistant.js', 'de-product-assistant.css', 'data/assistant-config.json'].includes(value)) {
      const deAssistantAsset = new URL(value, base);
      deAssistantAsset.searchParams.set('v', 'de-product-assistant-20261207-yield2');
      return deAssistantAsset.href;
    }
    // 7 Dec 2026, second design on the 1979 and 1928 pages (Classic (like 1928) on 1979, Atlas (like 1979) on 1928; both behind data/classic-1979.json and data/atlas-1928.json): the two street modules, the German words, the stylesheet and the two switch files take the release key.
    if (['street-configurator.js', 'street-configurator-1979.js', 'ys-de.js', 'storefront.css', 'data/classic-1979.json', 'data/atlas-1928.json'].includes(value)) {
      const designChoiceAsset = new URL(value, base);
      designChoiceAsset.searchParams.set('v', 'ys-design-choice-20261207-v1');
      return designChoiceAsset.href;
    }
    // 6 Dec 2026, DE store audit fixes: German tree card image on ?tab=print, German <title>/meta, Bildnachweise, World Clock in empty cart, @alt translations, and /de/ + www. URLs.
    if (['design2.js', 'data/de-store.json'].includes(value)) {
      const deStoreAuditAsset = new URL(value, base);
      deStoreAuditAsset.searchParams.set('v', 'de-store-audit-20261206-v1');
      return deStoreAuditAsset.href;
    }
    // 6 Dec 2026, house poster: when the typed place does not work (unclear, partly empty picture) the page suggests the 1928 poster like it already does off the map sheet (Yusuf: "bu üründe eğer kişinin yazdığı lokasyon çalışmıyorsa sayfa 1928 önersin").
    if (value === 'street-configurator-house.js') {
      const house1928SuggestAsset = new URL(value, base);
      house1928SuggestAsset.searchParams.set('v', 'house-1928-suggest-20261206-v1');
      return house1928SuggestAsset.href;
    }
    if (['data/native-bindings.json', 'data/categories.json', 'data/de-store.json', 'design2.js'].includes(value)) {
      const toteData = new URL(value, base);
      toteData.searchParams.set('v', 'berlin-totes-20261206');
      return toteData.href;
    }
    // 5 Dec 2026, "Looking for a different personalised gift?" row at the foot of the tree page (Yusuf: "Ekle"; key tree-xsell-20261205-v1), then the
    // same heading on the Similar designs row of the personalised pages (1928, 1979, house, Dein Berlin, street sign): design2.js takes this key.
    if (value === 'design2.js') {
      const treeMoreAsset = new URL(value, base);
      treeMoreAsset.searchParams.set('v', 'personal-xsell-20261205-v1');
      return treeMoreAsset.href;
    }
    // 5 Dec 2026, personalised calendar line "order by 9 December" (Yusuf: "Evet, çek"): the protected calendar module and ys-de.js (new German text; the 1928, 1979 and house pages read the same table) take the release key.
    if (['calendar-configurator.js', 'ys-de.js'].includes(value)) {
      const cal9decAsset = new URL(value, base);
      cal9decAsset.searchParams.set('v', 'cal-9dec-20261205-v1');
      return cal9decAsset.href;
    }
    // 5 Dec 2026, 1979 page without its own caption (Yusuf: "Evet, kaldır"): the 1979 module (empty line prints nothing, hint under the field) and design2.js (gift guide order-by rows equal the product pages' Christmas tick) take the release key.
    if (['design2.js', 'street-configurator-1979.js'].includes(value)) {
      const ys1979LineAsset = new URL(value, base);
      ys1979LineAsset.searchParams.set('v', 'ys1979-empty-line-20261205-v1');
      return ys1979LineAsset.href;
    }
    // 4 Dec 2026, Christmas hero picture (Yusuf): design2.js names the new holiday-20261204 files and shows the frame note under the holiday hero.
    if (value === 'design2.js') {
      const holidayHeroAsset = new URL(value, base);
      holidayHeroAsset.searchParams.set('v', 'holiday-hero-20261204-v1');
      return holidayHeroAsset.href;
    }
    // 4 Dec 2026, empty personal line (Yusuf): the three street modules lose their example placeholder and the 1928 and house pages gain the one-line hint under the field; ys-de.js carries its German.
    if (['street-configurator.js', 'street-configurator-1979.js', 'street-configurator-house.js', 'ys-de.js'].includes(value)) {
      const emptyLineAsset = new URL(value, base);
      emptyLineAsset.searchParams.set('v', 'ys-empty-line-20261204-v1');
      return emptyLineAsset.href;
    }
    // 4 Dec 2026, Your Berlin Tree on the shelves and in the Gifts menu: design2.js and the German words take the release key (the data reads in design2.js and EARLY_DATA mirror it).
    if (['design2.js', 'data/de-store.json'].includes(value)) {
      const treeShelfAsset = new URL(value, base);
      treeShelfAsset.searchParams.set('v', 'tree-shelves-20261204-v1');
      return treeShelfAsset.href;
    }
    if (['data/presentation.json', 'data/native-bindings.json', 'data/categories.json', 'data/de-store.json', 'design2.js'].includes(value)) {
      const mugAsset = new URL(value, base);
      mugAsset.searchParams.set('v', 'berlin-mug-panoramas-20261204');
      return mugAsset.href;
    }
    if(value==='data/presentation.json'||value==='tree-configurator.js'||value==='data/berlin-tree.json'||value==='tree/contract.js'||value==='tree/cart-thumb.js'||value==='tree/availability.js'){const treeAsset=new URL(value,base);treeAsset.searchParams.set('v',value==='tree-configurator.js'?'berlin-tree-20261209-mail1':'berlin-tree-20261203-explain1');return treeAsset.href;}if(value==='gift-week.js'&&/^[a-f0-9]{40}$/.test(window.__WOB_GIFT_WEEK_P22_REF||''))return 'https://cdn.jsdelivr.net/gh/fenerszymanski/berlinwalk-widgets@'+window.__WOB_GIFT_WEEK_P22_REF+'/storefront/20261022-c4/gift-week.js';const target=new URL(value,base);if(/\.(?:js|css|json)$/.test(target.pathname))target.searchParams.set('v',['data/presentation.json','data/native-bindings.json','data/de-store.json'].includes(value)?'tote-v2-wave1-20261211-v1':['data/presentation.json','data/native-bindings.json','data/de-store.json'].includes(value)?'hoodie-batch3-set-20261210-v1':value==='storefront.css'?'wallet-badges-20261212-v1':value==='storefront.css'?'klarna-badge-20261206-v2':value==='design2.js'?'klarna-badge-20261206-v1':['cart-source.js','data/cart-source.json'].includes(value)?'cart-source-ref-20261202-v1':value==='street-configurator-house.js'?'house-photo-zoom-fix-20261202-v1':['street-configurator-1979.js','ys-de.js'].includes(value)?'ys1979-v4-20261202-v2':['street-configurator-1979.js','print-options-1979.json','storefront.css','ys-de.js'].includes(value)?'ys1979-v4-20261202-v1':['design2.js','storefront.css','puzzle-notify.js'].includes(value)?'ys-puzzle-notify-20261202-v1':['data/presentation.json','data/native-bindings.json','data/de-store.json'].includes(value)?'reel-posters-digital-20261202-v1':['design2.js','storefront.css','store-extras.js','ys-de.js'].includes(value)?'ys-delivery-rescue-20261201-v1':['design2.js','data/de-store.json'].includes(value)?'house-shelves-20261201-v1':value==='street-configurator-house.js'?'ys-house-edit-20261201-v1':['design2.js','storefront.css','street-configurator.js','street-configurator-1979.js','homes-configurator.js','ys-de.js'].includes(value)?'ys-multi-words-20261201-v1':['data/presentation.json','data/native-bindings.json','data/de-store.json'].includes(value)?'nikolaiviertel-digital-20261201-v1':['street-configurator.js','street-configurator-1979.js'].includes(value)?'ys-autocorrect-20261201-v1':['street-configurator.js','street-configurator-1979.js','storefront.css'].includes(value)?'ys-count-pill-20261130-v1':value==='street-configurator-house.js'?'house-tag-search-20261201-v2':value==='street-configurator-house.js'?'house-zoom-20261201-v1':['design2.js','storefront.css','street-configurator.js','street-configurator-1979.js','ys-de.js','data/de-store.json'].includes(value)?'ys-text-cuts-20261130-v1':['design2.js','street-configurator-house.js'].includes(value)?'house-box-20261201-v1':['design2.js','storefront.css','funnel.js','street-configurator-1979.js'].includes(value)?'ys-page-fixes-20261130-v1':['street-configurator.js','street-configurator-1979.js','storefront.css','data/search-count.json'].includes(value)?'ys-search-count-20261130-v1':value==='street-configurator-house.js'?'house-cv-20261130-v4':['funnel.js','ys-de.js','storefront.css','street-configurator-house.js','design2.js','data/presentation.json','data/native-bindings.json','data/de-store.json'].includes(value)?'house-cv-20261130-v1':['design2.js','storefront.css','data/de-store.json'].includes(value)?'all-pages2-20261130-v1':['design2.js','storefront.css','street-configurator-1979.js'].includes(value)?'all-pages-20261130-v1':['data/presentation.json','data/native-bindings.json','data/de-store.json'].includes(value)?'gendarmenmarkt-digital-20261130-v1':['design2.js','storefront.css'].includes(value)?'listing-early-20261129-v1':['street-configurator.js','street-configurator-1979.js','storefront.css','data/mail-1979.json','data/era3.json','data/addfile.json'].includes(value)?'ys-era-bundle-20261129-v1':['design2.js','data/categories.json','data/de-store.json'].includes(value)?'baby-sizes-20261129-v1':['catalog-layer.js','design2.js'].includes(value)?'hoodie-portrait-cards-20261129-v1':value==='design2.js'?'review-anchor-20261129-v1':['catalog-layer.js','design2.js','storefront.css','data/categories.json','data/native-bindings.json','data/de-store.json'].includes(value)?'baby-tees-20261129-v2':['design2.js','data/de-store.json'].includes(value)?'poster-physical-20261129-v1':['design2.js','storefront.css','data/de-store.json'].includes(value)?'store-intro-20261128-v1':value==='storefront.css'?'store-phone-gaps-20261128-v2':value==='storefront.css'?'store-phone-gaps-20261128-v1':value==='storefront.css'?'ios-zoom-16px-20261128-v1':value==='storefront.css'?'ys-ab-t1-20261128-v2':['design2.js','data/de-store.json','data/categories.json'].includes(value)?'mug-ship-20261128-v3':['street-configurator.js','storefront.css','funnel.js','data/ab-tests.json'].includes(value)?'ys-ab-t1-20261128-v1':['design2.js','storefront.css','data/de-store.json'].includes(value)?'u8-digital-20261128-v1':['catalog-layer.js','data/categories.json','data/native-bindings.json'].includes(value)?'berlin-mugs-20261127-v1':['design2.js','data/de-store.json'].includes(value)?'mug-names-20261128-v1':value==='street-configurator.js'?'bf-digital-20261127-v1':value==='storefront.css'?'bf-kicker-20261127-v1':value==='design2.js'?'store-startup-20261127-v1':value==='black-friday.js'?'bf-1928-variants-20261127-v1':['design2.js','data/categories.json','data/external-products.json','data/de-store.json'].includes(value)?'u8-digital-20261128-v1':['street-configurator.js','street-configurator-1979.js'].includes(value)?'ys-address-unique-search-20261126-v1':value==='storefront.css'?'ys-address-statistics-20261126-v1':value==='design2.js'?'bw-hoodie-pair-20261126-v1':value==='storefront.css'?'ys-picture-digital-20261126-v1':['design2.js','storefront.css'].includes(value)?'ys-picture-20261125-v1':['design2.js','storefront.css'].includes(value)?'bar-click-20261125-v1':['design2.js','ys-de.js','street-configurator.js','storefront.css'].includes(value)?'ys-share-20261125-v1':['design2.js','storefront.css'].includes(value)?'wobby-store-4-20261125-v1':value==='storefront.css'?'wobby-store-3-20261125-v1':['design2.js','storefront.css'].includes(value)?'wobby-store-1-20261125-v1':['data/presentation.json','data/de-store.json','data/native-bindings.json'].includes(value)?'u8-digital-20261128-v1':['design2.js','ys-de.js','street-configurator.js','storefront.css'].includes(value)?'ys-mail-box-20261124-v1':value==='design2.js'?'personal-shelf-row-20261124-v1':['design2.js','storefront.css'].includes(value)?'gifts-refresh-20261124-v1':value==='design2.js'?'first-view-speed-20261124-v1':value==='storefront.css'?'no-ttf-20261124-v1':['design2.js','data/categories.json','data/presentation.json','data/native-bindings.json','data/de-store.json'].includes(value)?'premium-totes-20261124-v1':value==='design2.js'?'bw-hero-pair-20261124-v1':value==='storefront.css'?'hoodie-cafe-video-20261124-v1':['street-configurator-1979.js','data/categories.json','data/presentation.json','data/native-bindings.json','data/de-store.json','design2.js'].includes(value)?'moabit-water-ring-20261125-v1':['design2.js','ys-de.js'].includes(value)?'west-berlin-menu-20261123-v1':['design2.js','storefront.css','street-configurator.js','street-configurator-1979.js','homes-configurator.js','ys-de.js'].includes(value)?'ys-free-hint-20261123-v1':value==='design2.js'?'ys1979-home-cta-20261122-v1':value==='storefront.css'?'pdp-payment-marks-20261122-v1':value==='street-configurator-1979.js'?'ys1979-card-20261122-v3':['design2.js','funnel.js','ys-de.js','storefront.css','street-configurator-1979.js','data/presentation.json','data/native-bindings.json','data/de-store.json'].includes(value)?'ys1979-20261122-v1':value==='design2.js'?'unisex-product-names-20261122-v1':['ys-de.js','storefront.css'].includes(value)?'unisex-hoodies-20261122-v1':value==='funnel.js'?'clothing-boost-20261121-v1':value==='design2.js'?'black-week-cta-20261121-v1':['design2.js','storefront.css','ys-de.js'].includes(value)?'black-week-20261120-v1':['data/categories.json','data/native-bindings.json','data/presentation.json','data/de-store.json','design2.js'].includes(value)?'berlin-everyday-fourteen-20261121-v1':value==='storefront.css'?'cart-path-20261120-v1':value==='street-configurator.js'?'ys-finder-handoff-20261119-v1':value==='ys-de.js'?'cart-path-20261120-v1':value==='design2.js'?'holiday-hero-20261118-v1':['catalog-layer.js','data/presentation.json'].includes(value)?'garment-details-20261118-v1':['storefront.css','design2.js'].includes(value)?'mobile-cats-20261117-v1':['storefront.css','catalog-layer.js'].includes(value)?'cliches-chest-gallery-20261117-v1':value==='design2.js'?'zoom-sort-20261117-v1':['data/categories.json','data/native-bindings.json','data/presentation.json','data/de-store.json','design2.js','clothing.js','tshirt-designs.js'].includes(value)?'berlin-cliches-20261117-v3':value==='data/categories.json'?'xmas-audio-20261116-v1':value==='data/external-products.json'?'xmas-audio-20261116-v1':value==='data/native-bindings.json'?'hoodies-20261116-v1':value==='funnel.js'?'cart-path-20261120-v1':['funnel.js','calendar-configurator.js'].includes(value)?'store-paid-attribution-20261114-v3':value==='design2.js'?'xmas-audio-20261116-v1':value==='storefront.css'?'hoodies-20261116-v1':value==='data/de-store.json'?'xmas-audio-20261116-v1':['ys-de.js','catalog-layer.js'].includes(value)?'store-apparel-colors-20261114-v3':'store-discovery-polish-20261114-v2');return target.href;};
  // Spot link from the 1928 page's desktop panel "See this spot in 1979" (29 Nov 2026): the same fragment (#ys=<lat>,<lon>&t=&a=&q=), read once on the 1979 product page, taken out of the address at once, used once by ysApplySpotLink.
  let ysSpotLink79 = (() => {
    if (!/^(?:\/de)?\/product-page\/your-west-berlin-street-in-1979-personalised-aerial-print\/?$/.test(location.pathname)) return null;
    const fragment = new URLSearchParams(location.hash.slice(1));
    if (!fragment.has('ys')) return null;
    const found = {point: fragment.get('ys') || '', title: fragment.get('t') || '', area: fragment.get('a') || '', address: fragment.get('q') || ''};
    for (const key of ['ys', 't', 'a', 'q']) fragment.delete(key);
    const remaining = fragment.toString();
    try { history.replaceState(history.state, '', location.pathname + location.search + (remaining ? '#' + remaining : '')); } catch {}
    const point = /^(-?\d{1,2}\.\d{1,6}),(-?\d{1,3}\.\d{1,6})$/.exec(found.point);
    return point ? {lat: Number(point[1]), lon: Number(point[2]), title: found.title.slice(0, 80), area: found.area.slice(0, 80), address: found.address.slice(0, 120)} : null;
  })();
  // Cart source note (2 Dec 2026, Yusuf: "Evet, kur"): every add-to-cart request carries one coarse source label `src` (cart-source.js; the rules of the personalised Ref), so every paid order can be traced
  // to where the buyer came from. Read from THIS page load's address query and referrer at the moment the element starts, nothing is stored on the device. Switch data/cart-source.json
  // ({"cartSource":{"on":true}}), read with cache "no-cache"; missing, unreadable or anything but true = nothing is sent (the Wix page code ignores a missing src). Never delays or blocks an add:
  // an add made before the label is ready simply goes without one. The page code posts {cartId, src, productId} to the content app after a successful add.
  const cartSourceState = {landing: null, mod: null, ready: null};
  cartSourceState.ready = (async () => {
    try {
      const search = location.search, referrer = (typeof document !== 'undefined' && document.referrer) || '', via = (typeof window !== 'undefined' && window.__bwYsVia) || '';
      const response = await fetch(asset('data/cart-source.json'), {cache: 'no-cache'});
      const data = response.ok ? await response.json() : null;
      if (data?.cartSource?.on !== true) return;
      const mod = await import(asset('cart-source.js'));
      cartSourceState.mod = mod; cartSourceState.landing = mod.landingSource(search, referrer, via);
    } catch (error) { /* nothing is sent */ }
  })();
  // Three data-file switches of 29 Nov 2026 (data/mail-1979.json, data/era3.json, data/addfile.json, each {"on": true}), read once per document with cache "no-cache".
  // Missing, unreadable or anything but true = off. The designers get the answer as api.sw and repaint through api.swPaint().
  const YS_SW = {mail1979: false, letter: false, era3: false, addfile: false, classic1979: false, atlas1928: false, flow: false, flow1979: false, flowHouse: false, known: false};   // classic1979 / atlas1928 (7 Dec 2026): the Design row of the 1979 and 1928 pages (data/classic-1979.json, data/atlas-1928.json)
  const YS_WALL_SW = {enabled: false, cfg: null};   // 21 Dec 2026: wall boards switch (data/wall-boards-1928.json)
  let ysWallSwAsked = false;
  // Search count line (30 Nov 2026, Yusuf: "ikisine de her yere koyalim"): "Over 8,300 addresses searched so far." under the search box of the 1928 and 1979 pages (and, above 50, the sheets ordered).
  // Switch data/search-count.json (missing, unreadable or anything but true = off, no request is made), read once per document with cache "no-cache", then ONE plain GET of the floored numbers
  // from the content app (the server holds the gates: 1979 stays hidden below 100 searches, sold below 51). No answer within 4 s, an error or null: nothing is shown, nothing is retried.
  // The line is drawn by street-configurator.js (searchCountHtml); the loading box draws the same reserved line, so nothing moves when the number arrives. on: null = switch not read yet.
  const YS_COUNT = {on: null, answer: null, done: false};   // done: the attempt is over (answer, failure, timeout or switch off), so a reserved badge may stop shimmering
  let ysCountAsked = false;
  let ysSwAsked = false;
  let ysFlowAsked = false;
  // House poster (30 Nov 2026, "What These Walls Have Seen" / "Wenn Wände reden könnten"): its own switch data/house-cv.json, shipped OFF. Nothing is read or shown while YSHOUSE has no product id.
  const YS_HOUSE_SW = {on: false};
  let ysHouseSwAsked = false;
  // Chrome and Safari ignore @font-face inside shadow DOM, so the three faces are registered once on the document with absolute URLs from the element's own base.
  // Gift landing trials showed no LCP gain. Preserve their prior resource and font order. (Since 2 Jan 2027 they do use the light card pictures: products stand near their top now.)
  const legacyGiftPresentation = () => /^(?:\/de)?\/(?:category\/(?:berlin-gifts|berlin-christmas-gifts|berlin-geschenke)|gifts|geschenke)\/?$/.test(location.pathname);
  {
  // The gift landing used to keep the TTF fonts here (692 KB in every browser, and its loading box waited 2.3 s for them on a 4 Mbit/s phone). Since 24 Nov 2026 it uses the same font files as every other store page; its pictures keep their own branch below.
  // Each font comes in two files (24 Nov 2026): the everyday Latin part (Fraunces 70 KB instead of 195 KB) and the rest, which a browser fetches only when a page shows such a letter. Same outlines and features; built by tools/make-fonts.py.
  const FONT_LATIN='U+0-FF,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212,U+2215,U+2713,U+2715,U+FEFF,U+FFFD',FONT_REST='U+100-130,U+132-151,U+154-2BA,U+2BD-2C5,U+2C7-2D9,U+2DB,U+2DD-1FFF,U+2070-20AB,U+20AD-2121,U+2123-218F,U+2194-2211,U+2213-2214,U+2216-2712,U+2714,U+2716-FEFE,U+FF00-FFFC,U+FFFE-10FFFF';
  const WOBBY_URL='https://fenerszymanski.github.io/berlinwalk-widgets/brand/fonts/wobby/Wobby-Regular.woff2';
  // The one public copy of the Bold file lives in brand/fonts/wobby/ (private font: served only so the store and the site header can set their menus in the brand face; never copy it elsewhere).
  const WOBBY_BOLD_URL=asset('../../brand/fonts/wobby/Wobby-Bold.woff2');
  try {if(!document.getElementById('bw-storefront-fonts')){const style=document.createElement('style');style.id='bw-storefront-fonts';style.textContent=[['Fraunces','Fraunces-Variable','100 900'],['Space Grotesk','SpaceGrotesk-Variable','300 700'],['IBM Plex Mono','IBMPlexMono-Regular','400 600'],['DM Serif Display','DMSerifDisplay-Regular','400']].map(([family,file,weight])=>`@font-face{font-family:'${family}';src:url("${asset('fonts/'+file+'-rest.woff2')}") format("woff2");font-weight:${weight};font-display:swap;unicode-range:${FONT_REST}}\n@font-face{font-family:'${family}';src:url("${asset('fonts/'+file+'-latin.woff2')}") format("woff2");font-weight:${weight};font-display:swap;unicode-range:${FONT_LATIN}}`).join('\n')+`
/* Non-breaking hyphen (19 Dec 2026, Yusuf: "Evet, tanımla"): product names write "T‑shirt" with U+2011, which Fraunces, Space Grotesk, Georgia, Times and Arial lack, so a browser without its own fallback font drew a boxed "?". These one-glyph files hold each font's own hyphen mapped to U+2011 (tools/make-nbhyphen-fonts.py, about 1 KB each). Declared after the Latin and rest parts, so the browser tries them first for that one character. */
@font-face{font-family:'Fraunces';src:url("${asset('fonts/Fraunces-Variable-nbhyphen.woff2')}") format("woff2");font-weight:100 900;font-display:swap;unicode-range:U+2011}
@font-face{font-family:'Space Grotesk';src:url("${asset('fonts/SpaceGrotesk-Variable-nbhyphen.woff2')}") format("woff2");font-weight:300 700;font-display:swap;unicode-range:U+2011}
/* Wobby, the Walk of Berlin headline face (25 Nov 2026). Regular (400) draws the headings; Bold (700) draws the top level of the store menu (second change, same day) and is never faked: the stylesheet sets font-synthesis none. The Regular file is the Wix-hosted brand font with TrueType outlines (CORS *, immutable); the Bold file is the brand Wobby-Bold.woff2 byte for byte, served from brand/fonts/wobby/ (the same copy the site header menu uses). Registered here on the document like the others; the shadow stylesheet only names the family. */
@font-face{font-family:"Wobby";src:url("${WOBBY_URL}") format("woff2");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"Wobby";src:url("${WOBBY_BOLD_URL}") format("woff2");font-weight:700;font-style:normal;font-display:swap}
/* Metric-matched stand-ins (27 Oct 2026): while a font file is still downloading, Safari shows the fallback; these two are scaled to the real fonts' widths (measured on the 600-weight headline: Fraunces is about 10% narrower than Georgia Bold, Space Grotesk about 8% wider than Arial) so the headline and the body text hardly change size when the real font arrives. */
@font-face{font-family:'Fraunces Fallback';src:local('Georgia Bold'),local('Georgia-Bold'),local('Georgia');font-weight:100 900;size-adjust:90%}
@font-face{font-family:'Space Grotesk Fallback';src:local('Arial'),local('Helvetica');size-adjust:108%}`;(document.head||document.documentElement).appendChild(style);
    // Start the two fonts above the fold now instead of when the first line of text is laid out inside the shadow root.
    for(const file of ['Fraunces-Variable-latin.woff2','SpaceGrotesk-Variable-latin.woff2','IBMPlexMono-Regular-latin.woff2']){if([...document.querySelectorAll('link[rel="preload"][as="font"]')].some(link=>link.href===asset('fonts/'+file)))continue;const link=document.createElement('link');link.rel='preload';link.as='font';link.type='font/woff2';link.crossOrigin='anonymous';link.href=asset('fonts/'+file);document.head.appendChild(link);}
    // Wobby is 10-12 KB per weight: start both with the others so the headings and the menu are in it when the box is shown (design2.js waits for them).
    for(const url of [WOBBY_URL,WOBBY_BOLD_URL]){if([...document.querySelectorAll('link[rel="preload"][as="font"]')].some(link=>link.href===url))continue;const link=document.createElement('link');link.rel='preload';link.as='font';link.type='font/woff2';link.crossOrigin='anonymous';link.href=url;document.head.appendChild(link);}}}catch{}
  }
  // One price format everywhere: euro sign, two decimals, dot separator ("€24.90"); ys-de.js turns it into "24,90 €" on German pages.
  // Wix's own formatted text (formattedPrice, formattedAmount) is never shown: it follows the site's regional format (en-DE since
  // 10 Nov 2026, "34,90€") and mixed two formats on one page. Every price is built here from Wix's numbers.
  const money = (currency, major) => {const number=Number(major);if(major===''||major===null||major===undefined||!Number.isFinite(number))return '';const code=String(currency||'').toUpperCase();return ({EUR:'€',USD:'$',GBP:'£'}[code]||(code?code+' ':''))+number.toFixed(2);};
  const url = value => {if(typeof value!=='string'||!value.trim())return '#';try {const u = new URL(value, 'https://www.walkofberlin.com');return u.protocol === 'https:' ? u.href : '#';} catch {return '#';}};
  // P29-EDITION-LINKS:BEGIN
  const EDITION_UTMS = ['utm_source','utm_medium','utm_campaign','utm_content'];
  const EDITION_SOURCES = new Set(['newsletter','instagram','facebook','whatsapp','short_link','store','meta','google','blog','tool']);
  function editionHref(value, search=location.search) {
    const href=url(value); if(!href.startsWith('https://editions.walkofberlin.com/'))return href;
    const target=new URL(href);
    const incoming=new URLSearchParams(search); if(!EDITION_SOURCES.has(incoming.get('utm_source')))return href;
    for(const key of EDITION_UTMS){target.searchParams.delete(key);if(incoming.has(key))target.searchParams.set(key,Array.from(incoming.get(key)).slice(0,120).join(''));}
    return target.href;
  }
  // Preserve the rendered four fields after the existing campaign click listener runs;
  // its consented tracking and any other query parameters remain untouched.
  const editionClicks=new WeakMap();
  window.addEventListener('click',event=>{
    const path=event.composedPath();if(!path.some(node=>node?.tagName==='BW-STOREFRONT'))return;
    const anchor=path.find(node=>node?.tagName==='A'&&node.href?.startsWith('https://editions.walkofberlin.com/'));
    if(anchor)editionClicks.set(event,{anchor,href:anchor.href});
  },true);
  // P29-EDITION-LINKS:END
  // Cart amounts (Wix price objects: amount as a decimal string). The store sells in EUR only (site paymentCurrency).
  const textMoney = value => {const raw=value?.amount;return raw!==undefined&&raw!==null&&raw!==''&&Number.isFinite(Number(raw))?money('EUR',raw):(value?.formattedAmount||'Not confirmed');};
  const nativeImage = value => {if(typeof value!=='string')return '#';const match=/^wix:image:\/\/v1\/([^/#?]+)(?:\/|#|\?|$)/.exec(value);if(match&&/^[a-zA-Z0-9_.~%-]+$/.test(match[1]))return 'https://static.wixstatic.com/media/'+match[1];return url(value);};
  const json = value => {try{return JSON.parse(value || 'null');}catch{return null;}};
  // Wix's own shop pages are hidden for good on every store page (25 Dec 2026, Yusuf, after a slow line showed him Wix's design: "Bu Wix'in tasarımına düşmemesi lazım").
  // Until then three timers (12 s in the head guard, 20 to 60 s here) and every load error opened them. Now a slow or lost file, a late Wix start and a lost answer only mean waiting:
  // the loading box stays, the files and the catalogue are asked for again (retryLoad, start, askAgain), and stall() shows a small note with a "Try again" button.
  // This class is set in one place only: the visitor taps "Open the original cart" on the cart page (action native-fallback).
  // Own catalogue copy (data/catalog-snapshot.json, refreshed hourly by the Mac mini). Older than this, the loading view goes back to grey price bars.
  const CATALOG_SNAPSHOT_MAX_AGE = 36*3600000;
  const BRIDGE_RESEND_MS = Object.freeze([500, 1000, 1500, 2000, 2500, 3000, 3500, 4000, 5000, 6000, 7000, 8500, 10500, 13000, 16000]);
  const ACK_RESCUE_MS = 2000;   // 1 Dec 2026: how long a page with a proven lost bridge answer waits for render-state before it shows the store anyway (noteLostAnswer)
  const ACK_LIMIT_MS = 6000;   // 25 Dec 2026: longest wait for the answer to shop-render-ready (sendRenderReady)
  // Early product view (19 Nov 2026): what the visitor chose survives Wix swapping the server-rendered copy of this element for a new one.
  let earlyCarry = null;
  const releaseNative = () => {try{document.documentElement.classList.add('bw-shop-native');}catch{}};
  // "Your West Berlin Street in 1979" (22 Nov 2026, local candidate, nothing live): the sister of the 1928 poster and digital file, May 1979 aerial of West Berlin and the strip of East Berlin along the Wall.
  // ONE place for its ids and addresses; every other file gets them from here (street-configurator-1979.js receives this object). The digital file is the Wix
  // product created 22 Nov 2026 (hidden until Yusuf says go, no custom text fields on the product itself, like the 1928 digital file).
  const YS1979_DIGITAL_ID = 'f26c918b-d0cf-1089-2e1d-853bd7190129';
  const YS1979 = Object.freeze({posterId:'923c7a4c-93fe-460a-8e53-1ef546906021',digitalId:YS1979_DIGITAL_ID,
    framedId:'c438afb4-ad5d-4e9e-a2b3-280c29eb80de',canvasId:'0f55e7a9-de79-436e-8b57-bc5c8f2e1892',
    slug:'your-west-berlin-street-in-1979-personalised-aerial-print',digitalSlug:'your-west-berlin-street-in-1979-digital-file',
    path:'/product-page/your-west-berlin-street-in-1979-personalised-aerial-print',digitalPath:'/product-page/your-west-berlin-street-in-1979-digital-file',
    page1928:Object.freeze({en:'https://walkofberlin.com/product-page/your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm',de:'https://walkofberlin.com/de/product-page/your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm'}),
    sources:'https://walkofberlin.com/sources?post=your-street-1979'});
  // House poster "What These Walls Have Seen" / "Wenn Wände reden könnten" (30 Nov 2026): the Wix products created hidden on 30 Nov 2026 (poster 25bc8435, digital file ec193a7d). ONE place for its ids and addresses.
  // The page itself stays dark until data/house-cv.json says {"on": true} (YS_HOUSE_SW above) AND the products are visible in Wix; with the switch off nothing here is read or drawn.
  const YSHOUSE = Object.freeze({posterId:'25bc8435-341a-4abf-8341-ca64dfbe1b75',digitalId:'ec193a7d-99dc-006e-674f-8b94a7c9cf06',
    slug:'what-these-walls-have-seen-personalised-house-print',digitalSlug:'what-these-walls-have-seen-digital-file',
    path:'/product-page/what-these-walls-have-seen-personalised-house-print',digitalPath:'/product-page/what-these-walls-have-seen-digital-file',
    dry:false,
    page1928:YS1979.page1928,
    sources:'https://walkofberlin.com/sources?post=your-house-cv'});
  // This native digital SKU uses the same required map configurator, never a generic product add.
  const PRODUCT_VIEW_ALIASES = Object.freeze({'33c1b670-fadc-4bcf-a1a5-82cc14b668ea':Object.freeze({productId:'8aaf5412-7f21-42c7-acfb-85dd8417d68c',format:'framed'}),'6cf293bb-ae66-4cc0-a028-e6c08a15b325':Object.freeze({productId:'8aaf5412-7f21-42c7-acfb-85dd8417d68c',format:'canvas'}),'9b6fbecf-32e4-27dc-f3e6-9c887fe7f495': Object.freeze({productId:'8aaf5412-7f21-42c7-acfb-85dd8417d68c',format:'digital'}),[YS1979_DIGITAL_ID]:Object.freeze({productId:YS1979.posterId,format:'digital'}),[YS1979.framedId]:Object.freeze({productId:YS1979.posterId,format:'framed'}),[YS1979.canvasId]:Object.freeze({productId:YS1979.posterId,format:'canvas'}),[YSHOUSE.digitalId]:Object.freeze({productId:YSHOUSE.posterId,format:'digital'})});
  // Which loading picture an address gets (26 Nov 2026): 'poster' for the two street posters, 'digital' for their two digital-file pages, null for every other address (every other product type, every alias).
  // The digital-file addresses resolve to the POSTER's product id in the loading route (SKELETON_PRODUCTS), so the id alone cannot tell the two apart: the exact path (without /de) and that id decide together.
  // tests/ys-picture.test.mjs pins this table and runs the function on every product address of SKELETON_PRODUCTS.
  const YS_PICTURE_PAGES = Object.freeze({
    '/product-page/your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm':Object.freeze({kind:'poster',productId:'8aaf5412-7f21-42c7-acfb-85dd8417d68c'}),
    '/product-page/your-berlin-street-in-1928-digital-file':Object.freeze({kind:'digital',productId:'8aaf5412-7f21-42c7-acfb-85dd8417d68c'}),
    [YS1979.path]:Object.freeze({kind:'poster',productId:YS1979.posterId}),
    [YS1979.digitalPath]:Object.freeze({kind:'digital',productId:YS1979.posterId}),
    // 30 Nov 2026: the framed and canvas addresses (aliases of the two posters) draw the poster picture too; the loading route names the poster id once the context is read.
    '/product-page/your-berlin-street-in-1928-framed-print':Object.freeze({kind:'framed',productId:'8aaf5412-7f21-42c7-acfb-85dd8417d68c'}),
    '/product-page/your-berlin-street-in-1928-canvas-print':Object.freeze({kind:'canvas',productId:'8aaf5412-7f21-42c7-acfb-85dd8417d68c'}),
    '/product-page/your-west-berlin-street-in-1979-framed-print':Object.freeze({kind:'framed',productId:YS1979.posterId}),
    '/product-page/your-west-berlin-street-in-1979-canvas-print':Object.freeze({kind:'canvas',productId:YS1979.posterId}),
    // 1 Dec 2026 (Yusuf, 30 Nov: "ilk önce diğer tasarım geliyor sonra bu yeni bizim tasarım yüklüyor"): the house poster and its digital-file page. The box is the house module's own markup (earlyYsHtml), so the generic product box never shows here.
    [YSHOUSE.path]:Object.freeze({kind:'poster',productId:YSHOUSE.posterId}),
    [YSHOUSE.digitalPath]:Object.freeze({kind:'digital',productId:YSHOUSE.posterId})});
  const ysPictureKind = (pathname,productId,pages=YS_PICTURE_PAGES) => {
    const path=String(pathname||'').split('?')[0].replace(/^\/de(?=\/|$)/,'').replace(/\/$/,'');
    const page=Object.prototype.hasOwnProperty.call(pages,path)?pages[path]:null;
    return page&&page.productId===productId?page.kind:null;
  };
  // 30 Nov 2026 (audit P1, GAP-1): only an address that has a loading picture keeps the host hidden. The old test matched every slug that contains the street names, so the two 1928 gift pages stayed blank until the finished page came.
  const ysPicturePath = (pathname,pages=YS_PICTURE_PAGES) => {
    const path=String(pathname||'').split('?')[0].replace(/^\/de(?=\/|$)/,'').replace(/\/$/,'');
    return Object.prototype.hasOwnProperty.call(pages,path);
  };
  // The two 1928 gift pages have no loading picture yet (their own configurator is drawn by gift.js): the host stays hidden until reveal, as before, instead of showing the generic product box that the finished page then replaces (review 30 Nov 2026).
  // The words mountCalendar writes into the buy step at once (calendar-configurator.js is a protected file, so they are kept here; tests/all-pages2-personal.test.mjs compares them with the page's own text table in ys-de.js).
  const CALENDAR_EARLY_WORDS = Object.freeze({en:Object.freeze({summary:'Wall calendar 2027\u00a0· English',why:'Add at least one place to continue.',count:'0 of 12',caption:'Cover · Brandenburger Tor · My pick',hint:'This is an example. Add your first place and it appears here.'}),de:Object.freeze({summary:'Wandkalender 2027\u00a0· Deutsch',why:'Füge mindestens einen Ort hinzu, um weiterzumachen.',count:'0 von 12',caption:'Deckblatt · Brandenburger Tor · Meine Auswahl',hint:'Das ist ein Beispiel. Füge deinen ersten Ort hinzu, dann erscheint er hier.'})});
  // The two 1928 gift pages have their own loading view (earlyGiftHtml, second pass 30 Nov 2026): 'digital', 'poster' or null from the exact address. The host stays hidden (ysGiftHold) until that view is on screen, exactly like the street pictures, so the generic box can never show there.
  const ysGiftKind = (pathname) => (/^\/product-page\/gift-your-berlin-street-in-1928-(digital|poster)-gift$/.exec(String(pathname||'').split('?')[0].replace(/^\/de(?=\/|$)/,'').replace(/\/$/,''))||[])[1]||null;
  const ysGiftHold = (pathname) => /^\/product-page\/gift-your-(?:west-)?berlin-street-in-(?:1928|1979)(?:-|$)/.test(String(pathname||'').split('?')[0].replace(/^\/de(?=\/|$)/,'').replace(/\/$/,''));
  // The address whose loading picture was already on screen in this document. Wix swaps the element once while it starts; the swapped-in copy must not hide the store again (audit P7, CR-9, CN-6: 50-100 ms of nothing, 1.3-3.5 s in).
  let ysPaintedPath = '';
  // The last loading picture of a street page, kept for the swapped-in copy of the element (it is drawn again in the first frame, before that copy has its own data).
  let ysBoxCarry = null;
  // 24 Dec 2026 (Yusuf: the 1928 page opened late): the loading box of the plain 1928 page has a real address box. What is typed before the page takes over is kept here (one page load, nothing is stored on the device) and handed to the page's own box.
  const ysTyped = {path: '', value: '', focus: false};
  // 24 Dec 2026: while Wix starts it sends the cursor to its own SCROLL_TO_TOP and swaps this element, and then the page replaces the loading box. A phone closes its keyboard as soon as no field has the cursor, and a script cannot open it again, so letters were lost. While somebody types an address, a spare invisible field takes the cursor in the same moment, collects the letters and hands both to the next box. Nothing is stored or counted.
  const ysKeep = {node: null, room: null, want: false, watcher: null, native: null, own: null, timer: 0, y: 0, busy: 0,
    lost() {const a=document.activeElement;return !a||a===document.body||a===document.documentElement||a.id==='SCROLL_TO_TOP';},
    held() {return !!this.node&&document.activeElement===this.node;},
    ours() {return document.activeElement?.localName==='bw-storefront';},
    seen() {if(ysKeep.want&&!ysKeep.busy)ysKeep.y=scrollY;},
    // The swap makes the document short for a moment and the browser jumps to the top: with the keyboard open the field is then behind it. `room` keeps the document as long as it was; settle() goes back to where the visitor was, only when the field cannot be seen.
    settle(q) {
      clearTimeout(this.busy);this.busy=setTimeout(()=>{this.busy=0;this.seen();},900);
      const back=()=>{if(!this.want||!q.isConnected||!(this.held()||this.ours()))return;const at=q.getBoundingClientRect(),v=window.visualViewport,top=v?v.offsetTop:0,end=top+(v?v.height:innerHeight);const by=scrollY-this.y;if(at.width&&(at.top<top||at.bottom>end)&&Math.abs(by)>2&&at.top+by>=top&&at.bottom+by<=end)scrollTo({top:this.y,behavior:'instant'});};
      back();const until=performance.now()+300,frame=()=>{back();if(this.want&&performance.now()<until)requestAnimationFrame(frame);};requestAnimationFrame(frame);setTimeout(back,700);
    },
    start(q, root) {
      if(!this.want){this.y=scrollY;addEventListener('scroll',this.seen,{passive:true});}
      this.want=true;clearTimeout(this.timer);this.timer=setTimeout(()=>this.stop(),90000);
      if(!this.native){const native=this.native=HTMLElement.prototype.focus;this.own=HTMLElement.prototype.focus=function(...args){if(this.id==='SCROLL_TO_TOP'&&ysKeep.want)return;return native.apply(this,args);};}
      if(!this.node){
        const n=this.node=document.createElement('input');n.type='search';n.tabIndex=-1;n.maxLength=80;n.setAttribute('aria-label',q.getAttribute('aria-label')||q.labels?.[0]?.textContent||q.placeholder||'');
        for(const [k,v] of [['data-bw-ys-keep',''],['autocomplete','off'],['autocorrect','off'],['autocapitalize','words'],['spellcheck','false'],['enterkeyhint','search']])n.setAttribute(k,v);
        for(const type of ['input','focusout'])n.addEventListener(type,ysConsentFocus);
        n.addEventListener('input',()=>{ysTyped.value=n.value;const root=document.querySelector('bw-storefront')?.shadowRoot,own=root?.querySelector('.surface:not([hidden]) [data-ys="q"]'),box=own||root?.querySelector('.skeleton [data-yb-q]');if(box&&box.value!==n.value){box.value=n.value;if(own)own.dispatchEvent(new Event('input',{bubbles:true}));}});
        n.addEventListener('blur',()=>setTimeout(()=>{if(this.want&&!this.held()&&document.hasFocus()&&!this.ours())this.left();},0));   // the visitor closed the keyboard, tapped elsewhere or got the cookie window
        const room=this.room=document.createElement('div');room.setAttribute('aria-hidden','true');room.style.cssText=`position:absolute;left:0;top:0;width:1px;height:${document.documentElement.scrollHeight}px;visibility:hidden;pointer-events:none;z-index:-1`;
        document.body.append(room,n);
      }
      const at=q.getBoundingClientRect();if(at.width)this.node.style.cssText=`position:absolute;left:${Math.round(at.left+scrollX)}px;top:${Math.round(at.top+scrollY)}px;width:${Math.max(1,Math.min(Math.round(at.width),document.documentElement.clientWidth-Math.round(at.left+scrollX)))}px;height:${Math.round(at.height)}px;margin:0;padding:0;border:0;opacity:0;font-size:16px;pointer-events:none;z-index:-1`;
      this.watch(root);
    },
    watch(root) {if(!this.want||!root)return;this.watcher?.disconnect();(this.watcher=new MutationObserver(()=>{if(root.host?.hidden)this.stop();else this.take();})).observe(root,{childList:true,subtree:true});},
    take() {if(!this.want||!this.node||this.held()||!this.lost())return;this.node.value=ysTyped.value;this.node.focus({preventScroll:true});ysRestoreCaret(this.node);this.settle(this.node);},
    give(q) {
      if(!this.lost()&&!this.held()&&!this.ours())return;   // never out of the cookie window or another field
      if(this.held()&&q.value!==this.node.value){q.value=this.node.value;q.dispatchEvent(new Event('input',{bubbles:true}));}
      if (this.want && this.node && ysUserInput.has(this.node) && q.value === ysTyped.value) ysUserInput.add(q);
      q.focus({preventScroll:true});ysRestoreCaret(q);
      if(this.want)this.settle(q);
    },
    left() {const host=document.querySelector('bw-storefront');if(host){host.ysFocusUntil=0;if(host.ysTypedCarry)host.ysTypedCarry.focus=false;}this.stop();},   // the visitor went elsewhere: the cursor is not pulled back
    stop() {this.want=false;ysTyped.focus=false;clearTimeout(this.timer);clearTimeout(this.busy);this.busy=0;removeEventListener('scroll',this.seen);this.watcher?.disconnect();this.watcher=null;if(this.native&&HTMLElement.prototype.focus===this.own)HTMLElement.prototype.focus=this.native;this.native=this.own=null;const n=this.node,room=this.room;this.node=this.room=null;n?.remove();room?.remove();}
  };
  // Only resume typing interrupted by the blocking cookie dialog. The UIM strip
  // never takes the focus and the consent controls own all decisions.
  const ysUserInput = new WeakSet();
  let ysConsentCaret = null;
  function ysRestoreCaret(q) {
    const pos = ysConsentCaret;
    try {
      if (pos && q.value.length === pos.length) q.setSelectionRange(pos.start,pos.end,pos.direction);
      else q.setSelectionRange(q.value.length,q.value.length);
    } catch {}
  }
  // A delayed cart response can replace the finished form, too. Use the
  // existing eight-second handover only while a visitor is actually typing.
  function ysRejoinTyping(host,input) {
    const until = Date.now()+8000;
    host.ysTypedCarry = {value:input.value,focus:true,until};
    host.ysFocusUntil = until;
    ysTyped.value = input.value;
    ysKeep.start(input,host.shadowRoot);
    clearTimeout(ysKeep.timer);
    ysKeep.timer = setTimeout(()=>ysKeep.stop(),8000);
    ysUserInput.add(ysKeep.node);
  }
  function ysConsentFocus(event) {
    const q = event.target;
    if (!q.value || !['input','focusout'].includes(event.type)) return;
    if (location.pathname.replace(/^\/de\//,'/').replace(/\/$/,'') !== new URL(YS_MULTI_PAGE).pathname || /[?&]homes=[23]/.test(location.search)) return;
    if (event.type === 'input' && event.isTrusted) {
      const root = q.getRootNode(), host = root.host;
      if (!ysKeep.want && root.activeElement === q && q.matches('.surface [data-ys="q"]') &&
          host?.ysInitialFormUntil > Date.now() && !host.ys?.lat && !(host.ys?.homesCount > 1)) ysRejoinTyping(host,q);
      ysUserInput.add(q);
      if (ysKeep.want && ysKeep.node) ysUserInput.add(ysKeep.node);
    }
    if (event.type !== 'focusout' || !ysUserInput.has(q)) return;
    const modal = document.getElementById('bw-consent-banner');
    if (modal?.dataset.bwMode !== 'modal' || !modal.contains(event.relatedTarget)) return;
    const value = q.value, url = location.href;
    const pos = {start:q.selectionStart,end:q.selectionEnd,direction:q.selectionDirection,length:value.length};
    ysKeep.left();
    const life = new AbortController(), options = {capture:true,signal:life.signal};
    let timer, deadline, resumed = false;
    const cancel = () => {
      clearInterval(timer); clearTimeout(deadline); life.abort();
      if (ysConsentCaret === pos) ysConsentCaret = null;
    };
    const away = e => {
      const first = e.composedPath()[0];
      if (!resumed && e.target.closest?.('#bw-consent-banner,#usercentrics-cmp-ui')) return;
      if (e.type === 'focusin' && (first.id === 'SCROLL_TO_TOP' || resumed && first.matches?.('[data-yb-q],[data-bw-ys-keep],[data-ys="q"]'))) return;
      cancel();
    };
    const resume = () => {
      if (life.signal.aborted || resumed) return;
      if (location.href !== url || document.hidden || !document.hasFocus()) return cancel();
      // Settings hides the card. Only removal after a decision allows a return.
      if (document.getElementById('bw-consent-banner')) return;
      try { if (window.UC_UI?.isConsentRequired?.() !== false) return; } catch { return cancel(); }
      if (!ysKeep.lost()) return;
      const blocking = node => node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden';
      if ([...document.querySelectorAll('[aria-modal="true"],dialog[open]')].some(blocking)) return cancel();
      const host = document.querySelector('bw-storefront');
      if (host?.ys?.lat || host?.ys?.homesCount > 1) return cancel();
      const root = host?.shadowRoot;
      const input = root && [...root.querySelectorAll('.surface [data-ys="q"],.skeleton [data-yb-q]')].find(el => el.getClientRects().length && !el.disabled);
      if (!input) return;
      if (input.value !== value || input.readOnly || !blocking(input) || input.closest('[inert]')) return cancel();
      resumed = true; clearInterval(timer); clearTimeout(deadline);
      // A late Wix rebuild may still replace the field. Keep the range only
      // until the very next user action and never write text into another field.
      ysConsentCaret = pos;
      deadline = setTimeout(cancel,8000);
      ysKeep.give(input);
      if (root.activeElement !== input) return cancel();
      if (input.matches('[data-ys="q"]')) ysRejoinTyping(host,input);
    };
    for (const type of ['focusin','pointerdown','keydown','input']) document.addEventListener(type,away,options);
    for (const type of ['pagehide','popstate','hashchange']) window.addEventListener(type,cancel,options);
    document.addEventListener('visibilitychange',cancel,options);
    // Browser activation is still present on the same click. The interval
    // also handles an async decision, a settings panel or a mid-swap click.
    document.addEventListener('click',resume,{signal:life.signal});
    timer = setInterval(resume,150);
    deadline = setTimeout(cancel,90000);
  }

  let pendingTree = null;
  // The last known cart of this browser (30 Nov 2026, audit CN-1, CN-2): how many lines in which group, written to this tab's session storage whenever the cart is known (functional storage, gone when the tab closes), read by the loading view, removed when checkout starts. No names, prices or addresses. A cart that is unknown (first visit, new tab, cleared storage, older than 12 hours) gets a neutral box instead of a guess.
  const CART_MEMORY_KEY = 'bw-cart-last-v1', CART_MEMORY_MAX_AGE = 12 * 3600 * 1000, CART_GROUP_LABELS = ['Shipped to you', 'Download', 'Sent by email', 'Delivery type to confirm'];
  const cartMemoryRead = () => {
    try{const m=JSON.parse(sessionStorage.getItem(CART_MEMORY_KEY)||'null');
      if(!m||m.v!==1||!Number.isFinite(m.at)||Date.now()-m.at>CART_MEMORY_MAX_AGE||m.at>Date.now()+60000||!Number.isInteger(m.count)||m.count<0||!Array.isArray(m.groups))return null;
      const groups=m.groups.map(g=>[g?.[0],g?.[1]]).filter(([kind,lines])=>Number.isInteger(kind)&&kind>=0&&kind<CART_GROUP_LABELS.length&&Number.isInteger(lines)&&lines>0).map(([kind,lines])=>[kind,Math.min(6,lines)]);
      if(m.count>0&&!groups.length)return null;
      return {count:m.count,groups:m.count>0?groups:[]};
    }catch{return null;}
  };
  const cartMemoryWrite = value => {try{sessionStorage.setItem(CART_MEMORY_KEY,JSON.stringify({v:1,at:Date.now(),...value}));}catch{}};
  // Checkout starts: the cart is about to become an order, so the next visit must not draw it again from memory (review 30 Nov 2026).
  const cartMemoryClear = () => {try{sessionStorage.removeItem(CART_MEMORY_KEY);}catch{}};
  // 1928 multi-buy (Yusuf, 9 Nov 2026, after order #10166: three addresses, three trips through the page). Wix applies automatic discount rules on these four
  // products by their count in the cart. DISPLAY ONLY here: no price, cart line, quote or checkout logic is changed.
  // 10 Dec 2026 (owner decision): 2 prints 10 %, 3 or more 15 %, counted over the poster AND digital file of four personalised families, mixed freely (1928 street and homes, 1979, house, Berlin tree). Framed and canvas never count.
  const YS_1928_IDS = Object.freeze(['8aaf5412-7f21-42c7-acfb-85dd8417d68c','9b6fbecf-32e4-27dc-f3e6-9c887fe7f495','86b55ab4-f8d4-4720-9763-5ee20f5cc0ac','64a55858-b960-02d7-53b5-7f6761c19957']);
  const YS_MULTI_IDS = Object.freeze([...YS_1928_IDS,YS1979.posterId,YS1979_DIGITAL_ID,YSHOUSE.posterId,YSHOUSE.digitalId,TREE_POSTER_ID,TREE_DIGITAL_ID]);   // the ids themselves live once, where each family defines them
  const YS_MULTI_DIGITAL = Object.freeze(['9b6fbecf-32e4-27dc-f3e6-9c887fe7f495','64a55858-b960-02d7-53b5-7f6761c19957']);
  const YS_MULTI_PAGE = 'https://walkofberlin.com/product-page/your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm';
  // The two Homes addresses (your-berlin-homes-in-1928-...) are in the public sitemap but are not store pages: the 1928 page draws the Homes print itself (?homes=2, 29 Nov 2026). The store never answered there, so after 20 s Wix's bare form appeared (audit P9). They open the matching 1928 view at once.
  const homesRedirectTarget = (pathname,search='') => {
    const m=/^(\/de)?\/product-page\/your-berlin-homes-in-1928-(personalised-aerial-print|digital-file)\/?$/.exec(String(pathname||''));if(!m)return null;
    const q=new URLSearchParams(search||'');q.set('homes','2');if(m[2]==='digital-file'){q.set('more','1');q.set('f','digital');}if(m[1])q.set('lang','de');
    return (m[1]||'')+'/product-page/your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm?'+q.toString();
  };
  const YS_MULTI_SIZES = Object.freeze({'30x40':'30 x 40 cm','45x60':'45 x 60 cm'});
  // German cart (9 Nov 2026): a shopper who used the German 1928 page in this tab sees the cart in German too. Read from the same functional
  // sessionStorage record the 1928 page writes on add (format, size, paper, language; no address, no text, no id).
  const ysGermanTab = () => {try{const k=JSON.parse(sessionStorage.getItem('bwYsLastChoice')||'null');return !!k&&k.lang==='de'&&Date.now()-Number(k.at)<864e5;}catch(e){return false;}};
  // German checkout (10 Nov 2026, Yusuf "Evet, hazırla"). Wix opens its checkout in the cart page's language, so a German buyer who
  // goes to /de/cart-page gets the German checkout (tested 10 Nov: /de/cart-page > Checkout = /de/checkout, all German). Wix serves /de/
  // only while the German language is VISIBLE (404 while hidden), so DE_CHECKOUT stays false until German goes live; then set it true and
  // bump the asset version. A visitor already on a /de/ page can only be there while German is visible, so /de/ pages use it anyway.
  // 11 Nov 2026 (Yusuf "tamam bitirelim"): German is VISIBLE, the -de legal pages, German checkout policies and the German order email are live.
  const DE_CHECKOUT = true;
  const dePath = () => {try{return /^\/de(?:\/|$)/.test(location.pathname);}catch(e){return false;}};
  const deCart = german => !!german&&(DE_CHECKOUT||dePath());
  const cartPageUrl = german => deCart(german)?'https://www.walkofberlin.com/de/cart-page':'https://www.walkofberlin.com/cart-page'+(german?'?lang=de':'');
  // A /de/ page is German: its address gets ?lang=de once, so every module that already reads ?lang=de (this element, ys-de.js, the
  // 1928 configurator and its print data, the campaign session) treats it as German without its own /de/ check.
  try{if(dePath()){const q=new URLSearchParams(location.search);if(q.get('lang')!=='de'){q.set('lang','de');history.replaceState(history.state,'',location.pathname+'?'+q.toString()+location.hash);}}}catch(e){}
  // The saving line (9 Nov 2026). Wix keeps one coupon per cart; the 1928 tier coupon and any other code never stack. The line uses Wix's own
  // numbers only and is shown when it is above 0 and the column adds up. Two documented shapes: the discount sits in priceSummary.discount
  // (subtotal before it), or an item-level coupon lowers priceSummary.subtotal and only appliedDiscounts carries its amount; then the cart's own
  // subtotal must equal the quote subtotal plus that amount. With tax included in prices the tax row does not add ("Included tax").
  const quoteSaving = (quote, cartSubtotal) => {const c=m=>m&&typeof m.amount==='string'&&/^\d+(?:\.\d+)?$/.test(m.amount)?Math.round(Number(m.amount)*100):null;
    const d=c(quote?.discount)||0,cp=c(quote?.coupon?.amount)||0,sub=c(quote?.subtotal),tax=c(quote?.tax),total=c(quote?.total),ship=quote?.shipping?c(quote.shipping):0,cs=c(cartSubtotal);
    if([sub,tax,total,ship].some(v=>v===null))return null;
    const fits=(shown,off)=>{const base=shown-off+ship;return Math.abs(base+tax-total)<=1?{included:false}:Math.abs(base-total)<=1?{included:true}:null;};
    // Black Week (20 Nov 2026): the cart page applies that coupon itself and the quote reports it as coupon.kind 'bw' (ours false). Its line reads
    // "Black Week −25%" (ys-de.js: "Black Week −25 %") with the same amount; the 1928 multi-print saving keeps its own label, any other code stays "Discount".
    const same=!d||!cp||Math.abs(d-cp)<=1,kind=quote.coupon?.kind;
    const label=same&&kind==='bw'?'Black Week −25%':same&&(quote.coupon?.ours||kind==='multi')?'Multi-print saving':'Discount';
    if(d>0){const ok=fits(sub,d);return ok?{...ok,label,amount:quote.discount,subtotal:quote.subtotal}:null;}
    if(cp>0&&cs!==null&&Math.abs(cs-(sub+cp))<=1){const ok=fits(cs,cp);return ok?{...ok,label,amount:quote.coupon.amount,subtotal:cartSubtotal}:null;}
    return null;};
  // projectCart() returns Size / Paper / Frame AND personal fields as title-value pairs.
  // Read the original basket before dispatch. receive() replaces it before request() resolves.
  // Keep the expected fields in memory only until the response. No customer fields in events.
  function ysCartProof(before, payload, euros) {
    const expected = new Map(Object.entries({...payload.choices, ...payload.customTextFields}));
    const cents = money => {
      const raw = money?.amount;
      if (typeof raw !== 'string' || !/^\d+(?:\.\d{1,2}0*)?$/.test(raw)) return null;
      const n = Math.round(Number(raw) * 100);
      return Number.isSafeInteger(n) ? n : null;
    };
    const read = cart => {
      if (!Array.isArray(cart?.lines)) return null;
      let total = 0, product = 0, matching = 0, incomplete = false;
      const rows = [], ids = new Set();
      for (const line of cart.lines) {
        if (!Number.isSafeInteger(line?.quantity) || line.quantity < 1) return null;
        if (line.lineItemId) {
          if (ids.has(line.lineItemId)) return null;
          ids.add(line.lineItemId);
        }
        total += line.quantity;
        if (line.productId !== payload.productId) continue;
        product += line.quantity;
        if (!Array.isArray(line.customText)) { incomplete = true; continue; }
        const fields = new Map();
        for (const field of line.customText) {
          if (typeof field?.title !== 'string' || typeof field.value !== 'string' || fields.has(field.title)) return null;
          fields.set(field.title, field.value);
        }
        if ([...expected.keys()].some(key => !fields.has(key))) { incomplete = true; continue; }
        if (fields.size !== expected.size || [...expected].some(([key,value]) => fields.get(key) !== value)) continue;
        matching += line.quantity;
        rows.push({id:line.lineItemId, quantity:line.quantity, unit:cents(line.unitPrice), sum:cents(line.lineTotal),
          malformed:(line.unitPrice != null && cents(line.unitPrice) == null) || (line.lineTotal != null && cents(line.lineTotal) == null)});
      }
      if (cart.count != null && cart.count !== total) return null;
      return {total, product, matching, rows, incomplete};
    };
    const previous = read(before);
    const price = Number.isFinite(euros) && euros > 0 ? Math.round(euros * 100) : null;
    return answer => {
      if (!previous || answer?.ok !== true || answer.uncertain || answer.refreshRequired || answer.retryAllowed === false ||
          (answer.mutationStatus && answer.mutationStatus !== 'APPLIED')) return 'unverified';
      const cart = answer.cart, added = read(cart);
      if (!added) return 'unverified';
      if (added.product - previous.product !== payload.quantity) return 'mismatch';
      if (previous.incomplete || added.incomplete) return 'unverified';
      if (added.matching - previous.matching !== payload.quantity) return 'mismatch';
      if (added.total - previous.total !== payload.quantity || !cart.currency || !price) return 'unverified';
      if (cart.currency !== 'EUR') return 'mismatch';
      for (const row of added.rows) {
        if (row.id && previous.rows.some(old => old.id === row.id && old.quantity === row.quantity)) continue;
        if (row.malformed || (row.unit == null && row.sum == null)) return 'unverified';
        // Compare projected merchandise prices only. Multi-print coupons and shipping
        // are quoted separately. A reduced line total may accompany a matching unit.
        const full = price * row.quantity;
        if (row.sum != null && row.sum > full) return 'mismatch';
        if (row.unit === price && (row.sum == null || row.sum > 0)) continue;
        if (row.sum === full && (row.unit == null || row.unit >= price)) continue;
        if (row.unit > price && row.sum == null) return 'mismatch';
        return 'unverified';
      }
      return 'confirmed';
    };
  }
  const ysMultiProgress = n => n<=1?'Add one more print and save 10% on both.':n===2?'You save 10% now. A third print makes it 15%.':'You save 15% on all of them.';
  // Street name for "In your cart": the print title only (never the typed address, house number or the customer's own words).
  const YS_SMALL_WORDS = new Set(['der','des','die','dem','den','am','an','im','in','zum','zur','und','von','vom','bei','unter','auf']);
  const ysPlaceName = value => String(value||'').replace(/\s+\d+\s*[a-z]?(?:\s*[-\/]\s*\d+\s*[a-z]?)?$/i,'').trim().toLowerCase().split(/(\s+)/).map((w,i)=>i>0&&YS_SMALL_WORDS.has(w)?w:w.replace(/(^|[-(])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase())).join('').slice(0,32);
  // Neutral shimmer block used by the loading skeleton wherever a price, button or line of text will be.
  // room videos: product id (print and its printable twin) -> asset slug; value = how the video is described
  const ROOM_VIDEOS = {
  "landwehrkanal-feierabend": "The Landwehrkanal Feierabend print",
  "zurueckbleiben-kleistpark": "The Zurückbleiben bitte. Kleistpark print",
  "zurueckbleiben-wittenbergplatz": "The Zurückbleiben bitte. Wittenbergplatz print",
  "zurueckbleiben-alexanderplatz": "The Zurückbleiben bitte. Alexanderplatz print",
  "u8-weinmeisterstrasse": "The U8 Weinmeisterstraße print",
  "u8-blue-above-orange": "The U8 Blue Above Orange print",
  "brandenburger-tor-plakat": "Brandenburger Tor poster",
  "reichstag-plakat": "Reichstag poster",
  "fernsehturm-plakat": "Fernsehturm poster",
  "berliner-mauer-plakat": "Berliner Mauer (Bernauer Straße) poster",
  "checkpoint-charlie-plakat": "Checkpoint Charlie poster",
  "schloss-charlottenburg-plakat": "Schloss Charlottenburg poster",
  "siegessaeule-plakat": "Siegessäule poster",
  "gedaechtniskirche-plakat": "Kaiser-Wilhelm-Gedächtniskirche poster",
  "oberbaumbruecke-plakat": "Oberbaumbrücke poster",
  "rotes-rathaus-plakat": "Rotes Rathaus poster",
  "berliner-dom-plakat": "Berliner Dom poster",
  "neues-museum-plakat": "Neues Museum poster",
  "berliner-dom-cubist": "Berliner Dom poster",
  "neues-museum-cubist": "Neues Museum poster",
  "brandenburger-tor-cubist": "Brandenburger Tor poster",
  "reichstag-cubist": "Reichstag poster",
  "fernsehturm-cubist": "Fernsehturm poster",
  "berliner-mauer-cubist": "Berliner Mauer (Bernauer Straße) poster",
  "checkpoint-charlie-cubist": "Checkpoint Charlie poster",
  "schloss-charlottenburg-cubist": "Schloss Charlottenburg poster",
  "siegessaeule-cubist": "Siegessäule poster",
  "gedaechtniskirche-cubist": "Kaiser-Wilhelm-Gedächtniskirche poster",
  "oberbaumbruecke-cubist": "Oberbaumbrücke poster",
  "rotes-rathaus-cubist": "Rotes Rathaus poster",
  "hufeisensiedlung": "The Hufeisensiedlung print",
  "wedding-fields": "The Wedding Fields print",
  "cafe-achteck-lamplight": "The Café Achteck Lamplight print",
  "moabit-water-ring": "The Moabit Water Ring print",
  "berlin-twelve-districts": "The Berlin Twelve Districts map print",
  "ed-14-strandbad-wannsee": "The Strandbad Wannsee print",
  "ed-15-haus-der-kulturen-der-welt": "The Haus der Kulturen der Welt print",
  "ed-16-bode-museum": "The Bode-Museum print",
  "ed-17-kulturbrauerei": "The Kulturbrauerei print",
  "ed-18-olympiastadion": "The Olympiastadion print",
  "ed-19-maerchenbrunnen": "The Märchenbrunnen print",
  "ed-20-mueggelturm": "The Müggelturm print",
  "ed-21-philharmonie": "The Philharmonie print",
  "ed-22-rummelsburger-bucht": "The Rummelsburger Bucht print",
  "ed-23-neue-nationalgalerie": "The Neue Nationalgalerie print",
  "ed-24-humboldthain": "The Humboldthain print",
  "ed-27-kreuzberg": "The Kreuzberg print",
  "ed-28-kudamm": "The Ku’damm print",
  "ed-32-nikolassee": "The Nikolassee print",
  "ed-25-charlottenburg": "The Charlottenburg print",
  "ed-26-schoeneberg": "The Schöneberg print",
  "ed-29-lankwitz": "The Lankwitz print",
  "ed-30-dahlem": "The Dahlem print",
  "ed-31-frohnau": "The Frohnau print",
  "ed-33-westend": "The Westend print",
  "ed-13-schlesisches-tor": "The Schlesisches Tor print",
  "wittenbergplatz-grenander-hall": "The Wittenbergplatz print",
  "berlin-apartment-queue": "The Berlin Apartment Queue print",
  "berlin-colln-1652-bauhaus": "The Berlin and Cölln 1652 print",
  "lietzensee-the-cut": "The Lietzensee print",
  "berliner-mauer-cyclist": "The Berliner Mauer print",
  "berlin-market-halls": "The Markthallen print",
  "leipziger-platz-octagon": "The Leipziger Platz print",
  "hackescher-markt-curve": "The Hackescher Markt print",
  "kottbusser-tor": "Kottbusser Tor",
  "mehringplatz": "Mehringplatz",
  "strausberger-platz": "Strausberger Platz",
  "gleisdreieck": "Gleisdreieck",
  "steinstuecken": "Steinstücken",
  "street-lights": "Berlin Street Lights",
  "u-bahn-two-sizes": "Two U-Bahn Profiles",
  "berlin-bear": "Berlin Bear",

  "siegessaeule": "Siegessäule",
'berlin-uhr':'The Berlin-Uhr print','ghost-stations':'The Ghost Stations print','world-clock':'The World Clock print','wasserturm':'The Wasserturm print','tv-tower':'The TV Tower print','tram-map':'The Tram Map and the Wall print','bierpinsel':'The Bierpinsel print','osman-kalin':'The Osman Kalın’s Treehouse print','cafe-achteck':'The Café Achteck print','friedrichshain-kreuzberg':'The Friedrichshain-Kreuzberg print','pankow':'The Pankow print','charlottenburg-wilmersdorf':'The Charlottenburg-Wilmersdorf print','spandau':'The Spandau print','steglitz-zehlendorf':'The Steglitz-Zehlendorf print','tempelhof-schoeneberg':'The Tempelhof-Schöneberg print','neukoelln':'The Neukölln print','treptow-koepenick':'The Treptow-Köpenick print','marzahn-hellersdorf':'The Marzahn-Hellersdorf print','lichtenberg':'The Lichtenberg print','reinickendorf':'The Reinickendorf print','ed-01-tempelhof':'The Tempelhof print','ed-02-pink':'The Berlin in Pink print','ed-03-courtyard':'The Through the Courtyard print','ed-04-spaeti':'The Späti print','ed-05-schoenhauser':'The Schönhauser Allee print','ed-06-up-close':'The Berlin, Up Close print','ed-07-window':'The "A Window in Berlin" print','ed-08-marzahn':'The Marzahn print','ed-09-teufelsberg':'The Teufelsberg print','ed-10-currywurst':'The Currywurst print','ed-11-mauerpark':'The Mauerpark print','ed-12-grunewald':'The Grunewald print','berolina-modernist':'The Berolina Modernist print'};
  const ROOM_IDS = {bu:'berlin-uhr',gs:'ghost-stations',wc:'world-clock',wt:'wasserturm',tv:'tv-tower',tm:'tram-map',bp:'bierpinsel',ok:'osman-kalin',ca:'cafe-achteck','dl-berlin-tram-map':'tram-map','dl-osman-kalin-treehouse':'osman-kalin','dl-hufeisensiedlung-horseshoe':'hufeisensiedlung'};
  // story reels: the Walk of Berlin reel a print came from, cut before the tour CTA (slug -> file, credits record, length)
  const STORY_REELS = {
    'berlin-uhr':{file:'berlin-uhr-reel',credits:'set-theory-clock',length:'1:34',label:'The clock almost nobody could read',ai:'Some archive photos are animated with AI and the voice is AI-generated.'},
    'ghost-stations':{file:'ghost-stations-reel',credits:'ghost-stations',length:'0:42',label:'No train stopped here for 28 years',ai:'Three archive photos are animated with AI, the cover picture is AI-made and the voice is AI-generated.'},
    'osman-kalin':{file:'osman-kalin-reel',credits:'osman-kalin-treehouse',length:'0:49',label:'East Berlin, west of the Wall',ai:'The voice is AI-generated.'},
    'tram-map':{file:'tram-map-reel',credits:'west-berlin-tram',length:'0:36',label:"Berlin's tram map still shows the Wall",ai:'The voice is AI-generated.'},
    'world-clock':{file:'world-clock-reel',credits:'world-clock',length:'1:09',label:"East Berlin's clock showed New York time",ai:'The cover picture is AI-made and the voice is AI-generated.'}};
  const roomSlug = product => {const id=String(product?.id||''),slug=ROOM_IDS[id]||id.replace(/^(pr|dl)-/,'').replace(/^ed-(print|digital)-/,'ed-');return (ROOM_VIDEOS[slug]||product?.roomVideoUrl)&&/^(pr-|dl-|ed-print-|ed-digital-|bu$|gs$|wc$|wt$|tv$|tm$|bp$|ok$|ca$)/.test(id)?slug:'';};
  const sk = cls => `<span class="sk-block ${cls}"></span>`;
  // Loading skeleton only: product page slug (the keys of PRODUCT_SLUGS in the page code) -> native product id, so the bundled poster of the product being opened can be drawn before the bridge answers. An unknown slug just gets a neutral skeleton.
  const SKELETON_PRODUCTS = Object.fromEntries(Object.entries({
  "berliner-mauer-berlin-art-print":"9afb7ce0-2065-497d-8443-19d1147d687e",
  "berliner-mauer-printable-berlin-poster":"52c127de-fc06-b40f-3f5e-e33305924ae6",
  "kottbusser-tor-berlin-art-print": "cd3b2f77-7311-4ba2-ba3e-ca5f80fb2665",
  "kottbusser-tor-printable-berlin-poster": "d49e53dc-69f9-c5f3-ab11-999827699ecc",
  "mehringplatz-berlin-art-print": "b16be611-bff7-4fce-93b7-2eb2345a9020",
  "mehringplatz-printable-berlin-poster": "f604804a-247f-b64e-bd1c-2c6839e06254",
  "strausberger-platz-berlin-art-print": "d96734fa-ec60-4e0a-9f38-c59ae8459f0a",
  "strausberger-platz-printable-berlin-poster": "c86baec7-48ed-32d1-d8b0-a8d46c27bcc0",
  "gleisdreieck-berlin-art-print": "5d4474b8-8ad7-40a4-8005-7a73579adb75",
  "gleisdreieck-printable-berlin-poster": "e9aa01fa-cda4-549a-9bbf-5399e571f380",
  "steinstuecken-berlin-art-print": "3432e54a-14f5-4d57-97dc-12889399cbb5",
  "steinstuecken-printable-berlin-poster": "4507fae6-3d8b-6a79-7ab0-b3b010908cc0",
  "berlin-street-lights-berlin-art-print": "1aa77312-f6c7-4d6e-b309-ef65dc8fcb75",
  "berlin-street-lights-printable-berlin-poster": "b4759f68-7121-8cec-9bd9-88676849c41c",
  "two-berlin-u-bahn-profiles-berlin-art-print": "075fc392-c6af-4497-bf2e-9e911809ed99",
  "two-berlin-u-bahn-profiles-printable-berlin-poster": "77a8ba1c-92d2-088b-5048-44dc60a240f5",
  "berlin-bear-berlin-art-print": "536eecf0-3fb8-4bfd-9a68-9996860f6ea3",
  "berlin-bear-printable-berlin-poster": "8ec98cfc-353c-dfd7-7865-cb42ca31fb30",

  "siegessaeule-berlin-art-print": "8e2956c5-74e6-440e-b4c3-6cf0a3df23f2",
  "siegessaeule-printable-berlin-poster": "cc2e2464-61a1-b1e7-3f70-8cad2bdefa9e",

    'your-berlin-street-in-1928-digital-file':'8aaf5412-7f21-42c7-acfb-85dd8417d68c',
    'your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm':'8aaf5412-7f21-42c7-acfb-85dd8417d68c',
    'your-west-berlin-street-in-1979-digital-file':'923c7a4c-93fe-460a-8e53-1ef546906021',
    'your-west-berlin-street-in-1979-personalised-aerial-print':'923c7a4c-93fe-460a-8e53-1ef546906021',
    'what-these-walls-have-seen-digital-file':'25bc8435-341a-4abf-8341-ca64dfbe1b75',
    'what-these-walls-have-seen-personalised-house-print':'25bc8435-341a-4abf-8341-ca64dfbe1b75',
    'berolina-modernist-berlin-art-print':'52d20d32-021d-4024-875c-440d29784322',
    "berolina-modernist-printable-berlin-poster":"aa39bafc-c9da-f732-1416-5d7d00cdf215",
    "tempelhof-berlin-art-print": "ed545698-4cbc-41dc-8f0d-5fb0a335d70d",
    "tempelhof-printable-berlin-poster": "ae584657-fa80-a31f-894f-ee2f90096027",
    "berlin-in-pink-berlin-art-print": "4935fe7a-a33e-42c9-a315-4cb5644395a2",
    "berlin-in-pink-printable-berlin-poster": "ed6f94a6-b06d-b045-92b8-35b4e59c9771",
    "through-the-courtyard-berlin-art-print": "777b70f1-3d7f-4286-a73a-25f5858721c1",
    "through-the-courtyard-printable-berlin-poster": "2fa81547-3fe5-2e27-f159-1832e962fcfe",
    "späti-berlin-art-print": "01eb3a93-8d93-41dd-a786-7d730bb2f976",
    "späti-printable-berlin-poster": "1a6f46e4-abbf-d60e-35ca-e8bae2802879",
    "schönhauser-allee-berlin-art-print": "69d12671-9896-46eb-acc8-8f398a1938c3",
    "schönhauser-allee-printable-berlin-poster": "73a6b49e-0435-da63-feb5-ad09d92e86b0",
    "berlin-up-close-berlin-art-print": "3040bf5b-72d6-41b1-923b-c82dbdfabbc1",
    "berlin-up-close-printable-berlin-poster": "d00ef91a-2015-2bad-a728-4f719c80d8df",
    "a-window-in-berlin-berlin-art-print": "3decd6d0-aafd-4aa1-bcf0-5a30453c63b3",
    "a-window-in-berlin-printable-berlin-poster": "bea51a7c-c3f3-fcd5-907b-4223d65e936b",
    "marzahn-berlin-art-print": "21ad834a-4a86-4135-a43f-fc940896fe0a",
    "marzahn-printable-berlin-poster": "bab5589e-cc13-57b0-921f-c192c7ebd2c5",
    "teufelsberg-berlin-art-print": "65587cf3-a81d-441a-84ab-f140888fd431",
    "teufelsberg-printable-berlin-poster": "42bac8cd-a8a9-bdf9-c858-1edbd30ace60",
    "currywurst-berlin-art-print": "eb528417-cda2-4e2d-a46e-00ddd582213e",
    "currywurst-printable-berlin-poster": "249031ee-b803-44ab-cce0-2402d42d5eaa",
    "mauerpark-berlin-art-print": "db5d95e1-c762-4da9-81e4-40e8e8b2a3d4",
    "mauerpark-printable-berlin-poster": "d302f343-cf9f-233f-58fe-f2ef4fb3d9d0",
    "grunewald-berlin-art-print": "788fa678-c3ce-494e-b7a5-6e923a5d4637",
    "grunewald-printable-berlin-poster": "a2ea2403-34ae-052b-4320-287b1b19db8c",
    'friedrichshain-kreuzberg-art-print':'3f54173e-df8a-4de3-ba9b-5e2fb29bc3eb',
    'pankow-art-print':'0354f523-ff49-4b73-b5b9-01c1215a1b20',
    'charlottenburg-wilmersdorf-art-print':'a7ea3f8a-db73-4560-bb54-fdb67e46fbbc',
    'spandau-art-print':'48fd50dd-1a5c-4867-b289-620980283cbc',
    'steglitz-zehlendorf-art-print':'39f091f3-a907-4634-8249-096a097cfbeb',
    'tempelhof-schoeneberg-art-print':'08c22a8d-bc0a-4fb6-a57b-b37c59785e98',
    'neukoelln-art-print':'79862e25-1921-4e8f-9ae8-1334ae133a7e',
    'treptow-koepenick-art-print':'d035e581-eaaf-4ee1-a16a-4c76c106029b',
    'marzahn-hellersdorf-art-print':'ed3108d5-120e-4145-b998-d4277ebc9ca9',
    'lichtenberg-art-print':'a9fd57b3-ea60-4f4a-a8bf-07e6dc7e774f',
    'reinickendorf-art-print':'f00ec7b9-f51d-4602-9a14-250fae7bd563',
    'berlin-2027-wall-calendar-a3':'54584152-d3f1-4197-86e0-1c4c99ba5ccf',
    'osman-kalın-s-treehouse-berlin-art-print-berlin-reels-collection':'08a254a1-9cdb-4cb0-9c0c-098409bcf230',
    'ghost-stations-berlin-art-print-berlin-reels-collection':'6722fada-c4d9-4ac0-ab8a-6e2c6e911823',
    'berlin-tram-map-and-wall-art-print-berlin-reels-collection':'7c2f473b-ecbd-4a19-9d1f-18a12fa56652',
    'berlin-uhr-art-print-berlin-reels-collection':'1e5af6a4-4628-4f6a-adfb-744e2fc2049e',
    'berlin-tv-tower-poster-mitte-fernsehturm-art-print-30-x-40-cm':'3a236fae-16fe-495e-8031-0e799c1bbf38',
    'café-achteck-berlin-poster-green-architecture-art-print-30-x-40-cm':'065e316b-6066-4e5b-9e98-ade7ec33e696',
    'berlin-world-clock-poster-alexanderplatz-art-print-30-x-40-cm':'1f9ad3cb-74f8-48ac-ac53-f41e71a09610',
    'bierpinsel-berlin-poster-steglitz-architecture-art-print-30-x-40-cm':'2156be29-7e90-4ebc-8b1b-c76633ff09e6',
    'wasserturm-berlin-poster-prenzlauer-berg-art-print-30-x-40-cm':'62001c29-9901-4616-ab03-002fbd7a2910',
    'berlin-2027-printable-calendar':'8022f602-c244-954d-7744-b56ce8a9a71d',
    'osman-kalın-s-treehouse-printable':'2149e001-c835-73b9-1bfd-c087d48c625e',
    'ghost-stations-printable':'ee69ccf1-f5ac-288b-bdab-f25ecdec8674',
    'berlin-tram-map-printable':'e4e7e498-0734-f0c8-16c2-f1664489fb11',
    'berlin-uhr-printable':'bf9a00ff-c6b4-a8a8-d263-93645924a2bc',
    'berlin-icons-printable-set-of-3':'69fabc6e-f2fb-e0e9-67dc-cef78cffc44d',
    'berlin-landmarks-printable-set-of-5':'8566a144-d13c-ab44-f73b-0aba7fedbfd5',
    'all-12-berlin-districts-printable-set':'5ad8b924-c473-24a7-e68b-8b8a3e395b80',
    'reinickendorf-printable-poster':'bfcbcb8b-3075-2ba8-76b2-7b8c5ff0bd76',
    'lichtenberg-printable-poster':'7a64328a-e189-7411-190e-99f3ce8fa9b9',
    'marzahn-hellersdorf-printable-poster':'1c6745e0-dfef-af13-3791-8bb8313ee15e',
    'treptow-köpenick-printable-poster':'cece05f1-8b5b-ce12-3d60-5e6b963225b4',
    'neukölln-printable-poster':'004badf9-5cbb-d2e3-fa42-1a6a9ce6c654',
    'tempelhof-schöneberg-printable-poster':'a22bddc7-3731-1482-aad9-4d85995522ac',
    'steglitz-zehlendorf-printable-poster':'84e7492d-e5c4-6637-4ce0-2b76e3ef005d',
    'spandau-printable-poster':'b965e7a4-fc1f-8ab3-d680-7d6e15de1f5f',
    'charlottenburg-wilmersdorf-printable-poster':'37fafd04-bf6d-4175-7f07-ec0b47bb46b3',
    'pankow-printable-poster':'9b072e24-aaca-bb16-ce3b-7d60f8bcf1a6',
    'friedrichshain-kreuzberg-printable-poster':'587ee282-0b93-22f6-69fc-bf34d46f23aa',
    'wasserturm-printable-poster':'ae3fda47-c3aa-ad64-2134-0307dc0510e4',
    'café-achteck-printable-poster':'5de23d66-1570-9111-f62c-a5854b79ca5d',
    'bierpinsel-printable-poster':'d5850545-47f0-e05d-066c-5da5667fe4a9',
    'world-clock-printable-poster':'c5596e7b-07e7-94ab-9961-df5f5dac3113',
    'tv-tower-printable-poster':'2bddb91c-7218-f0fa-279e-22b097b48407'
  }).map(([slug,id])=>[slug.normalize('NFC'),id]));
  // P15: exact existing artwork, resized/encoded only. No commercial or bridge data.
  const LCP_MEDIA = {"ys-sample-de.jpg":{"width":1200,"height":1600,"versions":[[480,"lcp-20261101/ys-sample-de-480.webp"],[800,"lcp-20261101/ys-sample-de-800.webp"],[1200,"lcp-20261101/ys-sample-de-1200.webp"]]},"ys-sample.jpg":{"width":1200,"height":1600,"versions":[[480,"lcp-20261101/ys-sample-480.webp"],[800,"lcp-20261101/ys-sample-800.webp"],[1200,"lcp-20261101/ys-sample-1200.webp"]]},"everyday-02-pink.jpg":{"width":750,"height":1000,"versions":[[480,"lcp-20261101/everyday-02-pink-480.webp"],[750,"lcp-20261101/everyday-02-pink-750.webp"]]},"everyday-04-spaeti.jpg":{"width":750,"height":1000,"versions":[[480,"lcp-20261101/everyday-04-spaeti-480.webp"],[750,"lcp-20261101/everyday-04-spaeti-750.webp"]]},"everyday-09-teufelsberg.jpg":{"width":750,"height":1000,"versions":[[480,"lcp-20261101/everyday-09-teufelsberg-480.webp"],[750,"lcp-20261101/everyday-09-teufelsberg-750.webp"]]},"everyday-10-currywurst.jpg":{"width":750,"height":1000,"versions":[[480,"lcp-20261101/everyday-10-currywurst-480.webp"],[750,"lcp-20261101/everyday-10-currywurst-750.webp"]]},"np-birthday.jpg":{"width":900,"height":1273,"versions":[[480,"lcp-20261101/np-birthday-480.webp"],[800,"lcp-20261101/np-birthday-800.webp"]]},"np-big-day.jpg":{"width":900,"height":1273,"versions":[[480,"lcp-20261101/np-big-day-480.webp"],[800,"lcp-20261101/np-big-day-800.webp"]]},"np-birthday-de.jpg":{"width":900,"height":1273,"versions":[[480,"lcp-20261101/np-birthday-de-480.webp"],[800,"lcp-20261101/np-birthday-de-800.webp"]]},"np-big-day-de.jpg":{"width":900,"height":1273,"versions":[[480,"lcp-20261101/np-big-day-de-480.webp"],[800,"lcp-20261101/np-big-day-de-800.webp"]]}};
  const THUMB_MEDIA = {"everyday-02-pink-room.png":"lcp-20261101/everyday-02-pink-room-thumb.webp","everyday-04-spaeti-room.png":"lcp-20261101/everyday-04-spaeti-room-thumb.webp","everyday-09-teufelsberg-room.png":"lcp-20261101/everyday-09-teufelsberg-room-thumb.webp","everyday-10-currywurst-room.png":"lcp-20261101/everyday-10-currywurst-room-thumb.webp","audio-phone-headphones-v1.png":"lcp-20261101/audio-phone-headphones-card.webp"};
  // Only list existing 112 px copies. A new shirt photo retains the normal full-page fallback.
  for(const image of [
    "alltag-ein-0.jpg",
    "alltag-kiez-0.jpg",
    "alltag-nacht-0.jpg",
    "alltag-ring-0.jpg",
    "bc-b2-premium-30x40-gelato.jpg",
    "bc-c1-premium-30x40-gelato.jpg",
    "bc-c2-classic-30x40-gelato.jpg",
    "bc-c2-premium-30x40-gelato.jpg",
    "bc-c3-classic-30x40-gelato.jpg",
    "bc-c3-premium-30x40-gelato.jpg",
    "berlin-cliches-20261117/doner-bear-eating-classic-t-shirt--black--186b201c-e401-46cf-a6b6-bc9588c71037.jpg",
    "berlin-cliches-20261117/doner-bear-eating-classic-t-shirt--white--135fb35d-4585-4710-983a-e67d569b153a.jpg",
    "berlin-cliches-20261117/doner-bear-eating-premium-t-shirt--black--4c078217-430a-4396-ba2d-6749786c0681.jpg",
    "berlin-cliches-20261117/doner-bear-eating-premium-t-shirt--white--7aafb8e4-1323-4d51-b366-e44fb50e493b.jpg",
    "berlin-cliches-20261117/doner-bear-queue-classic-t-shirt--black--f1aa0922-47b5-4061-b3f8-3e365ae54669.jpg",
    "berlin-cliches-20261117/doner-bear-queue-classic-t-shirt--white--eb6208a0-c9a0-4dca-8118-e4f26292a865.jpg",
    "berlin-cliches-20261117/doner-bear-queue-premium-t-shirt--black--d9362ad1-aa38-4c00-9765-663cecda5a61.jpg",
    "berlin-cliches-20261117/doner-bear-queue-premium-t-shirt--white--9ca54d90-1751-47e8-86d6-7cbdf8487cfd.jpg",
    "berlin-cliches-20261117/expanded-colors/doner-bear-eating-classic-t-shirt--maroon--3b84556c-3556-42d7-b5ac-59e57f43d94a.jpg",
    "berlin-cliches-20261117/expanded-colors/doner-bear-eating-classic-t-shirt--natural--baa1dc6e-9293-46ac-ba4c-342bbdaa3b3b.jpg",
    "berlin-cliches-20261117/expanded-colors/doner-bear-eating-premium-t-shirt--asphalt--9927fc37-216a-43f3-a0a7-c4ae2915b9bd.jpg",
    "berlin-cliches-20261117/expanded-colors/doner-bear-eating-premium-t-shirt--maroon--1f7413bb-0f66-4e10-8132-2a41fc2bfbe3.jpg",
    "berlin-cliches-20261117/expanded-colors/doner-bear-queue-classic-t-shirt--military-green--6c8cf178-d979-461e-9f60-6b6c1a09f183.jpg",
    "berlin-cliches-20261117/expanded-colors/doner-bear-queue-classic-t-shirt--sand--0abc6eb7-9f12-4c49-85b3-a22f94c91e9c.jpg",
    "berlin-cliches-20261117/expanded-colors/doner-bear-queue-premium-t-shirt--forest--79e41f85-7dc8-4be5-8b06-788a3bd87ae7.jpg",
    "berlin-cliches-20261117/expanded-colors/doner-bear-queue-premium-t-shirt--heather-mint--8a38a830-3e85-4810-9fb2-b26ccf9d2aa4.jpg",
    "berlin-cliches-20261117/expanded-colors/mit-karte-bitte-classic-t-shirt--navy--b1f9348c-f143-4884-aac6-65ce1ff51217.jpg",
    "berlin-cliches-20261117/expanded-colors/mit-karte-bitte-classic-t-shirt--rs-sport-grey--cbc1417f-7a8d-4788-aca3-0c53eb4d78c8.jpg",
    "berlin-cliches-20261117/expanded-colors/mit-karte-bitte-premium-t-shirt--asphalt--0f4a0d1b-8849-4919-9f99-cc68c11e2474.jpg",
    "berlin-cliches-20261117/expanded-colors/mit-karte-bitte-premium-t-shirt--deep-teal--26e8428c-6f63-49dd-8f8c-0ede9250ba34.jpg",
    "berlin-cliches-20261117/expanded-colors/pfand-you-deserve-better-classic-t-shirt--dark-heather--d7ebe65e-b420-40fb-b968-f683c00adc3d.jpg",
    "berlin-cliches-20261117/expanded-colors/pfand-you-deserve-better-classic-t-shirt--military-green--9e44728d-7ac5-439f-b68d-b58fa642694c.jpg",
    "berlin-cliches-20261117/expanded-colors/pfand-you-deserve-better-premium-t-shirt--asphalt--be499a86-0445-4877-83ca-6e58849861fa.jpg",
    "berlin-cliches-20261117/expanded-colors/pfand-you-deserve-better-premium-t-shirt--forest--5393927a-a231-4f28-8ef5-786d9ebae5ef.jpg",
    "berlin-cliches-20261117/expanded-colors/wegbier-classic-t-shirt--daisy--fe693d12-86d6-4579-a668-6f8928f2320c.jpg",
    "berlin-cliches-20261117/expanded-colors/wegbier-classic-t-shirt--heather-navy--0243e73f-4f63-462c-bf4c-345f76205b1b.jpg",
    "berlin-cliches-20261117/expanded-colors/wegbier-premium-t-shirt--deep-teal--f2230321-68f0-481b-a151-cc7beb34aa3d.jpg",
    "berlin-cliches-20261117/expanded-colors/wegbier-premium-t-shirt--heather-mint--61c670e8-6f62-489e-9062-980c7a595200.jpg",
    "berlin-cliches-20261117/expanded-colors/zu-verschenken-classic-t-shirt--dark-chocolate--8c86a4fc-498b-4f0d-867d-8f1ebc85c6c1.jpg",
    "berlin-cliches-20261117/expanded-colors/zu-verschenken-classic-t-shirt--light-blue--f6d1bc1d-4216-4bfd-8e63-addcb8299927.jpg",
    "berlin-cliches-20261117/expanded-colors/zu-verschenken-premium-t-shirt--heather-mint--649ff14c-fee2-4f55-9cdf-d993b705dfd1.jpg",
    "berlin-cliches-20261117/expanded-colors/zu-verschenken-premium-t-shirt--maroon--6f2549d8-0d75-4dfc-a96e-eaf417f57d40.jpg",
    "berlin-cliches-20261117/expanded-colors/zug-faellt-aus-classic-t-shirt--maroon--0eb2e88a-45d4-42d7-81ab-8a46be42ba5a.jpg",
    "berlin-cliches-20261117/expanded-colors/zug-faellt-aus-classic-t-shirt--rs-sport-grey--5cacf4bc-d44c-4995-b4f8-645d235a5098.jpg",
    "berlin-cliches-20261117/expanded-colors/zug-faellt-aus-premium-t-shirt--deep-teal--fc3fb8d0-f8e8-46d8-9385-4f4c448aee52.jpg",
    "berlin-cliches-20261117/expanded-colors/zug-faellt-aus-premium-t-shirt--maroon--990ea867-77c4-45e1-b195-7cfed8a496ac.jpg",
    "berlin-cliches-20261117/expanded-colors/zurueckbleiben-bitte-classic-t-shirt--charcoal--249d2b88-739a-4af5-b885-d2426dd1990f.jpg",
    "berlin-cliches-20261117/expanded-colors/zurueckbleiben-bitte-classic-t-shirt--daisy--6c5930fb-4fa6-4e1c-b4a5-e42d35c589df.jpg",
    "berlin-cliches-20261117/expanded-colors/zurueckbleiben-bitte-premium-t-shirt--asphalt--52935dc4-f851-450f-8346-00920754474e.jpg",
    "berlin-cliches-20261117/expanded-colors/zurueckbleiben-bitte-premium-t-shirt--red--c775dcd3-1840-4ee9-b461-bf72629fd859.jpg",
    "berlin-cliches-20261117/mit-karte-bitte-classic-t-shirt--black--97c42ea6-ad2e-4ba9-99c6-d71a73f67e30.jpg",
    "berlin-cliches-20261117/mit-karte-bitte-classic-t-shirt--white--88ee1559-5c18-4aea-a056-e545335062a0.jpg",
    "berlin-cliches-20261117/mit-karte-bitte-premium-t-shirt--black--5ffa7c22-eaa9-49a0-a788-323b2f2fd15a.jpg",
    "berlin-cliches-20261117/mit-karte-bitte-premium-t-shirt--white--a2e54512-6d85-490f-aeb9-d05568ad40aa.jpg",
    "berlin-cliches-20261117/pfand-you-deserve-better-classic-t-shirt--black--b60a095e-17cb-440d-a222-14941256d884.jpg",
    "berlin-cliches-20261117/pfand-you-deserve-better-classic-t-shirt--white--2250d58c-71ac-4857-ac7c-d233b97b630c.jpg",
    "berlin-cliches-20261117/pfand-you-deserve-better-premium-t-shirt--black--b5174107-46c4-43c8-9b6c-b0a3cfaf5bc5.jpg",
    "berlin-cliches-20261117/pfand-you-deserve-better-premium-t-shirt--white--ff3aa86f-f417-4515-9884-19c5c91bc0bc.jpg",
    "berlin-cliches-20261117/wegbier-classic-t-shirt--black--f33b4f1b-b703-40f6-90f8-7b5f80c1e021.jpg",
    "berlin-cliches-20261117/wegbier-classic-t-shirt--white--cfecd40a-4397-40a9-8f1a-bd7799d14ab7.jpg",
    "berlin-cliches-20261117/wegbier-premium-t-shirt--black--bd3cebaf-bcd4-4b87-8fe4-8d60ef1b6373.jpg",
    "berlin-cliches-20261117/wegbier-premium-t-shirt--white--15d7b158-97c9-4179-93b7-6891215e14ba.jpg",
    "berlin-cliches-20261117/zu-verschenken-classic-t-shirt--black--a6c11fab-861e-4508-b0e1-a215611b1db2.jpg",
    "berlin-cliches-20261117/zu-verschenken-classic-t-shirt--white--c287a002-c717-4bb2-94dd-7dbc395d7cb8.jpg",
    "berlin-cliches-20261117/zu-verschenken-premium-t-shirt--black--ea70fbb4-8f77-4993-a6bb-8d4f3dac030e.jpg",
    "berlin-cliches-20261117/zu-verschenken-premium-t-shirt--white--56f85014-b618-4b0b-84bf-f64eb073c592.jpg",
    "berlin-cliches-20261117/zug-faellt-aus-classic-t-shirt--black--119055d2-5305-4eb1-977f-9cc95f1009bc.jpg",
    "berlin-cliches-20261117/zug-faellt-aus-classic-t-shirt--white--a8ef34d5-87b5-4593-ba82-f4c733e71647.jpg",
    "berlin-cliches-20261117/zug-faellt-aus-premium-t-shirt--black--a93bd095-3d24-44be-8bc0-0af1cfad22bb.jpg",
    "berlin-cliches-20261117/zug-faellt-aus-premium-t-shirt--white--ae5acdc4-967d-4f9a-8137-ac52043704d7.jpg",
    "berlin-cliches-20261117/zurueckbleiben-bitte-classic-t-shirt--black--7e2a6a75-5954-4c1d-82b4-b1364125e4f5.jpg",
    "berlin-cliches-20261117/zurueckbleiben-bitte-classic-t-shirt--white--6f03c91c-75ab-47b6-b576-6b2605dc6153.jpg",
    "berlin-cliches-20261117/zurueckbleiben-bitte-premium-t-shirt--black--798f43bd-1048-4a4c-8885-7a01d1203cde.jpg",
    "berlin-cliches-20261117/zurueckbleiben-bitte-premium-t-shirt--white--65c78814-5fd3-4740-9298-54bfc81ef712.jpg",
    "bezirk-1a-classic-black-garmentPreview.jpg",
    "bezirk-1a-classic-natural-garmentPreview.jpg",
    "bezirk-1a-classic-navy-garmentPreview.jpg",
    "bezirk-1a-premium-black-garmentPreview.jpg",
    "bezirk-1a-premium-true-royal-garmentPreview.jpg",
    "bezirk-1b-classic-black-garmentPreview.jpg",
    "bezirk-1b-classic-natural-garmentPreview.jpg",
    "bezirk-1b-classic-navy-garmentPreview.jpg",
    "bezirk-1c-classic-black-garmentPreview.jpg",
    "bezirk-1c-classic-natural-garmentPreview.jpg",
    "bezirk-1c-classic-navy-garmentPreview.jpg",
    "bezirk-1c-premium-black-garmentPreview.jpg",
    "bezirk-1c-premium-true-royal-garmentPreview.jpg",
    "bezirk-2a-classic-black-garmentPreview.jpg",
    "bezirk-2a-classic-natural-garmentPreview.jpg",
    "bezirk-2a-classic-navy-garmentPreview.jpg",
    "bezirk-2a-premium-black-garmentPreview.jpg",
    "bezirk-2a-premium-true-royal-garmentPreview.jpg",
    "bezirk-2b-classic-black-garmentPreview.jpg",
    "bezirk-2b-classic-natural-garmentPreview.jpg",
    "bezirk-2b-classic-navy-garmentPreview.jpg",
    "bezirk-2b-premium-black-garmentPreview.jpg",
    "bezirk-2b-premium-true-royal-garmentPreview.jpg",
    "bezirk-2c-classic-black-garmentPreview.jpg",
    "bezirk-2c-classic-natural-garmentPreview.jpg",
    "bezirk-2c-classic-navy-garmentPreview.jpg",
    "bezirk-2c-premium-black-garmentPreview.jpg",
    "bezirk-2c-premium-true-royal-garmentPreview.jpg",
    "bezirk-3b-classic-black-garmentPreview.jpg",
    "bezirk-3b-classic-natural-garmentPreview.jpg",
    "bezirk-3b-classic-navy-garmentPreview.jpg",
    "bezirk-3b-premium-black-garmentPreview.jpg",
    "bezirk-3b-premium-true-royal-garmentPreview.jpg",
    "bezirk-3c-classic-black-garmentPreview.jpg",
    "bezirk-3c-classic-natural-garmentPreview.jpg",
    "bezirk-3c-classic-navy-garmentPreview.jpg",
    "bezirk-3c-premium-black-garmentPreview.jpg",
    "bezirk-3c-premium-true-royal-garmentPreview.jpg",
    "bezirk-4a-classic-black-garmentPreview.jpg",
    "bezirk-4a-classic-natural-garmentPreview.jpg",
    "bezirk-4a-classic-navy-garmentPreview.jpg",
    "bezirk-4a-premium-black-garmentPreview.jpg",
    "bezirk-4a-premium-true-royal-garmentPreview.jpg",
    "bezirk-4b-classic-black-garmentPreview.jpg",
    "bezirk-4b-classic-natural-garmentPreview.jpg",
    "bezirk-4b-classic-navy-garmentPreview.jpg",
    "bezirk-4b-premium-black-garmentPreview.jpg",
    "bezirk-4b-premium-true-royal-garmentPreview.jpg",
    "bezirk-4c-classic-black-garmentPreview.jpg",
    "bezirk-4c-classic-natural-garmentPreview.jpg",
    "bezirk-4c-classic-navy-garmentPreview.jpg",
    "bezirk-4c-premium-black-garmentPreview.jpg",
    "bezirk-4c-premium-true-royal-garmentPreview.jpg",
    "bezirk-5a-classic-black-garmentPreview.jpg",
    "bezirk-5a-classic-natural-garmentPreview.jpg",
    "bezirk-5a-classic-navy-garmentPreview.jpg",
    "bezirk-5b-classic-black-garmentPreview.jpg",
    "bezirk-5b-classic-natural-garmentPreview.jpg",
    "bezirk-5b-classic-navy-garmentPreview.jpg",
    "bezirk-5b-premium-black-garmentPreview.jpg",
    "bezirk-5b-premium-true-royal-garmentPreview.jpg",
    "bezirk-5c-classic-black-garmentPreview.jpg",
    "bezirk-5c-classic-natural-garmentPreview.jpg",
    "bezirk-5c-classic-navy-garmentPreview.jpg",
    "bezirk-5c-premium-black-garmentPreview.jpg",
    "bezirk-5c-premium-true-royal-garmentPreview.jpg",
    "clubs-deyim-d1-gelato.jpg",
    "clubs-deyim-d2-v2-gelato.jpg",
    "clubs-deyim-d3-gelato.jpg",
    "clubs-deyim-d4-v2-gelato.jpg",
    "clubs-deyim-d5-gelato.jpg",
    "clubs-deyim-d6-v2-gelato.jpg",
    "clubs-deyim-d7-gelato.jpg",
    "clubs-deyim-d8-v2-gelato.jpg",
    "clubs-deyim-d9-gelato.jpg",
    "clubs-deyim-k1-gelato.jpg",
    "clubs-deyim-k2-gelato.jpg",
    "clubs-deyim-k3-gelato.jpg",
    "clubs-deyim-k4-gelato.jpg",
    "clubs-deyim-k5-25cm-gelato.jpg",
    "clubs-deyim-k6-gelato.jpg",
    "clubs-deyim-k7-gelato.jpg",
    "clubs-deyim-k8-gelato.jpg",
    "deutsch-c1-gelato.jpg",
    "deutsch-c2-gelato.jpg",
    "deutsch-c3-gelato.jpg",
    "deutsch-c4-gelato.jpg",
    "deutsch-c5-gelato.jpg",
    "deutsch-c6-gelato.jpg",
    "deutsch-c7-gelato.jpg",
    "deutsch-c8-gelato.jpg",
    "deutsch-c9-gelato.jpg",
    "deutsch-e1-gelato.jpg",
    "deutsch-e2-gelato.jpg",
    "deutsch-e3-gelato.jpg",
    "deutsch-e4-gelato.jpg",
    "deutsch-e5-gelato.jpg",
    "deutsch-e6-gelato.jpg",
    "deutsch-e7-gelato.jpg",
    "deutsch-e8-gelato.jpg",
    "deutsch-e9-gelato.jpg",
    "drei-punkte-classic-gelato.jpg",
    "drei-punkte-premium-gelato.jpg",
    "gallery-0cc4d133f6f7615a4369141e.jpg",
    "gallery-0ccf26cf6a81a878530f416e.jpg",
    "gallery-0ead0d2200e8cbf9e9fd25ad.jpg",
    "gallery-238a82812aefcedec2ebcf45.jpg",
    "gallery-28f68858b48b3a777d5c43b8.jpg",
    "gallery-5216f4e8f4a95f019622156e.jpg",
    "gallery-593619491c472be30bec8dca.jpg",
    "gallery-5f38f5be6acc943f8adfe074.jpg",
    "gallery-6bd99137a3db7dfcc522d63d.jpg",
    "gallery-87ff5ef4bc1ddb368e06b223.jpg",
    "gallery-8863a641350ef84a66a48407.jpg",
    "gallery-90a349f88e48984a6aa9ef27.jpg",
    "gallery-95c6cf92bc5f543d465a7500.jpg",
    "gallery-affcca5d2988088727c8ff14.jpg",
    "gallery-bb70d519279731e649950b2f.jpg",
    "gallery-c4519c0cdd4272d4afd460b4.jpg",
    "gallery-d47fd403ed5e88647cb03bed.jpg",
    "gallery-ded1e17db96f74cd54c02d87.jpg",
    "gallery-e94280e9e2fac528cebbb3c4.jpg",
    "gallery-ec70f72a40c27e4a6b526805.jpg",
    "gallery-f73edcac722a8085d48c7ea6.jpg",
    "gallery-f89e2930942db9299cc7f37a.jpg",
    "mauerpark-gelato.jpg",
    "nachtbus-gelato.jpg",
    "neptunbrunnen-tee/neptunbrunnen-tee-navy.jpg",
    "tshirts-20261115/garment-previews/berolina-modernist-classic-black.jpg",
    "tshirts-20261115/garment-previews/berolina-modernist-premium-black.jpg",
    "tshirts-20261115/garment-previews/currywurst-classic-black.jpg",
    "tshirts-20261115/garment-previews/currywurst-classic-natural.jpg",
    "tshirts-20261115/garment-previews/currywurst-classic-white.jpg",
    "tshirts-20261115/garment-previews/currywurst-premium-black.jpg",
    "tshirts-20261115/garment-previews/currywurst-premium-natural.jpg",
    "tshirts-20261115/garment-previews/currywurst-premium-white.jpg",
    "tshirts-20261115/garment-previews/marzahn-classic-black.jpg",
    "tshirts-20261115/garment-previews/marzahn-classic-natural.jpg",
    "tshirts-20261115/garment-previews/marzahn-classic-white.jpg",
    "tshirts-20261115/garment-previews/marzahn-premium-black.jpg",
    "tshirts-20261115/garment-previews/marzahn-premium-natural.jpg",
    "tshirts-20261115/garment-previews/marzahn-premium-white.jpg",
    "tshirts-20261115/garment-previews/schoenhauser-allee-classic-black.jpg",
    "tshirts-20261115/garment-previews/schoenhauser-allee-classic-white.jpg",
    "tshirts-20261115/garment-previews/schoenhauser-allee-premium-black.jpg",
    "tshirts-20261115/garment-previews/schoenhauser-allee-premium-white.jpg",
    "tshirts-20261115/garment-previews/spaeti-classic-black.jpg",
    "tshirts-20261115/garment-previews/spaeti-classic-white.jpg",
    "tshirts-20261115/garment-previews/spaeti-premium-black.jpg",
    "tshirts-20261115/garment-previews/spaeti-premium-white.jpg",
    "tshirts-20261115/garment-previews/tempelhof-classic-black.jpg",
    "tshirts-20261115/garment-previews/tempelhof-premium-black.jpg",
    "tshirts-20261115/garment-previews/window-in-berlin-classic-black.jpg",
    "tshirts-20261115/garment-previews/window-in-berlin-classic-natural.jpg",
    "tshirts-20261115/garment-previews/window-in-berlin-classic-white.jpg",
    "tshirts-20261115/garment-previews/window-in-berlin-premium-black.jpg",
    "tshirts-20261115/garment-previews/window-in-berlin-premium-natural.jpg",
    "tshirts-20261115/garment-previews/window-in-berlin-premium-white.jpg"
  ]) THUMB_MEDIA[image]='tee-thumbs-20261221/'+image.slice(0,-4)+'-thumb.webp';
  const mediaInfo = source => {try {const u=new URL(source,base),prefix=new URL('assets/',base).href;if(!u.href.startsWith(prefix))return null;const file=u.href.slice(prefix.length).split('?')[0];return LCP_MEDIA[file]||Object.values(LCP_MEDIA).find(v=>v.versions.some(r=>r[1]===file))||null;}catch{return null;}};
  // On phones, use verified 800 px copies of the exact garment previews.
  // Match the URL and the colour before requesting a photo. Other colour
  // choices, large displays and the zoom viewer retain the original sources.
  const phoneShirtPreview = () => {
    if(typeof matchMedia!=='function'||!matchMedia('(max-width:740px)').matches)return;
    const match=location.pathname.match(/^\/(?:de\/)?product-page\/([^/]+-t-shirt)\/?$/i);
    if(!match)return;
    const previews={
      "sommerabend-am-kanal-premium-t-shirt":[
            "Natural",
            "bc-b2-premium-30x40-gelato.jpg"
      ],
      "juliusturm-classic-t-shirt":[
            "Natural",
            "bezirk-1a-classic-natural-garmentPreview.jpg"
      ],
      "bierpinsel-classic-t-shirt":[
            "Natural",
            "bezirk-2a-classic-natural-garmentPreview.jpg"
      ],
      "tempelhof-wind-club-classic-t-shirt":[
            "RS Sport Grey",
            "clubs-deyim-k4-gelato.jpg"
      ],
      "mueggelsee-kayak-classic-t-shirt":[
            "Natural",
            "bezirk-3b-classic-natural-garmentPreview.jpg"
      ],
      "lichtenberg-balcony-classic-t-shirt":[
            "Natural",
            "bezirk-4c-classic-natural-garmentPreview.jpg"
      ],
      "tegel-takeoff-classic-t-shirt":[
            "Natural",
            "bezirk-5b-classic-natural-garmentPreview.jpg"
      ],
      "altbau-alpine-club-classic-t-shirt":[
            "RS Sport Grey",
            "clubs-deyim-k1-gelato.jpg"
      ],
      "ich-verstehe-nur-bahnhof-watercolour-classic-t-shirt":[
            "Natural",
            "clubs-deyim-d1-gelato.jpg"
      ],
      "ich-habe-einen-termin-vintage-classic-t-shirt":[
            "Black",
            "deutsch-c4-gelato.jpg"
      ],
      "ringbahn-sleeping-club-classic-t-shirt":[
            "Military Green",
            "clubs-deyim-k2-gelato.jpg"
      ],
      "nur-bar-vintage-classic-t-shirt":[
            "Black",
            "deutsch-c3-gelato.jpg"
      ],
      "fuer-hier-oder-zum-mitnehmen-vintage-classic-t-shirt":[
            "Black",
            "deutsch-c1-gelato.jpg"
      ]
};
    const row=previews[match[1]],params=new URLSearchParams(location.search);
    if(!row||params.get('design')==='0'||params.get('color')!==row[0])return;
    const file=row[1],small='lcp-20261119/'+file.slice(0,-4)+'-800.webp';
    LCP_MEDIA[file]={width:1000,height:1000,versions:[[800,small]]};
    const hint=document.createElement('link');
    hint.rel='preload';hint.as='image';hint.fetchPriority='high';
    hint.href=asset('assets/'+small);document.head.append(hint);
  };
  try {phoneShirtPreview();} catch {}
  // Card pictures (30 Nov 2026): poster, baby-tee and mug cards showed the print originals (up to 13.5 MB) in 260 px tiles. data/sized-media.json "cards" lists 480 / 800 px WebP copies
  // for them; they are used only by card and recommendation tiles (imageAttrs kind 'card'), never by product pages, zoom or the buy flow. A Wix-hosted original is keyed 'wix/<id>.<ext>'.
  const CARD_MEDIA = {};
  const cardMediaKey = source => {try {const u=new URL(source,base),prefix=new URL('assets/',base).href,wix=/^https:\/\/static\.wixstatic\.com\/media\/([A-Za-z0-9_]+)~mv2\.(jpe?g|png|webp)$/i.exec(u.origin+u.pathname);if(wix)return 'wix/'+wix[1]+'.'+wix[2].toLowerCase();return u.href.startsWith(prefix)?u.href.slice(prefix.length).split('?')[0]:'';}catch{return '';}};
  const cardMediaInfo = source => CARD_MEDIA[cardMediaKey(source)]||null;
  const applyCardMedia = list => {try{if(list?.schema!==1||!/^lcp-\d{8}$/.test(list.folder||''))return;for(const [file,[width,height,mask]] of Object.entries(list.cards||{})){const name=list.folder+'/'+file.replace(/\.[a-z0-9]+$/i,''),versions=[];if(mask&1)versions.push([480,name+'-480.webp']);if(mask&2)versions.push([Math.min(800,width),name+'-800.webp']);if(versions.length&&!CARD_MEDIA[file])CARD_MEDIA[file]={width,height,versions};}}catch{}};
  const imageAttrs = (source,kind='card',eager=false) => {const info=mediaInfo(source)||(kind==='card'?cardMediaInfo(source):null),sizes=kind==='product'?(info?.sizes||'(max-width:740px) 260px, (max-width:1100px) 50vw, 620px'):'(max-width:740px) calc(40vw - 20px), (max-width:1100px) 28vw, 320px';return ` decoding="async" loading="${eager?'eager':'lazy'}"${eager?' fetchpriority="high"':''}${info?` width="${info.width}" height="${info.height}" srcset="${info.versions.map(([w,f])=>esc(asset('assets/'+f))+' '+w+'w').join(', ')}" sizes="${sizes}"`:''}`;};
  // Clothing pictures (19 Nov 2026, Yusuf: "hızlandırmamız lazım bu deneyimi"): the 413 garment and model photos averaged 217 KB; data/sized-media.json lists exact resized copies
  // (480 and 800 px WebP, 200 px thumbnail) under assets/lcp-20261119/. Only files named there are swapped; a missing or slow list leaves the originals. Zoom still opens the original.
  const applySizedMedia = list => {applyCardMedia(list);try{if(list?.schema!==1||!/^lcp-\d{8}$/.test(list.folder||''))return;for(const [file,[width,height,mask]] of Object.entries(list.files||{})){const name=list.folder+'/'+file.replace(/\.[a-z0-9]+$/i,''),versions=[];if(mask&1)versions.push([480,name+'-480.webp']);if(mask&2)versions.push([800,name+'-800.webp']);let tabletSizes='';if(mask&8){versions.push([width,file],[width*2,name+'-'+width*2+'.webp']);tabletSizes='(max-width:740px) '+Math.floor(width/3)+'px, 36.8svh';}if(versions.length&&!LCP_MEDIA[file])LCP_MEDIA[file]={width,height,versions,...(tabletSizes?{sizes:tabletSizes}:{})};if(mask&4&&!THUMB_MEDIA[file])THUMB_MEDIA[file]=name+'-thumb.webp';}}catch{}};
  // Everything the first view needs is asked for at once (24 Nov 2026). Before, the files came in four waves (this file, its imports, their imports, the data design2 reads),
  // each wave waiting for the one before it. The lists repeat the exact addresses the modules use; tests/early-hints.test.mjs keeps them in step.
  const EARLY_MODULES = ['clothing.js?v=shops-20261226-v1','search-fuzzy.js?v=bezirk-270102','tshirt-designs.js?v=dash-cleanup-20261225-v1','store-extras.js?v=hoodies7-261228','store-data.js','delivery-engine.mjs?v=wall-boards-20261221-v1','apparel-card-colors.js?v=list-filters-20261221-v1','listing-filters.js?v=bezirk15-270102-v1','ys-de.js?v=shops-20261226-v1','design2-catalog.js?v=bezirk15-270102-v1','language-navigation.js?v=store-design2-fix4b-20261113-v1','gallery-zoom.js?v=cardz-270102','black-week.js?v=bf-hero-20261127-v1','clothing-boost.js?v=apparel-photos-20261212-v1','puzzle-notify.js?v=ys-puzzle-notify-20261202-v1','station-request.js?v=release-20261219-v1','new-home.js?v=ys-ad-20261224-v6','media-label.js?v=novis3012'];
  const EARLY_SHARED_MODULES = ['homes-encoding.js','address-register.js?v=ys-ad-20261224-v6','homes-configurator.js?v=ys-ad-20261224-v6','aerial-source.js','one-more-copy.js?v=cart-discount-20261220-v1'];
  // The five shops (26 Dec 2026): the shop of this address is asked for with the first files, not after design2.js. SHOP_SLUGS, SHOP_KEY and shopAt in design2.js hold the rule (tests/shops.test.mjs keeps the two in step).
  const EARLY_SHOP = (() => {
    const slug=location.pathname.match(/^\/(?:de\/)?category\/([a-z0-9-]+)\/?$/)?.[1],shop={'berlin-posters':'posters','berlin-poster':'posters','personalised-berlin-prints':'personal','berlin-clothing':'clothing','berlin-souvenirs':'souvenirs','digital-downloads':'digital'}[slug];
    const search=slug==='all-products'?location.search.replace(/([?&])tab=all(?=&|$)/,'$1'):location.search;   // the store's own "Store" links carry ?tab=all
    const page=slug==='all-products'&&!/[?&](?:department|bahnliebe|newhome|sets)=/.test(search)?'home':shop;
    return page&&!/[?&](?:tab|collection|q|format|view)=/.test(search)?page==='personal'?['shop-'+page+'.js?v=facts-261231']:['shop-kit.js','shop-'+page+'.js'].map(file=>file+(file==='shop-digital.js'?'?v=editions-261231':file==='shop-home.js'?'?v=book-261229':['shop-souvenirs.js','shop-posters.js','shop-clothing.js'].includes(file)?'?v=facts-261231':'?v=home-20261227-v1')):[];
  })();
  // The November discounts and their price override have ended. Keep the live catalog and its prices.
  const novemberOver=Date.now()>=Date.parse('2026-12-02T00:00:00+01:00');
  const englishListing=/^\/category\/(?!berlin-poster\/?$|berlin-geschenke\/?$|berlin-kalender-2027\/?$|berliner-sprueche\/?$)/.test(location.pathname)
    && new URLSearchParams(location.search).get('lang')!=='de' && !new URLSearchParams(location.search).get('q');
  // 19 Dec 2026 (first-visit weight): English product and cart pages skip the German word list too; design2.js holds the same englishPage test (tests/first-visit-weight-20261219.test.mjs).
  const englishPage=typeof location!=='undefined'&&/^\/(?:product-page\/|cart-page(?:\/|$))/.test(location.pathname)&&new URLSearchParams(location.search).get('lang')!=='de'&&!new URLSearchParams(location.search).get('q')&&!(/^\/cart-page/.test(location.pathname)&&(()=>{try{return /"lang":"de"/.test(sessionStorage.getItem('bwYsLastChoice')||'')}catch(e){return true}})());
  const EARLY_DATA = ['data/listing-order.json?v=zoom-sort-20261117-v1','data/recommendations.json?v=tree-shelves-20261204-v1','data/de-store.json?v=bezirk15-270102-v1','data/explore-images.json?v=guide4-261231'];
  try {
    for (const spec of [...EARLY_SHARED_MODULES, ...(design2Enabled ? [...EARLY_MODULES,...EARLY_SHOP] : [])]) {const link = document.createElement('link'); link.rel = 'modulepreload'; link.href = new URL(spec, base).href; document.head.append(link);}
    if (design2Enabled) {const early = globalThis.__bwStoreEarly = globalThis.__bwStoreEarly || {}; for (const spec of EARLY_DATA) {if((englishListing||englishPage)&&spec.startsWith('data/de-store.json'))continue;const href = new URL(spec, base).href; if (!early[href]) {early[href] = fetch(href,{signal:AbortSignal.timeout(30000)}); early[href].catch(() => {});
        // The separate Wix translation observer uses a clone of this response.
        if(spec.startsWith('data/de-store.json')&&!globalThis.__bwStoreWords){
          globalThis.__bwStoreWords=early[href].then(r=>r.ok?r.clone().json():null).catch(()=>null);
        }}}}
  } catch {}
  // 30 Nov 2026 (all-pages2 start, point D). getResources below used to ask for its own modules and data files only after store-data.js had arrived: a second wave, 0.23 s after the first on a fast line and
  // seconds later behind a jammed one. They are asked for now, at the addresses asset() gives (so every ?v= key stays where it is). A module is preloaded; a data file is fetched once and handed to its one
  // reader (takeEarly). Files the box needs (categories, presentation, bindings, external products) keep readStoreJson's three attempts (the early read gets 9 s before the second attempt starts, so a slow line is not made to download the file twice); the optional ones (campaign configs, price and catalogue copy,
  // sized pictures) are not aborted at 2.5 s any more (that left the plain box or the picture originals on a slow line): the box waits for them as long as the files the box needs cannot be there
  // yet (10 s after the page started, 2.5 s at least) and, when one comes later, the next render and the 1 s campaign timer pick it up (adoptLateData).
  const moduleReads = {};
  const earlyStart = {}, lateOptional = {};
  const takeEarly = href => {const hit = earlyStart[href]; delete earlyStart[href]; return hit;};
  const startupHref = path => asset(path);
  const SIZED_MEDIA_HREF = asset('data/sized-media.json');
  const optionalWait = () => new Promise(resolve => setTimeout(resolve, Math.max(2500, 10000 - (globalThis.performance?.now?.() || 0))));
  const optionalJson = (name, href, init, after) => {
    const load = (takeEarly(href) || fetch(href, {...init, signal: AbortSignal.timeout(25000)})).then(r => r.ok ? r.json() : null).then(json => {if (json && after) after(json); return json;}).catch(() => null);
    lateOptional[name] = load;
    return Promise.race([load, optionalWait().then(() => null)]);
  };
  try {
    for (const name of ['catalog-layer.js', 'editorial-helpers.js', 'street-configurator.js', 'funnel.js', 'gift.js', 'gift-week.js', 'black-friday.js', ...(design2Enabled ? ['design2.js'] : [])]) {const link = document.createElement('link'); link.rel = 'modulepreload'; link.href = asset(name); document.head.append(link);}
    // 24 Dec 2026 (speed): street-configurator.js and homes-encoding.js wait for these three files while they load (top-level await), so without this they were asked for only after all the code had arrived.
    for (const name of ['homes-config.json', 'print-options.json', 'print-options-1979.json']) {const link = document.createElement('link'); link.rel = 'preload'; link.as = 'fetch'; link.crossOrigin = 'anonymous'; link.href = new URL(name, asset('street-configurator.js')).href; document.head.append(link);}
    // The mobile loader can begin this public, revalidated read during
    // script download. Use it once, only on the exact current asset URL.
    // A preload link alone makes WebKit fetch this JSON a second time.
    const firstPresentation = typeof script === 'object' && script?.__wobPresentation;
    if (firstPresentation) {
      delete script.__wobPresentation;
      if (firstPresentation.url === startupHref('data/presentation.json') && firstPresentation.read instanceof Promise) {
        earlyStart[firstPresentation.url] = firstPresentation.read;
      }
    }
    const startEarly = (href, init, limit) => {if (earlyStart[href]) return; earlyStart[href] = fetch(href, {...init, signal: AbortSignal.timeout(limit)}); earlyStart[href].catch(() => {});};
    for (const path of ['data/categories.json', 'data/presentation.json', 'data/native-bindings.json', 'data/external-products.json']) startEarly(startupHref(path), path === 'data/presentation.json' ? {cache: 'no-cache'} : undefined, 30000);
    if(!novemberOver)for (const path of ['data/gift-week-202611.json', 'data/black-friday-202611.json']) startEarly(asset(path), {cache: 'no-store'}, 25000);
    for (const path of ['data/price-snapshot-202611.json', 'data/catalog-snapshot.json']) if(!novemberOver||path==='data/catalog-snapshot.json')startEarly(asset(path), undefined, 25000);
    startEarly(SIZED_MEDIA_HREF, undefined, 25000);   // since 2 Jan 2027 the gift pages too: they show products near the top, and one shelf card loaded a 6.3 MB original
  } catch {}
  // 25 Dec 2026: two losses cannot be made good on the same page, so the page is loaded again. 'files': a file that one of the store's modules imports was lost (the browser keeps
  // that failure until the page is left). 'bridge': Wix asks for its own page code once; when that file was lost, no answer will ever come.
  // Three times at most per page and visit (at once, then 10 and 30 s after the page started) and only when the line carries files again. 'bridge' waits until 15 s after the page
  // had loaded (2 minutes if it never finishes) and never takes the page away from a visitor who has tapped or typed (the note's button stays).
  // 'page': Wix threw the whole page away and shows its own error page (watchLostPage).
  let reloadTimer = 0, reloadKind = '';
  function reloadPage(kind, pause = 1000) {
    if (kind === 'bridge' && reloadKind === 'files') return;
    reloadKind = kind; clearTimeout(reloadTimer);
    reloadTimer = setTimeout(async () => {
      const host = document.querySelector('bw-storefront'), page = performance.getEntriesByType('navigation')[0] || {}, key = 'wob-store-reload:' + location.pathname;
      const back = () => kind === 'page' && (!STORE_PATH.test(location.pathname) || document.querySelector('bw-storefront'));   // the visitor left, or Wix brought the store back
      if (page.responseStatus === 404 || back()) return;
      if (kind !== 'page') {
        if (!host) {if (performance.now() < 60000) reloadPage(kind); return;}
        if (host.revealed || host.hidden || host.configuredFailure) return;
      }
      if (kind === 'bridge') {
        if (page.loadEventEnd ? performance.now() - page.loadEventEnd < 15000 : performance.now() < 120000) {reloadPage(kind); return;}   // one hanging request keeps a page from ever finishing
        if (navigator.userActivation?.hasBeenActive !== false || host.earlyAdd) return;
      } else if (kind === 'files' && host.layer && navigator.userActivation?.hasBeenActive) return;   // the page is drawn and somebody is using it; only a part of it is missing
      let count = 3;
      try {count = Number(sessionStorage.getItem(key)) || 0;} catch {}
      if (count >= 3) return;
      if (performance.now() < [0, 10000, 30000][count]) {reloadPage(kind); return;}
      const reachable = await fetch(asset('store-data.js'), {cache: 'reload', signal: AbortSignal.timeout(8000)}).then(r => r.ok).catch(() => false);
      if (!reachable) {reloadPage(kind, 5000); return;}
      if (document.querySelector('bw-storefront')?.revealed || back()) return;
      // Safari does not ask again for a lost inner file even after a reload: from now on this visit takes every store file from the mirror (the guard reads the note), so each has a fresh address.
      try {sessionStorage.setItem(key, String(count + 1)); if (kind === 'files') sessionStorage.setItem('wob-store-mirror', '1');} catch {return;}
      (host || BWStorefront.prototype).countStep?.('slow-reload');
      setTimeout(() => location.reload(), 400);
    }, pause);
  }
  // When one of Wix's own first requests is lost (its access token, its page list), Wix removes everything and shows "Page not found" or "we're fixing something here" on an address that is
  // fine. The store then covers that page with its own loading screen at once and loads the page again. Wix's change of copies at its start brings a new element right away and is not touched.
  const STORE_PATH = /^(?:\/de)?\/(?:(?:category|product-page)\/|(?:cart-page|1928)(?:\/|$))/;
  let lostTimer = 0;
  function coverPage(on) {
    const id = 'wob-store-cover', shown = document.getElementById(id);
    if (!on) {shown?.remove(); return;}
    if (shown || !document.body) return;
    const de = /^\/de(?:\/|$)/.test(location.pathname), box = document.createElement('div'), name = document.createElement('div'), text = document.createElement('div'), button = document.createElement('button');
    box.id = id; box.style.cssText = 'position:fixed;inset:0;z-index:2147482000;overflow:auto;padding:28px 5%;background:#fafaf5;color:#123d18;font:600 16px/1.5 system-ui,sans-serif';
    name.textContent = 'Walk of Berlin'; name.style.cssText = 'font:600 24px/1.2 Georgia,serif;margin-bottom:36px';
    text.textContent = de ? 'Der Shop wird geladen' : 'Loading the store'; text.setAttribute('role', 'status');
    button.type = 'button'; button.textContent = de ? 'Erneut versuchen' : 'Try again'; button.style.cssText = 'margin:14px 0 0;min-height:44px;padding:0 19px;background:#ffe500;color:#072f1e;border:0;border-radius:6px;font:inherit;cursor:pointer';
    button.addEventListener('click', () => location.reload());
    box.append(name, text, button); document.body.append(box);
  }
  function watchLostPage() {
    clearInterval(lostTimer); let ticks = 0;
    lostTimer = setInterval(() => {
      if (!STORE_PATH.test(location.pathname) || document.querySelector('bw-storefront')) {clearInterval(lostTimer); coverPage(false); return;}
      ticks++;
      if (ticks === 2) coverPage(true);
      if (ticks === 8) reloadPage('page');
    }, 250);
  }
  async function importStoreModule(href, tries = Infinity) {
    // 25 Dec 2026: a file the store cannot open without is asked for until it is there: at once a second time, then with growing pauses (1, 2, 4 ... 60 s). Optional files give the number of tries.
    // One read per address: a module that came under a retry address is not loaded a second time when load() starts over.
    // A request can also hang without any answer. After 25 s (then 50, 75 ...) the file is asked for once more, and whichever copy comes first is used.
    const asked = [], never = () => new Promise(() => {});
    const read = async () => {
      for (let round = 0;; round++) {
        let silence;
        try {
          // Browsers can keep a failed module fetch under its original URL for this document.
          const at = new URL(href);
          if (round) at.searchParams.set('startup-retry', String(round));
          const earlier = asked.map(copy => copy.catch(never)), copy = (async () => await import(round ? at.href : href))();
          asked.push(copy);
          return await Promise.race([copy, ...earlier, new Promise((_, no) => {silence = setTimeout(() => no(new TypeError('no answer')), 25000 * (round + 1));})]);
        } catch (error) {
          if (tries > 5 && error.message !== 'no answer' && (round === 2 || !(error instanceof TypeError))) reloadPage('files');
          if (!(error instanceof TypeError) || round + 1 >= tries) throw error;
          if (round) await new Promise(resolve => setTimeout(resolve, Math.min(1000 * 2 ** (round - 1), 60000)));
        } finally {clearTimeout(silence);}
      }
    };
    moduleReads[href] = moduleReads[href] || read().catch(error => {delete moduleReads[href]; throw error;});
    return moduleReads[href];
  }
  const dataTools = importStoreModule(new URL('store-data.js',base).href);
  const getResources = dataTools.then(({shareSuccessful,readStoreJson}) => shareSuccessful(() => Promise.all([
    importStoreModule(asset('catalog-layer.js')), importStoreModule(asset('editorial-helpers.js')), importStoreModule(asset('street-configurator.js')),
    ...['data/categories.json','data/presentation.json','data/native-bindings.json','data/external-products.json'].map(path => readStoreJson(path==='data/presentation.json'?asset('data/presentation.json'):asset(path),path==='data/presentation.json'?{cache:'no-cache'}:undefined,takeEarly(startupHref(path)))),
    importStoreModule(asset('funnel.js'),2).then(m=>{importStoreModule(asset('campaign-session.js'),2).catch(()=>{});return m;}).catch(() => null),   // measurement must never block the shop
    importStoreModule(new URL('../../js/store-navigation.js?v=books-261231',base).href),
    importStoreModule(asset('gift.js'),2).catch(()=>null),
    importStoreModule(asset('gift-week.js')),
    importStoreModule(asset('black-friday.js')),
    novemberOver?null:optionalJson('gift',asset('data/gift-week-202611.json'),{cache:'no-store'}),
    novemberOver?null:optionalJson('bf',asset('data/black-friday-202611.json'),{cache:'no-store'}),
    novemberOver?null:optionalJson('price',asset('data/price-snapshot-202611.json')),
    // 18 Nov 2026 (Yusuf: "Bunu yapalım evet"): prices from our own catalogue copy while the Velo bridge is still silent (~7-8 s on phones). The live catalogue takes precedence. See listingRow for missing variant detail.
    optionalJson('catalog',asset('data/catalog-snapshot.json')),
    (/(?:dein-berlin-2027|cart-page)/.test(location.pathname)?importStoreModule(asset('calendar-configurator.js'),6).catch(()=>null):Promise.resolve(null)),
    design2Enabled?importStoreModule(asset('design2.js'),6).catch(()=>null):Promise.resolve(null),   // only after six lost tries (about 30 s) does the store open in the previous design
    optionalJson('sized',SIZED_MEDIA_HREF,undefined,applySizedMedia),
    (SIGN_PAGE.test(location.pathname)?importStoreModule(new URL('sign-configurator.js?v=guides-261229',base).href,6).catch(()=>null):Promise.resolve(null))
  ])));
  // Start reads in parallel with Wix hydration. A replacement mount may recover from a rejected batch.
  getResources.then(load => load()).catch(() => {});
  // German layer for the press launch, only with ?lang=de; a failure leaves the English page (30 Oct 2026).
  if(new URLSearchParams(location.search).get('lang')==='de'||(/^\/cart-page/.test(location.pathname)&&ysGermanTab()))import(asset('ys-de.js')).catch(()=>{});
  // No em dashes on the page: a dash between words becomes a comma. A dash between two numbers is a range and keeps its meaning
  // (26 Dec 2026: "2\u20134 working days" was shown as "2,4 working days"): days, hours and weeks are written out, years keep the short dash.
  function plainDashes(text) {
    return text.replace(/(\d?)\s*[\u2013\u2014]\s*(\d?)/g,(all,before,after)=>before&&after?before+'\u2013'+after:before+', '+after)
      .replace(/(\d)\u2013(\d+)(?=\s+(?:working |business )?(?:days|hours|weeks|minutes)\b)/g,'$1 to $2');
  }
  function safeHtml(html) {
    // Native rich text can preserve escaped quote delimiters and escaped block separators.
    // Normalize only tag attribute delimiters and separators between tags, then sanitize.
    const source=String(html||'').replace(/<[^>]*>/g,tag=>tag.replace(/=\\+(["'])/g,'=$1').replace(/\\+(["'])(?=[\s>])/g,'$1')).replace(/>(?:\s|\\+[rn])+</g,'>\n<');
    const doc = new DOMParser().parseFromString(source, 'text/html');
    const keep = new Set(['P','A','STRONG','EM','UL','OL','LI','BR','B','I']);
    for (const el of [...doc.body.querySelectorAll('*')]) {
      if (!keep.has(el.tagName)) {el.replaceWith(...el.childNodes);continue;}
      const href = el.tagName === 'A' ? el.getAttribute('href') : null;
      for (const attribute of [...el.attributes]) el.removeAttribute(attribute.name);
      if (href && url(href) !== '#') {el.href = url(href);el.target = '_blank';el.rel = 'noopener noreferrer';}
    }
    return plainDashes(doc.body.innerHTML);
  }
  // Lean pages (27 Oct 2026, Yusuf: "çok yazı var, minimize edelim"): a Wix description is one intro paragraph followed by bold-only heading paragraphs
  // ("Product details", "Printing and delivery", "What you get", ...). The intro stays on the page; every heading section moves into a closed row under the
  // buy box, so nothing is lost but the page opens short. Pure DOM work on the already sanitised markup.
  function splitStory(html) {
    const doc=new DOMParser().parseFromString('<body>'+safeHtml(html)+'</body>','text/html');
    const intro=[],sections=[];let current=null;
    for(const node of [...doc.body.childNodes]){
      const text=(node.textContent||'').replace(/\s+/g,' ').trim();
      if(!text&&!(node.nodeType===1&&node.tagName==='UL'))continue;
      const heading=node.nodeType===1&&node.tagName==='P'&&node.children.length===1&&/^(?:STRONG|B)$/.test(node.firstElementChild.tagName)&&node.firstElementChild.textContent.replace(/\s+/g,' ').trim()===text;
      if(heading){let title=text.replace(/:$/,'');if(title.length>3&&title===title.toUpperCase())title=title.charAt(0)+title.slice(1).toLowerCase();current={title,html:''};sections.push(current);continue;}
      const markup=node.nodeType===1?node.outerHTML:'<p>'+esc(text)+'</p>';
      if(current)current.html+=markup;else intro.push(markup);
    }
    return {intro:intro.join(''),sections};
  }
  // Cart destinations. The page-code bridge (quoteInput in wix/shop-page-custom-element.js) needs only a two-letter country and treats postalCode, subdivision, city and addressLine1 as optional, so the cart asks for the country and takes a postal code only when the visitor types one (optional for a cart with something to ship since 22 Nov 2026 and for a download-only cart since 24 Nov 2026, see postalOptional()). `pattern` decides when a postal code looks complete enough to use it in the quote.
  // No delivery to the United Kingdom since 24 Dec 2026 (Yusuf: "Kapat birleşik krallığa"; UK VAT registration open). The Wix delivery profiles have no GB either.
  const DESTINATIONS = [['DE','Germany','Postal code','10115',/^\d{5}$/,'numeric'],['AT','Austria','Postal code','1010',/^\d{4}$/,'numeric'],['FR','France','Postal code','75001',/^\d{5}$/,'numeric'],['NL','Netherlands','Postal code','1012 AB',/^\d{4} ?[A-Za-z]{2}$/,'text'],['US','United States','ZIP code','10001',/^\d{5}(?:-\d{4})?$/,'numeric']].map(([code,label,postal,example,pattern,mode])=>({code,label,postal,example,pattern,mode}));
  // Digital downloads (kind "digital" in presentation.json, or a native digital product type): no shipping, quantity 1, own delivery copy. Rows may override both texts with deliveryNote / deliveryDetails.
  const isDigital = product => product?.kind === 'digital' || product?.nativeProductType === 'digital';
  // Standard single posters only. Personalised prints, calendars, files and the
  // existing Berolina page keep their own presentation and option behaviour.
  const isSinglePoster = product => product?.source === 'wix' && !isDigital(product) && /\bUNFRAMED\b/.test(product.typeLine || '');
  const posterRefresh = product => isSinglePoster(product) && product.wixProductId !== '52d20d32-021d-4024-875c-440d29784322';
  const POSTER_PAPERS = Object.freeze({
    'Classic Matte': {weight:170, note:'170 g matte paper.'},
    'Premium Matte': {weight:200, note:'200 g matte paper.'},
    'Museum-Quality Matte': {weight:250, note:'250 g matte paper.'},
    'Premium Semi-Glossy': {weight:200, note:'200 g paper with a soft sheen.'},
    'Classic Semi-Glossy': {weight:170, note:'170 g paper with a soft sheen.'}
  });
  const STORE_LOGO = "<svg class=\"store-logo\" viewBox=\"0 0 160 60\" aria-hidden=\"true\" focusable=\"false\"><rect x=\"1.75\" y=\"1.75\" width=\"156.5\" height=\"56.5\" rx=\"5\" fill=\"#fff\" stroke=\"currentColor\" stroke-width=\"3.5\"/><svg x=\"8\" y=\"12\" width=\"36\" height=\"36\" viewBox=\"0 0 512 512\"><circle cx=\"256\" cy=\"256\" r=\"248\" fill=\"#1B5E20\"/><circle cx=\"256\" cy=\"256\" r=\"230\" fill=\"#7CB342\"/><circle cx=\"256\" cy=\"256\" r=\"218\" fill=\"#FFE600\"/><g transform=\"translate(-1135.53 -150.39) scale(1.12745)\"><path fill=\"#1B5E20\" fill-rule=\"evenodd\" d=\"M1212.07 282.39C1211.92 286.31 1190.84 312.83 1187.00 317.90C1164.84 347.06 1143.63 377.01 1122.57 407.00C1115.75 416.71 1108.20 426.11 1102.03 436.29C1099.78 439.99 1096.00 444.08 1097.39 448.81C1098.66 453.17 1104.84 455.08 1108.11 457.63C1105.89 463.74 1079.86 478.77 1085.72 489.68C1090.06 497.75 1103.61 498.26 1111.34 498.93C1135.80 501.07 1160.08 499.88 1184.19 495.99C1224.36 489.52 1268.32 473.00 1301.01 448.43C1321.28 433.19 1335.92 417.38 1333.82 390.39C1333.26 383.20 1329.11 374.56 1323.68 369.80C1320.42 366.94 1314.49 364.61 1312.73 360.63C1315.36 357.99 1329.43 352.46 1334.10 349.67C1346.05 342.55 1359.52 331.07 1368.58 320.55C1373.59 314.72 1378.79 308.19 1382.11 301.20C1395.51 272.91 1382.64 247.70 1354.30 237.49C1317.72 224.30 1271.49 227.49 1234.04 234.97C1224.29 236.91 1201.90 239.90 1194.39 245.64C1183.71 253.80 1203.33 277.58 1212.07 282.39Z M1165.94 445.61C1172.95 432.71 1185.37 418.17 1194.11 405.91C1201.59 395.44 1208.23 384.13 1216.18 374.02C1222.46 373.37 1229.55 373.04 1235.81 373.99C1238.97 374.47 1242.21 375.64 1245.39 375.84C1254.72 376.43 1281.14 381.63 1287.76 388.07C1289.78 390.03 1290.32 392.62 1290.06 395.34C1289.13 405.19 1279.67 411.64 1272.71 417.14C1252.72 432.92 1221.68 438.53 1197.44 443.34C1190.62 444.69 1171.99 448.11 1165.94 445.61Z M1356.98 280.17C1356.21 289.92 1340.98 300.61 1333.10 305.22C1312.66 317.19 1291.59 326.23 1268.41 331.35C1260.25 333.15 1251.62 336.69 1243.18 335.98C1242.93 330.59 1260.78 309.59 1264.54 303.45C1272.22 290.93 1266.93 287.92 1267.92 279.39C1275.54 276.30 1301.00 273.07 1309.63 272.89C1318.20 272.70 1323.48 273.45 1331.38 273.84C1339.47 274.24 1350.72 274.31 1356.98 280.17Z\"/></g></svg><line x1=\"52\" y1=\"8\" x2=\"52\" y2=\"52\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-dasharray=\"3 3\"/><path fill=\"currentColor\" d=\"M68.424 38.764Q66.444 38.764 65.047 38.082Q63.65 37.4 62.77 36.278L64.508 34.474000000000004Q65.366 35.464 66.36699999999999 35.937Q67.368 36.41 68.512 36.41Q69.832 36.41 70.536 35.816Q71.24 35.222 71.24 34.1Q71.24 33.176 70.71199999999999 32.703Q70.184 32.230000000000004 68.93 32.032L67.30199999999999 31.768Q65.168 31.394 64.266 30.217Q63.364 29.04 63.364 27.434Q63.364 25.234 64.794 24.057000000000002Q66.224 22.880000000000003 68.754 22.880000000000003Q70.55799999999999 22.880000000000003 71.86699999999999 23.452Q73.176 24.024 73.968 25.014000000000003L72.274 26.818Q71.658 26.092 70.8 25.663Q69.942 25.234 68.776 25.234Q66.268 25.234 66.268 27.302Q66.268 28.182000000000002 66.79599999999999 28.644000000000002Q67.324 29.106 68.6 29.326L70.206 29.612000000000002Q72.208 29.986 73.176 31.086Q74.144 32.186 74.144 33.902Q74.144 34.980000000000004 73.77000000000001 35.871Q73.396 36.762 72.67 37.411Q71.944 38.06 70.87700000000001 38.412000000000006Q69.81 38.764 68.424 38.764ZM87.23 25.520000000000003V38.5H84.37V25.520000000000003H79.75V23.144H91.85V25.520000000000003ZM103.0 38.764Q101.504 38.764 100.404 38.225Q99.304 37.686 98.589 36.674Q97.87400000000001 35.662 97.53300000000002 34.188Q97.19200000000001 32.714 97.19200000000001 30.822Q97.19200000000001 28.951999999999998 97.53300000000002 27.467Q97.87400000000001 25.982 98.589 24.97Q99.304 23.958 100.404 23.419Q101.504 22.880000000000003 103.0 22.880000000000003Q105.992 22.880000000000003 107.4 24.970000000000002Q108.808 27.060000000000002 108.808 30.822Q108.808 34.584 107.4 36.67400000000001Q105.992 38.764 103.0 38.764ZM103.0 36.41Q103.77000000000001 36.41 104.298 36.113Q104.82600000000001 35.816 105.14500000000001 35.266000000000005Q105.464 34.716 105.607 33.913Q105.75 33.11 105.75 32.12V29.502000000000002Q105.75 27.522 105.14500000000001 26.378Q104.54 25.234 103.0 25.234Q101.46000000000001 25.234 100.855 26.378Q100.25 27.522 100.25 29.502000000000002V32.142Q100.25 34.122 100.855 35.266Q101.46000000000001 36.41 103.0 36.41ZM118.242 38.5H115.36000000000001V23.144H121.19000000000001Q123.43400000000001 23.144 124.62200000000001 24.42Q125.81 25.696 125.81 27.896Q125.81 29.59 125.029 30.744999999999997Q124.248 31.9 122.796 32.208L126.07400000000001 38.5H122.906L119.98 32.538H118.242ZM120.596 30.294Q121.762 30.294 122.268 29.820999999999998Q122.774 29.348 122.774 28.314V27.478Q122.774 26.444000000000003 122.268 25.971000000000004Q121.762 25.498 120.596 25.498H118.242V30.294ZM132.626 38.5V23.144H142.328V25.520000000000003H135.508V29.524H142.086V31.9H135.508V36.124H142.328V38.5Z\"/></svg><span class=\"sr-only\">Walk of Berlin Store</span>";
  // Legal copy (Yusuf, 23 Oct 2026: "bunlarla ilerleyelim"). Texts from content/products/your-street-1928/SHOP_CHECKOUT_AND_EMAIL_COPY_DRAFT_EN.md section 1. The two documents and the withdrawal function are served by app.berlinwalk.com.
  const LEGAL = {terms:'https://app.berlinwalk.com/store-terms',withdrawalNotice:'https://app.berlinwalk.com/store-withdrawal',withdraw:'https://app.berlinwalk.com/withdraw',guaranteeImage:'assets/eu-legal-guarantee-notice-en.jpg',guaranteeInfo:'https://europa.eu/youreurope/guarantees'};
  const ACK = 'I agree to the Store Terms and Conditions. I have been given the Withdrawal notices and model withdrawal form.';
  // German legal box (11 Nov 2026, Yusuf "Evet, çevir"). Wix's own German policy checkbox reads "Ich habe die Allgemeinen Geschäftsbedingungen (AGB).
  // Die Widerrufsbelehrung habe ich gelesen." and cannot be edited, so the cart carries the correct German acknowledgement. Only a buyer who goes on
  // to the German Wix checkout (deCart) sees it, with links to the German AGB and Widerrufsbelehrungen; everyone else keeps the reviewed English
  // wording. Before DE_CHECKOUT goes true, both -de pages must be live (on 11 Nov they were not yet published).
  const LEGAL_DE = {terms:'https://app.berlinwalk.com/store-terms-de',withdrawalNotice:'https://app.berlinwalk.com/store-withdrawal-de',withdraw:'https://app.berlinwalk.com/withdraw-de'};
  const ACK_DE = 'Ich bin mit den Allgemeinen Geschäftsbedingungen (AGB) für den Shop einverstanden. Die Widerrufsbelehrungen und das Muster-Widerrufsformular habe ich erhalten.';
  const NOTICE_DE = {
    personalisedTitle:'Personalisiertes Produkt',
    personalisedShort:'Für dich angefertigt, daher gilt das 14-tägige Widerrufsrecht nicht. Bei fehlerhaften Drucken bleiben deine Rechte bestehen.',
    personalised:['Dieser Druck wird mit dem Kartenpunkt und dem Text hergestellt, die du gewählt hast. Für dieses personalisierte Produkt besteht kein gesetzliches Widerrufsrecht. Deine gesetzlichen Rechte, wenn der Druck mangelhaft ist oder nicht deiner Bestellung entspricht, bleiben unberührt.','Bitte prüfe vor dem Bezahlen den Kartenpunkt, den Titel, die Bezirkszeile und deine persönliche Zeile in deiner Bestellung.'],
    ysDigitalTitle:'Personalisierte digitale Datei',
    ysDigitalShort:'JPG und PDF per E-Mail innerhalb von 24 Stunden, kein Versand. Dein 14-tägiges Widerrufsrecht bleibt.',
    ysDigital:'Digitale Datei von deinem Ort: ein JPG und ein PDF, per E-Mail innerhalb von 24 Stunden nach der Zahlung. Es wird nichts verschickt. Du darfst die Dateien für deinen erlaubten persönlichen Gebrauch behalten. Dein 14-tägiges Widerrufsrecht als Verbraucher bleibt bestehen.',
    giftTitle:'Digitaler Geschenkgutschein',
    gift:'Es wird kein physisches Produkt verschickt. Code und druckbare Karte kommen per E-Mail, meist innerhalb einer Stunde, spätestens 24 Stunden nach der Zahlung. Solange der Code nicht eingelöst ist, behältst du dein 14-tägiges Widerrufsrecht als Verbraucher.',
    digitalTitle:'Digitales Produkt zum Ausdrucken',
    digitalShort:'Download-Link nach der Zahlung, kein Versand. Dein 14-tägiges Widerrufsrecht bleibt.',
    digital:'Digitaler Download: Es wird kein physisches Produkt verschickt. Den Download-Link bekommst du nach der Zahlung, er ist 30 Tage gültig. Die heruntergeladenen Dateien darfst du für den erlaubten privaten Gebrauch behalten. Dein 14-tägiges Widerrufsrecht als Verbraucher bleibt bestehen, auch wenn du die Dateien sofort herunterlädst oder nutzt.',
  };
  // Cart line (Yusuf, 29 Oct 2026): the one fact a buyer must see stays visible, the full notice opens under Details. The withdraw button stays as it is.
  const NOTICE_PERSONALISED_SHORT = 'Made for you, so the 14-day withdrawal right does not apply. Faulty prints are covered.';
  const NOTICE_PERSONALISED = ['This physical print is made using your selected map point and text. The statutory right of withdrawal does not apply to this personalised physical product. Your statutory rights if the print is faulty or does not match your order remain unaffected.','Please check the map point, title, area and personal line shown in your order before paying.'];
  // Trust blocks on the 1928 page (Yusuf, 26 Oct 2026: items 2, 3, 4, 6, 7). Card marks: Simple Icons (CC0), only the brands the
  // site's Stripe checkout takes (Wix Accept Payments, read 26 Oct 2026: Visa, Mastercard, Amex, Maestro, Discover, Diners, UnionPay, JCB, CB).
  const CARD_MARKS = [['Visa','M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z'],['Mastercard','M11.343 18.031c.058.049.12.098.181.146-1.177.783-2.59 1.238-4.107 1.238C3.32 19.416 0 16.096 0 12c0-4.095 3.32-7.416 7.416-7.416 1.518 0 2.931.456 4.105 1.238-.06.051-.12.098-.165.15C9.6 7.489 8.595 9.688 8.595 12c0 2.311 1.001 4.51 2.748 6.031zm5.241-13.447c-1.52 0-2.931.456-4.105 1.238.06.051.12.098.165.15C14.4 7.489 15.405 9.688 15.405 12c0 2.31-1.001 4.507-2.748 6.031-.058.049-.12.098-.181.146 1.177.783 2.588 1.238 4.107 1.238C20.68 19.416 24 16.096 24 12c0-4.094-3.32-7.416-7.416-7.416zM12 6.174c-.096.075-.189.15-.28.231C10.156 7.764 9.169 9.765 9.169 12c0 2.236.987 4.236 2.551 5.595.09.08.185.158.28.232.096-.074.189-.152.28-.232 1.563-1.359 2.551-3.359 2.551-5.595 0-2.235-.987-4.236-2.551-5.595-.09-.08-.184-.156-.28-.231z'],['American Express','M16.015 14.378c0-.32-.135-.496-.344-.622-.21-.12-.464-.135-.81-.135h-1.543v2.82h.675v-1.027h.72c.24 0 .39.024.478.125.12.13.104.38.104.55v.35h.66v-.555c-.002-.25-.017-.376-.108-.516-.06-.08-.18-.18-.33-.234l.02-.008c.18-.072.48-.297.48-.747zm-.87.407l-.028-.002c-.09.053-.195.058-.33.058h-.81v-.63h.824c.12 0 .24 0 .33.05.098.048.156.147.15.255 0 .12-.045.215-.134.27zM20.297 15.837H19v.6h1.304c.676 0 1.05-.278 1.05-.884 0-.28-.066-.448-.187-.582-.153-.133-.392-.193-.73-.207l-.376-.015c-.104 0-.18 0-.255-.03-.09-.03-.15-.105-.15-.21 0-.09.017-.166.09-.21.083-.046.177-.066.272-.06h1.23v-.602h-1.35c-.704 0-.958.437-.958.84 0 .9.776.855 1.407.87.104 0 .18.015.225.06.046.03.082.106.082.18 0 .077-.035.15-.08.18-.06.053-.15.07-.277.07zM0 0v10.096L.81 8.22h1.75l.225.464V8.22h2.043l.45 1.02.437-1.013h6.502c.295 0 .56.057.756.236v-.23h1.787v.23c.307-.17.686-.23 1.12-.23h2.606l.24.466v-.466h1.918l.254.465v-.466h1.858v3.948H20.87l-.36-.6v.585h-2.353l-.256-.63h-.583l-.27.614h-1.213c-.48 0-.84-.104-1.08-.24v.24h-2.89v-.884c0-.12-.03-.12-.105-.135h-.105v1.036H6.067v-.48l-.21.48H4.69l-.202-.48v.465H2.235l-.256-.624H1.4l-.256.624H0V24h23.786v-7.108c-.27.135-.613.18-.973.18H21.09v-.255c-.21.165-.57.255-.914.255H14.71v-.9c0-.12-.018-.12-.12-.12h-.075v1.022h-1.8v-1.066c-.298.136-.643.15-.928.136h-.214v.915h-2.18l-.54-.617-.57.6H4.742v-3.93h3.61l.518.602.554-.6h2.412c.28 0 .74.03.942.225v-.24h2.177c.202 0 .644.045.903.225v-.24h3.265v.24c.163-.164.508-.24.803-.24h1.89v.24c.194-.15.464-.24.84-.24h1.176V0H0zM21.156 14.955c.004.005.006.012.01.016.01.01.024.01.032.02l-.042-.035zM23.828 13.082h.065v.555h-.065zM23.865 15.03v-.005c-.03-.025-.046-.048-.075-.07-.15-.153-.39-.215-.764-.225l-.36-.012c-.12 0-.194-.007-.27-.03-.09-.03-.15-.105-.15-.21 0-.09.03-.16.09-.204.076-.045.15-.05.27-.05h1.223v-.588h-1.283c-.69 0-.96.437-.96.84 0 .9.78.855 1.41.87.104 0 .18.015.224.06.046.03.076.106.076.18 0 .07-.034.138-.09.18-.045.056-.136.07-.27.07h-1.288v.605h1.287c.42 0 .734-.118.9-.36h.03c.09-.134.135-.3.135-.523 0-.24-.045-.39-.135-.526zM18.597 14.208v-.583h-2.235V16.458h2.235v-.585h-1.57v-.57h1.533v-.584h-1.532v-.51M13.51 8.787h.685V11.6h-.684zM13.126 9.543l-.007.006c0-.314-.13-.5-.34-.624-.217-.125-.47-.135-.81-.135H10.43v2.82h.674v-1.034h.72c.24 0 .39.03.487.12.122.136.107.378.107.548v.354h.677v-.553c0-.25-.016-.375-.11-.516-.09-.107-.202-.19-.33-.237.172-.07.472-.3.472-.75zm-.855.396h-.015c-.09.054-.195.056-.33.056H11.1v-.623h.825c.12 0 .24.004.33.05.09.04.15.128.15.25s-.047.22-.134.266zM15.92 9.373h.632v-.6h-.644c-.464 0-.804.105-1.02.33-.286.3-.362.69-.362 1.11 0 .512.123.833.36 1.074.232.238.645.31.97.31h.78l.255-.627h1.39l.262.627h1.36v-2.11l1.272 2.11h.95l.002.002V8.786h-.684v1.963l-1.18-1.96h-1.02V11.4L18.11 8.744h-1.004l-.943 2.22h-.3c-.177 0-.362-.03-.468-.134-.125-.15-.186-.36-.186-.662 0-.285.08-.51.194-.63.133-.135.272-.165.516-.165zm1.668-.108l.464 1.118v.002h-.93l.466-1.12zM2.38 10.97l.254.628H4V9.393l.972 2.205h.584l.973-2.202.015 2.202h.69v-2.81H6.118l-.807 1.904-.876-1.905H3.343v2.663L2.205 8.787h-.997L.01 11.597h.72l.26-.626h1.39zm-.688-1.705l.46 1.118-.003.002h-.915l.457-1.12zM11.856 13.62H9.714l-.85.923-.825-.922H5.346v2.82H8l.855-.932.824.93h1.302v-.94h.838c.6 0 1.17-.164 1.17-.945l-.006-.003c0-.78-.598-.93-1.128-.93zM7.67 15.853l-.014-.002H6.02v-.557h1.47v-.574H6.02v-.51H7.7l.733.82-.764.824zm2.642.33l-1.03-1.147 1.03-1.108v2.253zm1.553-1.258h-.885v-.717h.885c.24 0 .42.098.42.344 0 .243-.15.372-.42.372zM9.967 9.373v-.586H7.73V11.6h2.237v-.58H8.4v-.564h1.527V9.88H8.4v-.507']];
  const cardChips = ({paypal=false,de=false}={}) => {
    const label = paypal
      ? (de?'Zahlungsarten: Visa, Mastercard, American Express, PayPal, Klarna, Apple Pay, Google Pay und weitere Karten':'Payment methods: Visa, Mastercard, American Express, PayPal, Klarna, Apple Pay, Google Pay and other cards')
      : 'Card payment: Visa, Mastercard, American Express and other cards';
    const cards = CARD_MARKS.map(([name,path])=>`<span class="ys-card" title="${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg></span>`).join('');
    const paypalMark = paypal?`<span class="ys-card ys-card-paypal"><img src="${esc(asset('assets/design2/paypal-wordmark-color.svg'))}" alt="" width="54" height="19"></span>`:'';
    // Klarna through Stripe at the Wix checkout since 6 Dec 2026 (Yusuf: "Evet, Klarna'yı aç"); text badge in Klarna pink, no logo file.
    const klarnaMark = paypal?'<span class="ys-card ys-card-klarna">Klarna.</span>':'';
    // Apple Pay + Google Pay through Wix Payments since 12 Dec 2026 (Yusuf: "Wix Payments bağlandı", "Yes, add them"); text badges, no logo files.
    const walletMarks = paypal?'<span class="ys-card ys-card-applepay">Apple Pay</span><span class="ys-card ys-card-gpay">Google Pay</span>':'';
    return `<span class="ys-cards" ${paypal?'role="img" ':''}aria-label="${label}">${cards}${paypalMark}${klarnaMark}${walletMarks}<span class="ys-card ys-card-more">${de?'+ weitere Karten':'+ more cards'}</span></span>`;
  };
  const YS_FAQ = [
["Can I put more than one home on the print?", "Yes, two or three. Each home gets its 1928 photo and today's photo at the same scale, with its street, district and your own words. The heading at the bottom is yours too."],
    ['Which paper should I pick?', 'Matte is crisp white, uncoated paper. Semi-Gloss has a soft satin sheen. Museum-Quality Matte is heavy 250 g warm off-white archival paper. For an old photograph I like matte best.'],
    ['Is a frame included?', 'The Poster option is unframed. Framed includes a wooden frame with acrylic glass and a hanging kit. Canvas is stretched over a 2 cm wooden frame and ready to hang.'],
    ['What if the 1928 photo is blank at my spot?', 'The 1928 survey did not cover every corner of today\'s Berlin. The preview shows exactly what I print: if the top photo is blank, pick a place nearby.'],
    ['Can I change the text after I order?', 'Yes, until it goes to print. Write to me with your order number and the new text.'],
    ['Where do you deliver, and how long does it take?', 'The poster ships free to Germany, the other EU countries and the US: usually 3 to 5 working days to Germany (5 to 8 for Museum-Quality Matte), 4 to 7 to most of the EU and the US, and 6 to 9 to Bulgaria, Estonia, Finland, Greece, Ireland, Latvia, Lithuania, Portugal and Romania. Checkout shows the time for your country. The digital file comes by email within 24 hours, anywhere.'],
    ['Can I return it?', 'The poster is made for you, so there are no returns for a change of mind. If it arrives misprinted or damaged, I reprint it free. The digital file keeps the 14-day withdrawal right.'],
  ];
  // Reuse the reviewed 1928 physical-delivery wording; email delivery is specific
  // to that product's digital file and must not appear on standard poster pages.
  const POSTER_DELIVERY = 'The poster ships free to Germany, the other EU countries and the US: usually 3 to 6 working days to Germany, 3 to 10 to most of the EU and the US, and 6 to 20 to Bulgaria, Cyprus, Greece and Malta. Checkout shows the time for your country.';   // 28 Nov 2026: standard prints follow Store Terms section 5 (3-6 Germany, 3-10 most of the EU, US, 6-20 BG/CY/GR/MT); the 1928 FAQ wording is the personalised-print row
  // Under the buy button one short line (Yusuf, 5 Nov 2026: "Evet, kısalt"); the full country list stays in Questions and Delivery & returns.
  const POSTER_DELIVERY_SHORT = 'Free delivery to Germany, the EU and the US. Usually 3 to 6 working days in Germany, 3 to 10 in most other countries. Frame not included.';
  // The one sentence beside the buy button (27 Oct 2026). The full notices stay in the "Withdrawal notice, terms and legal information" section at the foot of the page; the link opens it.
  const YS_LEGALLINE = {poster:'Made for you, so no returns for a change of mind. Faulty prints replaced free.',digital:'Digital file: you keep the 14-day withdrawal right.'};
  const NOTICE_YS_DIGITAL = 'Digital file made from your spot: a JPG and a PDF, sent by email within 24 hours of payment. Nothing is shipped. You can keep the files for your permitted personal use. You retain the 14-day consumer withdrawal right.';
  const NOTICE_GIFT = 'No physical product is shipped. Your code and a printable card arrive by email, normally within the hour and no later than 24 hours after payment. You retain the 14-day consumer withdrawal right while the code is unused.';
  const NOTICE_DIGITAL = 'Digital download: no physical product will be shipped. Your download link is supplied after payment and is valid for 30 days. You can keep the downloaded files for your permitted personal use. You retain the 14-day consumer withdrawal right even if you download or use the files immediately.';
  // Kottbusser Tor V3 only: activate through its exact, resolved presentation/native binding.
  const NOTICE_DIGITAL_CC_BY_SA = "Digital download: no physical product will be shipped. Your download link is supplied after payment and is valid for 30 days. You can keep the downloaded files; the artwork reuse licence is stated below. You retain the 14-day consumer withdrawal right even if you download or use the files immediately.";
  // Cart line (Yusuf, 12 Dec 2026: "bu kocaman metinin ne işi var burada? collaps yapalım"): digital notices follow the 29 Oct rule,
  // one short line stays visible and the full notice (and the Kottbusser Tor licence) opens under Details.
  const NOTICE_DIGITAL_SHORT = 'Download link after payment, nothing is shipped. Your 14-day withdrawal right stays.';
  const NOTICE_YS_DIGITAL_SHORT = 'JPG and PDF by email within 24 hours, nothing is shipped. Your 14-day withdrawal right stays.';
  const KOTTI_ARTWORK_REUSE = "<p>The source photographs by Gunnar Klack and any copyrightable contributions in this artwork adaptation are offered under <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\" target=\"_blank\" rel=\"noopener noreferrer\">CC BY-SA 4.0</a>. You may share and adapt the licensed material, including commercially, under its attribution and ShareAlike terms. No additional restriction is imposed on the rights granted by that licence.</p><p>Sources: <a href=\"https://commons.wikimedia.org/wiki/File:Wohnbebauung-Kottbusser-Tor-Nordbloecke-Neues-Kreuzberger-Zentrum-03-2017a.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">NKZ north blocks, March 2017</a>; <a href=\"https://commons.wikimedia.org/wiki/File:Neues-Kreuzberger-Zentrum-Kottbusser-Tor-Skalitzer-Str-Berlin-Kreuzberg-08-2017a.jpg\" target=\"_blank\" rel=\"noopener noreferrer\">NKZ / Skalitzer Straße, August 2017</a>. The scene and facade were artistically reinterpreted with OpenAI ImageGen, enlarged with Adobe Firefly, and cropped for 50 × 70 cm. Keep the source and change notes in LICENCE_AND_CREDITS.txt. This does not imply endorsement.</p><p>This licence covers only copyright material its licensors have authority to license. It does not grant trademark or personality/privacy rights, or independent rights in separately protected works depicted. Room mockups are outside this artwork licence.</p>";
  const GUARANTEE_ALT = 'EU legal guarantee notice. Minimum two-year legal guarantee protection for goods sold in the European Union. Consumers can claim their rights under the legal guarantee of conformity, for example if goods do not match the description or do not function as intended. Sellers are liable for any lack of conformity which existed when the goods were delivered and which becomes apparent within the legal guarantee period, and must offer free repair or free replacement and, in some cases, a price reduction or full reimbursement. Some countries have a longer legal guarantee period. For more information, see europa.eu/youreurope/guarantees. What to do if you receive non-conforming goods: contact the seller as soon as possible to report the issue and provide proof of purchase.';
  const YS_ID = '8aaf5412-7f21-42c7-acfb-85dd8417d68c';
  const DIGITAL_NOTE = 'Download link after payment and by email, valid for 30 days. Nothing is shipped.';
  const DIGITAL_DETAILS = 'Digital download: no shipping. The download link appears on the order confirmation page and in the confirmation email and works for 30 days. The Store Terms and the Withdrawal notices are linked below.';
  class BWStorefront extends HTMLElement {
    bwPaymentChips(de){return cardChips({paypal:true,de});}

    static get observedAttributes() {return ['shop-bridge-ready','shop-context','shop-catalogue','shop-cart-response'];}
    constructor() {
      super();this.attachShadow({mode:'open'});this.pending = new Map();this.cart = null;this.catalogue = null;this.model = null;
      this.context = {};this.category = 'all';this.filter = 'all';this.quantity = 1;this.view = 'poster';this.busy = false;
      this.quote = null;this.destination = {};this.selection = null;this.error = '';this.notice = '';this.revealed = false;this.readySent = false;this.delivery = -1;this.quoteRevision=0;
      // Retired Everyday embed rev8 can remain in cached Wix documents after
      // enabled:false. Only its exact native-fallback request is obsolete;
      // ordinary failures and the visitor's original-store action still work.
      this.addEventListener('shop-cart-request',event=>{
        const request=event.detail;
        if(request?.channel===CHANNEL&&request.op==='native-fallback'&&/^everyday-native-\d+$/.test(request.id||'')){
          event.stopImmediatePropagation();event.stopPropagation();
        }
      },true);
      this.shadowRoot.addEventListener('click',event=>{
        const saved=editionClicks.get(event);if(!saved)return;
        const target=new URL(saved.anchor.href),original=new URL(saved.href);
        if(target.origin!==original.origin||target.pathname!==original.pathname)return;
        if(EDITION_UTMS.every(key=>JSON.stringify(target.searchParams.getAll(key))===JSON.stringify(original.searchParams.getAll(key))))return;
        for(const key of EDITION_UTMS){target.searchParams.delete(key);for(const value of original.searchParams.getAll(key))target.searchParams.append(key,value);}
        if(target.href!==saved.anchor.href)saved.anchor.href=target.href;
      },true);
      this.shadowRoot.addEventListener('click', event => this.click(event));this.shadowRoot.addEventListener('close', () => this.onCartViewport(), true);   // cart drawer closed: the phone buy bar may come back (20 Nov 2026)
      // Click repair (25 Nov 2026, Yusuf: the store logo "does not work in Chrome"): the bar is drawn again when the loading box gives way to the page and when data arrives.
      // A press that starts on a bar link or button and ends after such a redraw loses its click in every browser (the mouse goes down on one node and up on another).
      // Deliver that click by hand, once, only when the pressed node is gone and the same control sits under the pointer.
      {let barPress=null;
       const barControl=event=>event.target?.closest?.('.shopbar a[href],.shopbar button'),barKey=node=>node?(node.getAttribute('href')||node.dataset.d2Group||node.className||node.type):'';
       this.shadowRoot.addEventListener('pointerdown',event=>{const node=event.button===0?barControl(event):null;barPress=node?{node,key:barKey(node)}:null;},true);
       this.shadowRoot.addEventListener('pointerup',event=>{const press=barPress;barPress=null;if(!press||event.button!==0||press.node.isConnected)return;const node=barControl(event);if(node&&barKey(node)===press.key)node.click();},true);}
      // 20 Nov 2026: a section opened by the visitor (summary click while closed), counted once per page load in funnel.js.
      this.shadowRoot.addEventListener('click', event => {const d=event.target.closest?.('summary')?.parentElement;if(d?.tagName==='DETAILS'&&!d.open)this.measure('pageStep',d.matches('.delivery-returns')?'info-delivery':d.matches('.bw-size-guide')?'size-guide':'info-other');}, true);
      this.shadowRoot.addEventListener('input', event => this.input(event));
      for(const type of ['input','focusin','focusout','keydown','click'])this.shadowRoot.addEventListener(type, event => this.ysEarlyTyping(event));
      this.shadowRoot.addEventListener('change', event => this.change(event));
      this.shadowRoot.addEventListener('toggle', event => {if(event.target.matches?.('[data-berolina-options]')&&event.target.isConnected)this.berolinaOptionsOpen=event.target.open;}, true);
      this.shadowRoot.addEventListener('submit', event => {event.preventDefault();if(event.target.matches('[data-address-form]'))this.getQuote(true);});
      this.onCreditOutside=event=>{const d=this.shadowRoot.querySelector('.store-visual-credits');if(d?.open&&!event.composedPath().includes(d))d.open=false;};
      this.shadowRoot.addEventListener('keydown',event=>{const d=this.shadowRoot.querySelector('.store-visual-credits');if(event.key==='Escape'&&d?.open){d.open=false;d.querySelector('summary')?.focus();event.stopPropagation();}});
      this.onStoreNavigation=()=>{if(this.context.mode==='shop'){this.applyContextCategory();this.render();}};
      this.onCartViewport=()=>{cancelAnimationFrame(this.cartBarFrame);this.cartBarFrame=requestAnimationFrame(()=>{this.syncMobileCheckout();this.syncBarCompact();this.syncBuyBar();});};
    }
    // The stylesheet and data load in parallel. Product/category previews get a bounded 20 s bridge window measured from connection. Cart timing retains its existing behavior; terminal errors still restore the native store.
    // Wix caps the boxes around the store at 99999 px. The list of all products is longer than that on a phone, so its last cards lay under the footer.
    liftHeightCap() {if(document.getElementById('bw-tall-page'))return;const style=document.createElement('style');style.id='bw-tall-page';style.textContent='[id^="comp-"]:has(bw-storefront){max-height:none!important}';document.head?.append(style);}
    connectedCallback() {if(this.redirectHomesPage())return;if((ysPicturePath(location.pathname)||ysGiftHold(location.pathname))&&ysPaintedPath!==location.pathname){this.ysPaintPending=true;this.style.visibility='hidden';}this.mount=Symbol();this.setAttribute('data-storefront-startup','20261127-v1');window.addEventListener('pointerdown',this.onCreditOutside);window.addEventListener('popstate',this.onStoreNavigation);this.context=soonContext(json(this.getAttribute('shop-context'))||{});this.syncConfiguredGuard();this.holdNativeGuard();this.seedCartFooterCredits();this.watchCartFooter();if(!this.revealed&&!this.hidden){this.style.display='block';this.style.minHeight='100vh';}this.adoptEarly();this.adoptBox();globalThis.__bwPlace?.enter(this);this.liftHeightCap();window.addEventListener('scroll',this.onCartViewport,{passive:true});window.addEventListener('resize',this.onCartViewport,{passive:true});if(/^(?:\/de)?\/(?:product-page\/|cart-page(?:\/|$))/.test(location.pathname))this.ysWallBoardsSwitch();this.ensureLink();this.ysFlowEarly();this.ysSearchCountStart();this.connectedAt=globalThis.performance?.now?.()||0;this.watchdogFired=false;this.armWatchdog(/^(?:\/de)?\/(?:(?:category|product-page)\/|cart-page(?:\/|$))/.test(location.pathname)?20000:Math.max(1500,10500-(globalThis.performance?.now?.()||0))/* cart 20 s since 14 Nov 2026 (Yusuf: "yes, add it") */);if(linePath())this.lineLoading();this.load();this.start();}
    // Slow start (19 Nov 2026, Yusuf: "bunu hemen düzeltmeliyiz"). The copy of this element in Wix's server HTML cannot get a bridge answer: Wix swaps it for a new copy when its client render starts (performance mark "client_render started"), and only that copy is answered. On a slow phone connection that swap comes after the 20 s watchdog (measured at 1.6 Mbit/s: swap at 27 s, storefront ready at 31 s), so the fallback only flashed Wix's own page for a few seconds before the storefront came anyway. On store pages the watchdog therefore waits in 2 s steps while Wix's client render has not started, or started under 15 s ago; hard stop 60 s after this copy connected. A copy that connects after the mark (the swapped-in one, in-site navigation) keeps the plain 20 s.
    slowStartGrace() {const now=globalThis.performance?.now?.()||0;if(!/^(?:\/de)?\/(?:(?:category|product-page)\/|cart-page(?:\/|$))/.test(location.pathname)||now-(this.connectedAt||0)>=60000)return false;let mark;try{mark=performance.getEntriesByName('client_render started')[0];}catch{}return !mark||now-mark.startTime<15000;}
    needsTreeEditor() {
      return /^[/](?:de[/])?product-page[/]your-berlin-tree[/]?$/.test(location.pathname)
        && new URLSearchParams(location.search).get('classic')!=='1'
        && !new URLSearchParams(location.hash.slice(1)).has('bt');
    }
    // A validated Wix product can arrive while the static catalog is retrying.
    // The existing 9 + 9 + 18 second read budget must fit inside the guard.
    treeFilesPending() {
      if(!this.needsTreeEditor()||this.context?.mode!=='product')return false;
      const id=this.context.productId,now=performance.now();
      if(id!=='1ee96867-9969-4bf4-ace5-8807b8b7362d'||!this.catalogue?.products?.some(p=>p.productId===id&&p.visible!==false))return false;
      // Leave room for the first render acknowledgement if data landed just before a tick.
      return now-this.connectedAt<44000&&(!this.layer||now-this.treeFilesAt<4000);
    }
    // A cold Wix catalogue can fall back to per-batch reads and arrive after
    // 20 seconds. Keep the selected shirt on screen only while a matching
    // preview is usable and the cart has already answered. No write can use
    // this preview. flushEarlyAdd still requires live variants and render-state.
    waitingForShirtCatalogue() {
      if(!this.isConnected||this.revealed||this.hidden||this.watchdogFired||this.catalogue||!this.snapshotShown||
         this.context?.mode!=='product'||!this.context.productId||this.cartReadState!=='ready'||
         !/^(?:\/de)?\/product-page\/[^/]+-t-shirt(?:-\d+)?\/?$/i.test(location.pathname))return false;
      const elapsed=performance.now()-this.connectedAt;
      if(!(elapsed>=0&&elapsed<32000))return false;
      const button=this.shadowRoot?.querySelector('.skeleton:not([hidden]) [data-early] .buy-box [data-action="early-add"]');
      return button?.dataset.product===this.context.productId;
    }
    armWatchdog(wait) {clearTimeout(this.watchdog);this.watchdog=setTimeout(()=>{if(this.revealed||this.hidden)return;if(this.slowStartGrace()||this.treeFilesPending()||this.waitingForShirtCatalogue()){this.armWatchdog(2000);return;}this.watchdogFired=true;this.setAttribute('data-storefront-waiting',!this.layer?'resources':!this.catalogue?'catalogue':this.context.mode==='cart'&&!this.cart?'cart':this.readySent?'render-ack':'render-ready');this.fail('BRIDGE_TIMEOUT');},wait);}
    disconnectedCallback() {ysKeep.take();globalThis.__bwPlace?.leave(this);
      // The registry captures this callback at define time, before design2 installs its methods.
      this.gzCancelPending?.();
      this.gzActive?.dispose();
      if (this.ysApi1928?.previewJob && this.ys1928State) this.ys1928State.previewRestoreNotice = true;
      this.ysApi1928?.previewOff?.(); this.ysApi1928?.cancelPreview?.();
      watchLostPage();this.waitNoteOff();this.releaseTree();this.homeImageObserver?.disconnect();this.footerWatch?.disconnect();this.footerWatch=null;this.mount=null;this.started=false;this.readySent=false;this.d2FontsWaiting=false;clearTimeout(this.readyRetry);this.dropNativeGuardHold();this.calendarCleanup?.();this.signCleanup?.();clearInterval(this.campaignTimer);clearInterval(this.campaignRefresh);clearInterval(this.consentWatch);this.consentWatch=0;window.removeEventListener('pointerdown',this.onCreditOutside);window.removeEventListener('popstate',this.onStoreNavigation);clearTimeout(this.watchdog);clearTimeout(this.loadRetryTimer);clearTimeout(this.quoteTimer);clearTimeout(this.ackRescueTimer);this.sizeObserver?.disconnect();cancelAnimationFrame(this.sizeFrame);this.stageVideoObserver?.disconnect();if(this.stageVideoVisibility){document.removeEventListener('visibilitychange',this.stageVideoVisibility);this.stageVideoVisibility=null;}cancelAnimationFrame(this.cartBarFrame);window.removeEventListener('scroll',this.onCartViewport);window.removeEventListener('resize',this.onCartViewport);for(const pending of this.pending.values()){clearTimeout(pending.timer);pending.reject(Error('BRIDGE_DISCONNECTED'));}this.pending.clear();}
    attributeChangedCallback(name, oldValue, value) {
      if(oldValue===value)return;
      if(name==='shop-context') {const next=soonContext(json(value)||{});if(next.path!==this.context.path){if(this.context.path){this.quantity=1;this.view='poster';this.earlyAdd=null;this.earlyOpen=[];this.sizeWarningProduct=null;}this.readySent=false;this.revealed=false;this.quote=null;this.quoteRevision++;this.ysEntryProductId='';this.configuredFailure=false;this.previewPriceHeights=new Map();}this.context=next;this.syncConfiguredGuard();this.applyContextCategory();this.ensureYs1979().then(()=>{if(this.isConnected&&this.ysMod1979&&this.ysIs1979())this.render();},()=>this.fail('YS1979_UNAVAILABLE'));this.render();this.signalReady();}
      if(name==='shop-catalogue') {
        const next=json(value);
        // The same reply arrives via both the request and a Wix attribute.
        // Match the raw signature used in receive(), before variant filling.
        if(this.context?.mode==='product'&&/^(?:\/de)?\/product-page\/[^/]+-t-shirt(?:-\d+)?\/?$/i.test(location.pathname)){
          if(this.model&&this.catalogue&&this.catalogueSig&&
             JSON.stringify([next,this.context,this.bfActive(),this.campaignConfig?.systems])===this.catalogueSig)return;
          this.catalogueSig=null;
        }
        this.catalogue=next;this.buildModel();
      }
      if(name==='shop-cart-response')this.receive(json(value));
      if(name==='shop-bridge-ready')this.start();
    }
    // 30 Nov 2026 (all-pages2 start, point C): a slow or lost data read (readStoreJson marks it `transient`) no longer ends the store at once: the load starts over a moment later.
    // 25 Dec 2026: there is no end to it any more while the files are not there (3 s apart, after twelve tries 15 s; a 4xx answer or broken text 5 to 30 s apart, a release may be on its way).
    // The pages with their own failure screen (configured digital files, Your Berlin Tree) keep the old limits. An error after the files arrived is a defect, not a slow line: fail().
    retryLoad(error,mount) {
      if(this.revealed||this.hidden)return false;
      const ownScreen=!!(this.isConfiguredDigitalRoute?.()||this.needsTreeEditor?.()),tries=this.loadRetries||0;
      if(ownScreen?!error?.transient||this.watchdogFired||tries>=12:!error?.transient&&!!this.layer)return false;
      this.loadRetries=tries+1;clearTimeout(this.loadRetryTimer);
      this.loadRetryTimer=setTimeout(()=>{if(this.isConnected&&mount===this.mount&&!this.hidden&&!(ownScreen&&this.watchdogFired))this.load(mount);},error?.transient?(tries<12?Math.min(1000*this.loadRetries,3000):15000):Math.min(5000*this.loadRetries,30000));
      return true;
    }
    // Optional files that were still on their way when the box was first drawn (optionalJson): when one arrives, it is taken over here; the 1 s campaign timer and the next render show it.
    adoptLateData(mount) {
      for(const [key,name] of [['priceSnapshot','price'],['catalogSnapshot','catalog'],['campaignConfig','gift'],['bfConfig','bf']])if(!this[key])lateOptional[name]?.then(value=>{if(value&&this.isConnected&&mount===this.mount&&!this[key]){this[key]=value;this.skeletonModel=null;
        if(name==='catalog'&&this.model&&this.context?.mode==='shop'&&!this.hidden)this.buildModel();
        else if(!this.catalogue&&!this.revealed&&!this.hidden)this.render();}});
    }
    async load(mount = this.mount) {
      const treeReady=this.loadTree().then(()=>{
        if(this.treeModule&&this.isConnected&&this.mount===mount&&!this.layer&&!this.revealed&&!this.hidden&&!location.hash.includes('bt='))this.showEarlyTree();
      });
      try {const [layer,editorial,ysMod,definitions,presentation,bindings,external,funnel,navigationModule,gift,campaign,bf,campaignConfig,bfConfig,priceSnapshot,catalogSnapshot,calendarMod,design2,,signMod]=await (await getResources)();
        if(!this.isConnected || mount !== this.mount)return;
        if(design2){await (design2.prepareDesign?.() ?? design2.prepare);if(!this.isConnected || mount !== this.mount)return;design2.install(BWStorefront,{asset,esc,BW_CHECK_SVG,BW_CLOSE_SVG,STORE_LOGO,money,editionHref,isDigital,POSTER_DELIVERY_SHORT,NOTICE_GIFT,cartPageUrl,ysGermanTab});this.setAttribute("design2","");}
        const mergedNavigation=navigationModule?.STORE_LANDINGS_EXTRA?{...navigationModule,STORE_LANDINGS:Object.freeze(Object.fromEntries(Object.entries({...navigationModule.STORE_LANDINGS,...navigationModule.STORE_LANDINGS_EXTRA}).map(([slug,page])=>[slug,navigationModule.STORE_LANDINGS?.[slug]?{...navigationModule.STORE_LANDINGS[slug],...navigationModule.STORE_LANDINGS_EXTRA[slug]}:page])))}:navigationModule;   // 25 Nov 2026: landings added after the frozen legacy list (Berliner Sprüche); 28 Nov 2026: an entry for a legacy slug is merged field by field over the legacy entry (long text), never replaces it
        const navigation=navigationModule.localizeCategories?.(mergedNavigation,location.pathname,location.search)||mergedNavigation;
        Object.assign(this,{layer,editorial,ysMod,definitions,presentationAll:presentation,presentation:giftRows(presentation),bindings,external,funnel,navigation,gift,campaign,bf,campaignConfig,bfConfig,priceSnapshot,catalogSnapshot,calendarMod,signMod});
        if(this.needsTreeEditor())this.treeFilesAt=performance.now();
        this.adoptLateData(mount);
        this.ysHouseSwitch?.();
        if(YS_HOUSE_SW.on===true)await this.ensureYsHouse(true).catch(()=>{});   // 1 Dec 2026: a copy Wix swapped in draws the house box from its first render (the module is in the browser's cache by then)
        await this.ensureYs1979(true);
        await treeReady;
        if(!this.isConnected||mount!==this.mount||this.configuredFailure&&this.needsTreeEditor())return;
        if(this.needsTreeEditor()&&!this.treeModule){this.fail('CONFIGURATOR_UNAVAILABLE');return;}
        this.measure('adLanding');   // 21 Nov 2026: the utm_content of this landing, counted as an identifier-free aggregate (funnel.js)
        if(!this.isConnected || mount !== this.mount)return;
        this.bfWasActive=this.bfActive();this.campaignWasActive=['wix','audio','newspaper'].some(system=>this.campaign?.active(this.campaignConfig,system));this.campaignTimer=setInterval(()=>{this.campaign?.tick(this.shadowRoot);this.refreshGiftDates?.();const bfNow=this.bfActive();if(bfNow!==this.bfWasActive){this.bfWasActive=bfNow;this.render();this.request('catalog').catch(()=>{});}this.shadowRoot.querySelectorAll('[data-ys-mounted-christmas]').forEach(el=>{el.hidden=!this.ysMod?.ysMounted(this.ys||{})||!this.ysMod?.mountedChristmasOpen();});if(!this.catalogue&&this.snapshotWasUsable!==this.snapshotUsable()){this.snapshotWasUsable=this.snapshotUsable();this.skeletonModel=null;this.render();}const next=this.campaign?.active(this.campaignConfig,'wix')||this.campaign?.active(this.campaignConfig,'audio')||this.campaign?.active(this.campaignConfig,'newspaper');if(this.campaignWasActive&&!next){this.buildModel();this.request('catalog').catch(()=>{});}this.campaignWasActive=next;},1000);
        this.campaignRefresh=setInterval(async()=>{if(!this.isConnected||this.busy||this.uncertain)return;if(this.bfActive())this.request('catalog').catch(()=>{});if(this.giftRefreshClosed())return;try{const response=await fetch(asset('data/gift-week-202611.json'),{cache:'no-store',signal:AbortSignal.timeout(5000)});if(!response.ok)throw Error('CONFIG_UNAVAILABLE');const next=await response.json();if(!this.isConnected||next.id!=='gift-week-202611'||Date.parse(next.end)!==Date.parse('2026-11-08T23:59:00+01:00'))throw Error('CONFIG_INVALID');if(JSON.stringify(next.systems)!==JSON.stringify(this.campaignConfig?.systems)){this.campaignConfig=next;this.skeletonModel=null;this.render();await this.request('catalog');}}catch{if(!this.catalogue){this.priceSnapshot=null;this.skeletonModel=null;this.render();}}},15000);
        // Your Street in 3D is no Wix product, so its page does not wait for Wix's list of 700 products (4 to 20 s): it is drawn with my own copy, the answer then refreshes what is around it.
        if(!this.catalogue&&soonPage())try{this.model=this.snapshotModel(this.snapshotRows()||[]);this.render();this.signalReady();}catch{this.model=null;}
        if(this.catalogue)this.buildModel();if(!this.model)this.render();await this.start();
      }catch(error){if(!this.isConnected || mount !== this.mount)return;if(this.retryLoad(error,mount))return;
        if(this.needsTreeEditor())return this.fail(error.message);
        this.fail(error.message);}
    }
    async loadTree() {
      if(!treePath.test(location.pathname))return;
      try{
        const [config,tree,contract]=await Promise.all([
          dataTools.then(({readStoreJson})=>readStoreJson(asset('data/berlin-tree.json'),{cache:'no-cache'})),
          import(asset('tree-configurator-v6.js')),
          import(asset('tree/contract.js')),
        ]);
        if(config?.on!==true||!config.products?.poster||!config.registryUrl||!config.mailUrl)return;
        const registry=new URL(config.registryUrl,location.href);
        if(!registry.pathname.endsWith('/')||registry.search||registry.hash)return;
        this.treeConfig=config;this.treeModule=tree;this.treeContract=contract;
      }catch{}
    }
    showEarlyTree() {
      if(this.shadowRoot.querySelector('.skeleton'))return;
      this.ensureLink();
      const box=document.createElement('div'),de=this.treeGerman();
      box.className='skeleton';box.hidden=true;
      box.innerHTML=`<aside class="shopbar"><div class="wrap shopbar-inner"><a class="shopbar-home" aria-label="${de?'Shop-Startseite':'Store home'}" href="${de?'/de':''}/category/all-products">${STORE_LOGO}</a></div></aside>`+this.treeBody(true);
      this.shadowRoot.append(box);this.mountTree();this.showWhenStyled(box);
    }
    treeGerman() {return /^\/de(?:\/|$)/.test(location.pathname)||this.campaignGerman();}
    treeBody(early=false) {
      if(!treePath.test(location.pathname))return '';
      if(!this.treeModule||(this.context.productId&&!Object.values(this.treeConfig.products).includes(this.context.productId))){
        const de=this.campaignGerman(),home=de?'/de/category/all-products':'/category/all-products';
        return `<main class="wrap bw-raw" data-tree-off><h1>${de?'Dein Berliner Baum':'Your Berlin Tree'}</h1><p>${de?'Diese Seite ist gerade nicht verfügbar.':'This page is currently unavailable.'}</p><p><a href="${home}">${de?'Zum Shop':'Back to the store'}</a></p></main>`;
      }
      return this.treeModule.treeHtml({
        german:this.treeGerman(),
        early,
        paymentChips:this.bwPaymentChips(this.treeGerman()),
        makerImg:asset('assets/yusuf-maker.jpg'),
      });
    }
    treeVariants() {
      const inventory={poster:[],framed:[],digital:[]}, {SIZE,PAPERS,FRAMES}=this.treeContract;
      for(const [format,id] of Object.entries(this.treeConfig.products)){
        if(format!=='framed'||!id)continue;   // 10 Dec 2026 (owner decision): the tree is sold only as a framed print in a natural wood frame; the unframed print and the digital file are never offered, whatever the catalogue still lists
        const row=this.catalogue?.products?.find(p=>p.productId===id);
        // The Wix bridge returns public products and omits the visibility field.
        if(!row||row.visible===false||row.inStock===false)continue;
        const valid=v=>v.visible===true&&v.inStock===true&&Number.isFinite(v.price);
        if(format==='digital'){
          if(row.directAddAllowed===true&&row.inStock===true&&Number.isFinite(row.price))inventory.digital.push({productId:id,price:row.discountedPrice??row.price,currency:row.currency||'EUR'});
          continue;
        }
        inventory[format]=(row.variants||[]).filter(v=>valid(v)&&v.choices?.Size===SIZE&&PAPERS[format].includes(v.choices?.Paper)&&
          (format==='framed'?Object.keys(v.choices).length===3&&FRAMES.includes(v.choices.Frame)&&v.choices.Frame==='Natural wood':Object.keys(v.choices).length===2))
          .map(v=>({productId:id,choices:v.choices,price:v.discountedPrice??v.price,currency:v.currency||row.currency||'EUR'}));
      }
      return inventory;
    }
    mountTree() {
      const tree=this.shadowRoot.querySelector(this.revealed?'.surface [data-tree-host]':'.skeleton [data-tree-host]');
      if(!tree||!this.treeModule||this.hidden)return;
      const key=location.href;
      const bridge={
        owner:this,
        matchList:()=> (this.cart?.lines||[]).flatMap(line=>(line.customText||[]).filter(f=>f.title==='Tree match').map(f=>f.value)),
        config:this.treeConfig,german:this.treeGerman(),variants:()=>this.treeVariants(),multiPaused:()=>this.bfActive(),   // 10 Dec 2026: the multi-print line under the tree's Add to cart button is hidden while a sale window pauses the saving
        busy:()=>!this.revealed||this.busy||this.uncertain,
        track:step=>this.measure('count','tree-'+step,this.treeContract.TREE_PATH),
        // First-touch source (8 Dec 2026): the label of the visit that asks for the tree mail ("" while the cart-source module is not ready), and the one the mail link's token brings back.
        firstSrc:()=>{try{const state=cartSourceState;return state.landing?state.mod.firstSrcFor({restored:window.__bwYsFirstSrc,landing:state.landing.label,ad:state.landing.ad}):'';}catch(error){return '';}},
        rememberFirstSrc:async value=>{try{await cartSourceState.ready;return cartSourceState.mod?cartSourceState.mod.rememberFirstSrc(value,window):'';}catch(error){return '';}},
        refreshCartState:()=>void this.readTreeCartState(),
        inCart:gisid=>this.cart?.lines?.some(line=>this.treeLineId(line)===gisid.toLowerCase()),
        add:async (variant,fields)=>{
          if(!this.revealed||this.busy||this.uncertain)throw Error('UPDATE_NOT_CONFIRMED');
          const key=fields[this.treeContract.TREE_FIELDS.match];
          const mapped=/^BT3:[A-Za-z0-9_-]{32}$/.test(key);
          if(mapped){
            if(variant.productId!=='1ee96867-9969-4bf4-ace5-8807b8b7362d'||variant.choices.Paper!=='Premium Matte'||bridge.matchList().includes(key))return false;
          }else{
            const gisid=this.treeContract.decodeTreeMatch(key).gisid.toLowerCase();
            if(this.cart?.lines?.some(line=>this.treeLineId(line)===gisid))return false;
          }
          this.busy=true;
          try {
            await this.request('add',{productId:variant.productId,quantity:1,choices:variant.choices,customTextFields:fields});
            if(mapped&&!bridge.matchList().includes(key))throw Error('UPDATE_NOT_CONFIRMED');
            this.measure('count','tree-add',this.treeContract.TREE_PATH);
            this.shadowRoot.querySelector('dialog.drawer:not([open])')?.showModal();
            return true;
          }finally{this.busy=false;}
        },
      };
      if(!this.treeUI&&pendingTree?.key===key){
        clearTimeout(pendingTree.timer);
        this.treeUI=pendingTree.ui;pendingTree=null;
      }
      if(this.treeUI&&this.treeKey&&this.treeKey!==key){this.treeUI.destroy();this.treeUI=null;}
      this.treeKey=key;
      if(this.treeUI){
        if(tree!==this.treeUI.host)tree.replaceWith(this.treeUI.host);
        this.treeUI.rebind(bridge);
      }else this.treeUI=this.treeModule.mountTree(tree,bridge);
    }
    releaseTree() {
      if(!this.treeUI)return;
      if(this.revealed)this.treeUI.destroy();
      else{
        // Wix can replace the starter element while someone is typing or searching.
        if(pendingTree){clearTimeout(pendingTree.timer);pendingTree.ui.destroy();}
        const ui=this.treeUI;
        pendingTree={ui,key:this.treeKey,timer:setTimeout(()=>{ui.destroy();pendingTree=null;},8000)};
      }
      this.treeUI=null;
    }
    async start() {
      const mount=this.mount;
      if(!mount||!this.isConnected||this.started||this.getAttribute('shop-bridge-ready')!==CHANNEL)return;
      this.started=true;
      const reads=await Promise.allSettled([this.request('catalog'),this.readInitialCart(mount)]);
      if(!this.isConnected || mount !== this.mount)return;
      // 19 Nov 2026: while the watchdog still waits for a slow Wix start (see slowStartGrace), an unanswered first catalogue read is asked again. 25 Dec 2026: for as long as the page is open (pages with their own failure screen: up to 62 s).
      if(reads[0].status==='rejected'&&reads[0].reason?.message==='UPDATE_NOT_CONFIRMED'&&!this.catalogue&&this.isConnected&&!this.revealed&&!this.hidden&&(!(this.isConfiguredDigitalRoute()||this.needsTreeEditor())||!this.watchdogFired&&(globalThis.performance?.now?.()||0)-(this.connectedAt||0)<62000)){this.started=false;return this.start();}
      // 1 Dec 2026: a catalogue read whose answer was lost (UPDATE_NOT_CONFIRMED) no longer ends a store that already has the catalogue (it also comes as its own attribute).
      for(let index=0;index<reads.length;index++)if(reads[index].status==='rejected'&&index===0&&!(this.catalogue&&reads[index].reason?.message==='UPDATE_NOT_CONFIRMED'))this.fail(reads[index].reason.message);
      this.render();this.signalReady();this.askAgain?.(mount);
    }
    async readInitialCart(mount = this.mount) {
      this.cartReadState='loading';let failure;
      for(const delay of [0,350,1000]) {
        if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
        if(!this.isConnected || mount !== this.mount)return;
        try{await this.request('get');if(mount !== this.mount)return;if(this.cart){this.cartReadState='ready';this.render();return;}}catch(error){failure=error;}
      }
      if(!this.isConnected || mount !== this.mount)return;
      this.cartReadState='error';this.render();
      if(this.context.mode!=='cart'||this.cart)return;
      // The page code answered, twice, that it cannot read the cart: my own "could not be read" view opens, with its button to the original cart. No answer at all only means waiting.
      if(failure&&failure.message!=='UPDATE_NOT_CONFIRMED'&&this.model&&(this.cartRefused=(this.cartRefused||0)+1)>=2){this.sendRenderReady();return;}
      this.fail(failure?.message||'CART_UNAVAILABLE');
    }
    cartSrcFor() {try{return cartSourceState.landing?cartSourceState.mod.cartSourceValue(cartSourceState.landing,window.__bwStoreJourneyRef,window.__bwYsFirstSrc):'';}catch(error){return '';}}
    request(op, fields={}) {
      if(this.getAttribute('shop-bridge-ready')!==CHANNEL)return Promise.reject(Error('BRIDGE_NOT_READY'));
      const id=globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`;
      return new Promise((resolve,reject)=>{
        const expire=()=>{this.pending.delete(id);if(['add','update','remove','checkout'].includes(op))this.uncertain=true;reject(Error('UPDATE_NOT_CONFIRMED'));};
        const timer=setTimeout(()=>{
          // Leave this one read in flight. A second id would start another
          // catalogue and another cart read while the first one is finishing.
          if(op==='catalog'&&this.pending.has(id)&&this.waitingForShirtCatalogue?.()){
            this.pending.get(id).timer=setTimeout(expire,13000);
            return;
          }
          expire();
        },20000);
        this.pending.set(id,{resolve,reject,timer,op,quoteRevision:this.quoteRevision});
        const detail={channel:CHANNEL,id,op,...fields};
        if(op==='add'&&typeof fields.src!=='string'&&typeof this.cartSrcFor==='function'){const src=this.cartSrcFor();if(src)detail.src=src;}
        const send=()=>this.dispatchEvent(new CustomEvent('shop-cart-request',{detail,bubbles:true,composed:true}));
        send();
        // 16 Nov 2026: Wix can show shop-bridge-ready before the page code listens, and then the first requests are lost
        // (store fell back to Wix's own page after 20 s). Re-send the same id while unanswered; the page code runs one id once.
        // 1 Dec 2026 (bridge timeout on the 1928/1979 pages): no re-send while this element waits for the answer to shop-render-ready. Wix writes the page code's
        // answers onto this element as attributes and only the LAST value of an attribute in one batch arrives, so the instant answer to a late copy of 'get' wiped out
        // the page code's one render-state answer (lab, iPhone 13 WebKit: 5 of 10 loads of the 1979 DE page ended BRIDGE_TIMEOUT render-ack). The page code is
        // listening by then (render-ready goes out only after its catalogue arrived), so a copy in that window can only cause such a duplicate; later steps still run.
        // A 1928 confirmation allows exactly one dispatch per item, including the optional file.
        if (op === 'add' && this.ysSingleAdds?.has(fields)) return;
        for(const wait of BRIDGE_RESEND_MS)setTimeout(()=>{if(this.pending.has(id)&&!(this.readySent&&!this.revealed&&!this.hidden))send();},wait);
      });
    }
    receive(response) {
      if(!response||response.channel!==CHANNEL)return;
      if(Number.isFinite(response.delivery)){if(response.delivery<=this.delivery)return;if(this.delivery>=0&&response.delivery>this.delivery+1)this.noteLostAnswer();this.delivery=response.delivery;}
      if(response.event==='render-state') {
        clearTimeout(this.readyRetry);
        if((!response.ok||response.nativeCollapsed!==true)&&!(this.revealed&&response.fallback)&&(this.isConfiguredDigitalRoute()||this.needsTreeEditor())){this.showConfiguredFailure(response.error||'CONFIGURATOR_UNAVAILABLE');return;}
        for(const [id,pending] of this.pending)if(pending.op==='native-fallback'){clearTimeout(pending.timer);pending.resolve(response);this.pending.delete(id);}
        if(response.ok&&response.nativeCollapsed){clearTimeout(this.watchdog);this.hidden=false;this.revealed=true;this.style.minHeight='';this.style.display='';this.render();this.releaseHomePaint();this.waitNoteOff?.();this.flushEarlyAdd();}
        // 25 Dec 2026: "Wix's block could not be folded" is no reason to show it, and neither is a cart call that failed on a bad line (the page code then unfolds Wix's block by itself and
        // reports fallback:true): the page's own rule keeps the block hidden without height, and an open store stays open. Only the visitor's own choice (original cart) leads to Wix's page.
        else if(!document.documentElement.classList.contains('bw-shop-native')){if(!this.revealed&&this.readySent)return this.receive({channel:CHANNEL,event:'render-state',ok:true,nativeCollapsed:true});}
        else {ysKeep.stop();releaseNative();this.revealed=false;this.hidden=true;this.waitNoteOff?.();this.style.minHeight='';this.style.display='';this.appliedHeight=0;this.style.height='0px';this.sizeObserver?.disconnect();if(!response.fallback)this.reportFallback(response.error||'RENDER_STATE_FAILED');if(!response.fallback)this.dispatchEvent(new CustomEvent('shop-render-failed',{detail:{channel:CHANNEL},bubbles:true,composed:true}));}
        return;
      }
      if(response.context){this.context=soonContext(response.context);this.syncConfiguredGuard();}
      // An identical catalogue answer is not a reason to rebuild the page (29 Nov 2026: during Black Friday the 15 s poll redrew every store page,
      // blanked the 1928 photos and dropped typed text; output/store/ys-preview-rebuild-20261129/FIX_PLAN_TR.md, part A). The signature is taken
      // from the raw answer, before buildModel() fills sale variants into it, and also covers the context, the sale state and the campaign switches.
      let sameCatalogue=false;
      if(response.catalogue){const sig=JSON.stringify([response.catalogue,this.context,this.bfActive(),this.campaignConfig?.systems]);sameCatalogue=!!this.model&&sig===this.catalogueSig;this.catalogueSig=sig;if(!sameCatalogue){this.catalogue=response.catalogue;this.buildModel();}}
      const cartSame=!response.cart||this.cart?.signature===response.cart.signature,shownBefore=`${this.error}|${this.uncertain}`;
      if(response.cart) {
        if(this.cart?.signature!==response.cart.signature){this.quote=null;this.quoteRevision++;}
        this.cart=response.cart;
        if (!this.ysReviewCart) { this.uncertain=false;if(this.error==='UPDATE_NOT_CONFIRMED')this.error=''; }
        this.rememberCart();
      }
      const pending=this.pending.get(response.id);
      const uncertainMutation=response.uncertain===true||response.refreshRequired===true||response.retryAllowed===false||['APPLIED_CART_UNREADABLE','UNKNOWN'].includes(response.mutationStatus)||(pending&&['add','update','remove','checkout'].includes(pending.op)&&response.ok===false&&response.error==='INVALID_CART_RESPONSE');
      if(uncertainMutation){this.uncertain=true;this.error='UPDATE_NOT_CONFIRMED';}
      if(response.quote&&pending?.op==='quote'&&pending.quoteRevision===this.quoteRevision)this.quote=response.quote;
      if(pending){clearTimeout(pending.timer);this.pending.delete(response.id);response.ok?pending.resolve(response):pending.reject(Error(typeof response.error==='string'?response.error:response.error?.code||'CART_UNAVAILABLE'));}
      if(pending?.op==='catalog'&&sameCatalogue&&cartSame&&!uncertainMutation&&shownBefore===`${this.error}|${this.uncertain}`){/* nothing new to show */}
      else if(pending?.op==='quote'&&this.context.mode==='cart'&&this.shadowRoot.querySelector('.quote-area'))this.updateQuoteArea();
      else if(pending?.op==='quote'&&this.drawerGoing&&cartSame&&!uncertainMutation&&shownBefore===`${this.error}|${this.uncertain}`){/* drawer checkout: nothing on the page changes */}
      else this.render();
      this.signalReady();
    }
    nativeProductRow(row) {
      row=this.listingRow(row);
      const binding=this.bindings.find(item=>item.wixProductId===row.productId);
      return {id:row.productId,name:row.name,productType:binding?.nativeProductType,collectionIds:binding?.forceNativeCategoryIds?binding.nativeCategoryIds:row.collectionIds?.length?row.collectionIds:binding?.nativeCategoryIds,
        visible:true,stock:{inStock:row.inStock},priceData:{price:row.price,discountedPrice:row.discountedPrice,currency:row.currency},productPageUrl:url(row.productPageUrl),
        description:row.description,additionalInfoSections:row.additionalInfoSections,
        media:{mainMedia:{image:{url:row.mainMedia}}},productOptions:row.requiresOptions||row.directAddAllowed!==true?[{name:'Native options'}]:[]};
    }
    // The Wix minimum includes hidden and sold-out variants. Product pages supply
    // live variants. Other listings may only have a product total, so supplement
    // those from a matching, fresh Wix copy, for display only. Never change the
    // bridge rows, populate the option picker, or send a price with a cart action.
    listingRow(row) {
      if(!row?.requiresOptions||row.visible===false||row.inStock!==true)return row;
      const tree=row.productId==='1ee96867-9969-4bf4-ace5-8807b8b7362d';
      let variants=row.variants,checkMinimum=false;
      if(!Array.isArray(variants)||!variants.length){
        if(this.catalogSnapshotUsable()){
          if(this.listingCopy!==this.catalogSnapshot){
            this.listingIndex=new Map(this.catalogSnapshot.products.map(p=>[p.productId,p]));
            this.listingCopy=this.catalogSnapshot;
          }
          const copy=this.listingIndex.get(row.productId);
          if(copy?.visible===true&&copy.inStock===true&&copy.currency===row.currency){
            variants=copy.variants;
            // The live listing can already exclude hidden options from its base.
            // A differing copy may only confirm that price, never replace it.
            checkMinimum=copy.price!==row.price||(copy.discountedPrice??copy.price)!==(row.discountedPrice??row.price);
          }
        }
        if(!Array.isArray(variants)||!variants.length)return tree||row.posterOptions?{...row,listingPricePending:true}:row;
      }
      const prices=variants.filter(v=>v.visible===true&&v.inStock===true&&(!tree||
        (v.choices?.Frame==='Natural wood'&&v.choices.Size==='30 x 40 cm'&&['Premium Matte','Fine Art'].includes(v.choices.Paper))))
        .map(v=>v.discountedPrice??v.price).filter(n=>Number.isFinite(n)&&n>=0);
      if(checkMinimum)return Math.min(...prices)===(row.discountedPrice??row.price)?row:
        tree||row.posterOptions?{...row,listingPricePending:true}:row;
      if(!prices.length)return {...row,inStock:false};
      const minimum=Math.min(...prices);
      return minimum===(row.discountedPrice??row.price)?row:{...row,discountedPrice:minimum};
    }
    unavailableProduct(id=this.context.productId) {
      if(!this.layer||!this.presentation||!this.bindings||PRODUCT_VIEW_ALIASES[id])return null;
      const native=this.catalogue?.products?.find(row=>row.productId===id),meta=this.presentation.find(item=>item.wixProductId===id&&item.enabled!==false),binding=this.bindings.find(item=>item.wixProductId===id);
      const price=native?.discountedPrice??native?.price;
      if(!native||!meta||!binding||!['physical','digital'].includes(binding.nativeProductType)||native.inStock!==false||native.visible===false||!Number.isFinite(native.price)||native.price<0||!Number.isFinite(price)||price<0||!/^[A-Z]{3}$/.test(native.currency||'')||url(native.productPageUrl)==='#')return null;
      const [product]=this.layer.adaptWixProducts([this.nativeProductRow(native)],[meta]);
      if(!product?.approvedForShop||product.status!=='unavailable'||product.inStock!==false||!Number.isInteger(product.priceCents))return null;
      return {...product,unavailable:true,priceLabel:money(native.currency,price)};
    }
    buildModel() {
      if(!this.layer||!Array.isArray(this.catalogue?.products))return;
      this.shirtPreviewModel=null;
      try{this.bf?.bfFillVariants?.(this.bfConfig,this.catalogue,this.catalogSnapshot);}catch{} // 27 Nov 2026: 1928 poster BF price (black-friday.js)
      try {
        const rows=this.catalogue.products.filter(row=>(row.productId!==CALENDAR_PRODUCT_ID||(row.visible!==false&&(CALENDAR_LISTED||this.context?.productId===CALENDAR_PRODUCT_ID||/dein-berlin-2027-personalised-wall-calendar/.test(location.pathname))))&&(!PRODUCT_VIEW_ALIASES[row.productId]||['framed','canvas'].includes(PRODUCT_VIEW_ALIASES[row.productId].format))&&!this.gift?.isGiftId(row.productId)).map(row=>this.nativeProductRow(row));
        const products=[...this.layer.adaptWixProducts(rows,this.presentation),...this.layer.adaptExternalProducts(this.external)];
        // Match findIndex, including duplicates and products outside presentation.
        const ranks=new Map();
        this.presentation.forEach((item,i)=>{if(!ranks.has(item.id))ranks.set(item.id,i);});
        products.sort((a,b)=>(ranks.get(a.id)??-1)-(ranks.get(b.id)??-1));
        for(const product of products){if(this.isFreeExternal(product))continue;const c=this.campaign,ref=c?.entry(this.campaignConfig,product);if(product.source==='external'&&ref&&c.active(this.campaignConfig,c.systemOf(product))){product.priceCents=c.saleCents(Math.round(ref.price*100));}if(ref&&(product.source==='wix'?this.campaignNativeOn(product.wixProductId):c.active(this.campaignConfig,c.systemOf(product)))){const target=new URL(product.productUrl);target.searchParams.set('utm_source','store');target.searchParams.set('utm_campaign','gift-week-202611');target.searchParams.set('utm_content','store-card-'+product.id);product.productUrl=target.href;}}
        this.model=this.layer.createCatalogModel(products,this.definitions);
        for(const product of this.model.products){const native=this.catalogue.products.find(row=>row.productId===product.wixProductId);product.priceLabel=this.isFreeExternal(product)?(this.campaignGerman()?'Kostenlos':'Free'):money(native?native.currency:product.currency,product.priceCents/100);if(!this.isFreeExternal(product)&&(((product.wixProductId==='8aaf5412-7f21-42c7-acfb-85dd8417d68c'||native?.posterOptions)&&native?.requiresOptions)||product.priceFrom))product.priceLabel='From '+product.priceLabel;}
        if(this.productAlias()){if(!this.model.products.some(p=>p.wixProductId===this.productViewId())||!this.ysEntryAvailable()){this.showConfiguredFailure('CONFIGURATOR_UNAVAILABLE');return;}this.configuredFailure=false;}
        this.model.products.push(...(this.soonProducts?.()||[]));
        this.applyContextCategory();this.render();this.signalReady();this.checkSnapshotPrices();
      }catch(error){
        // Before the store is open, a catalogue answer that cannot be drawn is put aside: the loading box goes on with my own copy and askAgain() asks for a new one.
        if(!this.revealed&&!this.isConfiguredDigitalRoute()&&!this.needsTreeEditor()){this.catalogue=null;this.catalogueSig=null;this.model=null;}
        this.fail(error.message);
      }
    }
    applyContextCategory() {
      if(!this.model||!this.navigation||this.context.mode!=='shop')return;
      const route=this.navigation.resolveStoreRoute({categorySlug:this.context.categorySlug||'all-products',search:location.search});
      this.routeError=!route.ok;
      if(route.ok){this.category=route.category;this.filter=route.filter;}
      this.landing=this.navigation.storeLanding(this.navigation,this.context.categorySlug,location.search);
    }
    storeHref(category='all',filter='all') {return this.navigation.storeHref(category,filter);}
    navigateStore(category,filter,event) {
      if(event.button>0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||this.context.mode!=='shop')return;
      event.preventDefault();
      const target=new URL(location.href);
      target.searchParams.set('tab',category);
      if(filter==='all')target.searchParams.delete('collection');else target.searchParams.set('collection',filter);
      if(target.href!==location.href)history.pushState({...history.state},'',target.href);
      this.applyContextCategory();
      const selected=this.model.getCategoryView(category,filter);
      this.notice=selected?`${selected.title}: ${selected.totalCount} available.`:'All products';
      this.render();
      this.shadowRoot.querySelector(filter==='all'?`[data-category="${category}"]`:`[data-filter="${filter}"]`)?.focus({preventScroll:true});
    }
    isConfiguredDigitalRoute() {
      const path=String(this.context.path||location.pathname||'').split('?')[0].replace(/^\/de(?=\/|$)/,'').replace(/\/$/,'');
      return path==='/product-page/your-berlin-street-in-1928-digital-file'||path===YS1979.digitalPath||!!this.productAlias();
    }
    // Mobile phones can need more than the head guard's 12 s before the bridge answers; the Wix widget then flashed before this store (Yusuf, 17 Nov 2026). While a storefront element is alive on a store route, the guard's timed release is held; the 20 s watchdog and every terminal path still call releaseNative(). Holds are counted per element (Wix mounts a short-lived second element), and when the last one fails or disconnects the original 12 s release time is restored in CSS. No release is ever called from here.
    holdNativeGuard() {
      if(this.guardHeld||!/^(?:\/de)?\/(?:(?:category|product-page)\/|cart-page(?:\/|$))/.test(location.pathname))return;
      this.guardHeld=true;window.__bwShopGuardHolds=(window.__bwShopGuardHolds||0)+1;this.setGuardHold();
    }
    dropNativeGuardHold() {
      if(!this.guardHeld)return;this.guardHeld=false;
      window.__bwShopGuardHolds=Math.max(0,(window.__bwShopGuardHolds||1)-1);
    }
    setGuardHold() {
      const html=document.documentElement,sel=['#TPASection_mvawe10v','#TPASection_mvaweahn','#TPAMultiSection_lywou0i7'].map(id=>'html.bw-shop-guard-hold:not(.bw-shop-native) '+id).join(',');
      let style=document.getElementById('bw-shop-guard-hold');
      if(!style){style=document.createElement('style');style.id='bw-shop-guard-hold';(document.head||document.documentElement).append(style);}
      style.textContent=sel+'{visibility:hidden!important;max-height:0!important;overflow:hidden!important;animation:none!important}';   // 25 Dec 2026: stays when the hold is dropped (before, a 12 s timer opened Wix's page then)
      html.classList.add('bw-shop-guard-hold');
    }
    syncConfiguredGuard() {
      let style=document.getElementById('bw-configured-product-guard');
      if(!style){style=document.createElement('style');style.id='bw-configured-product-guard';style.textContent='html.bw-shop-configured #TPASection_mvaweahn{visibility:hidden!important;max-height:0!important;overflow:hidden!important;animation:none!important}';(document.head||document.documentElement).append(style);}
      document.documentElement.classList.toggle('bw-shop-configured',this.isConfiguredDigitalRoute()||this.needsTreeEditor());
    }
    configuredUnavailableBody() {
      if(this.needsTreeEditor()){
        const de=location.pathname.startsWith('/de/');
        return `<section class="wrap empty configured-unavailable" role="alert">
          <h1>${de?'Die Baumkarte konnte nicht geladen werden.':'The tree map couldn’t load.'}</h1>
          <p>${de?'Lade die Seite erneut, um deinen Baum auszuwählen.':'Reload the page to choose your tree.'}</p>
          <button type="button" class="outline" data-action="reload-configured">${de?'Erneut versuchen':'Try again'}</button>
        </section>`;
      }
      return `<section class="wrap empty configured-unavailable"><h1>Personalisation is temporarily unavailable</h1><p>This file needs the address and map configurator before it can be ordered. Please refresh the page or <a href="https://www.walkofberlin.com/${this.campaignGerman?.()?'de/':''}contact">contact me</a>.</p><button class="outline" data-action="reload-configured">Refresh</button></section>`;}
    renderConfiguredFailure() {
      this.hidden=false;this.revealed=true;this.style.display='block';this.style.minHeight='';
      this.shadowRoot.innerHTML='<style>:host{display:block;background:#fafaf5;color:#123d18;font:16px/1.6 system-ui,sans-serif}.configured-unavailable{max-width:800px;margin:auto;padding:48px 24px}h1{font:600 clamp(28px,5vw,44px)/1.2 Georgia,serif}a{color:inherit}button{min-height:44px;padding:10px 20px;background:#fafaf5;color:#123d18;border:1px solid;border-radius:24px;font:inherit}</style>'+this.configuredUnavailableBody();
      this.watchSize(this.shadowRoot.querySelector('section'));
    }
    showConfiguredFailure(message) {
      if(this.needsTreeEditor()){
        clearTimeout(this.readyRetry);
        clearTimeout(this.loadRetryTimer);
        if(this.treeUI){this.treeUI.destroy();this.treeUI=null;}
      }
      this.configuredFailure=true;this.setAttribute('data-configured-status',message||'CONFIGURATOR_UNAVAILABLE');clearTimeout(this.watchdog);this.syncConfiguredGuard();this.renderConfiguredFailure();
      if(!this.readySent){this.readySent=true;this.dispatchEvent(new CustomEvent('shop-render-ready',{detail:{channel:CHANNEL,configuredUnavailable:true},bubbles:true,composed:true}));}
    }
    // The 1979 sister page (YS1979): its own configurator module, state and API object, picked by the product in the page context. Everything that reads
    // this.ysMod, this.ys or this.ysApi keeps working: on a 1979 product page they are the 1979 versions, everywhere else (1928, cart, shop) the unchanged 1928 ones.
    ysIs1979() {return this.context?.mode==='product'&&(this.context.productId===YS1979.posterId||PRODUCT_VIEW_ALIASES[this.context.productId]?.productId===YS1979.posterId);}
    ysProfiles() {return YSHOUSE.posterId?[YS1979,YSHOUSE]:[YS1979];}
    // The house poster page (YSHOUSE). True only when its switch is on AND the product has a real Wix id; never in the cart or on any other page.
    ysIsHouse() {return YS_HOUSE_SW.on===true&&!!YSHOUSE.posterId&&this.context?.mode==='product'&&(this.context.productId===YSHOUSE.posterId||PRODUCT_VIEW_ALIASES[this.context.productId]?.productId===YSHOUSE.posterId);}
    ysHouseSwitch() {
      if(!YSHOUSE.posterId||!/^(?:\/de)?\/product-page\//.test(location.pathname))return;
      // One read per page load (ysHouseSwAsked holds it), but every copy of the element waits for it: Wix swaps this element once while the page starts (1 Dec 2026 measurement: the
      // swapped-in copy never fetched the house module and drew the generic product box for 1.6 s before the page). Each copy then fetches the module for its own loading box.
      if(!ysHouseSwAsked)ysHouseSwAsked=dataTools.then(({readStoreJson})=>readStoreJson(asset('data/house-cv.json'),{cache:'no-cache'})).then(file=>file?.on===true,()=>false).then(on=>{if(on===true)YS_HOUSE_SW.on=true;return on===true;});
      ysHouseSwAsked.then(on=>{if(on!==true)return;try{if(!this.isConnected)return;if(this.ysIsHouse())this.render();if(this.ysIsHouse()||this.ysEarlyHouse())this.ensureYsHouse(true).then(()=>{if(this.isConnected&&this.ysModHouse)this.render();}).catch(()=>{});}catch(e){}});   // the box path never calls product(), which fetched the module before; a failure here is retried and reported by product()
    }
    ensureYsHouse(early=false) {
      if(this.ysModHouse||!this.ysMod1928||!(this.ysIsHouse()||(early&&this.ysEarlyHouse())))return Promise.resolve();
      if(!this.ysLoadHouse)this.ysLoadHouse=importStoreModule(asset('street-configurator-house.js'),6).then(module=>{this.ysModHouse=module.createYsHouse(this.ysMod1928,YSHOUSE);},error=>{this.ysLoadHouse=null;throw error;});
      // Fetched early for the loading box only (1 Dec 2026, like ensureYs1979): a failure there is not a failure of the page; the context asks again, and fails properly, once Wix has answered.
      return early&&!this.ysIsHouse()?this.ysLoadHouse.catch(()=>{}):this.ysLoadHouse;
    }
    // The house address before Wix has named the page (1 Dec 2026): switch on, box still showing, a house loading picture for this address.
    ysEarlyHouse() {try{const route=this.skeletonRoute();return YS_HOUSE_SW.on===true&&!this.revealed&&!this.hidden&&!!YSHOUSE.posterId&&route.productId===YSHOUSE.posterId&&!!this.ysEarlyKind(route);}catch{return false;}}
    // "From" price of the 1928 poster for the recommendation card on the 1979 page: the cheapest in-stock variant of the live catalogue read, null when it is not there.
    ys1928MinPrice() {
      const row=this.catalogue?.products?.find(p=>p.productId===YS_ID),prices=(row?.variants||[]).filter(v=>v.visible===true&&v.inStock===true&&Number.isFinite(v.price)).map(v=>v.price);
      const best=prices.length?Math.min(...prices):(row?.inStock===true?(row.discountedPrice??row.price):NaN);
      return Number.isFinite(best)&&best>=0?best:null;
    }
    // The spot a visitor brought from the 1979 page (ysSpotLink): put on the 1928 form once, before the configurator draws, checked like the e-mailed preview's spot.
    ysApplySpotLink() {
      const is79=this.ysIs1979?.(),link=is79?ysSpotLink79:ysSpotLink;if(!link||!this.ysMod||this.ys?.lat)return;
      if(is79)ysSpotLink79=null;else ysSpotLink=null;
      const m=this.ysMod,lat=Math.round(link.lat*1e5)/1e5,lon=Math.round(link.lon*1e5)/1e5;
      if(!m.inBerlin(lat,lon))return;
      const title=m.clean(link.title,m.YS_LIMITS.title).toUpperCase(),area=m.clean(link.area,m.YS_LIMITS.area),address=m.clean(link.address,m.YS_LIMITS.address)||m.clean([title,area].filter(Boolean).join(', '),m.YS_LIMITS.address);
      if(!title||!area)return;
      Object.assign(this.ys,{lat,lon,title,area,address,query:title});
      this.ysApi.scrollSheet=Date.now();
      if(typeof window!=='undefined'&&window.__bwYsVia==='share')this.ysApi.track?.('share-open');   // a link made by "Send this to someone who lived here" was opened and its spot is on the form
    }
    get ysMod() {if(this.ysIsHouse?.())return this.ysModHouse||null;return this.ysIs1979()?this.ysMod1979||null:this.ysMod1928;}
    set ysMod(value) {this.ysMod1928=value;}
    get ys() {if(this.ysIsHouse?.())return this.ysHouseState;return this.ysIs1979()?this.ys1979State:this.ys1928State;}
    set ys(value) {if(this.ysIsHouse?.())this.ysHouseState=value;else if(this.ysIs1979())this.ys1979State=value;else this.ys1928State=value;}
    get ysApi() {
      if (this.ysIsHouse?.()) return this.ysApiHouse;
      if (this.ysIs1979()) return this.ysApi1979;
      return this.ysApi1928;
    }
    set ysApi(value) {if(this.ysIsHouse?.())this.ysApiHouse=value;else if(this.ysIs1979())this.ysApi1979=value;else this.ysApi1928=value;}
    isYs1979Line(line) {return [YS1979.posterId,YS1979.digitalId,YS1979.framedId,YS1979.canvasId].includes(line.productId);}
    ensureYs1979(early=false, forCart=false) {
      if(this.ysMod1979||!this.ysMod1928||!(forCart||this.ysIs1979()||(early&&this.ysEarly1979())))return Promise.resolve();
      if(!this.ysLoad1979)this.ysLoad1979=importStoreModule(asset('street-configurator-1979.js')+'&rev=ys-design-choice-20261207',6).then(module=>{this.ysMod1979=module.createYs1979(this.ysMod1928,YS1979);},error=>{this.ysLoad1979=null;throw error;});
      // Fetched early for the loading view only: a failure there is not a failure of the page (the context asks again, and fails properly, once Wix has answered).
      return early&&!this.ysIs1979()?this.ysLoad1979.catch(()=>{}):this.ysLoad1979;
    }
    productAlias() {if(this.context.mode!=='product')return null;if(PRODUCT_VIEW_ALIASES[this.context.productId])return PRODUCT_VIEW_ALIASES[this.context.productId];if(YS_WALL_SW.enabled===true){for(const fmt of ['aluminium','acrylic']){const id=YS_WALL_SW.cfg?.[fmt]?.wixProductId;if(id&&id===this.context.productId)return {productId:'8aaf5412-7f21-42c7-acfb-85dd8417d68c',format:fmt};}}return null;}
    productViewId() {return this.productAlias()?.productId||this.context.productId;}
    ysWallBoardId(format) {return YS_WALL_SW.enabled===true?(YS_WALL_SW.cfg?.[format]?.wixProductId||null):null;}
    ysWallIds() {return YS_WALL_SW.enabled===true?{aluminium:YS_WALL_SW.cfg?.aluminium?.wixProductId||null,acrylic:YS_WALL_SW.cfg?.acrylic?.wixProductId||null}:null;}
    ysEntryAvailable() {const f=this.productAlias()?.format;return f==='digital'?!!this.ysDigitalNative():['framed','canvas','aluminium','acrylic'].includes(f)?!!this.ysMountedNative(f):true;}
    ysMountedNative(format) {
      const id=format==='framed'?this.ysMod?.YS_FRAMED_ID:format==='canvas'?this.ysMod?.YS_CANVAS_ID:(format==='aluminium'||format==='acrylic')?this.ysWallBoardId(format):null;
      if(!id)return null;
      const native=this.catalogue?.products?.find(row=>row.productId===id),price=native?.discountedPrice??native?.price;
      return native&&native.inStock===true&&Number.isFinite(price)&&price>=0?native:null;
    }
    ysVariant(state) {
      const id=this.ysMod.ysProductId(state,this.ysWallIds()),native=this.catalogue?.products?.find(row=>row.productId===id),choices=this.ysMod.ysChoices(state);
      return (native?.variants||[]).find(row=>row.visible===true&&row.inStock===true&&Number.isFinite(row.price)&&Object.keys(row.choices||{}).length===Object.keys(choices).length&&Object.keys(choices).every(key=>row.choices[key]===choices[key]));
    }
    // 27 Nov 2026: the Homes file price came from a fixed 24.9; it follows Wix now (Black Friday half price), 24.9 only as fallback.
    ysHomesDigitalPrice() {const id=this.ysMod?.HOMES_CONFIG?.products?.digital,n=this.catalogue?.products?.find(r=>r.productId===id),p=n?.discountedPrice??n?.price;return n&&n.inStock!==false&&Number.isFinite(p)&&p>0?p:24.9;}
    ysDigitalNative() {
      const native=this.catalogue?.products?.find(row=>row.productId===(this.ysIsHouse?.()?YSHOUSE.digitalId:this.ysMod?.YS_DIGITAL_ID));   // 30 Nov 2026: the house file page can check the catalogue before its module has loaded
      const price=native?.discountedPrice??native?.price;
      return native&&native.inStock===true&&Number.isFinite(price)&&price>=0?{native,price}:null;
    }
    // ---- Gift vouchers for the 1928 print (gift.js; 27 Oct 2026). Two ordinary Wix digital products, added through the same bridge "add" as any product. ----
    // Offers = the gifts the catalogue read really carries (a hidden or sold-out product is absent, so no entry and no button). The cart always uses them, the entry also needs the URL gate.
    giftOffersAll() {return this.gift&&this.presentation&&this.catalogue?this.gift.giftOffers(this.catalogue,this.presentation,money).map(o=>({...o,campaignHtml:this.campaignPrice({source:'wix',wixProductId:o.id,currency:o.row.currency,priceCents:Math.round(o.price*100)},o.price)})):[];}
    // The gift voucher card of the recommendation rows while only the hourly copy is here (the loading picture of the street pages, 30 Nov 2026).
    earlyGiftOffers() {return this.gift&&this.presentation&&this.earlyRecRows?this.gift.giftOffers({products:this.earlyRecRows},this.presentation,money).map(o=>({...o,campaignHtml:''})):[];}
    giftEntry() {
      if(!this.gift||this.context.mode!=='product'||!this.gift.giftGateOpen())return '';
      return this.gift.giftHtml(this.giftOffersAll(),{open:this.giftOpen,kind:this.giftKind,redirecting:this.cartRedirect==='gift'});
    }
    // Toggle and choice only touch the DOM (and remember the state for the next render), so focus and scroll stay where they are.
    giftClick(action,button) {
      const root=this.shadowRoot.querySelector('[data-ys-gift]');if(!root)return;
      if(action==='gift-toggle'){
        this.giftOpen=!this.giftOpen;
        root.querySelector('[data-action="gift-toggle"]').setAttribute('aria-expanded',String(!!this.giftOpen));
        const panel=root.querySelector('[data-ys-gift-panel]');panel.hidden=!this.giftOpen;
        if(this.giftOpen)try{panel.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}catch{}
        return;
      }
      this.giftKind=button.dataset.giftKind;
      root.querySelectorAll('[role="radio"][data-gift-kind]').forEach(radio=>radio.setAttribute('aria-checked',String(radio.dataset.giftKind===this.giftKind)));
      const add=root.querySelector('[data-action="gift-add"]');if(add)add.dataset.giftKind=this.giftKind;
    }
    sendRenderReady() {
      if(!this.isConnected || this.hidden || this.revealed || this.readySent)return;
      this.readySent=true;
      const path=this.context.path;
      const since=Date.now();
      const send=()=>{
        if(!this.isConnected || this.hidden || this.revealed || this.context.path!==path)return;
        clearTimeout(this.readyRetry);
        // 25 Dec 2026: the answer only says that Wix's own block is folded, and the page hides that block anyway. After ACK_LIMIT_MS without it the store opens by itself (counted like noteLostAnswer).
        if(Date.now()-since>=ACK_LIMIT_MS){this.countStep?.('bridge-ack-recovered');this.receive({channel:CHANNEL,event:'render-state',ok:true,nativeCollapsed:true});return;}
        this.readyRetry=setTimeout(send,1200);
        this.dispatchEvent(new CustomEvent('shop-render-ready',{detail:{channel:CHANNEL},bubbles:true,composed:true}));
      };
      send();
    }
    signalReady() {
      if(this.readySent||!this.model||!['shop','product','cart'].includes(this.context.mode))return;
      const stylesheet=this.shadowRoot.querySelector('link[rel=stylesheet]');if(stylesheet&&!stylesheet.sheet){stylesheet.addEventListener('load',()=>this.signalReady(),{once:true});return;}
      if(this.context.mode==='cart'&&!this.cart)return;
      if(this.waitingFor3d?.()||this.productMissing())return;
      this.sendRenderReady();this.soonOpen?.();
    }
    // The page of Your Street in 3D (SOON) needs nothing from Wix, so it opens as soon as it is drawn. Wix is still asked to fold its own (empty) block until it answers.
    soonOpen() {
      if(!soonPage()||this.revealed||!this.readySent||!giftActive.has(SOON.id))return;
      this.receive({channel:CHANNEL,event:'render-state',ok:true,nativeCollapsed:true});
      const path=this.context.path;let left=15;
      const ask=()=>{if(!left--||!this.isConnected||this.context.path!==path||/"render-state"/.test(this.getAttribute('shop-cart-response')||''))return;this.dispatchEvent(new CustomEvent('shop-render-ready',{detail:{channel:CHANNEL},bubbles:true,composed:true}));setTimeout(ask,1200);};
      setTimeout(ask,1200);
    }
    // No product id at all (an old or mistyped address) must not match a card that has no Wix product yet.
    // Wix's one product read was lost: it names no product and refuses to add one until the page is loaded again. The box may show the product, but not sell it.
    idLost() {return this.context?.mode==='product'&&!this.productViewId();}
    productMissing() {const id=this.productViewId();return this.context.mode==='product'&&!!this.model&&!treePath.test(location.pathname)&&(!id||!this.model.products.some(p=>p.wixProductId===id))&&!this.productAlias()&&!this.unavailableProduct()&&!this.giftFor?.(this.productViewId());}
    // 1 Dec 2026 (bridge timeout fix, second half): the page code answers shop-render-ready only ONCE (its later copies are ignored once Wix's own product block is
    // collapsed), and Wix can drop that single answer when another answer lands in the same batch (above). Every answer carries a delivery number that grows by one,
    // so a gap in the numbers proves that an answer was lost. If a gap shows up while this element waits for render-state and render-state does not come within
    // ACK_RESCUE_MS, the lost answer is taken as the render-state and the store is shown: this element's guard hold keeps Wix's own page hidden (no height) for as
    // long as the element lives, so nothing shows twice; a late real answer changes nothing, a late failure answer still falls back. Counted once per page load as
    // step-bridge-ack-recovered-<lang> under the page's own path (funnel.js count; not a step-fallback* row). Before this, such a load waited 20 s for the watchdog and then showed Wix's own product page.
    noteLostAnswer() {
      if(!this.readySent||this.revealed||this.hidden)return;
      const path=this.context.path;clearTimeout(this.ackRescueTimer);
      this.ackRescueTimer=setTimeout(()=>{if(!this.isConnected||!this.readySent||this.revealed||this.hidden||this.context.path!==path)return;const page=String(location.pathname||'').replace(/^\/de(?=\/|$)/,'').replace(/\/+$/,'').toLowerCase()||'/';import(asset('funnel.js')).then(m=>m.count?.('bridge-ack-recovered-'+(/^\/de(?:\/|$)/.test(location.pathname)?'de':'en'),page)).catch(()=>{});this.receive({channel:CHANNEL,event:'render-state',ok:true,nativeCollapsed:true});},ACK_RESCUE_MS);
    }
    releaseHomePaint(){
      if(!this.ysPaintPending||this.ysPaintWait)return;this.ysPaintWait=true;
      const fonts=Promise.race([Promise.all([document.fonts.load("600 24px 'Fraunces'"),document.fonts.load("400 16px 'Space Grotesk'"),document.fonts.load("400 40px 'Wobby'")]),new Promise(resolve=>setTimeout(resolve,2500))]);
      // Second pass (30 Nov 2026): the wait covers what the box shows (the headline font Wobby, Fraunces, Space Grotesk, all preloaded) and no longer the DM Serif face, which no part of the box uses (it is the title on the example print of the finished page, and was downloaded on demand here: 140 ms on a desktop, 400 to 600 ms on a 4 Mbit/s phone of blank). It is still started now, so it is ready when the finished page replaces the box.
      document.fonts.load("400 40px 'DM Serif Display'").catch(()=>{});
      const show=()=>{if(this.isConnected&&this.ysPaintPending){this.style.visibility='';this.ysPaintPending=false;ysPaintedPath=location.pathname;}};
      fonts.catch(()=>{}).then(()=>{requestAnimationFrame(()=>requestAnimationFrame(show));setTimeout(show,400);});
    }
    // Every fall back to Wix's own shop is counted (14 Nov 2026): lane 1 path count + consented GA4 event, once per page load.
    reportFallback(reason,waiting) {if(this.fallbackReported||!this.isConnected||reason==='BRIDGE_DISCONNECTED')return;/* 19 Nov 2026: Wix swaps this element once while the page starts; the removed copy's pending reads end as BRIDGE_DISCONNECTED and were counted as step-fallback-error on almost every page load although the storefront was shown. A copy that is no longer in the page shows nothing, so it reports nothing. */this.fallbackReported=true;import(asset('funnel.js')).then(m=>m.fallback?.(reason,waiting)).catch(()=>{});}   // waiting: data-storefront-waiting at that moment (set by armWatchdog just before a timeout), for the detail count of funnel.js
    // Pages with their own failure screen show it. Everywhere else nothing is taken away from the visitor (25 Dec 2026; before, this hid the store and opened Wix's page): an open store stays open, a loading one keeps its box (stall).
    fail(message) {
      if(!this.isConnected)return;
      const reason=message||'SHOP_UNAVAILABLE',waiting=this.getAttribute('data-storefront-waiting')||'';
      if(this.isConfiguredDigitalRoute()||this.needsTreeEditor()){ysKeep.stop();clearTimeout(this.readyRetry);this.reportFallback(reason,waiting);this.dropNativeGuardHold();this.showConfiguredFailure(message);return;}
      this.stall(reason,waiting);
    }
    // Match the exact responsive variant. Removing a size suffix can point at a different artwork.
    zoomOriginal(source) {
      const prefix=new URL('assets/',base).href;
      if(!source?.startsWith(prefix))return '';
      const file=source.slice(prefix.length).split('?')[0];
      if(!file.startsWith('lcp-'))return '';
      const original=Object.keys(LCP_MEDIA).find(key=>LCP_MEDIA[key].versions.some(([,path])=>path===file));
      return original?asset('assets/'+original):'';
    }
    productMedia(value) {if(/^ys-zuhause-[a-z0-9-]+-en\.jpg$/.test(value||'')&&this.campaignGerman?.())value=value.replace(/-en\.jpg$/,'-de.jpg');const source=/^https:\/\//.test(value||'')?url(value):asset('assets/'+value),info=legacyGiftPresentation()?null:mediaInfo(source);return info?asset('assets/'+(info.versions.find(r=>r[0]>=750)||info.versions.at(-1))[1]):source;}
    thumbnailMedia(value) {if(legacyGiftPresentation())return this.productMedia(value);return THUMB_MEDIA[value]?asset('assets/'+THUMB_MEDIA[value]):this.productMedia(value);}
    cardSrcset(source) {const info=mediaInfo(source)||cardMediaInfo(source);return info?` srcset="${info.versions.map(([w,f])=>esc(asset('assets/'+f))+' '+w+'w').join(', ')}" sizes="(max-width:740px) calc(40vw - 20px), (max-width:1100px) 28vw, 320px"`:'';}   // srcset for card pictures that design2 draws itself (Explore pictures, file cards)
    productDisplayName(product,name=product?.name||'') {
      if(product?.group!=='apparel'||product.apparelKind==='baby-tee'||/\bunisex\b/i.test(name))return name;
      return name.replace(/\b(?:Hoodie|T[-‑][Ss]hirt)\b/i, garment=>`Unisex${this.campaignGerman()?'-':' '}${garment}`);
    }
    image(product) {if(product.apparelKind==='baby-tee'&&product.image)return this.productMedia(product.image);const media=this.layer?.apparelMedia(product);if(media)return media.lead?this.productMedia((media.printDetail||media.lead).image):'';if(product.image)return this.productMedia(product.image);const native=product.source==='external'?'#':nativeImage(product.nativeImageUrl);return native&&native!=='#'?native:'';}
    tile(product) {
      if(this.layer?.apparelMedia(product)?.unavailable)return `<a class="tile" href="${esc(editionHref(product.productUrl))}" aria-label="${esc(product.name)}"></a>`;
      const alt = product.cardPhoto?.alt || this.layer?.apparelMedia(product)?.printDetail?.alt || product.alt || product.name;
      const preview=product.group==='apparel'&&!legacyGiftPresentation()?product.apparelMedia?.colors?.[product.apparelMedia.defaultColor]?.cardPreview:null;   // 30 Nov 2026 (round 2): a T-shirt colour may carry a 3:4 card picture (presentation.json cardPreview); only card tiles read it, product pages and the cart never do
      const source=product.cardPhoto ? this.productMedia(product.cardPhoto.image) : preview?.image?this.productMedia(preview.image):this.image(product);
      if(legacyGiftPresentation()){
      return `<a class="tile ${product.cardPhoto?'d2-picture d2-portrait':''} ${product.imageFit==='cover'?'cover':''} ${product.visualOverlay?'audio-device-card':''}" href="${esc(editionHref(product.productUrl))}"><img class="tile-photo" src="${esc(source)}"${this.cardSrcset(source)} alt="${esc(alt)}" decoding="async" loading="lazy">${product.visualOverlay?`<img class="audio-device-overlay" src="${esc(asset('assets/'+product.visualOverlay))}" alt="Illustrative phone and headphones" loading="lazy">`:''}</a>`;
    
      }
      return `<a class="tile ${product.cardPhoto?'d2-picture d2-portrait':product.group==='apparel'?'d2-flat'+(product.apparelKind==='baby-tee'?' d2-photo':''):''} ${product.imageFit==='cover'?'cover':''} ${product.visualOverlay?'audio-device-card':''}" href="${esc(editionHref(product.productUrl))}"><img class="tile-photo" src="${esc(source)}" alt="${esc(alt)}"${imageAttrs(source,'card',['np-birthday','np-big-day'].includes(product.id))}>${product.visualOverlay?`<img class="audio-device-overlay" src="${esc(this.thumbnailMedia(product.visualOverlay))}" alt="Illustrative phone and headphones" loading="lazy">`:''}</a>`;
    }
    action(product) {return product.action==='add'?`<button class="outline" data-action="add" data-product="${product.wixProductId}" ${this.busy||this.uncertain?'disabled':''}>${this.campaignGerman()?'In den Warenkorb':'Add to cart'}</button>`:`<a class="outline" href="${esc(editionHref(product.productUrl))}">${esc(product.actionLabel)}</a>`;}
    cardType(product,model) {if(product.doublePrint)return this.campaignGerman()?'Front- und Rückendruck':'Front and back print';if(product.backPrint)return this.campaignGerman()?'Rückendruck':'Back print';if(product.apparelKind==='hoodie')return this.campaignGerman()?'Frontdruck':'Front print';return model.getTwin(product)?this.campaignGerman()?`${/calendar/i.test(product.name)?'KALENDER':'POSTER'} · GEDRUCKT ODER ALS DATEI`:`${/calendar/i.test(product.name)?'CALENDAR':'POSTER'} · PRINTED OR AS A FILE`:product.typeLine;}
    cartGerman() {return this.campaignGerman()||(this.context?.mode==='cart'&&ysGermanTab());}
    campaignGerman() {return this.landing?.lang==='de'||this.navigation?.STORE_LANDINGS?.[this.skeletonRoute().categorySlug]?.lang==='de'||new URLSearchParams(location.search).get('lang')==='de';}
    bfActive() {return this.bf?.bfActive(this.bfConfig)||false;}
    // The gift-week file can only switch a running campaign off; one day after its end nothing reads it any more (it was fetched with no-store every 15 s for as long as a page stayed open).
    giftRefreshClosed() {if(Date.now()>=Date.parse('2026-12-02T00:00:00+01:00'))return true;const end=Date.parse(this.campaignConfig?.end);return Number.isFinite(end)&&Date.now()>=end+86400000;}
    campaignNativeOn(id) {const row=(this.catalogue?.products||(!this.catalogue?this.snapshotRows()||[]:[]))?.find(p=>p.productId===id),c=this.campaignConfig;return !!(c?.products?.[id]&&Date.now()>=Date.parse(c.start)&&Date.now()<Date.parse(c.end)&&row&&Math.round(row.discountedPrice*100)===Math.round(c.products[id].sale*100)&&Math.round(row.price*100)===Math.round(c.products[id].sale*100));}
    isFreeExternal(product) {return product.source==='external'&&product.approvedForShop===true&&product.priceCents===0;}
    campaignPrice(product,amount,choices) {
      if(product.soon)return this.campaignGerman()?'Preis folgt':'Price to follow';
      if(this.isFreeExternal(product))return esc(this.d2text?.('Free')||(this.campaignGerman()?'Kostenlos':'Free'));
      if(this.saleListing&&!this.catalogue&&this.saleListed(product.wixProductId))return '<span class="sk-block sk-price"></span>';
      if(this.bf?.BF_PRODUCT_IDS.includes(product.wixProductId)&&!this.campaign?.active(this.campaignConfig,'wix')){
        const native=this.catalogue?.products?.find(p=>p.productId===product.wixProductId);
        return this.bf.bfPriceHtml({config:this.bfConfig,id:product.wixProductId,native,amount:amount??product.priceCents/100,choices,de:this.campaignGerman(),from:!choices&&!!product.requiresOptions});
      }
      // 27 Nov 2026: digital files at half price during Black Friday (data/black-friday-202611.json > digital). Shown as a sale only
      // while Wix holds exactly that sale price; the strikethrough is the lowest price of the last 30 days (Gift Week included).
      const bfDigital=this.bfConfig?.digital?.products?.[product.wixProductId];
      if(bfDigital&&this.bf&&!this.campaign?.active(this.campaignConfig,'wix')){
        const native=this.catalogue?.products?.find(p=>p.productId===product.wixProductId);
        return this.bf.bfPriceHtml({config:{...this.bfConfig,products:{[product.wixProductId]:bfDigital}},id:product.wixProductId,native,amount:amount??product.priceCents/100,choices:null,de:this.campaignGerman(),from:false});
      }
      const c=this.campaign,ref=c?.entry(this.campaignConfig,product),enabled=!!(ref&&(product.source==='wix'?this.campaignNativeOn(product.wixProductId):c.active(this.campaignConfig,c.systemOf(product))));
      const regular=choices?c?.reference(this.campaignConfig,product.wixProductId,choices):ref?.price;
      if(ref&&Date.now()>=Date.parse(this.campaignConfig.end)&&Date.now()<Date.parse(this.campaignConfig.end)+7200000){/* only while Wix may still hold the sale price after the end (12 Nov 2026: unlimited, it kept showing 34,90 after the 1928 price fell to 29,90) */const original=choices?ref.variants?.find(v=>Object.keys(v.choices).every(k=>v.choices[k]===choices[k]))?.price:ref.originalPrice??ref.price;if(Number.isFinite(original))amount=original;}
      if(amount===undefined&&!choices&&product.categoryIds?.includes('print')&&this.d2cardNative?.(product)?.listingPricePending)
        return this.campaignGerman()?'Optionen ansehen':'View options';
      if(amount===undefined)amount=product.priceCents/100;
      return c?c.priceHtml({amount,regular,lowest30:choices?regular:ref?.lowest30,currency:product.currency,de:this.campaignGerman(),enabled,from:!choices&&((product.requiresOptions&&product.source==='wix')||product.priceFrom)}):esc(product.priceLabel);
    }
    campaignBanner() {const c=this.campaignConfig;if(!c)return '';const effective={...c,systems:{...c.systems,wix:this.catalogue?this.catalogue.products?.some(p=>this.campaignNativeOn(p.productId))||false:c.systems.wix}};return this.campaign?.countdownHtml(effective,this.campaignGerman())||'';}
    card(product,feature=false) {return `<article class="${feature?'feature':'card'}" data-product="${product.id}">${this.tile(product)}<div class="${feature?'feature-copy':'card-copy'}"><span class="type">${esc(this.cardType(product,this.model))}</span><a class="product-name" href="${esc(editionHref(product.productUrl))}">${esc(this.productDisplayName(product))}</a>${feature?`<p>${esc(this.layer.cardSummary(product.cardSummary||product.description))}</p>`:''}<span class="place">${esc(product.place)}</span><div class="card-bottom"><span class="price">${this.campaignPrice(product)}</span>${this.action(product)}</div></div></article>`;}
    // Desktop dropdown under a store tab: its collections (Yusuf, 29 Oct 2026). Phones keep the chips on the category page.
    tabMenu(categoryId) {
      if(categoryId==='all')return '';
      const view=this.model.getCategoryView(categoryId),filters=(view?.filters||[]).filter(item=>item.count>0);
      if(!filters.length)return '';
      return `<div class="tab-menu">${[{id:'all',label:view.allFilterLabel},...filters].map(item=>`<a href="${esc(this.storeHref(categoryId,item.id))}" data-menu-category="${categoryId}" data-menu-filter="${item.id}">${esc(item.label)}</a>`).join('')}</div>`;
    }
    // EN / DE switch in the shop bar (11 Nov 2026): the same page in the other language. German is Wix's /de/ copy of the page.
    langSwitch() {let path='/',query='';try{path=location.pathname.replace(/^\/de(?=\/|$)/,'')||'/';const q=new URLSearchParams(location.search);q.delete('lang');const t=q.toString();query=t?'?'+t:'';}catch(e){}const de=this.campaignGerman()||dePath();return `<nav class="lang-switch bw-raw" aria-label="Language / Sprache"><a href="${esc(path+query)}" hreflang="en" lang="en" ${de?'':'aria-current="true"'} aria-label="EN, English">EN</a><a href="${esc('/de'+(path==='/'?'':path)+query)}" hreflang="de" lang="de" ${de?'aria-current="true"':''} aria-label="DE, Deutsch">DE</a></nav>`;}
    shopbar() {return `<aside class="shopbar"><div class="wrap shopbar-inner"><a class="shopbar-home" href="${esc(this.storeHref())}">${STORE_LOGO}</a><nav class="tabs" aria-label="Store categories">${this.model.tabs.map(tab=>{const link=`<a href="${esc(this.storeHref(tab.id))}" data-category="${tab.id}" ${this.context.mode==='shop'&&this.category===tab.id?'aria-current="page"':''}>${esc(tab.label)}</a>`,menu=this.tabMenu(tab.id);return menu?`<div class="tab-item">${link}${menu}</div>`:link;}).join('')}</nav>${this.langSwitch()}<a class="cart-link" href="${deCart(this.cartGerman())?cartPageUrl(true):'https://www.walkofberlin.com/cart-page'}">Cart (${this.cart?this.cart.count:'…'})</a></div></aside>`;}
    creditText() {const by='<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>';return `<p>Audio Trio card: photograph of Anhalter Bahnhof by Carlos Delgado / Wikimedia Commons, ${by}, cropped and resized (<a href="https://commons.wikimedia.org/wiki/File:Berlin_Anhalter_Bahnhof_-_01.jpg" target="_blank" rel="noopener noreferrer">original</a>). The phone and headphones are an illustration layered over it, not a screenshot of the audio player.</p><p>Berlin Wall audio walk card: promotional composite based on the Bernauer Straße memorial photograph by Pedelecs by Wikivoyage and Wikipedia / Wikimedia Commons (<a href="https://commons.wikimedia.org/wiki/File:Berlin_Bernauer_Stra%C3%9Fe_Mauerstreifen.jpg" target="_blank" rel="noopener noreferrer">original</a>), <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>. Cropped and colour-treated, with typography and AI-generated phone, headphones and graphic elements created using ChatGPT ImageGen. The adapted cover is available under CC BY-SA 3.0. The device is illustrative, not a screenshot of the audio player; phone and headphones are not included. Medieval Berlin audio walk card: Marienkirche by Dosseman / Wikimedia Commons, ${by}, cropped (<a href="https://commons.wikimedia.org/wiki/File:Berlin_Marienkirche_Exterior_0326_02.jpg" target="_blank" rel="noopener noreferrer">original</a>). Third Reich audio walk card: Topography of Terror by Arild Vågen / Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a>, cropped (<a href="https://commons.wikimedia.org/wiki/File:Topographie_des_Terrors_November_2013.jpg" target="_blank" rel="noopener noreferrer">original</a>). Hidden Berlin audio walk card: digitally created illustration.</p>`;}
    // shop pages: a quiet footnote under the grid; product pages: a disclosure next to Delivery & returns
    credits() {
      const all=this.category==='all';
      const illustrated=all||['print','calendar'].includes(this.category);
      const aerial=all||this.category==='personalised';
      const audio=all||this.category==='audio';
      const newspapers=all||['newspapers','personalised'].includes(this.category);
      const de=this.campaignGerman?.();
      // Store isolation (Yusuf, 29 Oct 2026): the credits leave the page for a small "Image credits" item in the store footer, which the
      // site header's store mode draws from this global.
      window.__bwStoreCreditsHtml=`${newspapers?(de?'<p>Zeitungsbeispiele: Die Personen sind erfunden, die Nachrichten, das Wetter und die Karten sind echt.</p>':'<p>Newspaper samples: the people are invented, the news, weather and maps are real.</p>'):''}${illustrated?(de?'<p>Posterillustrationen für Walk of Berlin erstellt. Abgebildete Rahmen sind nicht enthalten. Das Gutscheinbild auf den Geschenkseiten ist eine Visualisierung mit einem echten Luftbild von 1928.</p>':'<p>Poster illustrations created for Walk of Berlin. Frames shown in mockups are not included. The voucher picture on the gift pages is a visualisation with a real 1928 aerial photograph placed on the card.</p>'):''}${aerial?(de?'<p>Luftbilder von 1928: Geoportal Berlin, <a href="https://www.govdata.de/dl-de/zero-2-0" target="_blank" rel="noopener">Datenlizenz Deutschland Zero 2.0</a>. Der Musterdruck zeigt Archiv- und heutige Luftaufnahmen desselben Berliner Ortes.</p>':'<p>1928 aerial photographs: Geoportal Berlin, <a href="https://www.govdata.de/dl-de/zero-2-0" target="_blank" rel="noopener">Datenlizenz Deutschland Zero 2.0</a>. Sample print pairs archive and present-day aerial views of the same Berlin location.</p>'):''}${audio?this.creditText():''}`;
      return '';
    }
    lead() {return 'Berlin posters, personalised prints, personal newspapers, audio walks and guides.';}
    shopTitle(selected,filter) {return filter?(filter.id==='sets'?filter.label:`${filter.label} posters`):selected?.title||this.lead();}
    introHtml(text,lang,more=[]) {   // 28 Nov 2026: first paragraph visible, the rest under Read more / Mehr lesen (a <details> keeps every word in the DOM). One function for the loading box and the finished page.
      const parts=[...String(text||'').split(/\n\s*\n/),...more].map(part=>String(part).trim()).filter(Boolean);if(!parts.length)return '';
      return `<p>${esc(parts[0])}</p>${parts.length>1?`<details class="intro-more"><summary>${lang==='en'?'Read more':'Mehr lesen'}</summary>${parts.slice(1).map(part=>`<p>${esc(part)}</p>`).join('')}</details>`:''}`;
    }
    landingView() {
      if(this.landing.shop&&!this.landing.productIds){this.landing=null;return this.shop();}   // a category shop is drawn by design2.js only: without that file its address shows the plain list, as before
      const page=this.landing,view=page.category?this.model.getCategoryView(page.category,'all'):null;
      const products=(page.productIds?page.productIds.map(id=>this.model.products.find(product=>product.wixProductId===id||product.id===id)).filter(Boolean):view?.products||[]).map(product=>{const item={...product,...page.cards?.[product.id]};if(page.utm!==false){const target=new URL(item.productUrl);target.searchParams.set('utm_source','store');target.searchParams.set('utm_campaign','gift-week-202611');target.searchParams.set('utm_content','store-gifts-'+(page.lang||'de'));item.productUrl=target.href;}return item;});
      const cards=products.map(product=>this.card({...product,cardSummary:this.layer.cardSummary(product.cardSummary||product.description),imageFit:product.imageFit||view?.imageFit||'contain'}));
      if(page.voucher)cards.splice(page.voucher.after,0,this.giftTaxed(this.gift?.giftCardHtml?.(this.giftOffersAll(),page.voucher,{assetUrl:asset,printUrl:url(this.navigation.STORE_PERSONALISED_PRODUCT),redirecting:this.cartRedirect==='gift'})||''));
      return `<section class="wrap intro" lang="${esc(page.lang||'de')}"><h1 class="lead">${esc(page.title)}</h1>${this.introHtml(page.text,page.lang||'de')}</section><section class="wrap shelf"><div class="grid category-grid">${cards.join('')}</div></section>`;
    }
    shop() {
      if(this.routeError)return `<section class="wrap intro"><h1 class="lead">This collection is not available.</h1><p><a href="${esc(this.storeHref())}">Browse all products</a></p></section>`;
      if(this.landing)return this.landingView();
      const selected=this.category==='all'?null:this.model.getCategoryView(this.category,this.filter);
      const filter=selected?.filters.find(item=>item.id===this.filter);
      const title=this.shopTitle(selected,filter);
      return `<section class="wrap intro"><h1 class="lead">${esc(title)}</h1>${!selected?`<p class="gift-entry"><a href="https://www.walkofberlin.com/category/berlin-gifts">Looking for a gift? Start here.</a></p>`:''}${selected?.filters.length?`<nav class="chips" aria-label="Collections"><a href="${esc(this.storeHref(this.category))}" data-filter="all" ${this.filter==='all'?'aria-current="page"':''}>${esc(selected.allFilterLabel)}</a>${selected.filters.map(item=>`<a href="${esc(this.storeHref(this.category,item.id))}" data-filter="${item.id}" ${item.id===this.filter?'aria-current="page"':''}>${esc(item.label)} <span class="collection-count">(${item.count})</span></a>`).join('')}</nav>`:''}</section>${(selected?[selected]:this.model.sections).map(section=>`<section class="wrap shelf"><div class="section-head"><div class="section-title"><h2>${esc(selected?`${section.totalCount} available`:section.title)}</h2><span class="meta">${esc(section.description)}</span></div>${section.browseHref?`<a href="${esc(section.browseHref)}">${esc(section.browseLabel)} →</a>`:section.moreCategoryId?`<a href="${esc(this.storeHref(section.moreCategoryId))}" data-category="${section.moreCategoryId}">${esc(section.moreLabel)} →</a>`:''}</div>${section.products.length?`<div class="${section.layout==='feature'?'feature-grid':'grid'}${selected?' category-grid':''}">${section.products.map(product=>this.card({...product,cardSummary:this.layer.cardSummary(section.featureDescription||product.cardSummary||product.description),imageFit:product.imageFit||section.imageFit},section.layout==='feature')).join('')}</div>`:'<p>No items are available in this collection right now.</p>'}</section>`).join('')}${this.credits()}`;
    }
    quantityControl(value,id='',product=false) {return `<div class="qty"><button data-action="${product?'product-minus':'minus'}" data-line="${esc(id)}" aria-label="Decrease quantity" ${value<=1||this.busy||this.uncertain?'disabled':''}>−</button><output>${value}</output><button data-action="${product?'product-plus':'plus'}" data-line="${esc(id)}" aria-label="Increase quantity" ${value>=99||this.busy||this.uncertain?'disabled':''}>+</button></div>`;}
    rememberCart() {
      try{const cart=this.cart;if(!cart||!Array.isArray(cart.lines)||!Number.isInteger(cart.count))return;
        const isGift=line=>!!this.gift?.isGiftId(line.productId),rest=cart.lines.filter(line=>!isGift(line));
        const kinds=[rest.filter(line=>line.shippable===true).length,rest.filter(line=>line.shippable===false).length,cart.lines.filter(isGift).length,rest.filter(line=>line.shippable===null).length];
        cartMemoryWrite({count:cart.count,groups:cart.count>0?kinds.map((lines,kind)=>[kind,Math.min(6,lines)]).filter(([,lines])=>lines>0):[]});
      }catch{}
    }
    // Cart footer (30 Nov 2026, round 3): the footer's "Image credits" item makes its bottom row wrap (DE desktop +25 px, 768 px +33 px). It used to appear only after the first render, about 400 ms after the footer was measured without it, so the page grew while the loading box was on screen. The credits text is set now, at mount, so the footer is measured with the item already in it.
    seedCartFooterCredits() {
      try{if(!/^(?:\/de)?\/cart-page(?:\/|$)/.test(location.pathname)||window.__bwStoreCreditsHtml)return;const keep=this.category;this.category='all';try{this.credits();}finally{this.category=keep;}}catch{}
    }
    // Wix mounts the footer embed again once or twice while the page starts (about 1.7 s and 3.3 s), and the site header adds the Clothing and Image credits items on its next tick, up to 450 ms later. The footer was measured without them in between (196 px, then 221 px). The same two items, in the header's own markup and with its own attributes (it reuses them), are put in the moment the footer's bottom row appears, and the footer embed is asked to measure again at once.
    watchCartFooter() {
      try{if(!/^(?:\/de)?\/cart-page(?:\/|$)/.test(location.pathname)||this.footerWatch||!globalThis.MutationObserver)return;
        const de=/^\/de(?:\/|$)/.test(location.pathname),creditsLabel=de?'Bildnachweise':'Image credits',fix=()=>{
          const links=document.querySelector('#bw-site-footer-restore .bw-footer-bottom-links');if(!links||!window.__bwStoreCreditsHtml)return;
          let added=false;
          if(!links.querySelector('[data-bw-store-clothing]')){added=true;links.insertAdjacentHTML('afterbegin',`<a data-bw-store-clothing href="https://www.walkofberlin.com/${de?'de/':''}category/berlin-clothing">${de?'Kleidung':'Clothing'}</a>`);}
          let creditsEl=links.querySelector('[data-bw-store-credits]');
          if(!creditsEl){added=true;links.insertAdjacentHTML('beforeend',`<details data-bw-store-credits><summary>${creditsLabel}</summary><div></div></details>`);creditsEl=links.querySelector('[data-bw-store-credits]');}
          const summary=creditsEl?.querySelector('summary');if(summary&&summary.textContent!==creditsLabel)summary.textContent=creditsLabel;
          if(added)try{window.dispatchEvent(new Event('resize'));}catch{}   // the footer embed measures itself on resize, at once; its own mutation timer would take 120 ms
        };
        this.footerWatch=new MutationObserver(fix);this.footerWatch.observe(document.documentElement,{childList:true,subtree:true});fix();
        setTimeout(()=>{this.footerWatch?.disconnect();this.footerWatch=null;},30000);
      }catch{}
    }
    redirectHomesPage() {
      const target=homesRedirectTarget(location.pathname,location.search);if(!target)return false;
      this.holdNativeGuard();try{location.replace(target);}catch{return false;}return true;
    }
    // Wix swaps the element once while the page starts (audit P7, CR-9, CN-6: 50-100 ms of an empty store on the street pages). The new copy draws the last loading picture again at once; its own render replaces nothing, because the box key is the same.
    adoptBox() {
      const carry=ysBoxCarry;if(!carry||carry.path!==location.pathname||this.revealed||this.hidden||this.shadowRoot.querySelector('.skeleton'))return;
      try{this.ensureLink();const box=document.createElement('div');box.className='skeleton';box.setAttribute('aria-busy','false');box.hidden=true;box.dataset.key=carry.key;box.innerHTML=carry.html;this.shadowRoot.append(box);this.showWhenStyled(box);this.watchSize(box);}catch{}
    }
    storyReel(slug) {
      const reel=STORY_REELS[slug];if(!reel)return '';
      return `<figure class="story-reel"><video controls preload="none" playsinline poster="${esc(asset('assets/story/'+reel.file+'-poster.jpg'))}" aria-label="${esc(reel.label)}: my Walk of Berlin reel about this place"><source src="${esc(asset('assets/story/'+reel.file+'.mp4'))}" type="video/mp4"></video><figcaption>Watch the story (${esc(reel.length)}, sound on). <a href="https://www.walkofberlin.com/sources?post=${esc(reel.credits)}" target="_blank" rel="noopener">Image credits &amp; licences</a></figcaption></figure>`;
    }
    // Colour-scoped apparel video: rendered only after its play thumbnail is chosen, so it adds no page weight.
    teeVideo(media) {
      const still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      // fit "cover" fills the gallery frame and plays while the slide is on screen (Bear Map café clip, 24 Nov 2026). Tee videos keep the letterboxed stage.
      const fill=media.fit==='cover',focus=fill&&/^\d{1,3}% \d{1,3}%$/.test(media.position||'')?` style="object-position:${media.position}"`:'';
      return `<video class="room ${fill?'fill':'contain'}"${focus} src="${esc(this.productMedia(media.file))}" poster="${esc(this.productMedia(media.poster))}" ${still?'controls':'autoplay loop'} muted playsinline preload="none"${fill?' data-inview=""':''} aria-label="${esc(media.alt)}"></video>`;
    }
    roomVideo(product) {
      const slug=roomSlug(product),still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const fitClass=product.roomVideoFit==='cover'?' fill':product.roomVideoFit==='contain'?' contain':'';
      return `<video class="room${fitClass}" src="${esc(product.roomVideoUrl?url(product.roomVideoUrl):asset('assets/room/'+slug+'.mp4'))}" poster="${esc(product.roomVideoPosterUrl?url(product.roomVideoPosterUrl):asset('assets/room/'+slug+'-poster.jpg'))}" ${still?'controls':'autoplay loop'} muted playsinline preload="metadata" aria-label="${esc(ROOM_VIDEOS[slug]||product.name||product.title||'Berlin poster')} in a living room. Styling example, frame not included."></video>`;
    }

    posterPack(product,native) {
      if((!native?.posterOptions&&product.group!=='apparel')||!native?.requiresOptions)return null;
      const rows=(native.variants||[]).filter(row=>row.visible===true&&row.choices&&Number.isFinite(row.price)&&(!['hoodie','tote'].includes(product.apparelKind)||Object.hasOwn(product.apparelMedia?.colors||{},row.choices.Color)));
      const apparel=product.group==='apparel';
      const keys=(apparel?['Size','Color']:['Size','Paper']).filter(key=>rows.some(row=>Object.hasOwn(row.choices,key)));
      this.posterChoices=this.posterChoices||{};
      let choices=this.posterChoices[product.wixProductId];
      if(!choices){
        // A Google listing links with ?paper= so the page opens on the paper and price the listing showed (30 Oct 2026).
        const wanted=new URLSearchParams(location.search).get('paper');
        const linked=wanted&&rows.find(row=>row.inStock&&/30\s*x\s*40/i.test(row.choices.Size||'')&&row.choices.Paper===wanted);
        const cheapest = candidates => candidates.reduce((best,row)=>!best||row.price<best.price?row:best,null);
        const size = new URLSearchParams(location.search).get('size');
        const explicit = posterRefresh(product) && (wanted || size) ? rows.filter(row=>row.inStock&&(!wanted||row.choices.Paper===wanted)&&(!size||row.choices.Size===size)) : [];
        const requested = size ? explicit[0] : cheapest(explicit.filter(row=>/30\s*[x×]\s*40/i.test(row.choices.Size||''))) || cheapest(explicit);
        const requestedColor=new URLSearchParams(location.search).get('color');
        const requestedMedia=apparel&&requestedColor?this.layer?.apparelMedia(product,requestedColor):null;
        const validColor=!!requestedMedia?.lead&&requestedMedia.unavailable===false&&rows.some(row=>row.inStock&&row.choices.Color===requestedColor);
        const defaultColor=apparel&&keys.includes('Color')?(validColor?requestedColor:product.apparelMedia?.defaultColor):null;
        const sizedRow=apparel&&size?rows.find(row=>row.inStock&&(!defaultColor||row.choices.Color===defaultColor)&&row.choices.Size===size):null;
        const defaultRow=defaultColor?rows.find(row=>row.inStock&&row.choices.Color===defaultColor)||rows.find(row=>row.choices.Color===defaultColor):null;
        const first=sizedRow||(defaultColor?defaultRow:posterRefresh(product)
          ? requested || cheapest(rows.filter(row=>row.inStock&&/30\s*[x×]\s*40/i.test(row.choices.Size||''))) || cheapest(rows.filter(row=>row.inStock)) || rows[0]
          : linked||rows.find(row=>row.inStock&&/30\s*x\s*40/i.test(row.choices.Size||'')&&(!row.choices.Paper||row.choices.Paper==='Premium Matte'))||rows.find(row=>row.inStock)||rows[0]);
        choices=first?{...first.choices}:{};
        if(apparel&&!sizedRow&&product.apparelKind!=='baby-tee')delete choices.Size;
        this.posterChoices[product.wixProductId]=choices;
      }
      const needsSize=apparel&&keys.includes('Size')&&!choices.Size;
      const selected=needsSize?undefined:rows.find(row=>keys.every(key=>row.choices[key]===choices[key]));
      // Keep the usual price visible while the add payload still requires an exact variant.
      const priceRow=needsSize?rows.find(row=>row.inStock&&row.choices.Color===choices.Color)||rows.find(row=>row.choices.Color===choices.Color):selected;
      const media=this.layer?.apparelMedia(product,choices.Color);
      return {rows,keys,choices,selected,priceRow,needsSize,canAdd:!!selected&&selected.inStock===true&&!media?.unavailable};
    }
    posterOptions(product,pack) {
      if(!pack)return '';
      return `<div class="poster-options">${pack.keys.map(key=>{
        const values=[...new Set(pack.rows.map(row=>row.choices[key]))];
        const papers = product.posterPapers || POSTER_PAPERS;
        const paperHelp = key==='Paper' && posterRefresh(product) ? papers[pack.choices.Paper] : null;
        const apparel=product.group==='apparel',size=apparel&&key==='Size';
        const invalid=pack.needsSize&&this.sizeWarningProduct===product.wixProductId;
        const validation=size?`required ${invalid?'aria-invalid="true" aria-describedby="apparel-size-error" ':''}`:'';
        const placeholder=size?`<option value="" disabled${pack.needsSize?' selected':''}>Choose size</option>`:'';
        const availableForChoices=row=>apparel?(key==='Color'||row.choices.Color===pack.choices.Color)
          :(key==='Size'||pack.keys.filter(other=>other!==key).every(other=>row.choices[other]===pack.choices[other]));
        return `<label>${esc(key)}<select data-poster-option="${esc(key)}" data-poster-product="${esc(product.wixProductId)}" ${validation}${paperHelp?'aria-describedby="poster-paper-note" ':''}${this.busy?'disabled':''}>${placeholder}${values.map(value=>{
          const available=pack.rows.some(row=>row.inStock&&row.choices[key]===value&&availableForChoices(row));
          // Baby T-shirts (29 Nov 2026): Wix sizes "6 months" ... "24 months" read "6 Monate" ... on German pages; the value and cart payload stay. Same in lineCustom.
          const text=size&&product.apparelKind==='baby-tee'&&/^\d+ months$/.test(value)&&/^\/de(?:\/|$)/.test(location.pathname)?value.replace(' months',' Monate'):value;
          return `<option value="${esc(value)}" ${pack.choices[key]===value?'selected':''} ${available?'':'disabled'}>${esc(text)}${key==='Paper'&&posterRefresh(product)&&papers[value]?' ('+papers[value].weight+' g)':''}</option>`;
        }).join('')}</select>${paperHelp?`<small class="poster-paper-note" id="poster-paper-note">${esc(paperHelp.note)}</small>`:''}</label>`;
      }).join('')}</div>`;
    }
    posterFacts(product,pack) {
      const rows=pack?.rows||[];
      const papers=product.posterPapers||POSTER_PAPERS;
      return {
        sizes:[...new Set(rows.map(row=>row.choices.Size).filter(Boolean))],
        fixedPaper:/\d+\s*GSM/i.test(product.typeLine||'')?(product.typeLine||'').replace(/\s*·\s*UNFRAMED\b/,''):null,
        papers:[...new Set(rows.map(row=>row.choices.Paper).filter(Boolean))].map(name=>name+(papers[name]?' ('+papers[name].weight+' g)':''))
      };
    }
    posterTrust(product,pack) {
      const facts=this.posterFacts(product,pack);
      return `<ul class="ys-trust" aria-label="Print details"><li><span>${esc('Printed to order by '+(product.printProvider||'Gelato'))}</span></li>${facts.sizes.length?`<li><span>Unframed · ${esc(facts.sizes.join(' / '))}</span></li>`:''}<li><span>14-day right of withdrawal for consumers</span></li></ul><div class="ys-pay"><span>Secure card checkout</span>${cardChips()}</div><div class="ys-maker"><img src="${esc(asset('assets/yusuf-maker.jpg'))}" alt="Yusuf, the guide behind Walk of Berlin" width="56" height="56" loading="lazy"><p>Made by me, Yusuf. <a href="https://www.walkofberlin.com/reviews" target="_blank" rel="noopener">What my guests say</a></p></div>`;
    }
    posterFaq(product,pack) {
      const facts=this.posterFacts(product,pack);
      const sizes=facts.sizes.length?`<p>Available sizes: ${esc(facts.sizes.join(', '))}.</p>`:'';
      const papers=facts.papers.length?`<p>Available papers: ${esc(facts.papers.join(', '))}. Choose a size in the menu to see its available papers.</p>`:facts.fixedPaper?`<p>Paper: ${esc(facts.fixedPaper)}.</p>`:'';
      return `<section class="ys-faq poster-faq"><h2>Questions</h2><details><summary>What sizes and paper are available?</summary><div class="details-body">${sizes}${papers}</div></details><details><summary>Is a frame included?</summary><div class="details-body"><p>No, this is an unframed poster. Frames, furniture and decor in room visualisations are not included.</p></div></details><details><summary>Where do you deliver, and how long does it take?</summary><div class="details-body"><p>${esc(product.deliveryDetails||POSTER_DELIVERY)}</p></div></details><details><summary>Can I return it? What if it is faulty?</summary><div class="details-body"><p>As a consumer, you have a 14-day right of withdrawal. You pay the return postage for a change of mind.</p><p>If your print arrives faulty, damaged or different from your order, write to <a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a>. Your statutory rights apply. See the <a href="${LEGAL.terms}" target="_blank" rel="noopener">Store Terms</a> and <a href="${LEGAL.withdrawalNotice}" target="_blank" rel="noopener">Withdrawal notices</a> for the full details.</p></div></details><p class="ys-contact">Something else? Write to <a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a>.</p></section>`;
    }
    changePosterOption(field) {
      const early=this.earlyData?.(),models=early?.model||this.model,rows=early?.catalogue||this.catalogue;if(!models||!rows)return;
      const product=models.products.find(p=>p.wixProductId===field.dataset.posterProduct);
      const native=rows.products.find(p=>p.productId===field.dataset.posterProduct);
      if(!product)return;
      const pack=this.posterPack(product,native),key=field.dataset.posterOption;
      if(!pack||!pack.keys.includes(key))return;
      const next={...pack.choices,[key]:field.value};
      const exact=pack.rows.find(row=>row.inStock&&pack.keys.every(k=>row.choices[k]===next[k]));
      const fallback=pack.rows.find(row=>row.inStock&&row.choices[key]===field.value);
      if(product.group==='apparel'){
        if(!exact&&(key!=='Color'||!fallback))return;
        if(!exact)delete next.Size;
        this.posterChoices[product.wixProductId]=next;
        if(next.Size)this.sizeWarningProduct=null;
        if(pack.choices.Color!==next.Color)this.view='poster';
      }else{
        if(!exact&&!fallback)return;
        this.posterChoices[product.wixProductId]={...(exact||fallback).choices};
      }
      if(product.wixProductId==='52d20d32-021d-4024-875c-440d29784322')this.berolinaOptionsOpen=!!field.closest('[data-berolina-options]')?.open;
      this.render();
      (this.viewRoot?.()||this.shadowRoot).querySelector(`[data-poster-option="${key}"]`)?.focus({preventScroll:true});
    }

    // Print and file are separate Wix products; the switch joins them on one page (posters merged, 29 Oct 2026).
    alternativeFormat(product) {
      const twin=this.model.getTwin(product);
      if(!twin)return '';
      const print=isDigital(product)?twin:product,file=isDigital(product)?product:twin;
      const option=(item,label,note)=>item===product?`<span class="format-option" aria-current="true"><strong>${label}</strong><span>${esc(note)}</span><span class="format-price">${this.campaignPrice(item)}</span></span>`:`<a class="format-option" href="${esc(editionHref(item.productUrl))}"><strong>${label}</strong><span>${esc(note)}</span><span class="format-price">${this.campaignPrice(item)}</span></a>`;
      return `<div class="format-switch" role="group" aria-label="Format">${option(print,'Printed poster','Printed to order and shipped')}${option(file,'Digital file','Download it and print it yourself')}</div>`;
    }
    // The route editor needs its own availability check, not the entire Wix
    // catalogue. Start it as soon as the element connects on this exact URL.
    lineLoading() {
      if(!this.isConnected||!linePath()||this.hidden||this.revealed||this.error)return false;
      const {mode,productId}=this.context||{};
      if((mode&&mode!=='product')||(productId&&productId!==LINE_ID))return false;
      let box=this.shadowRoot.querySelector('[data-ml-loading]');
      if(!box){
        box=document.createElement('div');
        box.className='skeleton';
        box.setAttribute('data-ml-loading','');
        box.hidden=true;
        box.innerHTML='<style>[data-ml-head]:empty{height:65px}@media(max-width:740px){[data-ml-head]:empty{height:111px}}</style><div data-ml-head></div>'+lineFrame;
        this.shadowRoot.append(box);
        this.showWhenStyled(box);
        this.watchSize(box);
        void this.mountLine();
      }
      if(this.delivery>0){
        const editor=box.querySelector('[data-ml-frame]');
        editor.mlInteractive=true;editor.mlActivate?.();
      }
      const top=box.querySelector('[data-ml-head]');
      if(this.layer&&this.presentation){
        top.innerHTML=this.shopbar()+this.campaignBanner();
      }
      return true;
    }
    giftAsk() {
      const shown=[this.context?.mode==='product'?this.context.productId:'',...(this.cart?.lines||[]).map(line=>line.productId)];
      // Shelves and lists need the switch too, once Wix lists the product as visible (a hidden product costs no request).
      const listed=(this.catalogue?.products||[]).filter(row=>row.visible!==false).map(row=>row.productId);
      if(this.giftWaiting||![...shown,...listed].some(id=>Object.hasOwn(GIFTS,id)))return;
      this.giftWaiting=true;
      if(!giftRead)giftRead=dataTools.then(async({readStoreJson})=>{
        const [file,products]=await Promise.all([
          readStoreJson(new URL('data/berlin-gifts.json?v='+GIFT_VERSION,base).href,{cache:'no-cache'}),
          readStoreJson(giftDir+'products.json?v='+GIFT_VERSION,{cache:'no-cache'}),
        ]);
        if(file?.on!==true)return;
        const on=Object.entries(GIFTS).filter(([id,gift])=>products?.[gift.kind]?.productId===id);
        const again=this.giftTries?'&r='+this.giftTries:'';
        giftCore=await import(giftDir+'zuhause/core.mjs?v='+GIFT_VERSION+again);
        if(on.some(([,gift])=>gift.kind==='strasse3d'))gift3d=await import(giftDir+'strasse3d/about.mjs?v='+GIFT_VERSION+again);
        for(const [id] of on)giftActive.add(id);
      }).catch(()=>{giftRead=null;return 'again';});   // a file that did not come over a weak line is asked for again, a gift page has nothing else to show
      giftRead.then(result=>{if(!this.isConnected)return;if(result==='again'){this.giftTries=(this.giftTries||0)+1;setTimeout(()=>{this.giftWaiting=false;if(this.isConnected)this.giftAsk();},Math.min(8000,700*this.giftTries));return;}this.giftSwitchRead=true;
        const added=this.giftOpenRows?.();
        if(added||shown.some(id=>giftActive.has(id))||GIFTS[this.context?.productId]?.kind==='strasse3d'){this.render();this.signalReady();}});
    }
    giftOpenRows() {
      if(!this.presentationAll)return false;
      const rows=giftRows(this.presentationAll);
      if(rows.length===this.presentation.length)return false;
      this.presentation=rows;this.skeletonModel=null;this.shirtPreviewModel=null;
      if(this.catalogue)this.buildModel();
      return true;
    }
    // Under the configurator the product page shows what the house page does: example prints, the story, then paper, delivery, questions, seller and legal text; design2 adds its "other personalised gift" row.
    giftAbout() {
      const product=this.model?.products.find(p=>p.wixProductId===this.productViewId());
      if(!product)return '';
      const de=this.campaignGerman(),t=(en,german)=>de?german:en;
      const caption=item=>{const kiez=/Kiez design/.test(item.alt),name=kiez?t('Kiez design','Design Kiez'):t('City design','Design Stadt');return /-room-/.test(item.image)?t('Example room','Wohnbeispiel')+' · '+name:name;};
      const row=(cls,title,body)=>`<details class="${cls}"><summary><span>${esc(title)}</span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary><div class="details-body">${body}</div></details>`;
      const p=text=>`<p>${esc(text)}</p>`,qa=(q,a)=>`<h3>${esc(q)}</h3>${p(a)}`;
      const model3d=this.giftFor(product.wixProductId)?.kind==='strasse3d';
      const rows=model3d?gift3d.aboutRows({de,row,p,qa,notice:t(NOTICE_PERSONALISED[0],'Dieses physische Modell wird mit deinem gewählten Kartenpunkt und Text hergestellt. Das gesetzliche Widerrufsrecht gilt für dieses personalisierte physische Produkt nicht. Deine gesetzlichen Rechte bei Mängeln bleiben unberührt.'),guarantee:this.guaranteeNotice?.()||'',gpsr:this.bwGpsrBodyHtml?.(product,de)||'',legal:(this.legalLinks?.()||'')+(this.withdrawButton?.()||'')}):[
        row('gift-details',t('Details & paper','Details & Papier'),p(t('A personalised map print of your address, 30 x 40 cm or 45 x 60 cm, printed to order. Frame not included.','Ein personalisierter Kartendruck deiner Adresse, 30 x 40 cm oder 45 x 60 cm, auf Bestellung gedruckt. Ohne Rahmen.'))+
          `<ul><li>${t('Matte: uncoated matte paper, 170 g, crisp white.','Matt: ungestrichenes mattes Papier, 170 g, klares Weiß.')}</li><li>${t('Semi-Gloss: satin paper with a soft sheen, 170 g.','Seidenmatt: satiniertes Papier mit sanftem Glanz, 170 g.')}</li><li>${t('Museum-Quality Matte: archival matte paper, 250 g, warm off-white.','Museum-Quality Matte: archivfestes mattes Papier, 250 g, Warm-Weiß.')}</li></ul>`+
          p(t('Map and address data: Geoportal Berlin, dl-de/zero-2.0.','Karten- und Adressdaten: Geoportal Berlin, dl-de/zero-2.0.'))),
        row('delivery-returns',t('Delivery & returns','Lieferung & Rückgabe'),p(t('The poster ships free to Germany, the other EU countries and the US: usually 3 to 5 working days to Germany (5 to 8 for Museum-Quality Matte), 4 to 7 to most of the EU and the US, and 6 to 9 to Bulgaria, Estonia, Finland, Greece, Ireland, Latvia, Lithuania, Portugal and Romania. Checkout shows the time for your country.','Das Poster wird kostenlos nach Deutschland, in die übrige EU und in die USA geschickt: meist 3 bis 5 Werktage nach Deutschland (5 bis 8 bei Museum-Quality Matte), 4 bis 7 in die meisten EU-Länder und in die USA sowie 6 bis 9 nach Bulgarien, Estland, Finnland, Griechenland, Irland, Lettland, Litauen, Portugal und Rumänien. An der Kasse siehst du die Zeit für dein Land.'))+
          p(t('The poster is made for you, so there are no returns for a change of mind. If it arrives misprinted or damaged, I reprint it free.','Das Poster wird für dich angefertigt, daher gibt es kein Widerrufsrecht. Kommt es fehlerhaft oder beschädigt an, drucke ich es kostenlos neu.'))+(this.guaranteeNotice?.()||'')),
        row('gift-questions',t('Questions','Fragen'),qa(t('What if the pin is not on my house?','Was, wenn der Pin nicht auf meinem Haus sitzt?'),t('Tap Move pin under the preview, then tap the right spot on the map. The preview shows exactly what I print.','Tippe unter der Vorschau auf „Pin verschieben“ und dann auf die richtige Stelle der Karte. Die Vorschau zeigt genau, was ich drucke.'))+
          qa(t('Is a frame included?','Ist ein Rahmen dabei?'),t('No, the poster comes unframed. The rooms above only show how it can look.','Nein, das Poster kommt ohne Rahmen. Die Räume oben zeigen nur, wie es wirken kann.'))+
          qa(t('Can I change the text after I order?','Kann ich den Text nach der Bestellung ändern?'),t('Yes, until it goes to print. Write to me with your order number and the new text.','Ja, bis das Poster in den Druck geht. Schreib mir mit deiner Bestellnummer und dem neuen Text.'))),
        row('gift-gpsr',t('Seller & product safety (GPSR)','Anbieter & Produktsicherheit (GPSR)'),this.bwGpsrBodyHtml?.(product,de)||''),
        row('gift-legal',t('Withdrawal notice, terms and legal information','Widerrufsbelehrung, AGB & rechtliche Hinweise'),p(t(NOTICE_PERSONALISED[0],'Dieser physische Druck wird mit deinem gewählten Kartenpunkt und Text hergestellt. Das gesetzliche Widerrufsrecht gilt für dieses personalisierte physische Produkt nicht. Deine gesetzlichen Rechte, falls der Druck fehlerhaft ist oder nicht deiner Bestellung entspricht, bleiben unberührt.'))+
          p(t('Please check the map point and every line of text in the preview before you order.','Bitte prüf vor dem Bestellen den Kartenpunkt und jede Textzeile in der Vorschau.'))+(this.legalLinks?.()||'')+(this.withdrawButton?.()||'')),
      ].join('');
      return `<div class="wrap gift-about"><style>.gift-about .p12-real-print{margin-top:20px}.gift-about .p12-real-photos figcaption{font-size:14px;color:#56604f}.gift-rows{margin:28px 0 8px;border-top:1px solid #E2E2DA}.gift-rows>details{margin:0;padding:0;border:0;border-bottom:1px solid #E2E2DA;border-radius:0;background:transparent}.gift-rows>details>summary{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:52px;padding:14px 4px;font:600 16px/1.35 'Space Grotesk','Space Grotesk Fallback',sans-serif;color:var(--green);cursor:pointer;list-style:none}.gift-rows>details>summary::-webkit-details-marker{display:none}.gift-rows>details>summary::after{display:none;content:none}.gift-rows summary svg{flex:none;transition:transform .15s}.gift-rows details[open]>summary svg{transform:rotate(180deg)}.gift-rows .details-body{max-width:70ch;padding:0 4px 18px;font-size:15px;line-height:1.6;overflow-wrap:break-word}.gift-rows .details-body p{margin:0 0 10px}.gift-rows .details-body ul{margin:0 0 10px;padding-left:20px}.gift-rows .details-body h3{margin:12px 0 2px;font:600 15px/1.4 'Space Grotesk','Space Grotesk Fallback',sans-serif;color:var(--green)}.gift-rows .eu-guarantee img{width:min(100%,260px);height:auto}</style>${model3d?'':`<section class="p12-real-print"><h2>${t('What the print looks like','So sieht der Druck aus')}</h2><p>${t('An example address. Your print shows the address you choose. Frame not included.','Eine Beispieladresse. Dein Druck zeigt die Adresse, die du wählst. Ohne Rahmen.')}</p><div class="p12-real-photos">${(product.gallery||[]).map(item=>`<figure><img src="${esc(this.productMedia(item.image))}" alt="${esc(item.alt)}" width="900" height="1200" loading="lazy" decoding="async"><figcaption>${esc(caption(item))}</figcaption></figure>`).join('')}</div></section>`}${model3d?gift3d.pictures(de):product.storyHtml?`<section class="story"><h2>${t('About this print','Über diesen Druck')}</h2><div>${product.storyHtml}</div></section>`:''}<div class="gift-rows">${rows}</div>${model3d?`<p class="gift-sources" style="margin:18px 4px 8px;font-size:12.5px;line-height:1.5;color:#56604f">${esc(gift3d.credits(de))}</p>`:''}</div>`;
    }
    // The 3D tool is not a native product. When its switch comes in late, do not
    // read a missing Wix catalogue or acknowledge an empty product as ready.
    waitingFor3d() {
      return this.context?.mode==='product' && this.context.productId===SOON.id &&
        !giftActive.has(SOON.id) && (!this.giftSwitchRead || !this.catalogue);
    }
    giftFor(id) {return giftActive.has(id)?GIFTS[id]:null;}
    async mountGift() {
      const frame=this.shadowRoot.querySelector('.surface [data-gift-frame]');
      if(!frame||frame.giftMounting)return;
      const id=this.productViewId(),gift=this.giftFor(id);
      if(!gift)return;
      frame.giftMounting=true;
      const tries=frame.giftTries||0,again=tries?'&r='+tries:'';
      let modules;
      try{modules=await Promise.all([import(giftDir+'store-bridge.js?v='+GIFT_VERSION+again),import(giftDir+gift.kind+'/configurator.js?v='+GIFT_VERSION+again)]);}
      catch(error){frame.giftMounting=false;frame.giftTries=tries+1;setTimeout(()=>{if(frame.isConnected)void this.mountGift();},Math.min(8000,700*(tries+1)));return;}
      try{
        const [{giftBridge},{mountGift}]=modules;
        if(!frame.isConnected)return;
        frame.giftBridge=giftBridge(this,cartSourceState,{kind:gift.kind,productId:id,path:gift.path,name:gift.name});
        await mountGift(frame,{lang:this.treeGerman()?'de':'en',bridge:frame.giftBridge});
        this.gzEmbedded?.(frame);
      }catch(error){frame.giftMounting=false;}
    }
    giftLineHtml(line) {
      const fields=line.customText||[],value=title=>fields.find(field=>field.title===title)?.value;
      const de=this.cartGerman(),row=(label,text)=>`<p class="meta line-custom"><strong>${esc(label)}:</strong> <span class="bw-raw">${esc(text)}</span></p>`;
      if(this.giftFor(line.productId)?.kind==='strasse3d'){const rows=gift3d.cartRows(value,de);return rows?rows.map(([label,text])=>row(label,text)).join(''):fields.map(field=>row(field.title,field.value)).join('');}
      let order=null;
      try{order=giftCore.parseDetails(String(value(giftCore.FIELDS.details)??''));}catch(error){}
      if(!order)return fields.map(field=>row(field.title,field.value)).join('');
      const address=value(giftCore.FIELDS.address),style=order.style==='B'?'Kiez':de?'Stadt':'City';
      return (address?row(de?'Deine Adresse':'Your address',address):'')+row(de?'Auf dem Poster':'On the print',[order.title,order.subline,style].filter(Boolean).join(' · '))+(order.names?row(de?'Namen':'Names',order.names):'')+
        fields.filter(field=>field.title!==giftCore.FIELDS.address&&field.title!==giftCore.FIELDS.details).map(field=>row(de?({Size:'Größe',Paper:'Papier'}[field.title]||field.title):field.title,field.value)).join('');
    }
    async mountLine(){
      const frame=this.shadowRoot.querySelector('[data-ml-frame]');
      if(!frame||frame.mlMounting||frame.mlBridge)return;
      frame.mlMounting=true;
      const lang=this.treeGerman()?'de':'en';
      frame.mlBoot=lineResources(lang);
      // Both Wix copies carry shop-bridge-ready. Display the initial copy
      // read-only until the client host mounts, or a live bridge reply arrives.
      frame.mlInteractive=this.revealed||this.delivery>0||
        !!globalThis.performance?.getEntriesByName?.('client_render started')?.length;
      let myLineBridge,mountMyLine;
      try{
        [{myLineBridge},{mountMyLine}]=await Promise.all([import(lineDir+'store-bridge.js'),import(lineDir+'myline-configurator.js?v=ys-ad-20261224-v6')]);
      }catch(error){frame.mlMounting=false;return;}
      if(!frame.isConnected)return;
      frame.mlBridge=myLineBridge(this,cartSourceState);
      frame.mlSourceReady=cartSourceState.ready;
      frame.mlCanOrder=()=>frame.isConnected&&this.revealed&&!this.hidden&&!this.error&&
        this.context.mode==='product'&&this.productViewId()===LINE_ID&&
        this.model?.products.some(p=>p.wixProductId===LINE_ID);
      // ?for=love|own|work picks the purpose; only these three words reach the frame, nothing else from the address.
      frame.mlFor=(/^(?:love|own|work)$/.exec(new URLSearchParams(location.search).get('for')||'')||[''])[0];
      await mountMyLine(frame,{lang,css:lineDir+'myline.css?v=ys-ad-20261224-v6'});
      this.gzEmbedded?.(frame);
    }
    product() {
      if(this.productViewId()==='958159e0-f5ce-4614-822f-b8615c664a45')return lineFrame;
      if(this.waitingFor3d?.())return '';
      if(this.giftFor?.(this.productViewId()))return this.revealed?giftFrame+(this.giftAbout?.()||''):'';

      const personalizedTree=this.treeBody();if(personalizedTree)return personalizedTree;
const pending79=this.ysIs1979?.()&&!this.ysMod1979;
      if(pending79||(this.ysIsHouse?.()&&!this.ysModHouse)){
        if(!pending79)this.ensureYsHouse().then(()=>{if(this.isConnected&&this.ysModHouse)this.render();},()=>this.fail('YSHOUSE_UNAVAILABLE'));
        // Reserve the print area with the editor's actual sample. No cart actions
        // or sample personalisation are available until the configurator loads.
        const de=this.campaignGerman();
        const sample=pending79
          ? de?new URL('assets/options-1979/mist-then-now-de.jpg?v=1979-scale-20261202',base).href:this.productMedia('ys1979-sample.jpg')
          : new URL('assets/ys-house-sample-'+(de?'de':'en')+'.jpg',base).href;
        return `<figure data-house-loading style="max-width:520px;margin:0 auto 28px;text-align:center">
          <figcaption role="status" style="margin:0;line-height:28px;font-size:14px">${de?'Beispielbild. Editor wird geladen.':'Sample print. Loading the editor.'}</figcaption>
          <div style="background:#efede5;padding:7px 0 8px"><img fetchpriority="high" src="${esc(sample)}" alt="${de?'Beispieldruck':'Sample print'}" style="display:block;width:67.5%;margin:auto;height:auto;aspect-ratio:3/4;object-fit:contain"></div>
        </figure>`;
      }
      const alias=this.productAlias();let product=this.model.products.find(p=>p.wixProductId===this.productViewId())||(!alias?this.unavailableProduct():null);
      if(alias&&(!product||!this.ysMod||!this.ysEntryAvailable()))return this.configuredUnavailableBody();
      if(this.signMod&&this.context.productId===this.signMod.SIGN_ID){
        if(!product||!this.catalogue.products.some(p=>p.productId===this.signMod.SIGN_ID&&p.visible!==false))return this.configuredUnavailableBody();
        const photos=this.signPhotos(product);
        return this.signMod.signBody({german:this.campaignGerman(),price:money(product.currency,product.priceCents/100),priceHtml:this.campaignPrice(product),legal:this.legalLinks()+this.withdrawButton(),photos});
      }
      if(this.context.productId===CALENDAR_PRODUCT_ID){if(!this.calendarMod||!product||!this.catalogue.products.some(p=>p.productId===this.calendarMod.CALENDAR_ID&&p.visible!==false))return this.configuredUnavailableBody();return this.calendarMod.calendarBody({german:this.campaignGerman(),price:money(product.currency,product.priceCents/100),priceHtml:this.campaignPrice(product),bfActive:this.bfActive(),asset,legal:this.legalLinks()+this.withdrawButton()});}
      if(!product)return '';
      const german=this.campaignGerman()?this.navigation.GIFT_CARDS_DE?.[product.id]:null;if(german)Object.assign(product,{name:german.name,place:german.place});
      const native=this.catalogue.products.find(p=>p.productId===product.wixProductId);
      if(this.ysMod&&!product.unavailable&&product.wixProductId===this.ysMod.YS_PRODUCT_ID)return this.ysProduct(product,native);
      const pack=product.unavailable?null:this.posterPack(product,native);
      const mug=product.group==='berlin-mugs';
      const apparel=product.group==='apparel',colorMedia=this.layer.apparelMedia(product,pack?.choices?.Color);
      let prioritizedPhotoCount=0;
      if(colorMedia){
        const garmentFirst=product.apparelKind==='hoodie';
        const shown=this.pageMedia?.(colorMedia,garmentFirst);
        const preferredPhotos=product.apparelMedia.colors[colorMedia.color]?.productPagePhotos;
        if(shown&&preferredPhotos?.length&&product.apparelMedia.providerFirst!==true){
          const media=[shown.first,...shown.gallery];
          const preferred=preferredPhotos.map(image=>media.find(item=>item?.image===image&&item.modelColor===colorMedia.color));
          if(preferred.every(Boolean)){
            const [first,...next]=preferred;
            Object.assign(shown,{first,person:first,gallery:[...next,...media.filter(item=>!preferred.includes(item))]});
            this.bwPersonFirst=first.image;
            prioritizedPhotoCount=preferred.length;
          }
        }
        const first=shown?shown.first:garmentFirst?colorMedia.lead:colorMedia.printDetail||colorMedia.lead;
        const gallery=shown?shown.gallery:colorMedia.printDetail?(garmentFirst?[...colorMedia.gallery,colorMedia.printDetail]:[colorMedia.lead,...colorMedia.gallery]):colorMedia.gallery;
        product={...product,image:first?.image||'',alt:first?.alt||'',gallery,roomImage:null};
      }
      const lifestyle=product.roomImage&&this.view==='room';const extra=/^g\d+$/.test(this.view||'')?product.gallery?.[+this.view.slice(1)]||null:null;
      // 30 Dec 2026 (Yusuf: "tüm mağazadan kaldıralım"): model pictures carry no "Product visualisation · colour" caption any more.
      const teeVideo=colorMedia?.video||null;const room=roomSlug(product),view=room&&(this.view!=='wall'||product.id==='bu')?this.view:teeVideo&&this.view==='video'?'video':'poster',wall=view==='wall',video=view==='video',digital=isDigital(product);
      const apparelVideoThumb=teeVideo?`<button class="thumb play" data-action="video" aria-label="${this.campaignGerman()?'Video abspielen':'Play the video'}" aria-pressed="${video}"><img src="${esc(this.thumbnailMedia(teeVideo.thumb))}" alt="" loading="lazy" decoding="async"><span class="play-badge" aria-hidden="true"></span></button>`:'';
      const posterImage=colorMedia?(colorMedia.lead?this.productMedia(product.image):''):product.sizeImages?.[pack?.choices?.Size]?this.productMedia(product.sizeImages[pack.choices.Size]):this.image(product);
      const roomAlt=product.roomAlt||(apparel?'T-shirt product visualization.':'Room visualization. Frame, furniture and decor not included.');
      const roomFit=product.roomVideoFit==='cover';
      const roomCaption=(roomFit&&this.campaignGerman()?'Einrichtungsbeispiel. Der Rahmen ist nicht enthalten.':product.roomCaption)||(apparel?'':'Room visualization · Frame and decor not included');
      const originalDescription=this.campaignGerman()&&product.descriptionDe?product.descriptionDe:german?'<p>'+esc(german.cardSummary)+'</p>':(product.descriptionOwn&&product.description?'<p>'+esc(this.campaignGerman()&&this.d2text?this.d2text(product.description):product.description)+'</p>':product.descriptionOverride?product.description:native?.description||product.description);
      const berolina=product.wixProductId==='52d20d32-021d-4024-875c-440d29784322';
      const standardPoster=posterRefresh(product);
      const parts=splitStory(originalDescription);
      if(german){
        const sourceFaq=splitStory(native?.description||product.description).sections.find(section=>/^How is it made\?$/i.test(section.title));
        if(sourceFaq)parts.sections.push({title:'Wie entsteht das Motiv?',html:/poster itself is based on/.test(sourceFaq.html)?'<p>Die Raumbilder sind mit KI erstellte Visualisierungen. Das Poster beruht auf Geodaten oder Vektorgrafiken.</p>':'<p>Ich nutze KI-gestützte Werkzeuge für das Motiv und überarbeite die Komposition und das Drucklayout.</p>'});
      }
      const productionFaq=parts.sections.find(section=>/^(?:How is it made\?|Wie entsteht das Motiv\?)$/i.test(section.title));
      const reelDisclosure=STORY_REELS[room]?.ai?(german?'Die Stimme im Video ist KI-generiert.':STORY_REELS[room].ai):'';
      if(reelDisclosure){
        if(productionFaq)productionFaq.html=productionFaq.html.replace(/<\/p>\s*$/, ' '+esc(reelDisclosure)+'</p>');
        else parts.sections.push({title:'How is it made?',html:'<p>'+esc(reelDisclosure)+'</p>'});
      }
      // Berolina's native description has several unheaded paragraphs. Keep the
      // first as the story and place the remaining product facts in a closed row.
      if(berolina&&!parts.sections.length){
        const doc=new DOMParser().parseFromString('<body>'+parts.intro+'</body>','text/html');
        const paragraphs=[...doc.body.children];
        if(paragraphs.length>1){parts.intro=paragraphs[0].outerHTML;parts.sections.push({title:'Print details',html:paragraphs.slice(1).map(node=>node.outerHTML).join('')});}
      }
      const berolinaOptions=berolina&&pack?`<details class="ys-options" data-berolina-options ${this.berolinaOptionsOpen?'open':''}><summary>Size and paper <span class="ys-options-v">${esc(pack.selected?.choices?.Size||'')} · Premium Matte · ${esc(money(product.currency,pack.selected?.price))}</span></summary><div class="ys-options-body">${this.posterOptions(product,pack)}</div></details>`:'';
      const berolinaTrust=berolina?`<ul class="ys-trust" aria-label="Print details"><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6zM14 3v4h4"/></svg><span>Printed to order on 200 gsm premium matte paper</span></li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h16v18H4zM7 6h10v12H7z"/></svg><span>Unframed · 30 × 40 cm or 50 × 70 cm</span></li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v9H2zM13 9h4l3 3v3h-7zM6 18.5a1.5 1.5 0 1 0 0-.01M17 18.5a1.5 1.5 0 1 0 0-.01"/></svg><span>Delivery estimates are shown at checkout</span></li></ul><div class="ys-pay"><span>Secure card checkout</span>${cardChips()}</div><div class="ys-maker"><img src="${esc(asset('assets/yusuf-maker.jpg'))}" alt="Yusuf, the guide behind Walk of Berlin" width="56" height="56" loading="lazy"><p>I'm Yusuf, the guide behind Walk of Berlin. <a href="https://www.walkofberlin.com/reviews" target="_blank" rel="noopener">What my guests say</a></p></div>`:'';
      const berolinaFaq=berolina?`<section class="ys-faq"><h2>Questions</h2><details><summary>What sizes and paper are available?</summary><div class="details-body"><p>Choose 30 × 40 cm or 50 × 70 cm. Both are printed on 200 gsm premium matte paper. The 50 × 70 cm version has white margins above and below the complete artwork.</p></div></details><details><summary>Is a frame included?</summary><div class="details-body"><p>No, the print is unframed. The room images and video are 3D styling examples; furniture and decor are not included.</p></div></details><details><summary>Can I print it myself?</summary><div class="details-body"><p>This is a physical print. A separate printable download is also available.</p></div></details><p class="ys-contact">Something else? Write to <a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a>.</p></section>`:'';
      // "Printing and delivery" replaces the generic delivery paragraph; a digital "How it works" repeats the download note, so it is not shown twice.
      const deliverySection=digital?null:parts.sections.find(section=>/^printing and delivery$/i.test(section.title));
      const storySections=parts.sections.filter(section=>section!==deliverySection&&!(digital&&/^how it works$/i.test(section.title)));
      const infoSections=(product.nativeAdditionalInfo||[]).filter(info=>!product.visualCreditsHtml||!/^(?:Artwork and image sources|Image credits)$/i.test(info.title||''));
      const visualCredits=product.visualCreditsHtml?safeHtml(product.visualCreditsHtml):product.group==='everyday'?'<p>Artwork created for Walk of Berlin and enlarged using Adobe Firefly. Room images are visualizations; frames, furniture and decor are not included.</p>':'';
      const artworkReuse=this.artworkReuseLicence(product.wixProductId);
      window.__bwStoreCreditsHtml='';
      return `<div class="wrap"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="${esc(this.storeHref())}">Store</a> / ${esc(this.productDisplayName(product))}</nav><section class="product-layout"><div class="product-title"><h1>${esc(this.productDisplayName(product))}</h1><span class="place">${esc(product.place)}</span><span class="price">${this.campaignPrice(product,pack?.priceRow?.price,pack?.priceRow?.choices)}</span>${!product.unavailable?`<button type="button" class="outline p12-buy-jump" data-action="buy-options">${this.campaignGerman()?'Kaufoptionen ansehen':'See buying options'}</button>`:''}</div><div class="gallery"${roomFit?' data-room-fit="cover"':''}><div class="gallery-stage">${colorMedia?.unavailable?`<p role="status">${this.campaignGerman()?'Für diese Farbe ist noch kein Produktbild verfügbar.':'A product image is not available for this colour yet.'}</p>`:video?(teeVideo?this.teeVideo(teeVideo):this.roomVideo(product)+(product.roomCaption?`<p class="${roomFit?'room-video-caption':'gallery-caption'}">${esc(roomCaption)}</p>`:'')):extra?`<img class="extra" src="${esc(this.productMedia(extra.image))}" alt="${esc(extra.alt||product.alt)}">`:`<img class="${wall?'wall':lifestyle&&roomFit?'room-fill':''}" src="${esc(lifestyle?this.productMedia(product.roomImage):wall?asset('assets/berlin-uhr-wall.jpg'):posterImage)}" alt="${esc(lifestyle||wall?roomAlt:product.alt)}"${imageAttrs(lifestyle?this.productMedia(product.roomImage):wall?asset('assets/berlin-uhr-wall.jpg'):posterImage,'product',true)}>${(lifestyle||wall)&&roomCaption?`<p class="gallery-caption">${esc(roomCaption)}</p>`:mug&&product.mediaCaption?`<p class="gallery-caption">${esc(this.campaignGerman()?'Illustrative Produktvorschau. Der Druck sitzt mittig gegenüber dem Henkel.':product.mediaCaption)}</p>`:''}`}</div><div class="thumbnails">${!colorMedia?.unavailable?`<button class="thumb" data-action="poster" aria-label="${digital?'Show the preview':apparel?(product.apparelKind==='hoodie'?'Show the hoodie':product.apparelKind==='tote'?'Show the tote bag':'Show the T-shirt'):product.group==='berlin-mugs'?'Show the mug':'Show the poster'}" aria-pressed="${view==='poster'&&!lifestyle&&!extra}"><img src="${esc(posterImage)}" alt="" loading="lazy" decoding="async"></button>`:''}${product.roomImage?`<button class="thumb" data-action="room" aria-label="${apparel?'Show the model preview':'Show it in a room'}" aria-pressed="${!!lifestyle}"><img src="${esc(this.thumbnailMedia(product.roomImage))}" alt="" loading="lazy" decoding="async"></button>`:''}${prioritizedPhotoCount<2?apparelVideoThumb:''}${room?`<button class="thumb play" data-action="video" aria-label="Play the room video" aria-pressed="${video}"><img src="${esc(product.roomVideoThumbnailUrl?url(product.roomVideoThumbnailUrl):asset('assets/room/'+room+'-thumb.jpg'))}" alt=""><span class="play-badge" aria-hidden="true"></span></button>`:''}${(product.gallery||[]).map((g,i)=>`<button class="thumb" data-action="g${i}" aria-label="Show image ${i+2}" aria-pressed="${extra===g}"><img src="${esc(this.thumbnailMedia(g.image))}" alt="" loading="lazy" decoding="async"></button>${prioritizedPhotoCount===i+2?apparelVideoThumb:''}`).join('')}${product.id==='bu'?`<button class="thumb" data-action="wall" aria-label="Show it on a wall" aria-pressed="${wall}"><img src="${esc(asset('assets/berlin-uhr-wall.jpg'))}" alt="" loading="lazy" decoding="async"></button>`:''}</div></div><div class="buy-box">${this.alternativeFormat(product)}<p class="spec">${esc(pack?.selected?.choices?.Paper ? pack.selected.choices.Paper+' · '+pack.selected.choices.Size+' · Unframed' : product.typeLine)}</p>${berolina&&pack?berolinaOptions:this.posterOptions(product,pack)}${apparel&&pack?.keys.includes('Size')?`<p class="size-error" id="apparel-size-error" role="alert"${pack.needsSize&&this.sizeWarningProduct===product.wixProductId?'':' hidden'}>Please choose a size</p>`:''}<div class="buy-row ${digital||product.unavailable?'no-qty':''}">${digital||product.unavailable?'':this.quantityControl(this.quantity,'',true)}${product.unavailable?'<button class="primary" type="button" disabled>Out of stock</button>':pack?`<button class="primary" data-action="poster-add" data-product="${product.wixProductId}" ${(!pack.canAdd&&!pack.needsSize)||this.busy||this.uncertain?'disabled':''}>Add to cart</button>`:product.action==='add'?`<button class="primary" data-action="add" data-product="${product.wixProductId}" data-quantity="${digital?1:this.quantity}" ${this.busy||this.uncertain?'disabled':''}>Add to cart</button>`:this.action(product)}</div><p class="delivery">${digital?esc(product.deliveryNote||DIGITAL_NOTE):mug?esc(product.deliveryNote):apparel?esc(product.deliveryNote||'Printed to order by Gelato. Delivery estimates are shown at checkout.'):standardPoster?esc(product.deliveryNote||POSTER_DELIVERY_SHORT):product.group==='everyday'?'Printed to order by Gelato. Free shipping to Germany, the EU and the US. Frame not included.':'Printed to order by Gelato. Delivery estimates are shown at checkout.'+(/CALENDAR/.test(product.typeLine||'')?'':' Frame not included.')}</p>${berolinaTrust}${standardPoster?this.posterTrust(product,pack):''}</div><div class="product-info"><section class="story ${STORY_REELS[room]?'has-reel':''}"><h2>${esc(product.aboutHeading || (digital?'About this download':mug?'About this mug':apparel?'About this design':'The story behind this print'))}</h2>${this.storyReel(room)}<div>${parts.intro}</div></section>${product.id==='bu'?this.editorial.clockBox()+this.editorial.locationCard(product):''}${berolinaFaq}${standardPoster?this.posterFaq(product,pack):''}<section class="disclosures">${storySections.map(section=>`<details><summary>${esc(section.title)}</summary><div class="details-body">${section.html}</div></details>`).join('')}${infoSections.map(info=>`<details><summary>${esc(info.title)}</summary><div class="details-body">${safeHtml(info.description)}</div></details>`).join('')}${artworkReuse?`<details data-artwork-reuse-licence="CC-BY-SA-4.0"><summary>Artwork reuse licence</summary><div class="details-body">${artworkReuse}</div></details>`:''}<details class="delivery-returns"><summary>${digital?'Download &amp; returns':'Delivery &amp; returns'}</summary><div class="details-body">${digital?`<p>${esc(product.deliveryDetails||DIGITAL_DETAILS)}</p>`:`${apparel?'<p>'+esc(product.deliveryDetails||'Made to order by Gelato. Free shipping to Germany, the EU and the US.')+'</p>':standardPoster?'<p>'+esc(product.deliveryDetails||POSTER_DELIVERY+' Frame not included.')+'</p>':`${deliverySection?deliverySection.html:'<p>Printed to order by Gelato.</p>'}<p>Delivery estimates are shown in checkout; the Store Terms and the Withdrawal notices are linked on this page.</p>`}`}${digital?'':this.guaranteeNotice()}</div></details>${visualCredits?`<details${product.visualCreditsWrap===true?' class="source-credits"':''}><summary>Image credits</summary><div class="details-body">${visualCredits}</div></details>`:''}</section></div></section>${berolina?'':`<section class="more"><h2>More from the shop</h2><div class="grid category-grid">${[...this.related(product),...this.model.products.filter(p=>p.action==='external').slice(0,1)].map(p=>this.card(p)).join('')}</div></section>`}${berolina||standardPoster?`<details class="legal-foot"><summary>Withdrawal notice, terms and legal information</summary><div class="legal-foot-body"><p class="guarantee-line">Damaged or misprinted? You’re covered by EU consumer law. <button type="button" class="link" data-action="show-guarantee">See the official notice</button></p>${this.legalLinks()}${this.withdrawButton()}</div></details>`:`<section class="legal-foot">${digital?'':'<p class="guarantee-line">Damaged or misprinted? You’re covered by EU consumer law. <button type="button" class="link" data-action="show-guarantee">See the official notice</button></p>'}${this.legalLinks()}${this.withdrawButton()}</section>`}</div>`;
    }
    // "Your Berlin Street in 1928": personalised aerial print. The configurator lives in street-configurator.js; state survives re-renders in this.ys.
    realPrintPhotos(product,digital=false) {
      const photos=(product.gallery||[]).filter(g=>/^(?:Real photograph by Yusuf|Styling example)/.test(g.alt||''));
      if(!photos.length)return '';
      const de=this.campaignGerman();
      // Existing original photo, lower edge only. The older sample's yellow markers
      // are outside this crop. Never mix a sample photo with customer reviews.
      const detail=product.id==='ys'?`<figure class="ys-print-detail bw-raw"><div><img loading="lazy" decoding="async" src="${esc(asset('assets/gallery-e0778d865a4bd846c6367f4f.jpg'))}" width="1200" height="1600" alt="${de?'Schrift und unterer Rand meines Probedrucks der Marzahner Promenade':'Lettering and lower edge of my Marzahner Promenade test print'}"></div><figcaption>${de?'Mein Probedruck zu Hause, von mir fotografiert. Der Rahmen ist mein eigener.':'My test print at home, photographed by me. I added my own frame.'}</figcaption></figure>`:'';
      return `<section class="p12-real-print" data-ys-poster-only data-ys-legal="poster" ${digital?'hidden':''}><h2>${de?'Dein Druck zu Hause':'Your print at home'}</h2><p>${de?'Gezeigt mit meinem Muster der Marzahner Promenade. Dein Druck zeigt deine gewählte Adresse. Rahmen nicht enthalten.':'Shown with my Marzahner Promenade sample. Your print shows the address you choose. Frame not included.'}</p>${detail}<div class="p12-real-photos">${photos.map(g=>`<figure><img src="${esc(this.productMedia(g.image))}" alt="${esc(g.alt)}" width="450" height="600" loading="lazy" decoding="async"><figcaption>${/^Real/.test(g.alt)?(de?'Echter Druck, von mir fotografiert':'Real print, photographed by me'):(de?'Stylingbeispiel':'Styling example')}</figcaption></figure>`).join('')}</div></section>`;
    }
    ysProduct(product,native) {
      if(this.ysIs1979())return this.ysProduct1979(product,native);
      if(this.ysIsHouse?.())return this.ysProductHouse(product,native);
      const story=product.storyHtml||(product.descriptionOverride?product.description:native?.description||product.description);
      const digital=this.ys?this.ysMod.ysDigital(this.ys):this.productAlias()?.format==='digital',digitalNative=this.ysDigitalNative();
      const selectedPrice=digital&&digitalNative?money(digitalNative.native.currency,digitalNative.price):product.priceLabel;
      const digitalStory=product.storyHtmlDigital||digitalNative?.native.description||'<p>Made from your spot and sent by email within 24 hours. Nothing is shipped.</p>';
      return `<div class="wrap ys-wrap"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="${esc(this.storeHref())}">Store</a> / ${esc(product.name)}</nav><section class="product-layout ys-layout" data-ys-host><div class="product-title"><h1>${esc(product.name)}</h1><span class="place">${esc(product.place)}</span><span class="price">${esc(selectedPrice)}</span><p class="ys-lead">${digital?(this.campaignGerman()?'Dein Berliner Zuhause als JPG und PDF. Kein Versand.':'Your Berlin home as a JPG and PDF. Nothing is shipped.'):(this.campaignGerman()?'Gib die Adresse deines Zuhauses ein, heute oder von früher, und sieh es kostenlos von oben, um 1928 und heute. Als Poster bestellen kannst du es, musst du aber nicht.':'The home you live in now, or one you left years ago, seen from above in 1928 and today.')}</p></div><div class="ys-search-slot" data-ys-slot="search"></div><div class="gallery ys-gallery" data-ys-slot="visual"></div><div class="buy-box ys-buy"><p class="spec">${esc(product.typeLine)}</p><p class="bw-start-line bw-raw">${this.campaignGerman()?'Als Poster, gerahmt, auf Leinwand oder als Datei. Das wählst du nach der Adresse.':'As a poster, framed, on canvas or as a file. You choose after your address.'}</p><div data-ys-slot="form"></div><p class="ys-why" data-ys-why role="status"></p><div class="buy-row no-qty"><button class="primary" data-action="ys-add" data-ys-add disabled>Add to cart</button></div>${this.ysMultiLineHtml()}${this.ysMultiHtml()}<p class="ys-hint" data-ys-mounted-saving hidden>Framed and canvas prints do not count towards the multi-print saving.</p>${this.ysMod.trustHtml?.()||''}${this.giftEntry()}<div class="ys-pay"><span>Secure card checkout</span>${cardChips()}</div><p class="ys-mounted-spec" data-ys-mounted-spec hidden></p><p class="delivery">Arrives in 3 to 5 working days in Germany, 4 to 9 elsewhere. Frame not included.</p><p class="ys-hint" data-ys-mounted-christmas hidden>${esc(this.ysMod.MOUNTED_CHRISTMAS)}</p><p class="ys-legalline" data-ys-legal="poster">${YS_LEGALLINE.poster} <button type="button" class="link" data-action="show-legal" aria-label="Withdrawal notice and terms">Terms</button></p><p class="ys-legalline" data-ys-legal="digital" hidden>${YS_LEGALLINE.digital} <button type="button" class="link" data-action="show-legal" aria-label="Withdrawal notice and terms">Terms</button></p><div class="ys-maker"><img src="${esc(asset('assets/yusuf-maker.jpg'))}" alt="Yusuf, the guide behind Walk of Berlin, at the Humboldt Forum" width="56" height="56" loading="lazy"><p>Made by me, Yusuf, from Berlin's own aerial photos. <a href="https://walkofberlin.com/reviews" target="_blank" rel="noopener">What my guests say</a></p></div></div><div class="product-info"><section class="story" data-ys-legal="poster" ${digital?'hidden':''}><h2>The story behind this print</h2><div>${safeHtml(story)}</div></section><section class="story" data-ys-legal="digital" ${digital?'':'hidden'}><h2>About this digital file</h2><div>${safeHtml(digitalStory)}</div></section>${this.realPrintPhotos(product,digital)}<section class="ys-faq"><h2>Questions</h2>${YS_FAQ.map(([q,a])=>`<details><summary>${esc(q)}</summary><div class="details-body"><p>${esc(a)}</p></div></details>`).join('')}<p class="ys-contact">Something else? Write to <a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a>. I reply within a day.</p></section><section class="disclosures"><details class="delivery-returns"><summary>Delivery &amp; returns</summary><div class="details-body"><p data-ys-shipping>Printed poster: made to order from your address and printed for you. Free delivery to Germany (usually 3 to 5 working days), most of the EU and the United States (4 to 7), and Bulgaria, Estonia, Finland, Greece, Ireland, Latvia, Lithuania, Portugal and Romania (6 to 9).</p><p data-ys-mounted-spec hidden></p><p class="delivery" data-ys-mounted-delivery hidden>${esc(this.ysMod.MOUNTED_DELIVERY)}</p><p>Digital file: made from your spot and sent by email within 24 hours, nothing is shipped.</p><p>The Store Terms and the Withdrawal notices are linked on this page.</p>${this.guaranteeNotice()}</div></details><p class="ys-attr">Address search by <a href="https://photon.komoot.io" target="_blank" rel="noopener noreferrer">Photon</a> and <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>. Aerial photographs: Geoportal Berlin, dl-de/zero-2.0.</p></section></div></section><details class="legal-foot" data-ys-legalfoot><summary>Withdrawal notice, terms and legal information</summary><div class="legal-foot-body"><div class="line-legal" data-line-legal="personalised" data-ys-legal="poster"><strong>Personalised physical product</strong>${NOTICE_PERSONALISED.map(t=>`<p>${esc(t)}</p>`).join('')}</div><div class="line-legal" data-line-legal="digital" data-ys-legal="digital" hidden><strong>Personalised digital file</strong><p>${esc(NOTICE_YS_DIGITAL)}</p></div><p class="guarantee-line">Damaged or misprinted? You’re covered by EU consumer law. <button type="button" class="link" data-action="show-guarantee">See the official notice</button></p>${this.legalLinks()}${this.withdrawButton()}</div></details></div>`;
    }
    // "Your West Berlin Street in 1979" (May 1979): one address, four formats, in its
    // own words (TEXT_1979 in street-configurator-1979.js, English and German), with the two coverage questions first in the FAQ and the sources link in the credit line.
    ysProduct1979(product,native) {
      const de=this.campaignGerman(),t=this.ysMod.textFor(de),link=de?YS1979.page1928.de:YS1979.page1928.en;
      const digital=this.ys?this.ysMod.ysDigital(this.ys):this.productAlias()?.format==='digital',digitalNative=this.ysDigitalNative();
      const selectedPrice=digital&&digitalNative?money(digitalNative.native.currency,digitalNative.price):product.priceLabel;
      const story=product.storyHtml||(product.descriptionOverride?product.description:native?.description||product.description);
      const digitalStory=product.storyHtmlDigital||digitalNative?.native.description||'<p>Made from your spot and sent by email within 24 hours. Nothing is shipped.</p>';
      const faq=t.faq.map(item=>{const row=item.shared?YS_FAQ.find(entry=>entry[0]===item.shared):null;return row?[esc(row[0]),esc(row[1])]:[esc(item.q),item.a(link)];});
      const roomGallery=(photos,format,hidden)=>{
        if(!photos?.length)return '';
        const title=de?'Dein Druck an der Wand':'Your print on the wall';
        const example=de?'Beispielräume. Dein Druck zeigt die von dir gewählte Adresse.':'Example rooms. Your print shows the address you choose.';
        const frameNote=format==='poster'?(de?' Der Rahmen ist nicht enthalten.':' Frame not included.'):'';
        return `<section class="p12-real-print" data-ys-story="${format}" ${hidden?'hidden':''}><h2>${title}</h2><p>${example}${frameNote}</p><div class="p12-real-photos">${photos.map(item=>`<figure><img src="${esc(this.productMedia(item.image))}" alt="${esc(item.alt)}" width="1254" height="1254" loading="lazy" decoding="async"></figure>`).join('')}</div></section>`;
      };
      const framedPhotos=this.ysMountedNative('framed')?this.model.products.find(row=>row.id==='ys1979-framed')?.gallery:null;
      const attr=t.attr({photon:'https://photon.komoot.io',osm:'https://www.openstreetmap.org/copyright',sources:YS1979.sources});
      return `<div class="wrap ys-wrap ys-wrap-1979"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="${esc(this.storeHref())}">Store</a> / ${esc(de?t.name:product.name)}</nav><section class="product-layout ys-layout" data-ys-host><div class="product-title"><h1>${esc(de?t.name:product.name)}</h1><span class="place">${esc(de?t.place:product.place)}</span><span class="price">${esc(selectedPrice)}</span><p class="ys-lead">${esc(digital?t.leadDigital:t.lead)}</p></div><div class="ys-search-slot" data-ys-slot="search"></div><div class="gallery ys-gallery" data-ys-slot="visual"></div><div class="buy-box ys-buy"><p class="spec">${esc(product.typeLine)}</p><div data-ys-slot="form"></div><p class="ys-why" data-ys-why role="status"></p><div class="buy-row no-qty"><button class="primary" data-action="ys-add" data-ys-add disabled>Add to cart</button></div>${this.ysMultiLineHtml()}${this.ysMod.trustHtml?.()||''}<div class="ys-pay"><span>Secure card checkout</span>${cardChips()}</div><p class="delivery">Arrives in 3 to 5 working days in Germany, 4 to 9 elsewhere. Frame not included.</p><p class="ys-legalline" data-ys-legal="poster">${YS_LEGALLINE.poster} <button type="button" class="link" data-action="show-legal" aria-label="Withdrawal notice and terms">Terms</button></p><p class="ys-legalline" data-ys-legal="digital" hidden>${YS_LEGALLINE.digital} <button type="button" class="link" data-action="show-legal" aria-label="Withdrawal notice and terms">Terms</button></p><div class="ys-maker"><img src="${esc(asset('assets/yusuf-maker.jpg'))}" alt="Yusuf, the guide behind Walk of Berlin, at the Humboldt Forum" width="56" height="56" loading="lazy"><p>Made by me, Yusuf, from Berlin's own aerial photos. <a href="https://walkofberlin.com/reviews" target="_blank" rel="noopener">What my guests say</a></p></div></div><div class="product-info"><section class="story" data-ys-story="poster" data-ys-legal="poster" ${digital?'hidden':''}><h2>The story behind this print</h2><div>${safeHtml(story)}</div></section>${['framed','canvas'].map(format=>{const wall=this.ysMountedNative(format);return wall?`<section class="story" data-ys-story="${format}" hidden><h2>The story behind this print</h2><div>${safeHtml(de?t.wallStory[format]:wall.description||t.wallStory[format])}</div></section>`:'';}).join('')}<section class="story" data-ys-legal="digital" ${digital?'':'hidden'}><h2>About this digital file</h2><div>${safeHtml(digitalStory)}</div></section>${roomGallery(product.gallery,'poster',digital)}<section class="ys-faq"><h2>Questions</h2>${faq.map(([question,answer])=>`<details><summary>${question}</summary><div class="details-body"><p>${answer}</p></div></details>`).join('')}<p class="ys-contact">Something else? Write to <a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a>. I reply within a day.</p></section><section class="disclosures">${roomGallery(framedPhotos,'framed',true)}<details class="delivery-returns"><summary>Delivery &amp; returns</summary><div class="details-body"><p data-ys-shipping>Printed poster: made to order from your address and printed for you. Free delivery to Germany (usually 3 to 5 working days), most of the EU and the United States (4 to 7), and Bulgaria, Estonia, Finland, Greece, Ireland, Latvia, Lithuania, Portugal and Romania (6 to 9).</p><p data-ys-mounted-delivery hidden>${esc(this.ysMod.MOUNTED_DELIVERY)}</p><p>Digital file: made from your spot and sent by email within 24 hours, nothing is shipped.</p><p>The Store Terms and the Withdrawal notices are linked on this page.</p>${this.guaranteeNotice()}</div></details><p data-ys-mounted-christmas hidden>${esc(this.ysMod.MOUNTED_CHRISTMAS)}</p><p class="ys-attr">${attr}</p></section></div></section><details class="legal-foot" data-ys-legalfoot><summary>Withdrawal notice, terms and legal information</summary><div class="legal-foot-body"><div class="line-legal" data-line-legal="personalised" data-ys-legal="poster"><strong>Personalised physical product</strong>${NOTICE_PERSONALISED.map(t=>`<p>${esc(t)}</p>`).join('')}</div><div class="line-legal" data-line-legal="digital" data-ys-legal="digital" hidden><strong>Personalised digital file</strong><p>${esc(NOTICE_YS_DIGITAL)}</p></div><p class="guarantee-line">Damaged or misprinted? You’re covered by EU consumer law. <button type="button" class="link" data-action="show-guarantee">See the official notice</button></p>${this.legalLinks()}${this.withdrawButton()}</div></details></div>`;
    }
    // "What These Walls Have Seen" / "Wenn Wände reden könnten" (30 Nov 2026, nothing live): one address, two formats (poster, digital file), the words in TEXT_HOUSE of street-configurator-house.js.
    ysProductHouse(product,native) {
      const de=this.campaignGerman(),t=this.ysMod.textFor(de),link=de?YSHOUSE.page1928.de:YSHOUSE.page1928.en;
      const digital=this.ys?this.ysMod.ysDigital(this.ys):false,digitalNative=this.ysDigitalNative();
      const selectedPrice=digital&&digitalNative?money(digitalNative.native.currency,digitalNative.price):product.priceLabel;
      const story=product.storyHtml||(product.descriptionOverride?product.description:native?.description||product.description);
      const digitalStory=product.storyHtmlDigital||digitalNative?.native.description||'<p>Made from your spot and sent by email within 24 hours. Nothing is shipped.</p>';
      const faq=t.faq.map(item=>{const row=item.shared?YS_FAQ.find(entry=>entry[0]===item.shared):null;return row?[esc(row[0]),esc(row[1])]:[esc(item.q),item.a(link)];});
      const attr=t.attr({photon:'https://photon.komoot.io',osm:'https://www.openstreetmap.org/copyright',sources:YSHOUSE.sources});
      return `<div class="wrap ys-wrap ys-wrap-house"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="${esc(this.storeHref())}">Store</a> / ${esc(t.name)}</nav><section class="product-layout ys-layout" data-ys-host><div class="product-title"><h1>${esc(t.name)}</h1><span class="place">${esc(t.place)}</span><span class="price">${esc(selectedPrice)}</span><p class="ys-lead">${esc(digital?t.leadDigital:t.lead)}</p></div><div class="ys-search-slot" data-ys-slot="search"></div><div class="gallery ys-gallery" data-ys-slot="visual"></div><div class="buy-box ys-buy"><p class="spec">${esc(product.typeLine)}</p><div data-ys-slot="form"></div><p class="ys-why" data-ys-why role="status"></p><div class="buy-row no-qty"><button class="primary" data-action="ys-add" data-ys-add disabled>Add to cart</button></div>${this.ysMultiLineHtml()}${this.ysMod.trustHtml?.()||''}<div class="ys-pay"><span>Secure card checkout</span>${cardChips()}</div><p class="delivery">Arrives in 3 to 5 working days in Germany, 4 to 9 elsewhere. Frame not included.</p><p class="ys-legalline" data-ys-legal="poster">${YS_LEGALLINE.poster} <button type="button" class="link" data-action="show-legal" aria-label="Withdrawal notice and terms">Terms</button></p><p class="ys-legalline" data-ys-legal="digital" hidden>${YS_LEGALLINE.digital} <button type="button" class="link" data-action="show-legal" aria-label="Withdrawal notice and terms">Terms</button></p><div class="ys-maker"><img src="${esc(asset('assets/yusuf-maker.jpg'))}" alt="Yusuf, the guide behind Walk of Berlin, at the Humboldt Forum" width="56" height="56" loading="lazy"><p>Made by me, Yusuf, from Berlin's own aerial photos and old maps. <a href="https://walkofberlin.com/reviews" target="_blank" rel="noopener">What my guests say</a></p></div></div><div class="product-info"><section class="story" data-ys-legal="poster" ${digital?'hidden':''}><h2>The story behind this print</h2><div>${safeHtml(story)}</div></section><section class="story" data-ys-legal="digital" ${digital?'':'hidden'}><h2>About this digital file</h2><div>${safeHtml(digitalStory)}</div></section><section class="ys-faq"><h2>Questions</h2>${faq.map(([question,answer])=>`<details><summary>${question}</summary><div class="details-body"><p>${answer}</p></div></details>`).join('')}<p class="ys-contact">Something else? Write to <a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a>. I reply within a day.</p></section><section class="disclosures"><details class="delivery-returns"><summary>Delivery &amp; returns</summary><div class="details-body"><p data-ys-shipping>Printed poster: made to order from your address and printed for you. Free delivery to Germany (usually 3 to 5 working days), most of the EU and the United States (4 to 7), and Bulgaria, Estonia, Finland, Greece, Ireland, Latvia, Lithuania, Portugal and Romania (6 to 9).</p><p>Digital file: made from your spot and sent by email within 24 hours, nothing is shipped.</p><p>The Store Terms and the Withdrawal notices are linked on this page.</p>${this.guaranteeNotice()}</div></details><p class="ys-attr">${attr}</p></section></div></section><details class="legal-foot" data-ys-legalfoot><summary>Withdrawal notice, terms and legal information</summary><div class="legal-foot-body"><div class="line-legal" data-line-legal="personalised" data-ys-legal="poster"><strong>Personalised physical product</strong>${NOTICE_PERSONALISED.map(t=>`<p>${esc(t)}</p>`).join('')}</div><div class="line-legal" data-line-legal="digital" data-ys-legal="digital" hidden><strong>Personalised digital file</strong><p>${esc(NOTICE_YS_DIGITAL)}</p></div><p class="guarantee-line">Damaged or misprinted? You’re covered by EU consumer law. <button type="button" class="link" data-action="show-guarantee">See the official notice</button></p>${this.legalLinks()}${this.withdrawButton()}</div></details></div>`;
    }
    // The house designer's own mount: its API object (busy, track, prices from the catalogue read) and the module's mountConfigurator. The counts go to funnel.js houseStep (identifier-free, under the page path).
    mountYsHouse() {
      const host=this.shadowRoot.querySelector('[data-ys-host]');if(!host||!this.ysMod)return;
      this.ys=this.ys||{};if(this.ysEntryProductId!==this.context.productId){this.ysEntryProductId=this.context.productId;this.ys.format=this.productAlias()?.format==='digital'?'digital':'poster';}
      this.ysApi=this.ysApi||{busy:()=>this.busy||this.uncertain,track:step=>{try{this.funnel?.houseStep?.(step,YSHOUSE);}catch(e){}}};
      this.ysApi.variants=!!this.catalogue?.products?.find(row=>row.productId===this.ysMod.YS_PRODUCT_ID)?.requiresOptions;
      const digital=this.ysDigitalNative();this.ysApi.digital=!!digital;this.ysApi.digitalPrice=digital?.price??null;
      this.ysApi.framed=false;this.ysApi.canvas=false;this.ysApi.aluminium=false;this.ysApi.acrylic=false;this.ysApi.wallBoardsEnabled=false;
      this.ysApi.dry=!!YSHOUSE.dry;   // (not written as a comparison: the publisher's secret scan read "api...=...===true" as a key, 1979 incident of 22 Nov)
      this.ysApi.variantPrice=state=>this.ysVariant(state)?.price??this.ysMod.ysPrice(state);
      this.ysApi.priceHtml=(amount,state)=>{const id=this.ysMod.ysProductId(state),isDigital=this.ysMod.ysDigital(state);return this.campaignPrice({source:'wix',currency:'EUR',wixProductId:id,priceCents:Math.round(amount*100)},amount,isDigital?null:this.ysMod.ysChoices(state));};
      this.ysApi.remount=()=>this.render();
      this.ysApi.price1928=this.ys1928MinPrice();
      this.ysApi.refreshBuyBar=this.onCartViewport;
      this.ysApi.flowOn=this.ysFlowOn();this.ysApi.flowKind=this.bwFlowKind?.()||'';this.ysApi.flowSync=()=>this.bwFlowSync?.();this.ysApi.flowTeardown=()=>this.bwFlowTeardown?.();this.ysApi.flowChanged=()=>requestAnimationFrame(()=>{try{this.deAssistantViewport?.();this.onCartViewport?.();}catch(e){}});   // the phone flow of the house page (10 Dec 2026, design2.js)
      this.ysMod.mountConfigurator(host,this.ys,this.ysApi);
      this.ysFocusSearch(host);
      if(this.cartRedirect===true)queueMicrotask(()=>{host.querySelectorAll('[data-ys-add],[data-ys-quickadd]').forEach(b=>{b.textContent='Added. Opening your cart…';b.disabled=true;});});
    }
    // After "Yes, add to cart" on the 1928 page the customer goes straight to the cart page (27 Oct 2026, Yusuf: the side cart and the cart page asked for the same step twice).
    // The cart page is where the delivery country and postal code are entered and the quote is made, which the native checkout call needs (the bridge refuses a checkout
    // without a READY quote), so there is no safe shortcut past it. The funnel count for the add has already fired. If the add result is uncertain, or the page does not
    // navigate within 4 s, the side cart opens as before.
    afterYsAdd(gift=false,intent='') {
      const openDrawer=()=>{const dialog=this.shadowRoot.querySelector('dialog.drawer');if(this.revealed&&dialog&&!dialog.open){dialog.showModal();dialog.querySelector('[data-action="close-drawer"]')?.focus();}};
      if(!this.revealed||this.uncertain||this.error){openDrawer();return;}
      this.cartRedirect=gift?'gift':true;if(gift)this.render();else this.mountYs();
      clearTimeout(this.cartRedirectTimer);
      this.cartRedirectTimer=setTimeout(()=>{try{location.assign(intent==='other'?this.ysCopyOtherHref():cartPageUrl(this.campaignGerman()));}catch(e){}},300);   // "Another address" (one-more-copy.js): the print is in the cart, the same page opens again with an empty search and the same options
      setTimeout(()=>{
        if(!this.isConnected||!this.cartRedirect)return;
        if(this.cartRedirect===true && this.ysMod1928 && this.ysMod===this.ysMod1928 && this.ys && !(Number(this.ys.homesCount)>1))this.ys.seen=false;
        this.cartRedirect=false;this.render();openDrawer();
      },4500);
    }
    // Funnel measurement (funnel.js); a failure there never touches the shop.
    measure(name,...args){try{this.funnel?.[name]?.(...args);}catch(e){}}
    mountCalendar() {
      this.calendarCleanup?.();this.calendarCleanup=null;
      const host=this.shadowRoot.querySelector('[data-calendar-host]');if(!host||!this.calendarMod)return;
      this.calendarState=this.calendarState||{};
      this.calendarCleanup=this.calendarMod.mountCalendar(host,this.calendarState,{german:this.campaignGerman(),asset,busy:()=>this.busy||this.uncertain,
        available:()=>this.catalogue?.products?.some(p=>p.productId===this.calendarMod.CALENDAR_ID&&p.visible!==false&&p.inStock===true),
        track:(step,details)=>this.measure('calendarStep',step,details),
        add:async fields=>{if(!this.calendarMod.calendarReady(this.calendarState))throw Error('TAKVIM_HAZIR_DEGIL');if(this.busy||this.uncertain)throw Error('TAKVIM_BEKLIYOR');this.busy=true;try{await this.request('add',{productId:this.calendarMod.CALENDAR_ID,quantity:1,customTextFields:fields});this.measure('calendarStep','calendar-add');this.measure('added',this.model?.products?.find?.(p=>p.wixProductId===this.calendarMod.CALENDAR_ID)||{wixProductId:this.calendarMod.CALENDAR_ID,name:'Dein Berlin 2027',priceCents:3990,currency:'EUR'},1);this.calendarState.added=true;this.notice='Added to your cart';}catch(error){this.error=error.message;throw error;}finally{this.busy=false;this.render();}}
      });
    }
    signPhotos(product) {
      return (product?.gallery || []).map(({image, alt}) => ({src:this.productMedia(image), alt}));
    }
    mountSign() {
      this.signCleanup?.();this.signCleanup=null;
      const host=this.shadowRoot.querySelector('[data-sign-host]');if(!host||!this.signMod)return;
      this.signState=this.signState||this.signMod.signStart?.()||{};   // 26 Dec 2026: a name typed in the Personalised shop is already on the sign
      const signProduct=this.model?.products?.find(p=>p.wixProductId===this.signMod.SIGN_ID);
      this.signCleanup=this.signMod.mountSign(host,this.signState,{german:this.campaignGerman(),photos:this.signPhotos(signProduct),busy:()=>this.busy||this.uncertain,
        available:()=>this.catalogue?.products?.some(p=>p.productId===this.signMod.SIGN_ID&&p.visible!==false&&p.inStock===true),
        track:(step,details)=>this.measure('signStep',step,details),
        add:async fields=>{if(this.busy||this.uncertain)throw Error('SCHILD_BEKLIYOR');this.busy=true;try{await this.request('add',{productId:this.signMod.SIGN_ID,quantity:1,customTextFields:fields});this.measure('added',this.model?.products?.find?.(p=>p.wixProductId===this.signMod.SIGN_ID)||{wixProductId:this.signMod.SIGN_ID,name:'Berlin street sign',priceCents:6490,currency:'EUR'},1);this.notice='Added to your cart';}catch(error){this.error=error.message;throw error;}finally{this.busy=false;this.render();}}
      });
    }
    mountYs() {
      if(this.ysIsHouse?.()){this.mountYsHouse();return;}
      const host=this.shadowRoot.querySelector('[data-ys-host]');if(!host||!this.ysMod)return;
      this.ys=this.ys||{};if(this.ysEntryProductId!==this.context.productId){this.ysEntryProductId=this.context.productId;this.ys.format=this.productAlias()?.format||'poster';this.ysApplyPreset();}const p1979=this.ysIs1979();this.ysApi=this.ysApi||{sample:this.productMedia(p1979?'ys1979-sample.jpg':this.campaignGerman()?'ys-sample-de.jpg':'ys-sample.jpg'),busy:()=>this.busy||this.uncertain,track:step=>{try{if(p1979)this.funnel?.ysStep(step,YS1979);else{this.funnel?.ysStep(step);}}catch(e){}}};
      this.ysApi.addressListEnabled=!p1979;
      // A chosen address ends the typing handoff. Its spare input must not reclaim the keyboard.
      this.ysApi.finishAddressPick = () => { if (ysKeep.want) ysKeep.left(); };
      this.ysApi.reviewError = () => this.ysReviewCart ? 'verify' : this.error && !this.busy ? 'retry' : '';
      this.ysApi.cartPage = () => cartPageUrl(this.campaignGerman());
      this.ysApi.cartStage = () => this.cartRedirect === true ? 'opening' : this.busy && !this.uncertain ? 'adding' : '';
      this.ysApi.posterTrial=!p1979?this.funnel?.uimPosterArm:null;
      this.ysApi.keepPosterTrial = !p1979 && this.funnel?.uimPosterTrialActive?.() === true;
      this.ysApi.sw=YS_SW;this.ysApi.searchCount=YS_COUNT;this.ysApi.plain1928=!p1979&&!this.productAlias()&&!(Number(this.ys?.homesCount)>1);   // 29 Nov 2026 switches; plain1928 = the plain single-home 1928 page (desktop era panel)
      this.ysSwitches();
      if(!p1979)this.ysWallBoardsSwitch();
      this.ysApi.addressListGerman=this.campaignGerman();
      this.ysApi.variants=!!this.catalogue?.products?.find(row=>row.productId===this.ysMod.YS_PRODUCT_ID)?.requiresOptions;
      const digital=this.ysDigitalNative();this.ysApi.digital=!!digital;this.ysApi.digitalPrice=Number(this.ys.homesCount)>1?this.ysHomesDigitalPrice():(digital?.price??null);
      this.ysApi.framed=!!this.ysMountedNative('framed');this.ysApi.canvas=!!this.ysMountedNative('canvas');
      const wallOn=!p1979&&YS_WALL_SW.enabled===true;
      this.ysApi.wallBoardsEnabled=wallOn;
      this.ysApi.aluminium=wallOn&&!!this.ysMountedNative('aluminium');
      this.ysApi.acrylic=wallOn&&!!this.ysMountedNative('acrylic');
      this.ysApi.wallBoardIds=wallOn?this.ysWallIds():null;
      this.ysApi.wallBoardPrices=wallOn?{aluminium:YS_WALL_SW.cfg?.aluminium?.prices||null,acrylic:YS_WALL_SW.cfg?.acrylic?.prices||null}:null;
      this.ysApi.variantPrice=state=>{if(Number(state.homesCount)>1)return this.ysMod.ysPrice(state);return this.ysVariant(state)?.price??(this.ysMod.ysMounted(state)?null:this.ysMod.ysPrice(state));};
      this.ysApi.priceHtml=(amount,state)=>{if(Number(state.homesCount)>1)return money('EUR',amount);const id=this.ysMod.ysProductId(state,this.ysWallIds()),isDigital=this.ysMod.ysDigital(state);return this.campaignPrice({source:'wix',currency:'EUR',wixProductId:id,priceCents:Math.round(amount*100)},amount,isDigital?null:this.ysMod.ysChoices(state));};
      this.ysApi.remount=()=>this.render();
      this.ysApi.multiPaused=this.bfActive();
      this.ysApi.framedFirst=!p1979&&this.ysFramedFirst();
      this.ysApi.flowOn=this.ysFlowOn();this.ysApi.flowKind=this.bwFlowKind?.()||'';this.ysApi.flowSync=()=>this.bwFlowSync?.();this.ysApi.flowTeardown=()=>this.bwFlowTeardown?.();this.ysApi.flowChanged=()=>requestAnimationFrame(()=>{try{this.deAssistantViewport?.();this.onCartViewport?.();}catch(e){}});   // the phone flow of the plain 1928 page (design2.js)
      this.ysApi.finderPreview=finderPreview;
      this.ysApi.copyOk=()=>!this.bfActive()&&this.cart?.coupon?.kind!=='other'&&this.ysMultiCount()===0;   // "one more copy" row (19 Dec 2026): the saving is paused in a sale window and not given next to another code; with another 1928/1979/house/tree item in the cart two more would be the 15 % tier, so the row's 10 % amount (and the button, 20 Dec) would not match the cart (1979 too since 20 Dec)
      this.ysApi.price1928=p1979?this.ys1928MinPrice():null;
      if(p1979)this.ysApi.refreshBuyBar=this.onCartViewport;
      if (!p1979 && (this.ysApi.queuedPreview || this.ys.previewSuperseded) && !this.busy) {
        // A second mail link is a new form, not a variation of the visitor's old order.
        // Discard the previous personal line, offers, selected size, and early search handoff.
        this.ys = {format:'poster', previewRestoreNotice: !this.ysApi.queuedPreview};
        this.ysTypedCarry = null; this.ysFocusUntil = 0;
        ysKeep.stop();
        if (ysTyped.path === location.pathname) Object.assign(ysTyped, {path:'', value:'', focus:false});
        if (ysTyped.example?.path === location.pathname) ysTyped.example = null;
      }
      this.ysApplySpotLink();
      this.ysMod.mountConfigurator(host,this.ys,this.ysApi);
      // A cart retry can remount just the form after the information rows are in place.
      if(host.dataset.bwCalm==='c')this.bw1928Privacy?.(host);
      this.gzMount?.(host);
      this.ysTakeTyped(host);
      this.ysFocusSearch(host);
      this.ysTakeExample(host);
      if(this.cartRedirect===true)queueMicrotask(()=>{host.querySelectorAll('[data-ys-add],[data-ys-quickadd]').forEach(b=>{b.textContent='Added. Opening your cart…';b.disabled=true;});});
    }
    // Search count line: started as early as the element is on a 1928 or 1979 address (before the page is drawn), once per document. Every answer repaints the lines in the page and in the loading box.
    ysSearchCountStart() {
      if(ysCountAsked||!/^(?:\/de)?\/product-page\/your-(?:west-)?berlin-street-in-19(?:28|79)(?:-|\/|$)/.test(location.pathname))return;
      ysCountAsked=true;
      this.ysFlowEarly();
      const key=/street-in-1979/.test(location.pathname)?'1979':'1928',german=/^\/de(?:\/|$)/.test(location.pathname)||/[?&]lang=de(?:&|$)/.test(location.search);
      const paint=()=>{for(const store of new Set([this,document.querySelector('bw-storefront')])){try{(this.ysMod1928||store?.ysMod1928)?.paintSearchCount?.(store?.shadowRoot,YS_COUNT,key,german);}catch(e){}}};
      this.ysCountPaint=paint;
      dataTools.then(({readStoreJson})=>readStoreJson(asset('data/search-count.json'),{cache:'no-cache'})).then(file=>file?.on===true,()=>false).then(async on=>{
        YS_COUNT.on=on;
        if(on){
          let answer=null;
          try{const response=await fetch('https://app.berlinwalk.com/api/traffic-count?action=searchCount',{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(4000)});
            if(response.ok){const body=await response.json();if(body?.ok===true&&body.flooredCounts&&typeof body.flooredCounts==='object'&&body.flooredSold&&typeof body.flooredSold==='object')answer=body;}}catch(e){}
          YS_COUNT.answer=answer;
        }
        YS_COUNT.done=true;
        paint();
      }).catch(()=>{YS_COUNT.done=true;try{paint();}catch(e){}});
    }
    // The phone flow gate (9 Dec 2026): on for a visitor with ?flow=2 in the address, on for everybody when data/ys-flow.json says {"on": true}, off otherwise; ?flow=0 forces it off (to compare). Read by design2.js and the configurator.
    // The switch file of the phone flow is read as soon as the element is on a street page, before the page is drawn, so the loading box already has the answer when the file is on (one small read, once per document).
    // 10 Dec 2026: the same file carries one value per page: "on" the 1928 page (as before), "y1979" the 1979 page, "house" the house poster; each only a boolean true turns on, a missing or broken file or any other value is off. One small read, on any of the three pages.
    ysFlowEarly() {
      if(ysFlowAsked||!/^(?:\/de)?\/product-page\/(?:your-berlin-street-in-1928-|your-west-berlin-street-in-1979-personalised-aerial-print|what-these-walls-have-seen-personalised-house-print)/.test(location.pathname))return;
      ysFlowAsked=true;
      // Framed first on the 1928 page (data/ys-framed-first.json), asked at the same early moment. A page drawn before this answer is drawn once more, but only while nothing is typed or picked, so nothing changes under the visitor's hands.
      if(/\/your-berlin-street-in-1928-/.test(location.pathname))dataTools.then(({readStoreJson})=>readStoreJson(asset('data/ys-framed-first.json'),{cache:'no-cache'})).then(file=>{YS_SW.framedFirst=file?.on===true;
        if(YS_SW.framedFirst)try{for(const store of new Set([this,document.querySelector('bw-storefront')])){const box=store?.shadowRoot?.querySelector('.surface .ys-layout:not([data-framed-first])'),field=box?.querySelector('[data-ys="q"]');
          if(box&&store.ysFramedFirst?.()&&store.bwFlowActive?.()&&!store.ys?.lat&&field&&!field.value&&store.shadowRoot.activeElement!==field)store.render();}}catch(e){}
      },()=>{});
      dataTools.then(({readStoreJson})=>readStoreJson(asset('data/ys-flow.json'),{cache:'no-cache'})).then(file=>{if(file?.on===true)YS_SW.flow=true;if(file?.y1979===true)YS_SW.flow1979=true;if(file?.house===true)YS_SW.flowHouse=true;
        // The house page has no switch read of its own at mount (ysSwitches runs on the 1928 and 1979 pages): a page that was drawn the old way before this answer arrived is drawn once more.
        try{if(file?.house===true&&this.bwFlowKind?.()==='house'&&this.bwFlowActive?.()&&this.shadowRoot?.querySelector('.surface .ys-layout:not([data-ys-flow])'))this.render();}catch(e){}
      },()=>{});
    }
    ysFlowOn(kind=this.bwFlowKind?.()) {
      if(!kind)return false;
      try{const f=new URLSearchParams(location.search).get('flow');if(f==='0')return false;if(f==='2')return true;}catch(e){}
      return (kind==='1979'?YS_SW.flow1979:kind==='house'?YS_SW.flowHouse:YS_SW.flow)===true;
    }
    // "Framed first" on the 1928 phone page (2 Jan 2027, Yusuf, K312): data/ys-framed-first.json {"on": true} for everybody, ?framed=1 for one visitor, ?framed=0 forces it off. Off when the file is missing or says anything else.
    ysFramedFirst() {
      try{const f=new URLSearchParams(location.search).get('framed');if(f==='0')return false;if(f==='1')return true;}catch(e){}
      return YS_SW.framedFirst===true;
    }
    ysSwitches() {
      if(ysSwAsked)return;
      ysSwAsked=true;
      const read=name=>dataTools.then(({readStoreJson})=>readStoreJson(asset('data/'+name+'.json'),{cache:'no-cache'})).then(file=>file?.on===true,()=>false);
      const readFlow=()=>dataTools.then(({readStoreJson})=>readStoreJson(asset('data/ys-flow.json'),{cache:'no-cache'})).then(file=>({flow:file?.on===true,flow1979:file?.y1979===true,flowHouse:file?.house===true}),()=>({flow:false,flow1979:false,flowHouse:false}));
      Promise.all([read('mail-1979'),read('era3'),read('addfile'),read('classic-1979'),read('atlas-1928'),readFlow(),read('mail-letter')]).then(([mail1979,era3,addfile,classic1979,atlas1928,flows,letter])=>{
        Object.assign(YS_SW,{mail1979,letter,era3,addfile,classic1979,atlas1928,...flows,known:true});
        // The phone flow (data/ys-flow.json) turned on while a page is already drawn the old way: draw it again once, in the new layout (a visitor who came with ?flow=2 never gets here).
        try{for(const store of new Set([this,document.querySelector('bw-storefront')])){if((flows.flow||flows.flow1979||flows.flowHouse)&&store?.ysFlowOn?.()&&store.bwFlowActive?.()&&store.shadowRoot?.querySelector('.surface .ys-layout:not([data-ys-flow])'))store.render();}}catch(e){}
        for(const store of new Set([this,document.querySelector('bw-storefront')])){for(const api of [store?.ysApi1928,store?.ysApi1979]){try{api?.swPaint?.();}catch(e){}}}
      });
    }
    ysWallBoardsSwitch() {
      if(ysWallSwAsked)return;
      ysWallSwAsked=true;
      dataTools.then(({readStoreJson})=>readStoreJson(asset('data/wall-boards-1928.json'),{cache:'no-cache'})).then(file=>{
        const on=file?.enabled===true;
        const changed=on&&YS_WALL_SW.enabled!==true;
        YS_WALL_SW.enabled=on;YS_WALL_SW.cfg=on?{enabled:true,aluminium:file.aluminium||null,acrylic:file.acrylic||null}:null;
        if(changed){try{for(const store of new Set([this,document.querySelector('bw-storefront')])){if(store?.context?.mode==='cart'||(!store?.ysIs1979?.()&&!store?.ysIsHouse?.()&&store?.context?.mode==='product'&&store.productViewId?.()===(store?.ysMod?.YS_PRODUCT_ID||'8aaf5412-7f21-42c7-acfb-85dd8417d68c'))){store.syncConfiguredGuard?.();store.render();store.signalReady?.();}}}catch(e){}}
      },()=>{YS_WALL_SW.enabled=false;YS_WALL_SW.cfg=null;});
    }
    // The digital file to add next to the print (the confirm-step box of 29 Nov 2026, street-configurator.js addFileWanted): its product id, or '' when the box is not ticked or cannot be offered.
    ysAddFileId() {
      try{const m=this.ysMod;return m?.addFileWanted?.(this.ys,this.ysApi)?m.ysProductId({...this.ys,format:'digital'}):'';}catch(e){return '';}
    }
    // "More from the shop": same group first, then same kind (digital or print), then the rest; the original order is kept inside each rank.
    related(product) {
      const kind=item=>isDigital(item)?'digital':'print',rank=item=>product.group&&item.group===product.group?0:kind(item)===kind(product)?1:2;
      return this.model.products.map((item,index)=>({item,index})).filter(({item})=>item.id!==product.id&&item.fulfilment.cartEligible).sort((a,b)=>rank(a.item)-rank(b.item)||a.index-b.index).slice(0,2).map(({item})=>item);
    }
    // Cart line values, as the customer should read them. DISPLAY ONLY: line.customText (and what is sent to Wix) is never changed, because the fulfilment script parses
    // "Map point <lat>, <lon> // Title: <T> | Area: <A> // Ref: <r> // Line: <L>" from it. The map point is shown as the rounded coordinates the print carries; the ad Ref stays internal.
    // Anything that does not look like that format is shown as before, field by field.
    ysLineSpec(line,product) {
      if(this.signMod&&line.productId===this.signMod.SIGN_ID)return this.signMod.signSummary(Object.fromEntries((line.customText||[]).map(f=>[f.title,f.value])),this.cartGerman());
      if(line.productId===CALENDAR_PRODUCT_ID)return this.calendarMod?this.calendarMod.calendarSummary(Object.fromEntries((line.customText||[]).map(f=>[f.title,f.value])),this.cartGerman()):'';
      const aluId=this.ysWallBoardId?.('aluminium'),acrId=this.ysWallBoardId?.('acrylic');
      const alu=!!aluId&&line.productId===aluId,acr=!!acrId&&line.productId===acrId;
      const framed=line.productId===this.ysMod?.YS_FRAMED_ID||line.productId===YS1979.framedId,canvas=line.productId===this.ysMod?.YS_CANVAS_ID||line.productId===YS1979.canvasId;
      if(!framed&&!canvas&&!alu&&!acr)return product?.typeLine||line.itemType||'';
      const choices=Object.fromEntries((line.customText||[]).filter(f=>['Size','Frame','Paper'].includes(f.title)).map(f=>[f.title,f.value]));
      return [framed?'Framed print':canvas?'Canvas print':alu?'Alu-Dibond print':'Acrylic glass print',choices.Size,...(framed?[choices.Frame&&choices.Frame+' frame',choices.Paper&&choices.Paper+' paper']:[])].filter(Boolean).join(' · ');
    }
    // House poster cart line (30 Nov 2026): the map text ("Map point ...//Title:X|Area:Y//Line:Z//Lang:de//Res:D1//Ref:...") is never shown raw. DISPLAY ONLY; what goes to Wix is unchanged. The cart page does not load the house module, so this reads the three visible parts itself.
    isHouseLine(line) {return !!YSHOUSE.posterId&&(line.productId===YSHOUSE.posterId||line.productId===YSHOUSE.digitalId);}
    houseLineHtml(line) {
      const f=Object.fromEntries((line.customText||[]).map(x=>[x.title,String(x.value??'')])),d=f['Print details (set by the map)']||'';
      const pick=key=>{const m=new RegExp('(?:^|//|\\|)\\s*'+key+':(.*?)(?=//|\\||$)','i').exec(d);return m?m[1].trim():'';};
      const row=(label,value)=>value?`<p class="meta line-custom"><strong>${label}:</strong> <span class="bw-raw">${esc(value)}</span></p>`:'';
      return row('Your address',f['Address or place in Berlin'])+row('On the print',[pick('Title'),pick('Area')].filter(Boolean).join(' · '))+row('Your words',pick('Line'));
    }
    lineCustom(line) {
      const treeLine=['5c17c7f9-fc58-4004-b499-e6f359e6bab7','af75397e-0108-0800-28ca-ed67356534a8'].includes(line.productId)||(this.presentation||[]).some(row=>row.wixProductId===line.productId&&['berlin-tree-poster','berlin-tree-framed','berlin-tree-digital'].includes(row.id));   // 10 Dec 2026: the unframed print and the digital file lose their card, but a line bought earlier keeps its tree wording
      if(treeLine){
        // 11 Dec 2026: the variant fields Wix adds (Size, Paper, Frame) read German on a German page, the name comes first.
        const de=this.cartGerman(),titles=de?{'Name on the print':'Name auf dem Druck',Size:'Größe',Paper:'Papier',Frame:'Rahmen'}:{},values=de?{'Premium Matte':'Premium matt','Natural wood':'Echtholz, Natur',Black:'Schwarz',White:'Weiß'}:{};
        const match=line.customText?.find(field=>field.title==='Tree match')?.value;
        const details=this.treeCartDetails?.get(match);
        const occasions=de?{wedding:'Hochzeit',together:'Zusammen seit',berlin:'In Berlin seit'}:{wedding:'Wedding',together:'Together since',berlin:'In Berlin since'};
        const extra=[
          [de?'Gestaltung':'Design',/^BT3:[A-Za-z0-9_-]{32}$/.test(match)?(de?'Persönliche Baumkarte. Das Bild ist ein Beispiel. Gedruckt wird dein bestätigter Entwurf.':'Personalised tree map. The image is a sample. I’ll print the design you approved.'):''],
          [de?'Anlass':'Occasion',occasions[details?.occasion]],
          [de?'Straße':'Street',details?.street],
        ].filter(([,value])=>value).map(([label,value])=>`<p class="meta line-custom"><strong>${label}:</strong> <span>${esc(value)}</span></p>`).join('');
        const shown=(line.customText||[]).filter(field=>field.title!=='Tree match').sort((a,b)=>(a.title==='Name on the print'?0:1)-(b.title==='Name on the print'?0:1));
        return shown.map(field=>{const mine=field.title==='Name on the print',value=mine?field.value:(values[field.value]??String(field.value??'').replace(/^(\d+) x (\d+) cm$/,'$1 × $2 cm'));return `<p class="meta line-custom"><strong>${esc(titles[field.title]??field.title)}:</strong> ${mine?`<span class="bw-raw">${esc(value)}</span>`:`<span>${esc(value)}</span>`}</p>`;}).join('')+extra;
      }
      if(this.isHouseLine?.(line))return this.houseLineHtml(line);
      if(this.giftFor?.(line.productId))return this.giftLineHtml(line);
      if(this.signMod&&line.productId===this.signMod.SIGN_ID)return this.signMod.signLineHtml(Object.fromEntries((line.customText||[]).map(f=>[f.title,f.value])),this.cartGerman());
      if(line.productId===CALENDAR_PRODUCT_ID){try{const d=this.calendarMod.decodeCalendar(Object.fromEntries((line.customText||[]).map(f=>[f.title,f.value])));return (d.line?`<p class="meta bw-raw">${esc(d.line)}</p>`:'')+d.places.map((p,i)=>`<p class="meta bw-raw">${esc(this.calendarMod.C.text[d.lang].months[i])}: ${esc(p.title)} · ${esc(p.area)}</p>`).join('');}catch{return '';}}
      if(this.ysMod?.decodeHomes && line.customText?.some(f=>f.title===this.ysMod.HOMES_CONFIG.fields.first)){
        try{const data=this.ysMod.decodeHomes(Object.fromEntries(line.customText.map(f=>[f.title,f.value])));return `<p class="meta line-custom bw-raw"><strong>${esc(data.heading)}</strong></p>`+data.homes.map((h,i)=>`<p class="meta line-custom bw-raw">${i+1}. ${esc(h.title)} · ${esc(h.area)}${h.line?' · '+esc(h.line):''}</p>`).join('');}catch{return '<p class="meta line-custom">Print details need checking.</p>'}
      }
      let optionLabels=null;
      // Translate only parsed 1928 rows, keeping the native variant data intact.
      const germanLabels={Size:'Größe',Paper:'Papier'};
      const fields=line.customText||[],raw=(item,known=this.cartGerman?.()?this.optionDe?.(item):null)=>known?`<p class="meta line-custom"><strong>${esc(known.title)}:</strong> <span class="bw-raw">${esc(known.value)}</span></p>`:`<p class="meta line-custom"><strong>${esc(optionLabels && Object.hasOwn(optionLabels,item.title) ? optionLabels[item.title] : item.title)}:</strong> <span class="bw-raw">${esc(item.title==='Size'&&/^\d+ months$/.test(item.value)&&(/^\/de(?:\/|$)/.test(location.pathname)||this.cartGerman())?item.value.replace(' months',' Monate'):item.value)}</span></p>`;
      const details=fields.find(f=>f.title==='Print details (set by the map)'),address=fields.find(f=>f.title==='Address or place in Berlin');
      const base=this.ysMod1928, parsed=details&&base?.parsePrintDetails(String(details.value));
      // My Line carries the order's source label in a second field; the buyer's cart shows the design number only.
      if(!parsed)return fields.filter(item=>!(line.productId==='958159e0-f5ce-4614-822f-b8615c664a45'&&item.title==='Source')).map(item=>raw(item)).join('');
      const is1979=this.isYs1979Line(line);
      const isMountedLine=line.productId===base?.YS_FRAMED_ID||line.productId===base?.YS_CANVAS_ID||(!!this.ysWallBoardId?.('aluminium')&&line.productId===this.ysWallBoardId('aluminium'))||(!!this.ysWallBoardId?.('acrylic')&&line.productId===this.ysWallBoardId('acrylic'))||(typeof YS1979!=='undefined'&&(line.productId===YS1979.framedId||line.productId===YS1979.canvasId));
      if(!is1979&&this.cartGerman?.())optionLabels=germanLabels;
      if(is1979&&!this.ysMod1979&&!this.ysLoad1979){
        this.ensureYs1979(false,true).then(()=>{if(this.isConnected)this.render();},()=>{});
      }
      const optionModule=is1979?this.ysMod1979:base;
      const coords=base.coordsText(parsed.lat,parsed.lon);
      const names=optionModule?.optionNames(parsed,false);
      const row=(label,value,mine=true)=>`<p class="meta line-custom"><strong>${label}:</strong> ${mine?`<span class="bw-raw">${esc(value)}</span>`:`<span>${esc(value)}</span>`}</p>`;   // mine: the customer's own text, never translated
      const displayField=item=>{if(!isMountedLine&&item.title==='Paper'&&base?.ysPaperLabel&&Object.hasOwn(base.YS_PAPER_ALIASES||{},item.value))return row(optionLabels?.Paper||'Paper',base.ysPaperLabel(item.value,this.cartGerman?.()),false);return raw(item);};
      const place=[parsed.title,parsed.area].filter(Boolean).join(' · ');
      return (address?row('Your address',address.value):'')+row('On the print',`${place} · ${coords}`)+(names?(parsed.design&&names.design?row('Design',names.design,false):'')+row('Layout',names.layout,false)+row('Colour',names.colour,false):'')+(parsed.line?row('Your words',parsed.line):'')+fields.filter(f=>f!==details&&f!==address).map(displayField).join('');
    }
    // ---- 1928 multi-buy: count, titles, progress line, "+ Add another address" (9 Nov 2026) ----
    ysMultiLines() {return (this.cart?.lines||[]).filter(line=>YS_1928_IDS.includes(line.productId));}   // the 1928 lines only: titles, "+ Add another address" and the Homes print belong to the 1928 page
    ysMultiCount() {return (this.cart?.lines||[]).filter(line=>YS_MULTI_IDS.includes(line.productId)).reduce((n,line)=>n+(Number.isSafeInteger(line.quantity)&&line.quantity>0?line.quantity:1),0);}
    ysLineData(line) {
      const fields=Object.fromEntries((line?.customText||[]).map(f=>[f.title,f.value]));
      try{if(this.ysMod?.decodeHomes&&fields[this.ysMod.HOMES_CONFIG?.fields?.first]){const d=this.ysMod.decodeHomes(fields);return {titles:d.homes.map(h=>h.title),colour:d.colour,lang:d.lang==='de'?'de':'en',homes:true};}}catch(e){return {titles:[]};}
      const value=String(fields['Print details (set by the map)']||''),p=this.ysMod?.parsePrintDetails?.(value);
      return p?{titles:[p.title],layout:p.layout,colour:p.colour,design:p.design,lang:/(?:^|\/\/)\s*Lang:\s*de\b/i.test(value)?'de':'en'}:{titles:[]};
    }
    ysMultiTitles() {const out=[];for(const line of this.ysMultiLines())for(const t of this.ysLineData(line).titles||[]){const name=ysPlaceName(t);if(name&&!out.includes(name))out.push(name);}return out;}
    // Same format, size, paper, colour and layout as the newest 1928 line. Layout and colour come from that line; size and paper (not in the cart data) from the
    // choice the 1928 page kept for this tab when it added the line (sessionStorage "bwYsLastChoice": format, size, paper only, no address).
    ysAddAnotherHref() {
      const line=this.ysMultiLines().at(-1),data=this.ysLineData(line),q=new URLSearchParams({more:'1'}),format=YS_MULTI_DIGITAL.includes(line?.productId)?'digital':'poster';
      q.set('f',format);
      let kept=null;try{kept=JSON.parse(sessionStorage.getItem('bwYsLastChoice')||'null');}catch(e){}
      if(format==='poster'&&kept&&kept.f==='poster'&&Date.now()-Number(kept.at)<864e5){const size=Object.keys(YS_MULTI_SIZES).find(k=>YS_MULTI_SIZES[k]===kept.size);if(size)q.set('size',size);if(typeof kept.paper==='string'&&kept.paper.length<40)q.set('paper',this.ysMod?.normalizePaper?this.ysMod.normalizePaper(kept.paper):kept.paper);}
      for(const k of ['colour','layout','design'])if(/^[a-z0-9-]{1,24}$/.test(data[k]||''))q.set(k,data[k]);
      if(data.lang==='de'||this.cartGerman())q.set('lang','de');
      return YS_MULTI_PAGE+'?'+q.toString();
    }
    // "Another address" of the one-more-copy row (19 Dec 2026): this page again with the options of the print that was just added, the way the cart link "+ Add another address" presets them (more=1, option values only, no address or text in the URL).
    ysCopyOtherHref() {
      const s=this.ys||{},mod=this.ysMod,q=new URLSearchParams({more:'1',f:'poster'});
      try{const size=Object.keys(YS_MULTI_SIZES).find(k=>YS_MULTI_SIZES[k]===mod.ysSize(s));if(size)q.set('size',size);const paper=mod.ysPaper(s)?.name;if(typeof paper==='string'&&paper.length<40)q.set('paper',paper);}catch(e){}
      for(const [k,v] of [['layout',s.layout],['colour',s.colour],['design',s.design]])if(/^[a-z0-9-]{1,24}$/.test(v||''))q.set(k,v);
      if(this.campaignGerman())q.set('lang','de');
      return location.pathname+'?'+q.toString();
    }
    ysHomesHref() {const data=this.ysLineData(this.ysMultiLines().at(-1));return YS_MULTI_PAGE+'?homes=2'+(data.lang==='de'||this.cartGerman()?'&lang=de':'');}
    // Under the eligible lines in the cart page and the side cart (10 Dec 2026: 1928, 1979, house and tree prints and files). The progress sentence and the note show for any of them; the two 1928 links only while a 1928 line is in the cart.
    ysMoreHtml() {
      if(this.bfActive())return '';
      const n=this.ysMultiCount();if(!n)return '';
      const other=this.cart?.coupon?.kind==='other',never="Saving with more prints can't be combined with other codes.";
      const top=other?(n>=2?`<p class="ys-more-progress ys-more-other"><span>Your code is used instead of the multi-print saving.</span> <span>${never}</span></p>`:`<p class="ys-more-progress ys-more-other">${never}</p>`):`<p class="ys-more-progress">${esc(ysMultiProgress(n))}</p>`;   // no saving promise while another code is in the cart
      return `<div class="ys-more" data-ys-more>${top}<p class="ys-multi-note">Posters and digital files only. Framed and canvas prints do not count.</p>${this.ysMultiLines().length?`<a class="outline ys-more-add" data-action="ys-add-another" href="${esc(this.ysAddAnotherHref())}">+ Add another address</a><p class="ys-more-homes"><span>Want them on one print?</span> <a href="${esc(this.ysHomesHref())}">Homes print</a> <span>puts 2 or 3 addresses together.</span></p>`:''}</div>`;
    }
    // 1928 page: the multi-buy advantage near the add button, plus what is already in the cart.
    // The saving in one line under the Add to cart button (1 Dec 2026, Yusuf: "Evet, hazırla"; 10 Dec 2026: 10 % / 15 %, and the same line on the 1979, house and tree pages). The box below ("More homes, less each") lives in the closed "Details & paper" accordion, about 1,600 px down on a phone;
    // the cart takes the saving off by itself (coupons + backend). Poster and digital file only (framed and canvas do not count, so the line is hidden there, as the box is), nothing while a sale window pauses the saving.
    ysMultiLineHtml() {
      if(this.bfActive())return '';
      const mounted=this.ys?this.ysMod?.ysMounted?.(this.ys)===true:['framed','canvas'].includes(this.productAlias()?.format)||['aluminium','acrylic'].includes(this.productAlias()?.format);
      return `<p class="ys-multi-line" data-ys-multi-line${mounted?' hidden':''}>2 prints 10% off · 3 or more 15%. Taken off in the cart.</p>`;
    }
    ysMultiHtml() {
      if(this.bfActive())return '';
      const n=this.ysMultiCount(),titles=this.ysMultiTitles(),on=k=>n>=k&&(k===3||n<k+1)?' class="is-on"':'';
      const mixed=this.ysMultiLines().length!==(this.cart?.lines||[]).filter(line=>YS_MULTI_IDS.includes(line.productId)).length;   // a 1979, house or tree print in the cart: the 1928 titles would undercount, so say how many
      const list=titles.length&&!mixed?titles.slice(0,4).join(', ')+(titles.length>4?', …':''):(n===1?'1 print':n+' prints');
      return `<div class="ys-multi" data-ys-multi><p class="ys-multi-head">More homes, less each</p><ul class="ys-multi-tiers"><li${on(2)}><span>2 prints</span><strong>10% off</strong></li><li${on(3)}><span>3 or more</span><strong>15% off</strong></li></ul><p class="ys-multi-note"><span>Mix posters and digital files. The discount comes off automatically.</span> <span>Framed and canvas prints do not count.</span> <span>Can't be combined with other codes.</span></p>${n?`<p class="ys-incart" data-ys-incart><span>In your cart: ${esc(list)}</span><span class="ys-incart-tier">${esc(this.cart?.coupon?.kind==='other'?(n>=2?'Your code is used instead of the multi-print saving.':"Saving with more prints can't be combined with other codes."):ysMultiProgress(n))}</span></p>`:''}</div>`;
    }
    // URL preset from "+ Add another address" (more=1) or the Homes pointer (homes=2|3). Option values only; no address or personal text travels in the URL.
    ysApplyPreset() {
      if(this.ysPresetDone)return;this.ysPresetDone=true;
      let q;try{q=new URLSearchParams(location.search);}catch(e){return;}
      const homes=Number(q.get('homes'));
      if([2,3].includes(homes)&&!this.ys.homesCount){this.ys.homesCount=homes;this.ys.homes=this.ys.homes||[];while(this.ys.homes.length<homes)this.ys.homes.push({});this.ys.activeHome=0;if(!this.ys.heading)this.ys.heading=q.get('lang')==='de'?'UNSERE BERLINER ADRESSEN':'OUR BERLIN HOMES';this.ysFocusUntil=Date.now()+8000;}
      if(q.get('more')!=='1')return;
      const f=q.get('f');if(f==='digital'&&this.ysDigitalNative())this.ys.format='digital';else if(f==='poster')this.ys.format='poster';
      const size=YS_MULTI_SIZES[q.get('size')];if(size)this.ys.size=size;
      const paper=q.get('paper');if(paper&&((this.ysMod.YS_PAPERS||[]).some(p=>p.name===paper)||Object.hasOwn(this.ysMod.YS_PAPER_ALIASES||{},paper)))this.ys.paper=this.ysMod.normalizePaper?this.ysMod.normalizePaper(paper):paper;
      for(const k of ['layout','colour','design']){const v=q.get(k);if(v&&/^[a-z0-9-]{1,24}$/.test(v))this.ys[k]=v;}
      this.ysFocusUntil=Date.now()+8000;
    }
    // The address search gets the focus while the page settles (the storefront may re-render and remount the configurator once the cart arrives).
    ysFocusSearch(host) {
      if(!(this.ysFocusUntil>Date.now())||this.ys?.lat)return;
      const tryFocus=()=>{if(!(this.ysFocusUntil>Date.now())||!host.isConnected||this.ys?.lat)return true;const active=this.shadowRoot.activeElement;if(active&&active.matches?.('input,select,textarea,button')&&!active.matches('[data-ys="q"],[data-yb-q]'))return true;
        const input=host.querySelector('[data-ys="q"]')||host.querySelector('input[type="search"]');if(!input||!input.getClientRects().length)return false;   // the surface is still hidden: try again
        const r=input.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)return false;   // 24 Dec 2026 (Yusuf: the page kept moving by itself while it opened): never scroll here, the first screen holds the box
        if(this.shadowRoot.activeElement!==input)ysKeep.give(input);   // a rebuilt box gives focus back with the cursor at the start: letters typed next landed in front (24 Dec 2026)
        return this.shadowRoot.activeElement===input;};
      tryFocus();[40,300,800,1600,2800,4500,7000].forEach(t=>setTimeout(tryFocus,t));
    }
    cartLineImage(product,line) {
      if(!product&&[TREE_POSTER_ID,TREE_DIGITAL_ID].includes(line.productId)){   // 10 Dec 2026: an unframed tree print or digital file bought before the framed-only release has no card any more; its picture is still drawn from the line's own name and tree
        const own=this.treeLinePicture?.({id:'berlin-tree-poster'},line);
        return own?`<img src="${esc(own.src||'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==')}" alt="${esc(line.name||'')}"${own.wait?` data-tree-thumb="${esc(own.wait)}"`:''}>`:'';
      }
      const wb=!product&&line.productId&&(line.productId===this.ysWallBoardId?.('aluminium')?'aluminium':line.productId===this.ysWallBoardId?.('acrylic')?'acrylic':'');
      if(wb)return `<img src="${esc(this.productMedia('wall-boards-20261221/'+wb+'-front.webp?v=wall-boards-live-20261221-v1'))}" alt="${esc(line.name||(wb==='aluminium'?'Alu-Dibond print front':'Acrylic glass print front'))}">`;
      if(!product)return '';
      const native=this.catalogue?.products?.find(row=>row.productId===product.wixProductId),media=this.layer?.apparelCartMedia(product,line,native);
      if(media)return media.lead?`<img src="${esc(this.productMedia(media.lead.image))}" alt="${esc(media.lead.alt)}">`:'';
      const own=this.treeLinePicture?.(product,line);
      const sample=/^(?:ys|ys1979|yshouse)$/.test(product.id)?`<small class="line-sample bw-raw">${this.campaignGerman?.()?'Beispielbild':'Example picture'}</small>`:'';   // the buyer's own street is on the print, not in this small picture
      return `<img src="${esc(own?.src||this.image(product))}" alt="${esc(product.name)}"${own?.wait?` data-tree-thumb="${esc(own.wait)}"`:''}>${sample}`;
    }
    lines() {
      // Gift vouchers (gift.js) form their own group, whatever Wix says about shipping: nothing is shipped, the code comes by email.
      const isGift=line=>!!this.gift?.isGiftId(line.productId),rest=this.cart.lines.filter(line=>!isGift(line)),offers=this.giftOffersAll();
      return [['Shipped to you',rest.filter(line=>line.shippable===true)],['Download',rest.filter(line=>line.shippable===false)],['Sent by email',this.cart.lines.filter(isGift)],['Delivery type to confirm',rest.filter(line=>line.shippable===null)]].filter(([,lines])=>lines.length).map(([label,lines],gi,all)=>`<section class="cart-group"><h2>${label}</h2>${lines.map(line=>{const product=this.model.products.find(p=>p.wixProductId===line.productId),gift=isGift(line)?this.gift.giftLineInfo(line,offers,this.presentation,asset,nativeImage):null;return `<article class="cart-line"><div class="line-image">${gift?(gift.image?`<img src="${esc(gift.image)}" alt="Gift card">`:''):this.cartLineImage(product,line)}</div><div class="line-main"><h3>${esc(gift?gift.name:product?.name||line.name)}</h3><span class="meta">${esc(gift?gift.typeLine:this.ysLineSpec(line,product))}</span>${gift?`<p class="meta line-custom">${esc(gift.note)}</p>`:this.lineCustom(line)}${this.lineNotice(line)}<div class="line-bottom"><div class="line-controls">${line.editable&&!(line.customText||[]).some(field=>field.title==='Tree match')?this.quantityControl(line.quantity,line.lineItemId):`<span>Quantity: ${line.quantity}</span>`}${line.editable?`<button class="text-button" data-action="remove" data-line="${esc(line.lineItemId)}" ${this.busy||this.uncertain?'disabled':''}>Remove</button>`:''}</div><strong class="price">${line.lineTotal?esc(textMoney(line.lineTotal)):`${esc(textMoney(line.unitPrice))} each`}</strong></div>${!line.editable?'<p class="meta">Manage this item in the original cart.</p>':''}</div></article>`;}).join('')}</section>${lines.some(l=>YS_MULTI_IDS.includes(l.productId))&&!all.slice(gi+1).some(([,ls])=>ls.some(l=>YS_MULTI_IDS.includes(l.productId)))?this.ysMoreHtml():''}`).join('');
    }
    // ---- Cart: address, automatic quote, delivery choice (Yusuf: fewer steps before checkout) ----
    quoteTimer=0;quoting=false;quoteError='';failedKey='';choiceList=null;lastReason='';
    digitalOnly() {return !!this.cart&&this.cart.count>0&&this.cart.hasShippableItems===false;}
    destinationInfo() {return DESTINATIONS.find(item=>item.code===this.destination.country)||null;}
    postalValue() {return String(this.destination.postalCode??'').trim();}
    // 22 Nov 2026 (Yusuf: "hemen uygula"): a cart with something to ship opens on Germany and asks for no postal code. The six listed countries all ship free, the quote bridge
    // (quoteInput in the page code) needs only the two-letter country, and Wix checkout asks for the full address anyway. A postal code the visitor does type is still sent
    // when it is complete; an unfinished one blocks until it is finished or cleared.
    // 24 Nov 2026 (Yusuf: "bunu da değiştirelim o zaman"): a download-only cart works the same way. Its billing-country quote came back READY with the same tax and total with and
    // without a postal code for all six countries (live probe, output/store/digital-cart-postal-20261124/qa/probe-quote-digital.json), so the old "tax check" reason for asking
    // is gone. The one difference stays: a download-only cart gets no default country (guessDestination), because the country is the billing country for tax.
    shippedCart() {return this.cart?.hasShippableItems===true;}
    postalOptional() {return (this.shippedCart()||this.digitalOnly())&&!!this.destinationInfo();}
    postalOk() {const info=this.destinationInfo();if(!info)return false;const value=this.postalValue();return value?info.pattern.test(value):this.postalOptional();}
    destinationReady() {return !!this.cart&&this.cart.hasShippableItems!==null&&this.postalOk();}
    attemptKey() {return JSON.stringify([this.cart?.signature,this.destination.country,this.postalValue()]);}
    // Only the fields the bridge needs are sent; fields hidden from an earlier country never leak into the request.
    quoteInput() {const postal=this.postalValue();return {expectedCartSignature:this.cart.signature,[this.cart.hasShippableItems?'destination':'billingDestination']:{country:this.destination.country,...(postal?{postalCode:postal}:{})},...(this.selection?{selection:this.selection}:{})};}
    // A quote is wanted when the destination is complete, nothing is in flight or locked, no current quote exists and the same attempt has not just failed.
    autoQuoteWanted() {return this.context.mode==='cart'&&this.revealed&&this.cart?.count>0&&this.destinationReady()&&!this.busy&&!this.quoting&&!this.uncertain&&!this.quote&&this.failedKey!==this.attemptKey();}
    queueAutoQuote(immediate=false) {clearTimeout(this.quoteTimer);this.quoteTimer=0;if(!this.autoQuoteWanted())return;this.quoteTimer=setTimeout(()=>{this.quoteTimer=0;this.getQuote();},immediate?0:500);}
    quoteErrorMessage() {return ({BF_COUPON_CONFLICT:'Black Friday prices cannot be combined with a code. Remove the code from your cart, then check delivery again.',INVALID_DESTINATION:'Check your postal code and try again.',BRIDGE_DISABLED:'The shop is temporarily unavailable.',CART_CHANGED:'Your cart changed. Check delivery again.'})[this.quoteError]||(this.digitalOnly()?'Tax could not be checked for this country.':'Delivery could not be checked for this address.');}
    // Plain-words reason shown right above the checkout button while it is disabled. Empty string means checkout is ready.
    checkoutReason(wants,quote) {
      const cart=this.cart,country=this.destination.country;
      if(this.uncertain)return 'Refresh your cart to continue.';
      if(cart.hasShippableItems===null)return 'Open the original cart to continue.';
      if(country==='OTHER')return 'Continue in the original cart for this destination.';
      if(!country)return 'Choose your country to continue.';
      if(!this.postalOk())return this.postalValue()?'Enter your full postal code, or clear the field, to continue.':'Open the original cart to continue.';   // an empty field never blocks a cart of known kind, so the postal sentence needs a typed code
      if(this.quoteError)return this.quoteError==='INVALID_DESTINATION'?'Check your postal code to continue.':'Delivery could not be checked.';
      if(this.quoting||wants)return this.digitalOnly()?'Checking tax…':'Checking delivery…';
      if(this.busy&&!quote)return 'Updating your cart…';
      if(quote?.state==='NO_SHIPPING_AVAILABLE')return 'No delivery method for this address.';
      if(quote?.state==='CHOOSE_SHIPPING')return 'Choose a delivery method to continue.';
      if(quote?.state==='READY')return '';
      return 'Check delivery to continue.';
    }
    // Everything below the address form: delivery choice, READY totals, problem notes and the checkout area. Re-rendered on its own so the address inputs keep focus while a quote loads.
    quoteArea() {
      const cart=this.cart,quote=this.quote&&this.quote.signature===cart.signature?this.quote:null,ready=quote?.state==='READY',wants=this.autoQuoteWanted(),working=this.busy||this.quoting;
      const choices=quote?.choices?.length?quote.choices:(working&&this.choiceList?.signature===cart.signature?this.choiceList.choices:[]);
      const picked=choice=>!!this.selection&&choice.carrierId===this.selection.carrierId&&choice.code===this.selection.code;
      const reason=this.checkoutReason(wants,quote);this.lastReason=reason;
      const idle=!quote&&!working&&!wants&&!this.quoteError&&!this.uncertain&&this.destinationReady();
      const showList=choices.length>1||(choices.length===1&&quote?.state==='CHOOSE_SHIPPING');
      const list=showList?`<div class="quote-choices" role="group" aria-label="Delivery method"><span>Delivery method</span>${choices.map((choice,index)=>`<button class="outline" type="button" data-action="shipping" data-index="${index}" aria-pressed="${picked(choice)}" ${working?'disabled':''}>${picked(choice)?'<span aria-hidden="true">'+BW_CHECK_SVG+'</span> ':''}${esc(choice.title)}</button>`).join('')}</div>`:'';
      const method=!showList&&choices.length===1&&choices[0].title?`<span class="meta">${esc(choices[0].title)}</span>`:'';
      const disc=ready?quoteSaving(quote,cart.subtotal):null;const totals=ready?`<div class="native-cart-bottom">${disc?`<div class="summary-row ys-saving"><span>${disc.label}</span><strong>−${esc(textMoney(disc.amount))}</strong></div>${quote.coupon?.kind==='bw'?(this.bwCartOffer?.()||''):''}`:''}${quote.shipping?`<div class="summary-row"><span>Delivery${method}</span><strong>${esc(textMoney(quote.shipping))}</strong></div>`:''}<div class="summary-row"><span>${disc?.included?'Included tax':'Tax'}</span><strong>${esc(textMoney(quote.tax))}</strong></div><div class="summary-row"><span>Estimated total</span><strong>${esc(textMoney(quote.total))}</strong></div></div>`:'';
      const note=this.quoteError?`<p class="shipping-note">${esc(this.quoteErrorMessage())}</p><div class="quote-actions"><button class="outline" type="button" data-action="retry-quote">Try again</button><button class="text-button" type="button" data-action="native-fallback">Open the original cart</button></div>`
        :quote?.state==='NO_SHIPPING_AVAILABLE'?'<p class="shipping-note">No delivery method was returned for this address. Check the postal code or open the original cart.</p><div class="quote-actions"><button class="text-button" type="button" data-action="native-fallback">Open the original cart</button></div>'
        :idle?`<div class="quote-actions"><button class="outline" type="button" data-action="retry-quote">${this.digitalOnly()?'Check tax':'Check delivery'}</button></div>`:'';
      return `${list}${totals||this.quoteRowsReserved(quote,wants,working)}${note}<div class="cart-phone-note">${this.checkoutNote()}${this.cartGerman()&&!deCart(true)?'<p class="checkout-note">The checkout page is in English.</p>':''}</div><div class="checkout-area">${reason?`<p class="checkout-reason" id="checkout-reason">${esc(reason)}</p>`:''}${this.legalBox()}<button class="primary" data-action="checkout" ${reason?'aria-describedby="checkout-reason"':''} ${!ready||this.busy||this.quoting||this.uncertain?'disabled':''}>Continue to checkout</button>${this.checkoutNote()}${this.cartGerman()&&!deCart(true)?'<p class="checkout-note">The checkout page is in English.</p>':''}<a href="${esc(this.storeHref())}">Continue shopping</a></div>`;
    }
    // The gift card carries add buttons, so the tax note stands right above them; gift.js itself is byte-pinned.
    giftTaxed(html) {return this.d2giftTax?this.d2giftTax(html):html;}
    // Small business (UStG section 19): no VAT is ever added, so the note does not promise a tax to come. In the cart's own language; bw-raw keeps ys-de.js away.
    checkoutNote() {
      const digital=this.digitalOnly();
      return this.cartGerman()?`<p class="checkout-note bw-raw" lang="de">${digital?'':'Der Versand wird an der Kasse bestätigt. '}Als Kleinunternehmer berechne ich nach § 19 UStG keine Umsatzsteuer.</p>`:`<p class="checkout-note">${digital?'':'Final delivery is confirmed in checkout. '}As a small business I charge no German VAT (§ 19 UStG).</p>`;
    }
    shownSubtotal() {const q=this.quote&&this.quote.signature===this.cart?.signature&&this.quote.state==='READY'?this.quote:null;return (q&&quoteSaving(q,this.cart?.subtotal)?.subtotal)||this.cart?.subtotal;}
    // The rows the quote adds (Delivery, Tax, Estimated total) are reserved, labels real and amounts grey, from the first paint until the quote is here (30 Nov 2026, audit CN-3: they came about 3 s after the page and pushed the checkout button down by 145 px).
    quoteRowsReserved(quote,wants,working) {
      if(quote||this.quoteError||this.uncertain||!(wants||working)||!this.cart)return '';
      const rows=this.digitalOnly()?['Tax','Estimated total']:['Delivery','Tax','Estimated total'];
      return `<div class="native-cart-bottom" aria-hidden="true">${rows.map(label=>`<div class="summary-row"><span>${label}</span><strong>${sk('sk-amount')}</strong></div>`).join('')}</div>`;
    }
    mobileCartClass() {try{return matchMedia('(max-width:740px)').matches?' mobile-cart-checkout':'';}catch{return '';}}
    updateQuoteArea() {
      const area=this.shadowRoot.querySelector('.quote-area');if(!area||!this.cart)return;
      const sub=this.shadowRoot.querySelector('[data-cart-subtotal]');if(sub)sub.textContent=textMoney(this.shownSubtotal());
      const focus=this.shadowRoot.activeElement,inside=focus&&area.contains(focus)?focus:null,action=inside?.dataset.action,index=inside?.dataset.index;
      area.innerHTML=this.quoteArea();
      if(action)area.querySelector(`[data-action="${action}"]${index!==undefined?`[data-index="${index}"]`:''}`)?.focus({preventScroll:true});
      const status=this.shadowRoot.querySelector('[data-quote-status]');if(status)status.textContent=this.lastReason||(this.digitalOnly()?'Tax checked. You can continue to checkout.':'Delivery confirmed. You can continue to checkout.');
      this.onCartViewport();this.queueAutoQuote();
    }
    // Country change: adapt the postal field in place (label, example, keyboard) instead of re-rendering, so browser autofill of country + postal code is never lost.
    refreshCartUi() {
      const form=this.shadowRoot.querySelector('[data-address-form]');
      if(form){
        const info=this.destinationInfo(),other=this.destination.country==='OTHER',field=form.querySelector('[name="postalCode"]'),note=form.querySelector('[data-other-note]');
        if(field){field.closest('label').hidden=other;const label=form.querySelector('[data-postal-label]');if(label)label.textContent=info?.postal||'Postal code';const optional=form.querySelector('[data-postal-optional]');if(optional)optional.hidden=!this.postalOptional();field.placeholder=info?.example||'';field.inputMode=info?.mode||'text';field.setAttribute('autocapitalize',info?.mode==='text'?'characters':'off');}
        if(note)note.hidden=!other;
      }
      this.updateQuoteArea();
    }
    addressForm() {
      const info=this.destinationInfo(),other=this.destination.country==='OTHER';
      return `<form data-address-form novalidate><p class="destination-label">${this.cart.hasShippableItems?'Delivery destination':'Billing destination for tax'}</p><div class="address-grid"><label>Country<select name="country" required><option value="">Choose a country</option>${DESTINATIONS.map(item=>`<option value="${item.code}" ${this.destination.country===item.code?'selected':''}>${item.label}</option>`).join('')}<option value="OTHER" ${other?'selected':''}>Another destination</option></select></label><label ${other?'hidden':''}><span data-postal-label>${esc(info?.postal||'Postal code')}</span><span class="meta" data-postal-optional ${this.postalOptional()?'':'hidden'}> (optional)</span><input name="postalCode" value="${esc(this.destination.postalCode||'')}" inputmode="${info?.mode||'text'}" autocomplete="postal-code" autocapitalize="${info?.mode==='text'?'characters':'off'}" enterkeyhint="done" maxlength="12" placeholder="${esc(info?.example||'')}"></label></div><p data-other-note ${other?'':'hidden'}>For another destination, <button class="text-button" data-action="native-fallback" type="button">continue in the original cart</button> to check the available delivery options.</p></form>`;
    }
    // ---- Legal surfaces ----
    // Cart only: German acknowledgement and links for a buyer headed to the German checkout. bw-raw keeps ys-de.js from rewriting it.
    legalGerman() {return deCart(this.cartGerman());}
    legalBox() {
      if(this.legalGerman())return `<div class="legal-box bw-raw" lang="de" data-legal-lang="de"><p class="legal-ack">${esc(ACK_DE)}</p><p class="legal-links"><a href="${LEGAL_DE.terms}" target="_blank" rel="noopener">AGB</a><a href="${LEGAL_DE.withdrawalNotice}" target="_blank" rel="noopener">Widerrufsbelehrungen und Muster-Widerrufsformular</a></p></div>`;
      return `<div class="legal-box" data-legal-lang="en"><p class="legal-ack">${esc(ACK)}</p>${this.legalLinks()}</div>`;
    }
    legalLinks() {if(this.legalGerman())return `<p class="legal-links bw-raw" lang="de"><a href="${LEGAL_DE.terms}" target="_blank" rel="noopener">AGB</a><a href="${LEGAL_DE.withdrawalNotice}" target="_blank" rel="noopener">Widerrufsbelehrungen und Muster-Widerrufsformular</a></p>`;return `<p class="legal-links"><a href="${LEGAL.terms}" target="_blank" rel="noopener">Store Terms</a><a href="${LEGAL.withdrawalNotice}" target="_blank" rel="noopener">Withdrawal notices and model form</a></p>`;}
    withdrawButton() {if(this.legalGerman())return `<p class="withdraw-row bw-raw" lang="de"><a class="outline withdraw-link" data-withdraw href="${LEGAL_DE.withdraw}" target="_blank" rel="noopener">Vertrag widerrufen</a></p>`;return `<p class="withdraw-row"><a class="outline withdraw-link" data-withdraw href="${LEGAL.withdraw}" target="_blank" rel="noopener">Withdraw from contract (Vertrag widerrufen)</a></p>`;}
    guaranteeNotice() {const image=this.legalGerman()?'assets/eu-legal-guarantee-notice-de.jpg':LEGAL.guaranteeImage;return `<section class="eu-guarantee" aria-labelledby="eu-guarantee-title"><h3 id="eu-guarantee-title">${this.legalGerman()?'Gesetzliche Gewährleistung in der EU':'EU legal guarantee notice'}</h3><a href="${esc(asset(image))}" target="_blank" rel="noopener"><img src="${esc(asset(image))}" alt="${esc(GUARANTEE_ALT)}" width="884" height="1200" loading="lazy"></a><p class="meta">Official notice under Regulation (EU) 2025/1960, Annex I. <a href="${LEGAL.guaranteeInfo}" target="_blank" rel="noopener">More about legal guarantees</a></p></section>`;}
    // The native ID comes from trusted catalogue metadata, never the title, URL or cart line.
    artworkReuseLicence(productId) {
      if(typeof productId!=='string'||!productId)return '';
      const rows=(this.presentation||[]).filter(row=>row.wixProductId===productId);
      const family=(this.presentation||[]).filter(row=>row.id==='dl-kottbusser-tor');
      const bindings=(this.bindings||[]).filter(row=>row.wixProductId===productId);
      return rows.length===1&&family.length===1&&rows[0]===family[0]&&rows[0].enabled!==false&&rows[0].kind==='digital'&&rows[0].artworkReuseLicence==='kottbusser-tor-cc-by-sa-4.0-v3'&&bindings.length===1&&bindings[0].nativeProductType==='digital'?KOTTI_ARTWORK_REUSE:'';
    }
    // A Berlin tree line shows the buyer's own print, not the example print (3 Dec 2026, Yusuf: "ne eksikse yap bitir"). It is drawn once per
    // tree, name and theme from the two fields the line carries, after the cart is on screen. Until it is ready, and whenever anything
    // fails, the product picture stays. Nothing is stored; the picture lives in this element's memory only.
    treeThumbs=new Map();
    treeCartDetails=new Map();
    treeLinePicture(product,line) {
      if(!['berlin-tree-poster','berlin-tree-framed','berlin-tree-digital'].includes(product.id))return null;
      const fields=Object.fromEntries((line.customText||[]).map(f=>[f.title,f.value])),match=fields['Tree match'];
      if(!this.treeLineId(line))return null;
      const framed=line.productId==='1ee96867-9969-4bf4-ace5-8807b8b7362d';   // 11 Dec 2026: the framed print's cart picture shows the natural wood frame
      const key=match+'|'+(fields['Name on the print']||'')+(framed?'|framed':''),ready=this.treeThumbs.get(key);
      if(typeof ready==='string')return {src:ready};
      if(ready===undefined){this.treeThumbs.set(key,null);this.drawTreeThumb(key,fields,framed);}
      return {wait:key};
    }
    async drawTreeThumb(key,fields,framed=false) {
      try{
        await new Promise(done=>setTimeout(done,150));
        const [config,thumb]=await Promise.all([dataTools.then(({readStoreJson})=>readStoreJson(asset('data/berlin-tree.json'),{cache:'no-cache'})),import(asset('tree/cart-thumb.js'))]);
        if(config?.on!==true||!config.registryUrl)return;
        let details;
        const src=await thumb.treeThumb(fields,new URL(config.registryUrl,location.href),{framed,details:value=>{details=value;}});
        const match=fields['Tree match'];
        const addDetails=match?.startsWith('BT2:')&&details&&!this.treeCartDetails.has(match);
        if(addDetails)this.treeCartDetails.set(match,details);
        this.treeThumbs.set(key,src);
        for(const img of this.shadowRoot?.querySelectorAll('img[data-tree-thumb]')||[])if(img.dataset.treeThumb===key){img.src=src;img.removeAttribute('data-tree-thumb');}
        if(addDetails&&this.isConnected)this.render();
      }catch(error){this.treeThumbError=String(error?.message||error).slice(0,120);}
    }
    treeLineId(line) {
      const field=(line.customText||[]).find(item=>item.title==='Tree match');
      if(this.treeContract){
        try{return this.treeContract.decodeTreeMatch(field?.value).gisid.toLowerCase();}catch{return undefined;}
      }
      const parts=String(field?.value??'').split(':');
      const [schema,version,year,gisid,theme,language,occasion,street]=parts;
      if(!/^\d{8}-[a-f0-9]{16}$/.test(version)||!/^\d{4}$/.test(year)||!/^([a-f0-9]{8}_[a-f0-9]{8})$/i.test(gisid)
        ||!['dark','light'].includes(theme)||!['en','de'].includes(language))return undefined;
      const valid= schema==='BT1'&&parts.length===6 || schema==='BT2'&&parts.length===8
        && ['birth','wedding','together','berlin'].includes(occasion)
        && (street==='-'?occasion!=='birth':/^(?:0|[1-9]\d*)$/.test(street)&&Number.isSafeInteger(Number(street)));
      return valid?gisid.toLowerCase():undefined;
    }
    // ---- Slow or broken start (25 Dec 2026). The loading box stays, the note says that it takes longer, and everything goes on being asked for. ----
    countStep(step) {const page=String(location.pathname||'').replace(/^\/de(?=\/|$)/,'').replace(/\/+$/,'').toLowerCase()||'/',lang=/^\/de(?:\/|$)/.test(location.pathname)?'de':'en';import(asset('funnel.js')).then(m=>m.count?.(step+'-'+lang,page)).catch(()=>{});}
    stall(reason,waiting='') {
      if(!this.isConnected||this.revealed||this.hidden)return;
      this.setAttribute('data-storefront-stalled',String(reason));
      this.style.display='block';if(!this.shadowRoot.querySelector('.skeleton:not([hidden])'))this.style.minHeight='100vh';
      // One identifier-free count per page load, like the old step-fallback rows: step-slow-wait-<what it waited for|error>-<lang>.
      if(!this.stallCounted){this.stallCounted=true;this.countStep('slow-wait-'+(reason==='BRIDGE_TIMEOUT'&&/^[a-z-]{4,14}$/.test(waiting)?waiting:'error'));}
      // The first repeats often help within seconds, so the note does not come before the page is 10 s old.
      clearTimeout(this.noteTimer);this.noteTimer=setTimeout(()=>{if(this.isConnected&&!this.revealed&&!this.hidden)this.waitNote();},Math.max(0,10000-performance.now()));
      if(reason==='BRIDGE_TIMEOUT'&&waiting!=='resources')reloadPage('bridge');
    }
    waitNote(gone=false) {
      const shown=document.getElementById('wob-store-wait');if(shown&&!gone)return;shown?.remove();
      const de=/^\/de(?:\/|$)/.test(location.pathname)||!!this.campaignGerman?.(),note=document.createElement('div'),text=document.createElement('span'),button=document.createElement('button');
      const low=/^(?:\/de)?\/product-page\//.test(location.pathname)&&matchMedia('(max-width:740px)').matches;   // above the buy bar on a phone
      note.id='wob-store-wait';note.setAttribute('role','status');
      note.style.cssText='position:fixed;left:16px;right:16px;bottom:'+(low?'92px':'16px')+';z-index:40;box-sizing:border-box;max-width:560px;margin:0 auto;padding:12px 14px 12px 18px;display:flex;align-items:center;justify-content:space-between;gap:14px;background:#123d18;color:#fff;border-radius:8px;font:500 15px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px rgba(7,47,30,.25)';
      text.textContent=gone?(de?'Dieses Produkt gibt es gerade nicht im Shop.':'This product is not in the store right now.'):de?'Der Shop wird noch geladen. Das dauert gerade länger als sonst.':'The store is still loading. This is taking longer than usual.';
      button.type='button';button.textContent=gone?(de?'Zum Shop':'Go to the store'):de?'Erneut versuchen':'Try again';
      button.style.cssText='flex:none;min-height:44px;padding:0 16px;background:#ffe500;color:#072f1e;border:0;border-radius:6px;font:600 15px/1 system-ui,sans-serif;cursor:pointer';
      button.addEventListener('click',()=>{if(gone)location.href=(/^\/de\//.test(location.pathname)?'/de':'')+'/category/all-products';else location.reload();});
      const quiet=document.createElement('style');quiet.textContent='#wob-store-shell-p19~#wob-store-wait{display:none!important}';   // the page's own loading screen says the same
      note.append(quiet,text,button);document.body?.append(note);
    }
    waitNoteOff() {document.getElementById('wob-store-wait')?.remove();this.removeAttribute?.('data-storefront-stalled');clearTimeout(this.askAgainTimer);clearTimeout(this.noteTimer);if(this.revealed)try{sessionStorage.removeItem('wob-store-reload:'+location.pathname);}catch{}}
    // Both first reads have ended and the store still cannot open (an error answer, a catalogue that could not be drawn, no cart): ask again, 3 to 30 s apart.
    askAgain(mount=this.mount) {
      if(!this.isConnected||this.revealed||this.hidden||this.readySent||this.isConfiguredDigitalRoute()||this.needsTreeEditor())return;
      const missing=this.productMissing();
      if(this.catalogue&&this.model&&(this.context.mode!=='cart'||this.cart)&&!missing)return;
      if(missing&&this.askedAgain>=3){const lost=this.idLost();if(lost){this.earlyAdd=null;reloadPage('bridge');}this.waitNote(!lost);return;}   // three more catalogues without this product: it is not in the store. Without an id Wix has not said yet which product it is: still loading
      this.askedAgain=(this.askedAgain||0)+1;clearTimeout(this.askAgainTimer);
      this.askAgainTimer=setTimeout(()=>{if(!this.isConnected||mount!==this.mount||this.revealed||this.hidden)return;this.started=false;this.start();},Math.min(3000*this.askedAgain,30000));
    }
    lineNotice(line) {
      const gisid=this.treeLineId(line);
      const status=gisid?`<p class="meta line-custom" data-tree-cart-state="${esc(gisid)}" role="status" hidden></p>`:'';
      return status+this.lineLegalNotice(line);
    }
    async readTreeCartState() {
      const root=this.shadowRoot?.querySelector('.surface');
      const nodes=[...root?.querySelectorAll('[data-tree-cart-state]')||[]];
      if(!nodes.length)return;
      const german=this.treeGerman(), revision=(this.treeCartStateRevision||0)+1;
      this.treeCartStateRevision=revision;
      try{
        const [config,api]=await Promise.all([
          this.treeConfig||dataTools.then(({readStoreJson})=>readStoreJson(asset('data/berlin-tree.json'),{cache:'no-cache'})),
          import(asset('tree/availability.js')),
        ]);
        if(!config?.on||!config.mailUrl)return;
        const ids=[...new Set(nodes.map(node=>node.dataset.treeCartState))];
        for(let i=0;i<ids.length;i+=48){
          const states=await api.treeAvailability(config.mailUrl,ids.slice(i,i+48));
          if(!root.isConnected||revision!==this.treeCartStateRevision)return;
          for(const node of nodes){
            const entry=states?.[node.dataset.treeCartState];
            if(!entry)continue;
            const until=api.treeReservationDate(entry.expiresAt,german?'de':'en');
            const notice=entry.status==='sold'||entry.status==='reserved'
              ? (german?'Dieser Baum ist inzwischen vergeben. Bitte entferne den Artikel und wähle einen anderen Baum.'
                :'This tree is no longer available. Remove this item and choose another tree.')
              : until ? (german?`Dieser Baum ist bis ${until} für dich reserviert.`:`This tree is reserved for you until ${until}.`) : '';
            node.textContent=notice;node.hidden=!notice;
          }
        }
      }catch{}
    }
    cartTrustHtml({ compact = false, skeleton = false } = {}) {
      const de = this.cartGerman();
      const digital = !skeleton && this.digitalOnly();
      const metaLine = de
        ? `${digital ? 'Sofort-Download / E-Mail-Versand' : 'Gratisversand in Deutschland · Tassen in die übrige EU 4,90 € pro Bestellung'} · Fragen? <a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a>`
        : `${digital ? 'Digital delivery by email' : 'Free shipping in Germany · Mugs to the rest of the EU €4.90 per order'} · Questions? <a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a>`;
      return `<div class="bw-cart-trust${compact ? ' bw-cart-trust-compact' : ''} bw-raw" data-bw-cart-trust><div class="bw-cart-pay"><strong>${de ? 'Sichere Zahlung' : 'Secure checkout'}</strong><div class="bw-payment-marks">${this.bwPaymentChips(de)}</div></div><p class="bw-cart-meta">${metaLine}</p></div>`;
    }
    lineLegalNotice(line) {
      // Standard apparel choices do not make a product customer-personalised.
      if((this.presentation||[]).some(row=>row.wixProductId===line.productId&&row.group==='apparel'))return '';
      if(this.legalGerman()){
        const box=(kind,title,body,more='')=>`<div class="line-legal bw-raw" lang="de" data-line-legal="${kind}"><strong>${esc(title)}</strong><p>${esc(body)}</p>${more}</div>`;
        if(this.gift?.isGiftId(line.productId))return box('gift',NOTICE_DE.giftTitle,NOTICE_DE.gift);
        if(['9b6fbecf-32e4-27dc-f3e6-9c887fe7f495','64a55858-b960-02d7-53b5-7f6761c19957',YS1979_DIGITAL_ID,YSHOUSE.digitalId,TREE_DIGITAL_ID].includes(line.productId))return box('digital',NOTICE_DE.ysDigitalTitle,NOTICE_DE.ysDigitalShort,`<details class="line-legal-more"><summary>Details</summary><p>${esc(NOTICE_DE.ysDigital)}</p></details>`);
        if(line.productId===YS_ID||(line.customText||[]).some(field=>!['Size','Paper'].includes(field.title)))return box('personalised',NOTICE_DE.personalisedTitle,NOTICE_DE.personalisedShort,`<details class="line-legal-more"><summary>Details</summary>${NOTICE_DE.personalised.map(t=>`<p>${esc(t)}</p>`).join('')}</details>`);
        // The Kottbusser Tor licence notice stays in its reviewed English wording.
        if(line.shippable===false&&!this.artworkReuseLicence(line.productId))return box('digital',NOTICE_DE.digitalTitle,NOTICE_DE.digitalShort,`<details class="line-legal-more"><summary>Details</summary><p>${esc(NOTICE_DE.digital)}</p></details>`);
      }
      if(this.gift?.isGiftId(line.productId))return `<div class="line-legal" data-line-legal="gift"><strong>Digital gift voucher</strong><p>${esc(NOTICE_GIFT)}</p></div>`;
      if(['9b6fbecf-32e4-27dc-f3e6-9c887fe7f495','64a55858-b960-02d7-53b5-7f6761c19957',YS1979_DIGITAL_ID,YSHOUSE.digitalId,TREE_DIGITAL_ID].includes(line.productId))return `<div class="line-legal" data-line-legal="digital"><strong>Personalised digital file</strong><p>${esc(NOTICE_YS_DIGITAL_SHORT)}</p><details class="line-legal-more"><summary>Details</summary><p>${esc(NOTICE_YS_DIGITAL)}</p></details></div>`;
      if(line.productId===YS_ID||(line.customText||[]).some(field=>!['Size','Paper'].includes(field.title)))return `<div class="line-legal" data-line-legal="personalised"><strong>Personalised physical product</strong><p>${esc(NOTICE_PERSONALISED_SHORT)}</p><details class="line-legal-more"><summary>Details</summary>${NOTICE_PERSONALISED.map(t=>`<p>${esc(t)}</p>`).join('')}</details></div>`;
      const reuse=line.shippable===false?this.artworkReuseLicence(line.productId):'';
      if(reuse)return `<div class="line-legal" data-line-legal="digital" data-artwork-reuse-licence="CC-BY-SA-4.0"><strong>Printable digital product</strong><p>${esc(NOTICE_DIGITAL_SHORT)} Artwork licence: CC BY-SA 4.0.</p><details class="line-legal-more"><summary>Details and licence</summary><p>${esc(NOTICE_DIGITAL_CC_BY_SA)}</p>${reuse}</details></div>`;
      if(line.shippable===false)return `<div class="line-legal" data-line-legal="digital"><strong>Printable digital product</strong><p>${esc(NOTICE_DIGITAL_SHORT)}</p><details class="line-legal-more"><summary>Details</summary><p>${esc(NOTICE_DIGITAL)}</p></details></div>`;
      return '';
    }
    cartPage() {
      if(!this.cart&&this.cartReadState!=='error')return `<section class="wrap empty" role="status"><h1>${this.cartGerman()?'Warenkorb wird geladen…':'Loading your cart…'}</h1></section>`;
      if(!this.cart)return `<section class="wrap empty"><h1>Your cart could not be read.</h1><p>The original cart remains available.</p><button class="primary" data-action="native-fallback">Open original cart</button></section>`;
      if(!this.cart.count)return `<section class="wrap empty"><h1>Your cart is empty.</h1><p>Explore Berlin prints, or listen to a city walk.</p><a class="primary" href="${esc(this.storeHref())}">Browse the shop</a><div class="grid">${this.rbEmpty?this.rbEmpty(this.model):this.model.products.filter(p=>p.fulfilment.cartEligible).slice(0,3).map(p=>this.card(p)).join('')}</div></section>`;
      this.guessDestination();
      const form=this.cart.hasShippableItems===null?'<p>Delivery requirements have not been confirmed. Continue in the original cart.</p><button class="outline" data-action="native-fallback">Open original cart</button>':this.addressForm();
      return `<section class="wrap cart-page cart-mode${this.mobileCartClass()}"><h1>Your cart <span class="meta">(${this.cart.count} ${this.cart.count===1?'item':'items'})</span></h1><div class="cart-layout"><div>${this.lines()}<details class="promo"><summary>Promo code</summary><div class="details-body"><span>You can enter a promo code in checkout.</span>${this.cart.coupon?.kind==='multi'?' <span>A code you enter there replaces the multi-print saving.</span>':''}</div></details></div><aside class="order-summary"><h2>Order summary</h2><div class="summary-row"><span>Subtotal</span><strong data-cart-subtotal>${esc(textMoney(this.shownSubtotal()))}</strong></div>${form}<p class="sr-only" role="status" aria-live="polite" data-quote-status></p><div class="quote-area">${this.quoteArea()}</div>${this.cartTrustHtml()}${this.withdrawButton()}</aside></div></section>`;
    }
    // ---- Loading skeleton ----
    // Drawn from the element's own static files only (stylesheet, data/*.json, assets/*), so it appears as soon as they are loaded and before the page-code bridge answers. It shows the shop bar, headings, names, places and bundled poster images, never a price, stock state, link or working button. It uses the same classes and container widths as the real surface and is removed in the same render that reveals the real surface (render-state, native widget collapsed), so the layout hardly moves.
    ensureLink() {
      let link=this.shadowRoot.querySelector('link[rel=stylesheet]');
      if(!link){
        link=document.createElement('link');link.rel='stylesheet';link.href=asset('storefront.css');let tries=0;
        // 25 Dec 2026: a style sheet lost on a bad line is asked for again; until it is there the box stays hidden behind the loading screen (showWhenStyled) instead of showing without styles.
        const again=()=>{tries++;if(!link.isConnected)return;const next=new URL(asset('storefront.css'));next.searchParams.set('startup-retry',String(tries));link.href=next.href;watch();};
        const watch=()=>{clearTimeout(this.linkTimer);this.linkTimer=setTimeout(()=>{if(!link.sheet)again();},40000*(tries+1));};   // no answer at all
        link.addEventListener('error',()=>{clearTimeout(this.linkTimer);setTimeout(again,Math.min(1000*2**tries,30000));});link.addEventListener('load',()=>clearTimeout(this.linkTimer));watch();
        this.shadowRoot.prepend(link);
      }
      return link;
    }
    watchSize(content) {
      this.sizeObserver?.disconnect();if(!content)return;
      this.sizeObserver=new ResizeObserver(()=>{cancelAnimationFrame(this.sizeFrame);this.sizeFrame=requestAnimationFrame(()=>{const height=Math.ceil(content.getBoundingClientRect().height);if(height>0&&Math.abs(height-(this.appliedHeight||0))>1){this.appliedHeight=height;this.style.height=height+'px';}this.onCartViewport();});});
      this.sizeObserver.observe(content);
    }
    // Page mode before the bridge has sent shop-context: the same routes the page code recognises (/category/..., /product-page/<slug>, /cart-page), read from the address only for this drawing.
    // Early product view (19 Nov 2026, Yusuf: "Tamam ne gerekiyorsa yap, hızlandırmamız lazım bu deneyimi, yoksa boşa gider her şey"). Measured on a 4 Mbit/s phone: photo at 6 s, but size, colour and "Add to cart" only at 14 s, because the page waited for Wix's own start and the Velo catalogue. Clothing product pages now draw the finished product page inside the loading box from our own catalogue copy (sizes, colours, prices, stock; an hour old at most in practice), so the visitor can choose at once. "Add to cart" is remembered and sent as the normal add the moment the bridge has revealed the storefront; the live catalogue decides then (a size that sold out in between is refused with the usual message). Nothing is ever sent to the cart from the copy itself.
    earlyData(route=this.skeletonRoute()) {
      if(this.revealed||this.hidden||this.configuredFailure||!this.layer||!this.presentation||route.mode!=='product'||!route.productId||PRODUCT_VIEW_ALIASES[route.productId])return null;
      let catalogue,model;const live=Array.isArray(this.catalogue?.products)&&!!this.model;
      if(live){catalogue=this.catalogue;model=this.model;}
      else{if(this.catalogue||this.giftSnapshotUsable())return null;const sale=!this.catalogSnapshotUsable();if(sale&&!this.saleSnapshotUsable(route.productId))return null;model=sale?this.saleEarlyModel():this.skeletonCatalog();if(this.earlyCatalogueSource!==this.catalogSnapshot){this.earlyCatalogueSource=this.catalogSnapshot;this.earlyCatalogue={products:this.catalogSnapshot.products.filter(p=>p.visible===true)};}catalogue=this.earlyCatalogue;}
      const product=model?.products.find(p=>p.wixProductId===route.productId);let native=catalogue.products.find(p=>p.productId===route.productId);
      // The hourly copy marks two one-colour mugs as option rows, the live catalogue does not: the box drew a Size list that the page then removed, and the add button jumped up 84 px.
      if(!live&&product?.group==='berlin-mugs'&&native?.posterOptions===true&&!(native.variants?.length>1)){native={...native,posterOptions:false};catalogue={...catalogue,products:catalogue.products.map(p=>p.productId===native.productId?native:p)};}
      const kind=product&&native&&!product.unavailable?this.earlyKind(product,native,route):'';if(!kind)return null;
      if(!live&&!native.earlyText&&(product.group!=='apparel'||this.earlyApparelNeedsText(product)))return null;
      return {catalogue,model,product,native,live,kind,context:this.context?.mode==='product'&&this.context.productId===route.productId?this.context:{...this.context,mode:'product',productId:route.productId}};
    }
    // Early poster view (29 Nov 2026, Yusuf: "poster sayfalarında da aynısını yapalım"). Printed posters and mugs ('options': size, paper or colour rows, the same "Add to cart" as clothing) and
    // standard digital posters ('direct': one price, one button) are drawn early too. Their story and info rows come from Wix, which our catalogue copy does not carry, so the hourly copy job writes one
    // small file per product (product-text/<id>.json: description and additional info, what every visitor reads on the page) and the page fetches the one it needs. The personalised pages
    // (1928, 1979, sign, calendar, gifts) keep their own loading views.
    earlyKind(product,native,route) {
      const options=native.requiresOptions===true&&Array.isArray(native.variants)&&native.variants.length>0;
      if(product.group==='apparel')return options?'options':'';
      if(this.ysEarlyKind(route)||this.gift?.isGiftId(native.productId)||native.productId===CALENDAR_PRODUCT_ID||native.productId===this.signMod?.SIGN_ID||/^(?:ys|personalised)/.test(product.group||''))return '';
      if(native.posterOptions===true&&options)return 'options';
      if(product.group==='berlin-mugs'&&native.requiresOptions===true&&(!Array.isArray(native.variants)||native.variants.length<=1))return 'direct';   // the six mugs have one colour and no poster rows, so the page shows quantity and one plain "Add to cart" (30 Nov 2026); the live catalogue lists no variants for them, the copy lists one. They were the one product type left with the plain loading box
      return (product.group&&product.kind==='digital'||(!product.group&&product.alternativeProductId))&&native.requiresOptions===false&&native.directAddAllowed===true?'direct':'';   // the A3 wall calendar has no group but a digital twin: one price, one button, and the page's Format switch (30 Nov 2026)
    }
    // Clothing carries its story in presentation.json, except the 20 classic and premium tees whose description is empty there (30 Nov 2026): their "About this design" and "Questions" rows came only with Wix and were put into the box 30 to 170 ms before the reveal, so the page below them moved. Those wait for the small text file like the posters do.
    earlyApparelNeedsText(product) {return !String(product?.description||'').trim();}
    // The product whose text file the loading view needs, or null. Only from the copy: once the live catalogue is here it brings the text itself.
    earlyTextProduct(route=this.skeletonRoute()) {
      if(this.revealed||this.hidden||this.catalogue||!this.layer||!this.presentation||route.mode!=='product'||!route.productId||PRODUCT_VIEW_ALIASES[route.productId]||this.giftSnapshotUsable())return null;
      if(!this.catalogSnapshotUsable()&&!this.saleSnapshotUsable(route.productId))return null;
      const native=this.catalogSnapshot.products.find(p=>p.productId===route.productId&&p.visible===true),item=native&&this.presentation.find(p=>p.wixProductId===route.productId);
      return item&&(item.group!=='apparel'||this.earlyApparelNeedsText(item))&&this.earlyKind(item,native,route)?native:null;
    }
    // true while the text file is on its way (1.5 s at most): the loading box stays hidden for that moment, so the plain box does not flash before the early page.
    earlyTextPending(route=this.skeletonRoute()) {
      const native=this.earlyTextProduct(route);if(!native||native.earlyText)return false;
      const id=native.productId,state=this.earlyTexts=this.earlyTexts||{};
      if(!state[id]){
        state[id]={at:Date.now(),done:false};
        const settle=()=>{if(!this.revealed&&!this.hidden)this.render();};
        fetch(asset('product-text/'+id+'.json'),{signal:AbortSignal.timeout(25000)}).then(r=>r.ok?r.json():null).catch(()=>null).then(text=>{
          state[id].done=true;
          if(text?.schema===1&&text.productId===id&&typeof text.description==='string'&&Array.isArray(text.additionalInfoSections)){Object.assign(native,{description:text.description,additionalInfoSections:text.additionalInfoSections,earlyText:true});this.saleModel=null;}
          settle();
        });
        setTimeout(settle,1500);
      }
      return !state[id].done&&Date.now()-state[id].at<1500;
    }
    earlyProductHtml(route) {
      const data=this.earlyData(route);if(!data)return '';
      const saved=[this.catalogue,this.model,this.context];let html='',extras=null;
      try{this.catalogue=data.catalogue;this.model=data.model;this.context=data.context;html=this.product()||'';extras=this.rwEarlyExtras?.(data)||null;}catch{html='';}finally{[this.catalogue,this.model,this.context]=saved;}
      const buy=data.kind==='direct'?'add':'poster-add';
      if(!html.includes(`<button class="primary" data-action="${buy}"`))return '';
      const queued=!this.idLost()&&this.earlyAdd?.productId===data.product.wixProductId,de=this.campaignGerman();
      html=html.replace(new RegExp(`<button class="primary" data-action="${buy}"([^>]*)>([^<]*)<\\/button>`),(match,attrs,label)=>queued?`<button class="primary" data-action="early-add"${attrs.replace(/\sdisabled(?=\s|$)/,'')} aria-disabled="true" aria-busy="true">${de?'Wird hinzugefügt …':'Adding to cart …'}</button>`:`<button class="primary" data-action="early-add"${attrs}>${label}</button>`);
      if(queued)html=html.replace('<p class="delivery">',`<p class="delivery" role="status" data-early-note><strong>${de?'Einen Moment, der Warenkorb öffnet sich.':'One moment, the cart is opening.'}</strong> ${de?'Deine Auswahl ist gespeichert.':'Your choice is saved.'}</p><p class="delivery">`);
      html=html.replace(/data-action="(?:add|gift-add|ys-add)"/g,'data-action="preview-wait" aria-disabled="true"');
      if(this.idLost())html=html.replace(/data-action="early-add"/g,'data-action="preview-wait" aria-disabled="true"');
      // Only the photo on stage is downloaded while Wix is still starting: measured at 4 Mbit/s, the other pictures of the page (about 3 MB of thumbnails and recommendation cards) pushed Wix's own start from 12 s to 19.6 s. They load with the finished page.
      const template=document.createElement('template');template.innerHTML=html;const stage=template.content.querySelector('.gallery-stage img')?.getAttribute('src')||'';
      this.rwPlaceEarly?.(template.content,extras);
      for(const image of template.content.querySelectorAll('img')){if(image.closest('.gallery-stage')||(stage&&image.getAttribute('src')===stage&&!image.hasAttribute('srcset'))||(image.closest('.thumbnails')&&/-thumb\.webp(?:\?|$)/.test(image.getAttribute('src')||'')))continue;image.dataset.earlySrc=image.getAttribute('src')||'';image.removeAttribute('src');image.removeAttribute('srcset');}
      for(const video of template.content.querySelectorAll('video')){if(video.closest('.gallery-stage'))continue;video.preload='none';video.removeAttribute('poster');video.removeAttribute('autoplay');}
      html=template.innerHTML;
      return `<style>.skeleton [data-early] a,.skeleton [data-early] .tile{pointer-events:auto;cursor:pointer}${extras?.style||''}</style><div data-early>${html}</div>`;
    }
    // 1928 loading view (25 Nov 2026, Yusuf: "1928 yap"). The personalised-print page used to stay invisible (host hidden, ysPaintPending) until Wix's own start had answered, 3 to 12 s of Wix's empty shell
    // on a 4 Mbit/s phone, because the generic loading box has another layout than the page (configurator first) and the page jumped when it replaced the box (catalog-fast-prices 18 Nov: "so the configurator does not jump").
    // This is a picture of the finished page instead: the real page template (title, lead, buy box, legal lines, same classes, so design2 arranges it the same way), the example print in the picture slot, the search and
    // the option slots as grey blocks of the same size, no price (sale windows and formats decide it), the add button locked, no other picture downloaded. It never mounts the configurator and never touches the cart; the
    // live page replaces it in the render that reveals the store. Measured: every block above the accordions sits within 1 px of where the finished page puts it (390, 768, 1024, 1440 px; English and German).
    // The picture an address gets: 'poster', 'digital' (the two digital-file pages) or null. The page context of a digital-file page names the digital product (an alias) while the address is read, so only the exact address and the poster id decide.
    ysEarlyKind(route) {
      if(route.mode!=='product'||!route.productId||PRODUCT_VIEW_ALIASES[route.productId])return null;
      return ysPictureKind(location.pathname,route.productId);
    }
    // The module of the street product the address names (1928, or the 1979 sister once its module has loaded); null where there is no picture.
    ysEarlyModule(route) {
      if(!this.ysEarlyKind(route))return null;
      if(this.ysMod1928&&route.productId===this.ysMod1928.YS_PRODUCT_ID)return this.ysMod1928;
      if(YSHOUSE.posterId&&route.productId===YSHOUSE.posterId)return YS_HOUSE_SW.on===true&&this.ysModHouse?this.ysModHouse:null;   // 1 Dec 2026: the house box needs its switch and its module
      return this.ysMod1979&&route.productId===YS1979.posterId?this.ysMod1979:null;
    }
    // The 1979 module is normally fetched once the page context names the 1979 print (after Wix's start); its loading view needs it at once, so the address alone is enough here.
    ysEarly1979() {try{const route=this.skeletonRoute();return !this.revealed&&!this.hidden&&route.productId===YS1979.posterId&&!!this.ysEarlyKind(route);}catch{return false;}}
    ysEarlyTyping(event) {
      if(event.target.matches?.('[data-yb-q],.surface [data-ys="q"]'))ysConsentFocus(event);
      if(ysKeep.want&&event.target.matches?.('.surface [data-ys="q"]')){   // the page's own box, in the first seconds after it took over
        const q=event.target;
        if(event.type==='input'){ysTyped.value=q.value;if(this.ysTypedCarry)this.ysTypedCarry.value=q.value;}
        else if(event.type==='focusout')setTimeout(()=>{if(ysKeep.want&&q.isConnected&&!ysKeep.held()&&this.shadowRoot.activeElement!==q&&document.hasFocus())ysKeep.left();},0);
        return;
      }
      const box=event.target.closest?.('.skeleton [data-early-ys]');if(!box)return;
      const q=box.querySelector('[data-yb-q]');if(!q)return;const own=event.target===q;
      // Ad visitors, 24 Dec 2026: an example tapped before the page is ready is remembered and tapped again on the finished page (ysTakeExample); a touched box is remembered for the count.
      const example=event.type==='click'?event.target.closest?.('[data-yb-example]'):null;
      if(example){event.preventDefault();ysKeep.stop();ysTyped.path=location.pathname;ysTyped.value='';ysTyped.focus=false;q.value='';q.blur();ysTyped.example={path:location.pathname,index:example.dataset.ybExample};const note=box.querySelector('.ys-note-free');if(note)note.textContent=this.ysMod1928.YS_AD_TEXT[this.campaignGerman()?'de':'en'].loading;return;}
      if(own&&(event.type==='click'||event.type==='input'||event.type==='keydown'))ysTyped.touched=location.pathname;
      if(own&&event.type==='input')ysTyped.example=null;   // typed after an example: the typed street wins
      if(own&&event.type==='focusin'){ysTyped.path=location.pathname;ysTyped.focus=true;ysTyped.value=q.value;ysKeep.start(q,this.shadowRoot);}
      else if(own&&event.type==='focusout'){const stolen=event.relatedTarget?.id==='SCROLL_TO_TOP';queueMicrotask(()=>{if(!ysKeep.want||!q.isConnected||this.shadowRoot.activeElement===q||ysKeep.held())return;if(stolen)ysKeep.give(q);else if(!q.getClientRects().length)ysKeep.take();else ysKeep.left();});}   // a box that is drawn again takes the cursor with it
      else if(own&&event.type==='input'){ysTyped.path=location.pathname;ysTyped.value=q.value;}
      else if((own&&event.key==='Enter')||(event.type==='click'&&event.target.closest('[data-yb-go]'))){event.preventDefault();q.focus({preventScroll:true});const note=box.querySelector('.ys-note-free');if(q.value.trim()&&note)note.textContent=this.campaignGerman()?'Einen Moment, die Suche startet.':'One moment, the search is starting.';}
    }
    ysEarlyRestore(box) {
      const q=box.querySelector?.('[data-yb-q]');if(!q||ysTyped.path!==location.pathname)return;
      if(q.value!==ysTyped.value)q.value=ysTyped.value;
      ysKeep.watch(this.shadowRoot);
      const put=()=>{if(ysTyped.focus&&q.isConnected&&!this.revealed&&this.shadowRoot.activeElement!==q)ysKeep.give(q);};
      put();if(ysTyped.focus)for(const ms of [60,250,700,1500])setTimeout(put,ms);   // the new copy of the element can stay hidden for a moment, and a hidden box takes no cursor
    }
    ysTakeTyped(host) {
      if (!this.ysInitialFormUntil && this.revealed) this.ysInitialFormUntil = Date.now()+8000;
      if(!this.revealed||this.ys?.lat)return;
      if(ysTyped.path===location.pathname&&(ysTyped.value||ysTyped.focus)){this.ysTypedCarry={value:ysTyped.value,focus:ysTyped.focus,until:Date.now()+8000};ysTyped.path='';if(!ysKeep.want)ysTyped.value='';ysTyped.focus=false;}
      const carry=this.ysTypedCarry;if(!carry||Date.now()>carry.until)return;   // the page can be drawn again while Wix data arrives: the search starts again in the new box, unless the visitor has changed the text
      const input=host.querySelector('[data-ys="q"]');if(!input)return;
      if(carry.value&&(!input.value||input.value===carry.value)){input.value=carry.value;input.dispatchEvent(new Event('input',{bubbles:true}));}
      if(carry.focus)this.ysFocusUntil=carry.until;
      if(ysKeep.want){ysKeep.watch(this.shadowRoot);clearTimeout(ysKeep.timer);ysKeep.timer=setTimeout(()=>ysKeep.stop(),Math.max(0,carry.until-Date.now()));}
    }
    ysTakeExample(host) {   // what the loading box of an ad visitor was used for: the touched address box is counted, a tapped example is tapped on the finished page
      if(!this.revealed)return;
      if(ysTyped.touched===location.pathname&&this.funnel){ysTyped.touched='';this.funnel.ysStep('focus');}
      const tapped=ysTyped.example;if(!tapped||tapped.path!==location.pathname)return;
      const button=host.querySelector(`[data-ys-example="${Number(tapped.index)}"]`);if(!button)return;
      ysTyped.example=null;if(!this.ys?.lat)button.click();
    }
    earlyYsHtml(route) {
      if(this.revealed||this.hidden||this.configuredFailure||!this.layer||!this.presentation||!this.ysEarlyModule(route))return '';
      const live=Array.isArray(this.catalogue?.products)&&!!this.model,saved=[this.catalogue,this.model,this.context];let html='';
      const kind=this.ysEarlyKind(route);
      // The recommendation rows (30 Nov 2026, audit P8, CR-8): the finished page lists four cards per row, the Wix products among them. Their picture and name come from the model; whether a card is listed comes from our hourly copy; the price stays a grey block until Wix answers.
      const savedLoading=this.d2Loading;if(!live){this.d2Loading=true;this.earlyRecRows=this.catalogSnapshotFresh()?this.catalogSnapshot.products:null;}
      try{if(!live){this.catalogue={products:[]};this.model=this.skeletonCatalog();}this.context={...saved[2],mode:'product',productId:route.productId};
        // The digital-file pages are the same template with the digital words and legal lines (the state the finished page starts in); the state is put back before the context is.
        const savedYs=this.ys;if(kind==='digital')this.ys={format:'digital'};try{html=this.product()||'';}finally{if(kind==='digital')this.ys=savedYs;}
      }catch{html='';}finally{[this.catalogue,this.model,this.context]=saved;}
      this.d2Loading=savedLoading;this.earlyRecRows=null;
      if(!html.includes('data-ys-host'))return '';
      html=html.replace(/data-action="(?:add|gift-add|ys-add)"/g,'data-action="preview-wait" aria-disabled="true"');
      const template=document.createElement('template');template.innerHTML=html;
      const host=template.content.querySelector('[data-ys-host]');if(!host)return '';
      host.removeAttribute('data-ys-host');if(kind==='poster'&&route.productId!==YS1979.posterId&&route.productId!==YSHOUSE.posterId){host.setAttribute('data-ys-lean','');host.setAttribute('data-ys-start','');}
      if(host.hasAttribute('data-ys-lean')&&!/[?&]homes=/.test(location.search)&&this.ysMod1928?.ysAdVisit?.()){host.setAttribute('data-ys-ad','');host.setAttribute('data-ys-adv','');}   // ad visitors: the address-first order, as the finished page
      if(kind==='framed'||kind==='canvas')for(const line of host.querySelectorAll('[data-ys-multi-line]'))line.hidden=true;   // 1 Dec 2026: the multi-print line is for posters and digital files only; the finished page hides it on a mounted format
      const house=!!YSHOUSE.posterId&&route.productId===YSHOUSE.posterId;
      if(house){
        // The house poster (1 Dec 2026): the three slots are the module's OWN markup (earlyMarkup = the strings mountConfigurator writes), so design2 arranges the box exactly like the page
        // (format, size and paper lines, Customise) and nothing is a hand-sized grey block. The state the page starts in: no address, poster (or the digital file on its page), both formats offered.
        // Inert: nothing in the box can be typed into or pressed; ids are renamed so the page's labels never point into the box. The example print keeps its picture (the page asks for the same file).
        const markup=this.ysModHouse.earlyMarkup(kind==='digital'?{format:'digital'}:{format:'poster'},{variants:true,digital:true,digitalPrice:NaN});
        for(const slot of host.querySelectorAll('[data-ys-slot]')){const name=slot.dataset.ysSlot;slot.removeAttribute('data-ys-slot');slot.dataset.ybSlot=name;slot.setAttribute('inert','');slot.innerHTML=(name==='visual'?markup.visualHtml:name==='search'?markup.searchHtml:markup.optionsHtml).replace(/\b(id|for|aria-labelledby)="ys-/g,'$1="yb-');}
        host.querySelector('[data-yb-slot="visual"] [data-ys="example"] img')?.setAttribute('data-yb-keep','');
        // The trust lists and legal lines of the chosen format (the page's paintVariant does the same at mount): on the digital-file page the digital ones, so nothing below moves.
        const shown=kind==='digital'?'digital':'poster';for(const node of template.content.querySelectorAll('[data-ys-legal]'))node.hidden=node.dataset.ysLegal!==shown;
      }else{
        // The picture of the page is the example print (the same file, the same size the page asks for, so it is already in the cache when the page replaces the box); the other two slots are grey blocks.
        const sample=esc(this.productMedia(route.productId===YS1979.posterId?'ys1979-sample.jpg':this.campaignGerman()?'ys-sample-de.jpg':'ys-sample.jpg'));
        for(const slot of host.querySelectorAll('[data-ys-slot]')){const name=slot.dataset.ysSlot;slot.removeAttribute('data-ys-slot');slot.dataset.ybSlot=name;slot.innerHTML=name==='visual'?`<div class="ys-visual"><div class="ys-stage ys-sk-stage"><div class="ys-sheet ys-sample"><img data-yb-keep src="${sample}" alt="" decoding="async"></div></div></div>`:`<span class="ys-sk ys-sk-${name}" aria-hidden="true"></span>`;}
        // The search area (30 Nov 2026, audit P2 and P3): the finished page adds the privacy line under the search box (all four street pages) and, on 1979, the row of place chips; both are static texts, so the box draws them instead of a taller grey block and the buy box below does not move at any width.
        const searchSlot=host.querySelector('[data-yb-slot="search"]');
        if(searchSlot){const de=this.campaignGerman(),notice=this.ysMod1928?.addressListNoticeHtml?.(de)||'',list=route.productId===YS1979.posterId&&(this.ysMod1979?.placeChipsShown?this.ysMod1979.placeChipsShown(de):!de)?this.ysMod1979?.PLACES_1979:null;   // 30 Nov 2026: the base chips are English only (street-configurator-1979.js placeChipsShown); the box draws exactly what the page draws
          const places=list?`<div class="ys-places" aria-hidden="true"><p class="ys-places-l">${esc(this.ysMod1979.textFor?.(de)?.places||'')}</p><div class="ys-places-row">${list.map(place=>place.chip?`<button type="button" class="ys-place" tabindex="-1">${esc(de&&place.de?place.de:place.name)}</button>`:'').join('')}</div></div>`:'';
          const count=this.ysMod1928?.searchCountHtml?.(YS_COUNT,route.productId===YS1979.posterId?'1979':'1928',de)||'';   // 30 Nov 2026: the finished page puts its search count badge (pill) first in the search form, above the label; the box draws the same markup there (grey pill with shimmer while loading; 1928 reserves it, 1979 does not)
          const ad=host.hasAttribute('data-ys-ad'),adField=ad?this.ysMod1928.ysAdField(de):null;
          // The ad visitor's price line in the loading box: from the hourly catalogue copy, only when it is usable and no sale price is on it; else the line stays empty with its room kept.
          const adPrice=id=>{const row=ad&&!/[?&](?:f|size|paper)=/.test(location.search)&&this.catalogSnapshotUsable()?this.catalogSnapshot.products.find(p=>p.productId===id&&p.visible!==false&&p.currency==='EUR'&&p.price===p.discountedPrice):null;return row?.price;};
          const lean=host.hasAttribute('data-ys-lean')?`<label class="ys-label ys-find bw-raw" for="yb-q">${de?'Finde dein Zuhause um 1928':'Find your home in 1928'}</label>${ad?this.ysMod1928.ysAdTopHtml(de,true,{poster:adPrice(route.productId),digital:adPrice(this.ysMod1928.YS_DIGITAL_ID)}):''}<div class="ys-search bw-raw"><input id="yb-q" data-yb-q type="search" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="search" maxlength="80" placeholder="${adField?esc(adField.placeholder):de?'z. B. Chamissoplatz':'e.g. Chamissoplatz'}"><button type="button" class="outline" data-yb-go>${adField?esc(adField.button):de?'Suchen':'Search'}</button></div><p class="ys-note ys-note-hint bw-raw">${ad?this.ysMod1928.ysAdHintHtml(de):`<span class="ys-note-free">${de?'Die Vorschau ist kostenlos.':'The preview is free.'}</span>`}</p>`:'';   // the page's own form, usable at once (ysEarlyTyping)
          searchSlot.innerHTML=lean?`<div class="ys-form ys-searchform">${count}${lean}${notice}</div>`:`<div class="ys-form ys-searchform">${count}<span class="ys-sk ys-sk-search" aria-hidden="true"></span>${notice}${places}</div>`;}
        // Framed and canvas (30 Nov 2026): the finished 1928 page shows the example-room pictures (two squares and a line of text) under the print once the format is chosen; the box reserves them, so a phone does not jump by 260 px.
        if((kind==='framed'||kind==='canvas')&&route.productId!==YS1979.posterId){const visual=host.querySelector('[data-yb-slot="visual"] .ys-visual');if(visual)visual.insertAdjacentHTML('beforeend','<div class="ys-mockups" aria-hidden="true"><p>Example rooms. Your print shows the address you choose.</p><div class="ys-mock-grid"><span class="ys-sk ys-sk-sq"></span><span class="ys-sk ys-sk-sq"></span></div></div>');}
      }
      // The picture dots under the print: the page adds them (30 px and a gap) on a phone, in every format; an empty row of the same height keeps the title and everything below still.
      host.querySelector('[data-yb-slot="visual"] .ys-stage')?.insertAdjacentHTML('afterend','<div class="bw-dots bw-raw" aria-hidden="true"></div>');
      for(const price of template.content.querySelectorAll('.product-title .price'))price.innerHTML='<span class="sk-block sk-price"></span>';
      // 24 Dec 2026 (speed): the two street poster pages show their price in the loading box, not only after Wix has started. From our hourly catalogue copy, and only when it agrees with the module's own default price; grey in a sale window, with a format, size or paper preset in the address, and on the digital, framed and canvas pages.
      const known=kind==='poster'&&!house&&!/[?&](?:f|size|paper|homes)=/.test(location.search)&&this.catalogSnapshotUsable()?this.catalogSnapshot.products.find(row=>row.productId===route.productId&&row.visible!==false&&row.currency==='EUR'&&row.price===row.discountedPrice):null;
      if(known&&known.price===this.ysMod1928?.ysPrice?.({format:'poster'}))for(const price of template.content.querySelectorAll('.product-title .price'))price.textContent=this.campaignGerman()?known.price.toFixed(2).replace('.',',')+'\u00a0€':money('EUR',known.price);
      for(const button of template.content.querySelectorAll('[data-ys-add]'))button.removeAttribute('data-ys-add');
      // Two things the finished page adds under the button, so nothing below it jumps: the status line keeps its height, and an empty delivery block makes design2 build the same "Delivery & returns" accordion (the dates come with the finished page).
      const why=template.content.querySelector('[data-ys-why]');if(why){why.innerHTML='&nbsp;';why.setAttribute('aria-hidden','true');}
      // The finished 1979 canvas page has no example-room pictures, so design2 builds no "Your print on the wall" row there; the box marks them hidden too (the row was 53 px that the page then removed).
      if(route.productId===YS1979.posterId&&kind==='canvas')for(const section of template.content.querySelectorAll('.p12-real-print'))section.hidden=true;
      const buyRow=template.content.querySelector('.buy-box .buy-row');if(buyRow){const rw=document.createElement('div');rw.className='bw-raw';rw.dataset.rwDelivery='';rw.setAttribute('aria-hidden','true');buyRow.after(rw);}
      // The last accordion row of the page is "Product reviews" (store-extras.js); an empty section makes design2 build the same row, named in the page language.
      const pageWrap=template.content.querySelector('.ys-wrap');if(pageWrap){const reviews=document.createElement('section');reviews.className='rw-reviews bw-raw';reviews.setAttribute('aria-hidden','true');pageWrap.append(reviews);}
      for(const image of template.content.querySelectorAll('img:not([data-yb-keep])')){image.dataset.earlySrc=image.getAttribute('src')||'';image.removeAttribute('src');image.removeAttribute('srcset');}
      const berlinDate=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),festive=berlinDate<='2026-12-26',posterXmas=berlinDate<='2026-12-15',xmasOpen=kind==='digital'?false:(kind==='framed'||kind==='canvas')?berlinDate<='2026-12-08':posterXmas;
      return `<div data-early-ys="${this.campaignGerman()?'de':'en'}" data-early-kind="${kind}" data-early-year="${house?'house':route.productId===YS1979.posterId?'1979':'1928'}" data-early-xmas="${xmasOpen?'1':'0'}" data-early-festive="${festive?'1':'0'}" data-early-poster-xmas="${posterXmas?'1':'0'}">${template.innerHTML}</div>`;
    }
    // Street sign and 2027 calendar (30 Nov 2026, audit P5, P10): the loading box was the plain product box (small title, one big photo, price, locked button) and the configurator replaced all of it 2 to 12 s later. The box is now the finished page's own markup
    // (headline, steps, fields, locked add button), taken from the same module that draws the page, with the price a grey block and nothing clickable (inert): the page replaces it with the same layout, the preview canvases and the lists fill in.
    earlyConfiguratorHtml(route) {
      if(this.revealed||this.hidden||this.configuredFailure||!this.layer||!this.presentation||route.mode!=='product'||!route.productId)return '';
      const sign=!!this.signMod&&route.productId===this.signMod.SIGN_ID,calendar=!!this.calendarMod&&route.productId===CALENDAR_PRODUCT_ID;
      if(!sign&&!calendar)return '';
      const item=this.presentation.find(entry=>entry.wixProductId===route.productId);if(!item)return '';
      const priceHtml='<span class="sk-block sk-price"></span>',legal=this.legalLinks()+this.withdrawButton();let html='';
      try{html=sign?this.signMod.signBody({german:this.campaignGerman(),price:'',priceHtml,legal,photos:this.signPhotos(item)}):this.calendarMod.calendarBody({german:this.campaignGerman(),price:'',priceHtml,bfActive:this.bfActive(),asset,legal});}catch{return '';}
      // What the finished page adds below the form: the delivery estimate under the add button, the reviews section and the recommendation rows (same cards as the page, prices grey, see earlyYsHtml).
      let recs='';const savedState=[this.catalogue,this.model,this.d2Loading];
      try{this.catalogue={products:[]};this.model=this.skeletonCatalog();this.d2Loading=true;this.earlyRecRows=this.catalogSnapshotFresh()?this.catalogSnapshot.products:null;
        const product=this.model.products.find(entry=>entry.wixProductId===route.productId);if(product&&typeof this.d2recommendations==='function')recs=this.d2recommendations(product)||'';
      }catch{recs='';}finally{[this.catalogue,this.model,this.d2Loading]=savedState;this.earlyRecRows=null;}
      const template=document.createElement('template');template.innerHTML=html;
      // Second pass (30 Nov 2026): the dated delivery card and the review section are the page's own markup (store-extras.js: the dates are date arithmetic on our delivery file, nothing from Wix, no price), so their height follows the text at every width and in both languages; the grey reservations stay as the fallback while that file is not here.
      let delivery='',reviews='',extraStyle='';
      try{const model=this.skeletonCatalog(),product=model.products.find(entry=>entry.wixProductId===route.productId),extras=product&&this.rwEarlyExtras?.({product,model});if(extras?.delivery){delivery=extras.delivery;extraStyle=extras.style||'';}if(extras&&product)reviews=this.rwEarlyReviewsHtml?.(product)||'';}catch{delivery='';reviews='';}
      template.content.querySelector('button[data-sg-add],button[data-cal-add]')?.insertAdjacentHTML('afterend',delivery?`<div data-rw-delivery class="bw-raw" aria-hidden="true">${delivery}</div>`:'<div class="bw-raw cfg-sk-delivery" aria-hidden="true"></div>');
      template.content.querySelector('.wrap')?.classList.add(calendar?'d2-special':'d2-standard');   // the classes design2 gives the page, its style rules are written against them
      template.content.querySelector('.sg-wrap,.cal-wrap')?.insertAdjacentHTML('beforeend',(reviews||'<section class="bw-raw cfg-sk-reviews" aria-hidden="true"></section>')+recs);
      // The summary line and the status line of the buy step already carry their words when the page mounts (the summary wraps to two lines on a phone), so the box writes the same words (30 Nov 2026, second pass).
      try{const de=this.campaignGerman(),words=sign?this.signMod.signDefaults?.(de):CALENDAR_EARLY_WORDS[de?'de':'en'],fill=(selector,text)=>{const node=template.content.querySelector(selector);if(node&&text)node.textContent=text;};if(words){fill(sign?'[data-sg-summary]':'[data-cal-summary]',words.summary);fill(sign?'[data-sg-why]':'[data-cal-why]',words.why);if(!sign){fill('[data-cal-count]',words.count);fill('[data-cal-caption]',words.caption);fill('[data-cal-hint]',words.hint);}}}catch{}
      // The host attribute stays: the page's own style rules are written against it. The two functions that mount a configurator look in document order, and the hidden page comes before this box, so they never find it.
      for(const image of template.content.querySelectorAll('img')){image.dataset.earlySrc=image.getAttribute('src')||'';image.removeAttribute('src');image.removeAttribute('srcset');image.setAttribute('alt','');}
      for(const button of template.content.querySelectorAll('button[data-sg-add],button[data-cal-add]'))button.disabled=true;
      return `${extraStyle?`<style>${extraStyle}</style>`:''}<div data-early-cfg="${sign?'sign':'calendar'}" inert>${template.innerHTML}</div>`;
    }
    // The two 1928 gift pages (30 Nov 2026, second pass; they stayed blank for 5 to 16 s): the loading view is the finished gift page's own markup (d2giftProduct in design2.js: headline, picture, the open voucher panel with both choices, delivery note, notice, legal lines, recommendation rows), every price a grey block (a sale-listed gift never shows a price from our copy), the add button locked, nothing clickable.
    earlyGiftHtml(route) {
      const kind=ysGiftKind(location.pathname);
      if(!kind||this.revealed||this.hidden||this.configuredFailure||!this.layer||!this.presentation||!this.gift||typeof this.d2giftProduct!=='function')return '';
      const grey='<span class="sk-block sk-price"></span>',token='\u0001';
      const offers=this.gift.GIFT_KINDS.map(k=>{const info=this.presentation.find(entry=>entry.wixProductId===this.gift.GIFT_IDS[k]&&entry.enabled!==false);return info?{kind:k,id:this.gift.GIFT_IDS[k],price:0,priceLabel:token,campaignHtml:grey,row:{currency:'EUR',productPageUrl:''},info}:null;}).filter(Boolean);
      const offer=offers.find(o=>o.kind===kind);if(!offer)return '';
      const saved=[this.catalogue,this.model,this.context,this.d2Loading,this.giftOpen,this.giftKind];let html='';
      try{this.catalogue={products:[]};this.model=this.skeletonCatalog();this.d2Loading=true;this.earlyRecRows=this.catalogSnapshotFresh()?this.catalogSnapshot.products:null;this.context={...saved[2],mode:'product',productId:offer.id};this.giftOffersAll=()=>offers;html=this.d2giftProduct(offer)||'';}
      catch{html='';}finally{delete this.giftOffersAll;[this.catalogue,this.model,this.context,this.d2Loading,this.giftOpen,this.giftKind]=saved;this.earlyRecRows=null;}
      if(!html.includes('data-ys-gift'))return '';
      const template=document.createElement('template');template.innerHTML=html.split(token).join(grey).replace(/data-action="gift-add"/g,'data-action="preview-wait" aria-disabled="true"');
      for(const price of template.content.querySelectorAll('.product-title .price'))price.innerHTML=grey;
      // Only the photo on stage downloads while Wix starts; the recommendation pictures come with the finished page.
      for(const image of template.content.querySelectorAll('img')){if(image.closest('.gallery-stage'))continue;image.dataset.earlySrc=image.getAttribute('src')||'';image.removeAttribute('src');image.removeAttribute('srcset');}
      return `<div data-early-gift="${kind}" inert>${template.innerHTML}</div>`;
    }
    // Phone store bar: one row while the page is scrolled (storefront.css, bar-compact). Far-apart thresholds and the reserved gap keep it from flickering or moving the page.
    syncBarCompact() {
      const bar=this.viewRoot().querySelector('.d2-bar');if(!bar)return;
      const y=window.scrollY||0,on=this.hasAttribute('bar-compact'),phone=window.matchMedia?.('(max-width:740px)').matches;
      if(!phone&&this.dataset?.bwPdp==='c'){
        const height=Math.ceil(bar.getBoundingClientRect().height)+'px';
        if(this.style.getPropertyValue('--bw-pdp-header')!==height)this.style.setProperty('--bw-pdp-header',height);
      }
      if(on&&(!phone||y<60)){this.removeAttribute('bar-compact');this.style.removeProperty('--bw-bar-gap');return;}
      if(!on&&phone&&y>220&&!bar.querySelector('[aria-expanded="true"]')){const before=bar.getBoundingClientRect().height;this.setAttribute('bar-compact','');const gap=Math.max(0,Math.round(before-bar.getBoundingClientRect().height));this.style.setProperty('--bw-bar-gap',gap+'px');}
    }
    viewRoot() {const box=this.shadowRoot.querySelector('.skeleton');return box&&!box.hidden&&!this.revealed&&!this.hidden?box:this.shadowRoot;}
    saveEarly() {earlyCarry={path:location.pathname,at:Date.now(),posterChoices:this.posterChoices||{},view:this.view,quantity:this.quantity,add:this.earlyAdd||null,sizeWarningProduct:this.sizeWarningProduct||null,height:this.appliedHeight||0,open:this.earlyOpen||[]};}
    adoptEarly() {
      this.posterChoices=this.posterChoices||{};const carry=earlyCarry;
      if(!carry||carry.path!==location.pathname||Date.now()-carry.at>180000)return;
      Object.assign(this.posterChoices,carry.posterChoices);this.view=carry.view||'poster';this.quantity=carry.quantity||1;this.earlyAdd=carry.add||null;this.sizeWarningProduct=carry.sizeWarningProduct||null;
      this.earlyOpen=Array.isArray(carry.open)?carry.open:[];
      // The swapped-in copy keeps the height the visitor was reading at, so the page does not jump to the top.
      if(carry.height>0&&!this.revealed&&!this.hidden)this.style.minHeight=Math.max(carry.height,globalThis.innerHeight||0)+'px';
    }
    // Open accordion rows (30 Nov 2026): the finished page is a new DOM, so a row the visitor opened in the loading box (and again every time Wix swapped the element copy) snapped shut, and the page became 470 to 590 px shorter under their eyes. The open rows are kept by class name and opened again in the next drawing; the called place is design2's render, after it has arranged the rows.
    earlyRowKey(row) {return [...row.classList].find(name=>/^bw-acc-/.test(name))||row.querySelector(':scope > summary')?.textContent.trim()||'';}
    restoreEarlyRows() {
      const early=!this.revealed&&!this.hidden?this.shadowRoot.querySelector('.skeleton'):null,surface=this.revealed?this.shadowRoot.querySelector('.surface'):null;
      const scope=early?.querySelector('[data-early]')?early:surface&&!surface.querySelector('.ys-layout')?surface:null;if(!scope)return;
      // Every drawing of the page is a new DOM (the reviews arriving redraws it too), so the open rows are remembered while they change and opened again each time.
      if(!scope.bwRowsBound){scope.bwRowsBound=true;scope.addEventListener('toggle',event=>{const row=event.target;if(!row.matches?.('details.bw-acc'))return;const list=new Set(this.earlyOpen||[]),key=this.earlyRowKey(row);row.open?list.add(key):list.delete(key);this.earlyOpen=[...list];this.saveEarly();},true);}
      const open=this.earlyOpen||[];
      for(const row of scope.querySelectorAll('details.bw-acc'))if(open.includes(this.earlyRowKey(row))&&!row.open)row.open=true;
    }
    flushEarlyAdd() {
      const queued=this.earlyAdd;if(!queued||!this.revealed||this.busy)return;
      this.earlyAdd=null;this.saveEarly();
      if(Date.now()-queued.at>180000||this.context.mode!=='product'||this.productViewId()!==queued.productId)return;
      const button=this.shadowRoot.querySelector(`.surface [data-action="poster-add"][data-product="${queued.productId}"],.surface .buy-box button.primary[data-action="add"][data-product="${queued.productId}"]`);
      if(!button||button.disabled){this.measure('earlyStep','refused');this.error='CART_ITEMS_UNAVAILABLE';this.render();return;}
      this.measure('earlyStep','sent');button.click();
    }
    skeletonRoute() {
      const context=this.context||{};
      // Wix sends no id when its own product read was lost; the address still names the product (25 Dec 2026: the box drew the price of a card that has no Wix product yet).
      let named=this.idLost()?location.pathname.match(/\/product-page\/([^/]+)/)?.[1]:'';try{named=decodeURIComponent(named||'').normalize('NFC');}catch{}
      if(['shop','product','cart'].includes(context.mode))return {mode:context.mode,productId:this.productViewId()||(named?SKELETON_PRODUCTS[named]||this.snapshotSlugId(named):null)||null,categorySlug:context.categorySlug||null};
      let parts=[];try{parts=location.pathname.split('/').filter(Boolean).map(part=>{try{return decodeURIComponent(part).normalize('NFC');}catch{return part;}});}catch{}
      let marker=-1;parts.forEach((part,index)=>{if(['product-page','cart-page','category'].includes(part))marker=index;});
      const route=marker>=0?parts[marker]:'',slug=marker>=0?parts[marker+1]||null:null;
      if(route==='cart-page')return {mode:'cart',productId:null,categorySlug:null};
      if(route==='product-page')return {mode:'product',productId:SKELETON_PRODUCTS[slug]||this.snapshotSlugId(slug),categorySlug:null};
      if(soonPage())return {mode:'product',productId:SOON.id,categorySlug:null};
      return {mode:'shop',productId:null,categorySlug:route==='category'?slug:null};
    }
    // A product that is shown before it has a price: from its presentation row only, never from Wix. No price, not in stock, so every other check in the store passes it over.
    soonProducts() {
      return (this.presentationAll||[]).filter(row=>row.soon===true).map(row=>({...row,source:'soon',approvedForShop:true,status:'soon',inStock:false,priceCents:null,currency:'EUR',description:'',categoryIds:[],nativeCategoryIds:[],options:[],requiresOptions:false,fulfilment:{cartEligible:false},productUrl:'https://www.walkofberlin.com'+GIFTS[row.wixProductId].path}));
    }
    // The shared catalogue layer groups and orders the shelves. Its commercial fields are placeholders that only satisfy its validation; nothing from them is ever drawn.
    snapshotUsable() {return this.giftSnapshotUsable()||this.catalogSnapshotUsable();}
    snapshotRows() {return this.giftSnapshotUsable()?this.priceSnapshot.products:this.catalogSnapshotUsable()?this.catalogSnapshot.products:null;}
    // The copy can render a locked preview or supply missing variant detail on cards. Sales follow their own rules.
    catalogSnapshotFresh() {
      const s=this.catalogSnapshot,now=Date.now(),at=Date.parse(s?.generatedAt);
      return !!s&&s.schema===2&&s.kind==='catalog-snapshot'&&Array.isArray(s.products)&&Number.isFinite(at)&&at<=now+300000&&now-at<=CATALOG_SNAPSHOT_MAX_AGE;
    }
    // Early clothing page inside a sale window (29 Nov 2026, Yusuf: "final tasarımı çok geç yüklüyor ... önce eski tasarım geliyor"). catalogSnapshotUsable() switches the whole copy off
    // while a sale runs, so from 27 Nov the clothing pages fell back to the plain loading box until Wix answered (5 s on a desktop, 16 s on a 4 Mbit/s phone). The copy stays off for
    // every product the sale prices (their numbers follow the sale's own rules) and around the window's edges; a product outside the sale lists is drawn early from a copy that was
    // made after the sale began, so the other cards on that page carry the prices Wix held during the sale.
    saleSnapshotUsable(productId) {return !!productId&&this.saleListingUsable()&&!this.saleListed(productId);}
    // Listing pages inside a sale window (29 Nov 2026, Yusuf: "kategori sayfalarında da aynı sorunlar oluyor"): with the copy off, category pages drew placeholder cards (flat garment picture, no price,
    // no link) until Wix answered and then switched to the finished cards. A copy made after the sale began draws the finished cards at once; only the price of a product the sale prices stays a grey block.
    saleListingUsable() {
      const at=Date.parse(this.catalogSnapshot?.generatedAt),start=Date.parse(this.bfConfig?.start);
      return this.catalogSnapshotFresh()&&!this.campaign?.active(this.campaignConfig,'wix')&&Number.isFinite(start)&&((this.bfActive()&&at>=start)||this.saleMarginOpen());
    }
    // The two margins around the window (30 Nov 2026, audit CR-6): catalogSnapshotUsable() stays off for one hour before the start and three hours after the end, because Wix may hold the
    // sale prices of the sale-listed products then. Until now that also switched the loading view back to the plain grey box for EVERY page (hoodie, poster, listing). Products outside the
    // sale lists keep their ordinary price in those hours, so they are drawn from the copy as inside the window; the sale-listed ones keep the grey price block until the margin is over.
    saleMarginOpen() {
      const now=Date.now(),start=Date.parse(this.bfConfig?.start),end=Date.parse(this.bfConfig?.end);
      return Number.isFinite(start)&&Number.isFinite(end)&&!this.bfActive()&&((now>=start-3600000&&now<start)||(now>=end&&(now<end+3*3600000||Date.parse(this.catalogSnapshot?.generatedAt)<end)));
    }
    saleListed(productId) {const bf=this.bfConfig;return !!productId&&(!!this.bf?.BF_PRODUCT_IDS?.includes(productId)||!!bf?.products?.[productId]||!!bf?.digital?.products?.[productId]);}
    saleEarlyModel() {
      if(this.saleModelSource!==this.catalogSnapshot||!this.saleModel){this.saleModelSource=this.catalogSnapshot;this.saleModel=this.snapshotModel(this.catalogSnapshot.products);}
      return this.saleModel;
    }
    catalogSnapshotUsable() {
      const s=this.catalogSnapshot,now=Date.now(),at=Date.parse(s?.generatedAt),bf=this.bfConfig;
      if(!this.catalogSnapshotFresh())return false;
      if(this.bfActive()||this.campaign?.active(this.campaignConfig,'wix'))return false;
      const start=Date.parse(bf?.start),end=Date.parse(bf?.end);
      if(Number.isFinite(start)&&Number.isFinite(end)&&((now>=start-3600000&&now<end+3*3600000)||(at<start&&now>=start)||(at<end&&now>=end)))return false;
      return true;
    }
    snapshotSlugId(slug) {if(!slug)return null;const row=this.catalogSnapshotUsable()?this.catalogSnapshot.products.find(p=>p.slug&&p.slug.normalize('NFC')===slug):null;return row?.productId||null;}
    // First live Velo catalogue after the loading view showed our copy: compare the numbers and count the result once per page (step-snapshot-match / step-snapshot-mismatch).
    checkSnapshotPrices() {
      if(!this.snapshotShown||this.snapshotChecked||!Array.isArray(this.catalogue?.products)||!Array.isArray(this.catalogSnapshot?.products))return;
      this.snapshotChecked=true;const diff=[],cents=n=>Number.isFinite(n)?Math.round(n*100):null;
      for(const live of this.catalogue.products){
        const ours=this.catalogSnapshot.products.find(p=>p.productId===live.productId);if(!ours)continue;
        for(const key of ['price','discountedPrice'])if(cents(live[key])!==cents(ours[key]))diff.push({id:live.productId,field:key,ours:ours[key],live:live[key]});
        if(live.inStock!==ours.inStock)diff.push({id:live.productId,field:'inStock',ours:ours.inStock,live:live.inStock});
        for(const v of live.variants||[]){const o=(ours.variants||[]).find(x=>this.bf?.sameChoices?.(x.choices,v.choices));if(!o||cents(o.price)!==cents(v.price)||o.inStock!==v.inStock||o.visible!==v.visible)diff.push({id:live.productId,field:'variant',choices:v.choices,ours:o?[o.price,o.inStock,o.visible]:null,live:[v.price,v.inStock,v.visible]});}
      }
      this.snapshotDiff=diff;try{this.funnel?.snapshotCheck?.(!diff.length);}catch(e){}
    }
    giftSnapshotUsable() {
      const s=this.priceSnapshot,c=this.campaignConfig,now=Date.now();
      if(!s||!c||s.schema!==1||s.campaign!=='gift-week-202611'||s.referenceRevision!==c?.referenceRevision||s.start!==c.start||s.end!==c.end||c.end!=='2026-11-08T23:59:00+01:00'||!this.campaign?.active(c,'wix')||!Array.isArray(s.products)||now<Date.parse(s.generatedAt)||!Number.isFinite(Date.parse(s.generatedAt)))return false;
      if(this.snapshotValidatedConfig===c&&this.snapshotValidatedData===s)return this.snapshotValidation;
      this.snapshotValidatedConfig=c;this.snapshotValidatedData=s;
      return this.snapshotValidation=Object.entries(c.products||{}).length===91&&Object.entries(c.products).every(([id,ref])=>{const p=s.products.find(p=>p.productId===id);return p&&p.visible===true&&p.currency==='EUR'&&Math.round(p.price*100)===Math.round(ref.sale*100)&&Math.round(p.discountedPrice*100)===Math.round(ref.sale*100)&&(ref.variants||[]).every(v=>p.variants?.some(n=>Object.keys(v.choices).every(k=>n.choices[k]===v.choices[k])&&Math.round(n.price*100)===Math.round(v.sale*100)));});
    }
    previewModel() {
      if(this.catalogue)return this.model;
      if(!this.snapshotUsable())return null;
      const source=this.snapshotRows();
      // The first T-shirt render and each size choice ask for this same
      // read-only preview several times. Recheck freshness on every lookup.
      // Keep choices on the element, never treat a preview as a live model.
      if(!source||this.campaignConfig||this.bfConfig||source!==this.catalogSnapshot?.products||
         this.context?.mode!=='product'||!this.context.productId||
         !/^(?:\/de)?\/product-page\/[^/]+-t-shirt(?:-\d+)?\/?$/i.test(location.pathname))
        return this.snapshotModel(source);
      const key=[this.mount,location.pathname,this.context.productId,this.catalogSnapshot,source,
        this.catalogSnapshot.generatedAt,this.layer,this.presentation,this.bindings,this.external,this.definitions,this.gift];
      const cached=this.shirtPreviewModel;
      if(cached&&key.every((entry,i)=>cached.key[i]===entry))return cached.model;
      const model=this.snapshotModel(source);
      this.shirtPreviewModel={key,model};
      return model;
    }
    snapshotModel(source) {
      const rows=source.filter(p=>p.visible&&(!PRODUCT_VIEW_ALIASES[p.productId]||['framed','canvas'].includes(PRODUCT_VIEW_ALIASES[p.productId].format))&&!this.gift?.isGiftId(p.productId)).map(row=>this.nativeProductRow(row));
      const products=[...this.layer.adaptWixProducts(rows,this.presentation),...this.layer.adaptExternalProducts(this.external)];
      // Match findIndex, including duplicates and products outside presentation.
      const ranks=new Map();
      this.presentation.forEach((item,i)=>{if(!ranks.has(item.id))ranks.set(item.id,i);});
      products.sort((a,b)=>(ranks.get(a.id)??-1)-(ranks.get(b.id)??-1));
      for(const p of products){if(this.isFreeExternal(p))continue;const ref=this.campaign.entry(this.campaignConfig,p);if(p.source==='external'&&ref&&this.campaign.active(this.campaignConfig,this.campaign.systemOf(p)))p.priceCents=this.campaign.saleCents(Math.round(ref.price*100));}
      const model=this.layer.createCatalogModel(products,this.definitions);
      model.products.push(...(this.soonProducts?.()||[]));
      return model;
    }
    loadingAction(product,primary=false) {
      const de=this.campaignGerman(),label=product?.requiresOptions?(de?'Optionen':'Options'):(de?'In den Warenkorb':'Add to cart');
      return `<button type="button" class="${primary?'primary':'outline'}" data-action="preview-wait" aria-disabled="true" aria-busy="true">${esc(label)} · ${de?'Lädt':'Loading'}</button><span class="sr-only" role="status" data-preview-notice></span>`;
    }
    skeletonCatalog() {
      const preview=this.previewModel();if(preview)return this.skeletonModel=preview;
      if(this.skeletonModel)return this.skeletonModel;
      const rows=this.presentation.filter(item=>item.wixProductId).map(item=>{const binding=this.bindings.find(entry=>entry.wixProductId===item.wixProductId);return {id:item.wixProductId,name:item.name,productType:binding?.nativeProductType,collectionIds:binding?.nativeCategoryIds||[],visible:true,stock:{inStock:true},priceData:{price:0,currency:'EUR'},productPageUrl:'https://www.walkofberlin.com/',description:'',media:{mainMedia:{image:{url:''}}},productOptions:[]};});
      const products=[...this.layer.adaptWixProducts(rows,this.presentation),...this.layer.adaptExternalProducts(this.external)];
      products.sort((a,b)=>this.presentation.findIndex(item=>item.id===a.id)-this.presentation.findIndex(item=>item.id===b.id));
      return this.skeletonModel=this.layer.createCatalogModel(products,this.definitions);
    }
    skeletonBar(model,current) {return `<aside class="shopbar"><div class="wrap shopbar-inner"><span class="shopbar-home">${STORE_LOGO}</span><nav class="tabs">${model.tabs.map(tab=>`<a ${current===tab.id?'aria-current="page"':''}>${esc(tab.label)}</a>`).join('')}</nav><span class="cart-link">Cart ${sk('sk-count')}</span></div></aside>`;}
    skeletonCard(product,feature=false,eager=false) {
      if(this.catalogue||this.snapshotUsable()||this.saleListing)return `<article class="${feature?'feature':'card'}" data-product="${product.id}">${this.tile(product)}<div class="${feature?'feature-copy':'card-copy'}"><span class="type">${esc(this.cardType(product,this.skeletonModel))}</span><a class="product-name" href="${esc(editionHref(product.productUrl))}">${esc(this.productDisplayName(product))}</a>${feature?`<p>${esc(this.layer.cardSummary(product.cardSummary||product.description))}</p>`:''}<span class="place">${esc(product.place)}</span><div class="card-bottom"><span class="price">${this.campaignPrice(product)}</span>${this.loadingAction(product)}</div></div></article>`;

      if(legacyGiftPresentation()){
      const source=this.image(product);
      return `<article class="${feature?'feature':'card'}"><div class="tile ${product.imageFit==='cover'?'cover':''} ${product.visualOverlay?'audio-device-card':''}">${source?`<img class="tile-photo" src="${esc(source)}" alt="" decoding="async">`:''}</div><div class="${feature?'feature-copy':'card-copy'}"><span class="type">${esc(this.cardType(product,this.skeletonModel))}</span><span class="product-name">${esc(this.productDisplayName(product))}</span>${feature?`<p>${esc(this.layer.cardSummary(product.cardSummary||product.description))}</p>`:''}<span class="place">${esc(product.place)}</span><div class="card-bottom"><span class="price">${sk('sk-price')}</span>${sk('sk-button')}</div></div></article>`;
    
      }
      const preview=product.group==='apparel'?product.apparelMedia?.colors?.[product.apparelMedia.defaultColor]?.cardPreview:null,source=preview?.image?this.productMedia(preview.image):this.image(product);   // the same card picture as tile()
      return `<article class="${feature?'feature':'card'}"><div class="tile ${product.imageFit==='cover'?'cover':''} ${product.visualOverlay?'audio-device-card':''}">${source?`<img class="tile-photo" src="${esc(source)}" alt=""${imageAttrs(source,'card',eager)}>`:''}</div><div class="${feature?'feature-copy':'card-copy'}"><span class="type">${esc(this.cardType(product,this.skeletonModel))}</span><span class="product-name">${esc(this.productDisplayName(product))}</span>${feature?`<p>${esc(this.layer.cardSummary(product.cardSummary||product.description))}</p>`:''}<span class="place">${esc(product.place)}</span><div class="card-bottom"><span class="price">${sk('sk-price')}</span>${sk('sk-button')}</div></div></article>`;
    }
    skeletonShop(route,model) {
      const resolved=this.navigation.resolveStoreRoute({categorySlug:route.categorySlug||'all-products',search:location.search});
      const category=resolved.ok?resolved.category:'all',filter=resolved.ok?resolved.filter:'all';
      // A landing page draws its own heading and cards here too; the normal Store skeleton showed for over a second first (Yusuf, 30 Oct 2026).
      const landing=this.navigation.storeLanding(this.navigation,route.categorySlug,location.search);
      if(landing)return this.skeletonLanding(landing,model,category);
      const selected=category==='all'?null:model.getCategoryView(category,filter);
      return `${this.skeletonBar(model,selected?category:'all')}<section class="wrap intro"><h1 class="lead">${esc(this.shopTitle(selected,selected?.filters.find(item=>item.id===filter)))}</h1>${selected?.filters.length?`<nav class="chips"><a>${esc(selected.allFilterLabel)}</a>${selected.filters.map(item=>`<a ${item.id===filter?'aria-current="page"':''}>${esc(item.label)}</a>`).join('')}</nav>`:''}</section>${(selected?[selected]:model.sections).map(section=>`<section class="wrap shelf"><div class="section-head"><div class="section-title"><h2>${esc(section.title)}</h2><span class="meta">${esc(section.description)}</span></div>${section.moreCategoryId?`<a>${esc(section.moreLabel)} →</a>`:''}</div><div class="${section.layout==='feature'?'feature-grid':'grid'}${selected?' category-grid':''}">${section.products.map(product=>this.skeletonCard({...product,imageFit:product.imageFit||section.imageFit},section.layout==='feature')).join('')}</div></section>`).join('')}`;
    }
    skeletonLanding(page,model,category) {
      const view=page.category?model.getCategoryView(page.category,'all'):null;
      const products=(page.productIds?page.productIds.map(id=>model.products.find(product=>product.wixProductId===id||product.id===id)).filter(Boolean):view?.products||[]).map(product=>{const item={...product,...page.cards?.[product.id]};if(page.utm!==false){const target=new URL(item.productUrl);target.searchParams.set('utm_source','store');target.searchParams.set('utm_campaign','gift-week-202611');target.searchParams.set('utm_content','store-gifts-'+(page.lang||'de'));item.productUrl=target.href;}return item;});
      const cards=products.map(product=>this.skeletonCard({...product,imageFit:product.imageFit||view?.imageFit||'contain'}));
      if(page.voucher){
        const rows=this.catalogue?.products||this.snapshotRows();
        const offers=rows?this.gift?.giftOffers({products:rows},this.presentation,money).map(o=>({...o,campaignHtml:this.campaignPrice({source:'wix',wixProductId:o.id,currency:o.row.currency,priceCents:Math.round(o.price*100)},o.price)})):[];
        const card=offers?.length?this.giftTaxed(this.gift.giftCardHtml(offers,page.voucher,{assetUrl:asset,printUrl:url(this.navigation.STORE_PERSONALISED_PRODUCT)})).replace(/data-action="gift-add"/g,'data-action="preview-wait" aria-disabled="true" aria-busy="true"'):'';
        if(card)cards.splice(page.voucher.after,0,card);else if(page.voucher)cards.splice(page.voucher.after,0,this.giftTaxed(this.gift?.giftCardHtml?.(this.giftOffersAll(),page.voucher,{assetUrl:asset,printUrl:url(this.navigation.STORE_PERSONALISED_PRODUCT),redirecting:this.cartRedirect==='gift'})||''));
      }
      return `${this.skeletonBar(model,category==='all'?'all':category)}<section class="wrap intro" lang="${esc(page.lang||'de')}"><h1 class="lead">${esc(page.title)}</h1>${this.introHtml(page.text,page.lang||'de')}</section><section class="wrap shelf"><div class="grid category-grid">${cards.join('')}</div></section>`;
    }
    skeletonProduct(route,model) {
      if(linePath())return this.shopbar();

      const personalizedTree=this.treeBody(true);if(personalizedTree)return this.shopbar()+personalizedTree;
      const early=this.earlyProductHtml(route);if(early)return this.skeletonBar(model,'all')+early;
      const ysView=this.earlyYsHtml(route);if(ysView)return this.skeletonBar(model,'all')+ysView;
      const cfgView=this.earlyConfiguratorHtml(route);if(cfgView)return this.skeletonBar(model,'all')+cfgView;
      const giftView=this.earlyGiftHtml(route);if(giftView)return this.skeletonBar(model,'all')+giftView;
      const meta=route.productId?this.presentation.find(entry=>entry.wixProductId===route.productId):null,baseProduct=route.productId?model.products.find(p=>p.wixProductId===route.productId):undefined,configuredDigital=this.isConfiguredDigitalRoute();
      const digitalRow=configuredDigital?(this.catalogue?.products||this.snapshotRows())?.find(p=>p.productId===this.ysMod?.YS_DIGITAL_ID):null;
      const priced=configuredDigital&&baseProduct&&digitalRow?{...baseProduct,wixProductId:digitalRow.productId,requiresOptions:false,priceFrom:false,priceCents:Math.round(digitalRow.discountedPrice*100)}:baseProduct,hasPrice=!!priced&&(!configuredDigital||!!digitalRow)&&(!!this.catalogue||this.snapshotUsable());
      const german=this.campaignGerman()?this.navigation.GIFT_CARDS_DE?.[priced?.id]:null;let item=german?{...meta,...german}:meta;
      // German loading view uses the same name/place translation as the finished design 2 page (18 Nov 2026: clothing showed English first).
      if(item&&this.campaignGerman()&&typeof this.d2product==='function')try{const d=this.d2product({...item,id:priced?.id||item.id});item={...item,name:d.name,place:d.place};}catch(e){}
      const digital=configuredDigital||item?.kind==='digital';
      const row=hasPrice?(this.catalogue?.products||this.snapshotRows()).find(p=>p.productId===priced.wixProductId):null,pack=hasPrice?this.posterPack(priced,row):null;
      const choices=!configuredDigital&&route.productId===this.ysMod?.YS_PRODUCT_ID?this.ysMod.ysChoices({}):pack?.priceRow?.choices;
      const selected=choices?row?.variants?.find(v=>Object.keys(choices).every(k=>v.choices[k]===choices[k])):null;
      const priceHtml=hasPrice?this.campaignPrice(priced,selected?.price,choices):sk('sk-price');
      const hoodieLead=['hoodie','tote'].includes(item?.apparelKind)?this.layer?.apparelMedia(item,pack?.choices?.Color)?.lead:null;
      const source=hoodieLead?this.productMedia(hoodieLead.image):item?.group==='apparel'&&item.apparelMedia?this.image(item):item?.image?this.productMedia(item.image):'',photo=source?`<img src="${esc(source)}" alt=""${imageAttrs(source,'product',true)}>`:'';
      return `${this.skeletonBar(model,'all')}<div class="wrap"><nav class="breadcrumb"><span>Store</span> / ${item?esc(this.productDisplayName(item)):sk('sk-crumb')}</nav><section class="product-layout"><div class="product-title">${item?`<h1>${esc(this.productDisplayName(item))}</h1><span class="place">${esc(item.place)}</span>`:`<h1>${sk('sk-title')}</h1>`}<span class="price sk-price-line">${priceHtml}</span></div><div class="gallery"><div class="gallery-stage">${photo}</div><div class="thumbnails"><span class="thumb">${photo}</span></div></div><div class="buy-box"><p class="spec">${item?esc(item.typeLine):sk('sk-crumb')}</p><div class="buy-row ${digital?'no-qty':''}">${digital?'':sk('sk-qty')}${hasPrice?this.loadingAction(priced,true):sk('sk-primary')}</div><div class="delivery">${sk('sk-line sk-w100')}${sk('sk-line sk-w60')}</div></div></section><div class="product-info"><section class="story"><h2>${digital?'About this download':'The story behind this print'}</h2>${sk('sk-line sk-w100')}${sk('sk-line sk-w100')}${sk('sk-line sk-w100')}${sk('sk-line sk-w60')}</section></div></div>`;
    }
    // Cart loading view (30 Nov 2026, audit CN-1, CN-2, CN-4): drawn from the last cart this browser knew (cartMemoryRead): an empty cart shows the empty page, a cart with items shows that many lines in their groups with the order summary, and a cart that is not known shows one neutral grey panel, never a made-up cart.
    skeletonCart(model) {
      const bar=this.skeletonBar(model,'all'),stored=cartMemoryRead(),unknown=!stored,memory=stored||{count:0,groups:[]};
      // A cart that is not known (first visit, new tab) draws the EMPTY cart page's own markup with its words and pictures hidden and grey blocks in their place (30 Nov 2026, second pass): the most common case, an empty cart, then never moves, and the heading sits where the empty page has it.
      if(!memory.count){const keptModel=this.model;let cards='';try{this.model=model;const t=document.createElement('template');t.innerHTML=this.rbEmpty?this.rbEmpty(model):model.products.filter(p=>p.fulfilment.cartEligible).slice(0,3).map(p=>this.card(p)).join('');for(const price of t.content.querySelectorAll('.price'))price.innerHTML=sk('sk-price');for(const image of t.content.querySelectorAll('img[src]')){image.dataset.earlySrc=image.getAttribute('src');image.removeAttribute('src');image.removeAttribute('srcset');}cards=t.innerHTML;}catch{cards='';}finally{this.model=keptModel;}return `${bar}<section class="wrap empty${unknown?' cart-sk-unknown':''}"${unknown?' aria-busy="true"':''}><h1>${unknown?(this.campaignGerman()?'Dein Warenkorb':'Your cart'):'Your cart is empty.'}</h1><p>Explore Berlin prints, or listen to a city walk.</p><a class="primary" href="${esc(this.storeHref())}">Browse the shop</a><div class="grid">${cards}</div></section>`;}
      const line=kind=>`<article class="cart-line" data-sk-kind="${kind}"><div class="line-image"></div><div class="line-main"><h3>${sk('sk-line sk-w60 sk-heading')}</h3>${sk('sk-line sk-w40')}<div class="line-bottom">${sk('sk-qty')}<span class="price">${sk('sk-price')}</span></div></div></article>`;
      const groups=memory.groups.map(([kind,lines])=>`<section class="cart-group"><h2>${CART_GROUP_LABELS[kind]}</h2>${Array.from({length:lines},()=>line(kind)).join('')}</section>`).join('');
      const ships=memory.groups.some(([kind])=>kind===0||kind===3),mobile=!!globalThis.matchMedia?.('(max-width:740px)').matches;
      return `${bar}<section class="wrap cart-page cart-mode${mobile?' mobile-cart-checkout':''}"${mobile?' style="--mobile-checkout-height:260px"':''}><h1>Your cart <span class="meta">(${memory.count} ${memory.count===1?'item':'items'})</span></h1><div class="cart-layout"><div>${groups}<details class="promo"><summary>Promo code</summary></details></div><aside class="order-summary"><h2>Order summary</h2><div class="summary-row"><span>Subtotal</span><strong>${sk('sk-amount')}</strong></div><form class="cart-sk-form"><p class="destination-label">${ships?'Delivery destination':'Billing destination for tax'}</p><div class="address-grid">${sk('sk-field')}${sk('sk-field')}</div></form><div class="quote-area"><div class="native-cart-bottom" aria-hidden="true">${ships?`<div class="summary-row"><span>Delivery</span><strong>${sk('sk-amount')}</strong></div>`:''}<div class="summary-row"><span>Tax</span><strong>${sk('sk-amount')}</strong></div><div class="summary-row"><span>Estimated total</span><strong>${sk('sk-amount')}</strong></div></div><div class="checkout-area">${sk('sk-reason')}${this.legalBox()}${sk('sk-primary')}${sk('sk-note')}<span class="sk-link-row">${sk('sk-label')}</span></div></div>${this.cartTrustHtml({skeleton:true})}${this.withdrawButton()}</aside></div></section>`;
    }
    showWhenStyled(box) {
      const link=this.ensureLink(),reveal=()=>{if(box.isConnected&&box.hidden)box.hidden=false;if(box.querySelector('[data-early-ys],[data-early-gift]')){this.releaseHomePaint();}if(this.skeletonRoute().mode!=='cart')document.documentElement.classList.add('bw-shop-preview-p19');this.style.minHeight='';this.style.display='';this.ysEarlyRestore(box);};
      const sheets=[link,box.querySelector('link[data-tree-style]')].filter(s=>s&&!s.sheet&&!s.dataset.settled);
      if(!sheets.length){reveal();return;}
      let remaining=sheets.length;
      for(const sheet of sheets){
        const done=()=>{sheet.dataset.settled='1';if(!--remaining)reveal();};
        sheet.addEventListener('load',done,{once:true});if(sheet!==link)sheet.addEventListener('error',done,{once:true});
      }
    }
    // Returns true when a skeleton is in place. Needs the static data; the box stays hidden until the stylesheet is applied, so unstyled markup is never visible.
    renderSkeleton() {
      if(!this.layer||!this.presentation)return false;
      let box=this.shadowRoot.querySelector('.skeleton');
      try {
        const route=this.skeletonRoute(),listing=!['cart','product'].includes(route.mode)&&!this.catalogue&&!this.snapshotUsable()&&this.saleListingUsable(),ysPicture=!!this.ysEarlyModule(route),key=ysPicture?['ys-picture',route.productId,this.campaignGerman()].join('|'):[route.mode,route.productId||'',route.categorySlug||'',this.catalogue?'live':this.snapshotUsable()?'snapshot':listing?'sale':'loading',this.campaignGerman(),this.idLost()?'no id':'',this.earlyData(route)?JSON.stringify([this.posterChoices?.[route.productId]||null,this.view,this.quantity,!!this.earlyAdd]):''].join('|');
        // 1 Dec 2026: a copy Wix swapped in shows the carried house box (adoptBox) and fetches the house module (load); until the module is here this render would draw the generic product box for 30 to 90 ms, so the carried box stays.
        if(box&&!ysPicture&&YSHOUSE.posterId&&String(box.dataset.key||'').startsWith('ys-picture|'+YSHOUSE.posterId+'|')&&YS_HOUSE_SW.on===true&&!this.ysModHouse&&this.ysEarlyKind(route)){if(box.hidden)this.showWhenStyled(box);return true;}
        if(box&&box.dataset.key===key){if(box.hidden&&!this.earlyTextPending(route))this.showWhenStyled(box);return true;}
        const model=listing?this.saleEarlyModel():this.skeletonCatalog(),keptModel=this.skeletonModel;let body;
        this.saleListing=listing;if(listing)this.skeletonModel=model;
        try{body=(route.mode==='cart'?this.skeletonCart(model):route.mode==='product'?this.skeletonProduct(route,model):this.skeletonShop(route,model)).replace('</aside>','</aside>'+this.campaignBanner());}
        finally{this.saleListing=false;if(listing)this.skeletonModel=keptModel;}
        // 26 Dec 2026: a list carried over from before (page-place.js) stays until this drawing has products of its own.
        if(box&&box.dataset.key==='carried'&&!['cart','product'].includes(route.mode)&&!body.includes('data-product=')&&box.querySelector('article[data-product]')){if(box.hidden)this.showWhenStyled(box);return true;}
        if(!box){this.ensureLink();box=document.createElement('div');box.className='skeleton';box.setAttribute('aria-busy','true');box.hidden=true;this.shadowRoot.append(box);}
        const innerFocus=this.treeUI?.host.contains(this.shadowRoot.activeElement)?this.shadowRoot.activeElement:null;
        box.dataset.key=key;box.innerHTML=`<p class="sr-only" role="status">Loading the store</p><div>${body}</div>`;
        if(box.querySelector('[data-tree-host]')){this.mountTree();innerFocus?.focus({preventScroll:true});}
        if(!this.catalogue&&!this.giftSnapshotUsable()&&route.mode!=='cart'&&(this.catalogSnapshotUsable()||listing||box.querySelector('[data-early]')))this.snapshotShown=true;
        const early=!!box.querySelector('[data-early]');box.setAttribute('aria-busy',early||this.treeUI?'false':'true');if(this.treeUI)box.querySelector(':scope > .sr-only')?.remove();if(early){box.querySelector(':scope > .sr-only')?.remove();this.saveEarly();if(!this.earlyCounted){this.earlyCounted=true;this.measure('earlyStep','shown');}}
        if(box.querySelector('[data-early-ys],[data-early-gift]'))ysBoxCarry={path:location.pathname,key,html:box.innerHTML};
      }catch{box?.remove();return false;}
      if(!(box.hidden&&this.earlyTextPending()))this.showWhenStyled(box);this.watchSize(box);return true;
    }
    render() {
      if(this.configuredFailure&&(this.isConfiguredDigitalRoute()||this.needsTreeEditor())){this.renderConfiguredFailure();return;}
      this.previewPriceHeights=this.previewPriceHeights||new Map();
      for(const card of this.shadowRoot.querySelectorAll('.skeleton article[data-product]')){const height=card.querySelector('.price')?.getBoundingClientRect().height;if(height>0)this.previewPriceHeights.set(card.dataset.product,Math.max(height,this.previewPriceHeights.get(card.dataset.product)||0));}
      if(linePath()&&this.lineLoading())return;
      this.giftAsk?.();
      const skeleton=!this.revealed&&!this.hidden?this.renderSkeleton():false;
      // Listings need no hidden second product tree while the bridge is loading.
      if(skeleton&&this.design2Installed&&this.context.mode==='shop')return;
      if(!this.layer||!this.model){
        if(!skeleton){if(this.layer)this.shadowRoot.innerHTML=`<link rel="stylesheet" href="${esc(asset('storefront.css'))}"><div class="bridge-loading" role="status">Loading the store…</div>`;else this.ensureLink();}
        return;
      }
      const open=this.shadowRoot.querySelector('dialog.drawer')?.open;
      const focus=this.shadowRoot.activeElement;
      const focusAction=focus?.dataset.action,focusLine=focus?.dataset.line;
      const keep=this.revealed||this.hidden?null:this.shadowRoot.querySelector('.skeleton');
      // A newer live value can remove a sale disclosure. Keep its measured space so the next row stays put.
      this.previewPriceHeights=this.previewPriceHeights||new Map();
      if(keep)for(const card of keep.querySelectorAll('article[data-product]')){const price=card.querySelector('.price'),height=price?.getBoundingClientRect().height;if(height>0)this.previewPriceHeights.set(card.dataset.product,Math.max(height,this.previewPriceHeights.get(card.dataset.product)||0));}

      // The <link> node stays in the shadow root across renders. Removing and re-inserting it drops the stylesheet for a frame (":host" display included), which showed as a one-frame layout jump when the real surface replaced the skeleton.
      // 1 Dec 2026 (Yusuf: zoomed into the house print on a phone, "bir anda cart'a gitti"): the two picture zoom views (gallery-zoom.js gz-dialog, the house viewer ys-hviewer) stay open across
      // a render (the Black Friday catalogue read re-renders every 15 s), and the cart drawer is found by its class: the first <dialog> was the house viewer, so a render took it for an open cart and opened the drawer.
      const sheet=this.ensureLink(),surface=document.createElement('template');
      surface.innerHTML=`<div class="surface" ${this.revealed?'':'hidden'}>${this.shopbar()}${this.campaignBanner()}${this.error?`<div class="native-error" role="alert">${esc(this.errorMessage())} <button class="text-button" data-action="refresh">Refresh cart</button></div>`:''}${this.context.mode==='product'?this.product():this.context.mode==='cart'?this.cartPage():this.shop()}${this.makerNote?.()||''}<p class="sr-only" role="status" aria-live="polite">${esc(this.notice)}</p><dialog class="drawer" aria-label="Shopping cart"><div class="drawer-heading"><h2>Cart (${this.cart?this.cart.count:'…'})</h2><button class="icon-button" data-action="close-drawer" aria-label="Close cart">${BW_CLOSE_SVG}</button></div>${this.notice?`<p class="notice">${esc(this.notice)}</p>`:''}${this.cart?this.lines():''}<div class="drawer-subtotal summary-row"><span>Subtotal</span><strong>${esc(textMoney(this.cart?.subtotal))}</strong></div><p class="delivery">${esc(this.drawerDeliveryNote())}</p>${this.cart?.count&&this.context.mode!=='cart'?this.legalBox():''}<div class="drawer-actions"><a class="primary" href="${cartPageUrl(this.cartGerman())}" data-drawer-checkout>Checkout</a><button class="text-button" data-action="close-drawer">Continue shopping</button></div>${this.cartTrustHtml({compact:true})}</dialog></div>`;
      // Keep the product paragraph with its own item, before suggestions for other products.
      if(this.context.mode==='product'){
        const descriptionNote=surface.content.querySelector('[data-product-description-note]');
        if(descriptionNote)surface.content.querySelector('[data-d2-recommendations]')?.before(descriptionNote.parentElement);
      }
      // Gift configurators keep their design in the page: while one is mounted, refresh only what is around it (also
      // the error line after an unconfirmed cart answer, so the buyer's design stays).
      const giftLive=this.shadowRoot.querySelector('.surface [data-gift-frame]');
      if(giftLive?.giftBridge&&this.revealed&&!keep&&!giftLive.closest('.surface').hidden&&surface.content.querySelector('[data-gift-frame]')){
        const fresh=s=>surface.content.querySelector(s),live=s=>this.shadowRoot.querySelector('.surface '+s);
        if(fresh('.shopbar')&&live('.shopbar'))live('.shopbar').replaceWith(fresh('.shopbar'));
        live('.native-error')?.remove();
        if(fresh('.native-error'))giftLive.before(fresh('.native-error'));
        if(fresh('.gift-about')&&!live('.gift-about'))giftLive.after(fresh('.gift-about'));   // the model can arrive after the frame
        // The 3D editor can mount before the catalogue. Refresh the rows in the
        // existing details block, preserving the editor, user input and open disclosures.
        const currentAbout=live('.gift-about'),nextAbout=fresh('.gift-about');
        if(currentAbout&&nextAbout&&this.catalogue){
          const selector=':scope > [data-d2-recommendations]';
          const current=[...currentAbout.querySelectorAll(selector)],next=[...nextAbout.querySelectorAll(selector)];
          if(current.length!==next.length||current.some((row,i)=>!row.isEqualNode(next[i]))){
            if(current.length)current[0].before(...next);else currentAbout.append(...next);
            for(const row of current)row.remove();
          }
        }
        if(fresh('p.sr-only[role=status]')&&live('p.sr-only[role=status]'))live('p.sr-only[role=status]').textContent=fresh('p.sr-only[role=status]').textContent;
        if(fresh('dialog.drawer')&&live('dialog.drawer'))live('dialog.drawer').innerHTML=fresh('dialog.drawer').innerHTML;
        giftLive.giftRefresh?.();
        return;
      }
      // 16 Dec 2026: a full redraw starts My Line again in the middle of add to cart. While its frame is mounted, refresh only the shop bar, the status line and the cart drawer.
      const mlLive=this.shadowRoot.querySelector('.surface [data-ml-frame]');
      const mlSurface=mlLive?.closest('.surface');
      if(mlLive?.mlBridge&&this.revealed&&!keep&&mlSurface&&!mlSurface.hidden&&!this.error&&surface.content.querySelector('[data-ml-frame]')){
        const fresh=s=>surface.content.querySelector(s),live=s=>this.shadowRoot.querySelector('.surface '+s);
        if(fresh('.shopbar')&&live('.shopbar'))live('.shopbar').replaceWith(fresh('.shopbar'));
        if(fresh('p.sr-only[role=status]')&&live('p.sr-only[role=status]'))live('p.sr-only[role=status]').textContent=fresh('p.sr-only[role=status]').textContent;
        if(fresh('dialog.drawer')&&live('dialog.drawer'))live('dialog.drawer').innerHTML=fresh('dialog.drawer').innerHTML;
        return;
      }
      const treeHost=this.treeUI?.host;
      const treeReplacement=surface.content.querySelector('[data-tree-host]');
      const treeFocus=treeHost?.contains(focus)?focus:null;
      if(this.revealed&&treeHost&&treeReplacement&&this.treeKey===location.href)treeReplacement.replaceWith(treeHost);
      // Catalogue and cart readbacks can redraw this page during playback.
      // Move the existing room player when the selected source is still the same.
      const roomPlayerSelector='.surface .gallery[data-room-fit="cover"] .gallery-stage > video.room';
      const playingRoom=this.shadowRoot.querySelector(roomPlayerSelector);
      const nextRoom=surface.content.querySelector(roomPlayerSelector);
      const sameRoom=playingRoom&&nextRoom&&playingRoom.getAttribute('src')===nextRoom.getAttribute('src');
      const resumeRoom=sameRoom&&!playingRoom.paused;
      if(sameRoom){nextRoom.removeAttribute('src');nextRoom.removeAttribute('autoplay');}
      // Leave the live editor in place while replacing only its surrounding
      // header and drawer.
      const lineBox=this.revealed&&!this.error&&surface.content.querySelector('[data-ml-frame]')&&
        this.shadowRoot.querySelector('[data-ml-loading]');
      if(lineBox){
        const editor=lineBox.querySelector('[data-ml-frame]');
        const templateFrame=surface.content.querySelector('[data-ml-frame]');
        for(const node of [...lineBox.childNodes])if(node!==editor)node.remove();
        const nodes=[...templateFrame.parentNode.childNodes],at=nodes.indexOf(templateFrame);
        editor.before(...nodes.slice(0,at));
        editor.after(...nodes.slice(at+1));
        lineBox.className='surface';
        lineBox.removeAttribute('data-ml-loading');
        lineBox.hidden=false;
        editor.mlInteractive=true;editor.mlActivate?.();editor.mlEnableOrder?.();
      }
      const oldNodes=[...this.shadowRoot.childNodes];
      if(lineBox)oldNodes.splice(oldNodes.indexOf(lineBox),1);
      for(const card of surface.content.querySelectorAll('article[data-product]')){const h=this.previewPriceHeights.get(card.dataset.product),price=card.querySelector('.price');if(h&&price)price.style.minHeight=h+'px';}
      if(sameRoom){
        sheet.after(surface.content);
        if(typeof nextRoom.parentElement.moveBefore==='function'){
          nextRoom.parentElement.moveBefore(playingRoom,nextRoom);
          nextRoom.remove();
        }else{
          nextRoom.replaceWith(playingRoom);
          if(resumeRoom)playingRoom.play().catch(()=>{});
        }
      }
      const shopTyping=focus?.matches?.('[data-sp-q],[data-sp-name]');   // 26 Dec 2026: the Personalised shop asks for a street and a name on the page itself, the same care as the 1928 box
      const typing=!keep&&shopTyping?oldNodes.find(node=>node.contains?.(focus)):!keep&&focus?.matches?.('[data-yb-q]')?oldNodes.find(node=>node.classList?.contains('skeleton')):null;   // a visitor is typing in the loading box: it leaves only after the page's own box has the cursor, so a phone keyboard stays open
      for(const node of oldNodes)if(node!==sheet&&node!==keep&&node!==typing&&!node.classList?.contains('buy-bar')&&!(node.matches?.('dialog.gz-dialog,dialog.ys-hviewer')))node.remove();
      if(!sameRoom&&!lineBox)sheet.after(surface.content);
      treeFocus?.focus({preventScroll:true});this.campaign?.tick(this.shadowRoot);
      const storeTabs=this.shadowRoot.querySelector('.shopbar .tabs'),activeTab=storeTabs?.querySelector('[aria-current]');if(activeTab&&storeTabs.scrollWidth>storeTabs.clientWidth)storeTabs.scrollLeft=Math.max(0,activeTab.offsetLeft-8);
      if(keep&&keep.hidden)this.showWhenStyled(keep);
      this.watchSize(this.shadowRoot.querySelector(keep?'.skeleton':'.surface')||this.shadowRoot.querySelector('.surface'));
      const dialog=this.shadowRoot.querySelector('dialog.drawer');
      dialog.addEventListener('close',()=>{this.shadowRoot.querySelector(`[data-action="add"][data-product="${this.lastAddedId||''}"]`)?.focus({preventScroll:true});});
      if(open&&this.revealed)dialog.showModal();
      this.paintDrawerGoing(dialog);
      if(focusAction)this.shadowRoot.querySelector(`[data-action="${focusAction}"]${focusLine?`[data-line="${CSS.escape(focusLine)}"]`:''}`)?.focus({preventScroll:true});
      void this.mountLine();void this.mountGift?.();this.mountCalendar();this.mountSign();if(shopTyping)this.d2shopTyping?.(focus);this.mountYs();typing?.remove();this.mountTree();void this.readTreeCartState();this.onCartViewport();this.queueAutoQuote();this.watchStageVideo();this.syncDeAssistant();
    }
    deAssistantContext() {
      const route=this.skeletonRoute();
      return {pathname:location.pathname,productId:this.context?.productId||route.productId||'',german:this.campaignGerman()};
    }
    deAssistantViewport() {
      const root=[...this.shadowRoot.children].find(n=>n.classList?.contains('bw-da-root'));
      if(!root)return;
      root.dataset.buyBarOpen=this.shadowRoot.querySelector('.buy-bar:not([hidden])')?'true':'false';
      root.dataset.cartDrawerOpen=this.shadowRoot.querySelector('dialog.drawer[open]')?'true':'false';
      if(!this.deAssistantYieldTick){
        this.deAssistantYieldTick=()=>{if(this.deAssistantYieldFrame)return;this.deAssistantYieldFrame=requestAnimationFrame(()=>{this.deAssistantYieldFrame=0;this.deAssistantYield();});};
        addEventListener('scroll',this.deAssistantYieldTick,{passive:true});addEventListener('resize',this.deAssistantYieldTick,{passive:true});
        try{new ResizeObserver(()=>this.deAssistantYieldTick?.()).observe(this);}catch(e){}   // 11 Dec 2026: a tree result changes the page under the button without a scroll
      }
      this.deAssistantYieldTick();
    }
    // 19 Dec 2026 review fixes (Yusuf: "Ertele ve hazırla"): on a phone the button also covered the review form's name field, so the write-review fields keep it clear on every product page.
    // 19 Dec 2026 (Yusuf: the button covered the end of the "30 x 40 cm" size field on a phone): the 1928/1979/house pages' own fields and buttons (.ys-layout select, input, textarea, button, summary) keep it clear too, phone only.
    // 7 Dec 2026 (Yusuf: "almanca asistan düğmesinin posteri örtmesini de düzelt"): on a phone the closed launcher steps aside while it
    // would sit on the tree poster, a 1928/1979/house/homes sheet or its quick Add to cart (or any [data-bw-da-keep-clear] box) and comes back once the poster has scrolled past.
    deAssistantYield() {
      const root=[...this.shadowRoot.children].find(n=>n.classList?.contains('bw-da-root'));
      if(!root||root.hidden)return;
      let cover=false;
      // Ad visitors (25 Dec 2026): on a desktop too it leaves the add button and the question before the cart free, where it lay on "Das Bild ist leer".
      const phone=matchMedia('(max-width:740px)').matches,wide=!phone&&this.shadowRoot.querySelector('.surface .ys-layout:is([data-ys-adv],[data-ys-lean])');
      if(root.dataset.panelOpen!=='true'&&(phone||wide)){
        const zone=(root.querySelector('[data-da-open]:not([hidden])')||root).getBoundingClientRect();
        if(zone.height>0)for(const el of this.shadowRoot.querySelectorAll(wide?'.surface .ys-layout:is([data-ys-adv],[data-ys-lean]) [data-bw-da-keep-clear]':'.bt-page.bt-matched .bt-art,.bt-page.bt-matched #bt-name,.bt-page.bt-matched [data-bt-gift-form] [type=submit],.ys-sheet,.homes-sheet,[data-ys-quickadd],[data-bw-da-keep-clear],.ys-layout .ys-mail,.ys-layout .ys-search,.ys-layout .ys-count-t,.ys-layout :is(select,input:not([type=hidden]),textarea,button,summary),.rw-reviews form :is(select,input:not([type=hidden]),textarea,button)')){
          const box=el.getBoundingClientRect();
          if(box.height>0&&box.bottom>zone.top-6&&box.top<zone.bottom+6&&box.right>zone.left&&box.left<zone.right){cover=true;break;}
        }
      }
      const next=cover?'true':'false';
      if(root.dataset.yield!==next)root.dataset.yield=next;
    }
    syncDeAssistant() {
      if(this.deAssistantCssLink&&!this.deAssistantCssLink.isConnected)this.shadowRoot.prepend(this.deAssistantCssLink);
      if(this.deAssistantRoot&&!this.deAssistantRoot.isConnected)this.shadowRoot.append(this.deAssistantRoot);
      if(this.deAssistantUi){this.deAssistantUi.sync();this.deAssistantViewport();return;}
      const ctx=this.deAssistantContext(),mode=this.context?.mode||this.skeletonRoute().mode;
      const eligible=ctx.german&&mode==='product'&&DE_ASSISTANT_SLUG_RE.test(ctx.pathname);
      const existing=this.deAssistantRoot||[...this.shadowRoot.children].find(n=>n.classList?.contains('bw-da-root'));
      if(!eligible){if(existing)existing.hidden=true;return;}
      if(!this.deAssistantCfgAsked){
        this.deAssistantCfgAsked=true;
        fetch(asset('data/assistant-config.json'),{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null).then(cfg=>{
          if(!this.isConnected||cfg?.enabled!==true)return;
          this.deAssistantConfig=cfg;
          this.syncDeAssistant();
        });
        return;
      }
      if(!this.deAssistantConfig||this.deAssistantConfig.enabled!==true)return;
      if(existing){this.deAssistantRoot=existing;if(!existing.isConnected)this.shadowRoot.append(existing);existing.hidden=false;this.deAssistantViewport();return;}
      const root=document.createElement('div');
      root.className='bw-da-root';
      root.innerHTML='<style>.bw-da-root{position:fixed;right:20px;bottom:20px;z-index:25;transition:opacity .15s}.bw-da-root[data-yield="true"]:not([data-panel-open="true"]){opacity:0;visibility:hidden;pointer-events:none;transition:opacity .15s,visibility 0s .15s}.bw-da-root[hidden],.bw-da-root[data-cart-drawer-open="true"]{display:none!important}.bw-da-launcher{display:inline-flex;align-items:center;gap:10px;min-height:46px;padding:0 18px 0 11px;border:0;border-radius:999px;background:#123D18;color:#FAFAF5;font:600 14px/1 "Space Grotesk",system-ui,sans-serif;letter-spacing:.01em;box-shadow:0 10px 28px rgba(18,61,24,.28),0 2px 6px rgba(18,61,24,.18);cursor:pointer}.bw-da-launcher-dot{width:24px;height:24px;display:grid;place-items:center;border-radius:50%;background:#FFE600;color:#123D18}.bw-da-launcher-dot::before{content:"?";font:700 14px/1 system-ui,sans-serif}@media(max-width:740px){.bw-da-root{right:12px;bottom:calc(14px + env(safe-area-inset-bottom,0px))}.bw-da-root[data-buy-bar-open="true"]{bottom:calc(82px + env(safe-area-inset-bottom,0px))}}</style><button type="button" class="bw-da-launcher" data-da-open aria-expanded="false" aria-label="Produktassistent öffnen: Frage zum Druck?"><span class="bw-da-launcher-dot" aria-hidden="true"></span><span>Frage zum Druck?</span></button>';
      this.deAssistantRoot=root;
      if(matchMedia('(max-width:740px)').matches)root.dataset.yield='true';   // starts stepped aside; the check below shows it only where it covers nothing (before, it showed for one frame and vanished)
      this.shadowRoot.append(root);
      this.deAssistantViewport();
      root.querySelector('[data-da-open]')?.addEventListener('click', async ()=>{
        if(this.deAssistantLoading||this.deAssistantUi)return;
        this.deAssistantLoading=true;
        try{
          const mod=await import(asset('de-product-assistant.js'));
          let routes=this.deliveryRoutes||null;
          if(!routes){try{const rr=await fetch(asset('data/delivery-routes.json'));if(rr.ok)routes=this.deliveryRoutes=await rr.json();}catch{}}
          this.deAssistantUi=mod.mountDeProductAssistant({
            shadowRoot:this.shadowRoot,
            cssHref:asset('de-product-assistant.css'),
            getContext:()=>this.deAssistantContext(),
            config:this.deAssistantConfig,
            deliveryRoutes:routes,
          });
          this.deAssistantRoot=this.deAssistantUi?.root||root;
          this.deAssistantCssLink=this.deAssistantUi?.cssLink||null;
          this.deAssistantUi?.openPanel();
        }finally{this.deAssistantLoading=false;}
      },{once:true});
    }
    // A data-inview video plays muted only while half of it is on screen and the tab is visible; it pauses when scrolled away or the tab is hidden.
    watchStageVideo() {
      this.stageVideoObserver?.disconnect();this.stageVideoObserver=null;this.stageVideoSync=null;
      // Every copy is watched: the skeleton and the hidden surface each hold one, and only the copy on screen may play.
      const videos=[...this.shadowRoot.querySelectorAll('.gallery-stage > video[data-inview]')].filter(video=>!video.controls);
      if(!videos.length||typeof IntersectionObserver!=='function')return;
      const onScreen=new WeakMap(),sync=video=>{if(!video.isConnected)return;if(onScreen.get(video)&&document.visibilityState!=='hidden')video.play?.()?.catch?.(()=>{});else video.pause?.();};
      this.stageVideoSync=()=>videos.forEach(sync);
      this.stageVideoObserver=new IntersectionObserver(entries=>{for(const entry of entries){onScreen.set(entry.target,entry.intersectionRatio>=0.5);sync(entry.target);}},{threshold:[0,0.5]});
      for(const video of videos)this.stageVideoObserver.observe(video);
      if(!this.stageVideoVisibility){this.stageVideoVisibility=()=>this.stageVideoSync?.();document.addEventListener('visibilitychange',this.stageVideoVisibility);}
    }
    syncMobileCheckout() {
      const cart=this.shadowRoot.querySelector('.cart-mode'),bar=cart?.querySelector('.checkout-area');
      if(!cart||!bar||!this.revealed)return;
      const mobile=matchMedia('(max-width:740px)').matches;
      cart.classList.toggle('mobile-cart-checkout',mobile);
      if(!mobile){cart.classList.remove('checkout-at-end');return;}
      const height=Math.ceil(bar.getBoundingClientRect().height);
      if(height>0&&height!==this.cartBarHeight){this.cartBarHeight=height;this.style.setProperty('--mobile-checkout-height',height+'px');}
      cart.classList.toggle('checkout-at-end',cart.getBoundingClientRect().bottom<=Math.min(window.innerHeight,this.consentTop())+1);
    }
    // ---- Shorter path to checkout (Yusuf, 20 Nov 2026: "evet önerileri uygula") ----
    // Every Wix delivery option is free (read 20 Nov 2026: 18 options, all 0 €). The 2027 calendar profile has no US region.
    drawerDeliveryNote() {
      if(this.digitalOnly())return 'Nothing is shipped. No German VAT charged (§ 19 UStG).';
      const productsById = new Map((this.model?.products || []).map(product => [product.wixProductId, product]));
      if ((this.cart?.lines || []).some(line => productsById.get(line.productId)?.printProvider === 'Posterflow')) {
        return 'Free delivery within Germany for this basket.';
      }
      const calendar=(this.cart?.lines||[]).some(line=>this.model?.products?.find(p=>p.wixProductId===line.productId)?.id==='dein-berlin-2027');
      const mug=(this.cart?.lines||[]).some(line=>/^mug-/.test(this.model?.products?.find(p=>p.wixProductId===line.productId)?.id||''));   // 28 Nov 2026: mugs ship free to Germany and the US, EUR 4.90 to the rest of the EU
      return mug?'Free delivery to Germany and the US; €4.90 to the rest of the EU.':calendar?'Free delivery to Germany and the EU.':'Free delivery to Germany, the EU and the US.';
    }
    // First cart visit: preselect one of the listed countries from the device time zone, Germany for a cart with something to ship when the zone says nothing. Never overrides a choice; the visitor can change it.
    // A download-only cart gets no default country (24 Nov 2026): its country is the billing country for tax, so when the zone says nothing the cart asks "Choose your country to continue."
    guessDestination() {
      if(this.destinationGuessed||this.destination.country)return;this.destinationGuessed=true;
      let zone='';try{zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
      const code=/^Europe\/(?:Berlin|Busingen)$/.test(zone)?'DE':zone==='Europe/Vienna'?'AT':zone==='Europe/Paris'?'FR':zone==='Europe/Amsterdam'?'NL'
        :/^(?:America\/(?:New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Juneau|Sitka|Nome|Adak|Yakutat|Metlakatla|Menominee|Indiana\/\w+|Kentucky\/\w+|North_Dakota\/\w+)|Pacific\/Honolulu)$/.test(zone)?'US':'';
      if(code&&DESTINATIONS.some(item=>item.code===code))this.destination.country=code;
      else if(this.shippedCart())this.destination.country='DE';   // 22 Nov 2026: nothing known from the device, so the cart opens on Germany (the visitor can change it)
    }
    focusSize(select,warning) {
      const rect=select.getBoundingClientRect();
      const bar=this.shadowRoot.querySelector('.buy-bar:not([hidden])');
      const bottom=bar?.getBoundingClientRect().top??window.innerHeight;
      if(rect.top<90||rect.bottom>bottom||(warning&&warning.getBoundingClientRect().bottom>bottom))select.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
      select.focus({preventScroll:true});
    }
    requireApparelSize(button) {
      const box=button.closest?.('.buy-box');
      const size=box?.querySelector('select[data-poster-option="Size"][required]');
      if(!size||size.value)return false;
      this.sizeWarningProduct=button.dataset.product;
      size.setAttribute('aria-invalid','true');
      size.setAttribute('aria-describedby','apparel-size-error');
      const warning=box.querySelector('.size-error');
      warning.hidden=false;
      this.focusSize(size,warning);
      return true;
    }
    // The mobile bar follows the real Add action after an apparel size is selected.
    buyBarTarget() {
      // The buy box the phone bar acts on: the one in the early product view while the loading box is on screen (30 Nov 2026: the bar used to appear only at the reveal, over the first screen), else the finished page's.
      const box=(!this.revealed&&!this.hidden?this.shadowRoot.querySelector('.skeleton:not([hidden]) [data-early] .buy-box'):null)||this.shadowRoot.querySelector('.surface .buy-box'),real=box?.querySelector('.buy-row .primary');
      if(!real||(real.disabled&&this.ysIs1979()&&this.ys?.lat))return null;
      const size=box.querySelector('select[data-poster-option="Size"][required]');
      if(this.dataset?.bwPdp==='c'){
        if(this.busy||this.uncertain||this.cartRedirect||!real.matches('[data-action="poster-add"],[data-action="add"],[data-action="ys-add"],[data-action="early-add"]'))return null;
        let choice=size&&!size.value&&!size.disabled?size:null;
        if(real.disabled&&real.hasAttribute('data-ys-add')){
          if(this.ysMod === this.ysMod1928 && this.ys?.lat && this.ys.reviewPhase &&
             (this.ys.reviewPhase !== 'ready' || this.ys.blank))return null;
          const fields=box.querySelector('[data-ys="fields"]:not([hidden])')||this.shadowRoot.querySelector('.surface .bw-flow [data-ys="fields"]:not([hidden])');
          choice=[...(fields?.querySelectorAll('[data-ys="title"],[data-ys="area"]')||[])].find(field=>!field.value.trim())
            ||this.shadowRoot.querySelector('.ys-search-slot [data-ys="q"]');
        }
        if(real.disabled&&!choice)return null;
        return {box,real,choice,size,label:real.textContent.trim().split(' · ')[0]};
      }
      const choice=size?(size.value||size.disabled?null:size):box.querySelector('select:not([disabled])');
      if(!choice&&real.disabled)return null;
      const sizeChoice=choice&&(size||/size|größe/i.test(choice.closest('label')?.textContent||choice.name||''));
      const label=choice?(sizeChoice?'Choose size':'Choose options'):(real.textContent.trim()||'Add to cart');
      return {box,real,choice,label,size};
    }
    syncBuyBar() {
      // A direct child of the shadow root (outside .surface, which every render replaces). ':scope' does not work on a shadow root.
      let bar=[...this.shadowRoot.children].find(node=>node.classList?.contains('buy-bar'));
      const early=!this.revealed&&!this.hidden&&!!this.shadowRoot.querySelector('.skeleton:not([hidden]) [data-early] .buy-box'),view=early?this.shadowRoot.querySelector('.skeleton'):this.shadowRoot.querySelector('.surface')||this.shadowRoot;
      const target=(early||(this.revealed&&!this.hidden&&this.context.mode==='product'))&&matchMedia('(max-width:740px)').matches?this.buyBarTarget():null;
      let on=false;
      if(target){
        const r=target.real.getBoundingClientRect(),h=window.innerHeight||0,end=this.getBoundingClientRect().bottom;
        const clearOfDialog=!this.shadowRoot.querySelector('dialog[open]'),start=target.real.closest('.ys-layout[data-ys-start]')?this.shadowRoot.querySelector(early?'.skeleton .ys-search-slot':'.surface .ys-search-slot'):null;
        if(start){target.label=this.campaignGerman()?'Adresse eingeben':'Enter address';on=start.getBoundingClientRect().bottom<=(view.querySelector('.d2-bar')?.getBoundingClientRect().bottom||0)&&end>h&&clearOfDialog;}   // 24 Dec 2026: nothing to buy before an address, so the bar shows only once the address box has scrolled away
        else if(this.dataset?.bwPdp==='c'){
          // The phone flow of the plain 1928 page (9 Dec 2026): the header scrolls away and the poster is pinned to the top; what scrolls under the poster is not on screen, so the bar takes over from there.
          const pinned=view.querySelector('.bw-flow .ys-stage')?.getBoundingClientRect(),pinnedBottom=pinned&&pinned.top<=1&&pinned.bottom>0?pinned.bottom:0;
          const headerBottom=Math.max(view.querySelector('.d2-bar')?.getBoundingClientRect().bottom||0,pinnedBottom);
          const accordionTop=view.querySelector('.bw-accordions')?.getBoundingClientRect().top??end;
          const confirming=target.box.querySelector('[data-ys-confirm="form"]:not([hidden])');
          const choiceInUse=target.choice&&this.shadowRoot.activeElement===target.choice;
          // In the phone flow a button that is only half on the screen (cut by the bottom edge) counts as off screen: the bar shows then, and never next to a whole in-page button.
          const low=Math.min(h,this.consentTop()),cutAtBottom=!!view.querySelector('.bw-flow')&&r.bottom>low,underPoster=pinnedBottom>0&&r.bottom<=pinnedBottom+16;   // (a sliver of the button under the pinned poster counts as gone)
          on=r.height>0&&(r.top>=low||r.bottom<=headerBottom||cutAtBottom||underPoster)&&accordionTop>headerBottom&&end>h&&clearOfDialog&&!confirming&&!choiceInUse;
        }else{
          on=r.height>0&&(r.top>h-8||r.bottom<0)&&end>h&&clearOfDialog;
        }
      }
      if(!on){if(bar&&!bar.hidden){bar.hidden=true;bar.setAttribute('aria-hidden','true');}this.deAssistantViewport?.();return;}
      if(!bar){bar=document.createElement('div');bar.className='buy-bar';bar.hidden=true;bar.innerHTML='<div class="buy-bar-text"><strong data-buy-bar-name></strong><span data-buy-bar-price></span>'+(this.d2taxText?`<small class="bw-raw">${esc(this.d2taxText())}</small>`:'')+'</div><button class="primary" type="button" data-action="buy-bar"></button>';this.shadowRoot.append(bar);this.buyBarText={};}
      // During a sale the title price is a block (badge, struck price, new price, 30-day note). As one line of text it was cut off in the bar before the price
      // ("Black Friday · until Monday 30 Novem…", seen 28 Nov 2026). The bar shows the charged price first, then the sale's name; the full sale line stays at the title.
      const priceNode=view.querySelector('.product-title .price'),sale=priceNode?.querySelector('.gw-prices strong');
      const name=view.querySelector('.product-title h1')?.textContent.trim()||'',price=sale?[sale.textContent.trim(),priceNode.querySelector('.gw-badge')?.textContent.split(' · ')[0].trim()].filter(Boolean).join(' · '):priceNode?.textContent.trim()||'';
      // Ad visitors (24 Dec 2026): a printed format says next to its price that shipping is in it. Written as an attribute (storefront.css draws it), so the price text itself stays as it is.
      const shipNode=bar.querySelector('[data-buy-bar-price]'),ship=view.querySelector('.ys-layout[data-ys-adv]')&&!this.ysMod1928?.ysDigital?.(this.ys||{})?this.ysMod1928?.YS_AD_TEXT?.[this.campaignGerman()?'de':'en']?.barShip:'';
      if(ship)shipNode?.setAttribute('data-ship',ship);else shipNode?.removeAttribute?.('data-ship');
      // Compare with what this code wrote last, not with the node: the German layer rewrites the text and must not be fought on every scroll.
      const set=(key,node,value)=>{if(node&&this.buyBarText[key]!==value){this.buyBarText[key]=value;node.textContent=value;}};
      set('name',bar.querySelector('[data-buy-bar-name]'),name);set('price',bar.querySelector('[data-buy-bar-price]'),price);set('label',bar.querySelector('[data-action="buy-bar"]'),target.label);
      // Something I ship says so under its price here too (26 Dec 2026). The title's own line is hidden for a file. Normal product pages only: pages with their own first screen keep their bar.
      const freeShip=view.querySelector('.product-layout[data-bw-plain] .product-title .d2-ship:not([hidden])')?.textContent.trim()||'';
      if(this.d2taxText)set('tax',bar.querySelector('small'),[!ship&&!price.includes(freeShip)?freeShip:'',this.d2taxText()].filter(Boolean).join(' · '));
      if(bar.hidden){bar.hidden=false;bar.removeAttribute('aria-hidden');}
      this.deAssistantViewport?.();
    }
    // Ad visitors (24 Dec 2026): the small cookie bar covers the bottom of the window until it is answered. What lies under it is not on screen for the phone buy bar.
    // It comes, goes and steps aside without a scroll, so for as long as it is there this looks again twice a second. Everybody else has no such bar.
    consentTop() {
      const bar=document.getElementById?.('bw-consent-banner');
      if(bar?.className!=='bwc-bar'){if(this.consentWatch){clearInterval(this.consentWatch);this.consentWatch=0;}return this.consentLast=Infinity;}
      if(!this.consentWatch)this.consentWatch=setInterval(()=>{const was=this.consentLast;if(this.consentTop()!==was)this.onCartViewport();},500);
      return this.consentLast=bar.offsetHeight&&getComputedStyle(bar).visibility!=='hidden'?bar.getBoundingClientRect().top:Infinity;
    }
    buyBarTap() {
      const target=this.buyBarTarget();if(!target)return;
      this.measure('pageStep','buy-bar');
      if(!target.choice&&!target.real.disabled){target.real.click();return;}
      if(target.choice===target.size){this.focusSize(target.size);this.onCartViewport();return;}
      if(this.dataset?.bwPdp==='c'){
        const more=target.choice?.closest('.bw-more-options');
        if(more)more.open=true;
        const panel=target.choice?.closest?.('.bw-panel');
        if(panel){
          // The phone flow: open the tab that holds the field and leave the page where it is (the poster stays pinned above it).
          this.ysApi?.setTab?.(panel.dataset.panel,false);
          target.choice.focus({preventScroll:true});this.onCartViewport();
          return;
        }
        target.choice?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
        target.choice?.focus({preventScroll:true});
        this.onCartViewport();
        return;
      }
      target.box.style.scrollMarginTop='90px';target.box.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
      target.choice.focus({preventScroll:true});
    }
    errorMessage() {
      if (this.ysReviewCart) return this.campaignGerman?.()
        ? 'Bitte lade den Warenkorb neu und prüfe Artikel, Anzahl und Preis, bevor du fortfährst.'
        : 'Please refresh your cart and check the items, quantities and prices before continuing.';
      if(this.uncertain)return 'The cart update could not be confirmed. Refresh the cart and check it before trying again.';return ({BF_COUPON_CONFLICT:'Black Friday prices cannot be combined with a code. Remove the code from your cart, then check delivery again.',CART_UNAVAILABLE:'The cart could not be read. You can still open the original cart.',INVALID_DESTINATION:'Enter a valid destination.',NO_SHIPPING_AVAILABLE:'No delivery method is available for this address.',CART_CHANGED:'Your cart changed. Check delivery again.',BRIDGE_DISABLED:'The shop is temporarily unavailable.'})[this.error]||'This action could not be completed. Check your cart or try again.';}
    // Any address edit clears the visible quote, total and delivery choice at once and bumps quoteRevision, so a late quote response for the old address is discarded in receive().
    input(event) {const field=event.target;if(!field.closest?.('[data-address-form]')||!field.name)return;this.destination[field.name]=field.value;
      // 22 Nov 2026 (shipped carts), 24 Nov 2026 (downloads too): with an optional postal code, one typed for another country must not block the new country.
      if(field.name==='country'&&this.postalOptional()&&this.postalValue()&&!this.postalOk()){this.destination.postalCode='';const typed=field.closest('[data-address-form]').querySelector('[name="postalCode"]');if(typed)typed.value='';}
      this.selection=null;this.quote=null;this.quoteError='';this.failedKey='';this.choiceList=null;this.quoteRevision++;this.refreshCartUi();}
    // A committed edit (blur, Enter, "Done" on a phone keyboard) skips the remaining debounce.
    change(event) {const field=event.target;if(field.matches?.('[data-poster-option]')){this.measure('pageStep','option');this.changePosterOption(field);return;}if(!field.closest?.('[data-address-form]'))return;if(field.matches('[name="country"]'))this.input(event);this.queueAutoQuote(true);}
    // Automatic (debounced) or manual (Enter, Try again, Check delivery) quote. One request in flight at a time. A single delivery method is selected automatically with the same request path as a click, so the next quote is READY.
    async getQuote(manual=false) {
      if(!this.cart||this.context.mode!=='cart'||this.busy||this.quoting||this.uncertain||!this.destinationReady())return;
      if(!manual&&!this.autoQuoteWanted())return;
      clearTimeout(this.quoteTimer);this.quoteTimer=0;
      const revision=this.quoteRevision,key=this.attemptKey();
      if(this.error){this.error='';this.shadowRoot.querySelector('.native-error')?.remove();}
      this.quoting=true;this.quoteError='';this.failedKey='';this.updateQuoteArea();
      try {
        for(let step=0;step<3;step++){
          const kept=this.selection;
          try{await this.request('quote',{quoteInput:this.quoteInput()});}
          catch(error){
            // Cart changed under a remembered choice: drop the choice and ask again once. Read-only estimate, never an add.
            if(kept&&this.selection===kept&&revision===this.quoteRevision&&['SHIPPING_SELECTION_NOT_CONFIRMED','INVALID_SHIPPING_OPTION'].includes(error.message)){this.selection=null;continue;}
            throw error;
          }
          if(this.quote?.choices?.length)this.choiceList={signature:this.cart.signature,choices:this.quote.choices};
          const only=step<2&&this.quote?.state==='CHOOSE_SHIPPING'&&this.quote.choices.length===1?this.quote.choices[0]:null;
          if(!only)break;
          this.selection={carrierId:only.carrierId,code:only.code};this.quote=null;this.updateQuoteArea();
        }
        // Discarded as stale (address or cart edited meanwhile) leaves quote null without an error; anything else without a quote is a failure.
        if(revision===this.quoteRevision&&!this.quote)throw Error('QUOTE_UNAVAILABLE');
      }catch(error){
        if(revision===this.quoteRevision){this.quoteError=error.message||'CART_UNAVAILABLE';this.failedKey=key;this.quote=null;this.selection=null;}
      }finally{this.quoting=false;this.updateQuoteArea();this.drawerGo();}
    }
    // Drawer "Checkout" (Yusuf, 12 Dec 2026: "sepete ekledim al dedim tekrar aynı ekran çıktı"): the drawer marks the tab, and on the cart page the
    // first finished quote decides once. READY with an enabled button: press "Continue to checkout" for the visitor (same handler, same legal box
    // on screen). Anything else (a choice, an error, no country) leaves the cart page as it is. The mark lives 30 s and is used once.
    // Same day, after Yusuf's iPhone test ("önce şu sayfa geliyor, birkaç saniye sonra otomatik yönlendirme ... sanki bir şeyler bozuk gibi"): the drawer no longer
    // opens the cart page on the way. It shows the same legal box above its button and does what the cart page did, in place: estimate for the guessed
    // country, one delivery method picked like a click, then the same checkout request (the page code answers quote and checkout on every store page).
    // Whatever needs the visitor (no country for a download, a delivery choice, an error, a cart that changed meanwhile) opens the cart page as before,
    // with the mark above so a READY cart still goes on by itself. Returns true when the drawer takes the click.
    drawerDirect(link,event) {
      if(this.drawerGoing)return true;
      if(event?.metaKey||event?.ctrlKey||event?.shiftKey||event?.altKey||this.context.mode==='cart'||!this.cart?.count||this.busy||this.quoting||this.uncertain||this.getAttribute('shop-bridge-ready')!==CHANNEL)return false;
      this.guessDestination();
      if(!this.destinationReady())return false;
      this.drawerGoing=true;this.selection=null;this.quote=null;this.paintDrawerGoing();
      this.drawerCheckout(link.href);
      return true;
    }
    // The busy look of the drawer button while its checkout opens; painted again after every render (bw-raw: ys-de.js leaves the words alone).
    paintDrawerGoing(dialog=this.shadowRoot.querySelector('dialog.drawer')) {
      const link=this.drawerGoing?dialog?.querySelector('[data-drawer-checkout]'):null;if(!link)return;
      link.setAttribute('aria-disabled','true');link.style.cssText='opacity:.65;pointer-events:none';
      link.innerHTML=`<span class="bw-raw" role="status">${this.cartGerman()?'Kasse wird geöffnet…':'Opening checkout…'}</span>`;
    }
    // The screen before checkout (checkout-choice.js) shows the order as the cart does, so it is read from the rendered cart lines:
    // the chosen picture, colour and size. Only Wix variant options travel; the buyer's own words never do. Pictures for the first three.
    checkoutLines() {
      const box=this.shadowRoot?.querySelector('.surface .cart-page.cart-mode')||this.shadowRoot?.querySelector('.surface dialog.drawer');
      const rows=[...box?.querySelectorAll('.cart-line')||[]];
      if(!rows.length||rows.length!==this.cart.lines.length)return;
      const text=node=>(node?.textContent||'').replace(/\s+/g,' ').trim().slice(0,120);
      return rows.slice(0,30).map((row,index)=>{
        const src=index<3&&row.querySelector('.line-image img')?.getAttribute('src')||'';
        return {name:text(row.querySelector('h3')),detail:text(row.querySelector('.line-main > .meta')),
          options:[...row.querySelectorAll('p.line-custom')].map(text).filter(t=>/^(Color|Colour|Size|Paper|Frame|Format|Farbe|Größe|Papier|Rahmen):/.test(t)).slice(0,5),
          quantity:text(row.querySelector('.line-controls output, .line-controls > span')).replace(/\D/g,''),price:text(row.querySelector('.line-bottom > .price')),
          picture:src.startsWith('data:image/gif')||src.length>150000?'':src,sample:text(row.querySelector('.line-sample'))};
      });
    }
    // Presentation only. Keep the existing checkout marker even if the public catalogue image is unavailable.
    // No cart IDs, customisations, recipients, addresses or member information in this summary.
    rememberCheckout() {
      try {
        const marker={at:Date.now(),lang:deCart(this.cartGerman())?'de':'en',digital:this.digitalOnly()};
        try {
          const lines=this.cart.lines, product=this.model.products.find(p=>p.wixProductId===lines[0].productId);
          marker.count=this.cart.count;
          const shown=this.checkoutLines();
          if(shown)marker.lines=shown;
          if(lines.length===1&&product){
            marker.title=shown?.[0].name||product.name;
            if(shown?.[0].picture)marker.picture=shown[0].picture;   // never the product's default picture: it can be another colour
          }
        } catch {}
        sessionStorage.setItem('bwStoreCheckout',JSON.stringify(marker));
      } catch {}
    }
    async drawerCheckout(cartUrl) {
      let opened=false;
      // The button is freed again for a visitor who comes back with the Back button, or when the page never left.
      const free=()=>{if(!this.drawerGoing)return;this.drawerGoing=false;if(this.isConnected)this.render();};
      addEventListener('pageshow',event=>{if(event.persisted)free();},{once:true});
      try{
        const revision=this.quoteRevision;
        for(let step=0;step<3;step++){
          await this.request('quote',{quoteInput:this.quoteInput()});
          const only=step<2&&this.quote?.state==='CHOOSE_SHIPPING'&&this.quote.choices?.length===1?this.quote.choices[0]:null;
          if(!only)break;
          this.selection={carrierId:only.carrierId,code:only.code};this.quote=null;
        }
        if(revision===this.quoteRevision&&this.quote?.state==='READY'&&this.quote.signature===this.cart?.signature&&!this.busy&&!this.uncertain){
          this.measure('checkout',this.cart,this.ysProfiles?.());cartMemoryClear();
          this.rememberCheckout();
          await this.request('checkout',{quoteInput:this.quoteInput()});opened=true;
        }
      }catch(error){}
      if(opened){setTimeout(free,12000);return;}   // the checkout page is loading
      try{sessionStorage.setItem('bwDrawerGo',String(Date.now()));}catch(e){}
      location.assign(cartUrl);
    }
    drawerGo() {
      if(this.drawerGoDone||this.context.mode!=='cart')return;
      let at=0;try{at=Number(sessionStorage.getItem('bwDrawerGo'))||0;sessionStorage.removeItem('bwDrawerGo');}catch(e){}
      this.drawerGoDone=true;
      if(!at||Date.now()-at>30000||this.quoteError||this.quote?.state!=='READY')return;
      const button=this.shadowRoot.querySelector('.checkout-area [data-action="checkout"]');
      if(button&&!button.disabled)button.click();
    }
    async click(event) {
      const waiting=event.target.closest?.('[data-action="preview-wait"]');
      if(waiting){event.preventDefault();let note=waiting.parentElement.querySelector('[data-preview-notice]');if(!note){note=document.createElement('span');note.dataset.previewNotice='';note.className='sr-only';note.setAttribute('role','status');waiting.after(note);}note.className='preview-notice';note.style.cssText='position:fixed;bottom:16px;left:16px;right:16px;z-index:200;max-width:420px;padding:12px 16px;border:1px solid #123d18;border-radius:6px;background:#fafaf5;color:#123d18;font:14px/1.5 system-ui;box-shadow:0 4px 20px #123d1820';note.textContent=this.campaignGerman()?'Der Shop wird geladen. Bitte wähle erneut, sobald er bereit ist.':'The store is loading. Please choose again when it is ready.';return;}

      const menu=event.target.closest('[data-menu-filter]');
      if(menu){this.navigateStore(menu.dataset.menuCategory,menu.dataset.menuFilter,event);return;}
      const category=event.target.closest('[data-category]'),filter=event.target.closest('[data-filter]');
      if(category){this.navigateStore(category.dataset.category,'all',event);return;}
      if(filter){this.navigateStore(this.category,filter.dataset.filter,event);return;}
      const drawerLink=event.target.closest?.('[data-drawer-checkout]');
      if(drawerLink){this.measure('pageStep','drawer-checkout');if(this.drawerDirect(drawerLink,event))event.preventDefault();else{try{sessionStorage.setItem('bwDrawerGo',String(Date.now()));}catch(e){}}return;}
      const button=event.target.closest('[data-action]');if(!button)return;
      const action=button.dataset.action;
      if(action==='buy-bar'){this.buyBarTap();return;}
      if((action==='early-add'||action==='poster-add')&&!button.disabled&&this.requireApparelSize(button))return;
      if(action==='early-add'){const data=this.earlyData();if(!data||this.idLost()||this.earlyAdd||button.disabled||button.dataset.product!==data.product.wixProductId||!(data.kind==='direct'?data.native.inStock!==false:this.posterPack(data.product,data.native)?.canAdd))return;this.earlyAdd={productId:data.product.wixProductId,at:Date.now()};this.measure('earlyStep','add');this.render();return;}
      if(action==='buy-options'){const box=this.viewRoot().querySelector('.buy-box');if(box){box.style.scrollMarginTop='100px';box.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});(box.querySelector('select:not([disabled])')||box.querySelector('button:not([disabled]),a'))?.focus({preventScroll:true});}return;}
      if(action==='ys-add-another'){this.measure('ysAddAnother');return;}   // plain link: the 1928 page opens with the same options
      if(action==='close-drawer'){this.shadowRoot.querySelector('dialog.drawer').close();return;}
      if(action==='gift-toggle'||action==='gift-pick'){this.giftClick(action,button);return;}
      if(action==='ys-rescue-digital'||action==='ys-rescue-poster'){const fmt=action==='ys-rescue-digital'?'digital':'poster',host=this.viewRoot().querySelector('[data-ys-host]'),target=host?.querySelector(`[data-ys-format="${fmt}"],[data-homes-format="${fmt}"]`);if(target){target.click();const vis=[...host.querySelectorAll('[data-bw-ys-format],.ys-format,.buy-box')].find(el=>!el.hidden&&el.offsetHeight>0);vis?.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}return;}
      if(action==='ys-rescue-gift'){const gift=this.viewRoot().querySelector('[data-ys-gift]');if(!gift)return;gift.hidden=false;for(let p=gift.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;if(!this.giftOpen)this.giftClick('gift-toggle',gift.querySelector('[data-action="gift-toggle"]'));try{gift.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}catch{}return;}
      if(action==='show-legal'){const d=this.shadowRoot.querySelector('details[data-ys-legalfoot]');if(d){d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'});}return;}
      if(action==='show-guarantee'){const d=this.viewRoot().querySelector('details.delivery-returns');if(d){d.open=true;d.querySelector('.eu-guarantee')?.scrollIntoView({behavior:'smooth',block:'start'});}return;}if(action==='poster'||action==='room'||action==='wall'||action==='video'||/^g\d+$/.test(action)){this.view=action;this.render();if(action==='video')this.viewRoot().querySelector('video.room')?.play?.().catch(()=>{});return;}
      if(action==='product-minus'||action==='product-plus'){this.quantity=Math.max(1,Math.min(99,this.quantity+(action==='product-plus'?1:-1)));this.render();return;}
      if(action==='shipping'){const choice=this.quote?.choices?.[Number(button.dataset.index)],same=!!choice&&!!this.selection&&choice.carrierId===this.selection.carrierId&&choice.code===this.selection.code;if(choice&&!same&&!this.busy&&!this.quoting&&!this.uncertain){this.choiceList={signature:this.cart.signature,choices:this.quote.choices};this.selection={carrierId:choice.carrierId,code:choice.code};this.quote=null;this.quoteError='';this.failedKey='';await this.getQuote(true);}return;}
      if(action==='retry-quote'){if(!this.busy&&!this.quoting&&!this.uncertain){this.quoteError='';this.failedKey='';await this.getQuote(true);}return;}
      if(action==='reload-configured'){location.reload();return;}
      if(action==='native-fallback'){releaseNative();this.request('native-fallback').catch(()=>{});return;}
      if(this.busy)return;
      if(this.uncertain&&action!=='refresh'){this.error='UPDATE_NOT_CONFIRMED';this.render();return;}
      this.busy=true;this.error='';this.render();
      try {
        if(action==='refresh'){
          const fresh=await this.request('get');
          if (this.ysReviewCart) {
            if (!fresh?.ok || !Array.isArray(fresh.cart?.lines) || fresh.uncertain || fresh.refreshRequired || fresh.retryAllowed === false) throw Error('UPDATE_NOT_CONFIRMED');
            this.ysReviewCart=this.uncertain=false;
            this.error='';
          }
        }
        if(action==='gift-add'){const offer=this.gift?.giftGateOpen()?this.giftOffersAll().find(item=>item.kind===button.dataset.giftKind):null;if(!offer)throw Error('CART_ITEMS_UNAVAILABLE');await this.request('add',{productId:offer.id,quantity:1});this.measure('added',{wixProductId:offer.id,name:offer.info.name,priceCents:Math.round(offer.price*100),currency:offer.row.currency},1);this.lastAddedId=offer.id;this.notice='Added to your cart';this.render();this.afterYsAdd(true);}
        if(action==='ys-add'){if(this.ysMod.ysMounted(this.ys)&&!this.ysVariant(this.ys))throw Error('CART_ITEMS_UNAVAILABLE');if(!this.ysMod.readyToAdd(this.ys))throw Error('YS_NOT_READY');const digital=!!this.ysApi?.digital&&this.ysMod.ysDigital?.(this.ys),id=this.ysMod.ysProductId(this.ys,this.ysWallIds()),fileId=digital?'':this.ysAddFileId();if(this.ys)this.ys.addFile=false;const copies=!digital&&!fileId&&this.ys.copyIntent?.kind==='same'?2:1,intent=this.ys.copyIntent?.kind||'';
          const reviewLayout = this.ys?.example ? '' : this.ysApi?.reviewLayout;
          const mailArm = this.ysApi?.mailArm;
          const reportAdd = step => {
            try { if(this.ysMod === this.ysMod1928 && !(Number(this.ys?.homesCount)>1))this.ysApi?.track?.(step); } catch {}
          };
          const payload = digital?{productId:id,quantity:1,customTextFields:this.ysMod.buildCustomText(this.ys)}:{productId:id,quantity:copies,customTextFields:this.ysMod.buildCustomText(this.ys),choices:this.ysMod.ysChoices(this.ys)};
          const single = !!this.ysMod1928 && this.ysMod === this.ysMod1928 && !(Number(this.ys?.homesCount)>1);
          const unit = digital ? this.ysApi.digitalPrice : this.ysApi.variantPrice(this.ys);
          const check = single && ysCartProof(this.cart, payload, unit);
          const filePrice = this.ysApi.digitalPrice;
          let answer, review = false, fileFailed = false;
          if (single) (this.ysSingleAdds ??= new WeakSet()).add(payload);
          reportAdd('add-start');
          try { answer = await this.request('add',payload); }
          catch (error) {
            const unknown = this.uncertain || error?.message === 'UPDATE_NOT_CONFIRMED' || error?.message === 'BRIDGE_DISCONNECTED';
            reportAdd(unknown ? 'add-uncertain' : 'add-rejected');
            if (single && unknown) this.ysReviewCart = this.uncertain = true;
            if(this.ysMod === this.ysMod1928 && this.ys) this.ys.seen=false;
            throw error;
          }
          if (single) {
            const result = check(answer);
            reportAdd('cart-' + result);
            if (result === 'confirmed' && (reviewLayout === 'one' || reviewLayout === 'two')) {
              reportAdd('review-' + reviewLayout + '-confirmed');
              if (mailArm) reportAdd('mailab-' + mailArm + '-add');
            }
            review = result !== 'confirmed';
          }
          if (fileId && !review) {
            const file = {productId:fileId,quantity:1,customTextFields:{...payload.customTextFields}};
            if (single) this.ysSingleAdds.add(file);
            const verifyFile = single && ysCartProof(answer.cart, file, filePrice);
            try {
              const reply = await this.request('add',file);
              if (single) {
                const result = verifyFile(reply);
                reportAdd('file-' + result);
                review = result !== 'confirmed';
              }
            } catch (error) {
              fileFailed = true;
              if (single && (this.uncertain || ['UPDATE_NOT_CONFIRMED','BRIDGE_DISCONNECTED'].includes(error?.message))) {
                review = true;
                reportAdd('file-unverified');
              }
            }
          }
          if (fileId && (fileFailed || review)) reportAdd('file-incomplete');
          // Preserve the historic add event (bridge acceptance). Only the separate
          // cart-confirmed event certifies the returned item, fields, count and price.
          const ysp=this.model.products.find(p=>p.wixProductId===this.ysMod.YS_PRODUCT_ID);
          this.measure('added',digital?{...ysp,wixProductId:id,name:Number(this.ys.homesCount)>1?'Your Berlin Homes in 1928':this.ysIs1979?.()?'Your West Berlin Street in 1979, Digital File':this.ysIsHouse?.()?'What These Walls Have Seen, Digital File':'Your Berlin Street in 1928, Digital File',priceCents:Math.round(unit*100),currency:'EUR'}:{...ysp,wixProductId:id,name:Number(this.ys.homesCount)>1?'Your Berlin Homes in 1928':ysp.name,priceCents:Math.round(unit*100)},copies);
          if (review) {
            this.ysReviewCart = this.uncertain = true;
            this.notice = '';
            this.ys.seen = false;
            this.ys.copyIntent = null;
            throw Error('UPDATE_NOT_CONFIRMED');
          }
          this.lastAddedId=id;
          try{sessionStorage.setItem('bwYsLastChoice',JSON.stringify({f:this.ys.format||'poster',size:this.ysMod.ysSize(this.ys),paper:this.ysMod.ysPaper(this.ys).name,lang:this.campaignGerman()?'de':'en',at:Date.now()}));}catch(e){}this.notice=fileFailed?'Added to your cart. The digital file did not go in; you can add it from its own page.':'Added to your cart';if(this.ys)this.ys.copyIntent=null;this.render();this.afterYsAdd(false,intent);}

        if(action==='poster-add'){
          const product=this.model.products.find(p=>p.wixProductId===button.dataset.product);
          const native=this.catalogue.products.find(p=>p.productId===button.dataset.product);
          const pack=this.posterPack(product,native);
          if(!pack?.canAdd)throw Error('CART_ITEMS_UNAVAILABLE');
          await this.request('add',{productId:product.wixProductId,quantity:this.quantity,choices:{...pack.choices}});
          this.lastAddedId=product.wixProductId;this.measure('added',{...product,priceCents:Math.round(pack.selected.price*100)},this.quantity);this.notice='Added to your cart';this.render();
          const dialog=this.shadowRoot.querySelector('dialog.drawer');if(this.revealed){dialog.showModal();dialog.querySelector('[data-action="close-drawer"]').focus();}
        }
        if(action==='add'){await this.request('add',{productId:button.dataset.product,quantity:Number(button.dataset.quantity)||1});this.lastAddedId=button.dataset.product;this.measure('added',this.model.products.find(p=>p.wixProductId===button.dataset.product),Number(button.dataset.quantity)||1);this.notice='Added to your cart';this.render();const dialog=this.shadowRoot.querySelector('dialog.drawer');if(this.revealed){dialog.showModal();dialog.querySelector('[data-action="close-drawer"]').focus();}}
        if(action==='minus'||action==='plus'){const line=this.cart?.lines.find(line=>line.lineItemId===button.dataset.line);if(line)await this.request('update',{lineItemId:line.lineItemId,quantity:line.quantity+(action==='plus'?1:-1)});}
        if(action==='remove')await this.request('remove',{lineItemId:button.dataset.line});
        if(action==='checkout'&&this.quote?.state==='READY'){this.measure('checkout',this.cart,this.ysProfiles?.());cartMemoryClear();this.rememberCheckout();await this.request('checkout',{quoteInput:this.quoteInput()});}
      }catch(error){this.error=error.message;}finally{this.busy=false;this.render();}
    }
  }
  customElements.define('bw-storefront', BWStorefront);
  if (window.__wobStore) watchLostPage();   // the guard saw the store in this page's HTML; it can be gone before this file arrives
})();
