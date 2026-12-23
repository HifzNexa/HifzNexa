import Link from "next/link";
import type { ReactNode } from "react";

export function Auth({title,sub,children}:{title:string;sub:string;children:ReactNode}) {
  return <main className="flex min-h-screen items-center justify-center px-5 py-10"><div className="w-full max-w-md rounded-3xl border bg-white p-7 shadow-xl"><Link href="/" className="text-xl font-black text-emerald-950">HifzNexa.</Link><h1 className="mt-8 text-3xl font-black">{title}</h1><p className="mb-7 mt-2 text-sm text-slate-500">{sub}</p>{children}<p className="mt-7 text-center text-xs text-slate-400">Free personal Quran memorization companion</p></div></main>;
}

export function Field({label,type,value,set}:{label:string;type:string;value:string;set:(v:string)=>void}) {
  return <label className="block text-sm font-semibold text-slate-700">{label}<input required type={type} value={value} onChange={e=>set(e.target.value)} className="mt-2 w-full rounded-xl border px-4 py-3 outline-none focus:border-emerald-700"/></label>;
}
