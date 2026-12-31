// The Digital shop (26 Dec 2026, Yusuf: every category as a shop of its own; "Hepsini kur"). Lives on /category/digital-downloads.
// The idea: the whole shop is a phone. Sheets slide over each other, a sample plays in a player with its captions, the print files sit in a
// photo roll. Product names, links, prices and file pictures come from the catalogue; only the words around them and the route facts live here.
// The frame under the same address the first try used; a second try (startup-retry) asks for it anew, so a lost frame does not stay lost.
const again=new URL(import.meta.url).searchParams.get('startup-retry'),{shop,shopUrl,SITE}=await import('./shop-kit.js?v=home-20261227-v1'+(again?'&startup-retry='+again:''));

const DIR='shop-digital-20261226/',APP='https://app.berlinwalk.com/assets/audio-conversion-v2/';
const PLANNER_ID='gd-trip-planner',CLUB_ID='gd-club-night',BOOK_ID='gd-now-live',FREE_WALK='/tools/free-berlin-audio-tour',TOURS='/audio-tours';
const page_=(k,path)=>k.href(SITE+(k.de?'/de':'')+path);
const SETS=['dl-berlin-icons-set-of-3','dl-berlin-landmarks-set-of-5','dl-all-12-berlin-districts-set'],CALENDAR='dl-berlin-2027-printable-calendar';
const TRIO_PARTS=['au-wall','au-hidden','au-medieval'],WALK_ORDER=['au-wall','au-hidden','au-medieval','au-third-reich'];

// What each walk is, from its own product page and the player's chapter list (checked 31 Dec 2026). `peaks` is the real shape of the sample file.
const WALKS={
 'au-wall':{key:'wall',art:'art-wall.webp',line:'#d8442b',seconds:45,
  legs:[{from:'Nordbahnhof',to:'Mauerpark',stops:10}],
  en:{facts:'10 stops on Bernauer Straße, 2 km, 75 to 100 minutes on foot. The 12 chapters run for 28:25, or 31:38 with both bonus chapters.',sample:'The ghost station at Nordbahnhof'},
  de:{facts:'10 Stationen an der Bernauer Straße, 2 km, 75 bis 100 Minuten zu Fuß. Die 12 Kapitel dauern 28:25, mit beiden Bonuskapiteln 31:38.',sample:'Der Geisterbahnhof Nordbahnhof'},
  peaks:[23,5,32,16,18,27,11,14,22,14,32,19,18,21,16,19,16,4,23,23,18,14,14,21,21,19,19,16,21,15,23,19,14,4,29,18,13,19,20,18,18,24,19,21,9,4,4,4]},
 'au-hidden':{key:'hidden',art:'art-hidden.webp',line:'#137a52',seconds:41,
  legs:[{from:'Anhalter Bahnhof',to:'Potsdamer Platz',stops:4,en:'1.44 km, 50 to 65 minutes',de:'1,44 km, 50 bis 65 Minuten'},
   {from:'Friedrichstraße (Tränenpalast)',fromDe:'Friedrichstraße (Tränenpalast)',to:'Alexanderplatz',stops:6,en:'2.82 km, 80 to 100 minutes',de:'2,82 km, 80 bis 100 Minuten'}],
  en:{facts:'Two walks, 14 chapters, 40:03 of audio. The routes are separate, so you can walk them on different days.',sample:'Anhalter Bahnhof',card:'Walk 1 at Anhalter Bahnhof'},
  de:{facts:'Zwei Touren, 14 Kapitel, 40:03 Minuten Audio. Die Routen sind voneinander unabhängig. Du kannst sie an verschiedenen Tagen gehen.',sample:'Anhalter Bahnhof',card:'Tour 1 am Anhalter Bahnhof'},
  peaks:[29,18,10,22,20,8,24,12,19,32,21,18,21,16,4,30,22,16,12,7,24,16,18,4,26,18,12,9,17,16,25,23,21,15,17,23,15,7,32,16,26,10,23,24,15,19,12,7]},
 'au-medieval':{key:'medieval',art:'art-medieval.webp',line:'#a86a00',seconds:45,
  legs:[{from:'World Clock, Alexanderplatz',fromDe:'Weltzeituhr, Alexanderplatz',to:'Museum Island',toDe:'Museumsinsel',stops:15}],
  en:{facts:'15 places in the old town, from Alexanderplatz through the Nikolaiviertel to Museum Island. 17 chapters, 49 minutes of audio.',sample:'St Mary’s Church'},
  de:{facts:'15 Orte in der Altstadt, vom Alexanderplatz durch das Nikolaiviertel zur Museumsinsel. 17 Kapitel, 49 Minuten Audio.',sample:'Die Marienkirche'},
  peaks:[32,22,27,8,22,16,13,20,14,15,20,15,11,28,16,15,17,18,17,24,17,5,22,22,12,25,17,17,11,20,22,13,10,13,21,19,21,15,21,16,24,21,21,18,17,13,4,4]},
 'au-third-reich':{key:'third',art:'art-third.webp',line:'#4b5468',seconds:37,
  legs:[{from:'Reichstag',to:'Topography of Terror',toDe:'Topographie des Terrors',stops:10}],
  en:{facts:'10 places, 2.6 km on foot. 12 chapters, 37:00 of audio. Take your time with it.',sample:'The Reichstag fire'},
  de:{facts:'10 Orte, 2,6 km zu Fuß. 12 Kapitel, 37:00 Audio. Nimm dir Zeit dafür.',sample:'Der Reichstagsbrand'},
  peaks:[28,20,8,4,22,14,11,18,11,31,16,10,13,20,17,4,29,11,22,11,21,21,12,9,12,4,30,26,15,14,9,17,17,14,9,13,32,20,12,8,21,22,14,11,16,11,9,4]}
};
const BY_KEY=Object.fromEntries(Object.values(WALKS).map(w=>[w.key,w]));

// What you do with each thing that is not a walk. An item without words here still appears, with the catalogue's own line.
const WHAT={
 'gd-hidden-virtual':{art:'tv-hidden.jpg',en:'Explore six places in 3D, starting at Anhalter Bahnhof. Nine chapters, about 24 minutes of English narration with captions.',de:'Sechs Orte in 3D, vom Anhalter Bahnhof bis zum Alexanderplatz. Neun Kapitel mit rund 24 Minuten englischem Ton und englischen Untertiteln.'},
 'gd-wall-virtual':{art:'tv-wall.webp',en:'Watch Bernauer Straße from home: 30 minutes of narration with archive photos, a map and English captions.',de:'Die Bernauer Straße von zu Hause: 30 Minuten Erzählung mit Archivfotos, Karte und englischen Untertiteln.'},
 'gd-night-in':{art:'tv-night.webp',en:'Find the railway that disappeared from Berlin in archive photos and four interactive 3D views. Try the first chapter for free.',de:'Finde die verschwundene Berliner Bahn auf Archivfotos und in vier interaktiven 3D-Ansichten. Das erste Kapitel ist kostenlos.'},
 'gd-medieval-virtual':{art:'tv-old-town.jpg',en:'Turn the 3D models of Berlin’s old town and compare them with photographs and maps. Nine chapters, about 26 minutes of English narration with captions.',de:'Dreh die 3D-Modelle der Berliner Altstadt und vergleiche sie mit Fotos und Karten. Neun Kapitel mit rund 26 Minuten englischem Ton und englischen Untertiteln.'},
 'gd-now-live':{art:'sq-now-live.webp',en:'An expat survival guide in English: move-in costs, German for doctors and offices, and 16 walks with maps. Includes the 240-page PDF, EPUB, KEPUB and AZW3.',de:'Ein Ratgeber auf Englisch für alle, die neu in Berlin leben: Umzugskosten, Deutsch für Arztpraxis und Amt und 16 Spaziergänge mit Karte. Als PDF mit 240 Seiten, EPUB, KEPUB und AZW3.'},
 'gd-rescue':{art:'sq-rescue.webp',en:'Your own arrival plan for the first hours, on the web and as a PDF. Step 1 is free.',de:'Dein Plan für die ersten Stunden nach der Ankunft, im Web und als PDF. Schritt 1 ist kostenlos.'},
 'gd-landmarks':{art:'sq-landmarks.webp',en:'12 landmarks, one page each, in a 15-page PDF you can keep open on the way.',de:'12 Wahrzeichen, je eine Seite, in einem PDF mit 15 Seiten für unterwegs.'},
 'gd-photo':{art:'',draw:'hunt',en:'A photo hunt with 10 stops, about 5 km from Anhalter Bahnhof to Alexanderplatz. On your phone or printed.',de:'Eine Fotojagd mit 10 Stationen, etwa 5 km vom Anhalter Bahnhof zum Alexanderplatz. Am Handy oder gedruckt.'},
 'gd-club-night':{art:'',draw:'door',en:'Seven club doors on your phone, for the queue. Needs internet, and no guide can promise you get in.',de:'Sieben Berliner Clubs auf dem Handy, zum Lesen in der Schlange. Braucht Internet. Eine Einlassgarantie ist das nicht.'}
};

