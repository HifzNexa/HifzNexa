import Link from "next/link";
import { ArrowRight, BookOpen, CalendarCheck, CheckCircle2, Headphones, Languages, LockKeyhole, Sparkles, Target, Mic, Brain, Wifi, ChartNoAxesCombined, GraduationCap, Search, ShieldCheck } from "lucide-react";

const features = [
  { icon: BookOpen, title: "Complete Quran reader", text: "Read all 114 Surahs with Arabic text, Urdu and English translations, bookmarks and ayah tracking." },
  { icon: Mic, title: "Voice Hifz practice", text: "Record recitation, review browser speech transcripts and compare words as a practice aid." },
  { icon: Brain, title: "Self-tests & recall", text: "Test yourself with selected ranges, random ayahs and focused practice for weaker passages." },
  { icon: CalendarCheck, title: "Sabaq · Sabqi · Manzil", text: "Plan new memorization and spaced revision with daily targets and reminders." },
  { icon: Headphones, title: "Listen & repeat", text: "Choose a reciter, repeat individual ayahs, slow playback and loop a selected range." },
  { icon: GraduationCap, title: "Tajweed learning", text: "Explore guided learning for recitation foundations, makharij and pronunciation." },
  { icon: Search, title: "Mutashabihat practice", text: "Compare similar ayahs and strengthen accurate recall of easily confused passages." },
  { icon: ChartNoAxesCombined, title: "Progress & Hifz health", text: "Review memorized ayahs, revision streaks, activity and passages due for another review." },
  { icon: Wifi, title: "Offline-ready app", text: "Install HifzNexa on supported devices and reopen previously cached pages and Quran content offline." },
  { icon: Languages, title: "Three-language interface", text: "Switch between Urdu, Arabic and English, with a responsive layout for phones and laptops." },
  { icon: ShieldCheck, title: "Private personal journey", text: "Keep your own progress in your account with owner-protected data and backup export." },
];

