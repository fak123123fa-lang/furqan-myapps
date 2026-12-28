// kept early: the browser offers installation once, right after the page loads
let installAsk=null; addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); installAsk=e; window.installReady?.(); });
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const ADMIN=!!window.WASL_ADMIN;
const root=$('#root'), dlg=$('#dlg');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const I={
 back:'<path d="M9 5l7 7-7 7"/>',send:'<path d="M4 12L20 4l-5 16-3.5-6.5zM11.500 13.500L20 4"/>',clip:'<path d="M20 11l-8.500 8.500a5 5 0 0 1-7-7L13 4a3.400 3.400 0 0 1 4.800 4.800l-8.300 8.300a1.700 1.700 0 0 1-2.400-2.400L14.500 7.300"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
 more:'<path d="M12 5.500v.01M12 12v.01M12 18.500v.01" stroke-width="3"/>',plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',shield:'<path d="M12 3l7.500 3v5.500c0 4.500-3 7.800-7.500 9.500-4.500-1.700-7.500-5-7.500-9.500V6zM9 12l2.200 2.200L15.200 10"/>',
 reply:'<path d="M14 7l5 5-5 5M19 12H10a5 5 0 0 0-5 5v1"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2.500"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',edit:'<path d="M4 20l1-4.500L16 4.500 19.500 8 8.500 19z"/>',fwd:'<path d="M10 7l-5 5 5 5M5 12h9a5 5 0 0 1 5 5v1"/>',bin:'<path d="M5 7h14M10 4h4M7 7l1 13h8l1-13"/>',eye:'<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
 file:'<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>',one:'<path d="M5 13l4 4L19 7"/>',two:'<path d="M2 13l4 4L15 7M11 16l1 1L22 7"/>',wait:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',find:'<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',down:'<path d="M6 9l6 6 6-6"/>',pin:'<path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4"/>',out:'<path d="M14 4h5v16h-5M4 12h11M8 8l-4 4 4 4"/>',users:'<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.300.8 3.500 2.700 3.500 5.500"/>',key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3"/>',ban:'<circle cx="12" cy="12" r="8.500"/><path d="M6 6l12 12"/>',phone:'<path d="M6 3h3l2 5-2.500 1.500a11 11 0 0 0 5 5L15 12l5 2v3a3 3 0 0 1-3 3A14 14 0 0 1 3 6a3 3 0 0 1 3-3z"/>',cam:'<rect x="3" y="6" width="12" height="12" rx="2.500"/><path d="M15 11l6-3.500v9L15 13z"/>',poll:'<path d="M5 20v-8M12 20V4M19 20v-5" stroke-width="3"/>',geo:'<path d="M12 21s-7-6-7-11.500a7 7 0 0 1 14 0C19 15 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',save:'<path d="M6 3h12v18l-6-5-6 5z"/>',img:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.500" cy="9.500" r="1.500"/><path d="M4 18l5.500-5 3.500 3 3-2.500 4.500 4"/>',flip:'<path d="M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4"/>',mega:'<path d="M4 10v4h3l8 5V5l-8 5zM18 9a4 4 0 0 1 0 6"/>',
 chat:'<path d="M4 5h16v11H11l-5 4v-4H4z"/>',
};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const logo='<svg class="logo" viewBox="0 0 96 96" aria-hidden="true" style="stroke-width:8"><path d="M58 24H30a18 18 0 0 0-18 18v2a18 18 0 0 0 18 18h2v12l13-12h5" stroke="#fff"/><path d="M42 40h24a16 16 0 0 1 16 16v0a16 16 0 0 1-16 16h-4" stroke="#f3b33d"/></svg>';
const ERR={bad_login:'اليوزر أو كلمة السر غير صحيحة',blocked:'هذا الحساب محظور، راجع المدير',maintenance:'التطبيق متوقف مؤقتاً للصيانة',weak_password:'كلمة السر لازم 6 أحرف أو أكثر',phone_used:'هذا الرقم مسجّل لحساب آخر',bad_phone:'رقم الهاتف غير صحيح، مثال: 07701234567',bad_name:'اكتب الاسم',bad_code:'رمز التفعيل غير صحيح',bad_input:'أكمل الرقم والاسم',media_off:'المدير أوقف إرسال الصور والملفات',voice_off:'المدير أوقف الرسائل الصوتية',groups_off:'المدير أوقف إنشاء المجموعات',not_allowed:'ما عندك صلاحية لهذا الإجراء',is_admin:'ما يصير هذا الإجراء على حساب المدير',too_big:'الملف أكبر من الحد المسموح',mic:'اسمح للتطبيق باستخدام المايكروفون',bad_user:'اليوزر: 3 حروف إنجليزية أو أكثر، ويكدر يكون بيه أرقام و _',user_used:'هذا اليوزر مأخوذ، اختر غيره',polls_off:'المدير أوقف التصويتات',channels_off:'المدير أوقف إنشاء القنوات',calls_off:'المكالمات غير متاحة ويا هذا الشخص',call_over:'انتهت المكالمة',only_admin:'هذا الحساب مو حساب المدير'};
const say=e=>{ const m=e?.message||String(e); return ERR[Object.keys(ERR).find(k=>m.includes(k))]||(/row-level/.test(m)?ERR.not_allowed:/fetch|network/i.test(m)||navigator.onLine===false?'ماكو اتصال بالإنترنت، حاول مرة ثانية':'صار خطأ، حاول مرة ثانية'); };
let tt; const toast=t=>{ const e=$('#toast'); e.hidden=true; e.textContent=t; e.hidden=false; if(e.showPopover){ e.popover='manual'; try{e.hidePopover()}catch{} e.showPopover(); } clearTimeout(tt); tt=setTimeout(()=>{ try{e.hidePopover()}catch{} e.hidden=true; },3200); };
const run=async(f,btn)=>{ if(btn) btn.disabled=true; try{ return await f(); }catch(e){ console.warn(e); toast(say(e)); return false; }finally{ if(btn) btn.disabled=false; } };

const norm=v=>{ let p=String(v).replace(/[٠-٩]/g,d=>d.charCodeAt(0)-0x660).replace(/\D/g,''); if(p.startsWith('00964'))p=p.slice(2); if(p[0]==='0')p='964'+p.slice(1); if(/^7\d{9}$/.test(p))p='964'+p; return /^964\d{10}$/.test(p)?p:null; };
const ph=p=>p?'0'+p.slice(3):'';
const uname=v=>{ const u=String(v).trim().replace(/^@/,'').toLowerCase(); return /^[a-z][a-z0-9_]{2,31}$/.test(u)?u:null; };
const F=o=>new Intl.DateTimeFormat('ar-IQ-u-nu-latn',o), tm=F({hour:'numeric',minute:'2-digit'}), dt=F({day:'numeric',month:'long'}), wd=F({weekday:'long'});
const midnight=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()), ago=s=>Math.round((midnight(new Date())-midnight(new Date(s)))/864e5);
const day=s=>{ const n=ago(s); return n<=0?'اليوم':n===1?'أمس':n<7?wd.format(new Date(s)):dt.format(new Date(s)); };
const short=s=>ago(s)<=0?tm.format(new Date(s)):day(s);
const size=b=>b>1048576?(b/1048576).toFixed(1)+' م.ب':Math.max(1,Math.round((b||0)/1024))+' ك.ب';
const secs=n=>`${n/60|0}:${String(n%60).padStart(2,'0')}`;

