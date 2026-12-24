"use client";
import {useEffect,useState} from "react";
import {Shell} from "@/components/shell";
import {createClient} from "@/lib/supabase/client";
import {appPath} from "@/lib/site";
type Row={surah_number:number;ayah_number:number;status:string;updated_at:string};
export default function MyHifz(){
 const [rows,setRows]=useState<Row[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState("");
 useEffect(()=>{let live=true;(async()=>{try{const db=createClient();const {data:{user}}=await db.auth.getUser();if(!user){window.location.replace(appPath("/login/"));return}const {data,error}=await db.from("user_ayah_progress").select("surah_number,ayah_number,status,updated_at").eq("user_id",user.id).order("updated_at",{ascending:false});if(error)throw error;if(live)setRows((data??[]) as Row[])}catch(e){if(live)setError(e instanceof Error?e.message:"Unable to load progress.")}finally{if(live)setLoading(false)}})();return()=>{live=false}},[]);
 const count=(s:string)=>rows.filter(r=>r.status===s).length;
 return <Shell><div className="mx-auto max-w-5xl px-5 py-8 md:px-10"><h1 className="text-3xl font-black">My Hifz</h1><p className="mt-2 text-slate-500">Your ayah-by-ayah memorization tracker.</p>{error&&<p className="mt-4 text-sm text-rose-700">{error}</p>}<div className="mt-6 grid gap-4 sm:grid-cols-3">{[["Memorized",count("memorized")],["Learning",count("learning")],["Needs revision",count("revision_needed")]].map(([label,value])=><div key={String(label)} className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-4xl font-black">{loading?"…":value}</p></div>)}</div><div className="mt-6 rounded-2xl border bg-white p-5"><h2 className="font-bold">Recently updated</h2>{loading?<p className="mt-3 text-sm text-slate-500">Loading…</p>:rows.length===0?<p className="mt-3 text-sm text-slate-500">Open Quran and mark ayahs as Learning or Memorized to start your tracker.</p>:rows.slice(0,100).map(r=><div key={r.surah_number+"-"+r.ayah_number} className="flex items-center justify-between gap-3 border-b py-3 text-sm"><span>Surah {r.surah_number} · Ayah {r.ayah_number}</span><b className="capitalize">{r.status.replaceAll("_"," ")}</b></div>)}</div></div></Shell>;
}
