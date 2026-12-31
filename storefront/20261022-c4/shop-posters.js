// The Posters shop (26 Dec 2026, Yusuf: every category as a shop of its own; "Kur"). A small, bright gallery: the visitor walks along the wall.
// Every section is a room of the same gallery with its own wall colour, a rail with clips, a skirting board and a wooden floor; the prints are the only loud thing.
// Lives on /category/berlin-posters and loads there only (design2.js, d2shopPage). Product names, links, prices and pictures come from the shared catalogue.
// The frame is asked for with the same try number as this file (loadShop in design2.js): a browser keeps a lost file under its first address, so a second try needs a new one.
const again=new URL(import.meta.url).searchParams.get('startup-retry'),{shop,shopUrl,recall,remember}=await import('./shop-kit.js?v=home-20261227-v1'+(again?'&startup-retry='+again:''));

const TEXT={
 en:{
  abroad:'Many prints also go free to the EU and the US, the others to Germany only. The product page says which.',
  title:['Berlin','posters'],
  seoTitle:'Berlin Posters and Art Prints | Walk of Berlin',
  seoText:"Berlin posters of streets, stations and landmarks by an independent Berlin designer. Unframed, printed to order, free shipping in Germany.",
  lead:'Art prints of Berlin streets, stations and landmarks, printed to order.',from:'From',
  unframed:'Unframed print',smallest:'Smallest size',wall:'Prints hanging on the wall',ways:'Rooms of the gallery',
  words:[['streets','Streets'],['ubahn','U-Bahn'],['landmarks','Landmarks'],['districts','Districts'],['maps','Maps']],
  fresh:['New on','the wall'],freshText:'My newest prints hang here, the latest one first.',freshHome:'They ship to Germany only.',allPosters:'All posters in one list',
  rooms:{
   streets:{title:['Berlin','streets'],text:'On Schönhauser Allee the U2 runs above your head, and after a month you stop looking up. On your own wall you see it again.',link:'All everyday prints'},
   ubahn:{title:['U-Bahn','posters'],text:'“Zurückbleiben bitte” (stand clear), the doors close, and you know the next station by its tiles. See if yours hangs here.',link:'All U-Bahn posters'},
   landmarks:{title:['Berlin','landmarks'],text:'On the way home you look for the TV Tower to know where you are. Some landmarks earn a place on the wall that way.',link:'All landmark prints'},
   districts:{title:['Your','district'],text:'Ask someone in Berlin where they live and you hear the district first.',mitte:['Mitte has no print of its own. You find it on ','my twelve districts map','.'],link:'All district prints'},
   maps:{title:['Maps','and plans'],text:'Old mills on the Spree, tram lines across the course of the Wall, a house cut open in blue. Lean in and read them. For directions, take your phone.',link:'These hang with my Berlin stories'}
  },
  series:['One place,','two styles'],seriesText:'Berlin Plakat sets the name in big type. Cubist Berlin breaks the same place into planes. Choose a place and compare.',places:'Choose a place',styleNames:{plakat:'Berlin Plakat',cubist:'Cubist Berlin'},
  size:['How big is it','on the wall?'],sizeText:'This sofa is two metres wide. Choose a size to see the print at that scale.',sizeChoose:'Print size',
  sizeNote:'Sizes differ from print to print. You choose yours on the product page.',size50:'At 50 x 70 cm this print has a white edge above and below the picture.',sofa:'Sofa, 200 cm',sizeAlt:'A print above a sofa, drawn to scale',
  paper:['Paper, print','and frame'],
  facts:[['No frame','The print comes unframed, in portrait format. Frames in the room pictures are not included.'],['Matte or semi-glossy','Paper from 170 to 250 gsm. The product page shows which papers a print comes in.'],['Printed to order','Your print is made after you buy it.'],['Where it goes','Shipping is free in Germany. Many prints also go free to the EU and the US. The others, among them my newest ones, ship to Germany only; the product page says which.']],
  shipOthers:'Shipping is free in Germany. Many prints also go free to the EU and the US. The others ship to Germany only; the product page says which.',shipNewest:'Shipping is free in Germany. Many prints also go free to the EU and the US. The others, among them my newest ones, ship to Germany only; the product page says which.',
  roomAlt:'Print of Strandbad Wannsee in a frame on a plain wall',roomNote:'Room picture, a visualisation. The frame is not included.',
  files:['Print it','yourself'],filesText:'Every print here also exists as a file, to print at home or at a copy shop.',filesGo:'Print at home in the Digital shop',sets:'File sets',filesFrom:'Files',
  faq:['Good to','know'],
  questions:[
   ['Are the prints framed?','No. Every print comes unframed, in portrait format. Frames you see in room pictures are not included.'],
   ['Which sizes are there?','Most prints come in 30 x 40 cm, many also in 45 x 60 cm or 50 x 70 cm. Berlin Plakat prints come in 30 x 45 cm and 40 x 60 cm. The product page lists the sizes of each print.'],
   ['Which paper do you print on?','Matte or semi-glossy paper from 170 to 250 gsm. Which ones you can choose depends on the print.'],
   ['Where do you ship, and what does it cost?','Shipping is free in Germany. Many prints also go free to the EU and the US. The others, among them my newest ones, ship to Germany only; the product page says which.'],
   ['Can I send a print back?','As a consumer you have a 14-day right of withdrawal, and you pay the return postage if you change your mind. If a print arrives faulty or damaged, write to info@walkofberlin.com.'],
   ['Can I get the file instead?','Yes. Every print also exists as a file to print at home. You get the download link after payment and by email, valid for 30 days. It is for personal printing.']
  ]
 },
 de:{
  abroad:'Viele Drucke gehen auch kostenlos in die EU und die USA, die anderen nur nach Deutschland. Auf der Produktseite steht, welche.',
  title:['Berlin-','Poster'],
  seoTitle:'Berlin-Poster und Kunstdrucke | Walk of Berlin',
  seoText:"Poster mit Berliner Straßen, Bahnhöfen und Wahrzeichen, in Berlin entworfen. Ohne Rahmen, auf Bestellung gedruckt, Versand in Deutschland kostenlos.",
  lead:'Drucke mit Berliner Straßen, Bahnhöfen und Wahrzeichen.',from:'Ab',
  unframed:'Ohne Rahmen',smallest:'Kleinste Größe',wall:'Drucke an der Wand',ways:'Räume der Galerie',
  words:[['streets','Straßen'],['ubahn','U-Bahn'],['landmarks','Wahrzeichen'],['districts','Bezirke'],['maps','Karten']],
  fresh:['Neu an','der Wand'],freshText:'Hier hängt, was zuletzt dazugekommen ist. Geh einfach an der Wand entlang.',freshHome:'Diese liefere ich nur nach Deutschland.',allPosters:'Alle Poster in einer Liste',
  rooms:{
   streets:{title:['Berliner','Straßen'],text:'Auf der Schönhauser fährt die U2 über deinem Kopf, und nach einem Monat schaust du nicht mehr hoch. An der eigenen Wand fällt sie dir wieder auf.',link:'Alle Alltagsmotive'},
   ubahn:{title:['U-Bahn-Poster',''],text:'„Zurückbleiben bitte“, die Türen gehen zu, und den nächsten Bahnhof erkennst du an den Fliesen. Schau, ob deiner dabei ist.',link:'Alle U-Bahn-Poster'},
   landmarks:{title:['Berliner','Wahrzeichen'],text:'Auf dem Heimweg suchst du den Fernsehturm und weißt, wo du bist. Deshalb hängt sich mancher sein Wahrzeichen an die Wand.',link:'Alle Wahrzeichen'},
   districts:{title:['Dein','Bezirk'],text:'Frag in Berlin, wo jemand wohnt, und du hörst zuerst den Bezirk.',mitte:['Für Mitte gibt es keinen eigenen Druck. Du findest den Bezirk auf ','meiner Karte der zwölf Bezirke','.'],link:'Alle Bezirke'},
   maps:{title:['Karten','und Pläne'],text:'Alte Mühlen an der Spree, Tramlinien quer über den Mauerverlauf, ein Haus im Querschnitt als Blaupause. Schau ruhig ganz nah hin. Für den Weg nimm lieber dein Handy.',link:'Diese gehören zu meinen Berliner Geschichten'}
  },
  series:['Ein Ort,','zwei Stile'],seriesText:'Berlin Plakat setzt den Namen groß ins Bild. Cubist Berlin zerlegt denselben Ort in Flächen. Such dir einen aus und vergleiche.',places:'Ort wählen',styleNames:{plakat:'Berlin Plakat',cubist:'Cubist Berlin'},
  size:['Wie groß wirkt es','an der Wand?'],sizeText:'Das Sofa ist zwei Meter breit. Wähl eine Größe und sieh den Druck im richtigen Maßstab.',sizeChoose:'Druckgröße',
  sizeNote:'Die Größen sind je nach Motiv verschieden. Deine wählst du auf der Produktseite.',size50:'In 50 x 70 cm hat dieses Motiv oben und unten einen weißen Rand.',sofa:'Sofa, 200 cm',sizeAlt:'Ein Druck über einem Sofa, maßstabsgetreu gezeichnet',
  paper:['Papier, Druck','und Rahmen'],
  facts:[['Ohne Rahmen','Der Druck kommt ungerahmt, im Hochformat. Rahmen auf den Raumbildern gehören nicht dazu.'],['Matt oder seidenglänzend','Papier von 170 bis 250 g/m². Welche Sorten ein Motiv hat, steht auf der Produktseite.'],['Auf Bestellung gedruckt','Dein Druck entsteht, nachdem du ihn gekauft hast.'],['Wohin es geht','In Deutschland ist der Versand kostenlos. Viele Drucke gehen auch kostenlos in die EU und die USA. Die anderen, auch meine neuesten, liefere ich nur nach Deutschland; auf der Produktseite steht, welche.']],
  shipOthers:'In Deutschland ist der Versand kostenlos. Viele Drucke gehen auch kostenlos in die EU und die USA. Die anderen liefere ich nur nach Deutschland; auf der Produktseite steht, welche.',shipNewest:'In Deutschland ist der Versand kostenlos. Viele Drucke gehen auch kostenlos in die EU und die USA. Die anderen, auch meine neuesten, liefere ich nur nach Deutschland; auf der Produktseite steht, welche.',
  roomAlt:'Druck vom Strandbad Wannsee im Rahmen an einer hellen Wand',roomNote:'Raumbild, eine Visualisierung. Der Rahmen gehört nicht dazu.',
  files:['Selbst','ausdrucken'],filesText:'Jedes Motiv hier gibt es auch als Datei, für den Drucker zu Hause oder den Copyshop.',filesGo:'Zu den Druckdateien im Digital-Shop',sets:'Datei-Sets',filesFrom:'Dateien',
  faq:['Gut zu','wissen'],
  questions:[
   ['Sind die Drucke gerahmt?','Nein. Jeder Druck kommt ohne Rahmen, im Hochformat. Rahmen, die du auf Raumbildern siehst, gehören nicht dazu.'],
   ['Welche Größen gibt es?','Die meisten Drucke gibt es in 30 x 40 cm, viele auch in 45 x 60 cm oder 50 x 70 cm. Die Berlin-Plakat-Drucke haben 30 x 45 cm und 40 x 60 cm. Auf der Produktseite stehen die Größen jedes Motivs.'],
   ['Auf welchem Papier wird gedruckt?','Auf mattem oder seidenglänzendem Papier von 170 bis 250 g/m². Welches du wählen kannst, hängt vom Motiv ab.'],
   ['Wohin wird geliefert und was kostet das?','In Deutschland ist der Versand kostenlos. Viele Drucke gehen auch kostenlos in die EU und die USA. Die anderen, auch meine neuesten, liefere ich nur nach Deutschland; auf der Produktseite steht, welche.'],
   ['Kann ich einen Druck zurückschicken?','Als Verbraucher hast du 14 Tage Widerrufsrecht. Die Rücksendung zahlst du, wenn du es dir anders überlegst. Kommt ein Druck fehlerhaft oder beschädigt an, schreib an info@walkofberlin.com.'],
   ['Gibt es das Motiv auch als Datei?','Ja. Jedes Motiv gibt es auch als Datei zum Selbstausdrucken. Den Downloadlink bekommst du nach der Zahlung, auch per E-Mail. Er gilt 30 Tage. Die Datei ist für den privaten Druck gedacht.']
  ]
 }
};