// ---------- state ----------
let S=null, cur=null, rows=[], more=false, first=null, reply=null, editing=null, over=null, typingAt={}, tab='users', q='', filter='all', cache=new Map(), pushOn=false, drafts={}, beat, sig;
const me=()=>S.profiles.find(p=>p.id===S.meId), isAdm=()=>me()?.role==='admin';
const who=id=>S.profiles.find(p=>p.id===id)||{name:'حساب محذوف',id:'x'}, chat=id=>S.chats.find(c=>c.id===id), mem=(c,u=S.meId)=>S.members.find(m=>m.chat_id===c&&m.user_id===u);
const peer=c=>{ const ids=c.users||S.members.filter(m=>m.chat_id===c.id).map(m=>m.user_id); return who(ids.find(u=>u!==S.meId)??ids[0]); };
const isSaved=c=>c.kind==='direct'&&!c.users&&S.members.filter(m=>m.chat_id===c.id).every(m=>m.user_id===S.meId);
const title=c=>isSaved(c)?'الرسائل المحفوظة':c.kind==='direct'?(c.users?c.users.map(u=>who(u).name).join(' و '):peer(c).name):c.title;
const online=p=>p.last_seen&&Date.now()-new Date(p.last_seen)<1e5, prev=id=>S.previews.find(p=>p.chat_id===id)||{};
const seen=p=>online(p)?'متصل الآن':p.last_seen?'آخر ظهور '+(ago(p.last_seen)<=0?tm.format(new Date(p.last_seen)):day(p.last_seen)):'ما دخل بعد';
const HUE=['#a63d57','#b4572a','#7d6320','#2f7566','#33689a','#75539a','#9a4480'];
const av=(o,c='',dot)=>{ const n=o.name||o.title||'؟', h=HUE[[...String(o.id)].reduce((a,x)=>a+x.charCodeAt(0),0)%HUE.length]; return `<span class="av ${c}" style="background-color:${h}"${o.avatar_path?` data-av="${esc(o.avatar_path)}"`:''}>${o.avatar_path?'':esc([...n.replace(/^(أم|أبو|ابو|ام) |^ال(?=..)/,'')][0])}${dot?'<i></i>':''}</span>`; };
const gist=m=>!m?'ابدأ المحادثة':m.deleted_at?'رسالة محذوفة':({image:'صورة',video:'فيديو',voice:'رسالة صوتية',file:m.file_name||'ملف',poll:'تصويت',location:'موقع',call:callText(m)}[m.kind]||'')+(m.kind!=='text'&&m.body?': ':'')+(m.body||'');
const callText=m=>{ const v=m.meta?.video?'مكالمة فيديو':'مكالمة صوتية', st=m.meta?.status; return st==='ended'?`${v}، ${secs(m.duration||0)}`:st==='declined'?v+' مرفوضة':v+' فائتة'; };
const NOTICE='المدير يقدر يشوف المحادثات ويحذف الرسائل';

// keyed update: only touches the elements whose HTML changed, so a playing video or voice note is not interrupted
function patch(box,items){
  const old=new Map([...box.children].map(e=>[e.dataset.k,e])); let at=box.firstChild;
  for(const [k,h] of items){
    let e=old.get(k); old.delete(k);
    if(!e||e._h!==h){ const t=document.createElement('template'); t.innerHTML=h; const n=t.content.firstElementChild; n.dataset.k=k; n._h=h; if(e){ if(at===e) at=n; e.replaceWith(n); } e=n; }
    if(e===at) at=at.nextSibling; else box.insertBefore(e,at);
  }
  old.forEach(e=>e.remove()); media(box);
}
function media(r=document){
  $$('[data-av]',r).forEach(async e=>{ const p=e.dataset.av; e.removeAttribute('data-av'); try{ e.style.backgroundImage=`url("${await DB.avatarUrl(p)}")`; }catch{} });
  $$('[data-src]',r).forEach(async e=>{ const p=e.dataset.src; e.removeAttribute('data-src'); try{ e.onload=e.onloadedmetadata=()=>pinned&&toEnd(); e.src=await DB.fileUrl(p); }catch{ e.alt='تعذر تحميل الملف'; } });
}

// ---------- gates ----------
const footer='<p class="foot">مؤسسة الفرقان البرمجية<br>رصانة، دقة، أمان</p>';
function gate(html,name){ S&&(cur=over=null); root.innerHTML=`<div class="gate"><div class="wrap"><div class="top">${logo}<h1>${esc(name||'وصل')}</h1></div>${html}${footer}</div></div>`; }
function login(name){
  gate(`<form id="f"><label>اليوزر<input id="user" class="num" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="username" placeholder="username" required></label><label>كلمة السر<input id="pass" class="num" type="password" autocomplete="current-password" required></label><p class="err" id="err" role="alert"></p><button class="primary">دخول</button><p class="foot" style="color:var(--dim)">${ADMIN?'هذا التطبيق للمدير فقط':'الحسابات ينشئها المدير فقط'}</p></form>`,name);
  $('#f').onsubmit=async e=>{ e.preventDefault(); const b=$('#f button'),p=uname($('#user').value); if(!p) return $('#err').textContent=ERR.bad_login; b.disabled=true; $('#err').textContent='';
    try{ await DB.login(p,$('#pass').value); await enter(); }catch(x){ console.warn(x); if($('#err')) $('#err').textContent=say(x); b.disabled=false; } };
}
function setup(name){
  gate(`<form id="f"><h2>تفعيل حساب المدير</h2><p>مرة وحدة فقط. كلمة السر تختارها أنت.</p><label>رمز التفعيل<input id="code" class="num" autocomplete="off" required></label><label>اليوزر (بالإنجليزي)<input id="user" class="num" autocapitalize="none" autocomplete="username" required></label><label>اسمك<input id="name" maxlength="60" required></label><label>كلمة السر<input id="pass" class="num" type="password" autocomplete="new-password" minlength="6" required></label><label>أعد كلمة السر<input id="pass2" class="num" type="password" autocomplete="new-password" required></label><p class="err" id="err" role="alert"></p><button class="primary">تفعيل ودخول</button></form>`,name);
  $('#f').onsubmit=async e=>{ e.preventDefault(); const p=uname($('#user').value),v=$('#pass').value; if(!p) return $('#err').textContent=ERR.bad_user; if(v!==$('#pass2').value) return $('#err').textContent='كلمتا السر غير متطابقتين'; const b=$('#f button'); b.disabled=true;
    try{ await DB.setup({code:$('#code').value,username:p,name:$('#name').value,password:v}); await DB.login(p,v); await enter(); }catch(x){ $('#err').textContent=say(x); b.disabled=false; } };
}
function stop(t){ gate(`<div class="card"><h2>${esc(t)}</h2><button class="primary" id="again">حاول مرة ثانية</button><button class="ghost" id="lo" style="width:100%;margin-top:10px">خروج</button></div>`,S?.settings.app_name); $('#again').onclick=()=>run(enter); $('#lo').onclick=leave; }
function notice(){
  gate(`<div class="card"><h2>قبل ما تبدأ</h2><ul><li>هذا تطبيق خاص يديره المدير.</li><li><b>${NOTICE}</b>، حتى المحادثات بين شخصين.</li><li>كل مرة يفتح بيها محادثة أو يحذف رسالة تنحفظ بسجل الإدارة.</li><li>لا ترسل كلمات سر أو أرقام بطاقات.</li></ul><button class="primary" id="yes">موافق، ادخل</button><button class="ghost" id="lo" style="width:100%;margin-top:10px">ما أوافق</button></div>`,S.settings.app_name);
  $('#yes').onclick=e=>run(async()=>{ await DB.accept(); await enter(); },e.currentTarget); $('#lo').onclick=leave;
}
async function leave(){ clearInterval(beat); hangup(); await dropPush(); try{ localStorage.removeItem(CK); }catch{} cache.clear(); await run(()=>DB.logout()); S=cur=over=null; drafts={}; login(); }

