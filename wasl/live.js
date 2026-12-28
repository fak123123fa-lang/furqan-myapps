// Real backend. Every permission is enforced in the database; this file only talks to it.
{
const URL_='https://fmyjktgpdwjkfurzozjb.supabase.co', KEY='sb_publishable_cvW4XcHGS2bIvf2j3JZTBw_4bj1GU0o';
const sb=supabase.createClient(URL_,KEY,{auth:{storageKey:window.WASL_ADMIN?'wasl-admin-auth':'wasl-auth'}});
let me=null, urls=new Map(), chan=null, tch=null, tchId=null;
const ok=r=>{ if(r.error) throw new Error(r.error.message||'server'); return r.data; };
const rpc=async(n,a)=>ok(await sb.rpc(n,a));
async function api(b){
  const {data,error}=await sb.functions.invoke('admin-api',{body:b});
  if(error){ let m='server'; try{ m=(await error.context.json()).error||m; }catch{} throw new Error(m); }
  return data;
}
async function signed(bucket,path){
  const k=bucket+path,c=urls.get(k); if(c&&c.t>Date.now()) return c.u;
  const u=ok(await sb.storage.from(bucket).createSignedUrl(path,3600)).signedUrl;
  urls.set(k,{u,t:Date.now()+3e6}); return u;
}
const drop=async p=>{ if(p&&p.length) await sb.storage.from('media').remove(p); };
const ext=(f,n)=>((n||'').match(/\.([a-z0-9]{1,8})$/i)?.[1]||(f.type.split('/')[1]||'bin').split(';')[0].replace(/[^a-z0-9]/gi,'')).toLowerCase();
window.DB={
  status:()=>api({action:'status'}),
  setup:o=>api({action:'setup',...o}),
  async session(){ const {data}=await sb.auth.getSession(); me=data.session?.user.id||null; return me; },
  async login(user,password){ const {data,error}=await sb.auth.signInWithPassword({email:user+'@wasl.invalid',password}); if(error) throw new Error(/ban/i.test(error.message)?'blocked':/invalid/i.test(error.message)?'bad_login':error.message); me=data.user.id; },
  async logout(){ await sb.removeAllChannels(); chan=tch=tchId=null; urls.clear(); me=null; await sb.auth.signOut({scope:'local'}); },
  async load(){
    const [s,p,mine,pv,bl]=await Promise.all([sb.from('settings').select('*').single(),sb.from('profiles').select('*').order('name'),sb.from('members').select('chat_id').eq('user_id',me),sb.rpc('my_chats'),sb.from('blocks').select('blocked_id')]);
    const ids=ok(mine).map(x=>x.chat_id); let chats=[],members=[];
    if(ids.length) [chats,members]=(await Promise.all([sb.from('chats').select('*').in('id',ids),sb.from('members').select('*').in('chat_id',ids)])).map(ok);
    return {meId:me,settings:ok(s),profiles:ok(p),chats,members,previews:ok(pv),blocks:ok(bl).map(b=>b.blocked_id)};
  },
  async messages(chat,before,since){
    let q=sb.from('messages').select('*,reactions(user_id,emoji),poll_votes(user_id,option)').eq('chat_id',chat).order('created_at',{ascending:false}).limit(50);
    if(before) q=q.lt('created_at',before); if(since) q=q.gt('created_at',since);
    const rows=ok(await q); if(!rows.length) return {rows:[],more:false};
    const hid=new Set(ok(await sb.from('hidden_messages').select('message_id').in('message_id',rows.map(r=>r.id))).map(h=>h.message_id));
    return {rows:rows.filter(r=>!hid.has(r.id)).reverse(),more:rows.length===50,first:rows.at(-1).created_at};
  },
  async one(id){ return ok(await sb.from('messages').select('*,reactions(user_id,emoji),poll_votes(user_id,option)').eq('id',id).maybeSingle()); },
  async find(chat,q){ return ok(await sb.from('messages').select('*').eq('chat_id',chat).is('deleted_at',null).ilike('body','%'+q.replace(/[%_\\]/g,'\\$&')+'%').order('created_at',{ascending:false}).limit(40)); },
  findAll:async q=>ok(await sb.from('messages').select('id,chat_id,sender_id,body,created_at').is('deleted_at',null).ilike('body','%'+q.replace(/[%_\\]/g,'\\$&')+'%').order('created_at',{ascending:false}).limit(30)),
  gallery:async c=>ok(await sb.from('messages').select('*').eq('chat_id',c).is('deleted_at',null).in('kind',['image','video','file']).order('created_at',{ascending:false}).limit(120)),
  pin:(c,m)=>rpc('pin_message',{c,m}), ttl:(c,s)=>rpc('set_ttl',{c,s}), vote:(m,o)=>rpc('vote',{m,o}), createChannel:(t,ids)=>rpc('create_channel',{t,ids}),
  async block(u,on){ ok(on?await sb.from('blocks').insert({user_id:me,blocked_id:u}):await sb.from('blocks').delete().eq('user_id',me).eq('blocked_id',u)); },
  scheduled:async()=>ok(await sb.from('scheduled').select('*').order('send_at')), async schedule(chat_id,body,send_at){ ok(await sb.from('scheduled').insert({chat_id,sender_id:me,body,send_at})); }, async unschedule(id){ ok(await sb.from('scheduled').delete().eq('id',id)); },
  startCall:(c,v)=>rpc('start_call',{c,v}), answerCall:i=>rpc('answer_call',{i}), endCall:i=>rpc('end_call',{i}),
  pendingCall:async()=>ok(await sb.from('calls').select('*').eq('callee',me).eq('status','ringing').gt('created_at',new Date(Date.now()-45e3).toISOString()).limit(1))[0],
  signal(id,fn,ready){ const c=sb.channel('call:'+id,{config:{private:true}}).on('broadcast',{event:'s'},p=>p.payload.u!==me&&fn(p.payload)); c.subscribe(s=>s==='SUBSCRIBED'&&ready()); return {send:o=>c.send({type:'broadcast',event:'s',payload:{...o,u:me}}),close:()=>sb.removeChannel(c)}; },
  async pushKey(){ const {data,error}=await sb.functions.invoke('push',{body:{action:'key'}}); if(error) throw new Error('server'); return data.key; }, savePush:(e,p,a)=>rpc('save_push',{e,p,a}), dropPush:e=>rpc('drop_push',{e}),
  async send(m,file){
    const row={id:m.id,chat_id:m.chat_id,sender_id:me,kind:m.kind,body:m.body||'',reply_to:m.reply_to||null,forwarded:!!m.forwarded,file_path:m.file_path||null,file_name:m.file_name||null,file_size:m.file_size||null,duration:m.duration||null,meta:m.meta||null};
    if(file){
      row.file_path=`${m.chat_id}/${m.id}.${ext(file,m.file_name)}`; row.file_size=file.size;
      ok(await sb.storage.from('media').upload(row.file_path,file,{contentType:file.type||'application/octet-stream',cacheControl:'31536000'}));
    }
    const r=await sb.from('messages').insert(row).select('*').single();
    if(r.error&&file) await drop([row.file_path]);
    return {...ok(r),reactions:[],poll_votes:[]};
  },
  edit:(id,t)=>rpc('edit_message',{m:id,t}),
  async del(id){ const p=await rpc('delete_message',{m:id}); if(p) await drop([p]); },
  async hide(id){ ok(await sb.from('hidden_messages').insert({user_id:me,message_id:id})); },
  async react(id,emoji){ ok(emoji?await sb.from('reactions').upsert({message_id:id,user_id:me,emoji}):await sb.from('reactions').delete().eq('message_id',id).eq('user_id',me)); },
  async member(chat,o){ ok(await sb.from('members').update(o).eq('chat_id',chat).eq('user_id',me)); },
  startDirect:u=>rpc('start_direct',{other:u}),
  createGroup:(t,ids)=>rpc('create_group',{t,ids}),
  renameGroup:(c,t)=>rpc('rename_group',{c,t}),
  addMembers:(c,ids)=>rpc('add_members',{c,ids}),
  removeMember:(c,u)=>rpc('remove_member',{c,u}),
  fileUrl:p=>signed('media',p), avatarUrl:p=>signed('avatars',p),
  async profile(o,blob,old){
    if(blob){ o.avatar_path=`${me}/${Date.now()}.jpg`; ok(await sb.storage.from('avatars').upload(o.avatar_path,blob,{contentType:'image/jpeg'})); }
    ok(await sb.from('profiles').update(o).eq('id',me)); if(blob&&old) await sb.storage.from('avatars').remove([old]);
  },
  accept:()=>rpc('accept_notice'), touch:()=>rpc('touch'),
  admin:{
    create:o=>api({action:'create_user',...o}), password:(user_id,password)=>api({action:'reset_password',user_id,password}),
    block:(user_id,blocked)=>api({action:'set_blocked',user_id,blocked}), update:(user_id,o)=>api({action:'update_user',user_id,...o}), remove:user_id=>api({action:'delete_user',user_id}), signOut:user_id=>api({action:'sign_out',user_id}), purge:()=>api({action:'purge'}),
    stats:()=>rpc('admin_stats'),
    log:async()=>ok(await sb.from('audit_log').select('*').order('id',{ascending:false}).limit(100)),
    chats:async()=>{ const [c,m]=await Promise.all([sb.from('chats').select('*').eq('official',false).order('last_message_at',{ascending:false}).limit(500),sb.from('members').select('chat_id,user_id').limit(5000)]); const mm=ok(m); return ok(c).map(x=>({...x,users:mm.filter(y=>y.chat_id===x.id).map(y=>y.user_id)})); },
    view:c=>rpc('log_oversight',{c}), removeChat:async c=>drop(await rpc('admin_delete_chat',{c})),
    settings:async o=>{ ok(await sb.from('settings').update(o).eq('id',1)); }
  },
  listen(fn){
    if(chan) sb.removeChannel(chan);
    chan=sb.channel('db');
    for(const table of ['messages','members','reactions','chats','profiles','settings','poll_votes','calls']) chan.on('postgres_changes',{event:'*',schema:'public',table},p=>fn(table,p.eventType,p.new,p.old));
    let was=false; chan.subscribe(s=>{ if(s==='SUBSCRIBED'){ if(was) fn('resync'); was=true; } });
  },
  watchTyping(chat,fn){ if(tch) sb.removeChannel(tch); tch=null; tchId=chat; if(!chat) return; tch=sb.channel('chat:'+chat,{config:{private:true}}).on('broadcast',{event:'t'},p=>fn(p.payload.u)); tch.subscribe(); },
  typing(chat){ if(tch&&tchId===chat&&tch.state==='joined') tch.send({type:'broadcast',event:'t',payload:{u:me}}); }
};
}
