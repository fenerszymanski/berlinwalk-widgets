// Cached Wix shells use the same release as the primary loader.
if(!window.__wbGermanBlog&&!window.__wbDeRequested&&!document.querySelector("#wob-de-journal"))(function boot(kind,src,sri,base){
  const path=location.pathname.replace(/\/+$/,'');
  const list=path==='/de/blog'||path==='/de/blog/categories/leben-in-berlin';
  if(kind==='journal'?!list:!/^\/(de\/)?post\/[a-z0-9-]+$/.test(path))return;
  function load(){
    if(window.__wbDeRoute)return window.__wbDeRoute();
    if(window.__wbDeRequested)return;
    window.__wbDeRequested=true;
    const script=document.createElement('script');
    script.src=src;script.integrity=sri;script.crossOrigin='anonymous';
    script.id=list?'bw-de-journal-fallback':'wb-de-runtime';
    script.onerror=()=>{window.__wbDeRequested=false;script.remove()};
    document.head.append(script);
  }
  if(!path.startsWith('/post/'))return load();
  // Only matched English posts need the presentation code.
  (async()=>{
    for(const slot of ['current','previous']){
      try{
        const res=await fetch(base+'de/'+slot+'/english.json',{credentials:'omit',signal:AbortSignal.timeout(4500)});
        if(!res.ok)continue;
        const {matches}=await res.json();
        if(!Array.isArray(matches))continue;
        window.__wbDeMatches=matches;
        if(matches.some(r=>'/post/'+r[0]===path))load();
        return;
      }catch{}
    }
  })();
})("journal","https://fenerszymanski.github.io/berlinwalk-widgets/blog-index/de-app-75f067edc68f5fb8.js","sha384-IytcU3H5JKpoV4cVDAwqxP0rSHBtPZg0RqMSCxnyGqJbCDEmFwkEW2LMdLTLXY1Z","https://fenerszymanski.github.io/berlinwalk-widgets/blog-index/");
