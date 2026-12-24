"use client";
import Link from "next/link";
import {useEffect,useMemo,useState} from "react";
import {Shell} from "@/components/shell";
import {createClient} from "@/lib/supabase/client";
import {appPath} from "@/lib/site";
import {Activity,Brain,CalendarClock,Flame,ShieldCheck,Target,TrendingUp} from "lucide-react";

type ProgressRow={surah_number:number;ayah_number:number;status:string};
type Revision={surah_number:number;ayah_number:number;result:string;revised_at:string};
type Due=Revision & {dueAt:Date;days:number};

function dayKey(value:Date){return value.getFullYear()+"-"+value.getMonth()+"-"+value.getDate()}
function dueInterval(result:string){return result==="strong"?7:result==="needs_practice"?2:1}
export default function HifzHealth(){
 const [progress,setProgress]=useState<ProgressRow[]>([]);
 const [revisions,setRevisions]=useState<Revision[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 useEffect(()=>{let live=true;(async()=>{
  try{
   const db=createClient();const {data:{user}}=await db.auth.getUser();
   if(!user){window.location.replace(appPath("/login/"));return}
   const [p,r]=await Promise.all([
    db.from("user_ayah_progress").select("surah_number,ayah_number,status").eq("user_id",user.id),
    db.from("user_revision_records").select("surah_number,ayah_number,result,revised_at").eq("user_id",user.id).order("revised_at",{ascending:false}).limit(1500)
   ]);
   if(p.error)throw p.error;if(r.error)throw r.error;
   if(live){setProgress(p.data??[]);setRevisions(r.data??[])}
  }catch(e){if(live)setError(e instanceof Error?e.message:"Could not load Hifz health data.")}
  finally{if(live)setLoading(false)}
 })();return()=>{live=false}},[]);
 const latest=useMemo(()=>{
  const map=new Map<string,Revision>();
  for(const row of revisions){const key=row.surah_number+":"+row.ayah_number;if(!map.has(key))map.set(key,row)}
  return [...map.values()];
 },[revisions]);
 const due=useMemo(()=>{
  const now=Date.now();
  return latest.map(row=>{const days=dueInterval(row.result);const dueAt=new Date(new Date(row.revised_at).getTime()+days*86400000);return {...row,dueAt,days}})
   .filter(row=>row.dueAt.getTime()<=now).sort((a,b)=>a.dueAt.getTime()-b.dueAt.getTime());
 },[latest]);
 const weak=progress.filter(row=>row.status==="revision_needed");
 const recent=revisions.filter(row=>Date.now()-new Date(row.revised_at).getTime()<=30*86400000);
 const strongRate=recent.length?Math.round(recent.filter(row=>row.result==="strong").length/recent.length*100):0;
 const activeDays=new Set(recent.filter(row=>Date.now()-new Date(row.revised_at).getTime()<=7*86400000).map(row=>dayKey(new Date(row.revised_at)))).size;
 const consistency=Math.round(activeDays/7*100);
 const score=recent.length?Math.round(strongRate*.7+consistency*.3):null;
 const memorized=progress.filter(row=>row.status==="memorized").length;
 const tracked=progress.length;
 const label=score===null?"Not enough data":score>=85?"Consistent":score>=65?"Building strength":score>=40?"Needs attention":"Restart gently";
 return <Shell><div className="w-full max-w-none px-5 py-8 md:px-10">
  <p className="text-xs font-black tracking-[.18em] text-emerald-700">PERSONAL HIFZ INSIGHTS</p><h1 className="mt-2 text-3xl font-black">Hifz Health & Revision Forecast</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">A transparent estimate based on your saved self-assessments and revision activity. It is a planning aid, not an assessment of Quran recitation quality.</p>
  {error&&<p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
  <section className="mt-6 grid gap-4 md:grid-cols-[1.1fr_1fr_1fr]">
   <div className="rounded-2xl bg-[#123b2d] p-5 text-white"><div className="flex items-center gap-2 text-emerald-100"><Brain size={18}/><span className="text-sm font-bold">Hifz Health Score</span></div><p className="mt-4 text-5xl font-black">{loading?"…":score===null?"—":score+"%"}</p><p className="mt-2 text-sm text-emerald-100">{loading?"Calculating…":label}</p><p className="mt-4 text-xs leading-5 text-emerald-100/75">70% recent strong recall + 30% active revision days in the last 7 days.</p></div>
   <Metric icon={TrendingUp} title="Strong recall" value={loading?"…":recent.length?strongRate+"%":"—"} note={recent.length+" assessments in last 30 days"}/>
   <Metric icon={Flame} title="Weekly consistency" value={loading?"…":activeDays+"/7 days"} note="Days with a saved revision"/>
  </section>
  <section className="mt-5 grid gap-4 sm:grid-cols-3">
   <Metric icon={CalendarClock} title="Overdue revisions" value={loading?"…":String(due.length)} note="Based on your latest result per ayah"/>
   <Metric icon={Target} title="Marked weak ayahs" value={loading?"…":String(weak.length)} note="Set to Needs revision in My Hifz"/>
   <Metric icon={ShieldCheck} title="Memorized ayahs" value={loading?"…":String(memorized)} note={tracked+" ayahs currently tracked"}/>
  </section>
  <section className="mt-6 rounded-2xl border bg-white p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-black">Forgetting Predictor · Due next</h2><p className="mt-1 text-xs text-slate-500">Suggested intervals: Strong 7 days · Needs practice 2 days · Not remembered 1 day.</p></div><Link href="/planner" className="rounded-xl bg-emerald-900 px-4 py-2.5 text-xs font-bold text-white">Open revision planner</Link></div>
   {loading?<p className="mt-4 text-sm text-slate-500">Loading your revision history…</p>:due.length?<div className="mt-4 divide-y">{due.slice(0,20).map(row=><div key={row.surah_number+":"+row.ayah_number} className="flex flex-wrap items-center justify-between gap-2 py-3"><div><b className="text-sm">Surah {row.surah_number} · Ayah {row.ayah_number}</b><p className="mt-1 text-xs text-slate-500">Last result: {row.result.replaceAll("_"," ")}</p></div><span className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900">Due {row.dueAt.toLocaleDateString()}</span></div>)}</div>:<p className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">No overdue ayahs found. Save results in Voice Coach or Self-test to build your forecast.</p>}
  </section>
  <section className="mt-5 grid gap-4 sm:grid-cols-2"><Link href="/voice-coach" className="rounded-2xl border bg-white p-5 transition hover:border-emerald-600"><Activity className="text-emerald-800"/><h2 className="mt-3 font-bold">Practice weak ayahs</h2><p className="mt-1 text-sm text-slate-500">Use Voice Coach to record a recitation and save your self-assessment.</p></Link><Link href="/progress" className="rounded-2xl border bg-white p-5 transition hover:border-emerald-600"><TrendingUp className="text-emerald-800"/><h2 className="mt-3 font-bold">View full progress report</h2><p className="mt-1 text-sm text-slate-500">Review memorization totals and your revision activity.</p></Link></section>
 </div></Shell>;
}
function Metric({icon:Icon,title,value,note}:{icon:typeof Activity;title:string;value:string;note:string}){return <div className="rounded-2xl border bg-white p-5"><Icon size={19} className="text-emerald-800"/><p className="mt-3 text-xs font-semibold text-slate-500">{title}</p><p className="mt-1 text-3xl font-black text-emerald-950">{value}</p><p className="mt-1 text-xs text-slate-400">{note}</p></div>}
