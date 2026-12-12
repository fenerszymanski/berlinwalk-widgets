import {APPROVED_DESIGN,encodeTreeMatch,PAPERS,printName,TREE_FIELDS,treeFormat} from './contract.js?v=tree-place-20261211-v1';
import {loadPosterState,posterText,geographicCoordinates} from './poster/poster-model.mjs?v=tree-place-20261211-v1';

export function mountPrintEditor({$,on,t,language,german,assetURL,scope,app,reserve,reservationDate,compact=()=>false}) {
  const gift=$('[data-bt-gift-form]'),canvas=$('[data-bt-canvas]'),map=$('[data-bt-map]');
  const formats=gift.elements.format,frames=gift.elements.frame,papers=gift.elements.paper;
  // 11 Dec 2026: the form's own button and the quick one under the print (form="bt-print-form") act as one.
  const purchases=()=>[...gift.elements].filter(element=>element.type==='submit');
  const lockPurchase=locked=>{for(const button of purchases())button.disabled=locked;};
  // 12 Dec 2026 (Yusuf: "Evet, ekle"): the counter saw only a finished add, so a tap that led nowhere looked like no tap. Steps, once per page load each:
  // add-tap (either button, also Enter in the name field), add-noname (stopped by the empty or unusable name), add-ignored (the page was not ready),
  // add-held (the tree was taken meanwhile), add-fail (reservation or cart answer failed). Counting never stops the add.
  const step=name=>{try{app().track(name);}catch{}};
  for(const button of purchases())on(button,'click',()=>step('add-tap'));
  on(gift.elements.name,'invalid',()=>step('add-noname'));
  const option=(label,value)=>new Option(label,value);
  const currency=(locale,amount,code)=>new Intl.NumberFormat(locale,{style:'currency',currency:code||'EUR'}).format(amount);
  let selection,printState,leavesPromise,inCart=false,rendered=false,mailEntry=false,previewTicket=0,selectionTicket=0;
  let inventoryKey='', linkProof, onConflict;
  // 10 Dec 2026 (owner decision): the tree is sold only as a framed print in a natural wood frame, two papers. The format and frame selects stay in the form
  // (hidden, one option each) so the order code reads the same fields; the page shows the choice as plain text. Whatever the catalogue still lists
  // (unframed print, digital file, black or white frame) is ignored here, so an old catalogue state shows the same page.
  const ONLY_FORMAT='framed', ONLY_FRAME='Natural wood';
  function chosen() {
    const rows=treeFormat(app().variants(),ONLY_FORMAT);
    return rows.find(row=>row.choices.Paper===papers.value&&row.choices.Frame===ONLY_FRAME);
  }
  const delivery=$('[data-bt-delivery]');
  // DE Posterflow (Premium Matte): production, transit, one approval day and the storefront buffer.
  // Gelato (Fine Art): 4 Dec 2026 standard-service quotes for the 30 × 40 variants, plus 1–2 days for order review.
  const framed=[['DE','3–7',true],['AT','7–12'],['GB','7–9'],['US','11–13']];
  const countries=german?{DE:'Deutschland',AT:'Österreich',GB:'Großbritannien',US:'USA'}
    :{DE:'Germany',AT:'Austria',GB:'UK',US:'US'};
  function updateDelivery(variant) {
    const paper=papers.value;
    delivery.hidden=!variant;
    if(delivery.hidden)return;
    const key=ONLY_FORMAT+'|'+paper;
    if(delivery.dataset.selection===key)return;
    delivery.dataset.selection=key;
    const rows=framed;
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
      formats.replaceChildren(...(treeFormat(inventory,ONLY_FORMAT).length?[option(t.formatLine,ONLY_FORMAT)]:[]));
      formats.value=formats.options.length?ONLY_FORMAT:'';
      updateOptions();
    }
    const variant=chosen();
    $('[data-bt-price]').textContent=variant?currency(language,variant.price,variant.currency):t.noneFormat;
    const quick=$('[data-bt-price-quick]');if(quick)quick.textContent=variant?currency(language,variant.price,variant.currency):t.noneFormat;
    updateDelivery(variant);
    lockPurchase(!(variant&&selection&&rendered)||inCart||app().busy());
    syncMultiLine();
  }
  // The saving line under the Add to cart button (10 Dec 2026) belongs to unframed prints and digital files. The tree is framed only now and a framed print never counts for the saving, so the line stays hidden.
  function syncMultiLine() {
    const line=$('[data-bt-multi-line]');
    if(line)line.hidden=true;
  }
  function setOptions(select, values, names) {
    const previous=select.value;
    select.replaceChildren(...values.map(value=>option(names[value]??value,value)));
    if(values.includes(previous))select.value=previous;
  }
  function updateOptions() {
    const rows=treeFormat(app().variants(),ONLY_FORMAT).filter(row=>row.choices.Frame===ONLY_FRAME);
    frames.replaceChildren(...(rows.length?[option(ONLY_FRAME,ONLY_FRAME)]:[]));
    frames.value=rows.length?ONLY_FRAME:'';
    setOptions(papers,PAPERS[ONLY_FORMAT].filter(paper=>rows.some(row=>row.choices.Paper===paper)),t.papers);
    const any=rows.length>0;
    $('[data-bt-format-line]').hidden=!any;
    $('[data-bt-size-wrap]').hidden=!any;
    $('[data-bt-paper-wrap]').hidden=!any;
    syncMultiLine();
  }
  function changeOptions(){updateOptions();refreshInventory();}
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
      const state={...printState,name:gift.elements.name.value,occasion:gift.elements.occasion.value,theme:gift.elements.theme.value};
      state.text=posterText(state);
      leavesPromise??=fetch(assetURL('leaves.json'),{signal:scope.signal}).then(response=>{if(!response.ok)throw Error('TREE_LEAVES');return response.json();}).catch(error=>{leavesPromise=null;throw error;});
      const [leaves,{renderPoster}]=await Promise.all([leavesPromise,import('./poster/poster-renderer.mjs?v=tree-place-20261211-v1')]);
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
  on(gift.elements.name,'input',()=>{rendered=false;lockPurchase(true);previewTicket++;clearTimeout(previewTimer);previewTimer=setTimeout(drawPreview,100);});
  on(gift.elements.occasion,'change',()=>{rendered=false;lockPurchase(true);void drawPreview();});
  on(gift.elements.theme,'change',()=>{rendered=false;lockPurchase(true);void drawPreview();});
  on(gift,'submit',async event=>{
    event.preventDefault();if(inCart||app().busy()||!selection||!rendered){step('add-ignored');return;}
    const quick=Boolean(event.submitter?.hasAttribute?.('data-bt-quick'));
    const selected=chosen();if(!selected){step('add-ignored');return;}
    let name;try{name=printName(gift.elements.name.value);}catch{$('[data-bt-cart-status]').textContent=t.nameFail;step('add-noname');return;}
    const ticket=selectionTicket;
    inCart=true;refreshInventory();
    try{
      const fields={[TREE_FIELDS.name]:name,[TREE_FIELDS.match]:encodeTreeMatch({...selection,occasion:gift.elements.occasion.value,theme:gift.elements.theme.value,language})};
      if(app().inCart(selection.gisid)){
        $('[data-bt-cart-status]').textContent=t.alreadyInCart;return;
      }
      const mailAdd=mailEntry;
      const hold=await reserve(selection,linkProof);
      if(ticket!==selectionTicket||scope.signal.aborted)return;
      if(['sold','reserved'].includes(hold?.status)){
        step('add-held');await onConflict(hold.status);return;
      }
      const added=await app().add(selected,fields);
      if(!added){
        if(ticket===selectionTicket)$('[data-bt-cart-status]').textContent=t.alreadyInCart;
        return;
      }
      const settled=hold?.finish?await hold.finish().catch(()=>null):null;
      app().refreshCartState();
      if(mailAdd)app().track('mail-add');
      if(quick)app().track('add-quick');
      const until=reservationDate(settled?.expiresAt);
      if(ticket===selectionTicket)$('[data-bt-cart-status]').textContent=until?t.reserveUntil(until):t.cartOK;
    }catch{step('add-fail');if(ticket===selectionTicket)$('[data-bt-cart-status]').textContent=t.cartFail;}
    finally{inCart=false;refreshInventory();}
  });

  function clear(){
    selectionTicket++;previewTicket++;clearTimeout(previewTimer);
    lastDraw=null;hovering=false;dropHi();zoombox?.classList.remove('bt-zooming');
    selection=null;printState=null;rendered=false;lockPurchase(true);
  }
  async function open(store,identity,mailTree,table,loaded,proof,conflict,prepared){
    clear();
    // 12 Dec 2026: an empty-name tap leaves the "name needed" message on the field; a name that arrives with the next search (typed next to the
    // year) is not typed into this field, so the message stayed and the first tap on Add to cart did nothing. A new result starts clean.
    gift.elements.name.setCustomValidity?.('');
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
