"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect,useState} from "react";
import {createClient} from "@/lib/supabase/client";
import {appPath} from "@/lib/site";
import {BookOpen,CalendarDays,ChartNoAxesCombined,House,BookmarkCheck,LogOut,Settings,Brain,Headphones,Moon,Sun,Languages} from "lucide-react";
const nav=[
 {href:"/dashboard",label:"Home",ur:"صفحہ اول",ar:"الرئيسية",icon:House},
 {href:"/quran",label:"Quran",ur:"قرآن",ar:"القرآن",icon:BookOpen},
 {href:"/my-hifz",label:"My Hifz",ur:"میرا حفظ",ar:"حفظي",icon:BookmarkCheck},
 {href:"/planner",label:"Planner",ur:"منصوبہ",ar:"الخطة",icon:CalendarDays},
 {href:"/self-test",label:"Self-test",ur:"آزمائش",ar:"اختبار",icon:Brain},
 {href:"/audio",label:"Audio",ur:"تلاوت",ar:"التلاوة",icon:Headphones},
 {href:"/progress",label:"Progress",ur:"ترقی",ar:"التقدم",icon:ChartNoAxesCombined}
];
export function Shell({children}:{children:React.ReactNode}){
 const path=usePathname();const [theme,setTheme]=useState<"light"|"dark">("light");const [lang,setLang]=useState("en");
 useEffect(()=>{const savedTheme=localStorage.getItem("hifznexa-theme");const savedLang=localStorage.getItem("hifznexa-language");if(savedTheme==="dark"){setTheme("dark");document.documentElement.classList.add("dark")}if(savedLang==="ur"||savedLang==="ar")setLang(savedLang)},[]);
 function toggleTheme(){const next=theme==="light"?"dark":"light";setTheme(next);localStorage.setItem("hifznexa-theme",next);document.documentElement.classList.toggle("dark",next==="dark")}
 function changeLanguage(value:string){setLang(value);localStorage.setItem("hifznexa-language",value)}
 async function signOut(){await createClient().auth.signOut();window.location.href=appPath("/")}
 const label=(n:typeof nav[number])=>lang==="ur"?n.ur:lang==="ar"?n.ar:n.label;
 return <div className="min-h-screen md:flex"><aside className="sidebar hidden w-64 flex-col border-r p-5 md:flex"><Link href="/dashboard" className="mb-8 text-2xl font-black text-emerald-950 dark:text-emerald-100">HifzNexa<span className="text-amber-600">.</span></Link><nav className="space-y-1">{nav.map(n=>{const I=n.icon;return <Link key={n.href} href={n.href} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold ${path===n.href?"nav-active":"nav-link"}`}><I size={18}/>{label(n)}</Link>})}</nav><div className="mt-auto space-y-4 border-t border-emerald-950/10 pt-5 dark:border-white/10"><Link href="/settings" className="nav-link flex gap-2 text-sm"><Settings size={16}/> {lang==="ur"?"ترتیبات":lang==="ar"?"الإعدادات":"Settings"}</Link><button onClick={()=>void signOut()} className="nav-link flex gap-2 text-sm"><LogOut size={16}/> {lang==="ur"?"لاگ آؤٹ":lang==="ar"?"تسجيل الخروج":"Sign out"}</button></div></aside><main className="min-w-0 flex-1 pb-24 md:pb-8"><header className="topbar sticky top-0 z-10 flex items-center justify-between border-b px-4 py-3 backdrop-blur md:px-8"><Link href="/dashboard" className="text-lg font-black text-emerald-950 dark:text-emerald-100 md:hidden">HifzNexa<span className="text-amber-600">.</span></Link><div className="ml-auto flex items-center gap-2"><label className="sr-only" htmlFor="hifznexa-language">Language</label><span className="text-slate-500"><Languages size={17}/></span><select id="hifznexa-language" aria-label="Language" value={lang} onChange={e=>changeLanguage(e.target.value)} className="control rounded-lg px-2 py-2 text-xs font-semibold"><option value="en">English</option><option value="ur">اردو</option><option value="ar">العربية</option></select><button onClick={toggleTheme} aria-label="Toggle dark mode" className="control rounded-lg p-2">{theme==="light"?<Moon size={17}/>:<Sun size={17}/>}</button></div></header>{children}</main><nav className="mobile-nav fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 px-1 py-2 backdrop-blur md:hidden">{nav.slice(0,5).map(n=>{const I=n.icon;return <Link key={n.href} href={n.href} className={`flex flex-col items-center gap-1 py-1 text-[10px] ${path===n.href?"text-emerald-800 dark:text-emerald-200 font-bold":"text-slate-500"}`}><I size={19}/>{label(n)}</Link>})}</nav></div>;
}
