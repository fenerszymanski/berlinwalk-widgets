// The Clothing shop (26 Dec 2026, Yusuf: every category as a shop of its own): a Berlin street at night on the way home.
// Lit shop windows, the evening street, the signs you pass (platform, till, counter, door bell, box on the pavement, shutter, poster pillar),
// and morning light for the baby shelf. Lives on /category/berlin-clothing and loads on that page only (design2.js, d2shopPage).
// Product names, links, prices and pictures come from the shared catalogue; only the words around them live here, in both languages.
// The frame is asked for with the same try number as this file (loadShop in design2.js): a browser keeps a lost file under its first address, so a second try needs a new one.
const again=new URL(import.meta.url).searchParams.get('startup-retry'),{shop,recall,remember,CHEVRON,SITE}=await import('./shop-kit.js?v=home-20261227-v1'+(again?'&startup-retry='+again:''));

const DIR='shop-clothing-20261226/';
const HERO='hoodie-nachtfahrt-berlin-sf500',HERO_TEE='shirt-nachtfahrt-berlin-premium';
// The two black Premium tees that are cheaper together (the same pair the store's cart knows).
const SET_PAIR=['shirt-spaeti-premium','shirt-mit-karte-bitte-premium'],SET_PRICE=3990;
// The two smaller windows of the wide street: fixed-cast pictures taken at dusk.
const SIDES=[{id:'shirt-cinema-premiere-night-1927-classic',file:'win-kino.webp',at:'left',alt:['Woman in a black cinema night T-shirt under the lights of a theatre entrance at dusk','Frau im schwarzen Kino-T-Shirt abends unter den Lichtern eines Theatereingangs']},
 {id:'shirt-juliusturm-premium',file:'win-juliusturm.webp',at:'right',alt:['Woman in a blue Juliusturm T-shirt pushing a bike past a lit brick gate at dusk','Frau im blauen Juliusturm-T-Shirt mit Fahrrad an einem beleuchteten Backsteintor am Abend']}];

// Sayings and the pieces that carry them. The words are Berlin's own, the products come from their ids.
const tee=(key,...q)=>q.map(x=>'shirt-'+key+'-'+x);
const BOARDS=[
 {id:'platform',says:[
  ['zurueck','Zurückbleiben bitte',[...tee('zurueckbleiben-bitte','classic','premium'),'hoodie-zurueckbleiben-bitte-sf500']],
  ['zug','Zug fällt aus',[...tee('zug-faellt-aus','classic','premium'),'hoodie-zug-faellt-aus-sf500']],
  ['einsteigen','Einsteigen, bitte',tee('einsteigen-bitte','premium')],
  ['weiterfahren','Weiterfahren, bitte',['hoodie-weiterfahren-bitte-sf500']],
  ['bitte','bitte.',[...tee('bitte-drei-punkte','classic','premium'),'hoodie-bitte-drei-punkte-sf500']],
  ['nachtbus','Nachtbus 02:47',tee('nachtbus-0247','premium')]]},
 {id:'till',says:[
  ['karte','Mit Karte bitte',[...tee('mit-karte-bitte','classic','premium'),'hoodie-mit-karte-bitte-sf500']],
  ['nurbar','Nur bar',tee('nur-bar','vintage-classic','watercolour-classic')]]},
 {id:'counter',says:[
  ['allem','Mit allem, bitte',tee('mit-allem-bitte','vintage-classic','watercolour-classic')],
  ['fuerhier','Für hier oder zum Mitnehmen',tee('fuer-hier-oder-zum-mitnehmen','vintage-classic','watercolour-classic')]]},
 {id:'bells',says:[
  ['aufzug','5. OG ohne Aufzug',tee('5-og-ohne-aufzug','classic','premium')],
  ['kiez','Mein Kiez, Vorderhaus, Hinterhof',tee('mein-kiez-vorderhaus-hinterhof','premium')]]},
 {id:'pavement',says:[
  ['verschenken','Zu verschenken',[...tee('zu-verschenken','classic','premium'),'hoodie-zu-verschenken-sf500']],
  ['pfand','Pfand',[...tee('pfand-you-deserve-better','classic','premium'),'hoodie-pfand-you-deserve-better-sf500']]]},
 {id:'shutter',says:[['sonntag','Sonntag alles zu',tee('sonntag-alles-zu','classic','premium')]]},
 {id:'chemist',says:[['grad','14 Grad in Berlin',tee('14-grad-in-berlin','classic','premium')]]},
 {id:'pillar',says:[
  ['naja','Na ja',tee('na-ja','vintage-classic','watercolour-classic')],
  ['achso','Ach so',tee('ach-so','vintage-classic','watercolour-classic')],
  ['bahnhof','Ich verstehe nur Bahnhof',tee('ich-verstehe-nur-bahnhof','watercolour-classic')],
  ['doch','Doch, doch',tee('doch-doch','vintage-classic','watercolour-classic')],
  ['alsooo','Alsooo',tee('alsooo','vintage-classic','watercolour-classic')],
  ['wurst','Das ist mir Wurst',tee('das-ist-mir-wurst','watercolour-classic')],
  ['termin','Ich habe einen Termin',tee('ich-habe-einen-termin','vintage-classic','watercolour-classic')],
  ['butter','Alles in Butter',tee('alles-in-butter','watercolour-classic')],
  ['baer','Da steppt der Bär',tee('da-steppt-der-baer','watercolour-classic')],
  ['schwein','Schwein gehabt',tee('schwein-gehabt','watercolour-classic')],
  ['tomaten','Tomaten auf den Augen',tee('tomaten-auf-den-augen','watercolour-classic')],
  ['nase','Die Nase voll',tee('die-nase-voll','watercolour-classic')],
  ['vogel','Du hast einen Vogel',tee('du-hast-einen-vogel','watercolour-classic')],
  ['pfeift','Ich glaub, mein Schwein pfeift',tee('ich-glaub-mein-schwein-pfeift','watercolour-classic')],
  ['hobbys','Meine Hobbys sind Lesen und Schwimmen',tee('meine-hobbys-sind-lesen-und-schwimmen','vintage-classic','watercolour-classic')]]}
];

// The ride home, one window per place: a window with a person, then one with the piece itself. `file` is a fixed-cast picture on a person.
const STOPS=[
 {key:'alex',name:['Alexanderplatz','Alexanderplatz'],tee:'shirt-fernsehturm-classic',file:'stop-alex.webp',alt:['Woman in the black TV tower T-shirt on Alexanderplatz','Frau im schwarzen Fernsehturm-T-Shirt auf dem Alexanderplatz']},
 {key:'spaeti',name:['The Späti','Am Späti'],tee:'shirt-spaeti-classic',hoodie:'hoodie-spaeti-sf500'},
 {key:'oberbaum',name:['Oberbaumbrücke','Oberbaumbrücke'],tee:'shirt-oberbaumbruecke-classic',file:'stop-oberbaum.webp',alt:['Woman in the black Oberbaumbrücke T-shirt by the Spree at sunset','Frau im schwarzen Oberbaumbrücke-T-Shirt an der Spree bei Sonnenuntergang']},
 {key:'tempelhof',name:['Tempelhof','Tempelhof'],tee:'shirt-tempelhof-classic',hoodie:'hoodie-tempelhof-sf500'},
 {key:'charlottenburg',name:['Charlottenburg','Charlottenburg'],tee:'shirt-schloss-charlottenburg-classic',file:'stop-charlottenburg.webp',alt:['Man in the black Schloss Charlottenburg T-shirt on the square in front of the palace','Mann im schwarzen Schloss-Charlottenburg-T-Shirt auf dem Platz vor dem Schloss']},
 {key:'allee',name:['Schönhauser Allee','Schönhauser Allee'],tee:'shirt-schoenhauser-allee-classic',hoodie:'hoodie-schoenhauser-allee-sf500'},
 {key:'wannsee',name:['Wannsee','Wannsee'],tee:'shirt-wannsee-sailing-classic',file:'stop-wannsee.webp',alt:['Woman in the natural Wannsee sailing T-shirt at the lake','Frau im naturfarbenen Wannsee-Segel-T-Shirt am See']},
 {key:'teufelsberg',name:['Teufelsberg','Teufelsberg'],tee:'shirt-teufelsberg-classic',hoodie:'hoodie-teufelsberg-sf500'},
 {key:'koepenick',name:['Köpenick','Köpenick'],tee:'shirt-rathaus-koepenick-classic',file:'stop-koepenick.webp',alt:['Woman in the natural Rathaus Köpenick T-shirt with the town hall tower behind her','Frau im naturfarbenen Rathaus-Köpenick-T-Shirt, hinter ihr der Rathausturm']},
 {key:'marzahn',name:['Marzahn','Marzahn'],tee:'shirt-marzahn-classic',hoodie:'hoodie-marzahn-sf500'},
 {key:'spandau',name:['Spandau','Spandau'],tee:'shirt-havel-sunset-classic',file:'stop-spandau.webp',alt:['Woman in the natural Havel sunset T-shirt under an evening sky','Frau im naturfarbenen Havel-Sonnenuntergang-T-Shirt unter dem Abendhimmel']},
 {key:'mauerpark',name:['Mauerpark','Mauerpark'],tee:'shirt-mauerpark-seite-b-premium'},
 {key:'mueggelsee',name:['Müggelsee','Müggelsee'],tee:'shirt-mueggelsee-kayak-classic',file:'stop-mueggelsee.webp',alt:['Man in the natural Müggelsee kayak T-shirt by the water','Mann im naturfarbenen Müggelsee-Kajak-T-Shirt am Wasser']},
 {key:'uhr',name:['Europa-Center','Europa-Center'],tee:'shirt-berlin-uhr-classic',hoodie:'hoodie-berlin-uhr-sf500'},
 {key:'tegel',name:['Tegel','Tegel'],tee:'shirt-tegeler-see-classic',file:'stop-tegel.webp',alt:['Woman in the natural Tegeler See T-shirt at the water','Frau im naturfarbenen Tegeler-See-T-Shirt am Wasser']}
];

