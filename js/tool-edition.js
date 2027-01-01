// An edition stays useful for routes, but its hours must not look current.
// Each cutoff is the first local midnight after the last date in the tool.
(() => {
  const note = document.querySelector('aside[data-bw-archive-from]');
  if (!note) return;
  const cutoff = Date.parse(note.dataset.bwArchiveFrom);
  const check = () => { note.hidden = Number.isFinite(cutoff) && Date.now() < cutoff; };
  check();
  window.addEventListener('pageshow', check);
  document.addEventListener('visibilitychange', check);
})();