const CK='wasl-cache', keep=()=>{ if(!ADMIN) try{ localStorage.setItem(CK,JSON.stringify(S)); }catch{} };
async function enter(){
  let shown=false;
  if(!ADMIN&&!S) try{ const c=JSON.parse(localStorage.getItem(CK)); if(c&&c.meId===await DB.session()&&c.profiles.find(p=>p.id===c.meId)?.accepted_notice_at){ S=c; shell(); shown=true; } }catch{}
  try{ S=await DB.load(); }catch(e){ if(shown&&(navigator.onLine===false||/fetch|network/i.test(e.message))){ toast('بدون إنترنت: تشوف آخر نسخة محفوظة'); return; } throw e; }
  const m=me();
  if(!m||(ADMIN&&!isAdm())){ await DB.logout(); S=null; try{localStorage.removeItem(CK)}catch{} login(); throw new Error(m?'only_admin':'bad_login'); }
  if(m.is_blocked) return stop(ERR.blocked);
  if(S.settings.maintenance&&!isAdm()) return stop(ERR.maintenance);
  if(!m.accepted_notice_at) return notice();
  keep(); DB.touch().catch(()=>{}); clearInterval(beat); beat=setInterval(()=>{ if(!document.hidden){ DB.touch().catch(()=>{}); if(S&&$('.side')){ list(); sub(); } if(cur&&rows.some(gone)){ rows=rows.filter(r=>!gone(r)); msgs(); } } },6e4);
  if(!ADMIN){ DB.listen(onEvent); checkPush(); }
  shown?(list(),head(),composer()):shell();
  if(!ADMIN){ const c=new URLSearchParams(location.search).get('chat'); if(c){ history.replaceState(null,'',location.pathname); if(chat(c)) openChat(c); } DB.pendingCall().then(x=>x&&ring(x)).catch(()=>{}); }
}
const gone=m=>m.expires_at&&new Date(m.expires_at)<=new Date();

// ---------- live updates ----------
let rt; const resync=()=>{ clearTimeout(rt); rt=setTimeout(()=>run(async()=>{ if(!S) return; S=await DB.load(); keep(); const m=me(); if(!m) return leave(); if(m.is_blocked) return stop(ERR.blocked); if(S.settings.maintenance&&!isAdm()) return stop(ERR.maintenance); if(!$('.shell')) return; if(cur&&!over&&!chat(cur)) return closeChat(); list(); head(); pinbar(); composer(); }),250); };
async function onEvent(t,ev,n,o){
  if(!S) return;
  if(t==='resync'){ resync(); if(cur) pull(); return; }
  if(t==='calls') return callEvent(ev,n);
  if(t==='messages'){
    if(ev==='UPDATE'&&chat(n.chat_id)?.pinned_message===n.id) setTimeout(pinbar);
    if(ev==='DELETE') return;
    const c=chat(n.chat_id), open=cur===n.chat_id&&!document.hidden;
    if(ev==='INSERT'&&n.sender_id!==S.meId){
      if(c){ const p=prev(c.id); p.last=n; if(!open||over) p.unread=(p.unread||0)+1; list(); if(!open) ping(c,n); } else if(over!==n.chat_id) return isAdm()?undefined:resync();
    } else if(c&&prev(c.id).last?.id===n.id){ prev(c.id).last=n; list(); }
    if(cur===n.chat_id||over===n.chat_id){
      const i=rows.findIndex(r=>r.id===n.id);
      if(i>=0) rows[i]={...n,reactions:n.deleted_at?[]:rows[i].reactions,poll_votes:rows[i].poll_votes,local:n.deleted_at?null:rows[i].local}; else if(ev==='INSERT') rows.push({...n,reactions:[],poll_votes:[]}); else return; rows.sort((a,b)=>!!a.pending-!!b.pending||a.created_at.localeCompare(b.created_at));
      delete typingAt[n.sender_id]; const s=bottom(); msgs(); if(s) toEnd(); if(open&&!over) markRead();
    }
  } else if(t==='reactions'){
    const k=ev==='DELETE'?o:n, r=rows.find(r=>r.id===k.message_id); if(!r) return; r.reactions=(r.reactions||[]).filter(x=>x.user_id!==k.user_id); if(ev!=='DELETE') r.reactions.push({user_id:n.user_id,emoji:n.emoji}); const s=bottom(); msgs(); if(s) toEnd();
  } else if(t==='poll_votes'){
    const k=ev==='DELETE'?o:n, r=rows.find(r=>r.id===k.message_id); if(!r) return; r.poll_votes=(r.poll_votes||[]).filter(x=>x.user_id!==k.user_id); if(ev!=='DELETE') r.poll_votes.push({user_id:n.user_id,option:n.option}); msgs();
  } else if(t==='members'&&ev==='UPDATE'){ const m=mem(n.chat_id,n.user_id); if(m){ const wide=m.role!==n.role; Object.assign(m,n); if(cur===n.chat_id) msgs(); if(wide) resync(); } }
  else if(t==='profiles'&&ev==='UPDATE'){ const p=S.profiles.find(p=>p.id===n.id); if(!p) return resync(); const big=p.is_blocked!==n.is_blocked||p.name!==n.name||p.avatar_path!==n.avatar_path; Object.assign(p,n); if(n.id===S.meId&&n.is_blocked) return stop(ERR.blocked); if(big){ list(); if(cur) msgs(); } sub(); }
  else if(t==='chats'&&ev==='UPDATE'){ const c=chat(n.id); if(c){ const ch=c.title!==n.title||c.pinned_message!==n.pinned_message||c.ttl_seconds!==n.ttl_seconds; Object.assign(c,n); if(ch){ list(); if(cur===n.id){ head(); pinbar(); } } } }
  else if(t==='members'&&isAdm()&&ev==='INSERT'&&n.user_id!==S.meId&&!chat(n.chat_id)) return;
  else resync();
}
function ping(c,m){
  if(mem(c.id)?.muted) return; const total=S.previews.reduce((a,p)=>a+(p.unread||0),0); document.title=(total?`(${total}) `:'')+S.settings.app_name;
  if(document.hidden&&window.Notification?.permission==='granted'){ const o={body:(c.kind==='direct'?'':who(m.sender_id).name+': ')+gist(m),tag:c.id,icon:'icon-192.png',dir:'rtl'}; navigator.serviceWorker?.ready.then(r=>r.showNotification(title(c),o)).catch(()=>{}); }
}
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&S){ DB.touch().catch(()=>{}); resync(); if(cur) pull(); } });
addEventListener('online',()=>{ if(S){ resync(); if(cur) pull(); } });
const markRead=()=>{ const p=prev(cur); if(p) p.unread=0; const m=mem(cur); if(!m) return; const t=rows.at(-1)?.created_at; if(!t||new Date(t)<=new Date(m.last_read_at)) return; m.last_read_at=t; DB.member(cur,{last_read_at:t}).catch(()=>{}); list(); document.title=S.settings.app_name; };