const TEXT={
 en:{
  abroad:'T-shirts and hoodies ship free to the EU and the US too. The product page shows the countries and the estimated dates.',
  title:['Berlin T-shirts','and hoodies'],
  seoTitle:'Berlin T-shirts and Hoodies | Walk of Berlin',
  seoText:"Berlin places and sayings on T-shirts, hoodies and baby shirts, designed by me in Berlin. Unisex, printed to order, free shipping in Germany.",
  lead:'Places and phrases every Berliner knows. Unisex, up to\u00a03XL, printed to order.',
  tees:'T-shirts',hoodies:'Hoodies',baby:'Baby T-shirts',
  heroAlt:'Man from behind in the black Nachtfahrt Berlin hoodie on a cobbled street beside a rail bridge',
  heroTeeAlt:'Man from behind in the black Nachtfahrt Berlin T-shirt under an elevated railway in the evening',
  saysHead:['What Berlin','says'],saysText:'You hear and read these on the way home. Tap one to see what it means and what it is printed on.',
  boards:{platform:'On the platform',till:'At the till',counter:'At the döner counter',bells:'By the door bells',pavement:'On the pavement',shutter:'At the shutter',chemist:'On the chemist’s sign',pillar:'On the poster pillar'},
  says:{
   zurueck:'“Stand back, please.” The call on the platform just before the doors close.',
   zug:'“Train cancelled.” Three words on the board and the whole platform takes out its phone.',
   einsteigen:'“All aboard, please.” For everyone still standing in the door and saying goodbye.',
   weiterfahren:'“Keep riding, please.” For the nights when getting off feels too early.',
   nachtbus:'The night bus at 02:47. Its destination sign says Zuhause, which means home.',
   karte:'“Card, please.” Said at the till with a hopeful look at the card reader.',
   nurbar:'“Cash only.” The sentence that sends you off to find a cash machine.',
   allem:'“With everything, please.” The answer at the döner counter when they ask about salad and sauce.',
   fuerhier:'“For here or to take away?” The question you get at counter after counter.',
   bitte:'“Please.” The last word you hear before the train doors close, printed small with three red dots.',
   aufzug:'“Fifth floor, no lift.” You learn what it means on moving day.',
   kiez:'“My neighbourhood: front building, back courtyard.” The street in front, the bikes and bins behind.',
   verschenken:'“Free to take.” The note on a box someone left out on the pavement.',
   pfand:'The deposit you get back on a bottle. The print adds: You deserve better.',
   sonntag:'“Sunday, everything’s closed.” You remember it in front of an empty fridge.',
   grad:'14 degrees. In Berlin that already counts as summer.',
   naja:'“Oh well.” Half a shrug, half a doubt.',
   achso:'“Oh, I see.” The moment it makes sense after all.',
   bahnhof:'“I don’t understand a word.” Word for word: all I understand is train station.',
   doch:'“Oh yes it is.” The answer to a no you do not accept.',
   alsooo:'“Sooo…” The long word just before somebody finally gets up.',
   wurst:'“I couldn’t care less.” Word for word: that is sausage to me.',
   termin:'“I have an appointment.” Said at the desk in the Bürgeramt with some pride.',
   butter:'“All good.” Word for word: everything in butter.',
   baer:'“The party is going off.” Word for word: the bear is tap dancing.',
   schwein:'“Got lucky.” Word for word: had a pig.',
   tomaten:'“Missing the obvious.” Word for word: tomatoes on your eyes.',
   nase:'“Fed up.” Word for word: a nose full.',
   vogel:'“You’re a bit crazy.” Word for word: you have a bird.',
   pfeift:'“I can’t believe it.” Word for word: I think my pig is whistling.',
   hobbys:'“My hobbies are reading and swimming.” Straight out of German lesson one, now on a T-shirt.'
  },
  kinds:{classic:'Classic T-shirt',premium:'Premium T-shirt',sf500:'Hoodie',vintage:'T-shirt, vintage art',watercolour:'T-shirt, watercolour art'},
  saysMore:'Open the Berliner Sprüche collection',
  newHead:['New in the','window'],newText:'My newest T-shirts and hoodies, one piece per design.',
  allWord:'See all clothing',
  placesHead:['Berlin,','stop by stop'],placesText:'Where do you get off? Swipe along the line to your corner.',placesTextWide:n=>`Where do you get off? ${n} corners of the city, each with its own design.`,
  stops:{alex:'The TV tower on your chest, for the square where you change trains.',spaeti:'The lit window on a rainy corner, with a bike outside.',oberbaum:'Two brick towers between Kreuzberg and Friedrichshain.',tempelhof:'The old runway, cyclists and a kite in the sky.',allee:'The yellow train on its steel viaduct above the street.',wannsee:'A white sail on the water, inside a golden ring.',teufelsberg:'The white radar domes above the trees in Grunewald.',spandau:'An empty rowing boat in the reeds as the sun drops over the Havel.',marzahn:'Coloured tower blocks above the trees, and a cyclist.',mauerpark:'A record with the flea market on side A and karaoke on side B.',charlottenburg:'The palace dome above the courtyard of Schloss Charlottenburg.',koepenick:'The town hall clock tower above the trees by the water.',mueggelsee:'An orange paddle and the blue wake of a kayak on the Müggelsee.',uhr:'The Berlin clock that tells the time in rows of red and yellow lights.',tegel:'A lone paddler on Tegeler See, under the pines at sunset.'},
  teeShort:'T-shirt',hoodieShort:'Hoodie',
  monthLabel:'Design of the month',monthHead:['Ringbahn.','Einmal rum.'],monthText:'You meant to ride two stops. Then your favourite song came on. By the time the album ends, you’re back where you started.',monthGo:'Shop the Ringbahn tee',
  monthAlt:'Dark grey T-shirt with the orange and yellow S41 and S42 loops',
  fitHead:['Classic or','Premium?'],fitText:'Two qualities of T-shirt, one kind of hoodie. Compare before you pick.',
  tags:{classic:{name:'Classic T-shirt',rows:['Ring-spun cotton','Straight unisex cut without side seams','S to 3XL'],go:'See the T-shirts'},
        premium:{name:'Premium T-shirt',rows:['Combed ring-spun cotton','Side seams and a more shaped unisex fit','S to 2XL, with 3XL on many designs'],go:'See the T-shirts'},
        hoodie:{name:'Hoodie',rows:['80% cotton, 20% polyester, brushed inside','Classic unisex fit','S to 3XL on most, a few stop at 2XL'],go:'See the hoodies'}},
  fitNote:'Some colours use a cotton blend. Every product page names the fabric and has a size table.',
  tillHead:['Two offers','at checkout'],tillHeadOne:['One offer','at checkout'],
  setName:'Two Premium tees, one set',setText:save=>'Add both black Premium tees to your cart and save '+save+' automatically. Choose each size separately. It does not combine with other codes.',
  setSingle:'One by one',setBoth:'As a set',setSave:'You save',
  first:'First order with a verified account',firstHead:'15% off one T-shirt',
  firstText:'Sign in or create an account at checkout and verify your email. The discount is applied automatically to your first order. It applies once to the lowest-priced T-shirt, including baby sizes, and cannot be combined with other discounts.',
  firstShort:'Sign in at checkout, confirm your email, and the discount comes off your first order automatically.',terms:'The conditions',
  firstNote:'Not on every design yet. Where it applies, the product page shows your first-order price.',firstGo:'Browse T-shirts',
  babyHead:['For the','smallest'],babyText:'For the one who has you up before breakfast: white cotton baby T-shirts with the Berlin bear, 6 to 24 months.',babyGo:'All baby T-shirts',
  kiezHead:['Find your','Kiez'],kiezText:'Looking for your own borough? Tap its sign and see what I have for it.',kiezGo:'All twelve districts',
  faq:['Good to','know'],
  questions:[
   ['How do the sizes run?','The T-shirts and hoodies are unisex. Classic runs S to 3XL. Many Premium shirts go up to 3XL, the others stop at 2XL, and so do a few hoodies. Baby T-shirts come in 6, 12, 18 and 24 months. Each product page has a size table with length and half chest in cm. For a looser look, take one size up.'],
   ['What is the difference between Classic and Premium?','Classic is ring-spun cotton in a straight unisex cut without side seams. Premium is combed ring-spun cotton with side seams and a more shaped unisex fit. Some colours use a cotton blend, so check the fabric on the product page.'],
   ['How do I wash it?','Turn it inside out, wash it with similar colours and keep the iron off the print. The temperature differs between designs, so look at the product page of yours before the first wash.'],
   ['When does it arrive?','Each piece is printed to order. In Germany it takes 5 to 10 working days including production, in other EU countries and the US 3 to 21 working days depending on the country. The product page shows the estimated dates.'],
   ['Where do you ship?','To Germany, the EU and the US, with free shipping on T-shirts and hoodies.'],
   ['Can I send it back?','Yes. T-shirts and hoodies have the usual 14-day right of withdrawal, also when they are printed for you. You pay the return shipping unless the piece is faulty or wrong.']
  ]
 },
 de:{
  abroad:'T-Shirts und Hoodies gehen auch in die EU und die USA ohne Versandkosten. Länder und voraussichtliche Daten stehen auf der Produktseite.',
  title:['Berliner T-Shirts','und Hoodies'],
  seoTitle:'Berliner T-Shirts und Hoodies | Walk of Berlin',
  seoText:"Berliner Orte und Sprüche auf T-Shirts, Hoodies und Babyshirts, in Berlin entworfen. Unisex, auf Bestellung gedruckt, Versand in Deutschland kostenlos.",
  lead:'Orte und Sprüche, die man in Berlin kennt. Unisex, bis\u00a03XL, auf Bestellung gedruckt.',
  tees:'T-Shirts',hoodies:'Hoodies',baby:'Baby-T-Shirts',
  heroAlt:'Mann von hinten im schwarzen Nachtfahrt-Berlin-Hoodie auf Kopfsteinpflaster neben einer Bahnbrücke',
  heroTeeAlt:'Mann von hinten im schwarzen Nachtfahrt-Berlin-T-Shirt am Abend unter einer Hochbahn',
  saysHead:['Was Berlin','so sagt'],saysText:'Sätze vom Heimweg. Tipp einen an: Dann siehst du, was dahintersteckt und worauf er gedruckt ist.',
  boards:{platform:'Am Bahnsteig',till:'An der Kasse',counter:'Am Dönerstand',bells:'Am Klingelschild',pavement:'Auf dem Gehweg',shutter:'Vor dem Rollladen',chemist:'An der Apotheke',pillar:'An der Litfaßsäule'},
  says:{
   zurueck:'Die Ansage, kurz bevor die Türen zugehen. Alle einen Schritt zurück.',
   zug:'Drei Wörter auf der Anzeige, und der ganze Bahnsteig holt das Handy raus.',
   einsteigen:'Für alle, die noch in der Tür stehen und sich verabschieden.',
   weiterfahren:'Für Abende, an denen Aussteigen noch zu früh wäre.',
   nachtbus:'Der Nachtbus um 02:47. Auf seiner Anzeige steht nur ein Ziel: Zuhause.',
   karte:'Sagst du an der Kasse und schaust hoffnungsvoll aufs Kartengerät.',
   nurbar:'Der Satz, der dich zum nächsten Geldautomaten schickt.',
   allem:'Die Antwort am Dönerstand, wenn nach Salat und Soße gefragt wird.',
   fuerhier:'Die Frage, die dir an jeder Theke gestellt wird.',
   bitte:'Das letzte Wort, das du hörst, bevor die Türen zugehen. Klein gedruckt, mit drei roten Punkten.',
   aufzug:'Was das heißt, lernst du beim Umzug, ungefähr bei der dritten Kiste.',
   kiez:'Vorne die Straße, hinten der Hof mit Rädern und Mülltonnen.',
   verschenken:'Der Zettel an der Kiste, die jemand auf den Gehweg gestellt hat.',
   pfand:'Das Geld, das du für die Flasche zurückbekommst. Das Motiv sagt dazu: You deserve better.',
   sonntag:'Fällt dir ein, wenn du vor dem leeren Kühlschrank stehst.',
   grad:'In Berlin zählt das schon als Sommer.',
   naja:'Halb Schulterzucken, halb Zweifel.',
   achso:'Der Moment, in dem es doch noch Sinn ergibt.',
   bahnhof:'Wenn gar nichts mehr ankommt.',
   doch:'Die Antwort auf ein Nein, das du nicht gelten lässt.',
   alsooo:'Das lange Wort, kurz bevor endlich jemand aufsteht.',
   wurst:'Wenn dir etwas herzlich egal ist.',
   termin:'Damit stehst du im Bürgeramt am Schalter, ein bisschen stolz.',
   butter:'Alles gut, nichts mehr zu klären.',
   baer:'Hier ist richtig was los.',
   schwein:'Gerade noch gut gegangen.',
   tomaten:'Wenn jemand das Offensichtliche übersieht.',
   nase:'Jetzt reicht es wirklich.',
   vogel:'Wenn eine Idee doch sehr eigen ist.',
   pfeift:'Wenn du es wirklich nicht glauben kannst.',
   hobbys:'Der Satz aus dem ersten Deutschkurs, jetzt zum Anziehen.'
  },
  kinds:{classic:'Classic-T-Shirt',premium:'Premium-T-Shirt',sf500:'Hoodie',vintage:'T-Shirt, Vintage-Motiv',watercolour:'T-Shirt, Aquarell-Motiv'},
  saysMore:'Zur Kollektion Berliner Sprüche',
  newHead:['Neu im','Schaufenster'],newText:'Meine neuesten T-Shirts und Hoodies, je Motiv ein Teil.',
  allWord:'Alle Kleidung ansehen',
  placesHead:['Berlin,','Halt für Halt'],placesText:'Wo steigst du aus? Wisch die Linie entlang bis zu deiner Ecke.',placesTextWide:n=>`Wo steigst du aus? ${n} Ecken der Stadt, jede mit eigenem Motiv.`,
  stops:{alex:'Der Fernsehturm auf der Brust, für den Platz, an dem du umsteigst.',spaeti:'Das helle Fenster an der verregneten Ecke, davor ein Rad.',oberbaum:'Zwei Backsteintürme zwischen Kreuzberg und Friedrichshain.',tempelhof:'Die alte Landebahn, Räder und ein Drachen am Himmel.',allee:'Die gelbe Bahn auf dem Stahlviadukt über der Straße.',wannsee:'Ein weißes Segel auf dem Wasser, in einem goldenen Ring.',teufelsberg:'Die weißen Radarkuppeln über den Bäumen im Grunewald.',spandau:'Ein leeres Ruderboot im Schilf, während die Sonne über der Havel sinkt.',marzahn:'Bunte Hochhäuser über den Bäumen und ein Radfahrer.',mauerpark:'Eine Schallplatte: Seite A Flohmarkt, Seite B Karaoke.',charlottenburg:'Die Schlosskuppel über dem Ehrenhof von Schloss Charlottenburg.',koepenick:'Der Rathausturm von Köpenick über den Bäumen am Wasser.',mueggelsee:'Ein orangefarbenes Paddel und die blaue Spur eines Kajaks auf dem Müggelsee.',uhr:'Die Berlin-Uhr zeigt die Zeit mit Reihen roter und gelber Lichter.',tegel:'Ein Paddler auf dem Tegeler See, unter Kiefern im Abendlicht.'},
  teeShort:'T-Shirt',hoodieShort:'Hoodie',
  monthLabel:'Design des Monats',monthHead:['Ringbahn.','Einmal rum.'],monthText:'Du wolltest nur zwei Stationen fahren. Dann kam dein Lieblingslied. Als das Album zu Ende war, warst du wieder da, wo du eingestiegen warst.',monthGo:'Zum Ringbahn-Shirt',
  monthAlt:'Dunkelgraues T-Shirt mit den orangefarbenen und gelben Schleifen der S41 und S42',
  fitHead:['Classic oder','Premium?'],fitText:'Zwei T-Shirt-Qualitäten, eine Sorte Hoodie. Vergleich sie, bevor du wählst.',
  tags:{classic:{name:'Classic-T-Shirt',rows:['Ringgesponnene Baumwolle','Gerader Unisex-Schnitt ohne Seitennähte','S bis 3XL'],go:'Zu den T-Shirts'},
        premium:{name:'Premium-T-Shirt',rows:['Gekämmte, ringgesponnene Baumwolle','Seitennähte und ein etwas taillierter Unisex-Schnitt','S bis 2XL, bei vielen Motiven auch 3XL'],go:'Zu den T-Shirts'},
        hoodie:{name:'Hoodie',rows:['80 % Baumwolle, 20 % Polyester, innen angeraut','Klassischer Unisex-Schnitt','Meist S bis 3XL, einige nur bis 2XL'],go:'Zu den Hoodies'}},
  fitNote:'Manche Farben sind aus Mischgewebe. Material und Größentabelle stehen auf jeder Produktseite.',
  tillHead:['Zwei Angebote','an der Kasse'],tillHeadOne:['Ein Angebot','an der Kasse'],
  setName:'Zwei Premium-Shirts, ein Set',setText:save=>'Lege beide Premium-Shirts in Schwarz in den Warenkorb und spare automatisch '+save+'. Wähle die Größen einzeln. Nicht mit anderen Codes kombinierbar.',
  setSingle:'Einzeln',setBoth:'Als Set',setSave:'Du sparst',
  first:'Erstbestellung mit bestätigtem Konto',firstHead:'15 % Rabatt auf ein T-Shirt',
  firstText:'Melde dich an der Kasse an oder registriere dich und bestätige deine E-Mail-Adresse. Der Rabatt wird bei deiner ersten Bestellung automatisch abgezogen. Er gilt einmal für das günstigste T-Shirt, auch für Babygrößen, und ist nicht mit anderen Rabatten kombinierbar.',
  firstShort:'Melde dich an der Kasse an und bestätige deine E-Mail-Adresse, dann wird der Rabatt bei deiner ersten Bestellung automatisch abgezogen.',terms:'Die Bedingungen',
  firstNote:'Noch nicht auf jedem Motiv. Wo er gilt, zeigt die Produktseite deinen Erstbestellpreis.',firstGo:'T-Shirts ansehen',
  babyHead:['Für die','Kleinsten'],babyText:'Für alle, die dich vor dem Frühstück aus dem Bett holen: weiße Baby-T-Shirts aus Baumwolle mit dem Berliner Bären, 6 bis 24 Monate.',babyGo:'Alle Baby-T-Shirts',
  kiezHead:['Finde deinen','Kiez'],kiezText:'Du suchst deinen eigenen Bezirk? Tipp auf sein Schild und schau, was es dafür bei mir gibt.',kiezGo:'Alle zwölf Bezirke',
  faq:['Gut zu','wissen'],
  questions:[
   ['Wie fallen die Größen aus?','T-Shirts und Hoodies sind unisex. Classic gibt es in S bis 3XL. Viele Premium-Shirts gehen bis 3XL, die anderen bis 2XL, ebenso einige Hoodies. Baby-T-Shirts gibt es in 6, 12, 18 und 24 Monaten. Auf jeder Produktseite steht eine Größentabelle mit Länge und halber Brustweite in cm. Für einen lockeren Sitz nimm eine Größe größer.'],
   ['Was unterscheidet Classic und Premium?','Classic ist aus ringgesponnener Baumwolle und gerade geschnitten, ohne Seitennähte. Premium ist aus gekämmter, ringgesponnener Baumwolle mit Seitennähten und etwas taillierter. Manche Farben sind aus Mischgewebe, das Material steht auf der Produktseite.'],
   ['Wie wasche ich die Sachen?','Auf links drehen, mit ähnlichen Farben waschen und nicht über den Druck bügeln. Die Temperatur ist je nach Motiv verschieden, schau vor der ersten Wäsche auf die Produktseite.'],
   ['Wann kommt das Paket an?','Jedes Stück wird auf Bestellung gedruckt. Mit Herstellung dauert die Lieferung nach Deutschland 5 bis 10 Werktage, in andere EU-Länder und in die USA je nach Land 3 bis 21 Werktage. Die Produktseite zeigt die voraussichtlichen Daten.'],
   ['Wohin wird geliefert?','Nach Deutschland, in die EU und in die USA, bei T-Shirts und Hoodies mit kostenlosem Versand.'],
   ['Kann ich es zurückschicken?','Ja. Für T-Shirts und Hoodies gilt das normale Widerrufsrecht von 14 Tagen, auch wenn sie für dich gedruckt werden. Die Rücksendung zahlst du selbst, außer das Stück ist fehlerhaft oder falsch.']
  ]
 }
};

