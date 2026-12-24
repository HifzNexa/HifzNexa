"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect,useState} from "react";
import {createClient} from "@/lib/supabase/client";
import {appPath} from "@/lib/site";
import {BookOpen,CalendarDays,ChartNoAxesCombined,House,Bookmark,BookmarkCheck,LogOut,Settings,Brain,Headphones,Mic,Moon,Sun,Languages,UserRound,LayoutGrid,Search,Activity,GraduationCap,ChevronLeft,ChevronRight,X,Target,NotebookPen,Trophy} from "lucide-react";

const groups=[
 {title:"My Quran",items:[
  {href:"/dashboard",label:"Home",ur:"صفحہ اول",ar:"الرئيسية",icon:House},
  {href:"/quran",label:"Quran Library",ur:"قرآن",ar:"القرآن",icon:BookOpen},
  {href:"/audio",label:"Qari Audio",ur:"تلاوت",ar:"التلاوة",icon:Headphones},
  {href:"/voice-coach",label:"Voice Hifz",ur:"آواز سے حفظ",ar:"الحفظ بالصوت",icon:Mic}
 ]},
 {title:"Memorization",items:[
  {href:"/my-hifz",label:"My Hifz",ur:"میرا حفظ",ar:"حفظي",icon:BookmarkCheck},
  {href:"/planner",label:"Hifz Planner",ur:"حفظ منصوبہ",ar:"خطة الحفظ",icon:CalendarDays},
  {href:"/self-test",label:"Exam Mode",ur:"امتحان",ar:"الاختبار",icon:Brain},
  {href:"/progress",label:"Progress",ur:"ترقی",ar:"التقدم",icon:ChartNoAxesCombined}
 ]},
 {title:"Personal Tools",items:[
  {href:"/bookmarks",label:"Saved Ayahs",ur:"محفوظ آیات",ar:"الآيات المحفوظة",icon:Bookmark},
  {href:"/tools",label:"Hifz Tools",ur:"حفظ ٹولز",ar:"أدوات الحفظ",icon:LayoutGrid},
  {href:"/mutashabihat",label:"Similar Ayahs",ur:"متشابہ آیات",ar:"الآيات المتشابهة",icon:Search},
  {href:"/hifz-health",label:"Memory Profile",ur:"حفظ پروفائل",ar:"ملف الحفظ",icon:Activity},
  {href:"/learning",label:"Tajweed Learning",ur:"تجوید سیکھیں",ar:"تعلم التجويد",icon:GraduationCap}
 ]}
];
const mobileNav=[
 {href:"/dashboard",label:"Home",ur:"گھر",ar:"الرئيسية",icon:House},
 {href:"/quran",label:"Quran",ur:"قرآن",ar:"القرآن",icon:BookOpen},
 {href:"/voice-coach",label:"Voice",ur:"آواز",ar:"الصوت",icon:Mic},
 {href:"/audio",label:"Audio",ur:"تلاوت",ar:"التلاوة",icon:Headphones}
];
export function Shell({children}:{children:React.ReactNode}){
 const path=usePathname();
 const [theme,setTheme]=useState<"light"|"dark">("light");
 const [lang,setLang]=useState("en");
 const [displayName,setDisplayName]=useState("");
 const [moreOpen,setMoreOpen]=useState(false);
 const [collapsed,setCollapsed]=useState(false);
 useEffect(()=>{
  const savedTheme=localStorage.getItem("hifznexa-theme");
  const savedLang=localStorage.getItem("hifznexa-language");
  const savedSidebar=localStorage.getItem("hifznexa-sidebar-collapsed");
  if(savedTheme==="dark"){setTheme("dark");document.documentElement.classList.add("dark")}else if(savedTheme==="system"){const dark=window.matchMedia("(prefers-color-scheme: dark)").matches;setTheme(dark?"dark":"light");document.documentElement.classList.toggle("dark",dark)}
  if(savedLang==="ur"||savedLang==="ar"){setLang(savedLang);document.documentElement.lang=savedLang;document.documentElement.dir="rtl"}else{document.documentElement.lang="en";document.documentElement.dir="ltr"}
  if(savedSidebar==="yes")setCollapsed(true);
  const db=createClient();
  void db.auth.getUser().then(async ({data})=>{
   if(!data.user)return;
   const {data:profile}=await db.from("profiles").select("display_name").eq("id",data.user.id).maybeSingle();
   if(profile?.display_name)setDisplayName(profile.display_name);
  }).catch(()=>undefined);
 },[]);
 useEffect(()=>{setMoreOpen(false)},[path]);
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
 function label(n:{label:string;ur:string;ar:string}){return lang==="ur"?n.ur:lang==="ar"?n.ar:n.label}
 const allItems=groups.flatMap(g=>g.items);
 const pageTitle=allItems.find(n=>path===n.href||path.startsWith(n.href+"/"))?.label??"Settings";
 const isActive=(href:string)=>path===href||path.startsWith(href+"/");
 const moreLinks=[
  {href:"/my-hifz",label:"My Hifz & memorization",icon:Target},
  {href:"/planner",label:"Revision planner",icon:CalendarDays},
  {href:"/self-test",label:"Hifz exam mode",icon:Brain},
  {href:"/progress",label:"Progress & milestones",icon:Trophy},
  {href:"/bookmarks",label:"Saved ayahs & notes",icon:BookmarkCheck},
  {href:"/tools",label:"Personal Hifz tools",icon:NotebookPen},
  {href:"/mutashabihat",label:"Similar ayahs",icon:Search},
  {href:"/hifz-health",label:"Memory profile",icon:Activity},
  {href:"/learning",label:"Tajweed learning",icon:GraduationCap},
  {href:"/settings",label:"Settings & profile",icon:Settings}
 ];
 return <div className="app-shell min-h-screen md:flex">
  <aside className={`sidebar hidden shrink-0 flex-col border-r p-4 transition-[width] duration-200 md:flex ${collapsed?"w-[76px]":"w-64"}`}>
   <div className={`mb-7 flex items-center ${collapsed?"flex-col gap-3":"justify-between gap-2"}`}>
    <Link href="/dashboard" title="HifzNexa" className="flex min-w-0 items-center gap-2 text-xl font-black text-emerald-950 dark:text-emerald-100"><span className="brand-mark"><img src={appPath("/icon.svg")} alt="" aria-hidden="true" className="h-full w-full object-cover"/></span>{!collapsed&&<span>HifzNexa<span className="text-amber-600">.</span></span>}</Link>
    <button type="button" onClick={()=>{const next=!collapsed;setCollapsed(next);localStorage.setItem("hifznexa-sidebar-collapsed",next?"yes":"no")}} aria-label={collapsed?"Expand menu":"Collapse menu"} title={collapsed?"Expand menu":"Collapse menu"} className="control rounded-lg p-2">{collapsed?<ChevronRight size={16}/>:<ChevronLeft size={16}/>}</button>
   </div>
   <nav aria-label="Main navigation" className="min-h-0 flex-1 space-y-5 overflow-y-auto">
    {groups.map(group=><section key={group.title}><p className={`mb-2 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400 ${collapsed?"sr-only":""}`}>{group.title}</p><div className="space-y-1">{group.items.map(n=>{const I=n.icon;const active=isActive(n.href);return <Link key={n.href} href={n.href} title={collapsed?label(n):undefined} aria-current={active?"page":undefined} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${collapsed?"justify-center":""} ${active?"nav-active":"nav-link"}`}><I size={18}/>{!collapsed&&<span>{label(n)}</span>}</Link>})}</div></section>)}
   </nav>
   <div className="mt-4 space-y-2 border-t border-emerald-950/10 pt-4 dark:border-white/10">
    <Link href="/settings" title={collapsed?"Settings":undefined} className={`nav-link flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${collapsed?"justify-center":""} ${path.startsWith("/settings")?"nav-active":""}`}><Settings size={17}/>{!collapsed&&"Settings"}</Link>
    <button onClick={()=>void signOut()} title={collapsed?"Sign out":undefined} className={`nav-link flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm ${collapsed?"justify-center":""}`}><LogOut size={17}/>{!collapsed&&"Sign out"}</button>
   </div>
  </aside>
  <main className="min-w-0 flex-1 pb-24 md:pb-8">
   <header className="topbar sticky top-0 z-10 flex items-center justify-between border-b px-4 py-3 backdrop-blur md:px-8">
    <Link href="/dashboard" className="flex items-center gap-2 text-lg font-black text-emerald-950 dark:text-emerald-100 md:hidden"><span className="brand-mark brand-mark-small"><img src={appPath("/icon.svg")} alt="" aria-hidden="true" className="h-full w-full object-cover"/></span>HifzNexa<span className="text-amber-600">.</span></Link>
    <div className="hidden items-center gap-2 md:flex"><span className="text-xs font-bold uppercase tracking-[.16em] text-slate-400">HifzNexa</span><span className="text-slate-300">/</span><span className="text-sm font-semibold">{pageTitle}</span></div>
    <div className="ml-auto flex items-center gap-2">
     <span className="hidden text-xs text-slate-500 sm:inline">{displayName?`Assalamu alaikum, ${displayName}`:"Your personal Hifz space"}</span>
     <label className="sr-only" htmlFor="hifznexa-language">Language</label><span className="text-slate-500"><Languages size={17}/></span>
     <select id="hifznexa-language" aria-label="Language" value={lang} onChange={e=>changeLanguage(e.target.value)} className="control rounded-lg px-2 py-2 text-xs font-semibold"><option value="en">English</option><option value="ur">اردو</option><option value="ar">العربية</option></select>
     <button onClick={toggleTheme} aria-label="Toggle dark mode" className="control rounded-lg p-2">{theme==="light"?<Moon size={17}/>:<Sun size={17}/>}</button>
    </div>
   </header>
   {children}
  </main>
  <nav aria-label="Mobile navigation" className="mobile-nav fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 px-2 pt-2 backdrop-blur md:hidden">
   {mobileNav.map(n=>{const I=n.icon;const active=isActive(n.href);return <Link key={n.href} href={n.href} aria-current={active?"page":undefined} className={`flex min-w-0 flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold transition ${active?"mobile-nav-active":"text-slate-500"}`}><I size={20}/><span>{label(n)}</span></Link>})}
   <button type="button" onClick={()=>setMoreOpen(v=>!v)} aria-expanded={moreOpen} aria-controls="hifznexa-more-menu" className={`flex min-w-0 flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold ${moreOpen||moreLinks.some(n=>isActive(n.href))?"mobile-nav-active":"text-slate-500"}`}>{moreOpen?<X size={20}/>:<LayoutGrid size={20}/>}<span>{lang==="ur"?"مزید":lang==="ar"?"المزيد":"More"}</span></button>
  </nav>
  {moreOpen&&<><button aria-label="Close more menu" onClick={()=>setMoreOpen(false)} className="fixed inset-0 z-20 bg-slate-950/35 md:hidden"/><section id="hifznexa-more-menu" aria-label="More Hifz features" className="fixed inset-x-3 bottom-[calc(76px+env(safe-area-inset-bottom))] z-30 max-h-[68vh] overflow-y-auto rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-2xl md:hidden"><div className="mb-3 flex items-center justify-between"><div><p className="text-xs font-black uppercase tracking-widest text-emerald-700">Your Hifz space</p><h2 className="mt-1 text-lg font-black">More features</h2></div><button onClick={()=>setMoreOpen(false)} aria-label="Close menu" className="control rounded-xl p-2"><X size={18}/></button></div><div className="grid grid-cols-2 gap-2">{moreLinks.map(n=>{const I=n.icon;const active=isActive(n.href);return <Link key={n.href} href={n.href} className={`flex min-h-16 items-center gap-3 rounded-2xl border p-3 text-sm font-semibold ${active?"border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100":"border-[var(--line)] text-[var(--ink)]"}`}><span className="rounded-xl bg-emerald-50 p-2 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-100"><I size={18}/></span><span>{n.label}</span></Link>})}</div><div className="mt-3 flex items-center justify-between border-t border-[var(--line)] pt-3"><span className="text-xs text-slate-500">{displayName||"Personal account"}</span><button onClick={()=>void signOut()} className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-rose-600"><LogOut size={15}/>Sign out</button></div></section></>}
 </div>;
}
