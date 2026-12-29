// Polls, location, pins, auto-delete, scheduling, gallery, push notifications and calls.
const canPin=c=>!!c&&!over&&(c.kind==='direct'||isAdm()||(!c.official&&mem(c.id)?.role==='owner'));
const TTL=[[null,'متوقف'],[3600,'بعد ساعة'],[86400,'بعد يوم'],[604800,'بعد أسبوع'],[2592000,'بعد شهر']], ttlName=s=>TTL.find(t=>t[0]===(s??null))?.[1]||'مفعّل';
function ttlMenu(c){ menu('<h2>الحذف التلقائي</h2><p>الرسائل الجديدة تنحذف عند الجميع بعد هذه المدة.</p>'+TTL.map(([v,n])=>act('t'+v,v===(c.ttl_seconds??null)?'one':'wait',n)).join(''),Object.fromEntries(TTL.map(([v])=>['t'+v,()=>run(async()=>{ await DB.ttl(c.id,v); c.ttl_seconds=v; toast('الحذف التلقائي: '+ttlName(v)); })]))); }

let pinRow={};
async function pinbar(){ const e=$('#pb'); if(!e) return; const id=over?null:chat(cur)?.pinned_message; if(!id){ e.innerHTML=''; return; }
  let m=rows.find(r=>r.id===id)||(pinRow.id===id?pinRow:null); if(!m) try{ m=await DB.one(id); }catch{} if(!m||m.deleted_at||chat(cur)?.pinned_message!==id){ e.innerHTML=''; return; } pinRow=m;
  e.innerHTML=`<button class="pinb" data-a="unpin">${ic('pin')}<span><b>رسالة مثبتة</b>${esc(gist(m))}</span></button>`; }

function attach(){ const poll=S.settings.allow_polls, md=S.settings.allow_media;
  menu((md?act('file','img','صور وفيديو وملفات')+act('cam','cam','التقاط بالكاميرا'):'')+(poll?act('poll','poll','تصويت'):'')+act('geo','geo','موقعي الحالي')+act('sch','wait','جدولة رسالة'),{
    file(){ $('#pick').removeAttribute('capture'); $('#pick').accept=''; $('#pick').click(); },
    cam(){ $('#pick').accept='image/*'; $('#pick').setAttribute('capture','environment'); $('#pick').click(); },
    poll(){ form('تصويت جديد',`<label>السؤال<input name="qq" maxlength="300" required></label><label>الخيارات (كل خيار بسطر، من 2 إلى 10)<textarea name="oo" rows="5" required></textarea></label>`,'نشر',async e=>{ const o=[...new Set(e.oo.value.split('\n').map(x=>x.trim().slice(0,100)).filter(Boolean))].slice(0,10); if(o.length<2) throw new Error('two_options'); push({kind:'poll',body:e.qq.value.trim(),meta:{options:o},poll_votes:[]}); }); },
    geo(){ toast('جاري تحديد الموقع…'); const to=cur; navigator.geolocation?.getCurrentPosition(p=>cur===to&&push({kind:'location',meta:{lat:+p.coords.latitude.toFixed(6),lng:+p.coords.longitude.toFixed(6)}}),()=>toast('اسمح للتطبيق باستخدام الموقع'),{enableHighAccuracy:true,timeout:15000}); },
    sch(){ const d=new Date(Date.now()+36e5), iso=new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16), id=cur; form('جدولة رسالة',`<label>الرسالة<textarea name="b" rows="3" maxlength="4000" required>${esc($('#txt').value)}</textarea></label><label>وقت الإرسال<input name="d" type="datetime-local" value="${iso}" required></label>`,'جدولة',async e=>{ const t=new Date(e.d.value); if(!(t>new Date())) throw new Error('past'); await DB.schedule(id,e.b.value.trim(),t.toISOString()); if($('#txt')){ $('#txt').value=''; grow(); } toast('انجدولت الرسالة'); }); }
  }); }
ERR.two_options='اكتب خيارين مختلفين على الأقل'; ERR.past='اختر وقت بالمستقبل';
async function castVote(id,o){ const m=rows.find(r=>r.id===id); if(!m||over||m.pending) return; const old=m.poll_votes||[], same=old.find(v=>v.user_id===S.meId)?.option===o; m.poll_votes=old.filter(v=>v.user_id!==S.meId); if(!same) m.poll_votes.push({user_id:S.meId,option:o}); msgs(); if(await run(()=>DB.vote(id,same?null:o).then(()=>1))===false){ m.poll_votes=old; msgs(); } }
function voters(id){ const m=rows.find(r=>r.id===id); if(m) sheet(`<h2>${esc(m.body)}</h2>`+m.meta.options.map((o,i)=>{ const v=(m.poll_votes||[]).filter(x=>x.option===i); return `<div class="head">${esc(o)}: ${v.length}</div><p class="pad">${v.map(x=>esc(who(x.user_id).name)).join('، ')||'ماكو'}</p>`; }).join('')); }

