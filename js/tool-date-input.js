/* Keep an incomplete date separate from a real choice. Each tool opts into
   this behaviour and names just its own required fields and dated results. */
(() => {
  'use strict';
  const script = document.currentScript;
  const root = document.documentElement;
  if (!root.hasAttribute('data-bw-ui') || !script?.dataset.dateFields) return;
  const {dateFields, dateAfter, dateResults, dateSubmit} = script.dataset;
  const fields = [...document.querySelectorAll(dateFields)];
  const anchor = document.querySelector(dateAfter);
  if (!anchor || !fields.length || fields.some(f => !['date', 'time'].includes(f.type))) return;
  if (document.getElementById('bw-date-check-note')) return;

  const style = document.createElement('style');
  const inactive = 'html[data-bw-invalid-date]';
  style.textContent = [
    dateResults ? inactive + ' :is(' + dateResults + '){display:none!important}' : '',
    '#bw-date-check-note[hidden]{display:none!important}',
    '#bw-date-check-note{display:flex;align-items:center;gap:8px 12px;flex-wrap:wrap;margin:10px 0;padding:12px;border:1px solid #c18c40;border-radius:10px;background:#fff7e2;color:#583900;font:inherit;font-size:14px;line-height:1.45;text-align:left}',
    '#bw-date-check-note p{flex:1 1 190px;min-width:0;margin:0;font:inherit;color:inherit;overflow-wrap:anywhere}',
    '#bw-date-check-note button{min-height:44px;max-width:100%;border:1px solid #1b5e20;border-radius:8px;padding:8px 12px;background:white;color:#123d18;cursor:pointer;font:inherit;font-weight:700;line-height:1.25}',
    '#bw-date-check-note button[hidden]{display:none!important}',
    '#bw-date-check-note button:focus-visible{outline:3px solid #123d18;outline-offset:3px}',
    inactive + ' input[aria-invalid="true"]{border-color:#9c4b0d;box-shadow:0 0 0 1px #9c4b0d}'
  ].join('\n');
  document.head.append(style);
  const note = document.createElement('div');
  note.id = 'bw-date-check-note';
  note.hidden = true;
  const message = document.createElement('p');
  message.id = 'bw-date-check-message';
  message.setAttribute('role','status');
  const restore = document.createElement('button');
  restore.type = 'button';
  note.append(message,restore);
  anchor.after(note);

  const prior = new Map();
  const savedA11y = new Map();
  const formatter = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const showDate = value => /^\d{4}-\d\d-\d\d$/.test(value) ? formatter.format(new Date(value + 'T12:00:00Z')) : value;
  const ordered = script.dataset.dateOrder === 'true' && fields.length === 2;
  const tooEarly = (f, value) => ordered && f === fields[1] && fields[0].value && value && value < fields[0].value;
  const supported = f => f.type !== 'date' || /^\d{4}-\d\d-\d\d$/.test(f.value);
  const invalid = f => !f.disabled && (!f.value || !supported(f) || f.validity.badInput ||
    f.validity.rangeUnderflow || f.validity.rangeOverflow || tooEarly(f, f.value));
  const save = f => {
    if (fields.includes(f) && f.value && !invalid(f)) prior.set(f, f.value);
  };
  const last = f => {
    const v = prior.get(f);
    const candidate = tooEarly(f, v) ? fields[0].value : v;
    return candidate && (!f.min || candidate >= f.min) && (!f.max || candidate <= f.max) ? candidate : '';
  };
  const explain = f => {
    if (f.type === 'time') return 'Enter a time to see the result.';
    if (tooEarly(f, f.value)) return 'Choose an end date on or after ' + showDate(fields[0].value) + '.';
    if (f.value && !supported(f)) return 'Enter a four-digit year to see the result.';
    if (f.min && f.max) return 'Choose a date from ' + showDate(f.min) + ' to ' + showDate(f.max) + '.';
    if (f.min) return 'Choose ' + showDate(f.min) + ' or a later date.';
    if (f.max) return 'Choose ' + showDate(f.max) + ' or an earlier date.';
    return 'Enter a complete date to see the result.';
  };
  function reset() {
    savedA11y.forEach((previous,f) => {
      Object.entries(previous).forEach(([name,value]) => {
        if (value === null) f.removeAttribute(name);
        else f.setAttribute(name,value);
      });
    });
    savedA11y.clear();
    note.hidden = true;
    message.textContent = '';
    root.removeAttribute('data-bw-invalid-date');
  }
  let pending;
  function report(f) {
    if (!note.hidden && pending === f) return;
    reset();
    pending = f;
    savedA11y.set(f,{'aria-invalid':f.getAttribute('aria-invalid'),'aria-describedby':f.getAttribute('aria-describedby')});
    f.setAttribute('aria-invalid','true');
    f.setAttribute('aria-describedby',((f.getAttribute('aria-describedby') || '') + ' ' + message.id).trim());
    root.setAttribute('data-bw-invalid-date','');
    note.hidden = false;
    message.textContent = explain(f);
    const v = last(f);
    restore.hidden = !v;
    restore.textContent = v ? 'Use ' + (f.type==='time' ? v : showDate(v)) : '';
  }
  function validate(event) {
    if (!fields.includes(event.target)) return;
    const field = fields.find(invalid);
    if (field) {
      // The named widget would otherwise render today, clamp to a boundary,
      // or keep its previous calculation under a now-empty field.
      event.stopPropagation();
      report(field);
      return;
    }
    if (!note.hidden) reset();
    save(event.target);
  }

  // Some widgets fill their default only after the data request resolves.
  // A native date picker can change its value without sending focusin first.
  fields.forEach(save);
  if (prior.size !== fields.length) {
    const initial = new MutationObserver(() => {
      fields.forEach(save);
      if (prior.size === fields.length) initial.disconnect();
    });
    initial.observe(document.body, {subtree:true, childList:true, attributes:true, attributeFilter:['inert']});
    window.addEventListener('load', () => fields.forEach(save), { once:true });
  }
  document.addEventListener('pointerdown', e => save(e.target),true);
  document.addEventListener('focusin', e => save(e.target),true);
  document.addEventListener('beforeinput', e => save(e.target),true);
  document.addEventListener('input',validate,true);
  document.addEventListener('change',validate,true);
  if (dateSubmit) document.addEventListener('click', event => {
    if (!event.target.closest(dateSubmit)) return;
    const f = fields.find(invalid);
    if (!f) return;
    event.preventDefault();
    event.stopPropagation();
    report(f);
    f.focus();
  },true);
  document.addEventListener('click', () => {
    // Calendar shortcuts set the field themselves and repaint synchronously.
    if (!note.hidden && !fields.some(invalid)) reset();
    fields.forEach(save);
  });
  restore.addEventListener('click', () => {
    const f = pending;
    const value = f && last(f);
    if (!value) return;
    f.value = value;
    f.dispatchEvent(new Event('input',{bubbles:true}));
    f.dispatchEvent(new Event('change',{bubbles:true}));
    f.focus();
  });
})();
