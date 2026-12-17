// Walk of Berlin checkout. The existing email and guest controls work independently.
// No automatic sign-in or One Tap. Never persist or log credentials or checkout URLs.
(() => {
  'use strict';
  const memberPage = /^\/(de\/)?members-area\/[^/]+\/my-account\/?$/.test(location.pathname);
  const german = location.pathname.startsWith('/de/');
  if (window.top===window && /^\/(de\/)?cart-page\/?$/.test(location.pathname) &&
      new URLSearchParams(location.search).get('checkCart')==='1') {
    // When Wix replaced the guest cart, show the items and let the buyer
    // confirm delivery again. Never issue another checkout automatically.
    const addNote=()=>{
      const title=document.querySelector('bw-storefront')?.shadowRoot?.querySelector('.cart-page.cart-mode h1');
      if(!title || title.parentElement.querySelector('[data-wob-cart-note]'))return;
      const note=document.createElement('p');
      note.setAttribute('data-wob-cart-note','');
      note.setAttribute('role','status');
      note.style.cssText='grid-column:1/-1;color:#123914;background:#ebf1e7;border-radius:8px;padding:12px 16px;margin:0 0 16px;font:500 16px/1.45 system-ui,sans-serif';
      note.textContent=german?'Bitte prüfe deine Artikel und die Lieferung, bevor du zur Kasse gehst.':'Check your items and delivery before continuing to checkout.';
      title.after(note);
    };
    addNote();
    const interval=setInterval(addNote,300);
    setTimeout(()=>clearInterval(interval),25000);
    return;
  }
  if ((!memberPage && !/^\/(de\/)?checkout\/?$/.test(location.pathname)) || window.top !== window ||
      location.origin !== 'https://www.walkofberlin.com' || !window.crypto?.subtle) return;
  const client = '704545653880-ttbgmf6q4c3ev4lc9jugn5q35gqh7k9q.apps.googleusercontent.com';
  const hex = bytes => Array.from(bytes, v => v.toString(16).padStart(2,'0')).join('');
  const random = size => hex(crypto.getRandomValues(new Uint8Array(size)));
  const pause = ms => new Promise(ok => setTimeout(ok,ms));
  const stop = () => { throw Error('Sign-in unavailable'); };
  function wixFrame(de,fresh=false) {
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.tabIndex = -1;
    frame.title = de ? 'Konto verbinden' : 'Connect account';
    frame.setAttribute('aria-hidden','true');
    frame.referrerPolicy = 'no-referrer';
    frame.src = (de ? '/de' : '') + '/cart-page?wobMember=google&v=members5'+(fresh?'&signed=1':'');
    document.body.append(frame);
    return frame;
  }
  async function connect({de,proof,credential,current,lock,fail,logout=false,warm,confirming=false}) {
    const request = random(16);
    let frame = warm?.isConnected ? warm : wixFrame(de,confirming);
    let retry=0, spare;
    try {
      let sent = false, applying = false, lastPing = 0;
      let end = Date.now()+(logout?14000:24000);
      let spareAt=Date.now()+9000;
      while (current() && Date.now() < end) {
        // A slow Wix document can stall before Velo starts. Race only the
        // credential-free readiness handshake. The losing frame gets no data.
        if (!sent && !logout && !spare && Date.now()>=spareAt) {
          spare=wixFrame(de,confirming);
          spareAt=Infinity;
        }
        if (!sent && spare) {
          const canListen=spare.contentDocument?.querySelector('bw-storefront')?.getAttribute('wob-google-state');
          if (canListen && JSON.parse(canListen).state==='ready') {
            frame.remove();
            frame=spare;
            spare=null;
            lastPing=0;
          }
        }
        const el = frame.contentDocument?.querySelector('bw-storefront');
        const result = JSON.parse(el?.getAttribute('wob-google-state') || '{}');
        const send = (name,fields) => el.dispatchEvent(new frame.contentWindow.CustomEvent(
          'wob-google-' + name,{detail:{request,...fields}}));
        if (el && result.request === request && result.state === 'listening' && !sent) {
          sent = true;
          spare?.remove();
          spare=null;
          spareAt=Infinity;
          end = Date.now()+(logout?9000:25000);
          if (confirming) send('confirm',{proof});
          else if (logout) el.dispatchEvent(new frame.contentWindow.CustomEvent('wob-member-logout',{detail:{request}}));
          else {
            let items=0;
            if(!memberPage) {
              try {items=JSON.parse(sessionStorage.getItem('bwStoreCheckout'))?.count||0;} catch {}
            }
            send('verify',{credential,proof,items});
          }
          credential = null;
        } else if (el && !sent && Date.now()-lastPing > 250) {
          lastPing = Date.now();
          send('ping');
        } else if (sent && result.request === request) {
          if (applying && !confirming && result.state==='handoff')return 'handoff';
          if (confirming && result.state==='notready' && retry++<1) {
            frame.remove();
            confirming=true;
            sent=false;
            lastPing=0;
            frame=wixFrame(de,true);
            end=Date.now()+26000;
            continue;
          }
          if(confirming && ['matched','restored','review','notready','unconfirmed'].includes(result.state)){
            return ['notready','unconfirmed'].includes(result.state)?'review':result.state;
          }
          if (logout && result.state === 'signedout') return result.state;
          if (!logout && result.state === 'verified' && !applying && current()) {
            applying = true;
            lock(true);
            end = Date.now()+32000;
            send('apply');
          } else if (result.state === 'member' ||
                     (applying && ['signed','registered','restored','review'].includes(result.state))) {
            return result.state;
          } else if (!['leaving','listening','checking','verified','applying','reconciling'].includes(result.state)) {
            fail(result.state);
            stop();
          }
        }
        await pause(95);
      }
      stop();
    } finally { spare?.remove();frame.remove(); }
  }

  // Wix can switch carts only after the parent checkout has reloaded. Do the
  // final comparison in that new session. This short-lived tab key has no login
  // authority and cannot redeem a cart without the matching signed-in member.
  const resumeKey='wobCartCheckV1';
  async function rememberCart(proof){
    const material=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('hand-off-v1\n'+proof));
    const key=hex(new Uint8Array(material));
    sessionStorage.setItem(resumeKey,JSON.stringify({key,memberPage,until:Date.now()+105000}));
  }
  async function finishCart() {
    let todo;
    try {
      todo=JSON.parse(sessionStorage.getItem(resumeKey));
      if(!todo || todo.memberPage!==memberPage)return;
      sessionStorage.removeItem(resumeKey);
    } catch {return;}
    if(!/^[a-f0-9]{64}$/.test(todo.key) || todo.until<Date.now() || todo.until>Date.now()+120000)return;
    const url=location.href;
    const here=()=>location.href===url;
    const notice=document.createElement('div');
    notice.setAttribute('role','status');
    notice.id='wob-cart-review';
    notice.style.cssText='display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;position:fixed;inset:0;z-index:2147483645;background:#faf9f2;color:#123914;font:600 19px/1.5 system-ui,sans-serif';
    notice.textContent=german?'Angemeldet. Dein Warenkorb wird geprüft…':'Signed in. Checking your cart…';
    const end=Date.now()+22000;
    while(!document.body && here() && Date.now()<end)await pause(60);
    if(!document.body||!here())return;
    notice.setAttribute('aria-live','polite');
    notice.setAttribute('tabindex','-1');
    document.body.append(notice);
    notice.focus({preventScroll:true});
    let navigating=false, warm;
    const clear=setTimeout(()=>notice.remove(),65000);
    try {
      // The parent was reloaded after Wix accepted the token. Load its
      // signed cart document in parallel, but keep the parent readiness
      // check and the independent member check before claiming any items.
      warm=wixFrame(german,true);
      while(here() && Date.now()<end){
        const ready=memberPage?document.querySelector('[data-hook="MyAccount-sectionTitle"]'):
          document.querySelector('[data-hook="MemberInfoBoxDataHook.logoutTextButton"]');
        if(ready)break;
        await pause(120);
      }
      if(!here())return;
      await pause(750);
      const state=await connect({de:german,proof:todo.key,current:here,confirming:true,warm,fail:()=>{}}).catch(()=>'review');
      if(!here())return;
      const empty=!memberPage && /It looks like your cart is empty|Warenkorb (ist )?(anscheinend )?leer|(?:Show items|Elemente anzeigen) \(0\)/i.test(document.body.innerText);
      if((state!=='matched' && !memberPage) || state==='review' || empty) {
        navigating=true;
        notice.textContent=german?'Dein Warenkorb wird geöffnet…':'Opening your cart…';
        location.replace((german?'/de':'')+'/cart-page?checkCart=1');
        return;
      }
    } finally {
      warm?.remove();
      if(!navigating){clearTimeout(clear);notice.remove();}
    }
  }
  finishCart().catch(()=>{});

  function separateOptions(root) {
    // When the direct button exists, do not offer a second Google consent flow via Wix.
    // The native email form, Facebook, password reset and all Wix approvals remain in Wix.
    const style=document.createElement('style');
    style.textContent='body:has(#wob-google-account iframe,#bw-checkout-choice [slot="google-account"] iframe) [data-testid="siteMembersDialogLayout"] :is([data-testid="googlenew"],[data-testid="googlenew-small"]){display:none!important}';
    document.head.append(style);
    if(!root) return;
    const sign=root.getElementById('loglabel'), join=root.getElementById('joinlabel');
    if(sign) sign.textContent=german?'Mit E-Mail anmelden':'Sign in with email';
    if(join) join.textContent=german?'Mit E-Mail registrieren':'Sign up with email';
    const startEmail=signup=>{
      const watcher=new MutationObserver(select);
      const end=()=>{watcher.disconnect();clearTimeout(timer);};
      const timer=setTimeout(end,9000);
      function select(){
        const layer=document.querySelector('[role="dialog"][data-testid="siteMembersDialogLayout"]');
        if(!layer) return;
        const inJoin=!!layer.querySelector('button[data-testid="switchToLogin"],button[data-testid="signUp.switchToSignUp"]');
        if(inJoin!==signup || layer.querySelector('input[type="password"]')) return;
        const button=layer.querySelector('[data-testid="switchToEmailLink"] button');
        if(!button || button.disabled) return;
        end();
        button.click();
      }
      watcher.observe(document.body,{subtree:true,childList:true});
      select();
    };
    for(const mode of ['login','join']) root.getElementById(mode)?.addEventListener('click',()=>startEmail(mode==='join'),true);
  }
  async function install(root,mount) {
    const host = mount || root.host;
    const panel = mount || root.querySelector('dialog[open]');
    const choices = mount || panel?.querySelector('.split');
    if (!choices || (root || document).getElementById('google-login') || window.google?.accounts?.id ||
        document.querySelector('script[src^="https://accounts.google.com/gsi/client"]')) return;
    const de = host.lang === 'de';
    const locationKey = () => mount ? location.pathname : location.href;
    const url = locationKey();
    let locked = false, generation = 0, used = false;
    const active = () => panel.isConnected && (mount || panel.open) && locationKey() === url &&
      (locked || !panel.hasAttribute('aria-busy')) && !document.querySelector('[data-testid="siteMembersDialogLayout"]');
    const box = document.createElement('div');
    box.id = 'google-login';
    const status = document.createElement('div');
    status.setAttribute('role','status');
    status.style.cssText = 'text-align:center;font:14px/1.35 system-ui,sans-serif;color:#405544';
    if(!mount){
      status.style.marginTop='5px';
      status.textContent = de?'Neu hier? Dein Shop-Profil ist privat.':'New here? We’ll create a private shop profile.';
    }
    const slot = document.createElement('div');
    slot.style.cssText = 'display:grid;justify-content:center;min-height:40px';
    // Google's own button and its document-scoped styles stay in the light DOM.
    const outlet = document.createElement('slot');
    outlet.name = slot.slot = 'google-account';
    box.append(mount ? slot : outlet,status);
    const css = document.createElement('style');
    css.textContent = '@media(max-height:700px){.inner{padding:10px 14px}.top{padding:0 10px}.order{padding-bottom:8px}h1{margin:10px 0;font-size:26px}.entry small{display:none}.entry{padding:7px 10px;min-height:48px}.divider{margin:6px 0}.split{gap:7px}}';
    if(!mount) box.prepend(css);
    const cancel = e => { if (locked) { e.preventDefault(); e.stopImmediatePropagation(); } };
    panel.addEventListener('cancel',cancel,true);
    let warm, idle;
    const discard = () => {clearTimeout(idle);warm?.remove();warm=null;};
    panel.addEventListener('close',()=>{ generation++;discard(); });
    window.addEventListener('pagehide',discard,{once:true});
    const lock = on => {
      if (locked === on) return;
      locked = on;
      for (const id of ['login','join','back','guest']) {
        const button = root?.getElementById(id);
        if (button) button.disabled = on;
      }
      if(mount){
        const next=document.querySelector('#comp-lywou9aw_r_comp-lbkw1ey8 button');
        if(next)next.disabled=on;
        const other=mount.querySelector('button');
        if(other)other.disabled=on;
      }
      if (on) panel.setAttribute('aria-busy','true');
      else panel.removeAttribute('aria-busy');
    };
    let expired = false;
    const remove = () => { expired = true; slot.remove(); box.remove(); };
    const timer = setTimeout(remove,12000);
    try {
      // Decline the enhanced path if this tab cannot carry a one-use handoff.
      const probe='wobMemberProbe-'+random(8);
      sessionStorage.setItem(probe,'1');
      sessionStorage.removeItem(probe);
      let proof = random(32);
      const nonce = hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(proof))));
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client?hl=' + (de?'de':'en');
      script.referrerPolicy='origin';
      script.async = true;
      const loaded = new Promise((ok,fail)=>{script.onload=ok;script.onerror=fail});
      document.head.append(script);
      await loaded;
      if (expired || !active()) return;
      let clickGeneration = generation;
      const prepare = () => {
        if(!active() || used) return;
        clickGeneration=generation;
        discard();
        // Only start Wix on an explicit Google click. The popup and Wix can load together.
        warm=wixFrame(de);
        idle=setTimeout(discard,90000);
      };
      const callback = async ({credential}) => {
        if (!credential || used || !active() || !box.isConnected || clickGeneration !== generation) return;
        used = true;
        clearTimeout(timer);
        const attempt = generation;
        const current = () => attempt === generation && active() && box.isConnected;
        slot.remove();
        status.textContent = de?'Anmeldung läuft…':'Signing in…';
        const fail = state => { box.dataset.result = state || 'unavailable'; };
        try {
          const pending=warm;
          clearTimeout(idle);
          warm=null;
          const state = await connect({de,proof,credential,current,lock,fail,warm:pending});
          if (!current()) {lock(false);return;}
          box.dataset.result = state;
          lock(true);
          status.textContent = mount?(de?'Angemeldet. Dein Konto wird geladen…':'Signed in. Opening your account…'):(de?'Angemeldet. Zurück zur Kasse…':'Signed in. Returning to checkout…');
          if(state==='handoff')await rememberCart(proof);
          if(state==='restored'||state==='review') {
            status.textContent=de?'Angemeldet. Bitte prüfe deinen Warenkorb.':'Signed in. Please review your cart.';
            location.replace((de?'/de':'')+'/cart-page?checkCart=1');
          } else location.reload();
          setTimeout(()=>lock(false),8000);
        } catch {
          lock(false);
          if (!box.dataset.result) fail('unavailable');
          status.textContent = de?'Bitte melde dich per E-Mail an oder fahre als Gast fort.':'Please sign in with email or continue as a guest.';
        } finally { proof = credential = null; }
      };
      const id = window.google.accounts.id;
      id.initialize({client_id:client,nonce,callback,ux_mode:'popup',auto_select:false,button_auto_select:false});
      choices.prepend(box);
      if(!mount) host.append(slot);
      id.renderButton(slot,{type:'standard',text:'continue_with',locale:de?'de':'en',
        click_listener:prepare,theme:'outline',size:'large',shape:'pill',
        width:Math.max(200,Math.min(394,choices.clientWidth-4))});
      const button = slot.querySelector('iframe');
      if (!button) stop();
      button.addEventListener('load',()=>{clearTimeout(timer);separateOptions(root);},{once:true});
    } catch { clearTimeout(timer);remove(); }
  }
  function accountTools() {
    const de = german;
    const h = document.querySelector('[data-hook="MyAccount-sectionTitle"]');
    const form = h?.closest('form');
    if (!form) return false;
    if(document.getElementById('wob-member-out')) return true;
    const button = document.createElement('button');
    button.id = 'wob-member-out';
    button.type = 'button';
    const label = de?'Abmelden':'Sign out';
    button.textContent = label;
    button.style.cssText = 'background:transparent;color:#133c20;font:600 16px/1.35 system-ui,sans-serif;cursor:pointer;text-decoration:underline;text-underline-offset:3px;display:block;margin:0 0 8px auto;padding:10px 6px;min-height:44px;border:0';
    button.onclick = async () => {
      if (button.disabled) return;
      const path=location.pathname;
      const current=()=>button.isConnected && location.pathname===path;
      button.disabled=true;
      button.textContent=de?'Abmeldung läuft…':'Signing out…';
      // A slow response or lost frame can hide a completed logout. Only this
      // action may reconnect once. Velo checks loggedIn() before signing out.
      for(let attempt=0;attempt<2 && current();attempt++){
        const outcome=await connect({de,logout:true,current,fail:()=>{}}).catch(()=>null);
        if(!current())return;
        if(outcome==='signedout') {
          location.replace((de?'/de':'')+'/category/all-products');
          return;
        }
        button.textContent=de?'Abmeldung wird geprüft…':'Checking sign-out…';
      }
      button.disabled=false;
      button.textContent=de?'Erneut abmelden':'Retry sign out';
    };
    form.before(button);
    return true;
  }
  let entryNode;
  function entry() {
    const item=document.querySelector('[data-bw-guest]');
    const page=item?.parentElement;
    const next=document.querySelector('#comp-lywou9aw_r_comp-lbkw1ey8 button');
    if(!next || !page || !page.getBoundingClientRect().width) return false;
    const description=page.firstChild;
    const note=german?
      'Mit Google ist dein neues Shop-Profil privat. Bei E-Mail oder Facebook ist es zunächst öffentlich.':
      'New shop profiles are private with Google and public by default with email or Facebook.';
    if(description?.nodeType===Node.TEXT_NODE && description.nodeValue!==note)description.nodeValue=note;
    if(document.getElementById('wob-google-account')) return true;
    if(!entryNode){
      const mount=entryNode=document.createElement('div');
      mount.lang=german?'de':'en';
      mount.id='wob-google-account';
      mount.style.cssText='max-width:100%;margin:16px auto 4px';
      const other=document.createElement('button');
      other.type='button';
      other.textContent=german?'E-Mail oder Facebook':'Email or Facebook';
      other.style.cssText='display:block;width:min(394px,calc(100% - 4px));cursor:pointer;background:#133c20;color:#fff;font:600 16px/1.35 system-ui,sans-serif;min-height:44px;border:0;border-radius:22px;margin:10px auto 0;padding:9px 16px';
      other.onclick=()=>{
        if(!mount.hasAttribute('aria-busy'))document.querySelector('#comp-lywou9aw_r_comp-lbkw1ey8 button')?.click();
      };
      mount.append(other);
      const css=document.createElement('style');
      css.textContent='body:has(#wob-google-account) #comp-lywou9aw_r_comp-lbkw1ey8{display:none!important}body:has(#wob-google-account) [data-bw-guest]{min-height:44px}';
      document.head.append(css);
      setTimeout(()=>{if(mount.isConnected && mount.clientWidth)install(null,mount).catch(()=>{});},450);
    }
    page.insertBefore(entryNode,item);
    return true;
  }
  function signedCheckout() {
    const box=document.querySelector('[data-hook="MemberInfoBox.root"]');
    const logout=box?.querySelector('[data-hook="MemberInfoBoxDataHook.logoutTextButton"]');
    if(!logout || box.querySelector('[data-hook="MemberInfoBoxDataHook.loginTextButton"]')) return false;
    if(getComputedStyle(box).display==='none') box.style.setProperty('display','block','important');
    return true;
  }
  const start = () => {
    if (memberPage) {
      if(!accountTools())entry();
      return;
    }
    const root = document.getElementById('bw-checkout-choice')?.shadowRoot;
    if (signedCheckout()) {clearInterval(poll);return;}
    if (!root?.querySelector('dialog[open]')) return;
    clearInterval(poll);
    install(root).catch(()=>{});
  };
  if (memberPage) {
    // Wix hydrates the account form and can replace the server-rendered node.
    let queued=false;
    const visitor=new MutationObserver(()=>{
      if(queued)return;
      queued=true;
      requestAnimationFrame(()=>{queued=false;if(/\/my-account\/?$/.test(location.pathname)) start();});
    });
    visitor.observe(document.documentElement,{subtree:true,childList:true});
    addEventListener('pagehide',()=>visitor.disconnect(),{once:true});
    start();
    return;
  }
  const poll = setInterval(start,120);
  setTimeout(()=>clearInterval(poll),23000);
  start();
})();