// ---------- shell + chat list ----------
const FILT={all:'الكل',unread:'غير مقروءة',direct:'خاصة',group:'مجموعات',channel:'قنوات'};
function shell(){
  document.title=S.settings.app_name+(ADMIN?' · الإدارة':'');
  if(!isAdm()&&filter!=='unread') filter='all';
  if(ADMIN){ if(!over) return panel(); root.innerHTML='<div class="shell solo open"><main class="main" id="main"></main></div>'; return openChat(over,true); }
  root.innerHTML=`<div class="shell"><aside class="side"><header class="bar"><h1>${esc(S.settings.app_name)}</h1><button class="ic" data-a="new" aria-label="محادثة جديدة">${ic('plus')}</button><button class="ic" data-a="profile" aria-label="حسابي والإعدادات">${ic('more')}</button></header><div class="find"><input id="q" type="search" placeholder="ابحث عن شخص أو رسالة" value="${esc(q)}"></div><div class="chips">${Object.entries(FILT).filter(([k])=>isAdm()||k==='all'||k==='unread').map(([k,v])=>`<button data-f="${k}" class="${k===filter?'on':''}">${v}</button>`).join('')}</div><div class="list" id="list"></div></aside><main class="main" id="main"></main></div>`;
  $$('[data-f]').forEach(b=>b.onclick=()=>{ filter=b.dataset.f; $$('[data-f]').forEach(x=>x.classList.toggle('on',x===b)); list(); });
  let t; $('#q').oninput=e=>{ q=e.target.value.trim(); found=[]; list(); clearTimeout(t); if(q.length>1) t=setTimeout(async()=>{ const v=q; try{ const f=await DB.findAll(v); if(v===q){ found=f.filter(m=>chat(m.chat_id)); list(); } }catch{} },350); };
  list(); cur?openChat(cur):blank();
}
let found=[];
const blank=()=>{ $('#main').innerHTML=`<div class="empty">${ic('chat')}<p>اختر محادثة من القائمة</p></div>`; };
function list(){
  const box=$('#list'); if(!box) return;
  const cs=S.chats.filter(c=>title(c).includes(q)&&(q||filter==='all'||(filter==='unread'?prev(c.id).unread>0:c.kind===filter))).map(c=>({c,p:prev(c.id),m:mem(c.id)||{}})).filter(x=>q||x.c.kind!=='direct'||x.p.last||x.c.id===cur||isSaved(x.c)).sort((a,b)=>(b.m.pinned-a.m.pinned)||String(b.p.last?.created_at||'').localeCompare(String(a.p.last?.created_at||'')));
  const out=cs.map(({c,p,m})=>{ const sv=isSaved(c), o=sv?{id:'saved',title:'★'}:c.kind==='direct'?peer(c):c, l=p.last, mine=l?.sender_id===S.meId;
    return [c.id,`<button class="row${c.id===cur?' on':''}" data-chat="${esc(c.id)}">${av(o,'',!sv&&c.kind==='direct'&&online(o))}<span class="t"><b>${esc(title(c))}</b><span>${l&&!l.deleted_at&&!sv&&l.kind!=='call'&&c.kind!=='channel'?(mine?'أنت: ':c.kind==='group'?esc(who(l.sender_id).name)+': ':''):''}${esc(gist(l))}</span></span><span class="m">${l?short(l.created_at):''}${p.unread?`<span class="cnt">${p.unread}</span>`:m.pinned?ic('pin').replace('<svg','<svg style="width:18px;height:18px"'):''}</span></button>`]; });
  if(q){ const ps=S.profiles.filter(p=>p.id!==S.meId&&(p.name.includes(q)||p.username.includes(q.replace('@','').toLowerCase())||ph(p.phone).includes(q))); if(ps.length){ out.push(['h','<div class="head">الأشخاص</div>']); ps.forEach(p=>out.push(['u'+p.id,person(p)])); } if(found.length){ out.push(['h2','<div class="head">الرسائل</div>']); found.forEach(m=>out.push(['f'+m.id,`<button class="row" data-goto="${esc(m.id)}" data-in="${esc(m.chat_id)}"><span class="t"><b>${esc(title(chat(m.chat_id)))}</b><span>${esc(m.body)}</span></span><span class="m">${short(m.created_at)}</span></button>`])); } }
  if(!out.length) out.push(['e',`<div class="empty"><p>${q?'ماكو نتائج':'ماكو محادثات بعد'}</p></div>`]);
  patch(box,out);
}
const person=(p,x='')=>`<button class="row" data-user="${esc(p.id)}">${av(p,'s',online(p))}<span class="t"><b>${esc(p.name)}</b><span>${esc(p.bio||'@'+p.username)}</span></span>${x}</button>`;

// ---------- chat ----------
const nav=n=>{ try{ history.pushState({w:n},''); }catch{} };
let skip=0; const back=w=>{ try{ if(history.state?.w===w){ skip++; history.back(); } }catch{} };
addEventListener('popstate',()=>{ if(skip){ skip--; return; } if(dlg.open){ dlg.close(); if(cur||over) nav('chat'); return; } if(cur||over) closeChat(true); });
async function openChat(id,spy=false){
  if(cur&&$('#txt')) drafts[cur]=$('#txt').value;
  const fresh=!cur&&!over; over=spy?id:null; cur=spy?null:id; rows=(!spy&&cache.get(id))||[]; more=false; reply=editing=null; typingAt={};
  $('.shell').classList.add('open'); if(fresh||spy) nav('chat');
  $('#main').innerHTML=`<header class="bar" id="hd"></header><div class="note${spy?' gold':''}">${spy?'وضع الإشراف: قراءة وحذف فقط، والدخول مسجّل بالسجل':NOTICE}</div><div id="pb"></div><div class="msgs" id="ms" aria-live="polite"></div><button class="ic down" data-a="end" aria-label="آخر الرسائل" hidden>${ic('down')}</button><div id="cx"></div><div class="comp" id="cp"></div>`;
  head(); pinbar(); composer(); if(rows.length){ msgs(); toEnd(); } if(drafts[id]&&$('#txt')){ $('#txt').value=drafts[id]; grow(); }
  $('#ms').onscroll=e=>{ const b=e.target; if(bottom()) pinned=true; else if(b.scrollTop<lastTop-2) pinned=false; lastTop=b.scrollTop; $('.down').hidden=pinned||bottom(); if(b.scrollTop<120&&more) older(); };
  if(!spy) DB.watchTyping(id,u=>{ typingAt[u]=Date.now(); sub(); setTimeout(sub,4200); });
  list(); await run(async()=>{ const r=await DB.messages(id,null,cleared()); if((cur||over)!==id) return; const w=rows.filter(x=>x.pending||x.failed); rows=[...r.rows,...w]; more=r.more; first=r.first; msgs(); toEnd(); if(!spy){ cache.set(id,rows); markRead(); } });
}
const cleared=()=>over?null:mem(cur)?.cleared_at;
let busy=false, pinned=true, lastTop=0;
async function older(){ if(busy) return; busy=true; const id=cur||over; await run(async()=>{ const r=await DB.messages(id,first,cleared()); if((cur||over)!==id) return; const b=$('#ms'),h=b.scrollHeight-b.scrollTop; rows=[...r.rows,...rows]; more=r.more; if(r.first) first=r.first; msgs(); b.scrollTop=b.scrollHeight-h; }); busy=false; }
async function pull(){ const id=cur; try{ const r=await DB.messages(id,null,cleared()); if(cur!==id) return; const s=bottom(), wait=rows.filter(x=>x.pending||x.failed), old=r.rows[0]?rows.filter(x=>!x.pending&&!x.failed&&x.created_at<r.rows[0].created_at):[]; const keep=r.more&&old.length>0&&rows.some(x=>x.id===r.rows[0].id); rows=[...(keep?old:[]),...r.rows,...wait]; if(!keep){ more=r.more; first=r.first; } msgs(); if(s) toEnd(); markRead(); }catch{} }
function closeChat(popped){ if(cur&&$('#txt')) drafts[cur]=$('#txt').value; const spy=over; if(cur) cache.set(cur,rows.filter(r=>!r.pending).slice(-50)); cur=over=null; DB.watchTyping(null); if(spy){ tab='watch'; if(popped!==true) back('chat'); return panel(); } $('.shell')?.classList.remove('open'); if($('#main')) blank(); list(); if(popped!==true) back('chat'); }
const bottom=()=>{ const b=$('#ms'); return !b||b.scrollHeight-b.scrollTop-b.clientHeight<90; }, toEnd=()=>{ const b=$('#ms'); pinned=true; if(b){ b.scrollTop=b.scrollHeight; lastTop=b.scrollTop; } };
let overChat=null;
function head(){ const h=$('#hd'); if(!h) return; const c=over?overChat:chat(cur); if(!c) return; const sv=!over&&isSaved(c), o=sv?{id:'saved'}:c.kind==='direct'&&!over?peer(c):c, p2p=!over&&c.kind==='direct'&&!sv&&peer(c).id!=='x';
  h.innerHTML=`<button class="ic back" data-a="close" aria-label="رجوع"${over?' style="display:grid"':''}>${ic('back')}</button><button class="who" data-a="info">${av(sv?{id:'saved',title:'★'}:{...o,title:title(c)},'s')}<span class="t"><b>${esc(title(c))}</b><small id="sub"></small></span></button>${p2p&&S.settings.allow_calls?`<button class="ic" data-a="call" aria-label="مكالمة صوتية">${ic('phone')}</button><button class="ic" data-a="vcall" aria-label="مكالمة فيديو">${ic('cam')}</button>`:''}${over?`<button class="ic" data-a="search" aria-label="بحث">${ic('find')}</button>`:''}${over?'':`<button class="ic" data-a="menu" aria-label="خيارات">${ic('more')}</button>`}`; media(h); sub(); }
