/* Shared view for two Berlin Open Data finders. Location, data and filter
   rules stay with the individual tool. No persistent or remote user state. */
(function () {
  'use strict';
  function mount({root, map, state, list, draw, select, details, describe}) {
    const grid = root.querySelector('.bw-map-grid');
    const panel = root.querySelector('.bw-panel');
    const frame = root.querySelector('.bw-map-container');
    const header = panel.querySelector('.bw-panel-head');
    const mobile = matchMedia('(max-width:760px)');
    const pageSize = 12;
    let offset = 0, mode = map ? 'map' : 'list', focusedPoint = null;
    const element = (tag, cls, label) => {
      const node = document.createElement(tag);
      node.className = cls;
      if (tag === 'button') node.type = 'button';
      if (label) node.textContent = label;
      return node;
    };
    const tabs = element('div','bw-place-views');
    tabs.setAttribute('role','group');
    tabs.setAttribute('aria-label','View results');
    const showMap = element('button','bw-view-map','Map');
    const showList = element('button','bw-view-list','List');
    const overview = element('button','bw-view-reset','Show all on map');
    const toolbar = element('div','bw-place-tools');
    const count = element('span','bw-place-count');
    count.setAttribute('role','status');
    tabs.append(showMap, showList);
    toolbar.append(tabs, count, overview);
    grid.before(toolbar);
    const pager = element('div','bw-place-pages');
    const back = element('button','bw-page-prev','←');
    const more = element('button','bw-page-next','→');
    const pages = element('select','bw-page-select');
    back.setAttribute('aria-label','Previous results');
    more.setAttribute('aria-label','Next results');
    pages.setAttribute('aria-label','Choose which results to show');
    pager.append(back,pages,more);
    header.after(pager);
    const message = element('p','bw-place-message');
    toolbar.before(message);
    message.hidden = true;
    message.setAttribute('role','status');
    function notice(text) {
      message.hidden = false;
      message.textContent = text;
    }
    const status = root.querySelector('.bw-status');
    // Keep every action within the map's own bounds, even in a narrow embed.
    const sheet=element('section','bw-place-sheet');
    sheet.hidden=true;
    sheet.tabIndex=-1;
    frame.append(sheet);
    let anchor=null;
    const canvas=frame.querySelector('.bw-map');
    const hide=(restore=false)=>{
      if (sheet.hidden)return;
      sheet.hidden=true;
      sheet.replaceChildren();
      canvas.inert=false;
      if (restore) {
        const to=anchor?.isConnected && !anchor.hasAttribute('data-bw-covered')?anchor:canvas;
        to.focus({preventScroll:true});
      }
    };
    sheet.addEventListener('keydown',e=>{
      if (e.key==='Escape') {
        e.preventDefault();
        hide(true);
      }
    });
    // Leave the map attribution visible even when the embed or its text wraps.
    const attribution=canvas.querySelector('.leaflet-control-attribution');
    if (attribution && window.ResizeObserver) {
      new ResizeObserver(()=>{
        frame.style.setProperty('--bw-attribution',Math.ceil(attribution.getBoundingClientRect().height+8)+'px');
      }).observe(attribution);
    }
    function open(title,buttonLabel,goBack) {
      sheet.hidden=false;
      canvas.inert=true;
      sheet.setAttribute('aria-label',title);
      sheet.replaceChildren();
      const head=element('div','bw-sheet-head');
      const heading=element('strong','bw-sheet-title',title);
      const close=element('button','bw-sheet-close',buttonLabel);
      close.addEventListener('click',goBack);
      head.append(heading,close);
      sheet.append(head);
      if (heading.scrollHeight > heading.clientHeight) heading.tabIndex=0;
      return close;
    }
    function expanded(point,group) {
      const close=open(point.name,group?'Back':'Close',group?()=>menu(group,point.id):()=>hide(true));
      const data=element('div','bw-place-detail');
      data.innerHTML=details(point);
      const name=data.querySelector('.bw-popup-head');
      const type=name.querySelector('.bw-popup-type')?.textContent;
      name.remove();
      const route=data.querySelector('.bw-popup-route');
      if (type) data.prepend(element('strong','bw-place-type',type));
      const scroll=element('div','bw-sheet-scroll');
      scroll.tabIndex=0;
      scroll.setAttribute('role','region');
      scroll.setAttribute('aria-label','Place details');
      scroll.append(data);
      sheet.append(scroll,route);
      close.focus({preventScroll:true});
    }
    function menu(group,from) {
      if (!from)anchor=group.pin.getElement();
      open(group.items.length+' places','Close',()=>hide(true));
      const choices=element('div','bw-place-list');
      sheet.append(choices);
      if (map.getZoom()<18) {
        const zoom=element('button','bw-place-zoom','Zoom in on this area');
        zoom.addEventListener('click',()=>{
          hide();
          map.setView(group.pin.getLatLng(),Math.min(18,map.getZoom()+2),{animate:false});
          canvas.focus({preventScroll:true});
        });
        choices.append(zoom);
      }
      const names=new Set(), doubles=new Set();
      for (const pin of group.items) {
        const label=pin.options.title;
        if (names.has(label))doubles.add(label);
        names.add(label);
      }
      let restore;
      for (const pin of group.items) {
        const point=pin.options.bwLocation;
        const item=element('button','bw-place-option',point.name);
        item.append(element('span','bw-option-details',pin.options.bwSubtitle));
        if (doubles.has(pin.options.title)) {
          item.append(element('span','bw-option-extra',point.address||[point.lat.toFixed(5),point.lng.toFixed(5)].join(', ')));
        }
        item.addEventListener('click',()=>{
          if (!map.hasLayer(pin))return;
          expanded(point,group);
        });
        if (point.id===from)restore=item;
        choices.append(item);
      }
      const target=restore||choices.firstElementChild;
      target.focus({preventScroll:true});
      if (restore) choices.scrollTop=restore.offsetTop-choices.offsetTop;
    }
    if (map)map.options.bwChoose=menu;
    const suffix = n => n===1?' result':' results';
    const announce = () => {
      if (!state.loaded) return;
      const n = state.filtered.length;
      count.textContent = n + suffix(n);
      showList.textContent = 'List (' + n + ')';
      showList.setAttribute('aria-label','List ('+n+')');
      overview.hidden = !n || !map || (mobile.matches && mode==='list');
      const view = !map || !n ? 'list' : mode;
      grid.dataset.view = view;
      showMap.setAttribute('aria-pressed',String(view==='map'));
      showMap.disabled = !map || !n;
      showList.setAttribute('aria-pressed',String(view==='list'));
      frame.inert = !map || (mobile.matches && view==='list');
      panel.inert = Boolean(map && mobile.matches && view==='map');
      if (!map || !n) {
        grid.classList.add('bw-no-map');
        message.hidden = Boolean(map);
        if (!map) message.textContent='The map could not load. Search the list and choose a place for directions.';
      } else {
        grid.classList.remove('bw-no-map');
      }
    };
    const redraw = () => {
      announce();
      if (map) requestAnimationFrame(() => { if (!frame.inert) map.invalidateSize({pan:false}); });
    };
    function change(next) {
      hide();
      mode = next;
      redraw();
    }
    function fit() {
      hide();
      if (!map || !state.filtered.length) return;
      const bounds = L.latLngBounds(state.filtered.map(p=>[p.lat,p.lng]));
      map.closePopup();
      map.fitBounds(bounds.pad(.08),{padding:[18,18],animate:false,maxZoom:15});
    }
    function page(next, trigger) {
      hide();
      const last = Math.max(0,Math.floor((state.filtered.length-1)/pageSize)*pageSize);
      offset = Math.max(0,Math.min(next,last));
      list.scrollTop = 0;
      draw();
      if (trigger?.disabled) pages.focus({preventScroll:true});
    }
    back.addEventListener('click',()=>page(offset-pageSize,back));
    more.addEventListener('click',()=>page(offset+pageSize,more));
    pages.addEventListener('change',()=>page(Number(pages.value),pages));
    showMap.addEventListener('click',()=>change('map'));
    showList.addEventListener('click',()=>change('list'));
    overview.addEventListener('click',fit);
    mobile.addEventListener('change',redraw);
    if (!map) {
      tabs.hidden=true;
      grid.classList.add('bw-no-map');
    }
    if (map) {
      (window.bwToolMaps=window.bwToolMaps||[]).push(map);
    }
    for (const button of root.querySelectorAll('.bw-filter')) {
      button.setAttribute('aria-pressed',String(button.classList.contains('active')));
    }
    function clearActive() {
      if (focusedPoint) {
        focusedPoint.getElement()?.classList.remove('bw-pin-active');
        focusedPoint.setZIndexOffset(0);
        focusedPoint=null;
      }
      state.activeId=null;
      map?.closePopup();
    }
    function reset() {
      hide();
      if (map) message.hidden=true;
      clearActive();
      offset=0;
      list.scrollTop=0;
      for (const button of root.querySelectorAll('.bw-filter')) {
        button.setAttribute('aria-pressed',String(button.dataset.filter===state.activeFilter));
      }
      root.setAttribute('data-bw-places-ready','');
      toolbar.hidden=false;
      announce();
    }
    function slice() {
      const n=state.filtered.length;
      if (n<=offset)offset=0;
      pager.hidden=n<=pageSize;
      back.disabled=offset===0;
      more.disabled=offset+pageSize>=n;
      if (pages.dataset.total!==String(n)) {
        pages.dataset.total=String(n);
        pages.replaceChildren();
        for (let i=0;i<n;i+=pageSize) {
          const label=(i+1)+' to '+Math.min(i+pageSize,n)+' of '+n;
          pages.add(new Option(label,String(i)));
        }
      }
      pages.value=String(offset);
      return state.filtered.slice(offset,offset+pageSize);
    }
    function attach(button,li,point) {
      const selected=state.activeId===point.id;
      button.removeAttribute('aria-pressed');
      button.setAttribute('aria-expanded',String(selected));
      if (selected) {
        const card=element('div','bw-place-detail');
        card.id=list.id+'-detail';
        card.innerHTML=details(point);
        card.querySelector('.bw-popup-head')?.remove();
        button.setAttribute('aria-controls',card.id);
        li.append(card);
      }
      button.addEventListener('click',()=>{
        const scroll=list.scrollTop, focus=document.activeElement===button;
        if (state.activeId===point.id) {
          clearActive();
          draw();
        } else {
          select(point.id,true);
        }
        list.scrollTop=scroll;
        const replacement=[...list.querySelectorAll('.bw-nearest-item')].find(el=>el.dataset.point===point.id);
        if (!replacement) return;
        if (focus)replacement.focus({preventScroll:true});
        const item=replacement.parentElement.getBoundingClientRect(),box=list.getBoundingClientRect();
        if (item.top<box.top || item.bottom>box.bottom) list.scrollTop+=item.top-box.top;
      });
      button.dataset.point=point.id;
    }
    function marker(point) {
      const info=describe(point);
      const pin=L.marker([point.lat,point.lng],{
        bwPlace:true,bwSubtitle:info.text,bwLocation:point,
        title:point.name+(info.text?', '+info.text:''),
        icon:L.divIcon({className:'bw-amenity-pin '+info.cls,html:'<span></span>',iconSize:[40,40],iconAnchor:[20,20]}),
        keyboard:true,autoPanOnFocus:true
      });
      pin.on('add',()=>{
        const el=pin.getElement();
        el.setAttribute('aria-label',pin.options.title);
        el.addEventListener('keydown',event=>{
          if (!['Enter',' '].includes(event.key))return;
          event.stopPropagation();
          event.preventDefault();
          anchor=el;
          expanded(point);
        });
      });
      pin.on('click',()=>{
        anchor=pin.getElement();
        expanded(point);
      });
      return pin;
    }
    function selected(point,open) {
      hide();
      const index=state.filtered.indexOf(point);
      if (index<0)return;
      const start=Math.floor(index/pageSize)*pageSize;
      if (offset!==start) {
        offset=start;
        list.scrollTop=0;
      }
      clearActive();
      state.activeId=point.id;
      const pin=state.markers.get(point.id);
      if (map && pin) {
        focusedPoint=pin;
        pin.getElement()?.classList.add('bw-pin-active');
        pin.setZIndexOffset(1000);
        map.setView([point.lat,point.lng],Math.max(map.getZoom(),15),{animate:false});
        if (open && !frame.inert && mode==='map' && mobile.matches) {
          anchor=canvas;
          expanded(point);
        }
      }
      draw();
    }
    toolbar.hidden=true;
    pager.hidden=true;
    panel.removeAttribute('aria-live');
    status.setAttribute('aria-live','polite');
    return {reset,slice,attach,marker,selected,fit,notice};
  }
  window.BWAmenityView=mount;
})();
