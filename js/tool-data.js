/* Initial JSON used by a single tool. Keep successful parts of a group and
   resume the original promise on a visitor's retry. Never patch window.fetch. */
(function () {
  'use strict';
  if (!document.documentElement.hasAttribute('data-bw-ui') || window.bwReadToolData) return;

  window.bwReadToolData = function (sources, init) {
    const paths = Array.isArray(sources) ? sources : [sources];
    const data = new Map();
    const box = document.createElement('section');
    const message = document.createElement('p');
    const again = document.createElement('button');
    const main = Array.from(document.body.children).filter(el =>
      !el.inert && !el.matches('script,style,link,noscript,template'));
    let busy = false;

    box.setAttribute('data-bw-loader', '');
    box.hidden = true;
    box.style.cssText = 'box-sizing:border-box;margin:12px auto;padding:16px;width:calc(100% - 24px);max-width:620px;background:#f4f8ef;color:#123d18;border:1px solid #c5d9bb;border-radius:12px;font:600 16px/1.5 "Space Grotesk",sans-serif';
    message.style.cssText = 'margin:0;color:#123d18;font:inherit';
    message.setAttribute('role', 'status');
    again.style.cssText = 'min-height:44px;background:#123d18;color:#fff;border:0;border-radius:8px;cursor:pointer;margin-top:12px;padding:10px 20px;font:700 15px/1.4 "Space Grotesk",sans-serif';
    again.type = 'button';
    again.hidden = true;
    again.textContent = 'Try again';
    box.append(message, again);
    document.body.prepend(box);
    main.forEach(el => { el.inert = true; });

    async function read(path, retry) {
      if (data.has(path)) return;
      const abort = new AbortController();
      const timer = setTimeout(() => abort.abort(), 12000);
      try {
        const response = await fetch(path, {
          ...init, signal: abort.signal,
          cache: retry && init?.cache !== 'no-store' ? 'reload' : init?.cache || 'default'
        });
        if (!response.ok) throw Error('Tool data unavailable');
        const result = await response.json();
        if (!result || typeof result !== 'object' || Array.isArray(result) ||
            result.error || !Object.keys(result).length) throw Error('Incomplete tool data');
        data.set(path, result);
      } finally {
        clearTimeout(timer);
      }
    }

    return new Promise(resolve => {
      async function load(retry) {
        if (busy) return;
        busy = true;
        again.setAttribute('aria-disabled', 'true');
        const show = () => {
          box.hidden = false;
          message.textContent = retry ? 'Trying again…' : 'Loading the information for this tool…';
        };
        const reveal = retry ? null : setTimeout(show, 500);
        if (retry) show();
        await Promise.allSettled(paths.map(path => read(path, retry)));
        clearTimeout(reveal);
        busy = false;
        again.removeAttribute('aria-disabled');
        if (paths.some(path => !data.has(path))) {
          box.hidden = false;
          again.hidden = false;
          message.textContent = 'This tool could not load its data. Check your connection and try again.';
          main.forEach(el => {
            if (!el.hidden) { el.hidden = true; el.setAttribute('data-bw-waiting', ''); }
          });
          return;
        }
        const restore = document.activeElement === again;
        main.forEach(el => {
          if (el.hasAttribute('data-bw-waiting')) {
            el.hidden = false;
            el.removeAttribute('data-bw-waiting');
          }
          el.inert = false;
        });
        box.remove();
        resolve(Array.isArray(sources) ? paths.map(path => data.get(path)) : data.get(sources));
        if (restore) requestAnimationFrame(() => {
          if (document.activeElement && document.activeElement !== document.body && document.activeElement !== document.documentElement) return;
          const first = Array.from(document.querySelectorAll('button:enabled,input:enabled,select:enabled,summary,h1,h2'))
            .find(el => el.getClientRects().length && el.clientHeight > 8 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[hidden],[inert]'));
          if (!first) return;
          if (first.matches('h1,h2')) first.tabIndex = -1;
          first.focus();
        });
      }
      again.addEventListener('click', () => load(true));
      load(false);
    });
  };
})();