const TEXT={
 en:{
  title:['Berlin audio walks,','guides and printables'],
  seoTitle:'Berlin Guides, Audio Walks and Printables | Walk of Berlin',
  seoText:'Berlin posters to print at home, self-guided audio walks in English, virtual tours, guides and a free trip planner. All digital, nothing is shipped.',
  lead:'Listen on the street, look around from home or print a poster tonight. No shipping.',
  bookFormat:'My book · English · 4 formats',bookPreview:'Look inside',
  heroSub:'Two walks, 14 chapters, in English',heroAlt:'The ruin of Anhalter Bahnhof: a brick front with round openings',
  play:'Play a sample',pause:'Pause the sample',playing:'Sample: ',player:'Sample player',upTwo:'Hear walk 1 in the player at the top',up:'Hear the sample at the top',failed:'The sample did not load. Try it on the walk’s page.',close:'Stop the sample',
  apps:'Three ways into this shop',listen:'Listen',listenSub:(n,p)=>p?n+' walks, or a trio for '+p:n+' walks',explore:'Explore',exploreSub:'3D tours and guides',print:'Print',printSub:p=>'Poster files from '+p,
  listenHead:['Listen','on the street'],
  listenText:'Download the MP3s while you still have Wi-Fi, go to the first stop and press play. Every walk is in English and comes with a PDF route guide. No app, no account.',
  stops:n=>n+' stops',legName:i=>'Walk '+(i+1),see:'See the walk',
  trioLead:'Three walks, one link: the Wall, Hidden Berlin and Medieval Berlin. The Third Reich walk is not part of it.',trioSum:(sum,save)=>sum+' one by one, you save '+save+'.',trioGo:'See the trio',
  after:'Each walk’s page also has a full chapter to hear. Routes and sample transcripts are on my page about ',moreLink:'Berlin audio walks',allAudio:'All audio walks in the store',
  freeHead:['Start','for free'],freeText:'Not sure an audio walk is for you? Try the short one, or plan your days first.',
  free:'Free',plannerText:'A day by day plan for 1 to 7 days, on the web and as a PDF.',walkName:'Free 9 minute audio walk',walkText:'From Alexanderplatz to Museum Island, in English.',
  exploreHead:['Explore','at home or in town'],exploreText:'For a rainy evening at home, for the day you arrive, or for when you live here. Everything in this part is in English.',
  sofa:'Explore Berlin in 3D',club:'For the club queue',sofaNote:'Watch online in your browser. The virtual tours and Berlin Night In are in English.',living:'When you live here',firstDay:'On your first day',outside:'Out with your camera',
  allGuides:'All guides',allVirtual:'Virtual tours only',
  printHead:['Print a poster','tonight'],
  printText:p=>'Pick a motif, pay, and print the file at home or at a print shop. Single files start at '+p+'.',
  newest:'Just added',popular:'Most viewed lately',setsHead:'Sets, one download',calendar:'For the desk or the fridge: five print layouts, 16 pages.',
  allFiles:'All print files',paper:'Rather have it on paper? ',paperLink:'My Posters shop sends every single design printed',
  reachHead:['How it','reaches you'],
  mailFrom:'Walk of Berlin',
  mail1:'Walks, guides and video tours',mail1Text:'Right after payment you get your access link, also by email. The walks come with MP3s and a route PDF that are yours to keep. Video tours stay for at least one year.',mail1Note:'Nothing after an hour? Write to me:',
  mail2:'Poster files',mail2Text:'Your download link is on the order confirmation page and in the confirmation email. It works for 30 days. Personal use only.',
  street:'Your own street in 1928 or 1979 as a file? I make it for your address, so it sits in my Personalised shop.',streetGo:'To the Personalised shop',
  calm:'Nothing from this shop goes in the post. Pay online and your link comes by email.',
  questions:[
   ['Which language are the walks and guides in?','English. The audio walks, the virtual tours, Berlin Night In and the guides are all in English.'],
   ['Do I need an app or internet?','No app and no account. The walks play in your browser, which needs internet, so download the MP3s before you leave Wi-Fi. The video tours only stream.'],
   ['How long does my link work?','For poster files the download link is valid for 30 days, so save the files at once. The MP3s and PDF of a walk are yours to keep. Video tours stay for at least one year.'],
   ['Which paper and size for the poster files?','Matte paper suits the colours best. Most files fit a 30 × 40 cm frame, many also print larger, and each product page names its sizes. A home printer usually stops at A4.'],
   ['Can I get my money back?','Yes. Audio walks, video tours and most guides have a 14-day refund, even after you have used them. The First-Day Rescue Plan has 30 days. For poster files you keep the 14-day withdrawal right even after downloading them.']
  ]
 },
 de:{
  title:['Berliner Audiotouren,','Guides und Druckdateien'],
  seoTitle:'Berlin-Guides, Audiotouren und Druckdateien | Walk of Berlin',
  seoText:'Berlin-Poster zum Selbstdrucken, Audiotouren auf Englisch, virtuelle Touren, Guides und ein kostenloser Reiseplaner. Alles digital, kein Versand.',
  lead:'Hör unterwegs eine Tour, schau dich zu Hause um oder druck heute Abend ein Poster. Ohne Versand.',
  bookFormat:'Mein Buch · Englisch · 4 Formate',bookPreview:'Blick ins Buch',
  heroSub:'Zwei Touren, 14 Kapitel, auf Englisch',heroAlt:'Die Ruine des Anhalter Bahnhofs: eine Backsteinfront mit runden Öffnungen',
  play:'Hörprobe abspielen',pause:'Hörprobe anhalten',playing:'Hörprobe: ',player:'Hörprobe',upTwo:'Tour 1 oben im Player anhören',up:'Hörprobe oben anhören',failed:'Die Hörprobe hat nicht geladen. Probier es auf der Seite der Tour.',close:'Hörprobe beenden',
  apps:'Drei Wege durch diesen Shop',listen:'Hören',listenSub:(n,p)=>p?n+' Touren, Trio für '+p:n+' Touren',explore:'Ansehen',exploreSub:'3D-Touren und Guides',print:'Drucken',printSub:p=>'Posterdateien ab '+p,
  listenHead:['Hören','auf der Straße'],
  listenText:'Lade die MP3s herunter, solange du WLAN hast, geh zur ersten Station und drück auf Play. Alle Touren sind auf Englisch und haben ein PDF zur Route. Ohne App, ohne Konto.',
  stops:n=>n+' Stationen',legName:i=>'Tour '+(i+1),see:'Zur Tour',
  trioLead:'Drei Touren, ein Link: Mauer, Hidden Berlin und das mittelalterliche Berlin. Die Tour zum Dritten Reich ist nicht dabei.',trioSum:(sum,save)=>'Einzeln '+sum+', du sparst '+save+'.',trioGo:'Zum Trio',
  after:'Auf jeder Tourseite kannst du auch ein ganzes Kapitel anhören. Die Routen und die Texte der Hörproben findest du unter ',moreLink:'Berlin-Audiotouren',allAudio:'Alle Audiotouren im Shop',
  freeHead:['Erst mal','kostenlos'],freeText:'Du weißt noch nicht, ob Audiotouren etwas für dich sind? Probier die kurze, oder plane zuerst deine Tage.',
  free:'Kostenlos',plannerText:'Ein Plan Tag für Tag, für 1 bis 7 Tage, im Web und als PDF.',walkName:'Kostenlose Audiotour, 9 Minuten',walkText:'Vom Alexanderplatz zur Museumsinsel, auf Englisch.',
  exploreHead:['Berlin ansehen,','auch von zu Hause'],exploreText:'Für einen Regenabend zu Hause, für den Tag, an dem du ankommst, oder für die Zeit, in der du hier lebst. Alles in diesem Teil ist auf Englisch.',
  sofa:'Berlin in 3D entdecken',club:'Für die Schlange vorm Club',sofaNote:'Die virtuellen Touren und Berlin Night In laufen online im Browser und sind auf Englisch.',living:'Wenn du hier wohnst',firstDay:'Am ersten Tag',outside:'Mit der Kamera raus',
  allGuides:'Alle Guides',allVirtual:'Nur virtuelle Touren',
  printHead:['Heute Abend','ein Poster drucken'],
  printText:p=>'Motiv wählen, bezahlen und die Datei zu Hause oder im Copyshop drucken. Einzelne Dateien gibt es ab '+p+'.',
  newest:'Neu dazugekommen',popular:'Zuletzt oft angesehen',setsHead:'Sets, ein Download',calendar:'Für Schreibtisch oder Kühlschrank: fünf Drucklayouts, 16 Seiten.',
  allFiles:'Alle Druckdateien',paper:'Lieber auf Papier? ',paperLink:'Jedes einzelne Motiv bekommst du gedruckt im Poster-Shop',
  reachHead:['So kommt es','bei dir an'],
  mailFrom:'Walk of Berlin',
  mail1:'Touren, Guides und Videotouren',mail1Text:'Direkt nach der Zahlung bekommst du deinen Zugangslink, auch per E-Mail. Zu den Audiotouren gehören MP3s und ein PDF zur Route, die du behältst. Videotouren bleiben mindestens ein Jahr verfügbar.',mail1Note:'Nach einer Stunde nichts da? Schreib mir:',
  mail2:'Posterdateien',mail2Text:'Dein Downloadlink steht auf der Bestellbestätigungsseite und in der Bestätigungs-E-Mail. Er gilt 30 Tage. Nur für den privaten Gebrauch.',
  street:'Deine eigene Straße um 1928 oder 1979 als Datei? Die erstelle ich für deine Adresse, darum findest du sie im Shop Personalisiert.',streetGo:'Zum Shop Personalisiert',
  calm:'Aus diesem Shop kommt nichts mit der Post. Du bezahlst online, der Link kommt per E-Mail.',
  questions:[
   ['In welcher Sprache sind die Touren und Guides?','Auf Englisch. Das gilt für die Audiotouren, die virtuellen Touren, Berlin Night In und die Guides.'],
   ['Brauche ich eine App oder Internet?','Keine App und kein Konto. Die Touren laufen im Browser, und der braucht Internet. Lade die MP3s also herunter, bevor du das WLAN verlässt. Videotouren kannst du nur streamen.'],
   ['Wie lange funktioniert mein Link?','Bei Posterdateien gilt der Downloadlink 30 Tage, speicher die Dateien also gleich. MP3s und PDF einer Audiotour behältst du. Videotouren bleiben mindestens ein Jahr verfügbar.'],
   ['Welches Papier und welche Größe für die Posterdateien?','Mattes Papier passt am besten zu den Farben. Die meisten Dateien passen in einen Rahmen mit 30 × 40 cm, viele gehen auch größer, und auf jeder Produktseite stehen die Größen. Ein Drucker zu Hause kann meist nur bis A4.'],
   ['Bekomme ich mein Geld zurück?','Ja. Bei Audiotouren, Videotouren und den meisten Guides bekommst du innerhalb von 14 Tagen dein Geld zurück, auch wenn du sie schon genutzt hast. Beim First-Day Rescue Plan sind es 30 Tage. Bei Druckdateien bleibt dein 14-tägiges Widerrufsrecht, auch nach dem Herunterladen.']
  ]
 }
};

