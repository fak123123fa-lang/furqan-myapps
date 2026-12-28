// Speed and weak networks: chats saved on the device, an outbox that sends by itself, saved photos, data saver, app updates, gestures.
const KV=(()=>{ let p; const db=()=>p??=new Promise((r,j)=>{ const q=indexedDB.open(ADMIN?'wasl-admin':'wasl',1); q.onupgradeneeded=()=>{ q.result.createObjectStore('kv'); q.result.createObjectStore('out',{keyPath:'id'}); }; q.onsuccess=()=>r(q.result); q.onerror=()=>j(q.error); });
  const tx=(s,m,f)=>db().then(d=>new Promise((r,j)=>{ const t=d.transaction(s,m), q=f(t.objectStore(s)); t.oncomplete=()=>r(q?.result); t.onerror=t.onabort=()=>j(t.error); })).catch(e=>{ console.info('kv',e?.name); });
  return {get:k=>tx('kv','readonly',s=>s.get(k)),rm:k=>tx('kv','readwrite',s=>s.delete(k)),keys:()=>tx('kv','readonly',s=>s.getAllKeys()),set:(k,v)=>tx('kv','readwrite',s=>s.put(v,k)),all:()=>tx('out','readonly',s=>s.getAll()),put:v=>tx('out','readwrite',s=>s.put(v)),del:k=>tx('out','readwrite',s=>s.delete(k)),clear:()=>Promise.all([tx('kv','readwrite',s=>s.clear()),tx('out','readwrite',s=>s.clear())])}; })();
const isNet=e=>!!e&&(e.net===true||navigator.onLine===false);

// ---------- connection state ----------
let netS='ok', rtOK=false;
function setNet(s){ netS=s; const h=$('#nt'); if(h){ h.textContent=s==='ok'?SIDE_T():s==='off'?'بانتظار الشبكة…':'جاري التحديث…'; h.classList.toggle('wait',s!=='ok'); } sub(); }
let syncing=null, again=false, syncT, tries=0;
function sync(){ clearTimeout(syncT); if(syncing){ again=true; return syncing; } if(!S) return;
  return syncing=(async()=>{ const slow=setTimeout(()=>netS==='ok'&&setNet('sync'),1500);
    try{ const n=await DB.load(); if(!S||n.meId!==S.meId) return; S=n; tries=0; if(await gateCheck()) return; keep(); setNet('ok'); if($('.shell')){ if(cur&&!over&&!chat(cur)){ toast('انحذفت هذه المحادثة'); closeChat(); } else{ if(sideV==='people') drawSide(); list(); head(); pinbar(); composer(); } } prune(); pump(); if(cur) pull(); prefetch(); }
    catch(e){ if(!isNet(e)&&e.code!=='42501') console.warn(e); if(S){ setNet('off'); syncT=setTimeout(sync,Math.min(30e3,2e3*2**tries++)); } }
    finally{ clearTimeout(slow); syncing=null; if(again){ again=false; resync(); } } })(); }
addEventListener('offline',()=>S&&!ADMIN&&setNet('off'));
let lastSig=''; setInterval(async()=>{ if(!S||ADMIN||rtOK||document.hidden||navigator.onLine===false||syncing||netS==='off') return; try{ const g=JSON.stringify((await DB.previews()).map(p=>[p.chat_id,p.last?.id,p.unread]).sort()); if(g!==lastSig){ if(lastSig) sync(); lastSig=g; } }catch{ setNet('off'); clearTimeout(syncT); syncT=setTimeout(sync,4e3); } },7e3);
async function forget(){ cache.clear(); out=[]; mem1.clear(); await KV.clear(); try{ localStorage.removeItem(CK); await caches.delete(MC); }catch{} }

// ---------- chats saved on the device ----------
const bare=l=>l.filter(m=>!m.pending&&!m.failed).slice(-50).map(({local,_f,...m})=>m);
const saveChat=(id,l)=>{ if(ADMIN) return; cache.set(id,l.filter(m=>!m.pending&&!m.failed).slice(-50)); KV.set('m:'+id,bare(l)); };
let stashQ=Promise.resolve();
const stash=n=>stashQ=stashQ.then(async()=>{ if(ADMIN||cur===n.chat_id) return; const l=cache.get(n.chat_id)||await KV.get('m:'+n.chat_id); if(!l) return; const i=l.findIndex(m=>m.id===n.id); if(i>=0) l[i]={...l[i],...n}; else if(!n.edited_at&&!n.deleted_at) l.push({reactions:[],poll_votes:[],...n}); saveChat(n.chat_id,l); });
let fetching=false;
async function prefetch(){ if(fetching||ADMIN||lite()) return; fetching=true; try{ const l=S.previews.filter(p=>p.last&&chat(p.chat_id)).sort((a,b)=>b.last.created_at.localeCompare(a.last.created_at)).slice(0,12);
  for(const p of l){ if(!S||p.chat_id===cur) continue; const c=cache.get(p.chat_id)||await KV.get('m:'+p.chat_id); if(c?.some(m=>m.id===p.last.id)) continue; const r=await DB.messages(p.chat_id,null,mem(p.chat_id)?.cleared_at); if(p.chat_id!==cur) saveChat(p.chat_id,r.rows); } }catch{} fetching=false; }