// Which prints hang where. Each room lists more than it shows: a print that is off sale, or already hung further up, makes room for the next one.
// A room only hangs prints that are also in the list its link opens. The wall starts with the three of the first screen, so a phone fetches no other picture there.
const WALL=['ed-print-04-spaeti','ed-print-02-pink','pr-gleisdreieck','ed-print-27-kreuzberg','ed-print-08-marzahn','pr-hackescher-markt-curve','ed-print-11-mauerpark','ed-print-20-mueggelturm','ed-print-01-tempelhof'];
const ROOMS={
 streets:{count:6,ids:['ed-print-05-schoenhauser','ed-print-03-courtyard','ed-print-07-window','ed-print-06-up-close','ed-print-28-kudamm','ed-print-10-currywurst','ed-print-29-lankwitz','ed-print-33-westend','ed-print-31-frohnau']},
 ubahn:{count:7,ids:['pr-zurueckbleiben-alexanderplatz','pr-wittenbergplatz-grenander-hall','ed-print-13-schlesisches-tor','pr-kottbusser-tor','ed-print-30-dahlem','ed-print-26-schoeneberg','pr-u-bahn-two-sizes','pr-zurueckbleiben-kleistpark','pr-zurueckbleiben-wittenbergplatz','gs','tm']},
 landmarks:{count:6,ids:['pr-umlauftank-2','tv','pr-siegessaeule','pr-neptunbrunnen-on-ice','pr-gendarmenmarkt-winter-konzerthaus','pr-leipziger-platz-octagon','pr-strausberger-platz','pr-jannowitzbruecke','wc','ca']},
 districts:{count:12,ids:['pr-friedrichshain-kreuzberg','pr-pankow','pr-neukoelln','pr-charlottenburg-wilmersdorf','pr-tempelhof-schoeneberg','pr-spandau','pr-steglitz-zehlendorf','pr-treptow-koepenick','pr-marzahn-hellersdorf','pr-lichtenberg','pr-reinickendorf']},
 maps:{count:6,ids:['pr-muehlendamm-mills-map','pr-dennewitzstrasse-blueprint','tm','pr-berlin-colln-1652-bauhaus','pr-britzer-garten-map','pr-karl-marx-allee-wide-band','pr-moabit-water-ring','pr-berlin-twelve-districts','pr-steinstuecken']}
};
const PLACES=['fernsehturm','brandenburger-tor','oberbaumbruecke','berliner-dom','reichstag','siegessaeule','gedaechtniskirche','berliner-mauer','checkpoint-charlie','schloss-charlottenburg','rotes-rathaus','neues-museum'];
const SIZE_PRINT=['ed-print-12-grunewald','ed-print-19-maerchenbrunnen','ed-print-09-teufelsberg','ed-print-17-kulturbrauerei'];   // all come in 30x40, 45x60 and 50x70
const ROOM_PRINT='ed-print-14-strandbad-wannsee';   // the print in the room picture
const FILE_SHEETS=['ed-digital-16-bode-museum','ed-digital-21-philharmonie','ed-digital-23-neue-nationalgalerie','ed-digital-15-haus-der-kulturen-der-welt'];
// Places that name a kind of picture, not a spot in the city, stay off the labels.
const KINDS=new Set(['City transport','Architecture','Nightlife','Urban details','Urban textures','Open spaces','Home','Street food','Flea market','Nature','Berlin U-Bahn','Berliner Nahverkehr','Architektur','Nachtleben','Stadtdetails','Berliner Oberflächen','Freiflächen','Zuhause','Essen auf die Hand','Flohmarkt','Natur','Berliner U-Bahn']);
const NEWEST=10;
const SIZES={'30':[30,40],'45':[45,60],'50':[50,70]};
// Lighter copies of the first prints of the front wall (the store's own artwork). The first three are on the first screen and load at once.
const OWN={'ed-print-02-pink':'pink','ed-print-04-spaeti':'spaeti','pr-gleisdreieck':'gleis','ed-print-27-kreuzberg':'kreuzberg'};
const EAGER=new Set(['ed-print-02-pink','ed-print-04-spaeti','pr-gleisdreieck']);
const FOLDER='shop-posters-20261226/';
const LIST={streets:'everyday',landmarks:'landmarks',districts:'districts',maps:'stories',plakat:'berlin-plakat',cubist:'cubist-berlin'};
const SITE='https://www.walkofberlin.com';

