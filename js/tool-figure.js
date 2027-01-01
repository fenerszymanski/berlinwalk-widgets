/* Opt-in detail view for a labelled inline diagram. The original remains in
   place so the viewer never changes chart coordinates, filters or form data. */
(function () {
  'use strict';
  if (!document.documentElement.hasAttribute('data-bw-ui') ||
      !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal ||
      !Element.prototype.attachShadow) return;

  const attached = new Map();
  const nextFrame = window.requestAnimationFrame.bind(window);
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  let active, queued;
  const icon = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>';
  const expand = icon('M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7');
  const controls = 'button, select{box-sizing:border-box;font:700 14px/1.2 "Space Grotesk",Montserrat,sans-serif;cursor:pointer;min-height:44px;min-width:44px;border:1px solid #9db497;color:#123d18;background:#fff;border-radius:12px;padding:8px;display:inline-flex;gap:7px;align-items:center;justify-content:center;touch-action:manipulation}button:hover,select:hover{background:#edf5e6;border-color:#1b5e20}button:focus-visible,select:focus-visible,[tabindex="0"]:focus-visible{outline:3px solid #123d18;outline-offset:2px}button:disabled{opacity:.55;cursor:default}button svg{width:18px;height:18px;flex-shrink:0}';

  function describe(svg) {
    const rect = svg.getBoundingClientRect();
    if (rect.width < 64 || rect.height < 20 || svg.ownerSVGElement ||
        svg.closest('a,button,summary,[inert],[hidden],details:not([open])') ||
        svg.querySelector('foreignObject,script,style,image,iframe')) return;
    if (svg instanceof HTMLCanvasElement) {
      if (!svg.width || !svg.height || getComputedStyle(svg).visibility !== 'visible') return;
      const label = svg.getAttribute('aria-label') || document.title;
      const kind = /map|sky chart|geographic|route through|locations/i.test(label) ? 'map' :
        /cross.section|elevation|profile|tower/i.test(label) ? 'diagram' : 'chart';
      // Some diagrams have fixed internal dimensions. The opt-in value
      // follows the smallest label in their narrow version.
      const narrow = Math.min(1,rect.width/320);
      const size = Number(svg.dataset.bwZoom) * (svg.hasAttribute('data-bw-scaled') ? narrow : 1);
      return {svg, size:Math.max(2,size), kind, label};
    }
    let size = Infinity, count = 0;
    for (const t of svg.querySelectorAll('text')) {
      if (!t.textContent.trim() || !t.getClientRects().length || t.closest('defs,clipPath,mask')) continue;
      const m = t.getScreenCTM();
      const st = getComputedStyle(t);
      if (!m || st.visibility !== 'visible' || st.opacity === '0') continue;
      const px = parseFloat(st.fontSize) * Math.hypot(m.c,m.d);
      if (px > 1) { size = Math.min(px,size); count++; }
    }
    if (!count || size >= 11.95 || (rect.height < 40 && count < 7)) return;
    const label = (svg.getAttribute('aria-label') || svg.querySelector('title')?.textContent ||
      svg.parentElement.querySelector('canvas')?.getAttribute('aria-label') || document.title).trim();
    const month = svg.closest('.bw-month');
    const kind = month ? 'calendar' : /\bmap\b|berlin districts|station (exits|layout)|walking route|station exit/i.test(label) ? 'map' : /groundwater|cross-section/i.test(label) ? 'diagram' : 'chart';
    return {svg, size, kind, label, month};
  }

  // Copy current paint and text properties into the viewer's shadow tree.
  // Local SVG fragment references stay local. Event handlers, external media,
  // links and interactive roles never enter the read-only view.
  const paint = ('fill fill-opacity fill-rule stroke stroke-width stroke-linecap stroke-linejoin stroke-opacity stroke-dasharray stroke-dashoffset ' +
    'color font-family font-size font-weight font-style letter-spacing word-spacing text-transform text-anchor text-decoration-line ' +
    'dominant-baseline alignment-baseline paint-order opacity visibility display stop-color stop-opacity vector-effect').split(' ');
  function snapshot(svg, paper) {
    const {width:w, height:h} = svg.getBoundingClientRect();
    paper.replaceChildren();
    for (let p = svg; p; p = p.parentElement) {
      const bg = getComputedStyle(p).backgroundColor;
      if (bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') { paper.style.backgroundColor = bg; break; }
    }
    if (svg instanceof HTMLCanvasElement) {
      const copy = document.createElement('canvas');
      copy.width = svg.width;
      copy.height = svg.height;
      copy.getContext('2d')?.drawImage(svg,0,0);
      copy.setAttribute('aria-hidden','true');
      paper.append(copy);
      return {w,h};
    }
    if (getComputedStyle(svg).position === 'absolute') {
      const base = svg.parentElement.querySelector(':scope > canvas,:scope > img');
      if (base && (base instanceof HTMLCanvasElement || base.naturalWidth)) {
        const backing = document.createElement('canvas');
        backing.width = base.naturalWidth || base.width;
        backing.height = base.naturalHeight || base.height;
        backing.getContext('2d')?.drawImage(base,0,0);
        paper.append(backing);
      }
    }
    const copy = svg.cloneNode(true);
    const before = [svg,...svg.querySelectorAll('*')];
    const after = [copy,...copy.querySelectorAll('*')];
    for (let i=0; i<after.length; i++) {
      const el = after[i];
      for (const attr of Array.from(el.attributes)) {
        if (/^(on|style$|role$|tabindex$|focusable$|aria-|target$)/i.test(attr.name) ||
            (/href$/i.test(attr.name) && !attr.value.startsWith('#'))) el.removeAttribute(attr.name);
      }
      const st = getComputedStyle(before[i]);
      for (const key of paint) {
        const val = st.getPropertyValue(key);
        if (val) el.style.setProperty(key, val.replace(/url\((["']?)[^#)]*#([\w.:-]+)\1\)/g, 'url(#$2)'));
      }
      if (!el.hasAttribute('transform') && st.transform !== 'none') {
        el.style.transform = st.transform;
        el.style.transformOrigin = st.transformOrigin;
        el.style.transformBox = st.transformBox;
      }
    }
    if (!copy.hasAttribute('viewBox')) copy.setAttribute('viewBox','0 0 '+w+' '+h);
    copy.style.display = 'block';
    copy.setAttribute('width','100%');
    copy.setAttribute('height','100%');
    copy.setAttribute('aria-hidden','true');
    paper.append(copy);
    return {w,h};
  }

  function show(button, items) {
    if (active || !items.length) return;
    const host = document.createElement('span');
    host.setAttribute('data-bw-figure-view','');
    host.style.cssText = 'display:contents!important';
    const root = host.attachShadow({mode:'open'});
    root.innerHTML = '<style>' + controls + `
      dialog{position:fixed;inset:auto;left:50%;transform:translateX(-50%);margin:0;padding:0;width:min(912px,calc(100vw - 16px));max-width:none;max-height:calc(100vh - 12px);box-sizing:border-box;border:1px solid #b1c7a6;border-radius:17px;color:#123d18;background:#fff;font:500 14px/1.4 "Space Grotesk",Montserrat,sans-serif;box-shadow:0 12px 40px #102e1d40;overscroll-behavior:contain}
      dialog::backdrop{background:rgba(6,23,11,.56)}
      header{display:flex;align-items:center;gap:8px;padding:8px 12px}
      h2{flex:1;font:bold 17px/1.2 "Space Grotesk",Montserrat,sans-serif;margin:0}
      [data-exit]{background:#123d18;color:#fff;border-color:#123d18}
      [data-exit]:hover{background:#1b5e20}
      select{min-width:0;width:100%;margin-bottom:8px;font-size:16px}
      .months{padding-inline:12px}
      .viewer{box-sizing:border-box;overflow:auto;overscroll-behavior:contain;touch-action:pan-x pan-y pinch-zoom;outline-offset:-3px!important;cursor:grab;background:#edf2eb;border-block:1px solid #d5e0d1;scrollbar-color:#567253 #edf2eb}
      .viewer.grab{cursor:grabbing}
      .mat{width:max-content;height:max-content;min-width:100%;min-height:100%;display:grid;place-items:center}
      .paper{position:relative;background:#fff;user-select:none;pointer-events:none;overflow:hidden}
      .paper>svg,.paper>canvas{display:block;position:absolute;inset:0;width:100%;height:100%}
      footer{padding:9px 10px 10px;display:flex;align-items:center;justify-content:center;gap:8px}
      output{min-width:52px;font:700 14px "Space Grotesk",Montserrat,sans-serif;text-align:center}
      .source{display:block;color:#123d18;font-size:12px;padding:4px 8px 0;text-align:center}.source:empty{display:none}.source a{display:inline-block;color:inherit;padding:5px 2px}
      .tip{color:#425740;font-size:13px;font-weight:600;line-height:1.35;margin:0;text-align:center;padding:0 10px 10px}
      @media(max-width:319px){header{padding:6px 8px}h2{font-size:15px}footer{gap:4px;padding-inline:5px}output{min-width:46px;font-size:13px}button[data-exit] span{display:none}.tip{font-size:12px}}
      @media(max-height:350px){.tip{display:none}header,footer{padding-block:4px}}
    </style>
    <dialog aria-labelledby="viewer-title"><header><h2 id="viewer-title"></h2>
      <button data-exit aria-label="Close enlarged view">${icon('M6 6l12 12M18 6L6 18')}<span>Close</span></button></header>
      <div class="months"></div>
      <div class="viewer" role="region" tabindex="0" aria-describedby="hint"><div class="mat"><div class="paper" inert></div></div></div>
      <div class="source"></div><footer><button data-zoom="out" aria-label="Zoom out">${icon('M5 12h14')}</button>
      <output aria-label="Zoom"></output>
      <button data-zoom="in" aria-label="Zoom in">${icon('M5 12h14M12 5v14')}</button>
      <button data-fit aria-label="Fit to window">Fit</button></footer>
      <p class="tip" id="hint">Drag or use the arrow keys to move. Close to make changes.</p>
    </dialog>`;
    const find = s=>root.querySelector(s);
    const dialog = find('dialog'), view=find('.viewer'), paper=find('.paper');
    const plus=find('[data-zoom=in]'), minus=find('[data-zoom=out]');
    const restore = button.getBoundingClientRect();
    const isMap = items[0].kind === 'map';
    if (isMap && (document.querySelector('a[href*="openstreetmap.org/copyright"]') ||
        /OpenStreetMap/i.test(items[0].label) || /OpenStreetMap contributors/i.test(document.body.textContent))) {
      find('.source').innerHTML = '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>';
    }
    let w, h, fit, scale, chosen = 0, drag, boundary;
    let visibleTop = 0, visibleBottom = innerHeight;
    // The host can be a tall, auto-sized iframe. Use only its visible slice
    // to position the close and zoom controls. No access to parent DOM.
    const measureBounds = () => {
      visibleTop = 0;
      visibleBottom = innerHeight;
      if (window === window.top || !window.IntersectionObserver) return;
      boundary?.disconnect();
      boundary = new IntersectionObserver(entries=>{
        boundary.disconnect();
        const slice = entries[0].intersectionRect;
        if (!host.isConnected || slice.height < 270) return;
        visibleTop = Math.max(0, slice.top);
        visibleBottom = Math.min(innerHeight, slice.bottom);
        if (visibleBottom-visibleTop < 270) {
          visibleTop = 0;
          visibleBottom = innerHeight;
        }
        layout(true);
      });
      boundary.observe(document.documentElement);
    };
    const position = () => {
      const height = dialog.offsetHeight;
      dialog.style.top = Math.round(clamp(restore.top+restore.height/2-height/2, visibleTop+6, Math.max(visibleTop+6,visibleBottom-height-6)))+'px';
    };
    const cleanup = () => {
      boundary?.disconnect();
      window.removeEventListener('resize',resized);
      host.remove();
      active = null;
      if (button.isConnected) button.focus({preventScroll:true});
    };
    function zoom(to,center) {
      const x = center ? .5 : (view.scrollLeft+view.clientWidth/2)/view.scrollWidth;
      const y = center ? .5 : (view.scrollTop+view.clientHeight/2)/view.scrollHeight;
      scale = clamp(to,fit,Math.max(8,fit*2));
      paper.style.width = Math.round(w*scale)+'px';
      paper.style.height = Math.round(h*scale)+'px';
      view.scrollLeft = view.scrollWidth*x-view.clientWidth/2;
      view.scrollTop = view.scrollHeight*y-view.clientHeight/2;
      minus.disabled=scale <= fit+.001;
      plus.disabled=scale >= Math.max(8,fit*2)-.001;
      find('output').textContent = Math.round(scale*100)+'%';
    }
    function resized() {
      measureBounds();
      layout(false);
    }
    function layout(start) {
      if (!host.isConnected || !w || !h) return;
      const reserve = find('header').offsetHeight+find('.months').offsetHeight+find('.source').offsetHeight+find('footer').offsetHeight+find('.tip').offsetHeight+18;
      const aim = Math.min(8,Math.ceil(56/items[chosen].size)/4);
      view.style.height = Math.max(68,Math.min(visibleBottom-visibleTop-reserve,510,Math.max(184,h*aim+8)))+'px';
      fit = Math.max(.02,Math.min((view.clientWidth-4)/w,(view.clientHeight-4)/h));
      zoom(start === true ? Math.max(fit,aim) : scale,start === true);
      if (start === true) {
        const selected = items[chosen].svg.querySelector('[aria-selected="true"],[aria-pressed="true"],[aria-current="true"],.is-current,.pin .ring[fill="#FFE600"]');
        if (selected) {
          const box = items[chosen].svg.getBoundingClientRect(), site = selected.getBoundingClientRect();
          view.scrollTop = (site.top+site.height/2-box.top)*scale - view.clientHeight/2;
          view.scrollLeft = (site.left+site.width/2-box.left)*scale - view.clientWidth/2;
        } else if (!isMap && items[chosen].kind !== 'diagram') {
          view.scrollLeft = view.scrollTop = 0;
        }
      }
      position();
    }
    function display(index) {
      const current = items[index];
      if (!current.svg.isConnected) { dialog.close(); return; }
      chosen=index;
      view.setAttribute('aria-label',current.label || 'Diagram');
      ({w,h}=snapshot(current.svg,paper));
      layout(true);
    }
    if (items.length>1) {
      const pick = document.createElement('select');
      pick.setAttribute('aria-label','Month');
      items.forEach(item=>pick.append(new Option(item.month?.querySelector('h3')?.textContent || item.label)));
      chosen = Math.max(0,items.findIndex(item=>item.svg.querySelector('[stroke="#212121"][stroke-width="2.4"]')));
      pick.selectedIndex=chosen;
      pick.addEventListener('change',()=>display(pick.selectedIndex));
      find('.months').append(pick);
    }
    find('h2').textContent='Enlarged '+items[0].kind;
    dialog.addEventListener('close', cleanup, {once:true});
    dialog.addEventListener('click', e=>{
      if (e.target !== dialog) return;
      const r=dialog.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
    });
    find('[data-exit]').addEventListener('click',()=>dialog.close());
    plus.addEventListener('click',()=>zoom(scale*1.4));
    minus.addEventListener('click',()=>zoom(scale/1.4));
    find('[data-fit]').addEventListener('click',()=>zoom(fit,true));
    const steps = {ArrowUp:[0,-72],ArrowDown:[0,72],ArrowRight:[72,0],ArrowLeft:[-72,0]};
    dialog.addEventListener('keydown',e=>{
      if(e.target.localName==='select' || e.ctrlKey || e.metaKey || e.altKey)return;
      if (Object.hasOwn(steps,e.key)) view.scrollBy(...steps[e.key]);
      else if (e.key==='+' || e.key==='=') zoom(scale*1.4);
      else if(e.key==='-') zoom(scale/1.4);
      else return;
      e.stopPropagation();
      e.preventDefault();
    });
    view.addEventListener('pointerdown',e=>{
      if(e.pointerType!=='mouse'||e.button!==0||e.offsetX>=view.clientWidth||e.offsetY>=view.clientHeight)return;
      view.focus({preventScroll:true});
      drag={x:e.clientX,y:e.clientY,left:view.scrollLeft,top:view.scrollTop};
      view.setPointerCapture(e.pointerId);
      view.classList.add('grab');
    });
    view.addEventListener('pointermove',e=>{
      if(!drag)return;
      view.scrollLeft=drag.left+drag.x-e.clientX;
      view.scrollTop=drag.top+drag.y-e.clientY;
    });
    view.addEventListener('lostpointercapture',()=>{drag=null;view.classList.remove('grab');});
    document.body.append(host);
    try {
      active=dialog;
      dialog.showModal();
      display(chosen);
      view.focus({preventScroll:true});
      measureBounds();
      window.addEventListener('resize',resized);
    } catch (error) {
      cleanup();
      throw error;
    }
  }

  function refresh() {
    queued = false;
    const groups = new Map();
    for (const svg of document.querySelectorAll('svg,canvas[data-bw-zoom]')) {
      if (!(svg instanceof HTMLCanvasElement) && !svg.querySelector('text')) continue;
      const item = describe(svg);
      if (!item) continue;
      const anchor = item.month?.parentElement || svg;
      if(!groups.has(anchor)) groups.set(anchor,[]);
      groups.get(anchor).push(item);
    }
    for (const [anchor,host] of attached) {
      if (!groups.has(anchor) || !host.isConnected) { host.remove(); attached.delete(anchor); }
    }
    for (const [anchor,items] of groups) {
      const item=items[0];
      if (attached.has(anchor)) continue;
      const host = document.createElement('span');
      host.setAttribute('data-bw-figure-tools','');
      host.style.cssText='display:block!important;box-sizing:border-box!important;position:static!important;padding:5px 0!important;margin:0!important;width:100%!important;text-align:right!important;line-height:1!important;grid-column:1 / -1';
      const root=host.attachShadow({mode:'open'});
      root.innerHTML='<style>'+controls+'button{padding:8px 12px;font-size:13px;border-radius:24px}button svg{width:16px;height:16px}@media print{:host{display:none!important}}</style>' +
        '<button type="button" aria-haspopup="dialog">'+expand+'Enlarge '+item.kind+'</button>';
      const button=root.querySelector('button');
      button.setAttribute('aria-label','Enlarge '+item.kind+(items.length===1 && item.label ? '. '+item.label : ''));
      button.addEventListener('click',e=>{
        e.preventDefault(); e.stopPropagation();
        const current = item.month ? [...anchor.querySelectorAll('svg')].map(describe).filter(Boolean) : [describe(anchor)].filter(Boolean);
        show(button,current);
      });
      const parent = anchor.parentElement;
      const control = parent.closest('[aria-hidden=true],[role=img],[role=slider],[role=button],[role=tab],[role=radio],[role=switch]');
      if (control) control.after(host);
      else if (item.month) anchor.before(host);
      else if (getComputedStyle(anchor).position==='absolute' || getComputedStyle(parent).display==='flex' ||
          ['auto','scroll'].includes(getComputedStyle(parent).overflowX) ||
          parent.querySelector(':scope > .batm-map-status')) parent.after(host);
      else anchor.after(host);
      attached.set(anchor,host);
    }
  }
  function queue() {
    if (!queued) { queued=true; nextFrame(refresh); }
  }
  new MutationObserver(changes=>{
    // A redraw can replace the whole SVG container. Reattach in this
    // microtask, before the parent measures a temporarily shorter frame.
    if (changes.some(change=>Array.from(change.removedNodes).some(el=>
      el.nodeType===1 && (el.hasAttribute('data-bw-figure-tools') || el.querySelector('[data-bw-figure-tools]'))))) {
      refresh();
      return;
    }
    if (changes.some(change=>change.type==='attributes' ||
      Array.from(change.addedNodes).concat(Array.from(change.removedNodes)).some(node=>
        node.nodeType===1 && (node.matches('svg,text,canvas[data-bw-zoom],[data-bw-figure-tools]') || node.querySelector('svg,text,canvas[data-bw-zoom],[data-bw-figure-tools]'))))) queue();
  }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','inert','open','aria-expanded','aria-selected']});
  window.addEventListener('resize',queue);
  window.addEventListener('load',queue);
  document.fonts?.ready.then(queue);
  queue();
})();