// ---------- outbox: a message is never lost, it leaves when the network allows ----------
let out=[], pumpT, back2=0; const lanes=[false,false];
const outOf=id=>out.filter(m=>m.chat_id===id), withOut=(id,l)=>{ const o=outOf(id).filter(m=>!l.some(x=>x.id===m.id)); return [...l.filter(x=>!x.pending&&!x.failed),...o]; };
// a message that was sent while the chat was still loading is not in the loaded page yet: keep it on screen
const late=(id,l)=>{ const t=l.length?new Date(l.at(-1).created_at):0; return [...l,...rows.filter(x=>x.chat_id===id&&!x.pending&&!x.failed&&new Date(x.created_at)>t&&!l.some(y=>y.id===x.id))]; };
async function loadOut(){ const l=(await KV.all())||[]; out=l.filter(m=>m.sender_id===S.meId).sort((a,b)=>a.created_at.localeCompare(b.created_at)).map(m=>({...m,pending:!m.failed,local:m._f?URL.createObjectURL(m._f):undefined})); }
const setPrev=m=>{ const {_f,local,...l}=m, p=prev(m.chat_id); if(p.chat_id){ if(!p.last||p.last.id===l.id||l.created_at>=p.last.created_at) p.last=l; } else S.previews.push({chat_id:m.chat_id,last:l,unread:0}); };
async function push(o,file){ const m={id:crypto.randomUUID(),chat_id:cur,sender_id:S.meId,body:'',created_at:new Date().toISOString(),reactions:[],pending:true,...o}; if(file){ m.local=URL.createObjectURL(file); m.file_size=file.size; m._f=file; }
  rows.push(m); out.push(m); setPrev(m); sepAt=null; msgs(); toEnd(); list(); const {local,...r}=m; await KV.put(r); pump(); }
function deliver(m){ const o=out.find(x=>x.id===m.id); if(!o) return; o.failed=false; o.pending=true; if(cur===o.chat_id){ const i=rows.findIndex(x=>x.id===o.id); if(i>=0) rows[i]=o; msgs(); } pump(); }
function pump(){ clearTimeout(pumpT); lane(0); lane(1); }
async function lane(k){ if(lanes[k]||!S||ADMIN) return; lanes[k]=true;
  try{ for(let m;m=out.find(x=>!!x._f===!!k&&!x.failed);){ if(navigator.onLine===false){ setNet('off'); break; }
    try{ await sendOne(m); back2=0; }
    catch(e){ if(!S) return; if(isNet(e)){ pumpT=setTimeout(pump,Math.min(20e3,1500*2**back2++)); break; }
      console.warn(e); m.failed=true; m.pending=false; const {local,...r}=m; KV.put(r); toast(say(e)); if(cur===m.chat_id) msgs(); list(); } } }
  finally{ lanes[k]=false; } }
async function sendOne(m){ const {local,_f,pending,failed,...row}=m; const r=await DB.send(row,_f,p=>{ const e=$(`[data-pg="${m.id}"]`); if(e) e.textContent=Math.round(p*100)+'%'; }); if(!S) return;
  out=out.filter(x=>x.id!==m.id); KV.del(m.id); if(_f&&(m.kind==='image'||m.kind==='voice')) putMedia(r.file_path,_f);
  const n={...r,local}; if(cur===m.chat_id){ const i=rows.findIndex(x=>x.id===m.id); if(i>=0) rows[i]={...n,reactions:rows[i].reactions||[],poll_votes:rows[i].poll_votes||[]}; const s=bottom(); msgs(); if(s) toEnd(); saveChat(cur,rows); } else stash(r); setPrev(r); list(); }

// ---------- photos and voice notes are downloaded once ----------
const MC='wasl-media', mem1=new Map(), mk=p=>location.origin+'/__wasl/'+encodeURIComponent(p);
const putMedia=async(p,b)=>{ try{ (await caches.open(MC)).put(mk(p),new Response(b,{headers:{'content-type':b.type||'application/octet-stream'}})); }catch{} };
function mediaUrl(p,get=true,via='fileUrl'){ if(mem1.has(p)) return mem1.get(p);
  const j=(async()=>{ let r; try{ r=await (await caches.open(MC)).match(mk(p)); }catch{} if(!r){ if(!get) return null; r=await fetch(await DB[via](p)); if(!r.ok) throw new Error('media'); const b=await r.blob(); putMedia(p,b); return URL.createObjectURL(b); } return URL.createObjectURL(await r.blob()); })();
  mem1.set(p,j); j.then(u=>u||mem1.delete(p),()=>mem1.delete(p)); return j; }
