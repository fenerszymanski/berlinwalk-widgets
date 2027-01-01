(()=>{
if(window.__wobFreePlannerLoader20261113)return;window.__wobFreePlannerLoader20261113=true;
const PATH='/berlin-trip-planner',TAG='bw-berlin-trip-planner-page',ORIGIN='https://planner.berlinwalk.com';
const FRAME=TAG+' iframe[data-wob-free-planner]',ROOT='html[data-wob-free-planner="1"]';
const on=()=>location.pathname.replace(/\/+$/,'').toLowerCase().replace(/^\/de(?=\/)/,'')===PATH;
// CLS 8 Dec 2026: the frame starts at the planner's measured first-screen height (659 px below 768 px wide, 735 px above; was a fixed 780 px) and keeps its last real height when Wix re-renders and remounts it.
let lastH=0;const startH=()=>lastH||(innerWidth<768?659:735);
function measure(frame){frame.contentWindow?.postMessage({type:'wob-planner-measure'},ORIGIN);}
function mount(el){
  if(!on()||el.querySelector('iframe[data-wob-free-planner]'))return;
  const frame=document.createElement('iframe');
  frame.dataset.wobFreePlanner='1';const incoming=new URLSearchParams(location.search),tracking=new URLSearchParams();for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','planner_ref']){const v=incoming.get(k);if(v&&/^[a-zA-Z0-9_:.-]{1,160}$/.test(v))tracking.set(k,v);}frame.src=ORIGIN+'/free-planner/index.html'+(tracking.size?'?'+tracking:'');frame.title='Free Berlin Trip Planner';
  frame.style.cssText='display:block;width:100%;height:'+startH()+'px;border:0;background:#fafaf5';
  frame.loading='eager';frame.referrerPolicy='no-referrer';
  frame.addEventListener('load',()=>measure(frame));
  el.style.cssText='display:block;width:100%;height:auto;min-height:0;background:#fafaf5';
  if(location.pathname.startsWith('/de/')){
    const note=document.createElement('p');note.lang='de';note.textContent='Der kostenlose Berlin-Reiseplaner ist auf Englisch.';
    note.style.cssText='font:500 15px/1.5 system-ui;color:#123d18;background:#f1efe3;padding:10px 18px;margin:0;text-align:center';
    frame.title='Berlin-Reiseplaner auf Englisch';el.replaceChildren(note,frame);
  }else el.replaceChildren(frame);
}
function check(){
  if(!on()){document.documentElement.removeAttribute('data-wob-free-planner');return;}
  document.documentElement.setAttribute('data-wob-free-planner','1');
  if(!document.getElementById('bw-free-planner-page-style')){
    const style=document.createElement('style');style.id='bw-free-planner-page-style';
    style.textContent=`${ROOT} header#comp-mq1axeyn{display:none!important}
${ROOT} #comp-mq1axexj .comp-mq1axexj-container,${ROOT} #comp-mscayd1a{grid-template-rows:auto!important;min-height:0!important;height:auto!important}
${ROOT} #comp-mscayd1a,${ROOT} #comp-msnricyu{width:100%!important;min-width:0!important;min-height:0!important;height:auto!important;margin:0!important;place-self:stretch!important}
${ROOT} ${TAG}{display:block!important;width:100%!important;height:auto!important;min-height:0!important}`;
    document.head.append(style);
    const preconnect=document.createElement('link');preconnect.rel='preconnect';preconnect.href=ORIGIN;document.head.append(preconnect);
  }
  const title=location.pathname.startsWith('/de/')?'Kostenloser Berlin-Reiseplaner auf Englisch | Walk of Berlin':'Free Berlin Trip Planner | Walk of Berlin';
  if(document.title!==title)document.title=title;
  const description=location.pathname.startsWith('/de/')?'Plane deinen Berlin-Aufenthalt Schritt für Schritt auf Englisch. Den ersten Tag siehst du kostenlos. Den vollständigen Plan und das PDF erhältst du mit meinem E-Mail-Abo.':'Build your Berlin itinerary step by step. Preview your first day free, then subscribe to my Berlin emails for your complete plan and PDF.';
  for(const selector of ['meta[name="description"]','meta[property="og:description"]']){const m=document.querySelector(selector);if(m&&m.content!==description)m.content=description;}
  document.querySelectorAll(TAG).forEach(mount);
}
addEventListener('message',event=>{
  if(!on()||event.origin!==ORIGIN||event.data?.type!=='wob-planner-height')return;
  const frame=document.querySelector(FRAME);
  if(!frame||event.source!==frame.contentWindow||!Number.isFinite(event.data.height)||event.data.height<=0)return;
  lastH=Math.min(16000,Math.max(240,Math.ceil(event.data.height)));frame.style.height=lastH+'px';
});
if(!customElements.get(TAG))customElements.define(TAG,class extends HTMLElement{connectedCallback(){mount(this)}});
new MutationObserver(check).observe(document.documentElement,{childList:true,subtree:true});
addEventListener('popstate',check);check();
})();