async function gallery(id){ await run(async()=>{ const l=await DB.gallery(id), im=l.filter(m=>m.kind!=='file'), fl=l.filter(m=>m.kind==='file'), pick=new Set(); let sel=false; const again=()=>gallery(id);
  sheet(`<div class="gh"><h2>الصور والملفات</h2>${l.length?'<button class="ghost" id="gsel">تحديد</button>':''}</div>${l.length?'':'<p class="empty">ماكو ملفات بعد</p>'}<div class="gal">${im.map(m=>`<button data-gm="${esc(m.id)}" aria-label="${m.kind==='image'?'صورة':'فيديو'}">${m.kind==='image'?`<img data-src="${esc(m.file_path)}" alt="" loading="lazy">`:`<video data-src="${esc(m.file_path)}" preload="metadata" muted playsinline></video>`}</button>`).join('')}</div>${fl.map(m=>`<button class="act" data-gm="${esc(m.id)}">${ic('file')}<span>${esc(m.file_name)}<br><small>${size(m.file_size)}</small></span></button>`).join('')}<div class="gbar" hidden><button class="primary" id="gsave">حفظ</button><button class="ghost danger" id="gdel">حذف</button></div>`);
  const show=()=>{ $('#gsel').textContent=sel?(pick.size===l.length?'إلغاء':'تحديد الكل'):'تحديد'; $('.gbar',dlg).hidden=!pick.size; $('#gsave').textContent=`حفظ (${pick.size})`; $('#gdel').textContent=`حذف (${pick.size})`; $$('[data-gm]',dlg).forEach(b=>{ b.classList.toggle('pk',pick.has(b.dataset.gm)); b.setAttribute('aria-pressed',pick.has(b.dataset.gm)); }); }, list1=()=>l.filter(m=>pick.has(m.id));
  if($('#gsel')) $('#gsel').onclick=()=>{ if(!sel) sel=true; else if(pick.size===l.length){ sel=false; pick.clear(); } else l.forEach(m=>pick.add(m.id)); show(); };
  $('#gsave').onclick=e=>run(()=>saveFiles(list1()),e.currentTarget); $('#gdel').onclick=()=>deleteMany(list1(),again);
  $$('[data-gm]',dlg).forEach(b=>b.onclick=()=>{ const m=l.find(m=>m.id===b.dataset.gm); if(!sel) return openFile(m,again); pick.has(m.id)?pick.delete(m.id):pick.add(m.id); show(); }); }); }
async function scheduledList(){ await run(async()=>{ const l=await DB.scheduled(); sheet(`<h2>الرسائل المجدولة</h2>${l.map(m=>`<div class="row"><span class="t"><b>${esc(m.body)}</b><span>${chat(m.chat_id)?esc(title(chat(m.chat_id))):''} · ${dt.format(new Date(m.send_at))} ${tm.format(new Date(m.send_at))}</span></span><button class="ic danger" data-us="${esc(m.id)}" aria-label="إلغاء">${ic('bin')}</button></div>`).join('')||'<p class="empty">ماكو رسائل مجدولة</p>'}`); $$('[data-us]',dlg).forEach(b=>b.onclick=()=>run(async()=>{ await DB.unschedule(b.dataset.us); scheduledList(); },b)); }); }
function blockedList(){ const l=S.blocks.map(who); sheet(`<h2>المحظورون عندي</h2>${l.map(p=>`<div class="row">${av(p,'s')}<span class="t"><b>${esc(p.name)}</b></span><button class="ghost" data-ub="${esc(p.id)}">رفع الحظر</button></div>`).join('')||'<p class="empty">ما حاظر أحد</p>'}`); $$('[data-ub]',dlg).forEach(b=>b.onclick=()=>run(async()=>{ await DB.block(b.dataset.ub,false); S=await DB.load(); blockedList(); },b)); }

