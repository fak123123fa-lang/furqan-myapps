// kept early: the browser offers installation once, right after the page loads
let installAsk=null; addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); installAsk=e; window.installReady?.(); });
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const ADMIN=!!window.WASL_ADMIN;
const root=$('#root'), dlg=$('#dlg');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const I={
 shr:'<path d="M12 15V4M8 7.500 12 3.500l4 4M7 11H5.500v9h13v-9H17"/>',bmk:'<path d="M7 4h10v16l-5-4-5 4z"/>',
 dnl:'<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 19.500h14"/>',
 play:'<path d="M8 5.500l11 6.500-11 6.500z" fill="currentColor"/>',pause:'<path d="M8.500 6v12M15.500 6v12" stroke-width="3.500"/>',
 back:'<path d="M9 5l7 7-7 7"/>',send:'<path d="M4 12L20 4l-5 16-3.5-6.5zM11.500 13.500L20 4"/>',clip:'<path d="M20 11l-8.500 8.500a5 5 0 0 1-7-7L13 4a3.400 3.400 0 0 1 4.800 4.800l-8.300 8.300a1.700 1.700 0 0 1-2.400-2.400L14.500 7.300"/>',spk:'<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>',ear:'<path d="M4 9v6h4l5 4V5L8 9zM20 9l-4 6M16 9l4 6"/>',mute:'<path d="M9 5a3 3 0 0 1 6 0v5M15 13.500a3 3 0 0 1-5.400 1.800M9 9.500V11a3 3 0 0 0 .100.800M12 19v2M8 21h8M4 4l16 16"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
 more:'<path d="M12 5.500v.01M12 12v.01M12 18.500v.01" stroke-width="3"/>',plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',sync:'<path d="M20 11a8 8 0 0 0-14.500-3.500L4 9M4 4v5h5M4 13a8 8 0 0 0 14.500 3.500L20 15M20 20v-5h-5"/>',shield:'<path d="M12 3l7.500 3v5.500c0 4.500-3 7.800-7.500 9.500-4.500-1.700-7.500-5-7.500-9.500V6zM9 12l2.200 2.200L15.200 10"/>',
 reply:'<path d="M14 7l5 5-5 5M19 12H10a5 5 0 0 0-5 5v1"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2.500"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',edit:'<path d="M4 20l1-4.500L16 4.500 19.500 8 8.500 19z"/>',fwd:'<path d="M10 7l-5 5 5 5M5 12h9a5 5 0 0 1 5 5v1"/>',bin:'<path d="M5 7h14M10 4h4M7 7l1 13h8l1-13"/>',eye:'<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
 file:'<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>',one:'<path d="M5 13l4 4L19 7"/>',two:'<path d="M2 13l4 4L15 7M11 16l1 1L22 7"/>',lock:'<rect x="5" y="10" width="14" height="10" rx="3"/><path d="M8 10V7.500a4 4 0 0 1 8 0V10M12 14v2.500"/>',wait:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',find:'<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',down:'<path d="M6 9l6 6 6-6"/>',pin:'<path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/>',brush:'<path d="M14 4l6 6-8.500 8.500-6-6zM5.500 12.500L4 20l7.500-1.500M11 7l6 6"/>',check:'<circle cx="12" cy="12" r="8.500"/><path d="M8 12.500l2.800 2.800L16 9.500"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4"/>',out:'<path d="M14 4h5v16h-5M4 12h11M8 8l-4 4 4 4"/>',users:'<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.300.8 3.500 2.700 3.500 5.500"/>',key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3"/>',ban:'<circle cx="12" cy="12" r="8.500"/><path d="M6 6l12 12"/>',phone:'<path d="M6 3h3l2 5-2.500 1.500a11 11 0 0 0 5 5L15 12l5 2v3a3 3 0 0 1-3 3A14 14 0 0 1 3 6a3 3 0 0 1 3-3z"/>',smile:'<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 0 0 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/>',cam:'<rect x="3" y="6" width="12" height="12" rx="2.500"/><path d="M15 11l6-3.500v9L15 13z"/>',poll:'<path d="M5 20v-8M12 20V4M19 20v-5" stroke-width="3"/>',geo:'<path d="M12 21s-7-6-7-11.500a7 7 0 0 1 14 0C19 15 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',save:'<path d="M6 3h12v18l-6-5-6 5z"/>',img:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.500" cy="9.500" r="1.500"/><path d="M4 18l5.500-5 3.500 3 3-2.500 4.500 4"/>',flip:'<path d="M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4"/>',mega:'<path d="M4 10v4h3l8 5V5l-8 5zM18 9a4 4 0 0 1 0 6"/>',
 box:'<rect x="3" y="4" width="18" height="5" rx="1.500"/><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/>',pen:'<path d="M12 5H7a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3v-5M10 14l1-3.500L18.500 3 21 5.500 13.500 13z"/>',me:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.6-4.200 3.600-6 7.500-6s6.900 1.800 7.500 6"/>',
 chat:'<path d="M4 5h16v11H11l-5 4v-4H4z"/>',
};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const logo='<svg class="logo" viewBox="0 0 96 96" aria-hidden="true" style="stroke:none"><defs><linearGradient id="pg1" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#5fd9dc"/><stop offset="1" stop-color="#fff"/></linearGradient><linearGradient id="pg2" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#29b8bd"/><stop offset="1" stop-color="#0c8a92"/></linearGradient></defs><path d="M89 9L7 42.500 33 55z" fill="url(#pg1)"/><path d="M89 9L33 55l3.500 28L47 66z" fill="#0a6f78"/><path d="M89 9L42 61l24 23z" fill="url(#pg2)"/></svg>';
// ---------- ready stickers: drawn on the phone itself, so they need no download and move at once ----------
const PACK=[['👋','هلا والله','wv'],['🌹','صباح الورد','fl'],['🌙','تصبح على خير','fl'],['☕','تفضل چاي','fl'],['❤️','تدلل','bt'],['🙏','شكراً جزيلاً','bn'],['👏','عاشت ايدك','bt'],['😂','متت ضحك','sh'],['🥰','حبيبي','bt'],['😢','مشتاقلك','fl'],['👍','صار، تم','bn'],['👌','على راسي','bn'],['🤲','الله يخليك','fl'],['✨','ما شاء الله','sp'],['🎉','ألف مبروك','sh'],['🎂','عيد ميلاد سعيد','bn'],['🚗','بالطريق','dr'],['⏳','لحظة وأجيك','sp'],['📞','اتصل بيّ','sh'],['🤔','وينك؟','wv'],['😴','نعسان','fl'],['🍽️','جوعان','bn'],['💪','كفو','bt'],['🔥','نار','bt'],['😡','زعلان','sh'],['🤝','اتفقنا','bn'],['🌧️','مطر برّا','fl'],['☀️','حر موت','sp'],['📚','دا أدرس','bn'],['💼','بالدوام','bn'],['🇮🇶','العراق','wv'],['🕌','جمعة مباركة','fl'],
['😂','','sh'],['❤️','','bt'],['😍','','bt'],['🤣','','sp'],['😭','','sh'],['😘','','bn'],['🥳','','bn'],['😎','','wv'],['🤩','','bt'],['😱','','sh'],['🤗','','bn'],['😜','','wv'],['🙈','','bn'],['💔','','sh'],['💯','','bt'],['🎁','','bn'],['🌹','','fl'],['⭐','','sp'],['🚀','','up'],['⚽','','sp'],['🐱','','wv'],['🦋','','fl'],['🌸','','sp'],['💐','','wv']];
const Z4='\u200b\u200c\u200d\u2060', stkBody=n=>`${PACK[n][0]}${PACK[n][1]?' '+PACK[n][1]:''}\u2063${[...n.toString(4)].map(x=>Z4[x]).join('')}\u2063`;
const stkOf=t=>{ const m=/\u2063([\u200b\u200c\u200d\u2060]{1,5})\u2063$/.exec(t||''); if(!m) return null; const n=parseInt([...m[1]].map(c=>Z4.indexOf(c)).join(''),4); return PACK[n]||null; };
const stkHTML=s=>`<span class="ps ${s[1]?'':'solo'}"><i class="${s[2]}">${s[0]}</i>${s[1]?`<b>${esc(s[1])}</b>`:''}</span>`;
const ERR={bad_login:'اليوزر أو كلمة السر غير صحيحة',blocked:'هذا الحساب محظور، راجع المدير',maintenance:'التطبيق متوقف مؤقتاً للصيانة',weak_password:'كلمة السر لازم 6 أحرف أو أكثر',phone_used:'هذا الرقم مسجّل لحساب آخر',bad_phone:'رقم الهاتف غير صحيح، مثال: 07701234567',bad_name:'اكتب الاسم',bad_code:'رمز التفعيل غير صحيح',bad_input:'أكمل الرقم والاسم',media_off:'المدير أوقف إرسال الصور والملفات',voice_off:'المدير أوقف الرسائل الصوتية',groups_off:'المدير أوقف إنشاء المجموعات',not_allowed:'ما عندك صلاحية لهذا الإجراء',is_admin:'ما يصير هذا الإجراء على حساب المدير',too_big:'الملف أكبر من الحد المسموح',mic:'اسمح للتطبيق باستخدام المايكروفون',bad_user:'اليوزر: 3 حروف إنجليزية أو أكثر، ويكدر يكون بيه أرقام و _',user_used:'هذا اليوزر مأخوذ، اختر غيره',polls_off:'المدير أوقف التصويتات',channels_off:'المدير أوقف إنشاء القنوات',calls_off:'المكالمات غير متاحة ويا هذا الشخص',call_over:'انتهت المكالمة',story_empty:'اكتب شي أو اختر صورة',slow_down:'محاولات كثيرة، انتظر دقيقة',pick_one:'اختر محادثة وحدة على الأقل',only_admin:'هذا الحساب مو حساب المدير'};
const say=e=>{ const m=e?.message||String(e); return ERR[Object.keys(ERR).find(k=>m.includes(k))]||(/row-level/.test(m)?ERR.not_allowed:e?.net||/fetch|network/i.test(m)||navigator.onLine===false?'ماكو اتصال بالإنترنت، حاول مرة ثانية':'صار خطأ، حاول مرة ثانية'); };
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
const who=id=>S.profiles.find(p=>p.id===id)||{name:id?'عضو سابق':'حساب محذوف',id:'x'}, chat=id=>S.chats.find(c=>c.id===id), mem=(c,u=S.meId)=>S.members.find(m=>m.chat_id===c&&m.user_id===u);
const peer=c=>{ const ids=c.users||S.members.filter(m=>m.chat_id===c.id).map(m=>m.user_id); return who(ids.find(u=>u!==S.meId)??ids[0]); };
const isSaved=c=>c.kind==='direct'&&!c.users&&S.members.filter(m=>m.chat_id===c.id).every(m=>m.user_id===S.meId);
const title=c=>isSaved(c)?'الرسائل المحفوظة':c.kind==='direct'?(c.users?c.users.map(u=>who(u).name).join(' و '):peer(c).name):c.title;
const online=p=>p.last_seen&&Date.now()-new Date(p.last_seen)<1e5, prev=id=>S.previews.find(p=>p.chat_id===id)||{};
const seen=p=>online(p)?'متصل الآن':p.last_seen?'آخر ظهور '+(ago(p.last_seen)<=0?tm.format(new Date(p.last_seen)):day(p.last_seen)):'ما دخل بعد';
const HUE=['#a63d57','#b4572a','#7d6320','#2f7566','#33689a','#75539a','#9a4480'];
const av=(o,c='',dot)=>{ const n=o.name||o.title||'؟', h=HUE[[...String(o.id)].reduce((a,x)=>a+x.charCodeAt(0),0)%HUE.length]; return `<span class="av ${c}" style="background-color:${h}"${o.avatar_path?` data-av="${esc(o.avatar_path)}"`:''}>${o.avatar_path?'':esc([...n.replace(/^(أم|أبو|ابو|ام) |^ال(?=..)/,'')][0])}${dot?'<i></i>':''}</span>`; };
const gist=m=>!m?'ابدأ المحادثة':m.deleted_at?'رسالة محذوفة':({image:'صورة',video:'فيديو',voice:'رسالة صوتية',file:m.file_name||'ملف',poll:'تصويت',location:'موقع',call:callText(m)}[m.kind]||'')+(m.kind!=='text'&&m.body?': ':'')+(m.body||'');
const callText=m=>{ const v=m.meta?.video?'مكالمة فيديو':'مكالمة صوتية', st=m.meta?.status; return st==='ended'?`${v}، ${secs(m.duration||0)}`:st==='declined'?v+' مرفوضة':v+' فائتة'; };

