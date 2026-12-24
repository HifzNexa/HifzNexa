"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";
import {appPath} from "@/lib/site";
import {BookOpen,Headphones,Mic,HardDrive,ShieldCheck,Info,Save,RefreshCw} from "lucide-react";

type Preferences={
 quranTranslation:"ur"|"en";arabicFontScale:number;voiceLanguage:string;voiceMode:"ayah"|"continuous";voiceAutoReveal:boolean;voiceKeepRecording:boolean;
};
const defaults:Preferences={quranTranslation:"ur",arabicFontScale:1.75,voiceLanguage:"ar-SA",voiceMode:"ayah",voiceAutoReveal:false,voiceKeepRecording:false};
const card="rounded-2xl border border-[var(--line)] bg-white p-5 md:p-6 dark:bg-[var(--surface)]";
const label="mt-4 block text-sm font-semibold";
const input="control mt-2 w-full rounded-xl p-3";
export function AdvancedSettings({userId}:{userId:string}){
 const [prefs,setPrefs]=useState<Preferences>(defaults);
 const [qari,setQari]=useState("auto");
 const [speed,setSpeed]=useState(1);
 const [repeat,setRepeat]=useState(3);
 const [storage,setStorage]=useState("Checking device storage…");
 const [saving,setSaving]=useState(false);
 const [message,setMessage]=useState("");
 useEffect(()=>{let active=true;(async()=>{
  try{
   const db=createClient();
   const [{data:s,error:se},{data:a,error:ae}]=await Promise.all([
    db.from("user_settings").select("preferences").eq("user_id",userId).maybeSingle(),
    db.from("audio_preferences").select("reciter_id,playback_speed,repeat_count").eq("user_id",userId).maybeSingle()
   ]);
   if(se)throw se;if(ae)throw ae;if(!active)return;
   const saved=(s?.preferences&&typeof s.preferences==="object"?s.preferences:{}) as Partial<Preferences>;
   const next={...defaults,...saved};
   if(next.quranTranslation==="ur"||next.quranTranslation==="en")localStorage.setItem("hifznexa-quran-translation",next.quranTranslation);
   localStorage.setItem("hifznexa-speech-language",next.voiceLanguage);
   localStorage.setItem("hifznexa-quran-font-scale",String(next.arabicFontScale));
   setPrefs(next);
   setQari(a?.reciter_id||localStorage.getItem("hifznexa-qari-code")||"auto");
   setSpeed(Number(a?.playback_speed)||1);setRepeat(Number(a?.repeat_count)||3);
  }catch(e){if(active)setMessage(e instanceof Error?e.message:"Could not load advanced preferences.");}
 })();return()=>{active=false}},[userId]);
 useEffect(()=>{let active=true;(async()=>{
  try{if(!navigator.storage?.estimate){setStorage("Storage details are not supported by this browser.");return}
   const estimate=await navigator.storage.estimate();if(!active)return;
   const used=estimate.usage??0,quota=estimate.quota??0;
   const mb=(n:number)=>(n/1024/1024).toFixed(1);
   setStorage(quota?mb(used)+" MB used of "+mb(quota)+" MB available":"Storage used: "+mb(used)+" MB");
  }catch{setStorage("Storage estimate unavailable.");}
 })();return()=>{active=false}},[]);
 function patch<K extends keyof Preferences>(key:K,value:Preferences[K]){setPrefs(p=>({...p,[key]:value}));}
 async function save(){
  setSaving(true);setMessage("");
  try{
   const db=createClient();
   const [{error:settingsError},{error:audioError}]=await Promise.all([
    db.from("user_settings").update({preferences:prefs}).eq("user_id",userId),
    db.from("audio_preferences").upsert({user_id:userId,reciter_id:qari==="auto"?null:qari,playback_speed:speed,repeat_count:repeat},{onConflict:"user_id"})
   ]);
   if(settingsError)throw settingsError;if(audioError)throw audioError;
   localStorage.setItem("hifznexa-quran-translation",prefs.quranTranslation);
   localStorage.setItem("hifznexa-quran-font-scale",String(prefs.arabicFontScale));
   localStorage.setItem("hifznexa-speech-language",prefs.voiceLanguage);
   if(qari==="auto")localStorage.removeItem("hifznexa-qari-code");else localStorage.setItem("hifznexa-qari-code",qari);
   localStorage.setItem("hifznexa-audio-speed",String(speed));localStorage.setItem("hifznexa-audio-repeat",String(repeat));
   setMessage("Quran, audio and voice preferences saved to your account.");
  }catch(e){setMessage(e instanceof Error?e.message:"Could not save preferences.");}
  finally{setSaving(false)}
 }
 async function clearOffline(){
  if(!window.confirm("Remove downloaded Quran data from this device? Your account progress and bookmarks will not be deleted."))return;
  try{
   const deleted=await caches.delete("hifznexa-runtime-v4");
   for(let n=1;n<=114;n++)localStorage.removeItem("hifznexa-offline-surah-"+n);
   setMessage(deleted?"Offline Quran cache cleared from this device.":"No offline Quran cache was found.");
   const estimate=await navigator.storage?.estimate();if(estimate)setStorage(((estimate.usage??0)/1024/1024).toFixed(1)+" MB used");
  }catch(e){setMessage(e instanceof Error?e.message:"Could not clear offline storage.");}
 }
 return <div className="space-y-5">
  <section className={card}><div className="flex items-center gap-2"><BookOpen size={19}/><h2 className="font-bold">Quran reader</h2></div>
   <label className={label}>Default translation<select value={prefs.quranTranslation} onChange={e=>patch("quranTranslation",e.target.value as "ur"|"en")} className={input}><option value="ur">Urdu · Jalandhry</option><option value="en">English · Sahih International</option></select></label>
   <label className={label}>Arabic text size: {prefs.arabicFontScale.toFixed(2)} rem<input type="range" min="1.25" max="2.75" step=".05" value={prefs.arabicFontScale} onChange={e=>patch("arabicFontScale",Number(e.target.value))} className="mt-3 block w-full accent-emerald-800"/></label>
   <p className="mt-2 text-xs text-slate-500">The selected translation and Arabic text size are applied to the Quran reader on this device.</p>
  </section>
  <section className={card}><div className="flex items-center gap-2"><Headphones size={19}/><h2 className="font-bold">Audio & Qari</h2></div>
   <label className={label}>Default Qari<select value={qari} onChange={e=>setQari(e.target.value)} className={input}><option value="auto">Automatic · app default</option><option value="special:luhaidan">Muhammad Al-Luhaidan</option><option value="special:hamza-boudib">Hamza Budib · partial audio</option></select></label>
   <label className={label}>Default playback speed<select value={speed} onChange={e=>setSpeed(Number(e.target.value))} className={input}><option value="0.5">0.5×</option><option value="0.7">0.7×</option><option value="0.85">0.85×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option></select></label>
   <label className={label}>Default ayah repeat<select value={repeat} onChange={e=>setRepeat(Number(e.target.value))} className={input}><option value="1">Once</option><option value="3">3 times</option><option value="5">5 times</option><option value="10">10 times</option></select></label>
   <p className="mt-2 text-xs text-slate-500">Hamza Budib has partial Surah coverage. The Audio page will still show only his available Surahs.</p>
  </section>
  <section className={card}><div className="flex items-center gap-2"><Mic size={19}/><h2 className="font-bold">Voice Hifz</h2></div>
   <label className={label}>Arabic speech recognition language<select value={prefs.voiceLanguage} onChange={e=>patch("voiceLanguage",e.target.value)} className={input}><option value="ar-SA">Arabic · Saudi Arabia</option><option value="ar-EG">Arabic · Egypt</option><option value="ar-AE">Arabic · UAE</option></select></label>
   <label className={label}>Practice session mode<select value={prefs.voiceMode} onChange={e=>patch("voiceMode",e.target.value as Preferences["voiceMode"])} className={input}><option value="ayah">Ayah by ayah</option><option value="continuous">Continuous recitation</option></select></label>
   <label className="mt-4 flex items-center gap-3 text-sm"><input type="checkbox" checked={prefs.voiceAutoReveal} onChange={e=>patch("voiceAutoReveal",e.target.checked)}/> Reveal ayah text automatically when starting a session</label>
   <label className="mt-3 flex items-center gap-3 text-sm"><input type="checkbox" checked={prefs.voiceKeepRecording} onChange={e=>patch("voiceKeepRecording",e.target.checked)}/> Keep recording controls visible during practice</label>
   <p className="mt-2 text-xs text-slate-500">Voice recognition depends on browser support and microphone permission. It is a practice aid, not an AI Tajweed or makharij certification.</p>
  </section>
  <section className={card}><div className="flex items-center gap-2"><HardDrive size={19}/><h2 className="font-bold">Offline & storage</h2></div><p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{storage}</p><button onClick={()=>void clearOffline()} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-4 py-2.5 text-sm font-semibold"><RefreshCw size={16}/> Clear downloaded Quran from this device</button><p className="mt-2 text-xs text-slate-500">This removes offline Quran copies only. It does not delete cloud Hifz progress, bookmarks or account settings.</p></section>
  <section className={card}><div className="flex items-center gap-2"><ShieldCheck size={19}/><h2 className="font-bold">Account security & privacy</h2></div><p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Your Hifz records are account-scoped. Voice recordings made by Voice Hifz are not uploaded by the current practice flow.</p><Link href={appPath("/reset-password/")} className="mt-4 inline-flex rounded-xl border border-[var(--line)] px-4 py-2.5 text-sm font-semibold">Reset account password</Link></section>
  <section className={card}><div className="flex items-center gap-2"><Info size={19}/><h2 className="font-bold">Help & about</h2></div><p className="mt-3 text-sm text-slate-600 dark:text-slate-300">HifzNexa · Version 0.2.0</p><p className="mt-1 text-xs text-slate-500">Quran memorization, revision, recitation and voice practice companion.</p><Link href={appPath("/")} className="mt-3 inline-flex text-sm font-semibold text-emerald-800 dark:text-emerald-300">Open HifzNexa home</Link></section>
  <button onClick={()=>void save()} disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 p-3.5 font-bold text-white disabled:opacity-50"><Save size={17}/>{saving?"Saving…":"Save advanced preferences"}</button>
  {message&&<p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100">{message}</p>}
 </div>;
}
