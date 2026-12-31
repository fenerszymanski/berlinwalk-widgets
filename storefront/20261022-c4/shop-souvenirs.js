// The Souvenirs shop (26 Dec 2026, Yusuf: every category as a shop of its own, "Hepsini kur ve canlıya al").
// One idea: the lit window of a Späti at night, and then the inside of that shop. Mugs stand on shelves, tote bags hang on hooks.
// Product names, prices, links and the shipping line come from the catalogue through the frame (shop-kit.js). Only the words around them live here.
// The frame under the same address the first try used; a second try (startup-retry) asks for it anew, so a lost frame does not stay lost.
const again=new URL(import.meta.url).searchParams.get('startup-retry'),{shop,recall,remember,CHEVRON,shopUrl,SITE}=await import('./shop-kit.js?v=home-20261227-v1'+(again?'&startup-retry='+again:''));

const DIR='shop-souvenirs-20261226/';
const WALL_CALENDAR='pr-berlin-2027-wall-calendar';
const CALENDAR_UNTIL='2027-02-01';   // the calendar leaves the shop on this day, Berlin time
const UNDER=2500;                    // the "every mug is under" sentence stays only while this is true
const MUG_EU_CENTS=490;              // store terms of 24 Dec 2026: mugs to the other EU countries, per order
const money=(cents,de,digits=2)=>new Intl.NumberFormat(de?'de-DE':'en-IE',{style:'currency',currency:'EUR',minimumFractionDigits:digits,maximumFractionDigits:digits}).format(cents/100);

// Mugs with prepared pictures of their own, one file per product id: handle left, front, handle right and the whole print laid flat.
// A mug that is not on this list shows its catalogue picture and gets no turn button (a mug without one is better than one that looks broken).
const TURNING=['mug-kotti','mug-mauerpark','mug-wannsee','mug-gaerten-der-welt','mug-brandenburg-gate','mug-tiergarten','mug-berlin-city-ubahn','mug-berlin-city-sbahn','mug-berlin-bei-nacht','mug-berliner-wochenmarkt','mug-landwehrkanal','mug-berlin-1928-heute','mug-berliner-tueren',
 'mug-zurueckbleiben-alexanderplatz','mug-zurueckbleiben-wittenbergplatz','mug-zurueckbleiben-kleistpark','mug-tempelhofer-feld-gegenwind'];
// Two complementary sides and one flat preview from each approved print.
const NEIGHBOURS=new Set(["mug-berlin-zu-verschenken-cat", "mug-berlin-spaeti-fox", "mug-berlin-balcony-neighbours", "mug-berlin-fotoautomat-raccoon", "mug-berlin-m10-pigeon", "mug-berlin-canal-swans", "mug-berlin-schrippe-sparrow", "mug-berlin-teufelssee-picnic", "mug-berlin-cherry-blossom-birds", "mug-berlin-juten-morjen-bear", "mug-berlin-nur-eine-station", "mug-berlin-hinterhofkino", "mug-berlin-ab-hier-zu-zweit", "mug-berlin-kocht", "mug-berlin-4-og-ohne-aufzug"]);
const CUT=new Set(TURNING);
// Big letters go round these three: the front shows the whole word, so they stand with the front to the visitor.
const FRONT=new Set(['mug-kotti','mug-berlin-city-sbahn','mug-berlin-city-ubahn']);
// The product pages of these say dishwasher and microwave safe. The others say nothing about it.
const SAFE=new Set(['mug-zurueckbleiben-alexanderplatz','mug-zurueckbleiben-wittenbergplatz','mug-zurueckbleiben-kleistpark','mug-tempelhofer-feld-gegenwind']);
// The shelves of the mug wall, in an order that keeps the colours apart. A new mug goes on the first shelf by itself.
const SHELVES=[
 ['trains',['mug-kotti','mug-berlin-city-sbahn','mug-zurueckbleiben-alexanderplatz','mug-berlin-city-ubahn','mug-zurueckbleiben-kleistpark','mug-zurueckbleiben-wittenbergplatz']],
 ['open',['mug-tempelhofer-feld-gegenwind','mug-gaerten-der-welt','mug-wannsee','mug-mauerpark','mug-landwehrkanal','mug-tiergarten']],
 ['town',['mug-berliner-tueren','mug-berlin-bei-nacht','mug-brandenburg-gate','mug-berliner-wochenmarkt','mug-berlin-1928-heute']]
];
const BAGS=['tote-berlin-in-pink','tote-tempelhofer-feld','tote-ein-bund-berlin','tote-zurueckbleiben-drei-punkte','tote-spaeti-nur-kurz','tote-berlin-368-m','tote-museumsinsel','tote-berlin-0417','tote-ringbahn-in-or-out-red','tote-zwischen-den-steinen','tote-fundstuecke-vom-boxi','tote-feierabend-am-kanal','tote-rundlauf-im-park','tote-zurueckbleiben-bitte','tote-brandenburger-tor'];
const BAG_CUT=new Set(BAGS),TWO_COLOURS='tote-zurueckbleiben-bitte';
const WINDOW_MUGS=['mug-gaerten-der-welt','mug-tempelhofer-feld-gegenwind','mug-berlin-1928-heute','mug-berlin-city-ubahn'];
const WINDOW_BAGS=['tote-berlin-in-pink','tote-ringbahn-in-or-out-red','tote-fundstuecke-vom-boxi','tote-tempelhofer-feld'];
const PHOTO=['tote-feierabend-am-kanal','who-kanal.webp'];
// The price tags in the window are small: these are called by a short name there. Everywhere else the catalogue name is used.
const TAG={'mug-tempelhofer-feld-gegenwind':'Tempelhof','mug-berlin-1928-heute':'1928','mug-berlin-city-ubahn':'U-Bahn','tote-ringbahn-in-or-out-red':'Ringbahn','tote-fundstuecke-vom-boxi':'Boxi','tote-tempelhofer-feld':'Tempelhof'};
// The pairs of the sets section in the order it shows them (mug pairs first). Used to hold the section's room while the live prices load.
const PAIRS=[['alex-wittenberg','mugs','alexanderplatz','wittenbergplatz'],['wittenberg-kleistpark','mugs','wittenbergplatz','kleistpark'],['alex-kleistpark','mugs','alexanderplatz','kleistpark'],['kleistpark','poster-mug','kleistpark'],['alexanderplatz','poster-mug','alexanderplatz'],['wittenbergplatz','poster-mug','wittenbergplatz']];
const NOTES=[['train',['mug-berlin-city-sbahn','tote-ringbahn-in-or-out-red']],['away',['mug-kotti','tote-berlin-in-pink']],['you',['tote-fundstuecke-vom-boxi','mug-berliner-wochenmarkt']]];