// ---------- push ----------
const reg=async()=>{ if(!('serviceWorker' in navigator)||!('PushManager' in window)) return null; return navigator.serviceWorker.ready; };
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const saveSub=s=>DB.savePush(s.endpoint,b64(s.getKey('p256dh')),b64(s.getKey('auth')));
let vkey=null; const pushKey1=()=>vkey||(vkey=DB.pushKey().catch(e=>{ vkey=null; throw e; })), noBell=v=>{ try{ if(v===undefined) return localStorage.getItem('wasl-nobell')==='1'; v?localStorage.setItem('wasl-nobell','1'):localStorage.removeItem('wasl-nobell'); }catch{ return false; } };
async function subPush(){ const key=await pushKey1(), r=await reg(), raw=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)); const s=await r.pushManager.getSubscription()||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:raw}); await saveSub(s); pushOn=true; noBell(false); }
// what the bell shows: on, off (one tap turns it on), denied in the phone's settings, needs installing first, or not supported
const bellState=()=>{ if(!('Notification' in window)||!('PushManager' in window)) return /iPhone|iPad/.test(navigator.userAgent)?'install':'none'; return Notification.permission==='denied'?'denied':pushOn?'on':'off'; };
let bellHid=false; const bellBar=()=>{ const s=bellState(); if(bellHid||noBell()||['on','none'].includes(s)||(s==='off'&&!pushSeen)) return ''; return `<div class="nb" id="nb">${ic('bell')}<span><b>${s==='denied'?'الإشعارات مقفولة بهاتفك':'فعّل الإشعارات'}</b><small>${s==='denied'?'افتحها من إعدادات الهاتف لهذا التطبيق':s==='install'?'ثبّت التطبيق على الشاشة الرئيسية أول':'حتى توصلك الرسائل والمكالمات'}</small></span>${s==='off'?'<button class="primary" data-a="bell">تفعيل</button>':''}<button class="ic" data-a="nobell" aria-label="إخفاء">${ic('x')}</button></div>`; };
const drawBell=()=>{ if(!S||ADMIN) return; if($('#tp')) drawTop(); const e=$('#nbx'); if(e) e.innerHTML=bellBar(); };
let pushSeen=false;
function bellTap(){ const s=bellState(); if(s==='on') return ask('إيقاف الإشعارات؟','ما توصلك الرسائل والمكالمات والتطبيق مسدود.','إيقاف',async()=>{ await dropPush(); noBell(true); drawBell(); }); return run(enablePush).then(drawBell); }
async function checkPush(){ relays(); try{ if('Notification' in window&&Notification.permission==='granted'&&'PushManager' in window&&!noBell()) await subPush(); else if('PushManager' in window) pushKey1().catch(()=>{}); }catch(e){ console.warn(e); } pushSeen=true; drawBell(); }
async function enablePush(){
  if(!('PushManager' in window)||!('Notification' in window)) return toast(/iPhone|iPad/.test(navigator.userAgent)?'بالآيفون: ثبّت التطبيق على الشاشة الرئيسية أولاً، وبعدها فعّل الإشعارات من داخله':'هذا المتصفح ما يدعم الإشعارات');
  if(await Notification.requestPermission()!=='granted') return toast('الإشعارات مرفوضة، اسمح بها من إعدادات الهاتف');
  await subPush(); toast('تفعّلت الإشعارات');
}
async function dropPush(){ try{ if(!pushOn) return; const s=await (await reg())?.pushManager.getSubscription(); if(s){ await DB.dropPush(s.endpoint); await s.unsubscribe(); } pushOn=false; }catch{} }
navigator.serviceWorker?.addEventListener('message',e=>{ if(e.data?.chat&&S&&chat(e.data.chat)) openChat(e.data.chat); });

