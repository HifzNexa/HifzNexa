"use client";
import {useEffect,useMemo,useState} from "react";
import {Shell} from "@/components/shell";
import {createClient} from "@/lib/supabase/client";
import {ChevronLeft,ChevronRight,CalendarDays,Save,Target} from "lucide-react";

function keyOf(date:Date){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-")}
function shift(date:Date,days:number){const next=new Date(date);next.setDate(next.getDate()+days);return next}
function sameDay(a:Date,b:Date){return keyOf(a)===keyOf(b)}
export default function Planner(){
 const [selected,setSelected]=useState(()=>new Date());
 const [a,A]=useState(5),[b,B]=useState(10),[c,C]=useState(1);
 const [msg,M]=useState(""),[loading,L]=useState(true),[saving,S]=useState(false);
 const week=useMemo(()=>Array.from({length:7},(_,i)=>shift(selected,i-3)),[selected]);
 useEffect(()=>{let live=true;L(true);M("");(async()=>{const db=createClient();const {data:{user}}=await db.auth.getUser();if(!user){if(live){M("Please sign in to save your personal plan.");L(false)}return}
  const [plan,settings]=await Promise.all([
   db.from("daily_plans").select("new_ayat_target,sabqi_target,manzil_pages_target").eq("user_id",user.id).eq("plan_date",keyOf(selected)).maybeSingle(),
   db.from("user_settings").select("daily_new_ayah_target,daily_revision_target").eq("user_id",user.id).maybeSingle()
  ]);
  if(!live)return;
  if(plan.error||settings.error){M(plan.error?.message??settings.error?.message??"Could not load plan.");L(false);return}
  A(plan.data?.new_ayat_target??settings.data?.daily_new_ayah_target??5);
  B(plan.data?.sabqi_target??settings.data?.daily_revision_target??10);
  C(plan.data?.manzil_pages_target??1);L(false);
 })().catch(e=>{if(live){M(e instanceof Error?e.message:"Could not load plan.");L(false)}});return()=>{live=false}},[selected]);
 async function save(){S(true);M("");try{const db=createClient();const {data:{user}}=await db.auth.getUser();if(!user)throw new Error("Please sign in first.");const {error}=await db.from("daily_plans").upsert({user_id:user.id,plan_date:keyOf(selected),new_ayat_target:a,sabqi_target:b,manzil_pages_target:c},{onConflict:"user_id,plan_date"});if(error)throw error;M("Plan saved for "+selected.toLocaleDateString()+".")}catch(e){M(e instanceof Error?e.message:"Could not save plan.")}finally{S(false)}}
 const targets=[{name:"Sabaq · New ayahs",value:a,set:A,max:50,unit:"ayahs"},{name:"Sabqi · Recent revision",value:b,set:B,max:100,unit:"ayahs"},{name:"Manzil · Older revision",value:c,set:C,max:30,unit:"pages"}];
 return <Shell><div className="mx-auto max-w-4xl px-5 py-8 md:px-10">
  <p className="text-xs font-black tracking-[.18em] text-emerald-700">DAILY HIFZ ROUTINE</p><h1 className="mt-2 text-3xl font-black">Revision planner</h1><p className="mt-2 text-sm text-slate-500">Plan new memorization and revision one day at a time.</p>
  <section className="mt-6 rounded-2xl border bg-white p-4 md:p-5"><div className="flex items-center justify-between gap-3"><button aria-label="Previous day" onClick={()=>setSelected(v=>shift(v,-1))} className="control rounded-xl p-2"><ChevronLeft/></button><div className="text-center"><p className="text-xs font-semibold text-slate-500">SELECTED DAY</p><h2 className="mt-1 text-lg font-black">{selected.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"})}</h2></div><button aria-label="Next day" onClick={()=>setSelected(v=>shift(v,1))} className="control rounded-xl p-2"><ChevronRight/></button></div>
   <div className="mt-4 grid grid-cols-7 gap-1.5">{week.map(d=><button key={keyOf(d)} onClick={()=>setSelected(d)} className={`rounded-xl px-1 py-3 text-center ${sameDay(d,selected)?"bg-emerald-900 text-white":"bg-emerald-50 text-emerald-950"}`}><span className="block text-[10px] font-semibold">{d.toLocaleDateString(undefined,{weekday:"short"})}</span><span className="mt-1 block text-sm font-black">{d.getDate()}</span></button>)}</div>
   <button onClick={()=>setSelected(new Date())} className="mt-3 text-xs font-bold text-emerald-800">Jump to today</button>
  </section>
  <div className="mt-5 flex items-center gap-2"><Target className="text-emerald-800"/><h2 className="font-black">Your targets</h2></div>
  {targets.map(x=><section key={x.name} className="mt-3 rounded-2xl border bg-white p-5"><div className="flex items-center justify-between gap-3"><b className="text-sm">{x.name}</b><span className="text-lg font-black text-emerald-900">{x.value} <small className="text-xs font-medium text-slate-500">{x.unit}</small></span></div><input aria-label={x.name} className="mt-4 w-full accent-emerald-800" type="range" min="0" max={x.max} value={x.value} onChange={e=>x.set(+e.target.value)}/><div className="flex justify-between text-[10px] text-slate-400"><span>0</span><span>{x.max}</span></div></section>)}
  <button disabled={saving||loading} onClick={()=>void save()} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 p-3.5 font-bold text-white disabled:opacity-50"><Save size={17}/>{saving?"Saving…":"Save selected day plan"}</button>
  {loading&&<p className="mt-3 text-center text-xs text-slate-500">Loading saved targets…</p>}{msg&&<p role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">{msg}</p>}
  <p className="mt-5 rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-900"><CalendarDays size={15} className="mr-1 inline"/> Targets are personal planning aids. Adjust them to your available time and revision needs.</p>
 </div></Shell>
}