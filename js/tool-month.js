/* Month picker for Berlin's monthly guides. Read article links first. A reader
   changing the month never changes the history of the embedding page. */
(() => {
  const keys = 'january february march april may june july august september october november december'.split(' ');
  const name = key => key[0].toUpperCase() + key.slice(1);
  function initialMonth() {
    const raw = (new URLSearchParams(location.search).get('month') || '').toLowerCase().trim();
    if (/^(0?[1-9]|1[012])$/.test(raw)) return keys[Number(raw)-1];
    const matched = keys.find(k => k === raw || k.slice(0,3) === raw);
    if (matched) return matched;
    return new Intl.DateTimeFormat('en-GB',{month:'long',timeZone:'Europe/Berlin'}).format(new Date()).toLowerCase();
  }
  window.BWToolMonth = function mount(root, render) {
    const label = root.getAttribute('data-month-label') || 'Choose a month';
    const picker = document.createElement('div');
    picker.className = 'bw-month-picker';
    const field = document.createElement('select');
    field.setAttribute('aria-label', label);
    for (const key of keys) field.add(new Option(name(key), key));
    field.value = initialMonth();
    const jump = step => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label',step > 0 ? 'Next month' : 'Previous month');
      button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="' +
        (step > 0 ? 'M7 4l6 6-6 6' : 'M13 4l-6 6 6 6') + '"/></svg>';
      button.addEventListener('click', () => {
        field.selectedIndex = (field.selectedIndex + step + keys.length) % keys.length;
        render(field.value);
      });
      return button;
    };
    field.addEventListener('change', () => render(field.value));
    picker.append(jump(-1), field, jump(1));
    root.replaceChildren(picker);
    render(field.value);
  };
})();