// keyed update: only touches the elements whose HTML changed, so a playing video or voice note is not interrupted
function patch(box,items){
  for(const e of [...box.children]) if(!e.dataset.k) e.remove();
  const old=new Map([...box.children].map(e=>[e.dataset.k,e])); let at=box.firstChild; const fresh1=[];
  for(const [k,h] of items){
    let e=old.get(k); old.delete(k);
    if(!e||e._h!==h){ const t=document.createElement('template'); t.innerHTML=h; const n=t.content.firstElementChild; n.dataset.k=k; n._h=h; if(e){ if(at===e) at=n; e.replaceWith(n); } else if(n.classList.contains('b')) fresh1.push(n); e=n; }
    if(e===at) at=at.nextSibling; else box.insertBefore(e,at);
  }
  old.forEach(e=>e.remove()); if(box._live&&fresh1.length&&fresh1.length<4&&!matchMedia('(prefers-reduced-motion:reduce)').matches) fresh1.forEach(n=>n.animate?.([{opacity:0,transform:'translateY(16px) scale(.97)'},{opacity:1,transform:'none'}],{duration:190,easing:'cubic-bezier(.2,.8,.3,1)'})); media(box);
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
async function leave(){ clearInterval(beat); hangup(); await dropPush(); await forget(); await run(()=>DB.logout()); S=cur=over=null; drafts={}; login(); }

const CK='wasl-cache', keep=()=>{ if(!ADMIN) try{ localStorage.setItem(CK,JSON.stringify(S)); }catch{} };
async function gateCheck(){ const m=me();
  if(!m||(ADMIN&&!isAdm())){ await DB.logout(); S=null; await forget(); login(); return m?'only_admin':'bad_login'; }
  if(m.is_blocked){ stop(ERR.blocked); return 'blocked'; }
  if(S.settings.maintenance&&!isAdm()){ stop(ERR.maintenance); return 'maintenance'; }
  if(!S.chats.length&&!await DB.alive()){ await DB.logout(); S=null; await forget(); login(); toast('انتهت الجلسة، ادخل من جديد'); return 'out'; }
}
function begin(){ clearInterval(beat); beat=setInterval(()=>{ if(!document.hidden){ DB.touch().catch(()=>{}); if(S&&$('.side')){ list(); sub(); } if(cur&&rows.some(gone)){ rows=rows.filter(r=>!gone(r)); msgs(); } } },6e4);
  if(ADMIN) return; DB.onOut=async()=>{ if(!S) return; S=null; cur=null; await forget(); login(); toast('انتهت الجلسة، ادخل من جديد'); }; DB.listen(onEvent); setTimeout(checkPush,2500); trim();
  const c=new URLSearchParams(location.search).get('chat'); if(c){ history.replaceState(null,'',location.pathname); if(chat(c)) openChat(c); } DB.pendingCall().then(x=>x&&ring(x)).catch(()=>{}); }
async function enter(){
  if(!ADMIN&&!S) try{ const c=JSON.parse(localStorage.getItem(CK)); if(c&&c.meId===await DB.session()&&c.profiles.find(p=>p.id===c.meId)?.accepted_notice_at){ S=c; await loadOut(); shell(); DB.touch().catch(()=>{}); begin(); setNet(navigator.onLine===false?'off':'sync'); sync(); return; } }catch(e){ console.warn(e); }
  S=await DB.load(); const g=await gateCheck(); if(g){ if(/only_admin|bad_login/.test(g)) throw new Error(g); return; }
  keep(); DB.touch().catch(()=>{}); if(!ADMIN) await loadOut(); shell(); begin(); if(!ADMIN){ pump(); prefetch(); }
}
const gone=m=>m.expires_at&&new Date(m.expires_at)<=new Date();

// ---------- live updates ----------
let rt; const resync=()=>{ clearTimeout(rt); rt=setTimeout(sync,250); };
async function onEvent(t,ev,n,o){
  if(!S) return;
  if(t==='rt'){ rtOK=ev; return; }
  // a change that lands while a sync is loading would be overwritten by the older snapshot, so sync once more
  if(syncing&&/^(members|messages|chats)$/.test(t)) again=true;
  if(t==='resync') return resync();
  if(t==='calls') return callEvent(ev,n);
  if(t==='stories') return resync();
  if(t==='messages'){
    if(ev==='UPDATE'&&chat(n.chat_id)?.pinned_message===n.id) setTimeout(pinbar);
    if(ev==='DELETE') return; if(cur!==n.chat_id) stash(n);
    const c=chat(n.chat_id), open=cur===n.chat_id&&!document.hidden;
    if(ev==='INSERT'&&n.sender_id!==S.meId){
      if(c){ const p=prev(c.id); p.last=n; if(!open||over) p.unread=(p.unread||0)+1; list(); if(!open) ping(c,n); } else if(over!==n.chat_id) return isAdm()?undefined:resync();
    } else if(c&&prev(c.id).last?.id===n.id){ prev(c.id).last=n; list(); }
    if(cur===n.chat_id||over===n.chat_id){
      const i=rows.findIndex(r=>r.id===n.id);
      if(i>=0&&n.deleted_at) dropMedia(rows[i].file_path); if(i>=0) rows[i]={...n,reactions:n.deleted_at?[]:rows[i].reactions,poll_votes:rows[i].poll_votes,local:n.deleted_at?null:rows[i].local}; else if(ev==='INSERT') rows.push({...n,reactions:[],poll_votes:[]}); else return; rows.sort((a,b)=>!!a.pending-!!b.pending||a.created_at.localeCompare(b.created_at));
      delete typingAt[n.sender_id]; const s=bottom(); msgs(); if(s) toEnd(); if(open&&!over) markRead();
    }
  } else if(t==='reactions'){
    const k=ev==='DELETE'?o:n, r=rows.find(r=>r.id===k.message_id); if(!r) return; r.reactions=(r.reactions||[]).filter(x=>x.user_id!==k.user_id); if(ev!=='DELETE') r.reactions.push({user_id:n.user_id,emoji:n.emoji}); const s=bottom(); msgs(); if(s) toEnd();
  } else if(t==='poll_votes'){
    const k=ev==='DELETE'?o:n, r=rows.find(r=>r.id===k.message_id); if(!r) return; r.poll_votes=(r.poll_votes||[]).filter(x=>x.user_id!==k.user_id); if(ev!=='DELETE') r.poll_votes.push({user_id:n.user_id,option:n.option}); msgs();
  } else if(t==='members'&&ev==='UPDATE'){ const m=mem(n.chat_id,n.user_id); if(m){ const wide=m.role!==n.role; Object.assign(m,n); if(cur===n.chat_id) msgs(); if(prev(n.chat_id).last?.sender_id===S.meId) list(); if(wide) resync(); } }
  else if(t==='profiles'&&ev==='UPDATE'){ const p=S.profiles.find(p=>p.id===n.id); if(!p) return resync(); const big=p.is_blocked!==n.is_blocked||p.name!==n.name||p.avatar_path!==n.avatar_path; Object.assign(p,n); if(n.id===S.meId&&n.is_blocked) return stop(ERR.blocked); if(big){ list(); if(cur) msgs(); } sub(); }
  else if(t==='chats'&&ev==='UPDATE'){ const c=chat(n.id); if(c){ const ch=c.title!==n.title||c.pinned_message!==n.pinned_message||c.ttl_seconds!==n.ttl_seconds; Object.assign(c,n); if(ch){ list(); if(cur===n.id){ head(); pinbar(); } } } }
  else if(t==='members'&&isAdm()&&ev==='INSERT'&&n.user_id!==S.meId&&!chat(n.chat_id)) return;
  else resync();
}
function ping(c,m){
  if(isMuted(c.id)) return; const total=S.previews.reduce((a,p)=>a+(p.unread||0),0); document.title=(total?`(${total}) `:'')+S.settings.app_name;
  if(document.hidden&&window.Notification?.permission==='granted'){ const o={body:(c.kind==='direct'?'':who(m.sender_id).name+': ')+gist(m),tag:c.id,icon:'icon-192.png',dir:'rtl'}; navigator.serviceWorker?.ready.then(r=>r.showNotification(title(c),o)).catch(()=>{}); }
}
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&S){ if(ADMIN) return; DB.touch().catch(()=>{}); sync(); } });
addEventListener('online',()=>{ if(S&&!ADMIN){ tries=0; sync(); pump(); } });
const markRead=()=>{ const p=prev(cur); if(p) p.unread=0; const m=mem(cur); if(!m) return; const t=rows.at(-1)?.created_at; if(!t||new Date(t)<=new Date(m.last_read_at)) return; m.last_read_at=t; DB.member(cur,{last_read_at:t}).catch(()=>{}); list(); document.title=S.settings.app_name; };

