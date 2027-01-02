// Filters on the store's product lists (21 Dec 2026, Yusuf: "ürünler listelenirken olan filtrelemeleri geliştirelim").
// Pure functions: what a card can be filtered by, how many cards every choice leaves, the address parameters and the markup.
// design2.js draws the list and handles the taps. The address is the only state, so a filtered list can be shared and survives Back.
// Inside one filter the choices add up (black or blue), different filters narrow (black and Trains & buses).
import {HOME_THEMES,HOME_TYPES,homeType,matchesTopic} from './design2-catalog.js?v=bezirk15-270102-v1';

export const FILTER_MIN_CARDS=10;
// One choice per colour family: the lists use 33 garment colour names ("Asphalt", "RS Sport Grey"), nobody searches by those.
// tests/listing-filters.test.mjs keeps every colour of apparel-card-colors.js in exactly one family.
export const COLOR_FAMILIES=[
 ['black','Black','Schwarz','#202020',['Black','Ceramic Black']],
 ['white','White','Weiß','#FFFFFF',['White']],
 ['beige','Natural & beige','Natur & Beige','#E6DAC0',['Natural','Sand','Heather Dust','Cement']],
 ['grey','Grey','Grau','#8D9190',['RS Sport Grey','ring spun sports grey','Ring Spun Sports Grey','Ash','Ice Grey','Charcoal','Dark Grey','Asphalt','Dark Heather','Paragon']],
 ['blue','Blue','Blau','#1F4A8F',['Navy','Heather Navy','True Royal','Sky','Light Blue','Stone Blue','Deep Teal','Ceramic Blue']],
 ['green','Green','Grün','#4B6B4A',['Military Green','Forest Green','Forest','Heather Mint','Pistachio','Ceramic Green']],
 ['red','Red','Rot','#A32638',['Maroon','Red','Ceramic Red']],
 ['yellow','Yellow','Gelb','#E9B93A',['Daisy','Mustard','Ceramic Yellow']],
 ['brown','Brown','Braun','#5F3527',['Cocoa','Dark Chocolate']],
 ['pink','Pink','Rosa','#E59AB1',['Ceramic Pink']],
];
export const colorFamily=name=>COLOR_FAMILIES.find(f=>f[4].includes(name))?.[0]||null;

const TYPES=[...HOME_TYPES,['explore','Audio walks & guides','Audiotouren & Guides']];
const LABELS={type:['Product','Produkt'],theme:['Theme','Thema'],color:['Colour','Farbe'],size:['Poster size','Postergröße'],district:['District','Bezirk'],format:['Format','Format']};
const FORMATS=[['all','All','Alle'],['printed','Printed','Gedruckt'],['digital','Digital','Digital']];
export const FILTER_KEYS=['type','theme','color','size','district'];
// The parameters another list of the same shelf may keep (Hoodies after T-shirts, German after English).
export const CARRIED_KEYS=[...FILTER_KEYS,'sort'];

// "30x40 cm", "30 x 40 cm" and "30 × 40 cm" are one size.
export function sizeKey(value){const m=/^\s*(\d+)\s*[x×]\s*(\d+)\s*cm\s*$/i.exec(value||'');return m?m[1]+'x'+m[2]:null;}

// What one card stands for. `members` are the products behind it: both shirt qualities, or a print and its file.
export function cardValues(members,{sizes=()=>[],colors=()=>[],districts=()=>[]}={}){
 const all=fn=>[...new Set(members.flatMap(fn).filter(Boolean))];
 return {
  type:all(p=>[homeType(p),p.categoryIds?.some(c=>c==='audio'||c==='guides')?'explore':null]),
  theme:all(p=>HOME_THEMES.filter(t=>matchesTopic(t,p)).map(t=>t.key)),
  color:all(p=>colors(p).map(colorFamily)),
  size:all(p=>sizes(p).map(sizeKey)),
  district:all(districts),
 };
}

