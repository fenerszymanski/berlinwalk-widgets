/* Compact neighbouring Leaflet pins without moving a place or removing
   its original popup, click handler or list entry. Only labelled places
   participate. A visitor's location and non-place overlays are untouched. */
(function () {
  'use strict';
  function mount(map) {
    const L = window.L;
    if (!L || !map?.whenReady) return;
    map.whenReady(() => {
      const groups = new Map();
      const tracked = new Set();
      let frame = 0, destroyed = false, choosing = null;
      const place = marker => marker instanceof L.Marker && marker.options.bwPlace;
      const queue = () => {
        if (!frame && !destroyed) frame = requestAnimationFrame(render);
      };
      const refresh = event => {
        const marker = event.layer;
        if (!place(marker)) return;
        if (event.type === 'layeradd') watch(marker);
        else {
          marker.off('move', queue);
          marker.getElement()?.removeAttribute('data-bw-covered');
          marker.getElement()?.removeAttribute('data-bw-obstructed');
          tracked.delete(marker);
        }
        queue();
      };
      function watch(marker) {
        if (!place(marker) || tracked.has(marker)) return;
        tracked.add(marker);
        marker.on('move', queue);
      }

      const container = map.getContainer();
      const browse = map.options.bwBrowse;
      // The exact same markers drive pins, groups and the flat list. Filters
      // add and remove layers, so a hidden place never remains in the picker.
      const picker = browse && document.createElement('select');
      const controls = browse && document.createElement('div');
      const attribution = browse && document.createElement('div');
      let lastOptions = '', returnTo = null, selected = null, popupFrame = 0;
      const isAvailable = marker => marker.getElement()?.style.display !== 'none' && map.hasLayer(marker);
      const isVisible = node => node?.isConnected && node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden';
      function activate(marker, event, source) {
        if (!isAvailable(marker)) return;
        returnTo = source;
        selected = marker;
        if (picker) picker.value = String(L.stamp(marker));
        if (marker.listens('click')) {
          marker.fire('click', { latlng:marker.getLatLng(), originalEvent:event });
        } else if (marker.getTooltip()) {
          marker.openTooltip();
        }
        const result = marker.getPopup()?.getElement();
        if (result) {
          result.tabIndex = -1;
          const scrollable = result.querySelector('.leaflet-popup-content[tabindex="0"]');
          (scrollable || result).focus({preventScroll:true});
        } else {
          returnTo = null;
          if (isVisible(source)) source.focus({preventScroll:true});
        }
      }
      function syncPicker() {
        if (!picker) return;
        const places = [...tracked].filter(isAvailable);
        if (!places.includes(selected)) selected = null;
        const stamp = places.map(marker => L.stamp(marker)).join(',');
        if (stamp === lastOptions && picker.options.length) return;
        lastOptions = stamp;
        const label = !places.length ? 'No matches' : 'Find a place (' + places.length + ')';
        const names = new Map(places.map(marker => [marker, marker.options.title]));
        const repeated = new Set(), unique = new Set();
        for (const name of names.values()) {
          if (unique.has(name)) repeated.add(name);
          unique.add(name);
        }
        const sort = new Intl.Collator('en', {numeric:true, sensitivity:'base'});
        places.sort((a,b) => sort.compare(names.get(a), names.get(b)));
        const opts = places.map(marker => {
          let name = names.get(marker);
          if (repeated.has(name)) {
            const point = marker.getLatLng();
            name += ' (' + point.lat.toFixed(5) + ', ' + point.lng.toFixed(5) + ')';
          }
          return new Option(name, String(L.stamp(marker)));
        });
        picker.replaceChildren(new Option(label,''), ...opts);
        picker.disabled = !places.length;
        picker.value = selected ? String(L.stamp(selected)) : '';
      }
      if (browse) {
        const wrap = container.closest('.bw-map-container,.bw-map-wrap') || container;
        controls.className = 'bw-place-nav';
        attribution.className = 'bw-place-credits';
        picker.setAttribute('aria-label','Find a place on the map');
        picker.addEventListener('change', event => {
          const marker = [...tracked].find(m => String(L.stamp(m)) === picker.value);
          map.closePopup();
          if (!marker) { selected = null; return; }
          map.fire('bwselect');
          map.panTo(marker.getLatLng(), {animate:false});
          activate(marker, event, picker);
        });
        controls.append(picker);
        const zoom = container.querySelector('.leaflet-control-zoom');
        if (zoom) controls.append(zoom);
        const credit = container.querySelector('.leaflet-control-attribution');
        if (credit) attribution.append(credit);
        if (wrap !== container) {
          const outer = document.createElement('div');
          outer.className = 'bw-place-surface';
          wrap.before(outer);
          outer.append(controls,wrap,attribution);
        } else {
          wrap.before(controls);
          wrap.after(attribution);
        }
        container.classList.add('bw-places');
        container.addEventListener('keydown', useMarker, true);
        map.on('popupopen', shown);
        document.fonts?.ready.then(queueOverlay);
        map.on('popupclose', closed);
        map.on('moveend zoomend resize', queueOverlay);
        map.on('bwplaceschange', queue);
        const pane = map.getPane('markerPane');
        const changes = new MutationObserver(queue);
        changes.observe(pane,{childList:true});
        map.once('unload',() => {
          changes.disconnect();
          cancelAnimationFrame(popupFrame);
          container.removeEventListener('keydown', useMarker, true);
          controls.remove();
          attribution.remove();
        });
        map.invalidateSize({pan:false,animate:false});
      }
      function useMarker(event) {
        if (event.key === 'Escape' && event.target.closest('.leaflet-popup')) {
          event.preventDefault();
          event.stopPropagation();
          const source = returnTo;
          map.closePopup();
          if (isVisible(source)) source.focus({preventScroll:true});
          else if (document.activeElement === document.body) picker?.focus({preventScroll:true});
          return;
        }
        if (event.key !== 'Enter' && event.key !== ' ') return;
        const node = event.target.closest('.leaflet-marker-icon');
        if (!node || node.classList.contains('bw-place-stack')) return;
        const marker = [...tracked].find(m => m.getElement() === node);
        if (!marker) return;
        event.preventDefault();
        event.stopPropagation();
        activate(marker,event,node);
      }
      function shown(event) {
        const marker = [...tracked].find(m => m.getPopup() === event.popup);
        if (marker && picker) { selected = marker; picker.value = String(L.stamp(marker)); }
        const element = event.popup.getElement();
        if (element && marker) {
          element.setAttribute('role','region');
          element.setAttribute('aria-label',marker.options.title);
          syncContent(element);
        }
        queueOverlay();
      }
      function syncContent(element) {
        const content = element?.querySelector('.leaflet-popup-content');
        if (!content) return;
        // A single extra pixel can trigger scrolling after the fonts finish loading.
        // Recheck after a pan or resize and keep the tab order short on wide maps.
        if (content.scrollHeight > content.clientHeight || content.scrollWidth > content.clientWidth) {
          content.tabIndex = 0;
          content.dataset.bwScroll = 'true';
          content.setAttribute('role','region');
          content.setAttribute('aria-label','Place details');
        } else if (content.dataset.bwScroll) {
          delete content.dataset.bwScroll;
          content.removeAttribute('tabindex');
          content.removeAttribute('role');
          content.removeAttribute('aria-label');
        }
      }
      function closed(event) {
        const wasInside = event.popup.getElement()?.contains(document.activeElement) ||
          document.activeElement === document.body;
        const origin = returnTo;
        returnTo = null;
        if (picker) { picker.value = ''; selected = null; }
        queueOverlay();
        if (wasInside && origin) requestAnimationFrame(() => {
          if (document.activeElement !== document.body && !event.popup.getElement()?.contains(document.activeElement)) return;
          (isVisible(origin) ? origin : picker)?.focus({preventScroll:true});
        });
      }
      function queueOverlay() {
        if (browse && !popupFrame && !destroyed) popupFrame = requestAnimationFrame(sizeOverlay);
      }
      function sizeOverlay() {
        popupFrame = 0;
        if (destroyed) return;
        const popup = [...container.querySelectorAll('.leaflet-popup')]
          .find(node => node.style.opacity !== '0')?.querySelector('.leaflet-popup-content-wrapper');
        syncContent(popup);
        const area = popup?.getBoundingClientRect();
        // Keep Tab out of the portion of the map now behind the open card.
        // Leave the selected place beneath the popup tip visible.
        const pins = [...container.querySelectorAll('.leaflet-marker-icon:not([data-bw-covered])')];
        const blocked = new Set();
        const view = container.getBoundingClientRect();
        for (const pin of pins) {
          const rect = pin.getBoundingClientRect();
          // A sliver along a cropped edge has no useful hit area. Panning
          // reveals the pin again and every point stays in the picker.
          const width = Math.min(rect.right,view.right) - Math.max(rect.left,view.left);
          const height = Math.min(rect.bottom,view.bottom) - Math.max(rect.top,view.top);
          if (width < Math.min(24,rect.width) || height < Math.min(24,rect.height) ||
              (area && rect.left < area.right && rect.right > area.left && rect.top < area.bottom && rect.bottom > area.top)) {
            blocked.add(pin);
          }
        }
        for (const pin of pins) pin.toggleAttribute('data-bw-obstructed',blocked.has(pin));
      }
      function makeMenu(group) {
        if (map.options.bwChoose) return map.options.bwChoose(group);
        const list = document.createElement('div');
        list.className = 'bw-place-menu';
        const title = document.createElement('strong');
        title.textContent = 'Choose a place';
        list.append(title);
        const choices = document.createElement('div');
        choices.className = 'bw-place-list';
        list.append(choices);
        const popup = L.popup({
          className:'bw-place-popup', maxWidth:Math.min(260, Math.max(130,map.getSize().x-84)),
          autoPanPadding:[8,8], offset:[0,-15]
        }).setLatLng(group.pin.getLatLng()).setContent(list);
        for (const marker of group.items) {
          const label = marker.options.title;
          const item = document.createElement('button');
          item.type = 'button';
          item.textContent = label;
          if (group.items.some(other => other !== marker && other.options.title === label)) {
            const point = marker.getLatLng();
            const location = document.createElement('span');
            location.textContent = point.lat.toFixed(5) + ', ' + point.lng.toFixed(5);
            item.append(location);
          }
          item.addEventListener('click', event => {
            if (!map.hasLayer(marker)) return;
            popup.close();
            activate(marker, event, group.pin.getElement());
          });
          choices.append(item);
        }
        L.DomEvent.disableScrollPropagation(list);
        L.DomEvent.disableClickPropagation(list);
        popup.once('remove', () => {
          if (choosing === group) choosing = null;
          if (list.contains(document.activeElement) || document.activeElement === document.body) {
            group.pin.getElement()?.focus({preventScroll:true});
          }
        });
        group.popup = popup;
        popup.openOn(map);
        choosing = group;
        choices.querySelector('button').focus({preventScroll:true});
      }
      function makeGroup(items) {
        const count = items.length, label = 'Choose from ' + count + ' nearby places';
        const pin = L.marker(items[0].getLatLng(), {
          keyboard:true, title:label,
          icon:L.divIcon({
            className:'bw-place-stack', html:'<span>' + count + '</span>',
            iconSize:[38,38], iconAnchor:[19,19]
          })
        });
        const group = { items, pin };
        pin.on('click', () => makeMenu(group));
        pin.addTo(map);
        const element = pin.getElement();
        element.setAttribute('aria-label', label);
        element.addEventListener('keydown', event => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          event.stopPropagation();
          makeMenu(group);
        });
        return group;
      }
      function render() {
        frame = 0;
        if (destroyed) return;
        const buckets = [], next = new Set(), covered = new Set();
        // Prefer a real place clear of the zoom controls and attribution
        // as the group's anchor. Never move or round a place's coordinates.
        const view = map.getContainer().getBoundingClientRect();
        if (browse) {
          container.style.setProperty('--bw-place-limit',Math.max(112,Math.floor(view.width)-68)+'px');
          container.style.setProperty('--bw-place-h',Math.max(115,Math.floor(view.height)-98)+'px');
          syncPicker();
        }
        const controls = Array.from(map.getContainer().querySelectorAll('.leaflet-control'),
          node => node.getBoundingClientRect());
        const visible = [], edge = [];
        for (const marker of tracked) {
          if (!isAvailable(marker)) continue;
          const point = map.latLngToContainerPoint(marker.getLatLng());
          const x = point.x + view.left, y = point.y + view.top;
          const clipped = x < view.left + 21 || x > view.right - 21 || y < view.top + 21 || y > view.bottom - 21;
          const obstructed = controls.some(r => x > r.left-21 && x < r.right+21 && y > r.top-21 && y < r.bottom+21);
          (clipped || obstructed ? edge : visible).push(marker);
        }
        for (const marker of visible.concat(edge)) {
          const icon = marker.getElement();
          if (!icon || !map.hasLayer(marker)) continue;
          icon.setAttribute('aria-label', marker.options.title);
          const point = map.latLngToLayerPoint(marker.getLatLng());
          // A teardrop ends at its coordinate. A stack is centred on it.
          // Reserve the area needed for either shape without moving a pin.
          const options = marker.options.icon?.options || {};
          const size = L.point(options.iconSize || [32,32]);
          const anchor = L.point(options.iconAnchor || [size.x/2,size.y/2]);
          const dx = Math.abs(anchor.x - size.x/2), dy = Math.abs(anchor.y - size.y/2);
          const near = buckets.find(b => Math.abs(b.x-point.x) < 44 + Math.max(dx,b.dx) &&
            Math.abs(b.y-point.y) < 44 + Math.max(dy,b.dy));
          if (near) near.items.push(marker);
          else buckets.push({x:point.x,y:point.y,dx,dy,items:[marker]});
        }
        for (const {items} of buckets) {
          if (items.length < 2) continue;
          const key = items.map(m => L.stamp(m)).join('/');
          next.add(key);
          if (!groups.has(key)) groups.set(key,makeGroup(items));
          const group = groups.get(key);
          if (!group.pin.getLatLng().equals(items[0].getLatLng())) group.pin.setLatLng(items[0].getLatLng());
          // A group count clipped against the edge is easy to misread.
          // Keep the underlying places and reveal the full count on pan.
          const at = map.latLngToContainerPoint(group.pin.getLatLng());
          const edge = at.x < 19 || at.y < 19 || at.x > view.width - 19 || at.y > view.height - 19;
          group.pin.getElement()?.toggleAttribute('data-bw-at-edge',edge);
          for (const marker of items) covered.add(marker);
        }
        for (const [key,group] of groups) {
          if (next.has(key)) continue;
          if (choosing === group) group.popup.close();
          group.pin.remove();
          groups.delete(key);
        }
        for (const marker of tracked) marker.getElement()?.toggleAttribute('data-bw-covered',covered.has(marker));
        queueOverlay();
      }
      map.eachLayer(watch);
      map.on('layeradd layerremove',refresh);
      const pan = () => { if (!choosing) queue(); };
      map.on('moveend',pan);
      map.on('zoomend resize',queue);
      map.once('unload',() => {
        destroyed = true;
        map.off('layeradd layerremove',refresh);
        map.off('zoomend resize',queue);
        map.off('moveend',pan);
        cancelAnimationFrame(frame);
        for (const marker of tracked) marker.off('move',queue);
        tracked.clear();
        groups.clear();
      });
      queue();
    });
  }
  const pending = window.bwToolMaps || [];
  window.bwToolMaps = { push:mount };
  pending.forEach(mount);
})();
