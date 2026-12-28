// Connects the page to the admin panel. With CFG_URL empty the page works on its own.
const CFG_URL='https://calgaryrooms-admin.samuk-oguz.workers.dev';
const ADDRESS='60 Panatella St NW, Calgary';
const CFG={},ROOMS_ALL=ROOMS.map(r=>[...r]),SITE_ALL={...SITE};
const useCfg=c=>{
  for(const k in CFG)delete CFG[k];Object.assign(CFG,c);
  const o=c.rooms||{},list=ROOMS_ALL.filter(r=>!o[r[4]]?.hide).map(r=>{const x=o[r[4]]||{};return [r[0],r[1],+x.price||r[2],x.date===undefined?r[3]:x.date,r[4],r[5]||'',x.photos?.length?x.photos:r[6]||[],x.top?1:0]});
  if(list.length)ROOMS.splice(0,ROOMS.length,...list);
  SITE.phone=c.phone||SITE_ALL.phone;SITE.email=c.email||SITE_ALL.email;
  document.dispatchEvent(new Event('cfg'));
};
/* a copy of a request goes to the panel, so none gets lost. One visit keeps one entry. */
const lead=d=>{if(!CFG_URL)return;let id;try{id=sessionStorage.crv||=crypto.randomUUID()}catch{id=crypto.randomUUID()}
  fetch(CFG_URL+'/lead',{method:'POST',keepalive:true,body:JSON.stringify({id,lang:document.documentElement.lang,...d})}).catch(()=>{})};
/* anonymous visit count for the panel: page, language and the site they came from */
const hit=k=>{if(!CFG_URL)return;let id,r='';try{id=sessionStorage.crv||=crypto.randomUUID()}catch{return}
  const u=new URLSearchParams(location.search);try{r=u.get('utm_source')||(u.has('fbclid')?'facebook':new URL(document.referrer).hostname)}catch{}if(r.endsWith('calgaryrooms.ca'))r='';
  fetch(CFG_URL+'/hit',{method:'POST',keepalive:true,body:JSON.stringify({k,id,r,p:location.pathname,l:document.documentElement.lang})}).catch(()=>{})};
const startCfg=()=>{if(!CFG_URL)return;
  try{const c=JSON.parse(localStorage.crc||'null');if(c)useCfg(c)}catch{}
  fetch(CFG_URL+'/site').then(r=>r.ok?r.json():Promise.reject()).then(c=>{const s=JSON.stringify(c);let old;try{old=localStorage.crc;localStorage.crc=s}catch{}if(s!==old)useCfg(c)}).catch(()=>{});
  let seen;try{seen=sessionStorage.crh;sessionStorage.crh=1}catch{}hit(seen?'view':'visit')};
