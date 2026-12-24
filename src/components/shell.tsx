"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect,useState} from "react";
import {createClient} from "@/lib/supabase/client";
import {appPath} from "@/lib/site";
import {BookOpen,CalendarDays,ChartNoAxesCombined,House,Bookmark,BookmarkCheck,LogOut,Settings,Brain,Headphones,Mic,Moon,Sun,Languages,UserRound,LayoutGrid,Search,Activity,GraduationCap} from "lucide-react";

const nav=[
 {href:"/dashboard",label:"Home",ur:"صفحہ اول",ar:"الرئيسية",icon:House},
 {href:"/quran",label:"Quran",ur:"قرآن",ar:"القرآن",icon:BookOpen},
 {href:"/bookmarks",label:"Bookmarks",ur:"محفوظ آیات",ar:"الآيات المحفوظة",icon:Bookmark},
 {href:"/my-hifz",label:"My Hifz",ur:"میرا حفظ",ar:"حفظي",icon:BookmarkCheck},
 {href:"/planner",label:"Planner",ur:"منصوبہ",ar:"الخطة",icon:CalendarDays},
 {href:"/self-test",label:"Self-test",ur:"آزمائش",ar:"اختبار",icon:Brain},
 {href:"/voice-coach",label:"Voice Coach",ur:"آواز",ar:"مدرب الصوت",icon:Mic},
 {href:"/audio",label:"Audio",ur:"تلاوت",ar:"التلاوة",icon:Headphones},
 {href:"/progress",label:"Progress",ur:"ترقی",ar:"التقدم",icon:ChartNoAxesCombined},
 {href:"/tools",label:"Hifz tools",ur:"حفظ ٹولز",ar:"أدوات الحفظ",icon:LayoutGrid},
 {href:"/mutashabihat",label:"Similar Ayahs",ur:"متشابہ آیات",ar:"الآيات المتشابهة",icon:Search},
 {href:"/hifz-health",label:"Hifz Health",ur:"حفظ کی کیفیت",ar:"صحة الحفظ",icon:Activity},
 {href:"/learning",label:"Learning Studio",ur:"سیکھنے کا مرکز",ar:"مركز التعلم",icon:GraduationCap}
];
const mobileNav=[
 {href:"/dashboard",label:"Home",ur:"گھر",ar:"الرئيسية",icon:House},
 {href:"/quran",label:"Quran",ur:"قرآن",ar:"القرآن",icon:BookOpen},
 {href:"/bookmarks",label:"Saved",ur:"محفوظ",ar:"المحفوظات",icon:Bookmark},
 {href:"/my-hifz",label:"Hifz",ur:"حفظ",ar:"حفظي",icon:BookmarkCheck},
 {href:"/planner",label:"Plan",ur:"منصوبہ",ar:"الخطة",icon:CalendarDays},
 {href:"/voice-coach",label:"Voice",ur:"آواز",ar:"الصوت",icon:Mic},
 {href:"/audio",label:"Audio",ur:"تلاوت",ar:"التلاوة",icon:Headphones},
 {href:"/settings",label:"Profile",ur:"پروفائل",ar:"الملف",icon:UserRound}
];
export function Shell({children}:{children:React.ReactNode}){
 const path=usePathname();
 const [theme,setTheme]=useState<"light"|"dark">("light");
 const [lang,setLang]=useState("en");
 const [displayName,setDisplayName]=useState("");
 useEffect(()=>{
  const savedTheme=localStorage.getItem("hifznexa-theme");
  const savedLang=localStorage.getItem("hifznexa-language");
  if(savedTheme==="dark"){setTheme("dark");document.documentElement.classList.add("dark")}
  if(savedLang==="ur"||savedLang==="ar"){setLang(savedLang);document.documentElement.lang=savedLang;document.documentElement.dir="rtl"}else{document.documentElement.lang="en";document.documentElement.dir="ltr"}
  const db=createClient();
  void db.auth.getUser().then(async ({data})=>{
   if(!data.user)return;
   const {data:profile}=await db.from("profiles").select("display_name").eq("id",data.user.id).maybeSingle();
   if(profile?.display_name)setDisplayName(profile.display_name);
  }).catch(()=>undefined);
 },[]);
 useEffect(()=>{
  let timer:number|undefined;let active=true;
  (async()=>{
   try{
    if(!("Notification" in window)||Notification.permission!=="granted")return;
    const db=createClient();const {data:{user}}=await db.auth.getUser();if(!user||!active)return;
    const {data}=await db.from("user_settings").select("reminder_enabled,reminder_time").eq("user_id",user.id).maybeSingle();
    if(!active||!data?.reminder_enabled||!data.reminder_time)return;
    const check=()=>{
     const now=new Date();const date=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
     const time=[String(now.getHours()).padStart(2,"0"),String(now.getMinutes()).padStart(2,"0")].join(":");
     const key="hifznexa-reminder-shown-"+date;
     if(time===String(data.reminder_time).slice(0,5)&&localStorage.getItem(key)!=="yes"){
      new Notification("HifzNexa · Time for revision",{body:"Your daily Sabaq, Sabqi and Manzil are waiting. Take a small step today."});
      localStorage.setItem(key,"yes");
     }
    };
    check();timer=window.setInterval(check,30000);
   }catch{return}
  })();
  return()=>{active=false;if(timer!==undefined)window.clearInterval(timer)};
 },[]);
 function toggleTheme(){const next=theme==="light"?"dark":"light";setTheme(next);localStorage.setItem("hifznexa-theme",next);document.documentElement.classList.toggle("dark",next==="dark")}
 function changeLanguage(value:string){setLang(value);localStorage.setItem("hifznexa-language",value);document.documentElement.lang=value;document.documentElement.dir=value==="ur"||value==="ar"?"rtl":"ltr"}
 async function signOut(){await createClient().auth.signOut();window.location.href=appPath("/")}
 const label=(n:typeof nav[number])=>lang==="ur"?n.ur:lang==="ar"?n.ar:n.label;
 const mobileLabel=(n:typeof mobileNav[number])=>lang==="ur"?n.ur:lang==="ar"?n.ar:n.label;
 const pageTitle=nav.find(n=>path===n.href||path.startsWith(n.href+"/"))?.label??"Settings";
 return <div className="app-shell min-h-screen md:flex">
  <aside className="sidebar hidden w-64 flex-col border-r p-5 md:flex">
   <Link href="/dashboard" className="mb-8 flex items-center gap-2 text-2xl font-black text-emerald-950 dark:text-emerald-100"><span className="brand-mark"><img src={appPath("/icon.svg")} alt="" aria-hidden="true" className="h-full w-full object-cover"/></span>HifzNexa<span className="text-amber-600">.</span></Link>
   <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-slate-400">Your memorization space</p>
   <nav className="space-y-1">{nav.map(n=>{const I=n.icon;const active=path===n.href||path.startsWith(n.href+"/");return <Link key={n.href} href={n.href} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${active?"nav-active":"nav-link"}`}><I size={18}/>{label(n)}</Link>})}</nav>
   <div className="mt-auto space-y-4 border-t border-emerald-950/10 pt-5 dark:border-white/10">
    <Link href="/settings" className={`nav-link flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${path.startsWith("/settings")?"nav-active":""}`}><Settings size={16}/> {lang==="ur"?"ترتیبات":lang==="ar"?"الإعدادات":"Settings"}</Link>
    <button onClick={()=>void signOut()} className="nav-link flex w-full items-center gap-2 rounded-xl px-4 py-3 text-sm"><LogOut size={16}/> {lang==="ur"?"لاگ آؤٹ":lang==="ar"?"تسجيل الخروج":"Sign out"}</button>
   </div>
  </aside>
  <main className="min-w-0 flex-1 pb-24 md:pb-8">
   <header className="topbar sticky top-0 z-10 flex items-center justify-between border-b px-4 py-3 backdrop-blur md:px-8">
    <Link href="/dashboard" className="flex items-center gap-2 text-lg font-black text-emerald-950 dark:text-emerald-100 md:hidden"><span className="brand-mark brand-mark-small"><img src={appPath("/icon.svg")} alt="" aria-hidden="true" className="h-full w-full object-cover"/></span>HifzNexa<span className="text-amber-600">.</span></Link>
    <div className="hidden items-center gap-2 md:flex"><span className="text-xs font-bold uppercase tracking-[.16em] text-slate-400">HifzNexa</span><span className="text-slate-300">/</span><span className="text-sm font-semibold">{pageTitle}</span></div>
    <div className="ml-auto flex items-center gap-2">
     <span className="hidden text-xs text-slate-500 sm:inline">{displayName? `Assalamu alaikum, ${displayName}`:"Your personal Hifz space"}</span>
     <label className="sr-only" htmlFor="hifznexa-language">Language</label><span className="text-slate-500"><Languages size={17}/></span>
     <select id="hifznexa-language" aria-label="Language" value={lang} onChange={e=>changeLanguage(e.target.value)} className="control rounded-lg px-2 py-2 text-xs font-semibold"><option value="en">English</option><option value="ur">اردو</option><option value="ar">العربية</option></select>
     <button onClick={toggleTheme} aria-label="Toggle dark mode" className="control rounded-lg p-2">{theme==="light"?<Moon size={17}/>:<Sun size={17}/>}</button>
    </div>
   </header>
   {children}
  </main>
  <nav aria-label="Mobile navigation" className="mobile-nav fixed inset-x-0 bottom-0 z-20 grid grid-cols-8 px-1 pt-2 backdrop-blur md:hidden">{mobileNav.map(n=>{const I=n.icon;const active=path===n.href||path.startsWith(n.href+"/");return <Link key={n.href} href={n.href} aria-current={active?"page":undefined} className={`flex flex-col items-center gap-1 py-1.5 text-[10px] transition ${active?"mobile-nav-active":"text-slate-500"}`}><I size={19}/>{mobileLabel(n)}</Link>})}</nav>
 </div>;
}