const TEXT={
 en:{
  title:['Berlin','souvenirs'],
  lead:'Mugs and tote bags with my own Berlin designs.',under:x=>`Every mug is under ${x}.`,
  inWindow:'In the window',mugs:'Mugs',totes:'Tote bags',designs:n=>n===1?'1 design':n+' designs',
  mugsH:['Berlin mugs','on the shelf'],mugsText:'Look for the place you know. Most mugs carry a picture that goes round, so turn one before you decide.',mugsList:'All Berlin mugs as a list',
  shelf:{new:'Just put on the shelf',trains:'Stations and trains',open:'Out in the open',town:'Streets and sights'},
  side:(i,n)=>`Side ${i} of ${n}`,racks:['Tote bags, first rail','Tote bags, second rail'],toteAlt:(n,c)=>`${n} tote bag, ${c}`,tones:{natural:'natural',black:'black'},
  turn:'Turn it',unroll:'Unroll it',rollUp:'Roll it up',view:(n,i,all)=>`${n}, view ${i} of ${all}`,
  safe:'Dishwasher and microwave safe',
  note:{
   'mug-kotti':'Yellow U-Bahn on the steel viaduct.',
   'mug-berlin-city-sbahn':'S-Bahn under a red sun, Reichstag behind.',
   'mug-zurueckbleiben-alexanderplatz':'Turquoise tiles of the station.',
   'mug-berlin-city-ubahn':'The U-Bahn crossing Oberbaumbrücke.',
   'mug-zurueckbleiben-kleistpark':'Cream tiles with a golden band.',
   'mug-zurueckbleiben-wittenbergplatz':'Deep green tiles of the station.',
   'mug-tempelhofer-feld-gegenwind':'Kite and windsock on the old runway.',
   'mug-gaerten-der-welt':'Blossom and a pavilion in Marzahn.',
   'mug-wannsee':'A sailboat and a small red buoy.',
   'mug-mauerpark':'Karaoke in the circle at Mauerpark.',
   'mug-landwehrkanal':'Steps under a willow by the canal.',
   'mug-tiergarten':'A winding path and an empty bench.',
   'mug-berliner-tueren':'Two dark red doors into a courtyard.',
   'mug-berlin-bei-nacht':'Lit windows on wet cobbles.',
   'mug-brandenburg-gate':'The gate in red, a low sun behind.',
   'mug-berliner-wochenmarkt':'A market stall under striped awnings.',
   'mug-berlin-1928-heute':'One imagined corner, 1928 and today.'
  },
  bagsH:['Tote bags','on the hooks'],bagsText:'Cotton in natural or black, printed front and back. 38 × 42 cm with long handles, big enough for the Sunday market.',bagsList:'All Berlin tote bags as a list',
  natural:'Natural',black:'Black',colour:'Colour',
  inBag:['What goes in','38 × 42 cm, handles 67 cm long, about 10 litres.'],
  photoAlt:n=>`Two people by a canal, one carries the ${n}`,
  setsH:['Two that','belong together'],setsText:'Add both items in the formats shown. Check your saving in the cart.',setHead:{mugs:(a,b)=>`${a} and ${b}`,'poster-mug':a=>`${a}: poster and mug`},mugFormat:'Mug · 325 ml',posterFormat:'Poster · 30 × 40 cm',save:x=>'Save '+x,plus:'and',instead:'instead of',
  calH:['A wall calendar','for 2027'],calText:'One Berlin district for every month, from Mitte in January to Reinickendorf in December.',
  calFacts:['A3, 29.7 × 42 cm, portrait','Cover and 12 month pages, wire binding with a hanger','Weeks start on Monday, with week numbers','Berlin public holidays and school holidays 2027'],calGo:'See the calendar',calAlt:'Cover of the Berlin 2027 wall calendar',calMonths:'The twelve month pages, one district each',
  whoH:['Who gets','which one?'],
  who:{
   train:['The colleague with train stories','They walk in every morning with news from the Ringbahn. Something for the desk, or for the way home.'],
   away:['The friend who moved away','They live somewhere else now and still say “Kotti” as if they were heading there tonight. Send them their corner.'],
   you:['You, after Sunday at Boxi','Flea market, both hands full, no bag. Take one for next Sunday and a mug for the coffee afterwards.']
  },
  elseH:'Someone else in mind?',gift:'Open the gift guide',personal:'Put their address on it: the Personalised shop',
  factsH:['What you','are getting'],
  receipt:[
   ['Mugs',['White ceramic, 325 ml','Most have a coloured handle and inside. Alexanderplatz and Wittenbergplatz have white ones.','Printed to order by Gelato','Rinse before first use. Handle hot drinks carefully and avoid sudden temperature changes.','Delivery, production included: Germany 4 to 6 working days, most of the EU and the US 4 to 10',`Free shipping to Germany and the US, ${money(MUG_EU_CENTS,false)} per order to other EU countries`]],
   ['Tote bags',['100% cotton, 310 to 400 g/m²','38 × 42 cm, 67 cm handles, about 10 litres','Printed front and back, made to order by Gelato','Hand wash lukewarm. Do not iron directly on the print.','Delivery, production included: Germany 5 to 10 working days, US 3 to 14, other EU countries 3 to 21','Free shipping to Germany, the EU and the US']]
  ],
  receiptEnd:'No German VAT charged (§ 19 UStG)',
  seoTitle:'Berlin Souvenirs: Mugs and Tote Bags | Walk of Berlin',
  seoText:"Berlin souvenirs designed in Berlin: ceramic mugs and cotton tote bags with local sayings, stations and places. Made to order, free shipping in Germany."
 },
 de:{
  title:['Souvenirs','aus Berlin'],
  lead:'Tassen und Stoffbeutel mit meinen eigenen Berlin-Motiven.',under:x=>`Jede Tasse kostet unter ${x}.`,
  inWindow:'Im Schaufenster',mugs:'Tassen',totes:'Stoffbeutel',designs:n=>n===1?'1 Motiv':n+' Motive',
  mugsH:['Berliner Tassen','im Regal'],mugsText:'Such den Ort, den du kennst. Bei den meisten läuft das Bild um die Tasse herum: Dreh sie, bevor du dich entscheidest.',mugsList:'Alle Berlin-Tassen als Liste',
  shelf:{new:'Neu im Regal',trains:'Bahnhöfe und Züge',open:'Draußen',town:'Straßen und Wahrzeichen'},
  side:(i,n)=>`Seite ${i} von ${n}`,racks:['Stoffbeutel, erste Stange','Stoffbeutel, zweite Stange'],toteAlt:(n,c)=>`Stoffbeutel ${n}, ${c}`,tones:{natural:'Natur',black:'Schwarz'},
  turn:'Drehen',unroll:'Ausrollen',rollUp:'Aufrollen',view:(n,i,all)=>`${n}, Ansicht ${i} von ${all}`,
  safe:'Für Spülmaschine und Mikrowelle geeignet',
  note:{
   'mug-kotti':'Gelbe U-Bahn auf dem Viadukt.',
   'mug-berlin-city-sbahn':'S-Bahn unter roter Sonne, Reichstag dahinter.',
   'mug-zurueckbleiben-alexanderplatz':'Die türkisen Fliesen des Bahnhofs.',
   'mug-berlin-city-ubahn':'Die U-Bahn auf der Oberbaumbrücke.',
   'mug-zurueckbleiben-kleistpark':'Helle Fliesen mit goldenem Band.',
   'mug-zurueckbleiben-wittenbergplatz':'Die grünen Fliesen des Bahnhofs.',
   'mug-tempelhofer-feld-gegenwind':'Drachen und Windsack auf der Startbahn.',
   'mug-gaerten-der-welt':'Blüten und ein Pavillon in Marzahn.',
   'mug-wannsee':'Ein Segelboot und eine rote Boje.',
   'mug-mauerpark':'Karaoke im Mauerpark.',
   'mug-landwehrkanal':'Stufen unter der Weide am Kanal.',
   'mug-tiergarten':'Ein Weg und eine leere Bank.',
   'mug-berliner-tueren':'Zwei dunkelrote Türen zum Hof.',
   'mug-berlin-bei-nacht':'Helle Fenster auf nassem Pflaster.',
   'mug-brandenburg-gate':'Das Tor in Rot, die Sonne tief dahinter.',
   'mug-berliner-wochenmarkt':'Ein Marktstand unter Streifenmarkisen.',
   'mug-berlin-1928-heute':'Eine erdachte Ecke, 1928 und heute.'
  },
  bagsH:['Stoffbeutel','am Haken'],bagsText:'Baumwolle in Natur oder Schwarz, vorne und hinten bedruckt. 38 × 42 cm mit langen Henkeln, groß genug für den Wochenmarkt.',bagsList:'Alle Berlin-Stoffbeutel als Liste',
  natural:'Natur',black:'Schwarz',colour:'Farbe',
  inBag:['Was reinpasst','38 × 42 cm, 67 cm lange Henkel, etwa 10 Liter.'],
  photoAlt:n=>`Zwei Menschen am Kanal, eine Person trägt den Stoffbeutel „${n.replace(/\s*·.*$/,'')}“`,
  setsH:['Zwei, die','zusammengehören'],setsText:'Lege beide Artikel in den gezeigten Varianten in den Warenkorb. Dort siehst du die Ersparnis.',setHead:{mugs:(a,b)=>`${a} und ${b}`,'poster-mug':a=>`${a}: Poster und Tasse`},mugFormat:'Tasse · 325 ml',posterFormat:'Poster · 30 × 40 cm',save:x=>x+' sparen',plus:'und',instead:'statt',
  calH:['Ein Wandkalender','für 2027'],calText:'Jeden Monat ein Berliner Bezirk, von Mitte im Januar bis Reinickendorf im Dezember.',
  calFacts:['A3, 29,7 × 42 cm, Hochformat','Deckblatt und 12 Monatsblätter, Drahtbindung mit Aufhänger','Wochen ab Montag, mit Kalenderwochen','Berliner Feiertage und Schulferien 2027'],calGo:'Kalender ansehen',calAlt:'Deckblatt des Berliner Wandkalenders 2027',calMonths:'Die zwölf Monatsblätter, je ein Bezirk',
  whoH:['Wer bekommt','was?'],
  who:{
   train:['Für die Kollegin mit den Bahngeschichten','Sie kommt jeden Morgen mit Neuigkeiten von der Ringbahn rein. Etwas für den Schreibtisch oder für den Heimweg.'],
   away:['Für den Freund, der weggezogen ist','Er wohnt jetzt woanders und sagt noch immer „Kotti“, als wäre er heute Abend dort. Schick ihm seine Ecke.'],
   you:['Für dich, nach dem Sonntag am Boxi','Flohmarkt, beide Hände voll, kein Beutel. Nimm einen für nächsten Sonntag und eine Tasse für den Kaffee danach.']
  },
  elseH:'Du denkst an jemand anderen?',gift:'Zum Geschenkefinder',personal:'Mit der Adresse drauf: zum Shop für Personalisiertes',
  factsH:['Was du','bekommst'],
  receipt:[
   ['Tassen',['Weiße Keramik, 325 ml','Henkel und Innenseite sind meist farbig, bei Alexanderplatz und Wittenbergplatz weiß.','Auf Bestellung gedruckt von Gelato','Vor dem ersten Gebrauch ausspülen. Vorsicht bei heißen Getränken, und plötzliche Temperaturwechsel vermeiden.','Lieferung samt Herstellung: Deutschland 4 bis 6 Werktage, die meisten EU-Länder und die USA 4 bis 10',`Kostenloser Versand nach Deutschland und in die USA, ${money(MUG_EU_CENTS,true)} pro Bestellung in die übrige EU`]],
   ['Stoffbeutel',['100 % Baumwolle, 310 bis 400 g/m²','38 × 42 cm, 67 cm lange Henkel, etwa 10 Liter','Vorne und hinten bedruckt, auf Bestellung bei Gelato gefertigt','Lauwarm von Hand waschen. Nicht direkt auf dem Druck bügeln.','Lieferung samt Herstellung: Deutschland 5 bis 10 Werktage, USA 3 bis 14, übrige EU-Länder 3 bis 21','Kostenloser Versand nach Deutschland, in die EU und in die USA']]
  ],
  receiptEnd:'Umsatzsteuerfrei nach § 19 UStG',
  seoTitle:'Berlin Souvenirs: Tassen und Beutel | Walk of Berlin',
  seoText:"Berlin-Souvenirs, in Berlin entworfen: Keramiktassen und Stoffbeutel mit Sprüchen, Bahnhöfen und Orten. Auf Bestellung, Versand in Deutschland kostenlos."
 }
};