// ---------- calls ----------
let call=null, tone=null;
const media1=v=>navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1},video:v?{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:24,max:30}}:false});
function beep(on){ if(tone){ clearInterval(tone.i); tone.c.close().catch(()=>{}); tone=null; navigator.vibrate?.(0); } if(!on) return; try{ const c=new AudioContext(), f=()=>{ [0,.25].forEach(d=>{ const o=c.createOscillator(),g=c.createGain(); o.frequency.value=on==='in'?660:430; g.gain.value=.09; o.connect(g).connect(c.destination); o.start(c.currentTime+d); o.stop(c.currentTime+d+.18); }); if(on==='in') navigator.vibrate?.([250,120,250]); }; f(); tone={c,i:setInterval(f,2200)}; }catch{} }
function callUI(state){ let e=$('#call'); if(!e){ e=document.createElement('div'); e.id='call'; document.body.append(e); } if(dlg.open) dlg.close(); const p=call.peer, b=(a,i,t,c='')=>`<button class="cb ${c}" data-c="${a}" aria-label="${t}">${ic(i)}<small>${t}</small></button>`;
  e.className=(call.video?'vid':'')+(call.t0?' live':'')+(call.mini?' mini':''); if(!$('#cstate',e)) e.innerHTML=`<audio id="ra" autoplay></audio><video id="rv" autoplay playsinline muted></video><video id="lv" autoplay playsinline muted></video><div class="ci">${av(p,'l')}<h2>${esc(p.name)}</h2><p id="cstate" role="status"></p></div><div class="cbs"></div>`;
  $('#cstate',e).textContent=state; $('.cbs',e).innerHTML=call.incoming&&!call.on?b('no','phone','رفض','r')+b('yes',call.video?'cam':'phone','رد','g'):b('mute',call.muted?'mute':'mic',call.muted?'إلغاء الكتم':'كتم المايك',call.muted?'off':'')+b('spk',call.spk?'spk':'ear',call.spk?'مكبر الصوت':'سماعة الأذن',call.spk?'':'off')+b('min','down','تصغير')+(call.video?b('camoff','cam',call.camOff?'تشغيل الكاميرا':'إيقاف الكاميرا',call.camOff?'off':'')+b('flip','flip','تبديل الكاميرا'):'')+b('hang','phone','إنهاء','r');
  $('#lv',e).hidden=!call.stream; if(call.stream) $('#lv',e).srcObject=call.stream; if(call.remote){ $('#rv',e).srcObject=call.remote; $('#ra',e).srcObject=call.remote; } route();
  $('.ci',e).onclick=()=>{ if(call.mini){ call.mini=false; e.classList.remove('mini'); } }; $$('[data-c]',e).forEach(x=>x.onclick=ev=>{ ev.stopPropagation(); CA[x.dataset.c](); }); media(e); }
function route(){ const a=$('#ra'); if(!a||!call) return; a.volume=call.spk?1:0.8; if(call.sink!==call.spk){ call.sink=call.spk; try{ if(a.setSinkId&&navigator.mediaDevices?.enumerateDevices){ navigator.mediaDevices.enumerateDevices().then(ds=>{ const sp=ds.find(d=>d.kind==='audiooutput'&&/speaker/i.test(d.label)), ep=ds.find(d=>d.kind==='audiooutput'&&/(earpiece|receiver|handset)/i.test(d.label)); const id=call.spk?(sp?.deviceId):(ep?.deviceId||'communications'); if(id) a.setSinkId(id).catch(()=>{}); }).catch(()=>{}); } }catch{} } a.play?.().catch(()=>{}); }
const CA={ no:()=>hangup(), hang:()=>hangup(), yes:accept, min(){ call.mini=true; $('#call').classList.add('mini'); }, spk(){ call.spk=!call.spk; callUI($('#cstate').textContent); toast(call.spk?'مكبر الصوت':'سماعة الأذن'); },
  mute(){ call.muted=!call.muted; call.stream?.getAudioTracks().forEach(t=>t.enabled=!call.muted); callUI($('#cstate').textContent); },
  camoff(){ call.camOff=!call.camOff; call.stream?.getVideoTracks().forEach(t=>t.enabled=!call.camOff); callUI($('#cstate').textContent); },
  async flip(){ await run(async()=>{ call.face=call.face==='environment'?'user':'environment'; const old=call.stream.getVideoTracks()[0]; old?.stop(); const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:call.face}}), t=s.getVideoTracks()[0]; if(old) call.stream.removeTrack(old); call.stream.addTrack(t); t.enabled=!call.camOff; call.pc?.getSenders().find(x=>x.track?.kind==='video'||x.track===old)?.replaceTrack(t); $('#lv').srcObject=call.stream; }); } };
// The server hands out short-lived relay keys. They are fetched early, so a call never waits for them.
let relay=null, relayP=null;
function relays(){ if(relay&&relay.till>Date.now()) return Promise.resolve(relay.list); return relayP||(relayP=(async()=>{ try{ const l=await DB.relay(); if(l?.length) relay={list:l,till:Date.now()+6*36e5}; return l||[]; }catch(e){ console.warn('relay',e); return []; }finally{ relayP=null; } })()); }
const relaysSoon=()=>Promise.race([relays(),new Promise(r=>setTimeout(()=>r([]),2500))]);
const same=(c,s)=>{ c.state=s; if(call===c) callUI(s); };
async function startCall(video){ if(call) return; if(navigator.onLine===false) return toast('ماكو اتصال بالإنترنت، حاول مرة ثانية'); const p=peer(chat(cur)), room=cur, c=call={peer:p,video,out:true,ice:[],mine:[],ver:0,spk:video}; callUI('جاري الاتصال…'); const rl=relaysSoon();
  try{ c.stream=await media1(video); }catch{ toast(video?'اسمح للتطبيق بالكاميرا والمايكروفون':ERR.mic); return shut(); }
  if(call!==c){ c.stream.getTracks().forEach(t=>t.stop()); return; }
  try{ const r=await DB.startCall(room,video); if(call!==c){ DB.endCall(r.id).catch(()=>{}); return; } c.id=r.id; }catch(e){ toast(say(e)); return shut(); }
  beep('out'); same(c,'يرن…'); c.sig=DB.signal(c.id,m=>onSig(c,m),()=>{}); c.t=setTimeout(()=>{ if(call===c&&!c.on){ toast('ما رد'); hangup(); } },45e3); watch(c);
  // the offer is prepared while it rings, so sound starts right after the answer
  c.relays=await rl; if(call!==c) return; try{ peerConn(c); await offer(c); }catch(e){ console.warn('call',e); } }