// ---------- shell + chat list ----------
const FILT={all:'الكل',unread:'غير مقروءة',direct:'خاصة',group:'مجموعات',channel:'قنوات'};
function shell(){
  document.title=S.settings.app_name+(ADMIN?' · الإدارة':'');
  if(!isAdm()&&filter!=='unread') filter='all'; sideV='chats'; inArch=false;
  if(ADMIN){ if(!over) return panel(); root.innerHTML='<div class="shell solo open"><main class="main" id="main"></main></div>'; return openChat(over,true); }
  root.innerHTML=`<div class="shell"><aside class="side"><header class="top" id="tp"></header><div class="view" id="vw"></div><nav class="tabs2" id="tn" aria-label="التنقل"></nav></aside><main class="main" id="main"></main></div>`; drawSide();
  cur?openChat(cur):blank();
}
let found=[];
function bindList(){
  $$('[data-f]').forEach(b=>b.onclick=()=>{ filter=b.dataset.f; $$('[data-f]').forEach(x=>x.classList.toggle('on',x===b)); list(); });
  let t; $('#q').oninput=e=>{ q=e.target.value.trim(); found=[]; list(); clearTimeout(t); if(q.length>1) t=setTimeout(async()=>{ const v=q; try{ const f=await DB.findAll(v); if(v===q){ found=f.filter(m=>chat(m.chat_id)); list(); } }catch{} },350); };
  list();
}
const blank=()=>{ $('#main').innerHTML=`<div class="empty">${ic('chat')}<p>اختر محادثة من القائمة</p></div>`; };
let keepT; function list(){
  const box=$('#list'); if(!box) return tabs2(); clearTimeout(keepT); keepT=setTimeout(()=>S&&netS&&keep(),800);
  if(sideV!=='chats') return tabs2(); const arc=S.chats.filter(c=>mem(c.id)?.archived); if(inArch&&!arc.length){ inArch=false; drawTop(); }
  const cs=S.chats.filter(c=>(q||!!mem(c.id)?.archived===inArch)&&title(c).includes(q)&&inFilter(c)).map(c=>({c,p:prev(c.id),m:mem(c.id)||{}})).filter(x=>q||x.c.kind!=='direct'||x.p.last||x.c.id===cur||isSaved(x.c)).sort((a,b)=>(b.m.pinned-a.m.pinned)||String(b.p.last?.created_at||'').localeCompare(String(a.p.last?.created_at||'')));
  const out=cs.map(({c,p,m})=>{ const sv=isSaved(c), o=sv?{id:'saved',title:'★'}:c.kind==='direct'?peer(c):c, l=p.last, mine=l?.sender_id===S.meId;
    return [c.id,`<button class="row cr${c.id===cur?' on':''}${p.unread&&!isMuted(c.id)?' un':''}${mem(c.id)?.pinned?' pin1':''}" data-chat="${esc(c.id)}">${av(o,'',!sv&&c.kind==='direct'&&online(o))}<span class="t"><b>${esc(title(c))}</b><span>${drafts[c.id]?.trim()&&c.id!==cur?`<em>مسودة</em> ${esc(drafts[c.id].trim().slice(0,90))}</span></span>`:`${l&&!l.deleted_at&&!sv&&l.kind!=='call'&&c.kind!=='channel'?(mine?'أنت: ':c.kind==='group'?esc(who(l.sender_id).name)+': ':''):''}${esc(gist(l))}</span></span>`}<span class="m"><span class="tm">${l&&mine&&!l.deleted_at&&!sv&&l.kind!=='call'&&c.kind!=='channel'?tick(l):''}${l?short(l.created_at):''}</span>${isMuted(c.id)?ic('bell').replace('<svg','<svg class="mu"'):''}${p.unread?`<span class="cnt${isMuted(c.id)?' q':''}">${p.unread}</span>`:m.pinned?ic('pin').replace('<svg','<svg class="pn"'):''}</span></button>`]; });
  if(q){ if(found.length){ out.push(['h2','<div class="head">الرسائل</div>']); found.forEach(m=>out.push(['f'+m.id,`<button class="row" data-goto="${esc(m.id)}" data-in="${esc(m.chat_id)}"><span class="t"><b>${esc(title(chat(m.chat_id)))}</b><span>${esc(m.body)}</span></span><span class="m">${short(m.created_at)}</span></button>`])); } }
  if(!q&&!inArch&&arc.length&&filter==='all'){ const n=arc.reduce((a,c)=>a+(prev(c.id).unread||0),0); out.unshift(['arch',`<button class="row cr ar" data-a="arch"><span class="av">${ic('box')}</span><span class="t"><b>الأرشيف</b><span>${esc(arc.map(title).join('، '))}</span></span><span class="m">${n?`<span class="cnt">${n}</span>`:''}</span></button>`]); }
  tabs2(); nowOn();
  if(!out.length) out.push(['e',`<div class="empty"><p>${q?'ماكو نتائج':'ماكو محادثات بعد'}</p>${q?'':'<button class="primary" data-a="new">ابدأ محادثة</button>'}</div>`]);
  patch(box,out);
}
const person=(p,x='')=>`<button class="row" data-user="${esc(p.id)}">${av(p,'s',online(p))}<span class="t"><b>${esc(p.name)}</b><span>${esc(p.bio||(p.username?'@'+p.username:''))}</span></span>${x}</button>`;