// Where a tile gives no size, the picture still reserves its place.
const sized=(html,height=800)=>/\swidth=/.test(html)?html:html.replace('<img ',`<img width="600" height="${height}" `);
const short=name=>name.replace(/(,\s*|\s+)(Art Print|Kunstdruck)$/i,'');
const priced=(k,p)=>`<span class="pw-price"><span>${k.esc(k.t.unframed)},</span> <span>${k.price(p)}</span></span>`;
const label=(k,p,front)=>{
 const name=short(k.view(p).name),spot=String(k.view(p).place||''),place=front||KINDS.has(spot)?'':spot;
 return `<span class="pw-tag"><strong>${k.esc(name)}</strong>${place&&!name.includes(place)&&!place.includes(name)?`<span class="pw-place">${k.esc(place)}</span>`:''}${priced(k,p)}${k.ship(p)}</span>`;
};
const picture=(k,p,sizes,eager)=>{
 const own=OWN[p.id];
 if(own)return k.photo(FOLDER+'wall-'+own+'-440.webp',{w:540,h:720,alt:k.view(p).alt||short(k.view(p).name),eager,set:FOLDER+'wall-'+own+'-440.webp 440w,'+FOLDER+'wall-'+own+'-540.webp 540w',sizes});
 return sized(k.pic(p,{sizes,eager}));
};
// One print on the wall: two clips, the picture, its small label. The whole thing is one link.
const hang=(k,p,go,{sizes='(max-width:740px) 46vw, 240px',eager=false,style='',cls='',nail=false,front=false}={})=>
 `<a class="pw-art${cls?' '+cls:''}" href="${k.url(p)}" data-sh-go="${go}"${style?` style="${style}"`:''}><span class="pw-print">${nail?NAIL:''}${picture(k,p,sizes,eager)}</span>${label(k,p,front)}</a>`;
const NAIL='<svg class="pw-nail" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M2 30L50 3L98 30" fill="none" stroke="currentColor" stroke-width="1.3" vector-effect="non-scaling-stroke"/></svg><i class="pw-pin" aria-hidden="true"></i>';
const BENCH='<svg class="pw-bench" viewBox="0 0 230 52" aria-hidden="true" focusable="false"><ellipse cx="115" cy="46" rx="126" ry="6" fill="#3c240a" opacity=".24"/><rect x="0" y="6" width="230" height="12" rx="2" fill="#33271d"/><rect x="0" y="6" width="230" height="3" rx="1.5" fill="#57442f"/><rect x="22" y="18" width="9" height="28" fill="#241b14"/><rect x="199" y="18" width="9" height="28" fill="#241b14"/></svg>';
// The floor of the first screen: boards running towards one point behind the wall.
const BOARDS='<svg class="pw-boards" viewBox="0 0 1920 78" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false"><path d="'+Array.from({length:65},(_,i)=>`M${960+(i-32)*30} 0L${960+(i-32)*62} 78`).join('')+'" fill="none" stroke="#5c3c18" stroke-opacity=".3" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>';
const FLOOR='<div class="pw-floor" aria-hidden="true"></div>';

// Lists the store already has, with the number of prints in them.
const inList=(p,list)=>{
 const cats=p.nativeCategoryIds||[];
 if(list==='berlin-plakat'||list==='cubist-berlin')return p.series===list;
 if(list==='everyday')return p.group==='everyday';
 if(list==='landmarks')return p.group==='landmarks'||cats.includes('03bc9fd6-f411-ed15-290b-2acf44bb430d');
 if(list==='stories')return p.group==='stories'||cats.includes('3a0f16e1-49e5-42e1-a0bd-a79d1949e091');
 return p.group==='districts'||cats.includes('a0685930-a374-4dc8-9ac6-48f92b535aa4');
};
// My Line is personalised, so it is not on the prints shelf, but the everyday list shows it and counts it.
const count=(k,list)=>k.shelf('prints').filter(p=>inList(p,list)).length+(list==='everyday'&&k.find('my-line')?1:0);
const listUrl=(k,room)=>room==='ubahn'?k.href(SITE+'/category/berlin-u-bahn-poster'):k.href(k.host.storeHref('print',LIST[room]));
const more=(k,url,text,n,go)=>`<a class="pw-more" href="${url}" data-sh-go="${go}">${k.esc(text)}${n?` <b>(${n})</b>`:''}&nbsp;<span aria-hidden="true">→</span></a>`;

// Everything the page hangs up, worked out once per drawing so that no print hangs twice.
function hanging(k){
 const prints=k.shelf('prints'),find=id=>prints.find(p=>p.id===id);
 const wall=WALL.map(find).filter(Boolean),fresh=prints.slice(0,NEWEST),used=new Set([...wall,...fresh].map(p=>p.id));
 const roomPrint=find(ROOM_PRINT);if(roomPrint)used.add(roomPrint.id);
 const ubahn=k.host.navigation?.STORE_LANDINGS?.['berlin-u-bahn-poster']?.productIds||[];
 const listed=(room,p)=>room==='ubahn'?!ubahn.length||ubahn.includes(p.id)||ubahn.includes(p.wixProductId):inList(p,LIST[room]);
 const rooms={};
 for(const [room,{count:n,ids}] of Object.entries(ROOMS)){
  const list=ids.map(find).filter(p=>p&&!used.has(p.id)&&listed(room,p)).slice(0,n);
  for(const p of list)used.add(p.id);
  rooms[room]=list;
 }
 const pairs=PLACES.map(base=>({base,plakat:find('pr-'+base+'-plakat'),cubist:find('pr-'+base+'-cubist')})).filter(x=>x.plakat||x.cubist);
 const spare=SIZE_PRINT.map(find).filter(Boolean),sizePrint=spare.find(p=>!used.has(p.id))||spare[0];if(sizePrint)used.add(sizePrint.id);
 return {prints,wall,fresh,rooms,pairs,sizePrint,roomPrint,used};
}

// A salon hang: two columns on the phone, one long wall on a wide screen. Sizes and heights differ on purpose.
const HANG={
 streets:{w:[1.3,.95,1.1,1.25,.9,1.05],y:[0,64,30,8,88,36],flip:false},
 landmarks:{w:[1.05,1.35,.95,1.1,1.3,.9],y:[46,0,80,20,12,66],flip:true},
 maps:{w:[1.35,.9,1.05,1.25,.95,1.1],y:[0,72,26,10,82,30],flip:false}
};
function salon(k,room,list){
 const {w,y,flip}=HANG[room];
 const walk=room==='maps';   // on a phone four prints on a wall, six on a wide screen; the maps wall is walked along sideways and keeps all
 const art=(p,i)=>hang(k,p,room,{sizes:'(max-width:740px) 56vw, (max-width:1099px) 30vw, 220px',style:`--o:${i};--w:${w[i%w.length]};--y:${y[i%y.length]}px`,cls:!walk&&i>=4?'pw-extra':'',nail:true});
 const col=side=>`<div class="pw-col">${list.map((p,i)=>i%2===side?art(p,i):'').join('')}</div>`;
 return `<div class="pw-salon${flip?' pw-flip':''}${walk?' pw-walk':''}"${walk?` data-sh-rail="${room}" tabindex="0" role="group" aria-label="${k.esc(k.t.rooms[room].title.join(' ').trim())}"`:''}>${col(0)}${col(1)}</div>`;
}
const line=(k,rid,list,go,name,opts={})=>`<div class="pw-railed">${k.rail(rid,list.map((p,i)=>`<li${opts.wide?.(i)?' class="pw-big"':''}>${hang(k,p,go,{sizes:'(max-width:740px) 52vw, 260px'})}</li>`).join(''),name,'pw-line')}</div>`;

function room(k,id,list,kind){
 if(!list.length)return '';
 const r=k.t.rooms[id],n=id==='ubahn'?(k.host.navigation?.STORE_LANDINGS?.['berlin-u-bahn-poster']?.productIds?.length||0):id==='maps'?count(k,'stories'):count(k,LIST[id]);
 const map=r.mitte&&k.find('pr-berlin-twelve-districts');   // the one district without a print of its own
 const extra=map?` ${k.esc(r.mitte[0])}<a class="pw-inline" href="${k.url(map)}" data-sh-go="twelve-map">${k.esc(r.mitte[1])}</a>${k.esc(r.mitte[2])}`:'';
 return `<section class="sh-part pw-room pw-${id}" id="sh-${id}" aria-labelledby="sh-${id}-t"><div class="wrap"><div class="pw-intro">${k.h2(r.title,id)}<p class="sh-text">${k.esc(r.text)}${extra}</p>${more(k,listUrl(k,id),r.link,n,'list-'+id)}</div>${kind==='rail'?line(k,id,list,id,r.title.join(' ').trim(),{wide:i=>i%3===0}):salon(k,id,list)}</div>${FLOOR}</section>`;
}

