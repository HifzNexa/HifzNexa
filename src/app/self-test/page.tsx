"use client";
import {useEffect,useRef,useState} from "react";
import {Shell} from "@/components/shell";
import {createClient} from "@/lib/supabase/client";

type Item={id:number;ayah_number:number;surah_id:number;text_uthmani:string;surahs:{name_transliteration:string|null;name_english:string}|null};
type RecognitionLike={lang:string;continuous:boolean;interimResults:boolean;onresult:((event:{results:ArrayLike<ArrayLike<{transcript:string}>>})=>void)|null;onerror:((event:{error:string})=>void)|null;onend:(()=>void)|null;start:()=>void;stop:()=>void};
declare global{interface Window{SpeechRecognition?:new()=>RecognitionLike;webkitSpeechRecognition?:new()=>RecognitionLike}}

function normalizeArabic(value:string){return value.normalize("NFD").replace(/[\u064B-\u065F\u0670\u0640]/g,"").replace(/[\s،؛,.!?؟]/g,"").trim()}
export default function SelfTest(){
 const [items,I]=useState<Item[]>([]);const [index,X]=useState(0);const [revealed,V]=useState(false);const [msg,M]=useState("");const [loading,L]=useState(true);
 const [listening,setListening]=useState(false);const [transcript,setTranscript]=useState("");const [voiceSupported,setVoiceSupported]=useState(true);const recognition=useRef<RecognitionLike|null>(null);
 useEffect(()=>{(async()=>{const db=createClient();const {data:{user}}=await db.auth.getUser();if(!user){L(false);return}const {data,error}=await db.from("hifz_progress").select("ayah_id,ayahs(id,ayah_number,surah_id,text_uthmani,surahs(name_transliteration,name_english))").eq("user_id",user.id).eq("status","memorized").limit(200);if(error)M(error.message);else I((data??[]).map(x=>x.ayahs as unknown as Item).filter(Boolean));L(false)})()},[]);
 useEffect(()=>()=>{recognition.current?.stop()},[]);
 async function grade(result:"strong"|"needs_practice"|"not_remembered"){const item=items[index];if(!item)return;const db=createClient();const {data:{user}}=await db.auth.getUser();if(!user)return M("Please sign in.");const {error}=await db.from("revision_records").insert({user_id:user.id,ayah_id:item.id,revision_type:"sabqi",result});if(error)M(error.message);else{M("Revision result saved.");V(false);setTranscript("");X(v=>(v+1)%items.length)}}
 function startVoice(){const Constructor=window.SpeechRecognition??window.webkitSpeechRecognition;if(!Constructor){setVoiceSupported(false);M("Voice recognition is not supported in this browser. Try Chrome, or use the manual test.");return}setTranscript("");M("Allow microphone access and recite the ayah.");const instance=new Constructor();instance.lang="ar-SA";instance.continuous=false;instance.interimResults=false;instance.onresult=event=>{const words=Array.from(event.results).map(result=>result[0]?.transcript??"").join(" ");setTranscript(words);setListening(false)};instance.onerror=event=>{setListening(false);M(event.error==="not-allowed"?"Microphone permission was denied. Allow microphone access in your browser.":"Voice recognition stopped. You can try again or use manual test.")};instance.onend=()=>setListening(false);recognition.current=instance;try{instance.start();setListening(true)}catch{setListening(false);M("Could not start microphone. Please try again.")}}
 const item=items[index];const voiceMatch=!!item&&!!transcript&&normalizeArabic(transcript)===normalizeArabic(item.text_uthmani);
 return <Shell><div className="mx-auto max-w-3xl px-5 py-8 md:px-10">
  <p className="text-sm font-semibold text-emerald-700">ACTIVE RECALL</p><h1 className="mt-2 text-3xl font-black">Self-test</h1>
  <p className="mt-2 text-slate-500">Yaad se parhein, phir ayah reveal karein ya microphone se apni tilawat ka speech transcript dekhein.</p>
  {loading?<p className="mt-6 text-sm text-slate-500">Loading your memorized ayat…</p>:!item?<div className="mt-6 rounded-2xl bg-amber-50 p-5 text-sm text-amber-900">Abhi aapki memorized ayat record nahi hui. Quran reader mein ayat ko “Memorized” mark karne ke baad yahan self-test kar sakte hain.</div>:<div className="mt-6 rounded-2xl border bg-white p-6">
   <p className="text-sm text-slate-500">{item.surahs?.name_transliteration??item.surahs?.name_english} · Ayah {item.ayah_number}</p>
   <div className="my-8 min-h-32 text-center">{revealed?<p dir="rtl" className="arabic text-3xl leading-[2.2]">{item.text_uthmani}</p>:<p className="pt-8 text-slate-500">Ayah hidden — pehle yaad se parhein.</p>}</div>
   <div className="grid gap-2 sm:grid-cols-2">
    <button onClick={()=>V(!revealed)} className="rounded-xl border p-3 font-semibold">{revealed?"Hide ayah":"Reveal ayah"}</button>
    <button onClick={startVoice} disabled={listening} className="rounded-xl bg-emerald-900 p-3 font-semibold text-white disabled:opacity-50">{listening?"Listening…":"🎙 Start voice test"}</button>
   </div>
   {!voiceSupported&&<p className="mt-3 text-xs text-amber-800">Voice recognition is unavailable in this browser.</p>}
   {transcript&&<div className="mt-4 rounded-xl bg-emerald-50 p-4"><p className="text-xs font-bold text-emerald-900">Speech transcript</p><p dir="rtl" className="arabic mt-2 text-xl text-emerald-950">{transcript}</p>{revealed&&<p className="mt-2 text-xs font-semibold text-emerald-800">{voiceMatch?"Transcript matches the displayed ayah.":"Compare your transcript with the ayah above and self-assess."}</p>}</div>}
   {revealed&&<div className="mt-4"><p className="mb-2 text-xs text-slate-500">How well did you remember it?</p><div className="grid gap-2 sm:grid-cols-3"><button onClick={()=>grade("strong")} className="rounded-xl bg-emerald-800 p-3 text-sm font-bold text-white">Strong</button><button onClick={()=>grade("needs_practice")} className="rounded-xl bg-amber-100 p-3 text-sm font-bold text-amber-950">Needs practice</button><button onClick={()=>grade("not_remembered")} className="rounded-xl bg-rose-100 p-3 text-sm font-bold text-rose-900">Not remembered</button></div></div>}
  </div>}
  {msg&&<p role="status" className="mt-3 text-sm text-emerald-800">{msg}</p>}
  <p className="mt-4 text-xs text-slate-400">Voice transcript is an aid only, not a Tajweed or Quran-accuracy certification. Recognition depends on your browser, microphone, accent and network.</p>
 </div></Shell>
}