const listUrl=(k,path)=>k.href(SITE+(k.de?'/de':'')+path);
const lang=(k,pair)=>pair[k.de?1:0];
const ids=(k,list)=>list.map(k.find).filter(Boolean);
const byId=(k,re)=>(k.model?.products||[]).filter(p=>re.test(p.id)&&!p.unavailable);
const adult={classic:k=>byId(k,/^shirt-.+-classic$/),premium:k=>byId(k,/^shirt-.+-premium$/),hoodie:k=>byId(k,/^hoodie-/)};
// Like the cards, a "from" price waits for the live catalogue.
const from=(k,list)=>{if(!k.ready)return '<span class="sk-block sk-price"></span>';const price=k.lowest(list);return price?(k.de?'ab ':'from ')+price:'';};
const boards=k=>BOARDS.map(b=>({...b,says:b.says.map(([id,words,list])=>({id,words,list:ids(k,list)})).filter(s=>s.list.length)})).filter(b=>b.says.length);
const design=p=>p.id.replace(/^(?:shirt|hoodie)-/,'').replace(/-(?:classic|premium|sf500)$/,'');
// The newest T-shirts and hoodies taken in turns, one piece per design.
function latest(k,count=12){
 const lists=[k.shelf('tees'),k.shelf('hoodies')],seen=new Set(),out=[],at=[0,0];
 for(let turn=0;out.length<count&&(at[0]<lists[0].length||at[1]<lists[1].length);turn++){
  const i=turn%2;while(at[i]<lists[i].length){const p=lists[i][at[i]++];if(seen.has(design(p)))continue;seen.add(design(p));out.push(p);break;}
 }
 return out;
}
const stops=k=>STOPS.map(s=>({...s,teeP:k.find(s.tee),hoodieP:s.hoodie?k.find(s.hoodie):null})).filter(s=>s.teeP||s.hoodieP);
const teeSet=k=>k.ready?k.sets().find(s=>s.kind==='tees'&&s.a&&s.b):null;

// The small drawings that make each sign the thing it is. Decoration only.
const svg=(cls,box,inner)=>`<svg class="${cls}" viewBox="${box}" aria-hidden="true" focusable="false">${inner}</svg>`;
const ART={
 till:svg('cl-art cl-tap','0 0 40 40','<g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 14c3 4 3 8 0 12"></path><path d="M19 10c5 6 5 14 0 20"></path><path d="M26 6c7 8 7 20 0 28"></path></g>'),
 counter:svg('cl-art cl-spit','0 0 34 52','<path d="M17 2v48M6 50h22" stroke="#fff7e6" stroke-width="3" stroke-linecap="round" fill="none"></path><path d="M6 10h22l-6 32H12Z" fill="#e79a3c"></path><path d="M8 17c6 3 12 3 18 0M9 24c5 3 11 3 16 0M11 31c4 2 8 2 12 0M12 37c3 2 7 2 10 0" stroke="#8a3b12" stroke-width="2.4" fill="none" stroke-linecap="round"></path>'),
 chemist:svg('cl-art cl-cross','0 0 40 40','<path d="M14 2h12v12h12v12H26v12H14V26H2V14h12Z" fill="#35e27d"></path><path d="M17 8h6v9h9v6h-9v9h-6v-9H8v-6h9Z" fill="#04110a"></path><path d="M19 13h2v6h6v2h-6v6h-2v-6h-6v-2h6Z" fill="#35e27d"></path>'),
 pillar:svg('cl-art cl-cap','0 0 300 58','<circle cx="150" cy="6" r="5" fill="#4f7d62"></circle><path d="M150 10c48 0 92 12 106 28H44C58 22 102 10 150 10Z" fill="#35604a"></path><path d="M20 38h260l-8 9H28Z" fill="#4f7d62"></path><path d="M28 47h244v11H28Z" fill="#24402f"></path>')
};
const DOTS='<span class="cl-dots" aria-hidden="true"><i></i><i></i><i></i></span>';
const KEYPAD='<span class="cl-keys" aria-hidden="true">'+'<i></i>'.repeat(9)+'<i class="cl-no"></i><i></i><i class="cl-ok"></i></span>';

