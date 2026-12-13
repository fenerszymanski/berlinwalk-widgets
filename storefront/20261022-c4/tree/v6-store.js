import {treeVisitor} from './availability.js?v=berlin-tree-20261203-reservation1';

const channel='bw-tree-v6';
const product='1ee96867-9969-4bf4-ace5-8807b8b7362d';
const ticket=/^BT3:[A-Za-z0-9_-]{32}$/;
const steps=new Set(['search','result','another','add-tap','add-held','add-fail']);
export const isV6Page=()=>!new URLSearchParams(location.hash.slice(1)).has('bt') && new URL(location.href).searchParams.get('classic')!=='1';
export function classicLink(enable) {
  const url=new URL(location.href);
  if(enable)url.searchParams.set('classic','1');
  else url.searchParams.delete('classic');
  url.hash='';
  location.assign(url.href);
}
export function premium(app) {
  return app.variants().framed.find(v=>v.productId===product && v.choices?.Size==='30 x 40 cm'
    && v.choices.Paper==='Premium Matte' && v.choices.Frame==='Natural wood'
    && v.currency==='EUR' && Math.round(v.price*100)===7990);
}
export async function transfer(app,input,post) {
  const selected=premium(app);
  if(!selected||app.busy()||!input?.title||input.trees?.length!==1)return 'failed';
  const attempt=crypto.randomUUID(),visitor=treeVisitor();
  let started=false;
  try {
    const hold=await post({phase:'begin',visitor,attempt,input,cartMatches:app.matchList()});
    if(['reserved','sold'].includes(hold.status))return hold.status;
    if(hold.status==='already_added')return 'checkCart';
    if(hold.status!=='pending'||!ticket.test(hold.ref)||hold.title!==input.title)return 'failed';
    const current=premium(app);
    if(app.busy()||!current)return 'failed';
    started=true;
    const ok=await app.add(current,{'Name on the print':hold.title,'Tree match':hold.ref});
    if(!ok)return 'checkCart';
    const finish={phase:'finish',visitor,attempt,ref:hold.ref};
    // Only the inventory acknowledgement may be retried. Never repeat a Wix cart mutation.
    const final=await post(finish).catch(()=>post(finish));
    return final.status==='mine'?'added':'checkCart';
  }catch{return started?'checkCart':'failed';}
}
export function mountV6(host,app){
  const area=host.querySelector('[data-v6-slot]'), frame=document.createElement('iframe');
  const src=new URL('../tree-v6/index.html',import.meta.url);
  const lang=app.german?'de':'en', de=app.german;
  src.searchParams.set('lang',lang);
  const params=new URLSearchParams(location.search);
  if(['gleisdreieck','tempelhof','britz','welt'].includes(params.get('park')))src.searchParams.set('park',params.get('park'));
  if(['date','proposal','picnic','coffee'].includes(params.get('memory')))src.searchParams.set('memory',params.get('memory'));
  if(/^#(ort|place|jahr|year|map|karte|handschrift|handwriting)$/.test(location.hash))src.hash=location.hash;
  const loader=area.querySelector('[role=status]'), fallback=area.querySelector('button');
  let done=false,ready=false,adding=false,height=1250;
  const scope=new AbortController();
  const post=async data=>{
    const url=new URL(app.config.mailUrl,location.href);
    url.searchParams.set('action','treePrintCart');
    const res=await fetch(url,{method:'POST',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',
      signal:AbortSignal.timeout(10500),headers:{'content-type':'application/json'},body:JSON.stringify(data)});
    if(!res.ok)throw Error('TREE_CART_UNAVAILABLE');
    return res.json();
  };
  const showError=()=>{
    if(done||ready)return;
    loader.textContent=de?'Die Karte konnte nicht geladen werden.':'The map could not be loaded.';
    frame.style.display='none';
    fallback.hidden=false;
  };
  const timeout=setTimeout(showError,30000);
  fallback.addEventListener('click',()=>classicLink(true),{signal:scope.signal});
  function resize(){
    const w=area.clientWidth;
    const next=w<=850?height+'px':'clamp(670px,85dvh,930px)';
    if(w>0 && frame.style.height!==next)frame.style.height=next;
  }
  let raf=0;
  const schedule=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(resize);};
  const observer=new ResizeObserver(schedule);observer.observe(area);
  async function message(e){
    if(done||!frame.contentWindow||e.source!==frame.contentWindow||e.origin!==src.origin||e.data?.channel!==channel)return;
    const {type,input,step}=e.data;
    if(type==='height'&&Number.isFinite(e.data.height)){
      height=Math.max(500,Math.min(4500,Math.ceil(e.data.height)));resize();return;
    }
    if(type==='ready'){
      ready=true;clearTimeout(timeout);loader.hidden=true;fallback.hidden=true;
      frame.style.display='block';frame.style.opacity='1';resize();return;
    }
    if(type==='legacy'&&!adding){classicLink(true);return;}
    if(type==='step'&&steps.has(step)){app.track(step);return;}
    if(!ready||adding||type!=='add')return;
    adding=true;
    let status='failed';
    try{status=await transfer(app,input,post);}finally{
      adding=false;
      if(!done)frame.contentWindow?.postMessage({channel,type:'result',status},src.origin);
    }
  }
  window.addEventListener('message',message,{signal:scope.signal});
  // Project through the custom element's slot. Rebuilding the shadow cart or shop bar
  // therefore does not detach the iframe or clear a shopper's in-progress design.
  frame.slot='tree-v6';
  frame.title=de?'Deinen Berliner Baum gestalten':'Design your Berlin tree';
  frame.referrerPolicy='origin';
  frame.style.cssText='display:block;width:100%;height:clamp(670px,85dvh,930px);min-width:0;border:0;opacity:0;background:#faf9f2';
  frame.src=src.href;
  app.owner.appendChild(frame);resize();
  return {host,rebind(next){app=next;if(frame.parentNode!==next.owner)next.owner.appendChild(frame);resize();},
    destroy(){done=true;clearTimeout(timeout);scope.abort();observer.disconnect();cancelAnimationFrame(raf);frame.remove();}};
}
