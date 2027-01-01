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
          tracked.delete(marker);
        }
        queue();
      };
      function watch(marker) {
        if (!place(marker) || tracked.has(marker)) return;
        tracked.add(marker);
        marker.on('move', queue);
      }
      function makeMenu(group) {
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
            if (marker.listens('click')) {
              marker.fire('click', { latlng:marker.getLatLng(), originalEvent:event });
            } else if (marker.getTooltip()) {
              marker.openTooltip();
            }
            const result = marker.getPopup()?.getElement();
            if (result) {
              result.tabIndex = -1;
              result.focus({preventScroll:true});
            } else {
              group.pin.getElement()?.focus({preventScroll:true});
            }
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
        const controls = Array.from(map.getContainer().querySelectorAll('.leaflet-control'),
          node => node.getBoundingClientRect());
        const visible = [], edge = [];
        for (const marker of tracked) {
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
          const near = buckets.find(b => Math.abs(b.x-point.x) < 44 && Math.abs(b.y-point.y) < 44);
          if (near) near.items.push(marker);
          else buckets.push({x:point.x,y:point.y,items:[marker]});
        }
        for (const {items} of buckets) {
          if (items.length < 2) continue;
          const key = items.map(m => L.stamp(m)).join('/');
          next.add(key);
          if (!groups.has(key)) groups.set(key,makeGroup(items));
          const group = groups.get(key);
          if (!group.pin.getLatLng().equals(items[0].getLatLng())) group.pin.setLatLng(items[0].getLatLng());
          for (const marker of items) covered.add(marker);
        }
        for (const [key,group] of groups) {
          if (next.has(key)) continue;
          if (choosing === group) group.popup.close();
          group.pin.remove();
          groups.delete(key);
        }
        for (const marker of tracked) marker.getElement()?.toggleAttribute('data-bw-covered',covered.has(marker));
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
