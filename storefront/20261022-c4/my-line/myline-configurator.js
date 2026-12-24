// My Line: the configurator of the product page. storefront-element.js (mountLine) calls mountMyLine(frame, ...) with an empty
// element of the page; everything is drawn into that element's own shadow root, so the page scrolls as one and the store's
// styles stay out. Until 22 Dec 2026 this module ran in an iframe with a fixed height, which gave the page a second scroll.
const DIR=new URL('./',import.meta.url).href
// Fonts cannot be declared inside a shadow root. Fraunces, Space Grotesk and Wobby are the store's own; the label face is added once.
let labelFace
export async function mountMyLine(frame,{lang,css}){
const root=frame.shadowRoot||frame.attachShadow({mode:'open'})
// Every listener of this drawing ends with it (see the 15 minute reset in save()).
const life=new AbortController(),{signal}=life
if(!labelFace){
  labelFace=new FontFace('MlPlex',`url(${DIR}IBMPlexMono-SemiBold.ttf)`,{display:'swap'})
  document.fonts.add(labelFace)
}
const sheet=document.createElement('link'),holder=document.createElement('div')
sheet.rel='stylesheet'
sheet.href=css
holder.id='myline'
holder.lang=lang
holder.style.visibility='hidden'
sheet.onload=sheet.onerror=()=>{holder.style.visibility=''}
root.replaceChildren(sheet,holder)
const bridge=frame.mlBridge
// Height of the store bar that stays at the top of the screen; it gets lower on phones after some scrolling.
function barHeight(){
  const bar=frame.parentNode?.querySelector?.('.d2-bar')
  const height=bar&&getComputedStyle(bar).position==='sticky'?Math.ceil(bar.getBoundingClientRect().height):0
  if(frame.style.getPropertyValue('--ml-top')!==height+'px')frame.style.setProperty('--ml-top',height+'px')
  return height
}
barHeight()
// 19 Dec 2026 (Yusuf: "soru işaretleri ... nerede varsa", then "ürün sayfalarını da kontrol et"): marks the store fonts lack are drawn as SVG, not typed; a browser without a fallback font showed a boxed "?" (the My Line fonts have no fullwidth plus).
const ML_PLUS='<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false" style="vertical-align:-.125em"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
const boot=frame.mlBoot?.lang===lang?frame.mlBoot:null
// A cached text file from before the three purposes has no forLove: read the current one instead.
const words=Promise.resolve(boot?.words).then(value=>value?.forLove?value:fetch(DIR+'texts.'+lang+'.json'+new URL(import.meta.url).search).then(r=>r.json()))
const $=id=>root.getElementById(id)
const key='myline-'+lang, ttl=900000
const api='https://app.berlinwalk.com/api/'
const stock=Promise.resolve(boot?.stock).then(value=>value||fetch(api+'myline',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({op:'availability'}),credentials:'omit',cache:'no-store'}).then(r=>r.json()).catch(()=>({})))
const [t,available]=await Promise.all([words,stock])
if(!available.formats?.length){$('myline').textContent=t.closed}
else {
let expiry, revision=0, timer, url, options=[]
// Three purposes (21 Dec 2026): love is the default, own is free, work reads and behaves as before.
// Every purpose keeps its own texts in s.p, so switching back never loses them.
const PURPOSES=['love','own','work']
const forParam=PURPOSES.includes(frame.mlFor)?frame.mlFor:''
const sect={love:t.forLove,own:t.forOwn}
const blank={
  love:()=>({a:'',b:'',years:'',stats:'',moment:'',momentText:'',selection:''}),
  own:()=>({who:'',endA:'',endB:'',years:'',stats:'',moment:'',momentText:'',selection:''}),
  work:()=>({who:t.example,years:t.dates,stats:''})
}
// Take a saved draft back in, also one saved by the page before the three purposes (top-level who, years, stats).
function revive(saved){
  const next={step:1,query:{}}
  if(saved&&typeof saved==='object'){
    for(const k of ['step','home','work','key','pick','routeKey','format','names','visitor','attempt','src','lastDesign','forApplied','time'])
      if(saved[k]!==undefined)next[k]=saved[k]
    if(saved.query&&typeof saved.query==='object')next.query=saved.query
    if(saved.p&&typeof saved.p==='object'){
      next.purpose=saved.purpose
      next.p=saved.p
    }else{
      // Old page: its draft was the work print. Keep it there; keep the route and the format.
      next.p={work:{who:saved.who,years:saved.years,stats:saved.stats,selection:saved.selection}}
      next.purpose=saved.step>1?'work':''
    }
  }
  next.p=next.p||{}
  for(const kind of PURPOSES){
    const out=blank[kind](),raw=next.p[kind]
    for(const k of Object.keys(out))if(typeof raw?.[k]==='string')out[k]=raw[k]
    if(kind==='work'&&typeof raw?.selection==='string')out.selection=raw.selection
    next.p[kind]=out
  }
  next.purpose=PURPOSES.includes(next.purpose)?next.purpose:'love'
  // A deep link (?for=) that this tab has not used yet wins; a reload keeps the purpose the buyer switched to.
  if(forParam&&forParam!==next.forApplied){next.purpose=forParam;next.forApplied=forParam}
  return next
}
let saved=null
try {
  saved=JSON.parse(sessionStorage.getItem(key))
  if(!(saved && Date.now()-saved.time<ttl))saved=null
} catch {saved=null}
const s=revive(saved)
const cur=()=>s.p[s.purpose]
// Text of the current purpose; work (and any missing key) reads the shared text.
const T=k=>sect[s.purpose]?.[k]??t[k]
const formatLabels=Object.freeze({"a5-frame": "Wood frame A5", "led": "Light frame", "alu-a4": "Aluminium A4"})
const prices={'a5-frame':49.90,led:59.90,'alu-a4':69.90}
for(const id of Object.keys(prices))if(!available.formats.includes(id))delete prices[id]
const price=id=>prices[id].toLocaleString(lang==='de'?'de-DE':'en-IE',{style:'currency',currency:'EUR'})
if(!Object.hasOwn(prices,s.format))s.format=Object.keys(prices)[0]
function save(){
  s.time=Date.now()
  try {sessionStorage.setItem(key,JSON.stringify(s))} catch {}
  clearTimeout(expiry)
  // 15 minutes without a touch: the draft goes and the page starts fresh.
  expiry=setTimeout(()=>{
    if(!frame.isConnected||signal.aborted)return
    try{sessionStorage.removeItem(key)}catch{}
    life.abort()
    frame.mlBoot=null
    void mountMyLine(frame,{lang,css})
  },ttl)
}
for(const ev of ['keydown','pointerdown','input']) root.addEventListener(ev,save,{signal})
const stops=['home','work']
const de=lang==='de'
// Gallery: love and own show their own print; work shows the pictures of the page before.
const wood=de?'A5 im Holzrahmen auf dem Schreibtisch':'A5 in a wooden frame on a desk'
const wall=de?'A4 auf Alu-Dibond an der Wand':'A4 Alu-Dibond print on the wall'
function photoRows(){
  const rows={
    love:[[null,`love-${lang}.png`,t.loveSampleAlt],['a5-frame',`love-wood-${lang}.jpg`,wood],['alu-a4',`love-wall-${lang}.jpg`,wall]],
    own:[[null,`own-${lang}.png`,t.ownSampleAlt],['a5-frame','wood.jpg',wood],['alu-a4','wall.jpg',wall]],
    work:[
      ['a5-frame','wood.jpg',wood],
      ['alu-a4','wall.jpg',wall],
      [null,`sample-${lang}.png`,de?'Beispielstrecke im Detail':'Sample route in detail'],
      ['a5-frame','u2-a5-frame.png',t.formats['a5-frame'][0]],
      ['alu-a4','trim-alu-a4.png',t.formats['alu-a4'][0]],
      ['led','led.png',t.formats.led[0]],
      ['led','trim-led.png',de?'Leuchtrahmen im Detail':'Light frame in detail']
    ]}
  return rows[s.purpose].filter(row=>!row[0]||row[0] in prices)
}
let photos=photoRows()
const finishes={'a5-frame':de?'A5 · Holzrahmen':'A5 · Wood frame','alu-a4':'A4 · Alu-Dibond',led:t.formats.led[0]}
const labels=t.steps.split(',')
const esc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')
$('myline').innerHTML=`
<main>
<button id="back">← ${t.back}</button>
<div class="heading">
<div class="kicker">${t.product} · ${de?'Personalisierter Druck':'Personalised print'}</div>
<h1 tabindex="-1" id="title"></h1>
</div>
<fieldset id="purpose"><legend>${t.purposeLegend}</legend>
<div class="pcards">${PURPOSES.map(k=>`<label class="pcard"><input type="radio" name="purpose" value="${k}"${s.purpose===k?' checked':''}><span>${t.purposes[k]}</span></label>`).join('')}</div>
</fieldset>
<section id="start">
<figure>
<div class="showcase">
<div class="thumbs" id="thumbs" role="group" aria-label="${de?'Produktbilder':'Product photos'}">
${photos.map(([,src,alt],i)=>`<button type="button" aria-pressed="${i===0}" aria-label="${alt}"><img src="${DIR}${src}" alt="" fetchpriority="low"></button>`).join('')}
</div>
<button id="openPhoto" aria-label="${de?'Produktbild vergrößern':'Enlarge product photo'}"><img id="photo" src="${DIR}${photos[0][1]}" alt="${photos[0][2]}" fetchpriority="high"><span aria-hidden="true">${ML_PLUS}</span></button>
</div>
<figcaption aria-live="polite" id="photoLabel">${photos[0][2]}</figcaption>
</figure>
<div class="overview">
<p class="intro" id="intro"></p>
<dl class="pricing">${Object.keys(prices).map(id=>`<div><dt>${finishes[id]}</dt><dd>${price(id)}</dd></div>`).join('')}</dl>
<div class="shipping">${t.shipping}</div><div class="tax">${t.tax}</div>
</div>
<div class="entry">
<h2>${de?'Wähle deine Haltestellen':'Choose your stops'}</h2>
<form id="search" autocomplete="off">
${stops.map(k=>`<div class="field"><label for="${k}"><span class="lt"></span><small id="${k}Missing">${t.missing}</small></label>
<input id="${k}" role="combobox" aria-controls="${k}List" aria-expanded="false" aria-autocomplete="list" maxlength="100" placeholder="${t.placeholder}">
<div class="results" role="listbox" id="${k}List"></div></div>`).join('')}
<p class="hint" id="stopHint" hidden></p>
<div id="alert" role="alert"></div><button disabled class="primary" id="go">${t.go} →</button></form>
</div>
<details id="gallery"><summary>${de?'Formate und Lieferung':'Formats and delivery'}${'alu-a4' in prices?(de?' · Video':' · Video'):''}</summary>
${Object.keys(prices).map(id=>`<p><strong>${t.formats[id][0]} · ${t.formats[id][1]}</strong><br>${t.formats[id][2]}</p>`).join('')}
<p>${t.delivery}</p>
${'alu-a4' in prices?`<div class="room"><img id="wall" loading="lazy" alt="${photos.find(a=>a[0]==='alu-a4')[2]}"><video id="room" aria-label="${de?'A4 an der Wand':'A4 on the wall'}" muted playsinline controls preload="none"></video></div>`:''}
<p class="fine">${de?'Illustrationen mit Beispieldaten. Dekoration nicht enthalten.':'Illustrations with sample data. Room accessories not included.'}</p>
</details>
</section>
<nav aria-label="${de?'Gestaltungsschritte':'Design steps'}">${labels.map((x,i)=>`<span><i>${i+1}</i> ${x}</span>`).join('')}</nav>
<section id="choose"><p id="pair"></p><div id="cards"></div></section>
<section id="edit">
<div class="proof"><p id="sampleNote" role="status" hidden></p><button id="zoom"><img id="image" alt="${t.edit}" hidden><span>${t.zoom} ${ML_PLUS}</span></button>
<div role="status" id="status"></div>
</div>
<button id="mini" aria-hidden="true" tabindex="-1"><img alt=""><span>${t.zoom} ${ML_PLUS}</span></button>
<div class="controls">
<div role="alert" id="fieldError"></div>
<div id="fields"></div>
<div id="settings"></div>
<p id="warnings" role="status"></p>
<fieldset id="formats" class="previewOnly"><legend>${t.formatTitle}</legend>
${Object.keys(prices).map(id=>{
  const [name,size,description]=t.formats[id]
  return `<label class="choice">
  <input type="radio" name="format" value="${id}" ${s.format===id?'checked':''}>
  <span class="scene ${id}"><canvas width="296" height="420" aria-hidden="true"></canvas></span>
  <span><strong>${name}</strong><span>${size}</span><span>${description}</span>
  <b>${price(id)}</b></span></label>`
}).join('')}
<div id="total" role="status"></div><div class="fine">${t.shipping}</div><div class="tax">${t.tax}</div><p class="fine">${t.delivery}</p></fieldset>
<button class="primary" id="review" disabled hidden>${t.review}</button>
<div id="result"><p id="outcome" role="status"></p>
<a hidden target="_top" id="viewCart" href="https://www.walkofberlin.com/${lang==='de'?'de/':''}cart-page">${t.viewCart}</a> <button hidden id="again">${t.again}</button></div>
<dialog id="final" aria-label="${t.review}">
<button id="return">← ${t.back}</button>
<img id="finalImage" alt="${t.edit}">
<strong id="finalTotal"></strong><div class="tax">${t.tax}</div>
<label><input id="approved" type="checkbox">${t.approve}<ul id="items"></ul></label>
<div id="tick" class="fine">${t.tick}</div>
<button aria-describedby="tick" id="add" class="primary" disabled>${t.add}</button></dialog>

</div>
</section>
<div id="productInfo">
<details id="safety">
<summary>${de?'Produktsicherheit und Anbieter':'Product safety and seller'}</summary>
<p>${t.gpsr}</p>
</details>
<details id="dataNotes">
<summary>${de?'Quellen':'Sources'} · VBB &amp; © OpenStreetMap</summary>
<p>${t.schedule}</p>
<p>${t.credits}</p>
<a target="_top" href="https://walkofberlin.com/sources?post=my-line">${de?'Quellen und Lizenzen':'Sources and licences'}</a>
</details>
</div>
</main>
<dialog id="photoView"><button id="closePhoto">${t.close} ×</button><img id="photoDetail" alt=""></dialog>
<dialog id="large"><button id="close">${t.close} ×</button><img id="full" alt="${t.edit}"></dialog>`
paintText()
roomMedia()
// Paint the actual gallery, title and available prices while Wix hydrates.
// Do not focus, restore a private draft, or accept input on a disposable host.
if(frame.mlInteractive===false){
  const main=root.querySelector('main')
  $('title').textContent=T('start')
  $('myline').dataset.step='1'
  $('choose').hidden=$('edit').hidden=$('back').hidden=true
  main.querySelector('nav span').classList.add('active')
  const heading=main.querySelector('.entry h2'),label=heading.textContent
  heading.textContent=de?'Haltestellen werden geladen…':'Loading stops…'
  main.inert=true
  $('home').disabled=$('work').disabled=true
  await new Promise(resolve=>{frame.mlActivate=resolve})
  delete frame.mlActivate
  main.inert=false
  heading.textContent=label
  $('home').disabled=$('work').disabled=false
}
let thumbs=[],current=0,touch
function showPhoto(index){
  current=(index+photos.length)%photos.length
  const [,src,alt]=photos[current]
  $('photo').src=DIR+src
  $('photo').alt=$('photoLabel').textContent=alt
  thumbs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)))
}
function bindThumbs(){
  thumbs=Array.from(root.querySelectorAll('.thumbs button'))
  thumbs.forEach((button,i)=>{
    button.onclick=()=>showPhoto(i)
    button.onkeydown=e=>{
      if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.key))return
      e.preventDefault()
      showPhoto(i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1))
      thumbs[current].focus()
    }
  })
}
// The wall picture and the short room video under "Formats and delivery" show the love print in love.
function roomMedia(){
  const still=$('wall'),film=$('room')
  if(!still)return
  const love=s.purpose==='love',src=DIR+(love?`love-room-${lang}.mp4`:'room.mp4')
  still.src=film.poster=DIR+(love?`love-wall-${lang}.jpg`:'wall.jpg')
  if(film.getAttribute('src')===src)return
  film.pause()
  film.src=src
}
// Each purpose has its own pictures, so a purpose switch builds the gallery again from its first one.
function buildPhotos(){
  photos=photoRows()
  $('thumbs').innerHTML=photos.map(([,src,alt],i)=>`<button type="button" aria-pressed="${i===0}" aria-label="${esc(alt)}"><img src="${DIR}${src}" alt="" fetchpriority="low"></button>`).join('')
  bindThumbs()
  showPhoto(0)
  roomMedia()
}
bindThumbs()
$('openPhoto').ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null}
$('openPhoto').ontouchend=e=>{
  if(!touch)return
  const end=e.changedTouches[0],x=end.clientX-touch.clientX,y=end.clientY-touch.clientY
  touch=null
  if(Math.abs(x)>Math.max(40,Math.abs(y)*1.5)){
    if(e.cancelable)e.preventDefault()
    showPhoto(current+(x<0?1:-1))
  }
}
$('openPhoto').onclick=()=>{
  $('photoDetail').src=$('photo').src
  $('photoDetail').alt=$('photo').alt
  $('photoView').showModal()
}
$('closePhoto').onclick=()=>$('photoView').close()
$('gallery').ontoggle=()=>{if(!$('gallery').open)$('room')?.pause()}
const track=step=>{try{bridge?.track?.(step)}catch{}}
let proofRequest,proofBlob,needs=''
const ids=['start','choose','edit']
// The editor may be ready while Wix still owns the product page. Gate
// review and freezing on the live product handoff and source attribution.
let sourceReady=false
const canOrder=()=>sourceReady&&(!frame.mlCanOrder||frame.mlCanOrder())
// A print that still misses a required text is shown, but cannot be ordered; the button says what is missing.
function syncReview(){
  $('review').disabled=!proofRequest||!canOrder()
  $('review').textContent=needs||(proofRequest&&!canOrder()?t.busy:t.review)
}
frame.mlEnableOrder=syncReview
Promise.resolve(frame.mlSourceReady).then(()=>{sourceReady=true;syncReview()})
function invalidate(){
  proofRequest=null
  $('review').disabled=true
  $('approved').checked=false
  $('add').disabled=true
  $('again').hidden=$('viewCart').hidden=true
  $('outcome').textContent=''
  $('final').close()
}
$('again').onclick=()=>{delete s.lastDesign;delete s.attempt;invalidate();save();draw()}
$('review').onclick=()=>{
  if(!canOrder())return
  $('approved').checked=false
  $('add').disabled=true
  $('finalImage').src=url
  $('finalTotal').textContent=$('total').textContent+' · '+t.shipping
  $('final').showModal()
  $('final').scrollTop=0
}
$('return').onclick=()=>$('final').close()
$('approved').onchange=()=>{
  $('add').disabled=!$('approved').checked
  if(!$('add').disabled)track('confirm')
}
async function send(path,body,plain=false){
  const r=await fetch(path,{method:'POST',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(30000),
    headers:{'Content-Type':plain?'text/plain;charset=UTF-8':'text/plain;charset=UTF-8',},body:JSON.stringify(body)})
  if(!r.ok)throw Error()
  return r.json()
}
function source(){
  const clean=x=>/^[a-z0-9_.:/-]{1,60}$/.test(x||'')?x:''
  const label=clean(bridge?.landing?.label)||'direct'
  return ['src.'+label,label==='myline-mail'?'':label,'f.site'].filter(Boolean).join('~')
}
async function cart(op,payload={}){
  return bridge.request(op,payload)
}
$('final').oncancel=e=>{if($('final').inert)e.preventDefault()}
$('add').onclick=async()=>{
  if(!canOrder()||!proofRequest||!$('approved').checked||$('add').disabled)return
  $('final').inert=true
  $('add').disabled=true
  $('add').textContent=t.busy
  const n=revision
  try{
    s.visitor??=crypto.randomUUID()
    const design=JSON.stringify(proofRequest)
    if(s.lastDesign!==design){s.lastDesign=design;s.attempt=crypto.randomUUID();s.src=source()}
    save()
    const ids={visitor:s.visitor,attempt:s.attempt}
    const signed=await post('freeze',{...proofRequest,...ids})
    const pixels=await crypto.subtle.digest('SHA-256',await proofBlob.arrayBuffer())
    if(n!==revision||signed.imageHash!==Array.from(new Uint8Array(pixels),v=>v.toString(16).padStart(2,'0')).join(''))throw Error()
    const action=body=>send(api+'download-lead?action=myLineCart',{...ids,...body})
    const item=await action({phase:'begin',signed,format:s.format})
    const {ref,productId,choices,priceCents}=item
    if(item.status!=='pending'||!/^ML1-[A-Za-z0-9_-]{32}$/.test(ref)||!productId||
       choices.Format!==formatLabels[s.format]||item.currency!=='EUR'||priceCents!==Math.round(prices[s.format]*100))throw Error()
    const src=s.src
    const customTextFields={'My Line ID':ref,Source:'Ref:'+src}
    const matches=c=>c.lines.filter(l=>l.customText?.some(f=>f.title==='My Line ID'&&f.value===ref))
    if(!matches(await cart('get')).length){
      await cart('add',{productId,quantity:1,choices,customTextFields,src})
    }
    const current=await cart('get'), rows=matches(current), line=rows[0]
    if(rows.length!==1||current.currency!=='EUR'||line.quantity!==1||line.productId!==productId||
       Math.round(Number(line.unitPrice?.amount)*100)!==priceCents||
       !line.customText.some(f=>f.title==='Source'&&f.value===customTextFields.Source))throw Error()
    if((await action({phase:'finish',ref})).status!=='mine')throw Error()
    track('cart-ok')
    $('outcome').textContent=t.added
    $('review').hidden=true
    $('again').hidden=$('viewCart').hidden=false
  }catch{
    track('cart-fail')
    $('outcome').textContent=t.cartFail
  }finally{
    $('add').textContent=t.add
    $('approved').checked=false
    $('final').inert=false
    $('final').close()
    $('outcome').scrollIntoView({block:'center'})
  }
}

