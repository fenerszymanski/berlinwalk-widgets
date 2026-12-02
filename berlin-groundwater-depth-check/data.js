/* Berlin Groundwater Depth Check data.
   Depths: Berlin Umweltatlas "Flurabstand des Grundwassers 2020" (map class at 2 to 4 named spots per area,
   read from the official WMS layer c_flurabstand2020 on 2 December 2026, low groundwater, Datenlizenz Deutschland Zero 2.0).
   Dig depths are typical, simplified values. */
window.GW_DATA = {
  areas: [
    { id: 'mitte', label: 'Mitte', min: 2.5, max: 7, ground: 'Glacial valley sand, the Urstromtal', move: 'In Mitte almost any dig deeper than a cellar meets the water. If the pipes go up on your corner, look for the treatment container: that is where the iron settles out before the water leaves.' },
    { id: 'kreuzberg', label: 'Kreuzberg', min: 3, max: 4, ground: 'Valley sand around Kottbusser Tor and Moritzplatz', move: 'Flat Kreuzberg is the classic pink-pipe ground. The hill at Viktoriapark is not: there the water sits 20 metres down.' },
    { id: 'moabit', label: 'Moabit', min: 2, max: 7, ground: 'Valley sand between the Spree and the canals', move: 'Moabit sits between rivers and canals, so a pipe here often has a short way to a waterway. Follow it and see where it ends.' },
    { id: 'friedrichshain', label: 'Friedrichshain', min: 1.5, max: 4, ground: 'Valley sand towards the Spree', move: 'Near Ostbahnhof the water can sit under 2 metres. Up at Frankfurter Tor you are on the plateau edge and it drops far deeper.' },
    { id: 'spandau', label: 'Spandau', min: 3, max: 7, ground: 'Valley sand at the Havel', move: 'In the old town by the Havel a two-level dig meets water. Spandau waterworks also pump nearby, which pulls some levels down.' },
    { id: 'neukoelln', label: 'North Neukölln', min: 3, max: 7, ground: 'Valley edge around Rathaus Neukölln and Sonnenallee', move: 'North Neukölln is wet ground, south Neukölln around Britz is not: there the water sits 10 to 15 metres down.' },
    { id: 'prenzlauer', label: 'Prenzlauer Berg', min: 15, max: 30, ground: 'Barnim plateau, clay-rich till', move: 'On the plateau a normal basement stays dry. If you see pipes here, they are usually short ones for water that collects on clay, not a full groundwater lowering.' },
    { id: 'tempelhof', label: 'Tempelhof', min: 15, max: 20, ground: 'Teltow plateau, clay-rich till', move: 'Around Platz der Luftbrücke the water sits 15 to 20 metres down, so pink pipes are rare. Schöneberg at the Rathaus is already shallower.' },
    { id: 'zehlendorf', label: 'Zehlendorf', min: 10, max: 20, ground: 'Teltow plateau near the Grunewald', move: 'In Zehlendorf a house with one cellar almost never pumps. The lakes are the exception: right by the shore the water comes up close.' }
  ],
  digs: [
    { id: 'trench', label: 'Trench', short: 'Trench', depth: 2, note: 'A trench for pipes or cables, about 2 m, open for days or weeks' },
    { id: 'one', label: 'One basement', short: 'One level', depth: 4, note: 'One underground level, a pit of about 4 m' },
    { id: 'two', label: 'Two basements', short: 'Two levels', depth: 8, note: 'Two underground levels, about 8 m' },
    { id: 'deep', label: 'Deep box', short: 'Deep box', depth: 17, note: 'A station box or deep garage, about 17 m' }
  ],
  verdicts: {
    no: { meter: 'Stays dry', title: 'No pumping needed here', text: 'In {area} the water usually sits {min} to {max} m below the street, so a dig of {depth} m stays above it. No groundwater lowering, no pink pipes from this site.' },
    maybe: { meter: 'Borderline', title: 'It depends on the year and the spot', text: 'In {area} the water usually sits {min} to {max} m down, and this dig reaches {depth} m. The map shows low water, so in a wet year or on a lower corner the pit meets it, and the site pumps.' },
    yes: { meter: 'Pumps, pipes likely', title: 'This dig goes into the water', text: 'In {area} the water usually sits {min} to {max} m down and this dig reaches {depth} m. Wells around the pit pull the water down, and the pumped water leaves through pipes over the street to a sewer or a river.' },
    trough: { meter: 'Sealed box, little pumping', title: 'Too deep to pump the whole street dry', text: 'In {area} the water sits {min} to {max} m down and this dig reaches {depth} m. In the inner city a dig with more than one underground level is normally built as a watertight box. The site only pumps the water left inside it, so the pipes can stay short.' }
  },
  moves: {
    no: 'If you still see coloured pipes on a plateau street, read where they start: a short line from a single shaft is a small, temporary take, not a big lowering.'
  },
  foot: 'Depths: Berlin Umweltatlas, depth to groundwater 2020, map class at named spots for low groundwater. Your street can differ. Dig depths are typical, simplified values. Checked on 2 December 2026.'
};
