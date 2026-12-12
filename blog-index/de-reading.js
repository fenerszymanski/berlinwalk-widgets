/* Walk of Berlin | German journal. Presentation only. No English campaigns or consent changes.
   Data is supplied by the German Links head embed, scoped to the current edition. */
(() => {
  'use strict';
  const self = document.currentScript;
  if (!self || !self.dataset.edition || window.__wbReadingDE) return;
  const rows = JSON.parse(self.dataset.edition);
  const resource = new URL('./', self.src).href;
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
    box.append(label,fold,list);toc.append(box);body.before(toc);
    let at=-1,queued=false;
    const update=()=>{
      queued=false;if(!toc.isConnected)return;
      let next=0;
      headings.forEach((h,i)=>{if(h.getBoundingClientRect().top<=Math.max(145,innerHeight*.22))next=i});
      if(next===at)return;
      anchors[at]?.removeAttribute('aria-current');
      at=next;anchors[at].setAttribute('aria-current','location');
    };
    const sync=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
    addEventListener('scroll',sync,{passive:true,signal});
    addEventListener('resize',sync,{signal});update();
  }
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
    if(layout.dataset.wbReady===r[0]&&layout.querySelector('.wb-cover')&&hero.querySelector('.wb-standfirst')&&body.querySelector('.wb-sum')&&layout.querySelector('.wb-jumps'))return;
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
})();
