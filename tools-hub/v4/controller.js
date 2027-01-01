// Wix briefly moves focus to the page's scroll anchor just after hydration.
// Only follow the edit already in progress. A new user action always wins.
function restoreWixEdit(field,restore) {
  const active = document.activeElement;
  if (active && active !== document.body && active !== field && active.id !== 'SCROLL_TO_TOP') return;
  if (!field.isConnected) return;
  restore();
  if (document.activeElement !== field) return;
  const pending = new AbortController();
  const stop = () => pending.abort();
  const options = {capture:true,signal:pending.signal};
  for (const type of ['pointerdown','keydown','input','wheel','touchstart']) {
    document.addEventListener(type,stop,{...options,passive:true});
  }
  setTimeout(stop,250);
  field.addEventListener('blur',e => {
    const next = e.relatedTarget;
    if (next?.id !== 'SCROLL_TO_TOP') return stop();
    requestAnimationFrame(() => {
      if (!pending.signal.aborted && field.isConnected && document.activeElement === next) {
        stop();
        restore();
      }
    });
  },{once:true,signal:pending.signal});
}

export function mountCatalog(root, catalog, changed, draft) {
  const life = new AbortController();
  const on = (el, type, fn) => el?.addEventListener(type, fn, {signal:life.signal});
  const $ = sel => root.querySelector(sel);
  const {state, render, href, matches} = catalog;
  let current = state(location.search);
  let timer;
  let selected = -1;
  let editing = false;

  function reveal(el) {
    if (!el) return;
    el.focus({preventScroll:true});
    el.scrollIntoView({block:'nearest',inline:'nearest'});
  }

  function closeMenu(restore = false) {
    const menu = $('[data-type-popover]');
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    const trigger = $('[data-type-trigger]');
    trigger.setAttribute('aria-expanded','false');
    if (restore) trigger.focus({preventScroll:true});
  }

  function openMenu() {
    const menu = $('[data-type-popover]');
    const trigger = $('[data-type-trigger]');
    if (!menu || !trigger) return;
    closeQuick();
    menu.hidden = false;
    trigger.setAttribute('aria-expanded','true');
    const rect = trigger.getBoundingClientRect();
    const viewport = window.visualViewport;
    const top = viewport?.offsetTop || 0;
    const below = (viewport?.height || innerHeight) + top - rect.bottom - 12;
    const above = rect.top - top - 12;
    const up = below < Math.min(menu.scrollHeight,320) && above > below;
    $('[data-type-filter]').classList.toggle('opens-up',up);
    menu.style.maxHeight = Math.max(100, (up ? above : below) - 6) + 'px';
    reveal(menu.querySelector('[aria-checked="true"]') || menu.querySelector('a'));
  }

  function closeQuick() {
    clearTimeout(timer);
    timer = null;
    selected = -1;
    const field = $('#search');
    if (!field) return;
    field.setAttribute('aria-expanded','false');
    field.removeAttribute('aria-activedescendant');
    $('.quick').hidden = true;
    $('#quick-count').textContent = '';
  }

  function markOption(opts,index) {
    selected = index;
    opts.forEach((opt,i) => opt.setAttribute('aria-selected',String(i===selected)));
    $('#search').setAttribute('aria-activedescendant',opts[selected].id);
    opts[selected].scrollIntoView({block:'nearest'});
  }

  function complete() {
    timer = null;
    const field = $('#search');
    const query = field.value.trim();
    if (document.activeElement !== field || query.length < 2) return closeQuick();
    const {label,options} = matches(query,current);
    const pane = $('.quick');
    $('#quick-list').innerHTML = options;
    $('.quick-summary').textContent = label;
    $('#quick-count').textContent = label;
    field.setAttribute('aria-expanded','true');
    pane.hidden = false;
    pane.scrollTop = 0;
    const viewport = window.visualViewport;
    const space = (viewport?.height || innerHeight) + (viewport?.offsetTop || 0) - pane.getBoundingClientRect().top - 12;
    pane.style.maxHeight = Math.max(116, Math.min(350,space)) + 'px';
  }

  function navigate(url, focus = 'results', push = true) {
    closeQuick();
    if (push && url !== location.pathname + location.search) {
      history.pushState(history.state,'',url);
    }
    current = state(location.search);
    root.innerHTML = render(current);
    changed?.(current);
    if (focus === 'results') {
      const title = $('#results-title');
      title.focus({preventScroll:true});
      title.scrollIntoView({block:'start',behavior:'instant'});
    } else if (focus) reveal($(focus));
  }

  root.innerHTML = render(current);

  on(root,'submit',e => {
    if (!e.target.matches('#search-form')) return;
    e.preventDefault();
    navigate(href(current,{q:$('#search').value.trim().slice(0,150),page:1}));
  });

  on(root,'change',e => {
    if (!e.target.matches('[data-topic-select]')) return;
    navigate(href(current,{category:e.target.value,page:1}),'[data-topic-select]');
  });

  function preview() {
    closeQuick();
    $('.search-clear').hidden = !$('#search').value && !current.q;
    timer = setTimeout(complete,140);
  }
  on(root,'input',e => {
    if (e.target.id === 'search' && !e.isComposing) preview();
  });
  on(root,'compositionend',e => {
    if (e.target.id === 'search') preview();
  });
  on(root,'focusin',e => {
    if (e.target.id !== 'search') return;
    if (matchMedia('(max-width: 700px)').matches) {
      requestAnimationFrame(() => $('#search-form')?.scrollIntoView({block:'start',behavior:'instant'}));
    }
  });

  on(root,'click',e => {
    const a = e.target.closest('a,button');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (a.matches('[data-state]')) {
      e.preventDefault();
      navigate(a.getAttribute('href'),a.hasAttribute('data-type-option') ? '[data-type-trigger]' : 'results');
    } else if (a.matches('.browse-all')) {
      e.preventDefault();
      $('#results-title').focus({preventScroll:true});
      $('#results-title').scrollIntoView({block:'start',behavior:'instant'});
    } else if (a.matches('.search-clear')) {
      if (current.q) navigate(href(current,{q:'',page:1}),'#search');
      else {
        closeQuick();
        $('#search').value = '';
        a.hidden = true;
        $('#search').focus();
      }
    } else if (a.matches('[data-type-trigger]')) {
      if ($('[data-type-popover]').hidden) openMenu();
      else closeMenu();
    } else if (a.matches('.suggestion-toggle')) {
      const open = a.getAttribute('aria-expanded') !== 'true';
      a.setAttribute('aria-expanded',String(open));
      a.textContent = open ? 'Show less' : 'Show 3 more';
      $('.suggestions').classList.toggle('expanded',open);
      if (open) reveal($('.extra-suggestion a'));
      else reveal(a);
      changed?.(current);
    }
  });

  const outside = e => {
    editing = e.target === $('#search');
    if (!$('[data-type-filter]')?.contains(e.target)) closeMenu();
    if (!$('.finder')?.contains(e.target)) closeQuick();
  };
  on(document,'pointerdown',outside);
  on(document,'focusin',outside);
  on(root,'keydown',e => {
    if (e.isComposing) return;
    if (e.target.id === 'search') {
      if (e.key === 'Escape' && !$('.quick').hidden) {
        e.preventDefault();
        closeQuick();
        return;
      }
      if (e.key === 'Tab') closeQuick();
      if (e.key === 'Enter' && selected >= 0) {
        e.preventDefault();
        $('#quick-'+selected)?.click();
        return;
      }
      if (!['ArrowDown','ArrowUp'].includes(e.key)) return;
      clearTimeout(timer);
      if ($('.quick').hidden) complete();
      if ($('.quick').hidden) return;
      const opts = [...$('#quick-list').children];
      if (!opts.length) return;
      e.preventDefault();
      markOption(opts,e.key === 'ArrowDown' ? (selected+1)%opts.length : (selected>0 ? selected-1 : opts.length-1));
      return;
    }
    if (!e.target.closest('[data-type-filter]')) return;
    if ($('[data-type-popover]').hidden) {
      if (['ArrowDown','ArrowUp'].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    if (['Escape','Tab'].includes(e.key)) {
      if (e.key === 'Escape') e.preventDefault();
      closeMenu(true);
    } else if (e.key === ' ' && e.target.matches('[data-type-option]')) {
      e.preventDefault();
      e.target.click();
    } else if (['ArrowDown','ArrowUp','Home','End'].includes(e.key)) {
      const items = [...root.querySelectorAll('[data-type-option]')];
      const index = items.indexOf(document.activeElement);
      const n = items.length;
      e.preventDefault();
      reveal(items[e.key === 'Home' ? 0 : e.key === 'End' ? n-1 : (index + (e.key === 'ArrowDown' ? 1 : n-1)) % n]);
    }
  });
  on(window,'popstate',() => navigate(location.pathname + location.search,null,false));
  if (draft) {
    const field = $('#search');
    field.value = draft.value;
    $('.search-clear').hidden = !field.value && !current.q;
    if (draft.extra) {
      $('.suggestions')?.classList.add('expanded');
      const more = $('.suggestion-toggle');
      if (more) {
        more.setAttribute('aria-expanded','true');
        more.textContent = 'Show less';
      }
    }
    if (draft.editing) restoreWixEdit(field,() => {
      field.focus({preventScroll:true});
      field.setSelectionRange(draft.start,draft.end,draft.direction);
      if (draft.open) {
        complete();
        const opts = [...$('#quick-list').children];
        if (draft.selected >= 0 && draft.selected < opts.length) markOption(opts,draft.selected);
      }
    });
  }

  return () => {
    clearTimeout(timer);
    life.abort();
    const field = $('#search');
    if (!field) return;
    return {
      value:field.value, start:field.selectionStart, end:field.selectionEnd,
      direction:field.selectionDirection, editing, selected,
      open:field.getAttribute('aria-expanded') === 'true' || selected < 0 && editing && !!timer,
      extra:$('.suggestions')?.classList.contains('expanded')
    };
  };
}
