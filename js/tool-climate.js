/* The comparison tool, monthly card and calendar use the same measured series.
   The daylight figures are illustrative mid-month values, not the live date. */
(() => {
  const tips = [
    'For a winter walk around Museum Island, I plan an indoor stop before the afternoon light fades.',
    'For a February walk, I keep a warm layer on even when the sun comes out.',
    'March mornings can still be cold. Bring a jacket you can open up as the afternoon warms.',
    'I take a light rain jacket for a spring walk through the Tiergarten.',
    'In May, I like the long evenings for a walk along the Spree after dinner.',
    'June has long evenings. For a riverside walk, leave room for a sudden shower.',
    'For a long walk in July, I start early and leave the warmer part of the day for a break.',
    'August is a good month for a day at the lake. Take a layer for the journey back.',
    'September is a good walking month. Pack a light layer for the evenings.',
    'For an October walk, I head to the Tiergarten for the changing leaves.',
    'November afternoons get dark early. I put outdoor stops first and save the museum for later.',
    'For a December walk between Christmas markets, I pack gloves and warm, waterproof shoes.'
  ];
  const url = new URL('../month-comparison/months.json', document.currentScript.src);
  function normalize(payload) {
    const {meta, months} = payload;
    if (!Array.isArray(months) || months.length !== 12 || !meta?.weatherPeriod) throw Error('Missing climate series');
    const data = Object.create(null);
    for (const m of months) {
      if (!/^[A-Za-z]+$/.test(m.name) || !Number.isInteger(m.month) || m.month < 1 || m.month > 12 ||
          ![m.avgHighC,m.avgLowC,m.rainMm,m.rainDays,m.sunHours,m.daylightMin].every(Number.isFinite) ||
          m.avgHighC < m.avgLowC || !m.daylightLabel || !m.sunrise || !m.sunset) {
        throw Error('Incomplete monthly values');
      }
      data[m.name.toLowerCase()] = {
        index:m.month, month:m.name, blurb:tips[m.month-1], tempHighC:m.avgHighC, tempLowC:m.avgLowC,
        tempHighF:Math.round(m.avgHighC * 9 / 5 + 32), tempLowF:Math.round(m.avgLowC * 9 / 5 + 32),
        rainyDays:m.rainDays, rainMm:m.rainMm, sunshineHours:m.sunHours,
        sunrise:m.sunrise, sunset:m.sunset, daylight:m.daylightLabel, minutes:m.daylightMin
      };
    }
    if (Object.keys(data).length !== 12) throw Error('Duplicate month');
    const example = /\b20\d{2}\b/.exec(meta.daylightMethod || '');
    return {data, source:'DWD, Berlin-Tempelhof, '+meta.weatherPeriod+'. A rainy day has at least 1 mm of rain.',
      lightNote:'Sunrise, sunset and daylight are for the 15th of the month'+(example ? ' in '+example[0] : '')+' in central Berlin.'};
  }
  window.BWBerlinClimate = async function load() {
    const r = await fetch(url, {cache:'no-cache'});
    if (!r.ok) throw Error('Monthly weather is unavailable');
    return normalize(await r.json());
  };
})();