const chev=CHEVRON.replace('width="12" height="20"','width="9" height="15"');
const DOOR='<svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2 2l6 6-6 6"></path></svg>';
// The whole garment on white, for the places where the shape of the shirt matters more than the print.
const whole=(k,p)=>{const v=k.view(p),src=String(v.image||'');return src?`<img src="${k.esc(/^https?:/.test(src)?src:k.asset('assets/'+src))}" width="1000" height="1000" alt="${k.esc(v.name)}" loading="lazy" decoding="async">`:k.pic(p);};
const price=(k,p)=>`<span class="cl-price">${k.price(p)}</span>${k.ship(p)}`;

function windowLabel(k,p,go){
 return `<a class="cl-label" href="${k.url(p)}" data-sh-go="${go}"><span class="cl-label-words"><b>${k.name(p)}</b>${k.ship(p)}</span><span class="cl-label-price">${k.price(p)}</span></a>`;
}
function hero(k){
 const t=k.t,hoodie=k.find(HERO),shirt=k.find(HERO_TEE),main=hoodie||shirt;
 const doors=[['tees',[...adult.classic(k),...adult.premium(k)],'/category/berlin-t-shirts'],['hoodies',adult.hoodie(k),'/category/berlin-hoodies']].filter(([,list])=>list.length)
  .map(([key,list,path])=>`<a class="cl-door" href="${listUrl(k,path)}" data-sh-go="${key}-door"><span><b>${k.esc(t[key])}</b><span>${from(k,list)}</span></span>${DOOR}</a>`).join('');
 const man=main?`<figure class="cl-man${hoodie?' cl-street':''}">${hoodie?k.photo(DIR+'abend-1180.webp',{w:1180,h:1152,alt:t.heroAlt,eager:true,set:DIR+'abend-820.webp 820w,'+DIR+'abend-1180.webp 1180w',sizes:'(max-width:480px) 137vw, (max-width:740px) 656px, 700px'}):k.photo(DIR+'abend-tee.webp',{w:600,h:800,alt:t.heroTeeAlt,eager:true})}${windowLabel(k,main,'hero')}</figure>`:'';
 const sides=SIDES.map(s=>{const p=k.find(s.id);return p?`<figure class="cl-side cl-${s.at}">${k.photo(DIR+s.file,{w:560,h:700,alt:lang(k,s.alt)})}${windowLabel(k,p,'window')}</figure>`:'';}).join('');
 return `<header class="sh-hero cl-hero${main?'':' cl-noman'}"><span class="cl-wall-art" aria-hidden="true"></span><div class="wrap cl-stage"><div class="cl-copy">${k.crumbs()}${k.h1()}<p class="sh-lead">${k.esc(t.lead)}</p><div class="cl-doors">${doors}</div></div><div class="cl-row${sides?'':' cl-alone'}">${sides}${man}</div></div><span class="cl-wet" aria-hidden="true"></span></header>`;
}
function kindOf(k,p){
 const art=p.id.match(/-(vintage|watercolour)-classic$/)?.[1];
 return k.t.kinds[art||p.id.match(/-(classic|premium|sf500)$/)?.[1]]||'';
}
function piece(k,p){
 return `<li><a href="${k.url(p)}" data-sh-go="say"><span class="cl-glass">${k.pic(p,{sizes:'(max-width:740px) 46vw, 230px',alt:k.view(p).name})}</span><span class="cl-kind">${k.esc(kindOf(k,p))}</span>${price(k,p)}</a></li>`;
}
function say(k,s,open){
 const on=s.id===open;
 return `<button type="button" class="cl-say" id="cl-b-${s.id}" data-cl-say="${s.id}" aria-expanded="${on}" aria-controls="cl-p-${s.id}"><span class="cl-words" lang="de">${k.esc(s.words)}${s.id==='bitte'?DOTS:''}</span>${chev}</button><div class="cl-panel" id="cl-p-${s.id}" role="region" aria-labelledby="cl-b-${s.id}"${on?'':' hidden'}><p>${k.esc(k.t.says[s.id])}</p><ul class="cl-pieces cl-of-${Math.min(s.list.length,3)}">${s.list.map(p=>piece(k,p)).join('')}</ul></div>`;
}
function phrases(k){
 const all=boards(k);if(!all.length)return '';
 // Kept by the frame (redraws, Wix's second build, Back). '' = the visitor closed everything; a saying that is gone falls back to the first one.
 const known=all.flatMap(b=>b.says.map(s=>s.id)),kept=recall('say'),open=kept===''?'':known.includes(kept)?kept:known[0];
 const board=b=>`<div class="cl-board cl-${b.id}">${b.id==='pillar'?ART.pillar:''}<h3>${b.id==='till'||b.id==='counter'||b.id==='chemist'?ART[b.id]:''}<span>${k.esc(k.t.boards[b.id])}</span></h3><div class="cl-rows">${b.says.map(s=>say(k,s,open)).join('')}</div>${b.id==='till'?KEYPAD:''}</div>`;
 return `<section class="sh-part cl-says" id="sh-phrases" aria-labelledby="sh-phrases-t"><div class="wrap">${k.h2(k.t.saysHead,'phrases')}<p class="sh-text">${k.esc(k.t.saysText)}</p><div class="cl-wall">${[['platform','till'],['counter','bells','pavement','shutter','chemist'],['pillar']].map((ids,i)=>`<div class="cl-col cl-col-${i}">${all.filter(b=>ids.includes(b.id)).map(board).join('')}</div>`).join('')}</div><p class="cl-more"><a href="${listUrl(k,'/category/berliner-sprueche')}" data-sh-go="list-sprueche"><span class="cl-u">${k.esc(k.t.saysMore)}</span><span aria-hidden="true">→</span></a></p></div></section>`;
}

function fresh(k){
 const list=latest(k);if(!list.length)return '';
 const items=list.map(p=>`<li><a href="${k.url(p)}" data-sh-go="new"><span class="cl-glass">${k.pic(p,{sizes:'(max-width:740px) 62vw, 270px'})}</span><span class="cl-name">${k.name(p)}</span>${price(k,p)}</a></li>`).join('');
 return `<section class="sh-part cl-new" id="sh-new" aria-labelledby="sh-new-t"><div class="wrap">${k.h2(k.t.newHead,'new')}<p class="sh-text">${k.esc(k.t.newText)}</p>${k.rail('cl-new',items,k.t.newHead.join(' '),'cl-windows')}<p class="cl-more"><a href="${listUrl(k,'/category/berlin-clothing?collection=all')}" data-sh-go="list-all"><span class="cl-u">${k.esc(k.t.allWord)}</span><span aria-hidden="true">→</span></a></p></div></section>`;
}

function places(k){
 const list=stops(k);if(!list.length)return '';
 const tag=(k,p,word)=>p?`<a class="cl-tag" href="${k.url(p)}" data-sh-go="stop" aria-label="${k.esc(word)}, ${k.name(p)}, ${k.price(p).replace(/<[^>]+>/g,'')}"><b>${k.esc(word)}</b><span>${k.price(p)}</span>${DOOR}</a>`:'';
 const items=list.map(s=>{
  const p=s.teeP||s.hoodieP,name=lang(k,s.name);
  const picture=s.file&&s.teeP?k.photo(DIR+s.file,{w:560,h:700,alt:lang(k,s.alt)}):k.pic(p,{sizes:'(max-width:740px) 68vw, 240px'});
  return `<li class="cl-stop"><h3>${k.esc(name)}</h3><a class="cl-shot${s.file&&s.teeP?' cl-person':''}" href="${k.url(p)}" data-sh-go="stop" tabindex="-1" aria-hidden="true">${picture}</a><p>${k.esc(k.t.stops[s.key])}</p><div class="cl-tags">${tag(k,s.teeP,k.t.teeShort)}${tag(k,s.hoodieP,k.t.hoodieShort)}</div>${k.ship(p)}</li>`;
 }).join('');
 return `<section class="sh-part cl-places" id="sh-places" aria-labelledby="sh-places-t"><div class="wrap">${k.h2(k.t.placesHead,'places')}<p class="sh-text cl-phone">${k.esc(k.t.placesText)}</p><p class="sh-text cl-wide">${k.esc(k.t.placesTextWide(list.length))}</p>${k.rail('cl-line',items,k.t.placesHead.join(' '),'cl-line')}</div></section>`;
}

// The ring line as a ring: two tracks around the shirt, one for each direction.
const RING=(()=>{let dots='';for(let i=0;i<20;i++){if(i%5===0)continue;const a=i/20*Math.PI*2;dots+=`<circle cx="${(180+157*Math.cos(a)).toFixed(1)}" cy="${(180+157*Math.sin(a)).toFixed(1)}" r="4.4"></circle>`;}
 const stop=(x,y,name,turn=0)=>{const w=name.length*7.7+18;return `<g transform="translate(${x} ${y})${turn?` rotate(${turn})`:''}"><rect x="${-w/2}" y="-12" width="${w}" height="24" rx="12" fill="#f3efe3"></rect><text y="4.5" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-size="13.5" font-weight="700" fill="#11171b">${name}</text></g>`;};
 return `<svg class="cl-ring" viewBox="0 0 360 360" aria-hidden="true" focusable="false"><circle cx="180" cy="180" r="163" fill="none" stroke="#f28c28" stroke-width="6"></circle><circle cx="180" cy="180" r="151" fill="none" stroke="#ffe500" stroke-width="4"></circle><g fill="#11171b" stroke="#f3efe3" stroke-width="2.4">${dots}</g>${stop(180,23,'Gesundbrunnen')}${stop(337,180,'Ostkreuz',90)}${stop(180,337,'Südkreuz')}${stop(23,180,'Westkreuz',-90)}</svg>`;})();
function month(k){
 const p=k.host.d2monthId?k.find(k.host.d2monthId):null;if(!p)return '';
 const t=k.t;
 return `<section class="sh-part cl-month" id="sh-month" aria-labelledby="sh-month-t"><div class="wrap"><div class="cl-month-words"><p class="cl-month-label">${k.esc(t.monthLabel)}</p>${k.h2(t.monthHead,'month')}<p class="sh-text">${k.esc(t.monthText)}</p></div><a class="cl-ringbox" href="${k.url(p)}" data-sh-go="month" tabindex="-1" aria-hidden="true">${RING}<span>${k.pic(p,{sizes:'(max-width:740px) 70vw, 340px',alt:t.monthAlt})}</span></a><div class="cl-month-buy"><a class="cl-go" href="${k.url(p)}" data-sh-go="month">${k.esc(t.monthGo)}</a><p>${price(k,p)}</p></div></div></section>`;
}

const TEE='M20 6l-14 8 6 13 7-3v34h34V24l7 3 6-13-14-8c-3 4-7 6-11 6S23 10 20 6Z';
const SHAPES={
 classic:`<path d="${TEE}"></path>`,
 premium:'<path d="M20 6l-14 8 6 13 7-3c3 12 1 22 0 34h34c-1-12-3-22 0-34l7 3 6-13-14-8c-3 4-7 6-11 6S23 10 20 6Z"></path><path d="M22 27c2 10 1 20 0 28M50 27c-2 10-1 20 0 28" stroke-dasharray="3 3"></path>',
 hoodie:'<path d="M24 12L12 18 5 50l9 2 5-20v27h34V32l5 20 9-2-7-32-12-6c0-7-5-10-12-10s-12 3-12 10Z"></path><path d="M24 12c2 6 7 9 12 9s10-3 12-9M27 59V46l5-5h8l5 5v13"></path>'
};
function labels(k){
 const paths={classic:'/category/berlin-t-shirts',premium:'/category/berlin-t-shirts',hoodie:'/category/berlin-hoodies'};
 const tags=Object.keys(paths).map(key=>{
  const list=adult[key](k);if(!list.length)return '';const t=k.t.tags[key];
  return `<li class="cl-hang cl-hang-${key}"><svg class="cl-string" width="40" height="34" viewBox="0 0 40 34" aria-hidden="true" focusable="false"><path d="M20 34C6 22 8 4 20 3s14 19 0 31" fill="none" stroke="#c9b98f" stroke-width="1.6"></path></svg><div><svg class="cl-shape" viewBox="0 0 72 64" aria-hidden="true" focusable="false">${SHAPES[key]}</svg><h3>${k.esc(t.name)}</h3><ul>${t.rows.map(r=>`<li>${k.esc(r)}</li>`).join('')}</ul><p class="cl-hang-price"><span class="cl-price">${from(k,list)}</span>${k.ship(list[0])}</p><a href="${listUrl(k,paths[key])}" data-sh-go="list-${key}"><span class="cl-u">${k.esc(t.go)}</span><span aria-hidden="true">→</span></a></div></li>`;
 }).join('');
 if(!tags)return '';
 return `<section class="sh-part cl-fit" id="sh-fit" aria-labelledby="sh-fit-t"><div class="wrap">${k.h2(k.t.fitHead,'fit')}<p class="sh-text">${k.esc(k.t.fitText)}</p><ul class="cl-hangers">${tags}</ul><p class="cl-note">${k.esc(k.t.fitNote)}</p></div></section>`;
}