const trim=async()=>{ try{ const c=await caches.open(MC), k=await c.keys(); for(const x of k.slice(0,Math.max(0,k.length-250))) await c.delete(x); }catch{} };
const lite=()=>{ let v=null; try{ v=localStorage.getItem('wasl-lite'); }catch{} if(v) return v==='1'; const c=navigator.connection; return !!c&&(c.saveData||/2g/.test(c.effectiveType||'')); };
const setLite=v=>{ try{ localStorage.setItem('wasl-lite',v?'1':'0'); }catch{} toast(v?'توفير البيانات شغال: الصور تتحمل بلمسة':'الصور تتحمل وحدها'); };
async function showImg(e,p,force){ e.parentElement.querySelector('.dl')?.remove(); const btn=t=>{ const b=document.createElement('button'); b.className='dl'; b.innerHTML=ic('down')+t; b.onclick=x=>{ x.stopPropagation(); showImg(e,p,true); }; e.parentElement.append(b); };
  try{ const u=await mediaUrl(p,force||!lite()); if(!u) return btn('تحميل'); e.onload=()=>{ e.classList.add('ok'); if(pinned) toEnd(); }; e.src=u; }catch{ btn('إعادة المحاولة'); } }
function media(r=document){
  $$('[data-av]',r).forEach(async e=>{ const p=e.dataset.av; e.removeAttribute('data-av'); try{ e.style.backgroundImage=`url("${await mediaUrl(p,true,'avatarUrl')}")`; }catch{} });
  $$('[data-src]',r).forEach(async e=>{ const p=e.dataset.src; e.removeAttribute('data-src'); if(e.tagName==='IMG') return showImg(e,p); try{ e.onloadedmetadata=()=>pinned&&toEnd(); e.src=e.tagName==='AUDIO'?await mediaUrl(p):await DB.fileUrl(p); }catch{} }); }
// smaller photo + its size + a tiny blurred preview
async function prep(f){ const small=lite(); try{ const b=await createImageBitmap(f,{imageOrientation:'from-image'}), draw=(max,q)=>{ const k=Math.min(1,max/Math.max(b.width,b.height)), c=document.createElement('canvas'); c.width=Math.max(1,Math.round(b.width*k)); c.height=Math.max(1,Math.round(b.height*k)); const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(b,0,0,c.width,c.height); return [c,q]; };
  const [t]=draw(24,.5), meta={w:b.width,h:b.height,t:t.toDataURL('image/jpeg',.5).split(',')[1]}; if(f.type==='image/gif') return {f,meta}; const [c]=draw(small?960:1280), o=await new Promise(r=>c.toBlob(r,'image/jpeg',small?.6:.76)); return {f:o&&o.size<f.size?o:f,meta}; }catch{ return {f}; } }
const prepVideo=f=>new Promise(r=>{ const v=document.createElement('video'), u=URL.createObjectURL(f), end=m=>{ clearTimeout(t); URL.revokeObjectURL(u); r(m); }, t=setTimeout(()=>end(null),4e3); v.muted=true; v.playsInline=true; v.preload='auto'; v.onloadeddata=()=>{ try{ const c=document.createElement('canvas'), k=24/Math.max(v.videoWidth,v.videoHeight); c.width=Math.max(1,v.videoWidth*k|0); c.height=Math.max(1,v.videoHeight*k|0); c.getContext('2d').drawImage(v,0,0,c.width,c.height); end({w:v.videoWidth,h:v.videoHeight,t:c.toDataURL('image/jpeg',.5).split(',')[1]}); }catch{ end(null); } }; v.onerror=()=>end(null); v.src=u; });

// ---------- did they open it? ----------
const readBy=m=>S.members.some(x=>x.chat_id===m.chat_id&&x.user_id!==S.meId&&new Date(x.last_read_at)>=new Date(m.created_at));
const tick=m=>m.failed?`<span class="danger">!</span>`:m.pending?ic('wait'):readBy(m)?`<span class="rd">${ic('two')}</span>`:ic('one');

