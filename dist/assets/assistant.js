/* Almora local travel assistant. No network, no API key, no persistent messages. */
(() => {
  'use strict';
  const q=(s,r=document)=>r.querySelector(s);
  const root=q('#travel-assistant'), payload=q('#assistant-data');
  if(!root||!payload)return;
  let data;
  try{data=JSON.parse(payload.textContent)}catch(error){return}
  const base=new URL('../',document.currentScript.src);
  const tours=data.tours||[], contact=data.contact||{};
  const launcher=q('#chat-launcher'), panel=q('#chat-panel'), messages=q('#chat-messages'), input=q('#chat-input');
  const route=(path)=>new URL(path,base).href;
  const link=(label,path)=>({label,url:route(path)});
  const enquiry=(label='Create an enquiry',destination='',id='')=>({label,action:'enquiry',destination,id});
  const allTours=link('View all tour packages','index.html#tours');
  const contactLink=link('Contact area','index.html#contact');
  const normalize=(value)=>String(value||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s-]/g,' ').replace(/\s+/g,' ').trim();
  const has=(s,pattern)=>pattern.test(s);
  const keywordDestinations=[
    {names:/\bjaffna\b/,key:'Jaffna',custom:true},
    {names:/\barugam(?:\s+bay)?\b/,key:'Arugam Bay',custom:true},
    {names:/\btrincomalee\b/,key:'Trincomalee',custom:true},
    {names:/\banuradhapura\b/,key:'Anuradhapura',custom:true},
    {names:/\bpasikuda\b/,key:'Pasikuda',custom:true},
    {names:/\budawalawe\b/,key:'Udawalawe',custom:true},
    {names:/\bwilpattu\b/,key:'Wilpattu',custom:true},
    {names:/\bsigiriya\b|\blion rock\b/,key:'Sigiriya'},
    {names:/\bdambulla\b/,key:'Dambulla'},
    {names:/\bkandy\b/,key:'Kandy'},
    {names:/\bella\b/,key:'Ella'},
    {names:/\bnuwara eliya\b/,key:'Nuwara Eliya'},
    {names:/\byala\b/,key:'Yala'},
    {names:/\bmirissa\b/,key:'Mirissa'},
    {names:/\bgalle\b/,key:'Galle'},
    {names:/\bbentota\b/,key:'Bentota'},
    {names:/\bnegombo\b/,key:'Negombo'},
    {names:/\bcolombo\b/,key:'Colombo'},
    {names:/\bpolonnaruwa\b/,key:'Polonnaruwa'},
    {names:/\btangalle\b/,key:'Tangalle'},
    {names:/\bsouth(?:ern)? coast\b/,key:'Mirissa'}
  ];
  const categoryPatterns=[
    [/\b(safari|safaris|wildlife|leopard|leopards|elephant|elephants|national park|animals)\b/,'Wildlife'],
    [/\b(beach|beaches|coast|ocean|sea|surf|surfing|coastal)\b/,'Beach'],
    [/\b(culture|cultural|heritage|temple|temples|history|ancient)\b/,'Culture'],
    [/\b(hill country|mountain|mountains|tea|train|hills|rail)\b/,'Hill Country'],
    [/\b(city|urban|cities)\b/,'City']
  ];
  const stylePatterns=[
    [/\b(family|families|kids|children)\b/,'Family'],
    [/\b(adventure|adventurous)\b/,'Adventure'],
    [/\b(relaxed|relaxing|leisure)\b/,'Relaxed'],
    [/\b(nature|nature lover)\b/,'Nature']
  ];
  const numberWords={'three':3,'four':4,'five':5,'six':6,'seven':7,'eight':8,'nine':9,'ten':10,'eleven':11,'twelve':12,'thirteen':13,'fourteen':14};
  function requestedDays(s){
    const m=s.match(/\b(\d{1,2}|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen)[\s-]*(days?|nights?)\b/);
    if(!m)return null;
    const count=numberWords[m[1]]||Number(m[1]);
    return count+(m[2].startsWith('night')?1:0);
  }
  function matchTourQuery(s){
    const explicitDays=requestedDays(s);
    const selectedDest=keywordDestinations.filter(d=>d.names.test(s));
    // Specific destination names are sufficient; ignore the generic category when no category is requested.
    const selectedCategories=categoryPatterns.filter(r=>r[0].test(s)).map(r=>r[1]);
    const selectedStyles=stylePatterns.filter(r=>r[0].test(s)).map(r=>r[1]);
    const byCode=tours.find(t=>normalize(t.id)===s||s.includes(normalize(t.id))||s.includes(normalize(t.title)));
    if(byCode)return {selected:[byCode],specific:true,days:explicitDays,customDest:null};
    const customDest=selectedDest.find(d=>d.custom);
    if(customDest)return {selected:[],specific:true,days:explicitDays,customDest:customDest.key};
    const specific=!!(explicitDays||selectedDest.length||selectedCategories.length||selectedStyles.length);
    const filtered=tours.filter(t=>{
      const haystack=normalize([t.title,t.route,...t.highlights].join(' '));
      return (!explicitDays||Number(t.days)===explicitDays)&&selectedDest.every(d=>haystack.includes(normalize(d.key)))&&selectedCategories.every(c=>t.categories.includes(c))&&selectedStyles.every(c=>t.styles.includes(c));
    });
    return {selected:filtered,specific,days:explicitDays,customDest:null};
  }
  function response(query){
    const s=normalize(query), match=matchTourQuery(s);
    if(has(s,/\b(price|prices|cost|costs|quote|pricing|budget|how much|rate|rates|payment)\b/)){
      return {text:'Tour prices depend on your travel dates, accommodation, group size and itinerary. Published package prices are not available yet. Create an enquiry draft to request a personalised quote.',actions:[enquiry('Request a quote',match.customDest||'',match.selected.length===1?match.selected[0].id:'')]};
    }
    if(has(s,/\b(contact|phone|email|whatsapp|address|office|telephone|call|number)\b/)){
      const values=[...(contact.phones||[]),contact.email,contact.address].filter(Boolean);
      return {text:values.length?'You can contact Almora Travels using these details: '+values.join(' · ')+'.':'Our official phone numbers, email and office address are pending confirmation. You can view the contact area or prepare an enquiry draft in the meantime.',actions:[contactLink,enquiry()]};
    }
    if(has(s,/\b(review|reviews|tripadvisor|testimonial|testimonials)\b/)){
      return {text:data.tripadvisor_url?'Visit our guest experiences section and use the Tripadvisor profile link.':'The guest experiences section is ready, but the Tripadvisor profile has not been connected yet. The visible reviews are clearly marked sample content.',actions:[link('View guest experiences','index.html#reviews')]};
    }
    if(has(s,/\b(visa|passport|entry requirements)\b/)){
      return {text:'Entry requirements depend on your nationality and can change. Please check the official Sri Lankan immigration guidance for your travel dates. I can help you explore tour options.',actions:[allTours]};
    }
    if(has(s,/\b(weather|season|seasons|monsoon|best time|when to visit)\b/)){
      return {text:'Sri Lanka’s coast, hill country and wildlife experiences vary by season. Beach days and whale watching depend on local conditions, and safari sightings are never guaranteed. See our travel planning section and share your dates for a tailored itinerary.',actions:[link('Travel planning','index.html#season'),enquiry()]};
    }
    if(match.customDest){
      return {text:match.customDest+' is not included in the current published packages. We can prepare a custom itinerary incorporating this destination. Create an enquiry draft to get started.',actions:[enquiry('Plan '+match.customDest,match.customDest)]};
    }
    if(has(s,/\b(custom|tailor|tailored|tailor-made|personalised|personalized|enquiry|enquire|book|booking|reserve|private trip)\b/)){
      return {text:'Let’s design your Sri Lanka journey around your preferred dates, group size and destinations. Our enquiry tool prepares a draft for your review; it does not send a booking or message.',actions:[enquiry('Design my trip')]};
    }
    if(match.specific){
      if(!match.selected.length){
        return {text:'I couldn’t find an exact match in our 13 published itineraries'+(match.days?' for '+match.days+' days':'')+'. You can explore all packages or prepare a custom trip with your preferences.',actions:[allTours,enquiry('Plan a custom trip',query)]};
      }
      const count=match.selected.length;
      return {text:'I found '+count+' matching '+(count===1?'itinerary':'itineraries')+'. Here '+(count===1?'is an option':'are '+Math.min(4,count)+' options')+' to explore. View the itinerary for route details.',tours:match.selected.slice(0,4),actions:[allTours,enquiry('Personalise my trip')]};
    }
    if(has(s,/\b(hello|hi|hey|ayubowan|good morning|good evening)\b/) && s.split(' ').length<=4){
      return {text:'Ayubowan! Tell me what interests you: wildlife, heritage, beaches, hill country, or a particular destination. You can also ask for a 3, 4, 5, 6, 7, 10, 12 or 14-day tour.',actions:[allTours]};
    }
    if(has(s,/\b(tour|tours|packages|package|itinerary|itineraries|duration|journey|days|trip|trips)\b/)){
      return {text:'Almora offers 13 published itineraries from 3 to 14 days. Here are a few starting points. Tell me your preferred duration or travel style to narrow them down.',tours:[tours.find(t=>t.days===3),tours.find(t=>t.days===7),tours.find(t=>t.days===14)].filter(Boolean),actions:[allTours,enquiry('Design my trip')]};
    }
    if(has(s,/\b(thank|thanks)\b/))return {text:'You’re very welcome! Ask me another question whenever you’re ready.'};
    return {text:'I can help with our tour packages, destinations, wildlife safaris, trip duration, contact details and custom enquiries. Try “7-day safari” or “Kandy tours”.',actions:[allTours,enquiry()]};
  }
  function addMessage(text,kind,reply){
    const item=document.createElement('div');item.className='chat-bubble '+kind;
    const copy=document.createElement('p');copy.textContent=text;item.append(copy);
    if(reply?.tours?.length){
      const list=document.createElement('div');list.className='chat-tour-list';
      reply.tours.forEach(t=>{
        const a=document.createElement('a');a.className='chat-tour-link';a.href=route('tours/'+encodeURIComponent(t.slug)+'/index.html');
        const title=document.createElement('strong');title.textContent=t.title;
        const meta=document.createElement('span');meta.textContent=t.days+' days / '+t.nights+' nights · '+t.categories.slice(0,2).join(' · ');
        a.append(title,meta);list.append(a);
      });
      item.append(list);
    }
    if(reply?.actions?.length){
      const actions=document.createElement('div');actions.className='chat-reply-actions';
      reply.actions.forEach(a=>{
        const el=document.createElement(a.url?'a':'button');el.textContent=a.label;
        if(a.url){el.href=a.url;el.addEventListener('click',()=>closeChat(false))}
        else {el.type='button';el.addEventListener('click',()=>{closeChat(false);document.dispatchEvent(new CustomEvent('almora:open-enquiry',{detail:{id:a.id,destination:a.destination}}))})}
        actions.append(el);
      });
      item.append(actions);
    }
    messages.append(item);
    messages.scrollTop=messages.scrollHeight;
  }
  function openChat(){panel.hidden=false;launcher.setAttribute('aria-expanded','true');input.focus({preventScroll:true})}
  function closeChat(restore=true){panel.hidden=true;launcher.setAttribute('aria-expanded','false');if(restore)launcher.focus({preventScroll:true})}
  function ask(query){query=String(query||'').trim().slice(0,250);if(!query)return;addMessage(query,'user');const answer=response(query);addMessage(answer.text,'bot',answer);input.value='';input.focus({preventScroll:true})}
  launcher.addEventListener('click',()=>panel.hidden?openChat():closeChat());
  q('.chat-close',root).addEventListener('click',()=>closeChat());
  q('#chat-form').addEventListener('submit',e=>{e.preventDefault();ask(input.value)});
  root.querySelectorAll('[data-chat-query]').forEach(b=>b.addEventListener('click',()=>ask(b.dataset.chatQuery)));
  panel.addEventListener('keydown',e=>{if(e.key==='Escape')closeChat()});
})();
