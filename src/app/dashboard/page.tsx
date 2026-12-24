"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import type {LucideIcon} from "lucide-react";
import {Shell} from "@/components/shell";
import {createClient} from "@/lib/supabase/client";
import {appPath} from "@/lib/site";
import {BookOpen,Target,CalendarDays,Headphones,ArrowUpRight,Brain,ChartNoAxesCombined,Flame,BookmarkCheck,Sparkles,Mic,Activity,Search,GraduationCap,Clock3,ChevronRight} from "lucide-react";

const cards=[
 {href:"/quran",title:"Quran Library",desc:"Read all 114 Surahs with Arabic, Urdu and English.",icon:BookOpen,tag:"READ",art:"quran-library.svg"},
 {href:"/voice-coach",title:"Voice Hifz Lab",desc:"Practice recitation and review your saved sessions.",icon:Mic,tag:"PRACTICE",art:"voice-lab.svg"},
 {href:"/my-hifz",title:"My Memorization",desc:"Track memorized ayahs and your personal Hifz map.",icon:Target,tag:"TRACK",art:"hifz-progress.svg"},
 {href:"/planner",title:"Smart Revision",desc:"Plan Sabaq, Sabqi and Manzil for today.",icon:CalendarDays,tag:"PLAN",art:"revision-plan.svg"},
 {href:"/audio",title:"Qari Audio Library",desc:"Listen, repeat and explore available recitations.",icon:Headphones,tag:"LISTEN",art:"qari-audio.svg"},
 {href:"/self-test",title:"Hifz Exam Mode",desc:"Test recall with focused personal practice.",icon:Brain,tag:"TEST",art:"exam-mode.svg"},
 {href:"/progress",title:"Progress & Milestones",desc:"See your activity, streaks and achievements.",icon:ChartNoAxesCombined,tag:"GROW"},
 {href:"/bookmarks",title:"Saved Ayahs",desc:"Return to bookmarked verses and private notes.",icon:BookmarkCheck,tag:"SAVE"},
 {href:"/hifz-health",title:"Hifz Memory Profile",desc:"Review weak ayahs and revision signals.",icon:Activity,tag:"REVIEW"},
 {href:"/mutashabihat",title:"Similar Ayahs",desc:"Compare verses that need extra attention.",icon:Search,tag:"FOCUS"},
 {href:"/learning",title:"Tajweed Learning",desc:"Explore recitation foundations and lessons.",icon:GraduationCap,tag:"LEARN"},
 {href:"/tools",title:"Personal Hifz Tools",desc:"Journal, Juz tracker and offline resources.",icon:Sparkles,tag:"TOOLS"}
];
type Revision={revised_at:string};
function dateKey(d:Date){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
export default function Dashboard(){
 const [name,setName]=useState("");const [count,setCount]=useState(0);const [tracked,setTracked]=useState(0);
 const [target,setTarget]=useState(5);const [sabqi,setSabqi]=useState(10);const [manzil,setManzil]=useState(1);
 const [revisionCount,setRevisionCount]=useState(0);const [streak,setStreak]=useState(0);const [loading,setLoading]=useState(true);const [error,setError]=useState("");
 useEffect(()=>{let live=true;(async()=>{try{const db=createClient();const {data:{user}}=await db.auth.getUser();if(!user){window.location.replace(appPath("/login/"));return}
 const todayKey=dateKey(new Date());const [p,memorized,all,plan,settings,revisions]=await Promise.all([
 db.from("profiles").select("display_name").eq("id",user.id).maybeSingle(),
 db.from("user_ayah_progress").select("*",{count:"exact",head:true}).eq("user_id",user.id).eq("status","memorized"),
 db.from("user_ayah_progress").select("*",{count:"exact",head:true}).eq("user_id",user.id),
 db.from("daily_plans").select("new_ayat_target,sabqi_target,manzil_pages_target").eq("user_id",user.id).eq("plan_date",todayKey).maybeSingle(),
 db.from("user_settings").select("daily_new_ayah_target,daily_revision_target").eq("user_id",user.id).maybeSingle(),
 db.from("user_revision_records").select("revised_at").eq("user_id",user.id).gte("revised_at",new Date(Date.now()-30*86400000).toISOString()).order("revised_at",{ascending:false})]);
 for(const x of [p,memorized,all,plan,settings,revisions])if(x.error)throw x.error;
 const days=new Set((revisions.data??[]).map((r:Revision)=>dateKey(new Date(r.revised_at))));let run=0;const cursor=new Date();if(!days.has(dateKey(cursor)))cursor.setDate(cursor.getDate()-1);while(days.has(dateKey(cursor))&&run<30){run++;cursor.setDate(cursor.getDate()-1)}
 if(live){setName(p.data?.display_name??"");setCount(memorized.count??0);setTracked(all.count??0);setTarget(plan.data?.new_ayat_target??settings.data?.daily_new_ayah_target??5);setSabqi(plan.data?.sabqi_target??settings.data?.daily_revision_target??10);setManzil(plan.data?.manzil_pages_target??1);setRevisionCount((revisions.data??[]).filter((r:Revision)=>dateKey(new Date(r.revised_at))===todayKey).length);setStreak(run)}
 }catch(e){if(live)setError(e instanceof Error?e.message:"Could not load your dashboard.")}finally{if(live)setLoading(false)}})();return()=>{live=false}},[]);
 const pct=tracked?Math.round(count/tracked*100):0;
 return <Shell><div className="mx-auto max-w-[1400px] space-y-7 px-4 py-5 sm:px-6 md:px-9 md:py-8">
  <section className="hn-hero relative isolate overflow-hidden rounded-[30px] p-6 text-white shadow-2xl shadow-emerald-950/15 sm:p-8 lg:p-10">
   <img src={appPath("/illustrations/quran-mosque-hero.svg")} alt="Illustration of a mosque beneath a crescent moon and an open Quran" className="pointer-events-none absolute inset-y-0 right-0 h-full w-full object-cover object-center sm:w-[72%] sm:object-contain sm:object-right" />
   <div className="relative z-[1] max-w-xl"><p className="text-[10px] font-black tracking-[.24em] text-amber-200 sm:text-xs">YOUR PERSONAL QURAN JOURNEY</p>
    <h1 className="mt-3 text-3xl font-black leading-tight sm:text-4xl lg:text-5xl">Assalamu Alaikum{name?", "+name:""}<br/><span className="hn-hero-gold">Keep your Hifz close.</span></h1>
    <p className="mt-3 max-w-md text-sm leading-6 text-emerald-50/80 sm:text-base">A calm space for your Quran reading, memorization and daily revision—one ayah at a time.</p>
    <div className="mt-6 flex flex-wrap gap-3"><Link href="/quran" className="hn-primary-cta"><BookOpen size={17}/> Open Quran <ArrowUpRight size={16}/></Link><Link href="/voice-coach" className="hn-glass-cta"><Mic size={17}/> Voice practice</Link></div>
   </div>
   <div className="pointer-events-none absolute -bottom-16 left-[40%] h-48 w-48 rounded-full border border-amber-200/10"/><div className="pointer-events-none absolute -bottom-24 left-[37%] h-64 w-64 rounded-full border border-amber-200/10"/>
  </section>
  {error&&<p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</p>}
  <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
   <Stat icon={BookmarkCheck} label="Ayahs memorized" value={loading?"…":String(count)} note="Marked in your Hifz tracker" tone="green"/>
   <Stat icon={Target} label="Today's Sabaq" value={loading?"…":String(target)} note="New ayahs planned" tone="gold"/>
   <Stat icon={Flame} label="Revision streak" value={loading?"…":String(streak)+" days"} note="Based on saved revision" tone="rose"/>
   <Stat icon={Sparkles} label="Today's revisions" value={loading?"…":String(revisionCount)} note="Practice records today" tone="violet"/>
  </section>
  <section className="grid gap-5 xl:grid-cols-[1.45fr_.85fr]">
   <div className="hn-panel overflow-hidden p-5 sm:p-7">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="hn-eyebrow">YOUR DAILY ROUTINE</p><h2 className="mt-1 text-xl font-black sm:text-2xl">A little, consistently.</h2><p className="mt-1 text-sm text-slate-500">Keep new memorization and revision in balance.</p></div><Link href="/planner" className="hn-soft-link">Edit plan <ChevronRight size={15}/></Link></div>
    <div className="mt-6 grid grid-cols-3 gap-3">{[["Sabaq",target,"new ayahs","01"],["Sabqi",sabqi,"revision ayahs","02"],["Manzil",manzil,"pages","03"]].map(([label,value,unit,no])=><div key={String(label)} className="hn-routine-card"><span className="hn-routine-number">{no}</span><p className="mt-4 text-xs font-bold text-slate-500">{label}</p><p className="mt-1 text-3xl font-black tracking-tight">{loading?"…":value}</p><p className="mt-1 text-[11px] text-slate-500">{unit}</p></div>)}</div>
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-50/80 p-4 dark:bg-emerald-950/30"><div className="flex items-center gap-3"><span className="rounded-xl bg-white p-2.5 text-emerald-800 shadow-sm dark:bg-emerald-900 dark:text-emerald-100"><Clock3 size={19}/></span><div><p className="text-sm font-bold">Make time for revision</p><p className="text-xs text-slate-500">Your daily plan is ready when you are.</p></div></div><Link href="/planner" className="text-sm font-black text-emerald-800 dark:text-emerald-200">Start now <ArrowUpRight className="inline" size={15}/></Link></div>
   </div>
   <aside className="hn-panel p-5 sm:p-7"><p className="hn-eyebrow">YOUR HIFZ SNAPSHOT</p><h2 className="mt-1 text-xl font-black">Tracked progress</h2><p className="mt-1 text-xs text-slate-500">Memorized among ayahs you have marked.</p>
    <div className="hn-progress-ring mx-auto mt-6 grid h-40 w-40 place-items-center rounded-full" style={{"--progress":loading?0:pct} as React.CSSProperties}><div className="grid h-[124px] w-[124px] place-items-center rounded-full bg-[var(--surface)]"><div className="text-center"><p className="text-3xl font-black">{loading?"…":pct+"%"}</p><p className="text-[10px] text-slate-500">tracked</p></div></div></div>
    <p className="mt-4 text-center text-sm text-slate-600 dark:text-slate-300">{loading?"Loading…":count+" memorized / "+tracked+" tracked"}</p><p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">This reflects your tracked ayahs, not a percentage of the entire Quran.</p>
    <Link href="/my-hifz" className="hn-outline-cta mt-4 w-full">Open My Hifz <ArrowUpRight size={15}/></Link>
   </aside>
  </section>
  <section><div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="hn-eyebrow">YOUR PERSONAL TOOLKIT</p><h2 className="mt-1 text-xl font-black sm:text-2xl">Everything for your Hifz journey</h2></div><span className="text-xs text-slate-500">Made for your own Quran routine</span></div>
   <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{cards.map((c,i)=>{const I=c.icon;return <Link key={c.href} href={c.href} className="hn-feature-card group relative overflow-hidden">{c.art&&<img src={appPath("/illustrations/"+c.art)} alt="" aria-hidden="true" className="hn-card-art pointer-events-none absolute right-2 top-2 h-20 w-28 object-contain sm:h-24 sm:w-32"/>}<div className="relative z-[1] flex items-start justify-between"><span className={"hn-feature-icon hn-feature-icon-"+(i%6)}><I size={21}/></span><span className="hn-feature-tag">{c.tag}</span></div><h3 className="relative z-[1] mt-4 text-base font-black">{c.title}</h3><p className="relative z-[1] mt-1 max-w-sm text-sm leading-6 text-slate-500">{c.desc}</p><div className="relative z-[1] mt-4 flex items-center justify-between text-xs font-bold text-emerald-800 dark:text-emerald-200"><span>Open feature</span><ArrowUpRight size={16} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"/></div></Link>})}</div>
  </section>
 </div></Shell>;
}
function Stat({icon:Icon,label,value,note,tone}:{icon:LucideIcon;label:string;value:string;note:string;tone:string}){return <div className="hn-stat-card"><span className={"hn-stat-icon hn-stat-"+tone}><Icon size={19}/></span><div className="min-w-0"><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-1 text-2xl font-black tracking-tight">{value}</p><p className="mt-1 truncate text-[11px] text-slate-400">{note}</p></div></div>}