// The questions. Which mugs may go in the dishwasher and whether the calendar is still sold come from the catalogue.
const joined=(list,and)=>list.length<2?list.join(''):list.slice(0,-1).join(', ')+' '+and+' '+list.at(-1);
function questions(de,view,find){
 const marked=[...NEIGHBOURS].some(id=>find(id));
 const safe=[...SAFE].map(find).filter(Boolean).map(p=>shortName(view(p).name).split('. '));
 const series=safe.find(n=>n.length>1)?.[0],stations=safe.filter(n=>n.length>1).map(n=>n[1]),others=safe.filter(n=>n.length<2).map(n=>n[0]);
 const mug=joined([...(stations.length?[de?`die Tassen „${series}“ für ${joined(stations,'und')}`:`the ${series} mugs for ${joined(stations,'and')}`]:[]),...others.map(n=>de?`die Tasse ${n}`:`the ${n} mug`)],de?'und':'and');
 const who=mug.charAt(0).toUpperCase()+mug.slice(1),calendar=calendarDay()<CALENDAR_UNTIL&&find(WALL_CALENDAR),fee=money(MUG_EU_CENTS,de);
 return de?[
  ...(marked?[['Welche Tassen dürfen in die Spülmaschine?', 'Unter den geeigneten Tassen steht „Für Spülmaschine und Mikrowelle geeignet“. Alle anderen Tassen spülst du bitte von Hand.']]:safe.length?[['Welche Tassen dürfen in die Spülmaschine?',`${who} ${safe.length>1?'sind':'ist'} für Spülmaschine und Mikrowelle geeignet. Die anderen Tassen spülst du bitte von Hand.`]]:[]),
  ['Wie groß sind Tassen und Beutel?','Jede Tasse fasst 325 ml. Jeder Stoffbeutel misst 38 × 42 cm, hat 67 cm lange Henkel und fasst etwa 10 Liter.'],
  ['Was kostet der Versand?',`Tassen gehen kostenlos nach Deutschland und in die USA. In die übrige EU kostet es ${fee} pro Bestellung, egal wie viele Tassen du nimmst. Stoffbeutel gehen kostenlos nach Deutschland, in die EU und in die USA.${calendar?' Den Kalender versende ich kostenlos nach Deutschland, in die EU und in die USA.':''}`],
  ['Wann kommt es an?','Alles entsteht erst nach deiner Bestellung. In Deutschland sind Tassen samt Herstellung in etwa 4 bis 6 Werktagen da, Stoffbeutel in 5 bis 10. In anderen Ländern kann es länger dauern. Auf der Produktseite siehst du deine Daten vor dem Bezahlen.'],
  ['Kann ich es zurückschicken?','Ja. Als Verbraucher hast du ab Erhalt 14 Tage Widerrufsrecht, auch bei Stücken, die erst für deine Bestellung gedruckt werden. Wenn du es dir einfach anders überlegst, zahlst du die Rücksendung. Kommt es beschädigt oder fehlerhaft an, schützt dich das EU-Verbraucherrecht.']
 ]:[
  ...(marked?[['Which mugs can go in the dishwasher?', 'Look for “Dishwasher and microwave safe” under the mug on the shelf. Please wash the other mugs by hand.']]:safe.length?[['Which mugs can go in the dishwasher?',`${who} ${safe.length>1?'are':'is'} dishwasher and microwave safe. Please wash the other mugs by hand.`]]:[]),
  ['How big are the mugs and the bags?','Each mug holds 325 ml. Each tote bag measures 38 × 42 cm, has handles 67 cm long and holds about 10 litres.'],
  ['What does shipping cost?',`Mugs ship free to Germany and the US. To other EU countries it is ${fee} per order, however many mugs you take. Tote bags ship free to Germany, the EU and the US.${calendar?' The calendar ships free to Germany, the EU and the US.':''}`],
  ['When will it arrive?','Everything is made after you order. With production included, Germany gets mugs in an estimated 4 to 6 working days and tote bags in 5 to 10. Other countries can take longer. The product page shows your own dates before you pay.'],
  ['Can I send it back?','Yes. As a consumer you have a 14-day right of withdrawal from the day it arrives, also for pieces printed to your order. If you simply change your mind, you pay the return postage. If it arrives damaged or misprinted, EU consumer law covers you.']
 ];
}

// State a visitor made. The page is drawn again after a few seconds and again with the live prices, so it lives here;
// Back from a product loads the page anew, so it is also kept by the frame (recall/remember).
const turned={},colour={},VIEWS=new Map();

const calendarDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const calendarOf=k=>calendarDay()<CALENDAR_UNTIL?k.find(WALL_CALENDAR):null;
// "Kotti Berlin Ceramic Mug - 325 ml (11 oz)" reads "Kotti" on a price tag: the kind is said by the shelf it stands on.
export const shortName=name=>String(name??'').replace(/\s*[-,]\s*325\s?ml.*$/i,'').replace(/(?:,?\s+Berliner|\s+Berlin)?\s+(?:Ceramic Mug|Keramiktasse)$/,'').replace(/\s*·?\s*Premium[ -](?:Tote Bag|Stoffbeutel|Stofftasche)$/,'').replace(/\.$/,'').trim();
const tagName=(k,p)=>k.esc(shortName(k.view(p).name));
const inOrder=(list,ids)=>[...list.filter(p=>!ids.includes(p.id)),...ids.map(id=>list.find(p=>p.id===id)).filter(Boolean)];
const pick=(list,ids,n)=>[...ids.map(id=>list.find(p=>p.id===id)).filter(Boolean),...list.filter(p=>!ids.includes(p.id))].slice(0,n);
const altOf=(k,p)=>k.view(p).alt||k.view(p).name;

// What a bag's picture shows, in a few words (the catalogue's own picture text is about production and too long to hear).
function toteAlt(k,p,black){
 const worn=black||(p.id!==TWO_COLOURS&&(k.view(p).apparelMedia||p.apparelMedia)?.defaultColor==='Black');
 return k.t.toteAlt(shortName(k.view(p).name),k.t.tones[worn?'black':'natural']);
}
// The standing picture of a mug or the hanging picture of a bag: its own cut-out file, or the catalogue picture for a new product.
// In the window a bag hangs with its loops drawn up short (files win-*), so the bag itself can be large.
function still(k,p,{eager=false,alt,black=false,inWindow=false,sizes}={}){
 const id=p.id,words=alt??(id.startsWith('tote-')?toteAlt(k,p,black):altOf(k,p));
 if(NEIGHBOURS.has(id))return k.photo(DIR+id+'.webp',{w:650,h:650,alt:words,eager,cls:'pair'});
 if(CUT.has(id))return k.photo(DIR+id+(FRONT.has(id)?'-front':'')+'.webp',{w:376,h:330,alt:words,eager});
 if(BAG_CUT.has(id))return k.photo(DIR+(inWindow?'win-':'')+id+(black?'-black':'')+'.webp',{w:255,h:inWindow?344:480,alt:words,eager});
 return k.pic(p,{alt:words,eager,cls:'so-raw',sizes});
}
// The sides of a mug, in the order a hand turns it: handle left, front, handle right, then the whole print laid flat.
function views(k,p){
 if(NEIGHBOURS.has(p.id))return ['','-right','-print'].map((x,i)=>({src:k.asset('assets/'+DIR+p.id+x+'.webp'),kind:i===2?'flat':'pair',flat:i===2}));
 return TURNING.includes(p.id)?(FRONT.has(p.id)?['-front','-right','','-print']:['','-front','-right','-print']).map((x,i)=>({src:k.asset('assets/'+DIR+p.id+x+'.webp'),kind:i===3?'flat':'',flat:i===3})):[];
}
const turnLabel=(t,list,i)=>i===list.length-1?t.rollUp:list[i+1].flat?t.unroll:t.turn;
const TURN_ICON='<svg width="20" height="18" viewBox="0 0 20 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 8c0-3 3.2-5 7-5s7 2 7 5-3.2 5-7 5c-1 0-2-.1-2.8-.4"/><path d="M10 9.800 6.800 12.600 9.600 15.800"/></svg>';

function mug(k,p,i){
 const {t,esc}=k,list=views(k,p),at=list.length?(turned[p.id]||0)%list.length:0,name=shortName(k.view(p).name);
 VIEWS.set(p.id,list);
 const now=list[at],picture=at&&now?`<img class="${now.kind?'so-'+now.kind:''}" src="${esc(now.src)}" width="376" height="330" alt="${esc(t.view(name,at+1,list.length))}" loading="lazy" decoding="async">`:still(k,p,{sizes:'(max-width:740px) 46vw, 190px'});
 return `<li class="so-mug" data-so-mug="${esc(p.id)}"><a class="so-stand" href="${k.url(p)}" data-sh-go="mug" tabindex="-1" aria-hidden="true">${picture}</a><div class="so-ledge"></div>
  <a class="so-tag so-c${i%3}" href="${k.url(p)}" data-sh-go="mug-tag"><span class="so-name">${tagName(k,p)}</span><b class="so-price">${k.price(p)}</b>${k.ship(p)}</a>
  ${t.note[p.id]?`<p class="so-note">${esc(t.note[p.id])}</p>`:''}${(SAFE.has(p.id)||NEIGHBOURS.has(p.id))?`<p class="so-safe">${esc(t.safe)}</p>`:''}
  ${list.length>1?`<div class="so-turnrow"><button type="button" class="so-turn" data-so-turn="${esc(p.id)}" aria-label="${esc(turnLabel(t,list,at)+': '+t.view(name,at+1,list.length))}">${TURN_ICON}<span>${esc(turnLabel(t,list,at))}</span></button><span class="so-dots" role="img" aria-label="${esc(t.side(at+1,list.length))}">${list.map((v,n)=>`<i${n===at?' class="on"':''}></i>`).join('')}</span></div>`:''}
 </li>`;
}
function mugWall(k){
 const all=k.shelf('mugs');if(!all.length)return '';
 const {t,esc}=k,placed=new Set(SHELVES.flatMap(s=>s[1]));
 const rows=[['new',all.filter(p=>!placed.has(p.id))],...SHELVES.map(([key,ids])=>[key,ids.map(id=>all.find(p=>p.id===id)).filter(Boolean)])].filter(r=>r[1].length);
 let n=0;
 return `<section class="sh-part so-inside" id="sh-mugs" aria-labelledby="sh-mugs-t"><div class="wrap">${k.h2(t.mugsH,'mugs')}<p class="sh-text">${esc(t.mugsText)}</p>
  ${rows.map(([key,list])=>`<div class="so-unit" data-so-shelf="${key}" data-so-n="${list.length}"><div class="so-signrow"><h3 class="so-sign">${esc(t.shelf[key])}</h3><span>${esc(t.designs(list.length))}</span></div>${k.rail('mugs-'+key,list.map(p=>mug(k,p,n++)).join(''),t.shelf[key],'so-wall')}</div>`).join('')}
  <p class="so-more"><a href="${k.href(SITE+'/category/berlin-mugs')}" data-sh-go="list-mugs">${esc(t.mugsList)}</a></p></div></section>`;
}