function hero(k,h){
 const t=k.t,low=k.lowest(h.prints);
 const lead=`${k.esc(t.lead)} ${low?`<span class="pw-nowrap">${k.esc(t.from)} ${k.esc(low)}.</span>`:`<span class="pw-hold" aria-hidden="true">${k.esc(t.from)} €00.00.</span>`}`;
 const has=id=>h.wall.some(p=>p.id===id),kept=recall('wall');
 const now=has(kept)?kept:has('ed-print-02-pink')?'ed-print-02-pink':h.wall[Math.min(2,h.wall.length-1)]?.id;
 const items=h.wall.map(p=>`<li data-pw-id="${k.esc(p.id)}"${p.id===now?' class="is-now"':''}>${hang(k,p,'wall',{sizes:'(max-width:740px) 146px, 270px',eager:EAGER.has(p.id),front:true})}</li>`).join('');
 return `<header class="sh-hero pw-hero"><div class="wrap pw-head">${k.crumbs()}${k.h1()}<p class="sh-lead">${lead}</p></div>`+
  (h.wall.length?`<div class="pw-railed pw-front">${k.rail('wall',items,t.wall,'pw-line')}</div>`:'')+
  `<nav class="pw-words" aria-label="${k.esc(t.ways)}">${t.words.filter(([id])=>h.rooms[id].length).map(([id,word])=>k.jump(id,word)).join('')}</nav>`+
  `<div class="pw-floor pw-floor-hero" aria-hidden="true">${BOARDS}${BENCH}</div></header>`;
}

// Delivery outside Germany: the newest prints are only named while every one of them really ships to Germany only.
const homeOnly=p=>/within Germany|innerhalb Deutschlands|nur nach Deutschland/i.test(String(p.deliveryNote||''));
const newestHome=prints=>{const list=prints.slice(0,NEWEST);return list.length>0&&list.every(homeOnly);};
// The same sentence stands on the wall label and in the questions, also in what search engines read.
function shipText(de,prints){const t=TEXT[de?'de':'en'],words=newestHome(prints)?t.shipNewest:t.shipOthers;t.facts[3][1]=words;t.questions[3][1]=words;}

function fresh(k,h){
 if(!h.fresh.length)return '';
 return `<section class="sh-part pw-fresh" aria-labelledby="sh-new-t"><div class="wrap"><div class="pw-intro">${k.h2(k.t.fresh,'new')}<p class="sh-text">${k.esc(k.t.freshText)}${newestHome(h.prints)?' '+k.esc(k.t.freshHome):''}</p>${more(k,k.href(k.host.storeHref('print')),k.t.allPosters,0,'list-all')}</div>${line(k,'new',h.fresh,'new',k.t.fresh.join(' '),{wide:i=>i%4===1})}</div>${FLOOR}</section>`;
}

function series(k,h){
 if(!h.pairs.length)return '';
 const t=k.t,kept=recall('place'),chosen=h.pairs.some(x=>x.base===kept)?kept:h.pairs[0].base;
 const placeName=x=>String(k.view(x.plakat||x.cubist).place||'').replace(/\s*\(.*\)$/,'').replace(/^Kaiser-Wilhelm-/,'');
 const chips=h.pairs.map(x=>`<li><button type="button" data-pw-place="${x.base}" aria-pressed="${x.base===chosen}">${k.esc(placeName(x))}</button></li>`).join('');
 const one=(p,style)=>p?`<a class="pw-art pw-${style}" href="${k.url(p)}" data-sh-go="series-${style}"><span class="pw-print">${NAIL}${sized(k.pic(p,{sizes:'(max-width:740px) 46vw, 340px'}),style==='plakat'?900:800)}</span><span class="pw-tag"><strong>${k.esc(t.styleNames[style])}</strong><span class="pw-place">${k.esc(placeName({plakat:p}))}</span>${priced(k,p)}${k.ship(p)}</span></a>`:'';
 const boxes=h.pairs.map(x=>`<div class="pw-pair" data-pw-pair="${x.base}"${x.base===chosen?'':' hidden'}>${one(x.plakat,'plakat')}${one(x.cubist,'cubist')}</div>`).join('');
 const links=[['plakat','berlin-plakat'],['cubist','cubist-berlin']].filter(([,list])=>count(k,list)).map(([style,list])=>more(k,k.href(k.host.storeHref('print',list)),t.styleNames[style],count(k,list),'list-'+style)).join('');
 return `<section class="sh-part pw-series" aria-labelledby="sh-series-t"><div class="wrap"><div class="pw-intro">${k.h2(t.series,'series')}<p class="sh-text">${k.esc(t.seriesText)}</p><div class="pw-mores">${links}</div></div><div class="pw-compare">${k.rail('places',chips,t.places,'pw-chips')}${boxes}</div></div>${FLOOR}</section>`;
}

// The sofa, drawn in centimetres: 230 wide, 190 high, the floor at 180. One quiet tone, so that the print is what you look at.
const SOFA='<svg class="pw-sofa" viewBox="0 0 230 190" aria-hidden="true" focusable="false"><rect x="0" y="180" width="230" height="10" fill="#c9a87d"/><path d="M0 180h230" stroke="#fdfbf4" stroke-width="3"/><ellipse cx="115" cy="180.5" rx="104" ry="2.4" fill="#2a2a1e" opacity=".2"/><g fill="#8d9d92"><rect x="26" y="101" width="178" height="52" rx="10"/><rect x="15" y="119" width="21" height="53" rx="8"/><rect x="194" y="119" width="21" height="53" rx="8"/><rect x="30" y="140" width="170" height="32" rx="4"/></g><path d="M36 147h158M115 147v22" stroke="#76877c" stroke-width="1.4" fill="none"/><path d="M24 172v8M206 172v8" stroke="#4f4a3e" stroke-width="3.4"/></svg>';
const at=size=>{const [w,h]=SIZES[size];return `width:${(w/230*100).toFixed(2)}%;height:${(h/190*100).toFixed(2)}%;left:${((115-w/2)/230*100).toFixed(2)}%;top:${((45-h/2)/190*100).toFixed(2)}%`;};
// The price of one size, from my own hourly catalogue copy (the live list carries no sizes). Only while that copy is in use and agrees with the live price of the print; else 0.
function sizeCents(k,p,size){
 if(!k.ready||!k.host.catalogSnapshotUsable?.())return 0;
 const row=k.host.catalogSnapshot.products.find(r=>r.productId===p.wixProductId);
 if(!row||row.visible===false||Math.round((row.discountedPrice??row.price)*100)!==p.priceCents)return 0;
 const [w,h]=SIZES[size],prices=(row.variants||[]).filter(v=>v.visible!==false&&v.inStock!==false&&v.choices?.Size===`${w}x${h} cm`).map(v=>v.discountedPrice??v.price).filter(n=>n>0);
 return prices.length?Math.round(Math.min(...prices)*100):0;
}
function sizes(k,h){
 const t=k.t,p=h.sizePrint;if(!p)return '';
 const now=SIZES[recall('size')]?recall('size'):'45';
 const buttons=Object.entries(SIZES).map(([id,[w,hh]])=>`<button type="button" data-pw-size="${id}" aria-pressed="${id===now}">${w} x ${hh} cm</button>`).join('');
 const prices=Object.entries(SIZES).map(([id,[w,hh]])=>{const cents=sizeCents(k,p,id);
  return `<span data-pw-for="${id}"${id===now?'':' hidden'}>${cents?`${k.esc(t.unframed)}, ${w} x ${hh} cm ${k.esc(t.from.toLowerCase())} ${k.esc(k.money(cents))}`:`${k.esc(t.unframed)}. ${k.esc(t.smallest)} ${k.price(p)}`}</span>`;}).join('');
 return `<section class="sh-part pw-size" id="sh-size" aria-labelledby="sh-size-t"><div class="wrap"><div class="pw-intro">${k.h2(t.size,'size')}<p class="sh-text">${k.esc(t.sizeText)}</p></div>`+
  `<figure class="pw-scale"><div class="pw-stage" role="img" aria-label="${k.esc(t.sizeAlt)}">${SOFA}<span class="pw-hung" data-pw-hung style="${at(now)}">${k.pic(p,{sizes:'(max-width:740px) 34vw, 220px',alt:''})}</span><span class="pw-ruler" aria-hidden="true"><b>${k.esc(t.sofa)}</b></span></div>`+
  `<figcaption><div class="pw-buttons" role="group" aria-label="${k.esc(t.sizeChoose)}">${buttons}</div><p class="pw-note">${k.esc(t.sizeNote)}</p><p class="pw-note pw-edge"${now==='50'?'':' hidden'}>${k.esc(t.size50)}</p><a class="pw-shown" href="${k.url(p)}" data-sh-go="size-print"><strong>${k.esc(short(k.view(p).name))}</strong> <span class="pw-cost">${prices}</span>${k.ship(p)}</a></figcaption></figure></div></section>`;
}