function ring(r){ if(call){ if(call.id!==r.id) DB.endCall(r.id).catch(()=>{}); return; } const c=call={id:r.id,peer:who(r.caller),video:r.video,incoming:true,ice:[],mine:[],ver:0,spk:r.video}; beep('in'); callUI(r.video?'مكالمة فيديو واردة':'مكالمة واردة'); c.t=setTimeout(()=>{ if(call===c&&!c.on) shut(); },45e3-Math.max(0,Date.now()-new Date(r.created_at)));
  c.rl=relaysSoon(); c.sig=DB.signal(c.id,m=>onSig(c,m),()=>{ c.up=true; ready(c); }); watch(c); }
async function accept(){ const c=call; if(!c||c.on) return; c.on=true; beep(); clearTimeout(c.t); same(c,'جاري الربط…'); const ans=DB.answerCall(c.id).then(()=>null,e=>e);
  try{ c.stream=await media1(c.video); }catch{ toast(c.video?'اسمح للتطبيق بالكاميرا والمايكروفون':ERR.mic); return hangup(); }
  if(call!==c){ c.stream.getTracks().forEach(t=>t.stop()); return; }
  const er=await ans; if(call!==c) return; if(er){ toast(say(er)); return shut(); }
  c.relays=await c.rl; if(call!==c) return; c.go=true; same(c,'جاري الربط…'); ready(c); limit(c); }
// Repeated until the call is connected, so a lost message only costs one second.
const ready=c=>{ if(call!==c||!c.go||!c.up) return; const hi=()=>{ if(call!==c||c.incoming&&live1(c)) return; const a=c.pc?.localDescription; c.sig.send({k:'ready',l:c.mine,n:c.ver,...(a?.type==='answer'?{a:a.toJSON()}:{})}); }; hi(); clearInterval(c.r); c.r=setInterval(hi,1100); };
const live1=c=>c.pc?.connectionState?c.pc.connectionState==='connected':['connected','completed'].includes(c.pc?.iceConnectionState);
const limit=c=>{ clearTimeout(c.w); c.w=setTimeout(()=>{ if(call===c&&!c.t0){ toast('تعذر ربط المكالمة، الشبكة تمنع الاتصال المباشر'); hangup(); } },35e3); };
// If the "ended" event is lost, the screen still closes by itself.
function watch(c){ c.s=setInterval(async()=>{ if(call!==c) return clearInterval(c.s); try{ const st=await DB.callState(c.id); if(call===c&&st&&['ended','declined','missed'].includes(st)) callEvent('UPDATE',{id:c.id,status:st}); }catch{} },5e3); }
const tune=s=>s.replace(/a=rtpmap:(\d+) opus\/48000\/2\r\n/i,(l,p)=>{ const f=new RegExp(`a=fmtp:${p} [^\\r\\n]*`), o='minptime=10;useinbandfec=1;maxaveragebitrate=40000;stereo=0;usedtx=0'; if(f.test(s)){ tune.p=p; tune.o=o; return l; } return l+`a=fmtp:${p} ${o}\r\n`; }).replace(/a=fmtp:(\d+) ([^\r\n]*)/g,(l,p)=>p===tune.p&&/useinbandfec|minptime/.test(l)?`a=fmtp:${p} ${tune.o}`:l);
const local=(pc,d)=>pc.setLocalDescription({type:d.type,sdp:tune(d.sdp)}).catch(()=>pc.setLocalDescription(d));
async function offer(c,restart){ const pc=c.pc; if(!pc||c.busy||pc.signalingState==='closed') return; c.busy=true; try{ if(pc.signalingState==='have-local-offer'){ if(!restart) return; await pc.setLocalDescription({type:'rollback'}); } const d=await pc.createOffer({iceRestart:!!restart}); c.mine=[]; c.ver++; await local(pc,d); if(restart) sendOffer(c); }finally{ c.busy=false; } }
const sendOffer=c=>c.pc?.localDescription?.type==='offer'&&c.sig.send({k:'offer',n:c.ver,d:c.pc.localDescription.toJSON(),l:c.mine});
const sendAnswer=c=>c.pc?.localDescription?.type==='answer'&&c.sig.send({k:'answer',n:c.ver,d:c.pc.localDescription.toJSON(),l:c.mine});
function sound(c){ const v=$('#rv'), a=$('#ra'); for(const e of [v,a]) if(e&&c.remote){ if(e.srcObject!==c.remote) e.srcObject=c.remote; e.play().catch(()=>{}); } }
function peerConn(c){ const st=S.settings, pc=c.pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']},...(c.relays||[]),...(st.turn_url?[{urls:st.turn_url.split(/[\s,]+/),username:st.turn_user,credential:st.turn_pass}]:(c.relays||[]).length?[]:[{urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turns:openrelay.metered.ca:443'],username:'openrelayproject',credential:'openrelayproject'}])],bundlePolicy:'max-bundle',iceCandidatePoolSize:2});
  c.stream.getTracks().forEach(t=>{ if(t.kind==='audio') t.contentHint='speech'; pc.addTrack(t,c.stream); }); pc.onicecandidate=e=>{ if(!e.candidate) return; const x=e.candidate.toJSON(); c.mine.push(x); if(c.on) c.sig.send({k:'ice',n:c.ver,c:x}); };
  pc.ontrack=e=>{ c.remote=e.streams[0]||c.remote||new MediaStream(); if(!e.streams[0]) c.remote.addTrack(e.track); if(call===c) sound(c); };
  pc.onconnectionstatechange=pc.oniceconnectionstatechange=()=>linkUp(c); return pc; }
