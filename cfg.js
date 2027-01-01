// Connects the page to the admin panel. With CFG_URL empty the page works on its own.
const CFG_URL='https://calgaryrooms-admin.samuk-oguz.workers.dev';
const ADDRESS='60 Panatella St NW, Calgary';
const CFG={},ROOMS_ALL=ROOMS.map(r=>[...r]),SITE_ALL={...SITE};
const useCfg=c=>{
  for(const k in CFG)delete CFG[k];Object.assign(CFG,c);
  /* prices, dates and photos changed in the panel arrive here at once, already summed up per room type */
  const list=c.types?.length?c.types:ROOMS_ALL;ROOMS.splice(0,ROOMS.length,...list.map(r=>[...r]));
  SITE.phone=c.phone||SITE_ALL.phone;SITE.email=c.email||SITE_ALL.email;
  document.dispatchEvent(new Event('cfg'));
};
/* a copy of a request goes to the panel, so none gets lost. One visit keeps one entry: a later press without a name (a WhatsApp button) keeps what the person already told us. */
const lead=d=>{if(!CFG_URL)return;let id;try{id=sessionStorage.crv||=crypto.randomUUID()}catch{id=crypto.randomUUID()}
  try{const o=JSON.parse(sessionStorage.crld||'null');if(o&&!d.name){const n=Object.fromEntries(Object.entries(d).filter(([,v])=>v!==''&&v!=null&&v!==false));d={...o,...n,from:o.name?o.from:d.from}}sessionStorage.crld=JSON.stringify(d)}catch{}
  fetch(CFG_URL+'/lead',{method:'POST',keepalive:true,body:JSON.stringify({id,lang:document.documentElement.lang,...d})}).catch(()=>{})};
/* anonymous visit count for the panel: page, language and the site they came from */
const hit=k=>{if(!CFG_URL)return;let id,r='';try{id=sessionStorage.crv||=crypto.randomUUID()}catch{return}
  const u=new URLSearchParams(location.search);try{r=u.get('utm_source')||(u.has('fbclid')?'facebook':new URL(document.referrer).hostname)}catch{}if(r.endsWith('calgaryrooms.ca'))r='';
  fetch(CFG_URL+'/hit',{method:'POST',keepalive:true,body:JSON.stringify({k,id,r,p:location.pathname,l:document.documentElement.lang})}).catch(()=>{})};
/* the WhatsApp and email buttons: a double click opens one window, and a press on WhatsApp is counted as on the other pages */
{let last,at=0;document.addEventListener('click',e=>{const a=e.target.closest?.('a[href*="wa.me/"],a[href^="mailto:"]');if(!a)return;if(a==last&&e.timeStamp-at<900){e.preventDefault();e.stopImmediatePropagation();return}last=a;at=e.timeStamp},true);
document.addEventListener('click',e=>{if(e.target.closest?.('a[href*="wa.me/"]'))hit('whatsapp')})}
/* many people have no email program, and then an email button seems to do nothing: after a press the message can be copied. Never says that something was sent. */
const mailHelp=(spot,body,t)=>{let p=spot.parentNode.querySelector('.mh');if(!p){p=document.createElement('p');p.className='mh f';p.setAttribute('role','status');p.style.cssText='grid-column:1/-1;margin:0;padding:10px 14px;border-radius:15px;background:#ffd3eaa6;font-size:14.5px;line-height:1.4;overflow-wrap:anywhere';spot.after(p)}
  const b=document.createElement('button'),m=document.createElement('bdi'),s=t('Your email program opens with the message ready. Nothing opened? Copy the message and send it to {m}').split('{m}');m.dir='ltr';m.style.cssText='font-weight:700;user-select:all;-webkit-user-select:all';m.textContent=SITE.email;
  b.type='button';b.className='b';b.style.cssText='display:flex;width:100%;margin-top:8px;min-height:44px;padding:4px 14px;font-size:15px';b.textContent=t('Copy the message');
  b.onclick=async()=>{const x=body();try{await navigator.clipboard.writeText(x);b.textContent=t('Copied')}catch{const a=document.createElement('textarea');a.value=x;a.readOnly=true;a.rows=6;a.setAttribute('aria-label',t('Copy the message'));a.style.cssText='width:100%;margin-top:8px;border:1px solid #16224a33;border-radius:12px;padding:8px 12px;font:inherit;background:#fff';b.replaceWith(a);a.focus();a.select()}};
  p.replaceChildren(s[0],m,s[1]||'',b)};
const startCfg=()=>{if(!CFG_URL)return;
  try{const c=JSON.parse(localStorage.crc||'null');if(c)useCfg(c)}catch{}
  fetch(CFG_URL+'/site').then(r=>r.ok?r.json():Promise.reject()).then(c=>{const s=JSON.stringify(c);let old;try{old=localStorage.crc;localStorage.crc=s}catch{}if(s!==old)useCfg(c)}).catch(()=>{});
  let seen;try{seen=sessionStorage.crh;sessionStorage.crh=1}catch{}hit(seen?'view':'visit')};