// The last room of the gallery: a framed print on the wall, the four facts as labels beside it.
function paper(k,h){
 const t=k.t,p=h.roomPrint;
 const figure=p?`<figure class="pw-room-picture"><a href="${k.url(p)}" data-sh-go="room-picture" tabindex="-1">${k.photo(FOLDER+'room-wannsee.webp',{w:720,h:900,alt:t.roomAlt})}</a><figcaption>${k.esc(t.roomNote)}</figcaption></figure>`:'';
 return `<section class="sh-part pw-paper" aria-labelledby="sh-paper-t"><div class="wrap">${k.h2(t.paper,'paper')}<div class="pw-hangwall${p?' pw-two':''}">${figure}<dl>${t.facts.map(([a,b])=>`<div><dt>${k.esc(a)}</dt><dd>${k.esc(b)}</dd></div>`).join('')}</dl></div></div>${FLOOR}</section>`;
}

function files(k,h){
 const t=k.t,list=k.shelf('files');if(!list.length)return '';
 const free=list.filter(p=>p.group!=='sets'&&!h.used.has(p.id.replace('ed-digital-','ed-print-')));   // files of prints that do not already hang further up
 const sets=list.filter(p=>p.group==='sets').length,low=k.lowest(list);
 const sheets=[...FILE_SHEETS.map(id=>free.find(p=>p.id===id)).filter(Boolean),...free.filter(p=>!FILE_SHEETS.includes(p.id))].slice(0,2);   // two of the files, as they come out of a printer
 const art=sheets.map(p=>`<span>${k.pic(p,{sizes:'130px'})}</span>`).join('');
 return `<section class="sh-part pw-files" aria-labelledby="sh-files-t"><div class="wrap"><a class="pw-sheets" href="${k.esc(k.link(shopUrl('digital',k.de)))+'#print'}" data-sh-go="digital-sheets" tabindex="-1">${art}</a><div>${k.h2(t.files,'files')}<p class="sh-text">${k.esc(t.filesText)}${low?` ${k.esc(t.filesFrom)} ${k.esc(t.from.toLowerCase())} ${k.esc(low)}.`:''}</p><div class="pw-mores">${more(k,k.esc(k.link(shopUrl('digital',k.de)))+'#print',t.filesGo,0,'digital')}${sets?more(k,k.href(k.host.storeHref('print','sets')),t.sets,sets,'list-sets'):''}</div></div></div></section>`;
}

const items=k=>{const h=hanging(k);return [...h.wall,...h.fresh,...h.rooms.streets,...h.rooms.ubahn,...h.rooms.landmarks,...h.pairs.flatMap(x=>[x.plakat,x.cubist]),...h.rooms.districts,...h.rooms.maps,h.sizePrint,h.roomPrint].filter(Boolean);};

function body(k){
 const h=hanging(k);
 shipText(k.de,h.prints);
 if(typeof queueMicrotask==='function'&&k.host.shadowRoot)queueMicrotask(()=>centre(k.host));   // the page is in place before the next frame is painted
 return hero(k,h)+fresh(k,h)+room(k,'streets',h.rooms.streets)+room(k,'ubahn',h.rooms.ubahn,'rail')+room(k,'landmarks',h.rooms.landmarks)+series(k,h)+
  room(k,'districts',h.rooms.districts,'rail')+room(k,'maps',h.rooms.maps)+sizes(k,h)+paper(k,h)+files(k,h)+k.proof()+k.trust()+k.faq()+k.more();
}

// The front wall opens with Berlin in Pink in the middle; after that it stays where the visitor left it.
const rails=host=>[...host.shadowRoot?.querySelectorAll('[data-sh-rail="wall"]')||[]];
const lines=host=>[...host.shadowRoot?.querySelectorAll('.pw-line')||[]];
function nearest(rail){
 const middle=rail.scrollLeft+rail.clientWidth/2;let best=null,gap=Infinity;
 for(const li of rail.children){const d=Math.abs(li.offsetLeft-rail.offsetLeft+li.offsetWidth/2-middle);if(d<gap){gap=d;best=li;}}
 return best;
}
function mark(rail){
 const now=rail.dataset.shRail==='wall'?nearest(rail):null,box=rail.getBoundingClientRect();
 for(const li of rail.children){
  const q=li.getBoundingClientRect();li.classList.toggle('is-cut',q.left<box.left-2||q.right>box.right+2);
  if(now)li.classList.toggle('is-now',li===now);
 }
}
// On a phone the wall stands where the visitor left it (kept by the print in the middle, so it also holds after Back and at another width). Else it opens at Berlin in Pink.
// From 741 px it starts at the headline's left edge; where it was left there is kept with the other shelves (shop-kit.js, placeRails).
function centre(host){
 const kept=recall('wall');
 for(const rail of rails(host)){
  if(!rail.clientWidth)continue;
  if(rail.clientWidth>=741){mark(rail);continue;}
  const open=rail.querySelector('[data-pw-id="ed-print-02-pink"]')||rail.children[Math.min(2,rail.children.length-1)];
  const li=(kept&&rail.querySelector(`[data-pw-id="${kept}"]`))||open;if(!li)continue;
  const to=li.offsetLeft-rail.offsetLeft+li.offsetWidth/2-rail.clientWidth/2;
  if(Math.abs(rail.scrollLeft-to)>2)rail.scrollTo({left:to,behavior:'instant'});
  mark(rail);
 }
 for(const rail of lines(host))if(rail.clientWidth)mark(rail);
}
function start(host,root){
 let waiting=false;const moved=new Set();
 root.addEventListener('scroll',event=>{
  const rail=event.target;if(!rail?.classList?.contains('pw-line'))return;
  moved.add(rail);if(waiting)return;waiting=true;
  requestAnimationFrame(()=>{
   waiting=false;
   for(const one of moved){mark(one);if(one.dataset.shRail==='wall'&&one.isConnected&&one.clientWidth){const id=nearest(one)?.dataset.pwId;if(id&&id!==recall('wall'))remember('wall',id);}}
   moved.clear();
  });
 },{capture:true,passive:true});
 root.addEventListener('click',event=>{
  const size=event.target.closest?.('[data-pw-size]');
  if(size){
   const id=size.dataset.pwSize,box=size.closest('.pw-scale');remember('size',id);
   for(const b of box.querySelectorAll('[data-pw-size]'))b.setAttribute('aria-pressed',String(b===size));
   box.querySelector('[data-pw-hung]').style.cssText=at(id);box.querySelector('.pw-edge').hidden=id!=='50';
   for(const price of box.querySelectorAll('[data-pw-for]'))price.hidden=price.dataset.pwFor!==id;
   host.funnel?.count?.('size-'+id,'/category/berlin-posters');return;
  }
  const place=event.target.closest?.('[data-pw-place]');
  if(place){
   const base=place.dataset.pwPlace,box=place.closest('.pw-compare');remember('place',base);
   for(const b of box.querySelectorAll('[data-pw-place]'))b.setAttribute('aria-pressed',String(b===place));
   for(const pair of box.querySelectorAll('[data-pw-pair]'))pair.hidden=pair.dataset.pwPair!==base;
  }
 });
 if(typeof addEventListener==='function')addEventListener('resize',()=>{if(host.isConnected)centre(host);},{passive:true});
}

const PLANKS=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='310' height='36'%3E%3Cg stroke='%235c3c18' stroke-opacity='.3' fill='none'%3E%3Cpath d='M0 12.5h310M0 24.5h310M38 0v12M196 0v12M112 13v11M272 13v11M70 25v11M232 25v11'/%3E%3C/g%3E%3C/svg%3E")`;
const CLIP=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='26'%3E%3Cpath d='M5 9a4 5 0 0 1 8 0' fill='none' stroke='%238a8a80' stroke-width='1.7'/%3E%3Cpath d='M3.6 9h10.8L17 22H1z' fill='%23262621'/%3E%3Cpath d='M3.6 9h10.8l.5 2.2H3.100z' fill='%23565650'/%3E%3C/svg%3E")`;