function sub(){ const e=$('#sub'); if(!e) return; const c=over?overChat:chat(cur); if(!c) return; const ty=Object.entries(typingAt).filter(([u,t])=>u!==S.meId&&Date.now()-t<4000).map(([u])=>who(u).name);
  e.textContent=ty.length?(c.kind==='direct'?'يكتب الآن…':ty[0]+' يكتب…'):over?'إشراف':isSaved(c)?'ملاحظاتك وملفاتك':c.kind==='direct'?seen(peer(c)):S.members.filter(m=>m.chat_id===c.id).length+(c.kind==='channel'?' مشترك':' أعضاء'); }

const link=s=>esc(s).replace(/https?:\/\/[^\s<]+/g,u=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
function bubble(m,grp){
  const mine=m.sender_id===S.meId&&!over, c=over?overChat:chat(cur), k=esc(m.id); let b='';
  if(!mine&&(grp||over)) b+=`<div class="nm">${esc(who(m.sender_id).name)}</div>`;
  if(m.deleted_at) b+=`<p class="gone">${m.deleted_by_admin?'حذفها المدير':'رسالة محذوفة'}</p>`;
  else{
    if(m.forwarded) b+='<div class="fw">محوّلة</div>';
    if(m.reply_to){ const r=rows.find(x=>x.id===m.reply_to); b+=`<div class="q" data-jump="${esc(m.reply_to)}"><b>${esc(r?who(r.sender_id).name:'رسالة سابقة')}</b><span>${esc(r?gist(r):'اضغط للانتقال')}</span></div>`; }
    const p=m.local?`src="${m.local}"`:`data-src="${esc(m.file_path)}"`;
    if(m.kind==='image') b+=`<img ${p} alt="صورة" data-view="${k}">`;
    if(m.kind==='video') b+=`<video ${p} controls playsinline preload="metadata"></video>`;
    if(m.kind==='voice') b+=`<audio ${p} controls preload="metadata"></audio>`;
    if(m.kind==='file') b+=`<button class="fl" data-file="${k}">${ic('file')}<span>${esc(m.file_name)}<small>${size(m.file_size)}</small></span></button>`;
    if(m.kind==='call') b+=`<div class="fl">${ic(m.meta?.video?'cam':'phone')}<span>${esc(callText(m))}</span></div>`;
    if(m.kind==='location'&&m.meta) b+=`<a class="fl" href="https://www.google.com/maps?q=${+m.meta.lat},${+m.meta.lng}" target="_blank" rel="noopener noreferrer">${ic('geo')}<span>موقع<small>اضغط لفتح الخريطة</small></span></a>`;
    if(m.kind==='poll'){ const vs=m.poll_votes||[], mv=vs.find(v=>v.user_id===S.meId)?.option; b+=`<b dir="auto">${esc(m.body)}</b><div class="fw">تصويت علني</div>${(m.meta?.options||[]).map((o,i)=>{ const n=vs.filter(v=>v.option===i).length,pc=vs.length?Math.round(n/vs.length*100):0; return `<button class="opt${mv===i?' on':''}" data-vote="${k}" data-o="${i}"><i style="width:${pc}%"></i><span>${esc(o)}</span><b>${n?pc+'%':''}</b></button>`; }).join('')}<button class="fw" data-voters="${k}">${vs.length} صوت، شوف منو صوّت</button>`; }
    else if(m.body) b+=/^(\p{Extended_Pictographic}|\p{Emoji_Component}){1,12}$/u.test(m.body)&&!/^[\d#*]+$/.test(m.body)?`<p class="big">${esc(m.body)}</p>`:`<p dir="auto">${link(m.body)}</p>`;
  }
  const read=mine&&!m.pending&&S.members.some(x=>x.chat_id===c?.id&&x.user_id!==S.meId&&new Date(x.last_read_at)>=new Date(m.created_at));
  b+=`<div class="mt">${m.expires_at&&!m.deleted_at?ic('wait'):''}${m.edited_at&&!m.deleted_at?'معدّلة ':''}${m.kind==='voice'&&m.duration&&!m.deleted_at?secs(m.duration)+' · ':''}${m.failed?'<span class="danger">ما انرسلت، اضغط للإعادة</span>':tm.format(new Date(m.created_at))}${mine&&!m.deleted_at?(m.pending?ic('wait'):m.failed?'':read?`<span class="rd">${ic('two')}</span>`:ic('one')):''}</div>`;
  if(m.reactions?.length){ const g={}; m.reactions.forEach(r=>(g[r.emoji]??=[]).push(r.user_id)); b+=`<div class="rx">${Object.entries(g).map(([e,u])=>`<button data-rx="${k}" data-e="${esc(e)}" class="${u.includes(S.meId)?'on':''}">${esc(e)} ${u.length}</button>`).join('')}</div>`; }
  return `<div class="b ${mine?'me':'you'}"><div class="bub" data-msg="${k}">${b}</div></div>`;
}
function msgs(){ const b=$('#ms'); if(!b) return; if(rows.some(gone)) rows=rows.filter(m=>!gone(m)); const c=over?overChat:chat(cur), out=[]; let d='';
  for(const m of rows){ const x=day(m.created_at); if(x!==d){ d=x; out.push(['d'+new Date(m.created_at).toDateString(),`<div class="day"><span>${x}</span></div>`]); } out.push([m.id,bubble(m,c?.kind==='group')]); }
  if(!rows.length) out.push(['e','<div class="empty"><p>ماكو رسائل بعد</p></div>']); patch(b,out); }

// ---------- composer ----------
const mayPost=c=>c.kind!=='channel'||isAdm()||(!c.official&&mem(c.id)?.role==='owner');
let recd=null;
function composer(){ const f=$('#cp'); if(!f) return; const c=chat(cur); if(over||(c?.kind==='channel'&&!mayPost(c))){ f.innerHTML=over?'':'<p class="note" style="flex:1;margin:0;background:none">النشر لصاحب القناة فقط</p>'; f.hidden=!!over; return; }
  if(f.dataset.on||recd) return; f.dataset.on=1;
  f.innerHTML=`<input type="file" id="pick" multiple hidden><button class="ic" data-a="attach" aria-label="إرفاق صورة أو فيديو أو ملف">${ic('clip')}</button><textarea id="txt" rows="1" maxlength="4000" placeholder="اكتب رسالة" dir="auto"></textarea><button class="ic" data-a="mic" id="mic" aria-label="تسجيل صوت">${ic('mic')}</button><button class="ic send" data-a="send" id="snd" aria-label="إرسال" hidden>${ic('send')}</button>`;
  let last=0; $('#txt').oninput=()=>{ grow(); if(Date.now()-last>2500){ last=Date.now(); DB.typing(cur); } };
  $('#txt').onkeydown=e=>{ if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){ e.preventDefault(); send(); } };
  $('#txt').onpaste=e=>{ const fs=[...e.clipboardData.files]; if(fs.length){ e.preventDefault(); sendFiles(fs); } };
  $('#pick').onchange=e=>{ sendFiles([...e.target.files]); e.target.value=''; };
}
function grow(){ const t=$('#txt'); t.style.height='46px'; t.style.height=Math.min(140,t.scrollHeight)+'px'; const has=!!t.value.trim(); $('#snd').hidden=!has; $('#mic').hidden=has; }
function ctx(){ const m=editing||reply; $('#cx').innerHTML=m?`<div class="ctx"><div class="q"><b>${editing?'تعديل الرسالة':'رد على '+esc(who(m.sender_id).name)}</b><span>${esc(gist(m))}</span></div><button class="ic" data-a="unctx" aria-label="إلغاء">${ic('x')}</button></div>`:''; }
async function send(){ const t=$('#txt'),v=t.value.trim(); if(!v) return;
  if(editing){ const m=editing; return run(async()=>{ await DB.edit(m.id,v); m.body=v; m.edited_at=new Date().toISOString(); const r=rows.find(x=>x.id===m.id); if(r) Object.assign(r,m); editing=null; t.value=''; grow(); ctx(); msgs(); }); }
  t.value=''; grow(); t.focus(); const r=reply?.id; reply=null; ctx(); push({kind:'text',body:v,reply_to:r}); }
async function push(o,file){ const m={id:crypto.randomUUID(),chat_id:cur,sender_id:S.meId,body:'',created_at:new Date().toISOString(),reactions:[],pending:true,...o}; if(file){ m.local=URL.createObjectURL(file); m.file_size=file.size; m._f=file; } rows.push(m); msgs(); toEnd(); await deliver(m); }
async function deliver(m){ m.pending=true; m.failed=false; if(cur===m.chat_id) msgs();
  try{ const {local,_f,pending,failed,...row}=m; const r=await DB.send(row,_f); const i=rows.findIndex(x=>x.id===m.id); if(i>=0) rows[i]={...r,reactions:rows[i].reactions||[],poll_votes:rows[i].poll_votes||[],local:m.local}; const p=S.previews.find(p=>p.chat_id===m.chat_id); if(p) p.last=r; else S.previews.push({chat_id:m.chat_id,last:r,unread:0}); }
  catch(e){ console.warn(e); if(/duplicate/.test(e.message)) m.failed=false; else{ m.failed=true; toast(say(e)); } m.pending=false; }
  if(cur===m.chat_id){ const s=bottom(); msgs(); if(s) toEnd(); } list(); }
async function shrink(f,max=1600){ if(!/^image\/(jpeg|png|webp)$/.test(f.type)) return f; try{ const b=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,max/Math.max(b.width,b.height)); const c=document.createElement('canvas'); c.width=b.width*k; c.height=b.height*k; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(b,0,0,c.width,c.height); const o=await new Promise(r=>c.toBlob(r,'image/jpeg',.84)); return o&&(o.size<f.size||max<1000)?o:f; }catch{ return f; } }
async function sendFiles(fs){ if(!S.settings.allow_media) return toast(ERR.media_off); const r=reply?.id; reply=null; ctx(); const target=cur;
  for(const [i,f0] of fs.entries()){ if(cur!==target) return; const kind=/^image\/(jpeg|png|webp|gif)$/.test(f0.type)?'image':/^video\/(mp4|webm|quicktime)$/.test(f0.type)?'video':'file'; const f=kind==='image'?await shrink(f0):f0; if(f.size>S.settings.max_file_mb*1048576){ toast(`${f0.name}: أكبر من ${S.settings.max_file_mb} م.ب`); continue; } await push({kind,file_name:f0.name.slice(-200),reply_to:i?null:r},f); } }