// ---- drawings -------------------------------------------------------------------------------------------------------------------------------
const svg=(body,size=24,extra='')=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${extra}>${body}</svg>`;
const ICON={
 listen:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="6.5" rx="1.6"/><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.6"/>',
 explore:'<circle cx="12" cy="12" r="9"/><path d="M15.8 8.2l-2.2 5.4-5.4 2.2 2.2-5.4z"/>',
 print:'<path d="M7 8V3.5h10V8"/><rect x="3.5" y="8" width="17" height="8.5" rx="1.5"/><path d="M7 13.5h10v7H7z"/>',
 plan:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14.5l2.5 2.5 5-5"/>',
 mail:'<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M4 7.5l8 6 8-6"/>',
 go:'<path d="M9 5l7 7-7 7"/>',
 up:'<path d="M12 19V5M6 11l6-6 6 6"/>'
};
const DRAW={door:'<svg viewBox="0 0 72 72" width="100%" height="100%" aria-hidden="true" focusable="false"><path fill="#0f1d42" d="M0 0h72v72H0z"/><path fill="none" stroke="#2c4180" stroke-width="1.5" d="M0 12h72M0 24h72M0 36h72M0 48h72M12 0v12M42 0v12M60 12v12M24 12v12M10 24v12M62 36v12M12 36v12"/><path fill="#ffe500" d="M26 62V22a12 12 0 0 1 24 0v40z"/><path fill="#0a1433" d="M30 62V23a8 8 0 0 1 10-7.700V62z"/><path fill="#1b2d63" d="M0 62h72v10H0z"/><path fill="#ffe500" opacity=".28" d="M26 62h24l12 10H16z"/><g fill="#ff9f86"><circle cx="9" cy="47" r="4"/><path d="M4 62v-6a5 5 0 0 1 10 0v6z"/><circle cx="19" cy="50" r="3.500"/><path d="M15 62v-4a4 4 0 0 1 8 0v4z"/></g></svg>',hunt:'<svg viewBox="0 0 72 72" width="100%" height="100%" aria-hidden="true" focusable="false"><path fill="#cfe7ff" d="M0 0h72v72H0z"/><path fill="none" stroke="#fff" stroke-width="7" d="M-4 24l80 10M22-4l-8 80M52-4l6 80M-4 58l80-8"/><path fill="none" stroke="#1a3fd1" stroke-width="3" stroke-linecap="round" stroke-dasharray="0.1 6" d="M12 60C17 46 14 36 27 32s23 2 30-18"/><g fill="#fff" stroke="#1a3fd1" stroke-width="3"><circle cx="12" cy="60" r="4.500"/><circle cx="27" cy="32" r="4.500"/><circle cx="57" cy="14" r="4.500"/></g><circle cx="49" cy="49" r="15" fill="#ffe500"/><g fill="none" stroke="#072f1e" stroke-width="2" stroke-linejoin="round"><path d="M41 45h4l1.8-2.5h4.4L53 45h4v11H41z"/><circle cx="49" cy="50" r="3.4"/></g></svg>'};
const PLAY='<svg class="dg-i-play" width="18" height="20" viewBox="0 0 18 20" aria-hidden="true" focusable="false"><path d="M2.5 1.8c0-.8.9-1.3 1.6-.9l12.6 8.2c.6.4.6 1.4 0 1.8L4.100 19.100c-.7.4-1.6-.1-1.6-.9z" fill="currentColor"/></svg>';
const PAUSE='<svg class="dg-i-pause" width="18" height="20" viewBox="0 0 18 20" aria-hidden="true" focusable="false"><rect x="2" y="1" width="5" height="18" rx="1.6" fill="currentColor"/><rect x="11" y="1" width="5" height="18" rx="1.6" fill="currentColor"/></svg>';
const CROSS=svg('<path d="M6 6l12 12M18 6L6 18"/>',20);
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const wave=peaks=>{const d=peaks.map((h,i)=>`M${i*6+2} ${18-h/2}v${h}`).join('');return `<svg viewBox="0 0 ${peaks.length*6} 36" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`;};

// ---- the player: one sound at a time, kept in this module so a redraw of the page never cuts it off ------------------------------------------
const P={audio:null,key:'',from:'',t:0,failed:'',root:null,cues:{},seen:true,watched:null,io:null,lost:0,count:null};   // seen = the button that started the sound is on screen
const sounding=()=>!!P.audio&&!P.audio.paused&&!P.audio.ended;
const cueAt=(key,t)=>{const list=P.cues[key]||[];return (list.find(c=>t>=c[0]&&t<c[1])||[])[2]||'';};
export function readVtt(text){
 const secs=s=>s.split(':').reduce((a,v)=>a*60+Number(v),0),out=[];
 for(const block of String(text).replace(/\r/g,'').split(/\n\n+/)){
  const lines=block.split('\n'),at=lines.findIndex(l=>l.includes('-->'));if(at<0)continue;
  const [a,b]=lines[at].split('-->').map(s=>secs(s.trim().split(' ')[0]));
  out.push([a,b,lines.slice(at+1).join(' ').replace(/<[^>]+>/g,'').trim()]);
 }
 return out;
}
function loadCues(key){
 if(P.cues[key]||typeof fetch!=='function')return;P.cues[key]=[];
 fetch(APP+key+'-sample.vtt').then(r=>r.ok?r.text():'').then(t=>{P.cues[key]=readVtt(t);apply();}).catch(()=>{delete P.cues[key];});
}
function apply(){
 const root=P.root;if(!root)return;
 const playing=sounding(),started=!!P.key&&(playing||P.t>0);
 for(const el of root.querySelectorAll('[data-dg-player]')){
  const walk=BY_KEY[el.dataset.dgPlayer];if(!walk)continue;
  const mine=walk.key===P.key,on=mine&&playing,t=mine?P.t:0,button=el.querySelector('[data-dg-play]');
  el.style.setProperty('--p',(Math.min(1,t/walk.seconds)*100).toFixed(2)+'%');
  if(button){button.toggleAttribute('data-on',on);button.setAttribute('aria-label',(on?button.dataset.pause:button.dataset.play));}
  const time=el.querySelector('[data-dg-time]');if(time)time.textContent=t>0?clock(t)+' / '+clock(walk.seconds):clock(walk.seconds);
  const label=el.querySelector('[data-dg-label]');if(label){const text=P.failed===walk.key?label.dataset.failed:label.dataset.dgLabel;if(label.textContent!==text)label.textContent=text;}
 }
 const line=started?cueAt(P.key,P.t):'';
 for(const cap of root.querySelectorAll('[data-dg-cap]')){
  const on=started&&cap.dataset.dgCap===P.key&&!!line;cap.hidden=!on;if(on&&cap.textContent!==line)cap.textContent=line;
 }
 watch(started);
 const bar=root.querySelector('.surface:not([hidden]) [data-dg-bar]')||root.querySelector('[data-dg-bar]');
 for(const other of root.querySelectorAll('[data-dg-bar]'))if(other!==bar)other.hidden=true;
 if(bar){
  // The small bar only takes over while the button the visitor pressed is off the screen, so it can never lie on top of it.
  const show=started&&!P.seen;bar.hidden=!show;
  if(show){
   const walk=BY_KEY[P.key],title=bar.querySelector('[data-dg-bar-title]'),time=bar.querySelector('[data-dg-bar-time]'),img=bar.querySelector('img'),button=bar.querySelector('[data-dg-play]');
   const name=bar.dataset.playing+(bar.dataset['name'+walk.key[0].toUpperCase()+walk.key.slice(1)]||'');if(title.textContent!==name)title.textContent=name;
   time.textContent=clock(P.t)+' / '+clock(walk.seconds);
   const src=bar.dataset.art+walk.art;if(img.getAttribute('src')!==src)img.setAttribute('src',src);
   button.dataset.dgPlay=walk.key;button.toggleAttribute('data-on',playing);button.setAttribute('aria-label',playing?button.dataset.pause:button.dataset.play);
   bar.style.setProperty('--f',Math.min(1,P.t/walk.seconds).toFixed(4));
  }
 }
}
// Watches the play button the sound came from (it is a new element after every redraw).
function watch(started){
 if(typeof IntersectionObserver!=='function')return;
 const shown=P.root.querySelector('.surface:not([hidden])')||P.root,button=started?shown.querySelector(`[data-dg-play="${P.key}"][data-dg-from="${P.from}"]`):null;
 if(button===P.watched)return;
 P.io?.disconnect();P.watched=button;
 if(!button){if(started)P.seen=false;return;}
 P.io=new IntersectionObserver(entries=>{P.seen=entries[entries.length-1].isIntersecting;apply();},{rootMargin:'-56px 0px 0px 0px'});
 P.io.observe(button);
}
// The store can move on without a new page (a tap in the menu): then the shop is gone and the sound stops with it.
function stillHere(){
 const root=P.root;if(!root||!root.host)return true;
 if(root.host.isConnected&&root.querySelector('.sh-digital')){P.lost=0;return true;}
 return ++P.lost<24;
}
function toggle(key,from){
 const walk=BY_KEY[key];if(!walk||typeof Audio!=='function')return;
 if(!P.audio){
  P.audio=new Audio();P.audio.preload='none';
  for(const type of ['play','pause','playing'])P.audio.addEventListener(type,()=>apply());
  P.audio.addEventListener('timeupdate',()=>{P.t=P.audio.currentTime;if(!stillHere())P.audio.pause();apply();});
  P.audio.addEventListener('ended',()=>{P.t=0;P.audio.currentTime=0;apply();});
 }
 if(P.key!==key){P.audio.pause();P.key=key;P.t=0;P.from=from;P.audio.src=APP+key+'-sample.mp3';}
 else if(from!=='bar')P.from=from;
 if(from!=='bar')P.seen=true;   // just pressed, so it is on screen; the observer corrects this when it leaves
 P.failed='';loadCues(key);
 if(P.audio.paused){P.count?.('sample-'+key);P.audio.play()?.catch?.(error=>{if(error?.name==='AbortError')return;P.failed=key;P.key='';P.t=0;apply();});}
 else P.audio.pause();
 apply();
}
function stop(){P.audio?.pause();if(P.audio&&P.key)P.audio.currentTime=0;P.t=0;P.key='';apply();}

// ---- what is on the shelves ------------------------------------------------------------------------------------------------------------------
function stock(k){
 const audio=k.shelf('audio'),walks=WALK_ORDER.map(id=>audio.find(p=>p.id===id)).filter(Boolean);
 walks.push(...audio.filter(p=>!WALKS[p.id]&&p.id!=='trio'));
 const trio=audio.find(p=>p.id==='trio')||null,parts=TRIO_PARTS.map(id=>audio.find(p=>p.id===id)).filter(Boolean);
 const planner=k.shelf('planning').find(p=>p.id===PLANNER_ID)||null;
 const tours=k.shelf('virtual'),guides=k.shelf('guides'),missions=k.shelf('missions');
 const virtual=k.first(['gd-hidden-virtual','gd-medieval-virtual'],tours).filter(p=>tours.includes(p));
 const all=k.shelf('files'),sets=SETS.map(id=>k.find(id)).filter(Boolean),calendar=k.find(CALENDAR);
 const singles=all.filter(p=>!SETS.includes(p.id)&&p.id!==CALENDAR);
 const newest=singles.slice(0,6),popular=(singles.length?k.popular(singles):[]).filter(p=>!newest.includes(p)).slice(0,6);
 const hero=walks.find(p=>p.id==='au-hidden')||walks.find(p=>WALKS[p.id])||null;
 return {audio,walks,trio,parts,planner,virtual,guides,missions,sets,calendar,singles,newest,popular,hero};
}

// ---- the parts of the page ------------------------------------------------------------------------------------------------------------------
function player(k,walk,from,extra=''){
 const w=walk[k.l],said=from==='hero'?k.t.playing+w.sample:w.card||w.sample;
 return `<div class="dg-player${extra}" data-dg-player="${walk.key}">