function optionsOf(key,cards,districts,wanted){
 const used=new Set([...cards.flatMap(c=>c.values[key]||[]),...(key==='size'?[]:wanted)]);
 if(key==='theme')return HOME_THEMES.filter(t=>used.has(t.key)).map(t=>({key:t.key,en:t.en,de:t.de}));
 // Keep the combined choice on old ?type=explore links only.
 if(key==='type')return TYPES.filter(([k])=>used.has(k)&&(k!=='explore'||wanted.includes(k))).map(([k,en,de])=>({key:k,en,de}));
 if(key==='color')return COLOR_FAMILIES.filter(([k])=>used.has(k)).map(([k,en,de,swatch])=>({key:k,en,de,swatch}));
 if(key==='district')return districts.filter(d=>used.has(d.slug)).map(d=>({key:d.slug,en:d.name,de:d.name}));
 return [...used].sort((a,b)=>{const [aw,ah]=a.split('x').map(Number),[bw,bh]=b.split('x').map(Number);return aw*ah-bw*bh||aw-bw;}).map(k=>({key:k,en:k.replace('x',' × ')+' cm',de:k.replace('x',' × ')+' cm'}));
}
// `use` names the filters this list may offer. A filter with fewer than two choices tells the shopper nothing, so it stays out,
// unless the address already asks for it: black T-shirts, then Baby T-shirts, says "nothing in black" instead of showing white ones.
export function buildFilterList(cards,{use=FILTER_KEYS,districts=[],format=null,search=''}={}){
 const q=new URLSearchParams(search),wanted=key=>(q.get(key)||'').split(',').filter(Boolean);
 const facets=cards.length<FILTER_MIN_CARDS?[]:FILTER_KEYS.filter(k=>use.includes(k)).map(key=>({key,options:optionsOf(key,cards,districts,wanted(key))}))
  .filter(f=>f.options.length>1||f.options.some(o=>wanted(f.key).includes(o.key)));
 return {cards,facets,format};
}
// Unknown values in an address are ignored, never an error and never an empty list.
export function readSelection(search,list){
 const q=new URLSearchParams(search),selected={};
 for(const {key,options} of list.facets){
  const known=new Set(options.map(o=>o.key));
  const wanted=(q.get(key)||'').split(',').filter(v=>known.has(v));
  if(wanted.length)selected[key]=options.map(o=>o.key).filter(v=>wanted.includes(v));
 }
 return selected;
}
// `keys` are the filters the list offers. Another one in the address (a poster size on the list of files) waits there untouched.
export function writeSelection(url,selected,keys=FILTER_KEYS){
 for(const key of keys){
  if(selected[key]?.length)url.searchParams.set(key,selected[key].join(','));else url.searchParams.delete(key);
 }
 return url;
}
const fits=(card,selected,skip)=>Object.entries(selected).every(([key,values])=>key===skip||values.some(v=>card.values[key]?.includes(v)));
export const countFor=(cards,selected)=>cards.filter(card=>fits(card,selected)).length;
// Each number answers "how many products do I see with this choice", with the other filters as they are.
// Once a filter has a choice, a second one adds to it: `adds` is how many products come on top ("+5").
export function filterView(list,selected){
 const shown=list.cards.filter(card=>fits(card,selected)),counts={},adds={};
 for(const {key,options} of list.facets){
  const pool=list.cards.filter(card=>fits(card,selected,key));
  counts[key]=Object.fromEntries(options.map(o=>[o.key,pool.filter(card=>card.values[key]?.includes(o.key)).length]));
  const rest=selected[key]?.length?pool.filter(card=>!selected[key].some(v=>card.values[key]?.includes(v))):null;
  adds[key]=rest?Object.fromEntries(options.filter(o=>!selected[key].includes(o.key)).map(o=>[o.key,rest.filter(card=>card.values[key]?.includes(o.key)).length])):{};
 }
 // Printed and digital are lists of their own: a file has no poster size, so a filter that list does not have is left out of its number.
 const free={};
 const formats=list.format?Object.fromEntries(Object.entries(list.format.cards).map(([name,cards])=>{
  const own=Object.fromEntries(Object.entries(selected).filter(([key])=>cards.some(c=>c.values[key]?.length)));
  free[name]=cards.length>0&&!!selected.size?.length&&!own.size;
  return [name,cards.filter(card=>fits(card,own)).length];
 })):{};
 const active=Object.values(selected).reduce((n,v)=>n+v.length,0)+Number(!!list.format&&list.format.value!=='all');
 return {shown,counts,adds,formats,free,total:list.cards.length,active};
}