function till(k){
 const set=teeSet(k),any=k.shelf('tees').length,t=k.t,live=!!k.host.catalogue&&!k.host.d2Loading;
 // The set and its saving are only known once the live catalogue is in. Until then its place is kept: the same boxes, not to be seen or tapped, so nothing below moves.
 const [a,b]=SET_PAIR.map(k.find),held=!set&&!live&&a?.priceCents===SET_PRICE&&b?.priceCents===SET_PRICE?{a,b,sum:a.priceCents+b.priceCents,save:990,total:a.priceCents+b.priceCents-990}:null;
 const pairOf=set||held;
 if(!pairOf&&!any)return '';
 const money=cents=>k.ready?k.money(cents):'\u2007\u2007\u2007\u2007\u2007';   // no figure at all before the first prices
 const one=p=>`<a href="${k.url(p)}" data-sh-go="set"><span class="cl-glass">${whole(k,p)}</span><span class="cl-name">${k.name(p)}</span></a>`;
 const pair=pairOf?`<div class="cl-slip-part cl-slip-set${set?'':' cl-wait'}"><h3>${k.esc(t.setName)}</h3><div class="cl-pair">${one(pairOf.a)}<span class="cl-plus" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 18 18"><path d="M9 2v14M2 9h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"></path></svg></span>${one(pairOf.b)}</div><dl><div><dt>${k.esc(t.setSingle)}</dt><dd>${money(pairOf.sum)}</dd></div><div><dt>${k.esc(t.setSave)}</dt><dd>${money(pairOf.save)}</dd></div><div class="cl-total"><dt>${k.esc(t.setBoth)}</dt><dd>${money(pairOf.total)}</dd></div></dl>${k.ship(pairOf.a)}<p>${k.esc(t.setText(money(pairOf.save)))}</p></div>`:'';
 const first=any?`<div class="cl-slip-part cl-slip-first"><p class="cl-first">${k.esc(t.first)}</p><h3>${k.esc(t.firstHead)}</h3><p>${k.esc(t.firstShort)}</p><p>${k.esc(t.firstNote)}</p><details class="cl-terms"><summary>${k.esc(t.terms)}</summary><p>${k.esc(t.firstText)}</p></details><a class="cl-go" href="${listUrl(k,'/category/berlin-t-shirts')}" data-sh-go="first-order">${k.esc(t.firstGo)}</a></div>`:'';
 return `<section class="sh-part cl-till-part${k.ready?'':' cl-wait'}" id="sh-offers" aria-labelledby="sh-offers-t"><div class="wrap">${k.h2(pairOf&&first?t.tillHead:t.tillHeadOne,'offers')}<div class="cl-receipt">${pair}${first}</div></div></section>`;
}

function babies(k){
 const list=k.shelf('baby');if(!list.length)return '';
 const items=list.map(p=>`<li><a href="${k.url(p)}" data-sh-go="baby"><span class="cl-glass">${k.pic(p,{sizes:'(max-width:740px) 52vw, 250px'})}</span><span class="cl-name">${k.name(p)}</span>${price(k,p)}</a></li>`).join('');
 return `<div class="cl-dawn" aria-hidden="true"></div><section class="sh-part cl-baby cl-day" id="sh-baby" aria-labelledby="sh-baby-t"><div class="wrap">${k.h2(k.t.babyHead,'baby')}<p class="sh-text">${k.esc(k.t.babyText)}</p>${k.rail('cl-baby',items,k.t.baby,'cl-cots')}<p class="cl-more"><a href="${listUrl(k,'/category/berlin-baby-t-shirts')}" data-sh-go="list-baby"><span class="cl-u">${k.esc(k.t.babyGo)}</span><span aria-hidden="true">→</span></a></p></div></section>`;
}
// The addresses of the district pages (design2.js, districtListing).
const BOROUGHS=[['mitte','Mitte'],['friedrichshain-kreuzberg','Friedrichshain-Kreuzberg'],['pankow','Pankow'],['charlottenburg-wilmersdorf','Charlottenburg-Wilmersdorf'],['spandau','Spandau'],['steglitz-zehlendorf','Steglitz-Zehlendorf'],['tempelhof-schoeneberg','Tempelhof-Schöneberg'],['neukoelln','Neukölln'],['treptow-koepenick','Treptow-Köpenick'],['marzahn-hellersdorf','Marzahn-Hellersdorf'],['lichtenberg','Lichtenberg'],['reinickendorf','Reinickendorf']];
function kiez(k){
 const all='/category/all-products?view=bezirke',signs=BOROUGHS.map(([slug,name])=>`<li><a class="cl-sign" href="${listUrl(k,all+'&bezirk='+slug)}" data-sh-go="kiez-${slug}">${name}</a></li>`).join('');
 return `<section class="cl-kiez cl-day" aria-labelledby="sh-kiez-t"><div class="wrap">${k.h2(k.t.kiezHead,'kiez')}<p class="sh-text">${k.esc(k.t.kiezText)}</p>${k.rail('cl-kiez',signs,k.t.kiezHead.join(' '),'cl-signs')}<p class="cl-more"><a href="${listUrl(k,all)}" data-sh-go="kiez"><span class="cl-u">${k.esc(k.t.kiezGo)}</span><span aria-hidden="true">→</span></a></p></div></section>`;
}

const items=k=>[
 ...ids(k,[HERO,...SIDES.map(s=>s.id)]),
 ...boards(k).flatMap(b=>b.says.flatMap(s=>s.list)),
 ...latest(k),
 ...stops(k).flatMap(s=>[s.teeP,s.hoodieP]),
 k.host.d2monthId&&k.find(k.host.d2monthId),
 ...(teeSet(k)?[teeSet(k).a,teeSet(k).b]:[]),
 ...k.shelf('baby')
].filter(Boolean);

const body=k=>`<div class="cl-night" style="--grain:url('${k.asset('assets/'+DIR+'grain.png')}')">${hero(k)}${phrases(k)}${fresh(k)}${places(k)}${month(k)}${labels(k)}${till(k)}</div>${babies(k)}${kiez(k)}<div class="cl-day cl-end">${k.proof({press:false})}<div class="wrap">${k.trust()}</div>${k.faq()}</div>${k.more()}`;

// A tap lights the window under a saying. One is open at a time; the tapped line stays where the finger is.
function start(host,root,count){
 root.addEventListener('click',event=>{
  const button=event.target.closest?.('[data-cl-say]');if(!button)return;
  const shopRoot=button.closest('.sh-clothing'),id=button.dataset.clSay,open=button.getAttribute('aria-expanded')!=='true',before=button.getBoundingClientRect().top;
  remember('say',open?id:'');
  for(const other of shopRoot.querySelectorAll('[data-cl-say]')){
   const on=open&&other===button;other.setAttribute('aria-expanded',String(on));
   const panel=other.nextElementSibling;if(panel)panel.hidden=!on;
  }
  const moved=button.getBoundingClientRect().top-before;
  if(Math.abs(moved)>1)window.scrollBy({top:moved,behavior:'instant'});
  if(open)count('say-'+id);
 });
}