const PEG='<svg class="so-peg" width="34" height="40" viewBox="0 0 34 40" aria-hidden="true" focusable="false"><circle cx="17" cy="9" r="8" fill="#22302c"/><circle cx="17" cy="9" r="3.200" fill="#8a9a94"/><path d="M17 14v13c0 6 9 6 9 0" fill="none" stroke="#22302c" stroke-width="4.500" stroke-linecap="round"/></svg>';
function bag(k,p,i){
 const {t,esc}=k,two=p.id===TWO_COLOURS,black=two&&colour[p.id]==='black';
 return `<li class="so-bag" data-so-bag="${esc(p.id)}">${PEG}<a class="so-hang" href="${k.url(p)}" data-sh-go="tote" tabindex="-1" aria-hidden="true">${still(k,p,{black,sizes:'(max-width:740px) 42vw, 200px'})}</a>
  <a class="so-tag so-c${(i+1)%3}" href="${k.url(p)}" data-sh-go="tote-tag"><span class="so-name">${tagName(k,p)}</span><b class="so-price">${k.price(p)}</b>${k.ship(p)}</a>
  ${two?`<div class="so-colours" role="group" aria-label="${esc(t.colour)}">${['natural','black'].map(c=>`<button type="button" data-so-colour="${c}" data-so-of="${esc(p.id)}" aria-pressed="${(black?'black':'natural')===c}" aria-label="${esc(t[c])}" title="${esc(t[c])}"><i class="so-swatch-${c}"></i></button>`).join('')}</div>`:''}
 </li>`;
}
function bagWall(k){
 const all=k.shelf('totes');if(!all.length)return '';
 const {t,esc}=k,list=inOrder(all,BAGS),photo=all.find(p=>p.id===PHOTO[0]);
 const items=list.map((p,i)=>bag(k,p,i));
 if(list.length%3)items.push(`<li class="so-card"><p><b>${esc(t.inBag[0])}</b>${esc(t.inBag[1])}</p></li>`);
 const half=Math.ceil(items.length/2);
 return `<section class="sh-part so-pegs" id="sh-bags" aria-labelledby="sh-bags-t"><div class="wrap"><div class="so-pegs-head"><div>${k.h2(t.bagsH,'bags')}<p class="sh-text">${esc(t.bagsText)}</p></div>
  ${photo?`<a class="so-polaroid" href="${k.url(photo)}" data-sh-go="tote-photo">${k.photo(DIR+PHOTO[1],{w:640,h:640,alt:t.photoAlt(k.view(photo).name)})}<span>${tagName(k,photo)}</span></a>`:''}</div>
  <div class="so-racks">${[items.slice(0,half),items.slice(half)].filter(r=>r.length).map((r,i)=>k.rail('bags-'+(i+1),r.join(''),t.racks[i],'so-rack')).join('')}</div>
  <p class="so-more"><a href="${k.href(SITE+'/category/berlin-tote-bags')}" data-sh-go="list-totes">${esc(t.bagsList)}</a></p></div></section>`;
}

const PLUS='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M12 4v16M4 12h16"/></svg>';
const STATION={alexanderplatz:'Alexanderplatz',wittenbergplatz:'Wittenbergplatz',kleistpark:'Kleistpark'};
function setPiece(k,row){
 const {t,esc}=k,p=k.find(row.id)||row,isMug=row.id.startsWith('mug-'),station=STATION[row.id.split('-').at(-1)]||shortName(k.view(p).name);
 return `<a class="so-piece${isMug?' so-piece-mug':' so-piece-poster'}" href="${k.url(p)}" data-sh-go="set-piece">${isMug?still(k,p,{sizes:'140px'}):k.pic(p,{sizes:'120px'})}<span><b>${esc(station)}</b>${esc(isMug?t.mugFormat:t.posterFormat)}</span></a>`;
}
// While the live prices load there are no sets yet: the same cards are drawn with their prices unseen, so nothing below moves later.
function pendingSets(k){
 if(k.ready&&k.host.catalogue&&!k.skeleton)return [];
 return PAIRS.map(([key,kind,one,two])=>{
  const a=k.find('mug-zurueckbleiben-'+one),b=k.find(kind==='mugs'?'mug-zurueckbleiben-'+two:'pr-zurueckbleiben-'+one);
  if(!a||!b)return null;
  const sum=(a.priceCents||0)+(b.priceCents||0);
  return {key,kind,a,b,sum,total:sum,save:0,wait:true};
 }).filter(Boolean);
}
function setShelf(k){
 const live=k.sets().filter(s=>s.kind==='mugs'||s.kind==='poster-mug').sort((x,y)=>(x.kind!=='mugs')-(y.kind!=='mugs'));
 const sets=live.length?live:pendingSets(k);if(!sets.length)return '';
 const {t,esc}=k,station=row=>STATION[row.id.split('-').at(-1)]||shortName(k.view(row).name);
 return `<section class="sh-part so-sets${live.length?'':' so-wait'}" id="sh-sets" aria-labelledby="sh-sets-t"><div class="wrap">${k.h2(t.setsH,'sets')}<p class="sh-text">${esc(t.setsText)}</p>
  ${k.rail('sets',sets.map(s=>`<li class="so-set" data-so-set="${esc(s.key)}"><h3>${esc(t.setHead[s.kind](station(s.a),station(s.b)))}</h3><div class="so-pair">${setPiece(k,s.a)}<span class="so-plus"><i>${PLUS}</i><span class="sr-only">${esc(t.plus)}</span></span>${setPiece(k,s.b)}</div><div class="so-ledge"></div>
   <p class="so-sum"><b>${k.money(s.total)}</b> <span>${esc(t.instead)} <del>${k.money(s.sum)}</del></span><em>${esc(t.save(k.money(s.save)))}</em></p>${k.ship(s.a)}</li>`).join(''),t.setsH.join(' '),'so-set-rail')}</div></section>`;
}

function calendar(k){
 const p=calendarOf(k);if(!p)return '';
 const {t,esc}=k;
 return `<section class="sh-part so-cal" id="sh-calendar" aria-labelledby="sh-calendar-t"><div class="wrap so-cal-grid">
  <div class="so-cal-text"><div class="so-cal-copy">${k.h2(t.calH,'calendar')}<p class="sh-text">${esc(t.calText)}</p></div>
   <ul class="so-cal-facts">${t.calFacts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>
   <div class="so-cal-buy"><p class="so-cal-name">${k.name(p)}</p><p class="so-cal-price">${k.price(p)}</p>${k.ship(p)}<a class="so-go" href="${k.url(p)}" data-sh-go="calendar-go">${esc(t.calGo)}</a></div></div>
  <div class="so-cal-art"><a class="so-hung" href="${k.url(p)}" data-sh-go="calendar">${k.photo(DIR+'calendar-2027.webp',{w:547,h:815,alt:t.calAlt})}</a>
  </div><figure class="so-months"><picture><source media="(min-width:741px)" srcset="${esc(k.asset('assets/'+DIR+'calendar-months-wide.webp'))}" width="1270" height="642">${k.photo(DIR+'calendar-months.webp',{w:850,h:958,alt:t.calMonths})}</picture></figure></div></section>`;
}

function who(k){
 const {t,esc}=k;
 const notes=NOTES.map(([key,ids])=>[key,ids.map(id=>k.shelf(id.startsWith('mug-')?'mugs':'totes').find(p=>p.id===id)).filter(Boolean)]).filter(n=>n[1].length);
 return `<section class="sh-part so-who" aria-labelledby="sh-who-t"><div class="wrap">${k.h2(t.whoH,'who')}${k.rail('who',notes.map(([key,list])=>`<li class="so-paper so-${key}"><h3>${esc(t.who[key][0])}</h3><p>${esc(t.who[key][1])}</p><ul>${list.map(p=>`<li><a href="${k.url(p)}" data-sh-go="who-${key}"><span class="so-thumb${BAG_CUT.has(p.id)?' so-thumb-bag':''}">${still(k,p,{sizes:'90px',black:false})}</span><span class="so-thumb-text"><span class="so-name">${tagName(k,p)}</span><b>${k.price(p)}</b>${k.ship(p)}</span></a></li>`).join('')}</ul></li>`).join(''),t.whoH.join(' '),'so-notes')}
  <div class="so-else"><p>${esc(t.elseH)}</p><a href="${esc(k.de?SITE+'/de/category/berlin-geschenke':SITE+'/category/berlin-gifts')}" data-sh-go="gift-guide">${esc(t.gift)}${CHEVRON}</a><a href="${esc(shopUrl('personal',k.de))}" data-sh-go="shop-personal">${esc(t.personal)}${CHEVRON}</a></div></div></section>`;
}
const receipt=k=>`<section class="sh-part so-facts" aria-labelledby="sh-facts-t"><div class="wrap">${k.h2(k.t.factsH,'facts')}<div class="so-receipt">${k.t.receipt.map(([head,lines])=>`<div><h3>${k.esc(head)}</h3><ul>${lines.map(l=>`<li>${k.esc(l)}</li>`).join('')}</ul></div>`).join('')}<p>${k.esc(k.t.receiptEnd)}</p></div></div></section>`;

