// "Find my room": a tab that stays at the side of every page, and a small card that comes by every 3 minutes.
// Prices come from rooms.js. The request goes out by WhatsApp, text or email, and a copy to the admin panel when it is connected.
{
const IX={fr:0,es:1,zh:2,ar:3,ru:4,uk:5},lg=()=>document.documentElement.lang.slice(0,2),t=s=>lg() in IX?(DICT[s]?.[IX[lg()]]??s):s;
const KIND={C:'Compact, twin bed',S:'Smart, double bed',G:'Grande, more space',M:'Master, private washroom'};
const el=(tag,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;return e};
let st={s:0,no:0,sent:0};try{st={...st,...JSON.parse(sessionStorage.crq||'{}')}}catch{}
const keep=()=>{try{sessionStorage.crq=JSON.stringify(st)}catch{}};
const css=el('style');css.textContent=`
.qt,.qp{--gl:linear-gradient(135deg,#ffffff9e,#ffffff52 45%,#ffffff85);-webkit-backdrop-filter:blur(14px) saturate(190%) brightness(1.06);backdrop-filter:blur(14px) saturate(190%) brightness(1.06);border:0;color:#16224a;box-shadow:inset 0 0 0 1px #ffffff80,inset 1.5px 1.5px 1px #fffffff2,inset -1.5px -1.5px 1px #ffffffa6,inset 0 -8px 14px #ffffff40,0 6px 20px #16224a2e}
.qt{position:fixed;inset-block-start:50%;inset-inline-end:6px;z-index:18;translate:0 -50%;min-width:74px;max-width:92px;padding:10px 7px 9px;border-radius:18px;background:linear-gradient(165deg,#dc2f96e0,#b80f70e0);color:#fff;box-shadow:inset 0 0 0 1px #ffffff4d,inset 1.5px 1.5px 1px #ffffff99,inset -1px -1px 1px #ffffff4d,0 8px 22px #c4127a57;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;font-size:13.500px;font-weight:700;line-height:1.14;transition:scale .2s}
.qt[hidden]{display:none}.qt span{min-width:min-content}.qt small{min-width:min-content}.qt svg{width:26px;height:26px;display:block}.qt small{display:block;width:100%;margin-top:2px;padding-top:5px;border-top:1px solid #ffffff66;font-size:11.500px;font-weight:600;line-height:1.2}.qt:hover{scale:1.04}.qt:active{scale:.96}
.qp{position:fixed;inset-block-start:50%;inset-inline-end:106px;z-index:22;translate:0 -50%;width:min(300px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow-y:auto;padding:14px;border-radius:26px;background:linear-gradient(135deg,#ffffffd9,#ffffffb8 50%,#ffffffd1);-webkit-backdrop-filter:blur(22px) saturate(190%);backdrop-filter:blur(22px) saturate(190%);animation:qp .35s cubic-bezier(.2,.8,.3,1)}
@keyframes qp{from{opacity:0;transform:translateY(16px) scale(.96)}}
.qp.tz{inset-block:auto max(14px,env(safe-area-inset-bottom));inset-inline-end:14px;translate:none;width:auto;max-width:calc(100vw - 24px);padding:6px;border-radius:99px;display:flex;align-items:center;gap:2px;background:var(--gl)}.qp.tz[hidden]{display:none}
.qp.tz .y{display:flex;align-items:center;gap:9px;min-height:44px;padding:0 8px 0 0;border:0;background:none;font-weight:700;font-size:15px;text-shadow:0 0 6px #fff}[dir=rtl] .qp.tz .y{padding:0 0 0 8px}.qp.tz .y img{width:36px;height:36px;border-radius:50%}.qp.tz .y u{text-decoration:none;color:#a80d67}
.qp h2{font-size:18px;margin:0;padding-inline-end:36px}.qp .hd{display:flex;gap:9px;align-items:center;min-height:32px}.qp .hd img{width:30px;height:30px;border-radius:50%;flex:none}
.qp .x{width:44px;height:44px;border:0;border-radius:50%;background:none;display:grid;place-items:center;flex:none}.qp:not(.tz) .x{position:absolute;inset-block-start:7px;inset-inline-end:7px}.qp .x svg{width:16px;height:16px}
.qp form{display:grid;grid-template-columns:.84fr 1fr;gap:8px;margin-top:9px}.qp label{display:grid;gap:3px;font-weight:650;font-size:13.500px}.qp .f{grid-column:1/-1}.qp .ck{min-height:36px;gap:8px!important}.qp .ck input{width:20px!important;height:20px}
.qp select,.qp input[type=date]{width:100%;min-height:42px;border:1px solid #16224a2e;border-radius:13px;background:#ffffffbf;padding:4px 9px;font-size:16px;font-weight:450}
.qp input[type=date]{padding-inline:7px 5px}.qe{grid-column:1/-1;background:#ffd3eaa6;border-radius:15px;padding:8px 12px}.qe b{display:block;font-size:20px;letter-spacing:-.02em;line-height:1.2}.qe b small{font-size:13.500px;font-weight:600;letter-spacing:0}.qe span{font-size:13.500px}
.qp p.n{font-size:13px;line-height:1.35;color:#3b466a;margin:0}.qp .go{grid-column:1/-1;display:flex;gap:6px}.qp .go .b{flex:1 1 auto;min-height:44px;padding:4px 10px;font-size:15px}
body:has(.cb:not([hidden])) .qp.tz{inset-block-end:86px}
@media(max-width:620px){.qt{min-width:64px;max-width:74px;padding:8px 5px 7px;inset-inline-end:4px;border-radius:15px;font-size:12px;gap:3px}.qt svg{width:22px;height:22px}.qt small{font-size:11px;padding-top:4px}.qp:not(.tz){inset-block:auto max(10px,env(safe-area-inset-bottom));inset-inline:auto 10px;translate:none}.qp.tz{inset-inline:0;margin-inline:auto;width:fit-content}}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.qp,.qp.tz{background:#ffffffeb}.qt{background:#c4127a}}
@media(prefers-reduced-transparency:reduce){.qp,.qp.tz{background:#fffffff2}.qt{background:#c4127a}}
@media print{.qt,.qp{display:none!important}}`;document.head.append(css);
const base=document.querySelector('script[src*="quote.js"]').src.replace(/quote\.js.*/,'');
const tab=el('button','qt'),low=()=>{const p=match();return Math.min(...(p.length?p:ROOMS.map(r=>r[2])))};tab.type='button';tab.setAttribute('aria-expanded','false');
const box=el('section','qp');box.hidden=true;box.setAttribute('role','dialog');document.body.append(tab,box);
const v={a:'',k:'',d:'',w:false};
const X='<button type="button" class="x"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
const head=()=>`${X}<div class="hd"><img src="${base}icon.svg?v=2" alt=""><h2>${t('Find my room')}</h2></div>`;
/* only rooms that are free by the chosen date (or within 60 days) count for the price: rented rooms are not offered */
const free=r=>{const l=v.d||new Date(Date.now()+60*864e5).toISOString().slice(0,10);return !r[3]||r[3]<=l};
const areas=()=>[...new Set(ROOMS.map(r=>r[1]))];
const match=()=>ROOMS.filter(r=>free(r)&&(!v.a||r[1]==v.a)&&(!v.k||r[0][0]==v.k)).map(r=>r[2]);
const text=()=>{const p=match(),lo=Math.min(...p),hi=Math.max(...p);return ['Hi, I am looking for a room.',v.a&&'Area: '+v.a,'Room type: '+(v.k?KIND[v.k]:'any'),v.d&&'Move-in date: '+v.d,v.w&&'I want a women-only apartment.',p.length&&'Price I saw on calgaryrooms.ca: $'+lo+(hi>lo?' to $'+hi:'')+' a week'].filter(Boolean).join('\n')};
const update=()=>{const p=match(),e=box.querySelector('.qe');if(!e)return;const lo=Math.min(...p),hi=Math.max(...p),m=(x,y)=>`<bdi dir="ltr">$${x}${y>x?' - $'+y:''}</bdi>`;
e.innerHTML=p.length?`<span>${t('Your estimate')}</span><b>${m(lo,hi)} <small>${t('a week')}</small></b>`:`<span>${t('No room like this right now. Send it to us and we will look for you.')}</span>`;
const q=encodeURIComponent(text()),n=SITE.phone.replace(/\D/g,''),[a,b,c]=box.querySelectorAll('.go a');a.href='https://wa.me/'+n+'?text='+q;b.href='sms:+'+n+'?&body='+q;c.href='mailto:'+SITE.email+'?subject='+encodeURIComponent('Looking for a room, Calgary Rooms')+'&body='+q};
const form=()=>{const o=(x,s,y)=>`<option value="${x}"${x==y?' selected':''}>${t(s)}</option>`;box.className='qp';
box.innerHTML=head()+`<form>${areas().length>1?`<label><span>${t('Area')}</span><select name="a">${o('','All areas',v.a)}${areas().map(a=>o(a,a,v.a)).join('')}</select></label>`:''}<label${areas().length>1?'':' class="f"'}><span>${t('Move-in date')}</span><input type="date" name="d" value="${v.d}"></label><label class="f"><span>${t('Room')}</span><select name="k">${o('','Any room',v.k)}${Object.keys(KIND).map(k=>o(k,KIND[k],v.k)).join('')}</select></label><label class="ck f"><input type="checkbox" name="w"${v.w?' checked':''}><span>${t('I want a women-only apartment')}</span></label><div class="qe" aria-live="polite"></div><p class="n f">${t('Our team confirms the final price and dates.')}</p><div class="go"><a class="b p" target="_blank" rel="noopener">WhatsApp</a><a class="b">${t('Text')}</a><a class="b">${t('Email')}</a></div></form>`;
const f=box.querySelector('form');f.oninput=()=>{v.a=f.a?f.a.value:'';v.k=f.k.value;v.d=f.d.value;v.w=f.w.checked;update()};f.onsubmit=e=>e.preventDefault();f.querySelectorAll('.go a').forEach(a=>a.onclick=()=>{st.sent=1;keep();lead({from:'find my room',via:a.textContent==t('Text')?'Text':a.textContent==t('Email')?'Email':'WhatsApp',date:v.d,room:[v.k&&KIND[v.k],v.a].filter(Boolean).join(', '),women:v.w})});update();wire()};
const teaser=()=>{box.className='qp tz';box.innerHTML=`<button type="button" class="y"><img src="${base}icon.svg?v=2" alt=""><span>${t('Find my room')}</span></button>${X}`;box.querySelector('.y').onclick=()=>{form();box.querySelector('select').focus()};wire()};
const wire=()=>{const x=box.querySelector('.x');x.setAttribute('aria-label',t('Close'));x.onclick=()=>shut(box.classList.contains('tz'))};
const show=k=>{k();box.hidden=false;tab.hidden=innerWidth<=620;tab.setAttribute('aria-expanded','true');st.s=0;keep()};
const shut=no=>{const had=box.contains(document.activeElement);box.hidden=true;tab.hidden=false;tab.setAttribute('aria-expanded','false');if(no)st.no++;st.s=0;keep();if(had)tab.focus()};
tab.onclick=()=>!box.hidden&&!box.classList.contains('tz')?shut():(show(form),box.querySelector('select').focus());
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!box.hidden)shut(box.classList.contains('tz'))});
/* the card waits while someone types, chats or fills in the tour form, and stops after a request or three times "not now" */
const busy=()=>{const a=document.activeElement,c=document.querySelector('.cp'),f=document.getElementById('lead')?.getBoundingClientRect();return a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||c&&!c.hidden||f&&f.top<innerHeight*.7&&f.bottom>innerHeight*.3};
setInterval(()=>{if(document.hidden||!box.hidden||st.sent||st.no>=3||CFG.popup===0||document.querySelector('dialog[open]'))return;st.s++;if(st.s%5==0)keep();if(st.s>=(CFG.popup||3)*60&&!busy())show(teaser)},1000);
const words=()=>{tab.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 19v-6.500a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2V19M3 16h18M5 10.500V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3.500M8 10.500V9h3.200v1.500M12.800 10.500V9H16v1.500"/></svg><span>${t('Find my room')}</span><small>${t('from {p}').replace('{p}','<bdi dir="ltr">$'+low()+'</bdi>')}<br>${t('a week')}</small>`;box.setAttribute('aria-label',t('Find my room'));if(!box.hidden)box.classList.contains('tz')?teaser():form()};
new MutationObserver(words).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});words();document.addEventListener('cfg',words);
}
