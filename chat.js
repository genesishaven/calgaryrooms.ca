// Calgary Rooms assistant, the chat window. The answers come from the Cloudflare worker at CHAT_URL.
// While CHAT_URL is empty the button does not appear.
{
const CHAT_URL='';
const T={
en:['Ask us','Room assistant','AI assistant. It can make mistakes, so check details with our team.','Hi! Tell me your budget, area or move-in date and I will find rooms for you. You can also ask me anything about living here.','Write a message','Send','Close','Talk to our team on WhatsApp','I cannot answer right now. Our team can help you on WhatsApp.','Rooms under $200 a week','What is included in the rent?','Can I see a room first?','Please do not share ID or card numbers here.'],
fr:['Une question ?','Assistant chambres',"Assistant IA. Il peut se tromper : vérifiez les détails avec notre équipe.","Bonjour ! Dites-moi votre budget, le secteur ou votre date d'arrivée et je vous trouve des chambres. Vous pouvez aussi me poser vos questions sur la vie ici.",'Écrivez un message','Envoyer','Fermer','Parler à notre équipe sur WhatsApp','Je ne peux pas répondre pour le moment. Notre équipe peut vous aider sur WhatsApp.','Chambres à moins de 200 $ par semaine',"Qu'est-ce qui est compris dans le loyer ?","Puis-je visiter avant ?","Ne partagez pas ici de pièce d'identité ni de numéro de carte."],
es:['Pregúntanos','Asistente de habitaciones','Asistente de IA. Puede equivocarse: confirma los detalles con nuestro equipo.','¡Hola! Dime tu presupuesto, la zona o tu fecha de llegada y te busco habitaciones. También puedes preguntarme cualquier cosa sobre vivir aquí.','Escribe un mensaje','Enviar','Cerrar','Hablar con nuestro equipo por WhatsApp','Ahora no puedo responder. Nuestro equipo puede ayudarte por WhatsApp.','Habitaciones por menos de 200 $ a la semana','¿Qué incluye el alquiler?','¿Puedo ver la habitación antes?','No compartas aquí documentos de identidad ni números de tarjeta.'],
zh:['问问我们','找房助手','AI 助手，可能会出错，详情请与我们的团队确认。','您好！告诉我您的预算、区域或入住日期，我来为您找房间。关于在这里居住的问题也可以问我。','输入消息','发送','关闭','通过 WhatsApp 联系我们的团队','我现在无法回答。我们的团队可以在 WhatsApp 上帮助您。','每周 200 加元以下的房间','租金包含什么？','可以先看房吗？','请勿在此提供证件或银行卡号码。'],
ar:['اسألنا','مساعد الغرف','مساعد ذكاء اصطناعي. قد يخطئ، لذا تأكد من التفاصيل مع فريقنا.','مرحبًا! أخبرني بميزانيتك أو المنطقة أو تاريخ الانتقال وسأبحث لك عن غرف. يمكنك أيضًا أن تسألني عن السكن هنا.','اكتب رسالة','إرسال','إغلاق','تحدث مع فريقنا على واتساب','لا أستطيع الإجابة الآن. يمكن لفريقنا مساعدتك على واتساب.','غرف بأقل من 200 دولار في الأسبوع','ماذا يشمل الإيجار؟','هل يمكنني رؤية الغرفة أولًا؟','يرجى عدم مشاركة أرقام الهوية أو البطاقات هنا.'],
ru:['Спросите нас','Помощник по комнатам','ИИ-помощник. Он может ошибаться, уточняйте детали у нашей команды.','Здравствуйте! Напишите ваш бюджет, район или дату заезда, и я подберу комнаты. Можно спросить и о проживании здесь.','Напишите сообщение','Отправить','Закрыть','Написать нашей команде в WhatsApp','Сейчас я не могу ответить. Наша команда поможет вам в WhatsApp.','Комнаты до 200 $ в неделю','Что входит в аренду?','Можно сначала посмотреть комнату?','Не отправляйте сюда номера документов и карт.'],
uk:['Запитайте нас','Помічник із кімнат','ШІ-помічник. Він може помилятися, уточнюйте деталі в нашої команди.','Вітаю! Напишіть ваш бюджет, район або дату заїзду, і я підберу кімнати. Можна запитати й про проживання тут.','Напишіть повідомлення','Надіслати','Закрити','Написати нашій команді у WhatsApp','Зараз я не можу відповісти. Наша команда допоможе вам у WhatsApp.','Кімнати до 200 $ на тиждень','Що входить в оренду?','Чи можна спершу подивитися кімнату?','Не надсилайте сюди номери документів і карток.']};
const url=window.CHAT_TEST||CHAT_URL;
if(url){
const lg=()=>{const l=document.documentElement.lang.slice(0,2);return T[l]?l:'en'},x=i=>T[lg()][i];
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(tag=='p'||tag=='li'||cls=='u'||cls=='a')e.dir='auto';return e};
document.head.append(el('style','',`
.cb{position:fixed;inset-block-end:max(18px,env(safe-area-inset-bottom));inset-inline-end:18px;z-index:20;display:flex;align-items:center;gap:10px;min-height:56px;padding:6px 20px 6px 7px;border:0;border-radius:99px;background:#16224a;color:#fff;font-weight:700;box-shadow:0 10px 28px #16224a59}
[dir=rtl] .cb{padding:6px 7px 6px 20px}.cb img,.cp header img{width:42px;height:42px;border-radius:50%;display:block}
.cp{position:fixed;inset-block-end:max(18px,env(safe-area-inset-bottom));inset-inline-end:18px;z-index:21;width:min(392px,calc(100vw - 24px));height:min(620px,calc(100dvh - 36px));display:flex;flex-direction:column;overflow:hidden;border-radius:26px;background:#fff;box-shadow:0 0 0 1px #16224a14,0 24px 64px #16224a40}
.cb[hidden],.cp[hidden]{display:none}
.cp header{display:flex;align-items:center;gap:12px;padding:12px 10px 12px 14px;background:linear-gradient(180deg,#fbd9ea,#fdf0f6)}.cp header div{flex:1;font-size:13px;line-height:1.35;color:#4c5878}.cp header b{display:block;font-size:17px;color:#16224a}
.cp button{border:0;background:none}.cp .x{width:44px;height:44px;border-radius:50%;display:grid;place-items:center}
.cl{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:16px 14px;display:flex;flex-direction:column;gap:10px;font-size:16px;line-height:1.45}
.cl>div{max-width:86%;padding:10px 14px;border-radius:18px;overflow-wrap:anywhere}.cl .a{align-self:flex-start;background:#eef3f8;border-end-start-radius:6px}.cl .u{align-self:flex-end;background:#c4127a;color:#fff;border-end-end-radius:6px}
.cl p+p,.cl ul+p,.cl p+ul{margin-top:8px}.cl ul{margin:0;padding-inline-start:18px;display:grid;gap:6px}.cl a{color:#a80d67;font-weight:700}
.cl .q{align-self:flex-start;max-width:100%;padding:0;display:flex;flex-wrap:wrap;gap:8px}.cl .q button{min-height:44px;padding:8px 14px;border-radius:14px;box-shadow:inset 0 0 0 1.5px #c4127a66;color:#a80d67;font-weight:600;font-size:15px;text-align:start}
.dt{display:inline-flex;gap:5px;padding:6px 0}.dt i{width:7px;height:7px;border-radius:50%;background:#4c5878;animation:dt 1s infinite}.dt i:nth-child(2){animation-delay:.15s}.dt i:nth-child(3){animation-delay:.3s}@keyframes dt{50%{opacity:.25}}
.cw{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;margin:0 14px;border-radius:14px;background:#e4f6ec;color:#0b5c39;font-weight:700;font-size:15px;text-decoration:none}
.cf{display:flex;align-items:flex-end;gap:8px;padding:10px 14px 4px}.cf textarea{flex:1;min-height:46px;max-height:120px;padding:11px 14px;border:1.5px solid #16224a40;border-radius:16px;resize:none;font-size:16px;line-height:1.35;background:#fff}
.cf button{width:46px;height:46px;flex:none;border-radius:50%;background:#c4127a;color:#fff;display:grid;place-items:center}.cf button:disabled{background:#b9bfcd}[dir=rtl] .cf svg{transform:scaleX(-1)}
.cn{margin:0;padding:2px 16px 12px;font-size:13px;color:#4c5878}
@media(max-width:480px){.cp{inset:auto 0 0;width:100%;height:min(88dvh,720px);border-radius:26px 26px 0 0;padding-bottom:env(safe-area-inset-bottom)}.cb span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.cb,[dir=rtl] .cb{padding:7px}}`));
const base=document.querySelector('script[src*="chat.js"]').src.replace(/chat\.js.*/,''),face=()=>{const i=el('img');i.src=base+'icon.svg?v=2';i.alt='';return i};
const svg=d=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const btn=el('button','cb'),bt=el('span');btn.type='button';btn.append(face(),bt);btn.setAttribute('aria-expanded','false');
const pan=el('section','cp');pan.hidden=true;pan.setAttribute('role','dialog');
const hd=el('header'),hh=el('div'),hb=el('b'),hs=el('span'),cx=el('button','x');cx.type='button';cx.innerHTML=svg('M6 6l12 12M18 6L6 18');hh.append(hb,hs);hd.append(face(),hh,cx);
const log=el('div','cl');log.setAttribute('role','log');log.setAttribute('aria-live','polite');log.tabIndex=0;
const wa=el('a','cw');wa.target='_blank';wa.rel='noopener';
const form=el('form','cf'),ta=el('textarea'),sd=el('button');ta.rows=1;ta.maxLength=800;sd.innerHTML=svg('M5 12h14M13 6l6 6-6 6');form.append(ta,sd);
const note=el('p','cn');pan.append(hd,log,wa,form,note);document.body.append(btn,pan);
let M=[],busy=false;try{M=JSON.parse(sessionStorage.crchat||'[]')}catch{}
const keep=()=>{try{sessionStorage.crchat=JSON.stringify(M.slice(-20))}catch{}};
/* only our own addresses become links, everything else stays text */
const safe=u=>{try{const h=new URL(u);return h.protocol=='https:'&&/^(www\.)?(genesishaven\.com|calgaryrooms\.ca|wa\.me)$/.test(h.hostname)}catch{return false}};
const inline=(p,s)=>{let i=0;for(const m of s.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|(https:\/\/[^\s)]+[^\s).,;:!?])/g)){p.append(s.slice(i,m.index));i=m.index+m[0].length;const u=m[2]||m[4];if(m[3])p.append(el('b','',m[3]));else if(safe(u)){const a=el('a','',m[1]||u.replace(/^https:\/\/(www\.)?/,''));a.href=u;a.target='_blank';a.rel='noopener';p.append(a)}else p.append(m[1]||u)}p.append(s.slice(i))};
const fmt=(d,s)=>{d.textContent='';let ul;for(const l of s.split('\n')){const b=l.match(/^\s*(?:[-*•]|\d+\.)\s+(.*)/);if(b){ul||d.append(ul=el('ul'));const i=el('li');inline(i,b[1]);ul.append(i)}else{if(!l.trim())continue;ul=null;const p=el('p');inline(p,l);d.append(p)}}};
const down=()=>log.scrollTop=log.scrollHeight;
const waLink=()=>{const u=M.filter(m=>m.role=='user').slice(-3).map(m=>m.content);wa.href='https://wa.me/'+SITE.phone.replace(/\D/g,'')+'?text='+encodeURIComponent('Hi, I am writing from calgaryrooms.ca.'+(u.length?'\nI asked:\n- '+u.join('\n- '):''))};
const draw=()=>{log.textContent='';log.append(el('div','a',x(3)));
if(!M.length){const q=el('div','q');[9,10,11].forEach(i=>{const b=el('button','',x(i));b.type='button';b.onclick=()=>ask(x(i));q.append(b)});log.append(q)}
M.forEach(m=>{const d=el('div',m.role=='user'?'u':'a');m.role=='user'?d.textContent=m.content:fmt(d,m.content);log.append(d)});waLink();down()};
const words=()=>{bt.textContent=x(0);btn.setAttribute('aria-label',x(0));hb.textContent=x(1);pan.setAttribute('aria-label',x(1));hs.textContent=x(2);cx.setAttribute('aria-label',x(6));ta.placeholder=x(4);ta.setAttribute('aria-label',x(4));sd.setAttribute('aria-label',x(5));wa.textContent=x(7);note.textContent=x(12);if(!busy)draw()};
const open=v=>{pan.hidden=!v;btn.hidden=v;btn.setAttribute('aria-expanded',v);if(v){down();if(matchMedia('(hover:hover)').matches)ta.focus()}else btn.focus()};
const ask=async s=>{s=s.trim();if(!s||busy)return;busy=sd.disabled=true;M.push({role:'user',content:s});keep();draw();ta.value='';size();
const d=el('div','a');d.innerHTML='<span class="dt"><i></i><i></i><i></i></span>';log.append(d);down();let out='',fail=false;
const stop=new AbortController();let tm;const wait=()=>{clearTimeout(tm);tm=setTimeout(()=>stop.abort(),30000)};
try{wait();const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lang:lg(),messages:M}),signal:stop.signal});if(!r.ok)throw 0;
const rd=r.body.getReader(),dc=new TextDecoder();for(;;){const {done,value}=await rd.read();if(done)break;wait();out+=dc.decode(value,{stream:true});if(out.includes('\u0004')){fail=true;break}
const end=log.scrollHeight-log.scrollTop-log.clientHeight<60;if(out.trim())fmt(d,out);if(end)down()}}catch{fail=true}
clearTimeout(tm);out=out.replace('\u0004','').trim();
if(fail||!out){d.textContent=x(8);M.pop();waLink();const u=encodeURIComponent('Hi, I am writing from calgaryrooms.ca.\n'+s);wa.href='https://wa.me/'+SITE.phone.replace(/\D/g,'')+'?text='+u}else{M.push({role:'assistant',content:out});waLink()}
keep();busy=sd.disabled=false;down()};
const size=()=>{ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight+3,120)+'px'};
ta.oninput=size;ta.onkeydown=e=>{if(e.key=='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();ask(ta.value)}};
form.onsubmit=e=>{e.preventDefault();ask(ta.value)};btn.onclick=()=>open(true);cx.onclick=()=>open(false);document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!pan.hidden)open(false)});
new MutationObserver(words).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});words();
}
}
