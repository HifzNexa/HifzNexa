"use client";
import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {Shell} from "@/components/shell";
import {createClient} from "@/lib/supabase/client";
import {Bookmark,BookOpen,Search,Trash2,Save} from "lucide-react";

type BookmarkRow={surah_number:number;ayah_number:number;note:string|null;created_at:string};
type Verse={numberInSurah:number;text:string;english?:string;urdu?:string};
type SurahData={name:string;englishName:string;ayahs:Verse[]};
const API="https://api.alquran.cloud/v1";

export default function BookmarksPage(){
 const [rows,setRows]=useState<BookmarkRow[]>([]);
 const [surahs,setSurahs]=useState<Record<number,SurahData>>({});
 const [notes,setNotes]=useState<Record<string,string>>({});
 const [query,setQuery]=useState("");
 const [language,setLanguage]=useState<"ur"|"en">("ur");
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState("");
 const [message,setMessage]=useState("");
 const db=useMemo(()=>createClient(),[]);
 useEffect(()=>{
  let live=true;
  (async()=>{
   try{
    const {data:{user}}=await db.auth.getUser();
    if(!user){if(live)setMessage("Sign in to view your saved ayahs.");return}
    const {data,error}=await db.from("user_bookmarks").select("surah_number,ayah_number,note,created_at").eq("user_id",user.id).order("created_at",{ascending:false}).limit(250);
    if(error)throw error;
    const saved=(data??[]) as BookmarkRow[];
    if(!live)return;
    setRows(saved);
    setNotes(Object.fromEntries(saved.map(x=>[x.surah_number+":"+x.ayah_number,x.note??""])));
    const numbers=[...new Set(saved.map(x=>x.surah_number))];
    const loaded=await Promise.all(numbers.map(async n=>{
     const response=await fetch(API+"/surah/"+n+"/editions/quran-uthmani,en.sahih,ur.jalandhry");
     if(!response.ok)throw new Error("Quran text could not be loaded. Check your connection.");
     const json=await response.json();
     if(json.code!==200||!Array.isArray(json.data)||json.data.length<3)throw new Error("Quran text is temporarily unavailable.");
     const [ar,en,ur]=json.data;
     return [n,{name:ar.name,englishName:ar.englishName,ayahs:ar.ayahs.map((a:Verse,i:number)=>({...a,english:en.ayahs[i]?.text,urdu:ur.ayahs[i]?.text}))}] as const;
    }));
    if(live)setSurahs(Object.fromEntries(loaded));
   }catch(e){if(live)setMessage(e instanceof Error?e.message:"Could not load bookmarks.")}
   finally{if(live)setLoading(false)}
  })();
  return()=>{live=false};
 },[db]);
 const visible=useMemo(()=>rows.filter(row=>{
  const s=surahs[row.surah_number],v=s?.ayahs.find(a=>a.numberInSurah===row.ayah_number);
  const hay=[s?.name,s?.englishName,row.surah_number,row.ayah_number,v?.text,v?.english,v?.urdu,notes[row.surah_number+":"+row.ayah_number]].join(" ").toLowerCase();
  return hay.includes(query.toLowerCase());
 }),[rows,surahs,query,notes]);
 async function remove(row:BookmarkRow){
  const key=row.surah_number+":"+row.ayah_number;setBusy(key);setMessage("");
  const {data:{user}}=await db.auth.getUser();
  if(!user){setMessage("Please sign in again.");setBusy("");return}
  const {error}=await db.from("user_bookmarks").delete().eq("user_id",user.id).eq("surah_number",row.surah_number).eq("ayah_number",row.ayah_number);
  if(error)setMessage(error.message);else{setRows(v=>v.filter(x=>x.surah_number!==row.surah_number||x.ayah_number!==row.ayah_number));setMessage("Bookmark removed.")}
  setBusy("");
 }
 async function saveNote(row:BookmarkRow){
  const key=row.surah_number+":"+row.ayah_number;setBusy(key);setMessage("");
  const {data:{user}}=await db.auth.getUser();
  if(!user){setMessage("Please sign in again.");setBusy("");return}
  const {error}=await db.from("user_bookmarks").update({note:(notes[key]??"").trim()||null}).eq("user_id",user.id).eq("surah_number",row.surah_number).eq("ayah_number",row.ayah_number);
  if(error)setMessage(error.message);else setMessage("Private bookmark note saved.");
  setBusy("");
 }
 return <Shell><div className="mx-auto max-w-5xl px-5 py-8 md:px-10">
  <p className="text-xs font-black tracking-[.18em] text-emerald-700">YOUR SAVED AYahs</p><h1 className="mt-2 text-3xl font-black text-emerald-950">Quran bookmarks</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Your personal collection of ayahs, with private notes for revision and reflection.</p>
  <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_150px]"><label className="relative"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search Surah, ayah, Arabic or translation" className="control w-full rounded-xl py-3 pl-10 pr-3"/></label><select value={language} onChange={e=>setLanguage(e.target.value as "ur"|"en")} className="control rounded-xl p-3"><option value="ur">Urdu</option><option value="en">English</option></select></div>
  {message&&<p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">{message}</p>}
  {loading?<p className="mt-8 text-sm text-slate-500">Loading your bookmarks…</p>:!rows.length?<div className="mt-8 rounded-2xl border bg-white p-8 text-center"><Bookmark size={30} className="mx-auto text-emerald-700"/><h2 className="mt-3 font-bold text-emerald-950">No saved ayahs yet</h2><p className="mt-2 text-sm text-slate-500">Open the Quran and tap the bookmark icon on any ayah to save it here.</p><Link href="/quran" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-4 py-3 text-sm font-bold text-white"><BookOpen size={16}/> Open Quran</Link></div>:!visible.length?<p className="mt-8 rounded-xl bg-white p-5 text-sm text-slate-500">No bookmarks match your search.</p>:<div className="mt-6 space-y-4">{visible.map(row=>{
   const key=row.surah_number+":"+row.ayah_number,s=surahs[row.surah_number],verse=s?.ayahs.find(a=>a.numberInSurah===row.ayah_number);
   return <article key={key} className="rounded-2xl border bg-white p-5 md:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold text-emerald-700">{s?.englishName??"Surah "+row.surah_number} · Ayah {row.ayah_number}</p><p className="mt-1 text-xs text-slate-400">{new Date(row.created_at).toLocaleDateString()}</p></div><Link href={"/quran?surah="+row.surah_number+"&ayah="+row.ayah_number} className="rounded-xl bg-emerald-900 px-3 py-2 text-xs font-bold text-white">Open in Quran</Link></div>
    {verse?<><p dir="rtl" className="arabic mt-5 text-right text-2xl leading-[2.1] text-emerald-950">{verse.text}</p><p dir={language==="ur"?"rtl":"ltr"} className="mt-3 text-sm leading-7 text-slate-600">{language==="ur"?verse.urdu:verse.english}</p></>:<p className="mt-4 text-sm text-slate-400">Quran text is loading or unavailable.</p>}
    <label className="mt-4 block text-xs font-bold text-slate-500">Private note<textarea rows={2} value={notes[key]??""} onChange={e=>setNotes(v=>({...v,[key]:e.target.value}))} placeholder="Add a revision note or reflection…" className="control mt-2 w-full rounded-xl p-3 text-sm font-normal"/></label>
    <div className="mt-3 flex flex-wrap justify-end gap-2"><button onClick={()=>void saveNote(row)} disabled={busy===key} className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold text-emerald-900 disabled:opacity-50"><Save size={14}/> Save note</button><button onClick={()=>void remove(row)} disabled={busy===key} className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 disabled:opacity-50"><Trash2 size={14}/> Remove</button></div>
   </article>;
  })}</div>}
 </div></Shell>;
}