// ---------- chat ----------
const nav=n=>{ try{ history.pushState({w:n},''); }catch{} };
let skip=0; const back=w=>{ try{ if(history.state?.w===w){ skip++; history.back(); } }catch{} };
addEventListener('popstate',()=>{ if(skip){ skip--; return; } if(sel1){ stopSel(); return nav('chat'); } if(dlg.open){ dlg.close(); if(cur||over) nav('chat'); return; } if(cur||over) closeChat(true); });
let sepAt=null;
async function openChat(id,spy=false){
  if(cur&&$('#txt')) drafts[cur]=$('#txt').value;
  const fresh=!cur&&!over; over=spy?id:null; cur=spy?null:id; rows=spy?[]:withOut(id,cache.get(id)||[]); more=false; first=null; reply=editing=null; typingAt={}; sepAt=!spy&&prev(id).unread?mem(id)?.last_read_at:null;
  $('.shell').classList.add('open'); if(fresh||spy) nav('chat');
  $('#main').innerHTML=`<header class="bar" id="hd"></header>${spy?'<div class="note gold">وضع الإشراف</div>':''}<div id="pb"></div><div class="msgs" id="ms" aria-live="polite"></div><button class="ic down" data-a="end" aria-label="آخر الرسائل" hidden>${ic('down')}</button><div id="cx"></div><div class="comp" id="cp"></div>`; sel1=null; applyLook(id);
  head(); pinbar(); composer(); if(drafts[id]&&$('#txt')){ $('#txt').value=drafts[id]; grow(); }
  const box=$('#ms'), here=()=>(cur||over)===id&&$('#ms')===box; let seen=false;
  const place=()=>{ const s=$('.sep',box); if(s&&!seen){ seen=true; pinned=false; box.scrollTop=Math.max(0,s.offsetTop-box.offsetTop-70); lastTop=box.scrollTop; $('.down').hidden=bottom(); } else if(!seen||pinned) toEnd(); };
  box.onscroll=()=>{ if(bottom()) pinned=true; else if(box.scrollTop<lastTop-2) pinned=false; lastTop=box.scrollTop; $('.down').hidden=pinned||bottom(); if(box.scrollTop<160&&more) older(); };
  if(!spy) DB.watchTyping(id,u=>{ typingAt[u]=Date.now(); sub(); setTimeout(sub,4200); });
  if(rows.length){ msgs(); place(); } else box.innerHTML=[52,38,64,44,30].map((w,i)=>`<div class="b ${i%2?'me':'you'}"><div class="bub sk" style="width:${w}%"></div></div>`).join('');
  list();
  if(!cache.has(id)&&!spy){ const k=await KV.get('m:'+id); if(!here()) return; if(k?.length&&!cache.has(id)){ cache.set(id,k); rows=withOut(id,k); msgs(); place(); } }
  try{ const r=await DB.messages(id,null,cleared()); if(!here()) return; rows=spy?r.rows:withOut(id,late(id,r.rows)); more=r.more; first=r.first; msgs(); place(); if(!spy){ saveChat(id,rows); markRead(); } }
  catch(e){ if(!here()) return; if(!isNet(e)) toast(say(e)); if(rows.length) msgs(); else patch(box,[['e','<div class="empty"><p>ماكو شبكة، والمحادثة بعدها ما محفوظة بهاتفك.<br>تطلع وحدها أول ما ترجع الشبكة.</p></div>']]); if(!spy) sync(); }
  box._live=true;
}
const cleared=()=>over?null:mem(cur)?.cleared_at;
let busy=false, pinned=true, lastTop=0;
async function older(){ if(busy) return; busy=true; const id=cur||over; await run(async()=>{ const r=await DB.messages(id,first,cleared()); if((cur||over)!==id) return; const b=$('#ms'),h=b.scrollHeight-b.scrollTop; rows=[...r.rows,...rows]; more=r.more; if(r.first) first=r.first; b._live=false; msgs(); b._live=true; b.scrollTop=b.scrollHeight-h; }); busy=false; }
async function pull(){ const id=cur; try{ const r=await DB.messages(id,null,cleared()); if(cur!==id) return; const s=bottom(), old=r.rows[0]?rows.filter(x=>!x.pending&&!x.failed&&x.created_at<r.rows[0].created_at):[]; const keep=r.more&&old.length>0&&rows.some(x=>x.id===r.rows[0].id); rows=withOut(id,late(id,[...(keep?old:[]),...r.rows.map(x=>({...x,local:rows.find(y=>y.id===x.id)?.local}))])); if(!keep||!first){ more=r.more; first=rows[0]&&!rows[0].pending?rows[0].created_at:r.first; } msgs(); if(s) toEnd(); saveChat(id,rows); if(!document.hidden) markRead(); }catch{} }
function closeChat(popped){ if(cur&&$('#txt')) drafts[cur]=$('#txt').value; const spy=over; if(cur&&cache.has(cur)) saveChat(cur,rows); cur=over=null; sepAt=null; sel1=null; DB.watchTyping(null); if(spy){ tab='watch'; if(popped!==true) back('chat'); return panel(); } $('.shell')?.classList.remove('open'); if($('#main')) blank(); list(); if(popped!==true) back('chat'); applyNew(); }
const bottom=()=>{ const b=$('#ms'); return !b||b.scrollHeight-b.scrollTop-b.clientHeight<90; }, toEnd=()=>{ const b=$('#ms'); pinned=true; if(b){ b.scrollTop=b.scrollHeight; lastTop=b.scrollTop; } };
let overChat=null;
function head(){ const h=$('#hd'); if(!h) return; const c=over?overChat:chat(cur); if(!c) return; const sv=!over&&isSaved(c), o=sv?{id:'saved'}:c.kind==='direct'&&!over?peer(c):c, p2p=!over&&c.kind==='direct'&&!sv&&peer(c).id!=='x';
  h.innerHTML=`<button class="ic back" data-a="close" aria-label="رجوع"${over?' style="display:grid"':''}>${ic('back')}</button><button class="who" data-a="info">${av(sv?{id:'saved',title:'★'}:{...o,title:title(c)},'s')}<span class="t"><b>${esc(title(c))}</b><small id="sub"></small></span></button>${p2p&&S.settings.allow_calls?`<button class="ic" data-a="call" aria-label="مكالمة صوتية">${ic('phone')}</button><button class="ic" data-a="vcall" aria-label="مكالمة فيديو">${ic('cam')}</button>`:''}${over?`<button class="ic" data-a="search" aria-label="بحث">${ic('find')}</button>`:''}${over?'':`<button class="ic" data-a="menu" aria-label="خيارات">${ic('more')}</button>`}`; media(h); sub(); }
function sub(){ const e=$('#sub'); if(!e) return; const c=over?overChat:chat(cur); if(!c) return; const ty=Object.entries(typingAt).filter(([u,t])=>u!==S.meId&&Date.now()-t<4000).map(([u])=>who(u).name);
  if(netS!=='ok'&&!over){ e.textContent=netS==='off'?'بانتظار الشبكة…':'جاري التحديث…'; return; }
  e.textContent=ty.length?(c.kind==='direct'?'يكتب الآن…':ty[0]+' يكتب…'):over?'إشراف':isSaved(c)?'ملاحظاتك وملفاتك':c.kind==='direct'?seen(peer(c)):S.members.filter(m=>m.chat_id===c.id).length+(c.kind==='channel'?' مشترك':' أعضاء'); }

