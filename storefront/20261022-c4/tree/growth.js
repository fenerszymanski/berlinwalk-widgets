export function growthHtml(t) {
  return `<div class="bt-growth" data-bt-growth hidden>
    <div class="bt-grow-actions">
      <button class="bt-link" type="button" data-bt-grow-change>${t.change}</button>
      <button class="bt-link" type="button" data-bt-grow-skip>${t.skip}</button>
      <button class="bt-link" type="button" data-bt-grow-customise hidden>${t.customise}</button>
    </div>
    <div class="bt-grow-picture" aria-hidden="true">
      <svg viewBox="0 0 220 124" focusable="false">
        <circle cx="110" cy="58" r="52" fill="#ecebd8"/>
        <path d="M37 106 Q110 97 183 106 Q110 114 37 106" fill="#e1dec6"/>
        <path d="M25 107 Q107 104 195 107" fill="none" stroke="#a3a383"/>
        <path d="M49 105l-3-7m8 7 3-5m108 5 4-6m7 6-1-4" stroke="#a3a383"/>
        <g data-bt-sapling>
          <path d="M101 106V78" stroke="#94714f" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M109 106Q108 91 114 79" fill="none" stroke="#456249" stroke-width="2"/>
          <path d="M108 93Q94 92 104 83Q113 87 108 93M112 87Q114 72 127 78Q123 89 112 87" fill="#648052"/>
          <path d="M99 93l12 1" stroke="#94714f" stroke-width="1.5"/>
        </g>
        <g data-bt-grown>
          <path d="M78 77C63 79 56 65 65 54C57 43 67 34 79 35C75 25 86 17 96 20C99 8 117 7 125 17C137 12 150 22 149 31C162 30 170 43 164 54C179 69 162 83 150 78C140 89 124 78 112 83C99 86 89 77 78 77Z" fill="#294e36"/>
          <path d="M65 54C72 47 81 49 85 43C78 32 91 27 99 30C103 17 117 18 123 26C133 24 141 31 137 40C153 41 156 53 150 60C143 72 129 65 116 73C106 66 98 72 88 68C78 72 66 66 65 54Z" fill="#53764c"/>
          <path d="M95 47c-6-5-3-12 4-12m27 15c7-8 13-7 17-3M77 62c5-5 11-2 14 2m25-35c3-4 8-4 12-1" fill="none" stroke="#96a775" stroke-linecap="round"/>
          <path d="M103 106Q107 91 108 78L94 62Q105 67 110 72L113 47L116 72Q125 67 136 63L118 82Q117 97 124 106Z" fill="#775938"/>
          <path d="M110 101q5-13 3-22m4 24-1-10" fill="none" stroke="#b69565" stroke-linecap="round"/>
        </g>
      </svg>
      <img data-bt-grow-leaf alt="" width="58" height="58" hidden>
      <span class="bt-grow-year" data-bt-grow-year></span>
    </div>
    <p role="status" data-bt-grow-status></p>
  </div>`;
}

export function startGrowth({scene,search,year,t,language,assetURL,signal,track,animate}) {
  const started=performance.now(), motionMs=5200, leadInMs=280;
  const $=selector=>scene.querySelector(selector);
  const sapling=$('[data-bt-sapling]'), grown=$('[data-bt-grown]'), leaf=$('[data-bt-grow-leaf]');
  const counter=$('[data-bt-grow-year]'), status=$('[data-bt-grow-status]');
  const skipButton=$('[data-bt-grow-skip]');
  const life=new AbortController();
  const leaves=fetch(assetURL('leaves.json'),{signal:life.signal})
    .then(res=>res.ok?res.json():null).catch(()=>null);
  let endMotion;
  const motionDone=new Promise(resolve=>{endMotion=resolve;});
  let endYear=year, frame, revision=0, matched=false, skipped=false;

  function paint(progress) {
    const growth=progress*progress*(3-2*progress);
    const height=.24+.76*growth, width=.14+.86*growth;
    grown.setAttribute('transform',`translate(110 106) scale(${width} ${height}) translate(-110 -106)`);
    sapling.style.opacity=String(1-Math.min(1,progress*3));
    grown.style.opacity=String(Math.min(1,progress*4));
    counter.textContent=String(year+Math.floor((endYear-year)*progress));
  }
  function skip() {
    if(skipped||matched)return;
    skipped=true;
    cancelAnimationFrame(frame);
    paint(1);
    status.textContent=t.wait;
    track('grow_skip');
    endMotion();
  }
  function tick(now) {
    const progress=Math.min(1,Math.max(0,(now-started-leadInMs)/(motionMs-leadInMs)));
    paint(progress);
    if(progress<1)frame=requestAnimationFrame(tick);
    else{status.textContent=t.wait;endMotion();}
  }
  function stop(){
    signal.removeEventListener('abort',stop);
    life.abort();cancelAnimationFrame(frame);
    endMotion();
    scene.hidden=true;leaf.hidden=true;leaf.removeAttribute('src');
    delete scene.dataset.btGrowthComplete;
    search.inert=false;
  }
  const customise=$('[data-bt-grow-customise]'), change=$('[data-bt-grow-change]');
  change.hidden=false;
  skipButton.hidden=!animate;
  customise.hidden=true;
  if(animate){
    status.textContent=t.planted(year);
    paint(0);
    scene.hidden=false;search.inert=true;
    skipButton.focus({preventScroll:true});
    skipButton.addEventListener('click',skip,{signal:life.signal});
    scene.querySelector('.bt-grow-picture').addEventListener('click',skip,{signal:life.signal});
    scene.ownerDocument.addEventListener('keydown',event=>{
      if(!matched&&!skipped&&event.key==='Escape'){event.preventDefault();skip();}
    },{signal:life.signal});
    frame=requestAnimationFrame(tick);
  }else endMotion();
  signal.addEventListener('abort',stop,{once:true});

  return {
    stop,
    setEndYear(value){endYear=value;if(skipped)paint(1);},
    async finish(tree,date,species){
      const current=++revision;
      const picture=leaves.then(table=>table?.[tree.genus?.latin]);
      await motionDone;
      if(life.signal.aborted||current!==revision)return;
      if(!matched&&animate&&!skipped)track('grow_done');
      matched=true;
      change.hidden=true;
      const acquired=new Intl.DateTimeFormat(language,{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));
      status.textContent=t.grown(species,tree.heightM?.toLocaleString(language)??null,acquired);
      paint(1);
      // The finished frame names the span, so the last year does not read as the planting year (Claude, 3 Dec 2026).
      counter.textContent=year+' → '+endYear;
      scene.dataset.btGrowthComplete='';
      scene.hidden=false;search.inert=true;
      skipButton.hidden=true;customise.hidden=false;
      leaf.hidden=true;
      void picture.then(async key=>{
        if(!key||life.signal.aborted||current!==revision)return;
        leaf.src=assetURL(key+'.webp');
        await leaf.decode();
        if(!life.signal.aborted&&current===revision)leaf.hidden=false;
      }).catch(()=>{});
    }
  };
}
