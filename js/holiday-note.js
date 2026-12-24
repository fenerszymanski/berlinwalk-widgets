/* holiday-note.js: a short line above tools that show normal weekday opening hours.
 * It appears only around Christmas, New Year and Berlin's public holidays (the day before and the day itself).
 * Load it only in tools that have no holiday rules of their own: <script src="../js/holiday-note.js"></script> */
(function () {
  try {
    if (document.getElementById('bw-holiday-note')) return;
    var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number);
    var y = p[0], md = p[1] * 100 + p[2], DAY = 864e5, today = Date.UTC(y, p[1] - 1, p[2]), what = '';
    if (md >= 1223 && md <= 1226) what = 'On 24, 25 and 26 December many places in Berlin are closed or keep special hours.';
    else if (md >= 1230 || md === 101) what = 'On 31 December and 1 January many places in Berlin are closed or keep special hours.';
    else {
      // Easter Sunday, Gregorian calendar
      var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25);
      var h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
      var easter = Date.UTC(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
      var list = [[Date.UTC(y, 2, 8), 'International Women’s Day'], [easter - 2 * DAY, 'Good Friday'], [easter + DAY, 'Easter Monday'], [Date.UTC(y, 4, 1), 'Labour Day'],
        [easter + 39 * DAY, 'Ascension Day'], [easter + 50 * DAY, 'Whit Monday'], [Date.UTC(y, 9, 3), 'German Unity Day']];
      for (var n = 0; n < list.length; n++) if (list[n][0] === today || list[n][0] === today + DAY) what = (list[n][0] === today ? 'Today is ' : 'Tomorrow is ') + list[n][1] + ', a public holiday in Berlin.';
    }
    if (!what) return;
    var note = document.createElement('p');
    note.id = 'bw-holiday-note';
    note.setAttribute('role', 'note');
    note.textContent = what + ' The hours in this tool are for normal weeks, so check the official page before you go.';
    note.style.cssText = 'box-sizing:border-box;width:auto;max-width:900px;margin:0 auto 12px;padding:10px 14px;background:#FFF6CC;border:1px solid #E3CF63;border-radius:10px;color:#1d231c;font:600 14px/1.45 Montserrat,system-ui,-apple-system,sans-serif;text-align:left;letter-spacing:0;text-transform:none';
    var host = document.body;
    if (/flex|grid/.test(getComputedStyle(host).display) && host.firstElementChild) host = host.firstElementChild;
    host.insertBefore(note, host.firstChild);
  } catch (err) { /* the tool works without the line */ }
})();
