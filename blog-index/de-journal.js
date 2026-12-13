// German list fallback for cached Wix pages. Generated from the verified published articles.
(function germanListing(posts) {
  const cat = '/de/blog/categories/leben-in-berlin';
  const hub = '/de/blog';
  const clean = () => location.pathname.replace(/\/+$/, '');
  const pages = [hub, cat];
  if (!pages.includes(clean())) return;
  if (!document.documentElement || document.readyState==='loading') {
    document.addEventListener('DOMContentLoaded',()=>germanListing(posts),{once:true});
    return;
  }
  const root = document.documentElement;
  const heading = 'Mein Berlin';
  const description = 'Berlin vor deiner Haustür. Entdecke die Geschichte deiner Straße, deines Hauses und der Bäume vor deinem Fenster.';
  const css = `
@font-face{font-family:WbDeFraunces;font-weight:100 900;font-display:swap;src:url(https://fenerszymanski.github.io/berlinwalk-widgets/brand/fonts/editorial-v2/Fraunces-Variable.woff2)}
@font-face{font-family:WbDeMono;font-weight:600;font-display:swap;src:url(https://fenerszymanski.github.io/berlinwalk-widgets/brand/fonts/editorial-v2/IBMPlexMono-SemiBold.woff2)}
html[data-wb-de-list] #comp-mppyfuyg,html[data-wb-de-list] #comp-mm3d94ml{display:none!important}
#wb-de-journal{position:relative;pointer-events:auto!important;grid-area:auto;display:block;width:100%;min-width:0;background:#fcfaf2;color:#163924;font:17px/1.53 Arial,sans-serif;text-align:left;overflow-wrap:break-word}
#wb-de-journal *{box-sizing:border-box}
#wb-de-journal .wb-in{max-width:1170px;margin:0 auto;padding:clamp(28px,5vw,68px) clamp(17px,4vw,48px) 60px}
#wb-de-journal .wb-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
#wb-de-journal .wb-k{display:block;color:#325a3c;font:600 clamp(11px,1.3vw,13px)/1.44 WbDeMono,monospace;text-transform:uppercase;letter-spacing:.065em}
#wb-de-journal .wb-k:before{content:'';display:inline-block;height:4px;width:28px;background:#ffca0b;vertical-align:middle;margin-right:12px}
#wb-de-journal h1,#wb-de-journal h2{color:#164c2b;font:640 clamp(31px,3.15vw,42px)/1.09 WbDeFraunces,Georgia,serif;letter-spacing:-.032em;hyphens:auto;text-wrap:balance;margin:12px 0}
#wb-de-journal h1{font-size:clamp(46px,7vw,86px);margin:14px 0}
#wb-de-journal p{color:#253d2b;font:400 clamp(16px,1.5vw,19px)/1.53 Arial,sans-serif;margin:12px 0 16px}
#wb-de-journal p.wb-intro{max-width:750px;font-size:clamp(19px,2.1vw,25px);line-height:1.42;margin-bottom:clamp(25px,4vw,44px)}
#wb-de-journal a{color:#18542c;font:600 16px/1.35 Arial,sans-serif;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:2px;text-decoration-color:#ecb100}
#wb-de-journal a:focus-visible{outline:3px solid #19705c;outline-offset:3px}
#wb-de-journal .wb-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:38px 28px}
#wb-de-journal a.wb-card{display:block;text-decoration:none}
#wb-de-journal .wb-card:hover h2{text-decoration:underline;text-decoration-color:#efbb12;text-underline-offset:.14em}
#wb-de-journal .wb-card img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:4px;background:#f3eddc}
#wb-de-journal .wb-card>div{padding:18px 0 0}
#wb-de-journal .wb-card b{display:inline-block;padding-bottom:3px;border-bottom:3px solid #facc19}
#wb-de-journal .wb-lead{grid-column:span 2;display:grid!important;grid-template-columns:1.15fr 1fr;align-items:center;gap:30px;background:#e8eedc;border-radius:5px}
#wb-de-journal .wb-lead img{aspect-ratio:auto;object-fit:contain}
#wb-de-journal .wb-lead>div{padding:24px 23px 24px 0}
#wb-de-journal nav{margin-top:42px;padding-top:21px;border-top:1px solid #aeb8a4;display:flex;justify-content:space-between;flex-wrap:wrap;gap:16px}
@media(max-width:770px){#wb-de-journal .wb-grid{display:block}#wb-de-journal a.wb-card{display:block!important;margin-bottom:32px}#wb-de-journal .wb-lead>div{padding:20px}#wb-de-journal .wb-card p{font-size:17px}#wb-de-journal .wb-top a{font-size:14px}}
`;
  const make = (name, value, cls) => {
    const node = document.createElement(name);
    if (value) node.textContent = value;
    if (cls) node.className = cls;
    return node;
  };
  const link = (href, value, cls) => {
    const a = make('a',value,cls); a.href = href; a.target = '_top'; return a;
  };
  function render(path) {
    const home = path === hub;
    const host = make('section'); host.id = 'wb-de-journal'; host.lang = 'de'; host.dataset.path = path;
    host.setAttribute('aria-labelledby','wb-de-title');
    const box = make('div','','wb-in');
    const top = make('div','','wb-top');
    top.append(make('span',home ? 'Walk of Berlin  /  Leben in Berlin' : 'Walk of Berlin  /  Kategorie','wb-k'));
    if(home){const l=link('/blog','English ↗');l.lang='en';top.append(l)}
    else top.append(link(hub,'← Mein Berlin'));
    const title = make('h1',home ? heading : 'Leben in Berlin'); title.id = 'wb-de-title';
    box.append(top,title,make('p',home ? 'Was stand früher in deinem Hof? Wer hat in deinem Haus gewohnt? Ich zeige dir, wie du die Geschichten direkt vor deiner Haustür findest.' : 'Von der alten Hausnummer bis zum Baum vor dem Fenster. Hier kannst du deinen eigenen Kiez erkunden.','wb-intro'));
    const grid = make('div','','wb-grid');
    posts.forEach(([slug,h,desc,id,alt,min,topic],i)=>{
      const a=link('/de/post/'+slug,'','wb-card'+(i ? '' : ' wb-lead'));
      const img=make('img');img.src='https://static.wixstatic.com/media/'+id+'/v1/fit/w_1100,h_800,q_85,enc_auto/berlin.jpg';
      img.alt=alt; if(!i) img.fetchPriority='high';else img.loading='lazy';
      const text = make('div');text.append(make('span',topic+' · '+min+' Min.','wb-k'),make('h2',h),make('p',desc),make('b','Weiterlesen →'));
      a.append(img,text);grid.append(a);
    });
    if(!posts.length)grid.append(make('p','Die ersten Geschichten erscheinen in Kürze.'));
    const links=make('nav');links.setAttribute('aria-label','Weitere Seiten');
    links.append(home&&posts.length?link(cat,'Alle Beiträge aus „Leben in Berlin“'):link(hub,'Mein Berlin'),link('/de/category/all-products','Zum Berliner Shop →'));
    box.append(grid,links);host.append(box);return host;
  }
  let originalTitle='';
  const bases = new Map();
  function meta(attr,key,content){
    let el = document.querySelector('meta['+attr+'="'+key+'"]');
    if(!el){el=make('meta');el.setAttribute(attr,key);document.head.append(el);bases.set(el,null)}
    if(!bases.has(el))bases.set(el,el.content);
    if(el.content!==content)el.content=content;
  }
  function apply(){
    const path=clean(),current=document.getElementById('wb-de-journal');
    if(!pages.includes(path)){
      if(current)current.remove();
      if(root.hasAttribute('data-wb-de-list')){
        root.removeAttribute('data-wb-de-list');
        for(const [el,old] of bases){if(el.isConnected&&[description,heading+' | Walk of Berlin','Leben in Berlin | Walk of Berlin'].includes(el.content)){if(old===null)el.remove();else el.content=old}}
        bases.clear();if(originalTitle&&[heading+' | Walk of Berlin','Leben in Berlin | Walk of Berlin'].includes(document.title))document.title=originalTitle;
        originalTitle='';
      }
      return;
    }
    const target=document.getElementById('comp-mppyfuyg') || document.getElementById('comp-mm3d94ml');
    if(!target)return;
    if(!document.getElementById('wb-de-journal-css')){
      const s=make('style',css); s.id='wb-de-journal-css';document.head.append(s);
    }
    if(!current||current.dataset.path!==path||current.parentNode!==target.parentNode){
      if(current)current.remove();
      target.before(render(path));
    }
    if(!root.hasAttribute('data-wb-de-list'))root.setAttribute('data-wb-de-list','');
    const title=(path===hub?heading:'Leben in Berlin')+' | Walk of Berlin';
    if(document.title!==title){if(!originalTitle)originalTitle=document.title;document.title=title}
    meta('name','description',description);
    for(const k of ['og:title','twitter:title'])meta(k.startsWith('og')?'property':'name',k,title);
    for(const k of ['og:description','twitter:description'])meta(k.startsWith('og')?'property':'name',k,description);
  }
  if(!pages.includes(clean())||window.__wbGermanBlog)return;
  window.__wbGermanBlog=true;
  let queued=false;
  const update=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;apply()})}};
  const observer=new MutationObserver(update);
  observer.observe(document.documentElement,{subtree:true,childList:true});
  addEventListener('popstate',update);addEventListener('pageshow',update);
  apply();setTimeout(apply,1000);setTimeout(apply,4000);
})([["oeffentliche-toiletten-berlin","Öffentliche Toiletten in Berlin – wo gibt es ein kostenloses WC?","Durchsuche 278 Berliner Toiletten nach Straße, Bezirk, Wickeltisch, Preis und Öffnungszeiten. Mit Beispielen für den Görlitzer Park und den Alexanderplatz.","5a08a3_c50100b4d658411182bcb69accafdd3f~mv2.jpg","Graue Berliner Toilette von Wall mit geschlossener Tür und Stadtplan über dem Bedienfeld neben einem überdachten Fahrradständer",4,"Toiletten"],["sonntags-einkaufen-berlin","Sonntags einkaufen in Berlin – welcher Supermarkt hat offen?","Welcher Supermarkt in Berlin hat sonntags offen? Fünf Bahnhofsmärkte mit Adressen, Öffnungszeiten und einem Rechner für die Zeit bis zur Kasse.","5a08a3_f1060ec179384717b22728cb6a0dd672~mv2.jpg","Gemüse in grünen Kisten mit Preisschildern in einem Berliner Supermarkt",4,"Einkaufen"],["brueckentage-2027-berlin","Brückentage 2027 in Berlin – wann hat die ganze Familie frei?","Plane deine Brückentage 2027 in Berlin. Der Kalender zählt deine Urlaubstage und zeigt, wann auch die Kinder frei haben. Vergleiche Ostern und Mai.","5a08a3_d1e39b2cac184ce4bf91f6df4ee8e85e~mv2.jpg","Ein Weg zwischen zwei Reihen blühender Kirschbäume am Berliner Mauerweg in Lichterfelde.",4,"Brückentage"],["wohnung-anmelden-berlin","Wohnung in Berlin anmelden. Online oder mit Termin?","Wie du deine Wohnung in Berlin anmelden kannst, wer beim WG-Einzug unterschreibt und welche Unterlagen du online oder beim Bürgeramt brauchst.","5a08a3_943623e43cc748efae1c272b589a2c5d~mv2.jpg","Das Rathaus Tiergarten in Moabit mit dem Uhrturm über der Fassade am Mathilde-Jacob-Platz",4,"Anmeldung"],["sperrmuell-berlin","Sperrmüll in Berlin – wohin mit Tisch und Kühlschrank?","Wo kannst du Sperrmüll in Berlin kostenlos abgeben? Prüfe, ob Stuhl, Kühlschrank und Fliesen zum BSR-Kieztag, zum Recyclinghof oder zur Abholung passen.","5a08a3_f169523bb07c40ac87c7e31a28ae8b75~mv2.jpg","Einfahrt zum BSR-Recyclinghof Am Dachsbau in Heiligensee mit Schranke und orangefarbenen Containern unter Bäumen",4,"Sperrmüll"],["berliner-baeren","Wie viele Berliner Bären findest du am Werderschen Markt?","Berliner Bären am Lustgarten und am Werderschen Markt entdecken. Ein Suchspiel für Familien mit drei Bildern, einem alten Stadtsiegel und einem Zähltrick.","5a08a3_b34dff03a04149ca94cab2ab1f4e9025~mv2.jpg","Über dem Straßenschild Lustgarten am Berliner Dom steht ein kleiner Bär unter einer Krone",4,"Stadtwappen"],["berliner-mauer-an-der-spree","Wo verlief die Berliner Mauer an der Spree?","An der East Side Gallery siehst du die Berliner Mauer an der Spree. Die Grenze lag am anderen Ufer. So orientierst du dich auf der Oberbaumbrücke.","5a08a3_41b307c8d5304bd4a2ffa9c073d32746~mv2.jpg","Eine gelbe U-Bahn fährt zwischen den Türmen der Oberbaumbrücke über die Spree",4,"Mauerverlauf"],["drachenberg-oder-teufelsberg","Drachenberg oder Teufelsberg? Wo du dich mit Freunden triffst","Drachenberg oder Teufelsberg? Zwei Wege ab S Heerstraße, ein kostenloser Blick auf die Kuppeln und der passende Treffpunkt für die alte Abhörstation.","5a08a3_53ed55c120044ed9a348445802f46101~mv2.jpg","Vom Drachenberg aus steht der Funkturm rechts im Bild, links dahinter ist die Kugel des Fernsehturms zu sehen.",4,"Grunewald"],["berliner-gaslaternen","Berliner Gaslaternen erkennen. Was leuchtet vor deinem Haus?","Wie du Berliner Gaslaternen erkennst und im Geoportal prüfst, was vor deinem Haus leuchtet. In Kaulsdorf tragen zwei verschiedene Lampen dieselbe Nummer.","5a08a3_14687a2248a644e1a5d58f3f721f096f~mv2.jpg","Einzelne helle Glühstrümpfe in einer Laterne im Berliner Gaslaternen-Freilichtmuseum",4,"Gaslaternen"],["berliner-hausnummern","Berliner Hausnummern – warum liegt die 166 gegenüber der 80?","Berliner Hausnummern an zwei Straßen erklärt. Finde die 166 in der Friedrichstraße und probiere aus, welche Nummer Unter den Linden gegenüber der 19 liegt.","5a08a3_faa6f5a3c90f4c33ac02efbd537c64dd~mv2.jpg","Das Berliner Straßenschild Friedrichstraße mit der Hausnummer 71",4,"Hausnummern"],["alte-berliner-bezirke","Alte Berliner Bezirke – warum auf dem Papier plötzlich Mitte steht","Alte Berliner Bezirke auf der Karte vergleichen, von Wedding bis Weißensee. So liest du frühere Amtsnamen und ordnest alle 23 Bezirke vor der Reform zu.","5a08a3_d738807c776840c594da5bb477baa0d4~mv2.jpg","Das Rote Rathaus in Berlin-Mitte hinter dem Neptunbrunnen",4,"Bezirke"],["berlin-uhr-lesen","Wie spät war es auf dem Foto? Die Berlin-Uhr lesen","So kannst du die Berlin-Uhr auf Fotos lesen. Rechne an drei Aufnahmen die Uhrzeit aus und finde heraus, wann die Uhr vom Ku’damm zum Europa-Center zog.","5a08a3_9ea2828d3cd6412d82eae920089e53a1~mv2.jpg","Die Berlin-Uhr mit ihren roten und gelben Leuchtfeldern vor der Glasfront am Europa-Center",4,"Berlin-Uhr"],["geisterbahnhoefe-berlin-u8","Die Geisterbahnhöfe der U8 – wie aus einem Halt sieben wurden","Wie die Geisterbahnhöfe der U8 eine Fahrt durch Berlin verändert haben. Zähle die Halte vom Moritzplatz bis zur Voltastraße 1985, im Advent 1989 und heute.","5a08a3_e1d5d39f4d9645419dc51b13065e2954~mv2.jpg","Der türkis geflieste Bahnsteig der U8 am Alexanderplatz mit Blick in die Kurve",4,"Geisterbahnhöfe"],["berliner-markthallen","Woran erkenne ich Berliner Markthallen auf alten Fotos?","So erkennst du Berliner Markthallen auf alten Fotos an zwei ganz verschiedenen Toren in Kreuzberg, zehn Bögen in Moabit und den Häusern am Marheinekeplatz.","5a08a3_cc47ec4db39b4b0688a7713d0ebefa42~mv2.jpg","Blick unter das hohe Eisendach der Arminiusmarkthalle mit Verkaufsständen auf beiden Seiten",4,"Markthallen"],["denkmaldatenbank-berlin","Was verrät die Denkmaldatenbank Berlin über mein Haus?","Wie du in der Denkmaldatenbank Berlin deine Adresse findest und Baujahre prüfst. Am Strausberger Platz verrät ein Brunnen, wann ein Foto entstanden sein kann.","5a08a3_c41c7ff25bc54395b44535be2a0cd6e7~mv2.jpg","Der Ringbrunnen vor den Hochhäusern am Strausberger Platz in Berlin",4,"Denkmalschutz"],["historische-luftbilder-berlin","Wie sah meine Straße in Berlin früher aus?","Historische Luftbilder von Berlin zeigen, was hinter deinem Haus stand. So findest du deine Straße 1928, 1953 und im damaligen West-Berlin auch 1979.","5a08a3_8acbb84536bd46b6ae19b2cdcef6b576~mv2.jpg","Potsdamer Platz und der achteckige Leipziger Platz aus der Luft im Vergleich zwischen 1928 und 2026",5,"Luftbilder"],["berliner-adressbuecher","Wer hat früher in meinem Berliner Haus gewohnt?","Berliner Adressbücher lassen sich nach Straßen durchsuchen. So findest du frühere Bewohner, entzifferst eine Seite von 1799 und überprüfst einen Namen.","5a08a3_b4a52551ebb14c7eae1cab8b533e5031~mv2.jpg","Grüne und rosafarbene Berliner Altbaufassaden mit Stuck und Balkonen vor blauem Himmel",5,"Hausgeschichte"],["baumkataster-berlin","Wann wurde der Baum vor meinem Haus gepflanzt?","Im Baumkataster Berlin findest du Art und Pflanzjahr deines Straßenbaums. Zwölf Bäume in der Kastanienallee zeigen, wie du den richtigen Punkt auswählst.","5a08a3_a68f85c43a134c31aee35fce276e2d14~mv2.jpg","Ein Baum mit gelbem Herbstlaub über geparkten Autos in Berlin, von einem oberen Stockwerk aus gesehen",4,"Stadtbäume"],["berliner-strassennamen","Warum heißt meine Straße in Berlin so?","Berliner Straßennamen erzählen von früheren Adressen. Wo du ihre Herkunft nachliest und warum an der Danziger Straße Eberswalder Straße steht.","5a08a3_b8a059a02d9947c0a091bc956aa7c071~mv2.jpg","Das Straßenschild Pariser Platz vor der Quadriga auf dem Brandenburger Tor",5,"Straßennamen"],["berliner-sprueche","Typische Berliner Sprüche und ihre Bedeutung","Acht Berliner Sprüche und ihre Bedeutung in kleinen Gesprächen. Warum jemand nach der S-Bahn fragt, wo jwd liegt und wann „Keule“ wie eine Warnung klingt.","5a08a3_e69c51f5c7644ff69fc6b7302afd3c7e~mv2.jpg","Ein Berliner Spätkauf in Kreuzberg mit orangefarbener Fassade und Schildern am Eingang",5,"Berlinerisch"]]);