function linkUp(c){ if(call!==c) return; const on=c.pc.connectionState?c.pc.connectionState==='connected':live1(c);
  if(on){ clearTimeout(c.w); clearTimeout(c.lost); clearTimeout(c.dead); c.lost=c.dead=0; c.weak=false; if(!c.t0){ c.t0=Date.now(); callUI('0:00'); c.k=setInterval(()=>{ const e=$('#cstate'); if(e) e.textContent=c.weak?'الشبكة ضعيفة، جاري إعادة الربط…':secs((Date.now()-c.t0)/1e3|0); },500); c.q=setInterval(()=>quality(c),2500); setTimeout(()=>quality(c),900); } sound(c); if(c.incoming) clearInterval(c.r); return; }
  if(['failed','disconnected'].includes(c.pc.connectionState)||['failed','disconnected'].includes(c.pc.iceConnectionState)){ if(c.t0) c.weak=true; if(!c.lost){ c.lost=setTimeout(()=>{ c.lost=0; rejoin(c); },c.pc.connectionState==='failed'?50:1800); } if(c.t0&&!c.dead) c.dead=setTimeout(()=>{ if(call===c){ toast('انقطع الاتصال'); hangup(); } },40e3); } }
// Network dropped or changed (Wi-Fi to mobile): look for a new path without ending the call.
function rejoin(c,force){ if(call!==c||!c.pc||live1(c)&&!force) return; if(c.out) offer(c,true).catch(e=>console.warn('call',e)); else c.sig.send({k:'restart'}); clearTimeout(c.lost); c.lost=setTimeout(()=>{ c.lost=0; rejoin(c); },5e3); }
addEventListener('online',()=>{ const c=call; if(c?.t0){ c.weak=!live1(c); rejoin(c); } });
async function onSig(c,m){ c.line=(c.line||Promise.resolve()).then(()=>sig1(c,m)).catch(e=>console.warn('call',e)); return c.line; }
async function sig1(c,m){ if(call!==c) return; const n=m.n??1;
  if(m.k==='bye'){ if(c.out&&!c.on) toast('رفض المكالمة'); return shut(); }
  if(m.k==='ready'&&c.out){ if(!c.on){ c.on=true; beep(); clearTimeout(c.t); same(c,'جاري الربط…'); limit(c); } if(!c.pc){ if(!c.relays) return; peerConn(c); await offer(c); } if(m.a&&n===c.ver&&c.pc.signalingState==='have-local-offer'){ await c.pc.setRemoteDescription(m.a); await flush(c); } if(c.pc.signalingState==='have-local-offer') sendOffer(c); else{ if(n===c.ver) await add(c,m.l,n); c.sig.send({k:'cand',n:c.ver,l:c.mine}); } }
  else if(m.k==='restart'&&c.out&&c.pc) await offer(c,true);
  else if(m.k==='offer'&&!c.out){ if(!c.go) return; if(n>c.ver||!c.pc){ const pc=c.pc||peerConn(c); await pc.setRemoteDescription(m.d); c.ver=n; c.mine=[]; await flush(c); const d=await pc.createAnswer(); await local(pc,d); } if(n===c.ver){ await add(c,m.l,n); sendAnswer(c); } }
  else if(m.k==='answer'&&c.pc&&n===c.ver){ if(c.pc.signalingState==='have-local-offer'){ await c.pc.setRemoteDescription(m.d); await flush(c); } await add(c,m.l,n); }
  else if(m.k==='ice') await add(c,[m.c],n); else if(m.k==='cand') await add(c,m.l,n); }