<button type="button" class="dg-play" data-dg-play="${walk.key}" data-dg-from="${from}" aria-label="${k.esc(k.t.play+': '+w.sample)}" data-play="${k.esc(k.t.play+': '+w.sample)}" data-pause="${k.esc(k.t.pause+': '+w.sample)}">${PLAY}${PAUSE}</button>
<div class="dg-track"><div class="dg-wave">${wave(walk.peaks)}<div class="dg-fill">${wave(walk.peaks)}</div></div>
<p class="dg-meta"><span data-dg-label="${k.esc(said)}" data-failed="${k.esc(k.t.failed)}">${k.esc(said)}</span><span data-dg-time>${clock(walk.seconds)}</span></p></div></div>`;
}
const art=(k,file,size=96)=>k.photo(DIR+file,{w:size,h:size,cls:'dg-art'});

function featureBook(k,s){
 const p=s.guides.find(item=>item.id===BOOK_ID);
 if(!p)return '';
 return `<a class="dg-book-feature" href="${k.url(p)}" data-sh-go="book">
${k.photo(DIR+'book-berlin-now-261231.webp',{w:240,h:360,eager:true})}
<span><small>${k.esc(k.t.bookFormat)}</small><b lang="en">${k.name(p)}</b>
<span class="dg-book-action">${k.price(p)}<strong>${k.esc(k.t.bookPreview)}${svg(ICON.go,15)}</strong></span></span></a>`;
}
function hero(k,s){
 const t=k.t,p=s.hero,walk=p&&WALKS[p.id];
 const card=walk?`<div class="dg-card dg-now" id="sh-sample">
<div class="dg-shot">${p.id==='au-hidden'?k.photo(DIR+'hero.webp',{w:716,h:380,alt:t.heroAlt,eager:true}):k.pic(p,{sizes:'(max-width:740px) 94vw, 440px',alt:'',eager:true})}<p class="dg-cap" lang="en" data-dg-cap="${walk.key}" hidden></p></div>
<div class="dg-now-body"><p class="dg-title"><a href="${k.url(p)}" data-sh-go="hero-walk">${k.name(p)}</a><span>${k.price(p)}</span></p>
<p class="dg-sub">${k.esc(p.id==='au-hidden'?t.heroSub:walk[k.l].facts)}</p>
${player(k,walk,'hero',' dg-big')}</div></div>`:'';
 const apps=[['listen',t.listen,s.walks.length?t.listenSub(s.walks.length,s.trio&&s.parts.length===TRIO_PARTS.length?k.lowest([s.trio]):''):'',ICON.listen,s.walks.length],['explore',t.explore,t.exploreSub,ICON.explore,s.virtual.length+s.guides.length+s.missions.length],['print',t.print,s.singles.length?t.printSub(k.lowest(s.singles)):'',ICON.print,s.singles.length]].filter(a=>a[4]);
 return `<header class="sh-hero dg-hero"><div class="wrap">
<div class="dg-intro">${k.crumbs()}${k.h1()}<p class="sh-lead">${k.esc(t.lead)}</p>${featureBook(k,s)}</div>
${card}
<nav class="dg-apps" aria-label="${k.esc(t.apps)}">${apps.map(([id,name,sub,icon])=>`<a class="dg-app dg-app-${id}" href="#${id}" data-sh-jump="${id}"><i>${svg(icon,28)}</i><span><b>${k.esc(name)}</b><small>${k.esc(sub)}</small></span></a>`).join('')}</nav>
</div></header>`;
}

function route(k,walk){
 const de=k.de;
 return `<ol class="dg-routes">${walk.legs.map((leg,i)=>`<li>${walk.legs.length>1?`<p class="dg-leg"><b>${k.esc(k.t.legName(i))}:</b> ${k.esc(k.t.stops(leg.stops)+', '+leg[k.l])}</p>`:''}
<div class="dg-line${leg.stops>12?' dg-many':''}" aria-hidden="true">${Array.from({length:leg.stops},()=>'<i></i>').join('')}</div>
<p class="dg-ends"><span>${k.esc(de&&leg.fromDe||leg.from)}</span><span>${k.esc(de&&leg.toDe||leg.to)}</span></p></li>`).join('')}</ol>`;
}
// The walk on the first screen is not played a second time further down: its card sends the visitor up to that player instead.
function walkCard(k,p,heroId){
 const walk=WALKS[p.id];
 if(!walk)return `<li class="dg-card dg-walk"><div class="dg-head">${k.pic(p,{sizes:'96px',cls:'dg-art',alt:''})}<div><h3><a href="${k.url(p)}" data-sh-go="walk">${k.name(p)}</a></h3><p class="dg-price">${k.price(p)}</p></div></div><a class="dg-more" href="${k.url(p)}" data-sh-go="walk">${k.esc(k.t.see)}${svg(ICON.go,16)}</a></li>`;
 const listen=p.id===heroId?`<a class="dg-up" href="#sample" data-sh-jump="sample"><i aria-hidden="true">${svg(ICON.up,18)}</i><span>${k.esc(walk.legs.length>1?k.t.upTwo:k.t.up)}</span></a>`:player(k,walk,'card');
 return `<li class="dg-card dg-walk" style="--line:${walk.line}"><div class="dg-head">${art(k,walk.art)}<div><h3><a href="${k.url(p)}" data-sh-go="walk-${walk.key}">${k.name(p)}</a></h3><p class="dg-price">${k.price(p)}</p></div></div>
<p class="dg-facts">${k.esc(walk[k.l].facts)}</p>
${route(k,walk)}
${listen}
<a class="dg-more" href="${k.url(p)}" data-sh-go="walk-${walk.key}">${k.esc(k.t.see)}<span class="dg-hidden">: ${k.name(p)}</span>${svg(ICON.go,16)}</a></li>`;
}
function trioCard(k,s){
 const p=s.trio;if(!p)return '';
 const full=s.parts.length===TRIO_PARTS.length,sum=s.parts.reduce((a,x)=>a+(x.priceCents||0),0),save=sum-(p.priceCents||0);
 return `<div class="dg-trio">${full?`<div class="dg-stack" aria-hidden="true">${TRIO_PARTS.map(id=>art(k,WALKS[id].art)).join('')}</div>`:k.pic(p,{sizes:'96px',cls:'dg-art',alt:''})}
