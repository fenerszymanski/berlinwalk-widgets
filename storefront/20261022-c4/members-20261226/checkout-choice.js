// A choice on the existing Wix checkout. The Wix member dialog owns authentication.
// Live path from 26 Dec 2026. The loader embed pins each file with an integrity hash, so a change ships under a new
// dated folder; ../checkout-choice.js stays unchanged for cached pages and rollback.
// Never create, replay, clear or rebuild a cart here. Failure leaves Wix guest checkout usable.
(() => {
  'use strict';
  const page = location.pathname;
  const de = page.startsWith('/de/');
  if (!/^\/(de\/)?checkout\/?$/.test(page) || !window.HTMLDialogElement) return;
  let marker;
  try {
    marker = JSON.parse(sessionStorage.getItem('bwStoreCheckout'));
    if (!Number.isFinite(marker?.at) || marker.at > Date.now() || Date.now()-marker.at > 120000 ||
        sessionStorage.getItem('bwChoiceSeen') === String(marker.at)) return;
  } catch { return; }
  const login = () => document.querySelector('[data-hook="MemberInfoBox.root"] button[data-hook="MemberInfoBoxDataHook.loginTextButton"]:not(:disabled)');
  const members = () => document.querySelector('[role="dialog"][data-testid="siteMembersDialogLayout"]');
  const copy = de ? {
    title:'Wie möchtest du bestellen?', back:'Zurück zum Warenkorb', loglabel:'Anmelden',
    loghelp:'Ich habe bereits ein Konto.', joinlabel:'Kostenlos registrieren',
    joinhelp:'Bestellungen ansehen und Adressen speichern.', or:'oder', guestlabel:'Als Gast weiter',
    noaccount:'Kein Konto erforderlich.', totallabel:'Gesamt'
  } : {
    title:'How would you like to check out?', back:'Back to cart', loglabel:'Sign in',
    loghelp:'I already have an account.', joinlabel:'Create a free account',
    joinhelp:'View orders and save addresses.', or:'or', guestlabel:'Continue as guest',
    noaccount:'No account required.', totallabel:'Total'
  };
  const words = de ? {
    cart:'Dein Warenkorb', item:'Artikel', items:'Artikel', quantity:'Menge',
    more:n => n===1 ? 'und 1 weiterer Artikel' : `und ${n} weitere Artikel`,
    ship:'Gratisversand in Deutschland', vat:'Umsatzsteuerfrei nach §\u00a019\u00a0UStG'
  } : {
    cart:'Your cart', item:'item', items:'items', quantity:'Quantity',
    more:n => n===1 ? 'and 1 more item' : `and ${n} more items`,
    ship:'Free shipping in Germany', vat:'No German VAT charged (§\u00a019\u00a0UStG)'
  };
  const host = document.createElement('div');
  host.id = 'bw-checkout-choice';
  host.lang = de ? 'de' : 'en';
  const root = host.attachShadow({mode:'open'});
  const el = id => root.getElementById(id);
  const samePage = () => location.pathname === page;
  let dialog, timer, observer, pricing;
  const stop = () => {
    observer?.disconnect();
    clearTimeout(timer);
    document.removeEventListener('keydown', stop, true);
    document.removeEventListener('pointerdown', stop, true);
  };
  function finish() {
    stop();
    pricing?.disconnect();
    dialog?.close();
    host.remove();
    window.removeEventListener('pagehide',finish);
  }
  function show() {
    if (!samePage() || !login() || members()) return finish();
    if (!host.isConnected) document.body.append(host);
    dialog.removeAttribute('aria-busy');
    el('opening').textContent = '';
    if (!dialog.open) dialog.showModal();
    el('title').focus({preventScroll:true});
  }
  function authenticate(signup) {
    if (dialog.hasAttribute('aria-busy')) return;
    const trigger = login();
    if (!trigger || !samePage() || members()) return finish();
    // Only the two Wix navigation controls. Never read credentials or submit an auth form.
    dialog.setAttribute('aria-busy','true');
    el('opening').textContent = signup ? (de?'Registrierung wird geöffnet…':'Opening sign-up…') :
                                        (de?'Anmeldung wird geöffnet…':'Opening sign-in…');
    let opened = false, switched = false, closing = false;
    function observe() {
      if (!samePage()) return finish();
      const modal = members();
      if (modal) {
        clearTimeout(timer);
        if (!opened) dialog.close();
        opened = true;
        closing = false;
        const join = modal.querySelector('button[data-testid="switchToSignUp"]');
        if (signup && !switched && join) {
          switched = true;
          join.click();
        }
      } else if (opened && !closing) {
        closing = true;
        // Wix can replace the dialog while switching modes. Let the member state settle.
        clearTimeout(timer);
        timer = setTimeout(() => {
          stop();
          if (samePage() && login() && !members()) show();
          else finish();
        }, 850);
      }
    }
    observer = new MutationObserver(observe);
    observer.observe(document.body, {subtree:true, childList:true});
    timer = setTimeout(() => { stop(); show(); }, 12000);
    try { trigger.click(); } catch { stop(); show(); }
  }
  // The order as the cart showed it. A picture only from the cart line itself: without one there is no picture,
  // never the product's default one (it can be another colour).
  function listOrder() {
    const text = (value,max=120) => typeof value === 'string' ? value.slice(0,max) : '';
    const add = (parent,tag,value,name) => {
      if (!value) return null;
      const node = document.createElement(tag);
      node.textContent = value;
      if (name) node.className = name;
      parent.append(node);
      return node;
    };
    const safe = src => typeof src === 'string' &&
      /^(https:\/\/(fenerszymanski\.github\.io\/berlinwalk-widgets\/|cdn\.jsdelivr\.net\/gh\/fenerszymanski\/berlinwalk-widgets@|static\.wixstatic\.com\/media\/)|data:image\/(jpeg|png|webp);base64,)/.test(src);
    const count = Number.isSafeInteger(marker.count) && marker.count>0 ? marker.count : 0;
    const lines = (Array.isArray(marker.lines) ? marker.lines : []).filter(line => text(line?.name));
    const list = el('items');
    list.setAttribute('aria-label',words.cart);
    // A short screen shows two lines and counts the rest, so the sign-in buttons stay in sight.
    const shown = window.matchMedia?.('(max-height:700px)').matches ? 2 : 3;
    for (const line of lines.slice(0,shown)) {
      const item = document.createElement('li');
      if (safe(line.picture)) {
        const figure = document.createElement('figure');
        figure.className = 'thumb';
        const img = document.createElement('img');
        img.alt = '';
        img.width = img.height = 56;
        img.referrerPolicy = 'no-referrer';
        img.onerror = () => { figure.remove(); item.classList.remove('pic'); };
        img.src = line.picture;
        figure.append(img);
        add(figure,'small',text(line.sample,40));
        item.classList.add('pic');
        item.append(figure);
      }
      const body = document.createElement('div');
      add(body,'strong',text(line.name));
      const options = (Array.isArray(line.options)?line.options:[]).slice(0,5).map(value=>text(value,60)).filter(Boolean);
      // With a size the name and the options say what it is; without one the cart's type line does.
      if (!options.some(value=>/^(Size|Größe):/.test(value))) add(body,'span',text(line.detail),'what');
      add(body,'span',options.join(', '),'options');
      const quantity = text(line.quantity,4);
      add(body,'span',quantity && words.quantity+': '+quantity,'qty');
      item.append(body);
      add(item,'span',text(line.price,40),'price');
      list.append(item);
    }
    if (lines.length>1) list.classList.add('many');
    if (lines.length>shown) {
      el('more').textContent = words.more(lines.length-shown);
      el('more').hidden = false;
    }
    if (!lines.length) {
      // A marker without lines (an older cart page): name and count only.
      const item = document.createElement('li');
      const body = document.createElement('div');
      add(body,'strong',text(marker.title) || words.cart);
      add(body,'span',count ? count+' '+(count===1?words.item:words.items) : '','qty');
      item.append(body);
      list.append(item);
    }
  }
  function mount() {
    if (!samePage() || members() || document.getElementById(host.id)) return stop();
    if (!document.body || !login()) return;
    stop();
    const fonts = document.createElement('style');
    fonts.textContent = `
      @font-face{font-family:BWChoiceSpace;src:url('https://fenerszymanski.github.io/berlinwalk-widgets/home-two-doors/assets/fonts/SpaceGrotesk-Variable-latin.woff2');font-weight:300 700;font-display:swap}
      @font-face{font-family:BWChoiceWobby;src:url('https://fenerszymanski.github.io/berlinwalk-widgets/brand/fonts/wobby/Wobby-Regular.woff2');font-display:swap}`;
    host.append(fonts);
    root.innerHTML = `<style>*{box-sizing:border-box}:host{font:16px/1.45 Space,system-ui,sans-serif;background:transparent;color:var(--ink);margin:0}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;min-height:44px;padding:0 10px}@media(hover:hover){button:hover{background:#e2ebdc}}button:focus-visible,a:focus-visible{outline:3px solid #166cca;outline-offset:3px}button:active{transform:translateY(1px)}.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}[hidden]{display:none!important}
.top{display:grid;align-items:center;grid-template-columns:44px 1fr 44px;padding:10px 15px;border-bottom:1px solid var(--line);justify-items:center}.store-logo{display:block;width:94px;height:36px}.back{display:grid;place-items:center;width:44px;border-radius:50%}.back svg,.line svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}.inner{padding:22px 26px 26px}
.order{border-bottom:1px solid var(--line);padding-bottom:12px;font-size:15px;line-height:1.3}.items{list-style:none;margin:0;padding:0}.items li{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:12px;align-items:start;margin:0 0 10px}.items li.pic{grid-template-columns:minmax(56px,max-content) minmax(0,1fr) auto}.thumb{margin:0}.thumb img{display:block;margin:0 auto;width:56px;height:56px;object-fit:contain;background:white;border-radius:9px}.thumb small{display:block;margin-top:2px;font-size:10px;line-height:1.15;text-align:center;color:#516453}.order strong{display:-webkit-box;overflow:hidden;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow-wrap:anywhere;font-size:14px;line-height:1.25}.order li span{display:block;margin-top:2px;font-size:13px;color:#516453;overflow-wrap:anywhere}.order li .what{font-size:12px}.order li .price{margin:0;white-space:nowrap;color:var(--ink);font-size:14px;text-align:right}.more{margin:0 0 8px;font-size:13px;color:#516453}.total{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:0;font-weight:700}.total.waiting{visibility:hidden}.amount{white-space:nowrap;font-size:17px;min-height:22px}.ship{margin:3px 0 0;font-size:12px;line-height:1.35;color:#516453}
h1{font:400 35px/1.06 Wobby,system-ui;margin:20px 0 14px}.action{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;border-radius:999px;font-weight:700;min-height:64px;background:var(--sun);font-size:19px;color:#123914}.action:hover{background:#ffef57}.line{display:flex;align-items:center;gap:13px}.split{display:flex;flex-direction:column;gap:10px}.entry{width:100%;min-height:58px;padding:9px 14px;display:grid;grid-template-columns:auto minmax(0,1fr) 18px;align-items:center;gap:13px;text-align:left;background:white;border-radius:12px;border:1px solid #bdcdbb}.entry b{font-size:16px}.entry small{display:block;font-size:14px;color:#4a5d4c;line-height:1.3;margin-top:4px}.entry .ico{background:#eff4e9;color:var(--green);display:grid;place-items:center;width:39px;height:39px;border-radius:50%}.entry .end{width:18px}.divider{display:flex;gap:12px;align-items:center;justify-content:center;color:#506553;font-size:14px;margin:16px 0 12px}.divider:before,.divider:after{content:'';height:1px;flex:1;background:var(--line)}
.note{margin:7px 0 0;text-align:center;color:#516453;font-size:14px}.opening{margin:8px 0 0;text-align:center;color:#516453;font-size:14px}.opening:empty{margin:0}
@media(max-width:740px){.inner{padding:14px 19px 21px}.top{padding:6px 12px}.top .store-logo{width:88px;height:33px}.items li.pic{grid-template-columns:minmax(50px,max-content) minmax(0,1fr) auto;column-gap:10px}.thumb img{width:50px;height:50px}h1{font-size:31px;margin:16px 0 13px}.entry{padding:9px 12px;gap:10px}.action{font-size:18px;min-height:60px}.divider{margin:12px 0 10px}.amount{font-size:16px}}
@media(max-width:355px){.inner{padding:14px}.entry{padding:9px 10px;gap:8px}.entry .ico{width:31px;height:31px}.entry b{font-size:15px}.entry small{font-size:13px}.items li.pic{grid-template-columns:minmax(40px,max-content) minmax(0,1fr) auto;column-gap:8px}.thumb img{width:40px;height:40px}h1{font-size:28px}.amount{font-size:15px}}
@media(max-height:700px){.inner{padding:10px 14px}.top{padding:0 10px}.order{padding-bottom:8px}.items li{margin-bottom:8px}h1{margin:10px 0;font-size:26px}.action{min-height:58px}.entry small{display:none}.entry{padding:7px 10px;min-height:48px}.divider{margin:6px 0}.split{gap:7px}}
:host{all:initial;--ink:#123b1c;--green:#1b5e20;--cream:#fafaf5;--sun:#ffe600;--line:#cbd6c8;--top:clamp(13px,6vh,60px)}
@media(max-width:740px){:host{--top:13px}}
dialog{background:var(--cream);padding:0;border:1px solid #dfe6d9;border-radius:20px;margin:var(--top) auto auto;width:min(482px,calc(100vw - 24px));max-width:100%;max-height:calc(100vh - var(--top) - 13px);max-height:calc(100dvh - var(--top) - 13px);overflow:auto;overscroll-behavior:contain;color:var(--ink);font:16px/1.4 BWChoiceSpace,system-ui,sans-serif;box-shadow:0 12px 48px #132f2350}
dialog::backdrop{background:#e8eddfeb;backdrop-filter:blur(5px)}
h1{text-wrap:balance;font-family:BWChoiceWobby,system-ui,sans-serif;outline:0}
@media(max-width:355px){.line{gap:7px}.action{font-size:17px}}
</style><dialog aria-labelledby="title"><header class="top"><button type="button" class="back" id="back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button><div><svg class="store-logo" viewBox="0 0 160 60" aria-hidden="true" focusable="false"><rect x="1.75" y="1.75" width="156.5" height="56.5" rx="5" fill="#fff" stroke="currentColor" stroke-width="3.5"/><svg x="8" y="12" width="36" height="36" viewBox="0 0 512 512"><circle cx="256" cy="256" r="248" fill="#1B5E20"/><circle cx="256" cy="256" r="230" fill="#7CB342"/><circle cx="256" cy="256" r="218" fill="#FFE600"/><g transform="translate(-1135.53 -150.39) scale(1.12745)"><path fill="#1B5E20" fill-rule="evenodd" d="M1212.07 282.39C1211.92 286.31 1190.84 312.83 1187.00 317.90C1164.84 347.06 1143.63 377.01 1122.57 407.00C1115.75 416.71 1108.20 426.11 1102.03 436.29C1099.78 439.99 1096.00 444.08 1097.39 448.81C1098.66 453.17 1104.84 455.08 1108.11 457.63C1105.89 463.74 1079.86 478.77 1085.72 489.68C1090.06 497.75 1103.61 498.26 1111.34 498.93C1135.80 501.07 1160.08 499.88 1184.19 495.99C1224.36 489.52 1268.32 473.00 1301.01 448.43C1321.28 433.19 1335.92 417.38 1333.82 390.39C1333.26 383.20 1329.11 374.56 1323.68 369.80C1320.42 366.94 1314.49 364.61 1312.73 360.63C1315.36 357.99 1329.43 352.46 1334.10 349.67C1346.05 342.55 1359.52 331.07 1368.58 320.55C1373.59 314.72 1378.79 308.19 1382.11 301.20C1395.51 272.91 1382.64 247.70 1354.30 237.49C1317.72 224.30 1271.49 227.49 1234.04 234.97C1224.29 236.91 1201.90 239.90 1194.39 245.64C1183.71 253.80 1203.33 277.58 1212.07 282.39Z M1165.94 445.61C1172.95 432.71 1185.37 418.17 1194.11 405.91C1201.59 395.44 1208.23 384.13 1216.18 374.02C1222.46 373.37 1229.55 373.04 1235.81 373.99C1238.97 374.47 1242.21 375.64 1245.39 375.84C1254.72 376.43 1281.14 381.63 1287.76 388.07C1289.78 390.03 1290.32 392.62 1290.06 395.34C1289.13 405.19 1279.67 411.64 1272.71 417.14C1252.72 432.92 1221.68 438.53 1197.44 443.34C1190.62 444.69 1171.99 448.11 1165.94 445.61Z M1356.98 280.17C1356.21 289.92 1340.98 300.61 1333.10 305.22C1312.66 317.19 1291.59 326.23 1268.41 331.35C1260.25 333.15 1251.62 336.69 1243.18 335.98C1242.93 330.59 1260.78 309.59 1264.54 303.45C1272.22 290.93 1266.93 287.92 1267.92 279.39C1275.54 276.30 1301.00 273.07 1309.63 272.89C1318.20 272.70 1323.48 273.45 1331.38 273.84C1339.47 274.24 1350.72 274.31 1356.98 280.17Z"/></g></svg><line x1="52" y1="8" x2="52" y2="52" stroke="currentColor" stroke-width="2.5" stroke-dasharray="3 3"/><path fill="currentColor" d="M68.424 38.764Q66.444 38.764 65.047 38.082Q63.65 37.4 62.77 36.278L64.508 34.474000000000004Q65.366 35.464 66.36699999999999 35.937Q67.368 36.41 68.512 36.41Q69.832 36.41 70.536 35.816Q71.24 35.222 71.24 34.1Q71.24 33.176 70.71199999999999 32.703Q70.184 32.230000000000004 68.93 32.032L67.30199999999999 31.768Q65.168 31.394 64.266 30.217Q63.364 29.04 63.364 27.434Q63.364 25.234 64.794 24.057000000000002Q66.224 22.880000000000003 68.754 22.880000000000003Q70.55799999999999 22.880000000000003 71.86699999999999 23.452Q73.176 24.024 73.968 25.014000000000003L72.274 26.818Q71.658 26.092 70.8 25.663Q69.942 25.234 68.776 25.234Q66.268 25.234 66.268 27.302Q66.268 28.182000000000002 66.79599999999999 28.644000000000002Q67.324 29.106 68.6 29.326L70.206 29.612000000000002Q72.208 29.986 73.176 31.086Q74.144 32.186 74.144 33.902Q74.144 34.980000000000004 73.77000000000001 35.871Q73.396 36.762 72.67 37.411Q71.944 38.06 70.87700000000001 38.412000000000006Q69.81 38.764 68.424 38.764ZM87.23 25.520000000000003V38.5H84.37V25.520000000000003H79.75V23.144H91.85V25.520000000000003ZM103.0 38.764Q101.504 38.764 100.404 38.225Q99.304 37.686 98.589 36.674Q97.87400000000001 35.662 97.53300000000002 34.188Q97.19200000000001 32.714 97.19200000000001 30.822Q97.19200000000001 28.951999999999998 97.53300000000002 27.467Q97.87400000000001 25.982 98.589 24.97Q99.304 23.958 100.404 23.419Q101.504 22.880000000000003 103.0 22.880000000000003Q105.992 22.880000000000003 107.4 24.970000000000002Q108.808 27.060000000000002 108.808 30.822Q108.808 34.584 107.4 36.67400000000001Q105.992 38.764 103.0 38.764ZM103.0 36.41Q103.77000000000001 36.41 104.298 36.113Q104.82600000000001 35.816 105.14500000000001 35.266000000000005Q105.464 34.716 105.607 33.913Q105.75 33.11 105.75 32.12V29.502000000000002Q105.75 27.522 105.14500000000001 26.378Q104.54 25.234 103.0 25.234Q101.46000000000001 25.234 100.855 26.378Q100.25 27.522 100.25 29.502000000000002V32.142Q100.25 34.122 100.855 35.266Q101.46000000000001 36.41 103.0 36.41ZM118.242 38.5H115.36000000000001V23.144H121.19000000000001Q123.43400000000001 23.144 124.62200000000001 24.42Q125.81 25.696 125.81 27.896Q125.81 29.59 125.029 30.744999999999997Q124.248 31.9 122.796 32.208L126.07400000000001 38.5H122.906L119.98 32.538H118.242ZM120.596 30.294Q121.762 30.294 122.268 29.820999999999998Q122.774 29.348 122.774 28.314V27.478Q122.774 26.444000000000003 122.268 25.971000000000004Q121.762 25.498 120.596 25.498H118.242V30.294ZM132.626 38.5V23.144H142.328V25.520000000000003H135.508V29.524H142.086V31.9H135.508V36.124H142.328V38.5Z"/></svg><span class="sr-only">Walk of Berlin Store</span></div><span></span></header>
<div class="inner">
<div class="order"><ul class="items" id="items"></ul><p class="more" id="more" hidden></p><p class="total waiting" id="totalrow"><span id="totallabel"></span><b class="amount" id="total"></b></p><p class="ship" id="ship"></p></div>
<h1 tabindex="-1" id="title" autofocus></h1>
<button type="button" class="line action" id="guest" aria-describedby="noaccount"><span id="guestlabel"></span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></button>
<p class="note" id="noaccount"></p>
<div class="divider" id="or"></div>

<div id="choice">
<div class="split">
<button type="button" class="line entry" id="login"><span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M4.5 21v-1a7.5 6 0 0 1 15 0v1"/></svg></span><span><b id="loglabel"></b><small id="loghelp"></small></span><svg class="end" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
<button type="button" class="line entry" id="join"><span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="7" r="4"/><path d="M2 21v-1a7 6 0 0 1 14 0v1M19 6v6m-3-3h6"/></svg></span><span><b id="joinlabel"></b><small id="joinhelp"></small></span><svg class="end" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
</div>
<p class="opening" id="opening" role="status"></p>
</div></div></dialog>`;
    dialog = root.querySelector('dialog');
    for (const [id,label] of Object.entries(copy)) if (el(id) && id !== 'back') el(id).textContent = label;
    el('back').setAttribute('aria-label',copy.back);
    // On mobile the totals can arrive after the member button. Use only a rendered Wix total.
    function showTotal() {
      const total = document.querySelector('[data-hook="TotalsSectionDataHooks.TotalRowValue"]') ||
                    document.querySelector('[data-hook="FoldableSummarySectionDataHook.totalValue"]');
      const price = total?.textContent?.trim();
      if (price && /[0-9]/.test(price) && price.length < 28) {
        // The English cart writes €32.90; the Wix checkout total arrives as 32,90 €. Same figure, same style as the lines.
        const euros = !de && /^(\d{1,3}(?:\.\d{3})*),(\d{2})\s€$/.exec(price);
        el('total').textContent = euros ? '€'+euros[1].replace(/\./g,',')+'.'+euros[2] : price;
        el('totalrow').classList.remove('waiting');
        pricing.disconnect();
      }
    }
    pricing = new MutationObserver(showTotal);
    pricing.observe(document.body, {subtree:true, childList:true, characterData:true});
    showTotal();
    listOrder();
    el('ship').textContent = marker.digital === true ? words.vat : words.ship+' · '+words.vat;
    el('back').onclick = () => location.assign((de?'/de':'')+'/cart-page');
    el('guest').onclick = finish;
    dialog.oncancel = finish;
    el('login').onclick = () => authenticate(false);
    el('join').onclick = () => authenticate(true);
    window.addEventListener('pagehide',finish,{once:true});
    try {
      show();
      sessionStorage.setItem('bwChoiceSeen',String(marker.at));
    } catch { finish(); }
  }
  // Do not interrupt a visitor who has already started typing or paying.
  document.addEventListener('keydown',stop,true);
  document.addEventListener('pointerdown',stop,true);
  observer = new MutationObserver(mount);
  observer.observe(document.documentElement,{subtree:true,childList:true});
  timer = setTimeout(stop,18000);
  mount();
})();