const link=s=>esc(s).replace(/https?:\/\/[^\s<]+/g,u=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
const pic=(m,k)=>{ const w=+m.meta?.w||4,h=+m.meta?.h||3,a=Math.min(1.9,Math.max(.62,w/h)),t=/^[A-Za-z0-9+/=]+$/.test(m.meta?.t||'')?m.meta.t:''; return `<div class="pic" data-view="${k}" style="aspect-ratio:${a.toFixed(3)};--w:${a<1?Math.round(300*a):280}px">${t?`<img class="th" src="data:image/jpeg;base64,${t}" alt="">`:''}${m.local?`<img class="ok" src="${m.local}" alt="صورة">`:`<img data-src="${esc(m.file_path)}" alt="صورة">`}${m.pending?`<span class="pg" data-pg="${k}">0%</span>`:!m.failed&&m.file_path&&!/^sticker/.test(m.file_name||'')?`<button class="psv" data-sv="${k}" aria-label="حفظ الصورة بالهاتف">${ic('dnl')}</button>`:''}</div>`; };
function bubble(m,grp,join,tail){
  const mine=m.sender_id===S.meId&&!over, c=over?overChat:chat(cur), k=esc(m.id); let b='';
  if(!mine&&!join&&(grp||over)) b+=`<div class="nm">${esc(who(m.sender_id).name)}</div>`;
  if(m.deleted_at) b+=`<p class="gone">${m.deleted_by_admin?'حذفها المدير':'رسالة محذوفة'}</p>`;
  else{
    if(m.forwarded) b+='<div class="fw">محوّلة</div>';
    if(m.reply_to){ const r=rows.find(x=>x.id===m.reply_to); b+=`<div class="q" data-jump="${esc(m.reply_to)}"><b>${esc(r?who(r.sender_id).name:'رسالة سابقة')}</b><span>${esc(r?gist(r):'اضغط للانتقال')}</span></div>`; }
    const p=m.local?`src="${m.local}"`:`data-src="${esc(m.file_path)}"`;
    if(m.kind==='image') b+=pic(m,k);
    if(m.kind==='video') { const t=/^[A-Za-z0-9+/=]+$/.test(m.meta?.t||'')?m.meta.t:''; b+=`<div class="vd"><video ${p} controls playsinline preload="${lite()?'none':'metadata'}"${t?` poster="data:image/jpeg;base64,${t}"`:''}${m.meta?.w?` style="aspect-ratio:${(+m.meta.w/+m.meta.h).toFixed(3)}"`:''}></video>${m.pending?`<span class="pg" data-pg="${k}">0%</span>`:''}</div>`; }
    if(m.kind==='voice') b+=voiceB(m,k);
    if(m.kind==='file') b+=`<button class="fl" data-file="${k}">${ic('file')}<span>${esc(m.file_name)}<small>${size(m.file_size)}${m.pending?` · <span data-pg="${k}">0%</span>`:''}</small></span></button>`;
    if(m.kind==='call') b+=`<div class="fl">${ic(m.meta?.video?'cam':'phone')}<span>${esc(callText(m))}</span>${!over&&c?.kind==='direct'&&S.settings.allow_calls?`<button class="cbk" data-cbk="${m.meta?.video?1:0}">${mine?'اتصل':'رد الاتصال'}</button>`:''}</div>`;
    if(m.kind==='location'&&m.meta) b+=`<a class="fl" href="https://www.google.com/maps?q=${+m.meta.lat},${+m.meta.lng}" target="_blank" rel="noopener noreferrer">${ic('geo')}<span>موقع<small>اضغط لفتح الخريطة</small></span></a>`;
    if(m.kind==='poll'){ const vs=m.poll_votes||[], mv=vs.find(v=>v.user_id===S.meId)?.option; b+=`<b dir="auto">${esc(m.body)}</b><div class="fw">تصويت علني</div>${(m.meta?.options||[]).map((o,i)=>{ const n=vs.filter(v=>v.option===i).length,pc=vs.length?Math.round(n/vs.length*100):0; return `<button class="opt${mv===i?' on':''}" data-vote="${k}" data-o="${i}"><i style="width:${pc}%"></i><span>${esc(o)}</span><b>${n?pc+'%':''}</b></button>`; }).join('')}<button class="fw" data-voters="${k}">${vs.length} صوت، شوف منو صوّت</button>`; }
    else if(m.kind==='text'&&stkOf(m.body)) b+=stkHTML(stkOf(m.body));
    else if(m.body) b+=/^(\p{Extended_Pictographic}|\p{Emoji_Component}){1,12}$/u.test(m.body)&&!/^[\d#*]+$/.test(m.body)?`<p class="big">${esc(m.body)}</p>`:`<p dir="auto">${link(m.body)}</p>`;
  }
  b+=`<div class="mt">${m.expires_at&&!m.deleted_at?ic('wait'):''}${m.edited_at&&!m.deleted_at?'معدّلة ':''}${m.failed?'<span class="danger">ما انرسلت، اضغط للإعادة</span>':tm.format(new Date(m.created_at))}${mine&&!m.deleted_at?(m.failed?'':over?'':tick(m)):''}</div>`;
  if(m.reactions?.length){ const g={}; m.reactions.forEach(r=>(g[r.emoji]??=[]).push(r.user_id)); b+=`<div class="rx">${Object.entries(g).map(([e,u])=>`<button data-rx="${k}" data-e="${esc(e)}" class="${u.includes(S.meId)?'on':''}">${esc(e)} ${u.length}</button>`).join('')}</div>`; }
  const act1=!over&&c&&!m.deleted_at&&!m.pending&&!m.failed&&m.kind!=='call', ps=!m.deleted_at&&(m.kind==='text'?stkOf(m.body):m.kind==='image'&&/^sticker/.test(m.file_name||'')), sd=act1?`<span class="sd">${mayPost(c)?`<button class="rp" data-rp="${k}" aria-label="رد على الرسالة">${ic('reply')}</button>`:''}${m.kind==='poll'?'':`<button class="rp" data-fp="${k}" aria-label="توجيه الرسالة">${ic('fwd')}</button>`}</span>`:'';
  return `<div class="b ${mine?'me':'you'}${join?' jn':''}${tail?'':' md'}">${mine?'':sd}<div class="bub${ps?' stkr':''}${/^sticker\.gif/.test(m.file_name||'')?' gifb':''}" data-msg="${k}">${b}</div>${mine?sd:''}</div>`;
}
function msgs(){ const b=$('#ms'); if(!b) return; if(rows.some(gone)) rows=rows.filter(m=>!gone(m)); const c=over?overChat:chat(cur), out=[]; let d='';
  let sep=false; const near=(a,b)=>a&&b&&a.sender_id===b.sender_id&&a.kind!=='call'&&b.kind!=='call'&&day(a.created_at)===day(b.created_at)&&Math.abs(new Date(b.created_at)-new Date(a.created_at))<3e5;
  rows.forEach((m,i)=>{ const x=day(m.created_at); if(x!==d){ d=x; out.push(['d'+new Date(m.created_at).toDateString(),`<div class="day"><span>${x}</span></div>`]); }
    if(sepAt&&!sep&&m.sender_id!==S.meId&&!m.pending&&new Date(m.created_at)>new Date(sepAt)){ sep=true; out.push(['sep','<div class="sep"><span>رسائل جديدة</span></div>']); }
    out.push([m.id,bubble(m,c?.kind==='group',near(rows[i-1],m)&&!(sep&&out.at(-1)[0]==='sep'),!near(m,rows[i+1]))]); });
  const l=rows.at(-1); if(l&&!over&&c?.kind==='direct'&&!isSaved(c)&&l.sender_id===S.meId&&!l.deleted_at&&l.kind!=='call'&&!l.failed) out.push(['seen',`<div class="seen${!l.pending&&readBy(l)?' y':''}">${l.pending?navigator.onLine===false?'تنرسل أول ما تتوفر الشبكة':'جاري الإرسال…':readBy(l)?'انفتحت':'بعدها ما انفتحت'}</div>`]);
  if(!rows.length) out.push(['e','<div class="empty"><p>ماكو رسائل بعد. قول هلا 👋</p></div>']); patch(b,out); if(sel1) paintSel(); }

// ---------- composer ----------
let micWait=false;
const mayPost=c=>c.kind!=='channel'||isAdm()||(!c.official&&mem(c.id)?.role==='owner');
let recd=null;
function composer(){ const f=$('#cp'); if(!f) return; const c=chat(cur); if(over||(c?.kind==='channel'&&!mayPost(c))){ f.innerHTML=over?'':'<p class="note" style="flex:1;margin:0;background:none">النشر لصاحب القناة فقط</p>'; f.hidden=!!over; return; }
  if(f.dataset.on||recd) return; f.dataset.on=1;
  f.innerHTML=`<input type="file" id="pick" multiple hidden><button class="ic" data-a="attach" aria-label="إرفاق صورة أو فيديو أو ملف">${ic('clip')}</button><div id="txt" class="tx emp" contenteditable="true" role="textbox" aria-multiline="true" aria-label="اكتب رسالة" data-ph="اكتب رسالة" dir="auto"></div><button class="ic" data-a="stk" aria-label="ملصقات و GIF">${ic('smile')}</button><button class="ic" data-a="mic" id="mic" aria-label="تسجيل صوت">${ic('mic')}</button><button class="ic send" data-a="send" id="snd" aria-label="إرسال" hidden>${ic('send')}</button>`;
  field($('#txt')); let last=0; $('#txt').oninput=()=>{ keyPics($('#txt')); grow(); if(Date.now()-last>2500){ last=Date.now(); DB.typing(cur); } };
  $('#txt').onkeydown=e=>{ if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){ e.preventDefault(); send(); } };
  $('#txt').onpaste=e=>{ const fs=[...e.clipboardData.files]; e.preventDefault(); if(fs.length) return fromKeys(fs); const x=e.clipboardData.getData('text/plain'); if(x) document.execCommand('insertText',false,x); };
  $('#pick').onchange=e=>{ sendFiles([...e.target.files]); e.target.value=''; };
}
// The box is an editable area, not a plain text field: only that lets a phone keyboard insert its own stickers and GIFs.
function field(t){ let end=false; const last=()=>{ end=false; const r=document.createRange(), s=getSelection(); r.selectNodeContents(t); r.collapse(false); s.removeAllRanges(); s.addRange(r); }; Object.defineProperty(t,'value',{configurable:true,get:()=>t.innerText.replace(/\u00a0/g,' ').replace(/\n$/,''),set:v=>{ t.textContent=v; end=true; if(document.activeElement===t) last(); }}); t.caret=()=>{ if(document.activeElement===t&&!t.contains(getSelection().anchorNode)) last(); }; t.focus=o=>{ HTMLElement.prototype.focus.call(t,o); t.caret(); }; t.addEventListener('focus',()=>{ if(end) setTimeout(last); }); }
async function fromKeys(fs){ if(!S.settings.allow_media) return toast(ERR.media_off); const big=[]; for(const f of fs){ let w=0,h=0; if(/^image\/(png|webp|gif)$/.test(f.type)&&f.size<3e6) try{ const b=await createImageBitmap(f); w=b.width; h=b.height; }catch{} if(w&&Math.max(w,h)<=720){ const r=reply?.id; reply=null; ctx(); await push({kind:'image',meta:{w,h},file_name:'sticker.'+f.type.split('/')[1],reply_to:r},f); if(f.type==='image/gif') libAdd([f],true); } else big.push(f); } if(big.length) sendFiles(big); }
function keyPics(t){ const l=[...t.querySelectorAll('img,picture')].filter(e=>!e.closest('picture')||e.tagName==='PICTURE'); if(!l.length) return; const src=l.map(e=>(e.tagName==='IMG'?e:e.querySelector('img'))?.src).filter(Boolean); l.forEach(e=>e.remove());
  Promise.all(src.map(async u=>{ const b=await (await fetch(u)).blob(); return new File([b],'sticker.'+(b.type.split('/')[1]||'png'),{type:b.type}); })).then(fromKeys).catch(()=>toast('ما وصلت الصورة من الكيبورد، أرسلها من زر الإرفاق')); }
function grow(){ const t=$('#txt'); t.classList.toggle('emp',!t.value); const has=!!t.value.trim(); $('#snd').hidden=!has; $('#mic').hidden=has; }
function ctx(){ const m=editing||reply; $('#cx').innerHTML=m?`<div class="ctx"><div class="q"><b>${editing?'تعديل الرسالة':'رد على '+esc(who(m.sender_id).name)}</b><span>${esc(gist(m))}</span></div><button class="ic" data-a="unctx" aria-label="إلغاء">${ic('x')}</button></div>`:''; }
async function send(){ const t=$('#txt'),v=t.value.trim(); if(!v) return; if(v.length>4000) return toast('الرسالة طويلة، قسّمها على رسالتين');
  if(editing){ const id=editing.id, m=rows.find(x=>x.id===id)||editing, old={body:m.body,edited_at:m.edited_at}; editing=null; t.value=''; grow(); ctx(); if(old.body===v) return; Object.assign(m,{body:v,edited_at:new Date().toISOString()}); msgs(); if(await run(()=>DB.edit(id,v).then(()=>1))!==1){ Object.assign(rows.find(x=>x.id===id)||m,old); msgs(); if(!t.value&&!editing){ editing=rows.find(x=>x.id===id)||m; ctx(); t.value=v; grow(); } } return; }
  t.value=''; grow(); t.focus(); const r=reply?.id; reply=null; ctx(); push({kind:'text',body:v,reply_to:r}); }
async function shrink(f,max){ try{ const b=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement('canvas'); c.width=b.width*k; c.height=b.height*k; c.getContext('2d').drawImage(b,0,0,c.width,c.height); return await new Promise(r=>c.toBlob(r,'image/jpeg',.8))||f; }catch{ return f; } }
async function sendFiles(fs){ if(!S.settings.allow_media) return toast(ERR.media_off); libAdd(fs.filter(f=>f.type==='image/gif'),true); const r=reply?.id; reply=null; ctx(); const target=cur;
  for(const [i,f0] of fs.entries()){ if(cur!==target) return; const kind=/^image\/(jpeg|png|webp|gif)$/.test(f0.type)?'image':/^video\/(mp4|webm|quicktime)$/.test(f0.type)?'video':'file'; const pr=kind==='image'?await prep(f0):{f:f0,meta:kind==='video'?await prepVideo(f0):undefined}, f=pr.f; if(cur!==target) return; if(f.size>S.settings.max_file_mb*1048576){ toast(`${f0.name}: أكبر من ${S.settings.max_file_mb} م.ب`); continue; } await push({kind,meta:pr.meta||undefined,file_name:f0.name.slice(-200),reply_to:i?null:r},f); } }
async function record(){ if(!S.settings.allow_voice) return toast(ERR.voice_off); if(recd||micWait) return; micWait=true; vStop(); $('#mic')?.classList.add('wt'); const at=cur; let st; try{ st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}}); }catch{ return toast(ERR.mic); }finally{ micWait=false; $('#mic')?.classList.remove('wt'); } if(cur!==at||!$('#cp')){ st.getTracks().forEach(t=>t.stop()); return; }
  const type=['audio/mp4;codecs=mp4a.40.2','audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t)), r=new MediaRecorder(st,type?{mimeType:type,audioBitsPerSecond:24000}:{}), parts=[], t0=Date.now(), target=cur, f=$('#cp');
  recd={r,ok:false}; r.ondataavailable=e=>parts.push(e.data); f.innerHTML=`<button class="ic danger" data-a="recx" aria-label="إلغاء التسجيل">${ic('bin')}</button><div class="rec" role="timer"><span id="rt" class="num">0:00</span> جاري التسجيل</div><button class="ic send" data-a="recok" aria-label="إرسال">${ic('send')}</button>`;
  const iv=setInterval(()=>{ const n=(Date.now()-t0)/1e3|0; if($('#rt')) $('#rt').textContent=secs(n); if(n>=600||cur!==target){ recd&&(recd.ok=cur===target); r.state!=='inactive'&&r.stop(); } },300);
  r.onstop=()=>{ clearInterval(iv); st.getTracks().forEach(t=>t.stop()); const good=recd.ok, d=Math.round((Date.now()-t0)/1e3); recd=null; if($('#cp')){ delete $('#cp').dataset.on; composer(); } if(good&&cur===target&&d>=1) push({kind:'voice',duration:d,file_name:type?.includes('mp4')?'voice.m4a':'voice.webm'},new Blob(parts,{type:(type||r.mimeType||'audio/webm').split(';')[0]})); }; r.start(); }

