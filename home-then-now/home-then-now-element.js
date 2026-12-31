/* Walk of Berlin homepage, "Berlin, then and now" (release home-then-now-20261029).
 * Custom element <bw-home-then-now>, light DOM. Classes start with bwh-; every style lives in
 * home-then-now.css under bw-home-then-now. Dependency-free. The live site header and footer
 * stay outside this element. DATA is rewritten from data/home.json by sync-data.mjs: keep it as
 * one "  const DATA = {...};" statement at this indentation.
 */
(() => {
  'use strict';

  const DATA = {
    "release": "home-then-now-20261212-focus",
    "hero": {
      "img1928": "assets/hero-1928.webp",
      "imgToday": "assets/hero-today.webp",
      "w": 1200,
      "h": 750,
      "alt1928": "The Reichstag from above around 1928, with a round square and the Victory Column to the west of it",
      "altToday": "The Reichstag from above today, with its glass dome, Bundestag buildings along the Spree and an open lawn to the west",
      "caption": "The Reichstag from above, 1928 and today",
      "streetHref": "https://www.walkofberlin.com/product-page/your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm",
      "postersHref": "#bwh-posters",
      "printFrom": 29.9,
      "treeFrom": 79.9
    },
    "book": {
      "title": "Berlin, Now That You Live Here",
      "href": "https://www.walkofberlin.com/products/berlin-now-that-you-live-here",
      "price": 12.9,
      "img": "assets/book-berlin-now-261231.webp"
    },
    "reels": [
      {
        "title": "Why is a Berlin district called Wedding?",
        "len": "0:38",
        "href": "https://www.instagram.com/reel/Df30sQ1DGPD/",
        "img": "assets/reel-wedding.webp",
        "productLabel": "Wedding Fields poster · from €29.90",
        "productHref": "https://www.walkofberlin.com/product-page/wedding-fields-berlin-art-print",
        "video": "video/reel-wedding.mp4",
        "giftProductLabel": "Wedding Fields poster · from €29.90"
      },
      {
        "title": "Why is U Heidelberger Platz so deep?",
        "len": "0:52",
        "href": "https://www.instagram.com/reel/Dfh1pOaktcx/",
        "img": "assets/reel-heidelberger-platz.webp",
        "productLabel": "Heidelberger Platz printable · €7.90",
        "productHref": "https://www.walkofberlin.com/product-page/heidelberger-platz-printable-berlin-poster",
        "video": "video/reel-heidelberger-platz.mp4",
        "giftProductLabel": "Heidelberger Platz printable · €7.90"
      },
      {
        "title": "What is this giant pink pipe for?",
        "len": "0:49",
        "href": "https://www.instagram.com/reel/Dfcp8ltGRQ_/",
        "img": "assets/reel-pink-pipe.webp",
        "productLabel": "Berlin in Pink poster · from €26.90",
        "productHref": "https://www.walkofberlin.com/product-page/berlin-in-pink-berlin-art-print",
        "video": "video/reel-pink-pipe.mp4",
        "giftProductLabel": "Berlin in Pink poster · from €26.90"
      },
      {
        "title": "Moabit is an island in Berlin",
        "len": "0:45",
        "href": "https://www.instagram.com/reel/Df1PjdkExfY/",
        "img": "assets/reel-moabit-island.webp",
        "productLabel": "Moabit Water Ring poster · from €29.90",
        "productHref": "https://www.walkofberlin.com/product-page/moabit-water-ring-berlin-art-print",
        "video": "video/reel-moabit-island.mp4",
        "giftProductLabel": "Moabit Water Ring poster · from €29.90"
      },
      {
        "title": "The Berlin café nobody orders coffee in",
        "len": "0:46",
        "href": "https://www.instagram.com/reel/Df5AQsEDjg8/",
        "img": "assets/reel-cafe-achteck.webp",
        "productLabel": "Café Achteck poster · from €26.90",
        "productHref": "https://www.walkofberlin.com/product-page/caf%C3%A9-achteck-berlin-poster-green-architecture-art-print-30-x-40-cm",
        "video": "video/reel-cafe-achteck.mp4",
        "giftProductLabel": "Café Achteck poster · from €26.90"
      }
    ],
    "posters": [
      {
        "name": "Kottbusser Tor",
        "href": "https://www.walkofberlin.com/product-page/kottbusser-tor-berlin-art-print",
        "img": "assets/poster-kottbusser-tor.webp",
        "alt": "Kottbusser Tor poster in a room",
        "price": "from €26.90",
        "giftPrice": "Gift Week from €21.50",
        "digitalHref": "https://www.walkofberlin.com/product-page/kottbusser-tor-printable-berlin-poster",
        "digitalPrice": 6.9
      },
      {
        "name": "Berolina",
        "href": "https://www.walkofberlin.com/product-page/berolina-modernist-berlin-art-print",
        "img": "assets/poster-berolina.webp",
        "alt": "Berolina poster in a room",
        "price": "from €29.90",
        "giftPrice": "Gift Week from €23.90",
        "digitalHref": "https://www.walkofberlin.com/product-page/berolina-modernist-printable-berlin-poster",
        "digitalPrice": 6.9
      },
      {
        "name": "Siegessäule",
        "href": "https://www.walkofberlin.com/product-page/siegessaeule-berlin-art-print",
        "img": "assets/poster-siegessaeule.webp",
        "alt": "Siegessäule poster in a room",
        "price": "from €26.90",
        "giftPrice": "Gift Week from €21.50",
        "digitalHref": "https://www.walkofberlin.com/product-page/siegessaeule-printable-berlin-poster",
        "digitalPrice": 6.9
      },
      {
        "name": "Berlin in Pink",
        "href": "https://www.walkofberlin.com/product-page/berlin-in-pink-berlin-art-print",
        "img": "assets/poster-berlin-in-pink.webp",
        "alt": "Berlin in Pink poster in a room",
        "price": "from €26.90",
        "giftPrice": "Gift Week from €21.50",
        "digitalHref": "https://www.walkofberlin.com/product-page/berlin-in-pink-printable-berlin-poster",
        "digitalPrice": 6.9
      },
      {
        "name": "Gleisdreieck",
        "href": "https://www.walkofberlin.com/product-page/gleisdreieck-berlin-art-print",
        "img": "assets/poster-gleisdreieck.webp",
        "alt": "Gleisdreieck poster in a room",
        "price": "from €26.90",
        "giftPrice": "Gift Week from €21.50",
        "digitalHref": "https://www.walkofberlin.com/product-page/gleisdreieck-printable-berlin-poster",
        "digitalPrice": 6.9
      },
      {
        "name": "Two U-Bahn Profiles",
        "href": "https://www.walkofberlin.com/product-page/two-berlin-u-bahn-profiles-berlin-art-print",
        "img": "assets/poster-u-bahn-two-sizes.webp",
        "alt": "Two U-Bahn Profiles poster in a room",
        "price": "from €26.90",
        "giftPrice": "Gift Week from €21.50",
        "digitalHref": "https://www.walkofberlin.com/product-page/two-berlin-u-bahn-profiles-printable-berlin-poster",
        "digitalPrice": 6.9
      }
    ],
    "postersAllHref": "https://www.walkofberlin.com/category/berlin-posters",
    "doors": [
      {
        "name": "Your street in 1928",
        "line": "Free preview · From €29.90",
        "href": "https://www.walkofberlin.com/product-page/your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm?more=1",
        "img": "assets/door-1928.webp"
      },
      {
        "name": "Your Berlin tree",
        "line": "Free preview · From €79.90",
        "href": "https://www.walkofberlin.com/product-page/your-berlin-tree",
        "img": "assets/door-tree.webp"
      },
      {
        "name": "Audio walks",
        "line": "Listen to a sample · From €9.90",
        "href": "https://www.walkofberlin.com/audio-tours",
        "img": "assets/door-audio-walks.webp"
      },
      {
        "name": "Books & Guides",
        "line": "My book on living in Berlin, trip plans and more",
        "href": "https://www.walkofberlin.com/category/all-products?tab=guides",
        "img": "assets/door-guides.webp"
      }
    ],
    "storeHref": "https://www.walkofberlin.com/category/all-products",
    "walk": {
      "img": "assets/walk.webp",
      "alt": "On my Berlin Then and Now walk",
      "datesHref": "https://www.walkofberlin.com/book-then-and-now",
      "audioHref": "https://www.walkofberlin.com/audio-tours",
      "serviceId": "145cb27e-c5bd-456d-bfbd-a09d4d6f5f9d",
      "perPerson": 15
    },
    "visit": [
      {
        "tag": "INTERACTIVE MAP",
        "title": "Where was the Berlin Wall? East and West in 1989",
        "href": "https://www.walkofberlin.com/post/where-was-the-berlin-wall-interactive-map",
        "img": "assets/blog-where-was-the-berlin-wall-interactive-map.webp"
      },
      {
        "tag": "GETTING AROUND",
        "title": "Public transport: tickets, zones and validation",
        "href": "https://www.walkofberlin.com/post/berlin-public-transport-explained-for-tourists-u-bahn-s-bahn-tram-bus",
        "img": "assets/blog-berlin-public-transport-explained-for-tourists-u-bahn-s-bahn-tram-bus.webp"
      },
      {
        "tag": "ARRIVING",
        "title": "Berlin Airport to Alexanderplatz, the easy way",
        "href": "https://www.walkofberlin.com/post/how-to-get-from-berlin-airport-to-alexanderplatz-the-easy-way",
        "img": "assets/blog-how-to-get-from-berlin-airport-to-alexanderplatz-the-easy-way.webp"
      }
    ],
    "live": [
      {
        "tag": "CITY WALK",
        "title": "Tempelhofer Feld: read the old runway markings",
        "href": "https://walkofberlin.com/post/tempelhof-runway-markings",
        "img": "assets/blog-tempelhof-runway.webp"
      },
      {
        "tag": "NIGHTS OUT",
        "title": "Club dress codes: what Tresor, Sisyphos and RSO read",
        "href": "https://www.walkofberlin.com/post/berlin-club-dress-codes-by-venue",
        "img": "assets/blog-berlin-club-dress-codes-by-venue.webp"
      },
      {
        "tag": "THIS SEASON",
        "title": "What to wear in Berlin in winter: wind, wet and ice",
        "href": "https://www.walkofberlin.com/post/what-to-wear-in-berlin-in-winter",
        "img": "assets/blog-what-to-wear-in-berlin-in-winter.webp"
      }
    ],
    "blogHref": "https://www.walkofberlin.com/blog",
    "tools": [
      {
        "kind": "GAME",
        "name": "Berghain Bouncer",
        "line": "Pick an outfit and face the door",
        "href": "https://www.walkofberlin.com/games/berghain-bouncer",
        "bg": "#102414",
        "fg": "#FAFAF5",
        "img": "assets/tile-berghain-bouncer.webp"
      },
      {
        "kind": "MAP",
        "name": "Christmas Markets",
        "line": "15 markets, filter by price and size",
        "href": "https://www.walkofberlin.com/tools/christmas-markets-map",
        "bg": "#FFE600",
        "fg": "#102414",
        "img": "assets/tile-christmas-markets.webp"
      },
      {
        "kind": "GUIDE",
        "name": "Berlin Safety",
        "line": "Neighbourhood by neighbourhood",
        "href": "https://www.walkofberlin.com/tools/berlin-safety",
        "bg": "#123D18",
        "fg": "#FAFAF5",
        "img": "assets/tile-berlin-safety.webp"
      },
      {
        "kind": "FINDER",
        "name": "Toilet Finder",
        "line": "Nearest public toilet, free ones too",
        "href": "https://www.walkofberlin.com/tools/berlin-public-toilets",
        "bg": "#EAF0E2",
        "fg": "#123D18",
        "img": "assets/tile-toilet-finder.webp"
      }
    ],
    "toolsAllHref": "https://www.walkofberlin.com/berlin-tools",
    "credits": [
      {
        "what": "The Reichstag from above, about 1928 and 2026",
        "creator": "Hansa Luftbild (1928) and Geoportal Berlin (2026)",
        "source": "Cropped",
        "licence": "Datenlizenz Deutschland Zero 2.0",
        "url": ""
      },
      {
        "what": "Wedding reel cover",
        "creator": "Photo by Bildarbeiter",
        "source": "Wikimedia Commons, cropped, title added",
        "licence": "CC BY-SA 4.0",
        "url": "https://www.walkofberlin.com/sources?post=name-check-03-wedding"
      },
      {
        "what": "Heidelberger Platz reel cover",
        "creator": "Photo by T meltzer",
        "source": "Wikimedia Commons, cropped, title added",
        "licence": "CC BY-SA 4.0",
        "url": "https://www.walkofberlin.com/sources?post=line-logic-02-heidelberger-platz"
      },
      {
        "what": "Moabit reel cover",
        "creator": "Map drawn by me from OpenStreetMap data (© OpenStreetMap contributors)",
        "source": "Drawn by me",
        "licence": "ODbL 1.0",
        "url": "https://www.walkofberlin.com/sources?post=open-the-map-16-moabit-island"
      },
      {
        "what": "Pink pipe reel cover",
        "creator": "Photo by Detlef Huhn",
        "source": "Wikimedia Commons, cropped, title added",
        "licence": "CC BY-SA 4.0",
        "url": "https://www.walkofberlin.com/sources?post=building-decoder-01-umlauftank"
      },
      {
        "what": "Café Achteck reel cover",
        "creator": "Photo by Fridolin freudenfett",
        "source": "Wikimedia Commons, cropped, title added",
        "licence": "CC BY-SA 4.0",
        "url": "https://www.walkofberlin.com/sources?post=cafe-achteck"
      },
      {
        "what": "Kottbusser Tor poster",
        "creator": "Artwork adapted from photographs by Gunnar Klack",
        "source": "Wikimedia Commons",
        "licence": "CC BY-SA 4.0",
        "url": "https://www.walkofberlin.com/product-page/kottbusser-tor-berlin-art-print"
      },
      {
        "what": "Siegessäule poster",
        "creator": "Artwork adapted from photographs by BugWarp (CC0) and Gerd Eichmann",
        "source": "Wikimedia Commons",
        "licence": "CC BY 4.0",
        "url": "https://www.walkofberlin.com/product-page/siegessaeule-berlin-art-print"
      },
      {
        "what": "Tempelhof preview: white runway threshold stripes",
        "creator": "Tony Webster",
        "source": "Wikimedia Commons, cropped for the published article preview",
        "licence": "CC BY 2.0",
        "url": "https://commons.wikimedia.org/wiki/File:Berlin_Tempelhof_Airport_Runway_09L_-_Tempelhofer_Feld_(15159356029).jpg"
      },
      {
        "what": "Club dress codes preview and Berghain Bouncer tile",
        "creator": "Photo by Darkroomduck",
        "source": "Wikimedia Commons, cropped",
        "licence": "CC BY-SA 4.0",
        "url": "https://www.walkofberlin.com/post/berlin-club-dress-codes-by-venue"
      },
      {
        "what": "Christmas Markets tile: Gendarmenmarkt at dusk",
        "creator": "Adobe Stock 311145723",
        "source": "Cropped",
        "licence": "Adobe Stock Standard licence",
        "url": ""
      },
      {
        "what": "Berlin Safety tile: Oberbaum Bridge",
        "creator": "Adobe Stock 428386996",
        "source": "Cropped",
        "licence": "Adobe Stock Standard licence",
        "url": ""
      },
      {
        "what": "Toilet Finder tile",
        "creator": "Unsplash, via the Wix media library",
        "source": "Cropped",
        "licence": "Unsplash licence",
        "url": "https://www.walkofberlin.com/post/public-toilets-in-berlin"
      },
      {
        "what": "World Clock preview: the World Clock on Alexanderplatz at blue hour with snow on the ground",
        "creator": "Lukas Beck",
        "source": "Wikimedia Commons, cropped for the published article preview",
        "licence": "CC BY 4.0",
        "url": "https://commons.wikimedia.org/wiki/File:Berlin_Alexanderplatz_lub_2026-02-05_img06_Urania-Weltzeituhr.jpg"
      },
      {
        "what": "Everything else",
        "creator": "My own photographs and designs, or pictures from the linked posts and product pages",
        "source": "",
        "licence": "",
        "url": ""
      }
    ],
    "slides": [
      {
        "key": "1928",
        "label": "1928",
        "eyebrow": "OLD PHOTOS · TODAY’S STREETS",
        "title": "Berlin, then and now.",
        "lead": "See your Berlin address from above in 1928 and today.",
        "cta": {
          "text": "Find your street in 1928",
          "href": "https://www.walkofberlin.com/product-page/your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm?more=1"
        },
        "visual": {
          "type": "pair"
        }
      },
      {
        "key": "tree",
        "label": "Berlin tree",
        "eyebrow": "YOUR BERLIN TREE",
        "title": "A Berlin tree from your birth year.",
        "lead": "Choose a year. I’ll find a Berlin street tree planted that year and put your name on the print.",
        "cta": {
          "text": "Find your tree",
          "href": "https://www.walkofberlin.com/product-page/your-berlin-tree"
        },
        "visual": {
          "type": "duo",
          "items": [
            {
              "img": "assets/slide-tree-room.webp",
              "alt": "Your Berlin Tree print framed on a wall at home",
              "w": 640,
              "h": 800
            },
            {
              "img": "assets/slide-tree-print.webp",
              "alt": "Your Berlin Tree: example print of a real Berlin street tree with a name",
              "w": 640,
              "h": 800
            }
          ]
        }
      },
      {
        "key": "1979",
        "label": "1979",
        "eyebrow": "WEST BERLIN · MAY 1979",
        "title": "Your street in 1979.",
        "lead": "See a West Berlin address from above when the Wall still divided the city, alongside the same spot today.",
        "cta": {
          "text": "Find your street in 1979",
          "href": "https://www.walkofberlin.com/product-page/your-west-berlin-street-in-1979-personalised-aerial-print"
        },
        "visual": {
          "type": "duo",
          "items": [
            {
              "img": "assets/slide-1979-altbau.webp",
              "alt": "Framed 1979 aerial print of Potsdamer Platz in a West Berlin Altbau sitting room",
              "w": 640,
              "h": 800
            },
            {
              "img": "assets/slide-1979-gate.webp",
              "alt": "Close-up of the framed 1979 Pariser Platz print with the Brandenburg Gate",
              "w": 640,
              "h": 800
            }
          ]
        }
      },
      {
        "key": "posters",
        "label": "Posters",
        "eyebrow": "POSTERS",
        "title": "Berlin on your wall.",
        "lead": "Berlin landmarks, neighbourhoods and everyday street scenes. Choose a print or download a file.",
        "cta": {
          "text": "Explore the posters",
          "href": "#bwh-posters"
        },
        "visual": {
          "type": "fan",
          "items": [
            {
              "img": "assets/poster-siegessaeule.webp",
              "alt": "Siegessäule poster in a room",
              "w": 460,
              "h": 575
            },
            {
              "img": "assets/poster-berlin-in-pink.webp",
              "alt": "Berlin in Pink poster in a room",
              "w": 460,
              "h": 575
            },
            {
              "img": "assets/poster-kottbusser-tor.webp",
              "alt": "Kottbusser Tor poster in a room",
              "w": 460,
              "h": 575
            }
          ]
        }
      },
      {
        "key": "tour",
        "label": "Walking tour",
        "eyebrow": "BERLIN THEN AND NOW · WALKING TOUR",
        "title": "Walk it with me.",
        "lead": "Join me from Alexanderplatz to Hackescher Markt. At each stop I’ll show you an archive photo of that spot.",
        "cta": {
          "text": "See available dates",
          "href": "https://www.walkofberlin.com/book-then-and-now"
        },
        "visual": {
          "type": "single",
          "img": "assets/walk.webp",
          "alt": "On my Berlin Then and Now walk",
          "w": 1000,
          "h": 800
        }
      },
      {
        "key": "blog",
        "label": "Blog",
        "eyebrow": "THE BLOG",
        "title": "The Berlin I know.",
        "lead": "My notes on getting around, neighbourhood history and places worth a detour.",
        "cta": {
          "text": "Explore the guides",
          "href": "#bwh-start"
        },
        "visual": {
          "type": "posts",
          "items": [
            {
              "tag": "CITY WALK",
              "title": "Tempelhofer Feld: read the old runway markings",
              "href": "https://walkofberlin.com/post/tempelhof-runway-markings",
              "img": "assets/blog-tempelhof-runway.webp"
            },
            {
              "tag": "INTERACTIVE MAP",
              "title": "Where was the Berlin Wall? East and West in 1989",
              "href": "https://www.walkofberlin.com/post/where-was-the-berlin-wall-interactive-map",
              "img": "assets/blog-where-was-the-berlin-wall-interactive-map.webp"
            },
            {
              "tag": "GETTING AROUND",
              "title": "Public transport: tickets, zones and validation",
              "href": "https://www.walkofberlin.com/post/berlin-public-transport-explained-for-tourists-u-bahn-s-bahn-tram-bus",
              "img": "assets/blog-berlin-public-transport-explained-for-tourists-u-bahn-s-bahn-tram-bus.webp"
            }
          ]
        }
      },
      {
        "key": "tools",
        "label": "Free tools",
        "eyebrow": "FREE BERLIN TOOLS",
        "title": "Make a plan for Berlin.",
        "lead": "Find a Christmas market, check your neighbourhood or try your luck at the Berghain door.",
        "cta": {
          "text": "Explore free tools",
          "href": "#bwh-tools"
        },
        "visual": {
          "type": "tiles",
          "from": "tools",
          "count": 4
        }
      }
    ],
    "clothingFeature": {
      "img": "../storefront/20261022-c4/assets/gallery-6c5770b6568247a49550b74a.jpg",
      "alt": "Berlin in Pink Premium unisex T-shirt in Ash worn by an adult woman and man. AI model visualization; actual colour, fit and print may vary slightly."
    },
    "blackWeek": {
      "from": "2026-11-20T00:00:00+01:00",
      "until": "2026-12-01T00:00:00+01:00",
      "href": "https://www.walkofberlin.com/category/berlin-clothing",
      "deHref": "https://www.walkofberlin.com/de/category/berlin-clothing",
      "en": {
        "label": "Black Week",
        "name": "Black Week",
        "eyebrow": "until 30 November",
        "title": "Buy two, get the second one 25% off.",
        "keep": [
          "25% off"
        ],
        "lead": "T-shirts, hoodies and posters. Automatically applied in your cart.",
        "cta": "Shop Black Week",
        "note": "If the prices differ, the 25% comes off the cheaper item."
      },
      "de": {
        "label": "Black Week",
        "name": "Black Week",
        "eyebrow": "bis 30. November",
        "title": "Zwei kaufen, das zweite 25 % günstiger.",
        "keep": [
          "25 % günstiger"
        ],
        "lead": "T-Shirts, Hoodies und Poster. Der Rabatt kommt automatisch in den Warenkorb.",
        "cta": "Zum Shop",
        "note": "Bei unterschiedlichen Preisen gilt der Rabatt für den günstigeren Artikel."
      },
      "visual": {
        "type": "duo",
        "items": [
          {
            "img": "assets/bw-hoodie-woman.webp",
            "w": 640,
            "h": 800,
            "alt": "Marzahn Hoodie in sand, worn by a woman walking between apartment blocks in Marzahn.",
            "altDe": "Marzahn Hoodie in Sand, getragen von einer Frau zwischen den Wohnblöcken in Marzahn."
          },
          {
            "img": "assets/bw-hoodie-man.webp",
            "w": 640,
            "h": 800,
            "alt": "Marzahn Hoodie in sand, worn by a man sitting in a park in Marzahn.",
            "altDe": "Marzahn Hoodie in Sand, getragen von einem Mann in einem Park in Marzahn."
          }
        ]
      }
    },
    "blackFriday": {
      "note": "27 Nov 2026 (Yusuf): from 27 Nov the Black Week slide shows Black Friday; same end. Copy = storefront black-week.js BLACK_FRIDAY.",
      "from": "2026-11-27T00:00:00+01:00",
      "until": "2026-12-01T00:00:00+01:00",
      "href": "https://www.walkofberlin.com/category/all-products",
      "deHref": "https://www.walkofberlin.com/de/category/all-products",
      "en": {
        "label": "Black Friday",
        "name": "Black Friday",
        "eyebrow": "until Monday 30 November",
        "title": "Digital files up to 50% off.",
        "keep": [
          "50% off"
        ],
        "lead": "T-shirts, hoodies and posters: buy two, the cheaper one is 25% off in your cart.",
        "cta": "See the Black Friday offers",
        "note": "Your street in 1928 as a print from €24.90."
      },
      "de": {
        "label": "Black Friday",
        "name": "Black Friday",
        "eyebrow": "bis Montag, 30. November",
        "title": "Digitale Dateien bis zu 50 % günstiger.",
        "keep": [
          "50 % günstiger"
        ],
        "lead": "T-Shirts, Hoodies und Poster: zwei kaufen, das günstigere ist im Warenkorb 25 % reduziert.",
        "cta": "Zu den Angeboten",
        "note": "Deine Straße um 1928 als Druck ab 24,90 €."
      },
      "visual": {
        "type": "duo",
        "items": [
          {
            "img": "assets/bf-print1928.webp",
            "w": 640,
            "h": 800,
            "alt": "Sample print of a Berlin street from above, in 1928 and today.",
            "altDe": "Beispieldruck einer Berliner Straße von oben, 1928 und heute."
          },
          {
            "img": "assets/bf-printable.webp",
            "w": 640,
            "h": 800,
            "alt": "Berlin in Pink printable poster.",
            "altDe": "Poster Berlin in Pink zum Selbstdrucken."
          }
        ]
      }
    },
    "slidesNote": "7 Dec 2026 (Yusuf: \"calendars, audio walks şimdilik kalksın, daha popüler ürünlerimiz 1979 ve ağaç ürünü gelsin\"): Calendars and Audio walks slides out (copy in git history, commit before this one), Berlin tree and 1979 in, right after 1928. 7 Dec, later (Yusuf: \"takvimi kaldır sadece\"): Dein Berlin 2027 feature card and the 2027 calendars door out too; the tree takes door 2 so the four-door grid stays full. Audio walks door stays.",
    "reelsNote": "7 Dec 2026 (Yusuf: \"buradaki seriyi de güncelleyelim\"): reels picked by 72 h IG numbers (scoreboard.json): Wedding 99k / 2.07 % shares, Heidelberger Platz 33k, Umlauftank 31k, Moabit 10k, Café Achteck 1.22 % shares; each links its store poster. Out: Hackescher Markt, Lietzensee, Leipziger Platz. Covers re-set in Wobby the same day (Yusuf: \"cover tasarımları yeni fontla olanları kullan\"): same photo and layout, from each package's cover/wobby-v1/."
  };

  const BWH_SCRIPT_URL = (document.currentScript && document.currentScript.src)
    || 'https://fenerszymanski.github.io/berlinwalk-widgets/home-then-now/home-then-now-element.js';
  const BWH_NARROW = '(max-width: 1099px)';
  const BWH_SCROLL_DRIVEN = !!(window.CSS && typeof window.CSS.supports === 'function'
    && window.CSS.supports('animation-timeline', 'scroll()'));

  // Same weekly-letter signup as the live bar in js/lead-form-direct-inject.js: same endpoint,
  // asset, consent version and consent text. Only the placement differs.
  const BWH_LETTER = {
    endpoint: 'https://app.berlinwalk.com/api/download-lead',
    assetId: 'berlin-weekly-letter',
    assetVersion: '2026-09-v1',
    consentVersion: 'berlin-weekly-letter-v2-2026-10-02',
    consentText: 'Send me Walk of Berlin Weekly, my Monday letter: one email a week about what is actually changing in Berlin, plus occasional Walk of Berlin emails. I can unsubscribe from any email with one click.',
    placement: 'home_then_now',
    joinedKey: 'bwLetterBarJoined'
  };

  const BWH_EMAIL_DOMAINS = ['gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.de', 'yahoo.co.uk', 'yahoo.fr', 'yahoo.it',
    'yahoo.es', 'yahoo.ca', 'ymail.com', 'rocketmail.com', 'hotmail.com', 'hotmail.de', 'hotmail.co.uk',
    'hotmail.fr', 'hotmail.it', 'outlook.com', 'outlook.de', 'outlook.fr', 'live.com', 'live.de', 'live.co.uk',
    'msn.com', 'icloud.com', 'me.com', 'mac.com', 'aol.com', 'gmx.de', 'gmx.net', 'gmx.com', 'gmx.at', 'gmx.ch',
    'web.de', 't-online.de', 'freenet.de', 'posteo.de', 'mailbox.org', 'proton.me', 'protonmail.com', 'pm.me',
    'duck.com', 'fastmail.com', 'mail.com', 'bluewin.ch', 'orange.fr', 'free.fr', 'libero.it', 'btinternet.com',
    'sky.com', 'comcast.net', 'verizon.net', 'att.net', 'sbcglobal.net'];

  const BWH_ARROW = '<svg width="14" height="10" viewBox="0 0 14 10" aria-hidden="true" focusable="false"><path d="M1 5h11M8 1l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
  const BWH_PLAY = '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" focusable="false"><path d="M2 1l7 4-7 4z" fill="#FFE600"></path></svg>';
  const BWH_CHIP = `<span class="bwh-swipe bwh-narrow" aria-hidden="true">SWIPE${BWH_ARROW}</span>`;

  // ---- helpers ----------------------------------------------------------------------------

  function bwhMatch(query) {
    return !!(window.matchMedia && window.matchMedia(query).matches);
  }

  function bwhEsc(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }

  function bwhSrc(path) {
    return path ? new URL(String(path), BWH_SCRIPT_URL).href : '';
  }

  // Page links: in-page anchors, or absolute https links on walkofberlin.com or instagram.com.
  // Anything else (a TODO left in the data) becomes "#" and fails the test suite.
  function bwhHref(value) {
    const v = String(value || '');
    if (/^#bwh-[a-z0-9-]+$/.test(v)) return v;
    if (!/^https:\/\/([a-z0-9-]+\.)*(walkofberlin\.com|instagram\.com)(\/|\?|$)/i.test(v)) return '#';
    const target = new URL(v);
    if (bwhGerman() && /^(www\.)?walkofberlin\.com$/.test(target.hostname)
        && /^\/(?:category|product-page|berlin-trip-planner)(?:\/|$)/.test(target.pathname)) {
      target.hostname = 'www.walkofberlin.com';
      target.pathname = '/de' + target.pathname;
      return target.href;
    }
    return v;
  }

  // Credit source links may point at archives and licence pages; https only.
  function bwhExternal(value) {
    const v = String(value || '');
    return /^https:\/\/[^\s"'<>]+$/.test(v) ? v : '';
  }

  function bwhTargetFor(href) {
    return /instagram\.com/i.test(href) ? ' target="_blank" rel="noopener"' : '';
  }

  function bwhColor(value, fallback) {
    return /^#[0-9a-f]{3,8}$/i.test(String(value || '')) ? String(value) : fallback;
  }

  function bwhDistance(a, b) {
    const rows = [];
    for (let i = 0; i <= a.length; i += 1) rows[i] = [i];
    for (let j = 0; j <= b.length; j += 1) rows[0][j] = j;
    for (let i = 1; i <= a.length; i += 1) {
      for (let j = 1; j <= b.length; j += 1) {
        const cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) {
          rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
        }
      }
    }
    return rows[a.length][b.length];
  }

  // Mistyped domain (yahoo.dea -> yahoo.de): the live bar asks once before it sends.
  function bwhSuggestEmail(email) {
    const at = email.lastIndexOf('@');
    if (at < 1) return '';
    const domain = email.slice(at + 1);
    if (!domain || BWH_EMAIL_DOMAINS.indexOf(domain) !== -1) return '';
    let best = '';
    let bestScore = 3;
    BWH_EMAIL_DOMAINS.forEach((known) => {
      const score = bwhDistance(domain, known);
      if (score <= (known.length < 9 ? 1 : 2) && score < bestScore) {
        best = known;
        bestScore = score;
      }
    });
    return best ? `${email.slice(0, at + 1)}${best}` : '';
  }

  // Consent-respecting analytics, the same pattern as the other homepage element: nothing is sent without
  // analytics consent, and no email or other personal data is ever part of an event.
  function bwhAnalyticsConsent() {
    try {
      const manager = window.consentPolicyManager;
      const response = manager && typeof manager.getCurrentConsentPolicy === 'function'
        ? manager.getCurrentConsentPolicy()
        : null;
      const policy = response && response.policy ? response.policy : response;
      return !!(policy && policy.analytics === true);
    } catch (_error) {
      return false;
    }
  }

  function bwhTrackDestination(link) {
    const params = new URLSearchParams(location.search);
    if (navigator.globalPrivacyControl || navigator.webdriver || params.get('bwqa') === '1' || params.get('utm_source') === 'codex_qa') return;
    const target = new URL(link.href);
    const path = target.pathname.replace(/^\/de(?=\/)/, '');
    const destinations = {
      '/book-then-and-now': 'walk_dates',
      '/category/all-products': 'store',
      '/product-page/your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm': '1928'
    };
    if (destinations[path]) bwhTrack('bw_home_to_' + destinations[path], {
      section: link.dataset.bwhSection,
      item: link.dataset.bwhItem,
      link_url: target.origin + target.pathname,
      language: bwhGerman() ? 'de' : 'en'
    });
  }

  function bwhTrack(eventName, details) {
    if (!bwhAnalyticsConsent()) return false;
    const values = details || {};
    const payload = { event: String(eventName).slice(0, 80), component: 'home_then_now' };
    ['section', 'item', 'row', 'path', 'placement', 'language'].forEach((key) => {
      const value = values[key];
      if (typeof value === 'string' && value) payload[key] = value.slice(0, 80);
    });
    if (typeof values.link_url === 'string') payload.link_url = values.link_url.slice(0, 256);
    ['position', 'max_index'].forEach((key) => {
      const value = values[key];
      if (typeof value === 'number' && Number.isFinite(value)) payload[key] = value;
    });
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', payload.event, { ...payload });
      } else {
        if (!Array.isArray(window.dataLayer)) window.dataLayer = [];
        window.dataLayer.push(payload);
      }
      return true;
    } catch (_error) {
      return false;
    }
  }

  // ---- markup -----------------------------------------------------------------------------

  // P23 uses the same exact boundaries / 30 s cap as P4. Choose before innerHTML,
  // never render both H1s or fetch the original hero images during the sale.
  const BWH_GW_START = Date.parse('2026-11-01T19:00:00Z');
  const BWH_GW_END = Date.parse('2026-11-08T22:59:00Z');
  const BWH_GW_BURST = 'polygon(' + Array.from({length:56}, (_, i) => {
    const a = Math.PI * i / 28, r = i % 2 ? 44.5 : 50;
    return (50 + r * Math.cos(a)).toFixed(2) + '% ' + (50 + r * Math.sin(a)).toFixed(2) + '%';
  }).join(',') + ')';
  function bwhGiftActive(now = Date.now()) { return now >= BWH_GW_START && now < BWH_GW_END; }
  // The store prices were read for each linked product at release time.
  function bwhReelLabel(reel, active = bwhGiftActive()) { return active ? reel.giftProductLabel : reel.productLabel; }
  function bwhPosterPrice(poster, active = bwhGiftActive()) { return active ? poster.giftPrice : poster.price; }
  function bwhGiftTime() {
    const m = Math.max(0, Math.floor((BWH_GW_END - Date.now()) / 60000));
    const pad = n => String(n).padStart(2, '0');
    return {d:pad(Math.floor(m / 1440)), h:pad(Math.floor(m % 1440 / 60)), m:pad(m % 60)};
  }
  function bwhGiftHero(d) {
    const time = bwhGiftTime();
    return `<section id="bwh-top" class="bwh-gw" aria-labelledby="bwh-title" data-bwh-campaign="gift-week-202611">
 <div class="bwh-gw__rays" aria-hidden="true"></div><div class="bwh-gw__grain" aria-hidden="true"></div>
 <div class="bwh-gw__inner">
  <div class="bwh-gw__copy">
   <p class="bwh-gw__kicker"><span class="bwh-gw__pill">Gift Week</span><span class="bwh-gw__ends">Ends Sunday 8 Nov, 23:59</span></p>
   <h1 class="bwh-gw__h1" id="bwh-title">Berlin gifts, <span>20% off.</span></h1>
   <p class="bwh-gw__lead">A newspaper about their day, their street in 1928, an audio walk or a poster. For someone who loves this city.</p>
   <div class="bwh-gw__count" role="timer" aria-live="off" aria-label="Offer ends Sunday 8 November, 23:59 Berlin time">
    <div class="bwh-gw__unit" aria-hidden="true"><div class="bwh-gw__tile" data-bwh-gw="d">${time.d}</div><span class="bwh-gw__lbl">DAYS</span></div>
    <div class="bwh-gw__colon" aria-hidden="true">:</div>
    <div class="bwh-gw__unit" aria-hidden="true"><div class="bwh-gw__tile" data-bwh-gw="h">${time.h}</div><span class="bwh-gw__lbl">HRS</span></div>
    <div class="bwh-gw__colon" aria-hidden="true">:</div>
    <div class="bwh-gw__unit" aria-hidden="true"><div class="bwh-gw__tile" data-bwh-gw="m">${time.m}</div><span class="bwh-gw__lbl">MIN</span></div>
   </div>
   <div class="bwh-gw__ctas">
    <a class="bwh-gw__btn bwh-gw__btn--yellow" href="https://www.walkofberlin.com/category/berlin-christmas-gifts" data-bwh-section="hero" data-bwh-item="gift-week-shop">Shop the gifts <span class="bwh-gw__arrow" aria-hidden="true">&rarr;</span></a>
    <a class="bwh-gw__btn bwh-gw__btn--ghost" href="${bwhEsc(bwhHref(d.hero.streetHref))}" data-bwh-section="hero" data-bwh-item="gift-week-1928">Find your street in 1928</a>
   </div>
  </div>
  <div class="bwh-gw__visual">
   <figure class="bwh-gw__card bwh-gw__card--left"><img src="${bwhEsc(bwhSrc('assets/gw-big-day.webp'))}" loading="eager" width="560" height="792" alt="Sample front page of The Big Day, a personalised wedding newspaper"></figure>
   <figure class="bwh-gw__card bwh-gw__card--right"><img src="${bwhEsc(bwhSrc('assets/gw-print-1928.webp'))}" loading="eager" width="560" height="742" alt="Potsdamer Platz street print: the same place from above in 1928 and today"></figure>
   <figure class="bwh-gw__card bwh-gw__card--front"><img src="${bwhEsc(bwhSrc('assets/gw-first-day.webp'))}" loading="eager" fetchpriority="high" width="640" height="906" alt="Sample front page of The First Day, a personalised birthday newspaper"></figure>
   <div class="bwh-gw__badge" aria-hidden="true"><div class="bwh-gw__burst" style="clip-path:${BWH_GW_BURST}"></div><div class="bwh-gw__ring"></div><div class="bwh-gw__btext"><b>&minus;20%</b><small>BERLIN GIFTS</small></div></div>
   <p class="bwh-gw__note">Sample editions. People invented.</p>
  </div>
 </div>
</section>`;
  }

  // Black Week slide (Yusuf, 20 Nov 2026): slide 1 from 20 Nov until 30 Nov 23:59:59 Berlin time (DATA.blackWeek.until is
  // exclusive, 1 Dec 00:00:00+01:00). It is added while the markup is built, so DATA.slides stays the seven normal slides and
  // from 1 Dec the slider is exactly what it was, with no release. The store hero (storefront/20261022-c4/black-week.js) carries
  // the same two instants. The slide has no price and no strike-through; the discount itself is a Wix coupon the cart applies.
  function bwhBlackWeekActive(now = Date.now()) {
    const b = DATA.blackWeek;
    return !!b && now >= Date.parse(b.from) && now < Date.parse(b.until);
  }

  // German visitor on the English home page: /de paths, ?lang=de, or the root page reached from /de.
  function bwhGerman() {
    return /^\/de(?:\/|$)/.test(location.pathname) || ['bw_lang', 'lang'].some((key) => new URLSearchParams(location.search).get(key) === 'de') || (() => {
      if (location.pathname !== '/') return false;
      try { const ref = new URL(document.referrer); return ref.origin === location.origin && /^\/de(?:\/?$|\/(?:category|product-page|cart-page)(?:\/|$))/.test(ref.pathname); } catch { return false; }
    })();
  }

  const BWH_SLIDES_DE = {
    '1928': ['1928', 'ALTE FOTOS · HEUTIGE STRASSEN', 'Berlin, damals und heute.', 'Sieh deine Berliner Adresse von oben, im Jahr 1928 und heute.', 'Finde deine Straße um 1928'],
    tree: ['Berliner Baum', 'DEIN BERLINER BAUM', 'Ein Berliner Baum aus deinem Geburtsjahr.', 'Ein echter Berliner Straßenbaum als Druck mit deinem Namen. Gib dein Geburtsjahr ein und entdecke deinen Baum.', 'Finde deinen Baum'],
    '1979': ['1979', 'WEST-BERLIN · MAI 1979 UND HEUTE', 'Deine Straße im Jahr 1979.', 'Gib eine West-Berliner Adresse ein und sieh sie von oben, im Mai 1979 und heute.', 'Finde deine Straße im Jahr 1979'],
    posters: ['Poster', 'POSTER · GEDRUCKT ODER ALS DATEI', 'Berlin für deine Wand.', 'Wahrzeichen, Kieze und Berliner Alltag. Als Druck per Post oder als Datei zum Selberdrucken.', 'Poster entdecken', 'Ausgewählte Motive'],
    tour: ['Stadtführung', 'BERLIN DAMALS UND HEUTE · STADTFÜHRUNG', 'Komm mit auf meinen Rundgang.', 'Etwa 2,5 Stunden von der Weltzeituhr zum Hackeschen Markt. Mit einem historischen Foto an jedem Halt und höchstens 10 Gästen.', 'Termine und Preise (auf Englisch)'],
    blog: ['Blog', 'DER BLOG', 'Berlin aus meiner Sicht.', 'Tipps zum Unterwegssein, zu Kiezen, Geschichte und aktuellen Veranstaltungen.', 'Zum Blog (auf Englisch)'],
    tools: ['Kostenlose Tools', 'KOSTENLOSE BERLIN-TOOLS', 'Hilfen für deine Zeit in Berlin.', 'Karten, Rechner und Spiele. Auch der Reiseplaner ist kostenlos.', 'Tools öffnen (auf Englisch)', 'Reise planen']
  };

  function bwhGermanSlide(slide) {
    const copy = BWH_SLIDES_DE[slide.key];
    if (!copy) return slide;
    const [label, eyebrow, title, lead, text, more] = copy;
    return { ...slide, label, eyebrow, title, lead, cta: { ...slide.cta, text },
      cta2: more && slide.cta2 && { ...slide.cta2, text: more } };
  }

  function bwhBlackWeekSlide(d) {
    // 27 Nov 2026: from DATA.blackFriday.from the same slide shows the Black Friday copy, photos and link (same end instant).
    const bf = d.blackFriday && Date.now() >= Date.parse(d.blackFriday.from) && Date.now() < Date.parse(d.blackFriday.until);
    const b = bf ? d.blackFriday : d.blackWeek, de = bwhGerman(), t = de ? b.de : b.en;
    return {
      key: 'black-week', theme: 'bw', label: t.label, name: t.name, eyebrow: t.eyebrow, title: t.title, keep: t.keep, lead: t.lead, note: t.note,
      cta: { text: t.cta, href: de ? b.deHref : (b.href || d.storeHref) },
      visual: { type: b.visual.type, items: b.visual.items.map((it) => ({ img: it.img, w: it.w, h: it.h, alt: de ? it.altDe : it.alt })) }
    };
  }

  // Slide title with optional no-break chunks (the "25 %" of the German headline must not split across lines).
  function bwhTitle(s) {
    return (Array.isArray(s.keep) ? s.keep : []).reduce((text, chunk) => {
      const part = bwhEsc(chunk);
      return text.includes(part) ? text.replace(part, () => `<span class="bwh-nb">${part}</span>`) : text;
    }, bwhEsc(s.title));
  }

  // Hero slider (Yusuf, 13 Nov 2026: "burayı slider yapalım. 1928, posterler genel, takvimlar, canlı tur,
  // audio walks, blog ve free tools"). Slide 1 keeps the page's only H1. Slides stack in one grid cell, so
  // the band never changes height; images of slides 2+ are hydrated after load (data-bwh-src).
  function bwhSlideImg(src, alt, w, h, mode) {
    const url = bwhEsc(bwhSrc(src)), iw = Number(w) || '', ih = Number(h) || '';
    if (mode === 'high') return `<img src="${url}" alt="${bwhEsc(alt)}" width="${iw}" height="${ih}" fetchpriority="high">`;
    if (mode === 'eager') return `<img src="${url}" alt="${bwhEsc(alt)}" width="${iw}" height="${ih}" decoding="async">`;
    return `<img data-bwh-src="${url}" alt="${bwhEsc(alt)}" width="${iw}" height="${ih}" loading="lazy" decoding="async">`;
  }

  function bwhSlideVisual(d, s, first) {
    const v = s.visual || {};
    if (v.type === 'pair') {
      const h = d.hero, w = Number(h.w) || 1200, ht = Number(h.h) || 750, de = bwhGerman();
      const oldAlt = de ? 'Der Reichstag von oben um 1928 mit rundem Platz und Siegessäule westlich des Gebäudes' : h.alt1928;
      const todayAlt = de ? 'Der heutige Reichstag von oben mit Glaskuppel, Bundestagsgebäuden und Wiese' : h.altToday;
      return `<figure class="bwh-hero__figure bwh-slide__visual">
            <div class="bwh-hero__pair">
              <div class="bwh-hero__frame">${bwhSlideImg(h.img1928, oldAlt, w, ht, first ? 'high' : 'defer')}<span class="bwh-tag">1928</span></div>
              <div class="bwh-hero__frame">${bwhSlideImg(h.imgToday, todayAlt, w, ht, first ? 'eager' : 'defer')}<span class="bwh-tag">${de ? 'HEUTE' : 'TODAY'}</span></div>
            </div>
            <figcaption class="bwh-caption">${bwhEsc(de ? 'Der Reichstag von oben, 1928 und heute' : h.caption)}</figcaption>
          </figure>`;
    }
    if (v.type === 'fan' || v.type === 'stack') {
      return `<div class="bwh-slide__visual bwh-slide__visual--${v.type}">${(v.items || []).map((it, i) => `<div class="bwh-slide__item" data-bwh-item-n="${i + 1}">${bwhSlideImg(it.img, it.alt, it.w, it.h, 'defer')}</div>`).join('')}</div>`;
    }
    if (v.type === 'player') {
      return `<div class="bwh-slide__visual bwh-slide__visual--single bwh-slide__visual--player">${bwhSlideImg(v.img, v.alt, v.w, v.h, 'defer')}
            <div class="bwh-slide__player" aria-hidden="true"><span class="bwh-slide__player-kicker">${bwhEsc(v.kicker)}</span><span class="bwh-slide__player-title">${bwhEsc(v.title)}</span><span class="bwh-slide__player-row"><span class="bwh-slide__player-play"></span><span class="bwh-slide__player-line"><span class="bwh-slide__player-done"></span></span></span></div>
          </div>`;
    }
    if (v.type === 'single') {
      return `<div class="bwh-slide__visual bwh-slide__visual--single">${bwhSlideImg(v.img, v.alt, v.w, v.h, 'defer')}</div>`;
    }
    if (v.type === 'duo') {
      return `<div class="bwh-slide__visual bwh-slide__visual--duo">${(v.items || []).map((it, i) => `<div class="bwh-slide__duo-item" data-bwh-item-n="${i + 1}">${bwhSlideImg(it.img, it.alt, it.w, it.h, first ? (i === 0 ? 'high' : 'eager') : 'defer')}</div>`).join('')}</div>`;
    }
    if (v.type === 'posts') {
      const posts = Array.isArray(v.items) ? v.items : (d[v.from] || []).slice(0, v.count || 3);
      return `<ul class="bwh-slide__visual bwh-slide__visual--posts">${posts.map((p, i) => `
            <li><a class="bwh-slide__post" href="${bwhEsc(bwhHref(p.href))}" data-bwh-section="hero" data-bwh-item="slide-blog-post" data-bwh-position="${i + 1}">${bwhSlideImg(p.img, '', 240, 240, 'defer')}<span class="bwh-slide__post-copy">${p.tag ? `<span class="bwh-slide__post-tag">${bwhEsc(p.tag)}</span>` : ''}<span class="bwh-slide__post-title">${bwhEsc(p.title)}</span></span></a></li>`).join('')}
          </ul>`;
    }
    if (v.type === 'tiles') {
      const tools = (d[v.from] || []).slice(0, v.count || 4);
      return `<ul class="bwh-slide__visual bwh-slide__visual--tiles">${tools.map((t, i) => `
            <li><a class="bwh-slide__tile"${t.img ? ' data-bwh-photo' : ''} href="${bwhEsc(bwhHref(t.href))}" style="--bwh-tile-bg:${bwhEsc(t.bg)};--bwh-tile-fg:${bwhEsc(t.fg)}" data-bwh-section="hero" data-bwh-item="slide-tool" data-bwh-position="${i + 1}">${t.img ? bwhSlideImg(t.img, '', 960, 640, first ? 'eager' : 'defer') : ''}<span class="bwh-slide__tile-kind">${bwhEsc(t.kind)}</span><span class="bwh-slide__tile-name">${bwhEsc(t.name)}</span><span class="bwh-slide__tile-line">${bwhEsc(t.line)}</span></a></li>`).join('')}
          </ul>`;
    }
    return '';
  }

  const BWH_CHEVRON = (dir) => `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${dir === 'prev' ? 'M10 3 5 8l5 5' : 'M6 3l5 5-5 5'}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;

  const BWH_PATHS = {
   arrow:'M4 12h16m-7-7 7 7-7 7', out:'M5 19 19 5M6 5h13v13',
   down:'m6 9 6 6 6-6', prev:'m15 5-7 7 7 7', next:'m9 5 7 7-7 7',
   play:'M7 4v16l13-8Z',pause:'M6 5h3v14H6zM15 5h3v14h-3z',
   calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4M7 14h2m3 0h1m3 0h1m-10 3h2m3 0h1',
   close:'M5 5l14 14m0-14L5 19', menu:'M2 5h20M2 12h20M2 19h20', more:'M5 12h14M12 5v14', less:'M5 12h14',
   clock:'M12 21a9 9 0 1 1 0-18 9 9 0 1 1 0 18M12 7v5l3 2',
   guests:'M15 21v-2a6 6 0 0 0-12 0v2m6-11a3.5 3.5 0 1 1 0-7 3.5 3.5 0 1 1 0 7m7-7a3.5 3.5 0 0 1 0 7m1 4q5 1 5 7',
   check:'m4 12 5 5L20 6',pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Zm0-10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
   globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM3 12h18M12 3q8 9 0 18-8-9 0-18Z',
   file:'M12 3v13M6 10l6 6 6-6M4 18v3h16v-3',frame:'M3 4h18v16H3zM7 8h10v8H7z'
  };
  function bwhIcon(name) {
    return `<svg class="bwh-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" aria-hidden="true" focusable="false"><path d="${BWH_PATHS[name]}"/></svg>`;
  }

  function bwhMoney(amount) {
    return new Intl.NumberFormat(bwhGerman() ? 'de-DE' : 'en-IE', { style: 'currency', currency: 'EUR' }).format(amount);
  }

  function bwhNote(key, d, de) {
    if (key === '1928' || key === 'tree') {
      const tree = key === 'tree';
      const price = bwhMoney(tree ? d.hero.treeFrom : d.hero.printFrom);
      const item = de ? (tree ? 'Gerahmter Druck ab' : 'Personalisierter Druck ab') : (tree ? 'Framed print from' : 'Personalised print from');
      return `<p class="bwh-print-note"><strong>${de ? 'Kostenlose Vorschau' : 'Free preview'}</strong> · <span>${item} ${price}</span></p>`;
    }
    const note = {
      posters: de ? 'Druck ab 26,90 € · Datei 6,90 €' : 'Print from €26.90 · Download €6.90',
      tour: de ? '15 € · Englisch · 2½ Stunden · Max. 10' : '€15 · English · 2½ hours · Max 10'
    }[key];
    return note ? `<p class="bwh-print-note">${note}</p>` : '';
  }

  function bwhHero(d) {
    const de = bwhGerman();
    const normal = de ? d.slides.map(bwhGermanSlide) : d.slides;
    const bw = !!d.blackWeek && bwhBlackWeekActive();
    const slides = bw ? [bwhBlackWeekSlide(d)].concat(normal) : normal;
    const n = slides.length;
    const slide = (s, i) => {
      const first = i === 0;
      const title = first
        ? `<h1 class="bwh-h1" id="bwh-title">${bwhTitle(s)}</h1>`
        : `<h2 class="bwh-h1 bwh-slide__title">${bwhTitle(s)}</h2>`;
      const cta2 = s.cta2 ? `<a class="bwh-btn bwh-btn--outline" href="${bwhEsc(bwhHref(s.cta2.href))}" data-bwh-section="hero" data-bwh-item="slide-${bwhEsc(s.key)}-more" data-bwh-position="${i + 1}">${bwhEsc(s.cta2.text)}</a>` : '';
      return `
      <div class="bwh-slide" data-bwh-slide="${i}" data-bwh-key="${bwhEsc(s.key)}"${s.theme ? ` data-bwh-theme="${bwhEsc(s.theme)}"` : ''} data-bwh-current="${first ? 'true' : 'false'}"${first ? '' : ' inert aria-hidden="true"'} role="group" aria-roledescription="slide" aria-label="${i + 1} of ${n}: ${bwhEsc(s.label)}">
        <div class="bwh-slide__grid">
          <div class="bwh-slide__copy">
            <span class="bwh-eyebrow">${s.name ? `<b class="bwh-eyebrow__name">${bwhEsc(s.name)}</b> <span class="bwh-eyebrow__until"><span class="bwh-eyebrow__dot" aria-hidden="true">·</span> ${bwhEsc(s.eyebrow)}</span>` : bwhEsc(s.eyebrow)}</span>
            ${title}
            ${s.note ? `<p class="bwh-bw-note">${bwhEsc(s.note)}</p>` : ''}
            <p class="bwh-lead bwh-hero__lead">${bwhEsc(s.lead)}</p>
            <div class="bwh-hero__ctas">
              <a class="bwh-btn bwh-btn--yellow" href="${bwhEsc(bwhHref(s.cta.href))}" data-bwh-section="hero" data-bwh-item="slide-${bwhEsc(s.key)}"${s.key === 'tour' ? ' data-bwh-dates aria-haspopup="dialog"' : ''} data-bwh-position="${i + 1}">${bwhEsc(s.cta.text)}${s.theme ? '' : bwhIcon('arrow')}</a>
              ${cta2}
            </div>
            ${bwhNote(s.key, d, de)}
          </div>
          ${bwhSlideVisual(d, s, first)}
        </div>
      </div>`;
    };
    return `
    <section class="bwh-band bwh-hero bwh-slider" id="bwh-top"${bw ? ' data-bwh-bw="true"' : ''} aria-roledescription="carousel" aria-label="${de ? 'Highlights von Walk of Berlin' : 'Walk of Berlin highlights'}"${de ? ' lang="de"' : ''}>
      <nav class="bwh-quick-links" aria-label="${de ? 'Schnellzugriff' : 'Quick links'}">
        <a href="${bwhEsc(bwhHref(d.storeHref))}" data-bwh-section="hero-quick" data-bwh-item="store">${de ? 'Zum Store' : 'Store'} ${bwhIcon('out')}</a>
        <a href="${bwhEsc(bwhHref(d.walk.datesHref))}" data-bwh-section="hero-quick" data-bwh-item="walk-dates" data-bwh-dates aria-haspopup="dialog"${de ? ' hreflang="en"' : ''}>${bwhIcon('calendar')}${de ? 'Tourtermine · 15 €' : 'Walk dates · €15'}</a>
      </nav>
      <div class="bwh-slider__track" aria-live="off">${slides.map(slide).join('')}
      </div>
      <div class="bwh-slider__controls">
        <div class="bwh-slider__nav" role="group" aria-label="${de ? 'Folie auswählen' : 'Choose a slide'}">${slides.map((s, i) => `<button type="button" class="bwh-slider__pill" data-bwh-go="${i}" aria-current="${i === 0 ? 'true' : 'false'}" aria-label="${bwhEsc(s.label)}, ${de ? 'Folie' : 'slide'} ${i + 1} ${de ? 'von' : 'of'} ${n}"><span class="bwh-slider__label">${bwhEsc(s.label)}</span><span class="bwh-slider__bar" aria-hidden="true"></span></button>`).join('')}</div>
        <div class="bwh-slider__buttons">
          <button type="button" class="bwh-slider__btn" data-bwh-step="-1" aria-label="${de ? 'Vorherige Folie' : 'Previous slide'}">${BWH_CHEVRON('prev')}</button>
          <button type="button" class="bwh-slider__btn bwh-slider__toggle" data-bwh-toggle="play" aria-label="${de ? 'Folien abspielen' : 'Play slides'}"><span class="bwh-slider__pause" aria-hidden="true"></span></button>
          <button type="button" class="bwh-slider__btn" data-bwh-step="1" aria-label="${de ? 'Nächste Folie' : 'Next slide'}">${BWH_CHEVRON('next')}</button>
        </div>
      </div>
    </section>`;
  }

  function bwhReel(r, i) {
    const product = bwhHref(r.productHref);
    return `
        <article class="bwh-reel bwh-lift">
          <a class="bwh-reel__link" href="#bwh-reels" role="button" aria-label="Play the reel: ${bwhEsc(r.title)}" data-bwh-reel="${i}" data-bwh-section="reels" data-bwh-item="${bwhEsc(r.title)}" data-bwh-position="${i + 1}">
            <img src="${bwhEsc(bwhSrc(r.img))}" alt="" width="448" height="720" loading="lazy" decoding="async">
            <span class="bwh-len">${BWH_PLAY}${bwhEsc(r.len)}</span>
          </a>
          <span class="bwh-reel__title">${bwhEsc(r.title)}</span>
          <a class="bwh-reel__product" href="${bwhEsc(product)}" data-bwh-section="reels" data-bwh-item="${bwhEsc(r.productLabel)}" data-bwh-position="${i + 1}"${bwhGiftActive() ? ' data-bwh-gift-price' : ''}><span>${bwhEsc(bwhReelLabel(r))}</span><span aria-hidden="true">→</span></a>
        </article>`;
  }

  // A fixed link outside the rotating slides. The book and its sample pages are in English.
  function bwhBook(d) {
    const book = d.book;
    if (!book) return '';
    const de = bwhGerman();
    const intro = de
      ? 'Vergleiche die Einzugskosten, bereite dich auf die Anmeldung vor und such dir einen von 16 Spaziergängen mit Karte aus. Als PDF, EPUB, KEPUB und AZW3.'
      : 'Compare move-in costs, prepare for your Anmeldung and choose from 16 mapped walks around Berlin. Includes PDF, EPUB, KEPUB and AZW3.';
    return `
    <section class="bwh-band bwh-book" id="bwh-book" aria-labelledby="bwh-book-title" lang="${de ? 'de' : 'en'}">
      <a class="bwh-book__link" href="${bwhEsc(bwhHref(book.href))}" data-bwh-section="book" data-bwh-item="berlin-now-that-you-live-here">
        <img src="${bwhEsc(bwhSrc(book.img))}" width="416" height="624" loading="lazy" decoding="async" alt="">
        <div class="bwh-book__copy">
          <span class="bwh-eyebrow">${de ? 'MEIN BUCH · AUF ENGLISCH' : 'MY BOOK · IN ENGLISH'}</span>
          <h2 id="bwh-book-title" lang="en">${bwhEsc(book.title)}</h2>
          <p>${bwhEsc(intro)}</p>
        </div>
        <span class="bwh-book__action">
          <span class="bwh-btn bwh-btn--green">${de ? 'Blick ins Buch' : 'Look inside'} ${bwhIcon('arrow')}</span>
          <span>${de ? '240 Seiten' : '240 pages'} · ${bwhEsc(bwhMoney(book.price))}</span>
        </span>
      </a>
    </section>`;
  }

  function bwhReels(d) {
    return `
    <section class="bwh-band bwh-reels" id="bwh-reels" aria-labelledby="bwh-reels-title">
      <div class="bwh-head">
        <div class="bwh-head__copy">
          <div class="bwh-row-top">
            <span class="bwh-eyebrow">FROM MY REELS</span>
            <div class="bwh-rail">
              <button type="button" class="bwh-round" data-bwh-rail="-1" aria-label="Previous stories">${bwhIcon('prev')}</button>
              <button type="button" class="bwh-round" data-bwh-rail="1" aria-label="Next stories">${bwhIcon('next')}</button>
            </div>
          </div>
          <h2 class="bwh-h2" id="bwh-reels-title">Watch the story, then take it home.</h2>
        </div>
      </div>
      <div class="bwh-row bwh-row--reels" data-bwh-row="reels">${d.reels.map(bwhReel).join('')}</div>
      <div class="bwh-bar bwh-narrow" aria-hidden="true"><span class="bwh-bar__fill"></span></div>
      <dialog class="bwh-player" aria-label="Reel player">
        <div class="bwh-player__box">
          <button class="bwh-player__close" type="button" aria-label="Close the reel">×</button>
          <video class="bwh-player__video" playsinline controls preload="none"></video>
          <p class="bwh-player__title"></p>
          <div class="bwh-player__actions">
            <a class="bwh-player__product" href="#" data-bwh-section="reel-player"></a>
            <button class="bwh-player__next" type="button">Next reel →</button>
          </div>
        </div>
      </dialog>
    </section>`;
  }

  function bwhPoster(p, i) {
    const de = bwhGerman();
    const format = (digital) => {
      const price = digital ? bwhMoney(p.digitalPrice) : bwhMoney(Number(p.price.replace(/[^0-9.]/g, '')));
      const label = digital ? 'Download' : de ? 'Druck ab' : 'Print from';
      return `<a class="bwh-format" data-bwh-section="posters" data-bwh-item="${bwhEsc(p.name)}-${digital ? 'file' : 'print'}" data-bwh-position="${i + 1}"
        href="${bwhEsc(bwhHref(digital ? p.digitalHref : p.href))}" aria-haspopup="dialog" data-bwh-poster="${i}" data-bwh-file="${digital}"
        aria-label="${bwhEsc(p.name)} · ${label} ${price}">${bwhIcon(digital ? 'file' : 'frame')}${label} ${price}</a>`;
    };
    return `
        <article class="bwh-poster">
          <a class="bwh-picture bwh-lift" href="${bwhEsc(bwhHref(p.href))}" data-bwh-section="posters" data-bwh-item="${bwhEsc(p.name)}" data-bwh-position="${i + 1}" data-bwh-poster="${i}" aria-haspopup="dialog">
            <img src="${bwhEsc(bwhSrc(p.img))}" alt="${bwhEsc(p.alt)}" width="460" height="575" loading="lazy" decoding="async">
            <span class="bwh-poster__name">${bwhEsc(p.name)}</span>
          </a>
          ${format(false)}${format(true)}
        </article>`;
  }

  function bwhPosters(d) {
    const de = bwhGerman();
    const all = bwhEsc(bwhHref(d.postersAllHref));
    const browse = de ? 'Poster entdecken' : 'Browse posters';
    return `
    <section class="bwh-band bwh-posters" id="bwh-posters" aria-labelledby="bwh-posters-title"${de ? ' lang="de"' : ''}>
      <div class="bwh-head">
        <div class="bwh-head__copy">
          <div class="bwh-row-top">
            <span class="bwh-eyebrow">${de ? 'POSTER' : 'POSTERS'}</span>
          </div>
          <h2 class="bwh-h2 bwh-h2--green" id="bwh-posters-title">${de ? 'Berlin für deine Wand' : 'Berlin on your wall'}</h2>
          <p class="bwh-lead">${de ? 'Als gedrucktes Poster oder als Datei zum Selberdrucken.' : 'Get a print in the post or download the file and print it yourself.'}</p>
        </div>
        <a class="bwh-head-link" href="${all}" data-bwh-section="posters" data-bwh-item="see-all-posters">${browse} →</a>
      </div>
      <div class="bwh-row bwh-row--posters" data-bwh-row="posters">
        ${d.posters.map(bwhPoster).join('')}
      </div>
      <div class="bwh-bar bwh-narrow" aria-hidden="true"><span class="bwh-bar__fill"></span></div>
    </section>`;
  }

  function bwhDoor(x, i) {
    return `
        <a class="bwh-door bwh-lift" href="${bwhEsc(bwhHref(x.href))}" data-bwh-section="shop" data-bwh-item="${bwhEsc(x.name)}" data-bwh-position="${i + 1}">
          <img src="${bwhEsc(bwhSrc(x.img))}" alt="" width="600" height="420" loading="lazy" decoding="async">
          <span class="bwh-door__name">${bwhEsc(x.name)}${bwhIcon('arrow')}</span>
          <span class="bwh-door__line">${bwhEsc(x.line)}</span>
        </a>`;
  }

  // Dein Berlin 2027 feature (13 Nov 2026, Yusuf: "ana sayfa?"): a wide card outside .bwh-doors, so the Gift Week decoration that fills the doors
  // until 15 Nov 23:59 leaves it alone.
  function bwhCalFeature(x) {
    if (!x) return '';
    return `
      <a class="bwh-calfeature bwh-lift" href="${bwhEsc(bwhHref(x.href))}" data-bwh-section="shop" data-bwh-item="dein-berlin-2027-feature">
        <img src="${bwhEsc(bwhSrc(x.img))}" alt="${bwhEsc(x.alt)}" width="720" height="720" loading="lazy" decoding="async">
        <span class="bwh-calfeature__body">
          <span class="bwh-eyebrow">${bwhEsc(x.eyebrow)}</span>
          <span class="bwh-calfeature__name">${bwhEsc(x.name)}</span>
          <span class="bwh-calfeature__line">${bwhEsc(x.line)}</span>
          <span class="bwh-btn bwh-btn--green bwh-calfeature__cta">${bwhEsc(x.cta)} →</span>
        </span>
      </a>`;
  }

  function bwhClothingFeature(x) {
    if (!x) return '';
    const de = bwhGerman();
    return `<a class="bwh-clothingfeature bwh-lift" href="https://www.walkofberlin.com/${de?'de/':''}category/berlin-t-shirts" data-bwh-section="shop" data-bwh-item="clothing-feature">
      <img src="${bwhEsc(bwhSrc(x.img))}" alt="${bwhEsc(x.alt)}" width="1600" height="1066" loading="lazy" decoding="async">
      <span class="bwh-clothingfeature__body"><span class="bwh-eyebrow">${de?'Kleidung':'Clothing'}</span><span class="bwh-calfeature__name">${de?'Berlin-T-Shirts':'Berlin T-shirts'}</span><span class="bwh-calfeature__line">${de?'Berliner Sprüche, Straßenszenen und ein bisschen Currywurst. Unisex-T-Shirts, auf Bestellung bedruckt.':'Berlin sayings, street scenes and a little Currywurst. Unisex T-shirts printed to order.'}</span><span class="bwh-btn bwh-btn--outline">${de?'T-Shirts entdecken':'Shop T-shirts'} →</span></span>
    </a>`;
  }

  function bwhShop(d) {
    return `
    <section class="bwh-band bwh-shop" id="bwh-shop" aria-labelledby="bwh-shop-title">
      <div class="bwh-head"><h2 class="bwh-h2 bwh-shop__title" id="bwh-shop-title">More from the store</h2>
        <a class="bwh-head-link" href="${bwhEsc(bwhHref(d.storeHref))}" data-bwh-section="shop" data-bwh-item="open-the-store">Open the store →</a>
      </div>
      ${bwhCalFeature(d.calFeature)}
      ${bwhClothingFeature(d.clothingFeature)}
      <div class="bwh-doors" id="bwh-personal">${d.doors.map(bwhDoor).join('')}</div>
    </section>`;
  }

  function bwhWalk(d) {
    const w = d.walk;
    return `
    <section class="bwh-band bwh-walk" id="bwh-walk" aria-labelledby="bwh-walk-title">
      <div class="bwh-tour">
        <img src="${bwhEsc(bwhSrc(w.img))}" alt="${bwhEsc(w.alt)}" width="1000" height="800" loading="lazy" decoding="async">
        <div class="bwh-tour-body">
          <span class="bwh-eyebrow">BERLIN THEN AND NOW · WALKING TOUR</span>
          <h2 class="bwh-h2 bwh-h2--green" id="bwh-walk-title">Walk Berlin with Yusuf</h2>
          <div class="bwh-facts"><span>${bwhIcon('globe')}English</span><span>${bwhIcon('clock')}2½ hours</span><span>${bwhIcon('guests')}Max 10</span></div>
          <p>From the World Clock to Hackescher Markt, I’ll show you an archive photo of each place as we stand there.</p>
          <div class="bwh-tour-actions">
            <a class="bwh-btn bwh-btn--yellow" data-bwh-dates href="${bwhEsc(bwhHref(w.datesHref))}" data-bwh-section="walk" data-bwh-item="see-walk-dates" aria-haspopup="dialog">${bwhIcon('calendar')}See available dates</a>
            <span><b>€${w.perPerson}</b> per person</span>
          </div>
          <div class="bwh-terms">${bwhIcon('check')}Free cancellation up to 24 hours before</div>
          <a class="bwh-head-link bwh-tour-more" href="https://www.walkofberlin.com/berlin-then-and-now" data-bwh-section="walk" data-bwh-item="about-the-walk">About the walk ${bwhIcon('arrow')}</a>
        </div>
      </div>
    </section>`;
  }

  function bwhLetter() {
    return `
    <section class="bwh-band bwh-weekly" id="bwh-letter" aria-labelledby="bwh-letter-title">
      <div class="bwh-letter">
        <div class="bwh-letter-intro">
          <span class="bwh-eyebrow bwh-letter__eyebrow">Walk of Berlin Weekly</span>
          <h2 class="bwh-h2 bwh-h2--light" id="bwh-letter-title">Berlin in your inbox every Monday.</h2>
          <p class="bwh-letter__lead">What’s changing in the city, places I’d visit this week and tips for getting around. In English, free.</p>
          <a class="bwh-sample-letter" data-bwh-section="weekly" data-bwh-item="sample" href="https://www.walkofberlin.com/weekly">Read a sample letter ${bwhIcon('arrow')}</a>
        </div>
        <form class="bwh-letter__form" novalidate>
          <label class="bwh-letter__label" for="bwh-letter-email">Your email</label>
          <input class="bwh-letter__input" id="bwh-letter-email" type="email" name="email" autocomplete="email" placeholder="you@example.com" aria-describedby="bwh-letter-hint" required>
          <label class="bwh-letter__consent">
            <input type="checkbox" name="consent" required>
            <span>${bwhEsc(BWH_LETTER.consentText)} <a href="https://www.walkofberlin.com/privacy-policy" target="_blank" rel="noopener">Privacy Policy</a></span>
          </label>
          <label class="bwh-hp" aria-hidden="true">Leave this empty<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
          <button class="bwh-letter__submit" type="submit">Send me the weekly letter</button>
          <small id="bwh-letter-hint">Confirm your email to join.</small>
          <p class="bwh-letter__msg" role="status" aria-live="polite"></p>
        </form>
      </div>
    </section>`;
  }

  function bwhPicks(list) {
    return list.map((b, i) => `
            <a class="bwh-pick" href="${bwhEsc(bwhHref(b.href))}" data-bwh-section="start" data-bwh-item="${bwhEsc(b.title)}" data-bwh-position="${i + 1}">
              <img src="${bwhEsc(bwhSrc(b.img))}" alt="" width="240" height="240" loading="lazy" decoding="async">
              <span class="bwh-pick__copy"><span class="bwh-pick__tag">${bwhEsc(b.tag)}</span><span class="bwh-pick__title">${bwhEsc(b.title)}</span></span>
              <span class="bwh-pick__arrow" aria-hidden="true">→</span>
            </a>`).join('');
  }

  function bwhTool(t, i) {
    return `
        <a class="bwh-guide-tool bwh-lift" href="${bwhEsc(bwhHref(t.href))}" data-bwh-section="tools" data-bwh-item="${bwhEsc(t.name)}" data-bwh-position="${i + 1}">
          <div>${t.img ? `<img src="${bwhEsc(bwhSrc(t.img))}" alt="" width="960" height="640" loading="lazy" decoding="async">` : ''}<span class="bwh-eyebrow">${bwhEsc(t.kind)}</span></div>
          <strong>${bwhEsc(t.name)} ${bwhIcon('arrow')}</strong>
          <span>${bwhEsc(t.line)}</span>
        </a>`;
  }

  function bwhTools(d) {
    return `
      <div class="bwh-tools" id="bwh-tools">
        <div class="bwh-head">
          <div class="bwh-head__copy">
            <span class="bwh-eyebrow">FREE TOOLS</span>
            <h3 class="bwh-h3" id="bwh-tools-title">Maps, finders and a game</h3>
          </div>
          <a class="bwh-head-link" href="${bwhEsc(bwhHref(d.toolsAllHref))}" data-bwh-section="tools" data-bwh-item="all-free-tools">All free tools →</a>
        </div>
        <div class="bwh-doors">${d.tools.map(bwhTool).join('')}</div>
      </div>`;
  }

  function bwhStart(d) {
    const blog = bwhEsc(bwhHref(d.blogHref));
    return `
    <section class="bwh-band bwh-start" id="bwh-start" aria-labelledby="bwh-start-title">
      <div class="bwh-start__head">
        <span class="bwh-eyebrow">START HERE</span>
        <h2 class="bwh-h2 bwh-h2--green" id="bwh-start-title">Three Berlin reads to start with.</h2>
      </div>
      <a class="bwh-head-link bwh-start__blog-top" href="${blog}" data-bwh-section="start" data-bwh-item="browse-the-blog">Browse the blog →</a>
      <div class="bwh-tabs bwh-phone" role="tablist" aria-label="Start here">
        <button class="bwh-tab" type="button" role="tab" id="bwh-tab-visit" aria-controls="bwh-panel-visit" aria-selected="true" tabindex="0" data-bwh-tab="visit">I’m visiting</button>
        <button class="bwh-tab" type="button" role="tab" id="bwh-tab-live" aria-controls="bwh-panel-live" aria-selected="false" tabindex="-1" data-bwh-tab="live">I live here</button>
      </div>
      <div class="bwh-panel" role="tabpanel" id="bwh-panel-visit" aria-labelledby="bwh-tab-visit" data-bwh-panel="visit">
        <h3 class="bwh-col-title bwh-tablet-up">I’m visiting</h3>
        <div class="bwh-picks">${bwhPicks(d.visit)}</div>
      </div>
      <div class="bwh-panel" role="tabpanel" id="bwh-panel-live" aria-labelledby="bwh-tab-live" data-bwh-panel="live" hidden>
        <h3 class="bwh-col-title bwh-tablet-up">I live here</h3>
        <div class="bwh-picks">${bwhPicks(d.live)}</div>
      </div>
      ${bwhTools(d)}
    </section>`;
  }

  // Image credits live in the site footer (Yusuf, 29 Oct 2026): the header script puts an "Image credits" item into the
  // footer's bottom row on "/" and fills it from window.__bwHomeCreditsHtml.
  function bwhCreditsHtml(d) {
    const list = Array.isArray(d.credits) ? d.credits : [];
    return list.map((c) => {
      const text = [c.what, c.creator, c.source, c.licence].filter(Boolean).map(bwhEsc).join('. ');
      const url = bwhExternal(c.url);
      return `<p>${text}.${url ? ` <a href="${bwhEsc(url)}" target="_blank" rel="noopener">Source</a>` : ''}</p>`;
    }).join('');
  }

  function bwhMarkup(d) {
    const languageNote = bwhGerman() ? '<p class="bwh-language-note" lang="de">Weitere Beiträge auf dieser Seite sind auf Englisch.</p>' : '';
    return [bwhGiftActive() ? bwhGiftHero(d) : bwhHero(d), bwhBook(d), languageNote, bwhReels(d), bwhWalk(d), bwhPosters(d), bwhShop(d), bwhLetter(), bwhStart(d),
      '<dialog class="bwh-modal" aria-labelledby="bwh-modal-title"></dialog>' ].join('\n');
  }

  // Match the native checkout's local Berlin start (YYYY-MM-DDTHH:mm) and 120-day horizon.
  // Never send a session ID, address or customer details through the hand-off URL.
  function bwhSlots(payload, now = Date.now()) {
    if (payload?.ok !== true || !Array.isArray(payload.slots)) throw Error('Availability unavailable');
    const slots = new Map();
    const local = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    });
    const berlin = ms => {
      const p = Object.fromEntries(local.formatToParts(ms).map(part => [part.type, part.value]));
      return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
    };
    for (const slot of payload.slots) {
      if (slot?.serviceId !== DATA.walk.serviceId || !Number.isInteger(slot.openSpots) ||
          slot.openSpots < 1 || slot.openSpots > 10 || !/^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/.test(slot.startDate)) continue;
      const ms = Date.parse(slot.startDate);
      if (!Number.isFinite(ms) || ms <= now) continue;
      const start = berlin(ms);
      const end = berlin(ms + 150 * 60000).slice(11);
      const places = Math.min(slot.openSpots, slots.get(start)?.places || 10);
      slots.set(start, { start, ms, day: start.slice(0, 10), time: start.slice(11), end, places });
    }
    return [...slots.values()].sort((a, b) => a.ms - b.ms);
  }

  function bwhCheckoutUrl(slot, guests) {
    if (!slot || slot.ms <= Date.now() || !Number.isInteger(guests) || guests < 1 || guests > slot.places) return '';
    const url = new URL(DATA.walk.datesHref);
    url.searchParams.set('start', slot.start);
    url.searchParams.set('guests', guests);
    const params = new URLSearchParams(location.search);
    for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
      const value = params.get(key);
      if (value && /^[\w .-]{1,100}$/.test(value)) url.searchParams.set(key, value);
    }
    if (params.get('bwqa') === '1') url.searchParams.set('bwqa', '1');
    return url.href;
  }

  // ---- element ----------------------------------------------------------------------------

  class BWHomeThenNowElement extends HTMLElement {
    connectedCallback() {
      if (!this._bwhReady) {
        this._bwhReady = true;
        this._bwhStarted = new Date().toISOString();
        this._bwhTab = 'visit';
        this._bwhObserver = null;
        this.dataset.bwhRelease = DATA.release || '';
        this.innerHTML = bwhMarkup(DATA);
        this._bwhRows = new Map();
        this.querySelectorAll('[data-bwh-row]').forEach((row) => {
          this._bwhRows.set(row, { seen: false, max: 0, sent: false });
        });
        this._bwhBind();
        this._bwhSliderInit();
        this._bwhPrepareStreet();
      }
      window.__bwHomeCreditsHtml = bwhCreditsHtml(DATA);
      this._bwhGiftStart();
      this._bwhMotion?.addEventListener?.('change', this._bwhReduce);
      this._bwhRail?.observe(this.querySelector('[data-bwh-row="reels"]'));
      this._bwhHeroObserver?.observe(this.querySelector('.bwh-slider'));
      this._bwhWatch();
      if (this._bwhSliderVis) document.addEventListener('visibilitychange', this._bwhSliderVis);
    }

    disconnectedCallback() {
      if (!this.isConnected && location.pathname !== '/') window.__bwHomeCreditsHtml = '';
      this._bwhGiftStop();
      this._bwhStop();
      this._bwhMotion?.removeEventListener?.('change', this._bwhReduce);
      this._bwhHeroObserver?.disconnect();
      this._bwhRail?.disconnect();
      this._bwhRequest?.abort();
      this.querySelector('.bwh-modal[open]')?.close();
      if (this._bwhSliderVis) document.removeEventListener('visibilitychange', this._bwhSliderVis);
    }

    // ---- the 1928 page, ready before the tap ------------------------------------------------
    // 24 Dec 2026 (Yusuf: the 1928 page opened late from here): the shop server builds that page for about 2 s when nobody asked for it in the last two to four minutes.
    // One header-only request (no page data, nothing counted) once the homepage is at rest, and again when a finger or pointer reaches the link later: the tap then gets the ready copy in about 0.2 s.
    _bwhPrepareStreet() {
      const street = (node) => node?.closest?.('a[href*="/product-page/your-berlin-street-in-1928-personalised"]');
      let last = -Infinity;
      const prepare = (link) => {
        if (!link || document.visibilityState !== 'visible' || performance.now() - last < 100000) return;
        const url = new URL(link.href, location.href);
        if (url.origin !== location.origin) return;
        last = performance.now(); url.hash = '';
        try { fetch(url.href, { method: 'HEAD', credentials: 'same-origin', priority: 'low' }).catch(() => {}); } catch { /* an old browser: the page opens as before */ }
      };
      const first = () => setTimeout(() => prepare(street(this.querySelector('a[href*="/product-page/your-berlin-street-in-1928-personalised"]'))), 1200);
      if (document.readyState === 'complete') first(); else window.addEventListener('load', first, { once: true });
      for (const type of ['pointerover', 'touchstart']) this.addEventListener(type, (event) => prepare(street(event.target)), { passive: true });
    }

    // ---- hero slider ----------------------------------------------------------------------
    // Rotation requires an explicit start. A manual selection stops it, including swipe and keyboard.
    _bwhSliderInit() {
      if (this._bwhSlider || !this.querySelector('.bwh-slider')) return;
      const st = this._bwhSlider = { index: 0, playing: false, outside: false, swipe: null, swiped: 0 };
      const inSlider = (node) => !!(node && node.closest && node.closest('.bwh-slider') && this.contains(node));
      this.addEventListener('click', (event) => {
        if (Date.now() - st.swiped < 400 && inSlider(event.target)) { event.preventDefault(); event.stopPropagation(); return; }
        const t = event.target.closest ? event.target.closest('[data-bwh-go],[data-bwh-step],[data-bwh-toggle]') : null;
        if (!t || !inSlider(t)) return;
        if (t.hasAttribute('data-bwh-toggle')) { st.playing = !st.playing; this._bwhSliderSync(); return; }
        const n = this.querySelectorAll('.bwh-slide').length;
        const to = t.hasAttribute('data-bwh-go') ? Number(t.dataset.bwhGo) : (st.index + Number(t.dataset.bwhStep) + n) % n;
        this._bwhSliderGo(to);
        const target = this.querySelectorAll('.bwh-slide')[to];
        bwhTrack('bw_home_tn_click', { section: 'hero-slider', item: 'go-' + ((target && target.dataset.bwhKey) || to), position: to + 1 });
      }, true);
      this.addEventListener('keydown', (event) => {
        const pill = event.target.closest ? event.target.closest('[data-bwh-go]') : null;
        if (!pill || !inSlider(pill)) return;
        const pills = Array.from(this.querySelectorAll('[data-bwh-go]'));
        let i = pills.indexOf(pill);
        if (event.key === 'ArrowRight') i = (i + 1) % pills.length;
        else if (event.key === 'ArrowLeft') i = (i - 1 + pills.length) % pills.length;
        else if (event.key === 'Home') i = 0;
        else if (event.key === 'End') i = pills.length - 1;
        else return;
        event.preventDefault();
        this._bwhSliderGo(i);
        pills[i].focus();
      });
      this.addEventListener('focusin', (event) => {
        if (inSlider(event.target) && !event.target.closest('[data-bwh-toggle]') && event.target.matches(':focus-visible')) {
          st.playing = false;
          this._bwhSliderSync();
        }
      });
      const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
      this._bwhMotion = motion;
      this._bwhReduce = () => { st.playing = false; this._bwhSliderSync(); };
      if ('IntersectionObserver' in window) {
        this._bwhHeroObserver = new IntersectionObserver(([entry]) => {
          st.outside = !entry.isIntersecting;
          this._bwhSliderSync();
        });
      }
      this.addEventListener('animationend', (event) => {
        if (!event.target.classList || !event.target.classList.contains('bwh-slider__bar') || !inSlider(event.target)) return;
        if (st.playing && event.target.closest('[aria-current="true"]')) this._bwhSliderGo(st.index + 1, true);
      });
      this.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'mouse' || !(event.target.closest && event.target.closest('.bwh-slider__track')) || !inSlider(event.target)) return;
        st.swipe = { x: event.clientX, y: event.clientY };
      }, { passive: true });
      this.addEventListener('pointerup', (event) => {
        const s0 = st.swipe; st.swipe = null;
        if (!s0) return;
        const dx = event.clientX - s0.x, dy = event.clientY - s0.y;
        if (Math.abs(dx) < 48 || Math.abs(dx) < 1.3 * Math.abs(dy)) return;
        st.swiped = Date.now();
        this._bwhSliderGo(st.index + (dx < 0 ? 1 : -1));
      });
      this.addEventListener('pointercancel', () => { st.swipe = null; });
      this._bwhSliderVis = () => this._bwhSliderSync();
      document.addEventListener('visibilitychange', this._bwhSliderVis);
      const later = () => setTimeout(() => this._bwhSliderHydrateAll(), 800);
      if (document.readyState === 'complete') later(); else window.addEventListener('load', later, { once: true });
      this._bwhSliderSync();
    }

    _bwhSliderHydrate(slide) {
      if (!slide) return;
      slide.querySelectorAll('img[data-bwh-src]').forEach((img) => { img.src = img.dataset.bwhSrc; img.removeAttribute('data-bwh-src'); });
    }

    _bwhSliderHydrateAll() { this.querySelectorAll('.bwh-slide').forEach((slide) => this._bwhSliderHydrate(slide)); }

    _bwhSliderGo(to, automatic = false) {
      if (!automatic && this._bwhSlider) this._bwhSlider.playing = false;
      const slides = Array.from(this.querySelectorAll('.bwh-slide'));
      if (!slides.length || !this._bwhSlider) return;
      const i = ((to % slides.length) + slides.length) % slides.length;
      this._bwhSliderHydrate(slides[i]);
      this._bwhSliderHydrate(slides[(i + 1) % slides.length]);
      // A departing slide is still painted while it fades. Only the new slide may receive input.
      slides.forEach((slide, k) => {
        slide.toggleAttribute('inert', k !== i);
        if (k === i) slide.removeAttribute('aria-hidden');
        else slide.setAttribute('aria-hidden', 'true');
        slide.setAttribute('data-bwh-current', k === i ? 'true' : 'false');
      });
      this.querySelectorAll('.bwh-slider__pill').forEach((pill, k) => pill.setAttribute('aria-current', k === i ? 'true' : 'false'));
      const nav = this.querySelector('.bwh-slider__nav'), pill = nav && nav.querySelector('[aria-current="true"]');
      if (nav && pill && nav.scrollWidth > nav.clientWidth) {
        const left = pill.offsetLeft - nav.offsetLeft, right = left + pill.offsetWidth;
        if (left < nav.scrollLeft || right > nav.scrollLeft + nav.clientWidth) nav.scrollTo({ left: Math.max(0, left - 16), behavior: bwhMatch('(prefers-reduced-motion: reduce)') ? 'auto' : 'smooth' });
      }
      this._bwhSlider.index = i;
      this._bwhSliderSync();
    }

    _bwhSliderSync() {
      const section = this.querySelector('.bwh-slider'), st = this._bwhSlider;
      if (!section || !st) return;
      section.toggleAttribute('data-bwh-playing', st.playing);
      section.toggleAttribute('data-bwh-paused', st.playing && (st.outside || document.hidden));
      const toggle = section.querySelector('[data-bwh-toggle]');
      if (toggle) { toggle.setAttribute('aria-label', bwhGerman() ? (st.playing ? 'Folien anhalten' : 'Folien abspielen') : (st.playing ? 'Pause slides' : 'Play slides')); toggle.setAttribute('data-bwh-toggle', st.playing ? 'pause' : 'play'); }
      const track = section.querySelector('.bwh-slider__track');
      if (track) track.setAttribute('aria-live', st.playing ? 'off' : 'polite');
    }

    _bwhGiftStart() {
      this._bwhGiftStop();
      this._bwhGiftWake = () => this._bwhGiftTick();
      document.addEventListener('visibilitychange', this._bwhGiftWake);
      window.addEventListener('pageshow', this._bwhGiftWake);
      this._bwhGiftTick();
    }

    _bwhGiftStop() {
      clearTimeout(this._bwhGiftTimer);
      document.removeEventListener('visibilitychange', this._bwhGiftWake);
      window.removeEventListener('pageshow', this._bwhGiftWake);
    }

    _bwhGiftTick() {
      clearTimeout(this._bwhGiftTimer);
      if (!this.isConnected) return;
      const now = Date.now(), active = bwhGiftActive(now), bw = !!DATA.blackWeek && bwhBlackWeekActive(now);
      const hero = this.querySelector('#bwh-top');
      if (hero && (hero.classList.contains('bwh-gw') !== active || (!active && hero.hasAttribute('data-bwh-bw') !== bw))) {
        const restoreFocus = hero.contains(document.activeElement);
        // Only the first band changes. Preserve every other node and listener.
        hero.outerHTML = active ? bwhGiftHero(DATA) : bwhHero(DATA);
        if (this._bwhSlider) { this._bwhSlider.index = 0; this._bwhSliderHydrateAll(); this._bwhSliderSync(); }
        if (restoreFocus) this.querySelector('#bwh-top a')?.focus({preventScroll:true});
      }
      this._bwhGiftPrices(active);
      if (active) {
        const time = bwhGiftTime();
        this.querySelectorAll('[data-bwh-gw]').forEach(tile => {
          const value = time[tile.dataset.bwhGw];
          if (tile.textContent !== value) tile.textContent = value;
        });
      }
      const edges = [BWH_GW_START, BWH_GW_END];
      if (DATA.blackWeek) edges.push(Date.parse(DATA.blackWeek.from), Date.parse(DATA.blackWeek.until));
      const boundary = edges.filter(t => t > now).sort((a, b) => a - b)[0];
      // No timer after expiry. Reconnection/pageshow still recheck the clock. Only the Gift Week countdown needs the 30 s cadence.
      if (boundary) this._bwhGiftTimer = setTimeout(() => this._bwhGiftTick(), active ? Math.min(30000, boundary - now) : Math.min(boundary - now, 2147000000));
    }

    _bwhGiftPrices(active) {
      this.querySelectorAll('.bwh-reel__product').forEach((link, i) => {
        const text = bwhReelLabel(DATA.reels[i], active);
        link.toggleAttribute('data-bwh-gift-price', active);
        if (link.firstElementChild.textContent !== text) link.firstElementChild.textContent = text;
      });
      this.querySelectorAll('.bwh-poster__price').forEach((label, i) => {
        const text = bwhPosterPrice(DATA.posters[i], active);
        if (label.textContent !== text) label.textContent = text;
      });
      const dialog = this.querySelector('.bwh-player');
      if (dialog && DATA.reels[this._bwhReelIndex]) {
        const label = dialog.querySelector('.bwh-player__product');
        const text = `${bwhReelLabel(DATA.reels[this._bwhReelIndex], active)} →`;
        if (label.textContent !== text) label.textContent = text;
      }
    }

    // The Wix adapter owns the header portals. Keep their home destinations with the page data.
    get homeNavigation() {
      const de = bwhGerman();
      const personalPrints = [de ? 'Personalisierte Drucke' : 'Personalised', bwhHref('https://www.walkofberlin.com/category/personalised-berlin-prints')];
      const groups = {
        walk: [
          [de ? 'Berlin Then and Now · Termine & Tickets · 15 €' : 'Berlin Then and Now · Dates & tickets · €15', DATA.walk.datesHref],
          [de ? 'Über die Tour' : 'About the walk', '#bwh-walk'],
          [de ? 'Alle Touren' : 'All tours','/all-tours'], [de ? 'Private Touren' : 'Private tours','/private-tour'],
          [de ? 'Virtuelle Touren' : 'Virtual tours','/virtual-walking-tours'],[de ? 'Treffpunkt' : 'Meeting point','/meeting-point'],
          [de ? 'Die Route' : 'The route','/berlin-walking-tour-route'],[de ? 'Über Yusuf' : 'Meet Yusuf','/the-guide'],
          [de ? 'Bewertungen' : 'Reviews','/reviews']
        ]
      };
      if (!de) Object.assign(groups, {
        shop: [
          // The five shops of the store (26 Dec 2026), in the order of the store's own menu.
          ['Posters',DATA.postersAllHref], personalPrints, ['Clothing','/category/berlin-clothing'],
          ['Souvenirs','/category/berlin-souvenirs'], ['Digital','/category/digital-downloads'],
          ['Books & Guides','/category/all-products?tab=guides'], ['Gifts & vouchers','/category/berlin-gifts'], ['All products',DATA.storeHref]
        ],
        blog: [
          ['Start here','#bwh-start'], ['Tourist tips','/blog/categories/tourist-tips'], ['Living in Berlin','/blog/categories/living-in-berlin'],
          ['Berlin history','/blog/categories/berlin-history'], ['The weekly letter','#bwh-letter'], ['All posts',DATA.blogHref]
        ],
        tools: [...DATA.tools.map(t => [t.name,bwhHref(t.href)]), ['All free tools',DATA.toolsAllHref]]
      });
      return {groups, de, personalPrints, url: DATA.walk.datesHref};
    }

    showWalkDates(trigger, section, afterClose) {
      this._bwhAfterClose = afterClose;
      this._bwhRestore = trigger;
      bwhTrack('bw_home_tn_click', {section,item:'walk-dates'});
      this._bwhDates();
    }

    // Preserve native exits and restore focus to the actionable opener.
    _bwhDialog(content, initial) {
      const dialog = this.querySelector('.bwh-modal');
      if (this._bwhSlider) {
        this._bwhSlider.playing = false;
        this._bwhSliderSync();
      }
      dialog.innerHTML = `<button type="button" class="bwh-round bwh-x" aria-label="Close" data-bwh-close>${bwhIcon('close')}</button>${content}`;
      dialog.toggleAttribute('data-bwh-wide', !!dialog.querySelector('.bwh-product'));
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      const focus = (initial && dialog.querySelector(initial)) || dialog.querySelector('#bwh-modal-title');
      focus?.focus({preventScroll: true});
      return dialog;
    }

    _bwhProduct(i, sample, file, switching = false) {
      const p = (sample ? DATA.doors : DATA.posters)[i];
      const de = bwhGerman();
      const tree = i === 1;
      const target = bwhHref(!sample && file ? p.digitalHref : p.href);
      const img = sample && tree ? 'assets/slide-tree-room.webp' : p.img;
      const print = sample ? bwhMoney(tree ? DATA.hero.treeFrom : DATA.hero.printFrom) : bwhMoney(Number(p.price.replace(/[^0-9.]/g, '')));
      const note = de ? 'Kostenlose Vorschau · Beispiel' : 'Free preview · Example';
      const about = tree
        ? (de ? 'Wähle ein Geburtsjahr und füge einen Namen hinzu. Du siehst einen Berliner Baum aus diesem Jahr.' : 'See a tree planted the year you were born. Choose a year and add a name to personalise your print.')
        : (de ? 'Suche deine Berliner Straße und sieh sie von oben, 1928 und heute auf einem Druck.' : 'Search for a Berlin street to see it from the air in 1928 and today, together on one print.');
      const format = de ? (tree ? 'Gerahmter Druck ab' : 'Personalisierter Druck ab') : (tree ? 'Framed print from' : 'Personalised print from');
      const action = sample
        ? (de ? (tree ? 'Jahr ausprobieren' : 'Adresse ausprobieren') : (tree ? 'Try your birth year' : 'Try your address'))
        : (de ? (file ? 'Zur Datei' : 'Zum Poster') : (file ? 'View digital file' : 'View printed poster'));
      const label = sample && de ? (tree ? 'Dein Berliner Baum' : 'Deine Straße 1928') : p.name;
      const text = file
        ? (de ? 'Nach dem Kauf kannst du die Datei herunterladen und selbst drucken.' : 'Download a file after payment and print it yourself.')
        : (de ? 'Wähle Papier und Größe für die Lieferung zu dir nach Hause.' : 'Choose paper and size for a print delivered to your door.');
      const dialog = this._bwhDialog(`<div class="bwh-product"${de ? ' lang="de"' : ''}>
        <div><img src="${bwhEsc(bwhSrc(img))}" alt="${bwhEsc(p.alt || label)}" width="600" height="750" loading="lazy" decoding="async"></div>
        <div><span class="bwh-eyebrow">${sample ? note : de ? 'Berlin für deine Wand' : 'Berlin on your wall'}</span>
          <h2 tabindex="-1" id="bwh-modal-title">${bwhEsc(label)}</h2>
          ${sample ? `<p>${about}</p><strong>${format} ${print}</strong>` :
            `<div class="bwh-options" role="group" aria-label="${de ? 'Format wählen' : 'Choose a format'}">
              <button type="button" data-bwh-mode="print" aria-pressed="${!file}">${bwhIcon('frame')}${de ? 'Poster' : 'Printed poster'}<b>${de ? 'Ab' : 'From'} ${print}</b></button>
              <button type="button" data-bwh-mode="file" aria-pressed="${file}">${bwhIcon('file')}${de ? 'Datei' : 'Digital file'}<b>${bwhMoney(p.digitalPrice)}</b></button>
            </div><p aria-live="polite">${text}</p>`}
          <a class="bwh-btn bwh-btn--yellow" href="${bwhEsc(target)}" data-bwh-section="${sample ? 'preview' : 'posters'}" data-bwh-item="${bwhEsc(p.name)}-${file ? 'file' : 'print'}">${action}${bwhIcon('out')}</a>
          ${!sample && !file ? `<small>${de ? 'Rahmen nur zur Illustration.' : 'Frame shown for styling.'}</small>` : ''}
        </div></div>`, switching ? `[data-bwh-mode="${file ? 'file' : 'print'}"]` : '');
      dialog.querySelectorAll('[data-bwh-mode]').forEach(button => {
        button.onclick = () => this._bwhProduct(i, false, button.dataset.bwhMode === 'file', true);
      });
    }

    async _bwhDates() {
      const title = '<span class="bwh-eyebrow">Berlin then and now</span><h2 tabindex="-1" id="bwh-modal-title">Choose a walk date</h2>';
      const { datesHref, serviceId } = DATA.walk;
      const direct = `<a class="bwh-btn bwh-btn--yellow" href="${bwhEsc(bwhHref(datesHref))}" data-bwh-section="walk" data-bwh-item="open-booking">Open booking page ${bwhIcon('arrow')}</a>`;
      const state = message => this._bwhDialog(`<div class="bwh-booking">${title}<p class="bwh-status" role="status">${message}</p>${direct}</div>`);
      this._bwhRequest?.abort();
      const request = this._bwhRequest = new AbortController();
      const dialog = state('Checking available dates…');
      const timer = setTimeout(() => request.abort(), 9000);
      try {
        const response = await fetch(`https://app.berlinwalk.com/api/booking-calendar-availability?serviceId=${serviceId}&days=120&guests=1`,
          {credentials: 'omit', cache: 'no-store', signal: request.signal});
        if (!response.ok) throw Error('Availability offline');
        const slots = bwhSlots(await response.json());
        if (!dialog.open || request !== this._bwhRequest) return;
        if (!slots.length) return state('No open dates found. Check the booking page for updates.');
        this._bwhCalendar({slots, month: slots[0].day.slice(0,7), selected: null, guests: 1});
      } catch {
        if (dialog.open && request === this._bwhRequest) state('I couldn’t load the calendar. You can check dates on the booking page.');
      } finally {
        clearTimeout(timer);
        if (request === this._bwhRequest) this._bwhRequest = null;
      }
    }

    _bwhCalendar(state, focus) {
      const { slots, month } = state;
      const months = [...new Set(slots.map(s => s.day.slice(0, 7)))];
      const monthIndex = months.indexOf(month);
      const current = slots.filter(s => s.day.startsWith(month));
      const days = [...new Set(current.map(s => s.day))];
      const times = [...new Set(current.map(s => s.time))];
      const date = (key, options) => new Date(key + 'T12:00Z').toLocaleDateString('en-GB', {timeZone: 'Europe/Berlin', ...options});
      const full = key => date(key, {weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'});
      const monthLabel = date(month + '-01', {month: 'long', year: 'numeric'});
      const [year, m] = month.split('-').map(Number);
      const offset = (new Date(Date.UTC(year, m - 1, 1)).getUTCDay() + 6) % 7;
      const length = new Date(Date.UTC(year, m, 0)).getUTCDate();
      const first = Math.floor((offset + Number(days[0].slice(8)) - 1) / 7) * 7;
      const last = Math.ceil((offset + Number(days[days.length - 1].slice(8))) / 7) * 7;
      const cells = [];
      for (let i = first; i < last; i++) {
        const n = i - offset + 1;
        const day = month + '-' + String(n).padStart(2, '0');
        const available = current.filter(s => s.day === day);
        const label = !available.length ? '' : available.length === 1 ? full(day) + ' at ' + available[0].time : full(day);
        cells.push(available.length
          ? `<button type="button" data-bwh-day="${day}" aria-pressed="false" aria-label="${label}">${n}</button>`
          : `<span class="bwh-off">${n > 0 && n <= length ? n : ''}</span>`);
      }
      const page = (step, name) => months.length > 1 ? `<button type="button" class="bwh-round" data-bwh-month="${step}" aria-label="${name} available month"${months[monthIndex + step] ? '' : ' disabled'}>${bwhIcon(step < 0 ? 'prev' : 'next')}</button>` : '';
      const each = DATA.walk.perPerson;
      const total = () => '€' + each * state.guests;
      const people = () => state.guests + (state.guests === 1 ? ' guest' : ' guests');
      const terms = `<div class="bwh-terms">${bwhIcon('check')}Free cancellation up to 24 hours before</div>`;
      const dialog = this._bwhDialog(`<div class="bwh-booking">
        <span class="bwh-eyebrow">Berlin then and now</span><h2 tabindex="-1" id="bwh-modal-title">Choose a walk date</h2>
        <div class="bwh-fee">€${each} per person · English · 2½ hours · Max&nbsp;10</div>
        <div class="bwh-cal">
          <div class="bwh-month">${page(-1, 'Previous')}<b aria-live="polite">${monthLabel}</b>${page(1, 'Next')}</div>
          <div class="bwh-weeks">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(s => `<span>${s}</span>`).join('')}${cells.join('')}</div>
          <div class="bwh-sessions"></div>
          <p class="bwh-times">${bwhIcon('clock')}<span></span></p>
        </div>
        <div class="bwh-guestrow"><b>Guests</b><div>
          <button type="button" class="bwh-round" data-bwh-guest="-1" aria-label="Remove guest">${bwhIcon('less')}</button>
          <strong aria-live="polite"></strong>
          <button type="button" class="bwh-round" data-bwh-guest="1" aria-label="Add guest">${bwhIcon('more')}</button>
        </div></div>
        <div class="bwh-selection" aria-live="polite"></div>
        <button type="button" disabled class="bwh-btn bwh-btn--yellow" data-bwh-review>Review walk ${bwhIcon('arrow')}</button>
        ${terms}
        <details><summary>3 digital gifts included with your walk</summary><p>You get the Berlin Landmarks PDF after payment. The Berlin Wall audio walk and Then and Now photo book follow after you attend.</p></details>
      </div>`, focus);
      const find = selector => dialog.querySelector(selector);
      const eachButton = (selector, fn) => dialog.querySelectorAll(selector).forEach(fn);
      const review = find('[data-bwh-review]');
      const sync = () => {
        const { guests, selected } = state;
        const chosen = state.day || selected?.day;
        const fits = s => s.places >= guests && s.ms > Date.now();
        eachButton('[data-bwh-day]', button => {
          button.disabled = !current.some(s => s.day === button.dataset.bwhDay && fits(s));
          button.setAttribute('aria-pressed', String(chosen === button.dataset.bwhDay));
        });
        eachButton('[data-bwh-time]', button => {
          button.disabled = !current.some(s => s.start === button.dataset.bwhTime && fits(s));
          button.setAttribute('aria-pressed', String(selected?.start === button.dataset.bwhTime));
        });
        const time = selected || (times.length === 1 ? current[0] : null);
        find('.bwh-times span').textContent = (time ? time.time + ' – ' + time.end : 'Choose a time') + ' · Berlin time · World Clock, Alexanderplatz';
        find('.bwh-guestrow strong').textContent = guests;
        find('[data-bwh-guest="-1"]').disabled = guests <= 1;
        find('[data-bwh-guest="1"]').disabled = guests >= (selected?.places || 10);
        const hint = selected ? date(selected.day, {weekday:'short', day:'numeric', month:'short'}) + ' · ' + people() :
          !current.some(fits) ? 'Try another month or fewer guests' : chosen ? 'Choose a time' : 'Pick a date in green';
        find('.bwh-selection').innerHTML = `<span>${hint}</span><b>${total()}</b>`;
        review.disabled = !selected || !fits(selected);
      };
      const chooseDay = day => {
        state.day = day;
        const options = current.filter(s => s.day === day);
        state.selected = options.length === 1 ? options[0] : options.find(s => s === state.selected) || null;
        find('.bwh-sessions').innerHTML = options.length < 2 ? '' : options.map(s => `<button type="button" data-bwh-time="${s.start}">${s.time}</button>`).join('');
        eachButton('[data-bwh-time]', b => { b.onclick = () => { state.selected = options.find(s => s.start === b.dataset.bwhTime); sync(); }; });
        sync();
      };
      eachButton('[data-bwh-month]', b => {
        b.onclick = () => this._bwhCalendar({...state, month: months[monthIndex + Number(b.dataset.bwhMonth)], selected: null, day: null}, '#bwh-modal-title');
      });
      eachButton('[data-bwh-day]', b => { b.onclick = () => chooseDay(b.dataset.bwhDay); });
      eachButton('[data-bwh-guest]', b => {
        b.onclick = () => {
          state.guests = Math.max(1, Math.min(state.selected?.places || 10, state.guests + Number(b.dataset.bwhGuest)));
          sync();
        };
      });
      review.onclick = () => {
        const s = state.selected;
        const url = bwhCheckoutUrl(s, state.guests);
        if (!url) return this._bwhDates();
        const card = this._bwhDialog(`<div class="bwh-booking bwh-review">
          <span class="bwh-eyebrow">Review your walk</span><h2 tabindex="-1" id="bwh-modal-title">Your walk with Yusuf</h2>
          <div class="bwh-box"><p>${bwhIcon('calendar')}${full(s.day)} · ${s.time} Berlin time</p>
            <p>${bwhIcon('pin')}World Clock, Alexanderplatz</p>
            <p>${bwhIcon('guests')}${people()} · English · 2½ hours</p>
            <button type="button" data-bwh-change>Change date or guests ${bwhIcon('arrow')}</button></div>
          <div class="bwh-selection"><span>${state.guests} × €${each}</span><strong>Total ${total()}</strong></div>
          ${terms}
          <a class="bwh-btn bwh-btn--yellow" href="${bwhEsc(url)}" data-bwh-section="walk" data-bwh-item="confirm-date" data-bwh-checkout>Continue to booking ${bwhIcon('arrow')}</a>
          <small>Availability is checked again on the booking page.</small>
        </div>`);
        card.querySelector('[data-bwh-change]').onclick = () => this._bwhCalendar(state, `[data-bwh-day="${s.day}"]`);
      };
      if (state.selected) chooseDay(state.selected.day);
      else sync();
    }

    _bwhBind() {
      const modal = this.querySelector('.bwh-modal');
      modal.addEventListener('close', () => {
        if (modal.open) return;
        this._bwhRequest?.abort();
        this._bwhRequest = null;
        modal.replaceChildren();
        const restore = this._bwhRestore;
        this._bwhRestore = null;
        if (restore?.isConnected) restore.focus({preventScroll: true});
        this._bwhAfterClose?.();
        this._bwhAfterClose = null;
      });
      modal.addEventListener('click', event => {
        if (event.target.closest('[data-bwh-close]')) return modal.close();
        if (event.target !== modal) return;
        const rect = modal.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
      });
      const row = this.querySelector('[data-bwh-row="reels"]');
      const prev = this.querySelector('[data-bwh-rail="-1"]');
      const next = this.querySelector('[data-bwh-rail="1"]');
      if (row && prev && next) {
        const sync = () => {
          prev.disabled = row.scrollLeft < 2;
          next.disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 2;
        };
        [prev, next].forEach(b => {
          b.onclick = () => row.scrollBy({left: Number(b.dataset.bwhRail) * (row.children[1].offsetLeft - row.children[0].offsetLeft), behavior: bwhMatch('(prefers-reduced-motion: reduce)') ? 'auto' : 'smooth'});
        });
        row.addEventListener('scroll', sync, {passive: true});
        if ('ResizeObserver' in window) this._bwhRail = new ResizeObserver(sync);
        sync();
      }


      this.addEventListener('click', (event) => {
        const tab = event.target.closest ? event.target.closest('[role="tab"]') : null;
        if (tab && this.contains(tab)) {
          this._bwhSelectTab(tab.dataset.bwhTab, true, false);
          return;
        }
        const reel = event.target.closest ? event.target.closest('a[data-bwh-reel]') : null;
        if (reel && this.contains(reel)) {
          event.preventDefault();
          this._bwhOpenReel(Number(reel.dataset.bwhReel), reel);
          return;
        }
        if (event.target.closest && event.target.closest('.bwh-player__close')) { this._bwhCloseReel(); return; }
        if (event.target.closest && event.target.closest('.bwh-player__next')) {
          this._bwhOpenReel((this._bwhReelIndex + 1) % DATA.reels.length, null);
          return;
        }
        if (event.target.classList && (event.target.classList.contains('bwh-player') || event.target.classList.contains('bwh-player__box'))) { this._bwhCloseReel(); return; }
        const link = event.target.closest ? event.target.closest('a[data-bwh-section]') : null;
        if (!link || !this.contains(link)) return;
        if (event.defaultPrevented) return;
        if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && event.button === 0) {
          if (link.matches('[data-bwh-dates],[data-bwh-sample],[data-bwh-poster]') && typeof modal.showModal === 'function') {
            event.preventDefault();
            event.stopPropagation();
            this._bwhRestore = link;
            const item = link.dataset.bwhItem;
            bwhTrack('bw_home_tn_click', {section: link.dataset.bwhSection, item, position: Number(link.dataset.bwhPosition) || undefined});
            if (link.hasAttribute('data-bwh-dates')) return this._bwhDates();
            const sample = link.hasAttribute('data-bwh-sample');
            return this._bwhProduct(Number(sample ? link.dataset.bwhSample : link.dataset.bwhPoster), sample, link.dataset.bwhFile === 'true');
          }
          if (link.hash.startsWith('#bwh-') && link.getAttribute('href').startsWith('#')) {
            const target = this.querySelector(link.hash);
            if (target) {
              event.preventDefault();
              event.stopPropagation();
              target.tabIndex = -1;
              target.focus({preventScroll:true});
              target.scrollIntoView({block: 'start'});
            }
          }
          if (link.hasAttribute('data-bwh-checkout') || link.closest('.bwh-product')) {
            // A document navigation retains the query and the selected native product variant.
            event.preventDefault();
            event.stopPropagation();
            location.assign(link.href);
          }
        }
        bwhTrackDestination(link);
        bwhTrack('bw_home_tn_click', {
          section: link.dataset.bwhSection,
          item: link.dataset.bwhItem,
          position: link.dataset.bwhPosition ? Number(link.dataset.bwhPosition) : undefined
        });
      });

      this.addEventListener('keydown', (event) => {
        const tab = event.target.closest ? event.target.closest('[role="tab"]') : null;
        if (!tab) return;
        const tabs = Array.from(this.querySelectorAll('[role="tab"]'));
        let index = tabs.indexOf(tab);
        if (event.key === 'ArrowRight') index = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') index = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') index = 0;
        else if (event.key === 'End') index = tabs.length - 1;
        else return;
        event.preventDefault();
        this._bwhSelectTab(tabs[index].dataset.bwhTab, true, true);
      });

      this.addEventListener('submit', (event) => {
        const form = event.target;
        if (!form || !form.classList || !form.classList.contains('bwh-letter__form')) return;
        event.preventDefault();
        this._bwhSubmit(form);
      });

      this._bwhRows.forEach((state, row) => {
        row.addEventListener('scroll', () => {
          this._bwhDepth(row);
          this._bwhProgress(row);
        }, { passive: true });
      });

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') this._bwhFlush();
      });
      window.addEventListener('pagehide', () => this._bwhFlush());
    }

    _bwhSelectTab(name, user, focus) {
      if (!name) return;
      const previous = this._bwhTab;
      this._bwhTab = name;
      this.querySelectorAll('[role="tab"]').forEach((tab) => {
        const on = tab.dataset.bwhTab === name;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        if (on && focus) tab.focus();
      });
      this.querySelectorAll('[data-bwh-panel]').forEach((panel) => {
        panel.hidden = panel.dataset.bwhPanel !== name;
      });
      if (user && name !== previous) bwhTrack('bw_home_tn_path', { path: name });
    }

    // Depth is counted per row and sent once, when the page hides.
    _bwhWatch() {
      this._bwhStop();
      if (!('IntersectionObserver' in window)) return;
      this._bwhObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const row = entry.target;
          const state = this._bwhRows.get(row);
          if (!state || !entry.isIntersecting || entry.intersectionRatio < 0.5) return;
          state.seen = true;
          this._bwhDepth(row);
        });
      }, { threshold: [0.5] });
      this._bwhRows.forEach((state, row) => this._bwhObserver.observe(row));
    }

    _bwhStop() {
      if (this._bwhObserver) this._bwhObserver.disconnect();
      this._bwhObserver = null;
      this._bwhCloseReel();
    }

    // In-page reel player (Yusuf, 29 Oct 2026: visitors stay on the site instead of going to Instagram). One <dialog> in the
    // reels section, opened modal so it sits in the top layer above Wix's containers. The video only loads on open.
    _bwhOpenReel(index, opener) {
      const dialog = this.querySelector('.bwh-player');
      const reel = DATA.reels[index];
      if (!dialog || !reel || !reel.video) return;
      const video = dialog.querySelector('video');
      if (opener) this._bwhReelOpener = opener;
      this._bwhReelIndex = index;
      this._bwhReelMarks = new Set();
      video.src = bwhSrc(reel.video);
      video.poster = bwhSrc(reel.img);
      dialog.querySelector('.bwh-player__title').textContent = reel.title;
      const product = dialog.querySelector('.bwh-player__product');
      product.href = bwhHref(reel.productHref);
      product.textContent = `${bwhReelLabel(reel)} →`;
      product.dataset.bwhItem = reel.productLabel;
      product.dataset.bwhPosition = String(index + 1);
      if (!dialog.open) {
        dialog.showModal();
        this._bwhOverflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = 'hidden';
        if (!dialog.bwhBound) {
          dialog.bwhBound = true;
          dialog.addEventListener('close', () => this._bwhCloseReel());
          video.addEventListener('timeupdate', () => {
            if (!video.duration) return;
            const pct = Math.floor((video.currentTime / video.duration) * 4) * 25;
            if (pct > 0 && !this._bwhReelMarks.has(pct)) {
              this._bwhReelMarks.add(pct);
              bwhTrack('bw_home_tn_reel_progress', { item: DATA.reels[this._bwhReelIndex].title, pct });
            }
          });
          video.addEventListener('ended', () => {
            if (!this._bwhReelMarks.has(100)) bwhTrack('bw_home_tn_reel_progress', { item: DATA.reels[this._bwhReelIndex].title, pct: 100 });
            this._bwhReelMarks.add(100);
          });
        }
      }
      const played = video.play();
      if (played && typeof played.catch === 'function') played.catch(() => {});
      bwhTrack('bw_home_tn_reel_play', { item: reel.title, position: index + 1 });
    }

    _bwhCloseReel() {
      const dialog = this.querySelector('.bwh-player');
      if (!dialog) return;
      const video = dialog.querySelector('video');
      if (video && video.getAttribute('src')) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      if (dialog.open) dialog.close();
      if (this._bwhOverflow !== undefined) {
        document.documentElement.style.overflow = this._bwhOverflow;
        this._bwhOverflow = undefined;
        const opener = this._bwhReelOpener;
        this._bwhReelOpener = null;
        if (opener && opener.isConnected) opener.focus({ preventScroll: true });
      }
    }

    _bwhDepth(row) {
      const state = this._bwhRows.get(row);
      if (!state || !state.seen || !bwhMatch(BWH_NARROW)) return;
      const box = row.getBoundingClientRect();
      Array.from(row.children).forEach((card, index) => {
        const r = card.getBoundingClientRect();
        const shown = Math.min(r.right, box.right) - Math.max(r.left, box.left);
        if (r.width > 0 && shown >= r.width * 0.5) state.max = Math.max(state.max, index);
      });
    }

    // Progress bar for browsers without scroll-driven animations (CSS does the work otherwise).
    _bwhProgress(row) {
      if (BWH_SCROLL_DRIVEN) return;
      const fill = row.parentElement ? row.parentElement.querySelector('.bwh-bar__fill') : null;
      const room = row.scrollWidth - row.clientWidth;
      if (fill) fill.style.transform = `scaleX(${(0.22 + 0.78 * (room > 0 ? row.scrollLeft / room : 0)).toFixed(3)})`;
    }

    _bwhFlush() {
      if (!this._bwhRows) return;
      this._bwhRows.forEach((state, row) => {
        if (!state.seen || state.sent) return;
        state.sent = true;
        bwhTrack('bw_home_tn_row_depth', { row: row.dataset.bwhRow, max_index: state.max });
      });
    }

    _bwhSubmit(form) {
      const input = form.elements.email;
      const consent = form.elements.consent;
      const honey = form.elements.website;
      const button = form.querySelector('.bwh-letter__submit');
      const msg = form.querySelector('.bwh-letter__msg');
      const say = (text, isError) => {
        msg.className = isError ? 'bwh-letter__msg bwh-letter__msg--err' : 'bwh-letter__msg';
        msg.textContent = text;
      };
      const email = String(input.value || '').trim().toLowerCase();
      if (!email || email.indexOf('@') < 1) {
        say('That email does not look right. Check it and try again.', true);
        return;
      }
      if (!consent.checked) {
        say('Tick the box so I am allowed to email you.', true);
        return;
      }
      const fixed = bwhSuggestEmail(email);
      if (fixed && form.dataset.bwhKept !== email) {
        form.dataset.bwhKept = email;
        say(`Did you mean ${fixed}? Fix the address, or send it again to keep ${email}.`, false);
        return;
      }
      button.disabled = true;
      say('Sending.', false);
      fetch(`${BWH_LETTER.endpoint}?action=submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          consent: true,
          consentVersion: BWH_LETTER.consentVersion,
          assetId: BWH_LETTER.assetId,
          assetVersion: BWH_LETTER.assetVersion,
          sourceSlug: '',
          sourceUrl: window.location.href,
          placement: BWH_LETTER.placement,
          variant: BWH_LETTER.placement,
          analyticsConsentAtSubmit: false,
          screenWidth: Number(window.innerWidth || 0),
          screenHeight: Number(window.innerHeight || 0),
          website: honey ? String(honey.value || '') : '',
          startedAt: this._bwhStarted,
          submittedAt: new Date().toISOString()
        })
      }).then((response) => {
        if (!response.ok) throw new Error(`submit ${response.status}`);
        return response.json().catch(() => ({}));
      }).then(() => {
        // The bar on other pages reads this key and stays closed for this browser.
        try { window.localStorage.setItem(BWH_LETTER.joinedKey, String(Date.now())); } catch (_error) { /* storage can be blocked */ }
        const done = document.createElement('p');
        done.className = 'bwh-letter__done';
        done.setAttribute('role', 'status');
        bwhInboxAssist(done, email);
        form.replaceWith(done);
        bwhTrack('bw_home_tn_letter_submit', { placement: BWH_LETTER.placement });
      }).catch(() => {
        button.disabled = false;
        say('That did not go through. Try again in a moment.', true);
      });
    }
  }

  // DOI inbox assist (17 Nov 2026): most confirmations happen within minutes
  // while the reader is still on the page, so the success state shows the
  // typed address and one button into their own mailbox. Domain-only lookup;
  // the address never goes into a URL. Same table as js/lead-form-direct-inject.js.
  function bwhInboxLink(addr) {
    const domain = String(addr || '').toLowerCase().split('@')[1] || '';
    const gmail = 'https://mail.google.com/mail/u/0/#search/' + encodeURIComponent('from:info@berlinwalk.com in:anywhere newer_than:1d');
    if (/^(gmail|googlemail)\.com$/.test(domain)) return { label: 'Open Gmail', url: gmail };
    if (/^(outlook|hotmail|live|msn)\.[a-z.]{2,6}$/.test(domain)) return { label: 'Open Outlook', url: 'https://outlook.live.com/mail/0/' };
    if (/^(yahoo|ymail|rocketmail)\.[a-z.]{2,6}$/.test(domain)) return { label: 'Open Yahoo Mail', url: 'https://mail.yahoo.com/' };
    if (/^(icloud|me|mac)\.com$/.test(domain)) return { label: 'Open iCloud Mail', url: 'https://www.icloud.com/mail' };
    if (/^gmx\.(de|net|at|ch|com)$/.test(domain)) return { label: 'Open GMX', url: 'https://www.gmx.net/' };
    if (domain === 'web.de') return { label: 'Open WEB.DE', url: 'https://web.de/' };
    if (domain === 't-online.de') return { label: 'Open t-online Mail', url: 'https://email.t-online.de/' };
    if (/^(proton\.me|protonmail\.com|pm\.me)$/.test(domain)) return { label: 'Open Proton Mail', url: 'https://mail.proton.me/' };
    return null;
  }
  function bwhInboxAssist(box, addr) {
    const make = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; return el; };
    const nodes = [make('strong', '', 'One click left.'), document.createTextNode(' I just emailed '), make('span', 'bwh-letter__addr', addr),
      document.createTextNode('. Tap the button in that email and the next letter reaches you on Monday morning.')];
    const link = bwhInboxLink(addr);
    if (link) { const a = make('a', 'bwh-letter__inbox', link.label + ' \u2192'); a.href = link.url; a.target = '_blank'; a.rel = 'noopener'; nodes.push(a); }
    nodes.push(make('span', 'bwh-letter__note', 'It comes from Yusuf at Walk of Berlin (info@berlinwalk.com). Not there in a minute? Look in Promotions, Updates or Spam.'));
    box.replaceChildren(...nodes);
  }
  if (window.BW_HOME_TN_TEST_HOOKS === true) window.__bwHomeTnTestHooks = { bwhInboxLink, bwhInboxAssist, bwhMarkup, bwhBlackWeekActive, bwhSlots, bwhCheckoutUrl };

  if (!customElements.get('bw-home-then-now')) {
    customElements.define('bw-home-then-now', BWHomeThenNowElement);
  }
})();