// ---------- swipe a message to reply ----------
{ let s=null; const end=()=>{ if(!s) return; const {b,dx,id}=s; s=null; b.style.transition='transform .18s'; b.style.transform=''; setTimeout(()=>b.style.transition='',200); if(dx<-52){ const m=rows.find(r=>r.id===id); if(m&&!m.pending&&!m.failed&&!m.deleted_at&&m.kind!=='call'&&$('#txt')){ navigator.vibrate?.(12); reply=m; editing=null; ctx(); $('#txt').focus(); } } };
  addEventListener('touchstart',e=>{ const b=e.target.closest?.('.bub'); s=null; if(!b||over||sel1||e.touches.length>1||e.target.closest('audio,video')) return; const t=e.touches[0]; s={b,id:b.dataset.msg,x:t.clientX,y:t.clientY,dx:0,on:false}; },{passive:true});
  addEventListener('touchmove',e=>{ if(!s) return; const t=e.touches[0], dx=t.clientX-s.x, dy=t.clientY-s.y; if(!s.on){ if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){ s=null; return; } if(dx>-12) return; s.on=true; } s.dx=Math.max(-84,Math.min(0,dx)); s.b.style.transform=`translateX(${s.dx}px)`; },{passive:true});
  addEventListener('touchend',end); addEventListener('touchcancel',()=>{ if(s) s.dx=0; end(); }); }

// ---------- the app updates itself ----------
let fresh=false, forced=false;
const idle=()=>!call&&!dlg.open&&!cur&&!over&&!recd&&!q&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||'');
function applyNew(){ if(fresh&&idle()&&!lanes[1]) location.reload(); }
function newVersion(){ fresh=true; if(idle()) return applyNew(); if($('#upd')) return; const b=document.createElement('button'); b.id='upd'; b.textContent='نسخة جديدة جاهزة، اضغط للتحديث'; b.onclick=()=>{ if(cur&&$('#txt')) drafts[cur]=$('#txt').value; location.reload(); }; document.body.append(b); }
if('serviceWorker' in navigator){ const had=!!navigator.serviceWorker.controller; let last=Date.now(); navigator.serviceWorker.addEventListener('controllerchange',()=>{ if(forced) location.reload(); else if(had) newVersion(); });
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{ const chk=()=>{ if(document.hidden||Date.now()-last<6e4) return; last=Date.now(); r.update().catch(()=>{}); }; document.addEventListener('visibilitychange',chk); setInterval(chk,9e5); }).catch(()=>{}); }

// ---------- deleting a whole chat ----------
const canOwn=c=>c.kind!=='direct'&&!c.official&&(isAdm()||mem(c.id)?.role==='owner');
// a chat deleted by the other side also disappears from this device
async function prune(){ if(ADMIN||!S) return; for(const m of out.filter(m=>!chat(m.chat_id))){ out=out.filter(x=>x!==m); KV.del(m.id); } for(const k of await KV.keys()||[]){ const id=String(k).slice(2); if(String(k).startsWith('m:')&&S&&!chat(id)){ cache.delete(id); delete drafts[id]; KV.rm(k); } } }
function delBoth(c){ const solo=isSaved(c), dir=c.kind==='direct'; ask(dir?(solo?'حذف المحادثة؟':`حذف المحادثة من عندك ومن عند ${esc(title(c))}؟`):`حذف «${esc(title(c))}» عند الجميع؟`,'تنحذف كل الرسائل والصور نهائياً وما ترجع.',dir&&!solo?'حذف من الطرفين':'حذف',async()=>{ await DB.deleteBoth(c.id); if(cur===c.id) closeChat(); S.chats=S.chats.filter(x=>x.id!==c.id); S.previews=S.previews.filter(p=>p.chat_id!==c.id); S.members=S.members.filter(m=>m.chat_id!==c.id); list(); await prune(); toast('انحذفت المحادثة'); resync(); }); }

// ---------- hold a chat in the list for its options (iPhone has no long-press event) ----------
let held=false;
{ let t=0, x=0, y=0; const off=()=>clearTimeout(t);
  addEventListener('touchstart',e=>{ off(); held=false; const w=e.target.closest?.('[data-chat]'); if(!w||ADMIN||dlg.open) return; x=e.touches[0].clientX; y=e.touches[0].clientY; t=setTimeout(()=>{ if(!dlg.open){ held=true; navigator.vibrate?.(15); A.menu(w.dataset.chat); setTimeout(()=>held=false,900); } },480); },{passive:true});
  addEventListener('touchmove',e=>{ if(Math.hypot(e.touches[0].clientX-x,e.touches[0].clientY-y)>9) off(); },{passive:true}); addEventListener('touchend',e=>{ off(); if(held&&e.cancelable) e.preventDefault(); },{passive:false}); addEventListener('touchcancel',off); }