const BOXES=[['#f0513f','#b92c1d'],['#5b85f5','#2f55c0'],['#ffca2b','#c48f00'],['#36b877','#1d7d4c']];
const crate=(i,x,y=0)=>{const [c,d]=BOXES[i%4];return `<g transform="translate(${x} ${y})"><rect width="78" height="58" rx="4" fill="${c}"/><rect width="78" height="7" rx="3" fill="${d}"/><rect x="25" y="13" width="28" height="9" rx="4.500" fill="#0a0e24"/>${[0,1,2,3,4].map(n=>`<rect x="${8+n*13}" y="29" width="8" height="22" rx="2" fill="${d}"/>`).join('')}</g>`;};
const CRATES=`<svg class="so-crates" viewBox="0 0 1312 58" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${Array.from({length:16},(_,i)=>crate(i,i*82)).join('')}</svg>`;

function hero(k){
 const {t,esc}=k,mugs=k.shelf('mugs'),totes=k.shelf('totes'),shownMugs=pick(mugs,WINDOW_MUGS,4),shownBags=pick(totes,WINDOW_BAGS,4);
 const under=mugs.length&&mugs.every(p=>Number.isFinite(p.priceCents)&&p.priceCents<UNDER);
 const band=shownMugs[0]||shownBags[0];
 const item=(p,i,kind)=>`<li${i===3?' class="so-wide"':''}><a href="${k.url(p)}" data-sh-go="window-${kind}"><span class="so-win-pic">${kind==='tote'?'<i class="so-nail" aria-hidden="true"></i>':''}${still(k,p,{eager:i<3,inWindow:true,sizes:'120px'})}</span>${kind==='mug'?'<span class="so-lip" aria-hidden="true"></span>':''}<span class="so-tag so-c${(i+(kind==='tote'?2:0))%3}"><span class="so-name">${esc(TAG[p.id]||shortName(k.view(p).name).split(' · ')[0])}</span><b class="so-price">${k.price(p)}</b></span></a></li>`;
 const door=(target,label,n)=>`<a class="so-door" href="#${target}" data-sh-jump="${target}"><span><b>${esc(label)}</b><span>${esc(t.designs(n))}</span></span>${CHEVRON}</a>`;
 return `<header class="sh-hero so-hero"><div class="wrap so-front">
  <div class="so-head">${k.crumbs()}${k.h1()}<p class="sh-lead">${esc(t.lead)}${under?' '+esc(t.under(money(UNDER,k.de,0))):''}</p></div>
  <p class="so-neon" aria-hidden="true">Späti</p>
  ${band?`<div class="so-window" role="group" aria-label="${esc(t.inWindow)}">${k.ship(band)?`<div class="so-band">${k.ship(band)}</div>`:''}${shownMugs.length?`<ul class="so-row so-row-mugs">${shownMugs.map((p,i)=>item(p,i,'mug')).join('')}</ul>`:''}${shownBags.length?`<ul class="so-row so-row-bags">${shownBags.map((p,i)=>item(p,i,'tote')).join('')}</ul>`:''}</div>`:''}
  <nav class="so-doors" aria-label="${k.de?'In diesem Laden':'In this shop'}">${mugs.length?door('mugs',t.mugs,mugs.length):''}${totes.length?door('bags',t.totes,totes.length):''}</nav>
 </div>${CRATES}</header>`;
}