async function add(c,l,n){ if(!l) return; c.had=c.had||new Set(); for(const x of l){ const k=n+x.candidate; if(!x.candidate||c.had.has(k)) continue; c.had.add(k); c.ice.push([n,x]); } if(c.pc?.remoteDescription) await flush(c); }
const flush=async c=>{ const l=c.ice; c.ice=[]; for(const [n,x] of l){ if(n>c.ver||!c.pc.remoteDescription) c.ice.push([n,x]); else if(n===c.ver) await c.pc.addIceCandidate(x).catch(e=>console.warn('ice',e)); } };
// Voice comes first: on a weak network the picture shrinks before the sound is touched.
const LV=[[40e3,900e3,1,30],[32e3,400e3,1.5,24],[24e3,160e3,2.5,15],[16e3,70e3,4,8]];
async function quality(c){ if(call!==c||!c.pc||!c.t0) return; let rtt=0,lost=0,got=0,path='',pair; const st=await c.pc.getStats().catch(()=>null); if(!st||call!==c) return; if(c.weak&&live1(c)) c.weak=false; const m=new Map(); st.forEach(r=>m.set(r.id,r));
  m.forEach(r=>{ if(r.type==='transport'&&r.selectedCandidatePairId) pair=m.get(r.selectedCandidatePairId); if(r.type==='inbound-rtp'&&(r.kind||r.mediaType)==='audio'){ lost=r.packetsLost||0; got=r.packetsReceived||0; } if(r.type==='remote-inbound-rtp'&&(r.kind||r.mediaType)==='audio'){ rtt=Math.max(rtt,(r.roundTripTime||0)*1e3); c.out1=r.fractionLost||0; } });
  if(!pair) m.forEach(r=>{ if(r.type==='candidate-pair'&&r.nominated&&r.state==='succeeded') pair=r; }); if(pair){ rtt=Math.max(rtt,(pair.currentRoundTripTime||0)*1e3); path=[pair.localCandidateId,pair.remoteCandidateId].some(i=>m.get(i)?.candidateType==='relay')?'عبر السيرفر':'اتصال مباشر'; }
  const o=c.last||{lost,got}, dl=Math.max(0,lost-o.lost), dg=Math.max(0,got-o.got), loss=Math.max(dg+dl?dl/(dg+dl):0,c.out1||0); c.last={lost,got}; const bad=c.weak||loss>.12||rtt>900?3:loss>.05||rtt>500?2:loss>.02||rtt>280?1:0;
  c.good=bad<(c.lv||0)?(c.good||0)+1:0; const lv=bad>(c.lv||0)?bad:c.good>=3?(c.good=0,(c.lv||0)-1):(c.lv||0); if(lv!==c.lv){ c.lv=lv; await rate(c); }
  let e=$('#cnet'); if(!e&&$('.ci')){ e=document.createElement('p'); e.id='cnet'; $('.ci').append(e); } if(e){ e.dataset.q=bad; e.innerHTML=`<i></i><i></i><i></i><i></i><span>${['ممتاز','جيد','ضعيف','ضعيف جداً'][bad]}${path?' · '+path:''}</span>`; } }