// ---------- saving photos to the phone, deleting them, and the update button ----------
const dropMedia=async p=>{ if(!p) return; const u=mem1.get(p); mem1.delete(p); try{ await (await caches.open(MC)).delete(mk(p)); }catch{} };
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
async function saveFiles(l){ if(!l.length) return; toast('جاري التحضير…');
  const files=[]; for(const m of l){ const u=m.local||(m.kind==='image'?await mediaUrl(m.file_path):await DB.fileUrl(m.file_path)); let r; try{ r=await fetch(u); }catch{} if(!r?.ok){ const e=new Error('network'); e.net=true; throw e; } const b=await r.blob(), ex=(m.file_path||m.file_name||'').split('.').pop(); files.push(new File([b],m.kind==='file'&&m.file_name?m.file_name:`وصل-${m.id.slice(0,8)}.${ex}`,{type:b.type})); }
  // iPhone saves to Photos only through its share sheet; everything else downloads straight away
  if(isIOS&&navigator.canShare?.({files})){ const go=()=>navigator.share({files}); try{ await go(); }catch(e){ if(e.name==='NotAllowedError'){ sheet(`<h2>جاهزة للحفظ</h2><p>اضغط الزر، ثم اختر «حفظ الصورة».</p><div class="go"><button class="primary" id="sv2">حفظ</button></div>`); $('#sv2').onclick=()=>go().then(()=>dlg.close(),()=>{}); } } return; }
  for(const f of files){ const a=document.createElement('a'), u=URL.createObjectURL(f); a.href=u; a.download=f.name; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),6e4); await new Promise(r=>setTimeout(r,350)); }
  toast(files.length>1?`انحفظت ${files.length} ملفات بهاتفك`:'انحفظت بهاتفك'); }
function deleteMany(l,after){ if(!l.length) return; const all=l.filter(m=>isAdm()||(m.sender_id===S.meId&&S.settings.allow_delete)), n=l.length>1?` (${l.length})`:'';
  const done=async ids=>{ stopSel(); for(const m of l) if(ids.has(m.id)) dropMedia(m.file_path); if(cur) pull(); resync(); toast('انحذفت'); after?after():dlg.close(); };
  sheet(`<h2>حذف${n}؟</h2><p>${all.length===l.length?'اختر من وين تنحذف.':all.length?`${all.length} منها إلك وتكدر تحذفها عند الجميع، والباقي من عندك فقط.`:'هذه مرسلة من غيرك، فتنحذف من عندك فقط.'}</p>${all.length?`<button class="act danger" id="d1">${ic('bin')}حذف عند الجميع${all.length<l.length?` (${all.length})`:''}</button>`:''}${over?'':`<button class="act" id="d2">${ic('bin')}حذف من عندي فقط${n}</button>`}<div class="go"><button class="ghost" id="no">إلغاء</button></div>`);
  $('#no').onclick=()=>after?after():dlg.close(); const each=(b,list2,f)=>run(async()=>{ const ok=new Set(); try{ for(const m of list2){ await f(m.id); ok.add(m.id); if(f===DB.hide) rows=rows.filter(r=>r.id!==m.id); else{ const x=rows.find(r=>r.id===m.id); if(x) Object.assign(x,{local:null,body:'',file_path:null,deleted_at:new Date().toISOString(),deleted_by_admin:m.sender_id!==S.meId,reactions:[]}); } } }finally{ if(ok.size){ msgs(); await done(ok); } } },b);
  if($('#d1')) $('#d1').onclick=e=>each(e.currentTarget,all,DB.del); if($('#d2')) $('#d2').onclick=e=>each(e.currentTarget,l,DB.hide); }
async function storage1(){ let n=0,b=0; try{ const c=await caches.open(MC); for(const k of await c.keys()){ n++; b+=(await (await c.match(k)).blob()).size; } }catch{}
  sheet(`<h2>الصور المحفوظة بالتطبيق</h2><p>${n?`${n} ملف، ${size(b)}. محفوظة حتى تفتح بدون نت.`:'ماكو صور محفوظة هسه.'}</p>${n?'<p>مسحها يفرّغ مساحة بهاتفك فقط، وتبقى بالمحادثات وتتحمل من جديد وقت تفتحها.</p>':''}<div class="go"><button class="ghost" id="no">إغلاق</button>${n?'<button class="primary" id="ya">مسح من الهاتف</button>':''}</div>`); $('#no').onclick=()=>dlg.close(); if($('#ya')) $('#ya').onclick=async()=>{ await caches.delete(MC).catch(()=>{}); mem1.clear(); dlg.close(); toast('انمسحت من الهاتف'); }; }
let updating=false;
async function updateNow(){ if(updating) return; if(navigator.onLine===false) return toast('ماكو اتصال بالإنترنت، حاول مرة ثانية'); updating=true; const b=$('[data-a=update]'); b?.classList.add('spin'); toast('جاري البحث عن تحديث…');
  try{ const r=await navigator.serviceWorker?.getRegistration(); if(!r) return location.reload(); await r.update(); if(r.installing||r.waiting||fresh){ forced=true; toast('وصلت نسخة جديدة، جاري التحديث…'); if(fresh) return location.reload(); setTimeout(()=>location.reload(),2e4); return; } if(ADMIN){ if(!over) await reload(); } else await sync(); toast('عندك آخر نسخة، والمحادثات محدّثة'); }
  catch(e){ console.info(e); toast('الشبكة ضعيفة، حاول مرة ثانية'); } finally{ if(!forced){ updating=false; b?.classList.remove('spin'); } } }

