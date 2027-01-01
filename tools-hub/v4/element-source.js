import {createCatalog} from './catalog.js';
import {mountCatalog} from './controller.js';
import shortLeads from './short-leads.json';
import css from './catalog.css';

const ASSETS='https://fenerszymanski.github.io/berlinwalk-widgets/tools-hub/v4/';
const DATA='https://fenerszymanski.github.io/berlinwalk-widgets/tools-hub/data.json';
// Wix can replace the element once after a visitor starts typing. Hand the
// parsed catalogue and unfinished search only to the same page and source.
// Nothing is written to storage, the URL or analytics.
let handoff;
function remember(record) {
  handoff=record;
  setTimeout(()=>{if(handoff===record)handoff=null},2500);
}
class ToolsCatalog extends HTMLElement {
  connectedCallback() {
    if(this._started)return;
    this._started=true;
    this._inPage=!!this.closest('#comp-mp3h6ahr') && ['/berlin-tools','/berlin-tools/'].includes(location.pathname);
    this._pageURL=location.href;
    this._url=this.getAttribute('data-url')||DATA;
    const saved=this._inPage && handoff?.page===location.href && handoff.url===this._url ? handoff : null;
    if(this._inPage)handoff=null;
    this.setAttribute('data-bw-catalog-version','4');
    this.innerHTML=`<style>${css}</style><div class="bw-hub-v4"></div>`;
    this._root=this.querySelector('.bw-hub-v4');
    this._load(saved);
  }
  async _load(saved) {
    this._request?.abort();
    const request = this._request = new AbortController();
    const timeout = setTimeout(()=>request.abort(),7500);
    delete this.dataset.error;
    this._root.innerHTML='<div class="notice"><p role="status">Loading Berlin tools…</p></div>';
    try {
      let catalog=saved?.catalog;
      if(!catalog) {
        const response=await fetch(this._url,{credentials:'omit',cache:'no-cache',signal:request.signal});
        if(!response.ok)throw Error('Tools HTTP '+response.status);
        const data=await response.json();
        if(!Array.isArray(data.tools)||!Array.isArray(data.hubCategories))throw Error('Invalid catalog');
        if(!this.isConnected || this._request !== request)return;
        catalog=createCatalog(data,shortLeads,ASSETS);
      }
      this._catalog=catalog;
      this._unmount=mountCatalog(this._root,catalog,()=>{
        this._pageURL=location.href;
        this._fit();
      },saved?.draft);
      this._observer=new ResizeObserver(()=>this._fit());
      this._observer.observe(this._root);
      this.dataset.ready='true';
      this.dispatchEvent(new CustomEvent('bw-catalog-ready',{bubbles:true}));
      this._fit();
    } catch(error) {
      if(!this.isConnected || this._request !== request)return;
      this.dataset.error='true';
      this._root.innerHTML=`<div class="notice"><h1>Berlin Tools</h1><p role="alert">The list could not load. You can try again or open a tool directly.</p>
        <button type="button">Try again</button>
        <a href="/tools/transport-ticket-calculator">Transport tickets</a>
        <a href="/berlin-dates-check">Date check</a></div>`;
      this._root.querySelector('button').addEventListener('click',()=>this._load(),{once:true});
      this._fit();
      console.warn('Berlin Tools could not load:',error.message);
    } finally {
      clearTimeout(timeout);
    }
  }
  _fit() {
    const box=document.getElementById('comp-mp3h6ahr');
    if(!box||!box.contains(this))return;
    const height=Math.ceil(this.getBoundingClientRect().height);
    if(!height||height===this._height)return;
    this._height=height;
    const section=document.getElementById('comp-mp3h654p');
    for(const id of ['comp-mp3h6ahr','comp-mp3h654p_relative','comp-mp3h654p']) {
      const el=document.getElementById(id);if(!el)continue;
      el.style.setProperty('height','auto','important');
      el.style.setProperty('min-height','0','important');
      el.style.setProperty('max-height','none','important');
      el.style.setProperty('overflow','visible','important');
      el.style.setProperty('aspect-ratio','auto','important');
    }
    if(section) {
      for(const el of section.querySelectorAll('.comp-mp3h654p-container,[data-testid="responsive-container-content"]')) {
        el.style.setProperty('height','auto','important');
        el.style.setProperty('min-height','0','important');
        el.style.setProperty('grid-template-rows','minmax(0,auto)','important');
      }
    }
  }
  disconnectedCallback() {
    this._request?.abort();
    this._request=null;
    const draft=this._unmount?.();
    this._unmount=null;
    if(this._inPage && this._catalog && this.dataset.ready==='true' && this._pageURL===location.href) {
      remember({page:this._pageURL,url:this._url,catalog:this._catalog,draft});
    }
    this._catalog=null;
    this._observer?.disconnect();
    this._started=false;
    this._height=0;
    delete this.dataset.ready;
  }
}
if(!customElements.get('bw-tools-catalog-v4'))customElements.define('bw-tools-catalog-v4',ToolsCatalog);
if(!customElements.get('bw-tools-hub'))customElements.define('bw-tools-hub',class extends ToolsCatalog {});

// The Wix script can be cached independently of the page-level loader. Upgrade
// a previously registered legacy instance only once the new catalog is ready.
function upgradeLegacy() {
  if(location.pathname.replace(/\/+$/,'')!=='/berlin-tools')return;
  const old=document.querySelector('#comp-mp3h6ahr bw-tools-hub');
  if(!old||old.dataset.bwCatalogVersion==='4')return;
  if(old.parentElement.querySelector('bw-tools-catalog-v4'))return;
  const next=document.createElement('bw-tools-catalog-v4');
  const dataUrl=old.getAttribute('data-url');if(dataUrl)next.setAttribute('data-url',dataUrl);
  next.style.cssText='position:absolute;visibility:hidden;width:100%;top:0;left:0';
  next.addEventListener('bw-catalog-ready',()=>{
    old.style.setProperty('display','none','important');old.setAttribute('aria-hidden','true');
    next.style.cssText='';next._fit();
  },{once:true});
  old.after(next);
}
// Keep legacy upgrades available on Wix client-side navigation. Mutations
// inside search results and unrelated app components do not need a page scan.
const watcher=new MutationObserver(records=>{
  if(location.pathname.replace(/\/+$/,'')!=='/berlin-tools')return;
  for(const record of records)for(const node of record.addedNodes) {
    if(node.nodeType!==1)continue;
    if(node.matches('bw-tools-hub')||node.querySelector('bw-tools-hub')) {
      upgradeLegacy();
      return;
    }
  }
});
watcher.observe(document.documentElement,{childList:true,subtree:true});
upgradeLegacy();