const steps = [
  ["01", "Choose your pace", "Set a realistic daily target that fits your day."],
  ["02", "Learn and track", "Record your ayah-by-ayah progress as you go."],
  ["03", "Revise with purpose", "Return to recent and older lessons consistently."],
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f8f4] text-[#18372c]">
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-10">
        <Link href="/" className="text-2xl font-black tracking-tight text-emerald-950">HifzNexa<span className="text-amber-600">.</span></Link>
        <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
          <a href="#features" className="transition hover:text-emerald-900">Features</a>
          <a href="#how-it-works" className="transition hover:text-emerald-900">How it works</a>
          <a href="#about" className="transition hover:text-emerald-900">Our approach</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className="rounded-xl px-3 py-2 text-sm font-bold text-emerald-950 transition hover:bg-emerald-50 sm:px-4">Sign in</Link>
          <Link href="/register" className="rounded-xl bg-emerald-950 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-950/10 transition hover:bg-emerald-800">Get started</Link>
        </div>
      </header>

      <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 md:grid-cols-[1.05fr_.95fr] md:px-10 md:pb-28 md:pt-20">
        <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-emerald-100/70 blur-3xl" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/80 px-4 py-2 text-xs font-bold tracking-wide text-emerald-900 shadow-sm">
            <Sparkles size={14} className="text-amber-600" /> A FREE PERSONAL HIFZ COMPANION
          </div>
          <h1 className="mt-7 max-w-2xl text-5xl font-black leading-[1.08] tracking-tight text-emerald-950 sm:text-6xl lg:text-7xl">
            Make every ayah part of your <span className="text-emerald-700">journey.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
            A gentle, private space to memorize the Quran at your own pace — with ayah tracking, revision planning and a clear view of your progress.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className="inline-flex items-center justify-center gap-3 rounded-xl bg-emerald-950 px-6 py-4 font-bold text-white shadow-xl shadow-emerald-950/15 transition hover:-translate-y-0.5 hover:bg-emerald-800">
              Start your free journey <ArrowRight size={18} />
            </Link>
            <Link href="/login" className="inline-flex items-center justify-center rounded-xl border border-emerald-950/15 bg-white px-6 py-4 font-bold text-emerald-950 transition hover:bg-emerald-50">I already have an account</Link>
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-2"><LockKeyhole size={14} /> Private personal progress</span>
            <span className="inline-flex items-center gap-2"><Languages size={14} /> Urdu · English · Arabic</span>
            <span>For children and adults</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-amber-100 blur-2xl" />
          <div className="relative rounded-[2rem] border border-white/10 bg-[#123b2d] p-5 text-white shadow-2xl shadow-emerald-950/20 sm:p-7">
            <div className="flex items-center justify-between">
              <div><p className="text-xs font-semibold tracking-[.18em] text-emerald-200/70">YOUR DAILY PRACTICE</p><h2 className="mt-2 text-2xl font-bold">A little, consistently.</h2></div>
              <span className="rounded-2xl bg-white/10 p-3 text-amber-200"><BookOpen size={25}/></span>
            </div>
            <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.07] p-5">
              <p className="text-xs font-semibold text-emerald-200">TODAY&apos;S INTENTION</p>
              <p className="mt-2 text-lg font-semibold">Learn with focus. Revise with care.</p>
              <div className="mt-5 grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-white/10 p-3"><p className="text-xs text-emerald-200">Sabaq</p><p className="mt-1 text-2xl font-black">05</p><p className="text-[10px] text-emerald-100/60">new ayat</p></div>
                <div className="rounded-xl bg-white/10 p-3"><p className="text-xs text-emerald-200">Sabqi</p><p className="mt-1 text-2xl font-black">10</p><p className="text-[10px] text-emerald-100/60">recent ayat</p></div>
                <div className="rounded-xl bg-white/10 p-3"><p className="text-xs text-emerald-200">Manzil</p><p className="mt-1 text-2xl font-black">01</p><p className="text-[10px] text-emerald-100/60">page</p></div>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-3 rounded-xl bg-white/10 p-3"><span className="rounded-lg bg-emerald-300/15 p-2 text-emerald-200"><CheckCircle2 size={18}/></span><div><p className="text-sm font-semibold">Track every ayah</p><p className="text-xs text-emerald-100/60">See what you have learned</p></div></div>
              <div className="flex items-center gap-3 rounded-xl bg-white/10 p-3"><span className="rounded-lg bg-amber-300/15 p-2 text-amber-200"><CalendarCheck size={18}/></span><div><p className="text-sm font-semibold">Keep revision balanced</p><p className="text-xs text-emerald-100/60">Build a routine that lasts</p></div></div>
            </div>
            <p className="mt-5 text-center text-[11px] text-emerald-100/50">A preview of the HifzNexa experience</p>
          </div>
          <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-emerald-900/10 bg-white px-4 py-3 shadow-xl sm:block"><p className="text-xs font-semibold text-slate-500">YOUR PACE, YOUR PATH</p><p className="mt-1 text-sm font-bold text-emerald-950">One ayah at a time.</p></div>
        </div>
      </section>

      <section id="features" className="border-y border-emerald-950/5 bg-white/80 py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-10">
          <div className="max-w-2xl"><p className="text-xs font-black tracking-[.2em] text-emerald-700">MADE FOR YOUR ROUTINE</p><h2 className="mt-3 text-3xl font-black tracking-tight text-emerald-950 sm:text-4xl">Everything you need to stay consistent.</h2><p className="mt-4 leading-7 text-slate-600">Simple tools that support your own memorization journey, without pressure or distractions.</p></div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({icon:Icon,title,text})=><article key={title} className="rounded-2xl border border-emerald-950/10 bg-[#fbfcf9] p-6 transition hover:-translate-y-1 hover:shadow-lg"><span className="inline-flex rounded-xl bg-emerald-100 p-3 text-emerald-900"><Icon size={22}/></span><h3 className="mt-5 font-bold text-emerald-950">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{text}</p></article>)}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:grid-cols-2 md:px-10 md:py-24">
        <div><p className="text-xs font-black tracking-[.2em] text-emerald-700">A SIMPLE APPROACH</p><h2 className="mt-3 text-3xl font-black tracking-tight text-emerald-950 sm:text-4xl">Progress that grows with patience.</h2><p className="mt-4 max-w-lg leading-7 text-slate-600">HifzNexa is designed to help you build a sustainable habit. Start small, stay regular, and make time for revision.</p></div>
        <div className="space-y-4">{steps.map(([number,title,text])=><div key={number} className="flex gap-5 rounded-2xl border border-emerald-950/10 bg-white p-5"><span className="text-sm font-black text-amber-700">{number}</span><div><h3 className="font-bold text-emerald-950">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{text}</p></div></div>)}</div>
      </section>

      <section id="about" className="px-5 pb-20 md:px-10">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#123b2d] px-7 py-12 text-center text-white sm:px-12 sm:py-16">
          <p className="text-xs font-black tracking-[.2em] text-emerald-200">YOUR JOURNEY STARTS HERE</p>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">Make space for Quran in every day.</h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-emerald-100/75">Create your free account and organize your personal Hifz routine at your own pace.</p>
          <Link href="/register" className="mt-7 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3.5 font-bold text-emerald-950 transition hover:bg-emerald-50">Create your free account <ArrowRight size={17}/></Link>
        </div>
      </section>

      <footer className="border-t border-emerald-950/10 px-5 py-7 md:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-xs text-slate-500 sm:flex-row">
          <Link href="/" className="text-lg font-black text-emerald-950">HifzNexa<span className="text-amber-600">.</span></Link>
          <p>Personal Quran memorization companion · Free to use</p>
          <div className="flex gap-4"><Link href="/login" className="hover:text-emerald-900">Sign in</Link><Link href="/register" className="hover:text-emerald-900">Create account</Link></div>
        </div>
      </footer>
    </main>
  );
}