// ---------- choosing several messages ----------
let sel1=null;
const canSel=m=>m&&!m.pending&&!m.failed&&!m.deleted_at&&m.kind!=='call', picked=()=>rows.filter(m=>sel1?.has(m.id)&&canSel(m));
function startSel(id){ if(!cur) return; sel1=new Set(id?[id]:[]); editing=reply=null; ctx(); $('#cp').hidden=true; const b=document.createElement('div'); b.id='sb'; b.className='comp'; $('#cp').after(b); paintSel(); }
function stopSel(){ if(!sel1) return; sel1=null; $('#sb')?.remove(); $('#ms')?.classList.remove('sel'); $$('.b.on').forEach(e=>e.classList.remove('on')); const f=$('#cp'); if(f) f.hidden=false; }
function toggleSel(k){ if(!canSel(rows.find(m=>m.id===k))) return; sel1.has(k)?sel1.delete(k):sel1.add(k); paintSel(); }
function paintSel(){ const box=$('#ms'); if(!box) return; box.classList.add('sel'); $$('.b',box).forEach(e=>e.classList.toggle('on',sel1.has(e.dataset.k))); const n=picked().length, b=$('#sb'); if(!b) return; const q=(i,t,f)=>`<button class="qb" data-s="${f}" ${n?'':'disabled'}>${ic(i)}<span>${t}</span></button>`;
  b.innerHTML=`<button class="ic" data-s="x" aria-label="إلغاء التحديد">${ic('x')}</button><b style="align-self:center">${n||'اختر'}</b>${q('fwd','توجيه','fwd')}${q('copy','نسخ','copy')}${q('bin','حذف','del')}`;
  const go={x:stopSel,fwd(){ const l=picked().filter(m=>m.kind!=='poll'); l.length?forward(l):toast('التصويت ما يتوجه'); },copy(){ const t=picked().map(m=>m.body).filter(Boolean).join('\n'); t?navigator.clipboard.writeText(t).then(()=>{ toast('انتسخت'); stopSel(); },()=>toast('ما كدر ينسخ')):toast('ماكو نص بالمحدد'); },del(){ deleteMany(picked()); }}; $$('[data-s]',b).forEach(e=>e.onclick=ev=>{ ev.stopPropagation(); go[e.dataset.s](); }); }

// ---------- how a chat looks: colour, background, text size. Kept on this device, for one chat or for all ----------
const LOOK={ rose:['رمان','#7a1f3d','#f8dbe2','#6b2039','#efe1e5','#120a0d'], sea:['نهر','#0f5c86','#cfe8f7','#134a69','#dfeaf0','#081218'], palm:['نخيل','#1f6b4a','#d3f0dc','#1b4d38','#e2ece3','#08120d'], sand:['رمل','#8a5a1c','#fae3bd','#5f4113','#f1e8d8','#140f07'], iris:['سوسن','#5b3f9e','#e4dbfa','#43307a','#e8e4f2','#0e0a17'], coal:['فحم','#33383d','#dde2e6','#3b4248','#e6e8ea','#0d0f10'] };
const PAT={stars:'نجوم',dots:'نقاط',wave:'أمواج',none:'سادة'}, SZ={s:['صغير',15],m:['وسط',16],l:['كبير',19],x:['أكبر',22]};
const looks=()=>{ try{ return JSON.parse(localStorage.getItem('wasl-look'))||{}; }catch{ return {}; } }, lookOf=id=>({c:'rose',p:'stars',z:'m',...looks().all,...looks()[id]});
const patURL=(p,c)=>{ const k=c.replace('#','%23'), S1=(w,h,d,f)=>`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' ${f?`fill='${k}' fill-opacity='.14'`:`fill='none' stroke='${k}' stroke-opacity='.15' stroke-width='1.4'`}%3E${d}%3C/svg%3E")`; return p==='none'?'none':p==='dots'?S1(26,26,"%3Ccircle cx='6' cy='6' r='2'/%3E%3Ccircle cx='19' cy='19' r='2'/%3E",1):p==='wave'?S1(80,28,"%3Cpath d='M0 8q20-14 40 0t40 0M0 22q20-14 40 0t40 0'/%3E"):S1(92,92,"%3Cpath d='M46 20l7.600 7.600h10.800v10.800L72 46l-7.600 7.600v10.800H53.600L46 72l-7.600-7.600H27.600V53.600L20 46l7.600-7.600V27.600h10.800zM0 20l7.600 7.600h10.800M92 20l-7.600 7.600H73.600M0 72l7.600-7.600h10.800M92 72l-7.600-7.600H73.600M20 0l7.600 7.600v10.800M72 0l-7.600 7.600v10.800M20 92l7.600-7.600V73.600M72 92l-7.600-7.600V73.600'/%3E"); };
let bgURL=null;
async function applyLook(id){ const m=$('#main'); if(!m||ADMIN||!cur) return; if(id==='all') id=cur; const l=lookOf(id), t=LOOK[l.c]||LOOK.rose, st=m.style; st.setProperty('--brand',t[1]); st.setProperty('--mine',`light-dark(${t[2]},${t[3]})`); st.setProperty('--wall',`light-dark(${t[4]},${t[5]})`); st.setProperty('--link',`light-dark(${t[1]},color-mix(in srgb,${t[1]} 35%,#fff))`); st.setProperty('--fs',(SZ[l.z]||SZ.m)[1]+'px');
  st.backgroundSize=''; st.backgroundImage=patURL(l.p,t[1]); if(l.p==='photo'){ const b=await KV.get('bg:'+l.b); if((cur||over)!==id||!b){ if(!b) st.backgroundImage=patURL('stars',t[1]); return; } if(bgURL) URL.revokeObjectURL(bgURL); bgURL=URL.createObjectURL(b); st.backgroundImage=`url("${bgURL}")`; st.backgroundSize='cover'; st.backgroundPosition='center'; } }