async function record(){ if(!S.settings.allow_voice) return toast(ERR.voice_off); let st; try{ st=await navigator.mediaDevices.getUserMedia({audio:true}); }catch{ return toast(ERR.mic); }
  const type=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t)), r=new MediaRecorder(st,type?{mimeType:type,audioBitsPerSecond:32000}:{}), parts=[], t0=Date.now(), target=cur, f=$('#cp');
  recd={r,ok:false}; r.ondataavailable=e=>parts.push(e.data); f.innerHTML=`<button class="ic danger" data-a="recx" aria-label="إلغاء التسجيل">${ic('bin')}</button><div class="rec" role="timer"><span id="rt" class="num">0:00</span> جاري التسجيل</div><button class="ic send" data-a="recok" aria-label="إرسال">${ic('send')}</button>`;
  const iv=setInterval(()=>{ const n=(Date.now()-t0)/1e3|0; if($('#rt')) $('#rt').textContent=secs(n); if(n>=600||cur!==target){ recd&&(recd.ok=cur===target); r.state!=='inactive'&&r.stop(); } },300);
  r.onstop=()=>{ clearInterval(iv); st.getTracks().forEach(t=>t.stop()); const good=recd.ok, d=Math.round((Date.now()-t0)/1e3); recd=null; if($('#cp')){ delete $('#cp').dataset.on; composer(); } if(good&&cur===target&&d>=1) push({kind:'voice',duration:d,file_name:type?.includes('mp4')?'voice.m4a':'voice.webm'},new Blob(parts,{type:(type||r.mimeType||'audio/webm').split(';')[0]})); }; r.start(); }

// ---------- dialogs ----------
function sheet(html,cls=''){ dlg.className=cls; dlg.innerHTML=cls?html:`<div class="sh">${html}</div>`; if(!dlg.open) dlg.showModal(); dlg.scrollTop=0; media(dlg); return dlg; }
dlg.addEventListener('click',e=>{ if(e.target===dlg) dlg.close(); }); dlg.addEventListener('close',()=>{ if(!dlg.open) dlg.innerHTML=''; });
const act=(id,i,t,c='')=>`<button class="act ${c}" data-do="${id}">${ic(i)}${t}</button>`;
function menu(html,map){ sheet(html); $$('[data-do]',dlg).forEach(b=>b.onclick=()=>{ dlg.close(); map[b.dataset.do](); }); }
function ask(t,p,yes,fn){ sheet(`<h2>${t}</h2><p>${p}</p><div class="go"><button class="ghost" id="no">إلغاء</button><button class="primary" id="ya">${yes}</button></div>`); $('#no').onclick=()=>dlg.close(); $('#ya').onclick=e=>run(async()=>{ await fn(); dlg.close(); },e.currentTarget); }
function form(t,fields,yes,fn){ sheet(`<h2>${t}</h2><form id="df">${fields}<p class="err" role="alert"></p><div class="go"><button type="button" class="ghost" id="no">إلغاء</button><button class="primary">${yes}</button></div></form>`); $('#no').onclick=()=>dlg.close(); $('#df').onsubmit=async e=>{ e.preventDefault(); const b=$('#df .primary'); b.disabled=true; try{ await fn(e.target.elements); dlg.close(); }catch(x){ console.warn(x); const er=$('#df .err'); if(er) er.textContent=say(x); b.disabled=false; } }; }
const choose=(ps)=>`<div class="pick">${ps.map(p=>`<label class="row"><input type="checkbox" value="${esc(p.id)}">${av(p,'s')}<span class="t"><b>${esc(p.name)}</b></span></label>`).join('')||'<p class="empty">ماكو أشخاص</p>'}</div>`, chosen=()=>$$('.pick input:checked',dlg).map(i=>i.value);
const need=(v,c)=>v||(()=>{throw new Error(c)})();