async function rate(c){ const [a,v,k,fps]=LV[c.lv||0]; for(const s of c.pc?.getSenders()||[]){ if(!s.track) continue; const p=s.getParameters(); if(!p.encodings?.length) continue; const e=p.encodings[0]; if(s.track.kind==='audio'){ e.maxBitrate=a; e.priority='high'; e.networkPriority='high'; }else{ e.maxBitrate=v; e.scaleResolutionDownBy=k; e.maxFramerate=fps; p.degradationPreference='maintain-framerate'; } await s.setParameters(p).catch(()=>{}); } }
function callEvent(ev,n){ if(ev==='INSERT'){ if(n.callee===S.meId&&n.status==='ringing') ring(n); return; } if(!call||n.id!==call.id) return; if(['ended','declined','missed'].includes(n.status)){ if(call.out&&!call.on) toast(n.status==='declined'?'رفض المكالمة':'انتهت المكالمة'); shut(); } else if(n.status==='active'&&call.incoming&&!call.on) shut(); }
function hangup(){ const c=call; if(!c) return; try{ if(c.on||c.incoming) c.sig?.send({k:'bye'}); }catch{} const s=c.sig; c.sig=null; shut(); setTimeout(()=>s?.close(),1200); if(c.id) DB.endCall(c.id).catch(()=>setTimeout(()=>DB.endCall(c.id).catch(()=>{}),4e3)); }
function shut(){ const c=call; call=null; beep(); if(c){ [c.t,c.w,c.lost,c.dead].forEach(clearTimeout); [c.k,c.r,c.s,c.q].forEach(clearInterval); c.stream?.getTracks().forEach(t=>t.stop()); c.pc?.close(); c.sig?.close(); } $('#call')?.remove(); }
addEventListener('pagehide',()=>{ if(call) hangup(); });

// ---------- install screen ----------
{
const ua=navigator.userAgent, ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1), android=/Android/.test(ua), inApp=/FBAN|FBAV|FB_IAB|Instagram|Telegram|Snapchat|musical_ly|TikTok|Line\/|; wv\)/.test(ua);
const standalone=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
let skipped=false; try{ skipped=sessionStorage.getItem('wasl-skip')==='1'; }catch{}
const name=ADMIN?'إدارة وصل':'وصل', close=()=>$('#inst')?.remove();
const steps=a=>`<ol>${a.map(x=>`<li>${x}</li>`).join('')}</ol>`;
function screen(html){ let e=$('#inst'); if(!e){ e=document.createElement('div'); e.id='inst'; e.setAttribute('role','dialog'); e.setAttribute('aria-label','تثبيت التطبيق'); document.body.append(e); }
  e.innerHTML=`<div class="iw"><img src="icon-192.png" alt=""><h1>${name}</h1>${html}</div><button id="iskip">أكمل من المتصفح بدون تثبيت</button>`; $('#iskip').onclick=ev=>{ ev.stopPropagation(); try{ sessionStorage.setItem('wasl-skip','1'); }catch{} close(); }; return e; }
const done=()=>{ screen('<p>تم التثبيت. افتح التطبيق من الشاشة الرئيسية وسجّل دخولك منه.</p>').onclick=null; };
async function ask1(){ const a=installAsk; if(!a) return; installAsk=null; const b=$('#inst .primary'); if(b) b.disabled=true; try{ await a.prompt(); if((await a.userChoice).outcome==='accepted') return screen('<p>جاري التثبيت…</p>').onclick=null; }catch(e){ console.warn(e); } manual(); }
function oneTap(){ screen('<p>ثبّته على جهازك بلمسة وحدة</p><button class="primary">ثبّت التطبيق</button>').onclick=ask1; }
function manual(){ const dots='اضغط ⋮ بأعلى المتصفح'; const e=ios?screen('<p>ثبّته على الآيفون بثلاث خطوات</p>'+steps(['اضغط زر المشاركة <svg viewBox="0 0 24 24" aria-label="مشاركة"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg> (وإذا ما تشوفه، اضغط ⋯ أول)','اختر «إضافة إلى الشاشة الرئيسية»','اضغط «إضافة»، وافتح التطبيق من الشاشة'])):screen('<p>ثبّته على جهازك</p>'+steps([dots,'اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»','افتح التطبيق من الشاشة الرئيسية'])+'<p class="sm">إذا مثبّته من قبل، افتحه من الشاشة الرئيسية.</p>'); e.onclick=null; }
function outside(){ const u=location.host+location.pathname; screen(android?`<p>هذا المتصفح ما يثبّت التطبيقات. افتحه بكروم:</p><a class="primary" href="intent://${esc(u)}#Intent;scheme=https;package=com.android.chrome;end">افتح بكروم وثبّت</a>`:'<p>هذا المتصفح ما يثبّت التطبيقات</p>'+steps(['اضغط ⋯ واختر «فتح بالمتصفح» أو «Safari»','تطلعلك خطوات التثبيت هناك'])).onclick=null; }
window.installReady=()=>{ if(!standalone&&!skipped&&!inApp) oneTap(); };
addEventListener('appinstalled',done);
if(!standalone&&!skipped){ if(inApp) outside(); else if(ios) manual(); else if(installAsk) oneTap(); else if(android) setTimeout(()=>{ if(!installAsk&&!$('#inst')) manual(); },3500); }
}
