window.myLineBridge=window.frameElement.mlBridge
const lang=document.documentElement.lang
const frame=window.frameElement
// 19 Dec 2026 (Yusuf: "soru işaretleri ... nerede varsa", then "ürün sayfalarını da kontrol et"): marks the store fonts lack are drawn as SVG, not typed; a browser without a fallback font showed a boxed "?" (the My Line fonts have no fullwidth plus).
const ML_PLUS='<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false" style="vertical-align:-.125em"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
const boot=frame.mlBoot?.lang===lang?frame.mlBoot:null
const words=Promise.resolve(boot?.words).then(value=>value||fetch('./texts.'+lang+'.json').then(r=>r.json()))
const $=id=>document.getElementById(id)
const key='myline-'+lang, ttl=900000
const api='https://app.berlinwalk.com/api/'
const stock=Promise.resolve(boot?.stock).then(value=>value||fetch(api+'myline',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({op:'availability'}),credentials:'omit',cache:'no-store'}).then(r=>r.json()).catch(()=>({})))
const [t,available]=await Promise.all([words,stock])
if(!available.formats?.length){$('myline').textContent=t.closed}
else {
let state={}, expiry, revision=0, timer, url, options=[]
try {
  const saved=JSON.parse(sessionStorage.getItem(key))
  if(saved && Date.now()-saved.time<ttl) state=saved
} catch {}
const s=Object.assign({step:1,who:t.example,years:t.dates,stats:'',query:{}},state)
const formatLabels=Object.freeze({"a5-frame": "Wood frame A5", "led": "Light frame", "alu-a4": "Aluminium A4"})
const prices={'a5-frame':49.90,led:59.90,'alu-a4':69.90}
for(const id of Object.keys(prices))if(!available.formats.includes(id))delete prices[id]
const price=id=>prices[id].toLocaleString(lang==='de'?'de-DE':'en-IE',{style:'currency',currency:'EUR'})
if(!Object.hasOwn(prices,s.format))s.format=Object.keys(prices)[0]
function save(){
  s.time=Date.now()
  try {sessionStorage.setItem(key,JSON.stringify(s))} catch {}
  clearTimeout(expiry)
  expiry=setTimeout(()=>{try{sessionStorage.removeItem(key)}catch{} location.reload()},ttl)
}
for(const ev of ['keydown','pointerdown','input']) document.addEventListener(ev,save)
const fields=['who','years','stats']
const stops=['home','work']
const de=lang==='de'
const photos=[
  ['a5-frame','wood.jpg',de?'A5 im Holzrahmen auf dem Schreibtisch':'A5 in a wooden frame on a desk'],
  ['alu-a4','wall.jpg',de?'A4 auf Alu-Dibond an der Wand':'A4 Alu-Dibond print on the wall'],
  [null,`sample-${lang}.png`,de?'Beispielstrecke im Detail':'Sample route in detail'],
  ['a5-frame','u2-a5-frame.png',t.formats['a5-frame'][0]],
  ['alu-a4','trim-alu-a4.png',t.formats['alu-a4'][0]],
  ['led','led.png',t.formats.led[0]],
  ['led','trim-led.png',de?'Leuchtrahmen im Detail':'Light frame in detail']
].filter(([id])=>!id||id in prices)
const finishes={'a5-frame':de?'A5 · Holzrahmen':'A5 · Wood frame','alu-a4':'A4 · Alu-Dibond',led:t.formats.led[0]}
const labels=t.steps.split(',')
$('myline').innerHTML=`
<main>
<button id="back">← ${t.back}</button>
<div class="heading">
<div class="kicker">${t.product} · ${de?'Personalisierter Druck':'Personalised print'}</div>
<h1 tabindex="-1" id="title"></h1>
</div>
<section id="start">
<figure>
<div class="showcase">
<div class="thumbs" role="group" aria-label="${de?'Produktbilder':'Product photos'}">
${photos.map(([,src,alt],i)=>`<button type="button" aria-pressed="${i===0}" aria-label="${alt}"><img src="./${src}" alt="" fetchpriority="low"></button>`).join('')}
</div>
<button id="openPhoto" aria-label="${de?'Produktbild vergrößern':'Enlarge product photo'}"><img id="photo" src="./${photos[0][1]}" alt="${photos[0][2]}" fetchpriority="high"><span aria-hidden="true">${ML_PLUS}</span></button>
</div>
<figcaption aria-live="polite" id="photoLabel">${photos[0][2]}</figcaption>
</figure>
<div class="overview">
<p class="intro">${de?'Wähle zwei Haltestellen und ergänze einen Namen und die Jahre, die dir etwas bedeuten.':'Pick two stops, then add a name and the years that matter to you.'}</p>
<dl class="pricing">${Object.keys(prices).map(id=>`<div><dt>${finishes[id]}</dt><dd>${price(id)}</dd></div>`).join('')}</dl>
<div class="shipping">${t.shipping}</div>
</div>
<div class="entry">
<h2>${de?'Wähle deine Haltestellen':'Choose your stops'}</h2>
<form id="search" autocomplete="off">
${stops.map(k=>`<div class="field"><label for="${k}">${t[k]}<small id="${k}Missing">${t.missing}</small></label>
<input id="${k}" role="combobox" aria-controls="${k}List" aria-expanded="false" aria-autocomplete="list" maxlength="100" placeholder="${t.placeholder}">
<div class="results" role="listbox" aria-label="${t[k]}" id="${k}List"></div></div>`).join('')}
<div id="alert" role="alert"></div><button disabled class="primary" id="go">${t.go} →</button></form>
</div>
<details id="gallery"><summary>${de?'Formate und Lieferung':'Formats and delivery'}${'alu-a4' in prices?(de?' · Video':' · Video'):''}</summary>
${Object.keys(prices).map(id=>`<p><strong>${t.formats[id][0]} · ${t.formats[id][1]}</strong><br>${t.formats[id][2]}</p>`).join('')}
<p>${t.delivery}</p>
${'alu-a4' in prices?`<div class="room"><img id="wall" loading="lazy" src="./wall.jpg" alt="${photos.find(a=>a[0]==='alu-a4')[2]}"><video id="room" aria-label="${de?'A4 an der Wand':'A4 on the wall'}" muted playsinline controls preload="none" poster="./wall.jpg" src="./room.mp4"></video></div>`:''}
<p class="fine">${de?'Illustrationen mit Beispieldaten. Dekoration nicht enthalten.':'Illustrations with sample data. Room accessories not included.'}</p>
</details>
</section>
<nav aria-label="${de?'Gestaltungsschritte':'Design steps'}">${labels.map((x,i)=>`<span><i>${i+1}</i> ${x}</span>`).join('')}</nav>
<section id="choose"><p id="pair"></p><div id="cards"></div></section>
<section id="edit">
<div class="proof"><button id="zoom"><img id="image" alt="${t.edit}" hidden><span>${t.zoom} ${ML_PLUS}</span></button>
<div role="status" id="status"></div>
</div>
<button id="mini" aria-hidden="true" tabindex="-1"><img alt=""><span>${t.zoom} ${ML_PLUS}</span></button>
<div class="controls">
<div role="alert" id="fieldError"></div>
${fields.map((k,i)=>`<label for="${k}">${t[k]}<small id="${k}Count"></small></label><input id="${k}" autocomplete="off" maxlength="${[50,24,90][i]}">`).join('')}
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
<div id="total" role="status"></div><div class="fine">${t.shipping}</div><p class="fine">${t.delivery}</p></fieldset>
<button class="primary" id="review" disabled hidden>${t.review}</button>
<div id="result"><p id="outcome" role="status"></p>
<a hidden target="_top" id="viewCart" href="https://www.walkofberlin.com/${lang==='de'?'de/':''}cart-page">${t.viewCart}</a> <button hidden id="again">${t.again}</button></div>
<dialog id="final" aria-label="${t.review}">
<button id="return">← ${t.back}</button>
<img id="finalImage" alt="${t.edit}">
<strong id="finalTotal"></strong>
<label><input id="approved" type="checkbox">${t.approve}<ul>${t.items.map(x=>'<li>'+x+'</li>').join('')}</ul></label>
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
// Paint the actual gallery, title and available prices while Wix hydrates.
// Do not focus, restore a private draft, or accept input on a disposable host.
if(frame.mlInteractive===false){
  const main=document.querySelector('main')
  $('title').textContent=t.start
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
const thumbs=Array.from(document.querySelectorAll('.thumbs button'))
let current=0,touch
function showPhoto(index){
  current=(index+photos.length)%photos.length
  const [,src,alt]=photos[current]
  $('photo').src='./'+src
  $('photo').alt=$('photoLabel').textContent=alt
  thumbs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)))
}
thumbs.forEach((button,i)=>{
  button.onclick=()=>showPhoto(i)
  button.onkeydown=e=>{
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.key))return
    e.preventDefault()
    showPhoto(i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1))
    thumbs[current].focus()
  }
})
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
const track=step=>{try{window.myLineBridge?.track?.(step)}catch{}}
let proofRequest,proofBlob
// The editor may be ready while Wix still owns the product page. Gate
// review and freezing on the live product handoff and source attribution.
let sourceReady=false
const canOrder=()=>sourceReady&&(!frame.mlCanOrder||frame.mlCanOrder())
function syncReview(){
  $('review').disabled=!proofRequest||!canOrder()
  $('review').textContent=proofRequest&&!canOrder()?t.busy:t.review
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
  const q=new URLSearchParams(location.search)
  const clean=x=>/^[a-z0-9_.:/-]{1,60}$/.test(x||'')?x:''
  const label=clean(window.myLineBridge?.landing?.label)||clean(q.get('utm_source'))||'direct'
  const first=clean(window.__bwYsFirstSrc)||(label==='myline-mail'?'':label)
  return ['src.'+label,first,'f.site'].filter(Boolean).join('~')
}
async function cart(op,payload={}){
  return window.myLineBridge.request(op,payload)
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
  for(const canvas of document.querySelectorAll('.scene canvas')){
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
  const ids=['start','choose','edit']
  if(step!==3)$(step===1?'search':'choose').insertBefore($('alert'),step===1?$('go'):$('cards'))
  ids.forEach((id,i)=>{$(id).hidden=i+1!==step})
  $('myline').dataset.step=step
  document.querySelectorAll('#myline nav span').forEach((el,i)=>{
    el.classList.toggle('active',i+1===step)
    if(i+1===step)el.setAttribute('aria-current','step')
    else el.removeAttribute('aria-current')
  })
  $('title').textContent=t[ids[step-1]]
  $('title').focus({preventScroll:true})
  scrollTo(0,0)
}
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function post(op,data){
  try{
    const r=await fetch(api+'myline',{
      method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8',},cache:'no-store',credentials:'omit',
      body:JSON.stringify({op,...data}),signal:AbortSignal.timeout(30000)})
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
    $('warnings').textContent=''
    delete s.names
    delete s.selection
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
    const toggle=element('button',title)
    toggle.id=id+'Toggle'
    toggle.append(element('small',t.used.replace('#',used).replace('%',max)))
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
      const full=!box.checked && used>=max
      box.disabled=!!r.locked||full
      const reason=r.index===0?t.lockHome:r.index===rows.length-1?t.lockWork:t.lockChange
      const extra=r.locked?reason:r.added?t.auto:box.checked?t.printed:
        full?t.remove:r.on?t.omitted:t.off
      label.append(box,element('span',r.name||r.caption),element('small',extra))
      label.classList.toggle('locked',!!r.locked)
      box.onchange=()=>{
        s[id]=Array.from(panel.querySelectorAll('input:checked'),x=>x.value).join(',')
        // Keep the last confirmed ticks and captions together during the redraw.
        box.checked=r[flag]
        draw()
      }
      body.append(label)
    }
    $('settings').append(panel)
  }
  if(layout.stops.length>layout.limits.names)group('names',t.names,t.guide,layout.stops)
  if(layout.landmarks.length)group('selection',t.sights,t.sightHint,layout.landmarks)
  $('warnings').textContent=layout.omittedWater.length?t.water+' · '+layout.omittedWater.map(x=>x.name).join(', '):''
}
function pending(value){
  $('settings').inert=value
  if(!value && pending.focus && document.activeElement===document.body){
    $(pending.focus)?.focus({preventScroll:true})
  }
  if(!value)pending.focus=''
}
function draw(){
  invalidate()
  if($('settings').contains(document.activeElement))pending.focus=document.activeElement.id
  pending(true)
  save()
  const n=++revision
  clearTimeout(timer)
  $('fieldError').textContent=''
  $('mini').disabled=true
  $('status').textContent=t.busy

  $('zoom').disabled=true
  $('formats').setAttribute('aria-busy','true')
  const p={format:s.format,from:s.home,to:s.work,key:s.key,pick:s.pick,lang,names:s.names,selection:s.selection}
  for(const k of fields)p[k]=s[k]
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
      scenes(img,p.format)
      proofRequest=p
      proofBlob=blob
      $('formats').classList.toggle('previewOnly',layout.sale!==true)
      $('review').hidden=layout.sale!==true
      syncReview()
      if(layout.sale!==true)$('outcome').textContent=t.closed
      track('preview')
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
      error.textContent=t[e]||t.server
      if(!['offline','server'].includes(e))return
      const retry=element('button',t.retry)
      retry.onclick=draw
      error.append(retry)
    }
  },250)
}
for(const k of fields){
  const x=$(k)
  x.value=s[k]
  const count=()=>$(k+'Count').textContent=x.value.length+' / '+x.maxLength
  count()
  x.oninput=()=>{s[k]=x.value;count();draw()}
}
$('zoom').onclick=()=>{$('full').src=url;$('large').showModal()}
$('close').onclick=()=>$('large').close()
$('stats').placeholder=t.statsHint
$('mini').onclick=()=>$('zoom').click()
const proof=document.querySelector('.proof')
function compact(){
  const bar=$('mini')
  const visible=bar.offsetHeight>0&&!$('image').hidden&&proof.getBoundingClientRect().bottom<0&&
    $('formats').getBoundingClientRect().top>bar.offsetHeight+16&&!document.querySelector('dialog[open]')
  bar.classList.toggle('visible',visible)
  if(visible){
    const controls=bar.nextElementSibling
    controls.style.setProperty('--clip',bar.offsetHeight+8-controls.getBoundingClientRect().top+'px')
  }
}
new ResizeObserver(compact).observe($('settings'))
document.addEventListener('close',compact,true)
addEventListener('scroll',compact,{passive:true})
addEventListener('resize',compact)
function keepFieldVisible(){
  const field=document.activeElement
  if(!field.matches('.controls input:not([type=checkbox])'))return
  const view=window.visualViewport
  const top=(view?.offsetTop||0)+$('mini').offsetHeight+8
  const bottom=(view?.offsetTop||0)+(view?.height||innerHeight)-8
  const rect=field.getBoundingClientRect()
  if(rect.top<top||rect.bottom>bottom)scrollBy(0,rect.top-top)
}
window.visualViewport?.addEventListener('resize',keepFieldVisible)
document.addEventListener('focusin',()=>requestAnimationFrame(keepFieldVisible))
const restore=s.step
screen(restore===3?3:1)
if(restore===3)draw()
if(restore===2)routes(true)

}