// ---------- dialogs ----------
function sheet(html,cls=''){ dlg.className=cls; dlg.innerHTML=cls?html:`<div class="sh">${html}</div>`; if(!dlg.open) dlg.showModal(); dlg.scrollTop=0; media(dlg); return dlg; }
dlg.addEventListener('click',e=>{ if(e.target===dlg) dlg.close(); }); dlg.addEventListener('close',()=>{ if(!dlg.open) dlg.innerHTML=''; $('#txt')?.caret?.(); });
const act=(id,i,t,c='')=>`<button class="act ${c}" data-do="${id}">${ic(i)}${t}</button>`;
function menu(html,map){ sheet(html); $$('[data-do]',dlg).forEach(b=>b.onclick=()=>{ dlg.close(); map[b.dataset.do](); }); }
function ask(t,p,yes,fn){ sheet(`<h2>${t}</h2><p>${p}</p><div class="go"><button class="ghost" id="no">إلغاء</button><button class="primary" id="ya">${yes}</button></div>`); $('#no').onclick=()=>dlg.close(); $('#ya').onclick=e=>run(async()=>{ await fn(); dlg.close(); },e.currentTarget); }
function form(t,fields,yes,fn){ sheet(`<h2>${t}</h2><form id="df">${fields}<p class="err" role="alert"></p><div class="go"><button type="button" class="ghost" id="no">إلغاء</button><button class="primary">${yes}</button></div></form>`); $('#no').onclick=()=>dlg.close(); $('#df').onsubmit=async e=>{ e.preventDefault(); const b=$('#df .primary'); b.disabled=true; try{ await fn(e.target.elements); dlg.close(); }catch(x){ console.warn(x); const er=$('#df .err'); if(er) er.textContent=say(x); b.disabled=false; } }; }
const choose=(ps)=>`<div class="pick">${ps.map(p=>`<label class="row"><input type="checkbox" value="${esc(p.id)}">${av(p,'s')}<span class="t"><b>${esc(p.name)}</b></span></label>`).join('')||'<p class="empty">راسل الأشخاص أول باليوزر، وبعدها يطلعون هنا</p>'}</div>`, chosen=()=>$$('.pick input:checked',dlg).map(i=>i.value);
const need=(v,c)=>v||(()=>{throw new Error(c)})();

const EMO=['👍','❤️','😂','😮','😢','🙏'];
// Everything that can be done with one message. The menu and the selection bar both draw from here.
function actsOf(m){ const id=m.id, mine=m.sender_id===S.meId, st=S.settings, c=chat(m.chat_id), post=!over&&(!c||mayPost(c)), solid=!['poll','call'].includes(m.kind), stk=m.kind==='text'&&stkOf(m.body), txt=m.body&&!stk, one=(id,i,t,f,cls='')=>({id,i,t,f,cls}), l=[];
  if(post) l.push(one('reply','reply','رد',()=>{ reply=m; editing=null; ctx(); $('#txt').focus(); }));
  if(mine&&!over&&st.allow_edit&&!m.forwarded&&txt&&m.kind!=='poll'&&Date.now()-new Date(m.created_at)<1728e5) l.push(one('edit','edit','تعديل',()=>{ editing=m; reply=null; ctx(); $('#txt').value=m.body; grow(); $('#txt').focus(); }));
  if(txt) l.push(one('copy','copy','نسخ',()=>navigator.clipboard.writeText(m.body).then(()=>toast('انتسخ النص'),()=>toast('ما كدر ينسخ'))));
  if(!over&&solid) l.push(one('fwd','fwd','توجيه',()=>forward(m)));
  if(!over&&canPin(c)) l.push(one('pin','pin',c.pinned_message===id?'إلغاء التثبيت':'تثبيت',()=>run(async()=>{ const v=c.pinned_message===id?null:id; await DB.pin(c.id,v); c.pinned_message=v; pinbar(); toast(v?'تثبتت فوق المحادثة':'انلغى التثبيت'); })));
  if(m.file_path) l.push(one('save','dnl','حفظ بالهاتف',()=>run(()=>saveFiles([m]))),one('share','shr','مشاركة',()=>run(()=>shareFiles([m]))));
  if(!over&&solid&&!(c&&isSaved(c))) l.push(one('keep','bmk','أضف للمحفوظات',()=>run(()=>keepIn([m]))));
  if(m.kind==='image'&&!over) l.push(one('stk','smile','أضف إلى GIF وملصقاتي',()=>run(()=>libFrom(m))));
  if(mine&&!over&&c?.kind==='group') l.push(one('seen','eye','منو قراها',()=>{ const ok=S.members.filter(x=>x.chat_id===c.id&&x.user_id!==S.meId&&new Date(x.last_read_at)>=new Date(m.created_at)); sheet(`<h2>قراها ${ok.length}</h2><div class="pick">${ok.map(x=>`<div class="row">${av(who(x.user_id),'s')}<span class="t"><b>${esc(who(x.user_id).name)}</b></span></div>`).join('')||'<p class="empty">ما قراها أحد بعد</p>'}</div>`); }));
  if(!over) l.push(one('sel','check','تحديد',()=>startSel(id)));
  l.push(one('del','bin','حذف',()=>setTimeout(()=>deleteMany([m])),'danger')); return l; }
function msgMenu(id){ const m=rows.find(r=>r.id===id); if(!m||m.pending||m.kind==='call'&&!over) return; if(m.failed) return deliver(m);
  if(m.deleted_at) return over?0:menu(act('hide','bin','حذف من عندي'),{hide:async()=>{ if(await run(()=>DB.hide(id).then(()=>1))){ rows=rows.filter(x=>x.id!==id); msgs(); resync(); } }});
  const r=m.reactions?.find(x=>x.user_id===S.meId)?.emoji, l=actsOf(m), src=$(`#ms [data-msg="${CSS.escape(id)}"]`)?.closest('.b'), cp=src?.cloneNode(true), mine=m.sender_id===S.meId&&!over;
  if(cp){ cp.querySelectorAll('.sd,.psv,.dl').forEach(e=>e.remove()); [cp,...cp.querySelectorAll('*')].forEach(e=>[...e.attributes].forEach(a=>/^data-|^id$/.test(a.name)&&e.removeAttribute(a.name))); cp.querySelectorAll('video').forEach(e=>{ e.controls=false; }); cp.inert=true; }
  sheet(`<div class="pw ${mine?'pme':'pyou'}">${over?'':`<div class="emo pemo">${EMO.map(e=>`<button data-do="e${e}" class="${e===r?'on':''}">${e}</button>`).join('')}</div>`}<div class="main pcp" data-look="${esc($('#main')?.dataset.look||'')}"></div><div class="plist">${l.map(x=>`<button class="${x.cls}" data-do="${x.id}"><span>${x.t}</span>${ic(x.i)}</button>`).join('')}</div></div>`,'pop');
  if(cp){ const w=$('.pcp',dlg); for(const k of ['--brand','--mine','--link','--fs']) w.style.setProperty(k,$('#main').style.getPropertyValue(k)); w.append(cp); }
  const map=Object.fromEntries([...EMO.map(e=>['e'+e,()=>react(id,e)]),...l.map(x=>[x.id,x.f])]); $('.pw',dlg).onclick=e=>{ e.stopPropagation(); const b=e.target.closest('[data-do]'); if(b){ dlg.close(); map[b.dataset.do](); } else if(!e.target.closest('.plist,.pemo')) dlg.close(); }; }