const EMO=['👍','❤️','😂','😮','😢','🙏'];
function msgMenu(id){ const m=rows.find(r=>r.id===id); if(!m||m.pending||m.kind==='call'&&!over) return; if(m.failed) return deliver(m); const mine=m.sender_id===S.meId, st=S.settings, c=chat(cur), post=!over&&(!c||mayPost(c)); if(m.deleted_at){ return over?0:menu(act('hide','bin','حذف من عندي'),{hide}); }
  const r=m.reactions?.find(x=>x.user_id===S.meId)?.emoji; async function hide(){ if(await run(()=>DB.hide(id).then(()=>1))){ rows=rows.filter(x=>x.id!==id); msgs(); resync(); } }
  const del=mine?(st.allow_delete||isAdm()):isAdm();
  menu((over?'':`<div class="emo">${EMO.map(e=>`<button data-do="e${e}" class="${e===r?'on':''}">${e}</button>`).join('')}</div>`)+(post?act('reply','reply','رد'):'')+(m.body?act('copy','copy','نسخ النص'):'')+(m.file_path?act('open','down','فتح أو تنزيل'):'')+(over?'':(['poll','call'].includes(m.kind)?'':act('fwd','fwd','تحويل'))+(canPin(c)?act('pin','pin',c.pinned_message===id?'إلغاء التثبيت':'تثبيت الرسالة'):'')+(mine&&c?.kind==='group'?act('seen','eye','منو قراها'):''))+(mine&&!over&&st.allow_edit&&!m.forwarded&&m.body&&Date.now()-new Date(m.created_at)<1728e5?act('edit','edit','تعديل'):'')+(over?'':act('hide','bin','حذف من عندي'))+(del?act('del','bin','حذف عند الجميع','danger'):''),
  {...Object.fromEntries(EMO.map(e=>['e'+e,()=>react(id,e)])),reply(){ reply=m; editing=null; ctx(); $('#txt').focus(); },copy(){ navigator.clipboard.writeText(m.body).then(()=>toast('انتسخ النص'),()=>toast('ما كدر ينسخ')); },open(){ openFile(m); },fwd(){ forward(m); },pin(){ run(async()=>{ const v=c.pinned_message===id?null:id; await DB.pin(c.id,v); c.pinned_message=v; pinbar(); }); },seen(){ const ok=S.members.filter(x=>x.chat_id===c.id&&x.user_id!==S.meId&&new Date(x.last_read_at)>=new Date(m.created_at)); sheet(`<h2>قراها ${ok.length}</h2><div class="pick">${ok.map(x=>`<div class="row">${av(who(x.user_id),'s')}<span class="t"><b>${esc(who(x.user_id).name)}</b></span></div>`).join('')||'<p class="empty">ما قراها أحد بعد</p>'}</div>`); },edit(){ editing=m; reply=null; ctx(); $('#txt').value=m.body; grow(); $('#txt').focus(); },hide,
   del(){ ask('حذف عند الجميع؟','تنحذف الرسالة نهائياً وما ترجع.','حذف',async()=>{ await DB.del(id); const x=rows.find(y=>y.id===id); if(x) Object.assign(x,{body:'',file_path:null,deleted_at:new Date().toISOString(),deleted_by_admin:!mine,reactions:[]}); msgs(); resync(); }); }}); }
async function react(id,e){ const m=rows.find(r=>r.id===id); if(!m||over) return; const old=m.reactions||[], has=old.find(r=>r.user_id===S.meId)?.emoji===e; m.reactions=old.filter(r=>r.user_id!==S.meId); if(!has) m.reactions.push({user_id:S.meId,emoji:e}); const s=bottom(); msgs(); if(s) toEnd(); if(await run(()=>DB.react(id,has?null:e).then(()=>1))===false){ m.reactions=old; msgs(); } }
function forward(m){ const cs=S.chats.filter(mayPost); sheet(`<h2>تحويل إلى</h2><div class="pick">${cs.map(c=>`<button class="row" data-to="${esc(c.id)}">${av({...(c.kind==='direct'?peer(c):c),title:title(c)},'s')}<span class="t"><b>${esc(title(c))}</b></span></button>`).join('')}</div>`); $$('[data-to]',dlg).forEach(b=>b.onclick=()=>run(async()=>{ const to=b.dataset.to; await DB.send({id:crypto.randomUUID(),chat_id:to,kind:m.kind,body:m.body,file_path:m.file_path,file_name:m.file_name,file_size:m.file_size,duration:m.duration,meta:m.meta,forwarded:true}); dlg.close(); S=await DB.load(); await openChat(to); },b)); }
async function openFile(m){ await run(async()=>{ const u=m.local||await DB.fileUrl(m.file_path); if(m.kind==='image'||m.kind==='video'){ sheet(`<button class="ic" aria-label="إغلاق" id="vx">${ic('x')}</button>${m.kind==='image'?`<img src="${esc(u)}" alt="صورة">`:`<video src="${esc(u)}" controls autoplay playsinline></video>`}`,'view'); $('#vx').onclick=()=>dlg.close(); return; }
  const a=document.createElement('a'); a.href=u.startsWith('blob:')?u:u+'&download='+encodeURIComponent(m.file_name||'file'); a.download=m.file_name||''; a.rel='noopener'; document.body.append(a); a.click(); a.remove(); }); }