const CSS=`
.sh-clothing{--ground:#11171b;--ink:#f3efe3;--accent:#ffe500;--lamp:#f7eeda;--dusk:#14231b;background:var(--ground)}
:where(.sh-clothing) a{color:inherit}:where(.sh-clothing) h1,:where(.sh-clothing) h2,:where(.sh-clothing) h3{color:inherit}
.sh.sh-clothing .d2-ship{font-size:13px;line-height:1.35;color:inherit}
.sh-clothing h3{margin:0;font-family:'Space Grotesk','Space Grotesk Fallback',sans-serif;color:inherit;letter-spacing:0}
.sh-clothing button{font-family:inherit;color:inherit}
.cl-night{background-color:#11171b;background-image:var(--grain);background-size:96px}
.cl-day{--ground:#f9f6ec;--ink:#072f1e;--accent:#1B5E20;background:#f9f6ec;color:#072f1e}
.sh-clothing .cl-price{display:block;font:700 17px/1.25 'Space Grotesk','Space Grotesk Fallback',sans-serif}
.sh-clothing .cl-glass{display:block;aspect-ratio:3/4;overflow:hidden;background:var(--lamp);border-radius:3px}
.sh-clothing .cl-glass img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}
.sh-clothing .cl-name{display:block;margin:10px 0 4px;font:500 14px/1.3 'Space Grotesk','Space Grotesk Fallback',sans-serif}
.sh-clothing .cl-more{margin-top:14px}.sh-clothing .cl-more a,.sh-clothing .cl-hang a{display:inline-flex;align-items:center;gap:8px;min-height:44px;font-weight:700;text-decoration:none}.cl-u{text-decoration:underline;text-decoration-thickness:2px;text-decoration-color:var(--accent);text-underline-offset:6px}
.sh-clothing .sh-part{padding:30px 0 32px}
.sh-clothing .cl-go{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 22px;border-radius:4px;background:#ffe500;color:#072f1e;font:700 17px/1.2 'Space Grotesk','Space Grotesk Fallback',sans-serif;text-decoration:none;text-align:center}

/* first screen: the evening street */
.sh-clothing .cl-hero{--brick:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='40'%3E%3Crect width='56' height='40' fill='%23151414'/%3E%3Cg fill='%23231c19'%3E%3Crect x='1' y='1' width='54' height='18' rx='1'/%3E%3Crect x='-27' y='21' width='54' height='18' rx='1'/%3E%3Crect x='29' y='21' width='54' height='18' rx='1'/%3E%3C/g%3E%3C/svg%3E")}
.sh-clothing .cl-hero{height:720px;height:clamp(488px,calc(100svh - 150px),720px);min-height:0;background:#161616;color:#f3efe3}
.cl-hero .cl-stage{position:static;display:flex;flex-direction:column;height:100%}
.cl-copy{position:relative;z-index:2;flex:none;padding-top:12px}
.cl-copy .sh-crumbs{color:#e4e5dc}
.sh-clothing .cl-copy .sh-h1{margin-top:2px;font-size:clamp(38px,11.3vw,46px);line-height:1.02;text-shadow:0 2px 14px rgba(0,0,0,.4)}
.sh-clothing .cl-copy .sh-h1 em{display:block;width:max-content;color:#ffe500}
.sh-clothing .cl-copy .sh-lead{margin-top:9px}
/* two lit doors */
.cl-doors{position:relative;display:flex;gap:8px;margin-top:13px}
.sh-clothing .cl-door{position:relative;flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:60px;padding:6px 14px;background:#f9f6ec;color:#072f1e;border-radius:3px;text-decoration:none;box-shadow:0 8px 18px rgba(0,0,0,.35)}
.cl-door b{display:block;font:700 19px/23px 'Space Grotesk','Space Grotesk Fallback',sans-serif}.cl-door span span{display:block;font:500 14px/18px 'Space Grotesk','Space Grotesk Fallback',sans-serif}.cl-door svg{flex:none}
/* the window with the man starts high enough that his hair is just under the doors: it sits 20.6 % of its width down the picture. Its width leaves the print on the hoodie clear of
   the label: the print ends 74.1 % of that width below the hair line, 469px = 150 around this screen + 254 copy + 65 label and air. 73.3vw is the least that still fills the screen */
.cl-row{--pw:min(100vw,480px);--pw:min(100vw,480px,max(min(73.3vw,480px),calc((100svh - 469px) * 1.35)));position:relative;flex:1 1 0;min-height:0;margin:calc(10px - .206 * var(--pw)) -16px 0}
.sh-clothing .cl-man{position:absolute;inset:0 auto;left:calc((100% - var(--pw)) / 2);width:var(--pw);margin:0}
/* the label spans the screen even when the picture is narrower */
.sh-clothing .cl-man .cl-label{left:calc((var(--pw) - 100vw) / 2);right:calc((var(--pw) - 100vw) / 2);z-index:1}
/* the street picture is 1.366 times as wide as the man's own window: brick and cobbles go on to both edges of the screen */
.sh-clothing .cl-street img{width:136.6%;max-width:none;margin-left:-18.3%}
@media(min-width:600px) and (max-width:740px){.cl-street::after{content:'';position:absolute;inset:0 -18.3%;pointer-events:none;background:linear-gradient(90deg,#161616,rgba(22,22,22,0) 12%,rgba(22,22,22,0) 88%,#161616)}}
.cl-man img{width:100%;height:100%;object-fit:cover;object-position:50% 0;-webkit-mask-image:linear-gradient(transparent,#000 72px);mask-image:linear-gradient(transparent,#000 72px)}
.sh-clothing .cl-side{display:none}
.sh-clothing .cl-wet{display:none}
.sh-clothing .cl-wall-art{display:block;position:absolute;inset:0;background:linear-gradient(#23211f,#161616 34%)}
.sh-clothing .cl-label{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;align-items:flex-end;gap:12px;padding:18px 16px 11px;color:#f9f6ec;text-decoration:none;background:linear-gradient(rgba(14,14,14,0),rgba(14,14,14,.74) 42%,rgba(14,14,14,.9))}
.cl-label-words{min-width:0}
.cl-label-words b{display:block;font:700 15px/20px 'Space Grotesk','Space Grotesk Fallback',sans-serif}
.cl-label-price{flex:none;font:700 18px/22px 'Space Grotesk','Space Grotesk Fallback',sans-serif}
@media(max-width:389px){.cl-label-words b{font-size:14px}.sh-clothing .cl-label-price{font-size:16px}}
/* short screens: the copy moves up, so the print stays in the window */
@media(max-width:740px) and (max-height:700px){.cl-row{--pw:min(100vw,480px,max(min(73.3vw,480px),calc((max(100svh,638px) - 436px) * 1.35)))}.cl-copy{padding-top:8px}.sh-clothing .cl-copy .sh-h1{font-size:clamp(34px,10vw,40px)}.sh-clothing .cl-copy .sh-lead{margin-top:6px}.cl-doors{margin-top:9px}.sh-clothing .cl-door{min-height:52px;padding-top:4px;padding-bottom:4px}}
@media(max-width:340px) and (max-height:700px){.cl-row{--pw:max(73.3vw,calc((max(100svh,638px) - 449px) * 1.35))}}
@media(max-width:740px){.sh-clothing .cl-hero.cl-noman{height:auto;padding-bottom:30px}.sh-clothing .cl-noman .cl-row{display:none}}

/* the signs */
.cl-says{position:relative}
.cl-wall{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;margin-top:20px}
.cl-col{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-content:start;min-width:0}.cl-dots{display:inline-flex;gap:4px;margin-left:8px}.cl-dots i{width:7px;height:7px;border-radius:50%;background:#e8402f}
.cl-board{position:relative;min-width:0;padding:14px 12px 12px;border-radius:6px}
.sh-clothing .cl-board h3{display:flex;align-items:center;gap:10px;font-size:14px;font-weight:700;line-height:1.3;padding:0 4px 8px}
.cl-art{flex:none}.cl-tap{width:30px;height:30px}.cl-spit{width:28px;height:42px}.cl-cross{width:34px;height:34px}
.sh-clothing .cl-say{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:52px;margin:0;padding:6px 6px;border:0;border-radius:0;background:none;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}
.cl-words{display:block;min-width:0;font-family:var(--head);font-size:clamp(30px,9.4vw,38px);line-height:1;text-wrap:balance}
.cl-say svg{flex:none;transition:transform .15s}.cl-say[aria-expanded=true] svg{transform:rotate(90deg)}
.sh-clothing .cl-panel{--accent:#1B5E20;margin:6px 0 12px;padding:14px 12px 16px;background:var(--lamp);color:var(--dusk);border-radius:4px;box-shadow:0 0 0 1px rgba(0,0,0,.18),0 0 34px rgba(255,188,92,.34)}
.sh-clothing .cl-panel>p{font:500 16px/1.45 'Space Grotesk','Space Grotesk Fallback',sans-serif}
.sh-clothing .cl-pieces{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:12px}
.cl-pieces li{min-width:0}
.sh-clothing .cl-pieces a{display:block;color:var(--dusk);text-decoration:none}
.sh-clothing .cl-pieces .cl-glass{background:#fffaf0;border:1px solid rgba(20,35,27,.14)}
.sh-clothing .cl-kind{display:block;margin:8px 0 2px;font:500 13px/1.3 'Space Grotesk','Space Grotesk Fallback',sans-serif}
.sh-clothing .cl-pieces.cl-of-1 li,.sh-clothing .cl-pieces.cl-of-3 li:nth-child(n+3){grid-column:1/-1}
.sh-clothing .cl-pieces.cl-of-1 a,.sh-clothing .cl-pieces.cl-of-3 li:nth-child(n+3) a{display:grid;grid-template-columns:minmax(0,46%) minmax(0,1fr);grid-template-rows:auto auto auto 1fr;column-gap:12px;align-items:start}
.sh-clothing .cl-pieces.cl-of-1 .cl-glass,.sh-clothing .cl-pieces.cl-of-3 li:nth-child(n+3) .cl-glass{grid-row:1/-1}
/* platform display */
.cl-platform{background:#050708;border:2px solid #343c42;box-shadow:0 14px 24px rgba(0,0,0,.45),inset 0 0 40px rgba(255,160,40,.07)}
.cl-platform h3{color:#dfe5e8;border-bottom:1px solid #2c3338}
.sh-clothing .cl-platform .cl-say{color:#ffb53a;border-bottom:1px solid #1d2327}
.cl-platform .cl-words{position:relative;text-shadow:0 0 9px rgba(255,160,40,.55);letter-spacing:.02em}
.cl-platform .cl-words::after{content:'';position:absolute;inset:-2px;background:radial-gradient(circle,rgba(0,0,0,0) 45%,rgba(5,7,8,.55) 75%) 0 0/3px 3px;pointer-events:none}
/* card reader */
.cl-till{background:linear-gradient(160deg,#4a545b,#283036);border-radius:20px 20px 12px 12px;box-shadow:0 14px 24px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.18)}
.sh-clothing .cl-till h3{justify-content:center;color:#f3efe3}
.cl-keys{display:grid;grid-template-columns:repeat(3,54px);justify-content:center;gap:7px 12px;padding:14px 0 6px}.cl-keys i{height:17px;border-radius:5px;background:#dfe4e2;box-shadow:0 2px 0 #12171a}.cl-keys .cl-no{background:#e0574a}.cl-keys .cl-ok{background:#47b267}
.cl-till .cl-rows{background:#d5e3cd;color:#10201a;border-radius:6px;padding:2px 8px;box-shadow:inset 0 2px 8px rgba(0,0,0,.35)}
.cl-till .cl-say+.cl-panel+.cl-say{border-top:1px dashed rgba(16,32,26,.45)}
/* counter menu, lit from behind */
.cl-counter{background:#fff1d4;color:#8a1a10;box-shadow:0 0 36px rgba(255,196,110,.34),0 14px 24px rgba(0,0,0,.4);padding-top:0}
.sh-clothing .cl-counter h3{margin:0 -12px 6px;padding:8px 16px;background:#a8241b;color:#fff7e6;border-radius:6px 6px 0 0;font-size:17px}
.sh-clothing .cl-counter .cl-say{border-bottom:2px dotted rgba(138,26,16,.35)}
/* door bells */
.cl-board.cl-bells{background:linear-gradient(135deg,#d5d9d9,#a7adaf 48%,#cfd3d3);color:#161c1f;box-shadow:0 14px 24px rgba(0,0,0,.45),inset 0 0 0 2px rgba(255,255,255,.45)}
.sh-clothing .cl-board.cl-bells .cl-say{margin:0 0 8px;padding:8px 10px 8px 14px;background:#fbf9f1;border-radius:3px;box-shadow:inset 0 1px 3px rgba(0,0,0,.28)}
.cl-bells .cl-say svg path{display:none}
.cl-board.cl-bells .cl-say svg{box-sizing:content-box;padding:10px 12px 10px 14px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f7e3a6,#b48a35 70%);box-shadow:0 0 0 4px #8d9496,0 3px 4px 3px rgba(0,0,0,.3);margin-right:4px}
.cl-board.cl-bells .cl-say[aria-expanded=true] svg{transform:none;background:radial-gradient(circle at 50% 50%,#fff7d0,#ffd400 75%)}
/* cardboard box */
.cl-pavement{background:linear-gradient(90deg,transparent 0 31%,rgba(90,55,20,.22) 31.2% 31.6%,rgba(255,235,200,.18) 31.8% 32.2%,transparent 32.4%),repeating-linear-gradient(92deg,rgba(120,80,35,.07) 0 2px,transparent 2px 7px),linear-gradient(175deg,#d2a971,#bd9159);color:#27190b;border-radius:2px;box-shadow:0 16px 22px rgba(0,0,0,.5)}
.cl-pavement::before{content:'';position:absolute;left:8px;right:8px;top:-9px;height:9px;background:#a87f4a;clip-path:polygon(0 100%,3% 0,47% 20%,50% 100%,53% 20%,97% 0,100% 100%)}
.cl-pavement::after{content:'';position:absolute;right:-6px;top:6px;width:92px;height:26px;background:rgba(240,228,196,.55);transform:rotate(34deg);box-shadow:0 1px 2px rgba(60,35,10,.25);pointer-events:none}
.cl-pavement .cl-words{transform:rotate(-1.6deg);font-size:clamp(34px,10.4vw,44px)}
.sh-clothing .cl-pavement .cl-say{border-bottom:2px solid rgba(39,25,11,.22)}
/* shutter with a note */
.cl-shutter{background:repeating-linear-gradient(#6a747a 0 11px,#465056 11px 13px);box-shadow:0 14px 24px rgba(0,0,0,.45)}
.sh-clothing .cl-shutter h3{display:inline-block;margin-bottom:8px;padding:5px 10px;background:#22292e;color:#f3efe3;border-radius:3px}
.cl-shutter .cl-rows{position:relative}.cl-shutter .cl-rows::before{content:'';position:absolute;left:50%;top:-9px;width:84px;height:21px;margin-left:-42px;background:rgba(232,214,160,.78);transform:rotate(-3deg);z-index:1;pointer-events:none}
.sh-clothing .cl-shutter .cl-say{background:#fdfaed;color:#14191b;padding:12px 14px;transform:rotate(-1.2deg);box-shadow:0 6px 12px rgba(0,0,0,.35)}
/* chemist's sign */
.cl-chemist{background:radial-gradient(circle,rgba(80,255,150,.13) 0 1px,transparent 1.6px) 0 0/7px 7px,#04110a;border:3px solid #1f7a45;box-shadow:0 0 30px rgba(60,255,140,.18),0 14px 24px rgba(0,0,0,.45)}
.sh-clothing .cl-chemist h3{color:#d6f5e1}
.sh-clothing .cl-chemist .cl-say{color:#64f59c}
.cl-chemist .cl-words{text-shadow:0 0 10px rgba(80,255,150,.6)}
/* poster pillar */
.cl-pillar{padding:0;background:none}
.cl-pillar .cl-cap{display:block;width:100%;height:auto}
.sh-clothing .cl-pillar h3{justify-content:center;margin:0 4%;padding:9px 4px;background:#24402f;color:#f3efe3}
.cl-pillar .cl-rows{position:relative;display:flex;flex-wrap:wrap;align-items:stretch;margin:0 4%;padding:6px 6px 10px;background:linear-gradient(90deg,#16261d,#3a5c4a 40%,#2d4a3a 72%,#121f18);box-shadow:0 16px 26px rgba(0,0,0,.5)}
.cl-pillar .cl-rows::after{content:'';position:absolute;left:-3%;right:-3%;bottom:-12px;height:12px;background:#35604a;border-radius:0 0 4px 4px}
.sh-clothing .cl-pillar .cl-say{flex:1 1 38%;justify-content:center;min-height:50px;margin:-2px -1px 0;gap:8px;padding:7px 10px;background:#f4eedc;color:#141b17;text-align:center;box-shadow:0 2px 6px rgba(0,0,0,.45);transform:rotate(-.9deg)}
.sh-clothing .cl-pillar .cl-say:nth-of-type(5n+2){background:#f6d65e;transform:rotate(1.1deg)}
.sh-clothing .cl-pillar .cl-say:nth-of-type(5n+3){background:#bcd6ea;transform:rotate(.4deg)}
.sh-clothing .cl-pillar .cl-say:nth-of-type(5n+4){background:#f0b9aa;transform:rotate(-1.3deg)}
.sh-clothing .cl-pillar .cl-say:nth-of-type(5n){background:#e9e4d6;transform:rotate(.8deg)}
.sh-clothing .cl-pillar .cl-say svg{width:7px;height:12px;opacity:.75}
.sh-clothing .cl-pillar .cl-words{font-size:23px}
.sh-clothing .cl-pillar .cl-say[aria-expanded=true]{position:relative;z-index:1;transform:none;box-shadow:inset 0 0 0 3px #11171b,0 0 0 3px #ffe500}
.sh-clothing .cl-pillar .cl-panel{position:relative;z-index:1;flex:0 0 100%;min-width:0;margin:8px 0}

/* a dark focus ring on the signs that are paper, plastic or metal */
.sh-clothing :is(.cl-till,.cl-counter,.cl-pavement,.cl-bells,.cl-shutter,.cl-pillar) .cl-say{--accent:#072f1e;outline-offset:-3px}
.sh-clothing .cl-tag{--accent:#072f1e}

/* lit windows */
.sh-clothing .cl-windows>li{width:min(62vw,270px)}
.sh-clothing .cl-windows a,.sh-clothing .cl-cots a{display:block;text-decoration:none}
.sh-clothing .cl-windows .cl-glass{position:relative;border-radius:0;box-shadow:0 0 0 7px #05080a,0 0 0 8px #37434a,0 0 36px 10px rgba(255,186,90,.22)}
.sh-clothing .cl-windows>li{position:relative;padding-top:20px}
.cl-windows>li::before{content:'';position:absolute;left:-12px;right:-12px;top:0;height:34px;z-index:1;background:repeating-linear-gradient(90deg,#b8332a 0 24px,#f3e6c8 24px 48px);-webkit-mask:radial-gradient(12px at 50% 0,#000 98%,transparent) 0 100%/24px 12px repeat-x,linear-gradient(#000,#000) top/100% 22px no-repeat;mask:radial-gradient(12px at 50% 0,#000 98%,transparent) 0 100%/24px 12px repeat-x,linear-gradient(#000,#000) top/100% 22px no-repeat;pointer-events:none}
.cl-windows>li:nth-child(3n+2)::before{background:repeating-linear-gradient(90deg,#1f6b4a 0 24px,#f3e6c8 24px 48px)}
.cl-windows>li:nth-child(3n)::before{background:repeating-linear-gradient(90deg,#24588a 0 24px,#f3e6c8 24px 48px)}
.sh-clothing .cl-windows .cl-glass::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,rgba(255,255,255,0) 40%,rgba(255,255,255,.28) 46%,rgba(255,255,255,0) 54%)}
.sh-clothing .cl-windows{padding-top:8px;padding-left:28px;scroll-padding:0 28px;gap:34px}
.sh-clothing .cl-windows .cl-name{position:relative;margin:7px -12px 0;padding:14px 12px 0;border-top:6px solid #37434a;background:radial-gradient(60% 100% at 50% 0,rgba(255,186,90,.2),transparent) no-repeat}
.sh-clothing .cl-windows .cl-price,.sh-clothing .cl-windows .d2-ship{margin-top:4px}

/* the ride home */
.sh-clothing .cl-wide{display:none}
.sh-clothing .cl-line{margin-top:20px;gap:18px}
.sh-clothing .cl-stop{width:min(70vw,270px);display:flex;flex-direction:column}
.sh-clothing .cl-stop h3{position:relative;font:400 30px/1.1 var(--head);padding:0 0 30px;white-space:nowrap}
.cl-stop h3::before{content:'';position:absolute;left:0;right:-18px;bottom:11px;height:5px;background:#ffe500}
.cl-stop:last-child h3::before{right:0}
.cl-stop h3::after{content:'';position:absolute;left:8px;bottom:5px;width:11px;height:11px;border:3px solid #ffe500;border-radius:50%;background:#11171b}
.sh-clothing .cl-shot{display:block;aspect-ratio:4/5;overflow:hidden;background:var(--lamp);border-radius:110px 110px 3px 3px;box-shadow:0 0 30px rgba(255,186,90,.18)}
.cl-shot img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}
.cl-shot.cl-person{background:#0b0f11}.cl-shot.cl-person img{object-fit:cover;mix-blend-mode:normal}
.sh-clothing .cl-stop p{margin:12px 0 10px;font-size:15px;line-height:1.4;flex:1}
.cl-tags{display:flex;gap:8px;margin-bottom:7px}
.sh-clothing .cl-tag{position:relative;flex:1 1 0;min-width:0;max-width:calc(50% - 4px);display:flex;flex-direction:column;justify-content:center;min-height:52px;padding:6px 20px 6px 10px;border-bottom:3px solid #ffe500;background:#f7eeda;color:#14231b;border-radius:3px;text-decoration:none}
.sh-clothing .cl-tag:only-child{max-width:none}
.cl-tag svg{position:absolute;right:7px;top:50%;margin-top:-8px}
.cl-tag b{font:700 15px/1.2 'Space Grotesk','Space Grotesk Fallback',sans-serif}.cl-tag span{font:500 14px/1.25 'Space Grotesk','Space Grotesk Fallback',sans-serif}

/* design of the month */
.cl-month{text-align:center}
.cl-month-label{color:#f7a04a;font-weight:700;font-size:15px;margin-bottom:6px!important}
.cl-month .sh-text{margin-left:auto;margin-right:auto}
.sh-clothing .cl-ringbox{position:relative;display:block;width:min(100%,328px);aspect-ratio:1;margin:20px auto 16px}
.cl-ring{position:absolute;inset:0;width:100%;height:100%}
.cl-ringbox>span{position:absolute;inset:12%;overflow:hidden;border-radius:50%;background:var(--lamp);box-shadow:0 0 44px rgba(255,186,90,.3)}
.cl-ringbox img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply;transform:scale(.94)}
.cl-month-buy .cl-price{font-size:20px;margin-top:12px}

/* swing labels */
.sh-clothing .cl-hangers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 12px;margin-top:22px}
.sh-clothing .cl-hang{position:relative;display:flex;flex-direction:column;padding-top:28px;color:#14231b;border-top:6px solid #3a454c}.sh-clothing .cl-hang-hoodie{grid-column:1/-1}
.cl-string{position:absolute;left:50%;top:-7px;margin-left:-20px;z-index:1}
.sh-clothing .cl-hang>div{position:relative;flex:1;display:flex;flex-direction:column;width:100%;max-width:330px;margin:0 auto;padding:28px 12px 8px;background:#efe5cb;border-radius:4px;box-shadow:0 12px 22px rgba(0,0,0,.42);clip-path:polygon(34px 0,calc(100% - 34px) 0,100% 34px,100% 100%,0 100%,0 34px);text-align:center}
.cl-hang>div::before{content:'';position:absolute;left:50%;top:9px;width:11px;height:11px;margin-left:-7.5px;border:2px solid #b7a474;border-radius:50%;background:#11171b}
.sh-clothing .cl-hang h3{font:400 27px/1.05 var(--head)}
.cl-shape{display:block;width:56px;height:50px;margin:0 auto 4px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.sh-clothing .cl-hang ul{flex:1;margin:10px 0 12px}.sh-clothing .cl-hang ul li{padding:5px 0;border-top:1px dashed rgba(20,35,27,.35);font-size:15px;line-height:1.35}
.sh-clothing .cl-hang-price{padding-top:8px;border-top:2px solid #14231b}
.sh-clothing .cl-hang-price .cl-price{font-size:22px}
.sh-clothing .cl-hang a{--accent:#1B5E20;margin-top:4px;white-space:nowrap;justify-content:center;gap:6px;font-size:15px}
.sh-clothing .cl-hang-hoodie h3{font-size:30px}
@media(max-width:740px){.sh-clothing .cl-hang-hoodie>div{display:grid;grid-template-columns:auto minmax(0,1fr);align-content:start;column-gap:12px;padding:24px 16px 4px}.cl-hang-hoodie .cl-shape{margin:0}.sh-clothing .cl-hang-hoodie h3{align-self:center;text-align:left}.sh-clothing .cl-hang-hoodie ul,.cl-hang-hoodie .cl-hang-price,.sh-clothing .cl-hang-hoodie a{grid-column:1/-1}.sh-clothing .cl-hang-hoodie ul{margin:6px 0 8px}}
.sh-clothing .cl-note{max-width:34em;margin:20px auto 0;font-size:15px;text-align:center}

/* the till receipt */
.sh-clothing .cl-wait{visibility:hidden}
.sh-clothing .cl-receipt{--accent:#1B5E20;position:relative;max-width:460px;margin:30px auto 0;padding:8px 18px;background:#fbfaf3;color:#14231b;font-variant-numeric:tabular-nums;box-shadow:0 18px 30px rgba(0,0,0,.42)}
.cl-receipt::before,.cl-receipt::after{content:'';position:absolute;left:0;right:0;height:8px;background:linear-gradient(135deg,transparent 50%,#fbfaf3 50%) 0 0/12px 8px repeat-x,linear-gradient(225deg,transparent 50%,#fbfaf3 50%) 0 0/12px 8px repeat-x}
.cl-receipt::before{top:-8px}.cl-receipt::after{bottom:-8px;transform:scaleY(-1)}
.cl-slip-part{padding:16px 0 18px}.cl-slip-part+.cl-slip-part{border-top:2px dashed rgba(20,35,27,.4)}
.sh-clothing .cl-slip-part h3{font:400 30px/1.1 var(--head)}
.sh-clothing .cl-slip-part p{margin-top:10px;font-size:15px;line-height:1.45}
.sh-clothing .cl-pair{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:8px;align-items:start;margin:14px 0}
.sh-clothing .cl-pair a{display:block;text-decoration:none}.sh-clothing .cl-pair .cl-glass{aspect-ratio:1;background:#f1eadb}
.cl-plus{align-self:center;margin-bottom:40px}
.sh-clothing .cl-receipt dl{margin:0 0 6px}.sh-clothing .cl-receipt dl>div{display:flex;justify-content:space-between;gap:12px;padding:3px 0;font-size:16px}
.sh-clothing .cl-receipt dt,.sh-clothing .cl-receipt dd{margin:0}
.sh-clothing .cl-receipt .cl-total{margin-top:5px;padding-top:8px;border-top:2px solid #14231b;font-weight:700;font-size:22px}
.sh-clothing .cl-first{margin:0!important;font-weight:700}
.sh-clothing .cl-slip-part .cl-go{margin-top:10px;width:100%}
.sh-clothing .cl-terms{margin-top:6px;border:0}
.sh-clothing .cl-terms summary{display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0;font:700 15px/1.3 'Space Grotesk','Space Grotesk Fallback',sans-serif;color:inherit;text-decoration:underline;text-underline-offset:5px}
.sh-clothing .cl-terms summary::after{content:''!important;position:static;width:8px;height:8px;margin-top:-4px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}
.sh-clothing .cl-terms[open] summary::after{margin-top:4px;transform:rotate(225deg)}
.sh-clothing .cl-slip-part .cl-terms p{margin:0 0 8px}

/* morning */
.cl-dawn{height:150px;background:linear-gradient(#11171b 0,#1d2a44 22%,#5b4a6e 42%,#c4705f 60%,#f2ac6a 74%,#fbdca6 88%,#f9f6ec 100%)}
.sh-clothing .cl-baby{padding-top:26px}
.sh-clothing .cl-cots{margin-top:14px;padding-top:18px}
.sh-clothing .cl-cots>li{position:relative;padding-top:12px}
.cl-cots>li::before{content:'';position:absolute;left:-16px;right:0;top:0;height:2px;background:#6d5c3d}
.cl-cots>li:last-child::before{right:-16px}
.cl-cots>li::after{content:'';position:absolute;left:50%;top:-8px;width:12px;height:30px;margin-left:-6px;border-radius:3px;background:linear-gradient(90deg,#c99a57 0 45%,#8a6431 45% 55%,#d9ad68 55%);box-shadow:0 2px 3px rgba(60,40,10,.3);pointer-events:none}
.sh-clothing .cl-cots>li:nth-child(odd){transform:rotate(-.8deg)}.sh-clothing .cl-cots>li:nth-child(even){transform:rotate(.8deg)}.sh-clothing .cl-cots>li{width:min(52vw,240px)}
.sh-clothing .cl-cots .cl-glass{aspect-ratio:4/5;background:#fff;box-shadow:0 10px 22px rgba(120,88,40,.18)}
.sh-clothing .cl-cots .cl-glass img{object-fit:cover}
.cl-kiez{padding:8px 0 54px}
.sh-clothing .cl-signs{margin-top:8px;padding:12px 16px 20px;gap:12px}.sh-clothing .cl-signs>li{width:auto}
.sh-clothing .cl-sign{display:flex;align-items:center;min-height:56px;padding:6px 18px;white-space:nowrap;background:#fff;color:#0d0f10;border:3px solid #0d0f10;border-radius:5px;box-shadow:inset 0 0 0 3px #fff,0 8px 16px rgba(7,47,30,.18);font:400 26px/1 var(--head);text-decoration:none}
.cl-end{border-top:1px solid rgba(7,47,30,.3)}

@media(max-width:359px){.cl-doors{gap:6px}.sh-clothing .cl-door{padding:6px 10px}.cl-door b{font-size:17px}}
@media(min-width:741px){
.sh-clothing .cl-hero{height:clamp(600px,calc(100svh - 160px),760px);background:#141b21}
.sh-clothing .cl-wall-art{display:block;position:absolute;inset:0;background:radial-gradient(120% 90% at 62% 45%,rgba(20,26,32,0) 30%,rgba(8,11,15,.82) 100%),var(--brick)}
.cl-hero .cl-stage{position:relative;z-index:1;display:grid;grid-template-columns:minmax(0,330px) minmax(0,1fr);gap:28px;height:100%}
.cl-copy{align-self:center;padding:0 0 30px}
.cl-copy .sh-crumbs{margin-bottom:14px}
.sh-clothing .cl-copy .sh-h1{font-size:clamp(46px,5.1vw,72px)}
.sh-clothing .cl-copy .sh-lead{margin-top:18px}
.cl-doors{margin-top:24px;flex-direction:column;gap:12px;max-width:300px}
.sh-clothing .cl-door{flex:none;min-height:64px}
.cl-row{flex:none;margin:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) minmax(0,1fr);gap:22px;height:100%;padding:52px 0 56px}
.sh-clothing .cl-man,.sh-clothing .cl-side{position:relative;inset:auto;max-width:none;margin:0;flex-direction:column;min-width:0;min-height:0;background:#0b0f11;border:8px solid #05080a;border-radius:4px;box-shadow:0 0 0 1px #46545c,0 22px 30px rgba(0,0,0,.5),0 0 70px rgba(255,186,90,.3)}
.sh-clothing .cl-man{grid-column:1;grid-row:1/-1;display:flex;left:auto;width:auto}
.sh-clothing .cl-street img{width:100%;margin-left:0}
.cl-man img{flex:1;min-height:0;-webkit-mask-image:none;mask-image:none;object-position:50% 30%}
.sh-clothing .cl-man .cl-label,.sh-clothing .cl-side .cl-label{position:static;flex:none;flex-direction:column;align-items:flex-start;gap:2px;background:#0b0f11;padding:10px 14px 11px}
.cl-label-words .d2-ship{max-width:20em}
/* the pavement: a granite kerb, then stone slabs */
.cl-wet{display:block;position:absolute;left:0;right:0;bottom:0;height:40px;background:linear-gradient(#8996a0 0 5px,#0a0e12 5px 9px,transparent 9px),repeating-linear-gradient(90deg,transparent 0 94px,#161d23 94px 97px),linear-gradient(#47535c,#2a333b)}
.cl-wall{grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:30px 28px;align-items:start;margin-top:36px}
.cl-col{gap:26px}.cl-col-2{grid-column:1/-1;justify-self:center;width:100%;max-width:900px;padding-bottom:14px}
.sh-clothing .cl-pieces.cl-of-3{grid-template-columns:repeat(3,minmax(0,1fr))}.sh-clothing .cl-pieces.cl-of-3 li:nth-child(n+3){grid-column:auto}.sh-clothing .cl-pieces.cl-of-3 li:nth-child(n+3) a{display:block}
.sh-clothing .cl-pieces.cl-of-2{grid-template-columns:repeat(2,minmax(0,220px))}
.sh-clothing .cl-pieces.cl-of-1 a{grid-template-columns:minmax(0,200px) minmax(0,1fr)}
.sh-clothing .cl-pillar .cl-say{flex:1 1 22%}
.sh-clothing .cl-pillar .cl-panel{max-width:760px;margin:10px auto}
.sh-clothing .cl-pillar .cl-words{font-size:30px}
.sh-clothing .cl-windows{margin:0 -12px;padding:8px 16px 26px;scroll-padding:0 16px;gap:36px}.sh-clothing .cl-windows>li{width:270px}
.sh-clothing .cl-phone{display:none}.sh-clothing .cl-wide{display:block}
.sh-clothing .cl-line{flex-wrap:wrap;justify-content:center;overflow:visible;gap:44px 22px;margin-top:34px}
.sh-clothing .cl-stop{width:calc((100% - 44px)/3)}
/* three or five in a row: the two ways to buy stand under each other, each price on one line */
.sh-clothing .cl-tags{flex-direction:column}.sh-clothing .cl-tag{flex:none;max-width:none;flex-direction:row;justify-content:space-between;align-items:center;gap:6px;min-height:44px;padding-right:24px}
.cl-places .sh-steps-nav{display:none}
.cl-stop h3::before{right:-22px}
.cl-month .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,460px);grid-template-rows:auto auto;column-gap:60px;align-items:center;max-width:1080px;text-align:left}
.cl-month-words{align-self:end}.cl-month-buy{grid-column:1;grid-row:2;align-self:start;margin-top:26px}
.sh-clothing .cl-ringbox{grid-column:2;grid-row:1/3;width:100%;margin:0}
.cl-month .sh-text{margin-left:0}
.sh-clothing .cl-hangers{grid-template-columns:repeat(3,minmax(0,1fr));gap:0;align-items:start;margin-top:36px}
.sh-clothing .cl-hang-hoodie{grid-column:auto}.sh-clothing .cl-hang>div{padding:30px 22px 14px}.sh-clothing .cl-hang h3{font-size:32px}
.sh-clothing .cl-hang-classic>div{transform:rotate(-1.4deg)}.sh-clothing .cl-hang-premium{padding-top:48px}.sh-clothing .cl-hang-premium .cl-string{height:54px}.sh-clothing .cl-hang-hoodie>div{transform:rotate(1.4deg)}
.sh-clothing .cl-receipt{max-width:none;padding:14px 34px}
.cl-slip-part{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:44px;align-items:start;padding:22px 0 26px}
.cl-slip-set>h3{grid-column:1/-1}.sh-clothing .cl-slip-set>.cl-pair{grid-column:1;grid-row:2/6;margin:14px 0 0}.cl-slip-set>dl,.cl-slip-set>p,.cl-slip-set>.d2-ship{grid-column:2}.sh-clothing .cl-slip-set>dl{margin-top:14px}
.cl-slip-first>*{grid-column:1/-1;max-width:680px}.sh-clothing .cl-slip-first>.cl-go{justify-self:start;width:auto}
.cl-dawn{height:200px}
.sh-clothing .cl-cots>li{width:240px}
.cl-kiez{padding:0 0 84px}
.sh-clothing .cl-signs{flex-wrap:wrap;overflow:visible;gap:16px 14px;margin-top:20px;padding:0}.sh-clothing .cl-signs>li{flex:1 1 auto}.sh-clothing .cl-signs .cl-sign{justify-content:center}.cl-kiez .sh-steps-nav{display:none}
}
@media(min-width:1024px){
.cl-hero .cl-stage{grid-template-columns:minmax(0,310px) minmax(0,1fr);gap:36px}
.cl-row{grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:30px;padding:52px 0 56px}
.cl-row.cl-alone{grid-template-columns:minmax(0,1fr)}
.sh-clothing .cl-man{grid-column:2;grid-row:1;display:flex}
.cl-row.cl-alone .cl-man{grid-column:1}
.sh-clothing .cl-side{display:flex;grid-row:1;margin-top:56px}
.cl-left{grid-column:1}.cl-right{grid-column:3}
.cl-side img{flex:1;min-height:0;width:100%;object-fit:cover;object-position:50% 16%}
.sh-clothing .cl-side .cl-label{padding:8px 10px 9px;gap:8px}.sh-clothing .cl-side .cl-label-words b{font-size:13px;line-height:16px}
.sh-clothing .cl-side .cl-label-price{font-size:14px;line-height:18px}
.sh-clothing .cl-stop{width:calc((100% - 88px)/5)}
.sh-clothing .cl-stop h3{font-size:27px}
}
@media(prefers-reduced-motion:reduce){.sh-clothing *{transition:none!important}}
`;

export const {seo,structured,page,bind}=shop({id:'clothing',text:TEXT,css:CSS,items,body,jumps:['phrases','places','new','offers','baby'],start});
