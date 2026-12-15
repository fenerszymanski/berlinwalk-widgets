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
})("journal","https://fenerszymanski.github.io/berlinwalk-widgets/blog-index/de-app-06613c02d8ae35bb.js","sha384-xJYr4cpHGBav2Jnl2AHcXQ2AwjXnj4sM67X+6SA9LqsrwjJZzlRX5cWPuJH45qLc","https://fenerszymanski.github.io/berlinwalk-widgets/blog-index/");
