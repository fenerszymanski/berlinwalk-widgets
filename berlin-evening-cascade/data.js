/* Verified opening hours, checked 22 August 2026 (Europe/Berlin).
 * Sources are recorded in the run's research/sources.md.
 * days: 0 = Sunday ... 6 = Saturday. Times are minutes after midnight.
 */
window.BW_EVENING_DATA = {
  checkedOn: '22 August 2026',
  venues: [
    { id:'reichstag', name:'Reichstag dome', area:'Regierungsviertel', ticket:'Free, booked slot required', lastAdmissionOffset:135,
      hours:{0:[480,1440],1:[480,1440],2:[480,1440],3:[480,1440],4:[480,1440],5:[480,1440],6:[480,1440]},
      special:function(key,md){
        if (md==='12-24') return null;
        if (md==='12-31') return [480,960];
        if ((key>='2027-03-29' && key<='2027-04-02') || (key>='2027-04-19' && key<='2027-04-23') || (key>='2027-07-19' && key<='2027-07-23') || (key>='2027-08-16' && key<='2027-11-19')) return null;
      },
      note:'Normally open until midnight, but only with a confirmed slot. Last entry is at 21:45, or 14:30 on 31 December. Same-day slots go at the Bundestag service point on Platz der Republik.' },
    { id:'tvturm', name:'TV Tower deck', area:'Alexanderplatz', ticket:'From €20',
      hours:{0:[600,1380],1:[600,1380],2:[600,1380],3:[600,1380],4:[600,1380],5:[600,1380],6:[600,1380]},
      special:function(key,md){ if (md==='12-24') return [600,960]; if (md==='12-31') return [600,1320]; },
      note:'The highest thing still open. Book a time slot; the walk-up queue is the slow way in.' },
    { id:'ddr', name:'DDR Museum', area:'Karl-Liebknecht-Straße 1',ticket:'13.90 euro',
      hours:{0:[540,1260],1:[540,1260],2:[540,1260],3:[540,1260],4:[540,1260],5:[540,1260],6:[540,1260]},
      special:function(key,md){ if (md==='12-24' || md==='12-31') return [540,960]; },
      note:'Open daily until 21:00, except on 24 and 31 December, when it closes at 16:00. It is directly across the water from the Dom. The only real indoor museum option late in a central evening.' },
    { id:'topo', name:'Topography of Terror', area:'Niederkirchnerstraße', ticket:'Free',
      hours:{0:[600,1200],1:[600,1200],2:[600,1200],3:[600,1200],4:[600,1200],5:[600,1200],6:[600,1200]},
      special:function(key,md){ if (md==='12-24' || md==='12-31' || md==='01-01') return null; },
      note:'Free. Normally open until 20:00. The trench exhibition stays open until 20:00. Other outdoor areas close at dusk or 20:00, whichever comes first.' },
    { id:'fotografie', name:'Museum für Fotografie', area:'Jebensstraße, by Zoo', ticket:'Museum ticket',
      hours:{0:[660,1140],1:null,2:[660,1140],3:[660,1140],4:[660,1200],5:[660,1140],6:[660,1140]},
      note:'The quiet one. Open to 19:00 most days and 20:00 on Thursday, two minutes from Zoologischer Garten.' },
    { id:'neuenat', name:'Neue Nationalgalerie', area:'Kulturforum', ticket:'Museum ticket',
      hours:{0:[600,1080],1:null,2:[600,1080],3:[600,1080],4:[600,1200],5:[600,1080],6:[600,1080]},
      note:'Thursday is the late night: 20:00 instead of 18:00.' },
    { id:'hbf', name:'Hamburger Bahnhof', area:'Invalidenstraße', ticket:'Museum ticket',
      hours:{0:[600,1080],1:null,2:[600,1080],3:[600,1080],4:[600,1080],5:[600,1080],6:[600,1080]},
      lastAdmissionOffset:30,
      note:'It normally closes at 18:00, including on Thursdays. Last entry is at 17:30.' },
    { id:'ang', name:'Alte Nationalgalerie', area:'Museum Island', ticket:'Museum ticket',
      hours:{0:[570,1140],1:null,2:[570,1140],3:[570,1140],4:[570,1140],5:[570,1140],6:[570,1140]},
      note:'Open to 19:00 only while the Cassirer exhibition runs, and that ends on 27 September 2026. After that it goes back to 18:00 like its neighbours.',
      until:'2026-09-27', afterHours:{0:[600,1080],1:null,2:[600,1080],3:[600,1080],4:[600,1080],5:[600,1080],6:[600,1080]} },
    { id:'dom', name:'Berliner Dom', area:'Lustgarten', ticket:'€15',
      hours:{0:[720,1080],1:[540,1080],2:[540,1080],3:[540,1080],4:[540,1080],5:[540,1080],6:[540,1080]},
      lastAdmissionOffset:60,
      special:function(key){
        if (key==='2026-12-24') return null;
        if (key==='2026-12-25') return [720,1080];
        if (key==='2026-12-26') return [720,900];
        if (key==='2026-12-31') return [540,1020];
      },
      note:'Sightseeing normally ends at 18:00. Last entry is one hour before closing, usually at 17:00.' },
    { id:'humboldt', name:'Humboldt Forum', area:'Schlossplatz', ticket:'Mixed, much of it free',
      hours:{0:[630,1110],1:[630,1110],2:null,3:[630,1110],4:[630,1110],5:[630,1110],6:[630,1110]},
      special:function(key){
        if (key==='2026-12-24') return null;
        if (key==='2026-12-31') return [630,960];
        if (key==='2027-01-01') return [720,1110];
      },
      note:'Closed all day Tuesday, and 18:30 is normally the latest of the big Museum Island neighbours. It closes at 16:00 on 31 December 2026.' },
    { id:'neues', name:'Neues Museum', area:'Museum Island', ticket:'Museum ticket',
      hours:{0:[600,1080],1:null,2:[600,1080],3:[600,1080],4:[600,1080],5:[600,1080],6:[600,1080]},
      note:'Nefertiti normally goes behind a locked door at 18:00, and already at 16:00 on 31 December 2026.' },
    { id:'panorama', name:'Pergamon Panorama', area:'Am Kupfergraben', ticket:'Museum ticket',
      hours:{0:[600,1080],1:null,2:[600,1080],3:[600,1080],4:[600,1080],5:[600,1080],6:[600,1080]},
      note:'The Pergamonmuseum partly reopens on 4 June 2027. The separate Panorama rotunda normally closes at 18:00.' },
    { id:'jsg', name:'James-Simon-Galerie', area:'Museum Island', ticket:'Entrance building',
      hours:{0:[600,1080],1:null,2:[600,1080],3:[600,1080],4:[600,1080],5:[600,1080],6:[600,1080]},
      note:'The ticket hall for the island. Once it closes, so does your last chance to buy a same-day museum ticket here.' },
    { id:'stelen', name:'Holocaust Memorial info centre', area:'Cora-Berliner-Straße', ticket:'Free',
      hours:{0:[600,1080],1:null,2:[600,1080],3:[600,1080],4:[600,1080],5:[600,1080],6:[600,1080]},
      lastAdmissionOffset:45,
      special:function(key,md){
        if (md>='12-24' && md<='12-26') return null;
        if (md==='12-31') return [600,960];
        if (md==='01-01') return [720,1080];
        if (['2026-12-28','2027-03-08','2027-03-29','2027-05-17'].indexOf(key)!==-1) return [600,1080];
        if (key>='2027-11-15' && key<='2027-11-22') return null;
      },
      note:'The underground information centre normally closes at 18:00 and at 16:00 on 31 December. Last entry is 45 minutes before closing. The field of stelae above it has no gate and no closing time.' },
    { id:'altes', name:'Altes Museum', area:'Lustgarten', ticket:'Museum ticket',
      hours:{0:[600,1080],1:null,2:[600,1020],3:[600,1020],4:[600,1020],5:[600,1020],6:[600,1080]},
      note:'One of two on the island that shuts at 17:00 from Tuesday to Friday. This catches people out more than any other closing time in Berlin.' },
    { id:'bode', name:'Bode-Museum', area:'Monbijoubrücke', ticket:'Museum ticket',
      hours:{0:[600,1080],1:null,2:[600,1020],3:[600,1020],4:[600,1020],5:[600,1020],6:[600,1080]},
      note:'Also 17:00 on weekdays. The building looks best from outside after dark anyway, from the Monbijou side.' }
  ],
  alwaysOpen: [
    { name:'Field of stelae', where:'Cora-Berliner-Straße, behind the Brandenburg Gate', line:'No gate, no ticket, no closing time. The corridors are quieter and darker after the coach groups leave.' },
    { name:'Brandenburg Gate', where:'Pariser Platz', line:'Floodlit from about dusk. Stand on the Unter den Linden side and the columns catch the light properly.' },
    { name:'Lustgarten and the Dom facade', where:'Museum Island', line:'The cathedral is lit from the ground. You cannot go in after closing, but the square in front of it is where the building actually looks best.' },
    { name:'Friedrichsbrücke', where:'Between the Bode and the Dom', line:'Short bridge, long view. Dom on one side, Bode reflected in the Spree on the other.' },
    { name:'Gendarmenmarkt', where:'Mitte, six minutes from Französische Straße', line:'Two matching domes and a concert hall, lit and almost empty at 22:00.' },
    { name:'Oberbaumbrücke', where:'Warschauer Straße to Schlesisches Tor', line:'Brick towers, U1 trains crossing overhead, the East Side Gallery a few minutes north.' }
  ]
};
