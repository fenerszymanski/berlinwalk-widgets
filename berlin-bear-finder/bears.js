/* Berlin Bear Finder: data and matching logic (no DOM here, so a Node test can load it).
   Each bear has one answer triple: time (morning | afternoon | evening), love (water | wheels | snacks),
   mood (calm | curious | loud). All 13 triples are different, so every bear is the exact match for one
   of the 27 possible answer combinations. The other 14 combinations take the closest bear. */
(function (root) {
  var SITE = 'https://www.walkofberlin.com/product-page/';
  var UTM = '?utm_source=berlin-bear-finder&utm_medium=tool&utm_campaign=bear-baby&utm_content=';

  var BEARS = [
    { key: 'oberbaum', place: 'Oberbaum Bridge', time: 'evening', love: 'wheels', mood: 'curious', img: 'img/01-oberbaum-bridge.jpg', slug: 'oberbaum-bridge-bear-baby-t-shirt',
      alt: 'A bear in a red scarf waves from the window of a yellow U-Bahn train on the Oberbaum Bridge',
      tip: 'Ride one stop on the U1 from Warschauer Straße to Schlesisches Tor. BVG lists a lift at both, then walk back under the arches.' },
    { key: 'spaeti', place: 'The Späti', time: 'evening', love: 'snacks', mood: 'loud', img: 'img/02-spaeti.jpg', slug: 'späti-bear-baby-t-shirt',
      alt: 'A bear in a red scarf holds up a red popsicle from a yellow cooler outside a Späti',
      tip: 'Put water in the pram bag on Saturday. A Späti with a normal range is meant to stay closed on Sundays.' },
    { key: 'tempelhof', place: 'Tempelhofer Feld', time: 'morning', love: 'wheels', mood: 'calm', img: 'img/03-tempelhofer-feld.jpg', slug: 'tempelhofer-feld-bear-baby-t-shirt',
      alt: 'A bear in a red scarf flies a yellow kite on the open field',
      tip: 'Go at midday and keep to the paved paths. In December the park closes at 17:00.' },
    { key: 'ubahn', place: 'The U-Bahn', time: 'morning', love: 'wheels', mood: 'loud', img: 'img/04-u-bahn.jpg', slug: 'u-bahn-bear-baby-t-shirt',
      alt: 'A bear in a red scarf sits on a green bench reading a map in a U-Bahn station',
      tip: 'Under-6s and prams ride free on a valid ticket. Check the lift at both stations before you leave.' },
    { key: 'watertower', place: 'Prenzlauer Berg Water Tower', time: 'morning', love: 'snacks', mood: 'calm', img: 'img/05-prenzlauer-berg.jpg', slug: 'prenzlauer-berg-water-tower-bear-baby-t-shirt',
      alt: 'A bear in a red scarf waters a small plant with a yellow watering can in front of the water tower',
      tip: 'Thursday around noon is market time at Kollwitzplatz, now on Kollwitzstraße. The tower is a home, so look from outside.' },
    { key: 'tvtower', place: 'TV Tower', time: 'afternoon', love: 'wheels', mood: 'curious', img: 'img/06-tv-tower.jpg', slug: 'tv-tower-bear-baby-t-shirt',
      alt: 'A bear in a red scarf blows bubbles next to the Berlin TV Tower',
      tip: 'Look up from the foot of the tower. It says it is not barrier-free, so ask about prams before you queue.' },
    { key: 'gate', place: 'Brandenburg Gate', time: 'afternoon', love: 'wheels', mood: 'calm', img: 'img/07-brandenburg-gate.jpg', slug: 'brandenburg-gate-bear-baby-t-shirt',
      alt: 'A bear in a red scarf peeks from behind a column of the Brandenburg Gate and waves',
      tip: 'Pariser Platz is a pedestrian zone. The Information Centre next door has a changing table.' },
    { key: 'kudamm', place: "Ku'damm", time: 'afternoon', love: 'snacks', mood: 'loud', img: 'img/08-kudamm.jpg', slug: 'ku-damm-bear-baby-t-shirt',
      alt: 'A bear in a red scarf holds up yellow sunglasses in front of a church tower and a glass tower',
      tip: 'Walk one stretch, then ride the U9 between Kurfürstendamm and Zoologischer Garten. The Christmas market at the church is free to enter.' },
    { key: 'canal', place: 'Landwehr Canal', time: 'afternoon', love: 'water', mood: 'calm', img: 'img/09-landwehr-canal.jpg', slug: 'landwehr-canal-bear-baby-t-shirt',
      alt: 'A bear in a red scarf reaches for a paper boat on the canal bank, with a yellow rubber duck on the water',
      tip: 'Tuesday and Friday are market days on the Maybachufer. Watch for bikes on the bank paths.' },
    { key: 'peacock', place: 'Peacock Island', time: 'morning', love: 'water', mood: 'curious', img: 'img/10-peacock-island.jpg', slug: 'peacock-island-bear-baby-t-shirt',
      alt: 'A peacock with its tail fanned out and the words Pfaueninsel Berlin',
      tip: 'Take the 10:00 boat and carry the baby. The ferry runs from 10:00 to 16:00 until the end of February.' },
    { key: 'mauerpark', place: 'Mauerpark', time: 'morning', love: 'snacks', mood: 'loud', img: 'img/11-mauerpark.jpg', slug: 'mauerpark-bear-baby-t-shirt',
      alt: 'A bear in a red scarf sings into a microphone in front of the curved stone wall of Mauerpark',
      tip: 'Arrive at 10:00 on a Sunday when the flea market opens. The karaoke is a summer thing.' },
    { key: 'gallery', place: 'East Side Gallery', time: 'afternoon', love: 'water', mood: 'curious', img: 'img/12-east-side-gallery.jpg', slug: 'east-side-gallery-bear-baby-t-shirt',
      alt: 'A bear in a red scarf painted on a section of the Wall with colourful wings behind it',
      tip: 'It is 1.3 km long, so walk the half you like. Warschauer Straße is the end with lifts.' },
    { key: 'currywurst', place: 'Kreuzberg Currywurst', time: 'evening', love: 'snacks', mood: 'curious', img: 'img/13-kreuzberg-currywurst.jpg', slug: 'kreuzberg-currywurst-bear-baby-t-shirt',
      alt: 'A bear in a red scarf eats currywurst from a paper tray with a wooden fork',
      tip: 'Eat at the counter at Curry 36 on Mehringdamm, and bring your own snack for the baby.' }
  ];

  BEARS.forEach(function (b) {
    b.url = SITE + encodeURIComponent(b.slug) + UTM + b.key;
  });

  var QUESTIONS = [
    { id: 'time', title: 'When is your baby at its best?', options: [
      { v: 'morning', label: 'Early morning', hint: 'Up with the light' },
      { v: 'afternoon', label: 'Midday and afternoon', hint: 'After the nap' },
      { v: 'evening', label: 'Evening', hint: 'Wide awake at dusk' } ] },
    { id: 'love', title: 'What does your baby watch the longest?', options: [
      { v: 'water', label: 'Water', hint: 'Boats, ducks, puddles' },
      { v: 'wheels', label: 'Wheels', hint: 'Trains, trams, bikes' },
      { v: 'snacks', label: 'Snacks', hint: 'Anything edible' } ] },
    { id: 'mood', title: 'How much noise is fine today?', options: [
      { v: 'calm', label: 'Calm', hint: 'Quiet, please' },
      { v: 'curious', label: 'Some life', hint: 'A little going on' },
      { v: 'loud', label: 'Bring the crowd', hint: 'The louder the better' } ] }
  ];

  // Love counts double, then time, then mood. An exact match scores 4 and is unique because all triples differ.
  function score(bear, a) {
    return (bear.love === a.love ? 2 : 0) + (bear.time === a.time ? 1 : 0) + (bear.mood === a.mood ? 1 : 0);
  }

  function pickBear(a) {
    var best = null;
    var bestScore = -1;
    for (var i = 0; i < BEARS.length; i++) {
      var s = score(BEARS[i], a);
      if (s > bestScore) { best = BEARS[i]; bestScore = s; }
    }
    return best;
  }

  var api = { BEARS: BEARS, QUESTIONS: QUESTIONS, pickBear: pickBear, score: score };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BearFinder = api;
})(typeof window !== 'undefined' ? window : globalThis);