async function react(id,e){ const m=rows.find(r=>r.id===id); if(!m||over) return; const old=m.reactions||[], has=old.find(r=>r.user_id===S.meId)?.emoji===e; m.reactions=old.filter(r=>r.user_id!==S.meId); if(!has) m.reactions.push({user_id:S.meId,emoji:e}); const s=bottom(); msgs(); if(s) toEnd(); if(await run(()=>DB.react(id,has?null:e).then(()=>1))===false){ m.reactions=old; msgs(); } }
function doForward(ids,ms,stay){ ids.forEach((to,i)=>ms.forEach((m,j)=>{ const n={id:crypto.randomUUID(),chat_id:to,sender_id:S.meId,kind:m.kind,body:m.body,file_path:m.file_path,file_name:m.file_name,file_size:m.file_size,duration:m.duration,meta:m.meta,forwarded:true,created_at:new Date(Date.now()+i*100+j).toISOString(),reactions:[],pending:true}; out.push(n); KV.put(n); setPrev(n); if(cur===to) rows.push(n); })); stopSel(); msgs(); list(); pump(); toast(stay?'انضافت للرسائل المحفوظة':ids.length>1?`انوجهت إلى ${ids.length} محادثات`:'انوجهت'); if(!stay&&ids.length===1&&ids[0]!==cur) setTimeout(()=>openChat(ids[0])); }
async function keepIn(l){ let id=S.chats.find(isSaved)?.id; if(!id){ id=await DB.startDirect(S.meId); S=await DB.load(); } doForward([id],l,true); }
function forward(m0){ const ms=[].concat(m0); const cs=S.chats.filter(mayPost).sort((a,b)=>String(prev(b.id).last?.created_at||'').localeCompare(String(prev(a.id).last?.created_at||''))), hasSaved=cs.some(isSaved);
  const it=(v,o,t)=>`<label class="row"><input type="checkbox" value="${esc(v)}">${av(o,'s')}<span class="t"><b>${esc(t)}</b></span></label>`;
  sheet(`<h2>توجيه إلى</h2><form id="ff" class="fsr"><input id="ffq" class="num" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="33" placeholder="وجّه لحساب آخر بيوزره"><button class="ic primary" aria-label="بحث">${ic('find')}</button></form><div class="pick" id="ffp">${hasSaved?'':it('self',{id:'saved',title:'★'},'الرسائل المحفوظة')}${cs.map(c=>it(c.id,isSaved(c)?{id:'saved',title:'★'}:c.kind==='direct'?peer(c):c,title(c))).join('')||(hasSaved?'':'')}</div><div class="go"><button class="ghost" id="ffx">إلغاء</button><button class="primary" id="ffgo">توجيه</button></div>`); media(dlg);
  $('#ffx').onclick=()=>dlg.close();
  $('#ff').onsubmit=async e=>{ e.preventDefault(); const u=uname($('#ffq').value); if(!u) return toast('اكتب يوزر صحيح'); const btn=$('#ff .ic'); btn.disabled=true; try{ const p=await DB.findUser(u); if(!p) toast('ماكو حساب بهذا اليوزر'); else if($(`#ffp input[value="u:${p.id}"]`,dlg)||cs.some(c=>c.kind==='direct'&&!isSaved(c)&&peer(c).id===p.id)) toast('موجود بالقائمة'); else { const d=document.createElement('div'); d.innerHTML=it('u:'+p.id,{bio:'',...p},p.name); const lab=d.firstElementChild; lab.querySelector('input').checked=true; $('#ffp').prepend(lab); media($('#ffp')); } $('#ffq').value=''; }catch(x){ toast(say(x)); } btn.disabled=false; };
  $('#ffgo').onclick=e=>run(async()=>{ const v=$$('#ffp input:checked',dlg).map(i=>i.value); if(!v.length) throw new Error('pick_one'); const ids=[]; for(const x of v){ if(x==='self') ids.push(await DB.startDirect(S.meId)); else if(x.startsWith('u:')) ids.push(await DB.startDirect(x.slice(2))); else ids.push(x); } if(v.some(x=>x==='self'||x.startsWith('u:'))) S=await DB.load(); dlg.close(); doForward(ids,ms); },e.currentTarget); }
// The photo opens at once with what is already on screen; the full file replaces it when it arrives.
async function openFile(m,after){ if(m.kind!=='image'&&m.kind!=='video') return run(()=>saveFiles([m]));
  const img=m.kind==='image', shown=img&&$(`#ms [data-view="${CSS.escape(m.id)}"] img.ok`)?.src, t=/^[A-Za-z0-9+/=]+$/.test(m.meta?.t||'')?'data:image/jpeg;base64,'+m.meta.t:'', now=m.local||shown||'', can=!m.pending&&!m.failed, c=chat(m.chat_id), again=dlg.open&&dlg.classList.contains('view');
  const vb=(id,i,t,f,cls='')=>`<button class="vb ${cls}" id="${id}">${ic(i)}<span>${t}</span></button>`, w=who(m.sender_id);
  sheet(`<div class="vtop"><button class="ic" aria-label="إغلاق" id="vx">${ic('back')}</button><span><b>${esc(m.sender_id===S.meId?'أنت':w?.name||'')}</b><small>${esc(day(m.created_at))}، ${tm.format(new Date(m.created_at))}</small></span></div>${img?`<img class="${now?'':'wait'}" src="${esc(now||t||'data:,')}" alt="صورة">${now?'':'<i class="spn"></i>'}`:`<video controls autoplay playsinline${t?` poster="${t}"`:''}></video>`}${img&&m.body?`<p class="vcap" dir="auto">${esc(m.body)}</p>`:''}<div class="vbar">${vb('vs','dnl','حفظ')}${vb('vh','shr','مشاركة')}${can&&!over?vb('vf','fwd','توجيه'):''}${can?vb('vd','bin','حذف','','red'):''}</div>`,again?'view':'view fresh');
  const el=$(img?'img':'video',dlg); $('#vx').onclick=()=>after?after():dlg.close(); if(img) zoomer(el,m,after,()=>dlg.classList.toggle('bare'));
  $('#vs').onclick=e=>run(()=>saveFiles([m]),e.currentTarget); $('#vh').onclick=e=>run(()=>shareFiles([m]),e.currentTarget); if($('#vf')) $('#vf').onclick=()=>{ dlg.close(); forward(m); }; if($('#vd')) $('#vd').onclick=()=>{ dlg.close(); deleteMany([m],after); };
  if(!now) try{ const u=img?await mediaUrl(m.file_path):await DB.fileUrl(m.file_path); if(el.isConnected){ el.src=u; el.classList.remove('wait'); $('.spn',dlg)?.remove(); } }catch(e){ if(el.isConnected){ $('.spn',dlg)?.remove(); toast(say(e)); } } }
