"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import type {LucideIcon} from "lucide-react";
import {Shell} from "@/components/shell";
import {createClient} from "@/lib/supabase/client";
import {appPath} from "@/lib/site";
import {BookOpen,Target,CalendarDays,Headphones,ArrowUpRight,Brain,ChartNoAxesCombined,Flame,BookmarkCheck,Sparkles,Mic,Activity,Search,GraduationCap} from "lucide-react";

const cards=[
 {href:"/quran",title:"Read Quran",desc:"All 114 Surahs with Urdu and English translations",icon:BookOpen},
 {href:"/bookmarks",title:"Quran bookmarks",desc:"Saved ayahs and private revision notes",icon:BookmarkCheck},
 {href:"/my-hifz",title:"My Hifz",desc:"Review your memorization tracker",icon:Target},
 {href:"/planner",title:"Daily planner",desc:"Balance Sabaq, Sabqi and Manzil",icon:CalendarDays},
 {href:"/audio",title:"Listen & repeat",desc:"Recitation from available Qaris",icon:Headphones},
 {href:"/voice-coach",title:"Voice Hifz Coach",desc:"Record recitation, review Arabic transcript and save practice results",icon:Mic},
 {href:"/self-test",title:"Test your Hifz",desc:"Practice active recall and record results",icon:Brain},
 {href:"/progress",title:"Progress report",desc:"See your revision activity and milestones",icon:ChartNoAxesCombined},
 {href:"/tools",title:"More Hifz tools",desc:"Smart revision, Juz tracker, journal and offline Quran",icon:Sparkles},
 {href:"/hifz-health",title:"Hifz Health",desc:"Estimate recall strength and see ayahs due for revision",icon:Activity}
 ,{href:"/mutashabihat",title:"Similar Ayahs",desc:"Compare mutashabih verses and strengthen precise recall",icon:Search}
 ,{href:"/learning",title:"Tajweed & Makharij",desc:"Study recitation foundations and guided learning lessons",icon:GraduationCap}
];
type Revision={revised_at:string};
function dateKey(d:Date){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
export default function Dashboard(){
 const [name,setName]=useState("");
 const [count,setCount]=useState(0);
 const [tracked,setTracked]=useState(0);
 const [target,setTarget]=useState(5);
 const [sabqi,setSabqi]=useState(10);
 const [manzil,setManzil]=useState(1);
 const [revisionCount,setRevisionCount]=useState(0);
 const [streak,setStreak]=useState(0);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 useEffect(()=>{
  let live=true;
  (async()=>{
   try{
    const db=createClient();const {data:{user}}=await db.auth.getUser();
    if(!user){window.location.replace(appPath("/login/"));return}
    const todayKey=dateKey(new Date());
    const [p,memorized,all,plan,settings,revisions]=await Promise.all([
     db.from("profiles").select("display_name").eq("id",user.id).maybeSingle(),
     db.from("user_ayah_progress").select("*",{count:"exact",head:true}).eq("user_id",user.id).eq("status","memorized"),
     db.from("user_ayah_progress").select("*",{count:"exact",head:true}).eq("user_id",user.id),
     db.from("daily_plans").select("new_ayat_target,sabqi_target,manzil_pages_target").eq("user_id",user.id).eq("plan_date",todayKey).maybeSingle(),
     db.from("user_settings").select("daily_new_ayah_target,daily_revision_target").eq("user_id",user.id).maybeSingle(),
     db.from("user_revision_records").select("revised_at").eq("user_id",user.id).gte("revised_at",new Date(Date.now()-30*86400000).toISOString()).order("revised_at",{ascending:false})
    ]);
    for(const x of [p,memorized,all,plan,settings,revisions])if(x.error)throw x.error;
    const days=new Set((revisions.data??[]).map((r:Revision)=>dateKey(new Date(r.revised_at))));
    let run=0;const cursor=new Date();
    if(!days.has(dateKey(cursor)))cursor.setDate(cursor.getDate()-1);
    while(days.has(dateKey(cursor))&&run<30){run++;cursor.setDate(cursor.getDate()-1)}
    if(live){setName(p.data?.display_name??"");setCount(memorized.count??0);setTracked(all.count??0);setTarget(plan.data?.new_ayat_target??settings.data?.daily_new_ayah_target??5);setSabqi(plan.data?.sabqi_target??settings.data?.daily_revision_target??10);setManzil(plan.data?.manzil_pages_target??1);setRevisionCount((revisions.data??[]).filter((r:Revision)=>dateKey(new Date(r.revised_at))===todayKey).length);setStreak(run)}
   }catch(e){if(live)setError(e instanceof Error?e.message:"Could not load your dashboard.")}
   finally{if(live)setLoading(false)}
  })();
  return()=>{live=false};
 },[]);
 const pct=tracked?Math.round(count/tracked*100):0;
 return <Shell><div className="mx-auto max-w-6xl px-5 py-7 md:px-10 md:py-10">
  <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-black tracking-[.2em] text-emerald-700">YOUR QURAN JOURNEY</p><h1 className="mt-2 text-3xl font-black text-emerald-950 md:text-4xl">Assalamu Alaikum{name?", "+name:""}</h1><p className="mt-2 text-sm text-slate-500">Small, steady steps make a beautiful habit.</p></div><Link href="/planner" className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm font-bold text-emerald-900"><CalendarDays size={16}/> Today&apos;s plan</Link></div>
  {error&&<p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
  <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
   <Stat icon={BookmarkCheck} label="Ayahs memorized" value={loading?"…":String(count)} note="Marked as memorized"/>
   <Stat icon={Target} label="Daily new target" value={loading?"…":String(target)} note="Sabaq ayahs"/>
   <Stat icon={Flame} label="Revision streak" value={loading?"…":String(streak)+" days"} note="Based on recorded revision"/>
   <Stat icon={Sparkles} label="Today's revisions" value={loading?"…":String(revisionCount)} note="Sessions recorded today"/>
  </section>
  <section className="mt-7 overflow-hidden rounded-3xl bg-[#123b2d] p-6 text-white shadow-xl shadow-emerald-950/10 md:p-8">
   <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold tracking-[.18em] text-emerald-200">YOUR DAILY INTENTION</p><h2 className="mt-2 text-2xl font-black">A little, consistently.</h2><p className="mt-2 max-w-lg text-sm leading-6 text-emerald-100/75">Keep new memorization and revision balanced. Adjust your daily plan whenever your routine changes.</p></div><div className="rounded-2xl bg-white/10 p-3 text-amber-200"><BookOpen size={26}/></div></div>
   <div className="mt-6 grid grid-cols-3 gap-3">{[["Sabaq",target,"new ayahs"],["Sabqi",sabqi,"revision ayahs"],["Manzil",manzil,"pages"]].map(([label,value,unit])=><div key={String(label)} className="rounded-2xl border border-white/10 bg-white/[.08] p-4"><p className="text-xs font-semibold text-emerald-200">{label}</p><p className="mt-1 text-3xl font-black">{loading?"…":value}</p><p className="text-[11px] text-emerald-100/60">{unit}</p></div>)}</div>
   <Link href="/planner" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#f3e7c4] px-4 py-3 text-sm font-bold text-emerald-950">Open daily planner <ArrowUpRight size={16}/></Link>
  </section>
  <section className="mt-7 grid gap-4 md:grid-cols-[1fr_300px]">
   <div><div className="flex items-center justify-between"><h2 className="text-xl font-black text-emerald-950">Your Hifz tools</h2><Link href="/progress" className="text-xs font-bold text-emerald-800">View progress</Link></div><div className="mt-4 grid gap-3 sm:grid-cols-2">{cards.map(c=>{const I=c.icon;return <Link key={c.href} href={c.href} className="group rounded-2xl border bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg"><div className="flex items-center justify-between"><span className="rounded-xl bg-emerald-50 p-3 text-emerald-800"><I size={21}/></span><ArrowUpRight size={17} className="text-slate-400 transition group-hover:text-emerald-800"/></div><h3 className="mt-4 font-bold text-emerald-950">{c.title}</h3><p className="mt-1 text-sm leading-6 text-slate-500">{c.desc}</p></Link>})}</div></div>
   <aside className="rounded-2xl border bg-white p-5"><h2 className="font-bold text-emerald-950">Your tracked progress</h2><p className="mt-1 text-xs text-slate-500">Memorized among ayahs you have marked</p><div className="relative mx-auto mt-5 grid h-36 w-36 place-items-center rounded-full" style={{background:`conic-gradient(#176448 ${loading?0:pct}%, #e4eee6 0)`}}><div className="grid h-28 w-28 place-items-center rounded-full bg-white"><div className="text-center"><p className="text-3xl font-black text-emerald-950">{loading?"…":pct+"%"}</p><p className="text-[10px] text-slate-500">tracked</p></div></div></div><p className="mt-4 text-center text-sm text-slate-600">{loading?"Loading…":count+" memorized / "+tracked+" tracked"}</p><p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">This is your tracked-ayah progress, not a percentage of the entire Quran.</p><Link href="/my-hifz" className="mt-4 block rounded-xl border p-3 text-center text-sm font-bold text-emerald-900">Open My Hifz</Link></aside>
  </section>
 </div></Shell>;
}
function Stat({icon:Icon,label,value,note}:{icon:LucideIcon;label:string;value:string;note:string}){return <div className="rounded-2xl border bg-white p-5"><span className="inline-flex rounded-xl bg-emerald-50 p-2.5 text-emerald-800"><Icon size={18}/></span><p className="mt-3 text-xs font-semibold text-slate-500">{label}</p><p className="mt-1 text-2xl font-black text-emerald-950">{value}</p><p className="mt-1 text-[11px] text-slate-400">{note}</p></div>}
