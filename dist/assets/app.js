(() => {
  'use strict';
  const q=(s,r=document)=>r.querySelector(s), qa=(s,r=document)=>[...r.querySelectorAll(s)];
  const menu=q('.menu-toggle'), nav=q('.nav-links');
  if(menu&&nav){
    menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close menu':'Open menu');menu.textContent=open?'×':'☰'});
    qa('a',nav).forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open menu');menu.textContent='☰'}));
  }
  const grid=q('#tour-grid');
  if(grid){
    const cards=qa('.tour-card',grid), category=q('#tour-category'), duration=q('#tour-duration'), style=q('#tour-style'),
    count=q('#tour-count'), more=q('#show-more'), empty=q('#empty-state'), reset=q('#reset-filters');
    let dest='',limit=6;
    function apply(){
      const cat=category.value, dur=duration.value, styl=style.value;
      const active=!!(cat||dur||styl||dest);
      const matching=cards.filter(c=>(!cat||c.dataset.cats.split('|').includes(cat))&&(!dur||c.dataset.days===dur)&&(!styl||c.dataset.styles.split('|').includes(styl))&&(!dest||c.dataset.search.includes(dest.toLowerCase())));
      const visible=matching.slice(0,active?matching.length:limit);
      const set=new Set(visible);
      cards.forEach(c=>c.hidden=!set.has(c));
      empty.hidden=matching.length!==0;
      count.textContent=(dest?dest+' · ':'')+(matching.length?('Showing '+visible.length+' of '+matching.length+' '+(matching.length===1?'tour':'tours')):'0 matching tours');
      reset.hidden=!active;
      more.hidden=active||matching.length<=limit;
      if(!more.hidden)more.textContent='View all '+matching.length+' packages';
      qa('[data-filter]').forEach(b=>{const selected=b.dataset.filter===cat&&!dest;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));});
    }
    function clear(){category.value='';duration.value='';style.value='';dest='';limit=6;apply()}
    function gotoTours(){q('#tours').scrollIntoView({behavior:'smooth',block:'start'});}
    q('#tour-finder').addEventListener('submit',e=>{e.preventDefault();dest='';apply();gotoTours()});
    qa('[data-filter]').forEach(b=>b.addEventListener('click',()=>{category.value=b.dataset.filter;dest='';limit=6;apply()}));
    qa('[data-category]').forEach(b=>b.addEventListener('click',()=>{clear();category.value=b.dataset.category;apply();gotoTours()}));
    qa('[data-destination]').forEach(b=>b.addEventListener('click',()=>{clear();dest=b.dataset.destination;apply();gotoTours()}));
    qa('[data-season-destination]').forEach(b=>b.addEventListener('click',()=>{clear();dest=b.dataset.seasonDestination;apply();gotoTours()}));
    reset.addEventListener('click',clear);qa('[data-reset]').forEach(b=>b.addEventListener('click',clear));
    more.addEventListener('click',()=>{limit=cards.length;apply()});
    apply();
  }
  const dialog=q('#enquiry-dialog'), form=q('#enquiry-form'), out=q('#enquiry-output'), copy=q('#copy-enquiry');
  let draft='';
  function openEnquiry(id, destination=''){q('#enquiry-tour').value=id||'';out.hidden=true;copy.hidden=true;draft=''; if(destination)form.elements.preferences.value='I would like to include '+destination+' in a custom Sri Lanka itinerary.'; dialog.showModal();q('#enquiry-tour').focus()}
  qa('[data-enquiry]').forEach(b=>b.addEventListener('click',()=>openEnquiry(b.dataset.enquiry)));
  document.addEventListener('almora:open-enquiry',event=>{
    const detail=event.detail||{};
    openEnquiry(detail.id||'',detail.destination||'');
  });
  const seasonal=q('#season-guide');
  if(seasonal){
    const months=qa('[data-season-month]',seasonal), profiles=qa('[data-season-content]',seasonal), maps=qa('[data-season-map]',seasonal);
    let chosen=months[0];
    function selectMonth(button){
      if(!button)return;
      chosen=button;
      months.forEach(b=>{const selected=b===button;b.classList.toggle('is-selected',selected);b.setAttribute('aria-pressed',String(selected))});
      q('#season-selected-month',seasonal).textContent=button.dataset.seasonName;
      q('#season-selected-note',seasonal).textContent=button.dataset.seasonNote;
      profiles.forEach(p=>p.hidden=p.dataset.seasonContent!==button.dataset.seasonProfile);
      maps.forEach(m=>m.style.display=m.dataset.seasonMap===button.dataset.seasonProfile?'':'none');
    }
    months.forEach((button,index)=>{
      button.addEventListener('click',()=>selectMonth(button));
      button.addEventListener('keydown',e=>{
        let next=null;
        if(e.key==='ArrowRight')next=(index+1)%months.length;
        if(e.key==='ArrowLeft')next=(index+months.length-1)%months.length;
        if(e.key==='Home')next=0;
        if(e.key==='End')next=months.length-1;
        if(next!==null){e.preventDefault();months[next].focus();selectMonth(months[next])}
      });
    });
    // Open the month currently in Sri Lanka, with January as a static/no-script fallback.
    let now=new Date().getMonth()+1;
    try{now=Number(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Colombo',month:'numeric'}).format(new Date()))}catch(error){}
    selectMonth(months.find(b=>Number(b.dataset.seasonMonth)===now)||months[0]);
    function seasonalEnquiry(destination){
      openEnquiry('',destination);
      form.elements.preferences.value='I am interested in travelling to Sri Lanka in '+chosen.dataset.seasonName+'. I would like to explore '+destination+' based on the usual seasonal conditions. Please help me plan a suitable itinerary.';
    }
    qa('[data-season-plan]',seasonal).forEach(b=>b.addEventListener('click',()=>seasonalEnquiry(b.dataset.seasonPlan)));
    qa('[data-season-custom]',seasonal).forEach(b=>b.addEventListener('click',()=>seasonalEnquiry(b.dataset.seasonCustom)));
  }
  const safari=q('[data-safari-scene]'), ticker=q('.ticker-pause');
  if(ticker){
    ticker.addEventListener('click',()=>{
      const paused=q('.country-strip').classList.toggle('is-paused');
      ticker.setAttribute('aria-pressed',String(paused));
      ticker.setAttribute('aria-label',paused?'Resume country animation':'Pause country animation');
      ticker.textContent=paused?'▶':'Ⅱ';
    });
  }
  // A restrained scroll-linked parallax effect, without a fixed-background performance penalty.
  if(safari&&window.matchMedia&&window.matchMedia('(prefers-reduced-motion: no-preference)').matches){
    let pending=false;
    function positionSafari(){
      pending=false;
      const rect=safari.getBoundingClientRect();
      if(rect.bottom<0||rect.top>window.innerHeight)return;
      const range=(window.innerHeight/2-(rect.top+rect.height/2))*0.05;
      safari.style.setProperty('--safari-shift',Math.min(25,Math.max(-25,range))+'px');
    }
    function scheduleSafari(){if(!pending){pending=true;requestAnimationFrame(positionSafari)}}
    window.addEventListener('scroll',scheduleSafari,{passive:true});
    window.addEventListener('resize',scheduleSafari,{passive:true});
    scheduleSafari();
  }

  qa('[data-map-custom]').forEach(b=>b.addEventListener('click',()=>openEnquiry('',b.dataset.mapCustom)));
  qa('[data-map-place]').forEach(b=>{
    const marker=q('[data-geo-marker="'+b.dataset.mapPlace+'"]');
    if(!marker)return;
    const highlight=()=>marker.classList.add('is-highlighted');
    const unhighlight=()=>{if(document.activeElement!==b&&!b.matches(':hover'))marker.classList.remove('is-highlighted')};
    b.addEventListener('mouseenter',highlight);b.addEventListener('focus',highlight);
    b.addEventListener('mouseleave',unhighlight);b.addEventListener('blur',unhighlight);
  });

  if(dialog){
    q('.modal-close',dialog).addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const f=new FormData(form);const select=q('#enquiry-tour');
      draft=['Almora Travels — Tour Enquiry', 'Preferred tour: '+select.options[select.selectedIndex].textContent, 'Travel date: '+(f.get('date')||'To be decided'), 'Adults: '+f.get('adults'), 'Children: '+(f.get('children')||'0'), 'Preferences: '+(String(f.get('preferences')||'').trim()||'Not specified'), '', 'Preview draft only. No booking or enquiry has been submitted.'].join('\n');
      out.textContent=draft;out.hidden=false;copy.hidden=false;copy.textContent='Copy draft'
    });
    copy.addEventListener('click',async()=>{
      try{await navigator.clipboard.writeText(draft);copy.textContent='Copied'}catch(e){const txt=document.createElement('textarea');txt.value=draft;txt.style.position='fixed';txt.style.opacity='0';dialog.append(txt);txt.select();try{document.execCommand('copy');copy.textContent='Copied'}catch{copy.textContent='Select the draft to copy'}txt.remove()}
    });
  }
  const toggle=q('#toggle-days');
  if(toggle){
    const days=qa('.day-card');
    function label(){toggle.textContent=days.every(d=>d.open)?'Collapse all days':'Expand all days'}
    toggle.addEventListener('click',()=>{const open=!days.every(d=>d.open);days.forEach(d=>d.open=open);label()});
    days.forEach(d=>d.addEventListener('toggle',label));label();
  }
  const top=q('.top-btn');if(top){const update=()=>top.hidden=window.scrollY<500;window.addEventListener('scroll',update,{passive:true});top.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));update()}
})();

