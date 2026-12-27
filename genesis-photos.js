/* Opened by the Calgary Rooms panel only: puts prepared room photos into the media library and the rooms of this site.
   Works with the signed-in manager's own account, after they press Add. */
(function(){
var PANEL='https://calgaryrooms-admin.samuk-oguz.workers.dev',from=window.opener;if(!from||window.ghPhotos)return;window.ghPhotos=1;
var box=document.createElement('div');box.setAttribute('role','dialog');box.setAttribute('aria-label','Room photos');box.style.cssText='position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:18px;background:#0f1938b3;font:16px/1.45 system-ui,sans-serif;color:#16224a';
var card=document.createElement('div');card.style.cssText='width:min(460px,100%);max-height:90vh;overflow:auto;background:#fff;border-radius:24px;padding:26px;display:grid;gap:14px';box.appendChild(card);document.body.appendChild(box);
var show=function(title,lines,btn,act){card.textContent='';var h=document.createElement('b');h.style.fontSize='20px';h.textContent=title;card.appendChild(h);(lines||[]).forEach(function(l){var p=document.createElement('div');p.textContent=l;card.appendChild(p)});if(btn){var b=document.createElement('button');b.textContent=btn;b.style.cssText='min-height:46px;border:0;border-radius:99px;background:#16224a;color:#fff;font-weight:700;cursor:pointer';b.onclick=act;card.appendChild(b);b.focus()}};
var tell=function(o){try{from.postMessage(o,PANEL)}catch(e){}};
var page=function(id){return fetch('/admin/module/space/edit/'+id,{credentials:'same-origin'}).then(function(r){return r.text().then(function(t){var d=new DOMParser().parseFromString(t,'text/html'),f=d.querySelector('form[action*="/space/store/'+id+'"]'),n=d.querySelector('[name=admin_title]');if(!f||!n)throw Error('Please sign in to the admin panel first');return {f:f,name:n.value.trim(),d:d}})})};
var token=function(){return document.querySelector('meta[name=csrf-token]').content};
var post=function(u,b){b.append('_token',token());return fetch(u,{method:'POST',body:b,credentials:'same-origin',headers:{'X-Requested-With':'XMLHttpRequest',Accept:'application/json','X-CSRF-TOKEN':token()}}).then(function(r){return r.json().catch(function(){throw Error('Upload failed ('+r.status+')')})}).then(function(j){if(j.status===0||j.errors||j.exception)throw Error(j.message||'Upload failed');return j.data&&j.data.data||j.data||j})};
show('Room photos',['Waiting for the photos from the panel. Keep both windows open.']);
var got=false;
addEventListener('message',async function(e){
  if(e.origin!==PANEL||e.source!==from||!e.data||e.data.t!=='gh-photos'||got)return;got=true;
  var m=e.data,rooms=(m.rooms||[]).filter(function(r){return Number.isInteger(+r.id)&&+r.id>0&&r.files&&r.files.length}),shared=m.shared||[],n=rooms.reduce(function(a,r){return a+r.files.length},0)+shared.length;
  var ok=function(f){return f instanceof Blob&&/^image\/(jpeg|webp|png)$/.test(f.type)&&f.size<4e6};
  if(!rooms.length||!rooms.every(function(r){return r.files.every(ok)})||!shared.every(ok)){show('Room photos',['Nothing to add.']);tell({t:'gh-done',ok:0,err:'empty'});return}
  show('Add '+n+' photos?',rooms.map(function(r){return r.name+': '+r.files.length}).concat(shared.length?['Shared spaces, for each room: '+shared.length]:[],[m.replace?'The current photos leave the room pages but stay in the media library.':'They go after the current photos.']),'Add',async function(){
    var i=0,up=async function(f,folder,name){var b=new FormData();b.append('file',f,name+(f.type==='image/webp'?'.webp':'.jpg'));b.append('type','image');b.append('folder_id',folder);var x=await post('/admin/module/media/store',b);if(!x.id)throw Error('Upload failed');show('Adding photos',[++i+' / '+n]);return x.id};
    try{
      show('Adding photos',['0 / '+n]);
      for(const r of rooms){r.page=await page(r.id);if(r.page.name.replace(/\s+/g,' ')!==String(r.name).trim())throw Error('Room '+r.id+' has another name here')}
      var apt=(rooms[0].name.match(/([A-Za-z]+)[^#|]*#(\d+)/)||[]),stamp=new Date().toLocaleString('en-CA',{hour12:false}).replace(/[^\d]+/g,'-'),fb=new FormData();fb.append('name',[(apt[1]||'Rooms')+' '+(apt[2]||''),stamp].join(' ').trim());fb.append('parent_id',0);
      var folder=(await post('/media/folder/store',fb)).id||0,slug=function(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')},sh=[];
      for(let k=0;k<shared.length;k++)sh.push(await up(shared[k],folder,slug((apt[1]||'')+' '+(apt[2]||''))+'-shared-'+(k+1)));
      for(const r of rooms){r.ids=[];for(let k=0;k<r.files.length;k++)r.ids.push(await up(r.files[k],folder,slug(r.name)+'-'+(k+1)))}
      for(const r of rooms){show('Saving rooms',[r.name]);var p=await page(r.id),set=function(k,v){p.f.querySelector('[name="'+k+'"]').value=v},old=p.f.querySelector('[name=gallery]').value.split(',').filter(Boolean),list=(m.replace?[]:old).concat(r.ids,sh).filter(function(v,x,a){return a.indexOf(v)===x}).join(',');
        set('gallery',list);if(m.replace||!p.f.querySelector('[name=image_id]').value)set('image_id',r.ids[0]);if(m.replace||!p.f.querySelector('[name=banner_image_id]').value)set('banner_image_id',r.ids[0]);
        var q=await fetch('/admin/module/space/store/'+r.id,{method:'POST',body:new FormData(p.f),credentials:'same-origin'});var c=await page(r.id);if(!q.ok||c.f.querySelector('[name=gallery]').value!==list)throw Error(r.name+' was not saved')}
      show('Done',rooms.map(function(r){return r.name}).concat('You can close this window.'),'Close',function(){window.close()});tell({t:'gh-done',ok:1});
    }catch(x){show('Stopped',[x.message,'Nothing else will be changed.']);tell({t:'gh-done',ok:0,err:String(x.message).slice(0,140)})}
  });
});
tell({t:'gh-ready'});
})();
