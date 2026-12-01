/* Mauerpark Ground Layers: the five eras. Positions are in the local metres of geo.js. Checked 1 December 2026. */
window.MPG_ERAS = [
  {
    tab: 'Before 1961', short: 'Drill ground and rail yard', years: 'From the 1820s to 1961',
    title: 'A drill ground in the east, a freight yard in the west',
    text: 'From the 1820s the Prussian army drilled soldiers on the open ground east of today\'s park, the parade ground named after a lone poplar. In the 1870s the railway built a freight yard on the flat land to the west, with tracks running north to Gleimstraße. Schwedter Straße and Bernauer Straße already marked the line between Prenzlauer Berg and Wedding.',
    layers: ['yard', 'stadium'],
    legend: [['#8a5a1c', 'Former freight-yard tracks (mapped traces)'], ['#5c3d12', 'Railway still in use'], ['rgba(120,144,156,.6)', 'Jahn-Sportpark grounds']],
    look: [
      { at: [-185, -445], name: 'Gleimtunnel.', note: 'The row of bridges from 1904 that carried the tracks over Gleimstraße. Gleimstraße still runs through it at the north end of the park.', label: 'Gleimtunnel' },
      { at: [-200, -120], name: 'The flat west side.', note: 'This was freight-yard ground. It is why the western half of the park is so level.', label: 'Freight yard' },
      { at: [230, -110], name: 'The old drill ground.', note: 'The army ground of the 1820s. From 1951 the stadium of the Jahn-Sportpark stood here.', label: 'Drill ground', anchor: 'end', lx: -24 }
    ],
    move: 'Stand on the flat lawn west of the wall and look east up the slope: the level ground was the railway\'s, the rise was the army\'s.'
  },
  {
    tab: '1961 to 1989', short: 'Border strip', years: '13 August 1961 to 1989',
    title: 'The border runs up the slope',
    text: 'On 13 August 1961 the freight yard, which lay on the West Berlin side, was cut off from Schwedter Straße. The border strip ran up the slope in front of the stadium. In the 1970s a concrete inner wall went up on the East side, and in July 1988 a land swap moved about a kilometre of border roughly 50 metres west.',
    layers: ['wall', 'hinterland'],
    legend: [['#b71c1c', 'Mapped course of the border wall'], ['#4a148c', 'Inner wall still standing (about 300 m)']],
    look: [
      { at: [72, -40], name: 'The inner wall on the slope.', note: 'About 300 metres survive, listed since 2001. Today it is the painted wall at the top of the lawn.', label: 'Inner wall' },
      { at: [71, 191], name: 'Archaeological window.', note: 'A vehicle barrier and the entrance of an escape tunnel, found in 2018 at the Bernauer Straße entrance.', label: 'Barrier and tunnel' },
      { at: [60, 325], name: 'Betrayed escape tunnel.', note: 'A plaque marks an escape tunnel of 1963 that was betrayed before anyone got through.', label: 'Tunnel plaque' }
    ],
    move: 'Walk along the foot of the painted wall and look back west: you are standing on the East side of a border that ran right through this lawn.'
  },
  {
    tab: '1994', short: 'Park on the strip', years: 'From 1994',
    title: 'A park on the old strip',
    text: 'After 1990 the border installations came down. Gustav Lange designed a park on the cleared strip, the Allianz Umweltstiftung paid for much of it, and the first part opened in 1994. The inner wall stayed. The flea market started in 2004 and the karaoke in the stone amphitheatre in 2009.',
    layers: ['park1994'],
    legend: [['rgba(124,179,66,.8)', 'Roughly the 1994 park on the former strip'], ['#4a148c', 'Inner wall kept in the park']],
    look: [
      { at: [-183, 315], name: 'Memorial stone of 1990.', note: 'A granite stone for the victims of the Wall at the south edge by Bernauer Straße.', label: 'Memorial stone' },
      { at: [28, -45], name: 'Amphitheatre.', note: 'The stone seats where Bearpit Karaoke started in 2009.', label: 'Amphitheatre', anchor: 'end', lx: -24 },
      { at: [100, -255], name: 'Max-Schmeling-Halle.', note: 'The arena beside the park, opened in 1996.', label: 'Arena' }
    ],
    move: 'Climb to the top of the slope by the wall: from there you see the whole width of the old strip in one look.'
  },
  {
    tab: '2020', short: 'Park doubles', years: 'From 26 June 2020',
    title: 'The freight yard becomes park too',
    text: 'On 26 June 2020 the extension opened on the old freight-yard land to the west, finishing Lange\'s plan and roughly doubling the park to about 15 hectares. It joined Prenzlauer Berg to the Brunnenviertel in Wedding. In November 2020 the archaeological window opened at the Bernauer Straße entrance.',
    layers: ['extension'],
    legend: [['rgba(255,230,0,.8)', 'Roughly the 2020 extension on the old freight yard'], ['rgba(124,179,66,.8)', 'The earlier park']],
    look: [
      { at: [-190, -130], name: 'The new western lawns.', note: 'Former freight-yard land, open since June 2020.', label: '2020 lawns' },
      { at: [71, 191], name: 'Archaeological window.', note: 'Open round the clock and free since November 2020.', label: 'Window', anchor: 'end', lx: -24 },
      { at: [-210, -350], name: 'The Mauergarten.', note: 'A community garden at the north-west end of the park.', label: 'Mauergarten' }
    ],
    move: 'Cross the park from east to west and notice when the ground goes flat: that is where the strip ends and the freight yard begins.'
  },
  {
    tab: 'Sunday', short: 'A December Sunday', years: 'Today, checked 1 December 2026',
    title: 'What you find on a Sunday now',
    text: 'The flea market runs on Sundays, usually 10:00 to 18:00, with fewer traders in the cold. The karaoke is a summer thing, so do not expect it in December. Next door, the Jahn-Sportpark stadium is being demolished for a new one, so expect fences on the east side.',
    layers: ['sunday', 'stadium'],
    legend: [['#FFE600', 'Flea market and amphitheatre'], ['#4a148c', 'The painted inner wall'], ['rgba(120,144,156,.6)', 'Stadium building site']],
    look: [
      { at: [-45, 127], name: 'Flea market.', note: 'Sundays, entrance from Bernauer Straße. Check the operator before you go in winter.', label: 'Flea market', anchor: 'end', lx: -24 },
      { at: [75, -10], name: 'Painted wall.', note: 'The 1970s inner wall, painted over and over again.', label: 'Wall' },
      { at: [27, -45], name: 'Amphitheatre.', note: 'Quiet in winter. The karaoke runs roughly May to October.', label: 'Amphitheatre', anchor: 'end', lx: -24 },
      { at: [270, -330], name: 'Jahn-Sportpark.', note: 'Demolition was due to finish in 2026 with the new stadium starting alongside. Check the fences on site.', label: 'Stadium site', anchor: 'end', lx: -24 },
      { at: [-122, 311], name: 'Tram stop Wolliner Straße.', note: 'M10 and 12, about 100 metres from the market.', label: 'Tram', anchor: 'end', lx: -24 }
    ],
    move: 'Come before noon, do the market first, then walk up to the wall and stand on the old strip while the light lasts.'
  }
];