<div class="dg-trio-words"><h3><a href="${k.url(p)}" data-sh-go="trio">${k.name(p)}</a></h3><p>${k.esc(k.t.trioLead)}</p></div>
<div class="dg-trio-buy"><p class="dg-price">${k.price(p)}</p>${full&&save>0&&p.priceCents>0?`<p class="dg-save">${k.esc(k.t.trioSum(k.money(sum),k.money(save)))}</p>`:''}<a class="sh-go" href="${k.url(p)}" data-sh-go="trio">${k.esc(k.t.trioGo)}</a></div></div>`;
}
function listen(k,s){
 if(!s.walks.length&&!s.trio)return '';const t=k.t;
 return `<section class="sh-part dg-sheet dg-listen" id="sh-listen" aria-labelledby="sh-listen-t"><div class="wrap">
${k.h2(t.listenHead,'listen')}<p class="sh-text">${whole(k.esc(t.listenText))}</p>
<ul class="dg-walks">${s.walks.map(p=>walkCard(k,p,s.hero?.id)).join('')}</ul>
${trioCard(k,s)}
<p class="dg-after">${k.esc(t.after)}<a href="${page_(k,TOURS)}" data-sh-go="audio-tours">${k.esc(t.moreLink)}</a>.</p>
<p class="dg-links"><a href="${k.href(k.host.storeHref('audio'))}" data-sh-go="all-audio">${k.esc(t.allAudio)}${svg(ICON.go,16)}</a></p>
</div></section>`;
}
function free(k,s){
 const t=k.t,p=s.planner;
 const note=(href,go,icon,tone,name,text,price)=>`<li><a href="${href}" data-sh-go="${go}"><i class="${tone}">${svg(icon,28)}</i><span class="dg-note-words"><b>${name}</b><span>${k.esc(text)}</span></span><em>${price}</em></a></li>`;
 return `<section class="sh-part dg-sheet dg-free" aria-labelledby="sh-free-t"><div class="wrap">
${k.h2(t.freeHead,'free')}<p class="sh-text">${k.esc(t.freeText)}</p>
<ul class="dg-notes">${p?note(k.url(p),'planner',ICON.plan,'dg-t-blue',k.name(p),t.plannerText,k.price(p)):''}${note(page_(k,FREE_WALK),'free-walk',ICON.listen,'dg-t-sun',k.esc(t.walkName),t.walkText,k.esc(t.free))}</ul>
</div></section>`;
}
const words=(k,p)=>WHAT[p.id]?.[k.l]||String(k.view(p).cardSummary||'');
function video(k,p){
 const file=WHAT[p.id]?.art;
 return `<li><a href="${k.url(p)}" data-sh-go="video"><span class="dg-screen">${file?k.photo(DIR+file,{w:720,h:405}):k.pic(p,{sizes:'(max-width:740px) 90vw, 380px',alt:''})}<span class="dg-screen-play" aria-hidden="true">${PLAY}</span></span>
<span class="dg-row-top"><b>${k.name(p)}</b><em>${k.price(p)}</em></span><span class="dg-row-text">${k.esc(words(k,p))}</span></a></li>`;
}
function row(k,p){
 const file=WHAT[p.id]?.art,draw=WHAT[p.id]?.draw;
 const picture=file?k.photo(DIR+file,{w:208,h:208,cls:'dg-thumb'}):draw?`<span class="dg-thumb dg-draw" aria-hidden="true">${DRAW[draw]}</span>`:k.pic(p,{sizes:'88px',cls:'dg-thumb',alt:''});
 return `<li><a href="${k.url(p)}" data-sh-go="guide">${picture}<span class="dg-row-words"><span class="dg-row-top"><b>${k.name(p)}</b><em>${k.price(p)}</em></span><span class="dg-row-text">${k.esc(words(k,p))}</span></span></a></li>`;
}
function explore(k,s){
 if(!s.virtual.length&&!s.guides.length&&!s.missions.length)return '';const t=k.t,guides=k.host.storeHref('guides');
 const list=(title,items,cls)=>items.length?`<div class="dg-group ${cls}"><h3>${k.esc(title)}</h3><ul class="dg-rows">${items.map(p=>row(k,p)).join('')}</ul></div>`:'';
 const book=s.guides.filter(p=>p.id===BOOK_ID),first=s.guides.filter(p=>p.id!==CLUB_ID&&p.id!==BOOK_ID),club=s.guides.filter(p=>p.id===CLUB_ID);
 return `<section class="sh-part dg-sheet dg-explore" id="sh-explore" aria-labelledby="sh-explore-t"><div class="wrap">
${k.h2(t.exploreHead,'explore')}<p class="sh-text">${k.esc(t.exploreText)}</p>
${s.virtual.length?`<div class="dg-sofa"><h3>${k.esc(t.sofa)}</h3><ul class="dg-videos">${s.virtual.map(p=>video(k,p)).join('')}</ul><p class="dg-sofa-note">${k.esc(t.sofaNote)}</p></div>`:''}
<div class="dg-groups">${list(t.living,book,'dg-book')}${list(t.firstDay,first,'dg-first')}${list(t.outside,s.missions,'dg-out')}${list(t.club,club,'dg-club')}</div>
<p class="dg-links"><a href="${k.href(guides)}" data-sh-go="all-guides">${k.esc(t.allGuides)}${svg(ICON.go,16)}</a>${s.virtual.length?`<a href="${k.href(guides+'&view=virtual')}" data-sh-go="all-virtual">${k.esc(t.allVirtual)}${svg(ICON.go,16)}</a>`:''}</p>
</div></section>`;
}
// The photo roll: every motif with its name under it. The words that say "printable poster" are only read out, so the name itself fits the tile.
const shortName=(k,p)=>{const full=String(k.view(p).name||''),short=full.replace(/(\s+Printable( Poster)?|,? Poster zum Ausdrucken|\s+zum Selbstdrucken)$/i,'');return short&&short!==full?`${k.esc(short)}<span class="dg-hidden">${k.esc(full.slice(short.length))}</span>`:k.esc(full);};
const SET_CROP={'dl-berlin-icons-set-of-3':'dg-crop-three','dl-berlin-landmarks-set-of-5':'dg-crop-five','dl-all-12-berlin-districts-set':'dg-crop-twelve'};
function print(k,s){
 if(!s.singles.length&&!s.sets.length&&!s.calendar)return '';const t=k.t;
 const tile=p=>`<li><a href="${k.url(p)}" data-sh-go="file">${k.pic(p,{sizes:'(max-width:740px) 32vw, 196px',alt:''})}<span>${k.price(p)}</span> <b>${shortName(k,p)}</b></a></li>`;
 const roll=(title,items)=>items.length?`<h3>${k.esc(title)}</h3><ul class="dg-roll">${items.map(tile).join('')}</ul>`:'';
 // A set is shown large: the frames in its picture are small, and these are the dearest files. On a phone they stand on a sideways shelf.
 const set=p=>`<li><a href="${k.url(p)}" data-sh-go="set"><span class="dg-set-pic ${SET_CROP[p.id]||'dg-crop-page'}">${k.pic(p,{sizes:'(max-width:740px) 92vw, 300px',alt:''})}</span><span class="dg-row-top"><b>${k.name(p)}</b><em>${k.price(p)}</em></span>${p.id===CALENDAR?`<span class="dg-row-text">${k.esc(t.calendar)}</span>`:''}</a></li>`;
 const boxes=[...s.sets,...(s.calendar?[s.calendar]:[])];
 return `<section class="sh-part dg-sheet dg-print" id="sh-print" aria-labelledby="sh-print-t"><div class="wrap">
${k.h2(t.printHead,'print')}${s.singles.length?`<p class="sh-text">${k.esc(t.printText(k.lowest(s.singles)))}</p>`:''}
<div class="dg-album">${roll(t.newest,s.newest)}${roll(t.popular,s.popular)}</div>
${s.singles.length?`<p class="dg-all"><a class="sh-go" href="${k.href(SITE+'/category/digital-downloads?collection=all')}" data-sh-go="all-files">${k.esc(t.allFiles)}</a></p>`:''}
<div class="dg-print-more">${boxes.length?`<div class="dg-group dg-set-group"><h3>${k.esc(t.setsHead)}</h3>${k.rail('sets',boxes.map(set).join(''),t.setsHead,'dg-sets')}</div>`:''}
<p class="dg-paper">${k.esc(t.paper)}<a href="${k.href(shopUrl('posters',k.de))}" data-sh-go="posters">${k.esc(t.paperLink)}</a>.</p></div>
</div></section>`;
}
const whole=html=>html.replace(/E-Mail|Wi-Fi/g,'<span class="dg-nw">$&</span>');   // never split at their hyphen
function reach(k){
 const t=k.t,mail=(title,text,extra='')=>`<li class="dg-mail"><p class="dg-from"><i>${svg(ICON.mail,18)}</i>${k.esc(t.mailFrom)}</p><h3>${k.esc(title)}</h3><p>${whole(k.esc(text))}</p>${extra}</li>`;
 return `<section class="sh-part dg-sheet dg-reach" aria-labelledby="sh-reach-t"><div class="wrap">
${k.h2(t.reachHead,'reach')}
<ul class="dg-mails">${mail(t.mail1,t.mail1Text,`<p class="dg-help">${k.esc(t.mail1Note)} <a href="mailto:info@walkofberlin.com">info@walkofberlin.com</a></p>`)}${mail(t.mail2,t.mail2Text)}</ul>
<div class="dg-street"><p>${k.esc(t.street)}</p><a href="${k.href(shopUrl('personal',k.de))}" data-sh-go="personal">${k.esc(t.streetGo)}${svg(ICON.go,16)}</a></div>
</div></section>`;
}
function bar(k,s){
 const t=k.t,names=s.walks.filter(p=>WALKS[p.id]).map(p=>{const key=WALKS[p.id].key;return ` data-name-${key}="${k.esc(String(k.view(p).name||'').replace(/ Audio Walk$/i,''))}"`;}).join('');
 return `<div class="dg-bar" data-dg-bar data-playing="${k.esc(t.playing)}" data-art="${k.esc(k.asset('assets/'+DIR))}"${names} role="region" aria-label="${k.esc(t.player)}" hidden>
