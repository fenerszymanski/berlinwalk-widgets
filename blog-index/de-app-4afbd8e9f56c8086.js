(function start(base,render,links,layout){
  const rows=[],hub='/de/blog',cat=hub+'/categories/leben-in-berlin';
  const slug=s=>typeof s==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
  const title=t=>typeof t==='string'&&!!t.trim();
  const cover=id=>typeof id==='string'&&/^[a-zA-Z0-9_~.-]+$/.test(id);
  const validRev=id=>typeof id==='string'&&/^[0-9a-f]{16}$/.test(id);
  function valid(data,page,article){
    if(!data||!validRev(data.rev)||!Array.isArray(data.rows))return false;
    const a=data.rows;
    if(!a.length||new Set(a.map(r=>r[0])).size!==a.length)return false;
    if(!a.every(r=>Array.isArray(r)&&slug(r[0])&&title(r[1])&&cover(r[3])&&title(r[4])&&Number.isInteger(r[5])&&r[5]>0))return false;
    if(article)return a.length===4&&article===a[0][0]&&title(a[0][6])&&Array.isArray(a[0][7])&&a[0][7].length===3&&a[0][7].every((s,i)=>s===a[i+1][0]);
    return data.page===page&&Number.isSafeInteger(data.total)&&data.total>=4&&a.length===Math.min(data.total-15*(page-1),15)&&a.every(r=>title(r[2])&&title(r[6]));
  }
  function key(){
    const path=location.pathname.replace(/\/+$/,'');
    if(path!==hub&&path!==cat)return path;
    const p=new URLSearchParams(location.search);
    return path+'?'+p.get('seite')+'-'+p.get('ausgabe');
  }
  let last,seq=0;
  async function route(){
    const k=key();
    if(k===last)return;
    last=k;
    const now=++seq,p=location.pathname.replace(/\/+$/,'');
    const onList=p===hub||p===cat,article=p.startsWith('/de/post/')?p.slice(9):'';
    const current=()=>now===seq&&k===key();
    rows.length=0;
    window.dispatchEvent(new Event('wb:edition'));
    if(p.startsWith('/post/')){
      const m=window.__wbDeMatches?.find?.(r=>'/post/'+r[0]===p);
      if(m&&slug(m[1])&&title(m[2])){
        rows.push([m[1],m[2],m[0]]);links(rows,null);window.dispatchEvent(new Event('wb:edition'));
      }
      return;
    }
    if(!onList&&!slug(article))return;
    if(onList){links(rows,null);layout(rows,base)}
    const params=new URLSearchParams(location.search);
    const requested=Number(params.get('seite'));
    const page=onList&&Number.isSafeInteger(requested)&&requested>1&&requested<100000?requested:1;
    const pin=page>1?params.get('ausgabe'):null;
    const file=onList?'page-'+page:'posts/'+article;
    let active;
    for(const slot of ['current','previous']){
      try{
        const url=base+'de/'+slot+'/'+file+'.json';
        const res=await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(4500)});
        if(!current())return;
        if(!res.ok)continue;
        const data=await res.json();
        if(!valid(data,page,article))continue;
        if(slot==='current'&&validRev(pin)&&data.rev!==pin){active=data;continue}
        if(active&&data.rev!==pin)break;
        active=data;break;
      }catch{}
    }
    if(!current())return;
    if(!active&&page>1){
      // A stale archive link must still reach a usable page.
      location.replace(p);return;
    }
    if(!active){last=undefined;return}
    if(onList){
      if(window.__wbChangeList)window.__wbChangeList(active.rows,active);
      else render(active.rows,active);
    }else{
      rows.push(...active.rows);links(rows,null);layout(rows,base);
      window.dispatchEvent(new Event('wb:edition'));
    }
    document.documentElement.dataset.wbDeRevision=active.rev;
  }
  window.__wbDeRoute=route;
  new MutationObserver(()=>{if(last!==key())route()}).observe(document.documentElement,{childList:true,subtree:true});
  for(const name of ['popstate','pageshow','online'])addEventListener(name,route);
  window.navigation?.addEventListener('navigatesuccess',route);
  route();
})("https://fenerszymanski.github.io/berlinwalk-widgets/blog-index/",function germanListing(posts, pager) {
  const cat = '/de/blog/categories/leben-in-berlin';
  const hub = '/de/blog';
  const clean = () => location.pathname.replace(/\/+$/, '');
  const pages = [hub, cat];
  if (!pages.includes(clean())) return;
  if (!document.documentElement || document.readyState==='loading') {
    document.addEventListener('DOMContentLoaded',()=>germanListing(posts,pager),{once:true});
    return;
  }
  const root = document.documentElement;
  const heading = 'Mein Berlin';
  const description = 'Berlin vor deiner Haustür. Entdecke die Geschichte deiner Straße, deines Hauses und der Bäume vor deinem Fenster.';
  const css = `
@font-face{font-family:WbDeFraunces;font-weight:100 900;font-display:swap;src:url(https://fenerszymanski.github.io/berlinwalk-widgets/brand/fonts/editorial-v2/Fraunces-Variable.woff2)}
@font-face{font-family:WbDeMono;font-weight:600;font-display:swap;src:url(https://fenerszymanski.github.io/berlinwalk-widgets/brand/fonts/editorial-v2/IBMPlexMono-SemiBold.woff2)}
html[data-wb-de-list] #comp-mppyfuyg,html[data-wb-de-list] #comp-mm3d94ml{display:none!important}
#wb-de-journal{position:relative;pointer-events:auto!important;grid-area:auto;display:block;width:100%;min-width:0;background:#fcfaf2;color:#163924;font:17px/1.53 Arial,sans-serif;text-align:left;overflow-wrap:break-word}
#wb-de-journal *{box-sizing:border-box}
#wb-de-journal .wb-in{max-width:1170px;margin:0 auto;padding:clamp(28px,5vw,68px) clamp(17px,4vw,48px) 60px}
#wb-de-journal .wb-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
#wb-de-journal .wb-k{display:block;color:#325a3c;font:600 clamp(11px,1.3vw,13px)/1.44 WbDeMono,monospace;text-transform:uppercase;letter-spacing:.065em}
#wb-de-journal .wb-k:before{content:'';display:inline-block;height:4px;width:28px;background:#ffca0b;vertical-align:middle;margin-right:12px}
#wb-de-journal h1,#wb-de-journal h2{color:#164c2b;font:640 clamp(31px,3.15vw,42px)/1.09 WbDeFraunces,Georgia,serif;letter-spacing:-.032em;hyphens:auto;text-wrap:balance;margin:12px 0}
#wb-de-journal h1{font-size:clamp(46px,7vw,86px);margin:14px 0}
#wb-de-journal p{color:#253d2b;font:400 clamp(16px,1.5vw,19px)/1.53 Arial,sans-serif;margin:12px 0 16px}
#wb-de-journal p.wb-intro{max-width:750px;font-size:clamp(19px,2.1vw,25px);line-height:1.42;margin-bottom:clamp(25px,4vw,44px)}
#wb-de-journal a{color:#18542c;font:600 16px/1.35 Arial,sans-serif;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:2px;text-decoration-color:#ecb100}
#wb-de-journal a:focus-visible{outline:3px solid #19705c;outline-offset:3px}
#wb-de-journal .wb-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:38px 28px}
#wb-de-journal a.wb-card{display:block;text-decoration:none}
#wb-de-journal .wb-card:hover h2{text-decoration:underline;text-decoration-color:#efbb12;text-underline-offset:.14em}
#wb-de-journal .wb-card img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:4px;background:#f3eddc}
#wb-de-journal .wb-card>div{padding:18px 0 0}
#wb-de-journal .wb-card b{display:inline-block;padding-bottom:3px;border-bottom:3px solid #facc19}
#wb-de-journal .wb-lead{grid-column:span 2;display:grid!important;grid-template-columns:1.15fr 1fr;align-items:center;gap:30px;background:#e8eedc;border-radius:5px}
#wb-de-journal .wb-lead img{aspect-ratio:auto;object-fit:contain}
#wb-de-journal .wb-lead>div{padding:24px 23px 24px 0}
#wb-de-journal nav{margin-top:42px;padding-top:21px;border-top:1px solid #aeb8a4;display:flex;justify-content:space-between;flex-wrap:wrap;gap:16px}
@media(max-width:770px){#wb-de-journal .wb-grid{display:block}#wb-de-journal a.wb-card{display:block!important;margin-bottom:32px}#wb-de-journal .wb-lead>div{padding:20px}#wb-de-journal .wb-card p{font-size:17px}#wb-de-journal .wb-top a{font-size:14px}}
`;
  const make = (name, value, cls) => {
    const node = document.createElement(name);
    if (value) node.textContent = value;
    if (cls) node.className = cls;
    return node;
  };
  const link = (href, value, cls) => {
    const a = make('a',value,cls); a.href = href; a.target = '_top'; return a;
  };
  function render(path) {
    const home = path === hub;
    const host = make('section'); host.id = 'wb-de-journal'; host.lang = 'de'; host.dataset.path = path;
    host.setAttribute('aria-labelledby','wb-de-title');
    const box = make('div','','wb-in');
    const top = make('div','','wb-top');
    top.append(make('span',home ? 'Walk of Berlin  /  Leben in Berlin' : 'Walk of Berlin  /  Kategorie','wb-k'));
    if(home){const l=link('/blog','English ↗');l.lang='en';top.append(l)}
    else top.append(link(hub,'← Mein Berlin'));
    const title = make('h1',home ? heading : 'Leben in Berlin'); title.id = 'wb-de-title';
    box.append(top,title,make('p',home ? 'Was stand früher in deinem Hof? Wer hat in deinem Haus gewohnt? Ich zeige dir, wie du die Geschichten direkt vor deiner Haustür findest.' : 'Von der alten Hausnummer bis zum Baum vor dem Fenster. Hier kannst du deinen eigenen Kiez erkunden.','wb-intro'));
    const grid = make('div','','wb-grid');
    posts.forEach(([slug,h,desc,id,alt,min,topic],i)=>{
      const a=link('/de/post/'+slug,'','wb-card'+(i ? '' : ' wb-lead'));
      const img=make('img');img.src='https://static.wixstatic.com/media/'+id+'/v1/fit/w_1100,h_800,q_85,enc_auto/berlin.jpg';
      img.alt=alt; if(!i) img.fetchPriority='high';else img.loading='lazy';
      const text = make('div');text.append(make('span',topic+' · '+min+' Min.','wb-k'),make('h2',h),make('p',desc),make('b','Weiterlesen →'));
      a.append(img,text);grid.append(a);
    });
    if(!posts.length)grid.append(make('p','Die ersten Geschichten erscheinen in Kürze.'));
    const links=make('nav');links.setAttribute('aria-label','Weitere Seiten');
    links.append(home&&posts.length?link(cat,'Alle Beiträge aus „Leben in Berlin“'):link(hub,'Mein Berlin'),link('/de/category/all-products','Zum Berliner Shop →'));
    box.append(grid);
    if(pager && pager.total>15){
      const pages=make('nav');
      pages.setAttribute('aria-label','Seiten der Artikelliste');
      const count=Math.ceil(pager.total/15);
      const add=(n,label,rel)=>{
        const a=link(path+(n===1?'':'?seite='+n+'&ausgabe='+pager.rev),label);
        a.rel=rel; pages.append(a);
      };
      if(pager.page>1)add(pager.page-1,'← Zurück','prev');
      pages.append(make('span','Seite '+pager.page+' von '+count,'wb-k'));
      if(pager.page<count)add(pager.page+1,'Weitere Beiträge →','next');
      box.append(pages);
    }
    box.append(links);host.append(box);return host;
  }
  let originalTitle='';
  const bases = new Map();
  function meta(attr,key,content){
    let el = document.querySelector('meta['+attr+'="'+key+'"]');
    if(!el){el=make('meta');el.setAttribute(attr,key);document.head.append(el);bases.set(el,null)}
    if(!bases.has(el))bases.set(el,el.content);
    if(el.content!==content)el.content=content;
  }
  function apply(){
    const path=clean(),current=document.getElementById('wb-de-journal');
    if(!pages.includes(path)){
      if(current)current.remove();
      if(root.hasAttribute('data-wb-de-list')){
        root.removeAttribute('data-wb-de-list');
        for(const [el,old] of bases){if(el.isConnected&&[description,heading+' | Walk of Berlin','Leben in Berlin | Walk of Berlin'].includes(el.content)){if(old===null)el.remove();else el.content=old}}
        bases.clear();if(originalTitle&&[heading+' | Walk of Berlin','Leben in Berlin | Walk of Berlin'].includes(document.title))document.title=originalTitle;
        originalTitle='';
      }
      return;
    }
    const target=document.getElementById('comp-mppyfuyg') || document.getElementById('comp-mm3d94ml');
    if(!target)return;
    if(!document.getElementById('wb-de-journal-css')){
      const s=make('style',css); s.id='wb-de-journal-css';document.head.append(s);
    }
    if(!current||current.dataset.path!==path||current.parentNode!==target.parentNode){
      if(current)current.remove();
      target.before(render(path));
    }
    if(!root.hasAttribute('data-wb-de-list'))root.setAttribute('data-wb-de-list','');
    const title=(path===hub?heading:'Leben in Berlin')+' | Walk of Berlin';
    if(document.title!==title){if(!originalTitle)originalTitle=document.title;document.title=title}
    meta('name','description',description);
    for(const k of ['og:title','twitter:title'])meta(k.startsWith('og')?'property':'name',k,title);
    for(const k of ['og:description','twitter:description'])meta(k.startsWith('og')?'property':'name',k,description);
  }
  if(!pages.includes(clean())||window.__wbGermanBlog)return;
  window.__wbGermanBlog=true;
  if(pager)window.__wbChangeList=(items,info)=>{
    posts=items; pager=info;
    document.getElementById('wb-de-journal')?.remove();apply();
  };
  let queued=false;
  const update=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;apply()})}};
  const observer=new MutationObserver(update);
  observer.observe(document.documentElement,{subtree:true,childList:true});
  addEventListener('popstate',update);addEventListener('pageshow',update);
  apply();setTimeout(apply,1000);setTimeout(apply,4000);
},function journalLinks(rows, file) {
  const clean = () => location.pathname.replace(/\/+$/, '');
  const hub = '/de/blog', cat = hub + '/categories/leben-in-berlin';
  const german = path => rows.find(r => '/de/post/' + r[0] === path);
  const related = path => rows.find(r => '/post/' + r[2] === path);
  const onList = path => path === hub || path === cat;
  if (!german(clean()) && !related(clean()) && !onList(clean())) return;
  if (window.__wbJournalLinks) return;
  window.__wbJournalLinks = true;
  const css = `
@font-face{font-family:WbDeFraunces;font-weight:100 900;font-display:swap;src:url(https://fenerszymanski.github.io/berlinwalk-widgets/brand/fonts/editorial-v2/Fraunces-Variable.woff2)}
html[data-wb-de-story] article[data-hook=post] :is(h1,h2,h3){font-family:WbDeFraunces,Georgia,serif!important;line-height:1.13!important;letter-spacing:-.025em!important;color:#164c2b!important;hyphens:auto;overflow-wrap:break-word;text-wrap:balance}
html[data-wb-de-story] h1[data-hook=post-title]{font-size:clamp(32px,5vw,56px)!important}
html[data-wb-de-story] [data-hook=post-description] :is(h2,h3) :is(span,strong){font-family:inherit!important;color:inherit!important}
@media(max-width:760px){
html[data-wb-de-story] #TPAMultiSection_mm3d8smc{width:100%!important;max-width:100%!important;margin-inline:0!important;justify-self:center!important}
html[data-wb-de-story] [data-hook=post-page-root]>div:has(>[data-hook=content-wrapper]){padding-inline:0!important}
html[data-wb-de-story] [data-hook=post-description] :is(p,li,a){overflow-wrap:anywhere;hyphens:auto}
html[data-wb-de-story] [data-hook=post-description] :is(h2,h3){font-size:clamp(23px,6.6vw,32px)!important}
html[data-wb-de-story] [data-hook=post-description] :is(h2,h3) span{font-size:inherit!important}
}
#wb-journal-links{display:block;box-sizing:border-box;max-width:740px;margin:28px auto 18px;padding:18px 20px;border-left:4px solid #ffca0b;background:#f3f5e9;font:600 16px/1.45 Arial,sans-serif;color:#164c2b;overflow-wrap:anywhere}
.bw-c-page>#wb-journal-links{grid-column:2;align-self:start;justify-self:stretch}
html[data-wb-de-surface] :is(.bw-header-submenu,.bw-header-mobile-section) a[href*="/de/blog/categories/"]:not([href*="/leben-in-berlin"]){display:none!important}
html[data-wb-de-surface] .bw-header-submenu li:has(>a[href*="/de/blog/categories/"]:not([href*="/leben-in-berlin"])){display:none!important}
#wb-journal-links a{display:block;color:#164c2b;text-decoration:underline;text-underline-offset:3px;text-decoration-color:#8c9c78;padding:5px 0}
#wb-journal-links a:focus-visible{outline:2px solid #164c2b}
@media(max-width:780px){#wb-journal-links{margin-inline:18px}}
`;
  function loadEdition(path) {
    if(!file || !(german(path)||onList(path)) || document.getElementById('wb-de-reading-js'))return;
    const script = document.createElement('script');
    script.id='wb-de-reading-js';
    script.crossOrigin='anonymous'; script.integrity=file[1];
    script.src=file[0]; script.dataset.edition=JSON.stringify(rows);
    script.async=true; script.fetchPriority='high';
    document.head.append(script);
  }
  loadEdition(clean());
  const changed=new Map(),labels=new Map();
  function boot(){
    const style=document.createElement('style');style.textContent=css;document.head.append(style);
    const add=(nav,href,text)=>{const a=document.createElement('a');a.textContent=text;a.href=href;a.target='_top';nav.append(a)};
    const apply=()=>{
      const path=clean(),item=german(path),match=related(path);
      const root=document.documentElement;
      root.toggleAttribute('data-wb-de-story',!!item);
      root.toggleAttribute('data-wb-de-surface',!!item||onList(path));
      loadEdition(path);
      for(const [label,copy] of labels){
        if(!label.isConnected){labels.delete(label);continue}
        if(!item&&!onList(path)){if(label.textContent===copy[1])label.textContent=copy[0];labels.delete(label)}
      }
      if(item||onList(path)){
        for(const label of document.querySelectorAll('footer h3+span, .bw-site-footer h3+span')){
          if(label.previousElementSibling?.textContent?.trim()!=='Lesen'||label.textContent.trim()!=='Auf Englisch'||label.children.length)continue;
          labels.set(label,[label.textContent,'Auf Deutsch und Englisch']);label.textContent='Auf Deutsch und Englisch';
        }
      }
      const before=document.getElementById('wb-journal-links');
      if(before&&before.dataset.route!==path)before.remove();
      for(const [a,urls] of changed){
        if(!a.isConnected){changed.delete(a);continue}
        if(!item&&!onList(path)){if(a.href===urls[1])a.href=urls[0];changed.delete(a)}
      }
      if(item||onList(path)){
        for(const a of document.querySelectorAll('a[href*="/blog"]')){
          if(a.closest('#wb-de-journal,#wb-journal-links,[data-hook=post-description]')||a.origin!==location.origin)continue;
          const plain=a.pathname.replace(/\/+$/,'');
          const to=['/blog',hub].includes(plain)?hub:/^\/(de\/)?blog\/categories\/living-in-berlin$/.test(plain)?cat:null;
          if(!to||a.href===location.origin+to)continue;
          if(!changed.has(a))changed.set(a,[a.href,location.origin+to]);a.href=to;
        }
      }
      if(!item&&!match)return;
      const body=document.querySelector('article[data-hook=post] [data-hook=post-description]');
      if(!body||document.getElementById('wb-journal-links'))return;
      const nav=document.createElement('nav');nav.id='wb-journal-links';nav.lang='de';nav.dataset.route=path;
      nav.setAttribute('aria-label',item?'Mehr aus Berlin':'Zum Thema auf Deutsch');
      if(item){
        add(nav,hub,'← Mein Berlin');
        rows.filter(r=>r!==item).sort((a,b)=>Math.abs(rows.indexOf(a)-rows.indexOf(item))-Math.abs(rows.indexOf(b)-rows.indexOf(item))).slice(0,2).forEach(r=>add(nav,'/de/post/'+r[0],r[1]));
        add(nav,cat,'Alle Beiträge aus „Leben in Berlin“ →');
      }else add(nav,'/de/post/'+match[0],'Auf Deutsch · '+match[1]+' →');
      body.after(nav);
    };
    let pending=false;
    const queue=()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;apply()})}};
    addEventListener('wb:edition',queue);
    new MutationObserver(queue).observe(document.body,{subtree:true,childList:true});
    addEventListener('popstate',queue);addEventListener('pageshow',queue);apply();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
},function readingLayout(rows,resource) {
  if(window.__wbReadingDE)return;
  const font = resource + '../brand/fonts/';
  const hub = '/de/blog', category = hub + '/categories/leben-in-berlin';
  const path = () => location.pathname.replace(/\/+$/, '');
  const match = route => rows.find(r => route === '/de/post/' + r[0]);
  const valid = route => route === hub || route === category || !!match(route);
  if (!valid(path())) return;
  window.__wbReadingDE = true;
  const make = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  function link(url, label, cls) {
    const a = make('a', cls, label); a.href = url; a.target = '_top'; return a;
  }
  const styles = make('style');
  styles.id = 'wb-edition-style';
  const base = 'html[data-wb-edition]';
  const post = 'html[data-wb-edition][data-wb-de-story]';
  // All overrides are scoped. Leave native Wix sections, post title, prose, lists and share controls in place.
  styles.textContent = (
    '@font-face{font-family:WbEdition;src:url(' + font + 'wobby/Wobby-Regular.woff2) format("woff2");font-weight:400;font-display:swap}' +
    '@font-face{font-family:WbNumbers;src:url(' + font + 'editorial-v2/IBMPlexMono-SemiBold.woff2) format("woff2");font-weight:600;font-display:swap}' +
    '@font-face{font-family:WbShopSans;src:url(' + resource + '../storefront/20261022-c4/fonts/SpaceGrotesk-Variable-latin.woff2) format("woff2");font-weight:300 700;font-display:swap}' +
    documentStyles()
  ).replaceAll('@@',post).replaceAll('~DE', base);
  document.head.append(styles);
  function mastheads() {
    for (const main of document.querySelectorAll('bw-site-header .bw-header-main')) {
      if (main.querySelector('.wb-mast')) continue;
      const nav = make('nav','wb-mast');
      nav.lang = 'de'; nav.setAttribute('aria-label','Blog und Store');
      const home = link(hub,'','wb-mark'), logo = make('img');
      home.setAttribute('aria-label','Mein Berlin – zur Blog-Startseite');
      logo.alt = 'Berlin travel & history notes'; logo.width = 2253; logo.height = 743;
      logo.src = resource + 'assets/walkofberlin-blog-logo.png?v=20261002';
      home.append(logo);
      const store = link('/de/category/all-products','Store','wb-tab');
      const blog = link(hub,'Blog','wb-tab wb-now');
      nav.append(home,store,blog); main.append(nav);
    }
    for (const label of document.querySelectorAll('.bw-site-footer h3')) {
      const col = label.closest('.bw-footer-col') || label.parentElement;
      if (!col || col.querySelectorAll('h3').length !== 1) continue;
      const text = label.textContent.trim();
      if (['Kostenlose Tools','Lauf mit mir'].includes(text)) col.classList.add('wb-unavailable');
      if (text === 'Lesen') col.classList.add('wb-read-more');
    }
  }
  function photo(r, large=false) {
    const image=make('img');
    image.alt=large?r[4]:'';
    image.decoding='async';
    if (large) image.fetchPriority='high';
    else image.loading='lazy';
    const src = w => 'https://static.wixstatic.com/media/'+r[3]+'/v1/fit/w_'+w+',h_1200,q_88,enc_auto/berlin.jpg';
    image.sizes=large?'100vw':'(max-width:680px) 118px, 320px';
    image.srcset=(large?[800,1200,1600]:[320,660]).map(w=>src(w)+' '+w+'w').join(', ');
    image.src=src(large?1600:660);return image;
  }
  function cover(r) {
    const fig=make('figure','wb-cover');
    const img=photo(r,true);
    fig.append(img,make('figcaption','',r[4]));
    fig.dataset.focus=r[0];return fig;
  }
  function recommendations(r,nav) {
    if (!nav || nav.dataset.cards===r[0]) return;
    const cards=make('div','wb-suggestions');
    const order=r[7].map(slug=>rows.find(x=>x[0]===slug)).filter(Boolean);
    if (order.length<2) return;
    for(const other of order){
      const a=link('/de/post/'+other[0],'','wb-suggestion');
      const copy=make('span','wb-teaser');
      copy.append(make('small','','Leben in Berlin · '+other[5]+' Min.'),make('strong','',other[1]));
      a.append(photo(other),copy); cards.append(a);
    }
    const label=make('h2','wb-more-title','Weitere Artikel');
    const ends=make('div','wb-more-links');
    ends.append(link(hub,'← Mein Berlin'),link(category,'Alle Beiträge aus „Leben in Berlin“ →'));
    nav.replaceChildren(label,cards,ends);
    nav.setAttribute('aria-label','Weitere Artikel');
    nav.dataset.cards=r[0];
  }
  let tracking=null;
  function detach(){
    if(tracking) tracking.abort();
    tracking=null;
  }
  function sections(body, headings, layout) {
    detach();
    tracking=new AbortController();
    const signal=tracking.signal;
    const toc=make('nav','wb-jumps');toc.setAttribute('aria-label','Inhaltsverzeichnis');
    const box=make('div','wb-stick');
    const label=make('span','wb-jump-label','In diesem Artikel');
    const fold=make('button','wb-fold','In diesem Artikel');
    fold.type='button';fold.setAttribute('aria-expanded','false');fold.setAttribute('aria-controls','wb-jumplist');
    const list=make('ol');list.id='wb-jumplist';
    const anchors=[];
    const toggle=open=>{fold.setAttribute('aria-expanded',String(open));box.classList.toggle('wb-open',open)};
    fold.addEventListener('click',()=>toggle(!box.classList.contains('wb-open')));
    toc.addEventListener('keydown',e=>{if(e.key==='Escape'){toggle(false);fold.focus()}});
    for (const h of headings) {
      if(!h.id)h.id='wb-abschnitt-'+(anchors.length+1);
      const li=make('li'), a=link('#'+h.id,'');a.removeAttribute('target');
      const num=make('span','wb-num',String(anchors.length+1).padStart(2,'0'));num.setAttribute('aria-hidden','true');
      a.append(num,make('span','',h.textContent.trim()));
      a.addEventListener('click',e=>{
        if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
        e.preventDefault();toggle(false);
        if(!h.hasAttribute('tabindex'))h.tabIndex=-1;
        h.focus({preventScroll:true});h.scrollIntoView({block:'start',behavior:'instant'});
      });
      anchors.push(a);li.append(a);list.append(li);
    }
    const poster=link('/de/product-page/your-berlin-street-in-1928-personalised-aerial-print-30-x-40-cm?utm_source=blog&utm_medium=sidebar&utm_campaign=de_1928&utm_content='+encodeURIComponent(path().split('/').pop()),'','wb-print');
    poster.setAttribute('aria-label','Deine Straße 1928 und heute – persönliches Poster im Shop gestalten');
    poster.append(make('i','wb-scene'),make('strong','','Deine Straße 1928'),make('b','','Poster gestalten →'));
    box.append(label,fold,list,poster);toc.append(box);body.before(toc);
    let at=-1,queued=false;
    const update=()=>{
      queued=false;if(!toc.isConnected)return;
      let next=0;
      headings.forEach((h,i)=>{if(h.getBoundingClientRect().top<=Math.max(145,innerHeight*.22))next=i});
      if(next===at)return;
      anchors[at]?.removeAttribute('aria-current');
      at=next;anchors[at].setAttribute('aria-current','location');
      if(innerWidth>1020 && list.scrollHeight>list.clientHeight){
        const pos=anchors[at].getBoundingClientRect(), view=list.getBoundingClientRect();
        if(pos.top<view.top)list.scrollTop-=view.top-pos.top;
        else if(pos.bottom>view.bottom)list.scrollTop+=pos.bottom-view.bottom;
      }
    };
    const sync=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
    addEventListener('scroll',sync,{passive:true,signal});
    addEventListener('resize',sync,{signal});update();
  }
  // Put the store between complete sections. A long section may instead
  // have a break between two prose paragraphs. Never split a list or figure.
  function inlineStore(rich) {
    if(rich.querySelector(':scope > .wb-store-inline'))return;
    const rect=rich.getBoundingClientRect();
    if(!rect.height)return;
    let spot,score=Infinity,started=false,prose=false;
    for(const block of rich.children){
      const el=block.firstElementChild;
      if(!el)continue;
      if(!started){if(block.querySelector('.wb-points'))started=true;continue}
      const h2=el.matches('h2');
      if(h2&&/^(Häufige Fragen|Bildnachweise|Quellen)/i.test(el.textContent.trim()))break;
      const paragraph=el.matches('p')&&el.textContent.trim().length>55;
      if(h2||el.matches('h3')||(prose&&paragraph)){
        const position=(block.getBoundingClientRect().top-rect.top)/rect.height;
        const distance=Math.abs(position-.4)+(h2 ? 0 : paragraph ? .075 : .025);
        if(distance<score){spot=block;score=distance}
      }
      prose=paragraph&&/[.!?“”»)]$/.test(el.textContent.trim());
    }
    if(!spot)return;
    const host=make('aside','wb-store-inline');
    host.lang='de';host.setAttribute('aria-label','Anzeige von Walk of Berlin');
    const shadow=host.attachShadow({mode:'open'}),style=make('style');
    style.textContent=storeStyles();
    const wrap=make('div','wrap'),shop=make('a','shop');
    shop.href='https://www.walkofberlin.com/de/category/all-products';
    shop.target='_blank';shop.rel='noopener noreferrer';
    const copy=make('span','text'),cta=make('span','cta','Zum Shop');
    cta.insertAdjacentHTML('beforeend','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12H21M14 5L21 12L14 19"/></svg>');
    copy.append(make('span','label','Walk of Berlin Store'),make('strong','title','Ein Stück Berlin'),
      make('span','desc','Poster, Taschen und Tassen mit Berliner Motiven.'),cta);
    const image=make('img','scene');
    image.alt='';image.loading='lazy';image.decoding='async';image.width=900;image.height=960;
    image.src=resource+'de-shop-60f70a9256c72cc4.webp';
    shop.append(copy,image);wrap.append(shop);shadow.append(style,wrap);
    spot.before(host);
  }
  function storeStyles(){return `
:host{display:block;width:100%;margin:0;contain:layout style;isolation:isolate}
*{box-sizing:border-box}
.wrap{container-type:inline-size}
a.shop{
 --ink:#11391c;--paper:#edf0e3;--lemon:#ffe600;
 display:flex;align-items:center;isolation:isolate;position:relative;overflow:hidden;
 font:500 15px/1.35 WbShopSans,Arial,sans-serif;letter-spacing:0;
 background:var(--paper);color:var(--ink);border-radius:14px;
 font-synthesis:none;text-align:left;text-decoration:none!important;
 -webkit-tap-highlight-color:rgba(251,218,14,.2);hyphens:manual;
}
a:focus-visible{outline:3px solid #16613d;outline-offset:4px}
a.shop:visited,a.shop:hover,a.shop:active{color:var(--ink)}
.shop .text{z-index:2;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;min-height:214px;padding:24px 0 24px 28px;width:51%}
.label{display:block;color:var(--ink);font:600 10.5px/1.3 WbNumbers,monospace;text-transform:uppercase;letter-spacing:.15em}
.title{display:block;font:400 clamp(36px,6.32cqw,44px)/1.04 WbEdition,Arial,sans-serif;letter-spacing:0;margin:9px 0 6px;text-wrap:balance}
.desc{display:block;font:500 15px/1.36 WbShopSans,Arial,sans-serif;color:#314935;text-wrap:pretty;max-width:17em}
.cta{display:inline-flex;height:42px;padding:0 18px;align-items:center;justify-content:center;gap:14px;margin-top:18px;border-radius:7px;background:var(--ink);color:#fffdf6!important;font:650 15px/1 WbShopSans,Arial,sans-serif;transition:background .16s ease}
.cta svg{width:18px;height:18px;display:block;transition:transform .18s ease}
.shop:hover .cta{background:#216530}
.shop:hover .cta svg{transform:translateX(3px)}
.shop .scene{display:block;position:absolute;right:0;top:50%;width:53%;height:auto;transform:translateY(-50%);pointer-events:none}
.shop{background:linear-gradient(112deg,#eef1e6 0%,#e0e8d5 84%,#dce4cf 100%)}
@container(max-width:580px){
 .shop .text{padding:21px 0 21px 21px;min-height:182px}
 .title{font-size:6.4cqw}.label{font-size:10px;letter-spacing:.1em}
 .desc{font-size:14px;max-width:94%}
 .cta{font-size:14px;min-height:44px;margin-top:14px;padding:0 14px;gap:10px}
}
@container(max-width:460px){
 .shop{border-radius:11px}
 .shop .text{min-height:168px;padding:19px 0 19px 17px;width:52%;align-self:center}
 .title{font-size:9.55cqw;line-height:.98;margin:10px 0 0;max-width:4.08em}
 .shop .desc{display:none}
 .label{font-size:9.5px;letter-spacing:.09em}
 .shop .scene{width:65%;right:-4%}
 .cta{margin-top:16px;font-size:14px;padding:0 14px;gap:11px;min-height:44px}
 .cta svg{width:16px}
}
@container(max-width:359px){
 .shop .text{padding-left:15px;min-height:157px}
 .shop .label{font-size:clamp(8px,2.52cqw,9px);letter-spacing:.075em}
 .title{font-size:9.7cqw}
 .cta{font-size:13px;gap:8px;padding:0 12px}
}
@container(max-width:309px){
 .shop .text{padding-left:12px;min-height:153px}
 .label{font-size:8.5px!important}.title{font-size:9.8cqw}
}
@media (prefers-reduced-motion:reduce){.shop *{transition:none!important}}
`}
  function decorate(r) {
    const art=document.querySelector('article[data-hook="post"]');
    const body=art?.querySelector('[data-hook="post-description"]');
    const h1=art?.querySelector('h1[data-hook="post-title"]');
    const hero=h1?.closest('header'),layout=body?.parentElement;
    if(!body||!hero||hero.parentElement!==layout||h1.textContent.trim()!==r[1])return;
    const heads=[...body.querySelectorAll('h2')],summary=heads.find(el=>el.textContent.trim()==='Kurz gesagt');
    const rich=summary?.parentElement?.parentElement;
    if(!rich||heads.length<4)return;
    const nav=layout.querySelector('#wb-journal-links');
    if(nav?.dataset.route===path())recommendations(r,nav);
    if(layout.dataset.wbReady===r[0]&&layout.querySelector('.wb-cover')&&hero.querySelector('.wb-standfirst')&&body.querySelector('.wb-sum')&&layout.querySelector('.wb-jumps')){
      inlineStore(rich);return;
    }
    const list=[...rich.querySelectorAll('ul')].find(u=>summary.compareDocumentPosition(u)&Node.DOCUMENT_POSITION_FOLLOWING);
    if(!list||list.children.length!==3)return;
    for(const n of layout.querySelectorAll('.wb-kicker,.wb-standfirst,.wb-cover,.wb-jumps'))n.remove();
    const titleBlock=h1.parentElement,inner=titleBlock.parentElement;
    layout.classList.add('wb-layout');hero.classList.add('wb-hero');body.classList.add('wb-copy');
    hero.firstElementChild.classList.add('wb-hero-in');
    inner.classList.add('wb-hero-stack');titleBlock.classList.add('wb-title');
    const by=inner.querySelector('[data-hook="profile-link"]');
    const meta=[...inner.children].find(n=>by&&n.contains(by));
    if(meta)meta.classList.add('wb-by');
    titleBlock.before(make('div','wb-kicker','Leben in Berlin · '+r[5]+' Min. Lesezeit'));
    titleBlock.after(make('p','wb-standfirst',r[6]));
    hero.after(cover(r));
    rich.classList.add('wb-rich');
    rich.querySelector('p')?.classList.add('wb-intro-p');
    summary.classList.add('wb-sum');list.classList.add('wb-points');
    sections(body,heads.filter(h=>h.textContent.trim()!=='Bildnachweise und Quellen'),layout);
    layout.dataset.wbReady=r[0];
    inlineStore(rich);
  }
  let queued=false;
  function apply() {
    queued=false;
    const route=path(),r=match(route),root=document.documentElement;
    root.toggleAttribute('data-wb-edition',valid(route));
    if(!valid(route)){detach();return}
    mastheads();
    if(r)decorate(r);else detach();
  }
  const queue=()=>{if(!queued){queued=true;requestAnimationFrame(apply)}};
  function start(){
    addEventListener('wb:edition',queue);
    new MutationObserver(queue).observe(document.body,{subtree:true,childList:true});
    addEventListener('popstate',queue);addEventListener('pageshow',queue);apply();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  function documentStyles(){return `

.wb-mast{display:none}
~DE .bw-header-main:has(>.wb-mast)>:not(.wb-mast),~DE .bw-header-wrap:has(.wb-mast) :is(.bw-header-mobile,.bw-header-progress,.bw-header-top){display:none!important}
~DE .bw-header-main:has(>.wb-mast){height:auto!important;min-height:0!important;padding:16px clamp(18px,4vw,48px)!important;width:100%!important;max-width:1220px!important;margin:0 auto!important;box-sizing:border-box!important}
~DE .bw-header-main .wb-mast{display:flex!important;align-items:center;width:100%;gap:clamp(20px,3vw,40px);text-align:left}
~DE .wb-mast .wb-mark{display:flex;align-items:center;margin-right:auto;min-width:0}
~DE .wb-mast .wb-mark img{width:clamp(138px,18vw,220px)!important;max-width:100%;height:auto!important;display:block}
~DE .wb-mast .wb-tab{display:inline-flex!important;align-items:center;justify-content:center;min-height:44px;min-width:44px;color:#164c2b!important;font:400 23px/1 WbEdition,Arial,sans-serif!important;position:relative;text-decoration:none!important}
~DE .wb-mast .wb-now:after,~DE .wb-mast .wb-tab:hover:after{content:'';position:absolute;bottom:1px;left:2px;right:2px;height:4px;background:#ffe600}
~DE .wb-mast a:focus-visible,~DE .wb-jumps :is(a,button):focus-visible,~DE #wb-journal-links a:focus-visible{outline:3px solid #19705c!important;outline-offset:3px!important}
~DE .bw-site-footer .wb-unavailable,~DE .bw-site-footer .wb-read-more :is(h3+span,a:not([href$="/de/blog"]):not([href$="/leben-in-berlin"])),~DE .bw-site-footer .bw-footer-brand>a[href*="weekly"],~DE .bw-site-footer .bw-footer-brand>p{display:none!important}
@media(min-width:861px){~DE .bw-site-footer .bw-footer-main:has(.wb-unavailable){grid-template-columns:1.55fr 1fr 1fr!important}}
@@ #TPAMultiSection_mm3d8smc:has(.wb-layout),@@ [data-hook=post-page-root]:has(.wb-layout) :is([data-hook=post-page],[data-hook=content-wrapper]),@@ [data-hook=post-page-root]:has(.wb-layout)>div:has(>#content-wrapper),@@ [data-hook=post-page-root]:has(.wb-layout)>div:has(>[data-hook=content-wrapper]){
width:100%!important;max-width:100%!important;margin:0!important;padding:0!important;min-width:0!important;justify-self:center!important;box-sizing:border-box!important}
@@ #TPAMultiSection_mm3d8smc:has(.wb-layout){grid-column:1/-1!important}
@@ article[data-hook=post]>.wb-layout{display:grid!important;grid-template-columns:minmax(0,1fr) 218px 60px 680px minmax(0,1fr);grid-template-rows:auto auto auto auto auto;align-items:start;padding:0!important;margin:0!important;width:100%!important;max-width:none!important;gap:0!important;box-sizing:border-box}
@@ .wb-layout>*{min-width:0;box-sizing:border-box;grid-column:1/-1}
@@ .wb-layout :is(.wb-hero,.wb-cover,.wb-jumps,#wb-journal-links) *{box-sizing:border-box}
@@ article .wb-hero{grid-row:1;display:block!important;background-color:#102414!important;background-image:linear-gradient(#fafaf50c 1px,transparent 1px),linear-gradient(90deg,#fafaf50c 1px,transparent 1px)!important;background-size:34px 34px!important;color:#fafaf5!important;padding:clamp(46px,4.6vw,68px) 25px clamp(38px,4.3vw,60px)!important;margin:0!important;width:100%!important;max-width:none!important}
@@ .wb-hero .wb-hero-in{margin:0 auto!important;padding:0!important;max-width:880px!important;width:100%!important}
@@ .wb-hero .wb-hero-stack{display:flex!important;flex-direction:column!important;gap:0!important;align-items:flex-start!important;width:100%!important}
@@ .wb-hero .wb-hero-stack>:not(.wb-title,.wb-kicker,.wb-standfirst,.wb-by){display:none!important}
@@ .wb-hero .wb-kicker,@@ .wb-hero .wb-by [data-hook=profile-link],@@ .wb-hero .wb-by [data-hook=profile-link] *{font:600 11px/1.5 WbNumbers,monospace!important;letter-spacing:.115em!important;text-transform:uppercase!important;color:#c1dba9!important;text-decoration:none!important}
@@ .wb-hero .wb-kicker{order:0}
@@ .wb-hero .wb-title{order:1!important;max-width:850px!important;margin:15px 0 0!important;padding:0!important}
@@ article[data-hook=post] .wb-hero .wb-title h1[data-hook=post-title]{font:400 clamp(44px,5.25vw,60px)/1.06 WbEdition,Arial,sans-serif!important;letter-spacing:0!important;color:#fafaf5!important;text-align:left!important;text-wrap:balance;overflow-wrap:break-word;hyphens:manual;margin:0!important}
@@ .wb-hero .wb-standfirst{order:2;text-wrap:pretty;max-width:675px;color:#e0e6dc!important;font:italic 400 19px/1.63 Merriweather,Georgia,serif!important;letter-spacing:0!important;text-align:left!important;overflow-wrap:anywhere;margin:22px 0 0!important}
@@ .wb-hero .wb-by{display:flex!important;order:3!important;margin:26px 0 0!important;padding:0!important}
@@ .wb-hero .wb-by [data-hook=profile-link]{color:#e0ebd5!important}
@@ .wb-hero .wb-by img{border-radius:100%;outline:1px solid #e6d54a}
@@ .wb-layout .wb-cover{grid-row:2;position:relative;display:block;margin:0 0 54px!important;padding:0!important;overflow:hidden;background:#dfe4d8;width:100%;height:clamp(320px,36vw,530px)}
@@ .wb-cover img{display:block;width:100%!important;height:100%!important;object-fit:cover;object-position:center}
@@ .wb-cover figcaption{position:absolute;bottom:0;right:0;max-width:min(540px,100%);background:rgba(12,30,18,.89);color:#fafaf5;font:600 11px/1.45 WbNumbers,monospace;padding:10px 16px}
@@ .wb-layout .wb-copy{grid-column:4;grid-row:3;max-width:100%!important;width:100%!important;padding:0!important;margin:0!important}
.wb-store-inline{display:none}
@@ .wb-layout .wb-rich>.wb-store-inline{position:relative!important;display:block!important;width:100%!important;padding:13px 0 7px!important;margin:0!important;box-sizing:border-box!important}
@@ .wb-layout .wb-rich>div{padding-inline:0!important;max-width:100%!important;box-sizing:border-box}
@@ .wb-layout .wb-rich :is(h2,h3){scroll-margin-top:36px}
@@ article[data-hook=post] .wb-layout .wb-rich :is(h2,h3),@@ article[data-hook=post] .wb-layout .wb-rich :is(h2,h3) span{
font:400 32px/1.12 WbEdition,Arial,sans-serif!important;color:#18291e!important;letter-spacing:0!important;text-wrap:pretty;hyphens:manual}
@@ article .wb-layout .wb-rich h3,@@ article .wb-layout .wb-rich h3 span{font-size:25px!important}
@@ .wb-rich .wb-intro-p::first-letter{float:left;font:700 72px/.87 Georgia,serif!important;color:#164c2b;padding:6px 6px 0 0}
@@ .wb-layout .wb-rich p a{color:#155125!important;text-decoration:underline!important;text-decoration-color:#8ba990!important;text-underline-offset:3px}
@@ article[data-hook=post] .wb-layout .wb-rich h2.wb-sum{background:#102414;border:0!important;border-radius:13px 13px 0 0;padding:19px 22px 16px!important;margin:32px 0 0!important;box-sizing:border-box}
@@ article[data-hook=post] .wb-layout .wb-rich h2.wb-sum,@@ article[data-hook=post] .wb-layout .wb-rich h2.wb-sum span{color:#fafaf5!important;font-size:26px!important}
@@ .wb-rich .wb-sum:before{content:'Walk of Berlin  ·  Leben in Berlin';display:block;text-transform:uppercase;font:600 10px/1.45 WbNumbers,monospace;letter-spacing:.13em;color:#c1dba9;margin:0 0 6px}
@@ .wb-rich ul.wb-points{display:block!important;counter-reset:wb-num;border:1px solid #dce1d7;border-top:0;border-radius:0 0 13px 13px;background:#fff;margin:0 0 12px!important;padding:0 21px!important;box-sizing:border-box;list-style:none!important}
@@ .wb-rich ul.wb-points>li{position:relative;list-style:none!important;counter-increment:wb-num;margin:0!important;padding:17px 0 17px 39px!important}
@@ .wb-rich ul.wb-points>li+li{border-top:1px solid #e0e6da}
@@ .wb-rich ul.wb-points>li:before{content:counter(wb-num)!important;position:absolute;left:0;top:17px;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#133d20;color:#ffe600;font:600 13px/1 WbNumbers,monospace}
@@ .wb-rich ul.wb-points>li :is(p,span){font:400 16px/1.65 Merriweather,Georgia,serif!important;margin:0!important;color:#172d20!important}
@@ .wb-layout .wb-jumps{grid-column:2;grid-row:3;align-self:stretch;display:block;position:relative;z-index:2}
@@ .wb-jumps .wb-stick{position:sticky;top:34px;max-height:calc(100vh - 65px);overflow-y:auto;padding:5px}
@@ .wb-jumps .wb-jump-label,@@ article .wb-more-title{font:600 11px/1.4 WbNumbers,monospace!important;letter-spacing:.16em!important;text-transform:uppercase;color:#45574b!important}
@@ .wb-jumps .wb-fold{display:none}
@@ .wb-jumps ol{list-style:none!important;padding:0!important;margin:15px 0!important}
@@ .wb-jumps li{list-style:none!important;padding:0!important;margin:0!important}
@@ .wb-jumps a{display:grid!important;grid-template-columns:22px 1fr;gap:6px;padding:7px 0;color:#35443a!important;text-decoration:none!important;font:600 12px/1.42 WbNumbers,monospace!important}
@@ .wb-jumps a .wb-num{color:#1b5029}
@@ .wb-jumps a[aria-current],@@ .wb-jumps a:hover{color:#112b17!important}
@@ .wb-jumps a[aria-current] span+span,@@ .wb-jumps a:hover span+span{background:linear-gradient(transparent 46%,#ffea78 46%);width:fit-content}
@@ .wb-jumps a.wb-print{display:none!important}
@media(min-width:1021px){
@@ .wb-jumps .wb-stick{display:flex;flex-direction:column;overflow:visible}
@@ .wb-stick ol{min-height:60px;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#97ae96 transparent}
@@ .wb-jumps a.wb-print{display:block!important;flex:none;overflow:hidden;padding:0 0 14px;border-radius:12px;background:#102414;text-align:center;color:#fffdf6!important}
@@ .wb-print .wb-scene{display:block;height:clamp(112px,19vh,168px);background:#243523 url(https://fenerszymanski.github.io/berlinwalk-widgets/storefront/20261022-c4/assets/ys-1928-white-cross-green-wall.jpg) center 56%/cover no-repeat}
@@ .wb-print strong{display:block;font:400 25px/1.1 WbEdition,Arial,sans-serif!important;color:#fffdf6!important;margin:13px 0 10px}
@@ .wb-print b{display:block;margin:0 13px;background:#ffe600;color:#102414!important;font:600 13px/1.35 WbNumbers,monospace!important;padding:10px 0;border-radius:6px}
@@ .wb-print:hover b{background:#fff28a;text-decoration:underline;text-underline-offset:3px}
}
@media(min-width:1021px) and (max-height:680px){
@@ .wb-print .wb-scene{height:94px;background-size:70% auto;background-color:#202d1e}
@@ .wb-print strong{font-size:22px!important;margin:8px 0}
@@ .wb-jumps a.wb-print{padding-bottom:10px}
}
@media(min-width:1021px) and (max-height:430px){
@@ .wb-print .wb-scene{display:none}
@@ .wb-jumps .wb-stick{overflow-y:auto}
}
@@ .wb-layout #wb-journal-links[data-cards]{grid-row:4;width:100%;max-width:1008px;margin:50px auto 0;padding:0 25px 28px;background:transparent;border:0}
@@ article .wb-layout #wb-journal-links .wb-more-title{margin:0 0 22px!important;padding:0!important;border:0!important;display:flex;align-items:center;gap:14px}
@@ .wb-more-title:after{content:'';flex:1;background:#cfd9cb;height:1px}
@@ .wb-suggestions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
@@ #wb-journal-links a.wb-suggestion{display:block;overflow:hidden;border:1px solid #dce4d9;border-radius:14px;background:white;padding:0;text-decoration:none;color:#173c23}
@@ .wb-suggestion img{width:100%!important;height:146px!important;object-fit:cover;display:block}
@@ .wb-suggestion .wb-teaser{display:block;padding:17px 16px 21px}
@@ .wb-suggestion small{font:600 10px/1.4 WbNumbers,monospace;letter-spacing:.05em;text-transform:uppercase;display:block;color:#46644d}
@@ .wb-suggestion strong{display:block;font:400 25px/1.14 WbEdition,Arial,sans-serif;margin-top:8px;overflow-wrap:break-word}
@@ .wb-suggestion:hover strong{text-decoration:underline;text-decoration-color:#dfb300;text-underline-offset:4px}
@@ .wb-more-links{display:flex;gap:24px;flex-wrap:wrap;justify-content:space-between;margin-top:23px}
@@ #wb-journal-links .wb-more-links a{font:600 14px/1.5 WbNumbers,monospace;padding:10px 0}
@@ .wb-layout>footer{grid-row:5;width:100%;max-width:840px;margin:0 auto!important;box-sizing:border-box}
@media(max-width:1020px){
@@ article[data-hook=post]>.wb-layout{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto auto auto auto}
@@ .wb-layout .wb-copy,@@ .wb-layout .wb-jumps{grid-column:1;grid-row:4;width:calc(100% - 40px)!important;max-width:680px!important;margin-inline:auto!important;justify-self:center}
@@ .wb-layout .wb-cover{margin-bottom:24px!important}
@@ .wb-layout .wb-jumps{grid-row:3;margin-bottom:26px}
@@ .wb-layout #wb-journal-links[data-cards]{grid-row:5;max-width:730px}
@@ .wb-layout>footer{grid-row:6}
@@ .wb-jumps .wb-stick{position:static;background:#fff;max-height:none;overflow:visible;border:1px solid #d1ddcf;border-radius:10px;padding:0}
@@ .wb-jumps .wb-jump-label,@@ .wb-jumps ol{display:none}
@@ .wb-jumps .wb-fold{display:flex;align-items:center;justify-content:space-between;padding:15px 17px;width:100%;cursor:pointer;color:#143e22;font:600 13px/1.3 WbNumbers,monospace;min-height:50px;background:transparent;border:0}
@@ .wb-jumps .wb-fold:after{content:'+';font:400 21px/1 Arial}
@@ .wb-jumps .wb-open .wb-fold:after{content:'−'}
@@ .wb-jumps .wb-open ol{display:block;padding:0 17px!important;margin:0 0 10px!important}
@@ .wb-jumps li a{font-size:13px!important;min-height:44px;align-items:center}
}
@media(max-width:700px){
~DE .bw-header-main:has(>.wb-mast){padding:12px 18px!important}
~DE .wb-mast .wb-tab{font-size:20px!important}
~DE .bw-header-main .wb-mast{gap:15px}
@@ article .wb-hero{padding:32px 20px 29px!important}
@@ article[data-hook=post] .wb-hero .wb-title h1[data-hook=post-title]{font-size:clamp(35px,10.2vw,43px)!important}
@@ .wb-hero .wb-title{margin-top:11px!important}
@@ .wb-hero .wb-standfirst{font-size:16px!important;line-height:1.54!important;margin-top:16px!important}
@@ .wb-hero .wb-by{margin-top:18px!important}
@@ .wb-hero .wb-kicker{font-size:10px!important}
@@ .wb-layout .wb-cover{height:clamp(244px,69vw,340px)}
@@ .wb-cover figcaption{font-size:10px;padding:7px 12px}
@@ .wb-layout .wb-cover[data-focus="historische-luftbilder-berlin"]{height:auto}
@@ .wb-layout .wb-cover[data-focus="historische-luftbilder-berlin"] img{height:auto!important}
@@ .wb-cover[data-focus="historische-luftbilder-berlin"] figcaption{position:static}
@@ article[data-hook=post] .wb-layout .wb-rich :is(h2,h3),@@ article[data-hook=post] .wb-layout .wb-rich :is(h2,h3) span{font-size:27px!important}
@@ .wb-rich .wb-intro-p::first-letter{font-size:60px!important}
@@ .wb-rich ul.wb-points{padding-inline:14px!important}
@@ .wb-rich ul.wb-points>li{padding-left:34px!important}
@@ .wb-rich ul.wb-points>li :is(p,span){font-size:15px!important}
@@ .wb-layout #wb-journal-links[data-cards]{padding-inline:20px;margin-top:34px}
@@ .wb-suggestions{display:flex;flex-direction:column;gap:14px}
@@ #wb-journal-links a.wb-suggestion{display:grid;grid-template-columns:32% 1fr;align-items:stretch}
@@ .wb-suggestion img{height:100%!important;min-height:105px}
@@ .wb-suggestion .wb-teaser{padding:14px 12px;align-self:center}
@@ .wb-suggestion small{font-size:9px}
@@ .wb-suggestion strong{font-size:21px}
@@ .wb-more-links{gap:3px;margin-top:13px}
@@ #wb-journal-links .wb-more-links a{font-size:13px}
}
`}
});
