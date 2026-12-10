import {APPROVED_DESIGN,encodeTreeMatch,FRAMES,PAPERS,printName,TREE_FIELDS,treeFormat} from './contract.js';
import {loadPosterState,posterText,geographicCoordinates} from './poster/poster-model.mjs';

export function mountPrintEditor({$,on,t,language,german,assetURL,scope,app,reserve,reservationDate,compact=()=>false}) {
  const gift=$('[data-bt-gift-form]'),canvas=$('[data-bt-canvas]'),map=$('[data-bt-map]');
  const formats=gift.elements.format,frames=gift.elements.frame,papers=gift.elements.paper,purchase=gift.querySelector('[type=submit]');
  const option=(label,value)=>new Option(label,value);
  const currency=(locale,amount,code)=>new Intl.NumberFormat(locale,{style:'currency',currency:code||'EUR'}).format(amount);
  let selection,printState,leavesPromise,inCart=false,rendered=false,mailEntry=false,previewTicket=0,selectionTicket=0;
  let inventoryKey='', linkProof, onConflict;
  function chosen() {
    const rows=treeFormat(app().variants(),formats.value);
    if(formats.value==='digital')return rows[0];
    return rows.find(row=>row.choices.Paper===papers.value&&
      (formats.value!=='framed'||row.choices.Frame===frames.value));
  }
  const delivery=$('[data-bt-delivery]');
  // DE Posterflow: production, transit, one approval day and the storefront buffer.
  // Gelato: 4 Dec 2026 standard-service quotes for the 30 × 40 variants, plus 1–2 days for order review.
  const unframed=[['DE','2–6',true],['AT','6–9'],['GB','6–9'],['US','7–9']];
  const framed=[['DE','3–7',true],['AT','7–12'],['GB','7–9'],['US','11–13']];
  const countries=german?{DE:'Deutschland',AT:'Österreich',GB:'Großbritannien',US:'USA'}
    :{DE:'Germany',AT:'Austria',GB:'UK',US:'US'};
  function updateDelivery(variant) {
    const format=formats.value, paper=papers.value;
    delivery.hidden=!variant||!['framed','poster'].includes(format);
    if(delivery.hidden)return;
    const key=format+'|'+paper;
    if(delivery.dataset.selection===key)return;
    delivery.dataset.selection=key;
    const rows=format==='framed'?framed:unframed;
    // On a phone after a direct search the box is a closed fold whose summary already names the German time (7 Dec 2026).
    const open=delivery.querySelector('details')?.open??!compact();
    let home='';
    const list=rows.map(([iso,days,working])=>{
      if(iso==='DE'&&['Museum-Quality Matte','Fine Art'].includes(paper)){days='6–8';working=false;}
      const unit=working?(german?'Werktage':'working days'):(german?'Kalendertage':'calendar days');
      if(iso==='DE')home=`${countries[iso]} ${days} ${unit}`;
      return `<div><dt>${countries[iso]}</dt><dd>${days} ${unit}</dd></div>`;
    }).join('');
    delivery.innerHTML=`<details class="bt-delivery-fold" data-bt-fold="delivery"${open?' open':''}><summary><strong>${german?'Geschätzte Lieferzeit':'Estimated delivery'}</strong><span class="bt-fold-hint">${home}</span></summary>
      <dl>${list}</dl>
      <p>${german?'Inklusive Druck. Die Lieferzeit kann je nach Postleitzahl variieren.':'Includes printing. Delivery times can vary by postcode.'}</p></details>`;
  }
  function refreshInventory() {
    const inventory=app().variants(), key=JSON.stringify(inventory);
    if(key!==inventoryKey){
      inventoryKey=key;
      const pathname=location.pathname.replace(/\/$/,'');
      const initial=pathname.endsWith('/your-berlin-tree-digital-file')?'digital'
        :pathname.endsWith('/your-berlin-tree-framed-print')?'framed':'poster';
      const previous=formats.value||initial;
      formats.replaceChildren(...['poster','framed','digital'].filter(f=>treeFormat(inventory,f).length).map(f=>option(t[f],f)));
      if([...formats.options].some(o=>o.value===previous))formats.value=previous;
      updateOptions();
    }
    const variant=chosen();
    $('[data-bt-price]').textContent=variant?currency(language,variant.price,variant.currency):t.noneFormat;
    updateDelivery(variant);
    purchase.disabled=!(variant&&selection&&rendered)||inCart||app().busy();
    syncMultiLine();
  }
  // The saving line under the Add to cart button (10 Dec 2026): unframed prints and digital files only, and nothing while a sale window pauses the saving.
  function syncMultiLine() {
    const line=$('[data-bt-multi-line]');
    if(line)line.hidden=!['poster','digital'].includes(formats.value)||!!app().multiPaused?.();   // starts hidden: it shows once the formats are known and the chosen one is an unframed print or a file
  }
  function setOptions(select, values, names) {
    const previous=select.value;
    select.replaceChildren(...values.map(value=>option(names[value]??value,value)));
    if(values.includes(previous))select.value=previous;
  }
  function updateOptions() {
    const format=formats.value, framed=format==='framed', physical=Object.hasOwn(PAPERS,format);
    const rows=treeFormat(app().variants(),format);
    if(framed){
      const available=FRAMES.filter(frame=>rows.some(row=>row.choices.Frame===frame));
      setOptions(frames,available,{Black:t.black,White:t.white,'Natural wood':t.natural});
    }
    if(physical){
      const available=PAPERS[format].filter(paper=>rows.some(row=>row.choices.Paper===paper&&
        (!framed||row.choices.Frame===frames.value)));
      const ordered=format==='poster'&&available.includes('Classic Matte')
        ? ['Classic Matte',...available.filter(paper=>paper!=='Classic Matte')] : available;
      setOptions(papers,ordered,t.papers);
    }
    $('[data-bt-frame-wrap]').hidden=!framed;
    $('[data-bt-size-wrap]').hidden=!physical;
    $('[data-bt-paper-wrap]').hidden=!physical;
    $('[data-bt-file-note]').hidden=format!=='digital';
    const physTrust=$('[data-bt-trust-physical]'), digTrust=$('[data-bt-trust-digital]');
    if(physTrust)physTrust.hidden=format==='digital';
    if(digTrust)digTrust.hidden=format!=='digital';
    syncMultiLine();
  }
  function changeOptions(){updateOptions();refreshInventory();}
  on(formats,'change',()=>{papers.value='';changeOptions();});
  on(frames,'change',changeOptions);
  on(papers,'change',refreshInventory);

  // Mouseover zoom of the print preview, desktop with a mouse only (Yusuf, 4 Dec 2026). The box never changes size; the canvas
  // scales inside it, following the cursor. The preview canvas is 540 px wide, too soft for a 2x zoom, so the first hover draws a
  // larger copy with the same renderer (kept in memory only, dropped on every new drawing and on clear()).
  const zoombox=canvas.closest('.bt-zoombox');
  const zoomQuery=window.matchMedia('(hover:hover) and (pointer:fine) and (min-width:721px)');
  const ZOOM=2.2,PREVIEW_WIDTH=540,HI_MAX=2160;
  let lastDraw=null,hiCanvas=null,hiId=0,hiTicket=0,hovering=false;
  function zoomPlan() {
    const shown=zoombox.clientWidth||PREVIEW_WIDTH,ratio=window.devicePixelRatio||1,needed=Math.ceil(shown*ZOOM*ratio);
    if(canvas.width>=needed)return {zoom:ZOOM,width:0};
    const width=Math.min(needed,HI_MAX);
    return {zoom:Math.min(ZOOM,width/(shown*ratio)),width};
  }
  function dropHi() {
    hiTicket++;hiId=0;
    if(hiCanvas){hiCanvas.removeAttribute('data-ready');hiCanvas.width=hiCanvas.height=0;}
  }
  async function ensureHi() {
    const draw=lastDraw,plan=zoomPlan();
    if(!draw||!plan.width||hiId===draw.id)return;
    const ticket=++hiTicket;
    try {
      const target=document.createElement('canvas');
      const width=Math.round(plan.width),height=Math.round(plan.width*4/3);
      await draw.renderPoster(target,draw.state,{...draw.options,trimWidth:width,trimHeight:height});
      if(ticket!==hiTicket||scope.signal.aborted||lastDraw!==draw)return;
      if(!hiCanvas){
        hiCanvas=document.createElement('canvas');hiCanvas.className='bt-zoom-hi';hiCanvas.setAttribute('aria-hidden','true');
        zoombox.append(hiCanvas);
      }
      hiCanvas.width=target.width;hiCanvas.height=target.height;hiCanvas.getContext('2d').drawImage(target,0,0);
      hiId=draw.id;hiCanvas.toggleAttribute('data-ready',true);
    } catch {/* the preview keeps its normal canvas */}
  }
  function aimZoom(event) {
    const box=zoombox.getBoundingClientRect();
    zoombox.style.setProperty('--bt-ox',Math.max(0,Math.min(100,(event.clientX-box.left)/box.width*100)).toFixed(1)+'%');
    zoombox.style.setProperty('--bt-oy',Math.max(0,Math.min(100,(event.clientY-box.top)/box.height*100)).toFixed(1)+'%');
  }
  if(zoombox){
    on(zoombox,'pointerenter',event=>{
      if(event.pointerType!=='mouse'||!zoomQuery.matches||canvas.hidden||!lastDraw)return;
      hovering=true;zoombox.style.setProperty('--bt-zoom',String(zoomPlan().zoom.toFixed(3)));
      aimZoom(event);zoombox.classList.add('bt-zooming');void ensureHi();
    });
    on(zoombox,'pointermove',event=>{if(hovering)aimZoom(event);});
    on(zoombox,'pointerleave',()=>{hovering=false;zoombox.classList.remove('bt-zooming');});
  }

  let previewTimer;
  async function drawPreview() {
    if(!printState)return;
    const ticket=++previewTicket;
    const label=$('[data-bt-preview-status]');label.hidden=false;label.textContent=t.previewWait;
    try {
      const state={...printState,name:gift.elements.name.value,theme:gift.elements.theme.value};
      state.text=posterText(state);
      leavesPromise??=fetch(assetURL('leaves.json'),{signal:scope.signal}).then(response=>{if(!response.ok)throw Error('TREE_LEAVES');return response.json();}).catch(error=>{leavesPromise=null;throw error;});
      const [leaves,{renderPoster}]=await Promise.all([leavesPromise,import('./poster/poster-renderer.mjs')]);
      const leaf=leaves[state.tree.genus?.latin];
      const wordmarkUrl=assetURL('wordmark-'+(state.theme==='dark'?'white':'green')+'.png');
      const staging=document.createElement('canvas');
      const options={leafUrl:leaf?assetURL(leaf+'.webp'):null,wordmarkUrl,assetUrl:assetURL};
      await renderPoster(staging,state,{trimWidth:PREVIEW_WIDTH,trimHeight:720,...options});
      if(ticket!==previewTicket||scope.signal.aborted)return;
      canvas.width=staging.width;canvas.height=staging.height;canvas.getContext('2d').drawImage(staging,0,0);
      canvas.setAttribute('aria-label',t.gift+' · '+state.year);canvas.hidden=false;label.hidden=true;rendered=true;refreshInventory();
      lastDraw={id:(lastDraw?.id??0)+1,state,renderPoster,options};dropHi();
      if(hovering)void ensureHi();
    } catch {
      if(ticket===previewTicket&&!scope.signal.aborted){canvas.hidden=true;rendered=false;refreshInventory();label.textContent=t.previewFail;}
    }
  }
  on(gift.elements.name,'input',()=>{rendered=false;purchase.disabled=true;previewTicket++;clearTimeout(previewTimer);previewTimer=setTimeout(drawPreview,100);});
  on(gift.elements.theme,'change',()=>{rendered=false;purchase.disabled=true;void drawPreview();});
  on(gift,'submit',async event=>{
    event.preventDefault();if(inCart||app().busy()||!selection||!rendered)return;
    const selected=chosen();if(!selected)return;
    let name;try{name=printName(gift.elements.name.value);}catch{$('[data-bt-cart-status]').textContent=t.nameFail;return;}
    const ticket=selectionTicket;
    inCart=true;refreshInventory();
    try{
      const fields={[TREE_FIELDS.name]:name,[TREE_FIELDS.match]:encodeTreeMatch({...selection,theme:gift.elements.theme.value,language})};
      if(app().inCart(selection.gisid)){
        $('[data-bt-cart-status]').textContent=t.alreadyInCart;return;
      }
      const mailAdd=mailEntry;
      const hold=await reserve(selection,linkProof);
      if(ticket!==selectionTicket||scope.signal.aborted)return;
      if(['sold','reserved'].includes(hold?.status)){
        await onConflict(hold.status);return;
      }
      const added=await app().add(selected,fields);
      if(!added){
        if(ticket===selectionTicket)$('[data-bt-cart-status]').textContent=t.alreadyInCart;
        return;
      }
      const settled=hold?.finish?await hold.finish().catch(()=>null):null;
      app().refreshCartState();
      if(mailAdd)app().track('mail-add');
      const until=reservationDate(settled?.expiresAt);
      if(ticket===selectionTicket)$('[data-bt-cart-status]').textContent=until?t.reserveUntil(until):t.cartOK;
    }catch{if(ticket===selectionTicket)$('[data-bt-cart-status]').textContent=t.cartFail;}
    finally{inCart=false;refreshInventory();}
  });

  function clear(){
    selectionTicket++;previewTicket++;clearTimeout(previewTimer);
    lastDraw=null;hovering=false;dropHi();zoombox?.classList.remove('bt-zooming');
    selection=null;printState=null;rendered=false;purchase.disabled=true;
  }
  async function open(store,identity,mailTree,table,loaded,proof,conflict,prepared){
    clear();
    const ticket=selectionTicket;
    mailEntry=Boolean(mailTree);linkProof=proof;onConflict=conflict;
    refreshInventory();
    if(mailTree){
      const {lat,lon}=geographicCoordinates(mailTree.x,mailTree.y);
      const link=document.createElement('a');
      link.href=`https://www.openstreetmap.org/?mlat=${lat.toFixed(5)}&mlon=${lon.toFixed(5)}#map=19/${lat.toFixed(5)}/${lon.toFixed(5)}`;
      link.target='_blank';link.rel='noopener noreferrer';link.textContent=t.map;map.replaceChildren(link);map.hidden=false;
    }
    const full=prepared??await loadPosterState(store,{...identity,name:'',theme:'dark',language,...APPROVED_DESIGN},table);
    if(ticket!==selectionTicket||scope.signal.aborted)return;
    printState=full;selection=identity;loaded(full);
    await drawPreview();
  }
  return {clear,open,refreshInventory};
}