const css=`
.sh.sh-souvenirs{color:#fff7e4}
.sh.sh-souvenirs .sh-h1,.sh.sh-souvenirs .sh-h2{color:inherit}
.sh.sh-souvenirs .sh-h1 em,.sh.sh-souvenirs .sh-h2 em{color:var(--accent)}
.sh.sh-souvenirs .wrap .d2-ship{font-size:13px;line-height:1.3;color:inherit}
.sh-souvenirs{color:#fff7e4;--ground:#0d1230;--ink:#fff7e4;--accent:#ffe500;--night:#0d1230;--frame:#20264a;--y:#ffe500;--p:#ff9ecb;--g:#b9f25a}
.sh-souvenirs .so-c0{background:var(--y)}.sh-souvenirs .so-c1{background:var(--p)}.sh-souvenirs .so-c2{background:var(--g)}
.sh-souvenirs .so-tag{display:block;color:#072f1e;text-align:center;text-decoration:none;box-shadow:0 2px 4px rgba(20,14,0,.3)}
.sh-souvenirs .so-name{display:block;font-weight:500;font-size:13.5px;line-height:16px;text-wrap:balance;overflow-wrap:break-word;hyphens:auto}
.sh-souvenirs .so-price{display:block;font-weight:700;font-size:17px;line-height:21px;white-space:nowrap}
.sh-souvenirs .so-more{margin-top:26px}.sh-souvenirs .so-more a{display:inline-flex;align-items:center;min-height:44px;font-weight:700;text-underline-offset:6px;text-decoration-thickness:2px}

/* the window at night */
.sh.sh-souvenirs .so-hero{min-height:0;display:flex;flex-direction:column;background:radial-gradient(120% 56% at 50% 56%,#3b3a66 0%,#1a2050 48%,var(--night) 82%)}
.sh-souvenirs .so-front{position:relative;width:100%;box-sizing:border-box;padding-top:8px;flex:1}
.sh-souvenirs .so-head{display:flex;flex-direction:column;align-items:flex-start}
.sh-souvenirs .so-head .sh-h1{margin-top:3px}
.sh-souvenirs .so-head .sh-lead{margin-top:4px;font-size:15px;line-height:20px}
.sh-souvenirs .so-neon{position:absolute;right:18px;top:4px;margin:0;padding:4px 11px 3px;border:2px solid #ff6db3;border-radius:9px;font:400 22px/24px var(--head);color:#ffe3f0;text-shadow:0 0 5px #ff3d97,0 0 12px #ff3d97;box-shadow:0 0 9px rgba(255,61,151,.85),inset 0 0 8px rgba(255,61,151,.6);transform:rotate(-4deg)}
.sh-souvenirs .so-window{margin:6px -4px 0;border:5px solid var(--frame);border-radius:6px;background:linear-gradient(#fffdf1,#ffeebd);box-shadow:0 0 46px rgba(255,210,100,.45),0 14px 24px rgba(0,0,0,.45);color:#072f1e;overflow:hidden}
.sh-souvenirs .so-band{background:#cf2a20;color:#fff;padding:3px 8px;text-align:center}.sh-souvenirs .so-band .d2-ship{font-weight:700;font-size:14px;line-height:18px}
.sh-souvenirs .so-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:0}
.sh-souvenirs .so-row>li.so-wide{display:none}
.sh-souvenirs .so-row a{display:flex;flex-direction:column;height:100%;text-decoration:none;color:inherit}
.sh-souvenirs .so-win-pic{position:relative;display:flex;align-items:flex-end;justify-content:center;padding:0 3px}
.sh-souvenirs .so-row-mugs{margin-top:2px}
.sh-souvenirs .so-row-mugs .so-win-pic{height:clamp(56px,calc((100vh - 566px)*.36),96px);height:clamp(56px,calc((100svh - 476px)*.36),96px)}
.sh-souvenirs .so-row-mugs img{width:100%;height:100%;object-fit:contain;object-position:50% 100%}
.sh-souvenirs .so-lip{display:block;height:6px;background:linear-gradient(#fdfdfb,#a9a595);box-shadow:0 5px 8px rgba(90,60,20,.28)}
.sh-souvenirs .so-row-bags{margin-top:6px}
.sh-souvenirs .so-row-bags .so-win-pic{height:clamp(104px,calc((100vh - 566px)*.64 + 8px),min(170px,40vw));height:clamp(104px,calc((100svh - 476px)*.64 + 8px),min(170px,40vw))}
.sh-souvenirs .so-row-bags img{flex:none;width:auto;height:100%;max-width:calc(100% - 2px);object-fit:contain;object-position:50% 0;filter:drop-shadow(3px 5px 4px rgba(90,60,20,.3))}
.sh-souvenirs .so-nail{position:absolute;left:50%;top:-4px;z-index:1;width:11px;height:11px;margin-left:-6px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#8a9a94 0 2px,#22302c 3px);box-shadow:0 2px 3px rgba(0,0,0,.35)}
.sh-souvenirs .so-row .so-tag{position:relative;flex:1;margin:-2px 4px 3px;padding:3px 2px 4px}
.sh-souvenirs .so-row-bags .so-tag{margin-top:-1px}
.sh-souvenirs .so-row li:nth-child(odd) .so-tag{transform:rotate(-1.1deg)}.sh-souvenirs .so-row li:nth-child(even) .so-tag{transform:rotate(.9deg)}
.sh-souvenirs .so-row .so-name{font-size:13px;line-height:15px}.sh-souvenirs .so-row .so-price{font-size:15.5px;line-height:19px}
.sh-souvenirs .so-row a:hover img{transform:translateY(-2px)}
.sh-souvenirs .so-doors{display:flex;gap:8px;margin:6px -4px 8px}
.sh-souvenirs .so-door{display:flex;flex:1 1 0;min-width:0;align-items:center;justify-content:space-between;gap:8px;min-height:50px;box-sizing:border-box;padding:4px 13px;background:var(--y);color:#072f1e;border-radius:3px;text-decoration:none;box-shadow:0 3px 0 #b59f00}
.sh-souvenirs .so-door b{display:block;font-size:18px;line-height:22px}.sh-souvenirs .so-door span span{display:block;font-size:14px;line-height:17px}.sh-souvenirs .so-door svg{flex:none;width:9px}
.sh-souvenirs .so-door:hover{background:#fff27a}
.sh-souvenirs .so-crates{display:block;width:100%;height:46px;margin-top:auto;flex:none}

/* inside: the mug wall */
.sh-souvenirs .so-inside{background:linear-gradient(#ffeebb,#fff7de 220px,#fbefd0);color:#072f1e;--ink:#072f1e;--accent:#1B5E20}
.sh-souvenirs .so-unit{margin-top:26px}
.sh-souvenirs .so-signrow{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:2px}.sh-souvenirs .so-signrow span{font-weight:700;font-size:14px;white-space:nowrap}
.sh-souvenirs .so-sign{margin:0;padding:7px 16px 6px;background:var(--frame);color:#fff7e4;border-radius:3px;font:400 23px/26px var(--head);transform:rotate(-1.2deg);box-shadow:0 3px 6px rgba(60,40,10,.25)}
.sh.sh-souvenirs .so-wall{gap:0;padding-bottom:14px;scroll-snap-type:x proximity}
.sh-souvenirs .so-mug{display:flex;flex-direction:column;align-items:center;width:clamp(140px,40vw,200px);text-align:center}
.sh-souvenirs .so-stand{display:block;width:100%;box-sizing:border-box;padding:10px 5px 0}
.sh-souvenirs .so-stand img{width:100%;height:auto;aspect-ratio:376/330;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 3px 3px rgba(80,55,20,.3))}
.sh-souvenirs .so-stand img.pair,.sh-souvenirs .so-stand img.so-pair{object-fit:contain;object-position:50% 50%;filter:brightness(1.055);mix-blend-mode:multiply}
.sh-souvenirs .so-stand img.so-raw{object-fit:cover;object-position:50% 50%;filter:brightness(1.1);mix-blend-mode:multiply}
.sh-souvenirs .so-stand img.so-flat{box-sizing:border-box;padding:5px;object-position:50% 50%;background:#fff;box-shadow:0 4px 9px rgba(80,55,20,.3);filter:none;transform:rotate(-1deg) scale(.97)}
.sh-souvenirs .so-mug .so-ledge,.sh-souvenirs .so-set .so-ledge{align-self:stretch;height:11px;margin-top:-1px;background:linear-gradient(#fffefa 0 30%,#d8d2bf 36%,#aba48f);box-shadow:0 9px 12px rgba(110,80,30,.28)}
.sh-souvenirs .so-mug .so-tag{position:relative;width:calc(100% - 10px);box-sizing:border-box;margin-top:-3px;padding:7px 3px}
.sh-souvenirs .so-mug:nth-child(odd) .so-tag{transform:rotate(-1deg)}.sh-souvenirs .so-mug:nth-child(even) .so-tag{transform:rotate(.9deg)}
.sh-souvenirs .so-tag .d2-ship{margin-top:2px;line-height:15px;text-wrap:balance}
.sh-souvenirs .so-note{padding:9px 8px 0;font-size:14px;line-height:18px;text-wrap:balance}
.sh-souvenirs .so-safe{padding:5px 8px 0;font-size:13px;line-height:17px;font-weight:700;color:#1B5E20;text-wrap:balance}
.sh-souvenirs .so-turnrow{display:flex;flex-direction:column;align-items:center;margin-top:auto;padding-top:9px}
.sh-souvenirs .so-turn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-width:132px;min-height:44px;padding:0 14px;border:2px solid #072f1e;border-radius:24px;background:transparent;color:#072f1e;font:700 14.5px/1 'Space Grotesk','Space Grotesk Fallback',sans-serif;cursor:pointer;touch-action:manipulation}
.sh-souvenirs .so-turn:hover{background:#072f1e;color:#fff7e4}
.sh-souvenirs .so-dots{display:flex;gap:2px;height:4px;margin-top:7px}.sh-souvenirs .so-dots i{width:15px;height:4px;background:rgba(7,47,30,.25)}.sh-souvenirs .so-dots i.on{background:#072f1e}
.sh-souvenirs .so-inside .sh-steps-nav{display:flex;gap:10px;justify-content:flex-end;margin-top:2px}.sh-souvenirs .so-inside .sh-steps-nav button{display:grid;place-items:center;width:44px;height:44px;padding:0;border:2px solid currentColor;border-radius:50%;background:none;color:inherit;cursor:pointer}.sh-souvenirs .so-inside .sh-steps-nav button:first-child svg{transform:rotate(180deg)}

/* the hooks: two rails that move sideways on a phone, a wall of hooks on a wide screen */
.sh-souvenirs .so-pegs{--accent:#1B5E20;color:#072f1e;background:#cbe4db;box-shadow:inset 0 10px 14px -8px rgba(20,40,30,.35)}
.sh-souvenirs .so-pegs-head{display:flex;flex-direction:column;gap:20px}
.sh-souvenirs .so-pegs-head>div{align-self:stretch}.sh-souvenirs .so-pegs-head .sh-text{font-weight:500}
.sh-souvenirs .so-polaroid{position:relative;align-self:center;display:block;width:min(240px,70%);padding:9px 9px 6px;background:#fffefb;box-shadow:0 8px 16px rgba(20,45,35,.28);transform:rotate(-2deg);text-decoration:none;text-align:center}
.sh-souvenirs .so-polaroid::before{content:'';position:absolute;left:50%;top:-11px;width:78px;height:22px;margin-left:-39px;background:rgba(255,236,150,.85);transform:rotate(3deg)}
.sh-souvenirs .so-polaroid img{width:100%;height:auto}.sh-souvenirs .so-polaroid span{display:block;padding:7px 0 3px;font:400 21px/24px var(--head)}
.sh-souvenirs .so-racks{margin-top:22px}
.sh.sh-souvenirs .so-rack{gap:10px;padding-top:6px;padding-bottom:14px;background:linear-gradient(#6b7d77,#34433f) 0 18px/100% 5px no-repeat local}
.sh-souvenirs .so-bag{position:relative;display:flex;flex-direction:column;align-items:center;width:clamp(150px,42vw,200px);min-width:0;padding-top:14px}
.sh-souvenirs .so-peg{position:absolute;left:50%;top:0;z-index:2;margin-left:-17px;filter:drop-shadow(0 3px 2px rgba(0,0,0,.25));pointer-events:none}
.sh-souvenirs .so-hang{display:flex;justify-content:center;width:100%;transform-origin:50% 8px;transition:transform .5s cubic-bezier(.3,1.8,.5,1)}
.sh-souvenirs .so-hang img{width:100%;height:auto;aspect-ratio:255/480;object-fit:contain;filter:drop-shadow(5px 8px 6px rgba(15,45,35,.28))}
.sh-souvenirs .so-hang img.so-raw{aspect-ratio:3/4;mix-blend-mode:multiply;filter:none}
.sh-souvenirs .so-bag:hover .so-hang{transform:rotate(1.6deg)}
.sh-souvenirs .so-bag .so-tag{position:relative;width:100%;box-sizing:border-box;margin-top:10px;padding:6px 3px}
.sh-souvenirs .so-bag:nth-child(odd) .so-tag{transform:rotate(-1.2deg)}.sh-souvenirs .so-bag:nth-child(even) .so-tag{transform:rotate(1deg)}
.sh-souvenirs .so-colours{display:flex;gap:6px;margin-top:8px;padding:0 3px;border-radius:30px;background:#fffefb;box-shadow:0 3px 8px rgba(15,45,35,.25)}
.sh-souvenirs .so-colours button{display:grid;place-items:center;width:46px;height:46px;padding:0;border:2px solid transparent;border-radius:50%;background:none;cursor:pointer}
.sh-souvenirs .so-colours i{display:block;width:28px;height:28px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.35),0 1px 3px rgba(0,0,0,.3)}.sh-souvenirs .so-swatch-natural{background:#e9dfc8}.sh-souvenirs .so-swatch-black{background:#1d1d1b}
.sh-souvenirs .so-colours button[aria-pressed=true]{border-color:#072f1e}
.sh-souvenirs .so-card{align-self:center;box-sizing:border-box;width:clamp(150px,42vw,200px);padding:16px 14px 18px;background:#fffefb;box-shadow:0 6px 12px rgba(20,45,35,.22);transform:rotate(2deg);text-align:center}
.sh-souvenirs .so-card p{font-size:15px;line-height:21px}.sh-souvenirs .so-card b{display:block;margin-bottom:8px;font:400 24px/27px var(--head)}

/* the lit shelf with pairs */
.sh-souvenirs .so-sets{background:var(--night)}
.sh-souvenirs .so-set-rail{margin-top:22px!important}
.sh-souvenirs .so-set{display:flex;flex-direction:column;width:min(322px,84vw);box-sizing:border-box;padding:14px 0 16px;border:5px solid var(--frame);border-radius:6px;background:linear-gradient(#fffdf1,#ffedb8);box-shadow:0 0 20px rgba(255,210,100,.22);color:#072f1e;text-align:center}
.sh-souvenirs .so-set h3{margin:0;padding:0 10px;font:400 23px/26px var(--head);text-wrap:balance}
.sh-souvenirs .so-pair{display:grid;grid-template-columns:minmax(0,1fr) 30px minmax(0,1fr);grid-template-rows:auto auto;margin-top:10px;padding:0 8px}
.sh-souvenirs .so-piece{display:grid;grid-row:span 2;grid-template-rows:subgrid;justify-items:center;align-content:end;text-decoration:none;color:inherit}
.sh-souvenirs .so-piece img{align-self:end;width:100%;height:118px;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 3px 3px rgba(80,55,20,.3))}
.sh-souvenirs .so-piece-poster img{width:auto;max-width:100%;border:4px solid #262a2e;box-sizing:border-box;filter:drop-shadow(0 4px 5px rgba(60,40,10,.4))}
.sh-souvenirs .so-piece>span{display:block;padding:18px 0 0;font-size:13px;line-height:17px}.sh-souvenirs .so-piece b{display:block;font-size:14.5px}
.sh-souvenirs .so-plus{grid-column:2;grid-row:1;align-self:center;justify-self:center}.sh-souvenirs .so-plus i{display:flex;color:#cf2a20}
.sh-souvenirs .so-piece:first-child{grid-column:1;grid-row:1/3}.sh-souvenirs .so-piece:last-child{grid-column:3;grid-row:1/3}
.sh-souvenirs .so-set .so-ledge{position:relative;top:-52px;margin-bottom:-11px}
.sh-souvenirs .so-set .so-piece{position:relative;z-index:1}
.sh-souvenirs .so-sum{margin-top:12px;font-size:15px}.sh-souvenirs .so-sum b{font-size:24px}.sh-souvenirs .so-sum em{display:table;margin:6px auto 4px;padding:3px 11px;background:#cf2a20;color:#fff;font-style:normal;font-weight:700;font-size:14px;transform:rotate(-2deg)}
.sh-souvenirs .so-set>.d2-ship{margin-top:2px}
.sh-souvenirs .so-wait .so-sum b,.sh-souvenirs .so-wait .so-sum span,.sh-souvenirs .so-wait .so-sum em{visibility:hidden}
.sh-souvenirs .so-sets .sh-steps-nav{color:var(--ink)}

/* the calendar on the wall by the door */
.sh-souvenirs .so-cal{--accent:#1B5E20;background:linear-gradient(105deg,#f2dfae,#fbefd0 45%,#f4e2b4);color:#072f1e}
.sh-souvenirs .so-cal-grid{display:flex;flex-direction:column;align-items:center;gap:20px}
.sh-souvenirs .so-cal-text,.sh-souvenirs .so-cal-art{display:contents}
.sh-souvenirs .so-cal-copy{order:1;align-self:stretch}
.sh-souvenirs .so-hung{order:2;display:block;width:min(248px,70%);margin-top:4px;transform:rotate(-1.4deg);transform-origin:50% 0}
.sh-souvenirs .so-hung img{width:100%;height:auto;filter:drop-shadow(0 9px 11px rgba(90,60,20,.34))}
.sh-souvenirs .so-cal-buy{order:3;display:flex;flex-direction:column;align-items:center;text-align:center}
.sh-souvenirs .so-cal-name{font-weight:700}.sh-souvenirs .so-cal-price{font-weight:700;font-size:28px;line-height:36px}
.sh-souvenirs .so-go{display:inline-flex;align-items:center;min-height:52px;margin-top:14px;padding:0 26px;border-radius:4px;background:#072f1e;color:#f9f6ec;font-weight:700;text-decoration:none}
.sh-souvenirs .so-cal-facts{order:4;align-self:stretch;border-top:1px solid rgba(7,47,30,.35)}.sh-souvenirs .so-cal-facts li{padding:10px 0;border-bottom:1px solid rgba(7,47,30,.35);font-size:15.5px;line-height:21px}
.sh-souvenirs .so-months{order:5;align-self:stretch;margin:6px -6px 0;background:#fffefb;box-shadow:0 6px 14px rgba(90,60,20,.22)}.sh-souvenirs .so-months img{width:100%;height:auto}

/* notes taped to the window */
.sh-souvenirs .so-who{background:radial-gradient(90% 40% at 20% 0%,#2b2f63,var(--night) 70%)}
.sh.sh-souvenirs .so-notes{gap:16px;margin-top:14px;padding-top:18px;padding-bottom:20px}
.sh-souvenirs .so-who .sh-shelf>.so-notes>li{display:flex;flex-direction:column;width:min(312px,81vw);box-sizing:border-box}
.sh-souvenirs .so-paper{position:relative;padding:24px 16px 12px;background:#fffdf3;color:#072f1e;box-shadow:0 10px 20px rgba(0,0,0,.4)}
.sh-souvenirs .so-paper::before{content:'';position:absolute;left:50%;top:-12px;width:96px;height:25px;margin-left:-48px;background:rgba(255,158,203,.82);transform:rotate(-3deg)}
.sh-souvenirs .so-away::before{background:rgba(185,242,90,.85);transform:rotate(2deg)}.sh-souvenirs .so-you::before{background:rgba(255,229,0,.85);transform:rotate(-1.5deg)}
.sh-souvenirs .so-train{transform:rotate(-.8deg)}.sh-souvenirs .so-away{transform:rotate(.9deg)}.sh-souvenirs .so-you{transform:rotate(-.5deg)}
.sh-souvenirs .so-paper h3{margin:0;font:400 27px/30px var(--head);text-wrap:balance}
.sh-souvenirs .so-paper>p{margin-top:8px;font-size:15.5px;line-height:22px}
.sh-souvenirs .so-paper ul{margin-top:auto;padding-top:12px}
.sh-souvenirs .so-paper li{border-top:1px dashed rgba(7,47,30,.4)}
.sh-souvenirs .so-paper li a{display:flex;align-items:center;gap:12px;min-height:100px;text-decoration:none;color:inherit}
.sh-souvenirs .so-thumb-text{min-width:0}.sh-souvenirs .so-thumb-text .so-name{hyphens:auto;overflow-wrap:anywhere}
.sh-souvenirs .so-thumb{flex:none;display:flex;justify-content:center;align-items:center;width:84px;height:80px}.sh-souvenirs .so-thumb-bag{background:#cbe4db;border-radius:3px}.sh-souvenirs .so-thumb img{width:100%;height:100%;object-fit:contain}
.sh-souvenirs .so-thumb-text b{display:block;font-size:17px}.sh-souvenirs .so-thumb-text .so-name{font-size:14.5px;line-height:18px;text-decoration:underline;text-underline-offset:4px}
.sh-souvenirs .so-else{margin-top:22px}.sh-souvenirs .so-else p{font:400 27px/30px var(--head)}
.sh-souvenirs .so-else a{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:56px;border-bottom:1px solid rgba(255,247,228,.3);color:var(--y);font-weight:700;text-decoration:none}.sh-souvenirs .so-else a svg{flex:none;width:9px}

/* the till receipt */
.sh-souvenirs .so-facts{background:var(--frame)}
.sh-souvenirs .so-receipt{margin-top:24px;padding:8px 18px 26px;background:#fffef8;color:#072f1e;box-shadow:0 12px 22px rgba(0,0,0,.35);-webkit-mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) bottom/16px 100%;mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) bottom/16px 100%}
.sh-souvenirs .so-receipt h3{margin:16px 0 4px;font:400 28px/30px var(--head)}
.sh-souvenirs .so-receipt li{padding:7px 0;border-bottom:1px dashed rgba(7,47,30,.45);font-size:14.5px;line-height:19px}
.sh-souvenirs .so-receipt>p{padding-top:14px;font-size:13.5px;text-align:center}

.sh-souvenirs .so-window a:focus-visible,.sh-souvenirs .so-colours button:focus-visible,.sh-souvenirs .so-turn:focus-visible,.sh-souvenirs .so-bag .so-tag:focus-visible,.sh-souvenirs .so-set a:focus-visible,.sh-souvenirs .so-paper a:focus-visible,.sh-souvenirs .so-door:focus-visible{outline-color:#072f1e;outline-offset:-3px}

/* day light for the press strip, night for the questions */
.sh-souvenirs .so-day{background:var(--sheet);color:#072f1e;--accent:#1B5E20;padding-bottom:4px}
.sh-souvenirs .so-day a[href*="store-terms"]{display:inline-flex;align-items:center;min-height:44px}
.sh-souvenirs .bw-shop-trust ul{justify-content:center;border:0;background:none;padding:4px 16px;column-gap:18px}.sh-souvenirs .bw-shop-trust li{font-size:13px}.sh-souvenirs .bw-shop-trust li+li::before{content:none}
.sh-souvenirs .sh-faq{background:var(--night)}
.sh-souvenirs .sh-faq .wrap>div,.sh-souvenirs .sh-faq details{border-color:rgba(255,247,228,.3)}

@media(prefers-reduced-motion:reduce){.sh-souvenirs .so-hang{transition:none}.sh-souvenirs .so-bag:hover .so-hang,.sh-souvenirs .so-row a:hover img{transform:none}}
@media(max-width:699px) and (min-height:690px){.sh-souvenirs .so-row-mugs .so-win-pic{height:clamp(56px,calc((100svh - 500px)*.36),96px)}.sh-souvenirs .so-row-bags .so-win-pic{height:clamp(104px,calc((100svh - 500px)*.64 + 8px),min(170px,40vw))}}
@media(max-width:740px) and (max-height:689px){.sh-souvenirs .so-crates{display:none}}
@media(max-width:370px){.sh-souvenirs .so-window .so-row .so-tag{margin-left:2px;margin-right:2px;padding-left:0;padding-right:0}.sh-souvenirs .so-door{padding:6px 9px;gap:4px}.sh-souvenirs .so-door b{font-size:16.5px}.sh-souvenirs .so-neon{font-size:19px;right:14px}}
@media(min-width:741px){
.sh-souvenirs .so-hero{background:radial-gradient(60% 90% at 68% 52%,#3b3a66 0%,#1a2050 52%,var(--night) 85%)}
.sh-souvenirs .so-front{display:grid;grid-template-columns:minmax(0,.78fr) minmax(0,1.22fr);grid-template-rows:auto 1fr auto auto auto 1fr;column-gap:40px;align-items:start;padding-top:26px;padding-bottom:28px}
.sh-souvenirs .so-head{display:contents}.sh-souvenirs .so-head>*{grid-column:1}.sh-souvenirs .so-head .sh-crumbs{grid-row:1}
.sh-souvenirs .so-head .sh-h1{grid-row:3;margin-top:14px}.sh-souvenirs .so-head .sh-h1 em{display:block;width:max-content}
.sh-souvenirs .so-head .sh-lead{grid-row:4;margin-top:16px;font-size:19px;line-height:28px}
.sh-souvenirs .so-window{grid-column:2;grid-row:1/7;margin:26px 0 0;border-width:9px}
.sh-souvenirs .so-neon{right:46px;top:4px;z-index:2;font-size:34px;line-height:38px;padding:5px 18px 4px;background:var(--night)}
.sh-souvenirs .so-band{padding:9px}.sh-souvenirs .so-band .d2-ship{font-size:17px;line-height:22px}
.sh-souvenirs .so-row-mugs{margin-top:12px}
.sh-souvenirs .so-row-mugs .so-win-pic{height:clamp(96px,calc((100vh - 424px)*.34),min(160px,11.5vw));height:clamp(96px,calc((100svh - 424px)*.34),min(160px,11.5vw));padding:0 8px}
.sh-souvenirs .so-row-bags{margin-top:12px}.sh-souvenirs .so-row-bags .so-win-pic{height:clamp(150px,calc((100vh - 424px)*.62),min(300px,22vw));height:clamp(150px,calc((100svh - 424px)*.62),min(300px,22vw))}
.sh-souvenirs .so-row .so-tag{margin:-2px 10px 10px;padding:6px 4px 7px}.sh-souvenirs .so-row-bags .so-tag{margin-top:2px}.sh-souvenirs .so-row .so-name{font-size:15px;line-height:18px}.sh-souvenirs .so-row .so-price{font-size:19px;line-height:24px}
.sh-souvenirs .so-doors{grid-column:1;grid-row:5;flex-direction:column;gap:12px;width:100%;max-width:320px;margin:22px 0 0}.sh-souvenirs .so-door{flex:none;min-height:62px}
.sh-souvenirs .so-crates{height:58px}
.sh-souvenirs .so-unit{margin-top:48px}.sh-souvenirs .so-signrow{justify-content:flex-start;gap:20px}
.sh.sh-souvenirs .so-wall{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));row-gap:40px;overflow:visible;margin:0;padding:0}.sh-souvenirs .so-mug{width:auto}.sh-souvenirs .so-inside .sh-steps-nav{display:none}
.sh-souvenirs .so-mug .so-tag{max-width:230px}.sh-souvenirs .so-note{max-width:250px;font-size:15px;line-height:21px}
.sh-souvenirs .so-pegs-head{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:center;gap:30px}.sh-souvenirs .so-pegs-head>div{grid-column:1/3;max-width:620px}
.sh-souvenirs .so-polaroid{grid-column:3;justify-self:center;width:min(300px,100%)}
.sh-souvenirs .so-racks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:48px 30px;margin-top:40px}
.sh-souvenirs .so-racks .sh-shelf,.sh.sh-souvenirs .so-racks .so-rack{display:contents}.sh-souvenirs .so-racks .sh-steps-nav{display:none}
.sh-souvenirs .so-bag{width:auto}.sh-souvenirs .so-hang img{width:auto;max-width:100%;max-height:330px}.sh-souvenirs .so-card{display:none}.sh-souvenirs .so-bag .so-tag{max-width:220px}
.sh-souvenirs .so-set{width:360px}.sh-souvenirs .so-piece img{height:136px}
.sh-souvenirs .so-cal-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,360px);gap:40px 56px;align-items:stretch;max-width:1040px}
.sh-souvenirs .so-cal-text{display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;gap:24px}.sh-souvenirs .so-cal-art{display:block}
.sh-souvenirs .so-cal-copy,.sh-souvenirs .so-cal-facts{order:0}.sh-souvenirs .so-cal-buy{order:0;align-items:flex-start;text-align:left}
.sh-souvenirs .so-hung{width:100%;margin-top:0}.sh-souvenirs .so-months{grid-column:1/-1;margin:0}
.sh.sh-souvenirs .so-notes{display:grid;grid-template-columns:minmax(0,1fr);gap:30px;overflow:visible;padding-bottom:8px}.sh-souvenirs .so-paper ul{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 24px}.sh-souvenirs .so-who .sh-shelf>.so-notes>li{width:auto}.sh-souvenirs .so-who .sh-steps-nav{display:none}
.sh-souvenirs .so-paper{padding:30px 22px 16px}
.sh-souvenirs .so-else{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 40px}.sh-souvenirs .so-else p{grid-column:1/-1}
.sh-souvenirs .so-receipt{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 48px;padding:14px 40px 34px}.sh-souvenirs .so-receipt>p{grid-column:1/-1}
}
@media(min-width:700px) and (max-width:899px){.sh-souvenirs .so-window .so-price{font-size:15px}.sh-souvenirs .so-window .so-row .so-tag{margin-left:5px;margin-right:5px}}
@media(min-width:900px){.sh.sh-souvenirs .so-notes{grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch}.sh-souvenirs .so-paper ul{display:block}}
@media(min-width:1024px){
.sh-souvenirs .so-row{grid-template-columns:repeat(4,minmax(0,1fr))}.sh-souvenirs .so-row>li.so-wide{display:block}
.sh-souvenirs .so-row-bags .so-win-pic{height:clamp(150px,calc((100vh - 424px)*.62),min(300px,17vw));height:clamp(150px,calc((100svh - 424px)*.62),min(300px,17vw))}
.sh-souvenirs .so-racks{grid-template-columns:repeat(5,minmax(0,1fr));gap:52px 22px}.sh-souvenirs .so-polaroid{justify-self:end}
}
@media(min-width:1100px){
.sh.sh-souvenirs .so-wall{grid-template-columns:repeat(6,minmax(0,1fr))}.sh.sh-souvenirs .so-unit[data-so-n="5"] .so-wall{grid-template-columns:repeat(5,minmax(0,1fr))}
.sh-souvenirs .so-sets .sh-rail{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:30px;overflow:visible}.sh-souvenirs .so-set{width:auto}
.sh-souvenirs .so-sets .sh-steps-nav{display:none}
}
`;