function summary(){
  $('total').textContent=t.formats[s.format][0]+' · '+price(s.format)
}
summary()
$('formats').onchange=e=>{
  track('format')
  s.format=e.target.value
  summary()
  draw()
}
// The LED image contains narrow blank gutters. Extract only its A5 centre
// for the three miniature scenes, then let the white frame add them back.
function scenes(img,format){
  const w=format==='led'?Math.round(img.height*148/210):img.width
  for(const canvas of root.querySelectorAll('.scene canvas')){
    canvas.getContext('2d').drawImage(img,Math.floor((img.width-w)/2),0,w,img.height,0,0,296,420)
  }
  $('formats').removeAttribute('aria-busy')
}
function element(tag,text){
  const node=document.createElement(tag)
  node.textContent=text
  return node
}
function message(code='',retry){
  $('alert').textContent=t[code]||''
  if(retry){
    const button=element('button',t.retry)
    button.type="button"
    button.onclick=retry
    $('alert').append(button)
  }
}
function validate(){
  for(const k of stops)$(k+'Missing').hidden=!!s[k]
  $('go').disabled=!s.home||!s.work||s.home===s.work
}
// The first drawing moves neither the page nor the focus.
let shown=false
function screen(step){
  ++revision
  clearTimeout(timer)
  pending.focus=''
  pending(false)
  $('mini').classList.remove('visible')
  s.step=step
  save()
  message()
  validate()
  $('back').hidden=step===1
  if(step!==3)$(step===1?'search':'choose').insertBefore($('alert'),step===1?$('go'):$('cards'))
  ids.forEach((id,i)=>{$(id).hidden=i+1!==step})
  $('myline').dataset.step=step
  root.querySelectorAll('#myline nav span').forEach((el,i)=>{
    el.classList.toggle('active',i+1===step)
    if(i+1===step)el.setAttribute('aria-current','step')
    else el.removeAttribute('aria-current')
  })
  $('title').textContent=T(ids[step-1])
  placePurpose()
  stopLabels()
  if(!shown){shown=true;return}
  $('title').focus({preventScroll:true})
  // A new step starts at its top, right below the store bar.
  const top=frame.getBoundingClientRect().top+scrollY-barHeight()
  if(scrollY>top)scrollTo(0,top)
}
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
// These only read. When a phone drops the connection (fetch throws a TypeError), they are asked once more before the page says so.
const READS=['availability','search','routes','layout','preview']
async function post(op,data){
  const ask=()=>fetch(api+'myline',{
    method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8',},cache:'no-store',credentials:'omit',
    body:JSON.stringify({op,...data}),signal:AbortSignal.timeout(30000)})
  try{
    const r=await ask().catch(async e=>{
      if(!(e instanceof TypeError)||!READS.includes(op)||!navigator.onLine)throw e
      await new Promise(done=>setTimeout(done,400))
      return ask()
    })
    if(!r.ok)throw (await r.json()).error
    return op==='preview'?await r.blob():await r.json()
  }catch(e){throw typeof e==='string'?e:navigator.onLine?'server':'offline'}
}
const shortName=name=>name.replace(/ \(Berlin\)$/,'')
for(const k of stops){
  const input=$(k),list=$(k+'List')
  input.value=s.query[k]=shortName(s.query[k]||'')
  let active=-1, ticket=0, delay
  function hide(){
    ticket++
    clearTimeout(delay)
    active=-1
    list.replaceChildren()
    input.setAttribute('aria-expanded','false')
    input.removeAttribute('aria-activedescendant')
  }
  input.onblur=hide
  input.oninput=()=>{
    ++revision
    validate()
    hide()
    message()
    delete s[k]
    validate()
    s.query[k]=input.value
    save()
    const q=input.value.trim(),n=ticket
    if(q.length<2)return
    delay=setTimeout(async()=>{
      try{
        const rows=await post('search',{q})
        if(n!==ticket)return
        if(!rows.length)return message('no-result')
        rows.forEach(({id,name,lines},i)=>{
          const short=shortName(name)
          const twin=rows.some((other,j)=>i!==j && shortName(other.name)===short)
          const item=element('div',twin?name:short)
          item.setAttribute('role','option')
          item.id=k+i
          item.append(element('small',lines.join(' · ')||id))
          item.onmousedown=e=>e.preventDefault()
          item.onclick=()=>{
            input.value=s.query[k]=short
            s[k]=id
            validate()
            hide()
            save()
            message(s.home===s.work?'same':'')
            if(k==='home'&&!s.work)$('work').focus()
          }
          list.append(item)
        })
        input.setAttribute('aria-expanded','true')
      }catch(e){if(n===ticket)message(e,()=>{input.focus();input.oninput()})}
    },180)
  }
  input.onkeydown=e=>{
    const a=Array.from(list.children)
    if(e.key==='Escape')hide()
    if(!a.length)return
    if(e.key==='Enter'){
      e.preventDefault()
      if(active>=0)a[active].click()
      else message('invalid')
    }
    if(['ArrowDown','ArrowUp'].includes(e.key)){
      e.preventDefault()
      active=(active+(e.key==='ArrowDown'?1:active<0?0:-1)+a.length)%a.length
      a.forEach((x,i)=>x.setAttribute('aria-selected',i===active))
      input.setAttribute('aria-activedescendant',a[active].id)
      a[active].scrollIntoView({block:'nearest'})
    }
  }
}
function pick(o){
  if(o.stops>60){screen(1);return message('too-long')}
  if(s.pick!==String(o.index)||s.routeKey!==s.key){
    $('image').hidden=true
    shortSample=false
    $('warnings').textContent=''
    delete s.names
    // Landmarks and the marked stop belong to one route: love and own start with nothing ticked, work with today's default.
    for(const kind of PURPOSES){
      s.p[kind].moment=''
      if(kind==='work')delete s.p.work.selection
      else s.p[kind].selection=''
    }
    stopNames=[]
    fillMoment()
    $('settings').replaceChildren()
  }
  track('route')
  s.routeKey=s.key
  s.pick=String(o.index)
  screen(3)
  draw()
}
function printOptions(rows){
  const seen=new Set()
  const unique=[]
  for(const row of rows){
    const lines=JSON.stringify(row.lines.map(l=>l.name))
    const key=JSON.stringify([lines,row.changeStops,row.stopList])
    if(seen.has(key))continue
    seen.add(key)
    unique.push({...row,lineKey:lines})
  }
  for(const row of unique){
    const peers=unique.filter(p=>p.lineKey===row.lineKey)
    const via=new Set()
    for(const peer of peers){
      const i=row.stopList.findIndex((name,i)=>name!==peer.stopList[i])
      if(i<0)continue
      // Prefer a stop unique to this path, even if a skipped stop shifts the suffix.
      const name=row.stopList.find(n=>!peer.stopList.includes(n))
      via.add(name?t.via+' '+name:t.stopNumber.replace('#',i+1)+' '+row.stopList[i])
    }
    row.via=[...via]
  }
  return unique
}
async function routes(force=false){
  if(!s.home||!s.work)return message('invalid')
  if(s.home===s.work)return message('same')
  if($('go').disabled)return
  const n=++revision
  $('go').disabled=true
  message('busy')
  try{
    track('search')
    const result=await post('routes',{from:s.home,to:s.work})
    if(n!==revision)return
    // A server already running before this revision only returns leg endpoints.
    for(const o of result.options){
      if(o.stopList)continue
      o.changeStops=o.lines.slice(0,-1).map(l=>shortName(l.end))
      o.stopList=[]
      if(o.stops<=60){
        const layout=await post('layout',{from:s.home,to:s.work,key:result.key,pick:String(o.index),
          who:t.example,years:t.dates,stats:'',lang})
        if(n!==revision)return
        o.stopList=layout.stops.map(r=>r.name)
      }
    }
    options=printOptions(result.options)
    s.key=result.key
    if(!options.length)throw 'no-route'
    if(!options.some(o=>o.stops<=60))throw 'too-long'
    if(!force && options.length===1)return pick(options[0])
    screen(2)
    if(force==='stale')message('stale')
    $('pair').textContent=s.query.home+' → '+s.query.work
    $('cards').replaceChildren()
    for(const o of options){
      const card=element('button','')
      for(const [i,line] of o.lines.entries()){
        const row=element('span','')
        const badge=element('b',line.name)
        badge.style.borderColor=line.colour
        row.append(badge,element('span',t.towards+' '+shortName(line.direction)))
        card.append(row)
        if(o.changeStops[i])card.append(element('span',t.changeAt+' '+shortName(o.changeStops[i])))
      }
      for(const hint of o.via)card.append(element('span',hint))
      const meta=element('small','')
      const minutes=Math.ceil(o.walks.reduce((sum,w)=>sum+w.seconds,0)/60)
      for(const pair of [t.stops+' '+o.stops,t.changes+' '+o.changes,t.walk+' '+minutes+' '+t.minutes])
        meta.append(element('span',pair))
      card.append(meta,element('strong',t.chooseRoute+' →'))
      card.onclick=()=>pick(o)
      $('cards').append(card)
    }
  }catch(e){
    if(n!==revision)return
    validate()
    message(e,['offline','server'].includes(e)?()=>routes(force):null)
  }
}
$('search').onsubmit=e=>{e.preventDefault();routes()}
$('back').onclick=()=>{
  if(s.step===3 && options.length>1)screen(2)
  else if(s.step===3 && !options.length){screen(1);routes(true)}
  else screen(1)
}
function controls(layout){
  const open=Array.from($('settings').querySelectorAll('[aria-expanded=true]'),el=>el.parentNode.id)
  $('settings').replaceChildren()
  function group(id,title,hint,rows){
    const panel=element('div','')
    panel.id=id

    const names=id==='names', flag=names?'named':'printed'
    const used=rows.filter(r=>r[flag]).length
    const max=layout.limits[names?'names':'landmarks']
    const known=Number.isFinite(max)
    const toggle=element('button',title)
    toggle.id=id+'Toggle'
    toggle.append(element('small',known?t.used.replace('#',used).replace('%',max):String(used)))
    const body=element('div','')
    body.id=id+'Rows'
    toggle.setAttribute('aria-controls',body.id)
    function expand(value){
      toggle.setAttribute('aria-expanded',String(value))
      body.hidden=!value
    }
    expand(open.includes(id))
    toggle.onclick=()=>expand(body.hidden)
    body.append(element('p',hint))
    panel.append(toggle,body)
    for(const r of rows){
      const label=element('label','')
      const box=element('input','')
      box.type='checkbox'
      box.id=id+r.index
      box.value=r.index
      box.checked=r[flag]
      const full=known && !box.checked && used>=max
      box.disabled=!!r.locked||full
      const P=cur()
      const reason=names&&P.moment&&String(r.index)===P.moment?T('lockMoment'):
        r.index===0?(s.purpose==='love'&&P.a.trim()||T('lockHome')):
        r.index===rows.length-1?(s.purpose==='love'&&P.b.trim()||T('lockWork')):t.lockChange
      const extra=r.locked?reason:r.added?t.auto:box.checked?t.printed:
        full?t.remove:r.on?t.omitted:t.off
      label.append(box,element('span',r.name||r.caption),element('small',extra))
      label.classList.toggle('locked',!!r.locked)
      box.onchange=()=>{
        const ticked=Array.from(panel.querySelectorAll('input:checked'),x=>x.value).join(',')
        if(names)s.names=ticked
        else cur().selection=ticked
        // Keep the last confirmed ticks and captions together during the redraw.
        box.checked=r[flag]
        draw()
      }
      body.append(label)
    }
    $('settings').append(panel)
  }
  if(layout.stops.length>layout.limits.names)group('names',t.names,t.guide,layout.stops)
  if(layout.landmarks.length)group('selection',t.sights,T('sightHint'),layout.landmarks)
  $('warnings').textContent=layout.omittedWater.length?t.water+' · '+layout.omittedWater.map(x=>x.name).join(', '):''
}
function pending(value){
  $('settings').inert=value
  if(!value && pending.focus && !root.activeElement){
    $(pending.focus)?.focus({preventScroll:true})
  }
  if(!value)pending.focus=''
}
const limitOf={a:18,b:18,endA:18,endB:18,momentText:28,who:50,years:24,stats:90}
const sampleNames=de?['Leyla','Ben']:['Mia','Jonas']
let stopNames=[]
// The example title of the own purpose can be too long for a long route; then a short one stands in for the preview.
let shortSample=false
// The request for the current purpose. Work sends what the page sent before the purposes (no "purpose" key, every text
// as typed). Love and own send only what is filled in, and always the selection they show (nothing ticked at the start).
// A required text that is still empty is replaced by example text for the preview only; the print cannot be ordered then.
function build(){
  const P=cur(),p={format:s.format,from:s.home,to:s.work,key:s.key,pick:s.pick,lang,names:s.names}
  let missing='',sample=false
  if(s.purpose==='work'){
    for(const k of ['who','years','stats'])p[k]=P[k]
    p.selection=P.selection
    return {p,missing,sample}
  }
  const have=k=>P[k].trim()
  p.purpose=s.purpose
  if(s.purpose==='love'){
    p.a=have('a')||sampleNames[0]
    p.b=have('b')||sampleNames[1]
    if(!have('a')||!have('b')){sample=true;missing=T('needs')}
  }else{
    const [title,endA,endB]=t.forOwn.ideaList[0]
    const own=!have('who')
    p.who=own?(shortSample?t.forOwn.sampleShort:title):have('who')
    if(own){sample=true;missing=T('needs')}
    if(have('endA')||have('endB')){
      if(have('endA'))p.endA=have('endA')
      if(have('endB'))p.endB=have('endB')
    }else if(own&&!shortSample){p.endA=endA;p.endB=endB}
  }
  for(const k of ['years','stats'])if(have(k))p[k]=have(k)
  if(P.moment){
    if(have('momentText')){p.moment=P.moment;p.momentText=have('momentText')}
    else missing=missing||T('momentNeeded')
  }
  p.selection=P.selection
  return {p,missing,sample}
}
// The marked stop asks for its few words in place, next to the field.
function momentFeedback(){
  const box=$('momentError')
  if(!box)return
  const P=cur(),open=!!P.moment&&!P.momentText.trim()
  box.textContent=open?T('momentNeeded'):''
  $('momentText')?.setAttribute('aria-invalid',String(open))
}
function fillMoment(list){
  if(list)stopNames=list.map(r=>shortName(r.name))
  const select=$('moment')
  if(!select)return
  const P=cur()
  select.replaceChildren(new Option(T('momentNone'),''))
  for(let i=1;i<stopNames.length-1;i++)select.append(new Option(stopNames[i],String(i)))
  if(stopNames.length&&P.moment&&!(+P.moment>=1&&+P.moment<=stopNames.length-2))P.moment=''
  select.value=P.moment
  $('momentBox').hidden=!P.moment
  momentFeedback()
}
function errorText(e){
  const P=cur()
  if(e==='required'&&s.purpose!=='work'&&P.moment&&!P.momentText.trim())return T('momentNeeded')
  return T(e)||t.server
}
function draw(){
  invalidate()
  if($('settings').contains(root.activeElement))pending.focus=root.activeElement.id
  pending(true)
  save()
  const n=++revision
  clearTimeout(timer)
  $('fieldError').textContent=''
  $('mini').disabled=true
  $('status').textContent=t.busy

  $('zoom').disabled=true
  $('formats').setAttribute('aria-busy','true')
  const {p,missing,sample}=build()
  needs=missing
  momentFeedback()
  syncReview()
  timer=setTimeout(async()=>{
    try{
      const layout=await post('layout',p)
      if(n!==revision)return
      const blob=await post('preview',p)
      if(n!==revision)return
      const next=URL.createObjectURL(blob)
      const img=new Image()
      img.src=next
      await img.decode()
      if(n!==revision)return URL.revokeObjectURL(next)
      if(url)URL.revokeObjectURL(url)
      $('mini').firstChild.src=next
      $('mini').disabled=false
      $('image').src=url=next
      $('image').hidden=false
      steady(()=>{
        $('sampleNote').textContent=sample?T('exampleNote'):''
        $('sampleNote').hidden=!sample
      })
      scenes(img,p.format)
      proofRequest=missing?null:p
      proofBlob=blob
      $('formats').classList.toggle('previewOnly',layout.sale!==true)
      $('review').hidden=layout.sale!==true
      syncReview()
      if(layout.sale!==true)$('outcome').textContent=t.closed
      track('preview')
      fillMoment(layout.stops)
      controls(layout)
      pending(false)
      compact()
      $('status').textContent=''
      $('zoom').disabled=false
    }catch(e){
      if(n!==revision)return
      pending(false)
      if(e==='stale'){screen(1);return routes('stale')}
      $('status').textContent=''
      const error=$('fieldError')
      const P=cur()
      if(e==='invalid'&&s.purpose!=='work'&&P.moment){
        // The marked stop is not on this route (a draft from another route): drop it, keep the caption, draw again.
        P.moment=''
        fillMoment()
        draw()
        $('fieldError').textContent=t.momentInvalid
        return
      }
      if(sample&&!shortSample&&s.purpose==='own'&&['fit','glyph'].includes(e)){shortSample=true;return draw()}
      error.textContent=errorText(e)
      if(!['offline','server'].includes(e))return
      const retry=element('button',t.retry)
      retry.onclick=draw
      error.append(retry)
    }
  },250)
}
// The fields of the current purpose. Nothing is pre-filled in love and own, so nothing prints by accident.
function renderFields(){
  const P=cur(),kind=s.purpose
  const input=(k,label,ph,after='')=>`<label for="${k}">${label}<small id="${k}Count"></small></label><input id="${k}" autocomplete="off" maxlength="${limitOf[k]}"${ph?` placeholder="${esc(ph)}"`:''}>${after}`
  const moment=()=>`<label for="moment">${T('moment')}</label>
<select id="moment" aria-describedby="momentHint"><option value="">${T('momentNone')}</option></select>
<p class="hint" id="momentHint">${T('momentHint')}</p>
<div id="momentBox" hidden>${input('momentText',T('caption'),T('captionPh'),'<div class="inplace" id="momentError" role="alert"></div>')}</div>`
  let html=''
  if(kind==='work')html=input('who',t.who)+input('years',t.years)+input('stats',t.stats,t.statsHint)
  else if(kind==='love')html=input('a',T('a'),'','<span class="stopname" id="aStop"></span>')+
    input('b',T('b'),'','<span class="stopname" id="bStop"></span>')+
    input('years',T('years'),T('yearsPh'))+input('stats',T('stats'),T('statsPh'))+moment()
  else html=input('who',T('who'),T('whoPh'),`<div class="ideasRow"><span class="ideasLabel" id="ideasLabel">${t.ideas}</span>
<div class="ideas" role="group" aria-labelledby="ideasLabel">${t.forOwn.ideaList.map(([title],i)=>`<button type="button" data-idea="${i}">${esc(title)}</button>`).join('')}</div></div>`)+
    input('endA',T('endA'),T('endAPh'))+input('endB',T('endB'),T('endBPh'))+
    input('years',T('years'),T('yearsPh'))+input('stats',T('stats'),T('statsPh'))+moment()
  $('fields').innerHTML=html
  for(const k of Object.keys(limitOf)){
    const x=$(k)
    if(!x||x.tagName!=='INPUT')continue
    x.value=P[k]
    const count=()=>$(k+'Count').textContent=x.value.length+' / '+x.maxLength
    count()
    x.oninput=()=>{P[k]=x.value;count();draw()}
  }
  $('fields').querySelectorAll('[data-idea]').forEach(button=>{
    button.onclick=()=>{
      const [title,endA,endB]=t.forOwn.ideaList[button.dataset.idea]
      Object.assign(P,{who:title,endA,endB})
      for(const [k,v] of [['who',title],['endA',endA],['endB',endB]]){$(k).value=v;$(k+'Count').textContent=v.length+' / '+limitOf[k]}
      draw()
    }
  })
  if($('moment')){
    fillMoment()
    $('moment').onchange=()=>{P.moment=$('moment').value;$('momentBox').hidden=!P.moment;momentFeedback();draw()}
  }
  stopLabels()
}
function stopLabels(){
  if($('aStop'))$('aStop').textContent=s.query.home||''
  if($('bStop'))$('bStop').textContent=s.query.work||''
}
// Static texts that depend on the purpose.
function paintText(){
  $('myline').dataset.purpose=s.purpose
  root.querySelectorAll('input[name=purpose]').forEach(r=>r.checked=r.value===s.purpose)
  $('intro').textContent=s.purpose==='work'?t.workIntro:T('intro')
  for(const k of stops){
    root.querySelector('label[for='+k+'] .lt').textContent=T(k)
    $(k+'List').setAttribute('aria-label',T(k))
  }
  const hint=s.purpose==='love'?T('hint'):''
  $('stopHint').textContent=hint
  $('stopHint').hidden=!hint
  $('items').innerHTML=T('items').map(x=>'<li>'+x+'</li>').join('')
}
// The purpose switch sits at the top of step 1 (right after the headline in the page order, so a keyboard user reaches it
// first) and at the top of the controls in step 3.
function placePurpose(){
  const box=$('purpose')
  if(s.step===3){
    const controls=root.querySelector('.controls')
    if(box.parentNode!==controls)controls.prepend(box)
  }else if(box.parentNode.tagName!=='MAIN')root.querySelector('.heading').after(box)
  box.hidden=s.step===2
}
function setPurpose(next){
  if(!PURPOSES.includes(next)||next===s.purpose)return
  s.purpose=next
  save()
  paintText()
  buildPhotos()
  $('title').textContent=T(ids[s.step-1])
  renderFields()
  if(s.step===3)draw()
}
$('zoom').onclick=()=>{$('full').src=url;$('large').showModal()}
$('close').onclick=()=>$('large').close()
$('mini').onclick=()=>$('zoom').click()
const proof=root.querySelector('.proof')
// The small preview sticks below the store bar. While the keyboard of a phone is open, the browser shows only a lower part of the
// page area (visualViewport.offsetTop) and the store bar is out of sight; the preview then sticks to the top of what is left.
// All positions are compared with each other, because Safari counts them from the visible part and Chrome from the page area.
function compact(){
  const bar=$('mini'),controls=bar.nextElementSibling,view=window.visualViewport
  const edge=Math.max(barHeight(),view&&view.scale<1.01?Math.round(view.offsetTop):0)+'px'
  if(frame.style.getPropertyValue('--ml-view')!==edge)frame.style.setProperty('--ml-view',edge)
  const at=bar.getBoundingClientRect(),start=controls.getBoundingClientRect().top
  const visible=at.height>0&&!$('image').hidden&&at.top>start+1&&
    $('formats').getBoundingClientRect().top>at.bottom+16&&!root.querySelector('dialog[open]')
  bar.classList.toggle('visible',visible)
  if(visible)controls.style.setProperty('--clip',at.bottom+8-start+'px')
}
// Safari does not hold the page still when something above the field in use grows or goes away.
function steady(change){
  const field=root.activeElement,before=field?.getBoundingClientRect().top
  change()
  if(!field||!$('settings').contains(field)||CSS.supports('overflow-anchor','auto'))return
  const moved=field.getBoundingClientRect().top-before
  if(moved)scrollBy(0,moved)
}
new ResizeObserver(compact).observe($('settings'))
root.addEventListener('close',compact,{capture:true,signal})
const onPage=(target,type,run)=>target?.addEventListener(type,()=>frame.isConnected?run():life.abort(),{passive:true,signal})
onPage(window,'scroll',compact)
onPage(window,'resize',compact)
onPage(window.visualViewport,'scroll',compact)
onPage(window.visualViewport,'resize',compact)
const restore=s.step
root.querySelectorAll('input[name=purpose]').forEach(r=>r.onchange=()=>setPurpose(r.value))
renderFields()
screen(restore===3?3:1)
if(restore===3)draw()
if(restore===2)routes(true)
}
}
// A storefront-element.js from before 22 Dec 2026 can sit in a browser cache for some minutes after the release; it loads this
// file in its own iframe. Draw there too. This block can go in January 2027.
const oldFrame=window.frameElement
if(oldFrame?.mlBridge){
  const host=document.getElementById('myline')
  for(const k of ['mlBoot','mlFor','mlInteractive','mlActivate','mlEnableOrder','mlSourceReady','mlCanOrder','mlBridge'])
    Object.defineProperty(host,k,{configurable:true,get:()=>oldFrame[k],set:value=>{oldFrame[k]=value}})
  void mountMyLine(host,{lang:document.documentElement.lang,css:DIR+'myline.css'+new URL(import.meta.url).search})
}