const css=`
.sh-posters{--ground:#f3f1ea;--wall:#f3f1ea;--wire:#8d8c83;--drop:0px}
.sh-posters .pw-floor{height:30px;background:#c9a87d ${PLANKS};border-top:11px solid #fffdf8;box-shadow:inset 0 4px 5px -2px rgba(60,40,15,.45),1px 0 0 #c9a87d;position:relative}
.sh-posters .pw-floor::before{content:'';position:absolute;left:0;right:0;top:-12px;height:1px;background:rgba(0,0,0,.18)}
/* a print: two clips at the top, a soft shadow on the wall, a small label card below */
.sh-posters .pw-art{display:block;text-decoration:none;color:#072f1e;min-width:0}
.sh-posters .pw-print{position:relative;display:block;margin-bottom:10px}
.sh-posters .pw-print>img{width:100%;height:auto;aspect-ratio:auto 3/4;background:#fffdf8;box-shadow:0 1px 2px rgba(25,20,8,.4),0 15px 22px -8px rgba(25,20,8,.46)}
.sh-posters .pw-print::before,.sh-posters .pw-print::after{content:'';position:absolute;z-index:1;top:-21px;left:14%;width:18px;height:26px;background:${CLIP} bottom center/18px 26px no-repeat;pointer-events:none}
.sh-posters .pw-print::after{left:auto;right:14%}
.sh-posters .pw-tag{display:block;box-sizing:border-box;padding:8px 9px 9px;background:#fffdf8;border:1px solid #e0dbcc;box-shadow:0 1px 2px rgba(25,20,8,.22);color:#072f1e;text-align:left}
.sh-posters .pw-tag strong{display:block;font-size:15px;line-height:1.22;text-wrap:balance;overflow-wrap:break-word;hyphens:auto;-webkit-hyphens:auto}
.sh-posters .pw-place{display:block;margin-top:1px;font-size:13.5px;line-height:1.3;color:#3f4a3b}
.sh-posters .pw-price>span{display:inline-block}
.sh-posters .pw-price{display:block;margin-top:4px;font-size:13.5px;line-height:1.3;font-weight:500}
.sh-posters .pw-tag .d2-ship,.sh-posters .pw-shown .d2-ship{margin-top:2px;font-size:13px;line-height:1.3;color:#1B5E20}
.sh-posters .pw-art:hover strong{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px}
/* the rail: a black bar that stays, prints that slide along it */
.sh-posters .pw-railed{position:relative}
.sh-posters .pw-railed .sh-shelf::before{content:'';position:absolute;left:0;right:0;top:0;height:5px;background:linear-gradient(#7b7b73,#34342f);box-shadow:0 4px 5px rgba(20,16,6,.28)}
.sh-posters .sh-rail.pw-line{align-items:flex-start;gap:22px;padding-top:0;padding-bottom:26px;margin-bottom:-12px}
.sh-posters .pw-line>li{width:176px;padding-top:32px}
.sh-posters .pw-line>li.pw-big{width:214px}
.sh-posters .pw-line>li:nth-child(even){--drop:30px}
.sh-posters .pw-line>li:nth-child(3n){--drop:16px}
.sh-posters .pw-line .pw-art{padding-top:var(--drop)}
.sh-posters .pw-line .pw-print::before,.sh-posters .pw-line .pw-print::after{top:calc(-32px - var(--drop));height:calc(37px + var(--drop));background:${CLIP} bottom center/18px 26px no-repeat,linear-gradient(var(--wire),var(--wire)) top center/1.4px calc(100% - 18px) no-repeat}
/* first screen: the front wall */
.sh-posters .pw-hero{display:flex;flex-direction:column;background:radial-gradient(ellipse 75% 46% at 50% 44%,#fefdfa 0%,#eeebe2 100%)}
.sh-posters .pw-head{width:100%;box-sizing:border-box;padding-top:10px}
.sh-posters .pw-head .sh-crumbs{color:#4a5546}
.sh-posters .pw-head .sh-h1{margin-top:3px}.sh-posters .pw-head .sh-h1 em{color:#1B5E20}
.sh-posters .pw-head .sh-lead{margin-top:5px;min-height:46px}
.sh-posters .pw-hold{visibility:hidden}.sh-posters .pw-nowrap{white-space:nowrap}
.sh-posters .pw-front{margin-top:4px;--w:clamp(124px,calc((100svh - 478px)*.75),min(212px,54.4vw))}
.sh-posters .pw-front .sh-rail.pw-line{margin:0;padding:0 calc(50% - var(--w)/2) 4px;gap:26px;scroll-snap-type:x mandatory;scroll-padding:0}
.sh-posters .pw-front .pw-line>li{width:var(--w);padding-top:23px;scroll-snap-align:center;--drop:0px}
.sh-posters .pw-front .pw-line .pw-print::before,.sh-posters .pw-front .pw-line .pw-print::after{top:-23px;height:28px}
.sh-posters .pw-front .pw-print{margin-bottom:6px}
.sh-posters .pw-front .pw-print>img{aspect-ratio:3/4;object-fit:cover}
.sh-posters .pw-front .pw-tag{position:relative;left:50%;transform:translateX(-50%);width:max-content;min-width:100%;max-width:calc(100% + 80px);padding:6px 7px 7px}
@media(max-width:740px){.sh-posters .pw-front li .pw-tag{opacity:0}.sh-posters .pw-front li.is-now .pw-tag{opacity:1}}
.sh-posters .pw-words{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:auto;padding:0 16px}
.sh-posters .pw-words a{display:flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;font-weight:700;font-size:clamp(14px,4.1vw,17px);line-height:1;text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:6px;white-space:nowrap}
.sh-posters .pw-floor-hero{flex:none;height:56px;border-top-width:9px;background:#c9a87d}
.sh-posters .pw-boards{position:absolute;left:50%;top:0;width:1920px;height:100%;margin-left:-960px}
.sh-posters .pw-bench{position:absolute;left:50%;bottom:4px;width:154px;height:35px;margin-left:-77px}
@media(max-width:740px){.sh-posters .pw-hero{min-height:calc(100svh - 148px)}}
@media(max-width:740px) and (max-height:790px){.sh-posters .pw-head{padding-top:6px}.sh-posters .pw-head .sh-h1{margin-top:0;font-size:36px}.sh-posters .pw-head .sh-lead{margin-top:3px;min-height:44px;line-height:1.35}}
@media(max-width:740px) and (max-height:700px){.sh-posters .pw-floor-hero{height:20px}.sh-posters .pw-bench{display:none}.sh-posters .pw-front{--w:clamp(124px,calc((100svh - 438px)*.75),min(212px,54.4vw))}}
@media(max-width:740px) and (min-height:791px){.sh-posters .pw-floor-hero{height:78px;border-top-width:11px}.sh-posters .pw-bench{bottom:12px;width:230px;height:52px;margin-left:-115px}}
/* rooms: each with its own wall colour, lit from above */
.sh-posters .pw-room,.sh-posters .pw-fresh,.sh-posters .pw-series{padding:36px 0 0;background:radial-gradient(ellipse 90% 520px at 50% -60px,rgba(255,255,255,var(--light,.13)),rgba(255,255,255,0) 100%) var(--wall);color:var(--ink);box-shadow:1px 0 0 var(--wall)}
.sh-posters .pw-room .sh-h2 em,.sh-posters .pw-fresh .sh-h2 em,.sh-posters .pw-series .sh-h2 em{color:var(--accent)}
.sh-posters .pw-room .sh-h2,.sh-posters .pw-fresh .sh-h2,.sh-posters .pw-series .sh-h2{color:var(--ink)}
.sh-posters .pw-room>.wrap,.sh-posters .pw-fresh>.wrap,.sh-posters .pw-series>.wrap{padding-bottom:28px}
.sh-posters .pw-room a:focus-visible,.sh-posters .pw-fresh a:focus-visible,.sh-posters .pw-room [tabindex]:focus-visible{outline-color:var(--accent)}
.sh-posters .pw-fresh{--wall:#fbfaf6;--ink:#072f1e;--accent:#1B5E20}
.sh-posters .pw-streets{--wall:#1f4535;--ink:#f7f3e6;--accent:#ffe500;--wire:rgba(247,243,230,.5);--light:.11}
.sh-posters .pw-ubahn{--wall:#1c3163;--ink:#f6f4ee;--accent:#ffe500;--wire:rgba(246,244,238,.5);--light:.11}
.sh-posters .pw-landmarks{--wall:#8c3b29;--ink:#fdf5e9;--accent:#ffe27a;--wire:rgba(253,245,233,.55);--light:.1}
.sh-posters .pw-series{--wall:#dcd8cc;--ink:#072f1e;--accent:#1B5E20;--wire:#6f6e66;--light:.5}
.sh-posters .pw-districts{--wall:#cb9640;--ink:#072f1e;--accent:#072f1e;--wire:rgba(7,47,30,.5);--light:.2}
.sh-posters .pw-maps{--wall:#ebe8dd;--ink:#072f1e;--accent:#1B5E20;--light:.6}
.sh-posters .pw-more{display:inline-block;box-sizing:border-box;min-height:46px;padding:12px 0;line-height:1.35;margin-top:8px;font-weight:700;font-size:16px;text-decoration:underline;text-decoration-color:var(--accent,#1B5E20);text-decoration-thickness:2px;text-underline-offset:6px}
.sh-posters .pw-more b{font-weight:400}
.sh-posters .pw-mores{display:flex;flex-wrap:wrap;column-gap:24px}
.sh-posters .pw-room .pw-railed,.sh-posters .pw-fresh .pw-railed{margin:20px -16px 0}
.sh-posters .pw-room .pw-railed .sh-rail,.sh-posters .pw-fresh .pw-railed .sh-rail{margin-left:0;margin-right:0;padding-left:16px;padding-right:16px}
/* the salon hang */
.sh-posters .pw-salon{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 14px;margin-top:20px}
.sh-posters .pw-col{display:flex;flex-direction:column;gap:14px;min-width:0}
.sh-posters .pw-salon:not(.pw-flip)>.pw-col:nth-child(2),.sh-posters .pw-salon.pw-flip>.pw-col:nth-child(1){padding-top:36px}
.sh-posters .pw-salon .pw-art{padding-top:28px}
.sh-posters .pw-salon .pw-tag{padding:6px 6px 8px}
.sh-posters .pw-salon.pw-walk .pw-tag{text-align:left}
@media(max-width:740px){.sh-posters .pw-salon:not(.pw-walk) .pw-extra{display:none}}
@media(max-width:740px){.sh-posters .pw-room,.sh-posters .pw-fresh,.sh-posters .pw-series,.sh-posters .pw-paper{padding-top:28px}.sh-posters .pw-room>.wrap,.sh-posters .pw-fresh>.wrap,.sh-posters .pw-series>.wrap,.sh-posters .pw-paper>.wrap{padding-bottom:20px}.sh-posters .pw-floor:not(.pw-floor-hero){height:22px}.sh-posters .pw-room-picture{max-width:204px;margin-bottom:18px}}
@media(max-width:740px){.sh-posters .pw-salon:not(.pw-walk)>.pw-col:nth-child(1)>.pw-art:nth-child(2){width:91%;align-self:flex-end}.sh-posters .pw-salon:not(.pw-walk)>.pw-col:nth-child(2)>.pw-art:nth-child(2){width:94%;align-self:flex-start}}
@media(max-width:740px){
.sh-posters .pw-salon.pw-walk{display:flex;align-items:flex-start;gap:18px;margin-inline:-16px;padding:2px 16px 14px;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x proximity;scroll-padding:0 16px;scrollbar-width:none}
.sh-posters .pw-walk::-webkit-scrollbar{display:none}
.sh-posters .pw-walk>.pw-col{display:contents}
.sh-posters .pw-walk .pw-col>.pw-art{order:var(--o);flex:none;width:calc(128px + var(--w)*40px);align-self:flex-start;margin-top:calc(var(--y)*.3);scroll-snap-align:start}
}
.sh-posters .pw-nail{position:absolute;left:14%;bottom:calc(100% + 8px);width:72%;height:20px;color:var(--wire);overflow:visible;margin-left:9px;width:calc(72% - 18px)}
.sh-posters .pw-pin{position:absolute;left:50%;bottom:calc(100% + 22px);width:8px;height:8px;margin-left:-4px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#d8d6c8,#4a4a43 75%);box-shadow:0 2px 3px rgba(0,0,0,.35)}
/* one place, two styles */
.sh-posters .pw-compare{margin-top:12px}
.sh-posters .pw-compare .sh-shelf{margin-bottom:4px}
.sh-posters .sh-rail.pw-chips{gap:8px;padding-top:4px;padding-bottom:6px}
.sh-posters .pw-chips button{min-height:44px;padding:0 14px;border:1.5px solid #072f1e;border-radius:3px;background:transparent;color:#072f1e;font:500 15px/1.1 'Space Grotesk','Space Grotesk Fallback',sans-serif;white-space:nowrap;cursor:pointer}
.sh-posters .pw-chips button[aria-pressed="true"]{background:#072f1e;color:#fff;font-weight:700}
.sh-posters .pw-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:auto auto;gap:0 16px;padding-top:36px}
.sh-posters .pw-pair>.pw-art{display:grid;grid-row:span 2;grid-template-rows:subgrid}.sh-posters .pw-pair .pw-print{align-self:start}
.sh-posters .pw-pair[hidden]{display:none}
.sh-posters .pw-pair .pw-plakat .pw-print>img{aspect-ratio:2/3}
/* how big on the wall */
.sh-posters .pw-size{background:#f7f5ee;padding-bottom:40px}
.sh-posters .pw-scale{margin:22px 0 0}
.sh-posters .pw-stage{position:relative;margin:0 -16px;aspect-ratio:230/190;background:radial-gradient(ellipse 70% 70% at 50% 20%,#dde4da,#c3cec2)}
.sh-posters .pw-sofa{position:absolute;inset:0;width:100%;height:100%}
.sh-posters .pw-hung{position:absolute;display:block;background:#fffdf8;box-shadow:0 1px 2px rgba(20,30,20,.45),0 8px 12px -4px rgba(20,30,20,.45)}
.sh-posters .pw-hung img{width:100%;height:100%;object-fit:contain}
.sh-posters .pw-ruler{position:absolute;left:6.5%;width:87%;bottom:-13px;height:1px;background:#072f1e}
.sh-posters .pw-ruler::before,.sh-posters .pw-ruler::after{content:'';position:absolute;left:0;top:-5px;width:1.5px;height:11px;background:#072f1e}.sh-posters .pw-ruler::after{left:auto;right:0}
.sh-posters .pw-ruler b{position:absolute;left:50%;top:-10px;transform:translateX(-50%);padding:0 9px;background:#f7f5ee;font-size:13px;line-height:20px;white-space:nowrap}
.sh-posters .pw-buttons{display:flex;gap:8px;margin-top:34px}
.sh-posters .pw-buttons button{flex:1 1 0;min-height:52px;padding:0 4px;border:2px solid #072f1e;border-radius:3px;background:transparent;color:#072f1e;font:700 16px/1.1 'Space Grotesk','Space Grotesk Fallback',sans-serif;white-space:nowrap;cursor:pointer}
.sh-posters .pw-buttons button[aria-pressed="true"]{background:#072f1e;color:#ffe500}
.sh-posters .pw-note{margin-top:12px;font-size:15px;line-height:1.45}.sh-posters .pw-note[hidden]{display:none}
.sh-posters .pw-shown{display:block;margin-top:14px;padding-top:12px;border-top:1px solid rgba(7,47,30,.28);text-decoration:none;font-size:15px;line-height:1.35}
.sh-posters .pw-shown strong{text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:2px}
/* paper and frame: the last wall of the gallery, a framed print and four wall labels */
.sh-posters .pw-paper{padding:36px 0 0;background:radial-gradient(ellipse 90% 520px at 50% -60px,rgba(255,255,255,.7),rgba(255,255,255,0) 100%) #e6e1d4;box-shadow:1px 0 0 #e6e1d4}
.sh-posters .pw-paper>.wrap{padding-bottom:28px}
.sh-posters .pw-hangwall{margin-top:20px}
.sh-posters .pw-room-picture{margin:0 auto 22px;max-width:232px}
.sh-posters .pw-room-picture img{width:100%;height:auto;aspect-ratio:4/5;object-fit:cover;box-shadow:0 1px 2px rgba(25,20,8,.35),0 15px 22px -10px rgba(25,20,8,.45)}
.sh-posters .pw-room-picture figcaption{margin-top:8px;font-size:13px;line-height:1.4;color:#3f4a3b;text-align:center}
.sh-posters .pw-paper dl{display:grid;gap:10px;margin:0}
.sh-posters .pw-paper dl>div{padding:10px 13px 12px;background:#fffdf8;border:1px solid #e0dbcc;box-shadow:0 1px 2px rgba(25,20,8,.22)}
.sh-posters .pw-paper dt{font:400 21px/1.15 var(--head)}.sh-posters .pw-paper dd{margin:3px 0 0;font-size:15px;line-height:1.45}
/* the files */
.sh-posters .pw-files{background:#e9e6da;padding:32px 0 34px}
.sh-posters .pw-files+.bw-proof{margin-top:14px}
.sh-posters .pw-files .sh-h2{font-size:32px}
.sh-posters .pw-sheets{display:flex;justify-content:center;height:136px;margin:0 0 16px}
.sh-posters .pw-sheets>span{display:block;width:94px;height:132px;box-sizing:border-box;padding:7px;background:#fff;box-shadow:0 1px 2px rgba(25,20,8,.3),0 10px 16px -8px rgba(25,20,8,.4)}
.sh-posters .pw-sheets>span:nth-child(1){transform:rotate(-5deg)}.sh-posters .pw-sheets>span:nth-child(2){margin-left:-22px;transform:rotate(4deg) translateY(3px)}
.sh-posters .pw-sheets img{width:100%;height:100%;object-fit:contain}
.sh-posters .pw-files .pw-mores{flex-direction:column;align-items:flex-start;margin-top:6px}
@media(max-width:740px){.sh-posters:lang(de) .pw-words{padding-inline:12px}.sh-posters:lang(de) .pw-words a{font-size:clamp(13px,3.75vw,16px)}}
@media(max-width:359px){.sh-posters .pw-words a{font-size:13.5px}.sh-posters .pw-words{padding-inline:12px;gap:4px}.sh-posters .pw-buttons button{font-size:14px}}
@media(min-width:741px){
.sh-posters .pw-head{padding-top:12px}
.sh-posters .pw-head .sh-h1{margin-top:2px}.sh-posters .pw-head .sh-lead{margin-top:2px;min-height:30px;max-width:min(36em,calc(100% - 140px))}
.sh-posters .pw-front{margin-top:4px;--w:clamp(150px,calc((100svh - 484px)*.75),min(290px,23vw))}
.sh-posters .pw-line>li.is-cut .pw-tag{opacity:0}.sh-posters .pw-line>li.is-cut:focus-within .pw-tag{opacity:1}
.sh-posters .pw-front .sh-rail.pw-line{--side:max(32px,calc((100% - 1216px)/2));gap:44px;padding-left:var(--side);padding-right:var(--side);scroll-snap-type:x proximity;scroll-padding:0 var(--side);-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 32px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 32px),transparent)}
.sh-posters .pw-front .pw-line>li{padding-top:24px;scroll-snap-align:start}.sh-posters .pw-front .pw-line .pw-print::before,.sh-posters .pw-front .pw-line .pw-print::after{top:-24px;height:29px}
.sh-posters .pw-front .pw-tag{max-width:calc(100% + 40px);padding:7px 9px 8px}
.sh-posters .pw-front .sh-steps-nav{position:absolute;right:max(32px,calc((100% - 1216px)/2));top:-60px;margin:0}
.sh-posters .pw-words{justify-content:flex-start;gap:clamp(28px,5vw,72px);padding:0 max(32px,calc((100% - 1216px)/2))}
.sh-posters .pw-words a{font:400 28px/1 var(--head);text-underline-offset:8px}
.sh-posters .pw-floor-hero{height:60px;border-top-width:11px}.sh-posters .pw-bench{width:188px;height:43px;margin-left:-94px;bottom:3px}
.sh-posters .pw-room,.sh-posters .pw-fresh,.sh-posters .pw-series{padding-top:80px}
.sh-posters .pw-room>.wrap,.sh-posters .pw-fresh>.wrap,.sh-posters .pw-series>.wrap{padding-bottom:64px}
.sh-posters .pw-intro{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto auto;column-gap:60px;align-items:start}
.sh-posters .pw-intro>.sh-h2{grid-area:1/1/3/2;margin:0}
.sh-posters .pw-intro>.sh-text{grid-area:1/2;margin:0}
.sh-posters .pw-intro>.pw-more,.sh-posters .pw-intro>.pw-mores{grid-area:2/2;justify-self:start}
.sh-posters .pw-room .pw-railed,.sh-posters .pw-fresh .pw-railed{margin:44px 0 0}
.sh-posters .pw-room .pw-railed .sh-rail,.sh-posters .pw-fresh .pw-railed .sh-rail{padding-left:0;padding-right:0}
.sh-posters .pw-railed .sh-rail.pw-line{gap:40px}
.sh-posters .pw-line>li{width:230px}.sh-posters .pw-line>li.pw-big{width:280px}
.sh-posters .pw-districts .pw-line>li,.sh-posters .pw-ubahn .pw-line>li{width:calc((100% - 120px)/3.5)}
.sh-posters .pw-salon,.sh-posters .pw-salon.pw-flip{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:center;gap:44px 64px;margin:40px auto 0;max-width:1040px}
.sh-posters .pw-col{display:contents}
.sh-posters .pw-salon .pw-art{order:var(--o);width:calc((100% - 128px)*var(--w)/3.65);margin-top:calc(var(--y)*.7);align-self:flex-start}
.sh-posters .pw-salon .pw-tag{padding:8px 9px 9px}
.sh-posters .pw-compare{display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;margin-top:34px}
.sh-posters .pw-compare>.sh-shelf{width:100%}
.sh-posters .sh-rail.pw-chips{flex-wrap:wrap;justify-content:center;gap:10px}
.sh-posters .pw-compare .sh-steps-nav{display:none}
.sh-posters .pw-pair{width:100%;max-width:720px;gap:0 64px;padding-top:48px}
.sh-posters .pw-size{padding-bottom:88px}
.sh-posters .pw-size>.wrap{max-width:704px}
.sh-posters .pw-stage{margin:0}
.sh-posters .pw-two{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:0 72px;align-items:center}
.sh-posters .pw-room-picture{margin:0;max-width:400px;justify-self:end;width:100%}
.sh-posters .pw-hangwall{margin-top:36px}.sh-posters .pw-paper dl{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}.sh-posters .pw-paper{padding-top:80px}.sh-posters .pw-paper>.wrap{padding-bottom:64px}
.sh-posters .pw-files>.wrap{display:flex;gap:52px;align-items:center;justify-content:center}
.sh-posters .pw-files .sh-h2{font-size:48px}.sh-posters .pw-sheets{margin:0;flex:none;width:250px;height:178px}.sh-posters .pw-sheets>span{width:124px;height:175px;padding:9px}
.sh-posters .pw-files .pw-mores{flex-direction:row;column-gap:28px}
}
@media(min-width:741px) and (max-width:1099px){
.sh-posters .pw-salon,.sh-posters .pw-salon.pw-flip{column-gap:32px}
.sh-posters .pw-salon .pw-art{width:calc((100% - 64px)*var(--w)/3.5)}
.sh-posters .pw-salon .pw-tag{padding:7px 6px 8px}
}
@media(min-width:741px) and (min-height:860px){.sh-posters .pw-floor-hero{height:110px}.sh-posters .pw-bench{width:322px;height:73px;margin-left:-161px;bottom:10px}}
@media(min-width:1000px){
.sh-posters .pw-districts .pw-line>li,.sh-posters .pw-ubahn .pw-line>li{width:calc((100% - 160px)/4.5)}
.sh-posters .pw-size>.wrap{display:grid;max-width:1280px;grid-template-columns:minmax(0,.8fr) minmax(0,1.5fr);grid-template-rows:auto 1fr;gap:0 56px}
.sh-posters .pw-size .pw-intro{display:block;grid-area:1/1}
.sh-posters .pw-size .sh-h2 em{display:block}.sh-posters .pw-size .sh-text{margin-top:16px}
.sh-posters .pw-scale{display:contents}
.sh-posters .pw-stage{grid-area:1/2/3/3;align-self:start}
.sh-posters .pw-scale figcaption{grid-area:2/1}
.sh-posters .pw-buttons{margin-top:30px}
}
@media(prefers-reduced-motion:no-preference){
.sh-posters .pw-art .pw-print{transition:transform .35s ease;transform-origin:50% -26px}
.sh-posters .pw-art:hover .pw-print{transform:rotate(1.1deg)}
.sh-posters .pw-line>li .pw-tag{transition:opacity .2s}
.sh-posters .pw-hung{transition:width .4s ease,height .4s ease,left .4s ease,top .4s ease}
}
`;

const made=shop({id:'posters',text:TEXT,css,items,body,jumps:['streets','ubahn','landmarks','districts','maps','size'],start,paint:centre});
export const {seo,page,bind}=made;
export const structured=(host,model,de)=>{shipText(de,host.d2shopShelves?.(model)?.prints||[]);return made.structured(host,model,de);};