<img alt="" width="40" height="40"><p><b data-dg-bar-title></b><span data-dg-bar-time></span></p>
<button type="button" class="dg-play" data-dg-play="hidden" data-dg-from="bar" aria-label="${k.esc(t.play)}" data-play="${k.esc(t.play)}" data-pause="${k.esc(t.pause)}">${PLAY}${PAUSE}</button>
<button type="button" class="dg-stop" data-dg-stop aria-label="${k.esc(t.close)}">${CROSS}</button></div>`;
}

const CSS=`
.sh-digital .wrap{margin-top:0;margin-bottom:0}
.sh-digital{--ground:#f4f8fd;--ink:#072f1e;--accent:#1a3fd1;--soft:#41505c;--sky:#a9d6ff;--sky2:#dcefff;--night:#0f1d42;--sun:#ffe500;--line:#1a3fd1;overflow:clip}
.sh-digital h3{margin:0;font:700 18px/1.3 'Space Grotesk','Space Grotesk Fallback',sans-serif}
.sh-digital h3 a{text-decoration:none}.sh-digital h3 a:hover{text-decoration:underline;text-underline-offset:4px}
.sh-digital [hidden]{display:none!important}.dg-nw{white-space:nowrap}.dg-after a{padding:12px 0}
.dg-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.dg-card{background:#fff;border-radius:22px;box-shadow:0 1px 2px rgba(20,50,110,.1),0 6px 20px rgba(20,50,110,.12)}
.sh-digital .dg-hero{display:flex;background:linear-gradient(#a9d6ff,#d5ebff 62%,#e8f4ff)}
@media(max-width:740px){.sh-digital .dg-hero{min-height:calc(100vh - 132px);min-height:calc(100svh - 132px)}}
.sh-digital .dg-hero>.wrap{display:flex;flex-direction:column;width:100%;padding-top:12px;padding-bottom:38px}
.sh-digital .dg-hero .sh-crumbs{color:#153552}
.sh-digital .dg-hero .sh-h1{margin-top:8px;font-size:clamp(28px,8.3vw,34px);line-height:1.06}
.sh-digital .dg-hero .sh-h1 em{display:block;width:max-content;max-width:100%;color:var(--accent)}
.sh-digital .dg-hero .sh-lead{margin-top:8px;font-size:15.5px;line-height:21px}
.sh-digital .dg-book-feature{display:flex;align-items:center;gap:14px;max-width:480px;margin-top:14px;padding:12px 16px;border-radius:18px;background:#fff9e6;color:var(--night);text-decoration:none;box-shadow:0 2px 6px #0f1d4212}
.dg-book-feature img{flex:none;width:62px;height:auto;box-shadow:0 2px 3px #0f1d4240,0 6px 12px #0f1d421a}
.dg-book-feature small{display:block;font:600 13px/1.3 'Space Grotesk','Space Grotesk Fallback',sans-serif;color:#475044}
.dg-book-feature b{display:block;margin:4px 0 7px;font:400 clamp(22px,6vw,27px)/1.07 var(--head);text-wrap:balance}
.dg-book-action,.dg-book-action strong{display:flex;align-items:center;font-size:15px;line-height:20px;font-weight:700}
.dg-book-action{gap:4px 16px;flex-wrap:wrap}.dg-book-action strong{color:var(--accent);gap:3px}
.dg-book-feature:is(:hover,:focus-visible) strong{text-decoration:underline;text-underline-offset:3px}
@media(min-width:1000px){.sh-digital .dg-book-feature{margin-top:20px;gap:20px;padding:14px 20px}.dg-book-feature img{width:76px}.dg-book-feature b{font-size:29px}}
@media(max-width:359px){.sh-digital .dg-book-feature{padding:10px;gap:10px}.dg-book-feature img{width:50px}.dg-book-action{column-gap:9px}}
.dg-now{display:flex;flex-direction:column;flex:1 0 auto;margin-top:12px;overflow:hidden}
.dg-shot{position:relative;flex:1 0 126px;background:#9fc4ea}.dg-shot>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 58%}
.sh-digital .dg-cap{position:absolute;left:0;right:0;bottom:0;margin:0;max-height:100%;overflow:hidden;padding:20px 14px 8px;background:linear-gradient(rgba(10,20,48,0),rgba(10,20,48,.82) 20px,rgba(10,20,48,.9));color:#fff;font-weight:500;font-size:14.5px;line-height:19px;text-align:center;text-wrap:balance}
.dg-now-body{padding:11px 14px 12px}
.sh-digital .dg-title a{position:relative}.dg-title a::after{content:'';position:absolute;inset:-12px 0}
.sh-digital .dg-title{display:flex;justify-content:space-between;gap:10px;font-weight:700;font-size:17.5px;line-height:23px}.sh-digital .dg-title a{text-decoration:none}.dg-title>span{white-space:nowrap}
.sh-digital .dg-sub{margin-top:2px;font-size:13.5px;line-height:18px;color:var(--soft)}
.dg-player{display:flex;align-items:center;gap:12px;margin-top:10px}
.sh-digital .dg-play{flex:none;display:grid;place-items:center;width:50px;height:50px;padding:0;border:0;border-radius:50%;background:var(--sun);color:var(--ink);cursor:pointer;box-shadow:0 2px 6px rgba(120,96,0,.3);transition:transform .12s}
.sh-digital .dg-play:active{transform:scale(.94)}
.dg-play .dg-i-play{margin-left:3px}.dg-play .dg-i-pause,.dg-play[data-on] .dg-i-play{display:none}.dg-play[data-on] .dg-i-pause{display:block}
.dg-track{flex:1;min-width:0}
.dg-wave{position:relative;height:32px}.dg-wave svg{display:block;width:100%;height:32px;color:#788aa5}
.dg-fill{position:absolute;inset:0;clip-path:inset(0 calc(100% - var(--p,0%)) 0 0)}.dg-fill svg{color:var(--accent)}
.sh-digital .dg-meta{display:flex;justify-content:space-between;gap:10px;margin-top:2px;font-size:13px;line-height:17px;color:var(--soft);font-variant-numeric:tabular-nums}
.dg-meta [data-dg-label]{min-width:0}.dg-meta [data-dg-time]{white-space:nowrap}
.dg-apps{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px;margin-top:auto;padding-top:12px}
.sh-digital .dg-app{display:flex;align-items:center;justify-content:center;gap:7px;min-height:50px;padding:8px 6px;border-radius:16px;background:#fff;text-decoration:none;box-shadow:0 2px 8px rgba(20,50,110,.14)}
.dg-app i,.dg-notes i{display:grid;place-items:center;flex:none;width:44px;height:44px;border-radius:12px;background:var(--sun);color:var(--ink)}
.sh-digital .dg-app i{width:32px;height:32px;border-radius:9px}.dg-app i svg{width:21px;height:21px}
.dg-app-explore i,.dg-notes i.dg-t-blue{background:#9fd3ff}.dg-app-print i{background:#ff9f86}
.dg-app span{display:block}.dg-app b{display:block;font-size:15.5px;line-height:20px}.dg-app small{display:none;margin-top:1px;font-size:13px;line-height:16px;color:var(--soft)}
.sh-digital .dg-sheet{position:relative;margin-top:-24px;padding-top:30px;border-radius:26px 26px 0 0;background:var(--ground);box-shadow:0 -4px 14px rgba(20,50,110,.12);scroll-margin-top:86px}
.sh-digital .dg-walks{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;margin-top:22px}
.dg-walk{padding:16px 16px 6px}
.dg-head{display:flex;gap:14px;align-items:center}.sh-digital .dg-art{flex:none;width:76px;height:76px;border-radius:14px;object-fit:cover}
.dg-head{position:relative}.sh-digital .dg-head h3 a{display:block;text-wrap:balance}.dg-head h3 a::after{content:'';position:absolute;inset:0}
.sh-digital .dg-price{font-weight:700;font-size:19px;line-height:26px}
.sh-digital .dg-facts{margin-top:12px;font-size:15px;line-height:21px}
.sh-digital .dg-routes{margin-top:14px}.dg-routes li+li{margin-top:14px;padding-top:12px;border-top:1px dashed rgba(7,47,30,.22)}
.sh-digital .dg-leg{margin-bottom:8px;font-size:14px;line-height:18px;color:var(--soft)}.dg-leg b{color:var(--ink)}
.dg-line{position:relative;display:flex;justify-content:space-between;align-items:center;height:16px}
.dg-line::before{content:'';position:absolute;left:7px;right:7px;top:5px;height:6px;border-radius:3px;background:var(--line)}
.dg-line i{position:relative;width:8px;height:8px;border-radius:50%;background:#fff;box-shadow:0 0 0 1.5px var(--line)}
.dg-line i:first-child,.dg-line i:last-child{width:16px;height:16px;box-sizing:border-box;border:4px solid var(--line);box-shadow:none}
.dg-many i{width:6px;height:6px}.dg-many i:first-child,.dg-many i:last-child{width:14px;height:14px}
.sh-digital .dg-ends{display:flex;justify-content:space-between;gap:18px;margin-top:6px;font-weight:700;font-size:14px;line-height:18px}.dg-ends span{max-width:48%}.dg-ends span:last-child{text-align:right}
.dg-walk .dg-player,.dg-walk .dg-up{margin-top:14px;padding:10px 12px 9px 10px;border-radius:16px;background:#eef4fc}
.sh-digital .dg-up{display:flex;align-items:center;gap:12px;min-height:66px;font-weight:700;font-size:15px;line-height:20px;text-decoration:none}.dg-up i{display:grid;place-items:center;flex:none;width:50px;height:50px;border-radius:50%;background:var(--sun)}.dg-up span{text-wrap:balance}.dg-up:hover span{text-decoration:underline;text-underline-offset:4px}.sh-digital .dg-now{scroll-margin-top:105px}
.sh-digital .dg-more{display:flex;align-items:center;justify-content:center;gap:6px;min-height:48px;margin-top:4px;font-weight:700;font-size:16px;color:var(--accent);text-decoration:none}.dg-more:hover{text-decoration:underline;text-underline-offset:4px}
.dg-trio{display:grid;gap:12px;margin-top:16px;padding:20px 18px 20px;border-radius:22px;background:var(--sun);box-shadow:0 6px 16px rgba(110,90,0,.2)}
.dg-stack{display:flex}.sh-digital .dg-stack .dg-art{width:72px;height:72px;border:3px solid var(--sun);border-radius:50%}.dg-stack .dg-art+.dg-art{margin-left:-16px}
.sh-digital .dg-trio h3{font:400 30px/1.08 var(--head)}.sh-digital .dg-trio h3 a{position:relative;display:block}.dg-trio h3 a::after{content:'';position:absolute;inset:-9px 0}.sh-digital .dg-trio-words p{margin-top:6px;font-size:15.5px;line-height:22px}
.sh-digital .dg-trio-buy .dg-price{font-size:30px;line-height:36px}.sh-digital .dg-save{font-size:15px;line-height:21px}.dg-trio-buy .sh-go{display:flex;margin-top:12px}
.sh-digital .dg-after{margin-top:20px;font-size:15.5px;line-height:23px}.dg-after a,.sh-digital .dg-paper a,.sh-digital .dg-help a{font-weight:700;text-underline-offset:4px;text-decoration-thickness:2px}
.sh-digital .dg-links{display:grid;margin-top:18px;overflow:hidden;border-radius:16px;background:#fff;box-shadow:0 1px 2px rgba(20,50,110,.12)}.sh-digital .dg-links a{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:52px;padding:0 14px 0 16px;font-weight:700;font-size:16px;text-decoration:none}.dg-links a+a{border-top:1px solid #e3eaf4}.dg-links a:hover{text-decoration:underline;text-underline-offset:4px}.dg-links svg{flex:none;color:var(--accent)}
.sh-digital .dg-free{background:var(--sky2)}
.sh-digital .dg-notes{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin-top:20px}
.sh-digital .dg-notes a{display:grid;grid-template-columns:44px minmax(0,1fr);gap:2px 12px;align-items:start;padding:14px 14px 12px;border-radius:20px;background:rgba(255,255,255,.88);text-decoration:none;box-shadow:0 3px 10px rgba(20,50,110,.16)}
.dg-notes i{grid-row:span 2}.dg-notes i.dg-t-sun{background:var(--sun)}
.dg-note-words b{display:block;font-size:16.5px;line-height:21px}.dg-note-words>span{display:block;margin-top:2px;font-size:14.5px;line-height:20px;color:var(--soft)}
.sh-digital .dg-notes em{grid-column:2;justify-self:start;margin-top:6px;padding:2px 10px 3px;border-radius:20px;background:var(--ink);color:#fff;font:700 13px/18px 'Space Grotesk','Space Grotesk Fallback',sans-serif}
.dg-sofa{margin-top:22px;padding:18px 14px 14px;border-radius:24px;background:radial-gradient(120% 60% at 80% 0,#27407d,var(--night) 70%);color:#f1f5ff;box-shadow:0 6px 18px rgba(10,20,60,.22)}
.sh-digital .dg-sofa h3{font:400 30px/1.1 var(--head);color:var(--sun)}
.sh-digital .dg-videos{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;margin-top:14px}.sh-digital .dg-videos a{display:block;text-decoration:none}
.dg-screen{position:relative;display:block;aspect-ratio:16/9;overflow:hidden;border-radius:14px;background:#1c2c58}.dg-screen img{width:100%;height:100%;object-fit:cover}
.dg-screen-play{position:absolute;left:10px;bottom:10px;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.92);color:var(--night)}.dg-screen-play svg{width:14px;height:16px;margin-left:2px}
.dg-row-top{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.dg-row-top b{font-size:16.5px;line-height:21px;text-wrap:balance}.dg-row-top em{flex:none;font-style:normal;font-weight:700;font-size:16px}
.dg-videos .dg-row-top{margin-top:9px}.dg-videos .dg-row-top em{color:var(--sun)}
.dg-row-text{display:block;margin-top:3px;font-size:14.5px;line-height:20px;color:var(--soft)}.dg-sofa .dg-row-text{color:#c9d5f4}
.sh-digital .dg-sofa-note{margin-top:16px;padding-top:10px;border-top:1px solid rgba(255,255,255,.18);font-size:13.5px;line-height:19px;color:#c9d5f4}
.dg-group{margin-top:26px}
.sh-digital .dg-rows{margin-top:10px;overflow:hidden;border-radius:20px;background:#fff;box-shadow:0 1px 2px rgba(20,50,110,.1),0 6px 18px rgba(20,50,110,.1)}
.dg-rows li+li{border-top:1px solid #e3eaf4}.sh-digital .dg-rows a{display:flex;align-items:center;gap:13px;padding:12px 14px 12px 12px;text-decoration:none}
.sh-digital .dg-thumb{flex:none;width:72px;height:72px;border-radius:14px;object-fit:cover}.sh-digital .dg-draw{display:block;overflow:hidden}.dg-draw svg{display:block}.dg-row-words{flex:1;min-width:0}.dg-row-words .dg-row-top{flex-direction:column;align-items:flex-start;gap:1px}
.sh-digital .dg-print{background:#fff}
.dg-album{margin:14px 0 0}.sh-digital .dg-album h3{padding:12px 0 9px}.sh-digital .dg-album .dg-roll+h3{padding-top:30px}
.sh-digital .dg-roll{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 6px}
.dg-roll li{min-width:0}.sh-digital .dg-roll a{display:block;text-decoration:none}.sh-digital .dg-roll img{display:block;width:100%;height:auto;aspect-ratio:3/4;object-fit:cover;border-radius:8px;background:#e7edf5}
.dg-roll a>span{display:block;padding:4px 2px 0;text-align:center;font-weight:700;font-size:14px;line-height:18px;white-space:nowrap}
.dg-roll a>b{display:block;padding:0 1px;font-weight:500;font-size:13px;line-height:17px;text-align:center;text-wrap:balance}
.dg-roll a>span .sk-price{display:inline-block;width:34px;height:12px}

.sh-digital .dg-all{margin-top:16px}.dg-all .sh-go{display:flex;border-radius:14px}
.sh-digital .dg-sets{gap:12px;margin-top:8px}.dg-sets>li{width:min(80vw,320px)}.sh-digital .dg-sets a{display:block;text-decoration:none}
.dg-set-pic{display:block;aspect-ratio:4/3;margin-bottom:9px;overflow:hidden;border-radius:16px;background:#e7edf5}.sh-digital .dg-set-pic img{width:100%;height:100%;object-fit:cover;object-position:50% 64%}
.sh-digital .dg-crop-five img,.sh-digital .dg-crop-twelve img{object-position:50% 60%;transform:scale(1.08);transform-origin:50% 45%}.sh-digital .dg-crop-page img{object-position:50% 62%}
.dg-sets .dg-row-top b{text-wrap:balance}
.sh-digital .dg-paper{margin-top:18px;font-size:15.5px;line-height:23px}
.sh-digital .dg-reach{background:linear-gradient(var(--sky),var(--sky2))}
.sh-digital .dg-mails{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin-top:20px}
.dg-mail{padding:14px 16px 16px;border-radius:20px;background:rgba(255,255,255,.9);box-shadow:0 4px 12px rgba(20,50,110,.16)}
.sh-digital .dg-from{display:flex;align-items:center;gap:8px;font-size:13px;line-height:18px;color:var(--soft)}.dg-from i{display:grid;place-items:center;width:28px;height:28px;border-radius:8px;background:var(--accent);color:#fff}
.sh-digital .dg-mail h3{margin-top:9px}.sh-digital .dg-mail h3+p{margin-top:4px;font-size:15.5px;line-height:22px}
.sh-digital .dg-help{margin-top:10px;font-size:14.5px;line-height:20px}.dg-help a{display:inline-block;padding:12px 0;overflow-wrap:anywhere}
.dg-street{margin-top:26px;padding-top:18px;border-top:2px solid rgba(7,47,30,.2)}.sh-digital .dg-street p{max-width:34em;font-size:16px;line-height:23px}
.dg-street a{display:inline-flex;align-items:center;gap:6px;min-height:46px;font-weight:700;text-underline-offset:5px;text-decoration-thickness:2px}
.sh-digital .bw-proof-home{padding-top:14px}
.sh-digital .dg-calm{padding:24px 0 6px}.sh-digital .dg-calm p{display:flex;gap:12px;align-items:flex-start;max-width:34em;font-size:16px;line-height:23px}.dg-calm i{flex:none;color:var(--accent)}
.sh-digital .dg-bar{position:fixed;z-index:40;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));display:grid;grid-template-columns:40px minmax(0,1fr) 44px 44px;align-items:center;column-gap:10px;max-width:560px;margin:0 auto;padding:13px 8px 9px 12px;overflow:hidden;border-radius:18px;background:var(--night);color:#fff;box-shadow:0 6px 24px rgba(6,14,40,.4)}
.dg-bar::before,.dg-bar::after{content:'';position:absolute;left:20px;top:5px;height:3px;border-radius:2px}.dg-bar::before{right:20px;background:rgba(255,255,255,.18)}.dg-bar::after{width:calc((100% - 40px)*var(--f,0));background:var(--sun)}
.sh-digital .dg-bar img{width:40px;height:40px;border-radius:9px;object-fit:cover}
.sh-digital .dg-bar p{min-width:0}.dg-bar b,.dg-bar p span{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.dg-bar b{font-size:14px;line-height:18px;color:var(--sun)}.dg-bar p span{font-size:13px;line-height:17px;color:#c9d5f4;font-variant-numeric:tabular-nums}
.sh-digital .dg-bar .dg-play{width:44px;height:44px;box-shadow:none}
.sh-digital .dg-stop{flex:none;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;background:none;color:#c9d5f4;cursor:pointer}
.sh-digital .dg-bar button:focus-visible{outline-color:#fff}
.sh-digital .sh-faq{background:#fff}
@media(max-width:374px){.sh-digital .dg-hero .sh-lead{font-size:14.5px;line-height:20px}.dg-shot{flex-basis:96px}.sh-digital .dg-cap{font-size:13px;line-height:17px;padding:16px 10px 6px}.sh-digital .dg-title{font-size:16px}.sh-digital .dg-app{gap:6px;padding:8px 4px}.sh-digital .dg-app i{width:28px;height:28px}.dg-app b{font-size:14.5px}}
@media(max-width:740px) and (max-height:720px){
.sh-digital .dg-hero>.wrap{padding-top:8px}
.sh-digital .dg-hero .sh-h1{margin-top:5px;font-size:clamp(26px,7.6vw,32px)}
.sh-digital .dg-hero .sh-lead{margin-top:6px;font-size:14px;line-height:19px}
.sh-digital .dg-book-feature{margin-top:10px;padding:10px 12px;gap:12px}.dg-book-feature img{width:54px}
.dg-book-feature b{font-size:21px}.dg-shot{flex-basis:100px}
}
@media(prefers-reduced-motion:reduce){.sh-digital .dg-play{transition:none}}
@media(min-width:741px){
.sh-digital .dg-hero>.wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,min(440px,40%));grid-template-rows:auto 1fr;column-gap:clamp(28px,4vw,64px);align-items:start;padding-top:30px;padding-bottom:76px}
.sh-digital .dg-intro{grid-column:1;padding-top:8px}.sh-digital .dg-hero .sh-h1{margin-top:28px;font-size:clamp(38px,5vw,72px);line-height:1.04}.sh-digital .dg-hero .sh-lead{margin-top:18px;font-size:19px;line-height:29px}
.dg-now{grid-column:2;grid-row:1/span 2;align-self:stretch;min-height:470px;margin-top:0;border:7px solid #0c1630;border-radius:40px;box-shadow:0 2px 3px rgba(20,50,110,.24),0 14px 36px rgba(12,30,80,.2)}
.dg-shot{flex-basis:230px}.sh-digital .dg-cap{font-size:18px;line-height:26px;padding:32px 26px 14px}.dg-now-body{padding:18px 18px 24px}.sh-digital .dg-title{font-size:19px;line-height:25px}.sh-digital .dg-sub{margin-top:6px;font-size:15px;line-height:21px}.dg-now .dg-player{margin-top:18px}
.dg-apps{grid-column:1;grid-row:2;align-self:end;margin-top:20px;padding-top:0;gap:14px}.sh-digital .dg-app{flex-direction:column;align-items:flex-start;justify-content:flex-start;padding:18px 18px 16px;border-radius:22px;gap:12px}.sh-digital .dg-app:hover{transform:translateY(-3px)}.sh-digital .dg-app i{width:56px;height:56px;border-radius:15px}.dg-app i svg{width:28px;height:28px}.dg-app b{font-size:19px;line-height:25px}.dg-app small{display:block;font-size:15px;line-height:20px}
@media(max-height:820px){
.sh-digital .dg-hero>.wrap{padding-top:18px;padding-bottom:58px}.sh-digital .dg-intro{padding-top:0}
.sh-digital .dg-hero .sh-h1{margin-top:14px;font-size:clamp(36px,4.35vw,56px)}
.sh-digital .dg-hero .sh-lead{font-size:17px;line-height:24px;margin-top:12px}
.sh-digital .dg-book-feature{margin-top:14px;padding-block:12px}.dg-book-feature img{width:64px}
}
.sh-digital .dg-sheet{padding-top:70px;border-radius:40px 40px 0 0;scroll-margin-top:50px}.sh-digital .dg-now{scroll-margin-top:80px}
.sh-digital .dg-walks{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;margin-top:34px;align-items:start}
.dg-walk{display:flex;flex-direction:column;padding:24px 24px 10px}.sh-digital .dg-walk .dg-routes{margin-block:auto;padding-block:18px}.dg-walk .dg-player,.sh-digital .dg-walk .dg-up{margin-top:auto}.sh-digital .dg-art{width:96px;height:96px}.sh-digital .dg-head h3{font-size:22px}
.dg-trio{grid-template-columns:auto minmax(0,1fr) minmax(230px,auto);align-items:center;gap:30px;margin-top:24px;padding:30px}.sh-digital .dg-stack .dg-art{width:96px;height:96px}.sh-digital .dg-trio h3{font-size:40px}
.sh-digital .dg-free .wrap{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);column-gap:50px;align-items:center}.dg-free .sh-h2{align-self:end}.sh-digital .dg-free .sh-text{grid-column:1;align-self:start}.sh-digital .dg-notes{grid-column:2;grid-row:1/span 2;margin-top:0}
.sh-digital .dg-notes a{grid-template-columns:52px minmax(0,1fr) auto;align-items:center;gap:0 16px;padding:18px 20px}.dg-notes i{grid-row:auto;width:52px;height:52px}.sh-digital .dg-notes em{grid-column:3;justify-self:end;margin-top:0;font-size:14px}.sh-digital .dg-notes a:hover{background:#fff}
.dg-sofa{margin-top:32px;padding:30px 30px 24px;border-radius:32px}.sh-digital .dg-videos{grid-template-columns:repeat(3,minmax(0,1fr));gap:26px}
.sh-digital .dg-videos:has(>li:nth-child(4):last-child){grid-template-columns:repeat(2,minmax(0,1fr))}
.dg-groups{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 24px;align-items:start}
.sh-digital .dg-thumb{width:96px;height:96px}
.dg-album{margin:28px 0 0}.sh-digital .dg-album h3{padding:16px 0 10px}.sh-digital .dg-roll{grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}.sh-digital .dg-roll a:hover img{opacity:.88}
.dg-all{text-align:center}.sh-digital .dg-all .sh-go{display:inline-flex;min-width:320px}
.dg-print-more{margin-top:16px}.sh-digital .dg-sets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px;overflow:visible}.dg-sets>li{width:auto;min-width:0}.dg-set-group .sh-steps-nav{display:none}
.sh-digital .dg-mails{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;margin-top:30px}.dg-mail{padding:22px 24px 24px}
.dg-street{display:flex;justify-content:space-between;align-items:center;gap:30px;margin-top:34px}
.sh-digital .dg-bar{left:auto;right:20px;bottom:20px;width:420px}
}
@media(min-width:901px){
.dg-groups .dg-first{grid-row:span 2}.dg-groups .dg-book{grid-column:1/-1}
}
/* two walks in one card stand side by side, so the four cards are about as high as each other */
@media(min-width:1000px){
.sh-digital .dg-walks{align-items:stretch}.sh-digital .dg-walk .dg-routes{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:0 28px}.sh-digital .dg-walk .dg-routes li{margin-top:0;padding-top:0;border-top:0}
}
@media(min-width:741px) and (max-width:900px){.sh-digital .dg-free .wrap{display:block}.sh-digital .dg-free .dg-notes{margin-top:24px}.sh-digital .dg-videos li:first-child:nth-last-child(odd){grid-column:1/-1}.sh-digital .dg-videos{grid-template-columns:repeat(2,minmax(0,1fr))}.dg-groups{grid-template-columns:minmax(0,1fr)}.sh-digital .dg-sets{grid-template-columns:repeat(2,minmax(0,1fr))}.dg-trio{grid-template-columns:minmax(0,1fr)}.sh-digital .dg-roll{grid-template-columns:repeat(3,minmax(0,1fr))}}
`;

export const {seo,structured,page,bind}=shop({
 id:'digital',text:TEXT,css:CSS,jumps:['listen','explore','print'],
 items:k=>{const s=stock(k);return [...s.walks,s.trio,s.planner,...s.virtual,...s.guides,...s.missions,...s.newest,...s.popular,...s.sets,s.calendar].filter(Boolean);},
 body:k=>{
  const s=stock(k),t=k.t;
  return `${hero(k,s)}${listen(k,s)}${free(k,s)}${explore(k,s)}${print(k,s)}${reach(k)}${k.proof({press:false,guided:true})}<div class="dg-calm"><div class="wrap"><p><i>${svg(ICON.mail,24)}</i>${k.esc(t.calm)}</p></div></div>${k.faq()}${k.more()}${bar(k,s)}`;
 },
 start:(host,root,count)=>{
  P.count=count;
  root.addEventListener('click',event=>{
   const play=event.target.closest?.('[data-dg-play]');
   if(play){P.root=root;toggle(play.dataset.dgPlay,play.dataset.dgFrom);return;}
   if(event.target.closest?.('[data-dg-stop]')){P.root=root;stop();}
  });
 },
 paint:(host,root)=>{
  P.root=root;P.lost=0;
  apply();
 }
});
