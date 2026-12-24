/* Berlin Matchday Board — verified home-fixture data for the 2026/27 season.
   Sources (accessed 21 July 2026):
   - DFL official Bundesliga 2026/27 fixture list (PDF, published 2 July 2026)
   - DFL official 2. Bundesliga 2026/27 fixture list (PDF, published 2 July 2026)
   - DFL 2. Bundesliga matchdays 1-2 exact kickoff times (PDF, July 2026)
   - 1. FC Union Berlin official announcement of exact kickoff times, matchdays 1-4 (15 July 2026)
   - 1. FC Union Berlin official women's fixture announcement (16 July 2026)

   `window` = the weekend the DFL has fixed. `time` is filled in only where an
   exact kickoff has been officially confirmed. Everything else stays open on
   purpose: the leagues fix exact times a few weeks ahead, and inventing them
   would be worse than leaving them blank. */

window.BW_MATCHDAY = {
  updated: '2026-12-24',
  grounds: {
    foersterei: {
      name: 'Stadion An der Alten Försterei',
      area: 'Köpenick',
      capacity: 22012,
      standing: 18395,
      seated: 3617,
      address: 'An der Wuhlheide 263, 12555 Berlin',
      route: 'S3 from Alexanderplatz towards Erkner to S Köpenick, then about a 15 minute walk',
      doorToGate: 40,
      gatesOpen: 120,
    },
    olympia: {
      name: 'Olympiastadion',
      area: 'Westend',
      capacity: 74475,
      standing: null,
      seated: null,
      address: 'Olympischer Platz 3, 14053 Berlin',
      route: 'U2 from Alexanderplatz towards Ruhleben to Olympia-Stadion, then about a 5 minute walk',
      doorToGate: 40,
      gatesOpen: 90,
    },
  },
  teams: {
    union: {
      label: 'Union Berlin',
      league: 'Bundesliga',
      ground: 'foersterei',
      tone: 'union',
      access: 'hard',
      accessLine: 'Union holds a ticket draw for members. Do not count on a public sale.',
      priceFrom: 'from about 15 EUR standing',
      buyAt: 'union-zeughaus.de',
      warning: 'Tickets are personalised. Check Union’s rules before you transfer a ticket. Tickets from unauthorised resale sites are not valid.',
    },
    hertha: {
      label: 'Hertha BSC',
      league: '2. Bundesliga',
      ground: 'olympia',
      tone: 'hertha',
      access: 'easy',
      accessLine: 'Member presale first, then a normal general sale. For most fixtures you can still buy in the days before.',
      priceFrom: '30 to 75 EUR for the Heidenheim home opener; later fixtures vary',
      buyAt: 'herthabsc.com',
      warning: 'Official resale runs only through the club’s Clubsale platform.',
    },
    frauen: {
      label: 'Union Berlin Frauen',
      league: 'Frauen-Bundesliga',
      ground: 'foersterei',
      tone: 'frauen',
      access: 'easy',
      accessLine: 'Top-flight football at the same Köpenick ground, and nothing like the same scramble for a ticket.',
      priceFrom: '',
      buyAt: 'union-zeughaus.de',
      warning: '',
    },
  },
  fixtures: [
    // --- Union Berlin, Bundesliga home matches ---
    { team: 'union', md: 1, from: '2026-08-29', to: '2026-08-29', time: '15:30', day: 'Sat', opp: 'Eintracht Frankfurt' },
    { team: 'union', md: 3, from: '2026-09-11', to: '2026-09-11', time: '20:30', day: 'Fri', opp: 'FC Schalke 04' },
    { team: 'union', md: 5, from: '2026-10-10', to: '2026-10-10', time: '15:30', day: 'Sat', opp: 'SV Elversberg' },
    { team: 'union', md: 6, from: '2026-10-17', to: '2026-10-17', time: '15:30', day: 'Sat', opp: 'Borussia Dortmund' },
    { team: 'union', md: 8, from: '2026-11-01', to: '2026-11-01', time: '15:30', day: 'Sun', opp: '1. FC Köln' },
    { team: 'union', md: 10, from: '2026-11-21', to: '2026-11-21', time: '15:30', day: 'Sat', opp: 'RB Leipzig' },
    { team: 'union', md: 12, from: '2026-12-05', to: '2026-12-05', time: '15:30', day: 'Sat', opp: 'Hamburger SV' },
    { team: 'union', md: 14, from: '2026-12-20', to: '2026-12-20', time: '17:30', day: 'Sun', opp: 'TSG Hoffenheim' },
    { team: 'union', md: 16, from: '2027-01-13', to: '2027-01-13', time: '20:30', day: 'Wed', opp: 'SC Paderborn 07' },
    { team: 'union', md: 19, from: '2027-01-31', to: '2027-01-31', time: '15:30', day: 'Sun', opp: 'Bayer 04 Leverkusen' },
    { team: 'union', md: 21, from: '2027-02-13', to: '2027-02-13', time: '15:30', day: 'Sat', opp: 'FC Bayern München' },
    { team: 'union', md: 24, from: '2027-03-02', to: '2027-03-04', opp: 'FC Augsburg' },
    { team: 'union', md: 26, from: '2027-03-12', to: '2027-03-14', opp: 'Sport-Club Freiburg' },
    { team: 'union', md: 28, from: '2027-04-02', to: '2027-04-04', opp: '1. FSV Mainz 05' },
    { team: 'union', md: 30, from: '2027-04-16', to: '2027-04-18', opp: 'VfB Stuttgart' },
    { team: 'union', md: 32, from: '2027-05-07', to: '2027-05-09', opp: 'SV Werder Bremen' },
    { team: 'union', md: 34, from: '2027-05-22', to: '2027-05-22', time: '15:30', day: 'Sat', opp: 'Borussia Mönchengladbach', last: true },

    // --- Hertha BSC, 2. Bundesliga home matches ---
    { team: 'hertha', md: 2, from: '2026-08-15', to: '2026-08-15', time: '13:00', day: 'Sat', opp: '1. FC Heidenheim 1846' },
    { team: 'hertha', md: 4, from: '2026-09-06', to: '2026-09-06', time: '13:30', day: 'Sun', opp: '1. FC Magdeburg' },
    { team: 'hertha', md: 7, from: '2026-10-11', to: '2026-10-11', time: '13:30', day: 'Sun', opp: 'SpVgg Greuther Fürth' },
    { team: 'hertha', md: 9, from: '2026-10-24', to: '2026-10-24', time: '13:00', day: 'Sat', opp: 'DSC Arminia Bielefeld' },
    { team: 'hertha', md: 11, from: '2026-11-07', to: '2026-11-07', time: '20:30', day: 'Sat', opp: 'VfL Wolfsburg' },
    { team: 'hertha', md: 13, from: '2026-11-28', to: '2026-11-28', time: '13:00', day: 'Sat', opp: 'Karlsruher SC' },
    { team: 'hertha', md: 15, from: '2026-12-12', to: '2026-12-12', time: '13:00', day: 'Sat', opp: 'SV Darmstadt 98' },
    { team: 'hertha', md: 17, from: '2027-01-16', to: '2027-01-16', time: '20:30', day: 'Sat', opp: '1. FC Nürnberg' },
    { team: 'hertha', md: 18, from: '2027-01-23', to: '2027-01-23', time: '13:00', day: 'Sat', opp: 'VfL Bochum 1848' },
    { team: 'hertha', md: 20, from: '2027-02-06', to: '2027-02-06', time: '13:00', day: 'Sat', opp: 'Eintracht Braunschweig' },
    { team: 'hertha', md: 22, from: '2027-02-19', to: '2027-02-19', time: '18:30', day: 'Fri', opp: 'VfL Osnabrück' },
    { team: 'hertha', md: 23, from: '2027-02-26', to: '2027-02-28', opp: 'SG Dynamo Dresden' },
    { team: 'hertha', md: 25, from: '2027-03-05', to: '2027-03-07', opp: 'Holstein Kiel' },
    { team: 'hertha', md: 27, from: '2027-03-19', to: '2027-03-21', opp: '1. FC Kaiserslautern' },
    { team: 'hertha', md: 29, from: '2027-04-09', to: '2027-04-11', opp: 'FC Energie Cottbus' },
    { team: 'hertha', md: 31, from: '2027-04-23', to: '2027-04-25', opp: 'Hannover 96' },
    { team: 'hertha', md: 33, from: '2027-05-14', to: '2027-05-16', opp: 'FC St. Pauli' },

    // --- Union Berlin Frauen, Frauen-Bundesliga home matches ---
    { team: 'frauen', md: 1, from: '2026-08-21', to: '2026-08-21', time: '18:20', day: 'Fri', opp: 'FC Bayern München', note: "Berlin's first top-flight league match of the season." },
    { team: 'frauen', md: 3, from: '2026-09-07', to: '2026-09-07', time: '18:00', day: 'Mon', opp: 'Eintracht Frankfurt' },
    { team: 'frauen', md: 5, from: '2026-09-20', to: '2026-09-20', time: '16:00', day: 'Sun', opp: 'RB Leipzig' },
    { team: 'frauen', md: 7, from: '2026-10-18', to: '2026-10-18', time: '14:00', day: 'Sun', opp: '1. FC Nürnberg' },
    { team: 'frauen', md: 9, from: '2026-11-08', to: '2026-11-08', time: '14:00', day: 'Sun', opp: 'TSG 1899 Hoffenheim' },
    { team: 'frauen', md: 11, from: '2026-11-20', to: '2026-11-20', time: '18:30', day: 'Fri', opp: 'Bayer 04 Leverkusen' },
    { team: 'frauen', md: 12, from: '2026-12-13', to: '2026-12-13', time: '14:00', day: 'Sun', opp: '1. FSV Mainz 05' },
    { team: 'frauen', md: 15, from: '2027-01-24', to: '2027-01-24', time: '14:00', day: 'Sun', opp: 'SC Freiburg' },
    { team: 'frauen', md: 17, from: '2027-02-06', to: '2027-02-06', time: '12:00', day: 'Sat', opp: '1. FC Köln' },
    { team: 'frauen', md: 19, from: '2027-02-21', to: '2027-02-21', time: '14:00', day: 'Sun', opp: 'VfB Stuttgart' },
    { team: 'frauen', md: 21, from: '2027-03-19', to: '2027-03-22', opp: 'Hamburger SV' },
    { team: 'frauen', md: 23, from: '2027-04-09', to: '2027-04-12', opp: 'SV Werder Bremen' },
    { team: 'frauen', md: 26, from: '2027-05-23', to: '2027-05-23', day: 'Sun', opp: 'VfL Wolfsburg' },
  ],
  // Not a match, but the fullest the ground gets all year.
  singing: { date: '2026-12-23', title: 'Weihnachtssingen', ground: 'foersterei' },
};
