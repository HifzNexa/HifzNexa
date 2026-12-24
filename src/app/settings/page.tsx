"use client";
import {useEffect,useState} from "react";
import {Shell} from "@/components/shell";
import {createClient} from "@/lib/supabase/client";
import {appPath} from "@/lib/site";
import {AdvancedSettings} from "@/components/advanced-settings";
import {Bell,Download,LogOut,Save,ShieldCheck} from "lucide-react";

export default function Settings(){
 const [name,setName]=useState("");
 const [lang,setLang]=useState("en");
 const [target,setTarget]=useState(5);
 const [revision,setRevision]=useState(10);
 const [theme,setTheme]=useState<"light"|"dark"|"system">("light");
 const [reminders,setReminders]=useState(false);
 const [reminderTime,setReminderTime]=useState("19:00");
 const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false);
 const [msg,setMsg]=useState("");
 const [userId,setUserId]=useState("");
 const [pushActive,setPushActive]=useState(false);
 const [pushBusy,setPushBusy]=useState(false);
 useEffect(()=>{
  let live=true;
  (async()=>{
   try{
    const db=createClient();const {data:{user}}=await db.auth.getUser();
    if(!user){window.location.replace(appPath("/login/"));return}
    setUserId(user.id);
    if("serviceWorker" in navigator && "PushManager" in window){const registration=await navigator.serviceWorker.ready;const subscription=await registration.pushManager.getSubscription();setPushActive(!!subscription)}
    const [{data:p,error:pe},{data:s,error:se}]=await Promise.all([
     db.from("profiles").select("display_name,preferred_language").eq("id",user.id).maybeSingle(),
     db.from("user_settings").select("daily_new_ayah_target,daily_revision_target,theme,reminder_enabled,reminder_time").eq("user_id",user.id).maybeSingle()
    ]);
    if(pe)throw pe;if(se)throw se;
    if(!live)return;
    setName(p?.display_name??"");setLang(p?.preferred_language??"en");
    if(s){setTarget(s.daily_new_ayah_target);setRevision(s.daily_revision_target);setTheme(s.theme==="dark"?"dark":s.theme==="system"?"system":"light");setReminders(!!s.reminder_enabled);setReminderTime((s.reminder_time??"19:00").slice(0,5))}
   }catch(e){if(live)setMsg(e instanceof Error?e.message:"Could not load your settings.")}
   finally{if(live)setLoading(false)}
  })();
  return()=>{live=false};
 },[]);
 async function save(){
  if(!userId)return;
  setSaving(true);setMsg("");
  try{
   const db=createClient();
   const [{error:profileError},{error:settingsError}]=await Promise.all([
    db.from("profiles").update({display_name:name.trim(),preferred_language:lang}).eq("id",userId),
    db.from("user_settings").upsert({user_id:userId,daily_new_ayah_target:target,daily_revision_target:revision,theme,reminder_enabled:reminders,reminder_time:reminders?reminderTime:null},{onConflict:"user_id"})
   ]);
   if(profileError)throw profileError;if(settingsError)throw settingsError;
   localStorage.setItem("hifznexa-language",lang);localStorage.setItem("hifznexa-theme",theme);document.documentElement.lang=lang;document.documentElement.dir=lang==="ur"||lang==="ar"?"rtl":"ltr";
   document.documentElement.classList.toggle("dark",theme==="dark"||(theme==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches));
   setMsg("Your settings have been saved.");
  }catch(e){setMsg(e instanceof Error?e.message:"Could not save settings.")}
  finally{setSaving(false)}
 }
 function base64ToBytes(value:string){
  const padding="=".repeat((4-value.length%4)%4);
  const raw=atob((value+padding).replace(/-/g,"+").replace(/_/g,"/"));
  return Uint8Array.from(raw,char=>char.charCodeAt(0));
 }
 async function enableNotifications(){
  if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window)){setMsg("Is device/browser par push notifications support nahi kartin.");return}
  const publicKey=process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if(!publicKey){setMsg("Push setup ka public key abhi configure nahi hua. Install app aur browser reminders filhal use kar sakte hain.");return}
  setPushBusy(true);setMsg("");
  try{
   const permission=await Notification.requestPermission();
   if(permission!=="granted")throw new Error("Notification permission allow nahi hui. Browser settings se permission enable karein.");
   const registration=await navigator.serviceWorker.ready;
   const subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:base64ToBytes(publicKey)});
   const json=subscription.toJSON();
   const db=createClient();
   const {error}=await db.from("user_push_subscriptions").upsert({
    user_id:userId,endpoint:subscription.endpoint,p256dh:json.keys?.p256dh,auth:json.keys?.auth,
    expiration_time:subscription.expirationTime,updated_at:new Date().toISOString()
   },{onConflict:"endpoint"});
   if(error)throw error;
   setPushActive(true);setReminders(true);
   setMsg("Push notifications enabled on this device. App updates and Hifz reminders can now reach this device once the server sender is configured.");
  }catch(e){setMsg(e instanceof Error?e.message:"Push notifications could not be enabled.")}
  finally{setPushBusy(false)}
 }
 async function disableNotifications(){
  setPushBusy(true);
  try{
   const registration=await navigator.serviceWorker.ready;
   const subscription=await registration.pushManager.getSubscription();
   if(subscription){
    const db=createClient();
    const {error}=await db.from("user_push_subscriptions").delete().eq("endpoint",subscription.endpoint);
    if(error)throw error;
    await subscription.unsubscribe();
   }
   setPushActive(false);setMsg("Push notifications disabled on this device.");
  }catch(e){setMsg(e instanceof Error?e.message:"Could not disable notifications.")}
  finally{setPushBusy(false)}
 }
 async function exportData(){
  if(!userId)throw new Error("Please sign in before exporting your backup.");
  const db=createClient();
  const tables=["user_ayah_progress","user_bookmarks","user_revision_records","daily_plans","user_hifz_journal"];
  const [results,profileResult,settingsResult]=await Promise.all([
   Promise.all(tables.map(async table=>{const {data,error}=await db.from(table).select("*").eq("user_id",userId);if(error)throw error;return [table,data??[]] as const})),
   db.from("profiles").select("display_name,preferred_language").eq("id",userId).maybeSingle(),
   db.from("user_settings").select("daily_new_ayah_target,daily_revision_target,theme,reminder_enabled,reminder_time").eq("user_id",userId).maybeSingle()
  ]);
  if(profileResult.error)throw profileResult.error;if(settingsResult.error)throw settingsResult.error;
  const payload={format:"hifznexa-backup",version:1,product:"HifzNexa",exportedAt:new Date().toISOString(),data:{...Object.fromEntries(results),profiles:profileResult.data?[profileResult.data]:[],user_settings:settingsResult.data?[settingsResult.data]:[]}};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="hifznexa-backup.json";a.click();URL.revokeObjectURL(url);
  setMsg("Your Hifz data backup, profile and settings have been prepared.");
 }
 async function restoreData(file:File){
  if(file.size>10*1024*1024)throw new Error("Backup file is larger than 10 MB.");
  const parsed:unknown=JSON.parse(await file.text());
  if(!parsed||typeof parsed!=="object")throw new Error("This is not a valid HifzNexa backup.");
  const backup=parsed as {format?:string;version?:number;product?:string;data?:Record<string,unknown>};
  if(backup.format!=="hifznexa-backup"||backup.version!==1||backup.product!=="HifzNexa"||!backup.data||typeof backup.data!=="object")throw new Error("Unsupported backup format. Choose a backup exported by HifzNexa.");
  const allowed=["user_ayah_progress","user_bookmarks","user_revision_records","daily_plans","user_hifz_journal"];
  const db=createClient();let restored=0;
  for(const table of allowed){
   const rows=backup.data[table];if(rows===undefined)continue;
   if(!Array.isArray(rows)||rows.some(row=>!row||typeof row!=="object"||Array.isArray(row)))throw new Error("Backup contains invalid records in "+table+".");
   const safeRows=(rows as Record<string,unknown>[]).map(row=>({...row,user_id:userId}));
   for(let i=0;i<safeRows.length;i+=100){const {error}=await db.from(table).upsert(safeRows.slice(i,i+100));if(error)throw new Error("Restore stopped at "+table+": "+error.message);restored+=Math.min(100,safeRows.length-i)}
  }
  if(Array.isArray(backup.data.user_settings)&&backup.data.user_settings.length){
   const row=backup.data.user_settings[0] as Record<string,unknown>;
   const time=typeof row.reminder_time==="string"&&/^([01]\\d|2[0-3]):[0-5]\\d(:[0-5]\\d)?$/.test(row.reminder_time)?row.reminder_time:null;
   const settings={user_id:userId,daily_new_ayah_target:Math.max(1,Math.min(100,Number(row.daily_new_ayah_target)||5)),daily_revision_target:Math.max(0,Math.min(500,Number(row.daily_revision_target)||0)),theme:row.theme==="dark"?"dark":"light",reminder_enabled:row.reminder_enabled===true,reminder_time:time};
   const {error}=await db.from("user_settings").upsert(settings,{onConflict:"user_id"});if(error)throw error;
  }
  if(Array.isArray(backup.data.profiles)&&backup.data.profiles.length){
   const row=backup.data.profiles[0] as Record<string,unknown>;
   const profile={display_name:typeof row.display_name==="string"?row.display_name.slice(0,60):"",preferred_language:["en","ur","ar"].includes(String(row.preferred_language))?row.preferred_language:"en"};
   const {error}=await db.from("profiles").update(profile).eq("id",userId);if(error)throw error;
  }
  setMsg("Restore completed: "+restored+" Hifz records merged. Sign out and back in if another screen still shows old data.");
 }
 async function signOut(){await createClient().auth.signOut();window.location.href=appPath("/")}
 return <Shell><div className="mx-auto max-w-3xl px-5 py-8 md:px-10">
  <p className="text-sm font-semibold text-emerald-700">YOUR ACCOUNT</p><h1 className="mt-2 text-3xl font-black">Profile & settings</h1><p className="mt-2 text-slate-500">Manage your Hifz routine, language and app appearance.</p>
  {loading?<p className="mt-6 text-sm text-slate-500">Loading settings…</p>:<div className="mt-6 space-y-5">
   <section className="rounded-2xl border bg-white p-5 md:p-6"><h2 className="font-bold">Profile</h2><label className="mt-4 block text-sm font-semibold">Display name<input value={name} onChange={e=>setName(e.target.value)} maxLength={60} placeholder="Your name" className="control mt-2 w-full rounded-xl p-3"/></label><label className="mt-4 block text-sm font-semibold">App language<select value={lang} onChange={e=>setLang(e.target.value)} className="control mt-2 w-full rounded-xl p-3"><option value="en">English</option><option value="ur">اردو</option><option value="ar">العربية</option></select></label></section>
   <section className="rounded-2xl border bg-white p-5 md:p-6"><h2 className="font-bold">Daily Hifz targets</h2><label className="mt-4 block text-sm font-semibold">New ayahs each day: {target}<input type="range" min="1" max="100" value={target} onChange={e=>setTarget(+e.target.value)} className="mt-3 block w-full accent-emerald-800"/></label><label className="mt-5 block text-sm font-semibold">Revision ayahs each day: {revision}<input type="range" min="0" max="500" value={revision} onChange={e=>setRevision(+e.target.value)} className="mt-3 block w-full accent-emerald-800"/></label></section>
   <section className="rounded-2xl border bg-white p-5 md:p-6"><h2 className="font-bold">Appearance</h2><div className="mt-4 grid grid-cols-3 gap-2"><button onClick={()=>setTheme("light")} className={`rounded-xl border p-3 text-xs font-semibold ${theme==="light"?"border-emerald-700 bg-emerald-50 text-emerald-900":"control"}`}>☀️ Light</button><button onClick={()=>setTheme("dark")} className={`rounded-xl border p-3 text-xs font-semibold ${theme==="dark"?"border-emerald-700 bg-emerald-900 text-white":"control"}`}>🌙 Dark</button><button onClick={()=>setTheme("system")} className={`rounded-xl border p-3 text-xs font-semibold ${theme==="system"?"border-emerald-700 bg-emerald-50 text-emerald-900":"control"}`}>⚙️ System</button></div></section>
   <section className="rounded-2xl border bg-white p-5 md:p-6"><div className="flex items-center gap-2"><Bell size={18}/><h2 className="font-bold">Reminder preference</h2></div><label className="mt-4 flex items-center gap-3 text-sm"><input type="checkbox" checked={reminders} onChange={e=>setReminders(e.target.checked)}/> Enable reminder preference</label><label className="mt-4 block text-sm font-semibold">Preferred reminder time<input type="time" value={reminderTime} onChange={e=>setReminderTime(e.target.value)} className="control mt-2 w-full rounded-xl p-3"/></label><div className="mt-3 flex flex-wrap gap-2"><button onClick={()=>void enableNotifications()} disabled={pushBusy||pushActive} className="rounded-xl bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{pushBusy?"Please wait…":pushActive?"Notifications enabled":"Enable mobile push notifications"}</button>{pushActive&&<button onClick={()=>void disableNotifications()} disabled={pushBusy} className="rounded-xl border px-4 py-2 text-sm font-semibold">Turn off on this device</button>}</div><p className="mt-2 text-xs text-slate-500">Allow permission on each device. Push subscription is saved securely to your account. Server-side delivery for app-wide announcements needs the private VAPID sender key to be configured.</p></section>
   <section className="rounded-2xl border bg-white p-5 md:p-6"><div className="flex items-center gap-2"><ShieldCheck size={18}/><h2 className="font-bold">Privacy & backup</h2></div><p className="mt-2 text-sm text-slate-500">Your personal Hifz records are protected by Supabase Row Level Security.</p><button onClick={()=>void exportData().catch(e=>setMsg(e instanceof Error?e.message:"Backup failed."))} className="mt-4 inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold"><Download size={16}/> Export my Hifz backup</button>
   <label className="mt-3 block text-sm font-semibold">Restore from a HifzNexa backup<input type="file" accept="application/json,.json" className="control mt-2 block w-full rounded-xl p-3 text-sm" onChange={e=>{const input=e.currentTarget;const file=input.files?.[0];if(!file)return;if(!window.confirm("Merge this backup into the currently signed-in account? Existing records with matching IDs may be updated.")){input.value="";return}void restoreData(file).catch(err=>setMsg(err instanceof Error?err.message:"Restore failed.")).finally(()=>{input.value=""})}}/><span className="mt-1 block text-xs font-normal text-slate-500">Only HifzNexa JSON backups are accepted. Restore merges records into your current account; it does not delete existing data.</span></label></section>
   <div className="pt-2"><p className="mb-3 text-sm font-semibold uppercase tracking-wider text-emerald-700">More settings</p><AdvancedSettings userId={userId}/></div>
   <button onClick={()=>void save()} disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 p-3.5 font-bold text-white disabled:opacity-50"><Save size={17}/>{saving?"Saving…":"Save settings"}</button>
   <button onClick={()=>void signOut()} className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 p-3 text-sm font-semibold text-rose-700"><LogOut size={16}/> Sign out</button>
   {msg&&<p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">{msg}</p>}
  </div>}
 </div></Shell>;
}