async function jump(id){ let n=0; while(!rows.some(r=>r.id===id)&&more&&n++<10) await older(); const e=$(`[data-msg="${CSS.escape(id)}"]`); if(!e) return toast('الرسالة غير موجودة'); e.scrollIntoView({block:'center'}); e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash'); }

const A={
 close(){ closeChat(); }, end(){ toEnd(); }, send, mic:record, attach(){ attach(); }, call(){ startCall(false); }, vcall(){ startCall(true); }, unpin(){ jump(chat(cur).pinned_message); }, recx(){ recd?.r.stop(); }, recok(){ if(recd){ recd.ok=true; recd.r.stop(); } }, unctx(){ if(editing){ $('#txt').value=''; grow(); } reply=editing=null; ctx(); },
 new(){ const ps=S.profiles.filter(p=>p.id!==S.meId&&!p.is_blocked), adm=isAdm(), st=S.settings; sheet(`<h2>محادثة جديدة</h2>${act('sv','save','الرسائل المحفوظة')}${st.allow_groups||adm?act('g','users','مجموعة جديدة'):''}${st.allow_channels||adm?act('c','mega','قناة جديدة'):''}<div class="pick">${ps.map(p=>person(p)).join('')||'<p class="empty">ما أضاف المدير أشخاص بعد</p>'}</div>`);
  const on=(k,f)=>{ const b=$(`[data-do=${k}]`,dlg); if(b) b.onclick=f; }, go=async id=>{ S=await DB.load(); openChat(id); };
  on('sv',()=>run(async()=>{ const id=await DB.startDirect(S.meId); dlg.close(); await go(id); }));
  on('g',()=>form('مجموعة جديدة','<label>اسم المجموعة<input name="t" maxlength="60" required></label>'+choose(ps),'إنشاء',async e=>go(await DB.createGroup(e.t.value.trim(),chosen()))));
  on('c',()=>form('قناة جديدة','<p>أنت تنشر، والمشتركون يقرون فقط.</p><label>اسم القناة<input name="t" maxlength="60" required></label>'+choose(ps),'إنشاء',async e=>go(await DB.createChannel(e.t.value.trim(),chosen())))); },
 profile(){ const m=me(), th=document.documentElement.dataset.theme; menu(`${av(m,'l')}<h2 style="text-align:center">${esc(m.name)}</h2><p class="num" style="text-align:center;margin:0 0 10px">@${esc(m.username)}</p>`+act('edit','edit','تعديل الاسم والصورة')+act('sch','wait','الرسائل المجدولة')+act('bl','ban','المحظورون عندي')+act('theme','eye',th==='dark'?'الوضع الفاتح':'الوضع الداكن')+(window.Notification&&!pushOn?act('bell','bell','تفعيل الإشعارات'):'')+act('out','out','خروج','danger')+`<p class="note" style="border-radius:12px;margin:12px 0 0">${NOTICE}</p>`+footer,{edit,theme(){ const d=th?th==='dark':matchMedia('(prefers-color-scheme:dark)').matches; setTheme(d?'light':'dark'); },bell(){ run(enablePush); },sch:scheduledList,bl:blockedList,out(){ ask('خروج من الحساب؟','تحتاج اليوزر وكلمة السر حتى ترجع.','خروج',leave); }});
  function edit(){ form('حسابي',`<label>الصورة<input type="file" name="a" accept="image/*"></label><label>الاسم<input name="n" maxlength="60" value="${esc(m.name)}" required></label><label>نبذة<input name="b" maxlength="160" value="${esc(m.bio)}"></label>`,'حفظ',async e=>{ const f=e.a.files[0]; await DB.profile({name:e.n.value.trim(),bio:e.b.value.trim()},f&&await shrink(f,480),m.avatar_path); S=await DB.load(); list(); toast('انحفظ'); }); } },
 search(){ const id=cur||over; sheet('<h2>بحث بالمحادثة</h2><input id="sq" type="search" placeholder="اكتب كلمة"><div class="pick" id="sr"></div>'); let t; $('#sq').focus(); $('#sq').oninput=e=>{ clearTimeout(t); const v=e.target.value.trim(); t=setTimeout(()=>v.length>1&&run(async()=>{ const r=await DB.find(id,v); if(!$('#sr')) return; $('#sr').innerHTML=r.map(m=>`<button class="row" data-g="${esc(m.id)}"><span class="t"><b>${esc(who(m.sender_id).name)}</b><span>${esc(m.body)}</span></span><span class="m">${short(m.created_at)}</span></button>`).join('')||'<p class="empty">ماكو نتائج</p>'; $$('[data-g]',dlg).forEach(b=>b.onclick=()=>{ dlg.close(); jump(b.dataset.g); }); }),300); }; },
 menu(){ const c=chat(cur), m=mem(cur); const pr=c.kind==='direct'&&!isSaved(c)?peer(c):null, bk=pr&&S.blocks.includes(pr.id); menu(act('find','find','بحث بالمحادثة')+act('pin','pin',m.pinned?'إلغاء التثبيت':'تثبيت بأعلى القائمة')+act('mute','bell',m.muted?'تشغيل التنبيه':'كتم التنبيه')+act('clear','bin','مسح المحادثة من عندي')+(canPin(c)?act('ttl','wait','الحذف التلقائي: '+ttlName(c.ttl_seconds)):'')+(pr?act('blk','ban',bk?'رفع الحظر':'حظر الشخص',bk?'':'danger'):'')+(c.kind!=='direct'&&!c.official?act('exit','out','مغادرة','danger'):''),{find:A.search,ttl(){ ttlMenu(c); },blk(){ const f=async()=>{ await DB.block(pr.id,!bk); S=await DB.load(); toast(bk?'انرفع الحظر':'انحظر'); }; bk?run(f):ask('حظر '+esc(pr.name)+'؟','ما يكدر يراسلك أو يتصل بيك، وأنت هم ما تكدر تراسله.','حظر',f); },pin:()=>run(async()=>{ await DB.member(cur,{pinned:!m.pinned}); m.pinned=!m.pinned; list(); }),mute:()=>run(async()=>{ await DB.member(cur,{muted:!m.muted}); m.muted=!m.muted; toast(m.muted?'انكتمت':'اشتغل التنبيه'); }),clear(){ ask('مسح المحادثة؟','تنمسح من عندك فقط، وتبقى عند الطرف الآخر.','مسح',async()=>{ const t=new Date().toISOString(); await DB.member(cur,{cleared_at:t,last_read_at:t}); m.cleared_at=t; rows=[]; more=false; msgs(); S=await DB.load(); list(); }); },exit(){ ask('مغادرة؟','ما توصلك رسائلها بعد.','مغادرة',async()=>{ await DB.removeMember(cur,S.meId); S=await DB.load(); closeChat(); }); }}); },
 info(){ if(over) return; const c=chat(cur); if(c.kind==='direct'){ const p=peer(c); if(isSaved(c)) return gallery(c.id); sheet(`${av(p,'l')}<h2 style="text-align:center">${esc(p.name)}</h2><p style="text-align:center"><span class="num">@${esc(p.username||'')}</span><br>${esc(p.bio||'')}<br>${seen(p)}</p>${act('gal','img','الصور والملفات')}`); $('[data-do=gal]',dlg).onclick=()=>gallery(c.id); return; }
  const ms=S.members.filter(m=>m.chat_id===c.id), own=c.kind!=='direct'&&!c.official&&(isAdm()||mem(c.id)?.role==='owner'); sheet(`${av(c,'l')}<h2 style="text-align:center">${esc(c.title)}</h2>${own?act('ren','edit','تغيير الاسم')+act('add','plus','إضافة أعضاء'):''}${act('gal','img','الصور والملفات')}<div class="pick">${ms.map(m=>{ const p=who(m.user_id); return `<div class="row">${av(p,'s',online(p))}<span class="t"><b>${esc(p.name)}</b><span>${m.role==='owner'?'المالك':seen(p)}</span></span>${own&&m.user_id!==S.meId?`<button class="ic danger" data-kick="${esc(m.user_id)}" aria-label="إخراج ${esc(p.name)}">${ic('x')}</button>`:''}</div>`; }).join('')}</div>`);
  const re=async()=>{ S=await DB.load(); list(); head(); }; const o=k=>$(`[data-do=${k}]`,dlg);
  o('gal').onclick=()=>gallery(c.id);
  if(own){ o('ren').onclick=()=>form('تغيير الاسم',`<input name="t" maxlength="60" value="${esc(c.title)}" required aria-label="الاسم">`,'حفظ',async e=>{ await DB.renameGroup(c.id,e.t.value.trim()); await re(); }); o('add').onclick=()=>form('إضافة أعضاء',choose(S.profiles.filter(p=>!ms.some(m=>m.user_id===p.id))),'إضافة',async()=>{ await DB.addMembers(c.id,chosen()); await re(); }); $$('[data-kick]',dlg).forEach(b=>b.onclick=()=>ask('إخراج '+esc(who(b.dataset.kick).name)+'؟','يطلع وما يشوف الرسائل الجديدة.','إخراج',async()=>{ await DB.removeMember(c.id,b.dataset.kick); await re(); })); } },
};
addEventListener('click',async e=>{ const t=e.target.closest('[data-vote],[data-voters],[data-goto],[data-a],[data-chat],[data-user],[data-rx],[data-view],[data-file],[data-jump],a,video,audio,[data-msg]'); if(!t||!S) return; const d=t.dataset;
  if(d.vote) return castVote(d.vote,+d.o); if(d.voters) return voters(d.voters); if(d.goto){ q=''; if($('#q')) $('#q').value=''; await openChat(d.in); return jump(d.goto); } if(d.a) return A[d.a]?.(); if(d.chat) return openChat(d.chat); if(d.rx) return react(d.rx,d.e); if(d.jump) return jump(d.jump); if(d.view||d.file){ const m=rows.find(r=>r.id===(d.view||d.file)); return m?.failed?deliver(m):openFile(m); } if(d.msg) return msgMenu(d.msg);
  if(d.user&&!d.adm) run(async()=>{ const id=await DB.startDirect(d.user); if(dlg.open) dlg.close(); S=await DB.load(); q=''; if($('#q')) $('#q').value=''; await openChat(id); }); });
addEventListener('contextmenu',e=>{ const b=e.target.closest('[data-msg]'); if(b&&S){ e.preventDefault(); if(!dlg.open) msgMenu(b.dataset.msg); } });

// ---------- start ----------
function setTheme(t){ document.documentElement.dataset.theme=t; try{ localStorage.setItem('wasl-theme',t); }catch{} }
try{ const t=localStorage.getItem('wasl-theme'); if(t) setTheme(t); }catch{}
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
async function start(){ try{ if(await DB.session()) return await enter(); const s=await DB.status(); s.needs_setup&&ADMIN?setup(s.app_name):login(s.app_name); }catch(e){ console.warn(e); if(/bad_login|only_admin/.test(e.message)) return; stop(say(e)); $('#again').onclick=start; } }
addEventListener('DOMContentLoaded',start);
