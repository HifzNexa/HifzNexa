"use client";
import {useEffect,useState} from "react";
import {createClient} from "@/lib/supabase/client";
import {appPath} from "@/lib/site";
export default function AuthCallback(){
 const [message,setMessage]=useState("Confirming your account…");
 useEffect(()=>{let live=true;(async()=>{try{const url=new URL(window.location.href);const code=url.searchParams.get("code");if(code){const {error}=await createClient().auth.exchangeCodeForSession(code);if(error)throw error;}const {data:{session}}=await createClient().auth.getSession();if(!session)throw new Error("Confirmation link is invalid or expired. Please sign in again.");window.location.replace(appPath("/dashboard/"));}catch(e){if(live)setMessage(e instanceof Error?e.message:"Could not confirm your account.");}})();return()=>{live=false}},[]);
 return <main className="flex min-h-screen items-center justify-center bg-[#f7f8f4] p-6"><div className="max-w-md rounded-2xl border bg-white p-8 text-center"><h1 className="text-2xl font-black text-emerald-950">HifzNexa</h1><p className="mt-4 text-sm text-slate-600">{message}</p><a href={appPath("/login/")} className="mt-5 inline-block font-semibold text-emerald-800">Go to sign in</a></div></main>;
}