export const countText=(shown,total,de)=>{
 const noun=n=>de?(n===1?'Produkt':'Produkte'):(n===1?'product':'products');
 return shown===total?`${total} ${noun(total)}`:de?`${shown} von ${total} Produkten`:`${shown} of ${total} products`;
};
// What a screen reader says for a choice: the number alone would mean nothing.
export const optionName=(name,n,de,add)=>add==null?`${name}, ${countText(n,n,de)}`:de?`${name}, ${add} ${add===1?'weiteres Produkt':'weitere Produkte'}`:`${name}, ${add} more ${add===1?'product':'products'}`;
export const optionCount=(n,add)=>add==null?String(n):'+'+add;
// A file is printed in any size, so its number stays the same when a poster size is chosen. Say so next to it.
export const formatCount=(view,name,de)=>view.formats[name]+(view.free[name]?(de?' · jede Größe':' · any size'):'');
export const showText=(n,de)=>n?(de?`${n} ${n===1?'Produkt':'Produkte'} anzeigen`:`Show ${n} ${n===1?'product':'products'}`):(de?'Keine passenden Produkte':'No matching products');

const CHEVRON='<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SLIDERS='<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false"><path d="M3 6h7M15 6h2M3 14h2M10 14h7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="12.5" cy="6" r="2.2" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="7.5" cy="14" r="2.2" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';
const label=(key,de)=>LABELS[key][de?1:0];
const swatchDot=o=>o.swatch?`<i class="d2-filter-dot" style="--swatch:${o.swatch}" aria-hidden="true"></i>`:'';