function lookSheet(id){ const every=id==='all', l=lookOf(id), save=(o,all)=>{ const a=looks(); if(all||every) a.all=o, Object.keys(a).forEach(k=>k!=='all'&&delete a[k]); else a[id]=o; try{ localStorage.setItem('wasl-look',JSON.stringify(a)); }catch{} applyLook(id); };
  sheet(`<h2>شكل المحادثة</h2><p class="lk">اللون</p><div class="sws">${Object.entries(LOOK).map(([k,t])=>`<button data-c1="${k}" class="${k===l.c?'on':''}"><i style="background:${t[1]}"></i>${t[0]}</button>`).join('')}</div><p class="lk">الخلفية</p><div class="sws">${Object.entries(PAT).map(([k,t])=>`<button data-p1="${k}" class="${k===l.p?'on':''}"><i class="pt" style='background-image:${patURL(k,'#7a1f3d').replace(/'/g,'&#39;').replace('.14','.7').replace('.15','.7')}'></i>${t}</button>`).join('')}<button id="ph" class="${l.p==='photo'?'on':''}"><i class="pt">${ic('img')}</i>صورتي</button></div><input type="file" id="phf" accept="image/*" hidden><p class="lk">حجم الخط</p><div class="sws">${Object.entries(SZ).map(([k,t])=>`<button data-z1="${k}" class="${k===l.z?'on':''}"><i class="pt" style="font-size:${t[1]}px">أبج</i>${t[0]}</button>`).join('')}</div><div class="go"><button class="ghost" id="la"${every?' hidden':''}>طبّق على كل المحادثات</button><button class="primary" id="lo">تم</button></div>`);
  const pick=(a,k)=>$$(`[data-${a}]`,dlg).forEach(b=>b.onclick=()=>{ l[k]=b.dataset[a]; save(l); mark(); }), mark=()=>{ for(const [a,k] of [['c1','c'],['p1','p'],['z1','z']]) $$(`[data-${a}]`,dlg).forEach(b=>b.classList.toggle('on',b.dataset[a]===l[k])); $('#ph').classList.toggle('on',l.p==='photo'); }; pick('c1','c'); pick('p1','p'); pick('z1','z');
  $('#ph').onclick=()=>$('#phf').click(); $('#phf').onchange=async e=>{ const f=e.target.files[0]; if(!f) return; l.b=crypto.randomUUID(); await KV.set('bg:'+l.b,await shrink(f,1100)); l.p='photo'; save(l); mark(); }; $('#lo').onclick=()=>dlg.close(); $('#la').onclick=()=>{ save(l,true); toast('تطبّق على كل المحادثات'); }; }

// ---------- side: chats, people, my account ----------
let sideV='chats', inArch=false;
const SIDE_T=()=>inArch?'الأرشيف':{chats:'المحادثات',people:'الأشخاص',me:'حسابي'}[sideV], isNarrow=()=>matchMedia('(max-width:719px)').matches;
const contacts=()=>S.profiles.filter(p=>p.known&&p.id!==S.meId);
function goSide(v,keepArch){ sideV=v; if(!keepArch) inArch=false; q=''; drawSide(); setNet(netS); }
function drawTop(){ const h=$('#tp'); if(!h) return; const c=(a,i,t,x='')=>`<button class="rb ${x}" data-a="${a}" aria-label="${t}">${ic(i)}</button>`;
  h.innerHTML=`${inArch?c('unarch','back','رجوع'):c('new','pen','محادثة جديدة','fill')}<h1 id="nt">${SIDE_T()}</h1>${c('update','sync','تحديث البرنامج')}`; if(netS!=='ok') setNet(netS); }
function drawSide(){ const v=$('#vw'); if(!v) return; drawTop(); tabs2(true);
  if(sideV==='chats'){ v.innerHTML=`<div class="list" id="list"></div>`; const pre=document.createElement('div'); pre.className='pre'; pre.innerHTML=`<label class="srch">${ic('find')}<input id="q" type="search" placeholder="بحث" aria-label="ابحث بمحادثاتك" value="${esc(q)}"></label><div class="now" id="now"></div>${inArch?'':`<div class="chips">${Object.entries(FILT).filter(([k])=>isAdm()||k==='all'||k==='unread').map(([k,t])=>`<button data-f="${k}" class="${k===filter?'on':''}">${t}</button>`).join('')}</div>`}`; v.prepend(pre); bindList(); return; }
  if(sideV==='people'){ const l=contacts(); v.innerHTML=`<button class="act addp" data-a="new">${ic('plus')}إضافة شخص باليوزر</button>${l.map(p=>`<button class="row cr" data-user="${esc(p.id)}">${av(p,'',online(p))}<span class="t"><b>${esc(p.name)}</b><span>${esc(seen(p))}</span></span></button>`).join('')||'<div class="empty"><p>ماكو أشخاص بعد.<br>أضف أي شخص بكتابة يوزره الصحيح.</p></div>'}`; media(v); return; }
  const m=me(), dark=document.documentElement.dataset.theme?document.documentElement.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches, box=(...a)=>`<div class="set">${a.filter(Boolean).join('')}</div>`;
  v.innerHTML=`<div class="mine">${av(m,'l')}<h2>${esc(m.name)}</h2><p class="num">@${esc(m.username)}</p>${m.bio?`<p>${esc(m.bio)}</p>`:''}</div>`+box(act('edit','edit','تعديل الاسم والصورة'),act('saved','save','الرسائل المحفوظة'),act('sch','wait','الرسائل المجدولة'))+box(window.Notification&&!pushOn&&act('bell','bell','تفعيل الإشعارات'),act('theme','eye',dark?'الوضع الفاتح':'الوضع الداكن'),act('look','brush','شكل كل المحادثات'))+box(act('lite','down',lite()?'إيقاف توفير البيانات':'توفير البيانات'),act('store','img','الصور المحفوظة بالتطبيق'),act('update','sync','تحديث البرنامج'),act('bl','ban','المحظورون عندي'))+box(act('out','out','خروج','danger'));
  const go={edit:editMe,saved:()=>run(async()=>{ const id=await DB.startDirect(S.meId); S=await DB.load(); openChat(id); }),sch:scheduledList,bell:()=>run(enablePush).then(()=>sideV==='me'&&drawSide()),theme(){ setTheme(dark?'light':'dark'); drawSide(); },look(){ lookSheet('all'); },lite(){ setLite(!lite()); drawSide(); },store:storage1,update:updateNow,bl:blockedList,out(){ ask('خروج من الحساب؟',(out.length?'عندك رسائل بعدها ما انرسلت وراح تنحذف. ':'')+'تحتاج اليوزر وكلمة السر حتى ترجع.','خروج',leave); }};
  $$('[data-do]',v).forEach(b=>b.onclick=()=>go[b.dataset.do]()); media(v); }
let tabSig=''; function tabs2(force){ const n=$('#tn'); if(!n) return; const u=S.chats.reduce((a,c)=>a+(mem(c.id)?.archived||mem(c.id)?.muted?0:prev(c.id).unread||0),0), sg=sideV+u+(me()?.avatar_path||''); if(!force&&sg===tabSig) return; tabSig=sg;
  n.innerHTML=[['people','users','الأشخاص'],['chats','chat','المحادثات'],['profile','me','حسابي']].map(([a,i,t])=>`<button data-a="${a}" class="${(a==='profile'?'me':a)===sideV?'on':''}">${a==='profile'&&me()?.avatar_path?av(me(),'t'):ic(i)}<span>${t}</span>${a==='chats'&&u?`<i class="bdg">${u>99?'99+':u}</i>`:''}</button>`).join(''); media(n); }
let nowSig=''; function nowOn(){ const e=$('#now'); if(!e) return; const l=inArch||q?[]:contacts().filter(online).slice(0,12), sg=l.map(p=>p.id+p.name+p.avatar_path).join(); if(sg===nowSig&&e.children.length===l.length) return; nowSig=sg; e.innerHTML=l.map(p=>`<button data-user="${esc(p.id)}" aria-label="${esc(p.name)} متصل الآن">${av(p)}<span>${esc(p.name)}</span></button>`).join(''); media(e); }