// One turn of one mug, everywhere it shows. No redraw, so nothing on the page moves.
function showSide(host,root,id){
 const list=VIEWS.get(id);if(!list?.length)return;
 const de=!!host.campaignGerman?.(),t=TEXT[de?'de':'en'],at=(turned[id]||0)%list.length,view=list[at];
 for(const cell of root.querySelectorAll('[data-so-mug]')){
  if(cell.dataset.soMug!==id)continue;
  const img=cell.querySelector('.so-stand img'),button=cell.querySelector('[data-so-turn]'),name=cell.querySelector('.so-name')?.textContent||'';
  if(img){
   const next=()=>{img.removeAttribute('srcset');img.removeAttribute('sizes');img.className=view.kind?'so-'+view.kind:'';img.src=view.src;img.alt=t.view(name,at+1,list.length);};
   // Wait for the next side to arrive, so the shelf never shows an empty spot.
   const ready=globalThis.Image?new Image():null;if(ready){ready.onload=()=>{if((turned[id]||0)%list.length===at)next();};ready.onerror=ready.onload;ready.src=view.src;}else next();
  }
  if(button){const label=turnLabel(t,list,at);button.querySelector('span').textContent=label;button.setAttribute('aria-label',label+': '+t.view(name,at+1,list.length));}
  cell.querySelectorAll('.so-dots i').forEach((dot,n)=>dot.classList.toggle('on',n===at));
  cell.querySelector('.so-dots')?.setAttribute('aria-label',t.side(at+1,list.length));
 }
}
function start(host,root,count){
 root.addEventListener('click',event=>{
  const turn=event.target.closest?.('[data-so-turn]');
  if(turn){const id=turn.dataset.soTurn,list=VIEWS.get(id);if(!list?.length)return;turned[id]=((turned[id]||0)+1)%list.length;remember('turned',{...turned});showSide(host,root,id);count('turn');return;}
  const tone=event.target.closest?.('[data-so-colour]');if(!tone)return;
  const id=tone.dataset.soOf,black=tone.dataset.soColour==='black',t=TEXT[host.campaignGerman?.()?'de':'en'];colour[id]=black?'black':'natural';remember('colour',{...colour});count('colour');
  for(const cell of root.querySelectorAll('[data-so-bag]')){
   if(cell.dataset.soBag!==id)continue;
   for(const button of cell.querySelectorAll('[data-so-colour]'))button.setAttribute('aria-pressed',String(button.dataset.soColour===colour[id]));
   const img=cell.querySelector('.so-hang img');if(img){img.src=host.shAsset('assets/'+DIR+id+(black?'-black':'')+'.webp');img.alt=img.alt.replace(/, [^,]+$/,', '+t.tones[black?'black':'natural']);}
  }
 });
}

const kit=shop({
 id:'souvenirs',text:TEXT,css,jumps:['mugs','bags','sets','calendar'],start,
 items:k=>[...k.shelf('mugs'),...k.shelf('totes'),calendarOf(k)],
 body:k=>{
  Object.assign(turned,recall('turned'));Object.assign(colour,recall('colour'));
  k.t.questions=TEXT[k.l].questions=questions(k.de,k.view,k.find);
  return `${hero(k)}${mugWall(k)}${bagWall(k)}${setShelf(k)}${calendar(k)}${who(k)}${receipt(k)}<div class="so-day">${k.proof({press:false})}${k.trust()}</div>${k.faq()}${k.more()}`;
 }
});
export const {seo,page,bind}=kit;
export function structured(host,model,de){
 const known=new Map((model?.products||[]).map(p=>[p.id,p]));
 TEXT[de?'de':'en'].questions=questions(de,p=>host.d2product(p),id=>{const p=known.get(id);return p&&!p.unavailable?p:null;});
 return kit.structured(host,model,de);
}