async function jump(id){ let n=0; while(!rows.some(r=>r.id===id)&&more&&n++<10) await older(); const e=$(`[data-msg="${CSS.escape(id)}"]`); if(!e) return toast('الرسالة غير موجودة'); e.scrollIntoView({block:'center'}); e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash'); }

function editMe(){ const m=me(); form('حسابي',`<label>الصورة<input type="file" name="a" accept="image/*"></label><label>الاسم<input name="n" maxlength="60" value="${esc(m.name)}" required></label><label>نبذة<input name="b" maxlength="160" value="${esc(m.bio)}"></label>`,'حفظ',async e=>{ const f=e.a.files[0]; await DB.profile({name:e.n.value.trim(),bio:e.b.value.trim()},f&&await shrink(f,480),m.avatar_path); S=await DB.load(); drawSide(); toast('انحفظ'); }); }
const A={
 update(){ updateNow(); }, bell(){ bellTap(); }, nobell(){ bellHid=true; drawBell(); },
 close(){ closeChat(); }, folders(){ foldersManage(); }, end(){ toEnd(); }, send, mic:record, attach(){ attach(); }, stk(){ stickerTray(); }, call(){ startCall(false); }, vcall(){ startCall(true); }, unpin(){ jump(chat(cur).pinned_message); }, recx(){ recd?.r.stop(); }, recok(){ if(recd){ recd.ok=true; recd.r.stop(); } }, unctx(){ if(editing){ $('#txt').value=''; grow(); } reply=editing=null; ctx(); },
 new(){ const ps=S.profiles.filter(p=>p.known&&p.id!==S.meId&&!p.is_blocked), adm=isAdm(), st=S.settings; sheet(`<h2>محادثة جديدة</h2><form id="fu"><label>اكتب يوزر الشخص بالضبط<input id="fuq" class="num" autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false" maxlength="33" placeholder="username" required></label><button class="primary" style="width:100%;margin-top:12px">بحث</button></form><div id="fur" role="status"></div><div class="nw">${act('sv','save','الرسائل المحفوظة')}${st.allow_groups||adm?act('g','users','مجموعة جديدة'):''}${st.allow_channels||adm?act('c','mega','قناة جديدة'):''}</div>`);
  const on=(k,f)=>{ const b=$(`[data-do=${k}]`,dlg); if(b) b.onclick=f; }, go=async id=>{ S=await DB.load(); openChat(id); };
  $('#fu').onsubmit=async e=>{ e.preventDefault(); const u=uname($('#fuq').value), b=$('#fu button'), r=$('#fur'); r.innerHTML=''; const none='<p class="empty" style="padding:16px">ماكو حساب بهذا اليوزر. تأكد من كتابته بالضبط.</p>'; if(!u) return r.innerHTML=none; b.disabled=true; try{ const p=await DB.findUser(u); if($('#fur')===r) r.innerHTML=p?person({bio:'',...p}):none; }catch(x){ if($('#fur')===r) r.innerHTML=`<p class="err">${esc(say(x))}</p>`; } b.disabled=false; };
  on('sv',()=>run(async()=>{ const id=await DB.startDirect(S.meId); dlg.close(); await go(id); }));
  on('g',()=>form('مجموعة جديدة','<label>اسم المجموعة<input name="t" maxlength="60" required></label>'+choose(ps),'إنشاء',async e=>go(await DB.createGroup(e.t.value.trim(),chosen()))));
  on('c',()=>form('قناة جديدة','<p>أنت تنشر، والمشتركون يقرون فقط.</p><label>اسم القناة<input name="t" maxlength="60" required></label>'+choose(ps),'إنشاء',async e=>go(await DB.createChannel(e.t.value.trim(),chosen())))); },
 profile(){ goSide('me'); }, chats(){ goSide('chats'); }, people(){ goSide('people'); }, arch(){ inArch=true; goSide('chats',true); }, unarch(){ inArch=false; goSide('chats'); },
 search(){ const id=cur||over; sheet('<h2>بحث بالمحادثة</h2><input id="sq" type="search" placeholder="اكتب كلمة"><div class="pick" id="sr"></div>'); let t; $('#sq').focus(); $('#sq').oninput=e=>{ clearTimeout(t); const v=e.target.value.trim(); t=setTimeout(()=>v.length>1&&run(async()=>{ const r=await DB.find(id,v); if(!$('#sr')) return; $('#sr').innerHTML=r.map(m=>`<button class="row" data-g="${esc(m.id)}"><span class="t"><b>${esc(who(m.sender_id).name)}</b><span>${esc(m.body)}</span></span><span class="m">${short(m.created_at)}</span></button>`).join('')||'<p class="empty">ماكو نتائج</p>'; $$('[data-g]',dlg).forEach(b=>b.onclick=()=>{ dlg.close(); jump(b.dataset.g); }); }),300); }; },
 menu(id){ const at=id||cur, c=chat(at), m=mem(at); if(!c||!m) return; const pr=c.kind==='direct'&&!isSaved(c)?peer(c):null, bk=pr&&S.blocks.includes(pr.id); const both=(c.kind==='direct'||canOwn(c))&&(S.settings.allow_delete||isAdm()); menu((id?`<h2>${esc(title(c))}</h2>`:act('look','brush','تغيير شكل المحادثة')+act('find','find','بحث بالمحادثة')+act('gal','img','الصور والملفات')+act('sel','check','تحديد رسائل'))+act('pin','pin',m.pinned?'إلغاء التثبيت':'تثبيت بأعلى القائمة')+act('mute','bell',isMuted(at)?'تشغيل التنبيه':'كتم التنبيه')+act('arc','box',m.archived?'إخراج من الأرشيف':'أرشفة')+act('clear','bin','مسح من عندي فقط')+(!id&&canPin(c)?act('ttl','wait','الحذف التلقائي: '+ttlName(c.ttl_seconds)):'')+(pr?act('blk','ban',bk?'رفع الحظر':'حظر الشخص',bk?'':'danger'):'')+(c.kind!=='direct'&&!c.official?act('exit','out','مغادرة','danger'):'')+(both?act('both','bin',c.kind==='direct'?(isSaved(c)?'حذف المحادثة':'حذف من الطرفين'):'حذف عند الجميع','danger'):''),{arc(){ run(async()=>{ const v=!m.archived; await DB.member(at,{archived:v}); m.archived=v; if(cur===at) closeChat(); toast(v?'راحت للأرشيف':'رجعت للمحادثات'); list(); }); },look(){ lookSheet(at); },gal(){ gallery(at); },sel(){ startSel(); },both(){ delBoth(c); },find:A.search,ttl(){ ttlMenu(c); },blk(){ const f=async()=>{ await DB.block(pr.id,!bk); S=await DB.load(); toast(bk?'انرفع الحظر':'انحظر'); }; bk?run(f):ask('حظر '+esc(pr.name)+'؟','ما يكدر يراسلك أو يتصل بيك، وأنت هم ما تكدر تراسله.','حظر',f); },pin:()=>run(async()=>{ await DB.member(at,{pinned:!m.pinned}); m.pinned=!m.pinned; toast(m.pinned?'انثبتت بأعلى القائمة':'انلغى التثبيت'); list(); }),mute(){ if(isMuted(at)) run(async()=>{ await DB.member(at,{muted:false,muted_until:null}); Object.assign(m,{muted:false,muted_until:null}); toast('اشتغل التنبيه'); list(); }); else muteMenu(at); },clear(){ ask('مسح المحادثة؟','تنمسح من عندك فقط، وتبقى عند الطرف الآخر.','مسح',async()=>{ const t=new Date().toISOString(); await DB.member(at,{cleared_at:t,last_read_at:t}); m.cleared_at=t; cache.delete(at); KV.rm('m:'+at); if(cur===at){ rows=[]; more=false; msgs(); } S=await DB.load(); list(); }); },exit(){ ask('مغادرة؟','ما توصلك رسائلها بعد.','مغادرة',async()=>{ await DB.removeMember(at,S.meId); S=await DB.load(); if(cur===at) closeChat(); else list(); }); }}); },
 info(){ if(over) return; const c=chat(cur); if(c.kind==='direct'){ const p=peer(c); if(isSaved(c)) return gallery(c.id); sheet(`${av(p,'l')}<h2 style="text-align:center">${esc(p.name)}</h2><p style="text-align:center"><span class="num">@${esc(p.username||'')}</span><br>${esc(p.bio||'')}<br>${seen(p)}</p>${act('gal','img','الصور والملفات')}`); $('[data-do=gal]',dlg).onclick=()=>gallery(c.id); return; }
  const ms=S.members.filter(m=>m.chat_id===c.id), own=c.kind!=='direct'&&!c.official&&(isAdm()||mem(c.id)?.role==='owner'); sheet(`${av(c,'l')}<h2 style="text-align:center">${esc(c.title)}</h2>${own?act('ren','edit','تغيير الاسم')+act('add','plus','إضافة أعضاء'):''}${act('gal','img','الصور والملفات')}<div class="pick">${ms.map(m=>{ const p=who(m.user_id); return `<div class="row">${av(p,'s',online(p))}<span class="t"><b>${esc(p.name)}</b><span>${m.role==='owner'?'المالك':seen(p)}</span></span>${own&&m.user_id!==S.meId?`<button class="ic danger" data-kick="${esc(m.user_id)}" aria-label="إخراج ${esc(p.name)}">${ic('x')}</button>`:''}</div>`; }).join('')}</div>`);
  const re=async()=>{ S=await DB.load(); list(); head(); }; const o=k=>$(`[data-do=${k}]`,dlg);
  o('gal').onclick=()=>gallery(c.id);
  if(own){ o('ren').onclick=()=>form('تغيير الاسم',`<input name="t" maxlength="60" value="${esc(c.title)}" required aria-label="الاسم">`,'حفظ',async e=>{ await DB.renameGroup(c.id,e.t.value.trim()); await re(); }); o('add').onclick=()=>form('إضافة أعضاء',choose(S.profiles.filter(p=>p.known&&!ms.some(m=>m.user_id===p.id))),'إضافة',async()=>{ await DB.addMembers(c.id,chosen()); await re(); }); $$('[data-kick]',dlg).forEach(b=>b.onclick=()=>ask('إخراج '+esc(who(b.dataset.kick).name)+'؟','يطلع وما يشوف الرسائل الجديدة.','إخراج',async()=>{ await DB.removeMember(c.id,b.dataset.kick); await re(); })); } },
};
addEventListener('click',async e=>{ if(sel1){ const b=e.target.closest('.b'), k=b&&b.closest('#ms')&&b.dataset.k; if(k){ e.preventDefault(); return toggleSel(k); } } const t=e.target.closest('[data-vote],[data-voters],[data-goto],[data-a],[data-chat],[data-user],[data-rx],[data-view],[data-file],[data-jump],a,video,audio,[data-msg]'); if(!t||!S) return; const d=t.dataset;
  if(d.vote) return castVote(d.vote,+d.o); if(d.voters) return voters(d.voters); if(d.goto){ q=''; if($('#q')) $('#q').value=''; await openChat(d.in); return jump(d.goto); } if(d.a) return A[d.a]?.(); if(d.chat){ if(held){ held=false; return; } return openChat(d.chat); } if(d.rx) return react(d.rx,d.e); if(d.jump) return jump(d.jump); if(d.view||d.file){ const m=rows.find(r=>r.id===(d.view||d.file)); return m?.failed?deliver(m):openFile(m); } if(d.msg) return msgMenu(d.msg);
  if(d.user&&!d.adm) run(async()=>{ const id=await DB.startDirect(d.user); if(dlg.open) dlg.close(); S=await DB.load(); q=''; if($('#q')) $('#q').value=''; await openChat(id); }); });
addEventListener('contextmenu',e=>{ const w=e.target.closest('[data-chat]'); if(w&&S&&!ADMIN){ e.preventDefault(); if(!dlg.open) A.menu(w.dataset.chat); return; } const b=e.target.closest('[data-msg]'); if(b&&S){ e.preventDefault(); if(!dlg.open&&!sel1) msgMenu(b.dataset.msg); } });

// ---------- start ----------
function setTheme(t){ document.documentElement.dataset.theme=t; try{ localStorage.setItem('wasl-theme',t); }catch{} }
try{ const t=localStorage.getItem('wasl-theme'); if(t) setTheme(t); }catch{}
async function start(){ try{ if(await DB.session()) return await enter(); const s=await DB.status(); s.needs_setup&&ADMIN?setup(s.app_name):login(s.app_name); }catch(e){ console.warn(e); if(!e.net&&/bad_login|only_admin/.test(e.message)) return; stop(say(e)); $('#again').onclick=start; } }
// a phone that still holds the old page has no boost.js in it: load it here so the new version always starts whole
addEventListener('DOMContentLoaded',()=>{ if(typeof KV!=='undefined') return start(); const x=document.createElement('script'); x.src='boost.js'; x.onload=start; x.onerror=()=>location.reload(); document.body.append(x); });
