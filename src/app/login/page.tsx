"use client";
import Link from "next/link";
import {useState,type FormEvent} from "react";
import {createClient} from "@/lib/supabase/client";
import {Auth,Field} from "@/components/auth";
import {appPath} from "@/lib/site";
export default function Login(){
 const [email,S]=useState("");const [password,P]=useState("");const [error,E]=useState("");const [busy,B]=useState(false);
 async function submit(e:FormEvent){e.preventDefault();B(true);E("");try{const {error}=await createClient().auth.signInWithPassword({email,password});if(error)throw error;window.location.href=appPath("/dashboard/")}catch(x){E(x instanceof Error?x.message:"Sign in failed")}finally{B(false)}}
 return <Auth title="Welcome back" sub="Continue your Hifz journey"><form onSubmit={submit} className="space-y-4"><Field label="Email" type="email" value={email} set={S}/><Field label="Password" type="password" value={password} set={P}/>{error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}<button disabled={busy} className="w-full rounded-xl bg-emerald-900 p-3 font-bold text-white">{busy?"Signing in…":"Sign in"}</button></form><p className="mt-5 text-center text-sm text-slate-500">New here? <Link className="font-bold text-emerald-800" href="/register">Create account</Link></p></Auth>;
}