// The chips under the bar: what is on right now, each one tap to take away.
export function appliedHtml(list,selected,{de,esc,close}){
 const chip=(key,value,name,dot='')=>`<button type="button" data-d2-drop="${key}" value="${esc(value)}" aria-label="${esc((de?'Filter entfernen: ':'Remove filter: ')+name)}">${dot}${esc(name)}${close}</button>`;
 const format=list.format&&FORMATS.find(([k])=>k!=='all'&&k===list.format.value);
 const chips=[...(format?[chip('format',format[0],de?format[2]:format[1])]:[]),...list.facets.flatMap(({key,options})=>options.filter(o=>selected[key]?.includes(o.key)).map(o=>chip(key,o.key,de?o.de:o.en,swatchDot(o))))];
 return chips.length?chips.join('')+`<button type="button" class="d2-filter-reset" data-d2-filter-clear>${de?'Alle löschen':'Clear all'}</button>`:'';
}
// On a phone filters and sorting share one row that scrolls sideways (oneRow, 2 Jan 2027): the sorting is its last button, the number of products waits beside it for screen readers and shows once a filter is on.
export function filterBarHtml(list,selected,view,{de,esc,close,sortBar,oneRow=false,sortSelect=''}){
 const facets=[...(list.format?['format']:[]),...list.facets.map(f=>f.key)];
 if(!facets.length)return sortBar;
 const badge=n=>`<b class="d2-filter-badge"${n?'':' hidden'}>${n}</b>`;
 const chosen=key=>key==='format'?(list.format.value==='all'?0:1):selected[key]?.length||0;
 const open=facets.map(key=>`<button type="button" class="d2-facet" data-d2-facet="${key}" aria-haspopup="dialog" aria-expanded="false" aria-controls="d2-filter">${esc(label(key,de))}${badge(chosen(key))}${CHEVRON}</button>`).join('');
 const box=(key,body)=>`<fieldset data-d2-facet-box="${key}"><legend>${esc(label(key,de))}</legend><div class="d2-filter-options">${body}</div></fieldset>`;
 const format=list.format?box('format',FORMATS.map(([k,en,dt])=>`<label class="d2-filter-option"><input type="radio" name="format" value="${k}" data-d2-format${list.format.value===k?' checked':''}><span>${esc(de?dt:en)} <small>${formatCount(view,k,de)}</small></span></label>`).join('')):'';
 const groups=list.facets.map(({key,options})=>box(key,options.map(o=>{
  const on=!!selected[key]?.includes(o.key),n=view.counts[key][o.key],add=n?view.adds[key][o.key]:undefined;
  return `<label class="d2-filter-option"><input type="checkbox" name="${key}" value="${esc(o.key)}" data-name="${esc(de?o.de:o.en)}" aria-label="${esc(optionName(de?o.de:o.en,n,de,add))}" data-d2-filter${on?' checked':''}${!n&&!on?' disabled':''}><span>${swatchDot(o)}${esc(de?o.de:o.en)} <small>${optionCount(n,add)}</small></span></label>`;
 }).join(''))).join('');
 const sorter=oneRow?sortSelect.replace('</label>',()=>CHEVRON+'</label>'):'';
 return `<div class="d2-tools bw-raw${oneRow?' d2-one-row':''}" data-d2-tools>
  <div class="d2-facets" role="group" aria-label="${sorter?(de?'Produkte filtern und sortieren':'Filter and sort products'):de?'Produkte filtern':'Filter products'}">${open}${sorter}</div>
  ${sortBar}
  <div class="d2-applied" data-d2-applied role="group" aria-label="${de?'Aktive Filter':'Active filters'}"${view.active?'':' hidden'}>${appliedHtml(list,selected,{de,esc,close})}</div>
  <dialog class="d2-filter" id="d2-filter" aria-label="${de?'Produkte filtern':'Filter products'}">
   <div class="d2-filter-head"><strong>Filter</strong><button type="button" data-d2-filter-close aria-label="${de?'Filter schließen':'Close filters'}">${close}</button></div>
   <div class="d2-filter-body">${format}${groups}</div>
   <p class="d2-filter-status" role="status"></p>
   <div class="d2-filter-foot"><button type="button" class="d2-filter-reset" data-d2-filter-clear${view.active?'':' hidden'}>${de?'Alle löschen':'Clear all'}</button><button type="button" class="d2-filter-show" data-d2-filter-close>${esc(showText(view.shown.length,de))}</button></div>
  </dialog>
 </div>`;
}
// After the cards: the message for a combination that fits nothing, and the button that follows the list on the way down.
export function filterTailHtml(list,view,{de}){
 if(!list.facets.length&&!list.format)return '';
 return `<div class="d2-empty d2-filter-none bw-raw" data-d2-filter-none${view.shown.length?' hidden':''}><h2>${de?'Dazu passt gerade nichts.':'Nothing fits these filters.'}</h2><p>${de?'Nimm einen Filter heraus, dann siehst du wieder mehr.':'Take one filter away to see more again.'}</p><button type="button" class="outline" data-d2-filter-clear>${de?'Alle Filter löschen':'Clear all filters'}</button></div>
 <button type="button" class="d2-filter-pill bw-raw" data-d2-facet="" aria-haspopup="dialog" aria-controls="d2-filter" hidden>${SLIDERS}Filter<b class="d2-filter-badge"${view.active?'':' hidden'}>${view.active}</b></button>`;
}
